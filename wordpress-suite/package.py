"""Rebuild the WordPress packages from reviewed sources and owner-held assets."""
from profile_help import site_asset
from menu_release import client_file, public_menu_archive

import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
manifest = json.loads((ROOT/'sources.json').read_text())
def digest(data):
    return hashlib.sha256(data).hexdigest()

def build(folder, output):
    if output.resolve().is_relative_to(ROOT.parent):
        raise ValueError("Use a destination outside the repository")
    output.mkdir(exist_ok=True, parents=True)
    for name, spec in manifest.items():
        if digest((folder/name).read_bytes()) != spec['sha256']:
            raise ValueError('Wrong input archive: '+name)
    with zipfile.ZipFile(folder/next(iter(manifest))) as site:
        data = json.loads(site.read('engellektuel-v9/contact-data.json'))
        replacements = {
            '__CONTACT_HANDLE__': data['links']['x'].rstrip('/').split('/')[-1],
            '__CONTACT_NAME__': re.search(r"'name'=>'([^']+)','photo'=>'default'",site.read('engellektuel-v9/contact-editor.php').decode())[1],
            '__CONTACT_NUMBER__': re.search(r'wa.me/(\d+)',data['links']['whatsapp'])[1],
        }
    client_name = 'Engellektuel-WordPress-1.14.0.zip'
    order = [client_name, *(name for name in manifest if name != client_name)]
    for name in order:
        spec = manifest[name]
        dest = output/spec.get('output', name)
        if dest.resolve() == (folder/name).resolve():
            raise ValueError('Do not overwrite the input archive')
        with zipfile.ZipFile(folder/name) as old, zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED) as new:
            for item in old.namelist():
                if item in spec['files']:
                    data = old.read(item)
                    if digest(data) != spec['files'][item]:
                        raise ValueError(item)
                else:
                    data = (ROOT/item).read_bytes()
                    if b'__MEDIA_' in data:
                        media = {digest(x).encode(): x for x in re.findall(rb'[A-Za-z0-9+/=]{150,}', old.read(item))}
                        data = re.sub(rb'__MEDIA_([0-9a-f]{64})__', lambda match: media[match[1]], data)
                    for key, value in replacements.items():
                        data = data.replace(key.encode(),value.encode())
                if name == 'Engellektuel-Merkez-1.2.1.zip' and item == 'engellektuel-cloud/package/engellektuel.zip':
                    data = (output/manifest[client_name]['output']).read_bytes()
                if name == 'Engellektuel-V9.15.0-Site.zip':
                    data = site_asset(item, data)
                elif name == 'Engellektuel-WordPress-1.14.0.zip':
                    data = client_file(item, data)
                new.writestr(item,data)
            if name == 'Engellektuel-V9.15.0-Site.zip':
                client_package = manifest[client_name]['output']
                new.write(output/client_package, 'engellektuel-v9/downloads/' + client_package)
            for item in spec.get('add_files', []):
                new.write(ROOT/item, item)
        with zipfile.ZipFile(dest) as result:
            if result.testzip():
                raise ValueError(name)
            print(name, len(result.namelist()))
        if name == 'Engellektuel-V9.15.0-Site.zip':
            public_menu_archive(dest, output)

if __name__ == '__main__':
    build(Path(sys.argv[1]),Path(sys.argv[2]))
