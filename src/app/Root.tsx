import { Outlet, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { authService } from "./services/api";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { LoginModal } from "./components/LoginModal";
import { ArrowUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function Root() {
  const navigate = useNavigate();
  const [loginOpen, setLoginOpen] = useState(false);
  const [darkMode,  setDarkMode]  = useState(false);
  const [user,      setUser]      = useState(authService.getCurrentUser());
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const checkScroll = () => setShowScroll(window.scrollY > 300);
    window.addEventListener("scroll", checkScroll);
    return () => window.removeEventListener("scroll", checkScroll);
  }, []);

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    navigate("/");
  };

  return (
    <div className={darkMode ? "dark" : ""} style={{ fontFamily: "'Inter', sans-serif" }}>
      <div style={{ background: darkMode ? "#0F172A" : "#F8FAFC", minHeight: "100vh", color: darkMode ? "#F1F5F9" : "#0F172A" }}>
        <Header
          onLoginClick={() => navigate("/login")}
          onLogout={handleLogout}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode(!darkMode)}
          user={user}
        />
        <main>
          <Outlet context={{ onLoginClick: () => navigate("/login"), onLogout: handleLogout, darkMode, user }} />
        </main>
        <Footer darkMode={darkMode} />
        
        {/* Scroll to Top */}
        <AnimatePresence>
          {showScroll && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              style={{
                position: "fixed", bottom: "32px", right: "32px",
                width: "46px", height: "46px", borderRadius: "50%",
                background: "#4F46E5", color: "white", border: "none",
                cursor: "pointer", boxShadow: "0 10px 25px rgba(79,70,229,0.4)",
                display: "flex", alignItems: "center", justifyContent: "center",
                zIndex: 1000
              }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ArrowUp size={20} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Legacy modal kept for inline prompts from tool pages */}
        <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} darkMode={darkMode} />
      </div>
    </div>
  );
}
