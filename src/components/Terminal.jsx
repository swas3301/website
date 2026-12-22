import React, { useEffect, useRef, useState } from "react";
import { profileData, projectsData, skillsData } from "@/data/mock";

const EMAIL = "swastiksinha380@gmail.com";
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

const COMMANDS = {
  help: () => "whoami, projects, skills, contact, github, goto <about|skills|projects|contact>, clear, exit",
  whoami: () => `${profileData.name}\n${profileData.tagline}\n${profileData.roles.join(", ")}`,
  projects: () => projectsData.map((p) => `${p.title}  [${p.status}]\n  ${p.tech.join(", ")}`).join("\n"),
  skills: () => skillsData.categories.map((c) => `${c.name}: ${c.items.join(", ")}`).join("\n"),
  contact: () => EMAIL,
  github: () => { window.open(profileData.github, "_blank", "noopener"); return `Opening ${profileData.github}`; },
  sudo: () => "Nice try. This incident will be painted on the ceiling.",
};

/** Hidden terminal: press ` anywhere. */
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
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) input.current.focus();
    else returnTo.current?.focus?.({ preventScroll: true });
  }, [open]);
  useEffect(() => { if (screen.current) screen.current.scrollTop = screen.current.scrollHeight; }, [log, open]);

  const run = (e) => {
    e.preventDefault();
    const text = value.trim();
    setValue("");
    if (!text) return;
    const [name, arg] = text.toLowerCase().split(/\s+/);
    if (name === "clear") return setLog([]);
    if (name === "exit") return setOpen(false);
    if (name === "goto" && ["about", "skills", "projects", "contact"].includes(arg)) { setOpen(false); return go(arg); }
    const command = Object.prototype.hasOwnProperty.call(COMMANDS, name) && COMMANDS[name];
    setLog((l) => [...l, { cmd: text, out: command ? command() : `${name}: not found. Try help.` }]);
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
