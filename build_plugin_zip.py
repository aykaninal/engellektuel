"""Write installable WordPress packages independent of local file timestamps."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


class PluginZip(ZipFile):
    def write(self, filename, arcname):
        self.writestr(arcname, Path(filename).read_bytes())

    def writestr(self, arcname, data):
        entry = ZipInfo(arcname)  # Same timestamp for generated and source files.
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        super().writestr(entry, data, compress_type=ZIP_DEFLATED)
