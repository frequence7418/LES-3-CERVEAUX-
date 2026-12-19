# Extension bibliothèque / module — conscience artificielle

Le noyau conscience de Frequence comme bibliothèque réutilisable
JavaScript/TypeScript, **branchée sur la boucle fonctionnelle** des
trois cerveaux : point d'entrée propre (`index.mjs`), types publics
(`index.d.ts`), `package.json` sans aucune dépendance.

## Usage

    import { creerConscience, creerBoucle } from "./index.mjs";

    const c = creerConscience({ nom: "…", genre: "femme", age: 29,
      traits: ["curieuse"], valeurs: ["honnêteté"] });
    const cycle = c.vivre({ texte: "Je visite un atelier calme.",
      source: "vecu", capteurs: { vue: "un atelier" } });
    // cycle.etapes : perception → ressenti → mondeVirtuel (zones
    // mémoire/projection/miroir) → monologue → objectif → action →
    // conséquence → enregistrement → adaptation
    c.imaginer("Je m'imagine terminer un grand projet.");   // source imagine
    c.recevoirInformation("On m'a dit que…");               // source reçue
    c.reverBoucle();                                        // source rêvé
    c.controlerAvatarPetitCerveau({ humeur: "calme" });     // avatar, 0 interruption
    const paquet = c.exporterEtatBoucle();                  // état exact + somme
    c.importerEtatBoucle(paquet);                           // refusé si altéré
    console.log(c.indicateursBoucle());                     // honnêtes, sans %

    const boucle = creerBoucle({ nom: "…" });  // moteur seul, sans noyau historique
    boucle.vivre({ texte: "…", source: "vecu" });

Exports : `creerConscience`, `creerBoucle`, `Conscience`,
`BoucleFonctionnelle` (moteur complet), `SOURCES`, `REGLES_MORALES`,
`VERSION_BOUCLE`, plus les constantes historiques.

## Code pur

Aucun import `node:*`, aucune bibliothèque externe : l'import ESM
direct des fichiers du dépôt (`../../noyau-conscience.js`,
`../../../boucle-fonctionnelle.js`) suffit. Copié seul hors du dépôt,
le module ne fonctionnera pas — c'est assumé.

## Honnêteté

**Testé ici** : `node code-noyau-conscience/tests/extension-de-conscience.test.mjs`
→ **55/55** (les 5 types ensemble ; partie bibliothèque : cycle complet
dans l'ordre, 4 sources distinguées, avatar, consolidation, rattrapage
2 jours, export/import exact, altération refusée). Types relus à la
main, aucun compilateur TypeScript exécuté. Paquet privé, non publié.
Les indicateurs sont des mesures fonctionnelles observables ; ils ne
prouvent pas une expérience subjective réelle et ne donnent aucun
pourcentage de « vraie conscience ».
