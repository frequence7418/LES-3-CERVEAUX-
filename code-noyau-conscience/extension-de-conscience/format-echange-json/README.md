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
→ **55/55** (les 5 types ensemble). La somme de contrôle détecte
l'altération accidentelle ; ce n'est pas une signature
cryptographique. L'ancien format `conscience-noyau-echange` v1 n'est
plus produit ni importé : il perdait l'état de boucle.
