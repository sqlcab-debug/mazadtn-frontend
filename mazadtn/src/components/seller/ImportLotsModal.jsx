import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { X, Download, Upload, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

// Template columns definition
const TEMPLATE_COLUMNS = [
  "titre", "description", "reference", "prix_depart", "pas_enchere",
  "gouvernorat", "ville", "etat", "date_fin", "frais_acheteur", "tva_applicable"
];

const ETAT_VALUES = ["neuf", "tres_bon", "bon", "moyen", "a_reparer"];
const GOVERNORATES = ["Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan",
  "Bizerte", "Béja", "Jendouba", "Le Kef", "Siliana", "Sousse", "Monastir", "Mahdia",
  "Sfax", "Kairouan", "Kasserine", "Sidi Bouzid", "Gabès", "Médenine", "Tataouine",
  "Gafsa", "Tozeur", "Kébili"];

export default function ImportLotsModal({ onClose, onImported, user, categories }) {
  const [step, setStep] = useState("upload"); // "upload" | "preview" | "importing" | "done"
  const [parsedLots, setParsedLots] = useState([]);
  const [errors, setErrors] = useState([]);
  const [importCount, setImportCount] = useState(0);

  function downloadTemplate() {
    const wb = XLSX.utils.book_new();

    // Sample rows
    const sampleData = [
      TEMPLATE_COLUMNS,
      ["Véhicule Toyota Hilux 2019", "Très bon état, 80 000 km", "REF-001", 15000, 500, "Tunis", "Tunis", "bon", "2026-03-31 18:00", 200, "oui"],
      ["Ordinateur HP EliteBook", "Core i7, 16 Go RAM", "REF-002", 800, 50, "Sfax", "Sfax", "tres_bon", "2026-03-28 18:00", 50, "oui"],
    ];

    const ws = XLSX.utils.aoa_to_sheet(sampleData);
    ws["!cols"] = TEMPLATE_COLUMNS.map(() => ({ wch: 22 }));
    XLSX.utils.book_append_sheet(wb, ws, "Lots");

    // Instructions sheet
    const instrData = [
      ["CHAMP", "DESCRIPTION", "VALEURS ACCEPTÃ‰ES"],
      ["titre", "Titre du lot (obligatoire)", "Texte libre"],
      ["description", "Description détaillée", "Texte libre"],
      ["reference", "Référence interne", "Texte libre"],
      ["prix_depart", "Prix de départ en TND (obligatoire)", "Nombre positif"],
      ["pas_enchere", "Pas d'enchère en TND", "Nombre positif (défaut: 100)"],
      ["gouvernorat", "Gouvernorat (obligatoire)", GOVERNORATES.join(", ")],
      ["ville", "Ville", "Texte libre"],
      ["etat", "Ã‰tat du lot", ETAT_VALUES.join(", ")],
      ["date_fin", "Date et heure de fin (obligatoire)", "Format: AAAA-MM-JJ HH:MM"],
      ["frais_acheteur", "Frais acheteur en TND", "Nombre (défaut: 0)"],
      ["tva_applicable", "TVA 19% applicable", "oui / non"],
    ];
    const wsInstr = XLSX.utils.aoa_to_sheet(instrData);
    wsInstr["!cols"] = [{ wch: 20 }, { wch: 35 }, { wch: 60 }];
    XLSX.utils.book_append_sheet(wb, wsInstr, "Instructions");

    XLSX.writeFile(wb, "modele_import_lots_mazadtn.xlsx");
  }

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: "binary" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

      if (rows.length < 2) {
        toast.error("Le fichier est vide ou invalide");
        return;
      }

      const header = rows[0].map((h) => String(h).trim().toLowerCase());
      const dataRows = rows.slice(1).filter((r) => r.some((c) => c !== undefined && c !== ""));

      const lots = [];
      const errs = [];

      dataRows.forEach((row, idx) => {
        const rowNum = idx + 2;
        const get = (col) => {
          const i = header.indexOf(col);
          return i >= 0 ? row[i] : undefined;
        };

        const title = String(get("titre") || "").trim();
        const starting_price = parseFloat(get("prix_depart"));
        const end_date_raw = get("date_fin");
        const gouvernorat = String(get("gouvernorat") || "").trim();

        const rowErrors = [];
        if (!title) rowErrors.push("titre manquant");
        if (isNaN(starting_price) || starting_price <= 0) rowErrors.push("prix_depart invalide");
        if (!end_date_raw) rowErrors.push("date_fin manquante");
        if (!gouvernorat) rowErrors.push("gouvernorat manquant");

        // Parse date
        let end_date = null;
        if (end_date_raw) {
          // Handle Excel numeric dates or string dates
          if (typeof end_date_raw === "number") {
            end_date = new Date(Math.round((end_date_raw - 25569) * 86400 * 1000)).toISOString();
          } else {
            const parsed = new Date(String(end_date_raw).replace(" ", "T"));
            if (!isNaN(parsed)) end_date = parsed.toISOString();
            else rowErrors.push("date_fin format invalide (AAAA-MM-JJ HH:MM)");
          }
        }

        const tva_raw = String(get("tva_applicable") || "oui").toLowerCase();
        const etat = String(get("etat") || "bon").trim().toLowerCase();

        if (rowErrors.length > 0) {
          errs.push({ row: rowNum, errors: rowErrors });
        } else {
          lots.push({
            title,
            description: String(get("description") || "").trim(),
            reference: String(get("reference") || "").trim(),
            starting_price,
            current_price: starting_price,
            bid_increment: parseFloat(get("pas_enchere")) || 100,
            governorate: gouvernorat,
            city: String(get("ville") || "").trim(),
            condition: ETAT_VALUES.includes(etat) ? etat : "bon",
            end_date,
            frais_acheteur: parseFloat(get("frais_acheteur")) || 0,
            tva_applicable: tva_raw !== "non" && tva_raw !== "0",
            status: "active",
            bid_count: 0,
            seller_name: user?.seller_name || user?.full_name || "",
            images: [],
          });
        }
      });

      setParsedLots(lots);
      setErrors(errs);
      setStep("preview");
    };
    reader.readAsBinaryString(file);
  }

  async function importLots() {
    setStep("importing");
    let count = 0;
    for (const lot of parsedLots) {
      await base44.entities.Lot.create(lot);
      count++;
      setImportCount(count);
    }
    setStep("done");
    toast.success(`${count} lots importés avec succès !`);
    onImported();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Importer des lots depuis Excel</h2>
            <p className="text-xs text-slate-400 mt-0.5">Téléchargez le modèle, remplissez-le, puis importez</p>
          </div>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        <div className="p-6 space-y-5">

          {/* Step 1: Download template */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100">
            <div className="w-7 h-7 rounded-full bg-blue-700 text-white flex items-center justify-center text-xs font-bold shrink-0">1</div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-800">Télécharger le modèle Excel</p>
              <p className="text-xs text-slate-500 mt-0.5">Remplissez le fichier avec vos lots (une ligne = un lot)</p>
              <Button onClick={downloadTemplate} variant="outline" className="mt-3 rounded-xl gap-2 text-blue-700 border-blue-300 hover:bg-blue-50">
                <Download className="w-4 h-4" /> Télécharger le modèle
              </Button>
            </div>
          </div>

          {/* Step 2: Upload */}
          {step === "upload" && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="w-7 h-7 rounded-full bg-slate-400 text-white flex items-center justify-center text-xs font-bold shrink-0">2</div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800">Uploader votre fichier complété</p>
                <p className="text-xs text-slate-500 mt-0.5">Format accepté : .xlsx / .xls</p>
                <label className="mt-3 flex items-center gap-2 cursor-pointer w-fit">
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-700 text-white text-sm font-medium hover:bg-blue-800 transition">
                    <Upload className="w-4 h-4" /> Choisir un fichier
                  </span>
                  <input type="file" accept=".xlsx,.xls" onChange={handleFile} className="hidden" />
                </label>
              </div>
            </div>
          )}

          {/* Preview */}
          {(step === "preview" || step === "importing" || step === "done") && (
            <div className="space-y-3">
              {/* Errors */}
              {errors.length > 0 && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-100">
                  <p className="text-sm font-medium text-red-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> {errors.length} ligne(s) ignorée(s) à cause d'erreurs
                  </p>
                  <ul className="mt-2 space-y-0.5">
                    {errors.map((e, i) => (
                      <li key={i} className="text-xs text-red-600">Ligne {e.row} : {e.errors.join(", ")}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Valid lots summary */}
              {parsedLots.length > 0 && (
                <div className="p-3 rounded-xl bg-green-50 border border-green-100">
                  <p className="text-sm font-medium text-green-700 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" /> {parsedLots.length} lot(s) prêt(s) à être importé(s)
                  </p>
                </div>
              )}

              {/* Lots preview table */}
              {parsedLots.length > 0 && step === "preview" && (
                <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 sticky top-0">
                      <tr>
                        <th className="text-left px-3 py-2 text-slate-500 font-medium">Titre</th>
                        <th className="text-left px-3 py-2 text-slate-500 font-medium">Prix</th>
                        <th className="text-left px-3 py-2 text-slate-500 font-medium">Gouvernorat</th>
                        <th className="text-left px-3 py-2 text-slate-500 font-medium">Date fin</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedLots.map((lot, i) => (
                        <tr key={i} className="border-t border-slate-100">
                          <td className="px-3 py-2 max-w-[160px] truncate">{lot.title}</td>
                          <td className="px-3 py-2 whitespace-nowrap">{lot.starting_price.toLocaleString("fr-TN")} TND</td>
                          <td className="px-3 py-2">{lot.governorate}</td>
                          <td className="px-3 py-2 whitespace-nowrap">{new Date(lot.end_date).toLocaleDateString("fr-TN")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Importing progress */}
              {step === "importing" && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-50">
                  <Loader2 className="w-5 h-5 text-blue-700 animate-spin" />
                  <p className="text-sm text-blue-800">Import en cours... {importCount}/{parsedLots.length}</p>
                </div>
              )}

              {/* Done */}
              {step === "done" && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <p className="text-sm text-green-800 font-medium">{importCount} lots importés avec succès !</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 pt-0">
          {step === "preview" && parsedLots.length > 0 && (
            <Button onClick={importLots} className="flex-1 rounded-xl bg-blue-700 hover:bg-blue-800 gap-2">
              <Upload className="w-4 h-4" /> Importer {parsedLots.length} lots
            </Button>
          )}
          {step === "preview" && (
            <Button variant="outline" className="rounded-xl" onClick={() => setStep("upload")}>
              Changer de fichier
            </Button>
          )}
          <Button variant={step === "done" ? "default" : "outline"} className="rounded-xl" onClick={onClose}>
            {step === "done" ? "Fermer" : "Annuler"}
          </Button>
        </div>
      </div>
    </div>
  );
}