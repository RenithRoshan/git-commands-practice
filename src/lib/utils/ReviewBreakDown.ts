import { ReviewBD } from "@/types/bill";
import { ReviewBreakDown } from "@/types/BillDataVM";
import { initial } from "lodash";

export type ReviewBreakdownValue = {
    key: ReviewBreakdownKey;
    label: string;
};

export type ReviewBreakdownKey =
    | "amb"
    | "qos"
    | "vfm"
    | "cln"
    | "cus"
    | "sts"
    | "que";

export const REVIEW_BREAKDOWN_MAP: Record<
    number,
    { key: ReviewBreakdownKey; label: string }
> = {
    1: { key: "amb", label: "Ambience" },
    2: { key: "qos", label: "Quality of Service" },
    4: { key: "vfm", label: "Value for Money" },
    8: { key: "cln", label: "Cleanliness" },
    16: { key: "cus", label: "Customer Service" },
    32: { key: "sts", label: "Staff Skills" },
    64: { key: "que", label: "Queuing Experience" },
};

export function getReviewBreakdown(
    intValue: number
): ReviewBreakdownValue[] {
    const result: ReviewBreakdownValue[] = [];

    for (const code of Object.keys(REVIEW_BREAKDOWN_MAP).map(Number)) {
        if ((intValue & code) === code) {
            result.push(REVIEW_BREAKDOWN_MAP[code]);
        }
    }

    return result;
}

export function getReviewBreakdownV1(
    intValue: number,
    initialRating?: number
): ReviewBreakDown[] {
    const result: ReviewBreakDown[] = [];

    for (const code of Object.keys(REVIEW_BREAKDOWN_MAP).map(Number)) {
        if ((intValue & code) === code) {
            const item = REVIEW_BREAKDOWN_MAP[code];

            result.push({
                code: item.key,
                label: item.label,
                rating: initialRating !== undefined ? initialRating : 0,
            });
        }
    }

    return result;
}

export function getReviewLabelByKey(
  key: ReviewBreakdownKey
): string | undefined {
  const entry = Object.values(REVIEW_BREAKDOWN_MAP).find(
    (item) => item.key === key
  );

  return entry?.label;
}

export function convertReviewBDToReviewValue(
  reviewBds: ReviewBD[],
  initialRating?: number
): ReviewBreakDown[] {
  return reviewBds
    .map((reviewBd) => {
      const itemLabel = getReviewLabelByKey(reviewBd.code as ReviewBreakdownKey)


      return {
        code: reviewBd.code,
        label: itemLabel,
        rating: reviewBd.rating ?? initialRating ?? 0,
      };
    })
    .filter((v): v is ReviewBreakDown => v !== null);
}