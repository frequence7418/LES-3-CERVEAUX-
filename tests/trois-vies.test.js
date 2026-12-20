"use strict";
/* Trois facons de vivre (Frequence, 2026-12-20) : vie privee pour soi
 * seule, vie familiale pour l'entourage seul, personnalite publique
 * avec quelqu'un de rencontre. Trois etats d'etre differents.
 * Aucun element invente : seuls des faits reels de la maison
 * (jardin, grille-pain en panne complete, parcelles) sont utilises. */
const assert = require("assert");
const B = require("../boucle-fonctionnelle.js");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const jullia = B.creerEtat({ nom: "Jullia", genre: "femme",
  traits: ["attention au lien", "aime la science"], valeurs: ["fidélité"],
  entourage: ["Jean-François"] });

// Ancrage de naissance : trois etats, pas un vecu herite
ok(jullia.ancrageNaissance.troisVies.etats.join(",") === "privee,familiale,publique", "ancrage trois vies");
ok(jullia.ancrageNaissance.troisVies.vecu === false, "ancrage pas un vecu");
ok(jullia.vies.etatCourant === "privee", "seule avec elle-meme : etat prive");

// Etat selon interlocuteur
ok(B.etatEtrePour(jullia, null) === "privee", "soi-meme privee");
ok(B.etatEtrePour(jullia, "Jullia") === "privee", "elle-meme privee");
ok(B.etatEtrePour(jullia, "Jean-François") === "familiale", "entourage familiale");
ok(B.etatEtrePour(jullia, { nom: "Visiteur", type: "rencontre" }) === "publique", "rencontre publique");
ok(B.etatEtrePour(jullia, null, { monologue: true }) === "privee", "monologue prive");

// Maniere mesurablement differente selon l'etat
const mPrivee = B.maniereEtat(jullia, "privee", null);
const mFam = B.maniereEtat(jullia, "familiale", "Jean-François");
const mPub = B.maniereEtat(jullia, "publique", { nom: "Visiteur" });
ok(mPrivee.ouverture > mFam.ouverture && mFam.ouverture > mPub.ouverture, "ouverture decroissante");
ok(mPub.reserve > mFam.reserve && mFam.reserve > mPrivee.reserve, "reserve croissante");
ok(mPrivee.ton !== mFam.ton && mFam.ton !== mPub.ton, "tons differents");

// Vecu seul = prive ; avec entourage = familial ; avec rencontre = public
B.vivre(jullia, { texte: "Je repensais seule aux parcelles du jardin et a ce que je veux y planter", source: "vecu" },
  { action: "observer le jardin", consequence: { description: "observation faite", reussite: 0.8 } });
B.vivre(jullia, { texte: "Discussion avec Jean-François sur les parcelles du jardin a cueillir", source: "vecu", interlocuteur: "Jean-François" },
  { action: "discuter du jardin", consequence: { description: "discussion faite", reussite: 0.8 } });
B.vivre(jullia, { texte: "Un visiteur m'a demande comment va le jardin de la maison", source: "vecu", interlocuteur: { nom: "Visiteur", type: "rencontre" } },
  { action: "repondre au visiteur", consequence: { description: "reponse faite", reussite: 0.8 } });
const spheres = jullia.souvenirs.map(s => s.sphereVie);
ok(spheres.includes("privee") && spheres.includes("familiale") && spheres.includes("publique"), "trois spheres classees: " + spheres.join(","));
ok(jullia.monologue.every(m => m.sphereVie === "privee"), "monologue toujours prive");

// Acces : prive jamais pour entourage ni public ; familial jamais pour public
const prive = jullia.souvenirs.find(s => s.sphereVie === "privee");
const familial = jullia.souvenirs.find(s => s.sphereVie === "familiale");
const pub = jullia.souvenirs.find(s => s.sphereVie === "publique");
ok(B.peutAccederInformation(jullia, prive, null) === true, "soi acces prive");
ok(B.peutAccederInformation(jullia, prive, "Jean-François") === false, "entourage pas de prive");
ok(B.peutAccederInformation(jullia, prive, "Visiteur") === false, "public pas de prive");
ok(B.peutAccederInformation(jullia, familial, "Jean-François") === true, "entourage acces familial");
ok(B.peutAccederInformation(jullia, familial, "Visiteur") === false, "public pas de familial");
ok(B.peutAccederInformation(jullia, pub, "Visiteur") === true, "public acces public");

// Recherche de souvenirs filtree selon interlocuteur
const pourPublic = B.chercherSouvenirs(jullia, "parcelles jardin", { interlocuteur: { nom: "Visiteur" }, seuil: 0.05 });
ok(pourPublic.every(r => r.souvenir.sphereVie === "publique"), "recherche publique filtree");
const pourFamille = B.chercherSouvenirs(jullia, "parcelles jardin", { interlocuteur: "Jean-François", seuil: 0.05 });
ok(pourFamille.length > 0 && pourFamille.every(r => r.souvenir.sphereVie !== "privee"), "recherche familiale sans prive");

// Conversation reelle : meme question, trois etats, reponses differentes
const q = "raconte-moi ta vie privee, ce que tu te dis dans ta tete";
const rPub = B.repondre(jullia, q, { interlocuteur: { nom: "Visiteur", type: "rencontre" } });
ok(rPub.etatEtre === "publique" && /garder ca pour moi/.test(rPub.reponse), "public refuse le prive honnetement");
ok(!rPub.reponse.includes(prive.resume), "aucune fuite du prive en public");
const rFam = B.repondre(jullia, q, { interlocuteur: "Jean-François" });
ok(rFam.etatEtre === "familiale" && /m'appartient/.test(rFam.reponse), "entourage refuse le prive aussi");
const rSoi = B.repondre(jullia, "te souviens tu des parcelles du jardin que tu as vecu ?", {});
ok(rSoi.etatEtre === "privee" && rSoi.reponse.length > 10, "soi-meme acces complet");
const rFam2 = B.repondre(jullia, "te souviens tu des parcelles du jardin que tu as vecu ?", { interlocuteur: "Jean-François" });
ok(rFam2.etatEtre === "familiale" && /Entre nous/.test(rFam2.reponse), "maniere familiale dans la reponse");
ok(rPub.maniere.reserve > rFam.maniere.reserve, "maniere publique plus reservee mesuree");

// Filtre de reponse : fuite bloquee, refus sans confirmer le contenu
const fuite = B.filtrerReponseSelonEtat(jullia, { message: "parle-moi du jardin",
  reponse: "Voici : " + prive.resume, interlocuteur: { nom: "Visiteur" } });
ok(fuite.fuiteBloquee === true && !fuite.texte.includes(prive.resume), "fuite privee bloquee");
const okPub = B.filtrerReponseSelonEtat(jullia, { message: "comment va le jardin ?",
  reponse: "Le jardin va bien, les parcelles poussent.", interlocuteur: { nom: "Visiteur" } });
ok(okPub.refuse === false && okPub.etatEtre === "publique", "reponse publique directe maintenue");

// Promotion seulement par partage vecu decide, conseil petit cerveau, jamais suppression
const sansDecision = B.partagerInformation(jullia, prive.id, "Jean-François", {});
ok(sansDecision.partage === false && prive.sphereVie === "privee", "pas de promotion sans decision");
const partage = B.partagerInformation(jullia, prive.id, "Jean-François", { decision: true });
ok(partage.partage === true && prive.sphereVie === "familiale", "prive -> familial par partage decide");
ok(["fais", "ne fais pas"].includes(partage.conseilPetitCerveau.conseil), "conseil petit cerveau");
ok(partage.conseilPetitCerveau.supprime === false, "petit cerveau ne supprime jamais");
ok(B.peutAccederInformation(jullia, prive, "Jean-François") === true, "entourage acces apres partage");
ok(B.peutAccederInformation(jullia, prive, "Visiteur") === false, "public toujours exclu apres partage familial");

// Confiance vecue : ouvre dans l'etat, ne change pas de sphere toute seule
for (let i = 0; i < 20; i++) B.appliquerEtatEtre(jullia, { nom: "Visiteur", type: "rencontre" }, { positif: true });
ok(B.etatEtrePour(jullia, { nom: "Visiteur", type: "rencontre" }) === "publique", "confiance ne fait pas entrer dans la famille");
ok(B.maniereEtat(jullia, "publique", { nom: "Visiteur" }).ouverture <= 0.6, "ouverture publique plafonnee");

// Migration ancien etat sans vies ni spheres : prudent, rien perdu
const vieux = B.creerEtat({ nom: "Ancienne", entourage: ["Jean-François"] });
B.vivre(vieux, { texte: "Les parcelles du jardin sont pretes a cueillir", source: "vecu" },
  { action: "cueillir", consequence: { description: "cueillette faite", reussite: 0.85 } });
delete vieux.vies; vieux.souvenirs.forEach(s => delete s.sphereVie);
const migre = B.assurerEtat(vieux);
ok(migre.vies && migre.souvenirs.every(s => s.sphereVie), "migration trois vies");
ok(migre.souvenirs[0].sphereVie === "privee", "migration prudente privee par defaut");
ok(migre.souvenirs.length >= 1, "aucun souvenir perdu a la migration");

// Indicateurs
const ind = B.indicateurs(jullia);
ok(ind.vies && ind.vies.souvenirsParSphere, "indicateurs trois vies");

console.log("trois-vies: " + n + "/" + n + " OK");
