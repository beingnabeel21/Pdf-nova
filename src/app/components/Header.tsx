import { useState } from "react";
import { Link, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  FileText, Menu, X, Moon, Sun, ChevronDown,
  Zap, Scissors, Merge, Lock, Image, Type, RotateCw, Search, Droplets, KeyRound,
  Unlock, Hash, Images, Shrink, Wand2, Tag, Code, Table, PenTool, BookOpen
} from "lucide-react";

const toolGroups = [
  {
    label: "PDF Tools",
    tools: [
      { icon: Merge, label: "Merge PDF", id: "merge-pdf", desc: "Combine files" },
      { icon: Scissors, label: "Split PDF", id: "split-pdf", desc: "Extract pages" },
      { icon: Lock, label: "Compress PDF", id: "compress-pdf", desc: "Shrink size" },
      { icon: RotateCw, label: "Rotate PDF", id: "rotate-pdf", desc: "Fix orientation" },
      { icon: Droplets, label: "Watermark", id: "pdf-watermark", desc: "Add text/image" },
      { icon: KeyRound, label: "PDF Locker", id: "pdf-locker", desc: "Password protect" },
      { icon: Unlock, label: "Unlock PDF", id: "unlock-pdf", desc: "Remove security" },
      { icon: Hash, label: "Page Numbers", id: "page-number", desc: "Custom fonts" },
      { icon: Tag, label: "Metadata", id: "metadata-editor", desc: "Edit properties" },
      { icon: PenTool, label: "Sign PDF", id: "sign-pdf", desc: "Add signature" },
    ]
  },
  {
    label: "Convert",
    tools: [
      { icon: Image, label: "PDF to Image", id: "pdf-to-image", desc: "JPG/PNG export" },
      { icon: Type, label: "PDF to Word", id: "pdf-to-word", desc: "Edit in Word" },
      { icon: Images, label: "Images to PDF", id: "images-to-pdf", desc: "Merge photos" },
      { icon: Code, label: "HTML to PDF", id: "html-to-pdf", desc: "Web to doc" },
      { icon: Table, label: "Excel to PDF", id: "excel-to-pdf", desc: "Sheets to doc" },
    ]
  },
  {
    label: "AI & Image",
    tools: [
      { icon: Search, label: "AI Summarizer", id: "ai-summarizer", desc: "GPT-4 insights" },
      { icon: Zap, label: "ATS Checker", id: "ats-checker", desc: "Resume score" },
      { icon: BookOpen, label: "Flashcards", id: "flashcard-gen", desc: "AI study aids" },
      { icon: Shrink, label: "Image Compress", id: "image-compression", desc: "Smart optimize" },
      { icon: Wand2, label: "Image Enhancer", id: "image-enhancer", desc: "AI upscaling" },
    ]
  },
];

interface HeaderProps {
  onLoginClick: () => void;
  onLogout: () => void;
  darkMode: boolean;
  onToggleDark: () => void;
  user?: any;
}

export function Header({ onLoginClick, onLogout, darkMode, onToggleDark, user }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const location = useLocation();

  const bg = darkMode ? "#1E293B" : "#FFFFFF";
  const border = darkMode ? "#334155" : "#E2E8F0";
  const text = darkMode ? "#F1F5F9" : "#1E293B";
  const muted = darkMode ? "#94A3B8" : "#64748B";
  const toolsBg = darkMode ? "#1E293B" : "#FFFFFF";

  return (
    <header style={{ background: bg, borderBottom: `1px solid ${border}`, position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(12px)" }}>
      <style>{`
        .desktop-only { display: none !important; }
        .mobile-only { display: flex !important; }
        .mobile-menu-container { display: block !important; }
        @media (min-width: 768px) {
          .desktop-only { display: flex !important; }
          .mobile-only { display: none !important; }
          .mobile-menu-container { display: none !important; }
        }
      `}</style>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 24px" }}>
        <div style={{ display: "flex", alignItems: "center", height: "64px", gap: "32px" }}>
          {/* Logo */}
          <Link to="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none", flexShrink: 0 }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "10px",
              background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <FileText size={18} color="white" />
            </div>
            <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: text }}>
              PDF <span style={{ color: "#4F46E5" }}>NOVA</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav style={{ alignItems: "center", gap: "4px", flex: 1 }} className="hidden md:flex">
            {/* Tools Dropdown */}
            <div style={{ position: "relative" }} onMouseEnter={() => setToolsOpen(true)} onMouseLeave={() => setToolsOpen(false)}>
              <button style={{
                display: "flex", alignItems: "center", gap: "4px", padding: "8px 12px",
                borderRadius: "8px", border: "none", background: "transparent",
                color: muted, cursor: "pointer", fontSize: "14px", fontWeight: 500,
                transition: "all 0.2s"
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = text; (e.currentTarget as HTMLButtonElement).style.background = darkMode ? "#334155" : "#F1F5F9"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = muted; (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
              >
                Tools <ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {toolsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      style={{
                        position: "absolute", top: "100%", left: "-20px", width: "640px",
                        background: toolsBg, borderRadius: "20px", padding: "20px",
                        boxShadow: "0 30px 80px rgba(0,0,0,0.2)", border: `1px solid ${border}`,
                        zIndex: 100, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px"
                      }}
                    >
                      {toolGroups.map(group => (
                        <div key={group.label}>
                          <p style={{ 
                            fontSize: "10px", fontWeight: 800, color: "#4F46E5", 
                            textTransform: "uppercase", letterSpacing: "0.1em", 
                            marginBottom: "12px", paddingLeft: "8px"
                          }}>
                            {group.label}
                          </p>
                          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                            {group.tools.map(({ icon: Icon, label, id, desc }) => (
                              <Link key={id} to={`/tool/${id}`} style={{ textDecoration: "none" }} onClick={() => setToolsOpen(false)}>
                                <motion.div 
                                  whileHover={{ x: 4, background: darkMode ? "#334155" : "#F8FAFC" }}
                                  style={{
                                    display: "flex", alignItems: "center", gap: "12px",
                                    padding: "8px 10px", borderRadius: "10px",
                                    color: text, transition: "all 0.15s", cursor: "pointer"
                                  }}
                                >
                                  <div style={{ 
                                    width: "32px", height: "32px", borderRadius: "8px", 
                                    background: darkMode ? "rgba(79,70,229,0.2)" : "#EEF2FF", 
                                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 
                                  }}>
                                    <Icon size={14} color="#4F46E5" />
                                  </div>
                                  <div>
                                    <p style={{ fontSize: "13px", fontWeight: 700, lineHeight: 1.2 }}>{label}</p>
                                    <p style={{ fontSize: "10px", color: muted, marginTop: "2px" }}>{desc}</p>
                                  </div>
                                </motion.div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </motion.div>
                )}
              </AnimatePresence>
            </div>

            {[
              { label: "Pricing", to: "/pricing" },
              { 
                label: "Dashboard", 
                to: user?.role?.toLowerCase() === "teacher" ? "/teacher-tools" 
                  : user?.role?.toLowerCase() === "business" ? "/business-tools" 
                  : user?.role?.toLowerCase() === "student" ? "/student-tools" 
                  : "/dashboard" 
              },
            ].map(({ label, to }) => (
              <Link key={to} to={to} style={{ textDecoration: "none" }}>
                <div style={{
                  padding: "8px 12px", borderRadius: "8px", fontSize: "14px", fontWeight: 500,
                  color: location.pathname === to ? "#4F46E5" : muted,
                  background: location.pathname === to ? (darkMode ? "#312E81" : "#EEF2FF") : "transparent",
                  transition: "all 0.2s"
                }}
                  onMouseEnter={e => { if (location.pathname !== to) { (e.currentTarget as HTMLDivElement).style.color = text; (e.currentTarget as HTMLDivElement).style.background = darkMode ? "#334155" : "#F1F5F9"; } }}
                  onMouseLeave={e => { if (location.pathname !== to) { (e.currentTarget as HTMLDivElement).style.color = muted; (e.currentTarget as HTMLDivElement).style.background = "transparent"; } }}
                >
                  {label}
                </div>
              </Link>
            ))}
          </nav>

          {/* Right Side */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "auto" }}>
            {/* Dark Mode Toggle */}
            <motion.button
              onClick={onToggleDark}
              whileTap={{ scale: 0.9 }}
              style={{
                width: "40px", height: "40px", borderRadius: "10px", border: "none",
                background: darkMode ? "#334155" : "#F1F5F9",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", color: muted
              }}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </motion.button>

            {user ? (
              <div style={{
                alignItems: "center", gap: "8px",
                padding: "6px 16px", borderRadius: "100px",
                border: `1px solid ${border}`, background: darkMode ? "#334155" : "#F1F5F9",
                color: text, fontSize: "14px", fontWeight: 600
              }} className="desktop-only">
                <div style={{
                  width: "24px", height: "24px", borderRadius: "50%",
                  background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                  color: "white", display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "12px", fontWeight: "bold"
                }}>
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
                {user.name}
                <button 
                  onClick={onLogout}
                  style={{
                    marginLeft: "8px", padding: "4px 10px", borderRadius: "6px",
                    border: "none", background: darkMode ? "#475569" : "#E2E8F0",
                    color: text, fontSize: "11px", fontWeight: 700, cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#EF4444"; (e.currentTarget as HTMLButtonElement).style.color = "white"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = darkMode ? "#475569" : "#E2E8F0"; (e.currentTarget as HTMLButtonElement).style.color = text; }}
                >
                  Log Out
                </button>
              </div>
            ) : (
              <>
                <button onClick={onLoginClick} style={{
                  padding: "8px 16px", borderRadius: "10px", border: `1px solid ${border}`,
                  background: "transparent", color: text, fontSize: "14px", fontWeight: 500,
                  cursor: "pointer", transition: "all 0.2s"
                }}
                  className="hidden md:block"
                >
                  Log in
                </button>

                <motion.button
                  onClick={onLoginClick}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    padding: "8px 20px", borderRadius: "10px", border: "none",
                    background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                    color: "white", fontSize: "14px", fontWeight: 600,
                    cursor: "pointer", boxShadow: "0 4px 15px rgba(79,70,229,0.3)"
                  }}
                  className="hidden md:block"
                >
                  Get Started
                </motion.button>
              </>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              style={{
                width: "40px", height: "40px", borderRadius: "10px", border: "none",
                background: darkMode ? "#334155" : "#F1F5F9",
                alignItems: "center", justifyContent: "center",
                cursor: "pointer", color: text
              }}
              className="mobile-only"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            style={{ background: bg, borderTop: `1px solid ${border}`, overflow: "hidden" }}
            className="mobile-menu-container"
          >
            <div style={{ padding: "16px 24px", display: "flex", flexDirection: "column", gap: "4px" }}>
              {[
                { label: "Tools", to: "/" },
                { label: "Pricing", to: "/pricing" },
                { 
                  label: "Dashboard", 
                  to: user?.role?.toLowerCase() === "teacher" ? "/teacher-tools" 
                    : user?.role?.toLowerCase() === "business" ? "/business-tools" 
                    : user?.role?.toLowerCase() === "student" ? "/student-tools" 
                    : "/dashboard" 
                },
              ].map(({ label, to }) => (
                <Link key={to} to={to} onClick={() => setMenuOpen(false)} style={{ textDecoration: "none" }}>
                  <div style={{ padding: "12px 16px", borderRadius: "10px", fontSize: "15px", fontWeight: 500, color: text }}>
                    {label}
                  </div>
                </Link>
              ))}
              <div style={{ borderTop: `1px solid ${border}`, marginTop: "8px", paddingTop: "8px", display: "flex", gap: "8px" }}>
                {user ? (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "12px 16px", background: darkMode ? "#1E293B" : "#F8FAFC", borderRadius: "12px", border: `1px solid ${border}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{
                        width: "36px", height: "36px", borderRadius: "50%",
                        background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                        color: "white", display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "14px", fontWeight: "bold"
                      }}>
                        {user.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <span style={{ fontSize: "14px", fontWeight: 700, color: text, lineHeight: 1.2 }}>
                          {user.name || "User"}
                        </span>
                        <span style={{ fontSize: "12px", color: muted, fontWeight: 500, textTransform: "capitalize", marginTop: "2px" }}>
                          {user.role || "Free Plan"}
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={onLogout}
                      style={{
                        padding: "8px 14px", borderRadius: "8px", border: `1px solid ${border}`,
                        background: darkMode ? "#334155" : "#FFFFFF", color: text, fontSize: "12px", fontWeight: 600,
                        cursor: "pointer", transition: "all 0.2s"
                      }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#EF4444"; (e.currentTarget as HTMLButtonElement).style.color = "white"; (e.currentTarget as HTMLButtonElement).style.borderColor = "#EF4444"; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = darkMode ? "#334155" : "#FFFFFF"; (e.currentTarget as HTMLButtonElement).style.color = text; (e.currentTarget as HTMLButtonElement).style.borderColor = border; }}
                    >
                      Log Out
                    </button>
                  </div>
                ) : (
                  <>
                    <button onClick={onLoginClick} style={{
                      flex: 1, padding: "10px", borderRadius: "10px", border: `1px solid ${border}`,
                      background: "transparent", color: text, fontSize: "14px", fontWeight: 500, cursor: "pointer"
                    }}>Log in</button>
                    <button onClick={onLoginClick} style={{
                      flex: 1, padding: "10px", borderRadius: "10px", border: "none",
                      background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                      color: "white", fontSize: "14px", fontWeight: 600, cursor: "pointer"
                    }}>Get Started</button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}