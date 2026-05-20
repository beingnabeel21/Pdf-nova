import { useState, useEffect } from "react";
import { useOutletContext } from "react-router";
import { Link } from "react-router";
import { motion } from "motion/react";
import {
  FileText, Upload, Zap, Clock, Star, TrendingUp, BookOpen, Search,
  Sparkles, Brain, FileCheck, Users, BarChart2, Lock, ChevronRight,
  Award, ArrowUp, Download, Merge, Scissors, Type
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { dashboardService } from "../services/api";

const usageData = [
  { day: "Mon", files: 3 }, { day: "Tue", files: 7 }, { day: "Wed", files: 5 },
  { day: "Thu", files: 12 }, { day: "Fri", files: 9 }, { day: "Sat", files: 4 },
  { day: "Sun", files: 8 },
];

const recentFiles = [
  { name: "Research_Paper_2026.pdf", tool: "AI Summarizer", time: "2 mins ago", size: "4.2 MB", status: "completed", color: "#4F46E5" },
  { name: "Resume_Final_v3.pdf", tool: "ATS Checker", time: "1 hour ago", size: "1.1 MB", status: "completed", color: "#7C3AED" },
  { name: "Biology_Notes_Ch4.pdf", tool: "Flashcard Gen", time: "3 hours ago", size: "8.7 MB", status: "completed", color: "#EC4899" },
  { name: "Project_Report.pdf", tool: "Merge PDF", time: "Yesterday", size: "2.3 MB", status: "completed", color: "#06B6D4" },
];

const roleTools = {
  Student: [
    { icon: BookOpen, label: "Flashcard Generator", desc: "Auto-create study cards from PDFs", color: "#EC4899", id: "flashcard-gen" },
    { icon: Brain, label: "AI Notes Extractor", desc: "Extract and organize key notes", color: "#8B5CF6", id: "ai-summarizer" },
    { icon: Search, label: "Resume ATS Checker", desc: "Optimize your resume for jobs", color: "#06B6D4", id: "ats-checker" },
    { icon: Sparkles, label: "PDF Summarizer", desc: "Instant summaries of long papers", color: "#4F46E5", id: "ai-summarizer" },
  ],
  Teacher: [
    { icon: FileCheck, label: "Question Generator", desc: "Create exam questions from PDFs", color: "#7C3AED", id: "question-gen" },
    { icon: BarChart2, label: "Auto Grading", desc: "Grade assignments with AI", color: "#10B981", id: "auto-grading" },
    { icon: FileText, label: "PDF Annotation", desc: "Add notes and comments to PDFs", color: "#F59E0B", id: "pdf-annotation" },
    { icon: Users, label: "Lesson Planner", desc: "Generate lesson plans from content", color: "#EF4444", id: "lesson-planner" },
  ],
  Business: [
    { icon: FileText, label: "Invoice Generator", desc: "Create professional PDF invoices", color: "#4F46E5", id: "invoice-gen" },
    { icon: Award, label: "Branding Tools", desc: "Add logos and brand elements", color: "#7C3AED", id: "branding-tools" },
    { icon: Lock, label: "Contract AI Review", desc: "AI-powered contract analysis", color: "#06B6D4", id: "contract-review" },
    { icon: FileCheck, label: "Bulk Processing", desc: "Process 100 files at once", color: "#10B981", id: "bulk-processing" },
  ],
};

const quickTools = [
  { icon: Merge, label: "Merge", id: "merge-pdf", color: "#4F46E5" },
  { icon: Scissors, label: "Split", id: "split-pdf", color: "#7C3AED" },
  { icon: Lock, label: "Compress", id: "compress-pdf", color: "#06B6D4" },
  { icon: Type, label: "To Word", id: "pdf-to-word", color: "#F59E0B" },
  { icon: Sparkles, label: "Summarize", id: "ai-summarizer", color: "#8B5CF6" },
];

export function DashboardPage() {
  const { onLoginClick, darkMode, user } = useOutletContext<{ onLoginClick: () => void; darkMode: boolean; user: any }>();
  const [role, setRole] = useState<"Student" | "Teacher" | "Business">("Student");
  const [statsData, setStatsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role) {
      const formattedRole = user.role.charAt(0).toUpperCase() + user.role.slice(1);
      if (["Student", "Teacher", "Business"].includes(formattedRole)) {
        setRole(formattedRole as any);
      }
    }
  }, [user]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await dashboardService.getStats();
        setStatsData(res.data);
      } catch (err) {
        console.error("Failed to fetch dashboard stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const bg = darkMode ? "#0F172A" : "#F8FAFC";
  const cardBg = darkMode ? "#1E293B" : "#FFFFFF";
  const text = darkMode ? "#F1F5F9" : "#0F172A";
  const muted = darkMode ? "#94A3B8" : "#64748B";
  const border = darkMode ? "#334155" : "#E2E8F0";

  const defaultStats = [
    { label: "Files Processed", value: "0", change: "+0", icon: FileText, color: "#4F46E5" },
    { label: "AI Summaries", value: "0", change: "+0", icon: Sparkles, color: "#7C3AED" },
    { label: "Storage Used", value: "0 MB", change: "of 10 GB", icon: Upload, color: "#06B6D4" },
    { label: "Subscription", value: "Free", change: "Upgrade", icon: Clock, color: "#10B981" },
  ];

  const stats = statsData ? [
    { label: "Files Processed", value: statsData.total_documents.toString(), change: "+12", icon: FileText, color: "#4F46E5" },
    { label: "AI Summaries", value: statsData.analyzed_documents.toString(), change: "+5", icon: Sparkles, color: "#7C3AED" },
    { label: "Storage Used", value: `${statsData.storage_used_mb} MB`, change: "of 10 GB", icon: Upload, color: "#06B6D4" },
    { label: "Subscription", value: statsData.subscription_tier, change: "Active", icon: Clock, color: "#10B981" },
  ] : defaultStats;

  return (
    <div style={{ background: bg, minHeight: "100vh", padding: "32px 24px" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>

        {/* Top Banner */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "16px", marginBottom: "32px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "6px" }}>
              <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "26px", color: text }}>
                Welcome back, {user?.name || (user?.email ? user.email.split('@')[0] : "User")} 👋
              </h1>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: "5px",
                padding: "4px 12px", borderRadius: "100px", fontSize: "12px", fontWeight: 700,
                background: statsData?.subscription_tier === 'pro' ? "linear-gradient(135deg, #4F46E5, #7C3AED)" : "linear-gradient(135deg, #10B981, #059669)", color: "white"
              }}>
                {statsData?.subscription_tier === 'pro' ? <Star size={11} /> : null}
                {statsData?.subscription_tier === 'pro' ? "Pro Plan" : "Free Plan"}
              </div>
            </div>
            <p style={{ color: muted, fontSize: "14px" }}>
              You've processed {statsData?.total_documents || 0} files this month
            </p>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              style={{
                padding: "10px 20px", borderRadius: "10px",
                border: `1.5px solid #4F46E5`, background: "transparent",
                color: "#4F46E5", fontSize: "14px", fontWeight: 600, cursor: "pointer"
              }}
            >
              Manage Plan
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: "0 8px 24px rgba(79,70,229,0.3)" }}
              whileTap={{ scale: 0.98 }}
              onClick={onLoginClick}
              style={{
                display: "flex", alignItems: "center", gap: "6px",
                padding: "10px 20px", borderRadius: "10px", border: "none",
                background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                color: "white", fontSize: "14px", fontWeight: 600, cursor: "pointer"
              }}
            >
              <Upload size={15} />
              Upload PDF
            </motion.button>
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "24px" }}>
          {stats.map(({ label, value, change, icon: Icon, color }, idx) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              style={{
                background: cardBg, borderRadius: "16px", padding: "24px",
                border: `1px solid ${border}`, position: "relative", overflow: "hidden"
              }}
            >
              <div style={{
                position: "absolute", top: "-20px", right: "-20px",
                width: "80px", height: "80px", borderRadius: "50%", background: `${color}12`
              }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: "relative" }}>
                <div>
                  <p style={{ fontSize: "13px", color: muted, marginBottom: "8px" }}>{label}</p>
                  <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "28px", color: text }}>{value}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "4px" }}>
                    <ArrowUp size={11} color="#22C55E" />
                    <span style={{ fontSize: "12px", color: muted }}>{change}</span>
                  </div>
                </div>
                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={20} color={color} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "24px", marginBottom: "24px" }}
          className="grid-cols-1 lg:grid-cols-dashboard">

          {/* Usage Chart */}
          <div style={{ background: cardBg, borderRadius: "16px", padding: "24px", border: `1px solid ${border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: "16px", color: text, marginBottom: "2px" }}>Weekly Usage</h2>
                <p style={{ fontSize: "13px", color: muted }}>Files processed this week</p>
              </div>
              <div style={{ padding: "6px 12px", borderRadius: "8px", background: darkMode ? "#334155" : "#F1F5F9", fontSize: "13px", color: muted }}>
                This Week
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={usageData}>
                <defs>
                  <linearGradient id="colorFiles" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fill: muted, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: cardBg, border: `1px solid ${border}`, borderRadius: "10px", color: text }}
                  itemStyle={{ color: "#4F46E5" }}
                />
                <Area type="monotone" dataKey="files" stroke="#4F46E5" strokeWidth={2.5} fill="url(#colorFiles)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Tools */}
          <div style={{ background: cardBg, borderRadius: "16px", padding: "24px", border: `1px solid ${border}` }}>
            <h2 style={{ fontWeight: 700, fontSize: "16px", color: text, marginBottom: "16px" }}>Quick Tools</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px" }}>
              {quickTools.map(({ icon: Icon, label, id, color }) => (
                <Link key={id} to={`/tool/${id}`} style={{ textDecoration: "none" }}>
                  <motion.div
                    whileHover={{ scale: 1.04, boxShadow: `0 8px 24px ${color}22` }}
                    whileTap={{ scale: 0.97 }}
                    style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
                      padding: "16px 8px", borderRadius: "12px", cursor: "pointer",
                      background: darkMode ? "#0F172A" : "#F8FAFC",
                      border: `1px solid ${border}`, textAlign: "center"
                    }}
                  >
                    <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon size={17} color={color} />
                    </div>
                    <span style={{ fontSize: "12px", fontWeight: 600, color: text }}>{label}</span>
                  </motion.div>
                </Link>
              ))}
            </div>
            {/* Upload Zone Mini */}
            <div
              onClick={onLoginClick}
              style={{
                border: `2px dashed ${border}`, borderRadius: "12px", padding: "20px",
                textAlign: "center", cursor: "pointer", transition: "all 0.2s"
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "#4F46E5"; (e.currentTarget as HTMLDivElement).style.background = "rgba(79,70,229,0.04)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = border; (e.currentTarget as HTMLDivElement).style.background = "transparent"; }}
            >
              <Upload size={20} color="#4F46E5" style={{ margin: "0 auto 8px" }} />
              <p style={{ fontSize: "13px", fontWeight: 600, color: text }}>Drop PDF here</p>
              <p style={{ fontSize: "12px", color: muted }}>or click to browse</p>
            </div>
          </div>
        </div>

        {/* Recent Files */}
        <div style={{ background: cardBg, borderRadius: "16px", padding: "24px", border: `1px solid ${border}`, marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <div>
              <h2 style={{ fontWeight: 700, fontSize: "16px", color: text, marginBottom: "2px" }}>Recent Files</h2>
              <p style={{ fontSize: "13px", color: muted }}>Your last 30 days of activity</p>
            </div>
            <button style={{ fontSize: "13px", color: "#4F46E5", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>View All →</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
            {recentFiles.map(({ name, tool, time, size, color }, i) => (
              <div key={name} style={{
                display: "flex", alignItems: "center", gap: "14px",
                padding: "14px 0",
                borderBottom: i < recentFiles.length - 1 ? `1px solid ${border}` : "none"
              }}>
                <div style={{ width: "42px", height: "42px", borderRadius: "10px", background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <FileText size={18} color={color} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: "14px", color: text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</p>
                  <p style={{ fontSize: "12px", color: muted }}>{tool} · {size}</p>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <p style={{ fontSize: "12px", color: muted }}>{time}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "2px" }}>
                    <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#22C55E" }} />
                    <span style={{ fontSize: "11px", color: "#22C55E" }}>Done</span>
                  </div>
                </div>
                <button style={{ padding: "6px 12px", borderRadius: "8px", border: `1px solid ${border}`, background: "transparent", color: muted, fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}>
                  <Download size={12} /> Download
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Role-Based Tools */}
        <div style={{ background: cardBg, borderRadius: "16px", padding: "24px", border: `1px solid ${border}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
            <div>
              <h2 style={{ fontWeight: 700, fontSize: "16px", color: text, marginBottom: "4px" }}>AI Tools for Your Role</h2>
              <p style={{ fontSize: "13px", color: muted }}>Personalized recommendations based on your profile</p>
            </div>
            {/* Role Tabs */}
            <div style={{ display: "flex", gap: "6px", background: darkMode ? "#0F172A" : "#F1F5F9", padding: "4px", borderRadius: "12px" }}>
              {(["Student", "Teacher", "Business"] as const).map(r => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  style={{
                    padding: "8px 16px", borderRadius: "9px", border: "none", fontSize: "13px", fontWeight: 600,
                    cursor: "pointer", transition: "all 0.2s",
                    background: role === r ? (darkMode ? "#1E293B" : "#FFFFFF") : "transparent",
                    color: role === r ? "#4F46E5" : muted,
                    boxShadow: role === r ? "0 2px 8px rgba(0,0,0,0.08)" : "none"
                  }}
                >
                  {r === "Student" ? "🎓" : r === "Teacher" ? "📚" : "💼"} {r}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "14px" }}>
            {roleTools[role].map(({ icon: Icon, label, desc, color, id }) => (
              <Link key={label} to={`/tool/${id}`} style={{ textDecoration: "none" }}>
                <motion.div
                  whileHover={{ y: -4, boxShadow: "0 12px 40px rgba(0,0,0,0.1)" }}
                  transition={{ type: "spring", stiffness: 300 }}
                  style={{
                    padding: "20px", borderRadius: "14px",
                    border: `1px solid ${border}`,
                    background: darkMode ? "#0F172A" : "#F8FAFC",
                    cursor: "pointer"
                  }}
                >
                  <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "12px" }}>
                    <Icon size={20} color={color} />
                  </div>
                  <p style={{ fontWeight: 700, fontSize: "14px", color: text, marginBottom: "4px" }}>{label}</p>
                  <p style={{ fontSize: "13px", color: muted, lineHeight: 1.5 }}>{desc}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "12px", color, fontSize: "12px", fontWeight: 600 }}>
                    Open Tool <ChevronRight size={12} />
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>

        {/* AI Recommendations */}
        <div style={{ marginTop: "24px", borderRadius: "16px", padding: "24px", background: "linear-gradient(135deg, rgba(79,70,229,0.1), rgba(124,58,237,0.1))", border: "1px solid rgba(79,70,229,0.2)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
            <Sparkles size={18} color="#4F46E5" />
            <h2 style={{ fontWeight: 700, fontSize: "16px", color: text }}>AI Recommendations</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px" }}>
            {[
              { title: "Summarize your research paper", desc: "You uploaded 3 academic papers last week. Let AI create summaries for all of them.", action: "Summarize Now", icon: Brain, color: "#4F46E5" },
              { title: "Update your resume ATS score", desc: "Your resume was uploaded 2 months ago. Get a fresh ATS analysis for 2026 job listings.", action: "Check ATS Score", icon: TrendingUp, color: "#7C3AED" },
              { title: "Create flashcards for Chapter 5", desc: "You have Biology_Ch5.pdf in history. Convert it to study flashcards instantly.", action: "Generate Cards", icon: BookOpen, color: "#EC4899" },
            ].map(({ title, desc, action, icon: Icon, color }) => (
              <div key={title} style={{
                background: cardBg, borderRadius: "14px", padding: "18px",
                border: `1px solid ${border}`
              }}>
                <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
                  <Icon size={16} color={color} style={{ flexShrink: 0, marginTop: "2px" }} />
                  <p style={{ fontWeight: 600, fontSize: "13px", color: text }}>{title}</p>
                </div>
                <p style={{ fontSize: "12px", color: muted, marginBottom: "14px", lineHeight: 1.6 }}>{desc}</p>
                <button onClick={onLoginClick} style={{
                  padding: "8px 14px", borderRadius: "8px", border: "none",
                  background: `${color}18`, color, fontSize: "12px", fontWeight: 700, cursor: "pointer"
                }}>
                  {action} →
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
