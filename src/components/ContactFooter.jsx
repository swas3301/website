import React, { useState } from "react";
import { motion } from "framer-motion";
import { Send, Mail, MapPin, Clock, Github, Linkedin, Twitter, Youtube, Instagram, Facebook, MessageSquare, Globe, ArrowUp } from "lucide-react";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { socialLinks } from "../data/mock";
import { toast } from "sonner";

const fadeInUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
};

const iconMap = {
  GitHub: Github,
  Discord: MessageSquare,
  LinkedIn: Linkedin,
  X: Twitter,
  YouTube: Youtube,
  Instagram: Instagram,
  Reddit: Globe,
  Facebook: Facebook,
};

const inputClass =
  "w-full rounded-xl border-white/10 bg-[#1a1917] text-[#edebe3] placeholder:text-[#6f6b60] focus-visible:ring-1 focus-visible:ring-[#d97757] focus-visible:border-[#d97757]";

export const ContactSection = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill in all fields");
      return;
    }

    const webhookUrl = "https://discord.com/api/webhooks/1470798673297412196/mSLznY4wEiLoKPr3HjQruCjJCWZEX_BIflW1go0UxDkadQ4Q0IV_jWol8ozrVvB5IExp";
    setSending(true);

    try {
      const payload = {
        embeds: [{
          title: "📬 New Contact Form Submission",
          color: 0xd97757,
          fields: [
            { name: "👤 Name", value: form.name, inline: true },
            { name: "📧 Email", value: form.email, inline: true },
            { name: "💬 Message", value: form.message, inline: false },
          ],
          timestamp: new Date().toISOString(),
          footer: { text: "Portfolio Contact Form" },
        }],
      };

      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success("Message sent — I'll be in touch soon.");
        setForm({ name: "", email: "", message: "" });
      } else {
        throw new Error("Failed to send message");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send. Try again or email me directly.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" style={{ padding: "120px 0", background: "#1f1d1a", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 32px" }}>
        <motion.div {...fadeInUp} style={{ marginBottom: "56px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "18px" }}>
            <span className="kicker">04</span>
            <span style={{ width: "40px", height: "1px", background: "rgba(217,119,87,0.5)" }} />
            <span className="kicker" style={{ color: "#8f8b7f" }}>Contact</span>
          </div>
          <h2 className="font-display" style={{ fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 600, color: "#f4f2ea", margin: 0, lineHeight: 1.05 }}>
            Let's build something <span style={{ fontStyle: "italic", color: "#d97757" }}>together</span>
          </h2>
          <p style={{ marginTop: "18px", color: "#9f9b8f", fontSize: "18px", maxWidth: "520px", lineHeight: 1.6 }}>
            Open to Web3, DeFi, and backend collaborations. Drop a message and I'll get back to you.
          </p>
        </motion.div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "48px" }} className="contact-grid">
          <motion.div {...fadeInUp} transition={{ ...fadeInUp.transition, delay: 0.1 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "26px" }}>
              {[
                { icon: Mail, label: "Email", value: "swastiksinha380@gmail.com", href: "mailto:swastiksinha380@gmail.com" },
                { icon: MapPin, label: "Location", value: "Remote · Worldwide" },
                { icon: Clock, label: "Availability", value: "Open for projects" },
              ].map((item) => (
                <div key={item.label} style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  <div style={{ padding: "12px", background: "rgba(217,119,87,0.1)", borderRadius: "12px", display: "flex" }}>
                    <item.icon size={20} style={{ color: "#d97757" }} />
                  </div>
                  <div>
                    <div className="kicker" style={{ color: "#8f8b7f", fontSize: "11px" }}>{item.label}</div>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="link-underline"
                        style={{ color: "#edebe3", fontSize: "16px", marginTop: "4px", display: "inline-block", textDecoration: "none" }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = "#e8906f")}
                        onMouseLeave={(e) => (e.currentTarget.style.color = "#edebe3")}
                      >
                        {item.value}
                      </a>
                    ) : (
                      <div style={{ color: "#edebe3", fontSize: "16px", marginTop: "4px" }}>{item.value}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: "36px" }}>
              <div className="kicker" style={{ color: "#8f8b7f", fontSize: "11px", marginBottom: "14px" }}>Connect</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                {socialLinks.map((link) => {
                  const Icon = iconMap[link.name] || Globe;
                  return (
                    <a
                      key={link.name}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={link.name}
                      style={{ padding: "12px", display: "flex", borderRadius: "12px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", transition: "all 0.25s ease" }}
                      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "rgba(217,119,87,0.4)")}
                      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)")}
                    >
                      <Icon size={18} style={{ color: "#a7a397" }} />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Spotify soundtrack — pick a track */}
            <div style={{ marginTop: "36px" }}>
              <div className="kicker" style={{ color: "#8f8b7f", fontSize: "11px", marginBottom: "14px" }}>
                Soundtrack · pick what to play
              </div>
              <iframe
                title="Spotify player"
                src="https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator&theme=0"
                width="100%"
                height="352"
                frameBorder="0"
                allowFullScreen
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                style={{ borderRadius: "16px", border: "1px solid rgba(255,255,255,0.07)" }}
              />
            </div>
          </motion.div>

          <motion.form {...fadeInUp} transition={{ ...fadeInUp.transition, delay: 0.18 }} onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label style={{ display: "block", fontSize: "14px", color: "#9f9b8f", marginBottom: "8px" }}>Name</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className={inputClass} style={{ fontSize: "15px", padding: "14px 16px", height: "auto" }} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "14px", color: "#9f9b8f", marginBottom: "8px" }}>Email</label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" className={inputClass} style={{ fontSize: "15px", padding: "14px 16px", height: "auto" }} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "14px", color: "#9f9b8f", marginBottom: "8px" }}>Message</label>
              <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell me about your project..." rows={5} className={`${inputClass} resize-none`} style={{ fontSize: "15px", padding: "14px 16px" }} />
            </div>
            <motion.button
              type="submit"
              disabled={sending}
              style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "10px", background: "#d97757", color: "#1a1917", border: "none", cursor: "pointer", padding: "16px 28px", borderRadius: "999px", fontSize: "16px", fontWeight: 600, marginTop: "6px", opacity: sending ? 0.6 : 1 }}
              whileHover={{ scale: sending ? 1 : 1.01 }}
              whileTap={{ scale: 0.98 }}
            >
              {sending ? "Sending..." : "Send message"} <Send size={16} />
            </motion.button>
          </motion.form>
        </div>
      </div>
    </section>
  );
};

/* ============ FOOTER ============ */
export const Footer = () => (
  <footer style={{ padding: "44px 0", background: "#1a1917", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 32px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "20px" }}>
      <div className="font-display" style={{ fontSize: "18px", fontWeight: 600, color: "#edebe3" }}>
        swas<span style={{ color: "#d97757" }}>3301</span>
      </div>
      <p style={{ color: "#6f6b60", fontSize: "14px" }}>
        © {new Date().getFullYear()} swas3301 · Built with care.
      </p>
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        style={{ padding: "12px", cursor: "pointer", background: "transparent", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.08)", display: "flex", transition: "all 0.25s ease" }}
        onMouseEnter={(e) => (e.currentTarget.style.borderColor = "rgba(217,119,87,0.4)")}
        onMouseLeave={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}
        aria-label="Back to top"
      >
        <ArrowUp size={16} style={{ color: "#a7a397" }} />
      </button>
    </div>
  </footer>
);
