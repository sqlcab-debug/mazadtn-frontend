import { Shield, Gavel, Store, Users, Check, X } from "lucide-react";

const ROLES = [
  {
    key: "admin",
    label: "Administrateur",
    icon: Shield,
    color: "bg-purple-100 text-purple-700 border-purple-200",
    dot: "bg-purple-500",
    description: "Accès complet à toutes les fonctionnalités",
  },
  {
    key: "superviseur",
    label: "Superviseur",
    icon: Users,
    color: "bg-blue-100 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
    description: "Valide et supervise les lots soumis",
  },
  {
    key: "vendeur",
    label: "Vendeur",
    icon: Store,
    color: "bg-amber-100 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    description: "Crée et gère ses propres lots",
  },
  {
    key: "user",
    label: "Enchérisseur",
    icon: Gavel,
    color: "bg-green-100 text-green-700 border-green-200",
    dot: "bg-green-500",
    description: "Enchérit sur les lots disponibles",
  },
];

const PERMISSIONS = [
  { label: "Gérer tous les lots (créer, modifier, supprimer)", roles: ["admin"] },
  { label: "Valider / Rejeter les lots en attente", roles: ["admin", "superviseur"] },
  { label: "Gérer les utilisateurs & rôles", roles: ["admin"] },
  { label: "Accéder au panneau d'administration", roles: ["admin"] },
  { label: "Gérer les paiements", roles: ["admin"] },
  { label: "Créer & soumettre des lots à vendre", roles: ["admin", "vendeur"] },
  { label: "Gérer son propre espace vendeur", roles: ["admin", "vendeur"] },
  { label: "Placer des enchères", roles: ["admin", "user"] },
  { label: "Gérer ses enchères & favoris", roles: ["admin", "vendeur", "user", "superviseur"] },
  { label: "Accéder à son profil", roles: ["admin", "vendeur", "user", "superviseur"] },
  { label: "Envoyer des messages / support", roles: ["admin", "vendeur", "user", "superviseur"] },
];

export default function RolesPermissionsPanel() {
  return (
    <div className="space-y-6">
      {/* Role cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {ROLES.map((role) => {
          const Icon = role.icon;
          return (
            <div key={role.key} className={`rounded-xl border p-4 ${role.color}`}>
              <div className="flex items-center gap-2 mb-1">
                <Icon className="w-4 h-4" />
                <span className="font-semibold text-sm">{role.label}</span>
              </div>
              <p className="text-xs opacity-80">{role.description}</p>
            </div>
          );
        })}
      </div>

      {/* Permissions matrix */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3">Matrice des permissions</h3>
        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left px-4 py-3 text-slate-500 font-medium">Permission</th>
                {ROLES.map((r) => (
                  <th key={r.key} className="px-3 py-3 text-center font-medium text-slate-700 min-w-[90px]">
                    {r.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {PERMISSIONS.map((perm, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                  <td className="px-4 py-2.5 text-slate-700">{perm.label}</td>
                  {ROLES.map((r) => (
                    <td key={r.key} className="px-3 py-2.5 text-center">
                      {perm.roles.includes(r.key) ? (
                        <Check className="w-4 h-4 text-green-500 mx-auto" />
                      ) : (
                        <X className="w-3.5 h-3.5 text-slate-200 mx-auto" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[10px] text-slate-400 mt-2">
          * Les permissions sont appliquées automatiquement selon le rôle assigné à chaque utilisateur.
        </p>
      </div>
    </div>
  );
}