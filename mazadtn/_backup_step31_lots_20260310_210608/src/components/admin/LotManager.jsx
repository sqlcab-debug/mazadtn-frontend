import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Plus, Trash2, Box, Edit, X, Star, Search, Filter,
  CheckCircle2, Clock, Ban, Archive, ChevronDown, Image as ImageIcon
} from "lucide-react";
import { toast } from "sonner";
import { logActivity } from "../utils/logActivity";
import AISummary from "../common/AISummary";

const GOVERNORATES = ["Tunis","Ariana","Ben Arous","Manouba","Nabeul","Zaghouan","Bizerte","Béja","Jendouba","Le Kef","Siliana","Sousse","Monastir","Mahdia","Sfax","Kairouan","Kasserine","Sidi Bouzid","Gabès","Médenine","Tataouine","Gafsa","Tozeur","Kébili"];

const STATUS_CONFIG = {
  active:    { label: "Actif",     color: "bg-green-100 text-green-700 border-green-200",  icon: CheckCircle2, dot: "bg-green-500" },
  pending:   { label: "En attente",color: "bg-amber-100 text-amber-700 border-amber-200",  icon: Clock,        dot: "bg-amber-400" },
  closed:    { label: "Terminé",   color: "bg-slate-100 text-slate-600 border-slate-200",  icon: Archive,      dot: "bg-slate-400" },
  sold:      { label: "Vendu",     color: "bg-blue-100 text-blue-700 border-blue-200",     icon: CheckCircle2, dot: "bg-blue-500"  },
  cancelled: { label: "Annulé",    color: "bg-red-100 text-red-600 border-red-200",        icon: Ban,          dot: "bg-red-400"  },
  unsold:    { label: "Invendu",   color: "bg-orange-100 text-orange-700 border-orange-200", icon: Ban,        dot: "bg-orange-400" },
};

const EMPTY_FORM = {
  title: "", description: "", reference: "", category_id: "",
  starting_price: "", bid_increment: "100", governorate: "Tunis",
  city: "", condition: "bon", end_date: "", status: "active",
  seller_name: "", tva_applicable: true, frais_acheteur_pct: "0",
  featured: false, images: [], auto_extend_minutes: "0",
  proxy_bid_enabled: true, reserve_price: "",
};

export default function LotManager({ user }) {
  const [lots, setLots] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingLot, setEditingLot] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterFeatured, setFilterFeatured] = useState("all");
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const [lotsData, catsData] = await Promise.all([
      base44.entities.Lot.list("-created_date", 200),
      base44.entities.Category.list("order", 100),
    ]);
    setLots(lotsData);
    setCategories(catsData.filter(c => !c.disabled));
    setLoading(false);
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingLot(null);
    setShowForm(false);
  }

  function openEdit(lot) {
    setForm({
      title: lot.title || "",
      description: lot.description || "",
      reference: lot.reference || "",
      category_id: lot.category_id || "",
      starting_price: lot.starting_price?.toString() || "",
      bid_increment: lot.bid_increment?.toString() || "100",
      governorate: lot.governorate || "Tunis",
      city: lot.city || "",
      condition: lot.condition || "bon",
      end_date: lot.end_date ? new Date(lot.end_date).toISOString().slice(0, 16) : "",
      status: lot.status || "active",
      seller_name: lot.seller_name || "",
      tva_applicable: lot.tva_applicable !== false,
      frais_acheteur_pct: lot.frais_acheteur_pct?.toString() || "0",
      featured: lot.featured || false,
      images: lot.images || [],
      auto_extend_minutes: lot.auto_extend_minutes?.toString() || "0",
      proxy_bid_enabled: lot.proxy_bid_enabled !== false,
      reserve_price: lot.reserve_price?.toString() || "",
    });
    setEditingLot(lot);
    setShowForm(true);
  }

  async function handleImageUpload(e) {
    const files = Array.from(e.target.files);
    for (const file of files) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setForm((prev) => ({ ...prev, images: [...prev.images, file_url] }));
    }
  }

  async function saveLot() {
    if (!form.title || !form.starting_price) {
      toast.error("Titre et prix de départ sont requis");
      return;
    }
    setSaving(true);
    const data = {
      ...form,
      starting_price: Number(form.starting_price),
      current_price: editingLot?.current_price || Number(form.starting_price),
      bid_increment: Number(form.bid_increment),
      frais_acheteur_pct: Number(form.frais_acheteur_pct),
      auto_extend_minutes: Number(form.auto_extend_minutes) || 0,
      proxy_bid_enabled: form.proxy_bid_enabled !== false,
      reserve_price: form.reserve_price !== "" ? Number(form.reserve_price) : null,
      bid_count: editingLot?.bid_count || 0,
    };

    if (editingLot) {
      await base44.entities.Lot.update(editingLot.id, data);
      toast.success("Lot mis Ã  jour");
      await logActivity({ action: "lot_updated", entity_type: "lot", entity_id: editingLot.id, entity_label: data.title, actor: user, details: `Statut: ${data.status}` });
    } else {
      const created = await base44.entities.Lot.create(data);
      toast.success("Lot créé avec succès");
      await logActivity({ action: "lot_created", entity_type: "lot", entity_id: created.id, entity_label: data.title, actor: user, details: `Prix de départ: ${data.starting_price} TND` });
    }
    resetForm();
    setSaving(false);
    loadData();
  }

  async function deleteLot(id) {
    if (!confirm("Supprimer définitivement ce lot ?")) return;
    const lot = lots.find((l) => l.id === id);
    await base44.entities.Lot.delete(id);
    setLots((prev) => prev.filter((l) => l.id !== id));
    toast.success("Lot supprimé");
    await logActivity({ action: "lot_deleted", entity_type: "lot", entity_id: id, entity_label: lot?.title || id, actor: user });
  }

  async function toggleFeatured(lot) {
    const newVal = !lot.featured;
    await base44.entities.Lot.update(lot.id, { featured: newVal });
    setLots(prev => prev.map(l => l.id === lot.id ? { ...l, featured: newVal } : l));
    toast.success(newVal ? "Lot mis Ã  la une" : "Lot retiré de la une");
  }

  async function quickStatus(lot, status) {
    await base44.entities.Lot.update(lot.id, { status });
    setLots(prev => prev.map(l => l.id === lot.id ? { ...l, status } : l));
    toast.success(`Statut changé : ${STATUS_CONFIG[status]?.label}`);
    await logActivity({ action: "lot_updated", entity_type: "lot", entity_id: lot.id, entity_label: lot.title, actor: user, details: `Nouveau statut: ${status}` });
  }

  const filtered = lots.filter(l => {
    const matchSearch = !search || l.title?.toLowerCase().includes(search.toLowerCase()) || l.reference?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || l.status === filterStatus;
    const matchFeatured = filterFeatured === "all" || (filterFeatured === "featured" ? l.featured : !l.featured);
    return matchSearch && matchStatus && matchFeatured;
  });

  const stats = {
    total: lots.length,
    active: lots.filter(l => l.status === "active").length,
    featured: lots.filter(l => l.featured).length,
    sold: lots.filter(l => l.status === "sold").length,
  };

  if (loading) return <div className="animate-pulse space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-slate-100 rounded-xl" />)}</div>;

  return (
    <div>
      {/* Stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label: "Total lots", value: stats.total, color: "text-slate-700" },
          { label: "Actifs", value: stats.active, color: "text-green-600" },
          { label: "Ã€ la une", value: stats.featured, color: "text-amber-500" },
          { label: "Vendus", value: stats.sold, color: "text-blue-600" },
        ].map(s => (
          <div key={s.label} className="bg-slate-50 rounded-xl px-4 py-3 border border-slate-100">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 mb-4 items-center">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un lot..." className="pl-9 rounded-xl" />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-36 rounded-xl">
            <Filter className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous statuts</SelectItem>
            {Object.entries(STATUS_CONFIG).map(([v, c]) => <SelectItem key={v} value={v}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterFeatured} onValueChange={setFilterFeatured}>
          <SelectTrigger className="w-36 rounded-xl"><SelectValue placeholder="Mise en avant" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="featured">Ã€ la une</SelectItem>
            <SelectItem value="normal">Normal</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="rounded-xl bg-blue-700 hover:bg-blue-800 gap-2 ml-auto">
          <Plus className="w-4 h-4" /> Nouveau lot
        </Button>
      </div>

      {/* Lots list */}
      <div className="space-y-2.5">
        {filtered.map((lot) => {
          const sc = STATUS_CONFIG[lot.status] || STATUS_CONFIG.active;
          return (
            <div key={lot.id} className="bg-white rounded-xl border border-slate-100 p-3.5 flex items-center gap-3 hover:shadow-sm transition">
              {/* Thumbnail */}
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                {lot.images?.[0] ? (
                  <img src={lot.images[0]} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-5 h-5 text-slate-300" /></div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="font-medium text-sm text-slate-900 truncate max-w-[200px]">{lot.title}</p>
                  {lot.featured && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 flex-shrink-0" />}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {lot.reference && <span className="mr-2">Réf: {lot.reference}</span>}
                  {lot.governorate} €¢ {lot.bid_count || 0} enchères
                </p>
              </div>

              {/* Price */}
              <p className="text-sm font-bold text-blue-900 flex-shrink-0 hidden sm:block">
                {(lot.current_price || lot.starting_price || 0).toLocaleString("fr-TN")} TND
              </p>

              {/* Status badge with quick change */}
              <div className="flex-shrink-0 hidden sm:block">
                <div className="relative group">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer ${sc.color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                    {sc.label}
                    <ChevronDown className="w-3 h-3" />
                  </span>
                  <div className="absolute right-0 top-full mt-1 w-36 bg-white rounded-xl border border-slate-200 shadow-lg z-10 hidden group-hover:block py-1">
                    {Object.entries(STATUS_CONFIG).map(([v, c]) => (
                      <button key={v} onClick={() => quickStatus(lot, v)} className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-50 text-left ${lot.status === v ? "font-semibold" : ""}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} /> {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => toggleFeatured(lot)}
                  title={lot.featured ? "Retirer de la une" : "Mettre Ã  la une"}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg transition ${lot.featured ? "text-amber-400 hover:bg-amber-50" : "text-slate-300 hover:bg-slate-100 hover:text-amber-400"}`}
                >
                  <Star className={`w-4 h-4 ${lot.featured ? "fill-amber-400" : ""}`} />
                </button>
                <button onClick={() => openEdit(lot)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition text-slate-500">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => deleteLot(lot.id)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 transition text-red-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <Box className="w-10 h-10 mx-auto mb-3 text-slate-200" />
            <p className="text-sm">Aucun lot trouvé</p>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-6 overflow-y-auto pb-10">
          <div className="bg-white rounded-2xl w-full max-w-2xl mx-4 shadow-2xl">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-lg font-bold">{editingLot ? "Modifier le lot" : "Créer un lot"}</h2>
              <button onClick={resetForm} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Featured toggle */}
              <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl border border-amber-100">
                <Star className={`w-5 h-5 ${form.featured ? "text-amber-400 fill-amber-400" : "text-slate-400"}`} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">Mettre Ã  la une</p>
                  <p className="text-xs text-slate-500">Apparaît en section "Lots Ã  la une" sur l'accueil</p>
                </div>
                <button
                  onClick={() => setForm(f => ({ ...f, featured: !f.featured }))}
                  className={`w-12 h-6 rounded-full transition-colors relative ${form.featured ? "bg-amber-400" : "bg-slate-200"}`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.featured ? "translate-x-6" : "translate-x-0.5"}`} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 mb-1 block">Titre *</label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl" placeholder="Ex: Véhicule Peugeot 308 2019" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Référence</label>
                  <Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} className="rounded-xl" placeholder="Ex: MZD-2024-001" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Vendeur</label>
                  <Input value={form.seller_name} onChange={(e) => setForm({ ...form, seller_name: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Prix de départ (TND) *</label>
                  <Input type="number" value={form.starting_price} onChange={(e) => setForm({ ...form, starting_price: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Pas d'enchère (TND)</label>
                  <Input type="number" value={form.bid_increment} onChange={(e) => setForm({ ...form, bid_increment: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Catégorie</label>
                  <Select value={form.category_id} onValueChange={(v) => setForm({ ...form, category_id: v })}>
                    <SelectTrigger className="rounded-xl"><SelectValue placeholder="Choisir..." /></SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Gouvernorat</label>
                  <Select value={form.governorate} onValueChange={(v) => setForm({ ...form, governorate: v })}>
                    <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {GOVERNORATES.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Ville</label>
                  <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Ã‰tat</label>
                  <Select value={form.condition} onValueChange={(v) => setForm({ ...form, condition: v })}>
                    <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="neuf">Neuf</SelectItem>
                      <SelectItem value="tres_bon">Très bon</SelectItem>
                      <SelectItem value="bon">Bon</SelectItem>
                      <SelectItem value="moyen">Moyen</SelectItem>
                      <SelectItem value="a_reparer">Ã€ réparer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Statut</label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                    <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(STATUS_CONFIG).map(([v, c]) => (
                        <SelectItem key={v} value={v}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 mb-1 block flex items-center gap-1.5">
                    <span>ðŸ”’ Prix de réserve (TND) €” confidentiel</span>
                  </label>
                  <Input
                    type="number"
                    value={form.reserve_price}
                    onChange={(e) => setForm({ ...form, reserve_price: e.target.value })}
                    className="rounded-xl"
                    placeholder="Laisser vide = pas de réserve"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Invisible pour les enchérisseurs. Si le prix final est inférieur, le lot sera marqué "Invendu".</p>
                </div>
                <div>
                   <label className="text-xs text-slate-500 mb-1 block">Date de fin *</label>
                   <Input type="datetime-local" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Prolongation auto (minutes)</label>
                  <Input
                    type="number" min="0" max="60" step="1"
                    value={form.auto_extend_minutes}
                    onChange={(e) => setForm({ ...form, auto_extend_minutes: e.target.value })}
                    className="rounded-xl"
                    placeholder="0 = désactivé"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Si une enchère est placée dans les X dernières minutes, la fin est repoussée de X min.</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Frais acheteur (%)</label>
                  <Input type="number" min="0" max="100" step="0.1" value={form.frais_acheteur_pct} onChange={(e) => setForm({ ...form, frais_acheteur_pct: e.target.value })} className="rounded-xl" />
                </div>
                <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div className="flex-1">
                    <p className="text-xs font-medium text-slate-700">TVA applicable (19%)</p>
                  </div>
                  <button
                    onClick={() => setForm(f => ({ ...f, tva_applicable: !f.tva_applicable }))}
                    className={`w-10 h-5 rounded-full transition-colors relative ${form.tva_applicable ? "bg-blue-600" : "bg-slate-300"}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.tva_applicable ? "translate-x-5" : "translate-x-0.5"}`} />
                  </button>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div className="flex-1">
                    <p className="text-xs font-medium text-slate-700">Enchères automatiques (proxy)</p>
                    <p className="text-[10px] text-slate-400">Permettre aux enchérisseurs de définir un montant maximum</p>
                  </div>
                  <button
                    onClick={() => setForm(f => ({ ...f, proxy_bid_enabled: !f.proxy_bid_enabled }))}
                    className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${form.proxy_bid_enabled !== false ? "bg-blue-600" : "bg-slate-300"}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.proxy_bid_enabled !== false ? "translate-x-5" : "translate-x-0.5"}`} />
                  </button>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 mb-1 block">Description</label>
                  <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="rounded-xl" />
                  <AISummary text={form.description} />
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 mb-1 block">Images</label>
                  <label className="flex items-center gap-2 cursor-pointer border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl px-4 py-3 text-sm text-slate-500 transition w-fit">
                    <ImageIcon className="w-4 h-4" /> Ajouter des images
                    <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                  </label>
                  {form.images.length > 0 && (
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {form.images.map((img, i) => (
                        <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-200">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                          <button
                            onClick={() => setForm((prev) => ({ ...prev, images: prev.images.filter((_, j) => j !== i) }))}
                            className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] leading-none"
                          >Ã—</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 flex gap-3">
              <Button onClick={saveLot} disabled={saving} className="flex-1 rounded-xl bg-blue-700 hover:bg-blue-800 py-2.5">
                {saving ? "Enregistrement..." : editingLot ? "Mettre Ã  jour" : "Créer le lot"}
              </Button>
              <Button onClick={resetForm} variant="outline" className="rounded-xl px-5">Annuler</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}