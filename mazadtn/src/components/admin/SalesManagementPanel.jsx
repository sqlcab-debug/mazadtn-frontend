import {
  CalendarDays,
  ChevronDown,
  Gavel,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

const sales = [
  {
    id: 1,
    title: "Sport",
    seller: "SQLFM",
    status: "Active",
    lots: 1,
    start: "09/03/2026",
    end: "21/03/2026",
    caution: "50 TND",
    statusColor: "bg-emerald-100 text-emerald-700",
  },
  {
    id: 2,
    title: "Destock",
    seller: "SQLFM",
    status: "En préparation",
    lots: 0,
    start: "08/03/2026",
    end: "14/03/2026",
    caution: "50 TND",
    statusColor: "bg-slate-100 text-slate-600",
  },
];

function SaleCard({ sale }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-700 shrink-0">
          <Gavel className="w-6 h-6" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[18px] font-semibold text-slate-900">{sale.title}</h3>

            <span className={`px-2.5 py-1 rounded-full text-[12px] font-medium ${sale.statusColor}`}>
              {sale.status}
            </span>

            <span className="px-2.5 py-1 rounded-full text-[12px] font-medium bg-blue-50 text-slate-500">
              {sale.lots} lot{sale.lots > 1 ? "s" : ""}
            </span>
          </div>

          <div className="text-sm text-slate-500 mt-1">{sale.seller}</div>

          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-500">
            <div className="flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4" />
              <span>{sale.start} → {sale.end}</span>
            </div>

            <div className="text-amber-600 font-medium">
              ⦿ Caution : {sale.caution}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 text-slate-400 shrink-0">
        <button className="hover:text-blue-600 transition">
          <Pencil className="w-5 h-5" />
        </button>

        <button className="hover:text-red-500 transition">
          <Trash2 className="w-5 h-5" />
        </button>

        <button className="hover:text-slate-600 transition">
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export default function SalesManagementPanel() {
  return (
    <section className="flex-1">
      <div className="rounded-[26px] border border-slate-200 bg-white shadow-sm p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-[18px] font-bold text-slate-900">Gestion des ventes</h2>
          </div>

          <button className="inline-flex items-center gap-2 rounded-2xl bg-blue-700 text-white px-5 h-11 font-semibold hover:bg-blue-800 transition">
            <Plus className="w-4 h-4" />
            Nouvelle vente
          </button>
        </div>

        <div className="space-y-4">
          {sales.map((sale) => (
            <SaleCard key={sale.id} sale={sale} />
          ))}
        </div>
      </div>
    </section>
  );
}
