import { BizCardModel } from "./BizCardModel";
import { PaginationProps } from "./PaginationProps";

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;

export class BizSearchModel {
  constructor(
    public data: BizCardModel[],
    public pagination: PaginationProps
  ) {}

  /* ---------- Helpers ---------- */

get isEmpty(): boolean {
  return !this.data || this.data.length === 0;
}

  get currentPage(): number {
    return this.pagination.page;
  }

  /* ---------- Mappers ---------- */

  static fromJson(json: any): BizSearchModel {
    const paginationJson = json.pagination ?? {};

    const page = paginationJson.page ?? DEFAULT_PAGE;
    const limit = paginationJson.limit ?? DEFAULT_PAGE_SIZE;
    const totalItems = paginationJson.totalItems ?? 0;
    const totalPages =
      paginationJson.totalPages ??
      Math.max(1, Math.ceil(totalItems / limit));

    return new BizSearchModel(
      BizCardModel.fromJsonArray(json.data ?? []),
      {
        page,
        limit,
        totalItems,
        totalPages,
        hasNext: paginationJson.hasNext ?? page < totalPages,
        hasPrev: paginationJson.hasPrev ?? page > 1,
      }
    );
  }

  static empty(): BizSearchModel {
    return new BizSearchModel([], {
      page: DEFAULT_PAGE,
      limit: DEFAULT_PAGE_SIZE,
      totalItems: 0,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
    });
  }
}
