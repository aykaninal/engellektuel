"""Check release files offline. Never install a plugin or execute archive contents."""
import argparse
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import re
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
TRACK = ROOT / "wordpress-tracking"
NESTED = "engellektuel-v9/member/account/engellektuel-wordpress.zip"
HEADERS = {
    'center': 'engellektuel-merkez/merkez.php',
    "site": "engellektuel-v9/engellektuel-v9.php",
    "plugin": "erisim-dugmesi/erisim-dugmesi.php",
    "content": "engellektuel-icerik/engellektuel-icerik.php",
}

def digest(data):
    return hashlib.sha256(data).hexdigest()

def snapshot(stream, key):
    with ZipFile(stream) as archive:
        files = {}
        for entry in archive.infolist():
            if entry.is_dir():
                continue
            name = entry.filename
            path = PurePosixPath(name)
            if (name in files or path.is_absolute() or '..' in path.parts
                    or str(path) != name or chr(92) in name
                    or path.parts[0] != HEADERS[key].split('/')[0]):
                raise ValueError(name)
            data = archive.read(entry)
            files[name] = digest(data)
        header = archive.read(HEADERS[key]).decode()
        version = re.search(r'(?m)^\s*\* Version:\s*([0-9.]+)\s*$', header)[1]
        if key == 'site':
            embedded = snapshot(io.BytesIO(archive.read(NESTED)), 'plugin')
            files[NESTED] = digest(json.dumps(embedded, sort_keys=True).encode())
    return {'version':version, 'files':dict(sorted(files.items()))}

def check(data):
    for key, header in HEADERS.items():
        record = data[key]
        if header not in record['files'] or not re.fullmatch(r'\d+\.\d+\.\d+',record['version']):
            raise ValueError(key)
        for name, sha in record['files'].items():
            if not re.fullmatch('[0-9a-f]{64}',sha) or not name.startswith(header.split('/')[0]+'/'):
                raise ValueError(name)
    if data['site']['files'][NESTED] != digest(json.dumps(data['plugin'],sort_keys=True).encode()):
        raise ValueError('Site ile indirilebilir eklenti farklı')
    return data

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--record',action='store_true')
    for key in HEADERS:
        parser.add_argument('--'+key,type=Path)
    args = parser.parse_args()
    target = TRACK / 'versions.json'
    entries = json.loads(target.read_text()) if target.exists() else {}
    if not args.record:
        check(entries)
    for key in HEADERS:
        path = getattr(args,key)
        if not path:
            continue
        new = snapshot(path,key)
        if args.record:
            entries[key] = new
        elif entries[key] != new:
            old, current = entries[key]['files'], new['files']
            changed = sorted(k for k in old.keys() | current.keys() if old.get(k)!=current.get(k))
            raise SystemExit(f'{key} {new["version"]} ≠ {entries[key]["version"]} {changed}')
    check(entries)
    if args.record:
        target.write_text(json.dumps(entries,indent=2,ensure_ascii=False)+'\n')
    for key in HEADERS:
        print(key,entries[key]['version'],len(entries[key]['files']))

if __name__ == '__main__':
    main()
