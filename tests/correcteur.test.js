"use strict";
/* Correcteur (Frequence, 2026-12-21) : un correcteur, pas une
   sécurité. À l'envoi, les mots sont corrigés dans le sens de la
   phrase, sans changer l'intention, puis le message corrigé part
   dans la conversation. /me, /moi, /action, parenthèses d'actions
   et noms propres préservés ; correction incertaine = mot gardé. */
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let ok = 0, total = 0;
function t(nom, cond) { total++; if (cond) ok++; else console.log("ECHEC:", nom); }

const debut = html.indexOf("/* CORRECTEUR-DEBUT */");
const fin = html.indexOf("/* CORRECTEUR-FIN */");
t("correcteur present dans index.html", debut !== -1 && fin > debut);
t("correcteur charge avant conscience.js",
  debut !== -1 && debut < html.indexOf('<script src="conscience.js">'));
t("nomme correcteur, pas securite", /CORRECTEUR \(Frequence/.test(html));

global.window = {};
eval(html.slice(debut, fin));
const corriger = global.window.Correcteur.corriger;
t("api correcteur exposee", typeof corriger === "function" &&
  global.window.Correcteur.nom === "correcteur");

const cas = [
  ["Pouse sur GitHub", "Pousse sur GitHub"],
  ["règle les post-vagues de 54 à 73 et règle le gardien pour plus qu'il plante",
   "règle les post-vagues de 54 à 73 et règle le gardien pour plus qu'il plante"],
  ["Pas du gardien mais des gardiens, les quatre",
   "Pas du gardien mais des gardiens, les quatre"],
  ["Faut pas qu'il oublie l'endroit du probleme",
   "Faut pas qu'il oublie l'endroit du problème"],
  ["je vais a la maison", "je vais à la maison"],
  ["il a faim et il a soif", "il a faim et il a soif"],
  ["tu es ou ?", "tu es où ?"],
  ["tu veux du cafe ou du the", "tu veux du café ou du thé"],
  ["ca va bien, merci", "ça va bien, merci"],
  ["coment tu te sens quand tu penses a jardin ?",
   "comment tu te sens quand tu penses à jardin ?"],
  ["Jullia et Jean-François sont dans la cour",
   "Jullia et Jean-François sont dans la cour"],
  ["/me regarde par la fenetre", "/me regarde par la fenêtre"],
  ["/me dit: Pouse ca comme ca", "/me dit: Pouse ca comme ca"],
  ["(il pousse la porte) salut Jullia, ca va ?",
   "(il pousse la porte) salut Jullia, ça va ?"],
  ["je parle gaga avec les animaux", "je parle gaga avec les animaux"],
  ["le chien de mon pere s'appelle Betty",
   "le chien de mon père s'appelle Betty"],
  ["je te donne la confirmation pour les deux trucs",
   "je te donne la confirmation pour les deux trucs"],
  ["xyzabc qwerty", "xyzabc qwerty"],
  ["Nova arrive demain", "Nova arrive demain"],
  ["les squeletes post-vagues sont a 73 sur 73",
   "les squelettes post-vagues sont a 73 sur 73"],
  ["envoit le mesage dans la conversation",
   "envoie le message dans la conversation"],
  ["le correcteur corrige les mots dans le sens de la phrase",
   "le correcteur corrige les mots dans le sens de la phrase"]
];
for (const [avant, apres] of cas) {
  const obtenu = corriger(avant);
  t(JSON.stringify(avant) + " -> " + JSON.stringify(apres), obtenu === apres);
  if (obtenu !== apres) console.log("  obtenu:", JSON.stringify(obtenu));
}
console.log("correcteur: " + ok + "/" + total);
process.exit(ok === total ? 0 : 1);
