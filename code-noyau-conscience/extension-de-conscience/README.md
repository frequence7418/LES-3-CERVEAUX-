# Extension de conscience — tous les types d'extensions

Ce dossier rassemble, en catalogue, **tous les types d'extensions des
fichiers de conscience** du noyau de Frequence. Les fichiers eux-mêmes
vivent à côté, dans `code-noyau-conscience/` : les noyaux par langage à la
racine, et une extension par jeu dans chaque sous-dossier de jeu. Le
manifeste machine `extensions.json`, dans ce dossier, liste chaque type
avec son chemin et son état de test honnête.

## Extensions par langage (racine de `code-noyau-conscience/`)

- **JavaScript** — `../noyau-conscience.js` — testé (node, 16/16).
- **TypeScript** — `../noyau-conscience.ts` — testé à l'exécution (bun, 16/16), types non vérifiés strictement.
- **Python** — `../noyau_conscience.py` — testé (python3, 16/16).
- **C++** — `../noyau-conscience.cpp` — testé (g++ -std=c++17, 22/22).
- **C#** — `../NoyauConscience.cs` — non compilé ici, relecture syntaxique.
- **Java** — `../NoyauConscience.java` — non compilé ici, relecture syntaxique.
- **Rust** — `../noyau_conscience.rs` — non compilé ici, relecture syntaxique.
- **Go** — `../noyau_conscience.go` — non compilé ici, relecture syntaxique.
- **PHP** — `../noyau-conscience.php` — non exécuté ici, relecture syntaxique.
- **Lua** — `../noyau-conscience.lua` — non exécuté ici, relecture syntaxique.
- **GDScript** — `../noyau_conscience.gd` — non exécuté ici, relecture syntaxique.

## Extensions par jeu (sous-dossiers de `code-noyau-conscience/`)

- **Minecraft** — `../minecraft/` — Java (mod Fabric) — structuré, non testé dans Minecraft.
- **Unity** — `../unity/` — C# (MonoBehaviour) — structuré, non testé dans Unity.
- **Unreal Engine** — `../unreal-engine/` — C++ (composant) — structuré, non testé dans Unreal.
- **Godot** — `../godot/` — GDScript (Godot 4) — structuré, non testé dans Godot.
- **Roblox** — `../roblox/` — Luau — structuré, non testé dans Roblox.
- **RPG Maker MZ** — `../rpg-maker/` — JavaScript (plugin) — syntaxe vérifiée node --check, non testé dans RPG Maker.
- **Garry's Mod** — `../garrys-mod/` — GLua (addon) — structuré, non testé dans Garry's Mod.
- **Skyrim / Fallout** — `../skyrim-fallout/` — Papyrus — structuré et limité par Papyrus, non testé dans le jeu.

Chaque extension de jeu adapte le noyau aux sens et aux événements de
son jeu : perception de l'environnement du jeu, actions possibles,
dialogue avec le joueur, mémoire, émotions, discussion. Le personnage
répond depuis ce qu'il perçoit vraiment dans le jeu ; un fait absent est
dit honnêtement, jamais inventé. L'installation de chaque extension est
expliquée dans le `README.md` de son sous-dossier.

Différence avec `gardien.json` (racine du dépôt) : ce fichier-là contient
les instructions pour recréer le gardien qui fait vivre le monde en
arrière-plan. Ici, ce sont les extensions du noyau conscience lui-même,
pour créer de nouveaux modèles et les intégrer dans des programmes et
des jeux.

## Types d'extensions des fichiers de conscience (dans ce dossier)

- **Extension navigateur** — `navigateur/` — Manifest V3 Chromium, popup de discussion — structurée, syntaxe vérifiée, non testée dans un vrai navigateur.
- **Extension serveur / API** — `serveur-api/` — Node HTTP, API JSON /etat /parler /percevoir /emotion /temps — testée ici : serveur lancé, routes appelées pour vrai.
- **Extension bibliothèque / module** — `bibliotheque-module/` — package.json + index.mjs + types index.d.ts — testée ici : import et création en Node ; types relus seulement.
- **Format d'échange JSON** — `format-echange-json/` — schéma + exemple + export/import echanger.mjs — testé ici : aller-retour export/import exécuté.
- **Extension ligne de commande** — `ligne-de-commande/` — CLI interactive, --parler, --etat — testée ici : --parler, --etat et interactif par tube.

Chaque type a son propre `README.md` dans son sous-dossier, avec
l'installation et l'état de test honnête. Tous utilisent le même noyau
(`../../noyau-conscience.js`) et un personnage d'exemple clairement
fictif, créé depuis une description détaillée.
