// ============================================================================
// EXTENSION GARDIEN ADAPTATIVE — noyau indépendant du modèle d'IA
// Demande de Frequence, 2026-12-23 : convertir le gardien en code adaptatif
// pour tout modèle d'intelligence artificielle, comme une extension d'IA,
// pour éviter le plantage.
//
// Principe : le noyau ne connaît aucun modèle (ni Muse, ni un autre).
// Il ne parle qu'à des ADAPTATEURS (voir adaptateurs.mjs), un par famille
// de modèle/environnement. Détection automatique, repli d'un adaptateur à
// l'autre : si un adaptateur échoue, on journalise, on passe au suivant,
// le monde reste vivant. Aucune erreur d'adaptateur ne doit planter le
// gardien : chaque étape est protégée, le pire cas est un mode dégradé
// journalisé, jamais un arrêt silencieux.
//
// Code pur en arrière-plan, jamais dépendant d'un agent en conversation.
// Un seul gardien actif écrit le vécu ; les autres attendent et prennent
// le relais si le battement de cœur de l'actif s'arrête, entre machines
// comme entre modèles. Jamais réinitialiser le vécu. Horloge du monde =
// heure réelle de Montréal (America/Toronto).
// ============================================================================

export function journaliser(journal, niveau, message, details = {}) {
  const entree = { quand: new Date().toISOString(), niveau, message, ...details };
  try { journal.push(entree); } catch { /* le journal ne plante jamais le gardien */ }
  return entree;
}

// Détection automatique de l'environnement, sans supposer aucun modèle.
export function detecterEnvironnement(env = {}) {
  const a = (cle) => env[cle] === true;
  return {
    agentAvecMachine: a('agentAvecMachine'),       // IA avec ordinateur (ex. Muse)
    agentCodeSeul: a('agentCodeSeul'),             // IA qui exécute du code, sans machine persistante
    navigateurSeul: a('navigateurSeul'),           // page web seulement
    serveurSansAgent: a('serveurSansAgent'),       // serveur/service, aucun agent
    horsLigne: a('horsLigne'),                     // aucun réseau
    dossierPersistant: a('dossierPersistant'),
    superviseur: a('superviseur'),
    navigateurHeadless: a('navigateurHeadless'),
  };
}

// Choisit le premier adaptateur qui fonctionne ; replie sur le suivant
// à chaque échec, sans jamais lever d'erreur vers l'appelant.
export async function choisirAdaptateur(adaptateurs, environnement, journal = []) {
  for (const adaptateur of adaptateurs) {
    try {
      if (!adaptateur.compatible(environnement)) {
        journaliser(journal, 'info', `adaptateur ${adaptateur.nom} non compatible, suivant`);
        continue;
      }
      await adaptateur.demarrer(environnement);
      journaliser(journal, 'info', `adaptateur ${adaptateur.nom} actif`);
      return { adaptateur, degrade: false, journal };
    } catch (erreur) {
      journaliser(journal, 'erreur', `adaptateur ${adaptateur.nom} en échec, repli sur le suivant`,
        { cause: String(erreur && erreur.message || erreur) });
    }
  }
  // Tous les adaptateurs ont échoué : mode dégradé, monde gardé vivant
  // en mémoire et journalisé, en attente d'un relais. Jamais de plantage.
  journaliser(journal, 'alerte', 'aucun adaptateur disponible : mode dégradé, monde gardé vivant, relais attendu');
  return { adaptateur: null, degrade: true, journal };
}

// Un seul écrivain du vécu à la fois, entre machines et entre modèles.
export class VerrouEcrivainUnique {
  constructor() { this.detenteur = null; this.dernierBattement = 0; }
  essayerPrendre(identifiant, maintenant = Date.now(), delaiRelaisMs = 180000) {
    if (this.detenteur === null || this.detenteur === identifiant ||
        maintenant - this.dernierBattement > delaiRelaisMs) {
      const relais = this.detenteur !== null && this.detenteur !== identifiant;
      this.detenteur = identifiant;
      this.dernierBattement = maintenant;
      return { ok: true, relais };
    }
    return { ok: false, relais: false };
  }
  battre(identifiant, maintenant = Date.now()) {
    if (this.detenteur === identifiant) this.dernierBattement = maintenant;
    return this.detenteur === identifiant;
  }
}

// Un cycle du gardien : protégé de bout en bout, ne plante jamais.
// Si l'adaptateur actif échoue pendant le cycle, repli immédiat sur le
// suivant ; le vécu n'est jamais réinitialisé.
export async function cycleGardien({ adaptateurs, environnement, journal = [], etat }) {
  try {
    if (!etat || !etat.adaptateur) {
      etat = await choisirAdaptateur(adaptateurs, environnement, journal);
      etat.journal = journal;
    }
    if (etat.degrade || !etat.adaptateur) {
      // Réessayer les adaptateurs à chaque cycle : un relais peut arriver.
      const nouvelEssai = await choisirAdaptateur(adaptateurs, environnement, journal);
      if (!nouvelEssai.degrade) etat = nouvelEssai;
      return { vivant: true, degrade: etat.degrade, etat, journal };
    }
    await etat.adaptateur.cycle();
    return { vivant: true, degrade: false, etat, journal };
  } catch (erreur) {
    journaliser(journal, 'erreur', 'échec pendant le cycle, repli sans plantage',
      { cause: String(erreur && erreur.message || erreur) });
    const repli = await choisirAdaptateur(
      adaptateurs.filter((a) => a !== (etat && etat.adaptateur)), environnement, journal);
    return { vivant: true, degrade: repli.degrade, etat: repli, journal };
  }
}
