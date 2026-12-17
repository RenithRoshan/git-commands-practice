export interface AdminDashboardDto {
  totalSubscriptions: number;
  activeSubscriptions: number;
  dueSubscriptions: number;
  cancelledSubscriptions: number;
  mrr: number;
  collectionSuccessRate: number;
  pendingCollections: number;
  pendingCollectionAmount: number;
  planBreakdown: PlanBreakdownDto[];
  renewalModeBreakdown: RenewalModeBreakdownDto[];
}

export interface PlanBreakdownDto {
  planCode: string;
  count: number;
  mrr: number;
}

export interface RenewalModeBreakdownDto {
  mode: string;
  count: number;
}

export interface AdminSubscriptionDto {
  countryCode?: string | null; // business's country, for regional time
  subscId: number;
  bizId: number;
  bizName: string;
  slugName: string;
  planCode: string;
  priceCode: string;
  price: number;
  payPeriod: string;
  renewalMode: string;
  status: string;
  subsStartDate: string | null;
  nextCollDate: string | null;
  lastCollStatus: string;
  lastCollDate: string | null;
  cancelledAt: string | null; // set once cancellation is requested
  retryCount: number;
  umrn: string;
}

export interface AdminSubscriptionPageDto {
  content: AdminSubscriptionDto[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface RevenueReportItemDto {
  period: string;
  billed: number;
  collected: number;
  failed: number;
  billCount: number;
}

export interface RevenueReportDto {
  totalRevenue: number;
  totalBills: number;
  successfulCollections: number;
  failedCollections: number;
  data: RevenueReportItemDto[];
}
