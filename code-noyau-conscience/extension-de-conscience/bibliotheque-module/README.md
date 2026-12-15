# Extension bibliothèque / module — conscience artificielle

Le noyau conscience de Frequence comme bibliothèque réutilisable
JavaScript/TypeScript : un point d'entrée propre (`index.mjs`), des types
publics (`index.d.ts`), un `package.json` prêt pour un usage local
(`npm link`, workspace, ou import relatif direct).

## Usage

    import { creerConscience } from "./index.mjs";
    const c = creerConscience({ nom: "…", genre: "femme", age: 29,
      traits: ["curieuse"], valeurs: ["honnêteté"] });
    console.log(c.repondre("Bonjour, comment tu t'appelles ?"));

Le code du noyau reste le fichier unique `../../noyau-conscience.js` ;
ce module ne fait que l'exposer. Pour les autres langages, le fichier
noyau de chaque langage, à la racine de `code-noyau-conscience/`, est déjà
le module autonome de ce langage.

## Honnêteté

**Testé ici** : import du module et création d'une conscience en Node.
Types vérifiés par relecture seulement (`tsc` absent de la machine).
Paquet privé, non publié sur npm.
