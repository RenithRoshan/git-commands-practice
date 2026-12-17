import { FilterBizProps } from "@/types/FilterBizProps";
import EventEmitter from "events";


export class FilterBizService extends EventEmitter {
  static filterBizProps: FilterBizProps = new FilterBizProps();
  static event: EventEmitter = new EventEmitter();

  static updateFilterBizInfoDistance(distance: number): FilterBizProps {
    this.filterBizProps.distance = distance;
    this.event.emit("itemUpdated", this.filterBizProps);
    return this.filterBizProps;
  }
  static updateFilterBizInfoPriceCategory(priceCategory: string): FilterBizProps {
    this.filterBizProps.priceCategory = priceCategory;
    this.event.emit("itemUpdated", this.filterBizProps);
    return this.filterBizProps;
  }

  static updateFilterBizInfoRating(rating: number): FilterBizProps {
    this.filterBizProps.rating = rating;
    this.event.emit("itemUpdated", this.filterBizProps);
    return this.filterBizProps;
  }

  static updateFilterBizInfoCategory(bizType: string): FilterBizProps {
    this.filterBizProps.bizType = bizType;  
    this.event.emit("itemUpdated", this.filterBizProps);  
    return this.filterBizProps;
  }

  static updateFilterBizInfoService(serviceTypes: string[]): FilterBizProps {
    this.filterBizProps.serviceType = serviceTypes;  
    this.event.emit("itemUpdated", this.filterBizProps);  
    return this.filterBizProps;
  }

  static getFilterBizProps(){
    return this.filterBizProps;
  }
}
