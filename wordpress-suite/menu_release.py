"""Package the public menu assets and update the standalone WordPress client."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from profile_help import patch_widget

CLIENT_SCRIPT = 'erisim-dugmesi/assets/erisim-dugmesi-1124.js'

def client_file(path, content):
    if path == CLIENT_SCRIPT:
        return patch_widget(content)
    if path == 'erisim-dugmesi/erisim-dugmesi.php':
        return content.replace(b'1.14.0', b'1.14.1')
    if path == 'erisim-dugmesi/readme.txt':
        return content.replace(b'Stable tag: 1.14.0',b'Stable tag: 1.14.1').replace(b'= 1.14.0 =', '= 1.14.1 =\n* On profil kartına seçimi değiştirmeden açılan açıklama düğmeleri eklendi.\n\n= 1.14.0 ='.encode())
    return content

def public_menu_archive(site_zip, output_dir):
    with ZipFile(site_zip) as site:
        widget = site.read('engellektuel-v9/downloads/menu.js')
    with ZipFile(Path(output_dir)/'Engellektuel-Platform-Menuleri.zip','w',ZIP_DEFLATED) as public:
        for name in ('menu-v1.js','menu-v2.js'):
            public.writestr(name, widget)
