import { describe, expect, it } from 'vitest';
import { AQ8R_NETLIST, Aq8rJunctionMachine } from '../src/client/vendor/computer/netlist';
import { MONITOR_ROM_WORDS } from '../src/client/vendor/computer/monitorRom';
import { RAM_TOTAL_JUNCTIONS, ROM_TOTAL_JUNCTIONS } from '../src/client/vendor/computer/junctionMemory';

describe('Vendored AQ-8R junction computer', () => {
  it('comprises exactly 180,737 Theorem A10 and A13 junctions', () => {
    const total = AQ8R_NETLIST.junctionCount + ROM_TOTAL_JUNCTIONS + RAM_TOTAL_JUNCTIONS;
    expect(AQ8R_NETLIST.junctionCount).toBe(2391);
    expect(ROM_TOTAL_JUNCTIONS).toBe(163776);
    expect(RAM_TOTAL_JUNCTIONS).toBe(14570);
    expect(total).toBe(180737);
  });

  it('boots the monitor shell and answers fib 10 with the first 10 Fibonacci numbers', () => {
    const machine = new Aq8rJunctionMachine(MONITOR_ROM_WORDS, AQ8R_NETLIST);
    let output = '';
    machine.bus.onTxByte = (b) => {
      output += String.fromCharCode(b);
    };

    // Boot prompt
    for (let i = 0; i < 1000; i++) {
      machine.stepCycle();
    }
    expect(output).toContain('aquarius aq-8r');
    expect(output).toContain('> ');

    // Send `fib 10\n`
    output = '';
    const cmd = 'fib 10\n';
    for (let i = 0; i < cmd.length; i++) {
      machine.bus.rxQueue.push(cmd.charCodeAt(i));
    }

    for (let i = 0; i < 8000; i++) {
      machine.stepCycle();
      if (output.includes('0 1 1 2 3 5 8 13 21 34') && output.endsWith('> ')) break;
    }

    expect(output).toContain('0 1 1 2 3 5 8 13 21 34');
  });
});
