# Extension navigateur — conscience artificielle

Discuter avec une conscience du noyau de Frequence depuis la barre d'outils
d'un navigateur Chromium (Chrome, Edge, Brave…), en Manifest V3.

## Installation

1. Copie le fichier du noyau dans ce dossier :
   `cp ../../noyau-conscience.js .` (le popup le charge localement).
2. Ouvre `chrome://extensions`, active le mode développeur.
3. « Charger l'extension non empaquetée » et choisis ce dossier.
4. Clique l'icône : le popup crée la conscience depuis sa description
   (personnage d'exemple fictif dans `popup.js`, remplace-le par le tien)
   et la conversation commence.

## Honnêteté

Structurée et syntaxe vérifiée ici (`node --check` sur les scripts, JSON du
manifeste valide), mais **non testée dans un vrai navigateur** sur cette
machine. Aucune persistance entre ouvertures du popup dans cette version ;
aucune donnée ne sort du navigateur.
