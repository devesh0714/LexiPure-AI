const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5057';

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new Error('Could not reach the LexiPure API. Make sure the server is running, then try again.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'That request could not be completed. Please try again.');
  }

  return data;
}

function buildTextFormData(text, file) {
  const formData = new FormData();
  formData.append('text', text || '');

  if (file) {
    formData.append('file', file);
  }

  return formData;
}

export function analyzeText(text, file) {
  return request('/api/analyze', {
    method: 'POST',
    body: buildTextFormData(text, file)
  });
}

export function humanizeText(text, file) {
  return request('/api/humanize', {
    method: 'POST',
    body: buildTextFormData(text, file)
  });
}

export function fetchHistory() {
  return request('/api/history');
}
