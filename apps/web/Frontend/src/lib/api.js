const RAW_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, '');

const TOKEN_KEY = 'callfix_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Impossible de joindre le serveur CALLFIX. Vérifiez que le backend est démarré.');
  }

  if (response.status === 401) {
    setToken(null);
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const err = new Error(data?.error || `Erreur serveur (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export async function openPrivateCv(fileId) {
  const token = getToken();
  if (!token) {
    throw new Error('Veuillez vous connecter pour consulter ce CV.');
  }
  const response = await fetch(`${API_BASE_URL}/api/files/cv/${fileId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error || 'Impossible de télécharger le CV.');
  }
  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
}
