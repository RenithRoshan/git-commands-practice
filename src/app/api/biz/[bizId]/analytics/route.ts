import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { UserType } from "@/enums/UserType";

export interface AnalyticsResponse {
  bizId: number;
  totals: AnalyticsTotals;
  favOffers: FavOffer[];
}

export interface AnalyticsTotals {
  matched: number;
  matchVisit: number;
  matchCall: number;
  matchWhatsapp: number;
  linkVisit: number;
  qrVisit: number;
  visit: number;
  registration: number;
  visitHrs: number;
  offercc: number;
  combocc: number;
  servicecc: number;
  groupcc: number;
  servinfocc: number;
  likecc: number;
  reviewcc: number;
  reviewHrs: number;
  imagecc: number;
  imageHrs: number;
  reelscc: number;
  reelsHrs: number;
  sharecc: number;
  fbcc: number;
  instacc: number;
  webcc: number;
  lncc: number;
  xcc: number;
  branchcc: number;
  callcc: number;
  whatsappcc: number;
  loginPrompt: number;
  loginRequest: number;
  loginSuccess: number;
  enqInit: number;
  enqSubmit: number;
  bookInit: number;
  bookSubmit: number;
  revenueValue: number;
  actualValue: number;
}

export interface FavOffer {
  header: string;
  image: string;
  favCount: number;
}

export async function GET(req: Request, context: any) {
  try {
    const params = await context.params;
    const bizIdStr = params?.bizId;

    if (!bizIdStr) {
      return NextResponse.json({ error: "bizId is required" }, { status: 400 });
    }

    const bizId = parseInt(bizIdStr, 10);

    const { searchParams } = new URL(req.url);
    const userTypeParam = searchParams.get("userType");
    const userType = userTypeParam ?? UserType.CUSTOMER;

    const db = await getDb();

    const analyticsCollection = db.collection("analytics");
    const pipelineTotals = [
      {
        $match: {
          bizId,
          userType: userType,
        },
      },
      {
        $group: {
          _id: null,

          matched: { $sum: "$matched" },
          matchVisit: { $sum: "$matchVisit" },
          matchCall: { $sum: "$matchCall" },
          matchWhatsapp: { $sum: "$matchWhatsapp" },

          linkVisit: { $sum: "$linkVisit" },
          qrVisit: { $sum: "$qrVisit" },
          visit: { $sum: "$visit" },

          registration: { $sum: "$registration" },

          visitHrs: { $sum: "$visitHrs" },

          offercc: { $sum: "$offercc" },
          combocc: { $sum: "$combocc" },
          servicecc: { $sum: "$servicecc" },
          groupcc: { $sum: "$groupcc" },
          servinfocc: { $sum: "$servinfocc" },

          likecc: { $sum: "$likecc" },

          reviewcc: { $sum: "$reviewcc" },
          reviewHrs: { $sum: "$reviewHrs" },

          imagecc: { $sum: "$imagecc" },
          imageHrs: { $sum: "$imageHrs" },

          reelscc: { $sum: "$reelscc" },
          reelsHrs: { $sum: "$reelsHrs" },

          sharecc: { $sum: "$sharecc" },

          fbcc: { $sum: "$fbcc" },
          instacc: { $sum: "$instacc" },
          webcc: { $sum: "$webcc" },
          lncc: { $sum: "$lncc" },
          xcc: { $sum: "$xcc" },

          branchcc: { $sum: "$branchcc" },

          callcc: { $sum: "$callcc" },
          whatsappcc: { $sum: "$whatsappcc" },

          loginPrompt: { $sum: "$loginPrompt" },
          loginRequest: { $sum: "$loginRequest" },
          loginSuccess: { $sum: "$loginSuccess" },

          enqInit: { $sum: "$enqInit" },
          enqSubmit: { $sum: "$enqSubmit" },

          bookInit: { $sum: "$bookInit" },
          bookSubmit: { $sum: "$bookSubmit" },

          revenueValue: { $sum: "$revenueValue" },
          actualValue: { $sum: "$actualValue" },
        },
      },
      {
        $project: { _id: 0 },
      },
    ];

    const [totalsResult] = await analyticsCollection
      .aggregate(pipelineTotals)
      .toArray();
    const totals = totalsResult || {};

    const profileCollection = db.collection("bizProfile");
    const offerPipeline: any[] = [
      { $match: { bizId: bizId } },
      { $unwind: "$offers" },
      { $match: { "offers.analytics.favCount": { $gt: 0 } } },
      { $sort: { "offers.analytics.favCount": -1 } },
      { $limit: 10 },
      {
        $project: {
          "offers.header": 1,
          "offers.image": 1,
          "offers.analytics.favCount": 1,
        },
      },
    ];

    const rawOffers = await profileCollection
      .aggregate(offerPipeline)
      .toArray();
    const favOffers = rawOffers.map((bizOffer: any) => ({
      header: String(bizOffer.offers?.header ?? ""),
      image: String(bizOffer.offers?.image ?? ""),
      favCount: Number(bizOffer.offers?.analytics?.favCount ?? 0),
    }));

    return NextResponse.json({ bizId, totals, favOffers });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 },
    );
  }
}
