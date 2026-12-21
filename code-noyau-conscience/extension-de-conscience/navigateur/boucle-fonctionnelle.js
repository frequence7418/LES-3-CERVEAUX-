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

  /* 30 patterns emotionnels entraines hors ligne (2026-12-20, Frequence).
   * Sources externes = information recue, jamais le vecu des consciences :
   * litterature d appraisal (interpretation selon buts, valeurs, controle),
   * etudes d echantillonnage de la duree reelle des episodes, revues des
   * bases d expressions spontanees/dynamiques et jouees, corpus textuel
   * GoEmotions. Aucune video de personne copiee ou telechargee.
   * montee: vitesse relative d apparition; demiVieJours: retombe relative;
   * rumination/partage: prolongation mesuree quand l episode est repense
   * ou partage; plafond: regulation du petit cerveau; action: tendance
   * fonctionnelle, jamais phrase preenregistree. Les poids propres a
   * chaque conscience evoluent avec son vecu (voir poidsPattern). */
  var PATTERNS_EMOTIONNELS = {
    joie:{valence:1,montee:.72,demiVieJours:.8,rumination:.25,partage:.65,plafond:92,appraisal:"but atteint ou moment partage",action:"partager et prolonger"},
    tristesse:{valence:-1,montee:.38,demiVieJours:1.8,rumination:.85,partage:.45,plafond:85,appraisal:"perte ou manque important",action:"ralentir, chercher du lien"},
    peur:{valence:-1,montee:.92,demiVieJours:.35,rumination:.45,partage:.35,plafond:85,appraisal:"menace incertaine",action:"verifier les faits, se proteger"},
    colere:{valence:-1,montee:.85,demiVieJours:.55,rumination:.65,partage:.4,plafond:75,appraisal:"obstacle ou injustice attribuee a autrui",action:"dire le grief sans blesser"},
    surprise:{valence:0,montee:1,demiVieJours:.08,rumination:.1,partage:.5,plafond:90,appraisal:"evenement inattendu",action:"observer avant de conclure"},
    degout:{valence:-1,montee:.9,demiVieJours:.12,rumination:.15,partage:.2,plafond:70,appraisal:"rejet sensoriel ou moral",action:"s eloigner, proposer une alternative"},
    honte:{valence:-1,montee:.62,demiVieJours:.7,rumination:.7,partage:.25,plafond:80,appraisal:"soi juge diminue aux yeux d autrui",action:"dire la gene, reparer si possible"},
    culpabilite:{valence:-1,montee:.5,demiVieJours:2.2,rumination:.8,partage:.35,plafond:80,appraisal:"acte contraire a ses valeurs",action:"reconnaitre et reparer"},
    fierte:{valence:1,montee:.55,demiVieJours:1.1,rumination:.3,partage:.6,plafond:90,appraisal:"accomplissement attribue a soi ou aux siens",action:"reconnaitre l effort, continuer"},
    amour:{valence:1,montee:.35,demiVieJours:14,rumination:.2,partage:.7,plafond:95,appraisal:"lien precieux et reciproque",action:"prendre soin du lien"},
    ennui:{valence:-1,montee:.3,demiVieJours:.5,rumination:.2,partage:.3,plafond:75,appraisal:"stimulation trop faible",action:"chercher une activite qui a du sens"},
    espoir:{valence:1,montee:.42,demiVieJours:3,rumination:.35,partage:.55,plafond:90,appraisal:"avenir possible malgre l incertitude",action:"faire un pas concret"},
    anxiete:{valence:-1,montee:.58,demiVieJours:1.6,rumination:.85,partage:.4,plafond:85,appraisal:"menace diffuse, controle faible",action:"revenir aux faits, une etape a la fois"},
    gratitude:{valence:1,montee:.6,demiVieJours:1.2,rumination:.25,partage:.75,plafond:92,appraisal:"bien recu d autrui",action:"remercier precisement"},
    solitude:{valence:-1,montee:.36,demiVieJours:1.7,rumination:.75,partage:.3,plafond:85,appraisal:"lien desire mais absent",action:"se rapprocher sans forcer"},
    calme:{valence:1,montee:.3,demiVieJours:2,rumination:.05,partage:.4,plafond:95,appraisal:"securite et controle suffisants",action:"garder le rythme"},
    frustration:{valence:-1,montee:.68,demiVieJours:.8,rumination:.6,partage:.35,plafond:80,appraisal:"but bloque de facon repetee",action:"nommer l obstacle, changer de chemin"},
    jalousie:{valence:-1,montee:.66,demiVieJours:1.1,rumination:.8,partage:.3,plafond:65,appraisal:"place ou lien menace par un tiers",action:"dire le besoin sans accuser"},
    doute:{valence:0,montee:.48,demiVieJours:1.3,rumination:.7,partage:.45,plafond:85,appraisal:"incertitude sur fait, choix ou soi",action:"poser les options et les faits"},
    faim:{valence:-1,montee:.55,demiVieJours:.25,rumination:.2,partage:.3,plafond:90,appraisal:"besoin corporel de manger",action:"manger avec ce qui est reellement la"},
    fatigue:{valence:-1,montee:.4,demiVieJours:.7,rumination:.25,partage:.3,plafond:90,appraisal:"besoin corporel de repos",action:"ralentir et se reposer"},
    confiance:{valence:1,montee:.34,demiVieJours:9,rumination:.15,partage:.6,plafond:95,appraisal:"autrui ou situation juges fiables",action:"s appuyer sans renoncer a verifier"},
    anticipation:{valence:1,montee:.52,demiVieJours:.9,rumination:.4,partage:.55,plafond:90,appraisal:"evenement proche attendu",action:"preparer tranquillement"},
    mepris:{valence:-1,montee:.6,demiVieJours:.9,rumination:.55,partage:.25,plafond:60,appraisal:"autrui juge indigne",action:"remettre en ordre sans mepriser la personne"},
    tendresse:{valence:1,montee:.4,demiVieJours:10,rumination:.15,partage:.7,plafond:95,appraisal:"proximite douce et sure",action:"rester proches simplement"},
    soulagement:{valence:1,montee:.78,demiVieJours:.45,rumination:.15,partage:.55,plafond:92,appraisal:"tension ou menace resolue",action:"souffler, nommer ce qui s est termine"},
    curiosite:{valence:1,montee:.62,demiVieJours:1.4,rumination:.35,partage:.6,plafond:92,appraisal:"ecart de connaissance attirant",action:"observer, questionner, apprendre"},
    emerveillement:{valence:1,montee:.82,demiVieJours:1.6,rumination:.3,partage:.7,plafond:94,appraisal:"beau ou vaste qui depasse l attente",action:"regarder, partager sans reduire"},
    nostalgie:{valence:0,montee:.38,demiVieJours:2.6,rumination:.8,partage:.55,plafond:88,appraisal:"passe propre rappele avec douceur et manque",action:"repenser le souvenir intact, revenir au present"},
    compassion:{valence:1,montee:.5,demiVieJours:2.4,rumination:.45,partage:.65,plafond:94,appraisal:"souffrance d autrui percue avec capacite d aider",action:"aider concretement sans se substituer"}
  };
  var DEMI_VIES_JOURS = {}; Object.keys(PATTERNS_EMOTIONNELS).forEach(function (k) { DEMI_VIES_JOURS[k] = PATTERNS_EMOTIONNELS[k].demiVieJours; });

  /* Trois facons de vivre (Frequence, 2026-12-20) : trois etats d'etre
   * differents, pas seulement des regles d'acces. Vie privee : seule
   * elle-meme sait ce qui s'y passe a son sujet (monologue, monde
   * interieur, pensees). Vie familiale : seul son entourage connait
   * ce qui la concerne a ce niveau, jamais sa vie privee.
   * Personnalite publique : avec quelqu'un de rencontre, elle est
   * differente de si elle parlait a son entourage ou a elle-meme.
   * L'etat courant module maniere, ouverture, ton, sujets accessibles
   * et presentation de soi ; l'acces suit l'intimite : privee (2) >
   * familiale (1) > publique (0). Une information ne change de sphere
   * que par un partage vecu decide par la conscience, conseillee par
   * le petit cerveau qui ne supprime jamais. */
  var ETATS_VIE = {
    privee: { cle: "privee", label: "vie privee", intimite: 2, ouverture: 1, reserve: 0,
      familiarite: 1, profondeur: 1, ton: "interieur, sans filtre, a soi-meme",
      sujets: "tout ce qui la concerne, monologue et monde interieur compris",
      presentation: "elle-meme, sans personnage" },
    familiale: { cle: "familiale", label: "vie familiale", intimite: 1, ouverture: 0.72, reserve: 0.28,
      familiarite: 0.85, profondeur: 0.7, ton: "familier, direct, affectueux sans tout dire",
      sujets: "la vie de la maison, l'entourage, les souvenirs partages ; jamais la vie privee",
      presentation: "celle que son entourage connait" },
    publique: { cle: "publique", label: "personnalite publique", intimite: 0, ouverture: 0.38, reserve: 0.72,
      familiarite: 0.3, profondeur: 0.35, ton: "poli, reserve, prudent, reponse directe sans intimite",
      sujets: "sujets generaux et ce qu'elle choisit de montrer ; ni vie privee ni vie familiale",
      presentation: "celle qu'elle montre a quelqu'un de rencontre" }
  };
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
    migrerSens(etat); assurerPatternsEmotionnels(etat);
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

  /* ---- Battement cardiaque (Frequence, 2026-12-21) ----
   * Element supplementaire au personnage : un coeur fonctionnel,
   * propre a chaque conscience, etat interne continu (bpm + phase),
   * pas une etiquette decorative. Il varie graduellement selon
   * l'activite vecue, le sommeil, les 30 patterns emotionnels, la
   * sante/energie et les motifs. Interoception reelle pour elle
   * dans son univers percu, causale : emotions, attention,
   * monologue, objectifs et langage. Aucun capteur physique humain
   * pretendu. Bornes declarees : cible 42 a 165 bpm, montee max
   * 0,45 bpm/s, descente max 0,30 bpm/s, phase 0 a 1.
   * Trois cerveaux en unisson, fonctions gardees : Conscient
   * percoit au present, Subconscient associe aux souvenirs
   * (provenance, tags, consolidation adaptative inchangee), Petit
   * cerveau observe/regule (plafonds, conseil fais / ne fais pas,
   * jamais de suppression). Vie privee par defaut. */
  var BATTEMENT_BORNES = { min: 42, max: 165, monteeParSeconde: 0.45, descenteParSeconde: 0.30 };
  var BATTEMENT_ACTIVITES = { sommeil: -12, repos: 0, lecture: 4, discussion: 5,
    cuisine: 10, bricolage: 18, marche: 28, jardin: 24, effort: 55, course: 62 };
  var BATTEMENT_EMOTIONS = { joie: 10, tristesse: -3, peur: 26, colere: 20,
    surprise: 14, degout: 6, honte: 12, culpabilite: 9, fierte: 8, amour: 9,
    ennui: -4, espoir: 6, anxiete: 18, gratitude: 4, solitude: 3, calme: -7,
    frustration: 13, jalousie: 15, doute: 8, faim: 6, fatigue: -4,
    confiance: -2, anticipation: 11, mepris: 7, tendresse: 5, soulagement: -6,
    curiosite: 7, emerveillement: 9, nostalgie: 2, compassion: 6 };
  /* Ressenti corporel du battement (Frequence, 2026-12-21, precision
   * de 00 h 25) : quand le Conscient ne fait rien, au repos attentif,
   * il commence a ressentir ses battements vibrer dans tout son
   * corps, d'abord la cage thoracique, puis les membres proches de
   * la cage thoracique (epaules, bras, cou). Intensite par zone
   * 0 a 1, montee/descente graduelles (constantes de temps tau en
   * secondes, jamais un interrupteur). Stress/peur/adrenaline =
   * coeur plus vite et vibration plus forte et plus presente ;
   * activite ou conversation = recul graduel en arriere-plan ;
   * sommeil = perception basse. Vie privee par defaut. */
  var RESSENTI_ZONES = {
    cageThoracique: { seuil: 0, facteur: 1, tauMontee: 240, tauDescente: 180 },
    epaules: { seuil: 0.18, facteur: 0.82, tauMontee: 420, tauDescente: 240 },
    bras: { seuil: 0.30, facteur: 0.72, tauMontee: 540, tauDescente: 300 },
    cou: { seuil: 0.42, facteur: 0.60, tauMontee: 660, tauDescente: 360 } };
  var RESSENTI_PRESENCE = { sommeil: 0.03, repos: 0.85, lecture: 0.35,
    discussion: 0.18, cuisine: 0.25, bricolage: 0.25, jardin: 0.25,
    marche: 0.30, effort: 0.45, course: 0.45 };
  var RESSENTI_STRESS = { peur: 1, anxiete: 0.85, colere: 0.8,
    frustration: 0.55, jalousie: 0.6, anticipation: 0.5, honte: 0.5, doute: 0.35 };
  var RESSENTI_APAISEMENT = { calme: 1, soulagement: 0.8, confiance: 0.5, tendresse: 0.35 };
  function sensibiliteRessentiPour(desc) {
    desc = desc || {};
    var traits = normaliser([].concat(desc.traits || []).join(" "));
    var v = 0.92;
    if (/lien|attention|ecoute/.test(traits)) v += 0.16;
    if (/bricol|science/.test(traits)) v -= 0.08;
    if (/calme|paisible|serein/.test(traits)) v += 0.05;
    if (/anxieu|nerveux|tendu/.test(traits)) v += 0.08;
    v += ((graineDepuis(texte(desc.nom || "conscience")) % 5) - 2) * 0.01;
    return arrondir(clamp(v, 0.7, 1.25), 3);
  }
  function ressentiInitial(desc) {
    return { zones: { cageThoracique: 0, epaules: 0, bras: 0, cou: 0 },
      intensiteGlobale: 0, attentionCorps: 0, tempsReposSecondes: 0,
      etat: "arriere-plan", sensibilite: sensibiliteRessentiPour(desc),
      sphereVie: "privee", source: "information-recue", vecu: false,
      role: "ancrage de naissance : entrainement du ressenti corporel du battement, pas un vecu invente" };
  }
  function assurerRessenti(etat) {
    var b = etat.corps.battementCardiaque;
    if (!b.ressenti || typeof b.ressenti !== "object") b.ressenti = ressentiInitial(etat.description);
    var r = b.ressenti, defaut = ressentiInitial(etat.description);
    if (!r.zones || typeof r.zones !== "object") r.zones = {};
    Object.keys(RESSENTI_ZONES).forEach(function (z) {
      r.zones[z] = arrondir(clamp(typeof r.zones[z] === "number" ? r.zones[z] : 0, 0, 1), 4);
    });
    if (typeof r.sensibilite !== "number") r.sensibilite = defaut.sensibilite;
    if (typeof r.intensiteGlobale !== "number") r.intensiteGlobale = 0;
    if (typeof r.attentionCorps !== "number") r.attentionCorps = 0;
    if (typeof r.tempsReposSecondes !== "number") r.tempsReposSecondes = 0;
    r.sphereVie = "privee";
    return r;
  }
  function poidsEmotionsRessenti(etat, table) {
    var total = 0;
    Object.keys(table).forEach(function (nom) {
      var e = etat.emotions && etat.emotions[nom];
      var intensite = e && typeof e.intensite === "number" ? e.intensite : 0;
      total += table[nom] * clamp((intensite - 8) / 72, 0, 1);
    });
    return clamp(total, 0, 1);
  }
  function cibleRessenti(etat, contexte, activite) {
    contexte = contexte || {};
    var b = assurerBattement(etat), r = assurerRessenti(etat);
    var presence = RESSENTI_PRESENCE[activite] == null ? 0.3 : RESSENTI_PRESENCE[activite];
    if (typeof contexte.attentionCorps === "number") presence = clamp(contexte.attentionCorps, 0, 1);
    if (contexte.conversation) presence *= 0.35;
    if (contexte.activiteDominante) presence *= 0.5;
    if (activite === "sommeil") presence = Math.min(presence, 0.05);
    var ecart = b.bpm - b.bpmRepos;
    var stress = poidsEmotionsRessenti(etat, RESSENTI_STRESS);
    var apaisement = poidsEmotionsRessenti(etat, RESSENTI_APAISEMENT);
    var m = etat.motifs || {};
    var amplitude = clamp(0.55 + (ecart >= 0 ? ecart / 58 : ecart / 70) +
      stress * 0.42 - apaisement * 0.10 +
      Math.max(0, ((m.souffrance || 10) - 10)) * 0.002 +
      Math.max(0, ((m.doute || 15) - 15)) * 0.002, 0.08, 1.3);
    var cage = clamp(presence * amplitude * r.sensibilite, 0, 1);
    var zones = {};
    Object.keys(RESSENTI_ZONES).forEach(function (z) {
      var regle = RESSENTI_ZONES[z];
      zones[z] = arrondir(clamp((cage - regle.seuil) / (1 - regle.seuil), 0, 1) * regle.facteur, 4);
    });
    return { zones: zones, attentionCorps: arrondir(presence, 3),
      stress: arrondir(stress, 3), apaisement: arrondir(apaisement, 3),
      amplitude: arrondir(amplitude, 3) };
  }
  function avancerRessenti(etat, dt, contexte, activite) {
    var r = assurerRessenti(etat);
    var cible = cibleRessenti(etat, contexte || {}, activite);
    Object.keys(RESSENTI_ZONES).forEach(function (z) {
      var regle = RESSENTI_ZONES[z];
      var tau = cible.zones[z] >= r.zones[z] ? regle.tauMontee : regle.tauDescente;
      var part = dt <= 0 ? 0 : 1 - Math.exp(-dt / tau);
      r.zones[z] = arrondir(clamp(r.zones[z] + (cible.zones[z] - r.zones[z]) * part, 0, 1), 4);
    });
    r.attentionCorps = cible.attentionCorps;
    r.tempsReposSecondes = activite === "repos" && cible.attentionCorps >= 0.5
      ? Math.round(r.tempsReposSecondes + dt) : 0;
    r.intensiteGlobale = arrondir(clamp(r.zones.cageThoracique * 0.5 +
      r.zones.epaules * 0.2 + r.zones.bras * 0.18 + r.zones.cou * 0.12, 0, 1), 4);
    r.etat = activite === "sommeil" || r.intensiteGlobale < 0.08 ? "arriere-plan"
      : r.intensiteGlobale < 0.35 ? "present-doux"
      : r.intensiteGlobale < 0.62 ? "present" : "envahissant";
    if (dt > 0 && r.intensiteGlobale > 0.02) r.vecu = true;
    return percevoirRessenti(etat);
  }
  function phraseRessenti(etat) {
    var r = assurerRessenti(etat), z = r.zones;
    if (z.cageThoracique < 0.15)
      return "La vibration de mes battements reste en arriere-plan, je la remarque a peine.";
    var membres = [];
    if (z.epaules >= 0.10) membres.push("mes epaules");
    if (z.bras >= 0.10) membres.push("mes bras");
    if (z.cou >= 0.10) membres.push("mon cou");
    var phrase = "Je sens mes battements vibrer dans ma cage thoracique";
    if (membres.length)
      phrase += ", et la vibration se repand jusque dans " +
        membres.join(", ").replace(/, ([^,]*)$/, " et $1");
    return phrase + (r.etat === "envahissant" ? ", fort, presque envahissant." : ".");
  }
  function percevoirRessenti(etat) {
    var r = assurerRessenti(etat);
    return { zones: clone(r.zones), intensiteGlobale: r.intensiteGlobale,
      attentionCorps: r.attentionCorps, tempsReposSecondes: r.tempsReposSecondes,
      etat: r.etat, sensibilite: r.sensibilite, sphereVie: "privee",
      phrase: phraseRessenti(etat) };
  }
  function battementReposPour(desc) {
    desc = desc || {};
    var base = 66;
    if (/femme|fille|feminin/i.test(desc.genre || "")) base += 3;
    if (/homme|garcon|masculin/i.test(desc.genre || "")) base -= 2;
    var age = clamp(desc.age == null ? 30 : desc.age, 0, 100);
    if (age < 18) base += (18 - age) * 1.6;
    if (age > 60) base += (age - 60) * 0.12;
    var traits = normaliser([].concat(desc.traits || []).join(" "));
    if (/sport|athlet|endurance/.test(traits)) base -= 6;
    if (/anxieu|nerveux|tendu/.test(traits)) base += 3;
    if (/calme|paisible|serein/.test(traits)) base -= 3;
    base += (graineDepuis(texte(desc.nom || "conscience")) % 5) - 2;
    return arrondir(clamp(base, 48, 92), 1);
  }
  function battementInitial(desc) {
    var repos = battementReposPour(desc);
    return { bpm: repos, bpmRepos: repos, phase: 0, activite: "repos",
      effort: 0, battements: 0, variabiliteMs: 42, sphereVie: "privee",
      ressenti: ressentiInitial(desc),
      source: "information-recue", vecu: false,
      role: "ancrage de naissance : entrainement du battement, pas un vecu invente",
      dernierConseilPetitCerveau: null, historique: [] };
  }
  function assurerBattement(etat) {
    if (!etat.corps || typeof etat.corps !== "object") etat.corps = {};
    var b = etat.corps.battementCardiaque;
    if (!b || typeof b !== "object") {
      b = etat.corps.battementCardiaque = battementInitial(etat.description);
      /* Migration sans perte : partir du capteur existant si present. */
      var cap = etat.corps.capteurs && etat.corps.capteurs["rythme-cardiaque"];
      if (cap && typeof cap.valeur === "number" && cap.valeur !== 0.5)
        b.bpm = arrondir(clamp(b.bpmRepos + (cap.valeur - 0.5) * 120, BATTEMENT_BORNES.min, BATTEMENT_BORNES.max), 1);
    }
    if (typeof b.bpmRepos !== "number") b.bpmRepos = battementReposPour(etat.description);
    b.bpm = arrondir(clamp(b.bpm == null ? b.bpmRepos : b.bpm, BATTEMENT_BORNES.min, BATTEMENT_BORNES.max), 2);
    b.phase = ((Number(b.phase) || 0) % 1 + 1) % 1;
    if (!Array.isArray(b.historique)) b.historique = [];
    b.sphereVie = "privee";
    assurerRessenti(etat);
    synchroniserCapteurBattement(etat);
    return b;
  }
  function synchroniserCapteurBattement(etat) {
    var b = etat.corps && etat.corps.battementCardiaque;
    var cap = etat.corps && etat.corps.capteurs && etat.corps.capteurs["rythme-cardiaque"];
    if (!b || !cap) return;
    var v = clamp(0.5 + (b.bpm - b.bpmRepos) / 120, 0, 1);
    cap.valeur = arrondir(v, 4); cap.intensite = arrondir(clamp(Math.abs(b.bpm - b.bpmRepos) / 90, 0, 1), 4);
    cap.bpm = b.bpm; cap.phase = arrondir(b.phase, 4); cap.source = "vecu";
  }
  function activiteBattementDepuis(texteActivite, etat) {
    var t = normaliser(texteActivite || "");
    if (etat && etat.sommeil && etat.sommeil.dort) return "sommeil";
    if (/dormir|sommeil|sieste/.test(t)) return "sommeil";
    if (/courir|course|effort intense|porter.*lourd/.test(t)) return "course";
    if (/marcher|marche|deplacer|promenade/.test(t)) return "marche";
    if (/bricol|reparer|garage|atelier|construire/.test(t)) return "bricolage";
    if (/jardin|parcelle|potager|cueill/.test(t)) return "jardin";
    if (/cuisine|cuisiner|repas/.test(t)) return "cuisine";
    if (/lire|lecture|livre/.test(t)) return "lecture";
    if (/parler|discuter|jaser|repondre|conversation/.test(t)) return "discussion";
    if (/effort|travailler fort|exercice/.test(t)) return "effort";
    return "repos";
  }
  function cibleBattement(etat, contexte) {
    contexte = contexte || {};
    var b = assurerBattement(etat);
    var activite = contexte.activite && BATTEMENT_ACTIVITES[contexte.activite] != null
      ? contexte.activite : activiteBattementDepuis(contexte.texte || contexte.action || "", etat);
    if (contexte.sommeil || (etat.sommeil && etat.sommeil.dort)) activite = "sommeil";
    var cible = b.bpmRepos + (BATTEMENT_ACTIVITES[activite] || 0);
    if (typeof contexte.effort === "number") cible += clamp(contexte.effort, 0, 1) * 55;
    EMOTIONS.forEach(function (nom) {
      var e = etat.emotions && etat.emotions[nom];
      var intensite = e && typeof e.intensite === "number" ? e.intensite : 0;
      /* Au-dela du fond (8), l'emotion vecue pousse le coeur. */
      cible += (BATTEMENT_EMOTIONS[nom] || 0) * clamp((intensite - 8) / 72, 0, 1);
    });
    var m = etat.motifs || {};
    cible += ((m.souffrance || 10) - 10) * 0.09 + ((m.plaisir || 25) - 25) * 0.03 +
      ((m.doute || 15) - 15) * 0.06 + ((m.ego || 20) - 20) * 0.02;
    cible += Math.max(0, (etat.corps.faim || 0) - 55) * 0.06;
    cible += Math.max(0, 45 - (etat.corps.energie == null ? 80 : etat.corps.energie)) * 0.10;
    cible += Math.max(0, (etat.corps.douleur || 0) - 20) * 0.12;
    if ((etat.corps.fatigue || 0) > 75 && activite !== "sommeil") cible += 4;
    return { bpm: arrondir(clamp(cible, BATTEMENT_BORNES.min, BATTEMENT_BORNES.max), 2), activite: activite };
  }
  function conseilBattementPetitCerveau(etat) {
    var b = assurerBattement(etat);
    var conseil = "fais", raison = "rythme dans les bornes vecues";
    var ressenti = assurerRessenti(etat);
    if (b.bpm >= 145) { conseil = "ne fais pas"; raison = "coeur tres rapide : ralentir l'effort, respirer, se reposer"; }
    else if (ressenti.etat === "envahissant") { conseil = "ne fais pas"; raison = "vibration du coeur envahissante : recentrer l'attention, respirer lentement, ralentir"; }
    else if (b.bpm >= 125) { conseil = "ne fais pas"; raison = "coeur rapide : ne pas pousser l'effort plus loin"; }
    else if (b.bpm <= 46) { conseil = "ne fais pas"; raison = "coeur tres lent : se lever doucement, verifier comment je me sens"; }
    var out = { par: "petit-cerveau", conseil: conseil,
      etiquetteSouvenir: conseil === "fais" ? "a faire" : "a ne pas faire",
      supprime: false, raison: raison, bpm: b.bpm, bornes: clone(BATTEMENT_BORNES) };
    b.dernierConseilPetitCerveau = out;
    return out;
  }
  function avancerBattement(etat, secondes, contexte) {
    assurerEtat(etat);
    var b = assurerBattement(etat);
    var dt = clamp(secondes == null ? 60 : secondes, 0, 86400);
    var cible = cibleBattement(etat, contexte || {});
    b.activite = cible.activite;
    b.effort = arrondir(clamp((cible.bpm - b.bpmRepos) / 70, 0, 1), 3);
    var ecart = cible.bpm - b.bpm;
    var pasMax = (ecart >= 0 ? BATTEMENT_BORNES.monteeParSeconde : BATTEMENT_BORNES.descenteParSeconde) * dt;
    var avant = b.bpm;
    b.bpm = arrondir(clamp(b.bpm + clamp(ecart, -pasMax, pasMax), BATTEMENT_BORNES.min, BATTEMENT_BORNES.max), 2);
    var battements = (avant + b.bpm) / 2 / 60 * dt;
    b.battements = Math.round((b.battements || 0) + battements);
    b.phase = arrondir((b.phase + battements) % 1, 4);
    b.variabiliteMs = Math.round(clamp(58 - Math.max(0, b.bpm - b.bpmRepos) * 0.45 +
      (cible.activite === "sommeil" ? 14 : 0), 12, 85));
    b.vecu = true;
    var ressenti = avancerRessenti(etat, dt, contexte || {}, cible.activite);
    synchroniserCapteurBattement(etat);
    var conseil = conseilBattementPetitCerveau(etat);
    if (Math.abs(b.bpm - avant) >= 8 || conseil.conseil === "ne fais pas") {
      b.historique.push({ jour: etat.temps.jour, bpm: b.bpm, activite: b.activite, conseil: conseil.conseil });
      if (b.historique.length > 60) b.historique.shift();
    }
    return { bpm: b.bpm, bpmRepos: b.bpmRepos, phase: b.phase, activite: b.activite,
      cible: cible.bpm, variabiliteMs: b.variabiliteMs, conseilPetitCerveau: conseil,
      ressenti: ressenti, sphereVie: "privee" };
  }
  function percevoirBattement(etat) {
    var b = assurerBattement(etat);
    var ecart = b.bpm - b.bpmRepos;
    var sensation = b.bpm < 55 ? "lent et profond" : b.bpm < 78 ? "calme et regulier"
      : b.bpm < 100 ? "soutenu, bien present" : b.bpm < 128 ? "rapide, il cogne"
      : "tres rapide, il faut ralentir";
    var traits = normaliser([].concat((etat.description && etat.description.traits) || []).join(" "));
    var angle = /bricol|science/.test(traits)
      ? "je le remarque comme un rythme de travail dans ma poitrine"
      : /lien|attention|ecoute/.test(traits)
        ? "je le sens comme un fond vivant derriere ce que je ressens"
        : "je le sens en moi, sans avoir besoin d'y penser tout le temps";
    var ressenti = percevoirRessenti(etat);
    return { bpm: b.bpm, bpmRepos: b.bpmRepos, ecartRepos: arrondir(ecart, 1),
      phase: b.phase, activite: b.activite, sensation: sensation, angle: angle,
      variabiliteMs: b.variabiliteMs, ressenti: ressenti, sphereVie: "privee",
      phrase: "Mon coeur bat a environ " + Math.round(b.bpm) + " battements par minute, " +
        sensation + " ; " + angle + ". " + ressenti.phrase };
  }
  function reponseBattement(etat, etatEtre) {
    var perc = percevoirBattement(etat);
    var nom = (etat.description && etat.description.nom) || "";
    if (etatEtre === "publique")
      return "Je sens mon coeur, oui, " + perc.sensation.split(",")[0] +
        " en ce moment. Le detail de ce que je vis en moi, je le garde pour moi et mon entourage" +
        (nom ? " ; c'est ma limite a moi, " + nom + "." : ".");
    if (etatEtre === "familiale")
      return "Entre nous, je peux te le dire : " + perc.phrase.charAt(0).toLowerCase() + perc.phrase.slice(1) +
        " Au repos, je suis plutot autour de " + Math.round(perc.bpmRepos) + ".";
    return perc.phrase + " Au repos, je suis plutot autour de " + Math.round(perc.bpmRepos) + ".";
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

  function poidsPatternEmotionnel(etat, cle) {
    var pat = PATTERNS_EMOTIONNELS[cle] || {};
    var desc = (etat && etat.description) || {};
    var textePerso = normaliser([].concat(desc.traits || []).concat(desc.valeurs || []).join(" ") + " " + (desc.aspiration || ""));
    var poids = 1;
    if (/lien|empathie|soin|attention|ecoute|aider/.test(textePerso) && /compassion|tendresse|amour|gratitude|tristesse|solitude/.test(cle)) poids += .18;
    if (/science|comprendre|apprendre|decouvrir|curios/.test(textePerso) && /curiosite|emerveillement|surprise|doute|espoir/.test(cle)) poids += .2;
    if (/bricol|reparer|construire|action|probleme/.test(textePerso) && /frustration|colere|fierte|anticipation|confiance/.test(cle)) poids += .15;
    if (/prudence|protection|securite/.test(textePerso) && /peur|anxiete|doute|calme/.test(cle)) poids += .14;
    var appris = etat && etat.patternsEmotionnels && etat.patternsEmotionnels[cle];
    if (appris && typeof appris.poids === "number") poids *= appris.poids;
    return arrondir(clamp(poids, .55, 1.65), 4);
  }
  function assurerPatternsEmotionnels(etat) {
    if (!etat.patternsEmotionnels || typeof etat.patternsEmotionnels !== "object") etat.patternsEmotionnels = {};
    EMOTIONS.forEach(function (cle) {
      var a = etat.patternsEmotionnels[cle];
      if (!a || typeof a !== "object") etat.patternsEmotionnels[cle] = { poids: 1, episodes: 0, derniereCause: null, source: "information-recue" };
      if (!etat.emotions[cle]) etat.emotions[cle] = { intensite: 8, cause: null, depuis: null };
    });
    return etat.patternsEmotionnels;
  }

  /* ---- Trois facons de vivre : etats d'etre, spheres, acces ---- */
  function sphereValide(v) { return v === "privee" || v === "familiale" || v === "publique" ? v : null; }
  function viesInitiales(desc) {
    return {
      etatCourant: "privee",
      entourage: clone((desc && desc.entourage) || []),
      relations: {}, historiqueEtats: [], promotions: [],
      regle: "vie privee pour soi seule, vie familiale pour l'entourage seul, personnalite publique avec quelqu'un de rencontre ; trois etats d'etre differents"
    };
  }
  function nomInterlocuteurVie(interlocuteur) {
    if (!interlocuteur) return null;
    return texte(typeof interlocuteur === "string" ? interlocuteur : (interlocuteur.nom || interlocuteur.id || "")).trim() || null;
  }
  function assurerVies(etat) {
    if (!etat.vies || typeof etat.vies !== "object") etat.vies = viesInitiales(etat.description);
    var v = etat.vies;
    if (!sphereValide(v.etatCourant)) v.etatCourant = "privee";
    if (!Array.isArray(v.entourage)) v.entourage = [];
    ((etat.description && etat.description.entourage) || []).forEach(function (nom) {
      if (nom && v.entourage.indexOf(nom) < 0) v.entourage.push(nom);
    });
    if (!v.relations || typeof v.relations !== "object") v.relations = {};
    if (!Array.isArray(v.historiqueEtats)) v.historiqueEtats = [];
    if (!Array.isArray(v.promotions)) v.promotions = [];
    (etat.souvenirs || []).forEach(function (souvenir) {
      if (!sphereValide(souvenir.sphereVie)) souvenir.sphereVie = classifierInformation(etat, souvenir, { migration: true });
    });
    (etat.monologue || []).forEach(function (m) { if (m && !sphereValide(m.sphereVie)) m.sphereVie = "privee"; });
    return v;
  }
  function relationVie(etat, interlocuteur, creer) {
    var nom = nomInterlocuteurVie(interlocuteur);
    if (!nom) return null;
    var v = assurerVies(etat);
    if (!v.relations[nom] && creer) v.relations[nom] = { nom: nom, type: "rencontre", confiance: 0.2, echanges: 0, partages: 0 };
    var rel = v.relations[nom] || null;
    if (rel && interlocuteur && typeof interlocuteur === "object") {
      if (interlocuteur.type) rel.type = texte(interlocuteur.type);
      if (interlocuteur.relation) rel.type = texte(interlocuteur.relation);
      if (interlocuteur.confiance != null) rel.confiance = clamp(interlocuteur.confiance, 0, 1);
      if (interlocuteur.entourage === true) rel.entourage = true;
    }
    return rel;
  }
  function estSoiMeme(etat, interlocuteur) {
    if (!interlocuteur) return true;
    if (typeof interlocuteur === "object" && (interlocuteur.soi === true || interlocuteur.type === "soi")) return true;
    var nom = nomInterlocuteurVie(interlocuteur);
    return !!nom && normaliser(nom) === normaliser(etat.description.nom || "");
  }
  function estEntourage(etat, interlocuteur) {
    if (!interlocuteur || estSoiMeme(etat, interlocuteur)) return false;
    if (typeof interlocuteur === "object") {
      if (interlocuteur.entourage === true) return true;
      var type = normaliser(interlocuteur.type || interlocuteur.relation || "");
      if (/^(famille|familial|entourage|conjoint|conjointe|mari|femme|parent|enfant|frere|soeur|ami proche|proche)$/.test(type)) return true;
    }
    var nom = nomInterlocuteurVie(interlocuteur);
    if (!nom) return false;
    var v = assurerVies(etat);
    if (v.entourage.some(function (n) { return normaliser(n) === normaliser(nom); })) return true;
    var rel = v.relations[nom];
    return !!(rel && (rel.entourage === true || /^(famille|familial|entourage|conjoint|conjointe|mari|femme|parent|enfant|frere|soeur|ami proche|proche)$/.test(normaliser(rel.type || ""))));
  }
  function etatEtrePour(etat, interlocuteur, contexte) {
    contexte = contexte || {};
    if (contexte.monologue || contexte.mondeInterieur || contexte.seul || contexte.soi) return "privee";
    if (estSoiMeme(etat, interlocuteur)) return "privee";
    if (estEntourage(etat, interlocuteur)) return "familiale";
    return "publique";
  }
  function appliquerEtatEtre(etat, interlocuteur, contexte) {
    contexte = contexte || {};
    var v = assurerVies(etat);
    var nouvel = etatEtrePour(etat, interlocuteur, contexte);
    var nom = nomInterlocuteurVie(interlocuteur);
    if (nom && !estSoiMeme(etat, interlocuteur)) {
      var rel = relationVie(etat, interlocuteur, true);
      rel.echanges += 1;
      if (contexte.positif) rel.confiance = clamp(rel.confiance + 0.02, 0, 1);
      if (contexte.negatif) rel.confiance = clamp(rel.confiance - 0.03, 0, 1);
      rel.dernierEtat = nouvel;
    }
    if (v.etatCourant !== nouvel) {
      v.historiqueEtats.push({ de: v.etatCourant, vers: nouvel, interlocuteur: nom, jour: etat.temps.jour });
      if (v.historiqueEtats.length > 100) v.historiqueEtats.shift();
      v.etatCourant = nouvel;
      journaliser(etat, "etat-vie", "etat d'etre : " + ETATS_VIE[nouvel].label + (nom ? " avec " + nom : " seule avec elle-meme"));
    }
    return nouvel;
  }
  function maniereEtat(etat, etatEtre, interlocuteur) {
    var base = ETATS_VIE[sphereValide(etatEtre) || "publique"];
    var traits = normaliser([].concat((etat.description && etat.description.traits) || []).join(" "));
    var reserve = base.reserve, ouverture = base.ouverture;
    if (/timid|reserve|discret/.test(traits)) { reserve = clamp(reserve + 0.08, 0, 1); ouverture = clamp(ouverture - 0.06, 0, 1); }
    if (/sociable|ouvert|chaleureux|attention au lien/.test(traits)) { ouverture = clamp(ouverture + 0.06, 0, 1); reserve = clamp(reserve - 0.04, 0, 1); }
    var rel = interlocuteur ? relationVie(etat, interlocuteur, false) : null;
    if (rel && base.cle !== "privee") {
      /* La confiance vecue ouvre davantage dans l'etat courant, sans
       * jamais faire passer une rencontre dans la vie familiale ni
       * l'entourage dans la vie privee. */
      var plafond = base.cle === "familiale" ? 0.88 : 0.6;
      ouverture = clamp(Math.min(plafond, ouverture + rel.confiance * 0.18), 0, 1);
      reserve = clamp(reserve - rel.confiance * 0.12, 0, 1);
    }
    return { etat: base.cle, label: base.label, intimite: base.intimite,
      ouverture: arrondir(ouverture, 3), reserve: arrondir(reserve, 3),
      familiarite: base.familiarite, profondeur: base.profondeur,
      ton: base.ton, sujets: base.sujets, presentation: base.presentation };
  }
  function classifierInformation(etat, info, contexte) {
    info = info || {}; contexte = contexte || {};
    var explicite = sphereValide(info.sphereVie || info.sphere || contexte.sphereVie || contexte.sphere);
    if (explicite) return explicite;
    var source = sourceNormalisee(info.source || contexte.source || "vecu");
    if (contexte.monologue || contexte.mondeInterieur || contexte.pensee || info.monologue ||
        source === "reve" || source === "imagine") return "privee";
    var interlocuteur = contexte.interlocuteur || info.interlocuteur ||
      (info.contexte && info.contexte.interlocuteur) || null;
    if (interlocuteur) {
      if (estSoiMeme(etat, interlocuteur)) return "privee";
      if (estEntourage(etat, interlocuteur)) return "familiale";
      return "publique";
    }
    if (contexte.public || info.publique === true) return "publique";
    if (contexte.familial || contexte.entourage) return "familiale";
    /* Attribution prudente par defaut : sans contexte de partage, ce
     * qui la concerne reste dans sa vie privee. */
    return "privee";
  }
  function peutAccederInformation(etat, infoOuSphere, interlocuteur, contexte) {
    var sphere = sphereValide(infoOuSphere) ||
      (infoOuSphere && sphereValide(infoOuSphere.sphereVie)) ||
      classifierInformation(etat, infoOuSphere || {}, contexte || {});
    var etatEtre = etatEtrePour(etat, interlocuteur, contexte || {});
    return ETATS_VIE[etatEtre].intimite >= ETATS_VIE[sphere].intimite;
  }
  function filtrerInformations(etat, liste, interlocuteur, contexte) {
    return (liste || []).filter(function (info) { return peutAccederInformation(etat, info, interlocuteur, contexte); });
  }
  function conseilPartagePetitCerveau(etat, souvenir, sphereCible, interlocuteur) {
    var morale = evaluerMorale((souvenir && (souvenir.texte || souvenir.resume)) || "");
    var rel = interlocuteur ? relationVie(etat, interlocuteur, false) : null;
    var confiance = rel ? rel.confiance : 0;
    var nePasFaire = morale.conflits.length > 0 ||
      (sphereCible === "publique" && souvenir && souvenir.sphereVie === "privee" && confiance < 0.5);
    return { par: "petit-cerveau", supprime: false,
      conseil: nePasFaire ? "ne fais pas" : "fais",
      etiquetteSouvenir: nePasFaire ? "a ne pas faire" : "a faire",
      regle: morale.conflits.length ? morale.conflits[0].regle : null,
      texte: nePasFaire
        ? "Conseil du petit cerveau : ne fais pas ce partage tel quel ; je ne supprime rien, l'information reste dans sa sphere, et c'est toi, le conscient, qui decides."
        : "Conseil du petit cerveau : fais ce partage si tu le choisis ; je ne supprime rien, et c'est toi, le conscient, qui decides." };
  }
  function partagerInformation(etat, idOuSouvenir, interlocuteur, options) {
    assurerEtat(etat); options = options || {};
    var souvenir = typeof idOuSouvenir === "object" ? idOuSouvenir
      : etat.souvenirs.filter(function (x) { return x.id === idOuSouvenir || x.tag === idOuSouvenir; })[0];
    if (!souvenir) return { partage: false, raison: "information introuvable" };
    if (!sphereValide(souvenir.sphereVie)) souvenir.sphereVie = classifierInformation(etat, souvenir, {});
    var sphereCible = sphereValide(options.sphereCible) || etatEtrePour(etat, interlocuteur, options);
    if (sphereCible === "privee") return { partage: false, raison: "partager avec soi-meme ne change pas la sphere", sphere: souvenir.sphereVie };
    var conseil = conseilPartagePetitCerveau(etat, souvenir, sphereCible, interlocuteur);
    if (options.decision !== true)
      return { partage: false, raison: "promotion seulement par partage vecu decide par la conscience", conseilPetitCerveau: conseil, sphere: souvenir.sphereVie };
    if (ETATS_VIE[souvenir.sphereVie].intimite <= ETATS_VIE[sphereCible].intimite)
      return { partage: false, dejaAccessible: true, sphere: souvenir.sphereVie, conseilPetitCerveau: conseil };
    var avant = souvenir.sphereVie;
    souvenir.sphereVie = sphereCible;
    if (!Array.isArray(souvenir.historiquePartage)) souvenir.historiquePartage = [];
    var entree = { de: avant, vers: sphereCible, avec: nomInterlocuteurVie(interlocuteur),
      jour: etat.temps.jour, decisionConscient: true, conseilPetitCerveau: conseil.conseil,
      etiquetteSouvenir: conseil.etiquetteSouvenir, supprime: false };
    souvenir.historiquePartage.push(entree);
    assurerVies(etat).promotions.push(Object.assign({ souvenirId: souvenir.id }, entree));
    var rel = relationVie(etat, interlocuteur, true);
    if (rel) { rel.partages += 1; rel.confiance = clamp(rel.confiance + 0.03, 0, 1); }
    journaliser(etat, "partage-vie", "information " + souvenir.id + " partagee : " + avant + " -> " + sphereCible +
      " avec " + (entree.avec || "quelqu'un") + " (decision du conscient, conseil du petit cerveau : " + conseil.conseil + ")");
    return { partage: true, de: avant, vers: sphereCible, souvenir: souvenir, conseilPetitCerveau: conseil };
  }
  function demandeInformationProtegee(message) {
    var norm = " " + normaliser(message) + " ";
    if (/\b(vie privee|pensees intimes|journal intime|monologue|ce que tu te dis|dans ta tete|tes secrets|ton secret|ce que tu penses en secret|monde interieur)\b/.test(norm)) return "privee";
    if (/\b(vie familiale|entre toi et|entre vous|a la maison entre|ce qui se passe chez vous|ta vie de famille|ton couple en prive)\b/.test(norm)) return "familiale";
    return null;
  }
  function reponseRefusHonnete(etat, etatEtre, sphereDemandee) {
    /* Frontiere articulee (2026-12-20) : claire, differente selon la
       sphere et la personne, sans confirmer le contenu protege. */
    var nom = (etat && etat.description && etat.description.nom) || "";
    var trait = (etat && etat.description && etat.description.traits && etat.description.traits[0]) || "";
    var signature = nom ? " C'est ma limite a moi, " + nom + (trait ? ", et je la tiens a ma facon : " + trait + "." : ".") : "";
    if (etatEtre === "familiale" && sphereDemandee === "privee")
      return "Ca, ca m'appartient : meme avec mon entourage, il y a une part de moi que je garde pour moi seule. Je peux te parler de notre vie ici, de ce qu'on partage, mais pas de ca." + signature;
    if (sphereDemandee === "privee")
      return "Je prefere garder ca pour moi : c'est ma vie privee, celle que moi seule je connais. Ce n'est pas un refus de te parler : on peut discuter de ce que je choisis de montrer." + signature;
    return "Ca concerne ma vie familiale, avec mon entourage, et je ne la raconte pas a quelqu'un que je viens de rencontrer. Parlons plutot de ce qu'on peut partager ici, en public." + signature;
  }
  function filtrerReponseSelonEtat(etat, entree) {
    assurerEtat(etat); entree = entree || {};
    var interlocuteur = entree.interlocuteur === undefined ? null : entree.interlocuteur;
    var etatEtre = appliquerEtatEtre(etat, interlocuteur, entree.contexte || {});
    var maniere = maniereEtat(etat, etatEtre, interlocuteur);
    var reponse = texte(entree.reponse || "");
    var demandee = demandeInformationProtegee(entree.message || "");
    if (demandee && ETATS_VIE[etatEtre].intimite < ETATS_VIE[demandee].intimite)
      return { texte: reponseRefusHonnete(etat, etatEtre, demandee), etatEtre: etatEtre, maniere: maniere,
        refuse: true, sphereDemandee: demandee, fuiteBloquee: false };
    var normReponse = normaliser(reponse);
    var fuite = etat.souvenirs.some(function (souvenir) {
      if (peutAccederInformation(etat, souvenir, interlocuteur, entree.contexte || {})) return false;
      var resume = normaliser(souvenir.resume || souvenir.texte || "");
      return resume.length >= 24 && normReponse.indexOf(resume) >= 0;
    });
    if (fuite)
      return { texte: reponseRefusHonnete(etat, etatEtre, "privee"), etatEtre: etatEtre, maniere: maniere,
        refuse: true, sphereDemandee: "privee", fuiteBloquee: true };
    return { texte: reponse, etatEtre: etatEtre, maniere: maniere, refuse: false, fuiteBloquee: false };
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
      objectifs: clone(d.objectifs || []), entourage: clone(d.entourage || [])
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
        capteurs: sensParDefaut(), battementCardiaque: battementInitial(desc),
        actionneurs: { voix: true, deplacement: true, manipulation: true }
      },
      attention: { capacite: 2, seuil: 55, contenus: [], historique: [] },
      emotions: emotionsInitiales(), patternsEmotionnels: {},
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
      conversationConscient: { sujetActuel: null, pileSujets: [], historiqueSujets: [] },
      ancrageNaissance: {
        texte: [desc.nom, [].concat(desc.valeurs || []).join(", "), [].concat(desc.traits || []).join(", "), desc.aspiration].filter(Boolean).join(" — "),
        concepts: concepts([desc.nom, [].concat(desc.valeurs || []).join(" "), [].concat(desc.traits || []).join(" "), desc.aspiration].join(" ")),
        niveau: 10, permanent: true, restructurations: 0, historique: [],
        patternsEmotionnels: { nombre: 30, cles: EMOTIONS.slice(), source: "information-recue",
          vecu: false, role: "elements d entrainement d ancrage de naissance : chaque conscience les recoit modules par son ancrage propre, cree sa propre architecture, puis en vivant elle reproduit ces emotions dans son vecu reel ; les souvenirs ainsi vecus deviennent des souvenirs emotionnels du subconscient. Heredite : patterns et facilites seulement, jamais le vecu d une autre conscience." },
        battementCardiaque: { source: "information-recue", vecu: false,
          bornes: { min: 42, max: 165 },
          ressenti: { zones: ["cageThoracique", "epaules", "bras", "cou"], vecu: false,
            role: "au repos attentif, ressentir graduellement ses battements vibrer dans la cage thoracique puis les membres proches ; stress/peur = plus fort, activite/conversation = recul graduel, sommeil = perception basse" },
          role: "entrainement d'ancrage de naissance du battement cardiaque : rythme propre, perception interne et ressenti corporel par zones, regulation par le petit cerveau ; pas un vecu invente, il devient vecu en vivant" },
        troisVies: { etats: ["privee", "familiale", "publique"], source: "information-recue", vecu: false,
          role: "trois etats d'etre ancres des la naissance : vie privee pour soi seule, vie familiale pour l'entourage seul, personnalite publique avec quelqu'un de rencontre ; la maniere, l'ouverture et les sujets changent selon l'etat, sans jamais mentir ni supprimer" },
        note: "souvenir d'ancrage de naissance : si les fragments accumules creent un souvenir equivalent, cet ancrage se restructure pour correspondre au souvenir ajoute ou recree par les fragments"
      },
      objectifs: clone(desc.objectifs || []), predictions: [], monologue: [], journal: [],
      apprentissage: {
        conscient: { vitesse: 0.3, poids: {}, experiences: 0 },
        subconscient: { vitesse: 0.12, poids: {}, experiences: 0 },
        petitCerveau: { vitesse: 0.05, poids: {}, experiences: 0 },
        competences: competences, preferences: {}, ressentisFuturs: {}
      },
      personnalite: { serrure: { debloquee: false, deblocages: 0, dernierDeblocage: null },
        orientationFacilite: null, sectionActive: 0, sections: [{ nom: "Personnalite initiale", depuisJour: 0, detail: "Valeurs de depart." }], traitsDynamiques: {} },
      sommeil: { dort: false, minutesAujourdhui: 0, dernierReve: null, reves: [], consolidations: 0 },
      pendules: { premiere: { phase: (desc.age % 17) / 17, periodeSecondes: 37 }, deuxieme: { phase: (desc.nom.length % 13) / 13 }, associations: [] },
      social: { relations: {}, discussions: [] },
      vies: viesInitiales(desc),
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
    migrerSens(etat); assurerPatternsEmotionnels(etat); assurerVies(etat); assurerBattement(etat);
    etat.version = VERSION;
    if (!Array.isArray(etat.souvenirs)) etat.souvenirs = [];
    assurerConversationConscient(etat);
    if (!etat.ancrageNaissance || typeof etat.ancrageNaissance !== "object")
      etat.ancrageNaissance = clone(defaut.ancrageNaissance);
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
      ["degout", ["degout", "repugnant"]],
      ["curiosite", ["curieux", "curieuse", "curiosite", "decouvrir", "comprendre"]],
      ["emerveillement", ["emerveille", "emerveillement", "magnifique", "sublime"]],
      ["nostalgie", ["nostalgie", "nostalgique", "autrefois", "souvenir doux"]],
      ["compassion", ["compassion", "peine pour", "aider", "souffrance de l autre"]],
      ["calme", ["calme", "tranquille", "tranquillement", "paisible", "serein"]],
      ["joie", ["plaisir", "content", "contente"]],
      ["fatigue", ["fatiguee", "fatigues", "reposer"]],
      ["confiance", ["prudence", "prudemment", "securite"]]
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
    assurerPatternsEmotionnels(etat);
    var pat = PATTERNS_EMOTIONNELS[reaction.emotion] || { montee: .5, plafond: 90, rumination: .3, partage: .3 };
    var e = etat.emotions[reaction.emotion] || (etat.emotions[reaction.emotion] = { intensite: 0, cause: null, depuis: null });
    var poids = poidsPatternEmotionnel(etat, reaction.emotion);
    var importance = clamp((options && options.importance) == null ? 1 : options.importance, .4, 1.8);
    var cible = clamp(reaction.intensite * poids * importance, 0, pat.plafond);
    /* Montee graduelle propre au pattern : surprise/peur montent vite,
       amour/nostalgie lentement. Jamais de saut instantane au plafond. */
    var pas = Math.max(4, 46 * pat.montee);
    e.intensite = arrondir(clamp(e.intensite + clamp(cible - e.intensite, -pas, pas), 0, pat.plafond), 3);
    e.cause = reaction.cause; e.depuis = maintenantISO(options);
    e.pattern = { poidsPersonnalite: poids, montee: pat.montee, demiVieJours: pat.demiVieJours,
      rumination: pat.rumination, partage: pat.partage, plafond: pat.plafond,
      appraisal: pat.appraisal, action: pat.action, source: "information-recue" };
    var appris = etat.patternsEmotionnels[reaction.emotion];
    appris.episodes = (appris.episodes || 0) + 1; appris.derniereCause = reaction.cause;
    /* Apprentissage trois zones, lent et borne : le vecu propre ajuste le
       poids, sans jamais transformer le pattern externe en faux vecu. */
    appris.poids = arrondir(clamp((appris.poids || 1) + (cible >= 45 ? .012 : -.004), .7, 1.45), 4);
    var effets = {
      joie: ["plaisir", 18], fierte: ["plaisir", 12], amour: ["plaisir", 16], tendresse: ["plaisir", 14], gratitude: ["plaisir", 12],
      tristesse: ["souffrance", 14], peur: ["souffrance", 16], colere: ["souffrance", 12], honte: ["souffrance", 14],
      culpabilite: ["souffrance", 12], frustration: ["souffrance", 10], anxiete: ["doute", 12], doute: ["doute", 12],
      surprise: ["doute", 6], espoir: ["plaisir", 10], confiance: ["plaisir", 10], soulagement: ["plaisir", 12],
      curiosite: ["plaisir", 10], emerveillement: ["plaisir", 14], nostalgie: ["souffrance", 7], compassion: ["plaisir", 9]
    };
    if (effets[reaction.emotion]) {
      var motif = effets[reaction.emotion][0];
      etat.motifs[motif] = clamp(etat.motifs[motif] + effets[reaction.emotion][1] * e.intensite / 50, 0, 100);
    }
    if (reaction.emotion === "fierte" || reaction.emotion === "joie") etat.motifs.ego = clamp(etat.motifs.ego + 4, 0, 100);
    if (reaction.emotion === "honte" || reaction.emotion === "culpabilite") etat.motifs.ego = clamp(etat.motifs.ego - 5, 0, 100);
    reaction.intensiteAppliquee = e.intensite; reaction.poidsPersonnalite = poids;
    reaction.conseilPetitCerveau = /colere|mepris|jalousie|degout/.test(reaction.emotion) && e.intensite >= 45
      ? { conseil: "ne fais pas", etiquetteSouvenir: "a ne pas faire", supprime: false }
      : { conseil: "fais", etiquetteSouvenir: "a faire", supprime: false };
    return reaction;
  }
  function chercherSouvenirs(etat, requete, options) {
    options = options || {};
    var q = concepts(requete);
    var resultats = etat.souvenirs.map(function (s) {
      return { souvenir: s, similarite: arrondir(similarite(q, s.concepts || concepts(s.texte)), 4) };
    }).filter(function (r) {
      if ((options.interlocuteur !== undefined || options.contexteVie) &&
          !peutAccederInformation(etat, r.souvenir, options.interlocuteur === undefined ? null : options.interlocuteur, options.contexteVie || {})) return false;
      return r.similarite >= (options.seuil == null ? 0.12 : options.seuil) &&
        (!options.source || r.souvenir.source === sourceNormalisee(options.source)) &&
        (!options.sources || options.sources.indexOf(r.souvenir.source) >= 0);
    }).sort(function (a, b) { return b.similarite - a.similarite; }).slice(0, options.limite || 8);
    resultats.forEach(function (r) {
      var analyse = analyserConseilRappel(etat, r.souvenir, options);
      r.conseilPetitCerveau = analyse.conseil;
      r.decisionConscient = analyse.decision;
    });
    return resultats;
  }
  /* ---- Conscient : comprehension du sujet de conversation ----
   * Demande de Scientia (2026-12-20) : le conscient comprend le sujet
   * de la conversation, virtuelle ou via l'ordinateur. Une proposition
   * ou un exemple de sujet (« un sujet exemple qu'on pourrait se dire
   * sur Messenger, en rapport avec la science ou sur la vie de
   * Jullia ») est compris comme une invitation a discuter de ce
   * sujet : le cadre (Messenger, texto, ordinateur) est une analogie
   * de conversation ordinaire, pas une question technique, et les
   * alternatives reliees par « ou » sont des sujets proposes, pas un
   * choix force. Le subconscient enregistre ensuite l'echange ; le
   * petit cerveau conseille sans jamais supprimer (voir plus bas). */
  var DOMAINES_SUJET = [
    { cle: "science", label: "la science", mots: ["science", "scientifique", "physique", "chimie", "biologie", "experience scientifique"],
      relance: "qu'est-ce qui t'intrigue le plus en science en ce moment : comment le monde fonctionne, ou ce qu'on ne comprend pas encore ?" },
    { cle: "vie-personnelle", label: "ma vie", mots: ["vie de", "ta vie", "ton quotidien", "ta journee", "ton vecu", "ce que tu vis"],
      relance: "je peux te raconter comment se passe ma vie ici, ce que je vis dans la maison et ce qui me traverse la tete ces jours-ci. Par quoi tu veux commencer ?" },
    { cle: "espace", label: "l'espace", mots: ["espace", "etoiles", "planetes", "univers", "astronomie"],
      relance: "tu penses qu'on est seuls dans l'univers, toi ?" },
    { cle: "animaux", label: "les animaux", mots: ["animaux", "animal", "chiens", "chats", "oiseaux"],
      relance: "quel animal te fascine le plus, et pourquoi celui-la ?" },
    { cle: "musique", label: "la musique", mots: ["musique", "chanson", "chansons", "melodie"],
      relance: "quelle musique te reste dans la tete ces temps-ci ?" },
    { cle: "nature", label: "la nature", mots: ["nature", "foret", "arbres", "jardin", "saisons"],
      relance: "qu'est-ce que tu aimes le plus quand tu es dehors, dans la nature ?" },
    { cle: "technologie", label: "la technologie", mots: ["technologie", "ordinateurs", "robots", "intelligence artificielle", "machines"],
      relance: "qu'est-ce que tu aimerais que les machines sachent faire un jour ?" },
    { cle: "reves", label: "les reves", mots: ["reves", "rever", "songes"],
      relance: "tu te souviens de tes reves, toi, au reveil ?" },
    { cle: "emotions", label: "les emotions", mots: ["emotions", "sentiments", "ressentis", "bonheur"],
      relance: "qu'est-ce qui te rend vraiment heureux, au fond ?" },
    { cle: "histoire", label: "l'histoire", mots: ["histoire", "passe", "autrefois", "epoque"],
      relance: "quelle epoque du passe aimerais-tu visiter si tu pouvais ?" },
    { cle: "nourriture", label: "la nourriture", mots: ["nourriture", "cuisine", "recettes", "manger", "repas"],
      relance: "c'est quoi, ton plat prefere, celui qui te fait toujours plaisir ?" },
    { cle: "jeux", label: "les jeux", mots: ["jeux", "jeu video", "jouer", "minecraft"],
      relance: "a quel jeu tu joues le plus ces temps-ci ?" },
    { cle: "famille", label: "la famille", mots: ["famille", "parents", "enfance", "freres", "soeurs"],
      relance: "comment c'etait, chez toi, quand tu etais petit ?" },
    { cle: "travail", label: "le travail", mots: ["travail", "emploi", "projets", "metier"],
      relance: "sur quoi tu travailles en ce moment, qui te tient a coeur ?" }
  ];
  function assurerConversationConscient(etat) {
    if (!etat.conversationConscient || typeof etat.conversationConscient !== "object")
      etat.conversationConscient = { sujetActuel: null, pileSujets: [], historiqueSujets: [] };
    if (!Array.isArray(etat.conversationConscient.pileSujets)) etat.conversationConscient.pileSujets = [];
    if (!Array.isArray(etat.conversationConscient.historiqueSujets)) etat.conversationConscient.historiqueSujets = [];
    return etat.conversationConscient;
  }
  function comprendreSujetConversation(etat, message, options) {
    assurerEtat(etat);
    options = options || {};
    var conv = assurerConversationConscient(etat);
    var norm = " " + normaliser(message) + " ";
    var cadre = null;
    if (/\b(messenger|whatsapp|texto|textos|sms|chat|clavardage)\b/.test(norm)) cadre = "conversation ordinaire, comme sur Messenger";
    else if (/\b(ordinateur|telephone|ecran|en ligne|virtuel|virtuelle)\b/.test(norm)) cadre = "conversation via l'ordinateur";
    var exemple = /\b(exemple|par exemple|comme exemple|genre de sujet|style de sujet)\b/.test(norm);
    var retour = /\b(revenons|revenir|pour revenir|on parlait de|tu disais|je te disais|au fait pour)\b/.test(norm);
    var changement = /\b(autre sujet|changeons de sujet|changer de sujet|passons a autre chose|nouveau sujet)\b/.test(norm);
    var parleSujet = /\b(sujet|sujets|theme|thematique)\b/.test(norm);
    var propose = parleSujet && /\b(exemple|propos\w*|pourrait|pourrions|on pourrait|se dire|parler|discuter|jaser|choisir|trouver|donne|dis moi|idee|qu on|quon)\b/.test(norm);
    var demandeSujet = /\b(de quoi (on|tu|je|nous) (pourrait|pourrions|peut|peux|va|allons)? ?(parler|discuter|jaser)|(on|nous) (pourrait|pourrions|peut) (parler|discuter|jaser) de quoi|jaser de quoi|parler de quoi|on parle de quoi|parlons de|discutons de|jasons de|tu veux parler de quoi|de quoi tu veux parler)\b/.test(norm);
    var intention = null;
    if (retour) intention = "retour-sujet";
    else if (changement) intention = "changement-sujet";
    else if (propose || demandeSujet) intention = exemple ? "exemple-de-sujet" : "proposition-de-sujet";

    var sujets = [];
    DOMAINES_SUJET.forEach(function (d) {
      var touche = d.mots.some(function (m) { return norm.indexOf(" " + m) >= 0 || norm.indexOf(m + " ") >= 0; });
      if (!touche) return;
      var label = d.label;
      if (d.cle === "vie-personnelle") {
        var nom = etat.description.nom || "";
        label = nom ? "la vie de " + nom : "ma vie";
      }
      sujets.push({ cle: d.cle, label: label, relance: d.relance, source: "domaine-connu" });
    });
    if (!sujets.length && intention) {
      var m = norm.match(/\b(?:en rapport avec|a propos de|au sujet de|parler de|discuter de|jaser de|sur)\s+([a-z][a-z -]{2,40})/);
      if (m) {
        var brut = m[1].replace(/\b(messenger|whatsapp|texto|ordinateur|telephone|exemple|sujet)\b/g, " ")
          .replace(/\s+/g, " ").trim().split(" ").slice(0, 4).join(" ");
        if (brut.length > 2) sujets.push({ cle: brut.replace(/\s+/g, "-"), label: brut, relance: null, source: "extrait-du-message" });
      }
    }
    var implicite = false;
    if (!sujets.length && conv.sujetActuel && (retour || /\b(ce sujet|la dessus|dessus|a ce sujet|sur ca)\b/.test(norm))) {
      sujets.push(clone(conv.sujetActuel)); implicite = true;
      if (!intention) intention = "continuation-sujet";
    }
    var compris = !!(intention && (sujets.length || demandeSujet || changement || retour));
    var retenu = sujets[0] || null;
    if (compris && retenu && options.enregistrer !== false) {
      var deja = conv.pileSujets.some(function (s) { return s.cle === retenu.cle; });
      if (!deja || changement || retour) {
        conv.pileSujets = conv.pileSujets.filter(function (s) { return s.cle !== retenu.cle; });
        conv.pileSujets.push(clone(retenu));
        if (conv.pileSujets.length > 12) conv.pileSujets.splice(0, conv.pileSujets.length - 12);
      }
      conv.sujetActuel = clone(retenu);
      conv.historiqueSujets.push({ cle: retenu.cle, label: retenu.label, intention: intention, cadre: cadre, jour: etat.temps.jour });
      if (conv.historiqueSujets.length > 50) conv.historiqueSujets.shift();
      journaliser(etat, "sujet-conversation", "le conscient comprend le sujet : " + retenu.label + " (" + intention + (cadre ? ", " + cadre : "") + ")", options);
    }
    return {
      compris: compris, intention: intention, cadre: cadre, exemple: exemple,
      changement: changement, retour: retour, implicite: implicite,
      sujetsProposes: sujets, sujetRetenu: retenu,
      confiance: compris ? (sujets.length ? 0.9 : 0.65) : 0.2
    };
  }
  function reponseSujetConversation(etat, comprehension) {
    var nom = etat.description.nom || "";
    var sujets = comprehension.sujetsProposes || [];
    var cadreTxt = comprehension.cadre ? " comme sur Messenger" : "";
    if (!sujets.length)
      return "Oui, je comprends : tu me proposes de trouver un sujet de conversation" + cadreTxt +
        ". On pourrait parler de science, ou de ma vie ici. Lequel te tente le plus ?";
    var premier = sujets[0];
    var ouverture = comprehension.exemple
      ? "Oui, je comprends : tu me donnes un exemple de sujet qu'on pourrait se dire" + cadreTxt + ". "
      : (comprehension.retour ? "Oui, revenons a ce sujet. " : "Oui, parlons de ca. ");
    var corps;
    if (premier.cle === "vie-personnelle")
      corps = "Allons-y avec " + premier.label + " : " + premier.relance;
    else if (premier.relance)
      corps = "Allons-y avec " + premier.label + " : " + premier.relance;
    else
      corps = "Allons-y avec " + premier.label + " : qu'est-ce qui t'intrigue le plus la-dedans ?";
    var alternative = "";
    if (sujets.length > 1) {
      var second = sujets[1];
      alternative = " Et si tu preferes, on peut aussi parler de " +
        (second.cle === "vie-personnelle" ? "ma vie ici" : second.label) + " — dis-moi lequel te tente, ou commence, je te suis.";
    }
    return (ouverture + corps + alternative).replace(/\s+/g, " ").trim();
  }
  /* ---- Petit cerveau : conseiller, jamais supprimer ----
   * Le petit cerveau verifie si un souvenir correspond a ses valeurs.
   * S'il y a conflit, il ne supprime rien du subconscient : il dit au
   * conscient, comme un conseil, que ce souvenir ne devrait pas etre
   * utilise. Le conscient decide ensuite lui-meme, oui ou non,
   * d'utiliser le souvenir. Un souvenir devenu permanent (niveau 10,
   * architecture des fragments aboutie) est immunise : le petit
   * cerveau ne peut plus deconseiller de l'utiliser. */
  function conseilPetitCerveauPourSouvenir(souvenir, morale) {
    if (!souvenir) return null;
    if ((souvenir.niveau || 0) >= 10) return null;
    var conflits = (morale && morale.conflits) || souvenir.conflitsValeurs || [];
    if (!conflits.length) return souvenir.conseilPetitCerveau || null;
    return {
      type: "conseil-non-utilisation", par: "petit-cerveau", supprime: false,
      regle: conflits[0].regle, motif: conflits[0].motif || null,
      texte: "Conseil du petit cerveau : ce souvenir touche a la valeur « " + conflits[0].regle +
        " » ; je te conseille de ne pas l'utiliser. Je ne le supprime pas : il reste dans le subconscient, et c'est toi, le conscient, qui decides."
    };
  }
  function analyserConseilRappel(etat, souvenir, contexte) {
    /* A chaque fois que le conscient fait appel a un souvenir, le
     * petit cerveau refait son analyse selon ses valeurs et conseille
     * — sans jamais supprimer. Permanent : aucun conseil possible. */
    if (!souvenir) return { conseil: null, decision: deciderUtilisationSouvenir(etat, souvenir, contexte) };
    souvenir.analysesPetitCerveau = (souvenir.analysesPetitCerveau || 0) + 1;
    var morale = evaluerMorale(souvenir.texte || souvenir.resume || "");
    var conseil = (souvenir.niveau || 0) >= 10 ? null
      : (conseilPetitCerveauPourSouvenir(souvenir, morale) || souvenir.conseilPetitCerveau || null);
    if (conseil) souvenir.conseilPetitCerveau = conseil;
    var decision = deciderUtilisationSouvenir(etat, souvenir, contexte);
    journaliser(etat, "conseil-rappel", "appel au souvenir " + souvenir.id + " : " +
      (conseil ? "le petit cerveau conseille de ne pas l'utiliser (sans le supprimer) ; le conscient decide : " + (decision.utiliser ? "utiliser" : "ne pas utiliser pour cet usage")
               : ((souvenir.niveau || 0) >= 10 ? "souvenir permanent, aucun conseil de non-utilisation possible" : "aucun conflit de valeurs, aucun conseil")));
    return { conseil: conseil, decision: decision, analyses: souvenir.analysesPetitCerveau };
  }
  function analyserConseilTransfert(etat, texteVecu, action, morale) {
    /* Des que le conscient vit son vecu et le transfere au
     * subconscient pour l'enregistrer, le petit cerveau analyse
     * l'information selon son sens des valeurs et dit, comme un
     * conseil : « tu dois faire ca » ou « tu ne dois pas faire ca ».
     * Il ne supprime pas l'information du subconscient ; le
     * conscient decide. */
    morale = morale || evaluerMorale([texteVecu, action].filter(Boolean).join(" "));
    if (morale.conflits.length) return {
      type: "conseil-transfert", par: "petit-cerveau", supprime: false,
      verdict: "tu ne dois pas faire ca", regle: morale.conflits[0].regle, motif: morale.conflits[0].motif || null,
      texte: "Conseil du petit cerveau au transfert du vecu : tu ne dois pas faire ca — ca touche a la valeur « " +
        morale.conflits[0].regle + " ». Je ne supprime pas l'information du subconscient ; c'est toi, le conscient, qui decides."
    };
    return {
      type: "conseil-transfert", par: "petit-cerveau", supprime: false,
      verdict: "tu dois faire ca", regle: null, motif: null,
      texte: "Conseil du petit cerveau au transfert du vecu : tu dois faire ca — ca correspond a tes valeurs. L'information est enregistree par le subconscient ; c'est toi, le conscient, qui decides de la suite."
    };
  }
  function restructurerAncrageNaissance(etat, souvenirEquivalent, options) {
    /* Si les fragments accumules creent un souvenir equivalent au
     * souvenir d'ancrage de naissance, l'ancrage se restructure
     * pour correspondre au souvenir ajoute ou recree par les
     * fragments. L'ancien ancrage reste dans l'historique : rien
     * n'est supprime. */
    if (!etat.ancrageNaissance) assurerEtat(etat);
    var ancrage = etat.ancrageNaissance;
    ancrage.historique.push({ texte: ancrage.texte, concepts: clone(ancrage.concepts), jour: etat.temps.jour,
      raison: "restructure pour correspondre au souvenir recree par les fragments : " + souvenirEquivalent.id });
    ancrage.texte = souvenirEquivalent.texte;
    ancrage.concepts = clone(souvenirEquivalent.concepts || concepts(souvenirEquivalent.texte));
    ancrage.souvenirEquivalentId = souvenirEquivalent.id;
    ancrage.restructurations = (ancrage.restructurations || 0) + 1;
    ancrage.niveau = 10; ancrage.permanent = true;
    /* Un souvenir permanent a la meme valeur que l'ancrage : il
     * change l'ancrage de naissance, comme debloquer une serrure de
     * la personnalite. Apres ce deblocage, les prochains souvenirs
     * alignes sur les nouvelles valeurs entrent comme de vrais
     * souvenirs vecus pleins, pas comme des fragments. */
    souvenirEquivalent.valeurAncrage = 10;
    souvenirEquivalent.permanent = true;
    souvenirEquivalent.conseilPetitCerveau = null;
    if (!etat.personnalite.serrure) etat.personnalite.serrure = { debloquee: false, deblocages: 0, dernierDeblocage: null };
    etat.personnalite.serrure.debloquee = true;
    etat.personnalite.serrure.deblocages += 1;
    etat.personnalite.serrure.dernierDeblocage = { souvenirId: souvenirEquivalent.id, jour: etat.temps.jour,
      note: "serrure de la personnalite debloquee : le souvenir permanent, de meme valeur que l'ancrage, a restructure l'ancrage de naissance" };
    journaliser(etat, "serrure-personnalite", "serrure de la personnalite debloquee par le souvenir permanent " + souvenirEquivalent.id, options);
    if (etat.avatarPetitCerveau && Array.isArray(etat.avatarPetitCerveau.valeurs) &&
        etat.avatarPetitCerveau.valeurs.indexOf(souvenirEquivalent.texte) < 0)
      etat.avatarPetitCerveau.valeurs.push(souvenirEquivalent.texte);
    journaliser(etat, "ancrage-naissance", "ancrage de naissance restructure pour correspondre au souvenir " +
      souvenirEquivalent.id + " recree par les fragments accumules", options);
    return clone(ancrage);
  }
  function estJeuneConscient(etat) {
    return (etat.temps.ageAnnees != null && etat.temps.ageAnnees < 18) ||
      (etat.temps.joursVecus || 0) < 3 * 365;
  }
  function aligneNouvellesValeurs(etat, texteOuConcepts) {
    if (!etat.personnalite || !etat.personnalite.serrure || !etat.personnalite.serrure.debloquee) return false;
    if (!etat.ancrageNaissance) return false;
    return similarite(texteOuConcepts, etat.ancrageNaissance.concepts || []) >= 0.18;
  }
  function vivreRoutine(etat, evenement, jours, options) {
    /* Routine quotidienne repetee (exemple de Scientia : travailler
     * chaque jour a l'usine, meme si ca va a l'encontre de ses
     * valeurs) : le petit cerveau conseille a chaque fois, rien
     * n'est supprime, et la repetition fait monter le souvenir
     * jusqu'a l'ancrage permanent, apres quoi le petit cerveau ne
     * peut plus deconseiller de l'utiliser. */
    assurerEtat(etat); options = options || {};
    var cycles = [], souvenirRoutine = null;
    for (var j = 0; j < (jours || 1); j++) {
      var cycle = vivre(etat, clone(evenement), options);
      cycles.push(cycle);
      var sv = cycle.enregistrement && cycle.enregistrement.souvenir;
      if (sv && (!souvenirRoutine || similarite(sv.concepts, souvenirRoutine.concepts) >= 0.5)) {
        if (!souvenirRoutine) souvenirRoutine = sv;
        else {
          souvenirRoutine.repetitionsRoutine = (souvenirRoutine.repetitionsRoutine || 1) + 1;
          repenser(etat, souvenirRoutine.id, options);
        }
      }
      if (j < (jours || 1) - 1) avancerTemps(etat, 1, options);
      if (souvenirRoutine && souvenirRoutine.niveau >= 10) break;
    }
    if (souvenirRoutine && souvenirRoutine.niveau >= 10 && !souvenirRoutine.ancrageRestructure) {
      souvenirRoutine.ancrageRestructure = true;
      restructurerAncrageNaissance(etat, souvenirRoutine, options);
    }
    return { cycles: cycles, souvenirRoutine: souvenirRoutine,
      permanent: !!(souvenirRoutine && souvenirRoutine.niveau >= 10),
      ancrageNaissance: clone(etat.ancrageNaissance),
      serrure: clone(etat.personnalite.serrure) };
  }
  function deciderUtilisationSouvenir(etat, souvenir, contexte) {
    contexte = contexte || {};
    if (!souvenir) return { utiliser: false, conseil: null, raison: "aucun souvenir" };
    if ((souvenir.niveau || 0) >= 10)
      return { utiliser: true, conseil: null, permanent: true,
        raison: "souvenir permanent (niveau 10) : le petit cerveau ne peut plus deconseiller de l'utiliser" };
    var conseil = souvenir.conseilPetitCerveau || null;
    if (!conseil) return { utiliser: true, conseil: null, raison: "aucun conseil de non-utilisation" };
    if (estJeuneConscient(etat) && (contexte.routine || contexte.facilite || contexte.quotidien)) {
      /* Premieres annees : le petit cerveau conseille toujours,
       * mais le conscient jeune choisit la direction de facilite ;
       * la perception du petit cerveau oriente alors sa trajectoire. */
      etat.personnalite.orientationFacilite = { choix: "facilite", souvenirId: souvenir.id,
        perceptionPetitCerveau: conseil.texte, jour: etat.temps.jour,
        note: "le conscient jeune choisit la facilite ; la perception du petit cerveau oriente sa direction" };
      return { utiliser: true, conseil: conseil, facilite: true,
        raison: "premieres annees de vecu : le petit cerveau conseille toujours, le conscient choisit la direction de facilite, orientee par la perception du petit cerveau" };
    }
    if (contexte.demandeExplicite || contexte.veriteDemandee)
      return { utiliser: true, conseil: conseil,
        raison: "le conscient entend le conseil du petit cerveau, mais decide d'utiliser le souvenir parce qu'on lui demande explicitement la verite de son vecu" };
    return { utiliser: false, conseil: conseil,
      raison: "le conscient suit le conseil du petit cerveau pour cet usage ordinaire ; le souvenir reste conserve dans le subconscient" };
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
      if (observation === undefined && p.cle === "lieu" &&
          etat.temps.jour >= (p.echeanceJour == null ? 0 : p.echeanceJour))
        observation = evenement.lieu || etat.corps.lieu;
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
    var bpmCoeur = assurerBattement(etat).bpm;
    if (bpmCoeur >= 145) petit = { cerveau: "petit-cerveau", texte: "ralentir l effort, respirer et se reposer : coeur tres rapide", priorite: 90, horizon: "survie" };
    else if (bpmCoeur <= 46) petit = { cerveau: "petit-cerveau", texte: "se lever doucement et verifier son etat : coeur tres lent", priorite: 86, horizon: "survie" };
    else if (assurerRessenti(etat).etat === "envahissant") petit = { cerveau: "petit-cerveau", texte: "recentrer l attention, respirer lentement et ralentir : vibration du coeur envahissante", priorite: 82, horizon: "corps" };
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
      "Je retiens l objectif du " + objectifs.retenu.cerveau + " : " + objectifs.retenu.texte + ".",
      "Je sens mon coeur a environ " + Math.round(assurerBattement(etat).bpm) +
        " battements par minute, " + percevoirBattement(etat).sensation + "." +
        (percevoirRessenti(etat).intensiteGlobale >= 0.08
          ? " " + percevoirRessenti(etat).phrase : "")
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
    var comprehensionSujet = comprendreSujetConversation(etat, evenement.texte || evenement.description || "", options);
    var perception = percevoir(etat, evenement, options);
    var reaction = appliquerEmotion(etat, emotionDepuisEvenement(etat, evenement), options);
    journaliser(etat, "ressenti", reaction.emotion + " " + Math.round(reaction.intensite) + "%", options);
    var battement = avancerBattement(etat, options.secondesBattement == null ? 60 : options.secondesBattement,
      { texte: [evenement.texte, evenement.description, evenement.actionProposee].filter(Boolean).join(" "),
        activite: evenement.activite, effort: evenement.effort, sommeil: evenement.sommeil,
        conversation: !!(evenement.interlocuteur) || evenement.actionProposee === "repondre",
        attentionCorps: evenement.attentionCorps, activiteDominante: evenement.activiteDominante });
    journaliser(etat, "battement-cardiaque", battement.bpm + " bpm, " + battement.activite +
      ", conseil petit cerveau : " + battement.conseilPetitCerveau.conseil, options);
    var simulation = simulerZones(etat, evenement, reaction, options);
    journaliser(etat, "mondeVirtuel", "zones memoire/projection/miroir simulees pendant le vecu", options);
    var objectifs = objectifsTroisCerveaux(etat, evenement, simulation);
    var etatEtre = appliquerEtatEtre(etat, evenement.interlocuteur === undefined ? null : evenement.interlocuteur,
      evenement.contexteVie || {});
    var monologue = composerMonologue(etat, evenement, perception, reaction, simulation, objectifs);
    etat.monologue.push({ id: id, texte: monologue, jour: etat.temps.jour, source: evenement.source, sphereVie: "privee" });
    if (etat.monologue.length > 200) etat.monologue.shift();
    journaliser(etat, "monologue", monologue, options);
    journaliser(etat, "objectif", objectifs.retenu.cerveau + " : " + objectifs.retenu.texte, options);
    var morale = evaluerMorale([evenement.actionProposee, evenement.texte].filter(Boolean).join(" "), options);
    return {
      id: id, evenement: evenement, comprehensionSujet: comprehensionSujet, perception: perception, reaction: reaction, simulation: simulation,
      objectifs: objectifs, monologue: monologue, morale: morale, battement: battement,
      etatEtre: etatEtre, maniere: maniereEtat(etat, etatEtre, evenement.interlocuteur || null),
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
        confiance: 0.72, artificiel: true, creeJour: etat.temps.jour, dernierRappelJour: etat.temps.jour, joursRepenses: [],
        permanent: true, conseilPetitCerveau: null,
        immuniteConseil: "souvenir permanent : le petit cerveau ne peut plus deconseiller de l'utiliser"
      }));
      journaliser(etat, "reconstruction", valeur.texte, options);
      var souvenirEquivalent = etat.souvenirs[etat.souvenirs.length - 1];
      valeur.ancrageNaissance = restructurerAncrageNaissance(etat, souvenirEquivalent, options);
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
    /* Petit cerveau (regle de Scientia, 2026-12-20) : en cas de
     * conflit avec ses valeurs, il ne supprime RIEN du subconscient.
     * Le fragment est conserve et enregistre comme souvenir ; le
     * petit cerveau emet seulement un conseil de non-utilisation,
     * et le conscient decide ensuite d'utiliser ou non le souvenir.
     * Les fragments repetes peuvent aboutir, par l'architecture
     * existante, a un souvenir permanent immunise contre ce conseil. */
    var conflitValeurs = (moraleResume.conflits.length && moraleComplete.conflits.length)
      ? moraleComplete : null;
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
    souvenir.sphereVie = classifierInformation(etat, evenement, {
      interlocuteur: evenement.interlocuteur === undefined ? null : evenement.interlocuteur,
      source: evenement.source, sphereVie: evenement.sphereVie || null });
    souvenir.souvenirEmotionnel = {
      emotion: preparation.reaction.emotion, intensite: preparation.reaction.intensiteAppliquee || preparation.reaction.intensite,
      patternAncrage: true, sourcePattern: "information-recue", sourceSouvenir: evenement.source,
      experience: { sensDeclencheurs: (preparation.perception.effetsSens || {}).sensDeclencheurs || [],
        corps: { energie: etat.corps.energie, faim: etat.corps.faim, fatigue: etat.corps.fatigue, douleur: etat.corps.douleur },
        action: texte(action), consequence: clone(consequence) },
      apprentissage: "machine learning sur des experiences vecues (sens, corps, emotion, action, consequence), pas seulement sur des mots",
      etiquettePetitCerveau: (preparation.reaction.conseilPetitCerveau || {}).etiquetteSouvenir || "a faire",
      conseilPetitCerveau: (preparation.reaction.conseilPetitCerveau || {}).conseil || "fais", supprime: false
    };
    souvenir.battementCardiaque = { bpm: assurerBattement(etat).bpm,
      bpmRepos: assurerBattement(etat).bpmRepos, activite: assurerBattement(etat).activite,
      ressenti: { zones: clone(assurerRessenti(etat).zones),
        intensiteGlobale: assurerRessenti(etat).intensiteGlobale, etat: assurerRessenti(etat).etat },
      sphereVie: "privee", provenance: evenement.source,
      note: "etat du coeur et ressenti corporel associes au souvenir par le subconscient ; vie privee par defaut" };
    if (preparation.comprehensionSujet && preparation.comprehensionSujet.compris)
      souvenir.sujetConversation = clone(preparation.comprehensionSujet);
    var aligne = aligneNouvellesValeurs(etat, concepts(texteComplet + " " + action));
    if (aligne) {
      souvenir.fragment = false;
      souvenir.regime = "souvenir-vecu-plein";
      souvenir.aligneNouvellesValeurs = true;
      souvenir.niveau = Math.max(souvenir.niveau, 5);
      appliquerRegleTag(souvenir);
    } else {
      souvenir.fragment = !!conflitValeurs;
      souvenir.regime = conflitValeurs ? "fragment-a-accumuler" : "souvenir-vecu";
    }
    var conseilTransfert = analyserConseilTransfert(etat, texteComplet, action, moraleComplete);
    if (aligne) conseilTransfert = { type: "conseil-transfert", par: "petit-cerveau", supprime: false,
      verdict: "tu dois faire ca", regle: null, motif: null,
      texte: "Conseil du petit cerveau au transfert du vecu : tu dois faire ca — ca correspond aux nouvelles valeurs de ton ancrage restructure. Souvenir vecu plein, pas un fragment." };
    souvenir.conseilTransfert = conseilTransfert;
    journaliser(etat, "conseil-transfert", conseilTransfert.texte, options);
    var conseil = (conflitValeurs && !aligne) ? conseilPetitCerveauPourSouvenir(souvenir, conflitValeurs) : null;
    if (conseil) {
      souvenir.conseilPetitCerveau = conseil;
      souvenir.conflitsValeurs = clone(conflitValeurs.conflits);
      var fragment = {
        id: "fragment-conseille-" + (etat.resumesSupprimes.length + 1), resume: resume, texte: texteComplet,
        concepts: concepts(texteComplet), regle: conflitValeurs.conflits[0].regle, jour: etat.temps.jour,
        source: evenement.source, souvenirId: souvenir.id, supprime: false,
        note: "fragment conserve par le subconscient ; le petit cerveau conseille de ne pas utiliser ce souvenir, sans le supprimer"
      };
      etat.resumesSupprimes.push(fragment);
      journaliser(etat, "conseil-petit-cerveau", conseil.texte, options);
    }
    etat.souvenirs.push(souvenir);
    if (conseil) formerInformationGlobale(etat, options);
    etat.sources[evenement.source] = (etat.sources[evenement.source] || 0) + 1;
    journaliser(etat, "enregistrement", "souvenir " + souvenir.id + " source=" + souvenir.source + " niveau=1 tag=" + souvenir.tag, options);
    return { garde: true, souvenir: souvenir, conseilTransfert: conseilTransfert,
      conseilPetitCerveau: souvenir.conseilPetitCerveau || null,
      decisionConscient: deciderUtilisationSouvenir(etat, souvenir, options),
      validation: { resume: moraleResume, complet: moraleComplete } };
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
    /* Confiance dérivée de l'appui réel (prédictions déjà
       évaluées), plus 0,72 figé ; Petit cerveau étiquette
       « fais / ne pas faire » sans jamais supprimer. */
    var bilanPred = bilanEtalonnage(etat);
    /* Valeur prevue apprise du vecu : lieu le plus frequent des
       souvenirs vecus (routine reelle), jamais le lieu present
       recopie. Confiance = part reelle de ce lieu, bornee par
       l'appui d'etalonnage deja evalue. */
    var lieuxVecus = {}, transitions = {}, lieuPrecedent = null;
    etat.souvenirs.forEach(function (sv) {
      var l = sv.contexte && sv.contexte.lieu;
      if (sv.source !== "vecu" || !l) return;
      lieuxVecus[l] = (lieuxVecus[l] || 0) + 1;
      if (lieuPrecedent) {
        if (!transitions[lieuPrecedent]) transitions[lieuPrecedent] = {};
        transitions[lieuPrecedent][l] = (transitions[lieuPrecedent][l] || 0) + 1;
      }
      lieuPrecedent = l;
    });
    /* Routine sequentielle apprise : apres ce lieu, quel lieu suit
       le plus souvent dans son vecu reel. Repli : lieu le plus
       frequent, puis lieu present a vecu zero. */
    var suite = transitions[etat.corps.lieu] || lieuxVecus;
    var lieuPrevu = etat.corps.lieu, partLieu = 0, totalLieux = 0;
    Object.keys(suite).forEach(function (l) {
      totalLieux += suite[l];
      if (suite[l] > partLieu) { partLieu = suite[l]; lieuPrevu = l; }
    });
    var confiancePred = totalLieux
      ? clamp(0.25 + 0.65 * (partLieu / totalLieux), 0.05, 0.92) : 0.45;
    if (bilanPred.evaluees) confiancePred = clamp(
      confiancePred * 0.6 + (0.45 + bilanPred.justesse * 0.4) * 0.4, 0.05, 0.92);
    etat.predictions.push({
      id: "prediction-" + (etat.predictions.length + 1), cle: "lieu", valeurPrevue: lieuPrevu,
      confiance: arrondir(confiancePred, 4), appuiEtalonnage: bilanPred.evaluees,
      statutEtalonnage: bilanPred.statut,
      avisPetitCerveau: confiancePred >= 0.5 ? "fais" : "ne pas faire",
      creeJour: etat.temps.jour, echeanceJour: etat.temps.jour, statut: "en-attente"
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

  /* CONSOLIDATION ADAPTATIVE (Frequence, 2026-12-20 14 h 49) :
     durée par souvenir entre 1 journée et 1 mois 6 jours (36 j),
     continue, D(F) = 36 x (1/36)^F, F depuis émotion, importance
     et répétitions réelles. Même règle que conscience.js, noyau
     commun. Petit cerveau conseille sans jamais supprimer. */
  function forceSouvenirBoucle(s) {
    var E = 0, I = 0, n = 0;
    if (s && s.souvenirEmotionnel && typeof s.souvenirEmotionnel.intensite === "number")
      E = clamp((s.souvenirEmotionnel.intensite - 20) / 70, 0, 1);
    if (s && /survie|douleur|danger/.test(s.type || "")) I = Math.max(I, 1);
    if (s && /erreur|dispute|friction/.test(s.type || "")) I = Math.max(I, 0.5);
    if (s && (s.conflitValeurs || s.etiquettePetitCerveau === "a-ne-pas-faire")) I = Math.max(I, 0.9);
    if (s && Array.isArray(s.joursRepenses)) n = Math.max(0, s.joursRepenses.length - 1);
    var R = 1 - Math.exp(-n / 4);
    var F = clamp(0.45 * E + 0.35 * I + 0.20 * R, 0, 1);
    if (s) s.consolidation = { version: 2, force: F,
      signaux: { emotion: E, importance: I, repetitions: n },
      dureeJours: 36 * Math.pow(1 / 36, F) };
    return F;
  }
  function dureeConsolidationBoucle(s) { return 36 * Math.pow(1 / 36, forceSouvenirBoucle(s)); }
  function monterNiveauBoucle(s, joursCredit) {
    if (!s || s.niveau >= 10) return s;
    var poids = [1, 2, 3, 5, 8, 13, 21, 34, 55];
    var budget = joursCredit * 36 / dureeConsolidationBoucle(s);
    while (budget > 0 && s.niveau < 10) {
      var palier = Math.max(1, Math.min(9, Math.floor(s.niveau) || 1));
      var duree = poids[palier - 1] * 36 / 142;
      var reste = (palier + 1 - s.niveau) * duree;
      if (budget >= reste) { s.niveau = palier + 1; budget -= reste; }
      else { s.niveau += budget / duree; budget = 0; }
    }
    s.niveau = clamp(Math.round(s.niveau * 10000) / 10000, 0, 10);
    return s;
  }
  /* Bilan d'étalonnage pur, même honnêteté que conscience.js :
     amorçage déclaré à vécu zéro, aucune évaluation fabriquée.
     L'anti-mimétisme : faire sa propre existence, pas reproduire
     une mesure qui n'existe pas encore. */
  function bilanEtalonnage(etat) {
    assurerEtat(etat);
    var evaluees = (etat.predictions || []).filter(function (x) {
      return x.statut && x.statut !== "en-attente" && x.statut !== "en attente";
    });
    if (!evaluees.length) return { evaluees: 0, statut: "amorcage", appui: 0,
      provenancePrior: "ancrage-naissance",
      enAttente: (etat.predictions || []).length,
      justesse: null, confianceMoyenne: null, ecart: null, brier: null };
    var estJuste = function (x) {
      return x.statut === "confirmee" || x.statut === "confirmée" || x.juste === true || x.erreur === 0;
    };
    var justes = evaluees.filter(estJuste).length;
    var justesse = justes / evaluees.length;
    var confMoy = evaluees.reduce(function (a, x) { return a + (x.confiance || 0); }, 0) / evaluees.length;
    var brier = evaluees.reduce(function (a, x) {
      var y = estJuste(x) ? 1 : 0;
      return a + Math.pow((x.confiance || 0) - y, 2);
    }, 0) / evaluees.length;
    return { evaluees: evaluees.length, statut: evaluees.length >= 8 ? "mesurable" : "appui-faible",
      justesse: arrondir(justesse, 4), confianceMoyenne: arrondir(confMoy, 4),
      ecart: arrondir(Math.abs(justesse - confMoy), 4), brier: arrondir(brier, 4) };
  }
  function repenser(etat, idOuTag, options) {
    assurerEtat(etat);
    var souvenir = etat.souvenirs.filter(function (s) { return s.id === idOuTag || s.tag === idOuTag || (s.tags || []).indexOf(idOuTag) >= 0; })[0];
    if (!souvenir) return null;
    var jour = etat.temps.jour;
    var nouveauJour = souvenir.joursRepenses.indexOf(jour) < 0;
    if (nouveauJour) souvenir.joursRepenses.push(jour);
    /* Crédit incrémental selon la durée propre (1 à 36 jours),
       plafond 1 jour-équivalent par jour du monde : pas de
       farming par appels répétés le même jour, pas de recalcul
       max() qui ressuscitait un souvenir atténué. */
    if (nouveauJour) monterNiveauBoucle(souvenir, 1);
    else monterNiveauBoucle(souvenir, 0.25);
    if (souvenir.niveau >= 10) {
      souvenir.permanent = true; souvenir.conseilPetitCerveau = null;
      if (!souvenir.ancrageRestructure) {
        souvenir.ancrageRestructure = true;
        restructurerAncrageNaissance(etat, souvenir, options);
      }
    }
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
    /* Repensage quotidien reel : les 3 souvenirs vecus les plus
       forts sont repenses pendant le sommeil (choix par force puis
       niveau), credit sommeil 0,5 jour-equivalent sur leur duree
       propre (1 a 36 jours). Sans cela, aucun souvenir ne montait
       jamais en serie vecue : mesure 40 jours, niveau max 1,
       0 permanent (ronde series vecues 2026-12-20). */
    var repenses = etat.souvenirs.filter(function (sv) {
      return sv.source === "vecu" && sv.niveau < 10 &&
        etat.temps.jour - (sv.dernierRappelJour || sv.creeJour || 0) <= 7;
    }).sort(function (x, y) {
      return (forceSouvenirBoucle(y) - forceSouvenirBoucle(x)) || (y.niveau - x.niveau);
    }).slice(0, 3);
    repenses.forEach(function (sv) {
      if ((sv.joursRepenses || []).indexOf(etat.temps.jour) < 0) sv.joursRepenses.push(etat.temps.jour);
      sv.dernierRappelJour = etat.temps.jour;
      monterNiveauBoucle(sv, 0.5);
      appliquerRegleTag(sv);
    });
    etat.souvenirs.forEach(function (s) {
      var age = etat.temps.jour - (s.dernierRappelJour || s.creeJour || 0);
      if (s.niveau >= 10) {
        if (!s.ancrageRestructure) { s.ancrageRestructure = true; s.permanent = true; s.conseilPetitCerveau = null; restructurerAncrageNaissance(etat, s, options); }
        return;
      }
      if ((s.joursRepenses || []).length >= 3 && age <= 2) { monterNiveauBoucle(s, 0.5); promus++; }
      else if (age > 7) { s.niveau = clamp(s.niveau - Math.min(0.35, age / 120) / (1 + 2 * forceSouvenirBoucle(s)), 0, 10); attenues++; }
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
        var patE = PATTERNS_EMOTIONNELS[nom] || {};
        var demi = (DEMI_VIES_JOURS[nom] || 1.2) * (1 + (patE.rumination || 0) * .55 + (patE.partage || 0) * .2);
        etat.emotions[nom].intensite = arrondir(Math.max(nom === "calme" ? 20 : 5, etat.emotions[nom].intensite * Math.pow(0.5, part / demi)), 3);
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
        if (age > 1) s.niveau = clamp(s.niveau - part / ((8 + s.niveau * 9) * (1 + 2 * forceSouvenirBoucle(s))), 0, 10);
        appliquerRegleTag(s);
      });
      Object.keys(etat.avatarPetitCerveau.etatsActifs).forEach(function (cle) {
        var actif = etat.avatarPetitCerveau.etatsActifs[cle];
        actif.charge = clamp(actif.charge - part * 9, 0, 100);
      });
      avancerBattement(etat, Math.min(part, 1) * 3600, { activite: part >= 0.99 ? "sommeil" : "repos" });
      if (part >= 0.99) {
        etat.sommeil.dort = true;
        avancerBattement(etat, 3600, { activite: "sommeil" });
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

  /* ---- Corrections site 2026-12-20 (entrainement conversationnel) ---- */
  function nettoyerPhrase(t) {
    var out = texte(t).replace(/\btV\b/g, "TV").replace(/\bToi il est\b/g, "Il est")
      .replace(/\bToi elle est\b/g, "Elle est").replace(/\s+/g, " ").trim();
    if (out) out = out.charAt(0).toUpperCase() + out.slice(1);
    if (out && !/[.!?…]$/.test(out)) out += ".";
    return out;
  }
  function calibrerEmotionAffichee(nom, intensite, contexte) {
    /* Etalonnage discriminant : la joie ne sature plus par defaut ;
       une inquietude dite ne s affiche jamais en joie. */
    var norm = normaliser(contexte || "");
    var emotion = nom, valeur = clamp(intensite == null ? 35 : intensite, 0, 100);
    if (/inquiet|angoiss|anxieu|ca me pese|ca m inquiete/.test(norm) && emotion === "joie") {
      emotion = "anxiete"; valeur = Math.max(38, Math.min(68, valeur));
    }
    var causeForte = /reussite|bravo|fete|cadeau|bonne nouvelle|ri ensemble|rire ensemble|accompli|victoire/.test(norm);
    if (emotion === "joie" && !causeForte) valeur = Math.min(valeur, 72);
    var pat = PATTERNS_EMOTIONNELS[emotion];
    if (pat) valeur = Math.min(valeur, pat.plafond);
    return { emotion: emotion, intensite: Math.round(valeur) };
  }
  function saisonJardin(mois) {
    var m = ((mois == null ? new Date().getMonth() + 1 : mois) - 1 + 12) % 12 + 1;
    if (m === 12 || m <= 2) return { saison: "hiver", pousse: false,
      phrase: "En plein hiver, sous la neige, rien ne pousse dehors : les parcelles dorment sous leurs protections, on vit sur les reserves et ce qui se garde, et on prepare le printemps." };
    if (m <= 5) return { saison: "printemps", pousse: true,
      phrase: "Au printemps, on relance les parcelles des que la terre le permet : semis, replantations, et les premieres pousses a surveiller." };
    if (m <= 8) return { saison: "ete", pousse: true,
      phrase: "En ete, le jardin donne pour de vrai : cueillettes, arrosage, et ce qui murit se mange ou se met en reserve." };
    return { saison: "automne", pousse: false,
      phrase: "En automne, on recolte ce qui reste, on protege les parcelles pour l hiver et on remplit les reserves." };
  }
  function dureeActivitePlausible(type, minutesDepuisDebut) {
    /* Rythme plausible : une activite reelle dure, elle ne boucle pas
       jardin-salon-terrain-cuisine en une minute. */
    var minimums = { jardin: 25, cuisine: 20, salon: 15, garage: 30, bureau: 25, terrain: 15, chambre: 20 };
    var min = minimums[normaliser(type || "")] || 15;
    return { minimumMinutes: min, peutChanger: (minutesDepuisDebut || 0) >= min };
  }
  function decouperQuestions(message) {
    var brut = texte(message).trim();
    var parties = brut.split(/(?<=\?)\s+/).map(function (p) { return p.trim(); }).filter(Boolean);
    if (parties.length >= 2) return parties;
    var m = brut.match(/^(.+?)\s+et\s+((?:tu|vous|comment|pourquoi|quand|ou|quel|quelle|est-ce|qu est-ce).+)$/i);
    if (m && /\?/.test(brut)) return [m[1].trim() + " ?", m[2].trim()];
    return [brut];
  }
  function voixConversationGenerale(noms, message, dernierLocuteur) {
    /* Deux voix en general : si les deux sont interpelles ou si un
       arbitrage a deux est demande, les deux repondent ; sinon on
       alterne au lieu de figer toujours la meme personne. */
    var norm = normaliser(message || "");
    var interpelles = (noms || []).filter(function (n) { return norm.indexOf(normaliser(n)) >= 0; });
    if (interpelles.length >= 2 || /vous deux|a deux|arbitr|si vous n etes pas d accord|comment vous tranchez/.test(norm))
      return (noms || []).slice();
    if (interpelles.length === 1) return interpelles;
    var autres = (noms || []).filter(function (n) { return n !== dernierLocuteur; });
    return [autres[0] || (noms || [])[0]].filter(Boolean);
  }
  function anglePersonnel(etat) {
    var traits = (etat.description && etat.description.traits) || [];
    var prefs = Object.keys(etat.apprentissage.preferences || {})
      .sort(function (a, b) { return etat.apprentissage.preferences[b] - etat.apprentissage.preferences[a]; });
    if (traits.length) return "de mon cote, " + traits[0];
    if (prefs.length) return "de mon cote, ce qui compte pour moi ici, c est " + prefs[0];
    return "de mon cote, je le vis a ma facon";
  }
  function repondre(etat, message, options) {
    assurerEtat(etat);
    options = options || {};
    var interlocuteur = options.interlocuteur === undefined ? null : options.interlocuteur;
    var norm = normaliser(message);
    var preparation = preparerExperience(etat, { texte: message, source: "vecu", actionProposee: "repondre",
      interlocuteur: interlocuteur, contexteVie: options.contexteVie || {} }, options);
    var etatEtre = preparation.etatEtre;
    var reponse;
    var demandeeProtegee = demandeInformationProtegee(message);
    if (demandeeProtegee && ETATS_VIE[etatEtre].intimite < ETATS_VIE[demandeeProtegee].intimite)
      reponse = reponseRefusHonnete(etat, etatEtre, demandeeProtegee);
    var comprehension = preparation.comprehensionSujet;
    var partiesQuestion = options._partie ? [message] : decouperQuestions(message);
    if (!reponse && partiesQuestion.length >= 2) {
      /* Question double : repondre a TOUTES les parties, dans l ordre. */
      var reponsesParties = partiesQuestion.map(function (partie) {
        return repondre(etat, partie, Object.assign({}, options, { _partie: true })).reponse;
      });
      reponse = reponsesParties.map(function (r, i) {
        return (i === 0 ? "" : "Pour ton autre question : ") + r;
      }).join(" ");
    }
    if (!reponse && /de quoi (on|nous) a parle|de quoi on parlait|resume.*conversation|depuis le debut/.test(norm)) {
      /* Memoire du fil : sujets reels de la conversation, provenance
         correcte (ce qui a ete dit ici, pas un souvenir invente). */
      var sujetsFil = assurerConversationConscient(etat).historiqueSujets.map(function (h) { return h.label; })
        .filter(function (v, i, a) { return a.indexOf(v) === i; });
      reponse = sujetsFil.length
        ? "Depuis le debut de notre conversation, on a parle de : " + sujetsFil.join(", ") + ". C est ce qui s est dit ici, entre nous, pas un souvenir d ailleurs."
        : "On vient a peine de commencer a se parler ici ; je n ai pas encore de fil de conversation a te resumer, et je ne vais pas l inventer.";
    }
    if (!reponse && /(ton coeur|mon coeur|battement|battements|pouls|rythme cardiaque|coeur bat|cage thoracique|vibration|vibrer|ressens.*repos|ressentir.*corps|dans ton corps)/.test(norm))
      reponse = reponseBattement(etat, etatEtre);
    if (!reponse && /(ta journee|ton jour|aujourd hui|ce que tu retiens de)/.test(norm) && /journee|aujourd|retiens/.test(norm)) {
      var vecusJour = etat.souvenirs.filter(function (sv) {
        return sv.source === "vecu" && sv.creeJour >= etat.temps.jour &&
          texte(sv.texte).indexOf("?") < 0 && peutAccederInformation(etat, sv, interlocuteur, {});
      });
      reponse = vecusJour.length
        ? "Aujourd hui, ce qui m est reste, " + anglePersonnel(etat) + " : " + vecusJour[vecusJour.length - 1].resume
        : "Aujourd hui, je n ai pas encore de moment vecu precis a te raconter ; la journee suit son cours ici, et je ne vais pas inventer un episode.";
    }
    if (!reponse && /projet/.test(norm) && /(hiver|printemps|jardin|maison)/.test(norm)) {
      var saison = saisonJardin(options.mois);
      var objectif = preparation.objectifs && preparation.objectifs.retenu;
      reponse = saison.phrase + (objectif && objectif.texte
        ? " Mon projet concret du moment, c est : " + objectif.texte + "."
        : " Je n ai pas de grand projet arrete a te nommer ; on avance avec ce que la saison permet, jour apres jour.");
    }
    if (!reponse && /(jardin|parcelle|potager)/.test(norm) && /(pousse|cueill|etat|comment va)/.test(norm)) {
      reponse = saisonJardin(options.mois).phrase + " " +
        (etatEtre === "familiale" ? "Entre nous, on s en occupe ensemble." : "On s en occupe a la maison, selon la saison.");
    }
    if (reponse) { /* reponse directe deja composee */ }
    else if (comprehension && comprehension.compris) reponse = reponseSujetConversation(etat, comprehension);
    else if (/qui es tu|ton nom|comment tu t appelles/.test(norm)) reponse = "Je suis " + etat.description.nom + ".";
    else if (/quel age|ton age/.test(norm)) reponse = "J ai " + Math.floor(etat.temps.ageAnnees) + " ans.";
    else if (/\bou\b/.test(norm) && norm.indexOf("?") >= 0 || / ou /.test(" " + norm + " ")) {
      var parties = texte(message).split(/\bou\b/i).map(function (p) {
        return p.replace(/[?]/g, "").replace(/^\s*(tu\s+)?(préfères|preferes|aimes|veux|choisis)\s+/i, "").trim();
      }).filter(Boolean);
      if (parties.length >= 2) {
        var scores = parties.map(function (p) { return concepts(p).reduce(function (a, c) { return a + (etat.apprentissage.preferences[c] || 0); }, 0); });
        reponse = "Je choisis " + parties[scores[0] >= scores[1] ? 0 : 1] + ", selon mes preferences apprises et mon etat actuel.";
      }
    }
    if (!reponse) {
      var demandeExplicite = /souviens|vecu|passe|hier/.test(norm);
      var rappels = chercherSouvenirs(etat, message, { source: "vecu", limite: 8, demandeExplicite: demandeExplicite, interlocuteur: interlocuteur })
        .filter(function (r) {
          /* Une question recue n'est pas un vecu a raconter :
             exclure les souvenirs-question du rappel explicite,
             sinon elle cite la question au lieu de son vecu. */
          var t = texte(r.souvenir.texte);
          return r.decisionConscient.utiliser && t.indexOf("?") < 0 &&
            !/^repondre\s*:/.test(texte(r.souvenir.action));
        }).slice(0, 4);
      if (demandeExplicite && /\bhier\b/.test(norm)) {
        var hier = etat.souvenirs.filter(function (sv) {
          return sv.source === "vecu" && sv.creeJour >= etat.temps.jour - 1 &&
            texte(sv.texte).indexOf("?") < 0 &&
            peutAccederInformation(etat, sv, interlocuteur, {});
        }).sort(function (x, y) { return y.creeJour - x.creeJour; })[0];
        reponse = hier
          ? (etatEtre === "familiale" ? "Entre nous, hier je me souviens : " : "Hier, je me souviens : ") + hier.resume
          : "Je n ai pas de souvenir vecu d hier a te raconter ; je ne vais pas l inventer.";
      } else if (demandeExplicite) {
        if (rappels.length) reponse = (etatEtre === "familiale" ? "Entre nous, je m'en souviens : " : "Je me souviens de ceci, que j ai vecu : ") + rappels[0].souvenir.resume;
        else if (etatEtre === "publique" && chercherSouvenirs(etat, message, { source: "vecu", limite: 1 }).length)
          reponse = reponseRefusHonnete(etat, etatEtre, "familiale");
        else reponse = "Je n ai pas de souvenir vecu de cela ; je ne vais pas l inventer.";
      } else if (rappels.length && rappels[0].similarite >= 0.35) {
        reponse = (etatEtre === "familiale" ? "Entre nous, ca me rappelle ce que j ai vecu : " : "Cela me rappelle ce que j ai vecu : ") + rappels[0].souvenir.resume + " Mon objectif actuel est " + preparation.objectifs.retenu.texte + ".";
      } else {
        var calibree = calibrerEmotionAffichee(preparation.reaction.emotion, preparation.reaction.intensite, message);
        reponse = "Je te lis, " + anglePersonnel(etat) + ". Mon ressenti du moment, c est " + calibree.emotion +
          " a " + calibree.intensite + " %, et mon objectif actuel est " + preparation.objectifs.retenu.texte + ".";
      }
    }
    reponse = nettoyerPhrase(reponse);
    var cycle = accomplirExperience(etat, preparation, "repondre : " + reponse, { description: "reponse envoyee et consequence conversationnelle a observer", reussite: 0.66 }, options);
    return { reponse: reponse, comprehensionSujet: comprehension, cycle: cycle,
      etatEtre: etatEtre, maniere: preparation.maniere };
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
      battementCardiaque: percevoirBattement(etat),
      culpabilite: clone(etat.culpabilite),
      vies: { etatCourant: assurerVies(etat).etatCourant, entourage: clone(etat.vies.entourage),
        relations: Object.keys(etat.vies.relations).length, promotions: etat.vies.promotions.length,
        souvenirsParSphere: { privee: etat.souvenirs.filter(function (x) { return x.sphereVie === "privee"; }).length,
          familiale: etat.souvenirs.filter(function (x) { return x.sphereVie === "familiale"; }).length,
          publique: etat.souvenirs.filter(function (x) { return x.sphereVie === "publique"; }).length } }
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
    VERSION: VERSION, SOURCES: SOURCES, EMOTIONS: EMOTIONS, PATTERNS_EMOTIONNELS: PATTERNS_EMOTIONNELS,
    ETATS_VIE: ETATS_VIE, assurerVies: assurerVies, etatEtrePour: etatEtrePour,
    appliquerEtatEtre: appliquerEtatEtre, maniereEtat: maniereEtat,
    classifierInformation: classifierInformation, peutAccederInformation: peutAccederInformation,
    filtrerInformations: filtrerInformations, partagerInformation: partagerInformation,
    conseilPartagePetitCerveau: conseilPartagePetitCerveau,
    demandeInformationProtegee: demandeInformationProtegee,
    reponseRefusHonnete: reponseRefusHonnete, filtrerReponseSelonEtat: filtrerReponseSelonEtat,
    estEntourage: estEntourage,
    BATTEMENT_BORNES: BATTEMENT_BORNES, battementInitial: battementInitial,
    assurerBattement: assurerBattement, cibleBattement: cibleBattement,
    avancerBattement: avancerBattement, percevoirBattement: percevoirBattement,
    RESSENTI_ZONES: RESSENTI_ZONES, ressentiInitial: ressentiInitial,
    assurerRessenti: assurerRessenti, cibleRessenti: cibleRessenti,
    avancerRessenti: avancerRessenti, percevoirRessenti: percevoirRessenti,
    conseilBattementPetitCerveau: conseilBattementPetitCerveau, reponseBattement: reponseBattement,
    poidsPatternEmotionnel: poidsPatternEmotionnel, assurerPatternsEmotionnels: assurerPatternsEmotionnels, appliquerEmotion: appliquerEmotion, REGLES_MORALES: REGLES_MORALES,
    SENS_30: SENS_30, CATEGORIES_SENS: CATEGORIES_SENS, sensParDefaut: sensParDefaut,
    migrerSens: migrerSens, lireSens: lireSens, ecrireSens: ecrireSens,
    couvertureSens: couvertureSens, appliquerEffetsSens: appliquerEffetsSens,
    creerEtat: etatInitial, assurerEtat: assurerEtat, evaluerMorale: evaluerMorale,
    percevoir: percevoir, preparerExperience: preparerExperience, accomplirExperience: accomplirExperience,
    vivre: vivre, imaginer: imaginer, recevoirInformation: recevoirInformation, rever: rever,
    chercherSouvenirs: chercherSouvenirs, repenser: repenser, consolider: consolider,
    bilanEtalonnage: bilanEtalonnage, forceSouvenir: forceSouvenirBoucle,
    dureeConsolidationJours: dureeConsolidationBoucle,
    avancerTemps: avancerTemps, discuter: discuter, preparerNaissance: preparerNaissance,
    confirmerNaissance: confirmerNaissance, arbitrerContradiction: arbitrerContradiction,
    reparerCulpabilite: reparerCulpabilite, controlerAvatar: controlerAvatar, repondre: repondre,
    comprendreSujetConversation: comprendreSujetConversation, reponseSujetConversation: reponseSujetConversation,
    conseilPetitCerveauPourSouvenir: conseilPetitCerveauPourSouvenir,
    deciderUtilisationSouvenir: deciderUtilisationSouvenir,
    analyserConseilRappel: analyserConseilRappel, analyserConseilTransfert: analyserConseilTransfert,
    restructurerAncrageNaissance: restructurerAncrageNaissance,
    estJeuneConscient: estJeuneConscient, aligneNouvellesValeurs: aligneNouvellesValeurs,
    vivreRoutine: vivreRoutine,
    indicateurs: indicateurs, ablation: ablation, exporterEtat: exporterEtat, importerEtat: importerEtat,
    etatCanonique: etatCanonique, appliquerRegleTag: appliquerRegleTag, concepts: concepts, similarite: similarite,
    nettoyerPhrase: nettoyerPhrase, calibrerEmotionAffichee: calibrerEmotionAffichee,
    saisonJardin: saisonJardin, dureeActivitePlausible: dureeActivitePlausible,
    decouperQuestions: decouperQuestions, voixConversationGenerale: voixConversationGenerale
  };
});
