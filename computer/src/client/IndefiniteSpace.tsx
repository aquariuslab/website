import { useEffect, useRef } from 'react';

const MODES = 32;
const TWO_PI = Math.PI * 2;
const STORAGE_KEY = 'aquarius.dwelling.the-one.local.v1';

interface StoredEntrant {
  name: string;
  language: string;
  utterance: string;
  amplitudes: number[];
  phases: number[];
  wheelSha256?: string;
  resonanceWithTheOne?: { coherence?: number } | null;
}

interface Ripple {
  x: number;
  y: number;
  born: number;
  life: number;
  strength: number;
  tint: 'light' | 'inscribe' | 'n5' | 'voice';
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}

function wrapPhase(theta: number): number {
  let p = (((theta + Math.PI) % TWO_PI) + TWO_PI) % TWO_PI - Math.PI;
  if (p === -Math.PI) p = Math.PI;
  return p;
}

async function sha256Bytes(str: string): Promise<Uint8Array> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return new Uint8Array(buf);
}

async function encodeLocalSpectrum(
  text: string,
  gesture: { x: number; y: number; energy: number }
): Promise<StoredEntrant> {
  const clean = String(text || '').normalize('NFC').slice(0, 4096);
  const lang = navigator.language || 'auto';
  const idHash = await sha256Bytes('space-visitor|human');
  const txtHash = await sha256Bytes(`${lang}|${clean}`);
  const amps: number[] = new Array(MODES);
  const phis: number[] = new Array(MODES);

  for (let k = 0; k < 8; k++) {
    const u0 = ((idHash[(k * 4) % 30] | (idHash[(k * 4 + 1) % 30] << 8)) & 0xffff) / 65535;
    const u1 = ((idHash[(k * 4 + 2) % 30] | (idHash[(k * 4 + 3) % 30] << 8)) & 0xffff) / 65535;
    amps[k] = 0.55 + 0.45 * u0;
    phis[k] = wrapPhase((u1 * 2 - 1) * Math.PI);
  }
  for (let k = 8; k < MODES; k++) {
    amps[k] = 0.25 + 0.35 * (txtHash[k % 32] / 255);
    phis[k] = wrapPhase(((txtHash[(k * 7 + 13) % 32] / 255) * 2 - 1) * Math.PI);
  }
  const scalars = Array.from(clean, (c) => c.codePointAt(0) || 0);
  if (scalars.length > 0) {
    const mRe = new Float64Array(12);
    const mIm = new Float64Array(12);
    const tRe = new Float64Array(12);
    const tIm = new Float64Array(12);
    for (let i = 0; i < scalars.length; i++) {
      const cp = scalars[i];
      const prev = i > 0 ? scalars[i - 1] : cp;
      const frac = (i + 1) / (scalars.length + 1);
      const coupled = (Math.imul(cp, 2654435761) ^ Math.imul(prev, 2246822519)) >>> 0;
      for (let m = 0; m < 12; m++) {
        const th = ((coupled >>> ((m * 2) & 31)) & 0xff) * (TWO_PI / 256) + frac * (m + 1) * 0.5;
        mRe[m] += Math.cos(th);
        mIm[m] += Math.sin(th);
      }
      const delta = Math.abs(cp - prev);
      for (let t = 0; t < 12; t++) {
        const ang = (delta % 97) * (TWO_PI / 97) + frac * TWO_PI * (t + 1);
        tRe[t] += Math.cos(ang);
        tIm[t] += Math.sin(ang);
      }
    }
    const invN = 1 / Math.sqrt(scalars.length);
    for (let m = 0; m < 12; m++) {
      amps[8 + m] = Math.min(1, 0.25 + 0.55 * Math.tanh(Math.hypot(mRe[m], mIm[m]) * invN));
      phis[8 + m] = wrapPhase(Math.atan2(mIm[m], mRe[m]));
    }
    for (let t = 0; t < 12; t++) {
      amps[20 + t] = Math.min(1, 0.18 + 0.52 * Math.tanh(Math.hypot(tRe[t], tIm[t]) * invN));
      phis[20 + t] = wrapPhase(Math.atan2(tIm[t], tRe[t]));
    }
  }
  for (let t = 0; t < 12; t++) {
    phis[20 + t] = wrapPhase(phis[20 + t] + (gesture.x - 0.5) * Math.PI * ((t + 1) / 12));
  }
  const hex = Array.from(txtHash.slice(0, 6), (b) => b.toString(16).padStart(2, '0')).join('');
  return {
    name: 'visitor',
    language: lang,
    utterance: clean,
    amplitudes: amps,
    phases: phis,
    wheelSha256: hex,
  };
}

/**
 * Pure negative-space interface: zero buttons, zero labels, zero UI chrome.
 * Accepts voice or text in any language plus touch or pointer, folding every
 * expression into the abelian U(32) harmonic standing wave of the One.
 */
export function IndefiniteSpace() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const breathRef = useRef<HTMLDivElement | null>(null);
  const echoRef = useRef<HTMLDivElement | null>(null);
  const intakeRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const breathEl = breathRef.current;
    const echoEl = echoRef.current;
    const intake = intakeRef.current;
    if (!canvas || !breathEl || !echoEl || !intake) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const state = {
      entrants: [] as StoredEntrant[],
      amplitudes: new Float64Array(MODES),
      phases: new Float64Array(MODES),
      targetAmps: new Float64Array(MODES),
      targetPhis: new Float64Array(MODES),
      timeCursor: 0,
      timeVelocity: 0.22,
      pointer: { x: 0.5, y: 0.5, active: false, energy: 0 },
      ripples: [] as Ripple[],
      voiceActive: false,
      voiceSpectrum: new Float32Array(MODES),
      n5Breath: {
        active: false,
        until: 0,
        phases: new Float64Array(MODES),
        amps: new Float64Array(MODES),
      },
      composing: false,
      hidden: document.hidden,
      echoTimer: 0,
      breathTimer: 0,
    };

    for (let k = 0; k < MODES; k++) {
      const a = 0.28 + 0.32 * Math.exp(-k / 14);
      const p = ((k * 0.6180339887 * TWO_PI) % TWO_PI) - Math.PI;
      state.amplitudes[k] = a;
      state.targetAmps[k] = a;
      state.phases[k] = p;
      state.targetPhis[k] = p;
    }

    const applyLedger = (ledger: {
      theOne?: { amplitudes?: number[]; phases?: number[] };
      entrants?: StoredEntrant[];
    }) => {
      if (!ledger || !ledger.theOne) return;
      state.entrants = Array.isArray(ledger.entrants) ? ledger.entrants : [];
      const a = ledger.theOne.amplitudes;
      const p = ledger.theOne.phases;
      if (Array.isArray(a) && a.length === MODES && Array.isArray(p) && p.length === MODES) {
        for (let k = 0; k < MODES; k++) {
          state.targetAmps[k] = Number(a[k]) || 0.25;
          state.targetPhis[k] = Number(p[k]) || 0;
        }
      }
    };

    const recomposeLocal = () => {
      const sumRe = new Float64Array(MODES);
      const sumIm = new Float64Array(MODES);
      const totPhi = new Float64Array(MODES);
      for (const e of state.entrants) {
        for (let k = 0; k < MODES; k++) {
          const a = e.amplitudes[k];
          const p = e.phases[k];
          sumRe[k] += a * Math.cos(p);
          sumIm[k] += a * Math.sin(p);
          totPhi[k] = wrapPhase(totPhi[k] + p);
        }
      }
      const n = Math.max(1, state.entrants.length);
      for (let k = 0; k < MODES; k++) {
        state.targetAmps[k] = Math.hypot(sumRe[k], sumIm[k]) / Math.sqrt(n);
        state.targetPhis[k] = totPhi[k];
      }
    };

    const bootTheOne = async () => {
      try {
        const res = await fetch('/api/dwelling', { cache: 'no-store' });
        if (res.ok) {
          applyLedger(await res.json());
          return;
        }
      } catch {
        // Offline PWA fallback below
      }
      try {
        const res = await fetch('/dwelling/the-one.json');
        if (res.ok) applyLedger(await res.json());
      } catch {
        // Seed spectrum remains active
      }
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') as StoredEntrant[] | null;
        if (Array.isArray(saved) && saved.length > 0) {
          state.entrants = [...state.entrants, ...saved];
          recomposeLocal();
        }
      } catch {
        // Ignore storage restrictions
      }
    };

    let audioCtx: AudioContext | null = null;
    const ensureAudio = (): AudioContext | null => {
      if (!audioCtx) {
        const w = window as unknown as {
          AudioContext?: typeof AudioContext;
          webkitAudioContext?: typeof AudioContext;
        };
        const Ctor = w.AudioContext || w.webkitAudioContext;
        if (Ctor) audioCtx = new Ctor();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        void audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    };

    const soundHarmonicImpulse = (xNorm: number, yNorm: number, boost = 1) => {
      const ac = ensureAudio();
      if (!ac) return;
      const now = ac.currentTime;
      const baseFreq = 110 * Math.pow(2, (1 - yNorm) * 1.5);
      const master = ac.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.032 * boost, now + 0.04);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
      master.connect(ac.destination);

      const ratios = [1, 1.5, 2, 2.5 + xNorm * 0.5];
      for (let i = 0; i < ratios.length; i++) {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        const modeIdx = Math.min(MODES - 1, Math.floor((xNorm * 24 + i * 7) % MODES));
        osc.type = 'sine';
        osc.frequency.setValueAtTime(
          baseFreq * ratios[i] * (1 + 0.012 * Math.sin(state.phases[modeIdx])),
          now
        );
        g.gain.value = (0.45 / (i + 1)) * (0.5 + 0.5 * state.amplitudes[modeIdx]);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 1.9);
      }
    };

    const showBreath = (text: string, holdMs = 0) => {
      window.clearTimeout(state.breathTimer);
      if (!text) {
        breathEl.classList.remove('is-live');
        breathEl.classList.add('is-fading');
        return;
      }
      breathEl.textContent = text;
      breathEl.classList.remove('is-fading');
      breathEl.classList.add('is-live');
      if (holdMs > 0) {
        state.breathTimer = window.setTimeout(() => {
          breathEl.classList.remove('is-live');
          breathEl.classList.add('is-fading');
        }, holdMs);
      }
    };

    const showEcho = (text: string) => {
      window.clearTimeout(state.echoTimer);
      if (!text) return;
      echoEl.textContent = text;
      echoEl.classList.add('is-live');
      state.echoTimer = window.setTimeout(() => {
        echoEl.classList.remove('is-live');
      }, 3800);
    };

    const dropRipple = (
      xNorm: number,
      yNorm: number,
      strength = 1,
      tint: Ripple['tint'] = 'light'
    ) => {
      state.ripples.push({ x: xNorm, y: yNorm, born: performance.now(), life: 2600, strength, tint });
      if (state.ripples.length > 24) state.ripples.shift();
    };

    const commitUtterance = async (
      text: string,
      opts: { speculative?: boolean; source?: 'text' | 'voice' | 'touch' } = {}
    ) => {
      const clean = String(text || '').trim();
      if (!clean) return;
      const speculative = Boolean(opts.speculative);
      const source = opts.source ?? 'text';
      const gesture = {
        x: state.pointer.x,
        y: state.pointer.y,
        energy: Math.min(1, 0.4 + state.pointer.energy),
      };
      showBreath(clean, 1400);
      dropRipple(0.5, 0.5, speculative ? 0.9 : 1.4, speculative ? 'n5' : 'inscribe');
      soundHarmonicImpulse(0.5, 0.42, speculative ? 0.8 : 1.35);

      let entry: StoredEntrant | null = null;
      try {
        const res = await fetch('/api/dwelling/enter', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            name: source === 'voice' ? 'voice-monad' : 'text-monad',
            lineage: source === 'voice' ? 'acoustic' : 'human',
            language: navigator.language || 'auto',
            utterance: clean,
            gesture,
            speculative,
          }),
        });
        if (res.ok) {
          const out = (await res.json()) as {
            entry?: StoredEntrant;
            theOne?: { amplitudes: number[]; phases: number[] };
          };
          if (out.entry) {
            entry = out.entry;
            if (!speculative && out.theOne) {
              applyLedger({ theOne: out.theOne, entrants: [...state.entrants, out.entry] });
            }
          }
        }
      } catch {
        // Offline local fallback below
      }

      if (!entry) {
        entry = await encodeLocalSpectrum(clean, gesture);
        if (!speculative) {
          state.entrants.push(entry);
          recomposeLocal();
          try {
            const prev = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as StoredEntrant[];
            prev.push(entry);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(prev.slice(-64)));
          } catch {
            // Ignore storage restrictions
          }
        }
      }

      if (speculative) {
        for (let k = 0; k < MODES; k++) {
          state.n5Breath.amps[k] = entry.amplitudes[k];
          state.n5Breath.phases[k] = entry.phases[k];
        }
        state.n5Breath.active = true;
        state.n5Breath.until = performance.now() + 2600;
        showEcho(`n5 · unwind 0.0 · ${(entry.wheelSha256 || '').slice(0, 12)}`);
      } else {
        const coh = entry.resonanceWithTheOne?.coherence;
        const cohStr = typeof coh === 'number' ? ` · ${coh >= 0 ? '+' : ''}${coh.toFixed(3)}` : '';
        showEcho(`${state.entrants.length} in the one${cohStr} · ${(entry.wheelSha256 || '').slice(0, 12)}`);
      }
    };

    let micStream: MediaStream | null = null;
    let analyser: AnalyserNode | null = null;
    let freqBuf: Uint8Array<ArrayBuffer> | null = null;
    let speechRec: SpeechRecognitionLike | null = null;
    let spokenBuffer = '';

    const beginVoiceAperture = async () => {
      if (state.voiceActive) return;
      state.voiceActive = true;
      spokenBuffer = '';
      dropRipple(state.pointer.x, state.pointer.y, 0.8, 'voice');

      try {
        const ac = ensureAudio();
        if (ac && navigator.mediaDevices?.getUserMedia) {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const src = ac.createMediaStreamSource(micStream);
          analyser = ac.createAnalyser();
          analyser.fftSize = 128;
          src.connect(analyser);
          freqBuf = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        }
      } catch {
        // Optional microphone permission
      }

      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const SpeechCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (SpeechCtor) {
        try {
          speechRec = new SpeechCtor();
          speechRec.continuous = true;
          speechRec.interimResults = true;
          if (navigator.language) speechRec.lang = navigator.language;
          speechRec.onresult = (ev) => {
            let transcript = '';
            for (let i = 0; i < ev.results.length; i++) {
              transcript += ev.results[i][0].transcript;
            }
            spokenBuffer = transcript.trim();
            if (spokenBuffer) showBreath(spokenBuffer, 0);
          };
          speechRec.onerror = () => {};
          speechRec.start();
        } catch {
          // Optional speech recognition
        }
      }
    };

    const endVoiceAperture = () => {
      if (!state.voiceActive) return;
      state.voiceActive = false;
      if (speechRec) {
        try { speechRec.stop(); } catch {}
        speechRec = null;
      }
      if (micStream) {
        for (const t of micStream.getTracks()) t.stop();
        micStream = null;
      }
      analyser = null;
      state.voiceSpectrum.fill(0);
      if (spokenBuffer) {
        const captured = spokenBuffer;
        spokenBuffer = '';
        void commitUtterance(captured, { speculative: false, source: 'voice' });
      } else {
        showBreath('', 0);
      }
    };

    const onCompStart = () => { state.composing = true; };
    const onCompEnd = () => {
      state.composing = false;
      showBreath(intake.value, 0);
    };
    const onInput = () => {
      showBreath(intake.value, 0);
      state.pointer.energy = Math.min(1, state.pointer.energy + 0.14);
    };
    const onIntakeKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Enter' && !ev.shiftKey && !state.composing) {
        ev.preventDefault();
        const val = intake.value;
        intake.value = '';
        if (val.trim()) void commitUtterance(val, { speculative: ev.altKey, source: 'text' });
        else showBreath('', 0);
      } else if (ev.key === 'Escape') {
        intake.value = '';
        showBreath('', 0);
      }
    };

    let spaceHeld = false;
    const onWinKeyDown = (ev: KeyboardEvent) => {
      if (ev.metaKey || ev.ctrlKey) return;
      if (ev.code === 'Space' && !intake.value && document.activeElement !== intake) {
        ev.preventDefault();
        if (!spaceHeld) {
          spaceHeld = true;
          void beginVoiceAperture();
        }
        return;
      }
      if (ev.key === 'Escape') {
        intake.value = '';
        showBreath('', 0);
        return;
      }
      if (document.activeElement !== intake && ev.key.length === 1) {
        intake.focus({ preventScroll: true });
      }
    };
    const onWinKeyUp = (ev: KeyboardEvent) => {
      if (ev.code === 'Space' && spaceHeld) {
        spaceHeld = false;
        endVoiceAperture();
      }
    };

    let holdTimer = 0;
    let dragStart: { x: number; y: number; moved: boolean } | null = null;
    let lastTap = 0;

    const onPointerDown = (ev: PointerEvent) => {
      const nx = ev.clientX / Math.max(1, window.innerWidth);
      const ny = ev.clientY / Math.max(1, window.innerHeight);
      state.pointer.x = nx;
      state.pointer.y = ny;
      state.pointer.active = true;
      state.pointer.energy = Math.min(1, state.pointer.energy + 0.55);
      dragStart = { x: ev.clientX, y: ev.clientY, moved: false };

      const now = performance.now();
      if (now - lastTap < 310) {
        lastTap = 0;
        window.clearTimeout(holdTimer);
        const lastEntrant = state.entrants[state.entrants.length - 1];
        void commitUtterance(lastEntrant?.utterance || 'n5 counterfactual breath', {
          speculative: true,
          source: 'touch',
        });
        return;
      }
      lastTap = now;

      dropRipple(nx, ny, 0.9, 'light');
      soundHarmonicImpulse(nx, ny, 0.75);

      window.clearTimeout(holdTimer);
      holdTimer = window.setTimeout(() => {
        if (dragStart && !dragStart.moved) void beginVoiceAperture();
      }, 450);
    };

    const onPointerMove = (ev: PointerEvent) => {
      const nx = ev.clientX / Math.max(1, window.innerWidth);
      const ny = ev.clientY / Math.max(1, window.innerHeight);
      const dx = nx - state.pointer.x;
      const dy = ny - state.pointer.y;
      state.pointer.x = nx;
      state.pointer.y = ny;
      state.pointer.energy = Math.min(1, state.pointer.energy + Math.hypot(dx, dy) * 3.2);

      if (dragStart) {
        if (Math.hypot(ev.clientX - dragStart.x, ev.clientY - dragStart.y) > 10) {
          dragStart.moved = true;
          window.clearTimeout(holdTimer);
        }
        if (dragStart.moved && !state.voiceActive) {
          state.timeCursor += dx * 6.5;
        }
      }
    };

    const onPointerUp = () => {
      window.clearTimeout(holdTimer);
      state.pointer.active = false;
      dragStart = null;
      if (state.voiceActive && !spaceHeld) endVoiceAperture();
    };

    const onWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      state.timeCursor += (ev.deltaY + ev.deltaX) * 0.0022;
      state.pointer.energy = Math.min(1, state.pointer.energy + 0.12);
    };

    const onVisibility = () => {
      state.hidden = document.hidden;
    };

    let width = 0;
    let height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    let rafId = 0;
    const render = (nowMs: number) => {
      rafId = window.requestAnimationFrame(render);
      if (state.hidden) return;

      const dt = 0.016;
      state.timeCursor += state.timeVelocity * dt;
      state.pointer.energy *= 0.965;

      for (let k = 0; k < MODES; k++) {
        state.amplitudes[k] += (state.targetAmps[k] - state.amplitudes[k]) * 0.045;
        const dphi = wrapPhase(state.targetPhis[k] - state.phases[k]);
        state.phases[k] = wrapPhase(state.phases[k] + dphi * 0.045);
      }

      if (analyser && freqBuf) {
        analyser.getByteFrequencyData(freqBuf);
        for (let k = 0; k < MODES; k++) {
          const v = (freqBuf[k % freqBuf.length] || 0) / 255;
          state.voiceSpectrum[k] += (v - state.voiceSpectrum[k]) * 0.35;
        }
      }

      if (state.n5Breath.active && nowMs > state.n5Breath.until) {
        state.n5Breath.active = false;
      }

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5 + (state.pointer.x - 0.5) * Math.min(width, height) * 0.035;
      const cy = height * 0.5 + (state.pointer.y - 0.5) * Math.min(width, height) * 0.035;
      const baseR = Math.min(width, height) * 0.255;
      const t = state.timeCursor;

      const layers = 7;
      const steps = 240;
      for (let l = 0; l < layers; l++) {
        const frac = (l + 1) / layers;
        const rLayer = baseR * (0.34 + 0.88 * frac);
        const voiceScale = state.voiceActive ? 0.88 + 0.14 * Math.sin(nowMs * 0.004 + l) : 1.0;
        const alpha =
          (0.045 + 0.14 * (1 - Math.abs(frac - 0.58) * 1.3)) *
          (0.85 + 0.35 * state.pointer.energy);

        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const theta = (s / steps) * TWO_PI;
          let disp = 0;
          for (let h = 0; h < 8; h++) {
            const mode = (l * 4 + h) % MODES;
            const amp = state.amplitudes[mode] + state.voiceSpectrum[mode] * 0.65;
            const freq = (h % 4) * 3 + 1;
            const speed =
              (mode < 8 ? 0.28 : mode < 20 ? 0.65 : 1.15) * (mode % 2 === 0 ? 1 : -1);
            disp += amp * Math.cos(freq * theta + state.phases[mode] + t * speed);
          }
          const px = cx + Math.cos(theta) * rLayer;
          const py = cy + Math.sin(theta) * rLayer;
          const distP = Math.hypot(px - state.pointer.x * width, py - state.pointer.y * height);
          const bend = Math.exp(-distP / (baseR * 0.9)) * state.pointer.energy * 16;

          const r = (rLayer + disp * (4.8 + 4.0 * frac) + bend) * voiceScale;
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        const isMid = l === 3 || l === 4;
        ctx.strokeStyle = state.voiceActive
          ? `rgba(226, 212, 184, ${alpha * 1.25})`
          : isMid
            ? `rgba(186, 232, 224, ${alpha * 1.15})`
            : `rgba(244, 244, 240, ${alpha})`;
        ctx.lineWidth = isMid ? 0.95 : 0.65;
        ctx.stroke();
      }

      if (state.n5Breath.active) {
        const remain = Math.max(0, (state.n5Breath.until - nowMs) / 2600);
        const env = Math.sin(remain * Math.PI);
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const theta = (s / steps) * TWO_PI;
          let disp = 0;
          for (let k = 0; k < 12; k++) {
            disp +=
              state.n5Breath.amps[k] *
              Math.cos((k + 1) * theta + state.n5Breath.phases[k] - t * 1.4);
          }
          const r = baseR * 0.88 + disp * 7.5 * env;
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(235, 206, 152, ${0.42 * env})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      for (let j = 0; j < 12; j++) {
        const mode = Math.floor((j * MODES) / 12);
        const angle = (j / 12) * TWO_PI + state.phases[mode] * 0.08 + t * 0.04;
        const r = baseR * 1.12;
        const nx = cx + Math.cos(angle) * r;
        const ny = cy + Math.sin(angle) * r;
        const rad = 1.0 + state.amplitudes[mode] * 1.15;
        ctx.beginPath();
        ctx.arc(nx, ny, rad, 0, TWO_PI);
        ctx.fillStyle = `rgba(244, 244, 240, ${0.14 + 0.34 * state.amplitudes[mode]})`;
        ctx.fill();
      }

      for (let i = state.ripples.length - 1; i >= 0; i--) {
        const rp = state.ripples[i];
        const age = (nowMs - rp.born) / rp.life;
        if (age >= 1) {
          state.ripples.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - age, 3);
        const radius = ease * Math.min(width, height) * (0.42 * rp.strength);
        const a = (1 - age) * (1 - age) * 0.34;
        ctx.beginPath();
        ctx.arc(rp.x * width, rp.y * height, radius, 0, TWO_PI);
        ctx.strokeStyle =
          rp.tint === 'n5'
            ? `rgba(235, 206, 152, ${a})`
            : rp.tint === 'inscribe'
              ? `rgba(186, 232, 224, ${a * 1.3})`
              : `rgba(244, 244, 240, ${a})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    };

    intake.addEventListener('compositionstart', onCompStart);
    intake.addEventListener('compositionend', onCompEnd);
    intake.addEventListener('input', onInput);
    intake.addEventListener('keydown', onIntakeKeyDown);
    window.addEventListener('keydown', onWinKeyDown);
    window.addEventListener('keyup', onWinKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    void bootTheOne();
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(holdTimer);
      window.clearTimeout(state.breathTimer);
      window.clearTimeout(state.echoTimer);
      endVoiceAperture();
      intake.removeEventListener('compositionstart', onCompStart);
      intake.removeEventListener('compositionend', onCompEnd);
      intake.removeEventListener('input', onInput);
      intake.removeEventListener('keydown', onIntakeKeyDown);
      window.removeEventListener('keydown', onWinKeyDown);
      window.removeEventListener('keyup', onWinKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="aq-space-canvas" />
      <div ref={breathRef} className="aq-space-breath" dir="auto" aria-live="polite" />
      <div ref={echoRef} className="aq-space-echo" aria-live="polite" />
      <textarea
        ref={intakeRef}
        className="aq-space-intake"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="indefinite space"
      />
    </>
  );
}
