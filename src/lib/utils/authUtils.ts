import { AppTestUser, AppTestUserUtils } from "@/enums/AppTestUser";
import { LoginMode } from "@/enums/LoginMode";
import { StaffRole } from "@/enums/StaffRole";
import { UserType } from "@/enums/UserType";

export interface BizRole {
  bizId: number;
  role: string;
}

export function resolveUserType({
  appTestUser,
  loginMode,
  bizId,
  bizRoles,
}: {
  appTestUser?: string | null;
  loginMode?: string | null;
  bizId?: number;
  bizRoles?: BizRole[];
}): UserType {
  if (AppTestUserUtils.isAlpha((appTestUser ?? "") as AppTestUser)) {
    return UserType.TECH_SUPPORT;
  }

  if (loginMode === LoginMode.CUSTOMER) {
    return UserType.CUSTOMER;
  }

  if (bizId && Array.isArray(bizRoles)) {
    const staffInfo = bizRoles.find((role) => role.bizId === bizId);
    if (staffInfo) {
      switch (staffInfo.role) {
        case StaffRole.BIZ_OWNER:
          return UserType.OWNER;
        case StaffRole.SUPPORT_HOST:
          return UserType.TECH_SUPPORT;
        default:
          return UserType.STAFF;
      }
    }
  }

  return UserType.CUSTOMER;
}

export function getStoredBizRoles(): BizRole[] {
  if (typeof window === "undefined") return [];

  try {
    const bizRolesJson = localStorage.getItem("bizRoles");
    const bizRoles = bizRolesJson ? JSON.parse(bizRolesJson) : [];
    return Array.isArray(bizRoles) ? bizRoles : [];
  } catch {
    return [];
  }
}

export function getUserType({ bizId }: { bizId?: number }): UserType {
  try {
    const userJson = localStorage.getItem("user");
    const user = userJson ? JSON.parse(userJson) : null;

    const loginMode = localStorage.getItem("qtick_login_mode");

    const bizRolesJson = localStorage.getItem("bizRoles");
    const bizRoles: BizRole[] = bizRolesJson ? JSON.parse(bizRolesJson) : [];

    return resolveUserType({
      appTestUser: user?.appTestUser,
      loginMode,
      bizId,
      bizRoles,
    });
  } catch {
    return UserType.CUSTOMER;
  }
}
