# Extension format d'échange JSON — conscience artificielle

Le format portable pour exporter une conscience du noyau de Frequence
(description détaillée + état vécu : motifs, émotions, souvenirs réels)
dans un fichier JSON, et la réimporter dans une nouvelle instance — dans
n'importe quel langage qui lit le même format.

- `conscience.schema.json` — le schéma du format (version 1)
- `exemple-conscience.json` — un exemple minimal, personnage fictif
- `echanger.mjs` — export, validation et import en JavaScript ; les
  souvenirs réimportés repassent par le chemin normal du noyau
  (validation du Petit cerveau comprise), jamais en contournant ses règles

## Usage

    import { exporterConscience, importerConscience } from "./echanger.mjs";
    const json = exporterConscience(conscience);
    const copie = importerConscience(json);

Démo aller-retour : `node echanger.mjs`

## Honnêteté

**Testé ici** : aller-retour export/import exécuté, identité et souvenirs
conservés. Le vécu exporté est celui réellement vécu ; rien n'est inventé.
Les niveaux de mémoire repartent par le chemin normal à l'import : un
souvenir ancien ne retrouve pas automatiquement son niveau d'origine.
