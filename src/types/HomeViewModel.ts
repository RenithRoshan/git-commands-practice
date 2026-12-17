import { BizCardModel } from "./BizCardModel";
import { Amenities, BizInfo } from "./BizInfo";

export interface HomeViewModel {
  _id: string;
  sectionVisibility: SectionVisibility;
  categories: Category[];
  cityBusinessSummary: CityBusinessSummary[];
  consumerBenefits: ConsumerBenefits;
  bizOwnerBenefits: BizOwnerBenefits;
  packages: Package[];
  testimonials: Testimonial[];
  eventsNews: EventsNew[];
  exploreOffers: ExploreOffer[];
  explorPopular: ExplorePopular[];
}

export interface BizOwnerBenefits {
  title: string;
  subtitle: string;
  benefits: Benefit[];
  ctaText: string;
  ctaLink: string;
}

export interface Benefit {
  icon: string;
  title: string;
  description: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  enable: boolean;
  bizCount: string;
  imageSrc: string;
}

export interface CityBusinessSummary {
  cityName: string;
  hotSpots: string[];
  imageSrc: string;
  listCount: string;
}

export interface ConsumerBenefits {
  title: string;
  subtitle: string;
  benefits: Benefit[];
  videoUrl: string;
}

export interface EventsNew {
  title: string;
  date: string;
  description: string;
  image: string;
  link?: string;
}

export interface ExploreOffer {
  id: number;
  bizId: number;
  bizName: string;
  slug: string;
  offerImage: string;
  bizLogo: string;
  branch: string;
  area: string;
  category: string;
  categoryId: string;
  offerStatus: string;
  regularPrice: number;
  offerPrice?: number;
  favCount?: number;
  favourite: boolean;
  itemId: number;
  addressCountry: string;
  campId?: number;
  duration?: number;
  offerDescription?:string;
  canBook: boolean;
  canEnquire: boolean;
  city: string;
  pinCode: string;
}

export interface ExplorePopular {
  bizId: number;
  name: string;
  slugName: string;
  location: string;
  landmark: string;
  description: string;
  status: string;
  rating: number;
  reviewCount: number;
  phone: string;
  searchId: string;
  bizType: string;
  bizTypeId: string;
  qlogo: string;
  countryCode: string;
  bizCat: string;
  priceCat: string;
  favourite: boolean;
  distance: number;
  favCount: number;
  banners: string[];
}

export interface Package {
  name: string;
  price: number;
  currency: string;
  features: string[];
  ctaText: string;
  ctaLink: string;
  highlight?: boolean;
}

export interface SectionVisibility {
  heroSection: boolean;
  categoryGridSection: boolean;
  cityGridSection: boolean;
  popularListCitySection: boolean;
  exploreOffersSection: boolean;
  packagePlansSection: boolean;
  testimonialsSection: boolean;
  eventsNewsSection: boolean;
}

export interface Testimonial {
  name: string;
  role: string;
  rating: number;
  text: string;
  avatar: string;
}

export interface CategoriesItem {
  id: number;
  name: string;
  icon: string;
  enable: boolean;
  bizCount: string;
  imageSrc: string;
}



export interface CityBusinessSummaryItem {
  cityName: string;
  areaName: string | undefined;
  hotSpots: string[];
  listCount: string;
  imageSrc: string;
}

// export interface ExploreOfferItem {
//   id: number;
//   bizId: number;
//   bizName: string;
//   slug: string;
//   offerImage: string;
//   bizLogo: string;
//   branch: string;
//   area: string;
//   category: string;
//   categoryId: number;
//   offerStatus?: String;
//   regularPrice?: number;
//   offerPrice?: number;
//   favCount?: number;
//   favourite: boolean;
//   serviceId: number;
//   addressCountry: string;
// }

export interface ExploreOfferProps {
  offers: ExploreOffer[];
  location:string;
  isLoading:boolean;
  sectionTitle?: string;
  sectionSubTitle?: string;
}

export interface ExplorePopularProps {
  popularList: BizCardModel[];
  location: string;
  isLoading:boolean;
  sectionTitle?: string;
  sectionSubTitle?: string;
}

export interface AmenitiesSectionProps {
  id: string,
  bizData: BizInfo;
  sectionTitle?: string;
  sectionSubTitle?: string;
}

