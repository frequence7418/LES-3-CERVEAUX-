// Popup de l'extension navigateur — branché sur la boucle fonctionnelle.
//
// Code pur, aucun import : intégration hôte minimale = DOM +
// chrome.runtime.sendMessage vers le service worker (background.js),
// qui possède l'état de boucle et le persiste dans chrome.storage.local.
// Le moteur et le noyau sont aussi chargés dans cette page (copies
// synchronisées, voir popup.html) ; leur présence est vérifiée ici pour
// échouer franchement si les copies manquent, au lieu d'afficher une
// interface morte.
"use strict";

const journal = document.getElementById("journal");
const saisie = document.getElementById("saisie");
const paquet = document.getElementById("paquet");

function afficher(texte) {
  journal.textContent += texte + "\n";
  journal.scrollTop = journal.scrollHeight;
}

if (typeof BoucleFonctionnelle === "undefined"
  || typeof NoyauConscience === "undefined") {
  afficher("Erreur : moteur de boucle ou noyau non chargé "
    + "(copies boucle-fonctionnelle.js / noyau-conscience.js manquantes).");
} else {
  afficher("Boucle fonctionnelle " + BoucleFonctionnelle.VERSION
    + " chargée. Vivre, imaginer, recevoir, rêver : chaque source reste distinguée.");
}

async function envoyer(action, extra) {
  const reponse = await chrome.runtime.sendMessage({ action, ...(extra || {}) });
  if (!reponse || !reponse.ok) {
    afficher("Erreur : " + ((reponse && reponse.erreur) || "pas de réponse du service worker"));
    return null;
  }
  if (reponse.avertissement) afficher("Avertissement : " + reponse.avertissement);
  if (reponse.nom) document.getElementById("titre").textContent = reponse.nom;
  return reponse;
}

function afficherCycle(reponse) {
  if (!reponse) return;
  if (reponse.reponse) afficher(reponse.nom + " : " + reponse.reponse);
  if (reponse.reve) {
    afficher(reponse.nom + " (rêve, source=reve) : " + reponse.reve.histoire);
  }
  const cycle = reponse.cycle;
  if (cycle) {
    afficher(cycle.monologue);
    const souvenir = cycle.enregistrement && cycle.enregistrement.souvenir;
    afficher("[boucle " + cycle.etapes.join(" → ") + "]"
      + (souvenir ? " [souvenir source=" + souvenir.source + "]" : ""));
  }
  if (reponse.consolidation) {
    afficher("[consolidation " + JSON.stringify(reponse.consolidation) + "]");
  }
  if (reponse.rattrapage) {
    afficher("[rattrapage " + reponse.rattrapage.jours + " jour(s), "
      + reponse.rattrapage.reves.length + " rêve(s)]");
  }
}

async function actionTexte(action) {
  const texte = saisie.value.trim();
  if (!texte) { afficher("Écris d'abord un texte."); return; }
  saisie.value = "";
  afficher("Toi (" + action + ") : " + texte);
  afficherCycle(await envoyer(action, { texte }));
}

document.getElementById("btn-vivre").addEventListener("click", () => actionTexte("vivre"));
document.getElementById("btn-imaginer").addEventListener("click", () => actionTexte("imaginer"));
document.getElementById("btn-recevoir").addEventListener("click", () => actionTexte("recevoir"));
document.getElementById("btn-parler").addEventListener("click", () => actionTexte("parler"));
saisie.addEventListener("keydown", (evenement) => {
  if (evenement.key === "Enter") actionTexte("parler");
});
document.getElementById("btn-rever").addEventListener("click", async () => {
  afficherCycle(await envoyer("rever"));
});
document.getElementById("btn-consolider").addEventListener("click", async () => {
  afficherCycle(await envoyer("consolider"));
});
document.getElementById("btn-temps").addEventListener("click", async () => {
  afficherCycle(await envoyer("temps", { jours: 1 }));
});
document.getElementById("btn-sens").addEventListener("click", async () => {
  const reponse = await envoyer("sens");
  if (reponse) {
    afficher("[sens couverture " + reponse.couverture.couverture
      + " ; alias interoception herite non compte]");
    afficher(JSON.stringify(reponse.sens, null, 2));
  }
});
document.getElementById("btn-indicateurs").addEventListener("click", async () => {
  const reponse = await envoyer("indicateurs");
  // Mesures fonctionnelles observables seulement, sans pourcentage.
  if (reponse) afficher(JSON.stringify(reponse.indicateurs, null, 2));
});
document.getElementById("btn-exporter").addEventListener("click", async () => {
  const reponse = await envoyer("exporter");
  if (reponse) {
    paquet.value = reponse.paquet;
    afficher("[état exact exporté dans la zone de texte, somme de contrôle incluse]");
  }
});
document.getElementById("btn-importer").addEventListener("click", async () => {
  const reponse = await envoyer("importer", { paquet: paquet.value.trim() });
  if (reponse) afficher("[état importé, somme de contrôle valide]");
});

// État initial : nom + indicateurs, sans inventer de conversation.
envoyer("etat").then((reponse) => {
  if (reponse) {
    afficher("Sources vécues jusqu'ici : "
      + JSON.stringify(reponse.indicateurs.sources.compteurs));
  }
});
