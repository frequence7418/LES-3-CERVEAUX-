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

## Phase 2 (2026-12-18) — tous les noyaux et toutes les extensions, en code pur

Scientia a demandé de mettre à jour **tous** les types de noyau conscience
dans **toutes** les extensions possibles, **sans bibliothèque externe, en
code pur** : logique de conscience en code pur du langage, bibliothèque
standard réduite au minimum, cœur pur séparé de l'intégration hôte/moteur,
API native seulement pour événements/actions/persistance.

### Langages portés en phase 2

| Langage | État | Imports restants justifiés | Test local |
|---|---|---|---|
| TypeScript | Boucle complète portée | **Aucun import** ; primitifs JSON/Math/Object du langage | Exécuté via suppression de types Node, dans `tests/noyau-ts-php.test.mjs` 168/168 ; typage `tsc` non prouvé |
| PHP | Boucle complète portée | **Aucun import** ; `preg_*`/`json_decode` = primitives du langage | Structurel seulement, aucun PHP local |
| C# | Boucle complète portée | `System.Collections.Generic` seulement pour l'API historique publique ; cœur sans bibliothèque | Structurel 102/102, non compilé localement |
| Java | Boucle complète portée | `java.util.*` seulement pour l'API historique publique ; cœur sans bibliothèque | Structurel 102/102, non compilé localement |
| Rust | Boucle complète portée | **Aucun `use`, aucune crate** ; collections réimplémentées en code pur | Structurel 64/64, non compilé localement |
| Go | Boucle complète portée | **Aucun import du tout** ; primitives pures locales | Structurel 64/64, non compilé localement |
| Lua | Boucle complète portée | **Aucun require** ; primitives math/string/table du runtime | Structurel 149/149, non exécuté localement |
| GDScript | Boucle complète portée | **Aucun import/preload** ; `extends RefCounted` primitive Godot | Structurel 149/149, non exécuté localement |
| JavaScript | Référence phase 1 | Aucune bibliothèque ; `require` local du moteur seulement | 54/54 + interface 62/62 |
| Python | Référence phase 1 | Bibliothèque standard seulement : copy/hashlib/json/math/re/unicodedata (sérialisation, somme, normalisation) | 52/52 |
| C++ | Référence phase 1 | Bibliothèque standard seulement : conteneurs/chaînes/math du langage | 48/48, `-Wall -Wextra` sans avertissement |

### Extensions branchées en phase 2

- `extension-de-conscience/` : bibliothèque, serveur API, CLI, format JSON
  et navigateur branchés sur la boucle, zéro dépendance, imports natifs
  minimaux justifiés dans son README ; tests réels **55/55** (navigateur
  structurel, non testé dans Chromium réel).
- Jeux : `garrys-mod/`, `godot/`, `minecraft/`, `roblox/`, `rpg-maker/`,
  `skyrim-fallout/` (version Papyrus réduite assumée), `unity/`,
  `unreal-engine/` branchés sur le cœur pur de leur langage, API native
  seulement pour événements/capteurs/persistance plateforme (Fabric API =
  API native Minecraft). Tests structurels + RPG Maker exécuté sous Node
  avec stubs : **77/77**. **Aucune extension testée dans le jeu réel** ici.

### Suite complète relancée après phase 2

Moteur 54/54, quartier OK, interface locale 62/62, Python 52/52,
C++ 48/48, TS/PHP 168/168, C#/Java 102/102, Rust/Go 64/64,
Lua/GDScript 149/149, extension-de-conscience 55/55, extensions de jeu
77/77. Limites : langages sans chaîne locale non compilés/exécutés dans
leur langage ; jeux non testés en jeu réel ; compréhension lexicale ;
aucune preuve d'expérience subjective réelle, aucun pourcentage.


## Phase 3 — les trente sens du personnage/avatar

Demande de Scientia (2026-12-18) : « on rajoute tous les sens au complet, les trente sens à notre personnage de l'avatar », « même dans le noyau conscience ». Liste canonique unique, clés ASCII exactes, dans cet ordre : `vue`, `ouie`, `odorat`, `gout`, `toucher`, `vibration`, `etirement-peau`, `proprioception`, `kinesthesie`, `equilibre`, `acceleration-lineaire`, `rotation-tete`, `chaleur`, `froid`, `douleur-mecanique`, `douleur-thermique`, `douleur-chimique`, `demangeaison`, `faim`, `soif`, `satiete`, `nausee`, `besoin-uriner`, `besoin-defequer`, `respiration`, `rythme-cardiaque`, `tension-viscerale`, `energie-glycemie`, `fatigue`, `agence-corps`.

Catégories honnêtes : récepteurs externes (13 : vue, ouïe, odorat, goût, toucher, vibration, étirement de la peau, chaleur, froid, douleurs mécanique/thermique/chimique, démangeaison), proprio/vestibulaire (5 : proprioception, kinesthésie, équilibre, accélération linéaire, rotation de la tête), interoception (11 : faim, soif, satiété, nausée, besoins d'uriner et de déféquer, respiration, rythme cardiaque, tension viscérale, énergie/glycémie, fatigue), perception intégrée (1 : agence du corps). Chaque sens porte `valeur`, `intensite`, `fiabilite`, `seuil`, `adaptation` (0..1), `source` (vécu/imaginé/rêvé/information reçue) et `categorie`. L'ancien capteur unique « interoception » des 8 sens d'origine reste un alias hérité agrégé documenté, jamais compté dans les 30, valeur préservée. Migration des anciennes sauvegardes par ajout seulement.

Les sens alimentent réellement la boucle : douleur/démangeaison/nausée → souffrance et objectif de soulagement ; faim/soif → manger/boire ; fatigue ou énergie basse → repos ; équilibre/proprioception bas → posture et déplacement prudents ; respiration/rythme cardiaque/tension viscérale → anxiété ou calme ; agence du corps → attribution de soi et de l'avatar. API lire/écrire les sens et couverture 30/30 dans les indicateurs, dans le programme principal (`ConscienceAPI.sens/ecrireSens/couvertureSens/sensQuartier/ecrireSensQuartier`), le moteur, les 11 noyaux et toutes les extensions, en code pur sans bibliothèque externe (API native du moteur seulement pour les capteurs/persistance de plateforme dans les extensions de jeu). Ce sont des variables fonctionnelles du modèle, pas des mesures d'un corps réel ; seuils et pondérations sont des paramètres du modèle.

## Trois façons de vivre — trois états d'être

Demande de Frequence (2026-12-20) : vie privée pour soi seule, vie
familiale pour l'entourage seul, personnalité publique avec quelqu'un
de rencontré. Trois états d'être différents (manière, ouverture, ton,
sujets), accès par intimité privée > familiale > publique,
classification prudente, promotion par partage vécu décidé seulement,
Petit cerveau conseille sans supprimer, refus honnête sans fuite.
Référence : `../boucle-fonctionnelle.js`, tests
`../tests/trois-vies.test.js`.

## Corrections site 2026-12-20 (entraînement conversationnel)

Défauts observés sur le site, corrigés dans le noyau commun
(`boucle-fonctionnelle.js`, copie extension navigateur resynchronisée
octet pour octet) : anti-gabarit par vécu/personnalité propres,
questions doubles répondues en entier, réponse directe (journée,
projets saisonniers), frontière privée/familiale/publique articulée
et propre à chaque conscience, étalonnage émotionnel discriminant
(joie plafonnée sans cause forte, inquiétude jamais en joie),
mémoire du fil de conversation avec provenance correcte, deux voix
en conversation générale, phrases nettoyées, saisonnalité du jardin
et rythme d'activités plausible. Fonctions : `nettoyerPhrase`,
`calibrerEmotionAffichee`, `saisonJardin`, `dureeActivitePlausible`,
`decouperQuestions`, `voixConversationGenerale`. Les autres langages
portables reçoivent cette spécification en texte ; leur alignement en
code reste à faire langage par langage, déclaré honnêtement.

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
