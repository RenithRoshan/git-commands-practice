import { getBaseUrl } from "@/lib/utils/utils";
import {
  Phone,
  Calendar,
  User,
  Scissors,
} from "lucide-react";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/app/ui/components/bill/avatar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/ui/components/bill/card";
import { Badge } from "@/app/ui/components/bill/badge";
import { SubTotalCard } from "@/app/ui/components/bill/SubTotalCard";
import { ServiceBillItemCard } from "@/app/ui/components/bill/ServiceBillItemCard";
import { ReviewSection } from "@/app/ui/components/ReviewSection";
import { BillVm } from "@/types/BillVm";

async function fetchBill(hash: string): Promise<BillVm | null> {
  try {
    const baseUrl = getBaseUrl();
    const apiUrl = `${baseUrl}/api/bills/${hash}`;

    const res = await fetch(apiUrl, { cache: "no-store" });

    if (!res.ok) {
      console.warn(
        `Bill fetch failed with status ${res.status} for hash ${hash}`,
      );
      return null;
    }

    return await res.json();
  } catch (error) {
    console.error("Bill fetch error:", error);
    return null;
  }
}

export default async function BillDetailPage({
  params,
}: {
  params: Promise<{ hash: string }>;
}) {
  const { hash } = await params;
  const bill = await fetchBill(hash);

  if (!bill) {
    notFound();
  }

  const billDate = new Date(bill.billDate);
  const formattedDate = format(billDate, "dd MMM yyyy • hh:mm a");

  return (
    <div className="min-h-screen bg-slate-50/40 pb-12 mt-20">
      <div className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-lg font-semibold">Bill #{bill.billNo}</h1>
              <p className="text-sm text-muted-foreground">{formattedDate}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {bill.flags.isCancelled && (
              <Badge
                variant="outline"
                className="bg-red-50 text-red-700 border-red-200"
              >
                CANCELLED
              </Badge>
            )}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 pt-6">
        <div className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-4 space-y-6">
            {/* Business Card */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  {bill.bizInfo.logo && (
                    <Avatar className="h-12 w-12">
                      <AvatarImage
                        src={bill.bizInfo.logo}
                        alt={bill.bizInfo.name}
                      />
                      <AvatarFallback>
                        {bill.bizInfo.name.slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div>
                    <CardTitle className="text-xl">
                      {bill.bizInfo.name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {bill.bizInfo.addr_street1} • {bill.bizInfo.addr_area}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{bill.bizInfo.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{formattedDate}</span>
                </div>
              </CardContent>
            </Card>

            {/* Customer Card */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Customer
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <Avatar>
                    {bill.customerInfo.avatar && (
                      <AvatarImage src={bill.customerInfo.avatar} />
                    )}
                    <AvatarFallback>{bill.customerInfo.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{bill.customerInfo.name}</p>
                    <p className="text-muted-foreground">
                      {bill.customerInfo.phone}
                    </p>
                  </div>
                </div>

                {bill.customerInfo.email && (
                  <div className="text-muted-foreground">
                    {bill.customerInfo.email}
                  </div>
                )}

                <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">Points</p>
                    <p className="font-medium">
                      {bill.customerInfo.balancePoints}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Pending</p>
                    <p className="font-medium text-amber-700">
                      {bill.formattedAmounts.pendingBalance}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stylist / Counter */}
            {(bill.agentInfo || bill.counterInfo) && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Scissors className="h-5 w-5" />
                    Service By
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  {bill.agentInfo && (
                    <div>
                      Stylist:{" "}
                      <span className="font-medium">{bill.agentInfo.name}</span>
                    </div>
                  )}
                  {bill.counterInfo?.counterName && (
                    <div>
                      Counter:{" "}
                      <span className="font-medium">
                        {bill.counterInfo.counterName}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="md:col-span-8 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Bill Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <div className="grid grid-cols-12 bg-muted/50 px-4 py-2.5 text-sm font-medium">
                    <div className="col-span-6">Description</div>
                    <div className="col-span-6 text-right">Total</div>
                  </div>

                  {bill.billItems.map((item, idx) => (
                    <ServiceBillItemCard
                      key={idx}
                      data={item}
                      isBillPaid={bill.flags.isPaid}
                    />
                  ))}
                </div>

                <SubTotalCard
                  bill={bill}
                  isPaidOrCancelledBill={bill.flags.isPaid || bill.flags.isCancelled}
                  isReadOnly={true}
                  isHistoryBill={false}
                  isSuite={false}
                />
              </CardContent>
            </Card>

           
          </div>
        </div>
      </main>
    </div>
  );
}