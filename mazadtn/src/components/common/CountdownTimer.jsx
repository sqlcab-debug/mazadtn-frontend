import { useState, useEffect } from "react";
import { Clock, Flame, AlertTriangle } from "lucide-react";

export default function CountdownTimer({ endDate, className = "", large = false }) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(endDate));

  function getTimeLeft(end) {
    const diff = new Date(end) - new Date();
    if (diff <= 0) return null;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds, total: diff };
  }

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(getTimeLeft(endDate)), 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  if (!timeLeft) {
    if (large) {
      return (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <AlertTriangle className="w-5 h-5 text-red-500" />
          <span className="font-bold text-red-600">Enchère terminée</span>
        </div>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1 text-red-600 font-medium text-xs ${className}`}>
        <Clock className="w-3 h-3" /> Terminé
      </span>
    );
  }

  const isUrgent = timeLeft.total < 1000 * 60 * 10;   // < 10 min †’ rouge urgent
  const isWarning = timeLeft.total < 1000 * 60 * 60;  // < 1 heure †’ orange

  if (large) {
    // Grand affichage pour la page lot
    const segments = timeLeft.days > 0
      ? [
          { val: timeLeft.days, label: "Jours" },
          { val: timeLeft.hours, label: "Heures" },
          { val: timeLeft.minutes, label: "Min" },
          { val: timeLeft.seconds, label: "Sec" },
        ]
      : [
          { val: timeLeft.hours, label: "Heures" },
          { val: timeLeft.minutes, label: "Min" },
          { val: timeLeft.seconds, label: "Sec" },
        ];

    const bgColor = isUrgent ? "bg-red-50 border-red-200" : isWarning ? "bg-orange-50 border-orange-200" : "bg-blue-50 border-blue-200";
    const textColor = isUrgent ? "text-red-700" : isWarning ? "text-orange-700" : "text-blue-700";
    const blockBg = isUrgent ? "bg-red-600" : isWarning ? "bg-orange-500" : "bg-blue-700";

    return (
      <div className={`rounded-xl border px-4 py-3 ${bgColor}`}>
        <div className="flex items-center gap-1.5 mb-2">
          {isUrgent ? <Flame className={`w-4 h-4 ${textColor} animate-pulse`} /> : <Clock className={`w-4 h-4 ${textColor}`} />}
          <span className={`text-xs font-semibold uppercase tracking-wide ${textColor}`}>
            {isUrgent ? "š¡ Fin imminente !" : isWarning ? "Fin dans moins d'une heure" : "Fin de l'enchère dans"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {segments.map((s, i) => (
            <div key={s.label} className="flex items-center gap-2">
              <div className="text-center">
                <div className={`${blockBg} text-white rounded-lg px-3 py-1.5 min-w-[2.5rem] text-center`}>
                  <span className="text-xl font-bold tabular-nums">{String(s.val).padStart(2, "0")}</span>
                </div>
                <p className={`text-[10px] font-medium mt-0.5 ${textColor}`}>{s.label}</p>
              </div>
              {i < segments.length - 1 && <span className={`text-xl font-bold ${textColor} -mt-4`}>:</span>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Compact version (for cards etc.)
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium text-xs ${isUrgent ? "text-red-600 animate-pulse" : isWarning ? "text-orange-500" : "text-amber-600"} ${className}`}>
      {isUrgent ? <Flame className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
      {timeLeft.days > 0 && `${timeLeft.days}j `}
      {String(timeLeft.hours).padStart(2, "0")}h{" "}
      {String(timeLeft.minutes).padStart(2, "0")}m{" "}
      {String(timeLeft.seconds).padStart(2, "0")}s
    </span>
  );
}