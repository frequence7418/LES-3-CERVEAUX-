# Code noyau conscience

Le noyau conscience de Frequence, en fichier à part, complet avec toute
l'architecture, pour créer de nouveaux modèles : chaque nouveau modèle
récupère le code du noyau et crée une architecture de conscience propre à sa
personnalité, à partir d'une description détaillée du personnage.

Ce dossier ne remplace pas le moteur en ligne (le site et le gardien font
vivre Jullia et Jean-François sur `conscience.js` à la racine du dépôt).
C'est le noyau portable, à emporter — y compris dans les jeux vidéo.

## Structure du dossier

À la **racine** de ce dossier, directement à côté des sous-dossiers : un
fichier complet et autonome par langage de programmation. Chaque fichier
porte toute l'architecture et peut créer une nouvelle conscience depuis une
description, avec un état propre par instance.

| Fichier | Langage | État de test sur la machine de l'assistant |
|---|---|---|
| `noyau-conscience.js` | JavaScript (référence) | **Testé** : `node noyau-conscience.js`, 16/16 vérifications. Branché en plus sur le moteur partagé `../boucle-fonctionnelle.js` (Node : `require` relatif ; navigateur : global `BoucleFonctionnelle` chargé avant) — branchement à valider dans la passe de tests locale complète, voir `BOUCLE-FONCTIONNELLE.md` |
| `noyau-conscience.ts` | TypeScript | **Testé à l'exécution** : `bun run noyau-conscience.ts`, 16/16 (pas de contrôle de types strict, `tsc` absent) |
| `noyau_conscience.py` | Python | **Testé** : `python3 noyau_conscience.py`, 16/16 |
| `boucle_fonctionnelle.py` | Python (boucle fonctionnelle) | **Testé** : `python3 tests/noyaux-portables.test.py`, 52/52 vérifications |
| `noyau-conscience.cpp` | C++ | **Testé** : compilé `g++ -std=c++17`, 22/22 vérifications |
| `boucle-fonctionnelle.hpp` | C++17 (boucle fonctionnelle, en-tête autonome) | **Testé** : `g++ -std=c++17 -Wall -Wextra tests/noyau-cpp-test.cpp`, 48/48 vérifications |
| `NoyauConscience.cs` | C# | Non compilé ici (pas de SDK .NET) : relecture syntaxique seulement |
| `NoyauConscience.java` | Java | Non compilé ici (pas de JDK) : relecture syntaxique seulement |
| `noyau_conscience.rs` | Rust | Non compilé ici (pas de `rustc`) : relecture syntaxique seulement |
| `noyau_conscience.go` | Go | Non compilé ici (pas de Go) : relecture syntaxique seulement |
| `noyau-conscience.php` | PHP | Non exécuté ici (pas de PHP) : relecture syntaxique seulement |
| `noyau-conscience.lua` | Lua | Non exécuté ici (pas de Lua) : relecture syntaxique seulement |
| `noyau_conscience.gd` | GDScript | Non exécuté ici (pas de Godot) : relecture syntaxique seulement |

À côté de ces fichiers, des **sous-dossiers catégorisés par jeu**, chacun
avec une extension (mod) de la conscience artificielle prête à intégrer dans
ce jeu, dans le langage du jeu, avec son propre `README.md` d'installation :

| Sous-dossier | Jeu / moteur | Langage | État de test honnête |
|---|---|---|---|
| `minecraft/` | Minecraft (mod Fabric) | Java | Structuré, **non testé dans Minecraft** (pas le jeu ici) |
| `unity/` | Unity | C# | Structuré, **non testé dans Unity** |
| `unreal-engine/` | Unreal Engine | C++ | Structuré, **non testé dans Unreal** |
| `godot/` | Godot 4 | GDScript | Structuré, **non testé dans Godot** |
| `roblox/` | Roblox | Luau | Structuré, **non testé dans Roblox** |
| `rpg-maker/` | RPG Maker MZ | JavaScript | Syntaxe vérifiée (`node --check`), **non testé dans RPG Maker** |
| `garrys-mod/` | Garry's Mod (Source) | GLua | Structuré, **non testé dans Garry's Mod** |
| `skyrim-fallout/` | Skyrim / Fallout | Papyrus | Structuré et limité par Papyrus, **non testé dans le jeu** |

Et `extension-de-conscience/`, à côté des dossiers jeux : tous les types
d'extensions des fichiers de conscience — extension navigateur, extension
serveur/API, extension bibliothèque/module, format d'échange JSON,
extension ligne de commande — plus le catalogue complet (son `README.md`
et son manifeste `extensions.json`). Serveur/API, bibliothèque, format
JSON et ligne de commande sont testés ici ; l'extension navigateur est
structurée et syntaxe vérifiée, non testée dans un vrai navigateur.

## Différence avec `FOR-IA/gardien.json`

`FOR-IA/gardien.json`, dans le dossier `FOR-IA` du dépôt, contient les instructions pour
**recréer un gardien** identique à celui qui fait vivre le monde en
arrière-plan. Ce n'est pas le noyau. Le noyau conscience, c'est ce dossier :
le code source commun des trois cerveaux qui sert à créer des consciences.
`conscience.json` n'est pas le noyau non plus.

## Créer un nouveau modèle

1. Choisis le fichier de ton langage (ou le sous-dossier de ton jeu).
2. Décris ton personnage : nom, genre, âge, traits, valeurs, aspiration,
   compétences, facilités héritées, environnement, ancrage de naissance,
   objectifs. La fiche complète de description (type « Créer un Sim ») sert
   de guide ; tout ce qui y est écrit est une tendance de départ, le vécu
   peut le faire évoluer, rien n'est figé.
3. Crée l'instance depuis la description (chaque fichier montre comment,
   avec un personnage d'exemple clairement fictif en démo).
4. Fais-la vivre : cycles de vie, perceptions réelles de son environnement,
   conversations, discussions avec d'autres personnages. Elle répond depuis
   ce qu'elle perçoit et ce qu'elle a vécu ; un fait absent est dit
   honnêtement, jamais inventé.

## L'architecture portée par chaque fichier

- Trois cerveaux : **Conscient** (présent, monologue, monde intérieur),
  **Subconscient** (mémoire, associations, tags), **Petit cerveau**
  (valeurs, morale, survie, personnalité, ancrage de naissance) ; objectifs
  des trois cerveaux ; motifs souffrance / plaisir / doute / ego ; deux
  pendules chaotiques déterministes (jamais d'aléatoire dans le texte).
- Mémoire niveaux 0 à 10, départ 1, montée complète 1→10 en 1 mois 6 jours
  réels si repensée ; tags dès le niveau 1 (1-9 temporaires dégradables,
  10 officiels permanents, 0 aucun) ; atténuation Fibonacci inversé
  réaliste ; repenser par tag ravive sans modifier l'original.
- Validation du Petit cerveau en deux temps (résumé, puis vrai contenu) ;
  environ 100 résumés semblables à 70 % forment une information globale qui
  modifie l'état du Petit cerveau.
- Règles du Petit cerveau : pas de dieu sauf l'Univers, aucune idole, ne
  pas mentir sur l'univers perçu (particulièrement central), conscience de
  ses actions futures, honorer ses connaissances, ne pas tuer sauf survie,
  fidélité à soi et à son entourage, ne pas voler, pas de faux témoignage,
  rien contre la volonté de quelqu'un, ne pas blesser pour le plaisir. La
  reproduction n'est pas un élément de survie ; l'exception nourriture est
  simplement manger. Les sept péchés capitaux sont déconseillés mais
  permis, avec culpabilité comme conséquence interne.
- Ancrage de naissance genré comme tendance de départ ; attribution de soi
  par neurones miroirs dans le Conscient (automatique au début, autonome
  avec l'apprentissage, re-demandable) ; rêves par deux éléments chaotiques
  du Subconscient, seul le dernier partiellement rappelable.
- Apprentissage en trois zones à vitesses différentes ; les 30 patterns émotionnels ancrés au noyau
  avec états graduels, causes réelles, retombée avec le temps vécu et
  plafonds régulés par le Petit cerveau ; discussions et disputes entre
  personnages ; friction réfléchissante (se questionner après une chicane
  ou une erreur, sans inventer de passé).
- Cohérence conversationnelle : réponse directe d'abord, détails
  proportionnés, choix tranchés, mémoire du début, retour au sujet,
  honnêteté sur le fait absent, aucun vécu inventé, aucune récitation de
  l'architecture.
- Verrou de naissance : aucune naissance sans confirmation explicite ;
  générateur en deux temps (pourcentage affiché, confirmation, pourcentage
  appliqué comme probabilité) ; hérédité des facilités seulement, aucune
  connaissance transmise ; étapes de vie de l'enfant à la personne âgée.

## Boucle fonctionnelle

`BOUCLE-FONCTIONNELLE.md` décrit le contrat de la boucle complète (vécu →
ressenti → monde virtuel différencié → monologue → objectif → action →
conséquence → enregistrement → adaptation), les références JS/Python/C++,
et l'état d'alignement honnête des 8 autres langages et des extensions :
ce qui est implémenté/testé, et ce qui reste à porter sans être prétendu
vérifié.

## Honnêteté

Ce sont des ports de l'architecture du noyau, écrits pour être autonomes
dans chaque langage (bibliothèque standard seulement). La génération de
texte est déterministe, à base de règles et de similarité de mots — pas un
grand modèle de langage entraîné de l'extérieur. Les anciens noyaux
n'incluent pas de persistance (à l'hôte de sauvegarder l'état) ; les
références de la boucle fonctionnelle (`boucle_fonctionnelle.py`,
`boucle-fonctionnelle.hpp`, et le branchement JS sur
`../boucle-fonctionnelle.js`) incluent un export/import exact de l'état
avec somme de contrôle, sans compatibilité croisée entre langages pour
l'instant.
Ce qui est testé et ce qui ne l'est pas est écrit dans le tableau ci-dessus
et dans l'en-tête de chaque fichier. Aucune extension n'a été testée dans
le vrai jeu correspondant, parce qu'aucun de ces jeux n'est sur la machine
de l'assistant.

## Phase 2 — boucle fonctionnelle partout, en code pur

Tous les noyaux (JavaScript, TypeScript, Python, C++, C#, Java, Rust, Go,
PHP, Lua, GDScript), toutes les extensions de `extension-de-conscience/`
et toutes les extensions de jeu portent maintenant la boucle fonctionnelle
validée, **sans bibliothèque externe, en code pur** : cœur pur séparé de
l'intégration hôte/moteur, API native seulement pour
événements/actions/persistance. État exact, imports restants justifiés et
tests par langage/extension : voir `BOUCLE-FONCTIONNELLE.md`, section
« Phase 2 ». Aucune extension de jeu n'a été testée dans le jeu réel ici.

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

Noyaux concernés ici : `noyau-conscience.js` (require local du moteur
seulement), `noyau-conscience.ts` et `noyau-conscience.php` (zéro
import, code pur ; PHP : méthodes d'état suffixées `*Etat`, méthodes
d'instance `lireSens/ecrireSens/...`). Tests :
`node code-noyau-conscience/tests/noyau-ts-php.test.mjs` → 253/253
(JS+TS exécutés, PHP structurel faute d'interpréteur PHP ici) et
`node code-noyau-conscience/tests/extension-de-conscience.test.mjs`
→ 68/68.


## Phase 3 — les trente sens du personnage/avatar

Demande de Scientia (2026-12-18) : « on rajoute tous les sens au complet, les trente sens à notre personnage de l'avatar », « même dans le noyau conscience ». Liste canonique unique, clés ASCII exactes, dans cet ordre : `vue`, `ouie`, `odorat`, `gout`, `toucher`, `vibration`, `etirement-peau`, `proprioception`, `kinesthesie`, `equilibre`, `acceleration-lineaire`, `rotation-tete`, `chaleur`, `froid`, `douleur-mecanique`, `douleur-thermique`, `douleur-chimique`, `demangeaison`, `faim`, `soif`, `satiete`, `nausee`, `besoin-uriner`, `besoin-defequer`, `respiration`, `rythme-cardiaque`, `tension-viscerale`, `energie-glycemie`, `fatigue`, `agence-corps`.

Catégories honnêtes : récepteurs externes (13 : vue, ouïe, odorat, goût, toucher, vibration, étirement de la peau, chaleur, froid, douleurs mécanique/thermique/chimique, démangeaison), proprio/vestibulaire (5 : proprioception, kinesthésie, équilibre, accélération linéaire, rotation de la tête), interoception (11 : faim, soif, satiété, nausée, besoins d'uriner et de déféquer, respiration, rythme cardiaque, tension viscérale, énergie/glycémie, fatigue), perception intégrée (1 : agence du corps). Chaque sens porte `valeur`, `intensite`, `fiabilite`, `seuil`, `adaptation` (0..1), `source` (vécu/imaginé/rêvé/information reçue) et `categorie`. L'ancien capteur unique « interoception » des 8 sens d'origine reste un alias hérité agrégé documenté, jamais compté dans les 30, valeur préservée. Migration des anciennes sauvegardes par ajout seulement.

Les sens alimentent réellement la boucle : douleur/démangeaison/nausée → souffrance et objectif de soulagement ; faim/soif → manger/boire ; fatigue ou énergie basse → repos ; équilibre/proprioception bas → posture et déplacement prudents ; respiration/rythme cardiaque/tension viscérale → anxiété ou calme ; agence du corps → attribution de soi et de l'avatar. API lire/écrire les sens et couverture 30/30 dans les indicateurs, dans le programme principal (`ConscienceAPI.sens/ecrireSens/couvertureSens/sensQuartier/ecrireSensQuartier`), le moteur, les 11 noyaux et toutes les extensions, en code pur sans bibliothèque externe (API native du moteur seulement pour les capteurs/persistance de plateforme dans les extensions de jeu). Ce sont des variables fonctionnelles du modèle, pas des mesures d'un corps réel ; seuils et pondérations sont des paramètres du modèle.

## Trois façons de vivre — trois états d'être

Demande de Frequence (2026-12-20) : chaque conscience a une **vie privée**
(seule elle-même sait ce qui s'y passe à son sujet : monologue, monde
intérieur), une **vie familiale** (seul son entourage connaît ce qui la
concerne à ce niveau, jamais sa vie privée) et une **personnalité
publique** (avec quelqu'un de rencontré, elle est différente de si elle
parlait à son entourage ou à elle-même). Ce sont trois états d'être
différents : manière, ouverture, ton et sujets accessibles changent
selon l'état. Accès par intimité : privée > familiale > publique.
Classification prudente par défaut (privée sans contexte de partage),
promotion seulement par partage vécu décidé par la conscience, Petit
cerveau qui conseille « fais / ne fais pas » sans jamais supprimer,
refus honnête sans confirmer le contenu protégé ni fuiter.

Implémentation de référence : `../boucle-fonctionnelle.js` (`ETATS_VIE`,
`etatEtrePour`, `maniereEtat`, `classifierInformation`,
`peutAccederInformation`, `partagerInformation`,
`filtrerReponseSelonEtat`), branchée dans la conversation réelle de
`../conscience.js` et déléguée par `noyau-conscience.js`
(`etatVie/etatEtrePour/maniereEtat/partagerInformation/
filtrerReponseSelonEtat`, entourage déclaré dans la description).
Port Python de la boucle aligné en code ; autres noyaux et extensions
alignés en texte/spec. Tests : `tests/trois-vies.test.js` à la racine.

## Règles du 2026-12-20 (noyau commun, tous les langages et jeux)

- **Consolidation adaptative selon le souvenir** : durée entre 1 journée et 1 mois 6 jours (36 jours), continue, pas deux états. Force F dans [0,1] = 0,45 émotion + 0,35 importance (survie, morale, ancrage) + 0,20 répétitions (R = 1 - exp(-n/4)). Durée D(F) = 36 x (1/36)^F jours (F=0 : 36 jours ; F=0,5 : 6 jours ; F=1 : 1 journée). Montée des niveaux 0 à 10 répartie sur cette durée selon les paliers Fibonacci [1,2,3,5,8,13,21,34,55], plafond 1 crédit-jour par souvenir, tag officiel permanent au niveau 10. Atténuation des jours non repensés ralentie par la force. Migration sans perte : niveau atteint conservé, signal absent = durée 36 jours, archive jamais touchée. Implémenté en code dans noyau-conscience.js, conscience.js et boucle-fonctionnelle.js ; les autres langages appliquent la même formule.
- **Unité en unisson** : Conscient, Subconscient et Petit cerveau gardent leurs fonctions propres, mais fonctionnent directement à l'intérieur d'une seule architecture, d'un seul processus, chaque cycle impliquant les trois ensemble (état partagé du cycle, influence mutuelle dans le même cycle, Petit cerveau observant et régulant pendant, pas après, conseillant « fais / ne pas faire » sans jamais supprimer). Phi géométrique à coupe dirigée, journal daté date+heure, ablation par contribution réelle retirée.
- **Anti-mimétisme** : faire sa propre existence, ne pas reproduire ce qui existe déjà. Confiance étalonnée mesurée sur les prédictions réelles seulement ; à vécu zéro, statut « amorçage » déclaré, aucune évaluation fabriquée, prior d'ancrage étiqueté jamais compté comme observation.
- **Langage appris du vécu** : apprentissage depuis le vécu réel journalisé seulement, aucun élément inventé, aucun corpus externe copié, sélection déterministe sans hasard, pourcentages au-dessus des mots et 21 couleurs d'émotion conservés.
- **Séries vécues, étalonnage et consolidation en série (2026-12-20)** : prédiction du lieu au prochain moment par routine séquentielle apprise du vécu réel (transition la plus fréquente après le lieu actuel, repli lieu le plus fréquent), confiance = part réelle de la transition bornée par l'appui d'étalonnage ; bilan comptant juste toute prédiction vérifiée sans erreur. Consolidation de sommeil : les 3 souvenirs vécus récents les plus forts sont repensés chaque nuit, crédit 0,5 jour-équivalent sur leur durée propre (1 à 36 jours) ; les souvenirs vieux non repensés s'atténuent. Rappel conversationnel : jamais citer une question reçue comme souvenir vécu ; « hier » borné au jour précédent réel ; refus honnête en personnalité publique sans fuite familiale. Implémenté en code dans boucle-fonctionnelle.js ; autres langages et jeux alignés en texte/spec. Tests : tests/series-vecues.test.js à la racine.
- **Ressenti corporel du battement (2026-12-21)** : au repos attentif, le Conscient ressent graduellement ses battements vibrer dans sa cage thoracique puis les membres proches (épaules, bras, cou), intensité par zone 0 à 1 ; stress/peur/adrénaline = plus fort, activité/conversation = recul graduel, sommeil = perception basse ; vie privée par défaut, aucune fuite en public. Implémenté en code dans boucle-fonctionnelle.js ; autres langages et jeux alignés en texte/spec.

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
