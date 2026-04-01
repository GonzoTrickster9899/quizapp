"use client";

import { formatFinal } from "@/hooks/useTimer";
import type { ClientQuestion, GradeResponse } from "@/types/quiz";

interface ResultsViewProps {
  results: GradeResponse;
  questions: ClientQuestion[];
  answers: Map<string, string | number | number[]>;
  elapsedSeconds: number | null;
  onRetry: () => void;
}

export function ResultsView({
  results, questions, answers, elapsedSeconds, onRetry,
}: ResultsViewProps) {
  const { score, total, results: qResults } = results;
  const pct = Math.round((score / total) * 100);
  const grade = getGrade(pct);
  const resultMap = new Map(qResults.map((r) => [String(r.id), r.correct]));

  return (
    <main className="min-h-screen pb-16" style={{ background: "var(--bg-page)" }}>

      {/* ── Score hero ───────────────────────────────────── */}
      <div
        className="w-full"
        style={{
          background: "var(--bg-white)",
          borderBottom: "1px solid var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div className="page-container py-16 text-center">

          <p
            className="text-xs font-semibold uppercase tracking-widest mb-6 mt-6"
            style={{ color: "var(--accent)" }}
          >
            Assessment Complete
          </p>

          {/* Ring */}
          <div className="relative inline-flex items-center justify-center mb-5">
            <ScoreRing pct={pct} />
            <div className="absolute text-center pointer-events-none">
              <p
                className="text-4xl font-extrabold leading-none"
                style={{ color: "var(--text-primary)", letterSpacing: "-0.04em" }}
              >
                {score}
              </p>
              <p className="text-xs font-medium mt-0.5" style={{ color: "var(--text-muted)" }}>
                / {total}
              </p>
            </div>
          </div>

          <h2
            className="text-xl font-bold mb-1"
            style={{ color: "var(--text-primary)", letterSpacing: "-0.025em" }}
          >
            {grade.label}
          </h2>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            {grade.message}
          </p>

          {/* Stats row */}
          <div
            className="flex items-center justify-center gap-8 mt-6 mb-6 pt-8"
            style={{ borderTop: "1px solid var(--border)" }}
          >
            <Stat label="Score" value={`${pct}%`} accent={pct >= 80} />
            <div style={{ width: 1, height: 32, background: "var(--border)" }} />
            <Stat label="Correct" value={`${score} / ${total}`} />
            {elapsedSeconds !== null && (
              <>
                <div style={{ width: 1, height: 32, background: "var(--border)" }} />
                <Stat label="Time" value={formatFinal(elapsedSeconds)} />
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Per-question breakdown ───────────────────────── */}
      <div className="page-container pt-12">
        <p
          className="text-xs font-semibold uppercase tracking-widest mt-4 mb-4"
          style={{ color: "var(--text-muted)" }}
        >
          Question Breakdown
        </p>

        <div className="flex flex-col gap-3">
          {questions.map((q, i) => {
            const correct = resultMap.get(String(q.id)) ?? false;
            const submitted = answers.get(q.id);
            const delay = `d-${Math.min(i + 1, 12)}`;

            return (
              <div
                key={q.id}
                className={`card px-4 py-3.5 flex gap-3 items-start animate-slide-up ${delay}`}
                style={
                  correct
                    ? { borderColor: "var(--success-border)", background: "var(--success-bg)" }
                    : { borderColor: "var(--error-border)", background: "var(--error-bg)" }
                }
              >
                {/* Status icon */}
                <div
                  className="flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold mt-0.5"
                  style={
                    correct
                      ? { background: "var(--success-bg)", border: "1px solid var(--success-border)", color: "var(--success-text)" }
                      : { background: "var(--error-bg)", border: "1px solid var(--error-border)", color: "var(--error-text)" }
                  }
                >
                  {correct ? "✓" : "✗"}
                </div>

                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm font-medium leading-snug mb-1.5"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {q.question}
                  </p>
                  <div className="flex items-start gap-1.5 flex-wrap">
                    <span
                      className="text-xs font-medium flex-shrink-0"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Your answer:
                    </span>
                    <span
                      className="text-xs font-mono"
                      style={{ color: correct ? "var(--success-text)" : "var(--error-text)" }}
                    >
                      {formatAnswer(q, submitted)}
                    </span>
                  </div>
                </div>

                {/* Point chip */}
                <span
                  className="flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full self-center"
                  style={
                    correct
                      ? { background: "var(--success-bg)", color: "var(--success-text)", border: "1px solid var(--success-border)" }
                      : { background: "var(--error-bg)", color: "var(--error-text)", border: "1px solid var(--error-border)" }
                  }
                >
                  {correct ? "+1" : "0"}
                </span>
              </div>
            );
          })}
        </div>

        {/* Retry */}
        <div className="mt-10 flex justify-center">
          <button onClick={onRetry} className="btn-primary">
            Retake Assessment
          </button>
        </div>
      </div>
    </main>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Stat({
  label, value, accent = false,
}: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="text-center">
      <p
        className="text-2xl font-extrabold"
        style={{
          color: accent ? "var(--accent)" : "var(--text-primary)",
          letterSpacing: "-0.04em",
        }}
      >
        {value}
      </p>
      <p
        className="text-xs font-medium mt-0.5 uppercase tracking-wider"
        style={{ color: "var(--text-muted)" }}
      >
        {label}
      </p>
    </div>
  );
}

function ScoreRing({ pct }: { pct: number }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const color =
    pct >= 80 ? "#6366f1" :
    pct >= 60 ? "#8b5cf6" :
    pct >= 40 ? "#f59e0b" : "#ef4444";

  return (
    <svg
      width="120" height="120" viewBox="0 0 120 120"
      style={{ transform: "rotate(-90deg)" }}
      aria-hidden="true"
    >
      {/* Track */}
      <circle
        cx="60" cy="60" r={r}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="8"
      />
      {/* Fill */}
      <circle
        cx="60" cy="60" r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        className="animate-ring"
      />
    </svg>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGrade(pct: number) {
  if (pct === 100) return { label: "Perfect Score!",  message: "Flawless — every answer correct." };
  if (pct >= 80)   return { label: "Excellent",        message: "Strong performance across the board." };
  if (pct >= 60)   return { label: "Good",             message: "Solid — a few gaps worth reviewing." };
  if (pct >= 40)   return { label: "Needs Work",       message: "Review the missed questions and try again." };
  return                  { label: "Keep Studying",    message: "Each attempt builds knowledge. Don't give up." };
}

function formatAnswer(
  q: ClientQuestion,
  value: string | number | number[] | undefined,
): string {
  if (value === undefined || value === "") return "— not answered";
  if (q.type === "text") return `"${value}"`;
  if (q.type === "radio" && typeof value === "number")
    return q.choices?.[value] ?? String(value);
  if (q.type === "checkbox" && Array.isArray(value)) {
    if (value.length === 0) return "— none selected";
    return value.map((i) => q.choices?.[i] ?? String(i)).join(", ");
  }
  return String(value);
}
