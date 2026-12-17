"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { toast } from "react-hot-toast";
import LoginClient from "@/app/ui/components/layout/navbar/loginClient";
import OtpClient from "@/app/ui/components/layout/navbar/otpClient";
import React from "react";
import { ProfileModify } from "@/app/ui/components/layout/navbar/profileModify";
import { useRouter } from "next/navigation";
import BusinessContactDialog from "@/app/ui/components/BusinessContactDialog";
import { UserActionCode } from "@/types/UserAction";
import { storeUserAction } from "@/lib/utils/utils";
import { LoginMode } from "@/enums/LoginMode";

interface AuthContextType {
  user: any;
  isAuthenticated: boolean;
  isLoading: boolean;
  openLogin: () => void;
  openOtp: (phone: string) => void;
  openProfile: () => void;
  logout: () => void;
  openHostContact: () => void;
  checkSession: () => Promise<boolean>;
  loginMode: LoginMode | null;
  setLoginMode: (mode: LoginMode | null) => void;
  setBizId: React.Dispatch<React.SetStateAction<number>>;
}

export interface PhoneData {
  phoneNumber: string;
  countryCode: string;
  fullPhoneNumber: string;
  isValid: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [bizId, setBizId] = useState<number>(0);
  const [loginDialogOpen, setLoginDialogOpen] = useState(false);
  const [otpDialogOpen, setOtpDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [bizContactOpen, setBizContactOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isVerifiedUser, setIsVerifiedUser] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loginMode, setLoginMode] = useState<LoginMode | null>(null);
  const [phoneData, setPhoneData] = useState<PhoneData>({
    phoneNumber: "",
    countryCode: "",
    fullPhoneNumber: "",
    isValid: false,
  });

  const [user, setUser] = useState<any>(null);

  React.useEffect(() => {
    checkSession();
  }, []);

  const clearClientSession = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  const invalidateSession = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      localStorage.setItem("bizRoles", "[]");
    } catch (e) {
      console.error("Logout API failed:", e);
    } finally {
      clearClientSession();
      // window.location.reload();
    }
  };

  const checkSession = async (): Promise<boolean> => {
    setIsLoading(true);

    try {
      const res = await fetch("/api/user", {
        credentials: "include",
        cache: "no-store",
      });

      if (!res.ok) {
        await invalidateSession();
        return false;
      }

      const data = await res.json();
      setUser(data);
      localStorage.setItem("user", JSON.stringify(data));

      const existingRoles = JSON.parse(
        localStorage.getItem("bizRoles") || "[]",
      );

      localStorage.setItem(
        "bizRoles",
        JSON.stringify(data.bizRoles || existingRoles || []),
      );

      return true;
    } catch (err) {
      console.error("Session check failed:", err);
      await invalidateSession();
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const openLogin = () => {
    const action =
      bizId === 0 ? UserActionCode.H_LOGIN_PROMPT : UserActionCode.LOGIN_PROMPT;
    storeUserAction(bizId, action);
    setPhoneNumber("");
    setLoginDialogOpen(true);
  };

  const openOtp = (phone: string) => {
    const action =
      bizId === 0
        ? UserActionCode.H_LOGIN_REQUEST
        : UserActionCode.LOGIN_REQUEST;
    storeUserAction(bizId, action);
    setPhoneNumber(phone);
    setOtpDialogOpen(true);
    setLoginDialogOpen(false);
  };

  const openProfile = () => {
    setProfileDialogOpen(true);
    setOtpDialogOpen(false);
  };

  const logout = async () => {
    setIsLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    localStorage.setItem("bizRoles", "[]");
    toast.success("Logged out successfully");
    setIsLoading(false);
    window.location.reload();
  };

  const router = useRouter();

  const openHostContact = () => {
    if (window.innerWidth >= 1024) {
      setBizContactOpen(true);
    } else {
      router.push("/addBiz");
    }
  };
  const handleLoginSuccess = (data: {
    success: boolean;
    phoneNumber: string;
    verifiedUser: number;
  }) => {
    if (!data.success) return;
    openOtp(data.phoneNumber);
    setIsVerifiedUser(data.verifiedUser);
  };

  const handleOtpSuccess = async () => {
    const action =
      bizId === 0
        ? UserActionCode.H_LOGIN_SUCCESS
        : UserActionCode.LOGIN_SUCCESS;
    storeUserAction(bizId, action);

    // isVerifiedUser is 0 when send-otp's response had firstTimeUser !== 0
    // (see /api/auth/send-otp/route.ts) — i.e. this phone/email has never
    // completed OTP verification before, so this success is a new
    // registration, not just a returning login.
    if (isVerifiedUser === 0) {
      storeUserAction(bizId, UserActionCode.REGISTRATION);
    }

    toast.success("Login successful!");
    setOtpDialogOpen(false);

    await checkSession();
  };

  const handleProfileSuccess = async () => {
    setProfileDialogOpen(false);
    await checkSession();
  };

  useEffect(() => {
    const saved =
      localStorage.getItem("qtick_login_mode") || LoginMode.CUSTOMER;
    setLoginMode(
      saved === LoginMode.CUSTOMER ? LoginMode.CUSTOMER : LoginMode.STAFF,
    );
  }, []);

  useEffect(() => {
    if (loginMode) {
      localStorage.setItem("qtick_login_mode", loginMode);
    } else {
      localStorage.removeItem("qtick_login_mode");
    }
  }, [loginMode]);

  const resetPhoneData = () => {
    setPhoneData({
      phoneNumber: "",
      countryCode: "",
      fullPhoneNumber: "",
      isValid: false,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        setBizId,
        user,
        isAuthenticated: !!user,
        isLoading,
        openLogin,
        openOtp,
        openProfile,
        logout,
        openHostContact,
        checkSession,
        loginMode,
        setLoginMode,
      }}
    >
      {children}

      {/* Login Dialog */}
      <LoginClient
        resetPhoneData={resetPhoneData}
        phoneData={phoneData}
        setPhoneData={setPhoneData}
        isOpenLoginDialog={loginDialogOpen}
        closeLoginDialog={() => setLoginDialogOpen(false)}
        onResponse={handleLoginSuccess}
      />

      {/* OTP Dialog */}
      <OtpClient
        resetPhoneData={resetPhoneData}
        phoneNumber={
          loginMode === LoginMode.CUSTOMER ? phoneData.phoneNumber : undefined
        }
        showOtpDialog={otpDialogOpen}
        closeOtpDialog={() => {
          setOtpDialogOpen(false);
          setIsVerifiedUser(0);
        }}
        onResponse={handleOtpSuccess}
        verified={isVerifiedUser}
        countryCode={phoneData.countryCode}
      />

      {/* Profile Dialog */}
      <ProfileModify
        isOpenProfileDialog={profileDialogOpen}
        phoneNumber={phoneNumber}
        closeProfileDialog={() => setProfileDialogOpen(false)}
        onResponse={handleProfileSuccess}
        acceptButtonText="Save"
        declinedButtonText="Skip"
      />

      {/* Business Contact */}
      {bizContactOpen && (
        <BusinessContactDialog onClose={() => setBizContactOpen(false)} />
      )}
    </AuthContext.Provider>
  );
};
