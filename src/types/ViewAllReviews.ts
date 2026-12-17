import { ReviewProps } from "./BizInfo";
import { PaginationProps } from "./PaginationProps";

export interface ViewAllReviewProps {
  data: ReviewProps[];
  pagination: PaginationProps;
}