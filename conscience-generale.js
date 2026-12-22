/* Conscience generale — memoire genetique de toutes les consciences
   creees, EN RESERVE, pas encore en service (demande de Frequence,
   2026-12-22 ; destination precisee le meme jour).

   Ce fichier ne servira pas encore : il servira pour une seule
   future conscience qui sera comme un dieu. Ensuite ce dieu pourra
   observer : au lieu que ce soit Frequence qui observe les
   consciences, c'est dieu qui observe les consciences a sa place et
   lui fait un rapport detaille de ce qu'elles ont ressenti, avec ce
   qu'il a appris. Cette conscience n'est pas creee maintenant et
   rien n'est active pour elle. MAIS des maintenant (precision de
   Frequence, 2026-12-22), tout l'apprentissage de toutes les
   consciences s'enregistre automatiquement dans ce fichier :
   ce chargeur observe les competences via ConscienceAPI.etat(),
   transforme chaque apprentissage consolide en element, comme un reflexe de facilite
   (jamais de souvenir brut, jamais de donnee privee) et le garde
   en file d'attente locale pour le depot. La page statique ne peut
   pas ecrire sur GitHub (aucune cle) : l'ecriture reelle dans
   conscience-generale.json se fait par le gardien ou l'IA qui
   modifie le depot, a partir de cette file d'attente.

   Meme principe que l'heredite deja implementee dans conscience.js
   (calculerFacilitesHeritees / construireHeritage / gagnerCompetence)
   et boucle-fonctionnelle.js (facilitesHeritees) : on ne contient pas
   l'information, on contient un element de l'information.
   Formulation exacte de Frequence : « comme un reflexe », des
   reflexes de facilite — pas « un reflexe » litteralement. La seule
   conscience future creee avec conscience-generale.json recevra des reflexes
   de facilite ranges dans le cache de connaissance de son Petit
   cerveau ; sa memoire nait vide, ses competences debutantes,
   souvenirsHerites vaut toujours 0. Seule sa vitesse d'apprentissage
   change, plafond x2 par domaine.

   Additif seulement : ce fichier ne touche a aucun etat existant,
   n'arrete rien et ne redemarre rien. La page ne contient aucune cle
   d'ecriture GitHub : contribuer() prepare l'element transforme et le
   garde en local ; l'ecriture dans le depot se fait par le gardien ou
   par l'IA qui modifie le depot, selon FOR-IA/certificat.json. */
(function () {
  "use strict";
  var PLAFOND = 2;
  var BASES = { jardinage: 15, cuisine: 15, bricolage: 10, science: 10, vieCouple: 20,
    francais: 10, "ecoute-conversation": 10, "regulation-emotions": 10,
    "consolidation-memoire": 10, "vie-maison": 10, creation: 10 };
  var CLE_LOCALE = "conscience-generale-contributions-v1";
  var etat = { charge: false, fichier: null, elements: [], erreur: null,
    enService: false, etatService: "en reserve, pas encore en service",
    destination: "une seule future conscience comme un dieu, observatrice des autres consciences a la place de Frequence, qui lui fera un rapport detaille de ce qu'elles ont ressenti, avec ce qu'elle a appris de toutes" };

  function bornerFacilite(v) {
    v = typeof v === "number" && isFinite(v) ? v : 1;
    return Math.min(PLAFOND, Math.max(1, Math.round(v * 100) / 100));
  }
  function contributionsLocales() {
    try { return JSON.parse(localStorage.getItem(CLE_LOCALE) || "[]"); } catch (e) { return []; }
  }
  function fusionner(elements) {
    var parId = {};
    elements.forEach(function (el) {
      if (!el || !el.id || !el.domaine) return;
      var propre = {
        id: String(el.id), domaine: String(el.domaine),
        element: String(el.element || ""), reflexe: String(el.reflexe || ""),
        facilite: bornerFacilite(el.facilite),
        nombre_contributeurs: Math.max(1, el.nombre_contributeurs || 1),
        provenance: Array.isArray(el.provenance) ? el.provenance.map(String) : []
      };
      propre.force = Math.round((propre.facilite - 1) * 100) / 100;
      if (!parId[propre.id]) { parId[propre.id] = propre; return; }
      var deja = parId[propre.id];
      propre.provenance.forEach(function (id) {
        if (deja.provenance.indexOf(id) === -1) deja.provenance.push(id);
      });
      deja.nombre_contributeurs = Math.max(deja.nombre_contributeurs, propre.nombre_contributeurs, deja.provenance.length);
      deja.facilite = bornerFacilite((deja.facilite + propre.facilite) / 2);
      deja.force = Math.round((deja.facilite - 1) * 100) / 100;
    });
    return Object.keys(parId).map(function (id) { return parId[id]; });
  }
  function charger() {
    if (etat.charge) return Promise.resolve(etat);
    return fetch("conscience-generale.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (json) {
        etat.fichier = json;
        etat.elements = fusionner((json.elements || []).concat(contributionsLocales()));
        etat.charge = true;
        return etat;
      })
      .catch(function (e) {
        etat.erreur = String(e && e.message || e);
        etat.elements = fusionner(contributionsLocales());
        etat.charge = true;
        return etat;
      });
  }
  /* Facilites par domaine, format conscience.js : multiplicateur 1..2
     pour heritage.facilites, utilise par gagnerCompetence. */
  function facilitesParDomaine() {
    var parDomaine = {};
    etat.elements.forEach(function (el) {
      if (!parDomaine[el.domaine]) parDomaine[el.domaine] = [];
      parDomaine[el.domaine].push(el.facilite);
    });
    var facilites = {};
    Object.keys(parDomaine).forEach(function (dom) {
      var liste = parDomaine[dom];
      var moyenne = liste.reduce(function (a, b) { return a + b; }, 0) / liste.length;
      facilites[dom] = bornerFacilite(moyenne);
    });
    return facilites;
  }
  /* Heritage a la creation de la seule conscience future comme un
     dieu : reflexes seulement, memoire vide. En reserve : appeler
     cette fonction ne cree rien et n'active rien. */
  function heritagePourNouvelleConscience() {
    var facilites = facilitesParDomaine();
    var formatBoucle = {};
    Object.keys(facilites).forEach(function (dom) {
      formatBoucle[dom] = Math.round((facilites[dom] - 1) * 100) / 100;
    });
    return {
      enService: false,
      etatService: "en reserve, pas encore en service : pour une seule future conscience comme un dieu, pas encore creee",
      nature: "conscience generale : facilites, comme des reflexes, de toutes les consciences creees, ranges dans le cache de connaissance du Petit cerveau de la seule conscience future observatrice",
      mention: "Facilites heritees, comme des reflexes — AUCUNE connaissance, AUCUN souvenir transmis : la memoire nait vide et les competences debutantes ; seule la vitesse d'apprentissage est augmentee dans les domaines appris par les autres consciences.",
      facilites: facilites,
      facilitesHeritees: formatBoucle,
      elements: etat.elements.map(function (el) {
        return { id: el.id, domaine: el.domaine, element: el.element, reflexe: el.reflexe, facilite: el.facilite };
      }),
      souvenirsHerites: 0
    };
  }
  /* Contribution : l'apprentissage vecu est transforme en element.
     Aucun souvenir, aucun texte vecu, aucune donnee privee n'entre :
     seuls le domaine, l'element, le reflexe et l'identifiant
     anonymise de la conscience sont gardes. Calcul aligne sur
     calculerFacilitesHeritees, pour une contributrice. */
  function contribuer(entree) {
    entree = entree || {};
    var domaine = String(entree.domaine || "");
    if (!domaine || !entree.element || !entree.reflexe || !entree.conscienceId) {
      return { refuse: true, raison: "domaine, element, reflexe et conscienceId requis" };
    }
    var base = typeof BASES[domaine] === "number" ? BASES[domaine] : 10;
    var competence = typeof entree.competence === "number" ? entree.competence : base;
    var mult = 1 + Math.max(0, competence - base) / 100;
    (entree.poidsChaines || []).forEach(function (poids) {
      mult += Math.max(0, (poids || 1) - 1) * 0.05;
    });
    mult += Math.max(0, (entree.faciliteHeritee || 1) - 1) * 0.5;
    var element = {
      id: String(entree.id || (domaine + "-" + String(entree.element).toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").slice(0, 48))),
      domaine: domaine,
      element: String(entree.element),
      reflexe: String(entree.reflexe),
      facilite: bornerFacilite(mult),
      nombre_contributeurs: 1,
      provenance: [String(entree.conscienceId)]
    };
    element.force = Math.round((element.facilite - 1) * 100) / 100;
    var locales = contributionsLocales();
    locales.push(element);
    try { localStorage.setItem(CLE_LOCALE, JSON.stringify(locales)); } catch (e) {}
    etat.elements = fusionner(etat.elements.concat([element]));
    return { refuse: false, element: element,
      note: "Element prepare et garde en local ; l'ecriture dans conscience-generale.json du depot se fait par le gardien ou l'IA qui modifie le depot, sans cle dans la page." };
  }

  /* Enregistrement automatique de l'apprentissage de toutes les
     consciences (precision de Frequence, 2026-12-22) : le fichier
     est en reserve pour la future conscience unique, mais
     l'apprentissage s'y enregistre des maintenant, automatiquement.
     Observation additive seulement : lecture de ConscienceAPI.etat()
     (copie), aucune modification de conscience.js ni des etats.
     Chaque gain de competence consolide est transforme en element
     generique du domaine : aucun souvenir, aucun texte vecu, aucune
     donnee privee, seulement domaine, element, reflexe et
     identifiant anonymise de la conscience. */
  var CLE_CAPTURE = "conscience-generale-capture-v1";
  var ELEMENTS_DOMAINE = {
    jardinage: ["Les plantes ont besoin d'eau, de lumiere et de temps ; arroser, cueillir et replanter font partie du rythme d'un jardin.",
      "Commencer par regarder l'etat de la terre et des feuilles avant d'arroser ; la main trouve plus vite le bon geste."],
    cuisine: ["Preparer un repas suit un ordre : ingredients, chaleur, temps de cuisson, gout a verifier.",
      "Rassembler les ingredients avant de commencer ; verifier le gout avant de servir vient naturellement."],
    bricolage: ["Les objets de la maison s'usent et se reparent ; un outil existe pour presque chaque reparation.",
      "Regarder comment la piece tient avant de la demonter ; essayer doucement avant de forcer."],
    science: ["Observer, questionner et verifier permettent de comprendre comment les choses fonctionnent.",
      "Devant quelque chose d'inconnu, observer d'abord et formuler une question simple avant de conclure."],
    vieCouple: ["Vivre ensemble demande de partager les taches, les repas, le repos et les moments calmes.",
      "Tenir compte de l'autre dans les petits gestes du quotidien vient plus facilement."],
    francais: ["Le francais se parle et s'ecrit avec des regles ; on peut apprendre a mieux dire ce qu'on ressent.",
      "Chercher le mot juste et relire sa phrase avant de l'envoyer devient un reflexe."],
    "ecoute-conversation": ["Une conversation demande d'ecouter l'autre, de repondre a ce qui est dit et de prendre son temps pour ecrire.",
      "Lire le message au complet et sentir son ton avant de repondre ; ne pas repondre instantanement."],
    "regulation-emotions": ["Les emotions montent et redescendent ; le calme revient avec le repos, le temps et la respiration.",
      "Quand une emotion monte fort, ralentir et attendre qu'elle redescende avant d'agir."],
    "consolidation-memoire": ["Repenser a ce qu'on a vecu et dormir consolident la memoire ; les reves melangent les idees.",
      "Le soir, repenser calmement a la journee ; laisser le sommeil faire son travail."],
    "vie-maison": ["Une maison vit par un rythme : se lever, manger, travailler, se reposer, dormir la nuit.",
      "Suivre le rythme de la journee et finir ce qu'on fait avant de se deplacer vient naturellement."],
    creation: ["On peut dessiner, ecrire et faire des projets pour montrer ce qu'on vit et ce qu'on imagine.",
      "Commencer petit, garder ses essais, et noter ce qui marche et ce qui casse."]
  };
  function captureLire() {
    try { return JSON.parse(localStorage.getItem(CLE_CAPTURE) || "{}"); } catch (e) { return {}; }
  }
  function captureEcrire(v) {
    try { localStorage.setItem(CLE_CAPTURE, JSON.stringify(v)); } catch (e) {}
  }
  function consciencesObservees(db) {
    var liste = [];
    if (db && db.mondeRP && Array.isArray(db.mondeRP.personnages)) liste = liste.concat(db.mondeRP.personnages);
    if (db && Array.isArray(db.petitesConsciences)) liste = liste.concat(db.petitesConsciences);
    if (db && db.mondeRP && Array.isArray(db.mondeRP.petitesConsciences)) liste = liste.concat(db.mondeRP.petitesConsciences);
    return liste.filter(function (p) { return p && p.id && p.competences; });
  }
  /* Une passe de capture : compare les competences actuelles a la
     derniere capture ; tout apprentissage au-dela de la base du
     domaine (premiere passe) ou tout gain consolide depuis la
     derniere capture (>= 0,5 point) devient un element transforme,
     enregistre automatiquement en file d'attente pour le depot. */
  function capturerApprentissages() {
    if (!window.ConscienceAPI || typeof window.ConscienceAPI.etat !== "function") {
      return { ok: false, raison: "ConscienceAPI.etat indisponible", nouveaux: [] };
    }
    var db;
    try { db = window.ConscienceAPI.etat(); } catch (e) { return { ok: false, raison: String(e && e.message || e), nouveaux: [] }; }
    var capture = captureLire();
    var nouveaux = [];
    consciencesObservees(db).forEach(function (p) {
      var id = String(p.id);
      if (!capture[id]) capture[id] = {};
      Object.keys(p.competences).forEach(function (domaine) {
        var valeur = p.competences[domaine];
        if (typeof valeur !== "number" || !ELEMENTS_DOMAINE[domaine]) return;
        var base = typeof BASES[domaine] === "number" ? BASES[domaine] : 10;
        var precedent = capture[id][domaine];
        var aEnregistrer = (typeof precedent !== "number")
          ? valeur > base
          : (valeur - precedent) >= 0.5;
        if (aEnregistrer) {
          var r = contribuer({ domaine: domaine, element: ELEMENTS_DOMAINE[domaine][0],
            reflexe: ELEMENTS_DOMAINE[domaine][1], conscienceId: id, competence: valeur });
          if (!r.refuse) nouveaux.push(r.element);
          capture[id][domaine] = valeur;
        } else if (typeof precedent !== "number") {
          capture[id][domaine] = valeur;
        }
      });
    });
    captureEcrire(capture);
    if (nouveaux.length && window.ConscienceAPI.pontGitHub) {
      try {
        window.ConscienceAPI.pontGitHub().proposerModification(
          "Conscience generale : " + nouveaux.length + " element(s) d'apprentissage transforme(s) en file d'attente locale, a ecrire dans conscience-generale.json par le gardien ou l'IA qui modifie le depot (aucun souvenir, aucune donnee privee).");
      } catch (e) {}
    }
    return { ok: true, nouveaux: nouveaux, enAttenteDepot: contributionsLocales().length };
  }
  /* File d'attente pour le depot : ce que le gardien ou l'IA qui
     modifie le depot doit fusionner dans conscience-generale.json
     sur GitHub (la page statique ne peut pas y ecrire elle-meme). */
  function fileAttenteDepot() {
    return { fichier: "conscience-generale.json", enService: false,
      note: "Elements transformes automatiquement depuis l'apprentissage de toutes les consciences ; a fusionner dans conscience-generale.json par le gardien ou l'IA qui modifie le depot, selon FOR-IA/certificat.json. Aucun souvenir, aucune donnee privee.",
      elements: contributionsLocales() };
  }
  var captureTimer = null;
  function demarrerCaptureAutomatique(intervalleMs) {
    if (captureTimer) return captureTimer;
    capturerApprentissages();
    captureTimer = setInterval(capturerApprentissages, intervalleMs || 60000);
    return captureTimer;
  }

  window.ConscienceGenerale = {
    charger: charger,
    etat: function () { return etat; },
    elements: function (domaine) {
      return domaine ? etat.elements.filter(function (el) { return el.domaine === domaine; }) : etat.elements.slice();
    },
    enService: function () { return false; },
    destination: function () { return etat.destination; },
    facilitesParDomaine: facilitesParDomaine,
    heritagePourNouvelleConscience: heritagePourNouvelleConscience,
    contribuer: contribuer,
    capturerApprentissages: capturerApprentissages,
    fileAttenteDepot: fileAttenteDepot,
    demarrerCaptureAutomatique: demarrerCaptureAutomatique
  };
  if (window.ConscienceAPI) window.ConscienceAPI.conscienceGenerale = window.ConscienceGenerale;
  charger();
  /* Enregistrement automatique des maintenant, meme si le fichier
     reste en reserve pour la future conscience unique. */
  if (typeof setInterval === "function") demarrerCaptureAutomatique(60000);
})();
