#!/usr/bin/env node
// Extension serveur / API — branchée sur la boucle fonctionnelle.
//
// Code pur, sans bibliothèque externe. Seul import : `node:http`,
// primitive inévitable pour écouter un port TCP en Node (intégration
// hôte minimale). Le noyau et le moteur sont importés en ESM direct,
// sans `node:module`.
//
//   node serveur.mjs [port]        (défaut 8787, 0 = port éphémère)
//
// Routes boucle (une conscience servie, état en mémoire) :
//   GET  /etat         résumé historique + indicateurs de boucle
//   GET  /indicateurs  indicateurs honnêtes, sans pourcentage
//   GET  /exporter     paquet d'état exact {format, version, sommeControle, etat}
//   POST /vivre        {texte, source?, capteurs?, action?, consequence?}
//   POST /imaginer     {texte}            source « imagine »
//   POST /recevoir     {texte}            source « information-recue »
//   POST /rever        {}                 rêve tissé du vécu, source « reve »
//   POST /consolider   {}                 consolidation mémoire
//   POST /temps        {jours}            rattrapage (sommeil/rêves inclus)
//   POST /avatar       {humeur?, posture?, etat?, lieu?}  avatar petit cerveau
//   POST /parler       {message}          réponse + cycle de boucle
//   GET  /sens         les 30 sens + alias herite + couverture 30/30
//   POST /sens         {cle, valeur|entree, source?} ecrit un sens, effets reels
//   POST /importer     {paquet}           restaure l'état exact (somme vérifiée)
// Routes historiques conservées : POST /percevoir, POST /emotion.
//
// Chaque événement ferme la boucle : perception → ressenti → monde
// virtuel (zones mémoire/projection/miroir) → monologue → objectif →
// action → conséquence → enregistrement (source distinguée) → adaptation.
// Personnage d'exemple clairement fictif. Aucune authentification, aucune
// persistance disque : à l'hôte d'ajouter sauvegarde et sécurité avant
// toute exposition publique.
import { createServer } from "node:http";
import noyau from "../../noyau-conscience.js";
import boucle from "../../../boucle-fonctionnelle.js";

const conscience = new noyau.Conscience({
  nom: "Nova Démo",
  genre: "femme",
  age: 29,
  traits: ["curieuse", "patiente", "franche"],
  valeurs: ["honnêteté", "entraide"],
  aspiration: "comprendre son environnement",
  environnement: { lieu: "un atelier de démonstration" }
});

function repondreJson(res, code, objet) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(objet));
}

function lireCorps(req) {
  return new Promise((resolve, reject) => {
    let donnees = "";
    req.on("data", (morceau) => {
      donnees += morceau;
      if (donnees.length > 2_000_000) { reject(new Error("corps trop grand")); req.destroy(); }
    });
    req.on("end", () => {
      if (!donnees) return resolve({});
      try { resolve(JSON.parse(donnees)); }
      catch { reject(new Error("JSON invalide")); }
    });
    req.on("error", reject);
  });
}

// Chemin sans `node:url` ni URL globale : comparaison de chaînes.
function cheminDe(urlBrute) {
  const sansRequete = String(urlBrute || "/").split("?")[0];
  return sansRequete.length > 1 && sansRequete.endsWith("/")
    ? sansRequete.slice(0, -1) : sansRequete;
}

function texteRequis(corps, champ) {
  const valeur = corps && (corps[champ] ?? corps.texte ?? corps.message ?? corps.fait);
  return typeof valeur === "string" && valeur.trim() ? valeur : null;
}

const serveur = createServer(async (req, res) => {
  const chemin = cheminDe(req.url);
  try {
    if (req.method === "GET" && chemin === "/etat") {
      return repondreJson(res, 200, {
        resume: conscience.resumeEtat(),
        indicateurs: conscience.indicateursBoucle()
      });
    }
    if (req.method === "GET" && chemin === "/indicateurs") {
      return repondreJson(res, 200, conscience.indicateursBoucle());
    }
    if (req.method === "GET" && chemin === "/sens") {
      return repondreJson(res, 200, conscience.lireSens());
    }
    if (req.method === "GET" && chemin === "/exporter") {
      return repondreJson(res, 200, JSON.parse(conscience.exporterEtatBoucle()));
    }
    if (req.method !== "POST") {
      return repondreJson(res, 404, { erreur: "route inconnue", chemin });
    }
    const corps = await lireCorps(req);

    if (chemin === "/vivre") {
      const texte = texteRequis(corps, "texte");
      if (!texte) return repondreJson(res, 400, { erreur: "texte manquant" });
      const cycle = conscience.vivre({
        texte,
        source: corps.source || "vecu",
        capteurs: corps.capteurs || {},
        lieu: corps.lieu,
        interlocuteur: corps.interlocuteur,
        actionProposee: corps.action || corps.actionProposee,
        consequence: corps.consequence
      });
      return repondreJson(res, 200, { cycle, indicateurs: conscience.indicateursBoucle() });
    }
    if (chemin === "/imaginer" || chemin === "/recevoir") {
      const texte = texteRequis(corps, "texte");
      if (!texte) return repondreJson(res, 400, { erreur: "texte manquant" });
      const cycle = chemin === "/imaginer"
        ? conscience.imaginer(texte)
        : conscience.recevoirInformation(texte);
      return repondreJson(res, 200, { cycle, indicateurs: conscience.indicateursBoucle() });
    }
    if (chemin === "/rever") {
      const resultat = conscience.reverBoucle();
      return repondreJson(res, 200, { ...resultat, indicateurs: conscience.indicateursBoucle() });
    }
    if (chemin === "/consolider") {
      const consolidation = boucle.consolider(conscience.boucleEtat, {});
      return repondreJson(res, 200, { consolidation, indicateurs: conscience.indicateursBoucle() });
    }
    if (chemin === "/temps") {
      const jours = Number(corps.jours);
      if (!Number.isFinite(jours) || jours < 0) {
        return repondreJson(res, 400, { erreur: "jours doit être un nombre >= 0" });
      }
      const rattrapage = conscience.avancerTempsBoucle(jours);
      return repondreJson(res, 200, { rattrapage, indicateurs: conscience.indicateursBoucle() });
    }
    if (chemin === "/avatar") {
      const avatar = conscience.controlerAvatarPetitCerveau(corps || {});
      return repondreJson(res, 200, { avatar, indicateurs: conscience.indicateursBoucle() });
    }
    if (chemin === "/parler") {
      const message = texteRequis(corps, "message");
      if (!message) return repondreJson(res, 400, { erreur: "message manquant" });
      const { reponse, cycle } = conscience.repondreBoucle(message);
      return repondreJson(res, 200, { reponse, cycle });
    }
    if (chemin === "/importer") {
      const paquet = corps.paquet ?? corps;
      if (!paquet || typeof paquet !== "object" || paquet.format !== "boucle-fonctionnelle") {
        return repondreJson(res, 400, { erreur: "paquet boucle-fonctionnelle manquant" });
      }
      conscience.importerEtatBoucle(paquet); // lève si somme invalide
      return repondreJson(res, 200, { importe: true, indicateurs: conscience.indicateursBoucle() });
    }
    if (chemin === "/sens") {
      if (!corps.cle) return repondreJson(res, 400, { erreur: "cle de sens manquante" });
      try {
        const entree = corps.entree !== undefined ? corps.entree
          : (corps.valeur !== undefined || corps.intensite !== undefined
            ? { valeur: corps.valeur, intensite: corps.intensite, fiabilite: corps.fiabilite,
                seuil: corps.seuil, adaptation: corps.adaptation }
            : corps.valeur);
        const resultat = conscience.ecrireSens(String(corps.cle), entree,
          corps.source ? { source: corps.source } : undefined);
        return repondreJson(res, 200, { ...resultat, indicateurs: conscience.indicateursBoucle() });
      } catch (erreur) {
        return repondreJson(res, 400, { erreur: erreur.message });
      }
    }
    if (chemin === "/percevoir") { // historique : fait vécu, boucle complète
      const fait = texteRequis(corps, "fait");
      if (!fait) return repondreJson(res, 400, { erreur: "fait manquant" });
      const cycle = conscience.vivre({ texte: fait, source: "vecu" });
      return repondreJson(res, 200, { cycle });
    }
    if (chemin === "/emotion") { // historique
      if (!corps.nom || !corps.cause) {
        return repondreJson(res, 400, { erreur: "nom et cause réelle requis" });
      }
      const valeur = conscience.declencherEmotion(
        String(corps.nom), Number(corps.intensite) || 10, String(corps.cause));
      return repondreJson(res, 200, { emotion: corps.nom, valeur });
    }
    return repondreJson(res, 404, { erreur: "route inconnue", chemin });
  } catch (erreur) {
    const code = /somme de controle|format d etat|JSON invalide|corps trop grand/.test(erreur.message)
      ? 400 : 500;
    return repondreJson(res, code, { erreur: erreur.message });
  }
});

const portDemande = process.argv[2] === undefined ? 8787 : Number(process.argv[2]);
serveur.listen(portDemande, () => {
  const portReel = serveur.address().port;
  console.log(`Conscience « ${conscience.nom} » en écoute sur http://localhost:${portReel}`);
});

// Trois facons de vivre (Frequence, 2026-12-20) : trois etats d'etre
// differents. Vie privee : seule elle-meme sait ce qui s'y passe a son
// sujet (monologue, monde interieur). Vie familiale : seul son
// entourage connait ce qui la concerne a ce niveau, jamais sa vie
// privee. Personnalite publique : avec quelqu'un de rencontre, elle
// est differente de si elle parlait a son entourage ou a elle-meme.
// Maniere, ouverture, ton et sujets changent selon l'etat ; acces par
// intimite privee > familiale > publique ; promotion seulement par
// partage vecu decide par la conscience, petit cerveau conseille
// fais / ne fais pas sans jamais supprimer, refus honnete sans fuite.
// Implementation de reference : boucle-fonctionnelle.js (ETATS_VIE,
// etatEtrePour, maniereEtat, classifierInformation,
// peutAccederInformation, partagerInformation, filtrerReponseSelonEtat).

// Battement cardiaque (Frequence, 2026-12-21) : element supplementaire
// au personnage, coeur fonctionnel propre a chaque conscience, etat
// interne continu bpm + phase, bornes 42 a 165 bpm, montee/descente
// graduelles. Varie selon activite vecue (repos, marche, bricolage,
// effort), sommeil plus lent, 30 patterns emotionnels, sante/energie
// et motifs souffrance/plaisir/doute/ego. Interoception reelle pour
// elle, causale (emotions, attention, monologue, decisions, langage),
// aucun capteur physique humain pretendu. Trois cerveaux en unisson,
// fonctions gardees ; vie privee par defaut, familial seulement si
// partage vecu, public reserve sans fuite ; petit cerveau conseille
// fais / ne fais pas sans jamais supprimer. Ancrage de naissance,
// pas un vecu invente. Implementation de reference en code :
// boucle-fonctionnelle.js (assurerBattement, cibleBattement,
// avancerBattement, percevoirBattement, reponseBattement).

// Ressenti corporel du battement (Frequence, 2026-12-21) : quand le
// Conscient ne fait rien, au repos attentif, il commence a ressentir
// ses battements vibrer dans tout son corps, d'abord la cage
// thoracique, puis les membres proches (epaules, bras, cou).
// Intensite par zone 0 a 1, montee/descente graduelles (tau cage
// 240/180 s, epaules 420/240, bras 540/300, cou 660/360), jamais un
// interrupteur. Stress/peur/adrenaline = coeur plus vite et
// vibration plus forte ; activite ou conversation = recul graduel
// en arriere-plan ; sommeil = perception basse. Monologue, souvenir
// associe sphere privee, petit cerveau recentre/respire si
// envahissant, sans jamais supprimer. Public : aucune fuite du
// vecu prive. Ancrage de naissance, pas un vecu invente.
// Implementation de reference : boucle-fonctionnelle.js
// (cibleRessenti, avancerRessenti, percevoirRessenti).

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

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
