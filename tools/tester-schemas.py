#!/usr/bin/env python3
"""Tests rapides des présentations HTML (schema.presentation) et du SVG historique, à plusieurs largeurs.

Usage : python3 tools/tester-schemas.py [--exemple interactif]
Parcourt toutes les présentations des cartes, des fiches et des cartes de boss. Avec --exemple, l'unité d'exemple
doit contenir les cinq familles (arbre, sequence, etats, reseau, flux)."""
import argparse
from playwright.sync_api import sync_playwright
from outils import serveur, navigateur, exemple, URL

ap = argparse.ArgumentParser()
ap.add_argument("--exemple", help="tester l'unité d'exemple de tools/exemples/ (interactif) au lieu du contenu")
args = ap.parse_args()

proc = serveur()
try:
    with sync_playwright() as p:
        browser = navigateur(p)
        page = browser.new_page()
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append(str(e)))
        exemple(page, args.exemple)
        page.goto(URL + "?test", wait_until="domcontentloaded")
        page.wait_for_function("typeof D !== 'undefined' && D.unites.length > 0")
        types = page.evaluate("""() => {
          window.__pilotes = D.unites.flatMap(u => [...(u.fiches || []), ...u.lecons.flatMap(l => l.cartes || []),
            ...u.boss.flatMap(b => b.cartes || [])]).map(c => c.schema).filter(s => s?.presentation);
          const wrap = document.createElement('main');
          wrap.className = 'wrap'; wrap.id = 'test-schemas';
          document.body.replaceChildren(wrap);
          return window.__pilotes.map(s => s.presentation.type);
        }""")
        if args.exemple:
            assert set(types) >= {"arbre", "sequence", "etats", "reseau", "flux"}, types
        if not types:
            print("Aucune présentation (schema.presentation) dans le contenu : rien à tester.")
        total = 0
        for width, theme in [(320, "light"), (390, "dark"), (680, "light")]:
            page.set_viewport_size({"width": width, "height": 900})
            page.evaluate("(t) => document.documentElement.dataset.theme = t", theme)
            for i, t in enumerate(types):
                page.evaluate("(i) => document.querySelector('#test-schemas').replaceChildren(schemaAnime(__pilotes[i]))", i)
                schema = page.locator(".schp")
                n = int(schema.get_attribute("data-n-etapes"))
                for k in range(n):
                    assert schema.get_attribute("data-etape") == str(k)
                    assert schema.locator(".sch-recit").inner_text().strip()
                    assert schema.evaluate("(e) => e.scrollWidth <= e.clientWidth + 2"), (width, t, k)
                    assert schema.locator(".schp-corps").evaluate("(e) => e.scrollWidth <= e.clientWidth + 2"), (width,t,k)
                    if k < n - 1: schema.locator("[data-s]").click()
                    total += 1
                assert schema.locator("[data-s]").is_disabled()
                schema.locator("[data-p]").click()
                assert schema.get_attribute("data-etape") == str(n - 2)
                schema.locator("[data-rejouer]").click()
                assert schema.get_attribute("data-etape") == "0"
                if t == "reseau":
                    boxes = schema.locator("[data-interrupteur]")
                    boxes.nth(0).uncheck()
                    assert "timed out" in schema.locator(".schp-resultat").inner_text()
                    boxes.nth(0).check()
                    boxes.nth(1).uncheck()
                    assert "refused" in schema.locator(".schp-resultat").inner_text()
                    boxes.nth(1).check()
                    assert schema.locator(".schp-resultat").get_attribute("data-succes") == "true"
        assert page.evaluate("""() => {
          const def = {noeuds:[{id:'a',x:50,y:80},{id:'b',x:200,y:80}],liens:[{de:'a',a:'b',fleche:true}]};
          const wrap = document.querySelector('#test-schemas');
          wrap.replaceChildren(h(schemaSVG(def)),h(schemaSVG(def)));
          const ids = [...wrap.querySelectorAll('marker')].map(m=>m.id);
          return new Set(ids).size===2 && [...wrap.querySelectorAll('[marker-end]')].every(l=>ids.includes(l.getAttribute('marker-end').slice(5,-1)));
        }""")
        assert not erreurs, erreurs
        print(f"{total} états testés · {len(types)} présentations · 3 tailles/thèmes · SVG historique OK")
        browser.close()
finally:
    if proc: proc.terminate()
