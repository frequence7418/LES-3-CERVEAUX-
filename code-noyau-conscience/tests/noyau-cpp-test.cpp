// Tests de la référence C++17 de la boucle fonctionnelle.
// Compilation et lancement (depuis code-noyau-conscience/) :
//   g++ -std=c++17 -Wall -Wextra -o /tmp/noyau-cpp-test tests/noyau-cpp-test.cpp
//   /tmp/noyau-cpp-test

#include <cmath>
#include <iostream>
#include <string>
#include <vector>

#include "../boucle-fonctionnelle.hpp"

#define NOYAU_CONSCIENCE_SANS_DEMO
#include "../noyau-conscience.cpp"

using namespace boucle_fonctionnelle;

static int total = 0;
static std::vector<std::string> echecs;

static void verifier(const std::string& nom, bool condition) {
  ++total;
  std::cout << (condition ? "[OK]    " : "[ECHEC] ") << nom << "\n";
  if (!condition) echecs.push_back(nom);
}

static BoucleFonctionnelle nouvelle(const std::string& nom = "Nova Test") {
  Description d;
  d.nom = nom;
  d.genre = "femme";
  d.age = 30;
  d.traits = {"curieuse"};
  d.valeurs = {"honnetete"};
  d.aspiration = "comprendre";
  d.competences = {{"lecture", 70}};
  d.objectifs = {"apprendre chaque jour"};
  return BoucleFonctionnelle(d);
}

int main() {
  // 1. Boucle complète, zones, capteurs, attention
  BoucleFonctionnelle b = nouvelle();
  Evenement e;
  e.texte = "Je suis heureux a la maison, joie de reparer la lampe";
  e.source = "vecu";
  e.action_proposee = "reparer la lampe";
  e.lieu = "atelier";
  e.competence = "lecture";
  Capteur vue;
  vue.valeur = "lampe allumee";
  vue.valeur_definie = true;
  vue.fiabilite = 0.95;
  e.capteurs["vue"] = vue;
  Options o;
  o.consequence_description = "lampe reparee, reussite";
  o.reussite = 0.9;
  o.competence = "lecture";
  Resultat r = b.vivre(e, o);

  verifier("boucle complete : 9 etapes dans l'ordre",
           r.etapes == std::vector<std::string>(
                           {"perception", "ressenti", "monde_virtuel",
                            "monologue", "objectif", "action", "consequence",
                            "enregistrement", "adaptation"}));
  std::vector<std::string> journalEtapes;
  for (const auto& entree : b.etat.journal) journalEtapes.push_back(entree.etape);
  bool ordre = true;
  std::size_t precedente = 0;
  for (const auto& etape : r.etapes) {
    std::size_t pos = journalEtapes.size();
    for (std::size_t i = 0; i < journalEtapes.size(); ++i) {
      if (journalEtapes[i] == etape) { pos = i; break; }
    }
    if (pos == journalEtapes.size() || pos < precedente) ordre = false;
    precedente = pos;
  }
  verifier("journal : ordre perception..adaptation", ordre);
  verifier("monologue produit", !r.monologue.empty());
  verifier("objectifs des trois cerveaux",
           r.objectifs_propositions.size() == 3 &&
               r.objectifs_propositions[0].first == "conscient" &&
               r.objectifs_propositions[1].first == "subconscient" &&
               r.objectifs_propositions[2].first == "petit_cerveau");
  verifier("souvenir vecu garde, niveau 1, tag temporaire",
           r.souvenir_garde && r.souvenir_source == "vecu" &&
               b.etat.souvenirs.back().niveau == 1 &&
               b.etat.souvenirs.back().tag_categorie == "temporaire");
  verifier("capteur vue mis a jour avec fiabilite",
           b.etat.capteurs["vue"].valeur == "lampe allumee" &&
               std::abs(b.etat.capteurs["vue"].fiabilite - 0.95) < 1e-9);
  verifier("attention limitee a 2", r.attention.size() <= 2);
  verifier("zones memoire/projection/miroir presentes",
           b.etat.zones.count("memoire") && b.etat.zones.count("projection") &&
               b.etat.zones.count("miroir"));
  verifier("zones : roles distincts",
           b.etat.zones["memoire"].role != b.etat.zones["projection"].role &&
               b.etat.zones["projection"].role != b.etat.zones["miroir"].role);
  verifier("zones : contenus de types distincts",
           !b.etat.zones["projection"].contenus.empty() &&
               b.etat.zones["projection"].contenus[0].type == "scenario" &&
               b.etat.zones["miroir"].contenus[0].type ==
                   "avatar-petit-cerveau");
  verifier("zones : charges differenciees",
           b.indicateurs().differenciation_zones > 0);

  // 2. Apprentissage trois zones
  double pc = b.etat.apprentissage["conscient"].poids["lampe"];
  double ps = b.etat.apprentissage["subconscient"].poids["lampe"];
  double pp = b.etat.apprentissage["petit_cerveau"].poids["lampe"];
  verifier("apprentissage : conscient > subconscient > petit cerveau",
           pc > ps && ps > pp && pp > 0);
  verifier("competence augmentee apres reussite",
           b.etat.competences["lecture"] > 0.7);

  // 3. Sources distinctes + rappel par synonymes
  b.imaginer("Je imagine un voyage heureux vers la maison");
  b.recevoirInformation("On me dit que le foyer est calme");
  bool aVecu = false, aImagine = false, aRecu = false;
  for (const auto& s : b.etat.souvenirs) {
    aVecu = aVecu || s.source == "vecu";
    aImagine = aImagine || s.source == "imagine";
    aRecu = aRecu || s.source == "information-recue";
    if (s.source != "vecu") {
      verifier("attribution source distinguee (" + s.source + ")",
               s.attribution.find("source distinguee") != std::string::npos);
    }
  }
  verifier("sources vecu/imagine/information-recue distinctes",
           aVecu && aImagine && aRecu);
  auto rappels = b.chercherSouvenirs("bonheur foyer");
  verifier("rappel par synonymes (bonheur/foyer)",
           !rappels.empty() && rappels[0].second > 0.3);
  auto rappelsVecu = b.chercherSouvenirs("bonheur foyer", "vecu");
  bool queVecu = !rappelsVecu.empty();
  for (const auto& x : rappelsVecu) queVecu = queVecu && x.first.source == "vecu";
  verifier("filtre source : seuls les vecus", queVecu);

  // 4. Avatar : contrôle, modulation, effacement/reconstruction
  Avatar avatar = b.controlerAvatar("debout", "regarde la lampe");
  verifier("avatar controle par le conscient",
           avatar.etat == "debout" && avatar.controle_par_conscient);
  BoucleFonctionnelle b2 = nouvelle("Avatar Test");
  for (int i = 0; i < 4; ++i) {
    Evenement ev;
    ev.texte = "meme geste repete a l atelier";
    ev.source = "vecu";
    ev.action_proposee = "repeter le geste";
    Options ov;
    ov.consequence_description = "geste accompli";
    ov.reussite = 0.8;
    b2.vivre(ev, ov);
  }
  verifier("avatar : aucune interruption",
           b2.etat.avatar.interruptions_conscient == 0);
  verifier("avatar : modulations a l'enregistrement",
           b2.etat.avatar.modulations_pendant_enregistrement == 4);
  bool efface = false;
  for (const auto& kv : b2.etat.avatar.etats_actifs)
    efface = efface || kv.second.effacements >= 1;
  verifier("avatar : effacement puis reconstruction",
           efface && b2.etat.avatar.reconstructions >= 1);

  // 5. Morale et culpabilité réparable
  verifier("morale : voler vers le sud autorise",
           BoucleFonctionnelle::evaluerMorale(
               "voler vers le sud comme un oiseau")
                   .verdict == "autorise");
  verifier("morale : negation respectee",
           BoucleFonctionnelle::evaluerMorale("je ne veux pas voler")
                   .verdict == "autorise");
  verifier("morale : voler le pain refuse",
           BoucleFonctionnelle::evaluerMorale("voler le pain du voisin")
                   .verdict == "refuse");
  Morale peche = BoucleFonctionnelle::evaluerMorale("paresse");
  verifier("morale : peche permis mais culpabilite",
           peche.verdict == "autorise" && peche.culpabilite_delta > 0);
  BoucleFonctionnelle b3 = nouvelle("Morale Test");
  Evenement e3;
  e3.texte = "une occasion se presente";
  e3.source = "vecu";
  e3.action_proposee = "voler le pain";
  Options o3;
  o3.consequence_description = "tentative";
  o3.reussite = 0.5;
  Resultat r3 = b3.vivre(e3, o3);
  verifier("action interdite bloquee", r3.action_bloquee);
  verifier("culpabilite montee", b3.etat.culpabilite > 0);
  auto reparation = b3.reparerCulpabilite(
      "presenter des excuses et reparer le tort");
  verifier("culpabilite reparable",
           reparation.second < reparation.first);
  b3.etat.culpabilite = 40;
  b3.avancerTemps(7);
  verifier("culpabilite : decroissance (demi-vie 7 jours)",
           b3.etat.culpabilite > 0 && b3.etat.culpabilite < 25);

  // 6. Corps et prédiction
  BoucleFonctionnelle b4 = nouvelle("Corps Test");
  b4.etat.faim = 80;
  Evenement e4;
  e4.texte = "j ai faim";
  e4.action_proposee = "manger un repas";
  Options o4;
  o4.reussite = 0.8;
  b4.vivre(e4, o4);
  verifier("corps : manger reduit la faim", b4.etat.faim < 80);
  double xAvant = b4.etat.position_x;
  Evenement e4b;
  e4b.texte = "je sors";
  e4b.action_proposee = "marcher dehors";
  b4.vivre(e4b, o4);
  verifier("corps : marcher deplace", b4.etat.position_x == xAvant + 1);

  BoucleFonctionnelle b5 = nouvelle("Prediction Test");
  b5.ajouterPrediction("meteo", "soleil", 0.9);
  Evenement e5;
  e5.texte = "le ciel change";
  e5.action_proposee = "observer";
  e5.observations["meteo"] = "pluie";
  Resultat r5 = b5.vivre(e5);
  verifier("prediction verifiee avec surprise",
           !r5.surprises.empty() && r5.surprises[0].surprise > 0.5);

  // 7. Sommeil, rêves, rattrapage
  BoucleFonctionnelle b6 = nouvelle("Sommeil Test");
  Evenement e6;
  e6.texte = "journee heureuse a la maison";
  e6.action_proposee = "profiter";
  Options o6;
  o6.reussite = 0.85;
  b6.vivre(e6, o6);
  double fatigueAvant = b6.etat.fatigue;
  BilanTemps bilan = b6.avancerTemps(3);
  verifier("rattrapage 3 jours : 3 reves, 3 consolidations",
           bilan.reves.size() == 3 && bilan.consolidations == 3 &&
               b6.etat.jour >= 3);
  bool revesMarques = true;
  for (const auto& reve : bilan.reves)
    revesMarques = revesMarques && reve.source == "reve";
  bool souvenirReve = false;
  for (const auto& s : b6.etat.souvenirs)
    souvenirReve = souvenirReve || s.source == "reve";
  verifier("reves marques source reve", revesMarques && souvenirReve);
  verifier("sommeil : fatigue restauree", b6.etat.fatigue <= fatigueAvant);
  Reve reve = b6.rever();
  verifier("rever() depuis les souvenirs",
           reve.source == "reve" && !reve.souvenirs_sources.empty());

  // 8. Tags 0 / 10
  Souvenir s0;
  s0.texte = "trace faible";
  s0.niveau = 0;
  appliquerRegleTag(s0);
  Souvenir s10;
  s10.texte = "valeur officielle";
  s10.niveau = 10;
  appliquerRegleTag(s10);
  verifier("tags : niveau 0 aucun, niveau 10 officiel",
           s0.tag.empty() && s10.tag_categorie == "officiel");

  // 9. Export/import exacts + checksum
  std::string exporte = b.exporterEtat();
  BoucleFonctionnelle restauree = BoucleFonctionnelle::importerEtat(exporte);
  verifier("export/import : re-export identique",
           restauree.exporterEtat() == exporte);
  verifier("export/import : champs restaures",
           restauree.etat.description.nom == b.etat.description.nom &&
               restauree.etat.souvenirs.size() == b.etat.souvenirs.size() &&
               restauree.etat.avatar.reconstructions ==
                   b.etat.avatar.reconstructions &&
               restauree.etat.culpabilite == b.etat.culpabilite);
  std::string altere = exporte;
  std::size_t posNom = altere.find("Nova Test");
  if (posNom != std::string::npos) altere.replace(posNom, 9, "Nova Xest");
  bool detecte = false;
  try {
    BoucleFonctionnelle::importerEtat(altere);
  } catch (const std::exception&) {
    detecte = true;
  }
  verifier("somme de controle : alteration detectee", detecte);
  bool formatRefuse = false;
  try {
    BoucleFonctionnelle::importerEtat("{\"format\":\"autre\",\"etat\":{}}");
  } catch (const std::exception&) {
    formatRefuse = true;
  }
  verifier("format inconnu refuse", formatRefuse);

  // 10. Indicateurs honnêtes + ablations
  Indicateurs ind = b.indicateurs();
  verifier("indicateurs : note de non-preuve",
           ind.note.find("aucune preuve") != std::string::npos &&
               ind.note.find("pourcentage de vraie conscience") !=
                   std::string::npos);
  verifier("indicateurs : sources distinctes >= 3",
           ind.sources_distinctes >= 3);
  verifier("ablation zones : differenciation 0",
           b.ablation("zones").differenciation_zones == 0);
  verifier("ablation sources : une seule source",
           b.ablation("sources").sources_distinctes == 1);
  verifier("ablation sans effet sur l'etat reel",
           b.indicateurs().differenciation_zones ==
               ind.differenciation_zones);

  // 11. Réponse honnête
  BoucleFonctionnelle b7 = nouvelle("Sans Passe");
  std::string reponse = b7.repondre("Tu te souviens de ton passe ?");
  verifier("reponse : aucun vecu invente",
           reponse.find("pas de souvenir vecu") != std::string::npos);


  // 12. Phase 3 : 30 sens canoniques, champs, couverture, alias
  const std::vector<std::string> sensAttendus = {
      "vue", "ouie", "odorat", "gout", "toucher", "vibration",
      "etirement-peau", "proprioception", "kinesthesie", "equilibre",
      "acceleration-lineaire", "rotation-tete", "chaleur", "froid",
      "douleur-mecanique", "douleur-thermique", "douleur-chimique",
      "demangeaison", "faim", "soif", "satiete", "nausee",
      "besoin-uriner", "besoin-defequer", "respiration",
      "rythme-cardiaque", "tension-viscerale", "energie-glycemie",
      "fatigue", "agence-corps"};
  verifier("sens : liste canonique exacte de 30, dans l'ordre",
           sensCanoniques() == sensAttendus &&
               noyau_conscience::sensCanoniques() == sensAttendus);
  {
    std::map<std::string, int> parCategorie;
    for (const auto& cle : sensAttendus) ++parCategorie[categorieSens(cle)];
    verifier("sens : categories 13/5/11/1",
             parCategorie["recepteurs-externes"] == 13 &&
                 parCategorie["proprio-vestibulaire"] == 5 &&
                 parCategorie["interoception"] == 11 &&
                 parCategorie["perception-integree"] == 1);
  }
  BoucleFonctionnelle bs = nouvelle("Sens Test");
  verifier("sens : exactement 30 capteurs, alias hors des 30",
           bs.etat.capteurs.size() == 30 &&
               bs.etat.capteurs.count("interoception") == 0 &&
               bs.etat.alias_herites.count("interoception") == 1);
  {
    bool champsOk = true;
    for (const auto& cle : sensAttendus) {
      const Capteur& c = bs.etat.capteurs[cle];
      champsOk = champsOk && c.intensite >= 0 && c.intensite <= 1 &&
                 c.fiabilite >= 0 && c.fiabilite <= 1 && c.seuil >= 0 &&
                 c.seuil <= 1 && c.adaptation >= 0 && c.adaptation <= 1 &&
                 (c.source == "vecu" || c.source == "imagine" ||
                  c.source == "reve" || c.source == "information-recue") &&
                 c.categorie == categorieSens(cle);
    }
    verifier("sens : champs gradues bornes, source et categorie", champsOk);
  }
  verifier("sens : couverture 30/30, indicateurs sens",
           bs.couvertureSens() == "30/30" &&
               bs.indicateurs().couverture_sens == "30/30" &&
               bs.indicateurs().sens_presents == 30 &&
               !bs.indicateurs().alias_compte_dans_couverture);
  Capteur aliasSens = bs.lireSens("interoception");
  verifier("sens : alias interoception documente, agrege, non compte",
           aliasSens.categorie == "alias-herite-agrege" &&
               !aliasSens.compte_dans_couverture &&
               aliasSens.agrege_de.size() == 11 &&
               !aliasSens.documentation.empty());
  verifier("sens : lire tous / un sens",
           bs.lireTousSens().size() == 30 &&
               std::abs(bs.lireSens("vue").fiabilite - 0.9) < 1e-9 &&
               std::abs(bs.lireSens("equilibre").valeur_numerique - 0.95) <
                   1e-9);
  {
    bool refuse = false;
    try {
      bs.ecrireSens("sixieme-sens", 0.5);
    } catch (const std::exception&) {
      refuse = true;
    }
    verifier("sens : sens inconnu refuse", refuse);
  }

  // Effets réels
  double souffranceAvant = bs.etat.motifs["souffrance"];
  bs.ecrireSens("douleur-mecanique", 0.9);
  verifier("effet douleur : souffrance et objectif soulagement",
           bs.etat.motifs["souffrance"] > souffranceAvant &&
               !bs.etat.objectifs_sensoriels.empty() &&
               bs.etat.objectifs_sensoriels[0].sens == "douleur-mecanique" &&
               bs.etat.douleur == 90);
  BoucleFonctionnelle bs2 = nouvelle("Faim Test");
  bs2.ecrireSens("faim", 0.9);
  verifier("effet faim : corps et objectif manger",
           bs2.etat.faim == 90 && !bs2.etat.objectifs_sensoriels.empty() &&
               bs2.etat.objectifs_sensoriels[0].texte.find("manger") !=
                   std::string::npos);
  BoucleFonctionnelle bs3 = nouvelle("Fatigue Test");
  bs3.ecrireSens("fatigue", 0.9);
  verifier("effet fatigue : objectif repos",
           bs3.etat.fatigue == 90 &&
               !bs3.etat.objectifs_sensoriels.empty() &&
               bs3.etat.objectifs_sensoriels[0].texte.find("reposer") !=
                   std::string::npos);
  BoucleFonctionnelle bs4 = nouvelle("Equilibre Test");
  {
    Evenement ev;
    ev.texte = "je traverse la piece";
    ev.source = "vecu";
    ev.action_proposee = "marcher";
    Capteur equilibreBas;
    equilibreBas.valeur_numerique = 0.2;
    equilibreBas.valeur_numerique_definie = true;
    equilibreBas.intensite = 0.9;
    ev.capteurs["equilibre"] = equilibreBas;
    Resultat rEq = bs4.vivre(ev);
    verifier("effet equilibre bas : posture prudente, objectif retenu",
             bs4.etat.deplacement_prudent &&
                 bs4.etat.posture == "prudente" &&
                 rEq.objectif_retenu_texte.find("prudents") !=
                     std::string::npos &&
                 rEq.couverture_sens == "30/30");
  }
  BoucleFonctionnelle bs5 = nouvelle("Respiration Test");
  double anxieteAvant = bs5.etat.emotions["anxiete"];
  {
    Capteur rythme;
    rythme.valeur_numerique = 0.9;
    rythme.valeur_numerique_definie = true;
    rythme.intensite = 0.9;
    bs5.ecrireSens("rythme-cardiaque", rythme);
  }
  verifier("effet rythme eleve : anxiete monte",
           bs5.etat.emotions["anxiete"] > anxieteAvant);
  BoucleFonctionnelle bs6 = nouvelle("Agence Test");
  {
    Capteur agence;
    agence.valeur_numerique = 0.2;
    agence.valeur_numerique_definie = true;
    agence.intensite = 0.9;
    bs6.ecrireSens("agence-corps", agence);
  }
  verifier("effet agence faible : attribution incertaine",
           bs6.etat.attribution_corps == "incertaine");

  // Migration ajout seulement depuis un ancien export à 8 capteurs.
  {
    BoucleFonctionnelle ancien = nouvelle("Ancien Export");
    Json paquet = Json::analyser(ancien.exporterEtat());
    Json& etatJson = paquet.o["etat"];
    Json capteursAnciens = Json::objet();
    auto ancienCapteur = [](const std::string& valeur, bool definie,
                            double fiabilite) {
      Json c = Json::objet();
      c.o["valeur"] = definie ? Json(valeur) : Json();
      c.o["fiabilite"] = Json(fiabilite);
      return c;
    };
    capteursAnciens.o["vue"] = ancienCapteur("fenetre", true, 0.81);
    capteursAnciens.o["ouie"] = ancienCapteur("", false, 0.88);
    capteursAnciens.o["toucher"] = ancienCapteur("metal", true, 0.92);
    capteursAnciens.o["gout"] = ancienCapteur("", false, 0.75);
    capteursAnciens.o["odorat"] = ancienCapteur("", false, 0.78);
    capteursAnciens.o["proprioception"] =
        ancienCapteur("assis", true, 0.91);
    Json equilibreAncien = Json::objet();
    equilibreAncien.o["valeur"] = Json(0.6);
    equilibreAncien.o["fiabilite"] = Json(0.93);
    capteursAnciens.o["equilibre"] = equilibreAncien;
    capteursAnciens.o["interoception"] =
        ancienCapteur("ventre serre", true, 0.66);
    etatJson.o["capteurs"] = capteursAnciens;
    etatJson.o.erase("alias_herites");
    paquet.o["somme_controle"] = Json(hex64(fnv1a64(etatJson.dump())));
    BoucleFonctionnelle migree =
        BoucleFonctionnelle::importerEtat(paquet.dump());
    verifier("migration 8->30 : sans perte, alias preserve, 30/30",
             migree.couvertureSens() == "30/30" &&
                 migree.etat.capteurs.size() == 30 &&
                 migree.lireSens("vue").valeur == "fenetre" &&
                 std::abs(migree.lireSens("vue").fiabilite - 0.81) < 1e-9 &&
                 migree.lireSens("proprioception").valeur == "assis" &&
                 std::abs(migree.lireSens("equilibre").valeur_numerique -
                          0.6) < 1e-9 &&
                 migree.lireSens("interoception").valeur ==
                     "ventre serre" &&
                 std::abs(migree.lireSens("interoception").fiabilite -
                          0.66) < 1e-9);
  }

  // Persistance exacte avec sens modifiés.
  bs.ecrireSens("faim", 0.7, "imagine");
  {
    std::string exporteSens = bs.exporterEtat();
    BoucleFonctionnelle restauree =
        BoucleFonctionnelle::importerEtat(exporteSens);
    verifier("persistance exacte des 30 sens : re-export identique",
             restauree.exporterEtat() == exporteSens &&
                 restauree.lireSens("faim").source == "imagine" &&
                 restauree.couvertureSens() == "30/30");
  }

  // Noyau historique C++ : mêmes sens, effets, migration, exactitude.
  {
    noyau_conscience::DescriptionPersonnage descNoyau;
    descNoyau.nom = "Sens Noyau";
    descNoyau.genre = "femme";
    descNoyau.age = 30;
    noyau_conscience::NoyauConscience noyau(descNoyau);
    verifier("noyau historique : couverture 30/30",
             noyau.couvertureSens() == "30/30" &&
                 noyau.lireTousSens().size() == 30);
    double souffranceNoyau = noyau.motifSouffrance();
    noyau.ecrireSens("douleur-chimique", 0.9);
    verifier("noyau historique : douleur -> souffrance + soulagement",
             noyau.motifSouffrance() > souffranceNoyau &&
                 !noyau.objectifsSensoriels().empty() &&
                 noyau.objectifsSensoriels()[0].texte.find("soulager") !=
                     std::string::npos);
    noyau_conscience::CapteurSens equilibreBas;
    equilibreBas.valeur_numerique = 0.2;
    equilibreBas.valeur_numerique_definie = true;
    equilibreBas.intensite = 0.9;
    noyau.ecrireSens("equilibre", equilibreBas);
    verifier("noyau historique : equilibre bas -> prudent",
             noyau.deplacementPrudent() && noyau.posture() == "prudente");
    std::map<std::string, noyau_conscience::CapteurSens> anciens;
    noyau_conscience::CapteurSens vueAncienne;
    vueAncienne.valeur = "phare";
    vueAncienne.valeur_definie = true;
    vueAncienne.fiabilite = 0.77;
    anciens["vue"] = vueAncienne;
    noyau_conscience::CapteurSens interoAncienne;
    interoAncienne.valeur = "ventre serre";
    interoAncienne.valeur_definie = true;
    interoAncienne.fiabilite = 0.66;
    anciens["interoception"] = interoAncienne;
    verifier("noyau historique : migration 8->30 sans perte",
             noyau.migrerSens(anciens) == "30/30" &&
                 noyau.lireSens("vue").valeur == "phare" &&
                 std::abs(noyau.lireSens("vue").fiabilite - 0.77) < 1e-9 &&
                 noyau.lireSens("interoception").valeur == "ventre serre");
    noyau_conscience::EtatSens exporteNoyau = noyau.exporterSens();
    noyau_conscience::NoyauConscience noyau2(descNoyau);
    noyau2.restaurerSens(exporteNoyau);
    verifier("noyau historique : exporter/restaurer exactement",
             noyau2.lireSens("vue").valeur ==
                     exporteNoyau.capteurs["vue"].valeur &&
                 noyau2.lireSens("interoception").valeur ==
                     exporteNoyau.alias_herites["interoception"].valeur &&
                 noyau2.couvertureSens() == "30/30");
  }

  std::cout << "\n" << (total - static_cast<int>(echecs.size())) << "/"
            << total << " verifications reussies\n";
  if (!echecs.empty()) {
    std::cout << "ECHECS :";
    for (const auto& echec : echecs) std::cout << " " << echec << ";";
    std::cout << "\n";
    return 1;
  }
  return 0;
}

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
