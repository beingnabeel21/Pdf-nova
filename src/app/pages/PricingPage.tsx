import { useState } from "react";
import { useOutletContext } from "react-router";
import { motion } from "motion/react";
import { Check, X, Sparkles, Zap, Star, Shield, HelpCircle } from "lucide-react";

const features = [
  { label: "PDF Merge & Split", free: true, pro: true, desc: "Basic PDF operations" },
  { label: "Compress PDF", free: true, pro: true, desc: "Reduce file sizes" },
  { label: "PDF to Word/Image", free: true, pro: true, desc: "File format conversion" },
  { label: "Rotate & Reorder Pages", free: true, pro: true, desc: "Page management" },
  { label: "File Size Limit", free: "25 MB", pro: "Unlimited", desc: "Per upload limit" },
  { label: "Monthly Conversions", free: "5/day", pro: "Unlimited", desc: "Daily processing limit" },
  { label: "Watermarks", free: "None", pro: "None", desc: "Clean output always" },
  { label: "AI PDF Summarizer", free: "1/day", pro: true, desc: "GPT-4 powered summaries" },
  { label: "ATS Resume Checker", free: false, pro: true, desc: "Resume optimization" },
  { label: "Flashcard Generator", free: false, pro: true, desc: "Study tools" },
  { label: "Question Generator", free: false, pro: true, desc: "Teacher tools" },
  { label: "Contract AI Review", free: false, pro: true, desc: "Business tools" },
  { label: "Bulk Processing", free: false, pro: true, desc: "Process up to 100 files" },
  { label: "File History", free: false, pro: "30 days", desc: "Access past files" },
  { label: "Priority Processing", free: false, pro: true, desc: "Faster queue times" },
  { label: "Ad-Free Experience", free: false, pro: true, desc: "No interruptions" },
  { label: "API Access", free: false, pro: true, desc: "Developer integration" },
  { label: "Priority Support", free: false, pro: true, desc: "24/7 support" },
];

const faqs = [
  { q: "Can I cancel my subscription anytime?", a: "Yes, absolutely. Cancel anytime from your account settings. Your Pro access continues until the end of the billing period. No penalties, no questions asked." },
  { q: "Is there a free trial for Pro?", a: "New users get a 7-day free trial of Pro features upon signup. No credit card required to start your trial." },
  { q: "What payment methods do you accept?", a: "We accept all major credit/debit cards (Visa, Mastercard, Amex), PayPal, and Apple Pay. All payments are processed securely via Stripe." },
  { q: "Do you offer student/educational discounts?", a: "Yes! Students and educators get 50% off Pro Monthly with a valid .edu email. Contact support to activate your discount." },
  { q: "Can I use PDF NOVA for commercial purposes?", a: "Free plan is for personal use only. Pro plans include a commercial use license, making it suitable for business documents, client work, and professional output." },
];

export function PricingPage() {
  const { onLoginClick, darkMode } = useOutletContext<{ onLoginClick: () => void; darkMode: boolean }>();
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const bg = darkMode ? "#0F172A" : "#F8FAFC";
  const cardBg = darkMode ? "#1E293B" : "#FFFFFF";
  const text = darkMode ? "#F1F5F9" : "#0F172A";
  const muted = darkMode ? "#94A3B8" : "#64748B";
  const border = darkMode ? "#334155" : "#E2E8F0";

  const monthlyPrice = 12;
  const yearlyMonthly = 8;
  const savings = Math.round(((monthlyPrice - yearlyMonthly) / monthlyPrice) * 100);

  const plans = [
    {
      name: "Free",
      desc: "For casual users and occasional PDF tasks",
      price: "$0",
      period: "forever",
      badge: null,
      cta: "Get Started Free",
      ctaStyle: "outline",
      color: "#64748B",
      features: ["5 conversions/day", "25MB file limit", "Basic PDF tools", "1 AI summary/day", "SSL encrypted"],
    },
    {
      name: "Pro Monthly",
      desc: "For students, teachers & professionals",
      price: `$${monthlyPrice}`,
      period: "/month",
      badge: "Most Popular",
      cta: "Start 7-Day Free Trial",
      ctaStyle: "gradient",
      color: "#4F46E5",
      features: ["Unlimited conversions", "Unlimited file size", "All AI tools unlocked", "Bulk processing (100 files)", "30-day file history", "No ads", "Priority support", "API access"],
    },
    {
      name: "Pro Yearly",
      desc: "Best value — save 33% vs monthly billing",
      price: `$${yearlyMonthly}`,
      period: "/month",
      badge: `Save ${savings}%`,
      cta: "Start 7-Day Free Trial",
      ctaStyle: "gradient-secondary",
      color: "#7C3AED",
      features: ["Everything in Pro Monthly", `Billed $${yearlyMonthly * 12}/year`, "2 months free", "Early access to new features", "Dedicated account manager"],
    },
  ];

  function renderValue(val: boolean | string | undefined) {
    if (val === true) return <Check size={16} color="#22C55E" />;
    if (val === false) return <X size={15} color="#94A3B8" />;
    return <span style={{ fontSize: "13px", fontWeight: 600, color: "#4F46E5" }}>{val}</span>;
  }

  return (
    <div style={{ background: bg, minHeight: "100vh" }}>
      {/* Hero */}
      <section style={{ padding: "80px 24px 60px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{
          position: "absolute", top: "-100px", left: "50%", transform: "translateX(-50%)",
          width: "700px", height: "500px", borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(79,70,229,0.1) 0%, transparent 70%)",
          pointerEvents: "none"
        }} />
        <div style={{ position: "relative", maxWidth: "640px", margin: "0 auto" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "16px",
            padding: "6px 14px", borderRadius: "100px",
            background: "linear-gradient(135deg, rgba(79,70,229,0.15), rgba(124,58,237,0.15))",
            border: "1px solid rgba(79,70,229,0.3)", color: "#4F46E5", fontSize: "13px", fontWeight: 600
          }}>
            <Sparkles size={13} />
            7-day free trial · No credit card
          </div>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(32px, 5vw, 52px)", color: text, marginBottom: "16px" }}>
            Simple, Transparent Pricing
          </h1>
          <p style={{ color: muted, fontSize: "17px", lineHeight: 1.7 }}>
            Start free forever. Upgrade when you need AI superpowers.
          </p>

          {/* Billing Toggle */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", marginTop: "32px" }}>
            <span style={{ fontSize: "14px", fontWeight: 500, color: billing === "monthly" ? text : muted }}>Monthly</span>
            <button
              onClick={() => setBilling(billing === "monthly" ? "yearly" : "monthly")}
              style={{
                width: "52px", height: "28px", borderRadius: "100px",
                background: billing === "yearly" ? "#4F46E5" : (darkMode ? "#334155" : "#E2E8F0"),
                border: "none", cursor: "pointer", position: "relative", transition: "background 0.3s"
              }}
            >
              <motion.div
                animate={{ x: billing === "yearly" ? 24 : 2 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                style={{
                  width: "22px", height: "22px", borderRadius: "50%",
                  background: "white", position: "absolute", top: "3px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
                }}
              />
            </button>
            <span style={{ fontSize: "14px", fontWeight: 500, color: billing === "yearly" ? text : muted }}>
              Yearly
            </span>
            {billing === "yearly" && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  padding: "3px 10px", borderRadius: "100px", fontSize: "12px", fontWeight: 700,
                  background: "linear-gradient(135deg, #22C55E, #16A34A)", color: "white"
                }}
              >
                Save 33%
              </motion.span>
            )}
          </div>
        </div>
      </section>

      {/* Plans */}
      <section style={{ padding: "0 24px 80px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px" }}>
            {plans.map(({ name, desc, price, period, badge, cta, ctaStyle, color: planColor, features: planFeatures }, idx) => {
              const isHighlighted = idx === 1;
              return (
                <motion.div
                  key={name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -4 }}
                  style={{
                    borderRadius: "20px", overflow: "hidden",
                    border: isHighlighted ? `2px solid #4F46E5` : `1px solid ${border}`,
                    background: cardBg,
                    boxShadow: isHighlighted ? "0 20px 60px rgba(79,70,229,0.2)" : "0 4px 20px rgba(0,0,0,0.04)",
                    position: "relative"
                  }}
                >
                  {badge && (
                    <div style={{
                      padding: "8px 24px", textAlign: "center", fontSize: "13px", fontWeight: 700,
                      background: isHighlighted ? "linear-gradient(135deg, #4F46E5, #7C3AED)" : `linear-gradient(135deg, #7C3AED, #A78BFA)`,
                      color: "white"
                    }}>
                      {isHighlighted ? "⭐ " : "💰 "}{badge}
                    </div>
                  )}

                  <div style={{ padding: "32px 28px" }}>
                    <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "22px", color: text, marginBottom: "8px" }}>{name}</h2>
                    <p style={{ fontSize: "14px", color: muted, marginBottom: "24px" }}>{desc}</p>

                    <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginBottom: "28px" }}>
                      <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "42px", color: text }}>
                        {billing === "yearly" && idx !== 0 ? `$${yearlyMonthly}` : price}
                      </span>
                      <span style={{ color: muted, fontSize: "15px" }}>{period}</span>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02, boxShadow: ctaStyle === "gradient" ? "0 12px 32px rgba(79,70,229,0.4)" : undefined }}
                      whileTap={{ scale: 0.98 }}
                      onClick={onLoginClick}
                      style={{
                        width: "100%", padding: "13px", borderRadius: "12px", fontSize: "15px", fontWeight: 600,
                        cursor: "pointer", marginBottom: "28px",
                        ...(ctaStyle === "gradient" ? {
                          background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
                          border: "none", color: "white", boxShadow: "0 8px 24px rgba(79,70,229,0.3)"
                        } : ctaStyle === "gradient-secondary" ? {
                          background: "linear-gradient(135deg, #7C3AED, #A78BFA)",
                          border: "none", color: "white", boxShadow: "0 8px 24px rgba(124,58,237,0.3)"
                        } : {
                          background: "transparent",
                          border: `1.5px solid ${border}`, color: text
                        })
                      }}
                    >
                      {cta}
                    </motion.button>

                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {planFeatures.map(f => (
                        <div key={f} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <Check size={15} color="#22C55E" style={{ flexShrink: 0 }} />
                          <span style={{ fontSize: "14px", color: text }}>{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section style={{ padding: "0 24px 80px" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "28px", color: text, textAlign: "center", marginBottom: "40px" }}>
            Full Feature Comparison
          </h2>
          <div style={{ borderRadius: "20px", overflow: "hidden", border: `1px solid ${border}` }}>
            {/* Table Header */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 120px", background: darkMode ? "#1E293B" : "#F8FAFC" }}>
              <div style={{ padding: "16px 24px", fontWeight: 700, fontSize: "14px", color: text }}>Feature</div>
              <div style={{ padding: "16px 16px", textAlign: "center", fontWeight: 700, fontSize: "14px", color: muted }}>Free</div>
              <div style={{ padding: "16px 16px", textAlign: "center", fontWeight: 700, fontSize: "14px", color: "#4F46E5", borderLeft: `2px solid #4F46E5` }}>Pro</div>
            </div>

            {features.map(({ label, free, pro, desc }, i) => (
              <div key={label} style={{
                display: "grid", gridTemplateColumns: "1fr 120px 120px",
                background: i % 2 === 0 ? cardBg : (darkMode ? "#162032" : "#FAFBFC"),
                borderTop: `1px solid ${border}`
              }}>
                <div style={{ padding: "14px 24px" }}>
                  <span style={{ fontSize: "14px", fontWeight: 500, color: text }}>{label}</span>
                  <span style={{ fontSize: "12px", color: muted, marginLeft: "8px" }}>{desc}</span>
                </div>
                <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {renderValue(free)}
                </div>
                <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "center", borderLeft: `2px solid rgba(79,70,229,0.2)` }}>
                  {renderValue(pro)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section style={{ padding: "0 24px 80px" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
            {[
              { icon: Star, label: "4.9/5 Rating", sub: "From 12,000+ reviews", color: "#F59E0B" },
              { icon: Shield, label: "7-Day Free Trial", sub: "No credit card required", color: "#22C55E" },
              { icon: Zap, label: "Cancel Anytime", sub: "No long-term commitment", color: "#4F46E5" },
            ].map(({ icon: Icon, label, sub, color }) => (
              <div key={label} style={{
                display: "flex", alignItems: "center", gap: "16px",
                padding: "20px 24px", borderRadius: "16px",
                background: cardBg, border: `1px solid ${border}`
              }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={20} color={color} />
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: "15px", color: text }}>{label}</p>
                  <p style={{ fontSize: "13px", color: muted }}>{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ padding: "0 24px 100px" }}>
        <div style={{ maxWidth: "680px", margin: "0 auto" }}>
          <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "28px", color: text, textAlign: "center", marginBottom: "40px" }}>
            Pricing FAQs
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {faqs.map(({ q, a }, i) => (
              <div key={i} style={{
                background: cardBg, borderRadius: "14px",
                border: `1px solid ${openFaq === i ? "#4F46E5" : border}`,
                overflow: "hidden", transition: "border-color 0.2s"
              }}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{
                    width: "100%", padding: "18px 20px", display: "flex",
                    justifyContent: "space-between", alignItems: "center",
                    background: "transparent", border: "none", cursor: "pointer", textAlign: "left"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <HelpCircle size={15} color={openFaq === i ? "#4F46E5" : muted} />
                    <span style={{ fontWeight: 600, fontSize: "14px", color: text }}>{q}</span>
                  </div>
                  <motion.div animate={{ rotate: openFaq === i ? 180 : 0 }} style={{ color: openFaq === i ? "#4F46E5" : muted, flexShrink: 0 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
                  </motion.div>
                </button>
                {openFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                  >
                    <div style={{ padding: "0 20px 18px 45px", color: muted, fontSize: "14px", lineHeight: 1.8 }}>{a}</div>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
