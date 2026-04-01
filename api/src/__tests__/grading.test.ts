import { describe, expect, it } from "vitest";
import { gradeAll, gradeAnswer, isValidGradePayload, shuffleArray } from "../../src/grading";
import type { Answer, CheckboxQuestion, RadioQuestion, TextQuestion } from "../../src/types";

// ─── shuffleArray ─────────────────────────────────────────────────────────────

describe("shuffleArray", () => {
  it("returns the same order for the same seed", () => {
    const arr = [1, 2, 3, 4, 5];
    expect(shuffleArray(arr, 42)).toEqual(shuffleArray(arr, 42));
  });

  it("returns different order for different seeds (usually)", () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(shuffleArray(arr, 1)).not.toEqual(shuffleArray(arr, 99999));
  });

  it("does not mutate the original array", () => {
    const arr = [1, 2, 3];
    shuffleArray(arr, 1);
    expect(arr).toEqual([1, 2, 3]);
  });

  it("returns an array of the same length", () => {
    const arr = [1, 2, 3, 4, 5];
    expect(shuffleArray(arr, 123)).toHaveLength(5);
  });
});

// ─── isValidGradePayload ──────────────────────────────────────────────────────

describe("isValidGradePayload", () => {
  it("accepts a valid payload", () => {
    expect(isValidGradePayload({ answers: [{ id: "q1", value: 0 }] })).toBe(true);
  });

  it("rejects null", () => {
    expect(isValidGradePayload(null)).toBe(false);
  });

  it("rejects missing answers key", () => {
    expect(isValidGradePayload({})).toBe(false);
  });

  it("rejects non-array answers", () => {
    expect(isValidGradePayload({ answers: "oops" })).toBe(false);
  });

  it("rejects answer without id", () => {
    expect(isValidGradePayload({ answers: [{ value: 0 }] })).toBe(false);
  });
});

// ─── gradeAnswer ─────────────────────────────────────────────────────────────

describe("gradeAnswer – text", () => {
  const q: TextQuestion = { id: "q1", type: "text", question: "Q?", correctText: "Wrangler" };

  it("matches case-insensitively", () => {
    expect(gradeAnswer(q, { id: "q1", value: "wrangler" })).toBe(true);
    expect(gradeAnswer(q, { id: "q1", value: "WRANGLER" })).toBe(true);
  });

  it("trims whitespace", () => {
    expect(gradeAnswer(q, { id: "q1", value: "  wrangler  " })).toBe(true);
  });

  it("rejects wrong answer", () => {
    expect(gradeAnswer(q, { id: "q1", value: "npm" })).toBe(false);
  });
});

describe("gradeAnswer – radio", () => {
  const q: RadioQuestion = {
    id: "q2",
    type: "radio",
    question: "Q?",
    choices: ["A", "B", "C"],
    correctIndex: 1,
  };

  it("accepts the correct index", () => {
    expect(gradeAnswer(q, { id: "q2", value: 1 })).toBe(true);
  });

  it("rejects a wrong index", () => {
    expect(gradeAnswer(q, { id: "q2", value: 0 })).toBe(false);
  });
});

describe("gradeAnswer – checkbox", () => {
  const q: CheckboxQuestion = {
    id: "q3",
    type: "checkbox",
    question: "Q?",
    choices: ["A", "B", "C", "D"],
    correctIndexes: [0, 2],
  };

  it("accepts the correct set", () => {
    expect(gradeAnswer(q, { id: "q3", value: [0, 2] })).toBe(true);
  });

  it("is order-independent", () => {
    expect(gradeAnswer(q, { id: "q3", value: [2, 0] })).toBe(true);
  });

  it("rejects a superset", () => {
    expect(gradeAnswer(q, { id: "q3", value: [0, 1, 2] })).toBe(false);
  });

  it("rejects a subset", () => {
    expect(gradeAnswer(q, { id: "q3", value: [0] })).toBe(false);
  });

  it("rejects a non-array value", () => {
    expect(gradeAnswer(q, { id: "q3", value: 0 })).toBe(false);
  });
});

// ─── gradeAll ────────────────────────────────────────────────────────────────

describe("gradeAll", () => {
  const questions = [
    { id: "q1", type: "radio" as const, question: "Q?", choices: ["A", "B"], correctIndex: 0 },
    { id: "q2", type: "text" as const, question: "Q?", correctText: "hello" },
  ];

  it("scores correctly", () => {
    const answers: Answer[] = [
      { id: "q1", value: 0 },
      { id: "q2", value: "hello" },
    ];
    const result = gradeAll(questions, answers);
    expect(result.score).toBe(2);
    expect(result.total).toBe(2);
  });

  it("marks unanswered questions as incorrect", () => {
    const result = gradeAll(questions, []);
    expect(result.score).toBe(0);
    expect(result.results.every((r) => !r.correct)).toBe(true);
  });

  it("returns correct result shapes", () => {
    const result = gradeAll(questions, [{ id: "q1", value: 0 }]);
    expect(result.results).toHaveLength(2);
    expect(result.results[0]).toMatchObject({ id: "q1", correct: true });
    expect(result.results[1]).toMatchObject({ id: "q2", correct: false });
  });
});
