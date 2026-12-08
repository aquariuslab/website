import { useCallback, useEffect, useRef, useState } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import computerMd from '../../../copy/computer.md';
import { parseStructuredCopy } from '../../shared/copyParser';
import {
  HTTPC_AUTHENTICATED_STATUS_LABEL,
  HTTPC_GUEST_STATUS_LABEL,
  HTTPC_INTERNET_OFF_MESSAGE,
  parseHttpcShellCommand,
  type HttpcSessionState,
  type HttpcShellCommandOutcome,
  type HttpcShellTransport,
} from '../runtime/httpcShellTransport';
import {
  OPTIONAL_RESTORE_LABEL,
  unifiedComputerBridge,
  type ComputerBridgeSnapshot,
} from '../runtime/unifiedComputerBridge';

const COMPUTER_COPY = parseStructuredCopy(computerMd);
const MIB = 1024 * 1024;

type VmState = 'loading' | 'ready' | 'error';

declare global {
  interface Window {
    __linuxTerminal?: {
      send: (text: string) => Promise<void>;
      getOutput: () => string;
      getState: () => VmState;
      getSnapshot: () => ComputerBridgeSnapshot;
      growGuestMemory: (mib: number) => Promise<void>;
      cancelActive: () => boolean;
      stageFile: (name: string, content: string | Uint8Array) => Promise<void>;
      execHttpcCommand: (commandLine: string) => Promise<HttpcShellCommandOutcome>;
      dispatchAqv2Pulse: () => ReturnType<typeof unifiedComputerBridge.dispatchAqv2CrtPulse>;
    };
  }
}

export interface LinuxTerminalProps {
  readonly authenticated?: boolean;
  readonly phoneHidden?: boolean;
  readonly onShellReady?: () => void;
  readonly onOpenBios?: () => void;
  readonly httpcTransport: HttpcShellTransport;
  readonly httpcState: HttpcSessionState;
  /** Internet ON/OFF switch position (OFF answers httpc egress locally). */
  readonly internetEnabled?: boolean;
  /** Called with each non-empty line entered at the shell (drives visualizer telemetry). */
  readonly onShellCommand?: (line: string) => void;
}

/**
 * Substrate-First Cold-Boot Linux RV32IMA Terminal (`LinuxTerminal.tsx`)
 *
 * Lifecycle:
 *   1. Waits for Layer-0 WebGPU particle substrate calibration + Aquarius BIOS splash
 *      (`bios.state === 'LOAD_IMAGE'`).
 *   2. Boots Linux 6.5.12 (or any validated BIOS-sideloaded RV32IMA/Linux image) directly
 *      onto GPU-private particle buffers via `unifiedComputerBridge.bootFromBiosPlan(...)`.
 *   3. Streams UART output interactively while keeping a cooperative RAF step loop.
 *   4. Routes `netget`/`httpc`/`curl` shell commands through `@httpc-airgap`'s
 *      `httpcShellTransport` (strictly offline `401 HTTPC_AIRGAP_AUTH_REQUIRED` for guests;
 *      commitment-verified `httpc` internet when signed in with email).
 */
export function LinuxTerminal({
  phoneHidden = false,
  onShellReady,
  onOpenBios,
  httpcTransport,
  httpcState,
  internetEnabled = true,
  onShellCommand,
}: LinuxTerminalProps) {
  const onShellCommandRef = useRef(onShellCommand);
  onShellCommandRef.current = onShellCommand;
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const termRef = useRef<Terminal | null>(null);
  const fitRef = useRef<FitAddon | null>(null);
  const rafRef = useRef<number | null>(null);
  const stepInFlightRef = useRef<boolean>(false);
  const bootInFlightRef = useRef<boolean>(false);
  const lineBufRef = useRef<string>('');
  const outputBufRef = useRef<string>('');
  const onShellReadyRef = useRef(onShellReady);
  onShellReadyRef.current = onShellReady;
  const httpcTransportRef = useRef(httpcTransport);
  httpcTransportRef.current = httpcTransport;

  const stateLoading =
    COMPUTER_COPY.fields['Linux state loading'] || 'booting kernel on particle substrate...';
  const stateReady =
    COMPUTER_COPY.fields['Linux state ready'] || 'running on particle junctions';
  const stateError = COMPUTER_COPY.fields['Linux state error'] || 'cold boot failed';

  const [snap, setSnap] = useState<ComputerBridgeSnapshot>(() => unifiedComputerBridge.getSnapshot());
  const vmState: VmState =
    snap.state === 'error'
      ? 'error'
      : snap.state === 'ready' || snap.state === 'paused'
        ? 'ready'
        : 'loading';

  const statusDetail =
    vmState === 'error'
      ? snap.errorMessage || stateError
      : vmState === 'ready'
        ? stateReady
        : snap.bios.state === 'SPLASH'
          ? 'BIOS splash active'
          : snap.bios.state === 'BIOS_MENU'
            ? 'BIOS setup open'
            : stateLoading;

  const appendTerminalText = useCallback((text: string) => {
    outputBufRef.current += text;
    if (outputBufRef.current.length > 32768) {
      outputBufRef.current = outputBufRef.current.slice(-24576);
    }
    termRef.current?.write(text);
  }, []);

  const runHttpcCommand = useCallback(
    async (commandLine: string): Promise<HttpcShellCommandOutcome> => {
      const outcome = await httpcTransportRef.current.tryHandleShellCommand(commandLine);
      if (outcome.handled) {
        if (outcome.stdout) {
          appendTerminalText(`\r\n${outcome.stdout.replace(/\r?\n/g, '\r\n')}\r\n`);
        }
        if (outcome.stderr) {
          appendTerminalText(`\r\n\x1b[33m${outcome.stderr.replace(/\r?\n/g, '\r\n')}\x1b[0m\r\n`);
        }
      }
      return outcome;
    },
    [appendTerminalText]
  );

  const startBootFromBios = useCallback(async () => {
    const term = termRef.current;
    if (!term || bootInFlightRef.current) return;
    const currentBios = unifiedComputerBridge.getBiosSnapshot();
    if (currentBios.activeBootPlan?.target.id === 'aq8r-monitor') {
      await unifiedComputerBridge.bootFromBiosPlan(currentBios.activeBootPlan);
      onShellReadyRef.current?.();
      return;
    }

    bootInFlightRef.current = true;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      window.clearTimeout(rafRef.current);
      rafRef.current = null;
    }
    stepInFlightRef.current = false;

    outputBufRef.current = '';
    lineBufRef.current = '';
    term.reset();

    const plan = currentBios.activeBootPlan;
    const targetName = plan?.customBundle?.imageName
      ? `custom sideload '${plan.customBundle.imageName}'`
      : plan?.target.label ?? 'Linux 6.5.12 RV32IMA on Particle Junctions';
    const ramMiB = Math.round((plan?.configuredRamBytes ?? 16 * MIB) / MIB);
    term.writeln(
      `\x1b[90m[aquarius] Layer-0 particle pool allocated (${ramMiB} MiB) · cold-booting ${targetName}...\x1b[0m`
    );

    try {
      const params =
        typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      const allowSoftwareWebGpu = params?.get('allowSoftwareWebGpu') === '1';
      const backendParam = params?.get('backend') as
        | 'auto'
        | 'webgpu'
        | 'cpu-particle'
        | 'cpu-reference'
        | null;

      const booted = plan
        ? await unifiedComputerBridge.bootFromBiosPlan(plan, {
            warmupInstructions: 32,
            allowSoftwareWebGpu,
            backend: backendParam ?? 'auto',
          })
        : await unifiedComputerBridge.bootCold({
            guestRamBytes: ramMiB * MIB,
            warmupInstructions: 32,
            allowSoftwareWebGpu,
            backend: backendParam ?? 'auto',
          });

      const tierNote = booted.backend.isHardwareGpuCompute
        ? 'hardware WebGPU'
        : booted.backend.isSoftwareWebGpuFallback
          ? 'software WebGPU fallback'
          : 'CPU FP32 fallback';
      const subEnv = booted.substrateEnvelope;
      const subSummary = subEnv
        ? ` · E=${subEnv.E_active}/${subEnv.E_max} · R_max=${Math.round(subEnv.maxGuestRamBytes / MIB)} MiB · CRT=10^15`
        : '';
      term.writeln(
        `\x1b[90m[aquarius] backend: ${booted.backend.label} (${tierNote}) · ${booted.memory.requestedGuestMiB} MiB RAM · ${booted.coreLogicalJunctions.toLocaleString('en-US')} core junctions${subSummary}\x1b[0m`
      );
      onShellReadyRef.current?.();

      const tick = () => {
        const cur = unifiedComputerBridge.getSnapshot();
        const scheduleNext = () => {
          const latest = unifiedComputerBridge.getSnapshot();
          if (latest.state !== 'ready') return;
          if (!latest.promptReached && latest.backend.isGpuCompute && !latest.paused) {
            rafRef.current = window.setTimeout(tick, 0);
          } else {
            rafRef.current = window.requestAnimationFrame(tick);
          }
        };
        if (
          cur.state === 'ready' &&
          !cur.paused &&
          !stepInFlightRef.current &&
          !unifiedComputerBridge.isPrimaryTransactionPending()
        ) {
          stepInFlightRef.current = true;
          void unifiedComputerBridge
            .stepInstructions(undefined, { background: true })
            .catch(() => {
              // Surface errors via bridge snapshot without unhandled rejection
            })
            .finally(() => {
              stepInFlightRef.current = false;
              scheduleNext();
            });
          return;
        }
        rafRef.current = window.requestAnimationFrame(tick);
      };
      rafRef.current = window.requestAnimationFrame(tick);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      term.writeln(`\x1b[31m[aquarius] ${stateError}: ${msg}\x1b[0m`);
      onShellReadyRef.current?.();
    } finally {
      bootInFlightRef.current = false;
    }
  }, [stateError]);

  useEffect(() => {
    const unsubState = unifiedComputerBridge.subscribe((nextSnap) => {
      setSnap(nextSnap);
    });
    const unsubUart = unifiedComputerBridge.subscribeUart((chunk) => {
      appendTerminalText(chunk);
    });
    return () => {
      unsubState();
      unsubUart();
    };
  }, [appendTerminalText]);

  // Trigger GPU particle boot automatically whenever BIOS enters LOAD_IMAGE
  useEffect(() => {
    if (snap.bios.state === 'LOAD_IMAGE' && !bootInFlightRef.current) {
      void startBootFromBios();
    }
  }, [snap.bios.state, startBootFromBios]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const term = new Terminal({
      cursorBlink: true,
      fontFamily: 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Monaco, Consolas, monospace',
      fontSize: 12.5,
      lineHeight: 1.38,
      scrollback: 2000,
      theme: {
        background: '#050505',
        foreground: '#e8e8e8',
        cursor: '#f0a85a',
        cursorAccent: '#050505',
        selectionBackground: 'rgba(240, 168, 90, 0.24)',
      },
    });

    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(el);
    fit.fit();

    termRef.current = term;
    fitRef.current = fit;

    const dataDisp = term.onData((data) => {
      if (data.includes('\x03')) {
        lineBufRef.current = '';
        unifiedComputerBridge.cancelActive();
        term.write('^C\r\n');
        return;
      }

      // Track typed line so `netget` / `httpc` / `curl` route through the mathematical httpc airgap
      if (data === '\r' || data === '\n') {
        const candidate = lineBufRef.current.trim();
        lineBufRef.current = '';
        if (candidate) onShellCommandRef.current?.(candidate);
        if (candidate && parseHttpcShellCommand(candidate) !== null) {
          term.write('\r\n');
          void runHttpcCommand(candidate);
          return;
        }
      } else if (data === '\x7f' || data === '\b') {
        lineBufRef.current = lineBufRef.current.slice(0, -1);
      } else if (data.length === 1 && data >= ' ' && data <= '~') {
        lineBufRef.current += data;
      }

      void unifiedComputerBridge.writeUart(data).catch(() => {
        // Ignore input received before cold boot completes
      });
    });

    const onResize = () => {
      try {
        fit.fit();
      } catch {
        // ignore
      }
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(el);
    window.addEventListener('resize', onResize);

    window.__linuxTerminal = {
      send: async (text: string) => {
        if (text.includes('\x03')) {
          unifiedComputerBridge.cancelActive();
          return;
        }
        const trimmed = text.trim();
        if (trimmed && parseHttpcShellCommand(trimmed) !== null) {
          await runHttpcCommand(trimmed);
          return;
        }
        await unifiedComputerBridge.writeUart(text);
      },
      getOutput: () => outputBufRef.current,
      getState: () => vmState,
      getSnapshot: () => unifiedComputerBridge.getSnapshot(),
      growGuestMemory: async (mib: number) => {
        await unifiedComputerBridge.growGuestMemory(mib * MIB);
      },
      cancelActive: () => unifiedComputerBridge.cancelActive(),
      stageFile: async (name: string, content: string | Uint8Array) => {
        await unifiedComputerBridge.stageSandboxFile(name, content);
      },
      execHttpcCommand: (commandLine: string) => runHttpcCommand(commandLine),
      dispatchAqv2Pulse: () => unifiedComputerBridge.dispatchAqv2CrtPulse(),
    };

    // If BIOS already transitioned to LOAD_IMAGE before terminal mounted, boot immediately
    if (unifiedComputerBridge.getBiosSnapshot().state === 'LOAD_IMAGE') {
      void startBootFromBios();
    }

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      window.removeEventListener('resize', onResize);
      ro.disconnect();
      dataDisp.dispose();
      term.dispose();
      termRef.current = null;
      fitRef.current = null;
      delete window.__linuxTerminal;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (window.__linuxTerminal) {
      window.__linuxTerminal.getState = () => vmState;
    }
  }, [vmState]);

  const handleGrowRam = async () => {
    const curBytes = snap.memory.requestedGuestBytes;
    const ceiling = Math.min(
      snap.profile.maxRecommendedGuestRamBytes,
      snap.substrateEnvelope?.maxGuestRamBytes ?? snap.profile.maxRecommendedGuestRamBytes
    );
    const nextBytes = Math.min(ceiling, curBytes * 2);
    if (nextBytes <= curBytes) return;
    try {
      const res = await unifiedComputerBridge.growGuestMemory(nextBytes);
      termRef.current?.writeln(
        `\r\n\x1b[90m[aquarius] elastic GPU RAM grown ${Math.round(res.oldBytes / MIB)} -> ${Math.round(res.newBytes / MIB)} MiB (addrBits=${res.addrBits}, preserved=${res.preservedLowerBytes})\x1b[0m`
      );
    } catch (err) {
      termRef.current?.writeln(
        `\r\n\x1b[33m[aquarius] grow RAM declined: ${err instanceof Error ? err.message : String(err)}\x1b[0m`
      );
    }
  };

  const handleAqv2Pulse = async () => {
    try {
      const res = await unifiedComputerBridge.dispatchAqv2CrtPulse();
      termRef.current?.writeln(
        `\r\n\x1b[90m[aquarius] AQV2 (0x${res.magic.toString(16)}) 10^15 CRT x ${res.independentChannels} A17 channels · digest=${res.outputDigest64} · gpuExecuted=${res.gpuExecuted} · ${res.elapsedMs.toFixed(2)} ms\x1b[0m`
      );
    } catch (err) {
      termRef.current?.writeln(
        `\r\n\x1b[33m[aquarius] AQV2 dispatch failed: ${err instanceof Error ? err.message : String(err)}\x1b[0m`
      );
    }
  };

  const handleStageLocalFile = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const staged = await unifiedComputerBridge.stageSandboxFile(file.name, bytes);
    termRef.current?.writeln(
      `\r\n\x1b[90m[aquarius] staged local file '${staged.path}' (${staged.bytes.byteLength} B) at 0x${staged.guestPhysAddr.toString(16)}\x1b[0m`
    );
  };

  const handleOptionalRestoreFile = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    const bytes = new Uint8Array(await file.arrayBuffer());
    await unifiedComputerBridge.restoreOptionalSavedState({
      explicitLabel: OPTIONAL_RESTORE_LABEL,
      confirmNonDefault: true,
      ramBytes: bytes,
    });
    termRef.current?.writeln(
      `\r\n\x1b[33m[aquarius] ${OPTIONAL_RESTORE_LABEL}: loaded ${bytes.byteLength} B from ${file.name}\x1b[0m`
    );
  };

  const ramCeiling = Math.min(
    snap.profile.maxRecommendedGuestRamBytes,
    snap.substrateEnvelope?.maxGuestRamBytes ?? snap.profile.maxRecommendedGuestRamBytes
  );
  const canGrowRam = vmState === 'ready' && snap.memory.requestedGuestBytes < ramCeiling;

  const airgapStatusText = !internetEnabled
    ? HTTPC_INTERNET_OFF_MESSAGE
    : httpcState.authenticated
      ? COMPUTER_COPY.fields['Signed-in airgap label'] || HTTPC_AUTHENTICATED_STATUS_LABEL
      : COMPUTER_COPY.fields['Guest airgap label'] || HTTPC_GUEST_STATUS_LABEL;

  return (
    <section
      className={`aq-pane${phoneHidden ? ' is-phone-hidden' : ''}`}
      aria-label="Linux RV32IMA substrate-first particle computer"
      data-terminal="linux"
      data-vm-state={vmState}
      data-cold-boot-default="true"
      data-compute-backend={snap.backend.computeBackend}
      data-adapter-tier={snap.backend.adapterTier}
      data-is-gpu-compute={snap.backend.isGpuCompute ? 'true' : 'false'}
      data-is-hardware-gpu={snap.backend.isHardwareGpuCompute ? 'true' : 'false'}
      data-guest-ram-mib={Math.round(snap.memory.requestedGuestMiB)}
      data-httpc-airgap-mode={httpcState.airgapMode}
    >
      <div className="aq-pane-head">
        <div className="aq-pane-title-wrap">
          <div className="aq-pane-title">
            {snap.bios.selectedTargetId === 'custom-sideload' && snap.bios.customBundle
              ? `Custom OS · ${snap.bios.customBundle.imageName}`
              : COMPUTER_COPY.fields['Linux title'] || 'Linux 6.5.12 RV32IMA'}
          </div>
          <div className="aq-pane-meta">{COMPUTER_COPY.fields['Linux description']}</div>
        </div>
        <div className="aq-pane-actions">
          <span className={`aq-pane-state${vmState === 'ready' ? ' is-ready' : ''}`}>
            {statusDetail}
          </span>
          <button
            type="button"
            className="aq-btn aq-btn--compact"
            onClick={() => onOpenBios?.()}
            data-open-bios
          >
            {COMPUTER_COPY.fields['Bios button'] || 'BIOS / Sideload'}
          </button>
          <button
            type="button"
            className="aq-btn aq-btn--compact"
            onClick={() => {
              unifiedComputerBridge.getBios().reboot(false);
              unifiedComputerBridge.getBios().skipSplashAndBoot();
            }}
            disabled={vmState === 'loading'}
            data-cold-reset
          >
            {COMPUTER_COPY.fields['Reset button'] || 'cold reset'}
          </button>
          <button
            type="button"
            className="aq-btn aq-btn--compact"
            onClick={() => void handleGrowRam()}
            disabled={!canGrowRam}
            data-grow-ram
          >
            {COMPUTER_COPY.fields['Grow memory button'] || 'grow RAM'}
          </button>
          <button
            type="button"
            className="aq-btn aq-btn--compact"
            onClick={() => void handleAqv2Pulse()}
            disabled={vmState !== 'ready'}
            data-aqv2-pulse
          >
            {COMPUTER_COPY.fields['Aqv2 button'] || 'AQV2 10^15'}
          </button>
          <button
            type="button"
            className="aq-btn aq-btn--compact"
            onClick={() => fileInputRef.current?.click()}
            disabled={vmState !== 'ready'}
            data-stage-file
          >
            {COMPUTER_COPY.fields['Stage file button'] || 'stage file'}
          </button>
          <button
            type="button"
            className="aq-btn aq-btn--compact"
            onClick={() => unifiedComputerBridge.cancelActive()}
            disabled={vmState !== 'ready'}
            data-cancel-cmd
          >
            {COMPUTER_COPY.fields['Cancel button'] || 'cancel'}
          </button>
          <button
            type="button"
            className="aq-btn aq-btn--compact"
            onClick={() => restoreInputRef.current?.click()}
            disabled={vmState !== 'ready'}
            data-optional-restore
            title={OPTIONAL_RESTORE_LABEL}
          >
            {COMPUTER_COPY.fields['Optional restore button'] || OPTIONAL_RESTORE_LABEL}
          </button>
          {!httpcState.authenticated && (
            <a
              className="aq-airgap-link"
              href={httpcState.signInUrl}
              data-httpc-signin-link
            >
              sign in with email
            </a>
          )}
          <input
            ref={fileInputRef}
            type="file"
            hidden
            onChange={(ev) => void handleStageLocalFile(ev)}
          />
          <input
            ref={restoreInputRef}
            type="file"
            hidden
            onChange={(ev) => void handleOptionalRestoreFile(ev)}
          />
        </div>
      </div>

      <div
        className="aq-linux-body"
        ref={containerRef}
        onClick={() => termRef.current?.focus()}
      />

      <div
        className={`aq-linux-note aq-airgap-bar${internetEnabled && httpcState.authenticated ? ' is-authenticated' : ' is-airgapped'}`}
        data-linux-offline-note
        data-internet-enabled={internetEnabled ? 'true' : 'false'}
        data-httpc-status-badge
      >
        <span className="aq-airgap-status">
          <span className="aq-airgap-dot" aria-hidden="true" />
          <span>{airgapStatusText}</span>
        </span>
        <span className="aq-airgap-actions">
          {internetEnabled && httpcState.authenticated ? (
            <>
              <span className="aq-airgap-email">{httpcState.email}</span>
              <button
                type="button"
                className="aq-airgap-link-btn"
                onClick={() => void httpcTransport.signOut()}
                data-httpc-signout
              >
                sign out
              </button>
            </>
          ) : null}
        </span>
      </div>
    </section>
  );
}
