"""Record only production Workers that serve the version tagged by this run."""

from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import subprocess
import time
from urllib.parse import parse_qs, urlsplit
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, Request, build_opener

COMMIT = os.environ["GITHUB_SHA"]
RUN_ID = os.environ["GITHUB_RUN_ID"]
TAG = f"git-{COMMIT}"
WORLDS = ("fluid", "water", "beach", "brot")
SITES = {
    **{name.upper(): (f"{name}.aquariuslab.org", f"aquariuslab-{name}", "/") for name in WORLDS},
    "APEX": ("aquariuslab.org", "aquariuslab-apex", "/"),
    "COMPUTER": ("computer.aquariuslab.org", "aquarius-computer", "/"),
    "ACCOUNT": ("account.aquariuslab.org", "aquarius-account", "/signin"),
    "VISUALIZER": ("visualizer.aquariuslab.org", "aquarius-visualizer", "/?vessel=sapphire"),
    "BENCH": ("bench.aquariuslab.org", "aquariuslab-bench", "/"),
    "BOOT": ("boot.aquariuslab.org", "aquarius-boot", "/"),
}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def live_request(host, path):
    separator = "&" if "?" in path else "?"
    request = Request(f"https://{host}{path}{separator}__verify={RUN_ID}",
                      headers={"Cache-Control": "no-cache"})
    try:
        with build_opener(NoRedirect()).open(request, timeout=20) as response:
            return response.status, response.headers.get("Location"), response.read()
    except HTTPError as exc:
        with exc:
            return exc.code, exc.headers.get("Location"), b""


def wrangler(*args):
    return json.loads(subprocess.check_output(
        ["npx", "--yes", os.environ["WRANGLER"], *args, "--json"], timeout=90))


def active_version(worker):
    deployment = wrangler("deployments", "status", "--name", worker)
    versions = deployment["versions"]
    if len(versions) != 1 or versions[0]["percentage"] != 100:
        raise ValueError("production traffic is split across versions")
    return versions[0]["version_id"]


def verified_entry(host, path, body):
    # The deployment moves the apex tree to its worker before this check.
    # Match every byte, including any scripts appended by an edge service.
    if host == "aquariuslab.org":
        root = Path(__file__).resolve().parents[2] / "apex/site"
    else:
        root = Path(os.environ["RUNNER_TEMP"]) / "edition" / host.split(".", 1)[0]
    if body != (root / path.lstrip("/") / "index.html").read_bytes():
        raise ValueError(f"served html differs from the assembled entry at {host}{path}")


def smoke(host, path):
    status, location, body = live_request(host, path)
    if host == "visualizer.aquariuslab.org":
        target = urlsplit(location or "")
        query = parse_qs(target.query)
        query.pop("__verify", None)
        if (status not in (301, 302, 307, 308) or target.scheme != "https"
                or target.netloc != "computer.aquariuslab.org" or target.path != "/"
                or query != {"visualizer": ["1"], "vessel": ["sapphire"]}):
            raise ValueError("unexpected visualizer redirect")
        return
    if status != 200:
        raise ValueError(f"unexpected HTTP status {status}")
    if host == "aquariuslab.org" and b'data-primary="true">computer<' not in body:
        raise ValueError("apex navigation missing")
    if host == "aquariuslab.org" or host.split(".", 1)[0] in WORLDS:
        edition = json.loads((Path(os.environ["RUNNER_TEMP"]) / "edition/edition.json").read_text())
        verified_entry(host, path, body)
        if host == "aquariuslab.org":
            for world in WORLDS:
                entry = f"/{world}/"
                status, _, page = live_request(host, entry)
                if status != 200:
                    raise ValueError(f"entry {entry} returned {status}")
                verified_entry(host, entry, page)
        digest = edition["sha256"]
        program = f"/aquarius-{digest[:20]}.aq"
        if program.encode() not in body:
            raise ValueError("entry points at a different edition")
        code, _, data = live_request(host, program)
        if code != 200 or hashlib.sha256(data).hexdigest() != digest:
            raise ValueError("served program differs from the verified edition")
    if host == "computer.aquariuslab.org":
        if live_request(host, "/visualizer/")[0] != 200:
            raise ValueError("computer visualizer unavailable")
        code, _, service_worker = live_request(host, "/sw.js")
        if code != 200 or b'"/visualizer/"' not in service_worker:
            raise ValueError("computer service worker missing the visualizer")


def main():
    output = Path(os.environ["RUNNER_TEMP"]) / "production-receipts"
    output.mkdir(exist_ok=True)
    failed = False
    for key, (host, worker, path) in SITES.items():
        if os.getenv(f"DEPLOY_{key}") != "success":
            continue
        for attempt in range(3):
            try:
                version = active_version(worker)
                metadata = wrangler("versions", "view", version, "--name", worker)
                if metadata["annotations"].get("workers/tag") != TAG:
                    raise ValueError("active Worker version was not built from this source commit")
                smoke(host, path)
                if active_version(worker) != version:
                    raise ValueError("production version changed during verification")
                receipt = {"site": host, "worker": worker, "version": version, "source_commit": COMMIT,
                           "run_id": int(RUN_ID), "run_attempt": int(os.environ["GITHUB_RUN_ATTEMPT"]),
                           "verified_at": datetime.now(timezone.utc).isoformat()}
                (output / f"{host}.json").write_text(json.dumps(receipt, indent=2) + "\n")
                print(f"{host} verified at {COMMIT[:12]} ({version})", flush=True)
                break
            except (ValueError, AttributeError, KeyError, OSError, subprocess.SubprocessError) as exc:
                if attempt == 2:
                    failed = True
                    print(f"{host} verification failed ({exc})", flush=True)
                else:
                    time.sleep(5)
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(main())
