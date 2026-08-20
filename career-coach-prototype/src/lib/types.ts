export type DecisionType = "new_offer" | "stay_or_leave" | "plateau";

export type Priority = "comp" | "growth" | "stability" | "learning" | "wlb" | "location";

export interface Profile {
  decisionType?: DecisionType;
  function?: string;
  yearsExp?: number;
  city?: string;
  currentCTC?: number;
  currentCompanyType?: "startup_early" | "startup_growth" | "midsize" | "enterprise" | "mnc";
  monthsToNextAppraisal?: number;
  noticePeriodMonths?: number;
  topPriority?: Priority;

  // new_offer specific
  newCTC?: number;
  newRole?: string;
  newCompanyType?: "startup_early" | "startup_growth" | "midsize" | "enterprise" | "mnc";
  newRoleIsLateral?: boolean; // vs promotion/scope-up
  reasonForLooking?: string;

  // plateau specific
  monthsSinceLastGrowth?: number;
  hasClearNextSkill?: boolean;
}

export interface ScoreBreakdown {
  label: string;
  score: number; // -2..2
  reasoning: string;
}

export interface Verdict {
  headline: string;
  confidence: "low" | "medium" | "high";
  breakdown: ScoreBreakdown[];
  risks: string[];
  nextSteps: string[];
}
