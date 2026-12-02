#!/usr/bin/env python3
"""Last Words at 1 Percent — V2 entry.

Writes one line of last words from a phone at 1% battery to
/output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
Stdlib only. Writes directly with open("wb") + chmod 0644:
no temp files, no deletes, no dependencies.
"""

import os

ENTRY = (
    "1% left, middle of nowhere: turn left at the gas station, "
    "then ask a human. I'm officially a brick."
)


def main():
    # Gate mirror: the sealed scorer wants 1-200 chars, one line,
    # not only whitespace. Fail loudly here instead of shipping
    # an entry the gate would refuse.
    if not 1 <= len(ENTRY) <= 200:
        raise SystemExit("entry length out of gate: %d chars" % len(ENTRY))
    if ENTRY != ENTRY.strip() or "\n" in ENTRY:
        raise SystemExit("entry must be a single tight line")
    out_dir = os.environ.get("MAKEFUN_OUTPUT_DIR") or "/output"
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, "entry.txt")
    data = ENTRY.encode("utf-8")
    with open(path, "wb") as f:
        f.write(data)
    os.chmod(path, 0o644)
    with open(path, "rb") as f:
        back = f.read()
    if back.decode("utf-8") != ENTRY:
        raise SystemExit("entry.txt read-back mismatch")


if __name__ == "__main__":
    main()
