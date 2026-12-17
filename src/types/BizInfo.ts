import { Gender } from "@/enums";
import { BizMediaProps } from "./BizMediaProps";



export interface BizInfo {
  [x: string]: any;
  _id: string,
  bizId: number;
  bizHash?:string;
  name: string;
  description: string;
  slugName: string;
  slug: string;
  image: string;
  landmark: string;
  location: string;
  metaDescription: string;
  keywords: string[];
  canonicalUrl: string;
  ogSiteName: string;
  ogUrl: string;
  phone: string;
  ogType: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogImageAlt: string;
  twitterCard: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterImageAlt: string;
  socialMediaLinks: SocialMediaLinks;
  business: Business;
  offers: OfferProps[];
  comboOffers: ComboOfferProps[];
  itemGroups: ServiceGroupProps[];
  banner: {
    images: BizMediaProps[];
    reels: BizMediaProps[];
  };
  gallery: {
    images: BizMediaProps[];
    reels: BizMediaProps[];
  };
  reviews: ReviewProps[];
  agents: AgentProps[];
  qna: QnaProps[];
  colors: any;
  branches: BranchProps[];
  seoSchema: SEOSchema;
  searchId: number;
  rating: number;
  amenities: Amenities[];
  ownerInfo:OwnerInfo;
  openingHours: OpeningHoursProps[];
  liked: boolean;
  features?: Features | null;
  allowBooking?: boolean;
  analytics?: BizAnalytics;
  showGroupsOnly?: boolean;
}
 interface BizAnalytics {
  favCount: number;
}

interface Features {
  booking: boolean;
  branches: boolean;
  offers: boolean;
  amenities: boolean;
  items: boolean;
  gallery: boolean;
  reels: boolean;
  reviews: boolean;
  faqs: boolean;
  staffs: boolean;
  tags: boolean;
  manageAdmin: boolean;
  requiresPayment?: boolean;
}

interface OwnerInfo {
  title: string;
  gender: Gender
  name: string;
  avatar: string;
  phone: string;
  email: string;
  appUser: string;
}

export interface OpeningHoursProps {
  day: string;
  startTime: string;
  endTime: string;
}

export interface SocialMediaLinks {
  webUrl: string;
  fbUrl: string;
  twUrl: string;
  lnUrl: string;
  instaUrl: string;
  ytUrl: string;
}

export interface Business {
  bizType: string;
  bizTypeId: string;
  
  legalName: string;
  description: string;
  streetAddress: string;
  addressLocality: string;
  postalCode: string;
  city: string;
  state: string;
  addressCountry: string;
  lastOpen: string;
  telephone: string;
  email: string;
  url: string;
  image: string;
  alt: string;
  numberOfCustomers: number;
  numberOfServices: number;
  totalTimeServed: number;
  aggregateRating: number;
  ratingValue: number;
  bestRating: number;
  ratingCount: number;
  reviewCount: number;
  oneCount: number;
  twoCount: number;
  threeCount: number;
  fourCount: number;
  fiveCount: number;
  ambCount: number;
  ambRating: number;
  stsCount: number;
  stsRating: number;
  qosCount: number;
  qosRating: number;
  clnCount: number;
  clnRating: number;
  punCount: number;
  punRating: number;
  queCount: number;
  queRating: number;
  flnCount: number;
  flnRating: number;
  cusCount: number;
  cusRating: number;
  vfmCount: number;
  vfmRating: number;
  jobType: string;
  itemType: string;
  agentType: string;
  custType: string;
  qtickSeoTags: string[];
  bizSearchTags: string[];
  specialityTags: string[];
  profile: Profile;
  openTime: string;
  closeTime: string;
  priceCat: string;
  priceCurrency: string;
  reviewCategories: string[];
  branchName: string;
  status: string;
  workDays: string;
  loyalty: any;
}

export interface Profile {
  colorScheme: ColorScheme;
  priceVisibility: string;
  allowBooking: boolean;
  allowItemSelection: boolean;
  showRating: boolean;
  showStylist: boolean;
  showReview: boolean;
}

export interface ColorScheme {
  primary: string;
  primaryColor?: string; //
  onPrimary: string;
  luminanceText?: string;
  primaryLight?: string;
  primaryBg?: string;
  primaryBgLight?: string;
  primaryBgVeryLight?: string;
  primaryBgLightest?: string;
  onPrimaryBg: string;
  background?: string;
  onBackground?: string; //
  cardBg?: string;
  onCard?: string;
  primaryMidTone?:string;
  onPrimaryMidTone?:string;
  bizFontColor?: string;
}

// export interface ColorScheme {
//   primary: string;
//   onPrimary: string;
//   primaryLight:string;
//   primarySelected:string;
//   primaryBg?: string;
//   primaryBgLight?: string;
//   primaryBgVeryLight?: string;
//   primaryBgLightest?: string;
// }

// interface BizColorScheme {
//   primaryColor: string;
//   primaryBorderColor: string;
//   primaryBackgroundColor: string;
//   onPrimaryColor: string;
//   backgroundColor: string;
//   onBackgroundColor: string;
//   primaryHighlightColor: string;
//   backgroundHighlightColor: string;
//   actionControlColor: string;
//   primaryBg: string;
//   primarySelectedBg: string;
//   primaryLight: string;
//   primaryBgVeryLight: string;
// }

export interface OfferProps {
  offerCode: string;
  header: string;
  image: string;
  alt: string;
  startDate: string;
  endDate: string;
  updatedOn: string;
  pubStatus: string;
  details: string;
  detailFormat: string;
  buttonHeader: string;
  canBook: boolean;
  canEnquire: boolean;
  itemId: number;
  regularPrice: number;
  id: number;
  bizName: string;
  slug: string;
  branch: string;
  area: string;
  category: string;
  categoryId: number;
  status: string;
  offerPrice?: number;
  favCount?: number;
  favourite: boolean;
  campUrl: string;
  duration: number;
  hasImages: boolean;
  hasRating: boolean;
  rating: number;
  campId?: number;
}

export interface ComboOfferProps extends ServiceProps {
  regularPrice: number;
  priceCurrency: string;
  qCode: string;
  image: string;
  alt: string;
}

export interface ServiceGroupProps {
  name: string;
  description: string;
  priceRange: string;
  image: string;
  alt: string;
  items: ServiceProps[];
}

export interface ServiceProps {
  id: number;
  name: string;
  description: string;
  price: number;
  timeRequired: number;
  image: string;
  alt: string;
  qCode: string;
  duration: number;
}

export interface ReviewProps {
  reviewNo: number;
  name: string;
  avatar: string;
  thumbnail: string;
  ratingValue: number;
  reviewBody: string;
  reply: string;
  datePublished: string;
  reviewImgs: BizMediaProps[]; //ReviewImgProps
  items: string[];
}

export interface ProductProps {
  id: number;
  rate: number;
  offerPrice: number;
  name: string;
  image: string;
  qty: number;
}

// export interface ReviewImgProps {
//   url: string;
//   thumbnail: string;
//   alt: string;
//   tags: string[];
// }

export interface AgentProps {
  id: number;
  name: string;
  jobTitle: string;
  ratingValue: number;
  image: string;
  thumbnail: string;
  alt: string;
}

export interface QnaProps {
  id: number;
  question: string;
  answer: string;
}

export interface BranchProps {
  bizId: number;
  name: string;
  logo: string;
  location: string;
  landmark: string;
  slug: string;
  branchName: string;
  addr_street1?: string;
  addr_area: string;
  addr_city: string;
  addr_state?: string;
  addr_pinCode?: string;
  latitude: number;
  longitude: number;
  rating: number;
  reviewCount: number;
  distance?:number
}

export interface SEOSchema {
  type: string;
  id: string;
  name: string;
  description: string;
  url: string;
  telephone: string;
  address: Address;
  geo: Geo;
  images: string[];
  sameAs: string[];
  openingHours: OpeningHours;
  rating: Rating;
  reviews: SEOSchemaReview[];
}

export interface Address {
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
}

export interface Geo {
  latitude: number;
  longitude: number;
}

export interface OpeningHours {
  opens: string;
  closes: string;
  dayOfWeek: string[];
}

export interface Rating {
  ratingValue: number;
  ratingCount: number;
}

export interface SEOSchemaReview {
  author: string;
  datePublished: string;
  name: string;
  reviewBody: string;
  reviewRating: ReviewRating;
}

export interface ReviewRating {
  ratingValue: number;
}

export interface Amenities {
  code: string;
  name: string;
  info: string;
}

