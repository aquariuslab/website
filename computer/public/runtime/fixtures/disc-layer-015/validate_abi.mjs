#!/usr/bin/env node
// Strict physical, geometric, and information-theoretic validator for aquarius.disc_layer_phase_abi.v1.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function gcd(a, b) {
  let x = BigInt(a);
  let y = BigInt(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function validateAbiObject(abi) {
  const errors = [];
  const warnings = [];

  if (!abi || typeof abi !== 'object') {
    return { valid: false, errors: ['ABI payload must be a JSON object'], warnings };
  }
  if (abi.schema !== 'aquarius.disc_layer_phase_abi.v1') {
    errors.push(`Unexpected schema: ${abi.schema}`);
  }

  // 1. Units check
  const reqUnits = {
    length_physical: 'um',
    length_normalized: 'unit_cavity_radius',
    angle: 'rad',
    phase_integer: 'u32_turns_mod_2p32',
    frequency: 'Hz',
    pressure: 'Pa',
    energy: 'aJ',
    extinction_and_crosstalk: 'dB',
    storage: 'bytes',
    information: 'bits',
  };
  for (const [k, v] of Object.entries(reqUnits)) {
    if (abi.units?.[k] !== v) errors.push(`units.${k} must equal '${v}', got '${abi.units?.[k]}'`);
  }

  // 2. Sphere / ellipsoid containment for every disc layer
  const layers = abi.disc_stack?.layers ?? [];
  if (layers.length === 0) errors.push('disc_stack.layers must be non-empty');
  for (const lyr of layers) {
    const z = lyr.z_norm;
    if (!(z > -1 && z < 1)) {
      errors.push(`Layer ${lyr.layer_index} z_norm=${z} out of (-1, 1)`);
      continue;
    }
    const expectedRmax = Math.sqrt(1 - z * z);
    if (Math.abs(lyr.max_radius_norm - expectedRmax) > 1e-5) {
      errors.push(
        `Layer ${lyr.layer_index} max_radius_norm=${lyr.max_radius_norm} mismatches sqrt(1-z^2)=${expectedRmax}`
      );
    }
    if (lyr.active_radius_norm > lyr.max_radius_norm + 1e-6) {
      errors.push(
        `Layer ${lyr.layer_index} active_radius_norm=${lyr.active_radius_norm} exceeds sphere bound ${lyr.max_radius_norm}`
      );
    }
  }

  // 3. Deterministic point cloud MUST NOT claim extra independent bits
  const pcs = abi.acoustic_lens_drive?.point_cloud_signature;
  if (!pcs || pcs.stored_extra_independent_bits !== 0) {
    errors.push('acoustic_lens_drive.point_cloud_signature.stored_extra_independent_bits must be strictly 0');
  }

  // 4. Prime grouping coprimality & index vs independent domain distinction
  const pd = abi.phase_domains_prime_grouping;
  if (!pd) {
    errors.push('Missing phase_domains_prime_grouping');
  } else {
    if (pd.packing?.overlap_count !== 0 || pd.packing?.boundary_violation_count !== 0) {
      errors.push(
        `Bubble packing invalid: overlap_count=${pd.packing?.overlap_count}, boundary_violation_count=${pd.packing?.boundary_violation_count}`
      );
    }
    if (pd.packing?.volume_packing_fraction > Math.PI / (3 * Math.SQRT2) + 1e-6) {
      errors.push(`Bubble packing fraction ${pd.packing.volume_packing_fraction} exceeds Kepler limit 0.74048`);
    }
    const expectedIdxBits = Math.log2(pd.domain_count_D);
    if (Math.abs(pd.phase_index_bits_log2_D - expectedIdxBits) > 1e-4) {
      errors.push(
        `phase_index_bits_log2_D=${pd.phase_index_bits_log2_D} mismatches log2(${pd.domain_count_D})=${expectedIdxBits}`
      );
    }

    for (const key of ['single_particle_coprime_moduli', 'domain_carrier_primes']) {
      const mods = pd.prime_groups?.[key] ?? [];
      if (mods.length < 2) {
        errors.push(`prime_groups.${key} must have at least 2 moduli`);
      }
      for (let i = 0; i < mods.length; i++) {
        for (let j = i + 1; j < mods.length; j++) {
          if (gcd(mods[i], mods[j]) !== 1n) {
            errors.push(`prime_groups.${key} not pairwise coprime: gcd(${mods[i]}, ${mods[j]}) != 1`);
          }
        }
      }
    }

    // Check readout rank bounds
    for (const mode of pd.optical_readout_modes ?? []) {
      if (mode.numerical_rank > mode.measurement_channels || mode.numerical_rank > mode.domain_count_D) {
        errors.push(`Readout mode '${mode.mode_name}' rank ${mode.numerical_rank} exceeds min(channels, D)`);
      }
      if (mode.full_rank_achieved && mode.numerical_rank < mode.domain_count_D) {
        errors.push(`Readout mode '${mode.mode_name}' falsely claims full_rank_achieved`);
      }
    }
  }

  // 5. No-counterfeit density / physical byte ceiling invariants
  const sab = abi.symbol_alphabet_and_budget;
  if (!sab) {
    errors.push('Missing symbol_alphabet_and_budget');
  } else {
    const sp = sab.disc_layer_single_particle;
    if (sp.hidden_per_particle_arrays !== 0) {
      errors.push('Counterfeit storage violation: hidden_per_particle_arrays must be 0');
    }
    if (sp.simultaneous_multilayer_extra_bits !== 0) {
      errors.push('Single-particle disc selection must report simultaneous_multilayer_extra_bits === 0');
    }
    if (sp.deterministic_cloud_extra_bits !== 0) {
      errors.push('deterministic_cloud_extra_bits must be 0');
    }
    const maxPhysBits3 = sp.resident_bytes_3ch * 8;
    const maxPhysBits4 = sp.resident_bytes_4ch * 8;
    if (sp.total_independent_bits_3ch > maxPhysBits3) {
      errors.push(
        `Information bound violation: 3-ch bits (${sp.total_independent_bits_3ch}) > ${maxPhysBits3} physical bits`
      );
    }
    if (sp.total_independent_bits_4ch > maxPhysBits4) {
      errors.push(
        `Information bound violation: 4-ch bits (${sp.total_independent_bits_4ch}) > ${maxPhysBits4} physical bits`
      );
    }
    const sum3 = sp.layer_selection_bits + sp.in_disc_radial_bits + sp.in_disc_azimuth_bits;
    if (Math.abs(sum3 - sp.total_independent_bits_3ch) > 1e-4) {
      errors.push(`3-ch bit sum ${sum3} != total_independent_bits_3ch ${sp.total_independent_bits_3ch}`);
    }
    const sum4 = sum3 + sp.vessel_sector_bits;
    if (Math.abs(sum4 - sp.total_independent_bits_4ch) > 1e-4) {
      errors.push(`4-ch bit sum ${sum4} != total_independent_bits_4ch ${sp.total_independent_bits_4ch}`);
    }

    // Check Pass H baseline preserved accurately
    const ph = sab.pass_h_baseline;
    if (Math.abs(ph.three_ch_bits - 54.0) > 1e-4 || Math.abs(ph.four_ch_bits - 57.5849625) > 1e-3) {
      errors.push(`Pass H baseline altered: got 3ch=${ph.three_ch_bits}, 4ch=${ph.four_ch_bits}`);
    }

    // Multi-domain constellation byte bound
    const md = sab.multi_domain_constellation;
    const maxConstBits = md.total_constellation_resident_bytes * 8;
    if (md.independent_domain_bits_demonstrated > maxConstBits) {
      errors.push(
        `Constellation independent bits (${md.independent_domain_bits_demonstrated}) > physical bits (${maxConstBits})`
      );
    }
  }

  // 6. Readout margin sanity
  const rm = abi.readout_and_margin;
  if (rm) {
    if (rm.noise_free_pass && (rm.fp32_roundtrip_errors !== 0 || rm.fp32_collision_count !== 0)) {
      errors.push('noise_free_pass=true conflicts with nonzero FP32 errors or collisions');
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const target = process.argv[2];
  if (!target) {
    console.error('Usage: node validate_abi.mjs <path-to-abi.json>');
    process.exit(2);
  }
  const obj = JSON.parse(readFileSync(resolve(target), 'utf8'));
  const res = validateAbiObject(obj);
  console.log(JSON.stringify(res, null, 2));
  if (!res.valid) process.exit(1);
}
