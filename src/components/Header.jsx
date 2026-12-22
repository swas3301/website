import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { isSoundOn, onSoundChange, setSound } from "@/lib/sound";

const navItems = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Work", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [sound, setSoundState] = useState(isSoundOn);
  useEffect(() => onSoundChange(setSoundState), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (href) => {
    setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        background: scrolled ? "rgba(26,25,23,0.82)" : "transparent",
        backdropFilter: scrolled ? "blur(14px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "1px solid transparent",
        transition: "all 0.4s ease",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "18px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <button
          onClick={() => go("#top")}
          className="font-display"
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#f1e7d3",
            fontSize: "22px",
            fontWeight: 600,
            letterSpacing: "-0.02em",
          }}
        >
          swas<span style={{ color: "#d97757" }}>3301</span>
        </button>

        <button className="sound-toggle" onClick={() => setSound(!sound)} aria-pressed={sound} aria-label="Sound effects" title={sound ? "Mute sound effects" : "Turn on sound effects"}>
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <nav style={{ gap: "36px" }} className="hidden md:flex items-center">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => go(item.href)}
              className="link-underline"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#d8cfbd",
                fontSize: "15px",
                fontWeight: 500,
                transition: "color 0.25s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#f1e7d3")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#d8cfbd")}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => go("#contact")}
            style={{
              background: "#d97757",
              color: "#1a1917",
              border: "none",
              cursor: "pointer",
              padding: "10px 22px",
              borderRadius: "999px",
              fontSize: "14px",
              fontWeight: 600,
              transition: "all 0.25s ease",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#e8906f")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#d97757")}
          >
            Let's talk
          </button>
        </nav>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="flex flex-col md:hidden"
          aria-label="Menu"
          aria-expanded={open}
          style={{ background: "none", border: "none", cursor: "pointer", padding: "10px 0", gap: "5px" }}
        >
          <span style={{ width: "24px", height: "2px", background: "#f1e7d3", display: "block" }} />
          <span style={{ width: "24px", height: "2px", background: "#f1e7d3", display: "block" }} />
        </button>
      </div>

      {open && (
        <motion.nav
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="flex flex-col md:hidden"
          style={{ background: "rgba(26,25,23,0.97)", padding: "12px 32px 24px", gap: "4px" }}
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => go(item.href)}
              style={{ background: "none", border: "none", textAlign: "left", cursor: "pointer", color: "#d8cfbd", fontSize: "17px", fontWeight: 500, padding: "12px 0" }}
            >
              {item.label}
            </button>
          ))}
        </motion.nav>
      )}
    </motion.header>
  );
};

export default Header;
