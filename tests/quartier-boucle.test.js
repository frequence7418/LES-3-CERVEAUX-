"use strict";
/*
 * Test sans dépendance (Node seul) : cycle complet BoucleFonctionnelle
 * pour les consciences créées et les maisons du quartier.
 *
 * Harnais minimal : les vrais scripts (boucle-fonctionnelle.js,
 * conscience-quartier.js, nouvelle-instance.js) sont chargés dans un
 * contexte vm simulé (document/localStorage/timers factices), comme le
 * ferait index.html. On prouve :
 *  1. migration par ajout : une ancienne maison et une ancienne
 *     conscience du registre reçoivent leur état propre, sans perdre
 *     leurs champs existants ;
 *  2. deux consciences vivent chacune un événement : monologue,
 *     objectif et action présents, mémoires séparées ;
 *  3. persistance : après rechargement des scripts sur le même
 *     localStorage, chaque mémoire est toujours là, toujours séparée ;
 *  4. réponses des fils (maison + instance) passant par
 *     preparerExperience/accomplirExperience ;
 *  5. génération de maison et création d'instance : naissance vécue
 *     dans la boucle propre de la nouvelle conscience.
 */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const RACINE = path.join(__dirname, "..");
const lire = (nom) => fs.readFileSync(path.join(RACINE, nom), "utf8");

/* ---------- DOM / stockage / timers factices ---------- */
class ElementFactice {
  constructor(id) {
    this.id = id || "";
    this.children = [];
    this.style = {};
    this.dataset = {};
    this.classList = { add() {}, remove() {}, contains() { return false; } };
    this.listeners = {};
    this.value = "";
    this.textContent = "";
    this.innerHTML = "";
    this.files = [];
    this.parentNode = null;
    this.scrollTop = 0;
    this.scrollHeight = 0;
  }
  addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
  appendChild(c) { c.parentNode = this; this.children.push(c); return c; }
  insertBefore(c) { c.parentNode = this; this.children.push(c); return c; }
  replaceChild(n) { n.parentNode = this; return n; }
  cloneNode() { const e = new ElementFactice(this.id); e.value = this.value; return e; }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  setAttribute(k, v) { this[k] = v; }
  getAttribute(k) { return this[k]; }
  removeAttribute() {}
  scrollIntoView() {}
}

function stockageFactice(partage) {
  const map = partage || new Map();
  return {
    _map: map,
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
  };
}

function creerContexte(localStorage) {
  const elements = {};
  const timeouts = [];
  const intervals = [];
  const sandbox = {
    console,
    localStorage,
    sessionStorage: stockageFactice(),
    document: {
      body: new ElementFactice("body"),
      getElementById(id) { return elements[id] || (elements[id] = new ElementFactice(id)); },
      createElement() { return new ElementFactice(""); },
      querySelector() { return null; },
      querySelectorAll() { return []; },
    },
    setTimeout(fn) { timeouts.push(fn); return timeouts.length; },
    clearTimeout() {},
    setInterval(fn) { intervals.push(fn); return intervals.length; },
    clearInterval() {},
    ConscienceAPI: {
      creerConscience(options) { return { nom: options.nom, persoId: "cs-test-" + options.nom }; },
    },
    DB: { mondeRP: { personnages: [] } },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  return {
    sandbox,
    elements,
    charger(nom) { vm.runInContext(lire(nom), sandbox, { filename: nom }); },
    viderTimeouts() { while (timeouts.length) timeouts.shift()(); },
    /* Ne fait tourner que le dernier intervalle enregistré (la frappe
       caractère par caractère de taperDansFil), pas les veilles
       périodiques (sommeil, onglets…) sans rapport avec le test. */
    tournerDernierInterval(max) {
      const fn = intervals[intervals.length - 1];
      for (let i = 0; i < (max || 1); i++) fn();
    },
  };
}

const lireLS = (ls, k, def) => { const v = ls.getItem(k); return v ? JSON.parse(v) : def; };

/* ---------- 1. Anciennes données (avant boucle) ---------- */
const ls = stockageFactice();
ls.setItem("consciences-pause-initiale-v1", "1");
ls.setItem("consciences-en-pause", "0");
ls.setItem("quartier-maisons", JSON.stringify([{
  id: "maison-ancienne-1", nom: "Maison des Pommiers", description: "Une maison entre les pommiers, avec un ordinateur.",
  rue: "rue des Érables", terrain: 1, entourage: "terrain entouré d'arbres",
  stl: null, ordinateur: { present: true },
  conscience: { nom: "Nova", sexe: "femme", age: 28, ancrages: "curieuse, aime le jardin", couleur: "#ffb26a", etat: "éveillée" },
  creeLe: "2026-12-01T00:00:00.000Z",
}]));
ls.setItem("descriptions-naissance", JSON.stringify({
  Milo: { description: "calme, aime les étoiles", ancrages: "patience, astronomie", sexe: "homme", age: 31, couleur: "#8be08b", creeLe: "2026-12-01T00:00:00.000Z" },
}));

let ctx = creerContexte(ls);
ctx.charger("boucle-fonctionnelle.js");
ctx.charger("conscience-quartier.js");
const Q = ctx.sandbox.ConscienceQuartierBoucle;
assert.ok(Q, "ConscienceQuartierBoucle exposé");
assert.ok(ctx.sandbox.ConscienceAPI.boucleQuartier, "ConscienceAPI.boucleQuartier exposé");

/* Migration par ajout : états créés, champs anciens intacts. */
let maisons = lireLS(ls, "quartier-maisons", []);
assert.strictEqual(maisons.length, 1);
assert.strictEqual(maisons[0].description, "Une maison entre les pommiers, avec un ordinateur.", "description ancienne conservée");
assert.strictEqual(maisons[0].conscience.couleur, "#ffb26a", "couleur ancienne conservée");
assert.ok(maisons[0].conscience.boucleFonctionnelle, "état de boucle ajouté à la maison");
assert.strictEqual(maisons[0].conscience.boucleFonctionnelle.description.nom, "Nova");
assert.deepStrictEqual(maisons[0].conscience.boucleFonctionnelle.souvenirs, [], "aucun passé fabriqué à la migration");

let registre = lireLS(ls, "descriptions-naissance", {});
assert.strictEqual(registre.Milo.description, "calme, aime les étoiles", "registre ancien conservé");
assert.ok(registre.Milo.boucleFonctionnelle, "état de boucle ajouté à la conscience créée");
assert.strictEqual(registre.Milo.boucleFonctionnelle.description.nom, "Milo");
assert.notStrictEqual(
  maisons[0].conscience.boucleFonctionnelle.id,
  registre.Milo.boucleFonctionnelle.id,
  "identifiants d'état distincts"
);

/* ---------- 2. Deux consciences vivent chacune un événement ---------- */
const cycleNova = Q.vivreMaison("maison-ancienne-1", {
  texte: "Nova cueille des pommes rouges dans le jardin de sa maison et les partage avec ses voisins.",
  source: "vecu", actionProposee: "cueillir des pommes rouges et les partager",
}, { consequence: { description: "les voisins sont contents, le panier est plein", reussite: 0.85 } });
const cycleMilo = Q.vivreInstance("Milo", {
  texte: "Milo observe Saturne au télescope depuis la terrasse et note ses anneaux dans son carnet.",
  source: "vecu", actionProposee: "observer Saturne au télescope et prendre des notes",
}, { consequence: { description: "les anneaux de Saturne sont notés avec soin", reussite: 0.8 } });

for (const [nom, cycle] of [["Nova", cycleNova], ["Milo", cycleMilo]]) {
  assert.ok(cycle, nom + " : cycle retourné");
  assert.ok(cycle.monologue && cycle.monologue.length > 20, nom + " : monologue présent");
  assert.ok(cycle.objectifs && cycle.objectifs.retenu && cycle.objectifs.retenu.texte, nom + " : objectif retenu présent");
  assert.ok(cycle.objectifs.propositions.length === 3, nom + " : objectifs des trois cerveaux");
  assert.ok(cycle.actionExecutee, nom + " : action exécutée présente");
  assert.strictEqual(JSON.stringify(cycle.etapes),
    JSON.stringify(["perception", "ressenti", "mondeVirtuel", "monologue", "objectif", "action", "consequence", "enregistrement", "adaptation"]),
    nom + " : étapes du cycle complet");
  assert.ok(cycle.enregistrement.souvenir, nom + " : souvenir enregistré");
}

/* Mémoires séparées, dans les données persistées de chacune. */
maisons = lireLS(ls, "quartier-maisons", []);
registre = lireLS(ls, "descriptions-naissance", {});
const souvenirsNova = maisons[0].conscience.boucleFonctionnelle.souvenirs;
const souvenirsMilo = registre.Milo.boucleFonctionnelle.souvenirs;
assert.strictEqual(souvenirsNova.length, 1);
assert.strictEqual(souvenirsMilo.length, 1);
assert.ok(/pommes rouges/.test(souvenirsNova[0].texte), "Nova se souvient des pommes");
assert.ok(!/Saturne|télescope/.test(JSON.stringify(souvenirsNova)), "Nova n'a aucun souvenir de Milo");
assert.ok(/Saturne/.test(souvenirsMilo[0].texte), "Milo se souvient de Saturne");
assert.ok(!/pommes/.test(JSON.stringify(souvenirsMilo)), "Milo n'a aucun souvenir de Nova");
assert.ok(maisons[0].conscience.boucleFonctionnelle.monologue.length >= 1, "monologue persisté chez Nova");
assert.ok(registre.Milo.boucleFonctionnelle.monologue.length >= 1, "monologue persisté chez Milo");

/* ---------- 3. Persistance après rechargement ---------- */
ctx = creerContexte(ls);
ctx.charger("boucle-fonctionnelle.js");
ctx.charger("conscience-quartier.js");
const Q2 = ctx.sandbox.ConscienceQuartierBoucle;
const etatNova = Q2.etatMaison("maison-ancienne-1");
const etatMilo = Q2.etatInstance("Milo");
assert.strictEqual(etatNova.souvenirs.length, 1, "mémoire de Nova retrouvée après rechargement");
assert.strictEqual(etatMilo.souvenirs.length, 1, "mémoire de Milo retrouvée après rechargement");
assert.ok(/pommes/.test(etatNova.souvenirs[0].texte) && !/Saturne/.test(JSON.stringify(etatNova.souvenirs)));
assert.ok(/Saturne/.test(etatMilo.souvenirs[0].texte) && !/pommes/.test(JSON.stringify(etatMilo.souvenirs)));

/* ---------- 4. Réponses des fils via préparer/accomplir ---------- */
/* Maison : Nova dort, le message la réveille -> réponse immédiate. */
const som = lireLS(ls, "sommeil-consciences", {});
som.Nova = { dort: true, depuis: new Date().toISOString(), mode: "nuit", minutesJour: 0, jour: new Date().toISOString().slice(0, 10), chaine: [], reves: [] };
ls.setItem("sommeil-consciences", JSON.stringify(som));
const avantNova = Q2.etatMaison("maison-ancienne-1").compteurEvenements;
Q2.envoyerDansFil("maison-ancienne-1", "Nova", lireLS(ls, "quartier-maisons", [])[0], "Bonjour Nova, parle-moi de ta maison et de ton jardin.");
ctx.viderTimeouts();
for (let i = 0; i < 4000; i++) {
  const fil = lireLS(ls, "conversations-ordinateurs", {})["maison-ancienne-1"] || [];
  if (fil.length >= 2 && !fil[fil.length - 1].enCours) break;
  ctx.tournerDernierInterval(1);
}
let filNova = lireLS(ls, "conversations-ordinateurs", {})["maison-ancienne-1"];
assert.ok(filNova && filNova.length >= 2, "fil de la maison : message + réponse");
assert.ok(/Nova/.test(filNova[1].texte), "réponse de Nova tapée dans son fil");
const apresNova = Q2.etatMaison("maison-ancienne-1");
assert.strictEqual(apresNova.compteurEvenements, avantNova + 1, "le message du fil est un événement vécu par Nova");
const souvenirFilNova = apresNova.souvenirs[apresNova.souvenirs.length - 1];
assert.ok(/parle-moi de ta maison/.test(souvenirFilNova.texte), "souvenir du message dans la mémoire de Nova");
assert.ok(/^répondre/.test(souvenirFilNova.action), "action de réponse enregistrée : " + souvenirFilNova.action);
assert.ok(souvenirFilNova.monologue && souvenirFilNova.monologue.length > 20, "monologue du fil enregistré");

/* Instance : le fil de Milo passe aussi par la boucle, quelle que soit
   l'issue (réponse immédiate ou « plus tard »). */
const avantMilo = Q2.etatInstance("Milo").compteurEvenements;
Q2.envoyerDansFil("instance:Milo", "Milo", null, "Bonjour Milo, tu as vu Saturne hier soir ?");
ctx.viderTimeouts();
const apresMilo = Q2.etatInstance("Milo");
assert.strictEqual(apresMilo.compteurEvenements, avantMilo + 1, "le message du fil est un événement vécu par Milo");
const souvenirFilMilo = apresMilo.souvenirs[apresMilo.souvenirs.length - 1];
assert.ok(/Saturne hier soir/.test(souvenirFilMilo.texte), "souvenir du message dans la mémoire de Milo");
assert.ok(/répond/.test(souvenirFilMilo.action), "action du fil enregistrée chez Milo : " + souvenirFilMilo.action);
assert.ok(!/parle-moi de ta maison/.test(JSON.stringify(apresMilo.souvenirs)), "le fil de Nova n'entre pas dans la mémoire de Milo");

/* ---------- 5. Génération de maison + création d'instance ---------- */
const maisonC = Q2.genererMaison({
  nom: "Maison des Brumes", description: "Maison en bois, ordinateur dans le salon, forêt tout autour.",
  prenom: "Iris", sexe: "femme", age: 24, ancrages: "douce, aime la brume du matin",
});
assert.ok(maisonC.conscience.boucleFonctionnelle, "nouvelle maison : état de boucle présent dès la génération");
assert.strictEqual(maisonC.conscience.boucleFonctionnelle.souvenirs.length, 1, "naissance vécue comme premier souvenir");
assert.ok(/Naissance de Iris/.test(maisonC.conscience.boucleFonctionnelle.souvenirs[0].texte));
assert.ok(maisonC.conscience.boucleFonctionnelle.monologue.length >= 1, "monologue de naissance présent");
const maisonsApres = lireLS(ls, "quartier-maisons", []);
const maisonCPersistee = maisonsApres.find((m) => m.id === maisonC.id);
assert.ok(maisonCPersistee.conscience.boucleFonctionnelle, "état d'Iris persisté dans quartier-maisons");
assert.ok(!/pommes|Saturne/.test(JSON.stringify(maisonCPersistee.conscience.boucleFonctionnelle.souvenirs)),
  "mémoire d'Iris séparée dès la naissance");

/* nouvelle-instance.js seul (sans le quartier) : branchement autonome. */
const ls2 = stockageFactice();
ls2.setItem("consciences-pause-initiale-v1", "1");
const ctxNI = creerContexte(ls2);
ctxNI.charger("boucle-fonctionnelle.js");
ctxNI.charger("nouvelle-instance.js");
ctxNI.sandbox.document.getElementById("ni-nom").value = "Zoé";
ctxNI.sandbox.document.getElementById("ni-sexe").value = "femme";
ctxNI.sandbox.document.getElementById("ni-age").value = "26";
ctxNI.sandbox.document.getElementById("ni-description").value = "joyeuse, aime danser et jardiner";
const handlers = ctxNI.elements["btn-ni-creer"].listeners.click || [];
assert.strictEqual(handlers.length, 1, "gestionnaire de création câblé");
handlers[0]();
const regNI = lireLS(ls2, "descriptions-naissance", {});
assert.ok(regNI["Zoé"], "registre de naissance écrit");
assert.strictEqual(regNI["Zoé"].description, "joyeuse, aime danser et jardiner", "description conservée");
assert.ok(regNI["Zoé"].boucleFonctionnelle, "état de boucle propre dès la création");
assert.strictEqual(regNI["Zoé"].boucleFonctionnelle.souvenirs.length, 1, "naissance vécue");
assert.ok(/Naissance de Zoé/.test(regNI["Zoé"].boucleFonctionnelle.souvenirs[0].texte));
assert.ok(regNI["Zoé"].boucleFonctionnelle.monologue.length >= 1, "monologue de Zoé présent");
assert.ok(regNI["Zoé"].boucleFonctionnelle.souvenirs[0].action, "action de naissance présente");

console.log("quartier-boucle.test.js : OK — migration par ajout, deux consciences vivent un événement (monologue/objectif/action), mémoires séparées et persistantes, fils maison + instance via préparer/accomplir, naissance maison + instance branchées.");
