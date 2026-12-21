"use strict";
/* Reponse en deux parties (Frequence, 2026-12-21) : /me, /moi,
   /action, parentheses -> reaction au-dessus, parole en dessous.
   /me dit : texte -> le personnage prononce le texte par la parole. */
const B = require("../boucle-fonctionnelle.js");
let ok = 0, total = 0;
function t(nom, cond) { total++; if (cond) ok++; else console.log("ECHEC:", nom); }
function etat() {
  const e = B.creerEtat({ nom: "Jullia", age: 27, entourage: ["Jean-François", "Albert"],
    traits: ["attentive au lien et au jardin"] },
    { graine: "deux-parties", maintenant: "2026-12-21T19:00:00.000Z" });
  e.corps.lieu = "salon"; return e;
}
const e = etat();
for (const m of ["/me entre dans le salon et salue Jullia", "/moi tiens la lampe",
                 "/action la cheminee en pierre crepite", "(la neige tombe dehors)"]) {
  const r = B.repondre(e, m, { interlocuteur: "Albert", maintenant: "2026-12-21T19:00:00.000Z" });
  t(m + " : deux parties", !!r.parties && !!r.parties.reaction && !!r.parties.parole);
  t(m + " : reaction au-dessus, parole en dessous",
    r.reponse === r.parties.reaction + "\n" + r.parties.parole);
}
const rAction = B.repondre(e, "/action la cheminee crepite", { interlocuteur: "Albert" });
t("/action : reaction du monde", /Reaction du monde/.test(rAction.parties.reaction));
const rDit = B.repondre(e, "/me dit : bonsoir Jullia, je suis content de te voir",
  { interlocuteur: "Albert", maintenant: "2026-12-21T19:00:00.000Z" });
t("/me dit : texte dit en dessous, exact",
  rDit.parties.parole === "bonsoir Jullia, je suis content de te voir");
t("/me dit : reaction en haut", /Reaction de Jullia/.test(rDit.parties.reaction));
t("/me dit : souffle mesure", rDit.parties.dit.groupesSouffle.length >= 1 &&
  rDit.parties.dit.airRestantLitres > 0 && rDit.parties.dit.intensiteDb > 0 &&
  rDit.parties.dit.hauteurHz > 0 && rDit.parties.dit.lettres > 0);
const long = "/me dit : " + Array(60).fill("je parle avec mon souffle et mes cordes vocales").join(" ");
const rLong = B.repondre(e, long, { interlocuteur: "Albert" });
t("/me dit long : respirations selon la longueur",
  rLong.parties.dit.respirations.length >= 5 && rLong.parties.dit.groupesSouffle.length >= 6);
const rMoi = B.repondre(e, "/moi dit : merci pour le cafe", { interlocuteur: "Albert" });
t("/moi dit : texte exact", rMoi.parties.parole === "merci pour le cafe");
const rNormal = B.repondre(e, "Qui es-tu ?", { interlocuteur: "Albert" });
t("question normale : pas de parties forcees", rNormal.parties === null);
console.log("reponse-deux-parties : " + ok + "/" + total + " OK");
if (ok !== total) process.exit(1);
