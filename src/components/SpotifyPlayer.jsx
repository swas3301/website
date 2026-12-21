import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Music, X } from "lucide-react";

// Swap this playlist/track ID for your own Spotify playlist.
const PLAYLIST_SRC =
  "https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator&theme=0";

const SpotifyPlayer = () => {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: "fixed", bottom: "20px", left: "20px", zIndex: 60 }}>
      <AnimatePresence mode="wait">
        {open ? (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: "min(360px, calc(100vw - 40px))",
              background: "#121212",
              borderRadius: "18px",
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 24px 70px rgba(0,0,0,0.55)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "#1a1917" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                <Music size={15} color="#d97757" />
                <span className="kicker" style={{ fontSize: "10px" }}>Soundtrack</span>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close player"
                style={{ background: "none", border: "none", cursor: "pointer", display: "flex", color: "#8f8b7f" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#edebe3")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#8f8b7f")}
              >
                <X size={18} />
              </button>
            </div>
            <iframe
              title="Spotify player"
              src={PLAYLIST_SRC}
              width="100%"
              height="380"
              frameBorder="0"
              allowFullScreen
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              style={{ display: "block" }}
            />
          </motion.div>
        ) : (
          <motion.button
            key="fab"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => setOpen(true)}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            aria-label="Open music player"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "9px",
              background: "#d97757",
              color: "#1a1917",
              border: "none",
              cursor: "pointer",
              padding: "13px 20px",
              borderRadius: "999px",
              fontSize: "14px",
              fontWeight: 600,
              boxShadow: "0 12px 34px rgba(217,119,87,0.4)",
            }}
          >
            <motion.span animate={{ rotate: [0, 12, -8, 0] }} transition={{ duration: 2, repeat: Infinity }} style={{ display: "flex" }}>
              <Music size={17} />
            </motion.span>
            Music
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SpotifyPlayer;
