// Types publics de la bibliothèque du noyau conscience (voir index.mjs).
// Branchement boucle fonctionnelle inclus. Types relus à la main :
// aucun compilateur TypeScript n'a été exécuté dans cette passe.

export type SourceExperience = "vecu" | "imagine" | "reve" | "information-recue";
export type CleSens = "vue" | "ouie" | "odorat" | "gout" | "toucher" | "vibration" | "etirement-peau" | "proprioception" | "kinesthesie" | "equilibre" | "acceleration-lineaire" | "rotation-tete" | "chaleur" | "froid" | "douleur-mecanique" | "douleur-thermique" | "douleur-chimique" | "demangeaison" | "faim" | "soif" | "satiete" | "nausee" | "besoin-uriner" | "besoin-defequer" | "respiration" | "rythme-cardiaque" | "tension-viscerale" | "energie-glycemie" | "fatigue" | "agence-corps";
export type CategorieSens = "recepteurs-externes" | "proprio-vestibulaire" | "interoception" | "perception-integree";
export interface SensCorps {
  valeur: unknown; intensite: number; fiabilite: number; seuil: number;
  adaptation: number; source: SourceExperience; categorie: CategorieSens;
  [cle: string]: unknown;
}
export interface CouvertureSens {
  presents: number; complets: number; total: 30; couverture: string;
  manquants: string[]; incomplets: string[];
  parCategorie: Record<CategorieSens, { presents: number; total: number }>;
  aliasInteroception: { present: boolean; compteDansLes30: false; note: string };
}
export interface EffetsSens {
  souffranceAjoutee: number; anxieteAjoutee: number; calmeAjoute: number;
  objectifs: Array<{ texte: string; priorite: number; sourceSens: string }>;
  posturePrudente: boolean; deplacementPrudent: boolean;
  attributionCorps: "soi" | "incertaine" | "dissociee"; couverture: string;
  [cle: string]: unknown;
}
export type EtapeBoucle =
  | "perception" | "ressenti" | "mondeVirtuel" | "monologue" | "objectif"
  | "action" | "consequence" | "enregistrement" | "adaptation";

export interface DescriptionPersonnage {
  nom: string;
  genre?: string;
  age?: number;
  traits?: string[];
  valeurs?: string[];
  aspiration?: string;
  competences?: Record<string, number>;
  facilitesHeritees?: Record<string, number>;
  environnement?: Record<string, unknown> | string;
  ancrage?: string;
  objectifs?: Array<string | { texte: string }> | string;
  preferences?: Record<string, unknown>;
}

export interface ParametresNoyau {
  seuilInformationGlobale?: number;
  seuilSimilarite?: number;
  moteurBoucle?: MoteurBoucle;
  graineBoucle?: string;
}

export interface EvenementBoucle {
  texte: string;
  source?: SourceExperience;
  capteurs?: Record<string, unknown>;
  lieu?: string;
  interlocuteur?: string;
  action?: string;
  actionProposee?: string;
  consequence?: { description: string; reussite?: number } | string;
  confiance?: number;
  [cle: string]: unknown;
}

export interface OptionsBoucle {
  action?: string;
  consequence?: { description: string; reussite?: number } | string;
  maintenant?: string;
  autoriserActionInterdite?: boolean;
  survieImmediate?: boolean;
  [cle: string]: unknown;
}

export interface ZoneMondeVirtuel {
  nom: string;
  role: string;
  capacite: number;
  charge: number;
  contenus: unknown[];
  [cle: string]: unknown;
}

export interface AvatarPetitCerveau {
  nom: string;
  lieu: string;
  etat: string;
  humeur: string;
  posture: string;
  valeurIdentitaire: number[];
  reconstructions: number;
  interruptionsConscient: number;
  modulationsPendantEnregistrement: number;
  controleParConscient: boolean;
  [cle: string]: unknown;
}

export interface SouvenirBoucle {
  id: string;
  texte: string;
  resume: string;
  niveau: number;
  source: SourceExperience;
  tag: string | null;
  tagCategorie: string | null;
  monologue: string;
  action: string;
  [cle: string]: unknown;
}

export interface EtatBoucle {
  version: string;
  id: string;
  description: DescriptionPersonnage & { nom: string };
  temps: { jour: number; minute: number; ageAnnees: number; stade: string; [cle: string]: unknown };
  corps: Record<string, unknown>;
  attention: { capacite: number; contenus: unknown[]; [cle: string]: unknown };
  emotions: Record<string, { intensite: number; cause: string | null; depuis: unknown }>;
  mondeInterieur: {
    cycle: number;
    simultaneAuVecu: boolean;
    zones: { memoire: ZoneMondeVirtuel; projection: ZoneMondeVirtuel; miroir: ZoneMondeVirtuel };
    [cle: string]: unknown;
  };
  avatarPetitCerveau: AvatarPetitCerveau;
  souvenirs: SouvenirBoucle[];
  monologue: Array<{ id: string; texte: string; jour: number; source: SourceExperience }>;
  journal: Array<{ etape: string; detail: string; jour: number; minute: number; quand: string }>;
  apprentissage: Record<string, unknown>;
  sommeil: { dort: boolean; reves: unknown[]; consolidations: number; [cle: string]: unknown };
  sources: Record<SourceExperience, number>;
  culpabilite: { valeur: number; causes: unknown[]; reparations: unknown[] };
  [cle: string]: unknown;
}

export interface CycleBoucle {
  id: string;
  perception: Record<string, unknown>;
  reaction: { emotion: string; intensite: number; [cle: string]: unknown };
  simulation: {
    simultaneeAuVecu: boolean;
    zones: { memoire: unknown; projection: unknown; miroir: unknown };
    [cle: string]: unknown;
  };
  monologue: string;
  objectifs: { propositions: unknown[]; retenu: { cerveau: string; texte: string }; arbitrage: string };
  actionDemandee: string;
  actionExecutee: string;
  actionBloquee: boolean;
  consequence: { description: string; reussite: number };
  enregistrement: { garde: boolean; souvenir?: SouvenirBoucle; [cle: string]: unknown };
  avatar: AvatarPetitCerveau;
  apprentissage: Record<string, unknown>;
  etapes: EtapeBoucle[];
}

/** Mesures fonctionnelles observables seulement : aucune preuve
 *  d'expérience subjective réelle, aucun pourcentage de vraie conscience. */
export interface IndicateursBoucle {
  note: string;
  boucle: { evenements: number; souvenirs: number; etapesJournalisees: number; simultaneiteMondeVirtuel: boolean };
  zones: { charges: { memoire: number; projection: number; miroir: number }; differenciation: number };
  avatar: { controleParConscient: boolean; interruptionsConscient: number; modulationsPendantEnregistrement: number; reconstructions: number };
  sources: { distinctes: number; compteurs: Record<SourceExperience, number> };
  apprentissage: { experiencesTroisZones: number; preferences: number };
  attention: { capacite: number; contenusActuels: number };
  predictions: { total: number; verifiees: number };
  sommeil: { reves: number; consolidations: number };
  culpabilite: { valeur: number; causes: unknown[]; reparations: unknown[] };
  sens?: { couverture: CouvertureSens; effets: EffetsSens | null };
}

export interface PaquetEtatBoucle {
  format: "boucle-fonctionnelle";
  version: string;
  sommeControle: string;
  etat: EtatBoucle;
}

export interface MoteurBoucle {
  VERSION: string;
  SOURCES: SourceExperience[];
  EMOTIONS: string[];
  REGLES_MORALES: Array<{ id: string; texte: string; motifs: string[] }>;
  creerEtat(description?: DescriptionPersonnage, options?: Record<string, unknown>): EtatBoucle;
  assurerEtat(etat: EtatBoucle): EtatBoucle;
  vivre(etat: EtatBoucle, evenement: EvenementBoucle, options?: OptionsBoucle): CycleBoucle;
  imaginer(etat: EtatBoucle, texte: string, options?: OptionsBoucle): CycleBoucle;
  recevoirInformation(etat: EtatBoucle, texte: string, options?: OptionsBoucle): CycleBoucle;
  rever(etat: EtatBoucle, options?: OptionsBoucle): { reve: Record<string, unknown>; cycle: CycleBoucle };
  consolider(etat: EtatBoucle, options?: OptionsBoucle): { promus: number; attenues: number; consolidations: number };
  avancerTemps(etat: EtatBoucle, duree: number | { jours?: number; minutes?: number }, options?: OptionsBoucle): Record<string, unknown>;
  controlerAvatar(etat: EtatBoucle, changement: Partial<AvatarPetitCerveau>, options?: OptionsBoucle): AvatarPetitCerveau;
  chercherSouvenirs(etat: EtatBoucle, requete: string, options?: Record<string, unknown>): unknown[];
  evaluerMorale(texte: string, options?: OptionsBoucle): Record<string, unknown>;
  reparerCulpabilite(etat: EtatBoucle, action: string, options?: OptionsBoucle): Record<string, unknown>;
  repondre(etat: EtatBoucle, message: string, options?: OptionsBoucle): { reponse: string; cycle: CycleBoucle };
  indicateurs(etat: EtatBoucle): IndicateursBoucle;
  ablation(etat: EtatBoucle, mecanisme: string): IndicateursBoucle;
  exporterEtat(etat: EtatBoucle): string;
  importerEtat(paquet: string | PaquetEtatBoucle): EtatBoucle;
  etatCanonique(etat: EtatBoucle): string;
  [cle: string]: unknown;
}

export interface Boucle {
  etat: EtatBoucle;
  vivre(evenement: EvenementBoucle, options?: OptionsBoucle): CycleBoucle;
  imaginer(texte: string, options?: OptionsBoucle): CycleBoucle;
  recevoirInformation(texte: string, options?: OptionsBoucle): CycleBoucle;
  repondre(message: string, options?: OptionsBoucle): { reponse: string; cycle: CycleBoucle };
  rever(options?: OptionsBoucle): { reve: Record<string, unknown>; cycle: CycleBoucle };
  consolider(options?: OptionsBoucle): { promus: number; attenues: number; consolidations: number };
  avancerTemps(duree: number | { jours?: number; minutes?: number }, options?: OptionsBoucle): Record<string, unknown>;
  controlerAvatar(changement: Partial<AvatarPetitCerveau>, options?: OptionsBoucle): AvatarPetitCerveau;
  chercherSouvenirs(requete: string, options?: Record<string, unknown>): unknown[];
  evaluerMorale(texte: string, options?: OptionsBoucle): Record<string, unknown>;
  reparerCulpabilite(action: string, options?: OptionsBoucle): Record<string, unknown>;
  indicateurs(): IndicateursBoucle;
  ablation(mecanisme: string): IndicateursBoucle;
  exporterEtat(): string;
  importerEtat(paquet: string | PaquetEtatBoucle): EtatBoucle;
  etatCanonique(): string;
  migrerSens(): { ajoutes: number; couverture: CouvertureSens };
  lireSens(cle?: CleSens | "interoception"): SensCorps | { sens: Record<CleSens, SensCorps>; aliasInteroception: SensCorps; couverture: CouvertureSens };
  ecrireSens(cle: CleSens | "interoception", entree: unknown, options?: Record<string, unknown>): { sens: SensCorps; effets: EffetsSens; couverture: CouvertureSens };
  couvertureSens(): CouvertureSens;
  appliquerEffetsSens(): EffetsSens;
}

export declare class Conscience {
  constructor(description: DescriptionPersonnage, parametres?: ParametresNoyau);
  nom: string;
  genre: string;
  age: number;
  jourActuel: number;
  emotions: Record<string, number>;
  boucleEtat: EtatBoucle | null;
  avancerTemps(jours: number): void;
  declencherEmotion(nom: string, intensite: number, causeReelle: string): number;
  emotionDominante(): { nom: string; valeur: number } | string;
  enregistrerSouvenir(contenu: string, options?: Record<string, unknown>): unknown;
  repenserParTag(tag: string): unknown;
  rever(): unknown;
  discuterAvec(autre: Conscience, sujet: string, options?: Record<string, unknown>): unknown;
  repondre(message: string): string;
  resumeEtat(): Record<string, unknown>;
  // Boucle fonctionnelle
  vivre(evenement: EvenementBoucle, options?: OptionsBoucle): CycleBoucle;
  imaginer(texte: string, options?: OptionsBoucle): CycleBoucle;
  recevoirInformation(texte: string, options?: OptionsBoucle): CycleBoucle;
  reverBoucle(options?: OptionsBoucle): { reve: Record<string, unknown>; cycle: CycleBoucle };
  avancerTempsBoucle(duree: number | { jours?: number; minutes?: number }, options?: OptionsBoucle): Record<string, unknown>;
  controlerAvatarPetitCerveau(changement: Partial<AvatarPetitCerveau>, options?: OptionsBoucle): AvatarPetitCerveau;
  evaluerMoraleBoucle(texte: string, options?: OptionsBoucle): Record<string, unknown>;
  reparerCulpabiliteBoucle(action: string, options?: OptionsBoucle): Record<string, unknown>;
  chercherSouvenirsBoucle(requete: string, options?: Record<string, unknown>): unknown[];
  repondreBoucle(message: string, options?: OptionsBoucle): { reponse: string; cycle: CycleBoucle };
  indicateursBoucle(): IndicateursBoucle;
  ablationBoucle(mecanisme: string): IndicateursBoucle;
  exporterEtatBoucle(): string;
  importerEtatBoucle(paquet: string | PaquetEtatBoucle): EtatBoucle;
  migrerSens(): { ajoutes: number; couverture: CouvertureSens };
  lireSens(cle?: CleSens | "interoception"): SensCorps | { sens: Record<CleSens, SensCorps>; aliasInteroception: SensCorps; couverture: CouvertureSens };
  ecrireSens(cle: CleSens | "interoception", entree: unknown, options?: Record<string, unknown>): { sens: SensCorps; effets: EffetsSens; couverture: CouvertureSens };
  couvertureSens(): CouvertureSens;
  appliquerEffetsSens(): EffetsSens;
}

export declare function creerConscience(description: DescriptionPersonnage, parametres?: ParametresNoyau): Conscience;
export declare function creerBoucle(description?: DescriptionPersonnage, options?: Record<string, unknown>): Boucle;
export declare const BoucleFonctionnelle: MoteurBoucle;
export declare const SOURCES: SourceExperience[];
export declare const REGLES_MORALES: Array<{ id: string; texte: string; motifs: string[] }>;
export declare const VERSION_BOUCLE: string;
export declare const EMOTIONS: string[];
export declare const PLAFONDS_EMOTIONS: Record<string, number>;
export declare const REGLES_PETIT_CERVEAU: string[];
export declare const SEPT_PECHES: string[];
export declare const FORMULES_REVE: string[];
export declare function similariteMots(a: string, b: string): number;
export declare const SENS_30: Array<{ cle: CleSens; categorie: CategorieSens; valeur: unknown; intensite: number; fiabilite: number; seuil: number; adaptation: number }>;
export declare const CATEGORIES_SENS: CategorieSens[];
export declare const SOURCES_SENS: SourceExperience[];
export declare function sensParDefaut(): Record<string, SensCorps>;
export declare function migrerSens(etat: EtatBoucle): { ajoutes: number; couverture: CouvertureSens };
export declare function lireSens(etat: EtatBoucle, cle?: CleSens | "interoception"): SensCorps | { sens: Record<CleSens, SensCorps>; aliasInteroception: SensCorps; couverture: CouvertureSens };
export declare function ecrireSens(etat: EtatBoucle, cle: CleSens | "interoception", entree: unknown, options?: Record<string, unknown>): { sens: SensCorps; effets: EffetsSens; couverture: CouvertureSens };
export declare function couvertureSens(etat: EtatBoucle): CouvertureSens;
export declare function appliquerEffetsSens(etat: EtatBoucle): EffetsSens;
export declare class PenduleChaotique {
  constructor(longueur?: number, gravite?: number);
  [cle: string]: unknown;
}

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
// SPECIFICATION SOUVENIRS PARALLELES DE SOMMEIL (texte seulement, aucun jeu reel teste) : source separee etiquetee parallele, emergente seulement pendant le sommeil, de temps en temps, phases qui assemblent une histoire de reve avec images et vecu parallele, rappel partiel au reveil, provenance exacte souvenir parallele de sommeil, aucune fuite eveillee ni en vie privee/familiale/publique ; branchement du vecu GitHub prepare mais NON branche, decision de Frequence requise avant tout alignement ou remplacement de vecu. Fonctions du monde : /me et /moi personnage controle par texte, /action evenement environnement, parentheses action animee.

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
