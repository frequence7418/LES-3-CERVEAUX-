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
→ **68/68** (les 5 types ensemble ; partie bibliothèque : cycle complet
dans l'ordre, 4 sources distinguées, avatar, consolidation, rattrapage
2 jours, export/import exact, altération refusée). Types relus à la
main, aucun compilateur TypeScript exécuté. Paquet privé, non publié.
Les indicateurs sont des mesures fonctionnelles observables ; ils ne
prouvent pas une expérience subjective réelle et ne donnent aucun
pourcentage de « vraie conscience ».

## Les 30 sens du personnage / avatar

Les trente sens canoniques (clés ASCII : `vue, ouie, odorat, gout,
toucher, vibration, etirement-peau, proprioception, kinesthesie,
equilibre, acceleration-lineaire, rotation-tete, chaleur, froid,
douleur-mecanique, douleur-thermique, douleur-chimique, demangeaison,
faim, soif, satiete, nausee, besoin-uriner, besoin-defequer,
respiration, rythme-cardiaque, tension-viscerale, energie-glycemie,
fatigue, agence-corps`) vivent dans `corps.capteurs`, catégories
`recepteurs-externes` (13), `proprio-vestibulaire` (5), `interoception`
(11), `perception-integree` (1). Chaque sens porte `{valeur, intensite,
fiabilite, seuil, adaptation, source, categorie}` (nombres 0..1, source
`vecu/imagine/reve/information-recue`). L'ancien capteur unique
`interoception` est conservé comme **alias hérité agrégé documenté**
(`aliasHerite: true`, `compteDansLes30: false`), jamais compté dans les
30 ; la migration depuis les 8 anciens sens est **en ajout seulement**
(valeurs existantes préservées). API : `lireSens / ecrireSens /
couvertureSens / appliquerEffetsSens / migrerSens` (couverture `30/30`
dans les indicateurs). Effets réels : douleur/démangeaison/nausée →
souffrance + objectif de soulagement ; faim/soif → manger/boire ;
fatigue/énergie basse → repos ; équilibre/proprioception bas → posture
et déplacement prudents ; respiration/rythme/tension → anxiété/calme ;
`agence-corps` → attribution du corps et de l'avatar. Variables
fonctionnelles du modèle, pas des mesures d'un corps réel.
