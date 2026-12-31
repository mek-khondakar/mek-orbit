import os
from pathlib import Path
number = int(os.environ.get("GITHUB_RUN_NUMBER","0"))
if not 0 <= number < 65535:
    raise ValueError("Bump the minor version and reset the build number")
version = f"1.1.{number}"
Path("Version.cs").write_text(f'[assembly:System.Reflection.AssemblyVersion("{version}.0")]\n', encoding="utf-8")
Path("version.nsh").write_text(f'!define VERSION "{version}"\n', encoding="utf-8")
Path("version.txt").write_text(version,encoding="ascii")
