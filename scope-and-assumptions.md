# AI Career Coach — Scope & Assumptions

## Problem
Build an AI career counselor for Indian working professionals with 1-5 years of experience, to help them navigate career choices, decisions, and transitions.

## Decisive scope (what this prototype is)

Rather than a general-purpose "ask me anything about my career" chatbot, this prototype targets **one specific, high-stakes decision moment**: *evaluating a job offer / whether to leave a current job*. A secondary, lighter flow covers *feeling stuck or plateaued*.

**Why narrow instead of broad:**
- Generic career chatbots (ChatGPT, Gemini) already handle open-ended "give me career advice" reasonably well. A thin wrapper around that isn't differentiated.
- The 1-5yr India cohort's highest-frequency, highest-stakes, most-avoidable-mistake moment is the **job switch decision** — it's time-boxed (an offer has a deadline), emotionally loaded, and full of India-specific variables (notice periods, appraisal-cycle timing, family/location pressure, brand-name bias) that generic advice tools don't model.
- A narrow tool that is *structured and specific* beats a broad tool that is *generic and vague*. This is the same logic as a good product roadmap: nail one job-to-be-done before expanding.

**What the MVP does:**
1. Intake: conversational form capturing role, experience, current comp/company, (if applicable) new offer details, timing constraints (notice period, appraisal proximity), and the user's self-stated top priority.
2. Structured evaluation: a transparent, weighted scoring engine (not a black box) scores the decision across compensation jump, company stability, role scope change, and timing — each with a plain-language reason, so the user can see *why*, not just *what*.
3. Risk flags: explicit call-outs (e.g., "your notice period is long, get the hike in writing") that a generic chatbot tends to bury or omit.
4. Follow-up: free-text Q&A for negotiation scripts, risk deep-dives, comp benchmarking rules of thumb.
5. Secondary flow: "I feel stuck/plateaued" — diagnoses whether it's a real plateau (time-since-growth + clarity of next step) vs a direction problem.

**What is explicitly out of scope for this prototype:**
- Resume/CV review, interview prep, skill-course recommendations — adjacent but different jobs-to-be-done, deserve their own focused flows later.
- Long-term multi-year career planning ("what should my 10-year plan be") — too open-ended to do credibly without much more context and probably a different interaction model (ongoing coaching relationship, not a single session).
- Live LLM-generated free-text advice — see assumptions below.
- Any persistence, accounts, or data storage — this is a single-session, stateless prototype.
- Salary/comp benchmarking against real live data (e.g., scraping AmbitionBox/Levels.fyi) — the engine uses hardcoded rule-of-thumb thresholds (20-30% hike = typical switch premium for this band), not live market data.

## How this scales beyond the prototype (not built, but the design allows it)
- The deterministic scoring engine's output (structured breakdown + reasoning) is a natural *tool call result* for a real LLM layer — i.e., the next version would keep this engine as ground truth and use an LLM only for natural-language delivery and open-ended follow-up, not for the actual judgment. This avoids the failure mode where an LLM confidently gives generic or wrong financial/career advice.
- Additional decision flows (switch functions, return-to-work, freelance vs full-time) can be added as new question-flows + scoring functions without changing the core architecture.

## Assumptions (to revisit)
1. **User already has a concrete decision in hand** (an actual offer, or an actual felt plateau) — not exploratory "what career should I even pick" browsing. If usage data shows most users arrive without a concrete trigger, the intake needs a "help me figure out what decision I'm even facing" branch first.
2. **Self-reported inputs are taken at face value** — no verification of CTC figures, company stage, etc. Acceptable for a coaching tool, not for anything financial/contractual.
3. **India-specific heuristics (20-30% switch-hike norm, notice-period/appraisal-timing sensitivity) are approximations** based on commonly cited ranges (Naukri/AmbitionBox community discussion, general market commentary) — not validated against a proprietary salary dataset. Should be tightened with real data before any real-user launch.
4. **"1-5 years experience" is treated as a single band** with no sub-segmentation (1-2yr "early career" vs 4-5yr "approaching senior IC/first management decision" likely need different weighting — e.g., a 4-5yr person's "role scope" question matters more, a 1-2yr person's "learning" question matters more). Flagged for the next iteration once interview data confirms this split matters.
5. **No live LLM call in this prototype** — responses come from a deterministic rules engine + templated language, not a model. This was a deliberate choice for reviewability (a rules engine is auditable; the reasoning behind each score is inspectable and correctable) and to avoid API-key/cost setup for a reviewer just trying the demo. The architecture is designed so a real LLM can be layered on top later for open-ended conversation, with the engine remaining the source of truth for the actual judgment.
6. **Single session, no login, no data persistence** — a real product would need accounts to track a user's history of decisions and follow-up outcomes (did they take the job? how did it go?) to actually learn and improve advice over time.
7. **Target user has functional English fluency** and is comfortable with a chat-form UI — no vernacular language support in this version, despite it likely mattering for reach beyond metro/tech-hub professionals.

## How to run
```bash
cd career-coach-prototype
npm install
npm run dev
```
Open http://localhost:3000.
