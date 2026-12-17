import { CustomButton } from "@/app/ui/components/alert/CustomButton";
import { divide } from "lodash";
import { CreditCard, Fingerprint, Globe } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Dialog, DialogContent } from "@mui/material";
import { StarterPlanData } from "@/types/e-NACHStarterPlan";
import { PaymentType } from "@/enums/PaymentType";
import { useRouter } from "next/navigation";
import { isValidEmail } from "@/lib/utils/utils";
import { PayPeriod, PayPeriodLabels } from "@/enums/PayPeriod";
import {
  BankMeta,
  IndianBankMasterList,
} from "@/lib/data/indianBankMasterList";
import CustomSortDropdown from "@/app/ui/components/CustomDropdownChip";
import { AccountType } from "@/enums/AccountType";

interface StarterPlanClientProps {
  data: StarterPlanData;
  // A live subscription is getting a new mandate
  isChange?: boolean;
}

export interface ENachSubmitResponse {
  data: {
    status: boolean;
    slugName: string;
    name: string;
    phone: string;
    email: string;
    planName: string;
    referenceCode: string;
    bankCode: string;
  };
  message: string;
}

type StarterPlanForm = {
  name: string;
  phone: string;
  email: string;
  bankId: string;
  bankName: string;
  ifsc: string;
  accountNumber: string;
  accountType: AccountType;
  planName: string;
  description: string;
  payPeriod: PayPeriod | string;
  amount: number;
};

export default function StarterPlanClient({ data, isChange = false }: StarterPlanClientProps) {
  const [paymentType, setPaymentType] = useState(PaymentType.DebitCard);
  const [summaryDialog, setSummaryDialog] =
    useState<ENachSubmitResponse | null>(null);
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const initialForm: StarterPlanForm = {
    name: data.name || "",
    phone: data.phone || "",
    email: data.email || "",
    bankId: "",
    bankName: "",
    ifsc: "",
    accountNumber: "",
    accountType: AccountType.Savings,
    planName: data.planName || "",
    description: data.description || "",
    payPeriod: data.payPeriod || PayPeriod.QUARTERLY,
    amount: data.planPrice || 0,
  };

  const [form, setForm] = useState<StarterPlanForm>(initialForm);

  const resetForm = () => {
    setForm((prev) => ({
      ...prev,
      phone: "",
      email: "",
      bankId: "",
      bankName: "",
      ifsc: "",
      accountNumber: "",
      accountType: AccountType.Savings,
    }));
  };

  const numericLimits: Record<string, number> = {
    phone: 10,
    accountNumber: 20,
  };

  const handleChange = <K extends keyof StarterPlanForm>(
    key: K,
    value: StarterPlanForm[K],
  ) => {
    if (key === "phone") {
      const digits = String(value).replace(/\D/g, "").slice(0, 10);
      setForm((prev) => ({ ...prev, phone: digits }));
      return;
    }

    if (key === "accountNumber") {
      const digits = String(value).replace(/\D/g, "").slice(0, 20);
      setForm((prev) => ({ ...prev, accountNumber: digits }));
      return;
    }

    if (key === "ifsc") {
      setForm((prev) => ({
        ...prev,
        ifsc: String(value).toUpperCase().trim(),
      }));
      return;
    }

    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validateForm = () => {
    const { accountNumber, ifsc, accountType, phone, email } = form;

    if (!accountNumber.trim()) {
      return "Enter account number";
    }

    if (!ifsc.trim()) {
      return "Enter IFSC code";
    }

    if (!accountType) {
      return "Select account type";
    }

    if (!phone.trim() && !email.trim()) {
      return "Enter either mobile number or email";
    }

    if (phone && phone.length !== 10) {
      return "Enter valid mobile number";
    }

    if (email && !isValidEmail(email.trim())) {
      return "Enter valid email";
    }

    return null;
  };

  const bankDropdownData = IndianBankMasterList.map((bank) => ({
    value: bank.id,
    label: bank.bankName,
  }));

  const handleBankChange = (bankId: string) => {
    const selectedBank = IndianBankMasterList.find((b) => b.id === bankId);

    setForm((prev) => ({
      ...prev,
      bankId,
      ifsc: selectedBank ? selectedBank.ifscPrefix : "",
    }));
  };

  const onClose = (slugName) => {
    if (slugName) router.push(`/${slugName}`);
    setSummaryDialog(null);
  };

  const validateAccountNumber = (
    accountNumber: string,
    bankId: string,
  ): string | null => {
    if (!bankId) return "Please select a bank";

    const bank = IndianBankMasterList.find((b) => b.id === bankId);
    if (!bank) return "Invalid bank selected";

    const length = accountNumber.length;

    if (length < bank.accountMinLength) {
      return `Account number must be at least ${bank.accountMinLength} digits`;
    }

    if (length > bank.accountMaxLength) {
      return `Account number must not exceed ${bank.accountMaxLength} digits`;
    }

    if (bank.accountNumberType === "numeric" && !/^\d+$/.test(accountNumber)) {
      return "Account number must contain only digits";
    }

    if (
      bank.accountNumberType === "alphanumeric" &&
      !/^[a-zA-Z0-9]+$/.test(accountNumber)
    ) {
      return "Account number must be alphanumeric";
    }

    return null; // valid
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const accountError = validateAccountNumber(form.accountNumber, form.bankId);

    if (accountError) {
      toast.error(accountError);
      return;
    }

    const formError = validateForm();

    if (formError) {
      toast.error(formError);
      return;
    }

    try {
      setLoading(true);

      const payload = {
        reqId: data.reqId,
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        accountNumber: form.accountNumber.trim(),
        accountType: form.accountType,
        ifsc: form.ifsc.trim(),
        paymentType: paymentType,
      };
      const res = await fetch("/api/e-nach/submit", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (!res.ok) {
        toast.error(result.error || "Failed to submit eNACH");
        return;
      }
      setSummaryDialog(result as ENachSubmitResponse);
      // Keep what the user typed if the bank request failed
      if (result.data.status) resetForm();
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <div className="min-h-screen bg-gray-100 flex flex-col items-center py-10 px-4 font-sans text-[#333] mt-20">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[#1a2e5a]">
            QTick {data.planName} - Only
          </h1>
          <p className="text-sm text-gray-500 font-medium">
            eNACH Subscription Authorization
          </p>
          {isChange && (
            <p className="mt-2 text-sm text-amber-700">
              Your current plan keeps running until the bank approves this new mandate.
            </p>
          )}
        </div>

        {/* Main Form Card */}
        <div className="bg-white w-full max-w-4xl rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8 space-y-10">
            {/* 1. Customer Information Section */}
            <section>
              <h2 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">
                Customer Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                <FormGroup label="Customer Name (As in Bank Account)">
                  <input
                    type="text"
                    className="form-input"
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                  />
                </FormGroup>

                <FormGroup label="Bank Name">
                  <CustomSortDropdown
                    className="flex flex-row justify-between items-center"
                    data={bankDropdownData}
                    selectedSort={form.bankId}
                    handleSortChange={(value) => handleBankChange(value)}
                    showLabel={true}
                  />
                </FormGroup>

                <FormGroup label="IFSC Code">
                  <input
                    type="text"
                    value={form.ifsc}
                    className="form-input uppercase placeholder:text-gray-300 font-medium"
                    onChange={(e) => {
                      const value = e.target.value.toUpperCase();
                      const prefix = form.ifsc.substring(0, 4);
                      const remaining = value.substring(4);
                      setForm({ ...form, ifsc: prefix + remaining });
                    }}
                    placeholder="E.G. UTIB0000001"
                    maxLength={11}
                  />
                </FormGroup>

                <FormGroup label="Account Number">
                  <input
                    type="text"
                    className="form-input"
                    value={form.accountNumber}
                    onChange={(e) =>
                      handleChange("accountNumber", e.target.value)
                    }
                  />
                </FormGroup>

                <FormGroup label="Account Type">
                  <div className="flex items-center gap-6 mt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={form.accountType === AccountType.Savings}
                        onChange={() =>
                          handleChange("accountType", AccountType.Savings)
                        }
                      />
                      <span className="text-sm font-medium">Savings</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={form.accountType === AccountType.Current}
                        onChange={() =>
                          handleChange("accountType", AccountType.Current)
                        }
                      />
                      <span className="text-sm font-medium">Current</span>
                    </label>
                  </div>
                </FormGroup>

                <FormGroup label="Mobile Number">
                  <input
                    type="tel"
                    inputMode="numeric"
                    // pattern="[0-9]{10}"
                    maxLength={10}
                    className="form-input font-medium"
                    value={form.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                  />
                </FormGroup>

                <FormGroup label="Email ID">
                  <input
                    type="email"
                    className="form-input font-medium"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                  />
                </FormGroup>
              </div>
            </section>

            {/* 2. Plan Details Section */}
            <section>
              <h2 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">
                Plan Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                <FormGroup label="Name">
                  <input
                    type="text"
                    className="form-input-readonly"
                    value={form.planName}
                    readOnly
                  />
                </FormGroup>
                <FormGroup label="Description">
                  <input
                    type="text"
                    className="form-input-readonly"
                    value={form.description}
                    readOnly
                  />
                </FormGroup>

                {form.payPeriod && (
                  <FormGroup label="Payment Period">
                    <input
                      type="text"
                      className="form-input-readonly"
                      value={PayPeriodLabels[form.payPeriod]}
                      readOnly
                    />
                  </FormGroup>
                )}

                <FormGroup label="Payment Amount (₹)">
                  <input
                    type="text"
                    value={form.amount.toFixed(2)}
                    readOnly
                    className="form-input-readonly"
                  />
                </FormGroup>
                <FormGroup label="Payment Max Amount (₹)">
                  <input
                    type="text"
                    value={form.amount.toFixed(2)}
                    readOnly
                    className="form-input-readonly"
                  />
                </FormGroup>
              </div>
            </section>

            {/* 3. Payment Type Section */}
            <section>
              <h2 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">
                Payment Type
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <PaymentOption
                  active={paymentType === PaymentType.DebitCard}
                  onClick={() => setPaymentType(PaymentType.DebitCard)}
                  label="Debit Card"
                  icon={<CreditCard className="w-4 h-4" />}
                  activeClass="bg-[#f39c12] text-white border-[#f39c12]"
                />
                <PaymentOption
                  active={paymentType === PaymentType.Aadhaar}
                  onClick={() => setPaymentType(PaymentType.Aadhaar)}
                  label="Aadhaar"
                  icon={<Fingerprint className="w-4 h-4 text-purple-600" />}
                  activeClass="bg-[#f39c12] text-white border-[#f39c12]"
                />
                <PaymentOption
                  active={paymentType === PaymentType.NetBanking}
                  onClick={() => setPaymentType(PaymentType.NetBanking)}
                  label="Net Banking"
                  icon={<Globe className="w-4 h-4 text-blue-400" />}
                  activeClass="bg-[#f39c12] text-white border-[#f39c12]"
                />
              </div>
            </section>

            {/* Submit Button */}
            <div className="flex justify-center pt-4">
              <CustomButton
                type="submit"
                disabled={loading}
                children={loading ? "Submitting..." : "Submit eNACH Request"}
                className={`text-white px-12 py-3 rounded-lg font-bold text-sm transition-colors shadow-md btn-border-remove
    ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-[#122144]"}`}
              />
            </div>
          </form>
        </div>
      </div>
      {summaryDialog && (
        <Dialog
          open={summaryDialog != null}
          onClose={(event, reason) => {
            if (reason === "backdropClick") return;
            onClose(summaryDialog?.data.slugName);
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
            className={`!max-w-none bg-gradient-to-b ${summaryDialog.data.status ? "from-green-50" : "from-red-50"} to-white rounded-2xl overflow-hidden shadow-2xl flex flex-col`}
          >
            <div className="p-6 space-y-5 text-center">
              {/* Header */}
              <p
                className={`text-xl font-bold ${
                  summaryDialog?.data?.status
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {summaryDialog?.message}
              </p>

              <div className="flex flex-col gap-2">
                {/* Thank you message */}
                <p className="text-gray-800 text-base font-medium">
                  Thank you,{" "}
                  <span className="font-semibold">
                    {summaryDialog?.data?.name}
                  </span>
                </p>

                {/* Info message */}
                {summaryDialog.data.status && (
                <p className="text-gray-700 text-sm font-medium leading-relaxed">
                  A confirmation link will be sent to your{" "}
                  {summaryDialog.data.phone && (
                    <>
                      <span className="font-medium"> Mobile </span>
                      <span className="font-semibold">
                        {summaryDialog.data.phone}
                      </span>
                    </>
                  )}
                  {summaryDialog.data.email && (
                    <>
                      <span className="font-medium"> and Email </span>
                      <span className="font-semibold">
                        {summaryDialog.data.email}
                      </span>
                    </>
                  )}
                </p>
                )}
              </div>

              {/* Reference Code */}
              <div className="bg-white border border-indigo-200 rounded-lg py-3 px-4">
                <p className="text-sm text-gray-500 mb-1">
                  Your Reference Code
                </p>
                <p className="text-xl font-bold text-primary tracking-wide">
                  {summaryDialog?.data?.referenceCode}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 pb-5">
              <CustomButton
                children={"Done"}
                onClick={() => onClose(summaryDialog?.data.slugName)}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition text-sm"
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

function FormGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-medium text-gray-600">{label}</label>
      {children}
    </div>
  );
}

function PaymentOption({ active, onClick, label, icon, activeClass }: any) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-center gap-3 p-4 rounded-xl border text-sm font-bold transition-all btn-border-remove ${
        active ? activeClass : "bg-white text-gray-600 border-gray-200"
      }`}
    >
      <span className={active ? "text-white" : ""}>{icon}</span>
      {label}
    </button>
  );
}
