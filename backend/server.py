"""doppelganger-crew backend: runs the claim checker for the dashboard page.

POST /api/apps/doppelganger-crew/check  {"path": "/abs/repo", "answer": "..."}
"""
import json
import os
import subprocess
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT = int(os.environ.get("PORT", 9100))
APP_NAME = os.environ.get("KIROCREW_APP_NAME", "doppelganger-crew")
APP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLI = os.path.join(APP_DIR, "lib", "cli.mjs")
MAX_BODY = 256 * 1024

try:  # The gateway signs every proxied request with an X-KiroCrew-Proxy HMAC header.
    from kiro_crew.apps.proxy_auth import verify_proxy_request
except Exception:  # Outside Crew there is no gateway secret, so fail closed.
    def verify_proxy_request(header, **_kwargs):
        return os.environ.get("DOPPEL_CREW_DEV_UNSIGNED") == "1"


def run_check(path, answer):
    if not isinstance(path, str) or not os.path.isabs(path):
        return 400, {"error": "path must be an absolute directory path"}
    if not os.path.isdir(path):
        return 400, {"error": "path is not a directory"}
    proc = subprocess.run(
        ["node", CLI], input=json.dumps({"path": path, "answer": str(answer or "")}),
        capture_output=True, text=True, timeout=60,
    )
    try:
        out = json.loads(proc.stdout or "{}")
    except json.JSONDecodeError:
        return 500, {"error": "checker returned invalid output"}
    return (500 if "error" in out else 200), out


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/health":
            self._json(200, {"status": "ok", "app": APP_NAME})
        else:
            self._json(404, {"error": "not found"})

    def do_POST(self):
        if not self.path.rstrip("/").endswith("/check"):
            return self._json(404, {"error": "not found"})
        length = int(self.headers.get("Content-Length") or 0)
        if length > MAX_BODY:
            return self._json(413, {"error": "request too large"})
        body = self.rfile.read(length)
        if not verify_proxy_request(self.headers.get("X-KiroCrew-Proxy", ""), method="POST", target=self.path, body=body):
            return self._json(401, {"error": "unauthorized"})
        try:
            req = json.loads(body or b"{}")
        except json.JSONDecodeError:
            return self._json(400, {"error": "invalid JSON"})
        code, data = run_check(req.get("path"), req.get("answer"))
        self._json(code, data)

    def _json(self, code, data):
        payload = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def log_message(self, *args):
        pass


class Server(HTTPServer):
    allow_reuse_address = not sys.platform.startswith("win")


if __name__ == "__main__":
    print(f"{APP_NAME} backend on port {PORT}", flush=True)
    Server(("127.0.0.1", PORT), Handler).serve_forever()
