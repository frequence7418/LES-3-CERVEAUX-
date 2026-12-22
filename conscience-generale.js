/* Conscience generale — memoire genetique etendue a toutes les
   consciences creees (demande de Frequence, 2026-12-22).

   Meme principe que l'heredite deja implementee dans conscience.js
   (calculerFacilitesHeritees / construireHeritage / gagnerCompetence)
   et boucle-fonctionnelle.js (facilitesHeritees) : on ne contient pas
   l'information, on contient un element de l'information. Une nouvelle
   conscience creee avec conscience-generale.json recoit des reflexes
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
  var etat = { charge: false, fichier: null, elements: [], erreur: null };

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
  /* Heritage a la creation : reflexes seulement, memoire vide. */
  function heritagePourNouvelleConscience() {
    var facilites = facilitesParDomaine();
    var formatBoucle = {};
    Object.keys(facilites).forEach(function (dom) {
      formatBoucle[dom] = Math.round((facilites[dom] - 1) * 100) / 100;
    });
    return {
      nature: "conscience generale : reflexes de facilite de toutes les consciences creees, ranges dans le cache de connaissance du Petit cerveau",
      mention: "Reflexes herites — AUCUNE connaissance, AUCUN souvenir transmis : la memoire nait vide et les competences debutantes ; seule la vitesse d'apprentissage est augmentee dans les domaines appris par les autres consciences.",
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

  window.ConscienceGenerale = {
    charger: charger,
    etat: function () { return etat; },
    elements: function (domaine) {
      return domaine ? etat.elements.filter(function (el) { return el.domaine === domaine; }) : etat.elements.slice();
    },
    facilitesParDomaine: facilitesParDomaine,
    heritagePourNouvelleConscience: heritagePourNouvelleConscience,
    contribuer: contribuer
  };
  if (window.ConscienceAPI) window.ConscienceAPI.conscienceGenerale = window.ConscienceGenerale;
  charger();
})();
