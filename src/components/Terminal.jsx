import React, { useEffect, useRef, useState } from "react";
import { profileData, projectsData, skillsData } from "@/data/mock";

const EMAIL = "swastiksinha380@gmail.com";
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

const COMMANDS = {
  help: () => "whoami, projects, skills, contact, github, goto <about|skills|projects|contact>, clear, exit\nAnd one more, for those who know the number after swas.",
  whoami: () => `${profileData.name}\n${profileData.tagline}\n${profileData.roles.join(", ")}`,
  projects: () => projectsData.map((p) => `${p.title}  [${p.status}]\n  ${p.tech.join(", ")}`).join("\n"),
  skills: () => skillsData.categories.map((c) => `${c.name}: ${c.items.join(", ")}`).join("\n"),
  contact: () => EMAIL,
  github: () => { window.open(profileData.github, "_blank", "noopener"); return `Opening ${profileData.github}`; },
  3301: () => "Good. We are looking for patient people.\nSix paintings hang in this gallery. On each brass plate, one letter still holds its gold.\nRead them in the order they hang, then: unlock <word>",
  sudo: () => "Nice try. This incident will be painted on the ceiling.",
};

// SHA-256 of the answer, so reading the source doesn't give it away outright.
const ANSWER = "fc613b4dfd6736a7bd268c8a0e74ed0d1c04a959f59dd74ef2874983fd443fc9";
const REWARD = `The canvas swings back. There is a door behind it.

You looked closely, and that is most of security research.
Email ${EMAIL} with the subject "Behind the canvas".`;
const unlock = async (word) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(word));
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return hex === ANSWER ? REWARD : "The paint does not move. Look again.";
};

/** Hidden terminal: press ` anywhere, or click the name in the footer. */
const Terminal = () => {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState([{ out: "You found the back room. Type help." }]);
  const [value, setValue] = useState("");
  const input = useRef(null);
  const screen = useRef(null);
  const returnTo = useRef(null);

  useEffect(() => {
    const show = () => { returnTo.current = document.activeElement; setOpen(true); };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "`" && e.key !== "~") return;
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      show();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-terminal", show);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("open-terminal", show); };
  }, []);

  useEffect(() => {
    if (open) input.current.focus();
    else returnTo.current?.focus?.({ preventScroll: true });
  }, [open]);
  useEffect(() => { if (screen.current) screen.current.scrollTop = screen.current.scrollHeight; }, [log, open]);

  const run = async (e) => {
    e.preventDefault();
    const text = value.trim();
    setValue("");
    if (!text) return;
    const [name, arg] = text.toLowerCase().split(/\s+/);
    if (name === "clear") return setLog([]);
    if (name === "exit") return setOpen(false);
    if (name === "goto" && ["about", "skills", "projects", "contact"].includes(arg)) { setOpen(false); return go(arg); }
    const command = Object.prototype.hasOwnProperty.call(COMMANDS, name) && COMMANDS[name];
    const out = name === "unlock" && arg ? await unlock(arg) : command ? command() : `${name}: not found. Try help.`;
    setLog((l) => [...l, { cmd: text, out }]);
  };

  if (!open) return null;
  return (
    <div className="terminal font-mono" role="dialog" aria-label="Terminal">
      <div className="terminal-bar"><span>guest@{profileData.name}</span><button onClick={() => setOpen(false)}>Close</button></div>
      <div ref={screen} className="terminal-screen" aria-live="polite" onClick={() => input.current.focus()}>
        {log.map((l, i) => <div key={i}>{l.cmd && <p className="terminal-cmd">$ {l.cmd}</p>}<pre>{l.out}</pre></div>)}
        <form onSubmit={run}><label htmlFor="terminal-input">$</label><input id="terminal-input" ref={input} value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck="false" aria-label="Command" /></form>
      </div>
    </div>
  );
};

export default Terminal;
