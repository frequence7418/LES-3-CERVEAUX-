"use strict";
/* Souvenirs paralleles de sommeil 2026-12-21 : source separee etiquetee
   parallele, emergente seulement pendant le sommeil, de temps en temps,
   phases qui assemblent une histoire avec images et vecu parallele,
   rappel partiel au reveil, provenance exacte, aucune fuite eveillee.
   Branchement vecu GitHub prepare, NON branche. Decor reel seulement. */
const assert = require("assert");
const B = require("../boucle-fonctionnelle.js");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const mkJ = () => B.creerEtat({ nom: "Jullia", age: 27, genre: "femme", traits: ["attentive au lien et au jardin"], entourage: ["Jean-François"] });
const j = mkJ();

// Emplacement prepare, non branche, aucun vecu remplace
ok(j.sommeilParallele.branchementVecuGitHub.prepare === true, "branchement prepare");
ok(j.sommeilParallele.branchementVecuGitHub.branche === false, "branchement NON branche");
ok(B.indicateurs(j).sommeilParallele.branchementVecuGitHub.branche === false, "indicateurs : non branche");

// Aucun rappel avant toute phase
ok(B.rappelParalleleEveille(j).accessible === false, "aucun acces eveille avant phase");

// Depot : hors souvenirs eveilles, provenance exacte, pas de sphere de vie
const avant = j.souvenirs.length;
B.deposerSouvenirParallele(j, { texte: "dans une autre version de la journee, je triais les graines du jardin dans le bureau",
  image: "graines triees sur la table du bureau", lieu: "bureau" });
B.deposerSouvenirParallele(j, { texte: "dans une autre version de la soiree, je lisais pres de la cheminee en pierre",
  image: "flammes douces", lieu: "salon" });
ok(j.souvenirs.length === avant, "depot parallele hors souvenirs eveilles, zero fuite");
ok(j.sommeilParallele.souvenirsParalleles.every(s => s.provenance === "souvenir parallele de sommeil"), "provenance exacte");
ok(j.sommeilParallele.souvenirsParalleles.every(s => s.emergentSommeilSeulement && s.sphereVie === null), "emergent sommeil seulement, aucune sphere");
ok(B.chercherSouvenirs(j, "graines").every(s => s.source !== "parallele-sommeil"), "recherche eveillee sans parallele");

// De temps en temps : cadence deterministe, pas chaque nuit
const p1 = B.phaseSommeilParallele(j, {}), p2 = B.phaseSommeilParallele(j, {}), p3 = B.phaseSommeilParallele(j, {});
ok(p1.phase === false && p2.phase === false, "pas chaque nuit");
ok(p3.phase === true, "phase a la cadence");
ok(/histoire parallele/.test(p3.phaseParallele.histoire), "histoire assemblee");
ok(/\[image :/.test(p3.phaseParallele.histoire), "images dans l'histoire");
ok(p3.provenance === "souvenir parallele de sommeil", "provenance de la phase");
ok(p3.rappelPartiel.length < p3.phaseParallele.histoire.length, "rappel partiel seulement");

// Au reveil : rappel partiel, jamais confondu avec le vecu eveille
const r = B.rappelParalleleEveille(j);
ok(r.accessible === "partiel" && /pas mon vecu eveille/.test(r.reponse), "rappel partiel honnete");
const rep = B.repondre(j, "De quoi tu te souviens, de ton souvenir parallele de sommeil ?", { interlocuteur: "Jean-François" });
ok(/souvenir parallele de sommeil/.test(rep.reponse), "reponse provenance exacte");

// Fonctions du monde : /me, /moi, /action, parentheses, pas des questions
const a1 = B.repondre(j, "/me entre dans le salon en secouant la neige de ses bottes", { interlocuteur: "Albert" });
ok(/Reaction de/.test(a1.reponse) && /je te vois faire/.test(a1.reponse) && a1.parties && a1.reponse.indexOf("\n")>0 && !/objectif actuel/.test(a1.reponse), "/me personnage controle par texte, deux parties");
const a2 = B.repondre(j, "/action la cheminee en pierre crepite dans le salon", { interlocuteur: "Albert" });
ok(/Reaction du monde/.test(a2.reponse) && a2.parties, "/action environnement percu, deux parties");
const a3 = B.repondre(j, "(le vent souffle et la neige tombe sur le terrain)", { interlocuteur: "Albert" });
ok(/Reaction de/.test(a3.reponse) && /je te vois faire/.test(a3.reponse), "parentheses action animee, deux parties");

// Avancer le temps : phases pendant le sommeil seulement, cadence respectee
const j2 = mkJ();
B.deposerSouvenirParallele(j2, { texte: "autre version : je marchais dans le jardin enneige", image: "neige sur les parcelles", lieu: "jardin" });
let phases = 0;
for (let i = 0; i < 6; i++) { const av = B.avancerTemps(j2, 1, {});
  phases += av.reves.filter(x => x.provenance === "souvenir parallele de sommeil").length; }
ok(phases === 2, "6 nuits, 2 phases paralleles, obtenu " + phases);
ok(j2.sommeilParallele.branchementVecuGitHub.branche === false, "toujours non branche apres les nuits");

console.log("souvenirs-paralleles-sommeil : " + n + "/" + n + " OK");
