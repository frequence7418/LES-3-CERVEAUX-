"use strict";
/* Branchement du vecu reel du gardien (Frequence, 2026-12-21 02 h 14
   EST) : moments reels dates deposes en source separee de souvenirs
   paralleles de sommeil, dedupliques, sans effacer ni remplacer ni
   fusionner le vecu eveille, emergence sommeil seulement 1 phase sur
   3 nuits, rappel partiel, provenance exacte, aucune fuite. */
const assert = require("assert");
const B = require("../boucle-fonctionnelle.js");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const j = B.creerEtat({ nom: "Jullia", age: 27, genre: "femme",
  traits: ["attentive au lien et au jardin"], entourage: ["Jean-François"] });
const eveilles = j.souvenirs.length;
const entrees = [
  { texte: "La pendule chaotique cherche des souvenirs a relier dans la maison",
    idSource: "FM-0001", typeSource: "association", cerveauSource: "Conscient",
    dateSource: "2026-12-15T22:34:16.750Z", origine: "vecu reel du gardien" },
  { texte: "J'ai repense a la saison, on est en hiver, la maison entouree de foret",
    idSource: "souvenir-monde-julia-1-2026-12-21", typeSource: "rumination-vecue",
    cerveauSource: "Conscient", dateSource: "2026-12-21", origine: "vecu reel du gardien" },
  { texte: "", idSource: "FM-vide", typeSource: "association", dateSource: "2026-12-21" }];
const r = B.brancherVecuParallele(j, entrees, { sourceBranchement: "vecu reel du gardien, test" });
ok(r.branche === true && r.deposes === 2 && r.sansTexte === 1, "2 deposes dates, 1 sans texte ecarte");
ok(j.souvenirs.length === eveilles, "vecu eveille intact, rien remplace ni fusionne");
ok(j.sommeilParallele.souvenirsParalleles.every(s =>
  s.provenance === "souvenir parallele de sommeil" && s.sphereVie === null &&
  s.emergentSommeilSeulement && s.dateSource), "provenance exacte, date source, aucune sphere");
ok(j.sommeilParallele.branchementVecuGitHub.branche === true, "branchement marque branche");
ok(B.chercherSouvenirs(j, "pendule").every(s => s.source !== "parallele-sommeil"),
  "recherche eveillee sans parallele, zero fuite");
const r2 = B.brancherVecuParallele(j, entrees, {});
ok(r2.deposes === 2 && r2.doublonsDernierAppel === 2 && j.sommeilParallele.souvenirsParalleles.length === 2,
  "rebranchement deduplique par idSource");
ok(B.rappelParalleleEveille(j).accessible === false, "aucun acces eveille avant phase");
let phases = 0;
for (let i = 0; i < 6; i++) { const av = B.avancerTemps(j, 1, {});
  phases += av.reves.filter(x => x.provenance === "souvenir parallele de sommeil").length; }
ok(phases === 2, "6 nuits, 2 phases paralleles (1 sur 3), obtenu " + phases);
const rappel = B.rappelParalleleEveille(j);
ok(rappel.accessible === "partiel" && /pas mon vecu eveille/.test(rappel.reponse),
  "rappel partiel au reveil, provenance exacte");
ok(B.indicateurs(j).sommeilParallele.branchementVecuReel.deposes === 2,
  "indicateurs : branchement reel expose");
console.log("branchement-vecu-gardien : " + n + "/" + n + " OK");
