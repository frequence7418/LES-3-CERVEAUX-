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
