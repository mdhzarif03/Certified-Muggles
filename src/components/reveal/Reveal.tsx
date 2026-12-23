"use client";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CertificateData } from "@/lib/shared";
import { Certificate } from "../Certificate";
import { ShareBar } from "../ShareBar";
import { Envelope } from "./Envelope";
import { Casement, Exterior, PORTAL, Room } from "./scenes";
import { createSound, type Sound } from "./sound";

type Phase = "journey" | "desk" | "opening" | "unfolding" | "revealed";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
/** Maps progress t into the sub-range [a, b] as 0..1. */
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

type Size = { w: number; h: number };

function cover({ w, h }: Size) {
  return Math.max(w / 1600, h / 1600);
}

function transformFor(size: Size, cx: number, cy: number, zoom: number) {
  const s = cover(size) * zoom;
  return `translate(${size.w / 2 - cx * s}px, ${size.h / 2 - cy * s}px) scale(${s})`;
}

const PORTAL_CY = PORTAL.y + PORTAL.h / 2;

// Journey timeline: 0–0.45 approach, 0.45–0.75 through the window, 0.75–1 down to the desk.
function outsideCamera(t: number, size: Size) {
  const approach = ease(span(t, 0, 0.45));
  const dive = span(t, 0.45, 0.72);
  const zoom = mix(1, 2, approach) * Math.pow(11, dive * dive);
  const cy = mix(mix(880, 960, approach), PORTAL_CY, ease(span(t, 0.3, 0.55)));
  return { cx: 800, cy, zoom, css: transformFor(size, 800, cy, zoom) };
}

function roomTransform(t: number, open: number, size: Size) {
  const enter = ease(span(t, 0.45, 0.74));
  const down = ease(span(t, 0.75, 1));
  // On narrow screens, zoom less so the candle and ink bottle stay in shot.
  const fits = (worldWidth: number) => size.w / (worldWidth * cover(size));
  const zoom = mix(mix(mix(0.6, 1, enter), Math.min(1.35, fits(660)), down), Math.min(1.65, fits(480)), open);
  return transformFor(size, 800, mix(mix(700, 1090, down), 1140, open), zoom);
}

/** The room is only visible through the chosen window until the window fills the screen. */
function portalClip(t: number, size: Size) {
  if (t >= 0.74) return "none";
  const cam = outsideCamera(t, size);
  const s = cover(size) * cam.zoom;
  const x = size.w / 2 + (PORTAL.x - cam.cx) * s;
  const y = size.h / 2 + (PORTAL.y - cam.cy) * s;
  const w = PORTAL.w * s;
  const r = w / 2;
  return `path("M${x} ${y + PORTAL.h * s}V${y + r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + PORTAL.h * s}Z")`;
}

function Motes({ count }: { count: number }) {
  return (
    <div className="layer pointer-events-none" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="mote" style={{ left: `${(i * 37 + 11) % 100}%`, top: `${(i * 53 + 23) % 100}%`, animationDuration: `${5 + (i % 5)}s`, animationDelay: `${(i % 7) * 0.6}s` }} />
      ))}
    </div>
  );
}

function World({ size, t, open, children }: { size: Size; t: MotionValue<number>; open: MotionValue<number>; children: React.ReactNode }) {
  const transform = useTransform(() => roomTransform(t.get(), open.get(), size));
  return <motion.div className="world" style={{ transform }}>{children}</motion.div>;
}

export function Reveal({ data, url, slug, footer }: { data: CertificateData; url: string; slug?: string; footer?: React.ReactNode }) {
  const [size, setSize] = useState<Size | null>(null);
  const [phase, setPhase] = useState<Phase>("journey");
  const [step, setStep] = useState(0);
  const [lite, setLite] = useState(false);
  const [sound, setSound] = useState(true);
  const [run, setRun] = useState(0);
  const reduced = useReducedMotion();
  const t = useMotionValue(0);
  const open = useMotionValue(0);
  const audio = useRef<Sound | null>(null);
  const timers = useRef<number[]>([]);
  const counted = useRef(false);

  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  useEffect(() => {
    audio.current = createSound();
    const measure = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    measure();
    window.addEventListener("resize", measure);
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    if ((nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2 || nav.connection?.saveData) setLite(true);
    return () => {
      window.removeEventListener("resize", measure);
      clearTimers();
      audio.current?.close();
    };
  }, []);

  const ready = size !== null;
  // The server cannot know the motion preference, so apply it only once mounted to keep hydration identical.
  const simple = ready && (lite || Boolean(reduced));

  // The journey. On devices that stutter, it drops to still scenes.
  useEffect(() => {
    if (!ready || phase !== "journey") return;
    if (simple) {
      t.set(0);
      const id = window.setTimeout(() => { t.set(1); setPhase("desk"); }, 1800);
      return () => clearTimeout(id);
    }
    const controls = animate(t, 1, { duration: 10 * (1 - t.get()), ease: "linear", onComplete: () => setPhase("desk") });
    let frames = 0, raf = 0;
    const start = performance.now();
    const probe = (now: number) => {
      frames++;
      if (now - start < 1500) raf = requestAnimationFrame(probe);
      else if (!document.hidden && frames / ((now - start) / 1000) < 18) setLite(true);
    };
    raf = requestAnimationFrame(probe);
    return () => { controls.stop(); cancelAnimationFrame(raf); };
  }, [ready, phase, simple, run, t]);

  const finish = useCallback(() => {
    setPhase("revealed");
    audio.current?.chime();
  }, []);

  const openLetter = () => {
    audio.current?.unlock();
    setPhase("opening");
    if (slug && !counted.current) {
      counted.current = true;
      void fetch(`/api/view/${slug}`, { method: "POST", keepalive: true });
    }
    if (simple) return later(350, finish);
    animate(open, 1, { duration: 1.2, ease: "easeInOut" });
    later(500, () => { setStep(1); audio.current?.crack(); });
    later(1300, () => { setStep(2); audio.current?.open(); });
    later(2100, () => { setStep(3); audio.current?.paper(); });
    later(3000, () => { setPhase("unfolding"); audio.current?.paper(); });
    later(4600, finish);
  };

  const skip = () => {
    audio.current?.unlock();
    clearTimers();
    if (phase === "journey") { t.set(1); setPhase("desk"); }
    else finish();
  };

  const replay = () => {
    audio.current?.unlock();
    clearTimers();
    t.set(0); open.set(0);
    setStep(0); setPhase("journey"); setRun((r) => r + 1);
    window.scrollTo(0, 0);
  };

  const toggleSound = () => {
    audio.current?.unlock();
    audio.current?.setMuted(sound);
    setSound(!sound);
  };

  const exteriorTransform = useTransform(() => (size ? outsideCamera(t.get(), size).css : "none"));
  const exteriorShown = useTransform(t, (v) => (v >= 0.74 ? "hidden" : "visible"));
  const roomOpacity = useTransform(t, (v) => span(v, 0.45, 0.53));
  const roomClip = useTransform(() => (size ? portalClip(t.get(), size) : "none"));
  const caseScale = useTransform(t, (v) => mix(1, 1.7, ease(span(v, 0.66, 0.84))));
  const caseOpacity = useTransform(t, (v) => Math.min(span(v, 0.66, 0.72), 1 - span(v, 0.76, 0.84)));
  const introOpacity = useTransform(t, (v) => Math.min(span(v, 0.03, 0.1), 1 - span(v, 0.35, 0.45)));

  const soundButton = <button type="button" className="btn" onClick={toggleSound} aria-pressed={sound}>{sound ? "Sound on" : "Sound off"}</button>;
  const announce = <p className="sr-only" role="status">{phase === "desk" ? "An official correspondence awaits you." : phase === "revealed" ? `${data.title}, awarded to ${data.recipientName}.` : ""}</p>;

  if (phase === "revealed") {
    return (
      <div className="revealed">
        {announce}
        <div className="stage-ui">{soundButton}</div>
        {!simple && <Motes count={22} />}
        <motion.div initial={{ opacity: 0, scale: simple ? 1 : 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: simple ? 0.3 : 1.1 }}>
          <Certificate data={data} />
        </motion.div>
        <p className="gold mt-8 text-2xl italic">The Academy has officially recognised your achievement.</p>
        <div className="row mt-6 justify-center">
          <button type="button" className="btn btn-primary" onClick={replay}>Replay reveal</button>
          <Link href="/" className="btn">Back to certifiedmuggles</Link>
        </div>
        <div className="mt-4 flex justify-center"><ShareBar url={url} text={`An official notice concerning ${data.recipientName}.`} /></div>
        {footer}
      </div>
    );
  }

  return (
    <div className="stage" data-phase={phase} data-lite={simple}>
      {announce}
      <noscript>
        <div className="revealed" style={{ position: "absolute", inset: 0, overflow: "auto", zIndex: 40 }}><Certificate data={data} /></div>
      </noscript>
      <div className="stage-ui">
        {soundButton}
        <button type="button" className="btn" onClick={skip}>Skip</button>
      </div>
      {size && (
        <>
          <motion.div className="layer" style={{ visibility: exteriorShown }}>
            <motion.div className="world" style={{ transform: exteriorTransform }}><Exterior /></motion.div>
          </motion.div>
          <motion.div className="layer" style={{ opacity: roomOpacity, clipPath: roomClip, pointerEvents: phase === "journey" ? "none" : "auto" }}>
            <World size={size} t={t} open={open}>
              <Room />
              <Envelope step={step} ready={phase === "desk"} onOpen={openLetter} />
            </World>
          </motion.div>
          {!simple && <motion.div className="layer pointer-events-none" style={{ scale: caseScale, opacity: caseOpacity }}><Casement /></motion.div>}
          {!simple && <Motes count={14} />}
        </>
      )}
      {phase === "journey" && !simple && <motion.p className="caption" style={{ opacity: introOpacity }}>The Institute of Extraordinary Nonsense</motion.p>}
      {phase === "desk" && (
        <motion.p className="caption" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          An official correspondence awaits you.<br /><small className="text-base not-italic">Tap the envelope to break the seal</small>
        </motion.p>
      )}
      {phase === "unfolding" && (
        <motion.div className="unfold" initial={{ backgroundColor: "rgba(7,16,25,0)" }} animate={{ backgroundColor: "rgba(7,16,25,.88)" }}>
          <motion.div className="sheet" initial={{ scale: 0.3, y: "12vh", rotateX: 30 }} animate={{ scale: [0.3, 0.9, 1.15], y: "0vh", rotateX: 0 }} transition={{ duration: 1.6, ease: "easeInOut" }}>
            <motion.div className="fold" style={{ transformOrigin: "50% 100%" }} initial={{ rotateX: -178 }} animate={{ rotateX: 0 }} transition={{ delay: 0.35, duration: 0.6 }} />
            <div className="fold" />
            <motion.div className="fold" style={{ transformOrigin: "50% 0%" }} initial={{ rotateX: 178 }} animate={{ rotateX: 0 }} transition={{ delay: 0.75, duration: 0.6 }} />
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
