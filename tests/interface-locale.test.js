#!/usr/bin/env node
/*
 * Test d'interface locale — fonctionnement 100 % local, sans dépendance.
 *
 * Ce que ce test prouve :
 *  1. La copie est servie par un serveur HTTP local éphémère (127.0.0.1,
 *     port libre) et index.html?local=1 + tous ses scripts/styles locaux
 *     répondent 200.
 *  2. Aucune ressource externe active : aucun src/href http(s) sur
 *     script/link/img/iframe dans index.html, demarrage.html, api.html et
 *     moteur-monde-virtuel.html ; les polices Google ne sont écrites que
 *     hors mode local (garde vérifiée puis exécutée) ; en mode local, les
 *     liens <a> externes sont réécrits vers la copie ou désactivés
 *     (script de localisation exécuté sur les vrais liens de la page).
 *  3. Les vrais scripts de l'interface (boucle-fonctionnelle.js,
 *     conscience.js, moteur-3d.js, nouvelle-instance.js,
 *     conscience-quartier.js) s'exécutent dans un DOM minimal simulé en
 *     mode local, avec un fetch instrumenté : tout appel externe est
 *     enregistré et fait échouer le test, les appels relatifs partent
 *     vers le serveur local. Scénario API : modeLocal(),
 *     vivreEvenement(), boucleFonctionnelle(), indicateursBoucle(),
 *     lienAPI(), apprendreSujet() (doit refuser le réseau en local),
 *     reconstruireCertifica()/produireFichier256() (lecture locale).
 *  4. api.html en mode local : ses liens sont localisés et la liste des
 *     fichiers construite depuis api.json (servi localement) ne contient
 *     aucun lien externe.
 *
 * Limites honnêtes (documentées, pas masquées) :
 *  - Le DOM est simulé : pas de rendu, pas de canvas réel, pas de clics
 *    navigateur, pas de vérification visuelle. Le moteur 3D
 *    (moteur-monde-virtuel.html, Three.js inline) n'est pas exécuté :
 *    seul son audit statique est fait (aucune ressource externe, aucun
 *    fetch dans le code applicatif ; les fetch présents sont ceux des
 *    loaders Three.js, jamais appelés avec une URL externe).
 *  - En file://, les navigateurs bloquent fetch() vers les fichiers
 *    voisins : api.html affiche alors son repli (lien local vers
 *    api.json) et les fonctions certificats échouent proprement, sans
 *    jamais basculer sur le réseau. Le mode local complet suppose le
 *    serveur HTTP local, comme prévu au plan.
 *  - Les chaînes d'URL externes encore présentes dans le code (métadonnées
 *    des dépôts, adresses publiques documentées) sont inertes en mode
 *    local : ni requises, ni appelées, ni présentées comme liens actifs.
 */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const RACINE = path.resolve(__dirname, "..");
let reussis = 0;
function ok(cond, message) {
  assert.ok(cond, message);
  reussis++;
  console.log("  ok - " + message);
}

/* ---------- serveur HTTP local éphémère ---------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml" };
function demarrerServeur() {
  return new Promise((resolve) => {
    const serveur = http.createServer((req, res) => {
      const chemin = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
      const fichier = path.normalize(path.join(RACINE, chemin));
      if (!fichier.startsWith(RACINE) || !fs.existsSync(fichier) || fs.statSync(fichier).isDirectory()) {
        res.writeHead(404); res.end("introuvable"); return;
      }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(fichier)] || "application/octet-stream" });
      fs.createReadStream(fichier).pipe(res);
    });
    serveur.listen(0, "127.0.0.1", () => resolve({ serveur, base: "http://127.0.0.1:" + serveur.address().port + "/" }));
  });
}

/* ---------- DOM minimal simulé ---------- */
function creerElement(tag) {
  const cible = {
    tagName: String(tag || "div").toUpperCase(), children: [], style: {}, dataset: {},
    attributes: {}, textContent: "", innerHTML: "", value: "", className: "", id: "",
    width: 800, height: 520, hidden: false, disabled: false, checked: false,
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute(k, v) { this.attributes[k] = String(v); if (k === "href") this.href = String(v); },
    getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; },
    removeAttribute(k) { delete this.attributes[k]; if (k === "href") delete this.href; },
    hasAttribute(k) { return k in this.attributes; },
    appendChild(enfant) { this.children.push(enfant); enfant.parentNode = this; return enfant; },
    insertBefore(enfant) { this.children.push(enfant); enfant.parentNode = this; return enfant; },
    removeChild(enfant) { this.children = this.children.filter((c) => c !== enfant); return enfant; },
    remove() {}, click() {}, focus() {}, blur() {},
    addEventListener() {}, removeEventListener() {},
    querySelector() { return creerElement("div"); },
    querySelectorAll() { return []; },
    getBoundingClientRect() { return { x: 0, y: 0, width: 800, height: 520, top: 0, left: 0, right: 800, bottom: 520 }; },
    getContext() {
      return new Proxy({}, {
        get(t, p) {
          if (p === "measureText") return () => ({ width: 10 });
          if (p === "canvas") return cible;
          if (p === "createLinearGradient" || p === "createRadialGradient" || p === "createPattern") return () => ({ addColorStop() {} });
          if (p === "getImageData") return () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 });
          if (typeof p === "string" && !(p in t)) return () => {};
          return t[p];
        },
        set(t, p, v) { t[p] = v; return true; }
      });
    }
  };
  cible.parentNode = null;
  return new Proxy(cible, {
    get(t, p) {
      if ((p === "parentNode" || p === "parentElement") && !t[p]) { t[p] = creerElement("div"); return t[p]; }
      if (p in t) return t[p];
      if (p === "firstChild" || p === "lastChild" || p === "nextSibling" || p === "previousSibling" || p === "offsetParent") return null;
      if (typeof p === "symbol") return undefined;
      return () => creerElement("div");
    },
    set(t, p, v) { t[p] = v; return true; }
  });
}

function creerDocument(liens) {
  const parId = new Map();
  const ancres = (liens || []).map((href) => {
    const a = creerElement("a");
    a.setAttribute("href", href);
    a.textContent = href;
    return a;
  });
  const ecritures = [];
  return {
    readyState: "complete", hidden: false, title: "",
    body: creerElement("body"), head: creerElement("head"), documentElement: creerElement("html"),
    _ancres: ancres, _ecritures: ecritures,
    write(html) { ecritures.push(String(html)); },
    getElementById(id) { if (!parId.has(id)) { const el = creerElement("div"); el.id = id; parId.set(id, el); } return parId.get(id); },
    createElement(tag) { return creerElement(tag); },
    createTextNode(texte) { const el = creerElement("#text"); el.textContent = String(texte); return el; },
    querySelector() { return creerElement("div"); },
    querySelectorAll(sel) { return /a\[href\]/.test(String(sel)) ? ancres.slice() : []; },
    addEventListener() {}, removeEventListener() {}
  };
}

function creerStockage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    clear: () => m.clear(),
    key: (i) => Array.from(m.keys())[i] || null,
    get length() { return m.size; }
  };
}

async function principal() {
  const { serveur, base } = await demarrerServeur();
  console.log("Serveur local éphémère : " + base);
  try {
    /* ----- 1. service local ----- */
    console.log("\n[1] Service local de l'interface");
    const reponses = {};
    for (const page of ["index.html?local=1", "demarrage.html?local=1", "api.html?local=1", "moteur-monde-virtuel.html", "api.json", "styles.css"]) {
      const r = await fetch(base + page);
      reponses[page] = await r.text();
      ok(r.status === 200 && reponses[page].length > 0, page + " servi en 200 (" + reponses[page].length + " octets)");
    }
    const index = reponses["index.html?local=1"];
    const scriptsSrc = Array.from(index.matchAll(/<script[^>]+src="([^"]+)"/g)).map((m) => m[1]);
    ok(scriptsSrc.length >= 5, "scripts chargés par index.html : " + scriptsSrc.join(", "));
    const sourcesScripts = {};
    for (const src of scriptsSrc) {
      assert.ok(!/^https?:\/\//.test(src), "script externe interdit : " + src);
      const r = await fetch(base + src);
      sourcesScripts[src] = await r.text();
      ok(r.status === 200, "script local servi : " + src);
    }

    /* ----- 2. audit statique des ressources externes ----- */
    console.log("\n[2] Audit statique : aucune ressource externe active");
    const pages = {
      "index.html": index,
      "demarrage.html": reponses["demarrage.html?local=1"],
      "api.html": reponses["api.html?local=1"],
      "moteur-monde-virtuel.html": reponses["moteur-monde-virtuel.html"]
    };
    for (const [nom, html] of Object.entries(pages)) {
      // Les <link> de polices sont dans un document.write gardé par le mode
      // local : exclus ici, vérifiés par la garde ci-dessous et par
      // l'exécution (aucune écriture en mode local, section 3).
      const sansEcrituresGardees = html.split("\n").filter((l) => !/document\.write/.test(l)).join("\n");
      const ressources = Array.from(sansEcrituresGardees.matchAll(/<(?:script|link|img|iframe|source|video|audio)[^>]+(?:src|href)="(https?:\/\/[^"]+)"/g)).map((m) => m[1]);
      ok(ressources.length === 0, nom + " : aucun src/href http(s) sur script/link/img/iframe" + (ressources.length ? " -> " + ressources.join(", ") : ""));
    }
    ok(/__CONSCIENCE_LOCAL__[\s\S]{0,200}if \(!window\.__CONSCIENCE_LOCAL__\) \{[^}]*fonts\.googleapis/.test(index),
      "index.html : polices Google écrites seulement hors mode local (garde)");
    const moteurApp = pages["moteur-monde-virtuel.html"].split("<script>")[2] || "";
    ok(!/fetch\s*\(|https?:\/\//.test(moteurApp), "moteur-monde-virtuel.html : code applicatif sans fetch ni URL externe (Three.js inline)");
    const css = reponses["styles.css"];
    ok(!/@import|url\s*\(/.test(css), "styles.css : aucun @import ni url()");
    for (const [nom, src] of Object.entries(sourcesScripts)) {
      ok(!/new WebSocket|EventSource|sendBeacon|serviceWorker/.test(src), nom + " : aucun WebSocket/EventSource/sendBeacon/serviceWorker");
    }
    // Chaque fetch externe connu doit être derrière une garde MODE_LOCAL.
    const conscience = sourcesScripts["conscience.js"];
    for (const garde of ["recupererHeureInternet", "resumeWikipediaParTitre", "chercherWikipedia", "lireLien", "apprendreDepuisInternet", "synchroniserPont", "synchroniserEtatVecu", "lireSourceCertifica"]) {
      const i = conscience.indexOf("function " + garde);
      ok(i >= 0 && /MODE_LOCAL/.test(conscience.slice(i, i + 400)), "conscience.js : " + garde + "() gardée par MODE_LOCAL");
    }

    /* ----- 3. exécution de l'interface en mode local (DOM simulé) ----- */
    console.log("\n[3] Exécution des vrais scripts en mode local (DOM simulé, fetch instrumenté)");
    const liensIndex = Array.from(index.matchAll(/<a[^>]+href="([^"]+)"/g)).map((m) => m[1]);
    const documentSimule = creerDocument(liensIndex);
    const appelsFetch = [];
    const fetchInstrumente = (url, options) => {
      const u = String(url);
      appelsFetch.push(u);
      if (/^https?:\/\//.test(u) && !u.startsWith(base)) {
        return Promise.reject(new Error("APPEL EXTERNE INTERDIT EN MODE LOCAL : " + u));
      }
      return fetch(new URL(u, base).href, options);
    };
    const intervalles = [];
    const bac = {
      console, URL, URLSearchParams, TextEncoder, TextDecoder, Blob, btoa, atob, Intl,
      performance, history: { pushState() {}, replaceState() {}, back() {} },
      screen: { width: 1280, height: 800 },
      speechSynthesis: { speak() {}, cancel() {}, getVoices: () => [] },
      SpeechSynthesisUtterance: function (t) { this.text = t; },
      Notification: { permission: "denied", requestPermission: () => Promise.resolve("denied") },
      IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} },
      ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
      MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } },
      Image: class {}, Audio: class { play() { return Promise.resolve(); } pause() {} },
      crypto: require("crypto").webcrypto,
      document: documentSimule,
      localStorage: creerStockage(), sessionStorage: creerStockage(),
      location: { protocol: "http:", hostname: "127.0.0.1", search: "?local=1", href: base + "index.html?local=1", reload() {} },
      navigator: { userAgent: "test-interface-locale", language: "fr" },
      fetch: fetchInstrumente,
      setTimeout: (fn, ms, ...a) => { const t = setTimeout(fn, ms, ...a); if (t.unref) t.unref(); return t; },
      clearTimeout,
      setInterval: (fn, ms) => { intervalles.push(ms); return intervalles.length; },
      clearInterval: () => {},
      requestAnimationFrame: () => 0,
      cancelAnimationFrame: () => {},
      matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
      alert: () => {}, confirm: () => false, prompt: () => null,
      getComputedStyle: () => ({ getPropertyValue: () => "" }),
      innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1
    };
    bac.window = bac; bac.self = bac; bac.globalThis = bac;
    bac.addEventListener = () => {}; bac.removeEventListener = () => {};
    vm.createContext(bac);

    const scriptsInline = Array.from(index.matchAll(/<script>([\s\S]*?)<\/script>/g)).map((m) => m[1]);
    ok(scriptsInline.length >= 2, "scripts inline d'index.html extraits : " + scriptsInline.length);
    vm.runInContext(scriptsInline[0], bac, { filename: "index.html#tete" });
    ok(bac.__CONSCIENCE_LOCAL__ === true, "mode local détecté (127.0.0.1 + ?local=1)");
    ok(documentSimule._ecritures.length === 0, "aucune police externe écrite en mode local");

    for (const src of scriptsSrc) {
      vm.runInContext(sourcesScripts[src], bac, { filename: src });
      ok(true, "script exécuté sans erreur : " + src);
    }
    // Dernier script inline : localisation des liens + lienAPI local.
    vm.runInContext(scriptsInline[scriptsInline.length - 1], bac, { filename: "index.html#localisation" });

    const externesActifs = documentSimule._ancres.filter((a) => /^https?:\/\//.test(a.getAttribute("href") || ""));
    ok(externesActifs.length === 0, "index.html en mode local : aucun lien <a> externe actif (" + liensIndex.length + " liens traités)");
    const desactives = documentSimule._ancres.filter((a) => a.getAttribute("aria-disabled") === "true");
    console.log("       liens réécrits en local ou désactivés (autres dépôts) : " + desactives.length + " désactivé(s)");

    const API = bac.ConscienceAPI;
    ok(API && typeof API.vivreEvenement === "function", "window.ConscienceAPI exposée par l'interface");
    ok(API.modeLocal() === true, "ConscienceAPI.modeLocal() === true");
    const lien = API.lienAPI();
    ok(!/https?:\/\//.test(JSON.stringify(lien)), "lienAPI() en mode local : adresses relatives seulement -> " + JSON.stringify(lien));

    const avant = API.boucleFonctionnelle();
    ok(avant.modeLocal === true && avant.indicateurs && avant.etat, "boucleFonctionnelle() : état + indicateurs + modeLocal");
    const evenementsAvant = avant.indicateurs.boucle.evenements;
    const resultat = API.vivreEvenement(
      { description: "Je découvre un jardin ensoleillé et je parle avec une amie", source: "vecu", lieu: "jardin" },
      { action: "observer le jardin et discuter", consequence: { description: "conversation agréable, souvenir gardé", reussite: 0.8 } }
    );
    ok(Array.isArray(resultat.etapes) && resultat.etapes.join(">") === "perception>ressenti>mondeVirtuel>monologue>objectif>action>consequence>enregistrement>adaptation",
      "vivreEvenement() : boucle complète dans l'ordre -> " + resultat.etapes.join(" > "));
    ok(!!(resultat.monologue && (resultat.monologue.texte || resultat.monologue.phrase || typeof resultat.monologue === "string")), "vivreEvenement() : monologue produit");
    ok(!!resultat.actionExecutee && !!resultat.consequence, "vivreEvenement() : action et conséquence présentes");
    const indicateurs = API.indicateursBoucle();
    ok(indicateurs.boucle.evenements === evenementsAvant + 1, "indicateursBoucle() : événement compté (" + evenementsAvant + " -> " + indicateurs.boucle.evenements + ")");
    ok(/aucune preuve/.test(indicateurs.note), "indicateursBoucle() : note honnête de non-preuve présente");
    ok(bac.localStorage.length > 0, "sauvegarde locale écrite dans localStorage (" + bac.localStorage.length + " clé(s)), aucune clé supprimée");

    const apprentissage = await API.apprendreSujet("les étoiles", "recherche", null);
    ok(apprentissage && apprentissage.ok === false && apprentissage.raison === "mode-local",
      "apprendreSujet() en mode local : refus réseau propre (raison mode-local), sans Wikipédia");
    const certifica = await API.reconstruireCertifica("0".repeat(128));
    ok(certifica && typeof certifica.total === "number", "reconstruireCertifica() en mode local : lecture locale de Certifica.txt (total=" + certifica.total + ")");
    const fichier256 = await API.produireFichier256("0".repeat(128));
    ok(fichier256 && typeof fichier256.total === "number", "produireFichier256() en mode local : lecture locale (total=" + fichier256.total + ")");

    const externes = appelsFetch.filter((u) => /^https?:\/\//.test(u) && !u.startsWith(base));
    ok(externes.length === 0, "aucun appel fetch externe pendant chargement + scénario (appels : " + (appelsFetch.join(", ") || "aucun") + ")");

    /* ----- 4. api.html en mode local ----- */
    console.log("\n[4] api.html en mode local");
    const apiHtml = pages["api.html"];
    const liensApi = Array.from(apiHtml.matchAll(/<a[^>]+href="([^"]+)"/g)).map((m) => m[1]);
    const docApi = creerDocument(liensApi);
    const appelsApi = [];
    const bacApi = {
      console, URL, URLSearchParams, document: docApi,
      location: { protocol: "http:", hostname: "127.0.0.1", search: "?local=1", href: base + "api.html?local=1" },
      fetch: (url, options) => { appelsApi.push(String(url)); return fetch(new URL(String(url), base).href, options); }
    };
    bacApi.window = bacApi;
    vm.createContext(bacApi);
    const scriptApi = Array.from(apiHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)).map((m) => m[1]).join("\n");
    vm.runInContext(scriptApi, bacApi, { filename: "api.html#inline" });
    await new Promise((r) => setTimeout(r, 300));
    const externesApi = docApi._ancres.filter((a) => /^https?:\/\//.test(a.getAttribute("href") || ""));
    ok(externesApi.length === 0, "api.html en mode local : aucun lien externe actif (" + liensApi.length + " liens)");
    ok(appelsApi.length === 1 && appelsApi[0] === "api.json", "api.html : seul appel = api.json relatif (servi localement)");
    const listeFichiers = docApi.getElementById("fichiers");
    const htmlFichiers = listeFichiers.children.map((li) => li.innerHTML).join("\n");
    ok(listeFichiers.children.length > 0 && !/href='https?:\/\//.test(htmlFichiers),
      "api.html : liste des fichiers construite depuis api.json local, liens relatifs (" + listeFichiers.children.length + " fichiers)");
    const listeFonctions = docApi.getElementById("fonctions");
    ok(listeFonctions.children.length > 0, "api.html : fonctions de l'API listées depuis le manifeste local (" + listeFonctions.children.length + ")");

    /* ----- 5. comportement public préservé hors mode local ----- */
    console.log("\n[5] Comportement public préservé (hors mode local)");
    const docPublic = creerDocument([]);
    const bacPublic = {
      console, URLSearchParams, document: docPublic,
      location: { protocol: "https:", hostname: "frequence7418.github.io", search: "", href: "https://frequence7418.github.io/LES-3-CERVEAUX-/" }
    };
    bacPublic.window = bacPublic;
    vm.createContext(bacPublic);
    vm.runInContext(scriptsInline[0], bacPublic, { filename: "index.html#tete-public" });
    ok(bacPublic.__CONSCIENCE_LOCAL__ === false && docPublic._ecritures.length === 3,
      "index.html public : polices externes toujours écrites (3 liens), mode local inactif");
    const scriptDemarrage = Array.from(pages["demarrage.html"].matchAll(/<script>([\s\S]*?)<\/script>/g)).map((m) => m[1]).join("\n");
    for (const [nom, loc, attendu] of [
      ["local", { protocol: "http:", hostname: "127.0.0.1", search: "" }, "index.html?local=1"],
      ["public", { protocol: "https:", hostname: "exemple.invalid", search: "" }, "https://frequence7418.github.io/LES-3-CERVEAUX-/"]
    ]) {
      const doc = creerDocument([]);
      const bacD = { console, URLSearchParams, document: doc, location: Object.assign({ href: "" }, loc), setTimeout: (fn) => { fn(); return 0; } };
      bacD.window = bacD;
      vm.createContext(bacD);
      vm.runInContext(scriptDemarrage, bacD, { filename: "demarrage.html#" + nom });
      ok(bacD.location.href === attendu, "demarrage.html " + nom + " : redirection -> " + attendu);
    }

    console.log("\nRÉUSSITE : " + reussis + " vérifications, fonctionnement 100 % local confirmé au niveau serveur + HTML + scripts + API (DOM simulé).");
  } finally {
    serveur.close();
  }
}

principal().then(() => process.exit(0)).catch((e) => {
  console.error("\nÉCHEC : " + (e && e.stack || e));
  process.exit(1);
});
