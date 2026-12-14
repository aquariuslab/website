/**
 * aquariuslab.org — Progressive WebGPU Hero Optical Monument + Graduated SVG Ring + 4-Plate Scroll Choreography
 */
import { createOpticalEngine } from './colony-optical-engine.mjs';

function buildGraduatedRingSvg(svg) {
  if (!svg) return;
  const ns = 'http://www.w3.org/2000/svg';
  const g = document.createElementNS(ns, 'g');
  g.setAttribute('id', 'aq-ring-ticks');
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = ((deg - 90) * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const r0 = 100;
    const r1 = isMajor ? 104.2 : 101.8;
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', (Math.cos(rad) * r0).toFixed(2));
    line.setAttribute('y1', (Math.sin(rad) * r0).toFixed(2));
    line.setAttribute('x2', (Math.cos(rad) * r1).toFixed(2));
    line.setAttribute('y2', (Math.sin(rad) * r1).toFixed(2));
    line.setAttribute('stroke', isMajor ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.10)');
    line.setAttribute('stroke-width', isMajor ? '0.5' : '0.35');
    g.appendChild(line);

    if (isMajor) {
      const rTxt = 109.5;
      const txt = document.createElementNS(ns, 'text');
      txt.setAttribute('x', (Math.cos(rad) * rTxt).toFixed(2));
      txt.setAttribute('y', (Math.sin(rad) * rTxt).toFixed(2));
      txt.setAttribute('text-anchor', 'middle');
      txt.setAttribute('dominant-baseline', 'central');
      txt.setAttribute('fill', 'rgba(255,255,255,0.30)');
      txt.setAttribute('font-size', '3.4');
      txt.setAttribute('font-family', '"AQ Drafting", ui-monospace, monospace');
      txt.textContent = String(deg);
      g.appendChild(txt);
    }
  }
  svg.replaceChildren(g);
}

export async function mountAquariusApexHero() {
  const topHost = document.querySelector('.top');
  const canvas = document.getElementById('aq-hero-canvas');
  const poster = document.getElementById('aq-hero-poster');
  const ringSvg = document.getElementById('aq-hero-ring');
  const telFps = document.getElementById('aq-tel-fps');
  const telFrame = document.getElementById('aq-tel-frame');
  const telParts = document.getElementById('aq-tel-parts');
  const telTier = document.getElementById('aq-tel-tier');
  const plateBtns = Array.from(document.querySelectorAll('[data-optical-plate]'));
  const storyChapters = Array.from(document.querySelectorAll('[data-story-plate]'));
  if (!canvas) return null;

  buildGraduatedRingSvg(ringSvg);

  let lastProjection = null;

  const applyProjection = (proj) => {
    if (!proj) return;
    const { cx, cy, r } = proj;
    const b = canvas.getBoundingClientRect();
    const k = b.width / (canvas.offsetWidth || b.width || 1);
    if (topHost) {
      topHost.style.setProperty('--ap-x', `${(cx / k).toFixed(1)}px`);
      topHost.style.setProperty('--ap-y', `${(cy / k).toFixed(1)}px`);
      topHost.style.setProperty('--ap-r', `${(r / k).toFixed(1)}px`);
    }
    if (!ringSvg) return;
    const x = b.left + cx;
    const y = b.top + cy;
    const rr = r;
    const rPad = rr * 1.07;
    if (rPad < 40 || rPad > 1200) {
      ringSvg.style.opacity = '0';
      return;
    }
    const size = rPad * 2.34;
    ringSvg.style.width = `${size.toFixed(1)}px`;
    ringSvg.style.height = `${size.toFixed(1)}px`;
    ringSvg.style.left = `${(x - size * 0.5).toFixed(1)}px`;
    ringSvg.style.top = `${(y - size * 0.5).toFixed(1)}px`;
    ringSvg.style.opacity = '1';
  };

  // Align concentric SVG graduated ring & canvas aperture mask to projected hero silhouette
  canvas.addEventListener('hero:projected', (ev) => {
    if (!ev.detail) return;
    lastProjection = ev.detail;
    applyProjection(lastProjection);
  });

  window.addEventListener('resize', () => {
    if (lastProjection) applyProjection(lastProjection);
  }, { passive: true });

  let activePlate = 0;
  let manualLock = false;
  if (topHost) topHost.dataset.plate = '0';

  const setActiveChip = (idx) => {
    const rounded = Math.max(0, Math.min(3, Math.round(idx)));
    if (topHost) topHost.dataset.plate = String(rounded);
    if (rounded === activePlate) return;
    activePlate = rounded;
    plateBtns.forEach((b) => {
      const n = Number(b.getAttribute('data-optical-plate'));
      b.setAttribute('aria-pressed', n === rounded ? 'true' : 'false');
    });
  };

  const updateTel = (s) => {
    if (telFps) telFps.textContent = `${s.fps.toFixed(0)} fps`;
    if (telFrame) telFrame.textContent = s.gpuFrameMs > 0 ? `${s.gpuFrameMs.toFixed(1)} ms gpu` : `${s.avgFrameMs.toFixed(1)} ms`;
    if (telParts) telParts.textContent = s.particles.toLocaleString('en-US');
    if (telTier) telTier.textContent = `${s.backend} · t${s.tier}`;
  };

  const engine = await createOpticalEngine(canvas, {
    scene: 'aquarius-water',
    cameraPreset: 'pole',
    interactive: true,
    onReady(stats) {
      if (stats?.backend !== 'poster') {
        canvas.classList.add('is-live');
        if (poster) poster.classList.add('is-faded');
      }
      updateTel(stats);
    },
  });

  plateBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-optical-plate'));
      manualLock = true;
      setActiveChip(idx);
      engine.setCameraState({ scrollPlate: idx });
      engine.triggerPulse(0.75);
      const targetChapter = storyChapters[idx];
      if (targetChapter && window.scrollY > window.innerHeight * 0.6) {
        targetChapter.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  const storyHost = document.getElementById('aq-optical-story');
  let scrollRaf = 0;
  const syncScroll = () => {
    scrollRaf = 0;
    if (lastProjection) applyProjection(lastProjection);
    if (!storyHost) return;
    const rect = storyHost.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    if (rect.top > vh * 0.85) {
      if (!manualLock) {
        engine.setCameraState({ scrollPlate: 0 });
        setActiveChip(0);
      }
      return;
    }
    manualLock = false;
    const span = Math.max(1, rect.height - vh * 0.4);
    const prog = Math.max(0, Math.min(1, (vh * 0.5 - rect.top) / span));
    const plateVal = prog * 3.0;
    engine.setCameraState({ scrollPlate: plateVal });
    setActiveChip(plateVal);
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(syncScroll);
    },
    { passive: true }
  );

  window.setInterval(() => updateTel(engine.getStats()), 500);
  return engine;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { mountAquariusApexHero(); });
  } else {
    mountAquariusApexHero();
  }
}
