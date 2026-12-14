#!/usr/bin/env node
/**
 * scripts/verify-webgpu-e2e.mjs
 *
 * Real differential parity & end-to-end verification harness for GPU-softspace WebGPU optics:
 *   1. Executes the live freestanding `public/space/softspace_optics.wasm` (123,093 B, d3daadd1...)
 *      across Modes 0, 1, 2, and 3 (Cycle 91 EWA anisotropic Gaussian + phyllotaxis morphology).
 *   2. Executes the deterministic pure-TS WGSL-math differential evaluator (`evaluateSoftspaceOpticsWgslReference`)
 *      so CI always runs real quantitative pixel & digest verification + negative_control refusal.
 *   3. Launches live headless Chromium/Playwright WebGPU (when a Chromium/Chrome binary is present)
 *      to compile `SOFTSPACE_OPTICS_WGSL` & `SOFTSPACE_OPTICS_PRESENT_WGSL` in Tint, execute
 *      Modes 0/1/2/3 + Hilbert N2 static/partial dirty-tile scheduling on a real WebGPU GPUDevice,
 *      and cross-check GPU pixels + 64 B shardDigests against both the TS evaluator and WASM.
 *   4. Verifies INV-003 160 B HWM1-ORACLE sealing (1,280/1,280 single-bit altered catch),
 *      `negative_control` refusal of `mode: 4`, and the native desktop `denserender` (`wgpu`)
 *      4K loopback handshake + web-vessel isolation.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const WASM_PATH = path.join(ROOT, 'public', 'space', 'softspace_optics.wasm');
const CAVITY_TS_PATH = path.join(ROOT, 'src', 'client', 'plato', 'webgpuOpticsCavity.ts');

const EXPECTED_WASM_BYTES = 123093;
const EXPECTED_WASM_SHA256_PREFIX = 'd3daadd1';

// Quantitative differential tolerances (WASM vs WGSL across Modes 0, 1, 2, 3).
// Mode 0/1 have small expected variance from WASM's CPU-only 128^2 caustic photon map and
// 36^3 voxel grid vs WGSL's analytic raytrace; Mode 2 evaluates the exact same SDF bytecode;
// Mode 3 evaluates the exact same Cycle 91 EWA anisotropic Gaussian + phyllotaxis SSPL splats.
const DIFFERENTIAL_TOLERANCES = {
  0: { maxMaeRgb: 9.0, minPearsonLuma: 0.88, minApertureBlackMatch: 0.999 },
  1: { maxMaeRgb: 8.0, minPearsonLuma: 0.82, minApertureBlackMatch: 0.999 },
  2: { maxMaeRgb: 1.5, minPearsonLuma: 0.995, minApertureBlackMatch: 0.999 },
  3: { maxMaeRgb: 0.5, minPearsonLuma: 0.999, minApertureBlackMatch: 0.999 },
};

const BROWSER_CANDIDATES = [
  process.env.BROWSER_PATH,
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
].filter(Boolean);

function findBrowserExecutable() {
  for (const candidate of BROWSER_CANDIDATES) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

async function bundleCavityEsm() {
  const result = await esbuild.build({
    entryPoints: [CAVITY_TS_PATH],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    write: false,
  });
  return result.outputFiles[0].text;
}

async function loadCavityModule(esmSource) {
  const dataUrl = `data:text/javascript;base64,${Buffer.from(esmSource, 'utf8').toString('base64')}`;
  return await import(dataUrl);
}

/** Deterministic scene fixtures for Modes 0, 1, 2, and 3 (shared by WASM, TS reference, and WebGPU). */
function buildSceneFixtures(width, height, cavityMod) {
  // Mode 0: Sovereign stillness meniscus lens (cymatic U(32) harmonics + Cauchy dispersion)
  const u0 = new Float32Array(64);
  u0[0] = 0;
  u0[1] = width;
  u0[2] = height;
  u0[3] = 1.25;
  u0[4] = 0.22;
  u0[5] = 0.54;
  u0[6] = 1.08;
  u0[15] = 0.94;
  u0[27] = 0.78; u0[28] = 0.90; u0[29] = 1.00;
  u0[30] = 0.97; u0[31] = 0.96; u0[32] = 0.93;
  u0[33] = 0.45; u0[34] = 0.78; u0[35] = 0.98;
  u0[36] = 12;
  u0[37] = 6;
  u0[38] = 1;
  u0[39] = 0.45;
  u0[40] = 0.15;
  u0[41] = 1.62;
  u0[44] = 0.018;
  u0[45] = 0.035;
  u0[46] = 0.36;
  u0[47] = 1.0;
  const h0 = new Float32Array(96);
  for (let i = 0; i < 12; i++) {
    h0[i] = 0.35 + (i % 4) * 0.12;
    h0[32 + i] = i * 0.21;
    h0[64 + i] = 0.15;
  }

  // Mode 1: 3D revolved tapered glass vessel + resident fluid parcels
  const parcelCount = 24;
  const u1 = new Float32Array(64);
  u1[0] = 1;
  u1[1] = width;
  u1[2] = height;
  u1[3] = 2.0;
  u1[4] = 0.42;
  u1[5] = 0.32;
  u1[6] = 1.0;
  u1[7] = parcelCount;
  u1[8] = 1; // fluid
  u1[9] = 1.333;
  u1[10] = 0.0;
  u1[11] = 0.04;
  u1[12] = 0.35; u1[13] = 0.12; u1[14] = 0.04;
  u1[15] = 0.94;
  u1[16] = 0.088;
  u1[17] = 0.0;
  u1[18] = 1; // shell visible
  u1[19] = 1; // tumbler
  u1[20] = 0.42;
  u1[21] = 0.48;
  u1[22] = 0.85;
  u1[23] = 0.08;
  u1[24] = 0.035;
  u1[25] = 0.0;
  u1[26] = 0.0;
  u1[27] = 0.18; u1[28] = 0.62; u1[29] = 0.94;
  u1[30] = 0.92; u1[31] = 0.64; u1[32] = 0.22;
  u1[33] = 0.08; u1[34] = 0.28; u1[35] = 0.65;
  u1[44] = 0.018;
  u1[45] = 0.035;
  u1[46] = 0.08;
  u1[47] = 1.0;
  const e1 = new Float32Array(parcelCount * 6);
  for (let i = 0; i < parcelCount; i++) {
    const a = (i / parcelCount) * Math.PI * 2;
    const rad = 0.12 + (i % 3) * 0.06;
    e1[i * 6 + 0] = Math.cos(a) * rad;
    e1[i * 6 + 1] = 0.18 + (i / parcelCount) * 0.36;
    e1[i * 6 + 2] = Math.sin(a) * rad;
  }

  // Mode 2: Universal crystal field 96-float analytical SDF bytecode
  const u2 = new Float32Array(64);
  u2[0] = 2;
  u2[1] = width;
  u2[2] = height;
  u2[3] = 1.5;
  u2[4] = 0.18;
  u2[5] = 0.35;
  u2[6] = 1.0;
  u2[27] = 0.20; u2[28] = 0.52; u2[29] = 0.82;
  u2[30] = 0.95; u2[31] = 0.78; u2[32] = 0.56;
  u2[33] = 0.12; u2[34] = 0.24; u2[35] = 0.44;
  const h2 = new Float32Array(96);
  h2[0] = 1.0; // sky on
  h2[1] = 0.42; h2[2] = 0.68; h2[3] = -0.60; // sun_dir
  h2[4] = 0.10; h2[5] = 0.28; h2[6] = 0.62; // zenith
  h2[7] = 0.62; h2[8] = 0.72; h2[9] = 0.84; // horizon
  h2[10] = 1.25; h2[11] = 1.05; h2[12] = 0.85; // sun_col
  h2[13] = 0.045; // fog_k
  h2[14] = 0.32; // cloud cover
  h2[16] = 1.0; // terrain on
  h2[17] = 0.42; // amp
  h2[18] = 0.34; // freq
  h2[19] = 0.35; // ridge
  h2[20] = 0.24; h2[21] = 0.32; h2[22] = 0.22; // terrain albedo A
  h2[23] = 0.48; h2[24] = 0.52; h2[25] = 0.38; // terrain albedo B
  h2[26] = 0.0;
  h2[32] = 1.0; // water on
  h2[33] = -0.18; // water_y
  h2[34] = 0.025; // wave amp
  h2[35] = 3.8; // wave freq
  h2[36] = 1.333; // water IOR
  h2[37] = 0.45; h2[38] = 0.18; h2[39] = 0.08; // water extinction
  h2[40] = 0.03; h2[41] = 0.12; h2[42] = 0.22; // deep tint
  h2[43] = 0.35; // foam
  h2[45] = 1.25; // eye_y
  h2[46] = 0.35; // look_y
  h2[47] = 0.4; // terrain offset
  // Primitive 0: crystal dielectric sphere (kind=1, mat=2)
  h2[48] = 1; h2[49] = 0.0; h2[50] = 0.55; h2[51] = -2.1; h2[52] = 0.52; h2[53] = 0.0; h2[54] = 2; h2[55] = 0.35;
  // Primitive 1: stone monolith pillar (kind=3, mat=0)
  h2[56] = 3; h2[57] = -1.25; h2[58] = 0.10; h2[59] = -3.4; h2[60] = 0.22; h2[61] = 0.0; h2[62] = 0; h2[63] = 0.2;
  h2[80] = 1.0; // exposure gain
  h2[85] = 0.25; // iridescence

  // Mode 3: Cycle 91 EWA anisotropic Gaussian macro-splats + phyllotaxis botanical morphology (SSPL)
  const ssplFixture = cavityMod.buildPhyllotaxisSsplFixture({
    count: 144,
    radius: 1.0,
    dome: 0.42,
    flat: 3.6,
    elong: 8.5,
  });
  const u3 = new Float32Array(64);
  u3[0] = 3;
  u3[1] = width;
  u3[2] = height;
  u3[3] = 1.0;
  u3[4] = 0.35;
  u3[5] = 0.42;
  u3[6] = 1.05;
  u3[7] = ssplFixture.count;

  return [
    { mode: 0, name: 'stillness-lens', uniforms: u0, entities: new Float32Array(0), lattice: new Int32Array(2048), harmonics: h0, ssplBytes: null },
    { mode: 1, name: 'world-vessel', uniforms: u1, entities: e1, lattice: new Int32Array(2048), harmonics: new Float32Array(96), ssplBytes: null },
    { mode: 2, name: 'crystal-field', uniforms: u2, entities: new Float32Array(0), lattice: new Int32Array(2048), harmonics: h2, ssplBytes: null },
    { mode: 3, name: 'phyllotaxis-ewa-splat', uniforms: u3, entities: ssplFixture.entities, lattice: new Int32Array(2048), harmonics: new Float32Array(96), ssplBytes: ssplFixture.ssplBytes },
  ];
}

async function createLiveWasmRunner() {
  const bytes = fs.readFileSync(WASM_PATH);
  const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
  if (bytes.byteLength !== EXPECTED_WASM_BYTES) {
    throw new Error(`softspace_optics.wasm byteLength=${bytes.byteLength}, expected ${EXPECTED_WASM_BYTES}`);
  }
  if (!sha256.startsWith(EXPECTED_WASM_SHA256_PREFIX)) {
    throw new Error(`softspace_optics.wasm sha256=${sha256}, expected prefix ${EXPECTED_WASM_SHA256_PREFIX}`);
  }
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const ex = instance.exports;

  function renderFrame(scene, width, height) {
    if (scene.ssplBytes && scene.ssplBytes.byteLength > 0) {
      const sPtr = ex.ss_opt_splat_ptr(scene.ssplBytes.byteLength);
      new Uint8Array(ex.memory.buffer, sPtr, scene.ssplBytes.byteLength).set(scene.ssplBytes);
      const loaded = ex.ss_opt_load_splat(scene.ssplBytes.byteLength) >>> 0;
      if (loaded === 0) {
        throw new Error('ss_opt_load_splat returned 0 for Mode 3 SSPL fixture');
      }
    }
    const byteLen = width * height * 4;
    const rgbaPtr = ex.ss_opt_rgba_ptr(byteLen);
    const mem = ex.memory.buffer;
    new Float32Array(mem, ex.ss_opt_uniforms_ptr(), 64).set(scene.uniforms);
    if (scene.entities && scene.entities.length > 0 && scene.mode !== 3) {
      new Float32Array(mem, ex.ss_opt_entities_ptr(), scene.entities.length).set(scene.entities);
    }
    if (scene.lattice && scene.lattice.length > 0) {
      new Int32Array(mem, ex.ss_opt_lattice_ptr(), scene.lattice.length).set(scene.lattice);
    }
    if (scene.harmonics && scene.harmonics.length > 0) {
      new Float32Array(mem, ex.ss_opt_harmonics_ptr(), scene.harmonics.length).set(scene.harmonics);
    }
    ex.ss_opt_prepare_scene();
    const litPixels = ex.ss_opt_render_rows(0, height, rgbaPtr) >>> 0;
    const rgbaBytes = new Uint8Array(ex.memory.buffer, rgbaPtr, byteLen).slice();
    return { rgbaBytes, litPixels };
  }

  return { byteLength: bytes.byteLength, sha256, renderFrame };
}

async function runLiveChromiumWebGpuVerification(esmSource, scenes, wasmResults, tsRefResults, width, height) {
  const browserPath = findBrowserExecutable();
  if (!browserPath) {
    return { executed: false, reason: 'no_browser_binary_found' };
  }
  let chromium;
  try {
    ({ chromium } = await import('playwright-core'));
  } catch {
    return { executed: false, reason: 'playwright_core_unavailable' };
  }

  const html = `<!doctype html><html><head><meta charset="utf-8"></head><body><canvas id="c" width="${width}" height="${height}"></canvas></body></html>`;
  const server = http.createServer((req, res) => {
    if (req.url === '/cavity.mjs') {
      res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' });
      res.end(esmSource);
      return;
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(html);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  const browser = await chromium.launch({
    executablePath: browserPath,
    headless: true,
    args: [
      '--enable-unsafe-webgpu',
      '--enable-features=Vulkan',
      '--use-angle=vulkan',
      '--ignore-gpu-blocklist',
    ],
  });

  try {
    const page = await browser.newPage();
    await page.goto(baseUrl, { waitUntil: 'load' });

    const serializedScenes = scenes.map((s) => ({
      mode: s.mode,
      name: s.name,
      uniforms: Array.from(s.uniforms),
      entities: Array.from(s.entities),
      lattice: Array.from(s.lattice),
      harmonics: Array.from(s.harmonics),
    }));

    const gpuRun = await page.evaluate(
      async ({ scenesIn, w, h }) => {
        const mod = await import('/cavity.mjs');
        const probe = await mod.probeWebGpuOpticsDevice();
        if (!probe.available || !probe.device) {
          return { available: false, reason: probe.reason };
        }
        const device = probe.device;

        // 1. Validate WGSL compilation in Chromium Tint with zero errors
        const computeShader = device.createShaderModule({ code: mod.SOFTSPACE_OPTICS_WGSL });
        const presentShader = device.createShaderModule({ code: mod.SOFTSPACE_OPTICS_PRESENT_WGSL });
        const computeInfo = typeof computeShader.getCompilationInfo === 'function'
          ? await computeShader.getCompilationInfo()
          : { messages: [] };
        const presentInfo = typeof presentShader.getCompilationInfo === 'function'
          ? await presentShader.getCompilationInfo()
          : { messages: [] };
        const computeErrors = computeInfo.messages.filter((m) => m.type === 'error').map((m) => `${m.lineNum}:${m.linePos} ${m.message}`);
        const presentErrors = presentInfo.messages.filter((m) => m.type === 'error').map((m) => `${m.lineNum}:${m.linePos} ${m.message}`);
        if (computeErrors.length > 0 || presentErrors.length > 0) {
          return {
            available: true,
            adapterName: probe.adapterName,
            compilationOk: false,
            computeErrors,
            presentErrors,
          };
        }

        // Helper to execute the live WGSL compute shader + read back rgbaPlate + shardDigests
        const plateBytes = w * h * 4;
        const uniformBuf = device.createBuffer({ size: 256, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
        const entityBuf = device.createBuffer({ size: mod.OPTICS_CAVITY_ENTITIES_BYTES, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
        const latticeBuf = device.createBuffer({ size: mod.OPTICS_CAVITY_LATTICE_BYTES, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
        const harmonicsBuf = device.createBuffer({ size: mod.OPTICS_CAVITY_HARMONICS_BYTES, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
        const rgbaBuf = device.createBuffer({ size: plateBytes, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST });
        const shardBuf = device.createBuffer({ size: 64, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST });
        const maxSchedBytes = (3 + 64 + Math.ceil(w / 32) * Math.ceil(h / 32) * 2) * 4;
        const schedBuf = device.createBuffer({ size: maxSchedBytes, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
        const readPlateBuf = device.createBuffer({ size: plateBytes, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
        const readShardBuf = device.createBuffer({ size: 64, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });

        const bgl = device.createBindGroupLayout({
          entries: [
            { binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } },
            { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
            { binding: 2, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
            { binding: 3, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
            { binding: 4, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } },
            { binding: 5, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } },
            { binding: 6, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
          ],
        });
        const pipeline = device.createComputePipeline({
          layout: device.createPipelineLayout({ bindGroupLayouts: [bgl] }),
          compute: { module: computeShader, entryPoint: 'renderOpticsPlate' },
        });
        const bindGroup = device.createBindGroup({
          layout: bgl,
          entries: [
            { binding: 0, resource: { buffer: uniformBuf } },
            { binding: 1, resource: { buffer: entityBuf } },
            { binding: 2, resource: { buffer: latticeBuf } },
            { binding: 3, resource: { buffer: harmonicsBuf } },
            { binding: 4, resource: { buffer: rgbaBuf } },
            { binding: 5, resource: { buffer: shardBuf } },
            { binding: 6, resource: { buffer: schedBuf } },
          ],
        });

        async function runPass(scene, plan) {
          device.queue.writeBuffer(uniformBuf, 0, new Float32Array(scene.uniforms));
          if (scene.entities.length > 0) device.queue.writeBuffer(entityBuf, 0, new Float32Array(scene.entities));
          if (scene.lattice.length > 0) device.queue.writeBuffer(latticeBuf, 0, new Int32Array(scene.lattice));
          if (scene.harmonics.length > 0) device.queue.writeBuffer(harmonicsBuf, 0, new Float32Array(scene.harmonics));
          if (plan.dirtyTileCount > 0 && !plan.isPartialDelta) {
            device.queue.writeBuffer(shardBuf, 0, new Uint8Array(64));
          }
          if (plan.dirtyTileCount > 0) {
            device.queue.writeBuffer(schedBuf, 0, plan.scheduleWords.subarray(0, plan.scheduleWordCount));
          }
          const enc = device.createCommandEncoder();
          if (plan.dirtyTileCount > 0) {
            const pass = enc.beginComputePass();
            pass.setPipeline(pipeline);
            pass.setBindGroup(0, bindGroup);
            pass.dispatchWorkgroups(4, 4, plan.dirtyTileCount);
            pass.end();
          }
          enc.copyBufferToBuffer(rgbaBuf, 0, readPlateBuf, 0, plateBytes);
          enc.copyBufferToBuffer(shardBuf, 0, readShardBuf, 0, 64);
          device.queue.submit([enc.finish()]);
          await device.queue.onSubmittedWorkDone();
          await readPlateBuf.mapAsync(GPUMapMode.READ, 0, plateBytes);
          const plate = new Uint8Array(readPlateBuf.getMappedRange(0, plateBytes)).slice();
          readPlateBuf.unmap();
          await readShardBuf.mapAsync(GPUMapMode.READ, 0, 64);
          const shards = new Uint32Array(readShardBuf.getMappedRange(0, 64).slice(0, 64));
          readShardBuf.unmap();
          return { plate, shards };
        }

        // 2. Render Modes 0, 1, 2 full-plate on real WebGPU
        const fullPlan = mod.buildHilbertTilePlan(w, h, { mode: 'full' });
        const modeOutputs = [];
        for (const s of scenesIn) {
          const out = await runPass(s, fullPlan);
          modeOutputs.push({
            mode: s.mode,
            name: s.name,
            rgbaBase64: btoa(Array.from(out.plate, (c) => String.fromCharCode(c)).join('')),
            shards: Array.from(out.shards),
          });
        }

        // 3. Live WebGPU Hilbert N2 partial vs full dirty-tile parity check on Mode 1
        const s1 = scenesIn[1];
        const baseline = await runPass(s1, fullPlan);
        const staticPlan = mod.buildHilbertTilePlan(w, h, { mode: 'static' });
        const afterStatic = await runPass(s1, staticPlan);
        let staticPlateDiffs = 0;
        for (let i = 0; i < baseline.plate.length; i++) {
          if (baseline.plate[i] !== afterStatic.plate[i]) staticPlateDiffs++;
        }
        let staticShardDiffs = 0;
        for (let i = 0; i < 16; i++) {
          if (baseline.shards[i] !== afterStatic.shards[i]) staticShardDiffs++;
        }

        // Move a single parcel slightly inside Mode 1 and update ONLY dirty Hilbert tiles
        const prevEnt = new Float32Array(s1.entities);
        const nextEnt = prevEnt.slice();
        nextEnt[0] += 0.08;
        nextEnt[1] += 0.05;
        const s1Mut = { ...s1, entities: Array.from(nextEnt) };
        const dirtyRects = mod.projectEntitiesToDirtyRects(
          w, h, new Float32Array(s1.uniforms), prevEnt, prevEnt.length / 6, nextEnt, nextEnt.length / 6
        );
        const partialPlan = mod.buildHilbertTilePlan(w, h, { mode: 'partial', dirtyRects });
        const afterPartial = await runPass(s1Mut, partialPlan);
        const freshFull = await runPass(s1Mut, fullPlan);
        let partialVsFullPlateDiffs = 0;
        for (let i = 0; i < freshFull.plate.length; i++) {
          if (afterPartial.plate[i] !== freshFull.plate[i]) partialVsFullPlateDiffs++;
        }
        let partialVsFullShardDiffs = 0;
        for (let i = 0; i < 16; i++) {
          if (afterPartial.shards[i] !== freshFull.shards[i]) partialVsFullShardDiffs++;
        }

        // 3b. Live WebGPU Hilbert N2 partial vs full dirty-tile parity check on Mode 3 (Cycle 91 EWA splat)
        const s3 = scenesIn[3];
        const m3Base = await runPass(s3, fullPlan);
        const m3AfterStatic = await runPass(s3, staticPlan);
        let m3StaticPlateDiffs = 0;
        for (let i = 0; i < m3Base.plate.length; i++) {
          if (m3Base.plate[i] !== m3AfterStatic.plate[i]) m3StaticPlateDiffs++;
        }
        let m3StaticShardDiffs = 0;
        for (let i = 0; i < 16; i++) {
          if (m3Base.shards[i] !== m3AfterStatic.shards[i]) m3StaticShardDiffs++;
        }
        const m3PrevEnt = new Float32Array(s3.entities);
        const m3NextEnt = m3PrevEnt.slice();
        m3NextEnt[0] += 0.08;
        m3NextEnt[1] += 0.05;
        const s3Mut = { ...s3, entities: Array.from(m3NextEnt) };
        const m3DirtyRects = mod.projectEntitiesToDirtyRects(
          w, h, new Float32Array(s3.uniforms), m3PrevEnt, m3PrevEnt.length / mod.OPTICS_SPLAT_STRIDE_FLOATS, m3NextEnt, m3NextEnt.length / mod.OPTICS_SPLAT_STRIDE_FLOATS
        );
        const m3PartialPlan = mod.buildHilbertTilePlan(w, h, { mode: 'partial', dirtyRects: m3DirtyRects });
        const m3AfterPartial = await runPass(s3Mut, m3PartialPlan);
        const m3FreshFull = await runPass(s3Mut, fullPlan);
        let m3PartialVsFullPlateDiffs = 0;
        for (let i = 0; i < m3FreshFull.plate.length; i++) {
          if (m3AfterPartial.plate[i] !== m3FreshFull.plate[i]) m3PartialVsFullPlateDiffs++;
        }
        let m3PartialVsFullShardDiffs = 0;
        for (let i = 0; i < 16; i++) {
          if (m3AfterPartial.shards[i] !== m3FreshFull.shards[i]) m3PartialVsFullShardDiffs++;
        }

        // 4. Exercise WebGpuOpticsCavity end-to-end with real GPU compute + fullscreen VRAM present
        //    render pass (offscreen GPUTexture render attachment) + INV-003 160 B HWM1-ORACLE seal
        const uncapturedErrors = [];
        device.addEventListener?.('uncapturederror', (e) => {
          uncapturedErrors.push(e?.error?.message || String(e));
        });
        const presentTex = device.createTexture({
          size: [w, h],
          format: probe.preferredCanvasFormat,
          usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
        });
        const offscreenCanvasCtx = {
          configure: () => {},
          getCurrentTexture: () => presentTex,
          unconfigure: () => {},
        };
        const cavity = new mod.WebGpuOpticsCavity({
          device,
          canvasContext: offscreenCanvasCtx,
          canvasFormat: probe.preferredCanvasFormat,
          maxWidth: w,
          maxHeight: h,
          adapterName: probe.adapterName,
          isFallbackAdapter: probe.isFallbackAdapter,
        });
        const rFull = cavity.dispatchFrame({
          width: w, height: h, mode: 1, stage: 1, sceneGen: 1,
          dirtyMask: mod.OPTICS_CAVITY_DIRTY.ALL,
          uniforms: new Float32Array(s1.uniforms),
          entities: prevEnt,
          lattice: new Int32Array(s1.lattice),
          harmonics: new Float32Array(s1.harmonics),
        });
        const rStatic = cavity.dispatchFrame({
          width: w, height: h, mode: 1, stage: 1, sceneGen: 1,
          dirtyMask: mod.OPTICS_CAVITY_DIRTY.NONE,
          uniforms: new Float32Array(s1.uniforms),
          entities: prevEnt,
          lattice: new Int32Array(s1.lattice),
          harmonics: new Float32Array(s1.harmonics),
        });
        const rPartial = cavity.dispatchFrame({
          width: w, height: h, mode: 1, stage: 1, sceneGen: 2,
          dirtyMask: mod.OPTICS_CAVITY_DIRTY.ENTITIES,
          uniforms: new Float32Array(s1.uniforms),
          entities: nextEnt,
          lattice: new Int32Array(s1.lattice),
          harmonics: new Float32Array(s1.harmonics),
        });
        const rMode3Full = cavity.dispatchFrame({
          width: w, height: h, mode: 3, stage: 1, sceneGen: 3,
          dirtyMask: mod.OPTICS_CAVITY_DIRTY.ALL,
          uniforms: new Float32Array(s3.uniforms),
          entities: m3PrevEnt,
          lattice: new Int32Array(s3.lattice),
          harmonics: new Float32Array(s3.harmonics),
        });
        const rMode3Partial = cavity.dispatchFrame({
          width: w, height: h, mode: 3, stage: 1, sceneGen: 4,
          dirtyMask: mod.OPTICS_CAVITY_DIRTY.ENTITIES,
          uniforms: new Float32Array(s3.uniforms),
          entities: m3NextEnt,
          lattice: new Int32Array(s3.lattice),
          harmonics: new Float32Array(s3.harmonics),
        });
        const sealed = await cavity.sealFrameCommit();
        const cavityMetrics = cavity.getMetrics();
        cavity.dispose();
        presentTex.destroy();

        uniformBuf.destroy(); entityBuf.destroy(); latticeBuf.destroy(); harmonicsBuf.destroy();
        rgbaBuf.destroy(); shardBuf.destroy(); schedBuf.destroy(); readPlateBuf.destroy(); readShardBuf.destroy();

        return {
          available: true,
          adapterName: probe.adapterName,
          isFallbackAdapter: probe.isFallbackAdapter,
          compilationOk: true,
          modeOutputs,
          hilbertLive: {
            totalTiles: fullPlan.totalTiles,
            staticTilesDispatched: rStatic.dirtyTileCount,
            staticWorkgroups: rStatic.totalWorkgroups,
            staticPlateDiffs,
            staticShardDiffs,
            partialTilesDispatched: partialPlan.dirtyTileCount,
            partialReductionRatio: Number((1 - partialPlan.dirtyTileCount / fullPlan.totalTiles).toFixed(4)),
            partialVsFullPlateDiffs,
            partialVsFullShardDiffs,
            mode3StaticPlateDiffs: m3StaticPlateDiffs,
            mode3StaticShardDiffs: m3StaticShardDiffs,
            mode3PartialTilesDispatched: m3PartialPlan.dirtyTileCount,
            mode3PartialReductionRatio: Number((1 - m3PartialPlan.dirtyTileCount / fullPlan.totalTiles).toFixed(4)),
            mode3PartialVsFullPlateDiffs: m3PartialVsFullPlateDiffs,
            mode3PartialVsFullShardDiffs: m3PartialVsFullShardDiffs,
          },
          cavityLive: {
            steadyStateBufferAllocations: cavityMetrics.steadyStateBufferAllocations,
            fullFrameRgbaD2hCopies: cavityMetrics.fullFrameRgbaD2hCopies,
            digestReadbackBytesTotal: cavityMetrics.digestReadbackBytesTotal,
            framesPresentedOnGpu: cavityMetrics.framesPresentedOnGpu,
            staticFramesSkipped: cavityMetrics.staticFramesSkipped,
            partialTileFramesDispatched: cavityMetrics.partialTileFramesDispatched,
            fullTiles: rFull.dirtyTileCount,
            staticTiles: rStatic.dirtyTileCount,
            partialTiles: rPartial.dirtyTileCount,
            mode3FullTiles: rMode3Full.dirtyTileCount,
            mode3PartialTiles: rMode3Partial.dirtyTileCount,
            hwm1Verified: sealed.verification.ok && sealed.verification.status === 'verified',
            hwm1FrameBytes: sealed.commit.frameBytes.byteLength,
            hwm1MerkleRootHex: sealed.commit.merkleRootHex,
            uncapturedErrors,
          },
        };
      },
      { scenesIn: serializedScenes, w: width, h: height }
    );

    if (!gpuRun.available) {
      return { executed: false, reason: gpuRun.reason };
    }
    if (!gpuRun.compilationOk) {
      throw new Error(`WGSL Tint compilation failed: ${JSON.stringify({ computeErrors: gpuRun.computeErrors, presentErrors: gpuRun.presentErrors })}`);
    }

    const cavityMod = await loadCavityModule(esmSource);
    const gpuVsWasm = [];
    const gpuVsTsRef = [];
    for (let i = 0; i < gpuRun.modeOutputs.length; i++) {
      const mo = gpuRun.modeOutputs[i];
      const gpuBytes = new Uint8Array(Buffer.from(mo.rgbaBase64, 'base64'));
      const mWasm = cavityMod.computeOpticalDifferentialMetrics(wasmResults[i].rgbaBytes, gpuBytes, width, height);
      const mTs = cavityMod.computeOpticalDifferentialMetrics(tsRefResults[i].rgbaBytes, gpuBytes, width, height);
      let shardExactMatches = 0;
      for (let s = 0; s < 16; s++) {
        if ((mo.shards[s] >>> 0) === (tsRefResults[i].shardDigests[s] >>> 0)) shardExactMatches++;
      }
      gpuVsWasm.push({ mode: mo.mode, name: mo.name, ...mWasm });
      gpuVsTsRef.push({ mode: mo.mode, name: mo.name, ...mTs, shardExactMatches });
    }

    return {
      executed: true,
      browserPath,
      adapterName: gpuRun.adapterName,
      isFallbackAdapter: gpuRun.isFallbackAdapter,
      compilationOk: gpuRun.compilationOk,
      gpuVsWasm,
      gpuVsTsRef,
      hilbertLive: gpuRun.hilbertLive,
      cavityLive: gpuRun.cavityLive,
    };
  } finally {
    await browser.close();
    server.close();
  }
}

async function runDenserenderHandshakeVerification(cavityMod) {
  let requestsReceived = 0;
  const server = http.createServer((req, res) => {
    requestsReceived++;
    if (req.url === '/v1/capabilities' && req.method === 'GET') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          schema: cavityMod.DENSERENDER_BRIDGE_SCHEMA,
          engine: 'denserender',
          backend: 'wgpu',
          adapterName: 'denserender-wgpu-4k-loopback',
          maxWidth: 3840,
          maxHeight: 2160,
          formats: ['rgba8', 'bgra8', 'nv12'],
          hwm1Oracle: true,
          renderEndpoint: '/v1/frame',
        })
      );
      return;
    }
    if (req.url === '/v1/frame' && req.method === 'POST') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const frameSha256 = crypto.createHash('sha256').update(JSON.stringify(body)).digest('hex');
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: true, width: body.width, height: body.height, frameSha256 }));
      });
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const loopbackOrigin = `http://127.0.0.1:${port}`;
  const capUrl = `${loopbackOrigin}/v1/capabilities`;

  try {
    // 1. Web-vessel isolation check: remote web origin MUST perform 0 loopback fetches
    const isolated = await cavityMod.probeNativeDenserenderBridge({
      sessionOrigin: 'https://computer.aquariuslab.org',
      endpointUrl: capUrl,
    });
    if (isolated.available || !isolated.isolated || isolated.reason !== 'web_vessel_isolated' || requestsReceived !== 0) {
      throw new Error(`Web-vessel isolation violated: ${JSON.stringify({ isolated, requestsReceived })}`);
    }

    // 2. Non-loopback endpoint refusal
    const refusedExternal = await cavityMod.probeNativeDenserenderBridge({
      sessionOrigin: loopbackOrigin,
      endpointUrl: 'https://example.com/v1/capabilities',
    });
    if (refusedExternal.available || refusedExternal.reason !== 'non_loopback_endpoint_refused') {
      throw new Error(`Non-loopback refusal failed: ${JSON.stringify(refusedExternal)}`);
    }

    // 3. Sovereign loopback discovery + 4K route selection + frame dispatch
    const probe = await cavityMod.probeNativeDenserenderBridge({
      sessionOrigin: loopbackOrigin,
      endpointUrl: capUrl,
      timeoutMs: 2000,
    });
    if (!probe.available || !probe.supports4k || probe.backend !== 'wgpu') {
      throw new Error(`Native denserender probe failed: ${JSON.stringify(probe)}`);
    }
    const route4k = cavityMod.selectNativeDenserenderRoute(probe, {
      width: 3840, height: 2160, qualityTier: '4k', webgpuReady: true,
    });
    const routeInteractive = cavityMod.selectNativeDenserenderRoute(probe, {
      width: 1280, height: 720, qualityTier: 'photoreal', webgpuReady: true,
    });
    if (route4k.route !== 'denserender-native-4k' || routeInteractive.route !== 'webgpu-cavity') {
      throw new Error(`Route selection mismatch: ${JSON.stringify({ route4k, routeInteractive })}`);
    }
    const dispatched = await cavityMod.dispatchNativeDenserenderFrame(probe, {
      width: 3840, height: 2160, mode: 3, frameTick: 1, sceneGen: 1, uniforms: new Float32Array(64),
    });
    if (!dispatched.ok || dispatched.status !== 'rendered' || dispatched.frameSha256.length !== 64) {
      throw new Error(`Native denserender Mode 3 dispatch failed: ${JSON.stringify(dispatched)}`);
    }
    const refusedMode4 = await cavityMod.dispatchNativeDenserenderFrame(probe, {
      width: 3840, height: 2160, mode: 4, frameTick: 2, sceneGen: 1, uniforms: new Float32Array(64),
    });
    if (refusedMode4.ok || refusedMode4.status !== 'refused' || refusedMode4.reason !== 'invalid_mode') {
      throw new Error(`Native denserender mode:4 negative_control failed: ${JSON.stringify(refusedMode4)}`);
    }

    return {
      ok: true,
      webVesselIsolatedRequests: 0,
      externalEndpointRefused: true,
      mode3Dispatched4k: true,
      mode4NegativeControlRefused: true,
      loopback4kRoute: route4k.route,
      interactiveRoute: routeInteractive.route,
      adapterName: probe.adapterName,
      frameSha256Prefix: dispatched.frameSha256.slice(0, 16),
    };
  } finally {
    server.close();
  }
}

async function main() {
  const width = 160;
  const height = 120;
  const esmSource = await bundleCavityEsm();
  const cavityMod = await loadCavityModule(esmSource);
  const wasm = await createLiveWasmRunner();
  const scenes = buildSceneFixtures(width, height, cavityMod);

  // 1. Live WASM vs Pure-TS WGSL-Math Differential Oracle (Modes 0, 1, 2, 3)
  const wasmResults = [];
  const tsRefResults = [];
  const tsVsWasm = [];
  for (const scene of scenes) {
    const wRes = wasm.renderFrame(scene, width, height);
    const tRes = cavityMod.evaluateSoftspaceOpticsWgslReference({
      width,
      height,
      uniforms: scene.uniforms,
      entities: scene.entities,
      lattice: scene.lattice,
      harmonics: scene.harmonics,
    });
    const diff = cavityMod.computeOpticalDifferentialMetrics(wRes.rgbaBytes, tRes.rgbaBytes, width, height);
    const tol = DIFFERENTIAL_TOLERANCES[scene.mode];
    const pass =
      diff.maeRgb <= tol.maxMaeRgb &&
      diff.pearsonLuma >= tol.minPearsonLuma &&
      diff.apertureBlackExactMatchRate >= tol.minApertureBlackMatch;
    if (!pass) {
      throw new Error(`Mode ${scene.mode} (${scene.name}) failed differential tolerance: ${JSON.stringify({ diff, tol })}`);
    }
    wasmResults.push(wRes);
    tsRefResults.push(tRes);
    tsVsWasm.push({ mode: scene.mode, name: scene.name, litPixelsWasm: wRes.litPixels, ...diff, tol, pass });
  }

  // 2. Pure-TS Hilbert N2 dirty-tile scheduling + bit-exact partial vs full parity + 1080p work reduction
  const s1 = scenes[1];
  const baseEval = tsRefResults[1];
  const prevEnt = s1.entities.slice();
  const nextEnt = prevEnt.slice();
  nextEnt[0] += 0.08;
  nextEnt[1] += 0.05;
  const dirtyRects = cavityMod.projectEntitiesToDirtyRects(
    width, height, s1.uniforms, prevEnt, prevEnt.length / 6, nextEnt, nextEnt.length / 6
  );
  const partialPlan = cavityMod.buildHilbertTilePlan(width, height, { mode: 'partial', dirtyRects });
  const partialEval = cavityMod.evaluateSoftspaceOpticsWgslReference({
    width,
    height,
    uniforms: s1.uniforms,
    entities: nextEnt,
    lattice: s1.lattice,
    harmonics: s1.harmonics,
    tilePlan: partialPlan,
    existingPlateU32: baseEval.rgbaU32,
    existingShardDigests: baseEval.shardDigests,
  });
  const fullMutEval = cavityMod.evaluateSoftspaceOpticsWgslReference({
    width,
    height,
    uniforms: s1.uniforms,
    entities: nextEnt,
    lattice: s1.lattice,
    harmonics: s1.harmonics,
  });

  let partialPlateDiffs = 0;
  for (let i = 0; i < fullMutEval.rgbaBytes.length; i++) {
    if (partialEval.rgbaBytes[i] !== fullMutEval.rgbaBytes[i]) partialPlateDiffs++;
  }
  let partialShardDiffs = 0;
  for (let i = 0; i < 16; i++) {
    if (partialEval.shardDigests[i] !== fullMutEval.shardDigests[i]) partialShardDiffs++;
  }
  if (partialPlateDiffs !== 0 || partialShardDiffs !== 0) {
    throw new Error(`Hilbert N2 partial vs full mismatch: plateDiffs=${partialPlateDiffs}, shardDiffs=${partialShardDiffs}`);
  }

  // 2b. Pure-TS Hilbert N2 Mode 3 partial vs full bit-exact parity
  const s3 = scenes[3];
  const m3BaseEval = tsRefResults[3];
  const m3PrevEnt = s3.entities.slice();
  const m3NextEnt = m3PrevEnt.slice();
  m3NextEnt[0] += 0.08;
  m3NextEnt[1] += 0.05;
  const m3DirtyRects = cavityMod.projectEntitiesToDirtyRects(
    width, height, s3.uniforms, m3PrevEnt, m3PrevEnt.length / cavityMod.OPTICS_SPLAT_STRIDE_FLOATS, m3NextEnt, m3NextEnt.length / cavityMod.OPTICS_SPLAT_STRIDE_FLOATS
  );
  const m3PartialPlan = cavityMod.buildHilbertTilePlan(width, height, { mode: 'partial', dirtyRects: m3DirtyRects });
  const m3PartialEval = cavityMod.evaluateSoftspaceOpticsWgslReference({
    width,
    height,
    uniforms: s3.uniforms,
    entities: m3NextEnt,
    lattice: s3.lattice,
    harmonics: s3.harmonics,
    tilePlan: m3PartialPlan,
    existingPlateU32: m3BaseEval.rgbaU32,
    existingShardDigests: m3BaseEval.shardDigests,
  });
  const m3FullMutEval = cavityMod.evaluateSoftspaceOpticsWgslReference({
    width,
    height,
    uniforms: s3.uniforms,
    entities: m3NextEnt,
    lattice: s3.lattice,
    harmonics: s3.harmonics,
  });
  let m3PartialPlateDiffs = 0;
  for (let i = 0; i < m3FullMutEval.rgbaBytes.length; i++) {
    if (m3PartialEval.rgbaBytes[i] !== m3FullMutEval.rgbaBytes[i]) m3PartialPlateDiffs++;
  }
  let m3PartialShardDiffs = 0;
  for (let i = 0; i < 16; i++) {
    if (m3PartialEval.shardDigests[i] !== m3FullMutEval.shardDigests[i]) m3PartialShardDiffs++;
  }
  if (m3PartialPlateDiffs !== 0 || m3PartialShardDiffs !== 0) {
    throw new Error(`Hilbert N2 Mode 3 partial vs full mismatch: plateDiffs=${m3PartialPlateDiffs}, shardDiffs=${m3PartialShardDiffs}`);
  }

  // 1080p Hilbert dirty-tile reduction measurement (1920x1080, 64x64 glyph update)
  const plan1080Full = cavityMod.buildHilbertTilePlan(1920, 1080, { mode: 'full' });
  const plan1080Static = cavityMod.buildHilbertTilePlan(1920, 1080, { mode: 'static' });
  const plan1080Glyph = cavityMod.buildHilbertTilePlan(1920, 1080, {
    mode: 'partial',
    dirtyRects: [{ x: 928, y: 512, width: 64, height: 64 }],
  });

  // 3. INV-003 160 B HWM1-ORACLE seal (Mode 3) + 1,280/1,280 single-bit altered catch + negative_control refusal
  const sealed = cavityMod.sealOpticsHwm1Frame({
    frameTick: 1,
    width,
    height,
    mode: 3,
    stage: 1,
    sceneGen: 2,
    dirtyShardMask: 0xffff,
    shardDigests: m3PartialEval.shardDigests,
    prevPulseHash128: new Uint8Array(16),
  });
  const verified = cavityMod.verifyOpticsHwm1Frame(sealed.frameBytes, { expectedMerkleRoot: sealed.merkleRoot });
  if (!verified.ok || verified.status !== 'verified') {
    throw new Error(`HWM1 seal verification failed: ${JSON.stringify(verified)}`);
  }
  let alteredCaught = 0;
  for (let b = 0; b < sealed.frameBytes.byteLength; b++) {
    for (let bit = 0; bit < 8; bit++) {
      const mut = sealed.frameBytes.slice();
      mut[b] ^= 1 << bit;
      const res = cavityMod.verifyOpticsHwm1Frame(mut);
      if (!res.ok && res.status === 'altered') alteredCaught++;
    }
  }
  if (alteredCaught !== 1280) {
    throw new Error(`Expected 1280/1280 single-bit altered catch, got ${alteredCaught}`);
  }

  // Negative control: altering Mode 2 sky parameter MUST trigger differential refusal
  const negHarmonics = scenes[2].harmonics.slice();
  negHarmonics[0] = 0.0; // turn sky off -> guaranteed large divergence against live WASM
  const negEval = cavityMod.evaluateSoftspaceOpticsWgslReference({
    width, height, uniforms: scenes[2].uniforms, harmonics: negHarmonics,
  });
  const negDiff = cavityMod.computeOpticalDifferentialMetrics(wasmResults[2].rgbaBytes, negEval.rgbaBytes, width, height);
  const negativeControlRefused = negDiff.maeRgb > DIFFERENTIAL_TOLERANCES[2].maxMaeRgb;
  if (!negativeControlRefused) {
    throw new Error(`negative_control failed to refuse sky-off mutation: maeRgb=${negDiff.maeRgb}`);
  }

  // Negative control 2: invalid mode 4 MUST be refused fail-closed
  const uMode4 = scenes[3].uniforms.slice();
  uMode4[0] = 4;
  let mode4Refused = false;
  try {
    cavityMod.evaluateSoftspaceOpticsWgslReference({ width, height, uniforms: uMode4 });
  } catch (err) {
    mode4Refused = String(err?.message || err).includes('invalid_mode');
  }
  if (!mode4Refused) {
    throw new Error('negative_control failed to refuse mode: 4 in evaluateSoftspaceOpticsWgslReference');
  }

  // 4. Native desktop denserender (wgpu) loopback handshake & web-vessel isolation
  const denserender = await runDenserenderHandshakeVerification(cavityMod);

  // 5. Live Headless Chromium/Playwright WebGPU verification (if available on host)
  const chromiumWebGpu = await runLiveChromiumWebGpuVerification(
    esmSource, scenes, wasmResults, tsRefResults, width, height
  );
  if (chromiumWebGpu.executed) {
    for (const gm of chromiumWebGpu.gpuVsWasm) {
      const tol = DIFFERENTIAL_TOLERANCES[gm.mode];
      if (gm.maeRgb > tol.maxMaeRgb || gm.pearsonLuma < tol.minPearsonLuma || gm.apertureBlackExactMatchRate < tol.minApertureBlackMatch) {
        throw new Error(`Live WebGPU Mode ${gm.mode} failed differential tolerance vs WASM: ${JSON.stringify(gm)}`);
      }
    }
    for (const gt of chromiumWebGpu.gpuVsTsRef) {
      if (gt.maeRgb > 0.25 || gt.maxChannelDiff > 2) {
        throw new Error(`Live WebGPU Mode ${gt.mode} diverged from pure-TS WGSL reference: ${JSON.stringify(gt)}`);
      }
    }
    if (
      chromiumWebGpu.hilbertLive.staticTilesDispatched !== 0 ||
      chromiumWebGpu.hilbertLive.staticWorkgroups !== 0 ||
      chromiumWebGpu.hilbertLive.staticPlateDiffs !== 0 ||
      chromiumWebGpu.hilbertLive.staticShardDiffs !== 0 ||
      chromiumWebGpu.hilbertLive.partialVsFullPlateDiffs !== 0 ||
      chromiumWebGpu.hilbertLive.partialVsFullShardDiffs !== 0 ||
      chromiumWebGpu.hilbertLive.mode3StaticPlateDiffs !== 0 ||
      chromiumWebGpu.hilbertLive.mode3StaticShardDiffs !== 0 ||
      chromiumWebGpu.hilbertLive.mode3PartialVsFullPlateDiffs !== 0 ||
      chromiumWebGpu.hilbertLive.mode3PartialVsFullShardDiffs !== 0 ||
      !chromiumWebGpu.cavityLive.hwm1Verified ||
      chromiumWebGpu.cavityLive.uncapturedErrors.length !== 0 ||
      chromiumWebGpu.cavityLive.steadyStateBufferAllocations !== 0 ||
      chromiumWebGpu.cavityLive.fullFrameRgbaD2hCopies !== 0
    ) {
      throw new Error(`Live WebGPU Hilbert/cavity gate failed: ${JSON.stringify(chromiumWebGpu)}`);
    }
  }

  const report = {
    ok: true,
    wasm: {
      bytes: wasm.byteLength,
      sha256: wasm.sha256,
    },
    differentialTsVsWasm: tsVsWasm.map((r) => ({
      mode: r.mode,
      name: r.name,
      maeRgb: Number(r.maeRgb.toFixed(3)),
      rmseRgb: Number(r.rmseRgb.toFixed(3)),
      psnrDb: Number(r.psnrDb.toFixed(2)),
      pearsonLuma: Number(r.pearsonLuma.toFixed(4)),
      apertureBlackExactMatchRate: Number(r.apertureBlackExactMatchRate.toFixed(5)),
    })),
    hilbertN2: {
      partialEntity160x120: {
        totalTiles: plan1080Full.totalTiles > 0 ? partialPlan.totalTiles : 0,
        dirtyTiles: partialPlan.dirtyTileCount,
        reductionPct: Number(((1 - partialPlan.dirtyTileCount / partialPlan.totalTiles) * 100).toFixed(2)),
        partialVsFullPlateDiffs: partialPlateDiffs,
        partialVsFullShardDiffs: partialShardDiffs,
      },
      mode3PartialSplat160x120: {
        totalTiles: m3PartialPlan.totalTiles,
        dirtyTiles: m3PartialPlan.dirtyTileCount,
        reductionPct: Number(((1 - m3PartialPlan.dirtyTileCount / m3PartialPlan.totalTiles) * 100).toFixed(2)),
        partialVsFullPlateDiffs: m3PartialPlateDiffs,
        partialVsFullShardDiffs: m3PartialShardDiffs,
      },
      hd1080p: {
        totalTiles: plan1080Full.totalTiles,
        staticTiles: plan1080Static.dirtyTileCount,
        staticWorkReductionPct: 100,
        glyph64x64DirtyTiles: plan1080Glyph.dirtyTileCount,
        glyph64x64WorkReductionPct: Number(((1 - plan1080Glyph.dirtyTileCount / plan1080Full.totalTiles) * 100).toFixed(2)),
      },
    },
    hwm1Oracle: {
      frameBytes: sealed.frameBytes.byteLength,
      singleBitAlteredCaught: `${alteredCaught}/1280`,
      negativeControlStatus: 'refused',
      negativeControlMode4Refused: mode4Refused,
      negativeControlMaeRgb: Number(negDiff.maeRgb.toFixed(3)),
    },
    denserenderHandshake: denserender,
    liveChromiumWebGpu: chromiumWebGpu.executed
      ? {
          executed: true,
          adapterName: chromiumWebGpu.adapterName,
          isFallbackAdapter: chromiumWebGpu.isFallbackAdapter,
          wgslTintCompilationErrors: 0,
          gpuVsWasm: chromiumWebGpu.gpuVsWasm.map((r) => ({
            mode: r.mode,
            name: r.name,
            maeRgb: Number(r.maeRgb.toFixed(3)),
            rmseRgb: Number(r.rmseRgb.toFixed(3)),
            psnrDb: Number(r.psnrDb.toFixed(2)),
            pearsonLuma: Number(r.pearsonLuma.toFixed(4)),
            apertureBlackExactMatchRate: Number(r.apertureBlackExactMatchRate.toFixed(5)),
          })),
          gpuVsTsRef: chromiumWebGpu.gpuVsTsRef.map((r) => ({
            mode: r.mode,
            maeRgb: Number(r.maeRgb.toFixed(5)),
            maxChannelDiff: r.maxChannelDiff,
            pearsonLuma: Number(r.pearsonLuma.toFixed(6)),
            shardExactMatches: `${r.shardExactMatches}/16`,
          })),
          hilbertLive: chromiumWebGpu.hilbertLive,
          cavityLive: chromiumWebGpu.cavityLive,
        }
      : { executed: false, reason: chromiumWebGpu.reason },
  };

  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error('[verify-webgpu-e2e] FAILED:', err);
  process.exit(1);
});
