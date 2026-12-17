# Matrimorphosis Batch 3 – RAG Demo (BeFoody)

A small learning project showing a Retrieval-Augmented Generation (RAG) pipeline for food/recipe questions.

- `Back-end/` – Express 5 + TypeScript API (port 3000)
- `Front-end/BeFoody/` – Angular 21 SPA (port 4200)

Everything runs locally. Embeddings come from `@xenova/transformers` (`Xenova/all-MiniLM-L6-v2`) in-process, and answers are extracted from the retrieved PDF text — no LLM API is called.

## Prerequisites

- Node.js 20+ and npm
- Git

## Setup

### 1. Clone

```bash
git clone https://github.com/Sudhavalli1106/MatrimorphosisBatch3RAG.git
cd MatrimorphosisBatch3RAG
```

### 2. Back-end

```bash
cd Back-end
npm install
npm run dev
```

The API starts on http://localhost:3000. On boot it embeds `uploads/food_rag_training_document.pdf` *before* listening, so the first start (which also downloads the embedding model) can take a while.

**Important:** run the backend from inside `Back-end/` — file paths resolve against the current working directory.

Optional: create `Back-end/.env` (it is git-ignored). Nothing currently reads `OPENAI_API_KEY` / `GEMINI_API_KEY`, so this is not required.

### 3. Front-end

In a second terminal:

```bash
cd Front-end/BeFoody
npm install
npm start
```

Open http://localhost:4200. The app redirects to `/ai-food`, where you can ask questions.

Both servers must be running; the frontend calls `http://localhost:3000/rag/ask`.

## API

| Route | Description | Response |
|---|---|---|
| `POST /rag/ask` | Ask a question, body `{ "question": "..." }` | `{ answer: { answer, similarityScore } }` |
| `POST /ai/ask` | Same, flat response | `{ answer, similarityScore }` |
| `POST /ai/upload` | Upload a PDF (multipart field `file`) | plain text |

Notes:
- The vector store is in memory: it is reset on every restart, and uploading a new PDF **replaces** the previous one.
- `/rag/ask` is the route the frontend uses; changing its response shape breaks the UI.

## Other commands (Front-end)

```bash
npm run build                              # production build
npm test                                   # unit tests (Vitest)
ng test --include src/services/ai.spec.ts  # single spec
```

## More docs

`RAG Architechure.docx` and `Rag Step-wise explanation for the architecture.txt` walk through the pipeline step by step.
