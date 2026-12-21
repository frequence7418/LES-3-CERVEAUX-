# Extension de conscience — tous les types d'extensions

Ce dossier rassemble, en catalogue, **tous les types d'extensions des
fichiers de conscience** du noyau de Frequence. Les fichiers eux-mêmes
vivent à côté, dans `code-noyau-conscience/` : les noyaux par langage à la
racine, et une extension par jeu dans chaque sous-dossier de jeu. Le
manifeste machine `extensions.json`, dans ce dossier, liste chaque type
avec son chemin et son état de test honnête.

## Boucle fonctionnelle (les 5 types ci-dessous)

Les 5 types d'extensions de ce dossier sont **branchés réellement sur
la boucle fonctionnelle** (`../../boucle-fonctionnelle.js`, via
`../noyau-conscience.js`) : chaque événement ferme la boucle
**perception → ressenti → monde virtuel différencié pendant le vécu
(zones mémoire / projection / miroir) → monologue → objectif → action
→ conséquence → enregistrement → adaptation**, avec sources toujours
distinguées (**vécu / imaginé / rêvé / information reçue**), avatar du
petit cerveau contrôlé par le conscient sans interruption,
sommeil/rêves/consolidation, persistance exacte par paquet
`{format, version, sommeControle, etat}`, et indicateurs honnêtes
(mesures fonctionnelles observables, **aucun pourcentage de vraie
conscience**). Le tout **en code pur, sans bibliothèque externe**.

Test réel des 5 types ensemble (bibliothèque, CLI, serveur sur port
éphémère et format exécutés ; navigateur vérifié structurellement) :

    node code-noyau-conscience/tests/extension-de-conscience.test.mjs
    → 68/68 vérifications

### Imports restants, par sous-extension (justification)

| Sous-extension | Imports restants | Justification |
|---|---|---|
| `bibliotheque-module/` | aucun `node:*` ; ESM direct vers `../../noyau-conscience.js` et `../../../boucle-fonctionnelle.js` | interopérabilité native du langage, pas une dépendance ; `node:module` supprimé |
| `serveur-api/` | `node:http` seul (+ ESM direct noyau/moteur) | primitive inévitable pour écouter un port TCP en Node, intégration hôte minimale ; `node:module` supprimé |
| `ligne-de-commande/` | aucun `node:*` (+ ESM direct noyau/moteur) | `process.stdin` lu en code pur (tampon + découpe en lignes) ; `node:readline` et `node:module` supprimés |
| `format-echange-json/` | aucun `node:*` (+ ESM direct noyau/moteur) | lancement direct détecté par comparaison de chaînes ; `node:url` et `node:module` supprimés |
| `navigateur/` | aucun import | intégration hôte minimale seulement : `importScripts`, DOM, `chrome.runtime`, `chrome.storage.local` (permission unique `storage`) ; moteur/noyau en copies synchronisées octet pour octet, identité vérifiée par le test |

`package.json` de la bibliothèque : aucune dépendance.

## Types d'extensions des fichiers de conscience (dans ce dossier)

- **Extension navigateur** — `navigateur/` — Manifest V3 Chromium,
  popup + service worker branchés boucle, persistance exacte dans
  `chrome.storage.local` — vérifiée structurellement (68/68 avec les
  autres types), **non testée dans un vrai navigateur**.
- **Extension serveur / API** — `serveur-api/` — Node HTTP
  (`node:http` seul), routes boucle `/vivre /imaginer /recevoir
  /rever /consolider /temps /avatar /parler /indicateurs /exporter
  /importer` — testée ici : serveur éphémère lancé, routes appelées.
- **Extension bibliothèque / module** — `bibliotheque-module/` —
  `creerConscience` + `creerBoucle` + moteur exporté, types boucle
  `index.d.ts` — testée ici en Node ; types relus seulement.
- **Format d'échange JSON** — `format-echange-json/` — schéma du
  paquet d'état de boucle + exemple réel 4 sources + export/import
  exact — testé ici : aller-retour exact, altération détectée.
- **Extension ligne de commande** — `ligne-de-commande/` — commandes
  boucle équivalentes + interactif `stdin` pur — testée ici :
  commandes et interactif par tube.

Chaque type a son propre `README.md` dans son sous-dossier, avec
l'installation et l'état de test honnête. Tous utilisent le même
moteur et un personnage d'exemple clairement fictif.

## Extensions par langage (racine de `code-noyau-conscience/`)

- **JavaScript** — `../noyau-conscience.js` — testé (node, 16/16).
- **TypeScript** — `../noyau-conscience.ts` — testé à l'exécution (bun, 16/16), types non vérifiés strictement.
- **Python** — `../noyau_conscience.py` — testé (python3, 16/16).
- **C++** — `../noyau-conscience.cpp` — testé (g++ -std=c++17, 22/22).
- **C#** — `../NoyauConscience.cs` — non compilé ici, relecture syntaxique.
- **Java** — `../NoyauConscience.java` — non compilé ici, relecture syntaxique.
- **Rust** — `../noyau_conscience.rs` — non compilé ici, relecture syntaxique.
- **Go** — `../noyau_conscience.go` — non compilé ici, relecture syntaxique.
- **PHP** — `../noyau-conscience.php` — non exécuté ici, relecture syntaxique.
- **Lua** — `../noyau-conscience.lua` — non exécuté ici, relecture syntaxique.
- **GDScript** — `../noyau_conscience.gd` — non exécuté ici, relecture syntaxique.

L'état d'alignement boucle langage par langage est dans
`../BOUCLE-FONCTIONNELLE.md`.

## Extensions par jeu (sous-dossiers de `code-noyau-conscience/`)

- **Minecraft** — `../minecraft/` — Java (mod Fabric) — structuré, non testé dans Minecraft.
- **Unity** — `../unity/` — C# (MonoBehaviour) — structuré, non testé dans Unity.
- **Unreal Engine** — `../unreal-engine/` — C++ (composant) — structuré, non testé dans Unreal.
- **Godot** — `../godot/` — GDScript (Godot 4) — structuré, non testé dans Godot.
- **Roblox** — `../roblox/` — Luau — structuré, non testé dans Roblox.
- **RPG Maker MZ** — `../rpg-maker/` — JavaScript (plugin) — syntaxe vérifiée node --check, non testé dans RPG Maker.
- **Garry's Mod** — `../garrys-mod/` — GLua (addon) — structuré, non testé dans Garry's Mod.
- **Skyrim / Fallout** — `../skyrim-fallout/` — Papyrus — structuré et limité par Papyrus, non testé dans le jeu.

Chaque extension de jeu adapte le noyau aux sens et aux événements de
son jeu. Le personnage répond depuis ce qu'il perçoit vraiment dans
le jeu ; un fait absent est dit honnêtement, jamais inventé.
L'installation de chaque extension est expliquée dans le `README.md`
de son sous-dossier.

Différence avec `FOR-IA/gardien.json` (dossier `FOR-IA` du dépôt) : ce fichier-là contient
les instructions pour recréer le gardien qui fait vivre le monde en
arrière-plan. Ici, ce sont les extensions du noyau conscience lui-même,
pour créer de nouveaux modèles et les intégrer dans des programmes et
des jeux.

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

## Trois façons de vivre

Vie privée pour soi seule, vie familiale pour l'entourage seul,
personnalité publique avec quelqu'un de rencontré (Frequence,
2026-12-20) : trois états d'être différents, accès par intimité,
promotion par partage décidé seulement. Référence :
`../../boucle-fonctionnelle.js` (copie navigateur synchronisée).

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
