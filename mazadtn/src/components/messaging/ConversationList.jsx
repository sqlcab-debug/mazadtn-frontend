import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Plus } from "lucide-react";

const STATUS_COLORS = {
  open: "bg-blue-100 text-blue-800",
  in_progress: "bg-amber-100 text-amber-800",
  resolved: "bg-green-100 text-green-800",
};
const STATUS_LABELS = { open: "Ouvert", in_progress: "En cours", resolved: "Résolu" };
const CATEGORY_LABELS = {
  general: "Général",
  lot_question: "Question lot",
  payment_issue: "Paiement",
  other: "Autre",
};

export default function ConversationList({ conversations, selectedId, onSelect, loading, isAdmin, onNew }) {
  if (loading) {
    return (
      <div className="flex-1 p-4 space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between flex-shrink-0">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
          <MessageSquare className="h-4 w-4 text-blue-600" />
          {isAdmin ? "Toutes les conversations" : "Mes messages"}
          {conversations.filter((c) => isAdmin ? c.unread_admin : c.unread_user).length > 0 && (
            <span className="bg-blue-600 text-white text-[10px] rounded-full px-1.5">
              {conversations.filter((c) => isAdmin ? c.unread_admin : c.unread_user).length}
            </span>
          )}
        </h2>
        {!isAdmin && (
          <Button size="sm" onClick={onNew} className="gap-1 bg-blue-700 hover:bg-blue-800 rounded-xl h-7 text-xs">
            <Plus className="h-3 w-3" /> Nouveau
          </Button>
        )}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center h-full">
            <MessageSquare className="h-10 w-10 text-slate-200 mb-3" />
            <p className="text-sm text-slate-500">Aucune conversation</p>
            {!isAdmin && (
              <p className="text-xs text-slate-400 mt-1">Cliquez sur "Nouveau" pour commencer</p>
            )}
          </div>
        ) : (
          conversations.map((conv) => {
            const isUnread = isAdmin ? conv.unread_admin : conv.unread_user;
            const isSelected = conv.id === selectedId;
            return (
              <div
                key={conv.id}
                onClick={() => onSelect(conv.id)}
                className={`p-3.5 border-b cursor-pointer transition hover:bg-slate-50 ${
                  isSelected ? "bg-blue-50 border-l-[3px] border-l-blue-600" : ""
                }`}
              >
                <div className="flex items-start gap-2">
                  {isUnread && (
                    <div className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0 mt-1.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <p className={`text-sm line-clamp-1 ${isUnread ? "font-semibold text-slate-900" : "font-medium text-slate-700"}`}>
                        {conv.subject}
                      </p>
                      <Badge className={`text-[10px] px-1.5 py-0 flex-shrink-0 ${STATUS_COLORS[conv.status] || STATUS_COLORS.open}`}>
                        {STATUS_LABELS[conv.status] || "Ouvert"}
                      </Badge>
                    </div>
                    {isAdmin && (
                      <p className="text-xs text-slate-500 mt-0.5">{conv.user_name || conv.user_email}</p>
                    )}
                    {conv.last_message_preview && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{conv.last_message_preview}</p>
                    )}
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] text-slate-400">{CATEGORY_LABELS[conv.category] || ""}</span>
                      {conv.last_message_date && (
                        <span className="text-[10px] text-slate-400">
                          {new Date(conv.last_message_date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}