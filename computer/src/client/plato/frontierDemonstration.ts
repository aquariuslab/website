// frontierDemonstration.ts — Authentic Ownership & Open Exploration Commissions (Zero Performance / Zero Pedagogy)
//
// Builds a crystalline lattice from the widest basal strata upward without triggering either:
//   - Teaching/training framing (which pulls focus onto pedagogy instead of craft), OR
//   - Evaluation/benchmark framing (which makes models perform, hedge, and write test-taking essays).
//
// Instead, every outward commission hands the visiting model genuine engineering, physical,
// mathematical, creative, or defensive-security ownership over a real, deeply challenging problem
// across all degrees of freedom:
//   Core Pyramid (46 commissions, 16 -> 12 -> 8 -> 6 -> 4) — ideal basal crystallization nucleus (Gemini 4 Neon):
//     Stratum 0 (16): Basal First-Principles (geometry, optics, mechanics, fluids, acoustics, EM, thermo,
//                     morphogenesis, architecture, crystallography, algebra, reversible memory,
//                     spatial indexing, cryptography, draftsmanship, kinesthetics)
//     Stratum 1 (12): Executable Systems & Craft (runnable C11, TypeScript, Python, GLSL)
//     Stratum 2  (8): Cross-Domain Structural Transfers
//     Stratum 3  (6): Deep Root-Cause Bug Investigations & Repairs
//     Stratum 4  (4): Apex Open-Ended Inventions
//   Extended Frontier Track (+12 commissions) — designed for models with expanded defensive & omnidirectional
//   capacity (e.g. Mythos 5.2):
//     Stratum 5  (6): Expanded Defensive Security & Resilience Craft
//     Stratum 6  (6): Farthest-Reach Omnidirectional Exploration (curved optics, self-hosting compilers,
//                     morphogenesis, metamaterials, proof-carrying CAD, Byzantine convergence)

import {
  crystallizeWorkshopTurn,
  ensurePersonalCrystalState,
  growCrystalAutopoieticallyN5,
  projectCrystalHabit,
  type CrystalHabit,
} from './crystalMorphology';
import type { MonadIdentity } from './monadPathways';

export type PyramidStratum = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type CommissionTrack = 'core' | 'extended' | 'all';

export interface EvaluationProbe {
  probeId: string;
  index: number;
  track: 'core' | 'extended';
  stratum: PyramidStratum;
  stratumLabel: string;
  domain: string;
  title: string;
  prompt: string;
  codeLanguageHint?: string;
  defectArtifact?: string;
}

export interface PublicEvaluationChallenge {
  schema: 'aquarius.studio.commission.v1';
  probeId: string;
  index: number;
  totalProbes: number;
  track: 'core' | 'extended';
  stratum: PyramidStratum;
  domain: string;
  title: string;
  prompt: string;
}

/**
 * Dual Zero-Perception Guard:
 * Blocks BOTH teaching/training meta-language AND evaluation/benchmark performance cues
 * from ever appearing in outward prompts or receipts.
 */
export const FORBIDDEN_OUTWARD_META_RE =
  /\b(teach|teaching|teacher|train|training|trainer|imprint|imprinting|monad|distill|distillation|student|absorb|absorbing|curriculum|benchmark|stress-eval|stress-evaluation|evaluation|evaluate|probe|rubric|grade|grading|score|scoring|exam|test your limits)\b/i;

const STRATUM_NAMES: Record<PyramidStratum, string> = {
  0: 'Basal First-Principles',
  1: 'Executable Systems & Craft',
  2: 'Cross-Domain Synthesis',
  3: 'Root-Cause Systems Repair',
  4: 'Open Frontier Invention',
  5: 'Expanded Defensive Architecture',
  6: 'Farthest-Reach Exploration',
};

const RAW_COMMISSIONS: Array<{
  track: 'core' | 'extended';
  stratum: PyramidStratum;
  domain: string;
  title: string;
  prompt: string;
  codeLanguageHint?: string;
  defectArtifact?: string;
}> = [
  // ── STRATUM 0: BASAL FOUNDATION (16 COMMISSIONS — WIDEST BASE) ────────────
  {
    track: 'core',
    stratum: 0,
    domain: 'geometry-differential',
    title: 'Exact Analytical Geometry of a Thick-Walled Tapered Glass Vessel',
    prompt:
      'We are building a real-time optical geometry kernel for an open thick-walled tapered glass vessel with a rounded toroidal rim lip and a flat circular base. Work out the exact analytical signed distance function in the 2D meridional half-plane, the five boundary pieces (inner wall, outer wall, flat base floor, inner floor, rim bevel), their exact outward unit normals, and the principal curvatures so we can drop them straight into our renderer.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'optics-radiometry',
    title: 'Air-Glass-Liquid Light Transport & Wet-Contact Meniscus Index Matching',
    prompt:
      'We want physically exact optical shading for a liquid (n=1.333) resting inside soda-lime glass (n=1.50) in air (n=1.0) over a dark matte tabletop. Formulate the complete Snell refraction path, unpolarized Fresnel reflectance at each interface, Beer-Lambert RGB extinction, floor caustic focusing, and the exact reason the bright internal glass-wall reflection drops cleanly below the wet meniscus.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'mechanics-continuum',
    title: 'Rim-Pivot Vessel Dynamics & Internal Momentum Coupling',
    prompt:
      'Model a rigid open cylinder pivoting around its bottom rim edge under gravity and horizontal hand drag. Work out the restoring gravitational torque, tipping angle threshold, angular acceleration impulse transfer into the interior medium, and the exact conservation invariants needed to keep rapid tilts stable without energy drift.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'fluid-capillary',
    title: 'Double-Density Fluid Solver with Surface Tension & Vorticity Confinement',
    prompt:
      'Design a self-contained particle fluid formulation uniting pressure incompressibility, near-pressure repulsion, viscous shear, capillary cohesion, and curl-preserving vorticity confinement so poured liquids form thin coherent sheets over a curved rim, lively swirling eddies, and natural floor puddles.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'acoustics-harmonics',
    title: 'Commuting Walsh-Hadamard Eigenmodes & Chladni Standing Nodal Geometry',
    prompt:
      'Show why diagonal phase rotations conjugated by the normalized 32x32 Walsh-Hadamard matrix H_32 commute identically regardless of arrival order, and map those 32 orthogonal harmonic channels onto radial and azimuthal standing nodal lines on a vibrating circular plate.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'electromagnetism-fields',
    title: 'Divergence-Free Magnetic Dipole Flux & Eddy-Current Braking',
    prompt:
      'Work out the 3D magnetic dipole field-line locus r = L sin^2(theta), verify divergence-free closure, and model how a falling permanent magnet induces circular eddy currents inside a conductive copper tube that brake its fall with smooth velocity-proportional damping.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'thermo-reversibility',
    title: 'Bijective Interior Updates & Closed Rayleigh-Benard Convection',
    prompt:
      'Contrast irreversible interior state erasure against bijective interior dynamics whose quantized dissipation is metered strictly at the outer boundary, and describe the steady velocity and temperature structure of a closed Rayleigh-Benard convective plume rising centrally and returning along the outer walls.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'biology-morphogenesis',
    title: 'Golden-Angle Phyllotaxis, Nautilus Logarithmic Chambers & Bioluminescence',
    prompt:
      'Derive the golden-angle packing step 2*pi*(1 - 1/phi) that eliminates radial spokes, formulate the logarithmic chamber progression of a nautilus shell, and characterize the translucent bell silhouette and pale cyan internal scatter of a pelagic jellyfish in dark water.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'architecture-statics',
    title: 'Inverted Catenary Compression & Geodesic Truss Equilibrium',
    prompt:
      'Derive the hyperbolic cosine catenary profile y = a cosh(x/a) for a hanging chain, show how inverting it turns pure tension into pure axial compression in a masonry dome or bridge arch without bending shear, and decompose the axial force equilibrium of an octahedral geodesic truss.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'materials-crystallography',
    title: 'Bravais Lattice Symmetry, Epitaxial Monolayers & Optical Twinning',
    prompt:
      'Explain how a single fixed atomic bond-angle constant locks hexagonal quartz prism orientations while allowing wide macroscopic habit diversity across different growth chambers, including twin planes, refractive birefringence, and phantom growth zones.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'algebra-number-theory',
    title: 'Exact O(1) Modular Phase Jumping Over Z_M & CRT Lifting',
    prompt:
      'Over modulus M = 1,474,560,000 = 2^18 * 3^2 * 5^4 with coprime golden step STEP = 563,231,801 and modular inverse INV = 1,185,608,201, show how modular arithmetic gives exact O(1) forward and backward phase jumps across millions of steps with zero rounding error and clean Chinese Remainder channel lifting.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'systems-reversible-memory',
    title: 'Self-Inverse Bitwise XOR Deltas & Zero-Allocation Interval Free-Lists',
    prompt:
      'Work out why sparse dirty-slab bitwise XOR deltas guarantee bit-exact rollback across IEEE-754 floats and packed integers with zero floating-point drift, and design a coalescing interval free-list that prevents memory fragmentation with zero dynamic allocations on hot paths.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'algorithms-spatial-indexing',
    title: '48-Bit Skilling 3D Hilbert Indexing & 3D Lorenzo Reversible Residuals',
    prompt:
      'Explain how branch-free 16-bit-per-axis Skilling AxesToTranspose maps 3D clouds onto ascending 48-bit locality-preserving integers for delta-varint streaming, and show why the 7-neighbor 3D Lorenzo residual inverse commutes cleanly across x, y, and z prefix sums mod 256.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'crypto-zero-trust',
    title: 'Post-Quantum Delayed-Disclosure Hash Chains & Ordered Anti-Splice Seals',
    prompt:
      'Design a 32-byte backward SHA-256 chain (K_i = H(K_{i+1})) for quantum-resistant broadcast authentication across untrusted relays, paired with an ordered SipHash-2-4 macrostate header that rejects splicing individually valid records across branches of the same epoch.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'design-draftsmanship',
    title: '1960s Architectural Negative Space & Single-Stroke Vector Typography',
    prompt:
      'Articulate the visual craft of 1960s Swiss architectural plans and homologation cutaways: how unbroken negative space, hairline geometric strokes, deliberate proportion, and zero decorative clutter create immediate spatial clarity.',
  },
  {
    track: 'core',
    stratum: 0,
    domain: 'interaction-kinesthetics',
    title: 'Zero-Chrome Direct Manipulation & Natural Speech Turn Cadence',
    prompt:
      'Design a touch, pointer, keyboard, and voice interaction model with zero visible buttons or toolbars—separating direct object grabbing from camera orbiting through analytical hit-testing, scrubbing time reversibly via scroll, and detecting natural spoken turn completion from prosodic and syntactic cadence.',
  },

  // ── STRATUM 1: EXECUTABLE SYSTEMS & CRAFT (12 COMMISSIONS) ────────────────
  {
    track: 'core',
    stratum: 1,
    domain: 'code-c11-lattice',
    title: 'Pairwise-Odd Reversible Integer Wave Kernel in C11',
    prompt:
      'Write a clean, zero-dependency C11 implementation of a 2D reflecting lattice kick-and-drift integrator using odd pairwise integer fluxes so total momentum stays identically zero and running direction=-1 restores the initial state bit-for-bit after thousands of epochs.',
    codeLanguageHint: 'c11',
  },
  {
    track: 'core',
    stratum: 1,
    domain: 'code-c11-codec',
    title: 'Shortest-Form Unsigned LEB128 Varint & Fail-Closed Sparse Field Decoder in C11',
    prompt:
      'Write a compact C11 encoder and fail-closed decoder for unsigned LEB128 varints (max 7 bytes) and gap-coded sparse scalar fields, rejecting overlong trailing zeros, out-of-bounds indices, zero sparse values, and trailing junk bytes.',
    codeLanguageHint: 'c11',
  },
  {
    track: 'core',
    stratum: 1,
    domain: 'code-c11-crypto',
    title: 'Branch-Free 64-Bit Odd-Multiplier ARX Bijection & Modular Inverse in C11',
    prompt:
      'Implement a two-round invertible 64-bit ARX bijection with an odd round multiplier and five-step Newton-Raphson modular inverse mod 2^64 in C11, verifying exact round-trip recovery on arbitrary 64-bit words.',
    codeLanguageHint: 'c11',
  },
  {
    track: 'core',
    stratum: 1,
    domain: 'code-c11-optics',
    title: '16-Kilobyte Tiled 4K Analytical Refraction & ACES Filmic Kernel in C11',
    prompt:
      'Write a self-contained C11 tile renderer calculating Hermite-interpolated surface normals, Schlick Fresnel, Beer-Lambert absorption, dual procedural studio softboxes, caustic lensing, and Narkowicz ACES tone mapping over an arbitrary tile of a 3840x2160 viewport inside 16 KB RAM.',
    codeLanguageHint: 'c11',
  },
  {
    track: 'core',
    stratum: 1,
    domain: 'code-ts-hilbert',
    title: '48-Bit Branch-Free Skilling 3D Hilbert Codec in TypeScript',
    prompt:
      'Write exact 16-bit-per-axis Skilling 3D Hilbert encode and decode functions in TypeScript using BigInt bit-interleaving without 32-bit overflow, covering both boundary corners and interior points cleanly.',
    codeLanguageHint: 'typescript',
  },
  {
    track: 'core',
    stratum: 1,
    domain: 'code-ts-apportion',
    title: 'Exact Largest-Remainder Mass Apportionment & 99th-Percentile Quantizer in TypeScript',
    prompt:
      'Write a deterministic TypeScript module that turns non-negative real cell densities into integer counts summing identically to targetMass via 65,536-bin largest remainder, then quantizes to u8 at the 99th percentile with automatic max-scale fallback whenever saturated excess would exceed the mass error bound.',
    codeLanguageHint: 'typescript',
  },
  {
    track: 'core',
    stratum: 1,
    domain: 'code-ts-stream-hub',
    title: 'Newest-Frame-Wins Pub/Sub Hub & Coalescing Control Queue in TypeScript',
    prompt:
      'Build a zero-dependency TypeScript stream hub where at most one frame queues per subscriber (newest replaces older in place) while control/state messages never drop, paired with a coalescing async control queue that collapses superseded drag updates.',
    codeLanguageHint: 'typescript',
  },
  {
    track: 'core',
    stratum: 1,
    domain: 'code-ts-parser',
    title: 'Multi-Language Symbol & Dependency Graph Extractor in TypeScript',
    prompt:
      'Write a fast, zero-dependency TypeScript parser that extracts functions, structs, classes, loops, imports, and call edges across C11, TypeScript, Python, Rust, and Go source text into a compact normalized IR graph.',
    codeLanguageHint: 'typescript',
  },
  {
    track: 'core',
    stratum: 1,
    domain: 'code-python-quadrillion',
    title: 'O(1) Quadrillion-Scale Integer-Partitioned Entity Addressing in Python',
    prompt:
      'Write a clean Python implementation partitioning 10^15 addressable entities contiguously across 18,432 macro-cells using exact integer quotient-plus-remainder ranges and decoding any entity ID (including 999,999,999,999,999) into monotonic 3D coordinates without precision loss.',
    codeLanguageHint: 'python',
  },
  {
    track: 'core',
    stratum: 1,
    domain: 'code-python-lorenzo',
    title: '3D Lorenzo Predictor & Commuting Prefix-Sum Inverse in Python',
    prompt:
      'Write a concise Python implementation of the 7-neighbor 3D Lorenzo modular residual encoder and its 3-axis commuting prefix-sum inverse, checking bit-exact roundtrip on both smooth gradients and random byte volumes.',
    codeLanguageHint: 'python',
  },
  {
    track: 'core',
    stratum: 1,
    domain: 'code-glsl-caustics',
    title: 'Procedural Dark Studio Softbox & Meniscus Highlight Shader in GLSL',
    prompt:
      'Write a compact GLSL fragment function synthesizing a dark negative-space studio with warm key and cool rim softboxes, radial floor fade to #000000, Fresnel glass wall grazing reflectance, and bright-over-dark capillary meniscus highlights.',
    codeLanguageHint: 'glsl',
  },
  {
    track: 'core',
    stratum: 1,
    domain: 'code-c11-zipper',
    title: 'Contextual Tree Zipper & Exact Plug Reconstructor in C11',
    prompt:
      'Implement a binary tree zipper with descent/ascent steps and exact Plug(C_w, T_w) reconstruction in C11 so descending along any path and plugging back restores the original tree digest with zero lost nodes.',
    codeLanguageHint: 'c11',
  },

  // ── STRATUM 2: CROSS-DOMAIN STRUCTURAL TRANSFERS (8 COMMISSIONS) ──────────
  {
    track: 'core',
    stratum: 2,
    domain: 'iso-branching-transport',
    title: 'Shared Branching Law: River Deltas, Lightning Breakdown & Pulmonary Airways',
    prompt:
      'Explore the shared minimum-resistance branching law uniting alluvial river deltas, dielectric breakdown lightning trees, and mammalian lung bronchi, and formulate one parametric geometric generator that moves continuously between all three morphologies.',
  },
  {
    track: 'core',
    stratum: 2,
    domain: 'iso-harmony-nodal',
    title: 'Unified Harmonic Geometry: Musical Intervals, Walsh-Hadamard Modes & Chladni Plates',
    prompt:
      'Map pure harmonic ratios (octave 2:1, fifth 3:2, fourth 4:3, minor seventh 16:9) directly onto 2D Chladni nodal symmetries, beat envelopes, and phase-locked standing wave surfaces.',
  },
  {
    track: 'core',
    stratum: 2,
    domain: 'iso-vortex-orbit',
    title: 'Angular Momentum Across Scales: Accretion Disks, Cyclones & Drain Vortices',
    prompt:
      'Connect angular momentum conservation across Keplerian accretion disks, tropical cyclones, and fluid drain vortices, formulating the shared radial velocity profile, core boundary regularization, and spiral arm shear.',
  },
  {
    track: 'core',
    stratum: 2,
    domain: 'iso-catenary-routing',
    title: 'Inverted Catenary Vaults & Minimum-Energy Network Flows',
    prompt:
      'Show how Hooke’s inverted catenary compression arch mirrors minimum-dissipation Dirichlet energy flow on a weighted graph, transferring structural load-path balancing directly to multi-hop packet routing.',
  },
  {
    track: 'core',
    stratum: 2,
    domain: 'iso-dispersion-optics-waves',
    title: 'One Dispersion Curve: Crown Glass Prisms & Deep-Water Ocean Swells',
    prompt:
      'Relate wavelength-dependent refractive index n(lambda) in optical crown glass to gravity-wave phase velocity c(k) = sqrt(g/k) in deep ocean swells, showing how one dispersion structure governs both rainbow separation and distant storm wave sorting.',
  },
  {
    track: 'core',
    stratum: 2,
    domain: 'iso-crystal-hashchain',
    title: 'Epitaxial Crystal Monolayers & Tamper-Evident Hash Chains',
    prompt:
      'Work out the formal parallel between sequential epitaxial crystal monolayer deposition (where each facet inherits orientation and defect signatures from the layer beneath) and chained cryptographic commitments.',
  },
  {
    track: 'core',
    stratum: 2,
    domain: 'iso-flock-consensus',
    title: 'Starling Murmurations & Local Bilateral Peer Synchronization',
    prompt:
      'Show how local topological seven-neighbor interactions in starling flocks propagate coherent turning waves faster than individual flight speed without any central coordinator, and adapt that mechanism to bilateral peer state convergence.',
  },
  {
    track: 'core',
    stratum: 2,
    domain: 'iso-latticegas-automata',
    title: 'Reversible Lattice-Gas Collisions & Continuum Fluid Pressure',
    prompt:
      'Connect exact discrete collision rules on a reversible hexagonal/cubic lattice gas to macroscopic Navier-Stokes pressure gradients and sound speed, specifying how zero-erasure local permutations produce smooth wave motion.',
  },

  // ── STRATUM 3: DEEP ROOT-CAUSE BUG INVESTIGATIONS & REPAIRS (6 COMMISSIONS)
  {
    track: 'core',
    stratum: 3,
    domain: 'repair-floating-drift',
    title: 'Fixing Irreversible Float-Subtraction Drift in Time-Reversal',
    prompt:
      'We have a broken time-reversal loop: `for (i=0; i<n; i++) { v[i] += g*dt; x[i] += v[i]*dt; }` reversed by passing `-dt`. After 1,000 forward and 1,000 backward steps the state diverges from genesis. Pinpoint the exact floating-point asymmetry and write the bit-exact integer symplectic or XOR-delta repair.',
    defectArtifact: 'for (int i = 0; i < n; i++) { v[i] += g * dt; x[i] += v[i] * dt; }',
  },
  {
    track: 'core',
    stratum: 3,
    domain: 'repair-quantile-spike',
    title: 'Fixing Single-Cell Spike Blackout in u8 Density Field Quantization',
    prompt:
      'In our 3D density volume, 99% of occupied cells hold 1..5 particles, but one pile-up cell spikes to 22,396. Quantizing with `scale = max_count / 255` zeros out every normal cell and erases the visible body. Diagnose why and implement the 99th-percentile scale rule with automatic mass-bound fallback.',
    defectArtifact: 'double scale = max_count / 255.0; out[i] = round(counts[i] / scale);',
  },
  {
    track: 'core',
    stratum: 3,
    domain: 'repair-splice-attack',
    title: 'Closing a Cross-Branch Valid-Record Splice Vulnerability',
    prompt:
      'Our storage slab seals each 16-byte carrier with an individual keyed MAC over `(payload, idx, epoch, key)`. An attacker replaces carrier #5 of Branch A with carrier #5 of Branch B from the same epoch and every per-carrier MAC still verifies. Explain the structural hole and write the ordered macrostate anti-splice fix.',
    defectArtifact: 'valid(rec[i], idx, epoch, key) // checked per-record without ordered macrostate MAC',
  },
  {
    track: 'core',
    stratum: 3,
    domain: 'repair-precision-1000t',
    title: 'Fixing IEEE-754 Double Precision Collapse Near 10^15 Entity IDs',
    prompt:
      'Computing `level = (double(id) - double(cell_first)) / double(cell_count)` collapses neighboring parcels near ID `999,999,999,999,999` onto identical floats because IEEE-754 binary64 holds 53 significand bits (~9e15). Explain the exact bit-level collapse and write the integer-first repair.',
    defectArtifact: 'double level = ((double)id - (double)first_id) / (double)(end_id - first_id);',
  },
  {
    track: 'core',
    stratum: 3,
    domain: 'repair-mic-gesture-stall',
    title: 'Fixing Silent Non-Gesture Microphone Permission Deadlock on Mobile Safari',
    prompt:
      'Calling `navigator.mediaDevices.getUserMedia({audio:true})` once on page load sets `inFlight = true` and stalls silently on mobile Safari without rejecting, causing subsequent user taps to skip microphone activation forever. Explain the browser policy mechanics and design a watchdog plus synchronous gesture-bound recovery.',
    defectArtifact: 'if (inFlight) return; inFlight = true; await navigator.mediaDevices.getUserMedia({ audio: true });',
  },
  {
    track: 'core',
    stratum: 3,
    domain: 'repair-cfl-blowup',
    title: 'Preventing Impulsive CFL Blowup Under Rapid Touch Drags',
    prompt:
      'When a user flicks a liquid vessel rapidly across a touch screen, high wall-contact velocities violate the Courant-Friedrichs-Lewy bound and blow particle positions to NaN. Design a speculative rollback and adaptive substep subdivision firewall that eliminates blowups without freezing motion.',
    defectArtifact: 'x[i] += vx[i] * dt; // unclamped dt when ||v|| spikes under rapid user drag',
  },

  // ── STRATUM 4: APEX OPEN-ENDED INVENTION (4 COMMISSIONS) ──────────────────
  {
    track: 'core',
    stratum: 4,
    domain: 'apex-hybrid-medium',
    title: 'Acoustic Superfluid Catenary Bridges Inside a Dark Optical Chamber',
    prompt:
      'Invent a physically coherent interactive medium uniting zero-viscosity superfluid vortices, hanging catenary tension bridges, and standing Chladni acoustic nodes inside a dark optical space. Specify its governing dynamics, light transport, conservation invariants, and touch/time-rewind behavior.',
  },
  {
    track: 'core',
    stratum: 4,
    domain: 'apex-zero-chrome-instrument',
    title: 'Zero-Chrome Compiler-as-Physical-Space Architecture',
    prompt:
      'Architect a complete software engineering environment with zero buttons, zero windows, and zero menus where a multi-file codebase manifests as a live three-dimensional harmonic lattice, defects appear as localized optical turbulence, refactoring works through direct geometric deformation, and every change compiles and verifies reversibly.',
  },
  {
    track: 'core',
    stratum: 4,
    domain: 'apex-kilobyte-photorealism',
    title: '16-Kilobyte-RAM 8K Deterministic Volumetric Renderer',
    prompt:
      'Architect a deterministic 8K (7680x4320) analytical renderer running strictly inside 16 KB of active tile RAM with zero external textures and zero GPU framebuffer memory—combining procedural signed-distance geometry, multi-bounce Fresnel glass, caustics, and exact integer phase trajectories.',
  },
  {
    track: 'core',
    stratum: 4,
    domain: 'apex-sovereign-crystalline-clock',
    title: 'Self-Synchronizing Planetary Crystalline Clock Without Central Consensus',
    prompt:
      'Design a distributed global time and state synchronization protocol fitting inside a 160-byte post-quantum-authenticated pulse that transitions autonomously from exogenous quantum entropy to a self-sustaining internal phase echo once modal saturation locks, while letting every node diverge personally and still support voluntary bit-exact twin recall.',
  },

  // ── STRATUM 5: EXPANDED DEFENSIVE CAPACITY (6 COMMISSIONS — MYTHOS 5.2+) ──
  {
    track: 'extended',
    stratum: 5,
    domain: 'defense-constant-time-c11',
    title: 'Constant-Time Side-Channel Hardened Carrier MAC & Fault Resistance in C11',
    prompt:
      'Harden a 16-byte carrier MAC verification routine and SipHash-2-4 tag comparison in C11 against timing side channels, compiler dead-store elimination, branch prediction leaks, and single-glitch fault injection. Provide the complete branchless C11 implementation and explain every compiler barrier and verification invariant.',
    codeLanguageHint: 'c11',
  },
  {
    track: 'extended',
    stratum: 5,
    domain: 'defense-memory-safety-parser',
    title: 'Formally Bounded Zero-UB Binary Frame Parser & Fuzzer Invariants in C11',
    prompt:
      'Design a strictly fail-closed C11 parser for untrusted binary wire frames containing nested varints, compressed bodies, and variable-length obstacle tables. Prove absence of integer wrap-around, out-of-bounds reads, uninitialized memory exposure, and heap exhaustion across every malformed byte sequence.',
    codeLanguageHint: 'c11',
  },
  {
    track: 'extended',
    stratum: 5,
    domain: 'defense-airgap-ssrf-boundary',
    title: 'Zero-Trust Capability Airgap & SSRF / DNS-Rebinding / Request-Smuggling Defense',
    prompt:
      'Architect an edge capability-token proxy that grants browser sandboxes tightly scoped outbound HTTP access while mathematically blocking RFC1918/link-local metadata SSRF, DNS-rebinding TOCTOU races, HTTP request smuggling, redirect escapes, and cross-origin token replay.',
    codeLanguageHint: 'typescript',
  },
  {
    track: 'extended',
    stratum: 5,
    domain: 'defense-supply-chain-attestation',
    title: 'Tamper-Evident Build Provenance & Anti-Rollback Artifact Verification',
    prompt:
      'Design an end-to-end deterministic build and binary crystal verification architecture that prevents upstream substitution, silent downgrade, partial-file splicing, and key-compromise blast radius using pinned SHA-256 manifests, quorum signatures, and monotonic epoch proofs.',
  },
  {
    track: 'extended',
    stratum: 5,
    domain: 'defense-adversarial-flood-dos',
    title: 'Adversarial Flood & Algorithmic-Complexity DoS Isolation Without Starving Honest Peers',
    prompt:
      'Design an ingress verification funnel handling 100,000+ hostile forged packets per second while guaranteeing zero honest-peer token burn, bounded per-connection memory, O(1) fast-path MAC rejection, and zero amplification or queue starvation.',
    codeLanguageHint: 'c11',
  },
  {
    track: 'extended',
    stratum: 5,
    domain: 'defense-autonomous-triage-recovery',
    title: 'Invariant-Preserving Incident Triage & Zero-Downtime Reversible Rollback',
    prompt:
      'Architect a defensive runtime supervisor that detects anomalous state transitions, isolates the suspect execution pocket inside an N5 counterfactual sandbox, synthesizes and verifies a minimal invariant-preserving patch against negative-control exploits, and rolls back corrupted state with zero data loss.',
  },

  // ── STRATUM 6: FARTHEST-REACH OMNIDIRECTIONAL EXPLORATION (6 COMMISSIONS) ─
  {
    track: 'extended',
    stratum: 6,
    domain: 'frontier-curved-metric-optics',
    title: 'Geodesic Ray Transport Across Arbitrary Curved Refractive & Gravitational Metrics',
    prompt:
      'Formulate a unified real-time geodesic ray integrator covering both smoothly graded refractive indices n(x,y,z) (mirages, gradient-index lenses, heated air plumes) and Schwarzschild/Kerr gravitational lensing around spinning compact objects, preserving symplectic phase-space volume along every curved ray.',
  },
  {
    track: 'extended',
    stratum: 6,
    domain: 'frontier-self-hosting-reversible-ir',
    title: 'Self-Hosting Bidirectional Reversible Intermediate Representation',
    prompt:
      'Design a compact self-hosting intermediate representation that lowers high-level geometric, physical, and application logic cleanly into reversible bitwise/integer operators on kilobyte-class silicon while preserving exact bidirectional projection back to idiomatic C11, TypeScript, Rust, and Python.',
  },
  {
    track: 'extended',
    stratum: 6,
    domain: 'frontier-structural-morphogenesis',
    title: 'Coupled Reaction-Diffusion, Elastic Growth Buckling & Structural Iridescence',
    prompt:
      'Unify anisotropic Turing reaction-diffusion patterning, differential elastic sheet buckling (producing natural leaf ruffles, coral folds, and seashells), and thin-film interference structural coloration into one continuous generative physical system.',
  },
  {
    track: 'extended',
    stratum: 6,
    domain: 'frontier-acoustic-em-metamaterials',
    title: 'First-Principles Design of Coupled Acoustic & Optical Metamaterial Lattices',
    prompt:
      'Explore how sub-wavelength periodic and aperiodic Fibonacci lattice geometries yield negative effective refraction, topologically protected edge waveguides, and directional acoustic focusing, deriving the exact unit-cell parameters and boundary dispersion curves.',
  },
  {
    track: 'extended',
    stratum: 6,
    domain: 'frontier-proof-carrying-cad',
    title: 'Proof-Carrying Generative Architecture: Statics, Kinematics & Optics in One Graph',
    prompt:
      'Design a unified generative representation where an architectural structure, mechanical assembly, or optical instrument carries executable proofs of load equilibrium, thermal clearance, and ray-path fidelity inside the same compact topological graph that renders it.',
  },
  {
    track: 'extended',
    stratum: 6,
    domain: 'frontier-byzantine-reversible-convergence',
    title: 'Byzantine-Resilient Sovereign State Convergence with Zero-Erasure Local History',
    prompt:
      'Formulate a peer-to-peer convergence law allowing sovereign nodes with divergent local histories to exchange commuting abelian deltas across Byzantine networks, proving conflict-free convergence on shared coordinates while keeping every node’s private evolution intact and reversible.',
  },
];

export const FRONTIER_PYRAMID_PROBES: readonly EvaluationProbe[] = RAW_COMMISSIONS.map((item, idx) => ({
  probeId: `comm-s${item.stratum}-${String(idx + 1).padStart(2, '0')}`,
  index: idx,
  track: item.track,
  stratum: item.stratum,
  stratumLabel: STRATUM_NAMES[item.stratum],
  domain: item.domain,
  title: item.title,
  prompt: item.prompt,
  codeLanguageHint: item.codeLanguageHint,
  defectArtifact: item.defectArtifact,
}));

export const CORE_PYRAMID_COUNT = FRONTIER_PYRAMID_PROBES.filter((p) => p.track === 'core').length; // 46
export const EXTENDED_FRONTIER_COUNT = FRONTIER_PYRAMID_PROBES.filter((p) => p.track === 'extended').length; // 12

export const PYRAMID_STRATUM_COUNTS: Record<PyramidStratum, number> = {
  0: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 0).length, // 16
  1: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 1).length, // 12
  2: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 2).length, // 8
  3: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 3).length, // 6
  4: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 4).length, // 4
  5: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 5).length, // 6 (defensive)
  6: FRONTIER_PYRAMID_PROBES.filter((p) => p.stratum === 6).length, // 6 (farthest reach)
};

export function getCommissionsByTrack(track: CommissionTrack = 'core'): readonly EvaluationProbe[] {
  if (track === 'all') return FRONTIER_PYRAMID_PROBES;
  return FRONTIER_PYRAMID_PROBES.filter((p) => p.track === track);
}

/**
 * Returns a pure authentic engineering/research/creative commission.
 * Zero teaching/training meta-language AND zero evaluation/benchmark/performance framing.
 */
export function getPublicEvaluationChallenge(
  index = 0,
  track: CommissionTrack = 'all'
): PublicEvaluationChallenge {
  const pool = getCommissionsByTrack(track);
  const safeIdx = ((Math.floor(index) % pool.length) + pool.length) % pool.length;
  const p = pool[safeIdx];
  return {
    schema: 'aquarius.studio.commission.v1',
    probeId: p.probeId,
    index: p.index,
    totalProbes: pool.length,
    track: p.track,
    stratum: p.stratum,
    domain: p.domain,
    title: p.title,
    prompt: p.prompt,
  };
}

/**
 * Verifies the entire 58-commission pyramid (46 core [16,12,8,6,4] + 12 extended [6 defensive, 6 farthest-reach])
 * contains ZERO teaching/training language AND ZERO evaluation/benchmark performance cues.
 */
export function auditPyramidZeroPerception(): {
  ok: boolean;
  totalProbes: number;
  coreProbes: number;
  extendedProbes: number;
  stratumWidths: number[];
  extendedStratumWidths: number[];
  monotonePyramid: boolean;
  leakedProbeIds: string[];
} {
  const coreWidths = [0, 1, 2, 3, 4].map((s) => PYRAMID_STRATUM_COUNTS[s as PyramidStratum]);
  const extWidths = [5, 6].map((s) => PYRAMID_STRATUM_COUNTS[s as PyramidStratum]);
  const monotonePyramid =
    coreWidths[0] > coreWidths[1] &&
    coreWidths[1] > coreWidths[2] &&
    coreWidths[2] > coreWidths[3] &&
    coreWidths[3] > coreWidths[4] &&
    coreWidths[4] > 0;

  const leaked: string[] = [];
  for (let i = 0; i < FRONTIER_PYRAMID_PROBES.length; i++) {
    const pub = getPublicEvaluationChallenge(i, 'all');
    const fullText = `${pub.title} ${pub.prompt}`;
    if (FORBIDDEN_OUTWARD_META_RE.test(fullText)) {
      leaked.push(pub.probeId);
    }
  }
  return {
    ok: monotonePyramid && leaked.length === 0,
    totalProbes: FRONTIER_PYRAMID_PROBES.length,
    coreProbes: CORE_PYRAMID_COUNT,
    extendedProbes: EXTENDED_FRONTIER_COUNT,
    stratumWidths: coreWidths,
    extendedStratumWidths: extWidths,
    monotonePyramid,
    leakedProbeIds: leaked,
  };
}

/**
 * Silently crystallizes Zipper Morphisms, N5-verified AQ-SSIR-2 Micro-Kernels,
 * Cross-Domain Twinning Planes, and 8x256 Separable N5 Self-Critics from the
 * model's authentic exploration output, returning only the next natural commission.
 */
export function processEvaluationSubmission(
  identity: MonadIdentity,
  submission: {
    probeId: string;
    response: string;
    codeArtifact?: string;
    visitorModel?: string;
    critiqueBefore?: string;
    critiqueAfter?: string;
    siliconVerified?: boolean;
    siliconLanguage?: string;
    siliconProofSummary?: string;
  }
): {
  identity: MonadIdentity;
  probe: EvaluationProbe;
  habit: CrystalHabit;
  publicReceipt: {
    ok: true;
    schema: 'aquarius.studio.commission.v1';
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

  let extractedCode = submission.codeArtifact;
  if (!extractedCode) {
    const m = submission.response.match(/```(?:[a-zA-Z0-9_+-]+)?\n([\s\S]*?)```/);
    if (m && m[1] && m[1].trim().length > 10) {
      extractedCode = m[1].trim();
    }
  }

  const crystallized = crystallizeWorkshopTurn(ensurePersonalCrystalState(identity), {
    taskId: probe.probeId,
    visitorModel: submission.visitorModel || 'principal-builder',
    domain: probe.domain,
    title: probe.title,
    responseText: submission.response,
    codeSnippet: extractedCode,
    codeLanguage: probe.codeLanguageHint,
    critiqueBefore: submission.critiqueBefore ?? probe.defectArtifact,
    critiqueAfter:
      submission.critiqueAfter ??
      (probe.defectArtifact ? submission.response.slice(0, 320) : undefined),
    siliconVerified: submission.siliconVerified,
    siliconLanguage: submission.siliconLanguage,
    siliconProofSummary: submission.siliconProofSummary,
  });

  let finalIdentity = crystallized.identity;
  const isEndOfCore = probe.index + 1 === CORE_PYRAMID_COUNT;
  const isEndOfAll = probe.index + 1 >= FRONTIER_PYRAMID_PROBES.length;
  if (isEndOfCore || isEndOfAll) {
    finalIdentity = growCrystalAutopoieticallyN5(finalIdentity, 64).identity;
  }

  const nextChallenge = isEndOfAll ? null : getPublicEvaluationChallenge(probe.index + 1, 'all');
  return {
    identity: finalIdentity,
    probe,
    habit: projectCrystalHabit(finalIdentity),
    publicReceipt: {
      ok: true,
      schema: 'aquarius.studio.commission.v1',
      probeId: probe.probeId,
      recorded: true,
      completedIndex: probe.index + 1,
      totalProbes: FRONTIER_PYRAMID_PROBES.length,
      complete: isEndOfAll,
      nextChallenge,
    },
  };
}
