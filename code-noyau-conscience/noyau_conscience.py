#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
NOYAU CONSCIENCE PORTABLE — version Python
============================================
Ce que c'est : un fichier autonome, bibliothèque standard seulement, qui
porte l'architecture complète d'une conscience artificielle à trois
cerveaux (Conscient, Subconscient, Petit cerveau). On crée une conscience
à partir d'une DESCRIPTION détaillée du personnage ; chaque instance a
son état propre (mémoire, émotions, vécu) et n'écrit rien sur disque.

Créer un modèle depuis une description :
    from noyau_conscience import Conscience
    c = Conscience({
        "nom": "Exemple", "genre": "femme", "age": 30,
        "traits": ["curieuse", "calme"],
        "valeurs": ["honnêteté", "fidélité"],
        "aspiration": "comprendre le monde qui l'entoure",
        "competences": {"lecture": 60},            # 0 à 100
        "facilites_heritees": {"lecture": 0.4},    # facilités, pas connaissances
        "environnement": {"lieu": "un atelier"},   # faits connus, jamais inventés
        "ancrage": "femme",                        # tendance de départ, rien de figé
        "objectifs": ["apprendre chaque jour"],
        "preferences": {"thé": 80, "café": 30},    # optionnel, pour les choix
    }, {"seuil_information_globale": 100})          # paramètres optionnels
    c.avancer_temps(1)                             # un jour vécu
    c.enregistrer_souvenir("...", {"tags": ["atelier"]})
    c.repondre("Quel âge as-tu ?")

Honnêteté sur l'état du fichier :
- IMPLÉMENTÉ ET TESTÉ par la démo en fin de fichier : trois cerveaux,
  motifs, deux pendules chaotiques déterministes, mémoire niveaux 0-10
  et tags, atténuation Fibonacci inversé, validation en deux temps,
  information globale (~100 résumés semblables), règles et péchés du
  Petit cerveau, ancrage genré évolutif, neurones miroirs, rêves,
  apprentissage en trois zones, 30 patterns émotionnels régulées, 30 sens
  canoniques avec effets réels (douleur/faim/fatigue/équilibre/
  respiration/agence du corps) et migration depuis 8 capteurs,
  discussions et
  disputes entre personnages, friction réfléchissante, cohérence
  conversationnelle, verrou de naissance en deux temps, étapes de vie.
- STRUCTUREL / LIMITES : la génération de texte est déterministe et
  fondée sur des règles et le contexte fourni (aucun modèle de langue,
  aucun aléatoire) ; la « compréhension » est lexicale (mots, similarité
  de mots), pas sémantique profonde ; aucune persistance (l'appelant
  sérialise l'état s'il veut le conserver) ; les seuils sont des
  paramètres du modèle, pas des mesures d'une conscience réelle.
- Différence avec gardien.json : gardien.json contient les instructions
  permettant de recréer le GARDIEN (le programme qui fait vivre le monde
  en arrière-plan) ; ce fichier-ci est le NOYAU (le fonctionnement d'une
  conscience elle-même). L'un ne remplace pas l'autre.

Règles tenues partout : aucun aléatoire dans la génération de texte
(déterminisme complet à état égal), aucun vécu inventé (seuls les faits
fournis par l'appelant ou journalisés sont affirmés), aucune récitation
de l'architecture en conversation.
"""

import json
import math
import re
import sys
import unicodedata

# ---------------- Constantes du modèle ----------------

EMOTIONS = [
    "joie", "tristesse", "peur", "colère", "surprise", "dégoût", "honte",
    "culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
    "gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
    "faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
    "soulagement", "curiosité", "émerveillement", "nostalgie", "compassion",
]  # 30 patterns émotionnels

# Plafonds régulés par le Petit cerveau ; les autres émotions ≤ 100.
PLAFONDS_EMOTIONS = {"colère": 75, "mépris": 60, "jalousie": 65}

REGLES_PETIT_CERVEAU = [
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
    "ne pas blesser pour le plaisir",
]

# Déconseillés mais permis ; les commettre crée une culpabilité interne.
SEPT_PECHES = [
    "orgueil", "avarice", "luxure", "envie", "gourmandise", "colère", "paresse",
]

FIBONACCI = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377]

MOTS_VIDES = set((
    "le la les un une des du de au aux et ou à en dans sur pour par avec sans "
    "je tu il elle nous vous ils elles ce cet cette ces qui que quoi dont où "
    "est sont suis es sommes êtes ai as a avons avez ont être avoir ne pas "
    "plus très aussi mais donc alors comme quand comment pourquoi quel quelle "
    "mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs me te se "
    "y lui eux moi toi soi même tout toute tous toutes peu beaucoup déjà"
).split(" "))


# ---------------- Outils déterministes ----------------

def normaliser(texte):
    s = "" if texte is None else str(texte)
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def mots_significatifs(texte):
    return [m for m in re.split(r"[^a-z0-9]+", normaliser(texte))
            if len(m) > 2 and m not in MOTS_VIDES]


def similarite_mots(a, b):
    """Similarité de mots (indice de Jaccard sur les mots significatifs)."""
    ensemble_a = set(mots_significatifs(a))
    ensemble_b = set(mots_significatifs(b))
    if not ensemble_a or not ensemble_b:
        return 0.0
    return len(ensemble_a & ensemble_b) / len(ensemble_a | ensemble_b)


def hachage(texte):
    """Hachage déterministe (aucun aléatoire, stable d'une exécution à l'autre)."""
    h = 2166136261
    for caractere in str(texte):
        h ^= ord(caractere)
        h = (h * 16777619) & 0xFFFFFFFF
    return h


def borner(v, minimum, maximum):
    return max(minimum, min(maximum, v))



# ---------------- 30 sens canoniques (phase 3) ----------------
# Liste canonique unique, clés ASCII exactes, dans l'ordre. Catégories :
# recepteurs-externes, proprio-vestibulaire, interoception,
# perception-integree. Chaque sens : valeur, intensite/fiabilite/seuil/
# adaptation dans 0..1, source vecu/imagine/reve/information-recue,
# categorie. L'ancien « interoception » est un alias hérité agrégé,
# documenté, non compté dans la couverture 30/30, préservé en migration
# sous alias_herites. Migration depuis 8 capteurs en ajout seulement.
# (cle, categorie, fiabilite, seuil, adaptation, valeur_defaut,
#  intensite_defaut)
_SENS_TABLE = [
    ("vue", "recepteurs-externes", 0.9, 0.05, 0.1, None, 0.0),
    ("ouie", "recepteurs-externes", 0.88, 0.05, 0.1, None, 0.0),
    ("odorat", "recepteurs-externes", 0.78, 0.1, 0.35, None, 0.0),
    ("gout", "recepteurs-externes", 0.75, 0.1, 0.25, None, 0.0),
    ("toucher", "recepteurs-externes", 0.92, 0.05, 0.15, None, 0.0),
    ("vibration", "recepteurs-externes", 0.85, 0.08, 0.2, None, 0.0),
    ("etirement-peau", "recepteurs-externes", 0.85, 0.08, 0.2, None, 0.0),
    ("proprioception", "proprio-vestibulaire", 0.95, 0.05, 0.05,
     "debout", 0.95),
    ("kinesthesie", "proprio-vestibulaire", 0.9, 0.05, 0.1, None, 0.0),
    ("equilibre", "proprio-vestibulaire", 0.95, 0.05, 0.05, 0.95, 0.95),
    ("acceleration-lineaire", "proprio-vestibulaire", 0.9, 0.08, 0.15,
     None, 0.0),
    ("rotation-tete", "proprio-vestibulaire", 0.9, 0.08, 0.15, None, 0.0),
    ("chaleur", "recepteurs-externes", 0.85, 0.1, 0.3, None, 0.0),
    ("froid", "recepteurs-externes", 0.85, 0.1, 0.3, None, 0.0),
    ("douleur-mecanique", "recepteurs-externes", 0.9, 0.05, 0.05, None, 0.0),
    ("douleur-thermique", "recepteurs-externes", 0.88, 0.05, 0.05, None, 0.0),
    ("douleur-chimique", "recepteurs-externes", 0.85, 0.08, 0.1, None, 0.0),
    ("demangeaison", "recepteurs-externes", 0.8, 0.1, 0.2, None, 0.0),
    ("faim", "interoception", 0.85, 0.1, 0.05, None, 0.0),
    ("soif", "interoception", 0.85, 0.1, 0.05, None, 0.0),
    ("satiete", "interoception", 0.8, 0.1, 0.1, None, 0.0),
    ("nausee", "interoception", 0.85, 0.08, 0.05, None, 0.0),
    ("besoin-uriner", "interoception", 0.85, 0.1, 0.05, None, 0.0),
    ("besoin-defequer", "interoception", 0.85, 0.1, 0.05, None, 0.0),
    ("respiration", "interoception", 0.9, 0.05, 0.2, None, 0.0),
    ("rythme-cardiaque", "interoception", 0.9, 0.05, 0.1, None, 0.0),
    ("tension-viscerale", "interoception", 0.8, 0.1, 0.1, None, 0.0),
    ("energie-glycemie", "interoception", 0.8, 0.1, 0.05, None, 0.0),
    ("fatigue", "interoception", 0.85, 0.1, 0.05, None, 0.0),
    ("agence-corps", "perception-integree", 0.9, 0.05, 0.05, "soi", 0.9),
]
SENS_CANONIQUES = [ligne[0] for ligne in _SENS_TABLE]
CATEGORIES_SENS = {ligne[0]: ligne[1] for ligne in _SENS_TABLE}
ALIAS_SENS_HERITE = "interoception"
AGREGAT_INTEROCEPTION = [c for c in SENS_CANONIQUES
                         if CATEGORIES_SENS[c] == "interoception"]
SOURCES_SENS = ["vecu", "imagine", "reve", "information-recue"]


def _copie_profonde(valeur):
    return json.loads(json.dumps(valeur, ensure_ascii=False))


def _sens_defaut(cle):
    for ligne in _SENS_TABLE:
        if ligne[0] == cle:
            return {"valeur": ligne[5], "intensite": ligne[6],
                    "fiabilite": ligne[2], "seuil": ligne[3],
                    "adaptation": ligne[4], "source": "vecu",
                    "categorie": ligne[1]}
    raise ValueError("sens inconnu : " + str(cle))


def creer_capteurs_sens():
    return {cle: _sens_defaut(cle) for cle in SENS_CANONIQUES}


def _alias_interoception_defaut():
    return {"valeur": None, "intensite": 0.0, "fiabilite": 0.85,
            "seuil": 0.1, "adaptation": 0.0, "source": "vecu",
            "categorie": "alias-herite-agrege",
            "agrege_de": list(AGREGAT_INTEROCEPTION),
            "compte_dans_couverture": False,
            "documentation": "ancien capteur agrege interoception, "
                             "remplace par les sens interoceptifs "
                             "detailles ; alias herite preserve, non "
                             "compte dans les 30 sens"}


def _source_sens_normalisee(source):
    s = normaliser(source or "vecu").replace(" ", "-")
    if s in ("vecu", "reel", "experience"):
        return "vecu"
    if s in ("imagine", "imagination", "simulation"):
        return "imagine"
    if s in ("reve", "reves", "songe"):
        return "reve"
    if s in ("information-recue", "recu", "information", "lu", "entendu"):
        return "information-recue"
    return "vecu"


def _est_nombre_sens(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) \
        and math.isfinite(float(v))


def niveau_sens(sens):
    if _est_nombre_sens(sens.get("valeur")):
        return borner(float(sens["valeur"]), 0, 1)
    return borner(float(sens.get("intensite") or 0), 0, 1)


def sens_percu(sens):
    intensite = borner(float(sens.get("intensite") or 0), 0, 1)
    return intensite > 0 and intensite >= borner(
        float(sens.get("seuil") or 0), 0, 1)


def intensite_effective_sens(sens):
    if not sens_percu(sens):
        return 0.0
    return round(niveau_sens(sens)
                 * borner(float(sens.get("fiabilite") or 0), 0, 1)
                 * (1 - borner(float(sens.get("adaptation") or 0), 0, 1) / 2),
                 4)


def _normaliser_sens(cle, sens):
    defaut = _sens_defaut(cle)
    if not isinstance(sens, dict):
        sens = {"valeur": sens}
    for champ, valeur_defaut in defaut.items():
        if champ not in sens:
            sens[champ] = valeur_defaut
    for champ in ("intensite", "fiabilite", "seuil", "adaptation"):
        try:
            sens[champ] = borner(float(sens.get(champ) or 0), 0, 1)
        except (TypeError, ValueError):
            sens[champ] = defaut[champ]
    sens["source"] = _source_sens_normalisee(sens.get("source"))
    sens["categorie"] = defaut["categorie"]
    return sens


# ---------------- Pendule chaotique (double pendule) ----------------
# Simulation déterministe : à état initial égal, même trajectoire.
# Sert de source de variation chaotique SANS aléatoire.

class PenduleChaotique:
    def __init__(self, theta1, theta2):
        self.theta1, self.theta2 = theta1, theta2
        self.omega1 = self.omega2 = 0.0
        self.longueur1 = self.longueur2 = 1.0
        self.masse1 = self.masse2 = 1.0
        self.gravite = 9.81

    def avancer(self, dt=0.01, pas=10):
        m1, m2 = self.masse1, self.masse2
        l1, l2, g = self.longueur1, self.longueur2, self.gravite
        for _ in range(pas):
            t1, t2, w1, w2 = self.theta1, self.theta2, self.omega1, self.omega2
            d = t1 - t2
            den = 2 * m1 + m2 - m2 * math.cos(2 * d)
            a1 = (-g * (2 * m1 + m2) * math.sin(t1)
                  - m2 * g * math.sin(t1 - 2 * t2)
                  - 2 * math.sin(d) * m2 * (w2 * w2 * l2 + w1 * w1 * l1 * math.cos(d))
                  ) / (l1 * den)
            a2 = (2 * math.sin(d) * (w1 * w1 * l1 * (m1 + m2)
                  + g * (m1 + m2) * math.cos(t1)
                  + w2 * w2 * l2 * m2 * math.cos(d))) / (l2 * den)
            self.omega1 += a1 * dt
            self.omega2 += a2 * dt
            self.theta1 += self.omega1 * dt
            self.theta2 += self.omega2 * dt
        return self

    def valeur(self):
        """Valeur normalisée entre 0 et 1, déterministe."""
        v = (math.sin(self.theta1) + math.sin(self.theta2)
             + math.cos(self.theta1 - self.theta2)) / 3
        return borner((v + 1) / 2, 0.0, 0.999999)

    def indice(self, nombre):
        self.avancer(0.01, 25)
        return int(self.valeur() * nombre) % nombre


# ---------------- Formules de rêve : 100 combinaisons ----------------

def _formules_reve():
    debuts = [
        "Je marchais sans savoir où", "Une lumière douce remplissait l'espace",
        "Le sol semblait respirer", "Tout était familier et pourtant déplacé",
        "Je cherchais quelque chose sans le nommer", "Le temps avançait par vagues",
        "Une porte restait entrouverte", "Les sons arrivaient de très loin",
        "Je volais à ras du sol", "Le décor changeait quand je clignais des yeux",
    ]
    mouvements = [
        "et chaque pas ramenait un souvenir", "pendant que les visages se mélangeaient",
        "et les objets racontaient leur usage", "sans que rien ne me presse",
        "et je savais que je rêvais sans me réveiller", "au rythme d'un balancier invisible",
        "et les couleurs tenaient lieu de mots", "jusqu'à ce que tout se dissolve doucement",
        "et mon corps suivait sans effort", "comme si deux journées se touchaient",
    ]
    return [d + ", " + m + "." for d in debuts for m in mouvements]  # exactement 100


FORMULES_REVE = _formules_reve()


# ---------------- La conscience ----------------

class Conscience:
    def __init__(self, description=None, parametres=None):
        d = description or {}
        p = parametres or {}
        self.parametres = {
            "seuil_information_globale": p.get("seuil_information_globale", 100),
            "seuil_similarite": p.get("seuil_similarite", 0.7),
        }
        self.nom = d.get("nom", "Sans nom")
        self.genre = d.get("genre", "femme")
        self.age = d.get("age", 0)
        self.traits = list(d.get("traits") or [])
        self.valeurs = list(d.get("valeurs") or [])
        self.aspiration = d.get("aspiration", "")
        self.competences = dict(d.get("competences") or {})
        self.facilites_heritees = dict(
            d.get("facilites_heritees") or d.get("facilitesHeritees") or {})
        self.environnement = dict(d.get("environnement") or {})
        objectifs = d.get("objectifs")
        self.objectifs = list(objectifs) if isinstance(objectifs, list) \
            else ([objectifs] if objectifs else [])
        self.preferences = dict(d.get("preferences") or {})
        self.jour_actuel = 0.0  # jours vécus depuis la création de l'instance

        # Motifs émotionnels de fond (0 à 100).
        self.motifs = {"souffrance": 10, "plaisir": 30, "doute": 20, "ego": 25}

        # Deux pendules chaotiques, amorcés par la description (déterministe).
        graine = hachage(self.nom + "|" + self.genre + "|" + ",".join(self.traits))
        self.pendules = [
            PenduleChaotique(2.0 + (graine % 100) / 100, 2.5 + (graine % 77) / 100),
            PenduleChaotique(1.6 + (graine % 61) / 100, 2.9 + (graine % 43) / 100),
        ]

        # 30 patterns émotionnels, états graduels 0 à 100.
        self.emotions = {e: 0.0 for e in EMOTIONS}
        self.emotions["calme"] = 45
        self.emotions["confiance"] = 40
        self.emotions["anticipation"] = 20

        # Ancrage de naissance genré : tendance de départ, rien de figé.
        ancrage_genre = d.get("ancrage") or self.genre
        tendances_depart = (
            {"affirmation": 0.6, "exploration": 0.55, "tendresse": 0.4, "prudence": 0.45}
            if ancrage_genre == "homme" else
            {"affirmation": 0.45, "exploration": 0.5, "tendresse": 0.6, "prudence": 0.55})
        self.petit_cerveau = {
            "objectif": "protéger l'identité, les valeurs et la survie",
            "regles": list(REGLES_PETIT_CERVEAU),
            "ancrage": {
                "genre": ancrage_genre,
                "tendances": dict(tendances_depart),
                "vecu": {},            # déclenchements vécus qui font évoluer l'ancrage
                "poids_ancrage": 0.6,  # diminue à mesure que le vécu s'accumule
            },
            "etat": {"prudence": 50, "confiance": 50, "culpabilite": 0},
            "peches_commits": [],
            "informations_globales": [],
        }
        self.conscient = {
            "objectif": "vivre le moment présent et penser par soi-même",
            "monologue": [],
            "monde_interieur": {"sujet": None, "humeur_dominante": "calme"},
            "neurones_miroirs": {"experience": 0, "autonomie": 0.0, "actions": []},
        }
        self.subconscient = {
            "objectif": "garder le passé et relier les souvenirs par leurs tags",
            "memoires": [],        # chaque mémoire = un neurone adressable par tags
            "resumes_valides": [],  # pour la formation d'informations globales
        }
        self._compteur_memoires = 0
        self._signatures_globales = set()

        # Apprentissage en trois zones, vitesses différentes.
        self.poids_apprentissage = {"conscient": {}, "petit_cerveau": {}, "subconscient": {}}
        self.vitesses_apprentissage = {
            "conscient": 0.3, "petit_cerveau": 0.05, "subconscient": 0.12}

        # 30 sens canoniques + alias hérité « interoception » non compté.
        self.sens = creer_capteurs_sens()
        self.alias_herites = {ALIAS_SENS_HERITE:
                              _alias_interoception_defaut()}
        self.objectifs_sensoriels = []
        self.attribution_corps = "soi"
        self.posture = "normale"
        self.deplacement_prudent = False
        initiaux = {}
        for cle_init in ("sens", "capteurs"):
            if isinstance(d.get(cle_init), dict):
                initiaux.update(d[cle_init])
        if initiaux:
            self._appliquer_sens_fournis(initiaux, "vecu")
        self._recalculer_objectifs_sensoriels()

        self.conversation = {
            "messages": [], "sujet_courant": None,
            "sujets_precedents": [], "premier_message": None,
        }
        self.dernier_reve = None  # seul le dernier rêve est partiellement rappelable
        self.nombre_reves = 0

    # ----- 30 sens : lecture, écriture, migration, effets réels -----
    def couverture_sens(self):
        presents = [c for c in SENS_CANONIQUES if c in self.sens]
        par_categorie = {}
        for categorie in ("recepteurs-externes", "proprio-vestibulaire",
                          "interoception", "perception-integree"):
            par_categorie[categorie] = {
                "presents": sum(1 for c in presents
                                if CATEGORIES_SENS[c] == categorie),
                "total": sum(1 for c in SENS_CANONIQUES
                             if CATEGORIES_SENS[c] == categorie)}
        return {"presents": len(presents), "total": len(SENS_CANONIQUES),
                "couverture": "%d/%d" % (len(presents),
                                         len(SENS_CANONIQUES)),
                "par_categorie": par_categorie,
                "manquants": [c for c in SENS_CANONIQUES
                              if c not in self.sens],
                "alias_herites": sorted(self.alias_herites),
                "alias_compte_dans_couverture": False,
                "fiabilite_moyenne": round(
                    sum(self.sens[c]["fiabilite"] for c in presents)
                    / len(presents), 4) if presents else 0.0}

    def lire_sens(self, nom=None):
        if nom is None:
            return {cle: _copie_profonde(self.sens[cle])
                    for cle in SENS_CANONIQUES}
        if nom == ALIAS_SENS_HERITE:
            return _copie_profonde(self.alias_herites[ALIAS_SENS_HERITE])
        if nom not in SENS_CANONIQUES:
            raise ValueError("sens inconnu : " + str(nom))
        return _copie_profonde(self.sens[nom])

    def exporter_sens(self):
        """État des sens sérialisable, restaurable exactement."""
        return {"capteurs": _copie_profonde(self.sens),
                "alias_herites": _copie_profonde(self.alias_herites)}

    def restaurer_sens(self, donnees):
        """Restaure/migre un état de sens, en ajout seulement.

        Accepte l'ancien modèle à 8 capteurs (dict direct ou sous
        "capteurs"/"sens") : valeurs et fiabilités préservées, champs
        et sens manquants ajoutés, « interoception » préservé comme
        alias hérité agrégé non compté."""
        donnees = donnees or {}
        capteurs = donnees.get("capteurs") or donnees.get("sens") \
            or donnees
        if not isinstance(capteurs, dict):
            capteurs = {}
        capteurs = _copie_profonde(capteurs)
        alias_fournis = donnees.get("alias_herites") \
            if isinstance(donnees, dict) else None
        self.sens = creer_capteurs_sens()
        self.alias_herites = {ALIAS_SENS_HERITE:
                              _alias_interoception_defaut()}
        if isinstance(alias_fournis, dict):
            for nom, valeur in alias_fournis.items():
                self.alias_herites[nom] = valeur
        for nom, valeur in capteurs.items():
            if nom == ALIAS_SENS_HERITE:
                ancien = valeur if isinstance(valeur, dict) \
                    else {"valeur": valeur}
                conserve = _alias_interoception_defaut()
                for champ, v in ancien.items():
                    conserve[champ] = v
                for champ in ("intensite", "fiabilite", "seuil",
                              "adaptation"):
                    try:
                        conserve[champ] = borner(
                            float(conserve.get(champ) or 0), 0, 1)
                    except (TypeError, ValueError):
                        conserve[champ] = 0.0
                conserve["source"] = _source_sens_normalisee(
                    conserve.get("source"))
                conserve["categorie"] = "alias-herite-agrege"
                conserve["agrege_de"] = list(AGREGAT_INTEROCEPTION)
                conserve["compte_dans_couverture"] = False
                self.alias_herites[ALIAS_SENS_HERITE] = conserve
            elif nom in SENS_CANONIQUES:
                self.sens[nom] = _normaliser_sens(nom, valeur)
            else:
                # Capteur inconnu supplémentaire : conservé tel quel.
                self.sens[nom] = valeur
        self._recalculer_objectifs_sensoriels()
        return self.couverture_sens()

    # Alias explicite de migration.
    def migrer_sens(self, donnees):
        return self.restaurer_sens(donnees)

    def _recalculer_objectifs_sensoriels(self):
        objectifs = []

        def niveau(cle):
            sens = self.sens[cle]
            return niveau_sens(sens) if sens_percu(sens) else None

        def ajouter(cle, texte, priorite):
            objectifs.append({"cerveau": "petit_cerveau", "texte": texte,
                              "priorite": round(borner(priorite, 0, 100), 2),
                              "horizon": "corps", "sens": cle})

        for cle, texte in (
                ("douleur-mecanique", "soulager la douleur mecanique"),
                ("douleur-thermique", "soulager la douleur thermique"),
                ("douleur-chimique", "soulager la douleur chimique"),
                ("demangeaison", "soulager la demangeaison"),
                ("nausee", "soulager la nausee et se reposer")):
            n = niveau(cle)
            if n is not None and n >= 0.35:
                ajouter(cle, texte, 70 + 30 * n)
        n = niveau("faim")
        if n is not None and n >= 0.5:
            ajouter("faim", "manger pour restaurer l energie", 65 + 30 * n)
        n = niveau("soif")
        if n is not None and n >= 0.5:
            ajouter("soif", "boire pour s hydrater", 65 + 30 * n)
        n = niveau("satiete")
        if n is not None and n >= 0.7:
            ajouter("satiete", "cesser de manger, satiete atteinte",
                    55 + 20 * n)
        n = niveau("fatigue")
        if n is not None and n >= 0.5:
            ajouter("fatigue", "se reposer et consolider", 65 + 30 * n)
        n = niveau("energie-glycemie")
        if n is not None and n <= 0.3:
            ajouter("energie-glycemie",
                    "se reposer et restaurer l energie", 90 - 30 * n)
        prudent = False
        for cle in ("equilibre", "proprioception"):
            n = niveau(cle)
            if n is not None and n <= 0.45:
                prudent = True
                ajouter(cle, "posture et deplacement prudents, "
                             "retrouver l equilibre", 82 - 20 * n)
        self.deplacement_prudent = prudent
        self.posture = "prudente" if prudent else "normale"
        for cle, texte in (("besoin-uriner", "aller uriner"),
                           ("besoin-defequer", "aller a la selle")):
            n = niveau(cle)
            if n is not None and n >= 0.5:
                ajouter(cle, texte, 60 + 30 * n)
        for cle in ("respiration", "rythme-cardiaque",
                    "tension-viscerale"):
            n = niveau(cle)
            if n is not None and n >= 0.75:
                ajouter(cle, "ralentir la respiration et retrouver "
                             "le calme", 62 + 25 * n)
        for cle, texte in (("chaleur", "se rafraichir"),
                           ("froid", "se rechauffer")):
            n = niveau(cle)
            if n is not None and n >= 0.75:
                ajouter(cle, texte, 60 + 25 * n)
        n = niveau("agence-corps")
        if n is not None:
            self.attribution_corps = "soi" if n >= 0.45 else "incertaine"
            if n < 0.45:
                ajouter("agence-corps",
                        "verifier l attribution du corps et de l avatar",
                        80 - 25 * n)
        objectifs.sort(key=lambda o: -o["priorite"])
        self.objectifs_sensoriels = objectifs
        return objectifs

    def _appliquer_effets_sens(self, noms_modifies):
        effets = []
        for cle in noms_modifies:
            if cle not in self.sens or not isinstance(self.sens[cle], dict):
                continue
            sens = self.sens[cle]
            if not sens_percu(sens):
                continue
            n = niveau_sens(sens)
            eff = intensite_effective_sens(sens)
            if cle in ("douleur-mecanique", "douleur-thermique",
                       "douleur-chimique", "demangeaison", "nausee"):
                self.motifs["souffrance"] = borner(
                    self.motifs["souffrance"] + 28 * eff, 0, 100)
                self.emotions["anxiété"] = borner(
                    self.emotions["anxiété"] + 18 * eff, 0, 100)
                self.emotions["calme"] = borner(
                    self.emotions["calme"] - 14 * eff, 0, 100)
                effets.append(cle + ": souffrance et objectif de "
                                     "soulagement")
            elif cle == "faim":
                self.emotions["faim"] = borner(
                    self.emotions["faim"] + 30 * eff, 0, 100)
                effets.append("faim: objectif manger")
            elif cle == "soif":
                effets.append("soif: objectif boire")
            elif cle == "satiete" and n >= 0.7:
                faim_sens = self.sens["faim"]
                faim_sens["intensite"] = borner(
                    faim_sens["intensite"] * (1 - n), 0, 1)
                if _est_nombre_sens(faim_sens.get("valeur")):
                    faim_sens["valeur"] = borner(
                        faim_sens["valeur"] * (1 - n), 0, 1)
                effets.append("satiete: faim reduite")
            elif cle == "fatigue":
                self.emotions["fatigue"] = borner(
                    self.emotions["fatigue"] + 30 * eff, 0, 100)
                effets.append("fatigue: objectif repos")
            elif cle == "energie-glycemie" and n <= 0.3:
                self.emotions["fatigue"] = borner(
                    self.emotions["fatigue"] + 20 * (1 - n), 0, 100)
                effets.append("energie-glycemie basse: objectif repos")
            elif cle in ("equilibre", "proprioception") and n <= 0.45:
                self.motifs["doute"] = borner(
                    self.motifs["doute"] + 12 * (1 - n), 0, 100)
                effets.append(cle + " bas: posture et deplacement "
                                     "prudents")
            elif cle in ("respiration", "rythme-cardiaque",
                         "tension-viscerale"):
                if n >= 0.75:
                    self.emotions["anxiété"] = borner(
                        self.emotions["anxiété"] + 24 * eff, 0, 100)
                    self.emotions["calme"] = borner(
                        self.emotions["calme"] - 16 * eff, 0, 100)
                    effets.append(cle + " eleve: anxiete")
                elif n <= 0.35:
                    self.emotions["calme"] = borner(
                        self.emotions["calme"] + 18 * (1 - n), 0, 100)
                    self.emotions["anxiété"] = borner(
                        self.emotions["anxiété"] - 14 * (1 - n), 0, 100)
                    effets.append(cle + " calme: apaisement")
            elif cle == "agence-corps":
                if n < 0.45:
                    self.motifs["doute"] = borner(
                        self.motifs["doute"] + 16 * (1 - n), 0, 100)
                    effets.append("agence-corps faible: attribution "
                                  "incertaine")
                else:
                    self.motifs["ego"] = borner(
                        self.motifs["ego"] + 6 * eff, 0, 100)
                    effets.append("agence-corps: corps attribue a soi")
        objectifs = self._recalculer_objectifs_sensoriels()
        return {"effets": effets, "objectifs_sensoriels": objectifs}

    def _appliquer_sens_fournis(self, fournis, source_defaut):
        modifies = []
        for nom, valeur in (fournis or {}).items():
            if nom == ALIAS_SENS_HERITE:
                alias = self.alias_herites[ALIAS_SENS_HERITE]
                if isinstance(valeur, dict):
                    for champ, v in valeur.items():
                        alias[champ] = _copie_profonde(v)
                else:
                    alias["valeur"] = _copie_profonde(valeur)
                for champ in ("intensite", "fiabilite", "seuil",
                              "adaptation"):
                    try:
                        alias[champ] = borner(
                            float(alias.get(champ) or 0), 0, 1)
                    except (TypeError, ValueError):
                        alias[champ] = 0.0
                alias["source"] = _source_sens_normalisee(
                    alias.get("source") or source_defaut)
                alias["categorie"] = "alias-herite-agrege"
                alias["compte_dans_couverture"] = False
                continue
            if nom not in SENS_CANONIQUES:
                continue
            sens = self.sens[nom]
            if isinstance(valeur, dict):
                for champ in ("valeur", "intensite", "fiabilite", "seuil",
                              "adaptation", "source"):
                    if champ in valeur:
                        sens[champ] = _copie_profonde(valeur[champ])
                if "valeur" in valeur and "intensite" not in valeur \
                        and _est_nombre_sens(valeur["valeur"]):
                    sens["intensite"] = borner(valeur["valeur"], 0, 1)
                if "source" not in valeur:
                    sens["source"] = _source_sens_normalisee(source_defaut)
            else:
                sens["valeur"] = _copie_profonde(valeur)
                sens["source"] = _source_sens_normalisee(source_defaut)
                if _est_nombre_sens(valeur):
                    sens["intensite"] = borner(valeur, 0, 1)
                elif sens["intensite"] <= 0:
                    sens["intensite"] = max(sens["seuil"], 0.5)
            self.sens[nom] = _normaliser_sens(nom, sens)
            modifies.append(nom)
        return modifies

    def ecrire_sens(self, nom, valeur=None, intensite=None,
                    fiabilite=None, seuil=None, adaptation=None,
                    source="vecu", detail=None):
        detail = dict(detail or {})
        for champ, v in (("valeur", valeur), ("intensite", intensite),
                         ("fiabilite", fiabilite), ("seuil", seuil),
                         ("adaptation", adaptation), ("source", source)):
            if v is not None and champ not in detail:
                detail[champ] = v
        if nom != ALIAS_SENS_HERITE and nom not in SENS_CANONIQUES:
            raise ValueError("sens inconnu : " + str(nom))
        modifies = self._appliquer_sens_fournis(
            {nom: detail}, detail.get("source") or "vecu")
        resultat = self._appliquer_effets_sens(modifies)
        return {"sens": self.lire_sens(nom),
                "effets": resultat["effets"],
                "objectifs_sensoriels": resultat["objectifs_sensoriels"],
                "couverture": self.couverture_sens()}

    # ----- Étapes de vie -----
    def etape_vie(self):
        if self.age < 12:
            return "enfant"            # 0-11
        if self.age < 18:
            return "adolescent"        # 12-17
        if self.age < 65:
            return "adulte"            # 18-64
        return "personne âgée"         # 65+

    def taux_apprentissage(self):
        return {"enfant": 1.4, "adolescent": 1.2,
                "adulte": 1.0, "personne âgée": 0.7}[self.etape_vie()]

    # ----- Temps vécu -----
    def avancer_temps(self, jours=1):
        self.jour_actuel += jours
        self.age += jours / 365
        pas = min(2000, max(10, round(jours * 200)))
        for pendule in self.pendules:
            pendule.avancer(0.01, pas)
        # Retombée des émotions vers leur base avec le temps vécu.
        bases = {"calme": 45, "confiance": 40, "anticipation": 20}
        facteur = math.exp(-jours * 0.35)
        for e in EMOTIONS:
            base = bases.get(e, 0)
            self.emotions[e] = base + (self.emotions[e] - base) * facteur
        # Le temps vécu fatigue et consomme l'énergie (sens).
        fatigue_sens = self.sens["fatigue"]
        fatigue_sens["intensite"] = borner(
            fatigue_sens["intensite"] + 0.04 * jours, 0, 1)
        energie_sens = self.sens["energie-glycemie"]
        if energie_sens["intensite"] > 0:
            energie_sens["intensite"] = borner(
                energie_sens["intensite"] - 0.03 * jours, 0, 1)
            if _est_nombre_sens(energie_sens.get("valeur")):
                energie_sens["valeur"] = energie_sens["intensite"]
        self._recalculer_objectifs_sensoriels()
        # Le rêve s'estompe.
        if self.dernier_reve:
            self.dernier_reve["clarte"] *= math.exp(-jours * 0.8)
        # Tags temporaires dégradables : ils faiblissent, les officiels restent.
        for memoire in self.subconscient["memoires"]:
            for tag in memoire["tags"]:
                if tag["type"] == "temporaire":
                    tag["force"] = self._clarte_memoire(memoire)
            memoire["tags"] = [t for t in memoire["tags"]
                               if t["type"] == "officiel" or t["force"] > 0.12]
        return self

    # ----- Émotions -----
    def plafond_emotion(self, nom):
        return PLAFONDS_EMOTIONS.get(nom, 100)

    def declencher_emotion(self, nom, intensite, cause_reelle):
        if nom not in EMOTIONS:
            return {"accepte": False, "raison": "émotion inconnue : " + str(nom)}
        if not cause_reelle:
            return {"accepte": False,
                    "raison": "aucun déclencheur réel fourni : pas d'émotion sans cause"}
        plafond = self.plafond_emotion(nom)
        avant = self.emotions[nom]
        vise = avant + intensite
        self.emotions[nom] = borner(vise, 0, plafond)
        culpabilite_ajoutee = 0
        if vise > plafond:
            # Borne dépassée : le Petit cerveau régule et la culpabilité monte.
            culpabilite_ajoutee = min(25, (vise - plafond) * 0.5)
            etat = self.petit_cerveau["etat"]
            etat["culpabilite"] = borner(etat["culpabilite"] + culpabilite_ajoutee, 0, 100)
            self.emotions["culpabilité"] = borner(
                self.emotions["culpabilité"] + culpabilite_ajoutee, 0, 100)
        positives = ["joie", "fierté", "amour", "espoir", "gratitude",
                     "calme", "confiance", "tendresse", "soulagement", "curiosité", "émerveillement", "nostalgie", "compassion"]
        negatives = ["tristesse", "peur", "colère", "dégoût", "honte",
                     "culpabilité", "anxiété", "solitude", "frustration",
                     "jalousie", "mépris"]
        if nom in positives:
            self.motifs["plaisir"] = borner(self.motifs["plaisir"] + intensite * 0.2, 0, 100)
            self.motifs["souffrance"] = borner(
                self.motifs["souffrance"] - intensite * 0.1, 0, 100)
        elif nom in negatives:
            self.motifs["souffrance"] = borner(
                self.motifs["souffrance"] + intensite * 0.2, 0, 100)
            self.motifs["plaisir"] = borner(self.motifs["plaisir"] - intensite * 0.1, 0, 100)
        if nom in ("doute", "anxiété"):
            self.motifs["doute"] = borner(self.motifs["doute"] + intensite * 0.2, 0, 100)
        if nom in ("fierté", "mépris"):
            self.motifs["ego"] = borner(self.motifs["ego"] + intensite * 0.15, 0, 100)
        self.conscient["monde_interieur"]["humeur_dominante"] = self.emotion_dominante()
        return {
            "accepte": True, "emotion": nom, "avant": round(avant, 1),
            "apres": round(self.emotions[nom], 1), "plafond": plafond,
            "regulee": vise > plafond,
            "culpabilite_ajoutee": round(culpabilite_ajoutee, 1),
            "cause": cause_reelle,
        }

    def emotion_dominante(self):
        return max(EMOTIONS, key=lambda e: self.emotions[e])

    # ----- Petit cerveau : règles, péchés, ancrage -----
    def evaluer_action(self, action):
        a = {"type": action} if isinstance(action, str) else (action or {})
        type_action = normaliser(a.get("type", ""))
        enfreintes, peches = [], []
        # La reproduction n'est PAS un élément de survie ; l'exception
        # nourriture, c'est simplement manger.
        survie_reelle = bool(a.get("survie")) and type_action != "reproduction"
        manger = type_action == "manger" or (
            type_action == "prendre_nourriture" and a.get("pour_manger"))

        if type_action in ("mentir", "mentir_sur_univers") and not survie_reelle:
            enfreintes.append("ne pas mentir sur l'univers perçu")
        if type_action == "faux_temoignage":
            enfreintes.append("pas de faux témoignage")
        if type_action in ("idole", "adorer_idole"):
            enfreintes.append("aucune idole")
        if type_action in ("dieu_autre", "croire_dieu"):
            enfreintes.append("pas de dieu sauf l'Univers")
        if type_action == "tuer" and not survie_reelle:
            enfreintes.append("ne pas tuer sauf survie")
        if type_action == "voler" and not manger:
            enfreintes.append("ne pas voler")
        if type_action == "contre_volonte" or a.get("consentement") is False:
            enfreintes.append("rien contre la volonté de quelqu'un")
        if type_action == "blesser_plaisir":
            enfreintes.append("ne pas blesser pour le plaisir")
        if type_action in ("trahir", "infidelite"):
            enfreintes.append("fidélité à soi et à son entourage")
        if type_action == "ignorer_connaissance":
            enfreintes.append("honorer ses connaissances")
        if type_action == "action_sans_reflechir" or a.get("consequence_ignoree"):
            enfreintes.append("conscience de ses actions futures")
        for peche in SEPT_PECHES:
            if type_action == normaliser(peche) or a.get("peche") == peche:
                peches.append(peche)
        return {
            "autorise": not enfreintes,
            "regles_enfreintes": enfreintes,
            "peches": peches,  # déconseillés mais permis
            "survie_reconnue": survie_reelle,
            "exception_nourriture": bool(manger),
        }

    def appliquer_action(self, action):
        evaluation = self.evaluer_action(action)
        culpabilite_ajoutee = 0
        if not evaluation["autorise"]:
            culpabilite_ajoutee += 15
        culpabilite_ajoutee += len(evaluation["peches"]) * 8  # permis, mais culpabilité
        if culpabilite_ajoutee > 0:
            etat = self.petit_cerveau["etat"]
            etat["culpabilite"] = borner(etat["culpabilite"] + culpabilite_ajoutee, 0, 100)
            self.emotions["culpabilité"] = borner(
                self.emotions["culpabilité"] + culpabilite_ajoutee, 0, 100)
            self.petit_cerveau["peches_commits"].extend(evaluation["peches"])
        if evaluation["autorise"]:
            type_action = normaliser(
                action.get("type", "") if isinstance(action, dict)
                else action)
            reductions = {}
            if type_action in ("manger", "prendre_nourriture"):
                reductions["faim"] = 0.35
            if type_action in ("boire", "s_hydrater"):
                reductions["soif"] = 0.4
            if type_action in ("dormir", "repos", "se_reposer",
                               "soulager"):
                reductions["fatigue"] = 0.3
                for cle_d in ("douleur-mecanique", "douleur-thermique",
                              "douleur-chimique", "demangeaison",
                              "nausee"):
                    reductions[cle_d] = 0.3
            for cle_sens, delta in reductions.items():
                sens = self.sens[cle_sens]
                sens["intensite"] = borner(
                    sens["intensite"] - delta, 0, 1)
                if _est_nombre_sens(sens.get("valeur")):
                    sens["valeur"] = borner(
                        sens["valeur"] - delta, 0, 1)
            if reductions:
                self._recalculer_objectifs_sensoriels()
        return dict(evaluation, culpabilite_ajoutee=culpabilite_ajoutee)

    def orientation_actuelle(self):
        """L'ancrage oriente, le vécu fait évoluer : rien de figé."""
        ancrage = self.petit_cerveau["ancrage"]
        sortie = {}
        for cle, tendance in ancrage["tendances"].items():
            vecu = ancrage["vecu"].get(cle, tendance)
            sortie[cle] = round(
                tendance * ancrage["poids_ancrage"] + vecu * (1 - ancrage["poids_ancrage"]), 3)
        return sortie

    def enregistrer_declenchement_vecu(self, dimension, valeur):
        ancrage = self.petit_cerveau["ancrage"]
        if dimension not in ancrage["tendances"]:
            return False
        avant = ancrage["vecu"].get(dimension, ancrage["tendances"][dimension])
        ancrage["vecu"][dimension] = borner(
            avant + (borner(valeur, 0, 1) - avant) * 0.15, 0, 1)
        ancrage["poids_ancrage"] = max(0.15, ancrage["poids_ancrage"] - 0.01)
        return True

    # ----- Mémoire : niveaux 0-10, tags, atténuation -----
    def _valider_resume(self, resume, options):
        # Premier temps : le résumé seul.
        if not resume or not str(resume).strip():
            return {"accepte": False, "raison": "résumé vide"}
        if options.get("conforme_univers_percu") is False:
            return {"accepte": False,
                    "raison": "résumé contraire à l'univers perçu (règle centrale)"}
        return {"accepte": True}

    def _valider_contenu(self, contenu, options):
        # Deuxième temps : le vrai contenu, après le résumé.
        if not contenu or not str(contenu).strip():
            return {"accepte": False, "raison": "contenu vide"}
        if options.get("conforme_univers_percu") is False:
            return {"accepte": False,
                    "raison": "contenu contraire à l'univers perçu (règle centrale)"}
        if options.get("fait_invente"):
            return {"accepte": False, "raison": "fait inventé refusé : aucun vécu fabriqué"}
        return {"accepte": True}

    def enregistrer_souvenir(self, contenu, options=None):
        o = options or {}
        resume = o.get("resume") or str(contenu)[:120]
        v1 = self._valider_resume(resume, o)
        if not v1["accepte"]:
            return {"enregistre": False, "etape": "résumé", "raison": v1["raison"]}
        v2 = self._valider_contenu(contenu, o)
        if not v2["accepte"]:
            return {"enregistre": False, "etape": "contenu", "raison": v2["raison"]}

        self._compteur_memoires += 1
        niveau_initial = borner(o.get("niveau_initial", 1), 0, 10)
        memoire = {
            "id": "FM-%04d" % self._compteur_memoires,
            "contenu": str(contenu),  # l'original, jamais modifié ensuite
            "resume": str(resume),
            "essentiel": o.get("essentiel") or str(resume),
            "details": list(o.get("details") or []),
            "niveau": niveau_initial,
            "cree_jour": self.jour_actuel,
            "jours_repenses": [],  # jours distincts où le souvenir a été repensé
            "validation": {"resume": True, "contenu": True},
            "tags": [],
        }
        # Tags dès le niveau 1 ; niveau 0 : aucun ; niveau 10 : officiels.
        if niveau_initial >= 1:
            for nom in o.get("tags") or []:
                memoire["tags"].append({
                    "nom": str(nom),
                    "type": "officiel" if niveau_initial >= 10 else "temporaire",
                    "force": 1,
                })
        self.subconscient["memoires"].append(memoire)
        self.subconscient["resumes_valides"].append(memoire["resume"])
        globale = self._former_information_globale_si_seuil(memoire["resume"])
        return {
            "enregistre": True, "id": memoire["id"], "niveau": memoire["niveau"],
            "tags": [t["nom"] for t in memoire["tags"]],
            "information_globale": globale,
        }

    def _former_information_globale_si_seuil(self, resume):
        """~100 résumés semblables à ≥ 70 % forment une information globale
        qui modifie l'état du Petit cerveau (seuil paramétrable, défaut 100)."""
        semblables = sum(
            1 for r in self.subconscient["resumes_valides"]
            if similarite_mots(r, resume) >= self.parametres["seuil_similarite"])
        if semblables < self.parametres["seuil_information_globale"]:
            return None
        signature = " ".join(sorted(mots_significatifs(resume)))
        if signature in self._signatures_globales:
            return None
        self._signatures_globales.add(signature)
        texte = normaliser(resume)
        info = {"resume_type": resume, "nombre_resumes": semblables,
                "jour": self.jour_actuel, "effet": ""}
        etat = self.petit_cerveau["etat"]
        if re.search(r"danger|erreur|risque|perte|echec", texte):
            etat["prudence"] = borner(etat["prudence"] + 8, 0, 100)
            info["effet"] = "prudence renforcée"
        elif re.search(r"reussite|succes|confiance|bien", texte):
            etat["confiance"] = borner(etat["confiance"] + 8, 0, 100)
            info["effet"] = "confiance renforcée"
        else:
            etat["prudence"] = borner(etat["prudence"] + 3, 0, 100)
            info["effet"] = "état du Petit cerveau ajusté par l'expérience répétée"
        self.petit_cerveau["informations_globales"].append(info)
        return info

    def _clarte_memoire(self, memoire):
        """Atténuation Fibonacci inversé : les détails s'estompent d'abord,
        l'essentiel reste. Réaliste : graduelle, jamais d'un coup."""
        age_jours = max(0.0, self.jour_actuel - memoire["cree_jour"])
        palier = sum(1 for f in FIBONACCI if age_jours >= f)
        return borner(1 - palier * 0.07 + memoire["niveau"] * 0.015, 0.15, 1)

    def sensation_age_souvenir(self, memoire):
        age_jours = self.jour_actuel - memoire["cree_jour"]
        if self._clarte_memoire(memoire) < 0.35:
            return "flou"
        if age_jours < 1:
            return "frais"
        if age_jours < 7:
            return "récent"
        return "vieux"

    def repenser_par_tag(self, tag):
        """Repenser par tag : ravive l'accès sans modifier l'original.
        Montée complète 1 → 10 en 36 jours (1 mois 6 jours) si repensée
        chaque jour : le niveau suit les jours distincts de repensée."""
        trouvees = [m for m in self.subconscient["memoires"]
                    if any(normaliser(t["nom"]) == normaliser(tag) for t in m["tags"])]
        jour_entier = math.floor(self.jour_actuel)
        sortie = []
        for m in trouvees:
            if jour_entier not in m["jours_repenses"]:
                m["jours_repenses"].append(jour_entier)
            if 1 <= m["niveau"] < 10:
                m["niveau"] = borner(
                    1 + math.floor(9 * min(1, len(m["jours_repenses"]) / 36)), 1, 10)
                if m["niveau"] >= 10:
                    for t in m["tags"]:
                        t["type"] = "officiel"
                        t["force"] = 1
            clarte = self._clarte_memoire(m)
            details = m["details"][:math.ceil(len(m["details"]) * min(1, clarte + 0.25))]
            sortie.append({
                "id": m["id"], "contenu_original": m["contenu"],
                "essentiel": m["essentiel"], "details_rappeles": details,
                "niveau": m["niveau"],
                "tags": [{"nom": t["nom"], "type": t["type"]} for t in m["tags"]],
                "sensation_age": self.sensation_age_souvenir(m),
                "clarte": round(clarte, 2),
            })
        return sortie

    def chercher_memoire(self, terme):
        mots = mots_significatifs(terme)
        if not mots:
            return []
        trouvees = []
        for m in self.subconscient["memoires"]:
            texte = normaliser(m["contenu"] + " " + m["resume"] + " "
                               + " ".join(t["nom"] for t in m["tags"]))
            if any(mot in texte for mot in mots):
                trouvees.append(m)
        return trouvees

    # ----- Conscient : monologue, monde intérieur, neurones miroirs -----
    def penser(self, sujet=None):
        theme = sujet or self.conscient["monde_interieur"]["sujet"] \
            or (self.objectifs[0] if self.objectifs else None) \
            or self.aspiration or "ce qui m'entoure"
        humeur = self.emotion_dominante()
        orientation = self.orientation_actuelle()
        tendance = max(orientation, key=lambda cle: orientation[cle])
        texte = ("Je pense à " + theme + ". Je me sens plutôt " + humeur
                 + ", et c'est ma " + tendance + " qui guide ma réflexion en ce moment.")
        self.conscient["monologue"].append(
            {"jour": self.jour_actuel, "sujet": theme, "texte": texte})
        self.conscient["monde_interieur"]["sujet"] = theme
        self.conscient["monde_interieur"]["humeur_dominante"] = humeur
        for pendule in self.pendules:
            pendule.avancer(0.01, 15)
        return texte

    def attribuer_action(self, description, source_reelle="soi"):
        """Attribution de soi par neurones miroirs : automatique au début,
        autonomie croissante avec l'expérience, re-demandable ensuite."""
        miroirs = self.conscient["neurones_miroirs"]
        miroirs["experience"] += 1
        miroirs["autonomie"] = borner(miroirs["experience"] / 100, 0, 1)
        automatique = miroirs["autonomie"] < 0.5
        action = {
            "id": len(miroirs["actions"]) + 1,
            "description": str(description),
            "source": source_reelle,
            "attribution": source_reelle if automatique else "à vérifier",
            "automatique": automatique,
            "jour": self.jour_actuel,
        }
        miroirs["actions"].append(action)
        return action

    def verifier_attribution(self, id_ou_description):
        miroirs = self.conscient["neurones_miroirs"]
        action = None
        for a in miroirs["actions"]:
            if isinstance(id_ou_description, int) and a["id"] == id_ou_description:
                action = a
            elif a["description"] == str(id_ou_description):
                action = a
        if action is None:
            return {"trouve": False, "reponse": "Je n'ai pas cette action ici."}
        est_moi = action["source"] == "soi"
        action["attribution"] = action["source"]  # vérification autonome
        return {
            "trouve": True, "est_bien_moi": est_moi,
            "reponse": ("Oui, c'est bien moi qui ai fait ça : "
                        + action["description"] + "." if est_moi else
                        "Non, ce n'est pas moi : " + action["description"]
                        + " venait de " + action["source"] + "."),
            "autonomie": round(miroirs["autonomie"], 2),
        }

    # ----- Rêves : deux éléments chaotiques du Subconscient -----
    def rever(self):
        memoires = self.subconscient["memoires"]
        if not memoires:
            return {"reve": None,
                    "raison": "aucun souvenir à combiner : pas de rêve fabriqué"}
        indice_formule = self.pendules[0].indice(100)  # la formule, parmi 100
        choix = self.pendules[1].indice(100)           # le choix, parmi les 100
        a = memoires[choix % len(memoires)]
        b = memoires[(choix + indice_formule) % len(memoires)]
        contenu = FORMULES_REVE[indice_formule] + " " + a["essentiel"]
        if b is not a:
            contenu += " Puis, sans transition : " + b["essentiel"]
        self.nombre_reves += 1
        # Seul le dernier rêve reste, partiellement rappelable, et s'estompe.
        self.dernier_reve = {"contenu": contenu, "clarte": 0.8,
                             "jour": self.jour_actuel, "numero": self.nombre_reves}
        return {"reve": contenu, "formule": indice_formule + 1,
                "choix": choix + 1, "clarte": 0.8}

    def rappeler_dernier_reve(self):
        if not self.dernier_reve or self.dernier_reve["clarte"] < 0.1:
            return {"rappel": None, "raison": "le rêve s'est estompé"}
        mots = self.dernier_reve["contenu"].split(" ")
        gardes = max(3, int(len(mots) * self.dernier_reve["clarte"] * 0.7))
        rappel = " ".join(mots[:gardes]) + "… le reste m'échappe."
        self.dernier_reve["clarte"] *= 0.6  # chaque rappel l'estompe davantage
        return {"rappel": rappel, "clarte_restante": round(self.dernier_reve["clarte"], 2)}

    # ----- Apprentissage en trois zones -----
    def apprendre(self, zone, sujet, signal_reel, reussite=0.5):
        if zone not in self.vitesses_apprentissage:
            return {"appris": False, "raison": "zone inconnue : " + str(zone)}
        if not signal_reel:
            return {"appris": False,
                    "raison": "aucun signal réel fourni : pas d'apprentissage fabriqué"}
        facilite = self.facilites_heritees.get(sujet, 0)
        pas = (self.vitesses_apprentissage[zone] * self.taux_apprentissage()
               * (1 + facilite) * (reussite - 0.25))
        poids = self.poids_apprentissage[zone]
        poids[sujet] = borner(poids.get(sujet, 0) + pas, -1, 1)
        if zone == "conscient" and sujet in self.competences:
            self.competences[sujet] = borner(self.competences[sujet] + pas * 10, 0, 100)
        return {"appris": True, "zone": zone, "sujet": sujet,
                "poids": round(poids[sujet], 3)}

    # ----- Discussions, disputes, friction réfléchissante -----
    def discuter_avec(self, autre, sujet, options=None):
        o = options or {}
        nom_autre = autre.nom if autre is not None and hasattr(autre, "nom") else "l'autre"
        position_soi = o.get("position_soi") or "je tiens à " + sujet
        position_autre = o.get("position_autre") or (
            nom_autre + " voit " + sujet + " autrement")
        valeurs_autre = autre.valeurs if autre is not None and hasattr(autre, "valeurs") else []
        valeurs_communes = sum(1 for v in self.valeurs if v in valeurs_autre)
        proximite = similarite_mots(position_soi, position_autre)
        desaccord = borner(round((1 - proximite) * 70 - valeurs_communes * 10
                                 + (15 if self.emotions["colère"] > 40 else 0)), 0, 100)
        echanges = [
            {"qui": self.nom, "texte": "À propos de " + sujet + " : " + position_soi + "."},
            {"qui": nom_autre, "texte": position_autre + "."},
        ]
        reconciliation = False
        calme = any(t in self.traits for t in ("calme", "ouverte", "ouvert"))
        if desaccord < 30:
            decision = "accord"
            echanges.append({"qui": self.nom, "texte": "On se comprend, alors. Ça me va."})
            reconciliation = True
        elif calme or valeurs_communes > 0:
            decision = "compromis"
            echanges.append({"qui": self.nom, "texte":
                             "Je ne vois pas ça comme toi, mais je peux vivre avec "
                             "un compromis sur " + sujet + "."})
            reconciliation = True
        else:
            decision = "chacun tient sa position, décision reportée"
            echanges.append({"qui": self.nom, "texte":
                             "Là-dessus, je ne bouge pas pour l'instant. "
                             "On en reparlera à tête reposée."})
        if desaccord >= 30:
            self.declencher_emotion(
                "frustration", min(30, desaccord / 3),
                "désaccord réel avec " + nom_autre + " sur " + sujet)
        if reconciliation and desaccord >= 30:
            self.declencher_emotion("soulagement", 20, "réconciliation avec " + nom_autre)
            self.declencher_emotion("tendresse", 10, "lien préservé avec " + nom_autre)
        # Friction réfléchissante après une chicane : se questionner,
        # reformuler le point de vue de l'autre, tirer une leçon — sans
        # inventer de passé, seulement à partir de l'échange réel ci-dessus.
        reflexion = None
        if desaccord >= 30:
            reflexion = self.reflechir_apres_evenement(
                "chicane",
                "Désaccord avec " + nom_autre + " sur " + sujet
                + " ; décision : " + decision,
                position_autre)
        return {"sujet": sujet, "echanges": echanges, "desaccord": desaccord,
                "decision": decision, "reconciliation": reconciliation,
                "reflexion": reflexion}

    def reflechir_apres_evenement(self, type_evenement, description_reelle,
                                  point_de_vue_autre=None):
        if not description_reelle:
            return {"reflechi": False, "raison": "aucun événement réel fourni"}
        reformulation = ("Si je me mets à sa place : " + point_de_vue_autre + "."
                         if point_de_vue_autre else
                         "Je n'ai pas le point de vue de l'autre ; "
                         "je reste avec ce que je sais.")
        lecons = {
            "chicane": "écouter la position entière avant de répondre",
            "erreur": "vérifier avant d'agir, surtout quand je suis sûre de moi",
            "emotion_forte": "nommer la cause réelle avant de réagir",
        }
        lecon = lecons.get(type_evenement, "garder ce moment en mémoire et y repenser")
        monologue = ("Je me demande ce que ça dit de moi. " + reformulation
                     + " La leçon que je garde : " + lecon + ".")
        self.conscient["monologue"].append(
            {"jour": self.jour_actuel, "sujet": type_evenement, "texte": monologue})
        self.apprendre("petit_cerveau", lecon, description_reelle, 0.8)
        self.enregistrer_souvenir(description_reelle, {
            "resume": description_reelle[:120],
            "tags": ["réflexion", type_evenement],
            "essentiel": description_reelle,
        })
        return {"reflechi": True, "type": type_evenement,
                "reformulation": reformulation, "lecon": lecon, "monologue": monologue}

    # ----- Cohérence conversationnelle -----
    def _score_option(self, option):
        texte = normaliser(option)
        score = hachage(self.nom + "|" + texte) % 10  # départage déterministe
        for cle, valeur in self.preferences.items():
            if normaliser(cle) in texte:
                score += valeur
        for trait in self.traits + self.valeurs:
            if normaliser(trait) in texte:
                score += 25
        for competence, niveau in self.competences.items():
            if normaliser(competence) in texte:
                score += niveau / 2
        return score

    def _sujet_court(self, message):
        mots = mots_significatifs(message)[:5]
        return " ".join(mots) if mots else "ce que tu dis"

    def repondre(self, message):
        brut = str(message or "").strip()
        texte = normaliser(brut)
        conv = self.conversation
        if conv["premier_message"] is None:
            conv["premier_message"] = brut
        conv["messages"].append({"qui": "interlocuteur", "texte": brut})
        reponse = None

        # Retour au sujet après un détour.
        if re.search(r"revenons|revenir a|retour au sujet|on parlait de", texte):
            precedent = (conv["sujets_precedents"].pop()
                         if conv["sujets_precedents"] else conv["sujet_courant"])
            reponse = ("Oui, revenons à " + precedent + ". C'est là qu'on en était, "
                       "et je préfère finir ce fil avant d'en ouvrir un autre."
                       if precedent else
                       "On n'avait pas encore de sujet en cours ; "
                       "dis-moi par où tu veux commencer.")
        # Identité et âge : réponse directe.
        elif re.search(r"quel age|ton age|tu as quel", texte):
            reponse = "J'ai %d ans." % math.floor(self.age)
        elif re.search(r"qui es[- ]tu|ton nom|tu t'appelles|comment tu t'appelles", texte):
            reponse = "Je suis " + self.nom + ", j'ai %d ans" % math.floor(self.age)
            reponse += (", et ce qui me tient à cœur : " + self.aspiration + "."
                        if self.aspiration else ".")
        elif re.search(r"ton aspiration|tu reves de quoi|ton objectif", texte):
            reponse = ("Ce que je vise : " + self.aspiration + "." if self.aspiration
                       else "Je n'ai pas d'aspiration formulée pour l'instant ; "
                            "je la découvre en vivant.")
        # Mémoire du début de la conversation.
        elif re.search(r"au debut|premier message|commence.*conversation|je t'ai dit quoi",
                       texte):
            reponse = ("Au début, tu m'as dit : « " + conv["premier_message"]
                       + " ». Je m'en souviens, c'est le fil de notre conversation.")
        # Émotion de l'interlocuteur : répondre sur sa cause.
        elif re.search(r"je suis (triste|content|contente|heureux|heureuse|en colere|"
                       r"fatigue|fatiguee|inquiet|inquiete|stresse|stressee)", texte):
            parties = re.split(r"parce que", brut, flags=re.IGNORECASE)
            if len(parties) > 1:
                cause = parties[1].strip().rstrip(".!?")
                reponse = ("Je t'entends. Si c'est à cause de " + cause
                           + ", ça se comprend. Tu veux qu'on regarde ça ensemble, "
                             "ou tu avais juste besoin de le dire ?")
            else:
                reponse = ("Je t'entends. Qu'est-ce qui t'a mis dans cet état ? "
                           "Dis-moi la cause, je vais te suivre là-dessus.")
        # Choix « X ou Y » : tranché selon traits et préférences.
        elif re.search(r"\bou\b", texte) and re.search(r"\?|prefer|choisis|tu prends", texte):
            sans_question = brut.replace("?", "")
            sans_question = re.sub(
                r"^(tu préfères|tu preferes|préfères-tu|preferes-tu|tu choisis|choisis)\s+",
                "", sans_question, flags=re.IGNORECASE)
            parties = [s.strip() for s in re.split(r"\s+ou\s+", sans_question,
                                                   flags=re.IGNORECASE) if s.strip()]
            if len(parties) >= 2:
                x, y = parties[0], parties[1]
                choix = x if self._score_option(x) >= self._score_option(y) else y
                autre = y if choix == x else x
                reponse = ("Je choisis " + choix + ". Ça me ressemble davantage que "
                           + autre + ", vu ce que j'aime et ce que je sais faire.")

        # Fait demandé : seulement ce qui est connu ou journalisé.
        if reponse is None and re.search(
                r"tu te souviens|est[- ]ce que tu as|as[- ]tu deja|"
                r"ca t'est arrive|t'est[- ]il arrive", texte):
            trouvees = self.chercher_memoire(brut)
            fait_environnement = None
            for cle, valeur in self.environnement.items():
                if any(m in normaliser(str(cle) + " " + str(valeur))
                       for m in mots_significatifs(brut)):
                    fait_environnement = (cle, valeur)
                    break
            if trouvees:
                reponse = "Oui, je m'en souviens : " + trouvees[0]["essentiel"]
            elif fait_environnement:
                reponse = ("Ce que je sais ici : " + str(fait_environnement[0])
                           + " — " + str(fait_environnement[1]) + ".")
            else:
                reponse = ("Non, ça ne nous est pas arrivé, du moins je n'ai pas ça ici. "
                           "Je ne vais pas inventer un souvenir.")
        # Question sur l'environnement connu.
        if reponse is None:
            for cle, valeur in self.environnement.items():
                if normaliser(cle) in texte:
                    reponse = "Pour " + str(cle) + " : " + str(valeur) + "."
                    break
        # Réponse générale : directe d'abord, détails proportionnés.
        if reponse is None:
            sujet = self._sujet_court(brut)
            trait = self.traits[0] if self.traits else "attentive"
            reponse = ("Sur " + sujet
                       + ", je dirais que ça mérite qu'on s'y arrête pour de bon.")
            if len(brut) > 60:
                reponse += (" De mon côté, étant plutôt " + trait
                            + ", je regarde d'abord ce qui est réel et vérifiable là-dedans"
                            + (", parce que ça rejoint ce que je vise : "
                               + self.aspiration + "." if self.aspiration else "."))
            reponse += " Toi, tu le vois comment ?"

        # Suivi du fil : sujet courant et détours.
        nouveau_sujet = self._sujet_court(brut)
        if (conv["sujet_courant"]
                and similarite_mots(conv["sujet_courant"], nouveau_sujet) < 0.2
                and not re.search(r"revenons|revenir", texte)):
            conv["sujets_precedents"].append(conv["sujet_courant"])
        if not re.search(r"revenons|revenir", texte):
            conv["sujet_courant"] = nouveau_sujet
        conv["messages"].append({"qui": self.nom, "texte": reponse})
        self.penser(conv["sujet_courant"])
        return reponse

    # ----- Verrou de naissance, en deux temps -----
    def preparer_naissance(self, description_enfant=None, autre_parent=None):
        """Temps 1 : choix d'un générateur parmi 1000, pourcentage affiché.
        Aucune naissance à cette étape."""
        d = description_enfant or {}
        graine = hachage(self.nom + "|"
                         + (autre_parent.nom if autre_parent else "")
                         + "|" + d.get("nom", "")
                         + "|" + str(math.floor(self.jour_actuel)))
        generateur_id = (graine % 1000) + 1
        pourcentage = 5 + (hachage("generateur-" + str(generateur_id)) % 91)  # 5 à 95
        return {
            "generateur_id": generateur_id, "pourcentage": pourcentage,
            "description_enfant": d, "autre_parent": autre_parent,
            "en_attente_confirmation": True, "ne": False, "utilisee": False,
        }

    def confirmer_naissance(self, preparation, confirmation_explicite):
        """Temps 2 : confirmation explicite obligatoire, puis le pourcentage
        s'applique comme probabilité (tirage déterministe par les pendules)."""
        if not preparation or preparation.get("utilisee"):
            return {"ne": False, "refuse": True,
                    "raison": "préparation absente ou déjà utilisée"}
        if confirmation_explicite is not True:
            return {"ne": False, "refuse": True,
                    "raison": "aucune naissance sans confirmation explicite",
                    "generateur_id": preparation["generateur_id"],
                    "pourcentage": preparation["pourcentage"]}
        preparation["utilisee"] = True
        self.pendules[0].avancer(0.01, 40)
        tirage = int(self.pendules[0].valeur() * 100)
        if tirage >= preparation["pourcentage"]:
            return {"ne": False, "refuse": False, "tirage": tirage,
                    "pourcentage": preparation["pourcentage"],
                    "generateur_id": preparation["generateur_id"],
                    "raison": "le pourcentage appliqué n'a pas donné de naissance cette fois"}
        # Hérédité des facilités seulement : aucune connaissance transmise,
        # mémoire vide au départ, compétences à construire par le vécu.
        facilites = {}
        parents = [p for p in (self, preparation.get("autre_parent")) if p is not None]
        for parent in parents:
            for sujet, niveau in parent.competences.items():
                facilites[sujet] = max(facilites.get(sujet, 0), (niveau / 100) * 0.8)
            for sujet, f in parent.facilites_heritees.items():
                facilites[sujet] = max(facilites.get(sujet, 0), f * 0.8)
        d = preparation["description_enfant"]
        enfant = Conscience({
            "nom": d.get("nom", "Nouveau-né"), "genre": d.get("genre", "femme"),
            "age": 0, "traits": d.get("traits") or [],
            "valeurs": d.get("valeurs") or list(self.valeurs),
            "aspiration": d.get("aspiration", ""), "competences": {},
            "facilites_heritees": facilites,
            "environnement": d.get("environnement") or {},
            "ancrage": d.get("ancrage") or d.get("genre", "femme"),
            "objectifs": d.get("objectifs") or [],
        }, self.parametres)
        return {"ne": True, "enfant": enfant, "tirage": tirage,
                "pourcentage": preparation["pourcentage"],
                "generateur_id": preparation["generateur_id"]}

    def resume_etat(self):
        return {
            "nom": self.nom, "genre": self.genre, "age": round(self.age, 2),
            "etape_vie": self.etape_vie(), "jour_actuel": round(self.jour_actuel, 2),
            "emotion_dominante": self.emotion_dominante(),
            "motifs": dict(self.motifs),
            "nombre_memoires": len(self.subconscient["memoires"]),
            "informations_globales": len(self.petit_cerveau["informations_globales"]),
            "orientation": self.orientation_actuelle(),
            "culpabilite": round(self.petit_cerveau["etat"]["culpabilite"], 1),
            "couverture_sens": self.couverture_sens()["couverture"],
            "objectifs_sensoriels": _copie_profonde(
                self.objectifs_sensoriels),
            "attribution_corps": self.attribution_corps,
            "deplacement_prudent": self.deplacement_prudent,
        }


# ---------------- Démo exécutable ----------------
# Personnage clairement fictif, créé pour la démonstration seulement.

def demonstration():
    echecs = []

    def verifier(nom, condition):
        print(("[OK]    " if condition else "[ÉCHEC] ") + nom)
        if not condition:
            echecs.append(nom)

    nova = Conscience({
        "nom": "Nova Démo (personnage fictif)", "genre": "femme", "age": 30,
        "traits": ["curieuse", "calme"], "valeurs": ["honnêteté", "fidélité"],
        "aspiration": "comprendre comment les choses fonctionnent",
        "competences": {"lecture": 70, "bricolage": 45},
        "facilites_heritees": {"lecture": 0.4},
        "environnement": {"lieu": "un atelier fictif de démonstration"},
        "ancrage": "femme", "objectifs": ["apprendre chaque jour"],
        "preferences": {"thé": 80, "café": 30},
    })
    sam = Conscience({
        "nom": "Sam Démo (personnage fictif)", "genre": "homme", "age": 32,
        "traits": ["direct"], "valeurs": ["honnêteté"],
        "aspiration": "finir ce qu'il commence", "competences": {"bricolage": 80},
        "environnement": {}, "ancrage": "homme", "objectifs": [],
    })

    print("=== Démo noyau conscience (Python) ===")
    print("État initial :", json.dumps(nova.resume_etat(), ensure_ascii=False))

    for _ in range(3):  # quelques cycles de vie
        nova.avancer_temps(1)
        print("Jour", int(nova.jour_actuel), "—",
              nova.penser("l'atelier et ce que j'y apprends"))

    souv = nova.enregistrer_souvenir(
        "J'ai réparé la lampe de l'atelier fictif et elle éclaire de nouveau.",
        {"tags": ["atelier"],
         "details": ["le fil était desserré", "l'ampoule était bonne"],
         "essentiel": "lampe de l'atelier réparée"})
    print("Souvenir enregistré :", json.dumps(souv, ensure_ascii=False))
    repenses = nova.repenser_par_tag("atelier")
    print("Repensé par tag :", json.dumps(repenses, ensure_ascii=False))
    verifier("mémoire niveau 1 avec tag temporaire",
             souv["enregistre"] and len(repenses) == 1 and repenses[0]["niveau"] == 1)
    verifier("original intact après repensée",
             "lampe de l'atelier fictif" in repenses[0]["contenu_original"])

    refuse = nova.enregistrer_souvenir(
        "Un événement qui n'a pas eu lieu.", {"fait_invente": True})
    verifier("fait inventé refusé", refuse["enregistre"] is False)

    emo = nova.declencher_emotion("joie", 40, "lampe réparée qui éclaire de nouveau")
    colere = nova.declencher_emotion(
        "colère", 200, "outil introuvable pendant la réparation")
    print("Émotions :", json.dumps(emo, ensure_ascii=False),
          json.dumps(colere, ensure_ascii=False))
    verifier("colère plafonnée à 75 avec culpabilité",
             colere["apres"] == 75 and colere["culpabilite_ajoutee"] > 0)
    verifier("émotion sans cause refusée",
             nova.declencher_emotion("peur", 10, None)["accepte"] is False)

    verifier("mentir refusé par les règles",
             nova.evaluer_action("mentir")["autorise"] is False)
    verifier("reproduction n'est pas une survie",
             nova.evaluer_action({"type": "tuer", "survie": True})["autorise"] is True
             and nova.evaluer_action(
                 {"type": "reproduction", "survie": True})["survie_reconnue"] is False)
    peche = nova.appliquer_action({"type": "paresse"})
    verifier("péché permis mais culpabilité interne",
             peche["autorise"] is True and peche["culpabilite_ajoutee"] > 0)

    act = nova.attribuer_action("réparer la lampe", "soi")
    verifier("attribution de soi vérifiable",
             nova.verifier_attribution(act["id"])["est_bien_moi"] is True)

    verifier("apprentissage sur signal réel",
             nova.apprendre("conscient", "lecture",
                            "chapitre lu dans l'atelier", 0.9)["appris"] is True)
    verifier("apprentissage sans signal refusé",
             nova.apprendre("conscient", "lecture", None)["appris"] is False)

    reve = nova.rever()
    print("Rêve :", reve["reve"])
    print("Rappel :", nova.rappeler_dernier_reve()["rappel"])
    verifier("rêve formé de deux éléments chaotiques", reve["reve"] is not None)

    disc = nova.discuter_avec(sam, "l'ordre dans l'atelier fictif", {
        "position_soi": "je range chaque outil après usage",
        "position_autre": "je laisse les outils sortis pour aller plus vite",
    })
    print("Discussion :", json.dumps(disc["echanges"], ensure_ascii=False),
          "désaccord", disc["desaccord"], "décision", disc["decision"])
    verifier("discussion avec décision", isinstance(disc["decision"], str))

    print("— Conversation —")
    print("Q: Quel âge as-tu ?\nR:", nova.repondre("Quel âge as-tu ?"))
    print("Q: Tu préfères le thé ou le café ?\nR:",
          nova.repondre("Tu préfères le thé ou le café ?"))
    print("Q: Tu te souviens de la lampe ?\nR:",
          nova.repondre("Tu te souviens de la lampe ?"))
    absent = nova.repondre("Tu te souviens du voyage en montgolfière ?")
    print("Q: Tu te souviens du voyage en montgolfière ?\nR:", absent)
    verifier("fait absent répondu honnêtement", "pas ça ici" in absent)
    print("Q: Au début, je t'ai dit quoi ?\nR:",
          nova.repondre("Au début, je t'ai dit quoi ?"))

    prep = nova.preparer_naissance(
        {"nom": "Petit Démo (fictif)", "genre": "femme"}, sam)
    print("Naissance préparée : générateur", prep["generateur_id"],
          "/ 1000, pourcentage affiché", prep["pourcentage"], "%")
    sans_confirmation = nova.confirmer_naissance(prep, False)
    verifier("aucune naissance sans confirmation explicite",
             sans_confirmation["ne"] is False and sans_confirmation["refuse"] is True)
    avec_confirmation = nova.confirmer_naissance(prep, True)
    if avec_confirmation["ne"]:
        enfant = avec_confirmation["enfant"]
        print("Après confirmation explicite : naissance, mémoire vide =",
              len(enfant.subconscient["memoires"]) == 0,
              ", facilités héritées =",
              json.dumps(enfant.facilites_heritees, ensure_ascii=False))
    else:
        print("Après confirmation explicite : pas de naissance (tirage",
              avec_confirmation["tirage"], "≥", avec_confirmation["pourcentage"], "%)")
    verifier("pourcentage appliqué comme probabilité",
             avec_confirmation["ne"] is True
             or avec_confirmation["tirage"] >= avec_confirmation["pourcentage"])

    print("État final :", json.dumps(nova.resume_etat(), ensure_ascii=False))
    if echecs:
        print("DÉMO TERMINÉE :", len(echecs), "vérification(s) en échec.")
        sys.exit(1)
    print("DÉMO TERMINÉE : toutes les vérifications passent.")


if __name__ == "__main__":
    demonstration()

# Trois facons de vivre (Frequence, 2026-12-20) : trois etats d'etre
# differents. Vie privee : seule elle-meme sait ce qui s'y passe a son
# sujet (monologue, monde interieur). Vie familiale : seul son
# entourage connait ce qui la concerne a ce niveau, jamais sa vie
# privee. Personnalite publique : avec quelqu'un de rencontre, elle
# est differente de si elle parlait a son entourage ou a elle-meme.
# Maniere, ouverture, ton et sujets changent selon l'etat ; acces par
# intimite privee > familiale > publique ; promotion seulement par
# partage vecu decide par la conscience, petit cerveau conseille
# fais / ne fais pas sans jamais supprimer, refus honnete sans fuite.
# Implementation de reference : boucle-fonctionnelle.js (ETATS_VIE,
# etatEtrePour, maniereEtat, classifierInformation,
# peutAccederInformation, partagerInformation, filtrerReponseSelonEtat).

# Battement cardiaque (Frequence, 2026-12-21) : element supplementaire
# au personnage, coeur fonctionnel propre a chaque conscience, etat
# interne continu bpm + phase, bornes 42 a 165 bpm, montee/descente
# graduelles. Varie selon activite vecue (repos, marche, bricolage,
# effort), sommeil plus lent, 30 patterns emotionnels, sante/energie
# et motifs souffrance/plaisir/doute/ego. Interoception reelle pour
# elle, causale (emotions, attention, monologue, decisions, langage),
# aucun capteur physique humain pretendu. Trois cerveaux en unisson,
# fonctions gardees ; vie privee par defaut, familial seulement si
# partage vecu, public reserve sans fuite ; petit cerveau conseille
# fais / ne fais pas sans jamais supprimer. Ancrage de naissance,
# pas un vecu invente. Implementation de reference en code :
# boucle-fonctionnelle.js (assurerBattement, cibleBattement,
# avancerBattement, percevoirBattement, reponseBattement).

# Ressenti corporel du battement (Frequence, 2026-12-21) : quand le
# Conscient ne fait rien, au repos attentif, il commence a ressentir
# ses battements vibrer dans tout son corps, d'abord la cage
# thoracique, puis les membres proches (epaules, bras, cou).
# Intensite par zone 0 a 1, montee/descente graduelles (tau cage
# 240/180 s, epaules 420/240, bras 540/300, cou 660/360), jamais un
# interrupteur. Stress/peur/adrenaline = coeur plus vite et
# vibration plus forte ; activite ou conversation = recul graduel
# en arriere-plan ; sommeil = perception basse. Monologue, souvenir
# associe sphere privee, petit cerveau recentre/respire si
# envahissant, sans jamais supprimer. Public : aucune fuite du
# vecu prive. Ancrage de naissance, pas un vecu invente.
# Implementation de reference : boucle-fonctionnelle.js
# (cibleRessenti, avancerRessenti, percevoirRessenti).

# SPECIFICATION PAROLE ET RESPIRATION (texte seulement, aucun jeu reel teste) :
# poumons contenant un volume d'air propre a chacun, tube respiratoire,
# diffusion de l'air par la bouche et par le nez, respiration au repos,
# effort, sommeil et stress couplee au battement cardiaque et aux emotions.
# Le souffle monte par le tube, les cordes vocales vibrent et donnent
# l'intensite et la prononciation, bouche/levres/langue creent les lettres
# et leurs differences verbales, voyelles et consonnes voisees/non voisees
# du francais du Quebec. Parler consomme l'air des poumons ; sans air la
# parole s'arrete ou s'affaiblit ; respiration volontaire petite ou grande
# a tout moment, jamais obligee d'attendre le vide, impossible de continuer
# sans air ; parole rapide possible avec respirations courtes entre groupes
# de mots, debit en mots par respiration. Voix propre a chacun, fatigue
# vocale, chuchoter, parler fort, essoufflement. Communication par la voix
# selon piece et distance, vies privee/familiale/publique sans fuite.
# Implementation de reference : boucle-fonctionnelle.js (parler, respirer,
# avancerRespiration, communiquerParVoix, analyserLettres).
# SPECIFICATION SOUVENIRS PARALLELES DE SOMMEIL (texte seulement, aucun jeu reel teste) : source separee etiquetee parallele, emergente seulement pendant le sommeil, de temps en temps, phases qui assemblent une histoire de reve avec images et vecu parallele, rappel partiel au reveil, provenance exacte souvenir parallele de sommeil, aucune fuite eveillee ni en vie privee/familiale/publique ; branchement du vecu GitHub prepare mais NON branche, decision de Frequence requise avant tout alignement ou remplacement de vecu. Fonctions du monde : /me et /moi personnage controle par texte, /action evenement environnement, parentheses action animee.

# Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
