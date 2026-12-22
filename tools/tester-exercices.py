#!/usr/bin/env python3
"""Teste TOUT le contenu dans un vrai navigateur, avec le vrai bac à sable (Web Worker) :
- chaque exercice de code : la solution de référence passe les tests ;
- chaque erreur typique (liste « Mes difficultés réelles ») échoue, avec le diagnostic annoncé ;
- chaque question « prédire » : la bonne réponse est bien ce que le code affiche ;
- chaque exemple de carte ou de fiche s'exécute sans erreur.

Usage : python3 tools/tester-exercices.py [--unite u05 | --modifies [REF]] [--question ID] [--jobs N] [--avertissements] [--exemple php]
Code de sortie 1 s'il y a une erreur.
"""
import argparse, sys, time
from selection_tests import unites_modifiees
from playwright.sync_api import sync_playwright
from outils import serveur, navigateur, exemple, URL, RACINE

ap = argparse.ArgumentParser()
filtres = ap.add_mutually_exclusive_group()
filtres.add_argument("--unite", help="ne tester qu'une unité (id exact)")
filtres.add_argument("--modifies", nargs="?", const="HEAD", metavar="REF",
                     help="tester les unités modifiées depuis REF (HEAD par défaut, fichiers non suivis inclus)")
ap.add_argument("--question", help="ne tester qu'une question (id exact, combinable avec --unite)")
ap.add_argument("--jobs", type=int, default=4, metavar="N",
                help="nombre maximal de questions JavaScript simultanées (1 à 8, défaut 4)")
ap.add_argument("--avertissements", action="store_true", help="afficher aussi les avertissements")
ap.add_argument("--exemple", help="tester une unité d'exemple de tools/exemples/ (php, java…) au lieu du contenu")
args = ap.parse_args()
if not 1 <= args.jobs <= 8:
    ap.error("--jobs doit être compris entre 1 et 8")
if args.modifies is not None and (args.question or args.exemple):
    ap.error("--modifies ne se combine pas avec --question ou --exemple")
unites = [args.unite] if args.unite else None
if args.modifies is not None:
    try:
        unites = unites_modifiees(RACINE, args.modifies)
    except (OSError, ValueError) as e:
        ap.error(str(e))
    if unites == []:
        print("Aucune unité modifiée : rien à tester.")
        sys.exit(0)
    print("Unités modifiées :", ", ".join(unites) if unites is not None else "test complet (fichiers communs modifiés)")
options = {"unites": unites, "question": args.question, "jobs": args.jobs}

debut = time.perf_counter()
proc = serveur()
try:
    with sync_playwright() as p:
        b = navigateur(p)
        pg = b.new_page()
        erreurs_page = []
        pg.on("pageerror", lambda e: erreurs_page.append(str(e)))
        exemple(pg, args.exemple)
        pg.goto(URL + "?test")
        pg.wait_for_function("typeof D !== 'undefined' && D.unites.length > 0 && document.querySelector('.node, h2')", timeout=15000)
        pg.add_script_tag(path=str(RACINE / "tools" / "tester-dans-la-page.js"))
        rapport = pg.evaluate("(options) => testerTout(options)", options)
        b.close()
finally:
    if proc:
        proc.terminate()

print(f"Durée : {time.perf_counter() - debut:.2f} s")
s = rapport["stats"]
print(f"{s['questions']} questions · {s['solutions']} solutions de code · {s['erreursTypiques']} erreurs typiques · {s['predictions']} prédictions · {s['exemples']} exemples exécutés")
for e in erreurs_page:
    print("ERREUR DE PAGE :", e)
if args.avertissements:
    for a in rapport["avertissements"]:
        print("⚠", a)
elif rapport["avertissements"]:
    print(f"⚠ {len(rapport['avertissements'])} avertissements (--avertissements pour les voir)")
for e in rapport["erreurs"]:
    print("✖", e)
if rapport["erreurs"] or erreurs_page:
    print(f"\n{len(rapport['erreurs'])} erreur(s).")
    sys.exit(1)
print("\nTout est vert : chaque solution passe, chaque erreur typique est bien détectée.")
