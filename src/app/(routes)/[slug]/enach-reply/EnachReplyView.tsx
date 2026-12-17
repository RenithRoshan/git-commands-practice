"use client";

import { CustomButton } from "@/app/ui/components/alert/CustomButton";
import { CheckCircle, X, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";

interface EnachReplyViewData {
  referenceCode: string;
  status: string;
  name: string;
  phone: string;
  planName: string;
}

interface EnachReplyViewProps {
  data: EnachReplyViewData;
  slug: string;
}

export default function EnachReplyView({ data, slug }: EnachReplyViewProps) {
  const router = useRouter();

  const onClose = () => {
    router.push(`/${slug}`);
  };

  const eNACHMandateFields = [
    {
      label: "Reference Code",
      value: data.referenceCode,
    },
    {
      label: "Status",
      value: data.status,
      customClass: "border-t border-dashed",
    },
    {
      label: "Customer",
      value: data.name,
      customClass: "border-t border-dashed",
    },
    {
      label: "Phone",
      value: data.phone,
      customClass: "border-t border-dashed",
    },
    {
      label: "Plan",
      value: data.planName,
      customClass: "border-t border-dashed",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white shadow-xl rounded-2xl w-full max-w-xl overflow-hidden border-2  border-gray-100">
        <div className="text-center py-6 border-b-2 /border-dashed border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">
            eNACH Form Submitted
          </h2>
          <p className="text-base text-gray-500">eNACH Mandate</p>
        </div>

        <div className="p-6 space-y-3">
          {eNACHMandateFields.map((item, index) => {
            return (
              <div
                key={index}
                className={`flex justify-between py-2 text-base ${item.customClass}`}
              >
                <span className="font-medium text-gray-600">{item.label}</span>
                <span className={`font-bold text-gray-900`}>{item.value}</span>
              </div>
            );
          })}
        </div>

        <div className="px-6 pb-6">
          <CustomButton
            onClick={onClose}
            children={"Close Window"}
            className="w-full text-white py-3 rounded-xl font-semibold  transition flex items-center justify-center gap-2"
          />
        </div>
      </div>
    </div>
  );
}
