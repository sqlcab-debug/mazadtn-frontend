import { Eye, EyeOff, ShieldCheck, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    throw new Error(data?.message || data || `Erreur API ${res.status}`);
  }

  return data;
}

function Field({ label, required = false, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        {label} {required ? <span className="text-rose-500">*</span> : null}
      </label>
      {children}
    </div>
  );
}

function Input(props) {
  return (
    <input
      {...props}
      className={[
        "w-full h-12 rounded-xl border border-slate-300 px-4",
        "outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100",
        props.className || "",
      ].join(" ")}
    />
  );
}

function PasswordInput({ value, onChange, placeholder = "" }) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <Input
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="pr-12"
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
      >
        {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </div>
  );
}

export default function Login() {
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
    remember: true,
  });

  const [registerForm, setRegisterForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const passwordStrength = useMemo(() => {
    const p = registerForm.password || "";
    let score = 0;
    if (p.length >= 6) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  }, [registerForm.password]);

  const strengthLabel = useMemo(() => {
    if (!registerForm.password) return "";
    if (passwordStrength <= 1) return "Faible";
    if (passwordStrength === 2) return "Moyen";
    return "Bon";
  }, [passwordStrength, registerForm.password]);

  const updateLogin = (key, value) => {
    setLoginForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateRegister = (key, value) => {
    setRegisterForm((prev) => ({ ...prev, [key]: value }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccess("");
  };

  const submitLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (!loginForm.email.trim()) {
        throw new Error("Veuillez saisir votre adresse e-mail");
      }
      if (!loginForm.password) {
        throw new Error("Veuillez saisir votre mot de passe");
      }

      setLoading(true);

      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: loginForm.email.trim().toLowerCase(),
          password: loginForm.password,
        }),
      });

      const token =
        data?.access_token ||
        data?.token ||
        data?.accessToken ||
        data?.jwt ||
        "";

      const user =
        data?.user ||
        data?.profile ||
        data?.account ||
        null;

      if (!token) {
        throw new Error("Token de connexion introuvable dans la reponse backend");
      }

      localStorage.setItem("token", token);

      if (user) {
        const normalizedUser = {
          ...user,
          role: String(user.role || "").toLowerCase(),
        };
        localStorage.setItem("user", JSON.stringify(normalizedUser));
      }

      window.location.replace("/");
    } catch (err) {
      setError(err.message || "Connexion impossible");
    } finally {
      setLoading(false);
    }
  };

  const submitRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (!registerForm.firstName.trim()) {
        throw new Error("Le prénom est obligatoire");
      }
      if (!registerForm.lastName.trim()) {
        throw new Error("Le nom est obligatoire");
      }
      if (!registerForm.email.trim()) {
        throw new Error("L'adresse e-mail est obligatoire");
      }
      if (!registerForm.password) {
        throw new Error("Le mot de passe est obligatoire");
      }
      if (registerForm.password.length < 6) {
        throw new Error("Le mot de passe doit contenir au moins 6 caractères");
      }
      if (registerForm.password !== registerForm.confirmPassword) {
        throw new Error("La confirmation du mot de passe ne correspond pas");
      }

      setLoading(true);

      const data = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          firstName: registerForm.firstName.trim(),
          lastName: registerForm.lastName.trim(),
          email: registerForm.email.trim().toLowerCase(),
          phone: registerForm.phone.trim() || null,
          password: registerForm.password,
        }),
      });

      setSuccess(data?.message || "Compte créé avec succès");
      setMode("login");
      setLoginForm((prev) => ({
        ...prev,
        email: registerForm.email.trim().toLowerCase(),
        password: "",
      }));
      setRegisterForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(err.message || "Création du compte impossible");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#eff6ff_0%,#f8fafc_45%,#eef2ff_100%)]">
      <div className="max-w-7xl mx-auto min-h-screen grid grid-cols-1 lg:grid-cols-2">
        <div className="hidden lg:flex px-12 py-16 items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-4 py-2 text-sm text-blue-700 mb-8">
              <ShieldCheck className="w-4 h-4" />
              Plateforme d'enchères sécurisée
            </div>

            <h1 className="text-6xl leading-[1.02] font-semibold text-slate-900 mb-6">
              Connectez-vous
              <br />
              à votre espace
              <br />
              MazadTN
            </h1>

            <p className="text-xl leading-9 text-slate-600 max-w-xl">
              Accédez à vos enchères, vos lots favoris, votre tableau de bord
              et l'ensemble des services de la plateforme dans une interface
              simple, moderne et professionnelle.
            </p>

            <div className="grid grid-cols-2 gap-4 mt-10">
              <div className="rounded-2xl bg-white/80 border border-slate-200 p-5">
                <div className="text-sm text-slate-500 mb-1">Compte utilisateur</div>
                <div className="text-slate-900 font-semibold">Participation aux enchères</div>
              </div>
              <div className="rounded-2xl bg-white/80 border border-slate-200 p-5">
                <div className="text-sm text-slate-500 mb-1">Accès sécurisé</div>
                <div className="text-slate-900 font-semibold">Authentification protégée</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center px-5 py-10">
          <div className="w-full max-w-[460px] rounded-[30px] bg-white/95 backdrop-blur border border-slate-200 shadow-[0_24px_80px_rgba(15,23,42,0.12)] p-8">
            <div className="mb-8 text-center lg:text-left">
              <div className="text-2xl font-semibold text-slate-900">MazadTN</div>
              <div className="text-slate-500 mt-1">Connexion et création de compte</div>
            </div>

            <div className="flex items-center gap-2 mb-8 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={[
                  "flex-1 h-12 rounded-xl text-sm font-semibold transition",
                  mode === "login"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700",
                ].join(" ")}
              >
                Connexion
              </button>

              <button
                type="button"
                onClick={() => switchMode("register")}
                className={[
                  "flex-1 h-12 rounded-xl text-sm font-semibold transition inline-flex items-center justify-center gap-2",
                  mode === "register"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700",
                ].join(" ")}
              >
                <UserPlus className="w-4 h-4" />
                Créer un compte
              </button>
            </div>

            {mode === "login" ? (
              <div>
                <h2 className="text-3xl font-semibold text-slate-900 mb-2">Connexion</h2>
                <p className="text-slate-500 mb-8">
                  Connectez-vous pour accéder à votre compte.
                </p>

                <form onSubmit={submitLogin} className="space-y-5">
                  <Field label="Adresse e-mail" required>
                    <Input
                      type="email"
                      value={loginForm.email}
                      onChange={(e) => updateLogin("email", e.target.value)}
                      placeholder="exemple@mazadtn.com"
                    />
                  </Field>

                  <Field label="Mot de passe" required>
                    <PasswordInput
                      value={loginForm.password}
                      onChange={(e) => updateLogin("password", e.target.value)}
                      placeholder="Votre mot de passe"
                    />
                  </Field>

                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 text-slate-600">
                      <input
                        type="checkbox"
                        checked={loginForm.remember}
                        onChange={(e) => updateLogin("remember", e.target.checked)}
                      />
                      Rester connecté
                    </label>

                    <button type="button" className="text-blue-600 hover:underline">
                      Mot de passe oublié ?
                    </button>
                  </div>

                  {error ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {error}
                    </div>
                  ) : null}

                  {success ? (
                    <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                      {success}
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-blue-700 text-white font-semibold hover:bg-blue-800 disabled:opacity-60"
                  >
                    {loading ? "Connexion..." : "Se connecter"}
                  </button>
                </form>
              </div>
            ) : (
              <div>
                <h2 className="text-3xl font-semibold text-slate-900 mb-2">Créer un compte</h2>
                <p className="text-slate-500 mb-8">
                  Créez un compte simple utilisateur pour participer aux enchères.
                </p>

                <form onSubmit={submitRegister} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Prénom" required>
                      <Input
                        type="text"
                        value={registerForm.firstName}
                        onChange={(e) => updateRegister("firstName", e.target.value)}
                        placeholder="Votre prénom"
                      />
                    </Field>

                    <Field label="Nom" required>
                      <Input
                        type="text"
                        value={registerForm.lastName}
                        onChange={(e) => updateRegister("lastName", e.target.value)}
                        placeholder="Votre nom"
                      />
                    </Field>
                  </div>

                  <Field label="Adresse e-mail" required>
                    <Input
                      type="email"
                      value={registerForm.email}
                      onChange={(e) => updateRegister("email", e.target.value)}
                      placeholder="exemple@mazadtn.com"
                    />
                  </Field>

                  <Field label="Téléphone">
                    <Input
                      type="text"
                      value={registerForm.phone}
                      onChange={(e) => updateRegister("phone", e.target.value)}
                      placeholder="Numéro de téléphone"
                    />
                  </Field>

                  <Field label="Mot de passe" required>
                    <PasswordInput
                      value={registerForm.password}
                      onChange={(e) => updateRegister("password", e.target.value)}
                      placeholder="Choisissez un mot de passe"
                    />
                    {strengthLabel ? (
                      <div className="mt-2 text-xs text-slate-500">
                        Niveau du mot de passe : <span className="font-semibold">{strengthLabel}</span>
                      </div>
                    ) : null}
                  </Field>

                  <Field label="Confirmer le mot de passe" required>
                    <PasswordInput
                      value={registerForm.confirmPassword}
                      onChange={(e) => updateRegister("confirmPassword", e.target.value)}
                      placeholder="Confirmez votre mot de passe"
                    />
                  </Field>

                  {error ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {error}
                    </div>
                  ) : null}

                  {success ? (
                    <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                      {success}
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-blue-700 text-white font-semibold hover:bg-blue-800 disabled:opacity-60"
                  >
                    {loading ? "Création..." : "Créer mon compte"}
                  </button>
                </form>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-slate-200 text-center text-sm text-slate-500">
              En continuant, vous acceptez les conditions d'utilisation de la plateforme.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}