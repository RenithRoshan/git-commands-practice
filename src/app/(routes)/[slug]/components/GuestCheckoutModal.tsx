import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Box,
} from "@mui/material";
import { useEffect, useState } from "react";
import { BookingService } from "@/lib/services/BookingService";
import { BookingConfirmation } from "@/types/ApptSlotsDto";
import { EnqServices } from "@/types/EnquiryDto";
import { sendEnquiry, sendReview } from "@/lib/services/clientApi";
import { useAuth } from "@/context/AuthContext";
import { CircularLoader } from "@/app/ui/components/icons/Icons";
import PhoneNumberInput from "@/app/ui/components/PhoneNumberInput";
import { useCart } from "@/context/cart_context";
import toast from "react-hot-toast";
import PhoneNumberInputV2 from "@/app/ui/components/PhoneNumberInputV2";
import { useCountries } from "@/lib/hooks/useCountries";
import { formatFullPhone, getCountryByCountryCode } from "@/lib/data/countries";
import Link from "next/link";
import AppString from "@/lib/config/AppString";
import AppColor from "@/lib/config/AppColors";
import { ReviewResponse } from "@/types/ReviewVm";
import { useRouter } from "next/navigation";
import { getBaseUrl } from "@/lib/utils/utils";
import { errorToast, successToast } from "@/lib/utils/helpers";
import { AUTH_ACTION } from "@/enums/AuthAction";

export interface ReviewPayload {
  bookingId: number;
  bizId: number;
  billId: number;
  operId: number;
  rating: number;
  comments: string;
  reviewBD: any;
  review?: ReviewResponse;
}

interface Props {
  open: boolean;
  onClose: () => void;
  resetFields: () => void;
  onSuccess?: (summary: BookingConfirmation) => void;
  bookingPayload?: {
    bizId: number;
    itemIds: number[];
    dateTime: string;
    notes?: string;
    joinType: number;
    requiresPayment?: boolean;
  };
  reviewPayload?: ReviewPayload;
  enquiryPayLoad?: {
    bizId: number;
    services: EnqServices[];
    details: string;
    enquiredOn: string;
    enqForTime: string;
    enqFor: string;
    attnChannel: string;
    srcChannel: string;
    thdStatus: string;
    interest: number;
  };
  countryCode: string;
  setSnackbar: any;
  authAction: AuthAction;
  step?: string;
  setShowReviewSuccess?: any;
  setReviewResult?: any;
}

export type AuthAction = "BOOKING" | "ENQUIRY" | "REVIEW" | null;

export default function GuestCheckoutModal({
  open,
  onClose,
  onSuccess,
  bookingPayload,
  enquiryPayLoad,
  reviewPayload,
  countryCode,
  setSnackbar,
  authAction,
  resetFields,
  setShowReviewSuccess,
  setReviewResult,
}: Props) {
  const {
    isValidPhone,
    getDefaultCountry,
    getCountryByDialCode,
    searchCountries,
  } = useCountries();
  const router = useRouter();

  const { checkSession, isAuthenticated } = useAuth();
  const { roiId } = useCart();
  const [agree, setAgree] = useState(true);

  const [step, setStep] = useState<"phone" | "otp">("phone");
  // const [phone, setPhone] = useState("");
  // const [dialCode, setDialCode] = useState("");

  const [phoneData, setPhoneData] = useState({
    phoneNumber: "",
    countryCode: "",
    fullPhoneNumber: "",
    isValid: false,
  });

  const [otp, setOtp] = useState("");
  const [userName, setUserName] = useState<string | undefined>(undefined);
  const [isVerifiedUser, setIsVerifiedUser] = useState<boolean>(false);
  const [reviewId, setReviewId] = useState<number | null>(null);
  const [pendingBooking, setPendingBooking] =
    useState<BookingConfirmation | null>(null);
  const [loading, setLoading] = useState(false);
  const [isOpenOtpDialog, setOtpDialog] = useState(true);

  useEffect(() => {
    if (reviewPayload) {
      setStep(reviewPayload.review?.status === "UK" ? "phone" : "otp");
      setIsVerifiedUser(reviewPayload.review?.status === "UA" ? true : false);
      setReviewId(reviewPayload.review?.reviewId || 0);
    }
  }, [reviewPayload]);

  const submitEnquiry = async () => {
    if (!enquiryPayLoad) return;
    const enq = {
      ...enquiryPayLoad,
      custId: 0,
      enqNo: 0,
      phone: phoneData.fullPhoneNumber,
      custName: "",
      attnStaffId: 0,
    };
    const summary = await sendEnquiry(enq);
    return summary;
  };

  const submitReview = async () => {
    const rev = reviewPayload;
    console.log("Submitting review with payload:", rev);
    const review = await sendReview(rev);
    return review;
  };

  const handleContinue = async () => {
    const country = getCountryByCountryCode(phoneData.countryCode);
    const phoneLength = country?.phLength;

    if (!phoneData.fullPhoneNumber || !phoneData.isValid) {
      setSnackbar({
        open: true,
        message: `Enter a valid ${phoneLength} digit number`,
        severity: "error",
      });
      return;
    }
    setLoading(true);
    try {
      /* ---------------- REVIEW ---------------- */
      if (authAction === AUTH_ACTION.REVIEW) {
        // const review = await submitReview();
        // setSnackbar({
        //   open: true,
        //   message: "Review Submitted successfully!",
        //   severity: "success",
        // });

        // setReviewId(review.reviewId);

        // console.log("Review submission response:", review, isAuthenticated);
        // if (!isAuthenticated) setIsVerifiedUser(review.status === "AU");

        // setStep("otp");

        // setSnackbar({
        //   open: true,
        //   message: "OTP sent successfully!",
        //   severity: "success",
        // });
        if (reviewPayload?.review?.status === "UK") {
          toast.error("Review status is UnKnown");
          onClose();
        }
        return;
      }

      /* ---------------- ENQUIRY ---------------- */
      if (authAction === AUTH_ACTION.ENQUIRY) {
        const summary = await submitEnquiry();
        setSnackbar({
          open: true,
          message: "Enquiry created successfully!",
          severity: "success",
        });

        resetFields();
        onClose();
        return;
      }

      if (authAction === AUTH_ACTION.BOOKING) {
        if (!agree) {
          setSnackbar({
            open: true,
            message: "Please agree to the terms and conditions",
            severity: "error",
          });
          return;
        }

        const query = {
          ...bookingPayload,
          phone: phoneData.fullPhoneNumber,
          roiId: roiId,
          agree: agree ? 1 : 0,
        };
        const summary = await BookingService.confirmBooking(query);

        setPendingBooking(summary);
        setIsVerifiedUser(summary.firstTimeUser === 0 ? true : false);
        setStep("otp");

        setSnackbar({
          open: true,
          message: "OTP sent successfully!",
          severity: "success",
        });
        return;
      }
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err?.message || "Something went wrong",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (authAction === "REVIEW") {
      setLoading(true);
      if (otp.length !== 6) {
        toast.error("Enter 6-digit OTP");
        return;
      }

      const params = new URLSearchParams();

      if (userName) params.append("name", userName);
      if (reviewId) params.append("reviewId", reviewId.toString());

      const verifyRes = await fetch(
        `/api/auth/verify-otp${params.toString() ? `?${params.toString()}` : ""}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ otp }),
        },
      );

      const verifyData = await verifyRes.json();

      localStorage.setItem("bizRoles", JSON.stringify(verifyData.user.bizRoles || []));

      setLoading(false);
      if (!verifyRes.ok) {
        toast.error(verifyData.error || "Invalid OTP");

        return;
      }
      reviewId !== null && reviewId > 0
        ? toast.success("Review verified successfully!", {
            id: reviewId?.toString(),
            duration: 2500,
            className: "toastSuccess",
            style: {
              backgroundColor: AppColor.light_green,
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
            },
          })
        : toast.success("Verified successfully!");
      checkSession();
      setOtpDialog(false);
      if (authAction === "REVIEW") {
        setReviewResult(reviewPayload);
        setShowReviewSuccess(true);
      }
    }

    if (!pendingBooking || otp.length !== 6 || !bookingPayload) return;

    setLoading(true);
    try {
      await BookingService.verifyBooking({
        bizId: bookingPayload.bizId,
        bookingId: pendingBooking.bookingId,
        otp,
        accessToken: pendingBooking.accessToken,
        name: userName,
      });

      checkSession();
      setOtpDialog(false);
      onSuccess?.(pendingBooking);
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err?.message || "Invalid OTP",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  const RESEND_COOLDOWN_SECONDS = 60;

  async function handleResendOtp() {
    if (resendDisabled) return;

    try {
      const response = await fetch(`/api/auth/resend-otp`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Resend failed:", data.error);
        errorToast(data.error || "Failed to resend OTP");
        return;
      }
      setResendDisabled(true);
      setResendCountdown(RESEND_COOLDOWN_SECONDS);

      const timer = setInterval(() => {
        setResendCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setResendDisabled(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      console.log("OTP resent successfully!");
      successToast("New OTP sent!");

      return () => clearInterval(timer);
    } catch (err) {
      console.error("Network / server error:", err);
      errorToast("Something went wrong. Try again.");
    }
  }

  return (
    <>
      {/* Phone Input */}
      {step === "phone" && (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ textAlign: "center", fontWeight: "bold", pt: 4 }}>
            You&apos;re almost done!
          </DialogTitle>
          <DialogContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleContinue();
              }}
            >
              <Box
                sx={{ display: "flex", flexDirection: "column", gap: 3, pt: 2 }}
              >
                <Typography align="center" color="text.secondary">
                  {`Where should we send your ${
                    authAction == AUTH_ACTION.BOOKING
                      ? "booking confirmation"
                      : "enquiry request"
                  }?`}
                </Typography>
                {/* <PhoneNumberInput
                onPhoneChange={(data) => {
                  setPhone(data.phoneNumber)
                  setDialCode(data.countryCode)
                }} */}
                {
                  <PhoneNumberInputV2
                    onPhoneChange={(data) => {
                      setPhoneData(data);
                    }}
                    defaultCountryCode="IN"
                    disabled={loading}
                  />
                }

                {/* <FormControlLabel
                control={<Checkbox defaultChecked />}
                label="Save my number for faster booking next time"
              /> */}

                <div className="flex flex-col justify-start">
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
                    className="ml-2 mt-2"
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

                <button
                  type="submit"
                  onClick={handleContinue}
                  disabled={loading}
                  className="flex items-center justify-center btn-primary-fill disabled:bg-gray-400
                font-medium py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg btn-border-remove"
                >
                  {loading ? (
                    <CircularLoader className="text-white h-6 w-6" />
                  ) : (
                    "Continue"
                  )}
                </button>
              </Box>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* OTP Input */}
      {step === "otp" && (
        <Dialog
          open={isOpenOtpDialog}
          onClose={onClose}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle sx={{ textAlign: "center", fontWeight: "bold", pt: 4 }}>
            Verify OTP
          </DialogTitle>
          <DialogContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyOtp();
              }}
            >
              <Box
                sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 0 }}
              >
                <Typography align="center" color="text.secondary">
                  We sent a 6-digit code to
                </Typography>
                <Typography align="center" fontWeight="bold">
                  {`${
                    reviewPayload?.review?.phone
                      ? reviewPayload.review?.phone
                      : formatFullPhone(
                          phoneData.phoneNumber,
                          getCountryByCountryCode(phoneData.countryCode)!,
                        )
                  }`}
                </Typography>

                <Box sx={{ textAlign: "center", mt: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Didn&apos;t receive the code?{" "}
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={resendDisabled}
                      style={{
                        color: resendDisabled ? "#9e9e9e" : "#1976d2",
                        fontWeight: 500,
                        textDecoration: "underline",
                        background: "none",
                        border: "none",
                        cursor: resendDisabled ? "not-allowed" : "pointer",
                      }}
                    >
                      {resendDisabled
                        ? `Resend in ${resendCountdown}s`
                        : "Resend OTP"}
                    </button>
                  </Typography>
                </Box>

                <TextField
                  label="Enter OTP"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="______"
                  fullWidth
                  autoFocus
                  inputProps={{
                    inputMode: "numeric",
                    pattern: "[0-9]*",
                    style: {
                      textAlign: "center",
                      fontSize: "2rem",
                      letterSpacing: "10px",
                    },
                  }}
                />

                {!isVerifiedUser && (
                  <Box sx={{ mt: 2 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{ mb: 1, fontWeight: 500 }}
                    >
                      Welcome, can I have your Name?
                    </Typography>
                    <TextField
                      fullWidth
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Name"
                      variant="outlined"
                      autoFocus={false}
                      InputProps={{
                        sx: { fontSize: "1.1rem" },
                      }}
                    />
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mt: 0.5, display: "block" }}
                    >
                      This helps us personalize your experience
                    </Typography>
                  </Box>
                )}
                <div className="flex w-full justify-center sm:gap-4 sm:p-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpDialog(false);
                      onClose();
                    }}
                    className="flex-1 sm:px-4 py-3 font-semibold rounded-lg 
              button btn-shimmer btn-border-remove
              transition-all duration-200 text-sm"
                  >
                    Skip
                  </button>

                  <button
                    type="submit"
                    onClick={handleVerifyOtp}
                    disabled={otp.length !== 6 || loading}
                    className="flex-2 flex items-center justify-center p-2 sm:px-4 sm:py-3 font-semibold rounded-lg
              btn-primary-fill disabled:bg-gray-400 disabled:cursor-not-allowed text-xs sm:text-sm
              btn-border-remove transition-all duration-200 shadow-md hover:shadow-lg
              disabled:shadow-none disabled:hover:shadow-none"
                  >
                    {loading ? (
                      <CircularLoader
                        className="text-white h-6 "
                        text="Verifying..."
                      />
                    ) : authAction === AUTH_ACTION.REVIEW ? (
                      "Verify & Confirm Review"
                    ) : (
                      "Verify & Confirm Booking"
                    )}
                  </button>
                </div>
              </Box>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* Final Success Screen */}
      {/* {step === "confirmed" && pendingBooking && (
        <BookingConfirmationDialog
          booking={pendingBooking}
          isOpen={true}
          onClose={() => {
            onSuccess(pendingBooking);
            onClose();
          }}
          onVerified={() => {
            onSuccess(pendingBooking);
            onClose();
          }}
        />
      )} */}
    </>
  );
}
