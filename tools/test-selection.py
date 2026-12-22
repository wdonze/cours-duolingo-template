"""Régressions du filtre Git, dans un dépôt temporaire indépendant."""
import json
import subprocess
import tempfile
import unittest
from pathlib import Path
from selection_tests import unites_modifiees


class SelectionTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.racine = Path(self.tmp.name)
        self.git("init", "-q")
        self.git("config", "user.name", "Tests")
        self.git("config", "user.email", "tests@example.test")
        self.ecrire("content/config.json", {"unites": ["content/unites/a.json", "content/unites/b.json"]})
        self.ecrire("content/unites/a.json", {"id": "u01"})
        self.ecrire("content/unites/b.json", {"id": "u02"})
        self.git("add", ".")
        self.git("commit", "-qm", "initial")

    def git(self, *args):
        subprocess.run(["git", *args], cwd=self.racine, check=True, capture_output=True)

    def ecrire(self, chemin, contenu):
        p = self.racine / chemin
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps(contenu), encoding="utf-8")

    def test_selection(self):
        self.assertEqual(unites_modifiees(self.racine, "HEAD"), [])
        self.ecrire("README.md", "documentation")
        self.assertEqual(unites_modifiees(self.racine, "HEAD"), [])
        self.ecrire("content/unites/b.json", {"id": "u02", "titre": "modifié"})
        self.assertEqual(unites_modifiees(self.racine, "HEAD"), ["u02"])
        self.git("add", ".")
        self.git("commit", "-qm", "changement")
        self.assertEqual(unites_modifiees(self.racine, "HEAD~1"), ["u02"])
        self.ecrire("js/app.js", "moteur modifié")
        self.assertIsNone(unites_modifiees(self.racine, "HEAD"))

    def test_suppression(self):
        (self.racine / "content/unites/a.json").unlink()
        self.assertIsNone(unites_modifiees(self.racine, "HEAD"))

    def test_reference_invalide(self):
        with self.assertRaises(ValueError):
            unites_modifiees(self.racine, "inconnue")


if __name__ == "__main__":
    unittest.main()
