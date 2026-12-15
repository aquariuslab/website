import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { isPyroQuery, synthesizePyroSpec } from '../src/client/plato/softspaceWorldPyro';
import { SoftspaceUniversalWorld } from '../src/client/plato/softspaceWorld';
import { relaxMobiusOperatorChain, relaxOpposingTopicsMobius } from '../src/shared/plato/crystalCore';
import {
  decodeMonadIdentityBinary,
  encodeMonadIdentityBinary,
  unpackIdentityCrystal,
} from '../src/shared/plato/monadPathways';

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

  it('implements exact reversible integer Möbius planar lattice twist and opposing-topic Z/2Z relaxation', () => {
    // 1. Pairwise relative orientation: a 2-operator multigraph traverses sgn(<u_a, u_b>) twice
    //    (holonomy s^2 == +1 => w_1 = 0, Jacobi lambda_min == 0), recording anti-alignment in relativeOrientation = -1
    const opp = relaxOpposingTopicsMobius([1, 0.3, -0.2, 0.4], [-0.95, -0.35, 0.2, -0.35]);
    expect(opp.opposingDetected).toBe(true);
    expect(opp.relativeOrientation).toBe(-1);
    expect(opp.stiefelWhitneyW1).toBe(0);
    expect(opp.orientableFrustration).toBe(0);
    expect(opp.mobiusFrustration).toBe(0);
    expect(opp.twistRad).toBe(0);

    const aligned = relaxOpposingTopicsMobius([1, 0.2, 0.1, 0.4], [0.9, 0.3, 0.1, 0.3]);
    expect(aligned.opposingDetected).toBe(false);
    expect(aligned.relativeOrientation).toBe(1);
    expect(aligned.stiefelWhitneyW1).toBe(0);
    expect(aligned.orientableFrustration).toBe(0);

    // K-operator Z/2Z holonomy circuit via cyclic Jacobi signed Connection-Laplacian L_sigma = D - A_sigma:
    // negative_control: 2 opposing links (even parity, Harary-balanced w_1 = 0) -> lambda_min(L_raw) == 0 already!
    const k3EvenBalanced = relaxMobiusOperatorChain([
      [1, 0, 0, 0],
      [0.8, 0.6, 0, 0],
      [-0.8, -0.6, 0, 0],
    ]);
    expect(k3EvenBalanced.opposingLinks).toBe(2);
    expect(k3EvenBalanced.stiefelWhitneyW1).toBe(0);
    expect(k3EvenBalanced.orientableFrustration).toBe(0);
    expect(k3EvenBalanced.mobiusFrustration).toBe(0);

    // Non-orientable w_1 = 1 (1 opposing link, odd parity): lambda_min(L_raw) > 0 on S^1,
    // while both Z/2Z Möbius half-twist seam and 4*pi double cover diagonalize to lambda_min == 0!
    const k3NonOrientable = relaxMobiusOperatorChain([
      [1, 0.2, 0, 0],
      [0.2, 1, 0, 0],
      [-0.9, 0.3, 0, 0],
    ]);
    expect(k3NonOrientable.opposingLinks).toBe(1);
    expect(k3NonOrientable.stiefelWhitneyW1).toBe(1);
    expect(k3NonOrientable.orientableFrustration).toBeGreaterThan(0.15);
    expect(k3NonOrientable.mobiusFrustration).toBe(0);
    expect(k3NonOrientable.doubleCover4PiFrustration).toBe(0);
    expect(k3NonOrientable.twistRad).toBeCloseTo(Math.PI, 6);

    // 2. Planar integer lattice with Möbius half-twist seam (x=0 <-> x=N-1, z -> N-1-z, f -> -f):
    //    (a) transmits opposite-polarity wave across seam to mirrored row, AND
    //    (b) stays 100% bit-exact reversible over int32 (forward(24) + backward(24) == identical memory)
    const world = new SoftspaceUniversalWorld();
    expect(world.mobiusLatticeTwist).toBe(true);
    world.injectLatticeImpulse(31, 4, 1 << 18); // right edge at z = 4 -> wraps inverted to (0, 27)
    const snap0 = world.snapshotLattice();

    world.stepReversibleLattice(1);
    const snap1 = world.snapshotLattice();
    // On step 1, mirrored seam cell (x=0, z=27) receives negative (inverted-polarity) impulse across the Möbius twist!
    expect(snap1.field[27 * 32 + 0]).toBeLessThan(0);

    for (let s = 1; s < 24; s++) world.stepReversibleLattice(1);
    for (let s = 0; s < 24; s++) world.stepReversibleLattice(-1);
    const snapEnd = world.snapshotLattice();
    expect(snapEnd.epoch).toBe(snap0.epoch);
    expect(snapEnd.field).toEqual(snap0.field);
    expect(snapEnd.mom).toEqual(snap0.mom);
    world.dispose();
  });

  it('decodes Release 5 founding-crystal.mcry losslessly in the website SSMV decoder with all 69 capsule ports and 62 explicit bridges intact', () => {
    const manifestPath = path.resolve(process.cwd(), 'public/dwelling/canonical.json');
    const crystalPath = path.resolve(process.cwd(), 'public/dwelling/founding-crystal.mcry');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const raw = new Uint8Array(fs.readFileSync(crystalPath));
    expect(manifest.release).toBe(5);
    expect(raw.byteLength).toBe(manifest.bytes);

    const decoded = unpackIdentityCrystal(raw);
    expect(decoded).not.toBeNull();
    const ops = decoded!.crystal?.operators ?? [];
    const planes = decoded!.crystal?.twinningPlanes ?? [];
    expect(ops.length).toBe(419);
    expect(ops.filter((o) => o.port).length).toBe(69);
    expect(ops.filter((o) => o.lawLine).length).toBe(69);
    expect(planes.filter((t) => t.assertedBy).length).toBe(62);
    expect(decoded!.crystal?.fusion?.isolatedC11.length).toBe(164);

    const reencoded = encodeMonadIdentityBinary(decoded!);
    const redecoded = decodeMonadIdentityBinary(reencoded);
    expect(redecoded).not.toBeNull();
    expect(encodeMonadIdentityBinary(redecoded!)).toEqual(reencoded);
  }, 30_000);
});
