"use client";

import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import CustomAlert from "../../alert/CustomAlert";
import QTickLogo from "../../icons/qtick_logo";
import AppColor from "@/lib/config/AppColors";
import AppString from "@/lib/config/AppString";
import { formatAndMaskPhone } from "@/lib/utils/phoneFormatter";
import { useAuth } from "@/context/AuthContext";
import {
  formatFullPhone,
  formatPhone,
  getCountryByCountryCode,
} from "@/lib/data/countries";
import { LoginMode } from "@/enums/LoginMode";

interface OtpClientProps {
  phoneNumber?: string;
  countryCode: string;
  verified?: number;
  showOtpDialog: boolean;
  closeOtpDialog: () => void;
  onResponse: () => void;
  resetPhoneData: () => void;
}

const OtpClient: React.FC<OtpClientProps> = ({
  phoneNumber,
  countryCode,
  verified = 0,
  showOtpDialog,
  closeOtpDialog,
  onResponse,
  resetPhoneData,
}) => {
  const { openLogin, loginMode } = useAuth();
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [seconds, setSeconds] = useState(59);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [userName, setUserName] = useState("");

  const isCustomerLogin = loginMode === LoginMode.CUSTOMER && phoneNumber !== undefined;
  const needsName = isCustomerLogin && verified === 0 ? true : false;

  useEffect(() => {
    if (showOtpDialog) {
      setSeconds(59);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    }
  }, [showOtpDialog, verified]);

  useEffect(() => {
    if (seconds > 0 && showOtpDialog) {
      const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [seconds, showOtpDialog]);

  const handleChange = (value: string, index: number) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
      setActiveIndex(index + 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      setActiveIndex(index - 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const paste = e.clipboardData.getData("text").slice(0, 6);
    if (/^\d{6}$/.test(paste)) {
      setOtp(paste.split(""));
      setActiveIndex(5);
      inputRefs.current[5]?.focus();
    }
  };

  const resendOTP = async () => {  

    const res = await fetch(`/api/auth/resend-otp`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
    });

    if (res.ok) {
      toast.success("OTP Resent!");
      setSeconds(59);
    } else {
      toast.error("Failed to resend OTP");
    }
  };

  const verifyOTP = async () => {
    // if (needsName && userName && !userName.trim()) {
    //   toast.error("Please enter your name");
    //   return;
    // }

    const code = otp.join("");
    if (code.length !== 6) {
      toast.error("Enter 6-digit OTP");
      return;
    }

    const verifyRes = await fetch(
      `/api/auth/verify-otp/${userName ? `?name=${userName}` : ""}`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp: code }),
      },
    );

    const verifyData = await verifyRes.json();

    localStorage.setItem("bizRoles", JSON.stringify(verifyData.user.bizRoles || []));

    if (!verifyRes.ok) {
      toast.error(verifyData.error || "Invalid OTP");
      setOtp(["", "", "", "", "", ""]);
      setActiveIndex(0);
      inputRefs.current[0]?.focus();
      return;
    }

    toast.success("Verified successfully!");
    closeOtpDialog();

    onResponse();

    window.location.reload();
  };

  const changePhone = () => {
    closeOtpDialog();
    openLogin();
  };

  const onClickSkip = () => {
    closeOtpDialog();
    resetPhoneData();
  };

  const Phone = formatFullPhone(
    phoneNumber ?? "",
    getCountryByCountryCode(countryCode)!,
  );

  return (
    <CustomAlert
      title=""
      open={showOtpDialog}
      showClose={false}
      declineClass={
        "flex-[1] border-2 border-gray-400 text-gray-600 hover:bg-gray-50 hover:text-gray-800 hover:border-gray-500"
      }
      acceptClass={"flex-[4]"}
      declinedButtonText="Skip"
      closeOnBackdrop={false}
      onClose={onClickSkip}
      onConfirm={verifyOTP}
      acceptButtonText={needsName ? "Save Name & Verify" : "Verify OTP"}
      contentChildren={
        <div className="pt-4 text-center">
          <div className="flex justify-center mb-4">
            <div className="p-2 border-2 border-primary rounded-md">
              <QTickLogo showLogoText={true} />
            </div>
          </div>
          <p className="text-xl font-bold pt-2">OTP Verification</p>

          <div className="flex flex-col justify-center items-center gap-1.5 mt-2">
            <p className="text-sm text-gray-600 font-medium">
              {/* {"Enter the 6-digit code sent to your registered email or phone."} */}
              {`Enter the 6-digit code sent to your ${isCustomerLogin ? Phone : "registered email"}.`}
            </p>
            {isCustomerLogin && (
              <p
                className="text-sm text-primary-base font-medium cursor-pointer hover:underline"
                onClick={changePhone}
              >
                {"Change Phone"}
              </p>
            )}
          </div>

          {/* <p className="font-bold text-lg tracking-wider mt-1">{phoneNumber}</p> */}

          <div className="flex justify-center gap-2 my-6">
            {otp.map((digit, i) => (
              <input
                key={i}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(e.target.value, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                onPaste={handlePaste}
                onFocus={() => setActiveIndex(i)}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                className="w-10 h-10 md:w-12 md:h-12 text-2xl font-bold text-center border-2 rounded-lg outline-none transition focus:border-primary"
                style={{
                  borderColor: activeIndex === i ? AppColor.primary : "#ccc",
                }}
              />
            ))}
          </div>

          {needsName && (
            <div className="mt-6 mb-4 w-80 mx-auto">
              <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                Welcome, can I have your Name?
              </label>
              <input
                ref={nameInputRef}
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary text-base"
                autoFocus
              />
            </div>
          )}

          <div className="text-sm pb-4">            
            {seconds > 0 ? (
              <p>Resend OTP in 00:{seconds.toString().padStart(2, "0")}</p>
            ) : (
              <button
                onClick={resendOTP}
                className="text-primary font-medium hover:underline"
              >
                Resend OTP
              </button>
            )}
          </div>
        </div>
      }
    />
  );
};

export default OtpClient;
