// ============================================================================
// EXTENSION GARDIEN ADAPTATIVE — adaptateurs par famille de modèle/environnement
// Demande de Frequence, 2026-12-23. Le noyau (noyau-gardien.mjs) ne connaît
// aucun modèle ; chaque adaptateur traduit le gardien pour une famille :
//
//   1. agent-avec-machine   : IA avec un ordinateur persistant (ex. Muse) :
//                             dossier persistant, superviseur, code pur en
//                             arrière-plan, surveillance qui relance.
//   2. agent-code-seul      : IA qui exécute du code sans machine persistante :
//                             état exporté/importé à chaque session, relais
//                             vers une machine persistante dès que possible.
//   3. serveur-sans-agent   : serveur ou service cloud, aucun agent : le
//                             gardien tourne comme service, point de rencontre
//                             par le dépôt ou une URL.
//   4. navigateur-seul      : page web seulement : le monde vit dans la page,
//                             état dans le stockage du navigateur, export
//                             régulier pour le relais.
//   5. hors-ligne           : aucun réseau : copie locale complète, monde
//                             vivant en local, synchronisation quand le
//                             réseau revient, jamais de dépendance à GitHub
//                             pour faire vivre le monde.
//
// Chaque adaptateur expose : nom, compatible(environnement),
// demarrer(environnement), cycle(). Un adaptateur qui échoue ne plante
// rien : le noyau journalise et replie sur le suivant. Les implémentations
// ci-dessous sont les squelettes de référence : l'IA qui installe branche
// ses vrais moyens (dossier, superviseur, navigateur headless ou noyau JS
// direct) dans demarrer/cycle, en suivant FOR-IA/gardien.json.
// ============================================================================

function squelette(nom, condition, description) {
  return {
    nom,
    description,
    compatible: (env) => condition(env),
    async demarrer() { /* brancher les vrais moyens de cette famille ici */ },
    async cycle() { /* un battement : état du monde, journal, relais si besoin */ },
  };
}

export const adaptateursReference = [
  squelette('agent-avec-machine',
    (env) => env.agentAvecMachine && env.dossierPersistant,
    'IA avec ordinateur persistant (ex. Muse) : code pur en arrière-plan, surveillance, relais.'),
  squelette('agent-code-seul',
    (env) => env.agentCodeSeul,
    'IA qui exécute du code sans machine persistante : état exporté/importé, relais dès que possible.'),
  squelette('serveur-sans-agent',
    (env) => env.serveurSansAgent && env.dossierPersistant,
    'Serveur ou service cloud sans agent : gardien en service, point de rencontre par dépôt ou URL.'),
  squelette('navigateur-seul',
    (env) => env.navigateurSeul,
    'Page web seulement : monde dans la page, stockage du navigateur, export pour relais.'),
  squelette('hors-ligne',
    () => true,
    'Dernier repli, toujours compatible : copie locale, monde vivant en local, sync au retour du réseau.'),
];
