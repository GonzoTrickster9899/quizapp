export type QuestionType = "text" | "checkbox" | "radio";

export interface ClientQuestion {
  id: string;
  type: QuestionType;
  question: string;
  choices?: string[];
}

export interface QuizResponse {
  questions: ClientQuestion[];
}

export interface Answer {
  id: string;
  value: string | number | number[];
}

export interface GradeRequest {
  answers: Answer[];
}

export interface QuestionResult {
  id: string | number;
  correct: boolean;
}

export interface GradeResponse {
  score: number;
  total: number;
  results: QuestionResult[];
}

// ─── State ────────────────────────────────────────────────────────────────────

export type QuizPhase = "idle" | "loading" | "active" | "submitting" | "results" | "error";

export interface QuizState {
  phase: QuizPhase;
  questions: ClientQuestion[];
  answers: Map<string, string | number | number[]>;
  results: GradeResponse | null;
  error: string | null;
  startedAt: number | null;
  finishedAt: number | null;
}
