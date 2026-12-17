import { StatusInfo } from "@/types/booking";
import {
  FileText,
  Calendar,
  Phone,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  LogOut,
  XCircle,
} from "lucide-react";

export enum BookingStatus {
  DRAFT = "DR",
  BOOKED = "BO",
  CALLING = "CL",
  SERVING = "SE",
  QUEUED = "QU",
  PENDING = "PE",
  COMPLETED = "CO",
  MISSED = "MI",
  DECLINED = "DC",
  LEFT = "LE",
  CANCELLED = "CA",
  EXPIRED = "EX",
}

export const STATUS_INFO_MAP: Record<BookingStatus, StatusInfo> = {
  [BookingStatus.DRAFT]: {
    text: "Draft",
    color: "text-gray-600",
    bgColor: "bg-gray-200",
    icon: FileText,
    title: "Booking Draft",
    description: "Your booking details are saved as draft",
    order: 0,
  },

  [BookingStatus.BOOKED]: {
    text: "Booked",
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    icon: Calendar,
    title: "Booking Confirmed!",
    description: "Your appointment has been successfully booked",
    order: 1,
  },

  [BookingStatus.CALLING]: {
    text: "Calling",
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    icon: Phone,
    title: "You Are Being Called!",
    description: "Please proceed to the service area",
    order: 2,
  },

  [BookingStatus.SERVING]: {
    text: "Serving",
    color: "text-teal-700",
    bgColor: "bg-teal-100",
    icon: Users,
    title: "Service In Progress",
    description: "Your appointment is currently being served",
    order: 3,
  },

  [BookingStatus.QUEUED]: {
    text: "Queued",
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    icon: Clock,
    title: "Booking Confirmed!",
    description: "Your appointment is scheduled",
    order: 4,
  },

  [BookingStatus.PENDING]: {
    text: "Pending",
    color: "text-yellow-700",
    bgColor: "bg-yellow-100",
    icon: Clock,
    title: "Approval Pending",
    description: "Waiting for confirmation from the business",
    order: 5,
  },

  [BookingStatus.COMPLETED]: {
    text: "Completed",
    color: "text-green-700",
    bgColor: "bg-green-100",
    icon: CheckCircle,
    title: "Appointment Completed!",
    description: "Thank you for your visit",
    order: 6,
  },

  [BookingStatus.MISSED]: {
    text: "Missed",
    color: "text-amber-700",
    bgColor: "bg-amber-100",
    icon: AlertTriangle,
    title: "Appointment Missed",
    description: "You did not attend your scheduled appointment",
    order: 7,
  },

  [BookingStatus.DECLINED]: {
    text: "Declined",
    color: "text-red-700",
    bgColor: "bg-red-100",
    icon: AlertCircle,
    title: "Booking Declined",
    description: "Your booking request was declined by the business",
    order: 7,
  },

  [BookingStatus.LEFT]: {
    text: "Left",
    color: "text-gray-600",
    bgColor: "bg-gray-100",
    icon: LogOut,
    title: "Left the Queue",
    description: "You have left the appointment",
    order: 8,
  },

  [BookingStatus.CANCELLED]: {
    text: "Cancelled",
    color: "text-red-700",
    bgColor: "bg-red-100",
    icon: XCircle,
    title: "Booking Cancelled",
    description: "Sorry, we were not able to serve you today",
    order: 8,
  },

  [BookingStatus.EXPIRED]: {
    text: "Passed",
    color: "text-gray-700",
    bgColor: "bg-gray-100",
    icon: Clock,
    title: "Time Passed",
    description: "The booking time has passed with no action taken",
    order: 9,
  },
};

export const normalizeStatus = (status?: string): BookingStatus | null =>
  Object.values(BookingStatus).includes(status as BookingStatus)
    ? (status as BookingStatus)
    : null;

export const getStatusInfo = (status?: string): StatusInfo => {
  const normalized = normalizeStatus(status);

  return (
    (normalized && STATUS_INFO_MAP[normalized]) || {
      text: "",
      color: "text-transparent",
      bgColor: "bg-transparent",
      icon: null,
      title: "",
      description: "",
      order: -1,
    }
  );
};

export const compareByOrder = (a: string, b: string): number =>
  getStatusInfo(a).order - getStatusInfo(b).order;

export const ACTIVE_STATUSES = new Set<BookingStatus>([
  BookingStatus.QUEUED,
  BookingStatus.BOOKED,
]);

export const TERMINAL_STATUSES = new Set<BookingStatus>([
  BookingStatus.COMPLETED,
  BookingStatus.MISSED,
  BookingStatus.DECLINED,
  BookingStatus.LEFT,
  BookingStatus.CANCELLED,
  BookingStatus.EXPIRED,
]);

export const RESCHEDULE_STATUSES = new Set<BookingStatus>([
  BookingStatus.QUEUED,
  BookingStatus.BOOKED,
  BookingStatus.PENDING,
]);

export const REBOOK_STATUSES = new Set<BookingStatus>([
  BookingStatus.COMPLETED,
  BookingStatus.MISSED,
  BookingStatus.LEFT,
  BookingStatus.CANCELLED,
  BookingStatus.DECLINED,
  BookingStatus.EXPIRED,
]);

export const isActiveStatus = (status?: string): boolean => {
  const s = normalizeStatus(status);
  return !!s && ACTIVE_STATUSES.has(s);
};

export const isTerminalStatus = (status?: string): boolean => {
  const s = normalizeStatus(status);
  return !!s && TERMINAL_STATUSES.has(s);
};

export const isRescheduleStatus = (status?: string): boolean => {
  const s = normalizeStatus(status);
  return !!s && RESCHEDULE_STATUSES.has(s);
};

export const isRebookStatus = (status?: string): boolean => {
  const s = normalizeStatus(status);
  return !!s && REBOOK_STATUSES.has(s);
};
