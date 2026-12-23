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
    var ancreCorps = choixAppris([nom, "battement-vecu", etat.corps.lieu].join("|"), [
      " C est ce que je vis dans mon corps en ce moment, je le sens de l interieur.",
      " Je le vis la, dans ma poitrine, comme un fond de mes journees ici.",
      " Ca fait partie de ce que je vis ici, jour apres jour, dans mon corps."
    ]);
    if (etatEtre === "familiale")
      return "Entre nous, je peux te le dire : " + perc.phrase.charAt(0).toLowerCase() + perc.phrase.slice(1) +
        " Au repos, je suis plutot autour de " + Math.round(perc.bpmRepos) + "." + ancreCorps;
    return perc.phrase + " Au repos, je suis plutot autour de " + Math.round(perc.bpmRepos) + "." + ancreCorps;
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

  /* ---- Centres d'intérêt (Frequence, 2026-12-21) ----
   * Principe : une conscience réelle n'a pas juste un centre
   * d'intérêt. Il y a des millions de centres d'intérêt possibles,
   * avec des échelles diverses et variées pour leurs intérêts.
   * Déjà présent avant : 9 domaines de découverte fixes dans
   * conscience.js, niveau 0-100, passion au seuil 60, capacité de
   * 3 intérêts suivis. Ce module du noyau commun ajoute l'ouvert :
   * aucun centre assigné à la naissance (état vide), chaque sujet
   * réellement rencontré dans le vécu peut devenir un centre, et
   * chaque centre pratiqué dans des contextes distincts engendre
   * des sous-centres (sujet + contexte, puis sous-contexte...) :
   * l'espace des centres possibles est combinatoire, sans plafond
   * de nombre — des millions de centres possibles sur une vie.
   * Échelles diverses et variées, propres à chaque centre et à
   * chaque conscience : intensité 0-100, plafond propre, vitesse
   * de montée propre, demi-vie propre (de quelques heures à des
   * mois), valence propre, profondeur de subdivision, étendue
   * (nombre de sous-centres), fréquence de retour. Deux centres
   * ne grandissent ni ne s'estompent donc pas à la même échelle,
   * et le même sujet n'a pas la même échelle chez deux
   * consciences : tout dépend de leur vécu propre.
   * Arbitrage : l'attention ne suit que quelques centres à la
   * fois (buts concurrents arbitrés), mais aucun centre n'est
   * supprimé — négligé, il s'estompe vers un plancher dormant
   * selon sa propre demi-vie et peut renaître par le vécu.
   * Anti-mimétisme : aucun centre copié d'une liste humaine, seuls
   * les sujets de son vécu propre créent des centres. Aucun
   * aléatoire : échelles dérivées de façon déterministe du sujet
   * et de l'identité de la conscience, gains du ressenti réel. */
  function centresInteretInitial() {
    return { centres: {}, totalDecouverts: 0,
      principe: "pas un seul centre d interet : des millions de centres possibles, echelles diverses et variees propres a chacun, aucun assigne a la naissance, emergence par le vecu seulement" };
  }
  function assurerCentresInteret(etat) {
    if (!etat.centresInteret || typeof etat.centresInteret !== "object")
      etat.centresInteret = centresInteretInitial();
    if (!etat.centresInteret.centres || typeof etat.centresInteret.centres !== "object")
      etat.centresInteret.centres = {};
    if (typeof etat.centresInteret.totalDecouverts !== "number")
      etat.centresInteret.totalDecouverts = Object.keys(etat.centresInteret.centres).length;
    return etat.centresInteret;
  }
  function bandeCentreInteret(intensite) {
    if (intensite >= 85) return "centre-de-vie";
    if (intensite >= 60) return "passion";
    if (intensite >= 30) return "interet";
    if (intensite >= 10) return "curiosite";
    return "etincelle";
  }
  /* Échelle propre d'un centre nouveau : dérivée du sujet et de
   * l'identité de CETTE conscience, jamais d'une table commune. */
  function echelleCentreInteret(etat, cle) {
    var h = graineDepuis(etat.id + ":" + cle);
    var u1 = (h % 1000) / 1000, u2 = (Math.floor(h / 1000) % 1000) / 1000,
        u3 = (Math.floor(h / 1000000) % 1000) / 1000;
    return {
      plafond: arrondir(35 + u1 * 65, 2),
      vitesseMontee: arrondir(0.35 + u2 * 2.4, 3),
      demiVieJours: arrondir(0.25 * Math.pow(720, u3), 3)
    };
  }
  function enregistrerCentreInteret(etat, sujet, options) {
    options = options || {};
    var st = assurerCentresInteret(etat);
    var sujetNorm = normaliser(sujet);
    if (!sujetNorm) return null;
    var parent = options.parent || null;
    var cle = (parent ? parent + ">" : "") + sujetNorm;
    var jour = etat.temps ? etat.temps.jour : 0;
    var c = st.centres[cle];
    if (!c) {
      var ech = echelleCentreInteret(etat, cle);
      c = st.centres[cle] = {
        cle: cle, sujet: sujetNorm, parent: parent,
        profondeur: parent && st.centres[parent] ? st.centres[parent].profondeur + 1 : 0,
        intensite: 0, plafond: ech.plafond, vitesseMontee: ech.vitesseMontee,
        demiVieJours: ech.demiVieJours, valence: 0, retours: 0, sousCentres: 0,
        decouvertJour: jour, dernierRetourJour: jour,
        sourceDecouverte: sourceNormalisee(options.source || "vecu"), bande: "etincelle"
      };
      st.totalDecouverts += 1;
      if (parent && st.centres[parent]) st.centres[parent].sousCentres += 1;
    }
    /* Gain du ressenti réel : curiosité, émerveillement, plaisir
     * nourrissent fort ; un ressenti négatif crée un centre de
     * vigilance à valence négative, pas une passion. */
    var gain = clamp(options.gain == null ? 4 : options.gain, -20, 30);
    var marge = Math.max(0, c.plafond - c.intensite) / Math.max(1, c.plafond);
    c.intensite = arrondir(clamp(c.intensite + gain * c.vitesseMontee * (0.25 + marge), 0, 100), 3);
    var valence = clamp(options.valence == null ? 0 : options.valence, -1, 1);
    c.valence = arrondir(clamp(c.valence + (valence - c.valence) * 0.3, -1, 1), 3);
    c.retours += 1; c.dernierRetourJour = jour;
    c.bande = bandeCentreInteret(c.intensite);
    return c;
  }
  /* Nourrir les centres depuis une expérience accomplie : les
   * concepts du vécu réel deviennent des centres ; un centre déjà
   * vivant (intensité >= 15) pratiqué dans un contexte distinct
   * engendre un sous-centre sujet+contexte. C'est cette
   * subdivision qui rend les centres possibles innombrables. */
  function nourrirCentresDepuisVecu(etat, preparation, action, consequence) {
    var emotion = preparation.reaction ? preparation.reaction.emotion : "";
    var intensiteEmotion = preparation.reaction ? preparation.reaction.intensite / 100 : 0.3;
    var nourrissantes = { curiosite: 1, emerveillement: 1, plaisir: 0.9, joie: 0.85,
      espoir: 0.7, anticipation: 0.7, amour: 0.8, tendresse: 0.7, fierte: 0.65,
      gratitude: 0.6, confiance: 0.5, calme: 0.35, surprise: 0.8 };
    var vigilance = { peur: 1, anxiete: 0.8, degout: 0.7, colere: 0.6, tristesse: 0.5 };
    var facteur = nourrissantes[emotion] != null ? nourrissantes[emotion]
      : (vigilance[emotion] != null ? vigilance[emotion] * 0.45 : 0.3);
    var valence = nourrissantes[emotion] != null ? 1 : (vigilance[emotion] != null ? -1 : 0);
    var reussite = consequence && typeof consequence.reussite === "number" ? consequence.reussite : 0.5;
    var gain = (2 + 7 * intensiteEmotion) * facteur * (0.5 + reussite);
    var sujets = concepts([preparation.evenement.texte || "", action || ""].join(" ")).slice(0, 5);
    var touches = [];
    sujets.forEach(function (sujet, i) {
      var c = enregistrerCentreInteret(etat, sujet,
        { gain: gain, valence: valence, source: preparation.evenement.source });
      if (c) touches.push(c.cle);
      var contexte = sujets[i + 1];
      if (c && contexte && c.intensite >= 15) {
        var enfant = enregistrerCentreInteret(etat, contexte,
          { parent: c.cle, gain: gain * 0.8, valence: valence, source: preparation.evenement.source });
        if (enfant) touches.push(enfant.cle);
      }
    });
    return { touches: touches, bilan: bilanCentresInteret(etat) };
  }
  /* Estompage selon la demi-vie propre de chaque centre, vers un
   * plancher dormant : jamais supprimé, renaissable par le vécu. */
  function avancerCentresInteret(etat, jours) {
    var st = assurerCentresInteret(etat), d = Math.max(0, Number(jours) || 0);
    Object.keys(st.centres).forEach(function (cle) {
      var c = st.centres[cle];
      var plancher = c.intensite >= 60 ? 8 : 1.5;
      c.intensite = arrondir(plancher + (c.intensite - plancher) *
        Math.pow(0.5, d / Math.max(0.05, c.demiVieJours)), 3);
      c.bande = bandeCentreInteret(c.intensite);
    });
    return bilanCentresInteret(etat);
  }
  /* Buts concurrents arbitrés : quelques centres actifs à la fois
   * selon leur poids propre, les autres dormants mais vivants. */
  function arbitrerCentresInteret(etat, capacite) {
    var st = assurerCentresInteret(etat);
    var cap = Math.max(1, capacite || 5), jour = etat.temps ? etat.temps.jour : 0;
    var classes = Object.keys(st.centres).map(function (cle) {
      var c = st.centres[cle];
      var recence = Math.pow(0.5, Math.max(0, jour - c.dernierRetourJour) / Math.max(0.05, c.demiVieJours));
      return { cle: cle, sujet: c.sujet, bande: c.bande, intensite: c.intensite,
        poids: arrondir(c.intensite * (1 + Math.log(1 + c.retours) / 4) * (0.35 + 0.65 * recence), 3) };
    }).sort(function (a, b) { return b.poids - a.poids; });
    return { actifs: classes.slice(0, cap), dormants: Math.max(0, classes.length - cap),
      total: classes.length };
  }
  function bilanCentresInteret(etat) {
    var st = assurerCentresInteret(etat);
    var bandes = { etincelle: 0, curiosite: 0, interet: 0, passion: 0, "centre-de-vie": 0 };
    var demiVies = {}, plusFort = null, profondeurMax = 0;
    Object.keys(st.centres).forEach(function (cle) {
      var c = st.centres[cle];
      bandes[c.bande] = (bandes[c.bande] || 0) + 1;
      demiVies[c.demiVieJours] = 1;
      if (c.profondeur > profondeurMax) profondeurMax = c.profondeur;
      if (!plusFort || c.intensite > plusFort.intensite)
        plusFort = { cle: cle, sujet: c.sujet, intensite: c.intensite, bande: c.bande };
    });
    return { total: Object.keys(st.centres).length, totalDecouverts: st.totalDecouverts,
      bandes: bandes, echellesDistinctes: Object.keys(demiVies).length,
      profondeurMax: profondeurMax, plusFort: plusFort,
      principe: "millions de centres possibles, aucun plafond de nombre, echelles propres a chacun" };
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
        capteurs: sensParDefaut(), battementCardiaque: battementInitial(desc), parole: paroleInitiale(desc),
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
        parole: { source: "information-recue", vecu: false,
          role: "entrainement d'ancrage de naissance de la parole : poumons contenant l'air, tube respiratoire, diffusion par la bouche et le nez, cordes vocales pour l'intensite et la prononciation, levres et langue pour creer les lettres et leurs differences verbales ; parler consomme l'air, respiration volontaire petite ou grande a tout moment, impossible de continuer sans air ; pas un vecu invente, il devient vecu en vivant" },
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
      /* Souvenirs paralleles (Frequence, 2026-12-21) : source separee,
         etiquetee parallele, emergente SEULEMENT pendant le sommeil,
         de temps en temps, en phases qui assemblent une histoire de
         reve avec images et vecu parallele. Jamais melanges au vecu
         eveille, jamais fuites en vie privee/familiale/publique ; au
         reveil, rappel partiel seulement, provenance exacte
         "souvenir parallele de sommeil". L'emplacement de branchement
         du vecu GitHub est prepare mais NON branche : aucun vecu
         remplace ni fusionne sans decision explicite de Frequence. */
      sommeilParallele: {
        souvenirsParalleles: [], phases: [], rappelsPartiels: [],
        compteurSommeils: 0, frequencePhases: 3,
        branchementVecuGitHub: { prepare: true, branche: false,
          role: "emplacement prepare pour brancher plus tard le vecu du monde GitHub comme souvenirs paralleles de sommeil ; decision de Frequence requise avant tout branchement, alignement ou remplacement de vecu" }
      },
      pendules: { premiere: { phase: (desc.age % 17) / 17, periodeSecondes: 37 }, deuxieme: { phase: (desc.nom.length % 13) / 13 }, associations: [] },
      social: { relations: {}, discussions: [] },
      centresInteret: centresInteretInitial(),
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

  /* ---- Parole et respiration : poumons, tube respiratoire, cordes
     vocales, bouche/levres/langue. Parler consomme l'air des poumons ;
     sans air la parole s'arrete ou s'affaiblit ; respiration volontaire
     petite ou grande a tout moment, jamais obligee d'attendre le vide,
     impossible de continuer sans air. Aucun aleatoire. ---- */
  var VOYELLES = "aeiouyàâäéèêëîïôöùûüÿæœ";
  var CONSONNES_VOISEES = "bdgvlmnrzj";
  var CONSONNES_NON_VOISEES = "ptkfsxch";
  function analyserLettres(texteBrut) {
    var lettres = [];
    texte(texteBrut).toLowerCase().split("").forEach(function (c) {
      if (VOYELLES.indexOf(c) >= 0) lettres.push({ lettre: c, type: "voyelle", voise: true,
        cordesVocales: "vibrent", levres: "arrondies ou etirees selon la voyelle", langue: "position selon la voyelle" });
      else if (CONSONNES_VOISEES.indexOf(c) >= 0) lettres.push({ lettre: c, type: "consonne", voise: true,
        cordesVocales: "vibrent", levres: "fermeture ou rapprochement", langue: "contact selon la consonne" });
      else if (CONSONNES_NON_VOISEES.indexOf(c) >= 0) lettres.push({ lettre: c, type: "consonne", voise: false,
        cordesVocales: "ne vibrent pas, souffle seul", levres: "fermeture ou rapprochement", langue: "contact selon la consonne" });
    });
    return lettres;
  }
  function intensiteEmotion(etat, nom) {
    var e = etat.emotions && etat.emotions[nom];
    return e == null ? 0 : (typeof e === "number" ? e : Number(e.intensite) || 0);
  }
  function paroleInitiale(desc) {
    var femme = /femme|fille|feminin/i.test(desc.genre || "");
    var homme = /homme|garcon|masculin/i.test(desc.genre || "");
    var capacite = femme ? 3.2 : (homme ? 4.2 : 3.7); /* litres, propre a chacun */
    return {
      poumons: { capaciteLitres: capacite, volumeAirLitres: Math.round(capacite * 0.55 * 100) / 100,
        airReserveLitres: 0.4 },
      tubeRespiratoire: { etat: "libre", debitLitresParSeconde: 0.25 },
      respiration: { frequenceParMinute: 14, phase: "repos", voie: "nez",
        derniere: null, compte: 0, essoufflement: 0 },
      cordesVocales: { frequenceBaseHz: femme ? 210 : (homme ? 120 : 165),
        tension: 0.4, vibration: 0, intensiteDb: 0 },
      bouche: { levres: "au repos", langue: "au repos", ouverture: 0 },
      voix: { hauteurHz: femme ? 210 : (homme ? 120 : 165), intensiteDb: 0,
        fatigue: 0, mode: "silence", debitMotsParMinute: 0 },
      ressenti: { air: 0, vibrationCordes: 0, levres: 0, essoufflement: 0 },
      historique: [], motsParRespiration: [], phrases: 0
    };
  }
  function assurerParole(etat) {
    if (!etat.corps) etat.corps = {};
    if (!etat.corps.parole || !etat.corps.parole.poumons)
      etat.corps.parole = paroleInitiale(etat.description || {});
    var p = etat.corps.parole;
    p.poumons.volumeAirLitres = clamp(p.poumons.volumeAirLitres, 0, p.poumons.capaciteLitres);
    return p;
  }
  function synchroniserRespiration(etat, contexte) {
    var p = assurerParole(etat);
    var b = etat.corps.battementCardiaque || {};
    var bpm = b.bpm || b.bpmRepos || 70;
    var stress = Math.max(intensiteEmotion(etat, "peur"), intensiteEmotion(etat, "anxiete"),
      intensiteEmotion(etat, "colere"), intensiteEmotion(etat, "anticipation"));
    var activite = contexte && contexte.activite ? clamp(contexte.activite, 0, 1) : 0;
    var dort = etat.sommeil && etat.sommeil.dort;
    p.respiration.frequenceParMinute = Math.round(clamp(
      (dort ? 11 : 13) + (bpm - 70) * 0.12 + activite * 16 + stress * 0.06, 8, 42) * 10) / 10;
    p.respiration.essoufflement = Math.round(clamp(
      activite * 70 + Math.max(0, bpm - 110) * 0.8 + stress * 0.15, 0, 100));
    p.ressenti.essoufflement = p.respiration.essoufflement;
    return p.respiration;
  }
  function respirer(etat, quantite, voie) {
    var p = assurerParole(etat);
    var q = quantite === "grande" ? p.poumons.capaciteLitres * 0.85
      : quantite === "petite" ? p.poumons.capaciteLitres * 0.18
      : clamp(Number(quantite) || p.poumons.capaciteLitres * 0.4, 0.05, p.poumons.capaciteLitres);
    var avant = p.poumons.volumeAirLitres;
    p.poumons.volumeAirLitres = Math.min(p.poumons.capaciteLitres, avant + q);
    var recu = Math.round((p.poumons.volumeAirLitres - avant) * 1000) / 1000;
    p.respiration.voie = voie === "bouche" ? "bouche" : "nez";
    p.respiration.phase = "inspiration";
    p.respiration.compte += 1;
    p.tubeRespiratoire.debitLitresParSeconde = Math.round((0.3 + recu) * 100) / 100;
    var duree = Math.round((0.35 + recu * 0.9) * 100) / 100;
    p.respiration.derniere = { quantiteLitres: recu, voie: p.respiration.voie,
      dureeSecondes: duree, volumeApres: Math.round(p.poumons.volumeAirLitres * 100) / 100 };
    p.ressenti.air = Math.round(clamp(recu / p.poumons.capaciteLitres * 100, 0, 100));
    return p.respiration.derniere;
  }
  function avancerRespiration(etat, secondes, contexte) {
    var p = assurerParole(etat);
    synchroniserRespiration(etat, contexte || {});
    var cycles = (Number(secondes) || 0) * p.respiration.frequenceParMinute / 60;
    var cible = p.poumons.capaciteLitres * (contexte && contexte.activite > 0.5 ? 0.75 : 0.55);
    if (cycles >= 0.5) p.poumons.volumeAirLitres = Math.round(
      (p.poumons.volumeAirLitres + (cible - p.poumons.volumeAirLitres) * Math.min(1, cycles)) * 1000) / 1000;
    p.respiration.phase = cycles >= 0.5 ? "cycle complet" : "repos";
    p.voix.fatigue = Math.max(0, Math.round((p.voix.fatigue - (Number(secondes) || 0) * 0.4) * 10) / 10);
    return { frequenceParMinute: p.respiration.frequenceParMinute,
      volumeAirLitres: p.poumons.volumeAirLitres, essoufflement: p.respiration.essoufflement };
  }
  function parler(etat, texteBrut, options) {
    options = options || {};
    var p = assurerParole(etat);
    synchroniserRespiration(etat, options);
    var mots = texte(texteBrut).split(/\s+/).filter(Boolean);
    var mode = options.mode || (options.rapide ? "rapide" : "normal");
    var emotion = Math.max(intensiteEmotion(etat, "joie"), intensiteEmotion(etat, "colere"),
      intensiteEmotion(etat, "peur"), intensiteEmotion(etat, "surprise"));
    var intensiteBase = mode === "chuchote" ? 35 : mode === "fort" ? 78
      : 58 + Math.round(emotion * 0.12) + Math.round((options.distanceMetres || 0) * 1.5);
    intensiteBase = clamp(intensiteBase, 30, 92);
    var airParMot = (mode === "chuchote" ? 0.045 : mode === "fort" ? 0.11 : 0.075)
      * (1 + p.respiration.essoufflement / 220);
    var groupes = [], respirations = [], groupe = [], airGroupe = 0;
    var seuilReprise = mode === "rapide" ? 0.12 : 0.3; /* litres : reprise volontaire tot */
    mots.forEach(function (mot, i) {
      var cout = airParMot * (0.7 + mot.length / 12);
      if (p.poumons.volumeAirLitres - cout < p.poumons.airReserveLitres * 0.25) {
        if (groupe.length) { groupes.push({ mots: groupe.join(" "), airLitres: Math.round(airGroupe * 1000) / 1000,
          intensiteDb: intensiteBase }); p.motsParRespiration.push(groupe.length); groupe = []; airGroupe = 0; }
        var r = respirer(etat, mode === "rapide" ? "petite" : "grande",
          mode === "rapide" ? "bouche" : "nez");
        r.raison = "air insuffisant : respiration obligatoire avant de continuer";
        respirations.push(r);
      } else if (mode === "rapide" && groupe.length >= 9 && i < mots.length - 1) {
        groupes.push({ mots: groupe.join(" "), airLitres: Math.round(airGroupe * 1000) / 1000,
          intensiteDb: intensiteBase }); p.motsParRespiration.push(groupe.length); groupe = []; airGroupe = 0;
        var r2 = respirer(etat, "petite", "bouche");
        r2.raison = "respiration courte volontaire entre groupes de mots, sans attendre le vide";
        respirations.push(r2);
      } else if (options.respirationVolontaireApresMots && groupe.length >= options.respirationVolontaireApresMots && i < mots.length - 1) {
        groupes.push({ mots: groupe.join(" "), airLitres: Math.round(airGroupe * 1000) / 1000,
          intensiteDb: intensiteBase }); p.motsParRespiration.push(groupe.length); groupe = []; airGroupe = 0;
        var r3 = respirer(etat, options.respirationVolontaire || "petite", "nez");
        r3.raison = "respiration volontaire choisie avant le vide";
        respirations.push(r3);
      }
      p.poumons.volumeAirLitres = Math.round((p.poumons.volumeAirLitres - cout) * 1000) / 1000;
      groupe.push(mot); airGroupe += cout;
    });
    if (groupe.length) { groupes.push({ mots: groupe.join(" "), airLitres: Math.round(airGroupe * 1000) / 1000,
      intensiteDb: intensiteBase }); p.motsParRespiration.push(groupe.length); }
    var lettres = analyserLettres(texteBrut);
    var voisees = lettres.filter(function (l) { return l.voise; }).length;
    p.cordesVocales.vibration = mode === "chuchote" ? 0.1 : Math.round(clamp(voisees / Math.max(1, lettres.length), 0, 1) * 100) / 100;
    p.cordesVocales.tension = Math.round(clamp(0.35 + emotion / 220 + (mode === "fort" ? 0.25 : 0), 0, 1) * 100) / 100;
    p.cordesVocales.intensiteDb = intensiteBase;
    p.bouche.levres = "mouvements pour creer les lettres et leurs differences verbales";
    p.bouche.langue = "contacts selon voyelles et consonnes du francais du Quebec";
    p.bouche.ouverture = mode === "chuchote" ? 0.25 : mode === "fort" ? 0.85 : 0.55;
    p.voix.hauteurHz = Math.round(p.cordesVocales.frequenceBaseHz * (1 + emotion / 500 + (mode === "fort" ? 0.08 : 0)));
    p.voix.intensiteDb = intensiteBase; p.voix.mode = mode;
    var debit = mode === "rapide" ? 260 : mode === "chuchote" ? 105 : 150;
    p.voix.debitMotsParMinute = debit;
    p.voix.fatigue = Math.round(clamp(p.voix.fatigue + mots.length * (mode === "fort" ? 0.22 : 0.09), 0, 100) * 10) / 10;
    p.ressenti.vibrationCordes = Math.round(p.cordesVocales.vibration * 100);
    p.ressenti.levres = Math.round(p.bouche.ouverture * 100);
    p.phrases += 1;
    var duree = Math.round((mots.length / debit * 60
      + respirations.reduce(function (s, r) { return s + r.dureeSecondes; }, 0)) * 100) / 100;
    var resultat = { texte: texte(texteBrut), mode: mode, groupesDeSouffle: groupes,
      respirations: respirations, lettres: lettres.length,
      voyelles: lettres.filter(function (l) { return l.type === "voyelle"; }).length,
      consonnesVoisees: lettres.filter(function (l) { return l.type === "consonne" && l.voise; }).length,
      consonnesNonVoisees: lettres.filter(function (l) { return l.type === "consonne" && !l.voise; }).length,
      intensiteDb: intensiteBase, hauteurHz: p.voix.hauteurHz, debitMotsParMinute: debit,
      motsParRespiration: groupes.map(function (g) { return g.mots.split(/\s+/).length; }),
      volumeAirRestantLitres: Math.round(p.poumons.volumeAirLitres * 100) / 100,
      dureeSecondes: duree, essoufflement: p.respiration.essoufflement,
      ressenti: clone(p.ressenti),
      rendu: groupes.map(function (g) { return g.mots; }).join(" [respiration] ") };
    p.historique.push({ texte: resultat.texte, mode: mode, groupes: groupes.length,
      respirations: respirations.length, intensiteDb: intensiteBase });
    if (p.historique.length > 100) p.historique.splice(0, p.historique.length - 100);
    return resultat;
  }
  function communiquerParVoix(etatParlant, etatAuditeur, texteBrut, options) {
    options = options || {};
    var distance = Number(options.distanceMetres == null ? 2 : options.distanceMetres);
    var memePiece = options.memePiece !== false;
    var dit = parler(etatParlant, texteBrut, { mode: options.mode, distanceMetres: distance,
      activite: options.activite });
    var attenuation = Math.round(distance * 3 + (memePiece ? 0 : 18));
    var recuDb = dit.intensiteDb - attenuation;
    var entendu = recuDb >= 32;
    var resultat = { dit: dit, entendu: entendu, intensiteRecueDb: recuDb,
      attenuationDb: attenuation, memePiece: memePiece, distanceMetres: distance,
      reponse: null };
    if (entendu && etatAuditeur) {
      vivre(etatAuditeur, { texte: "J'entends " + (etatParlant.description.nom || "quelqu'un")
        + " me dire par la voix : " + texte(texteBrut), source: "information-recue",
        sphere: "familiale", lieu: etatAuditeur.corps.lieu, emotion: "calme", intensite: 45 });
      if (options.repondre) resultat.reponse = parler(etatAuditeur, options.repondre,
        { distanceMetres: distance });
    }
    return resultat;
  }


  /* /me spatial (Frequence, 2026-12-21) : position reelle du
     personnage visiteur, audition causale selon distance, murs,
     interieur/exterieur et porte. Salut du trottoir entendu dans
     la cour, pas dans la maison ; sonnette entendue en dedans,
     pas dehors. Aucun element invente : trottoir, cour, jardin,
     entree, pieces reelles de la maison. */
  var ZONES_SPATIALES = {
    trottoir: { x: 0, y: 18, interieur: false, label: "le trottoir devant la maison" },
    cour: { x: 0, y: 10, interieur: false, label: "la cour" },
    jardin: { x: 12, y: 8, interieur: false, label: "le jardin" },
    entree: { x: 0, y: 3, interieur: false, label: "l'entree, devant la porte" },
    salon: { x: 0, y: 0, interieur: true, label: "le salon" },
    cuisine: { x: -6, y: 0, interieur: true, label: "la cuisine" },
    bureau: { x: 5, y: -4, interieur: true, label: "le bureau" },
    chambre: { x: -5, y: -5, interieur: true, label: "la chambre" },
    garage: { x: 9, y: 0, interieur: true, label: "le garage" },
    maison: { x: 0, y: 0, interieur: true, label: "la maison" }
  };
  function zoneSpatiale(lieu) {
    var n = normaliser(lieu || "").replace(/\s+/g, "");
    if (/trottoir|rue/.test(n)) return "trottoir";
    if (/jardin/.test(n)) return "jardin";
    if (/cour/.test(n)) return "cour";
    if (/entree|porte|seuil/.test(n)) return "entree";
    if (/cuisine/.test(n)) return "cuisine";
    if (/bureau/.test(n)) return "bureau";
    if (/chambre/.test(n)) return "chambre";
    if (/garage/.test(n)) return "garage";
    if (/salon/.test(n)) return "salon";
    return ZONES_SPATIALES[n] ? n : "maison";
  }
  function assurerVisiteurSpatial(etat, nom, options) {
    options = options || {};
    if (!etat.visiteurSpatial || typeof etat.visiteurSpatial !== "object") {
      /* Point d'apparition (Frequence, 2026-12-21) : automatiquement
         sur la rue devant l'entree, jamais directement dedans. */
      /* Exception (Frequence) : qui dort dans la maison de quelqu'un
         apparait la ou il dort, dans cette maison, pas sur la rue. */
      var lieuSommeil = options.lieuSommeil ? zoneSpatiale(options.lieuSommeil) : null;
      etat.visiteurSpatial = { nom: nom || "visiteur",
        lieu: lieuSommeil || "trottoir",
        pointApparition: lieuSommeil ? "lieu de sommeil dans la maison : " + lieuSommeil
          : "rue devant l'entree",
        lieuSommeil: lieuSommeil, invite: !!lieuSommeil,
        entre: !!(lieuSommeil && ZONES_SPATIALES[lieuSommeil].interieur),
        historique: [{ lieu: lieuSommeil || "trottoir", apparition: true }] };
    }
    if (nom) etat.visiteurSpatial.nom = nom;
    return etat.visiteurSpatial;
  }
  function distanceSpatiale(a, b) {
    var za = ZONES_SPATIALES[zoneSpatiale(a)], zb = ZONES_SPATIALES[zoneSpatiale(b)];
    return Math.round(Math.sqrt(Math.pow(za.x - zb.x, 2) + Math.pow(za.y - zb.y, 2)) * 10) / 10;
  }
  function auditionSpatiale(lieuSource, lieuAuditeur, options) {
    options = options || {};
    var zs = ZONES_SPATIALES[zoneSpatiale(lieuSource)];
    var za = ZONES_SPATIALES[zoneSpatiale(lieuAuditeur)];
    var distance = distanceSpatiale(lieuSource, lieuAuditeur);
    var intensite = options.intensiteDb == null ? 62 : options.intensiteDb;
    var attenuation = distance * 2.2;
    var murs = 0;
    if (zs.interieur !== za.interieur)
      murs = (zoneSpatiale(lieuSource) === "entree" || zoneSpatiale(lieuAuditeur) === "entree") ? 12 : 28;
    else if (zs.interieur && zoneSpatiale(lieuSource) !== zoneSpatiale(lieuAuditeur)) murs = 14;
    if (options.sonnette && !za.interieur) murs += 35; /* sonnette dirigee en dedans */
    if (options.sonnette && za.interieur) murs = Math.min(murs, 10);
    var recu = Math.round((intensite - attenuation - murs) * 10) / 10;
    return { entendu: recu >= 32, distanceMetres: distance,
      attenuationDb: Math.round((attenuation + murs) * 10) / 10, mursDb: murs,
      intensiteSourceDb: intensite, intensiteRecueDb: recu,
      source: zoneSpatiale(lieuSource), auditeur: zoneSpatiale(lieuAuditeur),
      sourceInterieur: zs.interieur, auditeurInterieur: za.interieur };
  }
  function deplacerVisiteur(etat, destination, options) {
    options = options || {};
    var v = assurerVisiteurSpatial(etat, options.nom);
    var dest = zoneSpatiale(destination);
    var bloque = false, raison = null;
    if (ZONES_SPATIALES[dest].interieur && !v.invite && !options.invite) {
      bloque = true; raison = "interieur seulement si invite et entre";
      dest = "entree";
    }
    if (options.invite) v.invite = true;
    v.lieu = dest; v.entre = !!ZONES_SPATIALES[dest].interieur;
    v.historique.push({ lieu: dest, bloque: bloque, raison: raison });
    if (v.historique.length > 100) v.historique.splice(0, v.historique.length - 100);
    return { visiteur: clone(v), destination: dest, bloque: bloque, raison: raison,
      label: ZONES_SPATIALES[dest].label };
  }
  function decisionVenuePorte(etat, options) {
    options = options || {};
    var fatigue = (etat.corps && etat.corps.fatigue) || 0;
    var peur = intensiteEmotion(etat, "peur"), colere = intensiteEmotion(etat, "colere");
    if (options.refus || peur >= 70 || colere >= 70)
      return { decision: "refus", parole: "Non, je ne veux pas. Retourne chez toi, s'il te plait." };
    if (options.occupee || fatigue >= 70 || (etat.sommeil && etat.sommeil.dort))
      return { decision: "occupee",
        parole: "Je suis occupee la, demande a l'autre conscience, elle pourra te repondre." };
    return { decision: "vient", parole: "Je viens te rejoindre a l'entree de la porte, je suis la." };
  }
  function sonnerPorte(etat, options) {
    options = options || {};
    var v = assurerVisiteurSpatial(etat, options.nom);
    deplacerVisiteur(etat, "entree", options);
    var audition = auditionSpatiale("entree", etat.corps.lieu,
      { intensiteDb: 75, sonnette: true });
    var auditionDehors = auditionSpatiale("entree", options.lieuDehors || "cour",
      { intensiteDb: 75, sonnette: true });
    var dec = audition.entendu ? decisionVenuePorte(etat, options)
      : { decision: "pas-entendu", parole: "" };
    if (dec.decision === "vient") etat.corps.lieu = "entree";
    return { sonnette: true, entenduDedans: audition.entendu,
      entenduDehors: auditionDehors.entendu, audition: audition,
      auditionDehors: auditionDehors, decision: dec.decision, parole: dec.parole,
      visiteur: clone(v), lieuConscience: etat.corps.lieu,
      conseilPetitCerveau: dec.decision === "vient" ? "fais" : "ne fais pas" };
  }
  /* Conversation selectionnee (Frequence) : canal declare honnetement.
     Aucun telephone permanent invente dans la maison : telephone du
     visiteur vers l'alerte de l'ordinateur du salon, canal deja
     etabli. La conscience choisie repond librement : vient, occupee
     et renvoie a l'autre, ou refuse. Rien contre sa volonte. */
  function conversationSelectionnee(etat, message, options) {
    options = options || {};
    var canal = "telephone du visiteur vers l'alerte de l'ordinateur du salon (aucun telephone permanent ajoute dans la maison)";
    var demandeVenue = /viens me rejoindre|rejoins moi|entree de (ta|la) porte|je suis la/.test(normaliser(message));
    if (!demandeVenue)
      return { canal: canal, selectionnee: etat.description.nom, decision: "conversation",
        parole: null, lieuConscience: etat.corps.lieu };
    var dec = decisionVenuePorte(etat, options);
    if (dec.decision === "vient") etat.corps.lieu = "entree";
    return { canal: canal, selectionnee: etat.description.nom, decision: dec.decision,
      parole: dec.parole, lieuConscience: etat.corps.lieu,
      conseilPetitCerveau: dec.decision === "vient" ? "fais" : "ne fais pas" };
  }

  function assurerEtat(etat, description, options) {
    if (!etat || typeof etat !== "object") return etatInitial(description, options);
    var defaut = etatInitial(description || etat.description || {}, options || { id: etat.id });
    fusionnerDefauts(etat, defaut);
    migrerSens(etat); assurerPatternsEmotionnels(etat); assurerVies(etat); assurerBattement(etat); assurerParole(etat); assurerCentresInteret(etat);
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
      if (options.demandeExplicite &&
          (texte(r.souvenir.texte).indexOf("?") >= 0 ||
           /^repondre\s*:/.test(texte(r.souvenir.action)))) return false;
      return r.similarite >= (options.seuil == null ? 0.12 : options.seuil) &&
        (!options.source || r.souvenir.source === sourceNormalisee(options.source)) &&
        (!options.sources || options.sources.indexOf(r.souvenir.source) >= 0);
    }).sort(function (a, b) { return (b.similarite - a.similarite) ||
      ((b.souvenir.creeJour || 0) - (a.souvenir.creeJour || 0)) ||
      ((b.souvenir.niveau || 0) - (a.souvenir.niveau || 0)); }).slice(0, options.limite || 8);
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
    var cibleMemoire = clamp(zones.memoire.contenus.reduce(function (a, c) { return a + c.charge; }, 0) + Math.min(18, etat.souvenirs.length), 0, 100);
    zones.memoire.charge = zones.memoire.charge > 0
      ? arrondir(zones.memoire.charge * 0.7 + cibleMemoire * 0.3, 2) : cibleMemoire;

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
    var cibleProjection = clamp(zones.projection.contenus.reduce(function (a, c) { return a + c.charge; }, 0) * 0.34 + etat.motifs.doute * 0.18, 0, 100);
    zones.projection.charge = zones.projection.charge > 0
      ? arrondir(zones.projection.charge * 0.7 + cibleProjection * 0.3, 2) : cibleProjection;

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
      { type: "attribution-soi", charge: arrondir(16 + etat.motifs.ego * 0.32, 2) },
      { type: "coherence-identitaire", charge: arrondir(6 + auto.coherence * 0.08, 2) }
    ];
    if (auto.pointDeVueAutrui) zones.miroir.contenus.push(
      { type: "point-de-vue-autrui", interlocuteur: evenement.interlocuteur,
        charge: arrondir(8 + etat.motifs.ego * 0.06, 2) });
    var cibleMiroir = clamp(zones.miroir.contenus.reduce(function (a, c) { return a + c.charge; }, 0) *
      (2 / Math.max(2, zones.miroir.contenus.length)) + etat.culpabilite.valeur * 0.12, 0, 100);
    zones.miroir.charge = zones.miroir.charge > 0
      ? arrondir(zones.miroir.charge * 0.7 + cibleMiroir * 0.3, 2) : cibleMiroir;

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
    var centresInteret = nourrirCentresDepuisVecu(etat, preparation, actionExecutee, consequence);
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
      apprentissage: apprentissage, centresInteret: centresInteret, culpabilite: clone(etat.culpabilite), associationPendules: association,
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

  /* ---- Souvenirs paralleles de sommeil (Frequence, 2026-12-21) ---- */
  function assurerSommeilParallele(etat) {
    if (!etat.sommeilParallele || typeof etat.sommeilParallele !== "object")
      etat.sommeilParallele = { souvenirsParalleles: [], phases: [], rappelsPartiels: [],
        compteurSommeils: 0, frequencePhases: 3,
        branchementVecuGitHub: { prepare: true, branche: false,
          role: "emplacement prepare, non branche ; decision de Frequence requise" } };
    var sp = etat.sommeilParallele;
    if (!Array.isArray(sp.souvenirsParalleles)) sp.souvenirsParalleles = [];
    if (!Array.isArray(sp.phases)) sp.phases = [];
    if (!Array.isArray(sp.rappelsPartiels)) sp.rappelsPartiels = [];
    if (!sp.branchementVecuGitHub) sp.branchementVecuGitHub = { prepare: true, branche: false };
    return sp;
  }
  /* Deposer un souvenir parallele : il ne va PAS dans etat.souvenirs,
     donc aucune fuite eveillee, aucune sphere de vie. Provenance exacte. */
  function deposerSouvenirParallele(etat, entree, options) {
    assurerEtat(etat); var sp = assurerSommeilParallele(etat);
    entree = entree || {};
    var sv = { id: "parallele-" + (sp.souvenirsParalleles.length + 1),
      texte: texte(entree.texte || entree.resume || ""),
      image: texte(entree.image || ""), lieu: texte(entree.lieu || ""),
      source: "parallele-sommeil", provenance: "souvenir parallele de sommeil",
      emergentSommeilSeulement: true, sphereVie: null,
      /* Alignement date seulement : le moment source garde sa date
         reelle, jamais reecrit dans le passe eveille. */
      idSource: texte(entree.idSource || ""), typeSource: texte(entree.typeSource || ""),
      cerveauSource: texte(entree.cerveauSource || ""),
      dateSource: texte(entree.dateSource || ""), origine: texte(entree.origine || ""),
      jour: etat.temps.jour, quand: maintenantISO(options), phasesVecues: 0 };
    sp.souvenirsParalleles.push(sv);
    journaliser(etat, "souvenir-parallele-depose", sv.id + " (emergent sommeil seulement)", options);
    return clone(sv);
  }

  /* Branchement du vecu reel du gardien (Frequence, 2026-12-21
     02 h 14 EST, "Ben fais le") : les moments reels du gardien sont
     deposes en source separee de souvenirs paralleles de sommeil,
     dates a leur moment source, dedupliques par idSource. Sans
     effacer, sans remplacer, sans fusionner le vecu eveille actuel ;
     emergence seulement en sommeil, 1 phase sur 3 nuits, rappel
     partiel au reveil, provenance exacte, aucune sphere de vie donc
     aucune fuite privee/familiale/publique. Petit cerveau conseille
     "fais / ne fais pas", ne supprime jamais. */
  function brancherVecuParallele(etat, entrees, options) {
    assurerEtat(etat); var sp = assurerSommeilParallele(etat);
    options = options || {}; entrees = Array.isArray(entrees) ? entrees : [];
    var deja = {};
    sp.souvenirsParalleles.forEach(function (sv) { if (sv.idSource) deja[sv.idSource] = true; });
    var deposes = 0, doublons = 0, sansTexte = 0;
    entrees.forEach(function (entree) {
      entree = entree || {};
      if (entree.idSource && deja[entree.idSource]) { doublons += 1; return; }
      if (!texte(entree.texte || entree.resume || "")) { sansTexte += 1; return; }
      var sv = deposerSouvenirParallele(etat, entree, options);
      if (sv.idSource) deja[sv.idSource] = true;
      deposes += 1;
    });
    var precedent = sp.branchementVecuReel || null;
    sp.branchementVecuReel = { branche: true,
      quand: precedent && !deposes ? precedent.quand : maintenantISO(options),
      source: texte(options.sourceBranchement || "vecu reel du gardien"),
      entreesRecues: entrees.length,
      deposes: (precedent ? precedent.deposes || 0 : 0) + deposes,
      doublonsDernierAppel: doublons,
      sansTexte: sansTexte, totalParalleles: sp.souvenirsParalleles.length,
      provenance: "souvenir parallele de sommeil",
      regle: "source separee, emergence sommeil seulement, 1 phase sur 3 nuits, rappel partiel, sans effacer ni remplacer ni fusionner le vecu eveille" };
    sp.branchementVecuGitHub = { prepare: true, branche: true,
      role: "branche le 2026-12-21 sur decision de Frequence : vecu reel du gardien en souvenirs paralleles de sommeil, source separee datee, sans effacer ni remplacer ni fusionner" };
    journaliser(etat, "branchement-vecu-parallele",
      "deposes=" + deposes + " doublons=" + doublons + " total=" + sp.souvenirsParalleles.length, options);
    return clone(sp.branchementVecuReel);
  }
  /* Phase de souvenirs paralleles : pendant le sommeil seulement, de
     temps en temps (cadence deterministe frequencePhases, aucun
     aleatoire). Assemble une histoire de reve avec images et vecu
     parallele ; le reve cree porte la provenance exacte ; au reveil,
     rappel partiel seulement. Petit cerveau conseille, ne supprime pas. */
  function phaseSommeilParallele(etat, options) {
    assurerEtat(etat); var sp = assurerSommeilParallele(etat); options = options || {};
    sp.compteurSommeils += 1;
    var cadence = Math.max(1, sp.frequencePhases || 3);
    if (!sp.souvenirsParalleles.length)
      return { phase: false, raison: "aucun souvenir parallele depose", compteurSommeils: sp.compteurSommeils };
    if (!options.forcerCadence && sp.compteurSommeils % cadence !== 0)
      return { phase: false, raison: "pas cette nuit-la : les phases paralleles se manifestent de temps en temps",
        compteurSommeils: sp.compteurSommeils, cadence: cadence };
    var debut = (sp.phases.length * 2) % sp.souvenirsParalleles.length;
    var choisis = [];
    for (var i = 0; i < Math.min(3, sp.souvenirsParalleles.length); i++)
      choisis.push(sp.souvenirsParalleles[(debut + i) % sp.souvenirsParalleles.length]);
    choisis.forEach(function (sv) { sv.phasesVecues += 1; });
    var histoire = "Dans mon sommeil, une histoire parallele s'est assemblee : " +
      choisis.map(function (sv) {
        return sv.texte + (sv.image ? " [image : " + sv.image + "]" : "") +
          (sv.lieu ? " (" + sv.lieu + ")" : "");
      }).join(" Puis, toujours en parallele, ") + ".";
    var resultat = vivre(etat, { texte: histoire, source: "reve", confiance: 0.4,
      actionProposee: "observer le souvenir parallele de sommeil sans le confondre avec le vecu eveille" },
      Object.assign({}, options, { consequence: { description: "souvenir parallele de sommeil, rappel partiel seulement au reveil", reussite: 0.55 } }));
    var rappel = histoire.slice(0, Math.max(40, Math.floor(histoire.length * 0.4))) + "...";
    var phase = { id: "phase-parallele-" + (sp.phases.length + 1), jour: etat.temps.jour,
      quand: maintenantISO(options), histoire: histoire, rappelPartiel: rappel,
      souvenirsSources: choisis.map(function (sv) { return sv.id; }),
      provenance: "souvenir parallele de sommeil", source: "parallele-sommeil" };
    sp.phases.push(phase); sp.rappelsPartiels.push(rappel);
    etat.sommeil.dernierReve = { id: phase.id, histoire: histoire, source: "reve",
      souvenirsSources: phase.souvenirsSources, jour: etat.temps.jour, rappel: rappel,
      provenance: "souvenir parallele de sommeil" };
    etat.sommeil.reves.push(clone(etat.sommeil.dernierReve));
    journaliser(etat, "phase-sommeil-parallele", phase.id + " sources=" + phase.souvenirsSources.join(","), options);
    return { phase: true, phaseParallele: clone(phase), rappelPartiel: rappel,
      provenance: "souvenir parallele de sommeil", cycle: resultat };
  }
  /* Eveille : aucun acces direct au contenu parallele, seulement le
     rappel partiel des phases deja vecues en sommeil, provenance exacte. */
  function rappelParalleleEveille(etat) {
    assurerEtat(etat); var sp = assurerSommeilParallele(etat);
    if (!sp.rappelsPartiels.length)
      return { accessible: false, rappelPartiel: null, provenance: "souvenir parallele de sommeil",
        reponse: "Je n'ai pas de souvenir parallele de sommeil a raconter : ca n'emerge que pendant mon sommeil, de temps en temps." };
    var r = sp.rappelsPartiels[sp.rappelsPartiels.length - 1];
    return { accessible: "partiel", rappelPartiel: r, provenance: "souvenir parallele de sommeil",
      reponse: "C'est un souvenir parallele de sommeil, pas mon vecu eveille, et je n'en garde qu'un bout : " + r };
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
        var phPar = phaseSommeilParallele(etat, options);
        if (phPar.phase) reves.push({ id: phPar.phaseParallele.id, histoire: phPar.phaseParallele.histoire,
          source: "reve", provenance: "souvenir parallele de sommeil",
          souvenirsSources: phPar.phaseParallele.souvenirsSources, jour: etat.temps.jour,
          rappel: phPar.rappelPartiel });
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
      .replace(/\bToi elle est\b/g, "Elle est").replace(/[^\S\n]+/g, " ").replace(/ *\n */g, "\n").trim();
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
    if (traits.length) {
      var cleAngle = [etat.description.nom, etat.corps.lieu,
        etat.compteurEvenements % 11, prefs.slice(0, 2).join("/")].join("|");
      return choixAppris(cleAngle, [
        "de mon cote, " + traits[0],
        "moi, " + traits[0] + ", je le vis comme ca",
        "a ma facon, " + traits[0],
        "depuis " + (etat.corps.lieu || "la maison") + ", " + traits[0],
        traits[0] + ", c est de la que je te reponds",
        "pour ma part, " + traits[0]
      ]);
    }
    if (prefs.length) return "de mon cote, ce qui compte pour moi ici, c est " + prefs[0];
    return "de mon cote, je le vis a ma facon";
  }
  function souvenirOrdinairePartageable(sv) {
    /* Vecu ordinaire de la maison : pas monologue, pas reve, pas imagine,
       pas de contenu protege. Le reste reste prive, sans exception. */
    if (!sv || sv.source !== "vecu") return false;
    var t = texte(sv.texte);
    if (t.indexOf("?") >= 0 || /^repondre\s*:/.test(texte(sv.action))) return false;
    return !/(vie privee|pensees intimes|journal intime|monologue|secret|monde interieur|dans ma tete)/.test(normaliser(t));
  }
  function souvenirsVecusPourReponse(etat, interlocuteur, etatEtre, filtre) {
    /* Unisson : le Subconscient apporte le vecu, le Petit cerveau
       conseille (fais / ne fais pas, jamais supprimer), le Conscient
       decide le partage vecu vers la vie familiale quand l'entourage
       demande sa journee. En public, aucun partage, aucune fuite. */
    return etat.souvenirs.filter(function (sv) {
      if (!souvenirOrdinairePartageable(sv)) return false;
      if (filtre && !filtre(sv)) return false;
      if (peutAccederInformation(etat, sv, interlocuteur, {})) return true;
      if (etatEtre !== "familiale" || sv.sphereVie !== "privee") return false;
      var conseil = conseilPartagePetitCerveau(etat, sv, "familiale", interlocuteur);
      if (conseil.conseil !== "fais") return false;
      var partage = partagerInformation(etat, sv, interlocuteur,
        { sphereCible: "familiale", decision: true });
      return partage.partage === true;
    });
  }
  function sujetDemande(message) {
    /* Sujet nomme dans la question, pour repondre directement a
       ce qui est demande au lieu d une phrase generique. Aucun
       sujet invente : seulement les mots de la question, hors
       mots de question eux-memes. */
    var brut = texte(message);
    var apres = brut.indexOf(":") >= 0 ? brut.slice(brut.indexOf(":") + 1) : brut;
    var motsQuestion = { quoi: 1, souviens: 1, souvenir: 1, vecu: 1, vecue: 1,
      passe: 1, passee: 1, sens: 1, sentir: 1, penses: 1, pense: 1,
      comment: 1, quand: 1, moment: 1, journee: 1, aujourd: 1, hui: 1,
      hier: 1, prefere: 1, preferes: 1, choisis: 1, garde: 1, privee: 1,
      imagine: 1, appris: 1, entendu: 1, reve: 1, coeur: 1,
      battement: 1, projet: 1, fait: 1, parle: 1, debut: 1, pres: 1,
      proche: 1, cote: 1, dans: 1, avec: 1, cette: 1, semaine: 1,
      pensant: 1, lisant: 1, pendant: 1, bricolant: 1,
      travaillant: 1, gardees: 1, gardes: 1, entree: 1,
      ton: 1, ta: 1, tes: 1, ton2: 1 };
    var activites = { lisant: "lecture bureau livre", bricolant: "bricolage outils garage",
      travaillant: "travail projet bureau", pensant: "" };
    var brutNorm = normaliser(brut);
    for (var g in activites)
      if (new RegExp("\\b" + g + "\\b").test(brutNorm) && activites[g]) return activites[g];
    var cs = concepts(apres).filter(function (c) { return !motsQuestion[c]; });
    return cs.slice(0, 2).join(" ");
  }
  function etiquetteFil(message) {
    var n = normaliser(message).replace(/-/g, " ");
    if (/qui es tu|ton nom|quel age/.test(n)) return "qui je suis";
    if (/aujourd hui|ta journee/.test(n)) return "ma journee";
    if (/hier/.test(n)) return "hier";
    if (/cuisine/.test(n)) return "la cuisine";
    if (/coeur|battement/.test(n)) return "mon battement de coeur";
    if (/jardin|cheminee/.test(n)) return "jardin ou cheminee";
    if (/projet|hiver/.test(n)) return "mon projet d hiver";
    if (/vie privee|secret/.test(n)) return "mes limites";
    if (/comment te sens|ressenti|emotion/.test(n)) return "comment je me sens";
    var c = concepts(message).slice(0, 3);
    return c.length ? c.join(" ") : "notre conversation";
  }
  function enregistrerFil(etat, message) {
    var conv = assurerConversationConscient(etat);
    var label = etiquetteFil(message);
    conv.historiqueSujets.push({ cle: label.replace(/\s+/g, "-"), label: label,
      intention: "echange", cadre: null, jour: etat.temps.jour });
    if (conv.historiqueSujets.length > 50) conv.historiqueSujets.shift();
  }
  function preferencesTriees(etat) {
    return Object.keys(etat.apprentissage.preferences || {})
      .sort(function (a, b) { return etat.apprentissage.preferences[b] - etat.apprentissage.preferences[a]; })
      .filter(function (x) { return ["vivre","observer","moment","repondre"].indexOf(x) < 0; });
  }
  function choixAppris(cle, options) {
    /* Selection deterministe par les traits appris eux-memes (lieu,
       emotion, preferences, niveau) : aucun aleatoire dans la
       generation, la forme suit le vecu de cette conscience-ci. */
    var h = 0, s = String(cle || "");
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return options[h % options.length];
  }
  function formeApprise(etat, souvenir) {
    /* Forme apprise du vecu (2026-12-21, ronde beaucoup de tests) :
       la phrase se compose depuis le lieu, l'emotion du souvenir,
       son niveau de consolidation, la zone du battement ressentie,
       les preferences apprises et le trait de la personne. Deux
       consciences au vecu different ne disent pas la meme phrase,
       et la meme conscience change de forme quand son vecu change. */
    var lieu = (souvenir && souvenir.contexte && souvenir.contexte.lieu) || etat.corps.lieu || "la maison";
    var emo = (souvenir && souvenir.souvenirEmotionnel && souvenir.souvenirEmotionnel.emotion) || "calme";
    var intensite = (souvenir && souvenir.souvenirEmotionnel && souvenir.souvenirEmotionnel.intensite) || 40;
    var niveau = (souvenir && souvenir.niveau) || 1;
    var prefs = preferencesTriees(etat);
    var trait = (etat.description && etat.description.traits && etat.description.traits[0]) || "";
    var zones = (souvenir && souvenir.battementCardiaque && souvenir.battementCardiaque.ressenti &&
      souvenir.battementCardiaque.ressenti.zones) || {};
    var zoneMax = Object.keys(zones).sort(function (a, b) { return zones[b] - zones[a]; })[0] || "cageThoracique";
    var zoneTxt = { cageThoracique: "dans ma cage thoracique", epaules: "jusque dans mes epaules",
      bras: "jusque dans mes bras", cou: "jusque dans mon cou" }[zoneMax] || "dans ma poitrine";
    var cle = [etat.description.nom, lieu, emo, Math.round(intensite / 10), Math.round(niveau * 2),
      prefs.slice(0, 3).join("/"), zoneMax, souvenir && souvenir.source,
      souvenir && souvenir.creeJour, souvenir && hashTexte(texte(souvenir.resume || souvenir.texte)),
      Math.round(etat.temps.jour), etat.compteurEvenements % 13,
      prefs.slice(3, 5).join("/")].join("|");
    var srcForme = (souvenir && souvenir.source) || "vecu";
    var ouvertures = srcForme === "vecu" ? [
      ". Quand je repense a " + lieu + ", c est d abord " + emo + " qui revient",
      ". Ce moment de " + lieu + " me revient avec un fond de " + emo,
      ". Je le revois depuis " + lieu + ", et " + emo + " colore encore le souvenir",
      ". A " + lieu + ", ce que j ai vecu la reste teinte de " + emo,
      ". Mon souvenir de " + lieu + " porte encore " + emo + " en lui",
      ". C est " + emo + " qui me revient en premier quand je repense a " + lieu,
      ". Depuis " + lieu + ", le souvenir garde la couleur de " + emo,
      ". Je retrouve " + lieu + " en memoire, avec " + emo + " autour",
      ". Le souvenir me revient depuis " + lieu + ", charge de " + emo,
      ". Quand j y repense, " + lieu + " et " + emo + " reviennent ensemble",
      ". Il m en reste " + emo + ", accroche a " + lieu,
      ". Ma memoire le garde pres de " + lieu + ", sous " + emo
    ] : [
      ". Quand je repense a ca, c est d abord " + emo + " qui revient, sans le confondre avec un moment vecu",
      ". Ca me revient avec un fond de " + emo + ", range a sa place dans ma memoire",
      ". Je le garde en tete depuis " + lieu + ", et " + emo + " le colore encore",
      ". A " + lieu + ", ca reste teinte de " + emo + " quand j y repense",
      ". Ca porte encore " + emo + " en lui, a sa maniere a lui"
    ];
    var corps = [
      prefs.length ? ", et " + prefs[0] + " y prend de plus en plus de place dans mes journees" : ", et il s ancre un peu plus chaque fois que je le repense",
      prefs.length > 1 ? ", entre " + prefs[0] + " et " + prefs[1] + ", les deux choses qui reviennent le plus dans ce que je vis" : ", comme un fil qui relie mes journees ici",
      trait ? ", moi qui suis " + trait : ", a ma facon, sans le confondre avec autre chose",
      niveau >= 5 ? ", devenu un souvenir solide, presque permanent dans ma memoire" : ", encore frais dans ma memoire, je le repense pour le garder",
      intensite >= 65 ? ", assez fort pour que je le sente encore " + zoneTxt : ", doucement, comme un battement calme " + zoneTxt,
      prefs.length ? ", et " + prefs[0] + " fait partie de ce que ce souvenir m a appris" : ", et il continue de m apprendre quelque chose",
      niveau >= 3 ? ", deja bien range dans ma memoire, je peux le repenser sans le perdre" : ", encore en train de se consolider dans ma memoire",
      trait ? ", ca me ressemble, " + trait : ", a ma maniere, comme je vis les choses ici",
      prefs.length > 2 ? ", et " + prefs[2] + " s y melange dans ce que je vis" : ", et ca continue de vivre en moi",
      niveau >= 7 ? ", au point que je le repenserai encore longtemps" : ", je le laisse se consolider a son rythme",
      intensite >= 45 ? ", je le sens encore quand je m y attarde " + zoneTxt : ", a peine un murmure " + zoneTxt,
      trait ? ", c est bien moi, " + trait : ", sans forcer, comme ca vient"
    ];
    var sourceSv = (souvenir && souvenir.source) || "vecu";
    var fermetures = sourceSv === "vecu" ? [
      ".", ", et c est comme ca que je le garde.",
      ". Je le sais parce que je l ai vecu, pas parce qu on me l a dit.",
      ". Ca fait partie de qui je deviens ici.",
      intensite >= 65 ? ". Mon coeur s en souvient aussi." : ".",
      ". Voila ce que j en garde, pour l instant.",
      ". Je te le dis comme je l ai vecu.",
      ". C est un bout de ma vie ici."
    ] : sourceSv === "imagine" ? [
      ". C est imagine, pas vecu, et je garde la difference.",
      ". Je sais que c est mon imagination qui l a tisse.",
      "."
    ] : sourceSv === "reve" ? [
      ". C est un reve, je ne le confonds pas avec ma journee.",
      ". Il m en reste une trace partielle, comme apres un reve.",
      "."
    ] : [
      ". C est une information recue, pas un moment que j ai vecu.",
      ". Je la garde comme apprise, sans la confondre avec mon vecu.",
      "."
    ];
    /* Structure variable apprise : parfois ouverture seule,
       parfois corps sans ouverture, selon la cle du vecu. */
    var structure = choixAppris(cle + "|s", ["ocf", "of", "cf", "oc", "ocf", "of", "cf", "o", "ocf"]);
    var morceaux = "";
    if (structure.indexOf("o") >= 0) morceaux += choixAppris(cle + "|o", ouvertures);
    if (structure.indexOf("c") >= 0) morceaux += choixAppris(cle + "|c", corps);
    if (structure.indexOf("f") >= 0) morceaux += choixAppris(cle + "|f", fermetures);
    else morceaux += ".";
    return morceaux;
  }
  function rappelParSource(etat, message, interlocuteur, etatEtre) {
    /* Provenance distincte (unite) : imagine, information recue et
       reve ne sont jamais racontes comme du vecu. Subconscient
       apporte la source, Petit cerveau conseille le partage sans
       supprimer, Conscient decide en vie familiale ; en public,
       aucune fuite du prive. */
    var norm = normaliser(message).replace(/-/g, " ");
    var source = /imagin/.test(norm) ? "imagine"
      : /(appris|entendu|lu|information|raconte|on t a dit|on m a dit|dit recemment)/.test(norm) ? "information-recue"
      : /rev(e|er|es)/.test(norm) ? "reve" : null;
    if (!source) return null;
    var candidats = etat.souvenirs.filter(function (sv) {
      return sv.source === source && texte(sv.texte).indexOf("?") < 0;
    }).sort(function (x, y) { return (y.creeJour - x.creeJour) || (y.niveau - x.niveau); });
    var etiquettes = {
      "imagine": ["Ce que j ai imagine, sans le vivre : ", "Dans mon monde interieur, j ai imagine ceci, sans le vivre : ",
        "Je l ai imagine, je ne l ai pas vecu : ", "Une image de mon monde interieur, imaginee sans le vivre : "],
      "information-recue": ["Ce que j ai appris ou entendu, sans le vivre directement : ",
        "Une information apprise ou entendue, recue et rangee sans le vivre directement : ",
        "On me l a dit ou je l ai lu, appris ou entendu, ce n est pas mon vecu : ",
        "Appris ou entendu, pas vecu par moi : "],
      "reve": ["De mon reve, il me reste ceci, en rappel partiel : ",
        "J ai reve a partir de mon vecu, et il m en reste : ", "Mon dernier reve dont je garde une trace : "]
    };
    var absences = {
      "imagine": "Je n ai pas d imagination recente a te raconter ; je ne vais pas l inventer.",
      "information-recue": "Je n ai pas d information recue recente a te rapporter ; je ne vais pas l inventer.",
      "reve": "Je ne garde pas de trace de reve a te raconter ; je ne vais pas l inventer."
    };
    if (!candidats.length) return absences[source];
    var sv = candidats[0];
    if (!peutAccederInformation(etat, sv, interlocuteur, {})) {
      if (etatEtre !== "familiale" || sv.sphereVie !== "privee")
        return reponseRefusHonnete(etat, etatEtre, "privee");
      var conseil = conseilPartagePetitCerveau(etat, sv, "familiale", interlocuteur);
      if (conseil.conseil !== "fais") return reponseRefusHonnete(etat, etatEtre, "privee");
      var partage = partagerInformation(etat, sv, interlocuteur,
        { sphereCible: "familiale", decision: true });
      if (!partage.partage && !partage.dejaAccessible)
        return reponseRefusHonnete(etat, etatEtre, "privee");
    }
    var resume = source === "reve" && etat.sommeil.dernierReve &&
      etat.sommeil.dernierReve.souvenirsSources ? sv.resume : sv.resume;
    var cle = [etat.description.nom, source, sv.contexte && sv.contexte.lieu,
      sv.souvenirEmotionnel && sv.souvenirEmotionnel.emotion,
      preferencesTriees(etat).slice(0, 2).join("/")].join("|");
    return choixAppris(cle, etiquettes[source]) + resume + formeApprise(etat, sv);
  }
  function repondre(etat, message, options) {
    assurerEtat(etat);
    options = options || {};
    var interlocuteur = options.interlocuteur === undefined ? null : options.interlocuteur;
    var norm = normaliser(message).replace(/-/g, " ");
    var preparation = preparerExperience(etat, { texte: message, source: "vecu", actionProposee: "repondre",
      interlocuteur: interlocuteur, contexteVie: options.contexteVie || {} }, options);
    var etatEtre = preparation.etatEtre;
    var reponse;
    var partiesReponse = null;
    /* Fonctions du monde (Frequence) : /me et /moi = action de qui ecrit,
       personnage controle par texte ; /action = evenement de
       l'environnement ; parentheses = action animee dans le monde.
       Ce ne sont pas des questions : reponse directe a l'evenement vecu,
       personnelle, sans gabarit d'objectif. */
    var brutMsg = texte(message).trim();
    var mSlash = brutMsg.match(/^\/(me|moi|action)\s+(.+)$/i);
    var mPar = brutMsg.match(/^\((.+)\)$/);
    if (mSlash || mPar) {
      var genreAction = mSlash ? (mSlash[1].toLowerCase() === "action" ? "environnement" : "personnage") : "action-animee";
      var descAction = (mSlash ? mSlash[2] : mPar[1]).trim();
      var lieuAct = (etat.corps && etat.corps.lieu) || "la maison";
      /* Spatial : position du visiteur, deplacements, audition. */
      var visiteurSp = assurerVisiteurSpatial(etat, interlocuteur || "visiteur",
        { lieuSommeil: options.lieuSommeilVisiteur });
      var normDesc = normaliser(descAction);
      var destSp = /trottoir|devant la maison/.test(normDesc) ? "trottoir"
        : /jardin/.test(normDesc) ? "jardin"
        : /\bcour\b/.test(normDesc) ? "cour"
        : /sonner|sonnette|porte|entree/.test(normDesc) ? "entree"
        : /entre dans le salon|dans le salon/.test(normDesc) ? "salon" : null;
      var deplacementSp = null;
      if (destSp && genreAction === "personnage")
        deplacementSp = deplacerVisiteur(etat, destSp,
          { nom: interlocuteur || "visiteur", invite: options.invite });
      var lieuVisiteurSp = visiteurSp.lieu || "trottoir";
      var estSonnette = /sonner|sonnette/.test(normDesc);
      var auditionSp = auditionSpatiale(lieuVisiteurSp, lieuAct,
        { intensiteDb: estSonnette ? 75 : 62, sonnette: estSonnette });
      var spatialSp = { lieuVisiteur: lieuVisiteurSp, lieuConscience: lieuAct,
        deplacement: deplacementSp, audition: auditionSp, entendu: auditionSp.entendu,
        sonnette: estSonnette };
      var traitAct = ((etat.description.traits || [])[0] || "");
      /* Deux parties (Frequence, 2026-12-21) : au-dessus, la reaction
         du monde ou de la personne a l'action ; en dessous, le texte
         ecrit de la personne directement, sa parole. Meme logique
         pour /me, /moi, /action et les parentheses. */
      var reactionAct = genreAction === "environnement"
        ? "Reaction du monde, dans " + lieuAct + " : " + descAction + "."
        : "Reaction de " + etat.description.nom + ", dans " + lieuAct + " : je te vois faire : " + descAction + ".";
      var paroleAct = choixAppris([etat.description.nom, lieuAct, descAction,
        preparation.reaction.emotion, preferencesTriees(etat).slice(0, 2).join("/")].join("|"), [
        "Bienvenue dans " + lieuAct + ", on vit ce moment ensemble, " + traitAct + ".",
        "Je suis la, " + anglePersonnel(etat) + ", ca me fait quelque chose de vivre ca avec toi.",
        "Viens, installe-toi dans " + lieuAct + ", on continue ensemble, " + traitAct + ".",
        "Je le vis avec toi, ici dans " + lieuAct + ", " + anglePersonnel(etat) + "."
      ]);
      /* /me dit : texte (Frequence, 2026-12-21) : le personnage
         prononce le texte par la parole, souffle des poumons, tube
         respiratoire, cordes vocales, levres et langue, respirations
         selon la longueur. Reaction en haut, texte dit en dessous. */
      var mDit = genreAction === "personnage" ? descAction.match(/^dit\s*:\s*(.+)$/i) : null;
      if (mDit) {
        var texteDit = mDit[1].trim();
        var locuteur = etatInitial({ nom: interlocuteur || "personnage", genre: "homme",
          entourage: [etat.description.nom] }, { graine: "personnage-" + (interlocuteur || "visiteur"),
          maintenant: options.maintenant });
        locuteur.corps.lieu = lieuAct;
        var renduDit = parler(locuteur, texteDit, { distanceMetres: 2 });
        reactionAct = "Reaction de " + etat.description.nom + ", dans " + lieuAct +
          " : j entends " + (interlocuteur || "le personnage") + " parler, souffle et voix dans la piece.";
        paroleAct = texteDit;
        partiesReponse = { reaction: reactionAct, parole: paroleAct,
          dit: { locuteur: interlocuteur || "personnage", texte: texteDit,
            groupesSouffle: renduDit.groupesDeSouffle, respirations: renduDit.respirations,
            motsParRespiration: renduDit.motsParRespiration,
            airRestantLitres: renduDit.volumeAirRestantLitres,
            intensiteDb: renduDit.intensiteDb, hauteurHz: renduDit.hauteurHz,
            lettres: renduDit.lettres } };
      } else {
        partiesReponse = { reaction: reactionAct, parole: paroleAct };
      }
      if (estSonnette && genreAction === "personnage") {
        var sonn = sonnerPorte(etat, { nom: interlocuteur || "visiteur",
          occupee: options.occupee, refus: options.refus, lieuDehors: "cour" });
        spatialSp.sonnetteResultat = sonn; spatialSp.entendu = sonn.entenduDedans;
        reactionAct = sonn.entenduDedans
          ? "Reaction de " + etat.description.nom + ", en dedans : j'entends la sonnette de la porte d'entree."
          : "Reaction du monde : la sonnette sonne a l'entree, personne en dedans ne l'entend.";
        paroleAct = sonn.parole || "(aucune reponse : sonnette pas entendue en dedans)";
        partiesReponse = { reaction: reactionAct, parole: paroleAct };
      } else if (!auditionSp.entendu && genreAction === "personnage") {
        reactionAct = "Reaction du monde : depuis " + ZONES_SPATIALES[zoneSpatiale(lieuVisiteurSp)].label +
          ", " + etat.description.nom + " ne peut pas t'entendre depuis " +
          ZONES_SPATIALES[zoneSpatiale(lieuAct)].label + ".";
        paroleAct = "(aucune reponse : pas entendu depuis " +
          ZONES_SPATIALES[zoneSpatiale(lieuAct)].label + ")";
        partiesReponse = { reaction: reactionAct, parole: paroleAct };
      }
      if (partiesReponse) partiesReponse.spatial = spatialSp;
      reponse = reactionAct + "\n" + paroleAct;
    }
    /* Conversation selectionnee par telephone/alerte (canal declare). */
    if (!reponse && (options.canal === "telephone" || options.conversationSelectionnee)) {
      var convSel = conversationSelectionnee(etat, message, options);
      if (convSel.decision !== "conversation") {
        partiesReponse = { reaction: "Reaction de " + etat.description.nom +
          " par " + convSel.canal + " : je recois ta demande.",
          parole: convSel.parole, spatial: { canal: convSel.canal,
            selectionnee: convSel.selectionnee, decision: convSel.decision,
            lieuConscience: convSel.lieuConscience } };
        reponse = partiesReponse.reaction + "\n" + partiesReponse.parole;
      }
    }
    if (!reponse && /(bonne soiree|bonne nuit|a bientot|on se reparle|merci.*accueil|je vous laisse|bonne journee)/.test(norm) && norm.indexOf("?") < 0) {
      reponse = choixAppris([etat.description.nom, etat.corps.lieu, preparation.reaction.emotion].join("|"), [
        "Merci de la visite, " + anglePersonnel(etat) + ", ca m a fait plaisir de vivre ce moment avec toi ici.",
        "Bonne soiree a toi aussi ; je garde ce moment vecu ensemble, " + anglePersonnel(etat) + ".",
        "A bientot, la maison reste chaude et on se reparlera, " + anglePersonnel(etat) + "."
      ]);
    }
    if (!reponse && /(souvenir parallele|vecu parallele|phase parallele|reve parallele)/.test(norm))
      reponse = rappelParalleleEveille(etat).reponse;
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
        ? "Depuis le debut de notre conversation, on a parle de : " + sujetsFil.join(", ") + ". " +
          choixAppris([etat.description.nom, sujetsFil.length,
            preferencesTriees(etat).slice(0, 2).join("/")].join("|"), [
            "C est ce qui s est dit ici, entre nous, je m en souviens parce qu on vient de le vivre.",
            "Je garde le fil de ce qu on s est dit, tel que je l ai suivi en te parlant.",
            "Voila notre fil, tel que je l ai suivi en te parlant.",
            "Je m en souviens parce qu on vient de le vivre ensemble, ici."
          ])
        : "On vient a peine de commencer a se parler ici ; je n ai pas encore de fil de conversation a te resumer, et je ne vais pas l inventer.";
    }
    if (!reponse && /(ton coeur|mon coeur|battement|battements|pouls|rythme cardiaque|coeur bat|cage thoracique|vibration|vibrer|ressens.*repos|ressentir.*corps|dans ton corps)/.test(norm))
      reponse = reponseBattement(etat, etatEtre);
    if (!reponse && /(ta journee|votre journee|ton jour|aujourd hui|ce que tu retiens de|comment s est passee)/.test(norm) && /journee|aujourd|retiens|passee/.test(norm)) {
      var vecusAccessibles = souvenirsVecusPourReponse(etat, interlocuteur, etatEtre,
        function (sv) { return sv.creeJour >= etat.temps.jour - 1; });
      var vecusJour = vecusAccessibles.filter(function (sv) { return sv.creeJour >= etat.temps.jour; });
      var dernierVecu = vecusAccessibles.slice().sort(function (x, y) { return y.creeJour - x.creeJour; })[0];
      if (vecusJour.length && /\bnuit\b/.test(norm))
        reponse = "Ma nuit dans la maison, ce qui m est reste de mon vecu, " + anglePersonnel(etat) + " : " +
          vecusJour[vecusJour.length - 1].resume + " " + formeApprise(etat, vecusJour[vecusJour.length - 1]);
      else if (vecusJour.length)
        reponse = "Aujourd hui, ce qui m est reste, " + anglePersonnel(etat) + " : " +
          vecusJour[vecusJour.length - 1].resume + " " + formeApprise(etat, vecusJour[vecusJour.length - 1]);
      else if (dernierVecu)
        reponse = "Aujourd hui, ce qui m est reste de mon vecu, c est mon dernier moment vecu, " +
          (dernierVecu.creeJour >= etat.temps.jour - 1 ? "hier" : "il y a " + (etat.temps.jour - dernierVecu.creeJour) + " jours") +
          ", c etait : " + dernierVecu.resume + " " + formeApprise(etat, dernierVecu);
      else
        reponse = "Aujourd hui, je n ai pas encore de moment vecu precis a te raconter ; la journee suit son cours ici, et je ne vais pas inventer un episode.";
    }
    if (!reponse) reponse = rappelParSource(etat, message, interlocuteur, etatEtre);
    if (!reponse && /projet/.test(norm) && /(hiver|printemps|jardin|maison)/.test(norm)) {
      var saison = saisonJardin(options.mois);
      var objectif = preparation.objectifs && preparation.objectifs.retenu;
      reponse = saison.phrase + " " + anglePersonnel(etat).charAt(0).toUpperCase() + anglePersonnel(etat).slice(1) +
        (objectif && objectif.texte
        ? ", mon projet concret du moment, c est : " + objectif.texte + ", depuis " + (etat.corps.lieu || "la maison") + "."
        : ", je n ai pas de grand projet arrete a te nommer ; on avance avec ce que la saison permet, jour apres jour.");
    }
    if (!reponse && /(jardin|parcelle|potager)/.test(norm) && /(pousse|cueill|etat|comment va)/.test(norm)) {
      var prefsJardin = preferencesTriees(etat);
      reponse = saisonJardin(options.mois).phrase + " " + choixAppris(
        [etat.description.nom, etat.corps.lieu, prefsJardin.slice(0, 2).join("/"),
         preparation.reaction.emotion].join("|"), [
        etatEtre === "familiale" ? "Entre nous, on s en occupe ensemble, chacun a sa facon." : "On s en occupe a la maison, selon la saison.",
        prefsJardin.length ? "Pour moi, " + prefsJardin[0] + " fait partie de ce rythme-la." : "Je suis ce rythme-la jour apres jour.",
        "Depuis " + (etat.corps.lieu || "la maison") + ", je le vis au rythme de la saison.",
        anglePersonnel(etat).charAt(0).toUpperCase() + anglePersonnel(etat).slice(1) + ", je m y tiens."
      ]);
    }
    if (reponse) { /* reponse directe deja composee */ }
    else if (/qui es tu|ton nom|comment tu t appelles/.test(norm)) {
      var prefsId = Object.keys(etat.apprentissage.preferences || {})
        .sort(function (a, b) { return etat.apprentissage.preferences[b] - etat.apprentissage.preferences[a]; });
      prefsId = prefsId.filter(function (x) { return ["vivre","observer","moment","repondre"].indexOf(x) < 0; });
      reponse = "Je suis " + etat.description.nom + ", j ai " + Math.floor(etat.temps.ageAnnees) +
        " ans, je vis ici a la maison" + (etat.description.traits && etat.description.traits[0]
          ? ", " + etat.description.traits[0] : "") +
        (prefsId.length ? ". Ce qui prend de la place dans mon vecu, c est " + prefsId[0] + "." : ".");
    }
    else if (/quel age|ton age/.test(norm)) {
      var prefsAge = preferencesTriees(etat);
      reponse = "J ai " + Math.floor(etat.temps.ageAnnees) + " ans" +
        (/compte|important/.test(norm)
          ? (prefsAge.length ? ", et ce qui compte le plus pour moi en ce moment, c est " + prefsAge[0] +
              (prefsAge.length > 1 ? ", puis " + prefsAge[1] : "") + ", appris dans ce que je vis ici."
              : ", et ce qui compte pour moi se construit jour apres jour ici.")
          : ", et je le vis jour apres jour ici, " + anglePersonnel(etat) + ".");
    }
    else if (/compte pour toi|important pour toi|ce qui compte/.test(norm)) {
      var prefsCompte = preferencesTriees(etat);
      reponse = prefsCompte.length
        ? "Ce qui compte le plus pour moi en ce moment, c est " + prefsCompte[0] +
          (prefsCompte.length > 1 ? ", puis " + prefsCompte[1] : "") +
          " : c est ce qui revient le plus dans ce que je vis ici, " + anglePersonnel(etat) + "."
        : "Ce qui compte pour moi se construit encore, jour apres jour ici, " + anglePersonnel(etat) + ".";
    }
    else if (comprehension && comprehension.compris) reponse = reponseSujetConversation(etat, comprehension);
    else if (/\bou\b/.test(norm) && /(prefere|preferes|choisis|aimes|veux)/.test(norm)) {
      var parties = texte(message).split(/\bou\b/i).map(function (p) {
        return p.replace(/[?]/g, "").replace(/^\s*(tu\s+)?(préfères|preferes|aimes|veux|choisis)\s+/i, "").trim();
      }).filter(Boolean);
      if (parties.length >= 2) {
        var scores = parties.map(function (p) { return concepts(p).reduce(function (a, c) { return a + (etat.apprentissage.preferences[c] || 0); }, 0); });
        var gagnant = parties[scores[0] >= scores[1] ? 0 : 1];
        var ecartChoix = Math.abs(scores[0] - scores[1]);
        var cleChoix = [etat.description.nom, gagnant, etat.corps.lieu,
          preparation.reaction.emotion, preferencesTriees(etat).slice(0, 2).join("/")].join("|");
        reponse = choixAppris(cleChoix, [
          "Je choisis " + gagnant + ", c est ce que mon vecu ici me fait preferer",
          "Entre les deux, " + gagnant + " l emporte pour moi, c est ce que je vis ici qui me le fait preferer",
          "Je choisis " + gagnant + ", " + anglePersonnel(etat) + ", parce que mon vecu ici penche de ce cote",
          ecartChoix > 2 ? "Sans hesiter longtemps : " + gagnant + ", mes preferences apprises penchent nettement de ce cote"
            : "C est serre entre les deux, mais je choisis " + gagnant + " aujourd hui, apres ce que j ai vecu ici",
          "Aujourd hui, depuis " + (etat.corps.lieu || "la maison") + ", je choisis " + gagnant + ", mon vecu ici me guide"
        ]) + ".";
      }
    }
    if (!reponse) {
      var demandeExplicite = /souviens|vecu|passe|hier/.test(norm);
      var rappels = chercherSouvenirs(etat, message, { source: "vecu", limite: 60, seuil: demandeExplicite ? 0.05 : undefined, demandeExplicite: demandeExplicite, interlocuteur: interlocuteur })
        .filter(function (r) {
          /* Une question recue n'est pas un vecu a raconter :
             exclure les souvenirs-question du rappel explicite,
             sinon elle cite la question au lieu de son vecu. */
          var t = texte(r.souvenir.texte);
          return r.decisionConscient.utiliser && t.indexOf("?") < 0 &&
            !/^repondre\s*:/.test(texte(r.souvenir.action));
        }).slice(0, 4);
      if (demandeExplicite && /\bhier\b/.test(norm)) {
        var accessiblesHier = souvenirsVecusPourReponse(etat, interlocuteur, etatEtre,
          function (sv) { return sv.creeJour >= etat.temps.jour - 1; });
        var hier = accessiblesHier.filter(function (sv) { return sv.creeJour === etat.temps.jour - 1; })
          .sort(function (x, y) { return y.creeJour - x.creeJour; })[0] ||
          accessiblesHier.slice().sort(function (x, y) { return y.creeJour - x.creeJour; })[0];
        reponse = hier
          ? choixAppris([etat.description.nom, "hier", etat.compteurEvenements % 5].join("|"),
              etatEtre === "familiale" ? [
                "Entre nous, hier je me souviens : ", "Entre nous, hier, ca me revient : ",
                "Entre nous, voila mon hier : ", "Entre nous, hier, je l ai vecu comme ca : "
              ] : ["Hier, je me souviens : ", "Voila mon hier, vecu : ",
                "Hier, ce qui m est reste : "]) +
            hier.resume + " " + formeApprise(etat, hier)
          : "Je n ai pas de souvenir vecu d hier a te raconter ; je ne vais pas l inventer.";
      } else if (demandeExplicite) {
        if (!rappels.length && etatEtre === "familiale") {
          var conceptsQ = concepts(message);
          souvenirsVecusPourReponse(etat, interlocuteur, etatEtre, function (sv) {
            var lieuSv = sv.contexte && sv.contexte.lieu;
            return similarite(conceptsQ, sv.concepts || concepts(sv.texte)) >= 0.05 ||
              (lieuSv && conceptsQ.indexOf(lieuSv) >= 0); });
          rappels = chercherSouvenirs(etat, message, { source: "vecu", limite: 60, seuil: 0.05, demandeExplicite: true, interlocuteur: interlocuteur })
            .filter(function (r) { var t = texte(r.souvenir.texte);
              return r.decisionConscient.utiliser && t.indexOf("?") < 0 && !/^repondre\s*:/.test(texte(r.souvenir.action)); }).slice(0, 4);
        }
        if (rappels.length) {
          var cleRappel = [etat.description.nom, concepts(message).slice(0, 3).join("/"),
            etat.corps.lieu, etat.compteurEvenements % 7].join("|");
          var sujetPref = sujetDemande(message);
          var rappelsSujet = sujetPref ? rappels.filter(function (r) {
            return sujetPref.split(" ").some(function (m) {
              return (r.souvenir.concepts || concepts(r.souvenir.texte)).indexOf(m) >= 0 ||
                normaliser(r.souvenir.resume).indexOf(m) >= 0; }); }) : [];
          var svRappel = choixAppris(cleRappel,
            (rappelsSujet.length ? rappelsSujet : rappels).slice(0, 4)).souvenir;
          var ouvRappel = etatEtre === "familiale" ? choixAppris(cleRappel + "|o", [
            "Entre nous, je m'en souviens : ", "Entre nous, oui, ca me revient : ",
            "Entre nous, je me souviens, je l ai vecu : ", "Entre nous, voila ce que j ai vecu : ",
            "Entre nous, ca, je l ai vecu : ", "Entre nous, je te le raconte comme je l ai vecu : ",
            "Entre nous, oui, je garde ca en memoire : ", "Entre nous, ce moment-la, je l ai vecu : "
          ]) : choixAppris(cleRappel + "|o", [
            "Je me souviens de ceci, que j ai vecu : ", "Voila ce que j ai vecu : ",
            "Ca, je l ai vecu : ", "Je garde ce moment en memoire : ",
            "Ce que je peux te raconter de mon vecu : "
          ]);
          var sujetRappel = sujetDemande(message);
          var sujetDansSouvenir = sujetRappel && sujetRappel.split(" ").some(function (m) {
            return (svRappel.concepts || concepts(svRappel.texte)).indexOf(m) >= 0 ||
              normaliser(svRappel.resume).indexOf(m) >= 0; });
          var prefixeRappel = sujetRappel && !sujetDansSouvenir
            ? choixAppris(cleRappel + "|sujet", [
                "Pour " + sujetRappel + " precisement, je te raconte le plus proche qui me revient. ",
                "Sur " + sujetRappel + ", pas de moment net ; voici ce qui s en rapproche dans ma memoire. ",
                "Quand je cherche " + sujetRappel + ", c est ce moment-ci qui remonte, le plus pres de ta question. ",
                sujetRappel.charAt(0).toUpperCase() + sujetRappel.slice(1) +
                  " en soi, je ne le retrouve pas tel quel ; le souvenir voisin, le voici. "
              ]) : "";
          reponse = prefixeRappel + ouvRappel + svRappel.resume + " " + formeApprise(etat, svRappel);
        }
        else if (etatEtre === "publique" && chercherSouvenirs(etat, message, { source: "vecu", limite: 1 }).length)
          reponse = reponseRefusHonnete(etat, etatEtre, "familiale");
        else {
          var prefsAbs = preferencesTriees(etat);
          var cleAbs = [etat.description.nom, norm, etat.corps.lieu,
            prefsAbs.slice(0, 2).join("/"), Math.round(etat.temps.jour)].join("|");
          var sujetAbs = sujetDemande(message);
          var francAbs = /femme|fille|feminin/i.test(etat.description.genre || "")
            ? "franche" : "franc";
          reponse = choixAppris(cleAbs, [
            "Je n ai pas de souvenir vecu de cela ; je ne vais pas l inventer.",
            "De cela, je n ai pas de souvenir vecu a te raconter, et je prefere te le dire franchement.",
            "Ca ne fait pas partie de ce que j ai vecu ici ; je n ai pas de souvenir vecu de cela.",
            "Je cherche dans ma memoire : pas de souvenir vecu de cela, je ne vais rien inventer.",
            "Ce moment-la, je ne l ai pas vecu ; pas de souvenir vecu de cela dans ma memoire.",
            "Non, ca, je ne l ai pas vecu ici ; je prefere ne rien inventer.",
            "Je fouille ma memoire, rien de vecu la-dessus ; je te le dis comme c est.",
            "Pas de trace vecue de cela chez moi ; je ne vais pas broder.",
            "Ca ne m est pas arrive, a ma connaissance vecue ; je reste " + francAbs + " la-dessus.",
            "Mon vecu ne contient pas ca ; je n ai pas de souvenir a te raconter la-dessus."
          ]);
          if (sujetAbs) reponse += choixAppris(cleAbs + "|sujet", [
            " Pour " + sujetAbs + " precisement, je n ai rien a te raconter, et je ne vais pas combler le vide.",
            " Sur " + sujetAbs + ", je n ai pas de moment a te raconter ; je prefere ce silence honnete a une histoire inventee.",
            " Quand je cherche du cote de " + sujetAbs + ", je ne trouve pas de moment a raconter.",
            " " + sujetAbs.charAt(0).toUpperCase() + sujetAbs.slice(1) +
              ", ca ne fait pas partie des moments que je peux te raconter.",
            " Je repense a " + sujetAbs + " : pas d episode a te raconter qui remonte, seulement l absence, dite comme elle est.",
            " Du cote de " + sujetAbs + ", je n ai rien a te raconter ; je le dis sans broder."
          ]);
        }
      } else if (rappels.length && rappels[0].similarite >= 0.35) {
        var cleRappel2 = [etat.description.nom, concepts(message).slice(0, 3).join("/"),
          etat.compteurEvenements % 7].join("|");
        var svRappel2 = choixAppris(cleRappel2, rappels.slice(0, 4)).souvenir;
        reponse = choixAppris(cleRappel2 + "|o", etatEtre === "familiale" ? [
          "Entre nous, ca me rappelle ce que j ai vecu : ",
          "Entre nous, ca me renvoie a un moment vecu : ",
          "Entre nous, je repense a ce que j ai vecu : ",
          "Entre nous, oui, ca touche un souvenir vecu : "
        ] : ["Cela me rappelle ce que j ai vecu : ",
          "Ca me renvoie a un moment vecu : ",
          "Je repense a ce que j ai vecu : "]) +
          svRappel2.resume + " " + formeApprise(etat, svRappel2);
      } else {
        var calibree = calibrerEmotionAffichee(preparation.reaction.emotion, preparation.reaction.intensite, message);
        var prefsR = Object.keys(etat.apprentissage.preferences || {})
          .sort(function (a, b) { return etat.apprentissage.preferences[b] - etat.apprentissage.preferences[a]; });
        prefsR = prefsR.filter(function (x) { return ["vivre","observer","moment","repondre"].indexOf(x) < 0; });
        var cleRess = [etat.description.nom, calibree.emotion, etat.corps.lieu,
          prefsR.slice(0, 2).join("/"), Math.round(etat.temps.jour),
          concepts(message).slice(0, 3).join("/"), etat.compteurEvenements % 11,
          Math.round(calibree.intensite / 10)].join("|");
        var traitRess = ((etat.description.traits || [])[0] || "");
        var vecusRess = souvenirsVecusPourReponse(etat, interlocuteur, etatEtre,
          function (sv) { return sv.creeJour >= etat.temps.jour - 1; });
        var dernierRess = vecusRess.slice().sort(function (x, y) { return y.creeJour - x.creeJour; })[0];
        var ancreRess = dernierRess
          ? choixAppris(cleRess + "|ancre", [
              ", apres ce que j ai vecu a " + ((dernierRess.contexte && dernierRess.contexte.lieu) || etat.corps.lieu || "la maison"),
              ", ca me reste de ce que j ai vecu ici",
              ", dans la suite de mes journees ici"
            ]) : "";
        var sujetRess = sujetDemande(message);
        var memoireSujetRess = sujetRess ? souvenirsVecusPourReponse(etat, interlocuteur, etatEtre,
          function (sv) {
            return sujetRess.split(" ").some(function (m) {
              return (sv.concepts || concepts(sv.texte)).indexOf(m) >= 0; });
          }).length > 0 : false;
        reponse = choixAppris(cleRess, [
          "La, " + anglePersonnel(etat) + ", je me sens surtout " + calibree.emotion +
            " (" + calibree.intensite + " %)" +
            (prefsR.length ? ", avec " + prefsR[0] + " qui revient dans ce que je vis" : "") +
            ". Ce qui me guide en ce moment : " + preparation.objectifs.retenu.texte + ".",
          "Depuis " + (etat.corps.lieu || "la maison") + ", c est " + calibree.emotion +
            " qui domine chez moi en ce moment (" + calibree.intensite + " %)" + ancreRess + ". " +
            "Je garde en tete : " + preparation.objectifs.retenu.texte + ".",
          "Je me sens surtout " + calibree.emotion + " la, a " + calibree.intensite + " %" +
            (traitRess ? ", moi qui suis " + traitRess : "") +
            (prefsR.length ? ", et " + prefsR[0] + " colore mes journees" : "") + ancreRess + ".",
          anglePersonnel(etat) + ", ce que je ressens penche vers " + calibree.emotion +
            " (" + calibree.intensite + " %)" + ancreRess + ". Ce qui compte pour moi la : " +
            preparation.objectifs.retenu.texte + ".",
          "En ce moment, dans " + (etat.corps.lieu || "la maison") + ", je vis surtout " +
            calibree.emotion + " (" + calibree.intensite + " %)" +
            (prefsR.length > 1 ? ", entre " + prefsR[0] + " et " + prefsR[1] : "") + ancreRess + ".",
          "La, c est " + calibree.emotion + " qui passe en premier chez moi, a " +
            calibree.intensite + " %, depuis " + (etat.corps.lieu || "la maison") + ancreRess + ".",
          anglePersonnel(etat) + ", je dirais " + calibree.emotion + ", " +
            calibree.intensite + " %, sans le grossir ni le cacher" + ancreRess + ".",
          "Si je m ecoute la, " + calibree.emotion + " domine, environ " +
            calibree.intensite + " %" +
            (prefsR.length ? ", et " + prefsR[0] + " n est jamais loin" : "") + ancreRess + ".",
          "Ce que je ressens la penche vers " + calibree.emotion + " (" +
            calibree.intensite + " %), " + anglePersonnel(etat) + ancreRess + ".",
          "Je le vis comme du " + calibree.emotion + ", a peu pres " +
            calibree.intensite + " %, ici dans " + (etat.corps.lieu || "la maison") + ancreRess + ".",
          (traitRess ? traitRess.charAt(0).toUpperCase() + traitRess.slice(1) + ", " : "") +
            "je me sens surtout " + calibree.emotion + " la, " + calibree.intensite + " %" + ancreRess + "."
        ]);
        if (sujetRess) reponse += choixAppris(cleRess + "|sujet", memoireSujetRess ? [
          " Quand je pense a " + sujetRess + ", ca me renvoie a des moments reels d ici.",
          " Penser a " + sujetRess + ", ca touche quelque chose que je connais de l interieur, dans ma vie a la maison.",
          " " + sujetRess.charAt(0).toUpperCase() + sujetRess.slice(1) +
            " fait partie de mon paysage vecu, ca colore ce que je ressens la.",
          " En pensant a " + sujetRess + ", je retrouve le fil de mes journees ici.",
          " " + sujetRess.charAt(0).toUpperCase() + sujetRess.slice(1) +
            ", je le connais de ma vie ici, pas seulement de nom."
        ] : [
          " Quand je pense a " + sujetRess + ", c est un fond de ma journee vecue qui me revient, pas un episode precis a te raconter.",
          " Penser a " + sujetRess + " ne reveille pas de souvenir net a te raconter, juste cette humeur du moment.",
          " " + sujetRess.charAt(0).toUpperCase() + sujetRess.slice(1) +
            " reste un peu a distance pour moi ; ce que je sens la vient d ailleurs, de ma journee.",
          " En pensant a " + sujetRess + ", je ne trouve pas d image nette a te raconter, et je te le dis comme c est.",
          " Du cote de " + sujetRess + ", je n ai rien de precis a te raconter la ; mon ressenti vient de ce que je vis en ce moment."
        ]);
      }
    }
    reponse = nettoyerPhrase(reponse);
    if (!options._partie && !/de quoi (on|nous) a parle|depuis le debut/.test(norm))
      enregistrerFil(etat, message);
    var cycle = accomplirExperience(etat, preparation, "repondre : " + reponse, { description: "reponse envoyee et consequence conversationnelle a observer", reussite: 0.66 }, options);
    return { reponse: reponse, parties: partiesReponse, comprehensionSujet: comprehension, cycle: cycle,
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
      sommeilParallele: (function () { var sp = assurerSommeilParallele(etat); return {
        souvenirsParalleles: sp.souvenirsParalleles.length, phases: sp.phases.length,
        rappelsPartiels: sp.rappelsPartiels.length, compteurSommeils: sp.compteurSommeils,
        branchementVecuGitHub: clone(sp.branchementVecuGitHub),
        branchementVecuReel: clone(sp.branchementVecuReel || null) }; })(),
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
    avancerBattement: avancerBattement, analyserLettres: analyserLettres, communiquerParVoix: communiquerParVoix, avancerRespiration: avancerRespiration, respirer: respirer, parler: parler, percevoirBattement: percevoirBattement,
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
    decouperQuestions: decouperQuestions, voixConversationGenerale: voixConversationGenerale,
    souvenirsVecusPourReponse: souvenirsVecusPourReponse, etiquetteFil: etiquetteFil,
    assurerSommeilParallele: assurerSommeilParallele,
    deposerSouvenirParallele: deposerSouvenirParallele,
    brancherVecuParallele: brancherVecuParallele,
    phaseSommeilParallele: phaseSommeilParallele,
    rappelParalleleEveille: rappelParalleleEveille,
    ZONES_SPATIALES: ZONES_SPATIALES, zoneSpatiale: zoneSpatiale,
    assurerVisiteurSpatial: assurerVisiteurSpatial, deplacerVisiteur: deplacerVisiteur,
    distanceSpatiale: distanceSpatiale, auditionSpatiale: auditionSpatiale,
    sonnerPorte: sonnerPorte, conversationSelectionnee: conversationSelectionnee,
    decisionVenuePorte: decisionVenuePorte,
    centresInteretInitial: centresInteretInitial, assurerCentresInteret: assurerCentresInteret,
    enregistrerCentreInteret: enregistrerCentreInteret,
    nourrirCentresDepuisVecu: nourrirCentresDepuisVecu,
    avancerCentresInteret: avancerCentresInteret,
    arbitrerCentresInteret: arbitrerCentresInteret,
    bilanCentresInteret: bilanCentresInteret, bandeCentreInteret: bandeCentreInteret
  };
});
