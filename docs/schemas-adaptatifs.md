# Schémas adaptatifs (`schema.presentation`)

Venu d'ArchiDep Quest (décembre 2026). Un schéma animé (`schema`, dans une carte ou une fiche) peut porter une `presentation` : un rendu HTML/CSS sans coordonnées, qui s'adapte de 320 px à l'ordinateur, avec ◀ / ↺ Début / Suivant ▶. Les données SVG (`noeuds`, `etapes`…) restent : repli, et seules utilisées par les exercices cliquables `schema-pointer` et `schema-completer` (à ne pas migrer sans contrat de réponse testé).

Format : `docs/format-memo.md` § « Présentation adaptative ». Exemple de chaque famille (arbre, séquence, états, réseau, flux) : leçon `u90-l3` de `tools/exemples/interactif/unite.json`.

## Migrer un cours
1. Pour chaque schéma animé, choisir la famille selon ce qu'il montre : messages entre acteurs → `sequence` ; contenu de cases après chaque commande → `etats` ; hiérarchie → `arbre` ; chaîne avec réglages → `reseau` ; tube entre processus → `flux`. Les graphes (commits) et les cartes de lieux restent en SVG.
2. Une même présentation sert la carte et la fiche de même titre. Garder les ids, le nombre de cartes et le SVG.
3. Réécrire le texte de la carte : quoi regarder, « **Suivant ▶** pour avancer », sans positions (« à gauche »).
4. Vérifier à 320, 390 et 680 px, clair et sombre (`?ex=<carte>` ou `?dieu`).

## Tests
```bash
python3 tools/valider-contenu.py                     # verifier_presentation
python3 tools/tester-schemas.py                      # toutes les présentations du contenu, 3 largeurs/thèmes
python3 tools/tester-schemas.py --exemple interactif # les cinq familles (CI du modèle)
```
