#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""Runs the game in an iPhone simulator and checks that it starts, plays, imports
a song and opens a shared link (ios/Riffline/Smoke.swift). Needs a Mac with Xcode:

    python3 ios/smoke.py [screenshot.png]

Exit codes: 0 passed, 1 failed, 3 no iPhone simulator is installed on this Mac.
"""
import json, pathlib, queue, subprocess, sys, tempfile, threading, time

ios = pathlib.Path(__file__).resolve().parent
bundle = "com.riffline.mobile"


def simctl(*args, **options):
    return subprocess.run(["xcrun", "simctl", *args], check=True, text=True, capture_output=True, timeout=options.get("timeout", 120)).stdout


def newest_phone():
    """The newest iOS simulator on this Mac, and an iPhone it can run."""
    runtimes = [r for r in json.loads(simctl("list", "runtimes", "-j"))["runtimes"] if r.get("isAvailable") and r["identifier"].split(".")[-1].startswith("iOS")]
    runtimes.sort(key=lambda r: [int(n) for n in r["version"].split(".")], reverse=True)
    for runtime in runtimes:
        phones = [d for d in runtime.get("supportedDeviceTypes", []) if d.get("productFamily") == "iPhone"]
        if phones:
            return runtime, phones[-1]
    return None


def main():
    found = newest_phone()
    if not found:
        print("No iPhone simulator on this Mac. In Xcode: Settings, Components, iOS.")
        return 3
    runtime, phone = found
    print(f"{phone['name']}, {runtime['name']}")
    with tempfile.TemporaryDirectory(prefix="riffline-smoke-") as scratch:
        log = pathlib.Path(scratch, "build.log")
        with log.open("w") as out:
            built = subprocess.run(
                ["xcodebuild", "-project", ios / "Riffline.xcodeproj", "-scheme", "Riffline", "-configuration", "Debug",
                 "-destination", "generic/platform=iOS Simulator", "-derivedDataPath", scratch + "/derived", "CODE_SIGNING_ALLOWED=NO", "build"],
                stdout=out, stderr=subprocess.STDOUT, timeout=900)
        if built.returncode:
            lines = log.read_text(errors="replace").splitlines()
            print("\n".join(sorted({line for line in lines if "error:" in line}) or lines[-40:]))
            return 1
        # A simulator of our own, so nobody else's is touched.
        device = simctl("create", "Riffline check", phone["identifier"], runtime["identifier"]).strip()
        app = None
        try:
            simctl("bootstatus", device, "-b", timeout=300)
            simctl("install", device, scratch + "/derived/Build/Products/Debug-iphonesimulator/Riffline.app")
            app = subprocess.Popen(["xcrun", "simctl", "launch", "--console-pty", device, bundle, "--smoke"], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
            lines = queue.Queue()
            threading.Thread(target=lambda: [lines.put(line) for line in app.stdout] and None, daemon=True).start()
            answer, end = None, time.time() + 120
            while answer is None and time.time() < end:
                try:
                    line = lines.get(timeout=1)
                except queue.Empty:
                    if app.poll() is not None:
                        break
                    continue
                if line.startswith("SMOKE "):
                    answer = line[6:].strip()
            if len(sys.argv) > 1:
                simctl("io", device, "screenshot", sys.argv[1])
            print(answer or "The app gave no answer.")
            try:
                result = json.loads(answer or "")
            except ValueError:
                return 1
            passed = all(result.get(step) is True for step in ("app", "play", "import", "link")) and not result.get("errors")
            print("Passed." if passed else "Failed.")
            return 0 if passed else 1
        finally:
            if app:
                app.terminate()
            subprocess.run(["xcrun", "simctl", "shutdown", device], capture_output=True)
            subprocess.run(["xcrun", "simctl", "delete", device], capture_output=True)


sys.exit(main())
