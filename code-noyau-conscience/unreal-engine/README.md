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
