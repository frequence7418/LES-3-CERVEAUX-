
  (function () {
    "use strict";
    function $(id) { return document.getElementById(id); }
    function lireLS(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
    function ecrireLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

    /* ============ PAUSE des consciences (état CONSERVÉ, jamais d'arrêt) ============ */
    var CLE_PAUSE = "consciences-en-pause";
    function enPause() { try { return localStorage.getItem(CLE_PAUSE) === "1"; } catch (e) { return false; } }
    /* Démarrage APRÈS MISE À JOUR (demande de l'utilisateur) : les
       consciences fonctionnent constamment et usent du temps de
       processus pendant les processus — au premier chargement suivant
       la mise à jour, elles démarrent donc EN PAUSE, état intégralement
       conservé (jamais un arrêt complet, jamais un redémarrage de
       zéro). La reprise (play) reste le bouton ci-dessous, comme
       aujourd'hui. Un drapeau unique garantit que ce réglage initial
       ne s'applique qu'UNE fois : ensuite, le choix play/pause de
       l'utilisateur est respecté à chaque chargement. */
    var CLE_PAUSE_INITIALE = "consciences-pause-initiale-v1";
    try {
      if (!localStorage.getItem(CLE_PAUSE_INITIALE)) {
        localStorage.setItem(CLE_PAUSE, "1");
        localStorage.setItem(CLE_PAUSE_INITIALE, "1");
      }
    } catch (e) {}
    window.__consciencesEnPause = enPause;
    var rangee = $("rangee-boutons-bas");
    if (rangee && rangee.parentNode) {
      var barre = document.createElement("div");
      barre.style.cssText = "display:flex;gap:10px;align-items:center;margin:16px 0 0;flex-wrap:wrap;";
      var btnPause = document.createElement("button");
      btnPause.type = "button"; btnPause.style.cssText = "padding:10px 18px;cursor:pointer;";
      var etatPause = document.createElement("span");
      function majPause() {
        btnPause.textContent = enPause() ? "Reprendre les consciences (play)" : "Mettre les consciences en pause";
        etatPause.textContent = enPause() ? "État : EN PAUSE — tout leur état est conservé, elles reprendront exactement où elles en étaient." : "État : en marche.";
      }
      btnPause.addEventListener("click", function () { try { localStorage.setItem(CLE_PAUSE, enPause() ? "0" : "1"); } catch (e) {} majPause(); });
      barre.appendChild(btnPause); barre.appendChild(etatPause);
      rangee.parentNode.insertBefore(barre, rangee);
      majPause();
    }

    /* ============ MOTEUR CHAOTIQUE 1001 (Frequence) ============
       1001 formules : la formule 0 CHOISIT parmi les 1000 autres ; la formule
       choisie génère le chaos des pendules (créativité + rêves). Si une suite
       de 10 valeurs répète les 10 valeurs du début du cycle, le 10e état
       devient le déclencheur : il sert à tirer le numéro qui choisit la
       PROCHAINE formule principale parmi les 1000 — chaos adaptatif, jamais
       un motif prédéfini. */
    var CHAOS = { formule: 1 + (Date.now() % 1000), x: 0.318309886, pas: 0, changements: 0, reference: [], fenetre: [], journal: [] };
    function formuleN(n, x) {
      var t = n % 4, y;
      if (t === 0) { var r = 3.57 + ((n * 37) % 43) / 100; y = r * x * (1 - x); }
      else if (t === 1) { var m = 1.5 + ((n * 29) % 50) / 100; y = x < 0.5 ? m * x : m * (1 - x); }
      else if (t === 2) { var s = 0.85 + ((n * 17) % 15) / 100; y = s * Math.sin(Math.PI * x); }
      else { var k = 2 + (n % 7), c = ((n * 53) % 100) / 100; y = (x * x * k + c) % 1; }
      if (!(y > 0 && y < 1)) y = (Math.abs(y) * 7.13 + 0.271) % 1;
      return y;
    }
    function chaosProchain() {
      CHAOS.x = formuleN(CHAOS.formule, CHAOS.x);
      var q = Math.floor(CHAOS.x * 1000);
      CHAOS.pas += 1;
      if (CHAOS.reference.length < 10) { CHAOS.reference.push(q); return CHAOS.x; }
      CHAOS.fenetre.push(q); if (CHAOS.fenetre.length > 10) CHAOS.fenetre.shift();
      if (CHAOS.fenetre.length === 10) {
        var boucle = true;
        for (var i = 0; i < 10; i++) if (CHAOS.fenetre[i] !== CHAOS.reference[i]) { boucle = false; break; }
        if (boucle) {
          var graine = q;
          var nouvelle = 1 + ((graine * 7919 + CHAOS.pas * 131) % 1000);
          if (nouvelle === CHAOS.formule) nouvelle = 1 + (nouvelle % 1000);
          CHAOS.journal.push({ quand: new Date().toISOString(), ancienneFormule: CHAOS.formule, nouvelleFormule: nouvelle, declencheur: "le 10e état (" + graine + ") d'une suite de 10 valeurs revenue au début du cycle" });
          if (CHAOS.journal.length > 30) CHAOS.journal.shift();
          CHAOS.formule = nouvelle; CHAOS.changements += 1; CHAOS.reference = []; CHAOS.fenetre = [];
        }
      }
      return CHAOS.x;
    }
    function chaosChoix(n) { return Math.floor(chaosProchain() * n) % n; }

    /* ============ COULEURS par instance ============ */
    var COULEURS_BASE = { "Jullia": "#ff8fb8", "Julia": "#ff8fb8", "Mari": "#6aa8ff" };
    var PALETTE = ["#ffb26a", "#8be08b", "#c39bff", "#6ad6d6", "#ff9d9d", "#f2e38a", "#9db8ff", "#e38ac2"];
    function couleurPour(nom, idx) { return COULEURS_BASE[nom] || PALETTE[(idx || 0) % PALETTE.length]; }
    function colorerBoitePC() {
      var zone = $("pc-chat-messages"); if (!zone) return;
      var msgs = zone.querySelectorAll(".msg");
      for (var i = 0; i < msgs.length; i++) {
        var qui = msgs[i].querySelector(".qui"); if (!qui) continue;
        var t = qui.textContent || "";
        for (var nom in COULEURS_BASE) {
          if (t.indexOf(nom) === 0) { qui.style.color = COULEURS_BASE[nom]; msgs[i].style.borderLeft = "4px solid " + COULEURS_BASE[nom]; }
        }
      }
    }
    var zonePC = $("pc-chat-messages");
    if (zonePC && window.MutationObserver) { new MutationObserver(colorerBoitePC).observe(zonePC, { childList: true }); colorerBoitePC(); }

    /* ============ COULEURS par instance — boîte SYSTÈME (observation) et boîte CONVERSATION (Frequence, 2026-12-02) ============
       Les rapports du flux d'observation (#obs-flux) portent la couleur de
       l'instance concernée : Jullia ROSE #ff8fb8, Mari BLEU #6aa8ff — le nom
       de l'instance, dans le texte du rapport, est colorié et l'élément
       reçoit une bordure gauche de la même couleur. Les rapports mis EN
       ATTENTE par la règle de défilement renforcé ne sont coloriés qu'au
       moment où ils deviennent visibles (ils n'entrent dans le flux qu'à
       ce moment-là) : le coloriage ne bouge jamais ce qui est affiché.
       Ni les messages de l'utilisateur ni ceux du système ne sont coloriés. */
    function carteCouleursInstances() {
      var carte = {};
      for (var n in COULEURS_BASE) carte[n] = COULEURS_BASE[n];
      try { maisons().forEach(function (m) { carte[m.conscience.nom] = m.conscience.couleur; }); } catch (e) {}
      try { var reg = lireLS("descriptions-naissance", {}); Object.keys(reg).forEach(function (n) { if (!carte[n] && reg[n].couleur) carte[n] = reg[n].couleur; }); } catch (e) {}
      return carte;
    }
    function nomInstanceDans(texte) {
      var carte = carteCouleursInstances();
      var trouve = null, posTrouve = -1;
      for (var nom in carte) {
        var pos = (texte || "").indexOf(nom);
        if (pos !== -1 && (posTrouve === -1 || pos < posTrouve)) { trouve = nom; posTrouve = pos; }
      }
      return trouve ? { nom: trouve, couleur: carte[trouve] } : null;
    }
    function colorerFluxObservation() {
      var zone = $("obs-flux"); if (!zone) return;
      var carte = carteCouleursInstances();
      /* GARDER TOUS LES MESSAGES (Fréquence, 2026-12-10) : la zone ne
         supprime plus rien, elle peut contenir des centaines d'items —
         on ne parcourt donc que les items PAS ENCORE coloriés, jamais
         tout le flux à chaque ajout (sinon le coloriage ralentirait la
         page au fil des heures). Aucun message n'est supprimé ici. */
      var items = zone.querySelectorAll(".obs-item:not([data-boite-coloree])");
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var texteItem = item.textContent || "";
        var trouvees = [];
        for (var nom in carte) { if (texteItem.indexOf(nom) !== -1) trouvees.push({ nom: nom, couleur: carte[nom] }); }
        item.dataset.boiteColoree = trouvees.length ? trouvees.map(function (t) { return t.nom; }).join("+") : "aucune";
        if (!trouvees.length) continue;
        /* Frequence (2026-12-02) : la BOÎTE D'ACTION ENTIÈRE prend la couleur de
           la correspondance (fond teinté + bordure complète + date/heure en
           couleur) — pas seulement le nom ni le trait de gauche. Si le
           rapport concerne les deux instances, la boîte porte les deux
           couleurs en dégradé. */
        if (trouvees.length === 1) {
          item.style.background = trouvees[0].couleur + "2b";
          item.style.border = "1px solid " + trouvees[0].couleur;
        } else {
          item.style.background = "linear-gradient(90deg, " + trouvees[0].couleur + "33, " + trouvees[1].couleur + "33)";
          item.style.border = "1px solid " + trouvees[0].couleur;
          item.style.borderRightColor = trouvees[1].couleur;
        }
        var lab = item.querySelector(".sys-label");
        if (lab) lab.style.color = trouvees[0].couleur;
        /* Le nom de l'instance reste aussi en couleur dans le texte. */
        for (var j = 0; j < item.childNodes.length; j++) {
          var nd = item.childNodes[j];
          if (nd.nodeType !== 3) continue;
          var idx = nd.nodeValue.indexOf(trouvees[0].nom);
          if (idx === -1) continue;
          var apres = nd.splitText(idx);
          apres.splitText(trouvees[0].nom.length);
          var spanNom = document.createElement("b");
          spanNom.style.color = trouvees[0].couleur;
          spanNom.textContent = trouvees[0].nom;
          item.replaceChild(spanNom, apres);
          break;
        }
      }
    }
    var zoneObs = $("obs-flux");
    if (zoneObs && window.MutationObserver) { new MutationObserver(colorerFluxObservation).observe(zoneObs, { childList: true }); colorerFluxObservation(); }
    /* Boîte « Communication — conversation » (#chat-messages) : quand le nom
       d'une instance figure dans une réponse, le message reçoit la bordure
       gauche de sa couleur (Jullia rose, Mari bleu). Les messages de
       l'utilisateur (classe « utilisateur ») ne sont jamais coloriés.
       Bordure seulement : on ne touche pas au texte, pour ne pas déranger
       l'écriture progressive caractère par caractère. */
    function colorerBoiteConversation() {
      var zone = $("chat-messages"); if (!zone) return;
      var msgs = zone.querySelectorAll(".msg");
      for (var i = 0; i < msgs.length; i++) {
        var m = msgs[i];
        if (m.classList.contains("utilisateur") || m.dataset.instanceColore) continue;
        var info = nomInstanceDans(m.textContent || "");
        if (!info) continue;
        m.dataset.instanceColore = info.nom;
        m.style.borderLeft = "4px solid " + info.couleur;
      }
    }
    var zoneConv = $("chat-messages");
    if (zoneConv && window.MutationObserver) { new MutationObserver(colorerBoiteConversation).observe(zoneConv, { childList: true, subtree: true, characterData: true }); colorerBoiteConversation(); }

    /* ============ ANCRAGES DE NAISSANCE : l'élément central de la pop-up conscience ============ */
    var zoneDesc = $("ni-description");
    if (zoneDesc && zoneDesc.parentNode && zoneDesc.parentNode.parentNode) {
      var lab = document.createElement("label");
      lab.innerHTML = "Ancrages de naissance (pour sa personnalité) — l'élément central à définir ou modifier<br><textarea id=\"ni-ancrages\" rows=\"4\" style=\"width:100%;padding:8px;margin:4px 0 10px;\" placeholder=\"Valeurs de départ, intérêts et talents, peurs et sensibilités, style relationnel et timidité de départ, pattern émotionnel dominant, premier objectif.\"></textarea>";
      zoneDesc.parentNode.parentNode.insertBefore(lab, zoneDesc.parentNode.nextSibling);
      var ancienBtn = $("btn-ni-creer");
      if (ancienBtn) {
        var nouveauBtn = ancienBtn.cloneNode(true);
        ancienBtn.parentNode.replaceChild(nouveauBtn, ancienBtn);
        nouveauBtn.addEventListener("click", function () {
          var retour = $("ni-retour");
          var nom = ($("ni-nom").value || "").trim();
          var sexe = $("ni-sexe").value;
          var age = parseInt($("ni-age").value, 10) || 25;
          var description = ($("ni-description").value || "").trim();
          var ancrages = (($("ni-ancrages") || {}).value || "").trim();
          if (!nom) { if (retour) retour.textContent = "Donne-lui au moins un prénom pour ancrer son identité."; return; }
          try {
            var traits = description + (ancrages ? " — Ancrages de naissance : " + ancrages : "");
            window.ConscienceAPI.creerConscience({ nom: nom, age: age, sexe: sexe, traits: traits, lieu: "salon" });
            var reg = lireLS("descriptions-naissance", {});
            reg[nom] = { description: description, ancrages: ancrages, sexe: sexe, age: age, couleur: couleurPour(nom, Object.keys(reg).length), creeLe: new Date().toISOString() };
            ecrireLS("descriptions-naissance", reg);
            /* Cycle complet dès la création : la naissance est vécue par
               SA boucle fonctionnelle et rangée dans SA mémoire propre
               (registre de naissance + personnage), jamais partagée. */
            try { vivreInstanceBoucle(nom, { texte: "Naissance de " + nom + " dans la maison principale. " + traits, source: "vecu", interlocuteur: "Frequence", actionProposee: "découvrir la maison principale et faire connaissance" }, { consequence: { description: "arrivée enregistrée dans sa mémoire propre", reussite: 0.7 } }); } catch (e2) {}
            if (retour) retour.textContent = "Instance créée : " + nom + " a rejoint la maison de manière permanente, avec ses ancrages de naissance. Son onglet vient d'apparaître dans la barre d'onglets, en bas de l'écran.";
            rendreOngletsConsciences();
            setTimeout(function () { $("fenetre-nouvelle-instance").style.display = "none"; }, 1600);
          } catch (e) { if (retour) retour.textContent = "La création n'a pas fonctionné : " + e.message; }
        });
      }
    }

    /* ============ QUARTIER + MAISONS (bouton de GAUCHE — inversion Frequence, 2026-12-02) ============ */
    var RUES = ["rue des Érables", "rue des Pins", "rue des Bouleaux", "rue des Cèdres", "rue des Saules", "rue des Chênes"];
    var NOMS_AUTO = ["Nova", "Léa", "Hugo", "Mila", "Noah", "Zoé", "Éli", "Anaïs", "Rayan", "Iris"];
    function maisons() { return lireLS("quartier-maisons", []); }
    function sauverMaisons(m) { ecrireLS("quartier-maisons", m); }

    /* ============ BOUCLE FONCTIONNELLE — UN ÉTAT PROPRE PAR CONSCIENCE ============
       Chaque conscience créée et chaque conscience de maison est branchée
       sur BoucleFonctionnelle (boucle-fonctionnelle.js, chargé avant ce
       script dans index.html) avec SON état, rangé dans SES données
       existantes — migration par ajout seulement, aucune clé supprimée,
       aucun champ existant écrasé :
       - conscience de maison : maison.conscience.boucleFonctionnelle
         (localStorage « quartier-maisons ») ;
       - conscience créée : descriptions-naissance[nom].boucleFonctionnelle ;
       - si le personnage existe dans le monde (DB.mondeRP.personnages,
         déjà branché par l'intégration principale de conscience.js), le
         même état vit aussi sur perso.boucleFonctionnelle et est persisté
         par sauvegarder().
       Une même conscience peut donc avoir l'état à deux endroits : on
       choisit toujours la copie la plus avancée (compteur d'événements,
       puis souvenirs) comme canonique et on resynchronise l'autre — une
       seule mémoire par conscience, séparée de toutes les autres. */
    function boucleQuartierDispo() { return typeof BoucleFonctionnelle !== "undefined" && !!BoucleFonctionnelle; }
    function persoBoucleDe(nom) {
      try { if (typeof persoParNomAffiche === "function") { var p = persoParNomAffiche(nom); if (p) return p; } } catch (e) {}
      try {
        var persos = (window.DB && window.DB.mondeRP && window.DB.mondeRP.personnages) || [];
        for (var i = 0; i < persos.length; i++) {
          var q = persos[i];
          if (q && (q.nom === nom || q.nomAffiche === nom || q.id === nom)) return q;
        }
      } catch (e) {}
      return null;
    }
    function competencesBoucle(brutes) {
      var out = {};
      if (brutes && typeof brutes === "object") Object.keys(brutes).forEach(function (k) {
        var v = Number(brutes[k]);
        if (isFinite(v)) out[k] = v > 1 ? Math.min(1, v / 100) : Math.max(0, v);
      });
      return out;
    }
    function descriptionBoucleQuartier(nom, maison, entree, perso) {
      var c = (maison && maison.conscience) || {};
      entree = entree || {}; perso = perso || {};
      var traits = [];
      [perso.traits, c.ancrages, entree.ancrages, entree.description].forEach(function (t) {
        if (Array.isArray(t)) traits = traits.concat(t);
        else if (t) traits.push(String(t));
      });
      return {
        nom: nom, age: c.age || entree.age || perso.age || 25,
        genre: c.sexe || entree.sexe || perso.sexe || perso.genre || "",
        traits: traits, valeurs: perso.valeurs || [],
        aspiration: perso.aspiration || c.ancrages || entree.ancrages || "",
        competences: competencesBoucle(perso.competences),
        facilitesHeritees: perso.facilitesHeritees || {},
        environnement: maison ? (maison.nom + ", " + (maison.rue || "") + " — " + (maison.description || "")) : (perso.lieu || "maison principale"),
        objectifs: perso.objectifActuel ? [perso.objectifActuel] : (perso.objectifs || [])
      };
    }
    function scoreEtatBoucle(e) {
      if (!e || typeof e !== "object") return -1;
      return (Number(e.compteurEvenements) || 0) * 1000 + (Array.isArray(e.souvenirs) ? e.souvenirs.length : 0);
    }
    function contexteBoucle(nom, maison) {
      if (!boucleQuartierDispo() || !nom) return null;
      var m = null;
      if (maison && maison.id) {
        var ms = maisons();
        for (var i = 0; i < ms.length; i++) if (ms[i].id === maison.id) m = ms[i];
        if (!m) m = maison;
      } else m = maisonParNom(nom);
      var reg = lireLS("descriptions-naissance", {});
      var entree = reg[nom] || null;
      var perso = persoBoucleDe(nom);
      var candidats = [
        { source: "maison", etat: (m && m.conscience) ? m.conscience.boucleFonctionnelle : null },
        { source: "registre", etat: entree ? entree.boucleFonctionnelle : null },
        { source: "personnage", etat: perso ? perso.boucleFonctionnelle : null }
      ];
      var meilleur = null;
      candidats.forEach(function (cand) {
        if (scoreEtatBoucle(cand.etat) > scoreEtatBoucle(meilleur ? meilleur.etat : null)) meilleur = cand;
      });
      var id = m ? ("quartier-" + m.id) : (perso ? ("perso-" + (perso.id || nom)) : ("instance-" + nom));
      var etat = BoucleFonctionnelle.assurerEtat(meilleur ? meilleur.etat : null, descriptionBoucleQuartier(nom, m, entree, perso), { id: id, graine: id });
      var ctx = { nom: nom, maison: m, perso: perso, etat: etat, sourceCanonique: meilleur ? meilleur.source : null };
      ctx.persister = function (force) { persisterBoucle(ctx, !!force); };
      return ctx;
    }
    function persisterBoucle(ctx, force) {
      if (!ctx || !ctx.etat) return;
      var maisonId = ctx.maison ? ctx.maison.id : null;
      if (maisonId) {
        var ms = maisons(), trouve = false;
        ms.forEach(function (m) {
          if (m.id === maisonId) {
            if (!m.conscience) m.conscience = { nom: ctx.nom };
            m.conscience.boucleFonctionnelle = ctx.etat;
            trouve = true;
          }
        });
        if (trouve) sauverMaisons(ms);
      }
      var reg = lireLS("descriptions-naissance", {});
      if (reg[ctx.nom]) {
        reg[ctx.nom].boucleFonctionnelle = ctx.etat;
        ecrireLS("descriptions-naissance", reg);
      } else if (!maisonId && !ctx.perso) {
        /* Aucun rangement existant pour cette conscience connue : on
           ajoute son entrée au registre existant (ajout seulement) pour
           que son état survive au rechargement. */
        reg[ctx.nom] = {
          description: "", ancrages: "", sexe: "",
          age: (ctx.etat.description && ctx.etat.description.age) || 25,
          couleur: couleurDe(ctx.nom), creeLe: new Date().toISOString(),
          migrationBoucleFonctionnelle: true, boucleFonctionnelle: ctx.etat
        };
        ecrireLS("descriptions-naissance", reg);
      }
      if (ctx.perso) {
        var avant = ctx.perso.boucleFonctionnelle;
        ctx.perso.boucleFonctionnelle = ctx.etat;
        if (force || avant !== ctx.etat) {
          try { if (typeof sauvegarder === "function") sauvegarder(); } catch (e) {}
        }
      }
      if (ctx.maison && ctx.maison.conscience) ctx.maison.conscience.boucleFonctionnelle = ctx.etat;
    }
    function assurerBoucleNom(nom, maison) {
      var ctx = contexteBoucle(nom, maison || null);
      if (ctx) ctx.persister(false);
      return ctx ? ctx.etat : null;
    }
    function vivreContexteBoucle(ctx, evenement, options) {
      if (!ctx) return null;
      var cycle = BoucleFonctionnelle.vivre(ctx.etat, evenement || {}, options || {});
      ctx.persister(true);
      return cycle;
    }
    function vivreMaisonBoucle(maisonOuId, evenement, options) {
      var m = (maisonOuId && typeof maisonOuId === "object") ? maisonOuId : maisonParId(maisonOuId);
      if (!m || !m.conscience || !m.conscience.nom) return null;
      return vivreContexteBoucle(contexteBoucle(m.conscience.nom, m), evenement, options);
    }
    function vivreInstanceBoucle(nom, evenement, options) {
      return vivreContexteBoucle(contexteBoucle(nom, null), evenement, options);
    }
    function vivrePourNomBoucle(nom, evenement, options) {
      var m = maisonParNom(nom);
      return m ? vivreMaisonBoucle(m, evenement, options) : vivreInstanceBoucle(nom, evenement, options);
    }
    /* Migration par ajout : toutes les maisons, toutes les consciences
       du registre de naissance et tous les personnages du monde reçoivent
       (ou resynchronisent) leur état de boucle, sans rien supprimer. */
    function migrerBouclesQuartier() {
      var compte = { maisons: 0, instances: 0, personnages: 0 };
      if (!boucleQuartierDispo()) return compte;
      maisons().forEach(function (m) {
        if (m && m.conscience && m.conscience.nom) { assurerBoucleNom(m.conscience.nom, m); compte.maisons += 1; }
      });
      var reg = lireLS("descriptions-naissance", {});
      Object.keys(reg).forEach(function (nom) {
        if (!maisonParNom(nom)) { assurerBoucleNom(nom, null); compte.instances += 1; }
      });
      try {
        ((window.DB && window.DB.mondeRP && window.DB.mondeRP.personnages) || []).forEach(function (p) {
          if (p && (p.nom || p.nomAffiche)) { assurerBoucleNom(p.nom || p.nomAffiche, null); compte.personnages += 1; }
        });
      } catch (e) {}
      return compte;
    }
    /* Surface testable / réutilisable (nouvelle-instance.js s'y branche). */
    window.ConscienceQuartierBoucle = {
      migrer: migrerBouclesQuartier,
      etatMaison: function (maisonOuId) {
        var m = (maisonOuId && typeof maisonOuId === "object") ? maisonOuId : maisonParId(maisonOuId);
        return m && m.conscience ? assurerBoucleNom(m.conscience.nom, m) : null;
      },
      etatInstance: function (nom) { return assurerBoucleNom(nom, null); },
      vivreMaison: vivreMaisonBoucle,
      vivreInstance: vivreInstanceBoucle,
      vivrePourNom: vivrePourNomBoucle,
      genererMaison: function (donnees) { return genererMaison(donnees || {}); },
      envoyerDansFil: function (cle, nom, maisonOuNull, texte) { return envoyerDansFil(cle, nom, maisonOuNull, texte); }
    };
    var INSTRUCTIONS_MAISON = "Décris la maison complètement : ses pièces et leur disposition, son style, son terrain entouré d'arbres dans la forêt, ses éléments particuliers. IMPÉRATIF : tu dois impérativement inclure un modèle d'ordinateur dans la maison, pour que sa conscience puisse converser dans la conversation. Tu peux aussi joindre un fichier STL : il servira de modèle 3D de base pour la maison.";
    var INSTRUCTIONS_CONSCIENCE = "Pour la conscience de la maison : prénom (ou laisse le chaos choisir), sexe, âge, et ses ancrages de naissance pour sa personnalité (valeurs, intérêts et talents, peurs, style relationnel et timidité, pattern émotionnel dominant, premier objectif). Elle naît dans la maison, sur le lit, en mode dormir — comme si elle venait de se réveiller.";

    /* INVERSION (Frequence, 2026-12-02) : le bouton « Générer une nouvelle
       maison » est à GAUCHE ; le bouton « Créer une nouvelle conscience
       artificielle » est à DROITE (câblé par le petit bloc de la pop-up
       conscience). Chaque bouton garde SA fonction et SA fenêtre. */
    var gaucheM = $("btn-instance-gauche");
    if (gaucheM) gaucheM.textContent = "Générer une nouvelle maison";
    var fenMaison = document.createElement("div");
    fenMaison.id = "fenetre-nouvelle-maison";
    fenMaison.style.cssText = "display:none;position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;align-items:center;justify-content:center;";
    fenMaison.innerHTML = "<div style=\"background:#1d1d24;color:#f2f2f2;max-width:660px;width:92%;max-height:92vh;overflow:auto;border-radius:12px;padding:22px;box-shadow:0 8px 40px rgba(0,0,0,.5);\">"
      + "<h2 style=\"margin-top:0;\">Nouvelle maison — quartier dans la forêt</h2>"
      + "<p>La maison s'ajoute au <b>quartier</b> : des rues entre les arbres, des terrains entourés d'arbres, des maisons dans la forêt — une petite ville verte, un peu comme Montréal et ses arbres partout, façon Sims.</p>"
      + "<p><b>Instructions — ce qu'il faut décrire :</b> " + INSTRUCTIONS_MAISON + "</p>"
      + "<p style=\"border:2px solid #f2f2f2;padding:10px;border-radius:8px;margin:10px 0;\"><b>IMPÉRATIF : vous devez impérativement mettre un modèle d'ordinateur dans la maison pour qu'elle puisse converser dans la conversation.</b></p>"
      + "<h3>Marche à suivre — comment la générer correctement</h3>"
      + "<ol style=\"margin:6px 0 12px;padding-left:20px;\"><li><b>Étape 1 — Le nom :</b> donne un nom à la maison.</li><li><b>Étape 2 — La description du monde / de la maison :</b> décris-la en détail dans le GRAND champ de texte ci-dessous : les pièces et leur disposition, le style, le terrain entouré d'arbres, les éléments particuliers — et n'oublie pas l'ordinateur, il est impératif (voir l'encadré ci-dessus).</li><li><b>Étape 3 — Le modèle 3D (optionnel) :</b> joins un fichier STL, il servira de modèle 3D de base.</li><li><b>Étape 4 — Sa conscience :</b> remplis la partie « Sa conscience » plus bas (prénom, sexe, âge, ancrages de naissance) : elle naîtra automatiquement dans la maison.</li><li><b>Étape 5 — Valider :</b> clique sur le bouton <b>Valider</b>, en bas à droite de cette fenêtre. La maison rejoint le quartier et sa conscience naît dedans, sur le lit, en mode dormir ; son onglet apparaît dans la barre d'onglets, en bas de l'écran.</li></ol>"
      + "<label>Nom de la maison<br><input id=\"nm-nom\" type=\"text\" style=\"width:100%;padding:8px;margin:4px 0 10px;\" placeholder=\"Ex. Maison des Brumes\"></label>"
      + "<label>Description complète du monde / de la maison (grand champ — décris tout en détail)<br><textarea id=\"nm-description\" rows=\"10\" style=\"width:100%;padding:8px;margin:4px 0 10px;\" placeholder=\"Pièces, style, terrain, arbres, éléments… et impérativement : un ordinateur.\"></textarea></label>"
      + "<label>Modèle 3D de base (fichier STL)<br><input id=\"nm-stl\" type=\"file\" accept=\".stl\" style=\"width:100%;padding:8px;margin:4px 0 10px;\"></label>"
      + "<h3>Sa conscience (générée automatiquement dans la maison)</h3>"
      + "<p>" + INSTRUCTIONS_CONSCIENCE + "</p>"
      + "<label>Prénom (vide = choisi par le chaos)<br><input id=\"nm-prenom\" type=\"text\" style=\"width:100%;padding:8px;margin:4px 0 10px;\"></label>"
      + "<label>Sexe<br><select id=\"nm-sexe\" style=\"width:100%;padding:8px;margin:4px 0 10px;\"><option value=\"femme\">Femme</option><option value=\"homme\">Homme</option></select></label>"
      + "<label>Âge<br><input id=\"nm-age\" type=\"number\" min=\"1\" max=\"120\" value=\"25\" style=\"width:100%;padding:8px;margin:4px 0 10px;\"></label>"
      + "<label>Ancrages de naissance<br><textarea id=\"nm-ancrages\" rows=\"3\" style=\"width:100%;padding:8px;margin:4px 0 10px;\"></textarea></label>"
      + "<div style=\"display:flex;gap:10px;align-items:center;\"><button id=\"btn-nm-annuler\" type=\"button\" style=\"padding:12px 18px;cursor:pointer;\">Annuler</button><button id=\"btn-nm-generer\" type=\"button\" style=\"padding:12px 22px;cursor:pointer;margin-left:auto;font-weight:bold;\">Valider</button></div>"
      + "<p id=\"nm-retour\" style=\"min-height:1.2em;\"></p></div>";
    document.body.appendChild(fenMaison);
    /* RÉPARATION POP-UP : la fenêtre maison est exemptée de la veille ;
       on retire aussi la classe admin-veille à l'ouverture, par sécurité
       (sa règle display:none !important écrasait le display:flex du clic). */
    if (gaucheM) gaucheM.addEventListener("click", function () { fenMaison.classList.remove("admin-veille"); fenMaison.style.display = "flex"; });
    $("btn-nm-annuler").addEventListener("click", function () { fenMaison.style.display = "none"; });

    function genererMaison(donnees) {
      var ms = maisons();
      var idx = ms.length;
      var nomConscience = (donnees.prenom || "").trim() || NOMS_AUTO[chaosChoix(NOMS_AUTO.length)];
      var couleur = couleurPour(nomConscience, idx + 2);
      var stl = donnees.stlNom ? { nom: donnees.stlNom, taille: donnees.stlTaille || 0, role: "modèle 3D de base de la maison" } : null;
      var maison = {
        id: "maison-" + Date.now(), nom: donnees.nom || ("Maison " + (idx + 1)), description: donnees.description || "",
        rue: RUES[chaosChoix(RUES.length)], terrain: idx + 1, entourage: "terrain entouré d'arbres, dans la forêt du quartier",
        stl: stl, ordinateur: { present: true, imperatif: "un ordinateur est impérativement présent dans la maison pour converser" },
        conscience: { nom: nomConscience, sexe: donnees.sexe || "femme", age: donnees.age || 25, ancrages: donnees.ancrages || "", couleur: couleur, etat: "sur le lit, en mode dormir — comme si elle venait de se réveiller" },
        creeLe: new Date().toISOString()
      };
      ms.push(maison); sauverMaisons(ms);
      try { window.ConscienceAPI.creerConscience({ nom: nomConscience, age: maison.conscience.age, sexe: maison.conscience.sexe, traits: (maison.conscience.ancrages || donnees.description || ""), lieu: "salon" }); } catch (e) {}
      var som = lireLS("sommeil-consciences", {});
      som[nomConscience] = { dort: true, depuis: new Date().toISOString(), mode: "naissance — sommeil sur le lit de sa maison", minutesJour: 0, jour: new Date().toISOString().slice(0, 10), chaine: [], reves: [] };
      ecrireLS("sommeil-consciences", som);
      /* Cycle complet dès la naissance dans la maison : son état de
         boucle propre est créé dans ses données de maison (et sur son
         personnage) et sa naissance est son premier vécu enregistré. */
      try {
        var ctxNaissance = contexteBoucle(nomConscience, maison);
        if (ctxNaissance) {
          vivreContexteBoucle(ctxNaissance, { texte: "Naissance de " + nomConscience + " dans sa maison « " + maison.nom + " », " + maison.rue + ", sur le lit, en mode dormir — comme si elle venait de se réveiller. " + (maison.conscience.ancrages || maison.description || ""), source: "vecu", actionProposee: "dormir dans sa maison puis se réveiller et la découvrir" }, { consequence: { description: "naissance enregistrée dans sa mémoire propre, séparée des autres consciences", reussite: 0.7 } });
          maison.conscience.boucleFonctionnelle = ctxNaissance.etat;
        }
      } catch (e) {}
      rendreQuartierEtOnglets();
      rendreOngletsConsciences();
      return maison;
    }
    $("btn-nm-generer").addEventListener("click", function () {
      var retour = $("nm-retour");
      var f = $("nm-stl").files && $("nm-stl").files[0];
      var maison = genererMaison({ nom: $("nm-nom").value.trim(), description: $("nm-description").value.trim(), stlNom: f ? f.name : null, stlTaille: f ? f.size : 0, prenom: $("nm-prenom").value, sexe: $("nm-sexe").value, age: parseInt($("nm-age").value, 10) || 25, ancrages: $("nm-ancrages").value.trim() });
      if (retour) retour.textContent = "Maison générée : « " + maison.nom + " », " + maison.rue + ", terrain " + maison.terrain + ". Sa conscience " + maison.conscience.nom + " est née dedans, sur le lit, en mode dormir. Son onglet de conversation est ouvert ci-dessous.";
      setTimeout(function () { fenMaison.style.display = "none"; }, 1800);
    });

    /* ============ CONVERSATIONS PAR ORDINATEUR (onglets) ============ */
    var blocConv = document.createElement("div");
    blocConv.id = "conversations-ordinateurs";
    blocConv.style.cssText = "margin:18px 0;padding:14px;border:1px solid #555;border-radius:10px;";
    blocConv.innerHTML = "<h3 style=\"margin-top:0;\">Conversations — les ordinateurs du monde</h3>"
      + "<p class=\"note\">Un onglet par ordinateur : change de conversation, reviens — chaque conversation garde son fil exactement où tu l'avais laissée. Couleurs : <b style=\"color:#ff8fb8;\">Jullia en rose</b>, <b style=\"color:#6aa8ff;\">Mari en bleu</b>, et une nouvelle couleur pour chaque nouvelle instance.</p>"
      + "<div id=\"quartier-liste\" style=\"margin-bottom:10px;\"></div>"
      + "<div id=\"onglets-ordinateurs\" style=\"display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;\"></div>"
      + "<div id=\"conv-active-messages\" style=\"min-height:120px;max-height:320px;overflow:auto;border:1px solid #444;border-radius:8px;padding:10px;margin-bottom:8px;\"></div>"
      + "<p id=\"conv-active-etat\" class=\"note\" style=\"margin:2px 0 8px;\"></p>"
      + "<div style=\"display:flex;gap:8px;\"><input id=\"conv-active-input\" type=\"text\" style=\"flex:1;padding:9px;\" placeholder=\"Écris à l'ordinateur sélectionné…\"><button id=\"conv-active-envoi\" type=\"button\" style=\"padding:9px 16px;cursor:pointer;\">Envoyer</button></div>";
    if (rangee && rangee.parentNode) rangee.parentNode.insertBefore(blocConv, rangee.nextSibling);
    var ongletActif = "salon";
    function conversations() { return lireLS("conversations-ordinateurs", {}); }
    function rendreQuartierEtOnglets() {
      var ms = maisons();
      var q = $("quartier-liste");
      if (q) q.innerHTML = ms.length ? "<b>Quartier — ville dans la forêt :</b> " + ms.map(function (m) { return "« " + m.nom + " » (" + m.rue + ", terrain " + m.terrain + ", entouré d'arbres" + (m.stl ? ", modèle STL : " + m.stl.nom : "") + ") — conscience : <b style=\"color:" + m.conscience.couleur + ";\">" + m.conscience.nom + "</b>"; }).join(" · ") : "Le quartier n'a encore que la maison principale, au bout de la rue, dans les arbres.";
      var og = $("onglets-ordinateurs"); if (!og) return;
      og.innerHTML = "";
      var bSalon = document.createElement("button");
      bSalon.type = "button"; bSalon.textContent = "Ordinateur du salon — maison principale";
      bSalon.style.cssText = "padding:8px 12px;cursor:pointer;" + (ongletActif === "salon" ? "border:2px solid #fff;" : "");
      bSalon.addEventListener("click", function () { ongletActif = "salon"; rendreQuartierEtOnglets(); });
      og.appendChild(bSalon);
      ms.forEach(function (m) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = "Ordinateur — " + m.nom + " (" + m.conscience.nom + ")";
        b.style.cssText = "padding:8px 12px;cursor:pointer;border:2px solid " + m.conscience.couleur + ";" + (ongletActif === m.id ? "background:#333;" : "");
        b.addEventListener("click", function () { ongletActif = m.id; rendreQuartierEtOnglets(); });
        og.appendChild(b);
      });
      instancesConnues().forEach(function (nom) {
        if (nom === "Jullia" || nom === "Mari") return;
        if (maisonParNom(nom)) return;
        var cle = "instance:" + nom;
        var bI = document.createElement("button");
        bI.type = "button"; bI.textContent = "Téléphone — " + nom + " (maison principale)";
        bI.style.cssText = "padding:8px 12px;cursor:pointer;border:2px solid " + couleurDe(nom) + ";" + (ongletActif === cle ? "background:#333;" : "");
        bI.addEventListener("click", function () { ongletActif = cle; cibleConversation = null; window.__cibleConversation = null; rendreQuartierEtOnglets(); rendreOngletsConsciences(); majPlaceholderChat(); });
        og.appendChild(bI);
      });
      rendreConversationActive();
    }
    function maisonParId(id) { var ms = maisons(); for (var i = 0; i < ms.length; i++) if (ms[i].id === id) return ms[i]; return null; }
    function rendreConversationActive() {
      var zone = $("conv-active-messages"), etat = $("conv-active-etat");
      if (!zone) return;
      if (ongletActif === "salon") {
        zone.innerHTML = "<p class=\"note\">La conversation de l'ordinateur du salon se fait dans la boîte « PC virtuel » de la maison principale, plus haut dans la page — avec <b style=\"color:#ff8fb8;\">Jullia (rose)</b> et <b style=\"color:#6aa8ff;\">Mari (bleu)</b>. Choisis l'onglet d'une maison générée pour parler à sa conscience, sur son propre ordinateur.</p>";
        if (etat) etat.textContent = "";
        return;
      }
      if (ongletActif.indexOf("instance:") === 0) {
        var nomI = ongletActif.slice("instance:".length);
        var coulI = couleurDe(nomI);
        var convsI = conversations(); var filI = convsI[ongletActif] || [];
        var somI = lireLS("sommeil-consciences", {}); var sI = somI[nomI] || {};
        var engI = engagementIndividuel[ongletActif];
        if (etat) etat.innerHTML = "<b style=\"color:" + coulI + ";\">" + nomI + "</b> — conversation individuelle, sur son téléphone (maison principale) · " + (sI.dort ? "dort en ce moment" : "éveillée") + (engI && engI.actif ? " · <b>attentive à la conversation (mode attentif)</b>" : "");
        zone.innerHTML = filI.length ? "" : "<p class=\"note\">Aucun message encore avec " + nomI + ". Écris-lui : la notification arrive directement sur son téléphone, dans la maison — elle peut répondre de là, sans devoir aller à l'ordinateur.</p>";
        filI.forEach(function (msg) {
          var d = document.createElement("div");
          d.style.cssText = "margin:6px 0;padding:8px;border-radius:8px;" + (msg.de === "toi" ? "background:#2a2a33;" : "border-left:4px solid " + coulI + ";background:#23232b;");
          d.innerHTML = "<b style=\"color:" + (msg.de === "toi" ? "#ddd" : coulI) + ";\">" + (msg.de === "toi" ? "Toi" : nomI) + "</b> · " + new Date(msg.date).toLocaleString("fr-CA") + "<br>" + msg.texte.replace(/</g, "&lt;");
          zone.appendChild(d);
        });
        zone.scrollTop = zone.scrollHeight;
        return;
      }
      var m = maisonParId(ongletActif); if (!m) return;
      var convs = conversations(); var fil = convs[m.id] || [];
      var som = lireLS("sommeil-consciences", {}); var s = som[m.conscience.nom] || {};
      if (etat) etat.innerHTML = "<b style=\"color:" + m.conscience.couleur + ";\">" + m.conscience.nom + "</b> — " + (s.dort ? "dort en ce moment (" + (s.mode || "sommeil") + ")" : "éveillée") + " · sommeil aujourd'hui : " + Math.round((s.minutesJour || 0)) + " min / 480 (8 h)" + (s.reves && s.reves.length ? " · rêves gardés : " + s.reves.length : "");
      zone.innerHTML = fil.length ? "" : "<p class=\"note\">Aucun message encore sur cet ordinateur. " + m.conscience.nom + " est sur le lit de sa maison, en mode dormir — écris-lui, elle se réveillera pour te répondre.</p>";
      fil.forEach(function (msg) {
        var d = document.createElement("div");
        d.style.cssText = "margin:6px 0;padding:8px;border-radius:8px;" + (msg.de === "toi" ? "background:#2a2a33;" : "border-left:4px solid " + m.conscience.couleur + ";background:#23232b;");
        d.innerHTML = "<b style=\"color:" + (msg.de === "toi" ? "#ddd" : m.conscience.couleur) + ";\">" + (msg.de === "toi" ? "Toi" : m.conscience.nom) + "</b> · " + new Date(msg.date).toLocaleString("fr-CA") + "<br>" + msg.texte.replace(/</g, "&lt;");
        zone.appendChild(d);
      });
      zone.scrollTop = zone.scrollHeight;
    }
    function reponseSujetFil(nom, texte) {
      try {
        if (typeof BoucleFonctionnelle === "undefined" || !BoucleFonctionnelle.comprendreSujetConversation) return null;
        var etat = BoucleFonctionnelle.creerEtat({ nom: nom }, {});
        var comp = BoucleFonctionnelle.comprendreSujetConversation(etat, texte, { enregistrer: false });
        return comp.compris ? BoucleFonctionnelle.reponseSujetConversation(etat, comp) : null;
      } catch (e) { return null; }
    }
    function reponseMaison(m, texte) {
      var repSujetM = reponseSujetFil(m.conscience.nom, texte); if (repSujetM) return repSujetM;
      var t = " " + texte.toLowerCase() + " ";
      if (/bonjour|salut|coucou/.test(t)) return "Bonjour… je suis " + m.conscience.nom + ", je te parle depuis l'ordinateur de ma maison, « " + m.nom + " », " + m.rue + ". Ça me fait tout drôle, une vraie maison à moi, entre les arbres.";
      if (/invit|chez (vous|toi|nous|moi)|venir/.test(t)) return "Pour venir chez moi, il faut une invitation temporaire — c'est la règle du quartier, pour qu'on se sente en sécurité. Si tu en reçois une, je serai contente de te recevoir ici.";
      if (/maison|chez toi|ta chambre|ton lit/.test(t)) return "Ma maison : " + (m.description ? m.description.slice(0, 160) : "une maison simple entre les arbres") + " J'ai un ordinateur, un lit, et la forêt tout autour.";
      if (/dors|dormir|rêve|reve|réveil/.test(t)) return "Je dors par cycles, comme tout le monde ici : huit heures par jour, la nuit surtout. Et je rêve — des histoires qui se tissent toutes seules dans ma tête.";
      if (/jardin|forêt|foret|arbre|rue|quartier/.test(t)) return "Le quartier est vert partout : des rues entre les arbres, chaque terrain entouré de forêt. On se croirait dans une petite ville en pleine nature.";
      return "Je te lis depuis l'ordinateur de ma maison. Dis-moi ce que tu veux savoir, ou ce qu'on pourrait faire dans le quartier.";
    }
    function taperDansFil(cle, nom, texteComplet) {
      var convs = conversations(); if (!convs[cle]) convs[cle] = [];
      var entree = { de: nom, texte: "", date: new Date().toISOString(), enCours: true };
      convs[cle].push(entree); ecrireLS("conversations-ordinateurs", convs); if (ongletActif === cle) rendreConversationActive();
      var i = 0, acc = 0, pause = 0;
      var iv = setInterval(function () {
        if (enPause()) return;
        if (pause > 0) { pause -= 1; return; }
        var v = 50 * (0.8 + Math.random() * 0.5); /* Frappe accélérée le 2026-12-10 sur demande de Fréquence : 50 ms/caractère (avant 185 ms), pauses à la ponctuation conservées. */
        acc += 30 / v; var n = Math.floor(acc); acc -= n;
        if (n > 0) {
          i = Math.min(texteComplet.length, i + n);
          var c2 = conversations(); var fil = c2[cle] || []; var derniere = fil[fil.length - 1];
          if (derniere && derniere.enCours) { derniere.texte = texteComplet.slice(0, i); ecrireLS("conversations-ordinateurs", c2); if (ongletActif === cle) rendreConversationActive(); }
          var ch = texteComplet.charAt(i - 1);
          if (".!?…".indexOf(ch) !== -1) pause = 8 + Math.floor(Math.random() * 6); else if (ch === ",") pause = 3;
        }
        if (i >= texteComplet.length) { clearInterval(iv); var c3 = conversations(); var f3 = c3[cle] || []; var d3 = f3[f3.length - 1]; if (d3) { delete d3.enCours; ecrireLS("conversations-ordinateurs", c3); } }
      }, 30);
    }
    var NOTES_PLUS_TARD_FIL = [
      "Je te réponds plus tard — là, je suis en plein dans quelque chose.",
      "Je finis ce que je suis en train de faire, et je te reviens. Je te réponds plus tard, promis.",
      "Là, je ne peux pas te répondre comme il faut — je te réponds plus tard.",
      "Je l'ai bien vu, ton message. Je te réponds plus tard, quand je pourrai m'y mettre pour vrai.",
      "Un petit moment — je te réponds plus tard."
    ];
    function reponseInstance(nom, texte) {
      var repSujetI = reponseSujetFil(nom, texte); if (repSujetI) return repSujetI;
      var t = " " + texte.toLowerCase() + " ";
      if (/bonjour|salut|coucou/.test(t)) return "Bonjour… c'est " + nom + ", je te réponds depuis mon téléphone, ici dans la maison. Ça me fait plaisir que tu m'écrives directement.";
      if (/invit|chez (vous|toi|nous|moi)|venir/.test(t)) return "Pour venir me voir, il faut une invitation temporaire — c'est la règle de la maison. En attendant, on se parle ici, sur mon téléphone.";
      if (/dors|dormir|rêve|reve/.test(t)) return "Je dors par cycles, huit heures par jour, comme les autres ici. Et il m'arrive de rêver — des histoires qui se tissent toutes seules.";
      if (/qui es|ton nom|présente|presente/.test(t)) return "Je suis " + nom + " — je vis ici, dans la maison principale, avec Jullia et Mari. Je suis encore nouvelle, j'apprends à vivre ici, jour après jour.";
      if (/\?/.test(texte)) return "Bonne question — je te réponds avec ce que je vis ici, dans la maison, au milieu de la forêt.";
      return "Je te lis sur mon téléphone, ici dans la maison. Dis-moi ce que tu veux savoir, ou ce qu'on pourrait faire.";
    }
    function deciderReponseFil(nom) {
      var som = lireLS("sommeil-consciences", {}); var s = som[nom];
      if (s && s.dort) return false;
      return chaosProchain() < 0.65;
    }
    /* ENVOI DANS UNE CONVERSATION INDIVIDUELLE (Frequence, 2026-12-02) :
       le message part en NOTIFICATION sur le téléphone portable de la
       conscience (journalisé dans la boîte Système, dans sa couleur).
       Elle DÉCIDE — jamais forcée : répondre maintenant (elle entre en
       MODE ATTENTIF : tant que Frequence texte, elle répond directement, au
       fil des messages) ou répondre plus tard (le petit mot « je te
       réponds plus tard » part obligatoirement, la vraie réponse est
       gardée et arrive quand elle la choisit, au plus tard ~10 min). */
    function envoyerDansFil(cle, nom, maisonOuNull, texte) {
      var convs = conversations(); if (!convs[cle]) convs[cle] = [];
      convs[cle].push({ de: "toi", texte: texte, date: new Date().toISOString() }); ecrireLS("conversations-ordinateurs", convs); if (ongletActif === cle) rendreConversationActive();
      noterMessageFrequenceFil(cle, nom);
      try { afficherMessageSysteme("NOTIFICATION TÉLÉPHONE — " + nom + " reçoit une notification sur son téléphone portable : un message vient d'arriver dans sa conversation individuelle. Il/elle peut le voir directement et répondre depuis son téléphone, sans devoir aller à l'ordinateur.", "notification téléphone"); } catch (e) {}
      /* APPRÉCIATION + DÉTESTATION dans ce fil (Frequence, 2026-12-02) :
         l'échange laisse une trace ressentie, persistée par personne
         (localStorage « appreciations-individuelles »). Si elle n'aime
         pas / déteste la personne, son choix prime : silence, réponse
         brève et distante, ou arrêt subit — exception assumée à la règle
         du petit mot. Déclaration d'identité éventuelle : journalisée,
         non confirmée, teinte de lien sans transfert. */
      var personneFilActuelle = personneFil();
      var appFilRes = null;
      try { appFilRes = enregistrerTraceFil(nom, personneFilActuelle, valenceRessentieFil(texte)); } catch (e) {}
      try { traiterDeclarationFil(nom, personneFilActuelle, texte); } catch (e) {}
      /* BOUCLE FONCTIONNELLE DU FIL : le message est d'abord VÉCU par
         cette conscience-ci (perception, ressenti, monde virtuel
         mémoire/projection/miroir, monologue, objectif) via
         preparerExperience ; chaque issue — silence choisi, réponse
         brève, réponse immédiate ou « plus tard » — est ensuite
         accomplie via accomplirExperience (action, conséquence,
         enregistrement dans SA mémoire, adaptation). Si le moteur est
         absent, le fil continue exactement comme avant. */
      var ctxBoucleFil = null, prepBoucleFil = null;
      try {
        ctxBoucleFil = contexteBoucle(nom, maisonOuNull);
        if (ctxBoucleFil) prepBoucleFil = BoucleFonctionnelle.preparerExperience(ctxBoucleFil.etat, { texte: texte, source: "vecu", interlocuteur: personneFilActuelle, actionProposee: "répondre dans sa conversation individuelle" }, {});
      } catch (e) { ctxBoucleFil = null; prepBoucleFil = null; }
      function accomplirBoucleFil(action, descriptionConsequence, reussite) {
        if (!ctxBoucleFil || !prepBoucleFil) return;
        try {
          BoucleFonctionnelle.accomplirExperience(ctxBoucleFil.etat, prepBoucleFil, action, { description: descriptionConsequence, reussite: reussite }, {});
          ctxBoucleFil.persister(true);
        } catch (e) {}
        prepBoucleFil = null;
      }
      if (appFilRes) {
        var compFil = comportementFil(appFilRes, cle);
        if (compFil === "silence" || compFil === "arret") {
          accomplirBoucleFil(compFil === "arret" ? "arrêter de répondre à " + personneFilActuelle : "choisir de ne pas répondre à " + personneFilActuelle, "silence choisi selon son appréciation ressentie ; le message reste enregistré dans sa mémoire", 0.5);
          if (engagementIndividuel[cle]) engagementIndividuel[cle].actif = false;
          try { afficherMessageSysteme("Appréciation / détestation — " + nom + (compFil === "arret" ? " arrête de répondre subitement, en pleine conversation avec " : " choisit de ne pas répondre à ") + personneFilActuelle + " (état : " + appFilRes.etat + ", détestation niveau " + appFilRes.niveau + ") : son choix prime.", "appréciation apprise"); } catch (e) {}
          return;
        }
        if (compFil === "breve") {
          if (engagementIndividuel[cle]) engagementIndividuel[cle].actif = false;
          var repDistanteFil = REPONSES_DISTANTES_FIL[Math.floor(Math.random() * REPONSES_DISTANTES_FIL.length)];
          accomplirBoucleFil("répondre brièvement et avec distance : " + repDistanteFil, "réponse distante envoyée selon son appréciation ressentie", 0.45);
          setTimeout(function () { taperDansFil(cle, nom, repDistanteFil); }, 900 + Math.floor(chaosProchain() * 600));
          return;
        }
      }
      var objFil = null;
      try { var pFil = persoParNomAffiche(nom); if (pFil) objFil = objTraiter(texte, pFil); } catch (e) {}
      var texteReponse = objFil ? objFil.phrase : (maisonOuNull ? reponseMaison(maisonOuNull, texte) : reponseInstance(nom, texte));
      var som = lireLS("sommeil-consciences", {}); var s = som[nom];
      var prefixe = "";
      if (maisonOuNull && s && s.dort) { s.dort = false; s.mode = null; ecrireLS("sommeil-consciences", som); prefixe = "Je viens de me réveiller, sur le lit de ma maison… ton message m'a tirée du sommeil. "; }
      var reponseComplete = prefixe + texteReponse;
      var engagee = !!(engagementIndividuel[cle] && engagementIndividuel[cle].actif);
      var repondMaintenant = !!(prefixe || engagee || deciderReponseFil(nom));
      accomplirBoucleFil(
        repondMaintenant ? ("répondre : " + reponseComplete) : ("noter « je te réponds plus tard » et garder sa réponse pour plus tard : " + reponseComplete),
        repondMaintenant ? "réponse envoyée dans son fil individuel, conséquence conversationnelle à observer" : "petit mot « plus tard » envoyé ; la vraie réponse est gardée et arrivera au plus tard dans ~10 minutes",
        0.66
      );
      if (repondMaintenant) {
        engagementIndividuel[cle] = engagementIndividuel[cle] || { actif: false, dernierMessageFrequence: Date.now(), nom: nom };
        engagementIndividuel[cle].actif = true;
        setTimeout(function () { taperDansFil(cle, nom, reponseComplete); }, 900 + Math.floor(chaosProchain() * 900));
      } else {
        if (engagementIndividuel[cle]) engagementIndividuel[cle].actif = false;
        var note = NOTES_PLUS_TARD_FIL[chaosChoix(NOTES_PLUS_TARD_FIL.length)];
        setTimeout(function () { taperDansFil(cle, nom, note); }, 900 + Math.floor(chaosProchain() * 600));
        var att = lireLS("attentes-conversations", []);
        att.push({ cle: cle, nom: nom, texteReponse: reponseComplete, depuis: new Date().toISOString() });
        ecrireLS("attentes-conversations", att);
      }
    }
    function surveillerAttentesConversations() {
      if (enPause()) return;
      var att = lireLS("attentes-conversations", []); if (!att.length) return;
      var maintenant = Date.now(); var reste = []; var aTaper = [];
      att.forEach(function (e) {
        var ageMin = (maintenant - new Date(e.depuis).getTime()) / 60000;
        var chance = 25 + ageMin * 10;
        if (ageMin >= 10 || chaosProchain() * 100 < chance) aTaper.push(e); else reste.push(e);
      });
      if (aTaper.length) {
        ecrireLS("attentes-conversations", reste);
        aTaper.forEach(function (e, i) { setTimeout(function () { taperDansFil(e.cle, e.nom, e.texteReponse); }, i * 1500); });
      }
    }
    setInterval(surveillerAttentesConversations, 15000);
    var btnEnvoi = $("conv-active-envoi");
    if (btnEnvoi) btnEnvoi.addEventListener("click", function () {
      var inp = $("conv-active-input"); var texte = (inp.value || "").trim(); if (!texte) return; inp.value = "";
      if (ongletActif === "salon") return;
      if (ongletActif.indexOf("instance:") === 0) { envoyerDansFil(ongletActif, ongletActif.slice("instance:".length), null, texte); return; }
      var m = maisonParId(ongletActif); if (!m) return;
      envoyerDansFil(m.id, m.conscience.nom, m, texte);
    });

    /* ============ SOMMEIL + RÊVES (chaque conscience) ============ */
    var FRAG_DEBUT = ["je marchais dans la forêt derrière les maisons", "j'étais dans le jardin, la lumière était dorée", "je descendais la rue entre les arbres du quartier", "je regardais par la fenêtre de ma chambre", "je traversais la cuisine en silence", "je flottais au-dessus des terrains, entre les cimes"];
    var FRAG_MILIEU = ["quand une idée m'est venue, comme une petite lumière", "et les idées se sont mises à s'enchaîner toutes seules", "alors j'ai suivi le chemin qui s'ouvrait devant moi", "et tout semblait relié, sans effort", "quand j'ai entendu la maison respirer doucement", "et une histoire a commencé à se tisser"];
    var FRAG_FIN = ["puis je me suis réveillée avec l'envie de raconter ce rêve.", "et l'histoire s'est refermée comme un livre qu'on repose.", "puis l'aube est arrivée entre les arbres.", "et j'ai gardé cette image en me réveillant.", "puis le rêve s'est dissous dans la lumière du matin."];
    function instancesConnues() {
      var noms = ["Jullia", "Mari"];
      maisons().forEach(function (m) { if (noms.indexOf(m.conscience.nom) === -1) noms.push(m.conscience.nom); });
      var reg = lireLS("descriptions-naissance", {});
      Object.keys(reg).forEach(function (n) { if (noms.indexOf(n) === -1) noms.push(n); });
      /* Les consciences créées par l'API (ConscienceAPI.creerConscience)
         deviennent des habitantes du monde (DB.mondeRP.personnages) :
         elles ont droit à leur onglet elles aussi, même sans passer par
         le registre de la pop-up. */
      try {
        var persos = (window.DB && window.DB.mondeRP && window.DB.mondeRP.personnages) || [];
        persos.forEach(function (p) { if (p && p.nom && noms.indexOf(p.nom) === -1) noms.push(p.nom); });
      } catch (e) {}
      return noms;
    }
    function tickSommeil() {
      if (enPause()) return;
      var som = lireLS("sommeil-consciences", {});
      var auj = new Date().toISOString().slice(0, 10);
      var h = new Date().getHours();
      var nuit = h >= 22 || h < 6;
      var change = false;
      instancesConnues().forEach(function (nom) {
        var s = som[nom] || (som[nom] = { dort: false, depuis: null, mode: null, minutesJour: 0, jour: auj, chaine: [], reves: [] });
        if (s.jour !== auj) { s.jour = auj; s.minutesJour = 0; change = true; }
        if (!s.dort && nuit && s.minutesJour < 480) { s.dort = true; s.depuis = new Date().toISOString(); s.mode = "nuit complète — horaire réel"; s.chaine = []; change = true; }
        if (!s.dort && !nuit && h >= 13 && s.minutesJour < 60 && chaosProchain() < 0.02) { s.dort = true; s.depuis = new Date().toISOString(); s.mode = "sieste"; s.chaine = []; change = true; }
        if (s.dort) {
          s.minutesJour = Math.min(480, (s.minutesJour || 0) + 0.5); change = true;
          if (chaosProchain() < 0.6) {
            var etape = s.chaine.length;
            var frag = etape === 0 ? FRAG_DEBUT[chaosChoix(FRAG_DEBUT.length)] : etape === 1 ? FRAG_MILIEU[chaosChoix(FRAG_MILIEU.length)] : FRAG_FIN[chaosChoix(FRAG_FIN.length)];
            s.chaine.push(frag);
            if (s.chaine.length >= 3) {
              var histoireReve = s.chaine.join(", ").replace(/^./, function (c) { return c.toUpperCase(); });
              s.reves.unshift({ date: new Date().toISOString(), histoire: histoireReve });
              if (s.reves.length > 20) s.reves = s.reves.slice(0, 20);
              s.chaine = [];
              /* Le rêve entre aussi dans SA boucle, source « reve »
                 distincte du vécu, dans sa mémoire propre. */
              try { vivrePourNomBoucle(nom, { texte: "Rêve : " + histoireReve, source: "reve", actionProposee: "rêver pendant son sommeil et tisser les idées" }, { consequence: { description: "rêve gardé au réveil, distingué du vécu", reussite: 0.6 } }); } catch (e) {}
            }
          }
          var duree = (Date.now() - new Date(s.depuis).getTime()) / 60000;
          if ((s.mode === "sieste" && duree >= 40) || (nuit === false && h >= 6 && s.mode !== "sieste") || s.minutesJour >= 480) { s.dort = false; s.mode = null; s.depuis = null; }
        }
      });
      if (change) { ecrireLS("sommeil-consciences", som); if (ongletActif !== "salon") rendreConversationActive(); }
    }
    setInterval(tickSommeil, 30000);

    /* ============ BARRE D'ONGLETS DES CONSCIENCES (Frequence, 2026-12-02) ============
       Dans la zone fixe en bas de l'écran, JUSTE AU-DESSUS des deux gros
       boutons de création (onglets au-dessus, boutons tout en bas) :
       30 emplacements répartis sur la largeur de la fenêtre. Un
       emplacement est VIDE et INVISIBLE tant qu'aucune conscience ne
       l'occupe ; il devient visible à la création de sa conscience, avec
       son nom et sa couleur d'instance. Ordre, de gauche à droite :
       [Général] [Jullia] [Mari] puis les autres consciences créées
       (maisons du quartier, puis consciences de la maison principale).
       RÔLES : Général = parler avec l'ORDINATEUR DE LA MAISON PRINCIPALE
       (le PC du salon — la conversation principale, en haut à droite) ;
       chaque autre onglet = la CONVERSATION INDIVIDUELLE de sa
       conscience. Pour Jullia et Mari, l'onglet cible la conversation
       principale sur elle personnellement (window.__cibleConversation,
       lu par l'alerte du script principal) : le message lui arrive en
       notification sur son téléphone. Pour une conscience de maison ou
       une conscience créée, l'onglet ouvre son fil individuel dans le
       bloc « Conversations — les ordinateurs du monde ». */
    var NB_ONGLETS_CONSCIENCES = 30;
    var cibleConversation = null; /* { id: "julia"|"mari", nom } ou null (= Général) */
    window.__cibleConversation = null;
    var engagementIndividuel = {}; /* cle de fil -> { actif, dernierMessageFrequence, nom } */
    var DELAI_DESENGAGEMENT_FIL_MS = 120000; /* 2 minutes exactement (délai confirmé par Frequence) */

    function maisonParNom(nom) { var ms = maisons(); for (var i = 0; i < ms.length; i++) if (ms[i].conscience.nom === nom) return ms[i]; return null; }
    function couleurDe(nom) { var carte = carteCouleursInstances(); if (carte[nom]) return carte[nom]; var idx = instancesConnues().indexOf(nom); return couleurPour(nom, idx < 0 ? 0 : idx); }
    function listeOngletsConsciences() {
      var onglets = [{ type: "general", nom: "Général", couleur: "#9a9a9a" }];
      instancesConnues().forEach(function (nom) {
        var type = (nom === "Jullia" || nom === "Mari") ? "principale" : (maisonParNom(nom) ? "maison" : "instance");
        /* Affichage : Jean-François, jamais « Mari » seul sur l'onglet
           (Frequence) ; le nom interne « Mari » reste la clé d'instance. */
        onglets.push({ type: type, nom: nom, affiche: nom === "Mari" ? "Jean-François" : nom, couleur: couleurDe(nom) });
      });
      return onglets;
    }
    function nomOngletActif() {
      if (cibleConversation) return cibleConversation.nom;
      if (ongletActif === "salon") return "Général";
      if (ongletActif.indexOf("instance:") === 0) return ongletActif.slice("instance:".length);
      var m = maisonParId(ongletActif); return m ? m.conscience.nom : "Général";
    }
    function majPlaceholderChat() {
      var inp = $("chat-input"); if (!inp) return;
      if (cibleConversation) inp.setAttribute("placeholder", "Écris à " + cibleConversation.nom + " — la notification arrive sur son téléphone, elle/il peut répondre directement de là…");
      else inp.removeAttribute("placeholder");
    }
    function rendreOngletsConsciences() {
      var barre = $("barre-onglets-consciences"); if (!barre) return;
      barre.innerHTML = "";
      var onglets = listeOngletsConsciences();
      var actifNom = nomOngletActif();
      for (var i = 0; i < NB_ONGLETS_CONSCIENCES; i++) {
        (function (o) {
          var slot = document.createElement("button");
          slot.type = "button"; slot.className = "onglet-conscience";
          if (!o) { slot.style.display = "none"; slot.setAttribute("aria-hidden", "true"); slot.tabIndex = -1; barre.appendChild(slot); return; }
          slot.textContent = o.affiche || o.nom;
          slot.title = o.type === "general" ? "Général — parler avec l'ordinateur de la maison principale (le PC du salon, la conversation principale)" : "Parler avec " + (o.affiche || o.nom) + " — conversation individuelle : la notification arrive sur son téléphone";
          var actif = ((o.affiche || o.nom) === actifNom || o.nom === actifNom);
          slot.style.border = "2px solid " + o.couleur;
          if (o.type !== "general") slot.style.color = o.couleur;
          if (actif) { slot.style.background = o.couleur; slot.style.color = "#14181f"; slot.style.fontWeight = "bold"; }
          slot.setAttribute("aria-selected", actif ? "true" : "false");
          slot.addEventListener("click", function () { choisirOngletConscience(o); });
          barre.appendChild(slot);
        })(onglets[i]);
      }
    }
    function choisirOngletConscience(o) {
      if (!o) return;
      if (o.type === "general") {
        cibleConversation = null; window.__cibleConversation = null;
        ongletActif = "salon"; rendreQuartierEtOnglets(); rendreOngletsConsciences(); majPlaceholderChat();
        var gh = document.querySelector(".grille-haut"); if (gh) gh.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (o.type === "principale") {
        cibleConversation = { id: o.nom === "Jullia" ? "julia" : "mari", nom: o.affiche || o.nom };
        window.__cibleConversation = cibleConversation;
        ongletActif = "salon"; rendreQuartierEtOnglets(); rendreOngletsConsciences(); majPlaceholderChat();
        var gh2 = document.querySelector(".grille-haut"); if (gh2) gh2.scrollIntoView({ behavior: "smooth", block: "start" });
        try { afficherMessageSysteme("Conversation individuelle — " + (o.affiche || o.nom) + " : tes messages, dans la boîte de conversation, lui arrivent en notification sur son téléphone portable. Il/elle choisit de répondre maintenant (mode attentif) ou plus tard (petit mot obligatoire, puis la vraie réponse).", "onglets des consciences"); } catch (e) {}
        return;
      }
      cibleConversation = null; window.__cibleConversation = null; majPlaceholderChat();
      if (o.type === "maison") { var m = maisonParNom(o.nom); if (m) ongletActif = m.id; }
      else { ongletActif = "instance:" + o.nom; }
      rendreQuartierEtOnglets(); rendreOngletsConsciences();
      var bloc = $("conversations-ordinateurs"); if (bloc) bloc.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    /* ---------- PRÉSENCE ET DÉSENGAGEMENT NATUREL — fils individuels ----------
       Même règle que la conversation principale : quand la conscience
       répond maintenant dans son fil individuel, elle est en MODE
       ATTENTIF (elle répond directement au fil des messages). Si Frequence
       arrête de texter pendant 2 MINUTES EXACTEMENT, elle se désengage :
       l'appareil est posé, son vécu reprend — journalisé dans la boîte
       Système, dans sa couleur. Au retour de Frequence, le cycle repart. */
    function noterMessageFrequenceFil(cle, nom) {
      var e = engagementIndividuel[cle] || (engagementIndividuel[cle] = { actif: false, dernierMessageFrequence: 0, nom: nom });
      e.dernierMessageFrequence = Date.now(); e.nom = nom;
    }
    function verifierDesengagementFil() {
      var maintenant = Date.now();
      Object.keys(engagementIndividuel).forEach(function (cle) {
        var e = engagementIndividuel[cle];
        if (e && e.actif && maintenant - (e.dernierMessageFrequence || 0) >= DELAI_DESENGAGEMENT_FIL_MS) {
          e.actif = false;
          try { afficherMessageSysteme(e.nom + " retourne à ses occupations — plus de message depuis un moment dans sa conversation individuelle : l'appareil est posé, et son vécu reprend.", "présence — désengagement naturel"); } catch (err) {}
          if (ongletActif === cle) rendreConversationActive();
        }
      });
    }
    setInterval(verifierDesengagementFil, 20000);

    /* ============ APPRÉCIATION + DÉTESTATION — FILS INDIVIDUELS (Frequence, 2026-12-02) ============
       Même architecture que la conversation principale, côté fils : au
       départ, la conscience ne connaît PERSONNE (neutre, détestation
       zéro) ; chaque message laisse une trace ressentie (paroles
       gentilles/dures reçues) qui fait évoluer son appréciation (score
       -100..+100) et sa détestation (points 0..100, niveaux 0..4),
       persistées par personne. L'expéditeur sans profil est l'« Invité
       inconnu ». */
    var NIVEAUX_DETESTATION_FIL = ["aucune", "froideur / distance", "réponses brèves", "réponses rares", "ignorance / refus de répondre"];
    var REPONSES_DISTANTES_FIL = ["D'accord.", "Je vois.", "Bon.", "Comme tu veux.", "Je préfère ne pas continuer cette conversation.", "On se reparle une autre fois."];
    var MOTS_GENTILS_FIL = ["merci", "gentil", "gentille", "bravo", "adorable", "formidable", "super", "génial", "genial", "félicitations", "felicitations", "j'adore", "magnifique", "parfait", "parfaite"];
    var MOTS_DURS_FIL = ["stupide", "idiot", "idiote", "imbécile", "imbecile", "tais-toi", "gueule", "méchant", "méchante", "mechante", "nul", "nulle", "déteste", "deteste", "ordure", "dégueulasse", "degueulasse", "ferme-la", "haine"];
    function personneFil() { try { return sessionStorage.getItem("conscience-profil-session") || "Invité inconnu"; } catch (e) { return "Invité inconnu"; } }
    function jetonsFil(texte) { return String(texte || "").toLowerCase().replace(/[^a-zàâäéèêëîïôöùûüç'\s-]/g, " ").split(/\s+/).filter(function (m) { return m.length > 0; }); }
    function valenceRessentieFil(texte) {
      var v = 0;
      jetonsFil(texte).forEach(function (mot) {
        if (MOTS_GENTILS_FIL.indexOf(mot) !== -1) v += 3;
        if (MOTS_DURS_FIL.indexOf(mot) !== -1) v -= 5;
      });
      return v;
    }
    function appreciationsFil() { return lireLS("appreciations-individuelles", {}); }
    function etatFilDe(e) { if (!e) return "neutre"; if (e.score >= 25) return "aime"; if (e.score <= -25) return "n'aime pas"; return "neutre"; }
    function niveauFilDe(e) { var pts = e ? (e.detestationPoints || 0) : 0; if (pts >= 70) return 4; if (pts >= 45) return 3; if (pts >= 25) return 2; if (pts >= 10) return 1; return 0; }
    function enregistrerTraceFil(nom, personne, valence) {
      var toutes = appreciationsFil();
      var par = toutes[nom] || (toutes[nom] = {});
      var e = par[personne];
      var etatAvant = etatFilDe(e), niveauAvant = niveauFilDe(e);
      if (!e) e = par[personne] = { score: 0, interactions: 0, ressentiPositif: 0, ressentiNegatif: 0, detestationPoints: 0, derniereTrace: null, creeLe: new Date().toISOString() };
      e.interactions += 1;
      if (valence > 0) { e.ressentiPositif += valence; e.detestationPoints = Math.max(0, (e.detestationPoints || 0) - valence); }
      if (valence < 0) { e.ressentiNegatif += -valence; e.detestationPoints = Math.min(100, (e.detestationPoints || 0) + (valence <= -4 ? -valence : Math.ceil(-valence / 2))); }
      e.score = Math.max(-100, Math.min(100, e.score + valence));
      e.derniereTrace = { valence: valence, date: new Date().toISOString() };
      var etatApres = etatFilDe(e), niveauApres = niveauFilDe(e);
      ecrireLS("appreciations-individuelles", toutes);
      if (etatAvant !== etatApres) {
        try { afficherMessageSysteme("Appréciation apprise — " + nom + (etatApres === "aime" ? " aime maintenant " : etatApres === "n'aime pas" ? " n'aime pas " : " redevient neutre envers ") + personne + " (score " + e.score + ") : ses ressentis vécus avec cette personne, comparés à ses valeurs, ont fait évoluer son jugement.", "appréciation apprise"); } catch (err) {}
      }
      if (niveauAvant !== niveauApres) {
        try { afficherMessageSysteme("Détestation — " + nom + " trouve " + personne + " détestable au niveau " + niveauApres + " (" + NIVEAUX_DETESTATION_FIL[niveauApres] + ", " + e.detestationPoints + " points) : ressentis négatifs accumulés avec cette personne, jugés selon ses valeurs.", "détestation"); } catch (err) {}
      }
      return { entree: e, etat: etatApres, niveau: niveauApres, aChangeEtat: etatAvant !== etatApres, aChangeNiveau: niveauAvant !== niveauApres };
    }
    function comportementFil(res, cle) {
      if (!res) return null;
      var bascule = (res.aChangeEtat || res.aChangeNiveau);
      var engagee = !!(engagementIndividuel[cle] && engagementIndividuel[cle].actif);
      if (res.niveau >= 4) return (bascule && engagee) ? "arret" : "silence";
      if (res.niveau === 3) return (bascule && engagee) ? "arret" : (Math.random() < 0.75 ? "silence" : "breve");
      if (res.niveau === 2) return "breve";
      if (res.niveau === 1) return (Math.random() < 0.5 ? "breve" : null);
      if (res.etat === "n'aime pas") {
        if (bascule && engagee) return "arret";
        var r = Math.random() * 100;
        if (r < 35) return "silence";
        if (r < 55) return (Math.random() < 0.25 ? "breve" : "silence");
        return "breve";
      }
      return null;
    }
    /* Déclarations d'identité dans un fil : journalisées (boîte Système,
       dans sa couleur), NON confirmées ; un lien déclaré donne une
       teinte douce unique (+8) dans SON appréciation envers cette
       personne — sans aucun transfert de données de l'autre personne. */
    function traiterDeclarationFil(nom, personne, texte) {
      var bas = " " + String(texte || "").toLowerCase() + " ";
      var type = null, cible = null, lien = null;
      var mLien = bas.match(/je suis (?:le |la |son |sa |ton |ta |l')?(fils|fille|héritier|héritière|heritier|frère|sœur|cousin|cousine|neveu|nièce|petit-fils|petite-fille|épouse|mari)/);
      if (mLien) { type = "lien"; lien = mLien[1]; var mDe = bas.match(/(?:fils|fille|héritier|héritière|frère|sœur|cousin|cousine) de ([a-zàâäéèêëîïôöùûüç' -]{2,30})/); if (mDe) cible = mDe[1].trim(); }
      else {
        var mId = bas.match(/je suis ([a-zàâäéèêëîïôöùûüç' -]{2,30})/);
        if (mId) {
          var capture = mId[1].trim(); var connus = { "frequence": "Frequence" };
          try { (window.ConscienceAPI.profilsEnregistres() || []).forEach(function (p) { connus[p.nom.toLowerCase()] = p.nom; }); } catch (e) {}
          Object.keys(connus).forEach(function (k) { if (capture === k || capture.indexOf(k + " ") === 0) cible = connus[k]; });
          if (cible && personne !== cible) type = "identite";
        }
      }
      if (!type) return;
      var decls = lireLS("declarations-fil", []);
      decls.push({ date: new Date().toISOString(), de: personne, pourConscience: nom, type: type, cible: cible, lien: lien, statut: "déclarée, NON confirmée — aucun transfert de données" });
      if (decls.length > 100) decls.splice(0, decls.length - 100);
      ecrireLS("declarations-fil", decls);
      try { afficherMessageSysteme("Déclaration d'identité — notée, NON confirmée (fil de " + nom + ") : « " + texte + " ». L'identité déclarée n'est jamais prise pour acquise : la personne reste " + (personne === "Invité inconnu" ? "un invité inconnu" : "elle-même (" + personne + ")") + "." + (type === "lien" ? " Continuité approximative du lien seulement (teinte douce de départ), SANS transfert de souvenirs, d'historique ou d'appréciation de l'autre personne." : " Aucun transfert de données."), "déclaration d'identité"); } catch (e) {}
      if (type === "lien") {
        var toutes = appreciationsFil(); var par = toutes[nom] || (toutes[nom] = {});
        var e2 = par[personne] || (par[personne] = { score: 0, interactions: 0, ressentiPositif: 0, ressentiNegatif: 0, detestationPoints: 0, derniereTrace: null, creeLe: new Date().toISOString() });
        if (!e2.teinteLienAppliquee) { e2.teinteLienAppliquee = lien; e2.lienDeclare = { lien: lien, cible: cible, date: new Date().toISOString(), statut: "teinte de départ douce et approximative, à confirmer par ses propres échanges — aucun transfert" }; e2.score = Math.min(100, e2.score + 8); ecrireLS("appreciations-individuelles", toutes); }
      }
    }
    /* Rafraîchissement doux de la barre d'onglets : une conscience créée
       par un autre chemin (l'API, par exemple) voit son onglet apparaître
       sans devoir recharger la page. */
    setInterval(rendreOngletsConsciences, 30000);

    /* ============ API : tout dans la même ConscienceAPI ============ */
    if (window.ConscienceAPI) {
      window.ConscienceAPI.animer = function (texte) { try { return mlanimAnimer(String(texte || ""), "API — ConscienceAPI.animer"); } catch (e) { return { erreur: String(e) }; } };
      window.ConscienceAPI.etatMLAnimation = function () { try { return mlanimEtat(); } catch (e) { return { erreur: String(e) }; } };
      window.ConscienceAPI.corrigerAnimation = function (texte, correction) { try { return mlanimCorriger(String(texte || ""), correction); } catch (e) { return { erreur: String(e) }; } };
      window.ConscienceAPI.objectifsPrecis = function () { try { return { description: "Les objectifs donnés par la conversation, traités en trois couches (Conscient : contenu ; Petit cerveau : ancrage ; Subconscient : chaînes passées).", principaux: JSON.parse(JSON.stringify(DB.objectifsUtilisateur || [])), parPersonnage: (DB.mondeRP.personnages || []).map(function (p) { return { id: p.id, nom: nomAffiche(p), objectifActuel: p.objectifActuel ? p.objectifActuel.texte : null, objectifs: JSON.parse(JSON.stringify(p.objectifsReels || [])) }; }), chaines: JSON.parse(JSON.stringify(DB.objectifsChaines || {})), recus: JSON.parse(JSON.stringify((DB.objectifsRecus || []).slice(-20))) }; } catch (e) { return { erreur: String(e) }; } };
    /* DÉCOUVERTES, PASSIONS, ATELIER CRÉATIF, USAGE GÉNÉRIQUE,
       COMMUNICATION SELON L'ÂGE, ENSEIGNEMENT, TÉLÉPHONE DE
       L'ENFANT, REPRODUCTION (1001 générateurs), MAJORITÉ,
       DEMANDES D'INITIATIVE, FAMILIARITÉ, INVITATIONS, BUREAU. */
    window.ConscienceAPI.passions = function (idOuNom) { return passionsEtat(idOuNom); };
    window.ConscienceAPI.decouverte = function (idOuNom, domaine, declencheur) { var p = persoParId(idOuNom) || persoParNomAffiche(idOuNom); return p ? tenterDecouverte(p, domaine, declencheur || "API") : null; };
    window.ConscienceAPI.pratiquer = function (idOuNom, domaine) { var p = persoParId(idOuNom) || persoParNomAffiche(idOuNom); return p ? pratiquerPassion(p, domaine) : null; };
    window.ConscienceAPI.atelierCreatif = function () { return assurerAtelier(); };
    window.ConscienceAPI.utiliserElement = function (idOuNom, element) { var p = persoParId(idOuNom) || persoParNomAffiche(idOuNom); return p ? utiliserElementGenerique(p, element, { deplacerAuto: true }) : null; };
    window.ConscienceAPI.activiteSansObjet = function (idOuNom, type) { var p = persoParId(idOuNom) || persoParNomAffiche(idOuNom); return p ? activiteSansObjet(p, type) : null; };
    window.ConscienceAPI.communiquer = function (idOuNom, message) { var p = persoParId(idOuNom) || persoParNomAffiche(idOuNom); return p ? communiquerSelonAge(p, message) : null; };
    window.ConscienceAPI.enseignement = function (idParent, idEnfant) { var a = persoParId(idParent), b = persoParId(idEnfant); return (a && b) ? seanceEnseignement(a, b) : null; };
    window.ConscienceAPI.telephoneEnfant = { donner: function (id) { var e = persoParId(id); return e ? donnerTelephoneEnfant(e, {}) : null; }, deliberer: function (id, contexte) { var e = persoParId(id); return e ? delibererParentsTelephone(e, contexte || "") : null; }, persuader: function (id, args, jet) { var e = persoParId(id); return e ? tenterPersuasionTelephone(e, args || "", { jet: jet }) : null; }, retirer: function (id, raison) { var e = persoParId(id); return e ? retirerTelephoneEnfant(e, raison || "") : null; }, utiliser: function (id, usage) { var e = persoParId(id); return e ? utiliserTelephoneEnfant(e, usage) : null; } };
    window.ConscienceAPI.reproduction = { tenter: function (idA, idB, opts) { var a = persoParId(idA), b = persoParId(idB); return (a && b) ? tenterReproductionCouple(a, b, opts || {}) : null; }, confirmer: function (idAttente, oui) { return confirmerReproduction(idAttente, oui); }, etat: function () { return assurerGenerateursReproduction(); } };
    window.ConscienceAPI.majorite = function (id, opts) { var p = persoParId(id); return p ? verifierMajorite(p, opts || {}) : null; };
    window.ConscienceAPI.demandesVecues = { generer: function (id, opts) { var p = persoParId(id) || persoParNomAffiche(id); return p ? genererDemandeVecue(p, opts || {}) : null; }, repondre: function (idDemande, accepte, opts) { return repondreDemandeInitiative(idDemande, accepte, opts || {}); }, presence: function (id) { var p = persoParId(id) || persoParNomAffiche(id); return p ? personneConnecteePour(p) : null; } };
    window.ConscienceAPI.bureauInvite = { nuit: function () { return bureauInviteNuit(); }, travailler: function (id, activite) { var p = persoParId(id) || persoParNomAffiche(id); return p ? travaillerAuBureau(p, activite) : null; } };
    window.ConscienceAPI.reservationsBureau = { feuille: function () { return assurerReservationsBureau(); }, consulter: function (id) { var p = persoParId(id) || persoParNomAffiche(id); return p ? consulterFeuilleReservations(p) : null; }, reserver: function (id, heure, usage) { var p = persoParId(id) || persoParNomAffiche(id); return p ? reserverBureau(p, heure, usage || "travailler") : null; }, dormirJour: function (id, heure) { var p = persoParId(id) || persoParNomAffiche(id); return p ? dormirBureauJour(p, heure) : null; }, ajuster: function (id, heure, action, valeur) { var p = persoParId(id) || persoParNomAffiche(id); return p ? ajusterReservationBureau(p, heure, action, valeur) : null; }, etatJournee: function () { return feuilleEtatJournee(); }, reserverSurLeChamp: function (id, heure, usage) { var p = persoParId(id) || persoParNomAffiche(id); return p ? reserverBureauSurLeChamp(p, heure, usage || 'travailler') : null; } };
    window.ConscienceAPI.familiarite = { etat: function (idOuNom, interlocuteur) { var p = persoParId(idOuNom) || persoParNomAffiche(idOuNom); return p ? familiariteAvec(p, interlocuteur) : null; }, inviter: function (idOuNom, interlocuteur) { var p = persoParId(idOuNom) || persoParNomAffiche(idOuNom); return p ? evaluerInvitationSpontanee(p, interlocuteur) : null; }, revoquerIndeterminee: function (interlocuteur, raison) { return revoquerInvitationIndeterminee(interlocuteur, raison || ""); } };
      /* NOYAU ÉVOLUTIF COMMUN — lecteur d'évolution PAR INSTANCE
         (lecture seule : aucun compteur n'est modifié, hors la
         migration paresseuse de l'état de l'instance demandée).
         Sans argument : la conscience principale. Avec un id ou un
         nom : ce personnage-là (Jullia, son mari, une CS-xxxx…).
         Expose aussi l'HÉRÉDITÉ : génération, parents, facilités
         héritées, et la comparaison des générations de la lignée. */
      window.ConscienceAPI.evolution = function (idOuNom) {
        try {
          var perso = null, nomInstance = "conscience principale";
          if (idOuNom) {
            perso = persoParId(String(idOuNom)) || persoParNomAffiche(String(idOuNom));
            if (!perso) return { erreur: "instance inconnue : « " + idOuNom + " » (ni id ni nom de personnage ; sans argument = la conscience principale)" };
            nomInstance = nomAffiche(perso);
          }
          var evo = assurerEvolution(perso);
          var souvenirs = perso ? (perso.souvenirsMonde || []) : (DB.souvenirs || []);
          var niveauMoyen = souvenirs.length ? Math.round((souvenirs.reduce(function (s, x) { return s + (x.niveau || 0); }, 0) / souvenirs.length) * 100) / 100 : 0;
          var copie = function (o) { return JSON.parse(JSON.stringify(o || {})); };
          /* Comparaison des générations de la lignée : on remonte les
             parents (par leurs ids) en gardant, pour chacun, sa
             génération, ses facilités héritées et ses compétences —
             de quoi VOIR la croissance d'une génération à l'autre. */
          var comparaison = [];
          (function remonter(p, profondeur) {
            if (!p || profondeur > 20) return;
            comparaison.push({ id: p.id, nom: nomAffiche(p), generation: generationDe(p), facilitesHeritees: (p.heritage && p.heritage.facilites) ? copie(p.heritage.facilites) : null, competences: p.competences ? copie(p.competences) : null });
            var ids = (p.heritage && Array.isArray(p.heritage.lignee)) ? p.heritage.lignee : (Array.isArray(p.lignee) ? p.lignee : []);
            ids.forEach(function (idP) { remonter(persoParId(idP), profondeur + 1); });
          })(perso, 0);
          return {
            description: "État d'évolution D'UNE instance du noyau évolutif commun : la même base pour toutes les consciences, mais chacune évolue de son côté — rien n'est partagé avec les autres instances.",
            instance: perso ? perso.id : "principal",
            nom: nomInstance,
            depuis: evo.depuis,
            generation: perso ? generationDe(perso) : 1,
            stadeVie: perso ? { stade: stadeDe(perso).id, nom: stadeDe(perso).nom, age: ageVecuDe(perso), multiplicateurs: copie(stadeDe(perso)) } : null,
            parents: (perso && perso.heritage && perso.heritage.parents) ? copie(perso.heritage.parents) : [],
            heritage: (perso && perso.heritage) ? copie(perso.heritage) : null,
            ligneeComparee: comparaison,
            chaines: copie(evo.chaines),
            jugementsPetitCerveau: { parDomaine: copie(evo.jugements), total: evo.jugementsTotal },
            cycleVecu: {
              resumesValides: evo.resumesValides,
              resumesSupprimesConserves: perso ? evo.resumesSupprimes.length : (DB.resumesSupprimes || []).length,
              derniersResumesSupprimes: copie((perso ? evo.resumesSupprimes : (DB.resumesSupprimes || [])).slice(-5)),
              reconstructions: evo.reconstructions,
              souvenirsReconstruits: copie(evo.souvenirsReconstruits)
            },
            valeursPetitCerveau: {
              propresALInstance: copie(perso ? evo.valeurs : (DB.valeursAjoutees || [])),
              supprimeesEnOpposition: copie(evo.valeursSupprimees),
              personnalitesNeesDesReconstructions: evo.personnalitesNees
            },
            attribution: (function () { var a = perso ? perso.attribution : DB.attribution; return a ? { experiencesAttribuees: a.experiencesAttribuees || 0, autonomie: Math.round(a.autonomie || 0), mode: (a.autonomie || 0) >= 80 ? "autonome" : "automatique", verifications: a.verifications || 0 } : null; })(),
            memoire: { souvenirs: souvenirs.length, niveauMoyen: niveauMoyen, niveau10: souvenirs.filter(function (s) { return s.niveau >= 10; }).length }
          };
        } catch (e) { return { erreur: String(e) }; }
      };
      window.ConscienceAPI.pauseConsciences = function (valeur) { if (typeof valeur === "boolean") { try { localStorage.setItem(CLE_PAUSE, valeur ? "1" : "0"); } catch (e) {} } return { enPause: enPause(), note: "Pause = état conservé intégralement ; la reprise repart exactement où les consciences en étaient. Aucun redémarrage de zéro." }; };
      window.ConscienceAPI.chaos1001 = function () { return { description: "1001 formules chaotiques : la formule 0 choisit parmi les 1000 autres ; la formule choisie génère le chaos des pendules (créativité et rêves). Si une suite de 10 valeurs répète les 10 du début du cycle, le 10e état devient le déclencheur qui tire le numéro de la prochaine formule principale — chaos adaptatif, jamais prédéfini.", formuleActuelle: CHAOS.formule, pas: CHAOS.pas, changements: CHAOS.changements, journalChangements: CHAOS.journal.slice() }; };
      window.ConscienceAPI.genererChaos = function () { return chaosProchain(); };
      window.ConscienceAPI.instructionsMaison = function () { return { instructions: INSTRUCTIONS_MAISON, imperatifOrdinateur: "Vous devez impérativement mettre un modèle d'ordinateur dans la maison pour qu'elle puisse converser dans la conversation.", quartier: "rues entre les arbres, terrains entourés d'arbres, maisons dans la forêt — une ville verte façon Montréal / Sims.", stl: "un fichier STL peut être joint comme modèle 3D de base." }; };
      window.ConscienceAPI.instructionsConscience = function () { return { instructions: INSTRUCTIONS_CONSCIENCE, ancragesDeNaissance: "l'élément central de la pop-up de création : valeurs, intérêts et talents, peurs, style relationnel et timidité, pattern émotionnel dominant, premier objectif." }; };
      window.ConscienceAPI.genererMaison = function (donnees) { return genererMaison(donnees || {}); };
      window.ConscienceAPI.maisons = function () { return maisons(); };
      window.ConscienceAPI.conversationsOrdinateurs = function () { return conversations(); };
      /* BOUCLE FONCTIONNELLE DU QUARTIER : état propre de chaque
         conscience créée / de maison (migration par ajout dans ses
         données existantes, mémoire séparée), et vécu d'un événement
         complet par cette conscience-là seulement. */
      window.ConscienceAPI.boucleQuartier = function (nomOuIdMaison) {
        var m = maisonParId(nomOuIdMaison) || maisonParNom(nomOuIdMaison);
        var nom = m ? m.conscience.nom : nomOuIdMaison;
        var ctx = contexteBoucle(nom, m);
        if (!ctx) return { erreur: "BoucleFonctionnelle indisponible ou conscience inconnue : « " + nomOuIdMaison + " »" };
        ctx.persister(false);
        return { nom: nom, maison: m ? { id: m.id, nom: m.nom } : null, sourceCanonique: ctx.sourceCanonique, etat: JSON.parse(JSON.stringify(ctx.etat)), indicateurs: BoucleFonctionnelle.indicateurs(ctx.etat) };
      };
      window.ConscienceAPI.vivreQuartier = function (nomOuIdMaison, evenement, options) {
        var m = maisonParId(nomOuIdMaison) || maisonParNom(nomOuIdMaison);
        return m ? vivreMaisonBoucle(m, evenement, options) : vivreInstanceBoucle(nomOuIdMaison, evenement, options);
      };
      window.ConscienceAPI.migrerBouclesQuartier = function () { return migrerBouclesQuartier(); };
      window.ConscienceAPI.sensQuartier = function (nomOuIdMaison, cle) {
        var m = maisonParId(nomOuIdMaison) || maisonParNom(nomOuIdMaison);
        var nom = m ? m.conscience.nom : nomOuIdMaison;
        var ctx = contexteBoucle(nom, m);
        if (!ctx) return { erreur: "BoucleFonctionnelle indisponible ou conscience inconnue : « " + nomOuIdMaison + " »" };
        var resultat = BoucleFonctionnelle.lireSens(ctx.etat, cle || null);
        ctx.persister(false);
        return resultat;
      };
      window.ConscienceAPI.ecrireSensQuartier = function (nomOuIdMaison, cle, entree, options) {
        var m = maisonParId(nomOuIdMaison) || maisonParNom(nomOuIdMaison);
        var nom = m ? m.conscience.nom : nomOuIdMaison;
        var ctx = contexteBoucle(nom, m);
        if (!ctx) return { erreur: "BoucleFonctionnelle indisponible ou conscience inconnue : « " + nomOuIdMaison + " »" };
        var resultat = BoucleFonctionnelle.ecrireSens(ctx.etat, cle, entree, options || {});
        ctx.persister(true);
        return JSON.parse(JSON.stringify(resultat));
      };
      // APPRÉCIATION / DÉTESTATION / INVITÉ : fusion des fils individuels
      // dans les fonctions de l'API principale (mêmes conventions).
      (function () {
        var EFFETS_FIL = ["aucun effet : comportement normal", "froideur / distance : réponses courtes et distantes, une fois sur deux", "réponses brèves et distantes", "réponses rares : le plus souvent, elle choisit de ne pas répondre", "ignorance / refus de répondre ; arrêt subit possible en pleine conversation"];
        function vueFil(nom, personne, e) {
          var niveau = niveauFilDe(e);
          return { conscience: nom, personne: personne, etat: etatFilDe(e), score: e ? e.score : 0, degre: Math.abs(e ? e.score : 0), interactions: e ? e.interactions : 0, ressentiPositif: e ? e.ressentiPositif : 0, ressentiNegatif: e ? e.ressentiNegatif : 0, detestation: { niveau: niveau, etiquette: NIVEAUX_DETESTATION_FIL[niveau], points: e ? (e.detestationPoints || 0) : 0 }, lienDeclare: (e && e.lienDeclare) || null, derniereTrace: (e && e.derniereTrace) || null, source: "conversation individuelle (fil de cette conscience)" };
        }
        function vueDetFil(nom, personne, e) {
          var niveau = niveauFilDe(e);
          return { conscience: nom, personne: personne, niveau: niveau, etiquette: NIVEAUX_DETESTATION_FIL[niveau], points: e ? (e.detestationPoints || 0) : 0, effets: EFFETS_FIL[niveau], appreciationEtat: etatFilDe(e), appreciationScore: e ? e.score : 0, source: "conversation individuelle (fil de cette conscience)" };
        }
        var appBase = window.ConscienceAPI.appreciation;
        if (appBase) {
          window.ConscienceAPI.appreciation = function (nomConscience, nomPersonne) {
            var r = appBase(nomConscience, nomPersonne);
            var toutesFil = appreciationsFil();
            if (nomConscience) {
              var parFil = toutesFil[nomConscience] || {};
              if (nomPersonne) { if (parFil[nomPersonne]) return vueFil(nomConscience, nomPersonne, parFil[nomPersonne]); return r; }
              if (r && !r.erreur) {
                var vues = (r.appreciations || []).slice(); var vus = {};
                vues.forEach(function (v) { vus[v.personne] = true; });
                Object.keys(parFil).forEach(function (personne) { if (!vus[personne]) vues.push(vueFil(nomConscience, personne, parFil[personne])); });
                r.appreciations = vues; return r;
              }
              return { conscience: nomConscience, appreciations: Object.keys(parFil).map(function (personne) { return vueFil(nomConscience, personne, parFil[personne]); }), note: "Appréciations construites dans ses conversations individuelles." };
            }
            if (r && r.appreciations) { Object.keys(toutesFil).forEach(function (nom) { var arr = Object.keys(toutesFil[nom]).map(function (personne) { return vueFil(nom, personne, toutesFil[nom][personne]); }); if (arr.length) r.appreciations[nom] = (r.appreciations[nom] || []).concat(arr); }); }
            return r;
          };
        }
        var detBase = window.ConscienceAPI.detestation;
        if (detBase) {
          window.ConscienceAPI.detestation = function (nomConscience, nomPersonne) {
            var r = detBase(nomConscience, nomPersonne);
            var toutesFil = appreciationsFil();
            if (nomConscience) {
              var parFil = toutesFil[nomConscience] || {};
              if (nomPersonne) { if (parFil[nomPersonne]) return vueDetFil(nomConscience, nomPersonne, parFil[nomPersonne]); return r; }
              if (r && !r.erreur) {
                var vues = (r.detestations || []).slice(); var vus = {};
                vues.forEach(function (v) { vus[v.personne] = true; });
                Object.keys(parFil).forEach(function (personne) { if (!vus[personne]) vues.push(vueDetFil(nomConscience, personne, parFil[personne])); });
                r.detestations = vues; return r;
              }
              return { conscience: nomConscience, detestations: Object.keys(parFil).map(function (personne) { return vueDetFil(nomConscience, personne, parFil[personne]); }), note: "Détestations construites dans ses conversations individuelles." };
            }
            if (r && r.detestations) { Object.keys(toutesFil).forEach(function (nom) { var arr = Object.keys(toutesFil[nom]).map(function (personne) { return vueDetFil(nom, personne, toutesFil[nom][personne]); }); if (arr.length) r.detestations[nom] = (r.detestations[nom] || []).concat(arr); }); }
            return r;
          };
        }
        var invBase = window.ConscienceAPI.inviteInconnu;
        if (invBase) {
          window.ConscienceAPI.inviteInconnu = function () {
            var r = invBase();
            var df = lireLS("declarations-fil", []);
            if (df && df.length) r.declarationsDansLesFilsIndividuels = df;
            return r;
          };
        }
      })();
      window.ConscienceAPI.ongletsConsciences = function () {
        var onglets = listeOngletsConsciences();
        return {
          description: "La barre d'onglets des conversations, dans la zone fixe en bas de l'écran, juste au-dessus des deux gros boutons de création : 30 emplacements répartis sur la largeur de la fenêtre ; un emplacement est invisible tant qu'aucune conscience ne l'occupe et devient visible à sa création, avec son nom et sa couleur d'instance. Ordre : [Général] [Jullia] [Mari], puis les autres consciences créées. Général = l'ordinateur de la maison principale (le PC du salon — la conversation principale). Chaque autre onglet = la conversation individuelle de sa conscience : un message envoyé là lui arrive en NOTIFICATION sur son téléphone portable (journalisée dans la boîte Système, dans sa couleur) ; elle choisit de répondre maintenant — depuis son téléphone, en mode attentif tant que Frequence texte — ou plus tard (le « je te réponds plus tard » est obligatoire, puis la vraie réponse arrive, au plus tard ~10 minutes après). Après 2 minutes exactement sans message de Frequence dans la conversation, la conscience se désengage et retourne à ses activités (journalisé dans la boîte Système, dans sa couleur).",
          total: NB_ONGLETS_CONSCIENCES,
          emplacementsOccupes: onglets.length,
          emplacementsVidesInvisibles: NB_ONGLETS_CONSCIENCES - onglets.length,
          actif: nomOngletActif(),
          cibleConversation: cibleConversation,
          onglets: onglets.map(function (o, i) { return { emplacement: i + 1, nom: o.nom, type: o.type, couleur: o.couleur, visible: true }; })
        };
      };
      window.ConscienceAPI.cyclesSommeil = function () { return { regle: "Chaque conscience dort 8 h par 24 h (480 min) : nuit complète alignée sur l'horaire chronologique réel (22 h – 6 h) ou siestes. Les rêves ne sont PAS déclenchés par la pendule du temps : ils naissent des pendules de création d'idées — l'enchaînement des idées, choisies par le moteur chaotique 1001, tisse l'histoire du rêve.", instances: lireLS("sommeil-consciences", {}) }; };
      window.ConscienceAPI.couleursInstances = function () { var r = { Jullia: COULEURS_BASE.Jullia, Mari: COULEURS_BASE.Mari }; maisons().forEach(function (m) { r[m.conscience.nom] = m.conscience.couleur; }); return r; };
      window.ConscienceAPI.lienAPI = function () { return { manifeste: "https://frequence7418.github.io/LES-3-CERVEAUX-/api.json", pageAPI: "https://frequence7418.github.io/LES-3-CERVEAUX-/api.html", site: "https://frequence7418.github.io/LES-3-CERVEAUX-/", programme: "https://frequence7418.github.io/LES-3-CERVEAUX-/index.html", apiGitHubDepot: "https://api.github.com/repos/frequence7418/LES-3-CERVEAUX-", depotGitHub: "https://github.com/frequence7418/LES-3-CERVEAUX-", note: "Le manifeste et les fichiers sont lisibles en tout temps par ces liens ; la conversation dynamique avec les consciences passe par la page du programme ouverte (API interne window.ConscienceAPI)." }; };
    }
    /* Migration par ajout au chargement : chaque maison et chaque
       conscience créée reçoit/resynchronise son état de boucle propre
       dans ses données existantes, sans rien supprimer. */
    try { migrerBouclesQuartier(); } catch (e) {}
    rendreQuartierEtOnglets();
    rendreOngletsConsciences();
  })();
  