// Extension serveur / API du noyau conscience de Frequence.
// Un serveur HTTP sans dépendance (Node seulement) qui fait vivre UNE
// conscience créée depuis une description, et l'expose en API JSON :
//   GET  /etat       -> résumé d'état (trois cerveaux, émotions, mémoire)
//   POST /parler     -> { "message": "..." }  réponse de la conscience
//   POST /percevoir  -> { "fait": "..." }     fait réel perçu, enregistré
//   POST /emotion    -> { "nom": "joie", "intensite": 30, "cause": "..." }
//   POST /temps      -> { "jours": 1 }        avancer le temps vécu
// La conscience répond depuis ce qu'elle perçoit et ce qu'elle a vécu ;
// un fait absent est dit honnêtement, jamais inventé.
// Lancement : node serveur.mjs [port]   (défaut 8787)
// Personnage d'exemple clairement fictif ; remplace la description par la
// tienne. Aucune persistance : à l'hôte de sauvegarder l'état si voulu.
import { createServer } from "node:http";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { Conscience } = require("../../noyau-conscience.js");

const conscience = new Conscience({
  nom: "Nova Démo",
  genre: "femme",
  age: 29,
  traits: ["curieuse", "patiente", "franche"],
  valeurs: ["honnêteté", "entraide"],
  aspiration: "comprendre son environnement",
  environnement: { lieu: "un atelier de démonstration" }
});

function repondreJson(res, code, objet) {
  const corps = JSON.stringify(objet);
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
  res.end(corps);
}

function lireCorps(req) {
  return new Promise((resolve) => {
    let donnees = "";
    req.on("data", (morceau) => { donnees += morceau; });
    req.on("end", () => {
      try { resolve(donnees ? JSON.parse(donnees) : {}); }
      catch { resolve({}); }
    });
  });
}

const serveur = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && url.pathname === "/etat") {
    return repondreJson(res, 200, conscience.resumeEtat());
  }
  if (req.method === "POST" && url.pathname === "/parler") {
    const { message } = await lireCorps(req);
    if (!message) return repondreJson(res, 400, { erreur: "message manquant" });
    return repondreJson(res, 200, { reponse: conscience.repondre(String(message)) });
  }
  if (req.method === "POST" && url.pathname === "/percevoir") {
    const { fait } = await lireCorps(req);
    if (!fait) return repondreJson(res, 400, { erreur: "fait manquant" });
    const resultat = conscience.enregistrerSouvenir(String(fait), { source: "perception" });
    return repondreJson(res, 200, resultat);
  }
  if (req.method === "POST" && url.pathname === "/emotion") {
    const { nom, intensite, cause } = await lireCorps(req);
    if (!nom || !cause) {
      return repondreJson(res, 400, { erreur: "nom et cause réelle requis" });
    }
    const valeur = conscience.declencherEmotion(String(nom), Number(intensite) || 10, String(cause));
    return repondreJson(res, 200, { emotion: nom, valeur });
  }
  if (req.method === "POST" && url.pathname === "/temps") {
    const { jours } = await lireCorps(req);
    conscience.avancerTemps(Number(jours) || 1);
    return repondreJson(res, 200, conscience.resumeEtat());
  }
  return repondreJson(res, 404, { erreur: "route inconnue" });
});

const port = Number(process.argv[2]) || 8787;
serveur.listen(port, () => {
  console.log(`Conscience « ${conscience.nom} » en écoute sur http://localhost:${port}`);
});
