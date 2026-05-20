import { useState } from "react";
import { useOutletContext, useNavigate } from "react-router";
import { motion } from "motion/react";
import { FileStack, ShieldAlert, BadgeCheck, FileType, Search as SearchIcon, ArrowRight, Layers } from "lucide-react";

const BUSINESS_TOOLS = [
  {
    id: "invoice-gen",
    title: "AI Invoice Extractor",
    desc: "Automatically extract data from invoices and receipts into structured formats effortlessly.",
    icon: FileType,
    color: "#06B6D4",
    bg: "#ECFEFF"
  },
  {
    id: "contract-review",
    title: "Contract AI Review",
    desc: "Analyze legal documents and contracts for potential risks, obligations, and key terms.",
    icon: ShieldAlert,
    color: "#3B82F6",
    bg: "#EFF6FF"
  },
  {
    id: "branding-tools",
    title: "Branding & Watermark",
    desc: "Apply consistent branding and security watermarks to all your corporate PDF documents.",
    icon: BadgeCheck,
    color: "#4F46E5",
    bg: "#EEF2FF"
  },
  {
    id: "bulk-processing",
    title: "Enterprise Bulk Processing",
    desc: "Process thousands of PDFs simultaneously with our high-throughput AI infrastructure.",
    icon: Layers,
    color: "#7C3AED",
    bg: "#F5F3FF"
  }
];

export function BusinessDashboard() {
  const { darkMode, user, onLoginClick } = useOutletContext<{ darkMode: boolean; user: any; onLoginClick: () => void }>();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const bg = darkMode ? "#0F172A" : "#F8FAFC";
  const cardBg = darkMode ? "#1E293B" : "#FFFFFF";
  const text = darkMode ? "#F1F5F9" : "#0F172A";
  const muted = darkMode ? "#94A3B8" : "#64748B";
  const border = darkMode ? "#334155" : "#E2E8F0";

  const handleUseTool = (toolId: string) => {
    if (!user) {
      localStorage.setItem("redirectAfterLogin", `/business-tools`);
      onLoginClick();
    } else {
      navigate(`/tool/${toolId}`);
    }
  };

  const filteredTools = BUSINESS_TOOLS.filter(tool =>
    tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ minHeight: "100vh", background: bg, padding: "80px 24px" }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        
        {/* Header Section */}
        <div style={{ textAlign: "center", marginBottom: "56px" }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "16px",
              padding: "6px 14px", borderRadius: "100px",
              background: darkMode ? "rgba(6, 182, 212, 0.15)" : "#ECFEFF", color: "#06B6D4", fontSize: "14px", fontWeight: 600
            }}>
              💼 Business & Enterprise Workspace
            </div>
            <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "clamp(32px, 5vw, 48px)", color: text, marginBottom: "16px" }}>
              Corporate Analysis Hub
            </h1>
            <p style={{ color: muted, fontSize: "18px", maxWidth: "600px", margin: "0 auto 24px" }}>
              Scale your document workflows with enterprise-grade AI analysis and bulk processing tools.
            </p>
            <button
              onClick={() => navigate("/business-automation")}
              style={{
                display: "inline-flex", alignItems: "center", gap: "8px",
                padding: "12px 24px", borderRadius: "100px", border: "none", cursor: "pointer",
                background: "linear-gradient(135deg, #06B6D4, #8B5CF6)",
                color: "white", fontWeight: 700, fontSize: "15px",
                boxShadow: "0 8px 24px rgba(6,182,212,0.35)"
              }}
            >
              🤖 Launch Business Automation AI <ArrowRight size={16} />
            </button>
          </motion.div>
        </div>

        {/* Search Bar */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "48px" }}>
          <div style={{ 
            position: "relative", width: "100%", maxWidth: "500px",
            background: cardBg, borderRadius: "16px",
            border: `1px solid ${border}`,
            boxShadow: "0 10px 30px rgba(0,0,0,0.05)"
          }}>
            <SearchIcon color={muted} size={20} style={{ position: "absolute", left: "16px", top: "18px" }} />
            <input
              type="text"
              placeholder="Search tools..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: "100%", padding: "16px 16px 16px 48px",
                background: "transparent", border: "none", outline: "none",
                fontSize: "16px", color: text, boxSizing: "border-box"
              }}
            />
          </div>
        </div>

        {/* Tools Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "24px" }}>
          {filteredTools.map((tool, i) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              whileHover={{ y: -8, boxShadow: "0 20px 40px rgba(0,0,0,0.08)" }}
              style={{
                background: cardBg, borderRadius: "24px", padding: "32px",
                border: `1px solid ${border}`, display: "flex", flexDirection: "column",
                position: "relative", overflow: "hidden"
              }}
            >
              <div style={{
                width: "56px", height: "56px", borderRadius: "16px",
                background: tool.bg, display: "flex", alignItems: "center", justifyContent: "center",
                marginBottom: "24px"
              }}>
                <tool.icon size={26} color={tool.color} />
              </div>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", fontSize: "20px", fontWeight: 700, color: text, marginBottom: "12px" }}>
                {tool.title}
              </h3>
              <p style={{ color: muted, fontSize: "14px", lineHeight: 1.6, marginBottom: "32px", flexGrow: 1 }}>
                {tool.desc}
              </p>
              
              <button
                onClick={() => handleUseTool(tool.id)}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                  width: "100%", padding: "14px", borderRadius: "12px",
                  background: darkMode ? "#334155" : "#F1F5F9",
                  color: text, fontSize: "15px", fontWeight: 600, border: "none", cursor: "pointer",
                  transition: "background 0.2s"
                }}
                onMouseEnter={e => e.currentTarget.style.background = tool.color}
                onMouseLeave={e => e.currentTarget.style.background = darkMode ? "#334155" : "#F1F5F9"}
              >
                Use Tool <ArrowRight size={16} />
              </button>
            </motion.div>
          ))}
          
          {filteredTools.length === 0 && (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "60px 20px" }}>
              <p style={{ color: muted, fontSize: "18px" }}>No tools found matching "{searchQuery}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
