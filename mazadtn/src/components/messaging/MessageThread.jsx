import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Send, CheckCheck, Tag, Package } from "lucide-react";

const STATUS_LABELS = { open: "Ouvert", in_progress: "En cours", resolved: "Résolu" };
const STATUS_COLORS = {
  open: "bg-blue-100 text-blue-800",
  in_progress: "bg-amber-100 text-amber-800",
  resolved: "bg-green-100 text-green-800",
};
const CATEGORY_LABELS = {
  general: "Général",
  lot_question: "Question lot",
  payment_issue: "Paiement",
  other: "Autre",
};

export default function MessageThread({ conversation, user, onBack, onConversationUpdate }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    loadMessages();
    markAsRead();
  }, [conversation.id]);

  useEffect(() => {
    const unsubscribe = base44.entities.Message.subscribe((event) => {
      if (event.data?.conversation_id === conversation.id && event.type === "create") {
        setMessages((prev) => {
          if (prev.find((m) => m.id === event.data.id)) return prev;
          return [...prev, event.data];
        });
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
      }
    });
    return unsubscribe;
  }, [conversation.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadMessages() {
    setLoading(true);
    const msgs = await base44.entities.Message.filter({ conversation_id: conversation.id }, "created_date", 200);
    setMessages(msgs);
    setLoading(false);
  }

  async function markAsRead() {
    if (isAdmin && conversation.unread_admin) {
      await base44.entities.Conversation.update(conversation.id, { unread_admin: false });
      onConversationUpdate();
    } else if (!isAdmin && conversation.unread_user) {
      await base44.entities.Conversation.update(conversation.id, { unread_user: false });
      onConversationUpdate();
    }
  }

  async function sendMessage() {
    if (!newMessage.trim()) return;
    setSending(true);
    const content = newMessage.trim();
    setNewMessage("");

    await base44.entities.Message.create({
      conversation_id: conversation.id,
      sender_email: user.email,
      sender_name: user.full_name || user.email,
      sender_role: isAdmin ? "admin" : "user",
      content,
    });

    await base44.entities.Conversation.update(conversation.id, {
      last_message_preview: content.slice(0, 80),
      last_message_date: new Date().toISOString(),
      unread_admin: !isAdmin,
      unread_user: isAdmin,
      status: conversation.status === "open" ? "in_progress" : conversation.status,
    });

    setSending(false);
    onConversationUpdate();
  }

  async function changeStatus(status) {
    await base44.entities.Conversation.update(conversation.id, { status });
    onConversationUpdate();
  }

  return (
    <div className="flex flex-col h-full">
      {/* Thread Header */}
      <div className="p-4 border-b flex items-center gap-3 flex-shrink-0 bg-white">
        <Button variant="ghost" size="icon" className="md:hidden flex-shrink-0 -ml-1" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-slate-900 text-sm line-clamp-1">{conversation.subject}</h3>
            <Badge className={`text-[10px] px-1.5 flex-shrink-0 ${STATUS_COLORS[conversation.status] || STATUS_COLORS.open}`}>
              {STATUS_LABELS[conversation.status] || "Ouvert"}
            </Badge>
          </div>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            {isAdmin && <p className="text-xs text-slate-500 font-medium">{conversation.user_name || conversation.user_email}</p>}
            {conversation.category && (
              <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                <Tag className="w-2.5 h-2.5" /> {CATEGORY_LABELS[conversation.category]}
              </span>
            )}
            {conversation.lot_title && (
              <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                <Package className="w-2.5 h-2.5" /> {conversation.lot_title}
              </span>
            )}
          </div>
        </div>
        {isAdmin && conversation.status !== "resolved" && (
          <Button size="sm" variant="outline" className="text-xs h-7 rounded-lg flex-shrink-0 gap-1" onClick={() => changeStatus("resolved")}>
            <CheckCheck className="h-3 w-3" /> Résoudre
          </Button>
        )}
        {isAdmin && conversation.status === "resolved" && (
          <Button size="sm" variant="outline" className="text-xs h-7 rounded-lg flex-shrink-0" onClick={() => changeStatus("open")}>
            Rouvrir
          </Button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`h-12 bg-white rounded-2xl animate-pulse w-2/3 ${i % 2 === 0 ? "ml-auto" : ""}`} />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-sm text-slate-400 py-8">Démarrez la conversation en envoyant un message</p>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.sender_email === user.email;
            return (
              <div key={msg.id} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 shadow-sm ${
                    isOwn
                      ? "bg-blue-700 text-white rounded-br-sm"
                      : msg.sender_role === "admin"
                      ? "bg-amber-50 border border-amber-200 text-slate-900 rounded-bl-sm"
                      : "bg-white border border-slate-200 text-slate-900 rounded-bl-sm"
                  }`}
                >
                  {!isOwn && (
                    <p className={`text-[10px] font-semibold mb-1 ${msg.sender_role === "admin" ? "text-amber-700" : "text-slate-500"}`}>
                      {msg.sender_role === "admin" ? "ðŸ›¡ï¸ Ã‰quipe MazadTN" : msg.sender_name || msg.sender_email}
                    </p>
                  )}
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  <p className={`text-[10px] mt-1 ${isOwn ? "text-blue-200 text-right" : "text-slate-400"}`}>
                    {new Date(msg.created_date).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                    {" · "}
                    {new Date(msg.created_date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Reply Box */}
      {conversation.status !== "resolved" ? (
        <div className="p-4 border-t bg-white flex gap-2 items-end flex-shrink-0">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Votre message... (Entrée pour envoyer, Maj+Entrée pour saut de ligne)"
            className="flex-1 resize-none rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] max-h-36"
            rows={1}
          />
          <Button
            onClick={sendMessage}
            disabled={sending || !newMessage.trim()}
            className="bg-blue-700 hover:bg-blue-800 rounded-xl flex-shrink-0 h-11 w-11"
            size="icon"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="p-3 bg-green-50 border-t text-center text-sm text-green-700 flex-shrink-0">
          œ“ Cette conversation est marquée comme résolue.
          {isAdmin && (
            <button className="ml-2 underline text-green-700 text-sm" onClick={() => changeStatus("open")}>
              Rouvrir
            </button>
          )}
        </div>
      )}
    </div>
  );
}