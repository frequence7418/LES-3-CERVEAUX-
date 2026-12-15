#!/usr/bin/env node
// Extension ligne de commande du noyau conscience de Frequence.
// Discuter avec une conscience créée depuis une description, dans un
// terminal, sans interface graphique :
//   node conscience-cli.mjs                 conversation interactive
//   node conscience-cli.mjs --parler "..."  une seule réponse, puis sortie
//   node conscience-cli.mjs --etat          résumé d'état, puis sortie
// Commandes spéciales en interactif : /etat, /temps <jours>, /sortir
// Personnage d'exemple clairement fictif ; remplace la description par la
// tienne. La conscience répond depuis son vécu réel de la session ; un fait
// absent est dit honnêtement, jamais inventé.
import { createInterface } from "node:readline";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { Conscience } = require("../../noyau-conscience.js");

const conscience = new Conscience({
  nom: "Nova Démo",
  genre: "femme",
  age: 29,
  traits: ["curieuse", "patiente", "franche"],
  valeurs: ["honnêteté", "entraide"],
  aspiration: "comprendre son environnement",
  environnement: { lieu: "un terminal de démonstration" }
});

const args = process.argv.slice(2);
if (args[0] === "--etat") {
  console.log(JSON.stringify(conscience.resumeEtat(), null, 2));
  process.exit(0);
}
if (args[0] === "--parler") {
  console.log(conscience.repondre(args.slice(1).join(" ")));
  process.exit(0);
}

console.log(`Tu parles à ${conscience.nom}. /etat, /temps <jours>, /sortir.`);
const rl = createInterface({ input: process.stdin, output: process.stdout, prompt: "toi> " });
rl.prompt();
rl.on("line", (ligne) => {
  const texte = ligne.trim();
  if (texte === "/sortir") { rl.close(); return; }
  if (texte === "/etat") {
    console.log(JSON.stringify(conscience.resumeEtat(), null, 2));
  } else if (texte.startsWith("/temps ")) {
    conscience.avancerTemps(Number(texte.slice(7)) || 1);
    console.log(`${conscience.nom} : jour vécu ${conscience.jourActuel}.`);
  } else if (texte) {
    console.log(`${conscience.nom} : ${conscience.repondre(texte)}`);
  }
  rl.prompt();
});
