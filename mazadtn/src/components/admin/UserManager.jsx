import { useEffect, useMemo, useState } from "react";
import {
  Edit2,
  RefreshCcw,
  Save,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  X,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    throw new Error(data?.message || data || `Erreur API ${res.status}`);
  }

  return data;
}

const STATUS_OPTIONS = [
  { value: "active", label: "Actif" },
  { value: "pending", label: "En attente" },
  { value: "suspended", label: "Suspendu" },
  { value: "disabled", label: "Désactivé" },
];

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "user", label: "Utilisateur" },
  { value: "seller", label: "Vendeur" },
  { value: "supervisor", label: "Superviseur" },
];

const emptyForm = {
  first_name: "",
  last_name: "",
  phone: "",
  language_code: "",
  role: "user",
  status: "active",
  is_email_verified: false,
  is_phone_verified: false,
};

export default function UserManager() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => {
      const aDate = new Date(a.created_at || 0).getTime();
      const bDate = new Date(b.created_at || 0).getTime();
      return bDate - aDate;
    });
  }, [users]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await apiRequest("/users");
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Impossible de charger les utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const startEdit = (user) => {
    setEditingId(user.id);
    setForm({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      phone: user.phone || "",
      language_code: user.language_code || "",
      role: user.role || "user",
      status: user.status || "active",
      is_email_verified: !!user.is_email_verified,
      is_phone_verified: !!user.is_phone_verified,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!editingId) {
      setError("La création d'utilisateur n'est pas activée dans cette étape.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await apiRequest(`/users/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });

      resetForm();
      await loadUsers();
    } catch (err) {
      setError(err.message || "Impossible d'enregistrer l'utilisateur");
    } finally {
      setSaving(false);
    }
  };

  const updateRole = async (user, role) => {
    try {
      setError("");
      await apiRequest(`/users/${user.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      await loadUsers();
    } catch (err) {
      setError(err.message || "Impossible de changer le rôle");
    }
  };

  const updateStatus = async (user, status) => {
    try {
      setError("");
      await apiRequest(`/users/${user.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadUsers();
    } catch (err) {
      setError(err.message || "Impossible de changer le statut");
    }
  };

  const toggleActive = async (user) => {
    const nextStatus = String(user.status || "").toLowerCase() === "active" ? "disabled" : "active";
    await updateStatus(user, nextStatus);
  };

  const handleDelete = async (user) => {
    const ok = window.confirm(`Supprimer l'utilisateur "${user.email}" ?`);
    if (!ok) return;

    try {
      setError("");
      await apiRequest(`/users/${user.id}`, {
        method: "DELETE",
      });
      await loadUsers();
    } catch (err) {
      setError(err.message || "Impossible de supprimer l'utilisateur");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Gestion des utilisateurs</h2>
          <p className="text-sm text-slate-500">
            Liste, rôle, statut et édition locale
          </p>
        </div>

        <button
          onClick={loadUsers}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-slate-50"
        >
          <RefreshCcw className="w-4 h-4" />
          Recharger
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1">
          <form
            onSubmit={handleSave}
            className="bg-slate-50 border rounded-2xl p-4 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">
                {editingId ? "Modifier l'utilisateur" : "Sélectionner un utilisateur"}
              </h3>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
                >
                  <X className="w-4 h-4" />
                  Annuler
                </button>
              )}
            </div>

            <div>
              <label className="block text-sm mb-1">Prénom</label>
              <input
                type="text"
                value={form.first_name}
                onChange={(e) => setForm((s) => ({ ...s, first_name: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                disabled={!editingId}
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Nom</label>
              <input
                type="text"
                value={form.last_name}
                onChange={(e) => setForm((s) => ({ ...s, last_name: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                disabled={!editingId}
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Téléphone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                disabled={!editingId}
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Langue</label>
              <input
                type="text"
                value={form.language_code}
                onChange={(e) => setForm((s) => ({ ...s, language_code: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="fr"
                disabled={!editingId}
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Rôle</label>
              <select
                value={form.role}
                onChange={(e) => setForm((s) => ({ ...s, role: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                disabled={!editingId}
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm mb-1">Statut</label>
              <select
                value={form.status}
                onChange={(e) => setForm((s) => ({ ...s, status: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                disabled={!editingId}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_email_verified}
                onChange={(e) => setForm((s) => ({ ...s, is_email_verified: e.target.checked }))}
                disabled={!editingId}
              />
              Email vérifié
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_phone_verified}
                onChange={(e) => setForm((s) => ({ ...s, is_phone_verified: e.target.checked }))}
                disabled={!editingId}
              />
              Téléphone vérifié
            </label>

            <button
              type="submit"
              disabled={saving || !editingId}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? "Enregistrement..." : "Mettre à jour"}
            </button>
          </form>
        </div>

        <div className="xl:col-span-2">
          <div className="bg-white border rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b bg-slate-50 text-sm font-medium text-slate-700">
              Liste des utilisateurs
            </div>

            {loading ? (
              <div className="p-6 text-sm text-slate-500">Chargement...</div>
            ) : sortedUsers.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">Aucun utilisateur.</div>
            ) : (
              <div className="divide-y">
                {sortedUsers.map((user) => (
                  <div key={user.id} className="p-4 flex flex-col gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                        <Shield className="w-5 h-5 text-slate-500" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-slate-900">
                            {user.full_name || user.email}
                          </h4>

                          <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600">
                            {user.role}
                          </span>

                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              String(user.status).toLowerCase() === "active"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {user.status}
                          </span>

                          {user.is_email_verified && (
                            <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                              Email OK
                            </span>
                          )}

                          {user.is_phone_verified && (
                            <span className="text-xs px-2 py-1 rounded-full bg-indigo-100 text-indigo-700">
                              Tél OK
                            </span>
                          )}
                        </div>

                        <div className="mt-1 text-sm text-slate-500 flex flex-wrap gap-4">
                          <span>{user.email}</span>
                          <span>Tél: {user.phone || "-"}</span>
                          <span>Langue: {user.language_code || "-"}</span>
                          <span>Dernière connexion: {user.last_login_at ? new Date(user.last_login_at).toLocaleString() : "-"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        {ROLE_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => updateRole(user, opt.value)}
                            className={`px-3 py-2 rounded-lg border text-sm ${
                              String(user.role).toLowerCase() === opt.value
                                ? "bg-blue-50 border-blue-200 text-blue-700"
                                : "hover:bg-slate-50"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      <div className="md:ml-auto flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => startEdit(user)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-slate-50"
                        >
                          <Edit2 className="w-4 h-4" />
                          Modifier
                        </button>

                        <button
                          onClick={() => toggleActive(user)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-slate-50"
                        >
                          {String(user.status).toLowerCase() === "active" ? (
                            <UserX className="w-4 h-4 text-red-600" />
                          ) : (
                            <UserCheck className="w-4 h-4 text-emerald-600" />
                          )}
                          {String(user.status).toLowerCase() === "active" ? "Désactiver" : "Activer"}
                        </button>

                        <button
                          onClick={() => handleDelete(user)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-red-200 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}