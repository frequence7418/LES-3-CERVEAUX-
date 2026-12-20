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

Par l'API, dans la page : `ConscienceAPI.depotCentral()` donne le dépôt principal et l'URL GitHub de la page HTML ; `ConscienceAPI.depotsRelies()` donne la liste complète des dépôts reliés.

## Preuve de travail — certificats (empreinte officielle datée)

Les SHA de ce dépôt servent uniquement d'**empreinte officielle avec date et heure** : la preuve de travail de Frequence sur son travail. À chaque ajout d'éléments au dépôt, les certificats sont actualisés avec les nouveaux hachages.

- [Certificats — fichier unique complet](https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/Certificats.txt) — tout dans un seul fichier, catégorisé par section de chaque fichier : chaque fonction, avec son SHA-256 et son triple SHA.
- [Certificat couche 1](https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/Certificat-couche-1.txt) — un seul SHA-256 par bloc de fonctionnement.
- [Certificat couche 3](https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/Certificat-couche-3.txt) — trois SHA enchaînés par bloc (SHA-256, puis SHA-512, puis SHA-512).
- [Registre des éléments valides](https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/registre-elements-valides.txt) — la liste des éléments valides du dépôt, avec l'empreinte de chaque fichier et la date de validation.
- [Certificat des liens](https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/certificat-liens.txt) — retrouver la clé de chaque élément, avec la date et l'heure devant chaque lien.
- API externe : [api.html](https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/api.html) (page) et [api.json](https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/api.json) (données) — descriptions et instructions pour générer une maison et créer une conscience, et communiquer avec chaque instance.

## Boucle fonctionnelle des trois cerveaux

`boucle-fonctionnelle.js` est le moteur déterministe partagé, sans dépendance réseau, branché au programme principal, aux consciences créées et aux maisons du quartier, et au noyau JavaScript portable. Il ferme explicitement la boucle : vécu réel → ressenti → expérimentation dans le monde virtuel pendant le vécu (zones mémoire, projection et miroir différenciées) → monologue intérieur → interprétation et objectif → action → conséquence → enregistrement par le subconscient et le petit cerveau → adaptation de la mémoire, de l'identité et des ressentis futurs.

Le petit cerveau y est un avatar mental unifié vivant dans la zone miroir, contrôlé par le conscient, modulant l'identité pendant l'enregistrement sans interrompre le conscient. Les sources vécu, imaginé, rêvé et information reçue restent distinctes. Sont aussi intégrés : apprentissage adaptatif en trois zones, capteurs et schéma corporel, sommeil/rêves/consolidation/rattrapage du temps, attention limitée, prédictions, discussions, naissance confirmée avec hérédité des facilités seulement, règles morales avec négation/contexte et culpabilité réparable et décroissante, export/import d'état avec somme de contrôle, et indicateurs fonctionnels observables. Ces indicateurs ne prouvent pas une expérience subjective réelle et ne donnent aucun pourcentage de « vraie conscience ».

Mode 100 % local : servir le dépôt par un serveur HTTP local (par exemple `python3 -m http.server`) puis ouvrir `index.html?local=1` (détecté aussi sur `localhost`, `127.0.0.1` et `file:`). En mode local, aucune ressource réseau externe n'est requise ni appelée ; le comportement public reste inchangé hors mode local. Les sauvegardes existantes sont migrées par ajout de champs seulement.

Tests sans dépendance :

```bash
node tests/boucle-fonctionnelle.test.js
node tests/quartier-boucle.test.js
node tests/interface-locale.test.js
python3 code-noyau-conscience/tests/noyaux-portables.test.py
g++ -std=c++17 -Wall -Wextra code-noyau-conscience/tests/noyau-cpp-test.cpp -o /tmp/noyau-cpp-test && /tmp/noyau-cpp-test
```

État des noyaux portables et limites par langage/extension : voir `code-noyau-conscience/BOUCLE-FONCTIONNELLE.md`.



## Sujet de conversation, conseil du petit cerveau, ancrage de naissance

Le conscient comprend le sujet de la conversation, virtuelle ou via l'ordinateur : une proposition ou un exemple de sujet (« un sujet exemple qu'on pourrait se dire sur Messenger, en rapport avec la science ou sur la vie de Jullia ») est compris comme une invitation à discuter de ce sujet — le cadre Messenger est une analogie de conversation ordinaire, et les alternatives reliées par « ou » sont des sujets proposés, pas un choix forcé. Le conscient répond sur le sujet au lieu de demander des explications sur la formulation. Changement de sujet, retour à un sujet et sujet implicite par contexte sont aussi reconnus, avec une pile de sujets dans l'état du conscient.

Le subconscient enregistre ensuite l'information pour la préserver sur le long terme, dans l'architecture existante des fragments qui deviennent des souvenirs permanents (niveaux 0 à 10). Le petit cerveau vérifie si l'information correspond à ses valeurs, au transfert du vécu vers le subconscient comme à chaque fois que le conscient fait appel à un souvenir, et il dit au conscient, comme un conseil, « tu dois faire ça » ou « tu ne dois pas faire ça ». Point crucial : le petit cerveau ne supprime jamais les informations du subconscient ; le conscient décide lui-même, oui ou non, d'utiliser le souvenir. Un souvenir devenu permanent (niveau 10) est immunisé : le petit cerveau ne peut plus déconseiller de l'utiliser.

Si les fragments accumulés créent un souvenir équivalent au souvenir d'ancrage de naissance (reconstruction au seuil existant), l'ancrage de naissance se restructure pour correspondre au souvenir ajouté ou recréé par les fragments ; l'ancien ancrage reste conservé dans son historique, rien n'est supprimé.

Pendant les premières années de vécu, le petit cerveau conseille toujours le conscient, mais le conscient jeune choisit la direction de facilité, orientée par la perception du petit cerveau. Une routine quotidienne répétée — par exemple travailler chaque jour à l'usine en y faisant quelque chose qui va à l'encontre de ses valeurs — peut ainsi mener un souvenir contraire aux valeurs jusqu'à l'ancrage permanent, malgré les conseils répétés et sans aucune suppression en chemin.

Quand un souvenir devient permanent, il a la même valeur que l'ancrage : il change l'ancrage de naissance, comme débloquer une serrure de la personnalité. Après ce déblocage, les prochains souvenirs alignés sur les nouvelles valeurs entrent comme de vrais souvenirs vécus pleins, qui ne sont pas des fragments.

API du moteur : `comprendreSujetConversation()`, `reponseSujetConversation()`, `analyserConseilTransfert()`, `analyserConseilRappel()`, `deciderUtilisationSouvenir()`, `restructurerAncrageNaissance()`, `vivreRoutine()`.

## Les trente sens du personnage/avatar

Le personnage/avatar porte les 30 sens humains au complet, dans le programme principal, le moteur `boucle-fonctionnelle.js`, tous les noyaux de `code-noyau-conscience` et toutes les extensions, en code pur sans bibliothèque externe : vue, ouïe, odorat, goût, toucher, vibration, étirement de la peau, proprioception, kinesthésie, équilibre, accélération linéaire, rotation de la tête, chaleur, froid, douleur mécanique, douleur thermique, douleur chimique, démangeaison, faim, soif, satiété, nausée, besoin d'uriner, besoin de déféquer, respiration, rythme cardiaque, tension viscérale, énergie/glycémie, fatigue et agence du corps (perception intégrée). Chaque sens porte valeur, intensité, fiabilité, seuil, adaptation, source (vécu/imaginé/rêvé/reçu) et catégorie, et alimente réellement la boucle (douleur → souffrance et objectif de soulagement, faim/soif → manger/boire, fatigue → repos, équilibre bas → posture prudente, agence du corps → attribution). L'ancien capteur unique « interoception » reste un alias hérité agrégé documenté, jamais compté dans les 30 ; la migration des anciennes sauvegardes se fait par ajout seulement. API : `ConscienceAPI.sens()`, `ecrireSens()`, `couvertureSens()`, `sensQuartier()`, `ecrireSensQuartier()`. Ce sont des variables fonctionnelles du modèle, pas des mesures d'un corps réel.
