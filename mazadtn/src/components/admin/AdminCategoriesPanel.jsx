import { ChevronDown, ChevronRight, FolderPlus, Pencil, Power, RotateCcw, Save, X } from "lucide-react";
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

function normalizeRows(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.value)) return data.value;
  return [];
}

function buildTree(rows) {
  const map = new Map();
  const roots = [];

  rows.forEach((r) => {
    map.set(r.id, {
      ...r,
      children: [],
    });
  });

  map.forEach((node) => {
    const parentId = node.parentId || node.parent_id || null;
    if (parentId && map.has(parentId)) {
      map.get(parentId).children.push(node);
    } else {
      roots.push(node);
    }
  });

  const sortNodes = (nodes) => {
    nodes.sort((a, b) => {
      const sa = Number(a.sortOrder ?? a.sort_order ?? 0);
      const sb = Number(b.sortOrder ?? b.sort_order ?? 0);
      if (sa !== sb) return sa - sb;
      return String(a.nameFr || a.name || "").localeCompare(String(b.nameFr || b.name || ""), "fr");
    });
    nodes.forEach((n) => sortNodes(n.children));
  };

  sortNodes(roots);
  return roots;
}

function CategoryFormModal({ open, initialData = null, categories = [], onClose, onSaved }) {
  const isEdit = !!initialData;

  const [form, setForm] = useState({
    name: "",
    nameFr: "",
    code: "",
    parentId: "",
    sortOrder: "0",
    isActive: true,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setError("");

    if (initialData) {
      setForm({
        name: initialData.name || "",
        nameFr: initialData.nameFr || initialData.name_fr || "",
        code: initialData.code || "",
        parentId: initialData.parentId || initialData.parent_id || "",
        sortOrder: String(initialData.sortOrder ?? initialData.sort_order ?? 0),
        isActive: initialData.isActive ?? initialData.is_active ?? true,
      });
    } else {
      setForm({
        name: "",
        nameFr: "",
        code: "",
        parentId: "",
        sortOrder: "0",
        isActive: true,
      });
    }
  }, [open, initialData]);

  if (!open) return null;

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (!form.name.trim() && !form.nameFr.trim()) {
        throw new Error("Le nom ou le nom FR est obligatoire");
      }

      setSaving(true);

      const payload = {
        name: form.name.trim() || form.nameFr.trim(),
        nameFr: form.nameFr.trim() || form.name.trim(),
        code: form.code.trim() || null,
        parentId: form.parentId || null,
        sortOrder: Number(form.sortOrder || 0),
        isActive: !!form.isActive,
      };

      if (isEdit) {
        await apiRequest(`/categories/${initialData.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest(`/categories`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      await onSaved();
      onClose();
    } catch (err) {
      setError(err.message || "Impossible d'enregistrer la catégorie");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center px-4 py-4">
      <div className="w-full max-w-[680px] rounded-[24px] bg-white shadow-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">
            {isEdit ? "Modifier la catégorie" : "Nouvelle catégorie"}
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-600 mb-2">Nom interne</label>
              <input
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-2">Nom affiché (FR)</label>
              <input
                value={form.nameFr}
                onChange={(e) => setField("nameFr", e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-2">Code</label>
              <input
                value={form.code}
                onChange={(e) => setField("code", e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-2">Ordre d'affichage</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setField("sortOrder", e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm text-slate-600 mb-2">Catégorie parente</label>
              <select
                value={form.parentId}
                onChange={(e) => setField("parentId", e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:border-blue-500"
              >
                <option value="">Aucune (catégorie racine)</option>
                {categories
                  .filter((c) => !isEdit || c.id !== initialData?.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameFr || c.name || c.code || c.id}
                    </option>
                  ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setField("isActive", e.target.checked)}
                />
                Catégorie active
              </label>
            </div>
          </div>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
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
              className="h-11 px-5 rounded-xl bg-blue-700 text-white font-semibold inline-flex items-center gap-2 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? "Enregistrement..." : isEdit ? "Mettre à jour" : "Créer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CategoryNode({ node, level = 0, expandedIds, toggleExpand, onEdit, onDisable, onDisableTree, onEnable }) {
  const isExpanded = expandedIds.includes(node.id);
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  const isActive = node.isActive ?? node.is_active ?? true;

  return (
    <div className="space-y-2">
      <div
        className="rounded-2xl border border-slate-200 bg-white px-4 py-3 flex items-center justify-between gap-4"
        style={{ marginLeft: `${level * 18}px` }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => hasChildren && toggleExpand(node.id)}
            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 shrink-0"
          >
            {hasChildren ? (
              isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
            ) : (
              <span className="text-slate-300">•</span>
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="text-[15px] font-semibold text-slate-900">
                {node.nameFr || node.name || "Catégorie"}
              </div>

              <span className={`px-2 py-1 rounded-full text-[11px] font-medium ${isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
                {isActive ? "Active" : "Désactivée"}
              </span>

              {node.code ? (
                <span className="px-2 py-1 rounded-full text-[11px] font-medium bg-blue-100 text-blue-700">
                  {node.code}
                </span>
              ) : null}
            </div>

            <div className="text-sm text-slate-500 mt-1">
              Parent : {node.parentId || node.parent_id ? "Oui" : "Racine"} • Sous-catégories : {node.children?.length || 0}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(node)}
            className="h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm inline-flex items-center gap-2"
          >
            <Pencil className="w-4 h-4" />
            Modifier
          </button>

          {isActive ? (
            <>
              <button
                type="button"
                onClick={() => onDisable(node)}
                className="h-9 px-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-700 text-sm inline-flex items-center gap-2"
              >
                <Power className="w-4 h-4" />
                Désactiver
              </button>

              <button
                type="button"
                onClick={() => onDisableTree(node)}
                className="h-9 px-3 rounded-xl border border-red-300 bg-red-50 text-red-700 text-sm inline-flex items-center gap-2"
              >
                <Power className="w-4 h-4" />
                Désactiver l'arbre
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onEnable(node)}
              className="h-9 px-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-700 text-sm inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Réactiver
            </button>
          )}
        </div>
      </div>

      {hasChildren && isExpanded ? (
        <div className="space-y-2">
          {node.children.map((child) => (
            <CategoryNode
              key={child.id}
              node={child}
              level={level + 1}
              expandedIds={expandedIds}
              toggleExpand={toggleExpand}
              onEdit={onEdit}
              onDisable={onDisable}
              onDisableTree={onDisableTree}
              onEnable={onEnable}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function AdminCategoriesPanel() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openCreate, setOpenCreate] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [expandedIds, setExpandedIds] = useState([]);

  const loadAll = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/categories");
      const rows = normalizeRows(data);
      setCategories(rows);

      const withChildrenParentIds = [...new Set(rows.map((x) => x.parentId || x.parent_id).filter(Boolean))];
      setExpandedIds(withChildrenParentIds);
    } catch (err) {
      setError(err.message || "Impossible de charger les catégories");
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const tree = useMemo(() => buildTree(categories), [categories]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const disableOne = async (node) => {
    const ok = window.confirm(`Désactiver la catégorie "${node.nameFr || node.name}" ?`);
    if (!ok) return;

    try {
      await apiRequest(`/categories/${node.id}/disable`, { method: "POST" });
      await loadAll();
    } catch (err) {
      alert(err.message || "Impossible de désactiver la catégorie");
    }
  };

  const disableTree = async (node) => {
    const ok = window.confirm(`Désactiver "${node.nameFr || node.name}" et toutes ses sous-catégories ?`);
    if (!ok) return;

    try {
      await apiRequest(`/categories/${node.id}/disable-tree`, { method: "POST" });
      await loadAll();
    } catch (err) {
      alert(err.message || "Impossible de désactiver l'arbre");
    }
  };

  const enableOne = async (node) => {
    const ok = window.confirm(`Réactiver la catégorie "${node.nameFr || node.name}" ?`);
    if (!ok) return;

    try {
      await apiRequest(`/categories/${node.id}/enable`, { method: "POST" });
      await loadAll();
    } catch (err) {
      alert(err.message || "Impossible de réactiver la catégorie");
    }
  };

  return (
    <section className="flex-1">
      <div className="rounded-[26px] border border-slate-200 bg-white shadow-sm p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-[18px] font-bold text-slate-900">Gestion des catégories</h2>
            <div className="text-sm text-slate-500 mt-1">
              Ajout, modification, activation et désactivation des catégories et sous-catégories.
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpenCreate(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-700 text-white px-5 h-11 font-semibold hover:bg-blue-800 transition"
          >
            <FolderPlus className="w-4 h-4" />
            Nouvelle catégorie
          </button>
        </div>

        {loading ? (
          <div className="text-slate-500">Chargement...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : !tree.length ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-slate-500">
            Aucune catégorie pour le moment.
          </div>
        ) : (
          <div className="space-y-3">
            {tree.map((node) => (
              <CategoryNode
                key={node.id}
                node={node}
                expandedIds={expandedIds}
                toggleExpand={toggleExpand}
                onEdit={setEditingCategory}
                onDisable={disableOne}
                onDisableTree={disableTree}
                onEnable={enableOne}
              />
            ))}
          </div>
        )}
      </div>

      <CategoryFormModal
        open={openCreate}
        initialData={null}
        categories={categories}
        onClose={() => setOpenCreate(false)}
        onSaved={loadAll}
      />

      <CategoryFormModal
        open={!!editingCategory}
        initialData={editingCategory}
        categories={categories}
        onClose={() => setEditingCategory(null)}
        onSaved={loadAll}
      />
    </section>
  );
}