import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Building2, MapPin, Gavel, Package, ChevronRight, Search } from "lucide-react";
import LotCard from "../components/lots/LotCard";

const SELLER_TYPE_LABELS = {
  collectivite: "Collectivité",
  entreprise_publique: "Entreprise publique",
  entreprise_privee: "Entreprise privée",
  particulier: "Particulier",
};

const SELLER_TYPE_COLORS = {
  collectivite: "bg-blue-100 text-blue-700",
  entreprise_publique: "bg-purple-100 text-purple-700",
  entreprise_privee: "bg-amber-100 text-amber-700",
  particulier: "bg-green-100 text-green-700",
};

const CATEGORY_LABELS = {
  transport: "Transport",
  agriculture: "Agriculture",
  multimedia: "Multimédia",
  mobilier: "Mobilier",
  "engins-btp": "Engins BTP",
  "vehicules-legers": "Véhicules légers",
  "sport-loisirs": "Sport & Loisirs",
};

export default function Sellers() {
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedSeller, setSelectedSeller] = useState(null);

  useEffect(() => {
    base44.entities.Lot.filter({ status: "active" }).then((data) => {
      setLots(data);
      setLoading(false);
    });
  }, []);

  // Group lots by seller
  const sellerMap = {};
  lots.forEach((lot) => {
    const name = lot.seller_name || "Vendeur inconnu";
    if (!sellerMap[name]) {
      sellerMap[name] = { name, lots: [], categories: new Set(), governorates: new Set() };
    }
    sellerMap[name].lots.push(lot);
    if (lot.category_id) sellerMap[name].categories.add(lot.category_id);
    if (lot.governorate) sellerMap[name].governorates.add(lot.governorate);
  });

  const sellers = Object.values(sellerMap).sort((a, b) => b.lots.length - a.lots.length);

  const filteredSellers = sellers.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const activeSeller = selectedSeller
    ? sellers.find((s) => s.name === selectedSeller)
    : null;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 animate-pulse">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-slate-100 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-100 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
              <div className="h-10 bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Nos vendeurs</h1>
        <p className="text-slate-500 mt-2">
          {sellers.length} vendeur{sellers.length > 1 ? "s" : ""} actif{sellers.length > 1 ? "s" : ""} €” collectivités, organismes publics et entreprises
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Rechercher un vendeur..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setSelectedSeller(null); }}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Seller Grid */}
      {!selectedSeller && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {filteredSellers.map((seller) => (
            <button
              key={seller.name}
              onClick={() => setSelectedSeller(seller.name)}
              className="text-left bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-lg hover:shadow-blue-500/5 hover:border-blue-200 transition-all duration-300 group"
            >
              {/* Avatar */}
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-bold text-slate-900 truncate group-hover:text-blue-700 transition">{seller.name}</h2>
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    {[...seller.governorates].slice(0, 2).map((g) => (
                      <span key={g} className="flex items-center gap-0.5 text-[11px] text-slate-500">
                        <MapPin className="w-2.5 h-2.5" />{g}
                      </span>
                    ))}
                    {seller.governorates.size > 2 && (
                      <span className="text-[11px] text-slate-400">+{seller.governorates.size - 2}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 bg-slate-50 rounded-xl px-3 py-2 text-center">
                  <p className="text-xl font-bold text-blue-900">{seller.lots.length}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wide">Lots actifs</p>
                </div>
                <div className="flex-1 bg-slate-50 rounded-xl px-3 py-2 text-center">
                  <p className="text-xl font-bold text-blue-900">{seller.categories.size}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wide">Catégories</p>
                </div>
                <div className="flex-1 bg-slate-50 rounded-xl px-3 py-2 text-center">
                  <p className="text-xl font-bold text-blue-900">
                    {Math.round(seller.lots.reduce((sum, l) => sum + (l.bid_count || 0), 0))}
                  </p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wide">Enchères</p>
                </div>
              </div>

              {/* Categories */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {[...seller.categories].map((cat) => (
                  <span key={cat} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-[11px] font-medium">
                    {CATEGORY_LABELS[cat] || cat}
                  </span>
                ))}
              </div>

              <div className="flex items-center text-sm font-medium text-blue-700 group-hover:gap-2 gap-1 transition-all">
                Voir les lots <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          ))}

          {filteredSellers.length === 0 && (
            <div className="col-span-3 text-center py-16 text-slate-400">
              <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>Aucun vendeur trouvé</p>
            </div>
          )}
        </div>
      )}

      {/* Seller Detail View */}
      {activeSeller && (
        <div>
          {/* Back button + header */}
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => setSelectedSeller(null)}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-700 transition"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              Retour aux vendeurs
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-slate-900">{activeSeller.name}</h2>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  {[...activeSeller.governorates].map((g) => (
                    <span key={g} className="flex items-center gap-1 text-sm text-slate-500">
                      <MapPin className="w-3.5 h-3.5" />{g}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-900">{activeSeller.lots.length}</p>
                  <p className="text-xs text-slate-500">Lots actifs</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-900">
                    {activeSeller.lots.reduce((s, l) => s + (l.bid_count || 0), 0)}
                  </p>
                  <p className="text-xs text-slate-500">Enchères</p>
                </div>
              </div>
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-slate-100">
              <span className="text-xs text-slate-500 self-center mr-1">Catégories :</span>
              {[...activeSeller.categories].map((cat) => (
                <span key={cat} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                  {CATEGORY_LABELS[cat] || cat}
                </span>
              ))}
            </div>
          </div>

          {/* Lots Grid */}
          <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
            <Package className="w-5 h-5 text-blue-700" />
            Lots en vente
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {activeSeller.lots.map((lot) => (
              <LotCard key={lot.id} lot={lot} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}