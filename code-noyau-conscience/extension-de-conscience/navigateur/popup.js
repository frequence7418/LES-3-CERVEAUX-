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

// SPECIFICATION PAROLE ET RESPIRATION (texte seulement, aucun jeu reel teste) :
// poumons contenant un volume d'air propre a chacun, tube respiratoire,
// diffusion de l'air par la bouche et par le nez, respiration au repos,
// effort, sommeil et stress couplee au battement cardiaque et aux emotions.
// Le souffle monte par le tube, les cordes vocales vibrent et donnent
// l'intensite et la prononciation, bouche/levres/langue creent les lettres
// et leurs differences verbales, voyelles et consonnes voisees/non voisees
// du francais du Quebec. Parler consomme l'air des poumons ; sans air la
// parole s'arrete ou s'affaiblit ; respiration volontaire petite ou grande
// a tout moment, jamais obligee d'attendre le vide, impossible de continuer
// sans air ; parole rapide possible avec respirations courtes entre groupes
// de mots, debit en mots par respiration. Voix propre a chacun, fatigue
// vocale, chuchoter, parler fort, essoufflement. Communication par la voix
// selon piece et distance, vies privee/familiale/publique sans fuite.
// Implementation de reference : boucle-fonctionnelle.js (parler, respirer,
// avancerRespiration, communiquerParVoix, analyserLettres).
// SPECIFICATION SOUVENIRS PARALLELES DE SOMMEIL (texte seulement, aucun jeu reel teste) : source separee etiquetee parallele, emergente seulement pendant le sommeil, de temps en temps, phases qui assemblent une histoire de reve avec images et vecu parallele, rappel partiel au reveil, provenance exacte souvenir parallele de sommeil, aucune fuite eveillee ni en vie privee/familiale/publique ; branchement du vecu GitHub prepare mais NON branche, decision de Frequence requise avant tout alignement ou remplacement de vecu. Fonctions du monde : /me et /moi personnage controle par texte, /action evenement environnement, parentheses action animee.

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
