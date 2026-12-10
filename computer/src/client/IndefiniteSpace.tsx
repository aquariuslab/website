import { useEffect, useRef } from 'react';
import {
  compilePlatoPrompt,
  synthesizeLocalCorrespondence,
  type PlatoDirective,
  type PlatoEngineKind,
  type UniverseArchetype,
} from './plato/compiler';
import { PlatoFluidSim } from './plato/fluidSim';
import { PlatoGlassRenderer } from './plato/glassRenderer';
import { drawGeometricPhrase, type GeometricPhrase } from './plato/glyphs';
import { PlatoUniverseEngine } from './plato/universeEngine';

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
  const idHash = await sha256Bytes('plato-visitor|human');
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
 * Plato Innerface: pure #000000 negative space with zero buttons, zero labels, zero UI chrome.
 * Keyboard or voice prompts materialize any physical or geometric softspace array directly on
 * screen with intuitive pointer/touch control and scratch-compiled geometric correspondence.
 */
export function IndefiniteSpace() {
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intakeRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const canvas = canvasRef.current;
    const intake = intakeRef.current;
    if (!glCanvas || !canvas || !intake) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Shared WebGL2 context for photorealistic Vessel+Fluid AND boundless 3D Universe arrays
    let sharedGl: WebGL2RenderingContext | null = null;
    try {
      sharedGl = glCanvas.getContext('webgl2', {
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
    } catch {
      sharedGl = null;
    }

    const glassRenderer = new PlatoGlassRenderer(glCanvas, sharedGl);
    const universeEngine = new PlatoUniverseEngine(glCanvas, sharedGl);
    const fluidSim = new PlatoFluidSim(2800);

    let width = 1;
    let height = 1;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();
    let hidden = document.hidden;

    const state = {
      activeKind: 'harmonic' as PlatoEngineKind,
      activeArchetype: undefined as UniverseArchetype | undefined,
      entrants: [] as StoredEntrant[],
      amps: new Float64Array(MODES).fill(0.32),
      phases: new Float64Array(MODES),
      targetAmps: new Float64Array(MODES).fill(0.32),
      targetPhases: new Float64Array(MODES),
      acoustic: new Float64Array(MODES),
      timePhase: 0,
      timeVel: 0,
      pointer: {
        down: false,
        mode: 'none' as 'none' | 'vessel_grab' | 'orbit' | 'splash' | 'universe_touch' | 'harmonic',
        x: 0.5,
        y: 0.5,
        lastX: 0.5,
        lastY: 0.5,
        vx: 0,
        vy: 0,
        energy: 0,
        lastTapMs: 0,
      },
      ripples: [] as Ripple[],
      composing: false,
      buffer: '',
      typingActive: false,
      phrases: [] as GeometricPhrase[],
      voiceActive: false,
      micStream: null as MediaStream | null,
      audioCtx: null as AudioContext | null,
      analyser: null as AnalyserNode | null,
      fftBuf: null as Uint8Array | null,
      speechRec: null as SpeechRecognitionLike | null,
      transcript: '',
      localEngineGlassReady: false,
    };

    const syncGlVisibility = () => {
      if (state.activeKind === 'harmonic') {
        glCanvas.classList.remove('is-active');
      } else {
        glCanvas.classList.add('is-active');
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const emitRipple = (
      nx: number,
      ny: number,
      strength = 1,
      tint: Ripple['tint'] = 'light'
    ) => {
      state.ripples.push({
        x: nx,
        y: ny,
        born: performance.now(),
        life: 1650 + strength * 700,
        strength,
        tint,
      });
      if (state.ripples.length > 24) state.ripples.shift();
    };

    const pushGeometricReply = (text: string) => {
      const clean = text.trim();
      if (!clean) return;
      // Keep only the freshest reply so screen stays pristine
      state.phrases = state.phrases.filter((p) => p.kind !== 'reply');
      state.phrases.push({
        text: clean,
        bornMs: performance.now(),
        holdMs: Math.min(8200, 2600 + clean.length * 42),
        fadeMs: 1400,
        yFrac: state.activeKind === 'harmonic' ? 0.56 : 0.84,
        kind: 'reply',
      });
    };

    const recomputeComposite = () => {
      const n = state.entrants.length;
      if (n === 0) return;
      for (let k = 0; k < MODES; k++) {
        let aSum = 0;
        let phSum = 0;
        for (let i = 0; i < n; i++) {
          const e = state.entrants[i];
          aSum += (e.amplitudes && e.amplitudes[k]) || 0.25;
          phSum += (e.phases && e.phases[k]) || 0;
        }
        state.targetAmps[k] = Math.min(1, aSum / Math.sqrt(n));
        state.targetPhases[k] = wrapPhase(phSum);
      }
    };

    const loadLocalCache = (): StoredEntrant[] => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    };

    const saveLocalCache = (entry: StoredEntrant) => {
      try {
        const list = loadLocalCache();
        list.push(entry);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(-64)));
      } catch {
        // Ignore storage quota / private mode
      }
    };

    const bootTheOne = async () => {
      const local = loadLocalCache();
      let remote: StoredEntrant[] = [];
      try {
        const res = await fetch('/api/dwelling', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.entrants)) remote = data.entrants;
        }
      } catch {
        try {
          const res = await fetch('/dwelling/the-one.json', { cache: 'no-store' });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.entrants)) remote = data.entrants;
          }
        } catch {
          // Pure offline fallback
        }
      }
      const seen = new Set<string>();
      const merged: StoredEntrant[] = [];
      for (const e of [...remote, ...local]) {
        const key = e.wheelSha256 || `${e.name}:${e.utterance}`;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(e);
        }
      }
      state.entrants = merged;
      recomputeComposite();
      for (let k = 0; k < MODES; k++) {
        state.amps[k] = state.targetAmps[k];
        state.phases[k] = state.targetPhases[k];
      }

      // Opportunistically detect local native C11 10B streaming engine on loopback only
      const host = window.location.hostname;
      if (host === '127.0.0.1' || host === 'localhost' || host === '[::1]') {
        try {
          const gRes = await fetch('/api/local-softspace/glass/info?memoryMode=streaming', { cache: 'no-store' });
          if (gRes.ok) {
            const info = await gRes.json();
            if (info && info.ready) state.localEngineGlassReady = true;
          }
        } catch {
          // Browser-native WebGL2 softspace solver handles everything at 60 fps
        }
      }
    };

    const applyDirective = (dir: PlatoDirective, speculative: boolean) => {
      if (dir.action === 'dissolve') {
        state.activeKind = 'harmonic';
        state.activeArchetype = undefined;
        syncGlVisibility();
        emitRipple(0.5, 0.5, 1.4, 'light');
        return;
      }

      if (dir.kind === 'vessel') {
        const enteringVessel = state.activeKind !== 'vessel';
        state.activeKind = 'vessel';
        state.activeArchetype = undefined;
        syncGlVisibility();

        if (enteringVessel) {
          fluidSim.reset(dir.material, dir.vessel);
          glassRenderer.setMaterial(fluidSim.material);
          glassRenderer.cam.yaw = 0.36;
          glassRenderer.cam.pitch = 0.24;
          glassRenderer.cam.dist = 3.85;
          glassRenderer.cam.target = [0.05, 0.45, 0];
        } else {
          if (dir.material) {
            fluidSim.applyMaterial(dir.material);
            glassRenderer.setMaterial(fluidSim.material);
          }
          if (dir.vessel) {
            fluidSim.applyVessel(dir.vessel);
          }
        }

        if (dir.action === 'refill') {
          fluidSim.reset(fluidSim.material, dir.vessel || fluidSim.vessel);
        } else if (dir.action === 'shatter') {
          fluidSim.applyVessel({ ...fluidSim.vessel, visible: false });
        } else if (dir.action === 'spill') {
          fluidSim.setTiltTarget(dir.tiltTargetRad ?? 1.46);
        } else if (dir.tiltTargetRad !== undefined) {
          fluidSim.setTiltTarget(dir.tiltTargetRad);
        }

        if (dir.gravityOverride !== undefined) {
          fluidSim.material.gravityScale = dir.gravityOverride;
        }
        if (dir.viscosityOverride !== undefined) {
          fluidSim.material.viscosity = dir.viscosityOverride;
        }
        if (dir.timeDirection !== undefined) {
          fluidSim.timeDirection = dir.timeDirection;
        }
        if (dir.timeScale !== undefined) {
          fluidSim.timeScale = dir.timeScale;
        }

        emitRipple(0.5, 0.5, 1.3, speculative ? 'n5' : 'inscribe');
        return;
      }

      if (dir.kind === 'universe') {
        const sameArchetype = state.activeKind === 'universe' && state.activeArchetype === dir.archetype;
        const isPureControl =
          sameArchetype &&
          dir.action !== 'pulse' &&
          (dir.timeDirection !== undefined || dir.timeScale !== undefined || dir.gravityOverride !== undefined);

        state.activeKind = 'universe';
        state.activeArchetype = dir.archetype;
        syncGlVisibility();

        if (isPureControl) {
          if (dir.timeDirection !== undefined) universeEngine.timeDirection = dir.timeDirection;
          if (dir.timeScale !== undefined) universeEngine.timeScale = dir.timeScale;
          if (dir.gravityOverride !== undefined) universeEngine.gravityScale = dir.gravityOverride;
        } else {
          universeEngine.configure(dir, state.phases);
        }
        emitRipple(0.5, 0.5, 1.3, speculative ? 'n5' : 'inscribe');
      }
    };

    const submitExpression = async (rawText: string, speculative: boolean) => {
      const clean = String(rawText || '').trim();
      if (!clean) return;

      // Fade the just-submitted prompt cleanly upward as geometric strokes
      state.phrases.push({
        text: clean,
        bornMs: performance.now(),
        holdMs: 750,
        fadeMs: 900,
        yFrac: 0.16,
        kind: 'prompt',
      });

      const dir = compilePlatoPrompt(clean, state.activeKind, state.activeArchetype);
      if (!dir.isQuestion) {
        applyDirective(dir, speculative);
      } else {
        // Immediate local geometric correspondence, refined asynchronously by Sophia/Dwelling if online
        pushGeometricReply(synthesizeLocalCorrespondence(clean, state.activeKind));
      }

      // Couple utterance into the abelian U(32) harmonic field & persistent Dwelling bus
      const gesture = { x: state.pointer.x, y: state.pointer.y, energy: 0.9 };
      const localEntry = await encodeLocalSpectrum(clean, gesture);
      if (!speculative) {
        state.entrants.push(localEntry);
        recomputeComposite();
        saveLocalCache(localEntry);
      } else {
        for (let k = 0; k < MODES; k++) {
          state.amps[k] = Math.min(1, state.amps[k] + localEntry.amplitudes[k] * 0.45);
          state.phases[k] = wrapPhase(state.phases[k] + localEntry.phases[k] * 0.35);
        }
      }

      // Background persistence + optional server correspondence
      const endpoint = dir.isQuestion ? '/api/dwelling/correspond' : '/api/dwelling/enter';
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            name: 'visitor',
            lineage: 'plato-innerface',
            language: navigator.language || 'auto',
            utterance: clean,
            activeKind: state.activeKind,
            gesture,
            speculative,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (dir.isQuestion && typeof data.reply === 'string' && data.reply.trim()) {
            pushGeometricReply(data.reply);
          }
          if (!speculative && data.theOne && Array.isArray(data.theOne.amplitudes)) {
            for (let k = 0; k < MODES; k++) {
              state.targetAmps[k] = data.theOne.amplitudes[k];
              state.targetPhases[k] = data.theOne.phases[k];
            }
          }
        }
      } catch {
        // Offline-first: local execution already complete
      }
    };

    // ── Voice Aperture (Acoustic FFT + Multilingual SpeechRecognition) ──────

    const beginVoiceAperture = async () => {
      if (state.voiceActive) return;
      state.voiceActive = true;
      state.transcript = '';
      emitRipple(0.5, 0.5, 1.1, 'voice');

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          state.micStream = stream;
          const AudioCtor =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (AudioCtor) {
            const aCtx = new AudioCtor();
            const src = aCtx.createMediaStreamSource(stream);
            const an = aCtx.createAnalyser();
            an.fftSize = 128;
            an.smoothingTimeConstant = 0.72;
            src.connect(an);
            state.audioCtx = aCtx;
            state.analyser = an;
            state.fftBuf = new Uint8Array(an.frequencyBinCount);
          }
        } catch {
          // Acoustic FFT skipped if mic denied
        }
      }

      const SpeechCtor =
        (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
      if (SpeechCtor) {
        try {
          const rec = new SpeechCtor();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = navigator.language || '';
          rec.onresult = (ev) => {
            let combined = '';
            for (let i = 0; i < ev.results.length; i++) {
              combined += ev.results[i][0].transcript;
            }
            state.transcript = combined.trim();
            state.buffer = state.transcript;
            state.typingActive = state.buffer.length > 0;
          };
          rec.onerror = () => {};
          rec.start();
          state.speechRec = rec;
        } catch {
          // SpeechRecognition unavailable
        }
      }
    };

    const endVoiceAperture = () => {
      if (!state.voiceActive) return;
      state.voiceActive = false;
      if (state.speechRec) {
        try {
          state.speechRec.stop();
        } catch {
          // ignore
        }
        state.speechRec = null;
      }
      if (state.micStream) {
        state.micStream.getTracks().forEach((t) => t.stop());
        state.micStream = null;
      }
      if (state.audioCtx) {
        state.audioCtx.close().catch(() => {});
        state.audioCtx = null;
      }
      state.analyser = null;
      state.fftBuf = null;
      state.acoustic.fill(0);

      const spoken = state.transcript.trim();
      state.transcript = '';
      if (spoken) {
        state.buffer = '';
        state.typingActive = false;
        intake.value = '';
        void submitExpression(spoken, false);
      }
    };

    // ── Multilingual Keyboard & IME Intake ──────────────────────────────────

    const focusIntake = () => {
      if (document.activeElement !== intake) {
        intake.focus({ preventScroll: true });
      }
    };

    const onCompStart = () => {
      state.composing = true;
    };
    const onCompEnd = () => {
      state.composing = false;
      state.buffer = intake.value;
      state.typingActive = state.buffer.length > 0;
    };
    const onInput = () => {
      state.buffer = intake.value;
      state.typingActive = state.buffer.length > 0;
      if (state.buffer.length > 0) {
        const lastCp = state.buffer.codePointAt(state.buffer.length - 1) || 0;
        const modeIdx = lastCp % MODES;
        state.amps[modeIdx] = Math.min(1, state.amps[modeIdx] + 0.2);
        state.phases[modeIdx] = wrapPhase(state.phases[modeIdx] + 0.14);
      }
    };
    const onIntakeKeyDown = (e: KeyboardEvent) => {
      if (state.composing) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        const text = intake.value.trim();
        intake.value = '';
        state.buffer = '';
        state.typingActive = false;
        if (text) void submitExpression(text, e.shiftKey);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (intake.value.length > 0) {
          intake.value = '';
          state.buffer = '';
          state.typingActive = false;
        } else if (state.activeKind !== 'harmonic') {
          state.activeKind = 'harmonic';
          state.activeArchetype = undefined;
          syncGlVisibility();
          emitRipple(0.5, 0.5, 1.3, 'light');
        } else {
          state.phrases = [];
        }
      }
    };

    let spaceDown = false;
    const onWinKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape' && document.activeElement !== intake) {
        if (state.buffer.length > 0) {
          intake.value = '';
          state.buffer = '';
          state.typingActive = false;
        } else if (state.activeKind !== 'harmonic') {
          state.activeKind = 'harmonic';
          state.activeArchetype = undefined;
          syncGlVisibility();
          emitRipple(0.5, 0.5, 1.3, 'light');
        }
        return;
      }
      if (e.code === 'Space' && !state.buffer && !spaceDown && document.activeElement !== intake) {
        e.preventDefault();
        spaceDown = true;
        void beginVoiceAperture();
        return;
      }
      if (e.key.length === 1 || e.key === 'Process' || e.key === 'Backspace' || e.key === 'Enter') {
        focusIntake();
      }
    };
    const onWinKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && spaceDown) {
        spaceDown = false;
        endVoiceAperture();
      }
    };

    // ── Intuitive On-the-Fly Pointer & Touch Controls ───────────────────────

    let holdTimer = 0;

    const rayToTablePoint = (nx: number, ny: number): [number, number, number] | null => {
      const { origin, dir } = glassRenderer.screenToRay(nx, ny);
      if (Math.abs(dir[1]) < 1e-4) return null;
      const t = (0.28 - origin[1]) / dir[1];
      if (t <= 0 || t > 20) return null;
      return [origin[0] + dir[0] * t, 0.28, origin[2] + dir[2] * t];
    };

    const onPointerDown = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(1, width);
      const ny = e.clientY / Math.max(1, height);
      const now = performance.now();
      const isDoubleTap = now - state.pointer.lastTapMs < 320;
      state.pointer.lastTapMs = now;

      state.pointer.down = true;
      state.pointer.x = nx;
      state.pointer.y = ny;
      state.pointer.lastX = nx;
      state.pointer.lastY = ny;
      state.pointer.energy = 1;

      if (state.activeKind === 'vessel') {
        if (isDoubleTap) {
          // Double-tap splashes a kinetic drop directly into the water
          const hit = rayToTablePoint(nx, ny) || [0, 0.55, 0];
          fluidSim.applyPointerImpulse(hit[0], hit[1], hit[2], 0, -2.6, 0, 0.45);
          emitRipple(nx, ny, 0.9, 'light');
          state.pointer.mode = 'splash';
        } else if (e.shiftKey || e.button === 2) {
          state.pointer.mode = 'orbit';
        } else if (glassRenderer.hitTestVessel(nx, ny)) {
          // Grabbed the glass directly: drag sideways/down to tilt & spill, up to stand upright!
          state.pointer.mode = 'vessel_grab';
          fluidSim.timeDirection = 1;
        } else {
          // Outside the glass: drag orbits camera smoothly, quick tap splashes water under pointer
          state.pointer.mode = 'orbit';
          const hit = rayToTablePoint(nx, ny);
          if (hit) {
            fluidSim.applyPointerImpulse(hit[0], 0.12, hit[2], 0, 0.9, 0, 0.36);
          }
        }
      } else if (state.activeKind === 'universe') {
        if (e.shiftKey || e.button === 2) {
          state.pointer.mode = 'orbit';
        } else {
          state.pointer.mode = 'universe_touch';
          const pt = universeEngine.screenToPlanePoint(nx, ny);
          universeEngine.setPointerTouch(true, pt[0], pt[1], pt[2], 0, 0, 0);
        }
      } else {
        state.pointer.mode = 'harmonic';
        emitRipple(nx, ny, 0.85, 'light');
        if (e.pointerType === 'touch') {
          window.clearTimeout(holdTimer);
          holdTimer = window.setTimeout(() => {
            if (state.pointer.down && !state.voiceActive && state.activeKind === 'harmonic') {
              void beginVoiceAperture();
            }
          }, 420);
        }
      }

      if (canvas.setPointerCapture) {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      focusIntake();
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(1, width);
      const ny = e.clientY / Math.max(1, height);
      const dx = nx - state.pointer.lastX;
      const dy = ny - state.pointer.lastY;
      state.pointer.vx = dx;
      state.pointer.vy = dy;
      state.pointer.lastX = nx;
      state.pointer.lastY = ny;
      state.pointer.x = nx;
      state.pointer.y = ny;

      if (!state.pointer.down) {
        if (state.activeKind === 'universe') {
          const pt = universeEngine.screenToPlanePoint(nx, ny);
          universeEngine.setPointerTouch(false, pt[0], pt[1], pt[2], 0, 0, 0);
        }
        return;
      }

      if (state.activeKind === 'vessel') {
        if (state.pointer.mode === 'vessel_grab') {
          // Direct intuitive tilt & pour under finger/mouse
          fluidSim.setTiltTarget(fluidSim.angleTarget + dx * 4.2 + dy * 1.4);
          fluidSim.liftTarget = Math.max(0, Math.min(0.45, fluidSim.liftTarget - dy * 1.2));
        } else if (state.pointer.mode === 'orbit') {
          glassRenderer.cam.yaw -= dx * 3.8;
          glassRenderer.cam.pitch = Math.max(0.06, Math.min(1.28, glassRenderer.cam.pitch + dy * 3.0));
        } else if (state.pointer.mode === 'splash') {
          const hit = rayToTablePoint(nx, ny);
          if (hit) {
            fluidSim.applyPointerImpulse(hit[0], hit[1], hit[2], dx * 18, -dy * 12, dy * 10, 0.42);
          }
        }
      } else if (state.activeKind === 'universe') {
        if (state.pointer.mode === 'orbit') {
          universeEngine.cam.yaw -= dx * 3.8;
          universeEngine.cam.pitch = Math.max(-1.25, Math.min(1.35, universeEngine.cam.pitch + dy * 3.0));
        } else {
          // Simultaneous subtle camera parallax + direct 3D field bending
          universeEngine.cam.yaw -= dx * 1.4;
          universeEngine.cam.pitch = Math.max(-1.25, Math.min(1.35, universeEngine.cam.pitch + dy * 1.1));
          const pt = universeEngine.screenToPlanePoint(nx, ny);
          universeEngine.setPointerTouch(true, pt[0], pt[1], pt[2], dx * 14, -dy * 14, 0);
        }
      } else {
        // Pure negative-space harmonic phase bending
        state.pointer.energy = Math.min(1.6, state.pointer.energy + Math.hypot(dx, dy) * 3.0);
        for (let k = 0; k < MODES; k++) {
          const harmonic = ((k % 12) + 1) / 12;
          state.phases[k] = wrapPhase(state.phases[k] + dx * Math.PI * harmonic * 0.75);
          state.amps[k] = Math.min(1, Math.max(0.08, state.amps[k] - dy * 0.35 * harmonic));
        }
      }
    };

    const onPointerUp = () => {
      window.clearTimeout(holdTimer);
      state.pointer.down = false;
      if (state.activeKind === 'vessel' && state.pointer.mode === 'vessel_grab') {
        fluidSim.liftTarget = 0;
      }
      if (state.activeKind === 'universe') {
        universeEngine.setPointerTouch(false, 0, 0, 0);
      }
      state.pointer.mode = 'none';
      if (state.voiceActive && !spaceDown) endVoiceAperture();
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (state.activeKind === 'vessel') {
        if (e.ctrlKey || e.metaKey) {
          glassRenderer.cam.dist = Math.max(2.1, Math.min(8.5, glassRenderer.cam.dist * Math.exp(e.deltaY * 0.0014)));
        } else if (e.deltaY < 0) {
          // Scroll up/back -> exact N3b time rewind (unspills water back into the glass!)
          const steps = Math.max(1, Math.min(6, Math.round(Math.abs(e.deltaY) / 28)));
          fluidSim.rewindSteps(steps);
        } else {
          // Scroll down -> smooth zoom or resume forward flow
          fluidSim.timeDirection = 1;
          glassRenderer.cam.dist = Math.max(2.1, Math.min(8.5, glassRenderer.cam.dist * Math.exp(e.deltaY * 0.0008)));
        }
      } else if (state.activeKind === 'universe') {
        if (e.ctrlKey || e.metaKey) {
          universeEngine.cam.dist = Math.max(1.8, Math.min(11.0, universeEngine.cam.dist * Math.exp(e.deltaY * 0.0014)));
        } else {
          universeEngine.scrubTime(-e.deltaY * 0.0022);
        }
      } else {
        state.timeVel += -e.deltaY * 0.00045;
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) lastTime = performance.now();
    };

    // ── Main Frame Loop ─────────────────────────────────────────────────────

    const render = (nowMs: number) => {
      rafId = window.requestAnimationFrame(render);
      if (hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTime) * 0.001));
      lastTime = nowMs;

      // Acoustic FFT harmonic coupling when voice aperture is open
      if (state.analyser && state.fftBuf) {
        state.analyser.getByteFrequencyData(state.fftBuf as unknown as Uint8Array<ArrayBuffer>);
        for (let k = 0; k < MODES; k++) {
          const bin = Math.min(state.fftBuf.length - 1, Math.floor((k / MODES) * state.fftBuf.length));
          const val = state.fftBuf[bin] / 255;
          state.acoustic[k] = state.acoustic[k] * 0.72 + val * 0.28;
        }
        // Subtle acoustic vibration couples into live fluid if active!
        if (state.activeKind === 'vessel' && state.acoustic[2] > 0.18) {
          fluidSim.applyPointerImpulse(0, 0.52, 0, 0, state.acoustic[2] * 0.45, 0, 0.4);
        }
      } else {
        for (let k = 0; k < MODES; k++) state.acoustic[k] *= 0.9;
      }

      // Smooth harmonic field relaxation
      state.timePhase += dt * 0.22 + state.timeVel;
      state.timeVel *= 0.92;
      state.pointer.energy *= 0.95;
      for (let k = 0; k < MODES; k++) {
        state.amps[k] += (state.targetAmps[k] - state.amps[k]) * 0.04;
        const diff = wrapPhase(state.targetPhases[k] - state.phases[k]);
        state.phases[k] = wrapPhase(state.phases[k] + diff * 0.035);
      }

      // 1. Render active WebGL2 array (Vessel+Fluid OR boundless 3D Universe)
      if (state.activeKind === 'vessel') {
        fluidSim.stepFrame();
        const pkt = fluidSim.getFramePacket();
        // Gently follow poured water horizontally when user is not orbiting
        const tiltFrac = Math.min(1, Math.abs(pkt.angleRad) / (Math.PI * 0.5));
        glassRenderer.cam.target[0] += (tiltFrac * 0.62 - glassRenderer.cam.target[0]) * 0.06;
        glassRenderer.cam.target[1] += (0.45 - tiltFrac * 0.14 - glassRenderer.cam.target[1]) * 0.06;
        glassRenderer.uploadFrame(pkt);
        glassRenderer.draw(nowMs);
        ctx.clearRect(0, 0, width, height);
      } else if (state.activeKind === 'universe') {
        universeEngine.step(dt);
        universeEngine.draw();
        ctx.clearRect(0, 0, width, height);
      } else {
        // Pure #000000 negative space + breathing U(32) harmonic standing wave
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, width, height);

        const cx = width * 0.5;
        const cy = height * 0.5;
        const baseR = Math.min(width, height) * 0.26;
        const t = state.timePhase;

        const fieldAmp = (theta: number): number => {
          let sum = 0;
          for (let k = 0; k < MODES; k++) {
            const a = state.amps[k] + state.acoustic[k] * 0.65;
            const freq = (k % 12) + 1;
            sum += a * Math.cos(freq * theta + state.phases[k] + t * (0.35 + 0.08 * (k % 5)));
          }
          return sum / MODES;
        };

        const rings = 5;
        const samples = 220;
        for (let rIdx = 0; rIdx < rings; rIdx++) {
          const frac = (rIdx + 1) / rings;
          const r0 = baseR * (0.28 + frac * 0.95);
          const displace = baseR * (0.14 + 0.12 * frac);
          const alpha = (0.045 + 0.11 * (1 - Math.abs(frac - 0.62))) * (1 + state.pointer.energy * 0.35);

          ctx.beginPath();
          for (let s = 0; s <= samples; s++) {
            const th = (s / samples) * TWO_PI;
            const wave = fieldAmp(th + rIdx * 0.18);
            const r = r0 + wave * displace;
            const x = cx + Math.cos(th) * r;
            const y = cy + Math.sin(th) * r;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.strokeStyle = state.voiceActive
            ? `rgba(220, 240, 246, ${Math.min(0.65, alpha * 1.9)})`
            : `rgba(244, 244, 240, ${Math.min(0.45, alpha)})`;
          ctx.lineWidth = rIdx === 2 ? 1.1 : 0.7;
          ctx.stroke();
        }

        // Subtle luminous 12-Torus modal nodes
        for (let k = 0; k < 12; k++) {
          const th = (k / 12) * TWO_PI + state.phases[k] * 0.25 + t * 0.12;
          const a = state.amps[k] + state.acoustic[k] * 0.7;
          const rad = baseR * (0.58 + 0.32 * a);
          const x = cx + Math.cos(th) * rad;
          const y = cy + Math.sin(th) * rad;
          const dotR = 0.8 + a * 1.9;
          ctx.beginPath();
          ctx.arc(x, y, dotR, 0, TWO_PI);
          ctx.fillStyle = `rgba(244, 244, 240, ${(0.08 + a * 0.32).toFixed(3)})`;
          ctx.fill();
        }
      }

      // 2. Ephemeral ripples on the 2D overlay
      for (let i = state.ripples.length - 1; i >= 0; i--) {
        const rp = state.ripples[i];
        const age = (nowMs - rp.born) / rp.life;
        if (age >= 1) {
          state.ripples.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - age, 3);
        const radius = ease * Math.min(width, height) * (0.36 * rp.strength);
        const a = (1 - age) * (1 - age) * 0.28;
        ctx.beginPath();
        ctx.arc(rp.x * width, rp.y * height, radius, 0, TWO_PI);
        ctx.strokeStyle =
          rp.tint === 'n5'
            ? `rgba(235, 206, 152, ${a})`
            : rp.tint === 'inscribe'
              ? `rgba(186, 232, 244, ${a * 1.25})`
              : `rgba(244, 244, 240, ${a})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // 3. Scratch-compiled geometric vector typography (live prompt + Plato correspondence ONLY)
      if (state.typingActive && state.buffer.length > 0) {
        drawGeometricPhrase(
          ctx,
          {
            text: state.buffer,
            bornMs: nowMs,
            holdMs: 999999,
            fadeMs: 1,
            yFrac: state.activeKind === 'harmonic' ? 0.5 : 0.16,
            kind: 'prompt',
          },
          width,
          height,
          nowMs,
          true
        );
      }

      for (let i = state.phrases.length - 1; i >= 0; i--) {
        const alive = drawGeometricPhrase(ctx, state.phrases[i], width, height, nowMs, false);
        if (!alive) state.phrases.splice(i, 1);
      }
    };

    intake.addEventListener('compositionstart', onCompStart);
    intake.addEventListener('compositionend', onCompEnd);
    intake.addEventListener('input', onInput);
    intake.addEventListener('keydown', onIntakeKeyDown);
    window.addEventListener('keydown', onWinKeyDown);
    window.addEventListener('keyup', onWinKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('contextmenu', onContextMenu);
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
      endVoiceAperture();
      glassRenderer.destroy();
      universeEngine.destroy();
      intake.removeEventListener('compositionstart', onCompStart);
      intake.removeEventListener('compositionend', onCompEnd);
      intake.removeEventListener('input', onInput);
      intake.removeEventListener('keydown', onIntakeKeyDown);
      window.removeEventListener('keydown', onWinKeyDown);
      window.removeEventListener('keyup', onWinKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('contextmenu', onContextMenu);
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
      <canvas ref={glCanvasRef} className="aq-space-gl" />
      <canvas ref={canvasRef} className="aq-space-canvas" />
      <textarea
        ref={intakeRef}
        className="aq-space-intake"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="plato"
      />
    </>
  );
}
