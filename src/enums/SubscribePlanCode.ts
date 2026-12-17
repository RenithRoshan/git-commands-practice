export enum PlanCode {
  SBV  = "SBV",
  SBVC = "SBVC",
  SPF  = "SPF",
  SPFC = "SPFC",
}

export enum PlanLabel {
  SBV  = "Starter Plan - Best Value",
  SBVC = "Starter Plan - Best Value Challenge",
  SPF  = "Starter Plan - Pocket Friendly",
  SPFC = "Starter Plan - Pocket Friendly Challenge",
}

// Helper to get label by code
export const getPlanLabel = (code: PlanCode): PlanLabel => PlanLabel[code];

