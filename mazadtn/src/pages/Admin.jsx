import { Shield } from "lucide-react";
import { useState } from "react";
import mazadLogo from "../assets/mazadtn-logo.png";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminContentPanel from "../components/admin/AdminContentPanel";

export default function Admin() {
  const [currentTab, setCurrentTab] = useState("sales");

  return (
    <div className="min-h-[calc(100vh-120px)] bg-slate-50">
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-[1400px] mx-auto px-4 py-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
              <img src={mazadLogo} alt="MazadTN" className="w-12 h-12 object-contain" />
            </div>

            <div>
              <h1 className="text-[32px] leading-9 font-bold text-slate-900">
                Panneau d'administration
              </h1>
              <div className="text-sm text-slate-500 mt-1">
                MazadTN — MILADI
              </div>
            </div>

            <div className="ml-auto hidden md:flex w-11 h-11 rounded-2xl bg-violet-100 text-violet-700 items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 py-6">
        <div className="flex items-start gap-6">
          <AdminSidebar currentTab={currentTab} onChange={setCurrentTab} />
          <AdminContentPanel currentTab={currentTab} />
        </div>
      </div>
    </div>
  );
}
