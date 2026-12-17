import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { OnBoardStatus } from "@/enums/OnBoardStatus";
import { LocationSource } from "@/enums/LocationSource";
import { getSessionServer } from "@/lib/auth/server-only";
import { City, CityArea } from "@/types/City";
import { metaphone } from "@/lib/utils/utils";

interface RequestBody {
  latitude: number;
  longitude: number;
  cityName: string;
  areaName: string;
  state: string;
  pinCode: string;
  src: string;
  suid?: number;
}

function createCity(
  cityName: string,
  state: string,
  lat: number,
  lng: number,
  suid: number,
  src: string
) {
  return {
    name: cityName,
    namePhonetic: metaphone(cityName),
    state,
    location: { type: "Point", coordinates: [lng, lat] },
    onBoardStatus: OnBoardStatus.ON_BOARD,
    onBoardedOn: new Date(),
    src: src || LocationSource.QTICK,
    image: "",
    bizCount: 0,
    custCount: 0,
    rowStatus: 10,
    updatedBy: suid,
    updatedOn: new Date(),
    createdOn: new Date(),
    createdBy: suid
  };
}

function createCityArea(
  cityName: string,
  areaName: string,
  pinCode: string,
  state: string,
  latitude: number,
  longitude: number,
  src: string,
  suid: number
) {
  return {
    name: areaName,
    city: cityName,
    namePhonetic: metaphone(areaName),
    cityPhonetic: metaphone(cityName),
    pinCode: pinCode,
    state: state,
    location: { type: "Point", coordinates: [longitude, latitude] },
    image: "",
    onBoardStatus: OnBoardStatus.ON_BOARD,
    onBoardedOn: new Date(),
    src: src || LocationSource.QTICK,
    bizCount: 0,
    custCount: 0,
    rowStatus: 10,
    createdOn: new Date(),
    createdBy: suid,
    updatedOn: new Date(),
    updatedBy: suid,
  };
}

export async function POST(req: Request) {
  let { latitude, longitude, cityName, areaName, state, pinCode, src, suid } =
    (await req.json()) as RequestBody;

  pinCode = pinCode?.toString() ?? "";

  if (!cityName)
    return NextResponse.json({ error: "CITY_NOT_FOUND" }, { status: 400 });

  if (!areaName || areaName.trim() === "")
    areaName = cityName

  const db = await getDb();
  const cities = db.collection<City>("city");
  const cityAreas = db.collection<CityArea>("city_area");

  const session = await getSessionServer();
  const updatedBy = session?.suid ?? suid ?? 0;

  const cityPhonetic = metaphone(cityName);
  const areaPhonetic = metaphone(areaName);

  let cityDoc = (await cities.findOne({ namePhonetic: cityPhonetic }));
  if (!cityDoc) {
    const insertResult = await cities.insertOne(
      createCity(cityName, state, latitude, longitude, updatedBy, src)
    );

    cityDoc = await cities.findOne({ _id: insertResult.insertedId });
  }

  let cityAreaQuery: any = {
    city: cityDoc?.name,
    namePhonetic: areaPhonetic,
  };

  if (pinCode) {
    cityAreaQuery.pinCode = pinCode;
  }

  let cityAreaDoc = await cityAreas.findOne(cityAreaQuery);
  if (!cityAreaDoc) {
    const insertResult = await cityAreas.insertOne(
      createCityArea(cityDoc!.name, areaName, pinCode, cityDoc!.state, latitude, longitude, src, updatedBy)
    );

    cityAreaDoc = await cityAreas.findOne({ _id: insertResult.insertedId });
  }

  return NextResponse.json({
    latitude: cityAreaDoc!.location.coordinates[1],
    longitude: cityAreaDoc!.location.coordinates[0],
    city: cityDoc!.name,
    area: cityAreaDoc!.name,
    pinCode,
    state: cityDoc!.state,
    bizCount: cityAreaDoc!.bizCount,
    src: cityAreaDoc!.src || LocationSource.QTICK,
  });
}
