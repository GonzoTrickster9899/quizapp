"use client";

import type { ClientQuestion } from "@/types/quiz";

interface QuestionCardProps {
  question: ClientQuestion;
  index: number;
  value: string | number | number[] | undefined;
  onChange: (value: string | number | number[]) => void;
}

export function QuestionCard({ question, index, value, onChange }: QuestionCardProps) {
  const isAnswered =
    value !== undefined &&
    value !== "" &&
    !(Array.isArray(value) && value.length === 0);

  const delay = `d-${Math.min(index + 1, 12)}`;

  return (
    <div className={`card p-5 animate-slide-up ${delay} ${isAnswered ? "answered" : ""}`}>

      {/* Header row */}
      <div className="flex items-start gap-3 mb-4">

        {/* Index / check bubble */}
        <div
          className="flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold transition-all duration-200"
          style={
            isAnswered
              ? { background: "var(--success-bg)", border: "1px solid var(--success-border)", color: "var(--success-text)" }
              : { background: "var(--bg-subtle)", border: "1px solid var(--border)", color: "var(--text-muted)" }
          }
        >
          {isAnswered
            ? <span className="animate-tick">✓</span>
            : <span>{index + 1}</span>}
        </div>

        <div className="flex-1 min-w-0">
          <TypeBadge type={question.type} />
          <p
            className="mt-2 text-sm font-medium leading-relaxed"
            style={{ color: "var(--text-primary)" }}
          >
            {question.question}
          </p>
        </div>
      </div>

      {/* Answer input */}
      <div className="pl-9">
        {question.type === "radio" && question.choices && (
          <RadioGroup
            choices={question.choices}
            value={typeof value === "number" ? value : undefined}
            onChange={onChange}
          />
        )}
        {question.type === "checkbox" && question.choices && (
          <CheckboxGroup
            choices={question.choices}
            value={Array.isArray(value) ? value : []}
            onChange={onChange}
          />
        )}
        {question.type === "text" && (
          <TextInput
            value={typeof value === "string" ? value : ""}
            onChange={onChange}
          />
        )}
      </div>
    </div>
  );
}

// ─── Type badge ───────────────────────────────────────────────────────────────

function TypeBadge({ type }: { type: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    radio:    { label: "Single choice", cls: "badge-indigo" },
    checkbox: { label: "Multi-select",  cls: "badge-violet" },
    text:     { label: "Text answer",   cls: "badge-sky"    },
  };
  const cfg = map[type] ?? { label: type, cls: "badge-indigo" };
  return <span className={`badge ${cfg.cls}`}>{cfg.label}</span>;
}

// ─── Radio group ──────────────────────────────────────────────────────────────

function RadioGroup({
  choices, value, onChange,
}: {
  choices: string[];
  value: number | undefined;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {choices.map((choice, i) => {
        const sel = value === i;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onChange(i)}
            className={`option-row ${sel ? "selected" : ""}`}
          >
            {/* Radio dot */}
            <span
              className="flex-shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-150"
              style={{ borderColor: sel ? "var(--accent)" : "var(--border)" }}
            >
              {sel && (
                <span
                  className="animate-tick block rounded-full"
                  style={{ width: 7, height: 7, background: "var(--accent)" }}
                />
              )}
            </span>
            <span className="leading-snug">{choice}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Checkbox group ───────────────────────────────────────────────────────────

function CheckboxGroup({
  choices, value, onChange,
}: {
  choices: string[];
  value: number[];
  onChange: (v: number[]) => void;
}) {
  const toggle = (i: number) => {
    onChange(value.includes(i) ? value.filter((x) => x !== i) : [...value, i]);
  };

  return (
    <div className="flex flex-col gap-2">
      {choices.map((choice, i) => {
        const checked = value.includes(i);
        return (
          <button
            key={i}
            type="button"
            onClick={() => toggle(i)}
            className={`option-row ${checked ? "selected" : ""}`}
          >
            {/* Checkbox */}
            <span
              className="flex-shrink-0 w-4 h-4 rounded flex items-center justify-center transition-all duration-150"
              style={{
                border: `2px solid ${checked ? "var(--accent)" : "var(--border)"}`,
                background: checked ? "var(--accent)" : "transparent",
              }}
            >
              {checked && (
                <svg
                  className="animate-tick"
                  width="9" height="9" viewBox="0 0 9 9" fill="none"
                >
                  <path
                    d="M1.5 4.5L3.5 6.5L7.5 2.5"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
            <span className="leading-snug">{choice}</span>
          </button>
        );
      })}
      {value.length > 0 && (
        <p className="text-xs mt-0.5 pl-0.5" style={{ color: "var(--text-muted)" }}>
          {value.length} selected
        </p>
      )}
    </div>
  );
}

// ─── Text input ───────────────────────────────────────────────────────────────

function TextInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type your answer…"
        className={`quiz-input ${value ? "has-value" : ""}`}
        autoComplete="off"
        spellCheck={false}
      />
      {value && (
        <span
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold"
          style={{ color: "var(--success)" }}
        >
          ✓
        </span>
      )}
    </div>
  );
}
