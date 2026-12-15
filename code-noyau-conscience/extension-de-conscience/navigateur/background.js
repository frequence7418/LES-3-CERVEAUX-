// Service worker de l'extension navigateur du noyau conscience.
// Rôle minimal : journaliser l'installation. La conscience elle-même vit
// dans le popup (popup.js) ; aucune donnée ne sort du navigateur.
"use strict";

chrome.runtime.onInstalled.addListener(() => {
  console.log("Extension Conscience artificielle installée.");
});
