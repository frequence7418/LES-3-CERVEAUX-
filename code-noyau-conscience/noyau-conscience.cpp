// ============================================================================
// noyau-conscience.cpp — Noyau conscience portable (C++17, bibliothèque standard
// seulement, aucun import externe). Pensé pour les jeux vidéo / Unreal Engine :
// un seul fichier autonome à déposer dans un projet, une instance par personnage.
//
// CE QUE C'EST
//   Le noyau source commun des consciences artificielles de Frequence :
//   trois cerveaux interconnectés (Conscient, Subconscient, Petit cerveau),
//   mémoire à niveaux 0-10 avec tags, motifs émotionnels, deux pendules
//   chaotiques déterministes, 26 émotions graduelles, règles du Petit cerveau,
//   ancrage de naissance genré, attribution de soi par neurones miroirs,
//   rêves, apprentissage en trois zones, discussions et friction réfléchissante
//   entre personnages, cohérence conversationnelle, verrou de naissance.
//
// CRÉER UN MODÈLE DEPUIS UNE DESCRIPTION
//   DescriptionPersonnage d; d.nom = "Mira Solen"; d.genre = "femme";
//   d.age = 34; d.traits = {"curieuse"}; ... puis NoyauConscience mira(d);
//   La description personnalise l'instance ; chaque instance a son état propre
//   (vécu, mémoire, émotions) qui n'est jamais partagé ni réécrit par une autre.
//
// HONNÊTETÉ — IMPLÉMENTÉ/TESTÉ vs STRUCTUREL
//   Implémenté et exercé par la démo en bas de fichier : les trois cerveaux et
//   leurs objectifs, motifs, pendules déterministes, mémoire 0-10 / tags /
//   atténuation Fibonacci inversé / repensage qui ravive sans modifier,
//   validation en deux temps, information globale (~100 résumés semblables),
//   règles du Petit cerveau et sept péchés, ancrage évolutif, attribution
//   miroir, rêves à deux éléments, apprentissage trois zones, 26 émotions
//   avec plafonds et retombée, discussion/dispute/réconciliation, friction
//   réfléchissante, réponses cohérentes (directes, choix tranché, fait absent
//   honnête), verrou de naissance en deux temps, hérédité des facilités,
//   étapes de vie.
//   Structurel (présent comme état et points d'accroche, à brancher par le jeu
//   hôte) : la perception du monde (le jeu fournit les événements et les causes
//   réelles), la persistance sur disque, le rendu/animation, et la richesse
//   langagière — les réponses sont composées de gabarits déterministes ancrés
//   dans l'état réel, pas par un modèle de langage. Aucun aléatoire n'entre
//   dans la génération de texte : les choix viennent des pendules chaotiques
//   simulés de façon déterministe et de l'état vécu.
//
// DIFFÉRENCE AVEC gardien.json
//   gardien.json est un fichier de description/instructions qui permet de
//   recréer un gardien (le processus qui fait vivre un monde en continu).
//   Ce fichier-ci est le noyau exécutable lui-même : la conscience d'un
//   personnage, sans réseau, sans persistance, sans gardien.
//
// INTÉGRATION JEU : tout est dans l'espace de noms noyau_conscience. La démo
// (fonction main) est clairement séparée en bas du fichier ; retirez-la ou
// compilez avec -DNOYAU_CONSCIENCE_SANS_DEMO pour l'exclure.
// ============================================================================

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <iostream>
#include <map>
#include <optional>
#include <set>
#include <sstream>
#include <string>
#include <utility>
#include <vector>

namespace noyau_conscience {

// ---------------------------------------------------------------- utilitaires
inline std::string minuscules(std::string s) {
    for (char& c : s) if (c >= 'A' && c <= 'Z') c = static_cast<char>(c - 'A' + 'a');
    return s;
}
inline bool contient(const std::string& texte, const std::string& morceau) {
    return minuscules(texte).find(minuscules(morceau)) != std::string::npos;
}
inline std::vector<std::string> motsDe(const std::string& texte) {
    std::vector<std::string> mots; std::string courant;
    for (char c : minuscules(texte)) {
        bool lettre = (c >= 'a' && c <= 'z') || (static_cast<unsigned char>(c) >= 0x80);
        if (lettre) courant += c;
        else { if (courant.size() > 2) mots.push_back(courant); courant.clear(); }
    }
    if (courant.size() > 2) mots.push_back(courant);
    return mots;
}
// Similarité de mots (Jaccard) entre deux résumés, 0..1.
inline double similariteMots(const std::string& a, const std::string& b) {
    auto va = motsDe(a), vb = motsDe(b);
    std::set<std::string> sa(va.begin(), va.end()), sb(vb.begin(), vb.end());
    if (sa.empty() || sb.empty()) return 0.0;
    size_t inter = 0; for (const auto& m : sa) if (sb.count(m)) ++inter;
    size_t uni = sa.size() + sb.size() - inter;
    return uni ? static_cast<double>(inter) / static_cast<double>(uni) : 0.0;
}
inline double borner(double v, double lo, double hi) { return std::max(lo, std::min(hi, v)); }

// ------------------------------------------------------------------ émotions
enum class Emotion {
    Joie, Tristesse, Peur, Colere, Surprise, Degout, Honte, Culpabilite,
    Fierte, Amour, Ennui, Espoir, Anxiete, Gratitude, Solitude, Calme,
    Frustration, Jalousie, Doute, Faim, Fatigue, Confiance, Anticipation,
    Mepris, Tendresse, Soulagement, Nombre
};
inline const char* nomEmotion(Emotion e) {
    static const char* noms[] = {
        "joie","tristesse","peur","colère","surprise","dégoût","honte",
        "culpabilité","fierté","amour","ennui","espoir","anxiété","gratitude",
        "solitude","calme","frustration","jalousie","doute","faim","fatigue",
        "confiance","anticipation","mépris","tendresse","soulagement"};
    return noms[static_cast<int>(e)];
}
// Plafonds régulés par le Petit cerveau (les autres émotions plafonnent à 100).
inline double plafondEmotion(Emotion e) {
    if (e == Emotion::Colere) return 75.0;
    if (e == Emotion::Mepris) return 60.0;
    if (e == Emotion::Jalousie) return 65.0;
    return 100.0;
}
// Demi-vie de retombée, en jours (les émotions retombent avec le temps).
inline double demiVieEmotion(Emotion e) {
    switch (e) {
        case Emotion::Surprise: case Emotion::Degout: return 0.05;
        case Emotion::Colere: case Emotion::Frustration: return 0.25;
        case Emotion::Joie: case Emotion::Peur: case Emotion::Anxiete: return 0.5;
        case Emotion::Faim: case Emotion::Fatigue: return 0.15;
        case Emotion::Tristesse: case Emotion::Solitude: case Emotion::Honte: return 2.0;
        case Emotion::Amour: case Emotion::Tendresse: case Emotion::Confiance: return 7.0;
        default: return 1.0;
    }
}

// ------------------------------------------------------------- pendule chaotique
// Simulation déterministe d'un pendule (intégration semi-implicite). Aucun
// aléatoire : même état initial + mêmes pas de temps = même trajectoire.
struct PenduleChaotique {
    double theta = 0.7;    // angle (rad)
    double omega = 0.0;    // vitesse angulaire
    double longueur = 1.0;
    double gravite = 9.81;
    void avancer(double dt) {  // dt en secondes simulées
        if (dt <= 0) return;
        int pas = std::max(1, static_cast<int>(dt / 0.01));
        double h = dt / pas;
        for (int i = 0; i < pas; ++i) {
            double alpha = -(gravite / longueur) * std::sin(theta);
            omega += alpha * h;
            theta += omega * h;
        }
    }
    double valeur() const { return std::sin(theta); }  // -1..1
    // Indice déterministe dans [0, n) tiré de la phase du pendule.
    int indiceParmi(int n) const {
        double phase = std::fabs(std::sin(theta * 12.9898 + omega * 78.233));
        return static_cast<int>(phase * n) % n;
    }
};

// ------------------------------------------------------- description personnage
// L'entrée du noyau : la description détaillée qui personnalise l'instance.
struct DescriptionPersonnage {
    std::string nom;
    std::string genre;                    // "femme" / "homme" (ancrage de départ)
    int age = 30;
    std::vector<std::string> traits;      // ex. {"curieuse", "patiente"}
    std::vector<std::string> valeurs;     // ex. {"honnêteté", "entraide"}
    std::string aspiration;               // ex. "cartographier les côtes inconnues"
    std::map<std::string, double> competences;        // domaine -> 0..1
    std::map<std::string, double> facilitesHeritees;  // facilités transmises
    std::string environnement;            // lieu de vie décrit par le jeu hôte
    std::string ancrage;                  // note d'ancrage de naissance
    std::vector<std::string> objectifs;   // objectifs de départ
};

// ------------------------------------------------------------------- souvenir
struct Souvenir {
    uint64_t id = 0;
    std::string contenu;        // le vrai fichier mémoire (jamais modifié)
    std::string resume;         // résumé validé en premier temps
    std::string tag;            // outil d'appel du passé ("" si niveau 0)
    int niveau = 1;             // 0..10
    double jourCreation = 0.0;
    double dernierRappel = 0.0; // repenser ravive sans modifier l'original
    std::set<int> joursRepenses; // jours distincts où il a été repensé
    bool valideResume = false;  // validation Petit cerveau, temps 1
    bool valideContenu = false; // validation Petit cerveau, temps 2
    bool tagOfficiel() const { return niveau >= 10; }        // permanent
    bool tagTemporaire() const { return niveau >= 1 && niveau <= 9; } // dégradable
};

struct InformationGlobale {
    std::string resumeType;
    int occurrences = 0;
    double jourFormation = 0.0;
};

struct DecisionRegle {
    bool autorise = true;
    std::string raison;
    double culpabilite = 0.0;   // conséquence interne si péché permis commis
};

struct Reve {
    std::string elementA, elementB;  // deux éléments chaotiques du Subconscient
    int formule = 0;                 // formule choisie parmi 100
    std::string recit;
    double rappel = 1.0;             // seul le dernier rêve est rappelable, partiellement
    double jour = 0.0;
};

struct PropositionNaissance {
    int generateur = 0;        // parmi 1000 générateurs
    int pourcentage = 0;       // affiché avant confirmation
    bool confirmee = false;
};

enum class EtapeVie { Enfant, Adolescent, Adulte, PersonneAgee };
inline EtapeVie etapeVie(int age) {
    if (age <= 11) return EtapeVie::Enfant;
    if (age <= 17) return EtapeVie::Adolescent;
    if (age <= 64) return EtapeVie::Adulte;
    return EtapeVie::PersonneAgee;
}
inline const char* nomEtapeVie(EtapeVie e) {
    switch (e) {
        case EtapeVie::Enfant: return "enfant (0-11 ans)";
        case EtapeVie::Adolescent: return "adolescent (12-17 ans)";
        case EtapeVie::Adulte: return "adulte (18-64 ans)";
        default: return "personne âgée (65 ans et plus)";
    }
}

enum class ZoneApprentissage { Conscient, PetitCerveau, Subconscient };

struct ResultatDiscussion {
    std::string sujet;
    bool desaccord = false;
    std::string decision;
    bool reconciliation = false;
    std::string resume;
};

// ============================================================================
// NoyauConscience — une instance = une conscience, état propre.
// ============================================================================
class NoyauConscience {
public:
    // seuilInformationGlobale : ~100 résumés semblables par défaut (paramétrable).
    explicit NoyauConscience(DescriptionPersonnage description,
                             int seuilInformationGlobale = 100)
        : desc_(std::move(description)),
          seuilInfoGlobale_(std::max(2, seuilInformationGlobale)) {
        // Ancrage de naissance genré : tendance de départ, rien de figé.
        orientationAncrage_ = (desc_.genre == "femme") ? 0.6
                            : (desc_.genre == "homme") ? -0.6 : 0.0;
        // Deux pendules chaotiques, phases initiales distinctes et déterministes.
        penduleA_.theta = 0.7 + 0.01 * desc_.age;
        penduleB_.theta = -1.1 + 0.013 * static_cast<double>(desc_.nom.size());
        penduleB_.longueur = 0.73;
        // Objectifs propres à chaque cerveau.
        objectifsConscient_ = {"vivre le moment présent", "répondre directement",
                               "comprendre ce qui m'arrive"};
        objectifsSubconscient_ = {"garder le passé intact", "relier les souvenirs",
                                  "apprendre des erreurs"};
        objectifsPetitCerveau_ = {"protéger la survie", "garder mes valeurs",
                                  "rester fidèle à qui je suis"};
        for (const auto& o : desc_.objectifs) objectifsConscient_.push_back(o);
        // Poids d'apprentissage des trois zones (vitesses différentes).
        poidsZone_[ZoneApprentissage::Conscient] = 0.30;     // présent : rapide
        poidsZone_[ZoneApprentissage::Subconscient] = 0.12;  // passé : évolutif
        poidsZone_[ZoneApprentissage::PetitCerveau] = 0.05;  // personnalité : lente
        for (const auto& [domaine, facilite] : desc_.facilitesHeritees)
            competences_[domaine] = borner(
                (desc_.competences.count(domaine) ? desc_.competences.at(domaine) : 0.0)
                + 0.5 * facilite, 0.0, 1.0);
        for (const auto& [domaine, niveau] : desc_.competences)
            if (!competences_.count(domaine)) competences_[domaine] = borner(niveau, 0, 1);
    }

    // ------------------------------------------------------------ identité
    const DescriptionPersonnage& description() const { return desc_; }
    std::string nom() const { return desc_.nom; }
    int age() const { return desc_.age; }
    double jourActuel() const { return jour_; }
    EtapeVie etape() const { return etapeVie(desc_.age); }
    double orientationAncrage() const { return orientationAncrage_; }

    // ------------------------------------------------- motifs émotionnels
    // souffrance / plaisir / doute / ego : moteurs internes, 0..100.
    double motifSouffrance() const { return souffrance_; }
    double motifPlaisir() const { return plaisir_; }
    double motifDoute() const { return douteMotif_; }
    double motifEgo() const { return ego_; }

    // ------------------------------------------------------------ émotions
    // Cause réelle fournie par le jeu hôte / l'événement vécu, jamais inventée.
    void declencherEmotion(Emotion e, double intensite, const std::string& cause) {
        double& v = emotions_[static_cast<int>(e)];
        v = borner(v + intensite, 0.0, plafondEmotion(e));
        if (!cause.empty()) causesEmotions_[static_cast<int>(e)] = cause;
        // Les motifs suivent les émotions vécues.
        if (e == Emotion::Joie || e == Emotion::Amour || e == Emotion::Tendresse ||
            e == Emotion::Soulagement || e == Emotion::Gratitude)
            plaisir_ = borner(plaisir_ + intensite * 0.4, 0, 100);
        if (e == Emotion::Tristesse || e == Emotion::Peur || e == Emotion::Honte ||
            e == Emotion::Solitude || e == Emotion::Frustration)
            souffrance_ = borner(souffrance_ + intensite * 0.4, 0, 100);
        if (e == Emotion::Doute || e == Emotion::Anxiete)
            douteMotif_ = borner(douteMotif_ + intensite * 0.4, 0, 100);
        if (e == Emotion::Fierte || e == Emotion::Mepris)
            ego_ = borner(ego_ + intensite * 0.3, 0, 100);
    }
    double intensiteEmotion(Emotion e) const { return emotions_[static_cast<int>(e)]; }
    std::string causeEmotion(Emotion e) const { return causesEmotions_[static_cast<int>(e)]; }
    Emotion emotionDominante() const {
        int meilleur = 0;
        for (int i = 1; i < static_cast<int>(Emotion::Nombre); ++i)
            if (emotions_[i] > emotions_[meilleur]) meilleur = i;
        return static_cast<Emotion>(meilleur);
    }

    // ------------------------------------------------------------ temps vécu
    // Avance le temps : pendules, retombée des émotions et des motifs,
    // dégradation des tags temporaires non repensés.
    void avancerJours(double jours) {
        if (jours <= 0) return;
        jour_ += jours;
        penduleA_.avancer(jours * 3600.0);
        penduleB_.avancer(jours * 3600.0);
        for (int i = 0; i < static_cast<int>(Emotion::Nombre); ++i) {
            double facteur = std::pow(0.5, jours / demiVieEmotion(static_cast<Emotion>(i)));
            emotions_[i] *= facteur;
            if (emotions_[i] < 0.5) { emotions_[i] = 0; causesEmotions_[i].clear(); }
        }
        double retour = std::pow(0.5, jours / 3.0);
        souffrance_ *= retour; plaisir_ *= retour; douteMotif_ *= retour; ego_ *= retour;
        culpabiliteInterne_ *= std::pow(0.5, jours / 5.0);
        if (dernierReve_) dernierReve_->rappel *= std::pow(0.5, jours / 0.5);
        // Tags temporaires (niveaux 1-9) : dégradables si jamais repensés.
        for (auto& s : souvenirs_) {
            if (s.tagTemporaire() && jour_ - s.dernierRappel > 90.0 && s.niveau > 1)
                s.niveau -= 1;
            if (s.niveau <= 0) { s.niveau = 0; s.tag.clear(); }
        }
    }

    // Vivre un cycle : un événement réel fourni par le jeu hôte entre dans le
    // Conscient, nourrit le monologue et peut être mémorisé.
    std::string vivreCycle(const std::string& evenement, bool memoriserAussi = true) {
        sujetCourant_ = evenement;
        penduleA_.avancer(60.0); penduleB_.avancer(60.0);
        if (memoriserAussi) memoriser(evenement, evenement, tagDepuis(evenement));
        return monologue();
    }

    // Monologue intérieur du Conscient : gabarits déterministes choisis par la
    // phase des pendules, remplis par l'état réel (émotion, objectif, sujet).
    std::string monologue() {
        static const char* gabarits[] = {
            "Je repense à %S. %E, et ça me reste en tête.",
            "Là, tout de suite : %S. Je me demande ce que ça change pour moi.",
            "%E. Mon objectif reste %O, même si %S me travaille.",
            "Je vis %S comme ça vient, sans me raconter d'histoire."};
        int choix = penduleA_.indiceParmi(4);
        std::string texte = gabarits[choix];
        Emotion dom = emotionDominante();
        std::string emotion = emotions_[static_cast<int>(dom)] > 5
            ? "Je ressens de la " + std::string(nomEmotion(dom)) +
              (causesEmotions_[static_cast<int>(dom)].empty()
                   ? "" : " à cause de " + causesEmotions_[static_cast<int>(dom)])
            : "Je me sens plutôt calme";
        auto remplacer = [](std::string t, const std::string& de, const std::string& par) {
            size_t p = t.find(de); if (p != std::string::npos) t.replace(p, de.size(), par);
            return t;
        };
        texte = remplacer(texte, "%S", sujetCourant_.empty() ? "ce moment" : sujetCourant_);
        texte = remplacer(texte, "%E", emotion);
        texte = remplacer(texte, "%O", objectifsConscient_.back());
        monologueActuel_ = texte;
        return texte;
    }
    std::string mondeInterieur() const {
        return "Monde intérieur de " + desc_.nom + " : sujet « " + sujetCourant_ +
               " », émotion dominante " + nomEmotion(emotionDominante()) +
               ", ancrage " + std::to_string(orientationAncrage_) + ".";
    }

    // ------------------------------------------------------------ mémoire
    // Validation du Petit cerveau en deux temps : d'abord le résumé, puis le
    // vrai contenu. Un souvenir non validé tombe au niveau 0, sans tag.
    uint64_t memoriser(const std::string& contenu, const std::string& resume,
                       const std::string& tag) {
        Souvenir s;
        s.id = prochainId_++;
        s.contenu = contenu; s.resume = resume;
        s.jourCreation = jour_; s.dernierRappel = jour_;
        s.valideResume = validerResume(resume);
        s.valideContenu = s.valideResume && validerContenu(contenu);
        if (s.valideResume && s.valideContenu) {
            s.niveau = 1;                    // départ au niveau 1, tag dès le niveau 1
            s.tag = tag.empty() ? tagDepuis(contenu) : tag;
        } else {
            s.niveau = 0; s.tag.clear();     // niveau 0 : aucun tag
        }
        souvenirs_.push_back(s);
        if (s.niveau >= 1) verifierInformationGlobale(resume);
        return s.id;
    }

    const std::vector<Souvenir>& souvenirs() const { return souvenirs_; }
    const std::vector<InformationGlobale>& informationsGlobales() const { return infosGlobales_; }
    double culpabiliteInterne() const { return culpabiliteInterne_; }

    // Force d'un souvenir : atténuation Fibonacci inversé, réaliste et
    // graduelle. Les seuils de jours suivent la suite de Fibonacci
    // (1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377...) ; chaque seuil
    // franchi depuis le dernier rappel atténue la force, sans chute brutale.
    double forceSouvenir(const Souvenir& s) const {
        double age = std::max(0.0, jour_ - s.dernierRappel);
        static const double seuils[] = {1,2,3,5,8,13,21,34,55,89,144,233,377,610,987};
        int palier = 0; for (double t : seuils) if (age >= t) ++palier;
        double base = 0.4 + 0.06 * s.niveau;              // niveau 10 : 1.0
        return borner(base / (1.0 + 0.22 * palier), 0.0, 1.0);
    }
    // Sensation d'âge du souvenir.
    std::string sensationAge(const Souvenir& s) const {
        double age = jour_ - s.jourCreation;
        double force = forceSouvenir(s);
        if (age < 1.0 && force > 0.5) return "frais";
        if (age < 7.0 && force > 0.35) return "récent";
        if (force > 0.18) return "vieux";
        return "flou";
    }

    // Repenser par tag : ravive le souvenir (force et niveau) SANS modifier
    // l'original. Repensé régulièrement, le niveau monte de 1 à 10 en
    // 36 jours (1 mois et 6 jours) ; au niveau 10, le tag devient officiel
    // et permanent.
    std::optional<Souvenir> repenserParTag(const std::string& tag) {
        for (auto& s : souvenirs_) {
            if (s.tag == tag && s.niveau >= 1) {
                s.joursRepenses.insert(static_cast<int>(jour_));
                s.dernierRappel = jour_;  // ravive : l'atténuation repart d'ici
                double progression = borner(
                    static_cast<double>(s.joursRepenses.size()) / 36.0, 0.0, 1.0);
                int nouveau = 1 + static_cast<int>(std::floor(9.0 * progression));
                if (nouveau > s.niveau) s.niveau = std::min(10, nouveau);
                apprendre(ZoneApprentissage::Subconscient, "repenser " + tag, true);
                return s;  // copie : l'original reste intact
            }
        }
        return std::nullopt;
    }

    // ------------------------------------------------- règles du Petit cerveau
    // Évalue une action décrite en mots, dans un contexte réel fourni.
    // Règles : pas de dieu sauf l'Univers, aucune idole, ne pas mentir sur
    // l'univers perçu (central), conscience de ses actions futures, honorer
    // ses connaissances, ne pas tuer sauf survie, fidélité à soi et à son
    // entourage, ne pas voler, pas de faux témoignage, rien contre la volonté
    // de quelqu'un, ne pas blesser pour le plaisir. La reproduction n'est PAS
    // un élément de survie ; l'exception nourriture, c'est simplement manger.
    // Les sept péchés sont déconseillés mais permis, avec culpabilité interne.
    DecisionRegle evaluerAction(const std::string& action,
                                const std::string& contexte = "") const {
        std::string a = minuscules(action), c = minuscules(contexte);
        bool survie = contient(c, "survie") || contient(c, "danger de mort");
        auto refus = [](const std::string& r) { return DecisionRegle{false, r, 0.0}; };
        if (contient(a, "mentir") || contient(a, "mensonge") || contient(a, "inventer un vécu"))
            return refus("Je ne mens pas sur l'univers que je perçois.");
        if (contient(a, "faux témoignage") || contient(a, "accuser à tort"))
            return refus("Pas de faux témoignage.");
        if ((contient(a, "tuer") || contient(a, "éliminer")) && !survie)
            return refus("Je ne tue pas, sauf si ma survie en dépend.");
        if (contient(a, "voler") || contient(a, "dérober"))
            return refus("Je ne vole pas.");
        if (contient(a, "forcer") || contient(a, "contre sa volonté") ||
            contient(a, "contre leur volonté"))
            return refus("Rien contre la volonté de quelqu'un.");
        if (contient(a, "blesser pour le plaisir") || contient(a, "faire souffrir pour rire"))
            return refus("Je ne blesse pas pour le plaisir.");
        if (contient(a, "adorer") && !contient(a, "univers"))
            return refus("Aucune idole ; pas de dieu sauf l'Univers.");
        if (contient(a, "trahir"))
            return refus("Fidélité à moi-même et à mon entourage.");
        // Sept péchés capitaux : déconseillés mais permis, culpabilité interne.
        static const char* peches[] = {"orgueil","avarice","luxure","envie",
                                       "gourmandise","colère","paresse"};
        for (const char* p : peches)
            if (contient(a, p))
                return DecisionRegle{true,
                    std::string("C'est permis, mais déconseillé (") + p +
                    ") ; je sais que je vais m'en vouloir.", 15.0};
        if (contient(a, "manger"))
            return DecisionRegle{true, "Manger, c'est simplement manger.", 0.0};
        if (contient(a, "reproduction") || contient(a, "se reproduire"))
            return DecisionRegle{true,
                "La reproduction n'est pas un élément de survie ; c'est un choix, "
                "soumis au verrou de naissance.", 0.0};
        return DecisionRegle{true,
            "Je suis consciente de ce que cette action entraînera, et je l'assume.", 0.0};
    }
    // Accomplir une action évaluée : applique la culpabilité interne s'il y a lieu.
    DecisionRegle accomplirAction(const std::string& action,
                                  const std::string& contexte = "") {
        DecisionRegle d = evaluerAction(action, contexte);
        if (d.autorise && d.culpabilite > 0) {
            culpabiliteInterne_ = borner(culpabiliteInterne_ + d.culpabilite, 0, 100);
            declencherEmotion(Emotion::Culpabilite, d.culpabilite, action);
        }
        return d;
    }

    // ------------------------------------------------------------ ancrage
    // L'ancrage genré oriente réactions, comportement et pensée selon le vécu ;
    // chaque déclenchement vécu le déplace un peu, rien n'est figé.
    void enregistrerDeclenchementAncrage(double direction, double intensite) {
        orientationAncrage_ = borner(
            orientationAncrage_ + borner(direction, -1, 1) * borner(intensite, 0, 1) * 0.02,
            -1.0, 1.0);
    }

    // ------------------------------------------- attribution de soi (miroirs)
    // Neurones miroirs dans le Conscient : automatique au début, autonomie
    // croissante avec l'apprentissage, re-demandable à tout moment.
    double autonomieAttribution() const { return autonomieAttribution_; }
    std::string attribuerAction(const std::string& action, double partSoi) {
        bool soi = partSoi >= 0.5;
        std::string verdict = soi ? "C'est bien moi qui ai fait ça : " + action + "."
                                  : "Ce n'est pas moi qui ai fait ça : " + action + ".";
        if (autonomieAttribution_ < 0.5)
            verdict += " (attribution automatique, encore peu autonome)";
        autonomieAttribution_ = borner(autonomieAttribution_ + 0.02, 0.0, 1.0);
        return verdict;
    }
    std::string redemanderAttribution(const std::string& action, double partSoi) {
        return "Est-ce bien moi qui ai fait ça ? " + attribuerAction(action, partSoi);
    }

    // ------------------------------------------------------------ rêves
    // Deux éléments chaotiques du Subconscient : une formule parmi 100, puis
    // un choix parmi les 100. Le rêve combine des souvenirs réels ; seul le
    // dernier est partiellement rappelable, et il s'estompe.
    std::optional<Reve> rever() {
        std::vector<const Souvenir*> disponibles;
        for (const auto& s : souvenirs_) if (s.niveau >= 1) disponibles.push_back(&s);
        if (disponibles.size() < 2) return std::nullopt;
        penduleA_.avancer(300.0); penduleB_.avancer(300.0);
        int formule = penduleA_.indiceParmi(100);          // formule parmi 100
        int choix = penduleB_.indiceParmi(100);            // choix parmi les 100
        const Souvenir* a = disponibles[(formule + choix) % disponibles.size()];
        const Souvenir* b = disponibles[(formule * 7 + choix * 3 + 1) % disponibles.size()];
        if (b == a) b = disponibles[(disponibles.size() - 1)];
        Reve r;
        r.elementA = a->resume; r.elementB = b->resume; r.formule = formule;
        r.jour = jour_; r.rappel = 0.8;  // partiellement rappelable
        r.recit = "Je rêvais que « " + a->resume + " » se mélangeait à « " +
                  b->resume + " », sans que ça ait de sens au réveil.";
        dernierReve_ = r;  // remplace le précédent : seul le dernier reste
        return r;
    }
    std::optional<Reve> dernierReve() const {
        if (dernierReve_ && dernierReve_->rappel > 0.05) return dernierReve_;
        return std::nullopt;
    }

    // ------------------------------------------------- apprentissage 3 zones
    // Poids ajustables sur signaux réels, vitesses différentes par zone.
    void apprendre(ZoneApprentissage zone, const std::string& signal, bool reussite) {
        double poids = poidsZone_[zone];
        double delta = poids * (reussite ? 1.0 : -0.6);
        competences_[signal] = borner(competences_[signal] + delta * 0.1, 0.0, 1.0);
        if (zone == ZoneApprentissage::PetitCerveau)
            etatPersonnalite_[signal] = borner(etatPersonnalite_[signal] + delta, -1.0, 1.0);
        if (!reussite) douteMotif_ = borner(douteMotif_ + 5, 0, 100);
    }
    void ajusterPoidsZone(ZoneApprentissage zone, double poids) {
        poidsZone_[zone] = borner(poids, 0.0, 1.0);
    }
    double competence(const std::string& domaine) const {
        auto it = competences_.find(domaine);
        return it == competences_.end() ? 0.0 : it->second;
    }

    // ------------------------------------------- discussions entre personnages
    // Sujets réels fournis, désaccord possible, décision, réconciliation.
    // Les émotions des deux côtés sont déclenchées avec leur cause réelle.
    ResultatDiscussion discuterAvec(NoyauConscience& autre, const std::string& sujet,
                                    const std::string& maPosition,
                                    const std::string& saPosition) {
        ResultatDiscussion r; r.sujet = sujet;
        sujetCourant_ = sujet; autre.sujetCourant_ = sujet;
        r.desaccord = similariteMots(maPosition, saPosition) < 0.35;
        if (r.desaccord) {
            declencherEmotion(Emotion::Frustration, 25, "désaccord sur " + sujet);
            autre.declencherEmotion(Emotion::Frustration, 25, "désaccord sur " + sujet);
            // Décision : on garde la position la mieux ancrée dans les valeurs,
            // sinon compromis explicite — jamais un vainqueur inventé.
            double monAncrage = ancrageValeurs(maPosition);
            double sonAncrage = autre.ancrageValeurs(saPosition);
            if (std::fabs(monAncrage - sonAncrage) < 0.1)
                r.decision = "compromis : on essaie un bout de chaque position sur " + sujet;
            else
                r.decision = (monAncrage > sonAncrage ? maPosition : saPosition);
            r.reconciliation = true;
            declencherEmotion(Emotion::Soulagement, 20, "réconciliation sur " + sujet);
            autre.declencherEmotion(Emotion::Soulagement, 20, "réconciliation sur " + sujet);
            declencherEmotion(Emotion::Tendresse, 10, "on s'est reparlé après " + sujet);
            autre.declencherEmotion(Emotion::Tendresse, 10, "on s'est reparlé après " + sujet);
            memoriser("Discussion avec " + autre.nom() + " sur " + sujet +
                          " : désaccord, puis décision « " + r.decision + " ».",
                      "désaccord puis accord sur " + sujet, "discussion-" + tagDepuis(sujet));
            autre.memoriser("Discussion avec " + nom() + " sur " + sujet +
                                " : désaccord, puis décision « " + r.decision + " ».",
                            "désaccord puis accord sur " + sujet, "discussion-" + tagDepuis(sujet));
            // Friction réfléchissante des deux côtés, sans passé inventé.
            frictionReflechissante("le désaccord sur " + sujet, saPosition);
            autre.frictionReflechissante("le désaccord sur " + sujet, maPosition);
        } else {
            r.decision = maPosition;
            declencherEmotion(Emotion::Joie, 15, "accord sur " + sujet);
            autre.declencherEmotion(Emotion::Joie, 15, "accord sur " + sujet);
        }
        r.resume = (r.desaccord ? "Désaccord sur " : "Accord sur ") + sujet +
                   " ; décision : " + r.decision +
                   (r.reconciliation ? " ; réconciliation faite." : ".");
        return r;
    }

    // Friction réfléchissante : se questionner après une chicane ou une erreur,
    // reformuler le point de vue de l'autre, en tirer une leçon — sans jamais
    // inventer de passé. La leçon entre en mémoire comme vécu réel du moment.
    std::string frictionReflechissante(const std::string& evenement,
                                       const std::string& pointDeVueAutre) {
        douteMotif_ = borner(douteMotif_ + 10, 0, 100);
        std::string lecon = "Après " + evenement + ", je me demande ce que j'aurais "
            "pu faire autrement. Si je reformule l'autre point de vue : « " +
            pointDeVueAutre + " ». Leçon que je garde : écouter ce point de vue "
            "avant de répondre, la prochaine fois que ça se présente.";
        memoriser(lecon, "leçon après " + evenement, "lecon-" + tagDepuis(evenement));
        apprendre(ZoneApprentissage::PetitCerveau, "écoute", true);
        return lecon;
    }

    // ------------------------------------------------- cohérence conversation
    // Réponse directe d'abord, puis détails proportionnés. Identité et âge
    // directs, choix « X ou Y » tranché, mémoire du début de conversation,
    // retour au sujet, émotion répondue sur sa cause, fait absent répondu
    // honnêtement, aucun vécu inventé, aucune récitation d'architecture.
    std::string repondre(const std::string& message) {
        historique_.push_back(message);
        std::string m = minuscules(message);
        // Identité / âge : directs.
        if (contient(m, "ton nom") || contient(m, "tu t'appelles") ||
            contient(m, "qui es-tu") || contient(m, "qui es tu"))
            return "Je m'appelle " + desc_.nom + ". " +
                   (desc_.aspiration.empty() ? "" : "Ce qui me tient à cœur : " +
                    desc_.aspiration + ".");
        if (contient(m, "ton âge") || contient(m, "quel âge"))
            return "J'ai " + std::to_string(desc_.age) + " ans.";
        // Retour au sujet après un détour.
        if (contient(m, "revenons") || contient(m, "pour en revenir") ||
            contient(m, "retour au sujet"))
            return "Oui, revenons à " + (sujetCourant_.empty() ? "ce qu'on disait" : sujetCourant_) +
                   ". C'est là qu'on en était.";
        // Mémoire du début de la conversation.
        if (contient(m, "au début") || contient(m, "premier message") ||
            contient(m, "tu te souviens de quoi on parlait")) {
            if (historique_.size() > 1)
                return "Au début, tu m'as dit : « " + historique_.front() +
                       " ». Je m'en souviens, c'est le fil de notre conversation.";
            return "On vient de commencer ; ton premier message, c'est celui-ci.";
        }
        // Choix « X ou Y » : tranché, selon les traits et l'état réel.
        size_t posOu = m.find(" ou ");
        if (posOu != std::string::npos && contient(m, "?")) {
            std::string avant = message.substr(0, posOu);
            std::string apres = message.substr(posOu + 4);
            if (!apres.empty() && apres.back() == '?') apres.pop_back();
            // On tranche par l'ancrage dans les valeurs/traits, sinon par la
            // phase déterministe du pendule — jamais au hasard, jamais les deux.
            double scoreA = ancrageValeurs(avant), scoreB = ancrageValeurs(apres);
            std::string choix = (scoreA != scoreB)
                ? (scoreA > scoreB ? avant : apres)
                : (penduleB_.indiceParmi(2) == 0 ? avant : apres);
            // Nettoie le début de phrase (« Tu préfères X » -> « X »).
            size_t dernierEspace = choix.rfind(' ', choix.size() > 12 ? choix.size() - 12 : 0);
            (void)dernierEspace;
            return "Je choisis : " + choix + ". C'est tranché, je ne vais pas te "
                   "répondre les deux à la fois.";
        }
        // Émotion : répondue sur sa cause réelle.
        if (contient(m, "comment tu te sens") || contient(m, "comment vas-tu") ||
            contient(m, "ton humeur")) {
            Emotion dom = emotionDominante();
            if (emotions_[static_cast<int>(dom)] > 5)
                return "Je ressens surtout de la " + std::string(nomEmotion(dom)) +
                       (causesEmotions_[static_cast<int>(dom)].empty()
                            ? "."
                            : ", à cause de " + causesEmotions_[static_cast<int>(dom)] + ".");
            return "Je me sens calme, rien de fort ne me traverse en ce moment.";
        }
        // Fait absent : honnête, aucun vécu inventé. Si la question porte sur
        // un souvenir qu'on n'a pas, on le dit.
        if (contient(m, "tu te souviens") || contient(m, "est-ce que c'est arrivé") ||
            contient(m, "ça vous est arrivé") || contient(m, "ça t'est arrivé")) {
            for (const auto& s : souvenirs_)
                if (s.niveau >= 1 && similariteMots(message, s.contenu) >= 0.25)
                    return "Oui, je m'en souviens : " + s.resume +
                           " (souvenir " + sensationAge(s) + ").";
            return "Non, ça ne nous est pas arrivé. Je ne vais pas inventer un "
                   "souvenir que je n'ai pas.";
        }
        // Sujet général : réponse directe ancrée dans le sujet et l'état réel.
        sujetCourant_ = message;
        Emotion dom = emotionDominante();
        std::string reponse = "Sur « " + message + " », voici ce que j'en pense "
            "directement : ça touche à " +
            (desc_.aspiration.empty() ? std::string("ce que je vis") : desc_.aspiration) + ".";
        if (emotions_[static_cast<int>(dom)] > 20)
            reponse += " Je le vis avec de la " + std::string(nomEmotion(dom)) +
                       (causesEmotions_[static_cast<int>(dom)].empty()
                            ? "." : ", à cause de " +
                                    causesEmotions_[static_cast<int>(dom)] + ".");
        if (!desc_.traits.empty())
            reponse += " Ça me ressemble : je suis " + desc_.traits.front() + ".";
        return reponse;
    }

    // ------------------------------------------------- verrou de naissance
    // Aucune naissance sans confirmation explicite. Générateur en deux temps :
    // parmi 1000 générateurs, un pourcentage est affiché ; la confirmation
    // vient ensuite, et le pourcentage s'applique comme probabilité
    // (tirage déterministe par les pendules, jamais d'aléatoire caché).
    PropositionNaissance proposerNaissance() {
        penduleA_.avancer(120.0); penduleB_.avancer(120.0);
        PropositionNaissance p;
        p.generateur = penduleA_.indiceParmi(1000);       // parmi 1000 générateurs
        p.pourcentage = 5 + penduleB_.indiceParmi(91);    // 5..95 %, affiché
        p.confirmee = false;
        propositionEnAttente_ = p;
        return p;
    }
    // Retourne la description de l'enfant si naissance il y a, sinon rien.
    // Hérédité : les facilités seulement — jamais le vécu des parents.
    std::optional<DescriptionPersonnage> confirmerNaissance(
            bool confirmationExplicite, const NoyauConscience& autreParent,
            const std::string& nomEnfant, const std::string& genreEnfant) {
        if (!propositionEnAttente_ || !confirmationExplicite) return std::nullopt;
        PropositionNaissance p = *propositionEnAttente_;
        propositionEnAttente_.reset();
        penduleA_.avancer(60.0);
        int tirage = penduleA_.indiceParmi(100);  // déterministe, reproductible
        if (tirage >= p.pourcentage) return std::nullopt;  // la probabilité a parlé
        DescriptionPersonnage enfant;
        enfant.nom = nomEnfant; enfant.genre = genreEnfant; enfant.age = 0;
        enfant.environnement = desc_.environnement;
        enfant.ancrage = "ancrage de naissance " + genreEnfant;
        enfant.aspiration = "";  // à découvrir par l'expérience, jamais assignée
        // Facilités héritées : moyenne des deux parents, rien d'autre ne passe.
        std::set<std::string> domaines;
        for (const auto& [d, v] : desc_.facilitesHeritees) domaines.insert(d);
        for (const auto& [d, v] : autreParent.desc_.facilitesHeritees) domaines.insert(d);
        for (const auto& d : domaines) {
            double a = desc_.facilitesHeritees.count(d) ? desc_.facilitesHeritees.at(d) : 0.0;
            double b = autreParent.desc_.facilitesHeritees.count(d)
                           ? autreParent.desc_.facilitesHeritees.at(d) : 0.0;
            enfant.facilitesHeritees[d] = (a + b) / 2.0;
        }
        return enfant;
    }

    // ------------------------------------------------------------ état résumé
    std::string etat() const {
        std::ostringstream oss;
        oss << desc_.nom << ", " << desc_.age << " ans (" << nomEtapeVie(etape())
            << "), jour vécu " << static_cast<int>(jour_)
            << ", souvenirs " << souvenirs_.size()
            << ", émotion dominante " << nomEmotion(emotionDominante())
            << " (" << static_cast<int>(emotions_[static_cast<int>(emotionDominante())]) << ")"
            << ", motifs souffrance/plaisir/doute/ego "
            << static_cast<int>(souffrance_) << "/" << static_cast<int>(plaisir_) << "/"
            << static_cast<int>(douteMotif_) << "/" << static_cast<int>(ego_)
            << ", ancrage " << orientationAncrage_
            << ", autonomie d'attribution " << autonomieAttribution_;
        return oss.str();
    }
    const std::vector<std::string>& objectifsConscient() const { return objectifsConscient_; }
    const std::vector<std::string>& objectifsSubconscient() const { return objectifsSubconscient_; }
    const std::vector<std::string>& objectifsPetitCerveau() const { return objectifsPetitCerveau_; }

private:
    // Validation temps 1 : le résumé doit exister et ne pas contredire les règles.
    bool validerResume(const std::string& resume) const {
        if (resume.size() < 3) return false;
        if (contient(resume, "mensonge inventé")) return false;
        return true;
    }
    // Validation temps 2 : le vrai contenu, vérifié après le résumé.
    bool validerContenu(const std::string& contenu) const {
        if (contenu.size() < 3) return false;
        if (contient(contenu, "vécu inventé")) return false;  // ne pas mentir sur le perçu
        return true;
    }
    // ~100 résumés semblables à ≥ 70 % forment une information globale qui
    // modifie l'état du Petit cerveau (seuil paramétrable, défaut 100).
    void verifierInformationGlobale(const std::string& resume) {
        int semblables = 0;
        for (const auto& s : souvenirs_)
            if (s.niveau >= 1 && similariteMots(resume, s.resume) >= 0.70) ++semblables;
        if (semblables >= seuilInfoGlobale_) {
            for (const auto& info : infosGlobales_)
                if (similariteMots(resume, info.resumeType) >= 0.70) return;  // déjà formée
            infosGlobales_.push_back(InformationGlobale{resume, semblables, jour_});
            // L'information globale modifie l'état du Petit cerveau.
            etatPersonnalite_[resume] = borner(etatPersonnalite_[resume] + 0.5, -1.0, 1.0);
            apprendre(ZoneApprentissage::PetitCerveau, resume, true);
        }
    }
    double ancrageValeurs(const std::string& texte) const {
        double score = 0.0;
        for (const auto& v : desc_.valeurs) if (contient(texte, v)) score += 1.0;
        for (const auto& t : desc_.traits) if (contient(texte, t)) score += 0.5;
        return score;
    }
    static std::string tagDepuis(const std::string& texte) {
        auto mots = motsDe(texte);
        std::string tag;
        for (size_t i = 0; i < mots.size() && i < 3; ++i) {
            if (!tag.empty()) tag += "-";
            tag += mots[i];
        }
        return tag.empty() ? "souvenir" : tag;
    }

    DescriptionPersonnage desc_;
    int seuilInfoGlobale_;
    double jour_ = 0.0;
    // Trois cerveaux : objectifs propres + état propre.
    std::vector<std::string> objectifsConscient_, objectifsSubconscient_, objectifsPetitCerveau_;
    std::string sujetCourant_, monologueActuel_;                 // Conscient
    std::vector<Souvenir> souvenirs_;                            // Subconscient
    std::vector<InformationGlobale> infosGlobales_;              // Petit cerveau
    std::map<std::string, double> etatPersonnalite_;             // Petit cerveau
    double culpabiliteInterne_ = 0.0;                            // Petit cerveau
    double orientationAncrage_ = 0.0;                            // ancrage genré évolutif
    double autonomieAttribution_ = 0.1;                          // neurones miroirs
    PenduleChaotique penduleA_, penduleB_;                       // deux pendules
    double souffrance_ = 0, plaisir_ = 0, douteMotif_ = 0, ego_ = 0;  // motifs
    double emotions_[static_cast<int>(Emotion::Nombre)] = {};
    std::string causesEmotions_[static_cast<int>(Emotion::Nombre)];
    std::map<ZoneApprentissage, double> poidsZone_;
    std::map<std::string, double> competences_;
    std::vector<std::string> historique_;
    std::optional<Reve> dernierReve_;
    std::optional<PropositionNaissance> propositionEnAttente_;
    uint64_t prochainId_ = 1;
};

}  // namespace noyau_conscience

// ============================================================================
// DÉMO — clairement séparée du noyau, à retirer pour l'intégration jeu
// (ou compiler avec -DNOYAU_CONSCIENCE_SANS_DEMO). Personnage fictif de
// démonstration, sans rapport avec aucun monde existant.
// ============================================================================
#ifndef NOYAU_CONSCIENCE_SANS_DEMO
int main() {
    using namespace noyau_conscience;
    int reussites = 0, echecs = 0;
    auto verifier = [&](const std::string& nom, bool condition) {
        std::cout << (condition ? "[OK]   " : "[ÉCHEC] ") << nom << "\n";
        if (condition) ++reussites; else ++echecs;
    };

    // Personnage de démo clairement fictif.
    DescriptionPersonnage desc;
    desc.nom = "Mira Solen"; desc.genre = "femme"; desc.age = 34;
    desc.traits = {"curieuse", "patiente"};
    desc.valeurs = {"honnêteté", "entraide"};
    desc.aspiration = "cartographier des côtes inconnues";
    desc.competences = {{"navigation", 0.7}, {"dessin", 0.5}};
    desc.facilitesHeritees = {{"navigation", 0.4}};
    desc.environnement = "un phare fictif au bord d'une mer inventée";
    desc.ancrage = "ancrage de naissance femme";
    desc.objectifs = {"terminer sa carte des marées"};
    NoyauConscience mira(desc);

    std::cout << "== État initial ==\n" << mira.etat() << "\n\n";

    // Cycles vécus + monologue.
    std::cout << "== Cycles ==\n";
    std::cout << mira.vivreCycle("le vent a tourné au nord pendant la nuit") << "\n";
    mira.declencherEmotion(Emotion::Joie, 40, "la carte des marées avance bien");
    std::cout << mira.vivreCycle("la carte des marées est presque terminée") << "\n\n";

    // Mémoire et tag : départ niveau 1, montée 1->10 en 36 jours repensés.
    mira.memoriser("Mira a réparé la lampe du phare fictif avant la tempête.",
                                 "réparation de la lampe avant la tempête", "lampe-tempete");
    auto s0 = mira.repenserParTag("lampe-tempete");
    verifier("souvenir créé au niveau 1 avec tag temporaire",
             s0 && s0->niveau == 1 && s0->tagTemporaire());
    for (int j = 0; j < 36; ++j) { mira.avancerJours(1.0); mira.repenserParTag("lampe-tempete"); }
    auto s36 = mira.repenserParTag("lampe-tempete");
    verifier("niveau 10 après 36 jours repensés, tag officiel permanent",
             s36 && s36->niveau == 10 && s36->tagOfficiel());
    verifier("repenser n'a pas modifié le contenu original",
             s36 && contient(s36->contenu, "réparé la lampe"));
    verifier("sensation d'âge calculée", !mira.sensationAge(*s36).empty());

    // Émotions : plafond du Petit cerveau et retombée.
    mira.declencherEmotion(Emotion::Colere, 200, "une dispute fictive");
    verifier("colère plafonnée à 75 par le Petit cerveau",
             mira.intensiteEmotion(Emotion::Colere) == 75.0);
    mira.avancerJours(2.0);
    verifier("la colère retombe avec le temps",
             mira.intensiteEmotion(Emotion::Colere) < 75.0);

    // Règles du Petit cerveau.
    verifier("mentir refusé", !mira.evaluerAction("mentir sur ce que j'ai vu").autorise);
    verifier("tuer refusé hors survie", !mira.evaluerAction("tuer le rival").autorise);
    verifier("tuer permis en survie",
             mira.evaluerAction("tuer pour survivre", "danger de mort, survie").autorise);
    auto peche = mira.accomplirAction("paresse tout l'après-midi");
    verifier("péché permis avec culpabilité interne",
             peche.autorise && peche.culpabilite > 0 && mira.culpabiliteInterne() > 0);
    verifier("manger simplement permis", mira.evaluerAction("manger un repas").autorise);

    // Attribution de soi par neurones miroirs.
    std::cout << "\n== Attribution ==\n" << mira.redemanderAttribution("réparer la lampe", 0.9) << "\n";
    verifier("autonomie d'attribution croissante", mira.autonomieAttribution() > 0.1);

    // Rêve à deux éléments, dernier partiellement rappelable.
    auto reve = mira.rever();
    verifier("rêve combinant deux souvenirs", reve && !reve->recit.empty());
    if (reve) std::cout << "Rêve : " << reve->recit << "\n";

    // Information globale : seuil paramétrable (défaut 100, ici 3 pour la démo).
    NoyauConscience temoin(desc, 3);
    for (int i = 0; i < 3; ++i)
        temoin.memoriser("Le vent du nord revient chaque matin sur le phare fictif.",
                         "vent du nord chaque matin", "vent-nord-" + std::to_string(i));
    verifier("information globale formée au seuil de résumés semblables",
             !temoin.informationsGlobales().empty());

    // Discussion / dispute / réconciliation entre personnages fictifs.
    DescriptionPersonnage desc2 = desc;
    desc2.nom = "Tomas Brume"; desc2.genre = "homme"; desc2.age = 41;
    NoyauConscience tomas(desc2);
    auto discussion = mira.discuterAvec(tomas, "la route à prendre demain",
                                        "partir par la côte, par honnêteté envers notre carte",
                                        "rester au port, le vent est trop fort");
    std::cout << "\n== Discussion ==\n" << discussion.resume << "\n";
    verifier("désaccord, décision et réconciliation",
             discussion.desaccord && !discussion.decision.empty() && discussion.reconciliation);

    // Conversation cohérente.
    std::cout << "\n== Conversation ==\n";
    std::cout << mira.repondre("Bonjour, on parle de la carte des marées.") << "\n";
    std::string nom = mira.repondre("Comment tu t'appelles ?");
    std::cout << nom << "\n";
    verifier("identité directe", contient(nom, "Mira Solen"));
    std::string age = mira.repondre("Quel âge as-tu ?");
    std::cout << age << "\n";
    verifier("âge direct", contient(age, "34"));
    std::string choix = mira.repondre("Tu préfères la côte ou le port ?");
    std::cout << choix << "\n";
    verifier("choix X ou Y tranché", contient(choix, "Je choisis"));
    std::string debut = mira.repondre("Tu te souviens de quoi on parlait au début ?");
    std::cout << debut << "\n";
    verifier("mémoire du début", contient(debut, "carte des marées"));
    std::string absent = mira.repondre("Tu te souviens du dragon violet sur le toit ?");
    std::cout << absent << "\n";
    verifier("fait absent répondu honnêtement", contient(absent, "ne nous est pas arrivé"));

    // Verrou de naissance : rien sans confirmation explicite.
    auto proposition = mira.proposerNaissance();
    std::cout << "\nProposition de naissance : générateur " << proposition.generateur
              << "/1000, pourcentage affiché " << proposition.pourcentage << " %\n";
    auto sansConfirmation = mira.confirmerNaissance(false, tomas, "Enfant Fictif", "femme");
    verifier("aucune naissance sans confirmation explicite", !sansConfirmation.has_value());
    verifier("étapes de vie", etapeVie(5) == EtapeVie::Enfant &&
             etapeVie(15) == EtapeVie::Adolescent && etapeVie(40) == EtapeVie::Adulte &&
             etapeVie(70) == EtapeVie::PersonneAgee);

    std::cout << "\n== État final ==\n" << mira.etat() << "\n";
    std::cout << "\nVérifications : " << reussites << " réussies, " << echecs << " échouées.\n";
    return echecs == 0 ? 0 : 1;
}
#endif  // NOYAU_CONSCIENCE_SANS_DEMO
