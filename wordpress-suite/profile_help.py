"""Restore independent profile help controls in the site widget and bundled installers."""
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
from functools import lru_cache

def patch_widget(data):
    source = data.decode()
    changes = [
        ('function quickProfileButton(index) {', Path(__file__).with_name('profile-help.js').read_text() + '\nfunction quickProfileButton(index) {'),
        ('profileOptions.append(button)', 'profileOptions.append(profileItem(button,index))'),
        ('function closePanel(nextFocus) {', 'function closePanel(nextFocus) {\n  closeExplanation();'),
        ('  renderHelp();\n  profileOptions.replaceChildren();', '  renderHelp();\n  if (profilePopup.open) describeProfile(explainedProfile);\n  profileOptions.replaceChildren();')
    ]
    for original, replacement in changes:
        if source.count(original) != 1:
            raise ValueError('Unexpected widget source at ' + original)
        source = source.replace(original, replacement)
    return source.encode()

@lru_cache(maxsize=1)
def patch_installer(data):
    output = BytesIO()
    with ZipFile(BytesIO(data)) as before, ZipFile(output,'w') as after:
        for item in before.infolist():
            content = before.read(item)
            if item.filename == 'erisim-dugmesi/assets/erisim-dugmesi-1124.js':
                content = patch_widget(content)
            if item.filename == 'erisim-dugmesi/erisim-dugmesi.php':
                content = content.replace(b'1.12.6',b'1.12.6.1')
            after.writestr(item,content)
    return output.getvalue()

def site_asset(path, data):
    if path == 'engellektuel-v9/downloads/menu.js':
        return patch_widget(data)
    if path in ('engellektuel-v9/downloads/Engellektuel-WordPress-1.12.6.zip','engellektuel-v9/member/account/engellektuel-wordpress.zip'):
        return patch_installer(data)
    return data
