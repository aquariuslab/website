import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type BiosBootTargetId,
  type BiosSnapshot,
  type CustomOsBundleInput,
} from '../runtime/engine/biosBootloader.ts';
import type { SubstrateCapacityEnvelope } from '../runtime/engine/substrateCapacityContract.ts';
import type { ParticleSubstrateSnapshot } from '../runtime/particleSubstrateManager.ts';

const MIB = 1024 * 1024;

function formatBytesCompact(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes >= 1024 * MIB) return `${(bytes / (1024 * MIB)).toFixed(2)} GiB`;
  if (bytes >= MIB) return `${(bytes / MIB).toFixed(bytes % MIB === 0 ? 0 : 1)} MiB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${Math.round(bytes)} B`;
}

function formatFlopsRate(flops: number): string {
  if (!Number.isFinite(flops) || flops <= 0) return '0 FLOP/s';
  if (flops >= 1e12) return `${(flops / 1e12).toFixed(2)} TFLOP/s`;
  if (flops >= 1e9) return `${(flops / 1e9).toFixed(2)} GFLOP/s`;
  if (flops >= 1e6) return `${(flops / 1e6).toFixed(2)} MFLOP/s`;
  if (flops >= 1e3) return `${(flops / 1e3).toFixed(1)} kFLOP/s`;
  return `${Math.round(flops)} FLOP/s`;
}

export interface BiosSplashPanelProps {
  readonly bios: BiosSnapshot;
  readonly substrate: ParticleSubstrateSnapshot;
  readonly envelope: SubstrateCapacityEnvelope | null;
  readonly onEnterBios: () => void;
  readonly onSkipSplash: () => void;
  readonly onSelectTarget: (targetId: BiosBootTargetId) => void;
  readonly onSelectRamBytes: (ramBytes: number) => void;
  readonly onAttachCustomBundle: (bundle: CustomOsBundleInput) => void;
  readonly onClearCustomBundle: () => void;
  readonly onBootNow: () => void;
}

export function BiosSplashPanel({
  bios,
  substrate,
  envelope,
  onEnterBios,
  onSkipSplash,
  onSelectTarget,
  onSelectRamBytes,
  onAttachCustomBundle,
  onClearCustomBundle,
  onBootNow,
}: BiosSplashPanelProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const dtbInputRef = useRef<HTMLInputElement>(null);
  const initrdInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  // Staged custom files (so user can attach image first, then optionally add .dtb and initrd)
  const [stagedImage, setStagedImage] = useState<{ name: string; bytes: Uint8Array } | null>(null);
  const [stagedDtb, setStagedDtb] = useState<{ name: string; bytes: Uint8Array } | null>(null);
  const [stagedInitrd, setStagedInitrd] = useState<{ name: string; bytes: Uint8Array } | null>(null);

  const commitStagedBundle = useCallback(
    (
      nextImage: { name: string; bytes: Uint8Array } | null,
      nextDtb: { name: string; bytes: Uint8Array } | null,
      nextInitrd: { name: string; bytes: Uint8Array } | null
    ) => {
      if (!nextImage) return;
      onAttachCustomBundle({
        imageName: nextImage.name,
        imageBytes: nextImage.bytes,
        dtbName: nextDtb?.name ?? null,
        dtbBytes: nextDtb?.bytes ?? null,
        initrdName: nextInitrd?.name ?? null,
        initrdBytes: nextInitrd?.bytes ?? null,
      });
    },
    [onAttachCustomBundle]
  );

  // Global keyboard handler while BIOS SPLASH is open
  useEffect(() => {
    if (bios.state !== 'SPLASH') return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'F2' || ev.key === 'b' || ev.key === 'B') {
        ev.preventDefault();
        onEnterBios();
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        onSkipSplash();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bios.state, onEnterBios, onSkipSplash]);

  const handleFileLoad = async (
    kind: 'image' | 'dtb' | 'initrd',
    file: File | undefined
  ) => {
    if (!file) return;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const entry = { name: file.name, bytes };
    if (kind === 'image') {
      setStagedImage(entry);
      commitStagedBundle(entry, stagedDtb, stagedInitrd);
    } else if (kind === 'dtb') {
      setStagedDtb(entry);
      commitStagedBundle(stagedImage, entry, stagedInitrd);
    } else {
      setStagedInitrd(entry);
      commitStagedBundle(stagedImage, stagedDtb, entry);
    }
  };

  const handleDrop = async (ev: React.DragEvent<HTMLDivElement>) => {
    ev.preventDefault();
    setDragActive(false);
    const files = Array.from(ev.dataTransfer.files);
    if (files.length === 0) return;
    let nextImg = stagedImage;
    let nextDtb = stagedDtb;
    let nextInitrd = stagedInitrd;

    for (const file of files) {
      const lower = file.name.toLowerCase();
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (lower.endsWith('.dtb')) {
        nextDtb = { name: file.name, bytes };
      } else if (
        lower.includes('initrd') ||
        lower.includes('rootfs') ||
        lower.endsWith('.cpio') ||
        lower.endsWith('.gz') ||
        lower.endsWith('.zst') ||
        lower.endsWith('.xz')
      ) {
        nextInitrd = { name: file.name, bytes };
      } else {
        nextImg = { name: file.name, bytes };
      }
    }
    setStagedImage(nextImg);
    setStagedDtb(nextDtb);
    setStagedInitrd(nextInitrd);
    commitStagedBundle(nextImg, nextDtb, nextInitrd);
  };

  if (bios.state === 'RUNNING') {
    return null;
  }

  const backendLabel = !envelope
    ? substrate.phase === 'calibrating'
      ? 'Running 50 ms Pass H calibration pulse...'
      : 'Probing WebGPU GPUSupportedLimits...'
    : envelope.isHardwareWebGpu
      ? `Hardware WebGPU · ${envelope.deviceName}`
      : envelope.isSoftwareWebGpuFallback
        ? `Software WebGPU Fallback · ${envelope.deviceName}`
        : `CPU FP32 Particle Fallback · ${envelope.deviceName}`;

  if (bios.state === 'SPLASH') {
    const pct = Math.round(bios.splashProgress01 * 100);
    return (
      <div
        className="aq-bios-overlay aq-bios-overlay--splash"
        role="dialog"
        aria-label="Aquarius BIOS Splash"
        data-bios-overlay
        data-bios-state="SPLASH"
      >
        <div className="aq-bios-splash-card">
          <button
            type="button"
            className="aq-bios-glyph-wrap aq-bios-glyph-button"
            onClick={onSkipSplash}
            data-bios-skip-splash
            aria-label={`Boot ${bios.selectedTarget.shortLabel}`}
          >
            <svg
              className="aq-bios-glyph"
              viewBox={bios.glyph.viewBox}
              width="64"
              height="64"
              aria-hidden="true"
            >
              <path
                d={bios.glyph.path}
                fill="none"
                stroke="currentColor"
                strokeWidth={bios.glyph.strokeWidth}
                strokeLinejoin="miter"
                strokeMiterlimit="10"
              />
            </svg>
            <span className="aq-bios-visually-hidden">
              [Enter] Boot {bios.selectedTarget.shortLabel} ({(bios.splashRemainingMs / 1000).toFixed(1)}s)
            </span>
          </button>

          <div className="aq-bios-splash-meta" aria-hidden="true">
          <div className="aq-bios-title">AQUARIUS SUBSTRATE BIOS</div>
          <div className="aq-bios-subtitle">
            Layer-0 Headless Particle Engine · Pass H 57.585 b/p (56-bit / 7-byte full-state)
          </div>

          <div className="aq-bios-telemetry" data-bios-substrate-readout>
            <div className="aq-bios-kv">
              <span>SUBSTRATE</span>
              <span>{backendLabel}</span>
            </div>
            <div className="aq-bios-kv">
              <span>ENGINE ENVELOPE</span>
              <span>
                {envelope
                  ? `E_max ${envelope.E_max.toLocaleString('en-US')} · N_max ${envelope.N_max.toLocaleString('en-US')} particles`
                  : 'calibrating...'}
              </span>
            </div>
            <div className="aq-bios-kv">
              <span>PARTICLE RAM CEILING</span>
              <span>
                {envelope
                  ? `R_max ${formatBytesCompact(envelope.maxGuestRamBytes)} · ${formatFlopsRate(envelope.derivedFlopsCeiling)} peak`
                  : 'probing limits...'}
              </span>
            </div>
            <div className="aq-bios-kv">
              <span>CRT ENCODED DEPTH</span>
              <span>10^15 exact · 12 independent Theorem A17 channels</span>
            </div>
          </div>

          <div className="aq-bios-progress" aria-hidden="true">
            <div className="aq-bios-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          </div>

          <div className="aq-bios-actions">
            <button
              type="button"
              className="aq-bios-splash-whisper"
              onClick={onEnterBios}
              data-bios-enter-menu
            >
              aquarius · press F2 for BIOS · sideload OS
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (bios.state === 'BIOS_MENU') {
    const canBoot =
      bios.selectedTargetId !== 'custom-sideload' ||
      Boolean(bios.customValidation?.ok);

    return (
      <div
        className="aq-bios-overlay"
        role="dialog"
        aria-label="Aquarius BIOS Setup and OS Sideloader"
        data-bios-overlay
        data-bios-state="BIOS_MENU"
      >
        <div className="aq-bios-menu-card">
          <div className="aq-bios-menu-head">
            <div className="aq-bios-menu-brand">
              <svg viewBox={bios.glyph.viewBox} width="26" height="26" aria-hidden="true">
                <path
                  d={bios.glyph.path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={bios.glyph.strokeWidth}
                />
              </svg>
              <div>
                <div className="aq-bios-title">AQUARIUS BIOS SETUP</div>
                <div className="aq-bios-subtitle">{backendLabel}</div>
              </div>
            </div>
            <div className="aq-bios-meta-pill">
              R_max {formatBytesCompact(bios.maxGuestRamBytes)} · E_max {envelope?.E_max ?? 1}
            </div>
          </div>

          <div className="aq-bios-section">
            <div className="aq-bios-section-label">1. BOOT TARGET</div>
            <div className="aq-bios-targets" role="radiogroup" aria-label="Boot target">
              {bios.builtinTargets.map((target) => {
                const selected = bios.selectedTargetId === target.id;
                return (
                  <button
                    key={target.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`aq-bios-target${selected ? ' is-selected' : ''}`}
                    onClick={() => onSelectTarget(target.id)}
                    data-bios-target={target.id}
                  >
                    <span className="aq-bios-target-name">{target.label}</span>
                    <span className="aq-bios-target-meta">
                      {target.isa.toUpperCase()} · {target.coreLogicalJunctions.toLocaleString('en-US')} core junctions
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                role="radio"
                aria-checked={bios.selectedTargetId === 'custom-sideload'}
                className={`aq-bios-target${bios.selectedTargetId === 'custom-sideload' ? ' is-selected' : ''}`}
                onClick={() => onSelectTarget('custom-sideload')}
                data-bios-target="custom-sideload"
              >
                <span className="aq-bios-target-name">Custom OS Sideload (RV32IMA / Linux Image)</span>
                <span className="aq-bios-target-meta">
                  Flat RV32IMA .bin or Linux Image + optional .dtb / initrd
                </span>
              </button>
            </div>
          </div>

          <div className="aq-bios-section">
            <div className="aq-bios-section-label">
              2. INITIAL PARTICLE-BACKED RAM ({formatBytesCompact(bios.configuredRamBytes)} / {formatBytesCompact(bios.maxGuestRamBytes)} R_max)
            </div>
            <div className="aq-bios-ram-row">
              {bios.ramOptionsBytes.map((bytes) => {
                const active = bios.configuredRamBytes === bytes;
                return (
                  <button
                    key={bytes}
                    type="button"
                    className={`aq-btn aq-btn--compact${active ? ' is-active-ram' : ''}`}
                    onClick={() => onSelectRamBytes(bytes)}
                    data-bios-ram-mib={Math.round(bytes / MIB)}
                  >
                    {Math.round(bytes / MIB)} MiB
                  </button>
                );
              })}
            </div>
            <div className="aq-bios-ram-footprint">
              {bios.ramFootprint.requiredRamParticles.toLocaleString('en-US')} Pass H particles (586/page · 7 B/p usable) ·{' '}
              {formatBytesCompact(bios.ramFootprint.gpuCoordBytes)} GPU coord buffer ·{' '}
              {bios.ramFootprint.logicalA13RamJunctions.toLocaleString('en-US')} A13 junctions
            </div>
          </div>

          <div className="aq-bios-section">
            <div className="aq-bios-section-label">3. SIDELOAD OS IMAGE (OPTIONAL)</div>
            <div
              className={`aq-bios-dropzone${dragActive ? ' is-drag' : ''}`}
              onDragOver={(ev) => {
                ev.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(ev) => void handleDrop(ev)}
              data-bios-dropzone
            >
              <div className="aq-bios-drop-copy">
                Drop RV32IMA <code>Image</code> / <code>.bin</code>, optional <code>.dtb</code>, or <code>initrd</code> here
              </div>
              <div className="aq-bios-file-btns">
                <button
                  type="button"
                  className="aq-btn aq-btn--compact"
                  onClick={() => imageInputRef.current?.click()}
                  data-bios-pick-image
                >
                  {stagedImage ? `Image: ${stagedImage.name}` : 'Choose Kernel Image / .bin'}
                </button>
                <button
                  type="button"
                  className="aq-btn aq-btn--compact"
                  onClick={() => dtbInputRef.current?.click()}
                  data-bios-pick-dtb
                >
                  {stagedDtb ? `DTB: ${stagedDtb.name}` : 'Optional .dtb'}
                </button>
                <button
                  type="button"
                  className="aq-btn aq-btn--compact"
                  onClick={() => initrdInputRef.current?.click()}
                  data-bios-pick-initrd
                >
                  {stagedInitrd ? `Initrd: ${stagedInitrd.name}` : 'Optional initrd'}
                </button>
                {stagedImage && (
                  <button
                    type="button"
                    className="aq-btn aq-btn--compact"
                    onClick={() => {
                      setStagedImage(null);
                      setStagedDtb(null);
                      setStagedInitrd(null);
                      onClearCustomBundle();
                    }}
                    data-bios-clear-custom
                  >
                    clear
                  </button>
                )}
              </div>
              <input
                ref={imageInputRef}
                type="file"
                hidden
                data-bios-input-image
                onChange={(ev) => {
                  void handleFileLoad('image', ev.target.files?.[0]);
                  ev.target.value = '';
                }}
              />
              <input
                ref={dtbInputRef}
                type="file"
                accept=".dtb"
                hidden
                data-bios-input-dtb
                onChange={(ev) => {
                  void handleFileLoad('dtb', ev.target.files?.[0]);
                  ev.target.value = '';
                }}
              />
              <input
                ref={initrdInputRef}
                type="file"
                hidden
                data-bios-input-initrd
                onChange={(ev) => {
                  void handleFileLoad('initrd', ev.target.files?.[0]);
                  ev.target.value = '';
                }}
              />
            </div>

            {bios.customValidation && (
              <div
                className={`aq-bios-validation${bios.customValidation.ok ? ' is-ok' : ' is-err'}`}
                data-bios-validation={bios.customValidation.ok ? 'ok' : 'error'}
              >
                {bios.customValidation.ok ? (
                  <>
                    VALIDATED: {bios.customValidation.image.format} (
                    {formatBytesCompact(bios.customValidation.image.byteLength)})
                    {bios.customValidation.dtb
                      ? ` · DTB ${bios.customValidation.dtb.isAquariusCompatible ? 'Aquarius FDT' : 'custom FDT'}`
                      : ' · default Aquarius DTB'}
                    {bios.customValidation.initrd
                      ? ` · initrd (${bios.customValidation.initrd.format})`
                      : ''}
                  </>
                ) : (
                  <>
                    REJECTED [{bios.customValidation.errors[0]?.code}]:{' '}
                    {bios.customValidation.errors[0]?.message}
                  </>
                )}
              </div>
            )}

            {bios.lastError && !bios.customValidation && (
              <div className="aq-bios-validation is-err" data-bios-error={bios.lastError.code}>
                [{bios.lastError.code}] {bios.lastError.message}
              </div>
            )}
          </div>

          <div className="aq-bios-actions">
            <button
              type="button"
              className="aq-btn aq-btn--bios-primary"
              disabled={!canBoot}
              onClick={onBootNow}
              data-bios-boot-submit
            >
              Boot {bios.selectedTarget.shortLabel} on Particle Substrate
            </button>
          </div>
        </div>
      </div>
    );
  }

  // LOAD_IMAGE / BOOT_ON_PARTICLES non-blocking boot banner
  return (
    <div
      className="aq-bios-loading-bar"
      role="status"
      aria-live="polite"
      data-bios-state={bios.state}
    >
      <svg viewBox={bios.glyph.viewBox} width="16" height="16" aria-hidden="true">
        <path d={bios.glyph.path} fill="none" stroke="currentColor" strokeWidth="2.6" />
      </svg>
      <span>
        {bios.state === 'LOAD_IMAGE'
          ? `Loading ${bios.selectedTarget.shortLabel} (${formatBytesCompact(bios.configuredRamBytes)}) into GPU-private particle buffers...`
          : `Booting ${bios.selectedTarget.shortLabel} on Pass H particle junctions...`}
      </span>
    </div>
  );
}
