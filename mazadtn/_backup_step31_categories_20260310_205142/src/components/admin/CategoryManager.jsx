import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, EyeOff, Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";

export default function CategoryManager({ onCategoriesChange }) {
  const [categories, setCategories] = useState([]);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadCategories(); }, []);

  async function loadCategories() {
    const data = await base44.entities.Category.list("order", 100);
    setCategories(data);
    onCategoriesChange?.(data);
  }

  async function addCategory() {
    if (!newName.trim()) return;
    const slug = newSlug.trim() || newName.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    await base44.entities.Category.create({ name: newName.trim(), slug, order: categories.length, disabled: false });
    toast.success("Catégorie ajoutée");
    setNewName("");
    setNewSlug("");
    loadCategories();
  }

  async function toggleDisabled(cat) {
    await base44.entities.Category.update(cat.id, { disabled: !cat.disabled });
    toast.success(cat.disabled ? "Catégorie activée" : "Catégorie désactivée");
    loadCategories();
  }

  async function deleteCategory(id) {
    if (!confirm("Supprimer cette catégorie ?")) return;
    await base44.entities.Category.delete(id);
    toast.success("Catégorie supprimée");
    loadCategories();
  }

  return (
    <div className="space-y-4">
      {/* Add form */}
      <div className="flex gap-2 items-end flex-wrap">
        <div className="flex-1 min-w-[160px]">
          <label className="text-xs text-slate-500 mb-1 block">Nom *</label>
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ex: Véhicules"
            className="rounded-xl"
          />
        </div>
        <div className="flex-1 min-w-[140px]">
          <label className="text-xs text-slate-500 mb-1 block">Slug (auto)</label>
          <Input
            value={newSlug}
            onChange={(e) => setNewSlug(e.target.value)}
            placeholder="Ex: vehicules"
            className="rounded-xl"
          />
        </div>
        <Button onClick={addCategory} className="rounded-xl bg-blue-700 hover:bg-blue-800 gap-2 shrink-0">
          <Plus className="w-4 h-4" /> Ajouter
        </Button>
      </div>

      {/* Category list */}
      <div className="space-y-2">
        {categories.length === 0 && (
          <p className="text-center text-slate-400 text-sm py-6">Aucune catégorie</p>
        )}
        {categories.map((cat) => (
          <div key={cat.id} className={`flex items-center gap-3 p-3 rounded-xl border ${cat.disabled ? "bg-slate-50 border-slate-100 opacity-60" : "bg-white border-slate-200"}`}>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${cat.disabled ? "line-through text-slate-400" : "text-slate-800"}`}>{cat.name}</p>
              <p className="text-xs text-slate-400">{cat.slug}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-slate-500">{cat.disabled ? "Désactivée" : "Active"}</span>
              <Switch
                checked={!cat.disabled}
                onCheckedChange={() => toggleDisabled(cat)}
              />
              <Button variant="ghost" size="icon" className="rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50" onClick={() => deleteCategory(cat.id)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}