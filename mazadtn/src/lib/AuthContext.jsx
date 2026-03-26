
function getStoredFrontendUser() {
  try {
    const rawUser = localStorage.getItem("user");
    const rawToken = localStorage.getItem("token");

    const user = rawUser ? JSON.parse(rawUser) : null;
    const token = rawToken || "";

    return {
      token,
      user,
      isAuthenticated: !!token,
    };
  } catch {
    return {
      token: "",
      user: null,
      isAuthenticated: false,
    };
  }
}
import { createContext, useContext, useEffect, useMemo, useState } from "react";
const AuthContext = createContext(null);
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function normalizeUser(user) {
  if (!user) return null;
  return {
    id: user.id || null,
    email: user.email || "",
    role: user.role || "buyer",
    status: user.status || "active",
    first_name: user.first_name || user.firstName || "",
    last_name: user.last_name || user.lastName || "",
    full_name:
      user.full_name ||
      [user.first_name || user.firstName, user.last_name || user.lastName]
        .filter(Boolean)
        .join(" ")
        .trim() ||
      user.email ||
      "Utilisateur",
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("auth_user");
      return raw ? normalizeUser(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      const storedToken = localStorage.getItem("token");
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${storedToken}` },
        });

        if (!res.ok) throw new Error("Session invalide");

        const data = await res.json();
        const normalized = normalizeUser(data);
        setUser(normalized);
        setToken(storedToken);
        localStorage.setItem("auth_user", JSON.stringify(normalized));

      } catch {
        // /auth/me a echoue : on essaie le cache local avant de deconnecter
        try {
          const cached = localStorage.getItem("auth_user");
          if (cached && storedToken) {
            const cachedUser = normalizeUser(JSON.parse(cached));
            setUser(cachedUser);
            setToken(storedToken);
            // session restauree depuis le cache
          } else {
            throw new Error("Pas de cache disponible");
          }
        } catch {
          localStorage.removeItem("token");
          localStorage.removeItem("auth_user");
          setUser(null);
          setToken("");
        }
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  const login = (payload) => {
    const accessToken = payload?.token || payload?.access_token || "";
    const normalized = normalizeUser(payload?.user || payload);
    if (accessToken) {
      localStorage.setItem("token", accessToken);
      setToken(accessToken);
    }
    if (normalized) {
      localStorage.setItem("auth_user", JSON.stringify(normalized));
      setUser(normalized);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("auth_user");
    setToken("");
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: !!token && !!user,
      login,
      logout,
    }),
    [user, token, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit etre utilise dans AuthProvider");
  return ctx;
}