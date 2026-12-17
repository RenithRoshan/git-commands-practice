import { UserType } from "@/enums/UserType";
import { getDb } from "@/lib/mongo";
import { randomUUID } from "crypto";

export async function runUserActionsIncremental(bizId: number = 0) {
  const db = await getDb();
  const userActions = db.collection("userActions");
  const analytics = db.collection("analytics");

  const batchId = randomUUID();

  const claim = await userActions.updateMany(
    {
      aggregated: { $exists: false },
      ...(bizId !== 0 && { bizId }),
    },
    { $set: { aggregated: batchId } },
  );

  console.log("bizId:", bizId, "claimed:", claim.modifiedCount);

  if (claim.modifiedCount === 0) {
    return { processedCount: 0, bizId };
  }

  try {
    const pipeline = [
      {
        $match: { aggregated: batchId },
      },
      {
        $project: {
          bizId: 1,
          periodId: 1,
          suid: 1,
          userType: {
            $switch: {
              branches: [
                {
                  case: {
                    $in: ["$userType", [UserType.OWNER, UserType.STAFF]],
                  },
                  then: UserType.BIZ,
                },
              ],
              default: "$userType",
            },
          },
          allFields: { $objectToArray: "$$ROOT" },
        },
      },
      {
        $project: {
          bizId: 1,
          periodId: 1,
          suid: 1,
          userType: 1,
          actionFields: {
            $filter: {
              input: "$allFields",
              as: "field",
              cond: {
                $and: [
                  {
                    $in: [
                      { $type: "$$field.v" },
                      ["int", "long", "double", "decimal"],
                    ],
                  },
                  {
                    $not: {
                      $in: [
                        "$$field.k",
                        [
                          "_id",
                          "bizId",
                          "suid",
                          "periodId",
                          "createdAt",
                          "aggregated",
                        ],
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $group: {
          _id: {
            bizId: "$bizId",
            periodId: "$periodId",
            suid: "$suid",
            userType: "$userType",
          },
          allActionFields: { $push: "$actionFields" },
        },
      },
      {
        $project: {
          bizId: "$_id.bizId",
          periodId: "$_id.periodId",
          suid: "$_id.suid",
          userType: "$_id.userType",
          actions: {
            $arrayToObject: {
              $map: {
                input: {
                  $setUnion: [
                    {
                      $map: {
                        input: {
                          $reduce: {
                            input: "$allActionFields",
                            initialValue: [],
                            in: { $concatArrays: ["$$value", "$$this"] },
                          },
                        },
                        as: "kv",
                        in: "$$kv.k",
                      },
                    },
                  ],
                },
                as: "key",
                in: {
                  k: "$$key",
                  v: {
                    $sum: {
                      $map: {
                        input: {
                          $filter: {
                            input: {
                              $reduce: {
                                input: "$allActionFields",
                                initialValue: [],
                                in: { $concatArrays: ["$$value", "$$this"] },
                              },
                            },
                            as: "kv",
                            cond: { $eq: ["$$kv.k", "$$key"] },
                          },
                        },
                        as: "kv",
                        in: "$$kv.v",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    ];

    const docs = await userActions.aggregate(pipeline).toArray();

    let processedCount = 0;

    for (const doc of docs) {
      const { bizId: docBizId, periodId, userType, suid, actions } = doc;

      const incFields: Record<string, number> = Object.fromEntries(
        Object.entries(actions as Record<string, unknown>).filter(
          ([_, val]) => typeof val === "number",
        ) as [string, number][],
      );

      if (Object.keys(incFields).length === 0) continue;

      await analytics.updateOne(
        { bizId: docBizId, periodId, userType, suid },
        {
          $inc: incFields,
          $setOnInsert: { createdAt: new Date() },
          $set: { updatedAt: new Date() },
        },
        { upsert: true },
      );

      processedCount++;
    }

    console.log(
      `✅ Incremental analytics done. bizId: ${bizId}, Docs processed: ${processedCount}`,
    );
    return { processedCount, bizId };
  } catch (err) {
    // Release the claim on this batch so these events get retried on the
    // next run instead of being permanently skipped.
    await userActions.updateMany(
      { aggregated: batchId },
      { $unset: { aggregated: "" } },
    );
    throw err;
  }
}
