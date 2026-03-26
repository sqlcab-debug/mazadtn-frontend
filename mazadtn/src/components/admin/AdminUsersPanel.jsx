import {
  Search,
  Shield,
  UserCog,
  UserCheck,
  Store,
  Scale,
  Pencil,
  UserPlus,
  Trash2,
  ChevronDown,
  X,
  Mail,
  Lock,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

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

function getRoleLabel(role) {
  const r = String(role || "").toLowerCase();
  if (r === "admin") return "Admin";
  if (r === "supervisor") return "Superviseur";
  if (r === "seller" || r === "vendor") return "Vendeur";
  if (r === "auctioneer" || r === "huissier") return "Huissier";
  if (r === "buyer" || r === "encherisseur") return "Encherisseur";
  return role || "Utilisateur";
}

function getRoleBadgeClass(role) {
  const r = String(role || "").toLowerCase();
  if (r === "admin") return "bg-violet-100 text-violet-700 border border-violet-200";
  if (r === "supervisor") return "bg-sky-100 text-sky-700 border border-sky-200";
  if (r === "seller" || r === "vendor") return "bg-amber-100 text-amber-700 border border-amber-200";
  if (r === "auctioneer" || r === "huissier") return "bg-slate-100 text-slate-700 border border-slate-200";
  if (r === "buyer" || r === "encherisseur") return "bg-emerald-100 text-emerald-700 border border-emerald-200";
  return "bg-slate-100 text-slate-600 border border-slate-200";
}

function roleIcon(role) {
  const r = String(role || "").toLowerCase();
  if (r === "admin") return Shield;
  if (r === "supervisor") return UserCog;
  if (r === "seller" || r === "vendor") return Store;
  if (r === "auctioneer" || r === "huissier") return Scale;
  return UserCheck;
}

function getUserName(user) {
  return (
    user.full_name ||
    [user.first_name, user.last_name].filter(Boolean).join(" ").trim() ||
    user.name ||
    user.email ||
    "Utilisateur"
  );
}

function UserModal({ open, title, children, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center px-4">
      <div className="w-full max-w-[620px] rounded-[24px] bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="text-[18px] font-bold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-700 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function UserFormModal({ open, mode, user, onClose, onSaved }) {
  const isEdit = mode === "edit";

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    role: "buyer",
    is_active: true,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setError("");

    if (isEdit && user) {
      setForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        password: "",
        role: user.role || "buyer" ,
        is_active: user.is_active ?? true,
      });
    } else {
      setForm({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        role: "buyer",
        is_active: true,
      });
    }
  }, [open, isEdit, user]);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);

      const payload = {
        first_name: form.first_name || null,
        last_name: form.last_name || null,
        email: form.email,
        role: form.role,
        is_active: !!form.is_active,
      };

      if (!isEdit && form.password) {
        payload.password = form.password;
      }

      if (isEdit) {
        await apiRequest(`/users/${user.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/users", {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            password: form.password,
          }),
        });
      }

      await onSaved();
      onClose();
    } catch (err) {
      setError(err.message || "Impossible d€™enregistrer l€™utilisateur");
    } finally {
      setSaving(false);
    }
  }

  return (
    <UserModal
      open={open}
      title={isEdit ? "Modifier utilisateur" : "Creer utilisateur"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-600 mb-2">Prenom</label>
            <input
              value={form.first_name}
              onChange={(e) => setField("first_name", e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 px-3"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-2">Nom</label>
            <input
              value={form.last_name}
              onChange={(e) => setField("last_name", e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 px-3"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm text-slate-600 mb-2">Email</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 pl-10 pr-3"
              required
            />
          </div>
        </div>

        {!isEdit && (
          <div>
            <label className="block text-sm text-slate-600 mb-2">Mot de passe</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={form.password}
                onChange={(e) => setField("password", e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 pl-10 pr-3"
                required
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-600 mb-2">Role</label>
            <select
              value={form.role}
              onChange={(e) => setField("role", e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 px-3"
            >
              <option value="admin">Admin</option>
              <option value="supervisor">Superviseur</option>
              <option value="seller">Vendeur</option>
              <option value="auctioneer">Huissier</option>
              <option value="buyer">Encherisseur</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-2">Statut</label>
            <button
              type="button"
              onClick={() => setField("is_active", !form.is_active)}
              className="w-full h-11 rounded-xl border border-slate-300 px-3 flex items-center justify-between"
            >
              <span className="text-sm text-slate-700">
                {form.is_active ? "Actif" : "Inactif"}
              </span>
              {form.is_active ? (
                <ToggleRight className="w-5 h-5 text-emerald-600" />
              ) : (
                <ToggleLeft className="w-5 h-5 text-slate-400" />
              )}
            </button>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-600 text-sm">
            {error}
          </div>
        ) : null}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-700"
          >
            Annuler
          </button>

          <button
            type="submit"
            disabled={saving}
            className="h-11 px-5 rounded-xl bg-blue-600 text-white font-semibold"
          >
            {saving ? "Enregistrement..." : isEdit ? "Mettre à jour" : "Creer"}
          </button>
        </div>
      </form>
    </UserModal>
  );
}

function DeleteConfirmModal({ open, user, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open || !user) return null;

  async function handleDelete() {
    try {
      setLoading(true);
      setError("");

      await apiRequest(`/users/${user.id}`, {
        method: "DELETE",
      });

      await onDeleted();
      onClose();
    } catch (err) {
      setError(err.message || "Impossible de supprimer l€™utilisateur");
    } finally {
      setLoading(false);
    }
  }

  return (
    <UserModal open={open} title="Supprimer utilisateur" onClose={onClose}>
      <div className="space-y-5">
        <p className="text-slate-700">
          Confirmer la suppression de <strong>{getUserName(user)}</strong> ?
        </p>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-600 text-sm">
            {error}
          </div>
        ) : null}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-700"
          >
            Annuler
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="h-11 px-5 rounded-xl bg-red-600 text-white font-semibold"
          >
            {loading ? "Suppression..." : "Supprimer"}
          </button>
        </div>
      </div>
    </UserModal>
  );
}

export default function AdminUsersPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);

  async function loadUsers() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/users");
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Impossible de charger les utilisateurs");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function quickChangeRole(user, nextRole) {
    try {
      await apiRequest(`/users/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          role: nextRole,
        }),
      });

      await loadUsers();
    } catch (err) {
      alert(err.message || "Impossible de modifier le role");
    }
  }

  const stats = useMemo(() => {
    const groups = {
      all: users.length,
      admin: 0,
      supervisor: 0,
      seller: 0,

      buyer: 0,
    };

    users.forEach((u) => {
      const role = String(u.role || "").toLowerCase();

      if (role === "admin") groups.admin += 1;
      else if (role === "supervisor") groups.supervisor += 1;
      else if (role === "seller" || role === "vendor") groups.seller += 1;

      else if (role === "buyer" || role === "encherisseur") groups.buyer += 1;
    });

    return groups;
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = search.trim().toLowerCase();
      const role = String(u.role || "").toLowerCase();

      const matchRole =
        roleFilter === "all"
          ? true
          : roleFilter === "seller"
          ? role === "seller" || role === "vendor"

          : roleFilter === "buyer"
          ? role === "buyer" || role === "encherisseur"
          : role === roleFilter;

      const haystack = [
        getUserName(u),
        u.email,
        u.company_name,
        u.role,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchSearch = !q || haystack.includes(q);

      return matchRole && matchSearch;
    });
  }, [users, search, roleFilter]);

  const filters = [
    { key: "all", label: "Tous", icon: UserCheck, count: stats.all },
    { key: "admin", label: "Admins", icon: Shield, count: stats.admin },
    { key: "supervisor", label: "Superviseurs", icon: UserCog, count: stats.supervisor },
    { key: "seller", label: "Vendeurs", icon: Store, count: stats.seller },

    { key: "buyer", label: "Encherisseurs", icon: UserCheck, count: stats.buyer },
  ];

  return (
    <section className="flex-1">
      <div className="rounded-[26px] border border-slate-200 bg-white shadow-sm p-6">
        <div className="mb-5">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 bg-violet-50 text-violet-700 px-4 h-10 text-sm font-medium"
          >
            <Shield className="w-4 h-4" />
            Voir les roles & permissions
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-5">
          {filters.map((item) => {
            const Icon = item.icon;
            const active = roleFilter === item.key;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setRoleFilter(item.key)}
                className={[
                  "inline-flex items-center gap-2 rounded-full px-4 h-10 text-sm font-medium transition border",
                  active
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100",
                ].join(" ")}
              >
                <Icon className="w-4 h-4" />
                {item.label}
                <span className={active ? "bg-white/20 text-white px-2 py-0.5 rounded-full text-xs" : "bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full text-xs"}>
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 mb-5">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, email ou entreprise..."
              className="w-full h-12 rounded-2xl border border-slate-300 bg-white pl-12 pr-4 text-[15px] outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 text-white px-5 h-11 font-semibold hover:bg-blue-700 transition"
          >
            <UserPlus className="w-4 h-4" />
            Creer utilisateur
          </button>
        </div>

        {loading ? (
          <div className="text-slate-500">Chargement...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <div className="space-y-3">
            {filteredUsers.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-slate-500">
                Aucun utilisateur trouver.
              </div>
            ) : (
              filteredUsers.map((user) => {
                const RoleIcon = roleIcon(user.role);

                return (
                  <div
                    key={user.id}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-semibold text-lg shrink-0">
                        {(getUserName(user)[0] || "U").toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <div className="text-[16px] font-semibold text-slate-900">
                          {getUserName(user)}
                        </div>
                        <div className="text-sm text-slate-500 truncate">
                          {user.email || "-"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="flex items-center gap-2">
                        <RoleIcon className="w-4 h-4 text-slate-500" />
                        <select
                          value={user.role || "buyer"}
                          onChange={(e) => quickChangeRole(user, e.target.value)}
                          className={`rounded-xl px-3 h-10 text-sm font-medium outline-none ${getRoleBadgeClass(user.role)}`}
                        >
                          <option value="admin">Admin</option>
                          <option value="supervisor">Superviseur</option>
                          <option value="seller">Vendeur</option>
                          <option value="auctioneer">Huissier</option>
                          <option value="buyer">Encherisseur</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        className="text-slate-400 hover:text-blue-600 transition"
                        title="Modifier"
                        onClick={() => setEditingUser(user)}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        className="text-slate-300 hover:text-red-500 transition"
                        title="Supprimer"
                        onClick={() => setDeletingUser(user)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <UserFormModal
        open={createOpen}
        mode="create"
        user={null}
        onClose={() => setCreateOpen(false)}
        onSaved={loadUsers}
      />

      <UserFormModal
        open={!!editingUser}
        mode="edit"
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onSaved={loadUsers}
      />

      <DeleteConfirmModal
        open={!!deletingUser}
        user={deletingUser}
        onClose={() => setDeletingUser(null)}
        onDeleted={loadUsers}
      />
    </section>
  );
}
