const API_BASE_URL = "http://192.168.55.60:3000/api";

async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API ${response.status} - ${text}`);
  }

  return response.json();
}

export const localApi = {
  categories: {
    list: () => apiFetch("/categories"),
    roots: () => apiFetch("/categories/roots"),
  },

  lots: {
    list: () => apiFetch("/lots"),
    active: () => apiFetch("/lots/active"),
    getById: (id) => apiFetch(`/lots/${id}`),
    search: (search) => apiFetch(`/lots?search=${encodeURIComponent(search)}`),
  },
};