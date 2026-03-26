import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Package, Edit, X, Gavel, TrendingUp, Clock, FileSpreadsheet, Trophy, BadgeCheck } from "lucide-react";
import { toast } from "sonner";
import ImportLotsModal from "../components/seller/ImportLotsModal";

const GOVERNORATES = ["Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan", "Bizerte", "Béja", "Jendouba", "Le Kef", "Siliana", "Sousse", "Monastir", "Mahdia", "Sfax", "Kairouan", "Kasserine", "Sidi Bouzid", "Gabès", "Médenine", "Tataouine", "Gafsa", "Tozeur", "Kébili"];
const CATEGORIES = ["transport", "agriculture", "multimedia", "mobilier", "engins-btp", "vehicules-legers", "sport-loisirs"];
const CATEGORY_LABELS = { transport: "Transport", agriculture: "Agriculture", multimedia: "Multimédia", mobilier: "Mobilier", "engins-btp": "Engins BTP", "vehicules-legers": "Véhicules légers", "sport-loisirs": "Sport & Loisirs" };

const EMPTY_FORM = {
  title: "", description: "", reference: "", category_id: "transport",
  starting_price: "", bid_increment: "100", governorate: "Tunis",
  city: "", condition: "bon", end_date: "", status: "pending",
  tva_applicable: true, frais_acheteur_pct: "0", images: [], reserve_price: "",
};

export default function SellerSpace() {
  const [user, setUser] = useState(null);
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editingLot, setEditingLot] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const userData = await base44.auth.me().catch(() => null);
    if (!userData) { base44.auth.redirectToLogin(); return; }
    if (userData.role !== "vendeur" && userData.role !== "admin") {
      window.location.href = "/";
      return;
    }
    setUser(userData);
    // Each seller only sees their own lots (filtered by created_by)
    const lotsData = await base44.entities.Lot.filter({ created_by: userData.email }, "-created_date", 100);
    setLots(lotsData);
    setLoading(false);
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingLot(null);
    setShowForm(false);
  }

  function editLot(lot) {
    setForm({
      title: lot.title || "",
      description: lot.description || "",
      reference: lot.reference || "",
      category_id: lot.category_id || "transport",
      starting_price: lot.starting_price?.toString() || "",
      bid_increment: lot.bid_increment?.toString() || "100",
      governorate: lot.governorate || "Tunis",
      city: lot.city || "",
      condition: lot.condition || "bon",
      end_date: lot.end_date ? new Date(lot.end_date).toISOString().slice(0, 16) : "",
      status: lot.status || "active",
      tva_applicable: lot.tva_applicable !== false,
      frais_acheteur_pct: lot.frais_acheteur_pct?.toString() || "0",
      images: lot.images || [],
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
    if (!form.title || !form.starting_price || !form.end_date) {
      toast.error("Veuillez remplir les champs obligatoires (titre, prix, date de fin)");
      return;
    }
    const data = {
      ...form,
      starting_price: Number(form.starting_price),
      current_price: editingLot?.current_price || Number(form.starting_price),
      bid_increment: Number(form.bid_increment),
      frais_acheteur_pct: Number(form.frais_acheteur_pct),
      reserve_price: form.reserve_price !== "" ? Number(form.reserve_price) : null,
      bid_count: editingLot?.bid_count || 0,
      seller_name: user.seller_name || user.full_name,
    };
    if (editingLot) {
      await base44.entities.Lot.update(editingLot.id, data);
      toast.success("Lot mis à jour !");
    } else {
      await base44.entities.Lot.create(data);
      toast.success("Lot créé avec succès !");
    }
    resetForm();
    const lotsData = await base44.entities.Lot.filter({ created_by: user.email }, "-created_date", 100);
    setLots(lotsData);
  }

  async function deleteLot(id) {
    if (!confirm("Supprimer ce lot ?")) return;
    await base44.entities.Lot.delete(id);
    setLots((prev) => prev.filter((l) => l.id !== id));
    toast.success("Lot supprimé");
  }

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-8"><div className="h-8 bg-slate-100 rounded w-48 animate-pulse" /></div>;

  const activeLots = lots.filter((l) => l.status === "active");
  const soldLots = lots.filter((l) => l.status === "sold");
  const totalBids = lots.reduce((s, l) => s + (l.bid_count || 0), 0);
  // Montant total vendu HT (prix final sans frais acheteur ni TVA)
  const totalRevenueHT = soldLots.reduce((s, l) => {
    const price = l.current_price || 0;
    const frais = (l.frais_acheteur_pct || 0) / 100;
    const tva = l.tva_applicable ? 0.19 : 0;
    // Prix HT hors commission = prix / (1 + frais + tva)
    const priceHT = price / (1 + frais + tva);
    return s + priceHT;
  }, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Espace Vendeur</h1>
        <p className="text-slate-500 text-sm mt-1">
          Bienvenue, <strong>{user?.seller_name || user?.full_name}</strong> €” gérez vos lots et ventes
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 text-center">
          <Package className="w-6 h-6 text-blue-700 mx-auto mb-2" />
          <p className="text-2xl font-bold text-slate-900">{lots.length}</p>
          <p className="text-xs text-slate-500">Total des lots</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5 text-center">
          <Clock className="w-6 h-6 text-green-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-slate-900">{activeLots.length}</p>
          <p className="text-xs text-slate-500">Lots actifs</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5 text-center">
          <Gavel className="w-6 h-6 text-amber-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-slate-900">{totalBids}</p>
          <p className="text-xs text-slate-500">Enchères reçues</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5 text-center">
          <Trophy className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-slate-900">{soldLots.length}</p>
          <p className="text-xs text-slate-500">Lots vendus</p>
        </div>
      </div>

      {/* Lots vendus + montant total */}
      {soldLots.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-emerald-800 flex items-center gap-2">
              <BadgeCheck className="w-5 h-5" /> Lots vendus
            </h2>
            <div className="text-right">
              <p className="text-xs text-emerald-600">Montant total HT (hors commission MazadTN)</p>
              <p className="text-2xl font-bold text-emerald-700">{totalRevenueHT.toLocaleString("fr-TN", { maximumFractionDigits: 0 })} TND</p>
            </div>
          </div>
          <div className="space-y-2">
            {soldLots.map((lot) => {
              const price = lot.current_price || 0;
              const frais = (lot.frais_acheteur_pct || 0) / 100;
              const tva = lot.tva_applicable ? 0.19 : 0;
              const priceHT = price / (1 + frais + tva);
              return (
                <div key={lot.id} className="bg-white rounded-xl p-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                    {lot.images?.[0] ? (
                      <img src={lot.images[0]} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><Package className="w-4 h-4 text-slate-300" /></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{lot.title}</p>
                    <p className="text-xs text-slate-400">Prix adjugé : {price.toLocaleString("fr-TN")} TND</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-emerald-700">{priceHT.toLocaleString("fr-TN", { maximumFractionDigits: 0 })} TND</p>
                    <p className="text-[10px] text-slate-400">HT hors commission</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <h2 className="text-lg font-semibold text-slate-800">Mes lots</h2>
        <div className="flex gap-2">
          <Button onClick={() => setShowImport(true)} variant="outline" className="rounded-xl border-blue-200 text-blue-700 hover:bg-blue-50 gap-2">
            <FileSpreadsheet className="w-4 h-4" /> Importer Excel
          </Button>
          <Button onClick={() => { resetForm(); setShowForm(true); }} className="rounded-xl bg-blue-700 hover:bg-blue-800 gap-2">
            <Plus className="w-4 h-4" /> Nouveau lot
          </Button>
        </div>
      </div>

      {/* Import Modal */}
      {showImport && (
        <ImportLotsModal
          user={user}
          categories={[]}
          onClose={() => setShowImport(false)}
          onImported={async () => {
            setShowImport(false);
            const lotsData = await base44.entities.Lot.filter({ created_by: user.email }, "-created_date", 100);
            setLots(lotsData);
          }}
        />
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-10 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl mx-4 p-6 my-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">{editingLot ? "Modifier le lot" : "Nouveau lot"}</h2>
              <button onClick={resetForm}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 mb-1 block">Titre *</label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl" placeholder="Ex: Véhicule Toyota Hilux 2019" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Référence</label>
                  <Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Catégorie</label>
                  <Select value={form.category_id} onValueChange={(v) => setForm({ ...form, category_id: v })}>
                    <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{CATEGORY_LABELS[c]}</SelectItem>)}
                    </SelectContent>
                  </Select>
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
                  <label className="text-xs text-slate-500 mb-1 block">Date de fin de la vente *</label>
                  <Input type="datetime-local" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Frais acheteur (%)</label>
                  <Input type="number" min="0" max="100" step="0.1" value={form.frais_acheteur_pct} onChange={(e) => setForm({ ...form, frais_acheteur_pct: e.target.value })} className="rounded-xl" placeholder="Ex: 10" />
                  <p className="text-[10px] text-slate-400 mt-1">Inclus dans le prix adjugé final</p>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 mb-1 block">ðŸ”’ Prix de réserve (TND) €” confidentiel</label>
                  <Input
                    type="number"
                    value={form.reserve_price}
                    onChange={(e) => setForm({ ...form, reserve_price: e.target.value })}
                    className="rounded-xl"
                    placeholder="Laisser vide = pas de réserve"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Invisible pour les enchérisseurs. Si le prix final est inférieur, le lot sera marqué "Invendu".</p>
                </div>
                <div className="col-span-2 flex items-center gap-3">
                  <input type="checkbox" id="tva" checked={form.tva_applicable} onChange={(e) => setForm({ ...form, tva_applicable: e.target.checked })} className="w-4 h-4" />
                  <label htmlFor="tva" className="text-sm text-slate-600">TVA applicable (19%)</label>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 mb-1 block">Description</label>
                  <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="rounded-xl" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-500 mb-1 block">Images</label>
                  <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="text-sm" />
                  {form.images.length > 0 && (
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {form.images.map((img, i) => (
                        <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                          <button
                            onClick={() => setForm((prev) => ({ ...prev, images: prev.images.filter((_, j) => j !== i) }))}
                            className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[8px]"
                          >Ã—</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <Button onClick={saveLot} className="flex-1 rounded-xl bg-blue-700 hover:bg-blue-800">
                  {editingLot ? "Mettre à jour" : "Créer le lot"}
                </Button>
                <Button onClick={resetForm} variant="outline" className="rounded-xl">Annuler</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lots List */}
      <div className="space-y-3">
        {lots.map((lot) => (
          <div key={lot.id} className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
              {lot.images?.[0] ? (
                <img src={lot.images[0]} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center"><Package className="w-5 h-5 text-slate-300" /></div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sm text-slate-900 truncate">{lot.title}</h3>
              <p className="text-xs text-slate-400">
                {lot.governorate} €¢ {lot.bid_count || 0} enchère{(lot.bid_count || 0) > 1 ? "s" : ""} €¢{" "}
                <span className={
                  lot.status === "active" ? "text-green-600 font-medium" :
                  lot.status === "pending" ? "text-amber-600 font-medium" :
                  "text-slate-400"
                }>
                  {lot.status === "active" ? "En cours" : lot.status === "pending" ? "En attente de validation" : lot.status === "closed" ? "Terminé" : lot.status === "sold" ? "Vendu" : "Annulé"}
                </span>
              </p>
            </div>
            <p className="font-bold text-sm text-blue-900 flex-shrink-0">
              {(lot.current_price || lot.starting_price || 0).toLocaleString("fr-TN")} TND
            </p>
            <div className="flex gap-1 flex-shrink-0">
              <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => editLot(lot)}>
                <Edit className="w-4 h-4 text-slate-500" />
              </Button>
              <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => deleteLot(lot.id)}>
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          </div>
        ))}
        {lots.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <Package className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            <p className="font-medium">Aucun lot créé</p>
            <p className="text-sm mt-1">Cliquez sur "Nouveau lot" pour commencer</p>
          </div>
        )}
      </div>
    </div>
  );
}