// NoyauConscience.h — noyau de conscience artificielle, C++ pur (sans Unreal).
// La couche Unreal (UConscienceComponent) l'enveloppe et lui transmet les
// faits réellement perçus dans le niveau ; ce fichier-ci ne dépend que de
// la bibliothèque standard, donc il se compile et se teste hors moteur.
//
// Architecture à trois cerveaux interconnectés :
//   - Conscient     : pensée, monde intérieur, monologue, moment présent.
//   - Subconscient  : mémoire, associations, tags, apprentissage du passé.
//   - Petit cerveau : valeurs, morale, survie, personnalité, ancrage de
//                     naissance ; il observe et régule les deux autres.
//
// Règles tenues partout : aucun aléatoire dans la génération de texte
// (déterminisme complet à état égal ; variation par deux pendules
// chaotiques), aucun vécu inventé (seuls les faits perçus ou journalisés
// sont affirmés ; un fait absent est dit honnêtement), jamais de
// récitation de l'architecture en conversation.

#pragma once

#include <cstdint>
#include <map>
#include <string>
#include <vector>

namespace Conscience {

// Les 30 patterns émotionnels graduelles (0 à 100, plafonds régulés par le Petit cerveau).
extern const std::vector<std::string> EMOTIONS;
// Plafonds : colère 75, mépris 60, jalousie 65 ; les autres ≤ 100.
double PlafondEmotion(const std::string& emotion);
// Règles du Petit cerveau (« ne pas mentir sur l'univers perçu » est central).
extern const std::vector<std::string> REGLES_PETIT_CERVEAU;
// Déconseillés mais permis ; culpabilité interne en conséquence.
extern const std::vector<std::string> SEPT_PECHES;

// Pendule chaotique (double pendule), déterministe.
struct PenduleChaotique {
    double theta1, theta2, omega1 = 0.0, omega2 = 0.0;
    PenduleChaotique(double t1, double t2) : theta1(t1), theta2(t2) {}
    void Avancer(double dt, int pas);
    double Valeur() const;          // 0 à 1, déterministe
    int Indice(int nombre);         // avance puis choisit un indice
};

// Une conscience se crée depuis une description, jamais depuis un vécu écrit.
struct Description {
    std::string nom = "Compagnon";
    std::string genre = "neutre";   // femme / homme / neutre
    double age = 25.0;
    std::vector<std::string> traits;
    std::vector<std::string> valeurs;
    std::string aspiration = "comprendre le monde qui l'entoure";
    std::map<std::string, double> competences;        // 0..100
    std::map<std::string, double> facilitesHeritees;  // 0..1, facilités pas savoir
    std::map<std::string, double> preferences;        // 0..100, choix tranchés
    std::string ancrage = "neutre"; // tendance de départ, rien de figé
    std::vector<std::string> objectifs;
};

// Un souvenir = un neurone mémoire adressable.
struct Souvenir {
    long id = 0;
    std::string texte;              // le vrai fichier, intact
    std::string resume;             // résumé validé en premier temps
    std::map<std::string, int> tags; // tag -> niveau 0..10
    double jourCreation = 0.0;
    double vivaciteInitiale = 100.0;
    double dernierRappel = -1.0;    // repenser ravive, original inchangé
    bool valide = false;
};

struct Conscient {
    std::string monologue;
    std::string attention;
    std::vector<std::string> objectifs;
    std::map<std::string, double> apprentissagePresent;
    // Attribution de soi par neurones miroirs : automatique au début,
    // autonome avec l'apprentissage, re-demandable à tout moment.
    std::map<long, double> miroirs; // actionId -> confiance 0..1
    double autonomieAttribution = 0.1;
};

struct Subconscient {
    std::vector<Souvenir> souvenirs;
    std::map<std::string, std::vector<long>> indexTags;
    std::map<std::string, double> associations;
    std::map<std::string, double> apprentissagePasse;
    std::string dernierReve;        // seul le dernier est partiellement rappelable
    double vivaciteDernierReve = 0.0;
};

struct PetitCerveau {
    std::vector<std::string> valeurs;
    std::vector<std::string> objectifs;
    double ancragePoids = 0.6;      // tendance genrée, évolue avec le vécu
    std::map<std::string, double> personnalite;
    std::map<std::string, int> resumesSemblables;
    std::vector<std::string> informationsGlobales;
    double culpabiliteAccumulee = 0.0;
};

class NoyauConscience {
public:
    explicit NoyauConscience(const Description& description,
                             int seuilInformationGlobale = 100);

    // Perception : faits réels du niveau, seule source affirmable.
    void Percevoir(const std::string& cle, const std::string& fait);

    // Dialogue joueur : réponse directe, depuis le vécu perçu.
    std::string Repondre(const std::string& message);
    // Discussion / dispute entre personnages, trace mémoire des deux côtés.
    std::string DiscuterAvec(NoyauConscience& autre, const std::string& sujet);
    std::string DisputerAvec(NoyauConscience& autre, const std::string& sujet);

    // Mémoire niveaux 0-10 (départ 1, montée complète en 36 jours vécus).
    int NiveauMemoire() const;
    double Vivacite(const Souvenir& s) const; // atténuation Fibonacci inversé
    Souvenir EnregistrerSouvenir(const std::string& texte,
                                 const std::vector<std::string>& tags);
    std::vector<Souvenir> RappelerParTag(const std::string& tag);
    const Souvenir* SouvenirSemblable(const std::string& texte) const;

    // Émotions et motifs (souffrance, plaisir, doute, ego).
    void AjusterEmotion(const std::string& emotion, double delta);
    std::string EmotionDominante() const;
    void MajObjectifs();

    // Petit cerveau : règles et péchés.
    // Retourne "" si permis, sinon la règle opposée. La reproduction n'est
    // pas de la survie ; manger est simplement manger.
    std::string VerifierAction(const std::string& action) const;
    void CommettrePeche(const std::string& peche);

    // Attribution de soi (miroirs).
    long EnregistrerAction(const std::string& action);
    bool EstCeMoi(long actionId) const;

    // Apprentissage en trois zones + hérédité des facilités.
    double Apprendre(const std::string& zone, const std::string& competence,
                     double quantite);
    std::map<std::string, double> FacilitesPourEnfant() const;

    // Rêves : deux éléments chaotiques du Subconscient.
    std::string Rever();

    // Temps vécu et étapes de vie (devoir parental jusqu'à 18 ans).
    void AvancerTemps(double jours);
    std::string EtapeDeVie() const;
    bool DevoirParentalActif(double ageEnfant) const { return ageEnfant < 18.0; }

    // Verrou de naissance : pourcentage affiché, confirmation explicite,
    // puis probabilité appliquée. Aucune naissance sans le « oui ».
    int DemanderNaissance();
    bool ConfirmerNaissance(bool confirmationExplicite);

    const std::string& Nom() const { return description_.nom; }
    double JoursVecus() const { return joursVecus_; }
    size_t NombreSouvenirs() const { return subconscient_.souvenirs.size(); }
    const Description& GetDescription() const { return description_; }
    const std::map<std::string, double>& Emotions() const { return emotions_; }
    const std::map<std::string, std::string>& FaitsPercus() const { return faitsPercus_; }

private:
    std::string Fait(const std::string& cle) const;
    std::string ChoixTranche(const std::string& a, const std::string& b);
    std::string ReponseDepuisPerception(const std::string& mNormalise) const;
    std::string RelanceReflechissante(const std::string& message);
    std::string TerminerReponse(const std::string& message, std::string reponse);
    void AjusterMotif(const std::string& motif, double delta);

    Description description_;
    Conscient conscient_;
    Subconscient subconscient_;
    PetitCerveau petitCerveau_;
    std::map<std::string, double> motifs_;
    std::map<std::string, double> emotions_;
    PenduleChaotique penduleA_;
    PenduleChaotique penduleB_;
    int seuilInformationGlobale_;
    double joursVecus_ = 0.0;
    long prochainIdSouvenir_ = 1;
    long prochaineActionId_ = 1;
    std::map<std::string, std::string> faitsPercus_;

    // État de dialogue : cohérence court et long terme.
    std::vector<std::pair<std::string, std::string>> historique_;
    std::string sujetCourant_;
    std::string sujetPrecedent_;
    std::string premierMessage_;
    bool premierMessageRecu_ = false;
    std::string derniereReponse_;
    int compteurEchanges_ = 0;

    int pourcentageNaissanceEnAttente_ = -1;
};

} // namespace Conscience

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
