export interface Env {
  BOOT_STREAM: DurableObjectNamespace;
  BOOT_WRITE_SECRET: string;
}

export interface BootDelta {
  seq: number;
  ts: number;
  status: string;
  event: string;
  uart_b64: string;
  uart_bytes_total: number;
  instructions: number;
  cycles: number;
  core_junctions: number;
  ram_junctions: number;
  ram_mb: number;
  ram_tree: string;
  core_evals: number;
  ram_evals: number;
  total_evals: number;
  wall_s: number;
  ips: number;
  checkpoints: number;
  last_cp_insn: number;
  last_cp_hash: string;
  mismatches: number;
  prompt_reached: boolean;
  prompt_insn: number;
  detail: string;
}

interface CheckpointSummary {
  seq: number;
  ts: number;
  event: string;
  instructions: number;
  cycles: number;
  wall_s: number;
  hash: string;
  mismatches: number;
  detail: string;
}

interface Subscriber {
  writer: WritableStreamDefaultWriter<Uint8Array>;
  timer: ReturnType<typeof setInterval>;
}

const encoder = new TextEncoder();

function decodeBase64ToCleanText(b64: string): string {
  if (!b64) return '';
  try {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    let outLen = 0;
    for (let i = 0; i < bin.length; i++) {
      const c = bin.charCodeAt(i);
      if (c !== 0) {
        bytes[outLen++] = c;
      }
    }
    return new TextDecoder('utf-8', { fatal: false, ignoreBOM: false }).decode(bytes.subarray(0, outLen));
  } catch {
    return '';
  }
}

async function verifyBearerSecret(request: Request, expected: string | undefined): Promise<boolean> {
  if (!expected || expected.length < 16) return false;
  const auth = request.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return false;
  const provided = auth.slice(7).trim();
  if (!provided) return false;
  const enc = new TextEncoder();
  const [h1, h2] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(provided)),
    crypto.subtle.digest('SHA-256', enc.encode(expected)),
  ]);
  const a = new Uint8Array(h1);
  const b = new Uint8Array(h2);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export class BootStreamDO {
  private state: DurableObjectState;
  private env: Env;
  private subscribers = new Set<Subscriber>();
  private initialized = false;

  constructor(state: DurableObjectState, env: Env) {
    this.state = state;
    this.env = env;
  }

  private ensureSchema(): void {
    if (this.initialized) return;
    const sql = this.state.storage.sql;
    sql.exec(`
      CREATE TABLE IF NOT EXISTS meta (
        k TEXT PRIMARY KEY,
        v TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        run_id TEXT NOT NULL,
        seq INTEGER NOT NULL,
        ts REAL NOT NULL,
        status TEXT NOT NULL,
        event TEXT NOT NULL,
        uart_b64 TEXT NOT NULL,
        uart_bytes_total INTEGER NOT NULL,
        instructions INTEGER NOT NULL,
        cycles INTEGER NOT NULL,
        core_junctions INTEGER NOT NULL,
        ram_junctions INTEGER NOT NULL,
        ram_mb INTEGER NOT NULL,
        ram_tree TEXT NOT NULL,
        core_evals INTEGER NOT NULL,
        ram_evals INTEGER NOT NULL,
        total_evals INTEGER NOT NULL,
        wall_s REAL NOT NULL,
        ips REAL NOT NULL,
        checkpoints INTEGER NOT NULL,
        last_cp_insn INTEGER NOT NULL,
        last_cp_hash TEXT NOT NULL,
        mismatches INTEGER NOT NULL,
        prompt_reached INTEGER NOT NULL,
        prompt_insn INTEGER NOT NULL,
        detail TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_events_run_seq ON events(run_id, seq);
    `);
    this.initialized = true;
  }

  private getActiveRunId(): string {
    const sql = this.state.storage.sql;
    const cur = sql.exec<{ v: string }>(`SELECT v FROM meta WHERE k = 'active_run_id'`).toArray();
    if (cur.length > 0 && cur[0].v) return cur[0].v;
    const def = 'run-1';
    sql.exec(`INSERT OR REPLACE INTO meta (k, v) VALUES ('active_run_id', ?)`, def);
    return def;
  }

  private setActiveRunId(runId: string): void {
    this.state.storage.sql.exec(
      `INSERT OR REPLACE INTO meta (k, v) VALUES ('active_run_id', ?)`,
      runId
    );
  }

  private buildSnapshot(runId: string) {
    const sql = this.state.storage.sql;
    const rows = sql
      .exec<{
        id: number;
        seq: number;
        ts: number;
        status: string;
        event: string;
        uart_b64: string;
        uart_bytes_total: number;
        instructions: number;
        cycles: number;
        core_junctions: number;
        ram_junctions: number;
        ram_mb: number;
        ram_tree: string;
        core_evals: number;
        ram_evals: number;
        total_evals: number;
        wall_s: number;
        ips: number;
        checkpoints: number;
        last_cp_insn: number;
        last_cp_hash: string;
        mismatches: number;
        prompt_reached: number;
        prompt_insn: number;
        detail: string;
      }>(
        `SELECT * FROM events WHERE run_id = ? ORDER BY id ASC`,
        runId
      )
      .toArray();

    let uartText = '';
    const checkpoints: CheckpointSummary[] = [];
    for (const r of rows) {
      if (r.uart_b64) {
        uartText += decodeBase64ToCleanText(r.uart_b64);
      }
      if (
        r.event === 'checkpoint' ||
        r.event === 'prompt' ||
        r.event === 'mismatch' ||
        r.event === 'complete'
      ) {
        checkpoints.push({
          seq: r.seq,
          ts: r.ts,
          event: r.event,
          instructions: r.instructions,
          cycles: r.cycles,
          wall_s: r.wall_s,
          hash: r.last_cp_hash,
          mismatches: r.mismatches,
          detail: r.detail,
        });
      }
    }

    const last = rows.length > 0 ? rows[rows.length - 1] : null;
    const latest: BootDelta = last
      ? {
          seq: last.seq,
          ts: last.ts,
          status: last.status,
          event: last.event,
          uart_b64: '',
          uart_bytes_total: last.uart_bytes_total,
          instructions: last.instructions,
          cycles: last.cycles,
          core_junctions: last.core_junctions,
          ram_junctions: last.ram_junctions,
          ram_mb: last.ram_mb,
          ram_tree: last.ram_tree,
          core_evals: last.core_evals,
          ram_evals: last.ram_evals,
          total_evals: last.total_evals,
          wall_s: last.wall_s,
          ips: last.ips,
          checkpoints: last.checkpoints,
          last_cp_insn: last.last_cp_insn,
          last_cp_hash: last.last_cp_hash,
          mismatches: last.mismatches,
          prompt_reached: Boolean(last.prompt_reached),
          prompt_insn: last.prompt_insn,
          detail: last.detail,
        }
      : {
          seq: 0,
          ts: Date.now() / 1000,
          status: 'waiting',
          event: 'idle',
          uart_b64: '',
          uart_bytes_total: 0,
          instructions: 0,
          cycles: 0,
          core_junctions: 41667,
          ram_junctions: 671088512,
          ram_mb: 16,
          ram_tree: '32 x U_22',
          core_evals: 0,
          ram_evals: 0,
          total_evals: 0,
          wall_s: 0,
          ips: 0,
          checkpoints: 0,
          last_cp_insn: 0,
          last_cp_hash: '',
          mismatches: 0,
          prompt_reached: false,
          prompt_insn: 0,
          detail: 'waiting for boot host stream',
        };

    return {
      run_id: runId,
      events_count: rows.length,
      latest,
      uart_text: uartText,
      checkpoints,
    };
  }

  private async broadcast(eventName: string, payload: unknown, id?: number): Promise<void> {
    const idLine = id !== undefined ? `id: ${id}\n` : '';
    const msg = encoder.encode(`${idLine}event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
    const dead: Subscriber[] = [];
    for (const sub of this.subscribers) {
      try {
        await sub.writer.write(msg);
      } catch {
        dead.push(sub);
      }
    }
    for (const sub of dead) {
      clearInterval(sub.timer);
      this.subscribers.delete(sub);
      try {
        await sub.writer.close();
      } catch {
        // ignore
      }
    }
  }

  async fetch(request: Request): Promise<Response> {
    this.ensureSchema();
    const url = new URL(request.url);

    if (url.pathname === '/api/state' && (request.method === 'GET' || request.method === 'HEAD')) {
      const runId = url.searchParams.get('run_id') || this.getActiveRunId();
      const snap = this.buildSnapshot(runId);
      const body = request.method === 'HEAD' ? null : JSON.stringify(snap);
      return new Response(body, {
        status: 200,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
          'access-control-allow-origin': '*',
        },
      });
    }

    if (url.pathname === '/api/log.txt' && (request.method === 'GET' || request.method === 'HEAD')) {
      const runId = url.searchParams.get('run_id') || this.getActiveRunId();
      const snap = this.buildSnapshot(runId);
      return new Response(request.method === 'HEAD' ? null : snap.uart_text, {
        status: 200,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'no-store',
          'access-control-allow-origin': '*',
        },
      });
    }

    if (url.pathname === '/api/events' && request.method === 'GET') {
      const runId = this.getActiveRunId();
      const snap = this.buildSnapshot(runId);
      const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
      const writer = writable.getWriter();

      const initPayload = encoder.encode(
        `retry: 3000\nevent: init\ndata: ${JSON.stringify(snap)}\n\n`
      );
      writer.write(initPayload).catch(() => {});

      const sub: Subscriber = {
        writer,
        timer: setInterval(() => {
          writer.write(encoder.encode(`: keepalive ${Date.now()}\n\n`)).catch(() => {
            clearInterval(sub.timer);
            this.subscribers.delete(sub);
          });
        }, 20000),
      };
      this.subscribers.add(sub);

      request.signal.addEventListener('abort', () => {
        clearInterval(sub.timer);
        this.subscribers.delete(sub);
        writer.close().catch(() => {});
      });

      return new Response(readable, {
        status: 200,
        headers: {
          'content-type': 'text/event-stream; charset=utf-8',
          'cache-control': 'no-cache, no-transform',
          'connection': 'keep-alive',
          'x-accel-buffering': 'no',
          'access-control-allow-origin': '*',
        },
      });
    }

    if (url.pathname === '/api/reset-run' && request.method === 'POST') {
      if (!(await verifyBearerSecret(request, this.env.BOOT_WRITE_SECRET))) {
        return Response.json({ error: 'unauthorized' }, { status: 401 });
      }
      const body = (await request.json().catch(() => ({}))) as { run_id?: string };
      const runId =
        body.run_id && /^[a-zA-Z0-9._-]{1,64}$/.test(body.run_id)
          ? body.run_id
          : `run-${Date.now()}`;
      this.setActiveRunId(runId);
      const snap = this.buildSnapshot(runId);
      await this.broadcast('init', snap);
      return Response.json({ ok: true, run_id: runId });
    }

    if (url.pathname === '/api/ingest' && request.method === 'POST') {
      if (!(await verifyBearerSecret(request, this.env.BOOT_WRITE_SECRET))) {
        return Response.json({ error: 'unauthorized' }, { status: 401 });
      }
      const raw = (await request.json().catch(() => null)) as
        | { run_id?: string; deltas?: BootDelta[] }
        | BootDelta
        | null;
      if (!raw) {
        return Response.json({ error: 'invalid_json' }, { status: 400 });
      }

      let runId = this.getActiveRunId();
      let deltas: BootDelta[] = [];
      if ('deltas' in raw && Array.isArray(raw.deltas)) {
        if (raw.run_id && /^[a-zA-Z0-9._-]{1,64}$/.test(raw.run_id)) {
          runId = raw.run_id;
          this.setActiveRunId(runId);
        }
        deltas = raw.deltas;
      } else {
        deltas = [raw as BootDelta];
      }

      const sql = this.state.storage.sql;
      let accepted = 0;
      for (const d of deltas) {
        const seq = Number(d.seq) || 0;
        const ts = Number(d.ts) || Date.now() / 1000;
        const status = String(d.status || 'booting').slice(0, 32);
        const event = String(d.event || 'delta').slice(0, 32);
        const uartB64 = String(d.uart_b64 || '');
        const uartTotal = Number(d.uart_bytes_total) || 0;
        const instructions = Number(d.instructions) || 0;
        const cycles = Number(d.cycles) || 0;
        const coreJunc = Number(d.core_junctions) || 41667;
        const ramJunc = Number(d.ram_junctions) || 671088512;
        const ramMb = Number(d.ram_mb) || 16;
        const ramTree = String(d.ram_tree || '32 x U_22').slice(0, 32);
        const coreEvals = Number(d.core_evals) || 0;
        const ramEvals = Number(d.ram_evals) || 0;
        const totalEvals = Number(d.total_evals) || coreEvals + ramEvals;
        const wallS = Number(d.wall_s) || 0;
        const ips = Number(d.ips) || 0;
        const checkpoints = Number(d.checkpoints) || 0;
        const lastCpInsn = Number(d.last_cp_insn) || 0;
        const lastCpHash = String(d.last_cp_hash || '').slice(0, 64);
        const mismatches = Number(d.mismatches) || 0;
        const promptReached = d.prompt_reached ? 1 : 0;
        const promptInsn = Number(d.prompt_insn) || 0;
        const detail = String(d.detail || '').slice(0, 512);

        // Idempotent dedupe by (run_id, seq) so retries never duplicate UART bytes!
        const dup = sql
          .exec<{ cnt: number }>(
            `SELECT COUNT(*) AS cnt FROM events WHERE run_id = ? AND seq = ?`,
            runId,
            seq
          )
          .toArray();
        if (dup.length > 0 && dup[0].cnt > 0) {
          continue;
        }

        sql.exec(
          `INSERT INTO events (
            run_id, seq, ts, status, event, uart_b64, uart_bytes_total,
            instructions, cycles, core_junctions, ram_junctions, ram_mb, ram_tree,
            core_evals, ram_evals, total_evals, wall_s, ips,
            checkpoints, last_cp_insn, last_cp_hash, mismatches,
            prompt_reached, prompt_insn, detail
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          runId,
          seq,
          ts,
          status,
          event,
          uartB64,
          uartTotal,
          instructions,
          cycles,
          coreJunc,
          ramJunc,
          ramMb,
          ramTree,
          coreEvals,
          ramEvals,
          totalEvals,
          wallS,
          ips,
          checkpoints,
          lastCpInsn,
          lastCpHash,
          mismatches,
          promptReached,
          promptInsn,
          detail
        );
        accepted++;

        const uartText = decodeBase64ToCleanText(uartB64);
        await this.broadcast(
          'delta',
          {
            run_id: runId,
            seq,
            ts,
            status,
            event,
            uart_text: uartText,
            uart_bytes_total: uartTotal,
            instructions,
            cycles,
            core_junctions: coreJunc,
            ram_junctions: ramJunc,
            ram_mb: ramMb,
            ram_tree: ramTree,
            core_evals: coreEvals,
            ram_evals: ramEvals,
            total_evals: totalEvals,
            wall_s: wallS,
            ips,
            checkpoints,
            last_cp_insn: lastCpInsn,
            last_cp_hash: lastCpHash,
            mismatches,
            prompt_reached: Boolean(promptReached),
            prompt_insn: promptInsn,
            detail,
          },
          seq
        );
      }

      return Response.json({ ok: true, run_id: runId, accepted });
    }

    return new Response('not found', { status: 404 });
  }
}
