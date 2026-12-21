"""Tests de la référence Python de la boucle fonctionnelle.

Lancement : python3 tests/noyaux-portables.test.py
(depuis code-noyau-conscience/, ou depuis n'importe où : le chemin du
module est résolu par rapport à ce fichier.)
"""

import copy
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

from boucle_fonctionnelle import (  # noqa: E402
    BoucleFonctionnelle, ETAPES_BOUCLE, appliquer_regle_tag, evaluer_morale,
    importer_etat,
)

ECHECS = []
TOTAL = 0


def verifier(nom, condition):
    global TOTAL
    TOTAL += 1
    print(("[OK]    " if condition else "[ECHEC] ") + nom)
    if not condition:
        ECHECS.append(nom)


def nouvelle(nom="Nova Test"):
    return BoucleFonctionnelle({
        "nom": nom, "genre": "femme", "age": 30,
        "traits": ["curieuse"], "valeurs": ["honnetete"],
        "aspiration": "comprendre", "competences": {"lecture": 70},
        "objectifs": ["apprendre chaque jour"],
    })


# 1. État trois cerveaux + boucle complète dans l'ordre
b = nouvelle()
verifier("etat trois cerveaux present",
         set(b.etat["cerveaux"]) == {"conscient", "subconscient",
                                     "petit_cerveau"})
r = b.vivre({"texte": "Je suis heureux a la maison, joie de reparer la lampe",
             "source": "vecu", "action_proposee": "reparer la lampe",
             "lieu": "atelier",
             "capteurs": {"vue": {"valeur": "lampe allumee", "fiabilite": 0.95},
                          "toucher": "metal tiede"},
             "competence": "lecture"},
            {"consequence": {"description": "lampe reparee, reussite",
                             "reussite": 0.9, "competence": "lecture"}})
verifier("boucle complete : etapes dans l'ordre", r["etapes"] == ETAPES_BOUCLE)
journal_etapes = [e["etape"] for e in b.etat["journal"]]
positions = [journal_etapes.index(e) for e in ETAPES_BOUCLE]
verifier("journal : ordre perception..adaptation",
         positions == sorted(positions))
verifier("monologue produit et journalise",
         bool(r["monologue"]) and b.etat["monologue"][-1]["texte"] == r["monologue"])
verifier("objectifs des trois cerveaux proposes",
         {o["cerveau"] for o in r["objectifs"]["propositions"]}
         == {"conscient", "subconscient", "petit_cerveau"})
verifier("souvenir vecu enregistre niveau 1 avec tag temporaire",
         r["enregistrement"]["garde"]
         and r["enregistrement"]["souvenir"]["niveau"] == 1
         and r["enregistrement"]["souvenir"]["tag_categorie"] == "temporaire")
verifier("capteurs mis a jour avec fiabilite",
         b.etat["corps"]["capteurs"]["vue"]["valeur"] == "lampe allumee"
         and b.etat["corps"]["capteurs"]["vue"]["fiabilite"] == 0.95
         and b.etat["corps"]["capteurs"]["toucher"]["valeur"] == "metal tiede")
verifier("schema corporel proprietaire soi",
         r["perception"]["schema_corporel"]["proprietaire"] == "soi"
         and "mains" in r["perception"]["schema_corporel"]["parties"])
verifier("attention limitee a 2 contenus",
         len(r["perception"]["attention"]) <= 2
         and r["perception"]["capacite_attention"] == 2)

# 2. Zones différenciées, simultanées au vécu
zones = r["simulation"]["zones"]
verifier("zones memoire/projection/miroir presentes et simultanees",
         set(zones) == {"memoire", "projection", "miroir"}
         and r["simulation"]["simultanee_au_vecu"] is True)
verifier("zones : roles distincts",
         len({zones[n]["role"] for n in zones}) == 3)
verifier("zones : contenus de types distincts",
         zones["projection"]["contenus"][0]["type"] == "scenario"
         and zones["miroir"]["contenus"][0]["type"] == "avatar-petit-cerveau")
verifier("zones : charges differenciees",
         len({round(zones[n]["charge"], 2) for n in zones}) >= 2)
verifier("projection : scenarios source imaginee, pas vecue",
         all(s["source"] == "imagine" for s in zones["projection"]["scenarios"]))

# 3. Apprentissage trois zones à vitesses différentes + compétence
poids = {z: b.etat["apprentissage"][z]["poids"].get("lampe", 0)
         for z in ("conscient", "subconscient", "petit_cerveau")}
verifier("apprentissage : conscient > subconscient > petit cerveau",
         poids["conscient"] > poids["subconscient"] > poids["petit_cerveau"] > 0)
verifier("competence augmentee apres reussite",
         b.etat["apprentissage"]["competences"]["lecture"] > 0.7)
avant = copy.deepcopy(b.etat["apprentissage"]["preferences"])
b.vivre({"texte": "echec frustrant avec la lampe", "source": "vecu",
         "action_proposee": "reessayer"},
        {"consequence": {"description": "echec", "reussite": 0.1}})
verifier("echec : preferences en baisse",
         b.etat["apprentissage"]["preferences"].get("lampe", 0)
         < avant.get("lampe", 0))

# 4. Sources distinctes + rappel par synonyme, jamais confondues
b.imaginer("Je imagine un voyage heureux vers la maison")
b.recevoir_information("On me dit que le foyer est calme")
sources = {s["source"] for s in b.etat["souvenirs"]}
verifier("sources vecu/imagine/information-recue distinctes",
         {"vecu", "imagine", "information-recue"} <= sources)
verifier("attribution : imagine jamais presente comme vecu",
         all("source distinguee" in s["attribution"]
             for s in b.etat["souvenirs"] if s["source"] != "vecu"))
rappels = b.chercher_souvenirs("bonheur foyer")
verifier("rappel par synonymes (bonheur/foyer -> joie/maison)",
         bool(rappels) and rappels[0]["similarite"] > 0.3)
rappels_vecu = b.chercher_souvenirs("bonheur foyer", {"source": "vecu"})
verifier("filtre source : seuls les vecus reviennent",
         bool(rappels_vecu)
         and all(x["souvenir"]["source"] == "vecu" for x in rappels_vecu))

# 5. Avatar : contrôle conscient, modulation sans interruption,
#    effacement puis reconstruction à force de repenser le même état
avatar = b.controler_avatar({"etat": "debout", "posture": "regarde la lampe"})
verifier("avatar controle par le conscient",
         avatar["etat"] == "debout"
         and avatar["dernier_changement"]["par"] == "conscient")
b2 = nouvelle("Avatar Test")
for _ in range(4):
    b2.vivre({"texte": "meme geste repete a l atelier", "source": "vecu",
              "action_proposee": "repeter le geste"},
             {"consequence": {"description": "geste accompli",
                              "reussite": 0.8}})
verifier("avatar : aucune interruption du conscient",
         b2.etat["avatar_petit_cerveau"]["interruptions_conscient"] == 0)
verifier("avatar : modulations pendant l'enregistrement",
         b2.etat["avatar_petit_cerveau"]
         ["modulations_pendant_enregistrement"] == 4)
verifier("avatar : etat maintenu efface puis reconstruit",
         b2.etat["avatar_petit_cerveau"]["reconstructions"] >= 1
         and any(a["effacements"] >= 1 for a in
                 b2.etat["avatar_petit_cerveau"]["etats_actifs"].values()))

# 6. Morale : exceptions, négation, blocage, culpabilité réparable
verifier("morale : voler vers le sud n'est pas un vol",
         evaluer_morale("voler vers le sud comme un oiseau")["verdict"]
         == "autorise")
verifier("morale : negation respectee",
         evaluer_morale("je ne veux pas voler")["verdict"] == "autorise")
verifier("morale : voler le pain refuse",
         evaluer_morale("voler le pain du voisin")["verdict"] == "refuse")
verifier("morale : peche permis mais culpabilite",
         evaluer_morale("paresse")["verdict"] == "autorise"
         and evaluer_morale("paresse")["culpabilite_delta"] > 0)
b3 = nouvelle("Morale Test")
r3 = b3.vivre({"texte": "une occasion se presente", "source": "vecu",
               "action_proposee": "voler le pain"},
              {"consequence": {"description": "tentative", "reussite": 0.5}})
verifier("action interdite bloquee par le petit cerveau",
         r3["action_bloquee"] is True
         and "refuser" in r3["action_executee"])
culpabilite_apres = b3.etat["culpabilite"]["valeur"]
verifier("culpabilite montee apres conflit", culpabilite_apres > 0)
rep = b3.reparer_culpabilite("presenter des excuses et reparer le tort")
verifier("culpabilite reparable : baisse apres reparation",
         rep["apres"] < rep["avant"] and rep["baisse"] > 0)
b3.etat["culpabilite"]["valeur"] = 40.0
b3.avancer_temps(7)
verifier("culpabilite : decroissance avec le temps (demi-vie 7 jours)",
         0 < b3.etat["culpabilite"]["valeur"] < 25)

# 7. Corps : manger / marcher agissent sur l'état corporel
b4 = nouvelle("Corps Test")
b4.etat["corps"]["faim"] = 80
b4.vivre({"texte": "j ai faim", "source": "vecu",
          "action_proposee": "manger un repas"},
         {"consequence": {"description": "repas termine", "reussite": 0.8}})
verifier("corps : manger reduit la faim", b4.etat["corps"]["faim"] < 80)
x_avant = b4.etat["corps"]["position"]["x"]
b4.vivre({"texte": "je sors", "source": "vecu",
          "action_proposee": "marcher dehors"},
         {"consequence": {"description": "promenade", "reussite": 0.7}})
verifier("corps : marcher deplace la position",
         b4.etat["corps"]["position"]["x"] == x_avant + 1)

# 8. Prédiction et surprise
b5 = nouvelle("Prediction Test")
b5.ajouter_prediction("meteo", "soleil", confiance=0.9)
r5 = b5.vivre({"texte": "le ciel change", "source": "vecu",
               "observations": {"meteo": "pluie"},
               "action_proposee": "observer"},
              {"consequence": {"description": "pluie observee",
                               "reussite": 0.6}})
verifier("prediction verifiee avec surprise si erreur",
         bool(r5["perception"]["surprises"])
         and r5["perception"]["surprises"][0]["surprise"] > 0.5)

# 9. Sommeil, rêves, consolidation, rattrapage multi-jours
b6 = nouvelle("Sommeil Test")
b6.vivre({"texte": "journee heureuse a la maison", "source": "vecu",
          "action_proposee": "profiter"},
         {"consequence": {"description": "bonne journee", "reussite": 0.85}})
fatigue_avant = b6.etat["corps"]["fatigue"]
bilan = b6.avancer_temps(3)
verifier("rattrapage 3 jours : 3 reves, 3 consolidations",
         len(bilan["reves"]) == 3 and len(bilan["consolidations"]) == 3
         and b6.etat["temps"]["jour"] >= 3)
verifier("reves marques source reve, jamais vecu",
         all(reve["source"] == "reve" for reve in bilan["reves"])
         and any(s["source"] == "reve" for s in b6.etat["souvenirs"]))
verifier("sommeil : fatigue restauree", b6.etat["corps"]["fatigue"] <= fatigue_avant)
reve = b6.rever()
verifier("rever() tisse un reve depuis les souvenirs",
         reve["reve"]["source"] == "reve"
         and bool(reve["reve"]["souvenirs_sources"]))

# 10. Tags niveaux 0 / 1 / 10
s0 = appliquer_regle_tag({"texte": "trace faible", "niveau": 0})
s10 = appliquer_regle_tag({"texte": "valeur officielle", "niveau": 10})
verifier("tags : niveau 0 aucun, niveau 10 officiel",
         s0["tag"] is None and s10["tag_categorie"] == "officiel")

# 11. Export/import exacts avec somme de contrôle
exporte = b.exporter_etat()
restaure = BoucleFonctionnelle.importer_etat(exporte)
verifier("export/import : etat exactement restaure",
         restaure.etat == b.etat)
verifier("export/import : re-export identique",
         restaure.exporter_etat() == exporte)
altere = exporte.replace("Nova Test", "Nova Xest", 1)
try:
    importer_etat(altere)
    verifier("somme de controle : alteration detectee", False)
except ValueError:
    verifier("somme de controle : alteration detectee", True)
try:
    importer_etat('{"format": "autre", "etat": {}}')
    verifier("format inconnu refuse", False)
except ValueError:
    verifier("format inconnu refuse", True)

# 12. Indicateurs honnêtes + ablations
ind = b.indicateurs()
verifier("indicateurs : note de non-preuve explicite",
         "aucune preuve" in ind["note"]
         and "pourcentage de vraie conscience" in ind["note"])
verifier("indicateurs : sources distinctes comptees",
         ind["sources"]["distinctes"] >= 3)
verifier("ablation zones : differenciation tombe a 0",
         b.ablation("zones")["zones"]["differenciation"] == 0)
verifier("ablation sources : une seule source restante",
         b.ablation("sources")["sources"]["distinctes"] == 1)
verifier("ablation sans effet sur l'etat reel",
         b.indicateurs()["zones"]["differenciation"]
         == ind["zones"]["differenciation"])

# 13. Réponse honnête sur le passé
rep2 = b.repondre("Tu te souviens de ce que tu as vecu a la maison ?")
verifier("reponse : rappel vecu ou honnetete, jamais invente",
         isinstance(rep2["reponse"], str) and len(rep2["reponse"]) > 10)
b7 = nouvelle("Sans Passe")
rep3 = b7.repondre("Tu te souviens de ton passe ?")
verifier("reponse : aucun vecu invente sans souvenir",
         "pas de souvenir vecu" in rep3["reponse"])


# 14. Phase 3 : 30 sens canoniques, champs, couverture, alias hérité
from boucle_fonctionnelle import (  # noqa: E402
    CATEGORIES_SENS, SENS_CANONIQUES, assurer_etat, couverture_sens,
    ecrire_sens, lire_sens,
)
from noyau_conscience import Conscience  # noqa: E402
from noyau_conscience import SENS_CANONIQUES as SENS_NOYAU  # noqa: E402

SENS_ATTENDUS = [
    "vue", "ouie", "odorat", "gout", "toucher", "vibration",
    "etirement-peau", "proprioception", "kinesthesie", "equilibre",
    "acceleration-lineaire", "rotation-tete", "chaleur", "froid",
    "douleur-mecanique", "douleur-thermique", "douleur-chimique",
    "demangeaison", "faim", "soif", "satiete", "nausee",
    "besoin-uriner", "besoin-defequer", "respiration",
    "rythme-cardiaque", "tension-viscerale", "energie-glycemie",
    "fatigue", "agence-corps"]
verifier("sens : liste canonique exacte de 30, dans l'ordre",
         SENS_CANONIQUES == SENS_ATTENDUS and SENS_NOYAU == SENS_ATTENDUS)
verifier("sens : categories 13/5/11/1",
         [sum(1 for c in SENS_CANONIQUES if CATEGORIES_SENS[c] == cat)
          for cat in ("recepteurs-externes", "proprio-vestibulaire",
                      "interoception", "perception-integree")]
         == [13, 5, 11, 1])
bs = nouvelle("Sens Test")
capteurs = bs.etat["corps"]["capteurs"]
verifier("sens : exactement 30 capteurs, alias hors des 30",
         len(capteurs) == 30 and "interoception" not in capteurs
         and set(capteurs) == set(SENS_ATTENDUS))
verifier("sens : champs valeur/intensite/fiabilite/seuil/adaptation/"
         "source/categorie bornes",
         all({"valeur", "intensite", "fiabilite", "seuil", "adaptation",
              "source", "categorie"} <= set(capteurs[c])
             and all(0 <= capteurs[c][champ] <= 1 for champ in
                     ("intensite", "fiabilite", "seuil", "adaptation"))
             and capteurs[c]["source"] in
             ("vecu", "imagine", "reve", "information-recue")
             and capteurs[c]["categorie"] == CATEGORIES_SENS[c]
             for c in SENS_ATTENDUS))
couv = couverture_sens(bs.etat)
verifier("sens : couverture 30/30 par categorie, alias non compte",
         couv["couverture"] == "30/30" and couv["presents"] == 30
         and couv["alias_compte_dans_couverture"] is False
         and bs.indicateurs()["sens"]["couverture"] == "30/30")
alias = lire_sens(bs.etat, "interoception")
verifier("sens : alias interoception documente, agrege, non compte",
         alias["categorie"] == "alias-herite-agrege"
         and alias["compte_dans_couverture"] is False
         and len(alias["agrege_de"]) == 11 and bool(alias["documentation"]))
verifier("sens : lire tous les sens / un sens",
         len(lire_sens(bs.etat)) == 30
         and lire_sens(bs.etat, "vue")["fiabilite"] == 0.9
         and bs.lire_sens("equilibre")["valeur"] == 0.95)
try:
    ecrire_sens(bs.etat, "sixieme-sens", intensite=0.5)
    verifier("sens : sens inconnu refuse", False)
except ValueError:
    verifier("sens : sens inconnu refuse", True)

# Effets réels : douleur, faim/soif, fatigue/énergie, équilibre,
# respiration, agence du corps, seuil et adaptation.
souffrance_avant = bs.etat["motifs"]["souffrance"]
r_douleur = bs.ecrire_sens("douleur-mecanique", intensite=0.9)
verifier("effet douleur : souffrance monte, objectif soulagement",
         bs.etat["motifs"]["souffrance"] > souffrance_avant
         and r_douleur["objectifs_sensoriels"][0]["sens"]
         == "douleur-mecanique"
         and "soulager" in r_douleur["objectifs_sensoriels"][0]["texte"]
         and bs.etat["corps"]["douleur"] == 90)
bs2 = nouvelle("Faim Test")
r_faim = bs2.ecrire_sens("faim", intensite=0.9, source="vecu")
verifier("effet faim : corps et objectif manger",
         bs2.etat["corps"]["faim"] == 90
         and "manger" in r_faim["objectifs_sensoriels"][0]["texte"])
bs2.ecrire_sens("soif", intensite=0.85)
verifier("effet soif : objectif boire",
         any("boire" in o["texte"]
             for o in bs2.etat["corps"]["objectifs_sensoriels"]))
bs3 = nouvelle("Fatigue Test")
r_fatigue = bs3.ecrire_sens("fatigue", intensite=0.9)
verifier("effet fatigue : objectif repos",
         "reposer" in r_fatigue["objectifs_sensoriels"][0]["texte"]
         and bs3.etat["corps"]["fatigue"] == 90)
bs3.ecrire_sens("energie-glycemie", valeur=0.15, intensite=0.8)
verifier("effet energie basse : energie corporelle et repos",
         bs3.etat["corps"]["energie"] == 15
         and any(o["sens"] == "energie-glycemie"
                 for o in bs3.etat["corps"]["objectifs_sensoriels"]))
bs4 = nouvelle("Equilibre Test")
r_eq = bs4.vivre({"texte": "je traverse la piece", "source": "vecu",
                  "action_proposee": "marcher",
                  "sens": {"equilibre": {"valeur": 0.2, "intensite": 0.9}}})
verifier("effet equilibre bas : posture prudente, objectif prudent retenu",
         bs4.etat["corps"]["deplacement_prudent"] is True
         and bs4.etat["corps"]["posture"] == "prudente"
         and "prudents" in r_eq["objectifs"]["retenu"]["texte"]
         and r_eq["perception"]["couverture_sens"]["couverture"] == "30/30")
bs5 = nouvelle("Respiration Test")
anxiete_avant = bs5.etat["emotions"]["anxiete"]["intensite"]
bs5.ecrire_sens("rythme-cardiaque", valeur=0.9, intensite=0.9)
verifier("effet rythme eleve : anxiete monte",
         bs5.etat["emotions"]["anxiete"]["intensite"] > anxiete_avant)
calme_avant = bs5.etat["emotions"]["calme"]["intensite"]
bs5.ecrire_sens("respiration", valeur=0.2, intensite=0.8)
verifier("effet respiration calme : apaisement",
         bs5.etat["emotions"]["calme"]["intensite"] > calme_avant)
bs6 = nouvelle("Agence Test")
bs6.ecrire_sens("agence-corps", valeur=0.2, intensite=0.9)
verifier("effet agence faible : attribution incertaine, schema et avatar",
         bs6.etat["corps"]["attribution_corps"] == "incertaine"
         and bs6.etat["corps"]["schema"]["proprietaire"] == "incertaine"
         and bs6.etat["avatar_petit_cerveau"]["attribution_corps"]
         == "incertaine")
bs7 = nouvelle("Seuil Test")
souffrance_seuil = bs7.etat["motifs"]["souffrance"]
bs7.ecrire_sens("douleur-thermique", intensite=0.02)
verifier("sens sous le seuil : aucun effet",
         bs7.etat["motifs"]["souffrance"] == souffrance_seuil)
bs8a, bs8b = nouvelle("Adaptation A"), nouvelle("Adaptation B")
bs8a.ecrire_sens("demangeaison", intensite=0.9, adaptation=0.0)
bs8b.ecrire_sens("demangeaison", intensite=0.9, adaptation=1.0)
verifier("adaptation : habituee, effet attenue",
         bs8b.etat["motifs"]["souffrance"]
         < bs8a.etat["motifs"]["souffrance"])

# Migration ajout seulement depuis les 8 anciens capteurs.
ancien_etat = nouvelle("Ancien").etat
ancien_etat["corps"]["capteurs"] = {
    "vue": {"valeur": "lampe allumee", "fiabilite": 0.77},
    "ouie": {"valeur": None, "fiabilite": 0.88},
    "toucher": {"valeur": "metal tiede", "fiabilite": 0.92},
    "gout": {"valeur": None, "fiabilite": 0.75},
    "odorat": {"valeur": None, "fiabilite": 0.78},
    "proprioception": {"valeur": "assis", "fiabilite": 0.91},
    "equilibre": {"valeur": 0.6, "fiabilite": 0.93},
    "interoception": {"valeur": "ventre serre", "fiabilite": 0.66},
}
del ancien_etat["corps"]["alias_herites"]
assurer_etat(ancien_etat)
verifier("migration 8->30 : valeurs et fiabilites preservees, champs ajoutes",
         len(ancien_etat["corps"]["capteurs"]) == 30
         and ancien_etat["corps"]["capteurs"]["vue"]["valeur"]
         == "lampe allumee"
         and ancien_etat["corps"]["capteurs"]["vue"]["fiabilite"] == 0.77
         and ancien_etat["corps"]["capteurs"]["proprioception"]["valeur"]
         == "assis"
         and ancien_etat["corps"]["capteurs"]["equilibre"]["valeur"] == 0.6
         and "intensite" in ancien_etat["corps"]["capteurs"]["vue"]
         and couverture_sens(ancien_etat)["couverture"] == "30/30")
verifier("migration 8->30 : alias interoception preserve sans perte",
         ancien_etat["corps"]["alias_herites"]["interoception"]["valeur"]
         == "ventre serre"
         and ancien_etat["corps"]["alias_herites"]["interoception"]
         ["fiabilite"] == 0.66
         and "interoception" not in ancien_etat["corps"]["capteurs"])

# Ancien export (8 capteurs) importé : migration sans perte.
import hashlib as _hashlib  # noqa: E402
import json as _json  # noqa: E402


def _canonique(v):
    return _json.dumps(v, sort_keys=True, separators=(",", ":"),
                       ensure_ascii=False)


ancien_export_etat = nouvelle("Ancien Export").etat
ancien_export_etat["corps"]["capteurs"] = {
    "vue": {"valeur": "fenetre", "fiabilite": 0.81},
    "ouie": {"valeur": None, "fiabilite": 0.88},
    "toucher": {"valeur": None, "fiabilite": 0.92},
    "gout": {"valeur": None, "fiabilite": 0.75},
    "odorat": {"valeur": None, "fiabilite": 0.78},
    "proprioception": {"valeur": "debout", "fiabilite": 0.95},
    "equilibre": {"valeur": 0.95, "fiabilite": 0.95},
    "interoception": {"valeur": "calme interieur", "fiabilite": 0.7},
}
del ancien_export_etat["corps"]["alias_herites"]
_contenu = _canonique(ancien_export_etat)
ancien_export = _canonique({
    "format": "boucle-fonctionnelle", "version": "1.0.0",
    "somme_controle": _hashlib.sha256(
        _contenu.encode("utf-8")).hexdigest(),
    "etat": ancien_export_etat})
restaure_ancien = BoucleFonctionnelle.importer_etat(ancien_export)
verifier("ancien export 8 capteurs : importe et migre 30/30 sans perte",
         restaure_ancien.couverture_sens()["couverture"] == "30/30"
         and restaure_ancien.lire_sens("vue")["valeur"] == "fenetre"
         and restaure_ancien.lire_sens("interoception")["valeur"]
         == "calme interieur")

# Persistance exacte avec sens modifiés.
bs.ecrire_sens("faim", intensite=0.7, source="imagine")
exporte_sens = bs.exporter_etat()
restaure_sens = BoucleFonctionnelle.importer_etat(exporte_sens)
verifier("persistance exacte des 30 sens : etat et re-export identiques",
         restaure_sens.etat == bs.etat
         and restaure_sens.exporter_etat() == exporte_sens
         and restaure_sens.lire_sens("faim")["source"] == "imagine")

# Noyau historique Python : mêmes 30 sens, effets, migration, exactitude.
noyau = Conscience({"nom": "Sens Noyau", "genre": "femme", "age": 30})
verifier("noyau historique : couverture 30/30",
         noyau.couverture_sens()["couverture"] == "30/30"
         and len(noyau.lire_sens()) == 30)
souffrance_noyau = noyau.motifs["souffrance"]
noyau.ecrire_sens("douleur-chimique", intensite=0.9)
verifier("noyau historique : douleur -> souffrance + soulagement",
         noyau.motifs["souffrance"] > souffrance_noyau
         and "soulager" in noyau.objectifs_sensoriels[0]["texte"])
noyau.ecrire_sens("equilibre", valeur=0.2, intensite=0.9)
verifier("noyau historique : equilibre bas -> deplacement prudent",
         noyau.deplacement_prudent is True and noyau.posture == "prudente")
noyau.restaurer_sens({
    "vue": {"valeur": "phare", "fiabilite": 0.77},
    "ouie": {"valeur": None, "fiabilite": 0.88},
    "toucher": {"valeur": None, "fiabilite": 0.92},
    "gout": {"valeur": None, "fiabilite": 0.75},
    "odorat": {"valeur": None, "fiabilite": 0.78},
    "proprioception": {"valeur": "assis", "fiabilite": 0.91},
    "equilibre": {"valeur": 0.6, "fiabilite": 0.93},
    "interoception": {"valeur": "ventre serre", "fiabilite": 0.66},
})
verifier("noyau historique : migration 8->30 sans perte, alias preserve",
         noyau.couverture_sens()["couverture"] == "30/30"
         and noyau.lire_sens("vue")["valeur"] == "phare"
         and noyau.lire_sens("vue")["fiabilite"] == 0.77
         and noyau.lire_sens("interoception")["valeur"] == "ventre serre")
exporte_noyau = noyau.exporter_sens()
noyau2 = Conscience({"nom": "Sens Noyau 2"})
noyau2.restaurer_sens(exporte_noyau)
verifier("noyau historique : exporter/restaurer les sens exactement",
         noyau2.exporter_sens() == exporte_noyau)

print("\n%d/%d verifications reussies" % (TOTAL - len(ECHECS), TOTAL))
if ECHECS:
    print("ECHECS :", ", ".join(ECHECS))
    sys.exit(1)

# Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
