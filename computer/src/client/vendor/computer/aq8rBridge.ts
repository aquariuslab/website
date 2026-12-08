import { AQ8R_NETLIST } from './netlist';

export interface Aq8rTelemetry {
  regs: [number, number, number, number];
  pc: number;
  z: number;
  c: number;
  halt: number;
  cycles: number;
  junctionCount: number;
  romFetchAddr: number;
  fetchedWord: number;
  ramAccessAddr: number;
  ramWasWrite: boolean;
  bits: Uint8Array;
  pressures: Float32Array;
  ramBytes: Uint8Array;
  version: number;
}

type OutputListener = (text: string, clear?: boolean) => void;

class Aq8rWorkerBridge {
  private worker: Worker | null = null;
  private paused = false;
  private transcript = '';
  private listeners = new Set<OutputListener>();
  private telemetry: Aq8rTelemetry = {
    regs: [0, 0, 0, 0],
    pc: 0,
    z: 0,
    c: 0,
    halt: 0,
    cycles: 0,
    junctionCount: AQ8R_NETLIST.junctionCount,
    romFetchAddr: 0,
    fetchedWord: 0,
    ramAccessAddr: 0,
    ramWasWrite: false,
    bits: new Uint8Array(AQ8R_NETLIST.junctionCount),
    pressures: new Float32Array(AQ8R_NETLIST.junctionCount),
    ramBytes: new Uint8Array(240),
    version: 0,
  };

  ensureStarted(): void {
    if (this.worker || typeof Worker === 'undefined') return;
    const w = new Worker(new URL('./aq8r.worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = (ev: MessageEvent) => {
      const msg = ev.data;
      if (msg.type === 'clear') {
        this.transcript = '';
        this.listeners.forEach((cb) => cb('', true));
      } else if (msg.type === 'tx') {
        this.appendText(msg.text as string);
      } else if (msg.type === 'telemetry') {
        this.telemetry = {
          regs: msg.regs,
          pc: msg.pc,
          z: msg.z,
          c: msg.c,
          halt: msg.halt,
          cycles: msg.cycles,
          junctionCount: msg.junctionCount,
          romFetchAddr: msg.romFetchAddr ?? 0,
          fetchedWord: msg.fetchedWord ?? 0,
          ramAccessAddr: msg.ramAccessAddr ?? 0,
          ramWasWrite: Boolean(msg.ramWasWrite),
          bits: msg.bits,
          pressures: msg.pressures,
          ramBytes: msg.ramBytes ?? this.telemetry.ramBytes,
          version: this.telemetry.version + 1,
        };
      }
    };
    this.worker = w;
    if (this.paused) {
      w.postMessage({ type: 'setRunning', running: false });
    }
  }

  private appendText(chunk: string): void {
    let out = this.transcript;
    for (let i = 0; i < chunk.length; i++) {
      const ch = chunk[i];
      if (ch === '\b') {
        if (out.length > 0 && out[out.length - 1] !== '\n') {
          out = out.slice(0, -1);
        }
      } else {
        out += ch;
      }
    }
    // Keep transcript cleanly bounded
    if (out.length > 8000) {
      out = out.slice(-6000);
    }
    this.transcript = out;
    this.listeners.forEach((cb) => cb(this.transcript, false));
  }

  getTranscript(): string {
    return this.transcript;
  }

  getTelemetry(): Aq8rTelemetry {
    return this.telemetry;
  }

  subscribe(cb: OutputListener): () => void {
    this.ensureStarted();
    this.listeners.add(cb);
    cb(this.transcript, false);
    return () => {
      this.listeners.delete(cb);
    };
  }

  sendRawKeys(text: string): void {
    this.ensureStarted();
    this.worker?.postMessage({ type: 'rx', text });
  }

  /**
   * Submit a full command line cleanly:
   * - If the user typed assembly after `run ` or `asm ` (e.g. `run ldi r0, 65; st r0, [0xf0]`),
   *   assembles it via `assembleAq8r` and feeds the resulting `run <hex>\n` straight into TERM_IN
   *   so the AQ-8R monitor ROM itself loads and executes it through MMIO 0xF3..0xF5!
   * - Otherwise sends the raw keystrokes + `\n` directly to `TERM_IN` (0xF1).
   */
  submitCommandLine(line: string): void {
    this.ensureStarted();
    const trimmed = line.trim();
    const runMatch = /^(?:run|asm)\s+(.+)$/i.exec(trimmed);
    if (runMatch) {
      const arg = runMatch[1].trim();
      const isPureHex = /^[0-9a-fA-F]{4}(\s+[0-9a-fA-F]{4})*$/.test(arg);
      if (!isPureHex) {
        this.worker?.postMessage({ type: 'runAsm', source: arg });
        return;
      }
    }
    this.worker?.postMessage({ type: 'rx', text: `${line}\n` });
  }

  reset(): void {
    this.ensureStarted();
    this.worker?.postMessage({ type: 'reset' });
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.worker?.postMessage({ type: 'setRunning', running: !paused });
  }
}

export const aq8rBridge = new Aq8rWorkerBridge();
