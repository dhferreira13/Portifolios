import hashlib
import json
import shutil
import sys
import zipfile
from pathlib import Path, PurePosixPath

def entries(filename):
    result = {}
    for item in json.loads(filename.read_text(encoding="utf-8")):
        name = item["Path"]
        path = PurePosixPath(name)
        if path.is_absolute() or not path.parts or any(
            part in (".git", "..") for part in path.parts
        ) or path.as_posix() != name or "\r" in name or "\n" in name or name in result:
            raise ValueError("Caminho duplicado ou incompatível com o espelho")
        result[name] = item
    return result

def checksum(path, algorithm):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, algorithm).hexdigest()

def archive_content(path):
    with zipfile.ZipFile(path) as archive:
        members = archive.infolist()
        if sum(member.file_size for member in members) > 200 * 1024 * 1024:
            return None
        entries = {}
        for member in members:
            if member.filename in entries:
                return None
            with archive.open(member) as stream:
                entries[member.filename] = hashlib.file_digest(stream, "sha256").digest()
        return entries

def equivalent_export(old_file, new_file):
    if old_file.suffix.lower() not in {".docx", ".xlsx", ".pptx"} or not old_file.is_file():
        return False
    try:
        old_contents = archive_content(old_file)
        return old_contents is not None and old_contents == archive_content(new_file)
    except (OSError, RuntimeError, zipfile.BadZipFile):
        return False

mode, index_path, previous_path, snapshot_path = sys.argv[1:]
previous = Path(previous_path)
snapshot = Path(snapshot_path)
for name, item in entries(Path(index_path)).items():
    old_file = previous / name
    new_file = snapshot / name
    expected = item.get("Hashes", {}).get("md5")
    if mode == "prepare":
        if not expected or not old_file.is_file() or checksum(old_file, "md5") != expected:
            print(name)
        else:
            new_file.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(old_file, new_file)
    elif mode == "verify":
        if not new_file.is_file() or (expected and checksum(new_file, "md5") != expected):
            raise RuntimeError("O Drive mudou ou a transferência falhou. O espelho não será publicado.")
        if item["Size"] == -1 and equivalent_export(old_file, new_file):
            shutil.copy2(old_file, new_file)
    else:
        raise ValueError("Modo de execução inválido")
