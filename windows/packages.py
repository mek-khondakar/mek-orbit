"""Fetch the two pinned Microsoft packages used at build time."""
from pathlib import Path
import hashlib
import urllib.request
import zipfile

for name, version, checksum in [
    ("Microsoft.Web.WebView2", "1.0.3537.50", "5ea526bbd728adda0da4d31219267e96460494a427e4894c4e09d9f320f4b9aa"),
    ("Microsoft.Windows.SDK.Contracts", "10.0.19041.1", "7dc674587605f02b0b22266071834dd6e23efaeed0d615c2a7f1c2601c18698d"),
]:
    package = name.lower()
    target = Path("packages") / name
    target.mkdir(parents=True, exist_ok=True)
    archive = target / "sdk.zip"
    if not archive.exists():
        urllib.request.urlretrieve(f"https://api.nuget.org/v3-flatcontainer/{package}/{version}/{package}.{version}.nupkg", archive)
    if hashlib.sha256(archive.read_bytes()).hexdigest() != checksum:
        raise RuntimeError("Package checksum mismatch: " + name)
    with zipfile.ZipFile(archive) as sdk:
        sdk.extractall(target)
