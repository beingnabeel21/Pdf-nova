import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail, Lock, Eye, EyeOff, User, Sparkles, ArrowRight,
  GraduationCap, BookOpen, Briefcase, AlertCircle, CheckCircle, CheckCircle2
} from "lucide-react";
import { authService } from "../services/api";

const ROLES = [
  { value:"student",  label:"Student",           emoji:"🎓", icon:GraduationCap, desc:"Access study tools & AI summaries",    color:"#4F46E5" },
  { value:"teacher",  label:"Teacher / Educator", emoji:"📚", icon:BookOpen,       desc:"Question generator & lesson planner",  color:"#7C3AED" },
  { value:"business", label:"Business / Pro",     emoji:"💼", icon:Briefcase,      desc:"Invoice, contracts & bulk processing", color:"#06B6D4" },
];

const PASSWORD_RULES = [
  { label:"At least 8 characters",         test: (p: string) => p.length >= 8 },
  { label:"One uppercase letter",           test: (p: string) => /[A-Z]/.test(p) },
  { label:"One number",                     test: (p: string) => /[0-9]/.test(p) },
  { label:"One special character (!@#…)",  test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export function SignupPage() {
  const navigate = useNavigate();

  const [step,        setStep]        = useState<1|2>(1);        // 2-step signup
  const [name,        setName]        = useState("");
  const [email,       setEmail]       = useState("");
  const [password,    setPassword]    = useState("");
  const [confirm,     setConfirm]     = useState("");
  const [role,        setRole]        = useState("student");
  const [agree,       setAgree]       = useState(false);
  const [showPwd,     setShowPwd]     = useState(false);
  const [showCfm,     setShowCfm]     = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");
  const [success,     setSuccess]     = useState("");
  const [focusField,  setFocusField]  = useState("");

  const pwdStrength = PASSWORD_RULES.filter(r => r.test(password)).length;
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][pwdStrength] || "";
  const strengthColor = ["", "#EF4444", "#F59E0B", "#3B82F6", "#22C55E"][pwdStrength] || "";

  const inputStyle = (field: string) => ({
    width:"100%", padding:"13px 16px 13px 46px",
    borderRadius:"12px", outline:"none",
    border:`1.5px solid ${focusField === field ? "#4F46E5" : "#E2E8F0"}`,
    background:"#F8FAFC", color:"#0F172A", fontSize:"14px",
    boxSizing:"border-box" as const, transition:"border-color 0.2s",
    boxShadow: focusField === field ? "0 0 0 3px rgba(79,70,229,0.1)" : "none",
  });

  const validateStep1 = () => {
    if (!name.trim())  { setError("Full name is required."); return false; }
    if (name.trim().length < 2) { setError("Please enter your real name (min 2 characters)."); return false; }
    if (!email.trim()) { setError("Email address is required."); return false; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError("Please enter a valid email address."); return false; }
    return true;
  };

  const validateStep2 = () => {
    if (!password)     { setError("Password is required."); return false; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return false; }
    if (password !== confirm) { setError("Passwords do not match. Please re-enter."); return false; }
    if (!agree) { setError("You must agree to the Terms of Service to continue."); return false; }
    return true;
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (validateStep1()) setStep(2);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!validateStep2()) return;

    setLoading(true);
    try {
      await authService.register({ name: name.trim(), email: email.trim(), password, role });
      // Auto-login after successful registration
      const res = await authService.login({ email: email.trim(), password, role });
      setSuccess("Account created! Welcome to PDF NOVA 🎉 Redirecting…");
      const user = res.user;
      setTimeout(() => {
        if      (user?.role === "teacher")  navigate("/teacher-tools");
        else if (user?.role === "business") navigate("/business-tools");
        else                                navigate("/student-tools");
      }, 1200);
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight:"100vh", display:"flex",
      background:"linear-gradient(135deg, #0F172A 0%, #1E1B4B 50%, #0F172A 100%)",
      fontFamily:"'Inter', sans-serif"
    }}>
      {/* ── Left Panel ── */}
      <motion.div
        initial={{ opacity:0, x:-40 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.6 }}
        style={{
          flex:1, display:"flex", flexDirection:"column",
          justifyContent:"center", padding:"60px 80px",
          position:"relative", overflow:"hidden"
        }}
        className="auth-left-panel"
      >
        <div style={{ position:"absolute", top:"-80px", left:"-80px", width:"400px", height:"400px", borderRadius:"50%", background:"radial-gradient(ellipse, rgba(79,70,229,0.25) 0%, transparent 70%)", pointerEvents:"none" }} />
        <div style={{ position:"absolute", bottom:"-60px", right:"-60px", width:"300px", height:"300px", borderRadius:"50%", background:"radial-gradient(ellipse, rgba(6,182,212,0.15) 0%, transparent 70%)", pointerEvents:"none" }} />

        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"60px" }}>
          <div style={{ width:"40px", height:"40px", borderRadius:"10px", background:"linear-gradient(135deg, #4F46E5, #7C3AED)", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <Sparkles size={20} color="white" />
          </div>
          <span style={{ fontFamily:"'Poppins',sans-serif", fontWeight:700, fontSize:"22px", color:"white" }}>PDF NOVA</span>
        </div>

        <motion.h1 initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}
          style={{ fontFamily:"'Poppins',sans-serif", fontWeight:800, fontSize:"clamp(28px,3.5vw,42px)", color:"white", lineHeight:1.2, marginBottom:"16px" }}>
          Start for free,<br />
          <span style={{ background:"linear-gradient(135deg, #818CF8, #06B6D4)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            upgrade anytime
          </span>
        </motion.h1>
        <motion.p initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
          style={{ color:"rgba(255,255,255,0.6)", fontSize:"16px", lineHeight:1.7, marginBottom:"48px", maxWidth:"380px" }}>
          Join 450,000+ students, teachers and professionals using AI to work smarter with PDFs.
        </motion.p>

        {/* Role cards preview */}
        <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
          {ROLES.map(({ value, label, emoji, desc, color }, i) => (
            <motion.div key={value}
              initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay: 0.5 + i * 0.1 }}
              style={{
                display:"flex", alignItems:"center", gap:"14px",
                padding:"14px 16px", borderRadius:"14px",
                background: role === value ? `${color}22` : "rgba(255,255,255,0.05)",
                border: `1px solid ${role === value ? color + "55" : "rgba(255,255,255,0.1)"}`,
                cursor:"pointer", transition:"all 0.2s"
              }}
              onClick={() => setRole(value)}
            >
              <div style={{ fontSize:"22px" }}>{emoji}</div>
              <div style={{ flex:1 }}>
                <p style={{ fontWeight:600, fontSize:"14px", color:"white", marginBottom:"2px" }}>{label}</p>
                <p style={{ fontSize:"12px", color:"rgba(255,255,255,0.5)" }}>{desc}</p>
              </div>
              {role === value && <CheckCircle2 size={18} color={color} />}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Right Panel (form) ── */}
      <motion.div
        initial={{ opacity:0, x:40 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.6 }}
        style={{
          width:"520px", display:"flex", alignItems:"center", justifyContent:"center",
          padding:"40px 48px", background:"white", flexShrink:0
        }}
        className="auth-right-panel"
      >
        <div style={{ width:"100%", maxWidth:"400px" }}>
          {/* Step indicator */}
          <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"28px" }}>
            {[1,2].map(s => (
              <div key={s} style={{ display:"flex", alignItems:"center", gap:"8px" }}>
                <div style={{
                  width:"28px", height:"28px", borderRadius:"50%",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  background: step >= s ? "linear-gradient(135deg, #4F46E5, #7C3AED)" : "#F1F5F9",
                  color: step >= s ? "white" : "#94A3B8", fontSize:"12px", fontWeight:700, transition:"all 0.3s"
                }}>
                  {step > s ? <CheckCircle size={13} /> : s}
                </div>
                <span style={{ fontSize:"12px", fontWeight:600, color: step >= s ? "#4F46E5" : "#94A3B8" }}>
                  {s === 1 ? "Your Info" : "Security"}
                </span>
                {s === 1 && <div style={{ width:"32px", height:"2px", background: step > 1 ? "#4F46E5" : "#E2E8F0", borderRadius:"2px" }} />}
              </div>
            ))}
          </div>

          {/* Header */}
          <div style={{ marginBottom:"28px" }}>
            <div style={{
              display:"inline-flex", alignItems:"center", gap:"6px", marginBottom:"12px",
              padding:"5px 12px", borderRadius:"100px",
              background:"linear-gradient(135deg, rgba(79,70,229,0.1), rgba(124,58,237,0.1))",
              border:"1px solid rgba(79,70,229,0.2)", color:"#4F46E5", fontSize:"12px", fontWeight:600
            }}>
              <Sparkles size={11} />  Create Free Account
            </div>
            <h2 style={{ fontFamily:"'Poppins',sans-serif", fontWeight:700, fontSize:"24px", color:"#0F172A", marginBottom:"6px" }}>
              {step === 1 ? "Tell us about yourself" : "Secure your account"}
            </h2>
            <p style={{ color:"#64748B", fontSize:"14px" }}>
              Already have an account?{" "}
              <Link to="/login" style={{ color:"#4F46E5", fontWeight:600, textDecoration:"none" }}>Sign in →</Link>
            </p>
          </div>

          {/* Alerts */}
          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
                style={{
                  display:"flex", alignItems:"flex-start", gap:"10px",
                  padding:"12px 16px", borderRadius:"12px",
                  background:"#FEF2F2", border:"1px solid #FECACA",
                  color:"#DC2626", fontSize:"13px", marginBottom:"18px"
                }}>
                <AlertCircle size={16} style={{ flexShrink:0, marginTop:"1px" }} />
                {error}
              </motion.div>
            )}
            {success && (
              <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
                style={{
                  display:"flex", alignItems:"center", gap:"10px",
                  padding:"12px 16px", borderRadius:"12px",
                  background:"#F0FDF4", border:"1px solid #BBF7D0",
                  color:"#16A34A", fontSize:"13px", marginBottom:"18px"
                }}>
                <CheckCircle size={16} style={{ flexShrink:0 }} /> {success}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── STEP 1: Personal info ── */}
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.form key="step1"
                initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }}
                transition={{ duration:0.25 }}
                onSubmit={handleNext} noValidate
              >
                {/* Full Name */}
                <div style={{ marginBottom:"16px" }}>
                  <label style={{ display:"block", fontSize:"13px", fontWeight:600, color:"#374151", marginBottom:"8px" }}>
                    Full Name <span style={{ color:"#EF4444" }}>*</span>
                  </label>
                  <div style={{ position:"relative" }}>
                    <User size={16} color={focusField==="name" ? "#4F46E5" : "#94A3B8"}
                      style={{ position:"absolute", left:"13px", top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }} />
                    <input id="signup-name" type="text" autoComplete="name"
                      placeholder="John Doe"
                      value={name} onChange={e => { setName(e.target.value); setError(""); }}
                      onFocus={() => setFocusField("name")} onBlur={() => setFocusField("")}
                      style={inputStyle("name")} />
                  </div>
                </div>

                {/* Email */}
                <div style={{ marginBottom:"16px" }}>
                  <label style={{ display:"block", fontSize:"13px", fontWeight:600, color:"#374151", marginBottom:"8px" }}>
                    Email Address <span style={{ color:"#EF4444" }}>*</span>
                  </label>
                  <div style={{ position:"relative" }}>
                    <Mail size={16} color={focusField==="email" ? "#4F46E5" : "#94A3B8"}
                      style={{ position:"absolute", left:"13px", top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }} />
                    <input id="signup-email" type="email" autoComplete="email"
                      placeholder="you@example.com"
                      value={email} onChange={e => { setEmail(e.target.value); setError(""); }}
                      onFocus={() => setFocusField("email")} onBlur={() => setFocusField("")}
                      style={inputStyle("email")} />
                  </div>
                </div>

                {/* Role selector */}
                <div style={{ marginBottom:"24px" }}>
                  <label style={{ display:"block", fontSize:"13px", fontWeight:600, color:"#374151", marginBottom:"10px" }}>
                    I am a… <span style={{ color:"#EF4444" }}>*</span>
                  </label>
                  <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
                    {ROLES.map(({ value, label, emoji, color }) => (
                      <label key={value} style={{
                        display:"flex", alignItems:"center", gap:"12px",
                        padding:"11px 14px", borderRadius:"12px", cursor:"pointer",
                        border:`1.5px solid ${role === value ? color : "#E2E8F0"}`,
                        background: role === value ? `${color}0D` : "#F8FAFC",
                        transition:"all 0.2s"
                      }}>
                        <input type="radio" name="role" value={value}
                          checked={role === value} onChange={() => setRole(value)}
                          style={{ accentColor:color, width:"16px", height:"16px" }} />
                        <span style={{ fontSize:"16px" }}>{emoji}</span>
                        <span style={{ fontSize:"13px", fontWeight:600, color: role===value ? color : "#374151" }}>{label}</span>
                        {role === value && <CheckCircle2 size={15} color={color} style={{ marginLeft:"auto" }} />}
                      </label>
                    ))}
                  </div>
                </div>

                <motion.button type="submit"
                  whileHover={{ scale:1.01, boxShadow:"0 12px 32px rgba(79,70,229,0.4)" }}
                  whileTap={{ scale:0.99 }}
                  style={{
                    width:"100%", padding:"14px", borderRadius:"12px", border:"none",
                    background:"linear-gradient(135deg, #4F46E5, #7C3AED)",
                    color:"white", fontSize:"15px", fontWeight:700, cursor:"pointer",
                    boxShadow:"0 8px 24px rgba(79,70,229,0.3)",
                    display:"flex", alignItems:"center", justifyContent:"center", gap:"8px"
                  }}>
                  Continue <ArrowRight size={17} />
                </motion.button>
              </motion.form>
            )}

            {/* ── STEP 2: Password & Terms ── */}
            {step === 2 && (
              <motion.form key="step2"
                initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }}
                transition={{ duration:0.25 }}
                onSubmit={handleSignup} noValidate
              >
                {/* Password */}
                <div style={{ marginBottom:"8px" }}>
                  <label style={{ display:"block", fontSize:"13px", fontWeight:600, color:"#374151", marginBottom:"8px" }}>
                    Create Password <span style={{ color:"#EF4444" }}>*</span>
                  </label>
                  <div style={{ position:"relative" }}>
                    <Lock size={16} color={focusField==="pwd" ? "#4F46E5" : "#94A3B8"}
                      style={{ position:"absolute", left:"13px", top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }} />
                    <input id="signup-password" type={showPwd ? "text" : "password"} autoComplete="new-password"
                      placeholder="Min. 6 characters"
                      value={password} onChange={e => { setPassword(e.target.value); setError(""); }}
                      onFocus={() => setFocusField("pwd")} onBlur={() => setFocusField("")}
                      style={inputStyle("pwd")} />
                    <button type="button" onClick={() => setShowPwd(!showPwd)}
                      style={{ position:"absolute", right:"13px", top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#94A3B8", padding:0 }}>
                      {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Strength bar */}
                {password && (
                  <div style={{ marginBottom:"14px" }}>
                    <div style={{ display:"flex", gap:"4px", marginBottom:"4px" }}>
                      {[1,2,3,4].map(i => (
                        <div key={i} style={{
                          flex:1, height:"3px", borderRadius:"3px",
                          background: i <= pwdStrength ? strengthColor : "#E2E8F0",
                          transition:"background 0.3s"
                        }} />
                      ))}
                    </div>
                    <div style={{ display:"flex", gap:"12px", flexWrap:"wrap" }}>
                      {PASSWORD_RULES.map(rule => (
                        <span key={rule.label} style={{
                          fontSize:"11px", color: rule.test(password) ? "#16A34A" : "#94A3B8",
                          display:"flex", alignItems:"center", gap:"3px"
                        }}>
                          {rule.test(password) ? <CheckCircle size={10} color="#22C55E" /> : <div style={{ width:"10px", height:"10px", borderRadius:"50%", border:"1.5px solid #CBD5E1" }} />}
                          {rule.label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Confirm Password */}
                <div style={{ marginBottom:"20px" }}>
                  <label style={{ display:"block", fontSize:"13px", fontWeight:600, color:"#374151", marginBottom:"8px" }}>
                    Confirm Password <span style={{ color:"#EF4444" }}>*</span>
                  </label>
                  <div style={{ position:"relative" }}>
                    <Lock size={16} color={focusField==="cfm" ? "#4F46E5" : "#94A3B8"}
                      style={{ position:"absolute", left:"13px", top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }} />
                    <input id="signup-confirm" type={showCfm ? "text" : "password"} autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={confirm} onChange={e => { setConfirm(e.target.value); setError(""); }}
                      onFocus={() => setFocusField("cfm")} onBlur={() => setFocusField("")}
                      style={{
                        ...inputStyle("cfm"),
                        borderColor: confirm && confirm !== password ? "#EF4444" : focusField==="cfm" ? "#4F46E5" : "#E2E8F0"
                      }} />
                    <button type="button" onClick={() => setShowCfm(!showCfm)}
                      style={{ position:"absolute", right:"13px", top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#94A3B8", padding:0 }}>
                      {showCfm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    {confirm && confirm === password && (
                      <CheckCircle size={16} color="#22C55E"
                        style={{ position:"absolute", right:"40px", top:"50%", transform:"translateY(-50%)" }} />
                    )}
                  </div>
                </div>

                {/* Terms */}
                <label style={{ display:"flex", alignItems:"flex-start", gap:"10px", cursor:"pointer", marginBottom:"24px" }}>
                  <input type="checkbox" checked={agree} onChange={e => { setAgree(e.target.checked); setError(""); }}
                    style={{ width:"16px", height:"16px", marginTop:"2px", accentColor:"#4F46E5", cursor:"pointer", flexShrink:0 }} />
                  <span style={{ fontSize:"13px", color:"#64748B", lineHeight:1.5 }}>
                    I agree to the{" "}
                    <a href="#" style={{ color:"#4F46E5", fontWeight:600, textDecoration:"none" }}>Terms of Service</a>
                    {" "}and{" "}
                    <a href="#" style={{ color:"#4F46E5", fontWeight:600, textDecoration:"none" }}>Privacy Policy</a>.
                    I understand that my files are encrypted and deleted after 2 hours.
                  </span>
                </label>

                {/* Buttons */}
                <div style={{ display:"flex", gap:"10px" }}>
                  <button type="button" onClick={() => { setStep(1); setError(""); }}
                    style={{
                      padding:"13px 20px", borderRadius:"12px",
                      border:"1.5px solid #E2E8F0", background:"white",
                      color:"#374151", fontSize:"14px", fontWeight:600, cursor:"pointer"
                    }}>
                    ← Back
                  </button>
                  <motion.button type="submit" disabled={loading}
                    whileHover={{ scale: loading ? 1 : 1.01, boxShadow: loading ? "none" : "0 12px 32px rgba(79,70,229,0.4)" }}
                    whileTap={{ scale: loading ? 1 : 0.99 }}
                    style={{
                      flex:1, padding:"13px", borderRadius:"12px", border:"none",
                      background: loading ? "#A5B4FC" : "linear-gradient(135deg, #4F46E5, #7C3AED)",
                      color:"white", fontSize:"15px", fontWeight:700,
                      cursor: loading ? "not-allowed" : "pointer",
                      display:"flex", alignItems:"center", justifyContent:"center", gap:"8px",
                      boxShadow:"0 8px 24px rgba(79,70,229,0.3)"
                    }}>
                    {loading ? (
                      <>
                        <motion.div animate={{ rotate:360 }} transition={{ duration:0.8, repeat:Infinity, ease:"linear" }}
                          style={{ width:"17px", height:"17px", borderRadius:"50%", border:"2.5px solid rgba(255,255,255,0.3)", borderTopColor:"white" }} />
                        Creating…
                      </>
                    ) : (
                      <> Create Account <ArrowRight size={17} /> </>
                    )}
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <p style={{ color:"#94A3B8", fontSize:"12px", textAlign:"center", marginTop:"24px" }}>
            🔒 SSL Encrypted · GDPR Compliant · No credit card required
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
