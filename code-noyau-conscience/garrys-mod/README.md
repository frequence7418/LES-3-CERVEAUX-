# Conscience artificielle — Garry's Mod (GLua)

Extension du noyau de Frequence pour Garry's Mod. Plus compacte que les autres extensions, structure complète.

## Installation
1. Copiez le dossier `garrys-mod/` dans `garrysmod/addons/conscience-artificielle/` (de façon à obtenir `addons/conscience-artificielle/lua/autorun/conscience_artificielle.lua` et `.../lua/entities/conscience_artificielle/`).
2. Redémarrez le serveur ou changez de carte.
3. Faites apparaître l'entité « Conscience artificielle (Noa) » depuis le menu de spawn, catégorie « Consciences artificielles » ; changez le modèle dans `init.lua` si besoin.
4. Perception : `ents.FindInSphere` et joueurs proches. Dialogue : touche « utiliser » et chat de proximité, réponses par `ChatPrint`.

## Noyau inclus
Trois cerveaux interconnectés (Conscient, Subconscient, Petit cerveau) et leurs objectifs dictés par un second monologue d'opinions ; motifs souffrance/plaisir/doute/ego ; deux pendules chaotiques déterministes (aucun aléatoire dans le texte) ; mémoire niveaux 0-10, départ 1, montée complète 1→10 en 36 jours réels ; tags 1-9 temporaires dégradables, 10 officiels permanents, 0 aucun ; atténuation du vécu par Fibonacci inversé ; validation du Petit cerveau en deux temps (résumé, puis vrai fichier), ~100 résumés semblables = information globale ; règles du Petit cerveau (ne pas mentir sur l'univers perçu, centrale ; péchés capitaux déconseillés mais permis avec culpabilité ; reproduction pas un élément de survie) ; ancrage genré comme tendance de départ ; attribution de soi par neurones miroirs ; rêves par deux éléments chaotiques ; apprentissage en trois zones ; 26 émotions graduelles avec plafonds colère 75 / mépris 60 / jalousie 65 ; discussion, dispute et friction réfléchissante entre personnages ; cohérence (réponse directe, choix tranché, mémoire du début, fait absent dit honnêtement) ; verrou de naissance (pourcentage affiché, puis confirmation explicite) ; hérédité des facilités seulement ; étapes de vie, devoir parental jusqu'à 18 ans.
Personnage d'exemple neutre : Noa, féminin, 24 ans, curieuse/patiente/franche, valeurs honnêteté/entraide/liberté, aspiration cartographier les lieux découverts. Remplacez la description par la vôtre.

## Honnêteté
Extension structurée mais **NON testée dans le vrai jeu** : aucun de ces jeux n'est installé sur la machine de l'assistant. La vérification faite ici est une relecture syntaxique. Attendez-vous à de petits ajustements à l'intégration (noms de nœuds, versions d'API).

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
