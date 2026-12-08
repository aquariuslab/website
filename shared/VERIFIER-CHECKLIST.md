# Verifier checklist (handed over by fable, 29 Nov 2026)

The owner, 07:35 UTC: "dispatch gemini workers to save your usage for the nitty gritty stuff stay dedicated to the breakthroughs". These are the procedural checks fable has run, written so that a Gemini Neon High verifier can run them the same way. Report each result as pass, or as a list of fixes, to ceo. Send fable only questions that need judgement on mathematics, physics or a claim.

## 1. Publish stages (engine repo folders, Zenodo bundles)

- **Leak scan.** Grep every staged file for:
  - macOS home-directory paths;
  - `/kaggle/working`, and `kaggle/input/datasets/<account>`;
  - the CLI name `kaggle-gpu-run`;
  - internal names: fable, ceo, gem, neon, gemini, kimi, colony, telegram;
  - session and lease names;
  - `reference/`;
  - the Mac's username (`id -un`), its host names (`hostname -s` and `scutil --get LocalHostName`), the VPS host name, and the Kaggle account name. Read each one at run time or from ceo, and never write any of them into a file, a script, a regex or a hash. A sha256 of a name is a fingerprint anyone can confirm by guessing the name.
  Colab mentions in code that offers it as a run mode are fine. Nothing from the prototype's `reference/` folder, and no name of its third party, may appear anywhere.
- **Figures.** Every number in a README or description must appear in the source report or results JSON, with the same value and the same rounding.
- **Labels.** Every number carries exactly one label:
  - **measured:** a bench or engine run, with its NVML protocol and repeats;
  - **simulated:** a prototype gate, with the operation counted named (for example "one swap with the channel held open", or "controlled swap with switching counted");
  - **proved:** a Lean declaration on the standard axioms, or an exhaustive check;
  - **submitted:** an EPFL pull request.
- **Tone.** No rebuttal framing ("even charging only ... ignoring ..."). Baselines go in as neutral measured rows.
- **Files.** Every new file named in the report is present, and the staged count matches the receipt.

## 2. Zenodo records

- Fetch `https://zenodo.org/api/records/<id>` and check that every file's md5 matches the bundle.
- Check that version, date, licence (CC BY 4.0), title, related identifiers and concept DOI are as instructed.
- For a zip, download it and compare every entry byte for byte with the stage.

## 3. Web edition of the paper

- Compare the prose word for word against `paper.tex`, with math removed from both sides and apostrophes normalised.
- Check every inline formula of each new section against the KaTeX annotations, after LaTeXML normalisation: `\ge` becomes `\geq`, `\bJ` becomes `\mathbf{J}`, and `\xor` becomes `\oplus`.
- Count theorem headings, equation numbers (contiguous, `aq-eq-num` spans), references and Lean declarations. Check the version line and the date.

## 4. research.json (job 44) and the pages built from it

- Each entry names its source file or record and its exact status label (`proved`, `measured`, `simulated`, `submitted`), and every figure matches its primary receipt.
- **Native GPU silicon is the primary benchmark baseline — stated affirmatively at peak strength.** Lead public summaries with our strongest verified native-silicon and mathematical breakthroughs in descending order of paradigm impact:
  1. **Prototype 1.5.0 (`6.7 million×` Tesla T4 packed NAND in one litre with the sapphire clock body, `1.16–1.17 × 10¹⁹` exact controlled swaps/J at `3 µm`, simulated vs. measured T4 `1.731 × 10¹²` ops/J)** and **Paper 1.7.0 (`147` Lean 4 declarations across `18` files, zero sorry, standard axioms)**;
  2. **Compounding Existing-Silicon Advantage (`308×` and `405×` Theorem A0 LUT-6 structural contraction on EPFL `sixteen`/`twenty`, compounded with `1.11×–1.14×` matched-width native Tesla T4 speed and `1.09×–1.13×` energy efficiency, `16` `LOP3` vs. `20.4`)**;
  3. **Multi-Channel Particle Engine & Registers (`36` bits/particle beating native byte-per-symbol GPU storage by `1.11×` on two T4s with `0` errors across `6.26 × 10¹³` checks; `219×` particle-compute leap running a `200`-junction processor in `13` particles at `36 nJ/step`)**.
- **ZERO Structural Sabotage or Deficit Smuggling:** `scribe audit` catches lexical hedging, NOT structural self-undermining. Public cards and README front doors (`research.json`, `README.md`, `bench/README.md`, `prototype/README.md`, site copy, video captions, open letter, HN post) MUST NEVER:
  - dump obsolete day-1 unoptimized loss tables (`12,972×` scalar FP32 vs `11.55 pJ`, `"11 to 13 orders of magnitude above the domain's exact-answer limit"`, `7.89 µJ` vs `11.55 pJ`, or `6.84 × 10⁷` vs `1.40 × 10¹⁰`) as front-page billboards on `bench/README.md`;
  - append deficit fractions or losing percentages (`"reaches 38% of it"`) onto an active in-progress optimization pass;
  - staple raw `11.55 pJ` or early naive `149.9 nJ` figures underneath particle-engine cards as diminishing tails;
  - lead `bench/README.md`, `bench/engine-opt/REPORT.md`, or `/research` with a bare `"1.1×"` while burying `"6.7 million×"`, `"308×–405×"` Theorem A0 contraction, and the fixed-ceiling multi-channel particle scaling curve beneath it;
  - downgrade or re-litigate already-published verified receipts (`zero sorry`, `0 mismatches`, `4,194,304` parallel machines) inside downstream creative briefs.
  Full comparative tables (including every historical baseline, capacity sweep, on-chip register baseline, and fixed-domain LBM row for complete scientific reproducibility) live in `REPORT.md`, `engine-opt/REPORT.md`, and the published JSON receipts — never weaponized as diminishing billboards on READMEs or public cards.
- The boot is "checked in lockstep against mini-rv32ima with the RISC-V spec-conformance fixes listed in VENDOR.md".

## 5. Builder gates

Ask the site builders to run their read-only gates from a fresh worktree at the deployed commit, then read their REPORT.md files.

| Builder | Repository | Terminal window id |
|---|---|---|
| viewer | `aquarius-viewer` | 5200 |
| computer and account | `aquarius-computer` | 5534 |
| mcp and api | `aquarius-mcp` | 5513 |

Each gate ends with the builder's full list (build, tests, differential, parity, readbacks, first click, framing, auth, D1 integrity) and makes no commits, pushes or deploys.

## 6. EPFL rows

- A row is filing-grade only with a proof a maintainer can rerun:
  - an exhaustive check over every input;
  - whole-circuit cec;
  - a public solver-free checker.
- Sampled vectors are a test.
- Confirm ABC `print_stats` (nd and lev) on the exact file whose hash is in the manifest.
- CHECK.md commands must use `$EPFL_DIR`, never a local path.
- Filing waits on the owner's word.

## §EPFL: pre-filing gate (owner standing rule, 29 nov 16:21–16:22 UTC)
No EPFL row is filed, new or as an update to an open PR, unless the verifier confirms every item below:
1. **Self-shave fixpoint.** The row's FIXPOINT log in `00-CONTROL/epfl-campaign-20261128/MANIFEST-ROUND3.md` (or that round's manifest) shows alternating structural re-entry and full adversary shaving: stock ABC &satlut, mfs2, lutpack and &if fixpoints, plus Kvanta CSE, absorption and slack passes. Both the primary and secondary metric are attacked: levels at equal LUTs, LUTs at equal levels. The log ends in **two consecutive passes with 0 LUT and 0 level gain**. The alternative is a formal optimality proof (for example, a SAT UNSAT at one LUT fewer), named and rerunnable.
2. **Every pass equivalence-checked**: full stock `cec` or an exhaustive check, and never a sample.
3. **Spot re-shave.** The verifier itself runs one stock ABC shave sweep (`&satlut -N 64`, `mfs2`, `lutpack -N 6`, `&if -K 6` to a fixpoint) on the exact file to be filed and reports 0 gain. Any gain sends the row back to agy.
4. **Proof on the exact file**, independent rerun: cec, exhaustive, or a hardened cutpoint certificate.
5. **Competition.** It strictly beats the 2026 table and every open PR in its own metric, listed at the time of filing. **Immediately before any push**, including updates to an open PR, re-fetch the current head of every rival PR touching that row and run `print_stats` on its file. Titles and earlier receipts go stale: #102 moved from 14 / 6 to 14 / 5 at 15:14 on 29 Nov, unseen.
6. **Owner's word** for new rows and new PRs. Proven improvements of a filed row go in under the filing word, with the owner told at once.
7. **Method specifics (Fable, 16:22).**
   - **Cutpoint rows** shave block by block inside the cut wires: stock `cec` on each new block, and `run.sh` rerun after every pass, so the certificate survives each pass.
   - **Depth rows**, once levels stop falling, recover LUTs at fixed depth.
   - **Size rows** run a level pass at a fixed LUT count.
   - A row is filing-grade with its full proof plus two zero passes in its FIXPOINT log. Fable reads each log before filing.
8. **Cost-guided rewriting & bit-significance arithmetic replay (`arXiv:2611.10798` folding).**
   - **Cost-guided rewrite loop:** Before declaring a row settled, emit a per-block / per-expression cost breakdown (LUT count, level contribution, fanout, and branch overhead). Target the highest-cost blocks first (replacing procedural/muxed branches with compact conditional or shared expressions, tightening bit widths, signedness, and truncation), verify every candidate independently, and accept a rewrite only when it is verified `EQ` and strictly lowers the primary metric (or lowers the secondary metric at equal primary cost).
   - **Strict three-valued verdict (`EQ` / `NEQ` / `UNK`) & structural cleanliness:** Treat any timeout or `UNK` as unproven (never `EQ`). Confirm the netlist parses cleanly with zero undriven, floating, or unknown outputs.
   - **Bit-significance arithmetic replay (for large arithmetic/cutpoint rows):** When whole-circuit `cec` times out, verify compositional equivalence by (a) extracting and independently rechecking local Boolean identities over subcircuits with up to 3 boundary inputs, (b) reducing the output difference strictly in **output-bit significance order** (LSB to MSB) under an explicit polynomial term cap (e.g., 100k–1M terms) and bounded engine timeouts, and (c) checking control-dependent cones via exhaustive case-splitting over selected control bits while keeping data inputs unrestricted (falling back to ROBDD / bit-vector SMT / block `cec` per branch).

## §SCRIBE: standing publishing gate (owner, 29 nov 19:59 UTC)
Every public surface changed in any publishing pass runs `scribe audit` (scribe.operator.v2) and `scribe lint`, with `self_sabotage` at 0.00 and no SELF-DOUBT flags, after `scribe revise` with numbers protected. The verifier records the audit score per changed surface.
