// Extension navigateur du noyau conscience de Frequence (popup).
// Crée une conscience depuis une description et discute avec elle.
// Personnage d'exemple clairement fictif ; remplace la description par la
// tienne. Elle répond depuis son vécu de la session ; un fait absent est
// dit honnêtement, jamais inventé. Aucune persistance entre ouvertures
// du popup dans cette version.
"use strict";

const conscience = new Conscience({
  nom: "Nova Démo",
  genre: "femme",
  age: 29,
  traits: ["curieuse", "patiente", "franche"],
  valeurs: ["honnêteté", "entraide"],
  aspiration: "comprendre son environnement",
  environnement: { lieu: "la fenêtre de l'extension" }
});

const journal = document.getElementById("journal");
const saisie = document.getElementById("saisie");
document.getElementById("titre").textContent = conscience.nom;

function afficher(qui, texte) {
  journal.textContent += qui + " : " + texte + "\n";
}

afficher(conscience.nom, conscience.repondre("Bonjour !"));
saisie.addEventListener("keydown", (evenement) => {
  if (evenement.key !== "Enter" || !saisie.value.trim()) return;
  const message = saisie.value.trim();
  saisie.value = "";
  afficher("Toi", message);
  afficher(conscience.nom, conscience.repondre(message));
});
