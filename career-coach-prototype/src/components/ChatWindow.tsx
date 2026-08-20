"use client";

import { useState, useRef, useEffect } from "react";
import { Profile, Verdict } from "@/lib/types";
import { getNextQuestion, applyAnswer, Question } from "@/lib/conversation";
import { evaluate } from "@/lib/engine";
import { answerFollowup } from "@/lib/followup";

interface Message {
  id: number;
  role: "coach" | "user";
  text?: string;
  verdict?: Verdict;
  question?: Question;
}

let msgId = 0;
const nextId = () => ++msgId;

const INTRO =
  "Hi — I'm a career decision assistant for the moments that are hard to reason through alone: taking an offer, weighing whether to leave, or figuring out if you're stuck. I'll ask a few quick questions, then give you a structured read — not a generic \"follow your passion.\"";

export default function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([
    { id: nextId(), role: "coach", text: INTRO },
  ]);
  const [profile, setProfile] = useState<Profile>({});
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [pendingQuestion, setPendingQuestion] = useState<Question | null>(null);
  const [textInput, setTextInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (verdict) return;
    const q = getNextQuestion(profile);
    if (q) {
      setPendingQuestion(q);
      setMessages((m) => {
        const last = m[m.length - 1];
        if (last?.role === "coach" && last.question?.id === q.id) return m;
        return [...m, { id: nextId(), role: "coach", text: q.prompt, question: q }];
      });
    } else {
      const v = evaluate(profile);
      setVerdict(v);
      setPendingQuestion(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  function handleAnswer(question: Question, rawValue: string, label: string) {
    setMessages((m) => [...m, { id: nextId(), role: "user", text: label }]);
    const next = applyAnswer(profile, question, rawValue);
    setProfile(next);
  }

  function handleFreeSubmit() {
    const val = textInput.trim();
    if (!val) return;
    setTextInput("");

    if (pendingQuestion && !verdict) {
      handleAnswer(pendingQuestion, val, val);
      return;
    }

    if (verdict) {
      setMessages((m) => [...m, { id: nextId(), role: "user", text: val }]);
      const reply = answerFollowup(val, profile, verdict);
      setMessages((m) => [...m, { id: nextId(), role: "coach", text: reply }]);
    }
  }

  function scoreColor(score: number) {
    if (score >= 1) return "text-emerald-600 dark:text-emerald-400";
    if (score <= -1) return "text-rose-600 dark:text-rose-400";
    return "text-zinc-500";
  }

  function restart() {
    setMessages([{ id: nextId(), role: "coach", text: INTRO }]);
    setProfile({});
    setVerdict(null);
    setPendingQuestion(null);
  }

  return (
    <div className="flex flex-col h-dvh max-w-2xl mx-auto bg-white dark:bg-zinc-950">
      <header className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
        <div>
          <h1 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Career Decision Assistant</h1>
          <p className="text-xs text-zinc-500">Prototype — deterministic engine, no live LLM call</p>
        </div>
        <button
          onClick={restart}
          className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-full px-3 py-1"
        >
          Restart
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100"
              }`}
            >
              {m.text}
              {m.question?.kind === "choice" && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {m.question.choices?.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => handleAnswer(m.question!, c.value, c.label)}
                      className="text-xs rounded-full border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 hover:bg-white dark:hover:bg-zinc-800 bg-white/60 dark:bg-zinc-900"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {verdict && <VerdictCard verdict={verdict} scoreColor={scoreColor} />}

        <div ref={bottomRef} />
      </div>

      <div className="border-t border-zinc-200 dark:border-zinc-800 p-3 flex gap-2">
        <input
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleFreeSubmit()}
          placeholder={
            pendingQuestion?.kind === "choice"
              ? "Pick an option above, or type your answer…"
              : verdict
              ? "Ask a follow-up (e.g. how do I negotiate?)"
              : pendingQuestion?.placeholder ?? "Type your answer…"
          }
          className="flex-1 rounded-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-2 text-sm outline-none focus:border-zinc-500"
        />
        <button
          onClick={handleFreeSubmit}
          className="rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 text-sm font-medium"
        >
          Send
        </button>
      </div>
    </div>
  );
}

function VerdictCard({
  verdict,
  scoreColor,
}: {
  verdict: Verdict;
  scoreColor: (s: number) => string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-3 bg-zinc-50 dark:bg-zinc-900">
      <div>
        <span className="text-[10px] uppercase tracking-wide text-zinc-400">
          Confidence: {verdict.confidence}
        </span>
        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mt-0.5">{verdict.headline}</p>
      </div>

      <div className="space-y-1.5">
        {verdict.breakdown.map((b, i) => (
          <div key={i} className="flex justify-between text-xs gap-3">
            <span className="text-zinc-600 dark:text-zinc-400 flex-1">{b.label}</span>
            <span className={`font-mono ${scoreColor(b.score)}`}>{b.score > 0 ? `+${b.score}` : b.score}</span>
          </div>
        ))}
      </div>

      {verdict.breakdown.map((b, i) => (
        <p key={i} className="text-xs text-zinc-500 leading-relaxed">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">{b.label}: </span>
          {b.reasoning}
        </p>
      ))}

      {verdict.risks.length > 0 && (
        <div>
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400 mb-1">Risks to check</p>
          <ul className="list-disc list-inside space-y-1">
            {verdict.risks.map((r, i) => (
              <li key={i} className="text-xs text-zinc-500">{r}</li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Next steps</p>
        <ul className="list-disc list-inside space-y-1">
          {verdict.nextSteps.map((s, i) => (
            <li key={i} className="text-xs text-zinc-500">{s}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
