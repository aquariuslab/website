// softspaceCoreWasm.ts — Zero-GC TypeScript/ESM bindings for freestanding softspace_core.wasm
//
// Operates directly on persistent Uint8Array / Uint32Array views over WASM linear memory
// (0 imports, static slabs, zero per-call GC churn). Fails closed when WebAssembly or
// softspace_core.wasm is unavailable. Works in both Node and Browser ESM.

export const SS_CORE_IO_CAP = 1048576;
export const SS_CORE_AUX_CAP = 1048576;
export const SS_CORE_SLAB_MAX_CARRIERS = 150000;
export const SS_CORE_PATCH_MAX_ENTRIES = 16384;
export const SS_CORE_FRAME_CAP = 1024;
export const SS_CORE_KEY_CAP = 64;

export const SS_CORE_DAAT20_BYTES = 20;
export const SS_CORE_HWM1_SL2_BYTES = 88;
export const SS_CORE_ORACLE160_BYTES = 160;
export const SS_CORE_SSZ2_728_BYTES = 728;
export const SS_CORE_SL2_PRIME = 65521;

export const SS_CORE_N3A_BASE = 0;
export const SS_CORE_N3A_PROPOSED = 1;
export const SS_CORE_N3A_VERIFIED = 2;

export const SS_CSLAB_MAGIC = 0x424c5343; // "CSLB" LE
export const SS_CSLAB_VERSION = 1;
export const SS_CSLAB_H32_MODES = 32;
export const SS_CSLAB_M15_CELLS = 15;
export const SS_CSLAB_MAX_OPS = 1024;
export const SS_CSLAB_MAX_VOCAB = 16384;
export const SS_CSLAB_MAX_POSTINGS = 131072;
export const SS_CSLAB_MAX_TWINS = 16384;
export const SS_CSLAB_N_ROOF = 64;
export const SS_CSLAB_MAX_QUERY_GROUPS = 63;
export const SS_CSLAB_QUERY_HDR_BYTES = 288;
export const SS_CSLAB_RESULT_HDR_BYTES = 32;
export const SS_CSLAB_BATCH_HDR_BYTES = 32;

export const SS_CSLAB_TRIT_INELIGIBLE = 0;
export const SS_CSLAB_TRIT_SILICON = 1;
export const SS_CSLAB_TRIT_EXEC = 2;

export const SS_CSLAB_LANG_C11 = 0;
export const SS_CSLAB_LANG_TS = 1;
export const SS_CSLAB_LANG_PY = 2;
export const SS_CSLAB_LANG_ANY = -1;

export const SS_CSLAB_OP_ELIGIBLE = 1 << 0;
export const SS_CSLAB_OP_EXEC_VERIFIED = 1 << 1;
export const SS_CSLAB_OP_SILICON_VERIFIED = 1 << 2;
export const SS_CSLAB_OP_HAS_SYMBOLS = 1 << 3;
export const SS_CSLAB_OP_N6_NEGATED = 1 << 4;
export const SS_CSLAB_OP_M15_DATA_CUBE = 1 << 5;

export const SS_CSLAB_SFLAG_HAS_HILBERT = 1 << 0;

export const SS_CSLAB_QFLAG_COMPUTE_HILBERT = 1 << 0;
export const SS_CSLAB_QFLAG_M15_WEIGHTED = 1 << 1;
export const SS_CSLAB_QFLAG_N6_VERIFY = 1 << 2;

export const SS_CSLAB_HIT_VIA_TWIN = 1 << 0;

export interface CrystalSlabQueryHeaderOut {
  readonly resultCount: number;
  readonly eligibleCount: number;
  readonly triagedIn: number;
  readonly n6OrbitEvals: number;
  readonly n6OrbitReused: number;
  readonly computedQHilbert: number;
  readonly symmetryL1: number;
}

export interface CoreDaat20Fields {
  readonly tag: number;
  readonly arity: number;
  readonly refId: number;
  readonly epoch: number;
  readonly relCode: number;
}

export interface CoreHwm1Sl2Fields {
  readonly signedEpoch: number;
  readonly sl2Q: number;
  readonly sl2P: number;
  readonly sl2A: number;
  readonly sl2B: number;
  readonly sl2C: number;
  readonly sl2D: number;
  readonly policyU64: bigint;
  readonly waveId: bigint;
  readonly stateRoot?: Uint8Array;
}

export interface CoreOracle160Fields {
  readonly flags: number;
  readonly epoch: bigint;
  readonly dkChain: Uint8Array;
  readonly prevHash: Uint8Array;
  readonly worldRoot: Uint8Array;
}

export interface CoreSsz2Fields {
  readonly addressableAgents: bigint;
  readonly prunedAgents: bigint;
  readonly collapsedAgents: bigint;
  readonly evaluatedAgents: bigint;
  readonly shardRoots: readonly Uint8Array[];
  readonly trackDigest?: Uint8Array;
  readonly modelRoot?: Uint8Array;
  readonly safetyTag?: Uint8Array;
  readonly merkleMeta?: Uint8Array;
}

export interface LoadSoftspaceCoreOptions {
  readonly wasmBytes?: ArrayBuffer | Uint8Array;
  readonly wasmModule?: WebAssembly.Module;
  readonly wasmUrl?: string | URL;
}

export interface SoftspaceCore {
  readonly backend: 'wasm';
  readonly importCount: number;
  readonly memory: WebAssembly.Memory | null;
  readonly ioCap: number;
  readonly auxCap: number;
  readonly slabCapCarriers: number;
  readonly patchCap: number;
  readonly ioView: Uint8Array;
  readonly auxView: Uint8Array;
  readonly slabView: Uint32Array;
  readonly slabBytesView: Uint8Array;
  readonly headerView: Uint32Array;
  readonly keyView: Uint8Array;
  readonly frameView: Uint8Array;
  readonly patchView: Uint32Array;

  setSipKey(key16: Uint8Array): void;
  setArxKeys(k0: bigint, k1: bigint): void;

  // Incremental Seal
  sealInitInPlace(nbytes: number, domain: number, epoch: number): boolean;
  sealInit(data: Uint8Array, domain: number, epoch: number, key16: Uint8Array): boolean;
  sealRestore(
    header: Uint32Array,
    particles: Uint32Array,
    nbytes: number,
    domain: number,
    epoch: number,
    key16: Uint8Array,
  ): boolean;
  sealCommitRangeInPlace(fromEpoch: number, toEpoch: number, offset: number, len: number): boolean;
  sealCommitRange(fromEpoch: number, toEpoch: number, offset: number, data: Uint8Array): boolean;
  sealVerify(expectedEpoch: number): boolean;
  sealReadInPlace(expectedEpoch: number): number;
  sealRead(expectedEpoch: number): Uint8Array | null;
  sealReadRangeInPlace(expectedEpoch: number, offset: number, len: number): boolean;
  sealReadRange(expectedEpoch: number, offset: number, len: number): Uint8Array | null;
  sealPatchToggle(): boolean;
  sealPatchCount(): number;
  sealPatchEntries(): [number, number, number, number, number][];
  sealEpoch(): number;
  sealNbytes(): number;
  sealCount(): number;
  sealSum(): { lo: bigint; hi: bigint };
  sealDelta(): { lo: bigint; hi: bigint };

  // Sovereign Overlay Vault
  overlayCreate(capacity: number, key16: Uint8Array): boolean;
  overlayPut(kind: number, id: Uint8Array, val: Uint8Array): number;
  overlayGet(kind: number, id: Uint8Array): Uint8Array | null;
  overlayRemove(kind: number, id: Uint8Array): number;
  overlayVerify(): boolean;

  // Highwayman Quartet & Primitives
  siphash24_128InPlace(msgOff: number, msgLen: number, outOff: number): boolean;
  siphash24_128BatchInPlace(count: number, msgLen: number): number;
  siphash24_128(msg: Uint8Array, key16: Uint8Array): Uint8Array;
  sha256(msg: Uint8Array): Uint8Array;
  merkle16Sha256(payload: Uint8Array): Uint8Array;
  dkChainAdvance(key32: Uint8Array): Uint8Array;

  daat20Seal(fields: CoreDaat20Fields, k0: bigint, k1: bigint): Uint8Array;
  daat20Verify(frame20: Uint8Array, k0: bigint, k1: bigint): boolean;
  hwm1Sl2Init(fields: CoreHwm1Sl2Fields, sipKey: Uint8Array, k0: bigint, k1: bigint): Uint8Array | null;
  hwm1Sl2Step(
    frame88: Uint8Array,
    forward: boolean,
    sipKey: Uint8Array,
    k0: bigint,
    k1: bigint,
    nextStateRoot?: Uint8Array,
  ): Uint8Array | null;
  hwm1Sl2Verify(frame88: Uint8Array, sipKey: Uint8Array, k0: bigint, k1: bigint): boolean;
  oracle160Seal(opts: CoreOracle160Fields, payload: Uint8Array, sipKey: Uint8Array): Uint8Array;
  oracle160Verify(frame160: Uint8Array, payload: Uint8Array, sipKey: Uint8Array): boolean;
  ssz2Finalize(opts: CoreSsz2Fields, sipKey: Uint8Array): Uint8Array;
  ssz2Verify(frame728: Uint8Array, sipKey: Uint8Array): boolean;

  // softerspace cavities
  freelistInit(totalSlots: number): boolean;
  freelistAlloc(count: number): number;
  freelistFree(start: number, count: number): boolean;
  freelistFragments(): number;
  freelistAllocated(): number;

  n5Init(parentEpoch: bigint): boolean;
  n5Apply(idx: number, w0: number, w1: number, w2: number, w3: number): boolean;
  n5Unfold(): number;
  n5Count(): number;

  tunnelN2PackInPlace(totalParticles: number, baseEpoch: bigint, shardId: number): number;
  tunnelN2ApplyInPlace(pktLen: number, totalParticles: number): boolean;
  tunnelN2Pack(
    baseSlab: Uint8Array,
    curSlab: Uint8Array,
    baseEpoch: bigint,
    shardId: number,
    waveEnv88: Uint8Array,
    sipKey: Uint8Array,
    k0: bigint,
    k1: bigint,
  ): { packet: Uint8Array; nextWaveEnv: Uint8Array } | null;
  tunnelN2Apply(
    packet: Uint8Array,
    slab: Uint8Array,
    sipKey: Uint8Array,
    k0: bigint,
    k1: bigint,
  ): { ok: boolean; env?: Uint8Array; daat?: Uint8Array };

  n3aPackCarrier(idx: number, bitsLo: number, bitsHi24: number, trit: number, key: number): boolean;
  n3aGetTrit(idx: number): number;
  n3aVerifyCarrier(idx: number, expectedTrit: number, key: number): boolean;

  // L1d/L2 Linear-Memory Crystal Operator Slab (N3a / N6 / N2 Roofline)
  crystalSlabInitInPlace(wireLen: number, flags?: number): boolean;
  crystalSlabInit(wire: Uint8Array, flags?: number): boolean;
  crystalSlabVerifyResident(): boolean;
  crystalSlabVerifyWire(wire: Uint8Array): boolean;
  crystalSlabQueryInPlace(queryLen: number, topK: number, flags?: number): number;
  crystalSlabQueryBatchInPlace(batchLen: number, hypothesisCount: number, topK: number, flags?: number): number;
  readCrystalSlabResultHeader(byteOff?: number): CrystalSlabQueryHeaderOut;
}

interface RawCoreWasmExports {
  readonly memory: WebAssembly.Memory;
  ss_core_io_ptr(): number;
  ss_core_io_cap(): number;
  ss_core_aux_ptr(): number;
  ss_core_aux_cap(): number;
  ss_core_slab_ptr(): number;
  ss_core_slab_cap(): number;
  ss_core_header_ptr(): number;
  ss_core_key_ptr(): number;
  ss_core_patch_ptr(): number;
  ss_core_patch_cap(): number;
  ss_core_frame_ptr(): number;

  ss_core_seal_init(nbytes: number, domain: number, epoch: number): number;
  ss_core_seal_restore(nbytes: number, domain: number, epoch: number): number;
  ss_core_seal_commit_range(fromEpoch: number, toEpoch: number, offset: number, len: number): number;
  ss_core_seal_verify(expectedEpoch: number): number;
  ss_core_seal_read(expectedEpoch: number): number;
  ss_core_seal_read_range(expectedEpoch: number, offset: number, len: number): number;
  ss_core_seal_patch_count(): number;
  ss_core_seal_patch_toggle(): number;
  ss_core_seal_epoch(): number;
  ss_core_seal_nbytes(): number;
  ss_core_seal_count(): number;

  ss_core_overlay_create(capacity: number): number;
  ss_core_overlay_put(kind: number, idLen: number, valLen: number): number;
  ss_core_overlay_get(kind: number, idLen: number): number;
  ss_core_overlay_remove(kind: number, idLen: number): number;
  ss_core_overlay_verify(): number;

  ss_core_siphash24_128(msgOff: number, msgLen: number, outOff: number): number;
  ss_core_siphash24_128_batch(count: number, msgLen: number): number;
  ss_core_sha256(msgOff: number, msgLen: number, outOff: number): number;
  ss_core_merkle16_sha256(msgOff: number, msgLen: number, outOff: number): number;
  ss_core_dk_chain_advance(inOff: number, outOff: number): number;

  ss_core_daat20_seal(): number;
  ss_core_daat20_verify(): number;
  ss_core_hwm1_sl2_seal(): number;
  ss_core_hwm1_sl2_step(forward: number): number;
  ss_core_hwm1_sl2_verify(): number;
  ss_core_oracle160_seal(payloadOff: number, payloadLen: number): number;
  ss_core_oracle160_verify(payloadOff: number, payloadLen: number): number;
  ss_core_ssz2_finalize(): number;
  ss_core_ssz2_verify(): number;

  ss_core_freelist_init(totalSlots: number): number;
  ss_core_freelist_alloc(count: number): number;
  ss_core_freelist_free(start: number, count: number): number;
  ss_core_freelist_fragments(): number;
  ss_core_freelist_allocated(): number;

  ss_core_n5_init(parentEpochLo: number, parentEpochHi: number): number;
  ss_core_n5_apply(idx: number, w0: number, w1: number, w2: number, w3: number): number;
  ss_core_n5_unfold(): number;
  ss_core_n5_count(): number;

  ss_core_tunnel_n2_pack(totalParticles: number, baseEpochLo: number, baseEpochHi: number, shardId: number): number;
  ss_core_tunnel_n2_apply(pktLen: number, totalParticles: number): number;

  ss_core_n3a_pack_carrier(idx: number, bitsLo: number, bitsHi24: number, trit: number, key: number): number;
  ss_core_n3a_get_trit(idx: number): number;
  ss_core_n3a_verify_carrier(idx: number, expectedTrit: number, key: number): number;

  ss_core_crystal_slab_init(wireLen: number, flags: number): number;
  ss_core_crystal_slab_verify(wireLen: number): number;
  ss_core_crystal_slab_query(queryLen: number, topK: number, flags: number): number;
  ss_core_crystal_slab_query_batch(batchLen: number, hypothesisCount: number, topK: number, flags: number): number;
}

const MASK64 = 0xffffffffffffffffn;

function wrapExports(
  ex: RawCoreWasmExports,
  backend: 'wasm',
  importCount: number,
  memory: WebAssembly.Memory | null,
  views: {
    ioView: Uint8Array;
    auxView: Uint8Array;
    slabView: Uint32Array;
    slabBytesView: Uint8Array;
    headerView: Uint32Array;
    keyView: Uint8Array;
    frameView: Uint8Array;
    patchView: Uint32Array;
    ioCap: number;
    auxCap: number;
    slabCapCarriers: number;
    patchCap: number;
  },
): SoftspaceCore {
  const {
    ioView,
    auxView,
    slabView,
    slabBytesView,
    headerView,
    keyView,
    frameView,
    patchView,
    ioCap,
    auxCap,
    slabCapCarriers,
    patchCap,
  } = views;
  const keyDV = new DataView(keyView.buffer, keyView.byteOffset, keyView.byteLength);
  const frameDV = new DataView(frameView.buffer, frameView.byteOffset, frameView.byteLength);
  const auxDV = new DataView(auxView.buffer, auxView.byteOffset, auxView.byteLength);

  const setSipKey = (key16: Uint8Array): void => {
    if (key16.length !== 16) throw new RangeError('sipKey must be 16 bytes');
    keyView.set(key16, 0);
  };

  const setArxKeys = (k0: bigint, k1: bigint): void => {
    keyDV.setBigUint64(16, k0 & MASK64, true);
    keyDV.setBigUint64(24, k1 & MASK64, true);
  };

  return {
    backend,
    importCount,
    memory,
    ioCap,
    auxCap,
    slabCapCarriers,
    patchCap,
    ioView,
    auxView,
    slabView,
    slabBytesView,
    headerView,
    keyView,
    frameView,
    patchView,

    setSipKey,
    setArxKeys,

    // ── Incremental Seal ────────────────────────────────────────────────────
    sealInitInPlace(nbytes, domain, epoch) {
      return ex.ss_core_seal_init(nbytes >>> 0, domain >>> 0, epoch >>> 0) === 1;
    },
    sealInit(data, domain, epoch, key16) {
      if (data.length === 0 || data.length > ioCap) return false;
      setSipKey(key16);
      ioView.set(data, 0);
      return ex.ss_core_seal_init(data.length >>> 0, domain >>> 0, epoch >>> 0) === 1;
    },
    sealRestore(header, particles, nbytes, domain, epoch, key16) {
      const count = Math.ceil(nbytes / 7);
      if (header.length !== 16 || particles.length !== count * 4 || count > slabCapCarriers) return false;
      setSipKey(key16);
      headerView.set(header, 0);
      slabView.set(particles, 0);
      return ex.ss_core_seal_restore(nbytes >>> 0, domain >>> 0, epoch >>> 0) === 1;
    },
    sealCommitRangeInPlace(fromEpoch, toEpoch, offset, len) {
      return ex.ss_core_seal_commit_range(fromEpoch >>> 0, toEpoch >>> 0, offset >>> 0, len >>> 0) === 1;
    },
    sealCommitRange(fromEpoch, toEpoch, offset, data) {
      if (data.length === 0 || data.length > ioCap) return false;
      ioView.set(data, 0);
      return ex.ss_core_seal_commit_range(fromEpoch >>> 0, toEpoch >>> 0, offset >>> 0, data.length >>> 0) === 1;
    },
    sealVerify(expectedEpoch) {
      return ex.ss_core_seal_verify(expectedEpoch >>> 0) === 1;
    },
    sealReadInPlace(expectedEpoch) {
      return ex.ss_core_seal_read(expectedEpoch >>> 0) >>> 0;
    },
    sealRead(expectedEpoch) {
      const n = ex.ss_core_seal_read(expectedEpoch >>> 0) >>> 0;
      return n > 0 ? auxView.slice(0, n) : null;
    },
    sealReadRangeInPlace(expectedEpoch, offset, len) {
      return ex.ss_core_seal_read_range(expectedEpoch >>> 0, offset >>> 0, len >>> 0) === 1;
    },
    sealReadRange(expectedEpoch, offset, len) {
      if (len <= 0 || len > auxCap) return null;
      return ex.ss_core_seal_read_range(expectedEpoch >>> 0, offset >>> 0, len >>> 0) === 1
        ? auxView.slice(0, len)
        : null;
    },
    sealPatchToggle() {
      return ex.ss_core_seal_patch_toggle() === 1;
    },
    sealPatchCount() {
      return ex.ss_core_seal_patch_count() >>> 0;
    },
    sealPatchEntries() {
      const n = Math.min(ex.ss_core_seal_patch_count() >>> 0, patchCap);
      const out: [number, number, number, number, number][] = [];
      for (let i = 0; i < n; i++) {
        const o = i * 5;
        out.push([
          patchView[o] >>> 0,
          patchView[o + 1] >>> 0,
          patchView[o + 2] >>> 0,
          patchView[o + 3] >>> 0,
          patchView[o + 4] >>> 0,
        ]);
      }
      return out;
    },
    sealEpoch() {
      return ex.ss_core_seal_epoch() >>> 0;
    },
    sealNbytes() {
      return ex.ss_core_seal_nbytes() >>> 0;
    },
    sealCount() {
      return ex.ss_core_seal_count() >>> 0;
    },
    sealSum() {
      return {
        lo: keyDV.getBigUint64(32, true),
        hi: keyDV.getBigUint64(40, true),
      };
    },
    sealDelta() {
      return {
        lo: keyDV.getBigUint64(48, true),
        hi: keyDV.getBigUint64(56, true),
      };
    },

    // ── Sovereign Overlay Vault ─────────────────────────────────────────────
    overlayCreate(capacity, key16) {
      setSipKey(key16);
      return ex.ss_core_overlay_create(capacity >>> 0) === 1;
    },
    overlayPut(kind, id, val) {
      if (id.length + val.length > auxCap) return 0;
      auxView.set(id, 0);
      auxView.set(val, id.length);
      return ex.ss_core_overlay_put(kind >>> 0, id.length >>> 0, val.length >>> 0) >>> 0;
    },
    overlayGet(kind, id) {
      if (id.length > auxCap) return null;
      auxView.set(id, 0);
      const vlen = ex.ss_core_overlay_get(kind >>> 0, id.length >>> 0) >>> 0;
      return vlen === 0xffffffff ? null : auxView.slice(0, vlen);
    },
    overlayRemove(kind, id) {
      if (id.length > auxCap) return 0;
      auxView.set(id, 0);
      return ex.ss_core_overlay_remove(kind >>> 0, id.length >>> 0) >>> 0;
    },
    overlayVerify() {
      return ex.ss_core_overlay_verify() === 1;
    },

    // ── Canonical Highwayman Quartet & Primitives ───────────────────────────
    siphash24_128InPlace(msgOff, msgLen, outOff) {
      return ex.ss_core_siphash24_128(msgOff >>> 0, msgLen >>> 0, outOff >>> 0) === 1;
    },
    siphash24_128BatchInPlace(count, msgLen) {
      return ex.ss_core_siphash24_128_batch(count >>> 0, msgLen >>> 0) >>> 0;
    },
    siphash24_128(msg, key16) {
      if (msg.length > ioCap) throw new RangeError('message exceeds ioCap');
      setSipKey(key16);
      ioView.set(msg, 0);
      ex.ss_core_siphash24_128(0, msg.length >>> 0, 0);
      return auxView.slice(0, 16);
    },
    sha256(msg) {
      if (msg.length > ioCap) throw new RangeError('message exceeds ioCap');
      ioView.set(msg, 0);
      ex.ss_core_sha256(0, msg.length >>> 0, 0);
      return auxView.slice(0, 32);
    },
    merkle16Sha256(payload) {
      if (payload.length > ioCap) throw new RangeError('payload exceeds ioCap');
      ioView.set(payload, 0);
      ex.ss_core_merkle16_sha256(0, payload.length >>> 0, 0);
      return auxView.slice(0, 32);
    },
    dkChainAdvance(key32) {
      if (key32.length !== 32) throw new RangeError('key32 must be 32 bytes');
      ioView.set(key32, 0);
      ex.ss_core_dk_chain_advance(0, 0);
      return auxView.slice(0, 32);
    },

    daat20Seal(fields, k0, k1) {
      setArxKeys(k0, k1);
      frameView.fill(0, 0, SS_CORE_DAAT20_BYTES);
      frameDV.setUint8(2, fields.tag & 0xff);
      frameDV.setUint8(3, fields.arity & 0xff);
      frameDV.setUint32(4, fields.refId >>> 0, true);
      frameDV.setUint32(8, fields.epoch >>> 0, true);
      frameDV.setUint32(12, fields.relCode >>> 0, true);
      ex.ss_core_daat20_seal();
      return frameView.slice(0, SS_CORE_DAAT20_BYTES);
    },
    daat20Verify(frame20, k0, k1) {
      if (frame20.length !== SS_CORE_DAAT20_BYTES) return false;
      setArxKeys(k0, k1);
      frameView.set(frame20, 0);
      return ex.ss_core_daat20_verify() === 1;
    },

    hwm1Sl2Init(fields, sipKey, k0, k1) {
      setSipKey(sipKey);
      setArxKeys(k0, k1);
      frameView.fill(0, 0, SS_CORE_HWM1_SL2_BYTES);
      frameDV.setInt32(4, fields.signedEpoch | 0, true);
      frameDV.setUint16(8, ((fields.sl2Q % SS_CORE_SL2_PRIME) + SS_CORE_SL2_PRIME) % SS_CORE_SL2_PRIME, true);
      frameDV.setUint16(10, ((fields.sl2P % SS_CORE_SL2_PRIME) + SS_CORE_SL2_PRIME) % SS_CORE_SL2_PRIME, true);
      frameDV.setUint16(12, ((fields.sl2A % SS_CORE_SL2_PRIME) + SS_CORE_SL2_PRIME) % SS_CORE_SL2_PRIME, true);
      frameDV.setUint16(14, ((fields.sl2B % SS_CORE_SL2_PRIME) + SS_CORE_SL2_PRIME) % SS_CORE_SL2_PRIME, true);
      frameDV.setUint16(16, ((fields.sl2C % SS_CORE_SL2_PRIME) + SS_CORE_SL2_PRIME) % SS_CORE_SL2_PRIME, true);
      frameDV.setUint16(18, ((fields.sl2D % SS_CORE_SL2_PRIME) + SS_CORE_SL2_PRIME) % SS_CORE_SL2_PRIME, true);
      frameDV.setBigUint64(24, fields.policyU64 & MASK64, true);
      frameDV.setBigUint64(32, fields.waveId & MASK64, true);
      if (fields.stateRoot) {
        if (fields.stateRoot.length !== 32) return null;
        frameView.set(fields.stateRoot, 40);
      }
      return ex.ss_core_hwm1_sl2_seal() === 1 ? frameView.slice(0, SS_CORE_HWM1_SL2_BYTES) : null;
    },
    hwm1Sl2Step(frame88, forward, sipKey, k0, k1, nextStateRoot) {
      if (frame88.length !== SS_CORE_HWM1_SL2_BYTES) return null;
      setSipKey(sipKey);
      setArxKeys(k0, k1);
      frameView.set(frame88, 0);
      if (nextStateRoot) {
        if (nextStateRoot.length !== 32) return null;
        frameView.set(nextStateRoot, 40);
      }
      return ex.ss_core_hwm1_sl2_step(forward ? 1 : 0) === 1
        ? frameView.slice(0, SS_CORE_HWM1_SL2_BYTES)
        : null;
    },
    hwm1Sl2Verify(frame88, sipKey, k0, k1) {
      if (frame88.length !== SS_CORE_HWM1_SL2_BYTES) return false;
      setSipKey(sipKey);
      setArxKeys(k0, k1);
      frameView.set(frame88, 0);
      return ex.ss_core_hwm1_sl2_verify() === 1;
    },

    oracle160Seal(opts, payload, sipKey) {
      if (opts.dkChain.length !== 32 || opts.prevHash.length !== 32 || opts.worldRoot.length !== 32) {
        throw new RangeError('dkChain, prevHash, and worldRoot must each be 32 bytes');
      }
      if (payload.length > ioCap) throw new RangeError('payload exceeds ioCap');
      setSipKey(sipKey);
      ioView.set(payload, 0);
      frameView.fill(0, 0, SS_CORE_ORACLE160_BYTES);
      frameDV.setUint32(4, opts.flags >>> 0, true);
      frameDV.setBigUint64(8, opts.epoch & MASK64, true);
      frameView.set(opts.dkChain, 16);
      frameView.set(opts.prevHash, 48);
      frameView.set(opts.worldRoot, 80);
      ex.ss_core_oracle160_seal(0, payload.length >>> 0);
      return frameView.slice(0, SS_CORE_ORACLE160_BYTES);
    },
    oracle160Verify(frame160, payload, sipKey) {
      if (frame160.length !== SS_CORE_ORACLE160_BYTES || payload.length > ioCap) return false;
      setSipKey(sipKey);
      ioView.set(payload, 0);
      frameView.set(frame160, 0);
      return ex.ss_core_oracle160_verify(0, payload.length >>> 0) === 1;
    },

    ssz2Finalize(opts, sipKey) {
      if (opts.shardRoots.length !== 16) throw new RangeError('ssz2 requires 16 shardRoots');
      setSipKey(sipKey);
      frameView.fill(0, 0, SS_CORE_SSZ2_728_BYTES);
      frameDV.setBigUint64(8, opts.addressableAgents & MASK64, true);
      frameDV.setBigUint64(16, opts.prunedAgents & MASK64, true);
      frameDV.setBigUint64(24, opts.collapsedAgents & MASK64, true);
      frameDV.setBigUint64(32, opts.evaluatedAgents & MASK64, true);
      for (let i = 0; i < 16; i++) {
        if (opts.shardRoots[i].length !== 32) throw new RangeError('each shardRoot must be 32 bytes');
        frameView.set(opts.shardRoots[i], 40 + i * 32);
      }
      if (opts.trackDigest) frameView.set(opts.trackDigest.subarray(0, 32), 584);
      if (opts.modelRoot) frameView.set(opts.modelRoot.subarray(0, 32), 616);
      if (opts.safetyTag) frameView.set(opts.safetyTag.subarray(0, 32), 648);
      if (opts.merkleMeta) frameView.set(opts.merkleMeta.subarray(0, 32), 680);
      ex.ss_core_ssz2_finalize();
      return frameView.slice(0, SS_CORE_SSZ2_728_BYTES);
    },
    ssz2Verify(frame728, sipKey) {
      if (frame728.length !== SS_CORE_SSZ2_728_BYTES) return false;
      setSipKey(sipKey);
      frameView.set(frame728, 0);
      return ex.ss_core_ssz2_verify() === 1;
    },

    // ── softerspace cavities ────────────────────────────────────────────────
    freelistInit(totalSlots) {
      return ex.ss_core_freelist_init(totalSlots >>> 0) === 1;
    },
    freelistAlloc(count) {
      const r = ex.ss_core_freelist_alloc(count >>> 0) >>> 0;
      return r === 0xffffffff ? -1 : r;
    },
    freelistFree(start, count) {
      return ex.ss_core_freelist_free(start >>> 0, count >>> 0) === 1;
    },
    freelistFragments() {
      return ex.ss_core_freelist_fragments() >>> 0;
    },
    freelistAllocated() {
      return ex.ss_core_freelist_allocated() >>> 0;
    },

    n5Init(parentEpoch) {
      const lo = Number(parentEpoch & 0xffffffffn) >>> 0;
      const hi = Number((parentEpoch >> 32n) & 0xffffffffn) >>> 0;
      return ex.ss_core_n5_init(lo, hi) === 1;
    },
    n5Apply(idx, w0, w1, w2, w3) {
      return ex.ss_core_n5_apply(idx >>> 0, w0 >>> 0, w1 >>> 0, w2 >>> 0, w3 >>> 0) === 1;
    },
    n5Unfold() {
      return ex.ss_core_n5_unfold() >>> 0;
    },
    n5Count() {
      return ex.ss_core_n5_count() >>> 0;
    },

    tunnelN2PackInPlace(totalParticles, baseEpoch, shardId) {
      const lo = Number(baseEpoch & 0xffffffffn) >>> 0;
      const hi = Number((baseEpoch >> 32n) & 0xffffffffn) >>> 0;
      return ex.ss_core_tunnel_n2_pack(totalParticles >>> 0, lo, hi, shardId >>> 0) >>> 0;
    },
    tunnelN2ApplyInPlace(pktLen, totalParticles) {
      return ex.ss_core_tunnel_n2_apply(pktLen >>> 0, totalParticles >>> 0) === 1;
    },
    tunnelN2Pack(baseSlab, curSlab, baseEpoch, shardId, waveEnv88, sipKey, k0, k1) {
      if (baseSlab.length !== curSlab.length || (baseSlab.length & 15) !== 0) return null;
      if (baseSlab.length > ioCap || waveEnv88.length !== SS_CORE_HWM1_SL2_BYTES) return null;
      const totalParticles = baseSlab.length >>> 4;
      setSipKey(sipKey);
      setArxKeys(k0, k1);
      slabBytesView.set(baseSlab, 0);
      ioView.set(curSlab, 0);
      frameView.set(waveEnv88, 0);
      const lo = Number(baseEpoch & 0xffffffffn) >>> 0;
      const hi = Number((baseEpoch >> 32n) & 0xffffffffn) >>> 0;
      const pktLen = ex.ss_core_tunnel_n2_pack(totalParticles, lo, hi, shardId >>> 0) >>> 0;
      if (pktLen === 0) return null;
      return {
        packet: auxView.slice(0, pktLen),
        nextWaveEnv: frameView.slice(0, SS_CORE_HWM1_SL2_BYTES),
      };
    },
    tunnelN2Apply(packet, slab, sipKey, k0, k1) {
      if ((slab.length & 15) !== 0 || packet.length > auxCap) return { ok: false };
      const totalParticles = slab.length >>> 4;
      if (totalParticles > slabCapCarriers) return { ok: false };
      setSipKey(sipKey);
      setArxKeys(k0, k1);
      slabBytesView.set(slab, 0);
      auxView.set(packet, 0);
      const ok = ex.ss_core_tunnel_n2_apply(packet.length >>> 0, totalParticles) === 1;
      if (!ok) return { ok: false };
      slab.set(slabBytesView.subarray(0, slab.length), 0);
      return {
        ok: true,
        env: frameView.slice(0, SS_CORE_HWM1_SL2_BYTES),
        daat: frameView.slice(SS_CORE_HWM1_SL2_BYTES, SS_CORE_HWM1_SL2_BYTES + SS_CORE_DAAT20_BYTES),
      };
    },

    n3aPackCarrier(idx, bitsLo, bitsHi24, trit, key) {
      return ex.ss_core_n3a_pack_carrier(idx >>> 0, bitsLo >>> 0, bitsHi24 >>> 0, trit >>> 0, key >>> 0) === 1;
    },
    n3aGetTrit(idx) {
      const t = ex.ss_core_n3a_get_trit(idx >>> 0) >>> 0;
      return t === 0xffffffff ? -1 : t;
    },
    n3aVerifyCarrier(idx, expectedTrit, key) {
      return ex.ss_core_n3a_verify_carrier(idx >>> 0, expectedTrit >>> 0, key >>> 0) === 1;
    },

    // ── L1d/L2 Linear-Memory Crystal Operator Slab ──────────────────────────
    crystalSlabInitInPlace(wireLen, flags = 0) {
      if (wireLen < 64 || wireLen > ioCap) return false;
      return ex.ss_core_crystal_slab_init(wireLen >>> 0, flags >>> 0) === 1;
    },
    crystalSlabInit(wire, flags = 0) {
      if (wire.length < 64 || wire.length > ioCap) return false;
      ioView.set(wire, 0);
      return ex.ss_core_crystal_slab_init(wire.length >>> 0, flags >>> 0) === 1;
    },
    crystalSlabVerifyResident() {
      return ex.ss_core_crystal_slab_verify(0) === 1;
    },
    crystalSlabVerifyWire(wire) {
      if (wire.length < 64 || wire.length > ioCap) return false;
      ioView.set(wire, 0);
      return ex.ss_core_crystal_slab_verify(wire.length >>> 0) === 1;
    },
    crystalSlabQueryInPlace(queryLen, topK, flags = 0) {
      if (queryLen < SS_CSLAB_QUERY_HDR_BYTES || queryLen > ioCap) return 0;
      return ex.ss_core_crystal_slab_query(queryLen >>> 0, topK >>> 0, flags >>> 0) >>> 0;
    },
    crystalSlabQueryBatchInPlace(batchLen, hypothesisCount, topK, flags = 0) {
      if (batchLen <= 0 || batchLen > ioCap || hypothesisCount <= 0 || hypothesisCount > SS_CSLAB_N_ROOF) return 0;
      return ex.ss_core_crystal_slab_query_batch(batchLen >>> 0, hypothesisCount >>> 0, topK >>> 0, flags >>> 0) >>> 0;
    },
    readCrystalSlabResultHeader(byteOff = 0) {
      return {
        resultCount: auxDV.getUint32(byteOff + 0, true),
        eligibleCount: auxDV.getUint32(byteOff + 4, true),
        triagedIn: auxDV.getUint32(byteOff + 8, true),
        n6OrbitEvals: auxDV.getUint32(byteOff + 12, true),
        n6OrbitReused: auxDV.getUint32(byteOff + 16, true),
        computedQHilbert: auxDV.getUint32(byteOff + 20, true),
        symmetryL1: auxDV.getFloat64(byteOff + 24, true),
      };
    },
  };
}

// ── Fail-Closed Native WASM Loaders (Zero JS Fallback) ───────────────────────

async function resolveDefaultWasmBytes(wasmUrl?: string | URL): Promise<Uint8Array | null> {
  if (wasmUrl && typeof fetch === 'function') {
    const res = await fetch(wasmUrl);
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  }
  const isNode = typeof process !== 'undefined' && typeof process.versions?.node === 'string';
  if (isNode) {
    const { readFile } = await import('node:fs/promises');
    const candidates = [
      new URL('../../../../public/space/softspace_core.wasm', import.meta.url),
      new URL('../../app/web/space/softspace_core.wasm', import.meta.url),
      new URL('../../../app/web/space/softspace_core.wasm', import.meta.url),
      new URL('file://' + process.cwd() + '/public/space/softspace_core.wasm'),
    ];
    for (const url of candidates) {
      try {
        const buf = await readFile(url);
        return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
      } catch {
        // try next layout
      }
    }
    return null;
  }
  if (typeof fetch === 'function') {
    const res = await fetch('/space/softspace_core.wasm');
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  }
  return null;
}

/**
 * Loads freestanding `softspace_core.wasm` (0 imports, static linear-memory slabs)
 * with zero-GC persistent typed-array views. Fails closed when WASM is missing or invalid.
 */
export async function loadSoftspaceCoreWasm(
  options: LoadSoftspaceCoreOptions = {},
): Promise<SoftspaceCore> {
  if (typeof WebAssembly === 'undefined') {
    throw new Error('softspace_core.wasm is required: WebAssembly runtime unavailable');
  }
  let mod: WebAssembly.Module;
  if (options.wasmModule) {
    mod = options.wasmModule;
  } else {
    const rawBytes = options.wasmBytes !== undefined
      ? (options.wasmBytes instanceof Uint8Array ? options.wasmBytes : new Uint8Array(options.wasmBytes))
      : await resolveDefaultWasmBytes(options.wasmUrl);
    if (!rawBytes || rawBytes.byteLength === 0) {
      throw new Error('softspace_core.wasm is required: wasm binary missing or empty');
    }
    const copy = new Uint8Array(rawBytes.byteLength);
    copy.set(rawBytes);
    mod = await WebAssembly.compile(copy);
  }
  const importCount = WebAssembly.Module.imports(mod).length;
  if (importCount !== 0) {
    throw new Error(`softspace_core.wasm must have 0 imports, found ${importCount}`);
  }
  const inst = await WebAssembly.instantiate(mod, {});
  const ex = inst.exports as unknown as RawCoreWasmExports;
  const buf = ex.memory.buffer;
  const ioCap = ex.ss_core_io_cap() >>> 0;
  const auxCap = ex.ss_core_aux_cap() >>> 0;
  const slabCapCarriers = ex.ss_core_slab_cap() >>> 0;
  const patchCap = ex.ss_core_patch_cap() >>> 0;
  const slabPtr = ex.ss_core_slab_ptr() >>> 0;

  return wrapExports(ex, 'wasm', importCount, ex.memory, {
    ioView: new Uint8Array(buf, ex.ss_core_io_ptr() >>> 0, ioCap),
    auxView: new Uint8Array(buf, ex.ss_core_aux_ptr() >>> 0, auxCap),
    slabView: new Uint32Array(buf, slabPtr, slabCapCarriers * 4),
    slabBytesView: new Uint8Array(buf, slabPtr, slabCapCarriers * 16),
    headerView: new Uint32Array(buf, ex.ss_core_header_ptr() >>> 0, 16),
    keyView: new Uint8Array(buf, ex.ss_core_key_ptr() >>> 0, SS_CORE_KEY_CAP),
    frameView: new Uint8Array(buf, ex.ss_core_frame_ptr() >>> 0, SS_CORE_FRAME_CAP),
    patchView: new Uint32Array(buf, ex.ss_core_patch_ptr() >>> 0, patchCap * 5),
    ioCap,
    auxCap,
    slabCapCarriers,
    patchCap,
  });
}

let cachedSyncWasmModule: WebAssembly.Module | null = null;

function resolveDefaultWasmBytesSync(): Uint8Array | null {
  const proc = typeof process !== 'undefined'
    ? (process as unknown as {
        versions?: { node?: string };
        getBuiltinModule?: (name: string) => { readFileSync?: (url: URL) => Uint8Array } | undefined;
      })
    : null;
  if (!proc?.versions?.node || typeof proc.getBuiltinModule !== 'function') return null;
  const fsMod = proc.getBuiltinModule('node:fs');
  if (!fsMod?.readFileSync) return null;
  const candidates = [
    new URL('../../../../public/space/softspace_core.wasm', import.meta.url),
    new URL('../../app/web/space/softspace_core.wasm', import.meta.url),
    new URL('../../../app/web/space/softspace_core.wasm', import.meta.url),
    new URL('file://' + process.cwd() + '/public/space/softspace_core.wasm'),
  ];
  for (const url of candidates) {
    try {
      const buf = fsMod.readFileSync(url);
      return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    } catch {
      // try next layout
    }
  }
  return null;
}

/**
 * Synchronous loader for freestanding `softspace_core.wasm` (0 imports, cached compiled module).
 * Fails closed when synchronous WASM bytes are unavailable or invalid.
 */
export function loadSoftspaceCoreWasmSync(
  options: Omit<LoadSoftspaceCoreOptions, 'wasmUrl'> = {},
): SoftspaceCore {
  if (typeof WebAssembly === 'undefined') {
    throw new Error('softspace_core.wasm is required: WebAssembly runtime unavailable');
  }
  let mod: WebAssembly.Module | null = options.wasmModule ?? null;
  if (!mod && options.wasmBytes !== undefined) {
    const rawBytes = options.wasmBytes instanceof Uint8Array ? options.wasmBytes : new Uint8Array(options.wasmBytes);
    if (rawBytes.byteLength === 0) {
      throw new Error('softspace_core.wasm is required: wasm binary empty');
    }
    const copy = new Uint8Array(rawBytes.byteLength);
    copy.set(rawBytes);
    mod = new WebAssembly.Module(copy);
  }
  if (!mod) {
    if (!cachedSyncWasmModule) {
      const rawBytes = resolveDefaultWasmBytesSync();
      if (!rawBytes || rawBytes.byteLength === 0) {
        throw new Error('softspace_core.wasm is required: wasm binary missing');
      }
      const copy = new Uint8Array(rawBytes.byteLength);
      copy.set(rawBytes);
      cachedSyncWasmModule = new WebAssembly.Module(copy);
    }
    mod = cachedSyncWasmModule;
  }
  const importCount = WebAssembly.Module.imports(mod).length;
  if (importCount !== 0) {
    throw new Error(`softspace_core.wasm must have 0 imports, found ${importCount}`);
  }
  const inst = new WebAssembly.Instance(mod, {});
  const ex = inst.exports as unknown as RawCoreWasmExports;
  const buf = ex.memory.buffer;
  const ioCap = ex.ss_core_io_cap() >>> 0;
  const auxCap = ex.ss_core_aux_cap() >>> 0;
  const slabCapCarriers = ex.ss_core_slab_cap() >>> 0;
  const patchCap = ex.ss_core_patch_cap() >>> 0;
  const slabPtr = ex.ss_core_slab_ptr() >>> 0;

  return wrapExports(ex, 'wasm', importCount, ex.memory, {
    ioView: new Uint8Array(buf, ex.ss_core_io_ptr() >>> 0, ioCap),
    auxView: new Uint8Array(buf, ex.ss_core_aux_ptr() >>> 0, auxCap),
    slabView: new Uint32Array(buf, slabPtr, slabCapCarriers * 4),
    slabBytesView: new Uint8Array(buf, slabPtr, slabCapCarriers * 16),
    headerView: new Uint32Array(buf, ex.ss_core_header_ptr() >>> 0, 16),
    keyView: new Uint8Array(buf, ex.ss_core_key_ptr() >>> 0, SS_CORE_KEY_CAP),
    frameView: new Uint8Array(buf, ex.ss_core_frame_ptr() >>> 0, SS_CORE_FRAME_CAP),
    patchView: new Uint32Array(buf, ex.ss_core_patch_ptr() >>> 0, patchCap * 5),
    ioCap,
    auxCap,
    slabCapCarriers,
    patchCap,
  });
}
