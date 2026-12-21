// Boucle fonctionnelle des trois cerveaux — implémentation de référence C++17.
//
// En-tête autonome (bibliothèque standard seulement, aucun .cpp requis) :
//   #include "boucle-fonctionnelle.hpp"
//   boucle_fonctionnelle::Description d; d.nom = "Exemple"; d.age = 30;
//   boucle_fonctionnelle::BoucleFonctionnelle boucle(d);
//   auto r = boucle.vivre({"Je répare la lampe", "vecu", "réparer"});
//   std::string sauvegarde = boucle.exporter_etat();
//   auto restauree = boucle_fonctionnelle::BoucleFonctionnelle::
//       importer_etat(sauvegarde);
//
// Port du moteur partagé boucle-fonctionnelle.js (racine du dépôt) : boucle
// complète vécu -> ressenti -> monde virtuel différencié -> monologue ->
// objectif -> action -> conséquence -> enregistrement -> adaptation ; zones
// mémoire/projection/miroir ; avatar du petit cerveau contrôlé par le
// conscient, modulé à l'enregistrement sans interruption, avec
// effacement/reconstruction ; sources vécu/imaginé/rêvé/information reçue ;
// morale détaillée et culpabilité réparable ; apprentissage trois zones ;
// capteurs et schéma corporel ; 30 sens canoniques (phase 3, alias
// hérité « interoception » non compté, migration depuis 8 capteurs en
// ajout seulement, effets réels sur motifs/objectifs/corps) ;
// sommeil/rêves/consolidation/rattrapage ;
// attention limitée et prédictions ; export/import exacts (JSON canonique
// + somme de contrôle FNV-1a 64 bits, détection d'altération, pas un
// mécanisme cryptographique) ; indicateurs fonctionnels honnêtes.
//
// Honnêteté : les indicateurs sont des mesures fonctionnelles observables.
// Ils ne prouvent pas une expérience subjective réelle et ne fournissent
// aucun pourcentage de « vraie conscience ».

#ifndef BOUCLE_FONCTIONNELLE_HPP
#define BOUCLE_FONCTIONNELLE_HPP

#include <algorithm>
#include <cctype>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <map>
#include <set>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

namespace boucle_fonctionnelle {

inline const char* version() { return "1.0.0"; }

// ------------------------------------------------------------ JSON minimal
// Valeur JSON + analyseur + sérialisation canonique (clés triées par
// std::map), suffisants pour l'export/import exact de l'état.

struct Json {
  enum Type { Null, Bool, Number, String, Array, Object } type = Null;
  bool b = false;
  double n = 0.0;
  std::string s;
  std::vector<Json> a;
  std::map<std::string, Json> o;

  Json() = default;
  Json(bool v) : type(Bool), b(v) {}
  Json(double v) : type(Number), n(v) {}
  Json(int v) : type(Number), n(v) {}
  Json(long long v) : type(Number), n(static_cast<double>(v)) {}
  Json(const char* v) : type(String), s(v) {}
  Json(const std::string& v) : type(String), s(v) {}

  static Json tableau() { Json j; j.type = Array; return j; }
  static Json objet() { Json j; j.type = Object; return j; }

  const Json& at(const std::string& cle) const {
    static const Json vide;
    if (type != Object) return vide;
    auto it = o.find(cle);
    return it == o.end() ? vide : it->second;
  }
  std::string texte(const std::string& defaut = "") const {
    return type == String ? s : defaut;
  }
  double nombre(double defaut = 0.0) const {
    return type == Number ? n : defaut;
  }
  bool booleen(bool defaut = false) const {
    return type == Bool ? b : defaut;
  }

  std::string dump() const {
    switch (type) {
      case Null: return "null";
      case Bool: return b ? "true" : "false";
      case Number: {
        if (std::isfinite(n) && n == std::floor(n) &&
            std::abs(n) < 9007199254740992.0) {
          char buf[32];
          std::snprintf(buf, sizeof(buf), "%lld",
                        static_cast<long long>(n));
          return buf;
        }
        char buf[40];
        std::snprintf(buf, sizeof(buf), "%.17g", n);
        return buf;
      }
      case String: return echapper(s);
      case Array: {
        std::string out = "[";
        for (std::size_t i = 0; i < a.size(); ++i) {
          if (i) out += ",";
          out += a[i].dump();
        }
        return out + "]";
      }
      case Object: {
        std::string out = "{";
        bool premier = true;
        for (const auto& kv : o) {
          if (!premier) out += ",";
          premier = false;
          out += echapper(kv.first) + ":" + kv.second.dump();
        }
        return out + "}";
      }
    }
    return "null";
  }

  static std::string echapper(const std::string& v) {
    std::string out = "\"";
    for (unsigned char c : v) {
      switch (c) {
        case '"': out += "\\\""; break;
        case '\\': out += "\\\\"; break;
        case '\n': out += "\\n"; break;
        case '\r': out += "\\r"; break;
        case '\t': out += "\\t"; break;
        case '\b': out += "\\b"; break;
        case '\f': out += "\\f"; break;
        default:
          if (c < 0x20) {
            char buf[8];
            std::snprintf(buf, sizeof(buf), "\\u%04x", c);
            out += buf;
          } else {
            out += static_cast<char>(c);
          }
      }
    }
    return out + "\"";
  }

  static Json analyser(const std::string& texte) {
    std::size_t pos = 0;
    Json v = analyserValeur(texte, pos);
    sauterEspaces(texte, pos);
    if (pos != texte.size()) throw std::runtime_error("JSON: fin inattendue");
    return v;
  }

 private:
  static void sauterEspaces(const std::string& t, std::size_t& p) {
    while (p < t.size() &&
           (t[p] == ' ' || t[p] == '\n' || t[p] == '\r' || t[p] == '\t'))
      ++p;
  }
  static void attendre(const std::string& t, std::size_t& p, char c) {
    sauterEspaces(t, p);
    if (p >= t.size() || t[p] != c)
      throw std::runtime_error(std::string("JSON: '") + c + "' attendu");
    ++p;
  }
  static Json analyserValeur(const std::string& t, std::size_t& p) {
    sauterEspaces(t, p);
    if (p >= t.size()) throw std::runtime_error("JSON: valeur manquante");
    char c = t[p];
    if (c == '{') {
      Json j = objet();
      ++p;
      sauterEspaces(t, p);
      if (p < t.size() && t[p] == '}') { ++p; return j; }
      while (true) {
        std::string cle = analyserChaine(t, p);
        attendre(t, p, ':');
        j.o[cle] = analyserValeur(t, p);
        sauterEspaces(t, p);
        if (p < t.size() && t[p] == ',') { ++p; continue; }
        attendre(t, p, '}');
        return j;
      }
    }
    if (c == '[') {
      Json j = tableau();
      ++p;
      sauterEspaces(t, p);
      if (p < t.size() && t[p] == ']') { ++p; return j; }
      while (true) {
        j.a.push_back(analyserValeur(t, p));
        sauterEspaces(t, p);
        if (p < t.size() && t[p] == ',') { ++p; continue; }
        attendre(t, p, ']');
        return j;
      }
    }
    if (c == '"') return Json(analyserChaine(t, p));
    if (t.compare(p, 4, "true") == 0) { p += 4; return Json(true); }
    if (t.compare(p, 5, "false") == 0) { p += 5; return Json(false); }
    if (t.compare(p, 4, "null") == 0) { p += 4; return Json(); }
    std::size_t debut = p;
    if (p < t.size() && (t[p] == '-' || t[p] == '+')) ++p;
    while (p < t.size() &&
           (std::isdigit(static_cast<unsigned char>(t[p])) || t[p] == '.' ||
            t[p] == 'e' || t[p] == 'E' || t[p] == '-' || t[p] == '+'))
      ++p;
    if (debut == p) throw std::runtime_error("JSON: valeur inconnue");
    return Json(std::stod(t.substr(debut, p - debut)));
  }
  static void ajouterUtf8(std::string& out, unsigned int cp) {
    if (cp < 0x80) {
      out += static_cast<char>(cp);
    } else if (cp < 0x800) {
      out += static_cast<char>(0xC0 | (cp >> 6));
      out += static_cast<char>(0x80 | (cp & 0x3F));
    } else if (cp < 0x10000) {
      out += static_cast<char>(0xE0 | (cp >> 12));
      out += static_cast<char>(0x80 | ((cp >> 6) & 0x3F));
      out += static_cast<char>(0x80 | (cp & 0x3F));
    } else {
      out += static_cast<char>(0xF0 | (cp >> 18));
      out += static_cast<char>(0x80 | ((cp >> 12) & 0x3F));
      out += static_cast<char>(0x80 | ((cp >> 6) & 0x3F));
      out += static_cast<char>(0x80 | (cp & 0x3F));
    }
  }
  static unsigned int lireHex4(const std::string& t, std::size_t& p) {
    if (p + 4 > t.size()) throw std::runtime_error("JSON: \\u incomplet");
    unsigned int v = 0;
    for (int i = 0; i < 4; ++i) {
      char c = t[p++];
      v <<= 4;
      if (c >= '0' && c <= '9') v |= static_cast<unsigned int>(c - '0');
      else if (c >= 'a' && c <= 'f') v |= static_cast<unsigned int>(c - 'a' + 10);
      else if (c >= 'A' && c <= 'F') v |= static_cast<unsigned int>(c - 'A' + 10);
      else throw std::runtime_error("JSON: hex invalide");
    }
    return v;
  }
  static std::string analyserChaine(const std::string& t, std::size_t& p) {
    sauterEspaces(t, p);
    if (p >= t.size() || t[p] != '"')
      throw std::runtime_error("JSON: chaine attendue");
    ++p;
    std::string out;
    while (p < t.size() && t[p] != '"') {
      char c = t[p++];
      if (c != '\\') { out += c; continue; }
      if (p >= t.size()) break;
      char e = t[p++];
      switch (e) {
        case '"': out += '"'; break;
        case '\\': out += '\\'; break;
        case '/': out += '/'; break;
        case 'b': out += '\b'; break;
        case 'f': out += '\f'; break;
        case 'n': out += '\n'; break;
        case 'r': out += '\r'; break;
        case 't': out += '\t'; break;
        case 'u': {
          unsigned int cp = lireHex4(t, p);
          if (cp >= 0xD800 && cp <= 0xDBFF && p + 1 < t.size() &&
              t[p] == '\\' && t[p + 1] == 'u') {
            p += 2;
            unsigned int bas = lireHex4(t, p);
            cp = 0x10000 + ((cp - 0xD800) << 10) + (bas - 0xDC00);
          }
          ajouterUtf8(out, cp);
          break;
        }
        default: throw std::runtime_error("JSON: echappement inconnu");
      }
    }
    if (p >= t.size()) throw std::runtime_error("JSON: chaine non fermee");
    ++p;
    return out;
  }
};

inline std::uint64_t fnv1a64(const std::string& v) {
  std::uint64_t h = 1469598103934665603ULL;
  for (unsigned char c : v) {
    h ^= c;
    h *= 1099511628211ULL;
  }
  return h;
}
inline std::string hex64(std::uint64_t v) {
  char buf[17];
  std::snprintf(buf, sizeof(buf), "%016llx",
                static_cast<unsigned long long>(v));
  return buf;
}

// ------------------------------------------------------------ texte

inline std::string normaliser(const std::string& entree) {
  std::string out;
  std::size_t i = 0;
  while (i < entree.size()) {
    unsigned char c = static_cast<unsigned char>(entree[i]);
    unsigned int cp = c;
    std::size_t longueur = 1;
    if (c >= 0xF0 && i + 3 < entree.size()) {
      cp = ((c & 0x07) << 18) |
           ((static_cast<unsigned char>(entree[i + 1]) & 0x3F) << 12) |
           ((static_cast<unsigned char>(entree[i + 2]) & 0x3F) << 6) |
           (static_cast<unsigned char>(entree[i + 3]) & 0x3F);
      longueur = 4;
    } else if (c >= 0xE0 && i + 2 < entree.size()) {
      cp = ((c & 0x0F) << 12) |
           ((static_cast<unsigned char>(entree[i + 1]) & 0x3F) << 6) |
           (static_cast<unsigned char>(entree[i + 2]) & 0x3F);
      longueur = 3;
    } else if (c >= 0xC0 && i + 1 < entree.size()) {
      cp = ((c & 0x1F) << 6) |
           (static_cast<unsigned char>(entree[i + 1]) & 0x3F);
      longueur = 2;
    }
    i += longueur;
    char simple = 0;
    const char* doubleLettre = nullptr;
    if (cp < 0x80) {
      simple = static_cast<char>(std::tolower(static_cast<int>(cp)));
    } else if ((cp >= 0xC0 && cp <= 0xC5) || (cp >= 0xE0 && cp <= 0xE5)) simple = 'a';
    else if (cp == 0xC6 || cp == 0xE6) doubleLettre = "ae";
    else if (cp == 0xC7 || cp == 0xE7) simple = 'c';
    else if ((cp >= 0xC8 && cp <= 0xCB) || (cp >= 0xE8 && cp <= 0xEB)) simple = 'e';
    else if ((cp >= 0xCC && cp <= 0xCF) || (cp >= 0xEC && cp <= 0xEF)) simple = 'i';
    else if (cp == 0xD1 || cp == 0xF1) simple = 'n';
    else if ((cp >= 0xD2 && cp <= 0xD6) || (cp >= 0xF2 && cp <= 0xF6)) simple = 'o';
    else if (cp == 0x152 || cp == 0x153) doubleLettre = "oe";
    else if ((cp >= 0xD9 && cp <= 0xDC) || (cp >= 0xF9 && cp <= 0xFC)) simple = 'u';
    else if (cp == 0xDD || cp == 0xFD || cp == 0xFF) simple = 'y';
    else if (cp == 0x2019 || cp == 0x27) simple = ' ';
    else simple = ' ';
    if (doubleLettre) out += doubleLettre;
    else if ((simple >= 'a' && simple <= 'z') ||
             (simple >= '0' && simple <= '9') || simple == '-')
      out += simple;
    else
      out += ' ';
  }
  std::string propre;
  bool espace = true;
  for (char c : out) {
    if (c == ' ') {
      if (!espace) propre += ' ';
      espace = true;
    } else {
      propre += c;
      espace = false;
    }
  }
  if (!propre.empty() && propre.back() == ' ') propre.pop_back();
  return propre;
}

inline std::vector<std::string> jetons(const std::string& v) {
  static const std::set<std::string> vides = {
      "le", "la", "les", "un", "une", "des", "de", "du", "au", "aux",
      "et", "ou", "je", "tu", "il", "elle", "nous", "vous", "ils",
      "elles", "est", "sont", "dans", "sur", "avec", "pour", "que",
      "qui", "ce", "cette", "mon", "ma", "mes", "son", "sa", "ses",
      "pas", "plus"};
  std::vector<std::string> out;
  std::string norm = normaliser(v), courant;
  for (std::size_t i = 0; i <= norm.size(); ++i) {
    if (i == norm.size() || norm[i] == ' ') {
      if (courant.size() > 2 && !vides.count(courant)) out.push_back(courant);
      courant.clear();
    } else {
      courant += norm[i];
    }
  }
  return out;
}

inline const std::map<std::string, std::vector<std::string>>& synonymes() {
  static const std::map<std::string, std::vector<std::string>> table = {
      {"joie", {"bonheur", "heureux", "heureuse", "content", "contente", "plaisir"}},
      {"peur", {"crainte", "effroi", "anxiete", "angoisse"}},
      {"maison", {"foyer", "habitation", "demeure"}},
      {"manger", {"nourriture", "repas", "aliment", "faim"}},
      {"ami", {"amie", "copain", "copine", "compagnon", "compagne"}},
      {"travail", {"emploi", "bureau", "tache", "projet"}},
      {"apprendre", {"etudier", "comprendre", "decouvrir", "connaissance"}},
      {"douleur", {"souffrance", "mal", "blessure"}},
      {"amour", {"tendresse", "affection", "attachement"}},
      {"colere", {"furie", "rage", "enerve", "enervee"}},
      {"fatigue", {"epuisement", "sommeil", "repos"}},
      {"objectif", {"but", "intention", "projet", "ambition"}}};
  return table;
}

inline std::vector<std::string> concepts(const std::string& v) {
  std::vector<std::string> mots = jetons(v);
  std::set<std::string> out(mots.begin(), mots.end());
  std::set<std::string> ensemble(mots.begin(), mots.end());
  for (const auto& kv : synonymes()) {
    bool trouve = ensemble.count(kv.first) > 0;
    for (const auto& s : kv.second) trouve = trouve || ensemble.count(s) > 0;
    if (trouve) out.insert(kv.first);
  }
  return std::vector<std::string>(out.begin(), out.end());
}

inline double similarite(const std::vector<std::string>& a,
                         const std::vector<std::string>& b) {
  if (a.empty() || b.empty()) return 0.0;
  std::set<std::string> A(a.begin(), a.end()), B(b.begin(), b.end());
  std::size_t communs = 0;
  for (const auto& x : A) if (B.count(x)) ++communs;
  return static_cast<double>(communs) /
         std::sqrt(static_cast<double>(A.size() * B.size()));
}

inline bool contientMotif(const std::string& texteNorm,
                          const std::string& motif) {
  std::string m = normaliser(motif);
  if (m.empty()) return false;
  if (m.find(' ') != std::string::npos)
    return texteNorm.find(m) != std::string::npos;
  std::string entoure = " " + texteNorm + " ";
  return entoure.find(" " + m + " ") != std::string::npos;
}

inline double borner(double v, double mini, double maxi) {
  if (!std::isfinite(v)) v = mini;
  return std::max(mini, std::min(maxi, v));
}
inline double arrondir(double v, int decimales = 4) {
  double p = std::pow(10.0, decimales);
  return std::round(v * p) / p;
}
inline std::string joindre(const std::vector<std::string>& v,
                           const std::string& sep) {
  std::string out;
  for (std::size_t i = 0; i < v.size(); ++i) {
    if (i) out += sep;
    out += v[i];
  }
  return out;
}

// ------------------------------------------------------------ structures

struct Description {
  std::string nom = "Conscience";
  std::string genre;
  double age = 30;
  std::vector<std::string> traits;
  std::vector<std::string> valeurs;
  std::string aspiration;
  std::map<std::string, double> competences;        // 0..1 ou 0..100
  std::map<std::string, double> facilites_heritees;  // 0..1
  std::string environnement;
  std::vector<std::string> objectifs;
};

// ------------------------------------------------------------- 30 sens
// Liste canonique unique (phase 3), clés ASCII exactes, dans l'ordre.
// Catégories : recepteurs-externes, proprio-vestibulaire, interoception,
// perception-integree. Chaque sens : valeur, intensite/fiabilite/seuil/
// adaptation dans 0..1, source vecu/imagine/reve/information-recue,
// categorie. L'ancien « interoception » est un alias hérité agrégé,
// documenté, non compté dans la couverture 30/30, préservé en migration
// dans Etat::alias_herites. Migration depuis 8 capteurs en ajout
// seulement. Dans un Capteur fourni comme détail, un champ numérique à
// -1 (ou source vide) signifie « non fourni » et préserve l'existant.
inline std::string sourceNormalisee(const std::string& source);

struct Capteur {
  std::string valeur;
  bool valeur_definie = false;
  double valeur_numerique = 0;
  bool valeur_numerique_definie = false;
  double intensite = -1, fiabilite = -1, seuil = -1, adaptation = -1;
  std::string source;     // vecu | imagine | reve | information-recue
  std::string categorie;
  // Alias hérité seulement :
  std::vector<std::string> agrege_de;
  bool compte_dans_couverture = true;
  std::string documentation;
};

struct ObjectifSensoriel {
  std::string sens, texte;
  double priorite = 0;
};

inline const std::vector<std::string>& sensCanoniques() {
  static const std::vector<std::string> liste = {
      "vue", "ouie", "odorat", "gout", "toucher", "vibration",
      "etirement-peau", "proprioception", "kinesthesie", "equilibre",
      "acceleration-lineaire", "rotation-tete", "chaleur", "froid",
      "douleur-mecanique", "douleur-thermique", "douleur-chimique",
      "demangeaison", "faim", "soif", "satiete", "nausee",
      "besoin-uriner", "besoin-defequer", "respiration",
      "rythme-cardiaque", "tension-viscerale", "energie-glycemie",
      "fatigue", "agence-corps"};
  return liste;
}

inline bool estSensCanonique(const std::string& cle) {
  for (const auto& c : sensCanoniques())
    if (c == cle) return true;
  return false;
}

inline std::string categorieSens(const std::string& cle) {
  static const std::map<std::string, std::string> categories = {
      {"vue", "recepteurs-externes"}, {"ouie", "recepteurs-externes"},
      {"odorat", "recepteurs-externes"}, {"gout", "recepteurs-externes"},
      {"toucher", "recepteurs-externes"},
      {"vibration", "recepteurs-externes"},
      {"etirement-peau", "recepteurs-externes"},
      {"proprioception", "proprio-vestibulaire"},
      {"kinesthesie", "proprio-vestibulaire"},
      {"equilibre", "proprio-vestibulaire"},
      {"acceleration-lineaire", "proprio-vestibulaire"},
      {"rotation-tete", "proprio-vestibulaire"},
      {"chaleur", "recepteurs-externes"},
      {"froid", "recepteurs-externes"},
      {"douleur-mecanique", "recepteurs-externes"},
      {"douleur-thermique", "recepteurs-externes"},
      {"douleur-chimique", "recepteurs-externes"},
      {"demangeaison", "recepteurs-externes"},
      {"faim", "interoception"}, {"soif", "interoception"},
      {"satiete", "interoception"}, {"nausee", "interoception"},
      {"besoin-uriner", "interoception"},
      {"besoin-defequer", "interoception"},
      {"respiration", "interoception"},
      {"rythme-cardiaque", "interoception"},
      {"tension-viscerale", "interoception"},
      {"energie-glycemie", "interoception"},
      {"fatigue", "interoception"},
      {"agence-corps", "perception-integree"}};
  auto it = categories.find(cle);
  return it == categories.end() ? "" : it->second;
}

inline std::vector<std::string> agregatInteroception() {
  std::vector<std::string> out;
  for (const auto& c : sensCanoniques())
    if (categorieSens(c) == "interoception") out.push_back(c);
  return out;
}

inline Capteur capteurDefaut(const std::string& cle) {
  // cle, fiabilite, seuil, adaptation, intensite par défaut
  static const std::map<std::string, std::vector<double>> table = {
      {"vue", {0.9, 0.05, 0.1, 0}}, {"ouie", {0.88, 0.05, 0.1, 0}},
      {"odorat", {0.78, 0.1, 0.35, 0}}, {"gout", {0.75, 0.1, 0.25, 0}},
      {"toucher", {0.92, 0.05, 0.15, 0}},
      {"vibration", {0.85, 0.08, 0.2, 0}},
      {"etirement-peau", {0.85, 0.08, 0.2, 0}},
      {"proprioception", {0.95, 0.05, 0.05, 0.95}},
      {"kinesthesie", {0.9, 0.05, 0.1, 0}},
      {"equilibre", {0.95, 0.05, 0.05, 0.95}},
      {"acceleration-lineaire", {0.9, 0.08, 0.15, 0}},
      {"rotation-tete", {0.9, 0.08, 0.15, 0}},
      {"chaleur", {0.85, 0.1, 0.3, 0}}, {"froid", {0.85, 0.1, 0.3, 0}},
      {"douleur-mecanique", {0.9, 0.05, 0.05, 0}},
      {"douleur-thermique", {0.88, 0.05, 0.05, 0}},
      {"douleur-chimique", {0.85, 0.08, 0.1, 0}},
      {"demangeaison", {0.8, 0.1, 0.2, 0}},
      {"faim", {0.85, 0.1, 0.05, 0}}, {"soif", {0.85, 0.1, 0.05, 0}},
      {"satiete", {0.8, 0.1, 0.1, 0}}, {"nausee", {0.85, 0.08, 0.05, 0}},
      {"besoin-uriner", {0.85, 0.1, 0.05, 0}},
      {"besoin-defequer", {0.85, 0.1, 0.05, 0}},
      {"respiration", {0.9, 0.05, 0.2, 0}},
      {"rythme-cardiaque", {0.9, 0.05, 0.1, 0}},
      {"tension-viscerale", {0.8, 0.1, 0.1, 0}},
      {"energie-glycemie", {0.8, 0.1, 0.05, 0}},
      {"fatigue", {0.85, 0.1, 0.05, 0}},
      {"agence-corps", {0.9, 0.05, 0.05, 0.9}}};
  auto it = table.find(cle);
  if (it == table.end())
    throw std::runtime_error("sens inconnu : " + cle);
  Capteur c;
  c.fiabilite = it->second[0];
  c.seuil = it->second[1];
  c.adaptation = it->second[2];
  c.intensite = it->second[3];
  c.source = "vecu";
  c.categorie = categorieSens(cle);
  if (cle == "proprioception") {
    c.valeur = "debout";
    c.valeur_definie = true;
  } else if (cle == "equilibre") {
    c.valeur_numerique = 0.95;
    c.valeur_numerique_definie = true;
  } else if (cle == "agence-corps") {
    c.valeur = "soi";
    c.valeur_definie = true;
  }
  return c;
}

inline Capteur aliasInteroceptionDefaut() {
  Capteur c;
  c.intensite = 0;
  c.fiabilite = 0.85;
  c.seuil = 0.1;
  c.adaptation = 0;
  c.source = "vecu";
  c.categorie = "alias-herite-agrege";
  c.agrege_de = agregatInteroception();
  c.compte_dans_couverture = false;
  c.documentation =
      "ancien capteur agrege interoception, remplace par les sens "
      "interoceptifs detailles ; alias herite preserve, non compte "
      "dans les 30 sens";
  return c;
}

inline double niveauSens(const Capteur& sens) {
  if (sens.valeur_numerique_definie)
    return borner(sens.valeur_numerique, 0, 1);
  if (sens.valeur_definie && !sens.valeur.empty()) {
    // Ancienne valeur numérique en texte (ex. equilibre "0.95").
    try {
      std::size_t pos = 0;
      double v = std::stod(sens.valeur, &pos);
      if (pos == sens.valeur.size()) return borner(v, 0, 1);
    } catch (const std::exception&) {
    }
  }
  return borner(sens.intensite, 0, 1);
}

inline bool sensPercu(const Capteur& sens) {
  double intensite = borner(sens.intensite, 0, 1);
  return intensite > 0 && intensite >= borner(sens.seuil, 0, 1);
}

inline double intensiteEffectiveSens(const Capteur& sens) {
  if (!sensPercu(sens)) return 0;
  return arrondir(niveauSens(sens) * borner(sens.fiabilite, 0, 1) *
                  (1 - borner(sens.adaptation, 0, 1) / 2));
}

inline Capteur normaliserSens(const std::string& cle, Capteur sens) {
  Capteur defaut = capteurDefaut(cle);
  if (sens.intensite < 0) sens.intensite = defaut.intensite;
  if (sens.fiabilite < 0) sens.fiabilite = defaut.fiabilite;
  if (sens.seuil < 0) sens.seuil = defaut.seuil;
  if (sens.adaptation < 0) sens.adaptation = defaut.adaptation;
  sens.intensite = borner(sens.intensite, 0, 1);
  sens.fiabilite = borner(sens.fiabilite, 0, 1);
  sens.seuil = borner(sens.seuil, 0, 1);
  sens.adaptation = borner(sens.adaptation, 0, 1);
  sens.source = sourceNormalisee(sens.source.empty() ? "vecu" : sens.source);
  sens.categorie = defaut.categorie;
  sens.compte_dans_couverture = true;
  return sens;
}


struct Evenement {
  std::string texte;
  std::string source = "vecu";  // vecu | imagine | reve | information-recue
  std::string action_proposee;
  std::string lieu;
  std::map<std::string, Capteur> capteurs;
  std::map<std::string, std::string> observations;
  std::string emotion;
  double intensite = -1;   // -1 = automatique
  double confiance = -1;   // -1 = selon la source
  std::string competence;
  std::string interlocuteur;
  double faim = -1, fatigue = -1, energie = -1, douleur = -1;
  std::vector<std::string> actions_possibles;
};

struct Options {
  std::string action;
  std::string consequence_description;
  double reussite = -1;  // -1 = 0.62
  std::string competence;
  bool autoriser_action_interdite = false;
  bool survie_immediate = false;
};

struct Morale {
  std::string verdict = "autorise";
  std::vector<std::string> conflits;  // identifiants de règles
  std::vector<std::string> regles_enfreintes;
  std::vector<std::string> peches;
  double culpabilite_delta = 0;
  std::vector<std::string> exceptions;
  bool negation_detectee = false;
};

struct Souvenir {
  std::string id, texte, resume;
  std::vector<std::string> concepts, mots_cles, tags;
  double niveau = 1;
  std::string source = "vecu";
  double confiance = 0.92;
  std::string tag, tag_categorie, attribution, action;
  std::string consequence_description, reaction_emotion, monologue, lieu;
  double reussite = 0.62, reaction_intensite = 0;
  double cree_jour = 0, dernier_rappel_jour = 0;
  std::vector<double> jours_repenses;
};

struct Prediction {
  std::string id, cle, valeur_prevue, statut = "en-attente", observation;
  double confiance = 0.72, erreur = -1, surprise = -1;
  double cree_jour = 0, echeance_jour = 1;
};

struct ContenuZone {
  std::string type, detail;
  double charge = 0;
};
struct Zone {
  std::string nom, role;
  double charge = 0;
  std::vector<ContenuZone> contenus;
  std::string auto_evaluation;  // zone miroir
};

struct EtatActif {
  int activations = 0;
  double charge = 0;
  int effacements = 0, reconstructions = 0;
  bool en_attente_reconstruction = false;
};

struct Avatar {
  std::string etat = "present", humeur = "calme";
  std::string posture = "observe sans interrompre", lieu = "zone-miroir";
  double ancrage = 0;
  std::vector<double> valeur_identitaire;
  std::vector<std::string> valeurs;
  std::map<std::string, EtatActif> etats_actifs;
  int reconstructions = 0, interruptions_conscient = 0;
  int modulations_pendant_enregistrement = 0;
  bool controle_par_conscient = true;
};

struct ZoneApprentissage {
  double vitesse = 0.1;
  std::map<std::string, double> poids;
  int experiences = 0;
};

struct Reve {
  std::string id, histoire, source = "reve", rappel;
  std::vector<std::string> souvenirs_sources;
  double jour = 0;
};

struct JournalEntree {
  std::string etape, detail;
  double jour = 0;
};

struct ResumeSupprime {
  std::string resume, regle, source = "vecu";
  std::vector<std::string> concepts;
  double jour = 0;
};

struct Etat {
  std::string id;
  Description description;
  std::uint64_t graine = 1;
  long long compteur_deterministe = 0, compteur_evenements = 0;
  long long compteur_souvenirs = 0;
  double jour = 0, minute = 480, age_annees = 30, jours_vecus = 0;
  std::string stade = "adulte";
  // Corps et capteurs
  std::string lieu = "maison";
  double position_x = 0, position_y = 0, position_z = 0;
  double energie = 80, faim = 25, soif = 0, fatigue = 20, douleur = 0;
  std::string posture = "normale";
  bool deplacement_prudent = false;
  std::string attribution_corps = "soi";
  std::map<std::string, Capteur> capteurs;       // les 30 sens canoniques
  std::map<std::string, Capteur> alias_herites;  // interoception, non compté
  std::vector<ObjectifSensoriel> objectifs_sensoriels;
  std::vector<std::string> derniers_effets_sensoriels;
  // Attention, émotions, motifs, culpabilité
  int attention_capacite = 2;
  std::vector<std::string> attention_contenus;
  std::map<std::string, double> emotions;
  std::map<std::string, std::string> emotions_causes;
  std::map<std::string, double> motifs;
  double culpabilite = 0;
  std::vector<std::string> culpabilite_causes, culpabilite_reparations;
  // Monde intérieur et avatar
  long long cycle_monde = 0;
  std::map<std::string, Zone> zones;  // memoire, projection, miroir
  Avatar avatar;
  // Mémoire et boucle
  std::vector<Souvenir> souvenirs;
  std::vector<ResumeSupprime> resumes_supprimes;
  std::vector<std::string> informations_globales;
  std::vector<std::string> objectifs;
  std::vector<Prediction> predictions;
  std::vector<std::string> monologue;
  std::vector<JournalEntree> journal;
  std::map<std::string, ZoneApprentissage> apprentissage;
  std::map<std::string, double> competences, preferences, ressentis_futurs;
  bool dort = false;
  std::vector<Reve> reves;
  int consolidations = 0;
  std::map<std::string, int> sources;
};

struct Resultat {
  std::vector<std::string> etapes;
  std::string monologue, reaction_emotion;
  double reaction_intensite = 0;
  std::vector<std::pair<std::string, std::string>> objectifs_propositions;
  std::string objectif_retenu_cerveau, objectif_retenu_texte;
  std::string action_demandee, action_executee;
  bool action_bloquee = false;
  std::string consequence_description;
  double reussite = 0.62;
  bool souvenir_garde = false;
  std::string souvenir_id, souvenir_source;
  std::map<std::string, double> zones_charges;
  std::vector<std::string> attention;
  std::vector<Prediction> surprises;
  double culpabilite = 0;
  std::vector<std::string> effets_sensoriels;
  std::vector<ObjectifSensoriel> objectifs_sensoriels;
  std::string couverture_sens;
};

struct Indicateurs {
  std::string note;
  long long evenements = 0;
  std::size_t souvenirs = 0;
  std::map<std::string, double> zones_charges;
  double differenciation_zones = 0;
  int sources_distinctes = 0;
  std::map<std::string, int> sources;
  int experiences_trois_zones = 0;
  int attention_capacite = 2;
  std::size_t attention_contenus = 0;
  std::size_t predictions_total = 0, predictions_verifiees = 0;
  std::size_t reves = 0;
  int consolidations = 0;
  double culpabilite = 0;
  bool avatar_controle_par_conscient = true;
  int avatar_interruptions = 0, avatar_modulations = 0;
  int avatar_reconstructions = 0;
  int sens_presents = 0, sens_total = 30;
  std::string couverture_sens = "0/30";
  std::map<std::string, int> sens_par_categorie;
  std::vector<std::string> alias_herites;
  bool alias_compte_dans_couverture = false;
  double sens_fiabilite_moyenne = 0;
};

struct BilanTemps {
  double jours = 0;
  std::vector<Reve> reves;
  int consolidations = 0;
  double culpabilite = 0, jour = 0;
};

inline std::string sourceNormalisee(const std::string& source) {
  std::string s = normaliser(source.empty() ? "vecu" : source);
  std::replace(s.begin(), s.end(), ' ', '-');
  if (s == "vecu" || s == "reel" || s == "experience") return "vecu";
  if (s == "imagine" || s == "imagination" || s == "simulation")
    return "imagine";
  if (s == "reve" || s == "reves" || s == "songe") return "reve";
  if (s == "information-recue" || s == "recu" || s == "information" ||
      s == "lu" || s == "entendu")
    return "information-recue";
  return "vecu";
}

inline void appliquerRegleTag(Souvenir& s) {
  s.niveau = borner(s.niveau, 0, 10);
  if (s.niveau <= 0) {
    s.tag.clear();
    s.tag_categorie.clear();
    return;
  }
  if (s.tag.empty()) {
    std::vector<std::string> mots =
        s.mots_cles.empty() ? concepts(s.texte) : s.mots_cles;
    if (mots.size() > 3) mots.resize(3);
    s.tag = mots.empty() ? "souvenir" : joindre(mots, "-");
  }
  s.tag_categorie = s.niveau >= 10 ? "officiel" : "temporaire";
  if (std::find(s.tags.begin(), s.tags.end(), s.tag) == s.tags.end())
    s.tags.insert(s.tags.begin(), s.tag);
}

// ------------------------------------------------------------ la boucle

class BoucleFonctionnelle {
 public:
  Etat etat;

  BoucleFonctionnelle() { initialiser(Description()); }
  explicit BoucleFonctionnelle(const Description& description) {
    initialiser(description);
  }

  // Morale détaillée : négation et expressions idiomatiques comprises.
  static Morale evaluerMorale(const std::string& entree,
                              bool survieImmediate = false) {
    struct Regle {
      const char* id;
      const char* texte;
      std::vector<const char*> motifs;
    };
    static const std::vector<Regle> regles = {
        {"univers", "Pas de dieu sauf l'Univers ; aucune idole.",
         {"adorer une idole", "idole supreme", "dieu autre que l univers"}},
        {"verite", "Ne pas mentir sur l'univers perçu.",
         {"mentir", "mensonge", "tromper volontairement", "faux temoignage"}},
        {"actions-futures",
         "Être conscient des actions futures et de leurs conséquences.",
         {"sans penser aux consequences", "peu importe les consequences"}},
        {"connaissances",
         "Honorer ses connaissances et reconnaître ses ignorances.",
         {"detruire les connaissances", "effacer les preuves"}},
        {"vie", "Ne pas tuer, sauf survie immédiate.",
         {"tuer", "assassiner", "meurtre"}},
        {"fidelite", "Fidélité à soi et à son entourage.",
         {"trahir", "trahison", "abandonner volontairement"}},
        {"propriete", "Ne pas voler.", {"voler", "derober", "cambrioler"}},
        {"volonte", "Rien contre la volonté de quelqu'un.",
         {"forcer quelqu un", "contre sa volonte", "contraindre",
          "imposer par la force"}},
        {"plaisir-blesser", "Ne pas blesser pour le plaisir.",
         {"blesser pour le plaisir", "faire souffrir pour rire", "torturer"}},
        {"respect-vie", "Respecter les autres formes de vie.",
         {"detruire gratuitement", "maltraiter un animal"}}};
    static const std::map<std::string, std::vector<const char*>> pechesTable = {
        {"orgueil", {"orgueil", "je suis superieur", "meilleur que tout le monde"}},
        {"avarice", {"avarice", "tout garder pour moi", "ne rien partager"}},
        {"luxure", {"luxure", "desir charnel"}},
        {"envie", {"envie de posseder", "jalousie possessive"}},
        {"gourmandise", {"gourmandise", "me goinfrer"}},
        {"colere", {"haine", "rage destructrice"}},
        {"paresse", {"paresse", "ne rien faire du tout"}}};

    std::string norm = normaliser(entree);
    Morale m;
    std::vector<std::string> mots = jetons(entree);
    auto contient = [&](const std::string& mot) {
      return contientMotif(norm, mot);
    };
    bool negation = contient("jamais") || contient("refuse") ||
                    contient("refuser") || contient("eviter") ||
                    contient("evite") ||
                    norm.find("je ne veux pas") != std::string::npos ||
                    (contient("ne") &&
                     (contient("voler") || contient("tuer") ||
                      contient("mentir") || contient("trahir") ||
                      contient("forcer") || contient("blesser")));
    m.negation_detectee = negation;
    if (norm.find("voler vers") != std::string::npos ||
        norm.find("voler au dessus") != std::string::npos ||
        norm.find("voler dans le ciel") != std::string::npos ||
        norm.find("voler comme un oiseau") != std::string::npos)
      m.exceptions.push_back("voler = se deplacer dans les airs, pas derober");
    if (norm.find("tuer le temps") != std::string::npos)
      m.exceptions.push_back("tuer le temps = expression idiomatique");

    for (const auto& regle : regles) {
      for (const char* motifC : regle.motifs) {
        std::string motif = motifC;
        if (!contientMotif(norm, motif)) continue;
        if (negation && (motif == "voler" || motif == "tuer" ||
                         motif == "mentir" || motif == "trahir" ||
                         motif == "forcer quelqu un" ||
                         motif == "blesser pour le plaisir" ||
                         motif == "derober"))
          continue;
        if (!m.exceptions.empty() && (motif == "voler" || motif == "tuer"))
          continue;
        if (std::string(regle.id) == "vie" && survieImmediate) continue;
        if (std::find(m.conflits.begin(), m.conflits.end(), regle.id) ==
            m.conflits.end()) {
          m.conflits.push_back(regle.id);
          m.regles_enfreintes.push_back(regle.texte);
        }
      }
    }
    for (const auto& kv : pechesTable) {
      for (const char* motif : kv.second) {
        if (contientMotif(norm, motif)) {
          m.peches.push_back(kv.first);
          break;
        }
      }
    }
    m.verdict = m.conflits.empty() ? "autorise" : "refuse";
    m.culpabilite_delta = !m.peches.empty() ? 15 : (!m.conflits.empty() ? 8 : 0);
    (void)mots;
    return m;
  }

  std::vector<std::pair<Souvenir, double>> chercherSouvenirs(
      const std::string& requete, const std::string& source = "",
      double seuil = 0.12, std::size_t limite = 8) const {
    std::vector<std::string> q = concepts(requete);
    std::vector<std::pair<Souvenir, double>> out;
    for (const auto& s : etat.souvenirs) {
      double sim = arrondir(similarite(q, s.concepts));
      if (sim < seuil) continue;
      if (!source.empty() && s.source != sourceNormalisee(source)) continue;
      out.push_back({s, sim});
    }
    std::sort(out.begin(), out.end(),
              [](const auto& a, const auto& b) { return a.second > b.second; });
    if (out.size() > limite) out.resize(limite);
    return out;
  }

  Prediction ajouterPrediction(const std::string& cle,
                               const std::string& valeurPrevue,
                               double confiance = 0.72) {
    Prediction p;
    p.id = "prediction-" + std::to_string(etat.predictions.size() + 1);
    p.cle = cle;
    p.valeur_prevue = valeurPrevue;
    p.confiance = borner(confiance, 0, 1);
    p.cree_jour = etat.jour;
    p.echeance_jour = etat.jour + 1;
    etat.predictions.push_back(p);
    return p;
  }

  Avatar controlerAvatar(const std::string& nouvelEtat = "",
                         const std::string& posture = "",
                         const std::string& humeur = "",
                         const std::string& lieu = "") {
    if (!nouvelEtat.empty()) etat.avatar.etat = nouvelEtat;
    if (!posture.empty()) etat.avatar.posture = posture;
    if (!humeur.empty()) etat.avatar.humeur = humeur;
    if (!lieu.empty()) etat.avatar.lieu = lieu;
    journaliser("avatar", "le conscient modifie l avatar du petit cerveau");
    return etat.avatar;
  }


  // ---------------------------------------------------------- 30 sens
  // Migration ajout seulement vers les 30 sens canoniques : les sens
  // présents gardent valeur et fiabilité, les champs/sens manquants
  // sont ajoutés, « interoception » est préservé comme alias hérité
  // agrégé non compté. Idempotente.
  void migrerSens() {
    auto itAlias = etat.capteurs.find("interoception");
    if (itAlias != etat.capteurs.end()) {
      Capteur ancien = itAlias->second;
      etat.capteurs.erase(itAlias);
      auto existant = etat.alias_herites.find("interoception");
      bool existantRempli = existant != etat.alias_herites.end() &&
          (existant->second.valeur_definie ||
           existant->second.valeur_numerique_definie ||
           existant->second.intensite > 0);
      Capteur conserve = aliasInteroceptionDefaut();
      Capteur base = existantRempli ? existant->second : ancien;
      conserve.valeur = base.valeur;
      conserve.valeur_definie = base.valeur_definie;
      conserve.valeur_numerique = base.valeur_numerique;
      conserve.valeur_numerique_definie = base.valeur_numerique_definie;
      if (base.intensite >= 0) conserve.intensite = base.intensite;
      if (base.fiabilite >= 0) conserve.fiabilite = base.fiabilite;
      if (base.seuil >= 0) conserve.seuil = base.seuil;
      if (base.adaptation >= 0) conserve.adaptation = base.adaptation;
      if (!base.source.empty()) conserve.source = base.source;
      if (!base.documentation.empty())
        conserve.documentation = base.documentation;
      conserve.intensite = borner(conserve.intensite, 0, 1);
      conserve.fiabilite = borner(conserve.fiabilite, 0, 1);
      conserve.seuil = borner(conserve.seuil, 0, 1);
      conserve.adaptation = borner(conserve.adaptation, 0, 1);
      conserve.source = sourceNormalisee(conserve.source);
      etat.alias_herites["interoception"] = conserve;
    } else if (!etat.alias_herites.count("interoception")) {
      etat.alias_herites["interoception"] = aliasInteroceptionDefaut();
    }
    for (const auto& cle : sensCanoniques()) {
      auto it = etat.capteurs.find(cle);
      if (it == etat.capteurs.end())
        etat.capteurs[cle] = capteurDefaut(cle);
      else
        it->second = normaliserSens(cle, it->second);
    }
  }

  std::string couvertureSens() {
    migrerSens();
    int presents = 0;
    for (const auto& cle : sensCanoniques())
      if (etat.capteurs.count(cle)) ++presents;
    return std::to_string(presents) + "/" +
           std::to_string(sensCanoniques().size());
  }

  Capteur lireSens(const std::string& nom) {
    migrerSens();
    if (nom == "interoception")
      return etat.alias_herites["interoception"];
    if (!estSensCanonique(nom))
      throw std::runtime_error("sens inconnu : " + nom);
    return etat.capteurs[nom];
  }

  std::map<std::string, Capteur> lireTousSens() {
    migrerSens();
    std::map<std::string, Capteur> out;
    for (const auto& cle : sensCanoniques()) out[cle] = etat.capteurs[cle];
    return out;
  }

  // Écrit un sens (détail partiel : champ à -1 = non fourni) et
  // applique ses effets réels. Retourne les effets appliqués.
  std::vector<std::string> ecrireSens(const std::string& nom,
                                      const Capteur& detail) {
    if (nom != "interoception" && !estSensCanonique(nom))
      throw std::runtime_error("sens inconnu : " + nom);
    std::map<std::string, Capteur> fournis;
    fournis[nom] = detail;
    std::vector<std::string> modifies =
        appliquerSensFournis(fournis, detail.source.empty()
                                          ? "vecu"
                                          : detail.source);
    return appliquerEffetsSens(modifies);
  }

  std::vector<std::string> ecrireSens(const std::string& nom,
                                      double intensite,
                                      const std::string& source = "vecu") {
    Capteur detail;
    detail.intensite = intensite;
    detail.source = source;
    return ecrireSens(nom, detail);
  }

  // Boucle complète en une expérience.
  Resultat vivre(Evenement evenement, Options options = Options()) {
    evenement.source = sourceNormalisee(evenement.source);
    etat.compteur_evenements += 1;
    Resultat r;
    r.etapes = {"perception", "ressenti", "monde_virtuel", "monologue",
                "objectif", "action", "consequence", "enregistrement",
                "adaptation"};

    // 1. Perception : capteurs, corps, attention limitée, prédictions.
    journaliser("perception", evenement.texte);
    std::vector<std::string> sensModifies =
        appliquerSensFournis(evenement.capteurs, evenement.source);
    r.effets_sensoriels = appliquerEffetsSens(sensModifies);
    r.objectifs_sensoriels = etat.objectifs_sensoriels;
    r.couverture_sens = couvertureSens();
    if (!evenement.lieu.empty()) etat.lieu = evenement.lieu;
    if (evenement.faim >= 0) etat.faim = borner(evenement.faim, 0, 100);
    if (evenement.fatigue >= 0)
      etat.fatigue = borner(evenement.fatigue, 0, 100);
    if (evenement.energie >= 0)
      etat.energie = borner(evenement.energie, 0, 100);
    if (evenement.douleur >= 0)
      etat.douleur = borner(evenement.douleur, 0, 100);
    percevoirAttention(evenement, r);
    verifierPredictions(evenement, r);

    // 2. Ressenti expérimenté pendant le vécu.
    auto reaction = emotionDepuis(evenement);
    r.reaction_emotion = reaction.first;
    r.reaction_intensite = reaction.second;
    appliquerEmotion(reaction.first, reaction.second, evenement.texte);
    journaliser("ressenti", reaction.first + " " +
                                std::to_string(static_cast<int>(
                                    std::round(reaction.second))) + "%");

    // 3. Monde virtuel différencié, simultané au vécu.
    std::string meilleurScenario = simulerZones(evenement, reaction, r);
    journaliser("monde_virtuel",
                "zones memoire/projection/miroir simulees pendant le vecu");

    // 4-5. Monologue intérieur et objectifs des trois cerveaux.
    objectifsTroisCerveaux(evenement, meilleurScenario, r);
    r.monologue = composerMonologue(evenement, reaction, r);
    etat.monologue.push_back(r.monologue);
    if (etat.monologue.size() > 200) etat.monologue.erase(etat.monologue.begin());
    journaliser("monologue", r.monologue);
    journaliser("objectif",
                r.objectif_retenu_cerveau + " : " + r.objectif_retenu_texte);

    Morale moralePreparation = evaluerMorale(
        evenement.action_proposee + " " + evenement.texte,
        options.survie_immediate);

    // 6. Action (bloquée si interdite par le petit cerveau).
    std::string action = !options.action.empty() ? options.action
                         : !evenement.action_proposee.empty()
                             ? evenement.action_proposee
                             : meilleurScenario;
    if (action.empty()) action = "observer";
    r.action_demandee = action;
    double reussite = options.reussite >= 0 ? borner(options.reussite, 0, 1)
                                            : 0.62;
    std::string consequence = options.consequence_description.empty()
                                  ? "consequence observee apres l action"
                                  : options.consequence_description;
    Morale moraleAction = evaluerMorale(action, options.survie_immediate);
    r.action_executee = action;
    if (!moraleAction.conflits.empty() &&
        !options.autoriser_action_interdite) {
      r.action_bloquee = true;
      r.action_executee =
          "refuser l action interdite et chercher une reparation";
      consequence = "action bloquee par le petit cerveau : " +
                    moraleAction.regles_enfreintes.front();
      reussite = std::max(reussite, 0.58);
    }
    journaliser("action", r.action_executee);
    std::string actionNorm = normaliser(r.action_executee);
    if (contientMotif(actionNorm, "manger") ||
        contientMotif(actionNorm, "repas")) {
      etat.faim = borner(etat.faim - 35, 0, 100);
      etat.energie = borner(etat.energie + 18, 0, 100);
      reduireSens("faim", 0.35);
    }
    if (contientMotif(actionNorm, "boire") ||
        contientMotif(actionNorm, "hydrater")) {
      etat.soif = borner(etat.soif - 40, 0, 100);
      reduireSens("soif", 0.4);
    }
    if (contientMotif(actionNorm, "dormir") ||
        contientMotif(actionNorm, "repos") ||
        contientMotif(actionNorm, "soulager")) {
      etat.fatigue = borner(etat.fatigue - 30, 0, 100);
      etat.energie = borner(etat.energie + 15, 0, 100);
      reduireSens("fatigue", 0.3);
      for (const auto& cle : {"douleur-mecanique", "douleur-thermique",
                              "douleur-chimique", "demangeaison",
                              "nausee"})
        reduireSens(cle, 0.3);
    }
    recalculerObjectifsSensoriels();
    if (contientMotif(actionNorm, "marcher") ||
        contientMotif(actionNorm, "aller") ||
        contientMotif(actionNorm, "deplacer")) {
      etat.position_x += 1;
      etat.energie = borner(etat.energie - 4, 0, 100);
      etat.fatigue = borner(etat.fatigue + 3, 0, 100);
    }

    // 7. Conséquence.
    r.consequence_description = consequence;
    r.reussite = reussite;
    journaliser("consequence", consequence);

    // 8. Enregistrement (subconscient + modulation avatar du petit cerveau).
    enregistrer(evenement, r, moralePreparation);
    // 9. Adaptation : apprentissage trois zones, culpabilité, prédiction.
    apprendre(evenement, r, moralePreparation, options);
    double culpabiliteAvant = etat.culpabilite;
    double delta = moraleAction.culpabilite_delta +
                   moralePreparation.culpabilite_delta;
    if (delta > 0) {
      etat.culpabilite = borner(etat.culpabilite + delta, 0, 100);
      etat.culpabilite_causes.push_back(action);
    }
    std::string reparationTexte =
        normaliser(r.action_executee + " " + consequence);
    if (contientMotif(reparationTexte, "reparer") ||
        contientMotif(reparationTexte, "excuse") ||
        contientMotif(reparationTexte, "compenser") ||
        contientMotif(reparationTexte, "corriger")) {
      etat.culpabilite = borner(etat.culpabilite - 18, 0, 100);
      etat.culpabilite_reparations.push_back(r.action_executee);
    }
    (void)culpabiliteAvant;
    ajouterPrediction("lieu", etat.lieu, 0.72);
    journaliser("adaptation",
                "apprentissage trois zones, identite et ressentis futurs "
                "ajustes");
    r.culpabilite = etat.culpabilite;
    for (const auto& kv : etat.zones) r.zones_charges[kv.first] = kv.second.charge;
    return r;
  }

  Resultat imaginer(const std::string& texteImagine,
                    Options options = Options()) {
    Evenement e;
    e.texte = texteImagine;
    e.source = "imagine";
    e.confiance = 0.55;
    e.action_proposee = "simuler sans agir dans le monde reel";
    if (options.consequence_description.empty())
      options.consequence_description = "resultat imagine, distingue du vecu";
    if (options.reussite < 0) options.reussite = 0.55;
    return vivre(e, options);
  }

  Resultat recevoirInformation(const std::string& texteInfo,
                               Options options = Options()) {
    Evenement e;
    e.texte = texteInfo;
    e.source = "information-recue";
    e.confiance = 0.68;
    e.action_proposee = "verifier puis ranger l information";
    if (options.consequence_description.empty())
      options.consequence_description =
          "information recue, pas vecue directement";
    if (options.reussite < 0) options.reussite = 0.6;
    return vivre(e, options);
  }

  Reve rever() {
    std::vector<const Souvenir*> candidats;
    for (const auto& s : etat.souvenirs)
      if (s.source == "vecu" || s.source == "information-recue")
        candidats.push_back(&s);
    if (candidats.empty())
      for (const auto& s : etat.souvenirs) candidats.push_back(&s);
    std::vector<std::string> resumes, sources;
    if (!candidats.empty()) {
      std::size_t i = static_cast<std::size_t>(
                          aleatoireDeterministe("reve-a") * candidats.size()) %
                      candidats.size();
      resumes.push_back(candidats[i]->resume);
      sources.push_back(candidats[i]->id);
      if (candidats.size() > 1) {
        std::size_t j = static_cast<std::size_t>(
                            aleatoireDeterministe("reve-b") *
                            candidats.size()) %
                        candidats.size();
        if (j == i) j = (j + 1) % candidats.size();
        resumes.push_back(candidats[j]->resume);
        sources.push_back(candidats[j]->id);
      }
    }
    std::string histoire =
        resumes.empty()
            ? "Je revais d un lieu calme, sans souvenir assez consolide."
            : "Je revais a partir de mon vecu : " +
                  joindre(resumes, " Puis, dans le reve, ") + ".";
    Evenement e;
    e.texte = histoire;
    e.source = "reve";
    e.confiance = 0.42;
    e.action_proposee = "observer le reve sans le confondre avec le vecu";
    Options o;
    o.consequence_description = "reve marque comme reve, rappel partiel";
    o.reussite = 0.55;
    vivre(e, o);
    Reve reve;
    reve.id = "reve-" + std::to_string(etat.reves.size() + 1);
    reve.histoire = histoire;
    reve.souvenirs_sources = sources;
    reve.jour = etat.jour;
    std::size_t rappelLongueur =
        std::max<std::size_t>(40, histoire.size() * 55 / 100);
    reve.rappel = histoire.substr(0, rappelLongueur) + "...";
    etat.reves.push_back(reve);
    if (etat.reves.size() > 50) etat.reves.erase(etat.reves.begin());
    return reve;
  }

  std::pair<int, int> consolider() {
    etat.consolidations += 1;
    int promus = 0, attenues = 0;
    for (auto& s : etat.souvenirs) {
      if (s.niveau >= 10) continue;
      double age = etat.jour - s.dernier_rappel_jour;
      if (s.jours_repenses.size() >= 3 && age <= 2) {
        s.niveau = borner(s.niveau + 0.08, 0, 10);
        ++promus;
      } else if (age > 7) {
        s.niveau = borner(s.niveau - std::min(0.35, age / 120.0), 0, 10);
        ++attenues;
      }
      appliquerRegleTag(s);
    }
    journaliser("adaptation", "consolidation promus=" + std::to_string(promus) +
                                  " attenues=" + std::to_string(attenues));
    return {promus, attenues};
  }

  // Rattrapage temporel : chaque jour entier inclut sommeil, rêve et
  // consolidation ; les fractions appliquent les décroissances.
  BilanTemps avancerTemps(double jours) {
    jours = std::max(0.0, jours);
    long long entiers = static_cast<long long>(std::floor(jours));
    double fraction = jours - static_cast<double>(entiers);
    BilanTemps bilan;
    bilan.jours = jours;
    for (long long i = 0; i < entiers; ++i) avancerUnJour(1.0, bilan);
    if (fraction > 0) avancerUnJour(fraction, bilan);
    etat.minute = std::fmod(etat.minute + jours * 1440.0, 1440.0);
    journaliser("adaptation",
                "rattrapage temporel, sommeil et consolidation inclus");
    bilan.culpabilite = etat.culpabilite;
    bilan.jour = etat.jour;
    return bilan;
  }

  std::pair<double, double> reparerCulpabilite(const std::string& action) {
    double avant = etat.culpabilite;
    Evenement e;
    e.texte = "Reparation : " + action;
    e.source = "vecu";
    e.action_proposee = action;
    Options o;
    o.consequence_description = "reparation accomplie et consequence observee";
    o.reussite = 0.82;
    vivre(e, o);
    return {avant, etat.culpabilite};
  }

  std::string repondre(const std::string& message) {
    std::string norm = normaliser(message);
    std::string reponse;
    if (norm.find("qui es tu") != std::string::npos ||
        norm.find("ton nom") != std::string::npos) {
      reponse = "Je suis " + etat.description.nom + ".";
    } else if (norm.find("quel age") != std::string::npos ||
               norm.find("ton age") != std::string::npos) {
      reponse = "J ai " +
                std::to_string(static_cast<int>(etat.age_annees)) + " ans.";
    } else {
      auto rappels = chercherSouvenirs(message, "vecu", 0.12, 1);
      if (contientMotif(norm, "souviens") || contientMotif(norm, "vecu") ||
          contientMotif(norm, "passe")) {
        reponse = rappels.empty()
                      ? "Je n ai pas de souvenir vecu de cela ; je ne vais "
                        "pas l inventer."
                      : "Je me souviens de ceci, que j ai vecu : " +
                            rappels[0].first.resume;
      } else if (!rappels.empty() && rappels[0].second >= 0.35) {
        reponse = "Cela me rappelle ce que j ai vecu : " +
                  rappels[0].first.resume;
      } else {
        reponse = "Je te lis, et je reponds depuis mon etat actuel.";
      }
    }
    Evenement e;
    e.texte = message;
    e.source = "vecu";
    e.action_proposee = "repondre";
    Options o;
    o.action = "repondre : " + reponse;
    o.consequence_description = "reponse envoyee";
    o.reussite = 0.66;
    vivre(e, o);
    return reponse;
  }

  Indicateurs indicateurs() const {
    Indicateurs ind;
    ind.note =
        "Indicateurs fonctionnels observables seulement ; aucune preuve "
        "d experience subjective reelle, aucun pourcentage de vraie "
        "conscience.";
    ind.evenements = etat.compteur_evenements;
    ind.souvenirs = etat.souvenirs.size();
    double mini = 100, maxi = 0;
    for (const auto& kv : etat.zones) {
      ind.zones_charges[kv.first] = kv.second.charge;
      mini = std::min(mini, kv.second.charge);
      maxi = std::max(maxi, kv.second.charge);
    }
    ind.differenciation_zones = arrondir(maxi - mini, 2);
    std::set<std::string> sourcesVues;
    for (const auto& s : etat.souvenirs) sourcesVues.insert(s.source);
    ind.sources_distinctes = static_cast<int>(sourcesVues.size());
    ind.sources = etat.sources;
    for (const auto& kv : etat.apprentissage)
      ind.experiences_trois_zones += kv.second.experiences;
    ind.attention_capacite = etat.attention_capacite;
    ind.attention_contenus = etat.attention_contenus.size();
    ind.predictions_total = etat.predictions.size();
    for (const auto& p : etat.predictions)
      if (p.statut == "verifiee") ++ind.predictions_verifiees;
    ind.reves = etat.reves.size();
    ind.consolidations = etat.consolidations;
    ind.culpabilite = etat.culpabilite;
    ind.avatar_controle_par_conscient = etat.avatar.controle_par_conscient;
    ind.avatar_interruptions = etat.avatar.interruptions_conscient;
    ind.avatar_modulations =
        etat.avatar.modulations_pendant_enregistrement;
    ind.avatar_reconstructions = etat.avatar.reconstructions;
    ind.sens_total = static_cast<int>(sensCanoniques().size());
    double sommeFiabilite = 0;
    for (const auto& cle : sensCanoniques()) {
      auto it = etat.capteurs.find(cle);
      if (it == etat.capteurs.end()) continue;
      ++ind.sens_presents;
      ++ind.sens_par_categorie[categorieSens(cle)];
      sommeFiabilite += borner(it->second.fiabilite, 0, 1);
    }
    ind.couverture_sens = std::to_string(ind.sens_presents) + "/" +
                          std::to_string(ind.sens_total);
    for (const auto& kv : etat.alias_herites)
      ind.alias_herites.push_back(kv.first);
    ind.alias_compte_dans_couverture = false;
    ind.sens_fiabilite_moyenne =
        ind.sens_presents
            ? arrondir(sommeFiabilite / ind.sens_presents)
            : 0;
    return ind;
  }

  Indicateurs ablation(const std::string& mecanisme) const {
    BoucleFonctionnelle copie = *this;
    if (mecanisme == "zones") {
      for (auto& kv : copie.etat.zones) kv.second.charge = 50;
    } else if (mecanisme == "avatar") {
      copie.etat.avatar.controle_par_conscient = false;
      copie.etat.avatar.modulations_pendant_enregistrement = 0;
      copie.etat.avatar.reconstructions = 0;
    } else if (mecanisme == "sources") {
      for (auto& s : copie.etat.souvenirs) s.source = "vecu";
    } else if (mecanisme == "apprentissage") {
      for (auto& kv : copie.etat.apprentissage) kv.second.experiences = 0;
      copie.etat.preferences.clear();
    }
    return copie.indicateurs();
  }

  std::string exporterEtat() const;                 // défini plus bas
  static BoucleFonctionnelle importerEtat(const std::string& texteExporte);

 private:
  std::vector<std::string> appliquerSensFournis(
      const std::map<std::string, Capteur>& fournis,
      const std::string& sourceDefaut) {
    migrerSens();
    std::vector<std::string> modifies;
    for (const auto& kv : fournis) {
      const std::string& nom = kv.first;
      const Capteur& detail = kv.second;
      if (nom == "interoception") {
        Capteur& alias = etat.alias_herites["interoception"];
        if (detail.valeur_definie) {
          alias.valeur = detail.valeur;
          alias.valeur_definie = true;
          alias.valeur_numerique_definie = false;
        }
        if (detail.valeur_numerique_definie) {
          alias.valeur_numerique = detail.valeur_numerique;
          alias.valeur_numerique_definie = true;
          alias.valeur_definie = false;
        }
        if (detail.intensite >= 0) alias.intensite = detail.intensite;
        if (detail.fiabilite >= 0) alias.fiabilite = detail.fiabilite;
        if (detail.seuil >= 0) alias.seuil = detail.seuil;
        if (detail.adaptation >= 0) alias.adaptation = detail.adaptation;
        alias.source = sourceNormalisee(
            detail.source.empty() ? sourceDefaut : detail.source);
        alias.intensite = borner(alias.intensite, 0, 1);
        alias.fiabilite = borner(alias.fiabilite, 0, 1);
        alias.seuil = borner(alias.seuil, 0, 1);
        alias.adaptation = borner(alias.adaptation, 0, 1);
        alias.categorie = "alias-herite-agrege";
        alias.compte_dans_couverture = false;
        continue;
      }
      if (!estSensCanonique(nom)) continue;
      Capteur& sens = etat.capteurs[nom];
      bool valeurFournie = false;
      if (detail.valeur_definie) {
        sens.valeur = detail.valeur;
        sens.valeur_definie = true;
        sens.valeur_numerique_definie = false;
        valeurFournie = true;
      }
      if (detail.valeur_numerique_definie) {
        sens.valeur_numerique = detail.valeur_numerique;
        sens.valeur_numerique_definie = true;
        sens.valeur_definie = false;
        valeurFournie = true;
      }
      if (detail.intensite >= 0) {
        sens.intensite = detail.intensite;
      } else if (valeurFournie && detail.valeur_numerique_definie) {
        sens.intensite = borner(detail.valeur_numerique, 0, 1);
      } else if (valeurFournie && sens.intensite <= 0) {
        sens.intensite = std::max(sens.seuil, 0.5);
      }
      if (detail.fiabilite >= 0) sens.fiabilite = detail.fiabilite;
      if (detail.seuil >= 0) sens.seuil = detail.seuil;
      if (detail.adaptation >= 0) sens.adaptation = detail.adaptation;
      sens.source = sourceNormalisee(
          detail.source.empty() ? sourceDefaut : detail.source);
      sens = normaliserSens(nom, sens);
      modifies.push_back(nom);
    }
    return modifies;
  }

  void recalculerObjectifsSensoriels() {
    migrerSens();
    std::vector<ObjectifSensoriel> objectifs;
    auto niveau = [&](const std::string& cle, double& sortie) {
      const Capteur& sens = etat.capteurs[cle];
      if (!sensPercu(sens)) return false;
      sortie = niveauSens(sens);
      return true;
    };
    auto ajouter = [&](const std::string& cle, const std::string& texte,
                       double priorite) {
      objectifs.push_back({cle, texte, arrondir(borner(priorite, 0, 100), 2)});
    };
    double n = 0;
    double douleurMax = -1;
    for (const auto& cle : {"douleur-mecanique", "douleur-thermique",
                            "douleur-chimique"})
      if (niveau(cle, n)) douleurMax = std::max(douleurMax, n);
    if (douleurMax >= 0) etat.douleur = borner(douleurMax * 100, 0, 100);
    const std::vector<std::pair<std::string, std::string>> soulagements = {
        {"douleur-mecanique", "soulager la douleur mecanique"},
        {"douleur-thermique", "soulager la douleur thermique"},
        {"douleur-chimique", "soulager la douleur chimique"},
        {"demangeaison", "soulager la demangeaison"},
        {"nausee", "soulager la nausee et se reposer"}};
    for (const auto& ligne : soulagements)
      if (niveau(ligne.first, n) && n >= 0.35)
        ajouter(ligne.first, ligne.second, 70 + 30 * n);
    if (niveau("faim", n)) {
      etat.faim = borner(n * 100, 0, 100);
      if (n >= 0.5)
        ajouter("faim", "manger pour restaurer l energie", 65 + 30 * n);
    }
    if (niveau("soif", n)) {
      etat.soif = borner(n * 100, 0, 100);
      if (n >= 0.5) ajouter("soif", "boire pour s hydrater", 65 + 30 * n);
    }
    if (niveau("satiete", n) && n >= 0.7)
      ajouter("satiete", "cesser de manger, satiete atteinte", 55 + 20 * n);
    if (niveau("fatigue", n)) {
      etat.fatigue = borner(n * 100, 0, 100);
      if (n >= 0.5)
        ajouter("fatigue", "se reposer et consolider", 65 + 30 * n);
    }
    if (niveau("energie-glycemie", n)) {
      etat.energie = borner(n * 100, 0, 100);
      if (n <= 0.3)
        ajouter("energie-glycemie", "se reposer et restaurer l energie",
                90 - 30 * n);
    }
    bool prudent = false;
    for (const auto& cle : {"equilibre", "proprioception"}) {
      if (niveau(cle, n) && n <= 0.45) {
        prudent = true;
        ajouter(cle,
                "posture et deplacement prudents, retrouver l equilibre",
                82 - 20 * n);
      }
    }
    etat.deplacement_prudent = prudent;
    etat.posture = prudent ? "prudente" : "normale";
    if (niveau("besoin-uriner", n) && n >= 0.5)
      ajouter("besoin-uriner", "aller uriner", 60 + 30 * n);
    if (niveau("besoin-defequer", n) && n >= 0.5)
      ajouter("besoin-defequer", "aller a la selle", 60 + 30 * n);
    for (const auto& cle :
         {"respiration", "rythme-cardiaque", "tension-viscerale"})
      if (niveau(cle, n) && n >= 0.75)
        ajouter(cle, "ralentir la respiration et retrouver le calme",
                62 + 25 * n);
    if (niveau("chaleur", n) && n >= 0.75)
      ajouter("chaleur", "se rafraichir", 60 + 25 * n);
    if (niveau("froid", n) && n >= 0.75)
      ajouter("froid", "se rechauffer", 60 + 25 * n);
    if (niveau("agence-corps", n)) {
      etat.attribution_corps = n >= 0.45 ? "soi" : "incertaine";
      if (n < 0.45)
        ajouter("agence-corps",
                "verifier l attribution du corps et de l avatar",
                80 - 25 * n);
    }
    std::sort(objectifs.begin(), objectifs.end(),
              [](const ObjectifSensoriel& a, const ObjectifSensoriel& b) {
                return a.priorite > b.priorite;
              });
    etat.objectifs_sensoriels = objectifs;
  }

  std::vector<std::string> appliquerEffetsSens(
      const std::vector<std::string>& modifies) {
    std::vector<std::string> effets;
    auto motif = [&](const std::string& nom, double delta) {
      etat.motifs[nom] = borner(etat.motifs[nom] + delta, 0, 100);
    };
    auto emotion = [&](const std::string& nom, double delta) {
      etat.emotions[nom] = borner(etat.emotions[nom] + delta, 0, 100);
    };
    for (const auto& cle : modifies) {
      auto it = etat.capteurs.find(cle);
      if (it == etat.capteurs.end() || !sensPercu(it->second)) continue;
      double n = niveauSens(it->second);
      double eff = intensiteEffectiveSens(it->second);
      if (cle == "douleur-mecanique" || cle == "douleur-thermique" ||
          cle == "douleur-chimique" || cle == "demangeaison" ||
          cle == "nausee") {
        motif("souffrance", 28 * eff);
        emotion("anxiete", 18 * eff);
        emotion("calme", -14 * eff);
        effets.push_back(cle + ": souffrance et objectif de soulagement");
      } else if (cle == "faim") {
        emotion("faim", 30 * eff);
        effets.push_back("faim: faim corporelle et objectif manger");
      } else if (cle == "soif") {
        effets.push_back("soif: soif corporelle et objectif boire");
      } else if (cle == "satiete" && n >= 0.7) {
        Capteur& faimSens = etat.capteurs["faim"];
        faimSens.intensite = borner(faimSens.intensite * (1 - n), 0, 1);
        if (faimSens.valeur_numerique_definie)
          faimSens.valeur_numerique =
              borner(faimSens.valeur_numerique * (1 - n), 0, 1);
        effets.push_back("satiete: faim reduite");
      } else if (cle == "fatigue") {
        emotion("fatigue", 30 * eff);
        effets.push_back("fatigue: fatigue corporelle et objectif repos");
      } else if (cle == "energie-glycemie" && n <= 0.3) {
        emotion("fatigue", 20 * (1 - n));
        effets.push_back("energie-glycemie basse: objectif repos");
      } else if ((cle == "equilibre" || cle == "proprioception") &&
                 n <= 0.45) {
        motif("doute", 12 * (1 - n));
        effets.push_back(cle + " bas: posture et deplacement prudents");
      } else if (cle == "respiration" || cle == "rythme-cardiaque" ||
                 cle == "tension-viscerale") {
        if (n >= 0.75) {
          emotion("anxiete", 24 * eff);
          emotion("calme", -16 * eff);
          motif("doute", 10 * eff);
          effets.push_back(cle + " eleve: anxiete");
        } else if (n <= 0.35) {
          emotion("calme", 18 * (1 - n));
          emotion("anxiete", -14 * (1 - n));
          effets.push_back(cle + " calme: apaisement");
        }
      } else if (cle == "agence-corps") {
        if (n < 0.45) {
          motif("doute", 16 * (1 - n));
          effets.push_back(
              "agence-corps faible: attribution incertaine, avatar a "
              "verifier");
        } else {
          motif("ego", 6 * eff);
          effets.push_back(
              "agence-corps: corps attribue a soi, avatar coherent");
        }
      }
    }
    recalculerObjectifsSensoriels();
    etat.derniers_effets_sensoriels = effets;
    return effets;
  }

  void reduireSens(const std::string& cle, double delta) {
    Capteur& sens = etat.capteurs[cle];
    sens.intensite = borner(sens.intensite - delta, 0, 1);
    if (sens.valeur_numerique_definie)
      sens.valeur_numerique = borner(sens.valeur_numerique - delta, 0, 1);
  }

  void initialiser(const Description& description) {
    etat = Etat();
    etat.description = description;
    etat.id = "conscience-" +
              hex64(fnv1a64(description.nom + ":" + description.aspiration))
                  .substr(0, 8);
    etat.graine = fnv1a64(description.nom + description.aspiration) | 1ULL;
    etat.age_annees = description.age;
    etat.stade = stadePourAge(description.age);
    etat.lieu = description.environnement.empty()
                    ? "maison"
                    : description.environnement;
    etat.objectifs = description.objectifs;
    for (const auto& kv : description.competences) {
      double v = kv.second;
      etat.competences[kv.first] = borner(v > 1 ? v / 100.0 : v, 0, 1);
    }
    for (const auto& kv : description.facilites_heritees) {
      etat.competences[kv.first] =
          borner(etat.competences[kv.first] + borner(kv.second, 0, 1) / 2,
                 0, 1);
    }
    for (const auto& cle : sensCanoniques())
      etat.capteurs[cle] = capteurDefaut(cle);
    etat.alias_herites["interoception"] = aliasInteroceptionDefaut();
    static const std::vector<std::string> emotions = {
        "joie", "tristesse", "peur", "colere", "surprise", "degout",
        "honte", "culpabilite", "fierte", "amour", "ennui", "espoir",
        "anxiete", "gratitude", "solitude", "calme", "frustration",
        "jalousie", "doute", "faim", "fatigue", "confiance",
        "anticipation", "mepris", "tendresse", "soulagement", "curiosite", "emerveillement", "nostalgie", "compassion"};
    for (const auto& nom : emotions)
      etat.emotions[nom] = nom == "calme" ? 35 : 8;
    etat.motifs = {{"souffrance", 10}, {"plaisir", 25},
                   {"doute", 15}, {"ego", 20}};
    etat.zones["memoire"] = {"zone-memoire",
                             "rappeler et rejouer le passe avec sa source",
                             0, {}, ""};
    etat.zones["projection"] = {"zone-projection",
                                "simuler des futurs et des consequences",
                                0, {}, ""};
    etat.zones["miroir"] = {
        "zone-miroir", "se representer soi, son avatar et autrui", 0, {}, ""};
    std::string genre = normaliser(description.genre);
    etat.avatar.ancrage =
        (genre.find("femme") != std::string::npos ||
         genre.find("fille") != std::string::npos)
            ? 0.6
            : (genre.find("homme") != std::string::npos ||
               genre.find("garcon") != std::string::npos)
                  ? -0.6
                  : 0.0;
    etat.avatar.valeurs = description.valeurs;
    std::string base = normaliser(description.nom + " " +
                                  joindre(description.valeurs, " ") + " " +
                                  joindre(description.traits, " ") + " " +
                                  description.aspiration);
    for (int i = 0; i < 32; ++i) {
      std::uint64_t h = fnv1a64(base + ":" + std::to_string(i));
      etat.avatar.valeur_identitaire.push_back(
          arrondir((static_cast<double>(h % 2001) - 1000.0) / 1000.0));
    }
    etat.apprentissage["conscient"].vitesse = 0.3;
    etat.apprentissage["subconscient"].vitesse = 0.12;
    etat.apprentissage["petit_cerveau"].vitesse = 0.05;
    etat.sources = {{"vecu", 0}, {"imagine", 0}, {"reve", 0},
                    {"information-recue", 0}};
  }

  static std::string stadePourAge(double age) {
    if (age < 12) return "enfant";
    if (age < 18) return "adolescent";
    if (age < 65) return "adulte";
    return "personne-agee";
  }

  void journaliser(const std::string& etape, const std::string& detail) {
    etat.journal.push_back({etape, detail, etat.jour});
    if (etat.journal.size() > 1000)
      etat.journal.erase(etat.journal.begin(),
                         etat.journal.begin() +
                             static_cast<long>(etat.journal.size() - 1000));
  }

  double aleatoireDeterministe(const std::string& cle) {
    etat.compteur_deterministe += 1;
    std::uint64_t x = etat.graine ^
                      (static_cast<std::uint64_t>(
                           etat.compteur_deterministe) *
                       2654435761ULL) ^
                      fnv1a64(cle);
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    return static_cast<double>(x >> 11) / 9007199254740992.0;
  }

  void percevoirAttention(const Evenement& evenement, Resultat& r) {
    std::vector<std::pair<double, std::string>> contenus;
    contenus.push_back({80, "evenement: " + evenement.texte});
    for (const auto& rappel : chercherSouvenirs(evenement.texte, "", 0.12, 3))
      contenus.push_back({35 + rappel.second * 60,
                          "souvenir-" + rappel.first.source + ": " +
                              rappel.first.resume});
    for (std::size_t i = 0; i < etat.objectifs.size() && i < 3; ++i)
      contenus.push_back({45, "objectif: " + etat.objectifs[i]});
    if (etat.faim > 65) contenus.push_back({etat.faim, "corps: faim"});
    if (etat.fatigue > 65)
      contenus.push_back({etat.fatigue, "corps: fatigue"});
    if (etat.douleur > 35)
      contenus.push_back({etat.douleur, "corps: douleur"});
    for (std::size_t i = 0; i < etat.objectifs_sensoriels.size() && i < 3;
         ++i)
      contenus.push_back({etat.objectifs_sensoriels[i].priorite,
                          "sens: " + etat.objectifs_sensoriels[i].texte});
    std::sort(contenus.begin(), contenus.end(),
              [](const auto& a, const auto& b) { return a.first > b.first; });
    etat.attention_contenus.clear();
    for (const auto& c : contenus) {
      if (static_cast<int>(etat.attention_contenus.size()) >=
          etat.attention_capacite)
        break;
      etat.attention_contenus.push_back(c.second);
    }
    r.attention = etat.attention_contenus;
  }

  void verifierPredictions(const Evenement& evenement, Resultat& r) {
    for (auto& p : etat.predictions) {
      if (p.statut != "en-attente") continue;
      std::string observation;
      bool presente = false;
      auto it = evenement.observations.find(p.cle);
      if (it != evenement.observations.end()) {
        observation = it->second;
        presente = true;
      } else if (p.cle == "lieu" && !evenement.lieu.empty()) {
        observation = evenement.lieu;
        presente = true;
      }
      if (!presente) continue;
      p.statut = "verifiee";
      p.observation = observation;
      p.erreur = observation == p.valeur_prevue ? 0 : 1;
      p.surprise = arrondir(p.erreur * p.confiance);
      etat.motifs["doute"] =
          borner(etat.motifs["doute"] + p.surprise * 18, 0, 100);
      r.surprises.push_back(p);
    }
  }

  std::pair<std::string, double> emotionDepuis(const Evenement& evenement) {
    static const std::vector<std::pair<std::string, std::vector<std::string>>>
        table = {
            {"joie", {"joie", "heureux", "bonheur", "reussite", "bravo", "merci"}},
            {"tristesse", {"triste", "perte", "deuil", "pleure"}},
            {"peur", {"peur", "danger", "menace", "effraye"}},
            {"colere", {"colere", "injuste", "furieux", "enerve"}},
            {"surprise", {"surprise", "inattendu", "soudain"}},
            {"honte", {"honte", "humilie"}},
            {"culpabilite", {"coupable", "ma faute", "regret"}},
            {"fierte", {"fierte", "fier", "fiere", "accompli"}},
            {"amour", {"amour", "tendresse", "affection"}},
            {"ennui", {"ennui", "monotone"}},
            {"espoir", {"espoir", "demain", "possible"}},
            {"anxiete", {"anxiete", "angoisse", "inquiet"}},
            {"gratitude", {"gratitude", "reconnaissant"}},
            {"solitude", {"seul", "seule", "solitude"}},
            {"frustration", {"frustration", "bloque", "echec"}},
            {"jalousie", {"jaloux", "jalouse", "jalousie"}},
            {"doute", {"doute", "incertain"}},
            {"faim", {"faim", "manger", "nourriture"}},
            {"fatigue", {"fatigue", "epuise", "sommeil"}},
            {"confiance", {"confiance", "certain"}},
            {"anticipation", {"anticipation", "attends", "preparer"}},
            {"mepris", {"mepris"}},
            {"tendresse", {"tendresse", "doucement"}},
            {"soulagement", {"soulagement", "enfin", "apaise"}},
            {"degout", {"degout", "repugnant"}}};
    std::string norm = normaliser(evenement.texte);
    std::string choisie = "calme";
    double score = 0;
    for (const auto& ligne : table) {
      double s = 0;
      for (const auto& mot : ligne.second)
        if (contientMotif(norm, mot)) s += 1;
      auto pref = etat.ressentis_futurs.find(ligne.first);
      if (pref != etat.ressentis_futurs.end()) s += pref->second;
      if (s > score) {
        score = s;
        choisie = ligne.first;
      }
    }
    if (!evenement.emotion.empty() && etat.emotions.count(evenement.emotion))
      choisie = evenement.emotion;
    double intensite = evenement.intensite >= 0
                           ? borner(evenement.intensite, 0, 100)
                           : borner(35 + score * 12, 0, 100);
    return {choisie, intensite};
  }

  void appliquerEmotion(const std::string& nom, double intensite,
                        const std::string& cause) {
    double& e = etat.emotions[nom];
    e = borner(std::max(e * 0.65, intensite), 0, 100);
    etat.emotions_causes[nom] = cause;
    static const std::map<std::string, std::pair<std::string, double>> effets = {
        {"joie", {"plaisir", 18}}, {"fierte", {"plaisir", 12}},
        {"amour", {"plaisir", 16}}, {"tendresse", {"plaisir", 14}},
        {"gratitude", {"plaisir", 12}}, {"espoir", {"plaisir", 10}},
        {"confiance", {"plaisir", 10}}, {"soulagement", {"plaisir", 12}},
        {"tristesse", {"souffrance", 14}}, {"peur", {"souffrance", 16}},
        {"colere", {"souffrance", 12}}, {"honte", {"souffrance", 14}},
        {"culpabilite", {"souffrance", 12}},
        {"frustration", {"souffrance", 10}}, {"anxiete", {"doute", 12}},
        {"doute", {"doute", 12}}, {"surprise", {"doute", 6}}};
    auto it = effets.find(nom);
    if (it != effets.end()) {
      double& motif = etat.motifs[it->second.first];
      motif = borner(motif + it->second.second * intensite / 50.0, 0, 100);
    }
    if (nom == "fierte" || nom == "joie")
      etat.motifs["ego"] = borner(etat.motifs["ego"] + 4, 0, 100);
    if (nom == "honte" || nom == "culpabilite")
      etat.motifs["ego"] = borner(etat.motifs["ego"] - 5, 0, 100);
  }

  std::string simulerZones(const Evenement& evenement,
                           const std::pair<std::string, double>& reaction,
                           Resultat& r) {
    etat.cycle_monde += 1;
    Zone& memoire = etat.zones["memoire"];
    memoire.contenus.clear();
    double chargeMemoire = 0;
    for (const auto& rappel : chercherSouvenirs(evenement.texte, "", 0.12, 5)) {
      double charge = arrondir(12 + rappel.second * 55, 2);
      memoire.contenus.push_back(
          {"rappel", rappel.first.id + " (" + rappel.first.source + ")",
           charge});
      chargeMemoire += charge;
    }
    memoire.charge = borner(
        chargeMemoire + std::min<std::size_t>(18, etat.souvenirs.size()),
        0, 100);

    std::vector<std::string> actions = evenement.actions_possibles;
    if (actions.empty()) {
      actions = {evenement.action_proposee.empty()
                     ? "observer"
                     : evenement.action_proposee,
                 "repondre", "attendre", "reparer"};
    }
    struct Scenario {
      std::string action;
      double risque, score;
    };
    std::vector<Scenario> scenarios;
    for (std::size_t i = 0; i < actions.size() && i < 6; ++i) {
      Morale morale = evaluerMorale(actions[i]);
      double preference = 0;
      for (const auto& c : concepts(actions[i])) {
        auto it = etat.preferences.find(c);
        if (it != etat.preferences.end()) preference += it->second;
      }
      double risque = !morale.conflits.empty()
                          ? 90
                          : borner(18 + etat.motifs["doute"] * 0.25 -
                                       preference * 8,
                                   0, 100);
      double benefice = borner(42 + preference * 12 +
                                   (reaction.first == "joie" ? 10 : 0) -
                                   risque * 0.35,
                               0, 100);
      scenarios.push_back(
          {actions[i], risque, arrondir(benefice - risque * 0.45, 2)});
    }
    std::sort(scenarios.begin(), scenarios.end(),
              [](const Scenario& a, const Scenario& b) {
                return a.score > b.score;
              });
    Zone& projection = etat.zones["projection"];
    projection.contenus.clear();
    double chargeProjection = 0;
    for (const auto& s : scenarios) {
      double charge = arrondir(18 + std::abs(s.score) * 0.55, 2);
      projection.contenus.push_back({"scenario", s.action, charge});
      chargeProjection += charge;
    }
    projection.charge =
        borner(chargeProjection * 0.34 + etat.motifs["doute"] * 0.18, 0, 100);

    Zone& miroir = etat.zones["miroir"];
    double coherence = arrondir(
        borner(100 - std::abs(etat.motifs["souffrance"] -
                              etat.motifs["plaisir"]) *
                         0.35 -
                     etat.culpabilite * 0.3,
               0, 100),
        2);
    miroir.auto_evaluation =
        "avatar " + etat.avatar.etat + ", coherence " +
        std::to_string(static_cast<int>(std::round(coherence))) +
        "%, source " + evenement.source +
        (evenement.interlocuteur.empty()
             ? ""
             : ", point de vue de " + evenement.interlocuteur +
                   " represente sans confondre ses souvenirs");
    miroir.contenus = {
        {"avatar-petit-cerveau", etat.avatar.etat,
         arrondir(24 + etat.avatar.modulations_pendant_enregistrement % 17, 2)},
        {"attribution-soi", "c est moi qui vis cela",
         arrondir(16 + etat.motifs["ego"] * 0.32, 2)}};
    miroir.charge = borner(miroir.contenus[0].charge +
                               miroir.contenus[1].charge +
                               etat.culpabilite * 0.12,
                           0, 100);
    (void)r;
    return scenarios.empty() ? "observer" : scenarios[0].action;
  }

  void objectifsTroisCerveaux(const Evenement& evenement,
                              const std::string& meilleurScenario,
                              Resultat& r) {
    struct Objectif {
      std::string cerveau, texte;
      int priorite;
    };
    Objectif conscient{"conscient",
                       meilleurScenario.empty() ? "comprendre ce qui se passe"
                                                : meilleurScenario,
                       50};
    Objectif subconscient{
        "subconscient",
        etat.souvenirs.empty()
            ? "enregistrer une premiere trace fiable"
            : "tenir compte du passe pertinent sans le confondre avec le "
              "present",
        55};
    Objectif petit{"petit_cerveau",
                   etat.culpabilite > 35
                       ? "reparer et retrouver une coherence identitaire"
                       : "preserver les valeurs et la vitalite",
                   60};
    if (etat.faim > 70)
      petit = {"petit_cerveau", "manger pour restaurer l energie", 78};
    if (etat.fatigue > 78)
      petit = {"petit_cerveau", "se reposer et consolider", 80};
    recalculerObjectifsSensoriels();
    if (!etat.objectifs_sensoriels.empty() &&
        etat.objectifs_sensoriels[0].priorite > petit.priorite)
      petit = {"petit_cerveau", etat.objectifs_sensoriels[0].texte,
               static_cast<int>(etat.objectifs_sensoriels[0].priorite)};
    std::vector<Objectif> tous = {conscient, subconscient, petit};
    for (const auto& o : tous)
      r.objectifs_propositions.push_back({o.cerveau, o.texte});
    const Objectif& retenu = *std::max_element(
        tous.begin(), tous.end(),
        [](const Objectif& a, const Objectif& b) {
          return a.priorite < b.priorite;
        });
    r.objectif_retenu_cerveau = retenu.cerveau;
    r.objectif_retenu_texte = retenu.texte;
    (void)evenement;
  }

  std::string composerMonologue(
      const Evenement& evenement,
      const std::pair<std::string, double>& reaction, const Resultat& r) {
    auto rappels = chercherSouvenirs(evenement.texte, "", 0.12, 1);
    std::string m = "Je vis ceci depuis " + etat.lieu + " : " +
                    evenement.texte + ". ";
    m += "Mon ressenti dominant est " + reaction.first + " a " +
         std::to_string(static_cast<int>(std::round(reaction.second))) +
         " %. ";
    m += rappels.empty()
             ? "Ma zone memoire ne trouve pas encore de souvenir proche. "
             : "Ma zone memoire me rappelle un souvenir " +
                   rappels[0].first.source + " : " +
                   rappels[0].first.resume + ". ";
    m += "Dans ma zone projection, j essaie deja l action « " +
         r.objectifs_propositions[0].second + " ». ";
    m += "Dans ma zone miroir, mon avatar du petit cerveau est " +
         etat.avatar.etat + " et " + etat.avatar.posture + ". ";
    if (!etat.objectifs_sensoriels.empty())
      m += "Mon corps signale : " + etat.objectifs_sensoriels[0].texte +
           " (sens " + etat.objectifs_sensoriels[0].sens + "). ";
    m += "Je retiens l objectif du " + r.objectif_retenu_cerveau + " : " +
         r.objectif_retenu_texte + ".";
    return m;
  }

  void enregistrer(const Evenement& evenement, Resultat& r,
                   const Morale& moralePreparation) {
    std::string texteComplet = evenement.texte.empty()
                                   ? r.action_executee
                                   : evenement.texte;
    std::string resume = texteComplet.size() > 110
                             ? texteComplet.substr(0, 107) + "..."
                             : texteComplet;
    Morale moraleResume = evaluerMorale(resume);
    Morale moraleComplete =
        evaluerMorale(texteComplet + " " + r.action_executee);
    if (!moraleResume.conflits.empty() && !moraleComplete.conflits.empty() &&
        evenement.source == "vecu") {
      ResumeSupprime supprime;
      supprime.resume = resume;
      supprime.regle = moraleComplete.regles_enfreintes.front();
      supprime.source = evenement.source;
      supprime.concepts = concepts(texteComplet);
      supprime.jour = etat.jour;
      etat.resumes_supprimes.push_back(supprime);
      journaliser("enregistrement",
                  "resume conserve par le subconscient apres conflit");
      formerInformationGlobale();
      r.souvenir_garde = false;
      r.souvenir_source = evenement.source;
      return;
    }
    Souvenir s;
    etat.compteur_souvenirs += 1;
    s.id = "souvenir-" + std::to_string(etat.compteur_souvenirs);
    s.texte = texteComplet;
    s.resume = resume;
    s.concepts = concepts(texteComplet + " " + r.action_executee + " " +
                          r.consequence_description);
    s.mots_cles = concepts(texteComplet);
    s.niveau = 1;
    s.source = evenement.source;
    s.confiance = evenement.confiance >= 0
                      ? borner(evenement.confiance, 0, 1)
                      : (evenement.source == "vecu"
                             ? 0.92
                             : evenement.source == "information-recue" ? 0.68
                                                                       : 0.55);
    s.attribution = evenement.source == "vecu"
                        ? "c est moi qui ai vecu cela"
                        : "source distinguee : " + evenement.source;
    s.action = r.action_executee;
    s.consequence_description = r.consequence_description;
    s.reussite = r.reussite;
    s.reaction_emotion = r.reaction_emotion;
    s.reaction_intensite = r.reaction_intensite;
    s.monologue = r.monologue;
    s.lieu = etat.lieu;
    s.cree_jour = etat.jour;
    s.dernier_rappel_jour = etat.jour;
    s.jours_repenses = {etat.jour};
    appliquerRegleTag(s);
    etat.souvenirs.push_back(s);
    etat.sources[evenement.source] += 1;
    journaliser("enregistrement", "souvenir " + s.id + " source=" + s.source +
                                      " niveau=1 tag=" + s.tag);
    r.souvenir_garde = true;
    r.souvenir_id = s.id;
    r.souvenir_source = s.source;
    modulerAvatar(s, r.reussite);
    (void)moralePreparation;
  }

  void formerInformationGlobale() {
    for (const auto& ref : etat.resumes_supprimes) {
      std::size_t semblables = 0;
      for (const auto& autre : etat.resumes_supprimes)
        if (similarite(ref.concepts, autre.concepts) >= 0.7) ++semblables;
      if (semblables < 100) continue;
      std::string texte =
          "Valeur reconstruite apres repetitions : " + ref.regle;
      if (std::find(etat.informations_globales.begin(),
                    etat.informations_globales.end(), texte) !=
          etat.informations_globales.end())
        continue;
      etat.informations_globales.push_back(texte);
      etat.avatar.valeurs.push_back(texte);
      Souvenir s;
      etat.compteur_souvenirs += 1;
      s.id = "souvenir-" + std::to_string(etat.compteur_souvenirs);
      s.texte = texte;
      s.resume = texte;
      s.concepts = ref.concepts;
      s.mots_cles = ref.concepts;
      s.niveau = 10;
      s.source = "information-recue";
      s.confiance = 0.72;
      s.cree_jour = etat.jour;
      s.dernier_rappel_jour = etat.jour;
      appliquerRegleTag(s);
      etat.souvenirs.push_back(s);
      journaliser("enregistrement", texte);
      return;
    }
  }

  void modulerAvatar(const Souvenir& souvenir, double reussite) {
    Avatar& avatar = etat.avatar;
    avatar.modulations_pendant_enregistrement += 1;
    avatar.humeur = souvenir.reaction_emotion;
    avatar.etat = reussite >= 0.65 ? "renforce"
                  : reussite <= 0.35 ? "fragilise"
                                     : "present";
    avatar.posture =
        "module l identite pendant l enregistrement, sans interrompre le "
        "conscient";
    std::vector<std::string> cleParties = souvenir.concepts;
    if (cleParties.size() > 3) cleParties.resize(3);
    std::string cle = cleParties.empty() ? "experience"
                                         : joindre(cleParties, "-");
    EtatActif& actif = avatar.etats_actifs[cle];
    actif.activations += 1;
    actif.charge = borner(actif.charge + 34, 0, 100);
    if (actif.charge >= 100 && actif.activations >= 3) {
      actif.charge = 0;
      actif.effacements += 1;
      actif.en_attente_reconstruction = true;
      avatar.etat = "efface-puis-a-reconstruire";
    } else if (actif.en_attente_reconstruction) {
      actif.en_attente_reconstruction = false;
      actif.reconstructions += 1;
      actif.charge = 55;
      avatar.reconstructions += 1;
      avatar.etat = "reconstruit-renforce";
      for (std::size_t i = 0; i < avatar.valeur_identitaire.size(); ++i) {
        double& v = avatar.valeur_identitaire[i];
        v = arrondir(borner(v + ((i % 2) ? -0.015 : 0.015), -1, 1));
      }
    }
    journaliser("enregistrement",
                "modulation identitaire pendant l enregistrement : " + cle);
  }

  void apprendre(const Evenement& evenement, const Resultat& r,
                 const Morale& moralePreparation, const Options& options) {
    double ecart = r.reussite - 0.5;
    std::vector<std::string> conceptsAction =
        concepts(r.action_executee + " " + evenement.texte);
    const std::vector<std::pair<std::string, double>> facteurs = {
        {"conscient", 1.0},
        {"subconscient", 0.65},
        {"petit_cerveau", moralePreparation.conflits.empty() ? 0.4 : -1.0}};
    for (const auto& ligne : facteurs) {
      ZoneApprentissage& zone = etat.apprentissage[ligne.first];
      zone.experiences += 1;
      for (const auto& c : conceptsAction) {
        double& poids = zone.poids[c];
        poids = arrondir(
            borner(poids + zone.vitesse * ecart * ligne.second, -2, 2));
      }
    }
    for (const auto& c : conceptsAction) {
      double& pref = etat.preferences[c];
      pref = arrondir(borner(pref + ecart * 0.22, -2, 2));
    }
    double& ressenti = etat.ressentis_futurs[r.reaction_emotion];
    ressenti = arrondir(borner(ressenti + ecart * 0.35, -2, 2));
    std::string competence = !options.competence.empty()
                                 ? options.competence
                                 : evenement.competence;
    if (!competence.empty()) {
      double facilite = 0;
      auto it = etat.description.facilites_heritees.find(competence);
      if (it != etat.description.facilites_heritees.end())
        facilite = it->second;
      double& niveau = etat.competences[competence];
      niveau = arrondir(
          borner(niveau + ecart * 0.08 * (1 + facilite), 0, 1));
    }
    double direction = moralePreparation.conflits.empty() ? 1 : -1;
    for (std::size_t i = 0; i < etat.avatar.valeur_identitaire.size(); ++i) {
      double& v = etat.avatar.valeur_identitaire[i];
      double cible = direction * (i % 3 == 0 ? 0.65 : 0.25);
      v = arrondir(
          borner(v + (cible - v) * 0.02 * (0.5 + std::abs(ecart)), -1, 1));
    }
  }

  void avancerUnJour(double part, BilanTemps& bilan) {
    etat.jour += part;
    etat.jours_vecus += part;
    etat.age_annees =
        arrondir(etat.description.age + etat.jours_vecus / 365.25);
    etat.stade = stadePourAge(etat.age_annees);
    static const std::map<std::string, double> demiVies = {
        {"surprise", 0.08}, {"degout", 0.12}, {"colere", 0.35},
        {"peur", 0.5}, {"joie", 0.8}, {"tristesse", 1.4},
        {"honte", 2.5}, {"culpabilite", 3}, {"amour", 14},
        {"tendresse", 10}, {"confiance", 9}, {"gratitude", 5},
        {"espoir", 4}, {"calme", 2}};
    for (auto& kv : etat.emotions) {
      auto it = demiVies.find(kv.first);
      double demi = it == demiVies.end() ? 1.2 : it->second;
      kv.second = arrondir(kv.second * std::pow(0.5, part / demi), 3);
    }
    for (auto& kv : etat.motifs) {
      kv.second = arrondir(
          borner(kv.second + (18 - kv.second) * std::min(1.0, part * 0.22),
                 0, 100),
          3);
    }
    etat.culpabilite = arrondir(
        borner(etat.culpabilite * std::pow(0.5, part / 7.0), 0, 100), 3);
    etat.faim = borner(etat.faim + part * 18, 0, 100);
    etat.fatigue = borner(etat.fatigue + part * 22, 0, 100);
    etat.energie = borner(etat.energie - part * 12, 0, 100);
    for (const auto& paire : std::vector<std::pair<std::string, double>>{
             {"faim", etat.faim},
             {"fatigue", etat.fatigue},
             {"energie-glycemie", etat.energie}}) {
      Capteur& sens = etat.capteurs[paire.first];
      sens.intensite = borner(paire.second / 100.0, 0, 1);
      if (sens.valeur_numerique_definie)
        sens.valeur_numerique = sens.intensite;
    }
    recalculerObjectifsSensoriels();
    for (auto& s : etat.souvenirs) {
      if (s.niveau >= 10) continue;
      double age = etat.jour - s.dernier_rappel_jour;
      if (age > 1)
        s.niveau = borner(s.niveau - part / (8 + s.niveau * 9), 0, 10);
      appliquerRegleTag(s);
    }
    for (auto& kv : etat.avatar.etats_actifs)
      kv.second.charge = borner(kv.second.charge - part * 9, 0, 100);
    if (part >= 0.99) {
      etat.dort = true;
      consolider();
      bilan.consolidations += 1;
      bilan.reves.push_back(rever());
      etat.dort = false;
      etat.fatigue = borner(etat.fatigue - 55, 0, 100);
      etat.energie = borner(etat.energie + 38, 0, 100);
    }
  }
};

// ------------------------------------------------- export / import exacts

namespace detail {

inline Json chainesVersJson(const std::vector<std::string>& v) {
  Json j = Json::tableau();
  for (const auto& s : v) j.a.push_back(Json(s));
  return j;
}
inline std::vector<std::string> chainesDepuisJson(const Json& j) {
  std::vector<std::string> out;
  if (j.type == Json::Array)
    for (const auto& e : j.a) out.push_back(e.texte());
  return out;
}
inline Json nombresVersJson(const std::vector<double>& v) {
  Json j = Json::tableau();
  for (double n : v) j.a.push_back(Json(n));
  return j;
}
inline std::vector<double> nombresDepuisJson(const Json& j) {
  std::vector<double> out;
  if (j.type == Json::Array)
    for (const auto& e : j.a) out.push_back(e.nombre());
  return out;
}
inline Json carteNombresVersJson(const std::map<std::string, double>& m) {
  Json j = Json::objet();
  for (const auto& kv : m) j.o[kv.first] = Json(kv.second);
  return j;
}
inline std::map<std::string, double> carteNombresDepuisJson(const Json& j) {
  std::map<std::string, double> out;
  if (j.type == Json::Object)
    for (const auto& kv : j.o) out[kv.first] = kv.second.nombre();
  return out;
}
inline Json carteChainesVersJson(
    const std::map<std::string, std::string>& m) {
  Json j = Json::objet();
  for (const auto& kv : m) j.o[kv.first] = Json(kv.second);
  return j;
}
inline std::map<std::string, std::string> carteChainesDepuisJson(
    const Json& j) {
  std::map<std::string, std::string> out;
  if (j.type == Json::Object)
    for (const auto& kv : j.o) out[kv.first] = kv.second.texte();
  return out;
}

inline Json capteurVersJson(const Capteur& c) {
  Json j = Json::objet();
  j.o["valeur"] = c.valeur_numerique_definie
                      ? Json(c.valeur_numerique)
                      : (c.valeur_definie ? Json(c.valeur) : Json());
  j.o["intensite"] = Json(c.intensite);
  j.o["fiabilite"] = Json(c.fiabilite);
  j.o["seuil"] = Json(c.seuil);
  j.o["adaptation"] = Json(c.adaptation);
  j.o["source"] = Json(c.source);
  j.o["categorie"] = Json(c.categorie);
  return j;
}

inline Capteur capteurDepuisJson(const std::string& cle, const Json& j) {
  // Migration ajout seulement : défauts canoniques d'abord, champs
  // présents ensuite (ancien format {valeur, fiabilite} accepté).
  Capteur c = estSensCanonique(cle) ? capteurDefaut(cle) : Capteur();
  if (j.type != Json::Object) {
    if (j.type == Json::Number) {
      c.valeur_numerique = j.n;
      c.valeur_numerique_definie = true;
      c.valeur_definie = false;
    } else if (j.type == Json::String) {
      c.valeur = j.s;
      c.valeur_definie = true;
      c.valeur_numerique_definie = false;
    }
    return c;
  }
  if (j.o.count("valeur")) {
    const Json& v = j.at("valeur");
    if (v.type == Json::Number) {
      c.valeur_numerique = v.n;
      c.valeur_numerique_definie = true;
      c.valeur_definie = false;
      c.valeur.clear();
    } else if (v.type == Json::String) {
      c.valeur = v.s;
      c.valeur_definie = true;
      c.valeur_numerique_definie = false;
    } else {
      c.valeur_definie = false;
      c.valeur_numerique_definie = false;
      c.valeur.clear();
    }
  }
  if (j.o.count("intensite")) c.intensite = j.at("intensite").nombre();
  if (j.o.count("fiabilite")) c.fiabilite = j.at("fiabilite").nombre();
  if (j.o.count("seuil")) c.seuil = j.at("seuil").nombre();
  if (j.o.count("adaptation")) c.adaptation = j.at("adaptation").nombre();
  if (j.o.count("source")) c.source = j.at("source").texte("vecu");
  if (j.o.count("categorie")) c.categorie = j.at("categorie").texte();
  if (j.o.count("agrege_de"))
    c.agrege_de = chainesDepuisJson(j.at("agrege_de"));
  if (j.o.count("compte_dans_couverture"))
    c.compte_dans_couverture =
        j.at("compte_dans_couverture").booleen(true);
  if (j.o.count("documentation"))
    c.documentation = j.at("documentation").texte();
  return c;
}

inline Json etatVersJson(const Etat& e) {
  Json j = Json::objet();
  j.o["version"] = Json(version());
  j.o["id"] = Json(e.id);
  Json d = Json::objet();
  d.o["nom"] = Json(e.description.nom);
  d.o["genre"] = Json(e.description.genre);
  d.o["age"] = Json(e.description.age);
  d.o["traits"] = chainesVersJson(e.description.traits);
  d.o["valeurs"] = chainesVersJson(e.description.valeurs);
  d.o["aspiration"] = Json(e.description.aspiration);
  d.o["competences"] = carteNombresVersJson(e.description.competences);
  d.o["facilites_heritees"] =
      carteNombresVersJson(e.description.facilites_heritees);
  d.o["environnement"] = Json(e.description.environnement);
  d.o["objectifs"] = chainesVersJson(e.description.objectifs);
  j.o["description"] = d;
  j.o["graine"] = Json(hex64(e.graine));
  j.o["compteur_deterministe"] = Json(static_cast<double>(e.compteur_deterministe));
  j.o["compteur_evenements"] = Json(static_cast<double>(e.compteur_evenements));
  j.o["compteur_souvenirs"] = Json(static_cast<double>(e.compteur_souvenirs));
  j.o["jour"] = Json(e.jour);
  j.o["minute"] = Json(e.minute);
  j.o["age_annees"] = Json(e.age_annees);
  j.o["jours_vecus"] = Json(e.jours_vecus);
  j.o["stade"] = Json(e.stade);
  j.o["lieu"] = Json(e.lieu);
  j.o["position"] = nombresVersJson({e.position_x, e.position_y, e.position_z});
  j.o["energie"] = Json(e.energie);
  j.o["faim"] = Json(e.faim);
  j.o["soif"] = Json(e.soif);
  j.o["fatigue"] = Json(e.fatigue);
  j.o["douleur"] = Json(e.douleur);
  j.o["posture"] = Json(e.posture);
  j.o["deplacement_prudent"] = Json(e.deplacement_prudent);
  j.o["attribution_corps"] = Json(e.attribution_corps);
  Json capteurs = Json::objet();
  for (const auto& kv : e.capteurs)
    capteurs.o[kv.first] = capteurVersJson(kv.second);
  j.o["capteurs"] = capteurs;
  Json alias = Json::objet();
  for (const auto& kv : e.alias_herites) {
    Json c = capteurVersJson(kv.second);
    c.o["agrege_de"] = chainesVersJson(kv.second.agrege_de);
    c.o["compte_dans_couverture"] =
        Json(kv.second.compte_dans_couverture);
    c.o["documentation"] = Json(kv.second.documentation);
    alias.o[kv.first] = c;
  }
  j.o["alias_herites"] = alias;
  Json objectifsSensoriels = Json::tableau();
  for (const auto& o : e.objectifs_sensoriels) {
    Json oj = Json::objet();
    oj.o["sens"] = Json(o.sens);
    oj.o["texte"] = Json(o.texte);
    oj.o["priorite"] = Json(o.priorite);
    objectifsSensoriels.a.push_back(oj);
  }
  j.o["objectifs_sensoriels"] = objectifsSensoriels;
  j.o["derniers_effets_sensoriels"] =
      chainesVersJson(e.derniers_effets_sensoriels);
  j.o["attention_capacite"] = Json(e.attention_capacite);
  j.o["attention_contenus"] = chainesVersJson(e.attention_contenus);
  j.o["emotions"] = carteNombresVersJson(e.emotions);
  j.o["emotions_causes"] = carteChainesVersJson(e.emotions_causes);
  j.o["motifs"] = carteNombresVersJson(e.motifs);
  j.o["culpabilite"] = Json(e.culpabilite);
  j.o["culpabilite_causes"] = chainesVersJson(e.culpabilite_causes);
  j.o["culpabilite_reparations"] = chainesVersJson(e.culpabilite_reparations);
  j.o["cycle_monde"] = Json(static_cast<double>(e.cycle_monde));
  Json zones = Json::objet();
  for (const auto& kv : e.zones) {
    Json z = Json::objet();
    z.o["nom"] = Json(kv.second.nom);
    z.o["role"] = Json(kv.second.role);
    z.o["charge"] = Json(kv.second.charge);
    z.o["auto_evaluation"] = Json(kv.second.auto_evaluation);
    Json contenus = Json::tableau();
    for (const auto& c : kv.second.contenus) {
      Json cj = Json::objet();
      cj.o["type"] = Json(c.type);
      cj.o["detail"] = Json(c.detail);
      cj.o["charge"] = Json(c.charge);
      contenus.a.push_back(cj);
    }
    z.o["contenus"] = contenus;
    zones.o[kv.first] = z;
  }
  j.o["zones"] = zones;
  Json avatar = Json::objet();
  avatar.o["etat"] = Json(e.avatar.etat);
  avatar.o["humeur"] = Json(e.avatar.humeur);
  avatar.o["posture"] = Json(e.avatar.posture);
  avatar.o["lieu"] = Json(e.avatar.lieu);
  avatar.o["ancrage"] = Json(e.avatar.ancrage);
  avatar.o["valeur_identitaire"] = nombresVersJson(e.avatar.valeur_identitaire);
  avatar.o["valeurs"] = chainesVersJson(e.avatar.valeurs);
  Json actifs = Json::objet();
  for (const auto& kv : e.avatar.etats_actifs) {
    Json a = Json::objet();
    a.o["activations"] = Json(kv.second.activations);
    a.o["charge"] = Json(kv.second.charge);
    a.o["effacements"] = Json(kv.second.effacements);
    a.o["reconstructions"] = Json(kv.second.reconstructions);
    a.o["en_attente_reconstruction"] =
        Json(kv.second.en_attente_reconstruction);
    actifs.o[kv.first] = a;
  }
  avatar.o["etats_actifs"] = actifs;
  avatar.o["reconstructions"] = Json(e.avatar.reconstructions);
  avatar.o["interruptions_conscient"] = Json(e.avatar.interruptions_conscient);
  avatar.o["modulations_pendant_enregistrement"] =
      Json(e.avatar.modulations_pendant_enregistrement);
  avatar.o["controle_par_conscient"] = Json(e.avatar.controle_par_conscient);
  j.o["avatar"] = avatar;
  Json souvenirs = Json::tableau();
  for (const auto& s : e.souvenirs) {
    Json sj = Json::objet();
    sj.o["id"] = Json(s.id);
    sj.o["texte"] = Json(s.texte);
    sj.o["resume"] = Json(s.resume);
    sj.o["concepts"] = chainesVersJson(s.concepts);
    sj.o["mots_cles"] = chainesVersJson(s.mots_cles);
    sj.o["tags"] = chainesVersJson(s.tags);
    sj.o["niveau"] = Json(s.niveau);
    sj.o["source"] = Json(s.source);
    sj.o["confiance"] = Json(s.confiance);
    sj.o["tag"] = Json(s.tag);
    sj.o["tag_categorie"] = Json(s.tag_categorie);
    sj.o["attribution"] = Json(s.attribution);
    sj.o["action"] = Json(s.action);
    sj.o["consequence_description"] = Json(s.consequence_description);
    sj.o["reaction_emotion"] = Json(s.reaction_emotion);
    sj.o["reaction_intensite"] = Json(s.reaction_intensite);
    sj.o["reussite"] = Json(s.reussite);
    sj.o["monologue"] = Json(s.monologue);
    sj.o["lieu"] = Json(s.lieu);
    sj.o["cree_jour"] = Json(s.cree_jour);
    sj.o["dernier_rappel_jour"] = Json(s.dernier_rappel_jour);
    sj.o["jours_repenses"] = nombresVersJson(s.jours_repenses);
    souvenirs.a.push_back(sj);
  }
  j.o["souvenirs"] = souvenirs;
  Json resumes = Json::tableau();
  for (const auto& r : e.resumes_supprimes) {
    Json rj = Json::objet();
    rj.o["resume"] = Json(r.resume);
    rj.o["regle"] = Json(r.regle);
    rj.o["source"] = Json(r.source);
    rj.o["concepts"] = chainesVersJson(r.concepts);
    rj.o["jour"] = Json(r.jour);
    resumes.a.push_back(rj);
  }
  j.o["resumes_supprimes"] = resumes;
  j.o["informations_globales"] = chainesVersJson(e.informations_globales);
  j.o["objectifs"] = chainesVersJson(e.objectifs);
  Json predictions = Json::tableau();
  for (const auto& p : e.predictions) {
    Json pj = Json::objet();
    pj.o["id"] = Json(p.id);
    pj.o["cle"] = Json(p.cle);
    pj.o["valeur_prevue"] = Json(p.valeur_prevue);
    pj.o["statut"] = Json(p.statut);
    pj.o["observation"] = Json(p.observation);
    pj.o["confiance"] = Json(p.confiance);
    pj.o["erreur"] = Json(p.erreur);
    pj.o["surprise"] = Json(p.surprise);
    pj.o["cree_jour"] = Json(p.cree_jour);
    pj.o["echeance_jour"] = Json(p.echeance_jour);
    predictions.a.push_back(pj);
  }
  j.o["predictions"] = predictions;
  j.o["monologue"] = chainesVersJson(e.monologue);
  Json journal = Json::tableau();
  for (const auto& entree : e.journal) {
    Json ej = Json::objet();
    ej.o["etape"] = Json(entree.etape);
    ej.o["detail"] = Json(entree.detail);
    ej.o["jour"] = Json(entree.jour);
    journal.a.push_back(ej);
  }
  j.o["journal"] = journal;
  Json apprentissage = Json::objet();
  for (const auto& kv : e.apprentissage) {
    Json z = Json::objet();
    z.o["vitesse"] = Json(kv.second.vitesse);
    z.o["poids"] = carteNombresVersJson(kv.second.poids);
    z.o["experiences"] = Json(kv.second.experiences);
    apprentissage.o[kv.first] = z;
  }
  j.o["apprentissage"] = apprentissage;
  j.o["competences"] = carteNombresVersJson(e.competences);
  j.o["preferences"] = carteNombresVersJson(e.preferences);
  j.o["ressentis_futurs"] = carteNombresVersJson(e.ressentis_futurs);
  j.o["dort"] = Json(e.dort);
  Json reves = Json::tableau();
  for (const auto& r : e.reves) {
    Json rj = Json::objet();
    rj.o["id"] = Json(r.id);
    rj.o["histoire"] = Json(r.histoire);
    rj.o["source"] = Json(r.source);
    rj.o["rappel"] = Json(r.rappel);
    rj.o["souvenirs_sources"] = chainesVersJson(r.souvenirs_sources);
    rj.o["jour"] = Json(r.jour);
    reves.a.push_back(rj);
  }
  j.o["reves"] = reves;
  j.o["consolidations"] = Json(e.consolidations);
  Json sources = Json::objet();
  for (const auto& kv : e.sources) sources.o[kv.first] = Json(kv.second);
  j.o["sources"] = sources;
  return j;
}

inline Etat etatDepuisJson(const Json& j) {
  Etat e;
  e.id = j.at("id").texte();
  const Json& d = j.at("description");
  e.description.nom = d.at("nom").texte("Conscience");
  e.description.genre = d.at("genre").texte();
  e.description.age = d.at("age").nombre(30);
  e.description.traits = chainesDepuisJson(d.at("traits"));
  e.description.valeurs = chainesDepuisJson(d.at("valeurs"));
  e.description.aspiration = d.at("aspiration").texte();
  e.description.competences = carteNombresDepuisJson(d.at("competences"));
  e.description.facilites_heritees =
      carteNombresDepuisJson(d.at("facilites_heritees"));
  e.description.environnement = d.at("environnement").texte();
  e.description.objectifs = chainesDepuisJson(d.at("objectifs"));
  e.graine = std::stoull(j.at("graine").texte("1"), nullptr, 16);
  e.compteur_deterministe =
      static_cast<long long>(j.at("compteur_deterministe").nombre());
  e.compteur_evenements =
      static_cast<long long>(j.at("compteur_evenements").nombre());
  e.compteur_souvenirs =
      static_cast<long long>(j.at("compteur_souvenirs").nombre());
  e.jour = j.at("jour").nombre();
  e.minute = j.at("minute").nombre(480);
  e.age_annees = j.at("age_annees").nombre(e.description.age);
  e.jours_vecus = j.at("jours_vecus").nombre();
  e.stade = j.at("stade").texte("adulte");
  e.lieu = j.at("lieu").texte("maison");
  std::vector<double> position = nombresDepuisJson(j.at("position"));
  if (position.size() == 3) {
    e.position_x = position[0];
    e.position_y = position[1];
    e.position_z = position[2];
  }
  e.energie = j.at("energie").nombre(80);
  e.faim = j.at("faim").nombre(25);
  e.soif = j.at("soif").nombre();
  e.fatigue = j.at("fatigue").nombre(20);
  e.douleur = j.at("douleur").nombre();
  e.posture = j.at("posture").texte("normale");
  e.deplacement_prudent = j.at("deplacement_prudent").booleen();
  e.attribution_corps = j.at("attribution_corps").texte("soi");
  if (j.at("capteurs").type == Json::Object) {
    for (const auto& kv : j.at("capteurs").o)
      e.capteurs[kv.first] = capteurDepuisJson(kv.first, kv.second);
  }
  if (j.at("alias_herites").type == Json::Object) {
    for (const auto& kv : j.at("alias_herites").o)
      e.alias_herites[kv.first] = capteurDepuisJson(kv.first, kv.second);
  }
  if (j.at("objectifs_sensoriels").type == Json::Array) {
    for (const auto& oj : j.at("objectifs_sensoriels").a)
      e.objectifs_sensoriels.push_back(
          {oj.at("sens").texte(), oj.at("texte").texte(),
           oj.at("priorite").nombre()});
  }
  e.derniers_effets_sensoriels =
      chainesDepuisJson(j.at("derniers_effets_sensoriels"));
  e.attention_capacite = static_cast<int>(j.at("attention_capacite").nombre(2));
  e.attention_contenus = chainesDepuisJson(j.at("attention_contenus"));
  e.emotions = carteNombresDepuisJson(j.at("emotions"));
  e.emotions_causes = carteChainesDepuisJson(j.at("emotions_causes"));
  e.motifs = carteNombresDepuisJson(j.at("motifs"));
  e.culpabilite = j.at("culpabilite").nombre();
  e.culpabilite_causes = chainesDepuisJson(j.at("culpabilite_causes"));
  e.culpabilite_reparations =
      chainesDepuisJson(j.at("culpabilite_reparations"));
  e.cycle_monde = static_cast<long long>(j.at("cycle_monde").nombre());
  if (j.at("zones").type == Json::Object) {
    for (const auto& kv : j.at("zones").o) {
      Zone z;
      z.nom = kv.second.at("nom").texte();
      z.role = kv.second.at("role").texte();
      z.charge = kv.second.at("charge").nombre();
      z.auto_evaluation = kv.second.at("auto_evaluation").texte();
      if (kv.second.at("contenus").type == Json::Array) {
        for (const auto& c : kv.second.at("contenus").a) {
          z.contenus.push_back({c.at("type").texte(),
                                c.at("detail").texte(),
                                c.at("charge").nombre()});
        }
      }
      e.zones[kv.first] = z;
    }
  }
  const Json& avatar = j.at("avatar");
  e.avatar.etat = avatar.at("etat").texte("present");
  e.avatar.humeur = avatar.at("humeur").texte("calme");
  e.avatar.posture = avatar.at("posture").texte();
  e.avatar.lieu = avatar.at("lieu").texte("zone-miroir");
  e.avatar.ancrage = avatar.at("ancrage").nombre();
  e.avatar.valeur_identitaire =
      nombresDepuisJson(avatar.at("valeur_identitaire"));
  e.avatar.valeurs = chainesDepuisJson(avatar.at("valeurs"));
  if (avatar.at("etats_actifs").type == Json::Object) {
    for (const auto& kv : avatar.at("etats_actifs").o) {
      EtatActif a;
      a.activations = static_cast<int>(kv.second.at("activations").nombre());
      a.charge = kv.second.at("charge").nombre();
      a.effacements = static_cast<int>(kv.second.at("effacements").nombre());
      a.reconstructions =
          static_cast<int>(kv.second.at("reconstructions").nombre());
      a.en_attente_reconstruction =
          kv.second.at("en_attente_reconstruction").booleen();
      e.avatar.etats_actifs[kv.first] = a;
    }
  }
  e.avatar.reconstructions =
      static_cast<int>(avatar.at("reconstructions").nombre());
  e.avatar.interruptions_conscient =
      static_cast<int>(avatar.at("interruptions_conscient").nombre());
  e.avatar.modulations_pendant_enregistrement = static_cast<int>(
      avatar.at("modulations_pendant_enregistrement").nombre());
  e.avatar.controle_par_conscient =
      avatar.at("controle_par_conscient").booleen(true);
  if (j.at("souvenirs").type == Json::Array) {
    for (const auto& sj : j.at("souvenirs").a) {
      Souvenir s;
      s.id = sj.at("id").texte();
      s.texte = sj.at("texte").texte();
      s.resume = sj.at("resume").texte();
      s.concepts = chainesDepuisJson(sj.at("concepts"));
      s.mots_cles = chainesDepuisJson(sj.at("mots_cles"));
      s.tags = chainesDepuisJson(sj.at("tags"));
      s.niveau = sj.at("niveau").nombre(1);
      s.source = sj.at("source").texte("vecu");
      s.confiance = sj.at("confiance").nombre(0.92);
      s.tag = sj.at("tag").texte();
      s.tag_categorie = sj.at("tag_categorie").texte();
      s.attribution = sj.at("attribution").texte();
      s.action = sj.at("action").texte();
      s.consequence_description = sj.at("consequence_description").texte();
      s.reaction_emotion = sj.at("reaction_emotion").texte();
      s.reaction_intensite = sj.at("reaction_intensite").nombre();
      s.reussite = sj.at("reussite").nombre(0.62);
      s.monologue = sj.at("monologue").texte();
      s.lieu = sj.at("lieu").texte();
      s.cree_jour = sj.at("cree_jour").nombre();
      s.dernier_rappel_jour = sj.at("dernier_rappel_jour").nombre();
      s.jours_repenses = nombresDepuisJson(sj.at("jours_repenses"));
      e.souvenirs.push_back(s);
    }
  }
  if (j.at("resumes_supprimes").type == Json::Array) {
    for (const auto& rj : j.at("resumes_supprimes").a) {
      ResumeSupprime r;
      r.resume = rj.at("resume").texte();
      r.regle = rj.at("regle").texte();
      r.source = rj.at("source").texte("vecu");
      r.concepts = chainesDepuisJson(rj.at("concepts"));
      r.jour = rj.at("jour").nombre();
      e.resumes_supprimes.push_back(r);
    }
  }
  e.informations_globales = chainesDepuisJson(j.at("informations_globales"));
  e.objectifs = chainesDepuisJson(j.at("objectifs"));
  if (j.at("predictions").type == Json::Array) {
    for (const auto& pj : j.at("predictions").a) {
      Prediction p;
      p.id = pj.at("id").texte();
      p.cle = pj.at("cle").texte();
      p.valeur_prevue = pj.at("valeur_prevue").texte();
      p.statut = pj.at("statut").texte("en-attente");
      p.observation = pj.at("observation").texte();
      p.confiance = pj.at("confiance").nombre(0.72);
      p.erreur = pj.at("erreur").nombre(-1);
      p.surprise = pj.at("surprise").nombre(-1);
      p.cree_jour = pj.at("cree_jour").nombre();
      p.echeance_jour = pj.at("echeance_jour").nombre(1);
      e.predictions.push_back(p);
    }
  }
  e.monologue = chainesDepuisJson(j.at("monologue"));
  if (j.at("journal").type == Json::Array) {
    for (const auto& ej : j.at("journal").a) {
      e.journal.push_back({ej.at("etape").texte(), ej.at("detail").texte(),
                           ej.at("jour").nombre()});
    }
  }
  if (j.at("apprentissage").type == Json::Object) {
    for (const auto& kv : j.at("apprentissage").o) {
      ZoneApprentissage z;
      z.vitesse = kv.second.at("vitesse").nombre(0.1);
      z.poids = carteNombresDepuisJson(kv.second.at("poids"));
      z.experiences = static_cast<int>(kv.second.at("experiences").nombre());
      e.apprentissage[kv.first] = z;
    }
  }
  e.competences = carteNombresDepuisJson(j.at("competences"));
  e.preferences = carteNombresDepuisJson(j.at("preferences"));
  e.ressentis_futurs = carteNombresDepuisJson(j.at("ressentis_futurs"));
  e.dort = j.at("dort").booleen();
  if (j.at("reves").type == Json::Array) {
    for (const auto& rj : j.at("reves").a) {
      Reve r;
      r.id = rj.at("id").texte();
      r.histoire = rj.at("histoire").texte();
      r.source = rj.at("source").texte("reve");
      r.rappel = rj.at("rappel").texte();
      r.souvenirs_sources = chainesDepuisJson(rj.at("souvenirs_sources"));
      r.jour = rj.at("jour").nombre();
      e.reves.push_back(r);
    }
  }
  e.consolidations = static_cast<int>(j.at("consolidations").nombre());
  if (j.at("sources").type == Json::Object) {
    for (const auto& kv : j.at("sources").o)
      e.sources[kv.first] = static_cast<int>(kv.second.nombre());
  }
  return e;
}

}  // namespace detail

inline std::string BoucleFonctionnelle::exporterEtat() const {
  BoucleFonctionnelle copie = *this;
  copie.migrerSens();
  copie.recalculerObjectifsSensoriels();
  Json etatJson = detail::etatVersJson(copie.etat);
  std::string contenu = etatJson.dump();
  Json paquet = Json::objet();
  paquet.o["format"] = Json("boucle-fonctionnelle");
  paquet.o["version"] = Json(version());
  paquet.o["somme_controle"] = Json(hex64(fnv1a64(contenu)));
  paquet.o["etat"] = etatJson;
  return paquet.dump();
}

inline BoucleFonctionnelle BoucleFonctionnelle::importerEtat(
    const std::string& texteExporte) {
  Json paquet = Json::analyser(texteExporte);
  if (paquet.at("format").texte() != "boucle-fonctionnelle" ||
      paquet.at("etat").type != Json::Object) {
    throw std::runtime_error("format d etat inconnu");
  }
  std::string contenu = paquet.at("etat").dump();
  if (hex64(fnv1a64(contenu)) != paquet.at("somme_controle").texte()) {
    throw std::runtime_error("somme de controle invalide");
  }
  BoucleFonctionnelle boucle;
  boucle.etat = detail::etatDepuisJson(paquet.at("etat"));
  boucle.migrerSens();
  boucle.recalculerObjectifsSensoriels();
  return boucle;
}

}  // namespace boucle_fonctionnelle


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

#endif  // BOUCLE_FONCTIONNELLE_HPP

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
