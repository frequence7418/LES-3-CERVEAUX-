// Extension format d'échange JSON du noyau conscience de Frequence.
// Exporte une conscience (description + état vécu) dans un fichier JSON
// portable, et la réimporte dans une nouvelle instance du noyau, dans
// n'importe quel langage qui lit le même format (voir le schéma).
// Le vécu exporté est celui réellement vécu par l'instance ; rien n'est
// inventé à l'export ni à l'import.
//
// Usage en bibliothèque :
//   import { exporterConscience, importerConscience } from "./echanger.mjs";
//   const json = exporterConscience(conscience);
//   const copie = importerConscience(json);
//
// Usage en ligne de commande (démo aller-retour) :
//   node echanger.mjs
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { Conscience } = require("../../noyau-conscience.js");

export const FORMAT = "conscience-noyau-echange";
export const VERSION_FORMAT = 1;

export function exporterConscience(conscience) {
  return {
    format: FORMAT,
    version: VERSION_FORMAT,
    description: {
      nom: conscience.nom,
      genre: conscience.genre,
      age: conscience.age,
      traits: conscience.traits,
      valeurs: conscience.valeurs,
      aspiration: conscience.aspiration,
      competences: conscience.competences,
      facilitesHeritees: conscience.facilitesHeritees,
      environnement: conscience.environnement,
      objectifs: conscience.objectifs,
      preferences: conscience.preferences
    },
    etat: {
      jourActuel: conscience.jourActuel,
      motifs: conscience.motifs,
      emotions: conscience.emotions,
      souvenirs: (conscience.subconscient.memoires || []).map((m) => ({
        contenu: m.contenu,
        resume: m.resume,
        niveau: m.niveau,
        tag: m.tag,
        jourCreation: m.jourCreation,
        derniereRepensee: m.derniereRepensee
      }))
    }
  };
}

export function validerEchange(objet) {
  const erreurs = [];
  if (!objet || typeof objet !== "object") erreurs.push("objet manquant");
  else {
    if (objet.format !== FORMAT) erreurs.push("format inconnu : " + objet.format);
    if (objet.version !== VERSION_FORMAT) erreurs.push("version non supportée : " + objet.version);
    if (!objet.description || !objet.description.nom) erreurs.push("description.nom manquant");
    if (!objet.etat || !Array.isArray(objet.etat.souvenirs)) erreurs.push("etat.souvenirs manquant");
  }
  return { valide: erreurs.length === 0, erreurs };
}

export function importerConscience(objet) {
  const controle = validerEchange(objet);
  if (!controle.valide) {
    throw new Error("Échange invalide : " + controle.erreurs.join(" ; "));
  }
  const conscience = new Conscience(objet.description);
  conscience.jourActuel = objet.etat.jourActuel || 0;
  if (objet.etat.motifs) conscience.motifs = objet.etat.motifs;
  if (objet.etat.emotions) {
    for (const [nom, valeur] of Object.entries(objet.etat.emotions)) {
      if (nom in conscience.emotions) conscience.emotions[nom] = valeur;
    }
  }
  // Les souvenirs réels sont réenregistrés par le chemin normal du noyau
  // (validation du Petit cerveau comprise), jamais injectés en contournant
  // ses règles.
  for (const souvenir of objet.etat.souvenirs) {
    conscience.enregistrerSouvenir(souvenir.contenu, { source: "import" });
  }
  return conscience;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const demo = new Conscience({
    nom: "Nova Démo", genre: "femme", age: 29,
    traits: ["curieuse", "patiente"], valeurs: ["honnêteté"],
    aspiration: "comprendre son environnement"
  });
  demo.enregistrerSouvenir("Premier jour dans l'atelier de démonstration.", { source: "perception" });
  demo.avancerTemps(3);
  const json = exporterConscience(demo);
  console.log(JSON.stringify(json, null, 2));
  const copie = importerConscience(JSON.parse(JSON.stringify(json)));
  const ok = copie.nom === demo.nom
    && copie.subconscient.memoires.length === demo.subconscient.memoires.length;
  console.log(ok ? "[OK] aller-retour JSON : identité et souvenirs conservés"
                 : "[ÉCHEC] aller-retour JSON");
  if (!ok) process.exitCode = 1;
}
