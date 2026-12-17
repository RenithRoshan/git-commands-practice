"use client";
import { CircularLoader } from "@/app/ui/components/icons/Icons";
import PhoneNumberInputV2 from "@/app/ui/components/PhoneNumberInputV2";
import AppColor from "@/lib/config/AppColors";
import AppString from "@/lib/config/AppString";
import Link from "next/link";
import CategoryDropdown from "@/app/ui/components/CategoryDropDown";
import {
  ALL_CATEGORIES,
  getBizTypeNameList,
} from "@/enums/BusinessType";
import {
  Mail,
  User,
  MessageSquare,
  Phone,
  Building2,
  MapPin,
  CheckCircle2,
  X,
  Wallet,
} from "lucide-react";
import { Dialog, DialogContent } from "@mui/material";
import { CustomButton } from "@/app/ui/components/alert/CustomButton";
import { useEffect, useState } from "react";
import { PhoneData, useAuth } from "@/context/AuthContext";
import { errorToast } from "@/lib/utils/helpers";
import { LeadStages } from "@/enums/LeadStages";
import { SendEnquiry } from "@/types/EnquiryDto";
import { toSpringBootDateTime } from "@/lib/utils/timeUtils";
import { postAddBiz, sendEnquiry } from "@/lib/services/clientApi";
import { InterestLevel } from "@/enums/EnqInterestLevel";
import { useRouter } from "next/navigation";
import CloseButton from "@/app/ui/components/shared/CloseButton";
import {
  MapPickerDialog,
  PickedLocationProps,
} from "@/app/ui/components/common/MapPickerDialog";
import { BusinessType } from "@/enums/BusinessType";
import { AppTestUserUtils } from "@/enums/AppTestUser";
import { LoginMode } from "@/enums/LoginMode";
import { ChevronDown } from "lucide-react";

type Props = {
  isFullPage: boolean;
  onClose?: () => void;
};

export default function AddBusinessForm({ isFullPage, onClose }: Props) {
  const router = useRouter();
  const { user, loginMode } = useAuth();

  const [formData, setFormData] = useState({
    bizName: "",
    location: "",
    name: "",
    message: "",
    loginId: "",
    posSubsc: 0,
    enableLoyaltyPoints: false,
    enablePaidSMS: false,
    enablePaidWhatsApp: true,
    enablePaidEmail: false,
    walletTopUp: "",
  });

  const [phoneData, setPhoneData] = useState<PhoneData>({
    phoneNumber: "",
    countryCode: "",
    fullPhoneNumber: "",
    isValid: false,
  });

  const [flags, setFlags] = useState({
    listMyBiz: false,
    enquiry: true,
    demo: false,
    termsAgree: true,
  });

  const [createBiz, setCreateBiz] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [openLocationDialog, setOpenLocationDialog] = useState(false);
  const [pickedLocation, setPickedLocation] = useState<
    PickedLocationProps | undefined
  >(undefined);

  const showHostItems = loginMode === LoginMode.STAFF && AppTestUserUtils.isAlphaOrBeta(user?.appTestUser);

  useEffect(() => {
    setFormData((p) => ({
      ...p,
      location: Array.from(
        new Set([pickedLocation?.area, pickedLocation?.city].filter(Boolean)),
      ).join(", "),
    }));
  }, [pickedLocation]);

  const interestLevel =
    flags.demo || flags.enquiry
      ? InterestLevel.Hot
      : flags.listMyBiz
        ? InterestLevel.Warm
        : InterestLevel.Cold;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const toggleFlag = (key: keyof typeof flags) => {
    setFlags((p) => ({ ...p, [key]: !p[key] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const bizIdEnv = process.env.NEXT_PUBLIC_QTICK_SALES_BIZ_ID;

    if (!bizIdEnv) {
      throw new Error(
        "NEXT_PUBLIC_QTICK_SALES_BIZ_ID is missing in environment variables",
      );
    }

    if (!phoneData.fullPhoneNumber || !phoneData.isValid) {
      const text = "Please enter a valid phone number";
      setError(text);
      return;
    }

    if (!flags.termsAgree) {
      errorToast("Please accept the Terms and Conditions.");
      return;
    }

    let leadStage: LeadStages;
    let flagMessage = "";

    if (flags.listMyBiz && flags.demo) {
      leadStage = LeadStages.DemoRequest;
      flagMessage = "BOOKADEMO, LISTMYBIZ\n";
    } else if (flags.listMyBiz) {
      leadStage = LeadStages.ProfileSetup;
      flagMessage = "LISTMYBIZ\n";
    } else if (flags.demo) {
      leadStage = LeadStages.DemoRequest;
      flagMessage = "BOOKADEMO\n";
    }else{
      leadStage = LeadStages.Prospect;
    }

    const message = formData.message || `${formData.bizName}, ${pickedLocation?.city}`;

    setIsLoading(true);
    try {
      const enquiryPayload: SendEnquiry = {
        bizId: Number(bizIdEnv),
        location: formData.location,
        phone: phoneData.fullPhoneNumber,
        custName: formData.name,
        enqFor: `New - ${formData.bizName}`,
        enquiredOn: toSpringBootDateTime(new Date()),
        srcChannel: "BP",
        details: flagMessage + message,
        interest: interestLevel,
        stage: leadStage,
        custId: 0,
        enqNo: 0,
        thdStatus: "A",
        attnStaffId: 0,
        attnChannel: "B",
      };

      if(flags.enquiry) await sendEnquiry(enquiryPayload);

      const createBizPayload = {
        ownerName: formData.name,
        ownerPhone: phoneData.fullPhoneNumber,
        countryCode: phoneData.countryCode,
        loginId: formData.loginId,
        bizTypeId: Number(bizType.id),
        bizName: formData.bizName,
        landmark: pickedLocation?.landmark ?? "",
        description: message,
        latitude: pickedLocation?.lat ?? 0,
        longitude: pickedLocation?.lng ?? 0,
        area: pickedLocation?.area ?? "",
        city: pickedLocation?.city ?? "",
        state: pickedLocation?.state ?? "",
        pinCode: pickedLocation?.pincode ?? "",
        location: pickedLocation?.rawFullAddress ?? "",
        posSubsc: Number(formData.posSubsc),
        enableLoyaltyPoints: formData.enableLoyaltyPoints,
        enablePaidSMS: formData.enablePaidSMS,
        enablePaidWhatsApp: formData.enablePaidWhatsApp,
        enablePaidEmail: formData.enablePaidEmail,
        walletTopUp: Number(formData.walletTopUp || 0),
      };

      if (createBiz) await postAddBiz(createBizPayload);

      setIsOpen(true);
    } catch (err) {
      console.error("Contact Host:", err);
    } finally {
      setIsLoading(false);
      setError("");
    }
  };

  const handlePickLocation = () => {
    setOpenLocationDialog(true);
  };

  const isAplhaUser = AppTestUserUtils.isAlpha(user?.appTestUser ?? null);

  const onToggleCreateBiz = () => {
    setCreateBiz((prev) => {
      const next = !prev;

      if (next) {
        // When checked → reset all
        setFlags((p) => ({
          ...p,
          listMyBiz: false,
          enquiry: false,
          demo: false,
        }));
      } else {
        // When unchecked → enquiry always true
        setFlags((p) => ({
          ...p,
          enquiry: true,
        }));
      }

      return next;
    });
  };

  const rawBizTypeList = getBizTypeNameList();

const bizTypeList = [
  {
    id: "",
    label: ALL_CATEGORIES,
  },
  ...rawBizTypeList,
];

const [internalCategory, setInternalCategory] = useState(
  bizTypeList[0].label
);

const [bizType, setBizType] = useState(bizTypeList[0]);

const handleSelectBizType = (data: any) => {
  setInternalCategory(data.label);
  setBizType(data);


  console.log("Name:", formData.name);
  console.log("Business Name:", formData.bizName);
  console.log("Category Name:", data.label);
};

  return (
    <>
      <section
        className={`flex flex-col p-8 ${isFullPage ? "max-w-2xl mx-auto" : ""} `}
      >
        <div className={`${isFullPage ? "mt-16" : ""}  mb-8`}>
          <div className="flex flex-row justify-between items-center w-full">
            <h2 className="text-2xl font-bold text-indigo-600">
              Add Your Business
            </h2>
            {!isFullPage && onClose && (
              <CloseButton onClose={() => onClose()} absolute={false} />
            )}
          </div>
          <p className="text-gray-600 text-sm">QTick Business Profile</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <InputField
            icon={Building2}
            name="bizName"
            value={formData.bizName}
            onChange={handleChange}
            placeholder="Your business name"
            required
            label="Biz Name"
          />

          <PhoneNumberInputV2
            customLabelClass="text-sm font-semibold text-gray-700 mb-2"
            placeholder="Your phone number"
            defaultCountryCode={phoneData.countryCode || "IN"}
            defaultPhoneNo={phoneData.phoneNumber || ""}
            onPhoneChange={(d) => {
              setError("");
              setPhoneData(d);
            }}
            disabled={isLoading}
            error={error}
          />

          <InputField
            onClick={handlePickLocation}
            icon={MapPin}
            className="cursor-pointer"
            name="location"
            readOnly
            value={formData.location}
            onChange={handleChange}
            placeholder="Your area, city"
            required
            label="Area & City"
            clearable
            onClear={() => setFormData((prev) => ({ ...prev, location: "" }))}
          />

          {isAplhaUser && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={createBiz}
                onChange={onToggleCreateBiz}
                className="w-5 h-5"
              />
              <span
                className="text-sm font-medium"
                style={{ color: AppColor.mainFontColor }}
              >
                {"Create Business Only"}
              </span>
            </label>
          )}

          <FlagRow
            flags={flags}
            toggle={toggleFlag}
            disabled={isLoading || createBiz}
          />

          <InputField
            icon={User}
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Your name"
            label="Owner Name"
          />

               <div className="relative">
  <label htmlFor="category-select" className="sr-only">
    Select business category
  </label>

  <CategoryDropdown
    businessTypes={bizTypeList}
    category={internalCategory}
    setBizType={handleSelectBizType}
    selectedBizType={bizType.id}
  />

  <div className="absolute right-12 top-1/2 -translate-y-1/2 h-8 w-px bg-gray-300 pointer-events-none" />

  <div className="absolute right-0 mr-4 top-1/2 -translate-y-1/2 pointer-events-none">
    <ChevronDown
      className="w-5 h-5 text-gray-500"
      aria-hidden="true"
    />
  </div>
</div>
          <TextareaField
            name="message"
            value={formData.message}
            onChange={handleChange}
          />

          {showHostItems && (
            <>
              <InputField
                icon={User}
                name="loginId"
                value={formData.loginId}
                onChange={handleChange}
                placeholder="Enter login ID"
                label="Login ID (optional)"
              />

              <div className="flex flex-col space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  POS Subscription
                </label>
                <select
                  name="posSubsc"
                  value={formData.posSubsc}
                  onChange={handleChange}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={0}>None</option>
                  <option value={1}>POS</option>
                  <option value={2}>Single Accounting</option>
                  <option value={4}>Double Accounting</option>
                </select>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.enableLoyaltyPoints}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        enableLoyaltyPoints: !prev.enableLoyaltyPoints,
                      }))
                    }
                  />
                  Enable Loyalty Points
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.enablePaidSMS}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        enablePaidSMS: !prev.enablePaidSMS,
                      }))
                    }
                  />
                  Enable Paid SMS
                </label>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.enablePaidWhatsApp}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        enablePaidWhatsApp: !prev.enablePaidWhatsApp,
                      }))
                    }
                  />
                  Enable Paid WhatsApp
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.enablePaidEmail}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        enablePaidEmail: !prev.enablePaidEmail,
                      }))
                    }
                  />
                  Enable Paid Email
                </label>
              </div>

              <InputField
                icon={Wallet}
                name="walletTopUp"
                value={formData.walletTopUp}
                onChange={handleChange}
                placeholder="Wallet Top-up Amount"
                label="Wallet Top-Up"
                type="number"
              />
            </>
          )}

          <div className="flex items-center gap-2 pb-2">
            <input
              type="checkbox"
              checked={flags.termsAgree}
              className="w-5 h-5"
              onChange={() => toggleFlag("termsAgree")}
              disabled={isLoading}
            />
            <Link
              href="https://qtick.com/policy.html"
              target="_blank"
              className="font-normal text-sm hover:underline"
              style={{ color: AppColor.mainFontColor }}
            >
              {AppString.termsAndConditionsPrivacyPolicy}
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white font-semibold py-3 rounded-lg transition-all shadow-md"
          >
            {isLoading ? (
              <CircularLoader className="text-white h-5 w-5" />
            ) : (
              "SUBMIT"
            )}
          </button>
        </form>
        <SummaryDialog
          isOpen={isOpen}
          onClose={() => {
            setIsOpen(false);
            if (!isFullPage) {
              onClose?.();
            } else {
              router.push("/");
            }
          }}
          flags={flags}
          createBiz={createBiz}
        />
        {openLocationDialog && (
          <MapPickerDialog
            open
            initialInputValue={pickedLocation?.fullAddress}
            onClose={() => setOpenLocationDialog(false)}
            setPickedLocation={setPickedLocation}
            initialLocation={
              pickedLocation?.lat && pickedLocation.lng
                ? {
                    lat: pickedLocation?.lat,
                    lng: pickedLocation.lng,
                  }
                : null
            }
          />
        )}
      </section>
    </>
  );
}

function InputField({
  icon: Icon,
  label,
  clearable,
  onClear,
  value,
  className = "",
  ...props
}: any) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label}
      </label>

      <div className="relative">
        <Icon
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          size={18}
        />

        <input
          {...props}
          value={value}
          className={`w-full pl-10 ${clearable && value ? "pr-10" : "pr-4"
            } py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium tracking-wide ${className}`}
        />

        {clearable && value && (
          <div className="absolute bg-gray-100 p-1 right-3 top-1/2 -translate-y-1/2 rounded-full flex">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClear?.();
              }}
              className="text-gray-400 hover:text-red-500 transition btn-border-remove"
              aria-label="Clear input"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function FlagRow({ flags, toggle, disabled }: any) {
  const items = [
    { key: "enquiry", label: "Enquiry" },
    { key: "demo", label: "Book A Demo" },
    { key: "listMyBiz", label: "List My Business" },
  ];

  return (
    <div className="flex justify-between items-center gap-2 py-1">
      {items.map((i) => {
        const disableEnq = i.key === "enquiry";
        return (
          <label key={i.key} className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={flags[i.key]}
              onChange={() => toggle(i.key)}
              disabled={disabled || disableEnq}
              className="w-5 h-5"
            />
            <span
              className={`text-sm font-medium ${disabled && "text-gray-400"}`}>
              {i.label}
            </span>
          </label>
        );
      })}
    </div>
  );
}

function TextareaField(props: any) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Message
      </label>
      <div className="relative">
        <MessageSquare
          className="absolute left-3 top-3 text-gray-400"
          size={18}
        />
        <textarea
          {...props}
          rows={4}
          placeholder="Tell us about your business..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
        />
      </div>
    </div>
  );
}

const flagMessages = {
  enquiry: "Enquiry sent to QTick Team",
  demo: "Demo requested sent",
  listMyBiz: "Profile setUp Process Initiated",
  createBiz: "Create Business Request Initiated",
};

function SummaryDialog({ isOpen, onClose, flags, createBiz }) {
  if (!isOpen) return null;

  let activeFlags: [string, any][] = [];

  if (createBiz) {
    activeFlags = [["createBiz", true]];
  } else {
    activeFlags = Object.entries(flags).filter(
      ([key, val]) => val && flagMessages[key],
    );
  }

  return (
    <Dialog
      open={isOpen}
      onClose={(event, reason) => {
        if (reason === "backdropClick") return;
        onClose();
      }}
      maxWidth="xs"
      fullWidth
      BackdropProps={{
        sx: {
          backdropFilter: "blur(6px)",
          backgroundColor: "rgba(0,0,0,0.5)",
        },
      }}
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: "hidden",
        },
      }}
    >
      <DialogContent
        sx={{ p: 0 }}
        className="!max-w-none bg-gradient-to-b from-[#e8f0ff] to-white rounded-2xl overflow-hidden shadow-2xl flex flex-col"
      >
        <div className="p-6 space-y-6">
          <p className="text-xl font-bold text-gray-800">
            Request Submitted Successfully
          </p>
          <ul className="space-y-4">
            {activeFlags.map(([key]) => (
              <li key={key} className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-base font-medium text-gray-700">
                  {flagMessages[key]}
                </span>
              </li>
            ))}
          </ul>
          <div className=" text-center text-gray-700">
            <p className="text-sm leading-relaxed ">
              Thanks for your interest! Our team will contact you shortly.
            </p>
            <p className="mt-2 text-sm font-medium">
              Wishing you a successful journey with QTick
            </p>
          </div>
        </div>
        <div className="px-6 pb-5">
          <CustomButton
            children={"Done"}
            onClick={onClose}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition text-sm"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
