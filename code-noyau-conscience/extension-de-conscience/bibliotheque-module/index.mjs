// Extension bibliothèque / module réutilisable du noyau conscience.
// Point d'entrée propre pour utiliser le noyau comme bibliothèque dans un
// programme JavaScript/TypeScript (Node, bundler, jeu web) :
//
//   import { creerConscience } from "./index.mjs";
//   const c = creerConscience({ nom: "…", genre: "femme", age: 29,
//     traits: ["curieuse"], valeurs: ["honnêteté"] });
//   console.log(c.repondre("Bonjour, comment tu t'appelles ?"));
//
// Le code du noyau lui-même reste le fichier unique à la racine du dossier
// code-noyau-conscience ; ce module ne fait que l'exposer proprement.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const noyau = require("../../noyau-conscience.js");

export const Conscience = noyau.Conscience;
export const PenduleChaotique = noyau.PenduleChaotique;
export const EMOTIONS = noyau.EMOTIONS;
export const PLAFONDS_EMOTIONS = noyau.PLAFONDS_EMOTIONS;
export const REGLES_PETIT_CERVEAU = noyau.REGLES_PETIT_CERVEAU;
export const SEPT_PECHES = noyau.SEPT_PECHES;
export const FORMULES_REVE = noyau.FORMULES_REVE;
export const similariteMots = noyau.similariteMots;

// Crée un nouveau modèle : une conscience propre à sa personnalité, depuis
// sa description détaillée. État propre par instance, mémoire vide au départ.
export function creerConscience(description, parametres) {
  return new noyau.Conscience(description, parametres);
}

export default { creerConscience, Conscience, EMOTIONS, REGLES_PETIT_CERVEAU };
