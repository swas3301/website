import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { ScrollWords, TiltIn } from "@/components/ScrollEffects";
import { profileData, skillsData, projectsData, marqueeWords } from "@/data/mock";

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
};

const SectionHead = ({ title, accent }) => (
  <ScrollWords text={title} accent={accent} className="font-display section-title" />
);

const wrap = { maxWidth: "1200px", margin: "0 auto", padding: "0 32px" };

/* ───────────────── About ───────────────── */
export const AboutSection = () => (
  <section id="about" className="about">
    <div style={wrap}>
      <SectionHead title="A bit about me" accent="me" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "56px" }} className="about-grid">
        <motion.div {...fadeUp}>
          {profileData.bio.map((p, i) => (
            <p key={i} style={{ fontSize: "clamp(17px, 1.8vw, 20px)", lineHeight: 1.75, color: "#cfc5b2", marginBottom: "22px", maxWidth: "640px" }}>
              {p}
            </p>
          ))}
          <p style={{ fontSize: "15px", lineHeight: 1.7, color: "#a0b4c8", marginTop: "28px", fontStyle: "italic" }}>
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
          <div style={{ display: "flex", alignItems: "center", gap: "20px", padding: "28px", background: "#211e1b", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "20px" }}>
            <div style={{ position: "relative", flexShrink: 0 }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgba(217,119,87,0.25)", filter: "blur(22px)", transform: "scale(1.2)" }} />
              <img src={profileData.image} alt="swas3301" style={{ position: "relative", width: "88px", height: "88px", borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(217,119,87,0.4)" }} />
            </div>
            <div>
              <div className="font-display" style={{ fontSize: "24px", fontWeight: 600, color: "#f1e7d3" }}>{profileData.name}</div>
              <div style={{ fontSize: "14px", color: "#a0b4c8", marginTop: "4px" }}>{profileData.tagline}</div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginTop: "18px" }}>
            {[
              { k: "Focus", v: "Web3 · Backend" },
              { k: "Specialty", v: "Cryptography" },
              { k: "Approach", v: "Performance-first" },
              { k: "Status", v: "Open to collab" },
            ].map((c) => (
              <div key={c.k} style={{ padding: "18px 20px", background: "#211e1b", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "16px" }}>
                <div className="kicker" style={{ color: "#a0b4c8", fontSize: "11px" }}>{c.k}</div>
                <div style={{ fontSize: "15px", color: "#e6dcc8", marginTop: "8px", fontWeight: 500 }}>{c.v}</div>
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
  <section id="skills" style={{ padding: "120px 0", background: "#1f1c19", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
    <div style={wrap}>
      <SectionHead title="Technologies I work with" accent="Technologies" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
        {skillsData.categories.map((cat, i) => (
          <motion.div
            key={cat.name}
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: i * 0.06 }}
            className="card-lift"
            style={{ padding: "26px", background: "#211e1b", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "18px" }}
          >
            <div className="font-mono" style={{ fontSize: "12px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#d97757", marginBottom: "18px" }}>
              {cat.name}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "9px" }}>
              {cat.items.map((s) => (
                <span key={s} style={{ fontSize: "14px", color: "#cfc5b2", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "8px", padding: "6px 12px" }}>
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
          <span key={i} className="font-display" style={{ fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 500, color: "#3a2a27", fontStyle: "italic", padding: "0 28px" }}>
            {w}
          </span>
        ))}
      </div>
    </div>
  </section>
);

/* ───────────────── Projects ───────────────── */
const statusColor = (s) =>
  s === "Active" ? "#8fae7a" : s === "In Development" ? "#d9a757" : "#a0b4c8";

export const ProjectsSection = () => (
  <section id="projects" style={{ padding: "120px 0" }}>
    <div style={wrap}>
      <SectionHead title="Things I've built" accent="built" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: "22px" }}>
        {projectsData.map((p, i) => {
          const Card = p.url ? "a" : "article";
          return (
          <TiltIn key={p.id} offset={(i % 3) * 0.12}>
          <Card
            {...(p.url ? { href: p.url, target: "_blank", rel: "noopener noreferrer" } : {})}
            className="card-lift project-card"
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: statusColor(p.status) }} />
                <span className="font-mono" style={{ fontSize: "12px", color: "#a0b4c8" }}>{p.category} / {p.status}</span>
              </div>
              {p.url && <ArrowUpRight size={20} color="#8ea9c4" />}
            </div>

            <h3 className="font-display" style={{ fontSize: "24px", fontWeight: 600, color: "#f1e7d3", margin: "0 0 12px", lineHeight: 1.2 }}>
              {p.title}
            </h3>
            <p style={{ fontSize: "15px", lineHeight: 1.65, color: "#b0a695", marginBottom: "22px" }}>
              {p.description}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {p.tech.map((t) => (
                <span key={t} className="font-mono" style={{ fontSize: "12px", color: "#cfc5b2", background: "rgba(217,119,87,0.08)", border: "1px solid rgba(217,119,87,0.15)", borderRadius: "6px", padding: "4px 10px" }}>
                  {t}
                </span>
              ))}
            </div>
          </Card>
          </TiltIn>
          );
        })}
      </div>
    </div>
  </section>
);
