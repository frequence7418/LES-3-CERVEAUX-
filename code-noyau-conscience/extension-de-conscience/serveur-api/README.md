# Extension serveur / API — conscience artificielle

Un serveur HTTP **branché sur la boucle fonctionnelle** des trois
cerveaux, qui fait vivre une conscience et l'expose en API JSON, pour
la brancher à un site, un jeu ou un autre programme. Chaque événement
ferme la boucle : perception → ressenti → monde virtuel (zones
mémoire/projection/miroir) → monologue → objectif → action →
conséquence → enregistrement (source distinguée) → adaptation.

## Lancement

    node serveur.mjs [port]        # défaut 8787, 0 = port éphémère

## Routes

- `GET /etat` — résumé historique + indicateurs de boucle
- `GET /indicateurs` — indicateurs honnêtes, sans pourcentage
- `GET /exporter` — paquet d'état exact `{format, version, sommeControle, etat}`
- `POST /vivre` — `{texte, source?, capteurs?, action?, consequence?}` → cycle
- `POST /imaginer` — `{texte}` source « imagine »
- `POST /recevoir` — `{texte}` source « information-recue »
- `POST /rever` — rêve tissé du vécu, source « reve »
- `POST /consolider` — consolidation mémoire
- `POST /temps` — `{jours}` rattrapage, sommeil/rêves/consolidation inclus
- `POST /avatar` — `{humeur?, posture?, etat?, lieu?}` avatar du petit cerveau
- `POST /parler` — `{message}` → `{reponse, cycle}`
- `POST /importer` — `{paquet}` restaure l'état exact ; altéré = 400
- Historiques conservées : `POST /percevoir`, `POST /emotion`

## Code pur

Seul import : `node:http`, primitive inévitable pour écouter un port
TCP en Node (intégration hôte minimale). Aucune bibliothèque externe ;
noyau et moteur importés en ESM direct, sans `node:module`.

## Honnêteté

**Testé ici** : serveur lancé sur port éphémère et toutes les routes
appelées pour vrai dans
`node code-noyau-conscience/tests/extension-de-conscience.test.mjs`
→ **55/55** (les 5 types ensemble). Personnage d'exemple fictif dans
`serveur.mjs`. État en mémoire, aucune authentification, aucune
persistance disque : à l'hôte d'ajouter sauvegarde (via
`/exporter` + `/importer`) et sécurité avant toute exposition publique.
