import { base44 } from "@/api/base44Client";

export async function logActivity({ action, entity_type, entity_id, entity_label, details, metadata, actor }) {
  try {
    await base44.entities.ActivityLog.create({
      action,
      entity_type,
      entity_id: entity_id || "",
      entity_label: entity_label || "",
      actor_email: actor?.email || "system",
      actor_name: actor?.full_name || actor?.email || "Système",
      details: details || "",
      metadata: metadata || {},
    });
  } catch (e) {
    console.warn("logActivity failed", e);
  }
}