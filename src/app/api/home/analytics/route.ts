import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { getTodayPeriodId } from "@/lib/utils/timeUtils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const periodParam = searchParams.get("periodId");
    const tabParam = searchParams.get("tab"); // "home" | "business" | "searches"

    const todayPeriodId = getTodayPeriodId(330);
    const periodId = periodParam ? Number(periodParam) : todayPeriodId;
    const isHome = tabParam === "home";

    const db = await getDb();

    // ── SEARCHES: per search-session journey (search text → businesses
    // matched/clicked → what the customer did on each) ─────────────────
    // The analytics collection is aggregated by (bizId, periodId,
    // userType) with no searchId at all, so this reads the raw
    // userActions instead — every action a user takes on a business
    // found via search carries that search's searchId, so grouping by it
    // reconstructs the full journey.
    if (tabParam === "searches") {
      const SEARCH_METRIC_KEYS = [
        "matched",
        "visit",
        "callcc",
        "whatsappcc",
        "enqInit",
        "enqSubmit",
        "bookInit",
        "bookSubmit",
        "offercc",
        "servicecc",
        "groupcc",
        "imagecc",
        "reviewcc",
        "sharecc",
        "likecc",
      ] as const;

      const sumFields = Object.fromEntries(
        SEARCH_METRIC_KEYS.map((k) => [k, { $sum: `$${k}` }]),
      );
      const passFields = Object.fromEntries(
        SEARCH_METRIC_KEYS.map((k) => [k, `$${k}`]),
      );

      const pipeline = [
        { $match: { periodId, searchId: { $exists: true, $nin: ["", null] } } },
        {
          $group: {
            _id: { searchId: "$searchId", bizId: "$bizId" },
            ...sumFields,
          },
        },
        {
          $group: {
            _id: "$_id.searchId",
            businesses: {
              $push: { bizId: "$_id.bizId", ...passFields },
            },
          },
        },
        {
          $lookup: {
            from: "bizSearch",
            localField: "_id",
            foreignField: "_id",
            as: "searchInfo",
          },
        },
        { $unwind: { path: "$searchInfo", preserveNullAndEmptyArrays: true } },
        { $sort: { "searchInfo.searchedOn": -1 } },
        { $limit: 200 },
      ];

      const rows = await db
        .collection("userActions")
        .aggregate(pipeline)
        .toArray();

      const allBizIds = Array.from(
        new Set(rows.flatMap((r) => r.businesses.map((b: any) => b.bizId))),
      );

      const bizInfos = allBizIds.length
        ? await db
            .collection("bizProfile")
            .find(
              { bizId: { $in: allBizIds } },
              {
                projection: {
                  _id: 0,
                  bizId: 1,
                  name: "$ogTitle",
                  logo: "$ogImage",
                },
              },
            )
            .toArray()
        : [];
      const bizInfoMap = new Map(bizInfos.map((b: any) => [b.bizId, b]));

      const result = rows.map((row) => {
        const businesses = row.businesses.map((b: any) => ({
          ...b,
          name: bizInfoMap.get(b.bizId)?.name ?? null,
          logo: bizInfoMap.get(b.bizId)?.logo ?? null,
        }));

        const clickedBizCount = businesses.filter((b: any) =>
          SEARCH_METRIC_KEYS.some((k) => k !== "matched" && (b[k] ?? 0) > 0),
        ).length;

        return {
          searchId: row._id,
          searchText: row.searchInfo?.searchText ?? "",
          city: row.searchInfo?.city ?? "",
          area: row.searchInfo?.area ?? "",
          searchedOn: row.searchInfo?.searchedOn ?? null,
          matchBizCount: row.searchInfo?.matchBizCount ?? businesses.length,
          clickedBizCount,
          businesses,
        };
      });

      return NextResponse.json(result);
    }

    // ── HOME: bizId == 0 ─────────────────────────────────────────────
    if (isHome) {
      const pipeline = [
        { $match: { bizId: 0, periodId } },
        {
          $group: {
            _id: null,
            // sum every possible metric field
            hVisit: { $sum: "$hVisit" },
            hVisitSec: { $sum: "$hVisitSec" },
            hLoginPrompt: { $sum: "$hLoginPrompt" },
            hLoginRequest: { $sum: "$hLoginRequest" },
            hLoginSuccess: { $sum: "$hLoginSuccess" },
            addBiz: { $sum: "$addBiz" },
            locationDropdown: { $sum: "$locationDropdown" },
            locationSearch: { $sum: "$locationSearch" },
            locationChange: { $sum: "$locationChange" },
            hotCatcc: { $sum: "$hotCatcc" },
            bizHVisit: { $sum: "$bizHVisit" },
            bizHLike: { $sum: "$bizHLike" },
            bizHShare: { $sum: "$bizHShare" },
            offerHcc: { $sum: "$offerHcc" },
            offerHLike: { $sum: "$offerHLike" },
            offerHShare: { $sum: "$offerHShare" },
            offerHBook: { $sum: "$offerHBook" },
            expCitiescc: { $sum: "$expCitiescc" },
            mktVidcc: { $sum: "$mktVidcc" },
            htestimonial: { $sum: "$htestimonial" },
            search: { $sum: "$search" },
            matched: { $sum: "$matched" },
            matchVisit: { $sum: "$matchVisit" },
            matchCall: { $sum: "$matchCall" },
            matchWhatsapp: { $sum: "$matchWhatsapp" },
            matchLike: { $sum: "$matchLike" },
            matchShare: { $sum: "$matchShare" },
          },
        },
        {
          $project: {
            _id: 0,
            periodId: 0,
            bizId: 0,
            suid: 0,
            userType: 0,
            createdAt: 0,
            updatedAt: 0,
          },
        },
      ];

      const rows = await db
        .collection("analytics")
        .aggregate(pipeline)
        .toArray();
      const todayAnalytics = rows[0] ?? {};

      return NextResponse.json([{ _id: 0, todayAnalytics }]);
    }

    // ── BUSINESS: bizId > 0 ──────────────────────────────────────────
    // Step 1: aggregate per bizId + userType
    const pipeline = [
      { $match: { bizId: { $gt: 0 }, periodId } },
      {
        $group: {
          _id: { bizId: "$bizId", userType: "$userType" },
          matched: { $sum: "$matched" },
          visit: { $sum: "$visit" },
          visitSec: { $sum: "$visitSec" },
          linkVisit: { $sum: "$linkVisit" },
          qrVisit: { $sum: "$qrVisit" },
          callcc: { $sum: "$callcc" },
          whatsappcc: { $sum: "$whatsappcc" },
          enqInit: { $sum: "$enqInit" },
          enqSubmit: { $sum: "$enqSubmit" },
          bookInit: { $sum: "$bookInit" },
          bookSubmit: { $sum: "$bookSubmit" },
          offercc: { $sum: "$offercc" },
          offerShare: { $sum: "$offerShare" },
          offerBookInit: { $sum: "$offerBookInit" },
          offerBookSubmit: { $sum: "$offerBookSubmit" },
          offerEnqInit: { $sum: "$offerEnqInit" },
          offerEnqSubmit: { $sum: "$offerEnqSubmit" },
          servicecc: { $sum: "$servicecc" },
          servinfocc: { $sum: "$servinfocc" },
          groupcc: { $sum: "$groupcc" },
          combocc: { $sum: "$combocc" },
          productcc: { $sum: "$productcc" },
          imagecc: { $sum: "$imagecc" },
          imageSec: { $sum: "$imageSec" },
          reelscc: { $sum: "$reelscc" },
          reelsSec: { $sum: "$reelsSec" },
          reviewcc: { $sum: "$reviewcc" },
          reviewSec: { $sum: "$reviewSec" },
          faqcc: { $sum: "$faqcc" },
          sharecc: { $sum: "$sharecc" },
          likecc: { $sum: "$likecc" },
          fbcc: { $sum: "$fbcc" },
          instacc: { $sum: "$instacc" },
          lncc: { $sum: "$lncc" },
          xcc: { $sum: "$xcc" },
          youtubecc: { $sum: "$youtubecc" },
          mailcc: { $sum: "$mailcc" },
          webcc: { $sum: "$webcc" },
          branchcc: { $sum: "$branchcc" },
          locationcc: { $sum: "$locationcc" },
          loginPrompt: { $sum: "$loginPrompt" },
          loginRequest: { $sum: "$loginRequest" },
          loginSuccess: { $sum: "$loginSuccess" },
          registration: { $sum: "$registration" },
        },
      },
      // Step 2: group again by bizId, collect userType buckets
      {
        $group: {
          _id: "$_id.bizId",
          buckets: {
            $push: {
              userType: "$_id.userType",
              data: {
                matched: "$matched",
                visit: "$visit",
                visitSec: "$visitSec",
                linkVisit: "$linkVisit",
                qrVisit: "$qrVisit",
                callcc: "$callcc",
                whatsappcc: "$whatsappcc",
                enqInit: "$enqInit",
                enqSubmit: "$enqSubmit",
                bookInit: "$bookInit",
                bookSubmit: "$bookSubmit",
                offercc: "$offercc",
                offerShare: "$offerShare",
                offerBookInit: "$offerBookInit",
                offerBookSubmit: "$offerBookSubmit",
                offerEnqInit: "$offerEnqInit",
                offerEnqSubmit: "$offerEnqSubmit",
                servicecc: "$servicecc",
                servinfocc: "$servinfocc",
                groupcc: "$groupcc",
                combocc: "$combocc",
                productcc: "$productcc",
                imagecc: "$imagecc",
                imageSec: "$imageSec",
                reelscc: "$reelscc",
                reelsSec: "$reelsSec",
                reviewcc: "$reviewcc",
                reviewSec: "$reviewSec",
                faqcc: "$faqcc",
                sharecc: "$sharecc",
                likecc: "$likecc",
                fbcc: "$fbcc",
                instacc: "$instacc",
                lncc: "$lncc",
                xcc: "$xcc",
                youtubecc: "$youtubecc",
                mailcc: "$mailcc",
                webcc: "$webcc",
                branchcc: "$branchcc",
                locationcc: "$locationcc",
                loginPrompt: "$loginPrompt",
                loginRequest: "$loginRequest",
                loginSuccess: "$loginSuccess",
                registration: "$registration",
              },
            },
          },
        },
      },
      // Step 3: join biz info
      {
        $lookup: {
          from: "bizProfile",
          localField: "_id",
          foreignField: "bizId",
          as: "bizInfo",
          pipeline: [
            {
              $project: {
                _id: 0,
                bizId: 1,
                name: "$ogTitle",
                logo: "$ogImage",
              },
            },
          ],
        },
      },
      {
        $unwind: { path: "$bizInfo", preserveNullAndEmptyArrays: true },
      },
      { $sort: { _id: 1 } },
    ];

    const rows = await db.collection("analytics").aggregate(pipeline).toArray();

    // Step 4: compute totals in JS and shape response
    const METRIC_KEYS = [
      "matched",
      "visit",
      "visitSec",
      "linkVisit",
      "qrVisit",
      "callcc",
      "whatsappcc",
      "enqInit",
      "enqSubmit",
      "bookInit",
      "bookSubmit",
      "offercc",
      "offerShare",
      "offerBookInit",
      "offerBookSubmit",
      "offerEnqInit",
      "offerEnqSubmit",
      "servicecc",
      "servinfocc",
      "groupcc",
      "combocc",
      "productcc",
      "imagecc",
      "imageSec",
      "reelscc",
      "reelsSec",
      "reviewcc",
      "reviewSec",
      "faqcc",
      "sharecc",
      "likecc",
      "fbcc",
      "instacc",
      "lncc",
      "xcc",
      "youtubecc",
      "mailcc",
      "webcc",
      "branchcc",
      "locationcc",
      "loginPrompt",
      "loginRequest",
      "loginSuccess",
      "registration",
    ];

    const result = rows.map((row) => {
      // Build typed buckets: { S: {...}, C: {...}, T: {...} }
      const byType: Record<string, Record<string, number>> = {};
      const total: Record<string, number> = {};

      for (const bucket of row.buckets) {
        const ut = bucket.userType as string;
        byType[ut] = bucket.data;

        // Accumulate totals
        for (const key of METRIC_KEYS) {
          total[key] = (total[key] ?? 0) + (bucket.data[key] ?? 0);
        }
      }

      return {
        _id: row._id,
        bizInfo: row.bizInfo ?? null,
        // Overall (all userTypes combined)
        total,
        // Per userType buckets
        byType, // e.g. byType.S, byType.C, byType.T
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[analytics] error:", error);
    return NextResponse.json([], { status: 200 });
  }
}
