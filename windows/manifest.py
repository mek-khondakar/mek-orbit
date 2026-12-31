import hashlib, json
from pathlib import Path
exe=Path("MEK-Orbit-Setup-x64.exe")
payload=exe.read_bytes()
info=dict(version=Path("version.txt").read_text().strip(),bytes=len(payload),sha256=hashlib.sha256(payload).hexdigest())
Path("orbit.json").write_text(json.dumps(info),encoding="ascii")
Path(exe.name+".sha256").write_text(info["sha256"]+"  "+exe.name+"\n",encoding="ascii")
