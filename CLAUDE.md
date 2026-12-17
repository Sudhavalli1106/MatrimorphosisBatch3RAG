# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

Two independent npm projects — no root `package.json`, no workspace linking them:

- `Back-end/` — Express 5 + TypeScript RAG API (port 3000)
- `Front-end/BeFoody/` — Angular 21 SPA (port 4200), a standalone git repo of its own

Also at root: `.docx`/`.txt` teaching notes (`RAG Architechure.docx`, `Rag Step-wise explanation for the architecture.txt`) that narrate the backend pipeline. This is a learning/demo project.

## Commands

Backend (run from `Back-end/` — see path note below):

```bash
npm run dev          # ts-node-dev src/server.ts — the only script; no build, lint, or test setup
```

Frontend (run from `Front-end/BeFoody/`):

```bash
npm start                                  # ng serve → http://localhost:4200
npm run build                              # ng build
npm test                                   # ng test — @angular/build:unit-test builder, Vitest runner
ng test --include src/services/ai.spec.ts  # single spec file
ng test --filter "<test name>"             # single test by name
```

Both servers must be running to exercise the app; the frontend hardcodes `http://localhost:3000/rag/ask` in `src/services/ai.ts`.

## Backend architecture

The whole RAG pipeline lives in two files: `src/utils/pdfLoader.ts` (PDF → text) and `src/services/rag.service.ts` (chunk → embed → retrieve → answer).

**Everything runs locally — no LLM is involved.** `.env` declares `OPENAI_API_KEY`/`GEMINI_API_KEY` and `package.json` pulls in `@langchain/openai` and `@langchain/google-genai`, but nothing imports them. Embeddings come from `@xenova/transformers` (`Xenova/all-MiniLM-L6-v2`) running in-process, and `searchDocs` is **extractive, not generative**: it retrieves the top 5 chunks, keeps chunks that share a non-stopword with the question (or score > 0.4), caps at 2 chunks, strips `Section:` headings, splits on `.`, and keeps only sentences containing a question keyword. The "answer" is therefore stitched-together source sentences produced by hand-written string filtering — the hardcoded `stopWords` array and the sentence filter are the actual answer-quality knobs, not a prompt. Chunking is `RecursiveCharacterTextSplitter` at `chunkSize: 200 / chunkOverlap: 30`, which is small enough that answers are often truncated mid-thought.

**State is a module-level singleton.** `vectorStore` in `rag.service.ts` is a `MemoryVectorStore` held in a mutable module variable. Consequences: it is wiped on every restart, and `loadPDF()` **replaces** it rather than appending — uploading a second PDF discards the first. `server.ts` embeds `uploads/food_rag_training_document.pdf` at boot *before* calling `app.listen`, so startup blocks for the duration of embedding.

**Paths resolve against `process.cwd()`.** `extractTextFromPDF` does `path.join(process.cwd(), fileName)` and multer writes to a relative `uploads/`, so the backend only works when launched from inside `Back-end/`.

### Two overlapping route surfaces with different response shapes

| Route | Handler | Response |
|---|---|---|
| `POST /rag/ask` | inline in `src/routes/rag.route.ts` | `{ answer: { answer, similarityScore } }` — double-nested |
| `POST /ai/ask` | `askQuestion` in `src/controllers/ai-controller.ts` | `{ answer, similarityScore }` — flat |
| `POST /ai/upload` | `uploadPDF`, multer `file` field | plain text string |

Both ask-routes call the same `searchDocs`. The frontend consumes `/rag/ask` and unwraps `res.answer.answer` — changing either envelope breaks it. When touching one ask-route, decide deliberately whether the other should follow.

`src/config/env.ts` only calls `dotenv.config()` and is currently imported by nothing.

Note `tsconfig.json` sets `module: NodeNext` while `package.json` declares `"type": "commonjs"`; `pdfLoader.ts` imports the `pdfjs-dist` `legacy/build/pdf.mjs` ESM entry behind a `@ts-ignore`.

## Frontend architecture

Angular 21 standalone components with signals. One feature: `AiAssistant` at route `/ai-food` (default redirect), which posts a question via `AiService` and renders the reply.

Two structural gotchas:

- **`src/app/app.config.ts` is dead code.** `main.ts` calls `bootstrapApplication` with its own inline `providers: [provideRouter(routes), provideHttpClient()]` and never references `appConfig`. Add providers to `main.ts`; edits to `app.config.ts` have no effect.
- **Feature code sits outside `src/app/`.** `src/ai-assistant/ai-assistant/` and `src/services/` are siblings of `src/app/`, so `ng generate` defaults will not place files where the existing code lives.

Templates use `*ngIf` with an explicit `CommonModule` import rather than the newer `@if` control flow.
