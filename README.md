<<<<<<< HEAD
# LexiPure-AI
Built a full-stack MERN platform using NLP (cosine/Jaccard similarity) and Ollama LLM to detect plagiarism, highlight duplicated content, and rewrite text into natural, human-like language with real-time insights and smooth animated UI.
=======
# AI Plagiarism Checker + Text Humanizer Platform

A complete local full-stack platform for checking text originality, highlighting duplicated passages, generating AI-writing insights, and rewriting text with Ollama.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Framer Motion
- Backend: Node.js, Express, MVC structure
- AI: Ollama local LLM
- Uploads: TXT and PDF support
- Similarity: Cosine similarity plus Jaccard shingle matching
- Bonus features: copy-to-clipboard, recent check history

## Project Structure

```txt
.
+-- client/
|   +-- src/
|   |   +-- api/
|   |   +-- components/
|   |   |   +-- HighlightedText.jsx
|   |   |   +-- HumanizedOutput.jsx
|   |   |   +-- Loader.jsx
|   |   |   +-- ResultDisplay.jsx
|   |   |   +-- TextInput.jsx
|   |   +-- pages/
|   |   |   +-- Home.jsx
|   |   +-- styles/
|   +-- package.json
+-- server/
|   +-- src/
|   |   +-- controllers/
|   |   +-- data/
|   |   |   +-- sampleDocuments.json
|   |   +-- middleware/
|   |   +-- models/
|   |   +-- routes/
|   |   +-- services/
|   |   |   +-- aiService.js
|   |   |   +-- similarityService.js
|   |   |   +-- textStatsService.js
|   |   +-- app.js
|   |   +-- server.js
|   +-- package.json
+-- .env.example
+-- package.json
```

## Ollama Setup

Install Ollama from the official site, then pull a local model:

```bash
ollama pull llama3.1
ollama serve
```

The backend calls:

```txt
http://localhost:11434/api/generate
```

Default model:

```txt
llama3.1
```

You can change it in `server/.env`:

```env
OLLAMA_MODEL=llama3.1
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_ALLOW_FALLBACK=true
```

Humanizer prompt used by the backend:

```txt
Rewrite the following text to sound natural, human-written, and less robotic. Keep meaning same but improve flow and variation.
```

AI insight prompt used by the backend:

```txt
Analyze whether the following text appears AI-generated. Explain why in concise bullets and provide practical improvement suggestions.
```

If Ollama is not running and `OLLAMA_ALLOW_FALLBACK=true`, the app returns a lightweight local rewrite fallback so the UI remains usable during development.

## Run Locally

From the project root:

```bash
npm run install:all
```

Create environment files:

```bash
cp server/.env.example server/.env
cp .env.example client/.env
```

Start Ollama in a separate terminal:

```bash
ollama serve
```

Run the full app:

```bash
npm run dev
```

Open:

```txt
http://localhost:5173
```

Backend health check:

```txt
http://localhost:5057/health
```

## API Routes

```txt
POST /analyze
POST /humanize
GET  /history
```

The same routes are also available under `/api`:

```txt
POST /api/analyze
POST /api/humanize
GET  /api/history
```

Both `/analyze` and `/humanize` accept multipart form data:

```txt
text: string
file: optional TXT or PDF file
```

## How Plagiarism Checking Works

The backend compares the submitted text to the local reference dataset in `server/src/data/sampleDocuments.json`.

It calculates:

- Cosine similarity over token frequency vectors
- Jaccard similarity over word shingles
- Sentence-level duplicated passage matches for highlighting

You can add more reference data by creating `server/src/data/customDocuments.json` with the same shape as `sampleDocuments.json`.

## Production Notes

- Replace the sample document dataset with your own indexed corpus or search provider for real-world scale.
- Put the server behind HTTPS and configure `CLIENT_ORIGIN` for your deployed frontend.
- Keep Ollama on a private network or behind protected infrastructure.
- Use persistent storage for history if you want cross-machine or multi-user audit trails.
>>>>>>> 4c52e12 (Humanize it now)
