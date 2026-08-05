# LexiPure AI

LexiPure AI is a full-stack writing assistant for plagiarism checks, duplicated-passage highlighting, AI-writing insights, and natural text rewriting.

The app now supports OpenRouter as the hosted AI provider while keeping Ollama available for local development or fallback use.

## Features

- Plagiarism checking against local reference documents
- Highlighted duplicated passages
- Humanized rewrites through the AI rewrite engine
- Local fallback rewrite when the AI engine is unavailable
- Usage reward points for completed checks and rewrites
- Recent checks and recent rewards
- TXT and PDF upload support

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Framer Motion
- Backend: Node.js, Express
- AI: OpenRouter hosted models, with optional local Ollama support
- Similarity: cosine similarity plus Jaccard shingle matching
- Storage: file-backed local history and browser-local reward profile

## Project Structure

```txt
.
+-- client/
|   +-- src/
|   |   +-- api/
|   |   +-- components/
|   |   +-- pages/
|   |   +-- styles/
+-- server/
|   +-- src/
|   |   +-- controllers/
|   |   +-- data/
|   |   +-- middleware/
|   |   +-- models/
|   |   +-- routes/
|   |   +-- services/
|   |   +-- app.js
|   |   +-- server.js
+-- .env.example
+-- package.json
```

## Run Locally

Install dependencies from the project root:

```bash
npm run install:all
```

Create environment files:

```bash
cp server/.env.example server/.env
cp .env.example client/.env
```

Add your OpenRouter key to `server/.env` or the project root `.env`:

```env
AI_PROVIDER=openrouter
OPENROUTER_API_KEY=your_openrouter_key_here
OPENROUTER_MODEL=google/gemma-4-26b-a4b-it:free
```

Ollama is optional now. Use it only if you want a local fallback or local-only development:

```bash
ollama pull llama3:latest
ollama serve
```

Run the app:

```bash
npm run dev
```

Open the frontend:

```txt
http://localhost:5173
```

Backend health check:

```txt
http://localhost:5057/health
```

## Environment

Server settings:

```env
PORT=5057
CLIENT_ORIGIN=http://localhost:5173
AI_PROVIDER=openrouter
AI_REQUEST_TIMEOUT_MS=30000
AI_ALLOW_FALLBACK=true
OPENROUTER_API_KEY=
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_MODEL=google/gemma-4-26b-a4b-it:free
OPENROUTER_SITE_URL=http://localhost:5173
OPENROUTER_APP_NAME=LexiPure AI
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3:latest
OLLAMA_ALLOW_FALLBACK=true
HOSTED_AI_API_KEY=
```

Client setting:

```env
VITE_API_BASE_URL=http://localhost:5057
```

`AI_PROVIDER=openrouter` uses OpenRouter's OpenAI-compatible chat completions API. Keep the API key on the server only; never put it in a client-side `VITE_` variable.

## API Routes

```txt
POST /api/analyze
POST /api/humanize
GET  /api/history
```

The same routes also exist without `/api`:

```txt
POST /analyze
POST /humanize
GET  /history
```

`/analyze` and `/humanize` accept multipart form data:

```txt
text: string
file: optional TXT or PDF file
```

## Reward Points

Rewards are local-profile points stored in the browser:

- Successful plagiarism check: 10 points
- Successful humanized rewrite: 15 points
- Failed requests do not award points

This is a friendly usage system, not a spendable credit or billing system.

## AI Provider Notes

OpenRouter is the hosted provider:

- `OPENROUTER_API_KEY` authenticates server requests.
- `OPENROUTER_MODEL` controls which model OpenRouter uses.
- `OPENROUTER_SITE_URL` and `OPENROUTER_APP_NAME` are optional attribution headers.
- Set `AI_PROVIDER=ollama` to switch back to local Ollama without changing frontend code.

## Production Notes

- Deploy the server behind HTTPS.
- Set `CLIENT_ORIGIN` to the deployed frontend origin.
- Replace local JSON reference documents with a real indexed corpus for large-scale plagiarism checking.
- Add authentication and database-backed points if rewards should follow users across devices.
