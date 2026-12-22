import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Copy, Check, Github, Linkedin, Twitter, Youtube, Instagram, Facebook, MessageSquare, Globe, ArrowUp } from "lucide-react";
import { socialLinks } from "../data/mock";
import { ScrollWords } from "./ScrollEffects";
import { toast } from "sonner";

const EMAIL = "swastiksinha380@gmail.com";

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

export const ContactSection = () => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy. Select the address and copy it manually.");
    }
  };

  return (
    <section id="contact" className="contact">
      <div className="contact-inner">
        <ScrollWords text="Let's build something together" accent="together" className="font-display contact-title" />
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="contact-lede">Open to Web3, DeFi, and backend collaborations. Email is the best way to reach me.</p>
          <div className="contact-mail">
            <a href={`mailto:${EMAIL}`} className="font-display"><Mail size={26} /> <span>{EMAIL}</span></a>
            <button onClick={copy} aria-label="Copy email address">
              {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <div className="contact-social">
            {socialLinks.map((link) => {
              const Icon = iconMap[link.name] || Globe;
              return (
                <a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer" title={link.name} aria-label={link.name}>
                  <Icon size={18} />
                </a>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export const Footer = () => (
  <footer className="footer">
    <button className="font-display footer-mark" onClick={() => window.dispatchEvent(new Event("open-terminal"))} aria-label="swas3301, open terminal">swas<span>3301</span></button>
    <p>© {new Date().getFullYear()} swas3301. Artwork: Michelangelo, The Creation of Adam, c. 1512.</p>
    <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top"><ArrowUp size={16} /></button>
  </footer>
);
