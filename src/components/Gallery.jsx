import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, X } from "lucide-react";
import { TiltIn } from "@/components/ScrollEffects";
import { profileData, projectsData } from "@/data/mock";
import gallery from "@/data/gallery";

const ART = `${process.env.PUBLIC_URL}/art`;
// Painting above the text rather than beside it; App.css uses the same condition.
const STACKED = "(max-width: 899px) and (min-height: 500px), (max-width: 559px)";
const EASE = [0.7, 0, 0.2, 1];
const count = projectsData.length;
const artFor = (i) => gallery[i % gallery.length];
const statusColor = (s) => (s === "Active" ? "#a6cf8b" : s === "In Development" ? "#ffc067" : "#b5cbe0");

/** Frame geometry in cqw: hundredths of the card's own width. */
const frameStyle = ({ file, slice, scale, crest = 0 }, loaded) => {
  const [top, right, bottom, left] = slice.map((v) => (v / 7) * scale);
  const rise = (crest / 7) * scale;
  const unit = (v) => `${v.toFixed(2)}cqw`;
  return {
    "--frame": loaded ? `url(${ART}/frames/${file}.webp)` : "none",
    "--slice": slice.join(" "),
    "--sides": [top, right, bottom, left].map(unit).join(" "),
    "--rise": unit(-rise),
    // The painting tucks slightly under the frame's inner edge.
    "--opening": [top - rise, right, bottom, left].map((v) => unit(v - 0.8)).join(" "),
  };
};

const Plate = ({ art }) => (
  <p className="plate" aria-label={art.plate}>
    <span aria-hidden="true">{art.plate.slice(0, art.letter)}<b>{art.plate[art.letter]}</b>{art.plate.slice(art.letter + 1)}</span>
  </p>
);

const Status = ({ project }) => (
  <span className="work-status"><i style={{ background: statusColor(project.status) }} />{project.category}, {project.status.toLowerCase()}</span>
);

const Work = ({ project, index, onOpen, hidden, near }) => {
  const art = artFor(index);
  return (
    <div className="work" style={frameStyle(art.frame, near)}>
      <h3 className="work-heading">
        <button className="work-frame" onClick={(e) => onOpen(index, e.currentTarget)} aria-haspopup="dialog">
          <span className="work-art">
            <img src={`${ART}/portraits/${art.file}.webp`} alt="" width="560" height="700" loading="lazy" style={{ objectPosition: art.focus, visibility: hidden ? "hidden" : undefined }} />
          </span>
          <span className="work-text">
            <Status project={project} />
            <strong className="font-display">{project.title}</strong>
            <span className="work-tech">{project.tech.join(", ")}</span>
            <span className="work-cue">Step inside <ArrowRight size={15} /></span>
          </span>
        </button>
      </h3>
      <Plate art={art} />
    </div>
  );
};

/** The project seen from inside its painting: the canvas grows out of the frame. */
const Inside = ({ index, from, onMove, onClosed }) => {
  const dialog = useRef(null);
  const reduced = useReducedMotion();
  const [closing, setClosing] = useState(false);
  const [wide, setWide] = useState(() => !window.matchMedia(STACKED).matches);
  const project = projectsData[index];
  const art = artFor(index);

  useEffect(() => {
    const el = dialog.current;
    const root = document.documentElement;
    const resize = () => setWide(!window.matchMedia(STACKED).matches);
    el.showModal();
    root.style.overflow = "hidden";
    window.addEventListener("resize", resize);
    return () => { root.style.overflow = ""; window.removeEventListener("resize", resize); el.close(); };
  }, []);

  // Opening focuses the first link, which can scroll a short screen past the title.
  useEffect(() => { dialog.current.scrollTop = 0; }, [index]);

  const close = useCallback(() => (reduced ? onClosed() : setClosing(true)), [reduced, onClosed]);
  // Swipe sideways to walk to the next painting.
  const touch = useRef(null);
  const onTouchStart = (e) => { touch.current = e.touches.length === 1 ? e.touches[0] : null; };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.clientX;
    const dy = e.changedTouches[0].clientY - touch.current.clientY;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) onMove(dx < 0 ? 1 : -1);
  };
  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") onMove(1);
    if (e.key === "ArrowLeft") onMove(-1);
  };

  const small = from();
  const full = wide
    ? { left: window.innerWidth * 0.46, top: 0, width: window.innerWidth * 0.54, height: window.innerHeight }
    : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight * 0.52 };

  return (
    <dialog ref={dialog} className="inside" aria-labelledby="inside-title" onCancel={(e) => { e.preventDefault(); close(); }} onKeyDown={onKeyDown} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <motion.div className="inside-dark" initial={{ opacity: 0 }} animate={{ opacity: closing ? 0 : 1 }} transition={{ duration: reduced ? 0 : 0.6 }} />
      <motion.div
        className="inside-art"
        initial={reduced ? full : small}
        animate={closing ? small : full}
        transition={{ duration: reduced ? 0 : closing ? 0.55 : 0.85, ease: EASE }}
        onAnimationComplete={() => { if (closing) onClosed(); }}
      >
        {/* The card's own file is already loaded, so it shows while the large one arrives. */}
        <img key={art.file} src={`${ART}/portraits/${art.file}-large.webp`} alt={art.plate} style={{ objectPosition: art.focus, backgroundImage: `url(${ART}/portraits/${art.file}.webp)`, backgroundPosition: art.focus }} />
        <motion.span className="inside-fade" initial={{ opacity: 0 }} animate={{ opacity: closing ? 0 : 1 }} transition={{ duration: reduced ? 0 : 0.5, delay: closing || reduced ? 0 : 0.45 }} />
      </motion.div>
      <motion.div
        key={index}
        className="inside-text"
        initial={reduced ? false : { opacity: 0, y: 26 }}
        animate={closing ? { opacity: 0, y: 0 } : { opacity: 1, y: 0 }}
        transition={{ duration: closing ? 0.2 : 0.6, delay: closing || reduced ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <Status project={project} />
        <h2 id="inside-title" className="font-display">{project.title}</h2>
        <p>{project.description}</p>
        <ul>{project.tech.map((t) => <li key={t}>{t}</li>)}</ul>
        <a className="btn btn-solid" href={project.url || profileData.github} target="_blank" rel="noopener noreferrer">
          {project.url ? <>Open project <ArrowUpRight size={18} /></> : <><Github size={18} /> See my GitHub</>}
        </a>
        <p className="inside-credit">Painting: {art.plate}. Frame: {art.frame.file === "cherubs" ? "carved walnut" : "carved and gilded wood"}, {art.museum}.</p>
      </motion.div>
      <div className="inside-nav">
        <button onClick={() => onMove(-1)} aria-label="Previous project"><ArrowLeft size={20} /></button>
        <span aria-live="polite">{index + 1} of {count}</span>
        <button onClick={() => onMove(1)} aria-label="Next project"><ArrowRight size={20} /></button>
        <button onClick={close} aria-label="Close"><X size={20} /></button>
      </div>
    </dialog>
  );
};

const Gallery = () => {
  const [open, setOpen] = useState(null); // index of the project being visited
  const [nearest, setNearest] = useState(0); // painting in the middle of the phone strip
  const [near, setNear] = useState(false); // the frames load as the visitor approaches
  const wall = useRef(null);
  const visited = useRef(0);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    }, { rootMargin: "1600px 0px" });
    observer.observe(wall.current);
    return () => observer.disconnect();
  }, []);

  const enter = useCallback((i) => { visited.current = i; setOpen(i); }, []);
  // On phones the wall is a strip that scrolls sideways; this centres one painting in it.
  const show = useCallback((i, behavior) => {
    const el = wall.current;
    const card = el.children[i];
    el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.clientWidth) / 2, behavior });
  }, []);
  const move = useCallback((step) => {
    visited.current = (visited.current + step + count) % count;
    show(visited.current, "instant");
    setOpen(visited.current);
  }, [show]);
  const onScroll = () => {
    const el = wall.current;
    const middle = el.scrollLeft + el.clientWidth / 2;
    const distance = (card) => Math.abs(card.offsetLeft + card.clientWidth / 2 - middle);
    const cards = Array.from(el.children);
    setNearest(cards.indexOf(cards.reduce((a, b) => (distance(b) < distance(a) ? b : a))));
  };
  const closed = useCallback(() => setOpen(null), []);
  // Once the dialog is gone, leave the visitor at the painting they stepped out of.
  useEffect(() => {
    if (open === null) return undefined;
    const frames = wall.current.querySelectorAll(".work-frame");
    return () => { setTimeout(() => { if (!document.querySelector(".inside")) frames[visited.current].focus({ preventScroll: true }); }); };
  }, [open]);
  const rect = useCallback(() => {
    const card = wall.current.querySelectorAll(".work-art")[visited.current];
    const { left, top, width, height } = card.getBoundingClientRect();
    return { left, top, width, height };
  }, []);

  return (
    <>
      <div ref={wall} className="wall" onScroll={onScroll}>
        {projectsData.map((p, i) => (
          <TiltIn key={p.id} offset={(i % 3) * 0.12}>
            <Work project={p} index={i} onOpen={enter} hidden={open === i} near={near} />
          </TiltIn>
        ))}
      </div>
      <div className="wall-nav">
        <button onClick={() => show(nearest - 1, "smooth")} disabled={nearest === 0} aria-label="Previous painting"><ArrowLeft size={20} /></button>
        <span>{nearest + 1} of {count}</span>
        <button onClick={() => show(nearest + 1, "smooth")} disabled={nearest === count - 1} aria-label="Next painting"><ArrowRight size={20} /></button>
      </div>
      {open !== null && <Inside index={open} from={rect} onMove={move} onClosed={closed} />}
    </>
  );
};

export default Gallery;
