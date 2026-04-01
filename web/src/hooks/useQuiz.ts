"use client";

import { useCallback, useReducer } from "react";
import type {
  Answer,
  ClientQuestion,
  GradeResponse,
  QuizState,
} from "@/types/quiz";

// ─── Actions ──────────────────────────────────────────────────────────────────

type QuizAction =
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; questions: ClientQuestion[] }
  | { type: "FETCH_ERROR"; error: string }
  | { type: "SET_ANSWER"; questionId: string; value: string | number | number[] }
  | { type: "SUBMIT_START" }
  | { type: "SUBMIT_SUCCESS"; results: GradeResponse }
  | { type: "SUBMIT_ERROR"; error: string }
  | { type: "RESET" };

// ─── Initial state ────────────────────────────────────────────────────────────

const initialState: QuizState = {
  phase: "idle",
  questions: [],
  answers: new Map(),
  results: null,
  error: null,
  startedAt: null,
  finishedAt: null,
};

// ─── Reducer ──────────────────────────────────────────────────────────────────

function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "FETCH_START":
      return { ...initialState, phase: "loading" };

    case "FETCH_SUCCESS":
      return {
        ...state,
        phase: "active",
        questions: action.questions,
        answers: new Map(),
        startedAt: Date.now(),
      };

    case "FETCH_ERROR":
      return { ...state, phase: "error", error: action.error };

    case "SET_ANSWER": {
      const answers = new Map(state.answers);
      answers.set(action.questionId, action.value);
      return { ...state, answers };
    }

    case "SUBMIT_START":
      return { ...state, phase: "submitting" };

    case "SUBMIT_SUCCESS":
      return {
        ...state,
        phase: "results",
        results: action.results,
        finishedAt: Date.now(),
      };

    case "SUBMIT_ERROR":
      return { ...state, phase: "error", error: action.error };

    case "RESET":
      return { ...initialState };

    default:
      return state;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useQuiz() {
  const [state, dispatch] = useReducer(quizReducer, initialState);

  const fetchQuiz = useCallback(async () => {
    dispatch({ type: "FETCH_START" });
    try {
      const res = await fetch("/api/quiz");
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!Array.isArray(data?.questions)) {
        throw new Error("Invalid response shape from /api/quiz");
      }
      dispatch({ type: "FETCH_SUCCESS", questions: data.questions });
    } catch (err) {
      dispatch({
        type: "FETCH_ERROR",
        error: err instanceof Error ? err.message : "Failed to load quiz",
      });
    }
  }, []);

  const setAnswer = useCallback(
    (questionId: string, value: string | number | number[]) => {
      dispatch({ type: "SET_ANSWER", questionId, value });
    },
    []
  );

  const submitQuiz = useCallback(async () => {
    dispatch({ type: "SUBMIT_START" });
    try {
      const answers: Answer[] = Array.from(state.answers.entries()).map(
        ([id, value]) => ({ id, value })
      );

      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
      }

      const results = await res.json();
      dispatch({ type: "SUBMIT_SUCCESS", results });
    } catch (err) {
      dispatch({
        type: "SUBMIT_ERROR",
        error: err instanceof Error ? err.message : "Failed to submit quiz",
      });
    }
  }, [state.answers]);

  const reset = useCallback(() => dispatch({ type: "RESET" }), []);

  const answeredCount = state.answers.size;
  const totalCount = state.questions.length;
  const allAnswered = totalCount > 0 && answeredCount === totalCount;

  const elapsedSeconds =
    state.startedAt && state.finishedAt
      ? Math.round((state.finishedAt - state.startedAt) / 1000)
      : null;

  return {
    ...state,
    fetchQuiz,
    setAnswer,
    submitQuiz,
    reset,
    answeredCount,
    totalCount,
    allAnswered,
    elapsedSeconds,
  };
}
