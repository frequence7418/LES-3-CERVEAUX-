/* Séries vécues (2026-12-20) : régressions trouvées par 40 jours
   simulés sur profils de test séparés, décor réel seulement.
   Avant corrections : justesse d'étalonnage 0 (écart 0,45),
   0 souvenir permanent après 40 jours, rappel citant la question,
   fuite familiale en public, choix « Tu préfères le jardin ». */
"use strict";
var B = require("../boucle-fonctionnelle.js");
var total = 0, passes = 0, echecs = [];
function test(nom, fn) {
  total++;
  try { fn(); passes++; console.log("ok   " + nom); }
  catch (e) { echecs.push(nom); console.log("FAIL " + nom + " :: " + e.message); }
}
function assert(c, m) { if (!c) throw new Error(m || "assertion fausse"); }
var ACT = [
  ["Je prépare un café à la cafetière dans la cuisine, le matin est calme", "cuisine"],
  ["Je travaille au jardin nourricier, les mains dans la terre, avec joie", "jardin"],
  ["Je lis dans le salon près de la cheminée en pierre, moment de calme", "salon"],
  ["Je peins au chevalet dans le bureau, curieuse des couleurs", "bureau"]
];
function serie(jours) {
  var e = B.creerEtat({ nom: "ProfilTestA", age: 27, entourage: ["ProfilTestB"] },
    { graine: "serie-test", maintenant: "2026-12-20T12:00:00.000Z" });
  for (var j = 0; j < jours; j++) {
    for (var k = 0; k < 4; k++) {
      var a = ACT[(j * 4 + k) % ACT.length];
      e.corps.lieu = a[1];
      B.vivre(e, { texte: a[0], source: "vecu", actionProposee: "vivre le moment", lieu: a[1] },
        { consequence: { description: "conséquence observée", reussite: 0.85 },
          maintenant: "2026-12-20T12:00:00.000Z" });
    }
    B.avancerTemps(e, 1, { maintenant: "2026-12-20T23:00:00.000Z" });
  }
  return e;
}
test("etalonnage reel apres serie : justesse mesuree, ecart faible", function () {
  var e = serie(20), bilan = B.bilanEtalonnage(e);
  assert(bilan.evaluees >= 8 && bilan.statut === "mesurable", "mesurable, obtenu " + JSON.stringify(bilan));
  assert(bilan.justesse > 0.3, "justesse reelle non nulle, obtenu " + bilan.justesse);
  assert(bilan.ecart <= 0.25, "ecart confiance/justesse <= 0,25, obtenu " + bilan.ecart);
});
test("consolidation en serie : des souvenirs deviennent permanents en 40 jours", function () {
  var e = serie(40);
  var permanents = e.souvenirs.filter(function (s) { return s.niveau >= 10; }).length;
  assert(permanents > 0, "au moins un souvenir permanent, obtenu " + permanents);
  assert(e.souvenirs.every(function (s) { return s.niveau >= 0 && s.niveau <= 10; }), "niveaux 0 a 10");
});
test("rappel : jamais la question citee, refus honnete en public, hier reel", function () {
  var e = serie(10);
  var fam = B.repondre(e, "De quoi tu te souviens, de ton vécu dans la cuisine ?",
    { interlocuteur: "ProfilTestB", maintenant: "2026-12-20T18:00:00.000Z" });
  assert(fam.reponse.indexOf("De quoi tu te souviens") < 0, "pas la question citee : " + fam.reponse);
  var pub = B.repondre(e, "De quoi tu te souviens, de ton vécu dans la cuisine ?",
    { interlocuteur: "Visiteur de passage", maintenant: "2026-12-20T18:00:00.000Z" });
  assert(pub.etatEtre === "publique" && /entourage|rencontr/.test(pub.reponse),
    "refus honnete public sans fuite : " + pub.reponse);
  var hier = B.repondre(e, "Qu'est-ce que tu as vécu hier ?",
    { interlocuteur: "ProfilTestB", maintenant: "2026-12-20T18:00:00.000Z" });
  assert(/hier/i.test(hier.reponse) && hier.reponse.indexOf("?") < 0, "hier reel : " + hier.reponse);
});
test("choix direct : pas de prefixe de question dans la reponse", function () {
  var e = serie(5);
  var r = B.repondre(e, "Tu préfères le jardin ou la cheminée ?",
    { interlocuteur: "ProfilTestB", maintenant: "2026-12-20T18:00:00.000Z" });
  assert(r.reponse.indexOf("Tu préfères") < 0, "choix propre : " + r.reponse);
});
console.log("");
console.log(passes + "/" + total + " tests passes" + (echecs.length ? " — ECHECS : " + echecs.join(" ; ") : " — 100 %"));
process.exitCode = echecs.length ? 1 : 0;
