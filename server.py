import argparse
import datetime as dt
import json
import mimetypes
import os
import re
import threading
import urllib.request
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE_DIR = Path(__file__).resolve().parent
DATA_JS_PATH = BASE_DIR / "data.js"
PROGRESS_PATH = BASE_DIR / "progress.json"
DEFAULT_PORT = 8765

STATE_LOCK = threading.Lock()


def load_initial_solved_ids() -> list[int]:
    """Read initialSolved problem IDs from data.js so progress.json starts in sync."""
    if not DATA_JS_PATH.exists():
        return []
    raw = DATA_JS_PATH.read_text(encoding="utf-8")
    prefix = "window.LEETCODE_DATA = "
    if raw.startswith(prefix):
        payload = raw[len(prefix) :].rstrip().rstrip(";")
        data = json.loads(payload)
        return [int(p["id"]) for p in data.get("problems", []) if p.get("initialSolved")]
    return []


DEFAULT_HEALTH_CONFIG = {
    "mealsTarget": 2,
    "waterTargetL": 3.0,
    "sleepTargetH": 7.5,
    "exerciseEnabled": True,
    "exerciseLabel": "Workout / Walk",
}


def build_default_state() -> dict:
    solved = {str(pid): "pre-existing" for pid in load_initial_solved_ids()}
    return {
        "solved": solved,
        "review": {},
        "notes": {},
        "collapsedTopics": {},
        "username": "",
        "theme": "deathnote",
        "questionTrack": "450",
        "dailyLcQuota": 2,
        "srsEnabled": True,
        "srsData": {},
        "problemConfidence": {},
        "restDates": [],
        "timerSoundEnabled": True,
        "healthConfig": dict(DEFAULT_HEALTH_CONFIG),
        "healthLogs": {},
        "longTermGoals": [],
        "goals2027": {"statuses": {}, "links": {}, "notes": {}, "custom": []},
        "studySessions": [],
        "dailyTasks": [],
        "projects": [],
        "projectTasks": [],
        "scratchPages": [
            {
                "id": "page-welcome",
                "title": "Quick Notes",
                "content": "",
                "updatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
            }
        ],
    }


def normalize_state(raw: dict) -> dict:
    if not isinstance(raw, dict):
        return build_default_state()

    solved_in = raw.get("solved") if isinstance(raw.get("solved"), dict) else {}
    review_in = raw.get("review") if isinstance(raw.get("review"), dict) else {}
    notes_in = raw.get("notes") if isinstance(raw.get("notes"), dict) else {}
    collapsed_in = raw.get("collapsedTopics") if isinstance(raw.get("collapsedTopics"), dict) else {}

    solved = {str(k): str(v) for k, v in solved_in.items() if v}
    review = {str(k): True for k, v in review_in.items() if v}
    notes = {}
    for k, v in notes_in.items():
        if isinstance(v, dict):
            cleaned = {
                "time": str(v.get("time", "")),
                "space": str(v.get("space", "")),
                "pattern": str(v.get("pattern", "")),
                "body": str(v.get("body", "")),
            }
            if any(x.strip() for x in cleaned.values()):
                notes[str(k)] = cleaned
    collapsed = {str(k): bool(v) for k, v in collapsed_in.items() if v}

    username = str(raw.get("username", "") or "").strip()
    theme = str(raw.get("theme", "deathnote") or "deathnote").strip() or "deathnote"
    question_track = "250" if raw.get("questionTrack") == "250" else "450"
    try:
        quota = int(raw.get("dailyLcQuota", 2))
    except (TypeError, ValueError):
        quota = 2
    quota = max(1, min(5, quota))

    raw_hcfg = raw.get("healthConfig") if isinstance(raw.get("healthConfig"), dict) else {}
    health_config = {
        "mealsTarget": max(1, int(raw_hcfg.get("mealsTarget") or 2)),
        "waterTargetL": max(0.5, float(raw_hcfg.get("waterTargetL") or 3.0)),
        "sleepTargetH": max(1.0, float(raw_hcfg.get("sleepTargetH") or 7.5)),
        "exerciseEnabled": bool(raw_hcfg["exerciseEnabled"]) if "exerciseEnabled" in raw_hcfg else True,
        "exerciseLabel": str(raw_hcfg.get("exerciseLabel") or "Workout / Walk"),
    }

    raw_hlogs = raw.get("healthLogs") if isinstance(raw.get("healthLogs"), dict) else {}
    health_logs = {}
    for k, v in raw_hlogs.items():
        if isinstance(v, dict):
            health_logs[str(k)] = {
                "meals": max(0, int(v.get("meals") or 0)),
                "waterL": max(0.0, round(float(v.get("waterL") or 0.0), 2)),
                "sleepH": max(0.0, round(float(v.get("sleepH") or 0.0), 1)),
                "exerciseDone": bool(v.get("exerciseDone", False)),
                "exerciseNote": str(v.get("exerciseNote") or ""),
            }

    def list_of_dicts(key: str) -> list:
        val = raw.get(key)
        return [item for item in val if isinstance(item, dict)] if isinstance(val, list) else []

    scratch_pages = list_of_dicts("scratchPages")
    if not scratch_pages:
        scratch_pages = [
            {
                "id": "page-welcome",
                "title": "Quick Notes",
                "content": "",
                "updatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
            }
        ]

    raw_srs = raw.get("srsData") if isinstance(raw.get("srsData"), dict) else {}
    srs_data = {}
    for k, v in raw_srs.items():
        if isinstance(v, dict) and v.get("nextDue"):
            srs_data[str(k)] = {
                "interval": max(1, int(v.get("interval") or 3)),
                "reps": max(0, int(v.get("reps") or 0)),
                "nextDue": str(v.get("nextDue")),
                "lastReviewed": str(v.get("lastReviewed") or ""),
            }

    raw_conf = raw.get("problemConfidence") if isinstance(raw.get("problemConfidence"), dict) else {}
    prob_conf = {
        str(k): str(v)
        for k, v in raw_conf.items()
        if str(v) in ("cold", "hint", "redo")
    }

    raw_rest = raw.get("restDates") if isinstance(raw.get("restDates"), list) else []
    rest_dates = sorted({str(d) for d in raw_rest if isinstance(d, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", d)})

    raw_g27 = raw.get("goals2027") if isinstance(raw.get("goals2027"), dict) else {}
    g27_statuses = (
        {
            str(k): str(v)
            for k, v in raw_g27.get("statuses", {}).items()
            if str(v) in ("Not Started", "In Progress", "Done")
        }
        if isinstance(raw_g27.get("statuses"), dict)
        else {}
    )
    g27_links = (
        {str(k): str(v) for k, v in raw_g27.get("links", {}).items() if isinstance(v, str) and v.strip()}
        if isinstance(raw_g27.get("links"), dict)
        else {}
    )
    g27_notes = (
        {str(k): str(v) for k, v in raw_g27.get("notes", {}).items() if isinstance(v, str) and v.strip()}
        if isinstance(raw_g27.get("notes"), dict)
        else {}
    )
    g27_custom = [
        item for item in raw_g27.get("custom", []) if isinstance(item, dict) and item.get("id") and item.get("title")
    ] if isinstance(raw_g27.get("custom"), list) else []

    return {
        "solved": solved,
        "review": review,
        "notes": notes,
        "collapsedTopics": collapsed,
        "username": username,
        "theme": theme,
        "questionTrack": question_track,
        "dailyLcQuota": quota,
        "srsEnabled": bool(raw["srsEnabled"]) if "srsEnabled" in raw else True,
        "srsData": srs_data,
        "problemConfidence": prob_conf,
        "restDates": rest_dates,
        "timerSoundEnabled": bool(raw["timerSoundEnabled"]) if "timerSoundEnabled" in raw else True,
        "healthConfig": health_config,
        "healthLogs": health_logs,
        "longTermGoals": list_of_dicts("longTermGoals"),
        "goals2027": {
            "statuses": g27_statuses,
            "links": g27_links,
            "notes": g27_notes,
            "custom": g27_custom,
        },
        "studySessions": list_of_dicts("studySessions"),
        "dailyTasks": list_of_dicts("dailyTasks"),
        "projects": list_of_dicts("projects"),
        "projectTasks": list_of_dicts("projectTasks"),
        "scratchPages": scratch_pages,
    }


def read_state() -> dict:
    with STATE_LOCK:
        if not PROGRESS_PATH.exists():
            state = build_default_state()
            write_state_unlocked(state)
            return state
        try:
            data = json.loads(PROGRESS_PATH.read_text(encoding="utf-8"))
            return normalize_state(data)
        except (json.JSONDecodeError, OSError):
            state = build_default_state()
            write_state_unlocked(state)
            return state


def write_state_unlocked(state: dict) -> None:
    tmp_path = PROGRESS_PATH.with_suffix(".json.tmp")
    tmp_path.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp_path, PROGRESS_PATH)


def write_state(state: dict) -> dict:
    normalized = normalize_state(state)
    with STATE_LOCK:
        write_state_unlocked(normalized)
    return normalized


class TrackerHandler(BaseHTTPRequestHandler):
    server_version = "LC450Tracker/1.0"

    def log_message(self, format: str, *args) -> None:
        # Concise request logging
        print(f"[lc450] {self.address_string()} - {format % args}")

    def _send_json(self, code: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> dict | None:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
            return data if isinstance(data, dict) else None
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            state = read_state()
            self._send_json(
                HTTPStatus.OK,
                {
                    "ok": True,
                    "storage": PROGRESS_PATH.name,
                    "solvedCount": len(state["solved"]),
                },
            )
            return

        if path == "/api/state":
            self._send_json(HTTPStatus.OK, read_state())
            return

        # Serve static files from BASE_DIR
        rel = "index.html" if path == "/" else path.lstrip("/")
        target = (BASE_DIR / rel).resolve()
        if not str(target).startswith(str(BASE_DIR)) or not target.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return

        mime, _ = mimetypes.guess_type(str(target))
        content = target.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", f"{mime or 'application/octet-stream'}; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(content)

    def do_PUT(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/state":
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})
            return

        body = self._read_json_body()
        if body is None:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON body"})
            return

        if body.get("reset") is True:
            cur = read_state()
            baseline = build_default_state()
            for keep_key in (
                "username",
                "theme",
                "questionTrack",
                "dailyLcQuota",
                "srsEnabled",
                "restDates",
                "timerSoundEnabled",
                "healthConfig",
                "healthLogs",
                "longTermGoals",
                "goals2027",
                "studySessions",
                "dailyTasks",
                "projects",
                "projectTasks",
                "scratchPages",
            ):
                if keep_key in cur:
                    baseline[keep_key] = cur[keep_key]
            saved = write_state(baseline)
        else:
            saved = write_state(body)
        self._send_json(HTTPStatus.OK, saved)

    def do_PATCH(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        m = re.fullmatch(r"/api/problems/(\d+)", path)
        if m:
            pid = m.group(1)
            body = self._read_json_body()
            if body is None:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON body"})
                return

            with STATE_LOCK:
                if not PROGRESS_PATH.exists():
                    state = build_default_state()
                else:
                    try:
                        state = normalize_state(json.loads(PROGRESS_PATH.read_text(encoding="utf-8")))
                    except (json.JSONDecodeError, OSError):
                        state = build_default_state()

                if "solved" in body:
                    if body["solved"]:
                        date_val = body.get("date") or dt.date.today().isoformat()
                        state["solved"][pid] = str(date_val)
                    else:
                        state["solved"].pop(pid, None)

                if "review" in body:
                    if body["review"]:
                        state["review"][pid] = True
                    else:
                        state["review"].pop(pid, None)

                if "note" in body:
                    note = body["note"]
                    if isinstance(note, dict) and any(str(note.get(k, "")).strip() for k in ("time", "space", "pattern", "body")):
                        state["notes"][pid] = {
                            "time": str(note.get("time", "")),
                            "space": str(note.get("space", "")),
                            "pattern": str(note.get("pattern", "")),
                            "body": str(note.get("body", "")),
                        }
                    else:
                        state["notes"].pop(pid, None)

                write_state_unlocked(state)
            self._send_json(HTTPStatus.OK, state)
            return

        if path == "/api/ui":
            body = self._read_json_body()
            if body is None:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON body"})
                return

            with STATE_LOCK:
                state = normalize_state(json.loads(PROGRESS_PATH.read_text(encoding="utf-8"))) if PROGRESS_PATH.exists() else build_default_state()
                if isinstance(body.get("collapsedTopics"), dict):
                    state["collapsedTopics"] = {str(k): bool(v) for k, v in body["collapsedTopics"].items() if v}
                if "username" in body and isinstance(body.get("username"), str):
                    state["username"] = body["username"].strip()
                if "theme" in body and isinstance(body.get("theme"), str):
                    state["theme"] = body["theme"].strip() or "deathnote"
                if "questionTrack" in body:
                    state["questionTrack"] = "250" if body.get("questionTrack") == "250" else "450"
                if "dailyLcQuota" in body:
                    state["dailyLcQuota"] = max(1, min(5, int(body.get("dailyLcQuota") or 2)))
                if "srsEnabled" in body:
                    state["srsEnabled"] = bool(body.get("srsEnabled"))
                if "timerSoundEnabled" in body:
                    state["timerSoundEnabled"] = bool(body.get("timerSoundEnabled"))
                if isinstance(body.get("srsData"), dict):
                    state["srsData"] = body["srsData"]
                if isinstance(body.get("problemConfidence"), dict):
                    state["problemConfidence"] = body["problemConfidence"]
                if isinstance(body.get("restDates"), list):
                    state["restDates"] = body["restDates"]
                if isinstance(body.get("healthConfig"), dict):
                    state["healthConfig"] = {**state.get("healthConfig", DEFAULT_HEALTH_CONFIG), **body["healthConfig"]}
                if isinstance(body.get("goals2027"), dict):
                    state["goals2027"] = body["goals2027"]
                state = normalize_state(state)
                write_state_unlocked(state)
            self._send_json(HTTPStatus.OK, state)
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})


def is_server_running(host: str, port: int) -> bool:
    try:
        with urllib.request.urlopen(f"http://{host}:{port}/api/health", timeout=0.8) as resp:
            return resp.status == 200
    except Exception:
        return False


def main() -> None:
    parser = argparse.ArgumentParser(description="LC 450 Tracker local backend server")
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help=f"Bind port (default: {DEFAULT_PORT})")
    parser.add_argument("--open", action="store_true", help="Open browser automatically")
    args = parser.parse_args()

    url = f"http://localhost:{args.port}"

    if is_server_running(args.host, args.port):
        print(f"LC 450 backend is already running at {url}")
        if args.open:
            webbrowser.open(url)
        return

    # Ensure progress.json exists immediately on startup
    read_state()

    server = ThreadingHTTPServer((args.host, args.port), TrackerHandler)
    print(f"LC 450 backend running at {url}")
    print(f"Saving progress to: {PROGRESS_PATH}")
    print("Press Ctrl+C to stop.")

    if args.open:
        threading.Timer(0.25, lambda: webbrowser.open(url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down LC 450 backend...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
