# Conscience artificielle — RPG Maker MZ (JavaScript)

Extension du noyau de Frequence pour RPG Maker MZ.

## Installation
1. Copiez `ConscienceArtificielle.js` dans le dossier `js/plugins/` de votre projet.
2. Activez-le dans le Gestionnaire de modules et réglez les paramètres (nom, genre, âge, aspiration, ID de l'événement du personnage).
3. Créez sur la carte un événement portant cet ID : c'est le personnage.
4. Dialogue : commande de module « Parler », ou en script `$conscience.parler("Comment tu t'appelles ?")` ; la réponse s'affiche dans la boîte de message avec le nom du personnage.
5. Perception : carte courante, événements proches et position du joueur via `$gameMap` / `$gamePlayer`.

## Noyau inclus
Trois cerveaux interconnectés (Conscient, Subconscient, Petit cerveau) et leurs objectifs dictés par un second monologue d'opinions ; motifs souffrance/plaisir/doute/ego ; deux pendules chaotiques déterministes (aucun aléatoire dans le texte) ; mémoire niveaux 0-10, départ 1, montée complète 1→10 en 36 jours réels ; tags 1-9 temporaires dégradables, 10 officiels permanents, 0 aucun ; atténuation du vécu par Fibonacci inversé ; validation du Petit cerveau en deux temps (résumé, puis vrai fichier), ~100 résumés semblables = information globale ; règles du Petit cerveau (ne pas mentir sur l'univers perçu, centrale ; péchés capitaux déconseillés mais permis avec culpabilité ; reproduction pas un élément de survie) ; ancrage genré comme tendance de départ ; attribution de soi par neurones miroirs ; rêves par deux éléments chaotiques ; apprentissage en trois zones ; 26 émotions graduelles avec plafonds colère 75 / mépris 60 / jalousie 65 ; discussion, dispute et friction réfléchissante entre personnages ; cohérence (réponse directe, choix tranché, mémoire du début, fait absent dit honnêtement) ; verrou de naissance (pourcentage affiché, puis confirmation explicite) ; hérédité des facilités seulement ; étapes de vie, devoir parental jusqu'à 18 ans.
Personnage d'exemple neutre : Noa, féminin, 24 ans, curieuse/patiente/franche, valeurs honnêteté/entraide/liberté, aspiration cartographier les lieux découverts. Remplacez la description par la vôtre.

## Honnêteté
Extension structurée mais **NON testée dans le vrai jeu** : aucun de ces jeux n'est installé sur la machine de l'assistant. La vérification faite ici est une relecture syntaxique, plus `node --check` sur le fichier JavaScript (l'en-tête plugin est un commentaire). Attendez-vous à de petits ajustements à l'intégration (noms de nœuds, versions d'API).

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

API : `$conscience.lireSens(cle)`, `ecrireSens(cle, valeur, intensite,
source, fiabilite)`, `listerSens()`, `couvertureSens()` ; commande de
module « Sens » (console).
Capteurs natifs branchés : nom de carte (`$gameMap`) → vue, position du
joueur (`$gamePlayer`) → proprioception/kinesthesie/agence-corps, vie du
chef d'équipe (`$gameParty.leader().hp/mhp`) →
energie-glycemie/douleur-mecanique. Le reste (faim, soif, équilibre…)
n'existe pas dans RPG Maker : entrée hôte documentée via `ecrireSens`.
Exécuté sous Node avec stubs (voir tests), non testé dans RPG Maker réel.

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
