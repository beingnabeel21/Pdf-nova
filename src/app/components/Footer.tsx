import { Link } from "react-router";
import { FileText, Twitter, Github, Linkedin, Mail, Shield, Zap } from "lucide-react";

interface FooterProps {
  darkMode: boolean;
}

export function Footer({ darkMode }: FooterProps) {
  const bg = darkMode ? "#0F172A" : "#1E293B";
  const border = "#334155";
  const muted = "#94A3B8";
  const text = "#F1F5F9";

  const links = {
    Tools: [
      { label: "Merge PDF", to: "/tool/merge-pdf" },
      { label: "Split PDF", to: "/tool/split-pdf" },
      { label: "Compress PDF", to: "/tool/compress-pdf" },
      { label: "PDF to Word", to: "/tool/pdf-to-word" },
      { label: "AI Summarizer", to: "/tool/ai-summarizer" },
    ],
    Company: [
      { label: "About Us", to: "/" },
      { label: "Blog", to: "/" },
      { label: "Careers", to: "/" },
      { label: "Press", to: "/" },
    ],
    Legal: [
      { label: "Privacy Policy", to: "/" },
      { label: "Terms of Service", to: "/" },
      { label: "Cookie Policy", to: "/" },
      { label: "GDPR", to: "/" },
    ],
    Support: [
      { label: "Help Center", to: "/" },
      { label: "Contact Us", to: "/" },
      { label: "Status", to: "/" },
      { label: "API Docs", to: "/" },
    ],
  };

  return (
    <footer style={{ background: bg, color: text }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "64px 24px 32px" }}>
        {/* Top Section */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: "48px", marginBottom: "48px" }}
          className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <div style={{
                width: "36px", height: "36px", borderRadius: "10px",
                background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <FileText size={18} color="white" />
              </div>
              <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: text }}>
                PDF <span style={{ color: "#818CF8" }}>NOVA</span>
              </span>
            </div>
            <p style={{ color: muted, fontSize: "14px", lineHeight: "1.7", marginBottom: "20px", maxWidth: "240px" }}>
              Powerful AI-enhanced PDF tools for students, teachers, and businesses. Fast, secure, and ethical.
            </p>
            <div style={{ display: "flex", gap: "8px" }}>
              {[Twitter, Github, Linkedin, Mail].map((Icon, i) => (
                <a key={i} href="#" style={{
                  width: "36px", height: "36px", borderRadius: "8px", background: "#334155",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: muted, textDecoration: "none", transition: "all 0.2s"
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = "#4F46E5"; (e.currentTarget as HTMLAnchorElement).style.color = "white"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = "#334155"; (e.currentTarget as HTMLAnchorElement).style.color = muted; }}
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 style={{ color: text, fontWeight: 600, fontSize: "14px", marginBottom: "16px" }}>{category}</h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
                {items.map(({ label, to }) => (
                  <li key={label}>
                    <Link to={to} style={{ color: muted, textDecoration: "none", fontSize: "14px", transition: "color 0.2s" }}
                      onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = "#818CF8"; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = muted; }}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Trust Badges */}
        <div style={{ borderTop: `1px solid ${border}`, paddingTop: "32px", display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
            {[
              { icon: Shield, label: "SSL Encrypted" },
              { icon: Zap, label: "99.9% Uptime" },
              { icon: Shield, label: "GDPR Compliant" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: "6px", color: muted, fontSize: "13px" }}>
                <Icon size={14} color="#22C55E" />
                {label}
              </div>
            ))}
          </div>
          <p style={{ color: muted, fontSize: "13px" }}>
            © 2026 PDF NOVA. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
