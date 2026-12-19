# Boucle fonctionnelle — noyaux portables : état d'alignement

Ce fichier dit, langage par langage et extension par extension, ce qui est
**implémenté et testé**, ce qui est **implémenté mais pas encore exécuté
dans cette passe**, et ce qui reste **à porter**. Rien n'est présenté comme
vérifié sans exécution réelle.

Rappel d'honnêteté : les indicateurs produits sont des mesures
fonctionnelles observables. Ils ne prouvent pas une expérience subjective
réelle et ne fournissent aucun pourcentage de « vraie conscience ».

## Le contrat de la boucle (identique dans les trois références)

Chaque expérience ferme la boucle, dans cet ordre journalisé :
**perception** (capteurs + schéma corporel + attention limitée à 2
contenus + vérification des prédictions) → **ressenti** → **monde virtuel
différencié pendant le vécu** (zone mémoire qui rappelle avec la source,
zone projection qui simule des scénarios marqués « imaginé », zone miroir
qui représente soi et l'avatar) → **monologue intérieur** → **objectifs
des trois cerveaux** arbitrés → **action** (bloquée si elle enfreint la
morale du petit cerveau) → **conséquence** → **enregistrement**
(subconscient, source obligatoire vécu/imaginé/rêvé/information reçue,
niveau 1 avec tag temporaire, modulation de l'avatar du petit cerveau
pendant l'enregistrement, sans interruption du conscient, avec
effacement/reconstruction des états maintenus actifs) → **adaptation**
(apprentissage en trois zones à vitesses différentes, préférences,
ressentis futurs, compétences, identité, culpabilité réparable).

S'ajoutent : morale détaillée (négation et expressions idiomatiques
comprises, ex. « voler vers le sud » n'est pas un vol), péchés permis mais
culpabilité interne, décroissance de la culpabilité avec le temps et par
réparation, sommeil/rêves tissés des souvenirs (source « rêvé »)/
consolidation/rattrapage multi-jours, prédictions avec surprise,
export/import exacts de l'état avec somme de contrôle, indicateurs et
ablations par mécanisme.

## Implémentations de référence

| Fichier | Langage | État réel |
|---|---|---|
| `../boucle-fonctionnelle.js` (racine du dépôt) | JavaScript, moteur partagé navigateur + Node | Moteur de référence du contrat ci-dessus. |
| `noyau-conscience.js` | JavaScript | **Branché sur le moteur partagé** : sous Node, `require("../boucle-fonctionnelle.js")` relatif ; dans le navigateur, global `BoucleFonctionnelle` chargé avant ce fichier (il pose alors le global `NoyauConscience`) ; injection possible via `{ moteurBoucle }`. API historique inchangée ; méthodes ajoutées : `vivre`, `imaginer`, `recevoirInformation`, `reverBoucle`, `avancerTempsBoucle`, `controlerAvatarPetitCerveau`, `evaluerMoraleBoucle`, `reparerCulpabiliteBoucle`, `chercherSouvenirsBoucle`, `repondreBoucle`, `indicateursBoucle`, `ablationBoucle`, `exporterEtatBoucle`, `importerEtatBoucle`, état dans `this.boucleEtat`. Si le moteur est absent (fichier copié seul), l'API historique fonctionne et seules les méthodes de boucle lèvent une erreur explicite. **Branchement écrit dans cette passe, pas encore exécuté ici** : à valider dans la passe de tests locale complète (Node + navigateur) avant de le dire testé. |
| `boucle_fonctionnelle.py` | Python 3, bibliothèque standard seulement | **Implémenté et testé** : `python3 tests/noyaux-portables.test.py` → **52/52 vérifications**. Façade objet `BoucleFonctionnelle` + fonctions libres, état en dict JSON, somme de contrôle SHA-256 sur JSON canonique. |
| `boucle-fonctionnelle.hpp` | C++17, en-tête autonome, bibliothèque standard seulement | **Implémenté et testé** : `g++ -std=c++17 -Wall -Wextra -o /tmp/noyau-cpp-test tests/noyau-cpp-test.cpp && /tmp/noyau-cpp-test` → **48/48 vérifications**, sans avertissement. JSON canonique maison inclus ; somme de contrôle FNV-1a 64 bits (détection d'altération, pas cryptographique). |

Les anciens fichiers `noyau_conscience.py` et `noyau-conscience.cpp`
restent tels quels (architecture historique, démos 16/16 et 22/22
annoncées dans `README.md`) ; les deux nouveaux fichiers sont les
références de la boucle fonctionnelle, à côté d'eux, sans les remplacer
silencieusement.

### Limites des références (dites franchement)

- Compréhension **lexicale** (concepts, synonymes, motifs moraux), pas
  sémantique profonde ; monologue composé par règles depuis l'état réel.
- Les formats d'export portent le même nom (`boucle-fonctionnelle`) mais
  les schémas de champs diffèrent entre JS (camelCase), Python
  (snake_case) et C++ (snake_case partiel) : **l'import croisé entre
  langages n'est pas implémenté**. Chaque référence garantit son
  aller-retour exact dans son langage. Aligner les trois schémas sur
  celui du moteur JS est le prochain pas si l'échange inter-langages est
  voulu.
- Naissance en deux temps, discussions entre consciences et associations
  par pendules existent dans le moteur JS ; ils ne sont **pas encore
  portés** en Python/C++ (la réponse honnête et le rappel par source, si).
- Sommes de contrôle : SHA-256 en Python, FNV-1a en JS et C++ ; ce sont
  des détecteurs d'altération accidentelle, pas des signatures.

## Les 8 autres langages : à porter, pas vérifiés

Ces fichiers portent l'architecture historique des trois cerveaux mais
**pas encore la boucle fonctionnelle** ci-dessus. Leur état de test
historique est dans `README.md` ; pour la boucle, tout reste à faire et
rien n'est prétendu vérifié.

| Fichier | Langage | Ce qu'il faut porter | Notes propres au langage |
|---|---|---|---|
| `noyau-conscience.ts` | TypeScript | Le plus court chemin : typer la façade vers le moteur JS partagé (comme `noyau-conscience.js`), ou porter `boucle_fonctionnelle.py`. | Vérifier avec `tsc` strict quand il sera disponible ; l'exécution seule ne prouve pas les types. |
| `NoyauConscience.cs` | C# | Porter la boucle complète + export/import JSON canonique avec somme de contrôle. | `System.Text.Json` trie mal les clés par défaut : sérialiser dans un ordre fixe explicite. Sert aussi de base à `unity/`. |
| `NoyauConscience.java` | Java | Idem. | Aucun JSON dans la bibliothèque standard : écrire le mini-analyseur canonique comme en C++, ou assumer une dépendance. Sert aussi de base à `minecraft/`. |
| `noyau_conscience.rs` | Rust | Idem. | Sans crate externe, JSON canonique à écrire à la main ; avec `serde_json`, trier les clés (`BTreeMap`) pour la somme de contrôle. |
| `noyau_conscience.go` | Go | Idem. | `encoding/json` trie les clés des maps : JSON canonique direct, somme de contrôle facile. |
| `noyau-conscience.php` | PHP | Idem. | `ksort` récursif avant `json_encode` pour le canonique ; attention aux nombres entiers/flottants. |
| `noyau-conscience.lua` | Lua | Idem. | Pas de JSON standard : mini-sérialiseur canonique à inclure, comme en C++. Sert aussi de base à `garrys-mod/` (GLua) et `roblox/` (Luau), avec leurs limites propres. |
| `noyau_conscience.gd` | GDScript | Idem. | Classe `JSON` intégrée à Godot ; vérifier l'ordre des clés du dictionnaire avant somme de contrôle. Sert aussi de base à `godot/`. |

Critère d'acceptation pour chaque portage : les mêmes vérifications que
`tests/noyaux-portables.test.py` et `tests/noyau-cpp-test.cpp` (boucle
dans l'ordre, zones différenciées, sources jamais confondues, avatar sans
interruption puis effacé/reconstruit, morale avec exceptions, culpabilité
réparable et décroissante, apprentissage trois zones ordonné, attention
≤ 2, surprise de prédiction, rattrapage avec rêves marqués, aller-retour
exact + altération détectée, indicateurs honnêtes + ablations), exécutées
avec l'outil du langage, résultat écrit ici seulement après exécution.

## Extensions par jeu : à aligner, non testées dans les jeux

Aucune de ces extensions n'a été testée dans le vrai jeu correspondant
(aucun n'est sur la machine de travail). Elles portent l'architecture
historique ; l'alignement boucle consiste, pour chacune, à : brancher les
événements du jeu sur `vivre()` avec source « vecu » et capteurs du jeu,
exécuter l'action retenue seulement si elle n'est pas bloquée, rapporter
la conséquence réelle, avancer le temps du jeu par `avancerTemps()` au
chargement (rattrapage), et sauvegarder `exporterEtat()` dans le système
de sauvegarde du jeu.

| Dossier | Jeu / langage | État boucle | Point d'attention |
|---|---|---|---|
| `minecraft/` | Minecraft Fabric, Java | À porter (dépend du portage Java) | Sauvegarde dans les données du monde ; capteurs = position, santé, inventaire. |
| `unity/` | Unity, C# | À porter (dépend du portage C#) | `MonoBehaviour` : un cycle par événement, pas par frame ; sauvegarde `PlayerPrefs`/fichier. |
| `unreal-engine/` | Unreal, C++ | **Peut réutiliser `boucle-fonctionnelle.hpp`** tel quel dans le composant ; intégration non faite, non testée dans Unreal | Vérifier la compatibilité des en-têtes Unreal (macros, RTTI) à la compilation du plugin. |
| `godot/` | Godot 4, GDScript | À porter (dépend du portage GDScript) | Signaux Godot → événements ; `user://` pour l'export. |
| `roblox/` | Roblox, Luau | À porter (dépend du portage Lua/Luau) | DataStore pour l'export ; limites de taille à surveiller. |
| `rpg-maker/` | RPG Maker MZ, JavaScript | **Peut charger le moteur JS partagé** comme `noyau-conscience.js` ; branchement non fait, non testé dans RPG Maker | Ordre de chargement des plugins ; sauvegarde dans les variables du jeu ou fichier. |
| `garrys-mod/` | Garry's Mod, GLua | À porter (dépend du portage Lua) | GLua diffère de Lua standard (opérateurs, bibliothèques) : retester dans le jeu. |
| `skyrim-fallout/` | Skyrim/Fallout, Papyrus | À porter, **fortement limité par Papyrus** (pas de structures riches, pas de JSON) | Version réduite assumée : boucle simplifiée, état en variables de quête ; ne pas prétendre l'équivalence. |

## Types d'extensions (`extension-de-conscience/`)

| Dossier | Type | État boucle |
|---|---|---|
| `bibliotheque-module/` | Bibliothèque/module JS (`.mjs` + types) | À brancher sur le moteur partagé et réexporter les méthodes de boucle ; types à mettre à jour. Non refait dans cette passe. |
| `serveur-api/` | Serveur/API | À brancher : un état de boucle par conscience servie, `vivre()` par requête d'événement, export en réponse de sauvegarde. Non refait ici. |
| `format-echange-json/` | Format d'échange JSON + schéma | Le schéma décrit l'ancien format ; à aligner sur le paquet `{format, version, somme_controle, etat}` et à versionner. Non refait ici. |
| `ligne-de-commande/` | CLI | À brancher sur le moteur partagé (vivre, avancer, exporter/importer). Non refait ici. |
| `navigateur/` | Extension navigateur | À brancher : charger `boucle-fonctionnelle.js` avant le noyau dans le popup/background. Non testée dans un vrai navigateur. |
| `extensions.json` | Catalogue | À mettre à jour avec `boucle_fonctionnelle.py`, `boucle-fonctionnelle.hpp` et leurs tests ; non modifié dans cette passe pour éviter de désynchroniser les compteurs annoncés ailleurs. |

## Tests livrés dans cette passe

- `tests/noyaux-portables.test.py` — 52/52 (exécuté, Python 3).
- `tests/noyau-cpp-test.cpp` — 48/48 (compilé `g++ -std=c++17 -Wall
  -Wextra`, exécuté).
- Branchement JS de `noyau-conscience.js` — écrit, **à exécuter** dans la
  validation locale complète (Node : `require` relatif ; navigateur :
  ordre des scripts et global) avant toute annonce « testé ».
