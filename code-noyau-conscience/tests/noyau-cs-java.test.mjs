// Test structurel des noyaux C# et Java (boucle fonctionnelle, code pur).
// Aucun compilateur dotnet/java n'est requis : ce test lit les sources
// comme du texte et vérifie mécanismes, API, imports et équilibre des
// accolades/parenthèses/crochets. Il ne prouve PAS la compilation :
// les deux fichiers doivent encore être compilés avec dotnet et javac
// quand ils seront disponibles (limite dite franchement).
// Lancement : node tests/noyau-cs-java.test.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const cs = readFileSync(join(ici, "..", "NoyauConscience.cs"), "utf8");
const java = readFileSync(join(ici, "..", "NoyauConscience.java"), "utf8");

let reussites = 0;
let echecs = 0;
function verifier(nom, condition) {
  if (condition) {
    reussites += 1;
    console.log("[OK]   " + nom);
  } else {
    echecs += 1;
    console.log("[ÉCHEC] " + nom);
  }
}

// Retire chaînes, caractères et commentaires pour compter les délimiteurs.
function sansChainesNiCommentaires(src) {
  let out = "";
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (src.startsWith("//", i)) {
      const j = src.indexOf("\n", i);
      i = j < 0 ? src.length : j;
    } else if (src.startsWith("/*", i)) {
      const j = src.indexOf("*/", i);
      i = j < 0 ? src.length : j + 2;
    } else if (c === '"' || c === "'") {
      i += 1;
      while (i < src.length) {
        if (src[i] === "\\") i += 2;
        else if (src[i] === c) { i += 1; break; }
        else i += 1;
      }
      out += " ";
    } else {
      out += c;
      i += 1;
    }
  }
  return out;
}
function equilibre(src, ouvrant, fermant) {
  const propre = sansChainesNiCommentaires(src);
  let profondeur = 0;
  for (const c of propre) {
    if (c === ouvrant) profondeur += 1;
    else if (c === fermant) {
      profondeur -= 1;
      if (profondeur < 0) return false;
    }
  }
  return profondeur === 0;
}

const fichiers = [
  ["C#", cs],
  ["Java", java],
];
for (const [nom, src] of fichiers) {
  verifier(nom + " : accolades équilibrées", equilibre(src, "{", "}"));
  verifier(nom + " : parenthèses équilibrées", equilibre(src, "(", ")"));
  verifier(nom + " : crochets équilibrés", equilibre(src, "[", "]"));
  verifier(nom + " : aucun TODO/FIXME", !/TODO|FIXME/.test(src));
  verifier(nom + " : aucun pourcentage de vraie conscience promis",
    src.includes("aucun pourcentage de « vraie conscience »") ||
    src.includes("aucun \" +\n                    \"pourcentage de vraie conscience"));
}

// --- sans bibliothèque externe, code pur ---
const usingsCs = [...cs.matchAll(/^using\s+([^;]+);/gm)].map((m) => m[1]);
verifier("C# : seul using = System.Collections.Generic (API historique)",
  JSON.stringify(usingsCs) === JSON.stringify(["System.Collections.Generic"]));
const importsJava = [...java.matchAll(/^import\s+([^;]+);/gm)].map((m) => m[1]);
verifier("Java : seuls imports = java.util historiques (API historique)",
  JSON.stringify(importsJava) === JSON.stringify([
    "java.util.ArrayList", "java.util.HashMap", "java.util.HashSet",
    "java.util.List", "java.util.Map", "java.util.Set",
  ]));
for (const [nom, src] of fichiers) {
  const debutCoeur = src.indexOf("BOUCLE FONCTIONNELLE — CŒUR PUR");
  const finCoeur = src.indexOf("DÉMO — intégration hôte");
  const coeur = src.slice(debutCoeur, finCoeur);
  verifier(nom + " : cœur pur présent et séparé de la démo hôte",
    debutCoeur > 0 && finCoeur > debutCoeur);
  verifier(nom + " : cœur sans bibliothèque (ni Math, ni collections, ni JSON externe)",
    !/Math\.|System\.|java\.util|ArrayList|HashMap|HashSet|List<|Dictionary|StringBuilder|toLowerCase|ToLower|Character\.|String\.format|Newtonsoft|org\.json/.test(coeur));
  verifier(nom + " : structures pures maison (liste/carte/tampon/analyseur JSON)",
    coeur.includes("ListeBoucle") && coeur.includes("CarteBoucle") &&
    coeur.includes("TexteBoucle") && coeur.includes("AnalyseurJsonBoucle"));
}

for (const [nom, src] of fichiers) {
  verifier(nom + " : aucun placeholder de génération", !src.includes("@@"));
  verifier(nom + " : aucun appel bibliothèque remplaçable dans tout le fichier",
    !/Math\.|String\.format|List\.of|Character\.|toLowerCase|ToLowerInvariant|IsNullOrEmpty|\.Substring\(|\.indexOf\(|\.Replace\(|\.replace\(/.test(src));
}
verifier("C# : prélude primitives runtime présent",
  cs.includes("public static bool EstNombre") &&
  cs.includes("public static string SommeControle"));
verifier("Java : prélude primitives runtime présent",
  java.includes("public static boolean estNombre") &&
  java.includes("public static String sommeControle"));

// --- mécanismes de la boucle, dans les deux langages ---
const mecanismes = [
  "perception", "ressenti", "monde_virtuel", "monologue", "objectif",
  "action", "consequence", "enregistrement", "adaptation",
  "zone-memoire", "zone-projection", "zone-miroir",
  "simultane_au_vecu", "avatar_petit_cerveau",
  "modulations_pendant_enregistrement", "interruptions_conscient",
  "efface-puis-a-reconstruire", "reconstruit-renforce",
  "controle_par_conscient",
  "vecu", "imagine", "reve", "information-recue",
  "capteurs", "schema_corporel", "proprioception", "interoception",
  "attention", "capacite", "predictions", "surprise",
  "negation_detectee", "voler = se deplacer dans les airs",
  "tuer le temps", "culpabilite_delta", "reparations",
  "apprentissage", "ressentis_futurs", "preferences",
  "sommeil", "dernier_reve", "consolidations",
  "discussions", "relations", "memoires_separees",
  "confirmation_requise", "souvenirs_herites",
  "somme_controle", "boucle-fonctionnelle",
  "mecanisme_ablation", "differenciation",
  "tag_categorie", "temporaire", "officiel",
  "informations_globales", "resumes_supprimes",
  "pendules", "associations",
];
for (const [nom, src] of fichiers) {
  const manquants = mecanismes.filter((m) => !src.includes(m));
  verifier(nom + " : mécanismes de la boucle présents" +
    (manquants.length ? " (manquants: " + manquants.join(", ") + ")" : ""),
    manquants.length === 0);
}

// --- méthodes boucle idiomatiques ---
const methodesCs = [
  "CreerEtat", "Vivre", "PreparerExperience", "AccomplirExperience",
  "Imaginer", "RecevoirInformation", "Rever", "Consolider", "AvancerTemps",
  "ControlerAvatar", "EvaluerMorale", "ReparerCulpabilite", "RepondreBoucle",
  "Indicateurs", "Ablation", "ExporterEtat", "ImporterEtat",
  "ChercherSouvenirs", "AjouterPrediction", "DiscuterBoucle",
  "ProposerNaissanceBoucle", "ConfirmerNaissanceBoucle",
];
for (const m of methodesCs) {
  verifier("C# : méthode " + m, new RegExp("\\b" + m + "\\s*\\(").test(cs));
}
const methodesJava = [
  "creerEtat", "vivre", "preparerExperience", "accomplirExperience",
  "imaginer", "recevoirInformation", "reverBoucle", "consolider",
  "avancerTemps", "controlerAvatar", "evaluerMorale", "reparerCulpabilite",
  "repondreBoucle", "indicateurs", "ablation", "exporterEtat", "importerEtat",
  "chercherSouvenirs", "ajouterPrediction", "discuterBoucle",
  "proposerNaissanceBoucle", "confirmerNaissanceBoucle",
];
for (const m of methodesJava) {
  verifier("Java : méthode " + m, new RegExp("\\b" + m + "\\s*\\(").test(java));
}

// --- API historique préservée ---
const historiqueCs = [
  "VivreCycle", "Monologue", "MondeInterieur", "Memoriser", "RepenserParTag",
  "EvaluerAction", "AccomplirAction", "Rever", "Apprendre", "DiscuterAvec",
  "Repondre", "ProposerNaissance", "ConfirmerNaissance", "AvancerJours",
  "DeclencherEmotion", "Etat",
];
for (const m of historiqueCs) {
  verifier("C# : API historique " + m, new RegExp("\\b" + m + "\\s*\\(").test(cs));
}
const historiqueJava = [
  "vivreCycle", "monologue", "mondeInterieur", "memoriser", "repenserParTag",
  "evaluerAction", "accomplirAction", "rever", "apprendre", "discuterAvec",
  "repondre", "proposerNaissance", "confirmerNaissance", "avancerJours",
  "declencherEmotion", "etat",
];
for (const m of historiqueJava) {
  verifier("Java : API historique " + m, new RegExp("\\b" + m + "\\s*\\(").test(java));
}

// Phase 3 : 30 sens canoniques (structurel, C# et Java non compilés ici).
const SENS_ATTENDUS = [
  "vue", "ouie", "odorat", "gout", "toucher", "vibration",
  "etirement-peau", "proprioception", "kinesthesie", "equilibre",
  "acceleration-lineaire", "rotation-tete", "chaleur", "froid",
  "douleur-mecanique", "douleur-thermique", "douleur-chimique",
  "demangeaison", "faim", "soif", "satiete", "nausee",
  "besoin-uriner", "besoin-defequer", "respiration",
  "rythme-cardiaque", "tension-viscerale", "energie-glycemie",
  "fatigue", "agence-corps"];
const CATEGORIES_ATTENDUES = [
  "recepteurs-externes", "recepteurs-externes", "recepteurs-externes",
  "recepteurs-externes", "recepteurs-externes", "recepteurs-externes",
  "recepteurs-externes", "proprio-vestibulaire", "proprio-vestibulaire",
  "proprio-vestibulaire", "proprio-vestibulaire", "proprio-vestibulaire",
  "recepteurs-externes", "recepteurs-externes", "recepteurs-externes",
  "recepteurs-externes", "recepteurs-externes", "recepteurs-externes",
  "interoception", "interoception", "interoception", "interoception",
  "interoception", "interoception", "interoception", "interoception",
  "interoception", "interoception", "interoception",
  "perception-integree"];
function extraireTableauChaines(source, marqueur) {
  const debut = source.indexOf(marqueur);
  if (debut < 0) return [];
  const fin = source.indexOf("};", debut);
  const morceau = source.slice(debut, fin);
  return [...morceau.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}
for (const [nom, source, marqueurSens, marqueurCategories] of [
  ["C#", cs, "SensCanoniquesBoucle", "CategoriesSensBoucle"],
  ["Java", java, "sensCanoniquesBoucle", "categoriesSensBoucle"],
]) {
  const sens = extraireTableauChaines(source, marqueurSens);
  verifier(`${nom} sens : liste canonique exacte de 30, dans l'ordre`,
    JSON.stringify(sens) === JSON.stringify(SENS_ATTENDUS));
  const categories = extraireTableauChaines(source, marqueurCategories);
  verifier(`${nom} sens : categories 13/5/11/1 alignees`,
    JSON.stringify(categories) === JSON.stringify(CATEGORIES_ATTENDUES));
  verifier(`${nom} sens : champs valeur/intensite/fiabilite/seuil/` +
      "adaptation/source/categorie",
    ["\"valeur\"", "\"intensite\"", "\"fiabilite\"", "\"seuil\"",
     "\"adaptation\"", "\"source\"", "\"categorie\""]
      .every((champ) => source.includes(champ)));
  verifier(`${nom} sens : sources vecu/imagine/reve/information-recue`,
    ["\"vecu\"", "\"imagine\"", "\"reve\"", "\"information-recue\""]
      .every((sourceSens) => source.includes(sourceSens)));
  verifier(`${nom} sens : alias interoception agrege non compte`,
    source.includes("alias_herites") &&
    source.includes("alias-herite-agrege") &&
    source.includes("compte_dans_couverture") &&
    source.includes("agrege_de"));
  verifier(`${nom} sens : effets soulagement/manger/boire/repos/` +
      "prudents/anxiete/calme/attribution",
    ["soulager", "manger", "boire", "se reposer", "prudents",
     "anxiete", "calme", "attribution_corps"]
      .every((mot) => source.includes(mot)));
  verifier(`${nom} sens : couverture et objectifs sensoriels`,
    source.includes("couverture_sens") &&
    source.includes("objectifs_sensoriels") &&
    source.includes("effets_sensoriels"));
}
verifier("C# sens : API LireSens/EcrireSens/CouvertureSens + migration",
  ["LireSens", "EcrireSens", "CouvertureSens", "MigrerSensEtat",
   "CouvertureSensEtat", "AppliquerEffetsSens",
   "RecalculerObjectifsSensoriels", "CreerCapteursSens"]
    .every((m) => cs.includes(m)));
verifier("Java sens : API lireSens/ecrireSens/couvertureSens + migration",
  ["lireSens", "ecrireSens", "couvertureSens", "migrerSensEtat",
   "couvertureSensEtat", "appliquerEffetsSens",
   "recalculerObjectifsSensoriels", "creerCapteursSens"]
    .every((m) => java.includes(m)));
verifier("C#/Java sens : ancien modele 8 capteurs remplace",
  !cs.includes('"interoception", Capteur(0.85') &&
  !java.includes('"interoception", capteur(0.85'));

console.log(
  "\nVérifications structurelles : " + reussites + " réussies, " +
  echecs + " échouées.");
console.log(
  "Limite honnête : test structurel seulement, aucun dotnet/java local ; " +
  "la compilation et l'exécution C#/Java restent à faire avec les outils " +
  "des langages.");
process.exit(echecs === 0 ? 0 : 1);

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
