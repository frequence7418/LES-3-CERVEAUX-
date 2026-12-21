# Conscience artificielle — extension Unreal Engine

Un personnage doté d'une **conscience artificielle à trois cerveaux**
(Conscient, Subconscient, Petit cerveau) pour Unreal Engine, sous forme de
**plugin** contenant un composant `UConscienceComponent` (`UActorComponent`)
à ajouter à n'importe quel Actor. Il perçoit les acteurs autour de lui
(overlap sphérique), le temps du monde, et dialogue avec le joueur
**sans jamais inventer de vécu** : il affirme seulement ce qu'il perçoit
dans le niveau ou ce qu'il a journalisé, sinon il dit honnêtement qu'il ne
sait pas.

## Ce que contient le noyau

- Trois cerveaux et leurs objectifs (deuxième monologue d'opinions),
  motifs souffrance / plaisir / doute / ego.
- Deux pendules chaotiques déterministes : **aucun aléatoire** dans la
  génération de texte.
- Mémoire niveaux 0-10 (départ 1, montée complète en 36 jours vécus),
  tags 1-9 temporaires et dégradables, 10 officiels permanents, 0 aucun ;
  atténuation Fibonacci inversé, repenser par tag ravive sans modifier
  l'original ; validation du Petit cerveau en deux temps, ~100 résumés
  semblables = information globale.
- 26 émotions graduelles, plafonds régulés (colère 75, mépris 60,
  jalousie 65).
- Règles du Petit cerveau (ne pas mentir sur l'univers perçu au centre),
  sept péchés déconseillés mais permis avec culpabilité, reproduction ≠
  survie, manger = simplement manger.
- Ancrage genré comme tendance évolutive, attribution de soi par neurones
  miroirs, rêves de deux éléments chaotiques, apprentissage en trois
  zones, hérédité des facilités seulement.
- Discussion, dispute régulée, friction réfléchissante ; cohérence
  (réponse directe, choix tranché, mémoire du début, retour au sujet,
  fait absent honnête).
- Verrou de naissance en deux temps, étapes de vie, devoir parental
  jusqu'à 18 ans.

## Structure

```
unreal-engine/
├── ConscienceArtificielle.uplugin
└── Source/ConscienceArtificielle/
    ├── ConscienceArtificielle.Build.cs        module (Core, CoreUObject, Engine)
    ├── Public/
    │   ├── ConscienceComponent.h              UActorComponent, UCLASS/UPROPERTY
    │   └── NoyauConscience.h                  noyau C++ pur (sans Unreal)
    └── Private/
        ├── ConscienceComponent.cpp            perception + dialogue (Blueprint)
        ├── NoyauConscience.cpp                implémentation du noyau
        └── ConscienceArtificielleModule.cpp   IMPLEMENT_MODULE
```

Le noyau est en **C++ pur** (bibliothèque standard seulement) : la couche
Unreal lui transmet les faits perçus et reçoit les réponses. Le personnage
d'exemple neutre (« Nora », 29 ans) est créé depuis la description exposée
dans le panneau Details du composant.

## Installation

Prérequis : un projet Unreal Engine **C++** (pas Blueprint-only).

1. Copiez ce dossier dans `Plugins/ConscienceArtificielle/` de votre projet
   (le fichier `ConscienceArtificielle.uplugin` doit être à la racine du
   dossier du plugin).
2. Régénérez les fichiers de projet (clic droit sur le `.uproject` →
   *Generate Visual Studio project files*, ou équivalent), puis compilez.
   Le `Build.cs` ne dépend que de `Core`, `CoreUObject`, `Engine`.
3. Activez le plugin dans *Edit → Plugins → Gameplay → Conscience
   artificielle* si ce n'est pas déjà fait.
4. **Ajoutez le composant** à votre personnage : *Add Component →
   Conscience Component*. Remplissez la description (nom, genre, âge,
   traits, valeurs, aspiration, ancrage, objectifs), le rayon de
   perception et les secondes par jour vécu.
5. Dialogue en Blueprint ou en C++ :

   - `RecevoirMessage(Message)` → retourne la réponse (`FString`) et
     déclenche l'événement `OnReponse`.
   - `EmotionDominante()`, `NiveauMemoire()`, `NombreSouvenirs()`,
     `Rever()`, `DemanderNaissance()` / `ConfirmerNaissance(bool)`,
     `PercevoirEnvironnement()`.

La perception automatique a lieu toutes les 2 secondes (tick à 0,5 s) ;
le temps du monde fait vivre le personnage (`SecondesParJour`, 600 s par
défaut).

## Honnêteté sur l'état

**Extension structurée mais NON testée dans le vrai moteur** : il n'y a
pas d'Unreal Engine sur la machine où elle a été écrite, et le C++ Unreal
(`UCLASS`, `UPROPERTY`, `generated.h`, API du moteur) **ne compile pas
sans le moteur**. Ce qui a été vérifié ici : le **noyau C++ pur**
(`NoyauConscience.h/.cpp`) a été compilé avec `g++ -std=c++17 -Wall
-Wextra` et exécuté avec un programme de test (dialogue, perception,
choix tranché, mémoire du début, fait absent honnête, plafond de colère,
niveau de mémoire 10 après 36 jours, rêve, verrou de naissance, règles,
discussion et dispute entre personnages) — tous les contrôles passent.
La couche composant a été relue syntaxiquement à l'écriture ; sa
compilation par UnrealBuildTool et son comportement en niveau restent à
valider dans un vrai projet.

La génération de texte est déterministe et fondée sur des règles et les
faits perçus (aucun modèle de langue) ; la « compréhension » est lexicale.
Aucune persistance : l'état vit le temps de la session (à sérialiser par
votre code si vous voulez le conserver).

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

API Blueprint/C++ : `LireSens(Cle)`, `EcrireSens(Cle, Valeur, Intensite,
Source)`, `ListerSens()`, `CouvertureSens()`, `RecevoirDegats(Montant,
Thermique)` ; cœur pur : `lireSens/ecrireSens/listerSens/couvertureSens`.
Capteurs natifs branchés : position de l'Actor → proprioception, vue,
`GetVelocity` → kinesthesie/chute (acceleration-lineaire + equilibre),
agence-corps, délégué `OnTakeAnyDamage` → douleur-mecanique. Unreal n'a
pas de santé native : le reste (faim, soif, odeur…) est une entrée hôte
documentée via `EcrireSens`. Le cœur C++ pur des sens est compilé et
exécuté ici avec g++ ; la couche composant Unreal ne compile pas sans le
moteur et n'est pas testée en jeu réel.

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
