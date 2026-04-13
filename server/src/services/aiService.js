import { generateLocalAiInsights } from './aiInsightService.js';

const DEFAULT_HUMANIZER_PROMPT =
  'Rewrite the following text to sound natural, human-written, and less robotic. Keep meaning same but improve flow and variation.';

const INSIGHT_PROMPT =
  'Analyze whether the following text appears AI-generated. Explain why in concise bullets and provide practical improvement suggestions.';

function buildOllamaUrl(pathname) {
  const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
  return `${baseUrl.replace(/\/$/, '')}${pathname}`;
}

async function generateWithOllama(prompt, options = {}) {
  const model = process.env.OLLAMA_MODEL || 'llama3.1';
  const response = await fetch(buildOllamaUrl('/api/generate'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      prompt,
      stream: false,
      options: {
        temperature: options.temperature ?? 0.72,
        top_p: options.topP ?? 0.9
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Ollama request failed with ${response.status}`);
  }

  const data = await response.json();
  return data.response?.trim() || '';
}

function fallbackRewrite(text) {
  return text
    .replace(/\butilize\b/gi, 'use')
    .replace(/\btherefore\b/gi, 'so')
    .replace(/\bfurthermore\b/gi, 'also')
    .replace(/\bmoreover\b/gi, 'also')
    .replace(/\bit is important to note that\b/gi, 'notably,')
    .replace(/\bplays a crucial role in\b/gi, 'helps shape')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function humanizeText(text) {
  const prompt = `${DEFAULT_HUMANIZER_PROMPT}

Guidelines:
- Preserve facts, names, and intent.
- Avoid adding unsupported claims.
- Use varied sentence lengths and a natural voice.
- Return only the rewritten text.

Text:
${text}`;

  try {
    const rewrittenText = await generateWithOllama(prompt, { temperature: 0.78, topP: 0.92 });
    return {
      rewrittenText,
      model: process.env.OLLAMA_MODEL || 'llama3.1',
      provider: 'ollama',
      prompt: DEFAULT_HUMANIZER_PROMPT,
      usedFallback: false
    };
  } catch (error) {
    if (process.env.OLLAMA_ALLOW_FALLBACK === 'false') {
      error.statusCode = 503;
      error.details = 'Start Ollama and run `ollama pull llama3.1`, or enable OLLAMA_ALLOW_FALLBACK=true.';
      throw error;
    }

    return {
      rewrittenText: fallbackRewrite(text),
      model: 'local-rule-fallback',
      provider: 'fallback',
      prompt: DEFAULT_HUMANIZER_PROMPT,
      usedFallback: true,
      warning: 'Ollama was not reachable, so a lightweight local rewrite fallback was used.'
    };
  }
}

export async function generateAiInsights(text, similarityPercentage = 0) {
  const localInsights = generateLocalAiInsights(text, similarityPercentage);
  const prompt = `${INSIGHT_PROMPT}

Return a compact JSON object with keys "reasons" and "suggestions".

Text:
${text}`;

  try {
    const response = await generateWithOllama(prompt, { temperature: 0.35, topP: 0.82 });
    return {
      ...localInsights,
      ollamaNote: response,
      provider: 'ollama',
      prompt: INSIGHT_PROMPT
    };
  } catch {
    return {
      ...localInsights,
      provider: 'local-heuristic',
      prompt: INSIGHT_PROMPT
    };
  }
}
