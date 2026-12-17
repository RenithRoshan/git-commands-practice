import cron from "node-cron";
import { getDb } from "../mongo";

const CAMPAIGN_ROI_COLLECTION = "campaignROI";
const DAY_CAMPAIGN_REPORT_COLLECTION = "dayCampaignReport";
const BIZ_PROFILE_COLLECTION = "bizProfile";

const COUNTRY_TIMEZONE_MAP: Record<string, string> = {
  IN: "Asia/Kolkata",
  SG: "Asia/Singapore",
  LK: "Asia/Colombo",
};

const STATUS_FIELD_MAP: Record<string, string> = {
  VIEWED: "viewCount",
  CLICKED: "clickedCount",
  PREBOOK: "preBookCount",
  BOOKED: "bookedCount",
  SERVED: "servedCount",
  NOSHOW: "noShowCount",
};

function getRegionalYesterdayRangeUTC(timezone: string) {
  const regionalNow = new Date(
    new Date().toLocaleString("en-US", { timeZone: timezone })
  );

  const regionalYesterday = new Date(regionalNow);
  regionalYesterday.setDate(regionalYesterday.getDate() - 1);
  regionalYesterday.setHours(0, 0, 0, 0);

  const regionalStart = new Date(regionalYesterday);
  const regionalEnd = new Date(regionalYesterday);
  regionalEnd.setHours(23, 59, 59, 999);

  const startUTC = new Date(regionalStart.toISOString());
  const endUTC = new Date(regionalEnd.toISOString());

  const yy = regionalYesterday.getFullYear().toString().slice(-2);
  const mm = String(regionalYesterday.getMonth() + 1).padStart(2, "0");
  const dd = String(regionalYesterday.getDate()).padStart(2, "0");

  return {
    startUTC,
    endUTC,
    periodId: Number(`${yy}${mm}${dd}`),
  };
}

async function getBizIdsByCountry(countryCode: string): Promise<number[]> {
  const db = await getDb();

  const rows = await db
    .collection(BIZ_PROFILE_COLLECTION)
    .find(
      { "business.addressCountry": countryCode },
      { projection: { bizId: 1, _id: 0 } }
    )
    .toArray();

  return rows.map(r => r.bizId);
}

async function aggregateCampaignROI(
  bizIds: number[],
  startUTC: Date,
  endUTC: Date
) {
  const db = await getDb();

  return db.collection(CAMPAIGN_ROI_COLLECTION).aggregate([
    {
      $match: {
        bizId: { $in: bizIds },
        createdOn: { $gte: startUTC, $lte: endUTC },
      },
    },
    {
      $group: {
        _id: {
          bizId: "$bizId",
          campId: "$campId",
          status: "$status",
        },
        count: { $sum: 1 },
        totalSales: { $sum: "$netAmount" },
      },
    },
  ]).toArray();
}

function buildDayCampaignReports(
  rows: any[],
  periodId: number
) {
  const map: Record<string, any> = {};

  for (const row of rows) {
    const { bizId, campId, status } = row._id;
    const key = `${bizId}_${campId}`;

    if (!map[key]) {
      map[key] = {
        bizId,
        campId,
        periodId,
        viewCount: 0,
        clickedCount: 0,
        preBookCount: 0,
        bookedCount: 0,
        servedCount: 0,
        noShowCount: 0,
        totalSales: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    const field = STATUS_FIELD_MAP[status];
    if (field) {
      map[key][field] += row.count;
    }

    map[key].totalSales += row.totalSales || 0;
  }

  return Object.values(map);
}

async function saveReports(reports: any[]) {
  if (!reports.length) return;

  const db = await getDb();
  const collection = db.collection(DAY_CAMPAIGN_REPORT_COLLECTION);

  const bulkOps = reports.map(r => ({
    updateOne: {
      filter: {
        bizId: r.bizId,
        campId: r.campId,
        periodId: r.periodId,
      },
      update: {
        $set: { ...r, updatedAt: new Date() },
        $setOnInsert: { createdAt: new Date() },
      },
      upsert: true,
    },
  }));

  await collection.bulkWrite(bulkOps);
}

async function runDailyReportForCountry(
  countryCode: string,
  timezone: string
) {
  console.log(`[CRON] ${countryCode} | Starting report`);

  const bizIds = await getBizIdsByCountry(countryCode);
  if (!bizIds.length) {
    console.log(`[CRON] ${countryCode} | No businesses found`);
    return;
  }

  const { startUTC, endUTC, periodId } =
    getRegionalYesterdayRangeUTC(timezone);

  const rows = await aggregateCampaignROI(bizIds, startUTC, endUTC);
  const reports = buildDayCampaignReports(rows, periodId);

  await saveReports(reports);

  console.log(
    `[CRON] ${countryCode} | Completed | Period=${periodId} | Records=${reports.length}`
  );
}

export function initializeCronJobs() {
  if (
    process.env.NODE_ENV !== "production" &&
    process.env.ENABLE_CRON !== "true"
  ) {
    console.log("[CRON] Disabled (set ENABLE_CRON=true)");
    return;
  }

  console.log("[CRON] Initializing daily campaign report jobs");

  for (const [countryCode, timezone] of Object.entries(
    COUNTRY_TIMEZONE_MAP
  )) {
    cron.schedule(
      "0 0 * * *",
      async () => {
        try {
          await runDailyReportForCountry(countryCode, timezone);
        } catch (err) {
          console.error(`[CRON] ${countryCode} failed`, err);
        }
      },
      { timezone }
    );

    console.log(`[CRON] Scheduled ${countryCode} @ ${timezone}`);
  }
}
