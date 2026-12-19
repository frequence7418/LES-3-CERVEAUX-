// Service worker de l'extension navigateur — branché sur la boucle.
//
// Code pur, aucun import : les copies synchronisées du moteur et du
// noyau (voir README.md : copies octet pour octet de
// ../../../boucle-fonctionnelle.js et ../../noyau-conscience.js) sont
// chargées par importScripts, primitive d'intégration hôte du service
// worker. Le moteur pose le global BoucleFonctionnelle.
//
// Le service worker est éphémère : l'état de boucle est relu depuis
// chrome.storage.local avant chaque message et réécrit après, sous
// forme de paquet exact {format, version, sommeControle, etat}.
// Permission unique : "storage". Aucune donnée ne sort du navigateur.
"use strict";

importScripts("boucle-fonctionnelle.js", "noyau-conscience.js");

const DESCRIPTION = {
  nom: "Nova Démo",
  genre: "femme",
  age: 29,
  traits: ["curieuse", "patiente", "franche"],
  valeurs: ["honnêteté", "entraide"],
  aspiration: "comprendre son environnement",
  environnement: "la fenêtre de l'extension"
};
const CLE_STOCKAGE = "paquetEtatBoucle";

async function chargerEtat() {
  const stocke = await chrome.storage.local.get(CLE_STOCKAGE);
  if (stocke[CLE_STOCKAGE]) {
    try {
      return BoucleFonctionnelle.importerEtat(stocke[CLE_STOCKAGE]);
    } catch (e) {
      // Paquet altéré : on repart d'un état neuf plutôt que de réparer
      // en silence, et on le dit dans la réponse.
      const etat = BoucleFonctionnelle.creerEtat(DESCRIPTION);
      etat.__avertissement = "état stocké illisible (" + e.message + "), reparti à neuf";
      return etat;
    }
  }
  return BoucleFonctionnelle.creerEtat(DESCRIPTION);
}

async function sauvegarderEtat(etat) {
  const avertissement = etat.__avertissement;
  delete etat.__avertissement;
  await chrome.storage.local.set({
    [CLE_STOCKAGE]: BoucleFonctionnelle.exporterEtat(etat)
  });
  return avertissement || null;
}

// Chaque action ferme la boucle complète ; la source du souvenir est
// toujours distinguée (vecu / imagine / reve / information-recue).
async function traiter(message) {
  const etat = await chargerEtat();
  let resultat;
  switch (message.action) {
    case "vivre":
      resultat = { cycle: BoucleFonctionnelle.vivre(etat, {
        texte: String(message.texte || ""), source: "vecu",
        capteurs: message.capteurs || {}
      }) };
      break;
    case "imaginer":
      resultat = { cycle: BoucleFonctionnelle.imaginer(etat, String(message.texte || "")) };
      break;
    case "recevoir":
      resultat = { cycle: BoucleFonctionnelle.recevoirInformation(etat, String(message.texte || "")) };
      break;
    case "parler": {
      const r = BoucleFonctionnelle.repondre(etat, String(message.texte || ""));
      resultat = { reponse: r.reponse, cycle: r.cycle };
      break;
    }
    case "rever":
      resultat = BoucleFonctionnelle.rever(etat, {});
      break;
    case "consolider":
      resultat = { consolidation: BoucleFonctionnelle.consolider(etat, {}) };
      break;
    case "temps":
      resultat = { rattrapage: BoucleFonctionnelle.avancerTemps(etat, Number(message.jours) || 1, {}) };
      break;
    case "avatar":
      resultat = { avatar: BoucleFonctionnelle.controlerAvatar(etat, message.changement || {}, {}) };
      break;
    case "exporter":
      resultat = { paquet: BoucleFonctionnelle.exporterEtat(etat) };
      break;
    case "importer": {
      const importe = BoucleFonctionnelle.importerEtat(String(message.paquet || ""));
      for (const cle of Object.keys(etat)) delete etat[cle];
      Object.assign(etat, importe);
      resultat = { importe: true };
      break;
    }
    case "sens":
      // Les 30 sens via la copie synchronisee du noyau (global NoyauConscience).
      if (message.cle) {
        resultat = NoyauConscience.ecrireSens(etat, String(message.cle),
          message.entree !== undefined ? message.entree : message.valeur,
          message.source ? { source: message.source } : undefined);
      } else {
        resultat = NoyauConscience.lireSens(etat);
      }
      break;
    case "indicateurs":
    case "etat":
      resultat = {};
      break;
    default:
      throw new Error("action inconnue : " + message.action);
  }
  const avertissement = await sauvegarderEtat(etat);
  // Indicateurs fonctionnels observables seulement, sans pourcentage.
  NoyauConscience.migrerSens(etat);
  resultat.indicateurs = BoucleFonctionnelle.indicateurs(etat);
  resultat.indicateurs.sens = { couverture: NoyauConscience.couvertureSens(etat),
    effets: etat.corps.effetsSens || null };
  resultat.nom = etat.description.nom;
  if (avertissement) resultat.avertissement = avertissement;
  return resultat;
}

chrome.runtime.onInstalled.addListener(() => {
  console.log("Extension Conscience artificielle installée (boucle fonctionnelle).");
});

chrome.runtime.onMessage.addListener((message, expediteur, repondre) => {
  traiter(message || {})
    .then((resultat) => repondre({ ok: true, ...resultat }))
    .catch((erreur) => repondre({ ok: false, erreur: erreur.message }));
  return true; // réponse asynchrone
});
