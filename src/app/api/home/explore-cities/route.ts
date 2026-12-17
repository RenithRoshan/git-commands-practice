import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { metaphone } from "@/lib/utils/utils";

interface NearbyCityRequest {
  latitude?: number;
  longitude?: number;
  city?: string;
  area?: string;
}

const storageBaseUrl = process.env.NEXT_PUBLIC_DIGITALOCEAN_BASE_URL;
const DEFAULT_IMAGE = storageBaseUrl + `/city/unknown_city.jpg`;

export async function POST(req: Request) {
  const body = (await req.json()) as NearbyCityRequest;

  let { latitude, longitude, city, area } = body;

  const db = await getDb();
  const citiesCollection = db.collection("city");
  const cityAreaCollection = db.collection("city_area");

  if (city && city.trim().length > 0) {
    const cityPhonetic = metaphone(city ?? "");
    const cityDoc = await citiesCollection.findOne({ namePhonetic: cityPhonetic });
    if (cityDoc && cityDoc.location && cityDoc.location.coordinates) {
      longitude = cityDoc.location.coordinates[0];
      latitude = cityDoc.location.coordinates[1];
    } else if (area && area.trim().length > 0) {
      const areaPhonetic = metaphone(area ?? "");
      
      const areaDoc = await cityAreaCollection.findOne({
        namePhonetic: { $regex: new RegExp(areaPhonetic, "i") },
        cityPhonetic: { $regex: new RegExp(cityPhonetic, "i") }
      });

      if (areaDoc && areaDoc.location && areaDoc.location.coordinates) {
        longitude = areaDoc.location.coordinates[0];
        latitude = areaDoc.location.coordinates[1];
      }
    }
  }

  if (
    (latitude === undefined || latitude === 0) ||
    (longitude === undefined || longitude === 0)
  ) {
    try {
      const topCities = await citiesCollection
        .aggregate([
          { $sort: { bizCount: -1 } },
          { $limit: 6 },
          {
            $lookup: {
              from: "city_area",
              let: { cityName: "$name" },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ["$city", "$$cityName"] },
                        { $ne: ["$name", "$$cityName"] }
                      ]
                    }
                  }
                }
              ],
              as: "areas"
            }
          },
          {
            $addFields: {
              topHotSpots: {
                $map: {
                  input: {
                    $slice: [
                      {
                        $sortArray: {
                          input: "$areas",
                          sortBy: { bizCount: -1 }
                        }
                      },
                      6
                    ]
                  },
                  as: "area",
                  in: "$$area.name"
                }
              }
            }
          },
          {
            $project: {
              _id: 0,
              cityName: "$name",
              listCount: { $ifNull: ["$bizCount", 0] },
              imageSrc: {
                $cond: [
                  {
                    $or: [
                      { $eq: ["$image", ""] },
                      { $eq: ["$image", null] },
                      { $eq: [{ $type: "$image" }, "missing"] }
                    ]
                  },
                  DEFAULT_IMAGE,
                  "$image"
                ]
              },
              hotSpots: "$topHotSpots",
              distance: { $literal: 0 }
            }
          }
        ])
        .toArray();

      return NextResponse.json(topCities);
    } catch (err) {
      console.error("Top cities API error:", err);
      return NextResponse.json(
        { error: "Internal server error" },
        { status: 500 }
      );
    }
  }

  try {
    const nearbyCities = await citiesCollection
      .aggregate([
        {
          $geoNear: {
            near: {
              type: "Point",
              coordinates: [longitude, latitude]
            },
            distanceField: "distance",
            maxDistance: 50000, // 50 km in meters
            spherical: true,
            distanceMultiplier: 0.001 // Convert meters to kilometers
          }
        },
        {
          $lookup: {
            from: "city_area",
            let: { cityName: "$name" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$city", "$$cityName"] },
                      { $ne: ["$name", "$$cityName"] }
                    ]
                  }
                }
              }
            ],
            as: "areas"
          }
        },
        {
          $addFields: {
            sortedAreas: {
              $sortArray: {
                input: "$areas",
                sortBy: { bizCount: -1 }
              }
            }
          }
        },
        {
          $addFields: {
            topHotSpots: {
              $map: {
                input: { $slice: ["$sortedAreas", 6] },
                as: "area",
                in: "$$area.name"
              }
            }
          }
        },
        { $sort: { bizCount: -1 } },
        { $limit: 6 },
        {
          $project: {
            _id: 0,
            cityName: "$name",
            areaName: undefined,
            listCount: { $ifNull: ["$bizCount", 0] },
            distance: { $round: ["$distance", 2] },
            imageSrc: {
              $cond: [
                {
                  $or: [
                    { $eq: ["$image", ""] },
                    { $eq: ["$image", null] },
                    { $eq: [{ $type: "$image" }, "missing"] }
                  ]
                },
                DEFAULT_IMAGE,
                "$image"
              ]
            },
            hotSpots: "$topHotSpots"
          }
        }
      ])
      .toArray();

    let result: any[] = nearbyCities;

    if (result.length < 6) {
      const areaLimit = 6 - result.length;

      const nearbyAreas = await cityAreaCollection
        .aggregate([
          {
            $geoNear: {
              near: {
                type: "Point",
                coordinates: [longitude, latitude]
              },
              distanceField: "distance",
              maxDistance: 100000, // 100 km in meters
              spherical: true,
              distanceMultiplier: 0.001 // Convert to kilometers
            }
          },
          {
            $match: {
              $expr: { $ne: ["$name", "$city"] }
            }
          },
          {
            $addFields: {
              sortKey: {
                $add: [
                  { $multiply: [{ $subtract: [1000, { $ifNull: ["$bizCount", 0] }] }, 1000] },
                  "$distance"
                ]
              }
            }
          },
          { $sort: { sortKey: 1 } },
          { $limit: areaLimit },
          {
            $lookup: {
              from: "city",
              localField: "city",
              foreignField: "name",
              as: "cityInfo"
            }
          },
          {
            $project: {
              _id: 0,
              cityName: "$city",
              areaName: "$name",
              listCount: { $ifNull: ["$bizCount", 0] },
              distance: { $round: ["$distance", 2] },
              imageSrc: {
                $cond: [
                  {
                    $or: [
                      { $eq: [{ $arrayElemAt: ["$cityInfo.image", 0] }, ""] },
                      { $eq: [{ $arrayElemAt: ["$cityInfo.image", 0] }, null] },
                      { $eq: [{ $type: { $arrayElemAt: ["$cityInfo.image", 0] } }, "missing"] }
                    ]
                  },
                  DEFAULT_IMAGE,
                  { $arrayElemAt: ["$cityInfo.image", 0] }
                ]
              },
              hotSpots: { $literal: [] }
            }
          }
        ])
        .toArray();

      result = result.concat(nearbyAreas);
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("NearbyAreas API error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
