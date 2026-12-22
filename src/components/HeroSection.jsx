import React, { useCallback, useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Github } from "lucide-react";
import { profileData, projectsData, skillsData } from "@/data/mock";
import { createFrescoScene, loadFresco, UI_REVEAL_AT } from "@/lib/frescoScene";
import { introTime, play, startIntro, stopIntro } from "@/lib/sound";

const RotatingRole = ({ roles }) => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % roles.length), 2400);
    return () => clearInterval(t);
  }, [roles.length]);
  return (
    <motion.span key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="hero-role">
      {roles[i]}
    </motion.span>
  );
};

const Loader = () => (
  <div className="intro-ticks" role="status" aria-label="Loading">
    {Array.from({ length: 11 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.08}s` }} />)}
  </div>
);

const STILL_BACKGROUND =
  "linear-gradient(to bottom, rgba(26,25,23,.45), rgba(26,25,23,0) 15%, rgba(26,25,23,0) 70%, rgba(26,25,23,.4)), url(/art/creation-small.jpg)";

const MIN_LOADER_MS = 900;
const LOAD_TIMEOUT_MS = 10000;

const HeroSection = ({ ready, onReady }) => {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const skipRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [still, setStill] = useState(false);

  const { scrollYProgress: rawProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const scrollYProgress = useTransform(rawProgress, (v) => v); // see useProgress in ScrollEffects
  const copyOpacity = useTransform(scrollYProgress, [0, 0.28], [1, 0]);
  const copyY = useTransform(scrollYProgress, [0, 0.3], [0, -90]);
  const copyVisibility = useTransform(scrollYProgress, (v) => (v > 0.28 ? "hidden" : "visible"));
  const stillOpacity = useTransform(scrollYProgress, [0.4, 0.95], [1, 0]);

  useEffect(() => {
    let cancelled = false;
    let poll;
    let timeout;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Returning mid-page or preferring less motion: go straight to the site.
    if (reduced || window.scrollY > 80) skipRef.current = true;

    // Scroll length of the hero, measured only when it can change.
    let distance = 1;
    const measure = () => { distance = Math.max(1, sectionRef.current.offsetHeight - window.innerHeight); };
    measure();
    window.addEventListener("resize", measure);

    const fallBack = () => {
      if (cancelled) return;
      setStill(true);
      setLoading(false);
      onReady();
    };
    const wait = new Promise((r) => setTimeout(r, skipRef.current ? 0 : MIN_LOADER_MS));
    const limit = new Promise((_, reject) => {
      timeout = setTimeout(() => reject(new Error("Artwork timed out")), LOAD_TIMEOUT_MS);
    });

    Promise.race([Promise.all([loadFresco(), wait]), limit])
      .then(([images]) => {
        if (cancelled) return;
        sceneRef.current = createFrescoScene(canvasRef.current, images, {
          interactive: !reduced,
          introTime,
          onBurnAway: () => play("burn", { every: 2000, dur: 1.6 }),
          onFail: fallBack,
          getScroll: () => window.scrollY / distance,
        });
        if (skipRef.current) sceneRef.current.skip();
        else startIntro(sceneRef.current.time);
        setLoading(false);
        poll = setInterval(() => {
          if (sceneRef.current.time() < UI_REVEAL_AT) return;
          clearInterval(poll);
          onReady();
        }, 60);
      })
      .catch((err) => {
        console.warn("Falling back to still artwork:", err.message);
        fallBack();
      })
      .finally(() => clearTimeout(timeout));

    return () => {
      cancelled = true;
      window.removeEventListener("resize", measure);
      clearInterval(poll);
      clearTimeout(timeout);
      stopIntro();
      sceneRef.current?.destroy();
      sceneRef.current = null;
    };
  }, [onReady]);

  const skip = useCallback(() => {
    skipRef.current = true;
    sceneRef.current?.skip();
    stopIntro();
  }, []);

  // Hold the page still while the intro plays; any key skips it.
  useEffect(() => {
    if (ready) return undefined;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKey = (e) => { if (["Escape", "Enter", " "].includes(e.key)) skip(); };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [ready, skip]);

  const rise = (delay) => ({
    initial: { opacity: 0, y: 34 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 34 },
    transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] },
  });
  const languages = skillsData.categories.find((c) => c.name === "Languages").items.length;

  return (
    <section id="top" ref={sectionRef} className="hero">
      <div className="hero-stage">
        {still
          ? <motion.div className="hero-still" style={{ opacity: stillOpacity, backgroundImage: STILL_BACKGROUND }} />
          : <canvas ref={canvasRef} className="hero-canvas" role="img" aria-label="Michelangelo's Creation of Adam" />}

        {loading && <Loader />}
        {!ready && <button className="intro-skip font-mono" onClick={skip}>Skip intro</button>}

        <motion.div className="hero-copy" style={{ opacity: copyOpacity, y: copyY, visibility: copyVisibility }}>
          <div>
            <motion.h1 {...rise(0)} className="font-display hero-title">
              Building secure,<br />thoughtful <span>systems</span>.
            </motion.h1>
            <motion.p {...rise(0.1)} className="hero-lede">
              I'm <strong>{profileData.name}</strong>, a <RotatingRole roles={profileData.roles} /><br />
              building crypto products, from e-commerce to full-scale Web3.
            </motion.p>
            <motion.div {...rise(0.2)} className="hero-actions">
              <button className="btn btn-solid" onClick={() => document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" })}>
                View my work <ArrowRight size={18} />
              </button>
              <a className="btn btn-line" href={profileData.github} target="_blank" rel="noopener noreferrer">
                <Github size={18} /> GitHub
              </a>
            </motion.div>
          </div>

          <motion.a {...rise(0.3)} className="gh-card" href={profileData.github} target="_blank" rel="noopener noreferrer" aria-label="Open swas3301 on GitHub">
            <div className="gh-top">
              <img src={profileData.image} alt="" />
              <div>
                <div className="font-display gh-name">{profileData.name}</div>
                <div className="gh-sub">Security research, Web3</div>
              </div>
              <Github size={22} className="gh-mark" />
            </div>
            <dl className="gh-stats">
              {[["8", "Repos"], [languages, "Languages"], [projectsData.length, "Projects"]].map(([k, v]) => (
                <div key={v}><dd className="font-display">{k}</dd><dt>{v}</dt></div>
              ))}
            </dl>
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
