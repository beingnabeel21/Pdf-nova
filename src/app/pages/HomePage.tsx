import { useState, useRef } from "react";
import { useOutletContext, useNavigate } from "react-router";
import { Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Upload, CloudUpload, Merge, Scissors, Lock, Image, Type, RotateCw,
  Sparkles, Search, BookOpen, FileCheck, ChevronDown, ChevronRight,
  Star, Shield, Zap, Globe, Users, TrendingUp, CheckCircle, ArrowRight,
  Brain, FileText, Hash, Images, Tag, Code, Table, PenTool, Shrink, Wand2, LayoutTemplate, Library, Droplets
} from "lucide-react";

const pdfTools = [
  { icon: Merge, label: "Merge PDF", desc: "Combine multiple PDFs into one seamless document instantly.", id: "merge-pdf", color: "#4F46E5", bg: "#EEF2FF", category: "pdf" },
  { icon: Scissors, label: "Split PDF", desc: "Extract specific pages or split into multiple files.", id: "split-pdf", color: "#7C3AED", bg: "#F5F3FF", category: "pdf" },
  { icon: Lock, label: "Compress PDF", desc: "Reduce file size without sacrificing quality.", id: "compress-pdf", color: "#06B6D4", bg: "#ECFEFF", category: "pdf" },
  { icon: Image, label: "PDF to Image", desc: "Convert PDF pages to high-quality PNG or JPG images.", id: "pdf-to-image", color: "#10B981", bg: "#ECFDF5", category: "convert" },
  { icon: Type, label: "PDF to Word", desc: "Export PDFs to fully editable Word documents.", id: "pdf-to-word", color: "#F59E0B", bg: "#FFFBEB", category: "convert" },
  { icon: RotateCw, label: "Rotate PDF", desc: "Fix orientation for one or all pages in your PDF.", id: "rotate-pdf", color: "#EF4444", bg: "#FEF2F2", category: "pdf" },
  { icon: Hash, label: "Page Number", desc: "Add page numbers into PDFs with ease.", id: "page-number", color: "#8B5CF6", bg: "#F5F3FF", category: "pdf" },
  { icon: Images, label: "Images to PDF", desc: "Upload multiple images and merge them into a single PDF.", id: "images-to-pdf", color: "#14B8A6", bg: "#F0FDFA", category: "convert" },
  { icon: Shrink, label: "Image Compression", desc: "Reduce image file size while maintaining visual quality.", id: "image-compression", color: "#0EA5E9", bg: "#F0F9FF", category: "ai" },
  { icon: Wand2, label: "Image Enhancer", desc: "Improve image clarity, brightness, and sharpness using AI.", id: "image-enhancer", color: "#A855F7", bg: "#FAF5FF", category: "ai" },
  { icon: Tag, label: "Metadata Editor", desc: "Read and update Title, Author, Subject metadata.", id: "metadata-editor", color: "#F43F5E", bg: "#FFF1F2", category: "pdf" },
  { icon: Code, label: "HTML to PDF", desc: "Convert raw HTML code seamlessly into PDF format.", id: "html-to-pdf", color: "#3B82F6", bg: "#EFF6FF", category: "convert" },
  { icon: Table, label: "Excel to PDF", desc: "Upload an Excel grid and convert it directly to PDF.", id: "excel-to-pdf", color: "#10B981", bg: "#ECFDF5", category: "convert" },
  { icon: PenTool, label: "Sign PDF", desc: "Upload a signature and overlay it securely on your PDF.", id: "sign-pdf", color: "#D946EF", bg: "#FDF4FF", category: "pdf" },
  { icon: Search, label: "AI Summarizer", desc: "Get GPT-4 powered insights and summaries from long PDFs.", id: "ai-summarizer", color: "#4F46E5", bg: "#EEF2FF", category: "ai" },
  { icon: Zap, label: "ATS Checker", desc: "Score your resume against job descriptions using AI.", id: "ats-checker", color: "#7C3AED", bg: "#F5F3FF", category: "ai" },
  { icon: BookOpen, label: "Flashcards", desc: "Generate study flashcards from your textbook PDFs.", id: "flashcard-gen", color: "#06B6D4", bg: "#ECFEFF", category: "ai" },
  { icon: Droplets, label: "PDF Watermark", desc: "Add custom text watermarks to your PDF pages easily.", id: "pdf-watermark", color: "#0EA5E9", bg: "#F0F9FF", category: "pdf" },
];

const categories = [
  { id: "all", label: "All Tools", icon: LayoutTemplate },
  { id: "pdf", label: "PDF Tools", icon: FileText },
  { id: "convert", label: "Convert", icon: ArrowRight },
  { id: "ai", label: "AI & Image", icon: Sparkles },
];

const stats = [
  { label: "PDFs Processed", value: "12M+", icon: FileText },
  { label: "Happy Users", value: "450K+", icon: Users },
  { label: "Countries", value: "120+", icon: Globe },
  { label: "Uptime", value: "99.9%", icon: TrendingUp },
];

const testimonials = [
  {
    name: "Sarah Mitchell", role: "Graduate Student, MIT",
    avatar: "https://images.unsplash.com/photo-1598870784088-35e7058da12c?w=80&h=80&fit=crop&crop=face",
    quote: "PDF NOVA transformed how I study. The AI summarizer saves me 3+ hours every week on research papers.", stars: 5
  },
  {
    name: "James Thornton", role: "High School Teacher",
    avatar: "https://images.unsplash.com/photo-1759868937821-acc700095191?w=80&h=80&fit=crop&crop=face",
    quote: "The question generator is incredible. I create full exam papers from textbook PDFs in minutes.", stars: 5
  },
  {
    name: "Priya Sharma", role: "Startup Founder",
    avatar: "https://images.unsplash.com/photo-1758598497635-48cbbb1f6555?w=80&h=80&fit=crop&crop=face",
    quote: "We use PDF NOVA for all our contract reviews. The AI analysis catches things we would have missed.", stars: 5
  },
];

const faqs = [
  { q: "Is PDF NOVA free to use?", a: "Yes! Our core PDF tools (merge, split, compress, rotate, convert) are completely free. AI-powered features like the Summarizer, ATS Checker, and Flashcard Generator require a Pro account." },
  { q: "How secure are my uploaded files?", a: "Your files are encrypted with SSL during upload, processed on secure servers, and automatically deleted after 2 hours. We never store, read, or share your documents. GDPR compliant." },
  { q: "What file size is supported?", a: "Free users can upload PDFs up to 25MB. Pro users get unlimited file sizes with priority processing queues and faster speeds." },
  { q: "Can I process multiple PDFs at once?", a: "Bulk processing is a Pro feature. You can upload and process up to 100 PDFs simultaneously with automated batch downloads." },
  { q: "Does PDF NOVA work on mobile devices?", a: "Absolutely! Our interface is fully responsive. You can upload directly from your phone camera, cloud storage (Google Drive, Dropbox), or local files." },
  { q: "What AI models power the AI features?", a: "We use a combination of GPT-4 and our proprietary document understanding models fine-tuned specifically for PDF comprehension and analysis tasks." },
];

export function HomePage() {
  const navigate = useNavigate();
  const { onLoginClick, darkMode } = useOutletContext<{ onLoginClick: () => void; darkMode: boolean }>();
  const [dragOver, setDragOver] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const filteredTools = pdfTools.filter(t => {
    const matchesCategory = activeCategory === "all" || t.category === activeCategory;
    const matchesSearch = t.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const color = "#4F46E5";
  const bg = darkMode ? "#0F172A" : "#F8FAFC";
  const cardBg = darkMode ? "#1E293B" : "#FFFFFF";
  const text = darkMode ? "#F1F5F9" : "#0F172A";
  const muted = darkMode ? "#94A3B8" : "#64748B";
  const border = darkMode ? "#334155" : "#E2E8F0";
  const inputBg = darkMode ? "#0F172A" : "#F8FAFC";

  return (
    <div style={{ background: bg }}>

      {/* ——— HERO SECTION ——— */}
      <section style={{ padding: "80px 24px 60px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        {/* Background Gradient Orbs */}
        <div style={{
          position: "absolute", top: "-100px", left: "50%", transform: "translateX(-50%)",
          width: "800px", height: "600px", borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(79,70,229,0.12) 0%, transparent 70%)",
          pointerEvents: "none"
        }} />
        <div style={{
          position: "absolute", top: "100px", right: "-100px",
          width: "400px", height: "400px", borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(6,182,212,0.08) 0%, transparent 70%)",
          pointerEvents: "none"
        }} />

        <div style={{ maxWidth: "800px", margin: "0 auto", position: "relative" }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "24px" }}
          >
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "6px",
              padding: "6px 14px", borderRadius: "100px",
              background: "linear-gradient(135deg, rgba(79,70,229,0.15), rgba(124,58,237,0.15))",
              border: "1px solid rgba(79,70,229,0.3)", color: "#4F46E5", fontSize: "13px", fontWeight: 600
            }}>
              <Sparkles size={13} />
              Now with GPT-4 Powered Analysis
              <div style={{
                width: "6px", height: "6px", borderRadius: "50%",
                background: "#4F46E5", animation: "pulse 2s infinite"
              }} />
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              fontFamily: "'Poppins', sans-serif", fontWeight: 800,
              fontSize: "clamp(36px, 6vw, 60px)", lineHeight: 1.15,
              color: text, marginBottom: "20px"
            }}
          >
            Powerful PDF Tools{" "}
            <span style={{
              background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
            }}>
              PDF NOVA
            </span>
            {" "}— Fast, Secure & Ethical.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ fontSize: "18px", color: muted, lineHeight: 1.7, marginBottom: "40px", maxWidth: "580px", margin: "0 auto 40px" }}
          >
            The all-in-one PDF platform for students, teachers, and businesses.
            Process, analyze, and transform your documents with industry-leading AI.
          </motion.p>

          {/* Upload Box */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{ marginBottom: "32px" }}
          >
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); navigate('/tool/merge-pdf'); }}
              onClick={() => fileRef.current?.click()}
              style={{
                border: `2px dashed ${dragOver ? "#4F46E5" : border}`,
                borderRadius: "20px", padding: "48px 24px",
                background: dragOver
                  ? (darkMode ? "rgba(79,70,229,0.15)" : "rgba(79,70,229,0.05)")
                  : cardBg,
                cursor: "pointer", transition: "all 0.3s",
                boxShadow: dragOver ? "0 0 0 4px rgba(79,70,229,0.1)" : "0 4px 30px rgba(0,0,0,0.06)"
              }}
            >
              <input ref={fileRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={() => navigate('/tool/merge-pdf')} />
              <motion.div
                animate={{ y: dragOver ? -8 : 0 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div style={{
                  width: "64px", height: "64px", borderRadius: "16px",
                  background: "linear-gradient(135deg, rgba(79,70,229,0.15), rgba(124,58,237,0.15))",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 16px"
                }}>
                  <CloudUpload size={28} color="#4F46E5" />
                </div>
                <p style={{ fontWeight: 700, fontSize: "17px", color: text, marginBottom: "6px" }}>
                  {dragOver ? "Drop your PDF here!" : "Drag & Drop or Click to Upload"}
                </p>
                <p style={{ color: muted, fontSize: "14px" }}>
                  Supports PDF up to 25MB · 100% secure · Files deleted after 2 hours
                </p>
              </motion.div>
            </div>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}
          >
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: "0 12px 32px rgba(79,70,229,0.4)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => fileRef.current?.click()}
              style={{
                display: "flex", alignItems: "center", gap: "8px",
                padding: "14px 28px", borderRadius: "12px", border: "none",
                background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                color: "white", fontSize: "15px", fontWeight: 600,
                cursor: "pointer", boxShadow: "0 8px 24px rgba(79,70,229,0.3)"
              }}
            >
              <Upload size={17} />
              Upload PDF
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => document.getElementById("explore-tools")?.scrollIntoView({ behavior: "smooth" })}
              style={{
                display: "flex", alignItems: "center", gap: "8px",
                padding: "14px 28px", borderRadius: "12px",
                border: `1.5px solid ${border}`, background: cardBg,
                color: text, fontSize: "15px", fontWeight: 600, cursor: "pointer"
              }}
            >
              Explore Tools <ArrowRight size={16} />
            </motion.button>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          style={{ display: "flex", justifyContent: "center", gap: "40px", flexWrap: "wrap", marginTop: "60px" }}
        >
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} style={{ textAlign: "center" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", marginBottom: "4px" }}>
                <Icon size={16} color="#4F46E5" />
                <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "24px", color: text }}>{value}</span>
              </div>
              <span style={{ fontSize: "13px", color: muted }}>{label}</span>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ——— POPULAR TOOLS ——— */}
      <section id="explore-tools" style={{ padding: "100px 24px", background: darkMode ? "#0F172A" : "#FFFFFF", position: "relative", overflow: "hidden" }}>
        {/* Decorative elements for Tools section */}
        <div style={{
          position: "absolute", bottom: "10%", left: "-5%",
          width: "300px", height: "300px", borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(79,70,229,0.05) 0%, transparent 70%)",
          pointerEvents: "none"
        }} />
        <div style={{
          position: "absolute", top: "20%", right: "-5%",
          width: "400px", height: "400px", borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(16,185,129,0.04) 0%, transparent 70%)",
          pointerEvents: "none"
        }} />

        <div style={{ maxWidth: "1280px", margin: "0 auto", position: "relative" }}>
          <div style={{ textAlign: "center", marginBottom: "56px" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "12px",
              padding: "5px 12px", borderRadius: "100px",
              background: darkMode ? "rgba(79,70,229,0.2)" : "#EEF2FF", color: "#4F46E5", fontSize: "13px", fontWeight: 600
            }}>
              <Zap size={13} />
              {pdfTools.length}+ Professional Tools
            </div>
            <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "clamp(26px, 4vw, 36px)", color: text, marginBottom: "12px" }}>
              Everything You Need to Work with PDFs
            </h2>
            <p style={{ color: muted, fontSize: "16px", maxWidth: "520px", margin: "0 auto 32px" }}>
              From basic conversions to advanced AI-powered analysis — all in one platform
            </p>

            {/* Search & Filter Bar */}
            <div style={{
              maxWidth: "900px", margin: "0 auto 48px", display: "flex", flexDirection: "column", gap: "24px",
              alignItems: "center", background: cardBg, padding: "24px", borderRadius: "32px",
              border: `1.5px solid ${border}`, boxShadow: darkMode ? "0 20px 50px rgba(0,0,0,0.3)" : "0 20px 50px rgba(0,0,0,0.06)",
              position: "relative", zIndex: 0
            }}>
              <div style={{ width: "100%", position: "relative" }}>
                <Search size={20} color={color} style={{ position: "absolute", left: "20px", top: "50%", transform: "translateY(-50%)", opacity: 0.7 }} />
                <input
                  type="text"
                  placeholder="What tool are you looking for? (e.g. merge, compress, sign)..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{
                    width: "100%", padding: "16px 16px 16px 56px", borderRadius: "16px",
                    border: `1.5px solid ${border}`, background: inputBg, color: text,
                    fontSize: "16px", outline: "none", transition: "all 0.3s",
                    boxShadow: "inset 0 2px 4px rgba(0,0,0,0.02)"
                  }}
                  onFocus={e => e.target.style.borderColor = color}
                  onBlur={e => e.target.style.borderColor = border}
                />
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
                {categories.map(({ id, label, icon: Icon }) => (
                  <motion.button
                    key={id}
                    onClick={() => setActiveCategory(id)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      position: "relative",
                      display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px",
                      borderRadius: "100px", border: "none", cursor: "pointer",
                      background: activeCategory === id ? "transparent" : (darkMode ? "rgba(255,255,255,0.05)" : "#F1F5F9"),
                      color: activeCategory === id ? "white" : text,
                      fontSize: "14px", fontWeight: 700, transition: "all 0.3s",
                      boxShadow: activeCategory === id ? `0 8px 20px ${color}40` : "none"
                    }}
                  >
                    <Icon size={16} />
                    {label}
                    {activeCategory === id && (
                      <motion.div
                        layoutId="activeCategory"
                        style={{
                          position: "absolute", inset: 0, borderRadius: "100px",
                          background: color, zIndex: -1
                        }}
                      />
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>

          <div className="tools-grid">
            <AnimatePresence mode="popLayout">
              {filteredTools.map(({ icon: Icon, label, desc, id, color, bg: iconBg, category }) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  key={id}
                >
                  <Link to={`/tool/${id}`} style={{ textDecoration: "none" }}>
                    <motion.div
                      whileHover={{
                        y: -8,
                        boxShadow: darkMode ? `0 24px 60px rgba(0,0,0,0.4)` : `0 24px 60px rgba(79,70,229,0.15)`,
                        borderColor: color
                      }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      className="tool-card"
                      style={{
                        background: cardBg, borderRadius: "24px", padding: "28px",
                        border: `1.5px solid ${border}`, cursor: "pointer", position: "relative",
                        overflow: "hidden", height: "100%",
                        transition: "border-color 0.3s ease"
                      }}
                    >
                      {/* Hover Gradient Overlay */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        whileHover={{ opacity: 1 }}
                        style={{
                          position: "absolute", inset: 0,
                          background: `linear-gradient(135deg, ${color}05, transparent)`,
                          pointerEvents: "none"
                        }}
                      />

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                        <motion.div
                          whileHover={{ rotate: 5, scale: 1.1 }}
                          style={{
                            width: "52px", height: "52px", borderRadius: "14px",
                            background: darkMode ? `${color}20` : `${color}10`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            boxShadow: `0 8px 16px ${color}15`
                          }}
                        >
                          <Icon size={24} color={color} />
                        </motion.div>

                        {/* Category Badge */}
                        <div style={{
                          padding: "4px 10px", borderRadius: "100px",
                          background: darkMode ? "rgba(255,255,255,0.05)" : "#F1F5F9",
                          fontSize: "11px", fontWeight: 700, color: muted,
                          textTransform: "uppercase", letterSpacing: "0.5px"
                        }}>
                          {category}
                        </div>
                      </div>

                      <h3 style={{ fontWeight: 700, fontSize: "17px", color: text, marginBottom: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
                        {label}
                        {category === "ai" && <Sparkles size={14} color="#F59E0B" />}
                      </h3>
                      <p style={{ fontSize: "14px", color: muted, lineHeight: 1.6, marginBottom: "24px" }}>{desc}</p>

                      <div style={{
                        display: "flex", alignItems: "center", gap: "6px", color: color,
                        fontSize: "13px", fontWeight: 700, marginTop: "auto"
                      }}>
                        Open Tool
                        <motion.div
                          animate={{ x: [0, 4, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        >
                          <ChevronRight size={14} />
                        </motion.div>
                      </div>
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
            {filteredTools.length === 0 && (
              <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "60px 0" }}>
                <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔍</div>
                <p style={{ color: text, fontSize: "18px", fontWeight: 600 }}>No tools found matching "{searchQuery}"</p>
                <p style={{ color: muted }}>Try searching for something else or browse categories.</p>
              </div>
            )}
          </div>
        </div>
      </section>


      {/* ——— AI FEATURE HIGHLIGHT ——— */}
      <section style={{ padding: "80px 24px", background: bg }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "64px", alignItems: "center" }}
            className="grid-cols-1 lg:grid-cols-2">
            {/* Text Side */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div style={{
                display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "20px",
                padding: "6px 14px", borderRadius: "100px",
                background: "linear-gradient(135deg, #4F46E5, #7C3AED)", color: "white", fontSize: "13px", fontWeight: 600
              }}>
                <Sparkles size={13} />
                AI-Powered Intelligence
              </div>

              <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "clamp(26px, 4vw, 38px)", color: text, marginBottom: "16px", lineHeight: 1.25 }}>
                AI That Actually{" "}
                <span style={{
                  background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
                }}>Understands</span>{" "}Your Documents
              </h2>
              <p style={{ color: muted, fontSize: "16px", lineHeight: 1.8, marginBottom: "32px" }}>
                Our AI doesn't just read text — it understands context, structure, and meaning.
                From extracting key insights to generating study materials, PDF NOVA makes your documents work for you.
              </p>

              {[
                { icon: Brain, label: "GPT-4 Powered Summaries", desc: "Get concise summaries of 100-page documents in 10 seconds" },
                { icon: FileCheck, label: "Resume ATS Analysis", desc: "Score your resume against job descriptions with actionable feedback" },
                { icon: BookOpen, label: "Smart Flashcard Generation", desc: "Auto-create study cards from textbooks, notes, and research papers" },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} style={{ display: "flex", gap: "16px", marginBottom: "20px" }}>
                  <div style={{
                    width: "44px", height: "44px", borderRadius: "12px", flexShrink: 0,
                    background: "linear-gradient(135deg, rgba(79,70,229,0.15), rgba(124,58,237,0.15))",
                    display: "flex", alignItems: "center", justifyContent: "center"
                  }}>
                    <Icon size={20} color="#4F46E5" />
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: "15px", color: text, marginBottom: "4px" }}>{label}</p>
                    <p style={{ fontSize: "13px", color: muted }}>{desc}</p>
                  </div>
                </div>
              ))}

              <motion.button
                whileHover={{ scale: 1.02, boxShadow: "0 12px 32px rgba(79,70,229,0.35)" }}
                whileTap={{ scale: 0.98 }}
                onClick={onLoginClick}
                style={{
                  display: "inline-flex", alignItems: "center", gap: "8px",
                  padding: "13px 24px", borderRadius: "12px", border: "none",
                  background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                  color: "white", fontSize: "14px", fontWeight: 600, cursor: "pointer",
                  boxShadow: "0 8px 24px rgba(79,70,229,0.3)"
                }}
              >
                <Sparkles size={16} />
                Login to Unlock AI Tools
              </motion.button>
            </motion.div>

            {/* Visual Side */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              style={{ position: "relative" }}
            >
              <div style={{
                borderRadius: "24px", overflow: "hidden", position: "relative",
                boxShadow: "0 30px 80px rgba(0,0,0,0.15)"
              }}>
                <img
                  src="https://images.unsplash.com/photo-1761223956849-c6912f2179aa?w=600&h=500&fit=crop"
                  alt="AI PDF Analysis"
                  style={{ width: "100%", height: "360px", objectFit: "cover", display: "block" }}
                />
                <div style={{
                  position: "absolute", inset: 0,
                  background: "linear-gradient(135deg, rgba(79,70,229,0.4), rgba(124,58,237,0.3))"
                }} />
                {/* Floating Cards */}
                <motion.div
                  animate={{ y: [-4, 4, -4] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  style={{
                    position: "absolute", top: "24px", left: "24px",
                    background: "rgba(255,255,255,0.95)", borderRadius: "14px",
                    padding: "14px 18px", boxShadow: "0 8px 32px rgba(0,0,0,0.15)"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                    <Sparkles size={14} color="#4F46E5" />
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#1E293B" }}>AI Summary Ready</span>
                  </div>
                  <div style={{ height: "4px", borderRadius: "4px", background: "#EEF2FF", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: "80%", background: "linear-gradient(135deg, #4F46E5, #7C3AED)", borderRadius: "4px" }} />
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [4, -4, 4] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                  style={{
                    position: "absolute", bottom: "24px", right: "24px",
                    background: "rgba(255,255,255,0.95)", borderRadius: "14px",
                    padding: "14px 18px", boxShadow: "0 8px 32px rgba(0,0,0,0.15)"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <CheckCircle size={16} color="#22C55E" />
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#1E293B" }}>ATS Score: 94/100</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ——— WHO IS IT FOR ——— */}
      <section style={{ padding: "80px 24px", background: darkMode ? "#0F172A" : "#FFFFFF" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", textAlign: "center" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "12px",
            padding: "5px 12px", borderRadius: "100px",
            background: darkMode ? "rgba(79,70,229,0.2)" : "#EEF2FF", color: "#4F46E5", fontSize: "13px", fontWeight: 600
          }}>
            <Users size={13} />
            Built for Everyone
          </div>
          <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "clamp(26px, 4vw, 36px)", color: text, marginBottom: "12px" }}>
            Tailored Tools for Every Role
          </h2>
          <p style={{ color: muted, fontSize: "16px", maxWidth: "500px", margin: "0 auto 56px" }}>
            Whether you're studying, teaching, or running a business — we have the right AI tools for you
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
            {[
              {
                emoji: "🎓", title: "Students",
                desc: "Ace your exams with AI-powered study tools",
                features: ["Flashcard Generator", "AI Notes Extractor", "Resume ATS Checker", "PDF Summarizer"],
                gradient: "linear-gradient(135deg, #4F46E5, #818CF8)",
                targetUrl: "/student-tools",
                requiredRole: "student"
              },
              {
                emoji: "📚", title: "Teachers",
                desc: "Save hours with automated grading and content creation",
                features: ["Question Generator", "Auto Grading", "PDF Annotation", "Lesson Planner"],
                gradient: "linear-gradient(135deg, #7C3AED, #A78BFA)",
                targetUrl: "/teacher-tools",
                requiredRole: "teacher"
              },
              {
                emoji: "💼", title: "Business",
                desc: "Streamline document workflows with enterprise AI",
                features: ["Invoice Generator", "Contract AI Review", "Branding Tools", "Bulk Processing"],
                gradient: "linear-gradient(135deg, #06B6D4, #3B82F6)",
                targetUrl: "/business-tools",
                requiredRole: "business"
              },
            ].map(({ emoji, title, desc, features, gradient, targetUrl }) => (
              <motion.div
                key={title}
                whileHover={{ y: -8, boxShadow: "0 24px 60px rgba(0,0,0,0.12)" }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                style={{ borderRadius: "20px", overflow: "hidden", border: `1px solid ${border}` }}
              >
                <div style={{ background: gradient, padding: "32px 28px 24px", textAlign: "left" }}>
                  <div style={{ fontSize: "36px", marginBottom: "12px" }}>{emoji}</div>
                  <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "22px", color: "white", marginBottom: "8px" }}>{title}</h3>
                  <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "14px" }}>{desc}</p>
                </div>
                <div style={{ background: cardBg, padding: "24px 28px" }}>
                  {features.map(f => (
                    <div key={f} style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                      <CheckCircle size={15} color="#22C55E" />
                      <span style={{ fontSize: "14px", fontWeight: 500, color: text }}>{f}</span>
                    </div>
                  ))}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      const userStr = localStorage.getItem("user");
                      if (userStr) {
                        navigate(targetUrl);
                      } else {
                        localStorage.setItem("redirectAfterLogin", targetUrl);
                        onLoginClick();
                      }
                    }}
                    style={{
                      marginTop: "16px", width: "100%", padding: "11px", borderRadius: "10px",
                      border: "none", background: gradient, color: "white",
                      fontSize: "14px", fontWeight: 600, cursor: "pointer"
                    }}
                  >
                    Get Started Free →
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ——— TESTIMONIALS ——— */}
      <section style={{ padding: "80px 24px", background: bg }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", textAlign: "center" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "12px",
            padding: "5px 12px", borderRadius: "100px",
            background: darkMode ? "rgba(79,70,229,0.2)" : "#EEF2FF", color: "#4F46E5", fontSize: "13px", fontWeight: 600
          }}>
            <Star size={13} />
            450K+ Happy Users
          </div>
          <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "clamp(26px, 4vw, 36px)", color: text, marginBottom: "48px" }}>
            Loved by Students, Teachers & Professionals
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
            {testimonials.map(({ name, role, avatar, quote, stars }, idx) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -4 }}
                style={{
                  background: cardBg, borderRadius: "20px", padding: "28px",
                  border: `1px solid ${border}`, textAlign: "left",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.04)"
                }}
              >
                <div style={{ display: "flex", gap: "2px", marginBottom: "16px" }}>
                  {Array.from({ length: stars }).map((_, i) => (
                    <Star key={i} size={15} fill="#F59E0B" color="#F59E0B" />
                  ))}
                </div>
                <p style={{ color: muted, fontSize: "14px", lineHeight: 1.8, marginBottom: "20px", fontStyle: "italic" }}>
                  "{quote}"
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <img src={avatar} alt={name} style={{
                    width: "44px", height: "44px", borderRadius: "50%", objectFit: "cover",
                    border: "2px solid #EEF2FF"
                  }} />
                  <div>
                    <p style={{ fontWeight: 700, fontSize: "14px", color: text }}>{name}</p>
                    <p style={{ fontSize: "12px", color: muted }}>{role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ——— TRUST SECTION ——— */}
      <section style={{ padding: "60px 24px", background: darkMode ? "#0F172A" : "#FFFFFF" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "24px" }}>
            {[
              { icon: Shield, label: "SSL Encrypted", desc: "256-bit encryption on all uploads", color: "#22C55E" },
              { icon: Zap, label: "Lightning Fast", desc: "Process most files in under 5 seconds", color: "#F59E0B" },
              { icon: Globe, label: "GDPR Compliant", desc: "Full compliance with EU data laws", color: "#3B82F6" },
              { icon: CheckCircle, label: "No Watermarks", desc: "Clean professional output every time", color: "#8B5CF6" },
            ].map(({ icon: Icon, label, desc, color }) => (
              <div key={label} style={{
                display: "flex", gap: "16px", alignItems: "flex-start",
                padding: "24px", borderRadius: "16px",
                background: darkMode ? "#1E293B" : "#F8FAFC",
                border: `1px solid ${border}`
              }}>
                <div style={{
                  width: "44px", height: "44px", borderRadius: "12px", flexShrink: 0,
                  background: `${color}18`,
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}>
                  <Icon size={20} color={color} />
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: "14px", color: text, marginBottom: "4px" }}>{label}</p>
                  <p style={{ fontSize: "13px", color: muted }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ——— FAQ ——— */}
      <section style={{ padding: "80px 24px", background: bg }}>
        <div style={{ maxWidth: "720px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "48px" }}>
            <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "clamp(26px, 4vw, 36px)", color: text, marginBottom: "12px" }}>
              Frequently Asked Questions
            </h2>
            <p style={{ color: muted, fontSize: "16px" }}>Everything you need to know about PDF NOVA</p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {faqs.map(({ q, a }, i) => (
              <motion.div
                key={i}
                initial={false}
                style={{
                  background: cardBg, borderRadius: "16px", border: `1px solid ${openFaq === i ? "#4F46E5" : border}`,
                  overflow: "hidden", transition: "border-color 0.2s"
                }}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{
                    width: "100%", padding: "20px 24px", display: "flex", justifyContent: "space-between",
                    alignItems: "center", background: "transparent", border: "none",
                    cursor: "pointer", textAlign: "left"
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: "15px", color: text, paddingRight: "16px" }}>{q}</span>
                  <motion.div
                    animate={{ rotate: openFaq === i ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ flexShrink: 0, color: openFaq === i ? "#4F46E5" : muted }}
                  >
                    <ChevronDown size={18} />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div style={{ padding: "0 24px 20px", color: muted, fontSize: "14px", lineHeight: 1.8 }}>
                        {a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ——— FINAL CTA ——— */}
      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <motion.div
            whileInView={{ scale: [0.97, 1] }}
            viewport={{ once: true }}
            style={{
              borderRadius: "28px", padding: "64px 48px", textAlign: "center",
              background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 60%, #06B6D4 100%)",
              boxShadow: "0 30px 80px rgba(79,70,229,0.4)", position: "relative", overflow: "hidden"
            }}
          >
            <div style={{
              position: "absolute", top: "-50px", right: "-50px", width: "200px", height: "200px",
              borderRadius: "50%", background: "rgba(255,255,255,0.1)"
            }} />
            <div style={{
              position: "absolute", bottom: "-60px", left: "-60px", width: "250px", height: "250px",
              borderRadius: "50%", background: "rgba(255,255,255,0.08)"
            }} />
            <div style={{ position: "relative" }}>
              <div style={{ fontSize: "36px", marginBottom: "16px" }}>⚡</div>
              <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(26px, 4vw, 38px)", color: "white", marginBottom: "16px" }}>
                Start for Free. Upgrade Anytime.
              </h2>
              <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "17px", marginBottom: "36px", maxWidth: "500px", margin: "0 auto 36px" }}>
                Join 450,000+ users transforming their PDF workflow with AI. No credit card required.
              </p>
              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onLoginClick}
                  style={{
                    padding: "14px 32px", borderRadius: "12px", border: "none",
                    background: "white", color: "#4F46E5",
                    fontSize: "15px", fontWeight: 700, cursor: "pointer"
                  }}
                >
                  Get Started Free →
                </motion.button>
                <Link to="/pricing" style={{ textDecoration: "none" }}>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      padding: "14px 32px", borderRadius: "12px",
                      border: "2px solid rgba(255,255,255,0.5)", background: "transparent",
                      color: "white", fontSize: "15px", fontWeight: 600, cursor: "pointer"
                    }}
                  >
                    View Pricing
                  </motion.button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
