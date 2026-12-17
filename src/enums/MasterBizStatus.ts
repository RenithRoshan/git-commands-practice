import {
  addMinutes,
  getBitKeys,
  getMinutesSinceMidnight,
  getTimezoneOffset,
  getWorkDayFromDate
} from "@/lib/utils/helpers";

export enum MasterQStatus {
  Draft = "DR",
  Active = "AC",
  Archived = "AR",
  Open = "OP",
  Paused = "PA",
  Closed = "CL",
}

export const MasterQStatusText: Record<MasterQStatus, string> = {
  [MasterQStatus.Draft]: "Draft",
  [MasterQStatus.Active]: "Active",
  [MasterQStatus.Archived]: "Archived",
  [MasterQStatus.Open]: "Open",
  [MasterQStatus.Paused]: "Paused",
  [MasterQStatus.Closed]: "Closed",
};

export const MasterQStatusColor: Record<MasterQStatus, string> = {
  [MasterQStatus.Draft]: "bg-gray-400 text-white",
  [MasterQStatus.Active]: "bg-blue-500 text-white",
  [MasterQStatus.Archived]: "bg-yellow-500 text-white",
  [MasterQStatus.Open]: "bg-green-500 text-white",
  [MasterQStatus.Paused]: "bg-orange-400 text-white",
  [MasterQStatus.Closed]: "bg-red-500 text-white",
};

  export const getBizStatusText = (status: string):string => {
    return MasterQStatusText[status];
  };

  export const getBizStatusColor = (status: string) => {
    return MasterQStatusColor[status];
  };

export const getBizOperStatus = (
  status: string,
  countryCode: string,
  workDays: number,
  openTime: string,
  closeTime: string,
  lastOpen: string
) => {
  const timezoneOffsetMins = getTimezoneOffset(countryCode);
  const bizWorkDays = getBitKeys(Number(workDays));

  const regionalNow = addMinutes(new Date(), timezoneOffsetMins);

  const dayOfDate = getWorkDayFromDate(regionalNow);

  if (!bizWorkDays.includes(dayOfDate)) {
    return MasterQStatus.Closed;
  }

  if (lastOpen) {
    const regionalLastOpen = addMinutes(new Date(lastOpen), timezoneOffsetMins);
    
    const isLastOpenToday = regionalLastOpen.getUTCFullYear() === regionalNow.getUTCFullYear() &&
      regionalLastOpen.getUTCMonth() === regionalNow.getUTCMonth() &&
      regionalLastOpen.getUTCDate() === regionalNow.getUTCDate();

    if (isLastOpenToday) {
      return status;
    }
  }

  const openMinutes = getMinutesSinceMidnight(openTime, timezoneOffsetMins);
  const closeMinutes = getMinutesSinceMidnight(closeTime, timezoneOffsetMins);

  const nowMinutes = (regionalNow.getUTCHours() * 60) + regionalNow.getUTCMinutes();

  return nowMinutes >= openMinutes && nowMinutes < closeMinutes
    ? MasterQStatus.Open
    : MasterQStatus.Closed;
};
