import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Truck, Car, Tractor, Monitor, Sofa, Wrench, Bike, Ship, Package, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";

const ICON_MAP = {
  Truck, Car, Tractor, Monitor, Sofa, Wrench, Bike, Ship, Package,
  truck: Truck, car: Car, tractor: Tractor, monitor: Monitor, sofa: Sofa,
  wrench: Wrench, bike: Bike, ship: Ship, package: Package,
};

const SLUG_ICON_MAP = {
  "transport": Truck,
  "vehicules-legers": Car,
  "engins-btp": Wrench,
  "agriculture": Tractor,
  "multimedia": Monitor,
  "mobilier": Sofa,
  "sport-loisirs": Bike,
  "nautique": Ship,
  "autres": Package,
};

export default function CategoryBar({ categories = [] }) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const displayCats = categories.map((c) => ({
    ...c,
    icon: ICON_MAP[c.icon] || SLUG_ICON_MAP[c.slug] || Package,
  }));

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 200, behavior: "smooth" });
    setTimeout(() => {
      setCanScrollLeft(el.scrollLeft > 10);
      setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
    }, 300);
  };

  return (
    <div className="relative bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4">
        <div className="relative">
          {canScrollLeft && (
            <button
              onClick={() => scroll(-1)}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white shadow-md rounded-full flex items-center justify-center hover:bg-slate-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <div
            ref={scrollRef}
            className="flex gap-1 overflow-x-auto scrollbar-hide py-3"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {displayCats.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.slug}
                  to={createPageUrl("Catalogue") + `?category=${cat.slug}`}
                  className="flex-shrink-0 flex flex-col items-center gap-1.5 px-4 py-2 rounded-xl hover:bg-blue-50 transition group min-w-[90px]"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-50 group-hover:bg-blue-100 flex items-center justify-center transition">
                    <Icon className="w-5 h-5 text-slate-500 group-hover:text-blue-700 transition" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-700 group-hover:text-blue-700 whitespace-nowrap">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
          {canScrollRight && (
            <button
              onClick={() => scroll(1)}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white shadow-md rounded-full flex items-center justify-center hover:bg-slate-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}