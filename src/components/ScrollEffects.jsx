import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

// Passing progress through a function keeps framer-motion from handing opacity to
// the browser's native scroll timeline, which mis-maps these custom offsets.
export const useProgress = (target, offset) => {
  const { scrollYProgress } = useScroll({ target, offset });
  return useTransform(scrollYProgress, (v) => v);
};

const Word = ({ progress, range, children, accent }) => {
  const opacity = useTransform(progress, range, [0.12, 1]);
  const y = useTransform(progress, range, ["0.35em", "0em"]);
  return <motion.span className={accent ? "word accent" : "word"} style={{ opacity, y }}>{children}</motion.span>;
};

/** Heading whose words light up one by one as it scrolls into view. */
export const ScrollWords = ({ text, accent, className, style }) => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const progress = useProgress(ref, ["start 0.95", "start 0.5"]);
  const words = text.split(" ");
  return (
    <h2 ref={ref} className={className} style={style} aria-label={text}>
      {reduced ? text : words.map((w, i) => (
        <Word key={i} progress={progress} accent={w === accent} range={[i / (words.length + 1), (i + 2) / (words.length + 1)]}>
          {w}
        </Word>
      ))}
    </h2>
  );
};

/** Lifts and tilts its child upright as it scrolls in. */
export const TiltIn = ({ children, offset = 0 }) => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const progress = useProgress(ref, ["start 1.05", "start 0.68"]);
  const range = [offset, Math.min(1, offset + 0.7)];
  const rotateX = useTransform(progress, range, [28, 0]);
  const y = useTransform(progress, range, [90, 0]);
  const scale = useTransform(progress, range, [0.93, 1]);
  const opacity = useTransform(progress, range, [0, 1]);
  // The outer box stays put so the transform can't feed back into the scroll measurement.
  return (
    <div ref={ref} style={{ perspective: 1100, height: "100%" }}>
      <motion.div style={reduced ? { height: "100%" } : { rotateX, y, scale, opacity, height: "100%", transformOrigin: "50% 100%" }}>
        {children}
      </motion.div>
    </div>
  );
};
