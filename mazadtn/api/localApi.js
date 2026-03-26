const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, "") || "http://localhost:3000/api";

async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `API ${response.status}`;
    try {
      const text = await response.text();
      if (text) message += ` - ${text}`;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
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

  auth: {
    me: async () => {
      const token = localStorage.getItem("token");
      if (!token) return null;

      return apiFetch("/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    },
  },
};