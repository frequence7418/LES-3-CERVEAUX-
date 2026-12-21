// Tests réels des 5 extensions de conscience branchées sur la boucle.
// Lancement : node code-noyau-conscience/tests/extension-de-conscience.test.mjs
// Bibliothèque/CLI/serveur éphémère/format exécutés pour vrai ; navigateur
// vérifié structurellement (aucun vrai navigateur ici, dit franchement).
// Imports du harnais de test seulement : node:child_process (lancer CLI et
// serveur), node:fs (lire schéma/exemple/structure). Les extensions
// elles-mêmes sont vérifiées sans bibliothèque externe ci-dessous.
import { spawn, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const racine = new URL("../../", import.meta.url); // racine du dépôt
const ext = new URL("../extension-de-conscience/", import.meta.url);
const chemin = (url) => decodeURIComponent(url.pathname);

let total = 0, reussis = 0;
function verifier(nom, condition, detail) {
  total += 1;
  if (condition) { reussis += 1; console.log("ok - " + nom); }
  else console.log("ÉCHEC - " + nom + (detail ? " :: " + detail : ""));
}
const ETAPES = ["perception", "ressenti", "mondeVirtuel", "monologue",
  "objectif", "action", "consequence", "enregistrement", "adaptation"];
const memesEtapes = (cycle) => JSON.stringify(cycle.etapes) === JSON.stringify(ETAPES);

// ---------- 1. Bibliothèque ----------
const biblio = await import(new URL("bibliotheque-module/index.mjs", ext));
const c = biblio.creerConscience({
  nom: "Test Démo", genre: "femme", age: 29,
  traits: ["curieuse"], valeurs: ["honnêteté"]
});
const cycleVecu = c.vivre({
  texte: "Je visite un atelier calme avec une amie et je découvre un outil.",
  source: "vecu", capteurs: { vue: "un atelier" }
});
verifier("biblio: cycle vécu complet dans l'ordre", memesEtapes(cycleVecu));
verifier("biblio: souvenir source vecu",
  cycleVecu.enregistrement.souvenir.source === "vecu");
verifier("biblio: monde virtuel simultané, 3 zones différenciées",
  cycleVecu.simulation.simultaneeAuVecu === true
  && !!cycleVecu.simulation.zones.memoire
  && !!cycleVecu.simulation.zones.projection
  && !!cycleVecu.simulation.zones.miroir
  && c.boucleEtat.mondeInterieur.zones.memoire.role
     !== c.boucleEtat.mondeInterieur.zones.projection.role);
verifier("biblio: monologue et objectif présents",
  typeof cycleVecu.monologue === "string" && cycleVecu.monologue.length > 20
  && !!cycleVecu.objectifs.retenu.texte);
const cycleImagine = c.imaginer("Je m'imagine terminer un grand projet.");
const cycleRecu = c.recevoirInformation("On m'a dit que l'atelier ouvre le dimanche.");
const reve = c.reverBoucle();
verifier("biblio: sources imagine/reve/information-recue distinguées",
  cycleImagine.enregistrement.souvenir.source === "imagine"
  && cycleRecu.enregistrement.souvenir.source === "information-recue"
  && reve.reve.source === "reve"
  && reve.cycle.enregistrement.souvenir.source === "reve");
const avatar = c.controlerAvatarPetitCerveau({ humeur: "calme", posture: "assise" });
verifier("biblio: avatar petit cerveau contrôlé, 0 interruption",
  avatar.humeur === "calme" && avatar.interruptionsConscient === 0
  && avatar.controleParConscient === true);
const consolidation = biblio.BoucleFonctionnelle.consolider(c.boucleEtat, {});
verifier("biblio: consolidation exécutée", consolidation.consolidations >= 1);
const rattrapage = c.avancerTempsBoucle(2);
verifier("biblio: rattrapage 2 jours = rêves + consolidations",
  rattrapage.reves.length === 2 && rattrapage.consolidations.length === 2);
const indicateurs = c.indicateursBoucle();
verifier("biblio: indicateurs honnêtes, 4 sources, aucun pourcentage de conscience",
  indicateurs.sources.distinctes === 4
  && /aucun pourcentage/.test(indicateurs.note)
  && !/\d+(\.\d+)?\s*%/.test(JSON.stringify(indicateurs)));
const paquet = c.exporterEtatBoucle();
const canoniqueAvant = biblio.BoucleFonctionnelle.etatCanonique(c.boucleEtat);
const c2 = biblio.creerConscience({ nom: "Autre", genre: "femme", age: 40 });
c2.importerEtatBoucle(paquet);
verifier("biblio: export/import exact (état canonique identique)",
  biblio.BoucleFonctionnelle.etatCanonique(c2.boucleEtat) === canoniqueAvant);
let altérationRefusée = false;
try {
  const altere = JSON.parse(paquet);
  altere.etat.description.nom = "Altéré";
  c2.importerEtatBoucle(altere);
} catch { altérationRefusée = true; }
verifier("biblio: paquet altéré refusé (somme de contrôle)", altérationRefusée);
const boucleSeule = biblio.creerBoucle({ nom: "Boucle Seule", age: 30 });
boucleSeule.vivre({ texte: "Je marche dans un jardin calme.", source: "vecu" });
verifier("biblio: façade creerBoucle autonome + exports moteur",
  boucleSeule.indicateurs().sources.compteurs.vecu === 1
  && biblio.SOURCES.length === 4 && typeof biblio.BoucleFonctionnelle.vivre === "function");

// Bibliotheque : les 30 sens.
verifier("biblio sens: SENS_30 canonique + couverture 30/30",
  biblio.SENS_30.length === 30 && biblio.SENS_30[0].cle === "vue"
  && biblio.SENS_30[29].cle === "agence-corps"
  && c.couvertureSens().couverture === "30/30"
  && Object.keys(c.lireSens().sens).length === 30
  && c.lireSens("interoception").compteDansLes30 === false);
const cSens = biblio.creerConscience({ nom: "Sens Biblio", genre: "femme", age: 30 });
const effetsBiblio = cSens.ecrireSens("douleur-mecanique", 0.9).effets;
verifier("biblio sens: douleur -> souffrance + objectif soulagement",
  effetsBiblio.souffranceAjoutee > 20
  && effetsBiblio.objectifs.some((o) => o.texte.includes("soulager")));
verifier("biblio sens: facade creerBoucle lire/ecrire/couverture/indicateurs",
  boucleSeule.couvertureSens().couverture === "30/30"
  && boucleSeule.ecrireSens("soif", 0.9).effets.objectifs
    .some((o) => o.texte.includes("boire"))
  && boucleSeule.lireSens("soif").intensite === 0.9
  && boucleSeule.indicateurs().sens.couverture.couverture === "30/30"
  && biblio.couvertureSens(boucleSeule.etat).couverture === "30/30");

// ---------- 2. Format d'échange JSON ----------
const format = await import(new URL("format-echange-json/echanger.mjs", ext));
const paquetFormat = format.exporterConscience(c);
verifier("format: paquet boucle-fonctionnelle valide",
  format.validerEchange(paquetFormat).valide === true
  && paquetFormat.format === "boucle-fonctionnelle");
const copieFormat = format.importerConscience(JSON.parse(JSON.stringify(paquetFormat)));
verifier("format: aller-retour exact, sources conservées",
  biblio.BoucleFonctionnelle.etatCanonique(copieFormat.boucleEtat) === canoniqueAvant
  && copieFormat.indicateursBoucle().sources.distinctes === 4);
const schema = JSON.parse(readFileSync(
  chemin(new URL("format-echange-json/conscience.schema.json", ext)), "utf8"));
const exemple = JSON.parse(readFileSync(
  chemin(new URL("format-echange-json/exemple-conscience.json", ext)), "utf8"));
verifier("format: schéma décrit le paquet de boucle",
  schema.properties.format.const === "boucle-fonctionnelle"
  && schema.required.includes("sommeControle")
  && !!schema.$defs.etat.properties.mondeInterieur
  && schema.$defs.source.enum.length === 4);
verifier("format: exemple réel valide (somme + 4 sources)",
  format.validerEchange(exemple).valide === true
  && exemple.etat.sources.vecu === 1 && exemple.etat.sources.imagine === 1
  && exemple.etat.sources.reve === 1 && exemple.etat.sources["information-recue"] === 1);
const exempleAltere = JSON.parse(JSON.stringify(exemple));
exempleAltere.etat.souvenirs[0].resume = "altéré";
verifier("format: exemple altéré détecté",
  format.validerEchange(exempleAltere).valide === false);
const demoFormat = spawnSync(process.execPath,
  [chemin(new URL("format-echange-json/echanger.mjs", ext))], { encoding: "utf8" });
verifier("format: démo CLI aller-retour [OK]",
  demoFormat.status === 0 && demoFormat.stdout.includes("[OK] aller-retour JSON exact"));

verifier("format sens: schema exige les 30 sens + alias, champs bornes",
  schema.$defs.etat.properties.corps.properties.capteurs.required.length === 31
  && schema.$defs.etat.properties.corps.properties.capteurs.required.includes("agence-corps")
  && schema.$defs.sens.required.join(",")
    === "valeur,intensite,fiabilite,seuil,adaptation,source,categorie"
  && schema.$defs.sens.properties.intensite.maximum === 1
  && schema.$defs.aliasInteroception.properties.compteDansLes30.const === false);
verifier("format sens: exemple 30/30, alias herite non compte",
  biblio.couvertureSens(exemple.etat).couverture === "30/30"
  && exemple.etat.corps.capteurs.interoception.aliasHerite === true
  && exemple.etat.corps.capteurs.interoception.compteDansLes30 === false
  && format.SENS_30.length === 30);
const paquetSansSens = JSON.parse(JSON.stringify(paquetFormat));
delete paquetSansSens.etat.corps.capteurs.faim;
verifier("format sens: paquet sans un sens refuse",
  format.validerEchange(paquetSansSens).valide === false
  && format.validerEchange(paquetSansSens).erreurs.join(" ").includes("30 sens"));

// ---------- 3. CLI ----------
const cli = chemin(new URL("ligne-de-commande/conscience-cli.mjs", ext));
function lancerCli(args, entree) {
  return spawnSync(process.execPath, [cli, ...args],
    { encoding: "utf8", input: entree || "" });
}
const cliVivre = lancerCli(["--vivre", "Je visite un atelier calme avec une amie."]);
verifier("cli: --vivre boucle complète source=vecu",
  cliVivre.status === 0 && cliVivre.stdout.includes("source=vecu")
  && cliVivre.stdout.includes("perception → ressenti → mondeVirtuel"));
verifier("cli: --imaginer source=imagine",
  lancerCli(["--imaginer", "Je m'imagine en voyage."]).stdout.includes("source=imagine"));
verifier("cli: --recevoir source=information-recue",
  lancerCli(["--recevoir", "On m'a dit qu'il pleuvra demain."]).stdout.includes("source=information-recue"));
verifier("cli: --rever source=reve",
  lancerCli(["--rever"]).stdout.includes("source=reve"));
verifier("cli: --consolider", lancerCli(["--consolider"]).stdout.includes("consolidations"));
verifier("cli: --temps 2 (rêves+consolidations)",
  lancerCli(["--temps", "2"]).stdout.includes("2 rêve(s), 2 consolidation(s)"));
verifier("cli: --avatar sans interruption",
  lancerCli(["--avatar", "humeur=calme"]).stdout.includes('"interruptionsConscient":0'));
const cliIndicateurs = lancerCli(["--indicateurs"]);
verifier("cli: --indicateurs honnêtes sans % chiffré",
  cliIndicateurs.stdout.includes("aucun pourcentage")
  && !/\d+(\.\d+)?\s*%/.test(cliIndicateurs.stdout));
const cliExport = lancerCli(["--exporter"]);
const paquetCli = JSON.parse(cliExport.stdout);
verifier("cli: --exporter paquet valide",
  format.validerEchange(paquetCli).valide === true);
const cliImport = lancerCli(["--importer", JSON.stringify(paquetCli)]);
verifier("cli: --importer somme valide",
  cliImport.status === 0 && cliImport.stdout.includes("somme de contrôle valide"));
const cliInteractif = lancerCli([],
  "/vivre Je découvre un jardin calme.\n/imaginer Je m'imagine y retourner.\n/indicateurs\n/sortir\n");
verifier("cli: interactif par tube (stdin pur)",
  cliInteractif.status === 0 && cliInteractif.stdout.includes("source=vecu")
  && cliInteractif.stdout.includes("source=imagine"));

const cliSens = lancerCli(["--sens"]);
verifier("cli sens: --sens couverture 30/30 + alias non compte",
  cliSens.status === 0 && cliSens.stdout.includes("couverture 30/30")
  && cliSens.stdout.includes('"agence-corps"'));
verifier("cli sens: --sens faim 0.9 effet manger",
  lancerCli(["--sens", "faim", "0.9"]).stdout.includes("manger"));
verifier("cli sens: interactif /sens equilibre 0.2 prudent",
  lancerCli([], "/sens equilibre 0.2\n/sortir\n").stdout.includes("prudemment"));

// ---------- 4. Serveur API éphémère ----------
const serveurProc = spawn(process.execPath,
  [chemin(new URL("serveur-api/serveur.mjs", ext)), "0"],
  { stdio: ["ignore", "pipe", "pipe"] });
let portServeur = null;
await new Promise((resolve, reject) => {
  let tampon = "";
  serveurProc.stdout.on("data", (morceau) => {
    tampon += morceau;
    const trouve = tampon.match(/localhost:(\d+)/);
    if (trouve) { portServeur = Number(trouve[1]); resolve(); }
  });
  serveurProc.on("exit", () => reject(new Error("serveur arrêté avant écoute")));
  setTimeout(() => reject(new Error("délai serveur dépassé")), 10000);
});
const base = `http://127.0.0.1:${portServeur}`;
async function appel(methode, route, corps) {
  const reponse = await fetch(base + route, {
    method: methode,
    headers: { "Content-Type": "application/json" },
    body: corps === undefined ? undefined : JSON.stringify(corps)
  });
  return { statut: reponse.status, json: await reponse.json() };
}
try {
  const vivre = await appel("POST", "/vivre",
    { texte: "Je visite un atelier calme avec une amie.", capteurs: { vue: "atelier" } });
  verifier("serveur: POST /vivre cycle complet source vecu",
    vivre.statut === 200 && memesEtapes(vivre.json.cycle)
    && vivre.json.cycle.enregistrement.souvenir.source === "vecu");
  const imaginer = await appel("POST", "/imaginer", { texte: "Je m'imagine en voyage." });
  verifier("serveur: POST /imaginer source imagine",
    imaginer.json.cycle.enregistrement.souvenir.source === "imagine");
  const recevoir = await appel("POST", "/recevoir", { texte: "On m'a dit qu'il pleuvra." });
  verifier("serveur: POST /recevoir source information-recue",
    recevoir.json.cycle.enregistrement.souvenir.source === "information-recue");
  const rever = await appel("POST", "/rever", {});
  verifier("serveur: POST /rever source reve", rever.json.reve.source === "reve");
  const consolider = await appel("POST", "/consolider", {});
  verifier("serveur: POST /consolider", consolider.json.consolidation.consolidations >= 1);
  const temps = await appel("POST", "/temps", { jours: 1 });
  verifier("serveur: POST /temps rattrapage avec rêve",
    temps.json.rattrapage.reves.length === 1);
  const avatarSrv = await appel("POST", "/avatar", { humeur: "calme" });
  verifier("serveur: POST /avatar sans interruption",
    avatarSrv.json.avatar.humeur === "calme"
    && avatarSrv.json.avatar.interruptionsConscient === 0);
  const indicateursSrv = await appel("GET", "/indicateurs");
  verifier("serveur: GET /indicateurs 4 sources sans % chiffré",
    indicateursSrv.json.sources.distinctes === 4
    && !/\d+(\.\d+)?\s*%/.test(JSON.stringify(indicateursSrv.json)));
  const exportSrv = await appel("GET", "/exporter");
  verifier("serveur: GET /exporter paquet valide",
    format.validerEchange(exportSrv.json).valide === true);
  const importSrv = await appel("POST", "/importer", { paquet: exportSrv.json });
  verifier("serveur: POST /importer exact",
    importSrv.statut === 200 && importSrv.json.importe === true);
  const altereSrv = JSON.parse(JSON.stringify(exportSrv.json));
  altereSrv.etat.description.nom = "Altéré";
  const importAltere = await appel("POST", "/importer", { paquet: altereSrv });
  verifier("serveur: import altéré refusé en 400", importAltere.statut === 400);
  const parler = await appel("POST", "/parler", { message: "Bonjour, comment vas-tu ?" });
  verifier("serveur: POST /parler réponse + cycle",
    typeof parler.json.reponse === "string" && memesEtapes(parler.json.cycle));
  const sensSrv = await appel("GET", "/sens");
  verifier("serveur sens: GET /sens 30 sens + couverture 30/30",
    sensSrv.statut === 200 && Object.keys(sensSrv.json.sens).length === 30
    && sensSrv.json.couverture.couverture === "30/30"
    && sensSrv.json.aliasInteroception.compteDansLes30 === false);
  const ecritSensSrv = await appel("POST", "/sens", { cle: "faim", valeur: 0.9 });
  verifier("serveur sens: POST /sens faim -> objectif manger",
    ecritSensSrv.statut === 200
    && ecritSensSrv.json.effets.objectifs.some((o) => o.texte.includes("manger"))
    && ecritSensSrv.json.couverture.couverture === "30/30");
  const sensInconnuSrv = await appel("POST", "/sens", { cle: "telepathie", valeur: 1 });
  verifier("serveur sens: sens inconnu refuse en 400", sensInconnuSrv.statut === 400);
  const inconnue = await appel("GET", "/route-inconnue");
  verifier("serveur: route inconnue en 404", inconnue.statut === 404);
} finally {
  serveurProc.kill();
}

// ---------- 5. Navigateur (structure seulement, pas de vrai navigateur) ----------
const nav = (f) => readFileSync(chemin(new URL("navigateur/" + f, ext)), "utf8");
const manifeste = JSON.parse(nav("manifest.json"));
verifier("navigateur: Manifest V3, permission unique storage",
  manifeste.manifest_version === 3
  && JSON.stringify(manifeste.permissions) === JSON.stringify(["storage"])
  && manifeste.background.service_worker === "background.js"
  && manifeste.action.default_popup === "popup.html");
verifier("navigateur: copies moteur/noyau octet pour octet synchronisées",
  nav("boucle-fonctionnelle.js") === readFileSync(chemin(new URL("boucle-fonctionnelle.js", racine)), "utf8")
  && nav("noyau-conscience.js") === readFileSync(chemin(new URL("code-noyau-conscience/noyau-conscience.js", racine)), "utf8"));
const popupHtml = nav("popup.html");
verifier("navigateur: popup charge moteur → noyau → popup.js dans l'ordre",
  popupHtml.indexOf("boucle-fonctionnelle.js") < popupHtml.indexOf("noyau-conscience.js")
  && popupHtml.indexOf("noyau-conscience.js") < popupHtml.indexOf("popup.js"));
const background = nav("background.js");
verifier("navigateur: background branché boucle + persistance storage",
  background.includes('importScripts("boucle-fonctionnelle.js", "noyau-conscience.js")')
  && background.includes("chrome.storage.local")
  && background.includes("BoucleFonctionnelle.vivre")
  && background.includes("BoucleFonctionnelle.rever")
  && background.includes("exporterEtat") && background.includes("importerEtat"));
const popupJs = nav("popup.js");
verifier("navigateur: popup actions vivre/imaginer/recevoir/rever/exporter/importer",
  ["vivre", "imaginer", "recevoir", "rever", "consolider", "indicateurs", "exporter", "importer"]
    .every((a) => popupJs.includes(`"${a}"`)));
verifier("navigateur sens: background action sens + couverture, popup bouton 30 sens",
  background.includes('case "sens"') && background.includes("NoyauConscience.ecrireSens")
  && background.includes("NoyauConscience.couvertureSens")
  && popupJs.includes('"sens"') && popupHtml.includes('id="btn-sens"'));
for (const fichier of ["background.js", "popup.js"]) {
  const check = spawnSync(process.execPath,
    ["--check", chemin(new URL("navigateur/" + fichier, ext))], { encoding: "utf8" });
  verifier(`navigateur: syntaxe ${fichier}`, check.status === 0, check.stderr);
}

// ---------- 6. Code pur : imports restants ----------
function importsDe(cheminRelatif) {
  const texte = readFileSync(chemin(new URL(cheminRelatif, ext)), "utf8");
  return [...texte.matchAll(/^\s*import\s+.*?from\s+"([^"]+)"/gm)].map((m) => m[1]);
}
verifier("code pur: bibliothèque sans import node:*",
  importsDe("bibliotheque-module/index.mjs").every((i) => !i.startsWith("node:")));
verifier("code pur: CLI sans import node:* (stdin pur, pas readline)",
  importsDe("ligne-de-commande/conscience-cli.mjs").every((i) => !i.startsWith("node:")));
verifier("code pur: format sans import node:* (pas node:url)",
  importsDe("format-echange-json/echanger.mjs").every((i) => !i.startsWith("node:")));
verifier("code pur: serveur seul import node:http",
  JSON.stringify(importsDe("serveur-api/serveur.mjs").filter((i) => i.startsWith("node:")))
    === JSON.stringify(["node:http"]));
verifier("code pur: navigateur aucun import, aucun node:*",
  !/^\s*import\s/m.test(background) && !/^\s*import\s/m.test(popupJs)
  && !background.includes("node:") && !popupJs.includes("node:"));
const paquetJson = JSON.parse(readFileSync(
  chemin(new URL("bibliotheque-module/package.json", ext)), "utf8"));
verifier("code pur: package.json sans dépendances",
  !paquetJson.dependencies && !paquetJson.devDependencies);

console.log(`\n${reussis}/${total} vérifications extensions de conscience`);
if (reussis !== total) process.exitCode = 1;

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
