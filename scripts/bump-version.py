#!/usr/bin/env python3
"""Check or update the version shared by Still Running's package manifests."""

import argparse
import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
MANIFESTS = (
    "package.json",
    ".claude-plugin/plugin.json",
    ".codex-plugin/plugin.json",
    ".cursor-plugin/plugin.json",
    "gemini-extension.json",
)
VERSION = re.compile(r"(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}")
VERSION_FIELD = re.compile(r'(?m)^(\s*"version"\s*:\s*)"([^"\r\n]+)"')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument("version", nargs="?", help="new version, such as 0.2.1")
    action.add_argument("--check", action="store_true", help="check that the versions match")
    args = parser.parse_args()
    if args.version and not VERSION.fullmatch(args.version):
        parser.error("version must be in X.Y.Z format")

    versions = {}
    updates = {}
    for name in MANIFESTS:
        path = ROOT / name
        contents = path.read_text(encoding="utf-8")
        version = json.loads(contents).get("version")
        matches = list(VERSION_FIELD.finditer(contents))
        if (not isinstance(version, str) or not VERSION.fullmatch(version)
                or len(matches) != 1 or matches[0][2] != version):
            parser.error(f"{name} must have one top-level X.Y.Z version field")
        versions[name] = version
        if args.version and args.version != version:
            start, end = matches[0].span(2)
            updates[path] = contents[:start] + args.version + contents[end:]

    if args.check:
        if len(set(versions.values())) != 1:
            parser.error("manifest versions differ: " + ", ".join(f"{name}={v}" for name, v in versions.items()))
        print(next(iter(versions.values())))
    else:
        for path, contents in updates.items():
            with path.open("w", encoding="utf-8", newline="\n") as file:
                file.write(contents)
        print(f"All manifests are at {args.version}")


if __name__ == "__main__":
    main()
