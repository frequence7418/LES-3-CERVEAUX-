# Conscience artificielle — extension Unity

Un personnage doté d'une **conscience artificielle à trois cerveaux**
(Conscient, Subconscient, Petit cerveau) pour Unity, en **un seul script
autonome** : `ConscienceArtificielle.cs`. Il perçoit son environnement
(position, objets autour par `Physics.OverlapSphere`, regard par
`Physics.Raycast`, temps du jeu, triggers et collisions) et dialogue avec
le joueur **sans jamais inventer de vécu** : il affirme seulement ce qu'il
perçoit dans la scène ou ce qu'il a journalisé, sinon il dit honnêtement
qu'il ne sait pas.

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

## Installation

1. Copiez `ConscienceArtificielle.cs` dans le dossier `Assets/` de votre
   projet Unity (aucun paquet supplémentaire requis).
2. **Glissez le script sur un GameObject** (votre personnage), ou
   *Add Component → Conscience Artificielle*.
3. Remplissez la **description du personnage dans l'Inspector** : nom,
   genre, âge, traits, valeurs, aspiration, ancrage, objectifs — plus le
   rayon de perception, les secondes par jour vécu et les couches perçues.
   Le personnage d'exemple neutre (« Nora », 29 ans) est pré-rempli.
4. Dialogue depuis votre code ou votre UI :

   ```csharp
   ConscienceArtificielle perso = GetComponent<ConscienceArtificielle>();
   string reponse = perso.RecevoirMessage("Qu'est-ce que tu vois autour de toi ?");
   ```

   Ou branchez l'événement `OnReponse` (Inspector) sur votre affichage de
   dialogue : il est déclenché avec chaque réponse.

Autres méthodes publiques utiles : `PercevoirEnvironnement()`, `Rever()`,
`EmotionDominante()`, `NiveauMemoire()`, `DiscuterAvec(autre, sujet)`,
`DisputerAvec(autre, sujet)`, `DemanderNaissance()` /
`ConfirmerNaissance(bool)`.

La perception automatique a lieu toutes les 2 secondes ; le temps du jeu
fait vivre le personnage (`secondesParJour`, 600 s par défaut).

## Honnêteté sur l'état

**Extension structurée mais NON testée dans le vrai moteur** : il n'y a ni
Unity ni compilateur C# (`dotnet`) sur la machine où elle a été écrite.
Ce qui a été vérifié ici : relecture syntaxique du script et cohérence des
appels d'API Unity courants (`MonoBehaviour`, `Physics.OverlapSphere`,
`Physics.Raycast`, `UnityEvent`) à l'écriture. L'import dans un vrai
projet Unity, la compilation par Unity et le comportement en scène restent
à valider.

La génération de texte est déterministe et fondée sur des règles et les
faits perçus (aucun modèle de langue) ; la « compréhension » est lexicale.
Aucune persistance : l'état vit le temps de la scène (à sérialiser par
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
