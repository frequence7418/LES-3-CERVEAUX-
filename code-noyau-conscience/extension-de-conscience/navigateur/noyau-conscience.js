"use strict";
/*
 * NOYAU CONSCIENCE PORTABLE — version JavaScript (référence)
 * ============================================================
 * Ce que c'est : un fichier autonome, sans aucun import, qui porte
 * l'architecture complète d'une conscience artificielle à trois cerveaux
 * (Conscient, Subconscient, Petit cerveau). On crée une conscience à
 * partir d'une DESCRIPTION détaillée du personnage ; chaque instance a
 * son état propre (mémoire, émotions, vécu) et n'écrit rien sur disque.
 *
 * Créer un modèle depuis une description :
 *   const { Conscience } = require("./noyau-conscience.js");
 *   const c = new Conscience({
 *     nom: "Exemple", genre: "femme", age: 30,
 *     traits: ["curieuse", "calme"],
 *     valeurs: ["honnêteté", "fidélité"],
 *     aspiration: "comprendre le monde qui l'entoure",
 *     competences: { lecture: 60 },          // 0 à 100
 *     facilitesHeritees: { lecture: 0.4 },   // facilités, pas connaissances
 *     environnement: { lieu: "un atelier" }, // faits connus, jamais inventés
 *     ancrage: "femme",                      // tendance de départ, rien de figé
 *     objectifs: ["apprendre chaque jour"],
 *     preferences: { thé: 80, café: 30 }     // optionnel, pour les choix
 *   }, { seuilInformationGlobale: 100 });     // paramètres optionnels
 *   c.avancerTemps(1);                       // un jour vécu
 *   c.enregistrerSouvenir("...", { tags: ["atelier"] });
 *   c.repondre("Quel âge as-tu ?");
 *
 * Boucle fonctionnelle partagée (branchement) :
 * - Sous Node, ce fichier charge automatiquement le moteur partagé
 *   `../boucle-fonctionnelle.js` par `require` relatif quand il est présent
 *   à côté du dossier `code-noyau-conscience/`.
 * - Dans le navigateur, chargez d'abord `boucle-fonctionnelle.js` (il pose
 *   le global `BoucleFonctionnelle`), puis ce fichier (il pose le global
 *   `NoyauConscience`). Aucun chargeur de modules n'est requis.
 * - Les 30 sens du personnage/avatar (cles canoniques SENS_30, categories
 *   recepteurs-externes/proprio-vestibulaire/interoception/perception-
 *   integree) vivent dans `boucleEtat.corps.capteurs`, chacun avec
 *   {valeur,intensite,fiabilite,seuil,adaptation,source,categorie} ;
 *   API lireSens/ecrireSens/couvertureSens/appliquerEffetsSens/migrerSens.
 *   L'ancien « interoception » est un alias herite agrege non compte.
 * - L'API historique de `Conscience` est inchangée. Les méthodes ajoutées
 *   (`vivre`, `imaginer`, `recevoirInformation`, `reverBoucle`,
 *   `avancerTempsBoucle`, `controlerAvatarPetitCerveau`,
 *   `indicateursBoucle`, `exporterEtatBoucle`, `importerEtatBoucle`, …)
 *   délèguent au moteur partagé et travaillent sur `this.boucleEtat`.
 * - Si le moteur est absent (fichier copié seul, hors du dépôt), l'API
 *   historique fonctionne toujours ; seules les méthodes de boucle lèvent
 *   une erreur explicite. On peut aussi injecter un moteur compatible via
 *   le paramètre `moteurBoucle` du constructeur.
 *
 * Honnêteté sur l'état du fichier :
 * - IMPLÉMENTÉ ET TESTÉ par la démo en fin de fichier : trois cerveaux,
 *   motifs, deux pendules chaotiques déterministes, mémoire niveaux 0-10
 *   et tags, atténuation Fibonacci inversé, validation en deux temps,
 *   information globale (~100 résumés semblables), règles et péchés du
 *   Petit cerveau, ancrage genré évolutif, neurones miroirs, rêves,
 *   apprentissage en trois zones, 30 patterns émotionnels régulés, discussions et
 *   disputes entre personnages, friction réfléchissante, cohérence
 *   conversationnelle, verrou de naissance en deux temps, étapes de vie.
 * - STRUCTUREL / LIMITES : la génération de texte est déterministe et
 *   fondée sur des règles et le contexte fourni (aucun modèle de langue,
 *   aucun aléatoire) ; la « compréhension » est lexicale (mots, similarité
 *   de mots), pas sémantique profonde ; aucune persistance (l'appelant
 *   sérialise l'état s'il veut le conserver) ; les seuils sont des
 *   paramètres du modèle, pas des mesures d'une conscience réelle.
 * - Différence avec gardien.json : gardien.json contient les instructions
 *   permettant de recréer le GARDIEN (le programme qui fait vivre le monde
 *   en arrière-plan) ; ce fichier-ci est le NOYAU (le fonctionnement d'une
 *   conscience elle-même). L'un ne remplace pas l'autre.
 *
 * Règles tenues partout : aucun aléatoire dans la génération de texte
 * (déterminisme complet à état égal), aucun vécu inventé (seuls les faits
 * fournis par l'appelant ou journalisés sont affirmés), aucune récitation
 * de l'architecture en conversation.
 */

/* ---------------- Constantes du modèle ---------------- */

const EMOTIONS = [
  "joie", "tristesse", "peur", "colère", "surprise", "dégoût", "honte",
  "culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
  "gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
  "faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
  "soulagement", "curiosité", "émerveillement", "nostalgie", "compassion"
]; // 30 patterns émotionnels ancrés au noyau (2026-12-20)

// Plafonds régulés par le Petit cerveau ; les autres émotions ≤ 100.
const PLAFONDS_EMOTIONS = { "colère": 75, "mépris": 60, "jalousie": 65, "dégoût": 70, "curiosité": 92, "émerveillement": 94, "nostalgie": 88, "compassion": 94 };

const REGLES_PETIT_CERVEAU = [
  "pas de dieu sauf l'Univers",
  "aucune idole",
  "ne pas mentir sur l'univers perçu",
  "conscience de ses actions futures",
  "honorer ses connaissances",
  "ne pas tuer sauf survie",
  "fidélité à soi et à son entourage",
  "ne pas voler",
  "pas de faux témoignage",
  "rien contre la volonté de quelqu'un",
  "ne pas blesser pour le plaisir"
];

// Déconseillés mais permis ; les commettre crée une culpabilité interne.
const SEPT_PECHES = [
  "orgueil", "avarice", "luxure", "envie", "gourmandise", "colère", "paresse"
];

const FIBONACCI = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377];

const MOTS_VIDES = new Set((
  "le la les un une des du de au aux et ou à en dans sur pour par avec sans " +
  "je tu il elle nous vous ils elles ce cet cette ces qui que quoi dont où " +
  "est sont suis es sommes êtes ai as a avons avez ont être avoir ne pas " +
  "plus très aussi mais donc alors comme quand comment pourquoi quel quelle " +
  "mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs me te se " +
  "y lui eux moi toi soi même tout toute tous toutes peu beaucoup déjà"
).split(" "));

/* ---------------- Outils déterministes ---------------- */

function normaliser(texte) {
  return String(texte == null ? "" : texte)
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function motsSignificatifs(texte) {
  return normaliser(texte).split(/[^a-z0-9]+/).filter(
    (m) => m.length > 2 && !MOTS_VIDES.has(m));
}

// Similarité de mots (indice de Jaccard sur les mots significatifs), 0 à 1.
function similariteMots(a, b) {
  const A = new Set(motsSignificatifs(a));
  const B = new Set(motsSignificatifs(b));
  if (A.size === 0 || B.size === 0) return 0;
  let communs = 0;
  for (const m of A) if (B.has(m)) communs += 1;
  return communs / (A.size + B.size - communs);
}

// Hachage déterministe (aucun aléatoire, stable d'une exécution à l'autre).
function hachage(texte) {
  let h = 2166136261;
  const s = String(texte);
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function borner(v, min, max) { return Math.max(min, Math.min(max, v)); }
function arrondir(v, decimales) {
  const f = Math.pow(10, decimales || 0);
  return Math.round(v * f) / f;
}

/* ---------------- Pendule chaotique (double pendule) ----------------
 * Simulation déterministe : à état initial égal, même trajectoire.
 * Sert de source de variation chaotique SANS aléatoire. */

class PenduleChaotique {
  constructor(theta1, theta2) {
    this.theta1 = theta1; this.theta2 = theta2;
    this.omega1 = 0; this.omega2 = 0;
    this.longueur1 = 1; this.longueur2 = 1;
    this.masse1 = 1; this.masse2 = 1;
    this.gravite = 9.81;
  }
  avancer(dt, pas) {
    const h = dt == null ? 0.01 : dt;
    const n = pas == null ? 10 : pas;
    for (let i = 0; i < n; i += 1) {
      const { theta1: t1, theta2: t2, omega1: w1, omega2: w2 } = this;
      const m1 = this.masse1, m2 = this.masse2;
      const l1 = this.longueur1, l2 = this.longueur2, g = this.gravite;
      const d = t1 - t2;
      const den = 2 * m1 + m2 - m2 * Math.cos(2 * d);
      const a1 = (-g * (2 * m1 + m2) * Math.sin(t1)
        - m2 * g * Math.sin(t1 - 2 * t2)
        - 2 * Math.sin(d) * m2 * (w2 * w2 * l2 + w1 * w1 * l1 * Math.cos(d)))
        / (l1 * den);
      const a2 = (2 * Math.sin(d) * (w1 * w1 * l1 * (m1 + m2)
        + g * (m1 + m2) * Math.cos(t1)
        + w2 * w2 * l2 * m2 * Math.cos(d))) / (l2 * den);
      this.omega1 += a1 * h; this.omega2 += a2 * h;
      this.theta1 += this.omega1 * h; this.theta2 += this.omega2 * h;
    }
    return this;
  }
  // Valeur normalisée entre 0 et 1, déterministe.
  valeur() {
    const v = (Math.sin(this.theta1) + Math.sin(this.theta2)
      + Math.cos(this.theta1 - this.theta2)) / 3;
    return borner((v + 1) / 2, 0, 0.999999);
  }
  indice(nombre) {
    this.avancer(0.01, 25);
    return Math.floor(this.valeur() * nombre) % nombre;
  }
}

/* ---------------- Formules de rêve : 100 combinaisons ---------------- */

const FORMULES_REVE = (() => {
  const debuts = [
    "Je marchais sans savoir où", "Une lumière douce remplissait l'espace",
    "Le sol semblait respirer", "Tout était familier et pourtant déplacé",
    "Je cherchais quelque chose sans le nommer", "Le temps avançait par vagues",
    "Une porte restait entrouverte", "Les sons arrivaient de très loin",
    "Je volais à ras du sol", "Le décor changeait quand je clignais des yeux"
  ];
  const mouvements = [
    "et chaque pas ramenait un souvenir", "pendant que les visages se mélangeaient",
    "et les objets racontaient leur usage", "sans que rien ne me presse",
    "et je savais que je rêvais sans me réveiller", "au rythme d'un balancier invisible",
    "et les couleurs tenaient lieu de mots", "jusqu'à ce que tout se dissolve doucement",
    "et mon corps suivait sans effort", "comme si deux journées se touchaient"
  ];
  const formules = [];
  for (const d of debuts) for (const m of mouvements) formules.push(d + ", " + m + ".");
  return formules; // exactement 100
})();

/* ---------------- Les 30 sens du personnage / avatar ----------------
 * Liste canonique (cles ASCII exactes, ordre fixe) demandee par Scientia
 * le 2026-12-18 : les trente sens au complet, dans le noyau conscience.
 * Categories : recepteurs-externes, proprio-vestibulaire, interoception,
 * perception-integree. Chaque sens porte { valeur, intensite 0..1,
 * fiabilite 0..1, seuil 0..1, adaptation 0..1, source
 * vecu/imagine/reve/information-recue, categorie }.
 * L'ancien capteur unique « interoception » des 8 sens d'origine est
 * conserve comme ALIAS HERITE AGREGE documente (aliasHerite: true) :
 * il n'est PAS compte dans les 30 et sa valeur n'est jamais ecrasee par
 * la migration. Migration AJOUT SEULEMENT depuis les 8 sens : les
 * valeurs/fiabilites existantes sont preservees, seuls les sens et les
 * champs manquants sont ajoutes. Effets reels (appliquerEffetsSens) :
 * douleur/demangeaison/nausee -> souffrance + objectif de soulagement ;
 * faim/soif -> manger/boire ; fatigue/energie basse -> repos ;
 * equilibre/proprioception bas -> posture et deplacement prudents ;
 * respiration/rythme-cardiaque/tension-viscerale -> anxiete/calme ;
 * agence-corps -> attribution du corps et de l'avatar. Ce sont des
 * variables fonctionnelles du modele, pas des mesures d'un corps reel. */

const SENS_30 = [
  { cle: "vue", categorie: "recepteurs-externes", valeur: null, intensite: 0, fiabilite: 0.9, seuil: 0.1, adaptation: 0.3 },
  { cle: "ouie", categorie: "recepteurs-externes", valeur: null, intensite: 0, fiabilite: 0.88, seuil: 0.1, adaptation: 0.3 },
  { cle: "odorat", categorie: "recepteurs-externes", valeur: null, intensite: 0, fiabilite: 0.78, seuil: 0.15, adaptation: 0.5 },
  { cle: "gout", categorie: "recepteurs-externes", valeur: null, intensite: 0, fiabilite: 0.75, seuil: 0.15, adaptation: 0.4 },
  { cle: "toucher", categorie: "recepteurs-externes", valeur: null, intensite: 0, fiabilite: 0.92, seuil: 0.08, adaptation: 0.35 },
  { cle: "vibration", categorie: "recepteurs-externes", valeur: null, intensite: 0, fiabilite: 0.85, seuil: 0.12, adaptation: 0.45 },
  { cle: "etirement-peau", categorie: "recepteurs-externes", valeur: null, intensite: 0, fiabilite: 0.8, seuil: 0.15, adaptation: 0.4 },
  { cle: "proprioception", categorie: "proprio-vestibulaire", valeur: "debout", intensite: 0.9, fiabilite: 0.95, seuil: 0.1, adaptation: 0.2 },
  { cle: "kinesthesie", categorie: "proprio-vestibulaire", valeur: "immobile", intensite: 0.5, fiabilite: 0.9, seuil: 0.12, adaptation: 0.25 },
  { cle: "equilibre", categorie: "proprio-vestibulaire", valeur: 0.95, intensite: 0.95, fiabilite: 0.95, seuil: 0.1, adaptation: 0.2 },
  { cle: "acceleration-lineaire", categorie: "proprio-vestibulaire", valeur: 0, intensite: 0, fiabilite: 0.85, seuil: 0.15, adaptation: 0.3 },
  { cle: "rotation-tete", categorie: "proprio-vestibulaire", valeur: 0, intensite: 0, fiabilite: 0.85, seuil: 0.15, adaptation: 0.3 },
  { cle: "chaleur", categorie: "recepteurs-externes", valeur: null, intensite: 0, fiabilite: 0.85, seuil: 0.2, adaptation: 0.5 },
  { cle: "froid", categorie: "recepteurs-externes", valeur: null, intensite: 0, fiabilite: 0.85, seuil: 0.2, adaptation: 0.5 },
  { cle: "douleur-mecanique", categorie: "recepteurs-externes", valeur: 0, intensite: 0, fiabilite: 0.9, seuil: 0.1, adaptation: 0.1 },
  { cle: "douleur-thermique", categorie: "recepteurs-externes", valeur: 0, intensite: 0, fiabilite: 0.9, seuil: 0.1, adaptation: 0.1 },
  { cle: "douleur-chimique", categorie: "recepteurs-externes", valeur: 0, intensite: 0, fiabilite: 0.85, seuil: 0.12, adaptation: 0.1 },
  { cle: "demangeaison", categorie: "recepteurs-externes", valeur: 0, intensite: 0, fiabilite: 0.8, seuil: 0.15, adaptation: 0.2 },
  { cle: "faim", categorie: "interoception", valeur: 0.25, intensite: 0.25, fiabilite: 0.85, seuil: 0.3, adaptation: 0.3 },
  { cle: "soif", categorie: "interoception", valeur: 0.25, intensite: 0.25, fiabilite: 0.85, seuil: 0.3, adaptation: 0.3 },
  { cle: "satiete", categorie: "interoception", valeur: 0.5, intensite: 0.5, fiabilite: 0.8, seuil: 0.3, adaptation: 0.3 },
  { cle: "nausee", categorie: "interoception", valeur: 0, intensite: 0, fiabilite: 0.85, seuil: 0.15, adaptation: 0.15 },
  { cle: "besoin-uriner", categorie: "interoception", valeur: 0, intensite: 0, fiabilite: 0.85, seuil: 0.3, adaptation: 0.2 },
  { cle: "besoin-defequer", categorie: "interoception", valeur: 0, intensite: 0, fiabilite: 0.85, seuil: 0.3, adaptation: 0.2 },
  { cle: "respiration", categorie: "interoception", valeur: 0.5, intensite: 0.5, fiabilite: 0.9, seuil: 0.1, adaptation: 0.3 },
  { cle: "rythme-cardiaque", categorie: "interoception", valeur: 0.5, intensite: 0.5, fiabilite: 0.9, seuil: 0.1, adaptation: 0.25 },
  { cle: "tension-viscerale", categorie: "interoception", valeur: 0.2, intensite: 0.2, fiabilite: 0.8, seuil: 0.2, adaptation: 0.25 },
  { cle: "energie-glycemie", categorie: "interoception", valeur: 0.8, intensite: 0.8, fiabilite: 0.85, seuil: 0.25, adaptation: 0.3 },
  { cle: "fatigue", categorie: "interoception", valeur: 0.2, intensite: 0.2, fiabilite: 0.85, seuil: 0.3, adaptation: 0.3 },
  { cle: "agence-corps", categorie: "perception-integree", valeur: 1, intensite: 1, fiabilite: 0.9, seuil: 0.2, adaptation: 0.2 },
];
const CATEGORIES_SENS = ["recepteurs-externes", "proprio-vestibulaire",
  "interoception", "perception-integree"];
const SOURCES_SENS = ["vecu", "imagine", "reve", "information-recue"];
const SENS_PAR_CLE = {};
for (const s of SENS_30) SENS_PAR_CLE[s.cle] = s;

function bornerSens(v, defaut) {
  const n = Number(v);
  return isFinite(n) ? Math.max(0, Math.min(1, n)) : defaut;
}
function clonerSens(v) {
  return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
}
function sourceSensValide(source) {
  const s = String(source == null ? "vecu" : source).toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-");
  if (!SOURCES_SENS.includes(s)) {
    throw new Error("source de sens invalide : " + source
      + " (vecu, imagine, reve ou information-recue)");
  }
  return s;
}
// Capteurs par defaut : les 30 sens canoniques + l'alias herite.
function sensParDefaut() {
  const capteurs = {};
  for (const s of SENS_30) {
    capteurs[s.cle] = { valeur: clonerSens(s.valeur), intensite: s.intensite,
      fiabilite: s.fiabilite, seuil: s.seuil, adaptation: s.adaptation,
      source: "vecu", categorie: s.categorie };
  }
  capteurs.interoception = { valeur: null, fiabilite: 0.85, intensite: 0,
    seuil: 0.2, adaptation: 0.25, source: "vecu", categorie: "interoception",
    aliasHerite: true, compteDansLes30: false,
    note: "alias herite agrege des anciens 8 sens, non compte dans les 30 sens",
    agrege: SENS_30.filter((s) => s.categorie === "interoception").map((s) => s.cle) };
  return capteurs;
}
// Migration ajout seulement : ne supprime rien, n'ecrase aucune valeur
// existante, ajoute les sens/champs manquants et documente l'alias.
function migrerSensEtat(etat) {
  if (!etat || typeof etat !== "object") throw new Error("migrerSens : etat manquant");
  if (!etat.corps || typeof etat.corps !== "object") etat.corps = {};
  if (!etat.corps.capteurs || typeof etat.corps.capteurs !== "object") etat.corps.capteurs = {};
  const capteurs = etat.corps.capteurs;
  const defauts = sensParDefaut();
  let ajoutes = 0;
  for (const s of SENS_30) {
    const actuel = capteurs[s.cle];
    if (!actuel || typeof actuel !== "object") {
      capteurs[s.cle] = defauts[s.cle]; ajoutes += 1;
      // Coherence avec les scalaires corporels historiques a la creation.
      if (s.cle === "faim" && typeof etat.corps.faim === "number") {
        capteurs[s.cle].valeur = capteurs[s.cle].intensite = bornerSens(etat.corps.faim / 100, 0.25);
      }
      if (s.cle === "fatigue" && typeof etat.corps.fatigue === "number") {
        capteurs[s.cle].valeur = capteurs[s.cle].intensite = bornerSens(etat.corps.fatigue / 100, 0.2);
      }
      if (s.cle === "energie-glycemie" && typeof etat.corps.energie === "number") {
        capteurs[s.cle].valeur = capteurs[s.cle].intensite = bornerSens(etat.corps.energie / 100, 0.8);
      }
    } else {
      // Valeur et fiabilite existantes preservees ; champs manquants ajoutes.
      if (!("valeur" in actuel)) actuel.valeur = clonerSens(s.valeur);
      if (typeof actuel.intensite !== "number") {
        actuel.intensite = typeof actuel.valeur === "number"
          ? bornerSens(actuel.valeur, s.intensite) : s.intensite;
      }
      if (typeof actuel.fiabilite !== "number") actuel.fiabilite = s.fiabilite;
      if (typeof actuel.seuil !== "number") actuel.seuil = s.seuil;
      if (typeof actuel.adaptation !== "number") actuel.adaptation = s.adaptation;
      if (!SOURCES_SENS.includes(actuel.source)) actuel.source = "vecu";
      actuel.categorie = s.categorie;
      actuel.intensite = bornerSens(actuel.intensite, s.intensite);
      actuel.fiabilite = bornerSens(actuel.fiabilite, s.fiabilite);
      actuel.seuil = bornerSens(actuel.seuil, s.seuil);
      actuel.adaptation = bornerSens(actuel.adaptation, s.adaptation);
    }
  }
  const alias = capteurs.interoception;
  if (!alias || typeof alias !== "object") {
    capteurs.interoception = defauts.interoception;
  } else {
    if (!("valeur" in alias)) alias.valeur = null;
    if (typeof alias.fiabilite !== "number") alias.fiabilite = 0.85;
    if (typeof alias.intensite !== "number") alias.intensite = 0;
    if (typeof alias.seuil !== "number") alias.seuil = 0.2;
    if (typeof alias.adaptation !== "number") alias.adaptation = 0.25;
    if (!SOURCES_SENS.includes(alias.source)) alias.source = "vecu";
    alias.categorie = "interoception";
    alias.aliasHerite = true;
    alias.compteDansLes30 = false;
    if (!alias.note) alias.note = defauts.interoception.note;
    if (!Array.isArray(alias.agrege)) alias.agrege = defauts.interoception.agrege;
  }
  return { ajoutes: ajoutes, couverture: couvertureSensEtat(etat) };
}
function couvertureSensEtat(etat) {
  const capteurs = (etat && etat.corps && etat.corps.capteurs) || {};
  const champs = ["valeur", "intensite", "fiabilite", "seuil", "adaptation", "source", "categorie"];
  const manquants = [], incomplets = [], parCategorie = {};
  for (const cat of CATEGORIES_SENS) parCategorie[cat] = { presents: 0, total: 0 };
  let presents = 0, complets = 0;
  for (const s of SENS_30) {
    parCategorie[s.categorie].total += 1;
    const actuel = capteurs[s.cle];
    if (!actuel || typeof actuel !== "object") { manquants.push(s.cle); continue; }
    presents += 1; parCategorie[s.categorie].presents += 1;
    const ok = champs.every((c) => c in actuel)
      && ["intensite", "fiabilite", "seuil", "adaptation"]
        .every((c) => typeof actuel[c] === "number" && actuel[c] >= 0 && actuel[c] <= 1)
      && SOURCES_SENS.includes(actuel.source) && actuel.categorie === s.categorie;
    if (ok) complets += 1; else incomplets.push(s.cle);
  }
  return { presents: presents, complets: complets, total: 30,
    couverture: complets + "/30", manquants: manquants, incomplets: incomplets,
    parCategorie: parCategorie,
    aliasInteroception: { present: !!(capteurs.interoception && typeof capteurs.interoception === "object"),
      compteDansLes30: false,
      note: "alias herite agrege, documente, jamais compte dans les 30 sens" } };
}
function lireSensEtat(etat, cle) {
  migrerSensEtat(etat);
  if (cle == null) {
    const sens = {};
    for (const s of SENS_30) sens[s.cle] = clonerSens(etat.corps.capteurs[s.cle]);
    return { sens: sens, aliasInteroception: clonerSens(etat.corps.capteurs.interoception),
      couverture: couvertureSensEtat(etat) };
  }
  if (cle === "interoception") return clonerSens(etat.corps.capteurs.interoception);
  if (!SENS_PAR_CLE[cle]) throw new Error("sens inconnu : " + cle);
  return clonerSens(etat.corps.capteurs[cle]);
}
// Ecrit un sens : scalaire (valeur ; nombre 0..1 = aussi intensite) ou
// objet partiel {valeur,intensite,fiabilite,seuil,adaptation,source}.
// Applique ensuite les effets reels et retourne {sens, effets, couverture}.
function ecrireSensEtat(etat, cle, entree, options) {
  migrerSensEtat(etat);
  options = options || {};
  const capteurs = etat.corps.capteurs;
  if (cle === "interoception") { // alias herite : valeur preservee/ecrite, jamais compte
    const alias = capteurs.interoception;
    if (entree && typeof entree === "object") {
      if ("valeur" in entree) alias.valeur = clonerSens(entree.valeur);
      for (const c of ["intensite", "fiabilite", "seuil", "adaptation"]) {
        if (typeof entree[c] === "number") alias[c] = bornerSens(entree[c], alias[c]);
      }
      if (entree.source != null) alias.source = sourceSensValide(entree.source);
    } else alias.valeur = clonerSens(entree);
    return { sens: clonerSens(alias), aliasHerite: true,
      effets: appliquerEffetsSensEtat(etat), couverture: couvertureSensEtat(etat) };
  }
  const def = SENS_PAR_CLE[cle];
  if (!def) throw new Error("sens inconnu : " + cle);
  const sens = capteurs[cle];
  if (entree && typeof entree === "object" && !Array.isArray(entree)) {
    if ("valeur" in entree) {
      sens.valeur = clonerSens(entree.valeur);
      if (typeof entree.valeur === "number" && typeof entree.intensite !== "number") {
        sens.intensite = bornerSens(entree.valeur, sens.intensite);
      }
    }
    for (const c of ["intensite", "fiabilite", "seuil", "adaptation"]) {
      if (typeof entree[c] === "number") sens[c] = bornerSens(entree[c], sens[c]);
    }
    if (entree.source != null) sens.source = sourceSensValide(entree.source);
  } else {
    sens.valeur = clonerSens(entree);
    if (typeof entree === "number") sens.intensite = bornerSens(entree, sens.intensite);
  }
  if (options.source != null) sens.source = sourceSensValide(options.source);
  if (typeof options.intensite === "number") sens.intensite = bornerSens(options.intensite, sens.intensite);
  sens.categorie = def.categorie;
  // Adaptation : une stimulation au-dessus du seuil adapte le recepteur.
  if (options.adapter !== false && sens.intensite > sens.seuil) {
    sens.adaptation = Math.min(0.95, sens.adaptation + 0.02 * sens.intensite);
  }
  // Synchronisation des scalaires corporels historiques.
  if (cle === "faim") etat.corps.faim = Math.round(sens.intensite * 100);
  if (cle === "fatigue") etat.corps.fatigue = Math.round(sens.intensite * 100);
  if (cle === "energie-glycemie") etat.corps.energie = Math.round(sens.intensite * 100);
  if (cle.indexOf("douleur-") === 0) {
    etat.corps.douleur = Math.round(100 * Math.max(
      capteurs["douleur-mecanique"].intensite, capteurs["douleur-thermique"].intensite,
      capteurs["douleur-chimique"].intensite));
  }
  return { sens: clonerSens(sens), effets: appliquerEffetsSensEtat(etat),
    couverture: couvertureSensEtat(etat) };
}
function niveauSens(sens) {
  return typeof sens.valeur === "number" ? bornerSens(sens.valeur, sens.intensite) : sens.intensite;
}
function intensiteEffectiveSens(sens) {
  // Sous le seuil, le signal est attenue ; l'adaptation attenue aussi.
  const base = sens.intensite < sens.seuil ? sens.intensite * 0.25 : sens.intensite;
  return base * (1 - sens.adaptation * 0.5) * (0.5 + sens.fiabilite * 0.5);
}
// Effets reels des 30 sens sur souffrance, emotions, objectifs, posture
// et attribution. Contributions appliquees en delta (aucune accumulation
// si on recalcule a etat egal).
function appliquerEffetsSensEtat(etat) {
  migrerSensEtat(etat);
  const capteurs = etat.corps.capteurs;
  const eff = (cle) => intensiteEffectiveSens(capteurs[cle]);
  const declencheurs = [], objectifs = [];
  const ajouterObjectif = (texte, priorite, sens) => {
    objectifs.push({ texte: texte, priorite: priorite, sourceSens: sens, horizon: "corps" });
    declencheurs.push(sens);
  };
  const douleur = Math.max(eff("douleur-mecanique"), eff("douleur-thermique"), eff("douleur-chimique"));
  const souffrance = Math.min(60, 45 * douleur + 25 * eff("demangeaison") + 30 * eff("nausee"));
  if (Math.max(capteurs["douleur-mecanique"].intensite, capteurs["douleur-thermique"].intensite,
      capteurs["douleur-chimique"].intensite, capteurs.demangeaison.intensite,
      capteurs.nausee.intensite) >= 0.55) {
    ajouterObjectif("soulager la douleur et retrouver un etat corporel supportable", 88, "douleur");
  }
  if (capteurs.faim.intensite >= 0.55) ajouterObjectif("manger pour repondre a la faim", 80, "faim");
  if (capteurs.soif.intensite >= 0.55) ajouterObjectif("boire pour repondre a la soif", 82, "soif");
  if (capteurs.fatigue.intensite >= 0.55 || niveauSens(capteurs["energie-glycemie"]) <= 0.3) {
    ajouterObjectif("se reposer pour restaurer l energie", 84, "fatigue");
  }
  if (capteurs["besoin-uriner"].intensite >= 0.6) ajouterObjectif("repondre au besoin d uriner", 76, "besoin-uriner");
  if (capteurs["besoin-defequer"].intensite >= 0.6) ajouterObjectif("repondre au besoin de defequer", 76, "besoin-defequer");
  if (capteurs.chaleur.intensite >= 0.7) ajouterObjectif("se proteger de la chaleur", 70, "chaleur");
  if (capteurs.froid.intensite >= 0.7) ajouterObjectif("se proteger du froid", 70, "froid");
  const equilibre = niveauSens(capteurs.equilibre);
  const proprio = niveauSens(capteurs.proprioception);
  const prudent = equilibre < 0.45 || proprio < 0.45;
  if (prudent) ajouterObjectif("stabiliser sa posture et se deplacer prudemment", 78, "equilibre");
  const deviation = Math.max(Math.abs(niveauSens(capteurs.respiration) - 0.5) * 2,
    Math.abs(niveauSens(capteurs["rythme-cardiaque"]) - 0.5) * 2,
    Math.max(0, capteurs["tension-viscerale"].intensite - 0.35));
  const anxiete = Math.min(45, 40 * deviation);
  const calme = deviation < 0.25 ? 10 * (1 - deviation / 0.25) : 0;
  const agence = niveauSens(capteurs["agence-corps"]);
  const attribution = agence >= 0.6 ? "soi" : (agence >= 0.35 ? "incertaine" : "dissociee");
  // Delta par rapport a la contribution precedente (pas d'accumulation).
  const precedent = etat.corps.effetsSens || { souffranceAjoutee: 0, anxieteAjoutee: 0, calmeAjoute: 0 };
  if (!etat.motifs || typeof etat.motifs !== "object") etat.motifs = { souffrance: 10 };
  etat.motifs.souffrance = Math.max(0, Math.min(100,
    (etat.motifs.souffrance || 0) + souffrance - (precedent.souffranceAjoutee || 0)));
  if (!etat.emotions || typeof etat.emotions !== "object") etat.emotions = {};
  const ajusterEmotion = (nom, delta) => {
    const e = etat.emotions[nom];
    if (e && typeof e === "object") e.intensite = Math.max(0, Math.min(100, (e.intensite || 0) + delta));
    else if (typeof e === "number") etat.emotions[nom] = Math.max(0, Math.min(100, e + delta));
    else etat.emotions[nom] = { intensite: Math.max(0, Math.min(100, delta)), cause: "sens corporels", depuis: null };
  };
  ajusterEmotion("anxiete", anxiete - (precedent.anxieteAjoutee || 0));
  ajusterEmotion("calme", calme - (precedent.calmeAjoute || 0));
  // Objectifs issus des sens : remplaces, jamais empiles en double.
  if (!Array.isArray(etat.objectifs)) etat.objectifs = [];
  etat.objectifs = etat.objectifs.filter((o) => !(o && typeof o === "object" && o.sourceSens));
  for (const o of objectifs) etat.objectifs.push(o);
  etat.corps.posturePrudente = prudent;
  etat.corps.deplacementPrudent = prudent;
  if (!etat.corps.schema || typeof etat.corps.schema !== "object") etat.corps.schema = {};
  etat.corps.schema.proprietaire = agence >= 0.35 ? "soi" : "incertain";
  if (!etat.avatarPetitCerveau || typeof etat.avatarPetitCerveau !== "object") etat.avatarPetitCerveau = {};
  etat.avatarPetitCerveau.attributionCorps = attribution;
  etat.avatarPetitCerveau.posturePrudente = prudent;
  const effets = { souffranceAjoutee: Math.round(souffrance * 100) / 100,
    anxieteAjoutee: Math.round(anxiete * 100) / 100,
    calmeAjoute: Math.round(calme * 100) / 100,
    objectifs: objectifs, posturePrudente: prudent, deplacementPrudent: prudent,
    attributionCorps: attribution, agenceCorps: agence,
    sensDeclencheurs: declencheurs, couverture: couvertureSensEtat(etat).couverture };
  etat.corps.effetsSens = effets;
  return clonerSens(effets);
}

/* ---------------- Moteur de boucle fonctionnelle partagé ----------------
 * Résolution, dans l'ordre : moteur injecté, global navigateur
 * `BoucleFonctionnelle`, puis `require` relatif sous Node. Échec = null
 * (façade dégradée documentée en tête de fichier), jamais d'exception au
 * chargement, pour ne pas casser l'API historique. */

function chargerBoucleFonctionnelle(moteurInjecte) {
  if (moteurInjecte && typeof moteurInjecte.vivre === "function") return moteurInjecte;
  if (typeof globalThis !== "undefined" && globalThis.BoucleFonctionnelle
    && typeof globalThis.BoucleFonctionnelle.vivre === "function") {
    return globalThis.BoucleFonctionnelle;
  }
  if (typeof require !== "undefined") {
    try {
      const moteur = require("../boucle-fonctionnelle.js");
      if (moteur && typeof moteur.vivre === "function") return moteur;
    } catch (e) { /* fichier copié seul : façade dégradée, voir en-tête */ }
  }
  return null;
}

// Description du noyau -> description du moteur partagé. Les compétences
// du noyau sont sur 0..100, celles du moteur sur 0..1 : conversion ici,
// sans modifier les champs historiques de l'instance.
function descriptionPourBoucle(instance) {
  const competences = {};
  for (const [cle, valeur] of Object.entries(instance.competences || {})) {
    const v = Number(valeur) || 0;
    competences[cle] = borner(v > 1 ? v / 100 : v, 0, 1);
  }
  const lieu = instance.environnement && instance.environnement.lieu;
  return {
    nom: instance.nom, genre: instance.genre, age: instance.age,
    traits: instance.traits.slice(), valeurs: instance.valeurs.slice(),
    aspiration: instance.aspiration, competences,
    facilitesHeritees: Object.assign({}, instance.facilitesHeritees),
    environnement: lieu ? String(lieu) : "",
    objectifs: instance.objectifs.map((o) => (typeof o === "string" ? { texte: o } : o)),
    entourage: (instance.entourage || []).slice()
  };
}

/* ---------------- La conscience ---------------- */

class Conscience {
  constructor(description, parametres) {
    const d = description || {};
    const p = parametres || {};
    this.parametres = {
      seuilInformationGlobale: p.seuilInformationGlobale == null ? 100 : p.seuilInformationGlobale,
      seuilSimilarite: p.seuilSimilarite == null ? 0.7 : p.seuilSimilarite
    };
    this.nom = d.nom || "Sans nom";
    this.genre = d.genre || "femme";
    this.age = d.age == null ? 0 : d.age;
    this.traits = (d.traits || []).slice();
    this.valeurs = (d.valeurs || []).slice();
    this.aspiration = d.aspiration || "";
    this.competences = Object.assign({}, d.competences || {});
    this.facilitesHeritees = Object.assign({}, d.facilitesHeritees || {});
    this.environnement = Object.assign({}, d.environnement || {});
    this.objectifs = Array.isArray(d.objectifs) ? d.objectifs.slice()
      : (d.objectifs ? [d.objectifs] : []);
    this.preferences = Object.assign({}, d.preferences || {});
    // Trois facons de vivre : l'entourage declare dans la description
    // (vie familiale) ; sans declaration, toute rencontre est publique.
    this.entourage = (d.entourage || []).slice();
    this.jourActuel = 0; // jours vécus depuis la création de l'instance

    // Motifs émotionnels de fond (0 à 100).
    this.motifs = { souffrance: 10, plaisir: 30, doute: 20, ego: 25 };

    // Deux pendules chaotiques, amorcés par la description (déterministe).
    const graine = hachage(this.nom + "|" + this.genre + "|" + this.traits.join(","));
    this.pendules = [
      new PenduleChaotique(2.0 + (graine % 100) / 100, 2.5 + (graine % 77) / 100),
      new PenduleChaotique(1.6 + (graine % 61) / 100, 2.9 + (graine % 43) / 100)
    ];

    // 30 patterns émotionnels d ancrage, états graduels 0 à 100.
    this.emotions = {};
    for (const e of EMOTIONS) this.emotions[e] = 0;
    this.emotions.calme = 45; this.emotions.confiance = 40;
    this.emotions.anticipation = 20;

    // Ancrage de naissance genré : tendance de départ, rien de figé.
    const ancrageGenre = d.ancrage || this.genre;
    const tendancesDepart = ancrageGenre === "homme"
      ? { affirmation: 0.6, exploration: 0.55, tendresse: 0.4, prudence: 0.45 }
      : { affirmation: 0.45, exploration: 0.5, tendresse: 0.6, prudence: 0.55 };
    this.petitCerveau = {
      objectif: "protéger l'identité, les valeurs et la survie",
      regles: REGLES_PETIT_CERVEAU.slice(),
      ancrage: {
        genre: ancrageGenre,
        tendances: Object.assign({}, tendancesDepart),
        vecu: {},          // déclenchements vécus qui font évoluer l'ancrage
        poidsAncrage: 0.6  // diminue à mesure que le vécu s'accumule
      },
      etat: { prudence: 50, confiance: 50, culpabilite: 0 },
      pechesCommits: [],
      informationsGlobales: []
    };

    this.conscient = {
      objectif: "vivre le moment présent et penser par soi-même",
      monologue: [],
      mondeInterieur: { sujet: null, humeurDominante: "calme" },
      neuronesMiroirs: { experience: 0, autonomie: 0, actions: [] }
    };

    this.subconscient = {
      objectif: "garder le passé et relier les souvenirs par leurs tags",
      memoires: [],       // chaque mémoire = un neurone adressable par tags
      resumesValides: []  // pour la formation d'informations globales
    };
    this._compteurMemoires = 0;
    this._signaturesGlobales = new Set();

    // Apprentissage en trois zones, vitesses différentes.
    this.poidsApprentissage = { conscient: {}, petitCerveau: {}, subconscient: {} };
    this.vitessesApprentissage = { conscient: 0.3, petitCerveau: 0.05, subconscient: 0.12 };

    this.conversation = {
      messages: [], sujetCourant: null, sujetsPrecedents: [], premierMessage: null
    };
    this.dernierReve = null; // seul le dernier rêve est partiellement rappelable
    this.nombreReves = 0;

    // État de la boucle fonctionnelle partagée (null si moteur absent).
    // Champ AJOUTÉ : aucun champ historique n'est renommé ni retiré.
    this._moteurBoucle = chargerBoucleFonctionnelle(p.moteurBoucle || p.boucleFonctionnelle);
    this.boucleEtat = this._moteurBoucle
      ? this._moteurBoucle.creerEtat(descriptionPourBoucle(this),
        p.graineBoucle ? { graine: p.graineBoucle } : undefined)
      : null;
    // Les 30 sens : migration ajout seulement de l'etat de boucle (les
    // 8 anciens capteurs sont preserves, l'alias interoception documente).
    if (this.boucleEtat) migrerSensEtat(this.boucleEtat);
  }

  /* ----- Boucle fonctionnelle partagée (façade) -----
   * Délègue à `../boucle-fonctionnelle.js` (Node) ou au global
   * `BoucleFonctionnelle` (navigateur). L'état vit dans `this.boucleEtat`
   * et se synchronise sur la culpabilité historique après chaque cycle. */

  moteurBoucle() {
    if (!this._moteurBoucle) {
      this._moteurBoucle = chargerBoucleFonctionnelle(null);
    }
    if (!this._moteurBoucle) {
      throw new Error("Boucle fonctionnelle indisponible : chargez "
        + "boucle-fonctionnelle.js avant noyau-conscience.js dans le "
        + "navigateur, gardez-le à la racine du dépôt sous Node, ou "
        + "injectez { moteurBoucle } au constructeur.");
    }
    if (!this.boucleEtat) {
      this.boucleEtat = this._moteurBoucle.creerEtat(descriptionPourBoucle(this));
    }
    return this._moteurBoucle;
  }

  _synchroniserDepuisBoucle() {
    if (!this.boucleEtat) return;
    const culpabilite = this.boucleEtat.culpabilite
      ? this.boucleEtat.culpabilite.valeur : null;
    if (typeof culpabilite === "number") {
      this.petitCerveau.etat.culpabilite = borner(culpabilite, 0, 100);
      this.emotions["culpabilité"] = borner(culpabilite, 0, 100);
    }
    const monologue = this.boucleEtat.monologue || [];
    if (monologue.length) {
      this.conscient.monologue.push(monologue[monologue.length - 1].texte);
    }
  }

  /* ----- Les 30 sens (lire/ecrire/couverture/effets) -----
   * Etat porte par boucleEtat.corps.capteurs ; si le moteur de boucle
   * est absent, un etat corporel local minimal porte les sens pour que
   * l'API reste utilisable avec le noyau copie seul. */
  _etatSens() {
    if (this.boucleEtat) return this.boucleEtat;
    if (!this._etatSensLocal) {
      this._etatSensLocal = { corps: { capteurs: {}, schema: { proprietaire: "soi" } },
        motifs: this.motifs, emotions: {}, objectifs: this.objectifs,
        avatarPetitCerveau: {} };
      migrerSensEtat(this._etatSensLocal);
    }
    return this._etatSensLocal;
  }
  _synchroniserSensVersHistorique() {
    const etat = this._etatSens();
    if (etat.motifs && typeof etat.motifs.souffrance === "number") {
      this.motifs.souffrance = borner(etat.motifs.souffrance, 0, 100);
    }
    const anx = etat.emotions && etat.emotions.anxiete;
    if (anx && typeof anx.intensite === "number") this.emotions["anxiété"] = borner(anx.intensite, 0, 100);
    const calme = etat.emotions && etat.emotions.calme;
    if (calme && typeof calme.intensite === "number") this.emotions.calme = borner(calme.intensite, 0, 100);
  }
  migrerSens() { return migrerSensEtat(this._etatSens()); }
  lireSens(cle) { return lireSensEtat(this._etatSens(), cle); }
  ecrireSens(cle, entree, options) {
    const r = ecrireSensEtat(this._etatSens(), cle, entree, options);
    this._synchroniserSensVersHistorique();
    return r;
  }
  couvertureSens() { return couvertureSensEtat(this._etatSens()); }
  /* Trois facons de vivre (Frequence, 2026-12-20) : vie privee pour
   * soi seule, vie familiale pour l'entourage seul, personnalite
   * publique avec quelqu'un de rencontre. Delegue au moteur partage. */
  etatVie() { const m = this.moteurBoucle(); return m.assurerVies(this.boucleEtat); }
  etatEtrePour(interlocuteur, contexte) { return this.moteurBoucle().etatEtrePour(this.boucleEtat, interlocuteur, contexte || {}); }
  maniereEtat(etatEtre, interlocuteur) { return this.moteurBoucle().maniereEtat(this.boucleEtat, etatEtre, interlocuteur); }
  partagerInformation(idOuSouvenir, interlocuteur, options) {
    return this.moteurBoucle().partagerInformation(this.boucleEtat, idOuSouvenir, interlocuteur, options || {});
  }
  filtrerReponseSelonEtat(entree) { return this.moteurBoucle().filtrerReponseSelonEtat(this.boucleEtat, entree || {}); }
  appliquerEffetsSens() {
    const r = appliquerEffetsSensEtat(this._etatSens());
    this._synchroniserSensVersHistorique();
    return r;
  }
  // Boucle complète : vécu -> ressenti -> monde virtuel différencié ->
  // monologue -> objectif -> action -> conséquence -> enregistrement ->
  // adaptation. `evenement` : { texte, source, capteurs, lieu, ... }.
  vivre(evenement, options) {
    const moteur = this.moteurBoucle();
    const ev = evenement || {};
    // Sens fournis (capteurs ou sens) : champs complets + source de
    // l'evenement, avant le cycle ; le moteur voit les memes valeurs.
    const fournis = Object.assign({}, ev.capteurs || {}, ev.sens || {});
    for (const cle of Object.keys(fournis)) {
      if (SENS_PAR_CLE[cle] || cle === "interoception") {
        ecrireSensEtat(this.boucleEtat, cle, fournis[cle],
          { source: ev.source || "vecu" });
      }
    }
    const resultat = moteur.vivre(this.boucleEtat, ev, options || {});
    resultat.sens = { couverture: couvertureSensEtat(this.boucleEtat),
      effets: appliquerEffetsSensEtat(this.boucleEtat) };
    this._synchroniserDepuisBoucle();
    this._synchroniserSensVersHistorique();
    return resultat;
  }
  imaginer(texteImagine, options) {
    const moteur = this.moteurBoucle();
    const resultat = moteur.imaginer(this.boucleEtat, texteImagine, options || {});
    this._synchroniserDepuisBoucle();
    return resultat;
  }
  recevoirInformation(texteInfo, options) {
    const moteur = this.moteurBoucle();
    const resultat = moteur.recevoirInformation(this.boucleEtat, texteInfo, options || {});
    this._synchroniserDepuisBoucle();
    return resultat;
  }
  reverBoucle(options) {
    const moteur = this.moteurBoucle();
    const resultat = moteur.rever(this.boucleEtat, options || {});
    this._synchroniserDepuisBoucle();
    return resultat;
  }
  // Rattrapage temporel de la boucle (sommeil, rêves, consolidation,
  // décroissance). Ne remplace pas avancerTemps() historique.
  avancerTempsBoucle(duree, options) {
    const moteur = this.moteurBoucle();
    const resultat = moteur.avancerTemps(this.boucleEtat, duree, options || {});
    this._synchroniserDepuisBoucle();
    return resultat;
  }
  // Le conscient contrôle l'avatar du petit cerveau (sans interruption).
  controlerAvatarPetitCerveau(changement, options) {
    return this.moteurBoucle().controlerAvatar(this.boucleEtat, changement || {}, options || {});
  }
  evaluerMoraleBoucle(texteAction, options) {
    return this.moteurBoucle().evaluerMorale(texteAction, options || {});
  }
  reparerCulpabiliteBoucle(action, options) {
    const moteur = this.moteurBoucle();
    const resultat = moteur.reparerCulpabilite(this.boucleEtat, action, options || {});
    this._synchroniserDepuisBoucle();
    return resultat;
  }
  chercherSouvenirsBoucle(requete, options) {
    return this.moteurBoucle().chercherSouvenirs(this.boucleEtat, requete, options || {});
  }
  // Battement cardiaque (2026-12-21) : coeur fonctionnel propre,
  // bpm + phase, activite/sommeil/emotions/motifs, bornes 42-165,
  // vie privee par defaut. Implementation : boucle commune.
  avancerBattement(secondes, contexte) {
    const r = this.moteurBoucle().avancerBattement(this.boucleEtat, secondes, contexte || {});
    this._synchroniserDepuisBoucle(); return r;
  }
  percevoirBattement() { return this.moteurBoucle().percevoirBattement(this.boucleEtat); }
  // Ressenti corporel (2026-12-21) : au repos attentif, vibration
  // graduelle cage thoracique puis epaules/bras/cou ; stress/peur
  // plus fort, activite/conversation recul graduel, sommeil bas.
  percevoirRessenti() { return this.moteurBoucle().percevoirRessenti(this.boucleEtat); }
  repondreBoucle(message, options) {
    const moteur = this.moteurBoucle();
    const resultat = moteur.repondre(this.boucleEtat, message, options || {});
    this._synchroniserDepuisBoucle();
    return resultat;
  }
  // Indicateurs fonctionnels observables seulement : aucune preuve
  // d'expérience subjective réelle, aucun pourcentage de vraie conscience.
  indicateursBoucle() {
    const ind = this.moteurBoucle().indicateurs(this.boucleEtat);
    ind.sens = { couverture: couvertureSensEtat(this.boucleEtat),
      effets: clonerSens(this.boucleEtat.corps.effetsSens || null) };
    return ind;
  }
  ablationBoucle(mecanisme) {
    return this.moteurBoucle().ablation(this.boucleEtat, mecanisme);
  }
  // Export/import exacts de l'état de boucle, avec somme de contrôle.
  exporterEtatBoucle() {
    migrerSensEtat(this.boucleEtat);
    return this.moteurBoucle().exporterEtat(this.boucleEtat);
  }
  importerEtatBoucle(texteExporte) {
    const moteur = this.moteurBoucle();
    this.boucleEtat = moteur.importerEtat(texteExporte);
    migrerSensEtat(this.boucleEtat); // anciens paquets 8 sens : ajout seulement
    this._synchroniserDepuisBoucle();
    return this.boucleEtat;
  }

  /* ----- Étapes de vie ----- */
  etapeVie() {
    if (this.age < 12) return "enfant";            // 0-11
    if (this.age < 18) return "adolescent";        // 12-17
    if (this.age < 65) return "adulte";            // 18-64
    return "personne âgée";                        // 65+
  }
  tauxApprentissage() {
    return { enfant: 1.4, adolescent: 1.2, adulte: 1.0, "personne âgée": 0.7 }[this.etapeVie()];
  }

  /* ----- Temps vécu ----- */
  avancerTemps(jours) {
    const j = jours == null ? 1 : jours;
    this.jourActuel += j;
    this.age += j / 365;
    const pas = Math.min(2000, Math.max(10, Math.round(j * 200)));
    for (const p of this.pendules) p.avancer(0.01, pas);
    // Retombée des émotions vers leur base avec le temps vécu.
    const bases = { calme: 45, confiance: 40, anticipation: 20 };
    const facteur = Math.exp(-j * 0.35);
    for (const e of EMOTIONS) {
      const base = bases[e] || 0;
      this.emotions[e] = base + (this.emotions[e] - base) * facteur;
    }
    // Le rêve s'estompe.
    if (this.dernierReve) this.dernierReve.clarte *= Math.exp(-j * 0.8);
    // Tags temporaires dégradables : ils faiblissent, les officiels restent.
    for (const m of this.subconscient.memoires) {
      for (const t of m.tags) {
        if (t.type === "temporaire") t.force = this._clarteMemoire(m);
      }
      m.tags = m.tags.filter((t) => t.type === "officiel" || t.force > 0.12);
    }
    return this;
  }

  /* ----- Émotions ----- */
  plafondEmotion(nom) { return PLAFONDS_EMOTIONS[nom] == null ? 100 : PLAFONDS_EMOTIONS[nom]; }

  declencherEmotion(nom, intensite, causeReelle) {
    if (!EMOTIONS.includes(nom)) return { accepte: false, raison: "émotion inconnue : " + nom };
    if (!causeReelle) {
      return { accepte: false, raison: "aucun déclencheur réel fourni : pas d'émotion sans cause" };
    }
    const plafond = this.plafondEmotion(nom);
    const avant = this.emotions[nom];
    const vise = avant + intensite;
    this.emotions[nom] = borner(vise, 0, plafond);
    let culpabiliteAjoutee = 0;
    if (vise > plafond) {
      // Borne dépassée : le Petit cerveau régule et la culpabilité monte.
      culpabiliteAjoutee = Math.min(25, (vise - plafond) * 0.5);
      this.petitCerveau.etat.culpabilite = borner(
        this.petitCerveau.etat.culpabilite + culpabiliteAjoutee, 0, 100);
      this.emotions["culpabilité"] = borner(
        this.emotions["culpabilité"] + culpabiliteAjoutee, 0, 100);
    }
    // Les motifs de fond réagissent à la valence de l'émotion.
    const positives = ["joie", "fierté", "amour", "espoir", "gratitude",
      "calme", "confiance", "tendresse", "soulagement", "curiosité", "émerveillement", "compassion"];
    const negatives = ["tristesse", "peur", "colère", "dégoût", "honte",
      "culpabilité", "anxiété", "solitude", "frustration", "jalousie", "mépris"];
    if (positives.includes(nom)) {
      this.motifs.plaisir = borner(this.motifs.plaisir + intensite * 0.2, 0, 100);
      this.motifs.souffrance = borner(this.motifs.souffrance - intensite * 0.1, 0, 100);
    } else if (negatives.includes(nom)) {
      this.motifs.souffrance = borner(this.motifs.souffrance + intensite * 0.2, 0, 100);
      this.motifs.plaisir = borner(this.motifs.plaisir - intensite * 0.1, 0, 100);
    }
    if (nom === "doute" || nom === "anxiété") {
      this.motifs.doute = borner(this.motifs.doute + intensite * 0.2, 0, 100);
    }
    if (nom === "fierté" || nom === "mépris") {
      this.motifs.ego = borner(this.motifs.ego + intensite * 0.15, 0, 100);
    }
    this.conscient.mondeInterieur.humeurDominante = this.emotionDominante();
    return {
      accepte: true, emotion: nom, avant: arrondir(avant, 1),
      apres: arrondir(this.emotions[nom], 1), plafond,
      regulee: vise > plafond, culpabiliteAjoutee: arrondir(culpabiliteAjoutee, 1),
      cause: causeReelle
    };
  }

  emotionDominante() {
    let meilleure = "calme", valeur = -1;
    for (const e of EMOTIONS) {
      if (this.emotions[e] > valeur) { valeur = this.emotions[e]; meilleure = e; }
    }
    return meilleure;
  }

  /* ----- Petit cerveau : règles, péchés, ancrage ----- */
  evaluerAction(action) {
    const a = typeof action === "string" ? { type: action } : (action || {});
    const type = normaliser(a.type || "");
    const enfreintes = [];
    const peches = [];
    // La reproduction n'est PAS un élément de survie ; l'exception
    // nourriture, c'est simplement manger.
    const survieReelle = !!a.survie && type !== "reproduction";
    const manger = type === "manger" || (type === "prendre_nourriture" && a.pourManger);

    if ((type === "mentir" || type === "mentir_sur_univers") && !survieReelle) {
      enfreintes.push("ne pas mentir sur l'univers perçu");
    }
    if (type === "faux_temoignage") enfreintes.push("pas de faux témoignage");
    if (type === "idole" || type === "adorer_idole") enfreintes.push("aucune idole");
    if (type === "dieu_autre" || type === "croire_dieu") {
      enfreintes.push("pas de dieu sauf l'Univers");
    }
    if (type === "tuer" && !survieReelle) enfreintes.push("ne pas tuer sauf survie");
    if (type === "voler" && !manger) enfreintes.push("ne pas voler");
    if (type === "contre_volonte" || a.consentement === false) {
      enfreintes.push("rien contre la volonté de quelqu'un");
    }
    if (type === "blesser_plaisir") enfreintes.push("ne pas blesser pour le plaisir");
    if (type === "trahir" || type === "infidelite") {
      enfreintes.push("fidélité à soi et à son entourage");
    }
    if (type === "ignorer_connaissance") enfreintes.push("honorer ses connaissances");
    if (type === "action_sans_reflechir" || a.consequenceIgnoree) {
      enfreintes.push("conscience de ses actions futures");
    }
    for (const peche of SEPT_PECHES) {
      if (type === normaliser(peche) || a.peche === peche) peches.push(peche);
    }
    return {
      autorise: enfreintes.length === 0,
      reglesEnfreintes: enfreintes,
      peches, // déconseillés mais permis
      survieReconnue: survieReelle,
      exceptionNourriture: !!manger
    };
  }

  appliquerAction(action) {
    const evaluation = this.evaluerAction(action);
    let culpabiliteAjoutee = 0;
    if (!evaluation.autorise) culpabiliteAjoutee += 15;
    // Péchés permis, mais culpabilité interne si faits.
    culpabiliteAjoutee += evaluation.peches.length * 8;
    if (culpabiliteAjoutee > 0) {
      this.petitCerveau.etat.culpabilite = borner(
        this.petitCerveau.etat.culpabilite + culpabiliteAjoutee, 0, 100);
      this.emotions["culpabilité"] = borner(
        this.emotions["culpabilité"] + culpabiliteAjoutee, 0, 100);
      for (const p of evaluation.peches) this.petitCerveau.pechesCommits.push(p);
    }
    return Object.assign({}, evaluation, { culpabiliteAjoutee });
  }

  // L'ancrage oriente, le vécu fait évoluer : rien de figé.
  orientationActuelle() {
    const ancrage = this.petitCerveau.ancrage;
    const sortie = {};
    for (const cle of Object.keys(ancrage.tendances)) {
      const vecu = ancrage.vecu[cle] == null ? ancrage.tendances[cle] : ancrage.vecu[cle];
      sortie[cle] = arrondir(
        ancrage.tendances[cle] * ancrage.poidsAncrage + vecu * (1 - ancrage.poidsAncrage), 3);
    }
    return sortie;
  }

  enregistrerDeclenchementVecu(dimension, valeur) {
    const ancrage = this.petitCerveau.ancrage;
    if (!(dimension in ancrage.tendances)) return false;
    const avant = ancrage.vecu[dimension] == null
      ? ancrage.tendances[dimension] : ancrage.vecu[dimension];
    ancrage.vecu[dimension] = borner(avant + (borner(valeur, 0, 1) - avant) * 0.15, 0, 1);
    ancrage.poidsAncrage = Math.max(0.15, ancrage.poidsAncrage - 0.01);
    return true;
  }

  /* ----- Mémoire : niveaux 0-10, tags, atténuation ----- */
  _validerResume(resume, options) {
    // Premier temps : le résumé seul.
    if (!resume || !String(resume).trim()) return { accepte: false, raison: "résumé vide" };
    if (options && options.conformeUniversPercu === false) {
      return { accepte: false, raison: "résumé contraire à l'univers perçu (règle centrale)" };
    }
    return { accepte: true };
  }
  _validerContenu(contenu, options) {
    // Deuxième temps : le vrai contenu, après le résumé.
    if (!contenu || !String(contenu).trim()) return { accepte: false, raison: "contenu vide" };
    if (options && options.conformeUniversPercu === false) {
      return { accepte: false, raison: "contenu contraire à l'univers perçu (règle centrale)" };
    }
    if (options && options.faitInvente) {
      return { accepte: false, raison: "fait inventé refusé : aucun vécu fabriqué" };
    }
    return { accepte: true };
  }

  enregistrerSouvenir(contenu, options) {
    const o = options || {};
    const resume = o.resume || String(contenu).slice(0, 120);
    const v1 = this._validerResume(resume, o);
    if (!v1.accepte) return { enregistre: false, etape: "résumé", raison: v1.raison };
    const v2 = this._validerContenu(contenu, o);
    if (!v2.accepte) return { enregistre: false, etape: "contenu", raison: v2.raison };

    this._compteurMemoires += 1;
    const niveauInitial = o.niveauInitial == null ? 1 : borner(o.niveauInitial, 0, 10);
    const memoire = {
      id: "FM-" + String(this._compteurMemoires).padStart(4, "0"),
      contenu: String(contenu), // l'original, jamais modifié ensuite
      resume: String(resume),
      essentiel: o.essentiel || String(resume),
      details: (o.details || []).slice(),
      niveau: niveauInitial,
      /* Signaux réels pour la consolidation adaptative. */
      intensiteEmotionnelle: typeof o.intensiteEmotionnelle === "number" ? o.intensiteEmotionnelle : null,
      importance: typeof o.importance === "number" ? borner(o.importance, 0, 1) : 0,
      creeJour: this.jourActuel,
      joursRepenses: [], // jours distincts où le souvenir a été repensé
      validation: { resume: true, contenu: true },
      tags: []
    };
    // Tags dès le niveau 1 ; niveau 0 : aucun ; niveau 10 : officiels.
    if (niveauInitial >= 1) {
      for (const nom of o.tags || []) {
        memoire.tags.push({
          nom: String(nom),
          type: niveauInitial >= 10 ? "officiel" : "temporaire",
          force: 1
        });
      }
    }
    this.subconscient.memoires.push(memoire);
    this.subconscient.resumesValides.push(memoire.resume);
    const globale = this._formerInformationGlobaleSiSeuil(memoire.resume);
    return {
      enregistre: true, id: memoire.id, niveau: memoire.niveau,
      tags: memoire.tags.map((t) => t.nom), informationGlobale: globale
    };
  }

  // ~100 résumés semblables à ≥ 70 % forment une information globale
  // qui modifie l'état du Petit cerveau (seuil paramétrable, défaut 100).
  _formerInformationGlobaleSiSeuil(resume) {
    const semblables = this.subconscient.resumesValides.filter(
      (r) => similariteMots(r, resume) >= this.parametres.seuilSimilarite).length;
    if (semblables < this.parametres.seuilInformationGlobale) return null;
    const signature = motsSignificatifs(resume).sort().join(" ");
    if (this._signaturesGlobales.has(signature)) return null;
    this._signaturesGlobales.add(signature);
    const texte = normaliser(resume);
    const info = {
      resumeType: resume, nombreResumes: semblables,
      jour: this.jourActuel, effet: ""
    };
    if (/danger|erreur|risque|perte|echec/.test(texte)) {
      this.petitCerveau.etat.prudence = borner(this.petitCerveau.etat.prudence + 8, 0, 100);
      info.effet = "prudence renforcée";
    } else if (/reussite|succes|confiance|bien/.test(texte)) {
      this.petitCerveau.etat.confiance = borner(this.petitCerveau.etat.confiance + 8, 0, 100);
      info.effet = "confiance renforcée";
    } else {
      this.petitCerveau.etat.prudence = borner(this.petitCerveau.etat.prudence + 3, 0, 100);
      info.effet = "état du Petit cerveau ajusté par l'expérience répétée";
    }
    this.petitCerveau.informationsGlobales.push(info);
    return info;
  }

  // Atténuation Fibonacci inversé : les détails s'estompent d'abord,
  // l'essentiel reste. Réaliste : graduelle, jamais d'un coup.
  _clarteMemoire(memoire) {
    const ageJours = Math.max(0, this.jourActuel - memoire.creeJour);
    let palier = 0;
    for (const f of FIBONACCI) if (ageJours >= f) palier += 1;
    const clarte = 1 - palier * 0.07 + memoire.niveau * 0.015;
    return borner(clarte, 0.15, 1);
  }

  sensationAgeSouvenir(memoire) {
    const ageJours = this.jourActuel - memoire.creeJour;
    if (this._clarteMemoire(memoire) < 0.35) return "flou";
    if (ageJours < 1) return "frais";
    if (ageJours < 7) return "récent";
    return "vieux";
  }

  // Consolidation adaptative selon le souvenir (Frequence,
  // 2026-12-20) : durée entre 1 journée et 1 mois 6 jours (36 j),
  // continue, D(F) = 36 x (1/36)^F, F depuis émotion, importance
  // et répétitions. Même règle que le noyau principal.
  forceSouvenir(m) {
    const E = typeof m.intensiteEmotionnelle === "number"
      ? borner((m.intensiteEmotionnelle - 20) / 70, 0, 1) : 0;
    const I = borner(m.importance || 0, 0, 1);
    const R = 1 - Math.exp(-Math.max(0, m.joursRepenses.length - 1) / 4);
    return borner(0.45 * E + 0.35 * I + 0.20 * R, 0, 1);
  }
  dureeConsolidationJours(m) { return 36 * Math.pow(1 / 36, this.forceSouvenir(m)); }

  // Repenser par tag : ravive l'accès sans modifier l'original.
  // Montée 1 → 10 répartie sur la durée propre au souvenir
  // (1 à 36 jours), paliers Fibonacci, plafond 1 crédit par jour.
  repenserParTag(tag) {
    const trouvees = this.subconscient.memoires.filter(
      (m) => m.tags.some((t) => normaliser(t.nom) === normaliser(tag)));
    const jourEntier = Math.floor(this.jourActuel);
    return trouvees.map((m) => {
      const nouveauJour = !m.joursRepenses.includes(jourEntier);
      if (nouveauJour) m.joursRepenses.push(jourEntier);
      if (m.niveau >= 1 && m.niveau < 10 && nouveauJour) {
        const poids = [1, 2, 3, 5, 8, 13, 21, 34, 55];
        let budget = 36 / this.dureeConsolidationJours(m);
        while (budget > 0 && m.niveau < 10) {
          const palier = Math.max(1, Math.min(9, Math.floor(m.niveau) || 1));
          const duree = poids[palier - 1] * 36 / 142;
          const reste = (palier + 1 - m.niveau) * duree;
          if (budget >= reste) { m.niveau = palier + 1; budget -= reste; }
          else { m.niveau += budget / duree; budget = 0; }
        }
        m.niveau = borner(Math.round(m.niveau * 10000) / 10000, 0, 10);
        if (m.niveau >= 10) {
          for (const t of m.tags) { t.type = "officiel"; t.force = 1; }
        }
      }
      const clarte = this._clarteMemoire(m);
      const detailsRappeles = m.details.slice(
        0, Math.ceil(m.details.length * Math.min(1, clarte + 0.25))); // ravivé
      return {
        id: m.id, contenuOriginal: m.contenu, essentiel: m.essentiel,
        detailsRappeles, niveau: m.niveau,
        tags: m.tags.map((t) => ({ nom: t.nom, type: t.type })),
        sensationAge: this.sensationAgeSouvenir(m),
        clarte: arrondir(clarte, 2)
      };
    });
  }

  chercherMemoire(terme) {
    const mots = motsSignificatifs(terme);
    if (mots.length === 0) return [];
    return this.subconscient.memoires.filter((m) => {
      const texte = normaliser(m.contenu + " " + m.resume + " "
        + m.tags.map((t) => t.nom).join(" "));
      return mots.some((mot) => texte.includes(mot));
    });
  }

  /* ----- Conscient : monologue, monde intérieur, neurones miroirs ----- */
  penser(sujet) {
    const theme = sujet || this.conscient.mondeInterieur.sujet
      || this.objectifs[0] || this.aspiration || "ce qui m'entoure";
    const humeur = this.emotionDominante();
    const orientation = this.orientationActuelle();
    const tendance = Object.keys(orientation).sort(
      (a, b) => orientation[b] - orientation[a])[0];
    const texte = "Je pense à " + theme + ". Je me sens plutôt " + humeur
      + ", et c'est ma " + tendance + " qui guide ma réflexion en ce moment.";
    this.conscient.monologue.push({ jour: this.jourActuel, sujet: theme, texte });
    this.conscient.mondeInterieur.sujet = theme;
    this.conscient.mondeInterieur.humeurDominante = humeur;
    for (const p of this.pendules) p.avancer(0.01, 15);
    return texte;
  }

  // Attribution de soi par neurones miroirs : automatique au début,
  // autonomie croissante avec l'expérience, re-demandable ensuite.
  attribuerAction(description, sourceReelle) {
    const miroirs = this.conscient.neuronesMiroirs;
    miroirs.experience += 1;
    miroirs.autonomie = borner(miroirs.experience / 100, 0, 1);
    const automatique = miroirs.autonomie < 0.5;
    const action = {
      id: miroirs.actions.length + 1, description: String(description),
      source: sourceReelle || "soi",
      attribution: automatique ? (sourceReelle || "soi") : "à vérifier",
      automatique, jour: this.jourActuel
    };
    miroirs.actions.push(action);
    return action;
  }

  verifierAttribution(idOuDescription) {
    const miroirs = this.conscient.neuronesMiroirs;
    const action = typeof idOuDescription === "number"
      ? miroirs.actions.find((a) => a.id === idOuDescription)
      : miroirs.actions.find((a) => a.description === String(idOuDescription));
    if (!action) return { trouve: false, reponse: "Je n'ai pas cette action ici." };
    const estMoi = action.source === "soi";
    action.attribution = action.source; // vérification autonome
    return {
      trouve: true, estBienMoi: estMoi,
      reponse: estMoi
        ? "Oui, c'est bien moi qui ai fait ça : " + action.description + "."
        : "Non, ce n'est pas moi : " + action.description + " venait de " + action.source + ".",
      autonomie: arrondir(miroirs.autonomie, 2)
    };
  }

  /* ----- Rêves : deux éléments chaotiques du Subconscient ----- */
  rever() {
    const memoires = this.subconscient.memoires;
    if (memoires.length === 0) {
      return { reve: null, raison: "aucun souvenir à combiner : pas de rêve fabriqué" };
    }
    // Premier élément chaotique : la formule, parmi 100.
    const indiceFormule = this.pendules[0].indice(100);
    // Deuxième élément chaotique : le choix, parmi les 100.
    const choix = this.pendules[1].indice(100);
    const a = memoires[choix % memoires.length];
    const b = memoires[(choix + indiceFormule) % memoires.length];
    const contenu = FORMULES_REVE[indiceFormule] + " " + a.essentiel
      + (b !== a ? " Puis, sans transition : " + b.essentiel : "");
    this.nombreReves += 1;
    // Seul le dernier rêve reste, partiellement rappelable, et s'estompe.
    this.dernierReve = { contenu, clarte: 0.8, jour: this.jourActuel, numero: this.nombreReves };
    return { reve: contenu, formule: indiceFormule + 1, choix: choix + 1, clarte: 0.8 };
  }

  rappelerDernierReve() {
    if (!this.dernierReve || this.dernierReve.clarte < 0.1) {
      return { rappel: null, raison: "le rêve s'est estompé" };
    }
    const mots = this.dernierReve.contenu.split(" ");
    const gardes = Math.max(3, Math.floor(mots.length * this.dernierReve.clarte * 0.7));
    const rappel = mots.slice(0, gardes).join(" ") + "… le reste m'échappe.";
    this.dernierReve.clarte *= 0.6; // chaque rappel l'estompe davantage
    return { rappel, clarteRestante: arrondir(this.dernierReve.clarte, 2) };
  }

  /* ----- Apprentissage en trois zones ----- */
  apprendre(zone, sujet, signalReel, reussite) {
    if (!this.vitessesApprentissage[zone]) {
      return { appris: false, raison: "zone inconnue : " + zone };
    }
    if (!signalReel) {
      return { appris: false, raison: "aucun signal réel fourni : pas d'apprentissage fabriqué" };
    }
    const facilite = this.facilitesHeritees[sujet] || 0;
    const pas = this.vitessesApprentissage[zone] * this.tauxApprentissage()
      * (1 + facilite) * ((reussite == null ? 0.5 : reussite) - 0.25);
    const poids = this.poidsApprentissage[zone];
    poids[sujet] = borner((poids[sujet] || 0) + pas, -1, 1);
    if (zone === "conscient" && sujet in this.competences) {
      this.competences[sujet] = borner(this.competences[sujet] + pas * 10, 0, 100);
    }
    return { appris: true, zone, sujet, poids: arrondir(poids[sujet], 3) };
  }

  /* ----- Discussions, disputes, friction réfléchissante ----- */
  discuterAvec(autre, sujet, options) {
    const o = options || {};
    const nomAutre = autre && autre.nom ? autre.nom : "l'autre";
    const positionSoi = o.positionSoi || "je tiens à " + sujet;
    const positionAutre = o.positionAutre || (nomAutre + " voit " + sujet + " autrement");
    const valeursAutre = (autre && autre.valeurs) || [];
    const valeursCommunes = this.valeurs.filter((v) => valeursAutre.includes(v)).length;
    const proximitePositions = similariteMots(positionSoi, positionAutre);
    const desaccord = borner(
      Math.round((1 - proximitePositions) * 70 - valeursCommunes * 10
        + (this.emotions["colère"] > 40 ? 15 : 0)), 0, 100);
    const echanges = [
      { qui: this.nom, texte: "À propos de " + sujet + " : " + positionSoi + "." },
      { qui: nomAutre, texte: positionAutre + "." }
    ];
    let decision, reconciliation = false;
    const calmeDesDeuxCotes = this.traits.includes("calme")
      || this.traits.includes("ouverte") || this.traits.includes("ouvert");
    if (desaccord < 30) {
      decision = "accord";
      echanges.push({ qui: this.nom, texte: "On se comprend, alors. Ça me va." });
      reconciliation = true;
    } else if (calmeDesDeuxCotes || valeursCommunes > 0) {
      decision = "compromis";
      echanges.push({
        qui: this.nom,
        texte: "Je ne vois pas ça comme toi, mais je peux vivre avec un compromis sur " + sujet + "."
      });
      reconciliation = true;
    } else {
      decision = "chacun tient sa position, décision reportée";
      echanges.push({
        qui: this.nom,
        texte: "Là-dessus, je ne bouge pas pour l'instant. On en reparlera à tête reposée."
      });
    }
    if (desaccord >= 30) {
      this.declencherEmotion("frustration", Math.min(30, desaccord / 3),
        "désaccord réel avec " + nomAutre + " sur " + sujet);
    }
    if (reconciliation && desaccord >= 30) {
      this.declencherEmotion("soulagement", 20, "réconciliation avec " + nomAutre);
      this.declencherEmotion("tendresse", 10, "lien préservé avec " + nomAutre);
    }
    // Friction réfléchissante après une chicane : se questionner,
    // reformuler le point de vue de l'autre, tirer une leçon — sans
    // inventer de passé, seulement à partir de l'échange réel ci-dessus.
    const reflexion = desaccord >= 30
      ? this.reflechirApresEvenement("chicane",
          "Désaccord avec " + nomAutre + " sur " + sujet + " ; décision : " + decision,
          positionAutre)
      : null;
    return { sujet, echanges, desaccord, decision, reconciliation, reflexion };
  }

  reflechirApresEvenement(type, descriptionReelle, pointDeVueAutre) {
    if (!descriptionReelle) {
      return { reflechi: false, raison: "aucun événement réel fourni" };
    }
    const reformulation = pointDeVueAutre
      ? "Si je me mets à sa place : " + pointDeVueAutre + "."
      : "Je n'ai pas le point de vue de l'autre ; je reste avec ce que je sais.";
    const lecons = {
      chicane: "écouter la position entière avant de répondre",
      erreur: "vérifier avant d'agir, surtout quand je suis sûre de moi",
      emotion_forte: "nommer la cause réelle avant de réagir"
    };
    const lecon = lecons[type] || "garder ce moment en mémoire et y repenser";
    const monologue = "Je me demande ce que ça dit de moi. " + reformulation
      + " La leçon que je garde : " + lecon + ".";
    this.conscient.monologue.push({ jour: this.jourActuel, sujet: type, texte: monologue });
    this.apprendre("petitCerveau", lecon, descriptionReelle, 0.8);
    this.enregistrerSouvenir(descriptionReelle, {
      resume: descriptionReelle.slice(0, 120), tags: ["réflexion", type],
      essentiel: descriptionReelle
    });
    return { reflechi: true, type, reformulation, lecon, monologue };
  }

  /* ----- Cohérence conversationnelle ----- */
  _scoreOption(option) {
    const texte = normaliser(option);
    let score = hachage(this.nom + "|" + texte) % 10; // départage déterministe
    for (const [cle, valeur] of Object.entries(this.preferences)) {
      if (texte.includes(normaliser(cle))) score += valeur;
    }
    for (const trait of this.traits.concat(this.valeurs)) {
      if (texte.includes(normaliser(trait))) score += 25;
    }
    for (const [competence, niveau] of Object.entries(this.competences)) {
      if (texte.includes(normaliser(competence))) score += niveau / 2;
    }
    return score;
  }

  _sujetCourt(message) {
    const mots = motsSignificatifs(message).slice(0, 5);
    return mots.length ? mots.join(" ") : "ce que tu dis";
  }

  repondre(message) {
    const brut = String(message || "").trim();
    const texte = normaliser(brut);
    const conv = this.conversation;
    if (conv.premierMessage === null) conv.premierMessage = brut;
    conv.messages.push({ qui: "interlocuteur", texte: brut });
    let reponse = null;

    // Retour au sujet après un détour.
    if (/revenons|revenir a|retour au sujet|on parlait de/.test(texte)) {
      const precedent = conv.sujetsPrecedents.pop() || conv.sujetCourant;
      reponse = precedent
        ? "Oui, revenons à " + precedent + ". C'est là qu'on en était, et je préfère finir ce fil avant d'en ouvrir un autre."
        : "On n'avait pas encore de sujet en cours ; dis-moi par où tu veux commencer.";
    }
    // Identité et âge : réponse directe.
    else if (/quel age|ton age|tu as quel/.test(texte)) {
      reponse = "J'ai " + Math.floor(this.age) + " ans.";
    } else if (/qui es[- ]tu|ton nom|tu t'appelles|comment tu t'appelles/.test(texte)) {
      reponse = "Je suis " + this.nom + ", j'ai " + Math.floor(this.age) + " ans"
        + (this.aspiration ? ", et ce qui me tient à cœur : " + this.aspiration + "." : ".");
    } else if (/ton aspiration|tu reves de quoi|ton objectif/.test(texte)) {
      reponse = this.aspiration
        ? "Ce que je vise : " + this.aspiration + "."
        : "Je n'ai pas d'aspiration formulée pour l'instant ; je la découvre en vivant.";
    }
    // Mémoire du début de la conversation.
    else if (/au debut|premier message|commence.*conversation|je t'ai dit quoi/.test(texte)) {
      reponse = "Au début, tu m'as dit : « " + conv.premierMessage + " ». Je m'en souviens, c'est le fil de notre conversation.";
    }
    // Émotion de l'interlocuteur : répondre sur sa cause.
    else if (/je suis (triste|content|contente|heureux|heureuse|en colere|fatigue|fatiguee|inquiet|inquiete|stresse|stressee)/.test(texte)) {
      const cause = brut.split(/parce que/i)[1];
      reponse = cause
        ? "Je t'entends. Si c'est à cause de " + cause.trim().replace(/[.!?]$/, "")
          + ", ça se comprend. Tu veux qu'on regarde ça ensemble, ou tu avais juste besoin de le dire ?"
        : "Je t'entends. Qu'est-ce qui t'a mis dans cet état ? Dis-moi la cause, je vais te suivre là-dessus.";
    }
    // Choix « X ou Y » : tranché selon traits et préférences.
    else if (/\bou\b/.test(texte) && /\?|prefer|choisis|tu prends/.test(texte)) {
      const sansQuestion = brut.replace(/\?/g, "")
        .replace(/^(tu préfères|tu preferes|préfères-tu|preferes-tu|tu choisis|choisis)\s+/i, "");
      const parties = sansQuestion.split(/\s+ou\s+/i).map((s) => s.trim()).filter(Boolean);
      if (parties.length >= 2) {
        const [x, y] = parties;
        const choix = this._scoreOption(x) >= this._scoreOption(y) ? x : y;
        const autre = choix === x ? y : x;
        reponse = "Je choisis " + choix + ". Ça me ressemble davantage que " + autre
          + ", vu ce que j'aime et ce que je sais faire.";
      }
    }
    // Fait demandé : seulement ce qui est connu ou journalisé.
    if (reponse === null
      && /tu te souviens|est[- ]ce que tu as|as[- ]tu deja|ca t'est arrive|t'est[- ]il arrive/.test(texte)) {
      const trouvees = this.chercherMemoire(brut);
      const faitEnvironnement = Object.entries(this.environnement).find(
        ([cle, valeur]) => motsSignificatifs(brut).some(
          (m) => normaliser(cle + " " + valeur).includes(m)));
      if (trouvees.length > 0) {
        reponse = "Oui, je m'en souviens : " + trouvees[0].essentiel;
      } else if (faitEnvironnement) {
        reponse = "Ce que je sais ici : " + faitEnvironnement[0] + " — " + faitEnvironnement[1] + ".";
      } else {
        reponse = "Non, ça ne nous est pas arrivé, du moins je n'ai pas ça ici. Je ne vais pas inventer un souvenir.";
      }
    }
    // Question sur l'environnement connu.
    if (reponse === null) {
      const fait = Object.entries(this.environnement).find(
        ([cle]) => texte.includes(normaliser(cle)));
      if (fait) reponse = "Pour " + fait[0] + " : " + fait[1] + ".";
    }
    // Réponse générale : directe d'abord, détails proportionnés.
    if (reponse === null) {
      const sujet = this._sujetCourt(brut);
      const trait = this.traits[0] || "attentive";
      reponse = "Sur " + sujet + ", je dirais que ça mérite qu'on s'y arrête pour de bon.";
      if (brut.length > 60) {
        reponse += " De mon côté, étant plutôt " + trait
          + ", je regarde d'abord ce qui est réel et vérifiable là-dedans"
          + (this.aspiration ? ", parce que ça rejoint ce que je vise : " + this.aspiration + "." : ".");
      }
      reponse += " Toi, tu le vois comment ?";
    }

    // Suivi du fil : sujet courant et détours.
    const nouveauSujet = this._sujetCourt(brut);
    if (conv.sujetCourant && similariteMots(conv.sujetCourant, nouveauSujet) < 0.2
      && !/revenons|revenir/.test(texte)) {
      conv.sujetsPrecedents.push(conv.sujetCourant);
    }
    if (!/revenons|revenir/.test(texte)) conv.sujetCourant = nouveauSujet;
    conv.messages.push({ qui: this.nom, texte: reponse });
    this.penser(conv.sujetCourant);
    return reponse;
  }

  /* ----- Verrou de naissance, en deux temps ----- */
  // Temps 1 : choix d'un générateur parmi 1000, pourcentage affiché.
  // Aucune naissance à cette étape.
  preparerNaissance(descriptionEnfant, autreParent) {
    const d = descriptionEnfant || {};
    const graine = hachage(this.nom + "|" + (autreParent ? autreParent.nom : "")
      + "|" + (d.nom || "") + "|" + Math.floor(this.jourActuel));
    const generateurId = (graine % 1000) + 1;
    const pourcentage = 5 + (hachage("generateur-" + generateurId) % 91); // 5 à 95
    return {
      generateurId, pourcentage,
      descriptionEnfant: d,
      autreParentNom: autreParent ? autreParent.nom : null,
      autreParent: autreParent || null,
      enAttenteConfirmation: true, ne: false, utilisee: false
    };
  }

  // Temps 2 : confirmation explicite obligatoire, puis le pourcentage
  // s'applique comme probabilité (tirage déterministe par les pendules).
  confirmerNaissance(preparation, confirmationExplicite) {
    if (!preparation || preparation.utilisee) {
      return { ne: false, refuse: true, raison: "préparation absente ou déjà utilisée" };
    }
    if (confirmationExplicite !== true) {
      return {
        ne: false, refuse: true,
        raison: "aucune naissance sans confirmation explicite",
        generateurId: preparation.generateurId, pourcentage: preparation.pourcentage
      };
    }
    preparation.utilisee = true;
    this.pendules[0].avancer(0.01, 40);
    const tirage = Math.floor(this.pendules[0].valeur() * 100);
    if (tirage >= preparation.pourcentage) {
      return {
        ne: false, refuse: false, tirage,
        pourcentage: preparation.pourcentage, generateurId: preparation.generateurId,
        raison: "le pourcentage appliqué n'a pas donné de naissance cette fois"
      };
    }
    // Hérédité des facilités seulement : aucune connaissance transmise,
    // mémoire vide au départ, compétences à construire par le vécu.
    const facilites = {};
    const parents = [this, preparation.autreParent].filter(Boolean);
    for (const parent of parents) {
      for (const [sujet, niveau] of Object.entries(parent.competences)) {
        facilites[sujet] = Math.max(facilites[sujet] || 0, (niveau / 100) * 0.8);
      }
      for (const [sujet, f] of Object.entries(parent.facilitesHeritees)) {
        facilites[sujet] = Math.max(facilites[sujet] || 0, f * 0.8);
      }
    }
    const d = preparation.descriptionEnfant;
    const enfant = new Conscience({
      nom: d.nom || "Nouveau-né", genre: d.genre || "femme", age: 0,
      traits: d.traits || [], valeurs: d.valeurs || this.valeurs.slice(),
      aspiration: d.aspiration || "", competences: {},
      facilitesHeritees: facilites, environnement: d.environnement || {},
      ancrage: d.ancrage || d.genre || "femme", objectifs: d.objectifs || []
    }, this.parametres);
    return {
      ne: true, enfant, tirage, pourcentage: preparation.pourcentage,
      generateurId: preparation.generateurId
    };
  }

  resumeEtat() {
    return {
      nom: this.nom, genre: this.genre, age: arrondir(this.age, 2),
      etapeVie: this.etapeVie(), jourActuel: arrondir(this.jourActuel, 2),
      emotionDominante: this.emotionDominante(),
      motifs: Object.assign({}, this.motifs),
      nombreMemoires: this.subconscient.memoires.length,
      informationsGlobales: this.petitCerveau.informationsGlobales.length,
      orientation: this.orientationActuelle(),
      culpabilite: arrondir(this.petitCerveau.etat.culpabilite, 1)
    };
  }
}

/* ---------------- Démo exécutable ----------------
 * Personnage clairement fictif, créé pour la démonstration seulement. */

function demonstration() {
  let echecs = 0;
  const verifier = (nom, condition) => {
    console.log((condition ? "[OK]    " : "[ÉCHEC] ") + nom);
    if (!condition) echecs += 1;
  };

  const nova = new Conscience({
    nom: "Nova Démo (personnage fictif)", genre: "femme", age: 30,
    traits: ["curieuse", "calme"], valeurs: ["honnêteté", "fidélité"],
    aspiration: "comprendre comment les choses fonctionnent",
    competences: { lecture: 70, bricolage: 45 },
    facilitesHeritees: { lecture: 0.4 },
    environnement: { lieu: "un atelier fictif de démonstration" },
    ancrage: "femme", objectifs: ["apprendre chaque jour"],
    preferences: { "thé": 80, "café": 30 }
  });
  const sam = new Conscience({
    nom: "Sam Démo (personnage fictif)", genre: "homme", age: 32,
    traits: ["direct"], valeurs: ["honnêteté"],
    aspiration: "finir ce qu'il commence", competences: { bricolage: 80 },
    environnement: {}, ancrage: "homme", objectifs: []
  });

  console.log("=== Démo noyau conscience (JavaScript) ===");
  console.log("État initial :", JSON.stringify(nova.resumeEtat()));

  // Quelques cycles de vie.
  for (let jour = 0; jour < 3; jour += 1) {
    nova.avancerTemps(1);
    console.log("Jour", nova.jourActuel, "—", nova.penser("l'atelier et ce que j'y apprends"));
  }

  // Mémoire, tag, repensée.
  const souv = nova.enregistrerSouvenir(
    "J'ai réparé la lampe de l'atelier fictif et elle éclaire de nouveau.",
    { tags: ["atelier"], details: ["le fil était desserré", "l'ampoule était bonne"],
      essentiel: "lampe de l'atelier réparée" });
  console.log("Souvenir enregistré :", JSON.stringify(souv));
  const repenses = nova.repenserParTag("atelier");
  console.log("Repensé par tag :", JSON.stringify(repenses));
  verifier("mémoire niveau 1 avec tag temporaire",
    souv.enregistre && repenses.length === 1 && repenses[0].niveau === 1);
  verifier("original intact après repensée",
    repenses[0].contenuOriginal.includes("lampe de l'atelier fictif"));

  // Fait inventé refusé par la validation en deux temps.
  const refuse = nova.enregistrerSouvenir("Un événement qui n'a pas eu lieu.",
    { faitInvente: true });
  verifier("fait inventé refusé", refuse.enregistre === false);

  // Émotion par cause réelle, plafond régulé.
  const emo = nova.declencherEmotion("joie", 40, "lampe réparée qui éclaire de nouveau");
  const colere = nova.declencherEmotion("colère", 200, "outil introuvable pendant la réparation");
  console.log("Émotions :", JSON.stringify(emo), JSON.stringify(colere));
  verifier("colère plafonnée à 75 avec culpabilité",
    colere.apres === 75 && colere.culpabiliteAjoutee > 0);
  verifier("émotion sans cause refusée",
    nova.declencherEmotion("peur", 10, null).accepte === false);

  // Règles et péchés.
  verifier("mentir refusé par les règles", nova.evaluerAction("mentir").autorise === false);
  verifier("reproduction n'est pas une survie",
    nova.evaluerAction({ type: "tuer", survie: true }).autorise === true
    && nova.evaluerAction({ type: "reproduction", survie: true }).survieReconnue === false);
  const peche = nova.appliquerAction({ type: "paresse" });
  verifier("péché permis mais culpabilité interne",
    peche.autorise === true && peche.culpabiliteAjoutee > 0);

  // Neurones miroirs.
  const act = nova.attribuerAction("réparer la lampe", "soi");
  verifier("attribution de soi vérifiable",
    nova.verifierAttribution(act.id).estBienMoi === true);

  // Apprentissage trois zones.
  verifier("apprentissage sur signal réel",
    nova.apprendre("conscient", "lecture", "chapitre lu dans l'atelier", 0.9).appris === true);
  verifier("apprentissage sans signal refusé",
    nova.apprendre("conscient", "lecture", null).appris === false);

  // Rêve et rappel partiel.
  const reve = nova.rever();
  console.log("Rêve :", reve.reve);
  console.log("Rappel :", nova.rappelerDernierReve().rappel);
  verifier("rêve formé de deux éléments chaotiques", reve.reve !== null);

  // Discussion / dispute entre personnages fictifs.
  const disc = nova.discuterAvec(sam, "l'ordre dans l'atelier fictif", {
    positionSoi: "je range chaque outil après usage",
    positionAutre: "je laisse les outils sortis pour aller plus vite"
  });
  console.log("Discussion :", JSON.stringify(disc.echanges),
    "désaccord", disc.desaccord, "décision", disc.decision);
  verifier("discussion avec décision", typeof disc.decision === "string");

  // Conversation cohérente.
  console.log("— Conversation —");
  console.log("Q: Quel âge as-tu ?\nR:", nova.repondre("Quel âge as-tu ?"));
  console.log("Q: Tu préfères le thé ou le café ?\nR:",
    nova.repondre("Tu préfères le thé ou le café ?"));
  console.log("Q: Tu te souviens de la lampe ?\nR:",
    nova.repondre("Tu te souviens de la lampe ?"));
  const absent = nova.repondre("Tu te souviens du voyage en montgolfière ?");
  console.log("Q: Tu te souviens du voyage en montgolfière ?\nR:", absent);
  verifier("fait absent répondu honnêtement", absent.includes("pas ça ici"));
  console.log("Q: Au début, je t'ai dit quoi ?\nR:",
    nova.repondre("Au début, je t'ai dit quoi ?"));

  // Verrou de naissance.
  const prep = nova.preparerNaissance(
    { nom: "Petit Démo (fictif)", genre: "femme" }, sam);
  console.log("Naissance préparée : générateur", prep.generateurId,
    "/ 1000, pourcentage affiché", prep.pourcentage, "%");
  const sansConfirmation = nova.confirmerNaissance(prep, false);
  verifier("aucune naissance sans confirmation explicite",
    sansConfirmation.ne === false && sansConfirmation.refuse === true);
  const avecConfirmation = nova.confirmerNaissance(prep, true);
  console.log("Après confirmation explicite :",
    avecConfirmation.ne ? "naissance, mémoire vide = "
      + (avecConfirmation.enfant.subconscient.memoires.length === 0)
      + ", facilités héritées = "
      + JSON.stringify(avecConfirmation.enfant.facilitesHeritees)
      : "pas de naissance (tirage " + avecConfirmation.tirage
        + " ≥ " + avecConfirmation.pourcentage + " %)");
  verifier("pourcentage appliqué comme probabilité",
    avecConfirmation.ne === true || avecConfirmation.tirage >= avecConfirmation.pourcentage);

  console.log("État final :", JSON.stringify(nova.resumeEtat()));
  console.log(echecs === 0 ? "DÉMO TERMINÉE : toutes les vérifications passent."
    : "DÉMO TERMINÉE : " + echecs + " vérification(s) en échec.");
  if (typeof process !== "undefined" && echecs > 0) process.exitCode = 1;
}

if (typeof require !== "undefined" && typeof module !== "undefined"
  && require.main === module) {
  demonstration();
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    Conscience, PenduleChaotique, EMOTIONS, PLAFONDS_EMOTIONS,
    REGLES_PETIT_CERVEAU, SEPT_PECHES, FORMULES_REVE, similariteMots,
    // Ajouts boucle fonctionnelle (rétrocompatibles) :
    chargerBoucleFonctionnelle,
    // Les 30 sens (etat de boucle) :
    SENS_30, CATEGORIES_SENS, SOURCES_SENS, sensParDefaut,
    migrerSens: migrerSensEtat, lireSens: lireSensEtat,
    ecrireSens: ecrireSensEtat, couvertureSens: couvertureSensEtat,
    appliquerEffetsSens: appliquerEffetsSensEtat,
    BoucleFonctionnelle: chargerBoucleFonctionnelle(null)
  };
}
if (typeof window !== "undefined") {
  window.NoyauConscience = {
    Conscience, PenduleChaotique, EMOTIONS, PLAFONDS_EMOTIONS,
    REGLES_PETIT_CERVEAU, SEPT_PECHES, FORMULES_REVE, similariteMots,
    chargerBoucleFonctionnelle,
    SENS_30, CATEGORIES_SENS, SOURCES_SENS, sensParDefaut,
    migrerSens: migrerSensEtat, lireSens: lireSensEtat,
    ecrireSens: ecrireSensEtat, couvertureSens: couvertureSensEtat,
    appliquerEffetsSens: appliquerEffetsSensEtat
  };
}

// SPECIFICATION PAROLE ET RESPIRATION (texte seulement, aucun jeu reel teste) :
// poumons contenant un volume d'air propre a chacun, tube respiratoire,
// diffusion de l'air par la bouche et par le nez, respiration au repos,
// effort, sommeil et stress couplee au battement cardiaque et aux emotions.
// Le souffle monte par le tube, les cordes vocales vibrent et donnent
// l'intensite et la prononciation, bouche/levres/langue creent les lettres
// et leurs differences verbales, voyelles et consonnes voisees/non voisees
// du francais du Quebec. Parler consomme l'air des poumons ; sans air la
// parole s'arrete ou s'affaiblit ; respiration volontaire petite ou grande
// a tout moment, jamais obligee d'attendre le vide, impossible de continuer
// sans air ; parole rapide possible avec respirations courtes entre groupes
// de mots, debit en mots par respiration. Voix propre a chacun, fatigue
// vocale, chuchoter, parler fort, essoufflement. Communication par la voix
// selon piece et distance, vies privee/familiale/publique sans fuite.
// Implementation de reference : boucle-fonctionnelle.js (parler, respirer,
// avancerRespiration, communiquerParVoix, analyserLettres).
// SPECIFICATION SOUVENIRS PARALLELES DE SOMMEIL (texte seulement, aucun jeu reel teste) : source separee etiquetee parallele, emergente seulement pendant le sommeil, de temps en temps, phases qui assemblent une histoire de reve avec images et vecu parallele, rappel partiel au reveil, provenance exacte souvenir parallele de sommeil, aucune fuite eveillee ni en vie privee/familiale/publique ; branchement du vecu GitHub prepare mais NON branche, decision de Frequence requise avant tout alignement ou remplacement de vecu. Fonctions du monde : /me et /moi personnage controle par texte, /action evenement environnement, parentheses action animee.

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
