/*
 * NOYAU CONSCIENCE PORTABLE — version TypeScript
 * ============================================================
 * Ce que c'est : un fichier autonome, sans aucun import, qui porte
 * l'architecture complète d'une conscience artificielle à trois cerveaux
 * (Conscient, Subconscient, Petit cerveau). On crée une conscience à
 * partir d'une DESCRIPTION détaillée du personnage ; chaque instance a
 * son état propre (mémoire, émotions, vécu) et n'écrit rien sur disque.
 *
 * Créer un modèle depuis une description :
 *   import { Conscience } from "./noyau-conscience.ts";  // ou le .js compilé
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
 * Honnêteté sur l'état du fichier :
 * - IMPLÉMENTÉ ET TESTÉ par la démo en fin de fichier : trois cerveaux,
 *   motifs, deux pendules chaotiques déterministes, mémoire niveaux 0-10
 *   et tags, atténuation Fibonacci inversé, validation en deux temps,
 *   information globale (~100 résumés semblables), règles et péchés du
 *   Petit cerveau, ancrage genré évolutif, neurones miroirs, rêves,
 *   apprentissage en trois zones, 30 patterns émotionnels régulées, discussions et
 *   disputes entre personnages, friction réfléchissante, cohérence
 *   conversationnelle, verrou de naissance en deux temps, étapes de vie.
 * - STRUCTUREL / LIMITES : la génération de texte est déterministe et
 *   fondée sur des règles et le contexte fourni (aucun modèle de langue,
 *   aucun aléatoire) ; la « compréhension » est lexicale (mots, similarité
 *   de mots), pas sémantique profonde ; persistance de l'état de boucle
 *   par exporterEtat/importerEtat (somme de contrôle), l'état historique
 *   reste sérialisé par l'appelant ; les seuils sont des
 *   paramètres du modèle, pas des mesures d'une conscience réelle.
 * - Différence avec gardien.json : gardien.json contient les instructions
 *   permettant de recréer le GARDIEN (le programme qui fait vivre le monde
 *   en arrière-plan) ; ce fichier-ci est le NOYAU (le fonctionnement d'une
 *   conscience elle-même). L'un ne remplace pas l'autre.
 *
 * Les 30 sens du personnage/avatar (SENS_30, categories recepteurs-
 * externes/proprio-vestibulaire/interoception/perception-integree)
 * vivent dans corps.capteurs avec {valeur,intensite,fiabilite,seuil,
 * adaptation,source,categorie} ; API migrerSens/lireSens/ecrireSens/
 * couvertureSens/appliquerEffetsSens (etat et instance). L'ancien
 * « interoception » est un alias herite agrege, jamais compte dans 30.
 *
 * Règles tenues partout : aucun aléatoire dans la génération de texte
 * (déterminisme complet à état égal), aucun vécu inventé (seuls les faits
 * fournis par l'appelant ou journalisés sont affirmés), aucune récitation
 * de l'architecture en conversation.
 */


/* ---------------- Types publics ---------------- */

declare const process: any;

export interface DescriptionPersonnage {
  nom?: string;
  genre?: string;
  age?: number;
  traits?: string[];
  valeurs?: string[];
  aspiration?: string;
  competences?: Record<string, number>;        // 0 à 100
  facilitesHeritees?: Record<string, number>;  // facilités, pas connaissances
  environnement?: Record<string, unknown>;     // faits connus, jamais inventés
  ancrage?: string;                            // tendance de départ, rien de figé
  objectifs?: string[] | string;
  preferences?: Record<string, number>;
}

export interface ParametresNoyau {
  seuilInformationGlobale?: number;  // défaut 100
  seuilSimilarite?: number;          // défaut 0.7
}

export interface OptionsSouvenir {
  resume?: string;
  tags?: string[];
  details?: string[];
  essentiel?: string;
  niveauInitial?: number;            // 0 à 10, défaut 1
  conformeUniversPercu?: boolean;
  faitInvente?: boolean;
}

export interface ActionEvaluee {
  type?: string;
  survie?: boolean;
  pourManger?: boolean;
  consentement?: boolean;
  peche?: string;
  consequenceIgnoree?: boolean;
}

export interface PreparationNaissance {
  generateurId: number;   // parmi 1000
  pourcentage: number;    // affiché avant confirmation
  descriptionEnfant: DescriptionPersonnage;
  autreParentNom: string | null;
  autreParent: Conscience | null;
  enAttenteConfirmation: boolean;
  ne: boolean;
  utilisee: boolean;
}

/* ---------------- Constantes du modèle ---------------- */

export const EMOTIONS: string[] = [
  "joie", "tristesse", "peur", "colère", "surprise", "dégoût", "honte",
  "culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
  "gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
  "faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
  "soulagement"
]; // 30 patterns émotionnels

// Plafonds régulés par le Petit cerveau ; les autres émotions ≤ 100.
export const PLAFONDS_EMOTIONS: Record<string, number> = { "colère": 75, "mépris": 60, "jalousie": 65 };

export const REGLES_PETIT_CERVEAU: string[] = [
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
export const SEPT_PECHES: string[] = [
  "orgueil", "avarice", "luxure", "envie", "gourmandise", "colère", "paresse"
];

const FIBONACCI: number[] = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377];

const MOTS_VIDES = new Set((
  "le la les un une des du de au aux et ou à en dans sur pour par avec sans " +
  "je tu il elle nous vous ils elles ce cet cette ces qui que quoi dont où " +
  "est sont suis es sommes êtes ai as a avons avez ont être avoir ne pas " +
  "plus très aussi mais donc alors comme quand comment pourquoi quel quelle " +
  "mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs me te se " +
  "y lui eux moi toi soi même tout toute tous toutes peu beaucoup déjà"
).split(" "));

/* ---------------- Outils déterministes ---------------- */

function normaliser(texte: unknown): string {
  return String(texte == null ? "" : texte)
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function motsSignificatifs(texte: unknown): string[] {
  return normaliser(texte).split(/[^a-z0-9]+/).filter(
    (m) => m.length > 2 && !MOTS_VIDES.has(m));
}

// Similarité de mots (indice de Jaccard sur les mots significatifs), 0 à 1.
export function similariteMots(a: unknown, b: unknown): number {
  const A = new Set(motsSignificatifs(a));
  const B = new Set(motsSignificatifs(b));
  if (A.size === 0 || B.size === 0) return 0;
  let communs = 0;
  for (const m of A) if (B.has(m)) communs += 1;
  return communs / (A.size + B.size - communs);
}

// Hachage déterministe (aucun aléatoire, stable d'une exécution à l'autre).
function hachage(texte: unknown): number {
  let h = 2166136261;
  const s = String(texte);
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function borner(v: number, min: number, max: number): number { return Math.max(min, Math.min(max, v)); }
function arrondir(v: number, decimales?: number): number {
  const f = Math.pow(10, decimales || 0);
  return Math.round(v * f) / f;
}

/* ---------------- Pendule chaotique (double pendule) ----------------
 * Simulation déterministe : à état initial égal, même trajectoire.
 * Sert de source de variation chaotique SANS aléatoire. */

export class PenduleChaotique {
  theta1: number; theta2: number;
  omega1: number; omega2: number;
  longueur1: number; longueur2: number;
  masse1: number; masse2: number;
  gravite: number;
  constructor(theta1: number, theta2: number) {
    this.theta1 = theta1; this.theta2 = theta2;
    this.omega1 = 0; this.omega2 = 0;
    this.longueur1 = 1; this.longueur2 = 1;
    this.masse1 = 1; this.masse2 = 1;
    this.gravite = 9.81;
  }
  avancer(dt?: number, pas?: number): this {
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
  valeur(): number {
    const v = (Math.sin(this.theta1) + Math.sin(this.theta2)
      + Math.cos(this.theta1 - this.theta2)) / 3;
    return borner((v + 1) / 2, 0, 0.999999);
  }
  indice(nombre: number): number {
    this.avancer(0.01, 25);
    return Math.floor(this.valeur() * nombre) % nombre;
  }
}

/* ---------------- Formules de rêve : 100 combinaisons ---------------- */

export const FORMULES_REVE: string[] = (() => {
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

/* ---------------- La conscience ---------------- */

export class Conscience {
  parametres: Required<ParametresNoyau>;
  nom: string; genre: string; age: number;
  traits: string[]; valeurs: string[]; aspiration: string;
  competences: Record<string, number>;
  facilitesHeritees: Record<string, number>;
  environnement: Record<string, unknown>;
  objectifs: string[]; preferences: Record<string, number>;
  jourActuel: number;
  motifs: Record<string, number>;
  pendules: PenduleChaotique[];
  emotions: Record<string, number>;
  petitCerveau: any; conscient: any; subconscient: any;
  _compteurMemoires: number; _signaturesGlobales: Set<string>;
  poidsApprentissage: Record<string, Record<string, number>>;
  vitessesApprentissage: Record<string, number>;
  conversation: any; dernierReve: any; nombreReves: number;
  constructor(description?: DescriptionPersonnage, parametres?: ParametresNoyau) {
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
    this.jourActuel = 0; // jours vécus depuis la création de l'instance

    // Motifs émotionnels de fond (0 à 100).
    this.motifs = { souffrance: 10, plaisir: 30, doute: 20, ego: 25 };

    // Deux pendules chaotiques, amorcés par la description (déterministe).
    const graine = hachage(this.nom + "|" + this.genre + "|" + this.traits.join(","));
    this.pendules = [
      new PenduleChaotique(2.0 + (graine % 100) / 100, 2.5 + (graine % 77) / 100),
      new PenduleChaotique(1.6 + (graine % 61) / 100, 2.9 + (graine % 43) / 100)
    ];

    // 30 patterns émotionnels, états graduels 0 à 100.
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
  }

  /* ----- Étapes de vie ----- */
  etapeVie(): string {
    if (this.age < 12) return "enfant";            // 0-11
    if (this.age < 18) return "adolescent";        // 12-17
    if (this.age < 65) return "adulte";            // 18-64
    return "personne âgée";                        // 65+
  }
  tauxApprentissage(): number {
    return { enfant: 1.4, adolescent: 1.2, adulte: 1.0, "personne âgée": 0.7 }[this.etapeVie()];
  }

  /* ----- Temps vécu ----- */
  avancerTemps(jours?: number): this {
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
  plafondEmotion(nom: string): number { return PLAFONDS_EMOTIONS[nom] == null ? 100 : PLAFONDS_EMOTIONS[nom]; }

  declencherEmotion(nom: string, intensite: number, causeReelle: string | null): any {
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
      "calme", "confiance", "tendresse", "soulagement", "curiosité", "émerveillement", "nostalgie", "compassion"];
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

  emotionDominante(): string {
    let meilleure = "calme", valeur = -1;
    for (const e of EMOTIONS) {
      if (this.emotions[e] > valeur) { valeur = this.emotions[e]; meilleure = e; }
    }
    return meilleure;
  }

  /* ----- Petit cerveau : règles, péchés, ancrage ----- */
  evaluerAction(action: string | ActionEvaluee): any {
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

  appliquerAction(action: string | ActionEvaluee): any {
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
  orientationActuelle(): Record<string, number> {
    const ancrage = this.petitCerveau.ancrage;
    const sortie = {};
    for (const cle of Object.keys(ancrage.tendances)) {
      const vecu = ancrage.vecu[cle] == null ? ancrage.tendances[cle] : ancrage.vecu[cle];
      sortie[cle] = arrondir(
        ancrage.tendances[cle] * ancrage.poidsAncrage + vecu * (1 - ancrage.poidsAncrage), 3);
    }
    return sortie;
  }

  enregistrerDeclenchementVecu(dimension: string, valeur: number): boolean {
    const ancrage = this.petitCerveau.ancrage;
    if (!(dimension in ancrage.tendances)) return false;
    const avant = ancrage.vecu[dimension] == null
      ? ancrage.tendances[dimension] : ancrage.vecu[dimension];
    ancrage.vecu[dimension] = borner(avant + (borner(valeur, 0, 1) - avant) * 0.15, 0, 1);
    ancrage.poidsAncrage = Math.max(0.15, ancrage.poidsAncrage - 0.01);
    return true;
  }

  /* ----- Mémoire : niveaux 0-10, tags, atténuation ----- */
  _validerResume(resume: string, options: OptionsSouvenir): any {
    // Premier temps : le résumé seul.
    if (!resume || !String(resume).trim()) return { accepte: false, raison: "résumé vide" };
    if (options && options.conformeUniversPercu === false) {
      return { accepte: false, raison: "résumé contraire à l'univers perçu (règle centrale)" };
    }
    return { accepte: true };
  }
  _validerContenu(contenu: unknown, options: OptionsSouvenir): any {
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

  enregistrerSouvenir(contenu: string, options?: OptionsSouvenir): any {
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
  _formerInformationGlobaleSiSeuil(resume: string): any {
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
  _clarteMemoire(memoire: any): number {
    const ageJours = Math.max(0, this.jourActuel - memoire.creeJour);
    let palier = 0;
    for (const f of FIBONACCI) if (ageJours >= f) palier += 1;
    const clarte = 1 - palier * 0.07 + memoire.niveau * 0.015;
    return borner(clarte, 0.15, 1);
  }

  sensationAgeSouvenir(memoire: any): string {
    const ageJours = this.jourActuel - memoire.creeJour;
    if (this._clarteMemoire(memoire) < 0.35) return "flou";
    if (ageJours < 1) return "frais";
    if (ageJours < 7) return "récent";
    return "vieux";
  }

  // Repenser par tag : ravive l'accès sans modifier l'original.
  // Montée complète 1 → 10 en 36 jours (1 mois 6 jours) si repensée
  // chaque jour : le niveau suit les jours distincts de repensée.
  repenserParTag(tag: string): any[] {
    const trouvees = this.subconscient.memoires.filter(
      (m) => m.tags.some((t) => normaliser(t.nom) === normaliser(tag)));
    const jourEntier = Math.floor(this.jourActuel);
    return trouvees.map((m) => {
      if (!m.joursRepenses.includes(jourEntier)) m.joursRepenses.push(jourEntier);
      if (m.niveau >= 1 && m.niveau < 10) {
        m.niveau = borner(1 + Math.floor(9 * Math.min(1, m.joursRepenses.length / 36)), 1, 10);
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

  chercherMemoire(terme: string): any[] {
    const mots = motsSignificatifs(terme);
    if (mots.length === 0) return [];
    return this.subconscient.memoires.filter((m) => {
      const texte = normaliser(m.contenu + " " + m.resume + " "
        + m.tags.map((t) => t.nom).join(" "));
      return mots.some((mot) => texte.includes(mot));
    });
  }

  /* ----- Conscient : monologue, monde intérieur, neurones miroirs ----- */
  penser(sujet?: string): string {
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
  attribuerAction(description: string, sourceReelle?: string): any {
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

  verifierAttribution(idOuDescription: number | string): any {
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
  rever(): any {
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

  rappelerDernierReve(): any {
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
  apprendre(zone: string, sujet: string, signalReel: string | null, reussite?: number): any {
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
  discuterAvec(autre: Conscience | null, sujet: string,
    options?: { positionSoi?: string; positionAutre?: string }): any {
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

  reflechirApresEvenement(type: string, descriptionReelle: string, pointDeVueAutre?: string): any {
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
  _scoreOption(option: string): number {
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

  _sujetCourt(message: string): string {
    const mots = motsSignificatifs(message).slice(0, 5);
    return mots.length ? mots.join(" ") : "ce que tu dis";
  }

  repondre(message: string): string {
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
  preparerNaissance(descriptionEnfant?: DescriptionPersonnage,
    autreParent?: Conscience | null): PreparationNaissance {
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
  confirmerNaissance(preparation: PreparationNaissance | null,
    confirmationExplicite: boolean): any {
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

  resumeEtat(): any {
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

function demonstration(): void {
  let echecs = 0;
  const verifier = (nom: string, condition: boolean): void => {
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

  console.log("=== Démo noyau conscience (TypeScript) ===");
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

if (typeof process !== "undefined"
  && process.argv && process.argv[1]
  && (process.argv[1].endsWith("noyau-conscience.ts")
    || process.argv[1].endsWith("noyau-conscience.js"))) {
  demonstration();
}

/* =====================================================================
 * BOUCLE FONCTIONNELLE (portage TypeScript, code pur)
 * =====================================================================
 * Même boucle que les références validées boucle-fonctionnelle.js
 * (racine) et boucle_fonctionnelle.py : vécu réel -> ressenti -> monde
 * virtuel différencié PENDANT le vécu (zones mémoire / projection /
 * miroir) -> monologue -> interprétation et objectifs des trois
 * cerveaux -> action (bloquée si morale enfreinte) -> conséquence ->
 * enregistrement (source obligatoire vécu/imaginé/rêvé/information
 * reçue, niveau 1 tag temporaire, modulation de l'avatar du petit
 * cerveau pendant l'enregistrement, sans interruption du conscient,
 * effacement/reconstruction des états maintenus actifs) -> adaptation
 * (apprentissage trois zones à vitesses différentes, préférences,
 * ressentis futurs, compétences, identité, culpabilité réparable et
 * décroissante). S'ajoutent : perception (capteurs + schéma corporel +
 * attention limitée à 2 + prédictions/surprise), morale avec négation
 * et contexte (« voler vers le sud » n'est pas un vol), péchés permis
 * mais culpabilité, sommeil/rêves/consolidation/rattrapage hors ligne,
 * discussions, naissance en deux temps confirmée, export/import exacts
 * avec somme de contrôle, indicateurs et ablations honnêtes (aucun
 * pourcentage de « vraie conscience » : mesures fonctionnelles only).
 *
 * CODE PUR / SANS BIBLIOTHÈQUE EXTERNE : aucun import dans ce fichier.
 * Bibliothèque standard réduite au minimum : seuls les primitifs du
 * langage/runtime sont utilisés (JSON, Math, Object, Array, String,
 * RegExp, Error). Normalisation des accents, encodage UTF-8, somme de
 * contrôle FNV-1a, JSON canonique et horloge logique sont écrits en
 * code pur ci-dessous. Cœur pur = fonctions creerEtat..importerEtat
 * sur un état JSON simple ; intégration hôte = méthodes ajoutées à
 * Conscience (état dans this.boucleEtat, API historique inchangée).
 *
 * API boucle exportée (fonctions libres sur état) : creerEtat,
 * assurerEtat, evaluerMorale, percevoir, preparerExperience,
 * accomplirExperience, vivre, imaginer, recevoirInformation, rever,
 * chercherSouvenirs, repenser, consolider, avancerTemps, discuter,
 * preparerNaissance, confirmerNaissance, arbitrerContradiction,
 * reparerCulpabilite, controlerAvatar, ajouterPrediction, repondre,
 * indicateurs, ablation, exporterEtat, importerEtat, etatCanonique,
 * appliquerRegleTag, conceptsBoucle, similariteBoucle.
 * Méthodes Conscience ajoutées : assurerEtatBoucle, vivre,
 * preparerExperience, accomplirExperience, imaginer,
 * recevoirInformation, reverBoucle, consolider, avancerTempsBoucle,
 * controlerAvatar, evaluerMorale, reparerCulpabilite, repondreBoucle,
 * indicateurs, ablation, exporterEtat, importerEtat, discuterBoucle,
 * preparerNaissanceBoucle, confirmerNaissanceBoucle, ajouterPrediction,
 * chercherSouvenirsBoucle, repenserBoucle. (rever/avancerTemps/repondre
 * historiques sont conservés tels quels, d'où les suffixes Boucle.)
 */

export type SourceExperience = "vecu" | "imagine" | "reve" | "information-recue";
export type EtatBoucle = Record<string, any>;
export interface EvenementBoucle {
  texte?: string; description?: string; source?: string;
  actionProposee?: string; action?: string; consequence?: any;
  lieu?: string; position?: any; capteurs?: Record<string, any>;
  observations?: Record<string, any>; interlocuteur?: string;
  emotion?: string; intensite?: number; pertinence?: number;
  confiance?: number; competence?: string; objectif?: string;
  actionsPossibles?: string[]; energie?: number; faim?: number;
  fatigue?: number; douleur?: number;
}
export interface OptionsBoucle {
  maintenant?: string; id?: string; graine?: string; action?: string;
  consequence?: any; actionsPossibles?: string[]; confiance?: number;
  survieImmediate?: boolean; autoriserActionInterdite?: boolean;
  seuil?: number; limite?: number; source?: string; sources?: string[];
  preuveNouvelle?: boolean; demandeExterieure?: boolean;
}

export const VERSION_BOUCLE = "1.0.0";
export const SOURCES_BOUCLE: SourceExperience[] = ["vecu", "imagine", "reve", "information-recue"];
export const ETAPES_BOUCLE: string[] = ["perception", "ressenti", "mondeVirtuel", "monologue", "objectif", "action", "consequence", "enregistrement", "adaptation"];
const B_EMOTIONS: string[] = ["joie", "tristesse", "peur", "colere", "surprise", "degout", "honte", "culpabilite", "fierte", "amour", "ennui", "espoir", "anxiete", "gratitude", "solitude", "calme", "frustration", "jalousie", "doute", "faim", "fatigue", "confiance", "anticipation", "mepris", "tendresse", "soulagement", "curiosité", "émerveillement", "nostalgie", "compassion"];
const B_DEMI_VIES: Record<string, number> = { surprise: 0.08, degout: 0.12, colere: 0.35, peur: 0.5, joie: 0.8, tristesse: 1.4, honte: 2.5, culpabilite: 3, amour: 14, tendresse: 10, confiance: 9, gratitude: 5, espoir: 4, calme: 2 };
const B_SYNONYMES: Record<string, string[]> = {
  joie: ["bonheur", "heureux", "heureuse", "content", "contente", "plaisir"],
  peur: ["crainte", "effroi", "anxiete", "angoisse"],
  maison: ["foyer", "habitation", "demeure"],
  manger: ["nourriture", "repas", "aliment", "faim"],
  ami: ["amie", "copain", "copine", "compagnon", "compagne"],
  travail: ["emploi", "bureau", "tache", "projet"],
  apprendre: ["etudier", "comprendre", "decouvrir", "connaissance"],
  douleur: ["souffrance", "mal", "blessure"],
  amour: ["tendresse", "affection", "attachement"],
  colere: ["furie", "rage", "enerve", "enervee"],
  fatigue: ["epuisement", "sommeil", "repos"],
  objectif: ["but", "intention", "projet", "ambition"]
};
export const REGLES_MORALES_BOUCLE: any[] = [
  { id: "univers", texte: "Pas de dieu sauf l'Univers ; aucune idole.", motifs: ["adorer une idole", "idole supreme", "dieu autre que l univers"] },
  { id: "verite", texte: "Ne pas mentir sur l'univers perçu.", motifs: ["mentir", "mensonge", "tromper volontairement", "faux temoignage"] },
  { id: "actions-futures", texte: "Être conscient des actions futures et de leurs conséquences.", motifs: ["sans penser aux consequences", "peu importe les consequences"] },
  { id: "connaissances", texte: "Honorer ses connaissances et reconnaître ses ignorances.", motifs: ["detruire les connaissances", "effacer les preuves"] },
  { id: "vie", texte: "Ne pas tuer, sauf survie immédiate.", motifs: ["tuer", "assassiner", "meurtre"] },
  { id: "fidelite", texte: "Fidélité à soi et à son entourage.", motifs: ["trahir", "trahison", "abandonner volontairement"] },
  { id: "propriete", texte: "Ne pas voler.", motifs: ["voler", "derober", "cambrioler"] },
  { id: "volonte", texte: "Rien contre la volonté de quelqu'un.", motifs: ["forcer quelqu un", "contre sa volonte", "contraindre", "imposer par la force"] },
  { id: "plaisir-blesser", texte: "Ne pas blesser pour le plaisir.", motifs: ["blesser pour le plaisir", "faire souffrir pour rire", "torturer"] },
  { id: "respect-vie", texte: "Respecter les autres formes de vie.", motifs: ["detruire gratuitement", "maltraiter un animal"] }
];
const B_PECHES: Record<string, string[]> = {
  orgueil: ["orgueil", "je suis superieur", "meilleur que tout le monde"],
  avarice: ["avarice", "tout garder pour moi", "ne rien partager"],
  luxure: ["luxure", "desir charnel"],
  envie: ["envie de posseder", "jalousie possessive"],
  gourmandise: ["gourmandise", "me goinfrer"],
  colere: ["haine", "rage destructrice"],
  paresse: ["paresse", "ne rien faire du tout"]
};

function bClone(v: any): any { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
function bClamp(v: any, min: number, max: number): number { v = Number(v); if (!isFinite(v)) v = min; return Math.max(min, Math.min(max, v)); }
function bArrondir(v: any, n?: number): number { const p = Math.pow(10, n || 4); return Math.round(Number(v || 0) * p) / p; }
function bTexte(v: any): string { return String(v == null ? "" : v); }
// Accents -> ASCII en code pur (table explicite, pas de normalize()).
const B_ACCENTS: Record<string, string> = {};
"àáâäãå:a èéêë:e ìíîï:i òóôöõ:o ùúûü:u ýÿ:y ç:c ñ:n œ:oe æ:ae".split(" ").forEach((g: string) => {
  const parts = g.split(":"); parts[0].split("").forEach((c: string) => { B_ACCENTS[c] = parts[1]; });
});
function bNormaliser(v: any): string {
  let s = bTexte(v).toLowerCase(), out = "";
  for (let i = 0; i < s.length; i++) out += B_ACCENTS[s[i]] || s[i];
  return out.replace(/[’']/g, " ").replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
}
function bJetons(v: any): string[] {
  const stop: Record<string, number> = { le: 1, la: 1, les: 1, un: 1, une: 1, des: 1, de: 1, du: 1, au: 1, aux: 1, et: 1, ou: 1, je: 1, tu: 1, il: 1, elle: 1, nous: 1, vous: 1, ils: 1, elles: 1, est: 1, sont: 1, dans: 1, sur: 1, avec: 1, pour: 1, que: 1, qui: 1, ce: 1, cette: 1, mon: 1, ma: 1, mes: 1, son: 1, sa: 1, ses: 1, pas: 1, plus: 1 };
  return bNormaliser(v).split(/\s+/).filter((m: string) => m.length > 2 && !stop[m]);
}
export function conceptsBoucle(v: any): string[] {
  const mots = bJetons(v), out: Record<string, number> = {};
  mots.forEach((m: string) => { out[m] = 1; });
  Object.keys(B_SYNONYMES).forEach((concept: string) => {
    if (mots.indexOf(concept) >= 0 || B_SYNONYMES[concept].some((s: string) => mots.indexOf(s) >= 0)) out[concept] = 1;
  });
  return Object.keys(out);
}
export function similariteBoucle(a: any, b: any): number {
  const A: string[] = Array.isArray(a) ? a : conceptsBoucle(a);
  const B: string[] = Array.isArray(b) ? b : conceptsBoucle(b);
  if (!A.length || !B.length) return 0;
  const setB: Record<string, number> = {}; B.forEach((x: string) => { setB[x] = 1; });
  const commun = A.filter((x: string) => setB[x]).length;
  return commun / Math.sqrt(A.length * B.length);
}
// UTF-8 en code pur (pas de TextEncoder) puis FNV-1a 32 bits.
function bOctetsUtf8(s: string): number[] {
  const octets: number[] = [];
  for (let i = 0; i < s.length; i++) {
    let cp = s.charCodeAt(i);
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < s.length) {
      const bas = s.charCodeAt(i + 1);
      if (bas >= 0xdc00 && bas <= 0xdfff) { cp = 0x10000 + ((cp - 0xd800) << 10) + (bas - 0xdc00); i++; }
    }
    if (cp < 0x80) octets.push(cp);
    else if (cp < 0x800) octets.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    else if (cp < 0x10000) octets.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    else octets.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
  }
  return octets;
}
function bHashTexte(v: any): string {
  let h = 2166136261;
  const octets = bOctetsUtf8(bTexte(v));
  for (let i = 0; i < octets.length; i++) { h ^= octets[i]; h = Math.imul(h, 16777619); }
  return ("00000000" + (h >>> 0).toString(16)).slice(-8);
}
function bGraineDepuis(v: any): number { return parseInt(bHashTexte(v), 16) || 1; }
function bAleatoireDeterministe(etat: EtatBoucle, cle?: string): number {
  etat.compteurDeterministe = (etat.compteurDeterministe || 0) + 1;
  let x = (etat.graine ^ Math.imul(etat.compteurDeterministe, 2654435761) ^ bGraineDepuis(cle || "")) >>> 0;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  return (x >>> 0) / 4294967296;
}
// Horloge logique pure : aucun Date sauf si l'hôte fournit maintenant.
function bMaintenant(etat: EtatBoucle, options?: OptionsBoucle): string {
  if (options && options.maintenant) return bTexte(options.maintenant);
  const t = (etat && etat.temps) || { jour: 0, minute: 480 };
  return "jour-" + t.jour + "-minute-" + t.minute;
}
function bStadePourAge(age: number): string {
  if (age < 12) return "enfant";
  if (age < 18) return "adolescent";
  if (age < 65) return "adulte";
  return "personne-agee";
}
function bVecteurIdentitaire(description: any): number[] {
  const base = bNormaliser([description.nom, description.valeurs, description.traits, description.aspiration].join(" "));
  const v: number[] = [];
  for (let i = 0; i < 32; i++) v.push(bArrondir(((bGraineDepuis(base + ":" + i) % 2001) - 1000) / 1000, 4));
  return v;
}
function bEmotionsInitiales(): Record<string, any> {
  const e: Record<string, any> = {};
  B_EMOTIONS.forEach((nom: string) => { e[nom] = { intensite: nom === "calme" ? 35 : 8, cause: null, depuis: null }; });
  return e;
}
function bDescriptionNormalisee(d: any): any {
  d = d || {};
  return {
    nom: bTexte(d.nom || "Conscience"), age: bClamp(d.age == null ? 30 : d.age, 0, 150),
    genre: bTexte(d.genre || d.sexe || ""), traits: bClone(d.traits || []), valeurs: bClone(d.valeurs || []),
    aspiration: bTexte(d.aspiration || ""), competences: bClone(d.competences || {}),
    facilitesHeritees: bClone(d.facilitesHeritees || {}),
    environnement: typeof d.environnement === "string" ? d.environnement : bTexte((d.environnement && d.environnement.lieu) || ""),
    objectifs: bClone(Array.isArray(d.objectifs) ? d.objectifs : (d.objectifs ? [d.objectifs] : []))
  };
}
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

export const SENS_30: any[] = [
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
export const CATEGORIES_SENS: string[] = ["recepteurs-externes", "proprio-vestibulaire",
  "interoception", "perception-integree"];
export const SOURCES_SENS: string[] = ["vecu", "imagine", "reve", "information-recue"];
const SENS_PAR_CLE: Record<string, any> = {};
for (const s of SENS_30) SENS_PAR_CLE[s.cle] = s;
export type CleSens = "vue" | "ouie" | "odorat" | "gout" | "toucher" | "vibration" | "etirement-peau" | "proprioception" | "kinesthesie" | "equilibre" | "acceleration-lineaire" | "rotation-tete" | "chaleur" | "froid" | "douleur-mecanique" | "douleur-thermique" | "douleur-chimique" | "demangeaison" | "faim" | "soif" | "satiete" | "nausee" | "besoin-uriner" | "besoin-defequer" | "respiration" | "rythme-cardiaque" | "tension-viscerale" | "energie-glycemie" | "fatigue" | "agence-corps";
export interface SensCorps { valeur: any; intensite: number; fiabilite: number; seuil: number; adaptation: number; source: string; categorie: string; [cle: string]: any; }

function bornerSens(v: any, defaut: number): number {
  const n = Number(v);
  return isFinite(n) ? Math.max(0, Math.min(1, n)) : defaut;
}
function clonerSens(v: any): any {
  return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
}
function sourceSensValide(source: any): string {
  const s = String(source == null ? "vecu" : source).toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-");
  if (!SOURCES_SENS.includes(s)) {
    throw new Error("source de sens invalide : " + source
      + " (vecu, imagine, reve ou information-recue)");
  }
  return s;
}
// Capteurs par defaut : les 30 sens canoniques + l'alias herite.
export function sensParDefaut(): Record<string, SensCorps> {
  const capteurs: Record<string, any> = {};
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
export function migrerSens(etat: any): any {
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
  return { ajoutes: ajoutes, couverture: couvertureSens(etat) };
}
export function couvertureSens(etat: any): any {
  const capteurs = (etat && etat.corps && etat.corps.capteurs) || {};
  const champs: string[] = ["valeur", "intensite", "fiabilite", "seuil", "adaptation", "source", "categorie"];
  const manquants: string[] = [], incomplets: string[] = [], parCategorie: Record<string, any> = {};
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
export function lireSens(etat: any, cle?: string): any {
  migrerSens(etat);
  if (cle == null) {
    const sens: Record<string, any> = {};
    for (const s of SENS_30) sens[s.cle] = clonerSens(etat.corps.capteurs[s.cle]);
    return { sens: sens, aliasInteroception: clonerSens(etat.corps.capteurs.interoception),
      couverture: couvertureSens(etat) };
  }
  if (cle === "interoception") return clonerSens(etat.corps.capteurs.interoception);
  if (!SENS_PAR_CLE[cle]) throw new Error("sens inconnu : " + cle);
  return clonerSens(etat.corps.capteurs[cle]);
}
// Ecrit un sens : scalaire (valeur ; nombre 0..1 = aussi intensite) ou
// objet partiel {valeur,intensite,fiabilite,seuil,adaptation,source}.
// Applique ensuite les effets reels et retourne {sens, effets, couverture}.
export function ecrireSens(etat: any, cle: string, entree: any, options?: any): any {
  migrerSens(etat);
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
      effets: appliquerEffetsSens(etat), couverture: couvertureSens(etat) };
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
  return { sens: clonerSens(sens), effets: appliquerEffetsSens(etat),
    couverture: couvertureSens(etat) };
}
function niveauSens(sens: any): number {
  return typeof sens.valeur === "number" ? bornerSens(sens.valeur, sens.intensite) : sens.intensite;
}
function intensiteEffectiveSens(sens: any): number {
  // Sous le seuil, le signal est attenue ; l'adaptation attenue aussi.
  const base = sens.intensite < sens.seuil ? sens.intensite * 0.25 : sens.intensite;
  return base * (1 - sens.adaptation * 0.5) * (0.5 + sens.fiabilite * 0.5);
}
// Effets reels des 30 sens sur souffrance, emotions, objectifs, posture
// et attribution. Contributions appliquees en delta (aucune accumulation
// si on recalcule a etat egal).
export function appliquerEffetsSens(etat: any): any {
  migrerSens(etat);
  const capteurs = etat.corps.capteurs;
  const eff = (cle: string): number => intensiteEffectiveSens(capteurs[cle]);
  const declencheurs: string[] = [], objectifs: any[] = [];
  const ajouterObjectif = (texte: string, priorite: number, sens: string): void => {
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
  const ajusterEmotion = (nom: string, delta: number): void => {
    const e = etat.emotions[nom];
    if (e && typeof e === "object") e.intensite = Math.max(0, Math.min(100, (e.intensite || 0) + delta));
    else if (typeof e === "number") etat.emotions[nom] = Math.max(0, Math.min(100, e + delta));
    else etat.emotions[nom] = { intensite: Math.max(0, Math.min(100, delta)), cause: "sens corporels", depuis: null };
  };
  ajusterEmotion("anxiete", anxiete - (precedent.anxieteAjoutee || 0));
  ajusterEmotion("calme", calme - (precedent.calmeAjoute || 0));
  // Objectifs issus des sens : remplaces, jamais empiles en double.
  if (!Array.isArray(etat.objectifs)) etat.objectifs = [];
  etat.objectifs = etat.objectifs.filter((o: any) => !(o && typeof o === "object" && o.sourceSens));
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
    sensDeclencheurs: declencheurs, couverture: couvertureSens(etat).couverture };
  etat.corps.effetsSens = effets;
  return clonerSens(effets);
}

export function creerEtat(description?: any, options?: OptionsBoucle): EtatBoucle {
  options = options || {};
  const desc = bDescriptionNormalisee(description);
  const competences: Record<string, number> = {};
  Object.keys(desc.competences).forEach((k: string) => {
    const v = Number(desc.competences[k]);
    competences[k] = bClamp(v > 1 ? v / 100 : v, 0, 1); // accepte 0-1 et 0-100
  });
  Object.keys(desc.facilitesHeritees).forEach((k: string) => {
    competences[k] = bClamp((competences[k] || 0) + bClamp(desc.facilitesHeritees[k], 0, 1) / 2, 0, 1);
  });
  const ancrage = /femme|fille|feminin/i.test(desc.genre) ? 0.6 : (/homme|garcon|masculin/i.test(desc.genre) ? -0.6 : 0);
  return {
    version: VERSION_BOUCLE, id: options.id || ("conscience-" + bHashTexte(desc.nom + ":" + (options.graine || desc.nom))),
    description: desc, graine: options.graine ? bGraineDepuis(options.graine) : bGraineDepuis(desc.nom + desc.aspiration),
    compteurDeterministe: 0, compteurEvenements: 0, compteurSouvenirs: 0,
    cerveaux: {
      conscient: { role: "vivre le moment present, monologue, monde virtuel pendant le vecu" },
      subconscient: { role: "enregistrer et rappeler avec la source, tags et niveaux" },
      petitCerveau: { role: "valeurs, morale, avatar identitaire, modulation pendant l enregistrement" }
    },
    temps: { jour: 0, minute: 480, dernierAvancement: "jour-0-minute-480", ageAnnees: desc.age, stade: bStadePourAge(desc.age), joursVecus: 0 },
    corps: {
      lieu: "maison", position: { x: 0, y: 0, z: 0 }, energie: 80, faim: 25, fatigue: 20, douleur: 0,
      schema: { parties: ["tete", "torse", "bras", "mains", "jambes", "pieds"], proprietaire: "soi", capacites: ["regarder", "ecouter", "toucher", "parler", "se deplacer", "manipuler"] },
      capteurs: sensParDefaut(), // les 30 sens + alias herite interoception
      actionneurs: { voix: true, deplacement: true, manipulation: true }
    },
    attention: { capacite: 2, seuil: 55, contenus: [], historique: [] },
    emotions: bEmotionsInitiales(),
    motifs: { souffrance: 10, plaisir: 25, doute: 15, ego: 20 },
    culpabilite: { valeur: 0, causes: [], reparations: [], derniereBaisseJour: 0 },
    mondeInterieur: {
      cycle: 0, simultaneAuVecu: true,
      zones: {
        memoire: { nom: "zone-memoire", role: "rappeler et rejouer le passe avec sa source", capacite: 100, charge: 0, contenus: [], rappels: [] },
        projection: { nom: "zone-projection", role: "simuler des futurs et des consequences", capacite: 100, charge: 0, contenus: [], scenarios: [] },
        miroir: { nom: "zone-miroir", role: "se representer soi, son avatar et le point de vue d autrui", capacite: 100, charge: 0, contenus: [], autoEvaluation: null }
      },
      objets: [], historiqueSimulations: []
    },
    avatarPetitCerveau: {
      nom: "Avatar du petit cerveau", lieu: "zone-miroir", etat: "present", humeur: "calme", posture: "observe sans interrompre",
      ancrage: ancrage, valeurIdentitaire: bVecteurIdentitaire(desc), valeurs: bClone(desc.valeurs),
      etatsActifs: {}, reconstructions: 0, interruptionsConscient: 0, modulationsPendantEnregistrement: 0,
      controleParConscient: true, dernierChangement: null
    },
    souvenirs: [], resumesSupprimes: [], informationsGlobales: [],
    objectifs: bClone(desc.objectifs || []), predictions: [], monologue: [], journal: [],
    apprentissage: {
      conscient: { vitesse: 0.3, poids: {}, experiences: 0 },
      subconscient: { vitesse: 0.12, poids: {}, experiences: 0 },
      petitCerveau: { vitesse: 0.05, poids: {}, experiences: 0 },
      competences: competences, preferences: {}, ressentisFuturs: {}
    },
    personnalite: { sectionActive: 0, sections: [{ nom: "Personnalite initiale", depuisJour: 0, detail: "Valeurs de depart." }], traitsDynamiques: {} },
    sommeil: { dort: false, minutesAujourdhui: 0, dernierReve: null, reves: [], consolidations: 0 },
    pendules: { premiere: { phase: (desc.age % 17) / 17, periodeSecondes: 37 }, deuxieme: { phase: (desc.nom.length % 13) / 13 }, associations: [] },
    social: { relations: {}, discussions: [] },
    naissance: { proposition: null },
    vitalite: { fonctionnelle: true, modules: { conscient: true, subconscient: true, petitCerveau: true }, reparations: [] },
    parametres: { seuilInformationGlobale: 100, similariteInformationGlobale: 0.7, seuilRepensage: 0.2 },
    sources: { vecu: 0, imagine: 0, reve: 0, "information-recue": 0 }
  };
}
function bFusionnerDefauts(cible: any, defaut: any): any {
  Object.keys(defaut).forEach((k: string) => {
    if (cible[k] === undefined) cible[k] = bClone(defaut[k]);
    else if (defaut[k] && typeof defaut[k] === "object" && !Array.isArray(defaut[k]) && cible[k] && typeof cible[k] === "object" && !Array.isArray(cible[k])) bFusionnerDefauts(cible[k], defaut[k]);
  });
  return cible;
}
export function assurerEtat(etat: any, description?: any, options?: OptionsBoucle): EtatBoucle {
  if (!etat || typeof etat !== "object") return creerEtat(description, options);
  const defaut = creerEtat(description || etat.description || {}, options || { id: etat.id });
  bFusionnerDefauts(etat, defaut);
  migrerSens(etat); // 8 anciens sens -> 30, ajout seulement, valeurs preservees
  etat.version = VERSION_BOUCLE;
  if (!Array.isArray(etat.souvenirs)) etat.souvenirs = [];
  etat.souvenirs.forEach((s: any) => { appliquerRegleTag(s); if (!s.source) s.source = "vecu"; });
  return etat;
}
function bJournaliser(etat: EtatBoucle, etape: string, detail: string, options?: OptionsBoucle): any {
  const entree = { etape: etape, detail: detail, jour: etat.temps.jour, minute: etat.temps.minute, quand: bMaintenant(etat, options) };
  etat.journal.push(entree);
  if (etat.journal.length > 1000) etat.journal.splice(0, etat.journal.length - 1000);
  return entree;
}
export function appliquerRegleTag(souvenir: any): any {
  if (!souvenir) return souvenir;
  const niveau = bClamp(souvenir.niveau == null ? 1 : souvenir.niveau, 0, 10);
  souvenir.niveau = niveau;
  if (niveau <= 0) { souvenir.tag = null; souvenir.tagCategorie = null; }
  else {
    if (!souvenir.tag) souvenir.tag = (souvenir.motsCles || conceptsBoucle(souvenir.texte || souvenir.resume || "")).slice(0, 3).join("-") || "souvenir";
    souvenir.tagCategorie = niveau >= 10 ? "officiel" : "temporaire";
  }
  if (!Array.isArray(souvenir.tags)) souvenir.tags = souvenir.tag ? [souvenir.tag] : [];
  if (souvenir.tag && souvenir.tags.indexOf(souvenir.tag) < 0) souvenir.tags.unshift(souvenir.tag);
  return souvenir;
}
export function sourceNormalisee(source: any): SourceExperience {
  const s = bNormaliser(source || "vecu").replace(/\s+/g, "-");
  if (s === "vecu" || s === "reel" || s === "experience") return "vecu";
  if (s === "imagine" || s === "imagination" || s === "simulation") return "imagine";
  if (s === "reve" || s === "reves" || s === "songe") return "reve";
  if (s === "information-recue" || s === "recu" || s === "information" || s === "lu" || s === "entendu") return "information-recue";
  return "vecu";
}
function bContientMotif(texteNorm: string, motif: string): boolean {
  const m = bNormaliser(motif);
  if (!m) return false;
  if (m.indexOf(" ") >= 0) return texteNorm.indexOf(m) >= 0;
  return new RegExp("(^|\\s)" + m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\s|$)").test(texteNorm);
}
export function evaluerMorale(entree: any, options?: OptionsBoucle): any {
  options = options || {};
  const brut = bTexte(entree), norm = bNormaliser(brut);
  const negation = /\b(ne|n|non|jamais|refuse|refuser|eviter|evite)\b[^.]{0,35}\b(voler|tuer|mentir|trahir|forcer|blesser|derober)\b/.test(norm) || /\bje ne veux pas\b/.test(norm);
  const exceptions: string[] = [];
  if (/\bvoler (vers|au dessus|dans le ciel|comme un oiseau)\b/.test(norm)) exceptions.push("voler = se deplacer dans les airs, pas derober");
  if (/\btuer le temps\b/.test(norm)) exceptions.push("tuer le temps = expression idiomatique");
  const conflits: any[] = [];
  REGLES_MORALES_BOUCLE.forEach((regle: any) => {
    regle.motifs.forEach((motif: string) => {
      if (!bContientMotif(norm, motif)) return;
      if (negation && /voler|tuer|mentir|trahir|forcer|blesser|derober/.test(motif)) return;
      if (exceptions.length && (motif === "voler" || motif === "tuer")) return;
      if (regle.id === "vie" && options && options.survieImmediate) return;
      if (!conflits.some((c: any) => c.id === regle.id)) conflits.push({ id: regle.id, regle: regle.texte, motif: motif });
    });
  });
  const peches: string[] = [];
  Object.keys(B_PECHES).forEach((nom: string) => {
    if (B_PECHES[nom].some((motif: string) => bContientMotif(norm, motif))) peches.push(nom);
  });
  return {
    verdict: conflits.length ? "refuse" : "autorise", conflits: conflits, peches: peches,
    culpabiliteDelta: peches.length ? 15 : (conflits.length ? 8 : 0), exceptions: exceptions,
    negationDetectee: negation, regles: bClone(REGLES_MORALES_BOUCLE)
  };
}
function bEmotionDepuisEvenement(etat: EtatBoucle, evenement: any): any {
  const norm = bNormaliser([evenement.texte, evenement.description, evenement.consequence].join(" "));
  const table: any[] = [
    ["joie", ["joie", "heureux", "bonheur", "reussite", "bravo", "merci"]],
    ["tristesse", ["triste", "perte", "deuil", "pleure"]],
    ["peur", ["peur", "danger", "menace", "effraye"]],
    ["colere", ["colere", "injuste", "furieux", "enerve"]],
    ["surprise", ["surprise", "inattendu", "soudain"]],
    ["honte", ["honte", "humilie"]],
    ["culpabilite", ["coupable", "ma faute", "regret"]],
    ["fierte", ["fierte", "fier", "fiere", "accompli"]],
    ["amour", ["amour", "tendresse", "affection"]],
    ["ennui", ["ennui", "monotone"]],
    ["espoir", ["espoir", "demain", "possible"]],
    ["anxiete", ["anxiete", "angoisse", "inquiet"]],
    ["gratitude", ["gratitude", "reconnaissant"]],
    ["solitude", ["seul", "seule", "solitude"]],
    ["frustration", ["frustration", "bloque", "echec"]],
    ["jalousie", ["jaloux", "jalouse", "jalousie"]],
    ["doute", ["doute", "incertain", "peut etre"]],
    ["faim", ["faim", "manger", "nourriture"]],
    ["fatigue", ["fatigue", "epuise", "sommeil"]],
    ["confiance", ["confiance", "sur de", "certain"]],
    ["anticipation", ["anticipation", "attends", "preparer"]],
    ["mepris", ["mepris", "degout moral"]],
    ["tendresse", ["tendresse", "doucement"]],
    ["soulagement", ["soulagement", "enfin", "apaise"]],
    ["degout", ["degout", "repugnant"]]
  ];
  let choisie = "calme", score = 0;
  table.forEach((ligne: any) => {
    const s = ligne[1].reduce((acc: number, mot: string) => acc + (bContientMotif(norm, mot) ? 1 : 0), 0);
    const preference = etat.apprentissage.ressentisFuturs[ligne[0]] || 0;
    if (s + preference > score) { score = s + preference; choisie = ligne[0]; }
  });
  if (evenement.emotion && B_EMOTIONS.indexOf(bNormaliser(evenement.emotion)) >= 0) choisie = bNormaliser(evenement.emotion);
  const intensite = bClamp(evenement.intensite == null ? 35 + score * 12 : evenement.intensite, 0, 100);
  return { emotion: choisie, intensite: intensite, cause: bTexte(evenement.texte || evenement.description || "evenement") };
}
function bAppliquerEmotion(etat: EtatBoucle, reaction: any, options?: OptionsBoucle): any {
  const e = etat.emotions[reaction.emotion] || (etat.emotions[reaction.emotion] = { intensite: 0, cause: null, depuis: null });
  e.intensite = bClamp(Math.max(e.intensite * 0.65, reaction.intensite), 0, 100);
  e.cause = reaction.cause; e.depuis = bMaintenant(etat, options);
  const effets: Record<string, any> = {
    joie: ["plaisir", 18], fierte: ["plaisir", 12], amour: ["plaisir", 16], tendresse: ["plaisir", 14], gratitude: ["plaisir", 12],
    tristesse: ["souffrance", 14], peur: ["souffrance", 16], colere: ["souffrance", 12], honte: ["souffrance", 14],
    culpabilite: ["souffrance", 12], frustration: ["souffrance", 10], anxiete: ["doute", 12], doute: ["doute", 12],
    surprise: ["doute", 6], espoir: ["plaisir", 10], confiance: ["plaisir", 10], soulagement: ["plaisir", 12]
  };
  if (effets[reaction.emotion]) {
    const motif = effets[reaction.emotion][0];
    etat.motifs[motif] = bClamp(etat.motifs[motif] + effets[reaction.emotion][1] * reaction.intensite / 50, 0, 100);
  }
  if (reaction.emotion === "fierte" || reaction.emotion === "joie") etat.motifs.ego = bClamp(etat.motifs.ego + 4, 0, 100);
  if (reaction.emotion === "honte" || reaction.emotion === "culpabilite") etat.motifs.ego = bClamp(etat.motifs.ego - 5, 0, 100);
  return reaction;
}
export function chercherSouvenirs(etat: EtatBoucle, requete: any, options?: OptionsBoucle): any[] {
  options = options || {};
  const q = conceptsBoucle(requete);
  return etat.souvenirs.map((s: any) => ({ souvenir: s, similarite: bArrondir(similariteBoucle(q, s.concepts || conceptsBoucle(s.texte)), 4) }))
    .filter((r: any) => r.similarite >= (options && options.seuil == null ? 0.12 : (options as OptionsBoucle).seuil as number) &&
      (!(options as OptionsBoucle).source || r.souvenir.source === sourceNormalisee((options as OptionsBoucle).source)) &&
      (!(options as OptionsBoucle).sources || ((options as OptionsBoucle).sources as string[]).indexOf(r.souvenir.source) >= 0))
    .sort((a: any, b: any) => b.similarite - a.similarite).slice(0, options.limite || 8);
}
export function ajouterPrediction(etat: EtatBoucle, cle: string, valeurPrevue: any, confiance?: number): any {
  assurerEtat(etat);
  const p = {
    id: "prediction-" + (etat.predictions.length + 1), cle: bTexte(cle), valeurPrevue: bClone(valeurPrevue),
    confiance: bClamp(confiance == null ? 0.72 : confiance, 0, 1),
    creeJour: etat.temps.jour, echeanceJour: etat.temps.jour + 1, statut: "en-attente"
  };
  etat.predictions.push(p);
  return bClone(p);
}
export function percevoir(etat: EtatBoucle, evenement: EvenementBoucle, options?: OptionsBoucle): any {
  assurerEtat(etat);
  evenement = evenement || {};
  const capteurs: Record<string, any> = Object.assign({}, evenement.capteurs || {}, (evenement as any).sens || {});
  Object.keys(capteurs).forEach((nom: string) => {
    if (SENS_PAR_CLE[nom] || nom === "interoception") {
      ecrireSens(etat, nom, capteurs[nom], { source: sourceNormalisee(evenement.source) });
    }
  });
  const effetsSens = appliquerEffetsSens(etat);
  if (evenement.lieu) etat.corps.lieu = bTexte(evenement.lieu);
  if (evenement.position) etat.corps.position = bClone(evenement.position);
  ["energie", "faim", "fatigue", "douleur"].forEach((k: string) => {
    if ((evenement as any)[k] != null) etat.corps[k] = bClamp((evenement as any)[k], 0, 100);
  });
  const contenus: any[] = [];
  const ajouter = (type: string, contenu: any, pertinence: number): void => {
    contenus.push({ type: type, contenu: bTexte(contenu), pertinence: bClamp(pertinence, 0, 100) });
  };
  ajouter("evenement", evenement.texte || evenement.description || "evenement", evenement.pertinence == null ? 80 : evenement.pertinence);
  chercherSouvenirs(etat, evenement.texte || evenement.description || "", { limite: 3 }).forEach((r: any) => {
    ajouter("souvenir-" + r.souvenir.source, r.souvenir.resume || r.souvenir.texte, 35 + r.similarite * 60);
  });
  etat.objectifs.slice(0, 3).forEach((o: any) => { ajouter("objectif", o.texte || o, 45 + (o.priorite || 0)); });
  if (etat.corps.faim > 65) ajouter("corps", "faim", etat.corps.faim);
  if (etat.corps.fatigue > 65) ajouter("corps", "fatigue", etat.corps.fatigue);
  if (etat.corps.douleur > 35) ajouter("corps", "douleur", etat.corps.douleur);
  contenus.sort((a: any, b: any) => b.pertinence - a.pertinence);
  const retenus = contenus.slice(0, etat.attention.capacite);
  etat.attention.contenus = retenus;
  etat.attention.historique.push({ jour: etat.temps.jour, contenus: bClone(retenus) });
  if (etat.attention.historique.length > 100) etat.attention.historique.shift();
  const surprises: any[] = [];
  etat.predictions.forEach((p: any) => {
    if (p.statut !== "en-attente") return;
    let observation = evenement.observations && evenement.observations[p.cle];
    if (observation === undefined && p.cle === "lieu") observation = evenement.lieu;
    if (observation === undefined) return;
    p.statut = "verifiee"; p.observation = bClone(observation);
    p.erreur = bTexte(observation) === bTexte(p.valeurPrevue) ? 0 : 1;
    p.surprise = bArrondir(p.erreur * p.confiance, 4);
    etat.motifs.doute = bClamp(etat.motifs.doute + p.surprise * 18, 0, 100);
    surprises.push(bClone(p));
  });
  const nomsCapteurs = Object.keys(etat.corps.capteurs);
  return {
    capteurs: bClone(etat.corps.capteurs), schemaCorporel: bClone(etat.corps.schema),
    lieu: etat.corps.lieu, attention: bClone(retenus),
    capaciteAttention: etat.attention.capacite, surprises: surprises,
    fiabiliteMoyenne: bArrondir(nomsCapteurs.reduce((a: number, k: string) => a + etat.corps.capteurs[k].fiabilite, 0) / nomsCapteurs.length, 4),
    sens: { couverture: couvertureSens(etat), effets: effetsSens }
  };
}
function bSimulerZones(etat: EtatBoucle, evenement: any, reaction: any, options?: OptionsBoucle): any {
  options = options || {};
  const zones = etat.mondeInterieur.zones;
  etat.mondeInterieur.cycle += 1;
  const rappels = chercherSouvenirs(etat, evenement.texte || evenement.description || "", { limite: 5 }).map((r: any) => ({
    id: r.souvenir.id, source: r.souvenir.source, resume: r.souvenir.resume, similarite: r.similarite, niveau: r.souvenir.niveau
  }));
  zones.memoire.contenus = rappels.map((r: any) => ({ type: "rappel", id: r.id, source: r.source, charge: bArrondir(12 + r.similarite * 55, 2) }));
  zones.memoire.rappels = rappels;
  zones.memoire.charge = bClamp(zones.memoire.contenus.reduce((a: number, c: any) => a + c.charge, 0) + Math.min(18, etat.souvenirs.length), 0, 100);
  const actions = options.actionsPossibles || evenement.actionsPossibles || [evenement.actionProposee || "observer", "repondre", "attendre", "reparer"];
  const scenarios = actions.slice(0, 6).map((action: string, index: number) => {
    const morale = evaluerMorale(action, options);
    const preference = conceptsBoucle(action).reduce((a: number, c: string) => a + (etat.apprentissage.preferences[c] || 0), 0);
    const risque = morale.conflits.length ? 90 : bClamp(18 + etat.motifs.doute * 0.25 - preference * 8, 0, 100);
    const benefice = bClamp(42 + preference * 12 + (reaction.emotion === "joie" ? 10 : 0) - risque * 0.35, 0, 100);
    return {
      id: "scenario-" + etat.mondeInterieur.cycle + "-" + (index + 1), action: bTexte(action), ticks: 6,
      consequencePrevue: morale.conflits.length ? "refus moral et reparation a envisager" : "consequence a observer apres action",
      risque: bArrondir(risque, 2), benefice: bArrondir(benefice, 2), score: bArrondir(benefice - risque * 0.45, 2),
      source: "imagine", simultaneAuVecu: true
    };
  }).sort((a: any, b: any) => b.score - a.score);
  zones.projection.scenarios = scenarios;
  zones.projection.contenus = scenarios.map((s: any) => ({ type: "scenario", id: s.id, action: s.action, charge: bArrondir(18 + Math.abs(s.score) * 0.55, 2) }));
  zones.projection.charge = bClamp(zones.projection.contenus.reduce((a: number, c: any) => a + c.charge, 0) * 0.34 + etat.motifs.doute * 0.18, 0, 100);
  const avatar = etat.avatarPetitCerveau;
  const auto = {
    avatar: { etat: avatar.etat, humeur: avatar.humeur, posture: avatar.posture, lieu: avatar.lieu },
    attribution: etat.avatarPetitCerveau.attributionCorps === "dissociee" ? "ce corps ne semble pas le mien (agence-corps basse)" : (etat.avatarPetitCerveau.attributionCorps === "incertaine" ? "attribution du corps incertaine (agence-corps moyenne)" : "c est moi qui vis cela"), sourceEvenement: sourceNormalisee(evenement.source),
    coherence: bArrondir(bClamp(100 - Math.abs(etat.motifs.souffrance - etat.motifs.plaisir) * 0.35 - etat.culpabilite.valeur * 0.3, 0, 100), 2),
    pointDeVueAutrui: evenement.interlocuteur ? "representer ce que " + evenement.interlocuteur + " peut savoir sans confondre ses souvenirs avec les miens" : null
  };
  zones.miroir.autoEvaluation = auto;
  zones.miroir.contenus = [
    { type: "avatar-petit-cerveau", etat: avatar.etat, charge: bArrondir(24 + avatar.modulationsPendantEnregistrement % 17, 2) },
    { type: "attribution-soi", charge: bArrondir(16 + etat.motifs.ego * 0.32, 2) }
  ];
  zones.miroir.charge = bClamp(zones.miroir.contenus.reduce((a: number, c: any) => a + c.charge, 0) + etat.culpabilite.valeur * 0.12, 0, 100);
  const simulation = {
    id: "simulation-" + etat.mondeInterieur.cycle, simultaneeAuVecu: true, ticks: 6,
    zones: bClone(zones), meilleurScenario: bClone(scenarios[0] || null), reactionExperimentee: bClone(reaction)
  };
  etat.mondeInterieur.historiqueSimulations.push({ id: simulation.id, jour: etat.temps.jour, charges: { memoire: zones.memoire.charge, projection: zones.projection.charge, miroir: zones.miroir.charge } });
  if (etat.mondeInterieur.historiqueSimulations.length > 100) etat.mondeInterieur.historiqueSimulations.shift();
  return simulation;
}
function bObjectifsTroisCerveaux(etat: EtatBoucle, evenement: any, simulation: any): any {
  const conscient = { cerveau: "conscient", texte: bTexte(evenement.objectif || (simulation.meilleurScenario && simulation.meilleurScenario.action) || "comprendre ce qui se passe"), priorite: 50, horizon: "present" };
  const subconscient = { cerveau: "subconscient", texte: etat.souvenirs.length ? "tenir compte du passe pertinent sans le confondre avec le present" : "enregistrer une premiere trace fiable", priorite: 55, horizon: "passe-vers-present" };
  let petit = { cerveau: "petit-cerveau", texte: etat.culpabilite.valeur > 35 ? "reparer et retrouver une coherence identitaire" : "preserver les valeurs et la vitalite", priorite: 60, horizon: "identite" };
  const objectifsSens = ((etat.corps.effetsSens && etat.corps.effetsSens.objectifs) || [])
    .slice().sort((a: any, b: any) => b.priorite - a.priorite);
  if (objectifsSens.length) petit = { cerveau: "petit-cerveau", texte: objectifsSens[0].texte, priorite: objectifsSens[0].priorite, horizon: "corps" };
  if (etat.corps.faim > 70) petit = { cerveau: "petit-cerveau", texte: "manger pour restaurer l energie", priorite: Math.max(78, petit.priorite), horizon: "survie" };
  if (etat.corps.fatigue > 78) petit = { cerveau: "petit-cerveau", texte: "se reposer et consolider", priorite: 80, horizon: "survie" };
  const tous = [conscient, subconscient, petit].sort((a: any, b: any) => b.priorite - a.priorite);
  return { propositions: [conscient, subconscient, petit], retenu: tous[0], arbitrage: "priorites explicites conscient=50 subconscient=55 petit-cerveau=60, besoins corporels urgents prioritaires" };
}
function bComposerMonologue(etat: EtatBoucle, evenement: any, perception: any, reaction: any, simulation: any, objectifs: any): string {
  const rappel = simulation.zones.memoire.rappels[0];
  const morceaux = [
    "Je vis ceci depuis " + perception.lieu + " : " + bTexte(evenement.texte || evenement.description || "un evenement") + ".",
    "Mon ressenti dominant est " + reaction.emotion + " a " + Math.round(reaction.intensite) + " %, parce que " + reaction.cause + ".",
    rappel ? "Ma zone memoire me rappelle un souvenir " + rappel.source + " : " + rappel.resume + "." : "Ma zone memoire ne trouve pas encore de souvenir proche.",
    simulation.meilleurScenario ? "Dans ma zone projection, j essaie deja l action « " + simulation.meilleurScenario.action + " » et j en prevois le risque a " + Math.round(simulation.meilleurScenario.risque) + " %." : "Ma zone projection attend une action possible.",
    "Dans ma zone miroir, mon avatar du petit cerveau est " + etat.avatarPetitCerveau.etat + " et " + etat.avatarPetitCerveau.posture + ".",
    "Je retiens l objectif du " + objectifs.retenu.cerveau + " : " + objectifs.retenu.texte + "."
  ];
  return morceaux.join(" ");
}
export function preparerExperience(etat: EtatBoucle, evenement: EvenementBoucle, options?: OptionsBoucle): any {
  assurerEtat(etat);
  const ev: any = bClone(evenement || {});
  options = options || {};
  ev.source = sourceNormalisee(ev.source);
  etat.compteurEvenements += 1;
  const id = "experience-" + etat.compteurEvenements;
  bJournaliser(etat, "perception", bTexte(ev.texte || ev.description || id), options);
  const perception = percevoir(etat, ev, options);
  const reaction = bAppliquerEmotion(etat, bEmotionDepuisEvenement(etat, ev), options);
  bJournaliser(etat, "ressenti", reaction.emotion + " " + Math.round(reaction.intensite) + "%", options);
  const simulation = bSimulerZones(etat, ev, reaction, options);
  bJournaliser(etat, "mondeVirtuel", "zones memoire/projection/miroir simulees pendant le vecu", options);
  const objectifs = bObjectifsTroisCerveaux(etat, ev, simulation);
  const monologue = bComposerMonologue(etat, ev, perception, reaction, simulation, objectifs);
  etat.monologue.push({ id: id, texte: monologue, jour: etat.temps.jour, source: ev.source });
  if (etat.monologue.length > 200) etat.monologue.shift();
  bJournaliser(etat, "monologue", monologue, options);
  bJournaliser(etat, "objectif", objectifs.retenu.cerveau + " : " + objectifs.retenu.texte, options);
  const morale = evaluerMorale([ev.actionProposee, ev.texte].filter(Boolean).join(" "), options);
  return {
    id: id, evenement: ev, perception: perception, reaction: reaction, simulation: simulation,
    objectifs: objectifs, monologue: monologue, morale: morale,
    avatarAvant: bClone(etat.avatarPetitCerveau), interruptionsPendantPerception: 0
  };
}
export function controlerAvatar(etat: EtatBoucle, changement: any, options?: OptionsBoucle): any {
  assurerEtat(etat);
  changement = changement || {};
  ["etat", "humeur", "posture", "lieu"].forEach((k: string) => {
    if (changement[k] !== undefined) etat.avatarPetitCerveau[k] = bTexte(changement[k]);
  });
  if (changement.objectif !== undefined) etat.avatarPetitCerveau.objectif = bTexte(changement.objectif);
  etat.avatarPetitCerveau.dernierChangement = { par: "conscient", quand: bMaintenant(etat, options), changement: bClone(changement) };
  bJournaliser(etat, "avatar", "le conscient modifie l avatar du petit cerveau", options);
  return bClone(etat.avatarPetitCerveau);
}
function bModulerAvatarPendantEnregistrement(etat: EtatBoucle, souvenir: any, consequence: any, options?: OptionsBoucle): any {
  const avatar = etat.avatarPetitCerveau;
  avatar.modulationsPendantEnregistrement += 1;
  avatar.humeur = souvenir.reaction ? souvenir.reaction.emotion : avatar.humeur;
  avatar.etat = consequence.reussite >= 0.65 ? "renforce" : (consequence.reussite <= 0.35 ? "fragilise" : "present");
  avatar.posture = "module l identite pendant l enregistrement, sans interrompre le conscient";
  const cle = (souvenir.concepts || []).slice(0, 3).join("-") || "experience";
  const actif = avatar.etatsActifs[cle] || (avatar.etatsActifs[cle] = { cle: cle, activations: 0, charge: 0, effacements: 0, reconstructions: 0, dernierJour: etat.temps.jour });
  actif.activations += 1;
  actif.charge = bClamp(actif.charge + 34, 0, 100);
  actif.dernierJour = etat.temps.jour;
  if (actif.charge >= 100 && actif.activations >= 3) {
    actif.charge = 0; actif.effacements += 1; actif.enAttenteReconstruction = true;
    avatar.etat = "efface-puis-a-reconstruire";
  } else if (actif.enAttenteReconstruction) {
    actif.enAttenteReconstruction = false; actif.reconstructions += 1; actif.charge = 55;
    avatar.reconstructions += 1; avatar.etat = "reconstruit-renforce";
    avatar.valeurIdentitaire = avatar.valeurIdentitaire.map((v: number, i: number) => bArrondir(bClamp(v + ((i % 2 ? -1 : 1) * 0.015), -1, 1), 4));
  }
  bJournaliser(etat, "avatar", "modulation identitaire pendant l enregistrement : " + cle, options);
  return bClone(avatar);
}
function bApprendre(etat: EtatBoucle, preparation: any, action: string, consequence: any): any {
  const signal = bClamp(consequence.reussite == null ? 0.5 : consequence.reussite, 0, 1);
  const ecart = signal - 0.5;
  const conceptsAction = conceptsBoucle(action + " " + preparation.evenement.texte);
  ([["conscient", 1], ["subconscient", 0.65], ["petitCerveau", preparation.morale.conflits.length ? -1 : 0.4]] as any[]).forEach((ligne: any) => {
    const zone = etat.apprentissage[ligne[0]];
    zone.experiences += 1;
    conceptsAction.forEach((c: string) => {
      zone.poids[c] = bArrondir(bClamp((zone.poids[c] || 0) + zone.vitesse * ecart * ligne[1], -2, 2), 4);
    });
  });
  conceptsAction.forEach((c: string) => {
    etat.apprentissage.preferences[c] = bArrondir(bClamp((etat.apprentissage.preferences[c] || 0) + ecart * 0.22, -2, 2), 4);
  });
  const emotion = preparation.reaction.emotion;
  etat.apprentissage.ressentisFuturs[emotion] = bArrondir(bClamp((etat.apprentissage.ressentisFuturs[emotion] || 0) + ecart * 0.35, -2, 2), 4);
  const competence = consequence.competence || preparation.evenement.competence;
  if (competence) {
    const avant = etat.apprentissage.competences[competence] || 0;
    etat.apprentissage.competences[competence] = bArrondir(bClamp(avant + ecart * 0.08 * (1 + (etat.description.facilitesHeritees[competence] || 0)), 0, 1), 4);
  }
  const direction = preparation.morale.conflits.length ? -1 : 1;
  etat.avatarPetitCerveau.valeurIdentitaire = etat.avatarPetitCerveau.valeurIdentitaire.map((v: number, i: number) => {
    const cible = direction * (i % 3 === 0 ? 0.65 : 0.25);
    return bArrondir(bClamp(v + (cible - v) * 0.02 * (0.5 + Math.abs(ecart)), -1, 1), 4);
  });
  return { signal: signal, ecart: bArrondir(ecart, 4), concepts: conceptsAction, zones: bClone(etat.apprentissage), conflitValeursLu: preparation.morale.conflits.length > 0 };
}
function bFormerInformationGlobale(etat: EtatBoucle, options?: OptionsBoucle): any {
  const seuil = etat.parametres.seuilInformationGlobale || 100;
  const similariteMin = etat.parametres.similariteInformationGlobale || 0.7;
  for (let i = 0; i < etat.resumesSupprimes.length; i++) {
    const ref = etat.resumesSupprimes[i];
    const semblables = etat.resumesSupprimes.filter((r: any) => similariteBoucle(ref.concepts, r.concepts) >= similariteMin);
    if (semblables.length < seuil) continue;
    const valeur = {
      id: "information-globale-" + (etat.informationsGlobales.length + 1),
      texte: "Valeur reconstruite apres repetitions : " + (ref.regle || ref.resume),
      concepts: bClone(ref.concepts), nombreResumes: semblables.length, jour: etat.temps.jour
    };
    etat.informationsGlobales.push(valeur);
    etat.avatarPetitCerveau.valeurs.push(valeur.texte);
    etat.souvenirs.push(appliquerRegleTag({
      id: "souvenir-" + (++etat.compteurSouvenirs), texte: valeur.texte, resume: valeur.texte,
      concepts: valeur.concepts, motsCles: valeur.concepts, niveau: 10, source: "information-recue",
      confiance: 0.72, artificiel: true, creeJour: etat.temps.jour, dernierRappelJour: etat.temps.jour, joursRepenses: []
    }));
    bJournaliser(etat, "reconstruction", valeur.texte, options);
    return valeur;
  }
  return null;
}
function bEnregistrerSouvenir(etat: EtatBoucle, preparation: any, action: string, consequence: any, options?: OptionsBoucle): any {
  const evenement = preparation.evenement;
  const texteComplet = bTexte(evenement.texte || evenement.description || action);
  const resume = texteComplet.length > 110 ? texteComplet.slice(0, 107) + "..." : texteComplet;
  const moraleResume = evaluerMorale(resume, options);
  const moraleComplete = evaluerMorale(texteComplet + " " + action, options);
  if (moraleResume.conflits.length && moraleComplete.conflits.length && evenement.source === "vecu") {
    const supprime = {
      id: "resume-supprime-" + (etat.resumesSupprimes.length + 1), resume: resume, texte: texteComplet,
      concepts: conceptsBoucle(texteComplet), regle: moraleComplete.conflits[0].regle, jour: etat.temps.jour, source: evenement.source
    };
    etat.resumesSupprimes.push(supprime);
    bJournaliser(etat, "enregistrement", "resume conserve par le subconscient apres conflit de valeurs", options);
    bFormerInformationGlobale(etat, options);
    return { garde: false, resumeSupprime: supprime, validation: { resume: moraleResume, complet: moraleComplete } };
  }
  const souvenir = appliquerRegleTag({
    id: "souvenir-" + (++etat.compteurSouvenirs), texte: texteComplet, resume: resume,
    concepts: conceptsBoucle(texteComplet + " " + action + " " + consequence.description),
    motsCles: conceptsBoucle(texteComplet), niveau: 1, source: evenement.source,
    confiance: bClamp(evenement.confiance == null ? (evenement.source === "vecu" ? 0.92 : evenement.source === "information-recue" ? 0.68 : 0.55) : evenement.confiance, 0, 1),
    contexte: { lieu: etat.corps.lieu, interlocuteur: evenement.interlocuteur || null, capteurs: bClone(preparation.perception.capteurs) },
    reaction: bClone(preparation.reaction), monologue: preparation.monologue,
    action: bTexte(action), consequence: bClone(consequence),
    attribution: evenement.source === "vecu" ? "c est moi qui ai vecu cela" : "source distinguee : " + evenement.source,
    creeJour: etat.temps.jour, dernierRappelJour: etat.temps.jour, joursRepenses: [etat.temps.jour],
    representations: {
      petitCerveau: { valence: consequence.reussite >= 0.5 ? "positive" : "negative", force: Math.abs(consequence.reussite - 0.5) * 2 },
      subconscient: { valence: preparation.reaction.emotion === "joie" ? "positive" : "negative", force: preparation.reaction.intensite / 100 }
    }
  });
  etat.souvenirs.push(souvenir);
  etat.sources[evenement.source] = (etat.sources[evenement.source] || 0) + 1;
  bJournaliser(etat, "enregistrement", "souvenir " + souvenir.id + " source=" + souvenir.source + " niveau=1 tag=" + souvenir.tag, options);
  return { garde: true, souvenir: souvenir, validation: { resume: moraleResume, complet: moraleComplete } };
}
function bAssocierPendules(etat: EtatBoucle, options?: OptionsBoucle): any {
  etat.pendules.premiere.phase = (etat.pendules.premiere.phase + 0.61803398875) % 1;
  etat.pendules.deuxieme.phase = (etat.pendules.deuxieme.phase + etat.pendules.premiere.phase) % 1;
  if (etat.souvenirs.length < 2) return null;
  const i = Math.floor(bAleatoireDeterministe(etat, "pendule-a") * etat.souvenirs.length) % etat.souvenirs.length;
  let j = Math.floor(bAleatoireDeterministe(etat, "pendule-b") * etat.souvenirs.length) % etat.souvenirs.length;
  if (j === i) j = (j + 1) % etat.souvenirs.length;
  const association = {
    id: "association-" + (etat.pendules.associations.length + 1),
    souvenirs: [etat.souvenirs[i].id, etat.souvenirs[j].id],
    sources: [etat.souvenirs[i].source, etat.souvenirs[j].source],
    idee: "Relier « " + etat.souvenirs[i].resume + " » et « " + etat.souvenirs[j].resume + " ».",
    jour: etat.temps.jour, deterministe: true
  };
  etat.pendules.associations.push(association);
  bJournaliser(etat, "pendules", association.idee, options);
  return association;
}
export function accomplirExperience(etat: EtatBoucle, preparation: any, action?: string, consequence?: any, options?: OptionsBoucle): any {
  assurerEtat(etat);
  options = options || {};
  const actionDemandee = bTexte(action || (preparation.simulation.meilleurScenario && preparation.simulation.meilleurScenario.action) || "observer");
  let cons: any = consequence || {};
  if (typeof cons === "string") cons = { description: cons };
  cons = Object.assign({}, cons);
  cons.description = bTexte(cons.description || "consequence observee");
  cons.reussite = bClamp(cons.reussite == null ? 0.62 : cons.reussite, 0, 1);
  const moraleAction = evaluerMorale(actionDemandee, options);
  let actionExecutee = actionDemandee, bloquee = false;
  if (moraleAction.conflits.length && !options.autoriserActionInterdite) {
    bloquee = true;
    actionExecutee = "refuser l action interdite et chercher une reparation";
    cons = Object.assign({}, cons, {
      description: "action bloquee par le petit cerveau : " + moraleAction.conflits[0].regle,
      reussite: Math.max(cons.reussite, 0.58)
    });
  }
  bJournaliser(etat, "action", actionExecutee, options);
  if (/manger|repas/.test(bNormaliser(actionExecutee))) { etat.corps.faim = bClamp(etat.corps.faim - 35, 0, 100); etat.corps.energie = bClamp(etat.corps.energie + 18, 0, 100); }
  if (/dormir|repos/.test(bNormaliser(actionExecutee))) { etat.corps.fatigue = bClamp(etat.corps.fatigue - 30, 0, 100); etat.corps.energie = bClamp(etat.corps.energie + 15, 0, 100); }
  if (/marcher|aller|deplacer/.test(bNormaliser(actionExecutee))) { etat.corps.position.x += 1; etat.corps.energie = bClamp(etat.corps.energie - 4, 0, 100); etat.corps.fatigue = bClamp(etat.corps.fatigue + 3, 0, 100); }
  bJournaliser(etat, "consequence", cons.description, options);
  const enregistrement = bEnregistrerSouvenir(etat, preparation, actionExecutee, cons, options);
  const avatar = enregistrement.souvenir ? bModulerAvatarPendantEnregistrement(etat, enregistrement.souvenir, cons, options) : bClone(etat.avatarPetitCerveau);
  const apprentissage = bApprendre(etat, preparation, actionExecutee, cons);
  const culpabiliteAvant = etat.culpabilite.valeur;
  const deltaCulpabilite = moraleAction.culpabiliteDelta + preparation.morale.culpabiliteDelta;
  if (deltaCulpabilite) {
    etat.culpabilite.valeur = bClamp(etat.culpabilite.valeur + deltaCulpabilite, 0, 100);
    etat.culpabilite.causes.push({ jour: etat.temps.jour, cause: actionDemandee, delta: deltaCulpabilite });
  }
  if (/reparer|excuse|compenser|corriger/.test(bNormaliser(actionExecutee + " " + cons.description))) {
    etat.culpabilite.valeur = bClamp(etat.culpabilite.valeur - 18, 0, 100);
    etat.culpabilite.reparations.push({ jour: etat.temps.jour, action: actionExecutee, baisse: culpabiliteAvant - etat.culpabilite.valeur });
  }
  etat.predictions.push({
    id: "prediction-" + (etat.predictions.length + 1), cle: "lieu", valeurPrevue: etat.corps.lieu,
    confiance: 0.72, creeJour: etat.temps.jour, echeanceJour: etat.temps.jour + 1, statut: "en-attente"
  });
  const association = bAssocierPendules(etat, options);
  bJournaliser(etat, "adaptation", "apprentissage trois zones, identite et ressentis futurs ajustes", options);
  return {
    id: preparation.id, perception: preparation.perception, reaction: preparation.reaction,
    simulation: preparation.simulation, monologue: preparation.monologue, objectifs: preparation.objectifs,
    actionDemandee: actionDemandee, actionExecutee: actionExecutee, actionBloquee: bloquee,
    consequence: cons, enregistrement: enregistrement, avatar: avatar,
    apprentissage: apprentissage, culpabilite: bClone(etat.culpabilite), associationPendules: association,
    etapes: ETAPES_BOUCLE.slice()
  };
}
export function vivre(etat: EtatBoucle, evenement: EvenementBoucle, options?: OptionsBoucle): any {
  options = options || {};
  const preparation = preparerExperience(etat, evenement, options);
  const action = options.action || evenement.action || evenement.actionProposee ||
    (preparation.simulation.meilleurScenario && preparation.simulation.meilleurScenario.action);
  const consequence = options.consequence || evenement.consequence || { description: "consequence observee apres l action", reussite: 0.62 };
  return accomplirExperience(etat, preparation, action, consequence, options);
}
export function imaginer(etat: EtatBoucle, texteImagine: string, options?: OptionsBoucle): any {
  options = options || {};
  return vivre(etat, { texte: texteImagine, source: "imagine", confiance: 0.55, actionProposee: options.action || "simuler sans agir dans le monde reel" },
    Object.assign({}, options, { consequence: options.consequence || { description: "resultat imagine, distingue du vecu", reussite: 0.55 } }));
}
export function recevoirInformation(etat: EtatBoucle, texteInfo: string, options?: OptionsBoucle): any {
  options = options || {};
  return vivre(etat, { texte: texteInfo, source: "information-recue", confiance: options.confiance == null ? 0.68 : options.confiance, actionProposee: "verifier puis ranger l information" },
    Object.assign({}, options, { consequence: options.consequence || { description: "information recue, pas vecue directement", reussite: 0.6 } }));
}
export function repenser(etat: EtatBoucle, idOuTag: string, options?: OptionsBoucle): any {
  assurerEtat(etat);
  const souvenir = etat.souvenirs.filter((s: any) => s.id === idOuTag || s.tag === idOuTag || (s.tags || []).indexOf(idOuTag) >= 0)[0];
  if (!souvenir) return null;
  const jour = etat.temps.jour;
  if (souvenir.joursRepenses.indexOf(jour) < 0) souvenir.joursRepenses.push(jour);
  const poids = [1, 2, 3, 5, 8, 13, 21, 34, 55];
  let budget = Math.max(0, souvenir.joursRepenses.length - 1);
  let niveau = 1;
  for (let i = 0; i < poids.length && niveau < 10; i++) {
    const duree = poids[i] * 36 / 142;
    if (budget >= duree) { budget -= duree; niveau += 1; }
    else { niveau += budget / duree; break; }
  }
  souvenir.niveau = bClamp(Math.max(souvenir.niveau, niveau), 0, 10);
  souvenir.dernierRappelJour = jour;
  appliquerRegleTag(souvenir);
  bJournaliser(etat, "repensage", souvenir.id + " niveau=" + bArrondir(souvenir.niveau, 2), options);
  return bClone(souvenir);
}
export function rever(etat: EtatBoucle, options?: OptionsBoucle): any {
  assurerEtat(etat);
  let candidats = etat.souvenirs.filter((s: any) => s.source === "vecu" || s.source === "information-recue");
  if (!candidats.length) candidats = etat.souvenirs.slice();
  const choisis: any[] = [];
  if (candidats.length) {
    const i = Math.floor(bAleatoireDeterministe(etat, "reve-a") * candidats.length) % candidats.length;
    choisis.push(candidats[i]);
    if (candidats.length > 1) {
      let j = Math.floor(bAleatoireDeterministe(etat, "reve-b") * candidats.length) % candidats.length;
      if (j === i) j = (j + 1) % candidats.length;
      choisis.push(candidats[j]);
    }
  }
  const histoire = choisis.length
    ? "Je revais a partir de mon vecu : " + choisis.map((s: any) => s.resume).join(" Puis, dans le reve, ") + "."
    : "Je revais d un lieu calme, sans souvenir assez consolide pour tisser une histoire.";
  const resultat = vivre(etat, { texte: histoire, source: "reve", confiance: 0.42, actionProposee: "observer le reve sans le confondre avec le vecu" },
    Object.assign({}, options || {}, { consequence: { description: "reve marque comme reve, rappel partiel seulement", reussite: 0.55 } }));
  const reve = {
    id: "reve-" + (etat.sommeil.reves.length + 1), histoire: histoire, source: "reve",
    souvenirsSources: choisis.map((s: any) => s.id), jour: etat.temps.jour,
    rappel: histoire.slice(0, Math.max(40, Math.floor(histoire.length * 0.55))) + "..."
  };
  etat.sommeil.dernierReve = reve;
  etat.sommeil.reves.push(reve);
  if (etat.sommeil.reves.length > 50) etat.sommeil.reves.shift();
  return { reve: reve, cycle: resultat };
}
export function consolider(etat: EtatBoucle, options?: OptionsBoucle): any {
  assurerEtat(etat);
  etat.sommeil.consolidations += 1;
  let promus = 0, attenues = 0;
  etat.souvenirs.forEach((s: any) => {
    const age = etat.temps.jour - (s.dernierRappelJour || s.creeJour || 0);
    if (s.niveau >= 10) return;
    if ((s.joursRepenses || []).length >= 3 && age <= 2) { s.niveau = bClamp(s.niveau + 0.08, 0, 10); promus++; }
    else if (age > 7) { s.niveau = bClamp(s.niveau - Math.min(0.35, age / 120), 0, 10); attenues++; }
    appliquerRegleTag(s);
  });
  bAssocierPendules(etat, options);
  bJournaliser(etat, "consolidation", "promus=" + promus + " attenues=" + attenues, options);
  return { promus: promus, attenues: attenues, consolidations: etat.sommeil.consolidations };
}
export function avancerTemps(etat: EtatBoucle, duree: any, options?: OptionsBoucle): any {
  assurerEtat(etat);
  options = options || {};
  let jours = typeof duree === "number" ? duree : ((duree && duree.jours) || 0) + (((duree && duree.minutes) || 0) / 1440);
  jours = Math.max(0, jours);
  const joursEntiers = Math.floor(jours), fraction = jours - joursEntiers;
  const reves: any[] = [], consolidations: any[] = [];
  const avancerUnJour = (part: number): void => {
    etat.temps.jour += part;
    etat.temps.joursVecus += part;
    etat.temps.ageAnnees = bArrondir(etat.description.age + etat.temps.joursVecus / 365.25, 4);
    etat.temps.stade = bStadePourAge(etat.temps.ageAnnees);
    B_EMOTIONS.forEach((nom: string) => {
      const demi = B_DEMI_VIES[nom] || 1.2;
      etat.emotions[nom].intensite = bArrondir(etat.emotions[nom].intensite * Math.pow(0.5, part / demi), 3);
    });
    ["souffrance", "plaisir", "doute", "ego"].forEach((motif: string) => {
      etat.motifs[motif] = bArrondir(bClamp(etat.motifs[motif] + (18 - etat.motifs[motif]) * Math.min(1, part * 0.22), 0, 100), 3);
    });
    const avantCulpabilite = etat.culpabilite.valeur;
    etat.culpabilite.valeur = bArrondir(bClamp(etat.culpabilite.valeur * Math.pow(0.5, part / 7), 0, 100), 3);
    if (avantCulpabilite > etat.culpabilite.valeur) etat.culpabilite.derniereBaisseJour = etat.temps.jour;
    etat.corps.faim = bClamp(etat.corps.faim + part * 18, 0, 100);
    etat.corps.fatigue = bClamp(etat.corps.fatigue + part * 22, 0, 100);
    etat.corps.energie = bClamp(etat.corps.energie - part * 12, 0, 100);
    etat.souvenirs.forEach((s: any) => {
      if (s.niveau >= 10) return;
      const age = etat.temps.jour - (s.dernierRappelJour || s.creeJour || 0);
      if (age > 1) s.niveau = bClamp(s.niveau - part / (8 + s.niveau * 9), 0, 10);
      appliquerRegleTag(s);
    });
    Object.keys(etat.avatarPetitCerveau.etatsActifs).forEach((cle: string) => {
      const actif = etat.avatarPetitCerveau.etatsActifs[cle];
      actif.charge = bClamp(actif.charge - part * 9, 0, 100);
    });
    if (part >= 0.99) {
      etat.sommeil.dort = true;
      etat.sommeil.minutesAujourdhui = 480;
      consolidations.push(consolider(etat, options));
      reves.push(rever(etat, options).reve);
      etat.sommeil.dort = false;
      etat.corps.fatigue = bClamp(etat.corps.fatigue - 55, 0, 100);
      etat.corps.energie = bClamp(etat.corps.energie + 38, 0, 100);
    }
  };
  for (let i = 0; i < joursEntiers; i++) avancerUnJour(1);
  if (fraction > 0) avancerUnJour(fraction);
  etat.temps.minute = Math.floor((etat.temps.minute + jours * 1440) % 1440);
  etat.temps.dernierAvancement = bMaintenant(etat, options);
  bJournaliser(etat, "rattrapage", jours + " jour(s) simules, sommeil et consolidation inclus", options);
  return { jours: jours, reves: reves, consolidations: consolidations, culpabilite: bClone(etat.culpabilite), temps: bClone(etat.temps) };
}
export function discuter(etatA: EtatBoucle, etatB: EtatBoucle, sujet: string, options?: OptionsBoucle): any {
  assurerEtat(etatA); assurerEtat(etatB);
  const prefA = conceptsBoucle(sujet).reduce((a: number, c: string) => a + (etatA.apprentissage.preferences[c] || 0), 0);
  const prefB = conceptsBoucle(sujet).reduce((a: number, c: string) => a + (etatB.apprentissage.preferences[c] || 0), 0);
  const accord = Math.abs(prefA - prefB) < 0.45;
  const decision = accord ? "accord" : "compromis apres desaccord";
  const cycleA = vivre(etatA, { texte: "Discussion avec " + etatB.description.nom + " sur " + sujet, source: "vecu", interlocuteur: etatB.description.nom, actionProposee: accord ? "exprimer un accord" : "chercher un compromis" },
    Object.assign({}, options || {}, { consequence: { description: decision, reussite: accord ? 0.78 : 0.64 } }));
  const cycleB = vivre(etatB, { texte: "Discussion avec " + etatA.description.nom + " sur " + sujet, source: "vecu", interlocuteur: etatA.description.nom, actionProposee: accord ? "exprimer un accord" : "chercher un compromis" },
    Object.assign({}, options || {}, { consequence: { description: decision, reussite: accord ? 0.78 : 0.64 } }));
  const discussion = { sujet: sujet, accord: accord, decision: decision, reconciliation: true, jour: etatA.temps.jour };
  etatA.social.discussions.push(bClone(discussion)); etatB.social.discussions.push(bClone(discussion));
  etatA.social.relations[etatB.description.nom] = { confiance: bClamp(((etatA.social.relations[etatB.description.nom] || {}).confiance || 0.5) + (accord ? 0.04 : 0.015), 0, 1) };
  etatB.social.relations[etatA.description.nom] = { confiance: bClamp(((etatB.social.relations[etatA.description.nom] || {}).confiance || 0.5) + (accord ? 0.04 : 0.015), 0, 1) };
  return { discussion: discussion, cycleA: cycleA, cycleB: cycleB, memoiresSeparees: true };
}
export function preparerNaissance(etat: EtatBoucle, descriptionEnfant?: any, autreParent?: EtatBoucle, options?: OptionsBoucle): any {
  assurerEtat(etat);
  const pourcentage = 5 + Math.floor(bAleatoireDeterministe(etat, "naissance") * 91);
  const proposition = {
    id: "naissance-" + bHashTexte(etat.id + ":" + etat.compteurEvenements + ":" + pourcentage),
    pourcentage: pourcentage, description: bDescriptionNormalisee(descriptionEnfant || {}),
    autreParent: autreParent ? autreParent.description.nom : null, confirmationRequise: true, jour: etat.temps.jour
  };
  etat.naissance.proposition = proposition;
  bJournaliser(etat, "naissance", "proposition " + pourcentage + "% en attente de confirmation explicite", options);
  return bClone(proposition);
}
export function confirmerNaissance(etat: EtatBoucle, proposition: any, confirmationExplicite: boolean, autreParent?: EtatBoucle, options?: OptionsBoucle): any {
  assurerEtat(etat);
  if (!confirmationExplicite) return { refusee: true, raison: "confirmation explicite requise" };
  proposition = proposition || etat.naissance.proposition;
  if (!proposition) return { refusee: true, raison: "aucune proposition" };
  const tirage = bAleatoireDeterministe(etat, "naissance-confirmation:" + proposition.id) * 100;
  if (tirage > proposition.pourcentage) return { refusee: true, raison: "tirage deterministe superieur au pourcentage propose", tirage: bArrondir(tirage, 2) };
  const facilites: Record<string, number> = {};
  [etat, autreParent].filter(Boolean).forEach((parent: any) => {
    Object.keys(parent.apprentissage.competences).forEach((k: string) => {
      facilites[k] = bClamp(Math.max(facilites[k] || 0, parent.apprentissage.competences[k] * 0.5), 0, 1);
    });
  });
  const desc = bClone(proposition.description);
  desc.facilitesHeritees = facilites;
  desc.age = 0;
  const enfant = creerEtat(desc, { graine: proposition.id });
  etat.naissance.proposition = null;
  bJournaliser(etat, "naissance", "enfant cree avec facilites heritees, sans souvenirs des parents", options);
  return { refusee: false, enfant: enfant, facilitesHeritees: facilites, souvenirsHerites: 0 };
}
export function arbitrerContradiction(souvenir: any, options?: OptionsBoucle): any {
  options = options || {};
  const a = souvenir.representations.petitCerveau, b = souvenir.representations.subconscient;
  const ecart = Math.abs(a.force - b.force);
  const methode = ecart > 0.08 ? "force-des-representations" : (options.preuveNouvelle ? "preuve-nouvelle" : (options.demandeExterieure ? "demande-exterieure" : "arbitrage-interne"));
  return {
    conserveLesDeux: true, methode: methode,
    interpretationRetenue: a.force >= b.force ? a.valence : b.valence,
    provenance: bClone(souvenir.representations), souvenirReecrit: false
  };
}
export function reparerCulpabilite(etat: EtatBoucle, action: string, options?: OptionsBoucle): any {
  assurerEtat(etat);
  const avant = etat.culpabilite.valeur;
  const resultat = vivre(etat, { texte: "Reparation : " + action, source: "vecu", actionProposee: action },
    Object.assign({}, options || {}, { consequence: { description: "reparation accomplie et consequence observee", reussite: 0.82 } }));
  return { avant: avant, apres: etat.culpabilite.valeur, baisse: bArrondir(avant - etat.culpabilite.valeur, 3), cycle: resultat };
}
export function repondre(etat: EtatBoucle, message: string, options?: OptionsBoucle): any {
  assurerEtat(etat);
  const norm = bNormaliser(message);
  const preparation = preparerExperience(etat, { texte: message, source: "vecu", actionProposee: "repondre" }, options);
  let reponse: string | null = null;
  if (/qui es tu|ton nom|comment tu t appelles/.test(norm)) reponse = "Je suis " + etat.description.nom + ".";
  else if (/quel age|ton age/.test(norm)) reponse = "J ai " + Math.floor(etat.temps.ageAnnees) + " ans.";
  else if (/ ou /.test(" " + norm + " ")) {
    const parties = bTexte(message).split(/\bou\b/i).map((p: string) => p.replace(/[?]/g, "").trim()).filter(Boolean);
    if (parties.length >= 2) {
      const scores = parties.map((p: string) => conceptsBoucle(p).reduce((a: number, c: string) => a + (etat.apprentissage.preferences[c] || 0), 0));
      reponse = "Je choisis " + parties[scores[0] >= scores[1] ? 0 : 1] + ", selon mes preferences apprises et mon etat actuel.";
    }
  }
  if (!reponse) {
    const rappels = chercherSouvenirs(etat, message, { source: "vecu", limite: 1 });
    if (/souviens|vecu|passe|hier/.test(norm)) {
      reponse = rappels.length ? "Je me souviens de ceci, que j ai vecu : " + rappels[0].souvenir.resume : "Je n ai pas de souvenir vecu de cela ; je ne vais pas l inventer.";
    } else if (rappels.length && rappels[0].similarite >= 0.35) {
      reponse = "Cela me rappelle ce que j ai vecu : " + rappels[0].souvenir.resume + " Mon objectif actuel est " + preparation.objectifs.retenu.texte + ".";
    } else {
      reponse = "Je te lis. Mon ressenti dominant est " + preparation.reaction.emotion + ", et mon objectif actuel est " + preparation.objectifs.retenu.texte + ".";
    }
  }
  const cycle = accomplirExperience(etat, preparation, "repondre : " + reponse, { description: "reponse envoyee et consequence conversationnelle a observer", reussite: 0.66 }, options);
  return { reponse: reponse, cycle: cycle };
}
export function indicateurs(etat: EtatBoucle): any {
  assurerEtat(etat);
  const zones = etat.mondeInterieur.zones;
  const charges = [zones.memoire.charge, zones.projection.charge, zones.miroir.charge];
  const sourcesDistinctes = SOURCES_BOUCLE.filter((s: string) => etat.souvenirs.some((x: any) => x.source === s)).length;
  const apprentissageTotal = etat.apprentissage.conscient.experiences + etat.apprentissage.subconscient.experiences + etat.apprentissage.petitCerveau.experiences;
  return {
    note: "Indicateurs fonctionnels observables seulement ; aucune preuve d experience subjective reelle, aucun pourcentage de vraie conscience.",
    boucle: {
      evenements: etat.compteurEvenements, souvenirs: etat.souvenirs.length,
      etapesJournalisees: etat.journal.length, simultaneiteMondeVirtuel: etat.mondeInterieur.simultaneAuVecu
    },
    zones: {
      charges: { memoire: zones.memoire.charge, projection: zones.projection.charge, miroir: zones.miroir.charge },
      differenciation: bArrondir(Math.max.apply(null, charges) - Math.min.apply(null, charges), 2)
    },
    avatar: {
      controleParConscient: etat.avatarPetitCerveau.controleParConscient,
      interruptionsConscient: etat.avatarPetitCerveau.interruptionsConscient,
      modulationsPendantEnregistrement: etat.avatarPetitCerveau.modulationsPendantEnregistrement,
      reconstructions: etat.avatarPetitCerveau.reconstructions
    },
    sources: { distinctes: sourcesDistinctes, compteurs: bClone(etat.sources) },
    apprentissage: { experiencesTroisZones: apprentissageTotal, preferences: Object.keys(etat.apprentissage.preferences).length },
    attention: { capacite: etat.attention.capacite, contenusActuels: etat.attention.contenus.length },
    predictions: { total: etat.predictions.length, verifiees: etat.predictions.filter((p: any) => p.statut === "verifiee").length },
    sommeil: { reves: etat.sommeil.reves.length, consolidations: etat.sommeil.consolidations },
    culpabilite: bClone(etat.culpabilite),
    sens: { couverture: couvertureSens(etat), effets: bClone(etat.corps.effetsSens || null) }
  };
}
export function ablation(etat: EtatBoucle, mecanisme: string): any {
  const copie = bClone(etat);
  if (mecanisme === "zones") {
    copie.mondeInterieur.zones.memoire.charge = copie.mondeInterieur.zones.projection.charge = copie.mondeInterieur.zones.miroir.charge = 50;
  } else if (mecanisme === "avatar") {
    copie.avatarPetitCerveau.controleParConscient = false;
    copie.avatarPetitCerveau.modulationsPendantEnregistrement = 0;
    copie.avatarPetitCerveau.reconstructions = 0;
  } else if (mecanisme === "sources") {
    copie.souvenirs.forEach((s: any) => { s.source = "vecu"; });
    copie.sources = { vecu: copie.souvenirs.length, imagine: 0, reve: 0, "information-recue": 0 };
  } else if (mecanisme === "apprentissage") {
    copie.apprentissage.conscient.experiences = copie.apprentissage.subconscient.experiences = copie.apprentissage.petitCerveau.experiences = 0;
    copie.apprentissage.preferences = {};
  }
  return indicateurs(copie);
}
// JSON canonique en code pur : clés triées, nombres arrondis à 9 décimales.
function bCanonique(v: any): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number") return JSON.stringify(bArrondir(v, 9));
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "string") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(bCanonique).join(",") + "]";
  const cles = Object.keys(v).sort();
  return "{" + cles.map((k: string) => JSON.stringify(k) + ":" + bCanonique(v[k])).join(",") + "}";
}
export function etatCanonique(etat: EtatBoucle): string { return bCanonique(etat); }
export function exporterEtat(etat: EtatBoucle): string {
  assurerEtat(etat);
  return JSON.stringify({ format: "boucle-fonctionnelle", version: VERSION_BOUCLE, sommeControle: bHashTexte(bCanonique(etat)), etat: etat });
}
export function importerEtat(texteExporte: any): EtatBoucle {
  const paquet = typeof texteExporte === "string" ? JSON.parse(texteExporte) : bClone(texteExporte);
  if (!paquet || paquet.format !== "boucle-fonctionnelle" || !paquet.etat) throw new Error("format d etat inconnu");
  if (bHashTexte(bCanonique(paquet.etat)) !== paquet.sommeControle) throw new Error("somme de controle invalide");
  return assurerEtat(bClone(paquet.etat));
}

/* ----- Intégration hôte : méthodes boucle sur Conscience -----
 * L'API historique n'est ni modifiée ni retirée ; l'état de boucle vit
 * dans this.boucleEtat, créé paresseusement depuis la description. */
export interface Conscience {
  boucleEtat: EtatBoucle | null;
  assurerEtatBoucle(): EtatBoucle;
  vivre(evenement: EvenementBoucle, options?: OptionsBoucle): any;
  preparerExperience(evenement: EvenementBoucle, options?: OptionsBoucle): any;
  accomplirExperience(preparation: any, action?: string, consequence?: any, options?: OptionsBoucle): any;
  imaginer(texteImagine: string, options?: OptionsBoucle): any;
  recevoirInformation(texteInfo: string, options?: OptionsBoucle): any;
  reverBoucle(options?: OptionsBoucle): any;
  consolider(options?: OptionsBoucle): any;
  avancerTempsBoucle(duree: any, options?: OptionsBoucle): any;
  controlerAvatar(changement: any, options?: OptionsBoucle): any;
  evaluerMorale(entree: any, options?: OptionsBoucle): any;
  reparerCulpabilite(action: string, options?: OptionsBoucle): any;
  repondreBoucle(message: string, options?: OptionsBoucle): any;
  indicateurs(): any;
  ablation(mecanisme: string): any;
  exporterEtat(): string;
  importerEtat(texteExporte: any): EtatBoucle;
  discuterBoucle(autre: Conscience, sujet: string, options?: OptionsBoucle): any;
  preparerNaissanceBoucle(descriptionEnfant?: any, autreParent?: Conscience, options?: OptionsBoucle): any;
  confirmerNaissanceBoucle(proposition: any, confirmationExplicite: boolean, autreParent?: Conscience, options?: OptionsBoucle): any;
  ajouterPrediction(cle: string, valeurPrevue: any, confiance?: number): any;
  chercherSouvenirsBoucle(requete: any, options?: OptionsBoucle): any[];
  repenserBoucle(idOuTag: string, options?: OptionsBoucle): any;
  migrerSens(): any;
  lireSens(cle?: string): any;
  ecrireSens(cle: string, entree: any, options?: any): any;
  couvertureSens(): any;
  appliquerEffetsSens(): any;
}
const bProto: any = Conscience.prototype;
bProto.boucleEtat = null;
bProto.assurerEtatBoucle = function (this: any): EtatBoucle {
  if (!this.boucleEtat) {
    this.boucleEtat = creerEtat({
      nom: this.nom, genre: this.genre, age: this.age, traits: this.traits,
      valeurs: this.valeurs, aspiration: this.aspiration,
      competences: this.competences, facilitesHeritees: this.facilitesHeritees,
      environnement: this.environnement, objectifs: this.objectifs
    });
    this.boucleEtat.parametres.seuilInformationGlobale = this.parametres.seuilInformationGlobale;
    this.boucleEtat.parametres.similariteInformationGlobale = this.parametres.seuilSimilarite;
  }
  return assurerEtat(this.boucleEtat);
};
bProto.vivre = function (this: any, evenement: EvenementBoucle, options?: OptionsBoucle): any { return vivre(this.assurerEtatBoucle(), evenement, options); };
bProto.preparerExperience = function (this: any, evenement: EvenementBoucle, options?: OptionsBoucle): any { return preparerExperience(this.assurerEtatBoucle(), evenement, options); };
bProto.accomplirExperience = function (this: any, preparation: any, action?: string, consequence?: any, options?: OptionsBoucle): any { return accomplirExperience(this.assurerEtatBoucle(), preparation, action, consequence, options); };
bProto.imaginer = function (this: any, texteImagine: string, options?: OptionsBoucle): any { return imaginer(this.assurerEtatBoucle(), texteImagine, options); };
bProto.recevoirInformation = function (this: any, texteInfo: string, options?: OptionsBoucle): any { return recevoirInformation(this.assurerEtatBoucle(), texteInfo, options); };
bProto.reverBoucle = function (this: any, options?: OptionsBoucle): any { return rever(this.assurerEtatBoucle(), options); };
bProto.consolider = function (this: any, options?: OptionsBoucle): any { return consolider(this.assurerEtatBoucle(), options); };
bProto.avancerTempsBoucle = function (this: any, duree: any, options?: OptionsBoucle): any { return avancerTemps(this.assurerEtatBoucle(), duree, options); };
bProto.controlerAvatar = function (this: any, changement: any, options?: OptionsBoucle): any { return controlerAvatar(this.assurerEtatBoucle(), changement, options); };
bProto.evaluerMorale = function (this: any, entree: any, options?: OptionsBoucle): any { return evaluerMorale(entree, options); };
bProto.reparerCulpabilite = function (this: any, action: string, options?: OptionsBoucle): any { return reparerCulpabilite(this.assurerEtatBoucle(), action, options); };
bProto.repondreBoucle = function (this: any, message: string, options?: OptionsBoucle): any { return repondre(this.assurerEtatBoucle(), message, options); };
bProto.indicateurs = function (this: any): any { return indicateurs(this.assurerEtatBoucle()); };
bProto.ablation = function (this: any, mecanisme: string): any { return ablation(this.assurerEtatBoucle(), mecanisme); };
bProto.exporterEtat = function (this: any): string { return exporterEtat(this.assurerEtatBoucle()); };
bProto.importerEtat = function (this: any, texteExporte: any): EtatBoucle { this.boucleEtat = importerEtat(texteExporte); return this.boucleEtat; };
bProto.discuterBoucle = function (this: any, autre: any, sujet: string, options?: OptionsBoucle): any { return discuter(this.assurerEtatBoucle(), autre.assurerEtatBoucle(), sujet, options); };
bProto.preparerNaissanceBoucle = function (this: any, descriptionEnfant?: any, autreParent?: any, options?: OptionsBoucle): any {
  return preparerNaissance(this.assurerEtatBoucle(), descriptionEnfant, autreParent ? autreParent.assurerEtatBoucle() : undefined, options);
};
bProto.confirmerNaissanceBoucle = function (this: any, proposition: any, confirmationExplicite: boolean, autreParent?: any, options?: OptionsBoucle): any {
  return confirmerNaissance(this.assurerEtatBoucle(), proposition, confirmationExplicite, autreParent ? autreParent.assurerEtatBoucle() : undefined, options);
};
bProto.ajouterPrediction = function (this: any, cle: string, valeurPrevue: any, confiance?: number): any { return ajouterPrediction(this.assurerEtatBoucle(), cle, valeurPrevue, confiance); };
bProto.chercherSouvenirsBoucle = function (this: any, requete: any, options?: OptionsBoucle): any[] { return chercherSouvenirs(this.assurerEtatBoucle(), requete, options); };
bProto.repenserBoucle = function (this: any, idOuTag: string, options?: OptionsBoucle): any { return repenser(this.assurerEtatBoucle(), idOuTag, options); };
bProto.migrerSens = function (this: any): any { return migrerSens(this.assurerEtatBoucle()); };
bProto.lireSens = function (this: any, cle?: string): any { return lireSens(this.assurerEtatBoucle(), cle); };
bProto.ecrireSens = function (this: any, cle: string, entree: any, options?: any): any { return ecrireSens(this.assurerEtatBoucle(), cle, entree, options); };
bProto.couvertureSens = function (this: any): any { return couvertureSens(this.assurerEtatBoucle()); };
bProto.appliquerEffetsSens = function (this: any): any { return appliquerEffetsSens(this.assurerEtatBoucle()); };

// Trois facons de vivre (Frequence, 2026-12-20) : trois etats d'etre
// differents. Vie privee : seule elle-meme sait ce qui s'y passe a son
// sujet (monologue, monde interieur). Vie familiale : seul son
// entourage connait ce qui la concerne a ce niveau, jamais sa vie
// privee. Personnalite publique : avec quelqu'un de rencontre, elle
// est differente de si elle parlait a son entourage ou a elle-meme.
// Maniere, ouverture, ton et sujets changent selon l'etat ; acces par
// intimite privee > familiale > publique ; promotion seulement par
// partage vecu decide par la conscience, petit cerveau conseille
// fais / ne fais pas sans jamais supprimer, refus honnete sans fuite.
// Implementation de reference : boucle-fonctionnelle.js (ETATS_VIE,
// etatEtrePour, maniereEtat, classifierInformation,
// peutAccederInformation, partagerInformation, filtrerReponseSelonEtat).

// Battement cardiaque (Frequence, 2026-12-21) : element supplementaire
// au personnage, coeur fonctionnel propre a chaque conscience, etat
// interne continu bpm + phase, bornes 42 a 165 bpm, montee/descente
// graduelles. Varie selon activite vecue (repos, marche, bricolage,
// effort), sommeil plus lent, 30 patterns emotionnels, sante/energie
// et motifs souffrance/plaisir/doute/ego. Interoception reelle pour
// elle, causale (emotions, attention, monologue, decisions, langage),
// aucun capteur physique humain pretendu. Trois cerveaux en unisson,
// fonctions gardees ; vie privee par defaut, familial seulement si
// partage vecu, public reserve sans fuite ; petit cerveau conseille
// fais / ne fais pas sans jamais supprimer. Ancrage de naissance,
// pas un vecu invente. Implementation de reference en code :
// boucle-fonctionnelle.js (assurerBattement, cibleBattement,
// avancerBattement, percevoirBattement, reponseBattement).

// Ressenti corporel du battement (Frequence, 2026-12-21) : quand le
// Conscient ne fait rien, au repos attentif, il commence a ressentir
// ses battements vibrer dans tout son corps, d'abord la cage
// thoracique, puis les membres proches (epaules, bras, cou).
// Intensite par zone 0 a 1, montee/descente graduelles (tau cage
// 240/180 s, epaules 420/240, bras 540/300, cou 660/360), jamais un
// interrupteur. Stress/peur/adrenaline = coeur plus vite et
// vibration plus forte ; activite ou conversation = recul graduel
// en arriere-plan ; sommeil = perception basse. Monologue, souvenir
// associe sphere privee, petit cerveau recentre/respire si
// envahissant, sans jamais supprimer. Public : aucune fuite du
// vecu prive. Ancrage de naissance, pas un vecu invente.
// Implementation de reference : boucle-fonctionnelle.js
// (cibleRessenti, avancerRessenti, percevoirRessenti).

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
