"use strict";
/* Parole et respiration 2026-12-21 : poumons, tube respiratoire,
   cordes vocales, levres et langue. Parler consomme l'air ; sans air
   la parole s'arrete, respiration volontaire petite ou grande a tout
   moment, impossible de continuer sans air. Decor reel seulement. */
const assert = require("assert");
const B = require("../boucle-fonctionnelle.js");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const mkJ = () => B.creerEtat({ nom: "Jullia", age: 27, genre: "femme", traits: ["attention au lien"], entourage: ["Jean-François"] });
const mkF = () => B.creerEtat({ nom: "Jean-François", age: 31, genre: "homme", traits: ["bricolage et science"], entourage: ["Jullia"] });
const j = mkJ(), f = mkF();

// Voix et poumons propres a chacun, ancrage de naissance non vecu
ok(j.corps.parole.voix.hauteurHz !== f.corps.parole.voix.hauteurHz, "voix propre Jullia/Jean-Francois");
ok(j.corps.parole.poumons.capaciteLitres !== f.corps.parole.poumons.capaciteLitres, "capacite pulmonaire propre");
ok(j.ancrageNaissance.parole.vecu === false, "ancrage parole, pas vecu invente");
ok(j.corps.parole.tubeRespiratoire.etat === "libre", "tube respiratoire present");

// Lettres : voyelles, consonnes voisees et non voisees
const lettres = B.analyserLettres("bonjour papa");
ok(lettres.some(l => l.type === "voyelle" && l.voise), "voyelles voisees");
ok(lettres.some(l => l.lettre === "b" && l.voise), "b voisee, cordes vibrent");
ok(lettres.some(l => l.lettre === "p" && !l.voise), "p non voisee, souffle seul");

// Longue phrase : les poumons se vident, respirations obligatoires, reprise
const longue = Array(12).fill("je te raconte notre journee dans la maison et le jardin avec le vent dans les arbres").join(" ");
const r = B.parler(mkJ(), longue, {});
ok(r.groupesDeSouffle.length >= 4, "groupes de souffle " + r.groupesDeSouffle.length);
ok(r.respirations.length >= 3, "respirations pendant la longue phrase " + r.respirations.length);
ok(r.respirations.every(x => x.dureeSecondes > 0 && x.quantiteLitres > 0), "pauses de respiration mesurees");
ok(r.volumeAirRestantLitres >= 0, "jamais d'air negatif");
ok(r.motsParRespiration.every(m => m <= 45), "aucun groupe sans reprendre d'air : " + r.motsParRespiration.join(","));

// Petite respiration tot, volontaire, avant le vide
const tot = B.parler(mkJ(), "je commence a te raconter quelque chose et je reprends un peu d air tot pour continuer tranquillement dans le salon",
  { respirationVolontaireApresMots: 6, respirationVolontaire: "petite" });
ok(tot.respirations.length >= 1 && tot.respirations[0].quantiteLitres < 1, "petite respiration tot");
ok(/volontaire/.test(tot.respirations[0].raison), "choisie, pas forcee par le vide");

// Grande respiration volontaire, par le nez ou la bouche
const g = mkF(); const avant = g.corps.parole.poumons.volumeAirLitres;
const grande = B.respirer(g, "grande", "bouche");
ok(grande.quantiteLitres > 1 && grande.voie === "bouche", "grande respiration par la bouche");
ok(g.corps.parole.poumons.volumeAirLitres > avant, "volume d'air remonte");
const petite = B.respirer(mkJ(), "petite", "nez");
ok(petite.quantiteLitres < grande.quantiteLitres && petite.voie === "nez", "petite respiration par le nez");

// Parole rapide : debit superieur, respirations courtes entre groupes
const rapide = B.parler(mkF(), longue, { mode: "rapide" });
const normal = B.parler(mkF(), longue, {});
ok(rapide.debitMotsParMinute > normal.debitMotsParMinute, "debit rapide " + rapide.debitMotsParMinute + " > normal " + normal.debitMotsParMinute);
ok(rapide.respirations.length > normal.respirations.length, "respirations courtes plus frequentes en rapide");
ok(Math.max.apply(null, rapide.motsParRespiration) <= 12, "groupes courts en rapide");

// Chuchoter et parler fort : intensites differentes
const chuchote = B.parler(mkJ(), "viens pres de moi dans le salon", { mode: "chuchote" });
const fort = B.parler(mkJ(), "viens pres de moi dans le salon", { mode: "fort" });
ok(chuchote.intensiteDb < fort.intensiteDb, "chuchote " + chuchote.intensiteDb + " dB < fort " + fort.intensiteDb + " dB");

// Essoufflement apres effort, respiration couplee au battement
const effort = mkF();
const e = B.parler(effort, "je cours dans le jardin et je te parle en meme temps sans arreter", { activite: 0.9 });
ok(e.essoufflement > 30, "essoufflement apres effort " + e.essoufflement);
ok(effort.corps.parole.respiration.frequenceParMinute > 20, "respiration acceleree " + effort.corps.parole.respiration.frequenceParMinute + "/min");
const repos = mkF(); B.avancerRespiration(repos, 60, {});
ok(repos.corps.parole.respiration.frequenceParMinute < effort.corps.parole.respiration.frequenceParMinute, "repos plus lent que l'effort");

// Communication par la voix dans la maison, distance et piece
const a = mkJ(), b = mkF();
const comm = B.communiquerParVoix(a, b, "viens voir le jardin avec moi", { distanceMetres: 3, memePiece: true, repondre: "oui je viens tout de suite" });
ok(comm.entendu && comm.reponse && /je viens/.test(comm.reponse.rendu), "entendu et reponse par la voix");
ok(b.souvenirs.some(s => s.source === "information-recue" && /par la voix/.test(s.texte || s.resume || "")), "recu comme information, pas comme vecu propre");
const loin = B.communiquerParVoix(mkJ(), mkF(), "tu m entends", { distanceMetres: 30, memePiece: false, mode: "chuchote" });
ok(!loin.entendu, "chuchotement loin et autre piece : non entendu");

// Ressenti interieur : air, vibration, levres
const ressenti = mkJ(); B.parler(ressenti, "je sens ma voix quand je te parle dans la cuisine", {});
ok(ressenti.corps.parole.ressenti.vibrationCordes > 0, "vibration des cordes ressentie");
ok(ressenti.corps.parole.ressenti.levres > 0, "levres ressenties");

console.log("parole-respiration: " + n + "/" + n + " OK");
console.log("exemple longue phrase: " + r.groupesDeSouffle.length + " groupes, " +
  r.respirations.length + " respirations, mots/respiration " + r.motsParRespiration.join(",") +
  ", " + r.intensiteDb + " dB, air restant " + r.volumeAirRestantLitres + " L");
console.log("exemple rapide: " + rapide.debitMotsParMinute + " mots/min, " +
  rapide.respirations.length + " respirations courtes, mots/respiration " + rapide.motsParRespiration.slice(0, 5).join(",") + "...");
