import { getAppVersion } from "./utils";

export interface DeviceInfo {
  model: string;
  osName: string;
  osVersion: string;
  appVersion: string;
  appBuild: number;
  deviceType: string;
  deviceId: string;
  deviceToken: string;
}

export function getDeviceInfo(userAgent?: string): DeviceInfo {
  if (!userAgent && typeof navigator !== "undefined") {
    userAgent = navigator.userAgent;
  }

  userAgent = userAgent || "";

  const version = getAppVersion();

  const deviceInfo: DeviceInfo = {
    model: "Unknown Model",
    osName: "Unknown OS",
    osVersion: "0",
    appVersion: version,
    appBuild: 1,
    deviceType: "DW",
    deviceId: "biz-profile",
    deviceToken: "",
  };

  // -------- OS Detection --------
  if (/Android/i.test(userAgent)) {
    deviceInfo.osName = "Android";
    const match = userAgent.match(/Android (\d+(\.\d+)?)/);
    deviceInfo.osVersion = match ? match[1] : deviceInfo.osVersion;
    deviceInfo.deviceType = "MW";
  } else if (/iPhone|iPad|iPod/i.test(userAgent)) {
    deviceInfo.osName = "iOS";
    const match = userAgent.match(/OS (\d+(_\d+)?)/);
    deviceInfo.osVersion = match ? match[1].replace(/_/g, ".") : deviceInfo.osVersion;
    deviceInfo.deviceType = "MW";
  } else if (/Windows NT/i.test(userAgent)) {
    deviceInfo.osName = "Windows";
    const match = userAgent.match(/Windows NT (\d+\.\d+)/);
    deviceInfo.osVersion = match ? match[1] : deviceInfo.osVersion;
    deviceInfo.deviceType = "DW";
  } else if (/Mac OS X/i.test(userAgent)) {
    deviceInfo.osName = "Mac OS";
    const match = userAgent.match(/Mac OS X (\d+[_\d]+)/);
    deviceInfo.osVersion = match ? match[1].replace(/_/g, ".") : deviceInfo.osVersion;
    deviceInfo.deviceType = "DW";
  }

  // -------- Browser Detection --------
  if (/Chrome/i.test(userAgent)) {
    deviceInfo.model = "Chrome";
    const match = userAgent.match(/Chrome\/(\d+\.\d+\.\d+\.\d+)/);
    deviceInfo.deviceId = match ? match[1] : deviceInfo.osVersion;
  } else if (/Firefox/i.test(userAgent)) {
    deviceInfo.model = "Firefox";
    const match = userAgent.match(/Firefox\/(\d+\.\d+)/);
    deviceInfo.deviceId = match ? match[1] : deviceInfo.osVersion;
  } else if (/Safari/i.test(userAgent) && !/Chrome/i.test(userAgent)) {
    deviceInfo.model = "Safari";
    const match = userAgent.match(/Version\/(\d+\.\d+)/);
    deviceInfo.deviceId = match ? match[1] : deviceInfo.osVersion;
  } else if (/MSIE/i.test(userAgent) || /Trident/i.test(userAgent)) {
    deviceInfo.model = "Internet Explorer";
    const match = userAgent.match(/(?:MSIE |rv:)(\d+\.\d+)/);
    deviceInfo.deviceId = match ? match[1] : deviceInfo.osVersion;
  }

  return deviceInfo;
}
