// ============================================
// ProfileModify Component - Professional Image Upload (No Cropping)
// ============================================

import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-hot-toast";
import { Calendar, Camera, X } from "lucide-react";
import DobGender from "./dob-gender";
import AppColor from "@/lib/config/AppColors";
import CustomAlert from "../../alert/CustomAlert";
import { ImgContainer } from "../../ImgContainer";
import { getBaseUrl, isValidEmail } from "@/lib/utils/utils";
import AppImages from "@/lib/config/AppImages";
import { useAuth } from "@/context/AuthContext";
import { formatPhoneNumber } from "@/lib/utils/phoneFormatter";

interface ProfileModifyProps {
  phoneNumber?: string;
  isOpenProfileDialog: boolean;
  closeProfileDialog: (value: boolean) => void;
  onResponse?: (data: any) => void;
  acceptButtonText?: string;
  declinedButtonText?: string;
}

interface UserData {
  suid: number;
  name: string;
  avatarUrl: string;
  phone: string;
  email: string;
  userId: string;
  dob: string | null;
  birthDate: number;
  annivDate: number;
  gender: string;
  dialCode: string;
}

interface DateFields {
  month: string;
  year: string;
  day?: string;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 100 }, (_, i) => CURRENT_YEAR - i);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

const convertDateFromInt = (dateInt: number): Date | null => {
  if (!dateInt || dateInt < 1000000) return null;
  const str = dateInt.toString().padStart(8, "0");
  const year = parseInt(str.substring(0, 4), 10);
  const month = parseInt(str.substring(4, 6), 10);
  const day = parseInt(str.substring(6, 8), 10);
  if (month < 1 || month > 12) return null;
  const date = new Date(year, month - 1, day > 0 ? day : 1);
  return isNaN(date.getTime()) ? null : date;
};

const formatDateDisplay = (
  month: string,
  year: string,
  day?: string,
): string | null => {
  if (!month || !year) return null;
  const monthName = MONTHS[parseInt(month)];
  return day ? `${day} ${monthName} ${year}` : `${monthName} ${year}`;
};

const convertToDateInt = (
  year: string,
  monthIdx: string,
  day: string = "0",
): number => {
  if (!year || !monthIdx) return 0;
  const y = parseInt(year);
  const m = parseInt(monthIdx) + 1;
  const d = parseInt(day);
  return Number(
    `${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}`,
  );
};

const convertToISO = (
  year: string,
  monthIdx: string,
  day: string,
): string | null => {
  const y = parseInt(year);
  const m = parseInt(monthIdx) + 1;
  const d = parseInt(day);
  if (d === 0) return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(
    2,
    "0",
  )}T00:00:00.000+0000`;
};

const DatePickerSection: React.FC<{
  title: string;
  fields: DateFields;
  setFields: React.Dispatch<React.SetStateAction<DateFields>>;
  showDay?: boolean;
}> = ({ title, fields, setFields, showDay = false }) => {
  const formatted = formatDateDisplay(fields.month, fields.year, fields.day);

  const clear = () => {
    setFields({ month: "", year: "", day: fields.day ? "" : undefined });
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar size={16} style={{ color: AppColor.primary }} />
          <span
            className="text-sm font-medium"
            style={{ color: AppColor.mainFontColor }}
          >
            {title}
          </span>
          <span className="text-xs grayBase">(For special offers)</span>
        </div>
      </div>

      {formatted ? (
        <div
          className="p-3 rounded-lg border-2 flex items-center justify-between"
          style={{
            borderColor: AppColor.primary,
            backgroundColor: `${AppColor.primary}10`,
          }}
        >
          <div className="flex items-center gap-3">
            <Calendar size={18} style={{ color: AppColor.primary }} />
            <span
              className="font-medium text-sm"
              style={{ color: AppColor.mainFontColor }}
            >
              {formatted}
            </span>
          </div>
          <button
            type="button"
            onClick={clear}
            className="p-1 rounded-full hover:bg-white hover:text-red-600 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div className={showDay ? "space-y-3" : "grid grid-cols-2 gap-3"}>
          <div className={showDay ? "grid grid-cols-2 gap-3" : ""}>
            <select
              value={fields.month}
              onChange={(e) =>
                setFields((prev) => ({ ...prev, month: e.target.value }))
              }
              className="w-full p-2.5 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none bg-white"
            >
              <option value="">Month</option>
              {MONTHS.map((month, idx) => (
                <option key={idx} value={idx}>
                  {month}
                </option>
              ))}
            </select>
            <select
              value={fields.year}
              onChange={(e) =>
                setFields((prev) => ({ ...prev, year: e.target.value }))
              }
              className="w-full p-2.5 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none bg-white"
            >
              <option value="">Year</option>
              {YEARS.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          {showDay && fields.month && fields.year && (
            <div className="pt-2 border-t" style={{ borderColor: "#e5e7eb" }}>
              <select
                value={fields.day || ""}
                onChange={(e) =>
                  setFields((prev) => ({ ...prev, day: e.target.value }))
                }
                className="w-full p-2.5 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none bg-white"
              >
                <option value="">Date</option>
                {DAYS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const ProfileModify: React.FC<ProfileModifyProps> = ({
  isOpenProfileDialog,
  closeProfileDialog,
  onResponse,
  acceptButtonText = "Save",
  declinedButtonText = "Skip",
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profileUser, setUser] = useState<any>(null);

  const { user, checkSession } = useAuth();
  const [uploading, setUploading] = useState(false);

  const [data, setData] = useState<UserData>({
    suid: 0,
    name: "",
    avatarUrl: "",
    phone: "",
    email: "",
    userId: "",
    dob: null,
    birthDate: 0,
    annivDate: 0,
    gender: "",
    dialCode: "",
  });

  const [birthday, setBirthday] = useState<DateFields>({
    month: "",
    year: "",
    day: "",
  });
  const [anniversary, setAnniversary] = useState<DateFields>({
    month: "",
    year: "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpenProfileDialog) return;

    const loadUser = async () => {
      try {
        const sessionRes = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (!sessionRes.ok) throw new Error("Not authenticated");
        const sessionUser = await sessionRes.json();
        setUser(sessionUser);

        const profileRes = await fetch("/api/user", { credentials: "include" });
        if (!profileRes.ok) throw new Error("Failed to load profile");
        const profile = await profileRes.json();

        const newData: UserData = {
          suid: profile.suid || sessionUser.suid || 0,
          phone: profile.phone || sessionUser.phone || "",
          name: profile.name || sessionUser.name || "",
          avatarUrl: profile.avatarUrl || "",
          email: profile.email || "",
          userId: profile.userId || "",
          dob: profile.dob || null,
          birthDate: profile.birthDate || 0,
          annivDate: profile.annivDate || 0,
          gender: profile.gender || "",
          dialCode: profile.dialCode || "",
        };
        setData(newData);

        const birthDateObj = convertDateFromInt(profile.birthDate);
        if (birthDateObj) {
          setBirthday({
            year: birthDateObj.getFullYear().toString(),
            month: birthDateObj.getMonth().toString(),
            day:
              birthDateObj.getDate() > 1
                ? birthDateObj.getDate().toString()
                : "",
          });
        }

        const annivDateObj = convertDateFromInt(profile.annivDate);
        if (annivDateObj) {
          setAnniversary({
            year: annivDateObj.getFullYear().toString(),
            month: annivDateObj.getMonth().toString(),
          });
        }
      } catch (err) {
        console.error("Failed to load user:", err);
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [isOpenProfileDialog]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const saveProfile = async () => {
    setError(null);

    if (!data.name.trim()) {
      toast.error("Enter Name");
      return;
    }
    if (data.email && !isValidEmail(data.email)) {
      toast.error("Enter Valid Email");
      return;
    }

    const birthDateInt = convertToDateInt(
      birthday.year,
      birthday.month,
      birthday.day || "0",
    );
    const dobISO = convertToISO(
      birthday.year,
      birthday.month,
      birthday.day || "0",
    );
    const annivDateInt = convertToDateInt(anniversary.year, anniversary.month);

    setLoading(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name.trim(),
          avatarUrl: data.avatarUrl || "",
          phone: data.phone,
          email: data.email.trim() || "",
          userId: data.userId || "",
          dob: dobISO,
          birthDate: birthDateInt,
          annivDate: annivDateInt,
          gender: data.gender,
          agreeTAndC: 1,
          suid: data.suid,
        }),
      });

      if (res.ok) {
        toast.success("Profile Updated Successfully");

        const updatedUser = {
          ...profileUser,
          name: data.name,
          birthDate: birthDateInt,
          annivDate: annivDateInt,
          gender: data.gender,
        };

        document.cookie = `user_session=${JSON.stringify(
          updatedUser,
        )}; path=/; max-age=${60 * 60 * 24 * 7}; ${
          process.env.NODE_ENV === "production" ? "Secure; " : ""
        }SameSite=Lax`;

        onResponse?.(data);
        closeProfileDialog(false);
      } else {
        const err = await res.json();
        setError(err?.error || "Failed to update profile");
      }
    } catch (err: any) {
      setError(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return null;

  const userName = profileUser?.name || "";
  const nameFirstLetter =
    userName.length > 0 ? userName.substring(0, 2).toUpperCase() : "";
  const userImage =
    profileUser?.avatarUrl || data.avatarUrl
      ? `${profileUser?.avatarUrl || data.avatarUrl}?t=${Date.now()}`
      : AppImages.user_icon;

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const baseUrl = getBaseUrl();
      const res = await fetch(`${baseUrl}/api/upload/avatar`, {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (res.ok && result.success) {
        const newAvatarUrl = result.avatarUrl;

        setData((prev) => ({
          ...prev,
          avatarUrl: newAvatarUrl,
        }));

        setUser((prev: any) => ({
          ...prev,
          avatarUrl: newAvatarUrl,
        }));
        toast.success("Avatar updated!");
        // Refresh user data to show new avatar
        await checkSession();
      } else {
        toast.error("Upload failed: " + (result.error || "Unknown error"));
      }
    } catch (err) {
      toast.error("Network error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <CustomAlert
        title="Profile"
        open={isOpenProfileDialog}
        showClose
        onClose={() => closeProfileDialog(false)}
        onConfirm={saveProfile}
        declineClass="btn-outlined"
        declinedButtonText={declinedButtonText}
        acceptButtonText={acceptButtonText}
        errorMessage={error}
        contentChildren={
          <div className="px-4 md:px-12" onSubmit={(e) => e.preventDefault()}>
            {/* Professional Avatar Upload Section */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative group">
                <ImgContainer
                  className="overflow-hidden rounded-full h-[120px] w-[120px] cursor-pointer ring-4 ring-transparent transition-all duration-300 group-hover:ring-blue-300"
                  imgClassName="h-full w-full object-cover"
                  src={userImage}
                  alt={userName}
                  placeHolderStr={nameFirstLetter}
                  color={AppColor.primary}
                  borderColor={AppColor.primary}
                  backgroundColor={AppColor.grey_light}
                />

                {/* Camera Button - Triggers Hidden Input */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="absolute bottom-0 right-0 bg-blue-600 hover:bg-blue-700 text-white p-3.5 rounded-full shadow-xl transition-all duration-200 transform translate-x-2 translate-y-2 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Change profile picture"
                >
                  <Camera size={22} />
                </button>

                {/* Hover Overlay */}
                <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex items-center justify-center">
                  <span className="text-white text-sm font-semibold tracking-wide">
                    {uploading ? "Uploading..." : "Change Photo"}
                  </span>
                </div>
              </div>

              {/* Upload Status */}
              {uploading && (
                <p className="mt-3 text-sm text-blue-600 animate-pulse">
                  Uploading avatar...
                </p>
              )}
            </div>

            {/* Hidden File Input - Only One Handler */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />

            {/* Name */}
            <div className="flex flex-col justify-start mt-4">
              <p
                className="mb-2 text-sm"
                style={{ color: AppColor.mainFontColor }}
              >
                Name
              </p>
              <input
                type="text"
                value={data.name}
                name="name"
                onChange={handleChange}
                required
                maxLength={25}
                autoComplete="off"
                placeholder="Name"
                className="p-1.5 font-normal w-full border-[1.0px] rounded-md focus:outline-none focus:border-blue-300 focus:ring-0"
              />
            </div>

            {/* Phone */}
            <div className="flex flex-col justify-start font-normal mt-6">
              <p
                className="mb-2 text-sm"
                style={{ color: AppColor.mainFontColor }}
              >
                Phone Number
              </p>
              <div className="p-2.5 font-normal w-full border border-gray-300 rounded-md bg-gray-50 text-gray-700 cursor-not-allowed">
                {data.phone ? formatPhoneNumber(data.phone, data.dialCode) : "Not provided"}
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col justify-start font-normal my-6">
              <div className="flex flex-row justify-start items-center font-normal">
                <p
                  className="mb-2 text-sm"
                  style={{ color: AppColor.mainFontColor }}
                >
                  Email
                </p>
                <p
                  className="mb-1 pl-1 text-xs"
                  style={{ color: AppColor.mainFontColor }}
                >
                  (Optional)
                </p>
              </div>
              <input
                type="email"
                value={data.email}
                name="email"
                placeholder="Email"
                autoComplete="off"
                onChange={handleChange}
                className="p-1.5 font-normal w-full border-[1.0px] rounded-md focus:outline-none focus:border-blue-300 focus:ring-0"
              />
            </div>

            <DobGender data={data} handleChange={handleChange} />

            {/* Birthday */}
            <DatePickerSection
              title="Birthday"
              fields={birthday}
              setFields={setBirthday}
              showDay
            />

            {/* Anniversary */}
            <DatePickerSection
              title="Anniversary"
              fields={anniversary}
              setFields={setAnniversary}
              showDay
            />
          </div>
        }
      />
    </>
  );
};
