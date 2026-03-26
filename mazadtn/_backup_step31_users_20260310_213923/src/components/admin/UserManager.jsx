import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Users, Store, Search, Edit, X, Save, Plus, UserX, UserCheck, Shield, Gavel, ChevronDown, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import RolesPermissionsPanel from "./RolesPermissionsPanel";
import TaxCardExtractor from "../seller/TaxCardExtractor";
import TermsModal from "./TermsModal";

const ROLES = [
  { value: "admin", label: "Administrateur", color: "bg-purple-100 text-purple-700" },
  { value: "superviseur", label: "Superviseur", color: "bg-blue-100 text-blue-700" },
  { value: "vendeur", label: "Vendeur", color: "bg-amber-100 text-amber-700" },
  { value: "huissier", label: "Huissier de justice", color: "bg-indigo-100 text-indigo-700" },
  { value: "user", label: "Enchérisseur", color: "bg-green-100 text-green-700" },
];

const ROLE_TABS = [
  { key: "all", label: "Tous", icon: Users },
  { key: "admin", label: "Admins", icon: Shield },
  { key: "superviseur", label: "Superviseurs", icon: Users },
  { key: "vendeur", label: "Vendeurs", icon: Store },
  { key: "huissier", label: "Huissiers", icon: Gavel },
  { key: "user", label: "Enchérisseurs", icon: Gavel },
];

const EMPTY_FORM = { email: "", full_name: "", role: "user", phone: "", company: "", disabled: false, secondary_roles: [] };

export default function UserManager() {
   const [users, setUsers] = useState([]);
   const [loading, setLoading] = useState(true);
   const [search, setSearch] = useState("");
   const [activeTab, setActiveTab] = useState("all");
   const [showPermissions, setShowPermissions] = useState(false);

   const [editingUser, setEditingUser] = useState(null); // null=list, "new"=create, obj=edit
   const [form, setForm] = useState(EMPTY_FORM);
   const [saving, setSaving] = useState(false);
   const [showTermsModal, setShowTermsModal] = useState(false);
   const [pendingUserData, setPendingUserData] = useState(null);

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    setLoading(true);
    const allUsers = await base44.entities.User.list("-created_date", 300);
    setUsers(allUsers);
    setLoading(false);
  }

  async function toggleDisabled(user) {
     const newVal = !user.disabled;
     await base44.entities.User.update(user.id, { disabled: newVal });
     setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, disabled: newVal } : u));
     toast.success(newVal ? `${user.full_name || user.email} désactivé` : `${user.full_name || user.email} réactivé`);
   }

   async function deleteUser(user) {
     if (!window.confirm(`ÃŠtes-vous sûr de vouloir supprimer ${user.full_name || user.email} ? Cette action est irréversible.`)) return;
     await base44.entities.User.delete(user.id);
     setUsers((prev) => prev.filter((u) => u.id !== user.id));
     toast.success(`${user.full_name || user.email} supprimé`);
   }

  async function changeRole(user, newRole) {
    await base44.entities.User.update(user.id, { role: newRole });
    setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, role: newRole } : u));
    const roleLabel = ROLES.find(r => r.value === newRole)?.label || newRole;
    toast.success(`Rôle changé †’ ${roleLabel}`);
  }

  async function addSecondaryRole(user, role) {
    const updated = [...(user.secondary_roles || []), role];
    await base44.entities.User.update(user.id, { secondary_roles: updated });
    setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, secondary_roles: updated } : u));
    toast.success(`Rôle secondaire ajouté`);
  }

  async function removeSecondaryRole(user, role) {
    const updated = (user.secondary_roles || []).filter(r => r !== role);
    await base44.entities.User.update(user.id, { secondary_roles: updated });
    setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, secondary_roles: updated } : u));
    toast.success(`Rôle secondaire supprimé`);
  }

  function openEdit(user) {
    setForm({
      email: user.email || "",
      full_name: user.full_name || "",
      role: user.role || "user",
      phone: user.phone || "",
      company: user.company || "",
      disabled: user.disabled || false,
      secondary_roles: user.secondary_roles || []
    });
    setEditingUser(user);
  }

  function openNew() {
    setForm(EMPTY_FORM);
    setEditingUser("new");
  }

  function cancelEdit() {
    setEditingUser(null);
    setForm(EMPTY_FORM);
  }

  function handleSaveClick() {
     if (!form.email) { toast.error("Email requis"); return; }
     const isNewUser = editingUser === "new";

     if (isNewUser) {
       // Show terms modal before creating new user
       setPendingUserData(form);
       setShowTermsModal(true);
     } else {
       // For existing users, save directly
       saveUserData(form, false);
     }
   }

  async function saveUserData(userData, isNewUser) {
     setSaving(true);
     try {
       if (isNewUser) {
         // Create user with role immediately
         await base44.users.inviteUser(userData.email, userData.role);
         // Add new user to list immediately
         const newUser = {
           id: userData.email, // Temporary ID
           email: userData.email,
           full_name: userData.full_name || "",
           role: userData.role,
           phone: userData.phone || "",
           company: userData.company || "",
           disabled: false,
           secondary_roles: userData.secondary_roles || [],
           created_date: new Date().toISOString(),
           terms_accepted: true,
         };
         setUsers((prev) => [newUser, ...prev]);
         toast.success(`Utilisateur créé: ${userData.email} en tant que ${roleConfig(userData.role).label}`);
         cancelEdit();
       } else {
         await base44.entities.User.update(editingUser.id, {
           full_name: userData.full_name,
           role: userData.role,
           phone: userData.phone,
           company: userData.company,
           disabled: userData.disabled,
           secondary_roles: userData.secondary_roles,
         });
         setUsers((prev) => prev.map((u) => u.id === editingUser.id ? { ...u, ...userData } : u));
         toast.success("Utilisateur mis Ã  jour");
         cancelEdit();
       }
     } catch (error) {
       console.error("Erreur saveUserData:", error);
       toast.error("Erreur: " + error.message);
     } finally {
       setSaving(false);
     }
   }

  const roleConfig = (role) => ROLES.find(r => r.value === role) || { label: role || "user", color: "bg-slate-100 text-slate-600" };

  const filtered = users.filter((u) => {
    const userRole = u.role || "user";
    const matchRole = activeTab === "all" || userRole === activeTab;
    const matchSearch = !search || u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()) || u.company?.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const countByRole = (role) => {
    if (role === "all") return users.length;
    return users.filter(u => (u.role || "user") === role).length;
  };

  if (loading) return <div className="animate-pulse space-y-3">{[1,2,3].map(i => <div key={i} className="h-14 bg-slate-100 rounded-xl" />)}</div>;

  // Edit / Create form
  if (editingUser !== null) {
    return (
      <div>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-slate-800">
            {editingUser === "new" ? "Inviter un utilisateur" : "Modifier l'utilisateur"}
          </h3>
          <button onClick={cancelEdit}><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        <div className="space-y-4 max-w-lg">
          {editingUser === "new" ? (
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Email *</label>
              <Input type="email" placeholder="email@exemple.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl" />
              <p className="text-[10px] text-slate-400 mt-1">Un email d'invitation sera envoyé Ã  cette adresse</p>
            </div>
          ) : (
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Email</label>
              <Input value={form.email} disabled className="rounded-xl bg-slate-50 text-slate-400" />
            </div>
          )}

          {editingUser !== "new" && (
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Nom complet</label>
              <Input placeholder="Nom et prénom" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="rounded-xl" />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Rôle</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Téléphone</label>
              <Input placeholder="+216 XX XXX XXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl" />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 mb-1 block">Entreprise / Organisme</label>
            <Input placeholder="Optionnel" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="rounded-xl" />
          </div>

          {editingUser === "new" && (["vendeur", "huissier"].includes(form.role)) && (
            <div>
              <TaxCardExtractor
                onExtracted={(data) => {
                  setForm((prev) => ({
                    ...prev,
                    full_name: data.company_name || prev.full_name,
                    company: data.company_name || prev.company,
                  }));
                }}
              />
            </div>
          )}

          {editingUser !== "new" && (
            <>
              <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-sm text-slate-600 flex-1">Compte actif</span>
                <div onClick={() => setForm({ ...form, disabled: !form.disabled })} className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${form.disabled ? "bg-red-400" : "bg-green-500"}`}>
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.disabled ? "translate-x-0.5" : "translate-x-5"}`} />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-500 mb-2 block">Rôles secondaires (optionnel)</label>
                <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  {form.secondary_roles.map((role, idx) => (
                    <div key={idx} className="flex items-center justify-between px-3 py-2 bg-white rounded-lg border border-slate-200">
                      <span className="text-sm text-slate-600">{role}</span>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, secondary_roles: form.secondary_roles.filter((_, i) => i !== idx) })}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <select
                    onChange={(e) => {
                      if (e.target.value && !form.secondary_roles.includes(e.target.value)) {
                        setForm({ ...form, secondary_roles: [...form.secondary_roles, e.target.value] });
                        e.target.value = "";
                      }
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">+ Ajouter un rôle secondaire</option>
                    {ROLES.filter(r => r.value !== form.role && !form.secondary_roles.includes(r.value)).map(r => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="flex gap-3 pt-2">
            <Button onClick={handleSaveClick} disabled={saving} className="flex-1 rounded-xl bg-blue-700 hover:bg-blue-800 gap-2 disabled:opacity-50">
              <Save className="w-4 h-4" />
              {saving ? "Création..." : (editingUser === "new" ? "Créer utilisateur" : "Enregistrer")}
            </Button>
            <Button onClick={cancelEdit} variant="outline" className="rounded-xl" disabled={saving}>Annuler</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <TermsModal 
        isOpen={showTermsModal}
        userEmail={pendingUserData?.email}
        onAccept={() => {
          setShowTermsModal(false);
          saveUserData(pendingUserData, true);
          setPendingUserData(null);
        }}
        onCancel={() => {
          setShowTermsModal(false);
          setPendingUserData(null);
        }}
      />

      {/* Permissions toggle */}
      <button onClick={() => setShowPermissions(!showPermissions)} className="mb-4 flex items-center gap-2 text-sm text-purple-700 bg-purple-50 border border-purple-200 rounded-xl px-4 py-2 hover:bg-purple-100 transition">
        <Shield className="w-4 h-4" />
        {showPermissions ? "Masquer les permissions" : "Voir les rôles & permissions"}
        <ChevronDown className={`w-3 h-3 transition-transform ${showPermissions ? "rotate-180" : ""}`} />
      </button>

      {showPermissions && (
        <div className="mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <RolesPermissionsPanel />
        </div>
      )}

      {/* Role tabs */}
      <div className="flex gap-1.5 mb-4 flex-wrap">
        {ROLE_TABS.map((tab) => {
          const Icon = tab.icon;
          const count = countByRole(tab.key);
          return (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${activeTab === tab.key ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
              <span className={`text-[10px] px-1.5 rounded-full ${activeTab === tab.key ? "bg-white/20" : "bg-slate-200"}`}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Search + invite */}
      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Rechercher par nom, email ou entreprise..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <Button onClick={openNew} size="sm" className="rounded-xl bg-blue-700 hover:bg-blue-800 gap-2 flex-shrink-0">
          <Plus className="w-4 h-4" /> Créer utilisateur
        </Button>
      </div>

      {/* User list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">Aucun utilisateur trouvé</div>
        ) : (
          filtered.map((u) => {
            const rc = roleConfig(u.role);
            return (
              <div key={u.id} className={`flex items-center gap-3 p-3.5 rounded-xl border transition ${u.disabled ? "bg-red-50 border-red-200" : "bg-white border-slate-100 hover:border-slate-200"}`}>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${u.disabled ? "bg-red-100 text-red-500" : "bg-blue-100 text-blue-700"}`}>
                  {(u.full_name || u.email || "?")[0].toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-slate-900 truncate">{u.full_name || <span className="text-slate-400">€”</span>}</p>
                  <p className="text-xs text-slate-400 truncate">{u.email}</p>
                  {u.company && <p className="text-xs text-amber-600 truncate">{u.company}</p>}
                </div>

                {/* Role selector inline */}
                <div className="hidden sm:block flex-shrink-0">
                  <select
                    value={u.role || "user"}
                    onChange={(e) => changeRole(u, e.target.value)}
                    className={`text-[11px] font-semibold px-2 py-1 rounded-lg border cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-400 ${rc.color} border-transparent`}
                  >
                    {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </div>

                {u.disabled && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-600 flex-shrink-0">Désactivé</span>
                )}

                <div className="flex gap-1 flex-shrink-0">
                   <Button variant="ghost" size="icon" className="rounded-xl h-8 w-8" onClick={() => openEdit(u)}>
                     <Edit className="w-3.5 h-3.5 text-slate-500" />
                   </Button>
                   <Button variant="ghost" size="icon" className="rounded-xl h-8 w-8" onClick={() => toggleDisabled(u)}>
                     {u.disabled ? <UserCheck className="w-3.5 h-3.5 text-green-500" /> : <UserX className="w-3.5 h-3.5 text-red-400" />}
                   </Button>
                   <Button 
                     variant="ghost" 
                     size="icon" 
                     className="rounded-xl h-8 w-8" 
                     onClick={() => deleteUser(u)}
                     disabled={["vendeur", "huissier"].includes(u.role)}
                     title={["vendeur", "huissier"].includes(u.role) ? "Impossible de supprimer un vendeur/huissier avec des lots actifs" : "Supprimer"}
                   >
                     <Trash2 className={`w-3.5 h-3.5 ${["vendeur", "huissier"].includes(u.role) ? "text-slate-300" : "text-red-500"}`} />
                   </Button>
                 </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}