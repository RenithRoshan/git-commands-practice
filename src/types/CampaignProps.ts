export interface CampaignProps {
    bizId: number;
    campId: number;
    custId: number;
    type: string;
    channel: string;
    campCode: string;
    couponCode?: string | null;
    roiId: string;
    offerId: number;
    offerInfo: CampOfferInfo;
}
export interface CampOfferInfo {
    itemId: number;
    header: string;
    image?: string;
    details: string;
    offerPrice: number;
    regularPrice: number;  
    duration?: number; 
}