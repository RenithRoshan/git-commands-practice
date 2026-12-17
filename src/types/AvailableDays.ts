import { WorkStatus } from "@/enums/WorkStatus";

export interface AvailableDay {
  date: string;     
  workStatus: WorkStatus;
}

export type AvailableDayResponse = AvailableDay[];
