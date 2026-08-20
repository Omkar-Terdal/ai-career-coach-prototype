import { Profile, Verdict } from "./types";

export function answerFollowup(text: string, profile: Profile, verdict: Verdict): string {
  const q = text.toLowerCase();

  if (/negotiat/.test(q)) {
    return "Negotiation script: go back with a specific number, not a vague ask. \"Based on [role] benchmarks for my experience band, I was expecting closer to X — is there room to move?\" Anchor to market data, not your own need. If it's your current company counter-offering, remember: counter-offers fix comp, they rarely fix the underlying reason you started looking.";
  }
  if (/notice period|resign|resignation/.test(q)) {
    return `With a ${profile.noticePeriodMonths ?? "long"}-month notice period, get the new offer's validity and any hike in writing before you resign — verbal assurances don't survive org changes on the other side.`;
  }
  if (/risk|funding|stability|layoff/.test(q)) {
    return verdict.risks.length
      ? `Specific risks flagged for your case: ${verdict.risks.join(" ")}`
      : "No major stability red flags surfaced from what you've shared — but always check the company's latest funding round and any recent layoff news before signing.";
  }
  if (/family|parents|relocat|location/.test(q)) {
    return "Family/location pressure is real but shouldn't be silently traded away — make it an explicit line item in your decision, not a background feeling. If it's not resolved, it'll resurface as regret regardless of what the offer looks like on paper.";
  }
  if (/confiden|sure|certain/.test(q)) {
    return `My confidence on this read is ${verdict.confidence}. That's based only on what you've told me — the biggest thing that would change it is anything about the new company's actual stability, which no chat can verify for you. Talk to 1-2 people who work there now.`;
  }
  if (/salary|comp|hike|pay/.test(q)) {
    return "Rule of thumb for external switches in the 1-5yr India band: 20-30% hike is typical, 30%+ is strong, under 15% usually means the switch is being justified by something other than comp (role, brand, learning) — make sure that other thing is real, not aspirational.";
  }

  return "I don't have a specific script for that yet in this prototype — in the full version this would route to a live model with your full profile as context. For now, try asking about negotiation, notice period, risk, or comp benchmarks.";
}
