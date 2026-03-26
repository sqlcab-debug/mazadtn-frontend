import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Upload, Loader, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function TaxCardExtractor({ onExtracted }) {
  const [loading, setLoading] = useState(false);
  const [extracted, setExtracted] = useState(null);
  const [preview, setPreview] = useState(null);

  const extractSchema = {
    type: "object",
    properties: {
      company_name: {
        type: "string",
        description: "Nom et Prénom ou Raison Sociale"
      },
      activity: {
        type: "string",
        description: "Activité Principale"
      },
      address: {
        type: "string",
        description: "Adresse complète (numéro, rue, ville, code postal)"
      },
      tax_number: {
        type: "string",
        description: "Numéro de carte ou matricule fiscal"
      },
      secondary_activity: {
        type: "string",
        description: "Activité Secondaire (si présente)"
      }
    }
  };

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      // Upload file
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setPreview(file_url);

      // Extract data
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: extractSchema
      });

      if (result.status === "success" && result.output) {
        setExtracted(result.output);
        onExtracted({
          company_name: result.output.company_name || "",
          address: result.output.address || "",
          activity: result.output.activity || "",
          tax_number: result.output.tax_number || "",
          secondary_activity: result.output.secondary_activity || ""
        });
        toast.success("Données extraites avec succès !");
      } else {
        toast.error("Impossible d'extraire les données de la carte");
      }
    } catch (error) {
      toast.error("Erreur lors du traitement de la carte");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="font-semibold text-blue-900">Carte d'Identification Fiscale</h3>
        {extracted && <CheckCircle className="w-4 h-4 text-green-600" />}
      </div>

      {!extracted ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-blue-800">
            Téléchargez votre carte d'identification fiscale pour remplir automatiquement votre profil.
          </p>
          <label className="flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-dashed border-blue-200 rounded-lg cursor-pointer hover:border-blue-400 transition">
            {loading ? (
              <>
                <Loader className="w-4 h-4 animate-spin text-blue-600" />
                <span className="text-sm text-blue-600 font-medium">Traitement en cours...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-blue-600 font-medium">Cliquez pour importer</span>
              </>
            )}
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileUpload}
              disabled={loading}
              className="hidden"
            />
          </label>
        </div>
      ) : (
        <div className="space-y-2 text-sm">
          {extracted.tax_number && (
            <p className="text-blue-900"><strong>N° Fiscal :</strong> {extracted.tax_number}</p>
          )}
          {extracted.company_name && (
            <p className="text-blue-900"><strong>Nom :</strong> {extracted.company_name}</p>
          )}
          {extracted.activity && (
            <p className="text-blue-900"><strong>Activité :</strong> {extracted.activity}</p>
          )}
          {extracted.address && (
            <p className="text-blue-900"><strong>Adresse :</strong> {extracted.address}</p>
          )}
          <button
            onClick={() => {
              setExtracted(null);
              setPreview(null);
            }}
            className="text-blue-600 hover:text-blue-800 underline text-xs mt-2"
          >
            Modifier la carte
          </button>
        </div>
      )}
    </div>
  );
}