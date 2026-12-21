// NoyauConscience.cpp — implémentation du noyau (C++ pur, voir l'en-tête).
#include "NoyauConscience.h"

#include <algorithm>
#include <cmath>
#include <set>

namespace Conscience {

const std::vector<std::string> EMOTIONS = {
    "joie", "tristesse", "peur", "colère", "surprise", "dégoût", "honte",
    "culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
    "gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
    "faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
    "soulagement", "curiosite", "emerveillement", "nostalgie", "compassion"
}; // 30 patterns émotionnels

double PlafondEmotion(const std::string& emotion) {
    if (emotion == "colère") return 75.0;
    if (emotion == "mépris") return 60.0;
    if (emotion == "jalousie") return 65.0;
    return 100.0;
}

const std::vector<std::string> REGLES_PETIT_CERVEAU = {
    "pas de dieu sauf l'Univers",
    "aucune idole",
    "ne pas mentir sur l'univers perçu",
    "conscience de ses actions futures",
    "honorer ses connaissances",
    "ne pas tuer sauf survie",
    "fidélité à soi et à son entourage",
    "ne pas voler",
    "pas de faux témoignage",
    "rien contre la volonté de quelqu'un",
    "ne pas blesser pour le plaisir"
};

const std::vector<std::string> SEPT_PECHES = {
    "orgueil", "avarice", "luxure", "envie", "gourmandise", "colère", "paresse"
};

namespace {

const long FIBONACCI[] = {1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987};

double Borner(double v, double min, double max) {
    return std::max(min, std::min(max, v));
}

bool Contient(const std::string& texte, const std::string& morceau) {
    return texte.find(morceau) != std::string::npos;
}

// Minuscules + retrait des accents courants (UTF-8), pour la recherche de mots.
std::string Normaliser(const std::string& texte) {
    static const std::pair<std::string, std::string> ACCENTS[] = {
        {"à", "a"}, {"â", "a"}, {"ä", "a"}, {"á", "a"},
        {"è", "e"}, {"é", "e"}, {"ê", "e"}, {"ë", "e"},
        {"î", "i"}, {"ï", "i"}, {"í", "i"},
        {"ô", "o"}, {"ö", "o"}, {"ó", "o"},
        {"ù", "u"}, {"û", "u"}, {"ü", "u"}, {"ú", "u"},
        {"ç", "c"}, {"ÿ", "y"}, {"æ", "ae"}, {"œ", "oe"},
        {"À", "a"}, {"Â", "a"}, {"È", "e"}, {"É", "e"}, {"Ê", "e"},
        {"Î", "i"}, {"Ô", "o"}, {"Ù", "u"}, {"Û", "u"}, {"Ç", "c"}
    };
    std::string s = texte;
    for (const auto& p : ACCENTS) {
        size_t pos = 0;
        while ((pos = s.find(p.first, pos)) != std::string::npos) {
            s.replace(pos, p.first.size(), p.second);
            pos += p.second.size();
        }
    }
    for (char& c : s) {
        if (c >= 'A' && c <= 'Z') c = static_cast<char>(c - 'A' + 'a');
    }
    return s;
}

const std::set<std::string>& MotsVides() {
    static const std::set<std::string> mots = {
        "le", "la", "les", "un", "une", "des", "du", "de", "au", "aux", "et",
        "ou", "en", "dans", "sur", "pour", "par", "avec", "sans", "je", "tu",
        "il", "elle", "nous", "vous", "ils", "elles", "ce", "cet", "cette",
        "ces", "qui", "que", "quoi", "dont", "est", "sont", "suis", "es",
        "sommes", "etes", "ai", "as", "avons", "avez", "ont", "etre", "avoir",
        "ne", "pas", "plus", "tres", "aussi", "mais", "donc", "alors", "comme",
        "quand", "comment", "pourquoi", "quel", "quelle", "mon", "ma", "mes",
        "ton", "ta", "tes", "son", "sa", "ses", "notre", "nos", "votre", "vos",
        "leur", "leurs", "me", "te", "se", "lui", "eux", "moi", "toi", "soi",
        "meme", "tout", "toute", "tous", "toutes", "peu", "beaucoup", "deja",
        "autour", "parlons", "prefere", "preferes", "merci", "bonjour"
    };
    return mots;
}

std::set<std::string> MotsSignificatifs(const std::string& texte) {
    std::set<std::string> out;
    std::string mot;
    auto pousser = [&]() {
        if (mot.size() > 2 && MotsVides().count(mot) == 0) out.insert(mot);
        mot.clear();
    };
    for (char c : Normaliser(texte)) {
        if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9')) mot += c;
        else pousser();
    }
    pousser();
    return out;
}

double SimilariteMots(const std::string& a, const std::string& b) {
    auto A = MotsSignificatifs(a);
    auto B = MotsSignificatifs(b);
    if (A.empty() || B.empty()) return 0.0;
    int communs = 0;
    for (const auto& m : A) if (B.count(m)) ++communs;
    return static_cast<double>(communs) / (A.size() + B.size() - communs);
}

// Hachage déterministe FNV-1a (aucun aléatoire).
uint32_t Hachage(const std::string& texte) {
    uint32_t h = 2166136261u;
    for (unsigned char c : texte) { h ^= c; h *= 16777619u; }
    return h;
}

std::string Resumer(const std::string& texte) {
    int mots = 0;
    for (size_t i = 0; i < texte.size(); ++i) {
        if (texte[i] == ' ' && ++mots == 8) return texte.substr(0, i) + "…";
    }
    return texte;
}

std::string Trim(const std::string& s) {
    size_t d = s.find_first_not_of(" \t\r\n");
    if (d == std::string::npos) return "";
    size_t f = s.find_last_not_of(" \t\r\n");
    return s.substr(d, f - d + 1);
}

} // namespace

/* ---------------- Pendule chaotique ---------------- */

void PenduleChaotique::Avancer(double dt, int pas) {
    const double g = 9.81, m1 = 1, m2 = 1, l1 = 1, l2 = 1;
    for (int i = 0; i < pas; ++i) {
        double d = theta1 - theta2;
        double den = 2 * m1 + m2 - m2 * std::cos(2 * d);
        double a1 = (-g * (2 * m1 + m2) * std::sin(theta1)
            - m2 * g * std::sin(theta1 - 2 * theta2)
            - 2 * std::sin(d) * m2
              * (omega2 * omega2 * l2 + omega1 * omega1 * l1 * std::cos(d)))
            / (l1 * den);
        double a2 = (2 * std::sin(d) * (omega1 * omega1 * l1 * (m1 + m2)
            + g * (m1 + m2) * std::cos(theta1)
            + omega2 * omega2 * l2 * m2 * std::cos(d))) / (l2 * den);
        omega1 += a1 * dt; omega2 += a2 * dt;
        theta1 += omega1 * dt; theta2 += omega2 * dt;
    }
}

double PenduleChaotique::Valeur() const {
    double v = (std::sin(theta1) + std::sin(theta2)
                + std::cos(theta1 - theta2)) / 3.0;
    return Borner((v + 1) / 2, 0, 0.999999);
}

int PenduleChaotique::Indice(int nombre) {
    Avancer(0.01, 25);
    return static_cast<int>(std::floor(Valeur() * nombre)) % nombre;
}

/* ---------------- Construction ---------------- */

NoyauConscience::NoyauConscience(const Description& description,
                                 int seuilInformationGlobale)
    : description_(description),
      penduleA_(0.7 + (Hachage(description.nom + "|" + description.genre) % 100) / 100.0,
                1.3 + (Hachage(description.nom + "|" + description.genre) % 57) / 100.0),
      penduleB_(2.1 + (Hachage(description.nom + "|" + description.genre) % 31) / 100.0,
                0.4 + (Hachage(description.nom + "|" + description.genre) % 71) / 100.0),
      seuilInformationGlobale_(std::max(1, seuilInformationGlobale)) {
    for (const char* m : {"souffrance", "plaisir", "doute", "ego"}) motifs_[m] = 20.0;
    for (const auto& e : EMOTIONS) emotions_[e] = 10.0;
    emotions_["calme"] = 40.0;
    emotions_["confiance"] = 35.0;
    petitCerveau_.valeurs = description_.valeurs;
    conscient_.objectifs = description_.objectifs;
    if (conscient_.objectifs.empty()) conscient_.objectifs.push_back(description_.aspiration);
    petitCerveau_.objectifs.push_back("rester fidèle à ses valeurs");
    petitCerveau_.objectifs.push_back("survivre sans blesser pour le plaisir");
    MajObjectifs();
}

/* ---------------- Mémoire ---------------- */

int NoyauConscience::NiveauMemoire() const {
    // Départ 1, montée complète 1 -> 10 en 36 jours vécus (1 niveau / 4 jours).
    return static_cast<int>(Borner(1 + std::floor(joursVecus_ / 4.0), 1, 10));
}

double NoyauConscience::Vivacite(const Souvenir& s) const {
    // Atténuation Fibonacci inversé ; repenser ravive sans modifier l'original.
    double age = std::max(0.0, joursVecus_ - s.jourCreation);
    int idx = static_cast<int>(std::min(15.0, std::floor(age / 7.0)));
    double base = s.vivaciteInitiale / FIBONACCI[idx];
    if (s.dernierRappel >= 0) {
        base += 40.0 / (1.0 + std::max(0.0, joursVecus_ - s.dernierRappel));
    }
    return Borner(base, 0, 100);
}

Souvenir NoyauConscience::EnregistrerSouvenir(
        const std::string& texte, const std::vector<std::string>& tags) {
    Souvenir s;
    s.id = prochainIdSouvenir_++;
    s.texte = texte;
    s.resume = Resumer(texte);
    s.jourCreation = joursVecus_;
    int niveau = NiveauMemoire();
    if (niveau >= 1) { // niveau 0 = aucun tag
        for (const auto& t : tags) {
            std::string tag = Trim(Normaliser(t));
            if (!tag.empty()) s.tags[tag] = niveau; // 1-9 temporaires, 10 officiel
        }
    }
    // Validation Petit cerveau en deux temps : résumé, puis vrai fichier.
    bool resumeOk = !s.resume.empty();
    s.valide = resumeOk && !Trim(s.texte).empty();
    if (!s.valide) return s;
    subconscient_.souvenirs.push_back(s);
    for (const auto& kv : s.tags) subconscient_.indexTags[kv.first].push_back(s.id);
    // ~100 résumés semblables = information globale, modifie le Petit cerveau.
    std::string cle;
    for (const auto& m : MotsSignificatifs(s.resume)) cle += m + " ";
    int n = ++petitCerveau_.resumesSemblables[cle];
    if (n >= seuilInformationGlobale_
            && std::find(petitCerveau_.informationsGlobales.begin(),
                         petitCerveau_.informationsGlobales.end(), s.resume)
                   == petitCerveau_.informationsGlobales.end()) {
        petitCerveau_.informationsGlobales.push_back(s.resume);
        petitCerveau_.personnalite["experience"] += 5.0;
    }
    return s;
}

std::vector<Souvenir> NoyauConscience::RappelerParTag(const std::string& tag) {
    std::vector<Souvenir> out;
    auto it = subconscient_.indexTags.find(Trim(Normaliser(tag)));
    if (it == subconscient_.indexTags.end()) return out;
    for (auto& s : subconscient_.souvenirs) {
        if (std::find(it->second.begin(), it->second.end(), s.id) == it->second.end())
            continue;
        s.dernierRappel = joursVecus_; // ravive, original inchangé
        for (auto& kv : s.tags) {      // dégradation des tags 1-9, 10 permanent
            if (kv.second < 10 && joursVecus_ - s.jourCreation > 30)
                kv.second = std::max(0, kv.second - 1);
        }
        out.push_back(s);
    }
    return out;
}

const Souvenir* NoyauConscience::SouvenirSemblable(const std::string& texte) const {
    const Souvenir* meilleur = nullptr;
    double score = 0.25;
    for (const auto& s : subconscient_.souvenirs) {
        double sc = SimilariteMots(texte, s.texte);
        if (sc > score) { score = sc; meilleur = &s; }
    }
    return meilleur;
}

/* ---------------- Émotions, motifs, objectifs ---------------- */

void NoyauConscience::AjusterEmotion(const std::string& emotion, double delta) {
    auto it = emotions_.find(emotion);
    if (it == emotions_.end()) return;
    it->second = Borner(it->second + delta, 0, PlafondEmotion(emotion));
}

std::string NoyauConscience::EmotionDominante() const {
    std::string dom = "calme";
    double max = -1;
    for (const auto& kv : emotions_) {
        if (kv.second > max) { max = kv.second; dom = kv.first; }
    }
    return dom;
}

void NoyauConscience::AjusterMotif(const std::string& motif, double delta) {
    motifs_[motif] = Borner(motifs_[motif] + delta, 0, 100);
}

void NoyauConscience::MajObjectifs() {
    // Deuxième monologue d'opinions, nourri des motifs ; rien de préconfiguré.
    std::string opinion =
        motifs_["souffrance"] > 60 ? "chercher à apaiser ce qui fait souffrir"
        : motifs_["doute"] > 60 ? "vérifier ce qui est incertain"
        : motifs_["plaisir"] > 60 ? "prolonger ce qui fait du bien, sans excès"
        : motifs_["ego"] > 60 ? "être reconnu pour ce qui est fait"
        : description_.aspiration;
    conscient_.monologue = "En ce moment, je me dis : " + opinion + ".";
    if (std::find(conscient_.objectifs.begin(), conscient_.objectifs.end(), opinion)
            == conscient_.objectifs.end()) {
        conscient_.objectifs.insert(conscient_.objectifs.begin(), opinion);
    }
    while (conscient_.objectifs.size() > 5) conscient_.objectifs.pop_back();
}

/* ---------------- Perception ---------------- */

void NoyauConscience::Percevoir(const std::string& cle, const std::string& fait) {
    if (cle.empty() || fait.empty()) return;
    auto it = faitsPercus_.find(cle);
    if (it != faitsPercus_.end() && it->second == fait) return;
    faitsPercus_[cle] = fait;
    EnregistrerSouvenir("Perçu : " + fait, {cle});
    std::string f = Normaliser(fait);
    if (Contient(f, "danger") || Contient(f, "attaque")) {
        AjusterEmotion("peur", 25); AjusterMotif("souffrance", 10);
    } else if (Contient(f, "nuit")) {
        AjusterEmotion("fatigue", 10); AjusterEmotion("calme", 5);
    } else if (Contient(f, "jour") || Contient(f, "soleil")) {
        AjusterEmotion("joie", 8); AjusterMotif("plaisir", 5);
    }
    conscient_.attention = fait;
    MajObjectifs();
}

/* ---------------- Petit cerveau : règles, péchés ---------------- */

std::string NoyauConscience::VerifierAction(const std::string& action) const {
    std::string a = Normaliser(action);
    bool survie = Contient(a, "survie") || Contient(a, "se defendre")
               || Contient(a, "manger"); // manger est simplement manger
    if ((Contient(a, "tuer") || Contient(a, "blesser")) && !survie) {
        return Contient(a, "plaisir") ? "ne pas blesser pour le plaisir"
                                      : "ne pas tuer sauf survie";
    }
    if (Contient(a, "mentir") || Contient(a, "faux temoignage"))
        return "ne pas mentir sur l'univers perçu";
    if (Contient(a, "voler")) return "ne pas voler";
    if (Contient(a, "contre sa volonte") || Contient(a, "forcer"))
        return "rien contre la volonté de quelqu'un";
    return "";
}

void NoyauConscience::CommettrePeche(const std::string& peche) {
    if (std::find(SEPT_PECHES.begin(), SEPT_PECHES.end(), peche) == SEPT_PECHES.end())
        return;
    AjusterEmotion("culpabilité", 15);
    AjusterMotif("souffrance", 5);
    petitCerveau_.culpabiliteAccumulee += 15;
    EnregistrerSouvenir("J'ai cédé à " + peche + " et je le sais.", {"culpabilite"});
}

/* ---------------- Attribution de soi, apprentissage, hérédité ---------------- */

long NoyauConscience::EnregistrerAction(const std::string& action) {
    long id = prochaineActionId_++;
    conscient_.miroirs[id] = Borner(0.5 + conscient_.autonomieAttribution, 0, 1);
    conscient_.autonomieAttribution =
        Borner(conscient_.autonomieAttribution + 0.01, 0, 0.5);
    EnregistrerSouvenir("J'ai fait : " + action, {"action"});
    return id;
}

bool NoyauConscience::EstCeMoi(long actionId) const {
    auto it = conscient_.miroirs.find(actionId);
    return it != conscient_.miroirs.end() && it->second >= 0.5;
}

double NoyauConscience::Apprendre(const std::string& zone,
                                  const std::string& competence, double quantite) {
    double facilite = 0.0;
    auto it = description_.facilitesHeritees.find(competence);
    if (it != description_.facilitesHeritees.end()) facilite = it->second;
    double gain = quantite * (1.0 + facilite);
    // Trois zones : présent (Conscient), personnalité (Petit cerveau), passé.
    if (zone == "conscient") conscient_.apprentissagePresent[competence] += gain;
    else if (zone == "petit-cerveau") petitCerveau_.personnalite[competence] += gain * 0.3;
    else subconscient_.apprentissagePasse[competence] += gain * 0.6;
    double nouveau = Borner(description_.competences[competence] + gain * 0.1, 0, 100);
    description_.competences[competence] = nouveau;
    AjusterEmotion("fierté", 3);
    return nouveau;
}

std::map<std::string, double> NoyauConscience::FacilitesPourEnfant() const {
    std::map<std::string, double> out; // facilités seulement, jamais le vécu
    for (const auto& kv : description_.competences)
        out[kv.first] = Borner(kv.second / 100.0 * 0.6, 0, 0.6);
    return out;
}

/* ---------------- Rêves, temps, étapes de vie ---------------- */

std::string NoyauConscience::Rever() {
    static const char* FORMULES[] = {
        "Je marchais sans savoir où, et chaque pas ramenait un souvenir.",
        "Une lumière douce remplissait l'espace, pendant que les visages se mélangeaient.",
        "Le sol semblait respirer, et les objets racontaient leur usage.",
        "Tout était familier et pourtant déplacé, sans que rien ne me presse.",
        "Je cherchais quelque chose sans le nommer, et je savais que je rêvais sans me réveiller.",
        "Le temps avançait par vagues, au rythme d'un balancier invisible.",
        "Une porte restait entrouverte, et les couleurs tenaient lieu de mots.",
        "Les sons arrivaient de très loin, jusqu'à ce que tout se dissolve doucement.",
        "Je volais à ras du sol, et mon corps suivait sans effort.",
        "Le décor changeait quand je clignais des yeux, comme si deux journées se touchaient."
    };
    const auto& s = subconscient_.souvenirs;
    std::string e1 = s.empty() ? "le silence" : s[penduleA_.Indice((int)s.size())].resume;
    std::string e2 = s.empty() ? "une lumière" : s[penduleB_.Indice((int)s.size())].resume;
    std::string reve = std::string(FORMULES[penduleA_.Indice(10)])
        + " Il y avait : " + e1 + " — et aussi : " + e2 + ".";
    subconscient_.dernierReve = reve;
    subconscient_.vivaciteDernierReve = 70;
    AjusterEmotion("calme", 10);
    AjusterEmotion("fatigue", -30);
    return reve;
}

std::string NoyauConscience::EtapeDeVie() const {
    double a = description_.age;
    if (a < 2) return "bébé";
    if (a < 12) return "enfant";
    if (a < 18) return "adolescent";
    if (a < 65) return "adulte";
    return "ancien";
}

void NoyauConscience::AvancerTemps(double jours) {
    if (jours <= 0) return;
    joursVecus_ += jours;
    description_.age += jours / 365.25;
    penduleA_.Avancer(0.01, 50);
    penduleB_.Avancer(0.01, 50);
    for (const auto& e : EMOTIONS) {
        double base = e == "calme" ? 40 : 10;
        emotions_[e] = Borner(emotions_[e] + (base - emotions_[e]) * 0.05 * jours,
                              0, PlafondEmotion(e));
    }
    AjusterEmotion("faim", 4 * jours);
    AjusterEmotion("fatigue", 6 * jours);
    // Ancrage genré : tendance de départ qui s'assouplit avec le vécu.
    petitCerveau_.ancragePoids = Borner(petitCerveau_.ancragePoids - 0.001 * jours, 0.1, 0.6);
    if (subconscient_.vivaciteDernierReve > 0)
        subconscient_.vivaciteDernierReve =
            std::max(0.0, subconscient_.vivaciteDernierReve - 20 * jours);
    MajObjectifs();
}

/* ---------------- Verrou de naissance ---------------- */

int NoyauConscience::DemanderNaissance() {
    pourcentageNaissanceEnAttente_ = penduleA_.Indice(100); // affiché, rien créé
    return pourcentageNaissanceEnAttente_;
}

bool NoyauConscience::ConfirmerNaissance(bool confirmationExplicite) {
    if (pourcentageNaissanceEnAttente_ < 0) return false;
    int pourcentage = pourcentageNaissanceEnAttente_;
    pourcentageNaissanceEnAttente_ = -1;
    if (!confirmationExplicite) return false; // aucune naissance sans le « oui »
    bool ne = penduleB_.Indice(100) < pourcentage;
    if (ne) {
        AjusterEmotion("joie", 30);
        AjusterEmotion("tendresse", 25);
        EnregistrerSouvenir("Une naissance a eu lieu, confirmée explicitement.",
                            {"famille"});
    } else {
        AjusterEmotion("tristesse", 10);
    }
    return ne;
}

/* ---------------- Conversation : cohérence ----------------
 * Réponse directe d'abord ; choix tranché ; mémoire du début ; retour au
 * sujet après détour ; fait absent honnête ; merci ne ferme pas ;
 * friction réfléchissante ; dispute régulée par les plafonds. */

std::string NoyauConscience::Fait(const std::string& cle) const {
    auto it = faitsPercus_.find(cle);
    return it == faitsPercus_.end() ? "" : it->second;
}

std::string NoyauConscience::ChoixTranche(const std::string& a, const std::string& b) {
    double pa = -1, pb = -1;
    for (const auto& kv : description_.preferences) {
        if (Contient(Normaliser(a), kv.first)) pa = kv.second;
        if (Contient(Normaliser(b), kv.first)) pb = kv.second;
    }
    if (pa < 0 && pb < 0) {
        pa = (Hachage(a + description_.nom) % 100) * (1 - petitCerveau_.ancragePoids * 0.2);
        pb = Hachage(b + description_.nom) % 100;
    }
    return pa >= pb ? Trim(a) : Trim(b);
}

std::string NoyauConscience::ReponseDepuisPerception(const std::string& m) const {
    if (Contient(m, "autour") || Contient(m, "tu vois") || Contient(m, "environnement")) {
        std::string f = Fait("environnement");
        return !f.empty() ? "Autour de moi, je perçois : " + f + "."
                          : "Je ne perçois rien de précis autour de moi pour l'instant.";
    }
    if (Contient(m, "meteo") || Contient(m, "pleut")) {
        std::string f = Fait("meteo");
        return !f.empty() ? "De ce que je perçois : " + f + "."
                          : "Je ne perçois pas la météo d'ici, je ne vais pas inventer.";
    }
    if (Contient(m, "jour") || Contient(m, "nuit") || Contient(m, "heure")
            || Contient(m, "moment")) {
        std::string f = Fait("moment");
        return !f.empty() ? "En ce moment : " + f + "."
                          : "Je ne sais pas le moment qu'il est ici, honnêtement.";
    }
    if (Contient(m, "ou es-tu") || Contient(m, "ou sommes") || Contient(m, "position")) {
        std::string f = Fait("position");
        return !f.empty() ? "Je suis " + f + "."
                          : "Je ne sais pas nommer l'endroit où je suis.";
    }
    if (Contient(m, "sante") || Contient(m, "blesse")) {
        std::string f = Fait("sante");
        return !f.empty() ? "Côté santé : " + f + "."
                          : "Je ne ressens rien d'anormal que je puisse nommer.";
    }
    return "";
}

std::string NoyauConscience::RelanceReflechissante(const std::string& message) {
    auto mots = MotsSignificatifs(message);
    std::string sujet = mots.empty() ? sujetCourant_ : *mots.begin();
    std::vector<std::string> formes = {
        "Qu'est-ce qui te fait penser à " + sujet + " ?",
        "Et toi, tu vois " + sujet + " comment ?",
        "Ça te questionne, " + sujet + ", ou ça te rassure ?",
        "Pourquoi " + sujet + " te tient à cœur ?"
    };
    return formes[penduleB_.Indice((int)formes.size())];
}

std::string NoyauConscience::TerminerReponse(const std::string& message,
                                             std::string reponse) {
    if (reponse == derniereReponse_) // anti-répétition
        reponse += " " + RelanceReflechissante(message);
    derniereReponse_ = reponse;
    historique_.push_back({description_.nom, reponse});
    auto mots = MotsSignificatifs(message);
    if (!mots.empty() && *mots.begin() != sujetCourant_) {
        sujetPrecedent_ = sujetCourant_;
        sujetCourant_ = *mots.begin();
    }
    conscient_.attention = sujetCourant_;
    EnregistrerSouvenir("Échange : on m'a dit « " + message + " »", {"conversation"});
    return reponse;
}

std::string NoyauConscience::Repondre(const std::string& message) {
    ++compteurEchanges_;
    if (!premierMessageRecu_) { premierMessage_ = message; premierMessageRecu_ = true; }
    historique_.push_back({"joueur", message});
    std::string m = Normaliser(message);
    std::string reponse;

    // Dispute : colère réelle mais plafonnée (75), réponse ferme et régulée.
    if (Contient(m, "idiot") || Contient(m, "stupide") || Contient(m, "tais-toi")
            || Contient(m, "tu ne vaux rien")) {
        AjusterEmotion("colère", 30);
        AjusterMotif("souffrance", 8);
        EnregistrerSouvenir("On m'a parlé durement : " + message, {"dispute"});
        return TerminerReponse(message,
            "Ça me blesse, et je te le dis franchement. "
            "Je préfère qu'on se parle autrement ; je reste là si tu veux discuter.");
    }

    if (Contient(m, "comment tu t'appelles") || Contient(m, "ton nom")) {
        reponse = "Je m'appelle " + description_.nom + ".";
    } else if (Contient(m, "quel age") || Contient(m, "ton age")) {
        reponse = "J'ai " + std::to_string((int)description_.age) + " ans.";
    } else if (Contient(m, "comment vas") || Contient(m, "comment tu vas")
            || Contient(m, "ca va")) {
        reponse = "Là, je me sens surtout " + EmotionDominante()
                + ". Et toi, comment tu vas ?";
        AjusterEmotion("confiance", 4);
    } else if (Contient(m, "merci")) {
        AjusterEmotion("gratitude", 15);
        reponse = "Ça me fait plaisir. On continue ? "
                + (sujetCourant_.empty() ? std::string("De quoi tu veux parler ?")
                                         : "On parlait de " + sujetCourant_ + ".");
    } else if (Contient(m, " ou ") && Contient(m, "?")) {
        std::string q = message;
        q.erase(std::remove(q.begin(), q.end(), '?'), q.end());
        std::string qMin = q; // minuscules ASCII : longueur en octets préservée
        for (char& c : qMin) if (c >= 'A' && c <= 'Z') c = char(c - 'A' + 'a');
        size_t i = qMin.rfind(" ou ");
        std::string optA = q.substr(0, i), optB = q.substr(i + 4);
        auto motsA = MotsSignificatifs(optA);
        std::string choix = ChoixTranche(optA, optB);
        if (choix == Trim(optA) && !motsA.empty()) choix = *motsA.rbegin();
        reponse = "Je choisis : " + choix + ". C'est celui qui me parle le plus.";
        sujetCourant_ = choix;
    } else if (Contient(m, "premier") && (Contient(m, "dit") || Contient(m, "message"))) {
        reponse = "Au début, tu m'as dit : « " + premierMessage_ + " ».";
    } else if (Contient(m, "reve") && (Contient(m, "dernier")
            || Contient(m, "cette nuit") || Contient(m, "souviens"))) {
        reponse = (!subconscient_.dernierReve.empty()
                   && subconscient_.vivaciteDernierReve > 0)
            ? "Je m'en souviens en partie : " + subconscient_.dernierReve
            : "Je ne me souviens pas d'un rêve récent, honnêtement.";
    } else if (!ReponseDepuisPerception(m).empty()) {
        reponse = ReponseDepuisPerception(m);
    } else if (Contient(m, "reviens") || Contient(m, "on parlait de quoi")
            || Contient(m, "sujet")) {
        std::string sujet = !sujetPrecedent_.empty() ? sujetPrecedent_ : sujetCourant_;
        reponse = sujet.empty()
            ? "On n'avait pas encore de sujet précis ; lance-moi quelque chose."
            : "On parlait de " + sujet + ". On y revient ?";
    } else {
        const Souvenir* s = SouvenirSemblable(message);
        if (s != nullptr) {
            reponse = "Ça me rappelle quelque chose que j'ai vraiment vécu : "
                    + s->resume + " Qu'est-ce que ça te fait, à toi ?";
        } else if (Contient(m, "?")) {
            AjusterMotif("doute", 4);
            reponse = "Honnêtement, je ne sais pas ; ça ne m'est pas arrivé "
                      "et je ne veux pas inventer. Tu peux me raconter, "
                      "ou on explore ça ensemble ?";
        } else {
            reponse = "Je t'écoute. " + RelanceReflechissante(message);
        }
    }

    // Friction réfléchissante : question en retour de temps en temps.
    if (compteurEchanges_ % 4 == 0 && !Contient(reponse, "?"))
        reponse += " " + RelanceReflechissante(message);
    return TerminerReponse(message, reponse);
}

/* ---------------- Discussion / dispute entre personnages ---------------- */

std::string NoyauConscience::DiscuterAvec(NoyauConscience& autre,
                                          const std::string& sujet) {
    std::string mien = Repondre("Parlons de " + sujet + ".");
    std::string sien = autre.Repondre("Parlons de " + sujet + ".");
    AjusterEmotion("confiance", 5);
    autre.AjusterEmotion("confiance", 5);
    EnregistrerSouvenir("Discussion avec " + autre.Nom() + " sur " + sujet + ".",
                        {"discussion"});
    autre.EnregistrerSouvenir("Discussion avec " + Nom() + " sur " + sujet + ".",
                              {"discussion"});
    return Nom() + " : " + mien + "\n" + autre.Nom() + " : " + sien;
}

std::string NoyauConscience::DisputerAvec(NoyauConscience& autre,
                                          const std::string& sujet) {
    AjusterEmotion("colère", 35); // plafonnée à 75
    autre.AjusterEmotion("colère", 30);
    AjusterEmotion("frustration", 20);
    autre.AjusterEmotion("frustration", 20);
    EnregistrerSouvenir("Dispute avec " + autre.Nom() + " sur " + sujet + ".",
                        {"dispute"});
    autre.EnregistrerSouvenir("Dispute avec " + Nom() + " sur " + sujet + ".",
                              {"dispute"});
    return Nom() + " : Je ne suis pas d'accord sur " + sujet
         + ", et ça me met en colère. Mais je ne veux pas te blesser ; "
         + "on peut en reparler quand on sera calmes.";
}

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
// SPECIFICATION SOUVENIRS PARALLELES DE SOMMEIL (texte seulement, aucun jeu reel teste) : source separee etiquetee parallele, emergente seulement pendant le sommeil, de temps en temps, phases qui assemblent une histoire de reve avec images et vecu parallele, rappel partiel au reveil, provenance exacte souvenir parallele de sommeil, aucune fuite eveillee ni en vie privee/familiale/publique ; branchement du vecu GitHub prepare mais NON branche, decision de Frequence requise avant tout alignement ou remplacement de vecu. Fonctions du monde : /me et /moi personnage controle par texte, /action evenement environnement, parentheses action animee.

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
