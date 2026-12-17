import { OnBoardStatus } from "@/enums/OnBoardStatus";

export interface CityArea {
  _id?: any;
  name: string;
  city: string;
  namePhonetic: string;
  cityPhonetic: string;
  pinCode: string;
  state: string;
  location: {
    type: string;
    coordinates: number[];
  };
  image: string | null;
  onBoardStatus: OnBoardStatus;
  onBoardedOn: Date;
  src: string;
  bizCount: number;
  custCount: number;
  rowStatus: number;
  updatedBy: number;
  updatedOn: Date;
  createdBy: number;
  createdOn: Date;
}

export interface City {
  _id?: any;
  name: string;
  namePhonetic: string;
  state: string;
  location: {
    type: string;
    coordinates: number[];
  };
  image: string | null;
  bizCount: number;
  custCount: number;
  onBoardStatus: OnBoardStatus;
  onBoardedOn: Date;
  src: string;
  rowStatus: number;
  updatedBy: number;
  updatedOn: Date;
  createdBy: number;
  createdOn: Date;
}
