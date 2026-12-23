// All audio is synthesised here with the Web Audio API: no files, nothing borrowed.
export type Sound = ReturnType<typeof createSound>;

export function createSound() {
  let ctx: AudioContext | null = null;
  let master: GainNode;
  let noise: AudioBuffer;
  let muted = false;

  /** Must be called from a click or key press; browsers refuse audio otherwise. */
  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.8;
      master.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      ambience();
    }
    void ctx.resume();
  }

  function env(peak: number, at: number, attack: number, decay: number) {
    const g = ctx!.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    g.connect(master);
    return g;
  }

  function hiss(freq: number, q: number, peak: number, delay: number, attack: number, decay: number, sweepTo?: number) {
    if (!ctx) return;
    const at = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(freq, at);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, at + attack + decay);
    f.Q.value = q;
    src.connect(f).connect(env(peak, at, attack, decay));
    src.start(at, Math.random());
    src.stop(at + attack + decay + 0.05);
  }

  function tone(freq: number, peak: number, delay: number, decay: number, type: OscillatorType = "sine") {
    if (!ctx) return;
    const at = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.connect(env(peak, at, 0.01, decay));
    o.start(at);
    o.stop(at + decay + 0.1);
  }

  function ambience() {
    const c = ctx!;
    const bed = c.createGain();
    bed.gain.setValueAtTime(0, c.currentTime);
    bed.gain.linearRampToValueAtTime(1, c.currentTime + 3);
    bed.connect(master);
    const wind = c.createBufferSource();
    wind.buffer = noise;
    wind.loop = true;
    const low = c.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 320;
    const wg = c.createGain();
    wg.gain.value = 0.07;
    wind.connect(low).connect(wg).connect(bed);
    wind.start();
    for (const [f, v] of [[110, 0.02], [164.8, 0.012], [220.6, 0.008]]) {
      const o = c.createOscillator();
      o.frequency.value = f;
      const g = c.createGain();
      g.gain.value = v;
      o.connect(g).connect(bed);
      o.start();
    }
  }

  return {
    unlock,
    setMuted(m: boolean) {
      muted = m;
      if (ctx) master.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.05);
    },
    crack() {
      [0, 0.07, 0.11, 0.2].forEach((d, i) => hiss(2600 - i * 300, 1.2, 0.5 - i * 0.08, d, 0.002, 0.045));
      tone(130, 0.25, 0, 0.12, "triangle");
    },
    paper(delay = 0) {
      for (let i = 0; i < 7; i++) hiss(1500 + Math.random() * 3000, 0.7, 0.08 + Math.random() * 0.1, delay + i * 0.09, 0.02, 0.1);
    },
    open() { hiss(400, 0.8, 0.3, 0, 0.25, 0.4, 2400); },
    chime() {
      [587.3, 740, 880, 1174.7, 1480].forEach((f, i) => {
        tone(f, 0.11, i * 0.13, 2.2);
        tone(f * 2.76, 0.02, i * 0.13, 0.9);
      });
    },
    close() { void ctx?.close(); ctx = null; },
  };
}
