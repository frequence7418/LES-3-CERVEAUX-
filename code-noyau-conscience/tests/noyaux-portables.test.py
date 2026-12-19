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

print("\n%d/%d verifications reussies" % (TOTAL - len(ECHECS), TOTAL))
if ECHECS:
    print("ECHECS :", ", ".join(ECHECS))
    sys.exit(1)
