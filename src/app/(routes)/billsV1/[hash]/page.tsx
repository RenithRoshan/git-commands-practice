import { notFound } from "next/navigation";
import type { BillDTO } from "@/types/bill";
import { getBaseUrl } from "@/lib/utils/utils";
import Image from "@/app/ui/components/FallbackImage";
import ReviewForm from "@/components/ui/ReviewForm";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Invoice Details | QTick",
  description: "View your bill details and payment summary",
};

async function fetchBill(hash: string): Promise<BillDTO | null> {
  try {
    const baseUrl = getBaseUrl();
    const apiUrl = `${baseUrl}/api/bills/${hash}`;

    const res = await fetch(apiUrl, { cache: "no-store" });

    if (!res.ok) {
      console.warn(
        `Bill fetch failed with status ${res.status} for hash ${hash}`
      );
      return null;
    }

    return await res.json();
  } catch (error) {
    console.error("Bill fetch error:", error);
    return null;
  }
}

export default async function BillPage({
  params,
}: {
  params: Promise<{ hash: string }>;
}) {
  const { hash } = await params;
  const bill = await fetchBill(hash);

  if (!bill) {
    notFound();
  }

  const {
    bizInfo,
    customerInfo,
    billItems,
    paymentInfo,
    agentInfo,
    counterInfo,
  } = bill;
  const hasReview = bill.rating > 0;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 print:py-0 print:px-0 bg-white text-gray-900 mt-20">
      <title>Invoice - {bizInfo.name}</title>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b pb-6 print:border-b print:pb-4">
        <div className="flex items-center gap-4">
          {bizInfo.logo && (
            //  <img src={bizInfo.logo} alt={bizInfo.name} className="h-16 w-16 object-contain rounded" />
            <Image
              src={bizInfo.logo}
              alt={bizInfo.name}
              width={64}
              height={64}
              className="h-16 w-16 object-contain rounded"
            />
          )}
          <div>
            <h1 className="text-2xl font-bold">{bizInfo.name}</h1>
            <p className="text-sm">
              {bizInfo.addr_street1}, {bizInfo.addr_area}, {bizInfo.addr_city},{" "}
              {bizInfo.addr_state} - {bizInfo.addr_pinCode}
            </p>
            <p className="text-sm">Phone: {bizInfo.phone}</p>
          </div>
        </div>
        <div className="text-right mt-4 md:mt-0">
          <h2 className="text-xl font-semibold">INVOICE</h2>
          <p className="text-sm">Bill No: {bill.billNo}</p>
          <p className="text-sm">
            Date:{" "}
            {new Date(bill.billDate).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>
          <p className="text-sm">
            Counter: {counterInfo.counterName} ({counterInfo.location})
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        <div>
          <h3 className="text-lg font-semibold mb-2">Bill To</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium text-lg">{customerInfo.name}</p>
            <p className="text-sm">Phone: {customerInfo.phone}</p>
            <p className="text-sm">Email: {customerInfo.email}</p>
            <p className="text-sm">Membership: {bill.custMemship}</p>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-2">Served By</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium">{agentInfo.name}</p>
            <p className="text-sm">Staff ID: {agentInfo.staffId}</p>
          </div>
        </div>
      </div>

      <div className="mb-10 overflow-x-auto">
        <h3 className="text-lg font-semibold mb-4">Services & Items</h3>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Item
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
                Qty
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">
                Rate
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">
                Disc
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">
                Tax
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">
                Amount
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {billItems
              .filter((item) => item.itemName && item.amount > 0)
              .map((item) => (
                <tr key={item.biId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {item.itemName}
                    {item.staffSplit.length > 0 && (
                      <span className="text-xs text-gray-500 block mt-1">
                        Staff:{" "}
                        {item.staffSplit.map((s) => s.staffName).join(", ")}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                    {item.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                    ₹{item.unitPrice.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                    {item.discIsPercent
                      ? `${item.discValue}%`
                      : `₹${item.discValue}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                    {item.taxPct}% (₹{item.taxAmount.toFixed(2)})
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium">
                    ₹{item.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
          </tbody>
          <tfoot className="bg-gray-50 font-semibold">
            <tr>
              <td colSpan={5} className="px-6 py-3 text-right">
                Subtotal
              </td>
              <td className="px-6 py-3 text-right">
                ₹{bill.itemCost.toFixed(2)}
              </td>
            </tr>
            <tr>
              <td colSpan={5} className="px-6 py-3 text-right">
                Discounts
              </td>
              <td className="px-6 py-3 text-right text-red-600">
                -₹
                {(
                  bill.itemDiscount +
                  bill.otherDiscount +
                  bill.couponDiscount
                ).toFixed(2)}
              </td>
            </tr>
            <tr>
              <td colSpan={5} className="px-6 py-3 text-right">
                Tax
              </td>
              <td className="px-6 py-3 text-right">
                ₹{bill.taxAmount.toFixed(2)}
              </td>
            </tr>
            <tr className="font-bold text-lg">
              <td colSpan={5} className="px-6 py-3 text-right">
                Net Amount
              </td>
              <td className="px-6 py-3 text-right">
                ₹{bill.netAmount.toFixed(2)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        <div>
          <h3 className="text-lg font-semibold mb-4">Payment Summary</h3>
          <div className="bg-gray-50 p-6 rounded-lg space-y-3">
            <div className="flex justify-between">
              <span>Collected</span>
              <span className="font-medium">
                ₹{bill.collectedAmount.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Unpaid</span>
              <span className="font-medium text-red-600">
                ₹{bill.unpaidAmount.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Points Used</span>
              <span>
                {bill.pointsUsed} pts (₹{bill.currencyFromPoints})
              </span>
            </div>
            <div className="flex justify-between mt-8">
              <span>Points Earned</span>
              <span className="text-green-600">{bill.pointsEarned} pts</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4">Payment Details</h3>
          <div className="bg-gray-50 p-6 rounded-lg">
            {paymentInfo.paymentModes.map((pm, idx) => (
              <div key={idx} className="mb-4 last:mb-0">
                <p className="font-medium">
                  {pm.paymentMode === "CA" ? "Cash" : pm.paymentMode === "SC" ? "Store Credit" : pm.paymentMode} - ₹
                  {pm.amount.toFixed(2)}
                </p>
                <p className="text-sm text-gray-600">
                  Paid: {new Date(pm.paymentOn).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-16 mb-12 print:hidden">
        <h3 className="text-xl font-semibold mb-6 text-center">
          How was your experience?
        </h3>

        {hasReview ? (
          <div className="max-w-2xl mx-auto bg-gray-50 p-8 rounded-xl shadow-sm">
            <div className="flex justify-center mb-4">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className={`text-4xl ${
                    i < bill.rating ? "text-yellow-400" : "text-gray-300"
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
            <p className="text-center text-lg font-medium mb-3">
              Rated {bill.rating}/5
            </p>
            {bill.comments && (
              <p className="text-gray-700 text-center italic">{`"${bill.comments}"`}</p>
            )}
          </div>
        ) : (
          <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl border border-gray-200">
            <ReviewForm billId={bill.billId} hash={hash} />
          </div>
        )}
      </div>

      <div className="text-center text-sm text-gray-500 mt-12 print:mt-8">
        <p>Thank you for choosing {bizInfo.name}!</p>
        <p className="mt-1">
          Bill ID: {bill.billId} • Generated on{" "}
          {new Date().toLocaleDateString("en-IN")}
        </p>
      </div>

     
    </main>
  );
}
