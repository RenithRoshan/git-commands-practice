import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { z } from "zod";
import { Db, ObjectId } from "mongodb";
import { getPeriodId } from "@/lib/utils/helpers";
import { getBizOperStatus, MasterQStatus } from "@/enums";
import { getSessionServer } from "@/lib/auth/server-only";
import { SortOption } from "@/enums/SortOption";
import { metaphone } from "@/lib/utils/utils";
import { BizCardModel } from "@/types/BizCardModel";
import { PaginationProps } from "@/types/PaginationProps";
import MongoQueryConst from "@/lib/config/MongoQueryConst";
import { LocationMatchPriority } from "@/enums/LocationMatchPriority";
import { UserActionCode } from "@/types/UserAction";
import { BizRole, resolveUserType } from "@/lib/utils/authUtils";

export const runtime = "nodejs";

// Validation schema for request body
const SearchSchema = z.object({
  name: z.string().optional().default(""),
  city: z.string().optional().default(""),
  area: z.string().optional().default(""),
  state: z.string().optional().default(""),
  rating: z.number().optional().default(0),
  category: z.string().optional().default(""),
  priceCat: z.string().optional().default(""),
  serviceType: z.array(z.string()).optional().default([]),
  latitude: z.number().optional().default(0),
  longitude: z.number().optional().default(0),
  distance: z
    .number()
    .optional()
    .default(MongoQueryConst.BUSINESS_SEARCH_RADIUS_KM),
  page: z.number().optional().default(0),
  limit: z.number().optional().default(30),
  sortBy: z.string().optional().default(""),
  bizRoles: z
    .array(z.object({ bizId: z.number(), role: z.string() }))
    .optional()
    .default([]),
  searchId: z.string().optional().default(""),
});

async function normalizeSearchLocation(q: any, db: Db) {
  if (q.area && q.city) {
    let areaDoc = await db.collection("city_area").findOne({
      name: q.area,
      city: q.city,
    });
    if (!areaDoc) {
      const areaPhonetic = metaphone(q.area);
      const cityPhonetic = metaphone(q.city);

      if (areaPhonetic && cityPhonetic) {
        areaDoc = await db.collection("city_area").findOne({
          namePhonetic: { $regex: new RegExp(areaPhonetic, "i") },
          cityPhonetic: { $regex: new RegExp(cityPhonetic, "i") },
        });
      }
    }

    if (areaDoc && areaDoc.location && areaDoc.location.coordinates) {
      q.latitude = areaDoc.location.coordinates[1];
      q.longitude = areaDoc.location.coordinates[0];
      q.state = areaDoc.state;
      return q;
    }
  }

  if (q.city) {
    let cityDoc = await db.collection("city").findOne({
      name: q.city,
    });

    if (!cityDoc) {
      const cityPhonetic = metaphone(q.city);

      if (cityPhonetic) {
        cityDoc = await db.collection("city").findOne({
          namePhonetic: { $regex: new RegExp(cityPhonetic, "i") },
        });
      }
    }

    if (cityDoc && cityDoc.location && cityDoc.location.coordinates) {
      q.latitude = cityDoc.location.coordinates[1];
      q.longitude = cityDoc.location.coordinates[0];
      q.state = cityDoc.state;
      return q;
    }
  }

  return q;
}

export async function POST(req: Request) {
  try {
    // parse JSON body
    const body = await req.json();
    const q = SearchSchema.parse(body);

    const db = await getDb();
    const collection = db.collection("bizProfile");

    const filters: any[] = [];

    if (q.name) {
      const words = q.name
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => new RegExp(w, "i"));

      filters.push({
        $or: [
          { ogTitle: { $in: words } },
          { "business.bizSearchTags": { $in: words } },
          {
            "itemGroups.items.name": { $in: words },
          },
          { "business.addressLocality": { $in: words } },
          { "business.city": { $in: words } },
        ],
      });
    }
    if (q.rating > 0)
      filters.push({ "business.ratingValue": { $gte: q.rating } });
    if (q.category) {
      filters.push({
        "business.bizType": { $regex: new RegExp(`^${q.category}`, "i") },
      });
    }
    if (q.priceCat) filters.push({ "business.priceCat": q.priceCat });
    if (q.serviceType && q.serviceType.length > 0) {
      filters.push({
        $or: q.serviceType.map((service) => ({
          $or: [
            { "itemGroups.items": { $elemMatch: { name: service } } },
            { comboOffers: { $elemMatch: { name: service } } },
          ],
        })),
      });
    }

    const pipeline: any[] = [];
    if (filters.length) pipeline.push({ $match: { $and: filters } });

    await normalizeSearchLocation(q, db);

    pipeline.push({
      $addFields: {
        cityMatched: q.city
          ? {
              $regexMatch: {
                input: {
                  $ifNull: [
                    {
                      $convert: {
                        input: "$business.city",
                        to: "string",
                        onError: "",
                      },
                    },
                    "",
                  ],
                },
                regex: new RegExp(q.city, "i"),
              },
            }
          : false,
        areaMatched: q.area
          ? {
              $regexMatch: {
                input: {
                  $ifNull: [
                    {
                      $convert: {
                        input: "$business.addressLocality",
                        to: "string",
                        onError: "",
                      },
                    },
                    "",
                  ],
                },
                regex: new RegExp(q.area, "i"),
              },
            }
          : false,
        stateMatched: q.state
          ? {
              $and: [
                { $ne: [{ $ifNull: ["$business.state", ""] }, ""] },
                {
                  $eq: [
                    {
                      $replaceAll: {
                        input: {
                          $toLower: { $trim: { input: "$business.state" } },
                        },
                        find: " ",
                        replacement: "",
                      },
                    },
                    q.state.toLowerCase().replace(/\s+/g, ""),
                  ],
                },
              ],
            }
          : false,
      },
    });

    if (q.name) {
      const words = q.name.split(/\s+/).filter(Boolean);
      const scoreConditions: any[] = [];

      for (const word of words) {
        const regex = new RegExp(word, "i");

        scoreConditions.push({
          $cond: [
            {
              $regexMatch: {
                input: {
                  $ifNull: [
                    {
                      $convert: {
                        input: "$ogTitle",
                        to: "string",
                        onError: "",
                      },
                    },
                    "",
                  ],
                },
                regex,
              },
            },
            100,
            0,
          ],
        });

        scoreConditions.push({
          $cond: [
            {
              $gt: [
                {
                  $size: {
                    $filter: {
                      input: { $ifNull: ["$business.bizSearchTags", []] },
                      as: "tag",
                      cond: {
                        $regexMatch: {
                          input: {
                            $ifNull: [
                              {
                                $convert: {
                                  input: "$$tag",
                                  to: "string",
                                  onError: "",
                                },
                              },
                              "",
                            ],
                          },
                          regex,
                        },
                      },
                    },
                  },
                },
                0,
              ],
            },
            50,
            0,
          ],
        });

        scoreConditions.push({
          $cond: [
            {
              $gt: [
                {
                  $size: {
                    $filter: {
                      input: { $ifNull: ["$itemGroups.items", []] },
                      as: "service",
                      cond: {
                        $regexMatch: {
                          input: {
                            $ifNull: [
                              {
                                $convert: {
                                  input: "$$service.name",
                                  to: "string",
                                  onError: "",
                                },
                              },
                              "",
                            ],
                          },
                          regex,
                        },
                      },
                    },
                  },
                },
                0,
              ],
            },
            80,
            0,
          ],
        });

        scoreConditions.push({
          $cond: [
            {
              $regexMatch: {
                input: {
                  $ifNull: [
                    {
                      $convert: {
                        input: "$business.addressLocality",
                        to: "string",
                        onError: "",
                      },
                    },
                    "",
                  ],
                },
                regex,
              },
            },
            30,
            0,
          ],
        });

        scoreConditions.push({
          $cond: [
            {
              $regexMatch: {
                input: {
                  $ifNull: [
                    {
                      $convert: {
                        input: "$business.city",
                        to: "string",
                        onError: "",
                      },
                    },
                    "",
                  ],
                },
                regex,
              },
            },
            20,
            0,
          ],
        });
      }

      pipeline.push({
        $addFields: {
          textMatchScore: { $add: scoreConditions },
        },
      });
    } else {
      pipeline.push({ $addFields: { textMatchScore: 0 } });
    }

    const useGeo = q.latitude && q.longitude;
    if (useGeo) {
      const deg2rad = Math.PI / 180;
      const R = 6371; // Earth radius km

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
                        { $cos: q.latitude * deg2rad },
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
                                  q.longitude * deg2rad,
                                ],
                              },
                            },
                          ],
                        },
                      ],
                    },
                    {
                      $multiply: [
                        { $sin: q.latitude * deg2rad },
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
    }

    pipeline.push({
      $addFields: {
        locationMatchPriority: {
          $cond: [
            { $and: ["$cityMatched", "$areaMatched"] },
            LocationMatchPriority.AREA_AND_CITY,
            {
              $cond: [
                "$cityMatched",
                LocationMatchPriority.CITY_ONLY,
                {
                  $cond: [
                    "$stateMatched",
                    LocationMatchPriority.STATE_ONLY,
                    LocationMatchPriority.OTHER,
                  ],
                },
              ],
            },
          ],
        },
      },
    });

    if (useGeo) {
      pipeline.push({
        $addFields: {
          distanceZone: {
            $switch: {
              branches: [
                { case: { $lte: ["$distanceKm", 10] }, then: 1 },
                { case: { $lte: ["$distanceKm", 25] }, then: 2 },
                { case: { $lte: ["$distanceKm", 50] }, then: 3 },
                { case: { $lte: ["$distanceKm", 100] }, then: 4 },
                { case: { $lte: ["$distanceKm", 250] }, then: 5 },
                { case: { $lte: ["$distanceKm", 500] }, then: 6 },
              ],
              default: 7,
            },
          },
        },
      });
    } else {
      pipeline.push({
        $addFields: {
          distanceZone: 999, // No geo data - lowest priority
        },
      });
    }

    // Calculate rating-based score for relevance
    // Formula: (rating * log10(ratingCount + 1) * 10)
    pipeline.push({
      $addFields: {
        ratingScore: {
          $multiply: [
            { $ifNull: ["$business.ratingValue", 0] },
            {
              $multiply: [
                {
                  $log10: {
                    $add: [{ $ifNull: ["$business.ratingCount", 0] }, 1],
                  },
                },
                10,
              ],
            },
          ],
        },
      },
    });

    pipeline.push({
      $addFields: {
        locationScore: {
          $cond: [
            { $and: ["$cityMatched", "$areaMatched"] },
            100,
            {
              $cond: [
                "$cityMatched",
                50,
                {
                  $cond: ["$stateMatched", 25, 0],
                },
              ],
            },
          ],
        },
      },
    });

    pipeline.push({
      $addFields: {
        score: {
          $add: ["$textMatchScore", "$locationScore", "$ratingScore"],
        },
      },
    });

    let sortCriteria: any = {};

    switch (q.sortBy) {
      case SortOption.NEAREST:
        sortCriteria = {
          distanceZone: 1,
          ...(useGeo ? { distanceKm: 1 } : { score: -1 }),
        };
        break;
      case SortOption.HIGHEST_RATED:
        sortCriteria = {
          distanceZone: 1,
          ratingScore: -1,
          ...(useGeo ? { distanceKm: 1 } : {}),
        };
        break;
      case SortOption.MOST_LIKED:
        sortCriteria = {
          distanceZone: 1,
          "analytics.favCount": -1,
          ...(useGeo ? { distanceKm: 1 } : {}),
        };
        break;
      case SortOption.RELEVANCE:
      default:
        sortCriteria = {
          locationMatchPriority: 1,
          distanceZone: 1,
          score: -1,
          ...(useGeo ? { distanceKm: 1 } : {}),
        };
    }

    pipeline.push({
      $sort: sortCriteria,
    });

    pipeline.push({
      $project: {
        _id: 0,
        bizId: 1,
        ogTitle: 1,
        ogImage: 1,
        ogUrl: 1,
        slug: 1,
        location: 1,
        landmark: 1,
        description: 1,
        allowBooking: 1,
        "business.addressLocality": 1,
        "business.city": 1,
        "business.postalCode": 1,
        "business.state": 1,
        "business.addressCountry": 1,
        "business.status": 1,
        "business.lastOpen": 1,
        "business.ratingCount": 1,
        "business.ratingValue": 1,
        "business.telephone": 1,
        "business.bizType": 1,
        "business.bizTypeId": 1,
        "business.bizCat": 1,
        "business.priceCat": 1,
        "analytics.favCount": 1,
        "banner.images": 1,
        "profileImages.images": 1,
        "business.workDays": 1,
        "business.openTime": 1,
        "business.closeTime": 1,
        cityMatched: 1,
        areaMatched: 1,
        stateMatched: 1,
        textMatchScore: 1,
        locationMatchPriority: 1,
        distanceZone: 1,
        locationScore: 1,
        ratingScore: 1,
        score: 1,
        ...(useGeo ? { distanceKm: 1 } : {}),
      },
    });

    const page = Math.max(q.page, 0);
    const limit = Math.min(q.limit, 100);
    const skip = page * limit;

    pipeline.push({
      $facet: {
        data: [{ $skip: skip }, { $limit: limit }],
        meta: [{ $count: "totalItems" }],
      },
    });

    const [result] = await collection.aggregate(pipeline).toArray();

    const rawItems = result?.data ?? [];
    const totalItems = result?.meta?.[0]?.totalItems ?? 0;
    const totalPages = Math.ceil(totalItems / limit);

    const session = await getSessionServer();
    const suid = session?.suid ?? 0;

    let bizCustomerDocs: any[] = [];
    if (suid && rawItems.length > 0) {
      const bizIds = rawItems.map((r: any) => r.bizId);
      bizCustomerDocs = await db
        .collection("bizCustomer")
        .find({ suid, bizId: { $in: bizIds } })
        .toArray();
    }

    const data: BizCardModel[] = rawItems.map((doc: any) =>
      buildWebBizSearchResponse(doc, bizCustomerDocs),
    );

    const countryCode = data[0]?.countryCode || "IN";
    const periodId = getPeriodId(countryCode);

    if (q.name.length > 0) {
      await updateBizSearch(
        db,
        { name: q.name, city: q.city, area: q.area },
        periodId,
        data,
        suid ?? 0,
        q.searchId || undefined,
      );

      insertMatchedUserActions(db, data, periodId, suid, q.bizRoles);
    }

    const pagination: PaginationProps = {
      page: page + 1,
      limit: limit,
      totalItems,
      totalPages,
      hasNext: page + 1 < totalPages,
      hasPrev: page > 0,
    };

    const response: {
      data: BizCardModel[];
      pagination: PaginationProps;
    } = {
      data,
      pagination,
    };

    return NextResponse.json(response);
  } catch (err: any) {
    console.error("Search error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", details: err.message },
      { status: 500 },
    );
  }
}

export function buildWebBizSearchResponse(
  bizDoc: any,
  bizCustomerDocs: any[] = [],
  liked: boolean | undefined = undefined,
) {
  const b = bizDoc.business ?? {};
  const bizId = Number(bizDoc.bizId ?? 0);

  const countryCode = String(b.addressCountry ?? "");
  const lastOpenStr = String(b.lastOpen ?? "");
  const workDays = Number(b.workDays ?? 0);
  let status = String(b.status ?? MasterQStatus.Closed);
  const openTime = String(b.openTime ?? "");
  const closeTime = String(b.closeTime ?? "");

  status = getBizOperStatus(
    status,
    countryCode,
    workDays,
    openTime,
    closeTime,
    lastOpenStr,
  );

  const isLiked =
    liked ??
    bizCustomerDocs.some(
      (doc) => doc.bizId === bizId && Boolean(doc.liked ?? false) === true,
    );

  const bizType = String(b.bizType ?? "");

  const storageBaseUrl = process.env.NEXT_PUBLIC_DIGITALOCEAN_BASE_URL;

  let logo = String(bizDoc.ogImage ?? "");
  if (logo.length <= 0) {
    logo = `${storageBaseUrl}/default/Logo.png`;
  }

  let bannerImages = bizDoc.banner?.images?.map((doc) => doc.url) ?? [];
  if (bannerImages.length === 0) {
    const bannerImage =
      storageBaseUrl +
      `/banners/${bizType.toLowerCase().replaceAll(" ", "_")}.jpg`;

    bannerImages.push(bannerImage);
  }

  const profileImages =
    bizDoc.profileImages?.images?.map((doc) => doc.url) ?? [];

  return {
    bizId: bizId,
    name: String(bizDoc.ogTitle ?? ""),
    qlogo: logo,
    shareUrl: String(bizDoc.ogUrl ?? ""),
    slugName: String(bizDoc.slug ?? ""),
    location: String(bizDoc.location ?? ""),
    landmark: String(bizDoc.landmark ?? ""),
    description: String(bizDoc.description ?? ""),
    countryCode: countryCode,
    status: status,
    reviewCount: Number(b.ratingCount ?? 0),
    rating: Number(b.ratingValue ?? 0),
    phone: String(b.telephone ?? ""),
    searchId: "",
    bizType: bizType,
    bizTypeId: String(b.bizTypeId ?? ""),
    bizCat: String(b.bizCat ?? ""),
    priceCat: String(b.priceCat ?? ""),
    favourite: isLiked,
    favCount: Number(bizDoc.analytics?.favCount ?? 0),
    distance: Number(bizDoc.distanceKm ?? 0),
    banners: bannerImages,
    profileImages: profileImages,
    allowBooking: Boolean(b.allowBooking ?? true),
    textMatchScore: Number(bizDoc.textMatchScore ?? 0),
    locPriority: Number(bizDoc.locationMatchPriority ?? 10),
    area: String(b.addressLocality ?? ""),
    city: String(b.city ?? ""),
    pincode: String(b.postalCode ?? ""),
  };
}

async function updateBizSearch(
  db: Db,
  webBizSearchRequest: any,
  periodId: number,
  searchResponses: any[],
  suid: number,
  existingSearchId?: string,
) {
  const searchId = existingSearchId || new ObjectId().toString();

  searchResponses.forEach((searchResponse) => {
    searchResponse.searchId = searchId;
  });

  const collection = db.collection("bizSearch");

  // Only the first page of a search session creates the audit record —
  // later pages reuse that same searchId instead of creating another
  // document, but still grow its matchBizCount by however many more
  // businesses this page matched.
  if (existingSearchId) {
    try {
      await collection.updateOne({ _id: searchId } as any, {
        $inc: { matchBizCount: searchResponses.length },
      });
    } catch (error) {
      console.error("Error updating matchBizCount on bizSearch", error);
    }
    return;
  }

  try {
    const bizSearchMap: any = {
      _id: searchId,
      periodId,
      searchText: webBizSearchRequest.name,
      city: webBizSearchRequest.city,
      area: webBizSearchRequest.area,
      matchBizCount: searchResponses.length,
      searchedBy: suid,
      searchedOn: new Date().toISOString(),
    };

    await collection.insertOne(bizSearchMap);
  } catch (error) {
    console.error("Error updating business search to MongoDB", error);
  }
}

export async function insertMatchedUserActions(
  db: Db,
  searchResponses: any[],
  periodId: number,
  suid: number = 0,
  bizRoles: BizRole[] = [],
) {
  if (!searchResponses?.length) return;

  const collection = db.collection("userActions");

  const session = await getSessionServer();

  const docs = searchResponses.map((biz) => ({
    bizId: biz.bizId,
    suid,
    userType: resolveUserType({
      appTestUser: session?.appTestUser,
      loginMode: session?.loginMode,
      bizId: biz.bizId,
      bizRoles,
    }),
    periodId,
    searchId: biz.searchId ?? "",
    [UserActionCode.MATCHED]: 1,
    createdAt: new Date(),
  }));

  await collection.insertMany(docs);
}
