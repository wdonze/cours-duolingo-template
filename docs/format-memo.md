# Mémo du format (à lire pour écrire une unité)

Version courte de `docs/format-contenu.md` : assez pour écrire 95 % d'une unité. La référence complète sert pour les cas rares (tests DOM, `melange`, `verifie`, diagnostics, illustrations). Squelette d'une nouvelle unité : `python3 tools/nouvelle-unite.py uNN "Titre"`.

## Règles qui cassent si on les oublie

- Tout élément a un `id` **unique et stable** (jamais renommé ensuite) : unité `u05`, leçon `u05-l2`, exercice `u05-l2-e3`, jeu `u05-jeu`, quiz `u05-quiz-q4`, boss `u05-b1` (et ses questions `u05-b1-q2`). Fiche : `minuscules-tirets`, unique dans **tout** le contenu.
- `notions` = des ids de fiches (existantes, de cette unité ou d'avant). Chaque question en a au moins une et a une `explication`.
- Texte enrichi : `**gras**`, `` `code` ``, `[[id-fiche]]` ou `[[id-fiche|texte]]`, `\n\n` paragraphe, `- ` liste. Code : tableau de lignes.
- Le code est celui de `config.app.langage` (js, php, java…). Les exercices qui **exécutent** (`trous`, `corriger`, `ecrire`, boss de code, `predire` sans réponse écrite) demandent le module du langage (`code-js`, `code-php`) ; sans module, seulement les types « sans code » et « code non exécuté ». En PHP : champs `requete`, `fichiers`, `fichier` et cas `contient`, `redirection`, `cookies`, `session`… (`docs/format-contenu.md`, « Exercices en PHP »).
- Jamais la solution affichée : `solution` ne sert qu'aux tests ; à la place, 1 à 3 `indices` (3 pour un boss : léger → précis → squelette à trous).

## L'unité

```json
{ "id": "u05", "titre": "…", "sousTitre": "TP 2 : …", "objectif": "Ce que l'élève saura faire.", "icone": "[ ]",
  "fiches": [], "lecons": [], "jeux": [], "quiz": { "titre": "…", "questions": [] }, "boss": [] }
```
Taille : 3 à 5 fiches, 3 à 5 leçons (4 à 6 cartes, 5 à 8 exercices variés), 1 jeu (10 à 20 questions rapides), quiz de 15 à 18 questions dont 2 ou 3 sur les unités précédentes, boss = les exercices du cours.

## Fiche, leçon, carte, jeu

```json
{ "id": "map", "titre": "map : transformer chaque élément", "icone": "map", "resume": "Une phrase.",
  "analogie": "L'image récurrente du cours…", "texte": "…", "exemples": [{ "code": ["…"], "note": "…" }], "pieges": ["…"] }

{ "id": "u05-l2", "titre": "…", "duree": 5, "notions": ["map"], "cartes": [ … ], "exercices": [ … ] }

{ "titre": "…", "texte": "…", "code": ["…"], "apres": "…", "analogie": "…", "astuce": "…", "piege": "…", "fiche": "map" }
   // code : bouton « Exécuter » avec code-js ; "executable": false sinon ; "erreurVoulue": true s'il plante exprès

{ "id": "u05-jeu", "titre": "…", "description": "…", "tours": 10, "questions": [ … ] }   // "badge" + "seuilBadge" facultatifs
```

## Types sans code (tout cours)

```json
{ "id": "…", "type": "qcm", "question": "…", "choix": ["a", "b", "c"], "bonne": 1, "notions": ["…"], "explication": "…" }
{ "type": "vf", "question": "…", "bonne": true }
{ "type": "ordre", "question": "Remets dans l'ordre", "items": ["1er", "2e", "3e"] }               // donné dans le bon ordre
{ "type": "tri", "question": "…", "categories": ["A", "B"], "items": [["texte", 0], ["texte", 1]] }
{ "type": "assoc", "question": "…", "paires": [["terme", "définition"], ["…", "…"]] }           // "erreurs" : même format
{ "type": "methode", "question": "…", "choix": ["map", "filter", "reduce"], "bonne": 0 }
```
Avec du code affiché mais non exécuté (tout langage) :
```json
{ "type": "predire", "question": "Qu'affiche ce code ?", "code": ["…"], "choix": ["…", "…"], "bonne": 0 }   // ou "reponse": "…" (+ "accepte": [])
{ "type": "pointer-code", "question": "Touche le paramètre", "code": ["function f(⟦x⟧) {", "}"] }        // "multi": true : plusieurs ⟦ ⟧
{ "type": "bug", "question": "…", "code": ["…", "…"], "ligne": 2, "choix": ["explication 1", "…"], "bonne": 0 }
{ "type": "parsons", "question": "…", "lignes": ["function f() {", "  return 1;", "}"], "distracteurs": ["  return;"] }
```
`mono: true` met les choix en police de code ; `ordreFixe: true` empêche de mélanger un QCM.

## Exercices de code (exécutés : module du langage ; exemple en JavaScript)

```json
{ "id": "…", "type": "ecrire", "question": "…", "depart": ["function f(nums) {", "  ", "}"],
  "donnees": { "nums": [3, 14] }, "prelude": ["const MAX = 10;"],
  "tests": { "fonction": "f",
             "cas": [ { "titre": "Données du cours", "args": [[3, 14]], "attendu": [6, 28] },
                      { "titre": "Tableau vide", "args": [[]], "attendu": [] } ],
             "interdit": ["for"], "obligatoire": ["map"] },
  "indices": ["léger", "précis", { "texte": "presque", "code": "return nums.map((___) => ___);" }],
  "solution": ["function f(nums) {", "  return nums.map((n) => n * 2);", "}"],
  "erreursTypiques": [ { "code": "…", "attendu": "echec", "diagnostic": "sans-return" } ],
  "explication": "…" }
```
- `trous` : `code` avec `___`, `solution` = valeurs des trous ; `corriger` : `depart` buggé, `solution` corrigée.
- Mode script (sans `fonction`) : cas avec `"sortie": ["ligne attendue"]` ou `"variables": { "total": 7 }`.
- `attendu` d'une erreur typique : `echec`, `erreur` ou `conseil` ; `diagnostic` : un id de la liste de `docs/format-contenu.md` § 6.
- Toujours un cas avec **d'autres données** que le cours, et un cas limite (vide, négatif…).

## Boss

```json
{ "id": "u05-b1", "titre": "…", "source": "TP 2, exercice 3", "notions": ["…"], "enonce": "L'énoncé du prof, tel quel.",
  "regles": ["contrainte du cours"], … champs d'un exercice « ecrire » (3 indices) … }

{ "id": "u05-b2", "titre": "…", "source": "…", "notions": ["…"], "enonce": "Le scénario.",
  "questions": [ 4 à 8 questions de tout type ], "seuil": 0.8 }      // étude de cas : cours sans code
```
Un boss reprend un exercice **qui s'exerce** (pas l'organisation d'un projet : le projet se met dans `config.json` → `projet`).

## Tester

```bash
python3 tools/valider-contenu.py                      # après chaque fichier
python3 tools/tester-exercices.py --unite u05         # chaque solution passe, chaque erreur typique échoue comme prévu
```

## Module interactif (js/interactif.js) — À UTILISER PARTOUT : le cours doit être un jeu, pas du texte

Référence vivante : `tools/exemples/interactif/unite.json` (chaque mécanique, testée). Tests : `python3 tools/tester-exercices.py --exemple interactif`.

### Schéma animé, pas à pas (carte ou fiche : clé `schema`)

```json
"schema": { "titre": "Une requête HTTPS", "largeur": 480, "hauteur": 240,
  "zones":  [ { "x": 250, "y": 20, "l": 220, "h": 200, "label": "Ton serveur", "couleur": "ok" } ],
  "noeuds": [ { "id": "c", "x": 60, "y": 120, "icone": "navigateur", "label": "Navigateur", "sous": "client" },
              { "id": "ng", "x": 310, "y": 120, "icone": "proxy", "label": "nginx", "couleur": "ok", "sous": ":443" },
              { "id": "app", "x": 420, "y": 120, "icone": "app", "label": "App", "couleur": "gold", "cache": true } ],
  "liens":  [ { "de": "c", "a": "ng", "label": "HTTPS" }, { "de": "ng", "a": "app", "style": "pointille" } ],
  "etapes": [ { "texte": "Le navigateur envoie **GET /**.", "de": "c", "a": "ng", "paquet": "GET /" },
              { "texte": "nginx transmet à l'app.", "de": "ng", "a": "app", "paquet": "GET /", "montre": ["app"] },
              { "texte": "Réponse.", "de": "app", "a": "c", "paquet": "200 OK", "couleur": "ok", "courbe": 0.25, "sous": { "app": "a répondu" } } ] }
```
- **Mobile d'abord** : `largeur` 480 (max 520), `hauteur` 180 à 300 ; nœuds (rayon 30) à ≥ 90 px d'écart horizontal, labels **courts** (1–2 mots), `sous` (petit texte en police de code : port, IP, chemin) très court. Marge ≥ 40 px aux bords.
- Une étape = une phrase courte (texte enrichi) + un **paquet** animé de `de` vers `a` (texte du paquet ≤ 16 caractères). `actifs` (sinon de + a) s'illuminent. `montre` : nœuds `cache: true` (ou `"zone:k"`) qui apparaissent à partir de cette étape. `sous` : change le petit texte d'un nœud. `courbe` (0.2–0.4) : trajet courbé (pour un retour). `couleur` : prim, ok, ko, gold, teal, muted.
- Icônes : pc, serveur, nuage, globe, annuaire (DNS), navigateur, bdd, conteneur, cadenas, cle, fichier, dossier, utilisateur, engrenage (processus), terminal, branche (git), depot, bouclier, routeur, proxy, app, horloge, baleine (Docker), image, courrier, puce (CPU), memoire, disque, tuyau, eclair, sablier. Ou un caractère/emoji court.
- `cache: [ids]` dans une étape cache de nouveau des nœuds montrés plus tôt (un processus qui se termine, un fichier supprimé).
- 4 à 10 étapes. Un schéma animé par notion visuelle (trajet réseau, handshake, git push, couches Docker, pipeline Unix, boot, DNS récursif…).

### Présentation adaptative (recommandée) : `schema.presentation`

Dans une carte ou une fiche, ajouter à `schema` une `presentation` : rendu HTML qui s'adapte à l'écran (pas de coordonnées), boutons ◀ / ↺ Début / Suivant ▶. Les données SVG ci-dessus restent (repli, et seules utilisées par les exercices cliquables `schema-pointer` / `schema-completer`, à ne pas migrer). Choisir la famille selon la notion :

| `type` | Pour | Éléments | Étape |
|---|---|---|---|
| `sequence` | qui parle à qui (SSH, HTTP, push, scp) | acteurs `label`, `sous` | `de`, `a` (indices ; égaux = action locale), `message` |
| `etats` | ce que contient chaque case après chaque commande (zones Git, flux, droits) | zones `label`, `sous` | `commande`, `valeurs` (une par zone, `\n` possible), `actifs` (indices) |
| `arbre` | dossiers, processus parents | `id`, `label`, `niveau` 0–5, `sous`, `icone` | `actif` (id), `commande`, `resultat` |
| `reseau` | une chaîne avec réglages (pare-feu, écoute) | composants ; `interrupteurs` | `valeurs`, `liens`, `actifs`, `succes`, `resultat`, `reglages` (chaque combinaison une fois) |
| `flux` | un pipeline | processus, `entree` ; `commande` globale | `valeurs` (null = en attente), `actifs`, `erreur` |

Facultatif dans la présentation : `statut` (badge de la case active, « Modifié à cette étape » par défaut ; arbre : « Tu es ici »), `legende` (arbre : titre de la zone résultat). Une même présentation sert la carte et la fiche de même titre. Le texte de la carte dit quoi regarder (« **Suivant ▶** pour avancer »), sans décrire de positions (« à gauche », « en haut »). Les graphes de commits et les cartes de lieux restent en SVG.

### Exercices sur schéma
```json
{ "id": "…", "type": "schema-pointer", "question": "Touche le composant qui termine le TLS", "schema": { "largeur": 480, "hauteur": 200, "noeuds": […], "liens": […] }, "bonnes": ["ng"], "multi": false, "notions": […], "explication": "…" }
{ "id": "…", "type": "schema-completer", "question": "Complète le schéma", "schema": { …, "noeuds": [ { "id": "p", "x": 240, "y": 90, "icone": "proxy", "label": "nginx", "trou": true }, … ] }, "intrus": ["DNS"], "notions": […], "explication": "…" }
```
`schema-completer` : chaque nœud `"trou": true` attend son `label` (labels des trous tous différents) ; `intrus` = étiquettes pièges.

### Terminal simulé (exercice `terminal`, et carte `terminal` = bac à sable)

Un petit Linux en mémoire : fichiers, droits, variables, tubes et redirections, git, ssh multi-machines, services, processus. L'élève tape de **vraies commandes** ; une liste d'**objectifs** se coche en direct.

```json
{ "id": "u03-l2-e4", "type": "terminal", "question": "Crée le dossier `site` et entre dedans", "enonce": "facultatif, texte enrichi",
  "etat": {
    "utilisateur": "eleve", "hote": "laptop", "cwd": "projets",              // cwd relatif au home (/home/eleve)
    "fichiers": { "notes.txt": ["ligne 1", "ligne 2"], "projets/": {}, "deploy.sh": { "contenu": ["#!/bin/bash", "echo \"OK\""], "mode": "644" },
                  "/etc/nginx/sites-available/default": { "contenu": "…", "proprio": "root" } },
    "env": { "PORT": "3000" }, "sudo": true, "groupes": ["eleve", "sudo"],
    "processus": [ { "pid": 4242, "user": "eleve", "cmd": "node app.js" } ],
    "services": { "todo": { "actif": false, "enable": false, "description": "Todo app" } },
    "machines": { "serveur": { "utilisateur": "john", "ip": "10.0.0.2", "motDePasse": false, "fichiers": { … }, "services": { … } } },
    "git": { "dossier": "projet", "commits": [ { "message": "Init", "fichiers": { "index.html": "<h1>Hi</h1>" } } ], "remotes": { "origin": "git@github.com:moi/projet.git" } },
    "depotsDistants": { "git@github.com:moi/projet.git": { "commits": {}, "branches": {} } },
    "sorties": [ { "commande": "^dig \\+short exemple\\.ch", "sortie": ["192.0.2.11"] }, { "commande": "^curl .*localhost:3000", "sortie": ["<h1>Hello</h1>"] } ],
    "accueil": ["Message affiché en gris au démarrage du terminal"]
  },
  "objectifs": [ { "texte": "Le dossier `~/site` existe", "existe": "site", "type": "d" }, { "texte": "Tu es dans `~/site`", "cwd": "site" } ],
  "solution": ["mkdir site", "cd site"],
  "indices": ["léger", "précis", "squelette : mkdir ___ && cd ___"], "notions": […], "explication": "…" }
```
- **Commandes simulées** : pwd cd ls(-l -a -h) tree mkdir(-p) touch cat echo(> >> |) head tail wc grep(-i -v -n -c) sort(-n -r) uniq(-c) rm(-r -f) rmdir mv cp(-r) chmod(octal et u+x, go-w, a=r) chown(root) sudo (sudo -i / exit, `sudo -l`, `sudo -u user cmd`, `sudo su -l user`) su(-l, -, -s ; sans sudo : échec d'authentification ; shell `nologin` : « This account is currently not available. ») whoami id(user) groups(user) useradd/adduser(-m -s -d -G --system) groupadd usermod(-a -G, -aG, -s) passwd(--lock) deluser(user groupe) userdel(-r) visudo hostname (`sudo hostname nom` le change) tee(-a, --append : `echo … | sudo tee -a fichier`) reboot (relit `/etc/hostname` et `/etc/fstab`, coupe la connexion SSH, ne garde que les services `enable`) fallocate mkswap swapon swapoff free(-h : le swap actif ou non ; `"swap": true` dans une machine) export unset env printenv VAR=x $VAR "$VAR" ~ * && || ; 2> 2>&1 >/dev/null `./script.sh` (affiche ses lignes `echo`) ssh user@hote [commande] (alias `Host` de `~/.ssh/config` avec `HostName` et `User`) ssh-keygen ssh-copy-id exit ps(aux) kill pkill sleep N & systemctl(status/start/stop/restart/enable/disable/is-active) history man clear ; **git** : init config clone status add rm(--cached) commit(-m -am --amend) log(--oneline) branch(-d refuse une branche non fusionnée, -D) checkout(-b) switch(-c) merge(ff, fusion, conflits) remote(add -v rm) push pull fetch diff(--cached) restore(--staged) ; `.gitignore` (noms, `*.log`, `dossier/`) respecté par status, add et l'objectif `propre`. **Travail à plusieurs** : `push` refusé `(fetch first)` (commit distant inconnu) ou `(non-fast-forward)` (connu mais pas inclus), `-u` (amont) ; `fetch` (lignes `a..b main -> origin/main`) ; `pull` = fetch + merge, refusé (`fatal: Besoin de spécifier comment réconcilier…`) si les histoires divergent sans `git config pull.rebase false` (`"gitConfig": {"pull.rebase": "false"}` dans l'état pour l'éviter) ; fusion **ligne par ligne** (conflit seulement si les deux côtés changent les mêmes lignes ; marqueurs `<<<<<<< HEAD` / `=======` / `>>>>>>> origin/main`), `status` pendant une fusion (chemins non fusionnés), `merge --abort`, `git add` marque résolu. `merge`/`pull` avec commit de fusion, `commit` sans `-m` (et `--amend` sans `-m`) **ouvrent nano** (vim si `EDITOR=vim`) : la solution continue par `"^X"` ; `--no-edit` ou `-m` l'évitent. `git graph` (= `log --oneline --all`), `log <réf>`, `log` affiche `Merge:` et l'auteur (`"auteur": "Alice <alice@example.com>"` sur un commit). **Clone fait plus tôt** : `"git": { "clone": url, "depuis": "5c0a0ed", "dossier": "guessit-ex", "commits": [{ "message", "fichiers" }], "modifies": { "server.js": "…" } }` (`modifies` : changements faits sur place, ni indexés ni validés) (le dépôt distant de `depotsDistants` a pu avancer : les collègues ont poussé ; `fichiers` d'un commit local = changements, `null` supprime). `git clone url dossier` accepte un dossier **vide** existant (droit d'écriture exigé : `dossier/.git: Permission non accordée`). `pull`/`merge` refusent si le commit change un fichier modifié sans commit (`error: Vos modifications locales … seraient écrasées`), sinon gardent les modifications locales. `ls -d` / `ls -ld` montrent le dossier lui-même. Objectifs git en plus : `distant` (la branche sur le dépôt distant contient un commit dont le message correspond à `motif`, ou égale la branche locale), `aJour` (branche = son amont), `contient` (`commit` dans l'histoire de la branche), `sansConflit` (pas de fusion en cours ni de marqueurs), `fusionEnCours`. `*` et `?` entre guillemets ne sont pas développés. **Réseau** : `ip address` (interfaces `lo` et `eth0`, adresse **privée** `"ipPrivee"`, défaut `10.0.0.4` ; `hostname -I` aussi), `ping [-c N] hôte`, `ss -tlpn` (sshd sur 22, resolver sur 53, + `"ecoute": [{"adresse": "127.0.0.1", "port": 5432, "processus": "postgres", "user"?, "http"?, "sites"?}]`, + services actifs avec `port` ; colonne Process avec sudo ou pour ses processus), `nc -zv -w 2 hôte port` (succeeded / `Connection refused` / `timed out`), `nc hôte port` (client) et `nc -l port` (serveur) : **mode connexion**, l'invite disparaît, chaque ligne est envoyée, `^C` (bouton ou Ctrl-C) ferme. Les hôtes : `"reseau": {"example.com": {"ip", "alias": [], "ports": {"80": "http", "3000": {"pair": "Bob", "dit": ["Hello", …], "premier": true}, "3001": null}, "sites": {"www.example.com": {"/": [html]}, "*": …}, "serveur", "ms", "ping": false}}` (port absent : `timed out` ; `null` : refusé ; une IP inconnue ne répond pas). Côté écoute : `"ncEntrant": {"3000": {"pair": "Alice", "ip", "dit": ["World"]}}` (le pair se connecte, puis répond une réplique après chaque ligne). En mode `http`, la requête tapée (ligne vide pour finir) reçoit `200 OK` / `404` / `400 Bad Request` (ligne de requête ou en-tête invalide, `Host` manquant en HTTP/1.1 ; ferme la connexion) selon `Host` et le chemin. Objectif `{"nc": false}` : connexion fermée. Une `solution` en tableau garde ses lignes vides (requête HTTP). **Comptes** : `/etc/passwd`, `/etc/group` et `/etc/shadow` (root:shadow, 640) générés (comptes système, utilisateur principal uid 1000) ; `"autresUtilisateurs": ["bob", {"nom": "zoe", "groupes": ["photo"], "shell": "/usr/sbin/nologin", "systeme": true}]` (dossiers personnels en 750, comme celui de l'utilisateur sauf `"homeMode": "755"`), `"umask": "002"` (défaut 022), `"sudoSansMotDePasse": false`. Les permissions des autres comptes utilisent leurs groupes de `/etc/group`.
- **Processus et tuyauterie** : `"terminaux": 2` (jusqu'à 3) ouvre des **onglets** « Terminal 1/2/3 », deux connexions au même serveur (chacune son shell, son PID, son `pts/N`, ses variables ; fichiers partagés) ; dans une `solution`, `"@2"` passe au Terminal 2. Processus de base générés (init PID 1, kthreadd, journald, systemd-resolved, sshd 888, rsyslogd, cron, et pour chaque session `sshd-session [priv]` → `sshd-session user@pts/k` → `-bash`) ; `"processus": [{ "pid", "ppid"? (défaut 1 ; `"shell"` = le bash du Terminal 1), "user", "cmd", "tty"? }]`. `ps` (ce terminal), `-f`, `-e`/`-A`, `-u user`, `--forest` (arbre `\_`), `aux` ; les commandes d'un tuyau se voient elles-mêmes (`ps -ef | grep sshd` montre `grep --color=auto sshd`). `sleep N` (N ≥ 30) et une sortie scénarisée avec `"premierPlan": {"processus": [{"cmd": "npm run dev"}, {"cmd": "sh -c …"}, …]}` (chaîne parent → enfant) **gardent la main** : l'invite disparaît jusqu'à `^C` (code 130) ; `sleep N &` passe en arrière-plan (`[1] pid`). Une sortie scénarisée peut dépendre de l'utilisateur : `"si": {"utilisateur": "root"}` (sudo). **Redirections** : `>` `>>` `1>` `2>` `2>>` `&>` `&>>` `2>&1` `1>&2` `>&2` `< f`, de gauche à droite, fichier créé **avant** la commande (`ls > f` voit `f`), écriture refusée sans droit (`bash: f: Permission non accordée`) ; here document `cat << EOF > f` (invite `> ` jusqu'au délimiteur). Codes de sortie (`$?`) réalistes : `grep` 0 / 1 / 2. Commandes : `grep -r` (erreurs `Permission non accordée` sur stderr, code 2), `cut -d X -f 1,3-4`, `fold -w N`, `tr` (`'[:upper:]' '[:lower:]'`, `-s`, `-d`, plages, `[[:punct:][:space:]]`), `find dossier -type f -name '*.txt'`, `sed 's/a/b/g'`, `ls -1`, `kill`, `pkill`. Objectif `processusAbsent`.
- **Éditeurs** : `nano fichier` ouvre un **vrai nano** dans le terminal (texte modifiable, `^X` → *Save modified buffer?* `y`/`n` → *File Name to Write* Entrée, `^O`, `^S`, `^K`/`^U`, `^C` annule ; boutons pour le téléphone ; droits respectés, `sudo nano` aussi) ; `vim`/`vi` ouvre un mini Vim (`i` insertion, `Esc`, `:q!`, `:q` refusé si modifié (E37), `:w`, `:wq`). Ne pas les scénariser avec `sorties`. Une vérification échoue tant qu'un éditeur est ouvert. Dans `solution`, une fois l'éditeur ouvert, chaque ligne est une touche : `"^X"`, `"y"`, `"⏎"`, `"Esc"`, `":q!"`, `"+ texte"` (ajoute une ligne à la fin), `"= texte"` (remplace tout, `\\n` entre les lignes). Ex. : `["nano a.txt", "+ pain", "^X", "y", "⏎"]`.
- **Tout le reste** (dig, curl, docker, nginx -t, certbot, npm, node, apt, ip, ss, journalctl…) : à scénariser avec `sorties` (regex sur la ligne tapée → lignes affichées ; `"erreur": true` ; `"si": { "service": "postgresql", "actif": true }` (ou `"existe"` / `"absent"` : un chemin) pour une sortie qui dépend de l'état, la première qui convient gagne ; `"effet": { "machine": "serveur" (facultatif), "ecrire": { "chemin": ["…"] }, "supprimer": ["chemin"], "service": { "nom": { "actif": true } }, "processus": [{ "pid": 5, "user": "john", "cmd": "node app.js" }], "env": {…}, "ecoute": [{ "adresse", "port", "processus", "user", "pid" }] }`). `"si": {"utilisateur": "postgres"}` vaut pour `sudo -u postgres cmd` (`"root"` : sudo). `"premierPlan": {…, "ecoute": [{"adresse": "*", "port": 3000, "processus": "node-MainThread"}]}` : le port est pris tant que la commande tourne (`^C` ou `kill` le libère ; `ss` affiche `*:*`). `sudo -E` est accepté. Un dépôt distant peut avoir `"hook": { …effet… }` exécuté à chaque `git push` (déploiement automatique). Ou `"refus": ["ERROR: Permission to $URL denied to bob.", "fatal: …"]` : chaque push est refusé avec ces lignes (pas collaborateur, mauvais dépôt).
- **Objectifs** (vérifiés sur la machine de départ, sauf `"machine": "serveur"` ; `cwd` sur la machine courante) : `cwd`, `existe` (+`type` d/f), `absent`, `contenu` (+`contient` regex, `^`/`$` = début/fin de ligne | `egal`), `mode` (+`valeur` "750"), `proprio` (+`valeur`, `groupe`), `commande` (regex sur une commande tapée), `sortie` (regex sur une ligne affichée), `env` (+`valeur`), `hote`, `utilisateur`, `processusAbsent`, `service` (+`actif`, `enable`), `git` : `depot` | `commits` (+`min`) | `branche` (+`nom`) | `head` (+`nom`) | `propre` | `suivi`/`indexe` (+`fichier`) | `pousse` (+`branche`) | `fusion` | `message` (+`motif`).
- Préfère les objectifs d'**état** (fichier, dossier, droits, branche) aux objectifs `commande` : plusieurs chemins mènent au but. `"graphe": true` affiche le graphe git (automatique si `etat.git`).
- Échec = « Reprendre le terminal » (l'état est gardé), indices, « Passer » après 3 essais. Jamais la solution affichée.
- Carte bac à sable : `"terminal": { …état…, "suggestions": ["ls -l", "cat notes.txt | wc -l"], "objectifs": [facultatif] }` : les suggestions se tapent d'un toucher. Mets-en dans presque chaque leçon pratique.

### Widgets et exercices de manipulation
```json
carte : { "titre": "…", "texte": "…", "widget": "permissions", "mode": "644", "fichier": "index.html" }    // grille rwx qui affiche ls -l, l'octal, la commande chmod
carte : { "titre": "…", "texte": "…", "widget": "binaire", "valeur": 65, "gris": true, "couleur": true }   // 8 bits cliquables : décimal, hexa, ASCII (+ niveau de gris, couleur 8 bits R3 V3 B2)
carte : { "titre": "…", "texte": "…", "widget": "portes", "mode": "et" | "xor" | "additionneur" }        // interrupteurs A et B, lampes (somme = XOR, retenue = ET)
carte : { "titre": "…", "texte": "…", "widget": "machine", "memoire": [16 cases : nombres ou "LOAD 14"], "programme": 9 }   // la machine 8 bits du 411 : PC, registre d'instruction, accumulateur, fil zéro, horloge ; boutons Tic / 1 instruction / Jusqu'au bout
{ "id": "…", "type": "permissions", "question": "Règle `rwxr-x---`", "attendu": "750", "depart": "644", "cache": "octal" | "symbolique", "fichier": "app.sh", "dossier": false, "notions": […], "explication": "…" }
{ "id": "…", "type": "binaire", "question": "Code **42**", "attendu": 42, "depart": 0, "lectures": ["decimal", "hex", "ascii", "gris", "couleur"], "modele": "gris" | "couleur" | "ascii", "notions": […], "explication": "…" }
{ "id": "…", "type": "portes", "question": "Somme 0, retenue 1", "mode": "additionneur", "attendu": { "somme": 0, "retenue": 1 }, "depart": [1, 1] }   // ou { "lampe": 1 } en mode et / xor
{ "id": "…", "type": "machine", "question": "Complète la boucle", "memoire": [16 cases], "programme": 9, "trous": [6, 7], "choix": ["JUMP 0", "JUMPZ 8", …], "attendu": { "14": 15 }, "solution": { "6": "JUMPZ 8", "7": "JUMP 0" } }
```
`binaire` : `lectures` = ce qui s'affiche pendant qu'on joue (défaut : rien, il faut calculer) ; `modele` montre la cible comme une nuance ou un caractère. `machine` : instructions `LOAD x` `STORE x` `ADD x` `SUB x` `JUMP x` `JUMPZ x` `HALT` (4 bits d'opération, 4 d'adresse) ; l'élève choisit le contenu des `trous` parmi `choix`, peut faire tourner la machine, et c'est juste si elle s'arrête avec les valeurs `attendu` (une boucle sans fin est signalée). Sorties scénarisées du terminal : `"stderr": true` (lignes sur stderr, pas en rouge, code 0 : le bilan de `time`), `"code": n`.
