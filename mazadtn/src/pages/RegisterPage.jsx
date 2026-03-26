import { useState } from "react";
import { Eye, EyeOff, User, Mail, Phone, Lock, ShieldCheck, ArrowLeft, CheckCircle2 } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export default function RegisterPage() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const passwordStrength = () => {
    const p = form.password;
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  };

  const strengthLabel = ["", "Faible", "Moyen", "Bon", "Fort"];
  const strengthColor = ["", "#ef4444", "#f97316", "#3b82f6", "#22c55e"];
  const strength = passwordStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!form.acceptTerms) {
      setError("Veuillez accepter les conditions d'utilisation.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          password: form.password,
        }),
      });

      const text = await res.text();
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch { data = text; }

      if (!res.ok) throw new Error(data?.message || data || "Erreur lors de l'inscription.");

      setSuccess(true);
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={styles.page}>
        <div style={styles.bgGradient} />
        <header style={styles.header}>
          <img src="/logo.png" alt="MazadTN" style={styles.logoImg} onError={(e) => { e.target.style.display = "none"; }} />
          <div>
            <div style={styles.logoText}>MazadTN</div>
            <div style={styles.logoSub}>Enchères publiques sécurisées</div>
          </div>
        </header>
        <div style={styles.successCard}>
          <CheckCircle2 size={56} color="#22c55e" style={{ marginBottom: 16 }} />
          <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>
            Compte créé avec succès !
          </h2>
          <p style={{ color: "#64748b", fontSize: 14, marginBottom: 24, textAlign: "center" }}>
            Un e-mail de confirmation vous a été envoyé à <strong>{form.email}</strong>.
            Veuillez vérifier votre boîte de réception.
          </p>
          <a href="/login" style={styles.btnPrimary}>
            Se connecter
          </a>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.bgGradient} />

      {/* Header */}
      <header style={styles.header}>
        <img src="/logo.png" alt="MazadTN" style={styles.logoImg} onError={(e) => { e.target.style.display = "none"; }} />
        <div>
          <div style={styles.logoText}>MazadTN</div>
          <div style={styles.logoSub}>Enchères publiques sécurisées</div>
        </div>
      </header>

      <div style={styles.layout}>
        {/* Left side */}
        <div style={styles.leftPane}>
          <h1 style={styles.heroTitle}>
            Rejoignez la plateforme des ventes aux enchères
          </h1>
          <p style={styles.heroSub}>
            Créez votre compte en quelques étapes et commencez à enchérir sur des milliers de lots.
          </p>

          <div style={styles.featureList}>
            {[
              { icon: <ShieldCheck size={18} />, title: "Compte sécurisé", desc: "Vos données sont protégées par chiffrement SSL." },
              { icon: <User size={18} />, title: "Profil personnalisé", desc: "Gérez vos enchères, favoris et historique d'achats." },
              { icon: <CheckCircle2 size={18} />, title: "Accès immédiat", desc: "Enchérissez dès validation de votre compte." },
            ].map((f, i) => (
              <div key={i} style={styles.featureItem}>
                <div style={styles.featureIcon}>{f.icon}</div>
                <div>
                  <div style={styles.featureTitle}>{f.title}</div>
                  <div style={styles.featureDesc}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right side — Card */}
        <div style={styles.card}>
          <div style={styles.cardLang}>FR ▾</div>

          <h2 style={styles.cardTitle}>Créer un compte</h2>
          <p style={styles.cardSub}>Renseignez vos informations pour vous inscrire</p>

          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Nom & Prénom */}
            <div style={styles.row}>
              <div style={styles.fieldWrap}>
                <label style={styles.label}>Prénom <span style={styles.req}>*</span></label>
                <div style={styles.inputWrap}>
                  <User size={15} style={styles.inputIcon} />
                  <input
                    style={styles.input}
                    type="text"
                    placeholder="Votre prénom"
                    value={form.firstName}
                    onChange={(e) => updateField("firstName", e.target.value)}
                    required
                  />
                </div>
              </div>
              <div style={styles.fieldWrap}>
                <label style={styles.label}>Nom <span style={styles.req}>*</span></label>
                <div style={styles.inputWrap}>
                  <User size={15} style={styles.inputIcon} />
                  <input
                    style={styles.input}
                    type="text"
                    placeholder="Votre nom"
                    value={form.lastName}
                    onChange={(e) => updateField("lastName", e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div style={styles.fieldWrap}>
              <label style={styles.label}>Adresse e-mail <span style={styles.req}>*</span></label>
              <div style={styles.inputWrap}>
                <Mail size={15} style={styles.inputIcon} />
                <input
                  style={styles.input}
                  type="email"
                  placeholder="exemple@email.com"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Téléphone */}
            <div style={styles.fieldWrap}>
              <label style={styles.label}>Téléphone</label>
              <div style={styles.inputWrap}>
                <Phone size={15} style={styles.inputIcon} />
                <input
                  style={styles.input}
                  type="tel"
                  placeholder="+216 XX XXX XXX"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div style={styles.fieldWrap}>
              <label style={styles.label}>Mot de passe <span style={styles.req}>*</span></label>
              <div style={styles.inputWrap}>
                <Lock size={15} style={styles.inputIcon} />
                <input
                  style={styles.input}
                  type={showPassword ? "text" : "password"}
                  placeholder="Min. 8 caractères"
                  value={form.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  required
                />
                <button
                  type="button"
                  style={styles.eyeBtn}
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {/* Strength bar */}
              {form.password && (
                <div style={{ marginTop: 6 }}>
                  <div style={styles.strengthBar}>
                    {[1, 2, 3, 4].map((s) => (
                      <div
                        key={s}
                        style={{
                          ...styles.strengthSegment,
                          backgroundColor: strength >= s ? strengthColor[strength] : "#e2e8f0",
                        }}
                      />
                    ))}
                  </div>
                  <div style={{ fontSize: 11, color: strengthColor[strength], marginTop: 3 }}>
                    {strengthLabel[strength]}
                  </div>
                </div>
              )}
            </div>

            {/* Confirmer mot de passe */}
            <div style={styles.fieldWrap}>
              <label style={styles.label}>Confirmer le mot de passe <span style={styles.req}>*</span></label>
              <div style={styles.inputWrap}>
                <Lock size={15} style={styles.inputIcon} />
                <input
                  style={{
                    ...styles.input,
                    borderColor: form.confirmPassword && form.confirmPassword !== form.password ? "#ef4444" : undefined,
                  }}
                  type={showConfirm ? "text" : "password"}
                  placeholder="Répétez le mot de passe"
                  value={form.confirmPassword}
                  onChange={(e) => updateField("confirmPassword", e.target.value)}
                  required
                />
                <button
                  type="button"
                  style={styles.eyeBtn}
                  onClick={() => setShowConfirm(!showConfirm)}
                  tabIndex={-1}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {form.confirmPassword && form.confirmPassword !== form.password && (
                <div style={{ fontSize: 11, color: "#ef4444", marginTop: 3 }}>
                  Les mots de passe ne correspondent pas
                </div>
              )}
            </div>

            {/* CGU */}
            <label style={styles.checkLabel}>
              <input
                type="checkbox"
                checked={form.acceptTerms}
                onChange={(e) => updateField("acceptTerms", e.target.checked)}
                style={{ marginRight: 8, accentColor: "#1d4ed8" }}
              />
              <span style={{ fontSize: 12, color: "#475569" }}>
                J'accepte les{" "}
                <a href="/terms" style={styles.link}>conditions d'utilisation</a>
                {" "}et la{" "}
                <a href="/privacy" style={styles.link}>politique de confidentialité</a>
              </span>
            </label>

            {/* Error */}
            {error && (
              <div style={styles.errorBox}>{error}</div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{ ...styles.btnPrimary, width: "100%", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Création en cours..." : "Créer mon compte"}
            </button>
          </form>

          <div style={styles.divider}>
            <span style={styles.dividerText}>Déjà inscrit ?</span>
          </div>

          <div style={styles.footerLinks}>
            <a href="/login" style={styles.footerLink}>
              <ArrowLeft size={13} style={{ marginRight: 4 }} />
              Se connecter
            </a>
            <span style={styles.dividerDot}>|</span>
            <a href="/" style={styles.footerLink}>Retourner vers le site</a>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f0f4f8",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    position: "relative",
    overflow: "hidden",
  },
  bgGradient: {
    position: "fixed",
    inset: 0,
    background: "linear-gradient(135deg, #dbeafe 0%, #f0f9ff 40%, #f8fafc 70%, #e0f2fe 100%)",
    zIndex: 0,
  },
  header: {
    position: "relative",
    zIndex: 2,
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "18px 40px",
  },
  logoImg: {
    width: 48,
    height: 48,
    objectFit: "contain",
  },
  logoText: {
    fontSize: 20,
    fontWeight: 700,
    color: "#1e293b",
    lineHeight: 1.2,
  },
  logoSub: {
    fontSize: 12,
    color: "#64748b",
  },
  layout: {
    position: "relative",
    zIndex: 2,
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 40,
    maxWidth: 1100,
    margin: "0 auto",
    padding: "20px 40px 40px",
  },
  leftPane: {
    flex: 1,
    paddingTop: 40,
    maxWidth: 440,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: 800,
    color: "#0f172a",
    lineHeight: 1.25,
    marginBottom: 16,
  },
  heroSub: {
    fontSize: 15,
    color: "#475569",
    lineHeight: 1.6,
    marginBottom: 32,
  },
  featureList: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  featureItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: 14,
    backgroundColor: "rgba(255,255,255,0.7)",
    borderRadius: 12,
    padding: "12px 16px",
    border: "1px solid rgba(203,213,225,0.6)",
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#eff6ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#2563eb",
    flexShrink: 0,
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: "#1e293b",
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 12,
    color: "#64748b",
    lineHeight: 1.5,
  },
  card: {
    width: 420,
    flexShrink: 0,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    border: "1px solid #e2e8f0",
    boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
    padding: "28px 32px 24px",
    position: "relative",
  },
  cardLang: {
    position: "absolute",
    top: 16,
    right: 20,
    fontSize: 12,
    color: "#64748b",
    cursor: "pointer",
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 700,
    color: "#1e293b",
    marginBottom: 4,
  },
  cardSub: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 20,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  row: {
    display: "flex",
    gap: 12,
  },
  fieldWrap: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: 13,
    fontWeight: 500,
    color: "#374151",
    marginBottom: 5,
  },
  req: {
    color: "#ef4444",
  },
  inputWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute",
    left: 10,
    color: "#94a3b8",
    pointerEvents: "none",
  },
  input: {
    width: "100%",
    height: 38,
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    paddingLeft: 32,
    paddingRight: 36,
    fontSize: 13,
    color: "#1e293b",
    outline: "none",
    backgroundColor: "#f8fafc",
    boxSizing: "border-box",
    transition: "border-color 0.15s",
  },
  eyeBtn: {
    position: "absolute",
    right: 10,
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#94a3b8",
    display: "flex",
    alignItems: "center",
    padding: 0,
  },
  strengthBar: {
    display: "flex",
    gap: 4,
  },
  strengthSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    transition: "background-color 0.3s",
  },
  checkLabel: {
    display: "flex",
    alignItems: "flex-start",
    cursor: "pointer",
  },
  link: {
    color: "#2563eb",
    textDecoration: "none",
    fontWeight: 500,
  },
  errorBox: {
    backgroundColor: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: 8,
    padding: "10px 12px",
    fontSize: 13,
    color: "#dc2626",
  },
  btnPrimary: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    height: 42,
    borderRadius: 8,
    backgroundColor: "#1d4ed8",
    color: "#fff",
    fontWeight: 600,
    fontSize: 14,
    border: "none",
    cursor: "pointer",
    textDecoration: "none",
    transition: "background-color 0.15s",
  },
  divider: {
    textAlign: "center",
    margin: "16px 0 12px",
    position: "relative",
  },
  dividerText: {
    fontSize: 12,
    color: "#94a3b8",
    backgroundColor: "#fff",
    padding: "0 8px",
  },
  dividerDot: {
    color: "#cbd5e1",
    margin: "0 10px",
  },
  footerLinks: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  footerLink: {
    fontSize: 13,
    color: "#2563eb",
    textDecoration: "none",
    display: "flex",
    alignItems: "center",
  },
  successCard: {
    position: "relative",
    zIndex: 2,
    maxWidth: 420,
    margin: "80px auto",
    backgroundColor: "#fff",
    borderRadius: 20,
    border: "1px solid #e2e8f0",
    boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
    padding: "40px 32px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
};
