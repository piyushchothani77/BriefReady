const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export async function apiFetch(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.error || `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.code = data?.code;
    throw err;
  }

  return data;
}

export function checkBackendHealth() {
  return apiFetch('/api/health');
}

export function listBriefs() {
  return apiFetch('/api/briefs');
}

export function getBrief(id) {
  return apiFetch(`/api/briefs/${id}`);
}

export function analyseBrief({ projectName, clientRequest }) {
  return apiFetch('/api/briefs/analyse', {
    method: 'POST',
    body: JSON.stringify({ projectName, clientRequest }),
  });
}

export function updateBrief(id, payload) {
  return apiFetch(`/api/briefs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function addClarification(id, { clientAnswers, questionsAsked }) {
  return apiFetch(`/api/briefs/${id}/clarifications`, {
    method: 'POST',
    body: JSON.stringify({ clientAnswers, questionsAsked }),
  });
}

export function rescanBrief(id) {
  return apiFetch(`/api/briefs/${id}/rescan`, {
    method: 'POST',
  });
}

export function generateBrief(id) {
  return apiFetch(`/api/briefs/${id}/generate`, {
    method: 'POST',
  });
}

export function deleteBrief(id) {
  return apiFetch(`/api/briefs/${id}`, {
    method: 'DELETE',
  });
}
