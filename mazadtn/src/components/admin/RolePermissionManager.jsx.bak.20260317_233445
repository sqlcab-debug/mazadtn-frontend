import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Plus, Edit, Trash2, X, Save, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const MODULE_ACTIONS = {
  lots: ["créer", "modifier", "supprimer", "consulter", "approuver"],
  paiements: ["créer", "modifier", "consulter", "rembourser"],
  utilisateurs: ["créer", "modifier", "consulter", "changer_rôle"],
  enchères: ["créer", "modifier", "consulter", "fermer"],
  catégories: ["créer", "modifier", "consulter", "supprimer"],
};

const SYSTEM_ROLES = ["admin", "superviseur", "vendeur", "huissier", "user"];

export default function RolePermissionManager() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRole, setEditingRole] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", permissions: [], color: "bg-slate-100 text-slate-700" });

  useEffect(() => { loadRoles(); }, []);

  async function loadRoles() {
    setLoading(true);
    const allRoles = await base44.entities.Role.list("-created_date", 100);
    setRoles(allRoles);
    setLoading(false);
  }

  function togglePermission(module, action) {
    const perm = `${module}.${action}`;
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter(p => p !== perm)
        : [...prev.permissions, perm]
    }));
  }

  async function saveRole() {
    if (!form.name) { toast.error("Nom requis"); return; }
    try {
      if (editingRole) {
        await base44.entities.Role.update(editingRole.id, {
          name: form.name,
          description: form.description,
          permissions: form.permissions,
          color: form.color,
        });
        setRoles((prev) => prev.map((r) => r.id === editingRole.id ? { ...r, ...form } : r));
        toast.success("Rôle mis à jour");
      } else {
        await base44.entities.Role.create({
          name: form.name,
          description: form.description,
          permissions: form.permissions,
          color: form.color,
          is_system: false,
        });
        toast.success("Rôle créé");
        loadRoles();
      }
      cancelEdit();
    } catch (error) {
      toast.error("Erreur: " + error.message);
    }
  }

  async function deleteRole(role) {
    if (!window.confirm(`Supprimer ${role.name} ? Cette action est irréversible.`)) return;
    try {
      await base44.entities.Role.delete(role.id);
      setRoles((prev) => prev.filter((r) => r.id !== role.id));
      toast.success("Rôle supprimé");
    } catch (error) {
      toast.error("Erreur: " + error.message);
    }
  }

  function openEdit(role) {
    setForm({
      name: role.name,
      description: role.description || "",
      permissions: role.permissions || [],
      color: role.color || "bg-slate-100 text-slate-700",
    });
    setEditingRole(role);
  }

  function cancelEdit() {
    setEditingRole(null);
    setForm({ name: "", description: "", permissions: [], color: "bg-slate-100 text-slate-700" });
  }

  if (loading) return <div className="animate-pulse space-y-3">{[1,2,3].map(i => <div key={i} className="h-14 bg-slate-100 rounded-xl" />)}</div>;

  // Edit form
  if (editingRole !== null) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">
            {editingRole === "new" ? "Créer un rôle" : "Modifier le rôle"}
          </h3>
          <button onClick={cancelEdit}><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        <div className="space-y-4 max-w-2xl">
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Nom du rôle *</label>
            <Input
              placeholder="Ex: Gestionnaire de lots"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl"
            />
          </div>

          <div>
            <label className="text-xs text-slate-500 mb-1 block">Description</label>
            <Input
              placeholder="Description optionnelle"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="rounded-xl"
            />
          </div>

          <div>
            <label className="text-xs text-slate-500 mb-3 block">Permissions</label>
            <div className="space-y-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              {Object.entries(MODULE_ACTIONS).map(([module, actions]) => (
                <div key={module}>
                  <div className="font-semibold text-sm text-slate-700 mb-2 capitalize">{module}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {actions.map((action) => {
                      const perm = `${module}.${action}`;
                      const isChecked = form.permissions.includes(perm);
                      return (
                        <label key={perm} className="flex items-center gap-2 cursor-pointer text-sm">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => togglePermission(module, action)}
                            className="rounded"
                          />
                          <span className="text-slate-600">{action}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={saveRole} className="flex-1 rounded-xl bg-blue-700 hover:bg-blue-800 gap-2">
              <Save className="w-4 h-4" />
              {editingRole === "new" ? "Créer" : "Enregistrer"}
            </Button>
            <Button onClick={cancelEdit} variant="outline" className="rounded-xl">Annuler</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">Gestion des rôles et permissions</h3>
        <Button
          onClick={() => setEditingRole("new")}
          className="rounded-xl bg-blue-700 hover:bg-blue-800 gap-2"
          size="sm"
        >
          <Plus className="w-4 h-4" /> Créer un rôle
        </Button>
      </div>

      <div className="space-y-2">
        {roles.map((role) => (
          <div key={role.id} className="flex items-center gap-3 p-4 rounded-xl border border-slate-100 bg-white hover:border-slate-200">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium text-sm text-slate-900">{role.name}</p>
                {role.is_system && <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">Système</span>}
              </div>
              {role.description && <p className="text-xs text-slate-400">{role.description}</p>}
              <div className="flex flex-wrap gap-1 mt-2">
                {role.permissions?.slice(0, 3).map((perm) => (
                  <span key={perm} className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                    {perm}
                  </span>
                ))}
                {role.permissions?.length > 3 && (
                  <span className="text-[10px] px-2 py-0.5 text-slate-500">+{role.permissions.length - 3}</span>
                )}
              </div>
            </div>

            {!role.is_system && (
              <div className="flex gap-2 flex-shrink-0">
                <Button variant="ghost" size="icon" className="rounded-xl h-8 w-8" onClick={() => openEdit(role)}>
                  <Edit className="w-3.5 h-3.5 text-slate-500" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-xl h-8 w-8"
                  onClick={() => deleteRole(role)}
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-500" />
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}