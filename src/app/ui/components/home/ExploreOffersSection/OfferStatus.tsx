import { getBizOfferStatusColor, getBizOfferStatusText } from "@/enums/BizOfferStatus";


export function OfferStatus({ offerStatus }:{offerStatus:string}) {
const statusText = getBizOfferStatusText(offerStatus);
const bgColor = getBizOfferStatusColor(offerStatus);

  return (
    <span className={`status-badge ${bgColor}`}>
      {statusText?.toUpperCase()}
    </span>
  );
}
