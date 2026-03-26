import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Store, Plus, Edit, X, Search, UserX, UserCheck, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const EMPTY_FORM = {
  full_name: "",
  email: "",
  role: "vendeur",
  phone: "",
  company: "",
  address: "",
  disabled: false,
};

export default function SellerManager() {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingSeller, setEditingSeller] = useState(null); // null = list, "new" = create, object = edit
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => { loadSellers(); }, []);

  async function loadSellers() {
    setLoading(true);
    const all = await base44.entities.User.list("-created_date", 200);
    setSellers(all.filter((u) => u.role === "vendeur" || u.role === "superviseur"));
    setLoading(false);
  }

  function openNew() {
    setForm(EMPTY_FORM);
    setEditingSeller("new");
  }

  function openEdit(seller) {
    setForm({
      full_name: seller.full_name || "",
      email: seller.email || "",
      role: seller.role || "vendeur",
      phone: seller.phone || "",
      company: seller.company || "",
      address: seller.address || "",
      disabled: seller.disabled || false,
    });
    setEditingSeller(seller);
  }

  function cancel() {
    setEditingSeller(null);
    setForm(EMPTY_FORM);
  }

  async function saveSeller() {
    if (editingSeller === "new") {
      // Invite the new seller
      await base44.users.inviteUser(form.email, form.role);
      toast.success(`Invitation envoyée à ${form.email}`);
    } else {
      const updates = {
        full_name: form.full_name,
        role: form.role,
        phone: form.phone,
        company: form.company,
        address: form.address,
        disabled: form.disabled,
      };
      await base44.entities.User.update(editingSeller.id, updates);
      toast.success("Vendeur mis à jour");
    }
    cancel();
    loadSellers();
  }

  async function toggleDisabled(seller) {
    const newVal = !seller.disabled;
    await base44.entities.User.update(seller.id, { disabled: newVal });
    setSellers((prev) => prev.map((s) => s.id === seller.id ? { ...s, disabled: newVal } : s));
    toast.success(newVal ? "Compte désactivé" : "Compte activé");
  }

  const filtered = sellers.filter((s) =>
    !search ||
    s.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase()) ||
    s.company?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="animate-pulse space-y-3">{[1,2,3].map(i => <div key={i} className="h-14 bg-slate-100 rounded-xl" />)}</div>;

  // Form view
  if (editingSeller !== null) {
    return (
      <div>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-slate-800">
            {editingSeller === "new" ? "Inviter un nouveau vendeur" : "Modifier le vendeur"}
          </h3>
          <button onClick={cancel}><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        <div className="space-y-4">
          {editingSeller === "new" ? (
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Email *</label>
              <Input
                type="email"
                placeholder="email@exemple.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="rounded-xl"
              />
              <p className="text-[10px] text-slate-400 mt-1">Un email d'invitation sera envoyé à cette adresse</p>
            </div>
          ) : (
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Email</label>
              <Input value={form.email} disabled className="rounded-xl bg-slate-50 text-slate-400" />
            </div>
          )}

          <div>
            <label className="text-xs text-slate-500 mb-1 block">Nom complet</label>
            <Input
              placeholder="Nom et prénom"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="rounded-xl"
              disabled={editingSeller === "new"}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Rôle</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="vendeur">Vendeur</option>
                <option value="superviseur">Superviseur</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Téléphone</label>
              <Input
                placeholder="+216 XX XXX XXX"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 mb-1 block">Entreprise / Organisme</label>
            <Input
              placeholder="Nom de la société ou organisme"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="rounded-xl"
            />
          </div>

          <div>
            <label className="text-xs text-slate-500 mb-1 block">Adresse</label>
            <Input
              placeholder="Adresse complète"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="rounded-xl"
            />
          </div>

          {editingSeller !== "new" && (
            <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
              <span className="text-sm text-slate-600 flex-1">Compte actif</span>
              <div
                onClick={() => setForm({ ...form, disabled: !form.disabled })}
                className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${form.disabled ? "bg-red-400" : "bg-green-500"}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.disabled ? "translate-x-0.5" : "translate-x-5"}`} />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button onClick={saveSeller} className="flex-1 rounded-xl bg-blue-700 hover:bg-blue-800 gap-2">
              <Save className="w-4 h-4" />
              {editingSeller === "new" ? "Envoyer l'invitation" : "Enregistrer"}
            </Button>
            <Button onClick={cancel} variant="outline" className="rounded-xl">Annuler</Button>
          </div>
        </div>
      </div>
    );
  }

  // List view
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-800">Vendeurs ({sellers.length})</h3>
        <Button onClick={openNew} size="sm" className="rounded-xl bg-blue-700 hover:bg-blue-800 gap-2">
          <Plus className="w-4 h-4" /> Nouveau vendeur
        </Button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Rechercher par nom, email ou entreprise..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">
            <Store className="w-8 h-8 mx-auto mb-2 text-slate-200" />
            Aucun vendeur trouvé
          </div>
        ) : (
          filtered.map((seller) => (
            <div
              key={seller.id}
              className={`flex items-center gap-4 p-4 rounded-xl border transition ${seller.disabled ? "bg-red-50 border-red-200" : "bg-white border-slate-100"}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${seller.disabled ? "bg-red-100 text-red-500" : "bg-amber-100 text-amber-700"}`}>
                {(seller.full_name || seller.email || "?")[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-900 truncate">{seller.full_name || "€”"}</p>
                <p className="text-xs text-slate-400 truncate">{seller.email}</p>
                {seller.company && <p className="text-xs text-amber-600 truncate">{seller.company}</p>}
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${
                seller.role === "superviseur" ? "bg-purple-100 text-purple-700" : "bg-amber-100 text-amber-700"
              }`}>
                {seller.role}
              </span>
              {seller.disabled && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-600 flex-shrink-0">Désactivé</span>
              )}
              <div className="flex gap-1 flex-shrink-0">
                <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => openEdit(seller)}>
                  <Edit className="w-4 h-4 text-slate-500" />
                </Button>
                <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => toggleDisabled(seller)}>
                  {seller.disabled
                    ? <UserCheck className="w-4 h-4 text-green-500" />
                    : <UserX className="w-4 h-4 text-red-400" />
                  }
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}