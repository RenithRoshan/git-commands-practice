export interface CityArea {
  area: string;
  pinCode: string;
}

export interface CityData {
  city: string;
  areas: CityArea[];
}

export type CityList = CityData[];
