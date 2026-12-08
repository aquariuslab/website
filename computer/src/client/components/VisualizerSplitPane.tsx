import { useEffect, useRef, useState } from 'react';

export type VisualizerVessel = 'water' | 'sapphire';

/** Live computer state mirrored into the embedded visualizer. */
export interface ComputerTelemetryMessage {
  type: 'aq-computer-telemetry';
  machine: string;
  passHActive: boolean;
  offline: boolean;
  activeProject: string | null;
  vessel: VisualizerVessel;
  commandCount: number;
  stateMutationSeq?: number;
  activePhase12Mask?: number;
  shellEnergy?: number;
}

export interface VisualizerSplitPaneProps {
  vessel: VisualizerVessel;
  telemetry: ComputerTelemetryMessage;
  onVesselChange: (vessel: VisualizerVessel) => void;
  onClose: () => void;
}

const VESSEL_LABEL: Record<VisualizerVessel, string> = {
  water: 'water · PMMA D12',
  sapphire: 'sapphire',
};

export function visualizerEmbedSrc(vessel: VisualizerVessel): string {
  return `/visualizer/?embed=1&vessel=${vessel}`;
}

/**
 * Embedded split-screen visualizer (`VisualizerSplitPane.tsx`).
 *
 * Hosts the full 3D visualizer build from the same origin (`/visualizer/`, precached by
 * `/sw.js`, so it keeps running with the network severed). The iframe `src` is fixed at
 * mount; vessel switches and live computer state travel over same-origin `postMessage`
 * so the scene never reloads while the visitor works.
 */
export function VisualizerSplitPane({
  vessel,
  telemetry,
  onVesselChange,
  onClose,
}: VisualizerSplitPaneProps) {
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const [initialSrc] = useState(() => visualizerEmbedSrc(vessel));
  const [ready, setReady] = useState(false);
  const onVesselChangeRef = useRef(onVesselChange);
  onVesselChangeRef.current = onVesselChange;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== frameRef.current?.contentWindow) return;
      const data = event.data as { type?: string; vessel?: string } | null;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'aq-visualizer-ready') {
        setReady(true);
      } else if (data.type === 'aq-visualizer-vessel') {
        if (data.vessel === 'water' || data.vessel === 'sapphire') {
          onVesselChangeRef.current(data.vessel);
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    frameRef.current?.contentWindow?.postMessage(telemetry, window.location.origin);
  }, [ready, telemetry]);

  return (
    <aside
      className="aq-vis-split"
      aria-label="visualizer"
      data-visualizer-split
      data-visualizer-vessel={vessel}
      data-visualizer-ready={ready ? 'true' : 'false'}
    >
      <div className="aq-vis-split-head">
        <div className="aq-vis-vessels" role="group" aria-label="vessel">
          {(['water', 'sapphire'] as const).map((v) => (
            <button
              key={v}
              type="button"
              className={`aq-vis-vessel-btn${vessel === v ? ' is-active' : ''}`}
              aria-pressed={vessel === v}
              data-vessel-btn={v}
              onClick={() => onVesselChange(v)}
            >
              {VESSEL_LABEL[v]}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="aq-vis-close"
          onClick={onClose}
          aria-label="close visualizer"
          data-visualizer-close
        >
          close
        </button>
      </div>
      <div className="aq-vis-split-body">
        <iframe
          ref={frameRef}
          className="aq-vis-frame"
          src={initialSrc}
          title="aquarius visualizer"
          allow="fullscreen; xr-spatial-tracking"
          data-visualizer-frame
        />
      </div>
    </aside>
  );
}
