"use client";
import { motion } from "framer-motion";
import { EmblemMark } from "../Emblem";

/** step: 0 sealed, 1 seal cracked, 2 flap open, 3 parchment rising */
export function Envelope({ step, onOpen, ready }: { step: number; ready: boolean; onOpen: () => void }) {
  const half = (side: -1 | 1) => (
    <motion.svg
      viewBox="0 0 100 100" className="absolute inset-0"
      style={{ clipPath: side < 0 ? "polygon(0 0,55% 0,43% 35%,56% 60%,46% 100%,0 100%)" : "polygon(55% 0,100% 0,100% 100%,46% 100%,56% 60%,43% 35%)" }}
      animate={step >= 1 ? { x: side * 16, y: 8, rotate: side * 14, opacity: step >= 2 ? 0 : 1 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 14 }}
    >
      <path d="M50 1c9 0 12 7 20 9s17 6 18 15 11 15 11 25-9 15-11 24-9 16-19 17-10 8-19 8-13-7-22-9-17-7-17-16S0 60 1 50s9-14 11-23 8-16 18-17 11-9 20-9z" fill="#8e2a22" />
      <g transform="translate(14 14) scale(.72)"><EmblemMark color="#e8a79a" /></g>
    </motion.svg>
  );
  return (
    <button type="button" className={`envelope ${step === 0 && ready ? "glow" : ""}`} onClick={onOpen} disabled={!ready} aria-label="Open the sealed letter">
      <span className="env-back" />
      <motion.span className="env-letter" animate={{ y: step >= 3 ? -150 : 0 }} transition={{ duration: 0.9, ease: "easeOut" }} style={{ zIndex: 1 }} />
      <svg className="env-front" viewBox="0 0 360 230" style={{ zIndex: 2 }}>
        <path d="M0 0l180 132L0 230z" fill="#dcc796" />
        <path d="M360 0L180 132l180 98z" fill="#d6c08c" />
        <path d="M0 230l180-112 180 112z" fill="#e8d6a8" />
      </svg>
      <motion.span className="env-flap" animate={{ rotateX: step >= 2 ? 178 : 0 }} transition={{ duration: 0.7, ease: "easeInOut" }} style={{ zIndex: step >= 3 ? 0 : 3 }}>
        <svg viewBox="0 0 360 140" width="360" height="140"><path d="M0 0h360L180 140z" fill="#c9b17c" /><path d="M0 0l180 140L360 0" fill="none" stroke="#f3e6c0" strokeWidth="2" /></svg>
      </motion.span>
      <span className="env-seal" style={{ zIndex: 4 }}>{half(-1)}{half(1)}</span>
    </button>
  );
}
