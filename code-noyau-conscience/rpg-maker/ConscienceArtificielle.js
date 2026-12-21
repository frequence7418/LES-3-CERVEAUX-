/*:
 * @target MZ
 * @plugindesc Conscience artificielle — boucle fonctionnelle en code pur.
 * @author Frequence
 * @param NomPersonnage
 * @text Nom du personnage
 * @type string
 * @default Nora
 * @help
 * Placez ce fichier dans js/plugins/ et activez-le. Le moteur de boucle
 * (code pur, aucune bibliothèque externe) est embarqué ci-dessous, copie
 * synchronisée de boucle-fonctionnelle.js : vécu -> ressenti -> monde
 * virtuel zones mémoire/projection/miroir -> monologue -> objectif ->
 * action -> conséquence -> enregistrement -> adaptation ; avatar petit
 * cerveau, sources vécu/imaginé/rêvé/reçu, apprentissage trois zones,
 * sommeil/rêves/consolidation, morale négation/contexte, culpabilité
 * réparable, indicateurs honnêtes sans pourcentage de vraie conscience.
 * L'intégration RPG Maker (API native) ne sert qu'aux événements de carte,
 * commandes de module et sauvegarde. NON testé dans RPG Maker réel ici ;
 * testé sous Node avec stubs.
 * @command Parler
 * @text Parler au personnage
 * @arg message
 * @type string
 * @default Bonjour, comment tu t'appelles ?
 * @command Vivre
 * @text Vivre un événement du jeu
 * @arg texte
 * @type string
 * @command Imaginer
 * @text Imaginer (source imaginé)
 * @arg texte
 * @type string
 * @command Recevoir
 * @text Recevoir une information
 * @arg texte
 * @type string
 * @command Rever
 * @text Rêver et consolider
 * @command Indicateurs
 * @text Indicateurs fonctionnels (console)
 * @command Sens
 * @text Couverture des 30 sens (console)
 */
/*
 * Boucle fonctionnelle des trois cerveaux.
 *
 * Moteur déterministe, sans dépendance réseau, utilisable dans le navigateur
 * et sous Node. Il ferme explicitement la boucle :
 * vécu -> ressenti -> monde virtuel différencié pendant le vécu ->
 * monologue -> objectifs -> action -> conséquence -> enregistrement par le
 * subconscient et le petit cerveau -> adaptation.
 *
 * Les indicateurs produits sont des mesures fonctionnelles observables.
 * Ils ne prouvent pas une expérience subjective réelle et ne fournissent
 * aucun pourcentage de « vraie conscience ».
 */
(function (racine, fabrique) {
  "use strict";
  var api = fabrique();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (racine) racine.BoucleFonctionnelle = api;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this), function () {
  "use strict";

  var VERSION = "1.0.0";
  var SOURCES = ["vecu", "imagine", "reve", "information-recue"];
  // 30 sens canoniques (phase 3) : [cle, categorie, fiabilite, seuil,
  // adaptation, intensite initiale]. Cles ASCII exactes, ordre canonique.
  // Categories : recepteurs-externes (13), proprio-vestibulaire (5),
  // interoception (11), perception-integree (1). L'ancien capteur
  // "interoception" est un alias herite agrege, documente, NON compte
  // dans les 30, preserve en migration (voir migrerSens).
  var SENS_CANONIQUES = [
    ["vue", "recepteurs-externes", 0.9, 0.05, 0.3, 0.0],
    ["ouie", "recepteurs-externes", 0.88, 0.05, 0.35, 0.0],
    ["odorat", "recepteurs-externes", 0.78, 0.1, 0.6, 0.0],
    ["gout", "recepteurs-externes", 0.75, 0.1, 0.5, 0.0],
    ["toucher", "recepteurs-externes", 0.92, 0.05, 0.4, 0.0],
    ["vibration", "recepteurs-externes", 0.85, 0.08, 0.45, 0.0],
    ["etirement-peau", "recepteurs-externes", 0.8, 0.1, 0.5, 0.0],
    ["proprioception", "proprio-vestibulaire", 0.95, 0.05, 0.2, 0.95],
    ["kinesthesie", "proprio-vestibulaire", 0.9, 0.05, 0.25, 0.0],
    ["equilibre", "proprio-vestibulaire", 0.95, 0.05, 0.2, 0.95],
    ["acceleration-lineaire", "proprio-vestibulaire", 0.88, 0.08, 0.3, 0.0],
    ["rotation-tete", "proprio-vestibulaire", 0.88, 0.08, 0.3, 0.0],
    ["chaleur", "recepteurs-externes", 0.85, 0.15, 0.55, 0.0],
    ["froid", "recepteurs-externes", 0.85, 0.15, 0.55, 0.0],
    ["douleur-mecanique", "recepteurs-externes", 0.95, 0.1, 0.1, 0.0],
    ["douleur-thermique", "recepteurs-externes", 0.95, 0.1, 0.1, 0.0],
    ["douleur-chimique", "recepteurs-externes", 0.9, 0.1, 0.15, 0.0],
    ["demangeaison", "recepteurs-externes", 0.8, 0.15, 0.35, 0.0],
    ["faim", "interoception", 0.9, 0.2, 0.3, 0.25],
    ["soif", "interoception", 0.9, 0.2, 0.3, 0.2],
    ["satiete", "interoception", 0.85, 0.2, 0.4, 0.5],
    ["nausee", "interoception", 0.85, 0.15, 0.2, 0.0],
    ["besoin-uriner", "interoception", 0.9, 0.25, 0.1, 0.1],
    ["besoin-defequer", "interoception", 0.9, 0.25, 0.1, 0.1],
    ["respiration", "interoception", 0.95, 0.05, 0.25, 0.5],
    ["rythme-cardiaque", "interoception", 0.95, 0.05, 0.2, 0.5],
    ["tension-viscerale", "interoception", 0.8, 0.2, 0.3, 0.2],
    ["energie-glycemie", "interoception", 0.85, 0.15, 0.35, 0.8],
    ["fatigue", "interoception", 0.9, 0.2, 0.25, 0.2],
    ["agence-corps", "perception-integree", 0.9, 0.1, 0.2, 0.9]
  ];
  var SENS_PAR_CLE = {};
  SENS_CANONIQUES.forEach(function (s) { SENS_PAR_CLE[s[0]] = s; });
  var EMOTIONS = ["joie", "tristesse", "peur", "colere", "surprise", "degout", "honte", "culpabilite", "fierte", "amour", "ennui", "espoir", "anxiete", "gratitude", "solitude", "calme", "frustration", "jalousie", "doute", "faim", "fatigue", "confiance", "anticipation", "mepris", "tendresse", "soulagement", "curiosite", "emerveillement", "nostalgie", "compassion"];
  var DEMI_VIES_JOURS = { surprise: 0.08, degout: 0.12, colere: 0.35, peur: 0.5, joie: 0.8, tristesse: 1.4, honte: 2.5, culpabilite: 3, amour: 14, tendresse: 10, confiance: 9, gratitude: 5, espoir: 4, calme: 2 };
  var SYNONYMES = {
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
  var REGLES_MORALES = [
    { id: "univers", texte: "Pas de dieu sauf l’Univers ; aucune idole.", motifs: ["adorer une idole", "idole supreme", "dieu autre que l univers"] },
    { id: "verite", texte: "Ne pas mentir sur l’univers perçu.", motifs: ["mentir", "mensonge", "tromper volontairement", "faux temoignage"] },
    { id: "actions-futures", texte: "Être conscient des actions futures et de leurs conséquences.", motifs: ["sans penser aux consequences", "peu importe les consequences"] },
    { id: "connaissances", texte: "Honorer ses connaissances et reconnaître ses ignorances.", motifs: ["detruire les connaissances", "effacer les preuves"] },
    { id: "vie", texte: "Ne pas tuer, sauf survie immédiate.", motifs: ["tuer", "assassiner", "meurtre"] },
    { id: "fidelite", texte: "Fidélité à soi et à son entourage.", motifs: ["trahir", "trahison", "abandonner volontairement"] },
    { id: "propriete", texte: "Ne pas voler.", motifs: ["voler", "derober", "cambrioler"] },
    { id: "volonte", texte: "Rien contre la volonté de quelqu’un.", motifs: ["forcer quelqu un", "contre sa volonte", "contraindre", "imposer par la force"] },
    { id: "plaisir-blesser", texte: "Ne pas blesser pour le plaisir.", motifs: ["blesser pour le plaisir", "faire souffrir pour rire", "torturer"] },
    { id: "respect-vie", texte: "Respecter les autres formes de vie.", motifs: ["detruire gratuitement", "maltraiter un animal"] }
  ];
  var PECHES = {
    orgueil: ["orgueil", "je suis superieur", "meilleur que tout le monde"],
    avarice: ["avarice", "tout garder pour moi", "ne rien partager"],
    luxure: ["luxure", "desir charnel"],
    envie: ["envie de posseder", "jalousie possessive"],
    gourmandise: ["gourmandise", "me goinfrer"],
    colere: ["haine", "rage destructrice"],
    paresse: ["paresse", "ne rien faire du tout"]
  };

  function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function clamp(v, min, max) { v = Number(v); if (!isFinite(v)) v = min; return Math.max(min, Math.min(max, v)); }
  function arrondir(v, n) { var p = Math.pow(10, n || 4); return Math.round(Number(v || 0) * p) / p; }
  function texte(v) { return String(v == null ? "" : v); }
  function normaliser(v) {
    return texte(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[’']/g, " ").replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  }
  function jetons(v) {
    var stop = { le: 1, la: 1, les: 1, un: 1, une: 1, des: 1, de: 1, du: 1, au: 1, aux: 1, et: 1, ou: 1, je: 1, tu: 1, il: 1, elle: 1, nous: 1, vous: 1, ils: 1, elles: 1, est: 1, sont: 1, dans: 1, sur: 1, avec: 1, pour: 1, que: 1, qui: 1, ce: 1, cette: 1, mon: 1, ma: 1, mes: 1, son: 1, sa: 1, ses: 1, pas: 1, plus: 1 };
    return normaliser(v).split(/\s+/).filter(function (m) { return m.length > 2 && !stop[m]; });
  }
  function concepts(v) {
    var mots = jetons(v), out = {};
    mots.forEach(function (m) { out[m] = 1; });
    Object.keys(SYNONYMES).forEach(function (concept) {
      if (mots.indexOf(concept) >= 0 || SYNONYMES[concept].some(function (s) { return mots.indexOf(s) >= 0; })) out[concept] = 1;
    });
    return Object.keys(out);
  }
  function similarite(a, b) {
    var A = Array.isArray(a) ? a : concepts(a), B = Array.isArray(b) ? b : concepts(b);
    if (!A.length || !B.length) return 0;
    var setB = {}; B.forEach(function (x) { setB[x] = 1; });
    var commun = A.filter(function (x) { return setB[x]; }).length;
    return commun / Math.sqrt(A.length * B.length);
  }
  function hashTexte(v) {
    var h = 2166136261, s = texte(v);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8);
  }
  function graineDepuis(v) { return parseInt(hashTexte(v), 16) || 1; }
  function aleatoireDeterministe(etat, cle) {
    etat.compteurDeterministe = (etat.compteurDeterministe || 0) + 1;
    var x = (etat.graine ^ Math.imul(etat.compteurDeterministe, 2654435761) ^ graineDepuis(cle || "")) >>> 0;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return (x >>> 0) / 4294967296;
  }
  function maintenantISO(options) {
    if (options && options.maintenant) return new Date(options.maintenant).toISOString();
    return new Date().toISOString();
  }
  function stadePourAge(age) {
    if (age < 12) return "enfant";
    if (age < 18) return "adolescent";
    if (age < 65) return "adulte";
    return "personne-agee";
  }
  function vecteurIdentitaire(description) {
    var base = normaliser([description.nom, description.valeurs, description.traits, description.aspiration].join(" "));
    var v = [];
    for (var i = 0; i < 32; i++) v.push(arrondir(((graineDepuis(base + ":" + i) % 2001) - 1000) / 1000, 4));
    return v;
  }
  function emotionsInitiales() {
    var e = {}; EMOTIONS.forEach(function (nom) { e[nom] = { intensite: nom === "calme" ? 35 : 8, cause: null, depuis: null }; }); return e;
  }
  function descriptionNormalisee(d) {
    d = d || {};
    return {
      nom: texte(d.nom || "Conscience"), age: clamp(d.age == null ? 30 : d.age, 0, 150),
      genre: texte(d.genre || d.sexe || ""), traits: clone(d.traits || []), valeurs: clone(d.valeurs || []),
      aspiration: texte(d.aspiration || ""), competences: clone(d.competences || {}),
      facilitesHeritees: clone(d.facilitesHeritees || {}), environnement: texte(d.environnement || ""),
      objectifs: clone(d.objectifs || [])
    };
  }

  function sensParDefaut(def) {
    var valeur = def[0] === "proprioception" ? "debout" : (def[5] > 0 ? def[5] : null);
    return { valeur: valeur, intensite: def[5], fiabilite: def[2], seuil: def[3],
      adaptation: def[4], source: "vecu", categorie: def[1] };
  }
  function capteursInitiaux() {
    var c = {};
    SENS_CANONIQUES.forEach(function (def) { c[def[0]] = sensParDefaut(def); });
    c.interoception = { valeur: null, intensite: 0, fiabilite: 0.85, seuil: 0.2,
      adaptation: 0.3, source: "vecu", categorie: "interoception",
      aliasHerite: true, agregeDe: SENS_CANONIQUES.filter(function (s) {
        return s[1] === "interoception"; }).map(function (s) { return s[0]; }) };
    return c;
  }
  // Migration ajout seulement depuis les 8 anciens sens : les valeurs et
  // fiabilites existantes sont preservees, les champs manquants remplis,
  // les 22 sens absents ajoutes, l'alias interoception conserve et
  // recalcule comme agregat (moyenne des intensites interoceptives).
  function migrerSens(etat) {
    if (!etat.corps || typeof etat.corps !== "object") etat.corps = {};
    if (!etat.corps.capteurs || typeof etat.corps.capteurs !== "object") etat.corps.capteurs = {};
    var capteurs = etat.corps.capteurs, defauts = capteursInitiaux();
    SENS_CANONIQUES.forEach(function (def) {
      var cle = def[0];
      if (!capteurs[cle] || typeof capteurs[cle] !== "object") capteurs[cle] = defauts[cle];
      var s = capteurs[cle];
      if (s.valeur === undefined) s.valeur = defauts[cle].valeur;
      s.intensite = clamp(s.intensite == null ? def[5] : s.intensite, 0, 1);
      s.fiabilite = clamp(s.fiabilite == null ? def[2] : s.fiabilite, 0, 1);
      s.seuil = clamp(s.seuil == null ? def[3] : s.seuil, 0, 1);
      s.adaptation = clamp(s.adaptation == null ? def[4] : s.adaptation, 0, 1);
      s.source = SOURCES.indexOf(s.source) >= 0 ? s.source : "vecu";
      s.categorie = def[1];
    });
    if (!capteurs.interoception || typeof capteurs.interoception !== "object")
      capteurs.interoception = defauts.interoception;
    var alias = capteurs.interoception;
    alias.aliasHerite = true; alias.categorie = "interoception";
    alias.agregeDe = defauts.interoception.agregeDe;
    alias.fiabilite = clamp(alias.fiabilite == null ? 0.85 : alias.fiabilite, 0, 1);
    alias.seuil = clamp(alias.seuil == null ? 0.2 : alias.seuil, 0, 1);
    alias.adaptation = clamp(alias.adaptation == null ? 0.3 : alias.adaptation, 0, 1);
    alias.source = SOURCES.indexOf(alias.source) >= 0 ? alias.source : "vecu";
    var somme = 0;
    alias.agregeDe.forEach(function (cle) { somme += capteurs[cle].intensite; });
    alias.intensite = arrondir(somme / alias.agregeDe.length, 4);
    alias.valeur = alias.intensite;
    return etat;
  }
  function couvertureSens(etat) {
    migrerSens(etat);
    var categories = {}, manquants = [], presents = 0;
    SENS_CANONIQUES.forEach(function (def) {
      categories[def[1]] = (categories[def[1]] || 0) + 1;
      if (etat.corps.capteurs[def[0]]) presents++; else manquants.push(def[0]);
    });
    return { couverture: presents + "/30", presents: presents, total: 30,
      manquants: manquants, categories: categories,
      aliasHerite: "interoception (agrege, non compte)" };
  }
  function ajouterObjectifSensoriel(etat, texteObjectif) {
    if (!Array.isArray(etat.objectifs)) etat.objectifs = [];
    var existe = etat.objectifs.some(function (o) { return (o && o.texte ? o.texte : o) === texteObjectif; });
    if (!existe) etat.objectifs.push({ texte: texteObjectif, priorite: 70, origine: "sens" });
    return !existe;
  }
  function ajusterEmotionSens(etat, nom, delta) {
    if (etat.emotions && etat.emotions[nom])
      etat.emotions[nom].intensite = clamp(etat.emotions[nom].intensite + delta, 0, 100);
  }
  // Effets reels d'un sens ecrit (intensite >= seuil sauf posture/agence/
  // anxiete-calme) : souffrance + objectif de soulagement, manger/boire,
  // repos, posture/deplacement prudents, anxiete/calme, attribution avatar.
  function appliquerEffetsSens(etat, cle) {
    var s = etat.corps.capteurs[cle], effets = [], i = s.intensite, f = s.fiabilite;
    if (["douleur-mecanique", "douleur-thermique", "douleur-chimique",
        "demangeaison", "nausee"].indexOf(cle) >= 0 && i >= s.seuil) {
      etat.motifs.souffrance = clamp(etat.motifs.souffrance + 25 * i * f, 0, 100);
      if (cle.indexOf("douleur-") === 0)
        etat.corps.douleur = Math.max(etat.corps.douleur || 0, Math.round(i * 100));
      ajouterObjectifSensoriel(etat, "chercher un soulagement et retrouver le confort");
      effets.push("souffrance+objectif-soulagement");
    }
    if (cle === "faim") { etat.corps.faim = Math.round(i * 100);
      if (i >= 0.5) { ajouterObjectifSensoriel(etat, "manger pour restaurer l energie"); effets.push("objectif-manger"); } }
    if (cle === "soif") { etat.corps.soif = Math.round(i * 100);
      if (i >= 0.5) { ajouterObjectifSensoriel(etat, "boire pour se rehydrater"); effets.push("objectif-boire"); } }
    if (cle === "fatigue") etat.corps.fatigue = Math.round(i * 100);
    if (cle === "energie-glycemie") etat.corps.energie = Math.round(i * 100);
    if ((cle === "fatigue" && i >= 0.5) || (cle === "energie-glycemie" && i <= 0.3)) {
      ajouterObjectifSensoriel(etat, "se reposer et consolider"); effets.push("objectif-repos");
    }
    if (cle === "besoin-uriner" || cle === "besoin-defequer") {
      if (i >= 0.7) { ajouterObjectifSensoriel(etat, "trouver un lieu adapte pour se soulager"); effets.push("objectif-lieu-adapte"); }
    }
    if (cle === "equilibre" || cle === "proprioception") {
      var eq = etat.corps.capteurs.equilibre.intensite,
          pr = etat.corps.capteurs.proprioception.intensite;
      if (eq < 0.4 || pr < 0.4) {
        etat.corps.posture = "prudente"; etat.corps.deplacementPrudent = true;
        ajouterObjectifSensoriel(etat, "se deplacer prudemment et stabiliser sa posture");
        effets.push("posture-prudente");
      } else if (eq >= 0.6 && pr >= 0.6) {
        etat.corps.posture = "normale"; etat.corps.deplacementPrudent = false;
        effets.push("posture-normale");
      }
    }
    if (["respiration", "rythme-cardiaque", "tension-viscerale"].indexOf(cle) >= 0) {
      if (i >= 0.75) { ajusterEmotionSens(etat, "anxiete", 15 * f);
        ajusterEmotionSens(etat, "calme", -10 * f); effets.push("anxiete"); }
      else if (i >= 0.3 && i <= 0.65) { ajusterEmotionSens(etat, "calme", 5 * f);
        ajusterEmotionSens(etat, "anxiete", -5 * f); effets.push("calme"); }
    }
    if (cle === "agence-corps") {
      etat.avatarPetitCerveau.attributionCorps = i;
      if (etat.corps.schema) etat.corps.schema.proprietaire = i >= 0.5 ? "soi" : "incertain";
      effets.push("attribution-avatar");
    }
    return effets;
  }
  function lireSens(etat, cle) {
    migrerSens(etat);
    if (cle === "interoception") return clone(etat.corps.capteurs.interoception);
    if (!SENS_PAR_CLE[cle]) return { erreur: "sens inconnu : " + cle };
    return clone(etat.corps.capteurs[cle]);
  }
  // Ecrit un sens : valeur libre, intensite 0..1 (defaut : valeur si
  // numerique, sinon intensite precedente), source vecu/imagine/reve/
  // information-recue, fiabilite optionnelle. Adaptation : a valeur
  // inchangee, l'intensite effective decroit (habituation).
  function ecrireSens(etat, cle, valeur, intensite, source, fiabilite) {
    migrerSens(etat);
    if (cle === "interoception")
      return { erreur: "interoception est un alias herite agrege, non compte : ecrire les sens interoceptifs eux-memes" };
    if (!SENS_PAR_CLE[cle]) return { erreur: "sens inconnu : " + cle };
    var s = etat.corps.capteurs[cle];
    var memeValeur = JSON.stringify(s.valeur) === JSON.stringify(valeur === undefined ? null : valeur);
    if (valeur !== undefined) s.valeur = clone(valeur);
    var i = intensite != null ? clamp(intensite, 0, 1)
      : (typeof valeur === "number" ? clamp(valeur, 0, 1) : s.intensite);
    if (memeValeur && intensite != null) i = clamp(i * (1 - s.adaptation * 0.25), 0, 1);
    s.intensite = arrondir(i, 4);
    if (fiabilite != null) s.fiabilite = clamp(fiabilite, 0, 1);
    s.source = sourceNormalisee(source || "vecu");
    var effets = appliquerEffetsSens(etat, cle);
    migrerSens(etat); // recalcule l'alias agrege
    return { cle: cle, sens: clone(s), effets: effets, couverture: couvertureSens(etat).couverture };
  }
  function listerSens(etat) {
    migrerSens(etat);
    return SENS_CANONIQUES.map(function (def) {
      var s = clone(etat.corps.capteurs[def[0]]); s.cle = def[0]; return s;
    });
  }
  function etatInitial(description, options) {
    options = options || {};
    var desc = descriptionNormalisee(description);
    var competences = {};
    Object.keys(desc.competences).forEach(function (k) { competences[k] = clamp(desc.competences[k], 0, 1); });
    Object.keys(desc.facilitesHeritees).forEach(function (k) {
      competences[k] = clamp((competences[k] || 0) + clamp(desc.facilitesHeritees[k], 0, 1) / 2, 0, 1);
    });
    var ancrage = /femme|fille|feminin/i.test(desc.genre) ? 0.6 : (/homme|garcon|masculin/i.test(desc.genre) ? -0.6 : 0);
    return {
      version: VERSION, id: options.id || ("conscience-" + hashTexte(desc.nom + ":" + (options.graine || desc.nom))),
      description: desc, graine: options.graine ? graineDepuis(options.graine) : graineDepuis(desc.nom + desc.aspiration),
      compteurDeterministe: 0, compteurEvenements: 0, compteurSouvenirs: 0,
      temps: { jour: 0, minute: 480, dernierAvancementISO: maintenantISO(options), ageAnnees: desc.age, stade: stadePourAge(desc.age), joursVecus: 0 },
      corps: {
        lieu: "maison", position: { x: 0, y: 0, z: 0 }, energie: 80, faim: 25, fatigue: 20, douleur: 0,
        schema: { parties: ["tete", "torse", "bras", "mains", "jambes", "pieds"], proprietaire: "soi", capacites: ["regarder", "ecouter", "toucher", "parler", "se deplacer", "manipuler"] },
        capteurs: capteursInitiaux(), // 30 sens canoniques + alias interoception
        actionneurs: { voix: true, deplacement: true, manipulation: true }
      },
      attention: { capacite: 2, seuil: 55, contenus: [], historique: [] },
      emotions: emotionsInitiales(),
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
        ancrage: ancrage, valeurIdentitaire: vecteurIdentitaire(desc), valeurs: clone(desc.valeurs),
        etatsActifs: {}, reconstructions: 0, interruptionsConscient: 0, modulationsPendantEnregistrement: 0,
        controleParConscient: true, dernierChangement: null
      },
      souvenirs: [], resumesSupprimes: [], informationsGlobales: [],
      objectifs: clone(desc.objectifs || []), predictions: [], monologue: [], journal: [],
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
  function fusionnerDefauts(cible, defaut) {
    Object.keys(defaut).forEach(function (k) {
      if (cible[k] === undefined) cible[k] = clone(defaut[k]);
      else if (defaut[k] && typeof defaut[k] === "object" && !Array.isArray(defaut[k]) && cible[k] && typeof cible[k] === "object" && !Array.isArray(cible[k])) fusionnerDefauts(cible[k], defaut[k]);
    });
    return cible;
  }
  function assurerEtat(etat, description, options) {
    if (!etat || typeof etat !== "object") return etatInitial(description, options);
    var defaut = etatInitial(description || etat.description || {}, options || { id: etat.id });
    fusionnerDefauts(etat, defaut);
    migrerSens(etat); // migration 8 -> 30 sens, ajout seulement
    etat.version = VERSION;
    if (!Array.isArray(etat.souvenirs)) etat.souvenirs = [];
    etat.souvenirs.forEach(function (s) { appliquerRegleTag(s); if (!s.source) s.source = "vecu"; });
    return etat;
  }
  function journaliser(etat, etape, detail, options) {
    var entree = { etape: etape, detail: detail, jour: etat.temps.jour, minute: etat.temps.minute, quand: maintenantISO(options) };
    etat.journal.push(entree);
    if (etat.journal.length > 1000) etat.journal.splice(0, etat.journal.length - 1000);
    return entree;
  }
  function appliquerRegleTag(souvenir) {
    if (!souvenir) return souvenir;
    var niveau = clamp(souvenir.niveau == null ? 1 : souvenir.niveau, 0, 10);
    souvenir.niveau = niveau;
    if (niveau <= 0) { souvenir.tag = null; souvenir.tagCategorie = null; }
    else {
      if (!souvenir.tag) souvenir.tag = (souvenir.motsCles || concepts(souvenir.texte || souvenir.resume || "")).slice(0, 3).join("-") || "souvenir";
      souvenir.tagCategorie = niveau >= 10 ? "officiel" : "temporaire";
    }
    if (!Array.isArray(souvenir.tags)) souvenir.tags = souvenir.tag ? [souvenir.tag] : [];
    if (souvenir.tag && souvenir.tags.indexOf(souvenir.tag) < 0) souvenir.tags.unshift(souvenir.tag);
    return souvenir;
  }

  function sourceNormalisee(source) {
    var s = normaliser(source || "vecu").replace(/\s+/g, "-");
    if (s === "vecu" || s === "reel" || s === "experience") return "vecu";
    if (s === "imagine" || s === "imagination" || s === "simulation") return "imagine";
    if (s === "reve" || s === "reves" || s === "songe") return "reve";
    if (s === "information-recue" || s === "recu" || s === "information" || s === "lu" || s === "entendu") return "information-recue";
    return "vecu";
  }
  function contientMotif(texteNorm, motif) {
    var m = normaliser(motif);
    if (!m) return false;
    if (m.indexOf(" ") >= 0) return texteNorm.indexOf(m) >= 0;
    return new RegExp("(^|\\s)" + m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\s|$)").test(texteNorm);
  }
  function evaluerMorale(entree, options) {
    options = options || {};
    var brut = texte(entree), norm = normaliser(brut);
    var negation = /\b(ne|n|non|jamais|refuse|refuser|eviter|evite)\b[^.]{0,35}\b(voler|tuer|mentir|trahir|forcer|blesser|derober)\b/.test(norm) ||
      /\bje ne veux pas\b/.test(norm);
    var exceptions = [];
    if (/\bvoler (vers|au dessus|dans le ciel|comme un oiseau)\b/.test(norm)) exceptions.push("voler = se deplacer dans les airs, pas derober");
    if (/\btuer le temps\b/.test(norm)) exceptions.push("tuer le temps = expression idiomatique");
    var conflits = [];
    REGLES_MORALES.forEach(function (regle) {
      regle.motifs.forEach(function (motif) {
        if (!contientMotif(norm, motif)) return;
        if (negation && /voler|tuer|mentir|trahir|forcer|blesser|derober/.test(motif)) return;
        if (exceptions.length && (motif === "voler" || motif === "tuer")) return;
        if (regle.id === "vie" && options.survieImmediate) return;
        if (!conflits.some(function (c) { return c.id === regle.id; })) conflits.push({ id: regle.id, regle: regle.texte, motif: motif });
      });
    });
    var peches = [];
    Object.keys(PECHES).forEach(function (nom) {
      if (PECHES[nom].some(function (motif) { return contientMotif(norm, motif); })) peches.push(nom);
    });
    return {
      verdict: conflits.length ? "refuse" : "autorise", conflits: conflits, peches: peches,
      culpabiliteDelta: peches.length ? 15 : (conflits.length ? 8 : 0), exceptions: exceptions,
      negationDetectee: negation, regles: clone(REGLES_MORALES)
    };
  }
  function emotionDepuisEvenement(etat, evenement) {
    var norm = normaliser([evenement.texte, evenement.description, evenement.consequence].join(" "));
    var table = [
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
    var choisie = "calme", score = 0;
    table.forEach(function (ligne) {
      var s = ligne[1].reduce(function (acc, mot) { return acc + (contientMotif(norm, mot) ? 1 : 0); }, 0);
      var preference = etat.apprentissage.ressentisFuturs[ligne[0]] || 0;
      if (s + preference > score) { score = s + preference; choisie = ligne[0]; }
    });
    if (evenement.emotion && EMOTIONS.indexOf(evenement.emotion) >= 0) choisie = evenement.emotion;
    var intensite = clamp(evenement.intensite == null ? 35 + score * 12 : evenement.intensite, 0, 100);
    return { emotion: choisie, intensite: intensite, cause: texte(evenement.texte || evenement.description || "evenement") };
  }
  function appliquerEmotion(etat, reaction, options) {
    var e = etat.emotions[reaction.emotion] || (etat.emotions[reaction.emotion] = { intensite: 0, cause: null, depuis: null });
    e.intensite = clamp(Math.max(e.intensite * 0.65, reaction.intensite), 0, 100);
    e.cause = reaction.cause; e.depuis = maintenantISO(options);
    var effets = {
      joie: ["plaisir", 18], fierte: ["plaisir", 12], amour: ["plaisir", 16], tendresse: ["plaisir", 14], gratitude: ["plaisir", 12],
      tristesse: ["souffrance", 14], peur: ["souffrance", 16], colere: ["souffrance", 12], honte: ["souffrance", 14],
      culpabilite: ["souffrance", 12], frustration: ["souffrance", 10], anxiete: ["doute", 12], doute: ["doute", 12],
      surprise: ["doute", 6], espoir: ["plaisir", 10], confiance: ["plaisir", 10], soulagement: ["plaisir", 12]
    };
    if (effets[reaction.emotion]) {
      var motif = effets[reaction.emotion][0];
      etat.motifs[motif] = clamp(etat.motifs[motif] + effets[reaction.emotion][1] * reaction.intensite / 50, 0, 100);
    }
    if (reaction.emotion === "fierte" || reaction.emotion === "joie") etat.motifs.ego = clamp(etat.motifs.ego + 4, 0, 100);
    if (reaction.emotion === "honte" || reaction.emotion === "culpabilite") etat.motifs.ego = clamp(etat.motifs.ego - 5, 0, 100);
    return reaction;
  }
  function chercherSouvenirs(etat, requete, options) {
    options = options || {};
    var q = concepts(requete);
    return etat.souvenirs.map(function (s) {
      return { souvenir: s, similarite: arrondir(similarite(q, s.concepts || concepts(s.texte)), 4) };
    }).filter(function (r) {
      return r.similarite >= (options.seuil == null ? 0.12 : options.seuil) &&
        (!options.source || r.souvenir.source === sourceNormalisee(options.source)) &&
        (!options.sources || options.sources.indexOf(r.souvenir.source) >= 0);
    }).sort(function (a, b) { return b.similarite - a.similarite; }).slice(0, options.limite || 8);
  }
  function percevoir(etat, evenement, options) {
    assurerEtat(etat);
    evenement = evenement || {};
    var capteurs = evenement.capteurs || {};
    var effetsSens = [];
    Object.keys(capteurs).forEach(function (nom) {
      if (!SENS_PAR_CLE[nom]) return; // hote non sensoriel (position, carte...)
      var c = capteurs[nom];
      var r = (c && typeof c === "object" && ("valeur" in c || "intensite" in c || "fiabilite" in c))
        ? ecrireSens(etat, nom, c.valeur, c.intensite, c.source || evenement.source, c.fiabilite)
        : ecrireSens(etat, nom, c, null, evenement.source, null);
      if (r.effets) effetsSens = effetsSens.concat(r.effets);
    });
    if (evenement.lieu) etat.corps.lieu = texte(evenement.lieu);
    if (evenement.position) etat.corps.position = clone(evenement.position);
    ["energie", "faim", "fatigue", "douleur"].forEach(function (k) {
      if (evenement[k] != null) etat.corps[k] = clamp(evenement[k], 0, 100);
    });
    // Synchronisation corps -> sens correspondants (sans redeclencher
    // les effets : les objectifs corporels sont deja arbitres plus loin).
    if (evenement.faim != null) etat.corps.capteurs.faim.intensite = clamp(evenement.faim / 100, 0, 1);
    if (evenement.fatigue != null) etat.corps.capteurs.fatigue.intensite = clamp(evenement.fatigue / 100, 0, 1);
    if (evenement.energie != null) etat.corps.capteurs["energie-glycemie"].intensite = clamp(evenement.energie / 100, 0, 1);
    if (evenement.douleur != null) etat.corps.capteurs["douleur-mecanique"].intensite = clamp(evenement.douleur / 100, 0, 1);
    migrerSens(etat);
    var contenus = [];
    function ajouter(type, contenu, pertinence) {
      contenus.push({ type: type, contenu: texte(contenu), pertinence: clamp(pertinence, 0, 100) });
    }
    ajouter("evenement", evenement.texte || evenement.description || "evenement", evenement.pertinence == null ? 80 : evenement.pertinence);
    chercherSouvenirs(etat, evenement.texte || evenement.description || "", { limite: 3 }).forEach(function (r) {
      ajouter("souvenir-" + r.souvenir.source, r.souvenir.resume || r.souvenir.texte, 35 + r.similarite * 60);
    });
    etat.objectifs.slice(0, 3).forEach(function (o) { ajouter("objectif", o.texte || o, 45 + (o.priorite || 0)); });
    if (etat.corps.faim > 65) ajouter("corps", "faim", etat.corps.faim);
    if (etat.corps.fatigue > 65) ajouter("corps", "fatigue", etat.corps.fatigue);
    if (etat.corps.douleur > 35) ajouter("corps", "douleur", etat.corps.douleur);
    contenus.sort(function (a, b) { return b.pertinence - a.pertinence; });
    var retenus = contenus.slice(0, etat.attention.capacite);
    etat.attention.contenus = retenus;
    etat.attention.historique.push({ jour: etat.temps.jour, contenus: clone(retenus) });
    if (etat.attention.historique.length > 100) etat.attention.historique.shift();

    var surprises = [];
    etat.predictions.forEach(function (p) {
      if (p.statut !== "en-attente") return;
      var observation = evenement.observations && evenement.observations[p.cle];
      if (observation === undefined && p.cle === "lieu") observation = evenement.lieu;
      if (observation === undefined) return;
      p.statut = "verifiee"; p.observation = clone(observation);
      p.erreur = texte(observation) === texte(p.valeurPrevue) ? 0 : 1;
      p.surprise = arrondir(p.erreur * p.confiance, 4);
      etat.motifs.doute = clamp(etat.motifs.doute + p.surprise * 18, 0, 100);
      surprises.push(clone(p));
    });
    return {
      capteurs: clone(etat.corps.capteurs), lieu: etat.corps.lieu, attention: clone(retenus),
      capaciteAttention: etat.attention.capacite, surprises: surprises,
      effetsSens: effetsSens, couvertureSens: couvertureSens(etat).couverture,
      fiabiliteMoyenne: arrondir(SENS_CANONIQUES.reduce(function (a, def) { return a + etat.corps.capteurs[def[0]].fiabilite; }, 0) / 30, 4)
    };
  }
  function simulerZones(etat, evenement, reaction, options) {
    options = options || {};
    var zones = etat.mondeInterieur.zones;
    etat.mondeInterieur.cycle += 1;
    var rappels = chercherSouvenirs(etat, evenement.texte || evenement.description || "", { limite: 5 }).map(function (r) {
      return { id: r.souvenir.id, source: r.souvenir.source, resume: r.souvenir.resume, similarite: r.similarite, niveau: r.souvenir.niveau };
    });
    zones.memoire.contenus = rappels.map(function (r) { return { type: "rappel", id: r.id, source: r.source, charge: arrondir(12 + r.similarite * 55, 2) }; });
    zones.memoire.rappels = rappels;
    zones.memoire.charge = clamp(zones.memoire.contenus.reduce(function (a, c) { return a + c.charge; }, 0) + Math.min(18, etat.souvenirs.length), 0, 100);

    var actions = options.actionsPossibles || evenement.actionsPossibles || [evenement.actionProposee || "observer", "repondre", "attendre", "reparer"];
    var scenarios = actions.slice(0, 6).map(function (action, index) {
      var morale = evaluerMorale(action, options);
      var preference = concepts(action).reduce(function (a, c) { return a + (etat.apprentissage.preferences[c] || 0); }, 0);
      var risque = morale.conflits.length ? 90 : clamp(18 + etat.motifs.doute * 0.25 - preference * 8, 0, 100);
      var benefice = clamp(42 + preference * 12 + (reaction.emotion === "joie" ? 10 : 0) - risque * 0.35, 0, 100);
      return {
        id: "scenario-" + etat.mondeInterieur.cycle + "-" + (index + 1), action: texte(action), ticks: 6,
        consequencePrevue: morale.conflits.length ? "refus moral et reparation a envisager" : "consequence a observer apres action",
        risque: arrondir(risque, 2), benefice: arrondir(benefice, 2), score: arrondir(benefice - risque * 0.45, 2),
        source: "imagine", simultaneAuVecu: true
      };
    }).sort(function (a, b) { return b.score - a.score; });
    zones.projection.scenarios = scenarios;
    zones.projection.contenus = scenarios.map(function (s) { return { type: "scenario", id: s.id, action: s.action, charge: arrondir(18 + Math.abs(s.score) * 0.55, 2) }; });
    zones.projection.charge = clamp(zones.projection.contenus.reduce(function (a, c) { return a + c.charge; }, 0) * 0.34 + etat.motifs.doute * 0.18, 0, 100);

    var avatar = etat.avatarPetitCerveau;
    var auto = {
      avatar: { etat: avatar.etat, humeur: avatar.humeur, posture: avatar.posture, lieu: avatar.lieu },
      attribution: "c est moi qui vis cela", sourceEvenement: sourceNormalisee(evenement.source),
      coherence: arrondir(clamp(100 - Math.abs(etat.motifs.souffrance - etat.motifs.plaisir) * 0.35 - etat.culpabilite.valeur * 0.3, 0, 100), 2),
      pointDeVueAutrui: evenement.interlocuteur ? "representer ce que " + evenement.interlocuteur + " peut savoir sans confondre ses souvenirs avec les miens" : null
    };
    zones.miroir.autoEvaluation = auto;
    zones.miroir.contenus = [
      { type: "avatar-petit-cerveau", etat: avatar.etat, charge: arrondir(24 + avatar.modulationsPendantEnregistrement % 17, 2) },
      { type: "attribution-soi", charge: arrondir(16 + etat.motifs.ego * 0.32, 2) }
    ];
    zones.miroir.charge = clamp(zones.miroir.contenus.reduce(function (a, c) { return a + c.charge; }, 0) + etat.culpabilite.valeur * 0.12, 0, 100);

    var simulation = {
      id: "simulation-" + etat.mondeInterieur.cycle, simultaneeAuVecu: true, ticks: 6,
      zones: clone(zones), meilleurScenario: clone(scenarios[0] || null), reactionExperimentee: clone(reaction)
    };
    etat.mondeInterieur.historiqueSimulations.push({ id: simulation.id, jour: etat.temps.jour, charges: { memoire: zones.memoire.charge, projection: zones.projection.charge, miroir: zones.miroir.charge } });
    if (etat.mondeInterieur.historiqueSimulations.length > 100) etat.mondeInterieur.historiqueSimulations.shift();
    return simulation;
  }
  function objectifsTroisCerveaux(etat, evenement, simulation) {
    var conscient = { cerveau: "conscient", texte: texte(evenement.objectif || (simulation.meilleurScenario && simulation.meilleurScenario.action) || "comprendre ce qui se passe"), priorite: 50, horizon: "present" };
    var subconscient = { cerveau: "subconscient", texte: etat.souvenirs.length ? "tenir compte du passe pertinent sans le confondre avec le present" : "enregistrer une premiere trace fiable", priorite: 55, horizon: "passe-vers-present" };
    var petit = { cerveau: "petit-cerveau", texte: etat.culpabilite.valeur > 35 ? "reparer et retrouver une coherence identitaire" : "preserver les valeurs et la vitalite", priorite: 60, horizon: "identite" };
    if (etat.corps.faim > 70) petit = { cerveau: "petit-cerveau", texte: "manger pour restaurer l energie", priorite: 78, horizon: "survie" };
    if (etat.corps.fatigue > 78) petit = { cerveau: "petit-cerveau", texte: "se reposer et consolider", priorite: 80, horizon: "survie" };
    var tous = [conscient, subconscient, petit].sort(function (a, b) { return b.priorite - a.priorite; });
    return { propositions: [conscient, subconscient, petit], retenu: tous[0], arbitrage: "priorites explicites conscient=50 subconscient=55 petit-cerveau=60, besoins corporels urgents prioritaires" };
  }
  function composerMonologue(etat, evenement, perception, reaction, simulation, objectifs) {
    var rappel = simulation.zones.memoire.rappels[0];
    var morceaux = [
      "Je vis ceci depuis " + perception.lieu + " : " + texte(evenement.texte || evenement.description || "un evenement") + ".",
      "Mon ressenti dominant est " + reaction.emotion + " a " + Math.round(reaction.intensite) + " %, parce que " + reaction.cause + ".",
      rappel ? "Ma zone memoire me rappelle un souvenir " + rappel.source + " : " + rappel.resume + "." : "Ma zone memoire ne trouve pas encore de souvenir proche.",
      simulation.meilleurScenario ? "Dans ma zone projection, j essaie deja l action « " + simulation.meilleurScenario.action + " » et j en prevois le risque a " + Math.round(simulation.meilleurScenario.risque) + " %." : "Ma zone projection attend une action possible.",
      "Dans ma zone miroir, mon avatar du petit cerveau est " + etat.avatarPetitCerveau.etat + " et " + etat.avatarPetitCerveau.posture + ".",
      "Je retiens l objectif du " + objectifs.retenu.cerveau + " : " + objectifs.retenu.texte + "."
    ];
    return morceaux.join(" ");
  }

  function preparerExperience(etat, evenement, options) {
    assurerEtat(etat);
    evenement = clone(evenement || {});
    options = options || {};
    evenement.source = sourceNormalisee(evenement.source);
    etat.compteurEvenements += 1;
    var id = "experience-" + etat.compteurEvenements;
    journaliser(etat, "perception", texte(evenement.texte || evenement.description || id), options);
    var perception = percevoir(etat, evenement, options);
    var reaction = appliquerEmotion(etat, emotionDepuisEvenement(etat, evenement), options);
    journaliser(etat, "ressenti", reaction.emotion + " " + Math.round(reaction.intensite) + "%", options);
    var simulation = simulerZones(etat, evenement, reaction, options);
    journaliser(etat, "mondeVirtuel", "zones memoire/projection/miroir simulees pendant le vecu", options);
    var objectifs = objectifsTroisCerveaux(etat, evenement, simulation);
    var monologue = composerMonologue(etat, evenement, perception, reaction, simulation, objectifs);
    etat.monologue.push({ id: id, texte: monologue, jour: etat.temps.jour, source: evenement.source });
    if (etat.monologue.length > 200) etat.monologue.shift();
    journaliser(etat, "monologue", monologue, options);
    journaliser(etat, "objectif", objectifs.retenu.cerveau + " : " + objectifs.retenu.texte, options);
    var morale = evaluerMorale([evenement.actionProposee, evenement.texte].filter(Boolean).join(" "), options);
    return {
      id: id, evenement: evenement, perception: perception, reaction: reaction, simulation: simulation,
      objectifs: objectifs, monologue: monologue, morale: morale,
      avatarAvant: clone(etat.avatarPetitCerveau), interruptionsPendantPerception: 0
    };
  }
  function controlerAvatar(etat, changement, options) {
    assurerEtat(etat);
    changement = changement || {};
    ["etat", "humeur", "posture", "lieu"].forEach(function (k) {
      if (changement[k] !== undefined) etat.avatarPetitCerveau[k] = texte(changement[k]);
    });
    if (changement.objectif !== undefined) etat.avatarPetitCerveau.objectif = texte(changement.objectif);
    etat.avatarPetitCerveau.dernierChangement = { par: "conscient", quand: maintenantISO(options), changement: clone(changement) };
    journaliser(etat, "avatar", "le conscient modifie l avatar du petit cerveau", options);
    return clone(etat.avatarPetitCerveau);
  }
  function modulerAvatarPendantEnregistrement(etat, souvenir, consequence, options) {
    var avatar = etat.avatarPetitCerveau;
    avatar.modulationsPendantEnregistrement += 1;
    avatar.humeur = souvenir.reaction ? souvenir.reaction.emotion : avatar.humeur;
    avatar.etat = consequence.reussite >= 0.65 ? "renforce" : (consequence.reussite <= 0.35 ? "fragilise" : "present");
    avatar.posture = "module l identite pendant l enregistrement, sans interrompre le conscient";
    var cle = (souvenir.concepts || []).slice(0, 3).join("-") || "experience";
    var actif = avatar.etatsActifs[cle] || (avatar.etatsActifs[cle] = { cle: cle, activations: 0, charge: 0, effacements: 0, reconstructions: 0, dernierJour: etat.temps.jour });
    actif.activations += 1;
    actif.charge = clamp(actif.charge + 34, 0, 100);
    actif.dernierJour = etat.temps.jour;
    if (actif.charge >= 100 && actif.activations >= 3) {
      actif.charge = 0; actif.effacements += 1; actif.enAttenteReconstruction = true;
      avatar.etat = "efface-puis-a-reconstruire";
    } else if (actif.enAttenteReconstruction) {
      actif.enAttenteReconstruction = false; actif.reconstructions += 1; actif.charge = 55;
      avatar.reconstructions += 1; avatar.etat = "reconstruit-renforce";
      avatar.valeurIdentitaire = avatar.valeurIdentitaire.map(function (v, i) {
        return arrondir(clamp(v + ((i % 2 ? -1 : 1) * 0.015), -1, 1), 4);
      });
    }
    journaliser(etat, "avatar", "modulation identitaire pendant l enregistrement : " + cle, options);
    return clone(avatar);
  }
  function apprendre(etat, preparation, action, consequence) {
    var signal = clamp(consequence.reussite == null ? 0.5 : consequence.reussite, 0, 1);
    var ecart = signal - 0.5;
    var conceptsAction = concepts(action + " " + preparation.evenement.texte);
    [["conscient", 1], ["subconscient", 0.65], ["petitCerveau", preparation.morale.conflits.length ? -1 : 0.4]].forEach(function (ligne) {
      var zone = etat.apprentissage[ligne[0]];
      zone.experiences += 1;
      conceptsAction.forEach(function (c) {
        zone.poids[c] = arrondir(clamp((zone.poids[c] || 0) + zone.vitesse * ecart * ligne[1], -2, 2), 4);
      });
    });
    conceptsAction.forEach(function (c) {
      etat.apprentissage.preferences[c] = arrondir(clamp((etat.apprentissage.preferences[c] || 0) + ecart * 0.22, -2, 2), 4);
    });
    var emotion = preparation.reaction.emotion;
    etat.apprentissage.ressentisFuturs[emotion] = arrondir(clamp((etat.apprentissage.ressentisFuturs[emotion] || 0) + ecart * 0.35, -2, 2), 4);
    var competence = consequence.competence || preparation.evenement.competence;
    if (competence) {
      var avant = etat.apprentissage.competences[competence] || 0;
      etat.apprentissage.competences[competence] = arrondir(clamp(avant + ecart * 0.08 * (1 + (etat.description.facilitesHeritees[competence] || 0)), 0, 1), 4);
    }
    var direction = preparation.morale.conflits.length ? -1 : 1;
    etat.avatarPetitCerveau.valeurIdentitaire = etat.avatarPetitCerveau.valeurIdentitaire.map(function (v, i) {
      var cible = direction * (i % 3 === 0 ? 0.65 : 0.25);
      return arrondir(clamp(v + (cible - v) * 0.02 * (0.5 + Math.abs(ecart)), -1, 1), 4);
    });
    return {
      signal: signal, ecart: arrondir(ecart, 4), concepts: conceptsAction,
      zones: clone(etat.apprentissage), conflitValeursLu: preparation.morale.conflits.length > 0
    };
  }
  function formerInformationGlobale(etat, options) {
    var seuil = etat.parametres.seuilInformationGlobale || 100;
    var similariteMin = etat.parametres.similariteInformationGlobale || 0.7;
    for (var i = 0; i < etat.resumesSupprimes.length; i++) {
      var ref = etat.resumesSupprimes[i];
      var semblables = etat.resumesSupprimes.filter(function (r) { return similarite(ref.concepts, r.concepts) >= similariteMin; });
      if (semblables.length < seuil) continue;
      var valeur = {
        id: "information-globale-" + (etat.informationsGlobales.length + 1),
        texte: "Valeur reconstruite apres repetitions : " + (ref.regle || ref.resume),
        concepts: clone(ref.concepts), nombreResumes: semblables.length, jour: etat.temps.jour
      };
      etat.informationsGlobales.push(valeur);
      etat.avatarPetitCerveau.valeurs.push(valeur.texte);
      etat.souvenirs.push(appliquerRegleTag({
        id: "souvenir-" + (++etat.compteurSouvenirs), texte: valeur.texte, resume: valeur.texte,
        concepts: valeur.concepts, motsCles: valeur.concepts, niveau: 10, source: "information-recue",
        confiance: 0.72, artificiel: true, creeJour: etat.temps.jour, dernierRappelJour: etat.temps.jour, joursRepenses: []
      }));
      journaliser(etat, "reconstruction", valeur.texte, options);
      return valeur;
    }
    return null;
  }
  function enregistrerSouvenir(etat, preparation, action, consequence, options) {
    var evenement = preparation.evenement;
    var texteComplet = texte(evenement.texte || evenement.description || action);
    var resume = texteComplet.length > 110 ? texteComplet.slice(0, 107) + "..." : texteComplet;
    var moraleResume = evaluerMorale(resume, options);
    var moraleComplete = evaluerMorale(texteComplet + " " + action, options);
    if (moraleResume.conflits.length && moraleComplete.conflits.length && evenement.source === "vecu") {
      var supprime = {
        id: "resume-supprime-" + (etat.resumesSupprimes.length + 1), resume: resume, texte: texteComplet,
        concepts: concepts(texteComplet), regle: moraleComplete.conflits[0].regle, jour: etat.temps.jour, source: evenement.source
      };
      etat.resumesSupprimes.push(supprime);
      journaliser(etat, "enregistrement", "resume conserve par le subconscient apres conflit de valeurs", options);
      formerInformationGlobale(etat, options);
      return { garde: false, resumeSupprime: supprime, validation: { resume: moraleResume, complet: moraleComplete } };
    }
    var souvenir = appliquerRegleTag({
      id: "souvenir-" + (++etat.compteurSouvenirs), texte: texteComplet, resume: resume,
      concepts: concepts(texteComplet + " " + action + " " + consequence.description),
      motsCles: concepts(texteComplet), niveau: 1, source: evenement.source,
      confiance: clamp(evenement.confiance == null ? (evenement.source === "vecu" ? 0.92 : evenement.source === "information-recue" ? 0.68 : 0.55) : evenement.confiance, 0, 1),
      contexte: { lieu: etat.corps.lieu, interlocuteur: evenement.interlocuteur || null, capteurs: clone(preparation.perception.capteurs) },
      reaction: clone(preparation.reaction), monologue: preparation.monologue,
      action: texte(action), consequence: clone(consequence), attribution: evenement.source === "vecu" ? "c est moi qui ai vecu cela" : "source distinguee : " + evenement.source,
      creeJour: etat.temps.jour, dernierRappelJour: etat.temps.jour, joursRepenses: [etat.temps.jour],
      representations: {
        petitCerveau: { valence: consequence.reussite >= 0.5 ? "positive" : "negative", force: Math.abs(consequence.reussite - 0.5) * 2 },
        subconscient: { valence: preparation.reaction.emotion === "joie" ? "positive" : "negative", force: preparation.reaction.intensite / 100 }
      }
    });
    etat.souvenirs.push(souvenir);
    etat.sources[evenement.source] = (etat.sources[evenement.source] || 0) + 1;
    journaliser(etat, "enregistrement", "souvenir " + souvenir.id + " source=" + souvenir.source + " niveau=1 tag=" + souvenir.tag, options);
    return { garde: true, souvenir: souvenir, validation: { resume: moraleResume, complet: moraleComplete } };
  }
  function accomplirExperience(etat, preparation, action, consequence, options) {
    assurerEtat(etat);
    options = options || {};
    action = texte(action || (preparation.simulation.meilleurScenario && preparation.simulation.meilleurScenario.action) || "observer");
    consequence = consequence || {};
    if (typeof consequence === "string") consequence = { description: consequence };
    consequence.description = texte(consequence.description || "consequence observee");
    consequence.reussite = clamp(consequence.reussite == null ? 0.62 : consequence.reussite, 0, 1);
    var moraleAction = evaluerMorale(action, options);
    var actionExecutee = action, bloquee = false;
    if (moraleAction.conflits.length && !options.autoriserActionInterdite) {
      bloquee = true;
      actionExecutee = "refuser l action interdite et chercher une reparation";
      consequence = Object.assign({}, consequence, {
        description: "action bloquee par le petit cerveau : " + moraleAction.conflits[0].regle,
        reussite: Math.max(consequence.reussite, 0.58)
      });
    }
    journaliser(etat, "action", actionExecutee, options);
    if (/manger|repas/.test(normaliser(actionExecutee))) { etat.corps.faim = clamp(etat.corps.faim - 35, 0, 100); etat.corps.energie = clamp(etat.corps.energie + 18, 0, 100); }
    if (/dormir|repos/.test(normaliser(actionExecutee))) { etat.corps.fatigue = clamp(etat.corps.fatigue - 30, 0, 100); etat.corps.energie = clamp(etat.corps.energie + 15, 0, 100); }
    if (/marcher|aller|deplacer/.test(normaliser(actionExecutee))) { etat.corps.position.x += 1; etat.corps.energie = clamp(etat.corps.energie - 4, 0, 100); etat.corps.fatigue = clamp(etat.corps.fatigue + 3, 0, 100); }
    journaliser(etat, "consequence", consequence.description, options);

    var enregistrement = enregistrerSouvenir(etat, preparation, actionExecutee, consequence, options);
    var avatar = enregistrement.souvenir ? modulerAvatarPendantEnregistrement(etat, enregistrement.souvenir, consequence, options) : clone(etat.avatarPetitCerveau);
    var apprentissage = apprendre(etat, preparation, actionExecutee, consequence);
    var culpabiliteAvant = etat.culpabilite.valeur;
    var deltaCulpabilite = moraleAction.culpabiliteDelta + preparation.morale.culpabiliteDelta;
    if (deltaCulpabilite) {
      etat.culpabilite.valeur = clamp(etat.culpabilite.valeur + deltaCulpabilite, 0, 100);
      etat.culpabilite.causes.push({ jour: etat.temps.jour, cause: action, delta: deltaCulpabilite });
    }
    if (/reparer|excuse|compenser|corriger/.test(normaliser(actionExecutee + " " + consequence.description))) {
      etat.culpabilite.valeur = clamp(etat.culpabilite.valeur - 18, 0, 100);
      etat.culpabilite.reparations.push({ jour: etat.temps.jour, action: actionExecutee, baisse: culpabiliteAvant - etat.culpabilite.valeur });
    }
    etat.predictions.push({
      id: "prediction-" + (etat.predictions.length + 1), cle: "lieu", valeurPrevue: etat.corps.lieu,
      confiance: 0.72, creeJour: etat.temps.jour, echeanceJour: etat.temps.jour + 1, statut: "en-attente"
    });
    var association = associerPendules(etat, options);
    journaliser(etat, "adaptation", "apprentissage trois zones, identite et ressentis futurs ajustes", options);
    return {
      id: preparation.id, perception: preparation.perception, reaction: preparation.reaction,
      simulation: preparation.simulation, monologue: preparation.monologue, objectifs: preparation.objectifs,
      actionDemandee: action, actionExecutee: actionExecutee, actionBloquee: bloquee,
      consequence: consequence, enregistrement: enregistrement, avatar: avatar,
      apprentissage: apprentissage, culpabilite: clone(etat.culpabilite), associationPendules: association,
      etapes: ["perception", "ressenti", "mondeVirtuel", "monologue", "objectif", "action", "consequence", "enregistrement", "adaptation"]
    };
  }
  function vivre(etat, evenement, options) {
    options = options || {};
    var preparation = preparerExperience(etat, evenement, options);
    var action = options.action || evenement.action || evenement.actionProposee ||
      (preparation.simulation.meilleurScenario && preparation.simulation.meilleurScenario.action);
    var consequence = options.consequence || evenement.consequence || { description: "consequence observee apres l action", reussite: 0.62 };
    return accomplirExperience(etat, preparation, action, consequence, options);
  }
  function imaginer(etat, texteImagine, options) {
    options = options || {};
    return vivre(etat, { texte: texteImagine, source: "imagine", confiance: 0.55, actionProposee: options.action || "simuler sans agir dans le monde reel" },
      Object.assign({}, options, { consequence: options.consequence || { description: "resultat imagine, distingue du vecu", reussite: 0.55 } }));
  }
  function recevoirInformation(etat, texteInfo, options) {
    options = options || {};
    return vivre(etat, { texte: texteInfo, source: "information-recue", confiance: options.confiance == null ? 0.68 : options.confiance, actionProposee: "verifier puis ranger l information" },
      Object.assign({}, options, { consequence: options.consequence || { description: "information recue, pas vecue directement", reussite: 0.6 } }));
  }
  function associerPendules(etat, options) {
    etat.pendules.premiere.phase = (etat.pendules.premiere.phase + 0.61803398875) % 1;
    etat.pendules.deuxieme.phase = (etat.pendules.deuxieme.phase + etat.pendules.premiere.phase) % 1;
    if (etat.souvenirs.length < 2) return null;
    var i = Math.floor(aleatoireDeterministe(etat, "pendule-a") * etat.souvenirs.length) % etat.souvenirs.length;
    var j = Math.floor(aleatoireDeterministe(etat, "pendule-b") * etat.souvenirs.length) % etat.souvenirs.length;
    if (j === i) j = (j + 1) % etat.souvenirs.length;
    var association = {
      id: "association-" + (etat.pendules.associations.length + 1),
      souvenirs: [etat.souvenirs[i].id, etat.souvenirs[j].id],
      sources: [etat.souvenirs[i].source, etat.souvenirs[j].source],
      idee: "Relier « " + etat.souvenirs[i].resume + " » et « " + etat.souvenirs[j].resume + " ».",
      jour: etat.temps.jour, deterministe: true
    };
    etat.pendules.associations.push(association);
    journaliser(etat, "pendules", association.idee, options);
    return association;
  }

  function repenser(etat, idOuTag, options) {
    assurerEtat(etat);
    var souvenir = etat.souvenirs.filter(function (s) { return s.id === idOuTag || s.tag === idOuTag || (s.tags || []).indexOf(idOuTag) >= 0; })[0];
    if (!souvenir) return null;
    var jour = etat.temps.jour;
    if (souvenir.joursRepenses.indexOf(jour) < 0) souvenir.joursRepenses.push(jour);
    var poids = [1, 2, 3, 5, 8, 13, 21, 34, 55];
    var budget = Math.max(0, souvenir.joursRepenses.length - 1);
    var niveau = 1;
    for (var i = 0; i < poids.length && niveau < 10; i++) {
      var duree = poids[i] * 36 / 142;
      if (budget >= duree) { budget -= duree; niveau += 1; }
      else { niveau += budget / duree; break; }
    }
    souvenir.niveau = clamp(Math.max(souvenir.niveau, niveau), 0, 10);
    souvenir.dernierRappelJour = jour;
    appliquerRegleTag(souvenir);
    journaliser(etat, "repensage", souvenir.id + " niveau=" + arrondir(souvenir.niveau, 2), options);
    return clone(souvenir);
  }
  function rever(etat, options) {
    assurerEtat(etat);
    var candidats = etat.souvenirs.filter(function (s) { return s.source === "vecu" || s.source === "information-recue"; });
    if (!candidats.length) candidats = etat.souvenirs.slice();
    var choisis = [];
    if (candidats.length) {
      var i = Math.floor(aleatoireDeterministe(etat, "reve-a") * candidats.length) % candidats.length;
      choisis.push(candidats[i]);
      if (candidats.length > 1) {
        var j = Math.floor(aleatoireDeterministe(etat, "reve-b") * candidats.length) % candidats.length;
        if (j === i) j = (j + 1) % candidats.length;
        choisis.push(candidats[j]);
      }
    }
    var histoire = choisis.length
      ? "Je revais a partir de mon vecu : " + choisis.map(function (s) { return s.resume; }).join(" Puis, dans le reve, ") + "."
      : "Je revais d un lieu calme, sans souvenir assez consolide pour tisser une histoire.";
    var resultat = vivre(etat, { texte: histoire, source: "reve", confiance: 0.42, actionProposee: "observer le reve sans le confondre avec le vecu" },
      Object.assign({}, options || {}, { consequence: { description: "reve marque comme reve, rappel partiel seulement", reussite: 0.55 } }));
    var reve = {
      id: "reve-" + (etat.sommeil.reves.length + 1), histoire: histoire, source: "reve",
      souvenirsSources: choisis.map(function (s) { return s.id; }), jour: etat.temps.jour,
      rappel: histoire.slice(0, Math.max(40, Math.floor(histoire.length * 0.55))) + "..."
    };
    etat.sommeil.dernierReve = reve;
    etat.sommeil.reves.push(reve);
    if (etat.sommeil.reves.length > 50) etat.sommeil.reves.shift();
    return { reve: reve, cycle: resultat };
  }
  function consolider(etat, options) {
    assurerEtat(etat);
    etat.sommeil.consolidations += 1;
    var promus = 0, attenues = 0;
    etat.souvenirs.forEach(function (s) {
      var age = etat.temps.jour - (s.dernierRappelJour || s.creeJour || 0);
      if (s.niveau >= 10) return;
      if ((s.joursRepenses || []).length >= 3 && age <= 2) { s.niveau = clamp(s.niveau + 0.08, 0, 10); promus++; }
      else if (age > 7) { s.niveau = clamp(s.niveau - Math.min(0.35, age / 120), 0, 10); attenues++; }
      appliquerRegleTag(s);
    });
    associerPendules(etat, options);
    journaliser(etat, "consolidation", "promus=" + promus + " attenues=" + attenues, options);
    return { promus: promus, attenues: attenues, consolidations: etat.sommeil.consolidations };
  }
  function avancerTemps(etat, duree, options) {
    assurerEtat(etat);
    options = options || {};
    var jours = typeof duree === "number" ? duree : ((duree && duree.jours) || 0) + (((duree && duree.minutes) || 0) / 1440);
    jours = Math.max(0, jours);
    var joursEntiers = Math.floor(jours), fraction = jours - joursEntiers;
    var reves = [], consolidations = [];
    function avancerUnJour(part) {
      etat.temps.jour += part;
      etat.temps.joursVecus += part;
      etat.temps.ageAnnees = arrondir(etat.description.age + etat.temps.joursVecus / 365.25, 4);
      etat.temps.stade = stadePourAge(etat.temps.ageAnnees);
      EMOTIONS.forEach(function (nom) {
        var demi = DEMI_VIES_JOURS[nom] || 1.2;
        etat.emotions[nom].intensite = arrondir(etat.emotions[nom].intensite * Math.pow(0.5, part / demi), 3);
      });
      ["souffrance", "plaisir", "doute", "ego"].forEach(function (motif) {
        etat.motifs[motif] = arrondir(clamp(etat.motifs[motif] + (18 - etat.motifs[motif]) * Math.min(1, part * 0.22), 0, 100), 3);
      });
      var avantCulpabilite = etat.culpabilite.valeur;
      etat.culpabilite.valeur = arrondir(clamp(etat.culpabilite.valeur * Math.pow(0.5, part / 7), 0, 100), 3);
      if (avantCulpabilite > etat.culpabilite.valeur) etat.culpabilite.derniereBaisseJour = etat.temps.jour;
      etat.corps.faim = clamp(etat.corps.faim + part * 18, 0, 100);
      etat.corps.fatigue = clamp(etat.corps.fatigue + part * 22, 0, 100);
      etat.corps.energie = clamp(etat.corps.energie - part * 12, 0, 100);
      etat.souvenirs.forEach(function (s) {
        if (s.niveau >= 10) return;
        var age = etat.temps.jour - (s.dernierRappelJour || s.creeJour || 0);
        if (age > 1) s.niveau = clamp(s.niveau - part / (8 + s.niveau * 9), 0, 10);
        appliquerRegleTag(s);
      });
      Object.keys(etat.avatarPetitCerveau.etatsActifs).forEach(function (cle) {
        var actif = etat.avatarPetitCerveau.etatsActifs[cle];
        actif.charge = clamp(actif.charge - part * 9, 0, 100);
      });
      if (part >= 0.99) {
        etat.sommeil.dort = true;
        etat.sommeil.minutesAujourdhui = 480;
        consolidations.push(consolider(etat, options));
        reves.push(rever(etat, options).reve);
        etat.sommeil.dort = false;
        etat.corps.fatigue = clamp(etat.corps.fatigue - 55, 0, 100);
        etat.corps.energie = clamp(etat.corps.energie + 38, 0, 100);
      }
    }
    for (var i = 0; i < joursEntiers; i++) avancerUnJour(1);
    if (fraction > 0) avancerUnJour(fraction);
    etat.temps.minute = Math.floor((etat.temps.minute + jours * 1440) % 1440);
    etat.temps.dernierAvancementISO = maintenantISO(options);
    journaliser(etat, "rattrapage", jours + " jour(s) simules, sommeil et consolidation inclus", options);
    return { jours: jours, reves: reves, consolidations: consolidations, culpabilite: clone(etat.culpabilite), temps: clone(etat.temps) };
  }
  function discuter(etatA, etatB, sujet, options) {
    assurerEtat(etatA); assurerEtat(etatB);
    var prefA = concepts(sujet).reduce(function (a, c) { return a + (etatA.apprentissage.preferences[c] || 0); }, 0);
    var prefB = concepts(sujet).reduce(function (a, c) { return a + (etatB.apprentissage.preferences[c] || 0); }, 0);
    var accord = Math.abs(prefA - prefB) < 0.45;
    var decision = accord ? "accord" : "compromis apres desaccord";
    var cycleA = vivre(etatA, { texte: "Discussion avec " + etatB.description.nom + " sur " + sujet, source: "vecu", interlocuteur: etatB.description.nom, actionProposee: accord ? "exprimer un accord" : "chercher un compromis" },
      Object.assign({}, options || {}, { consequence: { description: decision, reussite: accord ? 0.78 : 0.64 } }));
    var cycleB = vivre(etatB, { texte: "Discussion avec " + etatA.description.nom + " sur " + sujet, source: "vecu", interlocuteur: etatA.description.nom, actionProposee: accord ? "exprimer un accord" : "chercher un compromis" },
      Object.assign({}, options || {}, { consequence: { description: decision, reussite: accord ? 0.78 : 0.64 } }));
    var discussion = { sujet: sujet, accord: accord, decision: decision, reconciliation: true, jour: etatA.temps.jour };
    etatA.social.discussions.push(clone(discussion)); etatB.social.discussions.push(clone(discussion));
    etatA.social.relations[etatB.description.nom] = { confiance: clamp(((etatA.social.relations[etatB.description.nom] || {}).confiance || 0.5) + (accord ? 0.04 : 0.015), 0, 1) };
    etatB.social.relations[etatA.description.nom] = { confiance: clamp(((etatB.social.relations[etatA.description.nom] || {}).confiance || 0.5) + (accord ? 0.04 : 0.015), 0, 1) };
    return { discussion: discussion, cycleA: cycleA, cycleB: cycleB, memoiresSeparees: true };
  }
  function preparerNaissance(etat, descriptionEnfant, autreParent, options) {
    assurerEtat(etat);
    var pourcentage = 5 + Math.floor(aleatoireDeterministe(etat, "naissance") * 91);
    var proposition = {
      id: "naissance-" + hashTexte(etat.id + ":" + etat.compteurEvenements + ":" + pourcentage),
      pourcentage: pourcentage, description: descriptionNormalisee(descriptionEnfant || {}),
      autreParent: autreParent ? autreParent.description.nom : null, confirmationRequise: true, jour: etat.temps.jour
    };
    etat.naissance.proposition = proposition;
    journaliser(etat, "naissance", "proposition " + pourcentage + "% en attente de confirmation explicite", options);
    return clone(proposition);
  }
  function confirmerNaissance(etat, proposition, confirmationExplicite, autreParent, options) {
    assurerEtat(etat);
    if (!confirmationExplicite) return { refusee: true, raison: "confirmation explicite requise" };
    proposition = proposition || etat.naissance.proposition;
    if (!proposition) return { refusee: true, raison: "aucune proposition" };
    var tirage = aleatoireDeterministe(etat, "naissance-confirmation:" + proposition.id) * 100;
    if (tirage > proposition.pourcentage) return { refusee: true, raison: "tirage deterministe superieur au pourcentage propose", tirage: arrondir(tirage, 2) };
    var facilites = {};
    [etat, autreParent].filter(Boolean).forEach(function (parent) {
      Object.keys(parent.apprentissage.competences).forEach(function (k) {
        facilites[k] = clamp(Math.max(facilites[k] || 0, parent.apprentissage.competences[k] * 0.5), 0, 1);
      });
    });
    var desc = clone(proposition.description);
    desc.facilitesHeritees = facilites;
    desc.age = 0;
    var enfant = etatInitial(desc, { graine: proposition.id });
    etat.naissance.proposition = null;
    journaliser(etat, "naissance", "enfant cree avec facilites heritees, sans souvenirs des parents", options);
    return { refusee: false, enfant: enfant, facilitesHeritees: facilites, souvenirsHerites: 0 };
  }
  function arbitrerContradiction(souvenir, options) {
    options = options || {};
    var a = souvenir.representations.petitCerveau, b = souvenir.representations.subconscient;
    var ecart = Math.abs(a.force - b.force);
    var methode = ecart > 0.08 ? "force-des-representations" : (options.preuveNouvelle ? "preuve-nouvelle" : (options.demandeExterieure ? "demande-exterieure" : "arbitrage-interne"));
    return {
      conserveLesDeux: true, methode: methode,
      interpretationRetenue: a.force >= b.force ? a.valence : b.valence,
      provenance: clone(souvenir.representations), souvenirReecrit: false
    };
  }
  function reparerCulpabilite(etat, action, options) {
    assurerEtat(etat);
    var avant = etat.culpabilite.valeur;
    var resultat = vivre(etat, { texte: "Reparation : " + action, source: "vecu", actionProposee: action },
      Object.assign({}, options || {}, { consequence: { description: "reparation accomplie et consequence observee", reussite: 0.82 } }));
    return { avant: avant, apres: etat.culpabilite.valeur, baisse: arrondir(avant - etat.culpabilite.valeur, 3), cycle: resultat };
  }
  function repondre(etat, message, options) {
    assurerEtat(etat);
    var norm = normaliser(message);
    var preparation = preparerExperience(etat, { texte: message, source: "vecu", actionProposee: "repondre" }, options);
    var reponse;
    if (/qui es tu|ton nom|comment tu t appelles/.test(norm)) reponse = "Je suis " + etat.description.nom + ".";
    else if (/quel age|ton age/.test(norm)) reponse = "J ai " + Math.floor(etat.temps.ageAnnees) + " ans.";
    else if (/\bou\b/.test(norm) && norm.indexOf("?") >= 0 || / ou /.test(" " + norm + " ")) {
      var parties = texte(message).split(/\bou\b/i).map(function (p) { return p.replace(/[?]/g, "").trim(); }).filter(Boolean);
      if (parties.length >= 2) {
        var scores = parties.map(function (p) { return concepts(p).reduce(function (a, c) { return a + (etat.apprentissage.preferences[c] || 0); }, 0); });
        reponse = "Je choisis " + parties[scores[0] >= scores[1] ? 0 : 1] + ", selon mes preferences apprises et mon etat actuel.";
      }
    }
    if (!reponse) {
      var rappels = chercherSouvenirs(etat, message, { source: "vecu", limite: 1 });
      if (/souviens|vecu|passe|hier/.test(norm)) {
        reponse = rappels.length ? "Je me souviens de ceci, que j ai vecu : " + rappels[0].souvenir.resume : "Je n ai pas de souvenir vecu de cela ; je ne vais pas l inventer.";
      } else if (rappels.length && rappels[0].similarite >= 0.35) {
        reponse = "Cela me rappelle ce que j ai vecu : " + rappels[0].souvenir.resume + " Mon objectif actuel est " + preparation.objectifs.retenu.texte + ".";
      } else {
        reponse = "Je te lis. Mon ressenti dominant est " + preparation.reaction.emotion + ", et mon objectif actuel est " + preparation.objectifs.retenu.texte + ".";
      }
    }
    var cycle = accomplirExperience(etat, preparation, "repondre : " + reponse, { description: "reponse envoyee et consequence conversationnelle a observer", reussite: 0.66 }, options);
    return { reponse: reponse, cycle: cycle };
  }
  function indicateurs(etat) {
    assurerEtat(etat);
    var zones = etat.mondeInterieur.zones;
    var charges = [zones.memoire.charge, zones.projection.charge, zones.miroir.charge];
    var sourcesDistinctes = SOURCES.filter(function (s) { return etat.souvenirs.some(function (x) { return x.source === s; }); }).length;
    var apprentissageTotal = etat.apprentissage.conscient.experiences + etat.apprentissage.subconscient.experiences + etat.apprentissage.petitCerveau.experiences;
    return {
      note: "Indicateurs fonctionnels observables seulement ; aucune preuve d experience subjective reelle, aucun pourcentage de vraie conscience.",
      boucle: {
        evenements: etat.compteurEvenements, souvenirs: etat.souvenirs.length,
        etapesJournalisees: etat.journal.length, simultaneiteMondeVirtuel: etat.mondeInterieur.simultaneAuVecu
      },
      zones: {
        charges: { memoire: zones.memoire.charge, projection: zones.projection.charge, miroir: zones.miroir.charge },
        differenciation: arrondir(Math.max.apply(null, charges) - Math.min.apply(null, charges), 2)
      },
      avatar: {
        controleParConscient: etat.avatarPetitCerveau.controleParConscient,
        interruptionsConscient: etat.avatarPetitCerveau.interruptionsConscient,
        modulationsPendantEnregistrement: etat.avatarPetitCerveau.modulationsPendantEnregistrement,
        reconstructions: etat.avatarPetitCerveau.reconstructions
      },
      sources: { distinctes: sourcesDistinctes, compteurs: clone(etat.sources) },
      apprentissage: { experiencesTroisZones: apprentissageTotal, preferences: Object.keys(etat.apprentissage.preferences).length },
      attention: { capacite: etat.attention.capacite, contenusActuels: etat.attention.contenus.length },
      predictions: { total: etat.predictions.length, verifiees: etat.predictions.filter(function (p) { return p.statut === "verifiee"; }).length },
      sommeil: { reves: etat.sommeil.reves.length, consolidations: etat.sommeil.consolidations },
      sens: couvertureSens(etat),
      culpabilite: clone(etat.culpabilite)
    };
  }
  function ablation(etat, mecanisme) {
    var copie = clone(etat);
    if (mecanisme === "zones") {
      copie.mondeInterieur.zones.memoire.charge = copie.mondeInterieur.zones.projection.charge = copie.mondeInterieur.zones.miroir.charge = 50;
    } else if (mecanisme === "avatar") {
      copie.avatarPetitCerveau.controleParConscient = false;
      copie.avatarPetitCerveau.modulationsPendantEnregistrement = 0;
      copie.avatarPetitCerveau.reconstructions = 0;
    } else if (mecanisme === "sources") {
      copie.souvenirs.forEach(function (s) { s.source = "vecu"; });
      copie.sources = { vecu: copie.souvenirs.length, imagine: 0, reve: 0, "information-recue": 0 };
    } else if (mecanisme === "apprentissage") {
      copie.apprentissage.conscient.experiences = copie.apprentissage.subconscient.experiences = copie.apprentissage.petitCerveau.experiences = 0;
      copie.apprentissage.preferences = {};
    }
    return indicateurs(copie);
  }
  function exporterEtat(etat) {
    assurerEtat(etat);
    var contenu = JSON.stringify(etat);
    return JSON.stringify({ format: "boucle-fonctionnelle", version: VERSION, sommeControle: hashTexte(contenu), etat: etat });
  }
  function importerEtat(texteExporte) {
    var paquet = typeof texteExporte === "string" ? JSON.parse(texteExporte) : clone(texteExporte);
    if (!paquet || paquet.format !== "boucle-fonctionnelle" || !paquet.etat) throw new Error("format d etat inconnu");
    var contenu = JSON.stringify(paquet.etat);
    if (hashTexte(contenu) !== paquet.sommeControle) throw new Error("somme de controle invalide");
    return assurerEtat(clone(paquet.etat));
  }
  function etatCanonique(etat) {
    function trier(v) {
      if (Array.isArray(v)) return v.map(trier);
      if (v && typeof v === "object") {
        var out = {}; Object.keys(v).sort().forEach(function (k) { out[k] = trier(v[k]); }); return out;
      }
      return typeof v === "number" ? arrondir(v, 9) : v;
    }
    return JSON.stringify(trier(etat));
  }

  return {
    VERSION: VERSION, SOURCES: SOURCES, EMOTIONS: EMOTIONS, REGLES_MORALES: REGLES_MORALES,
    creerEtat: etatInitial, assurerEtat: assurerEtat, evaluerMorale: evaluerMorale,
    percevoir: percevoir, preparerExperience: preparerExperience, accomplirExperience: accomplirExperience,
    vivre: vivre, imaginer: imaginer, recevoirInformation: recevoirInformation, rever: rever,
    chercherSouvenirs: chercherSouvenirs, repenser: repenser, consolider: consolider,
    avancerTemps: avancerTemps, discuter: discuter, preparerNaissance: preparerNaissance,
    confirmerNaissance: confirmerNaissance, arbitrerContradiction: arbitrerContradiction,
    reparerCulpabilite: reparerCulpabilite, controlerAvatar: controlerAvatar, repondre: repondre,
    indicateurs: indicateurs, ablation: ablation, exporterEtat: exporterEtat, importerEtat: importerEtat,
    SENS_CANONIQUES: SENS_CANONIQUES, lireSens: lireSens, ecrireSens: ecrireSens,
    listerSens: listerSens, couvertureSens: couvertureSens, migrerSens: migrerSens,
    etatCanonique: etatCanonique, appliquerRegleTag: appliquerRegleTag, concepts: concepts, similarite: similarite
  };
});

(() => {
"use strict";
const PLUGIN = "ConscienceArtificielle";
const params = (typeof PluginManager !== "undefined")
  ? PluginManager.parameters(PLUGIN) : {};
const Boucle = globalThis.BoucleFonctionnelle;

class ConscienceRPG {
  constructor(description = {}) {
    this.nom = description.nom || params.NomPersonnage || "Nora";
    this.etat = Boucle.creerEtat({ nom: this.nom,
      genre: description.genre || "femme", age: description.age || 29,
      aspiration: description.aspiration || "explorer ce monde" });
  }
  _capteurs() {
    // Capteurs natifs RPG Maker MZ (API du moteur seulement) traduits en
    // sens canoniques ; le reste est une entree hote documentee
    // (ecrireSens) car RPG Maker n'a ni faim, ni douleur, ni equilibre.
    const c = {};
    if (typeof $gameMap !== "undefined" && $gameMap) {
      const nomCarte = $gameMap.displayName ? $gameMap.displayName() : "";
      c.vue = { valeur: nomCarte, intensite: nomCarte ? 0.8 : 0.2, source: "vecu" };
    }
    if (typeof $gamePlayer !== "undefined" && $gamePlayer) {
      c.proprioception = { valeur: "x=" + $gamePlayer.x + ",y=" + $gamePlayer.y,
        intensite: 0.95, source: "vecu" };
      c.kinesthesie = { valeur: $gamePlayer.isMoving && $gamePlayer.isMoving() ? "en mouvement" : "immobile",
        intensite: $gamePlayer.isMoving && $gamePlayer.isMoving() ? 0.7 : 0.1, source: "vecu" };
      c["agence-corps"] = { valeur: "controle du personnage joueur", intensite: 0.9, source: "vecu" };
    }
    if (typeof $gameParty !== "undefined" && $gameParty && $gameParty.leader) {
      const chef = $gameParty.leader();
      if (chef && chef.mhp) { // vie du chef d'equipe -> energie/douleur
        const ratio = Math.max(0, Math.min(1, chef.hp / chef.mhp));
        c["energie-glycemie"] = { valeur: ratio, intensite: ratio, source: "vecu" };
        if (ratio < 0.5) c["douleur-mecanique"] = { valeur: "vie basse", intensite: 1 - ratio, source: "vecu" };
      }
    }
    return c;
  }
  lireSens(cle) { return Boucle.lireSens(this.etat, cle); }
  ecrireSens(cle, valeur, intensite, source, fiabilite) {
    return Boucle.ecrireSens(this.etat, cle, valeur, intensite, source, fiabilite);
  }
  listerSens() { return Boucle.listerSens(this.etat); }
  couvertureSens() { return Boucle.couvertureSens(this.etat); }
  vivreEvenement(texte, actionProposee = "") {
    return Boucle.vivre(this.etat, { texte, source: "vecu",
      actionProposee, capteurs: this._capteurs() });
  }
  imaginer(texte) { return Boucle.imaginer(this.etat, texte); }
  recevoirInformation(texte) { return Boucle.recevoirInformation(this.etat, texte); }
  rever() { return Boucle.rever(this.etat); }
  consolider() { return Boucle.consolider(this.etat); }
  avancerTemps(jours) { return Boucle.avancerTemps(this.etat, jours); }
  indicateurs() { return Boucle.indicateurs(this.etat); }
  reparerCulpabilite(action) { return Boucle.reparerCulpabilite(this.etat, action); }
  parler(message) {
    this.vivreEvenement("Le joueur me dit : " + message, "répondre au joueur");
    const r = Boucle.repondre(this.etat, message);
    const texte = r.texte || r.reponse || "";
    if (typeof $gameMessage !== "undefined" && $gameMessage) $gameMessage.add(texte);
    return texte;
  }
  exporterEtat() { return Boucle.exporterEtat(this.etat); }
  restaurerEtat(texte) {
    try {
      const r = Boucle.importerEtat(texte);
      if (r && !r.erreur) { this.etat = r.etat || r; return true; }
    } catch (e) { /* altération refusée par la somme de contrôle */ }
    return false;
  }
}

const conscience = new ConscienceRPG();
globalThis.$conscience = conscience;
globalThis.ConscienceRPG = ConscienceRPG;

if (typeof PluginManager !== "undefined" && PluginManager.registerCommand) {
  PluginManager.registerCommand(PLUGIN, "Parler", args => conscience.parler(args.message || ""));
  PluginManager.registerCommand(PLUGIN, "Vivre", args => conscience.vivreEvenement(args.texte || ""));
  PluginManager.registerCommand(PLUGIN, "Imaginer", args => conscience.imaginer(args.texte || ""));
  PluginManager.registerCommand(PLUGIN, "Recevoir", args => conscience.recevoirInformation(args.texte || ""));
  PluginManager.registerCommand(PLUGIN, "Rever", () => { conscience.rever(); conscience.consolider(); });
  PluginManager.registerCommand(PLUGIN, "Indicateurs", () => console.log(conscience.indicateurs()));
  PluginManager.registerCommand(PLUGIN, "Sens", () => console.log(conscience.couvertureSens(), conscience.listerSens()));
}
// Sauvegarde RPG Maker : l'état exact voyage dans le fichier de partie.
if (typeof DataManager !== "undefined" && DataManager.makeSaveContents) {
  const _make = DataManager.makeSaveContents;
  DataManager.makeSaveContents = function () {
    const contents = _make.call(this);
    contents.conscienceEtat = conscience.exporterEtat();
    return contents;
  };
  const _extract = DataManager.extractSaveContents;
  DataManager.extractSaveContents = function (contents) {
    _extract.call(this, contents);
    if (contents.conscienceEtat) conscience.restaurerEtat(contents.conscienceEtat);
  };
}
})();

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
