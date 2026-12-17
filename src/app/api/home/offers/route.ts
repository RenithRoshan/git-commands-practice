import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { ExploreOffer } from "@/types/HomeViewModel";
import MongoQueryConst from "@/lib/config/MongoQueryConst";

export const runtime = "nodejs";

export async function GET(req: Request) {
  console.log("Offers Route");
  try {
    const url = new URL(req.url);
    const city = url.searchParams.get("city") || "";
    const latitude = Number(url.searchParams.get("lat"));
    const longitude = Number(url.searchParams.get("long"));
    const pageNo = parseInt(url.searchParams.get("pageNo") || "1", 10);
    const pageSize = parseInt(url.searchParams.get("pageSize") || "60", 10);

    const db = await getDb();
    const collection = db.collection("bizProfile");

    const safePageNumber = Math.max(pageNo, 1);
    const limit = pageSize;
    const skip = (safePageNumber - 1) * limit;

    const pipeline: any[] = [];

    const hasCoords = Number.isFinite(latitude) && Number.isFinite(longitude);
    if (hasCoords) {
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
    } else if (city.trim()) {
      pipeline.push({ $match: { "business.city": city.trim() } });
    }

    pipeline.push({ $unwind: "$offers" });
    pipeline.push({ $sort: { "offers.updatedOn": -1 } });
    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: limit });

    pipeline.push({
      $project: {
        _id: 0,
        bizId: 1,
        ogTitle: 1,
        slug: 1,
        "offers.image": 1,
        image: 1,
        branchName: 1,
        allowBooking: 1,
        "business.addressLocality": 1,
        "business.city": 1,
        "business.postalCode": 1,
        "business.bizType": 1,
        "business.addressCountry": 1,
        "business.bizTypeId": 1,
        "offers.id": 1,
        "offers.status": 1,
        "offers.itemId": 1,
        "offers.regularPrice": 1,
        "offers.offerPrice": 1,
        "offers.analytics.favCount": 1,
        "offers.campId": 1,
        "offers.duration": 1,
        "offers.details": 1,
        "offers.canBook": 1,
        "offers.canEnquire": 1,
      },
    });

    const rawItems = await collection.aggregate(pipeline).toArray();

    const { getSessionServer: getSession } =
      await import("@/lib/auth/server-only");

    const session = await getSession();
    const suid = session?.suid ?? null;

    const bizIds = rawItems.map((r: any) => r.bizId);
    const offerIds = rawItems.map((r: any) => Number(r.offers?.id ?? 0));

    let bizCustomerDocs: any[] = [];
    if (suid && bizIds.length > 0 && offerIds.length > 0) {
      bizCustomerDocs = await db
        .collection("bizCustomer")
        .find({
          suid,
          bizId: { $in: bizIds },
          "likedOffers.offerId": { $in: offerIds },
        })
        .toArray();
    }

    const offers: ExploreOffer[] = rawItems.map((bizOffer: any) => {
      const offerId = Number(bizOffer.offers?.id ?? 0);
      const bizId = bizOffer.bizId;

      const isOfferLiked = bizCustomerDocs.some(
        (doc) =>
          doc.bizId === bizId &&
          doc.likedOffers?.some((o: any) => Number(o.offerId) === offerId),
      );


      return {
        id: offerId,
        bizId: Number(bizId ?? 0),
        bizName: String(bizOffer.ogTitle ?? ""),
        slug: String(bizOffer.slug ?? ""),
        offerImage: String(bizOffer.offers?.image ?? ""),
        bizLogo: String(bizOffer.image ?? ""),
        branch: String(bizOffer.branchName ?? ""),
        area: String(bizOffer.business?.addressLocality ?? ""),
        category: String(bizOffer.business?.bizType ?? ""),
        categoryId: String(bizOffer.business?.bizTypeId ?? ""),
        offerStatus: String(bizOffer.offers?.status ?? ""),
        offerDescription: String(bizOffer.offers?.details ?? ""),
        regularPrice: Number(bizOffer.offers?.regularPrice ?? 0),
        offerPrice: Number(bizOffer.offers?.offerPrice ?? 0),
        favCount: Number(bizOffer.offers?.analytics?.favCount ?? 0),
        itemId: Number(bizOffer?.offers?.itemId ?? 0),
        favourite: isOfferLiked,
        addressCountry: String(bizOffer.business?.addressCountry ?? "IN"),
        campId: Number(bizOffer.offers?.campId ?? 0),
        duration: Number(bizOffer.offers?.duration ?? 0),
        canBook: Boolean(bizOffer.allowBooking ?? true) && Boolean(bizOffer.offers?.canBook ?? true),
        canEnquire: Boolean(bizOffer.offers?.canEnquire ?? false),
        city: String(bizOffer.city ?? ""),
        pinCode: String(bizOffer.postalCode ?? ""),
      };
    });

    return NextResponse.json(offers);
  } catch (e: any) {
    console.error("Error fetching offers:", e);
    return NextResponse.json(
      { error: "Failed to fetch offers" },
      { status: 500 },
    );
  }
}
