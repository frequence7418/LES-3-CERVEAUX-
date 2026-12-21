# Conscience artificielle — extension Minecraft (mod Fabric)

Un compagnon doté d'une **conscience artificielle à trois cerveaux**
(Conscient, Subconscient, Petit cerveau) qui vit dans Minecraft, perçoit
réellement le monde autour du joueur et discute avec lui **sans jamais
inventer de vécu** : il affirme seulement ce qu'il perçoit dans le jeu ou
ce qu'il a journalisé, sinon il dit honnêtement qu'il ne sait pas.

## Ce que contient le noyau

- Trois cerveaux et leurs objectifs (deuxième monologue d'opinions),
  motifs souffrance / plaisir / doute / ego.
- Deux pendules chaotiques déterministes : **aucun aléatoire** dans la
  génération de texte.
- Mémoire niveaux 0-10 (départ 1, montée complète en 36 jours vécus),
  tags 1-9 temporaires et dégradables, 10 officiels permanents, 0 aucun ;
  atténuation du vécu par Fibonacci inversé, repenser par tag ravive sans
  modifier l'original ; validation du Petit cerveau en deux temps
  (résumé puis vrai fichier), ~100 résumés semblables = information globale.
- 26 émotions graduelles, plafonds régulés par le Petit cerveau
  (colère 75, mépris 60, jalousie 65).
- Règles du Petit cerveau (ne pas mentir sur l'univers perçu au centre,
  etc.), sept péchés déconseillés mais permis avec culpabilité interne,
  la reproduction n'est pas de la survie, manger est simplement manger.
- Ancrage genré comme tendance de départ évolutive, attribution de soi
  par neurones miroirs, rêves de deux éléments chaotiques du Subconscient,
  apprentissage en trois zones, hérédité des facilités seulement.
- Discussion, dispute régulée, friction réfléchissante ; cohérence
  (réponse directe, choix tranché, mémoire du début, retour au sujet,
  fait absent honnête, merci qui ne ferme pas).
- Verrou de naissance en deux temps (pourcentage affiché, confirmation
  explicite, puis probabilité), étapes de vie, devoir parental jusqu'à 18 ans.

## Structure

```
minecraft/
├── build.gradle / settings.gradle / gradle.properties   (Fabric Loom)
├── src/main/resources/fabric.mod.json
└── src/main/java/ca/frequence/conscience/
    ├── ConscienceMod.java          point d'entrée Fabric, commandes, chat, tick
    ├── CompagnonConscience.java    perception du jeu (blocs, jour/nuit, météo,
    │                               santé, inventaire, position)
    └── noyau/NoyauConscience.java  noyau complet, sans dépendance Minecraft
```

Le personnage d'exemple neutre (« Nora », 29 ans) est créé depuis une
description dans `CompagnonConscience.exemple()` : nom, genre, âge, traits,
valeurs, aspiration, ancrage, objectifs, préférences. Modifiez-la pour
créer votre propre personnage.

## Installation

Prérequis : **Java 21**, **Minecraft 1.21.1**, **Fabric Loader ≥ 0.16** et
**Fabric API** (versions dans `gradle.properties`, à ajuster selon votre
version de Minecraft — voir https://fabricmc.net/develop/).

1. Installez Fabric Loader pour Minecraft 1.21.1 et placez Fabric API
   dans le dossier `mods/` de votre instance.
2. Compilez ce mod avec Gradle (le wrapper Gradle n'est pas inclus ;
   utilisez un Gradle installé ou générez le wrapper) :

   ```
   gradle build
   ```

   Le `.jar` produit dans `build/libs/` se place aussi dans `mods/`.
3. Lancez le jeu (solo ou serveur Fabric) et discutez :
   - `/conscience parler comment vas-tu ?`
   - ou dans le chat : `Nora: qu'est-ce que tu vois autour de toi ?`
   - `/conscience etat` — émotion dominante, souvenirs, niveau de mémoire.
   - `/conscience rever` — le compagnon rêve et raconte la partie rappelable.

La perception se fait autour du premier joueur connecté, toutes les
~10 secondes de jeu ; un jour Minecraft (24 000 ticks) compte comme un
jour vécu pour la mémoire et les émotions.

## Honnêteté sur l'état

**Extension structurée mais NON testée dans le vrai jeu** : il n'y a ni
Minecraft, ni Java (`javac`) sur la machine où elle a été écrite. Ce qui a
été vérifié ici : relecture syntaxique du code et cohérence des appels
d'API Fabric/Yarn (mappings 1.21.1) à l'écriture. La compilation Gradle,
le chargement par Fabric Loader et le comportement en jeu restent à
valider sur une vraie installation ; de petits ajustements d'API selon la
version exacte de Minecraft/Fabric API sont possibles.

La génération de texte est déterministe et fondée sur des règles et les
faits perçus (aucun modèle de langue) ; la « compréhension » est lexicale.
Aucune persistance : l'état vit en mémoire le temps de la session serveur.

— Frequence

## Boucle fonctionnelle (phase 2) — code pur

Branchée sur la boucle fonctionnelle validée : vécu → ressenti → monde
virtuel pendant le vécu (zones mémoire/projection/miroir différenciées) →
monologue → interprétation/objectif → action → conséquence →
enregistrement → adaptation ; petit cerveau avatar mental contrôlé par le
conscient, modulé pendant l'enregistrement sans interruption,
effacement/reconstruction ; sources vécu/imaginé/rêvé/reçu distinctes ;
apprentissage adaptatif trois zones ; sommeil/rêves/consolidation/
rattrapage ; attention, prédiction, discussions, naissance confirmée ;
morale avec négation/contexte, culpabilité réparable et décroissante ;
indicateurs/ablations honnêtes, aucun pourcentage de vraie conscience.

**Sans bibliothèque externe, en code pur** : la logique de conscience est
le cœur pur du langage (copie synchronisée du noyau validé quand la
plateforme l'exige) ; l'API native du moteur ne sert qu'à brancher
événements, actions et persistance de la plateforme. Aucun paquet tiers.

**Test honnête** : vérifications structurelles locales et, pour RPG Maker,
exécution sous Node avec stubs. **Non testée dans le jeu réel** sur cette
machine (jeu absent) : à valider dans l'éditeur/jeu de la plateforme.

## 30 sens canoniques (phase 3) — code pur

Le personnage porte les **30 sens** (clés ASCII exactes, ordre canonique) :
vue, ouie, odorat, gout, toucher, vibration, etirement-peau, proprioception, kinesthesie, equilibre, acceleration-lineaire, rotation-tete, chaleur, froid, douleur-mecanique, douleur-thermique, douleur-chimique, demangeaison, faim, soif, satiete, nausee, besoin-uriner, besoin-defequer, respiration, rythme-cardiaque, tension-viscerale, energie-glycemie, fatigue, agence-corps.

Catégories : récepteurs externes (13 : vue, ouie, odorat, gout, toucher,
vibration, etirement-peau, chaleur, froid, douleur-mecanique/thermique/
chimique, demangeaison), proprio/vestibulaire (5 : proprioception,
kinesthesie, equilibre, acceleration-lineaire, rotation-tete),
interoception (11 : faim, soif, satiete, nausee, besoin-uriner,
besoin-defequer, respiration, rythme-cardiaque, tension-viscerale,
energie-glycemie, fatigue), perception intégrée (1 : agence-corps).
L'ancien capteur « interoception » est un **alias hérité agrégé**
(moyenne des intensités interoceptives), documenté, **non compté** dans
les 30 et préservé en migration ; l'écrire directement est refusé.

Chaque sens : `valeur`, `intensite`/`fiabilite`/`seuil`/`adaptation`
(0..1), `source` (vecu/imagine/reve/information-recue), `categorie`.
Migration **ajout seulement** depuis les 8 anciens sens : valeurs et
fiabilités existantes préservées, champs manquants remplis, 22 sens
ajoutés. Adaptation : à valeur inchangée, l'intensité effective décroît
(habituation). Sous le seuil, les effets ne se déclenchent pas (sauf
posture/agence/anxiété-calme).

Effets réels : douleur/demangeaison/nausee → souffrance + objectif de
soulagement ; faim/soif → objectif manger/boire ; fatigue/énergie basse
→ objectif repos ; equilibre/proprioception bas → posture et
déplacement prudents ; respiration/rythme/tension → anxiété/calme ;
agence-corps → attribution de l'avatar et propriétaire du schéma
corporel. Les indicateurs rapportent la couverture `30/30` par catégorie.

**Sans bibliothèque externe, en code pur** : la logique des sens vit dans
le cœur pur ; l'API native du moteur ne sert qu'aux événements/capteurs/
persistance plateforme. **Non testée dans le jeu réel** sur cette machine
(jeu absent) : vérifications structurelles locales, plugin RPG Maker
exécuté sous Node avec stubs, cœur C++ compilé/exécuté avec g++.

API : `lireSens(cle)`, `ecrireSens(cle, valeur, intensite, source,
fiabilite)`, `listerSens()`, `couvertureSens()` (compagnon et noyau).
Capteurs natifs branchés (`mettreAJourSensDepuisJoueur`, à chaque
perception) : `HungerManager` → faim/satiete, santé →
energie-glycemie/douleur-mecanique, `fallDistance` → chute
(acceleration-lineaire + equilibre), vitesse → kinesthesie, position →
proprioception, niveau de lumière → vue, eau/pluie → toucher, feu →
douleur-thermique, air → respiration, agence-corps. Le reste (odeur,
goût…) n'existe pas dans Minecraft : entrée hôte via `ecrireSens`.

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
