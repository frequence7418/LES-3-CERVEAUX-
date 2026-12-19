// Tests des extensions de jeu : structurel pour toutes, exécution réelle
// du plugin RPG Maker sous Node avec stubs. Aucun jeu réel disponible ici :
// rien n'est présenté comme testé en jeu.
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ici = dirname(fileURLToPath(import.meta.url));
const C = join(ici, "..");
const R = join(C, "..");
let ok = 0, echecs = 0;
function verifier(nom, cond) {
  if (cond) { ok++; } else { echecs++; console.log("ÉCHEC:", nom); }
}
const lire = p => readFileSync(join(C, p), "utf8");
const marqueurs = ["boucle", "mémoire/projection/miroir", "avatar",
  "vécu/imaginé/rêvé/reçu", "code pur", "NON testée"];
const extensions = {
  "garrys-mod": "garrys-mod/lua/autorun/conscience_artificielle.lua",
  "godot": "godot/conscience_artificielle.gd",
  "minecraft": "minecraft/src/main/java/ca/frequence/conscience/CompagnonConscience.java",
  "roblox": "roblox/ConscienceArtificielle.lua",
  "rpg-maker": "rpg-maker/ConscienceArtificielle.js",
  "skyrim-fallout": "skyrim-fallout/ConscienceArtificielle.psc",
  "unity": "unity/ConscienceArtificielle.cs",
  "unreal-engine": "unreal-engine/Source/ConscienceArtificielle/Private/ConscienceComponent.cpp",
};
for (const [nom, chemin] of Object.entries(extensions)) {
  const t = lire(chemin);
  for (const m of marqueurs.slice(0, 5))
    verifier(`${nom} marqueur ${m}`, t.toLowerCase().includes(m.toLowerCase()) ||
      lire(`${nom}/README.md`).toLowerCase().includes(m.toLowerCase()));
  verifier(`${nom} README boucle phase 2`,
    lire(`${nom}/README.md`).includes("Boucle fonctionnelle (phase 2)"));
  verifier(`${nom} aucun pourcentage de vraie conscience revendiqué`,
    !/pourcentage de vraie conscience\s*[:=]\s*\d/.test(t));
}
// Cœurs purs synchronisés présents
for (const p of ["godot/noyau_conscience.gd", "unity/NoyauConscience.cs",
  "garrys-mod/lua/conscience/noyau_conscience.lua",
  "unreal-engine/Source/ConscienceArtificielle/Public/BoucleFonctionnelle.h",
  "minecraft/src/main/java/ca/frequence/conscience/noyau/NoyauConscience.java"])
  verifier(`cœur synchronisé ${p}`, existsSync(join(C, p)) &&
    lire(p).includes("boucle"));
// Persistance plateforme
verifier("godot user://", lire(extensions.godot).includes("user://"));
verifier("roblox DataStore", lire("roblox/ServeurExemple.lua").includes("DataStoreService"));
verifier("gmod file.Write", lire(extensions["garrys-mod"]).includes("file.Write"));
verifier("unity persistentDataPath", lire(extensions.unity).includes("persistentDataPath"));
verifier("unreal ProjectSavedDir", lire(extensions["unreal-engine"]).includes("ProjectSavedDir"));
verifier("minecraft Files.writeString", lire(extensions.minecraft).includes("Files.writeString"));
verifier("skyrim propriétés + somme", lire(extensions["skyrim-fallout"]).includes("BoucleSommeControle"));

// --- RPG Maker exécuté réellement avec stubs ---
const commandes = {};
const sandbox = {
  console, globalThis: null,
  PluginManager: {
    parameters: () => ({ NomPersonnage: "Nora" }),
    registerCommand: (plugin, nom, fn) => { commandes[nom] = fn; },
  },
  $gameMap: { displayName: () => "Forêt", mapId: () => 3 },
  $gamePlayer: { x: 4, y: 7 },
  $gameMessage: { add: () => {} },
  DataManager: {
    makeSaveContents: () => ({}),
    extractSaveContents: () => {},
  },
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(lire(extensions["rpg-maker"]), sandbox);
const conscience = sandbox.$conscience;
verifier("rpg $conscience créé", !!conscience);
const cycle = conscience.vivreEvenement("Je répare la lampe avec un ami", "réparer");
verifier("rpg cycle étapes", Array.isArray(cycle.etapes) && cycle.etapes.length >= 9);
verifier("rpg zones différenciées", conscience.indicateurs().zones.differenciation > 0);
conscience.imaginer("Je vole au-dessus de la forêt");
conscience.recevoirInformation("La forêt est au nord");
conscience.rever();
const ind = conscience.indicateurs();
verifier("rpg sources distinctes", (ind.sources.distinctes || 0) >= 3);
verifier("rpg indicateurs honnêtes", /aucune preuve/i.test(ind.note || ""));
const exporte = conscience.exporterEtat();
verifier("rpg export exact", conscience.restaurerEtat(exporte) === true);
verifier("rpg altération refusée", conscience.restaurerEtat(exporte.replace("Nora", "Xora")) === false);
verifier("rpg commandes module", ["Parler","Vivre","Imaginer","Recevoir","Rever","Indicateurs"]
  .every(n => typeof commandes[n] === "function"));
const sauvegarde = sandbox.DataManager.makeSaveContents();
verifier("rpg sauvegarde partie", typeof sauvegarde.conscienceEtat === "string");

console.log(`extensions-jeu : ${ok} OK, ${echecs} échecs`);
process.exit(echecs ? 1 : 0);
