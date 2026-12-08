#!/usr/bin/env python3
"""Split on-slide microbes that still need chat text into batches for the dossier agents (docs/PIPELINE.md step 7).

Usage: chat_batches.py [--missing] [size]   (default size 40)
Writes tools/data/chat_batch_N.json (JSON arrays of MAG ids) and prints the agent count. With --missing, only
microbes whose tools/chat/<id>.json is absent or fails check_chat.py are included."""
import os, sys, json, glob, subprocess
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, 'data')
size = int(next((a for a in sys.argv[1:] if a.isdigit()), 40))
t = open(os.path.join(H, '..', 'js', 'data-real.js')).read()
mags = sorted(json.loads(t[t.index('{'):t.rstrip().rstrip(';').rindex('}') + 1])['taxa'])
if '--missing' in sys.argv:
    def ok(m):
        f = os.path.join(H, 'chat', m + '.json')
        return os.path.exists(f) and subprocess.run([sys.executable, os.path.join(H, 'check_chat.py'), f], capture_output=True).returncode == 0
    mags = [m for m in mags if not ok(m)]
for f in glob.glob(os.path.join(D, 'chat_batch_*.json')):
    os.remove(f)
batches = [mags[i:i + size] for i in range(0, len(mags), size)]
for i, b in enumerate(batches, 1):
    json.dump(b, open(os.path.join(D, f'chat_batch_{i}.json'), 'w'))
print(f'{len(mags)} microbes need chat text -> {len(batches)} batches of up to {size}')
