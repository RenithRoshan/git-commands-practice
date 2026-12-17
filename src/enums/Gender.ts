import AppImages from "@/lib/config/AppImages";

export enum Gender {
  Male = "M",
  Female = "F",
}

export function getDefaultImage(gender: string) {
  if (gender === Gender.Male) return AppImages.male_icon;
  if (gender === Gender.Female) return AppImages.female_icon;
  return AppImages.user_icon;
}
