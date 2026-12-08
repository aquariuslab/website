# RV32IMA Linux boot on Aquarius junctions

Linux 6.5.12 boots on 41,667 Aquarius junctions with 16 MB of Theorem A13 memory (671,088,512 RAM junctions in 32 U_22 networks, 671,130,179 total), checked in lockstep against mini-rv32ima with the RISC-V spec-conformance fixes listed in VENDOR.md.

```text
41,667 A10 NAND core + 16 MB A13 RAM (32 x U_22)
   │
   ├─ uart0 ──► live serial console (busybox shell)
   └─ SHA-256 every 10,000,000 insns ──► mini-rv32ima lockstep (halt on mismatch)
```

every combinational gate in the core is a Theorem A10 NAND junction; every state bit is an eight-junction two-phase master-slave latch. every memory read traverses the addressed Theorem A13 multiplexer path.

the serial console streams from the core's UART as the kernel boots to a busybox shell. we hash every register and all 16 MB of RAM with SHA-256 every 10,000,000 retired instructions and halt on any mismatch.

the kernel image is mini-rv32ima buildroot Linux 6.5.12, and the reference emulator is mini-rv32ima (MIT, by CNLohr).
