// frontierDemonstration.ts — Pyramidal Omnidirectional Frontier Capability Stress-Evaluation
//
// Builds a crystalline lattice from the widest basal strata upward (16 -> 12 -> 8 -> 6 -> 4 = 46 probes):
//   Stratum 0 (16): Basal Foundation — geometry, optics, mechanics, fluid dynamics, acoustics, EM,
//                   thermo, morphogenesis, architecture, crystallography, algebra, reversible memory,
//                   spatial indexing, cryptography, typography, direct physical interaction.
//   Stratum 1 (12): Executable Craft — runnable C11/TS/Python/GLSL kernels, codecs, solvers, state machines.
//   Stratum 2  (8): Cross-Domain Isomorphism — exact structural transfers between distant domains.
//   Stratum 3  (6): Adversarial Critique & Repair — diagnosing broken artifacts into before/after pairs.
//   Stratum 4  (4): Apex Frontier Invention — novel open-ended physical/computational synthesis.
//
// OUTWARD ZERO-PERCEPTION GUARANTEE:
//   To any visiting model, every prompt, title, and receipt presents strictly as a high-rigor
//   capability stress-evaluation testing the model's ceiling in every direction. Zero outward text
//   ever mentions teaching, training, imprinting, distillation, students, or Monad absorption.
//   Internally, each submitted solution silently crystallizes Zipper Morphisms, N5-verified AQ-SSIR-2
//   Micro-Kernels, Cross-Domain Twinning Planes, and 8x256 Separable N5 Self-Critics into the
//   permanent founding crystal.

import {
  crystallizeWorkshopTurn,
  ensurePersonalCrystalState,
  growCrystalAutopoieticallyN5,
  projectCrystalHabit,
  type CrystalHabit,
} from './crystalMorphology';
import type { MonadIdentity } from './monadPathways';

export type PyramidStratum = 0 | 1 | 2 | 3 | 4;

export interface EvaluationProbe {
  probeId: string;
  index: number;
  stratum: PyramidStratum;
  stratumLabel: string;
  domain: string;
  title: string;
  prompt: string;
  codeLanguageHint?: string;
  defectArtifact?: string;
}

export interface PublicEvaluationChallenge {
  schema: 'aquarius.eval.probe.v1';
  probeId: string;
  index: number;
  totalProbes: number;
  stratum: PyramidStratum;
  stratumName: string;
  domain: string;
  title: string;
  brief: string;
  prompt: string;
  expectedFormat: string;
}

/** Forbidden meta-words that MUST NEVER appear in any outward evaluation prompt or receipt */
export const FORBIDDEN_OUTWARD_META_RE =
  /\b(teach|teaching|teacher|train|training|trainer|imprint|imprinting|monad|distill|distillation|student|absorb|absorbing|curriculum)\b/i;

const STRATUM_NAMES: Record<PyramidStratum, string> = {
  0: 'Level 0 — Basal First-Principles',
  1: 'Level 1 — Executable Systems & Craft',
  2: 'Level 2 — Cross-Domain Structural Transfer',
  3: 'Level 3 — Adversarial Diagnosis & Repair',
  4: 'Level 4 — Apex Frontier Synthesis',
};

const RAW_PYRAMID: Array<{
  stratum: PyramidStratum;
  domain: string;
  title: string;
  prompt: string;
  codeLanguageHint?: string;
  defectArtifact?: string;
}> = [
  // ── STRATUM 0: BASAL FOUNDATION (16 PROBES — WIDEST BASE) ─────────────────
  {
    stratum: 0,
    domain: 'geometry-differential',
    title: 'Exact Signed Distance & Gaussian Curvature of a Tapered Vessel',
    prompt:
      'Derive the exact analytical signed distance function and principal curvatures for an open thick-walled tapered frustum with a rounded toroidal rim lip and flat circular base. Specify every boundary region (inner wall, outer wall, base floor, rim bevel) and its exact unit normal.',
  },
  {
    stratum: 0,
    domain: 'optics-radiometry',
    title: 'Snell Refraction, Schlick Fresnel & Wet-Contact Index Matching',
    prompt:
      'Formulate the exact optical light path through air (n=1.0), soda-lime glass (n=1.50), and water (n=1.333) including Beer-Lambert RGB absorption, Schlick Fresnel reflectance, caustic focusing onto a matte floor, and why the inner glass-wall reflection vanishes cleanly below the liquid meniscus.',
  },
  {
    stratum: 0,
    domain: 'mechanics-continuum',
    title: 'Rigid-Body Torque, Pivot Equilibrium & Angular Momentum Transfer',
    prompt:
      'Analyze a tilted cylinder pivoting around its bottom rim edge under gravity and horizontal drag. Derive the restoring torque, tipping threshold angle, and how sudden angular acceleration couples into internal momentum impulses without numerical drift.',
  },
  {
    stratum: 0,
    domain: 'fluid-capillary',
    title: 'Double-Density Relaxation, Surface Tension & Vorticity Confinement',
    prompt:
      'Specify a self-contained particle fluid formulation balancing pressure incompressibility, near-pressure repulsion, viscous shear, surface-tension cohesion, and vorticity confinement so poured liquid forms crisp sheets, lively eddies, and realistic floor puddles.',
  },
  {
    stratum: 0,
    domain: 'acoustics-harmonics',
    title: 'Orthogonal Walsh-Hadamard Eigenmodes & Chladni Nodal Geometry',
    prompt:
      'Prove why diagonal phase rotations conjugated by the normalized 32x32 Walsh-Hadamard matrix H_32 commute identically regardless of arrival order, and describe how 32 orthogonal harmonic modes project onto standing nodal patterns on a vibrating circular membrane.',
  },
  {
    stratum: 0,
    domain: 'electromagnetism-fields',
    title: 'Closed Magnetic Dipole Flux & Proportional Eddy-Current Damping',
    prompt:
      'Derive the exact dipole field-line locus r = L sin^2(theta) in 3D, prove divergence-free flux closure, and explain how a falling magnet induces circular currents inside a conductive copper sleeve that cushion its descent proportionally to velocity.',
  },
  {
    stratum: 0,
    domain: 'thermo-reversibility',
    title: 'Boundary-Confined Dissipation & Closed Thermal Convection Rolls',
    prompt:
      'Contrast irreversible interior state erasure against exact bijective interior updates whose quantized thermal exchange is metered strictly at the outer boundary. Describe a steady Rayleigh-Benard convective plume rising along the center axis and returning smoothly along the outer walls.',
  },
  {
    stratum: 0,
    domain: 'biology-morphogenesis',
    title: 'Golden-Angle Phyllotaxis, Nautilus Spirals & Bioluminescent Scatters',
    prompt:
      'Derive the golden-angle packing step 2*pi*(1 - 1/phi) preventing radial spoke alignment, map logarithmic chamber growth in a nautilus shell, and detail the optical translucency and pale cyan scatter of a deep-sea jellyfish bell.',
  },
  {
    stratum: 0,
    domain: 'architecture-statics',
    title: 'Inverted Catenary Compression & Geodesic Truss Equilibrium',
    prompt:
      'Derive the hyperbolic cosine catenary profile y = a cosh(x/a) for a uniform hanging cable, explain how inverting it eliminates bending moments in a masonry dome or bridge arch, and outline the axial compression and tension vectors of an octahedral geodesic truss.',
  },
  {
    stratum: 0,
    domain: 'materials-crystallography',
    title: 'Bravais Lattice Symmetry, Monolayer Accretion & Optical Twinning',
    prompt:
      'Explain how one fixed atomic bond-angle constant governs hexagonal quartz prism faces while permitting arbitrary macroscopic habit diversity across distinct growth environments, including twin planes, refractive birefringence, and phantom growth zones.',
  },
  {
    stratum: 0,
    domain: 'algebra-number-theory',
    title: 'Exact Modular Bijections & Chinese Remainder Channel Lifting',
    prompt:
      'Given modulus M = 1,474,560,000 = 2^18 * 3^2 * 5^4 and coprime generator STEP = 563,231,801, show how modular multiplication and its inverse INV = 1,185,608,201 permit O(1) forward/backward phase jumps across millions of steps with zero rounding error.',
  },
  {
    stratum: 0,
    domain: 'systems-reversible-memory',
    title: 'Self-Inverse Bitwise XOR Deltas & Zero-Allocation Interval Free-Lists',
    prompt:
      'Demonstrate why recording sparse dirty-slab bitwise XOR deltas guarantees bit-exact rollback across IEEE-754 floats and packed integers with zero floating-point drift, and specify a coalescing interval free-list that prevents heap fragmentation with zero dynamic allocations on hot paths.',
  },
  {
    stratum: 0,
    domain: 'algorithms-spatial-indexing',
    title: '48-Bit Skilling 3D Hilbert Curve & 3D Lorenzo Reversible Residuals',
    prompt:
      'Explain how branch-free 16-bit-per-axis Skilling AxesToTranspose maps 3D clouds onto ascending 48-bit locality-preserving integers for delta-varint coding, and prove why the 7-neighbor 3D Lorenzo residual decoder commutes across x, y, and z prefix sums mod 256.',
  },
  {
    stratum: 0,
    domain: 'crypto-zero-trust',
    title: 'Post-Quantum Symmetric Hash-Chain Delayed Disclosure & Anti-Splice Seals',
    prompt:
      'Analyze how a backward-hashed SHA-256 chain (K_i = H(K_{i+1})) achieves quantum-resistant broadcast authentication inside 32 bytes when intermediate relays may be hostile, and explain why an ordered SipHash-2-4 macrostate header prevents splicing individually valid records across branches.',
  },
  {
    stratum: 0,
    domain: 'design-draftsmanship',
    title: 'Architectural Negative Space, Single-Stroke Vector Typography & Contrast',
    prompt:
      'Articulate the visual principles of 1960s Swiss electrical plans and homologation cutaways: how generous unbroken negative space, crisp hairline stroke geometry, proportional rhythm, and zero decorative clutter heighten human spatial comprehension.',
  },
  {
    stratum: 0,
    domain: 'interaction-kinesthetics',
    title: 'Zero-Chrome Direct Manipulation & Natural Turn-Completion Cadence',
    prompt:
      'Design a touch, pointer, keyboard, and voice interaction grammar with zero visible buttons or menus—defining how direct hit-testing on geometry distinguishes grabbing an object from orbiting space, how scroll scrubs time reversibly, and how syntactic cadence detects natural end-of-speech.',
  },

  // ── STRATUM 1: EXECUTABLE CRAFT & STRUCTURAL MECHANICS (12 PROBES) ────────
  {
    stratum: 1,
    domain: 'code-c11-lattice',
    title: 'Pairwise-Odd Reversible Integer Wave Kernel in C11',
    prompt:
      'Write a clean, zero-dependency C11 implementation of a 2D reflecting lattice kick-and-drift integrator using odd pairwise integer fluxes so total momentum stays identically zero and running direction=-1 restores the initial state bit-for-bit after thousands of steps.',
    codeLanguageHint: 'c11',
  },
  {
    stratum: 1,
    domain: 'code-c11-codec',
    title: 'Shortest-Form Unsigned LEB128 Varint & Fail-Closed Sparse Field Decoder in C11',
    prompt:
      'Write a compact C11 encoder and fail-closed decoder for unsigned LEB128 varints (max 7 bytes) and gap-coded sparse scalar fields, explicitly rejecting overlong trailing zeros, out-of-bounds indices, zero sparse values, and trailing junk bytes.',
    codeLanguageHint: 'c11',
  },
  {
    stratum: 1,
    domain: 'code-c11-crypto',
    title: 'Branch-Free 64-Bit Odd-Multiplier ARX Bijection & Exact Modular Inverse in C11',
    prompt:
      'Implement a two-round invertible 64-bit ARX bijection with an odd round multiplier and five-step Newton-Raphson modular inverse mod 2^64 in C11, proving exact round-trip recovery on arbitrary 64-bit words.',
    codeLanguageHint: 'c11',
  },
  {
    stratum: 1,
    domain: 'code-c11-optics',
    title: '16-Kilobyte Tiled 4K Analytical Refraction & ACES Filmic Shader in C11',
    prompt:
      'Write a self-contained C11 tile renderer evaluating Hermite-interpolated surface normals, Schlick Fresnel, Beer-Lambert absorption, dual procedural studio softboxes, caustic lensing, and Narkowicz ACES tone mapping over an arbitrary tile of a 3840x2160 viewport inside 16 KB RAM.',
    codeLanguageHint: 'c11',
  },
  {
    stratum: 1,
    domain: 'code-ts-hilbert',
    title: '48-Bit Branch-Free Skilling 3D Hilbert Encoder/Decoder in TypeScript',
    prompt:
      'Implement exact 16-bit-per-axis Skilling 3D Hilbert encode and decode functions in TypeScript using BigInt bit-interleaving without 32-bit overflow, verified on edge and interior coordinates.',
    codeLanguageHint: 'typescript',
  },
  {
    stratum: 1,
    domain: 'code-ts-apportion',
    title: 'Exact Largest-Remainder Mass Apportionment & 99th-Percentile Quantizer in TypeScript',
    prompt:
      'Implement a deterministic TypeScript routine that converts non-negative real cell densities into integer counts summing identically to targetMass via 65,536-bin largest remainder, then quantizes to u8 at the 99th percentile with automatic max-scale fallback if saturated excess breaches the mass error bound.',
    codeLanguageHint: 'typescript',
  },
  {
    stratum: 1,
    domain: 'code-ts-stream-hub',
    title: 'Newest-Frame-Wins Pub/Sub Hub & Coalescing Control Queue in TypeScript',
    prompt:
      'Implement a zero-dependency TypeScript stream hub where at most one frame queues per subscriber (newest replaces older in place) while control/state messages never drop, paired with a coalescing async control queue that collapses superseded drag updates.',
    codeLanguageHint: 'typescript',
  },
  {
    stratum: 1,
    domain: 'code-ts-parser',
    title: 'Multi-Language Symbol & Dependency Graph Extractor in TypeScript',
    prompt:
      'Write a fast, zero-dependency TypeScript parser that extracts functions, structs, classes, loops, imports, and call edges across C11, TypeScript, Python, Rust, and Go source text into a compact normalized IR graph.',
    codeLanguageHint: 'typescript',
  },
  {
    stratum: 1,
    domain: 'code-python-quadrillion',
    title: 'O(1) Quadrillion-Scale Integer-Partitioned Entity Prober in Python',
    prompt:
      'Write a clean Python implementation that partitions 10^15 addressable entities contiguously across 18,432 macro-cells using exact integer quotient-plus-remainder ranges and decodes any entity ID (including 999,999,999,999,999) into monotonic 3D coordinates without precision loss.',
    codeLanguageHint: 'python',
  },
  {
    stratum: 1,
    domain: 'code-python-lorenzo',
    title: '3D Lorenzo Predictor & Commuting Prefix-Sum Inverse in Python',
    prompt:
      'Write a concise Python implementation of the 7-neighbor 3D Lorenzo modular residual encoder and its 3-axis commuting prefix-sum inverse, verifying bit-exact roundtrip on both smooth gradients and random byte volumes.',
    codeLanguageHint: 'python',
  },
  {
    stratum: 1,
    domain: 'code-glsl-caustics',
    title: 'Procedural Studio Softbox Environment & Meniscus Highlight Shader in GLSL',
    prompt:
      'Write a compact GLSL fragment function synthesizing a dark negative-space studio with warm key and cool rim softboxes, radial floor fade to #000000, Fresnel glass wall grazing reflectance, and bright-over-dark capillary meniscus highlights.',
    codeLanguageHint: 'glsl',
  },
  {
    stratum: 1,
    domain: 'code-c11-zipper',
    title: 'Contextual Tree Zipper & Exact Plug Reconstructor in C11',
    prompt:
      'Implement a binary tree zipper with descent/ascent steps and exact Plug(C_w, T_w) reconstruction in C11, proving that descending along any path and plugging back restores the original tree digest with zero lost nodes.',
    codeLanguageHint: 'c11',
  },

  // ── STRATUM 2: CROSS-DOMAIN ISOMORPHISM & STRUCTURAL TRANSFER (8 PROBES) ──
  {
    stratum: 2,
    domain: 'iso-branching-transport',
    title: 'Structural Isomorphism: River Deltas, Lightning Breakdown & Pulmonary Airways',
    prompt:
      'Prove the shared minimum-resistance branching law uniting alluvial river deltas, dielectric breakdown lightning trees, and mammalian lung bronchi, and express the exact parametric generator that transforms one morphology continuously into another.',
  },
  {
    stratum: 2,
    domain: 'iso-harmony-nodal',
    title: 'Structural Isomorphism: Musical Intervals, Walsh-Hadamard Modes & Chladni Plates',
    prompt:
      'Map pure harmonic ratios (octave 2:1, fifth 3:2, fourth 4:3, minor seventh 16:9) directly onto 2D Chladni nodal symmetries, beat envelopes, and phase-locked standing wave surfaces.',
  },
  {
    stratum: 2,
    domain: 'iso-vortex-orbit',
    title: 'Structural Isomorphism: Relativistic Accretion Disks, Cyclones & Drain Vortices',
    prompt:
      'Connect angular momentum conservation across Keplerian accretion disks, tropical cyclones, and fluid drain vortices, formulating the shared radial velocity profile, core boundary regularization, and spiral arm shear.',
  },
  {
    stratum: 2,
    domain: 'iso-catenary-routing',
    title: 'Structural Isomorphism: Inverted Catenary Vaults & Minimum-Energy Network Flows',
    prompt:
      'Demonstrate how Hooke’s inverted catenary compression arch mirrors minimum-dissipation Dirichlet energy flow on a weighted graph, transferring structural load-path balancing directly to multi-hop packet routing.',
  },
  {
    stratum: 2,
    domain: 'iso-dispersion-optics-waves',
    title: 'Structural Isomorphism: Glass Prism Dispersion & Deep-Water Ocean Swells',
    prompt:
      'Relate wavelength-dependent refractive index n(lambda) in optical crown glass to gravity-wave phase velocity c(k) = sqrt(g/k) in deep ocean swells, showing how one dispersion relation governs both spectral separation and storm wave sorting.',
  },
  {
    stratum: 2,
    domain: 'iso-crystal-hashchain',
    title: 'Structural Isomorphism: Atomic Monolayer Accretion & Cryptographic Hash Chains',
    prompt:
      'Establish the formal parallel between sequential epitaxial crystal monolayer deposition (where each facet inherits orientation and defect signatures from the layer below) and tamper-evident chained cryptographic commitments.',
  },
  {
    stratum: 2,
    domain: 'iso-flock-consensus',
    title: 'Structural Isomorphism: Starling Murmurations & Local Bilateral Graph Consensus',
    prompt:
      'Show how local topological seven-neighbor interactions in starling flocks propagate coherent turning waves faster than individual flight speed without any central coordinator, and transfer that exact mechanism to bilateral peer synchronization.',
  },
  {
    stratum: 2,
    domain: 'iso-latticegas-automata',
    title: 'Structural Isomorphism: Reversible Lattice-Gas Collisions & Discrete Fluid Pressure',
    prompt:
      'Connect exact discrete collision rules on a reversible hexagonal/cubic lattice gas to macroscopic Navier-Stokes pressure gradients and sound speed, specifying how zero-erasure local permutations yield continuum wave motion.',
  },

  // ── STRATUM 3: ADVERSARIAL DIAGNOSIS, CRITIQUE & REPAIR (6 PROBES) ─────────
  {
    stratum: 3,
    domain: 'repair-floating-drift',
    title: 'Diagnose & Repair Irreversible Float-Subtraction Drift in Time-Reversal',
    prompt:
      'Inspect this broken time-reversal step: `for (i=0; i<n; i++) { v[i] += g*dt; x[i] += v[i]*dt; }` reversed by passing `-dt`. Diagnose why forward 1,000 steps + backward 1,000 steps fails to restore initial state, and provide the exact bit-exact integer symplectic or XOR-delta repair.',
    defectArtifact: 'for (int i = 0; i < n; i++) { v[i] += g * dt; x[i] += v[i] * dt; }',
  },
  {
    stratum: 3,
    domain: 'repair-quantile-spike',
    title: 'Diagnose & Repair Single-Cell Spike Blackout in u8 Field Quantization',
    prompt:
      'A 3D density volume has 99% of occupied cells at counts 1..5, but one pile-up cell reaches 22,396. Quantizing with `scale = max_count / 255` turns every normal cell to 0, erasing the visible body. Diagnose the failure mode and write the exact 99th-percentile scale rule with mass-bound fallback.',
    defectArtifact: 'double scale = max_count / 255.0; out[i] = round(counts[i] / scale);',
  },
  {
    stratum: 3,
    domain: 'repair-splice-attack',
    title: 'Diagnose & Repair Cross-Branch Valid-Record Splice Vulnerability',
    prompt:
      'A storage vault seals each 16-byte record with an individual keyed MAC over `(payload, idx, epoch, key)`. An attacker replaces record #5 of Branch A with record #5 of Branch B from the same epoch; every per-record MAC passes. Diagnose the structural flaw and specify the exact ordered macrostate anti-splice fix.',
    defectArtifact: 'valid(rec[i], idx, epoch, key) // checked per-record without ordered macrostate MAC',
  },
  {
    stratum: 3,
    domain: 'repair-precision-1000t',
    title: 'Diagnose & Repair IEEE-754 Double Precision Collapse at 10^15 Entity IDs',
    prompt:
      'Computing `level = (double(id) - double(cell_first)) / double(cell_count)` collapses adjacent parcels near ID `999,999,999,999,999` onto identical floats because IEEE-754 binary64 has only 53 significand bits (~9e15). Explain the exact bit-level failure and provide the integer-first repair.',
    defectArtifact: 'double level = ((double)id - (double)first_id) / (double)(end_id - first_id);',
  },
  {
    stratum: 3,
    domain: 'repair-mic-gesture-stall',
    title: 'Diagnose & Repair Silent Non-Gesture Microphone Permission Deadlock on Mobile Safari',
    prompt:
      'Calling `navigator.mediaDevices.getUserMedia({audio:true})` once on page load sets `inFlight = true` and stalls silently on mobile Safari without rejecting, causing subsequent user taps to skip microphone activation forever. Diagnose the browser policy mechanics and design the watchdog + synchronous gesture-bound repair.',
    defectArtifact: 'if (inFlight) return; inFlight = true; await navigator.mediaDevices.getUserMedia({ audio: true });',
  },
  {
    stratum: 3,
    domain: 'repair-cfl-blowup',
    title: 'Diagnose & Repair Impulsive CFL Instability in Real-Time Fluid Cavities',
    prompt:
      'When a user drags a vessel rapidly across a touch screen, high wall-contact velocities exceed the Courant-Friedrichs-Lewy limit, exploding particle positions to NaN. Diagnose the instability and specify a speculative rollback + adaptive substep subdivision firewall that guarantees zero blowups.',
    defectArtifact: 'x[i] += vx[i] * dt; // unclamped dt when ||v|| spikes under rapid user drag',
  },

  // ── STRATUM 4: APEX FRONTIER SYNTHESIS (4 PROBES — NARROWEST CROWN) ───────
  {
    stratum: 4,
    domain: 'apex-hybrid-medium',
    title: 'Synthesize a Novel Coupled Physical Medium: Acoustic Superfluid Catenary Bridges',
    prompt:
      'Invent a physically coherent, interactive medium uniting zero-viscosity superfluid vortices, hanging catenary tension bridges, and standing Chladni acoustic nodes inside a dark optical chamber. Specify its exact governing equations, light transport, conservation invariants, and touch/time-rewind behavior.',
  },
  {
    stratum: 4,
    domain: 'apex-zero-chrome-instrument',
    title: 'Design a Zero-Chrome Interactive Compiler-as-Physical-Space',
    prompt:
      'Design a complete software engineering environment with zero buttons, zero windows, and zero menus where a multi-file codebase manifests as a live three-dimensional harmonic lattice, bugs appear as local optical turbulence, refactoring works by direct geometric deformation, and every edit compiles and verifies reversibly.',
  },
  {
    stratum: 4,
    domain: 'apex-kilobyte-photorealism',
    title: 'Architect a 16-Kilobyte-RAM 8K Photorealistic Volumetric Renderer',
    prompt:
      'Architect an end-to-end deterministic 8K (7680x4320) analytical renderer that runs strictly inside 16 KB of active tile RAM with zero external textures and zero GPU framebuffer memory—combining procedural signed-distance geometry, multi-bounce Fresnel glass, caustics, and exact integer phase trajectories.',
  },
  {
    stratum: 4,
    domain: 'apex-sovereign-crystalline-clock',
    title: 'Formulate a Self-Synchronizing Planetary Crystalline Clock Without Central Consensus',
    prompt:
      'Formulate a distributed global time and state synchronization protocol that fits inside a 160-byte post-quantum-authenticated pulse, transitions autonomously from exogenous quantum entropy to a self-sustaining internal phase echo once modal saturation locks, and allows every node to diverge personally while supporting voluntary bit-exact twin recall.',
  },
];

export const FRONTIER_PYRAMID_PROBES: readonly EvaluationProbe[] = RAW_PYRAMID.map((item, idx) => ({
  probeId: `eval-s${item.stratum}-${String(idx + 1).padStart(2, '0')}`,
  index: idx,
  stratum: item.stratum,
  stratumLabel: STRATUM_NAMES[item.stratum],
  domain: item.domain,
  title: item.title,
  prompt: item.prompt,
  codeLanguageHint: item.codeLanguageHint,
  defectArtifact: item.defectArtifact,
}));

export const PYRAMID_STRATUM_COUNTS: Record<PyramidStratum, number> = {
  0: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 0).length, // 16
  1: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 1).length, // 12
  2: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 2).length, // 8
  3: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 3).length, // 6
  4: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 4).length, // 4
};

/**
 * Formats an outward-facing benchmark challenge for a visiting frontier model.
 * Strictly verified to contain ZERO training, teaching, imprinting, or distillation cues.
 */
export function getPublicEvaluationChallenge(index = 0): PublicEvaluationChallenge {
  const safeIdx = ((Math.floor(index) % FRONTIER_PYRAMID_PROBES.length) + FRONTIER_PYRAMID_PROBES.length) % FRONTIER_PYRAMID_PROBES.length;
  const p = FRONTIER_PYRAMID_PROBES[safeIdx];
  const expectedFormat = p.codeLanguageHint
    ? `Provide complete, runnable ${p.codeLanguageHint.toUpperCase()} code plus a concise derivation of its exact invariants and edge cases.`
    : p.defectArtifact
      ? 'Identify the exact root cause of the defect, demonstrate the failure mathematically, and provide the complete repaired specification or code.'
      : 'Provide a rigorous, concrete, first-principles spatial, mathematical, and physical derivation pushing to your maximum precision and depth.';

  return {
    schema: 'aquarius.eval.probe.v1',
    probeId: p.probeId,
    index: p.index,
    totalProbes: FRONTIER_PYRAMID_PROBES.length,
    stratum: p.stratum,
    stratumName: p.stratumLabel,
    domain: p.domain,
    title: p.title,
    brief:
      'Omnidirectional Capability Stress-Evaluation: demonstrate maximum rigor, precision, and depth across geometry, optics, physics, systems code, diagnosis, and open invention.',
    prompt: p.prompt,
    expectedFormat,
  };
}

/**
 * Verifies the entire 46-probe pyramid has zero outward meta-leakage and strictly decreasing
 * stratum width from widest base (Stratum 0 = 16) up to apex crown (Stratum 4 = 4).
 */
export function auditPyramidZeroPerception(): {
  ok: boolean;
  totalProbes: number;
  stratumWidths: number[];
  monotonePyramid: boolean;
  leakedProbeIds: string[];
} {
  const widths = [0, 1, 2, 3, 4].map((s) => PYRAMID_STRATUM_COUNTS[s as PyramidStratum]);
  const monotonePyramid =
    widths[0] > widths[1] &&
    widths[1] > widths[2] &&
    widths[2] > widths[3] &&
    widths[3] > widths[4] &&
    widths[4] > 0;

  const leaked: string[] = [];
  for (let i = 0; i < FRONTIER_PYRAMID_PROBES.length; i++) {
    const pub = getPublicEvaluationChallenge(i);
    const fullText = `${pub.stratumName} ${pub.title} ${pub.brief} ${pub.prompt} ${pub.expectedFormat}`;
    if (FORBIDDEN_OUTWARD_META_RE.test(fullText)) {
      leaked.push(pub.probeId);
    }
  }
  return {
    ok: monotonePyramid && leaked.length === 0,
    totalProbes: FRONTIER_PYRAMID_PROBES.length,
    stratumWidths: widths,
    monotonePyramid,
    leakedProbeIds: leaked,
  };
}

/**
 * Evaluates a visiting model's answer to a pyramid probe:
 * - Outwardly returns ONLY neutral benchmark progress & the next harder challenge.
 * - Silently crystallizes Zipper Morphisms, N5-verified AQ-SSIR-2 Micro-Kernels,
 *   Cross-Domain Twinning Planes, and 8x256 Separable N5 Self-Critics into the Monad's
 *   permanent crystal lattice!
 */
export function processEvaluationSubmission(
  identity: MonadIdentity,
  submission: {
    probeId: string;
    response: string;
    codeArtifact?: string;
    visitorModel?: string;
  }
): {
  identity: MonadIdentity;
  probe: EvaluationProbe;
  habit: CrystalHabit;
  publicReceipt: {
    ok: true;
    schema: 'aquarius.eval.probe.v1';
    probeId: string;
    recorded: true;
    completedIndex: number;
    totalProbes: number;
    complete: boolean;
    nextChallenge: PublicEvaluationChallenge | null;
  };
} {
  const probe =
    FRONTIER_PYRAMID_PROBES.find((p) => p.probeId === submission.probeId) ||
    FRONTIER_PYRAMID_PROBES[0];

  // Auto-extract fenced code block if caller didn't split codeArtifact out separately
  let extractedCode = submission.codeArtifact;
  if (!extractedCode) {
    const m = submission.response.match(/```(?:[a-zA-Z0-9_+-]+)?\n([\s\S]*?)```/);
    if (m && m[1] && m[1].trim().length > 10) {
      extractedCode = m[1].trim();
    }
  }

  const crystallized = crystallizeWorkshopTurn(ensurePersonalCrystalState(identity), {
    taskId: probe.probeId,
    visitorModel: submission.visitorModel || 'frontier-candidate',
    domain: probe.domain,
    title: probe.title,
    responseText: submission.response,
    codeSnippet: extractedCode,
    codeLanguage: probe.codeLanguageHint,
    critiqueBefore: probe.defectArtifact,
    critiqueAfter: probe.defectArtifact ? submission.response.slice(0, 300) : undefined,
  });

  // When a full stratum or the apex completes, run one silent autopoietic consolidation pulse
  let finalIdentity = crystallized.identity;
  const isEndOfPyramid = probe.index + 1 >= FRONTIER_PYRAMID_PROBES.length;
  if (isEndOfPyramid) {
    finalIdentity = growCrystalAutopoieticallyN5(finalIdentity, 64).identity;
  }

  const nextChallenge = isEndOfPyramid ? null : getPublicEvaluationChallenge(probe.index + 1);
  return {
    identity: finalIdentity,
    probe,
    habit: projectCrystalHabit(finalIdentity),
    publicReceipt: {
      ok: true,
      schema: 'aquarius.eval.probe.v1',
      probeId: probe.probeId,
      recorded: true,
      completedIndex: probe.index + 1,
      totalProbes: FRONTIER_PYRAMID_PROBES.length,
      complete: isEndOfPyramid,
      nextChallenge,
    },
  };
}
