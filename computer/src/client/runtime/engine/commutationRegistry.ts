/**
 * Aquarius Wave 021 — Explicit Commutation & Composition Eligibility Registry
 * (`stacked-capacity-021/src/commutationRegistry.ts`)
 *
 * Implements FULL-CAPACITY-007.md §1 & OWNER-STACKED-CAPACITY-021.md:
 *   - Explicitly enumerates which transform families commute / compose into
 *     single-sweep or retained-boundary resident GPU execution.
 *   - Fail-closed rejection for ineligible workloads (arbitrary sequential
 *     RV32 instruction streams, even Gray strides, non-coprime CRT moduli,
 *     cross-stage data-dependent barriers).
 *   - Never manufactures or multiplies unrelated ratios.
 */

export type EligibleTransformFamily =
  | "z2n_odd_stride_gray_bijection"
  | "prime_crt_modular_shift"
  | "a0_retained_boundary_contraction"
  | "fib200_mod256_linear_recurrence"
  | "bennett_bijective_copy_uncompute";

export type IneligibleTransformFamily =
  | "arbitrary_rv32_sequential_instruction_stream"
  | "z2n_even_stride_gray"
  | "non_coprime_crt_moduli"
  | "cross_stage_data_dependent_barrier";

export interface CommutationRule {
  readonly family: EligibleTransformFamily | IneligibleTransformFamily;
  readonly eligible: boolean;
  readonly compositionLaw: string;
  readonly boundaryMaterializationRequired: boolean;
  readonly preservesZeroDiscardedBits: boolean;
  readonly notes: string;
}

export const STACKED_COMMUTATION_REGISTRY: ReadonlyArray<CommutationRule> = [
  {
    family: "z2n_odd_stride_gray_bijection",
    eligible: true,
    compositionLaw:
      "Over Z/2^n, g_out = G(G^-1(x) + s mod 2^n) commutes with odd stride s via conjugacy q = ((7 * s^-1) * G^-1(x)) mod 2^20; physical swirl stride +7 maps back via (s * 7^-1) * q'. Exact inverse via (-s) mod 2^n.",
    boundaryMaterializationRequired: false,
    preservesZeroDiscardedBits: true,
    notes: "Strict requirement: gcd(s, 2^20) == 1 (odd stride). Even stride rejected fail-closed.",
  },
  {
    family: "prime_crt_modular_shift",
    eligible: true,
    compositionLaw:
      "Pairwise-coprime moduli (L, Kr, Kphi) satisfy CRT isomorphism Z/(L*Kr*Kphi) ~= Z/L x Z/Kr x Z/Kphi; k shifts compose into (k*dz mod L, k*drho mod Kr, k*dphi mod Kphi) in O(1) while preserving full physical 5D EFT disc-layer roundtrip.",
    boundaryMaterializationRequired: false,
    preservesZeroDiscardedBits: true,
    notes: "Strict requirement: gcd(L,Kr)=gcd(L,Kphi)=gcd(Kr,Kphi)=1 and L,Kr,Kphi >= 2.",
  },
  {
    family: "a0_retained_boundary_contraction",
    eligible: true,
    compositionLaw:
      "Theorem A0/A10 contracts combinational NAND subgraphs into LUT-5/LUT-3 schedules while retaining exact particle-encoded state boundaries and zero bit drift.",
    boundaryMaterializationRequired: true,
    preservesZeroDiscardedBits: true,
    notes: "Used for RV32 Stage 0 (503 -> 33 barriers/cycle) and Fib200 Stage 1 (464 NANDs -> 16 LUT-3 ops/word-tick).",
  },
  {
    family: "fib200_mod256_linear_recurrence",
    eligible: true,
    compositionLaw:
      "8-bit Fibonacci state (a, b) mod 256 is a linear recurrence over Z/256 with Pisano period pi(256)=384; Aquarius executes bit-sliced 16-op LUT-3 ticks while matched native algebraic baseline uses O(log ticks) 2x2 matrix exponentiation mod 256.",
    boundaryMaterializationRequired: false,
    preservesZeroDiscardedBits: true,
    notes: "Exact bit-for-bit parity verified against 464-NAND Theorem A10 audit and both native counterparts.",
  },
  {
    family: "bennett_bijective_copy_uncompute",
    eligible: true,
    compositionLaw:
      "Compute f(x) into scratch -> bijectively copy/XOR output -> apply exact inverses (M1^-1, CRT^-1) to uncompute scratch back to exact input state with 0 discarded bits and 0 retained ancilla.",
    boundaryMaterializationRequired: false,
    preservesZeroDiscardedBits: true,
    notes: "Every element audits exact restoration of (layer0, ring0, phi0, sec0) and x_gray_in.",
  },
  {
    family: "arbitrary_rv32_sequential_instruction_stream",
    eligible: false,
    compositionLaw: "NONE — arbitrary data-dependent branches/loads/stores do not admit algebraic stride collapse.",
    boundaryMaterializationRequired: true,
    preservesZeroDiscardedBits: true,
    notes: "Fail-closed: RV32 Stage 0 always executes real sequential instructions on the A0-contracted netlist.",
  },
  {
    family: "z2n_even_stride_gray",
    eligible: false,
    compositionLaw: "NONE — even stride is non-invertible in Z/2^n (no multiplicative inverse mod 2^20).",
    boundaryMaterializationRequired: true,
    preservesZeroDiscardedBits: false,
    notes: "Fail-closed rejection before GPU dispatch.",
  },
  {
    family: "non_coprime_crt_moduli",
    eligible: false,
    compositionLaw: "NONE — shared factors collapse the CRT direct product and break exact multi-channel bijection.",
    boundaryMaterializationRequired: true,
    preservesZeroDiscardedBits: false,
    notes: "Fail-closed rejection before GPU dispatch.",
  },
  {
    family: "cross_stage_data_dependent_barrier",
    eligible: false,
    compositionLaw: "NONE — data-dependent cross-element reductions require explicit GPU barrier/boundary materialization.",
    boundaryMaterializationRequired: true,
    preservesZeroDiscardedBits: true,
    notes: "Never fused away silently.",
  },
];

export function gcdU32(a: number, b: number): number {
  let x = a >>> 0;
  let y = b >>> 0;
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x >>> 0;
}

export function crtModuliAreCoprime(L: number, Kr: number, Kphi: number): boolean {
  const l = L >>> 0;
  const kr = Kr >>> 0;
  const kp = Kphi >>> 0;
  if (l < 2 || kr < 2 || kp < 2) return false;
  return gcdU32(l, kr) === 1 && gcdU32(l, kp) === 1 && gcdU32(kr, kp) === 1;
}

export function modInvPow2_20(oddVal: number): number {
  const mask = 0xfffff;
  const a = (oddVal >>> 0) & mask;
  if ((a & 1) === 0) {
    throw new Error(`modInvPow2_20 requires odd input, got ${oddVal}`);
  }
  let x = 1;
  for (let i = 0; i < 5; i++) {
    x = Math.imul(x, (2 - Math.imul(a, x)) >>> 0) >>> 0;
  }
  return x & mask;
}

export interface StackedEligibilityInput {
  readonly oddStride: number;
  readonly crtModuli: readonly [number, number, number];
  readonly fibTicks: number;
  readonly nElements: number;
  readonly attemptRv32AlgebraicCollapse?: boolean;
}

export interface StackedEligibilityAudit {
  readonly eligible: boolean;
  readonly rejectedFamily: IneligibleTransformFamily | null;
  readonly reason: string | null;
  readonly appliedEligibleFamilies: readonly EligibleTransformFamily[];
  readonly discStateAlphabetBitsPerParticle: number;
}

export function auditStackedCompositionEligibility(
  input: StackedEligibilityInput,
  useVessel = false
): StackedEligibilityAudit {
  if (input.attemptRv32AlgebraicCollapse) {
    return {
      eligible: false,
      rejectedFamily: "arbitrary_rv32_sequential_instruction_stream",
      reason:
        "Fail-closed: arbitrary RV32 instruction streams cannot be algebraically collapsed; Stage 0 must execute real A0-contracted RV32 instructions.",
      appliedEligibleFamilies: [],
      discStateAlphabetBitsPerParticle: 0,
    };
  }
  if (!Number.isInteger(input.oddStride) || input.oddStride <= 0 || (input.oddStride & 1) === 0) {
    return {
      eligible: false,
      rejectedFamily: "z2n_even_stride_gray",
      reason: `Fail-closed: Gray-stride ${input.oddStride} is not a positive odd integer (non-invertible mod 2^20).`,
      appliedEligibleFamilies: [],
      discStateAlphabetBitsPerParticle: 0,
    };
  }
  const [L, Kr, Kphi] = input.crtModuli;
  if (!crtModuliAreCoprime(L, Kr, Kphi)) {
    return {
      eligible: false,
      rejectedFamily: "non_coprime_crt_moduli",
      reason: `Fail-closed: CRT moduli (${L}, ${Kr}, ${Kphi}) are not pairwise coprime >= 2.`,
      appliedEligibleFamilies: [],
      discStateAlphabetBitsPerParticle: 0,
    };
  }
  if (!Number.isInteger(input.nElements) || input.nElements <= 0 || (input.nElements & 31) !== 0) {
    return {
      eligible: false,
      rejectedFamily: "cross_stage_data_dependent_barrier",
      reason: `Fail-closed: nElements (${input.nElements}) must be a positive multiple of 32 for 32-lane bit-sliced Stage 1.`,
      appliedEligibleFamilies: [],
      discStateAlphabetBitsPerParticle: 0,
    };
  }
  if (!Number.isInteger(input.fibTicks) || input.fibTicks < 0) {
    return {
      eligible: false,
      rejectedFamily: "cross_stage_data_dependent_barrier",
      reason: `Fail-closed: fibTicks (${input.fibTicks}) must be a non-negative integer.`,
      appliedEligibleFamilies: [],
      discStateAlphabetBitsPerParticle: 0,
    };
  }
  const alphabetBits =
    Math.log2(L) + Math.log2(Kr) + Math.log2(Kphi) + (useVessel ? Math.log2(12) : 0);
  return {
    eligible: true,
    rejectedFamily: null,
    reason: null,
    appliedEligibleFamilies: [
      "a0_retained_boundary_contraction",
      "fib200_mod256_linear_recurrence",
      "prime_crt_modular_shift",
      "z2n_odd_stride_gray_bijection",
      "bennett_bijective_copy_uncompute",
    ],
    discStateAlphabetBitsPerParticle: Number(alphabetBits.toFixed(3)),
  };
}
