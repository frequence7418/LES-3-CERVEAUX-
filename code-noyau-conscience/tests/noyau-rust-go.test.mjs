/*
 * Test structurel Node des noyaux Rust et Go (boucle fonctionnelle).
 * Aucun rustc/go local : ce test ne compile ni n'exécute Rust/Go. Il
 * vérifie structurellement, dans les deux fichiers :
 *  - code pur : aucun import (Rust : aucun `use`, aucune crate ; Go :
 *    aucun bloc import, aucun module tiers, pas d'encoding/json) ;
 *  - boucle complète dans l'ordre, zones différenciées, avatar sans
 *    interruption + effacement/reconstruction, sources distinguées,
 *    morale négation/idiomes, culpabilité réparable/décroissante,
 *    apprentissage trois zones, attention ≤ 2, prédictions/surprise,
 *    sommeil/rêves/consolidation/rattrapage, discussions, naissance
 *    confirmée, persistance exacte + somme de contrôle FNV-1a,
 *    indicateurs/ablations honnêtes (aucun pourcentage de vraie conscience) ;
 *  - API historique préservée et vérifications de démo boucle présentes ;
 *  - 30 sens canoniques : liste exacte, catégories, champs, alias
 *    interoception non compté, migration ajout seulement, effets
 *    réels, couverture 30/30, zéro import maintenu.
 * Usage : node code-noyau-conscience/tests/noyau-rust-go.test.mjs
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const rust = readFileSync(join(ici, "..", "noyau_conscience.rs"), "utf8");
const go = readFileSync(join(ici, "..", "noyau_conscience.go"), "utf8");

let total = 0;
let passes = 0;
const echecs = [];
function verifier(nom, condition) {
  total++;
  if (condition) {
    passes++;
    console.log("ok   " + nom);
  } else {
    echecs.push(nom);
    console.log("FAIL " + nom);
  }
}
function contientLesDeux(nom, motifsRust, motifsGo) {
  const okRust = motifsRust.every((m) => rust.includes(m));
  const okGo = motifsGo.every((m) => go.includes(m));
  verifier(nom + " [rust=" + okRust + " go=" + okGo + "]", okRust && okGo);
}

// ---------- code pur / sans bibliothèque externe ----------
verifier("rust : aucun `use`, aucune crate externe",
  !/^\s*use\s/m.test(rust) && !rust.includes("extern crate") &&
  !rust.includes("serde"));
verifier("rust : collections réimplémentées en code pur",
  rust.includes("collections en code pur") &&
  rust.includes("pub struct HashMap") && rust.includes("pub struct HashSet"));
verifier("rust : aucun chemin std:: (core/langage seulement)",
  !rust.includes("std::"));
verifier("go : aucun import du tout",
  !/^\s*import\s/m.test(go) && !go.includes("encoding/json"));
verifier("go : primitives pures locales fmt/strings/math/sort",
  go.includes("primitives pures") && go.includes("type fmtPur") &&
  go.includes("type stringsPur") && go.includes("type mathPur") &&
  go.includes("type sortPur"));
verifier("en-têtes : boucle + code pur + séparation cœur/hôte documentés",
  rust.includes("BOUCLE FONCTIONNELLE") && go.includes("Boucle fonctionnelle") &&
  rust.includes("CŒUR PUR") && go.includes("CŒUR PUR") &&
  rust.includes("INTÉGRATION HÔTE") && go.includes("INTÉGRATION HÔTE"));

// ---------- boucle complète, ordre des 9 étapes ----------
const etapes = ["perception", "ressenti", "monde_virtuel", "monologue",
  "objectif", "action", "consequence", "enregistrement", "adaptation"];
function ordreEtapes(source, marqueur) {
  const debut = source.indexOf(marqueur);
  if (debut < 0) return false;
  const bloc = source.slice(debut, debut + 400);
  const positions = etapes.map((e) => bloc.indexOf('"' + e + '"'));
  return positions.every((p, i) => p >= 0 && (i === 0 || p > positions[i - 1]));
}
verifier("étapes de boucle dans l'ordre (constante des deux langages)",
  ordreEtapes(rust, "ETAPES_BOUCLE") && ordreEtapes(go, "EtapesBoucle"));
contientLesDeux("vivre : perception/attention/prédictions",
  ["vivre_boucle", "capteurs", "truncate(2)", "surprises", "en-attente"],
  ["VivreBoucle", "Capteurs", "contenus[:2]", "surprises", "en-attente"]);
contientLesDeux("zones mémoire/projection/miroir différenciées",
  ["charge_memoire", "charge_projection", "charge_miroir",
   "simultane_au_vecu", "point_de_vue_autrui"],
  ["ChargeMemoire", "ChargeProjection", "ChargeMiroir",
   "SimultaneAuVecu", "PointDeVueAutrui"]);
contientLesDeux("objectifs trois cerveaux + arbitrage",
  ["petit_cerveau", "subconscient", "conscient", "priorites explicites"],
  ["petit_cerveau", "subconscient", "conscient", "priorites explicites"]);
contientLesDeux("avatar petit cerveau : contrôle, modulation, effacement/reconstruction",
  ["controler_avatar_boucle", "moduler_avatar_boucle",
   "efface-puis-a-reconstruire", "reconstruit-renforce",
   "sans interrompre le conscient", "interruptions_conscient"],
  ["ControlerAvatarBoucle", "modulerAvatarBoucle",
   "efface-puis-a-reconstruire", "reconstruit-renforce",
   "sans interrompre le conscient", "InterruptionsConscient"]);
contientLesDeux("sources vécu/imaginé/rêvé/reçu distinguées",
  ['"vecu"', '"imagine"', '"reve"', '"information-recue"',
   "source distinguee", "imaginer_boucle", "recevoir_information_boucle"],
  ['"vecu"', '"imagine"', '"reve"', '"information-recue"',
   "source distinguee", "ImaginerBoucle", "RecevoirInformationBoucle"]);
contientLesDeux("enregistrement niveau 1 + tag + validation deux temps",
  ["niveau=1", "morale_resume", "morale_complete", "resumes_supprimes"],
  ["niveau=1", "moraleResume", "moraleComplete", "ResumesSupprimes"]);
contientLesDeux("apprentissage trois zones à vitesses différentes",
  ["0.30 * ecart", "0.12 * ecart", "0.05 * ecart", "conflit_valeurs",
   "ressentis_futurs", "preferences"],
  ["0.30*ecart", "0.12*ecart", "0.05*ecart", "conflitValeurs",
   "RessentisFuturs", "Preferences"]);
contientLesDeux("morale : négation, idiomes, survie, péchés",
  ["voler vers", "tuer le temps", "negation", "survie_immediate", "peches"],
  ["voler vers", "tuer le temps", "negation", "SurvieImmediate", "peches"]);
contientLesDeux("culpabilité réparable et décroissante",
  ["reparer_culpabilite_boucle", "culpabilite_reparations", "powf(part / 7.0)"],
  ["ReparerCulpabiliteBoucle", "CulpabiliteReparations", "math.Pow(0.5, part/7)"]);
contientLesDeux("sommeil/rêves/consolidation/rattrapage",
  ["rever_boucle", "consolider_boucle", "avancer_temps_boucle",
   "sommeil et consolidation inclus"],
  ["ReverBoucle", "ConsoliderBoucle", "AvancerTempsBoucle",
   "sommeil et consolidation inclus"]);
contientLesDeux("discussions + réponse honnête + prédictions",
  ["discuter_boucle", "repondre_boucle", "ajouter_prediction_boucle",
   "pas de souvenir vecu"],
  ["DiscuterBoucle", "RepondreBoucle", "AjouterPredictionBoucle",
   "pas de souvenir vecu"]);
contientLesDeux("indicateurs/ablations honnêtes, aucun % de vraie conscience",
  ["indicateurs_boucle", "ablation_boucle",
   "aucun pourcentage de vraie conscience"],
  ["IndicateursBoucle", "AblationBoucle",
   "aucun pourcentage de vraie conscience"]);
verifier("aucun pourcentage de vraie conscience revendiqué (98,9 absent)",
  !rust.includes("98,9") && !rust.includes("98.9") &&
  !go.includes("98,9") && !go.includes("98.9"));
contientLesDeux("persistance exacte + somme de contrôle FNV-1a",
  ["exporter_etat_boucle", "importer_etat_boucle", "fnv1a64_boucle",
   "somme de controle invalide", "to_bits", "from_bits"],
  ["ExporterEtatBoucle", "ImporterEtatBoucle", "fnv1a64Boucle",
   "somme de controle invalide", "bitsFlottantBoucle", "flottantBitsBoucle"]);
contientLesDeux("information globale ~100 résumés semblables",
  ["former_information_globale_boucle", "seuil_information_globale"],
  ["formerInformationGlobaleBoucle", "SeuilInformationGlobale"]);

// ---------- API historique préservée ----------
for (const nom of ["nouvelle", "vivre_cycle", "memoriser", "repenser_par_tag",
  "evaluer_action", "accomplir_action", "discuter_avec", "repondre",
  "proposer_naissance", "confirmer_naissance", "avancer_jours", "rever",
  "apprendre", "etat"]) {
  verifier("rust API historique : " + nom, rust.includes("fn " + nom));
}
for (const nom of ["NouvelleConscience", "Cycle", "Memoriser", "Repenser",
  "EvaluerAction", "EnregistrerVecu", "EnregistrerAction",
  "DemanderAttribution", "Rever", "Apprendre", "Discuter", "Reconcilier",
  "ReflechirApresConflit", "Repondre", "ProposerNaissance",
  "ConfirmerNaissance", "EtapeVie"]) {
  verifier("go API historique : " + nom, go.includes("func ") && go.includes(nom));
}
verifier("naissance confirmée : aucun sans confirmation explicite (2 langages)",
  rust.includes("aucune naissance sans confirmation explicite") &&
  go.includes("aucune naissance sans confirmation explicite"));

// ---------- démos : vérifications boucle présentes ----------
for (const etiquette of ["boucle : 9 étapes", "zones différenciées",
  "avatar modulé sans interruption", "idiomes et négation",
  "imaginé jamais confondu", "export/import exact",
  "altération détectée", "rattrapage 2 jours"]) {
  verifier("démo boucle présente : " + etiquette,
    rust.includes(etiquette) && go.includes(etiquette));
}


// ---------- 30 sens canoniques (phase 3) ----------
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
function listeSens(source, marqueur, fin) {
  const debut = source.indexOf(marqueur);
  if (debut < 0) return [];
  const blocListe = source.slice(debut, source.indexOf(fin, debut));
  return [...blocListe.matchAll(/"([a-z][a-z-]*)"/g)].map((m) => m[1])
    .filter((x) => SENS_30.includes(x));
}
verifier("sens : liste canonique unique 30 clés, ordre exact (rust)",
  JSON.stringify(listeSens(rust, "pub const SENS_CANONIQUES_30", "];")) ===
    JSON.stringify(SENS_30));
verifier("sens : liste canonique unique 30 clés, ordre exact (go)",
  JSON.stringify(listeSens(go, "var SensCanoniques30", "}")) ===
    JSON.stringify(SENS_30));
for (const cle of SENS_30) {
  verifier("sens défini + catégorie : " + cle,
    rust.includes('("' + cle + '", "' + CATEGORIES_SENS[cle] + '"') &&
    go.includes('{"' + cle + '", "' + CATEGORIES_SENS[cle] + '"'));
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
contientLesDeux("sens : champs d'état complets",
  ["pub struct SensBoucle", "pub valeur", "pub intensite",
   "pub fiabilite", "pub seuil", "pub adaptation", "pub source",
   "pub categorie", "pub compte_dans_couverture"],
  ["type SensBoucle struct", "Valeur", "Intensite", "Fiabilite",
   "Seuil", "Adaptation", "Source", "Categorie",
   "CompteDansCouverture"]);
contientLesDeux("sens : alias interoception agrégé non compté",
  ["ALIAS_INTEROCEPTION_BOUCLE", "alias-herite-agrege",
   "compte_dans_couverture: false", "SENS_INTEROCEPTION_CLES"],
  ["AliasInteroceptionBoucle", "alias-herite-agrege",
   "CompteDansCouverture: false", "sensInteroceptionCles"]);
contientLesDeux("sens : API lire/écrire/couverture/migration",
  ["lire_sens_boucle", "ecrire_sens_boucle", "definir_sens_boucle",
   "couverture_sens_boucle", "migrer_sens_boucle",
   "pub struct CouvertureSensBoucle"],
  ["LireSensBoucle", "EcrireSensBoucle", "DefinirSensBoucle",
   "CouvertureSensBoucle", "MigrerSensBoucle",
   "type CouvertureSensBoucle struct"]);
contientLesDeux("sens : migration ajout seulement depuis 8 capteurs",
  ["Migration ajout seulement depuis les 8 anciens capteurs",
   "anciens_capteurs", '"capteurs.n"', "migrer_sens_boucle(&anciens)"],
  ["migration ajout seulement depuis les 8 anciens",
   "MigrerSensBoucle([]CapteurBoucle{", '"capteurs.n"',
   "etat.Sens = MigrerSensBoucle(anciens)"]);
contientLesDeux("sens : persistance champs complets sens.*",
  ['"sens.n"', ".intensite", ".seuil", ".adaptation", ".source",
   ".categorie", ".compte_dans_couverture"],
  ['"sens.n"', ".intensite", ".seuil", ".adaptation", ".source",
   ".categorie", ".compte_dans_couverture"]);
contientLesDeux("sens : effets réels souffrance/soulagement/manger/boire",
  ["souffrance:", "objectif-soulagement", "objectif-manger:faim",
   "objectif-boire:soif", "chercher un soulagement pour"],
  ["souffrance:", "objectif-soulagement", "objectif-manger:faim",
   "objectif-boire:soif", "chercher un soulagement pour"]);
contientLesDeux("sens : effets repos/prudence/anxiété/calme/agence",
  ["objectif-repos:fatigue", "objectif-repos:energie-glycemie-basse",
   "posture-prudente:equilibre-bas",
   "deplacement-prudent:proprioception-basse", "anxiete:",
   "calme:respiration-rythme-tension", "attribution-soi:agence-corps",
   "attribution-incertaine:agence-corps-basse"],
  ["objectif-repos:fatigue", "objectif-repos:energie-glycemie-basse",
   "posture-prudente:equilibre-bas",
   "deplacement-prudent:proprioception-basse", "anxiete:",
   "calme:respiration-rythme-tension", "attribution-soi:agence-corps",
   "attribution-incertaine:agence-corps-basse"]);
contientLesDeux("sens : couverture 30/30 indicateurs + résultat",
  ["sens_presents", "sens_total", "couverture_sens",
   "alias_interoception_present", "effets_sens"],
  ["SensPresents", "SensTotal", "CouvertureSens",
   "AliasInteroceptionPresent", "EffetsSens"]);
contientLesDeux("sens : démos couverture/migration/effets/ablation 7/30",
  ["sens : couverture 30/30, alias non compté",
   "sens : migration ajout seulement depuis 8 capteurs",
   "sens : douleur -> souffrance + objectif soulagement, faim -> manger",
   "sens : ablation retour 8 capteurs = couverture 7/30"],
  ["sens : couverture 30/30, alias non compté",
   "sens : migration ajout seulement depuis 8 capteurs",
   "sens : douleur -> souffrance + soulagement, faim -> manger",
   "sens : ablation retour 8 capteurs = couverture 7/30"]);
verifier("sens : zéro import maintenu (rust aucun use, go aucun import)",
  !/^\s*use\s/m.test(rust) && !/^\s*import\s/m.test(go));

// ---------- équilibre grossier des accolades (hors chaînes/commentaires) ----------
function equilibre(source) {
  let profondeur = 0;
  let min = 0;
  for (const ligne of source.split("\n")) {
    const code = ligne.replace(/\/\/.*$/, "").replace(/"(\\.|[^"\\])*"/g, '""');
    for (const c of code) {
      if (c === "{") profondeur++;
      if (c === "}") profondeur--;
      if (profondeur < min) min = profondeur;
    }
  }
  return profondeur === 0 && min >= 0;
}
verifier("accolades équilibrées (rust)", equilibre(rust));
verifier("accolades équilibrées (go)", equilibre(go));

console.log("\n" + passes + "/" + total + " vérifications structurelles réussies.");
console.log("Limite : test structurel seulement — Rust et Go non compilés " +
  "localement (aucun rustc/go), démos non exécutées ici.");
if (echecs.length > 0) {
  console.log("Échecs : " + echecs.join(" ; "));
  process.exit(1);
}

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
