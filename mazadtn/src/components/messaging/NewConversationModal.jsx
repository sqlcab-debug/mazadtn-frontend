import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Send, MessageSquare } from "lucide-react";

const CATEGORIES = [
  { value: "general", label: "“ Question générale" },
  { value: "lot_question", label: "ðŸ“¦ Question sur un lot" },
  { value: "payment_issue", label: "ðŸ’³ Problème de paiement" },
  { value: "other", label: "ðŸ’¬ Autre" },
];

export default function NewConversationModal({ user, prefillLotId, prefillLotTitle, onClose, onCreated }) {
  const [subject, setSubject] = useState(prefillLotTitle ? `Question sur : ${prefillLotTitle}` : "");
  const [category, setCategory] = useState(prefillLotTitle ? "lot_question" : "general");
  const [message, setMessage] = useState("");
  const [lotId, setLotId] = useState(prefillLotId || "");
  const [lotTitle, setLotTitle] = useState(prefillLotTitle || "");
  const [creating, setCreating] = useState(false);

  async function handleCreate() {
    if (!subject.trim() || !message.trim()) return;
    setCreating(true);

    const conv = await base44.entities.Conversation.create({
      subject: subject.trim(),
      category,
      user_email: user.email,
      user_name: user.full_name || user.email,
      status: "open",
      unread_admin: true,
      unread_user: false,
      last_message_preview: message.trim().slice(0, 80),
      last_message_date: new Date().toISOString(),
      ...(lotId && { lot_id: lotId }),
      ...(lotTitle && { lot_title: lotTitle }),
    });

    await base44.entities.Message.create({
      conversation_id: conv.id,
      sender_email: user.email,
      sender_name: user.full_name || user.email,
      sender_role: "user",
      content: message.trim(),
    });

    setCreating(false);
    onCreated(conv);
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-blue-600" />
            Nouveau message
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-xl">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Form */}
        <div className="p-5 space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Catégorie</label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {category === "lot_question" && (
            <div>
              <label className="text-sm font-medium mb-1.5 block">Référence du lot <span className="text-slate-400 font-normal">(optionnel)</span></label>
              <Input
                value={lotTitle}
                onChange={(e) => setLotTitle(e.target.value)}
                placeholder="Ex: Véhicule Peugeot 308..."
                className="rounded-xl"
              />
            </div>
          )}

          <div>
            <label className="text-sm font-medium mb-1.5 block">Sujet <span className="text-red-500">*</span></label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ex: Question sur les frais de livraison"
              className="rounded-xl"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Message <span className="text-red-500">*</span></label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Décrivez votre question ou problème en détail..."
              className="resize-none min-h-[120px] rounded-xl"
            />
          </div>

          <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-3">
            ðŸ’¬ Votre message sera transmis à l'équipe MazadTN. Vous recevrez une réponse dans les meilleurs délais.
          </p>
        </div>

        {/* Footer */}
        <div className="flex gap-2 justify-end px-5 pb-5">
          <Button variant="outline" onClick={onClose} className="rounded-xl">Annuler</Button>
          <Button
            onClick={handleCreate}
            disabled={creating || !subject.trim() || !message.trim()}
            className="bg-blue-700 hover:bg-blue-800 rounded-xl gap-2"
          >
            {creating ? (
              <span className="flex items-center gap-2"><span className="animate-spin">³</span> Envoi...</span>
            ) : (
              <><Send className="h-4 w-4" /> Envoyer</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}