"""Build the WordPress.org candidate from the direct-distribution client ZIP."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import re
import sys


def build(source, destination):
    root = 'erisim-dugmesi/'
    with ZipFile(source) as original, ZipFile(destination, 'w', ZIP_DEFLATED) as result:
        for name in original.namelist():
            data = original.read(name)
            if name == root + 'updates.php':
                continue
            if name == root + 'erisim-dugmesi.php':
                text = data.decode()
                for old in [' * Update URI: https://engellektuel.com/erisim-dugmesi/\n',
                            "require_once __DIR__ . '/updates.php';\n", ' edug_update_card();']:
                    if text.count(old) != 1:
                        raise ValueError('Unexpected client source: ' + old)
                    text = text.replace(old, '')
                data = text.replace("'icon' => 'brand', 'credits' => 0", "'icon' => 'person', 'credits' => 0").replace("$old['icon'] ?? 'brand'","$old['icon'] ?? 'person'").encode()
            if name == root + 'cloud-client.php':
                old = "    return edug_apply_release($state,$data['release']??null);"
                if data.count(old.encode()) != 1:
                    raise ValueError('Unexpected cloud client')
                data = data.replace(old.encode(), (Path(__file__).with_name('sync-menu.inc').read_text().rstrip()).encode())
            if name == root + 'readme.txt':
                data = Path(__file__).with_name('readme.txt').read_bytes()
            if not name.startswith(root):
                raise ValueError('Unexpected package path: ' + name)
            if name.endswith('.php'):
                data = data.replace(b' * Text Domain: erisim-dugmesi', b' * Text Domain: engellektuel')
                # The text domain and the legacy admin page/script handles are independent.
                data = re.sub(
                    rb"(esc_html__\(\s*'[^']*',\s*)'erisim-dugmesi'(\s*\))",
                    rb"\1'engellektuel'\2",
                    data,
                )
            result.writestr('engellektuel/' + name[len(root):], data)


if __name__ == '__main__':
    build(Path(sys.argv[1]), Path(sys.argv[2]))
