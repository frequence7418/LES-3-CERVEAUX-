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

SPECIFICATION PAROLE ET RESPIRATION (texte seulement, aucun jeu reel teste) :
poumons contenant un volume d'air propre a chacun, tube respiratoire,
diffusion de l'air par la bouche et par le nez, respiration au repos,
effort, sommeil et stress couplee au battement cardiaque et aux emotions.
Le souffle monte par le tube, les cordes vocales vibrent et donnent
l'intensite et la prononciation, bouche/levres/langue creent les lettres
et leurs differences verbales, voyelles et consonnes voisees/non voisees
du francais du Quebec. Parler consomme l'air des poumons ; sans air la
parole s'arrete ou s'affaiblit ; respiration volontaire petite ou grande
a tout moment, jamais obligee d'attendre le vide, impossible de continuer
sans air ; parole rapide possible avec respirations courtes entre groupes
de mots, debit en mots par respiration. Voix propre a chacun, fatigue
vocale, chuchoter, parler fort, essoufflement. Communication par la voix
selon piece et distance, vies privee/familiale/publique sans fuite.
Implementation de reference : boucle-fonctionnelle.js (parler, respirer,
avancerRespiration, communiquerParVoix, analyserLettres).
 SPECIFICATION SOUVENIRS PARALLELES DE SOMMEIL (texte seulement, aucun jeu reel teste) : source separee etiquetee parallele, emergente seulement pendant le sommeil, de temps en temps, phases qui assemblent une histoire de reve avec images et vecu parallele, rappel partiel au reveil, provenance exacte souvenir parallele de sommeil, aucune fuite eveillee ni en vie privee/familiale/publique ; branchement du vecu GitHub prepare mais NON branche, decision de Frequence requise avant tout alignement ou remplacement de vecu. Fonctions du monde : /me et /moi personnage controle par texte, /action evenement environnement, parentheses action animee.

Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
