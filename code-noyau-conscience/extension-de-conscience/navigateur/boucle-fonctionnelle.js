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

  /* Les 30 sens du personnage/avatar (demande de Scientia, 2026-12-18).
   * Categories : recepteurs-externes, proprio-vestibulaire, interoception,
   * perception-integree. Chaque sens : { valeur, intensite 0..1,
   * fiabilite 0..1, seuil 0..1, adaptation 0..1, source
   * vecu/imagine/reve/information-recue, categorie }. L'ancien capteur
   * unique « interoception » est conserve comme alias herite agrege
   * documente, jamais compte dans les 30, valeur jamais ecrasee.
   * Migration ajout seulement depuis les 8 sens d'origine. Variables
   * fonctionnelles du modele, pas des mesures d'un corps reel. */
  var SENS_30 = [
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
    { cle: "agence-corps", categorie: "perception-integree", valeur: 1, intensite: 1, fiabilite: 0.9, seuil: 0.2, adaptation: 0.2 }
  ];
  var CATEGORIES_SENS = ["recepteurs-externes", "proprio-vestibulaire", "interoception", "perception-integree"];
  var SENS_PAR_CLE = {};
  SENS_30.forEach(function (x) { SENS_PAR_CLE[x.cle] = x; });
  function bornerSens(v, defaut) { var n = Number(v); return isFinite(n) ? clamp(n, 0, 1) : defaut; }
  function sourceSensValide(source) {
    var s = normaliser(source == null ? "vecu" : source).replace(/\s+/g, "-");
    if (SOURCES.indexOf(s) < 0) throw new Error("source de sens invalide : " + source + " (vecu, imagine, reve ou information-recue)");
    return s;
  }
  function sensParDefaut() {
    var capteurs = {};
    SENS_30.forEach(function (x) {
      capteurs[x.cle] = { valeur: clone(x.valeur), intensite: x.intensite, fiabilite: x.fiabilite,
        seuil: x.seuil, adaptation: x.adaptation, source: "vecu", categorie: x.categorie };
    });
    capteurs.interoception = { valeur: null, intensite: 0, fiabilite: 0.85, seuil: 0.2, adaptation: 0.25,
      source: "vecu", categorie: "interoception", aliasHerite: true, compteDansLes30: false,
      note: "alias herite agrege des anciens 8 sens, non compte dans les 30 sens",
      agrege: SENS_30.filter(function (x) { return x.categorie === "interoception"; }).map(function (x) { return x.cle; }) };
    return capteurs;
  }
  function migrerSens(etat) {
    if (!etat || typeof etat !== "object") throw new Error("migrerSens : etat manquant");
    if (!etat.corps || typeof etat.corps !== "object") etat.corps = {};
    if (!etat.corps.capteurs || typeof etat.corps.capteurs !== "object") etat.corps.capteurs = {};
    var capteurs = etat.corps.capteurs, defauts = sensParDefaut(), ajoutes = 0;
    SENS_30.forEach(function (x) {
      var actuel = capteurs[x.cle];
      if (!actuel || typeof actuel !== "object") {
        capteurs[x.cle] = defauts[x.cle]; ajoutes += 1;
        if (x.cle === "faim" && typeof etat.corps.faim === "number") capteurs[x.cle].valeur = capteurs[x.cle].intensite = bornerSens(etat.corps.faim / 100, 0.25);
        if (x.cle === "fatigue" && typeof etat.corps.fatigue === "number") capteurs[x.cle].valeur = capteurs[x.cle].intensite = bornerSens(etat.corps.fatigue / 100, 0.2);
        if (x.cle === "energie-glycemie" && typeof etat.corps.energie === "number") capteurs[x.cle].valeur = capteurs[x.cle].intensite = bornerSens(etat.corps.energie / 100, 0.8);
      } else {
        if (!("valeur" in actuel)) actuel.valeur = clone(x.valeur);
        if (typeof actuel.intensite !== "number") actuel.intensite = typeof actuel.valeur === "number" ? bornerSens(actuel.valeur, x.intensite) : x.intensite;
        if (typeof actuel.fiabilite !== "number") actuel.fiabilite = x.fiabilite;
        if (typeof actuel.seuil !== "number") actuel.seuil = x.seuil;
        if (typeof actuel.adaptation !== "number") actuel.adaptation = x.adaptation;
        if (SOURCES.indexOf(actuel.source) < 0) actuel.source = "vecu";
        actuel.categorie = x.categorie;
        actuel.intensite = bornerSens(actuel.intensite, x.intensite);
        actuel.fiabilite = bornerSens(actuel.fiabilite, x.fiabilite);
        actuel.seuil = bornerSens(actuel.seuil, x.seuil);
        actuel.adaptation = bornerSens(actuel.adaptation, x.adaptation);
      }
    });
    var alias = capteurs.interoception;
    if (!alias || typeof alias !== "object") capteurs.interoception = defauts.interoception;
    else {
      if (!("valeur" in alias)) alias.valeur = null;
      if (typeof alias.fiabilite !== "number") alias.fiabilite = 0.85;
      if (typeof alias.intensite !== "number") alias.intensite = 0;
      if (typeof alias.seuil !== "number") alias.seuil = 0.2;
      if (typeof alias.adaptation !== "number") alias.adaptation = 0.25;
      if (SOURCES.indexOf(alias.source) < 0) alias.source = "vecu";
      alias.categorie = "interoception"; alias.aliasHerite = true; alias.compteDansLes30 = false;
      if (!alias.note) alias.note = defauts.interoception.note;
      if (!Array.isArray(alias.agrege)) alias.agrege = defauts.interoception.agrege;
    }
    return { ajoutes: ajoutes, couverture: couvertureSens(etat) };
  }
  function couvertureSens(etat) {
    var capteurs = (etat && etat.corps && etat.corps.capteurs) || {};
    var champs = ["valeur", "intensite", "fiabilite", "seuil", "adaptation", "source", "categorie"];
    var manquants = [], incomplets = [], parCategorie = {}, presents = 0, complets = 0;
    CATEGORIES_SENS.forEach(function (cat) { parCategorie[cat] = { presents: 0, total: 0 }; });
    SENS_30.forEach(function (x) {
      parCategorie[x.categorie].total += 1;
      var actuel = capteurs[x.cle];
      if (!actuel || typeof actuel !== "object") { manquants.push(x.cle); return; }
      presents += 1; parCategorie[x.categorie].presents += 1;
      var ok = champs.every(function (c) { return c in actuel; }) &&
        ["intensite", "fiabilite", "seuil", "adaptation"].every(function (c) {
          return typeof actuel[c] === "number" && actuel[c] >= 0 && actuel[c] <= 1;
        }) && SOURCES.indexOf(actuel.source) >= 0 && actuel.categorie === x.categorie;
      if (ok) complets += 1; else incomplets.push(x.cle);
    });
    return { presents: presents, complets: complets, total: 30, couverture: complets + "/30",
      manquants: manquants, incomplets: incomplets, parCategorie: parCategorie,
      aliasInteroception: { present: !!(capteurs.interoception && typeof capteurs.interoception === "object"),
        compteDansLes30: false, note: "alias herite agrege, documente, jamais compte dans les 30 sens" } };
  }
  function lireSens(etat, cle) {
    migrerSens(etat);
    if (cle == null) {
      var sens = {};
      SENS_30.forEach(function (x) { sens[x.cle] = clone(etat.corps.capteurs[x.cle]); });
      return { sens: sens, aliasInteroception: clone(etat.corps.capteurs.interoception), couverture: couvertureSens(etat) };
    }
    if (cle === "interoception") return clone(etat.corps.capteurs.interoception);
    if (!SENS_PAR_CLE[cle]) throw new Error("sens inconnu : " + cle);
    return clone(etat.corps.capteurs[cle]);
  }
  function ecrireSens(etat, cle, entree, options) {
    migrerSens(etat); options = options || {};
    var capteurs = etat.corps.capteurs;
    if (cle === "interoception") {
      var alias = capteurs.interoception;
      if (entree && typeof entree === "object") {
        if ("valeur" in entree) alias.valeur = clone(entree.valeur);
        ["intensite", "fiabilite", "seuil", "adaptation"].forEach(function (c) {
          if (typeof entree[c] === "number") alias[c] = bornerSens(entree[c], alias[c]);
        });
        if (entree.source != null) alias.source = sourceSensValide(entree.source);
      } else alias.valeur = clone(entree);
      return { sens: clone(alias), aliasHerite: true, effets: appliquerEffetsSens(etat), couverture: couvertureSens(etat) };
    }
    var def = SENS_PAR_CLE[cle];
    if (!def) throw new Error("sens inconnu : " + cle);
    var sens = capteurs[cle];
    if (entree && typeof entree === "object" && !Array.isArray(entree)) {
      if ("valeur" in entree) {
        sens.valeur = clone(entree.valeur);
        if (typeof entree.valeur === "number" && typeof entree.intensite !== "number") sens.intensite = bornerSens(entree.valeur, sens.intensite);
      }
      ["intensite", "fiabilite", "seuil", "adaptation"].forEach(function (c) {
        if (typeof entree[c] === "number") sens[c] = bornerSens(entree[c], sens[c]);
      });
      if (entree.source != null) sens.source = sourceSensValide(entree.source);
    } else {
      sens.valeur = clone(entree);
      if (typeof entree === "number") sens.intensite = bornerSens(entree, sens.intensite);
    }
    if (options.source != null) sens.source = sourceSensValide(options.source);
    if (typeof options.intensite === "number") sens.intensite = bornerSens(options.intensite, sens.intensite);
    sens.categorie = def.categorie;
    if (options.adapter !== false && sens.intensite > sens.seuil) {
      sens.adaptation = Math.min(0.95, sens.adaptation + 0.02 * sens.intensite);
    }
    if (cle === "faim") etat.corps.faim = Math.round(sens.intensite * 100);
    if (cle === "fatigue") etat.corps.fatigue = Math.round(sens.intensite * 100);
    if (cle === "energie-glycemie") etat.corps.energie = Math.round(sens.intensite * 100);
    if (cle.indexOf("douleur-") === 0) {
      etat.corps.douleur = Math.round(100 * Math.max(capteurs["douleur-mecanique"].intensite,
        capteurs["douleur-thermique"].intensite, capteurs["douleur-chimique"].intensite));
    }
    return { sens: clone(sens), effets: appliquerEffetsSens(etat), couverture: couvertureSens(etat) };
  }
  function niveauSens(sens) { return typeof sens.valeur === "number" ? bornerSens(sens.valeur, sens.intensite) : sens.intensite; }
  function intensiteEffectiveSens(sens) {
    var base = sens.intensite < sens.seuil ? sens.intensite * 0.25 : sens.intensite;
    return base * (1 - sens.adaptation * 0.5) * (0.5 + sens.fiabilite * 0.5);
  }
  function appliquerEffetsSens(etat) {
    migrerSens(etat);
    var capteurs = etat.corps.capteurs;
    function eff(cle) { return intensiteEffectiveSens(capteurs[cle]); }
    var declencheurs = [], objectifs = [];
    function ajouterObjectif(texteObjectif, priorite, sens) {
      objectifs.push({ texte: texteObjectif, priorite: priorite, sourceSens: sens, horizon: "corps" });
      declencheurs.push(sens);
    }
    var douleur = Math.max(eff("douleur-mecanique"), eff("douleur-thermique"), eff("douleur-chimique"));
    var souffrance = Math.min(60, 45 * douleur + 25 * eff("demangeaison") + 30 * eff("nausee"));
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
    var prudent = niveauSens(capteurs.equilibre) < 0.45 || niveauSens(capteurs.proprioception) < 0.45;
    if (prudent) ajouterObjectif("stabiliser sa posture et se deplacer prudemment", 78, "equilibre");
    var deviation = Math.max(Math.abs(niveauSens(capteurs.respiration) - 0.5) * 2,
      Math.abs(niveauSens(capteurs["rythme-cardiaque"]) - 0.5) * 2,
      Math.max(0, capteurs["tension-viscerale"].intensite - 0.35));
    var anxiete = Math.min(45, 40 * deviation);
    var calme = deviation < 0.25 ? 10 * (1 - deviation / 0.25) : 0;
    var agence = niveauSens(capteurs["agence-corps"]);
    var attribution = agence >= 0.6 ? "soi" : (agence >= 0.35 ? "incertaine" : "dissociee");
    var precedent = etat.corps.effetsSens || { souffranceAjoutee: 0, anxieteAjoutee: 0, calmeAjoute: 0 };
    if (!etat.motifs || typeof etat.motifs !== "object") etat.motifs = { souffrance: 10 };
    etat.motifs.souffrance = clamp((etat.motifs.souffrance || 0) + souffrance - (precedent.souffranceAjoutee || 0), 0, 100);
    if (!etat.emotions || typeof etat.emotions !== "object") etat.emotions = {};
    function ajusterEmotion(nom, delta) {
      var e = etat.emotions[nom];
      if (e && typeof e === "object") e.intensite = clamp((e.intensite || 0) + delta, 0, 100);
      else if (typeof e === "number") etat.emotions[nom] = clamp(e + delta, 0, 100);
      else etat.emotions[nom] = { intensite: clamp(delta, 0, 100), cause: "sens corporels", depuis: null };
    }
    ajusterEmotion("anxiete", anxiete - (precedent.anxieteAjoutee || 0));
    ajusterEmotion("calme", calme - (precedent.calmeAjoute || 0));
    if (!Array.isArray(etat.objectifs)) etat.objectifs = [];
    etat.objectifs = etat.objectifs.filter(function (o) { return !(o && typeof o === "object" && o.sourceSens); });
    objectifs.forEach(function (o) { etat.objectifs.push(o); });
    etat.corps.posturePrudente = prudent;
    etat.corps.deplacementPrudent = prudent;
    if (!etat.corps.schema || typeof etat.corps.schema !== "object") etat.corps.schema = {};
    etat.corps.schema.proprietaire = agence >= 0.35 ? "soi" : "incertain";
    if (!etat.avatarPetitCerveau || typeof etat.avatarPetitCerveau !== "object") etat.avatarPetitCerveau = {};
    etat.avatarPetitCerveau.attributionCorps = attribution;
    etat.avatarPetitCerveau.posturePrudente = prudent;
    var effets = { souffranceAjoutee: arrondir(souffrance, 2), anxieteAjoutee: arrondir(anxiete, 2),
      calmeAjoute: arrondir(calme, 2), objectifs: objectifs, posturePrudente: prudent,
      deplacementPrudent: prudent, attributionCorps: attribution, agenceCorps: agence,
      sensDeclencheurs: declencheurs, couverture: couvertureSens(etat).couverture };
    etat.corps.effetsSens = effets;
    return clone(effets);
  }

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
        capteurs: sensParDefaut(),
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
    migrerSens(etat);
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
    var capteurs = Object.assign({}, evenement.capteurs || {}, evenement.sens || {});
    Object.keys(capteurs).forEach(function (nom) {
      if (SENS_PAR_CLE[nom] || nom === "interoception") {
        ecrireSens(etat, nom, capteurs[nom], { source: evenement.source || "vecu" });
      }
    });
    var effetsSens = appliquerEffetsSens(etat);
    if (evenement.lieu) etat.corps.lieu = texte(evenement.lieu);
    if (evenement.position) etat.corps.position = clone(evenement.position);
    ["energie", "faim", "fatigue", "douleur"].forEach(function (k) {
      if (evenement[k] != null) etat.corps[k] = clamp(evenement[k], 0, 100);
    });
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
    effetsSens.sensDeclencheurs.forEach(function (cle) { ajouter("sens", cle, 70); });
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
      capteurs: clone(etat.corps.capteurs), sens: lireSens(etat), effetsSens: effetsSens,
      lieu: etat.corps.lieu, attention: clone(retenus),
      capaciteAttention: etat.attention.capacite, surprises: surprises,
      fiabiliteMoyenne: arrondir(SENS_30.reduce(function (a, x) { return a + etat.corps.capteurs[x.cle].fiabilite; }, 0) / 30, 4)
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
      attribution: etat.avatarPetitCerveau.attributionCorps === "dissociee" ? "attribution du corps dissociee" : "c est moi qui vis cela",
      attributionCorps: etat.avatarPetitCerveau.attributionCorps || "soi",
      posturePrudente: !!etat.corps.posturePrudente, sourceEvenement: sourceNormalisee(evenement.source),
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
    var objectifSens = (etat.objectifs || []).filter(function (o) { return o && o.sourceSens; })
      .sort(function (a, b) { return (b.priorite || 0) - (a.priorite || 0); })[0];
    if (objectifSens && objectifSens.priorite > petit.priorite) {
      petit = { cerveau: "petit-cerveau", texte: objectifSens.texte, priorite: objectifSens.priorite, horizon: "corps", sourceSens: objectifSens.sourceSens };
    }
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
      sens: { couverture: couvertureSens(etat), effets: clone(etat.corps.effetsSens || null),
        posturePrudente: !!etat.corps.posturePrudente, attributionCorps: etat.avatarPetitCerveau.attributionCorps || "soi" },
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
    SENS_30: SENS_30, CATEGORIES_SENS: CATEGORIES_SENS, sensParDefaut: sensParDefaut,
    migrerSens: migrerSens, lireSens: lireSens, ecrireSens: ecrireSens,
    couvertureSens: couvertureSens, appliquerEffetsSens: appliquerEffetsSens,
    creerEtat: etatInitial, assurerEtat: assurerEtat, evaluerMorale: evaluerMorale,
    percevoir: percevoir, preparerExperience: preparerExperience, accomplirExperience: accomplirExperience,
    vivre: vivre, imaginer: imaginer, recevoirInformation: recevoirInformation, rever: rever,
    chercherSouvenirs: chercherSouvenirs, repenser: repenser, consolider: consolider,
    avancerTemps: avancerTemps, discuter: discuter, preparerNaissance: preparerNaissance,
    confirmerNaissance: confirmerNaissance, arbitrerContradiction: arbitrerContradiction,
    reparerCulpabilite: reparerCulpabilite, controlerAvatar: controlerAvatar, repondre: repondre,
    indicateurs: indicateurs, ablation: ablation, exporterEtat: exporterEtat, importerEtat: importerEtat,
    etatCanonique: etatCanonique, appliquerRegleTag: appliquerRegleTag, concepts: concepts, similarite: similarite
  };
});
