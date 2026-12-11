// public/space/softspace-optics-worker.js
// Pure Native Softspace WASM-SIMD128 Parallel Scanline Raytracer Worker
// Zero GPU offload, zero external libraries, zero network after precache.

let wasmInstance = null;
let wasmExports = null;

self.onmessage = async (ev) => {
  const msg = ev.data;
  if (!msg) return;

  if (msg.type === 'init') {
    try {
      const mod = msg.module;
      const inst = await WebAssembly.instantiate(mod, {});
      wasmInstance = inst;
      wasmExports = inst.exports;
      self.postMessage({ type: 'ready', workerId: msg.workerId });
    } catch (err) {
      self.postMessage({
        type: 'error',
        workerId: msg.workerId,
        error: String(err && err.message ? err.message : err),
      });
    }
    return;
  }

  if (msg.type === 'render') {
    if (!wasmExports) return;
    const {
      frameId,
      workerId,
      width,
      height,
      yStart,
      yEnd,
      uniforms,
      entities,
      lattice,
      harmonics,
    } = msg;

    const ex = wasmExports;
    const rows = Math.max(0, yEnd - yStart);
    const stripBytes = width * rows * 4;
    if (stripBytes <= 0) {
      self.postMessage({ type: 'strip', frameId, workerId, yStart, yEnd, litPixels: 0, buffer: new ArrayBuffer(0) });
      return;
    }

    // Reserve output slab first so memory.grow never invalidates typed-array views below
    const rgbaPtr = ex.ss_opt_rgba_ptr(stripBytes);
    if (!rgbaPtr) {
      self.postMessage({ type: 'strip', frameId, workerId, yStart, yEnd, litPixels: 0, buffer: new ArrayBuffer(0) });
      return;
    }

    const buf = ex.memory.buffer;
    new Float32Array(buf, ex.ss_opt_uniforms_ptr(), 64).set(uniforms);
    if (entities && entities.length > 0) {
      new Float32Array(buf, ex.ss_opt_entities_ptr(), entities.length).set(entities);
    }
    if (lattice && lattice.length > 0) {
      new Int32Array(buf, ex.ss_opt_lattice_ptr(), lattice.length).set(lattice);
    }
    if (harmonics && harmonics.length > 0) {
      new Float32Array(buf, ex.ss_opt_harmonics_ptr(), harmonics.length).set(harmonics);
    }

    ex.ss_opt_prepare_scene();
    const litPixels = ex.ss_opt_render_rows(yStart, yEnd, rgbaPtr) >>> 0;

    // Copy completed strip out of WASM linear memory and transfer zero-copy back to main thread
    const outCopy = new Uint8ClampedArray(stripBytes);
    outCopy.set(new Uint8ClampedArray(ex.memory.buffer, rgbaPtr, stripBytes));
    self.postMessage(
      {
        type: 'strip',
        frameId,
        workerId,
        width,
        height,
        yStart,
        yEnd,
        litPixels,
        buffer: outCopy.buffer,
      },
      [outCopy.buffer]
    );
  }
};
