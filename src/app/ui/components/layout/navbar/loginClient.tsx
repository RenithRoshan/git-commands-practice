"use client";

import { useState } from "react";
import { toast } from "react-hot-toast";
import CustomAlert from "../../alert/CustomAlert";
import QTickLogo from "../../icons/qtick_logo";
import PhoneNumberInput from "../../PhoneNumberInput";
import AppColor from "@/lib/config/AppColors";
import AppString from "@/lib/config/AppString";
import { Link } from "@mui/material";
import { PhoneData, useAuth } from "@/context/AuthContext";
import PhoneNumberInputV2 from "../../PhoneNumberInputV2";
import { LoginMode } from "@/enums/LoginMode";

const LoginClient = ({
  isOpenLoginDialog,
  closeLoginDialog,
  onResponse,
  phoneData,
  setPhoneData,
  resetPhoneData,
}: {
  isOpenLoginDialog: boolean;
  closeLoginDialog: (v: boolean) => void;
  onResponse: (data: any) => void;
  phoneData: PhoneData;
  setPhoneData: any;
  resetPhoneData: () => void;
}) => {
  const { loginMode, setLoginMode } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [agree, setAgree] = useState(true);
  const [loading, setLoading] = useState(false);

  const loginClick = async () => {
    let hasError = false;
    setError("");
    if (loginMode === LoginMode.CUSTOMER) {
      if (!phoneData.fullPhoneNumber || !phoneData.isValid) {
        setError("Please enter a valid phone number");
        toast.error("Please enter a valid phone number");
        hasError = true;
      }
    } else {
      const emailTrim = email.trim().toLowerCase();
      if (!emailTrim || !emailTrim.includes("@") || emailTrim.length < 5) {
        setError("Please enter a valid email or business ID");
        toast.error("Invalid email or business ID");
        hasError = true;
      } else {
        setError("");
      }
    }

    if (!agree) {
      toast.error("You must agree to Terms & Conditions");
      hasError = true;
    }

    if (hasError) return;

    setLoading(true);

    try {
      const endpoint =
        loginMode === LoginMode.CUSTOMER
          ? "/api/auth/send-otp"
          : "/api/auth/host/send-otp";

      const body =
        loginMode === LoginMode.CUSTOMER
          ? {
              phone: phoneData.fullPhoneNumber,
              agree: agree ? 1 : 0,
              countryCode: phoneData.countryCode,
            }
          : { userId: email.trim().toLowerCase() };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        const errorMessage = data.error || "Failed to send OTP";
        setError(errorMessage);
        toast.error(errorMessage);
        onResponse({
          success: false,
          error: errorMessage,
          loginMode,
          identifier:
            loginMode === LoginMode.CUSTOMER ? phoneData.fullPhoneNumber : email,
          verifiedUser: data.verified || 0,
        });
        return;
      }

      toast.success("OTP sent successfully!");

      closeLoginDialog(false);

      console.log("LoginClient OTP Response:", data);

      onResponse({
        success: true,
        loginMode,
        identifier:
          loginMode === LoginMode.CUSTOMER
            ? phoneData.fullPhoneNumber
            : email.trim().toLowerCase(),
        verifiedUser: data.verified || 0,
      });
    } catch (err) {
      console.error("Login error:", err);
      const networkError = "Network error. Please try again.";
      toast.error(networkError);
      onResponse({
        success: false,
        error: networkError,
        loginMode,
        identifier:
          loginMode === LoginMode.CUSTOMER ? phoneData.fullPhoneNumber : email,
        verifiedUser: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const inputBaseClass =
    "w-full h-[48px] px-4 text-[16px] font-medium border border-primary rounded-lg " +
    "focus:outline-none focus:border-primary focus:ring-[1px] focus:ring-primary " +
    "transition";

  const loginModes: { label: string; value: LoginMode }[] = [
    { label: "Customer", value: LoginMode.CUSTOMER },
    { label: "Business", value: LoginMode.STAFF },
  ];

  const onCloseLogin = () => {
    closeLoginDialog(false);
    resetPhoneData();
  };

  const handleReset = () => {
    if (loginMode === LoginMode.CUSTOMER) {
      setEmail("");
      setError("");
    } else {
      setPhoneData({
        phoneNumber: "",
        countryCode: "IN",
        fullPhoneNumber: "",
        isValid: false,
      });
    }
  };

  return (
    <CustomAlert
      title=""
      open={isOpenLoginDialog}
      showClose={true}
      onClose={onCloseLogin}
      onConfirm={loginClick}
      closeOnBackdrop={false}
      floatingClose={true}
      acceptButtonText={loading ? "Sending OTP..." : "Get OTP"}
      contentChildren={
        <div className="pt-4 rounded text-start">
          <div className="flex flex-col w-full justify-center items-center">
            <div
              className="p-2 rounded-md mb-4 border-2 border-primary"
              style={{ backgroundColor: AppColor.white }}
            >
              <QTickLogo showLogoText={true} aria-label="QTick Logo" />
            </div>

            <p
              className="text-md lg:text-md font-bold pt-2 pb-4"
              style={{ color: AppColor.primary }}
            >
              Login for better experience and benefits
            </p>

            <div className="flex w-full max-w-xs mb-6">
              {loginModes.map(({ label, value }, i) => (
                <button
                  type="button"
                  key={value}
                  onClick={() => {
                    setLoginMode(value);
                    handleReset();
                  }}
                  className={`flex-1 py-2 font-medium transition btn-border-remove
                    ${i === 0 ? "rounded-l-lg" : "rounded-r-lg"}
                    ${
                      loginMode === value
                        ? "bg-primary text-white"
                        : "bg-gray-200 text-gray-700"
                    }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative w-full max-w-xs min-h-[72px]">
              {loginMode === LoginMode.CUSTOMER ? (
                <PhoneNumberInputV2
                  defaultCountryCode={phoneData.countryCode ?? "IN"}
                  defaultPhoneNo={phoneData.phoneNumber ?? ""}
                  onPhoneChange={(data) => {
                    setError("");
                    setPhoneData(data);
                  }}
                  disabled={loading}
                  error={error}
                />
              ) : (
                <>
                  <label
                    className={`block text-sm font-medium text-gray-700 mb-1 ${loginMode === LoginMode.STAFF ? "block" : "hidden"}`}
                  >
                    {"QTick Business Handle"}
                  </label>
                  <input
                    className={`${inputBaseClass} ${error ? "border-red-500" : ""}`}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    placeholder="e.g. mybiz@qtick"
                    disabled={loading}
                    autoFocus
                  />
                  {error && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1.5">
                      {error}
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-col justify-start mt-4">
              <div className="flex flex-row justify-center items-center">
                <input
                  type="checkbox"
                  checked={agree}
                  className="w-5 h-5"
                  onChange={() => setAgree(!agree)}
                  disabled={loading}
                />
                <p
                  className="p-2 text-[14px] md:text-[16px] font-[500]"
                  style={{ color: AppColor.mainFontColor }}
                >
                  I hereby agree to T & C&apos;s Privacy Policy
                </p>
              </div>
              <button
                type="button"
                className="ml-2 mb-4 mt-2"
                onClick={() => setAgree(!agree)}
                disabled={loading}
              >
                <Link
                  href="https://qtick.com/policy.html"
                  target="_blank"
                  className="font-normal text-sm"
                  style={{ color: AppColor.mainFontColor }}
                >
                  {AppString.termsAndConditionsPrivacyPolicy}
                </Link>
              </button>
            </div>
          </div>
        </div>
      }
    />
  );
};

export default LoginClient;
