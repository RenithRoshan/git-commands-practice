import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { BusinessType, BusinessTypeMap } from "@/enums";
import MongoQueryConst from "@/lib/config/MongoQueryConst";

export const runtime = "nodejs";

/**
 * Fallback order
 */
const FALLBACK_CATEGORIES: BusinessType[] = [
  BusinessType.BEAUTY_PARLOUR,
  BusinessType.GAMING_ZONE,
  BusinessType.CAFE_AND_RESTAURANT,
  BusinessType.HOSPITAL,
  BusinessType.FOOD_TRUCK,
  BusinessType.DENTAL,
];

function buildCategory(type: BusinessType) {
  const data = BusinessTypeMap[type];

  return {
    id: data.id,
    name: data.label,
    bizCount: 0,
    enable: false,
    icon: "",
    imageSrc: "",
  };
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);

    const city = url.searchParams.get("city")?.trim() || "";
    const latitude = Number(url.searchParams.get("lat"));
    const longitude = Number(url.searchParams.get("long"));

    const db = await getDb();
    const collection = db.collection("bizProfile");

    const pipeline: any[] = [];

    const hasCoords = Number.isFinite(latitude) && Number.isFinite(longitude);
    if (hasCoords) {
      const deg2rad = Math.PI / 180;
      const R = 6371;

      pipeline.push({
        $addFields: {
          distanceKm: {
            $multiply: [
              R,
              {
                $acos: {
                  $add: [
                    {
                      $multiply: [
                        { $cos: latitude * deg2rad },
                        {
                          $multiply: [
                            {
                              $cos: {
                                $multiply: [
                                  { $ifNull: ["$business.latitude", 0] },
                                  deg2rad,
                                ],
                              },
                            },
                            {
                              $cos: {
                                $subtract: [
                                  {
                                    $multiply: [
                                      { $ifNull: ["$business.longitude", 0] },
                                      deg2rad,
                                    ],
                                  },
                                  longitude * deg2rad,
                                ],
                              },
                            },
                          ],
                        },
                      ],
                    },
                    {
                      $multiply: [
                        { $sin: latitude * deg2rad },
                        {
                          $sin: {
                            $multiply: [
                              { $ifNull: ["$business.latitude", 0] },
                              deg2rad,
                            ],
                          },
                        },
                      ],
                    },
                  ],
                },
              },
            ],
          },
        },
      });

      pipeline.push({ $match: { distanceKm: { $lte: MongoQueryConst.BUSINESS_SEARCH_RADIUS_KM } } });
    } else if (city) {
      pipeline.push({ $match: { "business.city": city } });
    }

    pipeline.push({
      $group: {
        _id: {
          bizTypeId: "$business.bizTypeId",
          bizType: "$business.bizType",
        },
        count: { $sum: 1 },
      },
    });

    pipeline.push({
      $project: {
        _id: 0,
        id: "$_id.bizTypeId",
        name: "$_id.bizType",
        bizCount: "$count",
        enable: { $gt: ["$count", 0] },
        icon: { $literal: "" },
        imageSrc: { $literal: "" },
      },
    });

    const categories = await collection.aggregate(pipeline).toArray();

    const existingIds = new Set(categories.map((c) => c.id));

    if (categories.length < 6) {
      for (const type of FALLBACK_CATEGORIES) {
        if (categories.length >= 6) break;

        if (!existingIds.has(type)) {
          categories.push(buildCategory(type));
          existingIds.add(type);
        }
      }
    }

    categories.sort((a, b) => {
      if (b.bizCount !== a.bizCount) {
        return b.bizCount - a.bizCount;
      }

      const indexA = FALLBACK_CATEGORIES.indexOf(a.id);
      const indexB = FALLBACK_CATEGORIES.indexOf(b.id);

      return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
    });

    return NextResponse.json(categories);
  } catch (err) {
    console.error("Category API error:", err);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
