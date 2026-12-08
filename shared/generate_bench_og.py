#!/usr/bin/env python3
"""Generate 1200x630 Open Graph preview image for https://bench.aquariuslab.org/."""
from __future__ import annotations

import json
import os
import signal
import subprocess
import sys
import tempfile
from pathlib import Path
from PIL import Image

SHARED = Path(__file__).resolve().parent
SITE_PATH = SHARED / "site.json"
OUT_PATH = SHARED.parent / "aquariuslab-site/apex/site/og/bench.jpg"

BRAVE_BIN = "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
PLAYWRIGHT_CORE = SHARED.parent / "aquarius-computer/node_modules/playwright-core/index.mjs"
BRAVE_TIMEOUT_SECONDS = int(os.environ.get("OG_BRAVE_TIMEOUT_SECONDS", "90"))


def _kill_process_tree(proc: subprocess.Popen[bytes]) -> None:
    try:
        os.killpg(proc.pid, signal.SIGTERM)
    except ProcessLookupError:
        return
    try:
        proc.wait(timeout=3)
    except subprocess.TimeoutExpired:
        try:
            os.killpg(proc.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            pass


def render_screenshot(html_path: Path, png_path: Path, profile_dir: Path) -> None:
    if PLAYWRIGHT_CORE.is_file():
        js = """
import { pathToFileURL } from 'node:url';
const { chromium } = await import(pathToFileURL(process.env.PW_CORE).href);
const ctx = await chromium.launchPersistentContext(process.env.PROFILE_DIR, {
  executablePath: process.env.BRAVE_BIN,
  headless: true,
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 2,
  args: [
    '--no-sandbox',
    '--use-mock-keychain',
    '--password-store=basic',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-background-networking',
    '--disable-sync',
  ],
  timeout: Math.max(1000, Number(process.env.OG_TIMEOUT_MS) || 90000),
});
try {
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto('file://' + process.env.HTML_PATH, {
    waitUntil: 'load',
    timeout: Math.max(1000, Number(process.env.OG_TIMEOUT_MS) || 90000),
  });
  await page.screenshot({
    path: process.env.PNG_PATH,
    timeout: Math.max(1000, Number(process.env.OG_TIMEOUT_MS) || 90000),
  });
} finally {
  await ctx.close();
}
"""
        env = os.environ.copy()
        env.update(
            {
                "PW_CORE": str(PLAYWRIGHT_CORE),
                "BRAVE_BIN": BRAVE_BIN,
                "PROFILE_DIR": str(profile_dir),
                "HTML_PATH": str(html_path),
                "PNG_PATH": str(png_path),
                "OG_TIMEOUT_MS": str(BRAVE_TIMEOUT_SECONDS * 1000),
            }
        )
        cmd = ["node", "--input-type=module", "-e", js]
    else:
        env = None
        cmd = [
            BRAVE_BIN,
            "--headless=new",
            "--disable-gpu",
            "--hide-scrollbars",
            "--no-first-run",
            "--no-default-browser-check",
            "--use-mock-keychain",
            "--password-store=basic",
            "--disable-extensions",
            "--disable-background-networking",
            "--disable-sync",
            f"--user-data-dir={profile_dir}",
            "--force-device-scale-factor=2",
            "--window-size=1200,630",
            f"--screenshot={png_path}",
            f"file://{html_path}",
        ]
    proc = subprocess.Popen(
        cmd,
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        start_new_session=True,
    )
    try:
        _, stderr = proc.communicate(timeout=BRAVE_TIMEOUT_SECONDS)
    except subprocess.TimeoutExpired:
        _kill_process_tree(proc)
        print(f"ERROR: generate_bench_og.py timed out after {BRAVE_TIMEOUT_SECONDS}s.", file=sys.stderr)
        sys.exit(124)

    if proc.returncode != 0 or not png_path.is_file() or png_path.stat().st_size == 0:
        err_tail = (stderr or b"").decode("utf-8", errors="replace").strip().splitlines()[-5:]
        print("ERROR: headless Brave failed:\n" + "\n".join(err_tail), file=sys.stderr)
        sys.exit(proc.returncode or 1)


def build_html(site: dict) -> str:
    glyph = site["glyphPath"]
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #000000;
    color: #e8e8e8;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }}
  .frame {{
    width: 1200px;
    height: 630px;
    padding: 50px 68px 46px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }}
  .top {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    font: 15px/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    letter-spacing: 0.08em;
    color: #808080;
  }}
  .brand {{
    display: inline-flex;
    align-items: center;
    gap: 10px;
    color: #ffffff;
    letter-spacing: 0.04em;
    font-size: 16px;
  }}
  .brand svg {{ display: block; }}
  .head {{ margin-top: 18px; }}
  h1 {{
    font-size: 46px;
    font-weight: 500;
    letter-spacing: -0.03em;
    line-height: 1.1;
    color: #ffffff;
  }}
  .lede {{
    margin-top: 12px;
    font-size: 19px;
    line-height: 1.45;
    color: #a6a6a6;
    max-width: 1020px;
  }}
  .grid {{
    margin-top: 28px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
  }}
  .card {{
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 6px;
    background: #050505;
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }}
  .k {{
    font: 12.5px/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    letter-spacing: 0.08em;
    color: #808080;
    text-transform: uppercase;
  }}
  .v {{
    font: 28px/1.15 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    color: #ffffff;
    letter-spacing: -0.02em;
  }}
  .sub {{
    font: 13px/1.35 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    color: #a6a6a6;
  }}
  .foot {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 18px;
    font: 14px/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    color: #707070;
    letter-spacing: 0.03em;
  }}
</style>
</head>
<body>
  <div class="frame">
    <div>
      <div class="top">
        <span>AQUARIUSMARK · 5-STAGE VOLUMETRIC BENCHMARK</span>
        <span class="brand">
          aquarius
          <svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true">
            <path d="{glyph}" fill="none" stroke="currentColor" stroke-width="2.6"/>
          </svg>
          lab
        </span>
      </div>
      <div class="head">
        <h1>bench.aquariuslab.org</h1>
        <p class="lede">Metered browser WebGPU and local Python benchmark across Pass G efficiency, Pass H 57.585 b/p EFT capacity, 20-bit reversible swirl depth, and compiled LUT-3 junctions.</p>
      </div>
      <div class="grid">
        <div class="card">
          <div class="k">pass g · peak efficiency</div>
          <div class="v">52.00 b/p</div>
          <div class="sub">1.843 × 10¹⁰ net b/J · 2.29× native u8 DRAM</div>
        </div>
        <div class="card">
          <div class="k">pass h · eft ceiling</div>
          <div class="v">57.585 b/p</div>
          <div class="sub">216.2 quadrillion states · 8.357 × 10¹³ checks</div>
        </div>
        <div class="card">
          <div class="k">encoded depth · m1 metal</div>
          <div class="v">1,000,001</div>
          <div class="sub">reversible Gray steps · 3,145,728 exact cases</div>
        </div>
      </div>
    </div>
    <div class="foot">
      <span>aquarius-mark.py · swirl_capacity.mm · Theorem A18(c) homologation</span>
      <span>measured</span>
    </div>
  </div>
</body>
</html>
"""


def main() -> None:
    site = json.loads(SITE_PATH.read_text(encoding="utf-8"))
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="aq-bench-og-") as tmpdir:
        tmp = Path(tmpdir)
        html_path = tmp / "og.html"
        png_path = tmp / "og.png"
        profile_dir = tmp / "brave-profile"
        profile_dir.mkdir(parents=True, exist_ok=True)
        html_path.write_text(build_html(site), encoding="utf-8")

        render_screenshot(html_path, png_path, profile_dir)

        img = Image.open(png_path).convert("RGB")
        if img.size != (1200, 630):
            img = img.resize((1200, 630), Image.Resampling.LANCZOS)
        img.save(OUT_PATH, format="JPEG", quality=92, optimize=True)

    print(f"wrote {OUT_PATH} ({OUT_PATH.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
