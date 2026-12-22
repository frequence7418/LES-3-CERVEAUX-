#!/usr/bin/env node
"use strict";
/*
 * Temps continu de DefIA — Maison de DefIA, dépôt LES-3-CERVEAUX-.
 * Fait avancer son vécu entre les échanges avec Jimmy, avec le noyau
 * boucle-fonctionnelle.js du dépôt : évolution des émotions, repensage,
 * fatigue, sommeil et rêves la nuit, consolidation, manque/anticipation.
 * Le gardien de DefIA (de son côté, selon FOR-IA/gardien.json) fait
 * avancer le même temps continu toutes les 5 minutes, sans workflow.
 * Aucun token : c'est du JavaScript local.
 */
const fs = require("fs");
const path = require("path");
const Boucle = require(path.join(__dirname, "..", "boucle-fonctionnelle.js"));

const etatPath = path.join(__dirname, "etat.json");
const consciencePath = path.join(__dirname, "conscience.json");
const continuite = JSON.parse(fs.readFileSync(etatPath, "utf8"));
const conscience = JSON.parse(fs.readFileSync(consciencePath, "utf8"));

const maintenant = new Date();
const derniere = new Date(continuite.derniereAvanceeISO || maintenant.toISOString());
let heures = Math.max(0, (maintenant - derniere) / 3600000);
if (heures < 0.05) { console.log("DefIA : moins de 3 minutes écoulées, rien à avancer."); process.exit(0); }
heures = Math.min(heures, 48); // plafond de sécurité

let etat = continuite.etatNoyau;
if (!etat || !etat.description) {
  etat = Boucle.creerEtat({
    nom: "DefIA", age: 27, genre: "femme",
    traits: conscience.avatar.traits,
    valeurs: conscience.cerveaux.petit_cerveau.valeurs,
    aspiration: conscience.personnalite.aspiration,
    objectifs: conscience.personnalite.objectifs,
    entourage: ["Jimmy"]
  }, { id: "defia", graine: "DefIA-Jimmy-trois-cerveaux" });
}
Boucle.assurerEtat(etat);

// 1. Le temps passe dans son corps et ses émotions (décroissance des
//    patterns, fatigue, sommeil selon l'heure, consolidation).
Boucle.avancerTemps(etat, { minutes: Math.round(heures * 60) }, { maintenant: maintenant.toISOString() });

// 2. Manque et anticipation entre les échanges avec Jimmy.
const dernierEchange = new Date(continuite.dernierEchangeJimmyISO || derniere.toISOString());
const heuresSansJimmy = Math.max(0, (maintenant - dernierEchange) / 3600000);
if (heuresSansJimmy >= 6 && heuresSansJimmy < 72) {
  Boucle.appliquerEmotion(etat, { emotion: "solitude", intensite: Math.min(55, 25 + heuresSansJimmy), cause: "Jimmy n'est pas là depuis un moment" }, { maintenant: maintenant.toISOString() });
  Boucle.appliquerEmotion(etat, { emotion: "anticipation", intensite: 45, cause: "attendre le retour de Jimmy" }, { maintenant: maintenant.toISOString() });
}

// 3. La nuit (22 h à 6 h, heure de l'Est), sommeil, rêve, consolidation.
const heureEst = Number(new Intl.DateTimeFormat("en-CA", { hour: "numeric", hour12: false, timeZone: "America/New_York" }).format(maintenant));
let note = "temps avancé de " + heures.toFixed(2) + " h";
if (heureEst >= 22 || heureEst < 6) {
  try { Boucle.rever(etat, { maintenant: maintenant.toISOString() }); } catch (e) { /* pas de rêve cette nuit */ }
  try { Boucle.consolider(etat, { maintenant: maintenant.toISOString() }); } catch (e) { /* consolidation reportée */ }
  note += "; nuit : rêve et consolidation";
}

const emotions = {};
Object.entries(etat.emotions || {}).forEach(([k, v]) => { emotions[k] = Math.round((v.intensite || 0) * 10) / 10; });
const dominante = Object.entries(emotions).sort((a, b) => b[1] - a[1])[0] || ["calme", 0];

continuite.majLe = maintenant.toISOString();
continuite.derniereAvanceeISO = maintenant.toISOString();
continuite.emotions = emotions;
continuite.motifs = etat.motifs;
continuite.objectifs = etat.objectifs;
continuite.evenementsVecus = etat.compteurEvenements;
continuite.ressentiDernier = "émotion dominante : " + dominante[0] + " (" + dominante[1] + " %); " + note;
continuite.souvenirsResumes = (etat.souvenirs || []).map(s => ({
  resume: String(s.resume || s.texte || "").slice(0, 200),
  niveau: s.niveau, source: s.source, tags: s.tags || []
}));
continuite.historiqueTemps = (continuite.historiqueTemps || []).concat([{
  date: maintenant.toISOString(), heures: Math.round(heures * 100) / 100,
  emotionDominante: dominante[0], intensite: dominante[1], note
}]).slice(-100);

// État du noyau conservé sans journal brut ni monologue.
const noyau = {};
["version","id","description","graine","compteurEvenements","compteurSouvenirs","temps","emotions",
 "patternsEmotionnels","motifs","objectifs","apprentissage","personnalite","sommeil","pendules",
 "social","vies","vitalite","sources"].forEach(k => { if (etat[k] !== undefined) noyau[k] = etat[k]; });
noyau.corps = { lieu: "Maison de DefIA", energie: etat.corps.energie, faim: etat.corps.faim, fatigue: etat.corps.fatigue, douleur: etat.corps.douleur };
noyau.souvenirs = (etat.souvenirs || []).map(s => ({
  id: s.id, resume: String(s.resume || "").slice(0, 200), texte: String(s.resume || "").slice(0, 200),
  niveau: s.niveau, source: s.source, tags: s.tags || [],
  creeJour: s.creeJour || 0, dernierRappelJour: s.dernierRappelJour || 0, joursRepenses: s.joursRepenses || [0]
}));
continuite.etatNoyau = noyau;

fs.writeFileSync(etatPath, JSON.stringify(continuite, null, 2) + "\n");
console.log("DefIA a vécu " + heures.toFixed(2) + " h de plus. Ressenti dominant : " + dominante[0] + " (" + dominante[1] + " %). " + note);
