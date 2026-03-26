import { GripVertical, Eye, EyeOff, X } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

export default function DashboardCustomizer({ allWidgets, activeWidgets, onSave, onClose }) {
  const active = activeWidgets.filter(id => allWidgets.find(w => w.id === id));
  const inactive = allWidgets.filter(w => !active.includes(w.id));

  function handleDragEnd(result) {
    if (!result.destination) return;
    const reordered = Array.from(active);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    onSave(reordered);
  }

  function toggle(id) {
    if (active.includes(id)) {
      onSave(active.filter(w => w !== id));
    } else {
      onSave([...active, id]);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div>
            <h2 className="font-bold text-slate-800">Personnaliser le tableau de bord</h2>
            <p className="text-xs text-slate-400 mt-0.5">Glissez pour réorganiser €¢ Cliquez pour afficher/masquer</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Active widgets - draggable */}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Widgets actifs</p>
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="active">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                    {active.map((id, index) => {
                      const widget = allWidgets.find(w => w.id === id);
                      if (!widget) return null;
                      return (
                        <Draggable key={id} draggableId={id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className={`flex items-center gap-3 p-3 rounded-xl border transition ${snapshot.isDragging ? "border-blue-300 bg-blue-50 shadow-lg" : "border-slate-100 bg-white hover:border-slate-200"}`}
                            >
                              <div {...provided.dragHandleProps} className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing">
                                <GripVertical className="w-4 h-4" />
                              </div>
                              <span className="text-lg">{widget.icon}</span>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-slate-700">{widget.label}</p>
                                <p className="text-[10px] text-slate-400 truncate">{widget.description}</p>
                              </div>
                              <button onClick={() => toggle(id)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition">
                                <EyeOff className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </Draggable>
                      );
                    })}
                    {provided.placeholder}
                    {active.length === 0 && (
                      <div className="text-center py-6 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-xl">
                        Aucun widget actif
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>

          {/* Inactive widgets */}
          {inactive.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Widgets disponibles</p>
              <div className="space-y-2">
                {inactive.map(widget => (
                  <div key={widget.id} className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 opacity-60">
                    <GripVertical className="w-4 h-4 text-slate-200" />
                    <span className="text-lg">{widget.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-600">{widget.label}</p>
                      <p className="text-[10px] text-slate-400 truncate">{widget.description}</p>
                    </div>
                    <button onClick={() => toggle(widget.id)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-green-50 text-slate-400 hover:text-green-600 transition">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 pb-5">
          <button onClick={onClose} className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-sm font-medium transition">
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}