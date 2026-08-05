import { generateLocalAiInsights } from './aiInsightService.js';

const DEFAULT_AI_PROVIDER = 'ollama';
const DEFAULT_OLLAMA_MODEL = 'llama3:latest';
const DEFAULT_OPENROUTER_MODEL = '~openai/gpt-latest';
const DEFAULT_TIMEOUT_MS = 30000;

const DEFAULT_HUMANIZER_PROMPT =
  'Rewrite the following text to sound natural, human-written, and less robotic. Keep meaning same but improve flow and variation.';

const INSIGHT_PROMPT =
  'Analyze whether the following text appears AI-generated. Explain why in concise bullets and provide practical improvement suggestions.';

function getAiProvider() {
  return (process.env.AI_PROVIDER || DEFAULT_AI_PROVIDER).toLowerCase();
}

function getRequestTimeoutMs() {
  const timeoutMs = Number(process.env.AI_REQUEST_TIMEOUT_MS);
  return Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : DEFAULT_TIMEOUT_MS;
}

function buildProviderResult(response, provider, model) {
  return {
    text: response?.trim() || '',
    provider,
    model
  };
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), getRequestTimeoutMs());

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(`AI request timed out after ${getRequestTimeoutMs()}ms`);
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function buildOllamaUrl(pathname) {
  const baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
  return `${baseUrl.replace(/\/$/, '')}${pathname}`;
}

async function generateWithOllama(prompt, options = {}) {
  const model = process.env.OLLAMA_MODEL || DEFAULT_OLLAMA_MODEL;

  const response = await fetchWithTimeout(buildOllamaUrl('/api/generate'), {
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
    const responseText = await response.text();
    const error = new Error(`Ollama request failed with ${response.status}`);
    error.details = responseText.slice(0, 500);
    throw error;
  }

  const data = await response.json();
  return buildProviderResult(data.response, 'ollama', model);
}

function buildOpenRouterUrl(pathname) {
  const baseUrl = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
  return `${baseUrl.replace(/\/$/, '')}${pathname}`;
}

async function generateWithOpenRouter(prompt, options = {}) {
  const apiKey = process.env.OPENROUTER_API_KEY || process.env.HOSTED_AI_API_KEY;
  const model = process.env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL;

  if (!apiKey) {
    const error = new Error('OpenRouter API key is missing.');
    error.statusCode = 503;
    error.details = 'Add OPENROUTER_API_KEY to server/.env or the project root .env file.';
    throw error;
  }

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  };
  const siteUrl = process.env.OPENROUTER_SITE_URL || process.env.CLIENT_ORIGIN;
  const appName = process.env.OPENROUTER_APP_NAME || 'LexiPure AI';

  if (siteUrl) {
    headers['HTTP-Referer'] = siteUrl;
  }

  if (appName) {
    headers['X-OpenRouter-Title'] = appName;
  }

  const response = await fetchWithTimeout(buildOpenRouterUrl('/chat/completions'), {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: options.temperature ?? 0.72,
      top_p: options.topP ?? 0.9
    })
  });

  if (!response.ok) {
    const responseText = await response.text();
    const error = new Error(`OpenRouter request failed with ${response.status}`);
    error.details = responseText.slice(0, 500);
    throw error;
  }

  const data = await response.json();
  return buildProviderResult(data.choices?.[0]?.message?.content, 'openrouter', model);
}

function isFallbackAllowed() {
  const provider = getAiProvider();
  const providerKey = `${provider.toUpperCase()}_ALLOW_FALLBACK`;
  const configuredValue = process.env[providerKey] ?? process.env.AI_ALLOW_FALLBACK ?? process.env.OLLAMA_ALLOW_FALLBACK;
  return configuredValue !== 'false';
}

async function generateWithHostedPlaceholder() {
  const error = new Error('Selected AI provider is not configured yet.');
  error.statusCode = 501;
  error.details = 'Use AI_PROVIDER=ollama or AI_PROVIDER=openrouter.';
  throw error;
}

async function generateWithProvider(prompt, options = {}) {
  const provider = getAiProvider();

  if (provider === 'ollama') {
    return generateWithOllama(prompt, options);
  }

  if (provider === 'openrouter') {
    return generateWithOpenRouter(prompt, options);
  }

  return generateWithHostedPlaceholder();
}

function logAiWarning(context, error) {
  if (process.env.NODE_ENV !== 'production') {
    console.warn(`${context}: ${error.message}`);
  }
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
    const result = await generateWithProvider(prompt, { temperature: 0.78, topP: 0.92 });

    return {
      rewrittenText: result.text,
      model: result.model,
      provider: result.provider,
      prompt: DEFAULT_HUMANIZER_PROMPT,
      usedFallback: false
    };
  } catch (error) {
    logAiWarning('AI humanizer unavailable', error);

    if (!isFallbackAllowed()) {
      error.statusCode = 503;
      error.details =
        error.details ||
        'Check your AI provider settings, API key, and model name, or enable AI_ALLOW_FALLBACK=true.';
      throw error;
    }

    return {
      rewrittenText: fallbackRewrite(text),
      model: 'local-rule-fallback',
      provider: 'fallback',
      prompt: DEFAULT_HUMANIZER_PROMPT,
      usedFallback: true,
      warning: 'The AI rewrite engine was unavailable, so a lightweight local rewrite fallback was used.'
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
    const result = await generateWithProvider(prompt, { temperature: 0.35, topP: 0.82 });

    return {
      ...localInsights,
      providerNote: result.text,
      provider: result.provider,
      model: result.model,
      prompt: INSIGHT_PROMPT
    };
  } catch (error) {
    logAiWarning('AI insight engine unavailable', error);

    return {
      ...localInsights,
      provider: 'local-heuristic',
      prompt: INSIGHT_PROMPT
    };
  }
}
