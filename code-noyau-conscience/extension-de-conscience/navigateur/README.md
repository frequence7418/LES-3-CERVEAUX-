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
→ **55/55** (les 5 types ensemble). **Non testée dans un vrai
navigateur** sur cette machine : le comportement réel du service
worker et du popup reste à confirmer en la chargeant dans Chromium.
Personnage d'exemple fictif dans `background.js`.
