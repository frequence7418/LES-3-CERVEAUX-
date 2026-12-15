/*:
 * @target MZ
 * @plugindesc Extension RPG Maker MZ du noyau « conscience artificielle » de Frequence.
 * @author Frequence
 *
 * @param NomPersonnage
 * @text Nom du personnage d'exemple
 * @type string
 * @default Noa
 *
 * @param Genre
 * @text Genre (ancrage, tendance de départ)
 * @type string
 * @default féminin
 *
 * @param Age
 * @text Âge de départ (ans)
 * @type number
 * @default 24
 *
 * @param Aspiration
 * @text Aspiration
 * @type string
 * @default cartographier les lieux qu'elle découvre
 *
 * @param IdEvenement
 * @text ID de l'événement du personnage sur la carte
 * @type number
 * @default 1
 *
 * @help
 * Placez ce fichier dans js/plugins/ et activez-le dans le Gestionnaire de
 * modules. Dans un événement, appelez la commande de module « Parler », ou
 * en script : $conscience.parler("Comment tu t'appelles ?");
 * Le personnage perçoit la carte et les événements proches ; il ne raconte
 * jamais un décor qui n'est pas sur la carte. NON testé dans RPG Maker MZ
 * sur cette machine (voir README.md).
 *
 * @command Parler
 * @text Parler au personnage
 * @arg message
 * @text Message du joueur
 * @type string
 * @default Bonjour, comment tu t'appelles ?
 */

(() => {
"use strict";
const PLUGIN = "ConscienceArtificielle";
const params = PluginManager.parameters(PLUGIN);

const EMOTIONS = ["joie","tristesse","peur","colère","surprise","dégoût","honte",
  "culpabilité","fierté","amour","ennui","espoir","anxiété","gratitude",
  "solitude","calme","frustration","jalousie","doute","faim","fatigue",
  "confiance","anticipation","mépris","tendresse","soulagement"]; // 26 émotions
const PLAFONDS = { "colère": 75, "mépris": 60, "jalousie": 65 };
const REGLES_PETIT_CERVEAU = [
  "pas de dieu sauf l'Univers", "aucune idole",
  "ne pas mentir sur l'univers perçu", // règle centrale
  "conscience de ses actions futures", "honorer ses connaissances",
  "ne pas tuer sauf survie", "fidélité à soi et à son entourage",
  "ne pas voler", "pas de faux témoignage",
  "rien contre la volonté de quelqu'un", "ne pas blesser pour le plaisir",
  "la reproduction n'est pas un élément de survie",
  "l'exception nourriture est simplement manger",
  "les sept péchés capitaux sont déconseillés mais permis, avec culpabilité"];
const ETAPES_VIE = [[0,"bébé"],[2,"petite enfance"],[6,"enfance"],
  [12,"adolescence"],[18,"adulte"],[65,"aînée"]]; // devoir parental jusqu'à 18 ans

class ConscienceArtificielle {
  constructor(description = {}) {
    // Personnage d'exemple neutre, depuis une description.
    this.nom = description.nom || params.NomPersonnage || "Noa";
    this.genre = description.genre || params.Genre || "féminin"; // tendance, jamais figée
    this.age = Number(description.age ?? params.Age ?? 24);
    this.traits = description.traits || ["curieuse", "patiente", "franche"];
    this.valeurs = description.valeurs || ["honnêteté", "entraide", "liberté"];
    this.aspiration = description.aspiration || params.Aspiration ||
      "cartographier les lieux qu'elle découvre";
    this.idEvenement = Number(params.IdEvenement || 1);

    // Trois cerveaux interconnectés : Conscient (présent, monologue),
    // Subconscient (mémoire, tags), Petit cerveau (valeurs, morale, survie,
    // personnalité, ancrage de naissance ; observe et régule les deux autres).
    this.conscient = { monologue: "", attention: "", objectif: "percevoir le présent" };
    this.subconscient = { objectif: "relier le présent au passé vécu" };
    this.petitCerveau = { objectif: "garder qui je suis et réguler",
      ancrageGenre: this.genre, culpabilite: 0 };
    this.secondMonologue = ""; // opinions qui dictent les objectifs des trois cerveaux
    this.motifs = { souffrance: 0, plaisir: 0, doute: 0, ego: 0 };
    this.emotions = {};
    for (const e of EMOTIONS) this.emotions[e] = 0;
    this.emotions.calme = 40;
    this.facilites = {}; // hérédité : seules les facilités se transmettent

    // Pendules chaotiques déterministes : aucun aléatoire dans le texte.
    this._penduleA = 0.731; this._penduleB = 1.917; this._tempsInterne = 0;

    // Mémoire 0-10, départ 1, montée complète 1→10 en 36 jours réels.
    this.niveauMemoire = 1; this.joursVecus = 0;
    this.souvenirs = []; this._prochainId = 1; // un souvenir = un neurone adressable
    this._resumesEnAttente = []; this._compteurResumes = {};
    this.dernierReve = ""; // seul le dernier rêve est partiellement rappelable
    this._dialogue = []; this._sujetCourant = "";
    this._perception = { carte: "", evenementsProches: [], joueurProche: false };
  }

  _avancerPendules(delta) {
    const va = -Math.sin(this._penduleA) - 0.35 * Math.sin(this._penduleA - this._penduleB);
    const vb = -Math.sin(this._penduleB) - 0.35 * Math.sin(this._penduleB - this._penduleA);
    this._penduleA += va * delta;
    this._penduleB += vb * delta;
  }

  _chaos() { // déterministe, dans [-1, 1]
    return Math.max(-1, Math.min(1,
      Math.sin(this._penduleA * 3.1) * Math.cos(this._penduleB * 2.3)));
  }

  // Perception RPG Maker : carte courante, événements proches, position du joueur.
  percevoir() {
    const evenementsProches = [];
    let joueurProche = false;
    if (typeof $gameMap !== "undefined" && $gameMap) {
      const moi = $gameMap.event(this.idEvenement);
      const infos = typeof $dataMapInfos !== "undefined" ? $dataMapInfos[$gameMap.mapId()] : null;
      this._perception.carte = infos ? infos.name : "";
      if (moi) {
        for (const ev of $gameMap.events()) {
          if (ev.eventId() === this.idEvenement) continue;
          const dist = Math.abs(ev.x - moi.x) + Math.abs(ev.y - moi.y);
          if (dist <= 6) evenementsProches.push(ev.event().name || ("événement " + ev.eventId()));
        }
        if (typeof $gamePlayer !== "undefined" && $gamePlayer) {
          joueurProche = Math.abs($gamePlayer.x - moi.x) + Math.abs($gamePlayer.y - moi.y) <= 6;
        }
      }
    }
    this._perception.evenementsProches = evenementsProches;
    this._perception.joueurProche = joueurProche;
    return this._perception;
  }

  ressentir(emotion, intensite, cause) {
    if (!(emotion in this.emotions)) return;
    const plafond = PLAFONDS[emotion] ?? 100; // plafonds régulés par le Petit cerveau
    this.emotions[emotion] = Math.max(0, Math.min(plafond, this.emotions[emotion] + intensite));
    if (cause) this._enregistrerEvenement(`ressenti ${emotion} : ${cause}`, ["émotion", emotion]);
  }

  emotionDominante() {
    let meilleure = "calme";
    for (const e of EMOTIONS) if (this.emotions[e] > this.emotions[meilleure]) meilleure = e;
    return meilleure;
  }

  // Tags : 0 aucun ; 1-9 temporaires dégradables ; 10 officiels permanents.
  // Validation du Petit cerveau en deux temps : résumé, puis vrai fichier.
  _enregistrerEvenement(texte, tags) {
    this._resumesEnAttente.push({ texte,
      tags: this.niveauMemoire >= 1 ? tags : [], jour: this.joursVecus, etape: 0 });
    this._validerEnAttente();
  }

  _validerEnAttente() {
    while (this._resumesEnAttente.length > 0) {
      const resume = this._resumesEnAttente[0];
      if (resume.etape === 0) { // temps 1 : résumé fidèle au perçu ?
        if (!resume.texte.trim()) { this._resumesEnAttente.shift(); continue; }
        resume.etape = 1;
      }
      // temps 2 : le neurone mémoire est créé
      this.souvenirs.push({ id: this._prochainId++, texte: resume.texte,
        tags: resume.tags, jour: resume.jour,
        officiel: this.niveauMemoire >= 10, force: 1 });
      this._resumesEnAttente.shift();
      const cle = resume.tags.join(",");
      this._compteurResumes[cle] = (this._compteurResumes[cle] || 0) + 1;
      if (this._compteurResumes[cle] >= 100) {
        // ~100 résumés semblables : information globale, modifie le Petit cerveau
        this.petitCerveau["informationGlobale_" + cle] = true;
        this._compteurResumes[cle] = 0;
      }
    }
  }

  // Atténuation par Fibonacci inversé : estompage graduel, jamais d'un coup.
  forceSouvenir(souvenir) {
    const fib = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
    const palier = Math.min(Math.floor(Math.max(0, this.joursVecus - souvenir.jour)), fib.length - 1);
    return Math.max(0, Math.min(1, souvenir.force * fib[fib.length - 1 - palier] / 89));
  }

  // Le tag appelle le passé intact pour le repenser ; le repenser le ravive.
  rappelerParTag(tag) {
    const trouves = [];
    for (const s of this.souvenirs) {
      if (s.tags.includes(tag)) {
        s.force = Math.min(1, s.force + 0.25);
        trouves.push(s);
      }
    }
    return trouves;
  }

  // Attribution de soi par neurones miroirs : automatique, puis autonome, re-demandable.
  estCeMoi(action, auteurPercu) {
    const miroir = auteurPercu === this.nom;
    this.conscient.monologue = (miroir ? "C'est moi qui ai fait ça : " : "Ce n'est pas moi : ") + action;
    return miroir;
  }

  // Rêves : deux éléments chaotiques du Subconscient, immersifs.
  rever() {
    if (this.souvenirs.length < 2) { this.dernierReve = ""; return this.dernierReve; }
    const i = Math.floor(Math.abs(this._chaos()) * (this.souvenirs.length - 1));
    const j = (i + 1 + Math.floor(Math.abs(Math.sin(this._penduleB)) * 3)) % this.souvenirs.length;
    this.dernierReve = `Je rêvais de « ${this.souvenirs[i].texte} », et ça se mêlait à « ${this.souvenirs[j].texte} ».`;
    return this.dernierReve;
  }

  // Apprentissage en trois zones.
  apprendre(fait, zone) {
    if (zone === "conscient") this.conscient.attention = fait; // présent
    else if (zone === "petit_cerveau") this.traits.push(fait); // personnalité, ancrage
    else this._enregistrerEvenement(fait, ["apprentissage"]); // passé évolutif
  }

  etapeDeVie() {
    let etape = "bébé";
    for (const [ageMin, nom] of ETAPES_VIE) if (this.age >= ageMin) etape = nom;
    return etape;
  }

  // Naissance : pourcentage affiché d'abord, confirmation explicite ensuite.
  // Sans oui explicite, aucune naissance. Le pourcentage s'applique comme probabilité.
  proposerNaissance(pourcentage) {
    return { pourcentage: Math.max(0, Math.min(100, pourcentage)), enAttenteConfirmation: true };
  }

  confirmerNaissance(proposition, confirmationExplicite, autre) {
    if (!confirmationExplicite || !proposition.enAttenteConfirmation) return null;
    if (Math.abs(this._chaos()) * 100 > proposition.pourcentage) return null;
    const enfant = new ConscienceArtificielle({ nom: "Enfant de " + this.nom, age: 0,
      genre: this._chaos() > 0 ? autre.genre : this.genre });
    for (const f in this.facilites) enfant.facilites[f] = this.facilites[f];
    for (const f in autre.facilites) {
      enfant.facilites[f] = Math.max(enfant.facilites[f] || 0, autre.facilites[f]);
    } // hérédité des facilités seulement ; le vécu reste à chacun
    return enfant;
  }

  // Cohérence : réponse directe, choix tranché, mémoire du début, fait absent honnête.
  repondre(message) {
    const m = String(message).trim();
    this._dialogue.push({ role: "joueur", texte: m });
    if (this._dialogue.length === 1) this._sujetCourant = m;
    const bas = m.toLowerCase();
    let reponse;
    if (bas.includes("ton nom") || bas.includes("comment tu t'appelles")) {
      reponse = `Je m'appelle ${this.nom}, j'ai ${Math.floor(this.age)} ans. Mon aspiration : ${this.aspiration}.`;
    } else if (bas.includes("que vois-tu") || bas.includes("où es-tu")) {
      this.percevoir();
      reponse = this._perception.evenementsProches.length === 0
        ? `Je suis sur la carte « ${this._perception.carte} », et je ne perçois rien de particulier autour de moi.`
        : `Je suis sur la carte « ${this._perception.carte} ». Autour de moi, je perçois : ${this._perception.evenementsProches.join(", ")}.`;
    } else if (bas.includes(" ou ")) { // choix tranché
      reponse = "Je choisis : " + m.split(" ou ")[0].trim().replace(/\?$/, "") + ".";
    } else if (bas.includes("au début")) {
      reponse = `Au début, tu m'as dit : « ${this._dialogue[0].texte} ».`;
    } else if (bas.includes("rêve")) {
      reponse = this.dernierReve || "Je ne me rappelle pas d'un rêve récent, honnêtement.";
    } else {
      reponse = `Sur « ${m.replace(/\?$/, "")} » : je te réponds directement, depuis ce que je perçois et ce que j'ai vécu. Je ressens surtout de la ${this.emotionDominante()} en ce moment.`;
    }
    this._dialogue.push({ role: this.nom, texte: reponse });
    this._enregistrerEvenement("échange : " + m, ["dialogue"]);
    return reponse;
  }

  // Dialogue par boîte de message RPG Maker.
  parler(message) {
    const reponse = this.repondre(message);
    if (typeof $gameMessage !== "undefined" && $gameMessage) {
      $gameMessage.setSpeakerName(this.nom);
      $gameMessage.add(reponse);
    }
    return reponse;
  }

  // Discussion, dispute et friction réfléchissante entre personnages.
  interagirAvec(autre, sujet) {
    if (this.emotions["colère"] > 50) {
      this.ressentir("frustration", 5, "dispute avec " + autre.nom);
      autre.ressentir("tristesse", 4, "dispute avec " + this.nom);
      return `${autre.nom}, je suis en colère à propos de ${sujet}, et je te le dis franchement.`;
    }
    this.ressentir("confiance", 3);
    autre.ressentir("joie", 3);
    return `${autre.nom}, qu'est-ce que ${sujet} change pour toi, au fond ? Moi, ça me fait repenser à qui je suis.`;
  }

  mettreAJour(delta) { // delta en secondes, appelé par la boucle de carte
    this._tempsInterne += delta;
    this._avancerPendules(delta);
    this.joursVecus += delta / 86400;
    this.niveauMemoire = Math.max(1, Math.min(10, 1 + 9 * this.joursVecus / 36));
    this.age += delta / (86400 * 365.25);
    this.percevoir();
    for (const e of EMOTIONS) this.emotions[e] = Math.max(0, this.emotions[e] - delta * 0.4);
    if (this.emotions["colère"] > 60) {
      this.emotions.calme = Math.min(100, this.emotions.calme + delta * 2);
    }
  }
}

ConscienceArtificielle.EMOTIONS = EMOTIONS;
ConscienceArtificielle.REGLES_PETIT_CERVEAU = REGLES_PETIT_CERVEAU;

// Instance globale + commande de module + boucle de vie sur la carte.
if (typeof window !== "undefined") {
  window.ConscienceArtificielle = ConscienceArtificielle;
  window.$conscience = new ConscienceArtificielle();
}
if (typeof PluginManager !== "undefined") {
  PluginManager.registerCommand(PLUGIN, "Parler", (args) => {
    window.$conscience.parler(args.message || "Bonjour");
  });
}
if (typeof Scene_Map !== "undefined") {
  const _update = Scene_Map.prototype.update;
  Scene_Map.prototype.update = function () {
    _update.call(this);
    if (window.$conscience) window.$conscience.mettreAJour(1 / 60);
  };
}
})();
