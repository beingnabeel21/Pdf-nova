import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight,
  Shield, Zap, FileText, Brain, AlertCircle, CheckCircle
} from "lucide-react";
import { authService } from "../services/api";

const FEATURES = [
  { icon: Brain,    label: "AI PDF Summarizer",     color: "#4F46E5" },
  { icon: Zap,      label: "Resume ATS Checker",     color: "#7C3AED" },
  { icon: FileText, label: "Bulk PDF Processing",    color: "#06B6D4" },
  { icon: Shield,   label: "End-to-End Encryption",  color: "#10B981" },
];

export function LoginPage() {
  const navigate = useNavigate();

  const [email,      setEmail]      = useState("");
  const [password,   setPassword]   = useState("");
  const [showPwd,    setShowPwd]    = useState(false);
  const [remember,   setRemember]   = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");
  const [success,    setSuccess]    = useState("");
  const [focusField, setFocusField] = useState<"email"|"password"|"">("");

  // Pre-fill email if remembered
  useEffect(() => {
    const saved = localStorage.getItem("remembered_email");
    if (saved) { setEmail(saved); setRemember(true); }
  }, []);

  const validate = () => {
    if (!email.trim())    { setError("Email address is required."); return false; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError("Please enter a valid email address."); return false; }
    if (!password)        { setError("Password is required."); return false; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return false; }
    return true;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await authService.login({ email: email.trim(), password });

      if (remember) {
        localStorage.setItem("remembered_email", email.trim());
      } else {
        localStorage.removeItem("remembered_email");
      }

      setSuccess("Login successful! Redirecting…");
      const user = res.user;
      setTimeout(() => {
        if      (user?.role === "teacher")  navigate("/teacher-tools");
        else if (user?.role === "business") navigate("/business-tools");
        else                                navigate("/student-tools");
      }, 800);
    } catch (err: any) {
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field: "email"|"password") => ({
    width: "100%", padding: "14px 16px 14px 48px",
    borderRadius: "12px", outline: "none",
    border: `1.5px solid ${focusField === field ? "#4F46E5" : "#E2E8F0"}`,
    background: "#F8FAFC", color: "#0F172A", fontSize: "15px",
    boxSizing: "border-box" as const, transition: "border-color 0.2s",
    boxShadow: focusField === field ? "0 0 0 3px rgba(79,70,229,0.1)" : "none",
  });

  return (
    <div style={{
      minHeight: "100vh", display: "flex",
      background: "linear-gradient(135deg, #0F172A 0%, #1E1B4B 50%, #0F172A 100%)",
      fontFamily: "'Inter', sans-serif"
    }}>
      {/* ── Left Panel (branding) ── */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        style={{
          flex: 1, display: "flex", flexDirection: "column",
          justifyContent: "center", padding: "60px 80px",
          position: "relative", overflow: "hidden"
        }}
        className="auth-left-panel"
      >
        {/* Background orbs */}
        <div style={{ position:"absolute", top:"-80px", left:"-80px", width:"400px", height:"400px", borderRadius:"50%", background:"radial-gradient(ellipse, rgba(79,70,229,0.25) 0%, transparent 70%)", pointerEvents:"none" }} />
        <div style={{ position:"absolute", bottom:"-60px", right:"-60px", width:"300px", height:"300px", borderRadius:"50%", background:"radial-gradient(ellipse, rgba(6,182,212,0.15) 0%, transparent 70%)", pointerEvents:"none" }} />

        {/* Logo */}
        <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
          style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"60px" }}>
          <div style={{
            width:"40px", height:"40px", borderRadius:"10px",
            background:"linear-gradient(135deg, #4F46E5, #7C3AED)",
            display:"flex", alignItems:"center", justifyContent:"center"
          }}>
            <Sparkles size={20} color="white" />
          </div>
          <span style={{ fontFamily:"'Poppins',sans-serif", fontWeight:700, fontSize:"22px", color:"white" }}>PDF NOVA</span>
        </motion.div>

        <motion.h1 initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}
          style={{ fontFamily:"'Poppins',sans-serif", fontWeight:800, fontSize:"clamp(28px,3.5vw,42px)", color:"white", lineHeight:1.2, marginBottom:"16px" }}>
          Welcome back to<br />
          <span style={{ background:"linear-gradient(135deg, #818CF8, #06B6D4)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            your PDF workspace
          </span>
        </motion.h1>
        <motion.p initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
          style={{ color:"rgba(255,255,255,0.6)", fontSize:"16px", lineHeight:1.7, marginBottom:"48px", maxWidth:"380px" }}>
          Log in to access AI-powered tools, your file history, and premium features.
        </motion.p>

        {/* Feature list */}
        <div style={{ display:"flex", flexDirection:"column", gap:"16px" }}>
          {FEATURES.map(({ icon: Icon, label, color }, i) => (
            <motion.div key={label}
              initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay: 0.5 + i * 0.1 }}
              style={{ display:"flex", alignItems:"center", gap:"14px" }}>
              <div style={{
                width:"38px", height:"38px", borderRadius:"10px", flexShrink:0,
                background:`${color}22`, border:`1px solid ${color}44`,
                display:"flex", alignItems:"center", justifyContent:"center"
              }}>
                <Icon size={17} color={color} />
              </div>
              <span style={{ color:"rgba(255,255,255,0.75)", fontSize:"14px", fontWeight:500 }}>{label}</span>
              <CheckCircle size={14} color="#22C55E" style={{ marginLeft:"auto" }} />
            </motion.div>
          ))}
        </div>

        {/* Floating card */}
        <motion.div
          animate={{ y: [-6, 6, -6] }} transition={{ duration: 4, repeat: Infinity, ease:"easeInOut" }}
          style={{
            position:"absolute", bottom:"60px", right:"40px",
            background:"rgba(255,255,255,0.08)", backdropFilter:"blur(12px)",
            border:"1px solid rgba(255,255,255,0.15)", borderRadius:"16px",
            padding:"16px 20px", display:"flex", flexDirection:"column", gap:"8px"
          }}
        >
          <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
            <div style={{ width:"8px", height:"8px", borderRadius:"50%", background:"#22C55E", animation:"pulse 2s infinite" }} />
            <span style={{ color:"rgba(255,255,255,0.9)", fontSize:"12px", fontWeight:600 }}>450K+ Users Online</span>
          </div>
          <span style={{ color:"rgba(255,255,255,0.5)", fontSize:"11px" }}>12M+ PDFs processed today</span>
        </motion.div>
      </motion.div>

      {/* ── Right Panel (form) ── */}
      <motion.div
        initial={{ opacity:0, x:40 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.6 }}
        style={{
          width:"480px", display:"flex", alignItems:"center", justifyContent:"center",
          padding:"40px 48px", background:"white", flexShrink:0
        }}
        className="auth-right-panel"
      >
        <div style={{ width:"100%", maxWidth:"380px" }}>
          {/* Header */}
          <div style={{ marginBottom:"36px" }}>
            <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}>
              <div style={{
                display:"inline-flex", alignItems:"center", gap:"6px",
                padding:"5px 12px", borderRadius:"100px",
                background:"linear-gradient(135deg, rgba(79,70,229,0.12), rgba(124,58,237,0.12))",
                border:"1px solid rgba(79,70,229,0.2)", color:"#4F46E5",
                fontSize:"12px", fontWeight:600, marginBottom:"16px"
              }}>
                <Sparkles size={11} /> Secure Login
              </div>
            </motion.div>
            <h2 style={{ fontFamily:"'Poppins',sans-serif", fontWeight:700, fontSize:"24px", color:"#0F172A", marginBottom:"6px" }}>
              Sign in to PDF NOVA
            </h2>
            <p style={{ color:"#64748B", fontSize:"14px" }}>
              Don't have an account?{" "}
              <Link to="/signup" style={{ color:"#4F46E5", fontWeight:600, textDecoration:"none" }}>
                Create one free →
              </Link>
            </p>
          </div>

          {/* Error / Success alerts */}
          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
                style={{
                  display:"flex", alignItems:"center", gap:"10px",
                  padding:"12px 16px", borderRadius:"12px",
                  background:"#FEF2F2", border:"1px solid #FECACA",
                  color:"#DC2626", fontSize:"13px", marginBottom:"20px"
                }}>
                <AlertCircle size={16} style={{ flexShrink:0 }} />
                {error}
              </motion.div>
            )}
            {success && (
              <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
                style={{
                  display:"flex", alignItems:"center", gap:"10px",
                  padding:"12px 16px", borderRadius:"12px",
                  background:"#F0FDF4", border:"1px solid #BBF7D0",
                  color:"#16A34A", fontSize:"13px", marginBottom:"20px"
                }}>
                <CheckCircle size={16} style={{ flexShrink:0 }} />
                {success}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleLogin} noValidate>
            {/* Email */}
            <div style={{ marginBottom:"16px", position:"relative" }}>
              <label style={{ display:"block", fontSize:"13px", fontWeight:600, color:"#374151", marginBottom:"8px" }}>
                Email Address
              </label>
              <div style={{ position:"relative" }}>
                <Mail size={17} color={focusField==="email" ? "#4F46E5" : "#94A3B8"}
                  style={{ position:"absolute", left:"14px", top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }} />
                <input
                  id="login-email"
                  type="email" autoComplete="email"
                  placeholder="you@example.com"
                  value={email} onChange={e => { setEmail(e.target.value); setError(""); }}
                  onFocus={() => setFocusField("email")}
                  onBlur={() => setFocusField("")}
                  style={inputStyle("email")}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom:"12px", position:"relative" }}>
              <label style={{ display:"block", fontSize:"13px", fontWeight:600, color:"#374151", marginBottom:"8px" }}>
                Password
              </label>
              <div style={{ position:"relative" }}>
                <Lock size={17} color={focusField==="password" ? "#4F46E5" : "#94A3B8"}
                  style={{ position:"absolute", left:"14px", top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }} />
                <input
                  id="login-password"
                  type={showPwd ? "text" : "password"} autoComplete="current-password"
                  placeholder="••••••••"
                  value={password} onChange={e => { setPassword(e.target.value); setError(""); }}
                  onFocus={() => setFocusField("password")}
                  onBlur={() => setFocusField("")}
                  onKeyDown={e => e.key === "Enter" && handleLogin(e as any)}
                  style={inputStyle("password")}
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  style={{
                    position:"absolute", right:"14px", top:"50%", transform:"translateY(-50%)",
                    background:"none", border:"none", cursor:"pointer", color:"#94A3B8", padding:0
                  }}>
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Remember me + Forgot */}
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"28px" }}>
              <label style={{ display:"flex", alignItems:"center", gap:"8px", cursor:"pointer" }}>
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}
                  style={{ width:"16px", height:"16px", accentColor:"#4F46E5", cursor:"pointer" }} />
                <span style={{ fontSize:"13px", color:"#64748B" }}>Remember me</span>
              </label>
              <button type="button" style={{ background:"none", border:"none", color:"#4F46E5", fontSize:"13px", fontWeight:600, cursor:"pointer", padding:0 }}>
                Forgot password?
              </button>
            </div>

            {/* Submit */}
            <motion.button
              type="submit" disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.01, boxShadow: loading ? "none" : "0 12px 32px rgba(79,70,229,0.4)" }}
              whileTap={{ scale: loading ? 1 : 0.99 }}
              style={{
                width:"100%", padding:"14px", borderRadius:"12px", border:"none",
                background: loading ? "#A5B4FC" : "linear-gradient(135deg, #4F46E5, #7C3AED)",
                color:"white", fontSize:"15px", fontWeight:700, cursor: loading ? "not-allowed" : "pointer",
                boxShadow:"0 8px 24px rgba(79,70,229,0.3)",
                display:"flex", alignItems:"center", justifyContent:"center", gap:"8px",
                transition:"background 0.3s"
              }}
            >
              {loading ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration:0.8, repeat:Infinity, ease:"linear" }}
                    style={{ width:"18px", height:"18px", borderRadius:"50%", border:"2.5px solid rgba(255,255,255,0.3)", borderTopColor:"white" }} />
                  Signing in…
                </>
              ) : (
                <> Sign In <ArrowRight size={17} /> </>
              )}
            </motion.button>

            {/* Divider */}
            <div style={{ display:"flex", alignItems:"center", gap:"12px", margin:"24px 0" }}>
              <div style={{ flex:1, height:"1px", background:"#E2E8F0" }} />
              <span style={{ fontSize:"12px", color:"#94A3B8", fontWeight:500 }}>or</span>
              <div style={{ flex:1, height:"1px", background:"#E2E8F0" }} />
            </div>

            {/* Google SSO placeholder */}
            <button type="button"
              style={{
                width:"100%", padding:"13px", borderRadius:"12px",
                border:"1.5px solid #E2E8F0", background:"white",
                color:"#374151", fontSize:"14px", fontWeight:600,
                cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:"10px"
              }}
              onClick={() => setError("Google sign-in coming soon! Please use email login.")}
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width:"18px", height:"18px" }} />
              Continue with Google
            </button>
          </form>

          <p style={{ color:"#94A3B8", fontSize:"12px", textAlign:"center", marginTop:"24px" }}>
            🔒 SSL Encrypted · GDPR Compliant · No spam ever
          </p>
        </div>
      </motion.div>

      <style>{`
        @media (max-width: 900px) {
          .auth-left-panel { display: none !important; }
          .auth-right-panel { width: 100% !important; }
        }
      `}</style>
    </div>
  );
}
