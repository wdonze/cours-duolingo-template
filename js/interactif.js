"use strict";
/* =====================================================================
   Module « interactif » : schémas animés, terminal Linux simulé (avec git et ssh), widgets.
   Chargé après questions.js. Tout est piloté par le contenu (JSON) :
   - carte ou fiche : "schema": {…}  → schéma animé, pas à pas (◀ ▶, lecture automatique)
   - carte : "terminal": {…}        → bac à sable de terminal (suggestions cliquables, objectifs facultatifs)
   - carte : "widget": "permissions" | "binaire" | "portes" | "machine" (+ "mode" / "valeur" / "memoire")
   - exercices : "terminal", "schema-pointer", "schema-completer", "permissions", "binaire", "portes", "machine"
   Voir docs/format-contenu.md § « Module interactif ».
   ===================================================================== */

/* ---------------- icônes des schémas (24×24, trait = currentColor) ---------------- */
const ICO = {
  pc:`<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M1 20h22M9 16l-1 4M15 16l1 4"/>`,
  serveur:`<rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><circle cx="8" cy="6.5" r=".9" fill="currentColor"/><circle cx="8" cy="17.5" r=".9" fill="currentColor"/><path d="M12 6.5h5M12 17.5h5"/>`,
  nuage:`<path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4.75 4.75 0 0 1 .5 9.5z"/>`,
  globe:`<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>`,
  annuaire:`<path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z"/><path d="M5 19a2 2 0 0 1 2-2h12"/><path d="M9 7h6M9 10h4"/>`,
  navigateur:`<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20"/><circle cx="5.5" cy="6.5" r=".8" fill="currentColor"/><circle cx="8.5" cy="6.5" r=".8" fill="currentColor"/>`,
  bdd:`<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>`,
  conteneur:`<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>`,
  cadenas:`<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.4" fill="currentColor"/>`,
  cle:`<circle cx="7.5" cy="14.5" r="4.5"/><path d="M11 11l9-9M16 6l3 3M14 8l2 2"/>`,
  fichier:`<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v5h5M9 13h7M9 17h7"/>`,
  dossier:`<path d="M3 6a1 1 0 0 1 1-1h5l2 2.5h9a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>`,
  utilisateur:`<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>`,
  engrenage:`<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>`,
  terminal:`<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 9l3 3-3 3M12 15h5"/>`,
  branche:`<circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="8" r="2.2"/><path d="M6 7.2v9.6M18 10.2c0 4-6 3-11 6.5"/>`,
  depot:`<path d="M5 4a2 2 0 0 1 2-2h12v16H7a2 2 0 0 0-2 2z"/><path d="M5 20a2 2 0 0 0 2 2h12v-4M9 6h6"/>`,
  bouclier:`<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>`,
  routeur:`<rect x="2" y="13" width="20" height="7" rx="2"/><path d="M6 16.5h.01M10 16.5h.01M8 13V9M16 13V9M5 6a10 10 0 0 1 14 0M8 8.5a5.5 5.5 0 0 1 8 0"/>`,
  proxy:`<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 9h8l-2.5-2.5M17 15H9l2.5 2.5"/>`,
  app:`<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13.5 7l-3 10"/>`,
  horloge:`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
  baleine:`<path d="M2 13h17c2 0 3-1.5 3-3-1 .5-2 .5-3 0 0 6-5 10-11 10-3.5 0-6-3-6-7z"/><rect x="5" y="9" width="3" height="3"/><rect x="8.5" y="9" width="3" height="3"/><rect x="12" y="9" width="3" height="3"/><rect x="8.5" y="5.5" width="3" height="3"/>`,
  image:`<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>`,
  courrier:`<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 7l10 7 10-7"/>`,
  puce:`<rect x="6" y="6" width="12" height="12" rx="1.5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>`,
  memoire:`<rect x="2" y="7" width="20" height="10" rx="1.5"/><path d="M6 7v10M10 7v10M14 7v10M18 7v10"/>`,
  disque:`<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M17 6l-3.5 4"/>`,
  tuyau:`<path d="M2 9h8v6H2zM14 9h8v6h-8zM10 12h4"/>`,
  eclair:`<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>`,
  sablier:`<path d="M6 2h12M6 22h12M7 2c0 6 10 6 10 10S7 16 7 22M17 2c0 6-10 6-10 10s10 4 10 10"/>`
};
const icoSVG = (nom, taille = 24) => ICO[nom] ? `<svg viewBox="0 0 24 24" width="${taille}" height="${taille}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[nom]}</svg>` : "";
const SCH_COUL = { prim:"var(--prim)", ok:"var(--ok)", ko:"var(--ko)", gold:"var(--gold-deep)", teal:"var(--teal)", muted:"var(--muted)" };
const coul = c => SCH_COUL[c] || SCH_COUL.prim;

/* ---------------- schéma : dessin ---------------- */
/* def : { largeur, hauteur, noeuds:[{id,x,y,icone,label,sous,couleur,cache,trou,etiquette:"haut" (texte au-dessus du rond)}], liens:[{de,a,label,style:"pointille",couleur,courbe}], zones:[{x,y,l,h,label,couleur}] }
   opts : { cliquable, etiquettes:{id→texte} (schéma à compléter), visibles:Set } */
let schCompteur = 0;
function schemaSVG(def, opts = {}){
  const marker = "sch-fl-" + (++schCompteur);
  const W = def.largeur || 480, H = def.hauteur || 240;
  const N = Object.fromEntries((def.noeuds || []).map(n => [n.id, n]));
  const vis = n => !n.cache || opts.visibles?.has(n.id);
  const r = def.rayon || 30;
  const zones = (def.zones || []).map((z, k) => `<g class="sch-zone ${z.cache && !opts.visibles?.has("zone:" + k) ? "sch-off" : ""}" data-zone="${k}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}" rx="14" fill="${coul(z.couleur || "muted")}" fill-opacity=".07" stroke="${coul(z.couleur || "muted")}" stroke-width="2" stroke-dasharray="6 5"/>${z.label ? `<text x="${z.x + 12}" y="${z.y + 20}" class="sch-zl" fill="${coul(z.couleur || "muted")}">${esc(z.label)}</text>` : ""}</g>`).join("");
  const liens = (def.liens || []).map((l, k) => {
    const a = N[l.de], b = N[l.a]; if (!a || !b) return "";
    const off = !(vis(a) && vis(b)) ? "sch-off" : "";
    const d = cheminLien(a, b, l.courbe || 0, l.fleche ? r : 0);
    const mx = (a.x + b.x) / 2 + (l.courbe ? -(b.y - a.y) * l.courbe * .5 : 0), my = (a.y + b.y) / 2 + (l.courbe ? (b.x - a.x) * l.courbe * .5 : 0);
    return `<g class="sch-lien ${off}" data-lien="${k}"><path d="${d}" fill="none" stroke="${coul(l.couleur || "muted")}" stroke-width="2.5" ${l.style === "pointille" ? `stroke-dasharray="6 6"` : ""} ${l.fleche ? `marker-end="url(#${marker})"` : ""} opacity=".55"/>${l.label ? `<text x="${mx}" y="${my - 6}" class="sch-ll">${esc(l.label)}</text>` : ""}</g>`;
  }).join("");
  const noeuds = (def.noeuds || []).map(n => {
    const c = coul(n.couleur || "prim");
    const lab = opts.etiquettes ? opts.etiquettes[n.id] : null;
    const trou = n.trou && opts.etiquettes !== undefined;
    const texte = trou ? (lab ?? "?") : n.label;
    const forme = n.forme === "rect" ? `<rect x="${n.x - r * 1.3}" y="${n.y - r * .9}" width="${r * 2.6}" height="${r * 1.8}" rx="12" class="sch-fond" stroke="${c}"/>` : `<circle cx="${n.x}" cy="${n.y}" r="${r}" class="sch-fond" stroke="${c}"/>`;
    return `<g class="sch-noeud ${vis(n) ? "" : "sch-off"} ${trou ? "sch-trou" : ""} ${opts.cliquable || trou ? "sch-clic" : ""}" data-n="${esc(n.id)}" ${opts.cliquable || trou ? `tabindex="0" role="button" aria-label="${esc(trou ? "Case à compléter" + (lab ? " : " + lab : "") : n.label || n.id)}"` : ""} style="--c:${c}">
      ${forme}
      ${trou ? `<text x="${n.x}" y="${n.y + 7}" class="sch-q" fill="${c}">${lab ? "✓" : "?"}</text>` : n.icone && ICO[n.icone] ? `<g transform="translate(${n.x - 14} ${n.y - 14})" style="color:${c}"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICO[n.icone]}</svg></g>` : `<text x="${n.x}" y="${n.y + 7}" class="sch-em"${[...(n.icone || "")].length > 2 && /^[\x20-\x7e]+$/.test(n.icone) ? ` style="font-size:${Math.max(11, Math.round(64 / [...n.icone].length))}px" dy="-2"` : ""}>${esc(n.icone || "")}</text>`}
      ${texte ? `<text x="${n.x}" y="${n.etiquette === "haut" ? n.y - r - (n.sous && !trou ? 22 : 8) : n.y + r + 18}" class="sch-nl ${trou ? "sch-nl-trou" : ""}">${esc(texte)}</text>` : ""}
      ${n.sous && !trou ? `<text x="${n.x}" y="${n.etiquette === "haut" ? n.y - r - 8 : n.y + r + 33}" class="sch-ns" data-sous="${esc(n.id)}">${esc(n.sous)}</text>` : ""}
    </g>`;
  }).join("");
  return `<svg class="sch-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(def.titre || "Schéma")}"><defs><marker id="${marker}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0l10 5-10 5z" fill="var(--muted)"/></marker></defs>${zones}${liens}${noeuds}<g class="sch-paquets"></g></svg>`;
}
function cheminLien(a, b, courbe, retrait = 0){
  if (retrait) {
    // L'extrémité doit rester visible à l'extérieur de l'icône.
    const dx = b.x - a.x, dy = b.y - a.y, distance = Math.hypot(dx,dy);
    const d = Math.min(retrait + 5, distance / 3);
    if (distance) {
      a = {...a, x:a.x + dx / distance * d, y:a.y + dy / distance * d};
      b = {...b, x:b.x - dx / distance * d, y:b.y - dy / distance * d};
    }
  }
  if (!courbe) return `M${a.x} ${a.y}L${b.x} ${b.y}`;
  const cx = (a.x + b.x) / 2 - (b.y - a.y) * courbe, cy = (a.y + b.y) / 2 + (b.x - a.x) * courbe;
  return `M${a.x} ${a.y}Q${cx} ${cy} ${b.x} ${b.y}`;
}

/* ---------------- schéma animé, pas à pas ---------------- */
/* étapes : [{ texte, de, a, paquet:"texte", couleur, actifs:[ids], montre:[ids | "zone:k"], cache:[ids] (de nouveau caché), sous:{id:"nouveau sous-titre"}, retour:true }] */
/* ---------------- présentations pédagogiques (HTML adaptatif) ----------------
   Optionnelles, sur les fiches/cartes uniquement : le SVG historique reste disponible
   pour les exercices et pour les contenus non migrés. Voir docs/schemas-pilotes.md. */
const PRESENTATIONS_SCHEMA = new Set(["arbre", "sequence", "etats", "reseau", "flux"]);
const schTexte = t => esc(t ?? "");
const schCode = t => '<code>' + schTexte(t) + '</code>';
const schBloc = (titre, sous, contenu, actif = false) =>
  '<div class="schp-bloc' + (actif ? ' schp-actif' : '') + '"><strong>' + schTexte(titre) +
  '</strong>' + (sous ? '<small>' + schTexte(sous) + '</small>' : '') + contenu + '</div>';
const schFleche = (texte, inverse = false) =>
  '<div class="schp-fleche"><span aria-hidden="true">' + (inverse ? '←' : '→') +
  '</span> ' + schTexte(texte) + '</div>';

function schemaPresentationCorps(p, k){
  const e = p.etapes[k], elements = p.elements;
  if (p.type === "arbre"){
    return '<ul class="schp-arbre" aria-label="Arborescence des fichiers">' + elements.map(n =>
      '<li data-actif="' + (n.id === e.actif) + '" style="--niveau:' + Math.min(5, Math.max(0, Number(n.niveau) || 0)) + '">' +
      (icoSVG(n.icone || "dossier", 19) || '') + '<span>' + schTexte(n.label) + (n.sous ? ' <small>' + schTexte(n.sous) + '</small>' : '') + '</span>' +
      (n.id === e.actif ? '<strong class="schp-statut">' + schTexte(e.statut || p.statut || "Tu es ici") + '</strong>' : '') + '</li>').join('') +
      '</ul><div class="schp-terminal"><code>$ ' + schTexte(e.commande) + '</code><small>' + schTexte(p.legende || "Répertoire courant") + '</small><code>' +
      schTexte(e.resultat) + '</code></div>';
  }
  if (p.type === "sequence"){
    return '<div class="schp-acteurs">' + elements.map(n => schBloc(n.label, n.sous, '')).join('') + '</div>' +
      '<ol class="schp-sequence" aria-label="Échanges dans le temps">' + p.etapes.slice(0, k + 1).map((s, i) =>
        '<li' + (i === k ? ' aria-current="step"' : '') + '><span class="schp-num">' + (i + 1) + '</span><div><strong>' +
        schTexte(elements[s.de].label) + (s.de === s.a ? ' · action locale' : ' → ' + schTexte(elements[s.a].label)) +
        '</strong><span>' + schTexte(s.message) + '</span></div></li>').join('') + '</ol>';
  }
  if (p.type === "etats"){
    return '<div class="schp-terminal"><code>' + schTexte(e.commande) + '</code></div><div class="schp-etats">' +
      elements.map((n, i) => schBloc(n.label, n.sous, '<code class="schp-valeur' +
      (p.etapes.some(x => /\n/.test(x.valeurs[i] || "") || String(x.valeurs[i] || "").length > 12) ? ' schp-valeur-longue' : '') +
      '">' + schTexte(e.valeurs[i]) + '</code>' +
      (e.actifs.includes(i) ? '<span class="schp-statut">' + schTexte(p.statut || "Modifié à cette étape") + '</span>' : ''), e.actifs.includes(i))).join('') + '</div>';
  }
  if (p.type === "reseau"){
    return '<div class="schp-reseau">' + elements.map((n, i) =>
      (i ? schFleche(e.liens[i - 1]) : '') + schBloc(n.label, n.sous, '<strong class="schp-etat-texte">' +
      schTexte(e.valeurs[i]) + '</strong>', e.actifs.includes(i))).join('') + '</div>' +
      '<div class="schp-resultat" data-succes="' + e.succes + '"><strong>' + schTexte(e.resultat) + '</strong></div>';
  }
  if (p.type === "flux"){
    return '<div class="schp-terminal"><code>' + schTexte(p.commande) + '</code></div><div class="schp-flux">' +
      elements.map((n, i) => (i ? schFleche(n.entree) : '') + schBloc(n.label, n.sous,
        e.valeurs[i] == null ? '<span class="schp-attente">En attente</span>' :
        '<pre class="schp-donnees">' + schTexte(e.valeurs[i]) + '</pre>', e.actifs.includes(i))).join('') + '</div>' +
      (e.erreur ? '<div class="schp-resultat" data-succes="false"><strong>stderr → écran (hors du tube)</strong><pre class="schp-donnees">' +
        schTexte(e.erreur) + '</pre></div>' : '');
  }
  return "";
}
function schemaPresentation(def){
  const p = def.presentation, etapes = p.etapes;
  const interactif = p.type === "reseau" && Array.isArray(p.interrupteurs);
  const el = h('<section class="schema schp" data-presentation="' + esc(p.type) + '" data-n-etapes="' + etapes.length + '">' +
    '<h4 class="sch-titre">' + icoSVG("eclair", 18) + esc(def.titre || "Schéma") + '</h4>' +
    (interactif ? '<fieldset class="schp-interrupteurs"><legend>Teste les réglages</legend>' + p.interrupteurs.map((label,i) =>
      '<label><input type="checkbox" data-interrupteur="' + i + '"> ' + esc(label) + '</label>').join('') + '</fieldset>' : '') +
    '<div class="schp-corps"></div><div class="sch-recit" role="status" aria-live="polite"><span class="sch-num"></span><div class="rich"></div></div>' +
    '<div class="schp-nav"><button type="button" class="btn small ghost" data-p aria-label="Étape précédente">◀</button><button type="button" class="btn small ghost" data-rejouer aria-label="Revenir à la première étape">↺ Début</button><button type="button" class="btn small" data-s aria-label="Étape suivante">Suivant ▶</button></div></section>');
  let k = 0;
  const aller = indice => {
    k = Math.max(0, Math.min(etapes.length - 1, indice));
    el.dataset.etape = String(k);
    el.querySelector(".schp-corps").innerHTML = schemaPresentationCorps(p, k);
    el.querySelector(".sch-num").textContent = (k + 1) + "/" + etapes.length;
    el.querySelector(".sch-recit .rich").innerHTML = rich(etapes[k].texte);
    el.querySelector("[data-p]").disabled = k === 0;
    el.querySelector("[data-s]").disabled = k === etapes.length - 1;
    if (interactif) el.querySelectorAll("[data-interrupteur]").forEach((input,i) => { input.checked = etapes[k].reglages[i]; });
  };
  el.querySelector("[data-p]").addEventListener("click", () => aller(k - 1));
  el.querySelector("[data-s]").addEventListener("click", () => aller(k + 1));
  el.querySelector("[data-rejouer]").addEventListener("click", () => aller(0));
  if (interactif) el.querySelectorAll("[data-interrupteur]").forEach(input => input.addEventListener("change", () => {
    const reg = Array.from(el.querySelectorAll("[data-interrupteur]"), c => c.checked);
    const cible = etapes.findIndex(s => s.reglages.every((v,i) => v === reg[i]));
    aller(cible < 0 ? k : cible);
  }));
  aller(0);
  return el;
}

function schemaAnime(def){
  if (def.presentation && PRESENTATIONS_SCHEMA.has(def.presentation.type) && def.presentation.etapes?.length) return schemaPresentation(def);
  const etapes = def.etapes || [];
  const visibles = new Set();
  const el = h(`<div class="schema" data-n-etapes="${etapes.length}">${def.titre ? `<div class="sch-titre">${icoSVG("eclair", 18)}${esc(def.titre)}</div>` : ""}<div class="sch-cadre"></div>${etapes.length ? `<div class="sch-recit" aria-live="polite"></div><div class="sch-nav"><button type="button" class="btn small ghost" data-p aria-label="Étape précédente">◀</button><div class="sch-points">${etapes.map((_, k) => `<button type="button" class="sch-pt" data-k="${k}" aria-label="Étape ${k + 1}"></button>`).join("")}</div><button type="button" class="btn small" data-s aria-label="Étape suivante">▶</button><button type="button" class="btn small ghost" data-auto aria-label="Lecture automatique">⏵ Auto</button></div>` : ""}</div>`);
  const cadre = el.querySelector(".sch-cadre");
  let k = -1, auto = null, anim = null;
  const dessiner = () => { cadre.innerHTML = schemaSVG(def, { visibles }); };
  const N = Object.fromEntries((def.noeuds || []).map(n => [n.id, n]));
  const aller = (cible, animer = true) => {
    if (!etapes.length) return;
    cible = Math.max(0, Math.min(etapes.length - 1, cible));
    visibles.clear();
    const sous = {};
    for (let i = 0; i <= cible; i++) { (etapes[i].montre || []).forEach(x => visibles.add(x)); (etapes[i].cache || []).forEach(x => visibles.delete(x)); Object.assign(sous, etapes[i].sous || {}); }
    k = cible; dessiner();
    const e = etapes[k];
    cancelAnimationFrame(anim);
    if (e.de && e.a && N[e.de] && N[e.a]) {
      const svg = cadre.querySelector("svg.sch-svg");
      const marque = svg.querySelector("marker").id;
      svg.querySelector(".sch-paquets").insertAdjacentHTML("beforebegin",
        `<path class="sch-trajet-actif" d="${cheminLien(N[e.de],N[e.a],e.courbe || 0,def.rayon || 30)}" fill="none" stroke="${coul(e.couleur || "prim")}" stroke-width="3" marker-end="url(#${marque})" />`);
    }
    for (const [id, t] of Object.entries(sous)) { const s = cadre.querySelector(`[data-sous="${CSS.escape(id)}"]`); if (s) s.textContent = t; else { const n = N[id]; if (n) { const g = cadre.querySelector(`[data-n="${CSS.escape(id)}"]`); if (n.etiquette === "haut") g?.querySelector(".sch-nl")?.setAttribute("y", n.y - (def.rayon || 30) - 22); g?.insertAdjacentHTML("beforeend", `<text x="${n.x}" y="${n.etiquette === "haut" ? n.y - (def.rayon || 30) - 8 : n.y + (def.rayon || 30) + 33}" class="sch-ns">${esc(t)}</text>`); }; } }
    (e.actifs || [e.de, e.a].filter(Boolean)).forEach(id => cadre.querySelector(`[data-n="${CSS.escape(id)}"]`)?.classList.add("sch-actif"));
    el.querySelector(".sch-recit").innerHTML = `<span class="sch-num">${k + 1}/${etapes.length}</span><div class="rich">${rich(e.texte || "")}</div>`;
    el.querySelectorAll(".sch-pt").forEach((b, i) => { b.classList.toggle("on", i === k); b.classList.toggle("vu", i < k); });
    el.querySelector("[data-p]").disabled = k === 0;
    el.querySelector("[data-s]").disabled = k === etapes.length - 1;
    if (e.de && e.a && N[e.de] && N[e.a]) lancerPaquet(e, animer);
  };
  const lancerPaquet = (e, animer) => {
    cancelAnimationFrame(anim);
    const g = cadre.querySelector(".sch-paquets"), a = N[e.de], b = N[e.a];
    const c = coul(e.couleur || "prim");
    const txt = e.paquet || "";
    const w = Math.max(26, txt.length * 7.4 + 18);
    g.innerHTML = `<g class="sch-paquet"><rect x="${-w / 2}" y="-13" width="${w}" height="26" rx="13" fill="${c}"/>${txt ? `<text y="5" class="sch-pq">${esc(txt)}</text>` : ""}</g>`;
    const p = g.firstElementChild;
    const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches || !animer;
    const courbe = e.courbe || 0;
    const pos = t => { if (!courbe) return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t]; const cx = (a.x + b.x) / 2 - (b.y - a.y) * courbe, cy = (a.y + b.y) / 2 + (b.x - a.x) * courbe; return [(1 - t) ** 2 * a.x + 2 * (1 - t) * t * cx + t * t * b.x, (1 - t) ** 2 * a.y + 2 * (1 - t) * t * cy + t * t * b.y]; };
    if (reduit) { const [x, y] = pos(1); p.setAttribute("transform", `translate(${x} ${y - 30})`); return; }
    const t0 = performance.now(), D = e.duree || 1100;
    const pas = now => { const t = Math.min(1, (now - t0) / D), ease = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; const [x, y] = pos(ease); p.setAttribute("transform", `translate(${x} ${y - (t === 1 ? 30 : 0) * 1})`); if (t < 1) anim = requestAnimationFrame(pas); else cadre.querySelector(`[data-n="${CSS.escape(e.a)}"]`)?.classList.add("sch-recoit"); };
    anim = requestAnimationFrame(pas);
  };
  const stopAuto = () => { clearTimeout(auto); auto = null; const b = el.querySelector("[data-auto]"); if (b) b.textContent = "⏵ Auto"; };
  el.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.p !== undefined) { stopAuto(); aller(k - 1); }
    else if (b.dataset.s !== undefined) { stopAuto(); aller(k + 1); }
    else if (b.dataset.k !== undefined) { stopAuto(); aller(+b.dataset.k); }
    else if (b.dataset.auto !== undefined) {
      if (auto) return stopAuto();
      if (k >= etapes.length - 1) aller(0);
      b.textContent = "⏸ Pause";
      const avancer = () => {
        const e = etapes[k];
        auto = setTimeout(() => { if (!el.isConnected || k >= etapes.length - 1) return stopAuto(); aller(k + 1); avancer(); },
          Math.max(4200, Math.min(12000, (e.texte || "").length * 45), (e.duree || 1100) + 1200));
      };
      avancer();
    }
  });
  dessiner();
  if (etapes.length) aller(0, false);
  return el;
}

/* ---------------- exercices sur schéma ---------------- */
/* « schema-pointer » : touche le (ou les) composant(s) : "schema": {…}, "bonnes": ["nginx"], "multi": true */
Q["schema-pointer"] = (q, onChange) => {
  const el = h(`<div class="schema"><div class="sch-cadre">${schemaSVG(q.schema, { cliquable:true })}</div><p class="note">${q.multi ? "Touche tous les bons composants." : "Touche le bon composant."}</p></div>`);
  const sel = new Set(); let verrou = false;
  const basculer = g => {
    if (verrou || !g) return; const id = g.dataset.n;
    if (q.multi) { sel.has(id) ? sel.delete(id) : sel.add(id); } else { sel.clear(); sel.add(id); }
    el.querySelectorAll(".sch-noeud").forEach(x => x.classList.toggle("sch-choisi", sel.has(x.dataset.n)));
    onChange();
  };
  el.addEventListener("click", e => basculer(e.target.closest(".sch-clic")));
  el.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.closest?.(".sch-clic")) { e.preventDefault(); e.stopPropagation(); basculer(e.target.closest(".sch-clic")); } });
  const noms = id => q.schema.noeuds.find(n => n.id === id)?.label || id;
  return { el, ready:() => sel.size > 0,
    resoudre(){ sel.clear(); q.bonnes.forEach(b => sel.add(b)); el.querySelectorAll(".sch-noeud").forEach(x => x.classList.toggle("sch-choisi", sel.has(x.dataset.n))); onChange(); },
    check(){ verrou = true; const ok = sameSet([...sel], q.bonnes);
      el.querySelectorAll(".sch-noeud").forEach(x => { const id = x.dataset.n; if (q.bonnes.includes(id)) x.classList.add("sch-ok"); else if (sel.has(id)) x.classList.add("sch-ko"); });
      return { ok, answer: q.bonnes.map(noms).join(", ") }; } };
};
/* « schema-completer » : des nœuds "trou": true, à étiqueter avec les étiquettes proposées ("label" du nœud = la bonne) ; "intrus": ["…"] */
Q["schema-completer"] = (q, onChange) => {
  const trous = q.schema.noeuds.filter(n => n.trou);
  const etiq = shuffle([...trous.map(n => n.label), ...(q.intrus || [])]);
  const pose = {}; let sel = null, verrou = false;
  const el = h(`<div class="schema"><div class="sch-cadre"></div><div class="pool sch-pool"></div><p class="note">Touche une étiquette, puis la case « ? » du schéma où elle va.</p></div>`);
  const draw = () => {
    el.querySelector(".sch-cadre").innerHTML = schemaSVG(q.schema, { etiquettes: pose });
    const prises = Object.values(pose);
    el.querySelector(".sch-pool").innerHTML = etiq.map((t, k) => `<button type="button" class="chip ${sel === k ? "picked" : ""} ${prises.includes(t) ? "used" : ""}" data-e="${k}">${esc(t)}</button>`).join("");
  };
  const poser = id => { if (verrou) return; if (sel === null) { if (pose[id] !== undefined) { delete pose[id]; draw(); onChange(); } return; } for (const [k, v] of Object.entries(pose)) if (v === etiq[sel]) delete pose[k]; pose[id] = etiq[sel]; sel = null; draw(); onChange(); };
  el.addEventListener("click", e => {
    if (verrou) return;
    const c = e.target.closest(".chip"); if (c) { const k = +c.dataset.e; sel = sel === k ? null : k; draw(); return; }
    const g = e.target.closest(".sch-trou"); if (g) poser(g.dataset.n);
  });
  el.addEventListener("keydown", e => { const g = e.target.closest?.(".sch-trou"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); poser(g.dataset.n); } });
  draw();
  return { el, ready:() => trous.every(n => pose[n.id] !== undefined),
    resoudre(){ trous.forEach(n => pose[n.id] = n.label); draw(); onChange(); },
    check(){ verrou = true; let ok = true;
      trous.forEach(n => { const bon = pose[n.id] === n.label; if (!bon) ok = false; const g = el.querySelector(`[data-n="${CSS.escape(n.id)}"]`); g.classList.add(bon ? "sch-ok" : "sch-ko"); const t = g.querySelector(".sch-nl"); if (t) t.textContent = bon ? n.label : `${pose[n.id]} ✗`; });
      return { ok, answer: trous.map(n => n.label).join(" · ") }; } };
};

/* ---------------- permissions Unix ---------------- */
const QUI = [["u", "propriétaire"], ["g", "groupe"], ["o", "autres"]], DROITS = [["r", "lire", 4], ["w", "écrire", 2], ["x", "exécuter", 1]];
const octalDe = bits => bits.map(t => t.reduce((s, b, i) => s + (b ? DROITS[i][2] : 0), 0)).join("");
const symboliqueDe = bits => bits.map(t => t.map((b, i) => b ? DROITS[i][0] : "-").join("")).join("");
const bitsDe = oct => String(oct).padStart(3, "0").slice(-3).split("").map(c => [4, 2, 1].map(v => (+c & v) > 0));
function grillePermissions(opts){
  let bits = bitsDe(opts.mode || "000");
  const fichier = opts.fichier || "fichier.txt", type = opts.dossier ? "d" : "-";
  const el = h(`<div class="perm"><div class="perm-grille" role="group" aria-label="Permissions"><div></div>${DROITS.map(([d, n]) => `<div class="perm-h"><b>${d}</b><span>${n}</span></div>`).join("")}${QUI.map(([q, n], i) => `<div class="perm-qui"><b>${q}</b><span>${n}</span></div>${DROITS.map(([d], j) => `<button type="button" class="perm-b" data-i="${i}" data-j="${j}" aria-pressed="false" aria-label="${n} : ${DROITS[j][1]}">${d}</button>`).join("")}`).join("")}</div><div class="perm-lecture"></div></div>`);
  const maj = () => {
    el.querySelectorAll(".perm-b").forEach(b => { const on = bits[+b.dataset.i][+b.dataset.j]; b.setAttribute("aria-pressed", on); b.classList.toggle("on", on); b.textContent = on ? DROITS[+b.dataset.j][0] : "-"; });
    const sym = symboliqueDe(bits), oct = octalDe(bits);
    el.querySelector(".perm-lecture").innerHTML = `${opts.cache !== "symbolique" ? `<div class="perm-l"><span>ls -l</span><code><b class="pt">${type}</b>${sym.match(/.../g).map((t, i) => `<b class="p${i}">${t}</b>`).join("")} ${esc(opts.proprio || "eleve")} ${esc(opts.groupe || "eleve")} ${esc(fichier)}</code></div>` : ""}${opts.cache !== "octal" ? `<div class="perm-l"><span>octal</span><code>${oct.split("").map((c, i) => `<b class="p${i}">${c}</b>`).join("")}</code></div><div class="perm-l"><span>commande</span><code>chmod ${oct} ${esc(fichier)}</code></div>` : ""}`;
    opts.onChange?.();
  };
  el.addEventListener("click", e => { const b = e.target.closest(".perm-b"); if (!b || el.classList.contains("verrou")) return; bits[+b.dataset.i][+b.dataset.j] = !bits[+b.dataset.i][+b.dataset.j]; maj(); });
  maj();
  return { el, octal:() => octalDe(bits), regler(oct){ bits = bitsDe(oct); maj(); }, verrouiller(){ el.classList.add("verrou"); el.querySelectorAll(".perm-b").forEach(b => b.disabled = true); } };
}
/* exercice « permissions » : "attendu": "750", "depart": "644" (facultatif), "cache": "octal" | "symbolique", "fichier" */
Q.permissions = (q, onChange) => {
  let touche = false;
  const g = grillePermissions({ mode:q.depart || "000", fichier:q.fichier, dossier:q.dossier, cache:q.cache, proprio:q.proprio, groupe:q.groupe, onChange:() => { touche = true; onChange(); } });
  touche = false;
  return { el:g.el, ready:() => touche || !!q.depart,
    resoudre(){ g.regler(q.attendu); onChange(); },
    check(){ g.verrouiller(); const ok = g.octal() === String(q.attendu); return { ok, answer:`${q.attendu} (${symboliqueDe(bitsDe(q.attendu))})` }; } };
};

/* ---------------- binaire : 8 bits ---------------- */
/* couleur 8 bits : 3 bits de rouge, 3 de vert, 2 de bleu */
const couleur332 = v => `rgb(${Math.round(((v >> 5) & 7) * 255 / 7)},${Math.round(((v >> 2) & 7) * 255 / 7)},${Math.round((v & 3) * 255 / 3)})`;
function octetInteractif(opts){
  let v = opts.valeur || 0;
  const groupe = i => !opts.couleur ? "" : i >= 5 ? " oct-r" : i >= 2 ? " oct-v" : " oct-bl";
  const el = h(`<div class="octet"><div class="oct-bits">${[7,6,5,4,3,2,1,0].map(i => `<button type="button" class="oct-b${groupe(i)}" data-i="${i}" aria-label="bit de poids ${2 ** i}"><b>0</b><span>${2 ** i}</span></button>`).join("")}</div><div class="oct-lect"></div></div>`);
  const maj = () => {
    el.querySelectorAll(".oct-b").forEach(b => { const on = (v >> +b.dataset.i) & 1; b.classList.toggle("on", !!on); b.querySelector("b").textContent = on; b.setAttribute("aria-pressed", !!on); });
    const lect = [];
    if (opts.cache !== "decimal") lect.push(["décimal", String(v)]);
    if (opts.hex) lect.push(["hexadécimal", "0x" + v.toString(16).toUpperCase().padStart(2, "0")]);
    if (opts.ascii) lect.push(["caractère ASCII", v >= 32 && v < 127 ? `'${String.fromCharCode(v)}'` : "(non imprimable)"]);
    const nuances = [];
    if (opts.gris) nuances.push(["niveau de gris", `rgb(${v},${v},${v})`, `${v} sur 255`]);
    if (opts.couleur) { const b = v.toString(2).padStart(8, "0"); nuances.push(["couleur 8 bits", couleur332(v), `R ${b.slice(0, 3)} · V ${b.slice(3, 6)} · B ${b.slice(6)}`]); }
    el.querySelector(".oct-lect").innerHTML = lect.map(([n, t]) => `<div class="perm-l"><span>${n}</span><code>${esc(t)}</code></div>`).join("")
      + nuances.map(([n, c, t]) => `<div class="perm-l"><span>${n}</span><i class="oct-nuance" style="background:${c}"></i><code>${esc(t)}</code></div>`).join("") + `<div class="oct-calc">${[7,6,5,4,3,2,1,0].filter(i => (v >> i) & 1).map(i => 2 ** i).join(" + ") || "0"}${opts.cache !== "decimal" ? ` = ${v}` : ""}</div>`;
    opts.onChange?.();
  };
  el.addEventListener("click", e => { const b = e.target.closest(".oct-b"); if (!b || el.classList.contains("verrou")) return; v ^= 1 << +b.dataset.i; maj(); });
  maj();
  return { el, valeur:() => v, regler(x){ v = x; maj(); }, verrouiller(){ el.classList.add("verrou"); el.querySelectorAll(".oct-b").forEach(b => b.disabled = true); } };
}
/* exercice « binaire » : "attendu": 42 (le nombre à coder en allumant les bits) ;
   "lectures": ["decimal", "hex", "ascii", "gris", "couleur"] (ce qui s'affiche pendant qu'on joue ; défaut : rien, il faut calculer) ;
   "modele": "gris" | "couleur" | "ascii" (la cible est montrée comme une nuance ou un caractère, pas comme un nombre) */
Q.binaire = (q, onChange) => {
  let touche = false;
  const L = q.lectures || [];
  const o = octetInteractif({ valeur:q.depart || 0, cache:L.includes("decimal") ? null : "decimal", hex:L.includes("hex"), ascii:L.includes("ascii"), gris:L.includes("gris"), couleur:L.includes("couleur") || q.modele === "couleur", onChange:() => { touche = true; onChange(); } });
  touche = false;
  const a = q.attendu, modele = q.modele === "gris" ? `rgb(${a},${a},${a})` : q.modele === "couleur" ? couleur332(a) : null;
  const el = h(`<div class="ex-binaire">${modele ? `<div class="oct-modele"><span>À obtenir</span><i class="oct-nuance grand" style="background:${modele}"></i></div>` : q.modele === "ascii" ? `<div class="oct-modele"><span>À obtenir</span><code class="oct-car">${esc(String.fromCharCode(a))}</code></div>` : ""}</div>`);
  el.appendChild(o.el);
  return { el, ready:() => touche,
    resoudre(){ o.regler(a); onChange(); },
    check(){ o.verrouiller(); const ok = o.valeur() === a; return { ok, answer:`${a} = ${a.toString(2).padStart(8, "0")}` }; } };
};

/* ---------------- portes logiques : interrupteurs A et B ---------------- */
/* "mode": "et" (une lampe : A ET B), "xor" (A OU B, pas les deux), "additionneur" (SOMME = XOR, RETENUE = ET) */
function portesInteractif(opts){
  let a = opts.a || 0, b = opts.b || 0;
  const mode = opts.mode || "additionneur";
  const sorties = () => mode === "et" ? [["lampe", "A ET B", a & b]] : mode === "xor" ? [["lampe", "A XOR B", a ^ b]] : [["somme", "SOMME (XOR)", a ^ b], ["retenue", "RETENUE (ET)", a & b]];
  const el = h(`<div class="portes"><div class="portes-in">${["A", "B"].map(n => `<button type="button" class="porte-int" data-n="${n}" aria-pressed="false"><span class="porte-lev"></span><b>${n}</b><small>0</small></button>`).join("")}</div><div class="portes-fil">⟶</div><div class="portes-out"></div><div class="portes-calc"></div></div>`);
  const maj = () => {
    el.querySelectorAll(".porte-int").forEach(x => { const v = x.dataset.n === "A" ? a : b; x.classList.toggle("on", !!v); x.setAttribute("aria-pressed", !!v); x.querySelector("small").textContent = v ? "1 (courant)" : "0"; });
    el.querySelector(".portes-out").innerHTML = sorties().map(([, n, v]) => `<div class="porte-lampe${v ? " on" : ""}"><i></i><b>${v}</b><span>${n}</span></div>`).join("");
    el.querySelector(".portes-calc").textContent = mode === "additionneur" ? `${a} + ${b} = ${(a & b)}${a ^ b} en binaire (${a + b} en décimal)` : "";
    opts.onChange?.();
  };
  el.addEventListener("click", e => { const x = e.target.closest(".porte-int"); if (!x || el.classList.contains("verrou")) return; if (x.dataset.n === "A") a ^= 1; else b ^= 1; maj(); });
  maj();
  return { el, sorties:() => Object.fromEntries(sorties().map(([k, , v]) => [k, v])), entrees:() => ({ a, b }), regler(x, y){ a = x; b = y; maj(); }, verrouiller(){ el.classList.add("verrou"); el.querySelectorAll(".porte-int").forEach(x => x.disabled = true); } };
}
/* exercice « portes » : "mode", "attendu": { "somme": 0, "retenue": 1 } (ou { "lampe": 1 }) : régler A et B pour obtenir ces sorties */
Q.portes = (q, onChange) => {
  let touche = false;
  const p = portesInteractif({ mode:q.mode, a:q.depart?.[0], b:q.depart?.[1], onChange:() => { touche = true; onChange(); } });
  touche = false;
  const bon = () => { const s = p.sorties(); return Object.entries(q.attendu).every(([k, v]) => s[k] === v); };
  return { el:p.el, ready:() => touche,
    resoudre(){ for (const [x, y] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { p.regler(x, y); if (bon()) break; } onChange(); },
    check(){ p.verrouiller(); const ok = bon(); return { ok, answer:Object.entries(q.attendu).map(([k, v]) => `${k} = ${v}`).join(", ") }; } };
};

/* ---------------- la machine 8 bits du cours (411) : 16 cases de mémoire, un accumulateur ---------------- */
/* instructions : 4 bits d'opération + 4 bits d'adresse */
const OPS_MACHINE = { LOAD:1, ADD:2, SUB:3, STORE:4, JUMP:6, JUMPZ:8, HALT:15 };
const NOM_OP = Object.fromEntries(Object.entries(OPS_MACHINE).map(([k, v]) => [v, k]));
const octetDe = x => { if (typeof x === "number") return x & 255; const [op, ad] = String(x).trim().toUpperCase().split(/\s+/); return OPS_MACHINE[op] !== undefined ? (OPS_MACHINE[op] << 4) | ((+ad || 0) & 15) : (+x || 0) & 255; };
const bits8 = v => v.toString(2).padStart(8, "0");
const lireInstr = v => { const n = NOM_OP[v >> 4]; return !n ? null : n === "HALT" ? "HALT" : `${n} ${v & 15}`; };
function machineNeuve(memoire){ return { mem:Array.from({ length:16 }, (_, i) => octetDe(memoire[i] ?? 0)), pc:0, ir:0, acc:0, zero:false, fin:false, phase:0, tics:0, lu:null, ecrit:null, texte:"Le compteur de programme est à 0 : prêt à commencer." }; }
/* un tic d'horloge : fetch, decode ou execute */
function ticMachine(M){
  if (M.fin) return M;
  M.tics++; M.lu = M.ecrit = null;
  if (M.phase === 0) { M.lu = M.pc; M.ir = M.mem[M.pc]; M.pc = (M.pc + 1) & 15; M.phase = 1; M.texte = `**Fetch** : la mémoire envoie la case ${M.lu} (\`${bits8(M.ir)}\`) au registre d'instruction ; le compteur passe à ${M.pc}.`; return M; }
  const op = NOM_OP[M.ir >> 4], ad = M.ir & 15;
  if (M.phase === 1) { M.phase = 2; if (!op) { M.fin = true; M.texte = `**Decode** : \`${bits8(M.ir)}\` n'est pas une instruction connue : la machine s'arrête.`; return M; } M.texte = `**Decode** : 4 bits d'opération \`${bits8(M.ir).slice(0, 4)}\` = **${op}**${op === "HALT" ? "" : `, 4 bits d'adresse \`${bits8(M.ir).slice(4)}\` = **${ad}**`}.`; return M; }
  M.phase = 0;
  if (op === "LOAD") { M.lu = ad; M.acc = M.mem[ad]; M.texte = `**Execute** : la case ${ad} va dans l'accumulateur, qui vaut **${M.acc}**.`; }
  else if (op === "ADD" || op === "SUB") { M.lu = ad; const avant = M.acc; M.acc = (op === "ADD" ? M.acc + M.mem[ad] : M.acc - M.mem[ad] + 256) & 255; M.zero = M.acc === 0; M.texte = `**Execute** : l'ALU calcule ${avant} ${op === "ADD" ? "+" : "−"} ${M.mem[ad]} = **${M.acc}**${M.zero ? " : le fil zéro s'allume" : ""}.`; }
  else if (op === "STORE") { M.ecrit = ad; M.mem[ad] = M.acc; M.texte = `**Execute** : l'accumulateur (${M.acc}) est écrit dans la case **${ad}**.`; }
  else if (op === "JUMP") { M.pc = ad; M.texte = `**Execute** : saut ! Le compteur de programme prend **${ad}**.`; }
  else if (op === "JUMPZ") { if (M.zero) { M.pc = ad; M.texte = `**Execute** : le fil zéro est allumé : saut, le compteur prend **${ad}**.`; } else M.texte = `**Execute** : le fil zéro est éteint : pas de saut, le compteur reste à ${M.pc}.`; }
  else { M.fin = true; M.texte = `**Execute** : HALT, la machine s'arrête.`; }
  return M;
}
function executerMachine(memoire, max = 3000){ const M = machineNeuve(memoire); while (!M.fin && M.tics < max) ticMachine(M); return M; }
/* opts : memoire (16 valeurs : nombres ou "LOAD 14"), programme (nombre de cases à lire comme instructions, pour toi seulement), trous, choix, onChange */
function machineInteractive(opts){
  let memoire = [...opts.memoire], M = machineNeuve(memoire);
  const trous = new Set(opts.trous || []), choisi = {};
  const el = h(`<div class="machine"><div class="mach-regs"></div><div class="mach-mem" role="group" aria-label="Mémoire : 16 cases"></div><div class="mach-recit" aria-live="polite"></div>
    <div class="mach-btns"><button type="button" class="btn ghost" data-a="raz" aria-label="Recommencer">↺</button><button type="button" class="btn ghost" data-a="tic">Tic</button><button type="button" class="btn ghost" data-a="instr">1 instruction</button><button type="button" class="btn ghost" data-a="tout">Jusqu'au bout</button></div></div>`);
  const prog = opts.programme ?? 0, PH = ["Fetch", "Decode", "Execute"];
  const dessiner = () => {
    const ins = lireInstr(M.ir);
    el.querySelector(".mach-regs").innerHTML = [["Compteur (PC)", M.pc, ""], ["Instruction", bits8(M.ir), M.tics ? ins || "?" : ""], ["Accumulateur", bits8(M.acc), String(M.acc)], ["Fil zéro", M.zero ? "1" : "0", ""], ["Horloge", `${M.tics} tic${M.tics > 1 ? "s" : ""}`, M.fin ? "arrêtée" : `prochain : ${PH[M.phase]}`]]
      .map(([n, v, s]) => `<div class="mach-reg"><span>${n}</span><b>${v}</b>${s ? `<small>${esc(s)}</small>` : ""}</div>`).join("");
    el.querySelector(".mach-mem").innerHTML = M.mem.map((v, i) => {
      const cls = [i === M.pc && !M.fin ? "pc" : "", i === M.lu ? "lu" : "", i === M.ecrit ? "ecrit" : "", trous.has(i) ? "trou" : ""].join(" ");
      const lect = i < prog ? lireInstr(v) || String(v) : String(v);
      const corps = trous.has(i) && M.tics === 0 ? `<select data-i="${i}" aria-label="Case ${i}"><option value="">?</option>${(opts.choix || []).map(c => `<option${choisi[i] === c ? " selected" : ""}>${esc(c)}</option>`).join("")}</select>` : `<code>${bits8(v)}</code><small>${esc(lect)}</small>`;
      return `<div class="mach-c ${cls}"><span class="mach-ad">${i}</span>${corps}</div>`;
    }).join("");
    el.querySelector(".mach-recit").innerHTML = rich(M.texte);
  };
  const raz = () => { memoire = opts.memoire.map((x, i) => trous.has(i) ? (choisi[i] ?? 0) : x); M = machineNeuve(memoire); dessiner(); };
  el.addEventListener("change", e => { const s = e.target.closest("select"); if (!s) return; if (s.value) choisi[+s.dataset.i] = s.value; else delete choisi[+s.dataset.i]; raz(); opts.onChange?.(); });
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b || el.classList.contains("verrou")) return;
    const a = b.dataset.a;
    if (a === "raz") return raz();
    if (trous.size && [...trous].some(i => choisi[i] === undefined)) { M.texte = "Remplis d'abord les cases marquées **?**."; return dessiner(); }
    if (a === "tic") ticMachine(M);
    else if (a === "instr") { do ticMachine(M); while (!M.fin && M.phase !== 0); }
    else { let n = 0; while (!M.fin && n++ < 3000) ticMachine(M); if (!M.fin) M.texte = "Après 3000 tics, la machine tourne encore : une boucle sans fin ?"; }
    dessiner();
  });
  dessiner();
  return { el, choisi, complet:() => [...trous].every(i => choisi[i] !== undefined), regler(sol){ Object.assign(choisi, sol); raz(); }, verrouiller(){ el.classList.add("verrou"); el.querySelectorAll("select").forEach(s => s.disabled = true); } };
}
/* exercice « machine » : "memoire" (16 valeurs), "programme" (cases lues comme instructions), "trous": [3, 5], "choix": ["LOAD 13", …],
   "attendu": { "14": 8 } (valeurs des cases quand la machine s'arrête), "solution": { "3": "LOAD 13", "5": "STORE 13" } (tests seulement) */
Q.machine = (q, onChange) => {
  const m = machineInteractive({ memoire:q.memoire, programme:q.programme, trous:q.trous, choix:q.choix, onChange });
  return { el:m.el, ready:() => m.complet(),
    resoudre(){ m.regler(q.solution || {}); onChange(); },
    check(){
      m.verrouiller();
      const R = executerMachine(q.memoire.map((x, i) => m.choisi[i] ?? x));
      const ok = R.fin && Object.entries(q.attendu).every(([c, v]) => R.mem[+c] === v);
      const attendu = Object.entries(q.attendu).map(([c, v]) => `case ${c} = ${v}`).join(", ");
      return { ok, answer:`Attendu : ${attendu}`, detailHTML: ok ? "" : !R.fin ? "<p>La machine ne s'arrête jamais : elle tourne en rond.</p>" : `<p>À l'arrêt : ${Object.keys(q.attendu).map(c => `case ${c} = ${R.mem[+c]}`).join(", ")}.</p>` };
    } };
};

function widgetHTML(c){
  if (c.widget === "permissions") return grillePermissions({ mode:c.mode || "644", fichier:c.fichier, dossier:c.dossier }).el;
  if (c.widget === "binaire") return octetInteractif({ valeur:c.valeur || 0, hex:c.hex !== false, ascii:c.ascii !== false, gris:!!c.gris, couleur:!!c.couleur }).el;
  if (c.widget === "portes") return portesInteractif({ mode:c.mode }).el;
  if (c.widget === "machine") return machineInteractive({ memoire:c.memoire, programme:c.programme }).el;
  return null;
}

/* =====================================================================
   Terminal simulé : un petit Linux en mémoire (fichiers, droits, variables, tubes, git, ssh, services)
   ===================================================================== */
const MODE_DOSSIER = 0o755, MODE_FICHIER = 0o644;
let UMASK = 0o022;   // masque de la machine courante (Terminal.executer le règle) : nouveaux fichiers 666 & ~umask, dossiers 777 & ~umask
function creerNoeud(type, opts = {}){ return { type, contenu: opts.contenu ?? "", mode: opts.mode ?? (type === "d" ? 0o777 & ~UMASK : 0o666 & ~UMASK), proprio: opts.proprio || "eleve", groupe: opts.groupe || opts.proprio || "eleve", enfants: type === "d" ? {} : null, cible: opts.cible, date: opts.date || "déc. 18 10:42" }; }
/* "fichiers": { "chemin/fichier.txt": "contenu" | ["ligne", …] | { "contenu", "mode":"755", "proprio" }, "chemin/dossier/": {} } */
/* ---- comptes : /etc/passwd et /etc/group font foi (créés s'ils manquent), /etc/shadow (root:shadow 640) ---- */
const SYS_COMPTES = [["daemon", 1, "/usr/sbin", "/usr/sbin/nologin"], ["bin", 2, "/bin", "/usr/sbin/nologin"], ["www-data", 33, "/var/www", "/usr/sbin/nologin"], ["nobody", 65534, "/nonexistent", "/usr/sbin/nologin"], ["syslog", 102, "/nonexistent", "/usr/sbin/nologin"], ["sshd", 105, "/run/sshd", "/usr/sbin/nologin"], ["sync", 4, "/bin", "/bin/sync"], ["pollinate", 108, "/var/cache/pollinate", "/bin/false"]];
const SYS_GROUPES = [["root", 0], ["daemon", 1], ["bin", 2], ["adm", 4], ["cdrom", 24], ["sudo", 27], ["dip", 30], ["www-data", 33], ["shadow", 42], ["users", 100], ["syslog", 102], ["lxd", 105], ["nogroup", 65534]];
function comptesParDefaut(m, autres, s){
  const fs = m.fs, ex = p => noeudDe(fs, p);
  if (!ex("/etc/passwd")) {
    const l = ["root:x:0:0:root:/root:/bin/bash", ...SYS_COMPTES.map(([n, id, h, sh]) => `${n}:x:${id}:${id === 65534 ? 65534 : id}::${h}:${sh}`)];
    let uid = 1000;
    if (m.util !== "root") l.push(`${m.util}:x:${uid}:${uid}:${m.util}:/home/${m.util}:/bin/bash`);
    for (const u of autres) { if (u.systeme) l.push(`${u.nom}:x:${u.uid || 998}:${u.uid || 998}::/home/${u.nom}:${u.shell || "/usr/sbin/nologin"}`); else { uid++; l.push(`${u.nom}:x:${uid}:${uid}:${u.nom}:/home/${u.nom}:${u.shell || "/bin/bash"}`); } }
    ecrireFichier(fs, "/etc/passwd", l.join("\n") + "\n", "root");
  }
  if (!ex("/etc/group")) {
    const pw = lirePasswd(m), membres = {};
    const ajoute = (g, u) => { (membres[g] = membres[g] || []); if (u && !membres[g].includes(u)) membres[g].push(u); };
    SYS_GROUPES.forEach(([g]) => ajoute(g));
    const persos = pw.filter(c => c.uid >= 1000 && c.uid < 65534 || (c.uid >= 100 && c.uid < 1000 && !SYS_GROUPES.some(([g]) => g === c.nom) && !SYS_COMPTES.some(([n]) => n === c.nom)));
    persos.forEach(c => ajoute(c.nom));
    for (const g of m.groupes) if (g !== m.util) ajoute(g, m.util);
    for (const u of autres) for (const g of u.groupes || []) if (g !== u.nom) ajoute(g, u.nom);
    for (const g of s.groupesSupp || []) ajoute(g);
    const gid = Object.fromEntries([...SYS_GROUPES, ...persos.map(c => [c.nom, c.gid])]); let n = 1100;
    const l = Object.entries(membres).map(([g, us]) => `${g}:x:${gid[g] ?? n++}:${us.join(",")}`);
    ecrireFichier(fs, "/etc/group", l.join("\n") + "\n", "root");
  }
  if (!ex("/etc/shadow")) { ecrireFichier(fs, "/etc/shadow", lirePasswd(m).map(c => `${c.nom}:${c.uid >= 1000 && c.shell.endsWith("sh") ? "$y$j9T$…(empreinte)" : "*"}:20440:0:99999:7:::`).join("\n") + "\n", "root"); const sh = ex("/etc/shadow"); sh.mode = 0o640; sh.groupe = "shadow"; }
  for (const f of ["/etc/passwd", "/etc/group"]) { const n = ex(f); if (n && n.proprio === "root") n.mode = n.mode & 0o777 || 0o644; }
}
function lirePasswd(m){ return (noeudDe(m.fs, "/etc/passwd")?.contenu || "").split("\n").filter(Boolean).map(l => { const [nom, , uid, gid, gecos, home, shell] = l.split(":"); return { nom, uid:+uid, gid:+gid, gecos, home, shell }; }); }
function lireGroupes(m){ return (noeudDe(m.fs, "/etc/group")?.contenu || "").split("\n").filter(Boolean).map(l => { const [nom, , gid, us] = l.split(":"); return { nom, gid:+gid, membres:(us || "").split(",").filter(Boolean) }; }); }
function groupesDuCompte(m, u){ if (u === "root") return ["root"]; const c = lirePasswd(m).find(x => x.nom === u); if (!c) return null; const gs = lireGroupes(m); const prim = gs.find(g => g.gid === c.gid)?.nom || u; return [prim, ...gs.filter(g => g.membres.includes(u) && g.nom !== prim).map(g => g.nom)]; }
function ecrireLignes(m, f, lignes){ const n = noeudDe(m.fs, f); n.contenu = lignes.join("\n") + "\n"; }

function construireFS(spec, utilisateur, home){
  const racine = creerNoeud("d", { proprio:"root" });
  const fs = { racine };
  const base = ["/bin", "/boot", "/dev", "/etc", "/home", "/lib", "/media", "/mnt", "/opt", "/root", "/sbin", "/srv", "/tmp", "/usr", "/usr/bin", "/var", "/var/log"];
  base.forEach(p => mkdirP(fs, p, "root"));
  noeudDe(fs, "/tmp").mode = 0o777; noeudDe(fs, "/root").mode = 0o700;
  mkdirP(fs, home, utilisateur);
  ecrireFichier(fs, "/etc/hostname", "machine\n", "root");
  for (const [chemin, val] of Object.entries(spec || {})) {
    const abs = chemin.startsWith("/") ? chemin : home + "/" + chemin;
    const o = (val && typeof val === "object" && !Array.isArray(val)) ? val : { contenu: val };
    if (abs.endsWith("/")) { const d = mkdirP(fs, abs.replace(/\/+$/, ""), o.proprio || (abs.startsWith(home) ? utilisateur : "root")); if (o.mode) d.mode = parseInt(o.mode, 8); if (o.groupe) d.groupe = o.groupe; continue; }
    const parent = abs.replace(/\/[^/]+$/, "") || "/";
    mkdirP(fs, parent, abs.startsWith(home) ? utilisateur : "root");
    const contenu = Array.isArray(o.contenu) ? o.contenu.join("\n") + "\n" : String(o.contenu ?? "");
    const f = ecrireFichier(fs, abs, contenu, o.proprio || (abs.startsWith(home) ? utilisateur : "root"));
    if (o.mode) f.mode = parseInt(o.mode, 8);
    if (o.groupe) f.groupe = o.groupe;
  }
  return fs;
}
function decouper(p){ return p.split("/").filter(Boolean); }
function normChemin(p){ const out = []; for (const s of decouper(p)) { if (s === ".") continue; if (s === "..") out.pop(); else out.push(s); } return "/" + out.join("/"); }
function noeudDe(fs, abs){ let n = fs.racine; for (const s of decouper(abs)) { if (!n || n.type !== "d") return null; n = n.enfants[s]; } return n || null; }
function parentEtNom(fs, abs){ const segs = decouper(abs); const nom = segs.pop(); return [noeudDe(fs, "/" + segs.join("/")), nom]; }
function mkdirP(fs, abs, proprio){ let n = fs.racine; for (const s of decouper(abs)) { if (!n.enfants[s]) n.enfants[s] = creerNoeud("d", { proprio }); n = n.enfants[s]; } return n; }
function ecrireFichier(fs, abs, contenu, proprio){ const [p, nom] = parentEtNom(fs, abs); if (!p) return null; if (p.enfants[nom] && p.enfants[nom].type === "f") { p.enfants[nom].contenu = contenu; return p.enfants[nom]; } return p.enfants[nom] = creerNoeud("f", { contenu, proprio }); }
function cloner(o){ return structuredClone(o); }
/* ---- processus : { pid, ppid, user, tty, cmd, stime } ; une session = sshd-session [priv] → sshd-session user@pts/N → -bash ---- */
const PIDS_SESSION = [[6596, 6653, 6654], [8063, 8203, 8204], [9120, 9131, 9132]];
function processusDeBase(m, s){
  const P = (pid, ppid, user, cmd, tty = "?", stime = "09:12") => ({ pid, ppid, user, cmd, tty, stime });
  const l = [P(1, 0, "root", "/sbin/init"), P(2, 0, "root", "[kthreadd]"), P(3, 2, "root", "[pool_workqueue_release]"), P(402, 1, "root", "/usr/lib/systemd/systemd-journald"),
    P(603, 1, "systemd-resolve", "/usr/lib/systemd/systemd-resolved"), P(888, 1, "root", "sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups"), P(912, 1, "syslog", "/usr/sbin/rsyslogd -n"), P(1006, 1, "root", "/usr/sbin/cron -f")];
  const local = s.local ?? m.nom === "laptop";
  const n = Math.max(1, Math.min(3, s.terminaux || 1));
  for (let k = 0; k < n; k++) {
    const [priv, sess, bash] = PIDS_SESSION[k], h = ["18:17", "19:18", "19:40"][k];
    if (!local) l.push(P(priv, 888, "root", `sshd-session: ${m.util} [priv]`, "?", h), P(sess, priv, m.util, `sshd-session: ${m.util}@pts/${k}`, "?", h));
    l.push(P(bash, local ? 1 : sess, m.util, "-bash", "pts/" + k, h));
  }
  for (const x of cloner(s.processus || [])) l.push({ ppid: x.ppid === "shell" ? PIDS_SESSION[0][2] : (x.ppid ?? 1), user: x.user || "root", tty: x.ppid === "shell" ? "pts/0" : (x.tty || "?"), stime: x.stime || "09:12", ...x, ...(x.ppid === "shell" ? { ppid: PIDS_SESSION[0][2] } : {}) });
  m.tty = "pts/0"; m.bashPid = PIDS_SESSION[0][2]; m.pidSuivant = 12400;
  return l;
}

/* * et ? entre guillemets ou échappés : jamais développés par le shell */
const LITT = { "*":"\u0001", "?":"\u0002" };
const sansLitt = m => typeof m === "string" ? m.replace(/\u0001/g, "*").replace(/\u0002/g, "?") : m;
/* ----- git en mémoire ----- */
let GIT_COMPTEUR = 0;
const hashCommit = (msg, n) => { let x = 2166136261 ^ n; for (const c of msg + n) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } return (x >>> 0).toString(16).padStart(8, "0").slice(0, 7); };
function gitFichiersTravail(fs, dir){
  const out = {};
  const parcourir = (n, rel) => { for (const [nom, e] of Object.entries(n.enfants)) { if (nom === ".git") continue; const r = rel ? rel + "/" + nom : nom; if (e.type === "d") parcourir(e, r); else out[r] = e.contenu; } };
  parcourir(dir, ""); return out;
}
/* .gitignore : noms exacts, motifs avec * et ?, dossiers « nom/ » ; ne s'applique qu'aux fichiers non suivis */
function gitIgnore(travail){
  const motifs = (travail[".gitignore"] || "").split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#"));
  const re = motifs.map(m => { const dossier = m.endsWith("/"); const x = m.replace(/^\//, "").replace(/\/$/, "").replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*").replace(/\?/g, "[^/]"); return new RegExp((m.includes("/") && !dossier ? "^" : "(^|/)") + x + (dossier ? "/" : "$")); });
  return f => re.some(r => r.test(f));
}

/* ---- éditeurs du terminal : nano (vrai mode d'emploi : ^X, y, Entrée) et un mini Vim (pour apprendre à en sortir) ----
   Le modèle vit dans le Terminal (testable sans page) ; terminalUI l'affiche.
   Dans une "solution", une fois l'éditeur ouvert, chaque ligne est une touche : "^X", "^O", "^S", "^K", "^C", "y", "n", "⏎",
   "+ texte" (ajoute une ligne à la fin), "= texte" (remplace tout ; \n pour plusieurs lignes) ; Vim : "Esc", "i", ":q!", ":wq", ":q", ":w". */
class EditeurTerminal {
  constructor(t, prog, nom, root){
    this.t = t; this.prog = prog; this.nom = nom || ""; this.root = root;
    this.mode = prog === "nano" ? "edition" : "normal"; this.message = ""; this.modifie = false; this.ferme = false; this.coupe = ""; this.cmd = "";
    const n = nom ? t.n(nom) : null;
    this.nouveau = !n;
    if (n && !this.peut(n, "r")) { this.texte = ""; this.message = prog === "nano" ? `[ Error reading ${nom}: Permission denied ]` : `"${nom}" [Permission Denied]`; }
    else this.texte = n ? n.contenu.replace(/\n$/, "") : "";
    if (!this.message) this.message = prog === "nano" ? (!nom ? "" : !n ? "[ New File ]" : !this.peut(n, "w") ? `[ File '${nom}' is unwritable ]` : `[ Read ${this.nbLignes()} line${this.nbLignes() > 1 ? "s" : ""} ]`)
      : `"${nom || "[No Name]"}"${n ? ` ${this.nbLignes()}L` : " [New]"}`;
  }
  peut(n, d){ return this.root ? this.t.peut(n, d, "root") : this.t.peut(n, d); }
  nbLignes(){ return this.texte === "" ? 0 : this.texte.split("\n").length; }
  setTexte(x){ if (x !== this.texte) { this.texte = x; this.modifie = true; } }
  ecrire(nom){
    const t = this.t, m = t.m, avant = [m.util, m.groupes];
    if (this.root) { m.util = "root"; m.groupes = ["root"]; }
    let e; try { e = t.ecrireRedir(nom, this.texte === "" ? "" : this.texte + "\n", false); } finally { [m.util, m.groupes] = avant; }
    if (e) { this.message = this.prog === "nano" ? `[ Error writing ${nom}: ${/Permission/.test(e.t) ? "Permission denied" : "No such file or directory"} ]` : `"${nom}" E212: Can't open file for writing`; return false; }
    this.nom = nom; this.modifie = false; this.enregistre = true;
    const n = this.nbLignes();
    this.message = this.prog === "nano" ? `[ Wrote ${n} line${n > 1 ? "s" : ""} ]` : `"${nom}" ${n}L written`;
    return true;
  }
  fermer(){ this.ferme = true; }
  /* une touche (ou une ligne de solution) */
  touche(k){
    if (this.prog === "nano") return this.toucheNano(k);
    return this.toucheVim(k);
  }
  toucheNano(k){
    const K = k.toUpperCase();
    if (this.mode === "edition") {
      if (K === "^X") { if (!this.modifie) return this.fermer(); this.mode = "enregistrer"; this.quitter = true; this.message = ""; return; }
      if (K === "^O") { this.mode = "nom"; this.quitter = false; this.nomSaisi = this.nom; this.message = ""; return; }
      if (K === "^S") { if (this.nom) { this.ecrire(this.nom); return; } this.mode = "nom"; this.quitter = false; this.nomSaisi = ""; return; }
      if (K === "^K") { const L = this.texte.split("\n"); this.coupe = L.pop() ?? ""; this.setTexte(L.join("\n")); return; }
      if (K === "^U") { this.setTexte(this.texte + (this.texte ? "\n" : "") + this.coupe); return; }
      if (K === "^C" || K === "^G" || K === "^W" || K === "^T" || K === "^R" || K === "^J" || K === "^\\" || K === "^_") { this.message = K === "^C" ? `[ line ${Math.max(1, this.nbLignes())}/${Math.max(1, this.nbLignes())} ]` : "[ Raccourci pas simulé ici : ^O enregistre, ^X quitte ]"; return; }
      if (k.startsWith("+ ")) { this.setTexte(this.texte + (this.texte ? "\n" : "") + k.slice(2)); return; }
      if (k.startsWith("= ")) { this.setTexte(k.slice(2).replace(/\\n/g, "\n")); return; }
      return;
    }
    if (this.mode === "enregistrer") {
      if (K === "Y") { this.mode = "nom"; this.nomSaisi = this.nom; return; }
      if (K === "N") return this.fermer();
      if (K === "^C") { this.mode = "edition"; this.message = "[ Cancelled ]"; return; }
      return;
    }
    if (this.mode === "nom") {
      if (K === "^C") { this.mode = "edition"; this.message = "[ Cancelled ]"; return; }
      if (k === "⏎") {
        if (!this.nomSaisi) { this.mode = "edition"; this.message = "[ Cancelled ]"; return; }
        const ok = this.ecrire(this.nomSaisi); this.mode = "edition";
        if (ok && this.quitter) this.fermer();
        return;
      }
      this.nomSaisi = k; return;
    }
  }
  toucheVim(k){
    if (k === "Esc") { this.mode = "normal"; this.cmd = ""; if (this.message === "-- INSERT --") this.message = ""; return; }
    if (this.mode === "insert") {
      if (k.startsWith("+ ")) { this.setTexte(this.texte + (this.texte ? "\n" : "") + k.slice(2)); return; }
      if (k.startsWith("= ")) { this.setTexte(k.slice(2).replace(/\\n/g, "\n")); return; }
      return;   // tout le reste est du texte tapé (dans la page : directement dans la zone)
    }
    if (this.mode === "normal") {
      if (/^[iaoIAO]$/.test(k)) { this.mode = "insert"; this.message = "-- INSERT --"; return; }
      if (k.startsWith(":")) { this.mode = "cmd"; this.cmd = k.slice(1); if (k.length > 1) return; return; }
      return;
    }
    if (this.mode === "cmd") {
      if (k === "⏎") {
        const c = this.cmd.trim(); this.mode = "normal"; this.cmd = "";
        if (c === "q!") return this.fermer();
        if (c === "q") { if (this.modifie) { this.message = "E37: No write since last change (add ! to override)"; this.erreur = true; return; } return this.fermer(); }
        if (c === "w" || c === "wq" || c === "x" || /^w(q)? \S+$/.test(c)) {
          const nom = c.split(" ")[1] || this.nom;
          if (!nom) { this.message = "E32: No file name"; return; }
          if (this.ecrire(nom) && /q|x/.test(c.split(" ")[0])) this.fermer();
          return;
        }
        this.message = `E492: Not an editor command: ${c}`; return;
      }
      this.cmd = k.startsWith(":") ? k.slice(1) : k; return;
    }
  }
  /* ce qui reste dans le terminal une fois l'éditeur fermé (aide l'élève à voir ce qui s'est passé) */
  bilan(){ return this.enregistre ? `(${this.prog} fermé : ${this.nom} enregistré)` : `(${this.prog} fermé sans enregistrer)`; }
}

class Terminal {
  constructor(spec = {}){
    this.spec = spec;
    this.reset();
  }
  reset(){
    const s = this.spec;
    this.machines = {};
    const util = s.utilisateur || "eleve";
    const hote = s.hote || "laptop";
    this.remotes = cloner(s.depotsDistants || {});   // url → { commits:{}, branches:{} }
    this.machines[hote] = this.nouvelleMachine(hote, util, s);
    for (const [nom, m] of Object.entries(s.machines || {})) this.machines[nom] = this.nouvelleMachine(nom, m.utilisateur || util, m);
    this.pile = [];
    this.m = this.machines[hote]; this.depart = hote;
    this.historique = []; this.sorties = []; this.commandes = [];
    this.gitDistant = {};
    this.ed = null; this.nc = null; this.fg = null; this.heredoc = null; this.enCours = null;
    // plusieurs terminaux sur la même machine ("terminaux": 2) : même disque et mêmes processus, mais chacun son shell (dossier, variables)
    const base = this.m; this.sessions = []; this.session = 0;
    for (let k = 0; k < Math.max(1, Math.min(3, s.terminaux || 1)); k++) {
      let v = base;
      if (k) { v = Object.create(base); Object.assign(v, { cwd: base.cwd, env: { ...base.env }, util: base.util, groupes: [...base.groupes], home: base.home, tty: "pts/" + k, bashPid: PIDS_SESSION[k][2] }); }
      this.sessions.push({ m: v, pile: [], ed: null, nc: null, fg: null, heredoc: null, statut: 0, depart: v });
    }
  }
  /* "@2" : passer au terminal 2 ; un processus tué ailleurs en son absence s'y termine (« Terminated ») */
  basculer(k){
    if (k === this.session || !this.sessions[k]) return [];
    const cle = ["m", "pile", "ed", "nc", "fg", "heredoc", "statut"];
    const cur = this.sessions[this.session]; for (const c of cle) cur[c] = this[c];
    this.session = k; const nv = this.sessions[k]; for (const c of cle) this[c] = nv[c];
    if (this.fg && !this.fg.pids.some(pid => this.m.processus.some(p => p.pid === pid))) { this.fg = null; return [{ t:"Terminated" }]; }
    return [];
  }
  /* l'invite : null = normale ; "" = un programme a la main (nc, sleep) ; "> " = here document en cours */
  modeInvite(){ return this.nc || this.fg ? "" : this.heredoc ? "> " : null; }
  nouveauPid(){ const m = this.m; return ++m.pidSuivant; }
  nouvelleMachine(nom, util, s){
    const home = util === "root" ? "/root" : "/home/" + util;
    const fs = construireFS(s.fichiers, util, home);
    const autres = (s.autresUtilisateurs || []).map(u => typeof u === "string" ? { nom:u } : u);
    for (const u of autres) if (!u.systeme) { const d = mkdirP(fs, "/home/" + u.nom, u.nom); d.mode = 0o750; }
    if (util !== "root" && !(s.fichiers || {})["/home/" + util + "/"]?.mode) { const h = noeudDe(fs, home); if (h && s.homeMode !== "755") h.mode = 0o750; }
    const m = { nom, util, home, fs, cwd: s.cwd ? (s.cwd.startsWith("/") ? s.cwd : home + "/" + s.cwd) : home,
      env: { HOME: home, USER: util, SHELL: "/bin/bash", PATH: "/usr/local/bin:/usr/bin:/bin", LANG: "fr_CH.UTF-8", ...(s.env || {}) },
      groupes: s.groupes || [util, ...(s.sudo !== false ? ["sudo"] : [])], sudo: s.sudo !== false,
      processus: [], services: cloner(s.services || {}), sorties: s.sorties || [], git: null, gitConfig: cloner(s.gitConfig || {}), motDePasse: s.motDePasse, ip: s.ip, ipPrivee: s.ipPrivee || "10.0.0.4", ecoute: cloner(s.ecoute || []), ncEntrant: cloner(s.ncEntrant || {}) };
    if (!noeudDe(fs, m.cwd)) mkdirP(fs, m.cwd, util);
    const hn = noeudDe(fs, "/etc/hostname"); if (hn && hn.contenu === "machine\n") hn.contenu = nom + "\n";
    m.swap = !!s.swap; m.sudoSansMotDePasse = s.sudoSansMotDePasse; m.umask = s.umask ? parseInt(s.umask, 8) : 0o022;
    comptesParDefaut(m, autres, s);
    m.processus = processusDeBase(m, s);
    if (s.git) this.initGitDepuisSpec(m, s.git);
    return m;
  }
  /* "git": { "dossier": "projet", "commits": [{ "message", "fichiers": {…}, "branche" }], "branche": "main" } : un dépôt déjà commencé */
  initGitDepuisSpec(m, g){
    const dir = g.dossier ? (g.dossier.startsWith("/") ? g.dossier : m.home + "/" + g.dossier) : m.cwd;
    if (g.clone) return this.cloneDepuisSpec(m, g, dir);
    const n = mkdirP(m.fs, dir, m.util);
    const repo = { dir, commits:{}, branches:{}, head: g.branche || "main", index:{}, ordre:[], remotes:{} };
    n.enfants[".git"] = creerNoeud("d", { proprio:m.util });
    m.gitRepos = m.gitRepos || {}; m.gitRepos[dir] = repo;
    const acc = {};   // seuls les fichiers déclarés dans les commits sont commités (les autres restent non suivis)
    for (const c of g.commits || []) {
      if (c.branche && c.branche !== repo.head) { if (!repo.branches[c.branche]) repo.branches[c.branche] = repo.branches[repo.head]; repo.head = c.branche; }
      for (const [f, v] of Object.entries(c.fichiers || {})) { const abs = dir + "/" + f; const txt = Array.isArray(v) ? v.join("\n") + "\n" : String(v); mkdirP(m.fs, abs.replace(/\/[^/]+$/, ""), m.util); ecrireFichier(m.fs, abs, txt, m.util); acc[f] = txt; }
      this.creerCommit(repo, c.message, { ...acc });
    }
    if (g.branche) repo.head = g.branche;
    for (const [b, cible] of Object.entries(g.branches || {})) repo.branches[b] = repo.branches[cible] || cible;
    repo.index = repo.branches[repo.head] ? { ...repo.commits[repo.branches[repo.head]].arbre } : {};
    for (const [nom, url] of Object.entries(g.remotes || {})) repo.remotes[nom] = url;
  }
  /* "git": { "clone": url, "depuis": "id" (sinon la branche du dépôt distant), "dossier", "commits": [{ message, fichiers }] (commits locaux, pas encore poussés), "modifies": { fichier: contenu } (non validés) } :
     un clone fait plus tôt ; le dépôt distant a pu avancer depuis (les collègues ont poussé) */
  cloneDepuisSpec(m, g, dir){
    const src = this.remotes[g.clone]; if (!src) throw new Error("dépôt distant inconnu : " + g.clone);
    const head = g.branche || src.head || "main", depuis = g.depuis || src.branches[head];
    const vus = new Set(), pile = [depuis]; while (pile.length) { const c = pile.pop(); if (!c || vus.has(c)) continue; vus.add(c); pile.push(...src.commits[c].parents); }
    const n = mkdirP(m.fs, dir, m.util); n.enfants[".git"] = creerNoeud("d", { proprio:m.util });
    const repo = { dir, commits:cloner(Object.fromEntries([...vus].map(id => [id, src.commits[id]]))), branches:{ [head]:depuis }, head, index:{}, ordre:[...vus].sort((a, b) => src.commits[a].n - src.commits[b].n), remotes:{ origin:g.clone }, distant:{ ["origin/" + head]:depuis } };
    m.gitRepos = m.gitRepos || {}; m.gitRepos[dir] = repo;
    let acc = { ...repo.commits[depuis].arbre };
    for (const c of g.commits || []) {
      for (const [f, v] of Object.entries(c.fichiers || {})) { if (v === null) delete acc[f]; else acc[f] = Array.isArray(v) ? v.join("\n") + "\n" : String(v); }
      const id = this.creerCommit(repo, c.message, { ...acc }); if (c.auteur) repo.commits[id].auteur = c.auteur;
    }
    const sauve = this.m; this.m = m; this.extraire(repo, repo.branches[head]); this.m = sauve;
    // "modifies": { "server.js": "…" } : des changements faits sur place, ni indexés ni validés
    for (const [f, v] of Object.entries(g.modifies || {})) ecrireFichier(m.fs, dir + "/" + f, Array.isArray(v) ? v.join("\n") + "\n" : String(v), m.util);
  }
  creerCommit(repo, message, arbre, parents){
    const pere = parents || (repo.branches[repo.head] ? [repo.branches[repo.head]] : []);
    const id = hashCommit(message, ++GIT_COMPTEUR + Object.keys(repo.commits).length * 7919);
    repo.commits[id] = { id, message, arbre: { ...arbre }, parents: pere, n: Object.keys(repo.commits).length, branche: repo.head };
    repo.branches[repo.head] = id; repo.ordre.push(id);
    return id;
  }
  /* ---- chemins ---- */
  abs(p){ const m = this.m; if (!p) return m.cwd; if (p === "~" || p.startsWith("~/")) p = m.home + p.slice(1); return normChemin(p.startsWith("/") ? p : m.cwd + "/" + p); }
  n(p){ return noeudDe(this.m.fs, this.abs(p)); }
  courant(){ return this.m.util; }
  peut(n, droit, util = this.courant()){
    if (util === "root") return droit !== "x" || n.type === "d" || (n.mode & 0o111);
    const bit = { r:4, w:2, x:1 }[droit];
    if (n.proprio === util) return !!((n.mode >> 6) & bit);
    if ((util === this.m.util ? this.m.groupes : groupesDuCompte(this.m, util) || []).includes(n.groupe)) return !!((n.mode >> 3) & bit);
    return !!(n.mode & bit);
  }
  invite(){ const m = this.m; const cwd = m.cwd === m.home ? "~" : m.cwd.startsWith(m.home + "/") ? "~" + m.cwd.slice(m.home.length) : m.cwd; return { util:m.util, hote:m.nom, cwd, signe: m.util === "root" ? "#" : "$" }; }
  repo(){ let d = this.m.cwd; const rs = this.m.gitRepos || {}; while (true) { if (rs[d]) return rs[d]; if (d === "/") return null; d = d.replace(/\/[^/]*$/, "") || "/"; } }

  /* ---- exécution d'une ligne ---- */
  executer(ligne){
    const bas = ligne.trim().match(/^@([1-9])$/); if (bas && this.sessions.length > 1) return this.basculer(+bas[1] - 1);
    if (this.fg) {   // un programme au premier plan a le terminal : il lit ce qu'on tape ; Ctrl-C (ou sa touche pour quitter) l'arrête
      this.commandes.push(ligne);
      if (ligne.trim() === "^C" || (this.fg.quitter && ligne.trim() === this.fg.quitter)) { const pids = this.fg.pids; const m = this.m; for (let i = m.processus.length - 1; i >= 0; i--) if (pids.includes(m.processus[i].pid)) m.processus.splice(i, 1); for (let i = m.ecoute.length - 1; i >= 0; i--) if (pids.includes(m.ecoute[i].pid)) m.ecoute.splice(i, 1); this.fg = null; this.statut = 130; }
      return [];
    }
    if (this.heredoc) {
      this.commandes.push(ligne);
      if (ligne.trim() !== this.heredoc.delim) { this.heredoc.lignes.push(ligne); return []; }
      const h = this.heredoc; this.heredoc = null; this.heredocTexte = h.lignes.map(x => x + "\n").join("");
      return this.executerLigne(h.ligne);
    }
    if (this.nc) { this.commandes.push(ligne); const out = this.ncLigne(ligne.replace(/\r$/, "")); this.sorties.push(...out.map(l => l.t)); return out; }
    ligne = ligne.trim(); UMASK = this.m?.umask ?? 0o022;
    if (this.ed && !this.ed.ferme) {   // éditeur ouvert : la ligne est une touche (solutions, tests)
      if (!ligne) return [];
      this.commandes.push(ligne); this.ed.touche(ligne);
      return this.ed.ferme ? this.fermerEditeur() : [];
    }
    if (!ligne) return [];
    this.historique.push(ligne); this.commandes.push(ligne);
    const hd = ligne.replace(/'[^']*'|"[^"]*"/g, "").match(/<<-?\s*(['"]?)([\w.-]+)\1?/) || ligne.match(/<<-?\s*(['"])([\w.-]+)\1/);
    if (hd) { this.heredoc = { ligne, delim: hd[2], lignes: [] }; return []; }
    return this.executerLigne(ligne);
  }
  executerLigne(ligne){
    const out = [];
    for (const seq of this.decouperSequence(ligne)) {
      const r = this.pipeline(seq.cmd);
      out.push(...r.sortie);
      this.statut = r.code;
      if (seq.op === "&&" && r.code !== 0) break;
      if (seq.op === "||" && r.code === 0) break;
    }
    this.sorties.push(...out.map(l => l.t));
    return out;
  }
  fermerEditeur(){ const ed = this.ed; this.ed = null; const out = ed.silencieux ? [] : [{ t:ed.bilan(), cls:"muted" }]; if (ed.apres) out.push(...ed.apres()); this.sorties.push(...out.map(l => l.t)); return out; }
  decouperSequence(ligne){
    const res = []; let cur = "", q = null;
    for (let i = 0; i < ligne.length; i++) {
      const c = ligne[i];
      if (q) { cur += c; if (c === q) q = null; continue; }
      if (c === "'" || c === '"') { q = c; cur += c; continue; }
      if (c === "#" && (i === 0 || /\s/.test(ligne[i - 1]))) break;
      if (ligne.startsWith("&&", i) || ligne.startsWith("||", i)) { res.push({ cmd:cur, op:ligne.substr(i, 2) }); cur = ""; i++; continue; }
      if (c === ";") { res.push({ cmd:cur, op:";" }); cur = ""; continue; }
      cur += c;
    }
    if (cur.trim()) res.push({ cmd:cur, op:null });
    return res.filter(r => r.cmd.trim());
  }
  /* découpe en mots : guillemets, $VAR, ~, redirections, tubes */
  mots(s){
    const env = this.m.env, mots = []; let cur = null, q = null;
    const pousser = () => { if (cur !== null) mots.push(cur); cur = null; };
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (q === "'") { if (c === "'") q = null; else cur += LITT[c] || c; continue; }
      if (q === '"') { if (c === '"') { q = null; continue; } if (c === "$") { const m = s.slice(i + 1).match(/^(\{(\w+)\}|\w+|\?)/); if (m) { cur += m[0] === "?" ? String(this.statut ?? 0) : (env[m[2] || m[1]] ?? ""); i += m[0].length; continue; } } if (c === "\\" && i + 1 < s.length) { cur += LITT[s[i + 1]] || s[i + 1]; i++; continue; } cur += LITT[c] || c; continue; }
      if (c === "'" || c === '"') { q = c; cur = cur ?? ""; continue; }
      if (/\s/.test(c)) { pousser(); continue; }
      if (c === "|") { pousser(); mots.push({ op:"|" }); continue; }
      if (c === "&" && s[i + 1] === ">" && cur === null) { pousser(); if (s[i + 2] === ">") { mots.push({ op:"&>>" }); i += 2; } else { mots.push({ op:"&>" }); i += 1; } continue; }
      if ((c === "1" && s[i + 1] === ">" && cur === null) || (c === ">" && s.slice(i + 1, i + 3) === "&2")) {
        pousser(); const j = c === "1" ? i + 1 : i;
        if (s.slice(j + 1, j + 3) === "&2") { mots.push({ op:"1>&2" }); i = j + 2; } else if (s[j + 1] === ">") { mots.push({ op:">>" }); i = j + 1; } else { mots.push({ op:">" }); i = j; }
        continue;
      }
      if (c === "<" && s[i + 1] === "<") { pousser(); mots.push({ op:"<<" }); i += s[i + 2] === "-" ? 2 : 1; continue; }
      if (c === ">" || c === "<" || (c === "2" && s[i + 1] === ">" && cur === null)) {
        pousser();
        if (c === "2") { if (s[i + 2] === ">") { mots.push({ op:"2>>" }); i += 2; } else if (s.slice(i + 2, i + 4) === "&1") { mots.push({ op:"2>&1" }); i += 3; } else { mots.push({ op:"2>" }); i += 1; } continue; }
        if (c === ">" && s[i + 1] === ">") { mots.push({ op:">>" }); i++; } else mots.push({ op:c });
        continue;
      }
      if (c === "&" && cur === null && !s[i + 1]) { mots.push({ op:"&" }); continue; }
      if (c === "$" && cur !== "\\") { const m = s.slice(i + 1).match(/^(\{(\w+)\}|\w+|\?)/); if (m) { cur = (cur ?? "") + (m[0] === "?" ? String(this.statut ?? 0) : (env[m[2] || m[1]] ?? "")); i += m[0].length; continue; } }
      if (c === "~" && cur === null && (s[i + 1] === undefined || s[i + 1] === "/" || /\s/.test(s[i + 1]))) { cur = this.m.home; continue; }
      if (c === "\\" && i + 1 < s.length) { cur = (cur ?? "") + (LITT[s[i + 1]] || s[i + 1]); i++; continue; }
      cur = (cur ?? "") + c;
    }
    pousser();
    return mots;
  }
  glob(mot){
    if (typeof mot !== "string") return [mot];
    if (!/[*?]/.test(mot)) return [sansLitt(mot)];
    const dir = mot.includes("/") ? mot.replace(/\/[^/]*$/, "") || "/" : "";
    const motif = mot.slice(dir ? dir.length + 1 : 0);
    const n = noeudDe(this.m.fs, this.abs(dir || "."));
    if (!n || n.type !== "d") return [sansLitt(mot)];
    const re = new RegExp("^" + motif.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".").replace(/\u0001/g, "\\*").replace(/\u0002/g, "\\?") + "$");
    const res = Object.keys(n.enfants).filter(x => !x.startsWith(".") && re.test(x)).sort().map(x => dir ? (dir === "/" ? "/" : dir + "/") + x : x);
    return res.length ? res : [sansLitt(mot)];
  }
  pipeline(s){
    const mots = this.mots(s);
    const etapes = [[]];
    for (const m of mots) { if (m && m.op === "|") etapes.push([]); else etapes[etapes.length - 1].push(m); }
    const m0 = this.m;
    // les commandes du tuyau tournent en même temps : ps les voit (ps -ef | grep sshd montre aussi grep)
    this.enCours = etapes.map(e => { const ws = e.filter(x => typeof x === "string"); return { pid: this.nouveauPid(), ppid: m0.bashPid, user: m0.util, tty: m0.tty, stime: "19:48", cmd: ws[0] === "grep" ? ["grep", "--color=auto", ...ws.slice(1)].join(" ") : ws.join(" ") }; });
    let entree = null, sortie = [], code = 0; const errsTuyau = [];
    try {
    for (let k = 0; k < etapes.length; k++) {
      const brut = etapes[k];
      const args = [], redir = [];
      let fond = false;
      for (let i = 0; i < brut.length; i++) {
        const m = brut[i];
        if (m && m.op) { if (m.op === "&") { fond = true; continue; } if (m.op === "2>&1" || m.op === "1>&2") { redir.push({ op:m.op }); continue; } redir.push({ op:m.op, cible:sansLitt(brut[++i] ?? "") }); continue; }
        args.push(...this.glob(m));
      }
      // les redirections, de gauche à droite : le shell ouvre (et vide) les fichiers AVANT de lancer la commande
      const OUT = { t:"out" }, ERR = { t:"err" }; let fd1 = OUT, fd2 = ERR; const ouverts = {};
      const ouvrir = (cible, ajout) => { if (cible === "/dev/null") return { t:"null" }; const cle = this.abs(cible); if (ouverts[cle]) return ouverts[cle]; const e = this.ecrireRedir(cible, "", ajout || false); if (e) throw { redirErr:e }; return (ouverts[cle] = { t:"file", cible, out:[], err:[] }); };
      try {
        for (const r of redir) {
          if (r.op === "<") { const f = this.n(r.cible); if (!f) throw { redirErr:{ t:`bash: ${r.cible}: Aucun fichier ou dossier de ce type`, err:1 } }; if (!this.peut(f, "r")) throw { redirErr:{ t:`bash: ${r.cible}: Permission non accordée`, err:1 } }; entree = f.contenu; }
          else if (r.op === "<<") entree = this.heredocTexte ?? "";
          else if (r.op === ">" || r.op === ">>") fd1 = ouvrir(r.cible, r.op === ">>");
          else if (r.op === "2>" || r.op === "2>>") fd2 = ouvrir(r.cible, r.op === "2>>");
          else if (r.op === "&>" || r.op === "&>>") fd1 = fd2 = ouvrir(r.cible, r.op === "&>>");
          else if (r.op === "2>&1") fd2 = fd1;
          else if (r.op === "1>&2") fd1 = fd2;
        }
      } catch(e) { if (!e.redirErr) throw e; errsTuyau.push(e.redirErr); code = 1; entree = ""; sortie = k === etapes.length - 1 ? [...errsTuyau] : []; continue; }
      if (!args.length) { sortie = []; continue; }
      // VAR=valeur (affectation seule)
      if (/^\w+=/.test(args[0]) && args.length === 1) { const [n, ...v] = args[0].split("="); this.m.env[n] = v.join("="); sortie = []; continue; }
      const r = this.commande(args, entree, fond);
      code = r.code ?? 0;
      const dernier = k === etapes.length - 1;
      // ls affiche ses noms en colonnes au terminal, mais un par ligne dans un tuyau ou un fichier
      const lignes = (r.sortie || []).flatMap(l => l.noms && (!dernier || fd1 !== OUT) ? l.noms.map(([n]) => ({ t:n })) : [l]);
      const versTuyau = [], versTerm = [];
      for (const l of lignes) {
        const d = l.err ? fd2 : fd1;
        if (d.t === "null") continue;
        if (d.t === "file") { (l.err ? d.err : d.out).push(l.t); continue; }
        if (d.t === "out") { if (dernier) versTerm.push({ ...l, err:0 }); else versTuyau.push(l); }
        else versTerm.push({ ...l, err:1 });
      }
      for (const f of Object.values(ouverts)) { const txt = [...f.err, ...f.out].map(x => x + "\n").join(""); if (txt) { const e = this.ecrireRedir(f.cible, txt, true); if (e) versTerm.push(e); } }
      if (!dernier) { entree = versTuyau.map(l => l.t + "\n").join(""); errsTuyau.push(...versTerm); sortie = []; }
      else sortie = [...errsTuyau, ...versTerm];
    }
    } finally { this.enCours = null; }
    return { sortie, code };
  }
  ecrireRedir(cible, txt, ajout){
    if (cible === "/dev/null") return null;
    const abs = this.abs(cible); const [p, nom] = parentEtNom(this.m.fs, abs);
    if (!p || p.type !== "d") return { t:`bash: ${cible}: Aucun fichier ou dossier de ce type`, err:1 };
    const f = p.enfants[nom];
    if (f && f.type === "d") return { t:`bash: ${cible}: est un dossier`, err:1 };
    if (f && !this.peut(f, "w")) return { t:`bash: ${cible}: Permission non accordée`, err:1 };
    if (!f && !this.peut(p, "w")) return { t:`bash: ${cible}: Permission non accordée`, err:1 };
    const n = f || (p.enfants[nom] = creerNoeud("f", { proprio:this.courant() }));
    n.contenu = ajout ? n.contenu + txt : txt;
    return null;
  }
  lire(p){ const n = this.n(p); if (!n) return { err:`${p}: Aucun fichier ou dossier de ce type` }; if (n.type === "d") return { err:`${p}: est un dossier` }; if (!this.peut(n, "r")) return { err:`${p}: Permission non accordée` }; return { txt:n.contenu }; }
  /* ---- les commandes ---- */
  commande(args, entree, fond){
    const [cmd, ...a] = args;
    const ok = (...l) => ({ sortie:l.flat().map(t => ({ t })), code:0 });
    const ko = (t, code = 1) => ({ sortie:[{ t, err:1 }], code });
    const opts = a.filter(x => /^-[a-zA-Z]/.test(x)).join("").replace(/-/g, ""), pos = a.filter(x => !/^-[a-zA-Z]/.test(x) && !/^--/.test(x));
    const lignesDe = t => t.replace(/\n$/, "").split("\n");
    // sorties prévues par le contenu (dig, curl, docker…) : { "commande": "regex", "sortie": [...] }
    // "erreur": true (sur stderr, code 1), "stderr": true (sur stderr, code 0, pas en rouge : le bilan de time), "code": n
    // "si": { "service": "postgresql", "actif": true } ou { "existe": "chemin" } / { "absent": "chemin" } : la sortie ne vaut que dans cet état
    const vaut = c => !c || ((c.utilisateur === undefined || (c.utilisateur === "root" ? this.m.util === "root" : this.m.util === c.utilisateur)) && (c.service === undefined || !!this.m.services[c.service]?.actif === (c.actif !== false)) && (c.existe === undefined || !!this.n(c.existe)) && (c.absent === undefined || !this.n(c.absent)));
    for (const s of this.m.sorties) if (new RegExp(s.commande).test(args.join(" ")) && vaut(s.si)) { if (s.effet) this.effet(s.effet); if (s.premierPlan) this.premierPlan(s.premierPlan, args.join(" ")); return { sortie: lignes(s.sortie).split("\n").map(t => ({ t, err: s.erreur || s.stderr ? 1 : 0, ...(s.stderr && !s.erreur ? { neutre:1 } : {}) })), code: s.code ?? (s.erreur ? 1 : 0) }; }
    const m = this.m;
    switch (cmd) {
      case "pwd": return ok(m.cwd);
      case "whoami": return ok(m.util);
      case "hostname": {
        if (pos[0]) { if (m.util !== "root") return ko("hostname: you must be root to change the host name"); m.nom = pos[0]; return ok(); }
        return ok(opts.includes("I") ? m.ipPrivee : m.nom);
      }
      case "tee": {
        const ajout = opts.includes("a") || a.includes("--append"); const txt = entree || ""; const errs = [];
        for (const f of pos) { const e = this.ecrireRedir(f, txt, ajout); if (e) errs.push({ t: e.t.replace(/^bash: /, "tee: "), err:1 }); }
        return { sortie:[...lignesDe(txt).filter((x, i, l) => txt !== "" || i < l.length - 1).map(t => ({ t })), ...errs], code: errs.length ? 1 : 0 };
      }
      case "reboot": {
        if (m.util !== "root") return ko("Failed to set wall message, ignoring: Interactive authentication required.\nCall to Reboot failed: Interactive authentication required.");
        const hn = noeudDe(m.fs, "/etc/hostname"); if (hn) m.nom = hn.contenu.trim().split("\n")[0] || m.nom;
        const fst = noeudDe(m.fs, "/etc/fstab"); m.swap = !!fst && /^\/swapfile\s+none\s+swap\s/m.test(fst.contenu) && !!noeudDe(m.fs, "/swapfile");
        for (let i = m.processus.length - 1; i >= 0; i--) if (!(m.processus[i].user === "root" && m.processus[i].pid < 1000)) m.processus.splice(i, 1);
        for (const sv of Object.values(m.services)) sv.actif = !!sv.enable;
        const vers = this.pile.length ? this.pile[this.pile.length - 1].vers : null;
        while (this.pile.length && this.m === m) { const p = this.pile.pop(); if (p.sudoShell) { this.restaurer(p); continue; } this.m = p.m; }
        return vers && this.m !== m ? { sortie:[{ t:`Connection to ${vers} closed by remote host.` }, { t:`Connection to ${vers} closed.` }], code:0 } : ok("Le système redémarre…");
      }
      case "fallocate": {
        if (m.util !== "root") return ko(`fallocate: ${pos[pos.length - 1]}: Permission non accordée`);
        const f = pos[pos.length - 1]; const e = this.ecrireRedir(f, "", false); if (e) return ko(e.t.replace(/^bash: /, "fallocate: ")); this.n(f).taille = a[a.indexOf("-l") + 1] || "0"; return ok();
      }
      case "mkswap": {
        const n = this.n(pos[0]); if (!n) return ko(`mkswap: impossible d'ouvrir ${pos[0]}: Aucun fichier ou dossier de ce type`);
        if (m.util !== "root") return ko(`mkswap: impossible d'ouvrir ${pos[0]}: Permission non accordée`);
        n.swap = true; return ok("Setting up swapspace version 1, size = 2 GiB (2147479552 bytes)", "no label, UUID=3c263053-41cc-4757-0000-13de0644cf97");
      }
      case "swapon": case "swapoff": {
        if (m.util !== "root") return ko(`${cmd}: Permission non accordée`);
        const n = this.n(pos[0]); if (!n) return ko(`${cmd}: ${pos[0]}: Aucun fichier ou dossier de ce type`);
        if (cmd === "swapoff") { if (!m.swap) return ko(`swapoff: ${pos[0]}: swapoff a échoué: Argument invalide`); m.swap = false; return ok(); }
        if (!n.swap) return ko(`swapon: ${pos[0]}: lecture de la signature swap a échoué`);
        if (n.mode & 0o077) { m.swap = true; return ok(`swapon: ${pos[0]}: permissions non sûres ${(n.mode & 0o777).toString(8).padStart(4, "0")}, 0600 conseillé.`); }
        m.swap = true; return ok();
      }
      case "id": {
        const qui = pos[0] || m.util; const gs = pos[0] ? groupesDuCompte(m, qui) : m.groupes; if (!gs) return ko(`id: '${qui}' : utilisateur inexistant`);
        const pw = lirePasswd(m), gr = lireGroupes(m); const c = pw.find(x => x.nom === qui); const uid = qui === "root" ? 0 : c?.uid ?? 1000;
        const gid = x => gr.find(g => g.nom === x)?.gid ?? (x === qui ? uid : 1001);
        return ok(`uid=${uid}(${qui}) gid=${gid(gs[0])}(${gs[0]}) groupes=${gs.map(x => `${gid(x)}(${x})`).join(",")}`);
      }
      case "groups": { if (!pos[0]) return ok(m.groupes.join(" ")); const gs = groupesDuCompte(m, pos[0]); return gs ? ok(`${pos[0]} : ${gs.join(" ")}`) : ko(`groups: '${pos[0]}' : utilisateur inexistant`); }
      case "date": return ok("ven. 18 déc. 2026 10:42:00 CET");
      case "uptime": return ok(" 10:42:00 up 12 days,  3:14,  1 user,  load average: 0.08, 0.03, 0.01");
      case "clear": return { sortie:[{ t:"", clear:1 }], code:0 };
      case "true": return ok();
      case "false": return { sortie:[], code:1 };
      case "history": return ok(this.historique.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`));
      case "echo": { const n = a[0] === "-n"; const t = (n ? a.slice(1) : a).join(" "); return ok(t); }
      case "cd": {
        let cible = a[0] ?? m.home;
        if (cible === "-") cible = m.ancien || m.cwd;
        const abs = this.abs(cible), n = noeudDe(m.fs, abs);
        if (!n) return ko(`bash: cd: ${a[0]}: Aucun fichier ou dossier de ce type`);
        if (n.type !== "d") return ko(`bash: cd: ${a[0]}: N'est pas un dossier`);
        if (!this.peut(n, "x")) return ko(`bash: cd: ${a[0]}: Permission non accordée`);
        m.ancien = m.cwd; m.cwd = abs; m.env.PWD = abs; return ok();
      }
      case "ls": {
        const pos1 = pos.filter(x => x !== "-1"), cibles = pos1.length ? pos1 : ["."], unParLigne = a.includes("-1");
        const res = [];
        for (const c of cibles) {
          const n = this.n(c);
          if (!n) { res.push({ t:`ls: impossible d'accéder à '${c}': Aucun fichier ou dossier de ce type`, err:1 }); continue; }
          if (n.type === "d" && !this.peut(n, "r")) { res.push({ t:`ls: impossible d'ouvrir le répertoire '${c}': Permission non accordée`, err:1 }); continue; }
          const dossier = n.type === "d" && !opts.includes("d");   // ls -d : le dossier lui-même, pas son contenu
          let noms = dossier ? Object.keys(n.enfants).sort() : [c];
          if (dossier && !opts.includes("a")) noms = noms.filter(x => !x.startsWith("."));
          if (dossier && opts.includes("a")) noms = [".", "..", ...noms];
          if (cibles.length > 1 && dossier) res.push({ t:`${c}:` });
          const ent = x => !dossier ? n : x === "." ? n : x === ".." ? noeudDe(m.fs, this.abs(c + "/..")) : n.enfants[x];
          if (opts.includes("l")) { if (dossier) res.push({ t:`total ${noms.length * 4}` }); noms.forEach(x => { const e = ent(x); res.push({ t: ligneLs(e, x, opts.includes("h")), cls: e.type === "d" ? "dir" : (e.mode & 0o111) ? "exe" : "" }); }); }
          else if (noms.length && unParLigne) noms.forEach(x => res.push({ t:x }));
          else if (noms.length) res.push({ t: noms.join("  "), noms: noms.map(x => [x, ent(x)?.type === "d" ? "dir" : (ent(x)?.mode & 0o111) && ent(x)?.type === "f" ? "exe" : ""]) });
        }
        return { sortie:res, code: res.some(r => r.err) ? 2 : 0 };
      }
      case "tree": { const n = this.n(pos[0] || "."); if (!n || n.type !== "d") return ko(`${pos[0]} [erreur à l'ouverture du dossier]`); const out = [pos[0] || "."]; let nd = 0, nf = 0; const rec = (d, pre) => { const ks = Object.keys(d.enfants).filter(x => !x.startsWith(".")).sort(); ks.forEach((k, i) => { const e = d.enfants[k], der = i === ks.length - 1; out.push(pre + (der ? "└── " : "├── ") + k); if (e.type === "d") { nd++; rec(e, pre + (der ? "    " : "│   ")); } else nf++; }); }; rec(n, ""); out.push("", `${nd} directories, ${nf} files`); return ok(out); }
      case "mkdir": {
        if (!pos.length) return ko("mkdir: opérande manquant");
        for (const p of pos) {
          const abs = this.abs(p); if (noeudDe(m.fs, abs)) { if (opts.includes("p")) continue; return ko(`mkdir: impossible de créer le répertoire « ${p} »: Le fichier existe`); }
          const [par] = parentEtNom(m.fs, abs);
          if (!par) { if (!opts.includes("p")) return ko(`mkdir: impossible de créer le répertoire « ${p} »: Aucun fichier ou dossier de ce type`); }
          else if (!this.peut(par, "w")) return ko(`mkdir: impossible de créer le répertoire « ${p} »: Permission non accordée`);
          mkdirP(m.fs, abs, this.courant());
        }
        return ok();
      }
      case "touch": {
        if (!pos.length) return ko("touch: opérande de fichier manquant");
        for (const p of pos) { const abs = this.abs(p); if (noeudDe(m.fs, abs)) continue; const [par, nom] = parentEtNom(m.fs, abs); if (!par || par.type !== "d") return ko(`touch: impossible de faire un touch '${p}': Aucun fichier ou dossier de ce type`); if (!this.peut(par, "w")) return ko(`touch: impossible de faire un touch '${p}': Permission non accordée`); par.enfants[nom] = creerNoeud("f", { proprio:this.courant() }); }
        return ok();
      }
      case "cat": {
        if (!pos.length) return entree !== null ? ok(lignesDe(entree || "\n")) : ok();
        const res = []; let code = 0;
        for (const p of pos) { const r = this.lire(p); if (r.err) { res.push({ t:"cat: " + r.err, err:1 }); code = 1; } else if (r.txt) res.push(...lignesDe(r.txt).map(t => ({ t }))); }
        return { sortie:res, code };
      }
      case "head": case "tail": {
        let n = 10; const i = a.indexOf("-n"); if (i >= 0) n = +a[i + 1]; else { const o = a.find(x => /^-\d+$/.test(x)); if (o) n = +o.slice(1); }
        const fichiers = a.filter((x, k) => !x.startsWith("-") && a[k - 1] !== "-n");
        let txt = entree; if (fichiers.length) { const r = this.lire(fichiers[0]); if (r.err) return ko(`${cmd}: ${r.err}`); txt = r.txt; }
        const l = lignesDe(txt || ""); return ok(cmd === "head" ? l.slice(0, n) : l.slice(-n));
      }
      case "wc": {
        let txt = entree, nom = ""; if (pos.length) { const r = this.lire(pos[0]); if (r.err) return ko("wc: " + r.err); txt = r.txt; nom = " " + pos[0]; }
        txt = txt || ""; const nl = (txt.match(/\n/g) || []).length, nw = txt.split(/\s+/).filter(Boolean).length, nc = new TextEncoder().encode(txt).length;
        if (opts === "l") return ok(nl + nom); if (opts === "w") return ok(nw + nom); if (opts === "c") return ok(nc + nom);
        return ok(`${String(nl).padStart(2)} ${String(nw).padStart(2)} ${String(nc).padStart(3)}${nom}`);
      }
      case "grep": {
        const motif = pos[0]; if (motif === undefined) return ko("Utilisation : grep [OPTION]... MOTIFS [FICHIER]...", 2);
        const fichiers = pos.slice(1), rec = /r|R/.test(opts), plusieurs = fichiers.length > 1 || rec;
        let re; try { re = new RegExp(motif, opts.includes("i") ? "i" : ""); } catch(e) { re = new RegExp(motif.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), opts.includes("i") ? "i" : ""); }
        const out = []; let trouve = 0, erreur = false;
        const garder = t => re.test(t) !== opts.includes("v");
        const fouiller = (chemin, nom) => {
          const n = noeudDe(m.fs, chemin);
          if (!n) { out.push({ t:`grep: ${nom}: Aucun fichier ou dossier de ce type`, err:1 }); erreur = true; return; }
          if (n.type === "d") {
            if (!rec) { out.push({ t:`grep: ${nom}: est un dossier`, err:1 }); erreur = true; return; }
            if (!this.peut(n, "r") || !this.peut(n, "x")) { out.push({ t:`grep: ${nom}: Permission non accordée`, err:1 }); erreur = true; return; }
            for (const k of Object.keys(n.enfants).sort()) fouiller(chemin.replace(/\/$/, "") + "/" + k, nom.replace(/\/$/, "") + "/" + k);
            return;
          }
          if (!this.peut(n, "r")) { out.push({ t:`grep: ${nom}: Permission non accordée`, err:1 }); erreur = true; return; }
          lignesDe(n.contenu || "").forEach((t, i) => { if (garder(t)) { trouve++; if (!opts.includes("c")) out.push({ t:(plusieurs ? nom + ":" : "") + (opts.includes("n") ? (i + 1) + ":" : "") + t }); } });
        };
        if (fichiers.length) for (const f of fichiers) fouiller(this.abs(f), f);
        else if (rec) fouiller(m.cwd, ".");
        else lignesDe(entree || "").forEach((t, i) => { if (garder(t)) { trouve++; if (!opts.includes("c")) out.push({ t:(opts.includes("n") ? (i + 1) + ":" : "") + t }); } });
        if (opts.includes("c")) out.push({ t:String(trouve) });
        return { sortie:out, code: erreur ? 2 : trouve ? 0 : 1 };
      }
      case "cut": {
        let d = "\t", f = "1", fic = null;
        for (let i = 0; i < a.length; i++) { const x = a[i]; if (x === "-d") d = a[++i]; else if (x.startsWith("-d")) d = x.slice(2); else if (x === "-f") f = a[++i]; else if (x.startsWith("-f")) f = x.slice(2); else if (!x.startsWith("-")) fic = x; }
        if (d === undefined || d.length !== 1) return ko("cut: le délimiteur doit être un seul caractère");
        let txt = entree; if (fic) { const r = this.lire(fic); if (r.err) return ko("cut: " + r.err); txt = r.txt; }
        const champs = new Set(); for (const p of String(f).split(",")) { const [x, y] = p.split("-"); if (y === undefined) champs.add(+x); else for (let k = +x || 1; k <= (y === "" ? 99 : +y); k++) champs.add(k); }
        return ok(lignesDe(txt || "").map(l => l.includes(d) ? l.split(d).filter((_, k) => champs.has(k + 1)).join(d) : l));
      }
      case "fold": {
        let w = 80; const i = a.indexOf("-w"); if (i >= 0) w = +a[i + 1]; else { const o = a.find(x => /^-w\d+$/.test(x)); if (o) w = +o.slice(2); }
        const fic = a.filter((x, k) => !x.startsWith("-") && a[k - 1] !== "-w")[0];
        let txt = entree; if (fic) { const r = this.lire(fic); if (r.err) return ko("fold: " + r.err); txt = r.txt; }
        const res = []; for (const l of lignesDe(txt || "")) { if (!l) { res.push(""); continue; } const cs = [...l]; for (let k = 0; k < cs.length; k += w) res.push(cs.slice(k, k + w).join("")); }
        return ok(res);
      }
      case "tr": {
        const serre = opts.includes("s"), suppr = opts.includes("d"), ens = a.filter(x => !/^-[sd]+$/.test(x));
        const classe = { upper:"A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜ", lower:"a-zàâäçéèêëîïôöùûü", punct:"!-/:-@\\[-`{-~’«»…", space:" \\t\\n\\r", digit:"0-9", alpha:"A-Za-zÀ-ÿ" };
        const versRe = e => "[" + e.replace(/^\[(.*)\]$/, (x, y) => /\[:/.test(y) ? y : x).replace(/\[:(\w+):\]/g, (x, c) => classe[c] || "").replace(/^\[|\]$/g, "").replace(/\\n/g, "\\n") + "]";
        const deplie = e => { const cs = []; const t = e.replace(/\\n/g, "\n").replace(/\\t/g, "\t"); for (let k = 0; k < t.length; k++) { if (t[k + 1] === "-" && t[k + 2]) { for (let c = t.charCodeAt(k); c <= t.charCodeAt(k + 2); c++) cs.push(String.fromCharCode(c)); k += 2; } else cs.push(t[k]); } return cs; };
        let txt = entree || "";
        if (suppr) return { sortie: lignesDe(txt.replace(new RegExp(versRe(ens[0]), "g"), "")).map(t => ({ t })), code:0 };
        const [e1, e2] = ens; if (!e1 || e2 === undefined) return ko("tr: opérande manquant");
        if (/\[:upper:\]/.test(e1) && /\[:lower:\]/.test(e2)) txt = txt.toLowerCase();
        else if (/\[:lower:\]/.test(e1) && /\[:upper:\]/.test(e2)) txt = txt.toUpperCase();
        else if (/\[:/.test(e1)) { const rempl = e2.replace(/\\n/g, "\n"); txt = txt.replace(new RegExp(versRe(e1) + (serre ? "+" : ""), "g"), rempl[0] ?? ""); }
        else { const d1 = deplie(e1), d2 = deplie(e2); txt = [...txt].map(c => { const k = d1.indexOf(c); return k < 0 ? c : (d2[Math.min(k, d2.length - 1)] ?? c); }).join(""); if (serre) for (const c of new Set(d2)) txt = txt.replace(new RegExp(c.replace(/[.*+?^${}()|[\]\\\n]/g, x => x === "\n" ? "\\n" : "\\" + x) + "+", "g"), c); }
        return { sortie: lignesDe(txt).map(t => ({ t })), code:0 };
      }
      case "find": {
        const dep = a[0] && !a[0].startsWith("-") ? a[0] : "."; let type = null, nomRe = null;
        for (let i = 0; i < a.length; i++) { if (a[i] === "-type") type = a[++i]; else if (a[i] === "-name") { const g = a[++i]; nomRe = new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$"); } }
        const n0 = this.n(dep); if (!n0) return ko(`find: '${dep}': Aucun fichier ou dossier de ce type`);
        const out = [], errs = [];
        const rec = (n, ch) => { const nom = ch.split("/").pop(); if ((!type || (type === "d") === (n.type === "d")) && (!nomRe || nomRe.test(nom))) out.push({ t:ch }); if (n.type === "d") { if (!this.peut(n, "r") || !this.peut(n, "x")) { out.push({ t:`find: '${ch}': Permission non accordée`, err:1 }); return; } for (const k of Object.keys(n.enfants).sort()) rec(n.enfants[k], ch.replace(/\/$/, "") + "/" + k); } };
        rec(n0, dep);
        return { sortie:out, code: out.some(l => l.err) ? 1 : 0 };
      }
      case "sed": {
        const prog = a.find(x => /^s(.)/.test(x)); const fic = a.filter(x => x !== prog && !x.startsWith("-"))[0];
        const mm = prog && prog.match(/^s(.)((?:\\.|(?!\1).)*)\1((?:\\.|(?!\1).)*)\1([gi]*)$/);
        if (!mm) return ko("sed: -e expression #1, char 1: commande inconnue");
        let txt = entree; if (fic) { const r = this.lire(fic); if (r.err) return ko("sed: impossible de lire " + r.err); txt = r.txt; }
        const re = new RegExp(mm[2].replace(new RegExp("\\\\" + mm[1].replace(/[.*+?^${}()|[\]\\/]/g, "\\$&"), "g"), mm[1]), mm[4].includes("g") ? "g" : "" + (mm[4].includes("i") ? "i" : ""));
        const rempl = mm[3].replace(/\\(\d)/g, "$$$1").replace(/&/g, "$$&");
        return ok(lignesDe(txt || "").map(l => l.replace(re, rempl)));
      }
      case "sort": { let txt = entree; if (pos.length) { const r = this.lire(pos[0]); if (r.err) return ko("sort: " + r.err); txt = r.txt; } let l = lignesDe(txt || ""); l = opts.includes("n") ? l.sort((x, y) => parseFloat(x) - parseFloat(y)) : l.sort((x, y) => x.localeCompare(y)); if (opts.includes("r")) l.reverse(); return ok(l); }
      case "uniq": { let txt = entree; if (pos.length) { const r = this.lire(pos[0]); if (r.err) return ko("uniq: " + r.err); txt = r.txt; } const l = lignesDe(txt || ""), res = []; for (const x of l) { if (res.length && res[res.length - 1][0] === x) res[res.length - 1][1]++; else res.push([x, 1]); } return ok(res.map(([x, n]) => opts.includes("c") ? `${String(n).padStart(7)} ${x}` : x)); }
      case "rm": {
        if (!pos.length) return ko("rm: opérande manquant");
        for (const p of pos) {
          const abs = this.abs(p), n = noeudDe(m.fs, abs);
          if (!n) { if (opts.includes("f")) continue; return ko(`rm: impossible de supprimer '${p}': Aucun fichier ou dossier de ce type`); }
          if (n.type === "d" && !opts.includes("r") && !opts.includes("R")) return ko(`rm: impossible de supprimer '${p}': est un dossier`);
          const [par, nom] = parentEtNom(m.fs, abs);
          if (!this.peut(par, "w")) return ko(`rm: impossible de supprimer '${p}': Permission non accordée`);
          delete par.enfants[nom];
        }
        return ok();
      }
      case "rmdir": { for (const p of pos) { const n = this.n(p); if (!n) return ko(`rmdir: impossible de supprimer '${p}': Aucun fichier ou dossier de ce type`); if (n.type !== "d") return ko(`rmdir: impossible de supprimer '${p}': N'est pas un dossier`); if (Object.keys(n.enfants).length) return ko(`rmdir: impossible de supprimer '${p}': Le dossier n'est pas vide`); const [par, nom] = parentEtNom(m.fs, this.abs(p)); delete par.enfants[nom]; } return ok(); }
      case "mv": case "cp": {
        if (pos.length < 2) return ko(`${cmd}: opérande de fichier cible manquant après '${pos[0] || ""}'`);
        const dest = pos[pos.length - 1], srcs = pos.slice(0, -1);
        for (const s of srcs) {
          const sa = this.abs(s), sn = noeudDe(m.fs, sa);
          if (!sn) return ko(`${cmd}: impossible d'évaluer '${s}': Aucun fichier ou dossier de ce type`);
          if (cmd === "cp" && sn.type === "d" && !opts.includes("r") && !opts.includes("R")) return ko(`cp: -r non spécifié ; omission du répertoire '${s}'`);
          let da = this.abs(dest); const dn = noeudDe(m.fs, da);
          if (dn && dn.type === "d") da = da + "/" + decouper(sa).pop();
          const [dp, dnom] = parentEtNom(m.fs, da);
          if (!dp) return ko(`${cmd}: impossible de créer '${dest}': Aucun fichier ou dossier de ce type`);
          if (!this.peut(dp, "w")) return ko(`${cmd}: impossible de créer '${dest}': Permission non accordée`);
          if (cmd === "cp" && sn.type === "f" && !this.peut(sn, "r")) return ko(`cp: impossible d'ouvrir '${s}' en lecture: Permission non accordée`);
          dp.enfants[dnom] = cmd === "cp" ? { ...cloner(sn), proprio:this.courant() } : sn;
          if (cmd === "mv") { const [sp, snom] = parentEtNom(m.fs, sa); if (sp !== dp || snom !== dnom) delete sp.enfants[snom]; }
        }
        return ok();
      }
      case "chmod": {
        const [modeTxt, ...fs] = a.filter(x => x !== "-R");
        if (!fs.length) return ko("chmod: opérande manquant");
        for (const p of fs) {
          const n = this.n(p); if (!n) return ko(`chmod: impossible d'accéder à '${p}': Aucun fichier ou dossier de ce type`);
          if (n.proprio !== m.util && m.util !== "root") return ko(`chmod: modification des droits de '${p}': Opération non permise`);
          const nm = appliquerChmod(n.mode, modeTxt); if (nm === null) return ko(`chmod: mode incorrect : « ${modeTxt} »`);
          n.mode = nm;
        }
        return ok();
      }
      case "chown": {
        if (m.util !== "root") return ko(`chown: modification du propriétaire de '${pos[1] || ""}': Opération non permise`);
        const [qui, ...fs] = pos; const [u, g] = qui.split(":");
        for (const p of fs) { const n = this.n(p); if (!n) return ko(`chown: impossible d'accéder à '${p}': Aucun fichier ou dossier de ce type`); const app = x => { if (u) x.proprio = u; if (g) x.groupe = g; if (opts.includes("R") && x.type === "d") Object.values(x.enfants).forEach(app); }; app(n); }
        return ok();
      }
      case "sudo": {
        while (a[0] === "-E") a.shift();   // -E : garder les variables d'environnement (sans effet ici)
        if (!a.length) return ko("usage: sudo commande");
        if (!m.sudo || !m.groupes.includes("sudo")) return ko(`${m.util} n'est pas dans le fichier sudoers. Cet incident sera signalé.`);
        if (a[0] === "-l") return ok(`User ${m.util} may run the following commands on ${m.nom}:`, "    (ALL : ALL) ALL", ...(m.sudoSansMotDePasse !== false ? ["    (ALL) NOPASSWD: ALL"] : []));
        if (a[0] === "-i") return this.devenir("root", true);
        if (a[0] === "su") return this.su(a.slice(1), true);
        let cible = "root", reste = a; if (a[0] === "-u") { cible = a[1]; reste = a.slice(2); if (!groupesDuCompte(m, cible)) return ko(`sudo: utilisateur inconnu : ${cible}`); }
        const avant = m.util, gr = m.groupes; m.util = cible; m.groupes = cible === "root" ? ["root"] : groupesDuCompte(m, cible);
        let r; try { r = this.commande(reste, entree, fond); } finally { m.util = avant; m.groupes = gr; }
        return r;
      }
      case "export": { for (const x of a) { const [n, ...v] = x.split("="); if (v.length) m.env[n] = v.join("="); else m.env[n] = m.env[n] ?? ""; } return ok(); }
      case "unset": { a.forEach(n => delete m.env[n]); return ok(); }
      case "env": case "printenv": { if (cmd === "printenv" && pos.length) return m.env[pos[0]] !== undefined ? ok(m.env[pos[0]]) : { sortie:[], code:1 }; return ok(Object.entries(m.env).map(([k, v]) => `${k}=${v}`)); }
      case "which": case "type": return pos[0] && (CMDS.has(pos[0])) ? ok(`/usr/bin/${pos[0]}`) : { sortie:[], code:1 };
      case "man": case "help": return ok(pos[0] ? `${pos[0]} — ${MANS[pos[0]] || "pas de page de manuel dans ce terminal simulé"}` : "Quelle page de manuel voulez-vous ?");
      case "nano": case "vim": case "vi": {
        const f = pos[0], n = f ? this.n(f) : null;
        if (n && n.type === "d") return ko(cmd === "nano" ? `nano : « ${f} » est un dossier` : `${cmd} : « ${f} » est un dossier`);
        this.ed = new EditeurTerminal(this, cmd === "nano" ? "nano" : "vim", f, m.util === "root");
        return ok();
      }
      case "code": return ko(`code : pas d'éditeur graphique dans ce terminal. Utilise nano : nano ${pos[0] || "fichier"}`);
      case "su": return this.su(a, m.util === "root");
      case "useradd": case "adduser": case "usermod": case "passwd": case "groupadd": case "userdel": case "deluser": return this.comptes(cmd, a);
      case "visudo": return m.util === "root" ? ok("(visudo ouvrirait /etc/sudoers dans un éditeur et vérifierait la syntaxe avant d'enregistrer)") : ko("visudo: /etc/sudoers: Permission non accordée");
      case "exit": case "logout": {
        const p = this.pile.pop(); if (!p) return ok("(tu es déjà sur ta machine : rien à quitter)");
        if (p.sudoShell) { this.restaurer(p); return ok("logout"); }
        this.m = p.m; return ok("logout", `Connection to ${p.vers} closed.`);
      }
      case "ssh": return this.ssh(a);
      case "ssh-keygen": {
        if (a.includes("-lf") || (a.includes("-l") && a.includes("-f"))) {   // empreinte d'une clé
          const f = a[a.indexOf(a.includes("-lf") ? "-lf" : "-f") + 1]; const n = f && this.n(f);
          if (!n || n.type !== "f") return ko(`${f}: No such file or directory`);
          const pub = n.contenu.trim().replace(/^-----BEGIN[\s\S]*/, ""); const [typ, , ...com] = (pub || n.contenu.trim()).split(" ");
          return ok(`256 SHA256:${btoa(unescape(encodeURIComponent(pub || n.contenu.trim()))).slice(10, 53)} ${com.join(" ") || m.util + "@" + m.nom} (${(typ || "ssh-ed25519").replace(/^ssh-/, "").toUpperCase()})`);
        }
        const ssh = mkdirP(m.fs, m.home + "/.ssh", m.util); ssh.mode = 0o700;
        const type = a[a.indexOf("-t") + 1] && a.includes("-t") ? a[a.indexOf("-t") + 1] : "ed25519";
        const nom = `id_${type}`;
        if (ssh.enfants[nom]) return ok(`${m.home}/.ssh/${nom} existe déjà.`);
        const pub = `ssh-${type} AAAAC3NzaC1lZDI1NTE5AAAAI${Math.random().toString(36).slice(2, 12)} ${m.util}@${m.nom}`;
        ssh.enfants[nom] = creerNoeud("f", { contenu:"-----BEGIN OPENSSH PRIVATE KEY-----\n(secret : ne jamais la partager)\n-----END OPENSSH PRIVATE KEY-----\n", mode:0o600, proprio:m.util });
        ssh.enfants[nom + ".pub"] = creerNoeud("f", { contenu:pub + "\n", mode:0o644, proprio:m.util });
        return ok(`Generating public/private ${type} key pair.`, `Your identification has been saved in ${m.home}/.ssh/${nom}`, `Your public key has been saved in ${m.home}/.ssh/${nom}.pub`, "The key fingerprint is:", `SHA256:${btoa(unescape(encodeURIComponent(pub))).slice(10, 53)} ${m.util}@${m.nom}`);
      }
      case "ssh-copy-id": {
        const cible = pos[0]; if (!cible) return ko("Usage: ssh-copy-id [-i identity_file] [user@]machine");
        const [u, hte] = cible.includes("@") ? cible.split("@") : [m.util, cible];
        const dist = this.machines[hte]; if (!dist) return ko(`ssh: Could not resolve hostname ${hte}: Name or service not known`, 255);
        const pubN = Object.entries(noeudDe(m.fs, m.home + "/.ssh")?.enfants || {}).find(([k]) => k.endsWith(".pub"));
        if (!pubN) return ko("/usr/bin/ssh-copy-id: ERROR: No identities found");
        const home = u === "root" ? "/root" : "/home/" + u;
        const d = mkdirP(dist.fs, home + "/.ssh", u); d.mode = 0o700;
        const ak = d.enfants.authorized_keys || (d.enfants.authorized_keys = creerNoeud("f", { contenu:"", mode:0o600, proprio:u }));
        if (!ak.contenu.includes(pubN[1].contenu.trim())) ak.contenu += pubN[1].contenu;
        return ok(`${u}@${hte}'s password: `, "", "Number of key(s) added: 1", "", `Now try logging into the machine, with:   "ssh '${u}@${hte}'"`);
      }
      case "ps": return this.ps(a);
      case "kill": case "pkill": {
        const sig = a.find(x => /^-(\d+|[A-Z]+)$/.test(x)), cibles = a.filter(x => x !== sig && !x.startsWith("-"));
        if (!cibles.length) return ko(`${cmd}: usage: ${cmd} [-s sigspec | -n signum | -sigspec] pid`);
        const res = [];
        for (const cible of cibles) {
          const vises = m.processus.filter(p => cmd === "kill" ? String(p.pid) === cible : p.cmd.split(" ")[0].replace(/^-/, "").split("/").pop().includes(cible));
          if (!vises.length) { if (cmd === "kill") res.push({ t:`bash: kill: (${cible}) - Aucun processus de ce type`, err:1 }); continue; }
          for (const v of vises) {
            if (v.user !== m.util && m.util !== "root") { res.push({ t:`bash: kill: (${v.pid}) - Opération non permise`, err:1 }); continue; }
            m.processus.splice(m.processus.indexOf(v), 1); m.ecoute = m.ecoute.filter(e => e.pid !== v.pid);
          }
        }
        return { sortie:res, code: res.length ? 1 : 0 };
      }
      case "sleep": {
        const n = parseFloat(pos[0]); if (isNaN(n)) return ko("sleep: opérande manquant");
        if (fond) { const pid = this.nouveauPid(); m.processus.push({ pid, ppid:m.bashPid, user:m.util, tty:m.tty, stime:"19:48", cmd:"sleep " + pos[0] }); this.jobs = (this.jobs || 0) + 1; return ok(`[${this.jobs}] ${pid}`); }
        if (n >= 30) this.premierPlan({ processus:[{ cmd:"sleep " + pos[0] }] }, "sleep " + pos[0]);   // une longue attente garde le terminal (Ctrl-C l'arrête)
        return ok();
      }
      case "systemctl": return this.systemctl(pos);
      case "git": return this.git(a);
      case "free": return ok("               total        used        free      shared  buff/cache   available", "Mem:           914Mi       404Mi       316Mi        31Mi       193Mi       331Mi", m.swap ? "Swap:          2.0Gi          0B       2.0Gi" : "Swap:             0B          0B          0B");
      case "ip": return this.ipCmd(pos);
      case "ping": return this.ping(a);
      case "ss": return this.ss(opts);
      case "nc": case "netcat": return this.ncCmd(a);
      case "^C": return ok();
      case "curl": case "wget": case "dig": case "nslookup": case "host": case "docker": case "nginx": case "certbot": case "npm": case "node": case "apt": case "apt-get": case "netstat": case "journalctl": case "sftp": case "scp": case "top": case "htop": case "df": case "du":
        return ko(`${cmd} : cette commande n'est pas simulée dans cet exercice.`, 127);
      default:
        if (cmd.startsWith("./") || cmd.startsWith("/")) { const n = this.n(cmd); if (!n) return ko(`bash: ${cmd}: Aucun fichier ou dossier de ce type`, 127); if (n.type === "d") return ko(`bash: ${cmd}: est un dossier`, 126); if (!this.peut(n, "x")) return ko(`bash: ${cmd}: Permission non accordée`, 126); const echo = n.contenu.split("\n").filter(l => /^\s*echo /.test(l)).map(l => l.replace(/^\s*echo\s+/, "").replace(/^["']|["']$/g, "")); return ok(echo.length ? echo : []); }
        return ko(`${cmd} : commande introuvable`, 127);
    }
  }
  effet(e){
    const m = e.machine ? this.machines[e.machine] : this.m; if (!m) return;
    const abs = p => p.startsWith("/") ? normChemin(p) : normChemin((p.startsWith("~") ? m.home + p.slice(1) : m === this.m ? m.cwd + "/" + p : m.home + "/" + p));
    if (e.ecrire) for (const [p, c] of Object.entries(e.ecrire)) { const a = abs(p); mkdirP(m.fs, a.replace(/\/[^/]+$/, ""), m.util); ecrireFichier(m.fs, a, lignes(c) + "\n", m.util); }
    if (e.supprimer) for (const p of e.supprimer) { const [par, nom] = parentEtNom(m.fs, abs(p)); if (par) delete par.enfants[nom]; }
    if (e.service) for (const [n, v] of Object.entries(e.service)) m.services[n] = { ...(m.services[n] || {}), ...v };
    if (e.processus) m.processus.push(...cloner(e.processus));
    if (e.env) Object.assign(m.env, e.env);
    if (e.ecoute) m.ecoute.push(...cloner(e.ecoute));
  }
  /* changer d'utilisateur sur la machine courante (su, sudo -i) ; exit revient */
  devenir(u, login){
    const m = this.m, c = lirePasswd(m).find(x => x.nom === u);
    this.pile.push({ m, util:m.util, groupes:m.groupes, home:m.home, cwd:m.cwd, env:{ HOME:m.env.HOME, USER:m.env.USER, PWD:m.env.PWD }, sudoShell:true });
    m.util = u; m.groupes = groupesDuCompte(m, u) || [u];
    const home = u === "root" ? "/root" : c?.home || "/home/" + u; const h = noeudDe(m.fs, home);
    m.home = h ? home : "/"; m.env.HOME = m.home; m.env.USER = u;
    const out = [];
    if (!h) out.push({ t:"No directory, logging in with HOME=/" });
    if (login || !h) { m.cwd = m.home; m.env.PWD = m.cwd; }
    return { sortie:out, code:0 };
  }
  restaurer(p){ const m = p.m; m.util = p.util; m.groupes = p.groupes; if (p.home) { m.home = p.home; m.cwd = p.cwd; Object.assign(m.env, p.env); } }
  su(a, autorise){
    const m = this.m; let shell = null; const r = [];
    for (let i = 0; i < a.length; i++) { if (a[i] === "-s" || a[i] === "--shell") { shell = a[++i]; continue; } r.push(a[i]); }
    const login = r.includes("-l") || r.includes("-") || r.includes("--login");
    const u = r.filter(x => !x.startsWith("-"))[0] || "root";
    const c = u === "root" ? { shell:"/bin/bash" } : lirePasswd(m).find(x => x.nom === u);
    if (!c) return { sortie:[{ t:`su: l'utilisateur ${u} n'existe pas ou le compte utilisateur n'est pas un compte local`, err:1 }], code:1 };
    if (!autorise) return { sortie:[{ t:"Mot de passe : " }, { t:"su: Échec de l'authentification", err:1 }], code:1 };
    const sh = shell || c.shell;
    if (/nologin|false/.test(sh)) { const h = noeudDe(m.fs, c.home || "/home/" + u); return { sortie:[...(h ? [] : [{ t:"No directory, logging in with HOME=/" }]), { t:"This account is currently not available.", err:1 }], code:1 }; }
    return this.devenir(u, login);
  }
  /* useradd, usermod, passwd, groupadd, userdel, deluser : root seulement */
  comptes(cmd, a){
    const m = this.m; const ok = (...l) => ({ sortie:l.flat().map(t => ({ t })), code:0 }); const ko = (t, c = 1) => ({ sortie:String(t).split("\n").map(t => ({ t, err:1 })), code:c });
    const pw = lirePasswd(m), gr = lireGroupes(m), ligneP = c => `${c.nom}:x:${c.uid}:${c.gid}:${c.gecos || ""}:${c.home}:${c.shell}`, ligneG = g => `${g.nom}:x:${g.gid}:${g.membres.join(",")}`;
    const opt = (...noms) => { for (const n of noms) { const i = a.indexOf(n); if (i >= 0) return a[i + 1]; } return undefined; };
    const nonOpt = () => { const r = []; for (let i = 0; i < a.length; i++) { if (/^-(a?G|[sgdlpcu])$|^--(shell|groups|gid|home|login|comment|uid)$/.test(a[i])) { i++; continue; } if (!a[i].startsWith("-")) r.push(a[i]); } return r; };
    const nonRoot = () => m.util !== "root";
    if (cmd === "passwd") {
      const u = nonOpt()[0] || m.util;
      if (u !== m.util && nonRoot()) return ko("passwd : Vous ne pouvez pas voir ou modifier les informations de mot de passe pour " + u + ".");
      if (!pw.some(c => c.nom === u) && u !== "root") return ko(`passwd : l'utilisateur « ${u} » n'existe pas`);
      if (a.includes("--lock") || a.includes("-l")) { if (nonRoot()) return ko("passwd : Permission refusée."); return ok("passwd : informations d'expiration du mot de passe modifiées."); }
      return ok("Nouveau mot de passe : ", "Retapez le nouveau mot de passe : ", "passwd : le mot de passe a été mis à jour avec succès");
    }
    if (nonRoot()) return ko(`${cmd}: Permission non accordée.\n${cmd}: impossible de verrouiller /etc/passwd ; réessayez plus tard.`);
    if (cmd === "useradd" || cmd === "adduser") {
      const u = nonOpt()[0]; if (!u) return ko("Utilisation : useradd [options] IDENTIFIANT");
      if (pw.some(c => c.nom === u)) return ko(`useradd : l'utilisateur « ${u} » existe déjà`, 9);
      const sys = a.includes("--system") || a.includes("-r");
      const uid = sys ? Math.min(999, ...pw.filter(c => c.uid < 1000 && c.uid >= 100 && c.uid < 65534).map(c => c.uid)) - (pw.some(c => c.uid === 999) ? 1 : 0) : Math.max(999, ...pw.filter(c => c.uid >= 1000 && c.uid < 65534).map(c => c.uid)) + 1;
      const id = sys && !pw.some(c => c.uid === 999) ? 999 : uid;
      const home = opt("-d", "--home") || "/home/" + u, shell = opt("-s", "--shell") || (sys ? "/usr/sbin/nologin" : "/bin/sh");
      pw.push({ nom:u, uid:id, gid:id, gecos:"", home, shell }); ecrireLignes(m, "/etc/passwd", pw.map(ligneP));
      if (!gr.some(g => g.nom === u)) { gr.push({ nom:u, gid:id, membres:[] }); ecrireLignes(m, "/etc/group", gr.map(ligneG)); }
      const sh = noeudDe(m.fs, "/etc/shadow"); if (sh) sh.contenu += `${u}:!:20440:0:99999:7:::\n`;
      if (a.includes("-m") || a.includes("--create-home")) { const d = mkdirP(m.fs, home, u); d.mode = 0o750; d.groupe = u; }
      const gs = opt("-G", "--groups"); if (gs) return this.comptes("usermod", ["-a", "-G", gs, u]);
      return ok();
    }
    if (cmd === "groupadd") {
      const g = nonOpt()[0]; if (!g) return ko("Utilisation : groupadd [options] GROUPE");
      if (gr.some(x => x.nom === g)) return ko(`groupadd : le groupe « ${g} » existe déjà`, 9);
      gr.push({ nom:g, gid:Math.max(1000, ...gr.filter(x => x.gid < 65534).map(x => x.gid)) + 1, membres:[] }); ecrireLignes(m, "/etc/group", gr.map(ligneG)); return ok();
    }
    if (cmd === "usermod") {
      const u = nonOpt()[0]; const c = pw.find(x => x.nom === u); if (!c) return ko(`usermod : l'utilisateur « ${u} » n'existe pas`, 6);
      const ajout = a.includes("-a") || a.includes("--append") || a.some(x => /^-a[G]$/.test(x)) || a.includes("-aG");
      const gs = opt("-G", "--groups", "-aG");
      if (gs !== undefined) {
        const liste = gs.split(",").filter(Boolean); const manque = liste.find(g => !gr.some(x => x.nom === g)); if (manque) return ko(`usermod : le groupe « ${manque} » n'existe pas`, 6);
        for (const g of gr) { if (liste.includes(g.nom)) { if (!g.membres.includes(u)) g.membres.push(u); } else if (!ajout && g.gid !== c.gid) g.membres = g.membres.filter(x => x !== u); }
        ecrireLignes(m, "/etc/group", gr.map(ligneG));
      }
      const sh = opt("-s", "--shell"); if (sh) { c.shell = sh; ecrireLignes(m, "/etc/passwd", pw.map(ligneP)); }
      return ok();
    }
    if (cmd === "deluser" && nonOpt().length === 2) {
      const [u, g] = nonOpt(); const G = gr.find(x => x.nom === g); if (!G) return ko(`/usr/sbin/deluser : le groupe « ${g} » n'existe pas.`);
      if (!G.membres.includes(u)) return ko(`/usr/sbin/deluser : l'utilisateur « ${u} » n'est pas membre du groupe « ${g} ».`);
      G.membres = G.membres.filter(x => x !== u); ecrireLignes(m, "/etc/group", gr.map(ligneG)); return ok(`Retrait de l'utilisateur « ${u} » du groupe « ${g} »...`, "Fait.");
    }
    if (cmd === "userdel" || cmd === "deluser") {
      const u = nonOpt()[0]; const c = pw.find(x => x.nom === u); if (!c) return ko(`${cmd} : l'utilisateur « ${u} » n'existe pas`, 6);
      ecrireLignes(m, "/etc/passwd", pw.filter(x => x !== c).map(ligneP));
      ecrireLignes(m, "/etc/group", gr.filter(g => !(g.nom === u && g.gid === c.gid)).map(g => ({ ...g, membres:g.membres.filter(x => x !== u) })).map(ligneG));
      if (a.includes("-r") || a.includes("--remove-home")) { const [par, nom] = parentEtNom(m.fs, c.home); if (par?.enfants?.[nom]) delete par.enfants[nom]; }
      return ok();
    }
    return ko(`${cmd} : option inconnue`);
  }
  /* un programme au premier plan : ses processus (une chaîne parent → enfant), le terminal lui appartient jusqu'à Ctrl-C */
  premierPlan(pp, cmdLigne){
    const m = this.m; let pere = m.bashPid; const pids = [];
    for (const x of pp.processus || [{ cmd:cmdLigne }]) { const pid = this.nouveauPid(); m.processus.push({ pid, ppid:x.parent === "precedent" || x.parent === undefined ? pere : m.bashPid, user:x.user || m.util, tty:m.tty, stime:"19:48", cmd:x.cmd }); pids.push(pid); pere = pid; }
    // "ecoute": [{ "adresse": "*", "port": 3000, "processus": "node-MainThread" }] : le dernier processus écoute tant qu'il tourne
    for (const e of pp.ecoute || []) m.ecoute.push({ user:m.util, ...e, pid:pids[pids.length - 1], temporaire:true });
    this.fg = { pids, quitter: pp.quitter };
  }
  /* ps, ps -f, ps -ef, ps -ef --forest, ps -f -u jde, ps aux */
  ps(a){
    const m = this.m, tous = [...m.processus, ...(this.enCours || [])];
    const bsd = a.length > 0 && /^[a-z]+$/.test(a[0]) && /a|x/.test(a[0]);   // ps aux (pas l’argument de -u)
    const opt = a.filter(x => /^-[a-zA-Z]+$/.test(x)).join("").replace(/-/g, "");
    const iu = a.indexOf("-u"), user = iu >= 0 ? a[iu + 1] : null, foret = a.includes("--forest");
    if (bsd) return { sortie:["USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND", ...tous.sort((x, y) => x.pid - y.pid).map(p => `${p.user.slice(0, 8).padEnd(8)} ${String(p.pid).padStart(7)}  0.0  ${(p.mem ?? 0.1).toFixed(1)}  ${String(p.vsz || 17000).padStart(5)} ${String(p.rss || 5000).padStart(5)} ${p.tty.padEnd(8)} ${p.tty === "?" ? "Ss  " : "S+  "} ${p.stime}   0:00 ${p.cmd}`)].map(t => ({ t, cls:"large" })), code:0 };
    let sel = /[eA]/.test(opt) ? tous : user ? tous.filter(p => p.user === user) : tous.filter(p => p.tty === m.tty && p.user === m.util);
    let ordre = [...sel].sort((x, y) => x.pid - y.pid), prefixes = new Map();
    if (foret) {
      const pids = new Set(sel.map(p => p.pid)), enfants = p => p.pid <= 1 ? [] : sel.filter(c => c.ppid === p.pid && c !== p).sort((x, y) => x.pid - y.pid);
      const racines = sel.filter(p => !pids.has(p.ppid) || p.ppid <= 1).sort((x, y) => (x.pid === 2 ? -1 : y.pid === 2 ? 1 : 0) || x.pid - y.pid);
      ordre = [];
      const marche = (p, chemin) => { ordre.push(p); prefixes.set(p, chemin.length ? " " + chemin.slice(0, -1).map(d => d ? "|   " : "    ").join("") + "\\_ " : ""); const es = enfants(p); es.forEach((c, i) => marche(c, [...chemin, i < es.length - 1])); };
      racines.forEach(r => marche(r, []));
    }
    const comm = c => c.split(" ")[0].replace(/^-/, "").split("/").pop().replace(/:$/, "");
    if (/f/.test(opt)) return { sortie:["UID          PID    PPID  C STIME TTY          TIME CMD", ...ordre.map(p => `${(p.user.length > 8 ? p.user.slice(0, 7) + "+" : p.user).padEnd(8)}${String(p.pid).padStart(8)}${String(p.ppid).padStart(8)}  0 ${p.stime} ${p.tty.padEnd(9)}00:00:00 ${prefixes.get(p) || ""}${p.cmd}`)].map(t => ({ t, cls:"large" })), code:0 };
    return { sortie:["    PID TTY          TIME CMD", ...ordre.map(p => `${String(p.pid).padStart(7)} ${p.tty.padEnd(9)}00:00:00 ${prefixes.get(p) || ""}${comm(p.cmd)}`)].map(t => ({ t, cls:"large" })), code:0 };
  }
  /* ---- réseau : "reseau": { "google.com": { "ip", "alias": [...], "ports": { "80": "http" | { "pair", "dit": [...], "premier" } | null }, "sites": { "www.google.com": html | { "/": html } }, "ping": false, "ms" } } ---- */
  hoteReseau(nom){
    const R = this.spec.reseau || {}, m = this.m;
    if (nom === "localhost" || nom === "127.0.0.1" || nom === m.nom || nom === m.ipPrivee) return { local:true, ip: nom === m.ipPrivee ? m.ipPrivee : "127.0.0.1", nom };
    for (const [cle, h] of Object.entries(R)) if (cle === nom || h.ip === nom || (h.alias || []).includes(nom)) return { ...h, nom, ip: h.ip || cle };
    const mach = this.machines[nom] || Object.values(this.machines).find(x => x.ip === nom);
    if (mach && mach !== m) return { ip: mach.ip || nom, nom, ports: { 22:null, ...Object.fromEntries(mach.ecoute.map(e => [e.port, e.http ? "http" : null])) }, ssh:true };
    if (/^\d+\.\d+\.\d+\.\d+$/.test(nom)) return { ip:nom, nom, ports:{}, ping:false };   // une adresse que personne n'occupe : rien ne répond
    return null;
  }
  ipCmd(pos){
    const m = this.m, sc = pos[0] || "";
    if (!/^(a|addr|address)$/.test(sc)) return { sortie:[{ t: sc ? `Object "${sc}" is unknown, try "ip help".` : "Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }", err:1 }], code:1 };
    const ip = m.ipPrivee, oct = ip.split(".").map(Number);
    return { sortie:[
      "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000", "    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00",
      "    inet 127.0.0.1/8 scope host lo", "       valid_lft forever preferred_lft forever", "    inet6 ::1/128 scope host", "       valid_lft forever preferred_lft forever",
      "2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc mq state UP group default qlen 1000", "    link/ether 60:45:bd:8f:2a:1c brd ff:ff:ff:ff:ff:ff",
      `    inet ${ip}/24 metric 100 brd ${oct.slice(0, 3).join(".")}.255 scope global eth0`, "       valid_lft forever preferred_lft forever",
      "    inet6 fe80::6245:bdff:fe8f:2a1c/64 scope link", "       valid_lft forever preferred_lft forever"].map(t => ({ t })), code:0 };
  }
  ping(a){
    let n = 4; const pos = []; for (let i = 0; i < a.length; i++) { if (a[i] === "-c") n = +a[++i] || 1; else if (/^-c\d+$/.test(a[i])) n = +a[i].slice(2); else if (!a[i].startsWith("-")) pos.push(a[i]); }
    const nom = pos[0]; if (!nom) return { sortie:[{ t:"ping: usage error: Destination address required", err:1 }], code:1 };
    const h = this.hoteReseau(nom); if (!h) return { sortie:[{ t:`ping: ${nom}: Temporary failure in name resolution`, err:1 }], code:2 };
    const estIp = h.ip === nom, ms = h.local ? 0.03 : (h.ms || 1.12);
    const out = [`PING ${nom} (${h.ip}) 56(84) bytes of data.`];
    if (h.ping === false) { out.push("", `--- ${nom} ping statistics ---`, `${n} packets transmitted, 0 received, 100% packet loss, time ${(n - 1) * 1000 + 30}ms`); return { sortie:out.map(t => ({ t })), code:1 }; }
    for (let i = 1; i <= n; i++) out.push(`64 bytes from ${estIp ? nom : nom + " (" + h.ip + ")"}: icmp_seq=${i} ttl=${h.local ? 64 : 53} time=${(ms + (i % 3) * 0.04).toFixed(2)} ms`);
    out.push("", `--- ${nom} ping statistics ---`, `${n} packets transmitted, ${n} received, 0% packet loss, time ${(n - 1) * 1001}ms`, `rtt min/avg/max/mdev = ${ms.toFixed(3)}/${(ms + 0.04).toFixed(3)}/${(ms + 0.08).toFixed(3)}/0.030 ms`);
    return { sortie:out.map(t => ({ t })), code:0 };
  }
  ecoutes(){
    const m = this.m;
    const l = [{ adresse:"127.0.0.53%lo", port:53, processus:"systemd-resolve", pid:603 }, { adresse:"0.0.0.0", port:22, processus:"sshd", pid:812 }, { adresse:"[::]", port:22, processus:"sshd", pid:812 }, ...m.ecoute];
    for (const [nom, sv] of Object.entries(m.services)) if (sv.actif && sv.port) l.push({ adresse: sv.adresse || "0.0.0.0", port: sv.port, processus: sv.processus || nom, pid: sv.pid || 1200 });
    return l;
  }
  ss(opts){
    const m = this.m, root = m.util === "root", NOMS = { 22:"ssh", 53:"domain", 80:"http", 443:"https", 3306:"mysql", 5432:"postgresql" };
    const pad = (x, n) => String(x).padEnd(n), padG = (x, n) => String(x).padStart(n);
    const port = p => opts.includes("n") ? p : (NOMS[p] || p), proc = e => opts.includes("p") && (root || e.user === m.util) ? `users:(("${e.processus}",pid=${e.pid || 1000},fd=3))` : "";
    const out = [`${pad("State", 8)}${pad("Recv-Q", 8)}${pad("Send-Q", 8)}${padG("Local Address:Port", 20)}  ${padG("Peer Address:Port", 18)} Process`];
    if (opts.includes("l")) for (const e of this.ecoutes()) { const v6 = e.adresse.startsWith("["); out.push(`${pad("LISTEN", 8)}${pad(0, 8)}${pad(e.backlog || 128, 8)}${padG(e.adresse + ":" + port(e.port), 20)}  ${padG(v6 ? "[::]:*" : e.adresse === "*" ? "*:*" : "0.0.0.0:*", 18)} ${proc(e)}`.trimEnd()); }
    else out.push(`${pad("ESTAB", 8)}${pad(0, 8)}${pad(0, 8)}${padG(m.ipPrivee + ":" + port(22), 20)}  ${padG("85.218.44.12:53422", 18)}`);
    return { sortie:out.map(t => ({ t })), code:0 };
  }
  ncCmd(a){
    const m = this.m, ko = (t, c = 1) => ({ sortie:t.split("\n").map(x => ({ t:x, err:1 })), code:c });
    let ecoute = false, z = false, v = false; const pos = [];
    for (let i = 0; i < a.length; i++) { const x = a[i]; if (x === "-w" || x === "-p") { i++; continue; } if (/^-[a-zA-Z]+$/.test(x)) { if (x.includes("l")) ecoute = true; if (x.includes("z")) z = true; if (x.includes("v")) v = true; if (/w$/.test(x)) i++; continue; } pos.push(x); }
    if (ecoute) {
      const port = +pos[pos.length - 1]; if (!port) return ko("usage: nc [-46CDdFhklNnrStUuvZz] [-I length] [-i interval] [-M ttl]\n\t  [-m minttl] [-O length] [-P proxy_username] [-p source_port]\n\t  [-q seconds] [-s sourceaddr] [-T keyword] [-V rtable] [-W recvlimit]\n\t  [-w timeout] [-X proxy_protocol] [-x proxy_address[:port]]\n\t  [destination] [port]");
      if (port < 1024 && m.util !== "root") return ko("nc: Permission denied");
      if (this.ecoutes().some(e => +e.port === port && !e.adresse.startsWith("127."))) return ko("nc: Address already in use");
      const pair = m.ncEntrant[port];
      this.nc = { mode:"pair", ecoute:true, port, pair: pair || null, i:0 };
      const out = v ? [{ t:`Listening on 0.0.0.0 ${port}` }] : [];
      if (pair) { if (v) out.push({ t:`Connection received on ${pair.ip || "20.71.3.9"} ${pair.portSource || 49822}` }); else out.push({ t:`[ ${pair.pair} se connecte depuis ${pair.ip || "20.71.3.9"} ]`, cls:"muted" }); out.push(...this.ncParle(pair, true)); }
      return { sortie:out, code:0 };
    }
    const [nom, p] = pos; const port = +p;
    if (!nom || !port) return ko("usage: nc [-46CDdFhklNnrStUuvZz] [destination] [port]");
    const h = this.hoteReseau(nom);
    if (!h) return ko(`nc: getaddrinfo for host "${nom}" port ${port}: Name or service not known`);
    const NOMS = { 22:"ssh", 80:"http", 443:"https" };
    let cible;
    let loc = null;
    if (h.local) { const e = loc = this.ecoutes().find(x => +x.port === port && (h.ip !== "127.0.0.1" ? !x.adresse.startsWith("127.") : true)); cible = e ? (e.http ? "http" : e.processus === "sshd" ? { ssh:true } : { pair: e.processus, dit: e.dit || [], premier: e.premier }) : null; if (!e) return ko(`nc: connect to ${nom} port ${port} (tcp) failed: Connection refused`); }
    else {
      const ports = h.ports || {};
      if (!(port in ports)) return ko(`nc: connect to ${nom} port ${port} (tcp) timed out: Operation now in progress${z ? `\nnc: connect to ${nom} port ${port} (tcp) failed: Network is unreachable` : ""}`);
      cible = ports[port];
      if (cible === null) return ko(`nc: connect to ${nom} port ${port} (tcp) failed: Connection refused`);
    }
    const succes = `Connection to ${nom} ${port} port [tcp/${NOMS[port] || "*"}] succeeded!`;
    if (z) return { sortie: v ? [{ t:succes }] : [], code:0 };
    const out = v ? [{ t:succes }] : [];
    if (cible === "http" || cible?.http) { this.nc = { mode:"http", hote: loc ? { ...h, ...loc } : h, nom, port, tampon:[] }; return { sortie:out, code:0 }; }
    if (cible?.ssh || (h.ssh && port === 22)) { this.nc = { mode:"pair", pair:{ pair:"sshd", dit:[] }, i:0 }; out.push({ t:"SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13" }); return { sortie:out, code:0 }; }
    this.nc = { mode:"pair", pair: cible || { pair:"?", dit:[] }, i:0 };
    out.push(...this.ncParle(this.nc.pair, true));
    return { sortie:out, code:0 };
  }
  /* le pair scripté parle : "dit": ["Hello", …] ; "premier": true → il parle dès la connexion, puis une réplique après chaque ligne envoyée */
  ncParle(pair, connexion){
    if (!pair || !this.nc) return [];
    if (connexion && !pair.premier) return [];
    const msg = (pair.dit || [])[this.nc.i]; if (msg === undefined) return [];
    this.nc.i++; return lignes(msg).split("\n").map(t => ({ t, cls:"nc-recu" }));
  }
  ncLigne(l){
    const nc = this.nc;
    if (l.trim() === "^C") { this.nc = null; return []; }
    if (nc.mode === "pair") return nc.pair ? this.ncParle(nc.pair, false) : [];
    nc.tampon.push(l);
    if (l !== "" ) return [];
    const req = nc.tampon.filter((x, i) => x !== "" || i < nc.tampon.length - 1); nc.tampon = [];
    while (req.length && req[0] === "") req.shift();
    if (!req.length) return [];
    return this.httpReponse(req);
  }
  httpReponse(req){
    const nc = this.nc, h = nc.hote, date = "Date: Sun, 20 Dec 2026 10:00:00 GMT", serveur = "Server: " + (h.serveur || "gws");
    const premiere = req[0].match(/^([A-Z]+) (\S+) HTTP\/(1\.[01])$/);
    const ent = {}; let mauvais = !premiere;
    for (const x of req.slice(1)) { const mm = x.match(/^([A-Za-z0-9-]+):\s*(.*)$/); if (!mm) { mauvais = true; break; } ent[mm[1].toLowerCase()] = mm[2].trim(); }
    if (premiere && premiere[3] === "1.1" && !ent.host) mauvais = true;
    const page = (code, texte, corps, ferme) => { const c = lignes(corps); const out = [`HTTP/1.1 ${code} ${texte}`, date, "Content-Type: text/html; charset=UTF-8", serveur, `Content-Length: ${new TextEncoder().encode(c).length}`, ...(ferme ? ["Connection: close"] : []), "", ...(premiere?.[1] === "HEAD" ? [] : c.split("\n"))]; if (ferme) this.nc = null; return out.map(t => ({ t, cls:"nc-recu" })); };
    if (mauvais) return page(400, "Bad Request", h.erreur400 || ["<!DOCTYPE html>", "<html lang=en>", "  <title>Error 400 (Bad Request)!!1</title>", "  <p><b>400.</b> <ins>That’s an error.</ins>", "  <p>Your client has issued a malformed or illegal request.  <ins>That’s all we know.</ins>"], true);
    if (!/^(GET|HEAD)$/.test(premiere[1])) return page(405, "Method Not Allowed", ["<!DOCTYPE html>", "<p><b>405.</b> <ins>That’s an error.</ins>"], false);
    const sites = h.sites || {}, site = sites[ent.host || ""] ?? sites["*"];
    const corps = site === undefined ? undefined : typeof site === "object" && !Array.isArray(site) ? site[premiere[2]] : premiere[2] === "/" ? site : undefined;
    if (corps === undefined) return page(404, "Not Found", ["<!DOCTYPE html>", "<p><b>404.</b> <ins>That’s an error.</ins>", `<p>The requested URL <code>${premiere[2]}</code> was not found on this server.`], false);
    return page(200, "OK", corps, false);
  }
  ssh(a){
    const cible = a.filter(x => !x.startsWith("-") && !/^\d+$/.test(x))[0]; if (!cible) return { sortie:[{ t:"usage: ssh [-p port] [user@]hostname", err:1 }], code:255 };
    let [u, hte] = cible.includes("@") ? cible.split("@") : [null, cible];
    // ~/.ssh/config : « Host alias » puis « HostName » et « User »
    const conf = noeudDe(this.m.fs, this.m.home + "/.ssh/config")?.contenu || "";
    const cfg = conf && conf.split("\n").reduce((acc, l) => { const [k, ...v] = l.trim().split(/\s+/); if (/^host$/i.test(k)) acc.cur = v.includes(hte) ? (acc.res = {}) : null; else if (acc.cur && /^hostname$/i.test(k)) acc.cur.h = v[0]; else if (acc.cur && /^user$/i.test(k)) acc.cur.u = v[0]; return acc; }, { cur:null, res:null }).res;
    if (cfg) { if (cfg.h) hte = cfg.h; if (!u && cfg.u) u = cfg.u; }
    u = u || this.m.util;
    const dist = this.machines[hte] || Object.values(this.machines).find(x => x.ip === hte);
    if (!dist) return { sortie:[{ t:`ssh: Could not resolve hostname ${hte}: Name or service not known`, err:1 }], code:255 };
    if (u !== dist.util) return { sortie:[{ t:`${u}@${hte}: Permission denied (publickey).`, err:1 }], code:255 };
    const pubs = Object.entries(noeudDe(this.m.fs, this.m.home + "/.ssh")?.enfants || {}).filter(([k]) => k.endsWith(".pub")).map(([, v]) => v.contenu.trim());
    const ak = noeudDe(dist.fs, dist.home + "/.ssh/authorized_keys")?.contenu || "";
    const parCle = pubs.some(p => ak.includes(p));
    const lignesOut = [];
    if (!this.connus) this.connus = new Set();
    if (!this.connus.has(hte)) { this.connus.add(hte); lignesOut.push(`The authenticity of host '${hte}' can't be established.`, "ED25519 key fingerprint is SHA256:Fz3k9…(empreinte du serveur).", "Are you sure you want to continue connecting (yes/no)? yes", `Warning: Permanently added '${hte}' to the list of known hosts.`); }
    if (!parCle) { if (dist.motDePasse === false) return { sortie:[...lignesOut.map(t => ({ t })), { t:`${u}@${hte}: Permission denied (publickey).`, err:1 }], code:255 }; lignesOut.push(`${u}@${hte}'s password: (mot de passe tapé, invisible)`); }
    this.pile.push({ m:this.m, vers:hte });
    this.m = dist;
    if (a.length > a.indexOf(cible) + 1) { const reste = a.slice(a.indexOf(cible) + 1).join(" "); const out = this.executer(reste); const p = this.pile.pop(); this.m = p.m; return { sortie:[...lignesOut.map(t => ({ t })), ...out], code:0 }; }
    lignesOut.push(`Welcome to Ubuntu 26.04 LTS (${dist.nom})`, "");
    return { sortie: lignesOut.map(t => ({ t })), code:0 };
  }
  systemctl(pos){
    const [action, nom] = pos; const m = this.m;
    const s = nom && (m.services[nom] || m.services[nom.replace(/\.service$/, "")]);
    if (action === "list-units") return { sortie: Object.entries(m.services).map(([n, v]) => ({ t:`${(n + ".service").padEnd(24)} loaded ${v.actif ? "active   running" : "inactive dead   "}` })), code:0 };
    if (!s) return { sortie:[{ t:`Unit ${nom}.service could not be found.`, err:1 }], code:4 };
    if (action === "status") return { sortie:[`● ${nom}.service - ${s.description || nom}`, `     Loaded: loaded (/etc/systemd/system/${nom}.service; ${s.enable ? "enabled" : "disabled"})`, `     Active: ${s.actif ? "active (running)" : "inactive (dead)"}`].map(t => ({ t, cls: /Active: active/.test(t) ? "ok" : "" })), code: s.actif ? 0 : 3 };
    if (["start", "stop", "restart", "enable", "disable", "reload"].includes(action) && m.util !== "root") return { sortie:[{ t:"Failed to " + action + " " + nom + ".service: Access denied (essaie avec sudo)", err:1 }], code:1 };
    if (action === "start" || action === "restart" || action === "reload") s.actif = true;
    if (action === "stop") s.actif = false;
    if (action === "enable") s.enable = true;
    if (action === "disable") s.enable = false;
    if (action === "is-active") return { sortie:[{ t: s.actif ? "active" : "inactive" }], code: s.actif ? 0 : 3 };
    return { sortie: action === "enable" ? [{ t:`Created symlink /etc/systemd/system/multi-user.target.wants/${nom}.service → /etc/systemd/system/${nom}.service.` }] : [], code:0 };
  }
  /* ---- git ---- */
  git(a){
    const m = this.m, [sous, ...r] = a;
    const ok = (...l) => ({ sortie:l.flat().map(t => typeof t === "string" ? { t } : t), code:0 });
    const ko = (t, code = 1) => ({ sortie:lignes(t).split("\n").map(x => ({ t:x, err:1 })), code });
    if (!sous) return ok("usage: git <commande> [<args>]");
    if (sous === "--version" || sous === "version") return ok("git version 2.43.0");
    if (sous === "config") { m.gitConfig = m.gitConfig || {}; const k = r.filter(x => !x.startsWith("--")); if (k.length >= 2) { m.gitConfig[k[0]] = k.slice(1).join(" "); return ok(); } if (r.includes("--list") || r.includes("-l")) return ok(Object.entries(m.gitConfig).map(([a, b]) => `${a}=${b}`)); return k[0] && m.gitConfig[k[0]] ? ok(m.gitConfig[k[0]]) : { sortie:[], code:1 }; }
    if (sous === "init") {
      const dir = r[0] && !r[0].startsWith("-") ? this.abs(r[0]) : m.cwd;
      const n = mkdirP(m.fs, dir, m.util); m.gitRepos = m.gitRepos || {};
      if (m.gitRepos[dir]) return ok(`Dépôt Git existant réinitialisé dans ${dir}/.git/`);
      n.enfants[".git"] = creerNoeud("d", { proprio:m.util });
      m.gitRepos[dir] = { dir, commits:{}, branches:{}, head:"main", index:{}, ordre:[], remotes:{} };
      return ok(`Dépôt Git vide initialisé dans ${dir}/.git/`);
    }
    if (sous === "clone") {
      const url = r.find(x => !x.startsWith("-")); const src = this.remotes[url];
      if (!src) return ko(`fatal: le dépôt '${url}' n'existe pas`, 128);
      const nom = r.filter(x => !x.startsWith("-"))[1] || url.replace(/\.git$/, "").split(/[/:]/).pop();
      const dir = this.abs(nom), deja = noeudDe(m.fs, dir);
      if (deja && (deja.type !== "d" || Object.keys(deja.enfants).length)) return ko(`fatal: le chemin de destination '${nom}' existe déjà et n'est pas un répertoire vide.`, 128);
      if (deja && !this.peut(deja, "w")) return { sortie:[{ t:`Clonage dans '${nom}'...` }, { t:`${dir}/.git: Permission non accordée`, err:1 }], code:128 };
      if (!deja) { const par = noeudDe(m.fs, dir.replace(/\/[^/]+$/, "") || "/"); if (par && !this.peut(par, "w")) return ko(`fatal: impossible de créer le répertoire de travail '${nom}': Permission non accordée`, 128); }
      const n = mkdirP(m.fs, dir, m.util); n.enfants[".git"] = creerNoeud("d", { proprio:m.util });
      const repo = { dir, commits:cloner(src.commits), branches:{ ...src.branches }, head:src.head || "main", index:{}, ordre:Object.keys(src.commits), remotes:{ origin:url }, distant:{} };
      for (const [b, c] of Object.entries(src.branches)) repo.distant["origin/" + b] = c;
      m.gitRepos = m.gitRepos || {}; m.gitRepos[dir] = repo;
      this.extraire(repo, repo.branches[repo.head]);
      return ok(`Clonage dans '${nom}'...`, "remote: Enumerating objects: done.", "Réception d'objets: 100%, fait.");
    }
    const repo = this.repo();
    if (!repo) return ko("fatal: ni ceci ni aucun de ses répertoires parents n'est un dépôt git : .git", 128);
    const dirN = noeudDe(m.fs, repo.dir);
    const travail = () => gitFichiersTravail(m.fs, dirN);
    const headC = () => repo.branches[repo.head] ? repo.commits[repo.branches[repo.head]] : null;
    const arbreHead = () => headC()?.arbre || {};
    const rel = p => { const abs = this.abs(p); return abs === repo.dir ? "" : abs.slice(repo.dir.length + 1); };
    switch (sous) {
      case "status": {
        const t = travail(), idx = repo.index, hd = arbreHead();
        const prets = Object.keys({ ...idx, ...hd }).filter(f => idx[f] !== hd[f] && !(repo.fusion && (repo.conflits || []).includes(f))).sort();
        const modifies = Object.keys(idx).filter(f => !(repo.fusion && (repo.conflits || []).includes(f)) && (f in t && t[f] !== idx[f] || !(f in t))).sort();
        const ign = gitIgnore(t); const nonSuivis = Object.keys(t).filter(f => !(f in idx) && !ign(f)).sort();
        const out = [`Sur la branche ${repo.head}`];
        if (!headC()) out.push("", "Aucun commit");
        const amont = this.amont(repo), dist = amont && repo.distant?.[amont];
        if (dist && headC()) { const av = this.compter(repo, repo.branches[repo.head], dist), ar = this.compter(repo, dist, repo.branches[repo.head]); const s = x => x > 1 ? "s" : ""; out.push(...(av && !ar ? [`Votre branche est en avance sur '${amont}' de ${av} commit${s(av)}.`, "  (utilisez \"git push\" pour publier vos commits locaux)"] : ar && !av ? [`Votre branche est en retard sur '${amont}' de ${ar} commit${s(ar)}, et peut être mise à jour en avance rapide.`, "  (utilisez \"git pull\" pour mettre à jour votre branche locale)"] : !av && !ar ? [`Votre branche est à jour avec '${amont}'.`] : [`Votre branche et '${amont}' ont divergé,`, `et ont ${av} et ${ar} commits différents chacune respectivement.`, "  (utilisez \"git pull\" pour intégrer la branche distante dans la vôtre)"])); }
        const conflits = repo.fusion ? (repo.conflits || []) : [];
        if (repo.fusion) out.push("", ...(conflits.length ? ["Vous avez des chemins non fusionnés.", "  (réglez les conflits puis lancez \"git commit\")", "  (utilisez \"git merge --abort\" pour annuler la fusion)"] : ["Tous les conflits sont réglés mais la fusion n'est pas terminée.", "  (utilisez \"git commit\" pour terminer la fusion)"]));
        if (conflits.length) out.push("", "Chemins non fusionnés :", "  (utilisez \"git add <fichier>...\" pour marquer comme résolu)", ...conflits.map(f => ({ t:`        modifié des deux côtés :  ${f}`, cls:"ko" })));
        if (prets.length) out.push("", "Modifications qui seront validées :", ...prets.map(f => ({ t:`        ${!(f in hd) ? "nouveau fichier :" : !(f in idx) ? "supprimé :      " : "modifié :       "} ${f}`, cls:"ok" })));
        if (modifies.length) out.push("", "Modifications qui ne seront pas validées :", "  (utilisez \"git add <fichier>...\" pour mettre à jour ce qui sera validé)", ...modifies.map(f => ({ t:`        ${f in t ? "modifié :" : "supprimé :"}        ${f}`, cls:"ko" })));
        if (nonSuivis.length) out.push("", "Fichiers non suivis:", "  (utilisez \"git add <fichier>...\" pour inclure dans ce qui sera validé)", ...nonSuivis.map(f => ({ t:`        ${f}`, cls:"ko" })));
        if (!prets.length && !modifies.length && !nonSuivis.length && !repo.fusion) out.push(headC() ? "rien à valider, la copie de travail est propre" : "rien à valider (créez/copiez des fichiers et utilisez \"git add\" pour les suivre)");
        return ok(out);
      }
      case "add": {
        const t = travail(); const cibles = r.filter(x => !x.startsWith("-") || x === "-A"); const ign = gitIgnore(t);
        if (!cibles.length) return ko("Rien de spécifié, rien n'a été ajouté.");
        for (const c of cibles) {
          const p = c === "." || c === "-A" ? "" : rel(c);
          if (p && p in t && !(p in repo.index) && ign(p)) return ko(`Les chemins suivants sont ignorés par un de vos fichiers .gitignore :\n${p}\nastuce: Utilisez -f si vous voulez vraiment les ajouter.`);
          const touches = Object.keys({ ...t, ...repo.index }).filter(f => (!p || f === p || f.startsWith(p + "/")) && (f in repo.index || !ign(f)));
          if (!touches.length) return ko(`fatal: le chemin '${c}' ne correspond à aucun fichier`, 128);
          touches.forEach(f => { if (f in t) repo.index[f] = t[f]; else delete repo.index[f]; if (repo.conflits) repo.conflits = repo.conflits.filter(x => x !== f); });
        }
        return ok();
      }
      case "rm": { const f = rel(r.find(x => !x.startsWith("-"))); delete repo.index[f]; if (!r.includes("--cached")) { const [p, nom] = parentEtNom(m.fs, repo.dir + "/" + f); if (p) delete p.enfants[nom]; } return ok(`rm '${f}'`); }
      case "commit": {
        let msg = null; const i = r.findIndex(x => x === "-m" || x === "-am" || x === "-a"); if (r.includes("-m")) msg = r[r.indexOf("-m") + 1]; if (r.includes("-am")) msg = r[r.indexOf("-am") + 1];
        if (r.includes("-a") || r.includes("-am")) { const t = travail(); Object.keys(repo.index).forEach(f => { if (f in t) repo.index[f] = t[f]; else delete repo.index[f]; }); }
        if (r.includes("--amend")) {
          const vieux = headC(); if (!vieux) return ko("fatal: vous n'avez rien à corriger (--amend)", 128);
          const refaire = message => { const id = this.creerCommit(repo, message, repo.index, [...vieux.parents]); return [{ t:`[${repo.head} ${id}] ${message}` }, { t:` (remplace le commit ${vieux.id})` }]; };
          if (msg == null && !r.includes("--no-edit")) return this.editeurGit(repo, "COMMIT_EDITMSG", `${vieux.message}\n\n# Veuillez saisir le message de validation pour vos modifications. Les lignes\n# commençant par '#' seront ignorées, et un message vide abandonne la validation.\n`, texte => texte ? refaire(texte) : [{ t:"Abandon de la validation dû à un message de validation vide.", err:1 }]);
          return { sortie:refaire(msg ?? vieux.message), code:0 };
        }
        if (repo.fusion && (repo.conflits || []).length) return ko(`error: La validation n'est pas possible car vous avez des fichiers non fusionnés.\nastuce: Corrigez-les puis faites 'git add <chemin>' ou 'git rm <chemin>'.\nfatal: Sortie à cause de conflits non résolus.`, 128);
        if (repo.fusion) {
          const fin = message => { const id = this.creerCommit(repo, message, repo.index, [repo.branches[repo.head], repo.fusion]); repo.fusion = null; repo.conflits = null; return [{ t:`[${repo.head} ${id}] ${message}` }]; };
          if (msg != null) return { sortie:fin(msg), code:0 };
          if (r.includes("--no-edit")) return { sortie:fin(repo.fusionMessage), code:0 };
          return this.editeurGit(repo, "MERGE_MSG", repo.fusionMessage + "\n# Conflits :\n#\t" + (repo.fusionFichiers || []).join("\n#\t") + "\n#\n# Il semble que vous validiez une fusion. Les lignes commençant par '#'\n# seront ignorées, et un message vide abandonne la validation.\n", texte => texte ? fin(texte) : [{ t:"Abandon de la validation dû à un message de validation vide.", err:1 }]);
        }
        if (msg === null || msg === undefined) {
          if (JSON.stringify(Object.entries(repo.index).sort()) === JSON.stringify(Object.entries(arbreHead()).sort())) return ko(`Sur la branche ${repo.head}\nrien à valider, la copie de travail est propre`);
          return this.editeurGit(repo, "COMMIT_EDITMSG", `\n# Veuillez saisir le message de validation pour vos modifications. Les lignes\n# commençant par '#' seront ignorées, et un message vide abandonne la validation.\n#\n# Sur la branche ${repo.head}\n`, texte => { if (!texte) return [{ t:"Abandon de la validation dû à un message de validation vide.", err:1 }]; const id = this.creerCommit(repo, texte, repo.index); return [{ t:`[${repo.head} ${id}] ${texte}` }]; });
        }
        if (JSON.stringify(Object.entries(repo.index).sort()) === JSON.stringify(Object.entries(arbreHead()).sort())) return ko(`Sur la branche ${repo.head}\nrien à valider, la copie de travail est propre`);
        const avant = arbreHead(); const id = this.creerCommit(repo, msg, repo.index);
        const nb = Object.keys({ ...avant, ...repo.index }).filter(f => avant[f] !== repo.index[f]).length;
        return ok(`[${repo.head}${Object.keys(repo.commits).length === 1 ? " (commit racine)" : ""} ${id}] ${msg}`, ` ${nb} fichier${nb > 1 ? "s" : ""} modifié${nb > 1 ? "s" : ""}`);
      }
      case "graph": return this.git(["log", "--oneline", "--all"]);
      case "log": {
        const ref = r.find(x => !x.startsWith("-"));
        if (ref && !repo.branches[ref] && !repo.distant?.[ref] && !repo.commits[ref]) return ko(`fatal: argument '${ref}' ambigu : révision inconnue ou chemin inexistant.`, 128);
        const debut = ref ? (repo.branches[ref] || repo.distant[ref] || ref) : repo.branches[repo.head]; if (!debut) return ko(`fatal: votre branche actuelle '${repo.head}' ne contient encore aucun commit`, 128);
        const vus = [], pile = r.includes("--all") ? [debut, ...Object.values(repo.branches), ...Object.values(repo.distant || {})] : [debut]; while (pile.length) { const c = pile.shift(); if (!c || vus.includes(c)) continue; vus.push(c); pile.push(...repo.commits[c].parents); }
        vus.sort((x, y) => repo.commits[y].n - repo.commits[x].n);
        const deco = id => { const b = Object.entries(repo.branches).filter(([, c]) => c === id).map(([n]) => n === repo.head ? `HEAD -> ${n}` : n); const d = Object.entries(repo.distant || {}).filter(([, c]) => c === id).map(([n]) => n); const all = [...b, ...d]; return all.length ? ` (${all.join(", ")})` : ""; };
        if (r.some(x => x.startsWith("--oneline"))) return ok(vus.map(id => ({ t:`${r.includes("--all") || r.includes("--graph") ? "* " : ""}${id}${deco(id)} ${repo.commits[id].message}`, cls:"git" })));
        return ok(vus.flatMap(id => [{ t:`commit ${id}${deco(id)}`, cls:"git" }, ...(repo.commits[id].parents.length > 1 ? [`Merge: ${repo.commits[id].parents.join(" ")}`] : []), `Author: ${repo.commits[id].auteur || `${m.gitConfig?.["user.name"] || m.util} <${m.gitConfig?.["user.email"] || m.util + "@example.com"}>`}`, "", `    ${repo.commits[id].message}`, ""]));
      }
      case "branch": {
        const noms = r.filter(x => !x.startsWith("-"));
        if (r.includes("-d") || r.includes("-D")) { const b = noms[0]; if (!repo.branches[b]) return ko(`error: branche '${b}' non trouvée.`); if (b === repo.head) return ko(`error: impossible de supprimer la branche '${b}' extraite`); if (r.includes("-d") && !this.ancetre(repo, repo.branches[b], repo.branches[repo.head])) return ko(`error: la branche '${b}' n'est pas totalement fusionnée.\nastuce: Si vous êtes sûr de vouloir la supprimer, lancez 'git branch -D ${b}'.`); const was = repo.branches[b]; delete repo.branches[b]; return ok(`Branche ${b} supprimée (précédemment ${was}).`); }
        if (!noms.length) return ok(Object.keys(repo.branches).sort().map(b => ({ t:(b === repo.head ? "* " : "  ") + b, cls: b === repo.head ? "ok" : "" })), ...(r.includes("-a") ? Object.keys(repo.distant || {}).map(d => `  remotes/${d}`) : []));
        if (!repo.branches[repo.head]) return ko(`fatal: nom d'objet invalide : '${repo.head}'.`, 128);
        if (repo.branches[noms[0]]) return ko(`fatal: une branche nommée '${noms[0]}' existe déjà.`, 128);
        repo.branches[noms[0]] = repo.branches[repo.head]; return ok();
      }
      case "checkout": case "switch": {
        const creer = r.includes("-b") || r.includes("-c"); const nom = r.filter(x => !x.startsWith("-"))[0];
        if (!nom) return ko("fatal: nom de branche manquant");
        if (creer) { if (repo.branches[nom]) return ko(`fatal: une branche nommée '${nom}' existe déjà`, 128); if (repo.branches[repo.head]) repo.branches[nom] = repo.branches[repo.head]; repo.head = nom; return ok(`Basculement sur la nouvelle branche '${nom}'`); }
        if (!repo.branches[nom]) { if (repo.distant?.["origin/" + nom]) { repo.branches[nom] = repo.distant["origin/" + nom]; } else return ko(`error: le chemin spécifié '${nom}' ne correspond à aucun fichier connu de git`); }
        const t = travail(); if (Object.keys(repo.index).some(f => t[f] !== repo.index[f]) || JSON.stringify(repo.index) !== JSON.stringify(arbreHead()) && Object.keys(repo.index).some(f => repo.index[f] !== arbreHead()[f])) return ko("error: Vos modifications locales seraient écrasées par l'extraction.\nVeuillez valider ou remiser vos modifications avant de basculer de branche.");
        repo.head = nom; this.extraire(repo, repo.branches[nom]);
        return ok(`Basculement sur la branche '${nom}'`);
      }
      case "merge": {
        if (r.includes("--abort")) { if (!repo.fusion) return ko("fatal: Pas de fusion à abandonner (MERGE_HEAD manquant).", 128); repo.fusion = null; repo.conflits = null; this.extraire(repo, repo.branches[repo.head]); return ok(); }
        if (repo.fusion) return ko("error: Vous n'avez pas terminé votre fusion (MERGE_HEAD existe).\nastuce: Veuillez valider vos modifications avant de fusionner.\nfatal: Sortie à cause d'une fusion non terminée.", 128);
        const b = r.filter(x => !x.startsWith("-"))[0]; return this.fusionner(repo, b, r, null);
      }
      case "remote": {
        if (r[0] === "rename") { if (!repo.remotes[r[1]]) return ko(`error: Pas de dépôt distant : '${r[1]}'`, 2); repo.remotes[r[2]] = repo.remotes[r[1]]; delete repo.remotes[r[1]]; for (const k of Object.keys(repo.distant || {})) if (k.startsWith(r[1] + "/")) { repo.distant[r[2] + k.slice(r[1].length)] = repo.distant[k]; delete repo.distant[k]; } if (repo.amont) for (const [b, a] of Object.entries(repo.amont)) if (a.startsWith(r[1] + "/")) repo.amont[b] = r[2] + a.slice(r[1].length); return ok(); }
        if (r[0] === "add" && repo.remotes[r[1]]) return ko(`error: le dépôt distant ${r[1]} existe déjà.`, 3);
        if (r[0] === "add") { repo.remotes[r[1]] = r[2]; if (!this.remotes[r[2]]) this.remotes[r[2]] = { commits:{}, branches:{}, head:"main" }; return ok(); }
        if (r[0] === "rm" || r[0] === "remove") { if (!repo.remotes[r[1]]) return ko(`error: Pas de dépôt distant : '${r[1]}'`, 2); delete repo.remotes[r[1]]; for (const k of Object.keys(repo.distant || {})) if (k.startsWith(r[1] + "/")) delete repo.distant[k]; return ok(); }
        if (r[0] === "-v") return ok(Object.entries(repo.remotes).flatMap(([n, u]) => [`${n}\t${u} (fetch)`, `${n}\t${u} (push)`]));
        return ok(Object.keys(repo.remotes));
      }
      case "push": {
        const noms = r.filter(x => !x.startsWith("-")); const amont = this.amont(repo);
        const nomR = noms[0] || (amont ? amont.split("/")[0] : "origin"), br = noms[1] || repo.head;
        const url = repo.remotes[nomR]; if (!url) return ko(`fatal: '${nomR}' ne semble pas être un dépôt git\nfatal: Impossible de lire le dépôt distant.\n\nVeuillez vérifier que vous avez les droits d'accès\net que le dépôt existe.`, 128);
        const d = this.remotes[url] || (this.remotes[url] = { commits:{}, branches:{}, head:"main" });
        if (d.refus) return ko(lignes(d.refus).replace(/\$URL/g, url), 128);
        const local = repo.branches[br]; if (!local) return ko(`error: la spécification de référence '${br}' ne correspond à aucune\nerror: impossible de pousser des références vers '${url}'`);
        const distant = d.branches[br];
        const suivi = r.includes("-u") || r.includes("--set-upstream");
        const finSuivi = () => { if (!suivi) return []; repo.amont = repo.amont || {}; repo.amont[br] = nomR + "/" + br; return [`la branche '${br}' est paramétrée pour suivre '${nomR}/${br}'.`]; };
        if (distant === local) return ok("Tout est à jour", ...finSuivi());
        if (distant && !this.ancetre(repo, distant, local)) {
          const connu = !!repo.commits[distant];
          return { sortie:[{ t:`To ${url}` }, ...[` ! [rejected]        ${br} -> ${br} (${connu ? "non-fast-forward" : "fetch first"})`, `error: impossible de pousser des références vers '${url}'`,
            ...(connu ? ["astuce: Les mises à jour ont été rejetées car la pointe de la branche actuelle est derrière", "astuce: sa contrepartie distante. Si vous souhaitez intégrer les changements distants,", "astuce: utilisez 'git pull' avant de pousser à nouveau."]
                      : ["astuce: Les mises à jour ont été rejetées car la branche distante contient du travail que", "astuce: vous n'avez pas en local. Ceci est généralement causé par un autre dépôt poussé", "astuce: vers la même référence. Si vous souhaitez intégrer les changements distants,", "astuce: utilisez 'git pull' avant de pousser à nouveau."])].map(t => ({ t, err:1 }))], code:1 };
        }
        for (const id of this.ancetres(repo, local)) if (!d.commits[id]) d.commits[id] = cloner(repo.commits[id]);
        d.branches[br] = local;
        repo.distant = repo.distant || {}; repo.distant[nomR + "/" + br] = local;
        if (d.hook) this.effet(d.hook);
        return ok(`To ${url}`, distant ? `   ${distant}..${local}  ${br} -> ${br}` : ` * [new branch]      ${br} -> ${br}`, ...finSuivi());
      }
      case "fetch": case "pull": {
        const noms = r.filter(x => !x.startsWith("-")); const amont = this.amont(repo);
        const nomR = noms[0] || (amont ? amont.split("/")[0] : "origin"), url = repo.remotes[nomR]; const d = url && this.remotes[url];
        if (!d) return ko(`fatal: '${nomR}' ne semble pas être un dépôt git\nfatal: Impossible de lire le dépôt distant.`, 128);
        if (sous === "pull" && repo.fusion) return ko("error: Vous n'avez pas terminé votre fusion (MERGE_HEAD existe).\nastuce: Veuillez valider vos modifications avant de fusionner.\nfatal: Sortie à cause d'une fusion non terminée.", 128);
        for (const [id, c] of Object.entries(d.commits)) if (!repo.commits[id]) { repo.commits[id] = cloner(c); repo.ordre.push(id); }
        repo.distant = repo.distant || {};
        const recu = [];
        for (const [b, c] of Object.entries(d.branches)) { const avant = repo.distant[nomR + "/" + b]; if (avant !== c) recu.push(avant ? `   ${avant}..${c}  ${b.padEnd(10)} -> ${nomR}/${b}` : ` * [nouvelle branche] ${b.padEnd(10)} -> ${nomR}/${b}`); repo.distant[nomR + "/" + b] = c; }
        const entete = recu.length ? [`Depuis ${url.replace(/^git@/, "").replace(/\.git$/, "")}`, ...recu] : [];
        if (sous === "fetch") return ok(entete);
        const br = noms[1] || repo.head, cible = repo.distant[nomR + "/" + br];
        if (!cible) return ko(`fatal: impossible de trouver la référence distante ${br}`, 128);
        const ici = repo.branches[repo.head];
        if (ici && !this.ancetre(repo, ici, cible) && !this.ancetre(repo, cible, ici) && !m.gitConfig["pull.rebase"] && !m.gitConfig["pull.ff"] && !r.includes("--no-rebase") && !r.includes("--rebase")) {
          return { sortie:[...entete.map(t => ({ t })), ...["astuce: Vous avez des branches divergentes et vous devez spécifier comment les réconcilier.", "astuce: Vous pouvez le faire en lançant une des commandes suivantes avant votre prochain tirage :", "astuce:", "astuce:   git config pull.rebase false  # fusion", "astuce:   git config pull.rebase true   # rebasage", "astuce:   git config pull.ff only       # avance rapide uniquement", "astuce:", "astuce: Vous pouvez remplacer \"git config\" par \"git config --global\" pour régler une préférence", "astuce: par défaut pour tous les dépôts.", "fatal: Besoin de spécifier comment réconcilier des branches divergentes."].map(t => ({ t, err:1 }))], code:128 };
        }
        const res = this.fusionner(repo, nomR + "/" + br, r, `Merge branch '${br}' of ${url.replace(/^git@/, "").replace(/\.git$/, "")}`);
        res.sortie = [...entete.map(t => ({ t })), ...res.sortie];
        return res;
      }
      case "diff": {
        if (r.includes("--cached") || r.includes("--staged")) { const hd = arbreHead(), idx = repo.index; const f = Object.keys({ ...hd, ...idx }).filter(x => hd[x] !== idx[x]).sort(); return ok(f.flatMap(x => [{ t:`diff --git a/${x} b/${x}`, cls:"git" }, ...(x in hd ? [] : [{ t:"nouveau fichier", cls:"git" }]), ...diffLignes(hd[x] || "", idx[x] || "")])); }
        const t = travail(); const f = Object.keys(t).filter(x => x in repo.index && t[x] !== repo.index[x]); return ok(f.flatMap(x => [{ t:`diff --git a/${x} b/${x}`, cls:"git" }, ...diffLignes(repo.index[x], t[x])]));
      }
      case "restore": {
        const fs = r.filter(x => !x.startsWith("-")); if (!fs.length) return ko("fatal: vous devez spécifier des chemins à restaurer", 128);
        const t = travail(), hd = arbreHead();
        for (const c of fs) {
          const p = c === "." ? "" : rel(c); const vise = Object.keys({ ...t, ...repo.index, ...hd }).filter(f => !p || f === p || f.startsWith(p + "/"));
          if (!vise.length) return ko(`error: la spécification de chemin '${c}' ne correspond à aucun fichier connu de git`);
          for (const f of vise) {
            if (r.includes("--staged") || r.includes("-S")) { if (f in hd) repo.index[f] = hd[f]; else delete repo.index[f]; }
            else if (f in repo.index) { const abs = repo.dir + "/" + f; mkdirP(m.fs, abs.replace(/\/[^/]+$/, ""), m.util); ecrireFichier(m.fs, abs, repo.index[f], m.util); }
          }
        }
        return ok();
      }
      case "show": case "reset": case "stash": case "rebase": return ko(`git ${sous} : non simulé dans ce terminal.`);
      default: return ko(`git : '${sous}' n'est pas une commande git. Voir 'git --help'.`);
    }
  }
  amont(repo){ return repo.amont?.[repo.head] || (repo.distant?.["origin/" + repo.head] ? "origin/" + repo.head : null); }
  /* fusionne la référence b (branche ou origin/main) dans la branche courante ; message : celui de git pull (sinon celui de git merge) */
  fusionner(repo, b, r, message){
    const m = this.m;
    const ok = (...l) => ({ sortie:l.flat().map(t => typeof t === "string" ? { t } : t), code:0 });
    const cible = repo.branches[b] || repo.distant?.[b] || (repo.commits[b] ? b : null);
    if (!cible) return { sortie:[{ t:`merge: ${b} - pas une chose que l'on peut fusionner`, err:1 }], code:1 };
    const ici = repo.branches[repo.head];
    if (ici === cible || this.ancetre(repo, cible, ici)) return ok("Déjà à jour.");
    // comme git : une modification locale non validée d'un fichier que la fusion changerait bloque tout ; les autres sont gardées
    const H = ici ? repo.commits[ici].arbre : {}, Cb = repo.commits[cible].arbre, T = gitFichiersTravail(m.fs, noeudDe(m.fs, repo.dir));
    const locales = Object.keys(H).filter(f => T[f] !== H[f] || (repo.index[f] !== undefined && repo.index[f] !== H[f]));
    const bloquees = locales.filter(f => Cb[f] !== H[f]);
    if (bloquees.length) return { sortie:[{ t:"error: Vos modifications locales aux fichiers suivants seraient écrasées par la fusion :", err:1 }, ...bloquees.map(f => ({ t:`\t${f}`, err:1 })), { t:"Veuillez valider ou remiser vos modifications avant la fusion.", err:1 }, { t:"Abandon", err:1 }], code:1 };
    const garder = Object.fromEntries(locales.map(f => [f, T[f]]));
    const remettre = () => { for (const [f, c] of Object.entries(garder)) if (c !== undefined) ecrireFichier(m.fs, repo.dir + "/" + f, c, m.util); };
    const stat = (a, c) => { const A = repo.commits[a].arbre, C = repo.commits[c].arbre; const fs = Object.keys({ ...A, ...C }).filter(f => A[f] !== C[f]).sort(); return fs.map(f => ({ t:` ${f} | modifié` })); };
    if (!ici || (this.ancetre(repo, ici, cible) && !r.includes("--no-ff"))) { repo.branches[repo.head] = cible; this.extraire(repo, cible); remettre(); return ok(`Mise à jour ${ici || "0000000"}..${cible}`, "Avance rapide", ...(ici ? stat(ici, cible) : [])); }
    const base = this.baseCommune(repo, ici, cible); const A = repo.commits[ici].arbre, B = repo.commits[cible].arbre, O = base ? repo.commits[base].arbre : {};
    const res = {}, conflits = [], fusionnes = [];
    for (const f of new Set([...Object.keys(A), ...Object.keys(B), ...Object.keys(O)])) {
      if (A[f] === B[f]) { if (A[f] !== undefined) res[f] = A[f]; }
      else if (A[f] === O[f]) { if (B[f] !== undefined) res[f] = B[f]; }
      else if (B[f] === O[f]) { if (A[f] !== undefined) res[f] = A[f]; }
      else { const x = fusion3(O[f] || "", A[f] || "", B[f] || "", b); res[f] = x.texte; fusionnes.push(f); if (x.conflit) conflits.push(f); }
    }
    for (const [f, c] of Object.entries(res)) { mkdirP(m.fs, (repo.dir + "/" + f).replace(/\/[^/]+$/, ""), m.util); ecrireFichier(m.fs, repo.dir + "/" + f, c, m.util); }
    for (const f of Object.keys(repo.index)) if (!(f in res)) { const [p, nom] = parentEtNom(m.fs, repo.dir + "/" + f); if (p) delete p.enfants[nom]; }
    const msg = message || (repo.branches[b] ? `Merge branch '${b}'` : `Merge remote-tracking branch '${b}'`);
    repo.fusionMessage = msg; repo.fusionFichiers = conflits;
    const auto = fusionnes.map(f => ({ t:`Fusion automatique de ${f}` }));
    if (conflits.length) {
      repo.fusion = cible; repo.conflits = conflits.slice();
      repo.index = Object.fromEntries(Object.entries(res).filter(([f]) => !conflits.includes(f)));
      for (const f of conflits) if (A[f] !== undefined) repo.index[f] = A[f];
      return { sortie:[...auto, ...conflits.map(f => ({ t:`CONFLIT (contenu) : Conflit de fusion dans ${f}`, err:1 })), { t:"La fusion automatique a échoué ; réglez les conflits et validez le résultat.", err:1 }], code:1 };
    }
    repo.index = { ...res };
    const fin = texte => { const id = this.creerCommit(repo, texte, res, [ici, cible]); return [{ t:"Merge made by the 'ort' strategy." }, ...stat(ici, id)]; };
    if (r.includes("--no-edit") || r.includes("-m")) return { sortie:[...auto, ...fin(r.includes("-m") ? r[r.indexOf("-m") + 1] : msg)], code:0 };
    // comme le vrai git : l'éditeur s'ouvre avec le message de fusion ; le garder et quitter (nano : Ctrl-X ; Vim : Esc :q!)
    repo.fusion = cible;
    const attente = this.editeurGit(repo, "MERGE_MSG", `${msg}\n# Veuillez saisir un message de validation pour expliquer en quoi cette fusion est\n# nécessaire, surtout si elle fusionne une branche amont mise à jour dans une branche de sujet.\n#\n# Les lignes commençant par '#' seront ignorées, et un message vide\n# abandonne la validation.\n`, texte => { repo.fusion = null; if (!texte) { this.extraire(repo, ici); return [{ t:"Pas de message de fusion -- pas de fusion.", err:1 }]; } return fin(texte); });
    attente.sortie.unshift(...auto); return attente;
  }
  /* git ouvre l'éditeur ($EDITOR, nano par défaut ; vim si EDITOR=vim) sur .git/NOM ; à la fermeture, suite(message sans les lignes #) */
  editeurGit(repo, nom, contenu, suite){
    const m = this.m, abs = repo.dir + "/.git/" + nom;
    ecrireFichier(m.fs, abs, contenu, m.util);
    const prog = /vi/.test(m.env.GIT_EDITOR || m.env.EDITOR || "") ? "vim" : "nano";
    const relatif = abs.startsWith(m.cwd + "/") ? abs.slice(m.cwd.length + 1) : abs;
    this.ed = new EditeurTerminal(this, prog, relatif, m.util === "root");
    this.ed.silencieux = true;
    this.ed.apres = () => { const txt = (noeudDe(m.fs, abs)?.contenu || "").split("\n").filter(l => !l.startsWith("#")).join("\n").trim(); return suite(txt); };
    return { sortie:[{ t:`astuce: En attente de la fermeture du fichier par votre éditeur…`, cls:"muted" }], code:0 };
  }
  extraire(repo, id){
    // retire les fichiers suivis (index) ; les fichiers non suivis ou ignorés restent, comme avec git
    for (const f of Object.keys(repo.index || {})) { const [p, nom] = parentEtNom(this.m.fs, repo.dir + "/" + f); if (p) delete p.enfants[nom]; }
    const arbre = id ? repo.commits[id].arbre : {};
    for (const [f, c] of Object.entries(arbre)) { mkdirP(this.m.fs, (repo.dir + "/" + f).replace(/\/[^/]+$/, ""), this.m.util); ecrireFichier(this.m.fs, repo.dir + "/" + f, c, this.m.util); }
    repo.index = { ...arbre };
  }
  ancetres(repo, id){ const vus = new Set(), pile = [id]; while (pile.length) { const c = pile.pop(); if (!c || vus.has(c)) continue; vus.add(c); pile.push(...(repo.commits[c]?.parents || [])); } return vus; }
  ancetre(repo, a, b){ return this.ancetres(repo, b).has(a); }
  baseCommune(repo, a, b){ const A = this.ancetres(repo, a); return [...this.ancetres(repo, b)].filter(x => A.has(x)).sort((x, y) => repo.commits[y].n - repo.commits[x].n)[0]; }
  compter(repo, a, b){ const B = this.ancetres(repo, b); return [...this.ancetres(repo, a)].filter(x => !B.has(x)).length; }
}
function lignesDe(t){ return t === "" ? [] : t.replace(/\n$/, "").split("\n"); }
function blocsDiff(O, X){   // les blocs modifiés de X par rapport à O : { d, f (exclu, dans O), l: lignes de X }
  const n = O.length, k = X.length, L = Array.from({ length:n + 1 }, () => new Array(k + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = k - 1; j >= 0; j--) L[i][j] = O[i] === X[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const blocs = []; let i = 0, j = 0, cur = null;
  const fermer = () => { if (cur) { blocs.push(cur); cur = null; } };
  while (i < n || j < k) {
    if (i < n && j < k && O[i] === X[j]) { fermer(); i++; j++; }
    else if (j < k && (i >= n || L[i][j + 1] >= L[i + 1][j])) { cur = cur || { d:i, f:i, l:[] }; cur.l.push(X[j]); j++; }
    else { cur = cur || { d:i, f:i, l:[] }; i++; cur.f = i; }
  }
  fermer(); return blocs;
}
function fusion3(o, a, b, nomB){
  const O = lignesDe(o), A = lignesDe(a), B = lignesDe(b);
  const ba = blocsDiff(O, A).map(x => ({ ...x, cote:"a" })), bb = blocsDiff(O, B).map(x => ({ ...x, cote:"b" }));
  const tous = [...ba, ...bb].sort((x, y) => x.d - y.d || x.f - y.f);
  const groupes = [];
  for (const x of tous) { const g = groupes[groupes.length - 1]; if (g && x.d <= g.f && (x.d < g.f || x.d === x.f || g.d === g.f || x.d === g.d)) { g.membres.push(x); g.f = Math.max(g.f, x.f); } else groupes.push({ d:x.d, f:x.f, membres:[x] }); }
  const appliquer = (g, cote) => { const out = []; let p = g.d; for (const x of g.membres.filter(m => m.cote === cote)) { out.push(...O.slice(p, x.d), ...x.l); p = x.f; } out.push(...O.slice(p, g.f)); return out; };
  const res = []; let p = 0, conflit = false;
  for (const g of groupes) {
    res.push(...O.slice(p, g.d));
    const va = appliquer(g, "a"), vb = appliquer(g, "b"), ca = g.membres.some(m => m.cote === "a"), cb = g.membres.some(m => m.cote === "b");
    if (!ca) res.push(...vb); else if (!cb || va.join("\n") === vb.join("\n")) res.push(...va);
    else { conflit = true; res.push("<<<<<<< HEAD", ...va, "=======", ...vb, ">>>>>>> " + nomB); }
    p = g.f;
  }
  res.push(...O.slice(p));
  return { texte: res.length ? res.join("\n") + "\n" : "", conflit };
}
function diffLignes(a = "", b = ""){ const A = a.split("\n"), B = b.split("\n"); return [...A.filter(x => !B.includes(x) && x).map(x => ({ t:"-" + x, cls:"ko" })), ...B.filter(x => !A.includes(x) && x).map(x => ({ t:"+" + x, cls:"ok" }))]; }
const CMDS = new Set("cut fold tr find sed ip ping ss nc su useradd usermod passwd groupadd userdel deluser visudo tee reboot free fallocate mkswap swapon swapoff pwd whoami hostname id groups date cd ls tree mkdir touch cat head tail wc grep sort uniq rm rmdir mv cp chmod chown sudo export unset env printenv which man echo ssh ssh-keygen ssh-copy-id ps kill sleep systemctl git history clear exit".split(" "));
const MANS = { ls:"lister le contenu d'un dossier (-l : détails, -a : fichiers cachés)", cd:"changer de dossier courant", pwd:"afficher le dossier courant", mkdir:"créer un dossier (-p : avec les parents)", touch:"créer un fichier vide", cat:"afficher le contenu d'un fichier", rm:"supprimer (-r : un dossier et son contenu)", mv:"déplacer ou renommer", cp:"copier (-r : un dossier)", chmod:"changer les permissions", chown:"changer le propriétaire", grep:"chercher un motif dans du texte", echo:"afficher du texte", sudo:"exécuter une commande en tant que root", ssh:"se connecter à une machine distante", git:"gestion de versions", ps:"lister les processus", kill:"envoyer un signal (arrêter) un processus", systemctl:"piloter les services systemd", wc:"compter lignes (-l), mots (-w), octets (-c)", head:"début d'un fichier (-n N)", tail:"fin d'un fichier (-n N)", sort:"trier les lignes", uniq:"fusionner les lignes identiques consécutives", export:"définir une variable d'environnement" };
function appliquerChmod(mode, txt){
  if (/^[0-7]{3,4}$/.test(txt)) return parseInt(txt.slice(-3), 8);
  let m = mode;
  for (const part of txt.split(",")) {
    const r = part.match(/^([ugoa]*)([+\-=])([rwx]*)$/); if (!r) return null;
    const qui = (r[1] || "a").replace("a", "ugo"); let bits = 0;
    for (const d of r[3]) bits |= { r:4, w:2, x:1 }[d];
    for (const q of qui) { const sh = { u:6, g:3, o:0 }[q]; if (r[2] === "+") m |= bits << sh; else if (r[2] === "-") m &= ~(bits << sh); else m = (m & ~(7 << sh)) | (bits << sh); }
  }
  return m;
}
function ligneLs(n, nom, humain){
  const t = n.type === "d" ? "d" : "-";
  const p = symboliqueDe(bitsDe(n.mode.toString(8)));
  const taille = n.type === "d" ? 4096 : new TextEncoder().encode(n.contenu || "").length;
  return `${t}${p} ${n.type === "d" ? 2 : 1} ${n.proprio.padEnd(6)} ${n.groupe.padEnd(6)} ${String(humain && taille >= 1024 ? (taille / 1024).toFixed(1) + "K" : taille).padStart(5)} ${n.date} ${nom}`;
}

/* ---- vérification d'un objectif ---- */
/* { "cwd": "/home/eleve/x" } { "existe": "chemin", "type": "d"|"f" } { "absent": "chemin" } { "contenu": "chemin", "contient": "…" | "egal": "…" }
   { "mode": "chemin", "valeur": "750" } { "proprio": "chemin", "valeur": "www-data", "groupe": "…" } { "commande": "regex" } { "sortie": "regex" }
   { "env": "NOM", "valeur": "…" } { "hote": "serveur" } { "utilisateur": "root" } { "processusAbsent": "texte" } { "service": "nom", "actif": true, "enable": true }
   { "git": "commits", "min": 2 } { "git": "branche", "nom": "feature" } { "git": "head", "nom": "main" } { "git": "propre" } { "git": "suivi", "fichier": "x" }
   { "git": "pousse", "branche": "main" } { "git": "fusion" } (un commit de fusion existe) ; "machine": "serveur" : vérifie sur une autre machine */
function objectifAtteint(t, o){
  const m = o.machine ? t.machines[o.machine] : o.cwd !== undefined ? t.m : t.machines[t.depart];   // par défaut : la machine de départ
  if (!m) return false;
  const abs = p => p.startsWith("/") ? normChemin(p) : p.startsWith("~") ? normChemin(m.home + p.slice(1)) : normChemin(m.home + "/" + p);
  const n = p => noeudDe(m.fs, abs(p));
  if (o.cwd !== undefined) return t.m === m && m.cwd === abs(o.cwd);
  if (o.existe !== undefined) { const x = n(o.existe); return !!x && (!o.type || x.type === o.type); }
  if (o.absent !== undefined) return !n(o.absent);
  if (o.contenu !== undefined) { const x = n(o.contenu); if (!x || x.type !== "f") return false; if (o.egal !== undefined) return x.contenu.replace(/\n$/, "") === lignes(o.egal); return new RegExp(o.contient, "m").test(x.contenu); }
  if (o.mode !== undefined) { const x = n(o.mode); return !!x && x.mode.toString(8).padStart(3, "0") === String(o.valeur); }
  if (o.proprio !== undefined) { const x = n(o.proprio); return !!x && (!o.valeur || x.proprio === o.valeur) && (!o.groupe || x.groupe === o.groupe); }
  if (o.commande !== undefined) return t.commandes.some(c => new RegExp(o.commande).test(c));
  if (o.sortie !== undefined) return t.sorties.some(s => new RegExp(o.sortie).test(s));
  if (o.env !== undefined) return m.env[o.env] !== undefined && (o.valeur === undefined || m.env[o.env] === o.valeur);
  if (o.hote !== undefined) return t.m.nom === o.hote;
  if (o.utilisateur !== undefined) return t.m.util === o.utilisateur;
  if (o.processusAbsent !== undefined) return !m.processus.some(p => p.cmd.includes(o.processusAbsent));
  if (o.nc !== undefined) return !!t.nc === !!o.nc;
  if (o.service !== undefined) { const s = m.services[o.service]; return !!s && (o.actif === undefined || !!s.actif === o.actif) && (o.enable === undefined || !!s.enable === o.enable); }
  if (o.git !== undefined) {
    const repos = Object.values(m.gitRepos || {}); const repo = o.dossier ? m.gitRepos?.[abs(o.dossier)] : (t.m === m ? t.repo() : null) || repos[0];
    if (o.git === "depot") return !!repo;
    if (!repo) return false;
    if (o.git === "commits") return Object.keys(repo.commits).length >= (o.min || 1);
    if (o.git === "branche") return !!repo.branches[o.nom];
    if (o.git === "head") return repo.head === o.nom;
    if (o.git === "fusion") return Object.values(repo.commits).some(c => c.parents.length > 1);
    if (o.git === "suivi") return o.fichier in repo.index && (!repo.branches[repo.head] || o.fichier in repo.commits[repo.branches[repo.head]].arbre);
    if (o.git === "indexe") return o.fichier in repo.index;
    if (o.git === "propre") { const dirN = noeudDe(m.fs, repo.dir); const tr0 = gitFichiersTravail(m.fs, dirN); const hd = repo.branches[repo.head] ? repo.commits[repo.branches[repo.head]].arbre : {}; const ign = gitIgnore(tr0); const tr = Object.fromEntries(Object.entries(tr0).filter(([f]) => f in repo.index || f in hd || !ign(f))); return JSON.stringify(Object.entries(tr).sort()) === JSON.stringify(Object.entries(hd).sort()) && JSON.stringify(Object.entries(repo.index).sort()) === JSON.stringify(Object.entries(hd).sort()); }
    if (o.git === "pousse") { const url = repo.remotes.origin; const d = url && t.remotes[url]; const b = o.branche || repo.head; return !!d && d.branches[b] === repo.branches[b]; }
    if (o.git === "distant") { const url = repo.remotes[o.remote || "origin"]; const d = url && t.remotes[url]; const b = o.branche || repo.head; const c = d?.branches[b]; if (!c) return false; if (!o.motif) return c === repo.branches[b]; const vus = new Set(), pile = [c]; while (pile.length) { const x = pile.pop(); if (!x || vus.has(x)) continue; vus.add(x); pile.push(...(d.commits[x]?.parents || [])); } return [...vus].some(x => new RegExp(o.motif, "i").test(d.commits[x]?.message || "")); }
    if (o.git === "aJour") { const a = repo.amont?.[repo.head] || "origin/" + repo.head; return !!repo.branches[repo.head] && repo.distant?.[a] === repo.branches[repo.head]; }
    if (o.git === "contient") { const c = repo.branches[o.branche || repo.head]; return !!c && this_ancetre(repo, o.commit, c); }
    if (o.git === "sansConflit") { const tr = gitFichiersTravail(m.fs, noeudDe(m.fs, repo.dir)); return !repo.fusion && !Object.values(tr).some(c => /^(<<<<<<<|=======|>>>>>>>)( |$)/m.test(c)); }
    if (o.git === "fusionEnCours") return !!repo.fusion === (o.valeur !== false);
    if (o.git === "message") return Object.values(repo.commits).some(c => new RegExp(o.motif, "i").test(c.message));
  }
  return false;
}

function this_ancetre(repo, a, b){ const vus = new Set(), pile = [b]; while (pile.length) { const c = pile.pop(); if (!c || vus.has(c)) continue; if (c === a) return true; vus.add(c); pile.push(...(repo.commits[c]?.parents || [])); } return false; }
/* ---- graphe git (SVG) ---- */
function grapheGit(repo){
  if (!repo) return `<div class="git-vide">Pas encore de dépôt git ici (<code>git init</code>).</div>`;
  const ids = [...repo.ordre].filter(id => repo.commits[id]).sort((a, b) => repo.commits[a].n - repo.commits[b].n);
  if (!ids.length) return `<div class="git-vide">Dépôt vide : aucun commit sur <b>${esc(repo.head)}</b>.</div>`;
  // une colonne par branche (ordre d'apparition)
  const col = {}, lignesB = [];
  const brancheDe = id => repo.commits[id].branche || "main";
  ids.forEach(id => { const b = brancheDe(id); if (!(b in col)) { col[b] = lignesB.length; lignesB.push(b); } });
  const X = id => 40 + ids.indexOf(id) * 58, Y = id => 30 + col[brancheDe(id)] * 64;
  const W = 90 + ids.length * 58, H = 30 + lignesB.length * 64;
  const traits = ids.flatMap(id => repo.commits[id].parents.filter(p => repo.commits[p]).map(p => { const x1 = X(p), y1 = Y(p), x2 = X(id), y2 = Y(id); return `<path d="M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}" stroke="var(--muted)" stroke-width="2.5" fill="none"/>`; })).join("");
  const etiquettes = {};
  for (const [b, id] of Object.entries(repo.branches)) (etiquettes[id] = etiquettes[id] || []).push([b, b === repo.head ? "head" : "br"]);
  for (const [b, id] of Object.entries(repo.distant || {})) (etiquettes[id] = etiquettes[id] || []).push([b, "dist"]);
  const pts = ids.map(id => `<g class="git-c"><circle cx="${X(id)}" cy="${Y(id)}" r="11" fill="var(--paper)" stroke="var(--prim)" stroke-width="3"/>${repo.commits[id].parents.length > 1 ? `<circle cx="${X(id)}" cy="${Y(id)}" r="5" fill="var(--prim)"/>` : ""}<text x="${X(id)}" y="${Y(id) + 25}" class="git-id">${id.slice(0, 4)}</text><title>${esc(id + " " + repo.commits[id].message)}</title>${(etiquettes[id] || []).map(([b, k], i) => `<g transform="translate(${X(id)} ${Y(id) - 22 - i * 19})"><rect x="${-(b.length * 3.6 + 10) - (k === "head" ? 9 : 0)}" y="-9" width="${b.length * 7.2 + 20 + (k === "head" ? 18 : 0)}" height="17" rx="8.5" class="git-et git-${k}"/><text y="4" class="git-tl">${k === "head" ? "HEAD→" : ""}${esc(b)}</text></g>`).join("")}</g>`).join("");
  const maxEt = Math.max(0, ...Object.values(etiquettes).map(x => x.length));
  return `<svg viewBox="0 ${-maxEt * 19 - 4} ${W} ${H + maxEt * 19 + 4}" width="${W}" height="${H + maxEt * 19 + 4}" class="git-svg">${traits}${pts}</svg>`;
}

/* ---- interface du terminal ---- */
/* opts : { objectifs, suggestions, git (afficher le graphe), onChange, hauteur } */
function terminalUI(spec, opts = {}){
  const t = new Terminal(spec);
  const objectifs = opts.objectifs || [];
  const el = h(`<div class="term-zone">
    ${objectifs.length ? `<ul class="term-obj">${objectifs.map((o, k) => `<li data-o="${k}"><span class="tk" aria-hidden="true"></span><span class="rich">${richInline(o.texte)}</span></li>`).join("")}</ul>` : ""}
    ${t.sessions.length > 1 ? `<div class="term-onglets" role="tablist">${t.sessions.map((_, k) => `<button type="button" role="tab" class="term-onglet${k ? "" : " actif"}" data-onglet="${k}" aria-selected="${!k}">Terminal ${k + 1}</button>`).join("")}</div>` : ""}
    <div class="term" role="group" aria-label="Terminal simulé"><div class="term-barre"><i></i><i></i><i></i><span class="term-titre"></span>${opts.reset !== false ? `<button type="button" class="term-reset" aria-label="Recommencer le terminal">⟲</button>` : ""}</div>
    <div class="term-ecran" tabindex="-1"><div class="term-hist"></div><label class="term-ligne"><span class="term-invite term-invite-saisie"></span><input type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="Commande"></label></div><div class="ed" hidden></div></div>
    <div class="term-sym"></div>
    ${opts.suggestions?.length ? `<div class="term-sugg"><span>Essaie :</span>${opts.suggestions.map(s => `<button type="button" class="chip c" data-sug="${esc(s)}">${esc(s)}</button>`).join("")}</div>` : ""}
    ${spec.git || opts.git ? `<div class="git-panneau"><div class="git-tete">${icoSVG("branche", 16)} Graphe du dépôt</div><div class="git-graphe"></div></div>` : ""}
  </div>`);
  const hist = el.querySelector(".term-hist"), input = el.querySelector("input"), ecran = el.querySelector(".term-ecran");
  let posH = null, verrou = false;
  const inviteHTML = () => { const p = t.invite(); return `<span class="ti-u">${esc(p.util)}@${esc(p.hote)}</span>:<span class="ti-d">${esc(p.cwd)}</span>${p.signe} `; };
  const majInvite = () => { const mi = t.modeInvite(); el.querySelector(".term-invite-saisie").innerHTML = mi === null ? inviteHTML() : esc(mi); el.querySelector(".term-titre").textContent = `${t.m.util}@${t.m.nom}${t.nc ? " — nc" : t.fg ? " — " + (t.m.processus.find(p => p.pid === t.fg.pids[t.fg.pids.length - 1])?.cmd.split(" ")[0] || "") : ""}`; };
  const majObjectifs = () => { let n = 0; objectifs.forEach((o, k) => { const fait = objectifAtteint(t, o); if (fait) n++; const li = el.querySelector(`[data-o="${k}"]`); if (li && fait && !li.classList.contains("fait")) li.classList.add("pop"); li?.classList.toggle("fait", fait); }); return n; };
  const majGit = () => { const g = el.querySelector(".git-graphe"); if (g) g.innerHTML = grapheGit(t.repo() || Object.values(t.m.gitRepos || {})[0]); };
  const afficher = (ligne, out) => {
    if (ligne) hist.insertAdjacentHTML("beforeend", `<div class="tl"><span class="term-invite">${ligne.invite}</span>${esc(ligne.cmd) || (ligne.invite ? "" : "&nbsp;")}</div>`);
    for (const l of out) {
      if (l.clear) { hist.innerHTML = ""; continue; }
      if (l.noms) hist.insertAdjacentHTML("beforeend", `<div class="tl">${l.noms.map(([n, c]) => `<span class="${c}">${esc(n)}</span>`).join("  ")}</div>`);
      else hist.insertAdjacentHTML("beforeend", `<div class="tl ${l.err && !l.neutre ? "err" : ""} ${l.cls || ""}">${esc(l.t) || "&nbsp;"}</div>`);
    }
  };
  const SYM = ["/", "~", "-", "|", ">", ".", "$", "\"", "Tab", "↑"], SYM_ED = { nano:["^X", "^O", "^K", "^U"], vim:["Esc", ":", "i"] };
  const majSym = () => { const l = t.ed ? SYM_ED[t.ed.prog] : t.nc || t.fg ? (t.fg?.quitter ? ["^C", t.fg.quitter] : ["^C"]) : SYM; const bar = el.querySelector(".term-sym"); bar.classList.toggle("toujours", !!(t.nc || t.fg) && !t.ed); bar.innerHTML = l.map(s => `<button type="button" data-sym="${esc(s)}"${s === "^C" ? ' aria-label="Ctrl-C : fermer la connexion"' : ""}>${esc(s)}</button>`).join(""); };
  /* ---- vue de l'éditeur (nano, Vim) ---- */
  const edEl = el.querySelector(".ed");
  let edVu = null;   // l'éditeur affiché
  const RACC = [["^G", "Help"], ["^O", "Write Out"], ["^W", "Where Is"], ["^K", "Cut"], ["^X", "Exit"], ["^R", "Read File"], ["^\\", "Replace"], ["^U", "Paste"]];
  const bouton = (k, lab) => `<button type="button" class="ed-k" data-ed="${esc(k)}"><b>${esc(k.replace(/^\^/, "^"))}</b> ${esc(lab)}</button>`;
  const zone = () => edEl.querySelector(".ed-zone");
  const ouvrirEditeur = () => {
    const ed = t.ed; edVu = ed;
    ecran.hidden = true; edEl.hidden = false; edEl.className = "ed ed-" + ed.prog;
    edEl.innerHTML = `${ed.prog === "nano" ? `<div class="ed-tete"><span>GNU nano 7.2</span><span class="ed-nom"></span><span class="ed-mod"></span></div>` : ""}<textarea class="ed-zone" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="Contenu du fichier (${ed.prog})"></textarea><div class="ed-statut" aria-live="polite"></div>${ed.prog === "nano" ? `<div class="ed-racc"></div>` : ""}`;
    zone().value = ed.texte;
    majSym(); majEditeur();
    setTimeout(() => zone()?.focus({ preventScroll:true }), 30);
  };
  const fermerEditeur = lignesBilan => {
    edVu = null; edEl.hidden = true; edEl.innerHTML = ""; ecran.hidden = false; majSym();
    if (lignesBilan) afficherSorties(lignesBilan);
    majInvite(); majGit(); majObjectifs(); ecran.scrollTop = ecran.scrollHeight; opts.onChange?.();
    setTimeout(() => input.focus({ preventScroll:true }), 30);
  };
  const majEditeur = () => {
    const ed = t.ed; if (!ed) return;
    const z = zone();
    if (z.value !== ed.texte) z.value = ed.texte;
    z.readOnly = verrou || (ed.prog === "nano" ? ed.mode !== "edition" : ed.mode !== "insert");
    const st = edEl.querySelector(".ed-statut");
    if (ed.prog === "nano") {
      edEl.querySelector(".ed-nom").textContent = ed.nom || "New Buffer";
      edEl.querySelector(".ed-mod").textContent = ed.modifie ? "Modified" : "";
      const r = edEl.querySelector(".ed-racc");
      if (ed.mode === "edition") { st.innerHTML = ed.message ? `<span class="ed-msg">${esc(ed.message)}</span>` : ""; r.innerHTML = RACC.map(([k, l]) => bouton(k, l)).join(""); }
      else if (ed.mode === "enregistrer") { st.innerHTML = `<span class="ed-q">Save modified buffer?</span>`; r.innerHTML = bouton("Y", "Yes") + bouton("N", "No") + bouton("^C", "Cancel"); }
      else { st.innerHTML = `<label class="ed-q">File Name to Write: <input type="text" class="ed-in" spellcheck="false" autocomplete="off" autocapitalize="off" enterkeyhint="done"></label>`; const i = st.querySelector("input"); i.value = ed.nomSaisi || ""; r.innerHTML = bouton("⏎", "Entrée") + bouton("^C", "Cancel"); i.focus({ preventScroll:true }); i.setSelectionRange(i.value.length, i.value.length); }
      if (ed.mode === "enregistrer") edEl.querySelector('[data-ed="Y"]')?.focus({ preventScroll:true }); else if (ed.mode === "edition") zone()?.focus({ preventScroll:true });
    } else {
      if (ed.mode === "cmd") { st.innerHTML = `<label class="ed-q">:<input type="text" class="ed-in" spellcheck="false" autocomplete="off" autocapitalize="off" enterkeyhint="go" aria-label="Commande de Vim"></label>`; const i = st.querySelector("input"); i.value = ed.cmd; i.focus({ preventScroll:true }); }
      else { st.innerHTML = ed.message ? `<span class="${ed.erreur ? "ed-err" : ""}">${esc(ed.message)}</span>` : "&nbsp;"; ed.erreur = false; if (ed.mode === "normal" || ed.mode === "insert") zone()?.focus({ preventScroll:true }); }
    }
  };
  /* une touche venue du clavier ou d'un bouton */
  const toucheEd = k => {
    const ed = t.ed; if (!ed || verrou) return;
    const z = zone();
    if (z && !z.readOnly) ed.setTexte(z.value);
    if (ed.prog === "nano" && ed.mode === "edition" && (k === "^K" || k === "^U") && z) {   // couper / coller la ligne du curseur
      const L = z.value.split("\n"), i = z.value.slice(0, z.selectionStart).split("\n").length - 1;
      if (k === "^K") { ed.coupe = L.splice(i, 1)[0] ?? ""; } else L.splice(i, 0, ed.coupe);
      ed.setTexte(L.join("\n")); majEditeur();
      const pos = L.slice(0, i).join("\n").length + (i ? 1 : 0); z.setSelectionRange(pos, pos); return;
    }
    const i = edEl.querySelector(".ed-in");
    if (i && k === "⏎") { if (ed.prog === "nano") ed.nomSaisi = i.value; else ed.cmd = i.value; }
    ed.touche(k);
    if (ed.ferme) { fermerEditeur(t.fermerEditeur()); return; }
    majEditeur(); opts.onChange?.();
  };
  edEl.addEventListener("keydown", e => {
    e.stopPropagation();
    const ed = t.ed; if (!ed) return;
    const k = e.key, C = e.ctrlKey && !e.altKey && !e.metaKey;
    if (ed.prog === "nano") {
      if (C && /^[xoskucgrtj\\_]$/i.test(k)) { e.preventDefault(); toucheEd("^" + k.toUpperCase()); return; }
      if (ed.mode === "enregistrer" && /^[yno]$/i.test(k)) { e.preventDefault(); toucheEd(k.toLowerCase() === "n" ? "N" : "Y"); return; }
      if (ed.mode === "nom" && k === "Enter") { e.preventDefault(); toucheEd("⏎"); return; }
      if (ed.mode === "enregistrer" && k === "Enter") { e.preventDefault(); return; }
      return;
    }
    if (k === "Escape") { e.preventDefault(); toucheEd("Esc"); return; }
    if (ed.mode === "cmd") { if (k === "Enter") { e.preventDefault(); toucheEd("⏎"); } else if (k === "Backspace" && !e.target.value) { e.preventDefault(); toucheEd("Esc"); } return; }
    if (ed.mode === "normal") {
      if (k.startsWith("Arrow") || k.startsWith("Page") || k === "Home" || k === "End" || e.metaKey || (e.ctrlKey && k !== "c")) return;
      if (k.length === 1 || k === "Enter" || k === "Backspace" || k === "Tab") { e.preventDefault(); if (/^[oO]$/.test(k)) { const z = zone(), v = z.value, c = z.selectionStart; const fin = k === "o" ? (v.indexOf("\n", c) < 0 ? v.length : v.indexOf("\n", c)) : v.lastIndexOf("\n", c - 1) + 1; const ins = k === "o" ? "\n" : "\n"; t.ed.setTexte(v.slice(0, fin) + ins + v.slice(fin)); toucheEd("i"); const pos = k === "o" ? fin + 1 : fin; z.setSelectionRange(pos, pos); } else if (/^[iaIA]$/.test(k) || k === ":") toucheEd(k); else { ed.message = k === "Enter" || k.length === 1 ? "" : ed.message; majEditeur(); } }
    }
  });
  edEl.addEventListener("input", e => { if (e.target.classList.contains("ed-zone") && t.ed) { t.ed.setTexte(e.target.value); if (t.ed.prog === "nano" && t.ed.message) { t.ed.message = ""; majEditeur(); } const m = edEl.querySelector(".ed-mod"); if (m) m.textContent = t.ed.modifie ? "Modified" : ""; opts.onChange?.(); } });
  edEl.addEventListener("click", e => { const b = e.target.closest("[data-ed]"); if (b) { toucheEd(b.dataset.ed); return; } if (e.target === edEl) zone()?.focus(); });
  const afficherSorties = out => { afficher(null, out); };
  const lancer = cmd => {
    const ong = cmd.trim().match(/^@([1-9])$/); if (ong && t.sessions.length > 1) { basculerUI(+ong[1] - 1); return; }
    const dansEditeur = !!t.ed, dansNc = !!(t.nc || t.fg);
    const mi = t.modeInvite(), inv = mi === null ? inviteHTML() : esc(mi);
    const out = t.executer(cmd);
    if (dansEditeur) { if (!t.ed) fermerEditeur(out); else majEditeur(); return; }
    afficher({ invite:inv, cmd }, out);
    majInvite(); majGit(); majObjectifs();
    if (dansNc !== !!(t.nc || t.fg)) majSym();
    ecran.scrollTop = ecran.scrollHeight;
    if (t.ed) ouvrirEditeur();
    opts.onChange?.();
  };
  const ecrans = t.sessions.map(() => "");
  const basculerUI = k => {
    if (k === t.session) return;
    ecrans[t.session] = hist.innerHTML;
    const out = t.executer("@" + (k + 1));
    hist.innerHTML = ecrans[k]; if (out.length) afficher(null, out);
    el.querySelectorAll("[data-onglet]").forEach(b => { const a = +b.dataset.onglet === k; b.classList.toggle("actif", a); b.setAttribute("aria-selected", a); });
    majInvite(); majSym(); majObjectifs(); ecran.scrollTop = ecran.scrollHeight; input.focus({ preventScroll:true }); opts.onChange?.();
  };
  const completer = () => {
    const v = input.value, m = v.match(/(\S*)$/), mot = m[1];
    const dir = mot.includes("/") ? mot.replace(/\/[^/]*$/, "/") : "", pre = mot.slice(dir.length);
    const n = noeudDe(t.m.fs, t.abs(dir || "."));
    if (!n || n.type !== "d") return;
    const c = Object.keys(n.enfants).filter(x => x.startsWith(pre) && (pre.startsWith(".") || !x.startsWith(".")));
    if (c.length === 1) { const e = n.enfants[c[0]]; input.value = v.slice(0, v.length - mot.length) + dir + c[0] + (e.type === "d" ? "/" : " "); }
    else if (c.length > 1) { let p = c[0]; for (const x of c) while (!x.startsWith(p)) p = p.slice(0, -1); input.value = v.slice(0, v.length - mot.length) + dir + p; hist.insertAdjacentHTML("beforeend", `<div class="tl muted">${c.map(esc).join("  ")}</div>`); ecran.scrollTop = ecran.scrollHeight; }
  };
  input.addEventListener("keydown", e => {
    e.stopPropagation();
    if (e.key === "Enter") { e.preventDefault(); if (verrou) return; const v = input.value; input.value = ""; posH = null; lancer(v); }
    else if (e.key === "Tab") { e.preventDefault(); completer(); }
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); const H = t.historique; if (!H.length) return; posH = posH === null ? H.length : posH; posH = Math.max(0, Math.min(H.length, posH + (e.key === "ArrowUp" ? -1 : 1))); input.value = H[posH] ?? ""; }
    else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); hist.innerHTML = ""; }
    else if (e.key === "c" && e.ctrlKey && (t.nc || t.fg) && !window.getSelection()?.toString()) { e.preventDefault(); if (!verrou) { input.value = ""; lancer("^C"); } }
  });
  el.addEventListener("click", e => {
    const s = e.target.closest("[data-sym]");
    if (s && t.ed) { toucheEd(s.dataset.sym); return; }
    if (s && (t.nc || t.fg)) { if (!verrou) lancer(s.dataset.sym); return; }
    const og = e.target.closest("[data-onglet]"); if (og) { if (!verrou && !t.ed) basculerUI(+og.dataset.onglet); return; }
    if (s) { const v = s.dataset.sym; if (v === "Tab") completer(); else if (v === "↑") { const H = t.historique; posH = posH === null ? H.length - 1 : Math.max(0, posH - 1); input.value = H[posH] ?? ""; } else input.value += v; input.focus(); return; }
    const g = e.target.closest("[data-sug]"); if (g && !verrou && !t.ed) { lancer(g.dataset.sug); return; }
    if (e.target.closest(".term-reset")) { if (verrou) return; t.reset(); ecrans.fill(""); el.querySelectorAll("[data-onglet]").forEach(b => { const a = b.dataset.onglet === "0"; b.classList.toggle("actif", a); b.setAttribute("aria-selected", a); }); majSym(); if (edVu) fermerEditeur(); hist.innerHTML = ""; majInvite(); majGit(); majObjectifs(); opts.onChange?.(); return; }
    if (e.target.closest(".term-ecran") && !window.getSelection()?.toString()) input.focus({ preventScroll:true });
  });
  if (spec.accueil) hist.insertAdjacentHTML("beforeend", lignes(spec.accueil).split("\n").map(l => `<div class="tl muted">${esc(l)}</div>`).join(""));
  majInvite(); majGit(); majObjectifs(); majSym();
  return { el, t, lancer, majObjectifs, objectifsAtteints:() => objectifs.filter(o => objectifAtteint(t, o)).length, verrouiller(v = true){ verrou = v; input.disabled = v; majEditeur(); }, focus(){ if (t.ed) zone()?.focus({ preventScroll:true }); else input.focus({ preventScroll:true }); },
    rejouer(cmds){ t.reset(); ecrans.fill(""); el.querySelectorAll("[data-onglet]").forEach(b => b.classList.toggle("actif", b.dataset.onglet === "0")); if (edVu) fermerEditeur(); hist.innerHTML = ""; majInvite(); majSym(); cmds.forEach(c => lancer(c)); } };
}

/* exercice « terminal » : "etat": { fichiers, cwd, utilisateur, machines, git, … }, "objectifs": [{ "texte", …vérif }], "solution": ["cmd", …], "indices" */
Q.terminal = (q, onChange) => {
  const ui = terminalUI(q.etat || {}, { objectifs:q.objectifs, onChange, git:q.graphe });
  const el = h(`<div class="ex-term">${q.enonce ? `<div class="rich" style="margin-bottom:8px">${rich(q.enonce)}</div>` : ""}</div>`);
  el.appendChild(ui.el);
  const ind = indicesHTML(q); if (ind) el.appendChild(ind.el);
  let essais = 0;
  setTimeout(() => ui.focus(), 60);
  return { el, code:"terminal",
    ready:() => ui.t.commandes.length > 0,
    essais:() => essais, indicesVus:() => ind ? ind.vus() : 0,
    reouvrir(){ ui.verrouiller(false); ui.focus(); },
    resoudre(){ ui.rejouer(Array.isArray(q.solution) ? q.solution : lignes(q.solution).split("\n").filter(Boolean)); onChange(); },   // tableau : les lignes vides comptent (requête HTTP tapée dans nc)
    check(){
      essais++; ui.verrouiller();
      const ouvert = ui.t.ed;   // un éditeur encore ouvert : il faut d'abord le quitter, comme sur un vrai terminal
      const manquants = q.objectifs.filter(o => !objectifAtteint(ui.t, o));
      const ok = !manquants.length && !ouvert;
      if (ouvert) return { ok:false, retry:true, essais, detailHTML:`<p><b>${ouvert.prog} est encore ouvert.</b> Quitte-le d'abord : ${ouvert.prog === "nano" ? "<code>Ctrl-X</code>, puis <code>y</code> et Entrée pour enregistrer" : "<code>Esc</code>, puis <code>:wq</code> et Entrée pour enregistrer (ou <code>:q!</code> pour tout abandonner)"}.</p>` };
      return { ok, retry:!ok, essais, detailHTML: ok ? `<p><b>Tous les objectifs sont remplis.</b>${essais === 1 ? " Du premier coup !" : ""}</p>` : `<p>Il reste ${manquants.length === 1 ? "un objectif" : manquants.length + " objectifs"} :</p><ul>${manquants.map(o => `<li>${richInline(o.texte)}</li>`).join("")}</ul><p class="note">Ton terminal garde son état : continue là où tu en es (ou ⟲ pour recommencer).</p>` };
    } };
};

/* ---------------- branchement dans les cartes et les fiches ---------------- */
function enrichirCarte(art, c){
  if (c.schema) art.appendChild(schemaAnime(c.schema));
  if (c.widget) { const w = widgetHTML(c); if (w) art.appendChild(w); }
  if (c.terminal) { const ui = terminalUI(c.terminal, { objectifs:c.terminal.objectifs, suggestions:c.terminal.suggestions }); art.appendChild(ui.el); }
}
Object.assign(KIND_NAME, { terminal:"Dans le terminal", "schema-pointer":"Touche le schéma", "schema-completer":"Complète le schéma", permissions:"Règle les permissions", binaire:"Allume les bits", portes:"Actionne les interrupteurs", machine:"Programme la machine" });
