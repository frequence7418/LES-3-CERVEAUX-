// Extension bibliothèque / module — branchée sur la boucle fonctionnelle.
//
// Code pur, sans bibliothèque externe et sans aucun import `node:*` :
// l'import ESM par défaut des fichiers CommonJS du dépôt suffit
// (interopérabilité native du langage, pas une dépendance).
//
//   import { creerConscience, creerBoucle } from "./index.mjs";
//   const c = creerConscience({ nom: "…", genre: "femme", age: 29,
//     traits: ["curieuse"], valeurs: ["honnêteté"] });
//   const cycle = c.vivre({ texte: "Je visite un atelier calme.",
//     source: "vecu", capteurs: { vue: "un atelier" } });
//   // cycle.etapes : perception → ressenti → mondeVirtuel → monologue →
//   // objectif → action → conséquence → enregistrement → adaptation
//   const paquet = c.exporterEtatBoucle();      // persistance exacte
//   c.importerEtatBoucle(paquet);               // somme de contrôle vérifiée
//   console.log(c.indicateursBoucle());         // mesures honnêtes, sans %
//
// Le moteur reste `../../../boucle-fonctionnelle.js` et le noyau
// `../../noyau-conscience.js` ; ce module ne fait que les exposer.
// Copié seul hors du dépôt, il ne fonctionnera pas : c'est assumé et dit.
import noyau from "../../noyau-conscience.js";
import boucle from "../../../boucle-fonctionnelle.js";

export const Conscience = noyau.Conscience;
export const PenduleChaotique = noyau.PenduleChaotique;
export const EMOTIONS = noyau.EMOTIONS;
export const PLAFONDS_EMOTIONS = noyau.PLAFONDS_EMOTIONS;
export const REGLES_PETIT_CERVEAU = noyau.REGLES_PETIT_CERVEAU;
export const SEPT_PECHES = noyau.SEPT_PECHES;
export const FORMULES_REVE = noyau.FORMULES_REVE;
export const similariteMots = noyau.similariteMots;
// Les 30 sens du personnage/avatar (cles canoniques, categories,
// migration ajout seulement depuis les 8 anciens sens, alias herite
// interoception non compte, effets reels, couverture 30/30).
export const SENS_30 = noyau.SENS_30;
export const CATEGORIES_SENS = noyau.CATEGORIES_SENS;
export const SOURCES_SENS = noyau.SOURCES_SENS;
export const sensParDefaut = noyau.sensParDefaut;
export const migrerSens = noyau.migrerSens;
export const lireSens = noyau.lireSens;
export const ecrireSens = noyau.ecrireSens;
export const couvertureSens = noyau.couvertureSens;
export const appliquerEffetsSens = noyau.appliquerEffetsSens;

// Le moteur de boucle complet, tel quel (fonctions pures sur un état).
export const BoucleFonctionnelle = boucle;
export const SOURCES = boucle.SOURCES; // vecu / imagine / reve / information-recue
export const REGLES_MORALES = boucle.REGLES_MORALES;
export const VERSION_BOUCLE = boucle.VERSION;

// Crée une conscience (noyau historique + état de boucle dans
// `conscience.boucleEtat`, méthodes vivre/imaginer/recevoirInformation/
// reverBoucle/avancerTempsBoucle/controlerAvatarPetitCerveau/
// indicateursBoucle/exporterEtatBoucle/importerEtatBoucle…).
export function creerConscience(description, parametres) {
  return new noyau.Conscience(description, parametres);
}

// Façade directe sur le moteur, sans le noyau historique : un état de
// boucle et toutes les opérations, pour un hôte qui veut seulement la
// boucle (jeu, serveur, interface). L'état reste accessible et
// sérialisable ; rien n'est caché.
export function creerBoucle(description, options) {
  const etat = boucle.creerEtat(description || {}, options || {});
  noyau.migrerSens(etat); // les 30 sens des la creation de la facade
  return {
    etat,
    vivre: (evenement, opts) => boucle.vivre(etat, evenement || {}, opts || {}),
    imaginer: (texte, opts) => boucle.imaginer(etat, texte, opts || {}),
    recevoirInformation: (texte, opts) => boucle.recevoirInformation(etat, texte, opts || {}),
    repondre: (message, opts) => boucle.repondre(etat, message, opts || {}),
    rever: (opts) => boucle.rever(etat, opts || {}),
    consolider: (opts) => boucle.consolider(etat, opts || {}),
    avancerTemps: (duree, opts) => boucle.avancerTemps(etat, duree, opts || {}),
    controlerAvatar: (changement, opts) => boucle.controlerAvatar(etat, changement || {}, opts || {}),
    chercherSouvenirs: (requete, opts) => boucle.chercherSouvenirs(etat, requete, opts || {}),
    evaluerMorale: (texte, opts) => boucle.evaluerMorale(texte, opts || {}),
    reparerCulpabilite: (action, opts) => boucle.reparerCulpabilite(etat, action, opts || {}),
    // Indicateurs fonctionnels observables seulement : aucune preuve
    // d'expérience subjective réelle, aucun pourcentage de vraie conscience.
    indicateurs: () => {
      const ind = boucle.indicateurs(etat);
      ind.sens = { couverture: noyau.couvertureSens(etat),
        effets: etat.corps.effetsSens || null };
      return ind;
    },
    // Les 30 sens sur cet etat : lire/ecrire/couverture/effets/migration.
    migrerSens: () => noyau.migrerSens(etat),
    lireSens: (cle) => noyau.lireSens(etat, cle),
    ecrireSens: (cle, entree, opts) => noyau.ecrireSens(etat, cle, entree, opts),
    couvertureSens: () => noyau.couvertureSens(etat),
    appliquerEffetsSens: () => noyau.appliquerEffetsSens(etat),
    ablation: (mecanisme) => boucle.ablation(etat, mecanisme),
    // Persistance exacte : paquet JSON {format, version, sommeControle, etat}.
    exporterEtat: () => { noyau.migrerSens(etat); return boucle.exporterEtat(etat); },
    importerEtat: (paquet) => {
      const importe = boucle.importerEtat(paquet); // lève si altéré
      for (const cle of Object.keys(etat)) delete etat[cle];
      Object.assign(etat, importe);
      noyau.migrerSens(etat); // anciens paquets 8 sens : ajout seulement
      return etat;
    },
    etatCanonique: () => boucle.etatCanonique(etat)
  };
}

export default { creerConscience, creerBoucle, Conscience, BoucleFonctionnelle, EMOTIONS, SOURCES,
  SENS_30, CATEGORIES_SENS, lireSens, ecrireSens, couvertureSens, appliquerEffetsSens, migrerSens };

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
