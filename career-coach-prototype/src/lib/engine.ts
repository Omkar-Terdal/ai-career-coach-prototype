import { Profile, ScoreBreakdown, Verdict } from "./types";

const companyRiskRank: Record<string, number> = {
  startup_early: 1,
  startup_growth: 2,
  midsize: 3,
  enterprise: 4,
  mnc: 4,
};

function pct(a: number, b: number): number {
  if (!b) return 0;
  return ((a - b) / b) * 100;
}

export function evaluateNewOffer(p: Profile): Verdict {
  const breakdown: ScoreBreakdown[] = [];
  const risks: string[] = [];

  // 1. Comp jump
  if (p.currentCTC && p.newCTC) {
    const hike = pct(p.newCTC, p.currentCTC);
    let score = 0;
    let reasoning = "";
    if (hike >= 30) {
      score = 2;
      reasoning = `${hike.toFixed(0)}% hike is well above typical India switch-hikes (20-30% for 1-5yr band). Strong comp case.`;
    } else if (hike >= 15) {
      score = 1;
      reasoning = `${hike.toFixed(0)}% hike is reasonable but not exceptional for an external switch — most of the comp risk is being absorbed by you, not offset.`;
    } else if (hike >= 0) {
      score = -1;
      reasoning = `Only ${hike.toFixed(0)}% hike. Below typical switch-premium — comp alone doesn't justify the move+risk.`;
    } else {
      score = -2;
      reasoning = `This is a pay cut (${hike.toFixed(0)}%). Needs a very strong non-comp reason (role, brand, learning) to make sense.`;
    }
    breakdown.push({ label: "Compensation jump", score, reasoning });
  }

  // 2. Company risk / stability
  if (p.currentCompanyType && p.newCompanyType) {
    const curRisk = companyRiskRank[p.currentCompanyType] ?? 2;
    const newRisk = companyRiskRank[p.newCompanyType] ?? 2;
    const delta = newRisk - curRisk;
    let score = 0;
    let reasoning = "";
    if (delta > 0) {
      score = 1;
      reasoning = "Moving to a more stable/larger company reduces income-continuity risk.";
    } else if (delta < 0) {
      score = -1;
      reasoning = "Moving to an earlier-stage company raises funding/stability risk — factor in runway, not just the offer letter.";
      risks.push("New company is earlier-stage — ask about last funding round, runway, and founder/leadership churn before deciding.");
    } else {
      score = 0;
      reasoning = "Similar stability profile to your current company — risk is roughly a wash.";
    }
    breakdown.push({ label: "Company stability", score, reasoning });
  }

  // 3. Role scope
  if (p.newRoleIsLateral !== undefined) {
    if (p.newRoleIsLateral) {
      breakdown.push({
        label: "Role scope",
        score: -1,
        reasoning: "Lateral move (same level/scope elsewhere) — the switch has to be justified by comp or company brand, since it won't read as a promotion on your next resume.",
      });
    } else {
      breakdown.push({
        label: "Role scope",
        score: 2,
        reasoning: "This is a scope-up (title/ownership increase) — that's the single strongest long-term lever in your 1-5yr window, often worth more than comp.",
      });
    }
  }

  // 4. Timing — appraisal proximity + notice period
  if (p.monthsToNextAppraisal !== undefined) {
    if (p.monthsToNextAppraisal <= 2) {
      breakdown.push({
        label: "Appraisal timing",
        score: -1,
        reasoning: `Your appraisal is only ${p.monthsToNextAppraisal} month(s) away — you may be leaving a known raise/bonus on the table. Worth checking if you can hold the offer or negotiate a later joining date.`,
      });
      risks.push("Check if the new offer can wait past your appraisal cycle, or if your current bonus is at risk of forfeiture.");
    } else {
      breakdown.push({
        label: "Appraisal timing",
        score: 1,
        reasoning: "You're clear of your appraisal cycle — no near-term comp left on the table by leaving now.",
      });
    }
  }

  if (p.noticePeriodMonths !== undefined && p.noticePeriodMonths >= 2) {
    risks.push(`Your notice period (${p.noticePeriodMonths} months) is long — confirm the new employer will hold the offer/hike that long, and get it in writing.`);
  }

  const total = breakdown.reduce((s, b) => s + b.score, 0);
  let headline: string;
  let confidence: Verdict["confidence"];
  if (total >= 3) {
    headline = "Lean take it — the case is strong across comp, role, and risk.";
    confidence = "high";
  } else if (total >= 1) {
    headline = "Leans positive, but not a slam dunk — worth one more negotiation round before deciding.";
    confidence = "medium";
  } else if (total >= -1) {
    headline = "Genuinely close call — the numbers don't decide this for you, your priorities (see below) should.";
    confidence = "low";
  } else {
    headline = "Lean stay or keep looking — this specific offer doesn't clear the bar on comp/role/risk.";
    confidence = "medium";
  }

  const nextSteps: string[] = [];
  if (breakdown.some((b) => b.label === "Compensation jump" && b.score <= -1)) {
    nextSteps.push("Go back for one negotiation round citing market benchmarks (AmbitionBox/Levels.fyi-style data) before accepting or declining.");
  }
  if (risks.length) {
    nextSteps.push("Resolve the flagged risks below before signing — ask the new employer directly, don't assume.");
  }
  nextSteps.push("Write down your top priority (comp / growth / stability / learning / WLB) explicitly — when the score is close, that's the tiebreaker, not more analysis.");

  return { headline, confidence, breakdown, risks, nextSteps };
}

export function evaluatePlateau(p: Profile): Verdict {
  const breakdown: ScoreBreakdown[] = [];
  const risks: string[] = [];

  if (p.monthsSinceLastGrowth !== undefined) {
    if (p.monthsSinceLastGrowth >= 18) {
      breakdown.push({
        label: "Time since last growth",
        score: -2,
        reasoning: `${p.monthsSinceLastGrowth} months without a title/scope/skill change is a real plateau signal for the 1-5yr band, where growth is expected to be fast. Market will read a >18-24mo gap as stagnation.`,
      });
      risks.push("If this continues past 24 months, it becomes a resume-story problem, not just a personal-growth problem — start addressing it now.");
    } else if (p.monthsSinceLastGrowth >= 9) {
      breakdown.push({
        label: "Time since last growth",
        score: -1,
        reasoning: "Getting into plateau territory but not urgent yet — good window to course-correct before it becomes visible on your resume.",
      });
    } else {
      breakdown.push({
        label: "Time since last growth",
        score: 1,
        reasoning: "Still within a normal growth cadence — this may be more about direction than an actual plateau.",
      });
    }
  }

  if (p.hasClearNextSkill !== undefined) {
    breakdown.push({
      label: "Clarity of next step",
      score: p.hasClearNextSkill ? 1 : -2,
      reasoning: p.hasClearNextSkill
        ? "You already know what skill/scope you need next — this is an execution problem, not a discovery problem."
        : "The core issue is you don't know what 'next' looks like yet — invest in that clarity before jumping to a switch or a course.",
    });
  }

  const total = breakdown.reduce((s, b) => s + b.score, 0);
  let headline: string;
  let confidence: Verdict["confidence"];
  if (total <= -2) {
    headline = "This is a real plateau — treat it as urgent, not as something that resolves on its own.";
    confidence = "high";
  } else if (total <= 0) {
    headline = "Early-stage plateau signal — fixable internally in most cases before you need to switch.";
    confidence = "medium";
  } else {
    headline = "Not a plateau yet — likely a direction/visibility problem, not a growth-rate problem.";
    confidence = "medium";
  }

  const nextSteps = [
    "Have an explicit growth conversation with your manager within the next 2 weeks — plateaus that go unnamed rarely get fixed by themselves.",
    p.hasClearNextSkill
      ? "Since you know the target skill/scope, timebox 90 days to get visible ownership of it internally before considering an external switch."
      : "Spend 1-2 weeks talking to 3-4 people two levels ahead of you (internal or LinkedIn) to define what 'next' actually looks like — don't switch jobs to escape unclear direction.",
  ];

  return { headline, confidence, breakdown, risks, nextSteps };
}

export function evaluate(p: Profile): Verdict {
  if (p.decisionType === "plateau") return evaluatePlateau(p);
  return evaluateNewOffer(p);
}
