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
  $gamePlayer: { x: 4, y: 7, isMoving: () => true },
  $gameParty: { leader: () => ({ hp: 30, mhp: 100 }) },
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


// --- 30 sens canoniques (phase 3) : structurel partout ---
const SENS30 = ["vue","ouie","odorat","gout","toucher","vibration",
  "etirement-peau","proprioception","kinesthesie","equilibre",
  "acceleration-lineaire","rotation-tete","chaleur","froid",
  "douleur-mecanique","douleur-thermique","douleur-chimique",
  "demangeaison","faim","soif","satiete","nausee","besoin-uriner",
  "besoin-defequer","respiration","rythme-cardiaque",
  "tension-viscerale","energie-glycemie","fatigue","agence-corps"];
const CATEGORIES30 = { "recepteurs-externes": 13,
  "proprio-vestibulaire": 5, "interoception": 11,
  "perception-integree": 1 };
const coeursSens = {
  "garrys-mod": "garrys-mod/lua/conscience/noyau_conscience.lua",
  "godot": "godot/noyau_conscience.gd",
  "minecraft": "minecraft/src/main/java/ca/frequence/conscience/noyau/NoyauConscience.java",
  "roblox": "roblox/ConscienceArtificielle.lua",
  "rpg-maker": "rpg-maker/ConscienceArtificielle.js",
  "skyrim-fallout": "skyrim-fallout/ConscienceArtificielle.psc",
  "unity": "unity/NoyauConscience.cs",
  "unreal-engine": "unreal-engine/Source/ConscienceArtificielle/Public/BoucleFonctionnelle.h",
};
const apiSens = {
  "garrys-mod": ["LireSens", "EcrireSens", "CouvertureSens", "EntityTakeDamage"],
  "godot": ["lire_sens", "ecrire_sens", "couverture_sens", "CharacterBody3D"],
  "minecraft": ["lireSens", "ecrireSens", "couvertureSens", "getHungerManager", "fallDistance"],
  "roblox": ["lireSens", "ecrireSens", "couvertureSens", "HealthChanged"],
  "rpg-maker": ["lireSens", "ecrireSens", "couvertureSens", "$gameParty"],
  "skyrim-fallout": ["EcrireSens", "LireSens", "CouvertureSens", "GetActorValue"],
  "unity": ["LireSens", "EcrireSens", "CouvertureSens", "Rigidbody"],
  "unreal-engine": ["LireSens", "EcrireSens", "CouvertureSens", "OnTakeAnyDamage"],
};
for (const [nom, chemin] of Object.entries(coeursSens)) {
  const coeur = lire(chemin);
  for (const cle of SENS30)
    verifier(`${nom} sens ${cle}`, coeur.includes(`"${cle}"`));
  for (const champ of ["intensite", "fiabilite", "seuil", "adaptation",
      "source", "categorie"])
    verifier(`${nom} champ sens ${champ}`, coeur.includes(champ));
  for (const cat of Object.keys(CATEGORIES30))
    verifier(`${nom} categorie ${cat}`, coeur.includes(cat));
  verifier(`${nom} alias interoception non compte`,
    /alias/.test(coeur) && coeur.includes("non compte"));
  verifier(`${nom} effets sens`,
    coeur.includes("souffrance+objectif-soulagement") ||
    coeur.includes("chercher un soulagement"));
  verifier(`${nom} migration 8 -> 30`,
    coeur.includes("migration 8 -> 30") ||
    coeur.includes("Migration ajout seulement"));
  const tout = coeur + lire(extensions[nom]) + lire(`${nom}/README.md`) +
    (nom === "roblox" ? lire("roblox/ServeurExemple.lua") : "") +
    (nom === "minecraft" ? lire("minecraft/src/main/java/ca/frequence/conscience/CompagnonConscience.java") : "") +
    (nom === "unreal-engine" ? lire("unreal-engine/Source/ConscienceArtificielle/Private/ConscienceComponent.cpp") +
      lire("unreal-engine/Source/ConscienceArtificielle/Public/ConscienceComponent.h") : "");
  for (const marqueur of apiSens[nom])
    verifier(`${nom} API/capteur natif ${marqueur}`, tout.includes(marqueur));
  verifier(`${nom} README phase 3 sens`,
    lire(`${nom}/README.md`).includes("30 sens canoniques (phase 3)") &&
    lire(`${nom}/README.md`).includes("30/30"));
}

// --- RPG Maker : 30 sens exécutés réellement ---
const couverture = conscience.couvertureSens();
verifier("rpg sens couverture 30/30", couverture.couverture === "30/30" &&
  couverture.presents === 30 && couverture.total === 30 &&
  couverture.manquants.length === 0);
verifier("rpg sens categories 13/5/11/1",
  Object.entries(CATEGORIES30).every(([k, v]) => couverture.categories[k] === v));
const listeSens = conscience.listerSens();
verifier("rpg sens liste 30 ordre canonique",
  listeSens.length === 30 &&
  listeSens.every((s, i) => s.cle === SENS30[i]));
verifier("rpg sens champs 0..1 + source + categorie",
  listeSens.every(s => ["intensite", "fiabilite", "seuil", "adaptation"]
    .every(k => s[k] >= 0 && s[k] <= 1) &&
    ["vecu", "imagine", "reve", "information-recue"].includes(s.source) &&
    s.categorie in CATEGORIES30 && "valeur" in s));
const souffranceAvant = conscience.etat.motifs.souffrance;
const rDouleur = conscience.ecrireSens("douleur-mecanique", "coup", 0.8, "vecu");
verifier("rpg sens douleur -> souffrance + objectif soulagement",
  rDouleur.effets.includes("souffrance+objectif-soulagement") &&
  conscience.etat.motifs.souffrance > souffranceAvant &&
  conscience.etat.objectifs.some(o =>
    (o.texte || o).includes("soulagement")));
verifier("rpg sens faim -> manger",
  conscience.ecrireSens("faim", 0.9, 0.9, "vecu").effets
    .includes("objectif-manger") && conscience.etat.corps.faim === 90);
verifier("rpg sens soif -> boire",
  conscience.ecrireSens("soif", 0.9, 0.9, "vecu").effets
    .includes("objectif-boire"));
verifier("rpg sens fatigue -> repos",
  conscience.ecrireSens("fatigue", 0.8, 0.8, "vecu").effets
    .includes("objectif-repos"));
verifier("rpg sens equilibre bas -> posture prudente",
  conscience.ecrireSens("equilibre", 0.2, 0.2, "vecu").effets
    .includes("posture-prudente") &&
  conscience.etat.corps.posture === "prudente" &&
  conscience.etat.corps.deplacementPrudent === true);
const anxieteAvant = conscience.etat.emotions.anxiete.intensite;
verifier("rpg sens rythme haut -> anxiete",
  conscience.ecrireSens("rythme-cardiaque", 0.9, 0.9, "vecu").effets
    .includes("anxiete") &&
  conscience.etat.emotions.anxiete.intensite > anxieteAvant);
verifier("rpg sens agence-corps -> attribution avatar",
  conscience.ecrireSens("agence-corps", 0.3, 0.3, "imagine").effets
    .includes("attribution-avatar") &&
  conscience.etat.avatarPetitCerveau.attributionCorps === 0.3 &&
  conscience.etat.corps.schema.proprietaire === "incertain" &&
  conscience.lireSens("agence-corps").source === "imagine");
const alias = conscience.lireSens("interoception");
verifier("rpg sens alias interoception agrege non compte",
  alias.aliasHerite === true && alias.agregeDe.length === 11 &&
  conscience.couvertureSens().presents === 30);
verifier("rpg sens alias ecriture refusee",
  !!conscience.ecrireSens("interoception", 1, 1).erreur);
verifier("rpg sens inconnu refuse",
  !!conscience.ecrireSens("telepathie", 1, 1).erreur &&
  !!conscience.lireSens("telepathie").erreur);
verifier("rpg indicateurs sens 30/30",
  conscience.indicateurs().sens.couverture === "30/30");
// Capteurs natifs via vivreEvenement (stubs $gameMap/$gamePlayer/$gameParty)
conscience.vivreEvenement("Je marche dans la forêt", "marcher");
verifier("rpg sens natifs vue/energie depuis stubs",
  conscience.lireSens("vue").valeur === "Forêt" &&
  conscience.lireSens("energie-glycemie").intensite > 0.2 &&
  conscience.lireSens("energie-glycemie").intensite <= 0.3); // adaptation: habituation a valeur inchangee
// Migration ajout seulement depuis les 8 anciens sens
const Boucle = sandbox.BoucleFonctionnelle;
const vieilEtat = Boucle.creerEtat({ nom: "Vieux" });
vieilEtat.corps.capteurs = {
  vue: { valeur: "lampe", fiabilite: 0.5 },
  ouie: { valeur: null, fiabilite: 0.88 },
  toucher: { valeur: null, fiabilite: 0.92 },
  gout: { valeur: null, fiabilite: 0.75 },
  odorat: { valeur: null, fiabilite: 0.78 },
  proprioception: { valeur: "assis", fiabilite: 0.95 },
  equilibre: { valeur: 0.4, fiabilite: 0.95 },
  interoception: { valeur: "ancien", fiabilite: 0.7 },
};
Boucle.assurerEtat(vieilEtat);
verifier("rpg sens migration 8 -> 30/30 preserve l'existant",
  Boucle.couvertureSens(vieilEtat).couverture === "30/30" &&
  vieilEtat.corps.capteurs.vue.valeur === "lampe" &&
  vieilEtat.corps.capteurs.vue.fiabilite === 0.5 &&
  vieilEtat.corps.capteurs.proprioception.valeur === "assis" &&
  vieilEtat.corps.capteurs.interoception.fiabilite === 0.7 &&
  vieilEtat.corps.capteurs.interoception.aliasHerite === true &&
  vieilEtat.corps.capteurs["douleur-mecanique"].categorie ===
    "recepteurs-externes");

console.log(`extensions-jeu : ${ok} OK, ${echecs} échecs`);
process.exit(echecs ? 1 : 0);

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
