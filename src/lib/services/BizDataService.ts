import ApiService from "@/lib/services/ApiService";
import { BizInfo } from "@/types/BizInfo";
import { cache } from "react";
import { getCurrentDateTime } from "@/lib/utils/helpers";


const fetchBizProfile = async (slug: string): Promise<BizInfo> => {
   const isNode = typeof process !== 'undefined' && process.hrtime;
  const start = isNode ? process.hrtime.bigint() : BigInt(Math.floor(performance.now() * 1_000_000));
  console.groupCollapsed(`[BizDataService] Fetching BizProfile: ${slug}`);
  console.info(`⏱️ Request started at ${getCurrentDateTime()}`);

  try {
    const data = await ApiService.getBizProfile(slug);

    const end = isNode ? process.hrtime.bigint() : BigInt(Math.floor(performance.now() * 1_000_000));
    const durationMs = Number(end - start) / 1_000_000;
    console.info(`✅ Success (${durationMs.toFixed(2)} ms)`);

    return data;
  } catch (err) {
    const end = isNode ? process.hrtime.bigint() : BigInt(Math.floor(performance.now() * 1_000_000));
    const durationMs = Number(end - start) / 1_000_000;
    console.error(`❌ Failed after ${durationMs.toFixed(2)} ms`, err);
    throw err;
  } finally {
    console.groupEnd();
  }
};


export const getCachedBizProfile = cache(fetchBizProfile);
