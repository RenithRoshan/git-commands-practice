import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { LocationSource } from "@/enums/LocationSource";
import { metaphone } from "@/lib/utils/utils";

interface RequestBody {
  location: string;
}

export async function POST(req: Request) {
  const { location } = (await req.json()) as RequestBody;

  if (!location) return NextResponse.json([]);

  const db = await getDb();
  const cityAreaCollection = db.collection("city_area");

  const tokens = location.split(/[, ]/).map(t => t.trim()).filter(Boolean);
  const pincode = tokens.find(t => /^\d{5,6}$/.test(t));
  const words = tokens.filter(t => /[a-zA-Z]/.test(t));

  if (!words.length && !pincode) return NextResponse.json([]);

  const wordPattern = words.join("|");
  const phonetics = words.map(w => metaphone(w)).filter(Boolean);

  const phoneticRegexConditions = phonetics.flatMap(p => [
    { namePhonetic: { $regex: `^${p}`, $options: "i" } },
    { cityPhonetic: { $regex: `^${p}`, $options: "i" } }
  ]);

  try {
    const results = await cityAreaCollection
      .aggregate([
        {
          $match: {
            $or: [
              { name: { $regex: wordPattern, $options: "i" } },
              { city: { $regex: wordPattern, $options: "i" } },
              ...phoneticRegexConditions,
              ...(pincode ? [{ pinCode: pincode }] : [])
            ]
          }
        },
        {
          $addFields: {
            score: {
              $add: [
                {
                  $cond: [
                    { $regexMatch: { input: "$name", regex: wordPattern, options: "i" } },
                    100,
                    0
                  ]
                },
                {
                  $cond: [
                    { $regexMatch: { input: "$city", regex: wordPattern, options: "i" } },
                    50,
                    0
                  ]
                },
                {
                  $cond: [
                    {
                      $or: phonetics.map(p => ({
                        $regexMatch: {
                          input: "$namePhonetic",
                          regex: `^${p}`,
                          options: "i"
                        }
                      }))
                    },
                    30,
                    0
                  ]
                },
                { $ifNull: ["$bizCount", 0] }
              ]
            }
          }
        },
        { $sort: { score: -1 } },
        { $limit: 5 },
        {
          $project: {
            _id: 0,
            city: 1,
            state: 1,
            area: "$name",
            latitude: { $arrayElemAt: ["$location.coordinates", 1] },
            longitude: { $arrayElemAt: ["$location.coordinates", 0] },
            pinCode: 1,
            bizCount: { $ifNull: ["$bizCount", 0] },
            src: { $literal: LocationSource.QTICK }
          }
        }
      ])
      .toArray();

    return NextResponse.json(results);
  } catch (err) {
    console.error("Location search error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
