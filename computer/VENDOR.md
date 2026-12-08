# Vendored Aquarius Machine Modules

Source repository: `aquarius-viewer`
Original CPU/netlist vendored commit: `f1a1459f4d7cb6715c2530e531774679aabbf1d2` (`Log deploy #6 (explorable 8-block 3D AQ-8R machine) in REPORT.md`)
Machine commit: `c7eb030` (`AQ-8R memory in junctions: 16xU11 field ROM (163,776), 240B junction RAM (14,570), and live 3D fetch tree`)
GPU kernel & unified netlist commit: `70db2409000c262afe27ec7813d7bae89d5fbb7b` (`Drive Compute view particles directly from live AQ-8R A10 junction states`)
Bit-sliced array reference: `aquarius-engine-opt` (`09045ea28576c44317b83fab87c2741fe535699a`, `src/compile_aq8r.py` / `src/aq8r_bitsliced.cu`, 32-lane Theorem A10 bit-slicing; `jobs/combined_probe/fib_netlist.json`, `jobs/combined_probe/run.py`, `src/compile_fib.py`, `src/fib_bitsliced.cu`, 200-junction Fibonacci 3-input LUT-3 bit-sliced & bit-sliced native kernels)
Scalar native & Fibonacci netlist commit: `aquarius-energy-bench` (`1f83ea7`, originally added in `baf324d`, `fib_netlist.json` & `job/kernels.cu` `fib_native_kernel`)
Vendored at: `2026-11-28`

All 10 vendored files under `src/client/vendor/` match their recorded source commits verbatim with zero local edits. The standalone WebGPU array compute kernel (`src/client/array/webgpuBitSlicedArray.ts`) and CPU bit-sliced twin (`src/client/array/cpuBitSlicedArray.ts`) adapt the vendored `unifiedNetlist.ts` and `aq8rGpuKernel.ts` (SHA-256 `0b85b644362023994173b8fb44c8a4d684b4714cc04c60dfbfbe62caf16e2d09` at `70db2409000c262afe27ec7813d7bae89d5fbb7b`) without Three.js to run multi-machine AQ-8R arrays on the visitor's WebGPU adapter. The `aq bench --native` harness (`src/client/array/fibNativeBench.ts`) compiles the vendored `fib_netlist.json` directly into WGSL and CPU bit-sliced kernels matching `aquarius-engine-opt` (`src/compile_fib.py` SHA-256 `894acb730662967b040d415c0b0090981afb59e7441feb509c9c6dc263306065`, `src/fib_bitsliced.cu` SHA-256 `b972c2c2c95e4978b06b5ee7752f0acb1f26b4a8e55b1b36f5419094d506b180`, `jobs/combined_probe/run.py` SHA-256 `78bb9fdfaab091ea0753565ea72fb88def627eaaa674cc2b101a063125f21828`) alongside the scalar native kernel from `aquarius-energy-bench` (`job/kernels.cu` SHA-256 `353be2d923f59bb6419cf84ac8c961813a39afcb798240e3a97efca36ea4ac0a`).

## Files and SHA-256 Checksums

| Vendored Path | Source Path | Source Commit | SHA-256 |
| --- | --- | --- | --- |
| `src/client/vendor/computer/isa.ts` | `src/computer/isa.ts` | `f1a1459f4d7cb6715c2530e531774679aabbf1d2` | `1079517b5fad0d54898f52aee5b727ff9212088b203d4b0a19c575f98617cf96` |
| `src/client/vendor/computer/assembler.ts` | `src/computer/assembler.ts` | `f1a1459f4d7cb6715c2530e531774679aabbf1d2` | `48d485df50f334faf91aa02389a9d8803045368b4adab1d1dc7539aaac4ac92d` |
| `src/client/vendor/computer/monitorRom.ts` | `src/computer/monitorRom.ts` | `f1a1459f4d7cb6715c2530e531774679aabbf1d2` | `ae9ac3458008541afa473aae00777765683dc5b824d8233e62b4e489ab495381` |
| `src/client/vendor/computer/netlist.ts` | `src/computer/netlist.ts` | `f1a1459f4d7cb6715c2530e531774679aabbf1d2` | `737cff79e586262306e191631e1bddabc30277da0fc17fa4f2e93490d7590fed` |
| `src/client/vendor/computer/junctionMemory.ts` | `src/computer/junctionMemory.ts` | `f1a1459f4d7cb6715c2530e531774679aabbf1d2` | `d6fa7ce54e89e20f1d6ad8c370da3f33646807ab0e90d24dbf5e2c725d28c840` |
| `src/client/vendor/computer/aq8r.worker.ts` | `src/computer/aq8r.worker.ts` | `f1a1459f4d7cb6715c2530e531774679aabbf1d2` | `5fe663b9cefe472f4c847147afd95300ba526153cb0cf52ea1273859b67dcf0b` |
| `src/client/vendor/computer/aq8rBridge.ts` | `src/computer/aq8rBridge.ts` | `f1a1459f4d7cb6715c2530e531774679aabbf1d2` | `109246cd052c43a7c7cdc712ba9d3db7825bff3d2d1b712b5e9a1fbb8bdc794f` |
| `src/client/vendor/computer/unifiedNetlist.ts` | `src/computer/unifiedNetlist.ts` | `70db2409000c262afe27ec7813d7bae89d5fbb7b` | `08dd4947dff017387dcbd2dc0f47c67aae441a5fb58580f82c7e91fc59b13f71` |
| `src/client/vendor/computer/fib_netlist.json` | `jobs/combined_probe/fib_netlist.json` (`aquarius-engine-opt`) / `fib_netlist.json` (`aquarius-energy-bench`) | `09045ea28576c44317b83fab87c2741fe535699a` / `1f83ea7` (`baf324d`) | `9f94e714a6c001302ba26f7a6c01664fbd2a3156e28db11b4399ca24f69c1baf` |
| `src/client/vendor/math/junction.ts` | `src/math/junction.ts` | `f1a1459f4d7cb6715c2530e531774679aabbf1d2` | `120b7b15b80c631f88eb77ed324b3a127f6f49ee4119739649c0cce232643d0e` |
