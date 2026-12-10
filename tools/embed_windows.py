"""Embed the standard-mode views into both ShortX scripts, preserving the export's Gson layout."""

import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXPORT = ROOT / 'ShortX-Fluid_Cloud-3.8net.txt'


def gson_string(value):
    return json.dumps(value, ensure_ascii=False).translate({ord(c): f'\\u{ord(c):04x}' for c in "<>&='\u2028\u2029"})


def embed(raw):
    rule = json.loads(raw.split(b'\n###------###\n')[0])
    before = rule['hook']['actionsOnEnabled'][0]['expression']
    after = before
    shared = (ROOT / 'src/window.js').read_text(encoding='utf-8')
    for stage in ('enable', 'standard'):
        start, end = f'// BEGIN {stage} windows\n', f'// END {stage} windows'
        if after.count(start) != 1 or after.count(end) != 1:
            raise ValueError(f'{stage}: expected a single window source block')
        body = shared + '\n' + (ROOT / f'src/{stage}-windows.js').read_text(encoding='utf-8').rstrip() + '\n'
        if stage == 'standard':  # This part of the enable action is a JS template literal.
            body = body.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')
        prefix, rest = after.split(start); _, suffix = rest.split(end)
        after = prefix + start + body + end + suffix
    old = gson_string(before).encode()
    if raw.count(old) != 1:
        raise ValueError('unrecognized serialization of the enable action')
    return raw.replace(old, gson_string(after).encode())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    old = EXPORT.read_bytes(); new = embed(old)
    if args.check and old != new:
        raise SystemExit('Regenerate the export with python3 tools/embed_windows.py')
    if not args.check and old != new:
        EXPORT.write_bytes(new)
