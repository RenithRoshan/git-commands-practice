export type PriceVisbility = "H" | "S" | "M";

export const PriceVisbility = {
  HIDE: "H" as PriceVisbility,
  SHOW: "S" as PriceVisbility,
  MASK: "M" as PriceVisbility,

  isShow: (value?: string) => value === PriceVisbility.SHOW,
};
