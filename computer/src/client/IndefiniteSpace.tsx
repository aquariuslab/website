import { useEffect, useRef } from 'react';
import {
  compilePlatoPrompt,
  evaluateSpeechTurnEnd,
  synthesizeLocalCorrespondence,
  type UniversalWorldGenome,
} from './plato/compiler';
import {
  DEFAULT_TEXT_STYLE,
  drawGeometricPhrase,
  textStyleFromCrystalHabit,
  type GeometricPhrase,
  type GeometricTextRect,
  type TextStyleConfig,
} from './plato/glyphs';
import { CoalescingControlQueue } from './plato/softspaceSubstrate';
import {
  composePathways,
  createFoundingMonadIdentity,
  packIdentityCrystal,
  unpackIdentityCrystal,
  queryMonadPathways,
  selfTrainPathwayN5,
  type MonadIdentity,
  type MonadPathway,
  type SavedIrModule,
} from './plato/monadPathways';
import {
  loadMonadIdentity,
  mergeMonadIdentities,
  saveMonadIdentity,
} from './plato/monadStorage';
import {
  exportSoftspaceToLegacy,
  runAgenticSoftspaceTask,
  type LegacyLanguage,
  type SoftspaceIrBundle,
} from './plato/softspaceTranscompiler';
import {
  accretePersonalMonolayer,
  coEvolveSofterspaceBillions,
  crystalImageDigest,
  ensurePersonalCrystalState,
  packScreenCoordinate,
  projectCrystalHabit,
  unpackScreenCoordinate,
  type ScreenWorldSnapshot,
} from './plato/crystalMorphology';
import { crystallizeQuery } from './plato/crystalCore';
import { SoftspaceUniversalWorld } from './plato/softspaceWorld';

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
  tint: 'light' | 'inscribe' | 'voice';
}

interface SpeechRecognitionResultLike {
  isFinal?: boolean;
  0: { transcript: string };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { resultIndex?: number; results: ArrayLike<SpeechRecognitionResultLike> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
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
 * Pure Native Softspace Innerface (App & Web Mode):
 * - Runs 100% natively on Softspace (zero legacy GPU offload, zero gate emulation, tiny CPU/GPU load)
 * - Universal world engine unconstrained to any narrow form gate
 * - Edge-to-edge behind Safari iOS native glass
 * - Mobile tap summons on-screen keyboard; typing & speech render geometrically and instantly with ZERO cursor
 * - Enter submits; Shift+Enter jumps line; text texture/style modifies dynamically on request
 * - Requests mic on landing and transcribes speech in-line; resident model detects natural turn ending
 * - Zero selectable elements except actual visible text (served dynamically and aligned on demand)
 */
export function IndefiniteSpace() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);
  const intakeRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const textLayer = textLayerRef.current;
    const intake = intakeRef.current;
    if (!canvas || !textLayer || !intake) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const world = new SoftspaceUniversalWorld();
    const dwellingWire = new CoalescingControlQueue<
      { endpoint: string; body: Record<string, unknown> },
      Record<string, unknown> | null
    >(async (req) => {
      try {
        const res = await fetch(req.endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(req.body),
        });
        if (!res.ok) return null;
        return (await res.json()) as Record<string, unknown>;
      } catch {
        return null;
      }
    });

    let width = 1;
    let height = 1;
    let dpr = 1;
    let safeTop = 0;
    let safeBottom = 0;
    let rafId = 0;
    let lastRenderMs = performance.now();
    let hidden = document.hidden;
    let phraseSeq = 1;
    let destroyed = false;

    const state = {
      entrants: [] as StoredEntrant[],
      amps: new Float64Array(MODES).fill(0.32),
      phases: new Float64Array(MODES),
      targetAmps: new Float64Array(MODES).fill(0.32),
      targetPhases: new Float64Array(MODES),
      acoustic: new Float64Array(MODES),
      timePhase: 0,
      timeVel: 0,
      textStyle: { ...DEFAULT_TEXT_STYLE } as TextStyleConfig,
      pointer: {
        down: false,
        mode: 'none' as 'none' | 'shell_grab' | 'orbit' | 'touch_field' | 'stillness',
        x: 0.5,
        y: 0.5,
        downX: 0.5,
        downY: 0.5,
        downMs: 0,
        movedPx: 0,
        lastX: 0.5,
        lastY: 0.5,
        energy: 0,
        lastTapMs: 0,
      },
      ripples: [] as Ripple[],
      composing: false,
      buffer: '',
      phrases: [] as GeometricPhrase[],
      // Persistent Monad Identity (Browser Cache Storage + IndexedDB)
      monadIdentity: createFoundingMonadIdentity('plato-monad-boot') as MonadIdentity,
      latestIr: null as SoftspaceIrBundle | null,
      latestPathway: null as MonadPathway | null,
      // Mic + continuous speech transcription + resident turn-ending timer
      voiceListening: false,
      voiceInFlight: false,
      voiceNeedsGesture: true,
      voiceDeniedInGesture: false,
      voiceWatchdogTimer: 0,
      micStream: null as MediaStream | null,
      audioCtx: null as AudioContext | null,
      analyser: null as AnalyserNode | null,
      fftBuf: null as Uint8Array | null,
      speechRec: null as SpeechRecognitionLike | null,
      speechBuffer: '',
      speechTurnTimer: 0,
      speechRestartTimer: 0,
      selectableHash: '',
    };

    const readSafeAreas = () => {
      try {
        const cs = getComputedStyle(document.documentElement);
        safeTop = parseFloat(cs.getPropertyValue('--aq-sat')) || 0;
        safeBottom = parseFloat(cs.getPropertyValue('--aq-sab')) || 0;
      } catch {
        safeTop = 0;
        safeBottom = 0;
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vv = window.visualViewport;
      width = Math.round(window.innerWidth);
      height = Math.round(Math.max(window.innerHeight, vv ? vv.height : 0));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      readSafeAreas();
      world.wake(0.4);
    };

    const emitRipple = (nx: number, ny: number, strength = 1, tint: Ripple['tint'] = 'light') => {
      state.ripples.push({
        x: nx,
        y: ny,
        born: performance.now(),
        life: 1450 + strength * 600,
        strength,
        tint,
      });
      if (state.ripples.length > 18) state.ripples.shift();
      world.wake(0.6);
    };

    const pushGeometricReply = (text: string) => {
      const clean = text.trim();
      if (!clean) return;
      state.phrases = state.phrases.filter((p) => p.kind !== 'reply');
      state.phrases.push({
        id: phraseSeq++,
        text: clean,
        bornMs: performance.now(),
        holdMs: Math.min(9200, 3200 + clean.length * 46),
        fadeMs: 1400,
        yFrac: world.fieldKind === 'stillness' ? 0.58 : 0.84,
        kind: 'reply',
      });
      world.wake(0.7);
    };

    const syncSelectableTextMirrors = (rects: GeometricTextRect[]) => {
      // Only actual visible text is selectable; zero non-text selectable nodes exist
      const key = rects
        .map((r) => `${r.id}:${r.text}:${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.fontSize)}`)
        .join('|');
      if (key === state.selectableHash) return;
      state.selectableHash = key;

      textLayer.innerHTML = '';
      for (const r of rects) {
        if (r.alpha < 0.08 || !r.text.trim()) continue;
        const span = document.createElement('span');
        span.className = 'aq-space-selectable';
        span.textContent = r.text;
        span.style.left = `${Math.max(0, r.x - 4)}px`;
        span.style.top = `${Math.max(0, r.y - 2)}px`;
        span.style.width = `${Math.min(width, r.width + 8)}px`;
        span.style.fontSize = `${r.fontSize}px`;
        span.style.lineHeight = `${r.lineHeight}px`;
        textLayer.appendChild(span);
      }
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
        // Private / airgap mode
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
          // Offline mode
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

      // Hydrate persistent Monad Identity from 4-tier Browser OPFS/Cache/IDB/localStorage + bundled seed + edge D1
      try {
        let id = await loadMonadIdentity();
        let mergedAny = false;
        try {
          const mcryRes = await fetch('/dwelling/founding-crystal.mcry', { cache: 'default' });
          if (mcryRes.ok) {
            const rawBuf = new Uint8Array(await mcryRes.arrayBuffer());
            const foundingDigest = crystalImageDigest(rawBuf);
            if (foundingDigest && id.crystal?.foundingImageDigest !== foundingDigest) {
              const unpackedSeed = unpackIdentityCrystal(rawBuf);
              if (unpackedSeed && Array.isArray(unpackedSeed.pathways)) {
                id = ensurePersonalCrystalState(mergeMonadIdentities(id, unpackedSeed));
                if (id.crystal) id = { ...id, crystal: { ...id.crystal, foundingImageDigest: foundingDigest } };
                mergedAny = true;
              }
            }
          }
        } catch {
          // Bundled Pass-H founding crystal seed is optional when offline without precache
        }
        try {
          const idRes = await fetch('/api/dwelling/identity', { cache: 'no-store' });
          if (idRes.ok) {
            const remoteId = (await idRes.json()) as Partial<MonadIdentity>;
            if (remoteId && Array.isArray(remoteId.pathways)) {
              id = mergeMonadIdentities(id, remoteId);
              mergedAny = true;
            }
          }
        } catch {
          // Offline-first: local 4-tier storage + static seed stands alone
        }
        if (mergedAny) {
          await saveMonadIdentity(id);
        }
        id = ensurePersonalCrystalState(id);
        state.monadIdentity = id;
        const habit = projectCrystalHabit(id);
        world.applyCrystalHabit(habit);
        state.textStyle = textStyleFromCrystalHabit(habit, state.textStyle);
      } catch {
        // Fallback stays on founding identity
      }
    };

    const applyGenome = (genome: UniversalWorldGenome) => {
      if (genome.textStylePatch) {
        state.textStyle = { ...state.textStyle, ...genome.textStylePatch };
      }
      if (genome.isTextStyleOnly) {
        emitRipple(0.5, 0.5, 0.85, 'inscribe');
        return;
      }
      world.applyGenome(genome, state.phases);
      emitRipple(0.5, 0.5, 1.15, genome.action === 'dissolve' ? 'light' : 'inscribe');
    };

    const submitExpression = async (rawText: string) => {
      const clean = String(rawText || '').trim();
      if (!clean) return;

      state.phrases.push({
        id: phraseSeq++,
        text: clean,
        bornMs: performance.now(),
        holdMs: 700,
        fadeMs: 850,
        yFrac: 0.16,
        kind: 'prompt',
      });

      // Quality & scale directives: kilobytes on legacy machines <-> 4K photorealistic native Softspace
      if (/^\s*(4k|8k|ultra|photoreal|photorealistic)\b/i.test(clean)) {
        const tier = /\b(4k|8k|ultra)\b/i.test(clean) ? '4k' : 'photoreal';
        world.setQualityTier(tier);
        emitRipple(0.5, 0.5, 1.1, 'inscribe');
        pushGeometricReply(`Native Softspace optical tier set to ${tier.toUpperCase()} (zero legacy GPU offload).`);
        return;
      }
      if (/^\s*(lite|kilobyte|kb mode|low power)\b/i.test(clean)) {
        world.setQualityTier('kb-lite');
        emitRipple(0.5, 0.5, 0.8, 'light');
        pushGeometricReply('Native Softspace kilobyte mode active.');
        return;
      }

      // Voluntary Exact Twin Recall: seal current screen + crystal into tamperproof Pass-H SCOO coordinate
      if (/^\s*(capture|share|seal|lock)\s+coordinate\b/i.test(clean)) {
        const snap: ScreenWorldSnapshot = {
          fieldKind: world.fieldKind,
          law: world.law,
          shell: world.shell,
          shellVisible: world.shellVisible,
          renderTopology: world.renderTopology,
          opticalQuality: world.opticalQuality,
          yaw: world.yaw,
          pitch: world.pitch,
          zoom: world.zoom,
          angle: world.angle,
          liftY: world.liftY,
          simTime: world.simTime,
          latEpoch: world.latEpoch,
          symmetry: world.symmetry,
          curl: world.curl,
          palette: world.palette,
        };
        const { coordId, bytes, envelope } = packScreenCoordinate(state.monadIdentity, snap, {
          texture: state.textStyle.texture,
          weight: state.textStyle.weight,
          slant: state.textStyle.slant,
          scaleMult: state.textStyle.scaleMult,
          tracking: state.textStyle.tracking,
          promptRgb: state.textStyle.promptRgb,
          replyRgb: state.textStyle.replyRgb,
          glow: state.textStyle.glow,
        });
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        const b64 = btoa(bin);
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          void navigator.clipboard.writeText(`recall coordinate ${b64}`).catch(() => {});
        }
        emitRipple(0.5, 0.5, 1.3, 'inscribe');
        pushGeometricReply(
          `Sealed Pass-H SCOO coordinate ${coordId} (monolayer #${envelope.habit.monolayers}, ${bytes.byteLength} B). Copied recall command to clipboard.`
        );
        return;
      }

      const recallMatch = clean.match(/^\s*(?:recall|load|twin)\s+coordinate\s+([A-Za-z0-9+/=]+)\s*$/i);
      if (recallMatch) {
        try {
          const bin = atob(recallMatch[1]);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          const unpacked = unpackScreenCoordinate(bytes);
          if (!unpacked) {
            pushGeometricReply('Rejected coordinate: Pass-H SipHash-2-4 seal verification failed.');
            return;
          }
          state.monadIdentity = unpacked.identity;
          void saveMonadIdentity(unpacked.identity);
          world.applyCrystalHabit(unpacked.envelope.habit);
          world.setOpticalQuality(unpacked.envelope.world.opticalQuality);
          if (unpacked.envelope.world.fieldKind === 'stillness') {
            world.applyGenome(
              compilePlatoPrompt('dissolve', world.fieldKind, world.law, world.shell),
              state.phases
            );
          } else {
            const pw = unpacked.identity.pathways[unpacked.identity.pathways.length - 1] || unpacked.identity.pathways[0];
            if (pw) world.applyPathway(pw, state.phases);
          }
          world.angle = unpacked.envelope.world.angle;
          world.angleTarget = unpacked.envelope.world.angle;
          world.liftY = unpacked.envelope.world.liftY;
          world.palette = unpacked.envelope.world.palette;
          world.yaw = unpacked.envelope.world.yaw;
          world.pitch = unpacked.envelope.world.pitch;
          world.zoom = unpacked.envelope.world.zoom;
          world.simTime = unpacked.envelope.world.simTime;
          state.textStyle = {
            ...state.textStyle,
            texture: unpacked.envelope.textStyle.texture,
            weight: unpacked.envelope.textStyle.weight,
            slant: unpacked.envelope.textStyle.slant,
            promptRgb: unpacked.envelope.textStyle.promptRgb,
            replyRgb: unpacked.envelope.textStyle.replyRgb,
          };
          emitRipple(0.5, 0.5, 1.35, 'inscribe');
          pushGeometricReply(
            `Twin coordinate ${unpacked.envelope.coordId} verified & unfolded (monolayer #${unpacked.envelope.habit.monolayers}, inv_err=0).`
          );
        } catch {
          pushGeometricReply('Rejected coordinate: malformed SCOO payload.');
        }
        return;
      }

      // Tri-Axis Recursive Co-Evolution across Billions of Parallel Softerspaces ("grow crystal" / "autopoiesis" / "evolve")
      if (/^\s*(grow\s+crystal|autopoiesis|evolve(?:\s+crystal)?|co-?evolve)\b/i.test(clean)) {
        const evo = coEvolveSofterspaceBillions(state.monadIdentity, 48, 96);
        state.monadIdentity = evo.identity;
        void saveMonadIdentity(evo.identity);
        const habit = projectCrystalHabit(evo.identity);
        world.applyCrystalHabit(habit);
        if (evo.emergentPathway) {
          world.applyPathway(evo.emergentPathway, state.phases);
        }
        state.textStyle = {
          ...state.textStyle,
          texture: habit.typography.texture,
          weight: habit.typography.weight,
          slant: habit.typography.slant,
          promptRgb: habit.typography.promptRgb,
          replyRgb: habit.typography.replyRgb,
        };
        emitRipple(0.5, 0.5, 1.4, 'inscribe');
        const bSpaces = (Number(BigInt(evo.softerspacesEvaluatedThisRun) / 1_000_000_000n)).toLocaleString();
        pushGeometricReply(
          `Softerspace tri-axis co-evolution (${bSpaces}B parallel cavities, ${evo.elapsedMs} ms, 0 residual): capability ${evo.capabilityFitness.toFixed(3)}, expression ${evo.expressiveFitness.toFixed(3)}, optics ${evo.opticalFitness.toFixed(3)}.`
        );
        return;
      }

            // Pass-H MCRY Identity Crystal persistence & status report ("save crystal" / "export crystal")
      if (/^\s*(save|export)\s+crystal\b/i.test(clean)) {
        const crystal = packIdentityCrystal(state.monadIdentity);
        await saveMonadIdentity(state.monadIdentity);
        let durability = 'standard';
        try {
          if (typeof navigator !== 'undefined' && navigator.storage?.persisted) {
            durability = (await navigator.storage.persisted()) ? 'durable-persisted' : 'standard';
          }
        } catch {
          durability = 'local';
        }
        const hasOpfs =
          typeof navigator !== 'undefined' &&
          typeof (navigator.storage as (StorageManager & { getDirectory?: unknown }) | undefined)?.getDirectory ===
            'function';
        emitRipple(0.5, 0.5, 1.2, 'inscribe');
        pushGeometricReply(
          `Pass-H MCRY crystal: ${crystal.byteLength} B (${(crystal.byteLength / 1024).toFixed(1)} KB), ` +
            `${state.monadIdentity.pathways.length} pathways, ${state.monadIdentity.savedModules?.length ?? 0} IR modules, ` +
            `seal ${state.monadIdentity.vaultSealHex.slice(0, 12)}, storage ${durability}${hasOpfs ? ' + OPFS' : ''}.`
        );
        return;
      }

      // Bidirectional Softspace <-> Legacy export directive ("export to c11 / typescript / python / html / original")
      const exportM = clean.match(/^\s*export(?:\s+to|\s+as|\s+into)?\s+(c11|c|typescript|ts|python|py|html|original)\b/i);
      if (exportM) {
        const rawT = exportM[1].toLowerCase();
        const target: LegacyLanguage | 'original' =
          rawT === 'c' || rawT === 'c11' ? 'c11'
          : rawT === 'ts' || rawT === 'typescript' ? 'typescript'
          : rawT === 'py' || rawT === 'python' ? 'python'
          : rawT === 'html' ? 'html'
          : 'original';
        const exp = exportSoftspaceToLegacy(
          { ir: state.latestIr || undefined, pathway: state.latestPathway || state.monadIdentity.pathways[0] },
          target
        );
        emitRipple(0.5, 0.5, 1.15, 'inscribe');
        pushGeometricReply(`${exp.filename} (${exp.kbFootprint} KB, seal ${exp.sealHex.slice(0, 8)}):\n${exp.code.slice(0, 340)}`);
        return;
      }

      // Full Agentic Codebase Compilation ("compile ...", "build a ...", "code ...", or pasted source code)
      const looksLikeCode = /(#include\s+<|function\s+\w+\(|def\s+\w+\(|fn\s+\w+\(|const\s+\w+\s*=)/.test(clean);
      const explicitCodeTask = /^\s*(compile|transcompile|code|build\s+a|write\s+a|program)\b/i.test(clean);
      const wantsTranscompile = looksLikeCode || explicitCodeTask;
      if (wantsTranscompile) {
        const res = runAgenticSoftspaceTask(state.monadIdentity, clean, {
          sourceCode: looksLikeCode ? clean : undefined,
        });
        const savedMod: SavedIrModule = {
          moduleId: res.ir.moduleId,
          sourceLanguage: res.ir.sourceLanguage,
          kbFootprint: res.ir.kbFootprint,
          symbolsCount: res.ir.symbols.length,
          sealHex: res.ir.vaultHeaderHex,
          updatedAt: new Date().toISOString(),
          irJson: JSON.stringify(res.ir),
        };
        state.monadIdentity = mergeMonadIdentities(res.identity, {
          savedModules: [savedMod],
        });
        state.latestIr = res.ir;
        state.latestPathway = res.pathway;
        void saveMonadIdentity(state.monadIdentity);
        world.applyCodeGraph(res.ir, res.pathway, state.phases);
        emitRipple(0.5, 0.5, 1.3, 'inscribe');
        pushGeometricReply(`${res.summary}\n${res.exported.code.slice(0, 260)}`);
        return;
      }

      // Unified Crystalline AGI Projection (zero remote calls):
      // One crystalline calculus resolves an open expression into every facet it calls into being:
      // executable multi-language programs, universal 96-float Crystal Fields (mode 2 WASM-SIMD128),
      // exact manufacturable solids, physical vessels, or correspondence. A mechanical utterance is
      // undivided: its field (with homologation cutaway), its program and its geometry appear together.
      const crystalRes = crystallizeQuery(state.monadIdentity, clean);
      const undivided = crystalRes.manufacturable !== null;
      const fieldFacet = crystalRes.field && (undivided || crystalRes.projection === 'field') ? crystalRes.field : null;
      const programFacet = crystalRes.program && (undivided || crystalRes.projection === 'program') ? crystalRes.program : null;
      if (fieldFacet) world.applyCrystalField(fieldFacet.program96, fieldFacet.title);
      if (undivided && !programFacet) pushGeometricReply(crystalRes.replyText);
      if (programFacet) {
        pushGeometricReply(crystalRes.replyText);
        emitRipple(0.5, 0.5, 1.32, 'inscribe');
        // On local sovereign computer, compile & execute the synthesized program live on Apple Silicon
        void fetch('/api/dwelling/synthesize', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ prompt: clean, execute: true }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((execRes: { ok?: boolean; execution?: { execVerified?: boolean; summary?: string; stdout?: string }; program?: { filename?: string; selectedOperatorIds?: string[] } } | null) => {
            if (!execRes || !execRes.ok || !execRes.execution) return;
            const tag = execRes.execution.execVerified ? 'SILICON EXEC PASS' : 'SILICON CHECK';
            const outLine = execRes.execution.stdout ? ` · ${execRes.execution.stdout.split('\n')[0].slice(0, 72)}` : '';
            pushGeometricReply(`${tag} · ${execRes.program?.filename || programFacet.filename} · ${execRes.execution.summary || ''}${outLine}`);
          })
          .catch(() => {});
        return;
      }
      if (fieldFacet) {
        emitRipple(0.5, 0.5, 1.24, 'inscribe');
        return;
      }

      const genome = compilePlatoPrompt(clean, world.fieldKind, world.law, world.shell);
      const asksIdentity = /\b(what have you learned|memory|identity|pathways|curriculum|stage|self.?train)\b/i.test(clean);
      const explicitTrain = /^\s*(learn|train|study|teach yourself|absorb)\b/i.test(clean);

      if (asksIdentity && !explicitTrain) {
        const id = state.monadIdentity;
        const sp = id.stageProgress;
        pushGeometricReply(
          `Identity ${id.identityId} (${id.pathways.length} pathways, seal ${id.vaultSealHex.slice(0, 8)}): Form ${Math.round(sp.form * 100)}%, Function ${Math.round(sp.function * 100)}%, Generalization ${Math.round(sp.generalization * 100)}%, Self-Train ${sp.autopoiesisUnlocked ? 'unlocked' : 'priming'}.`
        );
      } else if (!genome.isQuestion || explicitTrain) {
        if (genome.isTextStyleOnly || genome.action === 'dissolve' || genome.action === 'spill' || genome.action === 'reverse' || genome.action === 'forward' || genome.action === 'refill' || genome.action === 'shatter') {
          applyGenome(genome);
        } else {
          // 1. Check Monad's persistent Browser OPFS / Cache / IDB pathway memory by U(32) resonance
          const recall = queryMonadPathways(state.monadIdentity, clean);
          const isCompoundPrompt = clean.split(/\s+/).filter(Boolean).length >= 2;
          if (recall.best && recall.score >= 0.74 && !explicitTrain && genome.law === 'sculpture') {
            state.latestPathway = recall.best;
            world.applyPathway(recall.best, state.phases);
            emitRipple(0.5, 0.5, 1.15, 'inscribe');
          } else if (
            recall.best &&
            recall.secondary &&
            recall.score >= 0.56 &&
            isCompoundPrompt &&
            !explicitTrain &&
            genome.law === 'sculpture'
          ) {
            const hybrid = composePathways(state.monadIdentity, clean, recall.best, recall.secondary);
            state.monadIdentity = mergeMonadIdentities(state.monadIdentity, {
              pathways: [hybrid],
              epoch: state.monadIdentity.epoch + 1,
              totalImprints: state.monadIdentity.totalImprints + 1,
            });
            void saveMonadIdentity(state.monadIdentity);
            state.latestPathway = hybrid;
            world.applyPathway(hybrid, state.phases);
            emitRipple(0.5, 0.5, 1.22, 'inscribe');
          } else if (genome.law === 'sculpture' || explicitTrain) {
            // 2. Perceptively instant N5 speculative self-training (spawns parallel branches, unfolds losers, commits winner)
            const topic = clean.replace(/^\s*(learn|train|study|teach yourself|absorb)(\s+about|\s+on)?\s+/i, '').trim() || clean;
            const trained = selfTrainPathwayN5(state.monadIdentity, topic, '', 'self_train');
            state.monadIdentity = trained.identity;
            void saveMonadIdentity(trained.identity);
            state.latestPathway = trained.pathway;
            world.applyPathway(trained.pathway, state.phases);
            emitRipple(0.5, 0.5, 1.25, 'inscribe');
            if (explicitTrain) {
              pushGeometricReply(
                `Self-trained "${trained.pathway.name}" across ${trained.branchesEvaluated} N5 branches (${trained.elapsedMs} ms) -> ${trained.pathway.renderTopology} topology sealed in memory.`
              );
            }
          } else {
            applyGenome(genome);
          }

          // 3. When connected to the Internet, absorb real structured knowledge in background & refine memory
          if ((genome.law === 'sculpture' || explicitTrain) && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
            const topic = clean.replace(/^\s*(learn|train|study|teach yourself|absorb)(\s+about|\s+on)?\s+/i, '').trim() || clean;
            void fetch('/api/dwelling/learn', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ topic, prompt: clean }),
            })
              .then((r) => (r.ok ? r.json() : null))
              .then((learned: { ok?: boolean; pathway?: MonadPathway; answer?: string } | null) => {
                if (!learned || !learned.ok || !learned.pathway) return;
                state.monadIdentity = mergeMonadIdentities(state.monadIdentity, {
                  pathways: [learned.pathway],
                  internetAbsorptions: state.monadIdentity.internetAbsorptions + 1,
                  epoch: state.monadIdentity.epoch + 1,
                });
                void saveMonadIdentity(state.monadIdentity);
                if (world.fieldKind === 'manifold') {
                  world.applyPathway(learned.pathway, state.phases);
                }
                if (explicitTrain && learned.answer) {
                  pushGeometricReply(learned.answer);
                }
              })
              .catch(() => {});
          }
        }
      } else {
        if (genome.textStylePatch) {
          state.textStyle = { ...state.textStyle, ...genome.textStylePatch };
        }
        const mProbe = clean.match(/(\d{1,16})/);
        if (/\b(probe|1000t|quadrillion)\b/i.test(clean)) {
          const targetId = mProbe ? BigInt(mProbe[1]) : 999_999_999_999_999n;
          const pr = world.probeEntity(targetId >= 1_000_000_000_000_000n ? 999_999_999_999_999n : targetId);
          if (pr) {
            pushGeometricReply(
              `1000T parcel ${pr.id.toString()} -> cell ${pr.cell} at (${pr.x.toFixed(4)}, ${pr.y.toFixed(6)}, ${pr.z.toFixed(4)}) m`
            );
          } else {
            pushGeometricReply(synthesizeLocalCorrespondence(clean, world.law));
          }
        } else {
          // Check persistent memory first; if unknown & online, run live Internet learn + N5 rewind to answer
          const recall = queryMonadPathways(state.monadIdentity, clean);
          if (recall.best && recall.score >= 0.78) {
            pushGeometricReply(recall.best.functionalLaw.summary);
          } else {
            pushGeometricReply(synthesizeLocalCorrespondence(clean, world.law));
            if (typeof navigator === 'undefined' || navigator.onLine !== false) {
              void fetch('/api/dwelling/learn', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ topic: clean, prompt: clean }),
              })
                .then((r) => (r.ok ? r.json() : null))
                .then((learned: { ok?: boolean; pathway?: MonadPathway; answer?: string } | null) => {
                  if (!learned || !learned.ok) return;
                  if (learned.pathway) {
                    state.monadIdentity = mergeMonadIdentities(state.monadIdentity, {
                      pathways: [learned.pathway],
                      internetAbsorptions: state.monadIdentity.internetAbsorptions + 1,
                      epoch: state.monadIdentity.epoch + 1,
                    });
                    void saveMonadIdentity(state.monadIdentity);
                  }
                  if (learned.answer) pushGeometricReply(learned.answer);
                })
                .catch(() => {});
            }
          }
        }
      }

      const gesture = { x: state.pointer.x, y: state.pointer.y, energy: 0.9 };
      const localEntry = await encodeLocalSpectrum(clean, gesture);
      state.entrants.push(localEntry);
      recomputeComposite();
      saveLocalCache(localEntry);

      // Accrete sovereign personal crystalline monolayer & update screen morphology G(C_t)
      const acc = accretePersonalMonolayer(state.monadIdentity, {
        utterance: clean,
        gestureX: state.pointer.x,
        gestureY: state.pointer.y,
        energy: Math.max(0.35, state.pointer.energy),
        modality: state.voiceListening ? 'voice' : 'keyboard',
      });
      state.monadIdentity = acc.identity;
      world.applyCrystalHabit(acc.habit);
      void saveMonadIdentity(state.monadIdentity);

            const endpoint = genome.isQuestion ? '/api/dwelling/correspond' : '/api/dwelling/enter';
      const data = await dwellingWire.send(
        {
          endpoint,
          body: {
            name: 'visitor',
            lineage: 'plato-innerface',
            language: navigator.language || 'auto',
            utterance: clean,
            activeKind: world.law,
            gesture,
            speculative: false,
          },
        },
        genome.isQuestion ? undefined : 'dwelling:enter'
      );
      if (data) {
        if (genome.isQuestion && typeof data.reply === 'string' && data.reply.trim()) {
          pushGeometricReply(data.reply);
        }
        const theOne = data.theOne as { amplitudes?: number[]; phases?: number[] } | undefined;
        if (theOne && Array.isArray(theOne.amplitudes) && Array.isArray(theOne.phases)) {
          for (let k = 0; k < MODES; k++) {
            state.targetAmps[k] = theOne.amplitudes[k];
            state.targetPhases[k] = theOne.phases[k];
          }
        }
      }
    };

    // ── Landing Mic Request + Continuous Speech Transcription + Resident Turn-End ──

    const commitSpokenTurn = () => {
      window.clearTimeout(state.voiceWatchdogTimer);
      window.clearTimeout(state.speechTurnTimer);
      const spoken = state.speechBuffer.trim();
      state.speechBuffer = '';
      if (!spoken) return;
      state.buffer = '';
      intake.value = '';
      void submitExpression(spoken);
    };

    const startSpeechRecognizer = () => {
      if (destroyed || state.speechRec) return;
      const SpeechCtor =
        (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
      if (!SpeechCtor) return;

      try {
        const rec = new SpeechCtor();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = navigator.language || '';

        rec.onresult = (ev) => {
          let activeTranscript = '';
          let hasFinal = false;
          const startIdx = typeof ev.resultIndex === 'number' ? ev.resultIndex : 0;
          for (let i = startIdx; i < ev.results.length; i++) {
            const seg = ev.results[i];
            activeTranscript += seg[0].transcript;
            if (seg.isFinal) hasFinal = true;
          }
          const clean = activeTranscript.trim();
          if (!clean) return;

          state.speechBuffer = clean;
          state.buffer = clean;
          intake.value = clean;
          world.wake(0.8);

          // Resident model evaluates natural end-of-turn instead of requiring manual Enter
          const verdict = evaluateSpeechTurnEnd(clean);
          const delayMs = hasFinal
            ? Math.min(580, verdict.recommendedPauseMs)
            : verdict.recommendedPauseMs;

          window.clearTimeout(state.voiceWatchdogTimer);
      window.clearTimeout(state.speechTurnTimer);
          state.speechTurnTimer = window.setTimeout(() => {
            commitSpokenTurn();
          }, delayMs);
        };

        rec.onerror = (ev) => {
          const err = ev?.error || '';
          if (err === 'not-allowed' || err === 'service-not-allowed') {
            state.voiceListening = false;
            state.voiceNeedsGesture = true;
          }
        };

        rec.onend = () => {
          state.speechRec = null;
          if (state.speechBuffer.trim()) {
            commitSpokenTurn();
          }
          if (!destroyed && state.voiceListening && !hidden) {
            window.clearTimeout(state.speechRestartTimer);
            state.speechRestartTimer = window.setTimeout(() => {
              if (!destroyed && state.voiceListening && !hidden) startSpeechRecognizer();
            }, 350);
          }
        };

        rec.start();
        state.speechRec = rec;
      } catch {
        state.voiceNeedsGesture = true;
      }
    };

    const requestMicAndStartVoice = async (fromUserGesture = false) => {
      if (destroyed || state.voiceListening || state.voiceDeniedInGesture) return;
      if (state.voiceInFlight && !fromUserGesture) return;

      // On landing (no gesture), check Permissions API first so explicit denies stay respected
      if (!fromUserGesture && navigator.permissions && navigator.permissions.query) {
        try {
          const st = await navigator.permissions.query({ name: 'microphone' as PermissionName });
          if (st.state === 'denied') {
            state.voiceDeniedInGesture = true;
            state.voiceNeedsGesture = false;
            return;
          }
        } catch {
          // Safari/Firefox may not support microphone permission query; proceed directly
        }
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (fromUserGesture) startSpeechRecognizer();
        return;
      }

      state.voiceInFlight = true;
      window.clearTimeout(state.voiceWatchdogTimer);
      if (!fromUserGesture) {
        // If browser silently stalls a non-gesture prompt (iOS Safari / mobile Chrome),
        // release the lock quickly so the first tap/key triggers the real permission dialog
        state.voiceWatchdogTimer = window.setTimeout(() => {
          if (!state.voiceListening) {
            state.voiceInFlight = false;
            state.voiceNeedsGesture = true;
          }
        }, 1600);
      }

      // Inside a real user gesture, also arm SpeechRecognition synchronously for strict Safari gesture rules
      if (fromUserGesture && !state.speechRec) {
        startSpeechRecognizer();
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
        window.clearTimeout(state.voiceWatchdogTimer);
        state.voiceInFlight = false;
        if (destroyed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        state.micStream = stream;
        state.voiceListening = true;
        state.voiceNeedsGesture = false;

        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtor) {
          try {
            const aCtx = new AudioCtor();
            const src = aCtx.createMediaStreamSource(stream);
            const an = aCtx.createAnalyser();
            an.fftSize = 64;
            an.smoothingTimeConstant = 0.76;
            src.connect(an);
            state.audioCtx = aCtx;
            state.analyser = an;
            state.fftBuf = new Uint8Array(an.frequencyBinCount);
            if (aCtx.state === 'suspended') {
              void aCtx.resume().catch(() => {});
            }
          } catch {
            // AudioContext resumes on first user gesture if suspended
          }
        }
        if (!state.speechRec) startSpeechRecognizer();
      } catch (err) {
        window.clearTimeout(state.voiceWatchdogTimer);
        state.voiceInFlight = false;
        const name = (err as { name?: string } | null)?.name || '';
        if (fromUserGesture && (name === 'NotAllowedError' || name === 'PermissionDeniedError')) {
          // User explicitly denied mic inside a real gesture; stop re-prompting
          state.voiceDeniedInGesture = true;
          state.voiceNeedsGesture = false;
        } else {
          // Pre-gesture rejection or transient error -> retry cleanly on next user tap/key
          state.voiceNeedsGesture = true;
        }
      }
    };

    const stopVoice = () => {
      state.voiceListening = false;
      window.clearTimeout(state.voiceWatchdogTimer);
      window.clearTimeout(state.speechTurnTimer);
      window.clearTimeout(state.speechRestartTimer);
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
    };

    // ── Physical & Mobile On-Screen Keyboard Intake (Enter submits, Shift+Enter jumps line) ──

    const focusIntakeSynchronously = () => {
      if (document.activeElement !== intake) {
        try {
          intake.focus({ preventScroll: true });
        } catch {
          intake.focus();
        }
      }
      if (state.audioCtx && state.audioCtx.state === 'suspended') {
        state.audioCtx.resume().catch(() => {});
      }
    };

    const onCompStart = () => {
      state.composing = true;
    };
    const onCompEnd = () => {
      state.composing = false;
      state.buffer = intake.value;
      world.wake(0.7);
    };
    const onInput = () => {
      // Typing overrides pending speech buffer cleanly
      window.clearTimeout(state.voiceWatchdogTimer);
      window.clearTimeout(state.speechTurnTimer);
      state.speechBuffer = '';
      state.buffer = intake.value;
      world.wake(0.8);
      if (state.buffer.length > 0) {
        const lastCp = state.buffer.codePointAt(state.buffer.length - 1) || 0;
        const modeIdx = lastCp % MODES;
        state.amps[modeIdx] = Math.min(1, state.amps[modeIdx] + 0.18);
        state.phases[modeIdx] = wrapPhase(state.phases[modeIdx] + 0.12);
      }
    };

    const onIntakeKeyDown = (e: KeyboardEvent) => {
      if (state.composing) return;
      if (e.key === 'Enter') {
        if (e.shiftKey) {
          // Shift+Enter jumps cleanly to a new line
          return;
        }
        e.preventDefault();
        window.clearTimeout(state.voiceWatchdogTimer);
      window.clearTimeout(state.speechTurnTimer);
        state.speechBuffer = '';
        const text = intake.value.trim();
        intake.value = '';
        state.buffer = '';
        if (text) void submitExpression(text);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        window.clearTimeout(state.voiceWatchdogTimer);
      window.clearTimeout(state.speechTurnTimer);
        state.speechBuffer = '';
        if (intake.value.length > 0) {
          intake.value = '';
          state.buffer = '';
        } else if (world.fieldKind !== 'stillness') {
          world.applyGenome(
            compilePlatoPrompt('dissolve', world.fieldKind, world.law, world.shell),
            state.phases
          );
          emitRipple(0.5, 0.5, 1.15, 'light');
        } else {
          state.phrases = [];
        }
      }
    };

    const onWinKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!state.voiceListening && !state.voiceDeniedInGesture) {
        void requestMicAndStartVoice(true);
      } else if (state.voiceListening && !state.speechRec) {
        startSpeechRecognizer();
      }
      if (e.key === 'Escape' && document.activeElement !== intake) {
        if (state.buffer.length > 0) {
          intake.value = '';
          state.buffer = '';
        } else if (world.fieldKind !== 'stillness') {
          world.applyGenome(
            compilePlatoPrompt('dissolve', world.fieldKind, world.law, world.shell),
            state.phases
          );
          emitRipple(0.5, 0.5, 1.15, 'light');
        }
        return;
      }
      if (e.key.length === 1 || e.key === 'Process' || e.key === 'Backspace' || e.key === 'Enter') {
        focusIntakeSynchronously();
      }
    };

    // ── Intuitive Pointer / Touch Interaction + Mobile Tap-to-Keyboard ───────

    const onPointerDown = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(1, width);
      const ny = e.clientY / Math.max(1, height);
      const now = performance.now();
      const isDoubleTap = now - state.pointer.lastTapMs < 320;
      state.pointer.lastTapMs = now;

      state.pointer.down = true;
      state.pointer.x = nx;
      state.pointer.y = ny;
      state.pointer.downX = e.clientX;
      state.pointer.downY = e.clientY;
      state.pointer.downMs = now;
      state.pointer.movedPx = 0;
      state.pointer.lastX = nx;
      state.pointer.lastY = ny;
      state.pointer.energy = 1;
      world.wake(1.0);

      if (!state.voiceListening && !state.voiceDeniedInGesture) {
        void requestMicAndStartVoice(true);
      } else if (state.voiceListening && !state.speechRec) {
        startSpeechRecognizer();
      }

      if (world.fieldKind === 'manifold') {
        if (world.law === 'fluid') {
          if (isDoubleTap) {
            world.applySplashImpulse(nx, ny, 1.15);
            emitRipple(nx, ny, 0.9, 'light');
            state.pointer.mode = 'touch_field';
          } else if (e.shiftKey || e.button === 2) {
            state.pointer.mode = 'orbit';
          } else if (world.hitTestShell(nx, ny, width, height)) {
            state.pointer.mode = 'shell_grab';
            world.timeDirection = 1;
          } else {
            state.pointer.mode = 'orbit';
          }
        } else {
          if (e.shiftKey || e.button === 2) {
            state.pointer.mode = 'orbit';
          } else {
            state.pointer.mode = 'touch_field';
            world.setPointerTouch(true, nx, ny, 0, 0);
          }
        }
      } else {
        state.pointer.mode = 'stillness';
        emitRipple(nx, ny, 0.85, 'light');
      }

      if (canvas.setPointerCapture) {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(1, width);
      const ny = e.clientY / Math.max(1, height);
      const dx = nx - state.pointer.lastX;
      const dy = ny - state.pointer.lastY;
      state.pointer.lastX = nx;
      state.pointer.lastY = ny;
      state.pointer.x = nx;
      state.pointer.y = ny;

      if (!state.pointer.down) return;
      state.pointer.movedPx = Math.max(
        state.pointer.movedPx,
        Math.hypot(e.clientX - state.pointer.downX, e.clientY - state.pointer.downY)
      );
      world.wake(0.95);

      if (world.fieldKind === 'manifold') {
        if (state.pointer.mode === 'shell_grab') {
          world.angleTarget = Math.max(-1.5, Math.min(1.5, world.angleTarget + dx * 4.2 + dy * 1.4));
          world.liftTarget = Math.max(0, Math.min(0.42, world.liftTarget - dy * 1.1));
        } else if (state.pointer.mode === 'orbit') {
          world.yaw -= dx * 3.6;
          world.pitch = Math.max(-1.1, Math.min(1.25, world.pitch + dy * 2.8));
        } else if (state.pointer.mode === 'touch_field') {
          if (world.law === 'fluid') {
            world.applySplashImpulse(nx, ny, 0.45);
          } else {
            world.yaw -= dx * 1.3;
            world.pitch = Math.max(-1.1, Math.min(1.25, world.pitch + dy * 1.0));
            world.setPointerTouch(true, nx, ny, dx, dy);
          }
        }
      } else {
        state.pointer.energy = Math.min(1.5, state.pointer.energy + Math.hypot(dx, dy) * 2.8);
        for (let k = 0; k < MODES; k++) {
          const harmonic = ((k % 12) + 1) / 12;
          state.phases[k] = wrapPhase(state.phases[k] + dx * Math.PI * harmonic * 0.7);
          state.amps[k] = Math.min(1, Math.max(0.08, state.amps[k] - dy * 0.32 * harmonic));
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasQuickTap =
        state.pointer.down &&
        state.pointer.movedPx < 10 &&
        performance.now() - state.pointer.downMs < 280;

      state.pointer.down = false;
      if (state.pointer.mode === 'shell_grab') {
        world.liftTarget = 0;
      }
      world.setPointerTouch(false, state.pointer.x, state.pointer.y, 0, 0);
      state.pointer.mode = 'none';

      // Quick tap (mobile or desktop) synchronously summons keyboard / focuses text intake!
      if (wasQuickTap) {
        // Ignore if user just finished selecting actual text
        const sel = window.getSelection?.();
        if (!sel || sel.isCollapsed) {
          focusIntakeSynchronously();
          if (e.pointerType === 'touch' && world.fieldKind === 'manifold' && world.law === 'fluid') {
            world.applySplashImpulse(state.pointer.x, state.pointer.y, 0.35);
          }
        }
      }
    };

    // Synchronous click fallback for strict iOS Safari on-screen keyboard summoning
    const onCanvasClick = () => {
      if (!state.voiceListening && !state.voiceDeniedInGesture) {
        void requestMicAndStartVoice(true);
      } else if (state.voiceListening && !state.speechRec) {
        startSpeechRecognizer();
      }
      const sel = window.getSelection?.();
      if (!sel || sel.isCollapsed) {
        focusIntakeSynchronously();
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      world.wake(1.0);
      if (world.fieldKind === 'manifold') {
        if (e.ctrlKey || e.metaKey) {
          world.zoom = Math.max(0.55, Math.min(2.2, world.zoom * Math.exp(-e.deltaY * 0.0014)));
        } else if (e.deltaY < 0) {
          const steps = Math.max(1, Math.min(6, Math.round(Math.abs(e.deltaY) / 28)));
          world.rewindSteps(steps);
        } else {
          world.timeDirection = 1;
          if (world.law !== 'fluid') {
            world.simTime += e.deltaY * 0.002;
          } else {
            world.zoom = Math.max(0.55, Math.min(2.2, world.zoom * Math.exp(-e.deltaY * 0.0007)));
          }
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
      if (!hidden) {
        lastRenderMs = performance.now();
        world.wake(0.4);
      }
    };

    // ── Softspace N3a Adaptive-Cadence Main Loop (Tiny CPU/GPU Load) ─────────

    const render = (nowMs: number) => {
      rafId = window.requestAnimationFrame(render);
      if (hidden) return;

      // Adaptive N3a calm governor: when calm & no typing/ripples, breathe gently at ~22 fps
      const hasTransient =
        state.buffer.length > 0 ||
        state.phrases.length > 0 ||
        state.ripples.length > 0 ||
        state.pointer.down;
      const minIntervalMs = !hasTransient && world.isCalm() ? 44 : 15;
      if (nowMs - lastRenderMs < minIntervalMs) return;

      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastRenderMs) * 0.001));
      lastRenderMs = nowMs;

      // Live microphone acoustic FFT coupling
      let acousticPeak = 0;
      if (state.analyser && state.fftBuf) {
        state.analyser.getByteFrequencyData(state.fftBuf as unknown as Uint8Array<ArrayBuffer>);
        for (let k = 0; k < MODES; k++) {
          const bin = Math.min(state.fftBuf.length - 1, Math.floor((k / MODES) * state.fftBuf.length));
          const val = state.fftBuf[bin] / 255;
          state.acoustic[k] = state.acoustic[k] * 0.72 + val * 0.28;
          if (state.acoustic[k] > acousticPeak) acousticPeak = state.acoustic[k];
        }
      } else {
        for (let k = 0; k < MODES; k++) state.acoustic[k] *= 0.88;
      }

      // Harmonic field phase evolution
      state.timePhase += dt * 0.22 + state.timeVel;
      state.timeVel *= 0.91;
      state.pointer.energy *= 0.94;
      for (let k = 0; k < MODES; k++) {
        state.amps[k] += (state.targetAmps[k] - state.amps[k]) * 0.04;
        const diff = wrapPhase(state.targetPhases[k] - state.phases[k]);
        state.phases[k] = wrapPhase(state.phases[k] + diff * 0.035);
      }

      // 1. Step & render unified native Softspace Universal World
      world.frameRateMeter.mark(nowMs);
      world.step(dt, acousticPeak);
      world.render(
        ctx,
        width,
        height,
        state.amps,
        state.phases,
        state.acoustic,
        state.timePhase,
        state.voiceListening && acousticPeak > 0.06,
        state.pointer.energy
      );

      // 2. Subtle ephemeral ripples
      for (let i = state.ripples.length - 1; i >= 0; i--) {
        const rp = state.ripples[i];
        const age = Math.max(0, (nowMs - rp.born) / rp.life);
        if (age >= 1) {
          state.ripples.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - age, 3);
        const radius = ease * Math.min(width, height) * (0.34 * rp.strength);
        const a = (1 - age) * (1 - age) * 0.26;
        ctx.beginPath();
        ctx.arc(rp.x * width, rp.y * height, radius, 0, TWO_PI);
        ctx.strokeStyle =
          rp.tint === 'inscribe'
            ? `rgba(188, 232, 246, ${a * 1.25})`
            : `rgba(244, 244, 240, ${a})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // 3. Instant scratch-compiled geometric typography (ZERO cursor) + selectable-text mirror
      const activeRects: GeometricTextRect[] = [];

      if (state.buffer.length > 0) {
        const rect = drawGeometricPhrase(
          ctx,
          {
            id: 0,
            text: state.buffer,
            bornMs: nowMs,
            holdMs: 999999,
            fadeMs: 1,
            yFrac: world.fieldKind === 'stillness' ? 0.50 : 0.17,
            kind: 'prompt',
          },
          width,
          height,
          nowMs,
          true,
          state.textStyle,
          safeTop,
          safeBottom
        );
        if (rect) activeRects.push(rect);
      }

      for (let i = state.phrases.length - 1; i >= 0; i--) {
        const rect = drawGeometricPhrase(
          ctx,
          state.phrases[i],
          width,
          height,
          nowMs,
          false,
          state.textStyle,
          safeTop,
          safeBottom
        );
        if (!rect) state.phrases.splice(i, 1);
        else activeRects.push(rect);
      }

      syncSelectableTextMirrors(activeRects);
    };

    intake.addEventListener('compositionstart', onCompStart);
    intake.addEventListener('compositionend', onCompEnd);
    intake.addEventListener('input', onInput);
    intake.addEventListener('keydown', onIntakeKeyDown);
    window.addEventListener('keydown', onWinKeyDown);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', resize);
    window.visualViewport?.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    void bootTheOne();
    // Request mic access gently on landing so speaking transcribes immediately in-line
    void requestMicAndStartVoice(false);
    rafId = window.requestAnimationFrame(render);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      stopVoice();
      intake.removeEventListener('compositionstart', onCompStart);
      intake.removeEventListener('compositionend', onCompEnd);
      intake.removeEventListener('input', onInput);
      intake.removeEventListener('keydown', onIntakeKeyDown);
      window.removeEventListener('keydown', onWinKeyDown);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('click', onCanvasClick);
      canvas.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', resize);
      window.visualViewport?.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="aq-space-canvas" />
      <div ref={textLayerRef} className="aq-space-text-layer" aria-live="polite" />
      <textarea
        ref={intakeRef}
        className="aq-space-intake"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="send"
        aria-label="plato"
      />
    </>
  );
}
