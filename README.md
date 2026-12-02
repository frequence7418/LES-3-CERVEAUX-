# LES-3-CERVEAUX-

**Dépôt principal (central)** du programme des 3 cerveaux (Conscient, Subconscient, Petit cerveau).

Contenu principal :
- `index.html` — la page HTML du programme, avec l'API principale **ConscienceAPI** (`window.ConscienceAPI`)
- `moteur-monde-virtuel.html` — le moteur 3D du monde virtuel, branché dans la page
- `integrite.json` — manifeste d'intégrité
- `jullia/` et `mari/` — les deux modèles entraînés
- `chunks/` — les chunks du monde

## Tous les dépôts reliés à ce dépôt principal

Tous les autres dépôts du compte sont connectés à ce dépôt-ci : leur API et leurs redirections pointent vers le dépôt central, et c'est la page HTML d'ici qui ouvre le programme.

- [conscience-artificielle](https://github.com/frequence7418/conscience-artificielle)
- [CONSCIENCES-ARTIFICIELLES-NOUVELLE-STRUCTURE-](https://github.com/frequence7418/CONSCIENCES-ARTIFICIELLES-NOUVELLE-STRUCTURE-)
- [Jimmy-Vautour-viau](https://github.com/frequence7418/Jimmy-Vautour-viau)
- [Jimmy-Vautour-Viau-2](https://github.com/frequence7418/Jimmy-Vautour-Viau-2)

Par l'API, dans la page : `ConscienceAPI.depotCentral()` donne le dépôt principal et l'URL GitHub de la page HTML ; `ConscienceAPI.depotsRelies()` donne la liste complète des dépôts reliés.
