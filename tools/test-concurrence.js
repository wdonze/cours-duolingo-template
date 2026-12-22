/* Régressions du planificateur, sans navigateur. Les tests navigateur réels
   restent exécutés par tester-exercices.py et test-parcours.py. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "tester-dans-la-page.js"), "utf8");
const exercice = (id, dom = false) => ({
  id, type:"ecrire", solution:"ok", erreursTypiques:[{ code:"ko", diagnostic:"test" }],
  ...(dom ? { dom:{} } : {})
});
const questions = [exercice("a"), exercice("b"), exercice("c", true), exercice("d"), exercice("e")];
const D = { unites:[{id:"u01", lecons:[{id:"l", exercices:questions, cartes:[{code:"ok"}]}],
  jeux:[], quiz:{ questions:[] }, boss:[], fiches:[]}] };

async function lancer(langue, options) {
  let actif = 0, max = 0, appels = 0;
  const executer = async ({code}, dom = false) => {
    actif++; appels++; max = Math.max(actif, max);
    if (dom || langue !== "js") assert.equal(actif, 1, "DOM/PHP doit rester seul");
    await new Promise(r => setTimeout(r, 5));
    actif--;
    return { ok:code === "ok", cas:[], diagnostics:code === "ko" ? [{id:"test"}] : [], conseils:[] };
  };
  const contexte = vm.createContext({
    D, LANG:{id:langue}, aCode:()=>true, lignes:v=>v, normaliserSaisie:v=>v,
    FICHES:{}, TYPES_CODE:new Set(["ecrire"]), champsExec:()=>({}),
    executer, executerDom:p=>executer(p, true)
  });
  vm.runInContext(source, contexte);
  const rapport = JSON.parse(JSON.stringify(await contexte.testerTout(options)));
  return {rapport, max, appels};
}

(async () => {
  const serie = await lancer("js", {jobs:1});
  const parallele = await lancer("js", {jobs:4});
  assert.deepEqual(parallele.rapport, serie.rapport);
  assert.equal(serie.max, 1);
  assert.equal(parallele.max, 2);
  assert.equal(parallele.appels, 11);
  assert.deepEqual(parallele.rapport.erreurs, []);
  assert.equal((await lancer("php", {jobs:4})).max, 1);
  const filtre = await lancer("js", {question:"a"});
  assert.equal(filtre.appels, 2);
  assert.equal(filtre.rapport.stats.questions, 1);
  assert.equal(filtre.rapport.stats.exemples, 0);
  assert.equal((await lancer("js", {question:"absente"})).rapport.erreurs.length, 1);
  assert.equal((await lancer("js", {unites:["absente"]})).rapport.erreurs.length, 1);
  console.log("Filtres et concurrence : OK");
})().catch(e => { console.error(e); process.exitCode = 1; });
