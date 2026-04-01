import type { Answer, GradeResponse, Question, QuestionResult } from "./types";

// ─── Deterministic shuffle (seeded Fisher-Yates) ────────────────────────────

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0x100000000;
  };
}

export function shuffleArray<T>(arr: T[], seed: number): T[] {
  const result = [...arr];
  const rand = seededRandom(seed);
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    [result[i]!, result[j]!] = [result[j]!, result[i]!];
  }
  return result;
}

// ─── Validation ──────────────────────────────────────────────────────────────

export function isValidAnswerValue(value: unknown): value is string | number | number[] {
  if (typeof value === "string" || typeof value === "number") return true;
  if (Array.isArray(value) && value.every((v) => typeof v === "number")) return true;
  return false;
}

export function isValidGradePayload(body: unknown): body is { answers: { id: string | number; value: unknown }[] } {
  if (typeof body !== "object" || body === null) return false;
  const b = body as Record<string, unknown>;
  if (!Array.isArray(b["answers"])) return false;
  return b["answers"].every(
    (a) =>
      typeof a === "object" &&
      a !== null &&
      ("id" in a) &&
      (typeof (a as Record<string, unknown>)["id"] === "string" ||
        typeof (a as Record<string, unknown>)["id"] === "number")
  );
}

// ─── Grading ─────────────────────────────────────────────────────────────────

export function gradeAnswer(question: Question, answer: Answer): boolean {
  if (question.type === "text") {
    const submitted = String(answer.value).trim().toLowerCase();
    const expected = question.correctText.trim().toLowerCase();
    return submitted === expected;
  }

  if (question.type === "radio") {
    return answer.value === question.correctIndex;
  }

  if (question.type === "checkbox") {
    if (!Array.isArray(answer.value)) return false;
    const submitted = [...answer.value].sort((a, b) => a - b);
    const expected = [...question.correctIndexes].sort((a, b) => a - b);
    return (
      submitted.length === expected.length &&
      submitted.every((v, i) => v === expected[i])
    );
  }

  return false;
}

export function gradeAll(questions: Question[], answers: Answer[]): GradeResponse {
  const answerMap = new Map<string, Answer>(
    answers.map((a) => [String(a.id), a])
  );

  const results: QuestionResult[] = questions.map((q) => {
    const answer = answerMap.get(String(q.id));
    const correct = answer !== undefined ? gradeAnswer(q, answer) : false;
    return { id: q.id, correct };
  });

  const score = results.filter((r) => r.correct).length;

  return { score, total: questions.length, results };
}
