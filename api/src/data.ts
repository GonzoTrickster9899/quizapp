import type { Question } from "./types";

/**
 * Static mock questions – never mutated at runtime.
 * Covers all three types: text, radio, checkbox.
 */
export const QUESTIONS: Question[] = [
  // ─── Radio ──────────────────────────────────────────────────────────────────
  {
    id: "q1",
    type: "radio",
    question: "Which HTTP method is conventionally used to CREATE a resource in a REST API?",
    choices: ["GET", "POST", "PUT", "DELETE"],
    correctIndex: 1,
  },
  {
    id: "q2",
    type: "radio",
    question: "What does the 'S' in SOLID stand for?",
    choices: [
      "Scalability Principle",
      "Single Responsibility Principle",
      "Separation of Concerns",
      "Static Typing",
    ],
    correctIndex: 1,
  },
  {
    id: "q3",
    type: "radio",
    question: "Which JavaScript runtime does Cloudflare Workers use?",
    choices: ["Node.js", "Deno", "V8 isolates", "Bun"],
    correctIndex: 2,
  },
  {
    id: "q4",
    type: "radio",
    question: "In Next.js App Router, what is the default rendering strategy for Server Components?",
    choices: [
      "Client-side rendering",
      "Static Site Generation",
      "Server-side rendering on every request",
      "Streaming with Suspense",
    ],
    correctIndex: 1,
  },
  {
    id: "q5",
    type: "radio",
    question: "Which HTTP status code indicates a client sent an invalid request?",
    choices: ["401", "404", "400", "500"],
    correctIndex: 2,
  },

  // ─── Checkbox ───────────────────────────────────────────────────────────────
  {
    id: "q6",
    type: "checkbox",
    question: "Which of the following are valid React hooks? (Select all that apply)",
    choices: ["useEffect", "useContext", "useDatabase", "useState", "useRequest"],
    correctIndexes: [0, 1, 3],
  },
  {
    id: "q7",
    type: "checkbox",
    question: "Which HTTP methods are considered safe (read-only)? (Select all that apply)",
    choices: ["GET", "POST", "HEAD", "DELETE", "OPTIONS"],
    correctIndexes: [0, 2, 4],
  },
  {
    id: "q8",
    type: "checkbox",
    question: "Which of the following are valid TypeScript utility types? (Select all that apply)",
    choices: ["Partial<T>", "Nullable<T>", "Readonly<T>", "Optional<T>", "Required<T>"],
    correctIndexes: [0, 2, 4],
  },

  // ─── Text ────────────────────────────────────────────────────────────────────
  {
    id: "q9",
    type: "text",
    question: "What keyword in CSS is used to apply styles only when a condition is met, such as a media query?",
    correctText: "@media",
  },
  {
    id: "q10",
    type: "text",
    question: "What CLI tool is used to manage and deploy Cloudflare Workers projects?",
    correctText: "wrangler",
  },
  {
    id: "q11",
    type: "text",
    question: "In TypeScript, what keyword is used to define a named type alias?",
    correctText: "type",
  },
  {
    id: "q12",
    type: "text",
    question: "What is the name of the folder where Next.js App Router pages are defined?",
    correctText: "app",
  },
];
