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
