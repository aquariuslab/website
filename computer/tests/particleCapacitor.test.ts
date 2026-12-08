import { describe, expect, it } from 'vitest';
import {
  PARTICLE_CAPACITOR_WGSL,
  PASS_D_PARTICLES_PER_ENGINE,
  PASS_G_BITS_PER_PARTICLE,
  PASS_H_BITS_PER_PARTICLE,
  WebGpuParticleCapacitor,
} from '../src/client/array/webgpuParticleCapacitor';
import { AqArrayManager } from '../src/client/array/aqArrayManager';
import { AqSerialBridge } from '../src/client/array/aqSerialBridge';

function b64(text: string): string {
  return Buffer.from(text, 'utf8').toString('base64');
}

describe('Dynamic Headless WebGPU Particle-Engine Capacitor', () => {
  it('scales particles in direct proportion to engines and verifies Pass G (52.00 b/p) and Pass H (57.585 b/p) with 0 errors', () => {
    const cap = new WebGpuParticleCapacitor();
    const gPulse = cap.runHeadlessPulse({ engines: 32, densityMode: 'pass-g' });
    expect(gPulse.passed).toBe(true);
    expect(gPulse.mismatches).toBe(0);
    expect(gPulse.particles).toBe(32 * PASS_D_PARTICLES_PER_ENGINE);
    expect(gPulse.bitsPerParticle).toBe(PASS_G_BITS_PER_PARTICLE);

    const hPulse = cap.runHeadlessPulse({ engines: 64, densityMode: 'pass-h' });
    expect(hPulse.passed).toBe(true);
    expect(hPulse.mismatches).toBe(0);
    expect(hPulse.particles).toBe(64 * PASS_D_PARTICLES_PER_ENGINE);
    expect(hPulse.bitsPerParticle).toBeCloseTo(PASS_H_BITS_PER_PARTICLE, 5);
    expect(PARTICLE_CAPACITOR_WGSL).toContain('@compute');
  });

  it('handles aq capacitor and aq info over the /dev/ttyS1 serial bridge with live telemetry', async () => {
    const mgr = new AqArrayManager();
    await mgr.initializeAndSize({ forceCpu: true, maxCapOverride: 128 });

    let captured = '';
    const bridge = new AqSerialBridge(
      {
        sendBytes(bytes) {
          captured += Buffer.from(bytes).toString('utf8');
        },
      },
      mgr
    );

    const sendReq = async (id: string, cmd: string, args: string[] = []) => {
      captured = '';
      const lines = [
        `__AQ_BEGIN__ ${id}`,
        `CMD ${b64(cmd)}`,
        ...args.map((a) => `ARG ${b64(a)}`),
        `__AQ_COMMIT__ ${id}`,
      ];
      for (const line of lines) {
        for (const ch of `${line}\n`) bridge.onGuestByte(ch.charCodeAt(0));
      }
      const deadline = Date.now() + 10_000;
      while (!captured.includes(`__AQ_END__ ${id} `) && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 10));
      }
      return captured;
    };

    const infoOut = await sendReq('t1', 'info');
    expect(infoOut).toContain('capacitor:');
    expect(infoOut).toContain('headless particle engines');
    expect(infoOut).toContain('__AQ_END__ t1 0');

    const capOut = await sendReq('t2', 'capacitor', ['--pass-h', '--engines', '64']);
    expect(capOut).toContain('57.585 b/p');
    expect(capOut).toContain('mismatches:   0');
    expect(capOut).toContain('__AQ_END__ t2 0');

    bridge.dispose();
    mgr.dispose();
  });
});
