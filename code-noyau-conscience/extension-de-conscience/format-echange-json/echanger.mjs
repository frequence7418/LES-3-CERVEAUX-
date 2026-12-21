// Extension format d'échange JSON — alignée sur l'état de boucle exact.
//
// Code pur, sans bibliothèque externe et sans aucun import `node:*` :
// noyau/moteur importés en ESM direct (pas de `node:module`), détection
// du lancement direct par comparaison de chaînes (pas de `node:url`).
//
// Le format EST le paquet du moteur, sans perte ni réinterprétation :
//   { "format": "boucle-fonctionnelle", "version": "1.0.0",
//     "sommeControle": "<8 hexadécimaux FNV-1a>",
//     "etat": { … état complet : description, corps/capteurs, attention,
//               émotions, mondeInterieur (zones mémoire/projection/miroir),
//               avatarPetitCerveau, souvenirs avec source, monologue,
//               journal, apprentissage, sommeil, sources, culpabilité … } }
// Schéma : conscience.schema.json. Exemple réel : exemple-conscience.json.
// L'import vérifie la somme de contrôle : un paquet altéré est refusé,
// jamais réparé en silence. La somme détecte l'altération accidentelle ;
// ce n'est pas une signature cryptographique.
//
//   import { exporterConscience, importerConscience, validerEchange }
//     from "./echanger.mjs";
//   const paquet = exporterConscience(conscience);   // objet JSON
//   const copie = importerConscience(paquet);        // état exact restauré
//
// Démo aller-retour : node echanger.mjs
import noyau from "../../noyau-conscience.js";
import boucle from "../../../boucle-fonctionnelle.js";

export const FORMAT = "boucle-fonctionnelle";
// Les 30 sens font partie de l'etat echange (corps.capteurs) ; l'ancien
// interoception y reste comme alias herite agrege, non compte.
export const SENS_30 = noyau.SENS_30;
export const CATEGORIES_SENS = noyau.CATEGORIES_SENS;
export const VERSION_FORMAT = boucle.VERSION; // "1.0.0"

// Même FNV-1a que le moteur, réécrit ici en code pur pour valider un
// paquet sans faire confiance à son contenu.
function sommeControle(texteJson) {
  let h = 2166136261;
  for (let i = 0; i < texteJson.length; i++) {
    h ^= texteJson.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ("00000000" + (h >>> 0).toString(16)).slice(-8);
}

const SOURCES = ["vecu", "imagine", "reve", "information-recue"];

// Accepte une Conscience (état dans .boucleEtat), une façade creerBoucle
// (.etat) ou un état de boucle brut.
function etatDe(source) {
  if (!source || typeof source !== "object") return null;
  if (source.boucleEtat) return source.boucleEtat;
  if (source.etat && source.etat.mondeInterieur) return source.etat;
  if (source.mondeInterieur) return source;
  return null;
}

export function exporterConscience(source) {
  const etat = etatDe(source);
  if (!etat) throw new Error("export impossible : aucun état de boucle trouvé");
  noyau.migrerSens(etat); // export toujours avec les 30 sens
  return JSON.parse(boucle.exporterEtat(etat));
}

export function validerEchange(objet) {
  const erreurs = [];
  const paquet = typeof objet === "string" ? safeParse(objet, erreurs) : objet;
  if (!paquet || typeof paquet !== "object") {
    erreurs.push("objet manquant");
    return { valide: false, erreurs };
  }
  if (paquet.format !== FORMAT) erreurs.push("format inconnu : " + paquet.format);
  if (paquet.version !== VERSION_FORMAT) erreurs.push("version non supportée : " + paquet.version);
  if (typeof paquet.sommeControle !== "string" || !/^[0-9a-f]{8}$/.test(paquet.sommeControle)) {
    erreurs.push("sommeControle manquante ou mal formée");
  }
  const etat = paquet.etat;
  if (!etat || typeof etat !== "object") {
    erreurs.push("etat manquant");
  } else {
    if (!etat.description || !etat.description.nom) erreurs.push("etat.description.nom manquant");
    if (!etat.mondeInterieur || !etat.mondeInterieur.zones
      || !etat.mondeInterieur.zones.memoire
      || !etat.mondeInterieur.zones.projection
      || !etat.mondeInterieur.zones.miroir) {
      erreurs.push("etat.mondeInterieur.zones (memoire/projection/miroir) incomplet");
    }
    if (!etat.avatarPetitCerveau) erreurs.push("etat.avatarPetitCerveau manquant");
    if (!Array.isArray(etat.souvenirs)) erreurs.push("etat.souvenirs manquant");
    else {
      for (const souvenir of etat.souvenirs) {
        if (!SOURCES.includes(souvenir.source)) {
          erreurs.push("souvenir sans source valide : " + (souvenir.id || "?"));
          break;
        }
      }
    }
    if (!etat.sommeil || !Array.isArray(etat.sommeil.reves)) erreurs.push("etat.sommeil.reves manquant");
    // Les 30 sens : couverture complete exigee dans le paquet echange.
    const couverture = noyau.couvertureSens(
      { corps: { capteurs: (etat.corps && etat.corps.capteurs) || {} } });
    if (couverture.complets !== 30) {
      erreurs.push("etat.corps.capteurs : 30 sens incomplets (" + couverture.couverture
        + ", manquants " + couverture.manquants.join(",")
        + ", incomplets " + couverture.incomplets.join(",") + ")");
    }
    if (typeof paquet.sommeControle === "string"
      && sommeControle(JSON.stringify(etat)) !== paquet.sommeControle) {
      erreurs.push("somme de contrôle invalide (paquet altéré)");
    }
  }
  return { valide: erreurs.length === 0, erreurs };
}

function safeParse(texte, erreurs) {
  try { return JSON.parse(texte); }
  catch { erreurs.push("JSON invalide"); return null; }
}

// Restaure l'état EXACT dans une nouvelle Conscience : souvenirs,
// sources, avatar, zones, sommeil et apprentissage tels qu'exportés.
// Aucun souvenir ne repasse par un réenregistrement qui changerait
// son niveau ou sa source.
export function importerConscience(objet) {
  const controle = validerEchange(objet);
  if (!controle.valide) {
    throw new Error("Échange invalide : " + controle.erreurs.join(" ; "));
  }
  const paquet = typeof objet === "string" ? JSON.parse(objet) : objet;
  const conscience = new noyau.Conscience({
    nom: paquet.etat.description.nom,
    genre: paquet.etat.description.genre,
    age: paquet.etat.description.age,
    traits: paquet.etat.description.traits,
    valeurs: paquet.etat.description.valeurs,
    aspiration: paquet.etat.description.aspiration
  });
  conscience.importerEtatBoucle(paquet); // migre les sens en ajout seulement
  return conscience;
}

// Lancement direct détecté par comparaison de chaînes (sans node:url) :
// le chemin du script lancé se termine par le nom de ce fichier et
// l'URL du module aussi.
const lanceDirectement = typeof process !== "undefined"
  && process.argv[1]
  && process.argv[1].replace(/\\/g, "/").endsWith("/echanger.mjs")
  && import.meta.url.endsWith("/echanger.mjs");

if (lanceDirectement) {
  const demo = new noyau.Conscience({
    nom: "Nova Démo", genre: "femme", age: 29,
    traits: ["curieuse", "patiente"], valeurs: ["honnêteté"],
    aspiration: "comprendre son environnement"
  });
  demo.vivre({ texte: "Premier jour dans l'atelier de démonstration, je découvre les outils.", source: "vecu" });
  demo.imaginer("Je m'imagine terminer un grand projet dans cet atelier.");
  demo.recevoirInformation("On m'a dit que l'atelier ouvre aussi le dimanche.");
  demo.reverBoucle();
  const paquet = exporterConscience(demo);
  console.log(JSON.stringify(paquet, null, 2));
  const copie = importerConscience(JSON.parse(JSON.stringify(paquet)));
  const exact = boucle.etatCanonique(copie.boucleEtat) === boucle.etatCanonique(demo.boucleEtat);
  const sources = copie.indicateursBoucle().sources.compteurs;
  console.log(exact
    ? `[OK] aller-retour JSON exact, sources conservées : ${JSON.stringify(sources)}`
    : "[ÉCHEC] aller-retour JSON");
  if (!exact) process.exitCode = 1;
}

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
