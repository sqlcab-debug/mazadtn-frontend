import AdminSalesPanel from "./AdminSalesPanel";
import AdminUsersPanel from "./AdminUsersPanel";
import AdminLotsPanel from "./AdminLotsPanel";
import AdminCategoriesPanel from "./AdminCategoriesPanel";

export default function AdminContentPanel({ currentTab }) {
  if (currentTab === "categories") {
    return <AdminCategoriesPanel />;
  }

  if (currentTab === "sales") {
    return <AdminSalesPanel />;
  }

  if (currentTab === "lots") {
    return <AdminLotsPanel />;
  }

  if (currentTab === "users") {
    return <AdminUsersPanel />;
  }

  return (
    <section className="flex-1">
      <div className="rounded-[26px] border border-slate-200 bg-white shadow-sm p-6">
        <h2 className="text-[18px] font-bold text-slate-900 mb-3">Administration</h2>
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-slate-500">
          Module "{currentTab}" en attente de branchement.
        </div>
      </div>
    </section>
  );
}
