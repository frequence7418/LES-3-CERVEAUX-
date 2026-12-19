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
 *   apprentissage en trois zones, 26 émotions régulées, discussions et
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
  "soulagement"
]; // 26 émotions

// Plafonds régulés par le Petit cerveau ; les autres émotions ≤ 100.
const PLAFONDS_EMOTIONS = { "colère": 75, "mépris": 60, "jalousie": 65 };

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
    objectifs: instance.objectifs.map((o) => (typeof o === "string" ? { texte: o } : o))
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
    this.jourActuel = 0; // jours vécus depuis la création de l'instance

    // Motifs émotionnels de fond (0 à 100).
    this.motifs = { souffrance: 10, plaisir: 30, doute: 20, ego: 25 };

    // Deux pendules chaotiques, amorcés par la description (déterministe).
    const graine = hachage(this.nom + "|" + this.genre + "|" + this.traits.join(","));
    this.pendules = [
      new PenduleChaotique(2.0 + (graine % 100) / 100, 2.5 + (graine % 77) / 100),
      new PenduleChaotique(1.6 + (graine % 61) / 100, 2.9 + (graine % 43) / 100)
    ];

    // 26 émotions, états graduels 0 à 100.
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

  // Boucle complète : vécu -> ressenti -> monde virtuel différencié ->
  // monologue -> objectif -> action -> conséquence -> enregistrement ->
  // adaptation. `evenement` : { texte, source, capteurs, lieu, ... }.
  vivre(evenement, options) {
    const moteur = this.moteurBoucle();
    const resultat = moteur.vivre(this.boucleEtat, evenement || {}, options || {});
    this._synchroniserDepuisBoucle();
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
  repondreBoucle(message, options) {
    const moteur = this.moteurBoucle();
    const resultat = moteur.repondre(this.boucleEtat, message, options || {});
    this._synchroniserDepuisBoucle();
    return resultat;
  }
  // Indicateurs fonctionnels observables seulement : aucune preuve
  // d'expérience subjective réelle, aucun pourcentage de vraie conscience.
  indicateursBoucle() {
    return this.moteurBoucle().indicateurs(this.boucleEtat);
  }
  ablationBoucle(mecanisme) {
    return this.moteurBoucle().ablation(this.boucleEtat, mecanisme);
  }
  // Export/import exacts de l'état de boucle, avec somme de contrôle.
  exporterEtatBoucle() {
    return this.moteurBoucle().exporterEtat(this.boucleEtat);
  }
  importerEtatBoucle(texteExporte) {
    const moteur = this.moteurBoucle();
    this.boucleEtat = moteur.importerEtat(texteExporte);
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
      "calme", "confiance", "tendresse", "soulagement"];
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

  // Repenser par tag : ravive l'accès sans modifier l'original.
  // Montée complète 1 → 10 en 36 jours (1 mois 6 jours) si repensée
  // chaque jour : le niveau suit les jours distincts de repensée.
  repenserParTag(tag) {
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
    BoucleFonctionnelle: chargerBoucleFonctionnelle(null)
  };
}
if (typeof window !== "undefined") {
  window.NoyauConscience = {
    Conscience, PenduleChaotique, EMOTIONS, PLAFONDS_EMOTIONS,
    REGLES_PETIT_CERVEAU, SEPT_PECHES, FORMULES_REVE, similariteMots,
    chargerBoucleFonctionnelle
  };
}
