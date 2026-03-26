import { Boxes, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import AdminLotBidsModal from "./AdminLotBidsModal";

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

async function uploadImageFile(file) {
  const token = localStorage.getItem("token");
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/uploads/image`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  const text = await res.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    throw new Error(data?.message || data || `Erreur upload ${res.status}`);
  }

  return data?.url || data?.imageUrl || data?.fileUrl || data?.location || data?.path || "";
}

function categoryLabel(category) {
  return category?.nameFr || category?.name || category?.label || category?.code || "Catégorie";
}

function saleLabel(sale) {
  const start = sale?.startsAt ? new Date(sale.startsAt).toLocaleDateString("fr-FR") : "--/--/----";
  const end = sale?.endsAt ? new Date(sale.endsAt).toLocaleDateString("fr-FR") : "--/--/----";
  return `${sale?.title || "Vente"} â€” ${sale?.sellerName || sale?.seller_name || "-"} (${start} â†’ ${end})`;
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${checked ? "bg-blue-600" : "bg-slate-300"}`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${checked ? "translate-x-5" : "translate-x-1"}`}
      />
    </button>
  );
}

function SectionLabel({ children }) {
  return <label className="block text-[11px] font-medium text-slate-500 mb-1">{children}</label>;
}

function TextInput(props) {
  return (
    <input
      {...props}
      className="w-full h-9 rounded-lg border border-slate-300 px-2 text-sm outline-none focus:border-blue-500"
    />
  );
}

function SelectInput(props) {
  return (
    <select
      {...props}
      className="w-full h-9 rounded-lg border border-slate-300 px-2 text-sm outline-none focus:border-blue-500"
    />
  );
}

function TextAreaInput(props) {
  return (
    <textarea
      {...props}
      className="w-full min-h-[78px] rounded-lg border border-slate-300 px-2 py-2 text-sm outline-none focus:border-blue-500"
    />
  );
}

function LotCard({ lot, onEdit, onDelete, onViewBids }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-14 h-14 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center">
          {(lot.imageUrl || lot.image_url) ? (
            <img
              src={lot.imageUrl || lot.image_url}
              alt={lot.title || "Lot"}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                const next = e.currentTarget.nextSibling;
                if (next) next.style.display = "flex";
              }}
            />
          ) : null}

          <div
            className="w-full h-full bg-blue-50 text-blue-700 items-center justify-center"
            style={{ display: (lot.imageUrl || lot.image_url) ? "none" : "flex" }}
          >
            <Boxes className="w-5 h-5" />
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[16px] font-semibold text-slate-900">{lot.title}</h3>
            <span className="px-2 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
              {lot.status || "-"}
            </span>
          </div>

          <div className="text-sm text-slate-500 mt-1">
            Vente : <span className="font-medium text-slate-700">{lot.saleTitle || "-"}</span>
          </div>

          <div className="text-sm text-slate-500 mt-1">
            Prix actuel : {lot.currentPrice || lot.current_price || "-"} TND
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 text-slate-400 shrink-0">
        <button
          type="button"
          className="text-blue-600 text-sm hover:underline"
          title="Voir enchères"
          onClick={() => onViewBids?.(lot)}
        >
          Voir enchères
        </button>

        <button
          type="button"
          className="hover:text-blue-600 transition"
          onClick={() => onEdit?.(lot)}
        >
          <Pencil className="w-4 h-4" />
        </button>

        <button
          type="button"
          className="hover:text-red-500 transition"
          onClick={() => onDelete?.(lot)}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function LotModal({ open, mode = "create", initialData = null, sales = [], categories = [], onClose, onSaved }) {
  const isEdit = mode === "edit";
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: "",
    reference: "",
    sellerId: "",
    sellerName: "",
    saleId: "",
    categoryId: "",
    startingPrice: "",
    bidIncrementAmount: "20",
    reservePrice: "",
    locationGovernorate: "",
    locationCity: "",
    condition: "good",
    status: "active",
    endsAt: "",
    autoExtendMinutes: "5",
    buyerFeePercent: "5",
    vatApplicable: true,
    isFeatured: false,
    autoBiddingEnabled: true,
    description: "",
    imageUrl: "",
  });

  const [saving, setSaving] = useState(false);
  const [sellers, setSellers] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    if (!open) return;

    async function loadSellers() {
      try {
        const res = await apiRequest("/sellers");
        const rows = normalizeRows(res);
        setSellers(rows);
      } catch (err) {
        console.error("Impossible de charger les vendeurs", err);
        setSellers([]);
      }
    }

    loadSellers();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    setError("");
    setUploadError("");

    if (isEdit && initialData) {
      setForm({
        title: initialData.title || "",
        reference: initialData.lotNumber || initialData.reference || "",
        sellerId: initialData.sellerId || initialData.seller_id || "",
        sellerName: initialData.sellerName || initialData.seller_name || "",
        saleId: initialData.saleId || initialData.sale_id || "",
        categoryId: initialData.categoryId || initialData.category_id || "",
        startingPrice: String(initialData.startingPrice || initialData.starting_price || ""),
        bidIncrementAmount: String(initialData.bidIncrementAmount || initialData.bid_increment_amount || "20"),
        reservePrice: String(initialData.reservePrice || initialData.reserve_price || ""),
        locationGovernorate: initialData.locationGovernorate || initialData.location_governorate || "",
        locationCity: initialData.locationCity || initialData.location_city || "",
        condition: initialData.condition || "good",
        status: initialData.status || "active",
        endsAt: initialData.endsAt
          ? new Date(initialData.endsAt).toISOString().slice(0, 16)
          : initialData.ends_at
          ? new Date(initialData.ends_at).toISOString().slice(0, 16)
          : "",
        autoExtendMinutes: String(initialData.autoExtendMinutes || initialData.auto_extend_minutes || 5),
        buyerFeePercent: String(initialData.buyerFeePercent || initialData.buyer_fee_percent || 5),
        vatApplicable: initialData.vatApplicable ?? initialData.vat_applicable ?? true,
        isFeatured: !!(initialData.isFeatured || initialData.is_featured),
        autoBiddingEnabled: initialData.autoBiddingEnabled ?? initialData.auto_bidding_enabled ?? true,
        description: initialData.description || "",
        imageUrl: initialData.imageUrl || initialData.image_url || "",
      });
    } else {
      setForm({
        title: "",
        reference: "",
        sellerId: "",
        sellerName: "",
        saleId: sales[0]?.id || "",
        categoryId: categories[0]?.id || "",
        startingPrice: "",
        bidIncrementAmount: "20",
        reservePrice: "",
        locationGovernorate: "",
        locationCity: "",
        condition: "good",
        status: "active",
        endsAt: "",
        autoExtendMinutes: "5",
        buyerFeePercent: "5",
        vatApplicable: true,
        isFeatured: false,
        autoBiddingEnabled: true,
        description: "",
        imageUrl: "",
      });
    }
  }, [open, isEdit, initialData, sales, categories]);

  useEffect(() => {
    if (!open) return;
    if (sellers.length === 1 && !form.sellerId) {
      setForm((prev) => ({
        ...prev,
        sellerId: sellers[0].id,
        sellerName: sellers[0].displayName || sellers[0].name || sellers[0].companyName || sellers[0].email || "",
      }));
    }
  }, [sellers, open, form.sellerId]);

  if (!open) return null;

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const chooseFile = () => fileInputRef.current?.click();

  const onFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");

    try {
      setUploadingImage(true);
      const uploadedUrl = await uploadImageFile(file);
      if (!uploadedUrl) throw new Error("Le backend n'a pas renvoyé d'URL d'image.");
      updateField("imageUrl", uploadedUrl);
    } catch (err) {
      setUploadError(err.message || "Erreur lors de l'upload de l'image");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);

      const payload = {
        title: form.title,
        lotNumber: form.reference || null,
        sellerId: form.sellerId || null,
        sellerName: form.sellerName || null,
        saleId: form.saleId || null,
        categoryId: form.categoryId || null,
        status: form.status,
        startingPrice: form.startingPrice || null,
        currentPrice: form.startingPrice || null,
        bidIncrementAmount: form.bidIncrementAmount || null,
        reservePrice: form.reservePrice || null,
        locationCity: form.locationCity || null,
        locationGovernorate: form.locationGovernorate || null,
        condition: form.condition || null,
        endsAt: form.endsAt || null,
        description: form.description || null,
        imageUrl: form.imageUrl || null,
        isFeatured: form.isFeatured,
        autoExtendMinutes: form.autoExtendMinutes || null,
        buyerFeePercent: form.buyerFeePercent || null,
        vatApplicable: form.vatApplicable,
        autoBiddingEnabled: form.autoBiddingEnabled,
      };

      if (!payload.sellerId) {
        throw new Error("Veuillez sélectionner un vendeur.");
      }

      if (!payload.saleId) {
        throw new Error("Veuillez sélectionner une vente.");
      }

      if (isEdit && initialData?.id) {
        await apiRequest(`/lots/${initialData.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/lots", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      await onSaved();
      onClose();
    } catch (err) {
      setError(err.message || "Impossible d'enregistrer le lot");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center px-3 py-3">
      <div className="w-full max-w-[720px] rounded-[20px] bg-white shadow-xl border border-slate-200 overflow-hidden max-h-[96vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <h3 className="text-[15px] font-bold text-slate-900">
            {isEdit ? "Modifier le lot" : "Nouveau lot"}
          </h3>

          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={submit} className="p-4 space-y-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-[12px] font-semibold text-slate-700">Mettre à la une</div>
              <div className="text-[11px] text-slate-500">ApparaÃ®t en section "Lots à la une" sur l'accueil</div>
            </div>
            <Toggle checked={form.isFeatured} onChange={(v) => updateField("isFeatured", v)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <SectionLabel>Titre</SectionLabel>
              <TextInput value={form.title} onChange={(e) => updateField("title", e.target.value)} />
            </div>

            <div>
              <SectionLabel>Référence</SectionLabel>
              <TextInput value={form.reference} onChange={(e) => updateField("reference", e.target.value)} placeholder="Ex: MZD 2024-001" />
            </div>

            <div>
              <SectionLabel>Vendeur</SectionLabel>
              <SelectInput
                value={form.sellerId || ""}
                onChange={(e) => {
                  const selectedId = e.target.value;
                  const selectedSeller = sellers.find((s) => String(s.id) === String(selectedId));
                  updateField("sellerId", selectedId);
                  updateField("sellerName", selectedSeller?.displayName || selectedSeller?.name || selectedSeller?.companyName || selectedSeller?.email || "");
                }}
                required
              >
                <option value="">Sélectionner un vendeur</option>
                {sellers.map((seller) => (
                  <option key={seller.id} value={seller.id}>
                    {seller.displayName || seller.name || seller.companyName || seller.email}
                  </option>
                ))}
              </SelectInput>
            </div>

            <div className="col-span-2">
              <SectionLabel>Vente associée *</SectionLabel>
              <SelectInput value={form.saleId} onChange={(e) => updateField("saleId", e.target.value)} required>
                <option value="">Sélectionner une vente</option>
                {sales.map((sale) => (
                  <option key={sale.id} value={sale.id}>
                    {saleLabel(sale)}
                  </option>
                ))}
              </SelectInput>
            </div>

            <div>
              <SectionLabel>Prix de départ (TND) *</SectionLabel>
              <TextInput value={form.startingPrice} onChange={(e) => updateField("startingPrice", e.target.value)} />
            </div>

            <div>
              <SectionLabel>Pas d'enchère (TND)</SectionLabel>
              <TextInput value={form.bidIncrementAmount} onChange={(e) => updateField("bidIncrementAmount", e.target.value)} />
            </div>

            <div>
              <SectionLabel>Catégorie</SectionLabel>
              <SelectInput value={form.categoryId} onChange={(e) => updateField("categoryId", e.target.value)}>
                <option value="">Sélectionner une catégorie</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {categoryLabel(category)}
                  </option>
                ))}
              </SelectInput>
            </div>

            <div>
              <SectionLabel>Gouvernorat</SectionLabel>
              <TextInput value={form.locationGovernorate} onChange={(e) => updateField("locationGovernorate", e.target.value)} />
            </div>

            <div>
              <SectionLabel>Ville</SectionLabel>
              <TextInput value={form.locationCity} onChange={(e) => updateField("locationCity", e.target.value)} />
            </div>

            <div>
              <SectionLabel>Ã‰tat</SectionLabel>
              <SelectInput value={form.condition} onChange={(e) => updateField("condition", e.target.value)}>
                <option value="new">Neuf</option>
                <option value="excellent">Très bon</option>
                <option value="good">Bon</option>
                <option value="fair">Moyen</option>
                <option value="poor">Ã€ réparer</option>
                <option value="unknown">Inconnu</option>
              </SelectInput>
            </div>

            <div>
              <SectionLabel>Statut</SectionLabel>
              <SelectInput value={form.status} onChange={(e) => updateField("status", e.target.value)}>
                <option value="active">Actif</option>
                <option value="draft">Brouillon</option>
                <option value="sold">Vendu</option>
                <option value="unsold">Invendu</option>
              </SelectInput>
            </div>

            <div className="col-span-2">
              <SectionLabel>Prix de réserve (TND) â€” confidentiel</SectionLabel>
              <TextInput value={form.reservePrice} onChange={(e) => updateField("reservePrice", e.target.value)} placeholder="Laisser vide = pas de réserve" />
              <div className="text-[10px] text-slate-400 mt-1">
                Invisible pour les enchérisseurs. Si le prix final est inférieur, le lot sera marqué "invendu".
              </div>
            </div>

            <div>
              <SectionLabel>Date de fin</SectionLabel>
              <TextInput type="datetime-local" value={form.endsAt} onChange={(e) => updateField("endsAt", e.target.value)} />
            </div>

            <div>
              <SectionLabel>Prolongation auto (minutes)</SectionLabel>
              <TextInput value={form.autoExtendMinutes} onChange={(e) => updateField("autoExtendMinutes", e.target.value)} />
            </div>

            <div>
              <SectionLabel>Frais acheteur (%)</SectionLabel>
              <TextInput value={form.buyerFeePercent} onChange={(e) => updateField("buyerFeePercent", e.target.value)} />
            </div>

            <div className="flex items-end">
              <div className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-medium text-slate-700">TVA applicable (19%)</div>
                </div>
                <Toggle checked={form.vatApplicable} onChange={(v) => updateField("vatApplicable", v)} />
              </div>
            </div>

            <div className="col-span-2 md:col-span-1">
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-medium text-slate-700">Enchères automatiques (proxy)</div>
                  <div className="text-[10px] text-slate-400">Permettre aux enchérisseurs de définir un montant maximum</div>
                </div>
                <Toggle checked={form.autoBiddingEnabled} onChange={(v) => updateField("autoBiddingEnabled", v)} />
              </div>
            </div>

            <div className="col-span-2">
              <SectionLabel>Description</SectionLabel>
              <TextAreaInput value={form.description} onChange={(e) => updateField("description", e.target.value)} />
            </div>

            <div className="col-span-2">
              <SectionLabel>Images</SectionLabel>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={onFileSelected}
                className="hidden"
              />

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <button
                  type="button"
                  onClick={chooseFile}
                  disabled={uploadingImage}
                  className="inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-60 text-sm"
                >
                  <Upload className="w-4 h-4" />
                  {uploadingImage ? "Upload..." : "Ajouter des images"}
                </button>

                {uploadError && <div className="text-sm text-red-600 mt-2">{uploadError}</div>}

                {form.imageUrl && (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={form.imageUrl}
                      alt="Aperçu lot"
                      className="w-[60px] h-[60px] object-cover rounded-lg border border-slate-200"
                    />
                    <div className="text-[11px] text-slate-500 break-all">{form.imageUrl}</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {error && <div className="text-sm text-red-600">{error}</div>}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="h-9 px-5 rounded-lg bg-blue-700 text-white font-semibold text-sm"
            >
              {saving ? "Enregistrement..." : isEdit ? "Mettre à jour" : "Créer le lot"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminLotsPanel() {
  const [lots, setLots] = useState([]);
  const [sales, setSales] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openCreate, setOpenCreate] = useState(false);
  const [editingLot, setEditingLot] = useState(null);
  const [bidsLot, setBidsLot] = useState(null);

  const loadAll = async () => {
    try {
      setLoading(true);
      setError("");

      const [lotsData, salesData, categoriesData] = await Promise.all([
        apiRequest("/lots"),
        apiRequest("/sales"),
        apiRequest("/categories"),
      ]);

      setLots(normalizeRows(lotsData));
      setSales(normalizeRows(salesData));
      setCategories(normalizeRows(categoriesData));
    } catch (err) {
      setError(err.message || "Impossible de charger les lots");
      setLots([]);
      setSales([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const deleteLot = async (lot) => {
    const ok = window.confirm(`Supprimer le lot "${lot.title}" ?`);
    if (!ok) return;

    try {
      await apiRequest(`/lots/${lot.id}`, { method: "DELETE" });
      await loadAll();
    } catch (err) {
      alert(err.message || "Impossible de supprimer le lot");
    }
  };

  return (
    <section className="flex-1">
      <div className="rounded-[26px] border border-slate-200 bg-white shadow-sm p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-[18px] font-bold text-slate-900">Gestion des lots</h2>

          <button
            type="button"
            onClick={() => {
              setBidsLot(null);
              setEditingLot(null);
              setOpenCreate(true);
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-700 text-white px-5 h-11 font-semibold hover:bg-blue-800 transition"
          >
            <Plus className="w-4 h-4" />
            Nouveau lot
          </button>
        </div>

        {loading ? (
          <div className="text-slate-500">Chargement...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <div className="space-y-4">
            {!lots.length ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-slate-500">
                Aucun lot pour le moment.
              </div>
            ) : (
              lots.map((lot) => (
                <LotCard
                  key={lot.id}
                  lot={lot}
                  onDelete={deleteLot}
                  onEdit={(lot) => {
                    setBidsLot(null);
                    setOpenCreate(false);
                    setEditingLot(lot);
                  }}
                  onViewBids={(lot) => {
                    setOpenCreate(false);
                    setEditingLot(null);
                    setBidsLot(lot.id);
                  }}
                />
              ))
            )}
          </div>
        )}
      </div>

      <LotModal
        open={openCreate}
        mode="create"
        initialData={null}
        sales={sales}
        categories={categories}
        onClose={() => setOpenCreate(false)}
        onSaved={loadAll}
      />

      <LotModal
        open={!!editingLot}
        mode="edit"
        initialData={editingLot}
        sales={sales}
        categories={categories}
        onClose={() => setEditingLot(null)}
        onSaved={loadAll}
      />

      {bidsLot ? (
        <AdminLotBidsModal
          open={true}
          lotId={bidsLot}
          onClose={() => setBidsLot(null)}
        />
      ) : null}
    </section>
  );
}
