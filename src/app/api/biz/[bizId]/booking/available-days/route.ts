import { AvailableDay } from "@/types/AvailableDays";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { getBitKeys, getTimezoneOffset, addMinutes, getWorkDayFromDate, getRegionalDayStartInUTC } from "@/lib/utils/helpers";
import { WorkStatus } from "@/enums/WorkStatus";
import { formatDateSSSZ } from "@/lib/utils/timeUtils";
import { date } from "zod";

export const runtime = "nodejs";

export async function GET(req: Request, context: any) {
  
  const params = await context.params;
  const bizIdStr = params?.bizId;
  const bizId = parseInt(bizIdStr, 10);

  const db = await getDb();
  const response = await db
    .collection("bizProfile")
    .findOne(
      { bizId: bizId },
      {
        projection: {
          "business.addressCountry": 1,
          "business.workDays": 1,
          "business.bookingLeadDays": 1,
          _id: 0,
        },
      }
    );  

  const countryCode = String(response?.business.addressCountry ?? "");
  const timezoneOffsetMins = getTimezoneOffset(countryCode);

  const bizWorkDays = getBitKeys(Number(response?.business.workDays ?? 0));
  const bookingLeadDays = Number(response?.business.bookingLeadDays ?? 15);

  const days: AvailableDay[] = [];

  const regionalNow = addMinutes(new Date(), timezoneOffsetMins);


  for (let i = 0; i < bookingLeadDays; i++) {
    const regionalDate = new Date(regionalNow.getTime());
    regionalDate.setUTCDate(regionalDate.getUTCDate() + i);
    regionalDate.setUTCHours(0, 0, 0, 0);

    const dayOfDate = getWorkDayFromDate(regionalDate);
    const workStatus = bizWorkDays.includes(dayOfDate) ? WorkStatus.ON : WorkStatus.OFF;

    const dayStartInUTC = getRegionalDayStartInUTC(regionalDate, timezoneOffsetMins);

    days.push({
      date: formatDateSSSZ(dayStartInUTC),
      workStatus,
    });
  }

  console.log(`days ----- > ${JSON.stringify(days)}`);

  return NextResponse.json(days);
}
