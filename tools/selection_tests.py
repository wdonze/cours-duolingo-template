"""Sélection conservatrice des unités modifiées, sans dépendance navigateur."""
import json
import subprocess
from pathlib import Path


def unites_modifiees(racine: Path, ref: str) -> list[str] | None:
    """[] : rien à tester ; None : test complet ; sinon ids des unités à tester."""
    def git(*args):
        r = subprocess.run(["git", *args], cwd=racine, capture_output=True, check=False)
        if r.returncode:
            raise ValueError(f"Git : {r.stderr.decode(errors='replace').strip()}")
        return r.stdout

    sha = git("rev-parse", "--verify", "--end-of-options", ref + "^{commit}").decode().strip()
    chemins = git("diff", "--name-only", "--no-renames", "-z", sha, "--")
    chemins += git("ls-files", "--others", "--exclude-standard", "-z")
    changes = {p.decode(errors="surrogateescape") for p in chemins.split(b"\0") if p}
    config = json.loads((racine / "content/config.json").read_text(encoding="utf-8"))
    fichiers = {Path(p).as_posix() for p in config["unites"]}
    # Les fiches, la configuration et les ressources communes peuvent affecter
    # plusieurs unités. Une modification du moteur exige aussi un test complet.
    for p in changes - fichiers:
        if p.startswith(("content/", "js/", "css/", "tools/", "icones/")) or p in {
            "index.html", "sw.js", "manifest.webmanifest"
        }:
            return None
    selection = []
    for p in config["unites"]:
        if Path(p).as_posix() in changes:
            fichier = racine / p
            if not fichier.is_file():
                return None
            # Les liens vers les fiches d'autres unités sont vérifiés globalement
            # par valider-contenu.py, à lancer avant ce test ciblé.
            selection.append(json.loads(fichier.read_text(encoding="utf-8"))["id"])
    return selection
