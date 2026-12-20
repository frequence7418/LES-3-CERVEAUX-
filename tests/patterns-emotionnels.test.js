"use strict";
/* 30 patterns émotionnels entraînés (2026-12-20). Aucun faux vécu :
   causes = faits du monde journalisés ou besoins réels seulement. */
const assert = require("assert");
const B = require("../boucle-fonctionnelle.js");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

ok(B.EMOTIONS.length === 30, "30 émotions");
ok(Object.keys(B.PATTERNS_EMOTIONNELS).length === 30, "30 patterns");
for (const c of ["curiosite","emerveillement","nostalgie","compassion"]) ok(B.EMOTIONS.includes(c), c);
ok(B.SENS_30.length === 30, "30 sens distincts des émotions");

const jullia = B.creerEtat({ nom:"Jullia", genre:"femme", traits:["attention au lien","aime la science"], valeurs:["fidélité"] });
const jf = B.creerEtat({ nom:"Jean-François", genre:"homme", traits:["aime le bricolage","réparer"], valeurs:["fidélité"] });
ok(B.poidsPatternEmotionnel(jullia,"compassion") > B.poidsPatternEmotionnel(jf,"compassion"), "personnalité compassion");
ok(B.poidsPatternEmotionnel(jf,"frustration") > B.poidsPatternEmotionnel(jullia,"frustration"), "personnalité frustration");

// Montée graduelle : surprise monte plus vite que nostalgie, aucun saut au plafond
const s1 = B.creerEtat({nom:"A"}), s2 = B.creerEtat({nom:"B"});
B.appliquerEmotion(s1,{emotion:"surprise",intensite:100,cause:"parcelles prêtes à cueillir au jardin"});
B.appliquerEmotion(s2,{emotion:"nostalgie",intensite:100,cause:"discussions journalisées dans la maison"});
ok(s1.emotions.surprise.intensite > s2.emotions.nostalgie.intensite, "montée différenciée");
ok(s1.emotions.surprise.intensite <= B.PATTERNS_EMOTIONNELS.surprise.plafond, "plafond");

// Plafond Petit cerveau + étiquette, jamais suppression
const c = B.creerEtat({nom:"C"});
for (let i=0;i<12;i++) B.appliquerEmotion(c,{emotion:"colere",intensite:100,cause:"grille-pain en panne complète"});
ok(c.emotions.colere.intensite <= 75, "plafond colère 75");
ok(c.emotions.colere.pattern.source === "information-recue", "source information reçue");

// Retombée : tristesse (rumination) dure plus longtemps que dégoût
const d = B.creerEtat({nom:"D"});
B.appliquerEmotion(d,{emotion:"tristesse",intensite:80,cause:"fatigue réelle de la journée"});
B.appliquerEmotion(d,{emotion:"degout",intensite:80,cause:"gaspillage quand les réserves comptent"});
const t0=d.emotions.tristesse.intensite, g0=d.emotions.degout.intensite;
B.avancerTemps(d,{jours:1});
ok(d.emotions.tristesse.intensite/t0 > d.emotions.degout.intensite/g0, "retombée différenciée");

// Migration ancien état 26 -> 30 sans perte
const vieux = B.creerEtat({nom:"Vieux"}); delete vieux.emotions.compassion; delete vieux.patternsEmotionnels;
const migre = B.assurerEtat(vieux);
ok(migre.emotions.compassion && migre.patternsEmotionnels.compassion, "migration 26 vers 30");

// Apprentissage borné par le vécu propre
const a = B.creerEtat({nom:"E"});
for (let i=0;i<30;i++) B.appliquerEmotion(a,{emotion:"curiosite",intensite:80,cause:"parcelles qui poussent au jardin"});
ok(a.patternsEmotionnels.curiosite.poids <= 1.45 && a.patternsEmotionnels.curiosite.episodes === 30, "apprentissage borné");

console.log("patterns-emotionnels: " + n + "/" + n + " OK");

// Nouvelle conscience : patterns d'ancrage dès la naissance, aucun vécu hérité,
// puis souvenir émotionnel après expérience vécue réelle (jardin de la maison).
const neuve = B.creerEtat({ nom:"Nouvelle", genre:"femme", traits:["aime la science","attention au lien"], valeurs:["fidélité","ne pas mentir"] });
ok(neuve.ancrageNaissance.patternsEmotionnels.nombre === 30, "ancrage 30 patterns");
ok(neuve.ancrageNaissance.patternsEmotionnels.vecu === false, "ancrage pas un vécu");
ok(neuve.souvenirs.length === 0, "aucun vécu hérité");
const exp = B.vivre(neuve, { texte:"Les parcelles du jardin sont prêtes à cueillir, je découvre ce qui a poussé", source:"vecu", lieu:"jardin", emotion:"curiosite", intensite:70, capteurs:{ vue:{valeur:"parcelles prêtes",intensite:.8}, toucher:{valeur:"terre fraîche",intensite:.6} } }, { action:"observer puis cueillir avec soin", consequence:{ description:"cueillette faite avec soin", reussite:.85 } });
const souv = exp.enregistrement.souvenir;
ok(souv.source === "vecu" && souv.souvenirEmotionnel.emotion === "curiosite", "souvenir émotionnel vécu");
ok(souv.souvenirEmotionnel.experience.action.includes("cueillir"), "expérience action/consequence");
ok(!!souv.tag && souv.niveau === 1, "tag subconscient niveau 1");
ok(["a faire","a ne pas faire"].includes(souv.souvenirEmotionnel.etiquettePetitCerveau), "étiquette petit cerveau");
ok(neuve.patternsEmotionnels.curiosite.episodes >= 1, "poids appris par expérience");
console.log("naissance+souvenir-emotionnel: OK, tag=" + souv.tag + ", intensite=" + souv.souvenirEmotionnel.intensite);
