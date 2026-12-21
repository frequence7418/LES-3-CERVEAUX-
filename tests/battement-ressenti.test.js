"use strict";
/* Ressenti corporel du battement 2026-12-21 : aucun element invente. */
const assert = require("assert");
const fs = require("fs");
const B = require("../boucle-fonctionnelle.js");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const visiteur = { interlocuteur: { nom: "Visiteur", type: "rencontre" } };
const mkJ = () => B.creerEtat({ nom: "Jullia", age: 27, genre: "femme", traits: ["attention au lien"], entourage: ["Jean-François"] });
const mkF = () => B.creerEtat({ nom: "Jean-François", age: 31, genre: "homme", traits: ["bricolage et science"], entourage: ["Jullia"] });

// Ancrage de naissance : entrainement, pas vecu invente ; zones a zero
const j0 = mkJ();
ok(j0.ancrageNaissance.battementCardiaque.ressenti.vecu === false, "ancrage ressenti, pas vecu invente");
ok(B.percevoirRessenti(j0).intensiteGlobale === 0, "ressenti initial en arriere-plan");
ok(Object.keys(B.RESSENTI_ZONES).join(",") === "cageThoracique,epaules,bras,cou", "zones cage puis membres proches");

// Repos attentif prolonge : cage d'abord, puis membres, graduel
const j = mkJ();
const r60 = B.avancerBattement(j, 60, { activite: "repos" });
ok(r60.ressenti.zones.cageThoracique > r60.ressenti.zones.epaules &&
   r60.ressenti.zones.epaules > r60.ressenti.zones.bras &&
   r60.ressenti.zones.bras >= r60.ressenti.zones.cou, "cage thoracique d'abord, membres ensuite");
ok(r60.ressenti.intensiteGlobale < 0.15, "pas un interrupteur a 60 s: " + r60.ressenti.intensiteGlobale);
const r360 = B.avancerBattement(j, 300, { activite: "repos" });
const r960 = B.avancerBattement(j, 600, { activite: "repos" });
ok(r360.ressenti.intensiteGlobale > r60.ressenti.intensiteGlobale &&
   r960.ressenti.intensiteGlobale > r360.ressenti.intensiteGlobale, "montee graduelle au repos prolonge");
ok(r960.ressenti.zones.cageThoracique > 0.35 && r960.ressenti.zones.epaules > 0.15 &&
   r960.ressenti.zones.bras > 0.08, "vibration cage + epaules + bras mesuree: " + JSON.stringify(r960.ressenti.zones));
ok(r960.ressenti.tempsReposSecondes === 960, "temps de repos attentif compte");
ok(/cage thoracique/.test(r960.ressenti.phrase) && /epaules/.test(r960.ressenti.phrase), "phrase justifiee par l'etat mesure");

// Activite / conversation : recul graduel, pas disparition d'un coup
const avantDisc = r960.ressenti.intensiteGlobale;
const disc = B.avancerBattement(j, 120, { activite: "discussion", conversation: true });
ok(disc.ressenti.intensiteGlobale < avantDisc && disc.ressenti.intensiteGlobale > avantDisc * 0.3,
   "conversation: recul graduel " + avantDisc + " -> " + disc.ressenti.intensiteGlobale);
const bric = B.avancerBattement(j, 300, { activite: "bricolage", activiteDominante: true });
ok(bric.ressenti.intensiteGlobale < disc.ressenti.intensiteGlobale, "activite dominante: recul continue");

// Sommeil : perception basse
const som = B.avancerBattement(j, 1800, { activite: "sommeil" });
ok(som.ressenti.intensiteGlobale < 0.05 && som.ressenti.etat === "arriere-plan", "sommeil: perception basse " + som.ressenti.intensiteGlobale);

// Stress/peur > calme a bpm comparable, puis envahissant + petit cerveau
const jp = mkJ(); jp.emotions.peur.intensite = 85; jp.corps.battementCardiaque.bpm = 90;
const jc = mkJ(); jc.emotions.calme.intensite = 85; jc.corps.battementCardiaque.bpm = 90;
ok(B.cibleRessenti(jp, {}, "repos").zones.cageThoracique >
   B.cibleRessenti(jc, {}, "repos").zones.cageThoracique + 0.2, "peur/adrenaline > calme a bpm egal");
const peur = B.avancerBattement(jp, 600, { activite: "repos" });
ok(peur.bpm > jp.corps.battementCardiaque.bpmRepos + 15, "peur: coeur plus vite " + peur.bpm);
ok(peur.ressenti.etat === "envahissant" && peur.ressenti.zones.cou > 0.2,
   "peur prolongee: vibration jusque dans le cou " + JSON.stringify(peur.ressenti.zones));
ok(peur.conseilPetitCerveau.conseil === "ne fais pas" && peur.conseilPetitCerveau.supprime === false &&
   /recentrer|respirer/.test(peur.conseilPetitCerveau.raison), "petit cerveau recentre/respire, jamais suppression");
const prep = B.preparerExperience(jp, { texte: "Je reste assise sans rien faire", actionProposee: "rester assise" }, { secondesBattement: 1 });
ok(/recentrer|ralentir/.test(prep.objectifs.retenu.texte), "objectif petit cerveau si envahissant");
ok(/cage thoracique/.test(prep.monologue), "monologue: sensation presente quand mesuree");

// Difference Jullia / Jean-Francois, meme repos
const jj = mkJ(), jf = mkF();
B.avancerBattement(jj, 960, { activite: "repos" });
B.avancerBattement(jf, 960, { activite: "repos" });
ok(B.percevoirRessenti(jj).sensibilite !== B.percevoirRessenti(jf).sensibilite, "sensibilite propre a chacun");
ok(B.percevoirRessenti(jj).intensiteGlobale > B.percevoirRessenti(jf).intensiteGlobale,
   "ressenti different Jullia/Jean-Francois");

// Souvenir associe, sphere privee, provenance
const cycle = B.vivre(mkJ(), { texte: "Je reste assise sans rien faire, au repos", actionProposee: "rester assise" }, { secondesBattement: 900 });
ok(cycle.enregistrement.souvenir.battementCardiaque.ressenti.zones.cageThoracique > 0.2,
   "souvenir: ressenti associe par le subconscient");
ok(cycle.enregistrement.souvenir.battementCardiaque.sphereVie === "privee", "souvenir ressenti: sphere privee");

// Trois vies : public sans fuite ni chiffre ni zone detaillee, familial direct
const jp2 = mkJ(); B.avancerBattement(jp2, 900, { activite: "repos" });
const rPub = B.repondre(jp2, "Que ressens-tu au repos, dans ton corps ?", visiteur).reponse;
ok(!/cage thoracique|epaules|bras|cou|\d+\s*battements|cuisine|garage/.test(rPub) && /Jullia/.test(rPub),
   "public: reserve, aucune fuite du vecu prive");
const jf2 = mkJ(); B.avancerBattement(jf2, 900, { activite: "repos" });
const rFamJ = B.repondre(jf2, "Que ressens-tu au repos, dans ta cage thoracique ?",
  { interlocuteur: { nom: "Jean-François", type: "conjoint" } }).reponse;
const jf3 = mkF(); B.avancerBattement(jf3, 900, { activite: "repos" });
const rFamF = B.repondre(jf3, "Que ressens-tu au repos, dans ta cage thoracique ?",
  { interlocuteur: { nom: "Jullia", type: "conjoint" } }).reponse;
ok(/cage thoracique/.test(rFamJ) && /epaules/.test(rFamJ), "familial Jullia: vibration decrite si mesuree");
ok(rFamJ !== rFamF && /rythme de travail/.test(rFamF), "familial: reponse personnelle differente");
// Sans repos prolonge, pas de vibration inventee
const rCourt = B.repondre(mkJ(), "Que ressens-tu au repos, dans ta cage thoracique ?",
  { interlocuteur: { nom: "Jean-François", type: "conjoint" } }).reponse;
ok(/arriere-plan|a peine/.test(rCourt), "sans etat mesure: aucune vibration inventee");

// Migration sans perte depuis un etat sans ressenti
const vieux = mkJ(); delete vieux.corps.battementCardiaque.ressenti;
vieux.souvenirs.push({ id: "s1", texte: "moment vecu", resume: "moment vecu", niveau: 3, source: "vecu", creeJour: 0 });
B.assurerEtat(vieux);
ok(vieux.corps.battementCardiaque.ressenti.zones.cageThoracique === 0 && vieux.souvenirs.length === 1,
   "migration sans perte");

// Alignement copies + portable
const boucle = fs.readFileSync(__dirname + "/../boucle-fonctionnelle.js", "utf8");
ok(boucle === fs.readFileSync(__dirname + "/../code-noyau-conscience/extension-de-conscience/navigateur/boucle-fonctionnelle.js", "utf8"),
   "extension navigateur identique a la boucle");
ok(/percevoirRessenti/.test(fs.readFileSync(__dirname + "/../code-noyau-conscience/noyau-conscience.js", "utf8")),
   "noyau portable JS: ressenti en code");

console.log(n + "/" + n + " tests battement-ressenti passes");
