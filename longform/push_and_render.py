#!/usr/bin/env python3
"""Push longform project to benessere-video-render + dispatch render workflow.
Uses custom.github surrogate credential; token never printed."""
import base64, json, os, sys, time, urllib.error, urllib.request

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

BASE = "https://api.github.com/repos/alif-ahmed-dev/benessere-video-render"
PROJ = os.path.expanduser("~/workspace/benessere-official/youtube-longform/project")

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):
        raise RuntimeError("redirect refused")

def call(method, path, body=None):
    req = urllib.request.Request(BASE + path, method=method,
        data=json.dumps(body).encode() if body is not None else None)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("User-Agent", "muse-custom-github")
    if body is not None:
        req.add_header("Content-Type", "application/json")
    add_surrogate_to_request(req, "custom.github", allowed_hosts=["api.github.com"])
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=120) as r:
            raw = r.read()
            return r.status, (json.loads(raw) if raw else {})
    except urllib.error.HTTPError as e:
        print(method, path, "HTTP", e.code, e.read().decode("utf-8", "replace")[:500])
        raise SystemExit(1)

def collect():
    files = {}
    for root, dirs, names in os.walk(PROJ):
        dirs[:] = [d for d in dirs if d not in ("node_modules", "out", "__pycache__")]
        for n in names:
            p = os.path.join(root, n)
            rel = os.path.relpath(p, PROJ)
            if rel.startswith("public/fonts") or rel == "public/logo.png":
                continue  # copied from repo root public/ at build time
            files["longform/" + rel] = p
    return files

def main():
    files = collect()
    # patched root build.py (branch on --frames longform)
    root_build = open("/tmp/root-build-patched.py").read()
    print(f"pushing {len(files)} longform files + build.py patch")
    _, ref = call("GET", "/git/ref/heads/main")
    head = ref["object"]["sha"]
    _, commit = call("GET", f"/git/commits/{head}")
    base_tree = commit["tree"]["sha"]
    entries = []
    for repo_path, local in sorted(files.items()):
        data = open(local, "rb").read()
        _, blob = call("POST", "/git/blobs",
                       {"content": base64.b64encode(data).decode(), "encoding": "base64"})
        entries.append({"path": repo_path, "mode": "100644", "type": "blob", "sha": blob["sha"]})
        print(" blob", repo_path, len(data))
    _, blob = call("POST", "/git/blobs",
                   {"content": base64.b64encode(root_build.encode()).decode(), "encoding": "base64"})
    entries.append({"path": "build.py", "mode": "100644", "type": "blob", "sha": blob["sha"]})
    _, tree = call("POST", "/git/trees", {"base_tree": base_tree, "tree": entries})
    _, new_commit = call("POST", "/git/commits", {
        "message": "Add landlord long-form tutorial project (Remotion, 1920x1080)",
        "tree": tree["sha"], "parents": [head]})
    call("PATCH", "/git/refs/heads/main", {"sha": new_commit["sha"]})
    print("pushed commit", new_commit["sha"])

    if "--dispatch" in sys.argv:
        status, _ = call("POST", "/actions/workflows/render.yml/dispatches",
                         {"ref": "main", "inputs": {"frames": "longform", "silent": "false"}})
        print("dispatch HTTP", status)
        time.sleep(8)
        _, runs = call("GET", "/actions/runs?per_page=3")
        for r in runs["workflow_runs"]:
            print("run", r["id"], r["status"], r["conclusion"], r["created_at"], r["html_url"])

if __name__ == "__main__":
    main()
