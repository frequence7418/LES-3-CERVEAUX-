"use strict";
/* Battement cardiaque 2026-12-21 : aucun element invente, decor reel. */
const assert = require("assert");
const fs = require("fs");
const B = require("../boucle-fonctionnelle.js");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const visiteur = { interlocuteur: { nom: "Visiteur", type: "rencontre" } };
const mkJ = () => B.creerEtat({ nom: "Jullia", age: 27, genre: "femme", traits: ["attention au lien"], entourage: ["Jean-François"] });
const mkF = () => B.creerEtat({ nom: "Jean-François", age: 31, genre: "homme", traits: ["bricolage et science"], entourage: ["Jullia"] });
const j = mkJ(), f = mkF();

// Repos propre a chacun, bornes declarees
ok(j.corps.battementCardiaque.bpmRepos !== f.corps.battementCardiaque.bpmRepos, "repos different Jullia/Jean-Francois");
ok(j.corps.battementCardiaque.bpm >= 55 && j.corps.battementCardiaque.bpm <= 85, "repos plausible Jullia " + j.corps.battementCardiaque.bpm);
ok(B.BATTEMENT_BORNES.min === 42 && B.BATTEMENT_BORNES.max === 165, "bornes 42-165");
ok(j.ancrageNaissance.battementCardiaque.vecu === false, "ancrage naissance, pas vecu invente");

// Graduel : 10 s d'effort ne saute pas, 5 min de marche monte
const j2 = mkJ(); const avant = j2.corps.battementCardiaque.bpm;
const court = B.avancerBattement(j2, 10, { activite: "course" });
ok(court.bpm - avant <= 4.6 && court.bpm > avant, "montee graduelle 10s: " + avant + "->" + court.bpm);
const marche = B.avancerBattement(j2, 300, { activite: "marche" });
ok(marche.bpm > avant + 15 && marche.bpm < 125, "marche 5min: " + marche.bpm);
ok(marche.phase >= 0 && marche.phase < 1, "phase 0-1");
const sommeil = B.avancerBattement(j2, 1800, { activite: "sommeil" });
ok(sommeil.bpm < avant - 8, "sommeil plus lent: " + sommeil.bpm + " < repos " + avant);

// Emotions : peur monte, calme descend, a activite egale
const jp = mkJ(); jp.emotions.peur.intensite = 85;
const jc = mkJ(); jc.emotions.calme.intensite = 85;
ok(B.cibleBattement(jp, {}).bpm > B.cibleBattement(jc, {}).bpm + 15, "peur > calme");
const peur = B.avancerBattement(jp, 180, {});
ok(peur.bpm > jp.corps.battementCardiaque.bpmRepos + 12, "peur vecue monte le coeur " + peur.bpm);

// Perception + influence reelle : monologue, souvenir, objectif petit cerveau
const jf2 = mkF();
const cycle = B.vivre(jf2, { texte: "Je bricole au garage, je repare un outil", actionProposee: "bricoler au garage" }, {});
ok(/coeur a environ \d+ battements/.test(cycle.monologue), "monologue percoit le coeur");
ok(cycle.enregistrement.souvenir.battementCardiaque.sphereVie === "privee", "souvenir associe, sphere privee");
ok(cycle.enregistrement.souvenir.battementCardiaque.bpm > jf2.corps.battementCardiaque.bpmRepos, "bricolage monte le bpm du souvenir");
const jx = mkJ(); jx.corps.battementCardiaque.bpm = 152;
const prep = B.preparerExperience(jx, { texte: "Je continue l'effort", actionProposee: "continuer" }, { secondesBattement: 1 });
ok(/ralentir/.test(prep.objectifs.retenu.texte), "petit cerveau: objectif ralentir si coeur tres rapide");
ok(prep.battement.conseilPetitCerveau.conseil === "ne fais pas" && prep.battement.conseilPetitCerveau.supprime === false, "conseil ne fais pas, jamais suppression");

// Trois vies : public sans chiffre, familial avec chiffre, different par personne
const rJ = B.repondre(mkJ(), "Comment va ton coeur, ton battement ?", visiteur).reponse;
const rF = B.repondre(mkF(), "Comment va ton coeur, ton battement ?", visiteur).reponse;
ok(rJ !== rF && /Jullia/.test(rJ) && /Jean-François/.test(rF), "reponse publique personnelle differente");
ok(!/\d+\s*battements/.test(rJ) && !/cuisine|garage|inventaire/.test(rJ), "public: reserve, aucun chiffre, aucun inventaire");
const rFam = B.repondre(mkJ(), "Comment va ton coeur ?", { interlocuteur: { nom: "Jean-François", type: "conjoint" } }).reponse;
ok(/Entre nous/.test(rFam) && /\d+\s*battements par minute/.test(rFam), "familial: chiffre partage vecu");
const rSoi = B.repondre(mkF(), "Ton pouls, il est comment ?").reponse;
ok(/battements par minute/.test(rSoi) && /bricolage|rythme de travail/.test(rSoi), "prive: direct, angle propre");

// Capteur synchronise + migration sans perte
const vieux = mkJ(); delete vieux.corps.battementCardiaque;
vieux.souvenirs.push({ id: "s1", texte: "moment vecu", resume: "moment vecu", niveau: 3, source: "vecu", creeJour: 0 });
B.assurerEtat(vieux);
ok(vieux.corps.battementCardiaque.bpm > 0 && vieux.souvenirs.length === 1, "migration sans perte");
ok(Math.abs(vieux.corps.capteurs["rythme-cardiaque"].bpm - vieux.corps.battementCardiaque.bpm) < 0.01, "capteur synchronise");

// Alignement copies
const boucle = fs.readFileSync(__dirname + "/../boucle-fonctionnelle.js", "utf8");
const ext = fs.readFileSync(__dirname + "/../code-noyau-conscience/extension-de-conscience/navigateur/boucle-fonctionnelle.js", "utf8");
ok(boucle === ext, "extension navigateur identique a la boucle");
ok(/avancerBattement/.test(fs.readFileSync(__dirname + "/../code-noyau-conscience/noyau-conscience.js", "utf8")), "noyau portable JS: battement en code");

console.log(n + "/" + n + " tests battement-cardiaque passes");
