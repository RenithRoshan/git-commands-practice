"use client"

import { BizInfo } from "@/types/BizInfo";
import ServicesClient from "./ServicesClient";


export default function Services({
  id,
  bizData,
}: {
  id: string;
  bizData: BizInfo;
}) {
  return <ServicesClient bizData={bizData} id={id} />;
}
