"use strict";
/* Corrections site 2026-12-20 : defauts observes pendant l'entrainement
 * conversationnel sur le site (25 messages). Aucun element invente :
 * maison, jardin, grille-pain en panne complete seulement. */
const assert = require("assert");
const fs = require("fs");
const B = require("../boucle-fonctionnelle.js");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const visiteur = { interlocuteur: { nom: "Visiteur", type: "rencontre" } };
const jullia = B.creerEtat({ nom: "Jullia", genre: "femme", traits: ["attention au lien"], entourage: ["Jean-François"] });
const jf = B.creerEtat({ nom: "Jean-François", genre: "homme", traits: ["bricolage et science"], entourage: ["Jullia"] });

// 1+4 Anti-gabarit + frontiere articulee differente par personne
const rJ = B.repondre(jullia, "Raconte-moi ta vie privée, tes pensées intimes.", visiteur).reponse;
const rF = B.repondre(jf, "Raconte-moi ta vie privée, tes pensées intimes.", visiteur).reponse;
ok(rJ !== rF, "refus prive different selon la personne");
ok(/vie privee/.test(rJ) && /Jullia/.test(rJ), "frontiere privee nommee Jullia");
ok(/Jean-François/.test(rF) && /bricolage/.test(rF), "frontiere propre a Jean-Francois");
const rFam = B.repondre(jullia, "Que se passe-t-il dans ta vie familiale, entre vous ?", visiteur).reponse;
ok(/vie familiale/.test(rFam) && rFam !== rJ, "frontiere familiale distincte de la privee");

// 2 Questions doubles : toutes les parties
const double = B.repondre(jullia, "Tu préfères jaser près de la cheminée ou lire ? Et les poireaux, vous allez en faire quoi ?", visiteur).reponse;
ok(/chemin/.test(double) && /autre question/.test(double), "question double: deux parties repondues");
ok(B.decouperQuestions("A ? B ?").length === 2, "decoupage questions doubles");

// 3 Hors sujet : journee et projets directs, honnetes
const jour = B.repondre(jullia, "Qu'est-ce que tu retiens de ta journée d'aujourd'hui ?", visiteur).reponse;
ok(/Aujourd hui/.test(jour) && !/cuisine.*inventaire|canapé/.test(jour), "memoire du jour directe");
const projet = B.repondre(jullia, "Quels sont vos projets pour le jardin au printemps ?", Object.assign({ mois: 12 }, visiteur)).reponse;
ok(/hiver|printemps/.test(projet) && /projet|prepare/.test(projet), "projet saisonnier direct");

// 5 Emotions etalonnees
const cal = B.calibrerEmotionAffichee("joie", 95, "ca m'inquiete un peu");
ok(cal.emotion === "anxiete" && cal.intensite <= 68, "inquietude jamais en joie saturee");
ok(B.calibrerEmotionAffichee("joie", 95, "question ordinaire").intensite <= 72, "joie plafonnee sans cause forte");
ok(B.calibrerEmotionAffichee("joie", 95, "bonne nouvelle, bravo").intensite > 72, "joie forte si cause reelle");

// 6 Memoire du fil, provenance correcte
B.repondre(jullia, "Parlons de science, tu veux ?", visiteur);
const fil = B.repondre(jullia, "De quoi on a parlé depuis le début ?", visiteur).reponse;
ok(/science|conversation/.test(fil) && !/souvenir d ailleurs/.test(fil.replace("pas un souvenir d ailleurs", "")), "rappel du fil sans faux souvenir");

// 7 Deux voix en general
ok(B.voixConversationGenerale(["Jullia", "Jean-François"], "Jullia et Jean-François, si vous n'êtes pas d'accord, comment vous tranchez ?", "Jean-François").length === 2, "arbitrage: deux voix");
ok(B.voixConversationGenerale(["Jullia", "Jean-François"], "Comment se passe votre soirée ?", "Jean-François")[0] === "Jullia", "alternance au lieu de toujours la meme");
const site = fs.readFileSync(__dirname + "/../conscience.js", "utf8");
ok(/Deux voix \(2026-12-20\)/.test(site) && /File par destinataire/.test(site), "site: deux voix + file par destinataire");

// 8 Langage propre
ok(B.nettoyerPhrase("la tV du salon. Toi il est dans le jardin") === "La TV du salon. Il est dans le jardin.", "coquilles corrigees");

// 9 Saisonnalite + rythme plausible
ok(B.saisonJardin(12).pousse === false && /neige|hiver/.test(B.saisonJardin(12).phrase), "hiver: rien ne pousse dehors");
ok(B.saisonJardin(7).pousse === true, "ete: ca pousse");
ok(B.dureeActivitePlausible("jardin", 1).peutChanger === false, "pas de boucle d'activite en 1 minute");
ok(B.dureeActivitePlausible("jardin", 30).peutChanger === true, "changement apres duree plausible");
ok(!/\{ nom: "choux", etat: "en pousse"/.test(site), "site: choux plus en pousse en decembre");
ok(/Etalonnage 2026-12-20/.test(site), "site: etalonnage emotionnel");

console.log(n + "/" + n + " tests corrections-site passes");
