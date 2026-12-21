// Test structurel des noyaux Lua et GDScript portés à la boucle
// fonctionnelle. Aucun interpréteur Lua ni moteur Godot n'est disponible
// sur la machine de travail : ce test NE remplace PAS une exécution dans
// Lua/Godot. Il vérifie, sur le texte des deux fichiers :
//   1. l'API historique est toujours présente (aucune casse) ;
//   2. l'API de boucle idiomatique est présente dans les deux langages ;
//   3. le contrat de boucle est écrit (étapes dans l'ordre, zones
//      différenciées, sources, avatar, morale négation/contexte,
//      culpabilité réparable/décroissante, apprentissage trois zones,
//      attention limitée, prédictions, sommeil/rêves/consolidation/
//      rattrapage, persistance exacte avec somme de contrôle,
//      indicateurs honnêtes et ablations, discussions, naissance) ;
//   4. code pur : aucune bibliothèque externe, aucun import ; seules les
//      primitives du langage/runtime listées ci-dessous sont utilisées ;
//   5. les 30 sens canoniques : liste exacte, catégories, champs,
//      alias interoception non compté, migration ajout seulement,
//      effets réels, couverture 30/30, zéro import maintenu ;
//   6. l'algorithme FNV-1a 32 bits écrit à la main dans les deux noyaux
//      correspond aux vecteurs connus (réplique Node de l'algorithme,
//      pas une exécution du code Lua/GDScript).
//
// Lancer : node code-noyau-conscience/tests/noyau-lua-gdscript.test.mjs
// Code de sortie 0 si tout passe, 1 sinon.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const lua = readFileSync(join(ici, "..", "noyau-conscience.lua"), "utf8");
const gd = readFileSync(join(ici, "..", "noyau_conscience.gd"), "utf8");

let ok = 0;
let echecs = 0;
function verifier(nom, condition) {
  if (condition) {
    ok += 1;
    console.log(`[OK]    ${nom}`);
  } else {
    echecs += 1;
    console.log(`[ÉCHEC] ${nom}`);
  }
}

// Code seulement (commentaires et chaînes retirés par un mini-lexeur)
// pour les contrôles d'imports et de délimiteurs : un exemple
// d'intégration hôte en commentaire n'est pas un import du cœur, et une
// apostrophe de commentaire n'ouvre pas une chaîne.
function codeSansCommentairesNiChaines(texte, marqueurCommentaire,
    guillemets) {
  let sortie = "";
  let i = 0;
  while (i < texte.length) {
    if (texte.startsWith(marqueurCommentaire, i)) {
      const fin = texte.indexOf("\n", i);
      i = fin < 0 ? texte.length : fin;
    } else if (guillemets.includes(texte[i])) {
      const guillemet = texte[i];
      i += 1;
      while (i < texte.length) {
        if (texte[i] === "\\") i += 2;
        else if (texte[i] === guillemet) { i += 1; break; }
        else i += 1;
      }
      sortie += '""';
    } else {
      sortie += texte[i];
      i += 1;
    }
  }
  return sortie;
}
function codeLua(texte) {
  return codeSansCommentairesNiChaines(texte, "--", ['"', "'"]);
}
function codeGd(texte) {
  return codeSansCommentairesNiChaines(texte, "#", ['"']);
}
const luaCode = codeLua(lua);
const gdCode = codeGd(gd);

// ------------------------------------------------------- API historique
const apiHistoriqueLua = [
  "creer", "etapeViePourAge", "etapeVie", "declencherEmotion",
  "emotionDominante", "cycle", "monologuer", "evaluerAction",
  "validerResume", "validerContenu", "niveauMemoire", "forceMemoire",
  "sensationAge", "memoriser", "verifierInfoGlobale", "repenser",
  "enregistrerVecu", "orienterReaction", "enregistrerAction",
  "demanderAttribution", "rever", "rappelerReve",
  "reglerPoidsApprentissage", "apprendre", "discuter", "reconcilier",
  "reflechirApresConflit", "faitCorrespondant", "scoreOption", "repondre",
  "proposerNaissance", "confirmerNaissance",
];
for (const nom of apiHistoriqueLua) {
  verifier(`Lua API historique : ${nom}`,
    new RegExp(`function NoyauConscience[.:]${nom}\\b`).test(luaCode));
}
const apiHistoriqueGd = [
  "creer", "etape_vie_pour_age", "etape_vie", "declencher_emotion",
  "emotion_dominante", "cycle", "evaluer_action", "valider_resume",
  "valider_contenu", "niveau_memoire", "force_memoire", "sensation_age",
  "memoriser", "repenser", "enregistrer_vecu", "orienter_reaction",
  "enregistrer_action", "demander_attribution", "rever", "rappeler_reve",
  "regler_poids_apprentissage", "apprendre", "discuter", "reconcilier",
  "reflechir_apres_conflit", "repondre", "proposer_naissance",
  "confirmer_naissance", "demonstration",
];
for (const nom of apiHistoriqueGd) {
  verifier(`GDScript API historique : ${nom}`,
    new RegExp(`func ${nom}\\b`).test(gdCode));
}

// ---------------------------------------------------------- API boucle
const apiBoucleLua = [
  "vivre", "preparerExperience", "accomplirExperience", "imaginer",
  "recevoirInformation", "percevoirBoucle", "evaluerMoraleBoucle",
  "controlerAvatarPetitCerveau", "chercherSouvenirsBoucle",
  "ajouterPredictionBoucle", "reverBoucle", "consoliderBoucle",
  "avancerTempsBoucle", "reparerCulpabiliteBoucle", "repondreBoucle",
  "indicateursBoucle", "ablationBoucle", "exporterEtatBoucle",
  "restaurerEtatBoucle", "importerEtatBoucle",
];
for (const nom of apiBoucleLua) {
  verifier(`Lua API boucle : ${nom}`,
    new RegExp(`function NoyauConscience[.:]${nom}\\b`).test(luaCode));
}
const apiBoucleGd = [
  "vivre", "preparer_experience", "accomplir_experience", "imaginer",
  "recevoir_information", "percevoir_boucle", "evaluer_morale_boucle",
  "controler_avatar_petit_cerveau", "chercher_souvenirs_boucle",
  "ajouter_prediction_boucle", "rever_boucle", "consolider_boucle",
  "avancer_temps_boucle", "reparer_culpabilite_boucle", "repondre_boucle",
  "indicateurs_boucle", "ablation_boucle", "exporter_etat_boucle",
  "restaurer_etat_boucle", "importer_etat_boucle",
];
for (const nom of apiBoucleGd) {
  verifier(`GDScript API boucle : ${nom}`,
    new RegExp(`func ${nom}\\b`).test(gdCode));
}

// ----------------------------------------------------- contrat de boucle
const etapes = ["perception", "ressenti", "monde_virtuel", "monologue",
  "objectif", "action", "consequence", "enregistrement", "adaptation"];
function etapesDansOrdre(texte) {
  let position = -1;
  for (const etape of etapes) {
    const suivante = texte.indexOf(`"${etape}"`, position + 1);
    if (suivante < 0) return false;
    position = suivante;
  }
  return true;
}
// La première occurrence ordonnée doit être la constante ETAPES_BOUCLE.
verifier("Lua étapes de boucle dans l'ordre",
  etapesDansOrdre(lua.slice(lua.indexOf("ETAPES_BOUCLE"))));
verifier("GDScript étapes de boucle dans l'ordre",
  etapesDansOrdre(gd.slice(gd.indexOf("ETAPES_BOUCLE"))));

const marqueursContrat = [
  ["zones différenciées", ["zone-memoire", "zone-projection", "zone-miroir"]],
  ["sources distinguées",
    ['"vecu"', '"imagine"', '"reve"', '"information-recue"']],
  ["avatar petit cerveau",
    ["avatar_petit_cerveau", "controle_par_conscient",
     "interruptions_conscient", "modulations_pendant_enregistrement",
     "efface-puis-a-reconstruire", "reconstruit-renforce",
     "valeur_identitaire"]],
  ["morale négation/contexte",
    ["negation_detectee", "voler vers", "tuer le temps",
     "se deplacer dans les airs"]],
  ["culpabilité réparable/décroissante",
    ["reparations", "derniere_baisse_jour"]],
  ["apprentissage trois zones",
    ["ressentis_futurs", "preferences", "petit_cerveau"]],
  ["attention limitée", ["capacite", "attention"]],
  ["prédictions/surprise", ["predictions", "surprise", "en-attente"]],
  ["sommeil/rêves/consolidation",
    ["sommeil", "dernier_reve", "consolidations"]],
  ["perception/corps/capteurs",
    ["capteurs", "schema", "proprioception", "interoception",
     "fiabilite_moyenne"]],
  ["persistance exacte",
    ["boucle-fonctionnelle", "somme_controle",
     "somme de controle invalide"]],
  ["indicateurs honnêtes",
    ["aucun pourcentage", "de vraie conscience", "differenciation"]],
];
for (const [nom, marqueurs] of marqueursContrat) {
  verifier(`Lua contrat : ${nom}`,
    marqueurs.every((m) => lua.includes(m)));
  verifier(`GDScript contrat : ${nom}`,
    marqueurs.every((m) => gd.includes(m)));
}

// Intégration hôte branchée sans casser l'historique : cycle, discuter
// et naissance confirmée font vivre la boucle.
verifier("Lua cycle/discuter/naissance branchés sur vivre",
  (luaCode.match(/:vivre\(/g) || []).length >= 5
  && luaCode.includes("avancerTempsBoucle(dtJours)"));
verifier("GDScript cycle/discuter/naissance branchés sur vivre",
  (gdCode.match(/\.vivre\(|[^_]vivre\(/g) || []).length >= 5
  && gdCode.includes("avancer_temps_boucle(dt)"));

// Démonstrations intégrées : vérifications de boucle présentes des deux
// côtés (à exécuter dans Lua/Godot, pas ici).
verifier("Lua démo : vérifications de boucle présentes",
  lua.includes("boucle : étapes dans l'ordre")
  && lua.includes("export/import exact aller-retour"));
verifier("GDScript démo : vérifications de boucle présentes",
  gd.includes("boucle : étapes dans l'ordre")
  && gd.includes("export/import exact aller-retour"));

// ------------------------------------------------------------- code pur
// Lua : aucun require/import dans le code, aucun os/io/package/debug/
// coroutine/utf8 ; seules les primitives math/string/table du runtime.
verifier("Lua code pur : aucun require dans le code",
  !/\brequire\s*\(/.test(luaCode));
verifier("Lua code pur : aucun os/io/package/debug/coroutine/utf8",
  !/\b(os|io|package|debug|coroutine|utf8)\./.test(luaCode));
const primitivesLua = new Set(
  [...luaCode.matchAll(/\b(math|string|table)\.([A-Za-z_]+)/g)]
    .map((m) => `${m[1]}.${m[2]}`));
const primitivesLuaPermises = new Set([
  "math.abs", "math.cos", "math.floor", "math.huge", "math.max",
  "math.min", "math.sin", "math.sqrt",
  "string.char", "string.format",
  "table.concat", "table.insert", "table.remove", "table.sort",
]);
verifier("Lua code pur : primitives runtime limitées à la liste justifiée",
  [...primitivesLua].every((p) => primitivesLuaPermises.has(p)));
console.log(`       primitives Lua utilisées : ${
  [...primitivesLua].sort().join(", ")}`);

// GDScript : aucun preload/load, aucune classe moteur d'intégration
// (JSON, FileAccess, OS, Time, Engine, HashingContext, arbre de scène).
verifier("GDScript code pur : aucun preload/load",
  !/\b(preload|load)\s*\(/.test(gdCode));
verifier("GDScript code pur : aucune classe moteur d'intégration",
  !/\b(JSON|FileAccess|DirAccess|OS|Time|Engine|HashingContext|HTTPRequest|get_tree|get_node)\b/
    .test(gdCode));
verifier("GDScript code pur : extends RefCounted seulement",
  /^class_name NoyauConscience\nextends RefCounted/m.test(gd));

// Aucun pourcentage de vraie conscience revendiqué : la seule mention
// est la négation honnête.
for (const [nom, texte] of [["Lua", lua], ["GDScript", gd]]) {
  const revendications = [...texte.matchAll(/vraie conscience/g)]
    .filter((m) => !texte.slice(Math.max(0, m.index - 80), m.index)
      .includes("pourcentage"));
  verifier(`${nom} honnêteté : aucun pourcentage de vraie conscience`,
    revendications.length === 0);
}

// ------------------------------------------- FNV-1a : vecteurs connus
// Réplique Node de l'algorithme écrit à la main dans les deux noyaux
// (offset 2166136261, prime 16777619, octets UTF-8). Vérifie le choix
// d'algorithme et ses constantes, pas l'exécution Lua/GDScript.
function fnv1a(texte) {
  let h = 2166136261;
  for (const octet of Buffer.from(texte, "utf8")) {
    h = (h ^ octet) >>> 0;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}
verifier("FNV-1a vecteur connu : chaîne vide", fnv1a("") === "811c9dc5");
verifier("FNV-1a vecteur connu : « a »", fnv1a("a") === "e40c292c");
verifier("FNV-1a vecteur connu : « foobar »", fnv1a("foobar") === "bf9cf968");
verifier("Lua FNV-1a : constantes écrites dans le code pur",
  luaCode.includes("2166136261") && luaCode.includes("16777619"));
verifier("GDScript FNV-1a : constantes écrites dans le code pur",
  gdCode.includes("2166136261") && gdCode.includes("16777619"));

// JSON canonique maison présent des deux côtés (sérialiseur + analyseur).
verifier("Lua JSON canonique maison : sérialiseur et analyseur",
  luaCode.includes("jsonCanoniqueBoucle")
  && luaCode.includes("analyserJsonBoucle"));
verifier("GDScript JSON canonique maison : sérialiseur et analyseur",
  gdCode.includes("_json_canonique_boucle")
  && gdCode.includes("_analyser_json_boucle"));


// ------------------------------------------------- 30 sens canoniques
const SENS_30 = ["vue", "ouie", "odorat", "gout", "toucher", "vibration",
  "etirement-peau", "proprioception", "kinesthesie", "equilibre",
  "acceleration-lineaire", "rotation-tete", "chaleur", "froid",
  "douleur-mecanique", "douleur-thermique", "douleur-chimique",
  "demangeaison", "faim", "soif", "satiete", "nausee", "besoin-uriner",
  "besoin-defequer", "respiration", "rythme-cardiaque",
  "tension-viscerale", "energie-glycemie", "fatigue", "agence-corps"];
const CATEGORIES_SENS = {
  "vue": "recepteurs-externes", "ouie": "recepteurs-externes",
  "odorat": "recepteurs-externes", "gout": "recepteurs-externes",
  "toucher": "recepteurs-externes", "vibration": "recepteurs-externes",
  "etirement-peau": "recepteurs-externes",
  "proprioception": "proprio-vestibulaire",
  "kinesthesie": "proprio-vestibulaire",
  "equilibre": "proprio-vestibulaire",
  "acceleration-lineaire": "proprio-vestibulaire",
  "rotation-tete": "proprio-vestibulaire",
  "chaleur": "recepteurs-externes", "froid": "recepteurs-externes",
  "douleur-mecanique": "recepteurs-externes",
  "douleur-thermique": "recepteurs-externes",
  "douleur-chimique": "recepteurs-externes",
  "demangeaison": "recepteurs-externes",
  "faim": "interoception", "soif": "interoception",
  "satiete": "interoception", "nausee": "interoception",
  "besoin-uriner": "interoception", "besoin-defequer": "interoception",
  "respiration": "interoception", "rythme-cardiaque": "interoception",
  "tension-viscerale": "interoception",
  "energie-glycemie": "interoception", "fatigue": "interoception",
  "agence-corps": "perception-integree",
};
function listeSens(texte, marqueur, fin) {
  const debut = texte.indexOf(marqueur);
  if (debut < 0) return [];
  const blocListe = texte.slice(debut, texte.indexOf(fin, debut));
  return [...blocListe.matchAll(/"([a-z][a-z-]*)"/g)].map((m) => m[1])
    .filter((x) => SENS_30.includes(x));
}
verifier("sens : liste canonique unique 30 clés, ordre exact (Lua)",
  JSON.stringify(listeSens(lua, "NoyauConscience.SENS_CANONIQUES_30 =", "}")) ===
    JSON.stringify(SENS_30));
verifier("sens : liste canonique unique 30 clés, ordre exact (GDScript)",
  JSON.stringify(listeSens(gd, "const SENS_CANONIQUES_30 :=", "]")) ===
    JSON.stringify(SENS_30));
for (const cle of SENS_30) {
  verifier(`sens défini + catégorie : ${cle}`,
    lua.includes(`{"${cle}", "${CATEGORIES_SENS[cle]}"`) &&
    gd.includes(`["${cle}", "${CATEGORIES_SENS[cle]}"`));
}
verifier("sens : catégories 13/5/11/1 dans la table canonique",
  Object.values(CATEGORIES_SENS)
    .filter((c) => c === "recepteurs-externes").length === 13 &&
  Object.values(CATEGORIES_SENS)
    .filter((c) => c === "proprio-vestibulaire").length === 5 &&
  Object.values(CATEGORIES_SENS)
    .filter((c) => c === "interoception").length === 11 &&
  Object.values(CATEGORIES_SENS)
    .filter((c) => c === "perception-integree").length === 1);
for (const champ of ["valeur", "intensite", "fiabilite", "seuil",
    "adaptation", "source", "categorie", "compte_dans_couverture"]) {
  verifier(`sens : champ d'état ${champ} (Lua + GDScript)`,
    lua.includes(champ) && gd.includes(`"${champ}"`));
}
verifier("sens : alias interoception agrégé non compté (Lua + GDScript)",
  lua.includes("ALIAS_INTEROCEPTION_BOUCLE") &&
  gd.includes("ALIAS_INTEROCEPTION_BOUCLE") &&
  lua.includes("alias-herite-agrege") &&
  gd.includes("alias-herite-agrege") &&
  lua.includes("compte_dans_couverture = false") &&
  gd.includes('"compte_dans_couverture": false') &&
  lua.includes("agrege_de") && gd.includes('"agrege_de"'));
for (const nom of ["lireSensBoucle", "ecrireSensBoucle",
    "couvertureSensBoucle", "migrerSensBoucle"]) {
  verifier(`Lua API sens : ${nom}`,
    new RegExp(`function NoyauConscience[.:]${nom}\\b`).test(luaCode));
}
for (const nom of ["lire_sens_boucle", "ecrire_sens_boucle",
    "couverture_sens_boucle", "migrer_sens_boucle"]) {
  verifier(`GDScript API sens : ${nom}`,
    new RegExp(`func ${nom}\\b`).test(gdCode));
}
verifier("sens : migration ajout seulement depuis 8 capteurs",
  lua.includes("Migration ajout seulement depuis les 8 anciens capteurs") &&
  gd.includes("Migration ajout seulement depuis les 8 anciens capteurs") &&
  lua.includes("migrerSensDepuisAnciensBoucle") &&
  gd.includes("_migrer_sens_depuis_anciens_boucle") &&
  lua.includes("migrerSensBoucleEtat(etat)") &&
  gd.includes("_migrer_sens_boucle_etat(etat_dict)"));
const effetsSens = ["souffrance:", "objectif-soulagement",
  "objectif-manger:faim", "objectif-boire:soif",
  "objectif-repos:fatigue", "objectif-repos:energie-glycemie-basse",
  "posture-prudente:equilibre-bas",
  "deplacement-prudent:proprioception-basse", "anxiete:",
  "calme:respiration-rythme-tension", "attribution-soi:agence-corps",
  "attribution-incertaine:agence-corps-basse",
  "chercher un soulagement pour"];
for (const effet of effetsSens) {
  verifier(`sens : effet réel ${effet}`,
    lua.includes(effet) && gd.includes(effet));
}
verifier("sens : perception sens/effets/couverture exposés",
  lua.includes("perception.effets_sens") &&
  lua.includes("perception.couverture_sens") &&
  lua.includes("sens_presents") &&
  gd.includes('perception["effets_sens"]') &&
  gd.includes('perception["couverture_sens"]') &&
  gd.includes('"sens_presents"'));
verifier("sens : couverture 30/30 indicateurs + ablation 7/30",
  lua.includes("sens = couvertureSensBoucleEtat(etat)") &&
  gd.includes('"sens": _couverture_sens_boucle_etat(etat)') &&
  lua.includes("sens : couverture 30/30, alias non compté") &&
  gd.includes("sens : couverture 30/30, alias non compté") &&
  lua.includes("sens : ablation retour 8 capteurs = couverture 7/30") &&
  gd.includes("sens : ablation retour 8 capteurs = couverture 7/30"));
verifier("sens : démos migration/effets présentes",
  lua.includes("sens : migration ajout seulement depuis 8 capteurs") &&
  gd.includes("sens : migration ajout seulement depuis 8 capteurs") &&
  lua.includes("sens : douleur -> souffrance + soulagement, faim -> manger") &&
  gd.includes("sens : douleur -> souffrance + soulagement, faim -> manger"));
verifier("sens : zéro import maintenu (Lua require, GDScript import/preload)",
  !/\brequire\s*\(/.test(luaCode) &&
  !/^\s*import\b/m.test(gdCode) &&
  !/\b(preload|load)\s*\(/.test(gdCode));

// Équilibre grossier des délimiteurs hors chaînes/commentaires : attrape
// une troncature, ne prouve pas la syntaxe.
function equilibre(texte, ouvrant, fermant) {
  let profondeur = 0;
  for (const c of texte) {
    if (c === ouvrant) profondeur += 1;
    if (c === fermant) profondeur -= 1;
    if (profondeur < 0) return false;
  }
  return profondeur === 0;
}

verifier("Lua délimiteurs équilibrés (hors chaînes)",
  equilibre(luaCode, "(", ")")
  && equilibre(luaCode, "{", "}"));
verifier("GDScript délimiteurs équilibrés (hors chaînes)",
  equilibre(gdCode, "(", ")")
  && equilibre(gdCode, "{", "}")
  && equilibre(gdCode, "[", "]"));
verifier("GDScript indentation par tabulations (aucun espace en tête)",
  !/^ +[^ ]/m.test(gd));

console.log(`\n== Bilan test structurel Lua/GDScript : ${ok} OK, `
  + `${echecs} échecs ==`);
console.log("Limite : Lua et Godot absents localement, code non exécuté "
  + "dans son langage ; démonstrations intégrées à lancer dans l'hôte.");
process.exit(echecs > 0 ? 1 : 0);

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
