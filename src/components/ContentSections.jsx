import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { profileData, skillsData, projectsData, marqueeWords } from "@/data/mock";

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
};

const SectionHead = ({ index, kicker, title }) => (
  <motion.div {...fadeUp} style={{ marginBottom: "56px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "18px" }}>
      <span className="kicker">{index}</span>
      <span style={{ width: "40px", height: "1px", background: "rgba(217,119,87,0.5)" }} />
      <span className="kicker" style={{ color: "#8f8b7f" }}>{kicker}</span>
    </div>
    <h2 className="font-display" style={{ fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 600, color: "#f4f2ea", margin: 0, lineHeight: 1.05 }}>
      {title}
    </h2>
  </motion.div>
);

const wrap = { maxWidth: "1200px", margin: "0 auto", padding: "0 32px" };

/* ───────────────── About ───────────────── */
export const AboutSection = () => (
  <section id="about" style={{ padding: "120px 0", position: "relative" }}>
    <div style={wrap}>
      <SectionHead index="01" kicker="About" title="A bit about me" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "56px" }} className="about-grid">
        <motion.div {...fadeUp}>
          {profileData.bio.map((p, i) => (
            <p key={i} style={{ fontSize: "clamp(17px, 1.8vw, 20px)", lineHeight: 1.75, color: "#c4c0b4", marginBottom: "22px", maxWidth: "640px" }}>
              {p}
            </p>
          ))}
          <p style={{ fontSize: "15px", lineHeight: 1.7, color: "#8f8b7f", marginTop: "28px", fontStyle: "italic" }}>
            “{profileData.funFact}.”
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "32px" }}>
            {profileData.topics.map((t) => (
              <span key={t} className="font-mono" style={{ fontSize: "13px", color: "#d97757", border: "1px solid rgba(217,119,87,0.3)", borderRadius: "999px", padding: "8px 16px" }}>
                {t}
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px", padding: "28px", background: "#201e1b", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "20px" }}>
            <div style={{ position: "relative", flexShrink: 0 }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgba(217,119,87,0.25)", filter: "blur(22px)", transform: "scale(1.2)" }} />
              <img src={profileData.image} alt="swas3301" style={{ position: "relative", width: "88px", height: "88px", borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(217,119,87,0.4)" }} />
            </div>
            <div>
              <div className="font-display" style={{ fontSize: "24px", fontWeight: 600, color: "#f4f2ea" }}>{profileData.name}</div>
              <div style={{ fontSize: "14px", color: "#8f8b7f", marginTop: "4px" }}>{profileData.tagline}</div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginTop: "18px" }}>
            {[
              { k: "Focus", v: "Web3 · Backend" },
              { k: "Specialty", v: "Cryptography" },
              { k: "Approach", v: "Performance-first" },
              { k: "Status", v: "Open to collab" },
            ].map((c) => (
              <div key={c.k} style={{ padding: "18px 20px", background: "#201e1b", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "16px" }}>
                <div className="kicker" style={{ color: "#8f8b7f", fontSize: "11px" }}>{c.k}</div>
                <div style={{ fontSize: "15px", color: "#e3dfd3", marginTop: "8px", fontWeight: 500 }}>{c.v}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

/* ───────────────── Skills ───────────────── */
export const SkillsSection = () => (
  <section id="skills" style={{ padding: "120px 0", background: "#1f1d1a", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
    <div style={wrap}>
      <SectionHead index="02" kicker="Toolkit" title="Technologies I work with" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
        {skillsData.categories.map((cat, i) => (
          <motion.div
            key={cat.name}
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: i * 0.06 }}
            className="card-lift"
            style={{ padding: "26px", background: "#211f1c", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "18px" }}
          >
            <div className="font-mono" style={{ fontSize: "12px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#d97757", marginBottom: "18px" }}>
              {cat.name}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "9px" }}>
              {cat.items.map((s) => (
                <span key={s} style={{ fontSize: "14px", color: "#c4c0b4", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "8px", padding: "6px 12px" }}>
                  {s}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>

    {/* marquee */}
    <div style={{ marginTop: "72px", overflow: "hidden", maskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)" }}>
      <div className="marquee-track">
        {[...marqueeWords, ...marqueeWords].map((w, i) => (
          <span key={i} className="font-display" style={{ fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 500, color: "#2e2b27", fontStyle: "italic", padding: "0 28px" }}>
            {w}
          </span>
        ))}
      </div>
    </div>
  </section>
);

/* ───────────────── Projects ───────────────── */
const statusColor = (s) =>
  s === "Active" ? "#5bbf7b" : s === "In Development" ? "#d9a757" : "#8f8b7f";

export const ProjectsSection = () => (
  <section id="projects" style={{ padding: "120px 0" }}>
    <div style={wrap}>
      <SectionHead index="03" kicker="Selected work" title="Things I've built" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "22px" }}>
        {projectsData.map((p, i) => (
          <motion.a
            key={p.id}
            href={p.url || "#"}
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: (i % 3) * 0.08 }}
            className="card-lift"
            style={{
              display: "block", textDecoration: "none", padding: "30px", background: "#211f1c",
              border: "1px solid rgba(255,255,255,0.07)", borderRadius: "20px", cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: statusColor(p.status) }} />
                <span className="font-mono" style={{ fontSize: "12px", color: "#8f8b7f" }}>{p.category}</span>
              </div>
              <ArrowUpRight size={20} color="#6f6b60" />
            </div>

            <h3 className="font-display" style={{ fontSize: "24px", fontWeight: 600, color: "#f4f2ea", margin: "0 0 12px", lineHeight: 1.2 }}>
              {p.title}
            </h3>
            <p style={{ fontSize: "15px", lineHeight: 1.65, color: "#9f9b8f", marginBottom: "22px" }}>
              {p.description}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {p.tech.map((t) => (
                <span key={t} className="font-mono" style={{ fontSize: "12px", color: "#c4c0b4", background: "rgba(217,119,87,0.08)", border: "1px solid rgba(217,119,87,0.15)", borderRadius: "6px", padding: "4px 10px" }}>
                  {t}
                </span>
              ))}
            </div>
          </motion.a>
        ))}
      </div>
    </div>
  </section>
);
