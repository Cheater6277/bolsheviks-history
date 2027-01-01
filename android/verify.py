"""Compare the installed assets to the production offline edition and run a browser smoke test."""
from pathlib import Path
from zipfile import ZipFile, ZIP_STORED
from tempfile import TemporaryDirectory
import argparse
import hashlib
import re
import subprocess
from build import DIGEST, HERE, adapt, paragraphs


def verify(source, package, smoke):
    with source.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != DIGEST:
            raise ValueError("Use the aa1484b final edition ZIP")
    prefix = "assets/book/"
    overlay = {}
    for f in (HERE / "web").iterdir():
        if f.is_file():
            overlay[f.name if f.name == "shelf.html" else "app/" + f.name] = f.read_bytes()
    with ZipFile(package) as apk, ZipFile(source) as book:
        entries = apk.namelist()
        if len(set(entries)) != len(entries) or "classes.dex" not in entries:
            raise ValueError("Invalid application structure")
        if any(n.lower().endswith((".p12", ".jks", ".keystore", ".pem")) for n in entries):
            raise ValueError("Unexpected key material in APK")
        expected = {i.filename for i in book.infolist() if not i.is_dir() and i.filename != ".nojekyll"}
        if expected & overlay.keys():
            raise ValueError("App resources would overwrite a book file")
        actual = {n[len(prefix):] for n in entries if n.startswith(prefix)}
        if actual != expected | overlay.keys():
            raise ValueError(actual ^ (expected | overlay.keys()))
        stories = paras = audio = 0
        for n in sorted(actual):
            source_bytes = book.read(n) if n in expected else None
            content = overlay.get(n, source_bytes)
            packaged = apk.read(prefix + n)
            if n in expected:
                content = adapt(n, content)
            if content != packaged:
                raise ValueError("Packaged content mismatch in " + n)
            if re.fullmatch(r"data/turn/[0-9]+\.html", n):
                original = paragraphs(source_bytes)
                if not original or original != paragraphs(packaged):
                    raise ValueError("Story changed in " + n)
                stories += 1
                paras += len(original)
            if n.endswith((".mp3", ".mid")):
                if apk.getinfo(prefix + n).compress_type != ZIP_STORED:
                    raise ValueError("Audio not seekable in " + n)
                audio += 1
        print(f"{len(actual)} book files, {stories} archive stories, {paras} paragraphs, {audio} audio files")
        if (stories, paras) != (50, 7688):
            raise ValueError("Unexpected archive edition")
        if smoke:
            with TemporaryDirectory() as tmp:
                for n in actual:
                    apk.extract(prefix + n, tmp)
                subprocess.run(["node", str(HERE / "smoke.cjs"), str(Path(tmp) / "assets/book")],
                               cwd=HERE.parent, check=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("zip", type=Path)
    p.add_argument("apk", type=Path)
    p.add_argument("--smoke", action="store_true", help="requires Chrome and playwright-core")
    args = p.parse_args()
    verify(args.zip, args.apk, args.smoke)
