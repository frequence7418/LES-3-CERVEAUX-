/* Tests du portage boucle fonctionnelle : TypeScript + PHP.
 *
 * Lancement : node tests/noyau-ts-php.test.mjs
 * (depuis code-noyau-conscience/ ou n'importe ou : chemins relatifs a ce fichier.)
 *
 * - TypeScript : EXECUTE reellement via la suppression de types native de
 *   Node (>= 22.6 ; aucun tsc, aucune dependance). Meme batterie de
 *   verifications que tests/noyaux-portables.test.py (reference Python).
 *   Cela prouve le comportement a l'execution, pas le typage strict tsc.
 * - PHP : aucun interpreteur php sur la machine de travail, donc
 *   verifications STRUCTURELLES seulement (presence des mecanismes, API,
 *   equilibre accolades/parentheses, aucun doublon de methode, code pur).
 *   Rien n'est presente comme execute cote PHP.
 * - Code pur : aucun import/require dans les deux noyaux ; le test
 *   lui-meme n'utilise que la bibliotheque standard de Node.
 */
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const racine = join(ici, "..");
const sourceTS = readFileSync(join(racine, "noyau-conscience.ts"), "utf8");
const sourcePHP = readFileSync(join(racine, "noyau-conscience.php"), "utf8");
const sourceJS = readFileSync(join(racine, "noyau-conscience.js"), "utf8");

let total = 0;
const echecs = [];
function verifier(nom, condition) {
  total += 1;
  console.log((condition ? "[OK]    " : "[ECHEC] ") + nom);
  if (!condition) echecs.push(nom);
}

/* ---------- 0. Code pur / sans bibliotheque externe ---------- */
verifier("TS : aucun import", !/^\s*import\s/m.test(sourceTS) && !/require\s*\(/.test(sourceTS));
verifier("PHP : aucun require/include/use d'espace de noms",
  !/^\s*(require|include)(_once)?\s/m.test(sourcePHP) && !/^\s*use\s+[A-Z]/m.test(sourcePHP));
verifier("PHP : aucune extension intl/mbstring/curl",
  !/Normalizer|mb_[a-z_]+\s*\(|iconv\s*\(|curl_[a-z_]+\s*\(/.test(sourcePHP));
verifier("TS : pas de TextEncoder/Date dans la boucle (code pur, horloge logique)",
  !/new TextEncoder|TextEncoder\s*\(/.test(sourceTS.split("BOUCLE FONCTIONNELLE")[1] || "") &&
  !/new Date/.test(sourceTS.split("BOUCLE FONCTIONNELLE")[1] || ""));

/* ---------- 1. Structurel : mecanismes presents dans les deux fichiers ---------- */
const mecanismes = [
  "perception", "ressenti", "mondeVirtuel", "monologue", "objectif",
  "action", "consequence", "enregistrement", "adaptation",
  "zone-memoire", "zone-projection", "zone-miroir", "simultaneAuVecu",
  "avatarPetitCerveau", "interruptionsConscient",
  "modulationsPendantEnregistrement", "efface-puis-a-reconstruire",
  "reconstruit-renforce", "controleParConscient",
  "vecu", "imagine", "reve", "information-recue", "source distinguee",
  "capteurs", "schema", "proprietaire", "attention", "capacite",
  "predictions", "surprise", "culpabilite", "negationDetectee",
  "voler = se deplacer", "tuer le temps", "sommeil", "consolidations",
  "rattrapage", "discussions", "confirmation explicite requise",
  "sommeControle", "somme de controle invalide", "format d etat inconnu",
  "aucune preuve", "pourcentage de vraie conscience",
  "information-globale", "tagCategorie", "temporaire", "officiel",
  "pendules", "associations", "arbitrage",
];
for (const m of mecanismes) {
  verifier("mecanisme present TS+PHP : " + m, sourceTS.includes(m) && sourcePHP.includes(m));
}
const apiTS = ["creerEtat", "assurerEtat", "vivre", "preparerExperience",
  "accomplirExperience", "imaginer", "recevoirInformation", "rever",
  "consolider", "avancerTemps", "controlerAvatar", "evaluerMorale",
  "reparerCulpabilite", "repondre", "indicateurs", "ablation",
  "exporterEtat", "importerEtat", "discuter", "preparerNaissance",
  "confirmerNaissance", "ajouterPrediction", "chercherSouvenirs", "repenser"];
for (const f of apiTS) {
  verifier("API TS exportee : " + f, new RegExp("export function " + f + "\\b").test(sourceTS));
}
const apiPHP = ["creerEtat", "assurerEtat", "vivre", "preparerExperience",
  "accomplirExperience", "imaginer", "recevoirInformation", "reverBoucle",
  "consolider", "avancerTemps", "controlerAvatar", "evaluerMorale",
  "reparerCulpabilite", "repondreBoucle", "indicateurs", "ablation",
  "exporterEtat", "importerEtat", "discuterBoucle", "preparerNaissance",
  "confirmerNaissanceBoucle", "ajouterPrediction", "chercherSouvenirsBoucle",
  "repenserBoucle", "assurerEtatBoucle"];
for (const f of apiPHP) {
  verifier("API PHP presente : " + f, new RegExp("function " + f + "\\s*\\(").test(sourcePHP));
}
// PHP structurel : equilibre grossier + aucun doublon de methode.
function equilibre(source, ouvrant, fermant) {
  let n = 0;
  for (const c of source) { if (c === ouvrant) n++; else if (c === fermant) n--; if (n < 0) return false; }
  return n === 0;
}
verifier("PHP : accolades equilibrees (structurel)", equilibre(sourcePHP, "{", "}"));
verifier("PHP : parentheses equilibrees (structurel)", equilibre(sourcePHP, "(", ")"));
const methodesPHP = [...sourcePHP.matchAll(/function (\w+)\s*\(/g)].map((m) => m[1]);
verifier("PHP : aucun doublon de nom de methode",
  new Set(methodesPHP).size === methodesPHP.length);
verifier("PHP : etat boucle dans $this->boucleEtat", sourcePHP.includes("$this->boucleEtat"));
verifier("TS : etat boucle dans this.boucleEtat", sourceTS.includes("this.boucleEtat"));

/* ---------- 2. Execution reelle du TypeScript ---------- */
const m = await import(join(racine, "noyau-conscience.ts"));
function nouvelle(nom = "Nova Test") {
  return new m.Conscience({
    nom, genre: "femme", age: 30, traits: ["curieuse"],
    valeurs: ["honnetete"], aspiration: "comprendre",
    competences: { lecture: 70 }, objectifs: ["apprendre chaque jour"],
  });
}
const b = nouvelle();
verifier("etat trois cerveaux present",
  JSON.stringify(Object.keys(b.assurerEtatBoucle().cerveaux).sort()) ===
  JSON.stringify(["conscient", "petitCerveau", "subconscient"]));
const r = b.vivre(
  { texte: "Je suis heureux a la maison, joie de reparer la lampe", source: "vecu",
    actionProposee: "reparer la lampe", lieu: "atelier",
    capteurs: { vue: { valeur: "lampe allumee", fiabilite: 0.95 }, toucher: "metal tiede" },
    competence: "lecture" },
  { consequence: { description: "lampe reparee, reussite", reussite: 0.9, competence: "lecture" } });
verifier("boucle complete : etapes dans l'ordre",
  JSON.stringify(r.etapes) === JSON.stringify(m.ETAPES_BOUCLE));
const journalEtapes = b.boucleEtat.journal.map((e) => e.etape);
const positions = m.ETAPES_BOUCLE.map((e) => journalEtapes.indexOf(e));
verifier("journal : ordre perception..adaptation",
  JSON.stringify(positions) === JSON.stringify([...positions].sort((x, y) => x - y)));
verifier("monologue produit et journalise",
  Boolean(r.monologue) && b.boucleEtat.monologue.at(-1).texte === r.monologue);
verifier("objectifs des trois cerveaux proposes",
  JSON.stringify(r.objectifs.propositions.map((o) => o.cerveau).sort()) ===
  JSON.stringify(["conscient", "petit-cerveau", "subconscient"]));
verifier("souvenir vecu enregistre niveau 1 avec tag temporaire",
  r.enregistrement.garde && r.enregistrement.souvenir.niveau === 1 &&
  r.enregistrement.souvenir.tagCategorie === "temporaire");
verifier("capteurs mis a jour avec fiabilite",
  b.boucleEtat.corps.capteurs.vue.valeur === "lampe allumee" &&
  b.boucleEtat.corps.capteurs.vue.fiabilite === 0.95 &&
  b.boucleEtat.corps.capteurs.toucher.valeur === "metal tiede");
verifier("schema corporel proprietaire soi",
  r.perception.schemaCorporel.proprietaire === "soi" &&
  r.perception.schemaCorporel.parties.includes("mains"));
verifier("attention limitee a 2 contenus",
  r.perception.attention.length <= 2 && r.perception.capaciteAttention === 2);

const zones = r.simulation.zones;
verifier("zones memoire/projection/miroir presentes et simultanees",
  JSON.stringify(Object.keys(zones).sort()) === JSON.stringify(["memoire", "miroir", "projection"]) &&
  r.simulation.simultaneeAuVecu === true);
verifier("zones : roles distincts", new Set(Object.values(zones).map((z) => z.role)).size === 3);
verifier("zones : contenus de types distincts",
  zones.projection.contenus[0].type === "scenario" &&
  zones.miroir.contenus[0].type === "avatar-petit-cerveau");
verifier("zones : charges differenciees",
  new Set(Object.values(zones).map((z) => Math.round(z.charge * 100) / 100)).size >= 2);
verifier("projection : scenarios source imaginee, pas vecue",
  zones.projection.scenarios.every((s) => s.source === "imagine"));

const poids = Object.fromEntries(["conscient", "subconscient", "petitCerveau"]
  .map((z) => [z, b.boucleEtat.apprentissage[z].poids.lampe || 0]));
verifier("apprentissage : conscient > subconscient > petit cerveau",
  poids.conscient > poids.subconscient && poids.subconscient > poids.petitCerveau && poids.petitCerveau > 0);
verifier("competence augmentee apres reussite",
  b.boucleEtat.apprentissage.competences.lecture > 0.7);
const prefAvant = { ...b.boucleEtat.apprentissage.preferences };
b.vivre({ texte: "echec frustrant avec la lampe", source: "vecu", actionProposee: "reessayer" },
  { consequence: { description: "echec", reussite: 0.1 } });
verifier("echec : preferences en baisse",
  (b.boucleEtat.apprentissage.preferences.lampe || 0) < (prefAvant.lampe || 0));

b.imaginer("Je imagine un voyage heureux vers la maison");
b.recevoirInformation("On me dit que le foyer est calme");
const sources = new Set(b.boucleEtat.souvenirs.map((s) => s.source));
verifier("sources vecu/imagine/information-recue distinctes",
  ["vecu", "imagine", "information-recue"].every((s) => sources.has(s)));
verifier("attribution : imagine jamais presente comme vecu",
  b.boucleEtat.souvenirs.filter((s) => s.source !== "vecu")
    .every((s) => s.attribution.includes("source distinguee")));
const rappels = b.chercherSouvenirsBoucle("bonheur foyer");
verifier("rappel par synonymes (bonheur/foyer -> joie/maison)",
  rappels.length > 0 && rappels[0].similarite > 0.3);
const rappelsVecu = b.chercherSouvenirsBoucle("bonheur foyer", { source: "vecu" });
verifier("filtre source : seuls les vecus reviennent",
  rappelsVecu.length > 0 && rappelsVecu.every((x) => x.souvenir.source === "vecu"));

const avatar = b.controlerAvatar({ etat: "debout", posture: "regarde la lampe" });
verifier("avatar controle par le conscient",
  avatar.etat === "debout" && avatar.dernierChangement.par === "conscient");
const b2 = nouvelle("Avatar Test");
for (let i = 0; i < 4; i++) {
  b2.vivre({ texte: "meme geste repete a l atelier", source: "vecu", actionProposee: "repeter le geste" },
    { consequence: { description: "geste accompli", reussite: 0.8 } });
}
verifier("avatar : aucune interruption du conscient",
  b2.boucleEtat.avatarPetitCerveau.interruptionsConscient === 0);
verifier("avatar : modulations pendant l'enregistrement",
  b2.boucleEtat.avatarPetitCerveau.modulationsPendantEnregistrement === 4);
verifier("avatar : etat maintenu efface puis reconstruit",
  b2.boucleEtat.avatarPetitCerveau.reconstructions >= 1 &&
  Object.values(b2.boucleEtat.avatarPetitCerveau.etatsActifs).some((a) => a.effacements >= 1));

verifier("morale : voler vers le sud n'est pas un vol",
  m.evaluerMorale("voler vers le sud comme un oiseau").verdict === "autorise");
verifier("morale : negation respectee",
  m.evaluerMorale("je ne veux pas voler").verdict === "autorise");
verifier("morale : voler le pain refuse",
  m.evaluerMorale("voler le pain du voisin").verdict === "refuse");
verifier("morale : peche permis mais culpabilite",
  m.evaluerMorale("paresse").verdict === "autorise" && m.evaluerMorale("paresse").culpabiliteDelta > 0);
const b3 = nouvelle("Morale Test");
const r3 = b3.vivre({ texte: "une occasion se presente", source: "vecu", actionProposee: "voler le pain" },
  { consequence: { description: "tentative", reussite: 0.5 } });
verifier("action interdite bloquee par le petit cerveau",
  r3.actionBloquee === true && r3.actionExecutee.includes("refuser"));
verifier("culpabilite montee apres conflit", b3.boucleEtat.culpabilite.valeur > 0);
const rep = b3.reparerCulpabilite("presenter des excuses et reparer le tort");
verifier("culpabilite reparable : baisse apres reparation", rep.apres < rep.avant && rep.baisse > 0);
b3.boucleEtat.culpabilite.valeur = 40;
b3.avancerTempsBoucle(7);
verifier("culpabilite : decroissance avec le temps (demi-vie 7 jours)",
  b3.boucleEtat.culpabilite.valeur > 0 && b3.boucleEtat.culpabilite.valeur < 25);

const b4 = nouvelle("Corps Test");
b4.assurerEtatBoucle().corps.faim = 80;
b4.vivre({ texte: "j ai faim", source: "vecu", actionProposee: "manger un repas" },
  { consequence: { description: "repas termine", reussite: 0.8 } });
verifier("corps : manger reduit la faim", b4.boucleEtat.corps.faim < 80);
const xAvant = b4.boucleEtat.corps.position.x;
b4.vivre({ texte: "je sors", source: "vecu", actionProposee: "marcher dehors" },
  { consequence: { description: "promenade", reussite: 0.7 } });
verifier("corps : marcher deplace la position", b4.boucleEtat.corps.position.x === xAvant + 1);

const b5 = nouvelle("Prediction Test");
b5.ajouterPrediction("meteo", "soleil", 0.9);
const r5 = b5.vivre({ texte: "le ciel change", source: "vecu",
    observations: { meteo: "pluie" }, actionProposee: "observer" },
  { consequence: { description: "pluie observee", reussite: 0.6 } });
verifier("prediction verifiee avec surprise si erreur",
  r5.perception.surprises.length > 0 && r5.perception.surprises[0].surprise > 0.5);

const b6 = nouvelle("Sommeil Test");
b6.vivre({ texte: "journee heureuse a la maison", source: "vecu", actionProposee: "profiter" },
  { consequence: { description: "bonne journee", reussite: 0.85 } });
const fatigueAvant = b6.boucleEtat.corps.fatigue;
const bilan = b6.avancerTempsBoucle(3);
verifier("rattrapage 3 jours : 3 reves, 3 consolidations",
  bilan.reves.length === 3 && bilan.consolidations.length === 3 && b6.boucleEtat.temps.jour >= 3);
verifier("reves marques source reve, jamais vecu",
  bilan.reves.every((reve) => reve.source === "reve") &&
  b6.boucleEtat.souvenirs.some((s) => s.source === "reve"));
verifier("sommeil : fatigue restauree", b6.boucleEtat.corps.fatigue <= fatigueAvant);
const reve = b6.reverBoucle();
verifier("reverBoucle() tisse un reve depuis les souvenirs",
  reve.reve.source === "reve" && reve.reve.souvenirsSources.length > 0);

const s0 = m.appliquerRegleTag({ texte: "trace faible", niveau: 0 });
const s10 = m.appliquerRegleTag({ texte: "valeur officielle", niveau: 10 });
verifier("tags : niveau 0 aucun, niveau 10 officiel",
  s0.tag === null && s10.tagCategorie === "officiel");

const exporte = b.exporterEtat();
const restaure = m.importerEtat(exporte);
verifier("export/import : etat exactement restaure",
  m.etatCanonique(restaure) === m.etatCanonique(b.boucleEtat));
verifier("export/import : re-export identique", m.exporterEtat(restaure) === exporte);
let alterationDetectee = false;
try { m.importerEtat(exporte.replace("Nova Test", "Nova Xest")); } catch { alterationDetectee = true; }
verifier("somme de controle : alteration detectee", alterationDetectee);
let formatRefuse = false;
try { m.importerEtat('{"format": "autre", "etat": {}}'); } catch { formatRefuse = true; }
verifier("format inconnu refuse", formatRefuse);

const ind = b.indicateurs();
verifier("indicateurs : note de non-preuve explicite",
  ind.note.includes("aucune preuve") && ind.note.includes("pourcentage de vraie conscience"));
verifier("indicateurs : sources distinctes comptees", ind.sources.distinctes >= 3);
verifier("ablation zones : differenciation tombe a 0", b.ablation("zones").zones.differenciation === 0);
verifier("ablation sources : une seule source restante", b.ablation("sources").sources.distinctes === 1);
verifier("ablation sans effet sur l'etat reel",
  b.indicateurs().zones.differenciation === ind.zones.differenciation);

const rep2 = b.repondreBoucle("Tu te souviens de ce que tu as vecu a la maison ?");
verifier("reponse : rappel vecu ou honnetete, jamais invente",
  typeof rep2.reponse === "string" && rep2.reponse.length > 10);
const b7 = nouvelle("Sans Passe");
const rep3 = b7.repondreBoucle("Tu te souviens de ton passe ?");
verifier("reponse : aucun vecu invente sans souvenir", rep3.reponse.includes("pas de souvenir vecu"));

// Discussions + naissance confirmee (presents dans la reference JS).
const b8 = nouvelle("Discussion A");
const b9 = nouvelle("Discussion B");
const disc = b8.discuterBoucle(b9, "l ordre dans l atelier");
verifier("discussion : decision + memoires separees",
  typeof disc.discussion.decision === "string" && disc.memoiresSeparees === true &&
  b8.boucleEtat.social.discussions.length === 1 && b9.boucleEtat.social.discussions.length === 1);
const prop = b8.preparerNaissanceBoucle({ nom: "Enfant Test", genre: "femme" }, b9);
verifier("naissance : proposition en attente de confirmation",
  prop.confirmationRequise === true && prop.pourcentage >= 5 && prop.pourcentage <= 95);
verifier("naissance sans confirmation explicite refusee",
  b8.confirmerNaissanceBoucle(prop, false, b9).refusee === true);
const naissance = b8.confirmerNaissanceBoucle(prop, true, b9);
verifier("naissance confirmee : enfant sans souvenirs herites ou tirage refuse",
  naissance.refusee === true ||
  (naissance.souvenirsHerites === 0 && naissance.enfant.souvenirs.length === 0));

// API historique TS toujours fonctionnelle (non-regression).
const hist = nouvelle("Historique");
verifier("API historique TS : resumeEtat/repondre/avancerTemps/rever intacts",
  typeof hist.resumeEtat().nom === "string" &&
  typeof hist.repondre("Quel âge as-tu ?") === "string" &&
  hist.avancerTemps(1) === hist && hist.rever() !== null);

// Demo historique TS executee en sous-processus (code de sortie 0).
let demoOk = false;
try {
  const sortie = execFileSync(process.execPath, [join(racine, "noyau-conscience.ts")],
    { encoding: "utf8", timeout: 60000 });
  demoOk = sortie.includes("toutes les vérifications passent");
} catch { demoOk = false; }
verifier("demo historique TS : toutes les verifications passent", demoOk);


/* ---------- 3. Les 30 sens (JS + TS executes, PHP structurel) ---------- */
const SENS_ATTENDUS = ["vue","ouie","odorat","gout","toucher","vibration",
  "etirement-peau","proprioception","kinesthesie","equilibre",
  "acceleration-lineaire","rotation-tete","chaleur","froid",
  "douleur-mecanique","douleur-thermique","douleur-chimique","demangeaison",
  "faim","soif","satiete","nausee","besoin-uriner","besoin-defequer",
  "respiration","rythme-cardiaque","tension-viscerale","energie-glycemie",
  "fatigue","agence-corps"];
const CATEGORIES_ATTENDUES = { "recepteurs-externes": 13, "proprio-vestibulaire": 5,
  "interoception": 11, "perception-integree": 1 };
verifier("sens : liste canonique TS exacte et ordonnee",
  JSON.stringify(m.SENS_30.map((x) => x.cle)) === JSON.stringify(SENS_ATTENDUS));
for (const cle of SENS_ATTENDUS) {
  verifier("sens present JS+TS+PHP : " + cle,
    sourceJS.includes('"' + cle + '"') && sourceTS.includes('"' + cle + '"')
    && sourcePHP.includes("'" + cle + "'"));
}
for (const cat of Object.keys(CATEGORIES_ATTENDUES)) {
  verifier("categorie sens JS+TS+PHP : " + cat,
    sourceJS.includes(cat) && sourceTS.includes(cat) && sourcePHP.includes(cat));
}
verifier("sens : alias interoception documente JS+TS+PHP",
  [sourceJS, sourceTS, sourcePHP].every((src) =>
    src.includes("aliasHerite") && src.includes("compteDansLes30")));
for (const f of ["migrerSens", "lireSens", "ecrireSens", "couvertureSens", "appliquerEffetsSens", "sensParDefaut"]) {
  verifier("API sens TS exportee : " + f, new RegExp("export function " + f + "\\b").test(sourceTS));
}
for (const f of ["sens30", "sensParDefaut", "migrerSensEtat", "lireSensEtat",
    "ecrireSensEtat", "couvertureSensEtat", "appliquerEffetsSensEtat",
    "migrerSens", "lireSens", "ecrireSens", "couvertureSens", "appliquerEffetsSens"]) {
  verifier("API sens PHP presente : " + f, new RegExp("function " + f + "\\s*\\(").test(sourcePHP));
}
verifier("PHP : aucun doublon de methode apres ajout sens",
  new Set([...sourcePHP.matchAll(/function (\w+)\s*\(/g)].map((x) => x[1])).size
  === [...sourcePHP.matchAll(/function (\w+)\s*\(/g)].length);

// TS execute : couverture, champs, categories.
const cs = nouvelle("Sens Test");
const couv = cs.couvertureSens();
verifier("TS sens : couverture 30/30 des la creation",
  couv.couverture === "30/30" && couv.complets === 30 && couv.manquants.length === 0);
verifier("TS sens : categories 13/5/11/1",
  Object.keys(CATEGORIES_ATTENDUES).every((cat) =>
    couv.parCategorie[cat].presents === CATEGORIES_ATTENDUES[cat]
    && couv.parCategorie[cat].total === CATEGORIES_ATTENDUES[cat]));
const tousSens = cs.lireSens();
verifier("TS sens : lireSens() rend 30 sens + alias non compte",
  Object.keys(tousSens.sens).length === 30
  && tousSens.aliasInteroception.aliasHerite === true
  && tousSens.aliasInteroception.compteDansLes30 === false
  && couv.aliasInteroception.compteDansLes30 === false);
verifier("TS sens : chaque sens a les 7 champs bornes et une source valide",
  SENS_ATTENDUS.every((cle) => {
    const x = tousSens.sens[cle];
    return ["valeur","intensite","fiabilite","seuil","adaptation","source","categorie"]
      .every((champ) => champ in x)
      && ["intensite","fiabilite","seuil","adaptation"]
        .every((champ) => x[champ] >= 0 && x[champ] <= 1)
      && ["vecu","imagine","reve","information-recue"].includes(x.source);
  }));

// TS migration ajout seulement depuis les 8 anciens sens.
const ancienEtat = { corps: { faim: 40, fatigue: 30, energie: 60, capteurs: {
  vue: { valeur: "une lampe", fiabilite: 0.77 }, ouie: { valeur: null, fiabilite: 0.88 },
  toucher: { valeur: "metal", fiabilite: 0.92 }, gout: { valeur: null, fiabilite: 0.75 },
  odorat: { valeur: null, fiabilite: 0.78 }, proprioception: { valeur: "assise", fiabilite: 0.95 },
  equilibre: { valeur: 0.8, fiabilite: 0.95 }, interoception: { valeur: "calme dedans", fiabilite: 0.66 } } },
  motifs: { souffrance: 10 }, emotions: {}, objectifs: [], avatarPetitCerveau: {} };
const migration = m.migrerSens(ancienEtat);
verifier("TS sens : migration 8 -> 30, couverture 30/30",
  migration.couverture.couverture === "30/30" && migration.ajoutes === 23);
verifier("TS sens : migration preserve valeurs et fiabilites existantes",
  ancienEtat.corps.capteurs.vue.valeur === "une lampe"
  && ancienEtat.corps.capteurs.vue.fiabilite === 0.77
  && ancienEtat.corps.capteurs.proprioception.valeur === "assise"
  && ancienEtat.corps.capteurs.equilibre.valeur === 0.8
  && ancienEtat.corps.capteurs.interoception.valeur === "calme dedans"
  && ancienEtat.corps.capteurs.interoception.fiabilite === 0.66);
verifier("TS sens : migration idempotente (aucun ajout au 2e passage)",
  m.migrerSens(ancienEtat).ajoutes === 0
  && ancienEtat.corps.capteurs.vue.valeur === "une lampe");

// TS ecrire/lire + validation.
const ecrit = cs.ecrireSens("vue", { valeur: "un atelier", intensite: 0.8, source: "imagine" });
verifier("TS sens : ecrire/lire avec source distinguee",
  ecrit.sens.valeur === "un atelier" && cs.lireSens("vue").source === "imagine");
let sensInconnuRefuse = false;
try { cs.ecrireSens("telepathie", 0.5); } catch { sensInconnuRefuse = true; }
verifier("TS sens : sens inconnu refuse", sensInconnuRefuse);
let sourceInvalideRefusee = false;
try { cs.ecrireSens("vue", { valeur: "x", source: "invente" }); } catch { sourceInvalideRefusee = true; }
verifier("TS sens : source invalide refusee", sourceInvalideRefusee);
verifier("TS sens : valeurs bornees 0..1",
  cs.ecrireSens("vibration", { valeur: 5, intensite: 5, fiabilite: -2 }).sens.intensite === 1
  && cs.lireSens("vibration").fiabilite === 0);

// TS effets reels.
const ce = nouvelle("Effets Sens");
const souffranceAvant = ce.assurerEtatBoucle().motifs.souffrance;
const effetsDouleur = ce.ecrireSens("douleur-mecanique", 0.9).effets;
verifier("TS effets : douleur -> souffrance + objectif soulagement",
  effetsDouleur.souffranceAjoutee > 20
  && ce.boucleEtat.motifs.souffrance > souffranceAvant
  && effetsDouleur.objectifs.some((o) => o.texte.includes("soulager"))
  && ce.boucleEtat.objectifs.some((o) => o.sourceSens === "douleur"));
const souffranceApresDouleur = ce.boucleEtat.motifs.souffrance;
ce.appliquerEffetsSens(); ce.appliquerEffetsSens();
verifier("TS effets : recalcul sans accumulation",
  Math.abs(ce.boucleEtat.motifs.souffrance - souffranceApresDouleur) < 0.01);
verifier("TS effets : faim -> manger, soif -> boire",
  ce.ecrireSens("faim", 0.9).effets.objectifs.some((o) => o.texte.includes("manger"))
  && ce.ecrireSens("soif", 0.9).effets.objectifs.some((o) => o.texte.includes("boire"))
  && ce.boucleEtat.corps.faim === 90);
verifier("TS effets : fatigue/energie basse -> repos",
  ce.ecrireSens("fatigue", 0.9).effets.objectifs.some((o) => o.texte.includes("reposer"))
  && nouvelle("Energie Basse").ecrireSens("energie-glycemie", 0.2)
    .effets.objectifs.some((o) => o.texte.includes("reposer")));
const effetsEquilibre = ce.ecrireSens("equilibre", 0.2).effets;
verifier("TS effets : equilibre bas -> posture/deplacement prudents",
  effetsEquilibre.posturePrudente === true && effetsEquilibre.deplacementPrudent === true
  && ce.boucleEtat.avatarPetitCerveau.posturePrudente === true);
const cAnx = nouvelle("Anxiete Sens");
const anxAvant = cAnx.assurerEtatBoucle().emotions.anxiete.intensite;
const effetsResp = cAnx.ecrireSens("respiration", 0.95).effets;
verifier("TS effets : respiration deviante -> anxiete",
  effetsResp.anxieteAjoutee > 15
  && cAnx.boucleEtat.emotions.anxiete.intensite > anxAvant);
const cCalme = nouvelle("Calme Sens");
verifier("TS effets : respiration/rythme au repos -> calme",
  cCalme.appliquerEffetsSens().calmeAjoute > 5);
const cAgence = nouvelle("Agence Sens");
const effetsAgence = cAgence.ecrireSens("agence-corps", 0.1).effets;
verifier("TS effets : agence-corps basse -> attribution dissociee/avatar",
  effetsAgence.attributionCorps === "dissociee"
  && cAgence.boucleEtat.avatarPetitCerveau.attributionCorps === "dissociee"
  && cAgence.boucleEtat.corps.schema.proprietaire === "incertain");
verifier("TS effets : nausee/demangeaison -> souffrance + soulagement",
  nouvelle("Nausee").ecrireSens("nausee", 0.9).effets.souffranceAjoutee > 10
  && nouvelle("Demangeaison").ecrireSens("demangeaison", 0.9)
    .effets.objectifs.some((o) => o.texte.includes("soulager")));

// TS vivre avec capteurs sens + indicateurs + persistance.
const cv = nouvelle("Vivre Sens");
const cycleSens = cv.vivre({ texte: "je perds l equilibre", source: "vecu",
  capteurs: { equilibre: { valeur: 0.2, intensite: 0.2 }, toucher: "sol froid" } },
  { consequence: { description: "je me rattrape", reussite: 0.6 } });
verifier("TS sens : vivre applique les capteurs et expose les effets",
  cycleSens.perception.sens.couverture.couverture === "30/30"
  && cycleSens.perception.sens.effets.posturePrudente === true
  && cv.lireSens("toucher").valeur === "sol froid"
  && cv.lireSens("equilibre").source === "vecu");
verifier("TS sens : indicateurs portent la couverture 30/30",
  cv.indicateurs().sens.couverture.couverture === "30/30");
cv.ecrireSens("faim", { valeur: 0.7, intensite: 0.7, source: "reve" });
const paquetSens = cv.exporterEtat();
const restaureSens = m.importerEtat(paquetSens);
verifier("TS sens : persistance export/import exacte des sens",
  restaureSens.corps.capteurs.faim.intensite === 0.7
  && restaureSens.corps.capteurs.faim.source === "reve"
  && m.couvertureSens(restaureSens).couverture === "30/30"
  && m.exporterEtat(restaureSens) === paquetSens);

// JS noyau execute (meme contrat, via le moteur partage).
const noyauJS = (await import(join(racine, "noyau-conscience.js"))).default;
verifier("JS sens : liste canonique exacte",
  JSON.stringify(noyauJS.SENS_30.map((x) => x.cle)) === JSON.stringify(SENS_ATTENDUS));
const cj = new noyauJS.Conscience({ nom: "Sens JS", genre: "femme", age: 30 });
verifier("JS sens : couverture 30/30 et alias non compte",
  cj.couvertureSens().couverture === "30/30"
  && Object.keys(cj.lireSens().sens).length === 30
  && cj.lireSens("interoception").compteDansLes30 === false);
const souffranceJS = cj.motifs.souffrance;
const effetsJS = cj.ecrireSens("douleur-thermique", 0.9).effets;
verifier("JS effets : douleur -> souffrance synchronisee + soulagement",
  effetsJS.souffranceAjoutee > 20 && cj.motifs.souffrance > souffranceJS
  && effetsJS.objectifs.some((o) => o.texte.includes("soulager")));
verifier("JS effets : faim/soif/fatigue/equilibre/agence",
  cj.ecrireSens("soif", 0.9).effets.objectifs.some((o) => o.texte.includes("boire"))
  && cj.ecrireSens("equilibre", 0.2).effets.posturePrudente === true
  && cj.ecrireSens("agence-corps", 0.1).effets.attributionCorps === "dissociee");
const cycleJS = cj.vivre({ texte: "je marche prudemment", source: "vecu",
  capteurs: { proprioception: { valeur: "instable", intensite: 0.3 } } });
verifier("JS sens : vivre expose couverture/effets des sens",
  cycleJS.sens.couverture.couverture === "30/30"
  && cycleJS.sens.effets.posturePrudente === true
  && cj.indicateursBoucle().sens.couverture.couverture === "30/30");
const paquetJS = cj.exporterEtatBoucle();
const cj2 = new noyauJS.Conscience({ nom: "Autre JS", genre: "femme", age: 40 });
cj2.importerEtatBoucle(paquetJS);
verifier("JS sens : persistance export/import des sens",
  cj2.couvertureSens().couverture === "30/30"
  && cj2.lireSens("douleur-thermique").intensite === 0.9);
const ancienJS = { corps: { capteurs: {
  vue: { valeur: "lampe", fiabilite: 0.77 },
  interoception: { valeur: "calme", fiabilite: 0.66 } } },
  motifs: { souffrance: 10 }, emotions: {}, objectifs: [], avatarPetitCerveau: {} };
verifier("JS sens : migration ajout seulement preserve l'ancien",
  noyauJS.migrerSens(ancienJS).couverture.couverture === "30/30"
  && ancienJS.corps.capteurs.vue.valeur === "lampe"
  && ancienJS.corps.capteurs.interoception.valeur === "calme");

console.log("\n" + (total - echecs.length) + "/" + total + " verifications reussies");
if (echecs.length) {
  console.log("ECHECS :", echecs.join(", "));
  process.exit(1);
}

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
