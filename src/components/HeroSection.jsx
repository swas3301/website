import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ArrowDown, Github, Sparkles } from "lucide-react";
import { profileData } from "@/data/mock";

const RotatingRole = ({ roles }) => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % roles.length), 2400);
    return () => clearInterval(t);
  }, [roles.length]);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <motion.span
        key={i}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="accent-gradient"
        style={{ fontWeight: 600 }}
      >
        {roles[i]}
      </motion.span>
    </span>
  );
};

const badges = [
  { label: "Rust", top: "4%", left: "-6%", rot: "-8deg", delay: "0s" },
  { label: "Solidity", top: "26%", right: "-10%", rot: "6deg", delay: "0.8s" },
  { label: "Web3", bottom: "20%", left: "-10%", rot: "5deg", delay: "1.6s" },
  { label: "Python", bottom: "2%", right: "-4%", rot: "-6deg", delay: "2.2s" },
];

const HeroSection = () => {
  const fade = (d = 0) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: d, ease: [0.16, 1, 0.3, 1] },
  });

  return (
    <section id="top" style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", padding: "120px 32px 80px", overflow: "hidden" }}>
      {/* animated aurora background */}
      <div className="aurora aurora-1" style={{ top: "6%", right: "4%" }} />
      <div className="aurora aurora-2" style={{ bottom: "2%", left: "8%" }} />
      <div className="aurora aurora-3" style={{ top: "40%", left: "42%" }} />
      <div className="grid-overlay" />

      <div className="hero-grid" style={{ maxWidth: "1200px", margin: "0 auto", width: "100%", display: "grid", gridTemplateColumns: "1fr", gap: "64px", position: "relative", zIndex: 2 }}>
        {/* Left content */}
        <div style={{ maxWidth: "720px" }}>
          <motion.div {...fade(0)} style={{ display: "inline-flex", alignItems: "center", gap: "10px", marginBottom: "28px", padding: "7px 14px 7px 12px", borderRadius: "999px", background: "rgba(217,119,87,0.08)", border: "1px solid rgba(217,119,87,0.2)" }}>
            <span style={{ position: "relative", width: "8px", height: "8px", borderRadius: "50%", background: "#5bbf7b" }} className="pulse-ring" />
            <span className="kicker" style={{ fontSize: "11px" }}>Available for work</span>
          </motion.div>

          <motion.h1 {...fade(0.08)} className="font-display" style={{ fontSize: "clamp(44px, 7vw, 88px)", lineHeight: 1.0, fontWeight: 700, color: "#f4f2ea", margin: 0 }}>
            Building secure,
            <br />
            thoughtful <span className="accent-gradient">systems</span>.
          </motion.h1>

          <motion.p {...fade(0.16)} style={{ marginTop: "28px", fontSize: "clamp(18px, 2.2vw, 22px)", lineHeight: 1.6, color: "#b2aea2", maxWidth: "560px" }}>
            I'm <span style={{ color: "#edebe3", fontWeight: 600 }}>swas3301</span> — a{" "}
            <RotatingRole roles={profileData.roles} /> crafting crypto-integrated products, from e-commerce
            platforms to full-scale Web3 applications.
          </motion.p>

          <motion.div {...fade(0.24)} style={{ marginTop: "40px", display: "flex", flexWrap: "wrap", gap: "16px" }}>
            <button
              onClick={() => document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" })}
              style={{ display: "inline-flex", alignItems: "center", gap: "10px", background: "#d97757", color: "#1a1917", border: "none", cursor: "pointer", padding: "16px 28px", borderRadius: "999px", fontSize: "16px", fontWeight: 600, transition: "all 0.25s ease" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#e8906f"; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "#d97757"; e.currentTarget.style.transform = "translateY(0)"; }}
            >
              View my work <ArrowRight size={18} />
            </button>
            <a
              href={profileData.github}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: "10px", textDecoration: "none", background: "transparent", color: "#edebe3", border: "1px solid rgba(255,255,255,0.16)", cursor: "pointer", padding: "16px 28px", borderRadius: "999px", fontSize: "16px", fontWeight: 500, transition: "all 0.25s ease" }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "rgba(217,119,87,0.5)")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.16)")}
            >
              <Github size={18} /> GitHub
            </a>
          </motion.div>

          <motion.div {...fade(0.32)} style={{ marginTop: "60px", display: "flex", gap: "48px", flexWrap: "wrap" }}>
            {[{ k: "6+", v: "Shipped projects" }, { k: "11", v: "Languages" }, { k: "Web3", v: "Focus area" }].map((s) => (
              <div key={s.v}>
                <div className="font-display" style={{ fontSize: "34px", fontWeight: 700, color: "#edebe3" }}>{s.k}</div>
                <div style={{ fontSize: "13px", color: "#8f8b7f", marginTop: "2px" }}>{s.v}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right visual — GitHub card + floating badges */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="hero-visual"
          style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center" }}
        >
          <div className="float-soft" style={{ position: "relative", width: "320px", maxWidth: "88vw" }}>
            {/* main card */}
            <div style={{ position: "relative", padding: "32px", borderRadius: "28px", background: "linear-gradient(160deg, #262320, #1d1b18)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)", zIndex: 2 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "22px" }}>
                <span className="font-mono" style={{ fontSize: "12px", color: "#8f8b7f" }}>@swas3301</span>
                <Github size={20} color="#d97757" />
              </div>

              <div style={{ position: "relative", width: "fit-content", margin: "0 auto 22px" }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgba(217,119,87,0.3)", filter: "blur(26px)", transform: "scale(1.2)" }} />
                <img src={profileData.image} alt="swas3301" style={{ position: "relative", width: "116px", height: "116px", borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(217,119,87,0.45)" }} />
              </div>

              <div className="font-display" style={{ textAlign: "center", fontSize: "26px", fontWeight: 700, color: "#f4f2ea" }}>{profileData.name}</div>
              <div style={{ textAlign: "center", fontSize: "13px", color: "#8f8b7f", marginTop: "4px" }}>Security Research · Web3</div>

              <div style={{ display: "flex", justifyContent: "center", gap: "28px", margin: "22px 0", paddingTop: "20px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
                {[{ k: "8", v: "Repos" }, { k: "11", v: "Langs" }, { k: "3", v: "Followers" }].map((s) => (
                  <div key={s.v} style={{ textAlign: "center" }}>
                    <div className="font-display" style={{ fontSize: "20px", fontWeight: 700, color: "#d97757" }}>{s.k}</div>
                    <div className="font-mono" style={{ fontSize: "10px", color: "#8f8b7f", marginTop: "2px" }}>{s.v}</div>
                  </div>
                ))}
              </div>

              <a
                href={profileData.github}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", textDecoration: "none", background: "rgba(217,119,87,0.12)", color: "#e8906f", border: "1px solid rgba(217,119,87,0.3)", borderRadius: "12px", padding: "12px", fontSize: "14px", fontWeight: 600, transition: "all 0.25s ease" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(217,119,87,0.2)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(217,119,87,0.12)")}
              >
                <Github size={16} /> View GitHub profile
              </a>
            </div>

            {/* floating tech badges */}
            {badges.map((b) => (
              <div
                key={b.label}
                className="badge-float font-mono"
                style={{
                  position: "absolute",
                  top: b.top, bottom: b.bottom, left: b.left, right: b.right,
                  "--rot": b.rot,
                  animationDelay: b.delay,
                  background: "rgba(32,30,27,0.9)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(217,119,87,0.25)",
                  borderRadius: "10px",
                  padding: "8px 14px",
                  fontSize: "13px",
                  color: "#e8dfd3",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
                  zIndex: 3,
                  transform: `rotate(${b.rot})`,
                }}
              >
                {b.label}
              </div>
            ))}

            {/* sparkle accent */}
            <div className="badge-float" style={{ position: "absolute", top: "-8%", right: "16%", animationDelay: "1.1s", zIndex: 3 }}>
              <Sparkles size={22} color="#e8a06f" />
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} style={{ position: "absolute", bottom: "32px", left: "50%", transform: "translateX(-50%)", zIndex: 2 }}>
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity }}>
          <ArrowDown size={22} color="#6f6b60" />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default HeroSection;
