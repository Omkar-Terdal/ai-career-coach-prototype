import { Profile } from "./types";

export interface Choice {
  label: string;
  value: string;
}

export interface Question {
  id: keyof Profile;
  prompt: string;
  kind: "text" | "number" | "choice" | "yesno";
  choices?: Choice[];
  placeholder?: string;
}

const companyChoices: Choice[] = [
  { label: "Early-stage startup (seed/Series A)", value: "startup_early" },
  { label: "Growth-stage startup (Series B+)", value: "startup_growth" },
  { label: "Mid-size company", value: "midsize" },
  { label: "Large enterprise / MNC", value: "enterprise" },
];

const priorityChoices: Choice[] = [
  { label: "Compensation", value: "comp" },
  { label: "Growth / scope", value: "growth" },
  { label: "Stability", value: "stability" },
  { label: "Learning", value: "learning" },
  { label: "Work-life balance", value: "wlb" },
  { label: "Location / flexibility", value: "location" },
];

const decisionTypeChoices: Choice[] = [
  { label: "I have a new offer in hand", value: "new_offer" },
  { label: "Considering leaving, no offer yet", value: "stay_or_leave" },
  { label: "I feel stuck / plateaued", value: "plateau" },
];

const offerFlow: Question[] = [
  { id: "function", prompt: "What's your function/role? (e.g. Backend Engineer, Product Manager, Sales)", kind: "text", placeholder: "e.g. Product Manager" },
  { id: "yearsExp", prompt: "How many years of total work experience do you have?", kind: "number", placeholder: "e.g. 3" },
  { id: "currentCTC", prompt: "What's your current CTC, in lakhs/year?", kind: "number", placeholder: "e.g. 14" },
  { id: "currentCompanyType", prompt: "What kind of company are you currently at?", kind: "choice", choices: companyChoices },
  { id: "newCTC", prompt: "What's the new offer's CTC, in lakhs/year?", kind: "number", placeholder: "e.g. 19" },
  { id: "newCompanyType", prompt: "What kind of company is the new offer from?", kind: "choice", choices: companyChoices },
  { id: "newRoleIsLateral", prompt: "Is the new role a step up in title/scope, or roughly a lateral move at the same level?", kind: "choice", choices: [{ label: "Step up (more scope/title)", value: "no" }, { label: "Lateral (same level elsewhere)", value: "yes" }] },
  { id: "monthsToNextAppraisal", prompt: "How many months until your next appraisal/bonus at your current company?", kind: "number", placeholder: "e.g. 4" },
  { id: "noticePeriodMonths", prompt: "What's your notice period, in months?", kind: "number", placeholder: "e.g. 2" },
  { id: "topPriority", prompt: "Last one — if you had to pick ONE thing that matters most right now, what is it?", kind: "choice", choices: priorityChoices },
];

const plateauFlow: Question[] = [
  { id: "function", prompt: "What's your function/role?", kind: "text", placeholder: "e.g. Data Analyst" },
  { id: "yearsExp", prompt: "How many years of total work experience do you have?", kind: "number", placeholder: "e.g. 3" },
  { id: "monthsSinceLastGrowth", prompt: "How many months since your last real title/scope/skill change?", kind: "number", placeholder: "e.g. 14" },
  { id: "hasClearNextSkill", prompt: "Do you already know what skill or scope you need next, or is that unclear too?", kind: "choice", choices: [{ label: "Yes, I know the target", value: "yes" }, { label: "No, that's unclear too", value: "no" }] },
  { id: "topPriority", prompt: "If you had to pick ONE thing that matters most right now, what is it?", kind: "choice", choices: priorityChoices },
];

export function getIntroQuestion(): Question {
  return { id: "decisionType", prompt: "What's on your mind — pick the closest match:", kind: "choice", choices: decisionTypeChoices };
}

export function getNextQuestion(profile: Profile): Question | null {
  if (!profile.decisionType) return getIntroQuestion();
  const flow = profile.decisionType === "plateau" ? plateauFlow : offerFlow;
  for (const q of flow) {
    if (profile[q.id] === undefined) return q;
  }
  return null;
}

export function applyAnswer(profile: Profile, question: Question, rawValue: string): Profile {
  const next: Profile = { ...profile };
  if (question.kind === "number") {
    (next as Record<string, unknown>)[question.id] = Number(rawValue);
  } else if (question.kind === "yesno" || question.id === "newRoleIsLateral" || question.id === "hasClearNextSkill") {
    (next as Record<string, unknown>)[question.id] = rawValue === "yes";
  } else {
    (next as Record<string, unknown>)[question.id] = rawValue;
  }
  return next;
}
