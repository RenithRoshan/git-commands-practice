import { BizCardModel } from "@/types/BizCardModel";
import { GridCard } from "./Grid/GridCard";
import { ListCard } from "./List/ListCard";
import { useState } from "react";

interface Props {
  result: BizCardModel;
  viewType: "list" | "grid";
  onToggleFavourite?: (slug: string, offerId?: number) => void;
}

export function BusinessCard({ result, viewType, onToggleFavourite }: Props) {
  return viewType === "list" ? (
    <ListCard result={result} onToggleFavourite={onToggleFavourite} />
  ) : (
    <GridCard result={result} onToggleFavourite={onToggleFavourite}/>
  );
}
