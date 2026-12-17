// import { ApptSlotsQueryDto, ApptSlotListResponse, BookingConfirmation } from "@/types/ApptSlotsDto";
// import { AvailableDay } from "@/types/AvailableDays";
// import { BizCardModel } from "@/types/BizCardModel";
// import { BizInfo } from "@/types/BizInfo";
// import { HomeViewModel } from "@/types/HomeViewModel";
// import { ProfileResponse } from "@/types/LoginRes";
// import AppLinks from "../config/AppLinks";

// const getAccessToken = async (): Promise<string | null> => {
//   if (typeof window !== "undefined") {
//     return null;
//   }

//   const { getAccessToken: serverGetToken } = await import("@/lib/auth/server");
//   return serverGetToken();
// };


// async function fetchWithAuth(
//   input: RequestInfo,
//   init?: RequestInit
// ): Promise<Response> {
//   let token = await getAccessToken();

//   const headers: HeadersInit = {
//     "Content-Type": "application/json",
//     ...init?.headers,
//     ...(token && { Authorization: `Bearer ${token}` }),
//   };

//   let response = await fetch(input, { ...init, headers });

//   if (response.status === 401 && token) {
//     const refreshResponse = await fetch("/api/auth/refresh", {
//       method: "POST",
//       credentials: "include",
//     });

//     if (refreshResponse.ok) {
//       const { access_token } = await refreshResponse.json();
//       const newHeaders = {
//         ...init?.headers,
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${access_token}`,
//       };
//       response = await fetch(input, { ...init, headers: newHeaders });
//     } else {
//       await fetch("/api/auth/logout", { method: "POST" });
//     }
//   }

//   return response;
// }

// function measureApiPerformance<T>(name: string, fn: () => Promise<T>): Promise<T> {
//   if (process.env.NODE_ENV === "development") {
//     console.time(name);
//   }
//   return fn().finally(() => {
//     if (process.env.NODE_ENV === "development") {
//       console.timeEnd(name);
//     }
//   });
// }

// class ApiUtil {
//   static secret = process.env.NEXT_PUBLIC_SECRET;

//   static async updateBizProfileClickCount(
//     bizId: number,
//     actions: string[] = []
//   ): Promise<boolean> {
//     return measureApiPerformance("Update Biz Profile Click Count", async () => {
//       const url = `${AppLinks.baseApiUrl}/web/v2/profile-analytics`;
//       const result = actions.map((a) => ({ key: a, value: "1" }));

//       const response = await fetchWithAuth(url, {
//         method: "POST",
//         body: JSON.stringify({
//           bizId,
//           searchId: "", // your logic
//           periodId: new Date().toISOString().slice(0, 10).replace(/-/g, ""),
//           actions: result,
//         }),
//       });

//       return response.ok;
//     });
//   }

//   static async getBizSearchResult(
//     searchTerm: string,
//     location: string
//   ): Promise<BizCardModel[]> {
//     return measureApiPerformance("Biz Search Result API", async () => {
//       const response = await fetchWithAuth(`${AppLinks.baseApiUrl}/web/v2/biz/search`, {
//         method: "POST",
//         body: JSON.stringify({ name: searchTerm, city: location, area: "" }),
//       });

//       const data = await response.json();
//       return data.map((item: any) => BizCardModel.fromJson(item));
//     });
//   }

//   static async getBizProfile(slug: string): Promise<BizInfo> {
//     return measureApiPerformance("Get Business Profile API", async () => {
//       const url = `${AppLinks.baseApiUrl}/web/v2/queue/${slug}`;
//       const response = await fetchWithAuth(url, { method: "GET" });

//       if (!response.ok) throw new Error("Failed to fetch business");

//       return response.json();
//     });
//   }

//   static async getMiniUserProfile(): Promise<ProfileResponse> {
//     return measureApiPerformance("Get Mini User Profile", async () => {
//       const response = await fetchWithAuth(`${AppLinks.baseApiUrl}/api/user/profile/mini`, {
//         method: "GET",
//       });

//       if (!response.ok) throw new Error("Unauthorized");
//       return response.json();
//     });
//   }

//   static async getAvailableSlots(
//     request: ApptSlotsQueryDto,
//     countryCode: string
//   ): Promise<ApptSlotListResponse> {
//     const response = await fetchWithAuth(`/api/biz/${request.bizId}/booking/available-slots`, {
//       method: "POST",
//       body: JSON.stringify(request),
//     });

//     if (!response.ok) throw new Error("Failed to fetch slots");
//     return response.json();
//   }

//   static async getAvailableDays(bizId: number): Promise<AvailableDay[]> {
//     const response = await fetchWithAuth(`/api/biz/${bizId}/booking/available-days`);
//     if (!response.ok) throw new Error("Failed to fetch days");
//     return response.json();
//   }

//   static async confirmBooking(query: ApptSlotsQueryDto): Promise<BookingConfirmation> {
//     const response = await fetchWithAuth(`/api/biz/${query.bizId}/booking`, {
//       method: "POST",
//       body: JSON.stringify(query),
//     });

//     if (!response.ok) {
//       const err = await response.json().catch(() => ({}));
//       throw new Error(err.error || "Booking failed");
//     }
//     return response.json();
//   }

//   static async getHomeData(): Promise<HomeViewModel> {
//     const response = await fetch("/api/home", { cache: "no-store" });
//     if (!response.ok) throw new Error("Failed to load home");
//     return response.json();
//   }

//   static async updateFavourites(slug: string, offerId: number = 0): Promise<boolean> {
//     const response = await fetchWithAuth(`/api/favourite?slug=${slug}&offerId=${offerId}`, {
//       method: "POST",
//     });
//     return response.ok;
//   }

//   static async removeFavourites(slug: string, offerId: number = 0): Promise<boolean> {
//     const response = await fetchWithAuth(`/api/favourite?slug=${slug}&offerId=${offerId}`, {
//       method: "DELETE",
//     });
//     return response.ok;
//   }
// }

// export default ApiUtil;



















// // import AppLinks from "@/lib/config/AppLinks";
// // import type { BizInfo, ServiceGroupProps, ServiceProps } from "@/types/BizInfo";

// // import { notFound } from "next/navigation";
// // import {
// //   ApiErrorResponse,
// //   LoginRes,
// //   OtpResponse,
// //   ProfileResponse,
// // } from "@/types/LoginRes";
// // import { getSession, signOut } from "next-auth/react";
// // import toast from "react-hot-toast";
// // import {
// //   ExploreOffer,
// //   ExplorePopular,
// //   HomeViewModel,
// // } from "@/types/HomeViewModel";
// // import { BizCardModel } from "@/types/BizCardModel";
// // import {
// //   convertToKeyValueArray,
// //   formatDateToYYMMDD,
// //   reduceOpacity,
// //   getTimezoneOffset,
// //   addMinutesToISOString,
// // } from "../utils/helpers";
// // import { getDeviceInfo } from "../utils/userDeviceInfo";
// // import { convertToLocalTime, getBaseUrl, getSearchId } from "../utils/utils";
// // import { measureApiPerformance } from "../utils/measureApiPerformance";
// // import { BookingConfirmation, ApptSlot, ApptSlotListResponse, ApptSlotsQueryDto } from "@/types/ApptSlotsDto";
// // import { AvailableDay } from "@/types/AvailableDays";


// // export async function handleResponse<T>(response: Response): Promise<T> {
// //   if (response.status === 404) {
// //     notFound();
// //   }

// //   const contentType = response.headers.get("Content-Type") || "";
// //   const isJson = contentType.includes("application/json");
// //   const data = isJson ? await response.json() : await response.text();

// //   if (!response.ok) {
// //     switch (response.status) {
// //       case 401:
// //         signOut({
// //           redirect: false,
// //         });
// //       //throw new Error('Unauthorized: Please check your credentials.');
// //       case 500:
// //         throw new Error("Internal Server Error: Please try again later.");
// //       default:
// //         if ((data as ApiErrorResponse) != null) {
// //           return data as T;
// //         } else {
// //           alert("Fetch failed with status: " + response?.status);

// //           throw new Error("Fetch failed with status: " + response?.status);
// //         }
// //     }
// //   }

// //   return data as T;
// // }

// // class ApiUtil {
// //   static secret = process.env.NEXT_PUBLIC_SECRET;
// //   //NEXT_PUBLIC_SECRET
// //   static async checkTokenExpiry() {
// //     const session = await getSession();

// //     if (!session) {
// //       console.log("No active session found");
// //       return null;
// //     }

// //     const localExpiryTime = convertToLocalTime(session!.expires);
// //     const currentTime = new Date();

// //     if (currentTime < localExpiryTime) {
// //       console.log("Token is still valid, no refresh needed");

// //       if (process.env.NODE_ENV === "development") {
// //         console.log("Access Token (local run):", session.accessToken);
// //       }

// //       return session;
// //     }

// //     try {
// //       console.log("Session detail", session);
// //       const refreshTokenRes = await this.refreshAuthToken(
// //         session.user.refresh_token
// //       );

// //       session.accessToken = refreshTokenRes.access_token;
// //       session.expires = refreshTokenRes.expires_in!;

// //       console.log("Token refreshed successfully", session);

// //       if (process.env.NODE_ENV === "development") {
// //         console.log("Refreshed Access Token (local run):", session.accessToken);
// //       }

// //       return session;
// //     } catch (error) {
// //       console.error("Error refreshing token:", error);
// //       signOut({ redirect: false });
// //       toast.error("Your session has closed. Please sign in again to continue.");
// //       throw error;
// //     }
// //   }

// //   static async login(userNumber: string, agree: number): Promise<Response> {
// //     const url = `${AppLinks.baseApiUrl}/auth/biz-profile/login`;
// //     console.log(`POST: -> login [url] = ${url}`);
// //     const {
// //       model,
// //       osName,
// //       osVersion,
// //       appVersion,
// //       appBuild,
// //       deviceType,
// //       deviceId,
// //       deviceToken,
// //     } = getDeviceInfo();
// //     const requestBody = {
// //       phone: userNumber,
// //       countryCode: "IN",
// //       agreeTAndC: agree,
// //       device: {
// //         model: model,
// //         osName: osName,
// //         osVersion: osVersion,
// //         appVersion: appVersion,
// //         appBuild: appBuild,
// //         deviceType: deviceType,
// //         deviceId: deviceId,
// //         deviceToken: deviceToken,
// //       },
// //     };

// //     const response = await fetch(url, {
// //       method: "POST",
// //       next: {
// //         revalidate: 30,
// //       },
// //       headers: {
// //         "Content-Type": "application/json",
// //       },
// //       body: JSON.stringify(requestBody),
// //     });
// //     console.log(`response =====   ${response.ok}`);

// //     return response;
// //   }

// //   static async refreshAuthToken(refreshToken: number): Promise<LoginRes> {
// //     return measureApiPerformance("Refresh auth token API", async () => {
// //       const url = `${AppLinks.baseApiUrl}/auth/token/refresh?refreshToken=${refreshToken}&profileLogin=true`;
// //       const session = await getSession();

// //       const response = await fetch(url, {
// //         method: "POST",
// //         headers: {
// //           "Content-Type": "application/json",
// //           Authorization: `Bearer ${session?.accessToken}`,
// //         },
// //       });

// //       console.log(`Fetch Status: ${response.status}`);

// //       return await handleResponse<LoginRes>(response);
// //     });
// //   }

// //   static async otpValidate(otp: number): Promise<OtpResponse> {
// //     return measureApiPerformance("OTP Validate API", async () => {
// //       const url = `${AppLinks.baseApiUrl}/api/auth/biz-profile/otp/validate/${otp}`;

// //       const response = await fetch(url, {
// //         method: "POST",
// //         next: { revalidate: 30 },
// //         headers: {
// //           "Content-Type": "application/json",
// //         },
// //       });

// //       console.log(`Fetch Status: ${response.status}`);

// //       return handleResponse<OtpResponse>(response);
// //     });
// //   }

// //   static async otpResend(accessToken: string, phone: string): Promise<boolean> {
// //     const url = `${AppLinks.baseApiUrl}/auth/otp/resend`;

// //     const requestBody = {
// //       userId: phone,
// //       role: "US",
// //     };
// //     const response = await fetch(url, {
// //       method: "POST",
// //       next: { revalidate: 30 },
// //       headers: {
// //         "Content-Type": "application/json",
// //       },
// //       body: JSON.stringify(requestBody),
// //     });

// //     return handleResponse<boolean>(response);
// //   }

// //   static async updateBizProfileClickCount(
// //     bizId: number,
// //     actions: string[] = []
// //   ): Promise<boolean> {
// //     return measureApiPerformance(
// //       "Update Biz Profile Click Count API",
// //       async () => {
// //         const session = await this.checkTokenExpiry();

// //         const url = `${AppLinks.baseApiUrl}/web/v2/profile-analytics`;
// //         const result = convertToKeyValueArray(actions);
// //         console.log("result ", result);

// //         const requestBody = {
// //           bizId: bizId,
// //           searchId: getSearchId(),
// //           periodId: formatDateToYYMMDD(),
// //           actions: result,
// //         };
// //         console.log("Access Token ", session?.accessToken);

// //         console.log(`Api Request :`, requestBody);

// //         const response = await fetch(url, {
// //           method: "POST",
// //           headers:
// //             session?.accessToken != null
// //               ? {
// //                 Authorization: this.secret!,
// //                 Token: session?.accessToken,
// //                 "Content-Type": "application/json",
// //               }
// //               : {
// //                 Authorization: this.secret!,
// //                 "Content-Type": "application/json",
// //               },
// //           body: JSON.stringify(requestBody),
// //         });
// //         console.log("API Response:", response);

// //         return response.ok;
// //       }
// //     );
// //   }

// //   static async getBizSearchResult(
// //     searchTerm: string,
// //     location: string
// //   ): Promise<BizCardModel[]> {
// //     return measureApiPerformance("Biz Search Result API", async () => {
// //       const baseUrl = getBaseUrl();

// //       const response = await fetch(`${baseUrl}/api/biz/search`, {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({
// //           name: searchTerm,
// //           city: location,
// //           area: "",
// //         }),
// //       });

// //       const data = await handleResponse<BizCardModel[]>(response);

// //       return data.map((item) => BizCardModel.fromJson(item));


// //       //const url = `http://localhost:3000/api/biz-profile/search`;

// //       // const session = await this.checkTokenExpiry();

// //       // const url = `${AppLinks.baseApiUrl}/web/v2/biz/search`;
// //       // console.log("POST: -> Search [url] = ", url);
// //       // console.log("session ===> ", `Bearer ${session?.accessToken}`);

// //       // const response = await fetch(url, {
// //       //   method: "POST",
// //       //   cache: "no-store",
// //       //   headers:
// //       //     session?.accessToken != null
// //       //       ? {
// //       //           Authorization: this.secret!,
// //       //           Token: session?.accessToken,
// //       //           "Content-Type": "application/json",
// //       //         }
// //       //       : {
// //       //           Authorization: this.secret!,
// //       //           "Content-Type": "application/json",
// //       //         },
// //       //   body: JSON.stringify({
// //       //     name: searchTerm,
// //       //     city: location,
// //       //     area: "",
// //       //   }),
// //       // });

// //     });
// //   }

// //   static async updateFirstTimeUserProfile(
// //     suid: number,
// //     userNumber: string,
// //     name: string,
// //     email: string,
// //     dob: string,
// //     gender: string,
// //     agreeTAndC: number,
// //     token: string
// //   ): Promise<Response> {
// //     return measureApiPerformance(
// //       "Update First Time User Profile API",
// //       async () => {
// //         const url = `${AppLinks.baseApiUrl}/api/user/profile/basic?isFirstTimeUser=true`;
// //         console.log(`PUT: -> profile [url] = ${url}`);

// //         const requestBody = {
// //           phone: userNumber,
// //           suid: suid,
// //           userName: name,
// //           email: email,
// //           dob: dob.length > 0 ? dob : null,
// //           gender: gender.length > 0 ? gender : null,
// //           agreeTAndC: agreeTAndC,
// //         };

// //         const response = await fetch(url, {
// //           method: "PUT",
// //           headers: {
// //             Authorization: `Bearer ${token}`,
// //             "Content-Type": "application/json",
// //           },
// //           body: JSON.stringify(requestBody),
// //         });
// //         console.log(`response =====   ${response.ok}`);

// //         return response;
// //       }
// //     );
// //   }

// //   static async updateUserProfile(
// //     suid: number,
// //     userNumber: string,
// //     name: string,
// //     email: string,
// //     dob: string,
// //     birthDate: number,
// //     annivDate: number,
// //     gender: string,
// //     agreeTAndC: number
// //   ): Promise<Response> {
// //     return measureApiPerformance("Update User Profile API", async () => {
// //       const url = `${AppLinks.baseApiUrl}/api/user/profile/mini`;
// //       console.log(`POST: -> profile [url] = ${url}`);

// //       // Retrieve session
// //       const session = await this.checkTokenExpiry();

// //       if (!session || !session.accessToken) {
// //         console.error("No session found or access token is missing.");
// //         throw new Error("Your session expired and logged out. Please re login");
// //       }

// //       const requestBody = {
// //         phone: userNumber,
// //         suid,
// //         name: name,
// //         email,
// //         dob: null,
// //         birthDate: birthDate > 0 ? birthDate : 0,
// //         annivDate: annivDate > 0 ? annivDate : 0,
// //         gender: gender.length > 0 ? gender : null,
// //         agreeTAndC,
// //       };

// //       const response = await fetch(url, {
// //         method: "POST",
// //         headers: {
// //           Authorization: `Bearer ${session.accessToken}`,
// //           "Content-Type": "application/json",
// //         },
// //         body: JSON.stringify(requestBody),
// //       });

// //       console.log(`Response OK: ${response.ok}`);

// //       return response;
// //     });
// //   }

// //   static async getProfileData(token: string): Promise<Response> {
// //     const url = `${AppLinks.baseApiUrl}/api/user/profile?masterSync={true}&appCompatVersion={false}`;
// //     console.log("GET: -> Profile [url] = ", url);

// //     const response = await fetch(url, {
// //       method: "GET",
// //       cache: "no-store",
// //       headers: {
// //         Authorization: `Bearer ${token}`,
// //         "Content-Type": "application/json",
// //       },
// //     });

// //     return response;
// //   }

// //   static async getBizProfile(slug: string): Promise<BizInfo> {
// //     console.log('ApiUtils');
// //     return measureApiPerformance("Get Business Profile API", async () => {
// //       //const url = `http://localhost:3000/api/biz-profile/${slug}`;

// //       const session = await this.checkTokenExpiry();

// //       const url = `${AppLinks.baseApiUrl}/web/v2/queue/${slug}`;
// //       console.log(`GET: -> [url] = ${url}`);

// //       const response = await this.fetchWithRetry<BizInfo>(url, {
// //         method: "GET",
// //         next: { revalidate: 1800 }, //Seconds
// //         headers:
// //           session?.accessToken != null
// //             ? {
// //               Authorization: this.secret!,
// //               Token: session?.accessToken,
// //               "Content-Type": "application/json",
// //             }
// //             : {
// //               Authorization: this.secret!,
// //               "Content-Type": "application/json",
// //             },
// //       });

// //       if (!response) {
// //         throw Error(
// //           `Unable to fetch profile for the business ${slug}, \nLooks like the business is not onboarded or something went wrong. Sorry for the inconvenience caused.`
// //         );
// //       }

// //       const {
// //         business: {
// //           profile: { colorScheme },
// //         },
// //         serviceGroups,
// //         bizId,
// //       } = response;

// //       const serviceList = serviceGroups.reduce(
// //         (acc: ServiceProps[], group) => [...acc, ...group.services],
// //         []
// //       );

// //       if (response.comboOffers.length > 0) {
// //         const comboServiceGroup: ServiceGroupProps = {
// //           name: "Combos",
// //           services: response.comboOffers,
// //           description: "",
// //           priceRange: "",
// //           image: "",
// //           alt: "",
// //         };
// //         serviceGroups.unshift(comboServiceGroup);
// //       }

// //       // Create an "All" service group
// //       const allServiceGroup: ServiceGroupProps = {
// //         name: "All",
// //         services: serviceList,
// //         description: "",
// //         priceRange: "",
// //         image: "",
// //         alt: "",
// //       };

// //       serviceGroups.unshift(allServiceGroup);

// //       // Adjust color scheme opacity & set derived colors
// //       if (
// //         colorScheme.primaryHighlightColor == null ||
// //         colorScheme.primaryHighlightColor.length == 0
// //       )
// //         colorScheme.primaryHighlightColor =
// //           colorScheme.onBackGroundSubHeaderColor;

// //       colorScheme.primarySelected = reduceOpacity(
// //         colorScheme.primaryColor,
// //         0.5
// //       );
// //       colorScheme.primaryBg = reduceOpacity(
// //         colorScheme.primaryColor,
// //         0.2
// //       );

// //       // Update click count for the business profile visit
// //       // await this.updateBizProfileClickCount(bizId, [UserActionCode.VISIT]);

// //       return response;
// //     });
// //   }
// //   static async getMiniUserProfile(): Promise<ProfileResponse> {
// //     return measureApiPerformance("Get User Profile API", async () => {
// //       const url = `${AppLinks.baseApiUrl}/api/user/profile/mini`;
// //       const session = await this.checkTokenExpiry();
// //       if (!session || !session.accessToken) {
// //         console.error("No session found or access token is missing.");
// //         throw new Error("Unauthorized: Missing session or access token");
// //       }
// //       console.log(`GET: -> [url] = ${url}`);

// //       const response = await this.fetchWithRetry<ProfileResponse>(url, {
// //         method: "GET",
// //         next: { revalidate: 1800 }, //Seconds
// //         headers: {
// //           Authorization: `Bearer ${session?.accessToken!}`,
// //           "Content-Type": "application/json",
// //         },
// //       });

// //       if (!response) {
// //         throw Error("Failed to fetch business profile.");
// //       }

// //       return response;
// //     });
// //   }

// //   static async getAvailableSlots(
// //     request: ApptSlotsQueryDto,
// //     countryCode: string
// //   ): Promise<ApptSlotListResponse> {
// //     console.log("🟦 [BookingService] getAvailableSlots() called with:", request);

// //     try {
// //       const response = await fetch(`/api/biz/${request.bizId}/booking/available-slots`, {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify(request),
// //         cache: "no-store",
// //       });

// //       console.info("[BookingService] Response status:", response.status);

// //       if (!response.ok) {
// //         const errorData = await response.json().catch(() => ({}));
// //         console.error("[BookingService] Failed to fetch available slots:", errorData);
// //         throw new Error(errorData.error || "Failed to fetch available slots");
// //       }

// //       const slots: ApptSlotListResponse = await response.json();
// //       console.info("[BookingService] Available slots received:", slots);

// //       return slots;
// //     } catch (error) {
// //       console.error("[BookingService.getAvailableSlots()] Exception:", error);
// //       throw error;
// //     }
// //   }


// //   static async getAvailableDays(
// //     bizId: number
// //   ): Promise<AvailableDay[]> {
// //     console.log("🟦 [BookingService] getAvailableDays() called with:", bizId);

// //     try {
// //       const response = await fetch(`/api/biz/${bizId}/booking/available-days`, {
// //         method: "GET",
// //         headers: { "Content-Type": "application/json" },
// //         cache: "no-store",
// //       });

// //       console.info("[BookingService] Response status:", response.status);

// //       if (!response.ok) {
// //         const errorData = await response.json().catch(() => ({}));
// //         console.error("[BookingService] Failed to fetch available days:", errorData);
// //         throw new Error(errorData.error || "Failed to fetch available days");
// //       }

// //       const slots: AvailableDay[] = await response.json();
// //       console.info("[BookingService] Available days received:", slots);
// //       return slots;
// //     } catch (error) {
// //       console.error("[BookingService.getAvailablDays()] Exception:", error);
// //       throw error;
// //     }
// //   }

// //   static async confirmBooking(
// //     query: ApptSlotsQueryDto
// //   ): Promise<BookingConfirmation> {
// //     console.log("[BookingService] bookCustomerAppointment() called with:", query);

// //     try {
// //       const response = await fetch(`/api/biz/${query.bizId}/booking`, {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify(query),
// //         cache: "no-store",
// //       });

// //       if (!response.ok) {
// //         const errData = await response.json().catch(() => ({}));
// //         console.error("[BookingService] Backend error:", errData);
// //         throw new Error(errData.error || "Booking failed");
// //       }

// //       const appointment = (await response.json()) as BookingConfirmation;
// //       console.log("[BookingService] Booking success:", appointment);
// //       return appointment;
// //     } catch (error) {
// //       console.error("[BookingService] bookCustomerAppointment() error:", error);
// //       throw error;
// //     }
// //   }


// //   static async fetchWithRetry<T>(
// //     url: string,
// //     options: RequestInit,
// //     retries = 3
// //   ): Promise<T | undefined> {
// //     for (let i = 0; i < retries; i++) {
// //       try {
// //         const response = await fetch(url, options);
// //         return await handleResponse<T>(response);
// //       } catch (error) {
// //         console.warn(`Fetch failed. Retry ${i + 1}/${retries}`);
// //         if (i === retries - 1) throw error;
// //       }
// //     }
// //   }

// //   static async getHomeData(): Promise<HomeViewModel> {
// //     const response = await fetch("/api/home", { cache: "no-store" });

// //     console.log("Home Data API Response Status:", response.status);
// //     console.log("Home Data API Response OK:", response.ok);

// //     return response.ok
// //       ? ((await response.json()) as HomeViewModel)
// //       : Promise.reject(new Error("Failed to fetch home data"));
// //   }

// //   static async exploreOffersByCity(city: string): Promise<ExploreOffer[]> {
// //     const response = await fetch(`/api/home/offers?city=${city}`, {
// //       cache: "no-store",
// //     });

// //     return response.ok
// //       ? await handleResponse<ExploreOffer[]>(response)
// //       : Promise.reject(new Error("Failed to fetch offers"));
// //   }

// //   static async getExplorPopular(
// //     searchTerm: string,
// //     location: string,
// //     suid: number
// //   ): Promise<ExplorePopular[]> {
// //     const response = await fetch("/api/biz/search", {
// //       method: "POST",
// //       headers: { "Content-Type": "application/json" },
// //       body: JSON.stringify({
// //         name: searchTerm,
// //         city: location,
// //         area: "",
// //         suid: suid,
// //       }),
// //     });
// //     return response.ok
// //       ? await handleResponse<ExplorePopular[]>(response)
// //       : Promise.reject(new Error("Failed to fetch popular"));
// //   }

// //   static async updateFavourites(
// //     slug: string,
// //     offerId: number = 0
// //   ): Promise<Response> {
// //     // return measureApiPerformance("Mark favourites", async () => {
// //     //   const url = `${AppLinks.baseApiUrl}/web/v2/biz/${slug}/fav?offerId=${offerId}`;
// //     //   console.log(`POST: -> Favourite [url] = ${url}`);

// //     //   // Retrieve session
// //     //   const session = await this.checkTokenExpiry();
// //     //   const response = await fetch(url, {
// //     //     method: "POST",
// //     //     headers:
// //     //       session?.accessToken != null
// //     //         ? {
// //     //             Authorization: this.secret!,
// //     //             Token: session?.accessToken,
// //     //           }
// //     //         : {
// //     //             Authorization: this.secret!,
// //     //           },
// //     //   });

// //     //   console.log(`Response OK: ${response.ok}`);

// //     //   return response;
// //     // });

// //     const response = await fetch(`/api/favourite?slug=${slug}&offerId=${offerId}`, {
// //       method: "POST",
// //       cache: "no-store",
// //     });

// //     return response.ok
// //       ? await handleResponse<Response>(response)
// //       : Promise.reject(new Error("Failed to mark favourite"));
// //   }

// //   static async removeFavourites(
// //     slug: string,
// //     offerId: number = 0
// //   ): Promise<Response> {
// //     // return measureApiPerformance("Delete favourites", async () => {
// //     //   const url = `${AppLinks.baseApiUrl}/web/v2/biz/${slug}/fav?offerId=${offerId}`;
// //     //   console.log(`DELETE: -> Favourite [url] = ${url}`);

// //     //   // Retrieve session
// //     //   const session = await this.checkTokenExpiry();
// //     //   const response = await fetch(url, {
// //     //     method: "DELETE",
// //     //     headers:
// //     //       session?.accessToken != null
// //     //         ? {
// //     //             Authorization: this.secret!,
// //     //             Token: session?.accessToken,
// //     //           }
// //     //         : {
// //     //             Authorization: this.secret!,
// //     //           },
// //     //   });

// //     //   console.log(`Response OK: ${response.ok}`);

// //     //   return response;
// //     // });

// //     const response = await fetch(`/api/favourite?slug=${slug}&offerId=${offerId}`, {
// //       method: "DELETE",
// //       cache: "no-store",
// //     });

// //     return response.ok
// //       ? await handleResponse<Response>(response)
// //       : Promise.reject(new Error("Failed to remove favourite"));
// //   }
// // }

// // export default ApiUtil;
