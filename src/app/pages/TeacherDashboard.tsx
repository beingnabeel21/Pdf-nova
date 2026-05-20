import { useState } from "react";
import { useOutletContext, useNavigate } from "react-router";
import { motion } from "motion/react";
import { Sparkles, FileText, Layout, PenTool, ClipboardCheck, ArrowRight, Search as SearchIcon } from "lucide-react";

const TEACHER_TOOLS = [
  {
    id: "question-gen",
    title: "Question Generator",
    desc: "Generate quizzes and exam questions directly from your textbooks or lecture notes.",
    icon: Sparkles,
    color: "#7C3AED",
    bg: "#F5F3FF"
  },
  {
    id: "auto-grading",
    title: "Auto Grading AI",
    desc: "Speed up your feedback loop with AI-assisted grading and constructive feedback for student work.",
    icon: ClipboardCheck,
    color: "#10B981",
    bg: "#ECFDF5"
  },
  {
    id: "pdf-annotation",
    title: "PDF Annotation Pro",
    desc: "Review and annotate student submissions with ease using advanced digital ink and comment tools.",
    icon: PenTool,
    color: "#F59E0B",
    bg: "#FFFBEB"
  },
  {
    id: "lesson-planner",
    title: "AI Lesson Planner",
    desc: "Create comprehensive lesson plans and curriculum outlines based on your subject matter.",
    icon: Layout,
    color: "#3B82F6",
    bg: "#EFF6FF"
  }
];

export function TeacherDashboard() {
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
      localStorage.setItem("redirectAfterLogin", `/teacher-tools`);
      onLoginClick();
    } else {
      navigate(`/tool/${toolId}`);
    }
  };

  const filteredTools = TEACHER_TOOLS.filter(tool =>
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
              background: darkMode ? "rgba(124, 58, 237, 0.15)" : "#F5F3FF", color: "#7C3AED", fontSize: "14px", fontWeight: 600
            }}>
              📚 Teacher / Educator Workspace
            </div>
            <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "clamp(32px, 5vw, 48px)", color: text, marginBottom: "16px" }}>
              Teacher Resources Hub
            </h1>
            <p style={{ color: muted, fontSize: "18px", maxWidth: "600px", margin: "0 auto" }}>
              Streamline your teaching workflow with AI-powered grading, planning, and content generation.
            </p>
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
