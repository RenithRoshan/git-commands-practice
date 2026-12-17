import { ReviewProps, BizInfo, ServiceGroupProps } from "@/types/BizInfo";
import { cache } from "react";
import { getCurrentDateTime } from "@/lib/utils/helpers";
import ApiService from "@/lib/services/ApiService";
import AllServicesClient from "./AllServicesClient";

async function fetchData(slug: string): Promise<BizInfo> {
  console.log(
    `Services -${getCurrentDateTime()}- GET: /web/v2/queue/${slug} -> [slug] = ${slug}`
  );

  try {
    const bizData: BizInfo = await ApiService.getBizProfile(slug);
    return bizData;
  } catch (error) {
    console.error("Failed to fetch business profile data", error);
    throw new Error("Failed to fetch business data");
  }
}

const getData = cache(fetchData);


const BizProfileServices = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  try {
    const { slug } = await params;
    const bizData: BizInfo = await getData(slug);
    const services:ServiceGroupProps[]  = bizData.itemGroups;
    const title = "Services";

     return <AllServicesClient bizData={bizData} services={services}/>

  } catch (error) {
    return (
      <div className="text-center py-4">
        <p>Failed to load business Reviews. Please try again later.</p>
      </div>
    );
  }
};

export default BizProfileServices;
