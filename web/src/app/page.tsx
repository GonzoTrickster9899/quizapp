"use client";

import { useEffect, useRef } from "react";
import { useQuiz } from "@/hooks/useQuiz";
import { useTimer, formatElapsed, timerState } from "@/hooks/useTimer";
import { QuestionCard } from "@/components/QuestionCard";
import { ProgressBar } from "@/components/ProgressBar";
import { ResultsView } from "@/components/ResultsView";
import { LoadingState } from "@/components/LoadingState";

export default function HomePage() {
  const {
    phase, questions, answers, results, error,
    elapsedSeconds, answeredCount, totalCount, allAnswered,
    fetchQuiz, setAnswer, submitQuiz, reset, startedAt,
  } = useQuiz();

  // Live elapsed timer — ticks every second while phase is "active"
  const elapsed = useTimer(startedAt, phase === "active");
  const tState  = elapsed !== null ? timerState(elapsed) : "normal";

  useEffect(() => { fetchQuiz(); }, [fetchQuiz]);

  // ── Loading / submitting ──────────────────────────────────────
  if (phase === "loading")    return <LoadingState message="Loading assessment…" />;
  if (phase === "submitting") return <LoadingState message="Evaluating answers…" />;

  // ── Error ─────────────────────────────────────────────────────
  if (phase === "error") {
    return (
      <main
        className="min-h-screen flex items-center justify-center p-6"
        style={{ background: "var(--bg-page)" }}
      >
        <div className="card max-w-sm w-full p-8 text-center animate-fade-in">
          <div
            className="w-12 h-12 mx-auto mb-4 rounded-xl flex items-center justify-center text-lg font-bold"
            style={{ background: "var(--error-bg)", color: "var(--error)", border: "1px solid var(--error-border)" }}
          >
            !
          </div>
          <h2 className="text-base font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
            Something went wrong
          </h2>
          <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
            {error ?? "An unexpected error occurred."}
          </p>
          <button onClick={fetchQuiz} className="btn-primary">Retry</button>
        </div>
      </main>
    );
  }

  // ── Results ───────────────────────────────────────────────────
  if (phase === "results" && results) {
    return (
      <ResultsView
        results={results}
        questions={questions}
        answers={answers}
        elapsedSeconds={elapsedSeconds}
        onRetry={() => { reset(); fetchQuiz(); }}
      />
    );
  }

  // ── Idle / fallback ───────────────────────────────────────────
  if (phase !== "active") {
    return (
      <main
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--bg-page)" }}
      >
        <div className="flex gap-1.5 animate-fade-in">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="block w-2 h-2 rounded-full"
              style={{
                background: "var(--accent)",
                animation: `pulseDot 1.2s ease ${i * 0.18}s infinite`,
              }}
            />
          ))}
        </div>
      </main>
    );
  }

  // ── Active quiz ───────────────────────────────────────────────
  return (
    <main className="min-h-screen pb-16" style={{ background: "var(--bg-page)" }}>

      {/* Sticky header */}
      <header
        className="sticky top-0 z-20"
        style={{
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div className="page-container">
          <div className="flex items-center justify-between py-3">

            {/* Brand */}
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                style={{ background: "var(--accent)" }}
              >
                Q
              </div>
              <span
                className="text-sm font-semibold"
                style={{ color: "var(--text-primary)", letterSpacing: "-0.015em" }}
              >
                QuizFlow
              </span>
            </div>

            {/* Center — progress */}
            <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              {answeredCount} / {totalCount} answered
            </span>

            {/* Right — live timer */}
            {elapsed !== null && (
              <div
                className={`timer-chip ${tState}`}
                aria-label={`Time elapsed: ${formatElapsed(elapsed)}`}
              >
                {/* Clock icon */}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2"/>
                  <path
                    d="M6 3v3l2 1.5"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {formatElapsed(elapsed)}
              </div>
            )}
          </div>
        </div>

        {/* Progress bar — full bleed under the nav row */}
        <ProgressBar answered={answeredCount} total={totalCount} />
      </header>

      {/* Body */}
      <div className="page-container pt-8">

        {/* Intro */}
        <div className="mb-8 animate-slide-up">
          <p
            className="text-xs font-semibold uppercase tracking-widest mb-2 mt-2
          "
            style={{ color: "var(--accent)" }}
          >
            Assessment · {totalCount} Questions
          </p>
          <h1
            className="text-2xl font-bold mb-1.5"
            style={{ color: "var(--text-primary)", letterSpacing: "-0.025em" }}
          >
            Full-Stack Knowledge Check
          </h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Answer all questions to unlock the submit button. Includes single-choice,
            multi-select, and short-answer types.
          </p>
        </div>

        {/* Question list */}
        <div className="flex flex-col gap-4">
          {questions.map((q, i) => (
            <QuestionCard
              key={q.id}
              question={q}
              index={i}
              value={answers.get(q.id)}
              onChange={(v) => setAnswer(q.id, v)}
            />
          ))}
        </div>

        {/* Submit footer */}
        <div
          className="mt-8 pt-6 flex items-center justify-between animate-fade-in"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <div>
            {allAnswered ? (
              <p className="text-sm font-medium" style={{ color: "var(--success)" }}>
                ✓ All questions answered
              </p>
            ) : (
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                {totalCount - answeredCount} question
                {totalCount - answeredCount !== 1 ? "s" : ""} remaining
              </p>
            )}
          </div>

          <button
            onClick={submitQuiz}
            disabled={!allAnswered}
            className="btn-primary"
          >
            Submit assessment
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path
                d="M3 7h8M7 3l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </main>
  );
}
