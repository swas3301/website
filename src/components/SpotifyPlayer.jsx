import React, { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { duck } from "@/lib/sound";
import { Music, X, Minus, Maximize2, GripVertical, Play, Pause, LoaderCircle } from "lucide-react";

// Played in this order; add or swap entries here. `full` is the expanded height
// that suits each embed type.
const SOURCES = [
  { label: "My pick", title: "Circe", uri: "spotify:track:3BaKLTlA5X7ApOxDMSZtoY", full: 152 },
  { label: "Top hits", title: "Top hits", uri: "spotify:playlist:37i9dQZF1DXcBWIGoYBM5M", full: 380 },
];
const EDGE = 12;
const PHONE = "(max-width: 699px), (max-height: 499px)";

// Spotify's embed controller: the only way to press play from our own button.
let api;
const loadApi = () => {
  api = api || new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    script.onerror = reject;
    document.body.appendChild(script);
  });
  return api;
};

const SpotifyPlayer = () => {
  const [open, setOpen] = useState(false);
  const [mini, setMini] = useState(false);
  const [paused, setPaused] = useState(true);
  const [needed, setNeeded] = useState(false); // Spotify is heavy, so it loads in a quiet moment after the intro
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches);
  const [source, setSource] = useState(SOURCES[0]);
  const [dragging, setDragging] = useState(false);
  const [blocked, setBlocked] = useState(false); // API script refused, e.g. by an ad blocker
  const bounds = useRef(null);
  const box = useRef(null);
  const host = useRef(null);
  const moved = useRef(false);
  const controller = useRef(null);
  const ready = useRef(false);
  const wanted = useRef(false); // the visitor pressed Music; if the embed isn't ready yet, it plays once it is
  const playing = useRef(false);
  const current = useRef(SOURCES[0]);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const play = useCallback(() => {
    wanted.current = true;
    setNeeded(true);
    if (ready.current) controller.current.play();
    else setLoading(true);
  }, []);

  const choose = useCallback((item) => {
    current.current = item;
    setSource(item);
    wanted.current = true;
    if (!controller.current) return;
    ready.current = false; // "ready" fires again for the new item and starts it
    controller.current.loadUri(item.uri);
  }, []);

  // It has to be loaded before the first press: phones refuse to start a song that
  // becomes ready only some time after the tap.
  useEffect(() => {
    if (!window.requestIdleCallback) {
      const timer = setTimeout(() => setNeeded(true), 600);
      return () => clearTimeout(timer);
    }
    const idle = window.requestIdleCallback(() => setNeeded(true), { timeout: 1500 });
    return () => window.cancelIdleCallback(idle);
  }, []);

  useEffect(() => {
    if (!needed) return undefined;
    let cancelled = false;
    const mount = document.createElement("div");
    host.current.appendChild(mount);
    const wrapper = host.current;

    loadApi().then((IFrameAPI) => {
      if (cancelled) return;
      IFrameAPI.createController(mount, { uri: current.current.uri, width: "100%", height: "100%", theme: "dark" }, (c) => {
        if (cancelled) { c.destroy(); return; }
        controller.current = c;
        c.addListener("ready", () => {
          ready.current = true;
          setLoading(false);
          if (wanted.current) c.play();
        });
        c.addListener("playback_update", ({ data }) => {
          const started = !data.isPaused && data.position > 0;
          if (started && !playing.current) {
            // Never play sound without visible controls.
            setOpen((isOpen) => { if (!isOpen) setMini(true); return true; });
          }
          if (started !== playing.current) { duck(started); setPaused(!started); }
          playing.current = started;
          // Spotify leaves isPaused false at the end; the position just stops at the duration.
          const ended = data.duration > 0 && data.position >= data.duration - 100;
          const next = SOURCES[SOURCES.indexOf(current.current) + 1];
          if (ended && next && ready.current) choose(next);
        });
      });
    }).catch(() => { if (!cancelled) { setBlocked(true); setLoading(false); } });

    return () => {
      cancelled = true;
      ready.current = false;
      if (controller.current) controller.current.destroy();
      controller.current = null;
      wrapper.replaceChildren();
    };
  }, [choose, needed]);

  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const update = () => setPhone(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Opening, expanding or resizing the window must never leave the player off-screen.
  useEffect(() => {
    const settle = () => {
      const r = box.current.getBoundingClientRect();
      const dx = Math.max(EDGE - r.left, Math.min(0, window.innerWidth - EDGE - r.right));
      const dy = Math.max(EDGE - r.top, Math.min(0, window.innerHeight - EDGE - r.bottom));
      if (Math.abs(dx) > 1) animate(x, x.get() + dx, { duration: 0.2 });
      if (Math.abs(dy) > 1) animate(y, y.get() + dy, { duration: 0.2 });
    };
    const observer = new ResizeObserver(settle);
    observer.observe(box.current);
    window.addEventListener("resize", settle);
    return () => { observer.disconnect(); window.removeEventListener("resize", settle); };
  }, [x, y]);

  const close = () => {
    wanted.current = false;
    if (controller.current) controller.current.pause();
    setOpen(false);
    setMini(false);
  };

  // On phones the small size is a pill with our own controls; the embed keeps playing
  // out of sight. Without the controller there is nothing to control, so show the embed.
  const pill = open && mini && phone && !blocked;

  return (
    <div ref={bounds} className="player-bounds">
      <motion.div
        ref={box}
        className="player"
        style={{ x, y }}
        drag
        dragConstraints={bounds}
        dragMomentum={false}
        dragElastic={0.05}
        onPointerDownCapture={() => { moved.current = false; }}
        onDragStart={() => { moved.current = true; setDragging(true); }}
        onDragEnd={() => setDragging(false)}
      >
        {!open && (
          <button className="player-fab" onPointerEnter={() => setNeeded(true)} onFocus={() => setNeeded(true)} onClick={() => { if (!moved.current) { setOpen(true); setMini(true); play(); } }} aria-label="Play music">
            <Music size={17} /> Music
          </button>
        )}
        {pill && (
          <div className="player-pill">
            <button onClick={() => controller.current?.togglePlay()} aria-label={loading ? "Loading music" : paused ? "Play music" : "Pause music"}>
              {loading ? <LoaderCircle size={18} className="player-loading" /> : paused ? <Play size={18} /> : <Pause size={18} />}
            </button>
            <button className="player-title" onClick={() => { if (!moved.current) setMini(false); }} aria-label={`${source.title}, open player`}>{source.title}</button>
            <button onClick={close} aria-label="Close player"><X size={17} /></button>
          </div>
        )}
        {/* Stays mounted while closed, so the embed is loaded before the first click. */}
        <div className={`player-panel${mini ? " is-mini" : ""}${open && !pill ? "" : " is-closed"}`}>
          <div className="player-bar">
            <GripVertical size={16} />
            <div className="player-tabs">
              {SOURCES.map((item) => (
                <button key={item.label} aria-pressed={item === source} onClick={() => choose(item)}>{item.label}</button>
              ))}
            </div>
            <button onClick={() => setMini((m) => !m)} aria-label={mini ? "Expand player" : "Minimize player"}>
              {mini ? <Maximize2 size={15} /> : <Minus size={16} />}
            </button>
            <button onClick={close} aria-label="Close player"><X size={16} /></button>
          </div>
          {/* One embed in both sizes, so playback continues. Spotify swaps to its own compact layout at 80px. */}
          <div className="player-embed" style={{ height: mini ? 80 : source.full, pointerEvents: dragging ? "none" : "auto" }}>
            <div ref={host} hidden={blocked} />
            {blocked && (
              <iframe
                title="Spotify player"
                src={`https://open.spotify.com/embed/${source.uri.split(":").slice(1).join("/")}?theme=0`}
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              />
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SpotifyPlayer;
