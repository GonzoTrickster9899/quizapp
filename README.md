# QuizApp

A full-stack quiz application built with **Hono on Cloudflare Workers** (API) and **Next.js 15 on Vercel** (frontend).

- **API repo:** `api` — serves questions, grades answers, no database
- **Web repo:** `web` — App Router frontend with a live elapsed timer and a `useReducer` state machine

---

## Quick Start

> Run the API first. The frontend dev server proxies to it on `:8787`.

### API (`api`)

```bash
npm install

# Local dev server → http://localhost:8787
npm run dev

# Run all 22 unit tests
npm test

# Type-check without emitting
npm run type-check

# Deploy to Cloudflare Workers
npx wrangler login
npm run deploy
# Wrangler prints your live URL → copy it for the frontend env var
```

### Web (`web`)

```bash
npm install

# Local dev server → http://localhost:3000
# (api must already be running on :8787)
npm run dev

# Type-check
npm run type-check

# Production build — run before pushing to catch build errors
npm run build
```

### Deploy to Vercel

**Option A — CLI**

```bash
npm i -g vercel
vercel login
vercel --prod
```

**Option B — GitHub → Vercel Dashboard**

1. Push `web` to its own GitHub repository.
2. Import the repo at [vercel.com/new](https://vercel.com/new). Leave all build settings as-is (Next.js auto-detected).
3. Add one environment variable and click **Deploy**.

**Required environment variable**

| Key | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://quizapp-api.<your-account>.workers.dev` |

Set this in **Project → Settings → Environment Variables** on Vercel.

> **Local dev note:** No `.env.local` needed. `next.config.js` already rewrites `/api/*` → `http://localhost:8787/api/*` when the env var is absent.

After deploying the frontend, pin its Vercel URL in the API's CORS `origin` check inside `quizapp-api/src/index.ts`:

```ts
cors({
  origin: (origin) => {
    if (!origin) return origin;
    if (origin === "https://your-app.vercel.app") return origin;
    if (origin.includes("localhost")) return origin;
    return null;
  },
})
```

---

## Architecture Notes

### Node vs Edge

| Layer | Runtime | Why |
|---|---|---|
| **API** (`api`) | Cloudflare Workers — V8 isolates | Zero cold-start; globally distributed; generous free tier |
| **Frontend** (`web`) | Vercel Node.js — Next.js default | Full Next.js feature set; App Router requires Node runtime |

The Worker runs on Cloudflare's V8 isolate runtime, not Node.js. Only Web-standard APIs (`Request`, `Response`, `Headers`) are available — no `fs`, `path`, or `crypto`. The `nodejs_compat` flag in `wrangler.toml` is a safety net; none of the application code actually uses Node built-ins.

Hono was chosen specifically because it targets the Web Fetch standard and runs identically on Cloudflare Workers, Deno, Bun, and Node.

### App Router vs Pages Router

The frontend uses App Router (Next.js 13+) because:
- This is a greenfield project with no legacy code to migrate.
- `layout.tsx` and metadata live as Server Components — zero JS shipped for those pieces.
- The quiz page is `"use client"` (all state is interactive), but layout, fonts, and `<head>` are server-only.

### Why no `[build]` section in `wrangler.toml`?

Wrangler bundles TypeScript natively via its built-in esbuild pipeline. Defining a `[build] command = "npm run build"` where `build` calls `wrangler` creates **infinite recursion**:

```
wrangler dev → npm run build → wrangler deploy --dry-run → npm run build → ...
```

The fix: point `main` directly at the `.ts` entry and let Wrangler transpile automatically.

### State machine (frontend)

A `useReducer` state machine in `src/hooks/useQuiz.ts` drives all quiz phases with discriminated union actions:

```
idle → loading → active → submitting → results
                       ↘
                        error ←──────────────
```

No external state library (Zustand, Redux, Jotai) was needed — the domain is small enough that `useReducer` + `useCallback` keeps the bundle lean.

### Deterministic daily shuffle (API)

Questions are shuffled with a seeded Fisher-Yates algorithm. The seed is derived from the UTC date (`YYYYMMDD`), so:
- All users see the same question order on a given day (fair comparison).
- The order rotates daily without any server-side storage.
- Answer keys are stripped from the response before it leaves the worker.

### API proxy (frontend)

`next.config.js` rewrites `/api/*` to the Hono worker URL:
- **In dev** — calls go to `localhost:8787`; no CORS issues.
- **In production** — Next.js rewrites to the Cloudflare Worker URL; the browser only ever talks to the same Vercel origin.

---

## API Routes

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/quiz` | Returns 12 shuffled questions (no answer keys) |
| `POST` | `/api/grade` | Grades submitted answers, returns score + results |
| `GET` | `/` | Health check: `{ status: "ok", version: "1.0.0" }` |

**`GET /api/quiz` — response shape**

```json
{
  "questions": [
    { "id": "q1", "type": "radio",    "question": "...", "choices": ["A","B","C","D"] },
    { "id": "q9", "type": "text",     "question": "..." },
    { "id": "q6", "type": "checkbox", "question": "...", "choices": ["A","B","C","D","E"] }
  ]
}
```

**`POST /api/grade` — request body**

```json
{
  "answers": [
    { "id": "q1", "value": 1 },
    { "id": "q6", "value": [0, 2] },
    { "id": "q9", "value": "wrangler" }
  ]
}
```

**`POST /api/grade` — response shape**

```json
{
  "score": 9,
  "total": 12,
  "results": [
    { "id": "q1", "correct": true },
    { "id": "q6", "correct": false }
  ]
}
```

---

## Validation Approach

### Server-side (API)

Every `POST /api/grade` request passes through four gates before grading runs:

| Gate | Check | On failure |
|---|---|---|
| **1. JSON parse** | `req.json()` wrapped in try/catch | `400` with descriptive message |
| **2. Payload shape** | `isValidGradePayload()` — `answers` is an array, each item has an `id` | `400` with descriptive message |
| **3. Value types** | `isValidAnswerValue()` — each `value` is `string \| number \| number[]` | `400` naming the offending id |
| **4. Unexpected error** | try/catch around `gradeAll()` | `500` |

`GET /api/quiz` cannot fail at the application layer (data is static); it is wrapped in a catch that returns `500` if something unexpected occurs.

Text answers are compared case-insensitively after trimming whitespace: `"WRANGLER"`, `"wrangler"`, and `" wrangler "` all match `"wrangler"`.

### Client-side (frontend)

- The Submit button is disabled until every question has a non-empty answer.
- After `fetch("/api/grade")` resolves, the response shape is trusted (validated server-side). Non-2xx status extracts and surfaces the error message in the error phase.
- After `fetch("/api/quiz")` resolves, `data.questions` is asserted to be an array before dispatching `FETCH_SUCCESS`.

---

## Libraries Used & Rationale

### API (`api`)

| Library | Version | Why |
|---|---|---|
| **Hono** | `^4.6.3` | Tiny (~14 kB), first-class Cloudflare Workers support, excellent TypeScript DX, built-in `cors` and `logger` middleware |
| **Vitest** | `^2.1.4` | Native ESM, fast, same config as the Vite ecosystem; no extra Babel setup |
| **Wrangler** | `^3.89.0` | Official Cloudflare CLI; handles TypeScript transpilation via esbuild with zero config |
| **`@cloudflare/workers-types`** | `^4.20241106.0` | Adds CF-specific globals to TypeScript (`ExecutionContext`, etc.) |

No ORM, no database, no auth library — static mock data keeps the Worker tiny.

### Web (`web`)

| Library | Version | Why |
|---|---|---|
| **Next.js** | `15.0.3` | App Router, file-based routing, Vercel first-party deploy support |
| **React** | `^18.3.1` | `useReducer`, `useCallback`, concurrent features |
| **TailwindCSS** | `^3.4.15` | Utility-first, JIT, no runtime overhead, easy purge |
| **Inter** (Google Fonts) | — | Clean geometric sans-serif; excellent legibility at all weights |

No component library — all UI is hand-rolled with Tailwind and CSS custom properties. This keeps the bundle small and avoids fighting a library's opinions.

---

## Trade-offs & Shortcuts

| Area | Decision | Trade-off |
|---|---|---|
| Static mock data | 12 questions hardcoded in `data.ts` | No admin panel or CMS; questions can only change via a code deploy |
| No answer exposure | Correct answers are never sent to the client | If the client loses state (page refresh mid-quiz) it cannot recover; no answer reveal on the results screen without a schema change |
| Daily seed | Shuffle rotates once per UTC day | All users on the same day see the same order; a per-session seed would need a session ID |
| Loose CORS in dev | `*.vercel.app` and `localhost` are allowed | Production should pin the exact Vercel URL |
| Text grading is lenient | Case-insensitive, whitespace-trimmed | No partial credit, no synonym matching |
| Timer is elapsed, not countdown | Shows time used; no hard limit | A countdown would require a time limit value from the server |
| No question navigation | Linear scroll only | Jumping between questions would need a sidebar + scroll-spy; out of scope |
| Types duplicated between repos | `src/types/quiz.ts` mirrors `src/types.ts` | A shared `packages/types` workspace would be DRYer but adds monorepo tooling overhead |
| No frontend test coverage | Only API grading logic is tested (22 cases) | Component testing with Testing Library was deprioritised for speed |

---

## Honest Time Spent

### API (`api`) — ~3.5 h

| Task | Time |
|---|---|
| Hono scaffold + route setup | 30 min |
| Mock questions (12, all types) | 25 min |
| Grading logic + seeded shuffle | 40 min |
| Validation layers | 25 min |
| Vitest unit tests (22 cases) | 35 min |
| CORS, middleware, `wrangler.toml` | 20 min |
| Debugging wrangler recursion bug | 20 min |
| README | 30 min |

### Web (`web`) — ~5.5 h

| Task | Time |
|---|---|
| Initial Next.js scaffold + config | 30 min |
| `useQuiz` reducer + `useTimer` hook | 45 min |
| `QuestionCard` (all 3 question types) | 45 min |
| `ResultsView` + score ring SVG | 40 min |
| Light theme design tokens + CSS | 50 min |
| Header, progress bar, submit footer | 30 min |
| `LoadingState`, `ProgressBar` components | 15 min |
| Type-checking + bug fixes | 20 min |
| README | 30 min |

**Total across both repos: ~9 h**

---

## Project Structure

### API (`api`)

```
src/
├── index.ts              Routes, CORS middleware, logger
├── data.ts               12 static mock questions (radio / checkbox / text)
├── grading.ts            Pure functions: gradeAnswer, gradeAll, shuffleArray,
│                         isValidGradePayload, isValidAnswerValue
├── types.ts              Domain types (Question, Answer, GradeResponse, …)
└── __tests__/
    └── grading.test.ts   22 Vitest unit tests
wrangler.toml             Worker name, entry point, compatibility date
```

### Web (`web`)

```
src/
├── app/
│   ├── layout.tsx          Root layout + <head> metadata (Server Component)
│   ├── page.tsx            Quiz phase router — idle / loading / active / results / error
│   └── globals.css         Design tokens (CSS custom properties) + utility classes
├── components/
│   ├── QuestionCard.tsx    Renders radio, checkbox, and text question types
│   ├── ProgressBar.tsx     Thin indigo fill bar under the sticky header
│   ├── ResultsView.tsx     Score ring + per-question breakdown + retry button
│   └── LoadingState.tsx    Pulsing three-dot loading screen
├── hooks/
│   ├── useQuiz.ts          useReducer state machine driving all quiz phases
│   └── useTimer.ts         setInterval-based elapsed seconds + format helpers
└── types/
    └── quiz.ts             Domain types shared with the API layer
next.config.js              API proxy rewrite rule
vercel.json                 Vercel deploy config
```