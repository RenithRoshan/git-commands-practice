export enum BizOfferStatus {
  New = "NEW",
  Trending = "TRENDING",
  Closing_soon = "CLOSING SOON",
}

export const BizOfferStatusText: Record<BizOfferStatus, string> = {
  [BizOfferStatus.New]: "NEW",
  [BizOfferStatus.Trending]: "TRENDING",
  [BizOfferStatus.Closing_soon]: "ENDING SOON",
};

export const BizOfferStatusColor: Record<BizOfferStatus, string> = {
  [BizOfferStatus.New]: "bg-green-500 text-white",
  [BizOfferStatus.Trending]: "bg-primary text-white",
  [BizOfferStatus.Closing_soon]: "bg-red-500 text-white font-medium text-[11px]",
};

  export const getBizOfferStatusText = (status: string):string => {
    return BizOfferStatusText[status];
  };

  export const getBizOfferStatusColor = (status: string) => {
    return BizOfferStatusColor[status];
  };