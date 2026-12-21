# Extension format d'échange JSON — conscience artificielle

Le format portable de l'**état de boucle exact** d'une conscience :
le paquet du moteur, sans perte ni réinterprétation.

    { "format": "boucle-fonctionnelle", "version": "1.0.0",
      "sommeControle": "<8 hexadécimaux FNV-1a>",
      "etat": { description, corps/capteurs, attention, émotions,
                mondeInterieur (zones mémoire/projection/miroir),
                avatarPetitCerveau, souvenirs avec source,
                monologue, journal, apprentissage, sommeil,
                sources, culpabilité, … } }

- `conscience.schema.json` — schéma du paquet et de l'état de boucle
- `exemple-conscience.json` — paquet réel produit par le moteur
  (vécu + imaginé + reçu + rêvé : les 4 sources présentes)
- `echanger.mjs` — export, validation (somme recalculée en code pur)
  et import exact : souvenirs, sources, avatar, zones, sommeil et
  apprentissage restaurés tels qu'exportés, aucun réenregistrement
  qui changerait un niveau ou une source. Un paquet altéré est refusé.

## Usage

    import { exporterConscience, importerConscience, validerEchange }
      from "./echanger.mjs";
    const paquet = exporterConscience(conscience);
    const copie = importerConscience(paquet);

Démo aller-retour : `node echanger.mjs`

## Code pur

Aucun import `node:*`, aucune bibliothèque externe : ESM direct
(pas de `node:module`), lancement direct détecté par comparaison de
chaînes (pas de `node:url`), somme FNV-1a réécrite à la main.

## Honnêteté

**Testé ici** : aller-retour exact (état canonique identique),
exemple valide, altération détectée, démo exécutée, dans
`node code-noyau-conscience/tests/extension-de-conscience.test.mjs`
→ **68/68** (les 5 types ensemble). La somme de contrôle détecte
l'altération accidentelle ; ce n'est pas une signature
cryptographique. L'ancien format `conscience-noyau-echange` v1 n'est
plus produit ni importé : il perdait l'état de boucle.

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
