import { useState, useEffect } from "react";
import { Cookie, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent");
    if (!consent) setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem("cookie_consent", "accepted");
    setVisible(false);
  };

  const refuse = () => {
    localStorage.setItem("cookie_consent", "refused");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
      <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex items-start gap-3 flex-1">
          <Cookie className="w-6 h-6 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-slate-800 text-sm mb-1">Nous utilisons des cookies ðŸª</p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Ce site utilise des cookies pour améliorer votre expérience de navigation. 
              En continuant à utiliser ce site, vous acceptez notre utilisation des cookies 
              conformément à notre politique de confidentialité.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={refuse}
            className="flex-1 sm:flex-none rounded-xl text-slate-600 border-slate-300 hover:bg-slate-50"
          >
            Refuser
          </Button>
          <Button
            size="sm"
            onClick={accept}
            className="flex-1 sm:flex-none rounded-xl bg-blue-700 hover:bg-blue-800 text-white"
          >
            Accepter
          </Button>
        </div>
      </div>
    </div>
  );
}