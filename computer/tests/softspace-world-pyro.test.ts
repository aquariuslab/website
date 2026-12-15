import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { isPyroQuery, synthesizePyroSpec } from '../src/client/plato/softspaceWorldPyro';

const LIVE_WORLD_WASM_PATH = path.resolve(process.cwd(), 'public/space/softspace_world.wasm');
const SPACE_CSS_PATH = path.resolve(process.cwd(), 'src/client/space.css');
const SPACE_TSX_PATH = path.resolve(process.cwd(), 'src/client/IndefiniteSpace.tsx');

describe('Pure-C11 Continuum Pyro & Mode 4 Planck RTE (softspace_world.wasm)', () => {
  it('routes authentic pyro utterances and rejects CS/software false positives', () => {
    expect(isPyroQuery('Show me fire')).toBe(true);
    expect(isPyroQuery('campfire with embers')).toBe(true);
    expect(isPyroQuery('detonation fireball')).toBe(true);
    expect(isPyroQuery('emerald copper flame')).toBe(true);
    expect(isPyroQuery('blue plasma torch')).toBe(true);
    expect(isPyroQuery('crimson lithium flare')).toBe(true);

    // Negative controls: CS / software terms must never hijack to pyro
    expect(isPyroQuery('configure a firewall')).toBe(false);
    expect(isPyroQuery('run smoke test in typescript')).toBe(false);
    expect(isPyroQuery('generate a flamegraph')).toBe(false);
    expect(isPyroQuery('Show me a tree')).toBe(false);
    expect(isPyroQuery('a glass of water')).toBe(false);

    const wood = synthesizePyroSpec('campfire');
    const det = synthesizePyroSpec('explosion fireball');
    const cu = synthesizePyroSpec('copper flame');
    const plasma = synthesizePyroSpec('blue plasma jet');
    const li = synthesizePyroSpec('lithium flare');

    expect(wood.species).toBe(0);
    expect(det.species).toBe(1);
    expect(cu.species).toBe(2);
    expect(plasma.species).toBe(3);
    expect(li.species).toBe(4);
    expect(wood.seed).toBe(synthesizePyroSpec('campfire').seed);
  });

  it('executes freestanding zero-import softspace_world.wasm with exact analytical oracles, N5 XOR rewind, and full-screen portrait fire render', async () => {
    const wasmBytes = fs.readFileSync(LIVE_WORLD_WASM_PATH);
    const mod = await WebAssembly.compile(wasmBytes);
    expect(WebAssembly.Module.imports(mod).length).toBe(0);

    const inst = await WebAssembly.instantiate(mod, {});
    const ex = inst.exports as unknown as {
      memory: WebAssembly.Memory;
      ss_pyro_uniforms_ptr: () => number;
      ss_pyro_rgba_ptr: (cap: number) => number;
      ss_pyro_init: (species: number, seed: number) => void;
      ss_pyro_step: (dt: number) => void;
      ss_pyro_checkpoint_push: () => number;
      ss_pyro_checkpoint_rewind: () => number;
      ss_pyro_prepare_render: () => void;
      ss_pyro_render_rows: (y0: number, y1: number, dst: number) => number;
      ss_pyro_planck_spectral: (lambdaM: number, tempK: number) => number;
      ss_pyro_rte_slab_exact: (emit: number, sigma: number, depth: number, bg: number) => number;
      ss_pyro_active_brick_count: () => number;
      ss_pyro_state_checksum: () => number;
    };

    // 1. Wien displacement law & exact slab RTE oracle directly inside WASM
    const wienB = 2.897771955e-3;
    const T = 2400;
    const expectedLam = wienB / T;
    let bestLam = expectedLam;
    let bestVal = -1;
    for (let k = -200; k <= 200; k++) {
      const lam = expectedLam * (1 + k * 0.001);
      const val = ex.ss_pyro_planck_spectral(lam, T);
      if (val > bestVal) {
        bestVal = val;
        bestLam = lam;
      }
    }
    expect(Math.abs(bestLam - expectedLam) / expectedLam).toBeLessThan(2e-3);

    const exactRte = 2.4 * (1 - Math.exp(-1.1 * 0.45)) + 0.3 * Math.exp(-1.1 * 0.45);
    expect(Math.abs(ex.ss_pyro_rte_slab_exact(2.4, 1.1, 0.45, 0.3) - exactRte)).toBeLessThan(1e-5);

    // 2. N5 involutory XOR checkpoint & exact checksum rewind
    const u = new Float32Array(ex.memory.buffer, ex.ss_pyro_uniforms_ptr(), 32);
    u.fill(0);
    u[23] = 12;
    ex.ss_pyro_init(0, 0xC0104A);
    for (let s = 0; s < 36; s++) ex.ss_pyro_step(0.022);

    ex.ss_pyro_checkpoint_push();
    const cs0 = ex.ss_pyro_state_checksum() >>> 0;
    ex.ss_pyro_step(0.022);
    ex.ss_pyro_checkpoint_push();
    const cs1 = ex.ss_pyro_state_checksum() >>> 0;
    expect(cs1).not.toBe(cs0);
    expect(ex.ss_pyro_checkpoint_rewind()).toBe(1);
    expect(ex.ss_pyro_state_checksum() >>> 0).toBe(cs0);

    // 3. Render portrait 220x476 fire frame and verify incandescent core + amber flame + obsidian contrast
    const W = 220;
    const H = 476;
    u[0] = W;
    u[1] = H;
    u[2] = 0.24;
    u[3] = 0.14;
    u[4] = 1.05;
    u[6] = 0;
    u[22] = 1.18;
    ex.ss_pyro_prepare_render();
    expect(ex.ss_pyro_active_brick_count()).toBeGreaterThan(20);
    const rgbaPtr = ex.ss_pyro_rgba_ptr(W * H * 4);
    const lit = ex.ss_pyro_render_rows(0, H, rgbaPtr) >>> 0;
    const out = new Uint8Array(ex.memory.buffer, rgbaPtr, W * H * 4);
    expect(lit).toBeGreaterThan(20000);

    let brightFlame = 0;
    let darkObsidian = 0;
    for (let i = 0; i < W * H; i++) {
      const r = out[i * 4];
      const g = out[i * 4 + 1];
      const b = out[i * 4 + 2];
      if (r > 180 && r > b + 40) brightFlame++;
      if (r + g + b <= 6) darkObsidian++;
    }
    expect(brightFlame).toBeGreaterThan(1000);
    expect(darkObsidian).toBeGreaterThan(30000);
  });

  it('places symmetrical keyboard toggle opposite mic-mute and lifts both via --aq-ctrl-bottom', () => {
    const css = fs.readFileSync(SPACE_CSS_PATH, 'utf8');
    const tsx = fs.readFileSync(SPACE_TSX_PATH, 'utf8');
    expect(css).toContain('.aq-space-kbd');
    expect(css).toContain('var(--aq-ctrl-bottom');
    expect(tsx).toContain('data-control="keyboard-toggle"');
    expect(tsx).toContain('data-control="mic-mute"');
    expect(tsx).toContain("setProperty('--aq-ctrl-bottom'");
    expect(tsx).toContain('visualViewport?.addEventListener(\'scroll\'');
  });
});
