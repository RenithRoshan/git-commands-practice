export type AppTestUser = "" | "A" | "B";

export const AppTestUserUtils = {
  NONE: "" as AppTestUser,
  ALPHA: "A" as AppTestUser,
  BETA: "B" as AppTestUser,

  isAlpha: (value?: AppTestUser | "") => value === AppTestUserUtils.ALPHA,
  isBeta: (value?: AppTestUser | "") => value === AppTestUserUtils.BETA,
  isNone: (value?: AppTestUser | "") => !value,

  isAlphaOrBeta: (value?: AppTestUser | null) =>
    value === AppTestUserUtils.ALPHA || value === AppTestUserUtils.BETA,
};
