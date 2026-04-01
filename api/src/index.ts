import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

import { QUESTIONS } from "./data";
import { gradeAll, isValidAnswerValue, isValidGradePayload, shuffleArray } from "./grading";
import type { ClientQuestion } from "./types";

const app = new Hono();

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use("*", logger());

app.use(
  "/api/*",
  cors({
    origin: (origin) => {
      // Allow localhost for dev + any .vercel.app subdomain for production
      if (!origin) return origin;
      if (origin.includes("localhost") || origin.includes("quizapp") || origin.endsWith(".vercel.app")) {
        return origin;
      }
      return null;
    },
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type"],
  })
);

// ─── GET /api/quiz ────────────────────────────────────────────────────────────

app.get("/api/quiz", (c) => {
  try {
    // Deterministic daily shuffle – seed based on UTC date so it's stable
    // within a day but rotates each day (bonus: deterministic shuffling)
    const today = new Date();
    const seed = today.getUTCFullYear() * 10000 + (today.getUTCMonth() + 1) * 100 + today.getUTCDate();
    const shuffled = shuffleArray(QUESTIONS, seed);

    const clientQuestions: ClientQuestion[] = shuffled.map((q) => {
      // Strip answer keys before sending to client
      const base: ClientQuestion = { id: q.id, type: q.type, question: q.question };
      if (q.type === "radio" || q.type === "checkbox") {
        base.choices = [...q.choices];
      }
      return base;
    });

    return c.json({ questions: clientQuestions });
  } catch (err) {
    console.error("[GET /api/quiz] Unexpected error:", err);
    return c.json({ error: "Failed to load quiz questions" }, 500);
  }
});

// ─── POST /api/grade ──────────────────────────────────────────────────────────

app.post("/api/grade", async (c) => {
  let body: unknown;

  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Request body must be valid JSON" }, 400);
  }

  if (!isValidGradePayload(body)) {
    return c.json(
      { error: "Invalid payload. Expected { answers: [{ id, value }] }" },
      400
    );
  }

  // Validate individual answer values
  for (const answer of body.answers) {
    if (!isValidAnswerValue(answer.value)) {
      return c.json(
        {
          error: `Invalid value for answer id="${answer.id}". Expected string, number, or number[].`,
        },
        400
      );
    }
  }

  try {
    const result = gradeAll(QUESTIONS, body.answers as Parameters<typeof gradeAll>[1]);
    return c.json(result);
  } catch (err) {
    console.error("[POST /api/grade] Unexpected error:", err);
    return c.json({ error: "Failed to grade answers" }, 500);
  }
});

// ─── Health check ─────────────────────────────────────────────────────────────

app.get("/", (c) => c.json({ status: "ok", version: "1.0.0" }));

export default app;
