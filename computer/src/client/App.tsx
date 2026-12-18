import { useEffect, useMemo, useRef, useState } from 'react';
import computerMd from '../../copy/computer.md';
import { parseStructuredCopy } from '../shared/copyParser';
import { AQUARIUS_GLYPH_PATH, AQUARIUS_NAV_ITEMS, CANONICAL_SITE_NAME } from '../shared/topbar';
import { LinuxTerminal } from './components/LinuxTerminal';
import { Aq8rTerminal } from './components/Aq8rTerminal';
import { CapacityGlyph } from './components/CapacityGlyph';
import { BiosSplashPanel } from './components/BiosSplashPanel';
import { ColonySuite, COLONY_MODULES, COMPUTER_REPO_URL } from './components/ColonySuite';
import {
  VisualizerSplitPane,
  type ComputerTelemetryMessage,
  type VisualizerVessel,
} from './components/VisualizerSplitPane';
import {
  buildPassiveCapacityEvidence,
  type CapacityEvidenceModel,
} from './runtime/passiveReferenceEvidence';
import {
  createHttpcShellTransport,
  type HttpcSessionState,
  type HttpcShellCommandOutcome,
} from './runtime/httpcShellTransport';
import type {
  BiosBootTargetId,
  BiosSnapshot,
  CustomOsBundleInput,
  CustomOsBundleValidationResult,
} from './runtime/engine/biosBootloader';
import type { SubstrateCapacityEnvelope } from './runtime/engine/substrateCapacityContract';
import {
  unifiedComputerBridge,
  type CapacityEvidenceReport,
  type CapacityGlyphState,
  type ComputerBridgeSnapshot,
  type IndependentGuestJob,
} from './runtime/unifiedComputerBridge';

const COMPUTER_COPY = parseStructuredCopy(computerMd);
const MIB = 1024 * 1024;

type ActiveMachine = 'linux' | 'aq8r' | 'capacity' | 'colony';

interface LaunchParams {
  visualizer: boolean;
  vessel: VisualizerVessel;
  tab: ActiveMachine;
  project: string;
}

function readLaunchParams(): LaunchParams {
  const params =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const tab = params.get('tab');
  const project = params.get('project');
  return {
    visualizer: params.get('visualizer') === '1',
    vessel: params.get('vessel') === 'sapphire' ? 'sapphire' : 'water',
    tab: tab === 'aq8r' || tab === 'capacity' || tab === 'colony' ? tab : 'linux',
    project: COLONY_MODULES.some((m) => m.id === project) ? (project as string) : COLONY_MODULES[0].id,
  };
}

/** Keeps ?visualizer / ?vessel in the address bar so a split view can be shared or reloaded. */
function syncLaunchUrl(visualizerOpen: boolean, vessel: VisualizerVessel) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (visualizerOpen) {
    url.searchParams.set('visualizer', '1');
    if (vessel === 'sapphire') url.searchParams.set('vessel', 'sapphire');
    else url.searchParams.delete('vessel');
  } else {
    url.searchParams.delete('visualizer');
    url.searchParams.delete('vessel');
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.replaceState(window.history.state, '', next);
  }
}

function formatBytesShort(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MiB';
  if (bytes >= 1024 * MIB) return `${(bytes / (1024 * MIB)).toFixed(2)} GiB`;
  return `${Math.round(bytes / MIB)} MiB`;
}

function formatRateShort(val: number, unit: string): string {
  if (!Number.isFinite(val) || val <= 0) return `0 ${unit}`;
  if (val >= 1e12) return `${(val / 1e12).toFixed(2)} T${unit}`;
  if (val >= 1e9) return `${(val / 1e9).toFixed(2)} G${unit}`;
  if (val >= 1e6) return `${(val / 1e6).toFixed(2)} M${unit}`;
  if (val >= 1e3) return `${(val / 1e3).toFixed(1)} k${unit}`;
  return `${Math.round(val)} ${unit}`;
}

function formatBigIntCompact(n: bigint): string {
  const num = Number(n);
  if (!Number.isFinite(num) || num <= 0) return '0';
  if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(1)}k`;
  return n.toString();
}

declare global {
  interface Window {
    __aqComputerRuntime?: {
      getSnapshot: () => ComputerBridgeSnapshot;
      captureExactSnapshot: () => Promise<ComputerBridgeSnapshot>;
      computeStateSha256: () => Promise<string>;
      getEvidence: () => CapacityEvidenceModel;
      getCarbonCapacityEvidence: () => CapacityEvidenceReport;
      getCapacityGlyphState: () => CapacityGlyphState;
      initSubstrate: () => Promise<SubstrateCapacityEnvelope>;
      getSubstrateEnvelope: () => SubstrateCapacityEnvelope | null;
      getBiosSnapshot: () => BiosSnapshot;
      enterBios: () => BiosSnapshot;
      skipBiosSplash: () => BiosSnapshot;
      attachCustomOsBundle: (bundle: CustomOsBundleInput) => CustomOsBundleValidationResult;
      bootCold: (
        guestRamMiB?: number,
        opts?: { allowSoftwareWebGpu?: boolean; backend?: 'auto' | 'webgpu' | 'cpu-particle' }
      ) => Promise<ComputerBridgeSnapshot>;
      growGuestMemory: (mib: number) => ReturnType<typeof unifiedComputerBridge.growGuestMemory>;
      scaleEngines: (count: number) => ReturnType<typeof unifiedComputerBridge.scaleEngines>;
      dispatchIndependentJobs: (
        jobs: readonly IndependentGuestJob[]
      ) => ReturnType<typeof unifiedComputerBridge.dispatchIndependentJobs>;
      runComposedGrayStride: (
        opts?: Parameters<typeof unifiedComputerBridge.runComposedGrayStride>[0]
      ) => ReturnType<typeof unifiedComputerBridge.runComposedGrayStride>;
      dispatchAqv2CrtPulse: (
        opts?: Parameters<typeof unifiedComputerBridge.dispatchAqv2CrtPulse>[0]
      ) => ReturnType<typeof unifiedComputerBridge.dispatchAqv2CrtPulse>;
      getHttpcState: () => HttpcSessionState;
      execHttpcCommand: (commandLine: string) => Promise<HttpcShellCommandOutcome>;
      setOptInMatchedNativeReference: (
        ref: { insnsPerSec: number; source: string } | null
      ) => ComputerBridgeSnapshot;
      cancelActive: () => boolean;
      setOffline: (offline: boolean) => void;
      setInternetEnabled: (enabled: boolean) => void;
      isInternetEnabled: () => boolean;
    };
  }
}

/**
 * Substrate-First Headless WebGPU Particle Computer (`App.tsx`)
 *
 * Boot Architecture:
 *   1. Layer-0 WebGPU particle substrate initializes FIRST on page open (zero 3D canvas
 *      overhead), probing real `GPUSupportedLimits` and running a 50 ms live Pass H
 *      calibration pulse (`57.585 b/p`, `56-bit / 7-byte`, 0 decode mismatches).
 *   2. Displays the clean black-ink Aquarius dual-wave glyph BIOS splash (`1.4 s` window,
 *      `[F2 / B] BIOS Setup · Sideload OS`, `[Enter]` skip) flowing straight into live
 *      Linux 6.5.12 RV32IMA or user-sideloaded OS boot on GPU-private particle buffers.
 *   3. Renders the live Particle Substrate Strip (`E_active/E_max`, `J_active/J_max`,
 *      measured vs derived peak FLOP/s & je/s, `R_active/R_max`, and `10^15` CRT × `12` A17)
 *      plus the label-free Capacity Glyph & transparent formula evidence drawer.
 *   4. Enforces strict guest local airgap vs email-authenticated `httpc` shell internet.
 */
export function App() {
  const [launch] = useState(readLaunchParams);
  const [activeTab, setActiveTab] = useState<ActiveMachine>(launch.tab);
  const [visualizerOpen, setVisualizerOpen] = useState(launch.visualizer);
  const [vessel, setVessel] = useState<VisualizerVessel>(launch.vessel);
  const [colonyProject, setColonyProject] = useState(launch.project);
  const [internetSwitch, setInternetSwitch] = useState(true);
  const [browserOnline, setBrowserOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false
  );
  const [offlineReady, setOfflineReady] = useState(false);
  const [commandCount, setCommandCount] = useState(0);
  const [splitPct, setSplitPct] = useState<number>(() => {
    try {
      const saved = Number(window.sessionStorage.getItem('aq.split.pct'));
      return Number.isFinite(saved) && saved >= 28 && saved <= 72 ? saved : 50;
    } catch {
      return 50;
    }
  });
  const splitHostRef = useRef<HTMLDivElement | null>(null);
  const startSplitResize = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const host = splitHostRef.current;
    if (!host) return;
    const onMove = (ev: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = Math.max(28, Math.min(72, ((ev.clientX - rect.left) / rect.width) * 100));
      setSplitPct(pct);
      try {
        window.sessionStorage.setItem('aq.split.pct', pct.toFixed(1));
      } catch {
        // ignore
      }
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };
  const internetEnabled = internetSwitch && browserOnline;
  const [substrateDetailsOpen, setSubstrateDetailsOpen] = useState(false);
  const [runtimeSnap, setRuntimeSnap] = useState<ComputerBridgeSnapshot>(() =>
    unifiedComputerBridge.getSnapshot()
  );
  const httpcTransport = useMemo(() => createHttpcShellTransport(), []);
  const [httpcState, setHttpcState] = useState<HttpcSessionState>(() =>
    httpcTransport.getState()
  );
  const workspaceRef = useRef<HTMLElement | null>(null);

  // Layer-0 Substrate-First Initialization on mount BEFORE any OS code runs
  useEffect(() => {
    const params =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const allowSoftwareWebGpu = params?.get('allowSoftwareWebGpu') === '1';
    const backendParam = params?.get('backend');
    const forceBackend =
      backendParam === 'cpu-particle' || backendParam === 'cpu-reference'
        ? 'cpu-particle'
        : backendParam === 'webgpu'
          ? 'webgpu'
          : 'auto';

    void unifiedComputerBridge
      .initSubstrate({
        allowSoftwareWebGpu,
        forceBackend,
      })
      .catch(() => {
        // Error surfaced cleanly via bridge snapshot
      });

    const unsubHttpc = httpcTransport.subscribe(setHttpcState);
    void httpcTransport.refreshSession().catch(() => {
      // Offline / local dev defaults cleanly to guest local airgap
    });

    return () => {
      unsubHttpc();
    };
  }, [httpcTransport]);

  // Drive the 1.4 s Aquarius BIOS splash window once Layer-0 substrate calibration finishes
  useEffect(() => {
    if (!runtimeSnap.substrateEnvelope) return;
    if (runtimeSnap.bios.state !== 'SPLASH') return;

    const timer = window.setInterval(() => {
      const bios = unifiedComputerBridge.getBios();
      if (bios.getSnapshot().state !== 'SPLASH') {
        window.clearInterval(timer);
        return;
      }
      bios.advanceSplash(50);
    }, 50);

    return () => window.clearInterval(timer);
  }, [runtimeSnap.substrateEnvelope, runtimeSnap.bios.state]);

  useEffect(() => {
    const unsub = unifiedComputerBridge.subscribe(setRuntimeSnap);

    const onVis = () => {
      if (typeof document !== 'undefined') {
        unifiedComputerBridge.setBackgroundPolicyState({ tabVisible: !document.hidden });
      }
    };
    const onOffline = () => {
      unifiedComputerBridge.setNetworkOffline(true);
      setBrowserOnline(false);
    };
    const onOnline = () => {
      unifiedComputerBridge.setNetworkOffline(false);
      setBrowserOnline(true);
    };

    onVis();
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      unifiedComputerBridge.setNetworkOffline(true);
    }

    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);

    window.__aqComputerRuntime = {
      getSnapshot: () => unifiedComputerBridge.getSnapshot(),
      captureExactSnapshot: () => unifiedComputerBridge.captureExactSnapshot(),
      computeStateSha256: () => unifiedComputerBridge.computeStateSha256(),
      getEvidence: () => buildPassiveCapacityEvidence(unifiedComputerBridge.getSnapshot()),
      getCarbonCapacityEvidence: () => unifiedComputerBridge.getCapacityEvidence(),
      getCapacityGlyphState: () => unifiedComputerBridge.getCapacityGlyphState(),
      initSubstrate: () => unifiedComputerBridge.initSubstrate(),
      getSubstrateEnvelope: () => unifiedComputerBridge.getSnapshot().substrateEnvelope,
      getBiosSnapshot: () => unifiedComputerBridge.getBiosSnapshot(),
      enterBios: () => unifiedComputerBridge.getBios().enterBiosMenu(),
      skipBiosSplash: () => unifiedComputerBridge.getBios().skipSplashAndBoot(),
      attachCustomOsBundle: (bundle) => unifiedComputerBridge.attachCustomOsBundle(bundle),
      bootCold: (guestRamMiB = 16, opts) =>
        unifiedComputerBridge.bootCold({
          guestRamBytes: guestRamMiB * MIB,
          allowSoftwareWebGpu: opts?.allowSoftwareWebGpu,
          backend: opts?.backend,
        }),
      growGuestMemory: (mib: number) =>
        unifiedComputerBridge.growGuestMemory(mib * MIB),
      scaleEngines: (count: number) => unifiedComputerBridge.scaleEngines(count),
      dispatchIndependentJobs: (jobs) => unifiedComputerBridge.dispatchIndependentJobs(jobs),
      runComposedGrayStride: (opts) => unifiedComputerBridge.runComposedGrayStride(opts),
      dispatchAqv2CrtPulse: (opts) => unifiedComputerBridge.dispatchAqv2CrtPulse(opts),
      getHttpcState: () => httpcTransport.getState(),
      execHttpcCommand: (commandLine) => httpcTransport.tryHandleShellCommand(commandLine),
      setOptInMatchedNativeReference: (ref) =>
        unifiedComputerBridge.setOptInMatchedNativeReference(ref),
      cancelActive: () => unifiedComputerBridge.cancelActive(),
      setOffline: (offline: boolean) => unifiedComputerBridge.setNetworkOffline(offline),
      setInternetEnabled: (enabled: boolean) => setInternetSwitch(enabled),
      isInternetEnabled: () => httpcTransport.isInternetEnabled(),
    };

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      unsub();
      delete window.__aqComputerRuntime;
    };
  }, [httpcTransport]);

  // Internet ON/OFF gate: OFF (or a severed network) answers every httpc egress call locally
  useEffect(() => {
    httpcTransport.setInternetEnabled(internetEnabled);
    if (internetEnabled) {
      void httpcTransport.refreshSession().catch(() => {
        // Session probe failure leaves the guest airgap in place
      });
    }
  }, [httpcTransport, internetEnabled]);

  // Offline-ready pill: an active service worker has finished precaching every built asset
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    let cancelled = false;
    void navigator.serviceWorker.ready.then(() => {
      if (!cancelled) setOfflineReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    syncLaunchUrl(visualizerOpen, vessel);
  }, [visualizerOpen, vessel]);

  useEffect(() => {
    const el = workspaceRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        unifiedComputerBridge.setBackgroundPolicyState({
          inViewport: entry.isIntersecting && entry.intersectionRatio > 0,
        });
      },
      { threshold: [0, 0.01] }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const toggleVisualizer = () => {
    setVisualizerOpen((open) => !open);
    window.requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  };

  const openVisualizerOn = (next: VisualizerVessel) => {
    setVessel(next);
    if (!visualizerOpen) {
      setVisualizerOpen(true);
      window.requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    }
  };

  const switchTab = (next: ActiveMachine) => {
    setActiveTab(next);
    window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
  };

  const liveMatchedRatio =
    runtimeSnap.capacityGlyph.equivalentWorkField.matchedWorkRatio ??
    runtimeSnap.capacityGlyph.equivalentWorkField.verifiedComposedWorkRatio;

  const env = runtimeSnap.substrateEnvelope;
  const bios = runtimeSnap.bios;
  const backendBadgeText = !env
    ? runtimeSnap.substrate.phase === 'calibrating'
      ? 'calibrating 50 ms Pass H...'
      : 'probing WebGPU...'
    : env.isHardwareWebGpu
      ? `WebGPU · ${env.deviceName}`
      : env.isSoftwareWebGpuFallback
        ? `WebGPU (software fallback) · ${env.deviceName}`
        : `CPU FP32 fallback · ${env.deviceName}`;

  const substrateLineBackend = !env
    ? runtimeSnap.substrate.phase === 'calibrating'
      ? 'calibrating'
      : 'probing substrate'
    : env.deviceName;
  const substrateLineRam = env
    ? `${formatBytesShort(env.activeGuestRamBytes)} / ${formatBytesShort(env.maxGuestRamBytes)}`
    : '—';

  const passHActive = Boolean(env?.calibrationVerified) && !runtimeSnap.paused;
  const telemetry = useMemo<ComputerTelemetryMessage>(
    () => ({
      type: 'aq-computer-telemetry',
      machine: activeTab,
      passHActive,
      offline: !internetEnabled,
      activeProject: activeTab === 'colony' ? colonyProject : null,
      vessel,
      commandCount,
      stateMutationSeq: runtimeSnap.activity.lastDeltaSeq,
      activePhase12Mask: 0xfff,
      shellEnergy: runtimeSnap.paused ? 0.5 : 1.0 + Math.min(0.6, commandCount * 0.05),
    }),
    [
      activeTab,
      passHActive,
      internetEnabled,
      colonyProject,
      vessel,
      commandCount,
      runtimeSnap.activity.lastDeltaSeq,
      runtimeSnap.paused,
    ]
  );

  const internetState = !browserOnline ? 'offline' : internetSwitch ? 'on' : 'off';
  const internetLabel =
    internetState === 'offline'
      ? 'offline (local softspace)'
      : internetState === 'on'
        ? 'internet: on'
        : 'internet: off';

  const handleBootFromBiosMenu = () => {
    const snapAfterLoad = unifiedComputerBridge.getBios().beginLoad();
    if (snapAfterLoad.activeBootPlan?.target.id === 'aq8r-monitor') {
      setActiveTab('aq8r');
    } else {
      setActiveTab('linux');
    }
  };

  return (
    <div className="aq-shell">
      <a className="aq-skip" href="#main">
        skip to workspace
      </a>
      <nav className="bar" aria-label="Primary">
        <a className="home" href="https://aquariuslab.org/" aria-label={CANONICAL_SITE_NAME}>
          <svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true">
            <path d={AQUARIUS_GLYPH_PATH} fill="none" stroke="currentColor" strokeWidth="2.6" />
          </svg>
        </a>
        {AQUARIUS_NAV_ITEMS.filter((item) => item.key !== 'api' && item.key !== 'mcp').map((item) => (
          <a
            key={item.key}
            href={item.href}
            aria-current={item.key === 'computer' ? 'page' : undefined}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div className={`aq-instrument${visualizerOpen ? ' is-split' : ''}`}>
      {/* Live Layer-0 Particle Substrate Strip (black-ink homologation telemetry) */}
      <div
        className={`aq-substrate-strip${env ? ' is-calibrated' : ''}`}
        data-array-bar
        data-substrate-strip
        data-substrate-phase={runtimeSnap.substrate.phase}
        data-substrate-calibrated={env?.calibrationVerified ? 'true' : 'false'}
        data-substrate-e-active={env?.E_active ?? 0}
        data-substrate-e-max={env?.E_max ?? 0}
        data-substrate-n-max={env?.N_max ?? 0}
        data-substrate-j-max={env ? env.J_max.toString() : '0'}
        data-substrate-r-max-mib={env ? Math.round(env.maxGuestRamBytes / MIB) : 0}
        data-substrate-crt-depth={env ? env.encodedCrtDepth.toString() : '1000000000000000'}
        data-array-state={runtimeSnap.state}
        data-compute-backend={runtimeSnap.backend.computeBackend}
        data-adapter-tier={runtimeSnap.backend.adapterTier}
        data-is-gpu-compute={runtimeSnap.backend.isGpuCompute ? 'true' : 'false'}
        data-is-hardware-gpu={runtimeSnap.backend.isHardwareGpuCompute ? 'true' : 'false'}
        data-is-software-webgpu={runtimeSnap.backend.isSoftwareWebGpuFallback ? 'true' : 'false'}
        data-render-backend-hint={runtimeSnap.backend.renderBackendHint}
        data-guest-ram-mib={Math.round(runtimeSnap.memory.requestedGuestMiB)}
        data-allocated-particles={runtimeSnap.population.totalAllocatedParticles}
        data-allocated-engines={runtimeSnap.population.allocatedEngines}
        data-prompt-reached={runtimeSnap.promptReached ? 'true' : 'false'}
        data-cold-boot-default="true"
      >
        <div className="aq-strip-row">
        <button
          type="button"
          className="aq-substrate-line"
          aria-expanded={substrateDetailsOpen}
          aria-controls="aq-substrate-details"
          onClick={() => setSubstrateDetailsOpen((open) => !open)}
        >
          <span className="aq-substrate-line-backend">{substrateLineBackend}</span>
          <span aria-hidden="true">·</span>
          <span>E {env ? `${env.E_active}/${env.E_max}` : '—'}</span>
          <span aria-hidden="true">·</span>
          <span>{env ? formatRateShort(env.derivedFlopsCeiling, 'FLOP/s') : '—'}</span>
          <span aria-hidden="true">·</span>
          <span>RAM {substrateLineRam}</span>
          <span aria-hidden="true">·</span>
          <span>10¹⁵ CRT</span>
        </button>
        <div className="aq-controls" role="group" aria-label="computer controls" data-computer-controls>
          <button
            type="button"
            className="aq-ctl"
            aria-pressed={internetEnabled}
            data-internet-toggle
            data-internet-state={internetState}
            title={
              internetState === 'offline'
                ? 'network severed: every local feature keeps running'
                : 'httpc-airgapped egress for the Linux shell'
            }
            onClick={() => setInternetSwitch((on) => !on)}
          >
            {internetLabel}
          </button>
          <button
            type="button"
            className="aq-ctl"
            aria-pressed={visualizerOpen}
            data-visualizer-toggle
            onClick={toggleVisualizer}
          >
            visualizer
          </button>
          <button
            type="button"
            className="aq-ctl"
            onClick={() => unifiedComputerBridge.getBios().reboot(true)}
            data-strip-bios-btn
          >
            BIOS
          </button>
          {offlineReady && (
            <span className="aq-ctl-pill" data-offline-ready>
              offline ready
            </span>
          )}
        </div>
        </div>
        <div
          id="aq-substrate-details"
          className="aq-substrate-details"
          hidden={!substrateDetailsOpen}
        >
        <div className="aq-substrate-cells" role="status" aria-live="polite">
          <div className="aq-sub-cell aq-sub-cell--backend">
            <span className="aq-array-dot" aria-hidden="true" />
            <span className="aq-sub-val">{backendBadgeText}</span>
          </div>
          <div className="aq-sub-cell" data-sub-metric="engines">
            <span className="aq-sub-key">E</span>
            <span className="aq-sub-val">
              {env ? `${env.E_active} / ${env.E_max}` : '—'}
            </span>
          </div>
          <div className="aq-sub-cell" data-sub-metric="junctions">
            <span className="aq-sub-key">J</span>
            <span className="aq-sub-val">
              {env ? `${formatBigIntCompact(env.J_active)} / ${formatBigIntCompact(env.J_max)}` : '—'}
            </span>
          </div>
          <div className="aq-sub-cell" data-sub-metric="throughput">
            <span className="aq-sub-key">PEAK</span>
            <span className="aq-sub-val">
              {env
                ? `${formatRateShort(env.measuredJePerSec, 'je/s')} · ${formatRateShort(env.derivedFlopsCeiling, 'FLOP/s')}`
                : '50 ms pulse...'}
            </span>
          </div>
          <div className="aq-sub-cell" data-sub-metric="ram">
            <span className="aq-sub-key">RAM</span>
            <span className="aq-sub-val">
              {env
                ? `${formatBytesShort(env.activeGuestRamBytes)} / ${formatBytesShort(env.maxGuestRamBytes)}`
                : '—'}
            </span>
          </div>
          <div className="aq-sub-cell" data-sub-metric="crt">
            <span className="aq-sub-key">CRT</span>
            <span className="aq-sub-val">10^15 × 12 ch</span>
          </div>
        </div>

        <div className="aq-substrate-right">
          {runtimeSnap.paused && (
            <button
              type="button"
              className="aq-btn aq-btn--compact aq-array-resume"
              onClick={() => unifiedComputerBridge.resumeExecution()}
              data-array-resume
            >
              resume
            </button>
          )}
          <a className="aq-array-boot-link" href="https://boot.aquariuslab.org" data-boot-link>
            {COMPUTER_COPY.fields['Boot link label'] || 'Linux on the junction law'}
          </a>
        </div>
        </div>
      </div>


      <div
        ref={splitHostRef}
        className={`aq-split-host${visualizerOpen ? ' is-split' : ''}`}
        style={
          visualizerOpen
            ? ({ '--aq-split-left': `${splitPct.toFixed(1)}%` } as React.CSSProperties)
            : undefined
        }
        data-split-host
      >
      <div className="aq-split-primary">
      <div className="aq-phone-tabs" role="tablist" aria-label="computers">
        <button
          type="button"
          role="tab"
          className="aq-tab-btn"
          aria-selected={activeTab === 'linux'}
          onClick={() => switchTab('linux')}
        >
          Linux
        </button>
        <button
          type="button"
          role="tab"
          className="aq-tab-btn"
          aria-selected={activeTab === 'aq8r'}
          onClick={() => switchTab('aq8r')}
        >
          AQ-8R
        </button>
        <button
          type="button"
          role="tab"
          className="aq-tab-btn"
          aria-selected={activeTab === 'capacity'}
          onClick={() => switchTab('capacity')}
        >
          Capacity
        </button>
        <button
          type="button"
          role="tab"
          className="aq-tab-btn"
          aria-selected={activeTab === 'colony'}
          onClick={() => switchTab('colony')}
          data-colony-tab
        >
          colony suite
        </button>
      </div>

      <main
        id="main"
        ref={workspaceRef}
        className={`aq-workspace aq-workspace--bios-host aq-workspace--${activeTab}`}
        tabIndex={-1}
      >
        <BiosSplashPanel
          bios={bios}
          substrate={runtimeSnap.substrate}
          envelope={env}
          onEnterBios={() => unifiedComputerBridge.getBios().enterBiosMenu()}
          onSkipSplash={() => unifiedComputerBridge.getBios().skipSplashAndBoot()}
          onSelectTarget={(id: BiosBootTargetId) => unifiedComputerBridge.getBios().selectTarget(id)}
          onSelectRamBytes={(bytes: number) =>
            unifiedComputerBridge.getBios().setConfiguredRamBytes(bytes)
          }
          onAttachCustomBundle={(bundle: CustomOsBundleInput) =>
            unifiedComputerBridge.attachCustomOsBundle(bundle)
          }
          onClearCustomBundle={() => unifiedComputerBridge.getBios().clearCustomOsBundle()}
          onBootNow={handleBootFromBiosMenu}
        />

        <CapacityGlyph
          snapshot={runtimeSnap}
          verifiedMatchedWorkRatio={liveMatchedRatio}
          expanded={activeTab === 'capacity'}
          onRequestExpand={() => switchTab('capacity')}
          onScaleEngines={(n) => {
            void unifiedComputerBridge.scaleEngines(n);
          }}
        />

        <LinuxTerminal
          phoneHidden={activeTab !== 'linux'}
          httpcTransport={httpcTransport}
          httpcState={httpcState}
          internetEnabled={internetEnabled}
          onShellCommand={() => setCommandCount((n) => n + 1)}
          onOpenBios={() => unifiedComputerBridge.getBios().reboot(true)}
        />
        <Aq8rTerminal phoneHidden={activeTab !== 'aq8r'} />
        <ColonySuite
          hidden={activeTab !== 'colony'}
          snapshot={runtimeSnap}
          internetEnabled={internetEnabled}
          selectedId={colonyProject}
          httpcTransport={httpcTransport}
          onSelectProject={setColonyProject}
          onOpenVisualizer={openVisualizerOn}
          onToggleInternet={() => setInternetSwitch((on) => !on)}
        />
      </main>
      </div>
      {visualizerOpen && (
        <>
          <div
            className="aq-split-divider"
            role="separator"
            aria-orientation="vertical"
            aria-label="resize workspace and visualizer"
            onPointerDown={startSplitResize}
          />
          <VisualizerSplitPane
            vessel={vessel}
            telemetry={telemetry}
            onVesselChange={setVessel}
            onClose={toggleVisualizer}
          />
        </>
      )}
      </div>

      <footer className="aq-computer-footer">
        <span className="aq-quiet-legal">
          <code>curl -fsSL https://aquariuslab.org/install.sh | sh</code>
          <a href={COMPUTER_REPO_URL}>install on macOS / Linux / Windows</a>
          <a href="https://donate.aquariuslab.org/">donate</a>
        <a href="https://terms.aquariuslab.org/">terms</a>
          <a href="https://privacy.aquariuslab.org/">privacy</a>
        </span>
      </footer>
      </div>
    </div>
  );
}
