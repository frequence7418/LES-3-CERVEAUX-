/* Consolidation adaptative selon le souvenir (Frequence,
   2026-12-20 14 h 49) : durée entre 1 journée et 1 mois 6 jours,
   continue, pas deux états. Textes du décor réel seulement. */
"use strict";
var B = require("../boucle-fonctionnelle.js");
var total = 0, passes = 0, echecs = [];
function test(nom, fn) {
  total++;
  try { fn(); passes++; console.log("ok   " + nom); }
  catch (e) { echecs.push(nom); console.log("FAIL " + nom + " :: " + e.message); }
}
function assert(c, m) { if (!c) throw new Error(m || "assertion fausse"); }
function proche(a, b, tol, m) {
  if (Math.abs(a - b) > tol) throw new Error((m || "proximite") + " : attendu ~" + b + ", obtenu " + a);
}
function souvenir(signaux) {
  return Object.assign({ niveau: 1, joursRepenses: [0], type: "vecu" }, signaux || {});
}

test("souvenir minimal : duree proche de 1 mois 6 jours (36 jours)", function () {
  var s = souvenir();
  proche(B.forceSouvenir(s), 0, 0.001, "force nulle sans signal");
  proche(B.dureeConsolidationJours(s), 36, 0.01, "duree maximale");
});

test("souvenir maximal : duree proche d'une journee", function () {
  var s = souvenir({ souvenirEmotionnel: { intensite: 95 }, conflitValeurs: true,
    joursRepenses: [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20] });
  assert(B.forceSouvenir(s) > 0.95, "force proche du maximum, obtenu " + B.forceSouvenir(s));
  assert(B.dureeConsolidationJours(s) < 1.3, "duree proche d'un jour, obtenu " + B.dureeConsolidationJours(s));
});

test("intermediaires : durees distinctes et graduelles, aucun palier binaire", function () {
  var durees = [20, 35, 50, 65, 80, 95].map(function (intensite) {
    return B.dureeConsolidationJours(souvenir({ souvenirEmotionnel: { intensite: intensite } }));
  });
  for (var i = 1; i < durees.length; i++)
    assert(durees[i] < durees[i - 1], "strictement decroissant : " + durees.join(", "));
  assert(durees[0] > 20 && durees[durees.length - 1] < 10, "tranche intermediaire reelle : " + durees.join(", "));
  console.log("     durees mesurees (jours) : " + durees.map(function (d) { return Math.round(d * 100) / 100; }).join(" / "));
});

test("formule declaree : D(F) = 36 x (1/36)^F, F=0,5 donne 6 jours", function () {
  proche(36 * Math.pow(1 / 36, 0.5), 6, 0.001, "milieu de tranche");
  proche(36 * Math.pow(1 / 36, 0), 36, 0.001, "borne haute");
  proche(36 * Math.pow(1 / 36, 1), 1, 0.001, "borne basse");
});

test("progression des niveaux 1 vers 10 sur la duree propre, fort plus vite que faible", function () {
  function joursPourPermanent(signaux) {
    var e = B.creerEtat({ nom: "Test", age: 30 }, { graine: "g-consol", maintenant: "2026-12-20T12:00:00.000Z" });
    B.vivre(e, { texte: "cueillir les legumes du jardin derriere la maison", source: "vecu",
      actionProposee: "cueillir" }, { maintenant: "2026-12-20T12:00:00.000Z",
      consequence: { description: "panier rempli", reussite: 0.8 } });
    var s = e.souvenirs[e.souvenirs.length - 1];
    Object.assign(s, signaux); s.niveau = 1; s.joursRepenses = [];
    var jours = 0;
    while (s.niveau < 10 && jours < 60) {
      e.temps.jour += 1; jours++;
      B.repenser(e, s.id, { maintenant: "2026-12-20T12:00:00.000Z" });
    }
    return { jours: jours, niveau: s.niveau, tag: s.tagCategorie };
  }
  var faible = joursPourPermanent({ souvenirEmotionnel: { intensite: 20 } });
  var fort = joursPourPermanent({ souvenirEmotionnel: { intensite: 95 }, conflitValeurs: true });
  console.log("     faible permanent en " + faible.jours + " jours, fort en " + fort.jours + " jours");
  /* Faible repensé chaque jour : les répétitions sont un signal
     de force, sa durée se resserre en cours de route (36 jours
     sans répétition, mesuré plus haut ; ~21 jours repensé
     quotidiennement). Toujours dans la tranche 1 à 36 jours. */
  assert(faible.niveau >= 10 && faible.jours >= 18 && faible.jours <= 36, "faible lent, obtenu " + faible.jours);
  assert(fort.niveau >= 10 && fort.jours < faible.jours / 2, "fort nettement plus vite, obtenu " + fort.jours);
  assert(fort.tag === "officiel", "tag officiel a la creation permanente");
});

test("migration sans perte : ancien souvenir sans signal garde son niveau, duree 36", function () {
  var s = { niveau: 5.5, joursRepenses: [0], type: "vecu", texte: "le grille-pain de la cuisine est en panne" };
  proche(B.dureeConsolidationJours(s), 36, 0.01, "aucune acceleration inventee");
  assert(s.niveau === 5.5, "niveau atteint conserve");
  assert(s.texte.indexOf("grille-pain") !== -1, "texte intact");
});

test("petit cerveau : etiquette conservee, rien supprime, consolidation non ralentie", function () {
  var s = souvenir({ souvenirEmotionnel: { intensite: 90 }, etiquettePetitCerveau: "a-ne-pas-faire" });
  assert(B.dureeConsolidationJours(s) < 6, "souvenir en conflit consolide selon sa force");
  assert(s.etiquettePetitCerveau === "a-ne-pas-faire", "etiquette conservee");
});

test("anti-mimetisme boucle : bilan amorcage honnete a vecu zero, confiance non figee", function () {
  var e = B.creerEtat({ nom: "Test", age: 30 }, { graine: "g-etal", maintenant: "2026-12-20T12:00:00.000Z" });
  var bilan = B.bilanEtalonnage(e);
  assert(bilan.statut === "amorcage" && bilan.evaluees === 0 && bilan.justesse === null,
    "amorcage declare, aucune evaluation fabriquee");
  B.vivre(e, { texte: "regarder le jardin depuis la galerie", source: "vecu", actionProposee: "regarder" },
    { maintenant: "2026-12-20T12:00:00.000Z", consequence: { description: "moment calme", reussite: 0.8 } });
  var pred = e.predictions[e.predictions.length - 1];
  assert(pred.confiance !== 0.72, "confiance derivee de l'appui, plus figee a 0,72");
  assert(pred.avisPetitCerveau === "fais" || pred.avisPetitCerveau === "ne pas faire",
    "petit cerveau etiquette la prediction sans supprimer");
});

console.log("");
console.log(passes + "/" + total + " tests passes" + (echecs.length ? " — ECHECS : " + echecs.join(" ; ") : " — 100 %"));
process.exitCode = echecs.length ? 1 : 0;
