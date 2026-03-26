import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import ConversationList from "../components/messaging/ConversationList";
import MessageThread from "../components/messaging/MessageThread";
import NewConversationModal from "../components/messaging/NewConversationModal";
import { MessageSquare } from "lucide-react";

export default function Messages() {
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Pre-fill from URL params (e.g. coming from a lot page)
  const urlParams = new URLSearchParams(window.location.search);
  const prefillLotId = urlParams.get("lot_id");
  const prefillLotTitle = urlParams.get("lot_title");

  useEffect(() => {
    base44.auth.me().then((u) => {
      if (!u) { base44.auth.redirectToLogin(); return; }
      setUser(u);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  useEffect(() => {
    if (user) {
      loadConversations();
      // Auto-open new modal if lot params in URL
      if (prefillLotId || prefillLotTitle) setShowModal(true);
    }
  }, [user]);

  async function loadConversations() {
    setLoading(true);
    let convos;
    if (user.role === "admin") {
      convos = await base44.entities.Conversation.list("-last_message_date", 200);
    } else {
      convos = await base44.entities.Conversation.filter({ user_email: user.email }, "-last_message_date", 100);
    }
    setConversations(convos);
    setLoading(false);
  }

  const selectedConv = conversations.find((c) => c.id === selectedId);

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="h-6 w-6 text-blue-600" />
          Messagerie
        </h1>
        <p className="text-slate-500 text-sm mt-0.5">
          {user?.role === "admin"
            ? "Gérez toutes les conversations avec les utilisateurs"
            : "Contactez l'équipe MazadTN pour toute question"}
        </p>
      </div>

      <div
        className="flex border rounded-2xl overflow-hidden bg-white shadow-sm"
        style={{ height: "calc(100vh - 220px)", minHeight: "500px" }}
      >
        {/* Left: Conversation List */}
        <div
          className={`w-full md:w-80 flex-shrink-0 border-r flex flex-col ${
            selectedId ? "hidden md:flex" : "flex"
          }`}
        >
          <ConversationList
            conversations={conversations}
            selectedId={selectedId}
            onSelect={setSelectedId}
            loading={loading}
            isAdmin={user?.role === "admin"}
            onNew={() => setShowModal(true)}
          />
        </div>

        {/* Right: Thread */}
        <div
          className={`flex-1 flex flex-col ${!selectedId ? "hidden md:flex" : "flex"}`}
        >
          {selectedConv ? (
            <MessageThread
              conversation={selectedConv}
              user={user}
              onBack={() => setSelectedId(null)}
              onConversationUpdate={loadConversations}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400 bg-slate-50">
              <div className="text-center">
                <MessageSquare className="h-14 w-14 mx-auto mb-4 text-slate-200" />
                <p className="font-medium text-slate-500">Sélectionnez une conversation</p>
                {!user || user.role !== "admin" ? (
                  <p className="text-sm text-slate-400 mt-1">ou créez-en une nouvelle</p>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && user && (
        <NewConversationModal
          user={user}
          prefillLotId={prefillLotId}
          prefillLotTitle={prefillLotTitle}
          onClose={() => setShowModal(false)}
          onCreated={(conv) => {
            loadConversations();
            setSelectedId(conv.id);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}