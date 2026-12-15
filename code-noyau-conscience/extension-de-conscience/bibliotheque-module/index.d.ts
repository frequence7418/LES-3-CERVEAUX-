// Types publics de la bibliothèque du noyau conscience (voir index.mjs).
export interface DescriptionPersonnage {
  nom: string;
  genre?: string;
  age?: number;
  traits?: string[];
  valeurs?: string[];
  aspiration?: string;
  competences?: Record<string, number>;
  facilitesHeritees?: Record<string, number>;
  environnement?: Record<string, unknown>;
  ancrage?: string;
  objectifs?: string[] | string;
  preferences?: Record<string, unknown>;
}

export interface ParametresNoyau {
  seuilInformationGlobale?: number;
  seuilSimilarite?: number;
}

export declare class Conscience {
  constructor(description: DescriptionPersonnage, parametres?: ParametresNoyau);
  nom: string;
  genre: string;
  age: number;
  jourActuel: number;
  emotions: Record<string, number>;
  avancerTemps(jours: number): void;
  declencherEmotion(nom: string, intensite: number, causeReelle: string): number;
  emotionDominante(): { nom: string; valeur: number } | string;
  enregistrerSouvenir(contenu: string, options?: Record<string, unknown>): unknown;
  repenserParTag(tag: string): unknown;
  rever(): unknown;
  discuterAvec(autre: Conscience, sujet: string, options?: Record<string, unknown>): unknown;
  repondre(message: string): string;
  resumeEtat(): Record<string, unknown>;
}

export declare function creerConscience(
  description: DescriptionPersonnage,
  parametres?: ParametresNoyau
): Conscience;

export declare const EMOTIONS: string[];
export declare const PLAFONDS_EMOTIONS: Record<string, number>;
export declare const REGLES_PETIT_CERVEAU: string[];
export declare const SEPT_PECHES: string[];
export declare const FORMULES_REVE: string[];
export declare function similariteMots(a: string, b: string): number;
