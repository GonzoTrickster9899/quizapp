// ─── Question Types ────────────────────────────────────────────────────────────

export type QuestionType = "text" | "checkbox" | "radio";

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  question: string;
}

export interface TextQuestion extends BaseQuestion {
  type: "text";
  correctText: string;
}

export interface RadioQuestion extends BaseQuestion {
  type: "radio";
  choices: string[];
  correctIndex: number;
}

export interface CheckboxQuestion extends BaseQuestion {
  type: "checkbox";
  choices: string[];
  correctIndexes: number[];
}

export type Question = TextQuestion | RadioQuestion | CheckboxQuestion;

// ─── API Shapes ────────────────────────────────────────────────────────────────

/** Shape returned by GET /api/quiz (correctText/correctIndex stripped for client) */
export interface ClientQuestion {
  id: string;
  type: QuestionType;
  question: string;
  choices?: string[];
}

export interface QuizResponse {
  questions: ClientQuestion[];
}

// ─── Grade Endpoint ────────────────────────────────────────────────────────────

export interface Answer {
  id: string | number;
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
