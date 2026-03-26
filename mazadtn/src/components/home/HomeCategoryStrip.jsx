import {
  Car,
  Building2,
  Factory,
  Cpu,
  Sofa,
  Tractor,
  HeartPulse,
  Hammer,
  Shirt
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function apiRequest(path) {
  const res = await fetch(`${API_BASE}${path}`);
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

const CATEGORY_CONFIG = [
  { key: "vehic", label: "Véhicules", icon: Car },
  { key: "immob", label: "Immobilier", icon: Building2 },
  { key: "industri", label: "Équipements industriels", icon: Factory },
  { key: "informat", label: "Informatique & Électronique", icon: Cpu },
  { key: "mobil", label: "Mobilier & Décoration", icon: Sofa },
  { key: "agric", label: "Agriculture & Élevage", icon: Tractor },
  { key: "medical", label: "Matériel médical", icon: HeartPulse },
  { key: "btp", label: "Outillage & BTP", icon: Hammer },
  { key: "textile", label: "Textile & Habillement", icon: Shirt }
];

function normalizeValue(v) {
  return String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function matchCategory(configKey, category) {
  const text = [
    category?.nameFr,
    category?.name,
    category?.label,
    category?.code
  ]
    .map(normalizeValue)
    .join(" ");

  return text.includes(normalizeValue(configKey));
}

export default function HomeCategoryStrip() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [lots, setLots] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setError("");

        const [categoriesData, lotsData] = await Promise.all([
          apiRequest("/categories"),
          apiRequest("/lots")
        ]);

        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
        setLots(Array.isArray(lotsData) ? lotsData : []);
      } catch (err) {
        setError(err.message || "Impossible de charger les catégories");
        setCategories([]);
        setLots([]);
      }
    }

    load();
  }, []);

  const displayCategories = useMemo(() => {
    return CATEGORY_CONFIG.map((cfg) => {
      const matchedCategory = categories.find((c) => matchCategory(cfg.key, c));

      const lotCount = lots.filter((lot) => {
        const categoryId =
          lot?.categoryId ||
          lot?.category_id ||
          lot?.category?.id;

        return matchedCategory?.id && categoryId === matchedCategory.id;
      }).length;

      return {
        ...cfg,
        category: matchedCategory || null,
        count: lotCount,
      };
    });
  }, [categories, lots]);

  return (
    <div className="bg-white border-y border-slate-200">
      <div className="max-w-[1400px] mx-auto px-4 py-4">
        {error ? (
          <div className="text-sm text-red-600">{error}</div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <div className="flex items-start gap-6 min-w-max">
              {displayCategories.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.key}
                    onClick={() => {
                      if (item.category?.id) {
                        navigate(`/catalogue?category=${item.category.id}`);
                      } else {
                        navigate("/catalogue");
                      }
                    }}
                    className="group w-[120px] shrink-0 flex flex-col items-center gap-2 text-center"
                  >
                    <div className="w-11 h-11 rounded-xl border border-slate-200 bg-white flex items-center justify-center shadow-sm transition-all duration-200 group-hover:border-blue-300 group-hover:bg-blue-50 group-hover:-translate-y-0.5">
                      <Icon className="w-[18px] h-[18px] text-slate-600 transition-colors group-hover:text-blue-700" />
                    </div>

                    <div className="text-[12px] leading-4 text-slate-700 font-medium min-h-[32px] flex items-center">
                      {item.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

