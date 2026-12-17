import AppImages from "@/lib/config/AppImages";
import { MasterQStatus } from "@/enums";
import { LocationMatchPriority } from "@/enums/LocationMatchPriority";


export class BizCardModel {
  constructor(
    public bizId: number,
    public name: string,
    public slugName: string,
    public location: string,
    public landmark: string,
    public description: string,
    public status: string,
    public rating: number,
    public reviewCount: number,
    public phone: string,
    public searchId: string,
    public bizType: string,
    public bizTypeId: string,
    public qlogo: string,
    public shareUrl: string,
    public countryCode: string,
    public bizCat: string,
    public priceCat: string,
    public favourite: boolean,
    public favCount: number,
    public distance: number,
    public banners: string[],
    public profileImages: string[],
    public allowBooking: boolean | undefined,
    public textMatchScore: number,
    public locPriority: LocationMatchPriority,
    public area: string,
    public city: string,
    public pincode: string
    
  ) { }

  get logo(): string {
    return this.qlogo && this.qlogo.trim() !== "" ? this.qlogo : AppImages.noBizLogo;
  }
  

  get currency(): string { 
    return this.priceCat;
  }

  get isOpen(): boolean {
    return this.status === MasterQStatus.Open;
  }

  get isFeatured(): boolean {
    return true;
  }

  get isVerified(): boolean {
    return true;
  }

  static fromJson(json: any): BizCardModel {
    return new BizCardModel(
      json.bizId,
      json.name,
      json.slugName,
      json.location,
      json.landmark,
      json.description,
      json.status,
      json.rating,
      json.reviewCount,
      json.phone,
      json.searchId,
      json.bizType,
      json.bizTypeId,
      json.qlogo,
      json.shareUrl,
      json.countryCode,
      json.bizCat,
      json.priceCat,
      json.favourite,
      json.favCount,
      json.distance,
      json.banners,
      json.profileImages,
      json.allowBooking,
      json.textMatchScore,
      json.locPriority,
      json.area,
      json.city,
      json.pincode,
    );
  }

  toggleFavourite(): BizCardModel {
    return new BizCardModel(
      this.bizId,
      this.name,
      this.slugName,
      this.location,
      this.landmark,
      this.description,
      this.status,
      this.rating,
      this.reviewCount,
      this.phone,
      this.searchId,
      this.bizType,
      this.bizTypeId,
      this.qlogo,
      this.shareUrl,
      this.countryCode,
      this.bizCat,
      this.priceCat,
      !this.favourite,
      this.favCount,
      this.distance,
      this.banners,
      this.profileImages,
      this.allowBooking,
      this.textMatchScore,
      this.locPriority,
      this.area,
      this.city,
      this.pincode
    );
  }

  static fromJsonArray(jsonArray: any[]): BizCardModel[] {
    return jsonArray.map((json) => BizCardModel.fromJson(json));
  }
}
