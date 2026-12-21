# Extension serveur / API — conscience artificielle

Un serveur HTTP **branché sur la boucle fonctionnelle** des trois
cerveaux, qui fait vivre une conscience et l'expose en API JSON, pour
la brancher à un site, un jeu ou un autre programme. Chaque événement
ferme la boucle : perception → ressenti → monde virtuel (zones
mémoire/projection/miroir) → monologue → objectif → action →
conséquence → enregistrement (source distinguée) → adaptation.

## Lancement

    node serveur.mjs [port]        # défaut 8787, 0 = port éphémère

## Routes

- `GET /etat` — résumé historique + indicateurs de boucle
- `GET /indicateurs` — indicateurs honnêtes, sans pourcentage
- `GET /exporter` — paquet d'état exact `{format, version, sommeControle, etat}`
- `POST /vivre` — `{texte, source?, capteurs?, action?, consequence?}` → cycle
- `POST /imaginer` — `{texte}` source « imagine »
- `POST /recevoir` — `{texte}` source « information-recue »
- `POST /rever` — rêve tissé du vécu, source « reve »
- `POST /consolider` — consolidation mémoire
- `POST /temps` — `{jours}` rattrapage, sommeil/rêves/consolidation inclus
- `POST /avatar` — `{humeur?, posture?, etat?, lieu?}` avatar du petit cerveau
- `POST /parler` — `{message}` → `{reponse, cycle}`
- `POST /importer` — `{paquet}` restaure l'état exact ; altéré = 400
- Historiques conservées : `POST /percevoir`, `POST /emotion`

## Code pur

Seul import : `node:http`, primitive inévitable pour écouter un port
TCP en Node (intégration hôte minimale). Aucune bibliothèque externe ;
noyau et moteur importés en ESM direct, sans `node:module`.

## Honnêteté

**Testé ici** : serveur lancé sur port éphémère et toutes les routes
appelées pour vrai dans
`node code-noyau-conscience/tests/extension-de-conscience.test.mjs`
→ **68/68** (les 5 types ensemble). Personnage d'exemple fictif dans
`serveur.mjs`. État en mémoire, aucune authentification, aucune
persistance disque : à l'hôte d'ajouter sauvegarde (via
`/exporter` + `/importer`) et sécurité avant toute exposition publique.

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
