"""Shrinks an extract of Overture's transportation tiles to what the map draws, so that streets load quickly on phones.
Keeps the road and rail lines with their class and name; drops connectors, sources and the other long attributes.

  python3 tools/slim-roads.py extract.pmtiles data/transportation.pmtiles     (needs go-pmtiles on the PATH)
"""
import gzip, json, os, sqlite3, subprocess, sys, tempfile

KEEP = {b'subtype', b'class', b'subclass', b'@name'}


def varint(b, i):
    n = shift = 0
    while True:
        c = b[i]; i += 1
        n |= (c & 127) << shift
        if c < 128: return n, i
        shift += 7


def put(n):
    out = bytearray()
    while n > 127: out.append(n & 127 | 128); n >>= 7
    out.append(n)
    return bytes(out)


def fields(b):
    i = 0
    while i < len(b):
        key, i = varint(b, i)
        if key & 7 == 0: v, i = varint(b, i)
        elif key & 7 == 2: n, i = varint(b, i); v = b[i:i + n]; i += n
        else: n = 8 if key & 7 == 1 else 4; v = b[i:i + n]; i += n
        yield key >> 3, key & 7, v


def field(no, kind, v):
    return put(no << 3 | kind) + (put(v) if kind == 0 else put(len(v)) + v if kind == 2 else v)


def slim(layer):
    parts = list(fields(layer)); keys = [v for n, _, v in parts if n == 3]; values = [v for n, _, v in parts if n == 4]
    new_keys, new_values, out = {}, {}, b''
    for no, kind, v in parts:
        if no == 2: # a feature: 2 is its attributes as pairs of positions in the lists of keys and values; 1 is an id nobody uses
            feature = b''
            for n, k, w in fields(v):
                if n == 1: continue
                if n == 2:
                    nums, i = [], 0
                    while i < len(w): x, i = varint(w, i); nums.append(x)
                    w = b''.join(put(new_keys.setdefault(keys[a], len(new_keys))) + put(new_values.setdefault(values[c], len(new_values)))
                                 for a, c in zip(nums[::2], nums[1::2]) if keys[a] in KEEP)
                feature += field(n, k, w)
            out += field(2, 2, feature)
        elif no not in (3, 4): out += field(no, kind, v)
    return out + b''.join(field(3, 2, k) for k in new_keys) + b''.join(field(4, 2, v) for v in new_values)


def main(source, target):
    with tempfile.TemporaryDirectory() as tmp:
        db = sqlite3.connect(os.path.join(tmp, 'roads.mbtiles'))
        db.executescript('create table metadata (name text, value text); create table tiles (zoom_level int, tile_column int, tile_row int, tile_data blob);')
        head = json.loads(subprocess.check_output(['go-pmtiles', 'show', source, '--header-json']))
        z0, z1 = head['minzoom'], head['maxzoom']
        db.executemany('insert into metadata values (?, ?)', {
            'name': 'Overture transportation, slimmed', 'format': 'pbf', 'minzoom': str(z0), 'maxzoom': str(z1),
            'bounds': ','.join(map(str, head['bounds'])), 'json': json.dumps({'vector_layers': [{'id': 'segment', 'fields': {k.decode(): 'String' for k in sorted(KEEP)}}]})}.items())
        import math
        w, s, e, n = head['bounds']
        for z in range(z0, z1 + 1):
            size = 2 ** z; col = lambda lon: int((lon + 180) / 360 * size); row = lambda lat: int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * size)
            for x in range(col(w), col(e) + 1):
                for y in range(row(n), row(s) + 1):
                    raw = subprocess.run(['go-pmtiles', 'tile', source, str(z), str(x), str(y)], capture_output=True).stdout
                    if not raw: continue
                    tile = gzip.decompress(raw) if raw[:2] == b'\x1f\x8b' else raw; out = b''
                    for no, kind, layer in fields(tile):
                        if no == 3 and next(v for f, _, v in fields(layer) if f == 1) == b'segment': out += field(3, 2, slim(layer))
                    db.execute('insert into tiles values (?, ?, ?, ?)', (z, x, size - 1 - y, gzip.compress(out, 9, mtime=0)))
        db.commit(); db.close()
        if os.path.exists(target): os.remove(target)
        subprocess.check_call(['go-pmtiles', 'convert', os.path.join(tmp, 'roads.mbtiles'), target])


main(*sys.argv[1:3])
