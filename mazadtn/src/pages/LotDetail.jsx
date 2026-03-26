import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import BidPanel from "../components/lots/BidPanel";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const SOCKET_URL = "http://localhost:3000";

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

function getImageUrl(lot) {
  return lot?.imageUrl || lot?.image_url || "";
}

function getLocation(lot) {
  return (
    lot?.location ||
    [lot?.locationCity, lot?.locationGovernorate].filter(Boolean).join(", ") ||
    "-"
  );
}

function formatCountdown(targetDate) {
  if (!targetDate) return "€”";

  const end = new Date(targetDate).getTime();
  const now = Date.now();
  const diff = Math.max(0, end - now);

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days}j ${hours}h ${minutes}m ${seconds}s`;
  }

  return `${hours}h ${minutes}m ${seconds}s`;
}

export default function LotDetail() {
  const { id } = useParams();
  const socketRef = useRef(null);

  const [lot, setLot] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [liveMessage, setLiveMessage] = useState("");
  const [extendMessage, setExtendMessage] = useState("");
  const [nowTick, setNowTick] = useState(Date.now());

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [lotData, bidsData] = await Promise.all([
        apiRequest(`/lots/${id}`),
        apiRequest(`/bids/lot/${id}`),
      ]);

      setLot(lotData || null);
      setBids(Array.isArray(bidsData) ? bidsData : []);
    } catch (err) {
      setError(err.message || "Impossible de charger le lot");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    loadData();
  }, [id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowTick(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!id) return;

    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join_lot", { lotId: id });
    });

    socket.on("bid_created", (payload) => {
      setLiveMessage("Nouvelle enchère reçue en temps réel.");
      setBids((prev) => {
        const exists = prev.some((x) => x.id === payload.id);
        if (exists) return prev;
        return [payload, ...prev];
      });
    });

    socket.on("lot_updated", (payload) => {
      setLot((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          currentPrice: payload.currentPrice,
          bidCount: payload.bidCount,
          status: payload.status || prev.status,
          endsAt: payload.endsAt || prev.endsAt,
        };
      });

      if (payload.antiSnipingExtended) {
        setExtendMessage("Fin d'enchère prolongée automatiquement suite à une enchère tardive.");
      }
    });

    return () => {
      socket.emit("leave_lot", { lotId: id });
      socket.disconnect();
    };
  }, [id]);

  useEffect(() => {
    if (!liveMessage) return;
    const t = setTimeout(() => setLiveMessage(""), 3000);
    return () => clearTimeout(t);
  }, [liveMessage]);

  useEffect(() => {
    if (!extendMessage) return;
    const t = setTimeout(() => setExtendMessage(""), 6000);
    return () => clearTimeout(t);
  }, [extendMessage]);

  const handleBidCreated = async () => {
    await loadData();
  };

  const countdown = useMemo(() => {
    nowTick;
    return formatCountdown(lot?.endsAt || lot?.ends_at || null);
  }, [lot, nowTick]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="text-slate-500">Chargement...</div>
      </div>
    );
  }

  if (error || !lot) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-4">
        <div className="text-red-600">{error || "Lot introuvable."}</div>
        <Link to="/catalogue" className="text-blue-700 hover:underline">
          Retour au catalogue
        </Link>
      </div>
    );
  }

  const imageUrl = getImageUrl(lot);
  const currentPrice = lot?.currentPrice ?? lot?.current_price ?? 0;
  const startingPrice = lot?.startingPrice ?? lot?.starting_price ?? 0;
  const bidCount = lot?.bidCount ?? lot?.bid_count ?? 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div>
        <Link to="/catalogue" className="text-sm text-blue-700 hover:underline">
          † Retour au catalogue
        </Link>
      </div>

      {liveMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {liveMessage}
        </div>
      )}

      {extendMessage && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          {extendMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border rounded-2xl overflow-hidden">
            <div className="aspect-[16/9] bg-slate-100 flex items-center justify-center">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={lot.title || "Lot"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-slate-400">Aucune image</div>
              )}
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900">
                  {lot.title || "Sans titre"}
                </h1>

                <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                  {lot.status || "-"}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div className="rounded-xl bg-slate-50 border p-3">
                  <div className="text-xs text-slate-500">Prix actuel</div>
                  <div className="font-semibold text-slate-900">{currentPrice}</div>
                </div>

                <div className="rounded-xl bg-slate-50 border p-3">
                  <div className="text-xs text-slate-500">Prix départ</div>
                  <div className="font-semibold text-slate-900">{startingPrice}</div>
                </div>

                <div className="rounded-xl bg-slate-50 border p-3">
                  <div className="text-xs text-slate-500">Enchères</div>
                  <div className="font-semibold text-slate-900">{bidCount}</div>
                </div>

                <div className="rounded-xl bg-slate-50 border p-3">
                  <div className="text-xs text-slate-500">Lieu</div>
                  <div className="font-semibold text-slate-900">{getLocation(lot)}</div>
                </div>

                <div className="rounded-xl bg-slate-50 border p-3">
                  <div className="text-xs text-slate-500">Temps restant</div>
                  <div className="font-semibold text-slate-900">{countdown}</div>
                </div>
              </div>

              <div>
                <h2 className="font-semibold text-slate-900 mb-2">Description</h2>
                <p className="text-slate-600 whitespace-pre-line">
                  {lot.description || "Aucune description."}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-600">
                <div>
                  <span className="font-medium">Numéro lot :</span>{" "}
                  {lot.lotNumber || lot.lot_number || "-"}
                </div>
                <div>
                  <span className="font-medium">Début :</span>{" "}
                  {lot.startsAt ? new Date(lot.startsAt).toLocaleString() : "-"}
                </div>
                <div>
                  <span className="font-medium">Fin :</span>{" "}
                  {(lot.endsAt || lot.ends_at)
                    ? new Date(lot.endsAt || lot.ends_at).toLocaleString()
                    : "-"}
                </div>
                <div>
                  <span className="font-medium">Condition :</span>{" "}
                  {lot.condition || "-"}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <BidPanel lot={lot} bids={bids} onBidCreated={handleBidCreated} />
        </div>
      </div>
    </div>
  );
}