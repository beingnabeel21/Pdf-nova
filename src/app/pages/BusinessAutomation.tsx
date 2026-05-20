import { useState, useRef, useCallback } from "react";
import { useOutletContext } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { GoogleGenAI } from "@google/genai";
import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";
import JSZip from "jszip";
import jsPDF from "jspdf";
import {
  FileText, ShieldAlert, Palette, Layers, Upload, Download,
  CheckCircle, X, Sparkles, ArrowRight, Plus, Trash2,
  AlertTriangle, Info, Loader2, File, Image, Zap,
  Building2, ChevronRight, RotateCw, Eye
} from "lucide-react";

// â”€â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
type ActiveTool = "none" | "invoice" | "contract" | "branding" | "bulk";
type ProcessingState = "idle" | "processing" | "done" | "error";

interface InvoiceItem { description: string; qty: number; price: number; }
interface ContractRisk { level: "high" | "medium" | "low"; clause: string; suggestion: string; }
interface BrandResult { businessName: string; colors: string[]; fonts: string[]; tagline: string; }

// â”€â”€â”€ Tool Metadata â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const TOOLS = [
  {
    id: "invoice" as ActiveTool,
    title: "Invoice Generator",
    desc: "Extract data and generate professional, downloadable PDF invoices automatically.",
    icon: FileText,
    gradient: "linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)",
    glow: "rgba(6,182,212,0.25)",
    badge: "AI-Powered",
  },
  {
    id: "contract" as ActiveTool,
    title: "Contract AI Review",
    desc: "Analyze legal documents for risks, missing clauses, and get improvement suggestions.",
    icon: ShieldAlert,
    gradient: "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
    glow: "rgba(139,92,246,0.25)",
    badge: "GPT-4 Powered",
  },
  {
    id: "branding" as ActiveTool,
    title: "Branding Tools",
    desc: "Generate brand identity: color palettes, font combos, and taglines for your business.",
    icon: Palette,
    gradient: "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
    glow: "rgba(245,158,11,0.25)",
    badge: "Creative AI",
  },
  {
    id: "bulk" as ActiveTool,
    title: "Bulk Processing",
    desc: "Upload multiple files and process them all at once â€” download as a ZIP archive.",
    icon: Layers,
    gradient: "linear-gradient(135deg, #10B981 0%, #06B6D4 100%)",
    glow: "rgba(16,185,129,0.25)",
    badge: "Enterprise",
  },
];

// â”€â”€â”€ Helper: animate progress â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function useProgress() {
  const [progress, setProgress] = useState(0);
  const tick = useCallback((target: number, duration = 1200) => {
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const p = Math.min(target, Math.round((elapsed / duration) * target));
      setProgress(p);
      if (p >= target) clearInterval(interval);
    }, 40);
    return () => clearInterval(interval);
  }, []);
  return { progress, setProgress, tick };
}

// â”€â”€â”€ Main Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function BusinessAutomation() {
  const { darkMode } = useOutletContext<{ darkMode: boolean; user: any; onLoginClick: () => void }>();
  const [activeTool, setActiveTool] = useState<ActiveTool>("none");

  const bg = darkMode ? "#060D1F" : "#F0F4FF";
  const cardBg = darkMode ? "#0F1A2E" : "#FFFFFF";
  const text = darkMode ? "#F1F5F9" : "#0F172A";
  const muted = darkMode ? "#94A3B8" : "#64748B";
  const border = darkMode ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";
  const inputBg = darkMode ? "#1E293B" : "#F8FAFC";

  return (
    <div style={{ minHeight: "100vh", background: bg, paddingTop: "80px" }}>
      {/* â”€â”€ Hero â”€â”€ */}
      <div style={{ textAlign: "center", padding: "60px 24px 48px", maxWidth: "900px", margin: "0 auto" }}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: "6px",
            padding: "6px 16px", borderRadius: "100px", fontSize: "13px", fontWeight: 700,
            background: "linear-gradient(135deg, rgba(6,182,212,0.15), rgba(139,92,246,0.15))",
            color: "#06B6D4", marginBottom: "20px", border: "1px solid rgba(6,182,212,0.3)"
          }}>
            <Zap size={13} /> Business Automation AI
          </span>
          <h1 style={{
            fontFamily: "'Poppins', sans-serif", fontWeight: 800,
            fontSize: "clamp(34px, 5vw, 58px)", lineHeight: 1.15,
            background: "linear-gradient(135deg, #06B6D4, #8B5CF6, #EC4899)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            marginBottom: "20px"
          }}>
            Automate Your Business<br />Workflows with AI
          </h1>
          <p style={{ color: muted, fontSize: "18px", maxWidth: "640px", margin: "0 auto", lineHeight: 1.7 }}>
            Intelligently route tasks to the right tool. Generate invoices, review contracts,
            build brand identity, and process files in bulk â€” all powered by AI.
          </p>
        </motion.div>
      </div>

      {/* â”€â”€ Tool Cards Grid â”€â”€ */}
      <AnimatePresence>
        {activeTool === "none" && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 24px 80px",
              display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "24px" }}
          >
            {TOOLS.map((tool, i) => (
              <motion.div
                key={tool.id}
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.45 }}
                whileHover={{ y: -8, boxShadow: `0 24px 60px ${tool.glow}` }}
                onClick={() => setActiveTool(tool.id)}
                style={{
                  background: cardBg, borderRadius: "24px", padding: "32px 28px",
                  border: `1px solid ${border}`, cursor: "pointer", position: "relative",
                  overflow: "hidden", transition: "box-shadow 0.3s"
                }}
              >
                {/* Glow blob */}
                <div style={{
                  position: "absolute", top: "-30px", right: "-30px",
                  width: "120px", height: "120px", borderRadius: "50%",
                  background: tool.gradient, opacity: 0.12, filter: "blur(30px)"
                }} />
                <div style={{
                  width: "56px", height: "56px", borderRadius: "16px",
                  background: tool.gradient, display: "flex", alignItems: "center",
                  justifyContent: "center", marginBottom: "20px",
                  boxShadow: `0 8px 24px ${tool.glow}`
                }}>
                  <tool.icon size={24} color="white" />
                </div>
                <span style={{
                  fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em",
                  padding: "3px 10px", borderRadius: "100px",
                  background: tool.gradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                  border: `1px solid ${tool.glow}`, display: "inline-block", marginBottom: "12px"
                }}>{tool.badge}</span>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: "19px", fontWeight: 700, color: text, marginBottom: "10px" }}>{tool.title}</h3>
                <p style={{ color: muted, fontSize: "14px", lineHeight: 1.65, marginBottom: "24px" }}>{tool.desc}</p>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#06B6D4", fontSize: "14px", fontWeight: 600 }}>
                  Launch Tool <ArrowRight size={14} />
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* â”€â”€ Active Tool Panels â”€â”€ */}
      <AnimatePresence mode="wait">
        {activeTool !== "none" && (
          <motion.div
            key={activeTool}
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}
            style={{ maxWidth: "900px", margin: "0 auto", padding: "0 24px 80px" }}
          >
            {/* Back button */}
            <button
              onClick={() => setActiveTool("none")}
              style={{
                display: "flex", alignItems: "center", gap: "8px",
                background: "transparent", border: `1px solid ${border}`, borderRadius: "12px",
                padding: "10px 18px", color: muted, cursor: "pointer", fontSize: "14px",
                fontWeight: 600, marginBottom: "32px"
              }}
            >
              â† Back to Tools
            </button>

            {activeTool === "invoice" && <InvoiceTool darkMode={darkMode} cardBg={cardBg} text={text} muted={muted} border={border} inputBg={inputBg} />}
            {activeTool === "contract" && <ContractTool darkMode={darkMode} cardBg={cardBg} text={text} muted={muted} border={border} inputBg={inputBg} />}
            {activeTool === "branding" && <BrandingTool darkMode={darkMode} cardBg={cardBg} text={text} muted={muted} border={border} inputBg={inputBg} />}
            {activeTool === "bulk" && <BulkTool darkMode={darkMode} cardBg={cardBg} text={text} muted={muted} border={border} />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// INVOICE GENERATOR
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function InvoiceTool({ darkMode, cardBg, text, muted, border, inputBg }: any) {
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [invoiceNo, setInvoiceNo] = useState(`INV-${Date.now().toString().slice(-6)}`);
  const [items, setItems] = useState<InvoiceItem[]>([{ description: "", qty: 1, price: 0 }]);
  const [state, setState] = useState<ProcessingState>("idle");
  const { progress, setProgress, tick } = useProgress();

  const total = items.reduce((s, i) => s + i.qty * i.price, 0);

  const addItem = () => setItems(p => [...p, { description: "", qty: 1, price: 0 }]);
  const removeItem = (idx: number) => setItems(p => p.filter((_, i) => i !== idx));
  const updateItem = (idx: number, field: keyof InvoiceItem, val: any) =>
    setItems(p => p.map((it, i) => i === idx ? { ...it, [field]: val } : it));

  async function generate() {
    if (!clientName.trim()) return alert("Please enter a client name.");
    setState("processing");
    setProgress(10);
    const stop = tick(85, 1500);
    try {
      const doc = new jsPDF();
      // Header
      doc.setFillColor(6, 182, 212);
      doc.rect(0, 0, 210, 38, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont("helvetica", "bold");
      doc.text("INVOICE", 14, 24);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(invoiceNo, 196, 14, { align: "right" });
      doc.text(new Date().toLocaleDateString(), 196, 24, { align: "right" });

      // Client Info
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Bill To:", 14, 52);
      doc.setFont("helvetica", "normal");
      doc.text(clientName, 14, 60);
      if (clientEmail) doc.text(clientEmail, 14, 68);

      // Table Header
      const tableY = clientEmail ? 82 : 74;
      doc.setFillColor(240, 244, 255);
      doc.rect(14, tableY, 182, 10, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text("Description", 17, tableY + 7);
      doc.text("Qty", 120, tableY + 7, { align: "right" });
      doc.text("Unit Price", 155, tableY + 7, { align: "right" });
      doc.text("Amount", 196, tableY + 7, { align: "right" });

      // Items
      doc.setFont("helvetica", "normal");
      items.forEach((item, i) => {
        const y = tableY + 18 + i * 12;
        if (i % 2 === 0) { doc.setFillColor(248, 250, 252); doc.rect(14, y - 5, 182, 12, "F"); }
        doc.text(item.description || "(No description)", 17, y + 2);
        doc.text(String(item.qty), 120, y + 2, { align: "right" });
        doc.text(`$${item.price.toFixed(2)}`, 155, y + 2, { align: "right" });
        doc.text(`$${(item.qty * item.price).toFixed(2)}`, 196, y + 2, { align: "right" });
      });

      // Total
      const totalY = tableY + 22 + items.length * 12;
      doc.setFillColor(6, 182, 212);
      doc.rect(120, totalY, 76, 14, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(`Total: $${total.toFixed(2)}`, 196, totalY + 10, { align: "right" });

      // Footer
      doc.setTextColor(148, 163, 184);
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text("Thank you for your business!", 105, 285, { align: "center" });

      stop();
      setProgress(100);
      setTimeout(() => setState("done"), 500);
      doc.save(`invoice_${clientName.replace(/\s+/g, "_")}_${invoiceNo}.pdf`);
    } catch (e) {
      stop(); setState("error"); console.error(e);
    }
  }

  const inputStyle = {
    width: "100%", padding: "12px 14px", borderRadius: "10px",
    background: inputBg, border: `1px solid ${border}`,
    color: text, fontSize: "14px", outline: "none", boxSizing: "border-box" as const
  };
  const labelStyle = { display: "block", fontSize: "13px", fontWeight: 600, color: muted, marginBottom: "6px" };

  return (
    <div style={{ background: cardBg, borderRadius: "24px", padding: "36px", border: `1px solid ${border}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "28px" }}>
        <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: "linear-gradient(135deg,#06B6D4,#3B82F6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <FileText size={22} color="white" />
        </div>
        <div>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontSize: "20px", fontWeight: 700, color: text, margin: 0 }}>Invoice Generator</h2>
          <p style={{ color: muted, fontSize: "13px", margin: 0 }}>Fill in the details and download a professional PDF invoice.</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
        <div>
          <label style={labelStyle}>Client Name *</label>
          <input style={inputStyle} value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Acme Corp" />
        </div>
        <div>
          <label style={labelStyle}>Client Email</label>
          <input style={inputStyle} value={clientEmail} onChange={e => setClientEmail(e.target.value)} placeholder="client@email.com" type="email" />
        </div>
        <div>
          <label style={labelStyle}>Invoice Number</label>
          <input style={inputStyle} value={invoiceNo} onChange={e => setInvoiceNo(e.target.value)} />
        </div>
      </div>

      {/* Line Items */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ ...labelStyle, marginBottom: "12px" }}>Line Items</label>
        {/* Header */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 110px 36px", gap: "8px", marginBottom: "8px", padding: "0 4px" }}>
          {["Description", "Qty", "Unit Price", ""].map(h => (
            <span key={h} style={{ fontSize: "12px", fontWeight: 600, color: muted }}>{h}</span>
          ))}
        </div>
        {items.map((item, idx) => (
          <div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 80px 110px 36px", gap: "8px", marginBottom: "8px" }}>
            <input style={inputStyle} value={item.description} onChange={e => updateItem(idx, "description", e.target.value)} placeholder="Service description" />
            <input style={{ ...inputStyle, textAlign: "center" }} type="number" min={1} value={item.qty} onChange={e => updateItem(idx, "qty", parseInt(e.target.value) || 1)} />
            <input style={inputStyle} type="number" min={0} step={0.01} value={item.price} onChange={e => updateItem(idx, "price", parseFloat(e.target.value) || 0)} placeholder="0.00" />
            <button onClick={() => removeItem(idx)} style={{ background: "rgba(239,68,68,0.1)", border: "none", borderRadius: "10px", cursor: "pointer", color: "#EF4444", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        <button onClick={addItem} style={{ display: "flex", alignItems: "center", gap: "6px", background: "transparent", border: `1px dashed ${border}`, borderRadius: "10px", padding: "10px 16px", color: "#06B6D4", cursor: "pointer", fontSize: "13px", fontWeight: 600, width: "100%", justifyContent: "center" }}>
          <Plus size={14} /> Add Item
        </button>
      </div>

      {/* Total */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "24px" }}>
        <div style={{ background: "linear-gradient(135deg,#06B6D4,#3B82F6)", borderRadius: "12px", padding: "12px 24px", color: "white", fontWeight: 700, fontSize: "18px" }}>
          Total: ${total.toFixed(2)}
        </div>
      </div>

      {state === "processing" && <ProgressBar progress={progress} color="#06B6D4" label="Generating Invoice PDF..." />}
      {state === "done" && <SuccessBanner message="Invoice downloaded successfully!" onReset={() => setState("idle")} />}
      {state === "error" && <ErrorBanner onRetry={() => setState("idle")} />}

      {state === "idle" && (
        <button onClick={generate} style={{
          width: "100%", padding: "16px", borderRadius: "14px", border: "none",
          background: "linear-gradient(135deg,#06B6D4,#3B82F6)", color: "white",
          fontSize: "16px", fontWeight: 700, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
        }}>
          <Download size={18} /> Generate & Download Invoice
        </button>
      )}
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// CONTRACT AI REVIEW
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function ContractTool({ darkMode, cardBg, text, muted, border, inputBg }: any) {
  const [contractText, setContractText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<{ risks: ContractRisk[]; summary: string; suggestions: string[] } | null>(null);
  const { progress, setProgress, tick } = useProgress();
  const fileRef = useRef<HTMLInputElement>(null);

  async function analyze() {
    const content = contractText.trim();
    if (!content && !file) return alert("Please paste contract text or upload a file.");
    setAnalyzing(true); setProgress(5);
    const stop = tick(80, 3000);
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are a legal AI analyst. Analyze the following contract text.
Return a JSON object with exactly this shape:
{
  "summary": "2-3 sentence overview of the contract",
  "risks": [{"level":"high"|"medium"|"low","clause":"clause name","suggestion":"what to do"}],
  "suggestions": ["actionable improvement 1","improvement 2","improvement 3"]
}
Contract text:
${content.substring(0, 12000)}`;
      const res = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [{ role: "user", parts: [{ text: prompt }] }]
      });
      const raw = res.text || "{}";
      const jsonStart = raw.indexOf("{");
      const jsonEnd = raw.lastIndexOf("}");
      if (jsonStart === -1 || jsonEnd === -1 || jsonEnd <= jsonStart) throw new Error("AI did not return valid JSON.");
      const jsonStr = raw.substring(jsonStart, jsonEnd + 1);
      const parsed = JSON.parse(jsonStr);
      stop(); setProgress(100);
      setTimeout(() => { setAnalyzing(false); setResult(parsed); }, 400);
    } catch (e) {
      stop(); setAnalyzing(false);
      alert("Analysis failed. Check your Gemini API key or contract content.");
      console.error(e);
    }
  }

  const riskColor = (level: string) =>
    level === "high" ? "#EF4444" : level === "medium" ? "#F59E0B" : "#10B981";

  return (
    <div style={{ background: cardBg, borderRadius: "24px", padding: "36px", border: `1px solid ${border}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "28px" }}>
        <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: "linear-gradient(135deg,#8B5CF6,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ShieldAlert size={22} color="white" />
        </div>
        <div>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontSize: "20px", fontWeight: 700, color: text, margin: 0 }}>Contract AI Review</h2>
          <p style={{ color: muted, fontSize: "13px", margin: 0 }}>Paste contract text for instant AI risk analysis and suggestions.</p>
        </div>
      </div>

      {!result && (
        <>
          <textarea
            value={contractText}
            onChange={e => setContractText(e.target.value)}
            placeholder="Paste your contract text here... or upload a .txt file below."
            rows={12}
            style={{
              width: "100%", padding: "16px", borderRadius: "14px", border: `1px solid ${border}`,
              background: inputBg, color: text, fontSize: "14px", lineHeight: 1.7,
              resize: "vertical", outline: "none", boxSizing: "border-box", fontFamily: "inherit"
            }}
          />
          <div style={{ margin: "16px 0" }}>
            <input ref={fileRef} type="file" accept=".txt,.md" style={{ display: "none" }}
              onChange={async e => {
                const f = e.target.files?.[0];
                if (f) { setFile(f); const t = await f.text(); setContractText(t); }
              }} />
            <button onClick={() => fileRef.current?.click()} style={{
              display: "flex", alignItems: "center", gap: "8px", padding: "11px 18px",
              borderRadius: "12px", border: `1px dashed ${border}`, background: "transparent",
              color: muted, cursor: "pointer", fontSize: "14px", fontWeight: 600
            }}>
              <Upload size={15} /> Upload .txt Contract
            </button>
            {file && <span style={{ fontSize: "13px", color: "#10B981", marginLeft: "12px" }}>âœ“ {file.name}</span>}
          </div>
          {analyzing && <ProgressBar progress={progress} color="#8B5CF6" label="AI is analyzing your contract..." />}
          {!analyzing && (
            <button onClick={analyze} style={{
              width: "100%", padding: "16px", borderRadius: "14px", border: "none",
              background: "linear-gradient(135deg,#8B5CF6,#EC4899)", color: "white",
              fontSize: "16px", fontWeight: 700, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
            }}>
              <Sparkles size={18} /> Analyze Contract with AI
            </button>
          )}
        </>
      )}

      {result && (
        <div>
          {/* Summary */}
          <div style={{ background: "rgba(139,92,246,0.08)", borderRadius: "14px", padding: "20px", marginBottom: "24px", border: "1px solid rgba(139,92,246,0.2)" }}>
            <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
              <Info size={18} color="#8B5CF6" style={{ flexShrink: 0, marginTop: "2px" }} />
              <div>
                <p style={{ fontWeight: 700, color: text, marginBottom: "6px", fontSize: "14px" }}>Contract Summary</p>
                <p style={{ color: muted, fontSize: "14px", lineHeight: 1.65, margin: 0 }}>{result.summary}</p>
              </div>
            </div>
          </div>

          {/* Risks */}
          <h3 style={{ fontSize: "15px", fontWeight: 700, color: text, marginBottom: "14px" }}>âš  Risk Analysis ({result.risks?.length || 0} issues found)</h3>
          {result.risks?.map((r, i) => (
            <div key={i} style={{
              borderRadius: "12px", padding: "16px", marginBottom: "12px",
              border: `1px solid ${riskColor(r.level)}33`,
              background: `${riskColor(r.level)}0D`
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <span style={{
                  padding: "3px 10px", borderRadius: "100px", fontSize: "11px", fontWeight: 700,
                  background: riskColor(r.level), color: "white", textTransform: "uppercase"
                }}>{r.level}</span>
                <span style={{ fontWeight: 700, color: text, fontSize: "14px" }}>{r.clause}</span>
              </div>
              <p style={{ color: muted, fontSize: "13px", margin: 0 }}>ðŸ’¡ {r.suggestion}</p>
            </div>
          ))}

          {/* Suggestions */}
          <h3 style={{ fontSize: "15px", fontWeight: 700, color: text, margin: "24px 0 14px" }}>âœ… Improvement Suggestions</h3>
          {result.suggestions?.map((s, i) => (
            <div key={i} style={{ display: "flex", gap: "10px", padding: "12px 0", borderBottom: `1px solid ${border}` }}>
              <span style={{ color: "#10B981", fontWeight: 700, fontSize: "16px" }}>{i + 1}.</span>
              <span style={{ color: muted, fontSize: "14px", lineHeight: 1.6 }}>{s}</span>
            </div>
          ))}

          <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
            <button onClick={() => setResult(null)} style={{
              flex: 1, padding: "14px", borderRadius: "12px", border: `1px solid ${border}`,
              background: "transparent", color: text, cursor: "pointer", fontWeight: 600, fontSize: "14px"
            }}>
              â† Analyze Another
            </button>
            <button onClick={() => {
              const blob = new Blob([
                `CONTRACT ANALYSIS REPORT\n${"=".repeat(40)}\n\nSUMMARY\n${result.summary}\n\nRISKS\n` +
                result.risks.map(r => `[${r.level.toUpperCase()}] ${r.clause}\nâ†’ ${r.suggestion}`).join("\n\n") +
                `\n\nSUGGESTIONS\n` + result.suggestions.map((s, i) => `${i + 1}. ${s}`).join("\n")
              ], { type: "text/plain" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a"); a.href = url; a.download = "contract_analysis.txt"; a.click();
            }} style={{
              flex: 1, padding: "14px", borderRadius: "12px", border: "none",
              background: "linear-gradient(135deg,#8B5CF6,#EC4899)", color: "white",
              cursor: "pointer", fontWeight: 700, fontSize: "14px",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
            }}>
              <Download size={16} /> Download Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// BRANDING TOOLS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function BrandingTool({ darkMode, cardBg, text, muted, border, inputBg }: any) {
  const [bizName, setBizName] = useState("");
  const [category, setCategory] = useState("Technology");
  const [style, setStyle] = useState("Modern & Minimal");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<BrandResult | null>(null);
  const { progress, setProgress, tick } = useProgress();

  const CATEGORIES = ["Technology", "Finance", "Healthcare", "Education", "E-commerce", "Food & Beverage", "Real Estate", "Marketing"];
  const STYLES = ["Modern & Minimal", "Bold & Energetic", "Elegant & Luxury", "Friendly & Playful", "Corporate & Professional"];

  async function generate() {
    if (!bizName.trim()) return alert("Please enter your business name.");
    setGenerating(true); setProgress(5);
    const stop = tick(85, 2500);
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are a professional brand identity designer. Create a brand identity kit.
Business: "${bizName}", Category: "${category}", Style: "${style}"
Return ONLY a JSON object with exactly this shape:
{
  "businessName": "${bizName}",
  "colors": ["#HEX1","#HEX2","#HEX3","#HEX4","#HEX5"],
  "fonts": ["PrimaryFont: use description","SecondaryFont: use description"],
  "tagline": "A catchy brand tagline"
}`;
      const res = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [{ role: "user", parts: [{ text: prompt }] }]
      });
      const raw = res.text || "{}";
      const jsonStart = raw.indexOf("{");
      const jsonEnd = raw.lastIndexOf("}");
      if (jsonStart === -1 || jsonEnd === -1 || jsonEnd <= jsonStart) throw new Error("AI did not return valid JSON.");
      const jsonStr = raw.substring(jsonStart, jsonEnd + 1);
      const parsed = JSON.parse(jsonStr);
      stop(); setProgress(100);
      setTimeout(() => { setGenerating(false); setResult(parsed); }, 400);
    } catch (e) {
      stop(); setGenerating(false);
      alert("Generation failed. Please check your Gemini API key."); console.error(e);
    }
  }

  const inputStyle = {
    width: "100%", padding: "12px 14px", borderRadius: "10px",
    background: inputBg, border: `1px solid ${border}`,
    color: text, fontSize: "14px", outline: "none", boxSizing: "border-box" as const
  };

  return (
    <div style={{ background: cardBg, borderRadius: "24px", padding: "36px", border: `1px solid ${border}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "28px" }}>
        <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: "linear-gradient(135deg,#F59E0B,#EF4444)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Palette size={22} color="white" />
        </div>
        <div>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontSize: "20px", fontWeight: 700, color: text, margin: 0 }}>Branding Tools</h2>
          <p style={{ color: muted, fontSize: "13px", margin: 0 }}>Generate a complete brand identity kit for your business.</p>
        </div>
      </div>

      {!result && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: muted, marginBottom: "6px" }}>Business Name *</label>
              <input style={inputStyle} value={bizName} onChange={e => setBizName(e.target.value)} placeholder="e.g. NovaTech Solutions" />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: muted, marginBottom: "6px" }}>Industry Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: muted, marginBottom: "6px" }}>Brand Style</label>
              <select value={style} onChange={e => setStyle(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
                {STYLES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          {generating && <ProgressBar progress={progress} color="#F59E0B" label="AI is crafting your brand identity..." />}
          {!generating && (
            <button onClick={generate} style={{
              width: "100%", padding: "16px", borderRadius: "14px", border: "none",
              background: "linear-gradient(135deg,#F59E0B,#EF4444)", color: "white",
              fontSize: "16px", fontWeight: 700, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
            }}>
              <Sparkles size={18} /> Generate Brand Identity
            </button>
          )}
        </>
      )}

      {result && (
        <div>
          {/* Tagline */}
          <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: "28px", color: text, marginBottom: "8px" }}>{result.businessName}</h2>
            <p style={{ color: muted, fontSize: "15px", fontStyle: "italic" }}>"{result.tagline}"</p>
          </div>

          {/* Color Palette */}
          <h3 style={{ fontSize: "14px", fontWeight: 700, color: muted, marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Color Palette</h3>
          <div style={{ display: "flex", gap: "10px", marginBottom: "28px", flexWrap: "wrap" }}>
            {result.colors?.map((hex, i) => (
              <div key={i} style={{ flex: 1, minWidth: "60px" }}>
                <div style={{ height: "70px", borderRadius: "12px", background: hex, marginBottom: "6px", boxShadow: `0 6px 20px ${hex}55` }} />
                <p style={{ fontSize: "11px", color: muted, textAlign: "center", fontFamily: "monospace" }}>{hex}</p>
              </div>
            ))}
          </div>

          {/* Typography */}
          <h3 style={{ fontSize: "14px", fontWeight: 700, color: muted, marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Typography Suggestions</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "28px" }}>
            {result.fonts?.map((font, i) => (
              <div key={i} style={{ padding: "16px", borderRadius: "12px", border: `1px solid ${border}`, background: inputBg }}>
                <p style={{ fontSize: "11px", color: muted, fontWeight: 600, marginBottom: "4px" }}>{i === 0 ? "Primary" : "Secondary"}</p>
                <p style={{ fontSize: "14px", color: text, margin: 0, lineHeight: 1.5 }}>{font}</p>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <button onClick={() => setResult(null)} style={{
              flex: 1, padding: "14px", borderRadius: "12px", border: `1px solid ${border}`,
              background: "transparent", color: text, cursor: "pointer", fontWeight: 600, fontSize: "14px"
            }}>
              â† Generate Another
            </button>
            <button onClick={() => {
              const report = `BRAND IDENTITY KIT\n${"=".repeat(40)}\n\nBusiness: ${result.businessName}\nTagline: "${result.tagline}"\n\nCOLOR PALETTE\n${result.colors.join("  |  ")}\n\nTYPOGRAPHY\n${result.fonts.join("\n")}`;
              const blob = new Blob([report], { type: "text/plain" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a"); a.href = url; a.download = `${result.businessName}_brand_kit.txt`; a.click();
            }} style={{
              flex: 1, padding: "14px", borderRadius: "12px", border: "none",
              background: "linear-gradient(135deg,#F59E0B,#EF4444)", color: "white",
              cursor: "pointer", fontWeight: 700, fontSize: "14px",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
            }}>
              <Download size={16} /> Download Brand Kit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// BULK PROCESSING
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function BulkTool({ darkMode, cardBg, text, muted, border }: any) {
  const [files, setFiles] = useState<File[]>([]);
  const [operation, setOperation] = useState<"metadata" | "watermark" | "compress">("metadata");
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [dragOver, setDragOver] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<{ name: string; status: "done" | "error" }[]>([]);
  const [done, setDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function onDrop(e: React.DragEvent) {
    e.preventDefault(); setDragOver(false);
    const dropped = Array.from(e.dataTransfer.files).filter(f => f.type === "application/pdf");
    setFiles(prev => [...prev, ...dropped]);
  }

  async function processAll() {
    if (files.length < 2) return alert("Please upload at least 2 PDF files.");
    setProcessing(true);
    const zip = new JSZip();
    const resultArr: { name: string; status: "done" | "error" }[] = [];

    for (const f of files) {
      try {
        const ab = await f.arrayBuffer();
        const pdfDoc = await PDFDocument.load(ab, { ignoreEncryption: true });

        if (operation === "metadata") {
          pdfDoc.setProducer("Business Automation AI");
          pdfDoc.setCreator("BusinessAutomation v1.0");
        } else if (operation === "watermark") {
          const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
          pdfDoc.getPages().forEach(page => {
            const { width, height } = page.getSize();
            const fontSize = Math.min(width, height) * 0.08;
            const textWidth = font.widthOfTextAtSize(watermarkText, fontSize);
            page.drawText(watermarkText, {
              x: (width - textWidth) / 2, y: height / 2 - fontSize / 2,
              size: fontSize, font, color: rgb(0.95, 0.2, 0.2), opacity: 0.4, rotate: degrees(45)
            });
          });
        } else if (operation === "compress") {
          // Lightweight re-save
          pdfDoc.setProducer("Compressed");
        }

        const bytes = await pdfDoc.save();
        zip.file(`processed_${f.name}`, bytes);
        resultArr.push({ name: f.name, status: "done" });
      } catch {
        resultArr.push({ name: f.name, status: "error" });
      }
    }

    const zipBytes = await zip.generateAsync({ type: "uint8array" });
    const blob = new Blob([zipBytes.buffer as ArrayBuffer], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "bulk_processed.zip"; a.click();
    setResults(resultArr); setProcessing(false); setDone(true);
  }

  return (
    <div style={{ background: cardBg, borderRadius: "24px", padding: "36px", border: `1px solid ${border}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "28px" }}>
        <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: "linear-gradient(135deg,#10B981,#06B6D4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Layers size={22} color="white" />
        </div>
        <div>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontSize: "20px", fontWeight: 700, color: text, margin: 0 }}>Enterprise Bulk Processing</h2>
          <p style={{ color: muted, fontSize: "13px", margin: 0 }}>Upload multiple PDFs and process them all at once.</p>
        </div>
      </div>

      {/* Operation selector */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        {[
          { id: "metadata", label: "Clean Metadata" },
          { id: "watermark", label: "Add Watermark" },
          { id: "compress", label: "Re-save / Compress" },
        ].map(op => (
          <button key={op.id} onClick={() => setOperation(op.id as any)} style={{
            padding: "10px 16px", borderRadius: "10px", border: `1px solid ${border}`,
            background: operation === op.id ? "linear-gradient(135deg,#10B981,#06B6D4)" : "transparent",
            color: operation === op.id ? "white" : muted, cursor: "pointer", fontSize: "13px", fontWeight: 600
          }}>{op.label}</button>
        ))}
      </div>

      {operation === "watermark" && (
        <input
          value={watermarkText} onChange={e => setWatermarkText(e.target.value)}
          placeholder="Watermark text" style={{
            width: "100%", padding: "12px 14px", borderRadius: "10px",
            background: darkMode ? "#1E293B" : "#F8FAFC", border: `1px solid ${border}`,
            color: text, fontSize: "14px", outline: "none", boxSizing: "border-box", marginBottom: "16px"
          }} />
      )}

      {/* Drop Zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
        style={{
          border: `2px dashed ${dragOver ? "#10B981" : border}`, borderRadius: "16px",
          padding: "40px 24px", textAlign: "center", cursor: "pointer",
          background: dragOver ? "rgba(16,185,129,0.05)" : "transparent",
          transition: "all 0.2s", marginBottom: "20px"
        }}>
        <input ref={fileRef} type="file" multiple accept=".pdf" style={{ display: "none" }}
          onChange={e => {
            const arr = Array.from(e.target.files || []).filter(f => f.type === "application/pdf");
            setFiles(prev => [...prev, ...arr]);
          }} />
        <Upload size={36} color={dragOver ? "#10B981" : muted} style={{ marginBottom: "12px" }} />
        <p style={{ color: text, fontWeight: 700, marginBottom: "4px" }}>Drop PDF files here</p>
        <p style={{ color: muted, fontSize: "13px" }}>or click to browse â€” only .pdf files are accepted</p>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          {files.map((f, i) => {
            const res = results.find(r => r.name === f.name);
            return (
              <div key={i} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "12px 16px", borderRadius: "12px", border: `1px solid ${border}`,
                marginBottom: "8px",
                background: res ? (res.status === "done" ? "rgba(16,185,129,0.07)" : "rgba(239,68,68,0.07)") : "transparent"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <File size={16} color={muted} />
                  <span style={{ color: text, fontSize: "14px" }}>{f.name}</span>
                  <span style={{ color: muted, fontSize: "12px" }}>({(f.size / 1024).toFixed(1)} KB)</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {res && (res.status === "done"
                    ? <CheckCircle size={16} color="#10B981" />
                    : <AlertTriangle size={16} color="#EF4444" />)}
                  {!done && <button onClick={() => setFiles(p => p.filter((_, j) => j !== i))} style={{ background: "none", border: "none", cursor: "pointer", color: "#EF4444", display: "flex" }}><X size={16} /></button>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {processing && (
        <div style={{ textAlign: "center", padding: "20px" }}>
          <Loader2 size={32} color="#10B981" style={{ animation: "spin 1s linear infinite" }} />
          <p style={{ color: muted, marginTop: "12px" }}>Processing {files.length} filesâ€¦</p>
        </div>
      )}

      {done && (
        <SuccessBanner message={`âœ… ${results.filter(r => r.status === "done").length} of ${files.length} files processed. ZIP downloaded!`}
          onReset={() => { setFiles([]); setResults([]); setDone(false); }} />
      )}

      {!processing && !done && files.length > 0 && (
        <button onClick={processAll} style={{
          width: "100%", padding: "16px", borderRadius: "14px", border: "none",
          background: "linear-gradient(135deg,#10B981,#06B6D4)", color: "white",
          fontSize: "16px", fontWeight: 700, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
        }}>
          <Zap size={18} /> Process {files.length} File{files.length > 1 ? "s" : ""} & Download ZIP
        </button>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// â”€â”€ Shared UI Components â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function ProgressBar({ progress, color, label }: { progress: number; color: string; label: string }) {
  return (
    <div style={{ marginBottom: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
        <span style={{ fontSize: "13px", fontWeight: 600, color: color }}>{label}</span>
        <span style={{ fontSize: "13px", fontWeight: 700, color }}>{progress}%</span>
      </div>
      <div style={{ height: "8px", background: "rgba(0,0,0,0.08)", borderRadius: "100px", overflow: "hidden" }}>
        <motion.div
          animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }}
          style={{ height: "100%", background: color, borderRadius: "100px" }} />
      </div>
    </div>
  );
}

function SuccessBanner({ message, onReset }: { message: string; onReset: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
      style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: "14px", padding: "20px", textAlign: "center", marginBottom: "16px" }}>
      <CheckCircle size={32} color="#10B981" style={{ marginBottom: "10px" }} />
      <p style={{ color: "#10B981", fontWeight: 700, marginBottom: "12px" }}>{message}</p>
      <button onClick={onReset} style={{ background: "#10B981", color: "white", border: "none", borderRadius: "10px", padding: "10px 20px", cursor: "pointer", fontWeight: 600, fontSize: "14px" }}>
        Start Over
      </button>
    </motion.div>
  );
}

function ErrorBanner({ onRetry }: { onRetry: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "14px", padding: "20px", textAlign: "center", marginBottom: "16px" }}>
      <AlertTriangle size={32} color="#EF4444" style={{ marginBottom: "10px" }} />
      <p style={{ color: "#EF4444", fontWeight: 700, marginBottom: "12px" }}>Something went wrong. Please try again.</p>
      <button onClick={onRetry} style={{ background: "#EF4444", color: "white", border: "none", borderRadius: "10px", padding: "10px 20px", cursor: "pointer", fontWeight: 600, fontSize: "14px" }}>
        Retry
      </button>
    </motion.div>
  );
}

