import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { X, Sparkles, CheckCircle2, Zap, Clock, ShieldCheck, FileStack } from "lucide-react";

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  darkMode: boolean;
}

const features = [
  { icon: Sparkles, label: "AI Summary Generator", color: "#4F46E5" },
  { icon: Zap, label: "Resume ATS Checker", color: "#7C3AED" },
  { icon: FileStack, label: "Bulk Processing", color: "#06B6D4" },
  { icon: Clock, label: "File History (30 days)", color: "#10B981" },
  { icon: ShieldCheck, label: "No Ads — Ad-Free Experience", color: "#F59E0B" },
];

import { authService } from "../services/api";

export function LoginModal({ open, onClose, darkMode }: LoginModalProps) {
  const navigate = useNavigate();
  const bg = darkMode ? "#1E293B" : "#FFFFFF";
  const text = darkMode ? "#F1F5F9" : "#0F172A";
  const muted = darkMode ? "#94A3B8" : "#64748B";
  const border = darkMode ? "#334155" : "#E2E8F0";
  const inputBg = darkMode ? "#0F172A" : "#F8FAFC";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAuth = async () => {
    setError("");
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      let response;
      if (isLogin) {
        response = await authService.login({ email, password, role });
      } else {
        await authService.register({ name: email.split("@")[0], email, password, role });
        response = await authService.login({ email, password, role }); // pass role so mock backend sets it immediately
      }
      onClose();

      const user = response.user;
      const redirect = localStorage.getItem("redirectAfterLogin");

      if (redirect) {
        localStorage.removeItem("redirectAfterLogin");
        window.location.href = redirect; // Still using href for cross-system stability but can use navigate
      } else {
        // Default role-based redirection
        if (user.role === "admin") navigate("/admin");
        else if (user.role === "teacher") navigate("/teacher-tools");
        else if (user.role === "business") navigate("/business-tools");
        else navigate("/student-tools");

        window.location.reload(); // Force reload to refresh Root state
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: "fixed", inset: 0, zIndex: 1000,
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "16px"
          }}
          onClick={onClose}
        >
          {/* Backdrop */}
          <div style={{
            position: "absolute", inset: 0,
            background: "rgba(15,23,42,0.7)",
            backdropFilter: "blur(8px)"
          }} />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", duration: 0.4 }}
            style={{
              position: "relative", background: bg, borderRadius: "24px",
              padding: "40px", width: "100%", maxWidth: "460px",
              boxShadow: "0 40px 100px rgba(0,0,0,0.3)",
              border: `1px solid ${border}`
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Close */}
            <button onClick={onClose} style={{
              position: "absolute", top: "16px", right: "16px",
              width: "32px", height: "32px", borderRadius: "8px",
              border: "none", background: darkMode ? "#334155" : "#F1F5F9",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: muted
            }}>
              <X size={16} />
            </button>

            {/* Premium Badge */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: "6px",
                padding: "6px 14px", borderRadius: "100px",
                background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                color: "white", fontSize: "13px", fontWeight: 600
              }}>
                <Sparkles size={13} />
                Premium Features
              </div>
            </div>

            <h2 style={{
              fontFamily: "'Poppins', sans-serif", fontWeight: 700,
              fontSize: "26px", color: text, textAlign: "center", marginBottom: "8px"
            }}>
              Unlock Premium AI Features
            </h2>
            <p style={{ color: muted, fontSize: "14px", textAlign: "center", marginBottom: "28px" }}>
              Sign in or create a free account to access all AI-powered tools
            </p>

            {/* Features */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "28px" }}>
              {features.map(({ icon: Icon, label, color }) => (
                <div key={label} style={{
                  display: "flex", alignItems: "center", gap: "12px",
                  padding: "12px 14px", borderRadius: "12px",
                  background: darkMode ? "#0F172A" : "#F8FAFC",
                  border: `1px solid ${border}`
                }}>
                  <div style={{
                    width: "32px", height: "32px", borderRadius: "8px",
                    background: `${color}18`,
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                  }}>
                    <Icon size={15} color={color} />
                  </div>
                  <span style={{ fontSize: "14px", fontWeight: 500, color: text }}>{label}</span>
                  <CheckCircle2 size={16} color="#22C55E" style={{ marginLeft: "auto" }} />
                </div>
              ))}
            </div>

            {/* Input Form */}
            <div style={{ marginBottom: "6px" }}>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={{
                  width: "100%", padding: "12px 16px", borderRadius: "12px",
                  border: `1.5px solid ${border}`, background: inputBg,
                  color: text, fontSize: "14px", outline: "none",
                  boxSizing: "border-box", marginBottom: "12px"
                }}
                onFocus={e => { (e.currentTarget as HTMLInputElement).style.borderColor = "#4F46E5"; }}
                onBlur={e => { (e.currentTarget as HTMLInputElement).style.borderColor = border; }}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{
                  width: "100%", padding: "12px 16px", borderRadius: "12px",
                  border: `1.5px solid ${border}`, background: inputBg,
                  color: text, fontSize: "14px", outline: "none",
                  boxSizing: "border-box", marginBottom: "12px"
                }}
                onFocus={e => { (e.currentTarget as HTMLInputElement).style.borderColor = "#4F46E5"; }}
                onBlur={e => { (e.currentTarget as HTMLInputElement).style.borderColor = border; }}
                onKeyDown={e => e.key === "Enter" && handleAuth()}
              />
              {/* Role selector — shown for BOTH login and registration */}
              <div style={{ marginBottom: "12px" }}>
                <label style={{
                  display: "block", fontSize: "12px", fontWeight: 600,
                  color: muted, marginBottom: "6px", letterSpacing: "0.04em"
                }}>
                  {isLogin ? "Log in as (select your account type):" : "I am a:"}
                </label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  style={{
                    width: "100%", padding: "12px 16px", borderRadius: "12px",
                    border: `1.5px solid ${border}`, background: inputBg,
                    color: text, fontSize: "14px", outline: "none",
                    boxSizing: "border-box",
                    appearance: "none", cursor: "pointer"
                  }}
                >
                  <option value="student">🎓 Student</option>
                  <option value="teacher">📚 Teacher / Educator</option>
                  <option value="business">💼 Business / Professional</option>
                </select>
              </div>
            </div>{/* end Input Form */}

            {error && <p style={{ color: "#EF4444", fontSize: "13px", textAlign: "center", marginBottom: "12px" }}>{error}</p>}

            {/* Buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <motion.button
                onClick={handleAuth}
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                style={{
                  width: "100%", padding: "13px", borderRadius: "12px", border: "none",
                  background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                  color: "white", fontSize: "15px", fontWeight: 600,
                  cursor: loading ? "not-allowed" : "pointer", boxShadow: "0 8px 24px rgba(79,70,229,0.35)",
                  opacity: loading ? 0.7 : 1
                }}
              >
                {loading ? "Processing..." : isLogin ? "Log In" : "Create Account"}
              </motion.button>
              <button
                onClick={() => setIsLogin(!isLogin)}
                style={{
                  width: "100%", padding: "8px", borderRadius: "12px",
                  border: "none", background: "transparent",
                  color: muted, fontSize: "14px", cursor: "pointer",
                  marginTop: "4px"
                }}
              >
                {isLogin ? "Need an account? Sign up" : "Already have an account? Log in"}
              </button>
            </div>

            <p style={{ color: muted, fontSize: "12px", textAlign: "center", marginTop: "16px" }}>
              🔒 SSL Encrypted · No spam · Cancel anytime
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
