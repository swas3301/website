import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Music, X, Minus, Maximize2, GripVertical } from "lucide-react";

// Today's Top Hits (trending: The Weeknd, etc.). Swap for your own playlist/track.
const PLAYLIST_SRC =
  "https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M?utm_source=generator&theme=0";

const SpotifyPlayer = () => {
  const [open, setOpen] = useState(false);
  const [mini, setMini] = useState(false);
  const constraintsRef = useRef(null);

  return (
    <div ref={constraintsRef} style={{ position: "fixed", inset: 0, zIndex: 60, pointerEvents: "none" }}>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="panel"
            drag
            dragConstraints={constraintsRef}
            dragMomentum={false}
            dragElastic={0.06}
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: "absolute",
              bottom: "20px",
              left: "20px",
              pointerEvents: "auto",
              width: "min(360px, calc(100vw - 40px))",
              background: "#121212",
              borderRadius: "18px",
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.12)",
              boxShadow: "0 24px 70px rgba(0,0,0,0.6)",
            }}
          >
            {/* Drag handle / header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 12px 10px 10px",
                background: "#1a1917",
                cursor: "grab",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <GripVertical size={16} color="#6f6b60" />
                <Music size={14} color="#d97757" />
                <span className="kicker" style={{ fontSize: "10px" }}>Trending now</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <button
                  onClick={() => setMini((m) => !m)}
                  aria-label={mini ? "Expand player" : "Minimize player"}
                  title={mini ? "Expand" : "Minimize"}
                  style={{ background: "none", border: "none", cursor: "pointer", display: "flex", color: "#8f8b7f", padding: "4px" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#edebe3")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#8f8b7f")}
                >
                  {mini ? <Maximize2 size={15} /> : <Minus size={16} />}
                </button>
                <button
                  onClick={() => { setOpen(false); setMini(false); }}
                  aria-label="Close player"
                  title="Close"
                  style={{ background: "none", border: "none", cursor: "pointer", display: "flex", color: "#8f8b7f", padding: "4px" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#edebe3")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#8f8b7f")}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* iframe stays mounted so playback never resets; height collapses for mini */}
            <motion.div
              animate={{ height: mini ? 80 : 380 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              style={{ overflow: "hidden" }}
            >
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
          </motion.div>
        ) : (
          <motion.button
            key="fab"
            drag
            dragConstraints={constraintsRef}
            dragMomentum={false}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => setOpen(true)}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            aria-label="Open music player"
            style={{
              position: "absolute",
              bottom: "20px",
              left: "20px",
              pointerEvents: "auto",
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
