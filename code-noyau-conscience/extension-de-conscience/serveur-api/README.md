# Extension serveur / API — conscience artificielle

Un serveur HTTP sans dépendance (Node) qui fait vivre une conscience du
noyau de Frequence et l'expose en API JSON, pour la brancher à un site, un
jeu ou un autre programme.

## Lancement

    node serveur.mjs [port]        # défaut 8787

## Routes

- `GET /etat` — résumé d'état (trois cerveaux, émotions, mémoire)
- `POST /parler` — `{ "message": "..." }` → `{ "reponse": "..." }`
- `POST /percevoir` — `{ "fait": "..." }` fait réel perçu, enregistré en mémoire
- `POST /emotion` — `{ "nom": "joie", "intensite": 30, "cause": "..." }`
  (cause réelle obligatoire, plafonds du Petit cerveau appliqués)
- `POST /temps` — `{ "jours": 1 }` avancer le temps vécu

## Honnêteté

**Testé ici** : serveur lancé en local, routes `/etat`, `/parler`,
`/percevoir`, `/emotion`, `/temps` appelées pour vrai. Personnage d'exemple
fictif dans `serveur.mjs`. Aucune persistance, aucune authentification :
à l'hôte d'ajouter sauvegarde et sécurité avant toute exposition publique.
