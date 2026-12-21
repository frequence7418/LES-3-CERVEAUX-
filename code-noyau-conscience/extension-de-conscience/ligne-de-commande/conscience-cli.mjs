#!/usr/bin/env node
// Extension ligne de commande — branchée sur la boucle fonctionnelle.
//
// Code pur, sans bibliothèque externe et sans aucun import `node:*` :
// l'entrée interactive lit `process.stdin` directement (tampon + découpe
// en lignes à la main, à la place de `node:readline`), et le noyau /
// moteur sont importés en ESM direct (à la place de `node:module`).
//
//   node conscience-cli.mjs                    interactif
//   node conscience-cli.mjs --vivre "…"        événement vécu, boucle complète
//   node conscience-cli.mjs --imaginer "…"     source « imagine »
//   node conscience-cli.mjs --recevoir "…"     source « information-recue »
//   node conscience-cli.mjs --parler "…"       réponse + cycle
//   node conscience-cli.mjs --rever            rêve tissé du vécu (source « reve »)
//   node conscience-cli.mjs --consolider       consolidation mémoire
//   node conscience-cli.mjs --temps 2          rattrapage, sommeil/rêves inclus
//   node conscience-cli.mjs --avatar humeur=calme posture=assise
//   node conscience-cli.mjs --indicateurs      mesures honnêtes, sans %
//   node conscience-cli.mjs --etat             résumé + indicateurs
//   node conscience-cli.mjs --exporter         paquet d'état exact (JSON)
//   node conscience-cli.mjs --importer '<json du paquet>'
//   node conscience-cli.mjs --sens            les 30 sens + couverture 30/30
//   node conscience-cli.mjs --sens faim 0.9  ecrit un sens (effets reels)
//   node conscience-cli.mjs --sens vue "un atelier"
//
// Interactif : texte libre = parler ; /vivre …, /imaginer …, /recevoir …,
// /rever, /consolider, /temps <jours>, /avatar cle=valeur, /indicateurs,
// /exporter, /importer <json>, /etat, /sortir.
// Chaque événement ferme la boucle et le souvenir garde sa source :
// vécu, imaginé, rêvé et reçu ne sont jamais confondus.
// Personnage d'exemple clairement fictif ; aucune persistance disque
// (exporter/importer est le mécanisme de persistance exacte).
import noyau from "../../noyau-conscience.js";
import boucle from "../../../boucle-fonctionnelle.js";

const conscience = new noyau.Conscience({
  nom: "Nova Démo",
  genre: "femme",
  age: 29,
  traits: ["curieuse", "patiente", "franche"],
  valeurs: ["honnêteté", "entraide"],
  aspiration: "comprendre son environnement",
  environnement: { lieu: "un terminal de démonstration" }
});

function afficherCycle(cycle) {
  console.log(`${conscience.nom} : ${cycle.monologue}`);
  console.log(`[boucle ${cycle.etapes.join(" → ")}]`);
  const souvenir = cycle.enregistrement && cycle.enregistrement.souvenir;
  if (souvenir) console.log(`[souvenir ${souvenir.id} source=${souvenir.source} niveau=${souvenir.niveau}]`);
  console.log(`[action ${cycle.actionBloquee ? "bloquée" : "exécutée"} : ${cycle.actionExecutee}]`);
}

function afficherIndicateurs() {
  console.log(JSON.stringify(conscience.indicateursBoucle(), null, 2));
}

function analyserAvatar(morceaux) {
  const changement = {};
  for (const morceau of morceaux) {
    const egal = morceau.indexOf("=");
    if (egal > 0) changement[morceau.slice(0, egal)] = morceau.slice(egal + 1);
  }
  return changement;
}

function executer(commande, reste) {
  const texte = reste.join(" ").trim();
  switch (commande) {
    case "vivre":
      if (!texte) throw new Error("texte manquant");
      afficherCycle(conscience.vivre({ texte, source: "vecu" }));
      return true;
    case "imaginer":
      if (!texte) throw new Error("texte manquant");
      afficherCycle(conscience.imaginer(texte));
      return true;
    case "recevoir":
      if (!texte) throw new Error("texte manquant");
      afficherCycle(conscience.recevoirInformation(texte));
      return true;
    case "parler": {
      if (!texte) throw new Error("message manquant");
      const { reponse, cycle } = conscience.repondreBoucle(texte);
      console.log(`${conscience.nom} : ${reponse}`);
      console.log(`[boucle ${cycle.etapes.join(" → ")}]`);
      return true;
    }
    case "rever": {
      const { reve, cycle } = conscience.reverBoucle();
      console.log(`${conscience.nom} (rêve, source=reve) : ${reve.histoire}`);
      console.log(`[rappel partiel : ${reve.rappel}]`);
      console.log(`[boucle ${cycle.etapes.join(" → ")}]`);
      return true;
    }
    case "consolider":
      console.log(JSON.stringify(boucle.consolider(conscience.boucleEtat, {})));
      return true;
    case "temps": {
      const jours = Number(reste[0]);
      if (!Number.isFinite(jours) || jours < 0) throw new Error("jours doit être un nombre >= 0");
      const rattrapage = conscience.avancerTempsBoucle(jours);
      console.log(`[rattrapage ${rattrapage.jours} jour(s), ${rattrapage.reves.length} rêve(s), ${rattrapage.consolidations.length} consolidation(s)]`);
      return true;
    }
    case "avatar": {
      const avatar = conscience.controlerAvatarPetitCerveau(analyserAvatar(reste));
      console.log(JSON.stringify({ etat: avatar.etat, humeur: avatar.humeur, posture: avatar.posture, lieu: avatar.lieu, interruptionsConscient: avatar.interruptionsConscient }));
      return true;
    }
    case "sens": {
      if (!reste.length) {
        const lecture = conscience.lireSens();
        console.log("[sens couverture " + lecture.couverture.couverture
          + " ; alias interoception herite non compte]");
        console.log(JSON.stringify(lecture, null, 2));
        return true;
      }
      const cle = reste[0];
      const brut = reste.slice(1).join(" ");
      const nombre = Number(brut);
      const entree = brut !== "" && Number.isFinite(nombre) ? nombre : brut;
      const resultat = conscience.ecrireSens(cle, entree);
      console.log("[sens " + cle + " couverture " + resultat.couverture.couverture
        + " effets " + JSON.stringify(resultat.effets.objectifs.map((o) => o.texte)) + "]");
      console.log(JSON.stringify(resultat.sens));
      return true;
    }
    case "indicateurs":
      afficherIndicateurs();
      return true;
    case "etat":
      console.log(JSON.stringify({ resume: conscience.resumeEtat(), indicateurs: conscience.indicateursBoucle() }, null, 2));
      return true;
    case "exporter":
      console.log(conscience.exporterEtatBoucle());
      return true;
    case "importer": {
      if (!texte) throw new Error("paquet JSON manquant");
      conscience.importerEtatBoucle(texte); // lève si somme de contrôle invalide
      console.log("[état importé, somme de contrôle valide]");
      afficherIndicateurs();
      return true;
    }
    default:
      return false;
  }
}

const args = process.argv.slice(2);
if (args.length && args[0].startsWith("--")) {
  try {
    if (!executer(args[0].slice(2), args.slice(1))) {
      console.error(`commande inconnue : ${args[0]}`);
      process.exitCode = 2;
    }
  } catch (erreur) {
    console.error(`erreur : ${erreur.message}`);
    process.exitCode = 1;
  }
} else {
  console.log(`Tu parles à ${conscience.nom}. Texte libre, ou /vivre /imaginer /recevoir /rever /consolider /temps <jours> /avatar cle=valeur /sens [cle valeur] /indicateurs /exporter /importer <json> /etat /sortir.`);
  process.stdout.write("toi> ");
  // Lecture de stdin en code pur : accumulation + découpe en lignes.
  let tampon = "";
  let termine = false;
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (morceau) => {
    tampon += morceau;
    let coupe;
    while ((coupe = tampon.indexOf("\n")) >= 0) {
      const ligne = tampon.slice(0, coupe).trim();
      tampon = tampon.slice(coupe + 1);
      if (traiterLigne(ligne)) { termine = true; process.stdin.pause(); return; }
      process.stdout.write("toi> ");
    }
  });
  process.stdin.on("end", () => {
    if (!termine && tampon.trim()) traiterLigne(tampon.trim());
  });

  function traiterLigne(ligne) {
    if (!ligne) return false;
    if (ligne === "/sortir") return true;
    try {
      if (ligne.startsWith("/")) {
        const morceaux = ligne.slice(1).split(/\s+/);
        if (!executer(morceaux[0], morceaux.slice(1))) {
          console.log(`commande inconnue : /${morceaux[0]}`);
        }
      } else {
        executer("parler", [ligne]);
      }
    } catch (erreur) {
      console.log(`erreur : ${erreur.message}`);
    }
    return false;
  }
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
