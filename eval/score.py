#!/usr/bin/env python3
"""Eval harness for Snake Game — Phase 1: scaffold validation."""

import json
import os
import re
import subprocess
import sys

RESULTS = []
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def check(name, dimension, passed, detail=""):
    RESULTS.append({
        "name": name,
        "dimension": dimension,
        "passed": passed,
        "detail": detail
    })


def check_index_html():
    path = os.path.join(PROJECT_ROOT, "index.html")
    if not os.path.isfile(path):
        check("index.html exists", "tests", False, "index.html not found")
        check("index.html has canvas", "tests", False, "index.html not found")
        check("index.html links game.js", "tests", False, "index.html not found")
        check("index.html links style.css", "tests", False, "index.html not found")
        return

    check("index.html exists", "tests", True)

    with open(path, "r") as f:
        content = f.read()

    has_canvas = bool(re.search(r"<canvas\b[^>]*>", content, re.IGNORECASE))
    check("index.html has canvas", "tests", has_canvas,
          "" if has_canvas else "No <canvas> element found")

    has_game_js = "game.js" in content
    check("index.html links game.js", "tests", has_game_js,
          "" if has_game_js else "No reference to game.js found")

    has_style = "style.css" in content
    check("index.html links style.css", "tests", has_style,
          "" if has_style else "No reference to style.css found")


def check_style_css():
    path = os.path.join(PROJECT_ROOT, "style.css")
    exists = os.path.isfile(path)
    check("style.css exists", "tests", exists,
          "" if exists else "style.css not found")


def check_game_js():
    path = os.path.join(PROJECT_ROOT, "game.js")
    if not os.path.isfile(path):
        check("game.js exists", "tests", False, "game.js not found")
        check("game.js valid syntax", "lint", False, "game.js not found")
        check("game.js has game loop", "capability_surface", False, "game.js not found")
        check("game.js has state machine", "capability_surface", False, "game.js not found")
        check("game.js has input handling", "capability_surface", False, "game.js not found")
        check("game.js has render function", "capability_surface", False, "game.js not found")
        check("game.js has collision detection", "capability_surface", False, "game.js not found")
        check("game.js has food spawning", "capability_surface", False, "game.js not found")
        return

    check("game.js exists", "tests", True)

    with open(path, "r") as f:
        content = f.read()

    try:
        result = subprocess.run(
            ["node", "--check", path],
            capture_output=True, text=True, timeout=10
        )
        valid = result.returncode == 0
        check("game.js valid syntax", "lint", valid,
              result.stderr.strip() if not valid else "")
    except FileNotFoundError:
        check("game.js valid syntax", "lint", False, "node not found — cannot validate JS syntax")
    except subprocess.TimeoutExpired:
        check("game.js valid syntax", "lint", False, "syntax check timed out")

    has_loop = bool(re.search(r"requestAnimationFrame", content))
    check("game.js has game loop", "capability_surface", has_loop,
          "" if has_loop else "No requestAnimationFrame found")

    has_state = bool(re.search(r"(STATE|gameState|game_state)", content))
    check("game.js has state machine", "capability_surface", has_state,
          "" if has_state else "No state machine pattern found")

    has_input = bool(re.search(r"(addEventListener|keydown|keyup)", content))
    check("game.js has input handling", "capability_surface", has_input,
          "" if has_input else "No keyboard event handling found")

    has_render = bool(re.search(r"(function\s+render|const\s+render|fillRect)", content))
    check("game.js has render function", "capability_surface", has_render,
          "" if has_render else "No render function found")

    has_collision = bool(re.search(r"(collision|GAME_OVER|game_over|gameover)", content, re.IGNORECASE))
    check("game.js has collision detection", "capability_surface", has_collision,
          "" if has_collision else "No collision detection pattern found")

    has_food = bool(re.search(r"(spawnFood|spawn_food|placeFood|place_food|food)", content))
    check("game.js has food spawning", "capability_surface", has_food,
          "" if has_food else "No food spawning pattern found")


def main():
    check_index_html()
    check_style_css()
    check_game_js()

    passed = sum(1 for r in RESULTS if r["passed"])
    total = len(RESULTS)

    dimensions = {}
    for r in RESULTS:
        dim = r["dimension"]
        if dim not in dimensions:
            dimensions[dim] = {"passed": 0, "total": 0}
        dimensions[dim]["total"] += 1
        if r["passed"]:
            dimensions[dim]["passed"] += 1

    output = {
        "passed": passed,
        "total": total,
        "score": round(passed / total, 2) if total > 0 else 0,
        "dimensions": {
            k: round(v["passed"] / v["total"], 2) if v["total"] > 0 else 0
            for k, v in dimensions.items()
        },
        "results": RESULTS
    }

    print(json.dumps(output, indent=2))
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main())
