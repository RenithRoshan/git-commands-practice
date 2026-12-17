import AppImages from "@/lib/config/AppImages";
import {
  Scissors,
  GraduationCap,
  HeartPulse as ToothIcon,
  Hospital,
  Smartphone,
  Briefcase,
  Utensils,
  Gamepad2,
  Users,
  Shirt,
  Flame,
  Truck,
  Building2Icon,
  LucideIcon,
} from "lucide-react";

export enum BusinessType {
  BEAUTY_PARLOUR = "BPBEA",
  BANK = "FIBAN",
  DENTAL = "HWDEN",
  HOSPITAL = "HWHOS",
  TELECOM = "ITTEL",
  FINANCIAL_ADVISORY= "FIFIN",
  CAFE_AND_RESTAURANT = "FBCAF",
  GAMING_ZONE = "EMGAM",
  SIMPLE_QUEUE = "OTSIM",
  OTHERS = "OTOTH",
  LAUNDRY = "PHLAU",
  IRONING_SHOP = "PHIRO",
  FOOD_TRUCK = "FBFTR",
}

export const ALL_CATEGORIES = "All Categories";

export interface BusinessTypeData {
  id: BusinessType;
  code: string;
  label: string;
  industry: string;
  custType: string;
  agentType: string;
  counterType: string;
  jobType: string;
}

export const BusinessTypeMap: Record<string, BusinessTypeData> = {
  [BusinessType.BEAUTY_PARLOUR] : {
    id: BusinessType.BEAUTY_PARLOUR,
    code: "bea",
    label: "Beauty Parlour",
    industry: "Health & Beauty",
    custType: "Customer",
    agentType: "Stylist",
    counterType: "Chair",
    jobType: "Job",
  },
  [BusinessType.BANK] : {
    id: BusinessType.BANK,
    code: "ban",
    label: "Bank",
    industry: "Bank",
    custType: "Customer",
    agentType: "Agent",
    counterType: "Counter",
    jobType: "Service",
  },
  [BusinessType.DENTAL]: {
    id: BusinessType.DENTAL,
    code: "den",
    label: "Dental",
    industry: "Hospital & clinics",
    custType: "Patient",
    agentType: "Dentist",
    counterType: "Chair",
    jobType: "Consultation",
  },
  [BusinessType.HOSPITAL]: {
    id: BusinessType.HOSPITAL,
    code: "hos",
    label: "Hospital",
    industry: "Hospital & clinics",
    custType: "Patient",
    agentType: "Doctor",
    counterType: "Room",
    jobType: "Consultation",
  },
  [BusinessType.TELECOM]: {
    id: BusinessType.TELECOM,
    code: "tel",
    label: "Telecom",
    industry: "Telecommunications",
    custType: "Customer",
    agentType: "Agent",
    counterType: "Counter",
    jobType: "Service",
  },
  [BusinessType.FINANCIAL_ADVISORY]: {
    id: BusinessType.FINANCIAL_ADVISORY,
    code: "adv",
    label: "Financial Advisory",
    industry: "Consulting",
    custType: "Customer",
    agentType: "Advisor",
    counterType: "Room",
    jobType: "Consultation",
  },
  [BusinessType.CAFE_AND_RESTAURANT]: {
    id: BusinessType.CAFE_AND_RESTAURANT,
    code: "caf",
    label: "Cafe & Restaurant",
    industry: "Hotel",
    custType: "Customer",
    agentType: "Waiter",
    counterType: "Table",
    jobType: "Service",
  },
  [BusinessType.GAMING_ZONE]: {
    id: BusinessType.GAMING_ZONE,
    code: "gam",
    label: "Gaming Zone",
    industry: "Gaming",
    custType: "Player",
    agentType: "Atender",
    counterType: "Console",
    jobType: "Booking",
  },
 [BusinessType.SIMPLE_QUEUE]: {
    id: BusinessType.SIMPLE_QUEUE,
    code: "sim",
    label: "Simple Queue",
    industry: "Others",
    custType: "Customer",
    agentType: "Agent",
    counterType: "Counter",
    jobType: "Job",
  },
  [BusinessType.OTHERS]: {
    id: BusinessType.OTHERS,
    code: "oth",
    label: "Others",
    industry: "Others",
    custType: "Customer",
    agentType: "Agent",
    counterType: "Counter",
    jobType: "Job",
  },
  [BusinessType.LAUNDRY]: {
    id: BusinessType.LAUNDRY,
    code: "lau",
    label: "Laundry",
    industry: "Laundry",
    custType: "Customer",
    agentType: "Attendant",
    counterType: "Counter",
    jobType: "Job",
  },
  [BusinessType.IRONING_SHOP]: {
    id: BusinessType.IRONING_SHOP,
    code: "iro",
    label: "Ironing Shop",
    industry: "Laundry",
    custType: "Customer",
    agentType: "Attendant",
    counterType: "Counter",
    jobType: "Job",
  },
  [BusinessType.FOOD_TRUCK]: {
    id: BusinessType.FOOD_TRUCK,
    code: "ftr",
    label: "Food Truck",
    industry: "Hotel",
    custType: "Customer",
    agentType: "Chef",
    counterType: "Table",
    jobType: "Order",
  },
};

export const BizTypeIconMap: Record<BusinessType, LucideIcon> = {
  [BusinessType.BEAUTY_PARLOUR]: Scissors,
  [BusinessType.BANK]: GraduationCap,
  [BusinessType.DENTAL]: ToothIcon,
  [BusinessType.HOSPITAL]: Hospital,
  [BusinessType.TELECOM]: Smartphone,
  [BusinessType.FINANCIAL_ADVISORY]: Briefcase,
  [BusinessType.CAFE_AND_RESTAURANT]: Utensils,
  [BusinessType.GAMING_ZONE]: Gamepad2,
  [BusinessType.SIMPLE_QUEUE]: Users,
  [BusinessType.OTHERS]: Building2Icon,
  [BusinessType.LAUNDRY]: Shirt,
  [BusinessType.IRONING_SHOP]: Flame,
  [BusinessType.FOOD_TRUCK]: Truck,
};

export function BizTypeIcon({
  biztype,
  color,
  size = 24,
  className = "",
}: {
  biztype: string;
  color?: string;
  size?: number;
  className?: string;
}) {
  const Icon = BizTypeIconMap[biztype] ?? Building2Icon;

  return (
    <Icon
      color={color}
      size={size}
      className={className}
    />
  );
}

export const BizTypeImageMap: Record<BusinessType, string> = {
  [BusinessType.BEAUTY_PARLOUR]: AppImages.beauty_parlour,
  [BusinessType.BANK]: AppImages.bank,
  [BusinessType.DENTAL]: AppImages.dental,
  [BusinessType.HOSPITAL]: AppImages.hospital,
  [BusinessType.TELECOM]: AppImages.telecom,
  [BusinessType.FINANCIAL_ADVISORY]: AppImages.advisor_appointment,
  [BusinessType.CAFE_AND_RESTAURANT]: AppImages.cafe_and_restaurant,
  [BusinessType.GAMING_ZONE]: AppImages.gaming_zone,
  [BusinessType.SIMPLE_QUEUE]: AppImages.simple_queue,
  [BusinessType.OTHERS]: AppImages.others,
  [BusinessType.LAUNDRY]: AppImages.laundary,
  [BusinessType.IRONING_SHOP]: AppImages.ironing_shop,
  [BusinessType.FOOD_TRUCK]: AppImages.food_truck,
};

export const DefaultBizTypeIcon = Building2Icon;

export const getBizTypeData = (typeId: string): BusinessTypeData | null => {
  return BusinessTypeMap[typeId] || null;
};

export const getBizTypeIcon = (id: string): LucideIcon => {
  return BizTypeIconMap[id] || DefaultBizTypeIcon;
};

export const getBizTypeImage = (id: string): string => {
  return BizTypeImageMap[id] || AppImages.others;
};

export const getBizTypeByCode = (code: string): BusinessTypeData | null => {
  const entry = Object.values(BusinessTypeMap).find((bt) => bt.code === code);
  return entry || null;
};

export const getBizTypeByLabel = (label: string): BusinessTypeData | null => {
  const entry = Object.values(BusinessTypeMap).find((bt) => bt.label === label);
  return entry || null;
};

export const getBizTypeById = (id: string): BusinessTypeData | null => {
  const entry = Object.values(BusinessTypeMap).find((bt) => bt.id === id);
  return entry || null;
};

export const getAllBusinessTypes = (): BusinessTypeData[] => {
  return Object.values(BusinessTypeMap);
};

export const getBizTypeNameList = (): any[] => {
  return Object.values(BusinessTypeMap)
    .map((b) => b)
    .sort();
};

export const getBizTypeCategoryList = (): any[] => {
  return Object.values(BusinessTypeMap)
    .map((b) => b.label)
    .sort();
};

export const isBeautyParlour = (label: string): boolean => {
  const biz = getBizTypeByLabel(label);
  return biz?.id === BusinessType.BEAUTY_PARLOUR;
};
