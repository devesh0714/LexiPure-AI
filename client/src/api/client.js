const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5057';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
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
