import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Bot, ChevronDown, ChevronUp, CheckCircle, Trash2, AlertCircle } from "lucide-react";

export default function ProxyBidPanel({ lot, user, onProxySet }) {
  const [expanded, setExpanded] = useState(false);
  const [maxAmount, setMaxAmount] = useState("");
  const [existing, setExisting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [globalEnabled, setGlobalEnabled] = useState(true);

  const currentPrice = lot.current_price || lot.starting_price || 0;
  const increment = lot.bid_increment || 100;
  const minProxy = currentPrice + increment;

  useEffect(() => {
    checkGlobalSetting();
    if (user) loadExisting();
  }, [user, lot.id]);

  async function checkGlobalSetting() {
    const settings = await base44.entities.AppSettings.filter({ key: "proxy_bid_enabled" });
    if (settings.length > 0 && settings[0].value === "false") {
      setGlobalEnabled(false);
    }
  }

  async function loadExisting() {
    const results = await base44.entities.ProxyBid.filter({ lot_id: lot.id, bidder_email: user.email, active: true }, "-created_date", 1);
    setExisting(results[0] || null);
  }

  async function saveProxy() {
    const amount = Number(maxAmount);
    if (!amount || amount < minProxy) {
      setError(`Le montant maximum doit être au moins ${minProxy.toLocaleString("fr-TN")} TND`);
      return;
    }
    setSaving(true);
    setError("");

    if (existing) {
      await base44.entities.ProxyBid.update(existing.id, { max_amount: amount });
    } else {
      await base44.entities.ProxyBid.create({
        lot_id: lot.id,
        bidder_email: user.email,
        bidder_name: user.full_name || user.email,
        max_amount: amount,
        active: true,
      });
    }

    await loadExisting();
    setMaxAmount("");
    setSaving(false);
    setExpanded(false);
    if (onProxySet) onProxySet(amount);
  }

  async function cancelProxy() {
    if (!existing) return;
    await base44.entities.ProxyBid.update(existing.id, { active: false });
    setExisting(null);
  }

  if (!user) return null;
  // Hide if disabled globally or per lot
  if (!globalEnabled || lot.proxy_bid_enabled === false) return null;

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden mt-3">
      <button
        className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 transition text-sm font-medium text-slate-700"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-blue-600" />
          Enchère automatique (proxy)
          {existing && <span className="bg-green-100 text-green-700 text-[10px] px-1.5 py-0.5 rounded-full font-medium">Activée</span>}
        </span>
        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {expanded && (
        <div className="p-4 space-y-3 bg-white">
          <p className="text-xs text-slate-500 bg-blue-50 rounded-lg p-3 leading-relaxed">
            <strong>Comment ça marche ?</strong> Définissez le montant maximum que vous êtes prêt à payer. Le système enchérira automatiquement pour vous jusqu'à ce montant si quelqu'un vous dépasse.
          </p>

          {existing ? (
            <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl p-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <div>
                  <p className="text-sm font-semibold text-green-800">Proxy actif</p>
                  <p className="text-xs text-green-600">Max : {existing.max_amount.toLocaleString("fr-TN")} TND</p>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={cancelProxy} className="text-xs gap-1 text-red-600 hover:text-red-700 border-red-200 h-7">
                <Trash2 className="w-3 h-3" /> Annuler
              </Button>
            </div>
          ) : (
            <>
              <div className="relative">
                <input
                  type="number"
                  value={maxAmount}
                  onChange={(e) => { setMaxAmount(e.target.value); setError(""); }}
                  placeholder={`Min. ${minProxy.toLocaleString("fr-TN")} TND`}
                  className="w-full pl-4 pr-16 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">TND</span>
              </div>
              {error && (
                <div className="flex items-center gap-2 text-red-600 text-xs bg-red-50 rounded-lg p-2">
                  <AlertCircle className="w-3 h-3 flex-shrink-0" /> {error}
                </div>
              )}
              <Button onClick={saveProxy} disabled={saving || !maxAmount} className="w-full rounded-xl bg-blue-700 hover:bg-blue-800 gap-2 text-sm h-9">
                <Bot className="w-4 h-4" /> {saving ? "Enregistrement..." : "Activer l'enchère automatique"}
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}