import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Page introuvable</h1>
        <p className="text-slate-500 mb-6">
          La page demandée n€™existe pas dans cette version locale.
        </p>
        <Link
          to="/"
          className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-700 text-white hover:bg-blue-800"
        >
          Retour à l€™accueil
        </Link>
      </div>
    </div>
  );
}