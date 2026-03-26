import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Gavel, Trophy, Clock, XCircle, CheckCircle, Package, Heart,
  AlertCircle, CreditCard, TrendingUp, Zap
} from "lucide-react";
import { logActivity } from "../utils/logActivity";

const STATUS_CONFIG = {
  active:    { label: "En cours",   color: "bg-amber-100 text-amber-800",  icon: Clock },
  winning:   { label: "Gagnant",    color: "bg-green-100 text-green-800",  icon: CheckCircle },
  outbid:    { label: "Dépassée",   color: "bg-red-100 text-red-800",      icon: XCircle },
  won:       { label: "Remportée",  color: "bg-blue-100 text-blue-800",    icon: Trophy },
  cancelled: { label: "Annulée",    color: "bg-slate-100 text-slate-600",  icon: XCircle },
};

const TABS = [
  { id: "active",     label: "Enchères actives" },
  { id: "favorites",  label: "Lots suivis" },
  { id: "history",    label: "Historique" },
];

export default function MyBidsSection({ user }) {
  const [bids, setBids] = useState([]);
  const [lots, setLots] = useState({});
  const [favorites, setFavorites] = useState([]);
  const [favoriteLots, setFavoriteLots] = useState([]);
  const [tab, setTab] = useState("active");
  const [loading, setLoading] = useState(true);
  // quickBid state: { [lotId]: { amount: string, placing: bool, error: string } }
  const [quickBid, setQuickBid] = useState({});

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  async function loadData() {
    setLoading(true);
    const [myBids, allLots, myFavorites] = await Promise.all([
      base44.entities.Bid.filter({ bidder_email: user.email }, "-created_date", 100),
      base44.entities.Lot.list("-created_date", 300),
      base44.entities.Favorite.filter({ user_email: user.email }),
    ]);

    const lotsMap = {};
    allLots.forEach((l) => { lotsMap[l.id] = l; });

    setBids(myBids);
    setLots(lotsMap);
    setFavorites(myFavorites);

    const favLotIds = myFavorites.map((f) => f.lot_id);
    const uniqueFavLots = favLotIds.map((id) => lotsMap[id]).filter(Boolean);
    setFavoriteLots(uniqueFavLots);

    setLoading(false);
  }

  async function placeBid(lot, amount) {
    const lotId = lot.id;
    setQuickBid((prev) => ({ ...prev, [lotId]: { ...prev[lotId], placing: true, error: "" } }));

    const currentPrice = lot.current_price || lot.starting_price || 0;
    const increment = lot.bid_increment || 100;
    const minBid = currentPrice + increment;

    if (Number(amount) < minBid) {
      setQuickBid((prev) => ({ ...prev, [lotId]: { ...prev[lotId], placing: false, error: `Minimum : ${minBid.toLocaleString("fr-TN")} TND` } }));
      return;
    }

    const existingBids = await base44.entities.Bid.filter({ lot_id: lotId, status: "active" });
    const currentWinner = existingBids.sort((a, b) => b.amount - a.amount)[0];
    await Promise.all(existingBids.map((b) => base44.entities.Bid.update(b.id, { status: "outbid" })));

    const newBid = await base44.entities.Bid.create({
      lot_id: lotId,
      amount: Number(amount),
      bidder_email: user.email,
      bidder_name: user.full_name || user.email,
      status: "active",
    });
    await base44.entities.Lot.update(lotId, {
      current_price: Number(amount),
      bid_count: (lot.bid_count || 0) + 1,
    });
    await logActivity({ action: "bid_placed", entity_type: "bid", entity_id: newBid.id, entity_label: lot.title, actor: user, details: `Enchère rapide de ${Number(amount).toLocaleString("fr-TN")} TND sur "${lot.title}"` });

    if (currentWinner && currentWinner.bidder_email !== user.email) {
      await base44.entities.Notification.create({
        user_email: currentWinner.bidder_email,
        type: "outbid",
        title: "Vous avez été surenchéri !",
        message: `Votre enchère sur "${lot.title}" a été dépassée. Nouvelle enchère : ${Number(amount).toLocaleString("fr-TN")} TND.`,
        lot_id: lotId,
        read: false,
      });
    }

    setQuickBid((prev) => ({ ...prev, [lotId]: { amount: "", placing: false, error: "" } }));
    await loadData();
  }

  const activeBids = bids.filter((b) => ["active", "winning", "outbid"].includes(b.status));
  const historyBids = bids.filter((b) => ["won", "cancelled"].includes(b.status));
  const activeFavoriteLots = favoriteLots.filter((l) => l.status === "active" && new Date(l.end_date) > new Date());

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gavel className="h-5 w-5 text-blue-600" />
          Mes Enchères
        </CardTitle>
        <CardDescription>Suivez vos enchères actives, lots suivis et historique</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Tabs */}
        <div className="flex gap-2 flex-wrap">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                tab === t.id
                  ? "bg-blue-700 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t.label}
              {t.id === "active" && activeBids.length > 0 && (
                <span className="ml-1.5 bg-white/30 rounded-full text-xs px-1.5">{activeBids.length}</span>
              )}
              {t.id === "favorites" && activeFavoriteLots.length > 0 && (
                <span className="ml-1.5 bg-white/30 rounded-full text-xs px-1.5">{activeFavoriteLots.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* Enchères actives */}
        {tab === "active" && (
          <div className="space-y-3">
            {activeBids.length === 0 ? (
              <EmptyState icon={Gavel} text="Aucune enchère active en cours" link={createPageUrl("Catalogue")} />
            ) : (
              activeBids.map((bid) => {
                const lot = lots[bid.lot_id];
                const isEnded = lot ? new Date(lot.end_date) < new Date() : false;
                const cfg = STATUS_CONFIG[bid.status] || STATUS_CONFIG.active;
                const Icon = cfg.icon;
                return (
                  <BidCard
                    key={bid.id}
                    bid={bid}
                    lot={lot}
                    statusConfig={cfg}
                    isEnded={isEnded}
                    user={user}
                    quickBidState={quickBid[bid.lot_id] || {}}
                    onQuickBidChange={(val) =>
                      setQuickBid((prev) => ({ ...prev, [bid.lot_id]: { ...prev[bid.lot_id], amount: val } }))
                    }
                    onPlaceBid={(amount) => placeBid(lot, amount)}
                  />
                );
              })
            )}
          </div>
        )}

        {/* Lots suivis */}
        {tab === "favorites" && (
          <div className="space-y-3">
            {activeFavoriteLots.length === 0 ? (
              <EmptyState icon={Heart} text="Aucun lot suivi en cours" link={createPageUrl("Catalogue")} />
            ) : (
              activeFavoriteLots.map((lot) => {
                const myBidOnLot = bids.find((b) => b.lot_id === lot.id && ["active", "winning"].includes(b.status));
                const isEnded = new Date(lot.end_date) < new Date();
                return (
                  <FavoriteLotCard
                    key={lot.id}
                    lot={lot}
                    myBid={myBidOnLot}
                    isEnded={isEnded}
                    user={user}
                    quickBidState={quickBid[lot.id] || {}}
                    onQuickBidChange={(val) =>
                      setQuickBid((prev) => ({ ...prev, [lot.id]: { ...prev[lot.id], amount: val } }))
                    }
                    onPlaceBid={(amount) => placeBid(lot, amount)}
                  />
                );
              })
            )}
          </div>
        )}

        {/* Historique */}
        {tab === "history" && (
          <div className="space-y-3">
            {historyBids.length === 0 ? (
              <EmptyState icon={Trophy} text="Aucun historique d'enchères" link={createPageUrl("Catalogue")} />
            ) : (
              historyBids.map((bid) => {
                const lot = lots[bid.lot_id];
                const cfg = STATUS_CONFIG[bid.status] || STATUS_CONFIG.won;
                return (
                  <div key={bid.id} className="flex items-center gap-3 p-3 border rounded-xl hover:bg-slate-50 transition">
                    <LotThumb lot={lot} />
                    <div className="flex-1 min-w-0">
                      <Link to={createPageUrl("LotDetail") + `?id=${bid.lot_id}`} className="font-medium text-sm text-slate-900 hover:text-blue-700 line-clamp-1">
                        {lot?.title || "Lot #" + bid.lot_id.slice(0, 8)}
                      </Link>
                      <p className="text-xs text-slate-400 mt-0.5">{new Date(bid.created_date).toLocaleDateString("fr-FR")}</p>
                    </div>
                    <div className="text-right flex-shrink-0 space-y-1">
                      <p className="font-bold text-slate-900">{bid.amount?.toLocaleString("fr-TN")} TND</p>
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${cfg.color}`}>
                        <cfg.icon className="w-3 h-3" /> {cfg.label}
                      </span>
                      {bid.status === "won" && (
                        <div>
                          <Link to={createPageUrl("Payment") + `?lot_id=${bid.lot_id}&bid_id=${bid.id}`}>
                            <Button size="sm" className="h-6 text-[10px] rounded-lg px-2 bg-blue-700 hover:bg-blue-800">
                              <CreditCard className="w-3 h-3 mr-1" /> Payer
                            </Button>
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function BidCard({ bid, lot, statusConfig, isEnded, user, quickBidState, onQuickBidChange, onPlaceBid }) {
  const [showBid, setShowBid] = useState(false);
  const currentPrice = lot?.current_price || lot?.starting_price || 0;
  const increment = lot?.bid_increment || 100;
  const minBid = currentPrice + increment;
  const quickAmounts = [minBid, minBid + increment, minBid + increment * 2];

  return (
    <div className={`border rounded-xl p-3 transition ${bid.status === "outbid" ? "border-red-200 bg-red-50/30" : "border-slate-200 bg-white"}`}>
      <div className="flex items-start gap-3">
        <LotThumb lot={lot} />
        <div className="flex-1 min-w-0">
          <Link to={createPageUrl("LotDetail") + `?id=${bid.lot_id}`} className="font-medium text-sm text-slate-900 hover:text-blue-700 line-clamp-1">
            {lot?.title || "Lot #" + bid.lot_id.slice(0, 8)}
          </Link>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${statusConfig.color}`}>
              <statusConfig.icon className="w-3 h-3" /> {statusConfig.label}
            </span>
            <span className="text-xs text-slate-500">Mon offre : <strong>{bid.amount?.toLocaleString("fr-TN")} TND</strong></span>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-xs text-slate-400">Prix actuel</p>
          <p className="font-bold text-blue-900">{currentPrice.toLocaleString("fr-TN")} TND</p>
          {!isEnded && bid.status === "outbid" && (
            <Button size="sm" className="mt-1 h-7 text-xs bg-blue-700 hover:bg-blue-800 rounded-lg gap-1" onClick={() => setShowBid(!showBid)}>
              <Zap className="w-3 h-3" /> Surenchérir
            </Button>
          )}
        </div>
      </div>

      {/* Inline quick bid */}
      {showBid && !isEnded && (
        <QuickBidPanel
          minBid={minBid}
          quickAmounts={quickAmounts}
          state={quickBidState}
          onChange={onQuickBidChange}
          onPlace={onPlaceBid}
          onClose={() => setShowBid(false)}
        />
      )}
    </div>
  );
}

function FavoriteLotCard({ lot, myBid, isEnded, user, quickBidState, onQuickBidChange, onPlaceBid }) {
  const [showBid, setShowBid] = useState(false);
  const currentPrice = lot.current_price || lot.starting_price || 0;
  const increment = lot.bid_increment || 100;
  const minBid = currentPrice + increment;
  const quickAmounts = [minBid, minBid + increment, minBid + increment * 2];

  return (
    <div className="border border-slate-200 rounded-xl p-3 bg-white">
      <div className="flex items-start gap-3">
        <LotThumb lot={lot} />
        <div className="flex-1 min-w-0">
          <Link to={createPageUrl("LotDetail") + `?id=${lot.id}`} className="font-medium text-sm text-slate-900 hover:text-blue-700 line-clamp-1">
            {lot.title}
          </Link>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <Heart className="w-3 h-3 text-red-400" />
            {myBid ? (
              <span className="text-xs text-green-700 font-medium">Ma mise : {myBid.amount?.toLocaleString("fr-TN")} TND</span>
            ) : (
              <span className="text-xs text-slate-500">Pas encore enchéri</span>
            )}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-xs text-slate-400">Prix actuel</p>
          <p className="font-bold text-blue-900">{currentPrice.toLocaleString("fr-TN")} TND</p>
          {!isEnded && (
            <Button size="sm" className="mt-1 h-7 text-xs bg-blue-700 hover:bg-blue-800 rounded-lg gap-1" onClick={() => setShowBid(!showBid)}>
              <TrendingUp className="w-3 h-3" /> Enchérir
            </Button>
          )}
        </div>
      </div>
      {showBid && !isEnded && (
        <QuickBidPanel
          minBid={minBid}
          quickAmounts={quickAmounts}
          state={quickBidState}
          onChange={onQuickBidChange}
          onPlace={onPlaceBid}
          onClose={() => setShowBid(false)}
        />
      )}
    </div>
  );
}

function QuickBidPanel({ minBid, quickAmounts, state, onChange, onPlace, onClose }) {
  return (
    <div className="mt-3 pt-3 border-t border-slate-200 space-y-2">
      <div className="grid grid-cols-3 gap-2">
        {quickAmounts.map((amount) => (
          <Button
            key={amount}
            variant="outline"
            size="sm"
            className="text-xs rounded-lg"
            onClick={() => onPlace(amount)}
            disabled={state.placing}
          >
            {amount.toLocaleString("fr-TN")} TND
          </Button>
        ))}
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="number"
            value={state.amount || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={`Min. ${minBid.toLocaleString("fr-TN")}`}
            className="w-full pl-3 pr-12 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">TND</span>
        </div>
        <Button size="sm" className="bg-blue-700 hover:bg-blue-800 rounded-lg" disabled={state.placing || !state.amount} onClick={() => onPlace(state.amount)}>
          {state.placing ? "..." : <Zap className="w-4 h-4" />}
        </Button>
        <Button size="sm" variant="ghost" className="rounded-lg" onClick={onClose}>œ•</Button>
      </div>
      {state.error && (
        <p className="text-xs text-red-600 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{state.error}</p>
      )}
    </div>
  );
}

function LotThumb({ lot }) {
  return lot?.images?.[0] ? (
    <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
      <img src={lot.images[0]} alt="" className="w-full h-full object-cover" />
    </div>
  ) : (
    <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
      <Package className="w-6 h-6 text-slate-300" />
    </div>
  );
}

function EmptyState({ icon: Icon, text, link }) {
  return (
    <div className="text-center py-10">
      <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
        <Icon className="w-6 h-6 text-slate-300" />
      </div>
      <p className="text-slate-500 text-sm">{text}</p>
      <Link to={link} className="text-blue-600 text-sm underline mt-2 inline-block">Parcourir le catalogue</Link>
    </div>
  );
}