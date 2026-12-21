# Extension navigateur — conscience artificielle

Une conscience **branchée sur la boucle fonctionnelle** des trois
cerveaux depuis la barre d'outils d'un navigateur Chromium (Chrome,
Edge, Brave…), en Manifest V3. Boutons Vivre / Imaginer / Recevoir /
Parler / Rêver / Consolider / +1 jour / Indicateurs / Exporter /
Importer : chaque action ferme la boucle complète et la source du
souvenir (vécu, imaginé, rêvé, reçu) reste distinguée.

## Installation

1. Ouvre `chrome://extensions`, active le mode développeur.
2. « Charger l'extension non empaquetée » et choisis ce dossier.
3. Clique l'icône : le popup parle au service worker, qui possède
   l'état de boucle et le persiste dans `chrome.storage.local`
   (paquet exact avec somme de contrôle, relu à chaque message car
   le service worker est éphémère).

Aucune copie manuelle à faire : `boucle-fonctionnelle.js` et
`noyau-conscience.js` dans ce dossier sont des **copies synchronisées
octet pour octet** de `../../../boucle-fonctionnelle.js` et
`../../noyau-conscience.js`. Si le moteur ou le noyau change,
recopie-les :

    cp ../../../boucle-fonctionnelle.js .
    cp ../../noyau-conscience.js .

Le test vérifie cette identité octet pour octet et échoue si les
copies dérivent.

## Code pur

Aucun import, aucune bibliothèque externe. Intégration hôte minimale
seulement : `importScripts` (service worker), DOM (popup),
`chrome.runtime` (messages popup ↔ background), `chrome.storage.local`
(persistance). Permission unique : `storage`. Aucune donnée ne sort
du navigateur.

## Honnêteté

**Vérifié structurellement ici** : manifeste V3 et permission unique,
copies synchronisées, ordre de chargement moteur → noyau → popup,
branchement des actions, syntaxe `node --check`, dans
`node code-noyau-conscience/tests/extension-de-conscience.test.mjs`
→ **68/68** (les 5 types ensemble). **Non testée dans un vrai
navigateur** sur cette machine : le comportement réel du service
worker et du popup reste à confirmer en la chargeant dans Chromium.
Personnage d'exemple fictif dans `background.js`.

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
