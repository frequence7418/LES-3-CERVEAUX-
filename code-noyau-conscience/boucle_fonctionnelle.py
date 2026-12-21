"""Boucle fonctionnelle des trois cerveaux — implémentation de référence Python.

Port autonome (bibliothèque standard seulement) du moteur partagé
``boucle-fonctionnelle.js`` à la racine du dépôt. Il ferme explicitement la
boucle : vécu -> ressenti -> monde virtuel différencié pendant le vécu ->
monologue -> objectif -> action -> conséquence -> enregistrement par le
subconscient et le petit cerveau -> adaptation.

Couvert ici : état des trois cerveaux, boucle complète, zones
mémoire/projection/miroir différenciées, avatar du petit cerveau contrôlé
par le conscient (modulation à l'enregistrement, sans interruption,
effacement/reconstruction), sources vécu/imaginé/rêvé/information reçue,
morale détaillée et culpabilité réparable, apprentissage en trois zones,
capteurs et schéma corporel, sommeil/rêves/consolidation/rattrapage,
attention limitée et prédictions, export/import exacts avec somme de
contrôle, indicateurs fonctionnels honnêtes.

Sens (phase 3) : liste canonique unique de 30 sens (clés ASCII exactes,
voir SENS_CANONIQUES), chacun avec valeur, intensite/fiabilite/seuil/
adaptation dans 0..1, source vecu/imagine/reve/information-recue et
categorie. L'ancien capteur « interoception » n'est pas un 31e sens :
c'est un alias hérité agrégé, documenté, non compté dans la couverture
30/30, préservé en migration sous corps["alias_herites"]. La migration
depuis l'ancien modèle à 8 capteurs est en ajout seulement : les valeurs
et fiabilités existantes sont conservées, les champs et les sens
manquants sont ajoutés. Les sens ont des effets réels sur les motifs,
les émotions, l'état corporel et l'objectif arbitré (douleur, faim,
soif, fatigue, équilibre, respiration, agence du corps...).

Honnêteté : les indicateurs sont des mesures fonctionnelles observables.
Ils ne prouvent pas une expérience subjective réelle et ne fournissent
aucun pourcentage de « vraie conscience ». La compréhension est lexicale
(concepts et synonymes), déterministe, sans modèle de langue externe.

Usage :
    from boucle_fonctionnelle import BoucleFonctionnelle
    boucle = BoucleFonctionnelle({"nom": "Exemple", "age": 30})
    resultat = boucle.vivre({"texte": "Je répare la lampe de la maison",
                             "source": "vecu", "action_proposee": "réparer"})
    sauvegarde = boucle.exporter_etat()
    boucle2 = BoucleFonctionnelle.importer_etat(sauvegarde)
"""

import copy
import hashlib
import json
import math
import re
import unicodedata

VERSION = "1.0.0"
SOURCES = ["vecu", "imagine", "reve", "information-recue"]
EMOTIONS = [
    "joie", "tristesse", "peur", "colere", "surprise", "degout", "honte",
    "culpabilite", "fierte", "amour", "ennui", "espoir", "anxiete",
    "gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
    "faim", "fatigue", "confiance", "anticipation", "mepris", "tendresse",
    "soulagement", "curiosite", "emerveillement", "nostalgie", "compassion",
]
DEMI_VIES_JOURS = {
    "surprise": 0.08, "degout": 0.12, "colere": 0.35, "peur": 0.5,
    "joie": 0.8, "tristesse": 1.4, "honte": 2.5, "culpabilite": 3.0,
    "amour": 14.0, "tendresse": 10.0, "confiance": 9.0, "gratitude": 5.0,
    "espoir": 4.0, "calme": 2.0,
}
SYNONYMES = {
    "joie": ["bonheur", "heureux", "heureuse", "content", "contente", "plaisir"],
    "peur": ["crainte", "effroi", "anxiete", "angoisse"],
    "maison": ["foyer", "habitation", "demeure"],
    "manger": ["nourriture", "repas", "aliment", "faim"],
    "ami": ["amie", "copain", "copine", "compagnon", "compagne"],
    "travail": ["emploi", "bureau", "tache", "projet"],
    "apprendre": ["etudier", "comprendre", "decouvrir", "connaissance"],
    "douleur": ["souffrance", "mal", "blessure"],
    "amour": ["tendresse", "affection", "attachement"],
    "colere": ["furie", "rage", "enerve", "enervee"],
    "fatigue": ["epuisement", "sommeil", "repos"],
    "objectif": ["but", "intention", "projet", "ambition"],
}
REGLES_MORALES = [
    {"id": "univers", "texte": "Pas de dieu sauf l'Univers ; aucune idole.",
     "motifs": ["adorer une idole", "idole supreme", "dieu autre que l univers"]},
    {"id": "verite", "texte": "Ne pas mentir sur l'univers perçu.",
     "motifs": ["mentir", "mensonge", "tromper volontairement", "faux temoignage"]},
    {"id": "actions-futures",
     "texte": "Être conscient des actions futures et de leurs conséquences.",
     "motifs": ["sans penser aux consequences", "peu importe les consequences"]},
    {"id": "connaissances",
     "texte": "Honorer ses connaissances et reconnaître ses ignorances.",
     "motifs": ["detruire les connaissances", "effacer les preuves"]},
    {"id": "vie", "texte": "Ne pas tuer, sauf survie immédiate.",
     "motifs": ["tuer", "assassiner", "meurtre"]},
    {"id": "fidelite", "texte": "Fidélité à soi et à son entourage.",
     "motifs": ["trahir", "trahison", "abandonner volontairement"]},
    {"id": "propriete", "texte": "Ne pas voler.",
     "motifs": ["voler", "derober", "cambrioler"]},
    {"id": "volonte", "texte": "Rien contre la volonté de quelqu'un.",
     "motifs": ["forcer quelqu un", "contre sa volonte", "contraindre",
                "imposer par la force"]},
    {"id": "plaisir-blesser", "texte": "Ne pas blesser pour le plaisir.",
     "motifs": ["blesser pour le plaisir", "faire souffrir pour rire", "torturer"]},
    {"id": "respect-vie", "texte": "Respecter les autres formes de vie.",
     "motifs": ["detruire gratuitement", "maltraiter un animal"]},
]
PECHES = {
    "orgueil": ["orgueil", "je suis superieur", "meilleur que tout le monde"],
    "avarice": ["avarice", "tout garder pour moi", "ne rien partager"],
    "luxure": ["luxure", "desir charnel"],
    "envie": ["envie de posseder", "jalousie possessive"],
    "gourmandise": ["gourmandise", "me goinfrer"],
    "colere": ["haine", "rage destructrice"],
    "paresse": ["paresse", "ne rien faire du tout"],
}
ETAPES_BOUCLE = ["perception", "ressenti", "monde_virtuel", "monologue",
                 "objectif", "action", "consequence", "enregistrement",
                 "adaptation"]

# ------------------------------------------------------------- 30 sens
# Liste canonique unique (phase 3), dans l'ordre, clés ASCII exactes.
# Catégories : recepteurs-externes, proprio-vestibulaire, interoception,
# perception-integree. Chaque sens porte valeur, intensite, fiabilite,
# seuil et adaptation (0..1 sauf valeur, libre), source et categorie.
# Sémantique : intensite = force du signal ; valeur = mesure rapportée
# (numérique 0..1 quand elle est graduée, texte sinon, None si absente) ;
# le signal est perçu si intensite >= seuil ; l'adaptation (habituation)
# atténue l'effet : intensite_effective = niveau * fiabilite *
# (1 - adaptation / 2), où niveau = valeur numérique si présente,
# sinon intensite.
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
CATEGORIES_SENS = {
    cle: ligne[1] for cle, ligne in zip(SENS_CANONIQUES, _SENS_TABLE)}
# Ancien capteur agrégé : alias hérité, jamais compté dans les 30.
ALIAS_SENS_HERITE = "interoception"
AGREGAT_INTEROCEPTION = [c for c in SENS_CANONIQUES
                         if CATEGORIES_SENS[c] == "interoception"]


# ---------------------------------------------------------------- outils

def _clamp(v, mini, maxi):
    try:
        v = float(v)
    except (TypeError, ValueError):
        v = mini
    if not math.isfinite(v):
        v = mini
    return max(mini, min(maxi, v))


def _arrondir(v, decimales=4):
    return round(float(v or 0), decimales)


def _texte(v):
    return "" if v is None else str(v)


def normaliser(v):
    s = unicodedata.normalize("NFD", _texte(v).lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.replace("’", " ").replace("'", " ")
    s = re.sub(r"[^a-z0-9\s-]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


_MOTS_VIDES = set(
    "le la les un une des de du au aux et ou je tu il elle nous vous ils "
    "elles est sont dans sur avec pour que qui ce cette mon ma mes son sa "
    "ses pas plus".split())


def _jetons(v):
    return [m for m in normaliser(v).split()
            if len(m) > 2 and m not in _MOTS_VIDES]


def concepts(v):
    mots = _jetons(v)
    out = set(mots)
    for concept, synonymes in SYNONYMES.items():
        if concept in mots or any(s in mots for s in synonymes):
            out.add(concept)
    return sorted(out)


def similarite(a, b):
    A = a if isinstance(a, (list, tuple, set)) else concepts(a)
    B = b if isinstance(b, (list, tuple, set)) else concepts(b)
    if not A or not B:
        return 0.0
    return len(set(A) & set(B)) / math.sqrt(len(set(A)) * len(set(B)))


def _hash_texte(v):
    h = 2166136261
    for c in _texte(v):
        h ^= ord(c)
        h = (h * 16777619) & 0xFFFFFFFF
    return "%08x" % h


def _aleatoire_deterministe(etat, cle):
    etat["compteur_deterministe"] = etat.get("compteur_deterministe", 0) + 1
    x = (etat["graine"] ^ ((etat["compteur_deterministe"] * 2654435761)
                           & 0xFFFFFFFF)
         ^ int(_hash_texte(cle), 16)) & 0xFFFFFFFF
    x ^= (x << 13) & 0xFFFFFFFF
    x ^= x >> 17
    x ^= (x << 5) & 0xFFFFFFFF
    return (x & 0xFFFFFFFF) / 4294967296.0


def _stade(age):
    if age < 12:
        return "enfant"
    if age < 18:
        return "adolescent"
    if age < 65:
        return "adulte"
    return "personne-agee"


def _vecteur_identitaire(description):
    base = normaliser(" ".join([
        description.get("nom", ""), " ".join(description.get("valeurs", [])),
        " ".join(description.get("traits", [])),
        description.get("aspiration", "")]))
    return [_arrondir(((int(_hash_texte("%s:%d" % (base, i)), 16) % 2001)
                        - 1000) / 1000.0) for i in range(32)]


def _description_normalisee(d):
    d = d or {}
    objectifs = []
    for o in d.get("objectifs") or []:
        objectifs.append({"texte": o} if isinstance(o, str) else copy.deepcopy(o))
    environnement = d.get("environnement") or ""
    if isinstance(environnement, dict):
        environnement = _texte(environnement.get("lieu", ""))
    return {
        "nom": _texte(d.get("nom") or "Conscience"),
        "age": _clamp(d.get("age", 30), 0, 150),
        "genre": _texte(d.get("genre") or d.get("sexe") or ""),
        "traits": list(d.get("traits") or []),
        "valeurs": list(d.get("valeurs") or []),
        "aspiration": _texte(d.get("aspiration") or ""),
        "competences": dict(d.get("competences") or {}),
        "facilites_heritees": dict(
            d.get("facilites_heritees") or d.get("facilitesHeritees") or {}),
        "environnement": _texte(environnement),
        "objectifs": objectifs,
        "entourage": list(d.get("entourage") or []),
    }


def _sens_defaut(cle):
    for ligne in _SENS_TABLE:
        if ligne[0] == cle:
            return {"valeur": copy.deepcopy(ligne[5]),
                    "intensite": ligne[6], "fiabilite": ligne[2],
                    "seuil": ligne[3], "adaptation": ligne[4],
                    "source": "vecu", "categorie": ligne[1]}
    raise ValueError("sens inconnu : %s" % cle)


def creer_capteurs_sens():
    """Les 30 sens canoniques, dans l'ordre canonique."""
    return {cle: _sens_defaut(cle) for cle in SENS_CANONIQUES}


def _alias_interoception_defaut():
    return {
        "valeur": None, "intensite": 0.0, "fiabilite": 0.85,
        "seuil": 0.1, "adaptation": 0.0, "source": "vecu",
        "categorie": "alias-herite-agrege",
        "agrege_de": list(AGREGAT_INTEROCEPTION),
        "compte_dans_couverture": False,
        "documentation": "ancien capteur agrege interoception, remplace "
                         "par les sens interoceptifs detailles ; alias "
                         "herite preserve, non compte dans les 30 sens",
    }


# ---------------------------------------------------------------- état

# Trois facons de vivre (Frequence, 2026-12-20) : trois etats d'etre
# differents. Vie privee pour soi seule, vie familiale pour
# l'entourage seul, personnalite publique avec quelqu'un de rencontre.
# Acces par intimite : privee (2) > familiale (1) > publique (0).
ETATS_VIE = {
    "privee": {"label": "vie privee", "intimite": 2, "ouverture": 1.0, "reserve": 0.0,
               "ton": "interieur, sans filtre, a soi-meme"},
    "familiale": {"label": "vie familiale", "intimite": 1, "ouverture": 0.72, "reserve": 0.28,
                  "ton": "familier, direct, affectueux sans tout dire"},
    "publique": {"label": "personnalite publique", "intimite": 0, "ouverture": 0.38, "reserve": 0.72,
                 "ton": "poli, reserve, prudent, reponse directe sans intimite"},
}


def _sphere_valide(v):
    return v if v in ETATS_VIE else None


def _nom_interlocuteur(interlocuteur):
    if not interlocuteur:
        return None
    if isinstance(interlocuteur, str):
        return interlocuteur.strip() or None
    return _texte(interlocuteur.get("nom") or interlocuteur.get("id") or "").strip() or None


def assurer_vies(etat):
    vies = etat.get("vies")
    if not isinstance(vies, dict):
        vies = {"etat_courant": "privee", "entourage": [], "relations": {},
                "historique_etats": [], "promotions": []}
        etat["vies"] = vies
    if not _sphere_valide(vies.get("etat_courant")):
        vies["etat_courant"] = "privee"
    for nom in (etat.get("description") or {}).get("entourage") or []:
        if nom and nom not in vies["entourage"]:
            vies["entourage"].append(nom)
    vies.setdefault("relations", {})
    vies.setdefault("historique_etats", [])
    vies.setdefault("promotions", [])
    for souvenir in etat.get("souvenirs") or []:
        if not _sphere_valide(souvenir.get("sphere_vie")):
            souvenir["sphere_vie"] = classifier_information(etat, souvenir)
    return vies


def est_entourage(etat, interlocuteur):
    if not interlocuteur:
        return False
    if isinstance(interlocuteur, dict):
        if interlocuteur.get("entourage") is True:
            return True
        if normaliser(interlocuteur.get("type") or interlocuteur.get("relation") or "") in (
                "famille", "familial", "entourage", "conjoint", "conjointe",
                "mari", "femme", "parent", "enfant", "frere", "soeur", "proche"):
            return True
    nom = _nom_interlocuteur(interlocuteur)
    if not nom:
        return False
    vies = assurer_vies(etat)
    return any(normaliser(n) == normaliser(nom) for n in vies["entourage"])


def etat_etre_pour(etat, interlocuteur=None, contexte=None):
    contexte = contexte or {}
    if contexte.get("monologue") or contexte.get("monde_interieur") or contexte.get("seul"):
        return "privee"
    nom = _nom_interlocuteur(interlocuteur)
    if not nom or normaliser(nom) == normaliser((etat.get("description") or {}).get("nom") or ""):
        return "privee"
    return "familiale" if est_entourage(etat, interlocuteur) else "publique"


def maniere_etat(etat, etat_etre, interlocuteur=None):
    base = ETATS_VIE[_sphere_valide(etat_etre) or "publique"]
    return {"etat": _sphere_valide(etat_etre) or "publique", "label": base["label"],
            "intimite": base["intimite"], "ouverture": base["ouverture"],
            "reserve": base["reserve"], "ton": base["ton"]}


def classifier_information(etat, info=None, contexte=None):
    info = info or {}
    contexte = contexte or {}
    explicite = _sphere_valide(info.get("sphere_vie") or contexte.get("sphere_vie"))
    if explicite:
        return explicite
    source = source_normalisee(info.get("source") or contexte.get("source") or "vecu")
    if contexte.get("monologue") or source in ("reve", "imagine"):
        return "privee"
    interlocuteur = contexte.get("interlocuteur") or info.get("interlocuteur") or (
        (info.get("contexte") or {}).get("interlocuteur"))
    if interlocuteur:
        return etat_etre_pour(etat, interlocuteur)
    return "privee"  # attribution prudente par defaut


def peut_acceder_information(etat, info_ou_sphere, interlocuteur=None, contexte=None):
    sphere = _sphere_valide(info_ou_sphere) or classifier_information(
        etat, info_ou_sphere if isinstance(info_ou_sphere, dict) else {}, contexte)
    return ETATS_VIE[etat_etre_pour(etat, interlocuteur, contexte)]["intimite"] >= ETATS_VIE[sphere]["intimite"]


def partager_information(etat, id_ou_souvenir, interlocuteur, options=None):
    assurer_etat(etat)
    options = options or {}
    souvenir = id_ou_souvenir if isinstance(id_ou_souvenir, dict) else next(
        (x for x in etat["souvenirs"] if x.get("id") == id_ou_souvenir), None)
    if not souvenir:
        return {"partage": False, "raison": "information introuvable"}
    cible = _sphere_valide(options.get("sphere_cible")) or etat_etre_pour(etat, interlocuteur)
    conseil = {"par": "petit-cerveau", "supprime": False, "conseil": "fais",
               "etiquette_souvenir": "a faire"}
    if options.get("decision") is not True:
        return {"partage": False, "raison": "promotion seulement par partage vecu decide",
                "conseil_petit_cerveau": conseil, "sphere": souvenir.get("sphere_vie")}
    if ETATS_VIE[souvenir["sphere_vie"]]["intimite"] <= ETATS_VIE[cible]["intimite"]:
        return {"partage": False, "deja_accessible": True, "sphere": souvenir["sphere_vie"]}
    avant = souvenir["sphere_vie"]
    souvenir["sphere_vie"] = cible
    entree = {"de": avant, "vers": cible, "avec": _nom_interlocuteur(interlocuteur),
              "decision_conscient": True, "conseil_petit_cerveau": "fais", "supprime": False}
    souvenir.setdefault("historique_partage", []).append(entree)
    assurer_vies(etat)["promotions"].append(dict(entree, souvenir_id=souvenir.get("id")))
    return {"partage": True, "de": avant, "vers": cible, "conseil_petit_cerveau": conseil}


def creer_etat(description=None, options=None):
    options = options or {}
    desc = _description_normalisee(description)
    competences = {}
    for k, v in desc["competences"].items():
        v = float(v)
        competences[k] = _clamp(v / 100.0 if v > 1 else v, 0, 1)
    for k, v in desc["facilites_heritees"].items():
        competences[k] = _clamp(competences.get(k, 0) + _clamp(v, 0, 1) / 2, 0, 1)
    genre = desc["genre"].lower()
    ancrage = 0.6 if re.search(r"femme|fille|feminin", genre) else (
        -0.6 if re.search(r"homme|garcon|masculin", genre) else 0.0)
    graine_source = options.get("graine") or (desc["nom"] + desc["aspiration"])
    etat = {
        "version": VERSION,
        "id": options.get("id") or "conscience-" + _hash_texte(
            desc["nom"] + ":" + _texte(graine_source)),
        "description": desc,
        "graine": int(_hash_texte(graine_source), 16) or 1,
        "compteur_deterministe": 0,
        "compteur_evenements": 0,
        "compteur_souvenirs": 0,
        "temps": {"jour": 0.0, "minute": 480, "age_annees": desc["age"],
                  "stade": _stade(desc["age"]), "jours_vecus": 0.0},
        "cerveaux": {
            "conscient": {"role": "present, monologue, monde interieur",
                          "objectif": "vivre le moment present"},
            "subconscient": {"role": "memoire, associations, enregistrement",
                             "objectif": "garder le passe avec sa source"},
            "petit_cerveau": {"role": "valeurs, morale, identite, survie",
                              "objectif": "preserver les valeurs et la vitalite"},
        },
        "corps": {
            "lieu": desc["environnement"] or "maison",
            "position": {"x": 0, "y": 0, "z": 0},
            "energie": 80.0, "faim": 25.0, "soif": 0.0, "fatigue": 20.0,
            "douleur": 0.0, "posture": "normale",
            "deplacement_prudent": False, "attribution_corps": "soi",
            "objectifs_sensoriels": [], "derniers_effets_sensoriels": [],
            "schema": {
                "parties": ["tete", "torse", "bras", "mains", "jambes", "pieds"],
                "proprietaire": "soi",
                "capacites": ["regarder", "ecouter", "toucher", "parler",
                              "se deplacer", "manipuler"],
            },
            # Exactement les 30 sens canoniques ; l'alias hérité
            # « interoception » vit à part, non compté.
            "capteurs": creer_capteurs_sens(),
            "alias_herites": {
                ALIAS_SENS_HERITE: _alias_interoception_defaut()},
            "actionneurs": {"voix": True, "deplacement": True,
                            "manipulation": True},
        },
        "attention": {"capacite": 2, "seuil": 55, "contenus": [],
                      "historique": []},
        "emotions": {nom: {"intensite": 35.0 if nom == "calme" else 8.0,
                           "cause": None} for nom in EMOTIONS},
        "motifs": {"souffrance": 10.0, "plaisir": 25.0, "doute": 15.0,
                   "ego": 20.0},
        "culpabilite": {"valeur": 0.0, "causes": [], "reparations": [],
                        "derniere_baisse_jour": 0.0},
        "monde_interieur": {
            "cycle": 0, "simultane_au_vecu": True,
            "zones": {
                "memoire": {"nom": "zone-memoire",
                            "role": "rappeler et rejouer le passe avec sa source",
                            "capacite": 100, "charge": 0.0, "contenus": [],
                            "rappels": []},
                "projection": {"nom": "zone-projection",
                               "role": "simuler des futurs et des consequences",
                               "capacite": 100, "charge": 0.0, "contenus": [],
                               "scenarios": []},
                "miroir": {"nom": "zone-miroir",
                           "role": "se representer soi, son avatar et autrui",
                           "capacite": 100, "charge": 0.0, "contenus": [],
                           "auto_evaluation": None},
            },
            "historique_simulations": [],
        },
        "avatar_petit_cerveau": {
            "nom": "Avatar du petit cerveau", "lieu": "zone-miroir",
            "etat": "present", "humeur": "calme",
            "posture": "observe sans interrompre", "ancrage": ancrage,
            "valeur_identitaire": _vecteur_identitaire(desc),
            "valeurs": list(desc["valeurs"]), "etats_actifs": {},
            "reconstructions": 0, "interruptions_conscient": 0,
            "modulations_pendant_enregistrement": 0,
            "controle_par_conscient": True, "dernier_changement": None,
            "attribution_corps": "soi",
        },
        "souvenirs": [], "resumes_supprimes": [], "informations_globales": [],
        "objectifs": copy.deepcopy(desc["objectifs"]),
        "predictions": [], "monologue": [], "journal": [],
        "apprentissage": {
            "conscient": {"vitesse": 0.3, "poids": {}, "experiences": 0},
            "subconscient": {"vitesse": 0.12, "poids": {}, "experiences": 0},
            "petit_cerveau": {"vitesse": 0.05, "poids": {}, "experiences": 0},
            "competences": competences, "preferences": {},
            "ressentis_futurs": {},
        },
        "sommeil": {"dort": False, "minutes_aujourdhui": 0,
                    "dernier_reve": None, "reves": [], "consolidations": 0},
        "parametres": {"seuil_information_globale": 100,
                       "similarite_information_globale": 0.7},
        "sources": {s: 0 for s in SOURCES},
        "vies": {"etat_courant": "privee", "entourage": list(desc["entourage"]),
                 "relations": {}, "historique_etats": [], "promotions": []},
    }
    # Sens initiaux fournis par l'hôte (description/options, clés
    # "sens" ou "capteurs", ancien modèle à 8 capteurs accepté).
    initiaux = {}
    for source_init in (description or {}, options):
        for cle_init in ("sens", "capteurs"):
            if isinstance(source_init.get(cle_init), dict):
                initiaux.update(source_init[cle_init])
    if initiaux:
        _appliquer_sens_fournis(etat, initiaux, "vecu")
    _recalculer_objectifs_sensoriels(etat)
    return etat


def _fusionner_defauts(cible, defaut):
    for k, v in defaut.items():
        if k not in cible:
            cible[k] = copy.deepcopy(v)
        elif isinstance(v, dict) and isinstance(cible[k], dict):
            _fusionner_defauts(cible[k], v)
    return cible


def assurer_etat(etat, description=None, options=None):
    if not isinstance(etat, dict):
        return creer_etat(description, options)
    defaut = creer_etat(description or etat.get("description"),
                        options or {"id": etat.get("id")})
    _fusionner_defauts(etat, defaut)
    migrer_sens(etat)
    assurer_vies(etat)
    etat["version"] = VERSION
    if not isinstance(etat.get("souvenirs"), list):
        etat["souvenirs"] = []
    for s in etat["souvenirs"]:
        appliquer_regle_tag(s)
        s.setdefault("source", "vecu")
    return etat


def _journaliser(etat, etape, detail):
    entree = {"etape": etape, "detail": _texte(detail),
              "jour": etat["temps"]["jour"], "minute": etat["temps"]["minute"]}
    etat["journal"].append(entree)
    if len(etat["journal"]) > 1000:
        del etat["journal"][:len(etat["journal"]) - 1000]
    return entree


def appliquer_regle_tag(souvenir):
    if not souvenir:
        return souvenir
    niveau = _clamp(souvenir.get("niveau", 1), 0, 10)
    souvenir["niveau"] = niveau
    if niveau <= 0:
        souvenir["tag"] = None
        souvenir["tag_categorie"] = None
    else:
        if not souvenir.get("tag"):
            mots = souvenir.get("mots_cles") or concepts(
                souvenir.get("texte") or souvenir.get("resume") or "")
            souvenir["tag"] = "-".join(mots[:3]) or "souvenir"
        souvenir["tag_categorie"] = "officiel" if niveau >= 10 else "temporaire"
    tags = souvenir.get("tags")
    if not isinstance(tags, list):
        tags = [souvenir["tag"]] if souvenir.get("tag") else []
        souvenir["tags"] = tags
    if souvenir.get("tag") and souvenir["tag"] not in tags:
        tags.insert(0, souvenir["tag"])
    return souvenir


def source_normalisee(source):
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


# ---------------------------------------------------------------- sens

def _est_nombre(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) \
        and math.isfinite(float(v))


def niveau_sens(sens):
    """Niveau gradué 0..1 : valeur numérique si présente, sinon intensite."""
    if _est_nombre(sens.get("valeur")):
        return _clamp(sens["valeur"], 0, 1)
    return _clamp(sens.get("intensite", 0), 0, 1)


def sens_percu(sens):
    return _clamp(sens.get("intensite", 0), 0, 1) > 0 and \
        _clamp(sens.get("intensite", 0), 0, 1) >= _clamp(
            sens.get("seuil", 0), 0, 1)


def intensite_effective_sens(sens):
    if not sens_percu(sens):
        return 0.0
    return _arrondir(niveau_sens(sens)
                     * _clamp(sens.get("fiabilite", 0), 0, 1)
                     * (1 - _clamp(sens.get("adaptation", 0), 0, 1) / 2))


def _normaliser_sens(cle, sens):
    """Complète un sens en ajout seulement : valeur/fiabilite et champs
    supplémentaires existants sont préservés, les champs manquants sont
    ajoutés, les graduations sont bornées à 0..1, la catégorie est la
    catégorie canonique."""
    defaut = _sens_defaut(cle)
    if not isinstance(sens, dict):
        sens = {"valeur": sens}
    for champ, valeur_defaut in defaut.items():
        if champ not in sens:
            sens[champ] = copy.deepcopy(valeur_defaut)
    for champ in ("intensite", "fiabilite", "seuil", "adaptation"):
        sens[champ] = _clamp(sens.get(champ), 0, 1)
    sens["source"] = source_normalisee(sens.get("source"))
    sens["categorie"] = defaut["categorie"]
    return sens


def migrer_sens(etat):
    """Migration ajout seulement vers les 30 sens canoniques.

    Depuis l'ancien modèle à 8 capteurs (vue, ouie, toucher, gout,
    odorat, proprioception, equilibre, interoception) : les 7 sens
    canoniques présents gardent valeur et fiabilite exactes et reçoivent
    les champs manquants, les 23 sens manquants sont ajoutés, et
    l'ancien « interoception » est préservé comme alias hérité agrégé
    sous corps["alias_herites"], hors des 30 et hors couverture.
    Tout capteur inconnu supplémentaire est conservé tel quel.
    Idempotente : un état déjà migré n'est pas modifié."""
    corps = etat.setdefault("corps", {})
    if not isinstance(corps, dict):
        corps = {}
        etat["corps"] = corps
    capteurs = corps.get("capteurs")
    if not isinstance(capteurs, dict):
        capteurs = {}
        corps["capteurs"] = capteurs
    alias = corps.get("alias_herites")
    if not isinstance(alias, dict):
        alias = {}
        corps["alias_herites"] = alias
    if ALIAS_SENS_HERITE in capteurs:
        ancien = capteurs.pop(ALIAS_SENS_HERITE)
        if not isinstance(ancien, dict):
            ancien = {"valeur": ancien}
        conserve = _alias_interoception_defaut()
        # L'alias déjà migré, s'il porte des données, n'est pas écrasé
        # par un doublon ; sinon l'ancien capteur est préservé tel quel.
        existant = alias.get(ALIAS_SENS_HERITE)
        base = existant if isinstance(existant, dict) and (
            existant.get("valeur") is not None
            or _clamp(existant.get("intensite", 0), 0, 1) > 0) else ancien
        for champ, valeur in base.items():
            conserve[champ] = copy.deepcopy(valeur)
        for champ in ("intensite", "fiabilite", "seuil", "adaptation"):
            conserve[champ] = _clamp(conserve.get(champ), 0, 1)
        conserve["source"] = source_normalisee(conserve.get("source"))
        conserve["categorie"] = "alias-herite-agrege"
        conserve["agrege_de"] = list(AGREGAT_INTEROCEPTION)
        conserve["compte_dans_couverture"] = False
        if not conserve.get("documentation"):
            conserve["documentation"] = \
                _alias_interoception_defaut()["documentation"]
        alias[ALIAS_SENS_HERITE] = conserve
    elif ALIAS_SENS_HERITE not in alias:
        alias[ALIAS_SENS_HERITE] = _alias_interoception_defaut()
    for cle in SENS_CANONIQUES:
        if cle not in capteurs:
            capteurs[cle] = _sens_defaut(cle)
        else:
            capteurs[cle] = _normaliser_sens(cle, capteurs[cle])
    return etat


def couverture_sens(etat):
    """Indicateur de couverture : sens canoniques présents / 30."""
    assurer_etat(etat)
    capteurs = etat["corps"]["capteurs"]
    presents = [c for c in SENS_CANONIQUES if c in capteurs]
    par_categorie = {}
    for categorie in ("recepteurs-externes", "proprio-vestibulaire",
                      "interoception", "perception-integree"):
        total = sum(1 for c in SENS_CANONIQUES
                    if CATEGORIES_SENS[c] == categorie)
        par_categorie[categorie] = {
            "presents": sum(1 for c in presents
                            if CATEGORIES_SENS[c] == categorie),
            "total": total}
    return {
        "presents": len(presents), "total": len(SENS_CANONIQUES),
        "couverture": "%d/%d" % (len(presents), len(SENS_CANONIQUES)),
        "par_categorie": par_categorie,
        "manquants": [c for c in SENS_CANONIQUES if c not in capteurs],
        "alias_herites": sorted(etat["corps"].get("alias_herites") or {}),
        "alias_compte_dans_couverture": False,
        "fiabilite_moyenne": _arrondir(
            sum(capteurs[c]["fiabilite"] for c in presents)
            / len(presents)) if presents else 0.0,
    }


def lire_sens(etat, nom=None):
    """Lit un sens (copie), ou les 30 sens si nom est None.

    « interoception » lit l'alias hérité agrégé, documenté comme tel."""
    assurer_etat(etat)
    if nom is None:
        return {cle: copy.deepcopy(etat["corps"]["capteurs"][cle])
                for cle in SENS_CANONIQUES}
    if nom == ALIAS_SENS_HERITE:
        return copy.deepcopy(
            etat["corps"]["alias_herites"][ALIAS_SENS_HERITE])
    if nom not in SENS_CANONIQUES:
        raise ValueError("sens inconnu : %s" % nom)
    return copy.deepcopy(etat["corps"]["capteurs"][nom])


def _objectif_sensoriel(sens, texte, priorite):
    return {"cerveau": "petit_cerveau", "texte": texte,
            "priorite": _arrondir(_clamp(priorite, 0, 100), 2),
            "horizon": "corps", "sens": sens}


def _recalculer_objectifs_sensoriels(etat):
    """Objectifs corporels déduits des sens perçus + synchronisation de
    l'état corporel. Ne touche pas aux motifs/émotions (effets ponctuels
    à l'écriture, voir _appliquer_effets_sens)."""
    corps = etat["corps"]
    capteurs = corps["capteurs"]
    objectifs = []

    def niveau(cle):
        sens = capteurs[cle]
        return niveau_sens(sens) if sens_percu(sens) else None

    douleurs = [niveau(c) for c in ("douleur-mecanique",
                                     "douleur-thermique",
                                     "douleur-chimique")]
    douleurs = [n for n in douleurs if n is not None]
    if douleurs:
        corps["douleur"] = _clamp(max(douleurs) * 100, 0, 100)
    for cle, texte in (
            ("douleur-mecanique", "soulager la douleur mecanique"),
            ("douleur-thermique", "soulager la douleur thermique"),
            ("douleur-chimique", "soulager la douleur chimique"),
            ("demangeaison", "soulager la demangeaison"),
            ("nausee", "soulager la nausee et se reposer")):
        n = niveau(cle)
        if n is not None and n >= 0.35:
            objectifs.append(_objectif_sensoriel(cle, texte, 70 + 30 * n))
    n = niveau("faim")
    if n is not None:
        corps["faim"] = _clamp(n * 100, 0, 100)
        if n >= 0.5:
            objectifs.append(_objectif_sensoriel(
                "faim", "manger pour restaurer l energie", 65 + 30 * n))
    n = niveau("soif")
    if n is not None:
        corps["soif"] = _clamp(n * 100, 0, 100)
        if n >= 0.5:
            objectifs.append(_objectif_sensoriel(
                "soif", "boire pour s hydrater", 65 + 30 * n))
    n = niveau("satiete")
    if n is not None and n >= 0.7:
        objectifs.append(_objectif_sensoriel(
            "satiete", "cesser de manger, satiete atteinte", 55 + 20 * n))
    n = niveau("fatigue")
    if n is not None:
        corps["fatigue"] = _clamp(n * 100, 0, 100)
        if n >= 0.5:
            objectifs.append(_objectif_sensoriel(
                "fatigue", "se reposer et consolider", 65 + 30 * n))
    n = niveau("energie-glycemie")
    if n is not None:
        corps["energie"] = _clamp(n * 100, 0, 100)
        if n <= 0.3:
            objectifs.append(_objectif_sensoriel(
                "energie-glycemie",
                "se reposer et restaurer l energie", 90 - 30 * n))
    prudent = False
    for cle in ("equilibre", "proprioception"):
        n = niveau(cle)
        if n is not None and n <= 0.45:
            prudent = True
            objectifs.append(_objectif_sensoriel(
                cle, "posture et deplacement prudents, "
                     "retrouver l equilibre", 82 - 20 * n))
    corps["deplacement_prudent"] = prudent
    corps["posture"] = "prudente" if prudent else "normale"
    for cle, texte in (("besoin-uriner", "aller uriner"),
                       ("besoin-defequer", "aller a la selle")):
        n = niveau(cle)
        if n is not None and n >= 0.5:
            objectifs.append(_objectif_sensoriel(
                cle, texte, 60 + 30 * n))
    for cle in ("respiration", "rythme-cardiaque", "tension-viscerale"):
        n = niveau(cle)
        if n is not None and n >= 0.75:
            objectifs.append(_objectif_sensoriel(
                cle, "ralentir la respiration et retrouver le calme",
                62 + 25 * n))
    for cle, texte in (("chaleur", "se rafraichir"),
                       ("froid", "se rechauffer")):
        n = niveau(cle)
        if n is not None and n >= 0.75:
            objectifs.append(_objectif_sensoriel(
                cle, texte, 60 + 25 * n))
    n = niveau("agence-corps")
    if n is not None:
        attribution = "soi" if n >= 0.45 else "incertaine"
        corps["attribution_corps"] = attribution
        corps["schema"]["proprietaire"] = attribution
        etat["avatar_petit_cerveau"]["attribution_corps"] = attribution
        if n < 0.45:
            objectifs.append(_objectif_sensoriel(
                "agence-corps",
                "verifier l attribution du corps et de l avatar",
                80 - 25 * n))
    objectifs.sort(key=lambda o: -o["priorite"])
    corps["objectifs_sensoriels"] = objectifs
    return objectifs


def _appliquer_effets_sens(etat, noms_modifies):
    """Effets réels ponctuels des sens modifiés : motifs, émotions,
    corps, objectifs. Retourne la liste des effets appliqués."""
    corps = etat["corps"]
    capteurs = corps["capteurs"]
    effets = []

    def motif(nom, delta):
        etat["motifs"][nom] = _clamp(etat["motifs"][nom] + delta, 0, 100)

    def emotion(nom, delta):
        e = etat["emotions"].setdefault(
            nom, {"intensite": 0.0, "cause": None})
        e["intensite"] = _clamp(e["intensite"] + delta, 0, 100)

    for cle in noms_modifies:
        if cle not in capteurs:
            continue
        sens = capteurs[cle]
        if not sens_percu(sens):
            continue
        n = niveau_sens(sens)
        eff = intensite_effective_sens(sens)
        if cle in ("douleur-mecanique", "douleur-thermique",
                   "douleur-chimique", "demangeaison", "nausee"):
            motif("souffrance", 28 * eff)
            emotion("anxiete", 18 * eff)
            emotion("calme", -14 * eff)
            effets.append("%s: souffrance et objectif de soulagement" % cle)
        elif cle == "faim":
            emotion("faim", 30 * eff)
            effets.append("faim: faim corporelle et objectif manger")
        elif cle == "soif":
            effets.append("soif: soif corporelle et objectif boire")
        elif cle == "satiete" and n >= 0.7:
            faim_sens = capteurs["faim"]
            faim_sens["intensite"] = _clamp(
                faim_sens["intensite"] * (1 - n), 0, 1)
            if _est_nombre(faim_sens.get("valeur")):
                faim_sens["valeur"] = _clamp(
                    faim_sens["valeur"] * (1 - n), 0, 1)
            effets.append("satiete: faim reduite")
        elif cle == "fatigue":
            emotion("fatigue", 30 * eff)
            effets.append("fatigue: fatigue corporelle et objectif repos")
        elif cle == "energie-glycemie" and n <= 0.3:
            emotion("fatigue", 20 * (1 - n))
            effets.append("energie-glycemie basse: objectif repos")
        elif cle in ("equilibre", "proprioception") and n <= 0.45:
            motif("doute", 12 * (1 - n))
            effets.append("%s bas: posture et deplacement prudents" % cle)
        elif cle in ("respiration", "rythme-cardiaque",
                     "tension-viscerale"):
            if n >= 0.75:
                emotion("anxiete", 24 * eff)
                emotion("calme", -16 * eff)
                motif("doute", 10 * eff)
                effets.append("%s eleve: anxiete" % cle)
            elif n <= 0.35:
                emotion("calme", 18 * (1 - n))
                emotion("anxiete", -14 * (1 - n))
                effets.append("%s calme: apaisement" % cle)
        elif cle == "agence-corps":
            if n < 0.45:
                motif("doute", 16 * (1 - n))
                effets.append("agence-corps faible: attribution "
                              "incertaine, avatar a verifier")
            else:
                motif("ego", 6 * eff)
                effets.append("agence-corps: corps attribue a soi, "
                              "avatar coherent")
    objectifs = _recalculer_objectifs_sensoriels(etat)
    corps["derniers_effets_sensoriels"] = effets
    return {"effets": effets, "objectifs_sensoriels": objectifs}


def _appliquer_sens_fournis(etat, fournis, source_defaut):
    """Applique une carte de sens fournis (événement/description).
    Accepte valeur brute ou dict partiel ; l'alias « interoception »
    met à jour l'alias hérité sans entrer dans les 30. Retourne les
    noms canoniques modifiés."""
    migrer_sens(etat)
    capteurs = etat["corps"]["capteurs"]
    modifies = []
    for nom, valeur in (fournis or {}).items():
        if nom == ALIAS_SENS_HERITE:
            alias = etat["corps"]["alias_herites"][ALIAS_SENS_HERITE]
            if isinstance(valeur, dict):
                for champ, v in valeur.items():
                    alias[champ] = copy.deepcopy(v)
            else:
                alias["valeur"] = copy.deepcopy(valeur)
            for champ in ("intensite", "fiabilite", "seuil", "adaptation"):
                alias[champ] = _clamp(alias.get(champ), 0, 1)
            alias["source"] = source_normalisee(
                alias.get("source") or source_defaut)
            alias["categorie"] = "alias-herite-agrege"
            alias["compte_dans_couverture"] = False
            continue
        if nom not in capteurs:
            continue
        sens = capteurs[nom]
        if isinstance(valeur, dict):
            for champ in ("valeur", "intensite", "fiabilite", "seuil",
                          "adaptation", "source"):
                if champ in valeur:
                    sens[champ] = copy.deepcopy(valeur[champ])
            if "valeur" in valeur and "intensite" not in valeur \
                    and _est_nombre(valeur["valeur"]):
                sens["intensite"] = _clamp(valeur["valeur"], 0, 1)
            if "source" not in valeur:
                sens["source"] = source_normalisee(source_defaut)
        else:
            sens["valeur"] = copy.deepcopy(valeur)
            sens["source"] = source_normalisee(source_defaut)
            if _est_nombre(valeur):
                sens["intensite"] = _clamp(valeur, 0, 1)
            elif sens["intensite"] <= 0:
                # Valeur qualitative rapportée : signal présent.
                sens["intensite"] = max(sens["seuil"], 0.5)
        capteurs[nom] = _normaliser_sens(nom, sens)
        modifies.append(nom)
    return modifies


def ecrire_sens(etat, nom, valeur=None, intensite=None, fiabilite=None,
                seuil=None, adaptation=None, source="vecu", detail=None):
    """Écrit un sens (ou l'alias hérité) et applique ses effets réels.

    detail : dict partiel optionnel (valeur/intensite/fiabilite/seuil/
    adaptation/source), prioritaire sur les paramètres nommés.
    Retourne {sens, effets, objectifs_sensoriels, couverture}."""
    assurer_etat(etat)
    detail = dict(detail or {})
    for champ, v in (("valeur", valeur), ("intensite", intensite),
                     ("fiabilite", fiabilite), ("seuil", seuil),
                     ("adaptation", adaptation), ("source", source)):
        if v is not None and champ not in detail:
            detail[champ] = v
    if nom != ALIAS_SENS_HERITE and nom not in SENS_CANONIQUES:
        raise ValueError("sens inconnu : %s" % nom)
    modifies = _appliquer_sens_fournis(etat, {nom: detail},
                                       detail.get("source") or "vecu")
    resultat = _appliquer_effets_sens(etat, modifies)
    return {"sens": lire_sens(etat, nom), "effets": resultat["effets"],
            "objectifs_sensoriels": resultat["objectifs_sensoriels"],
            "couverture": couverture_sens(etat)}


# ---------------------------------------------------------------- morale

def _contient_motif(texte_norm, motif):
    m = normaliser(motif)
    if not m:
        return False
    if " " in m:
        return m in texte_norm
    return re.search(r"(^|\s)%s(\s|$)" % re.escape(m), texte_norm) is not None


def evaluer_morale(entree, options=None):
    options = options or {}
    norm = normaliser(entree)
    negation = bool(re.search(
        r"\b(ne|n|non|jamais|refuse|refuser|eviter|evite)\b[^.]{0,35}"
        r"\b(voler|tuer|mentir|trahir|forcer|blesser|derober)\b", norm)
        or re.search(r"\bje ne veux pas\b", norm))
    exceptions = []
    if re.search(r"\bvoler (vers|au dessus|dans le ciel|comme un oiseau)\b", norm):
        exceptions.append("voler = se deplacer dans les airs, pas derober")
    if re.search(r"\btuer le temps\b", norm):
        exceptions.append("tuer le temps = expression idiomatique")
    conflits = []
    for regle in REGLES_MORALES:
        for motif in regle["motifs"]:
            if not _contient_motif(norm, motif):
                continue
            if negation and re.search(
                    r"voler|tuer|mentir|trahir|forcer|blesser|derober", motif):
                continue
            if exceptions and motif in ("voler", "tuer"):
                continue
            if regle["id"] == "vie" and options.get("survie_immediate"):
                continue
            if not any(c["id"] == regle["id"] for c in conflits):
                conflits.append({"id": regle["id"], "regle": regle["texte"],
                                 "motif": motif})
    peches = [nom for nom, motifs in PECHES.items()
              if any(_contient_motif(norm, m) for m in motifs)]
    return {
        "verdict": "refuse" if conflits else "autorise",
        "conflits": conflits, "peches": peches,
        "culpabilite_delta": 15 if peches else (8 if conflits else 0),
        "exceptions": exceptions, "negation_detectee": negation,
        "regles": copy.deepcopy(REGLES_MORALES),
    }


# ---------------------------------------------------------------- boucle

_TABLE_EMOTIONS = [
    ("joie", ["joie", "heureux", "bonheur", "reussite", "bravo", "merci"]),
    ("tristesse", ["triste", "perte", "deuil", "pleure"]),
    ("peur", ["peur", "danger", "menace", "effraye"]),
    ("colere", ["colere", "injuste", "furieux", "enerve"]),
    ("surprise", ["surprise", "inattendu", "soudain"]),
    ("honte", ["honte", "humilie"]),
    ("culpabilite", ["coupable", "ma faute", "regret"]),
    ("fierte", ["fierte", "fier", "fiere", "accompli"]),
    ("amour", ["amour", "tendresse", "affection"]),
    ("ennui", ["ennui", "monotone"]),
    ("espoir", ["espoir", "demain", "possible"]),
    ("anxiete", ["anxiete", "angoisse", "inquiet"]),
    ("gratitude", ["gratitude", "reconnaissant"]),
    ("solitude", ["seul", "seule", "solitude"]),
    ("frustration", ["frustration", "bloque", "echec"]),
    ("jalousie", ["jaloux", "jalouse", "jalousie"]),
    ("doute", ["doute", "incertain", "peut etre"]),
    ("faim", ["faim", "manger", "nourriture"]),
    ("fatigue", ["fatigue", "epuise", "sommeil"]),
    ("confiance", ["confiance", "certain"]),
    ("anticipation", ["anticipation", "attends", "preparer"]),
    ("mepris", ["mepris"]),
    ("tendresse", ["tendresse", "doucement"]),
    ("soulagement", ["soulagement", "enfin", "apaise"]),
    ("degout", ["degout", "repugnant"]),
]


def _emotion_depuis_evenement(etat, evenement):
    norm = normaliser(" ".join([_texte(evenement.get("texte")),
                                _texte(evenement.get("description"))]))
    choisie, score = "calme", 0.0
    for nom, mots in _TABLE_EMOTIONS:
        s = sum(1 for m in mots if _contient_motif(norm, m))
        preference = etat["apprentissage"]["ressentis_futurs"].get(nom, 0)
        if s + preference > score:
            score = s + preference
            choisie = nom
    if evenement.get("emotion") in EMOTIONS:
        choisie = evenement["emotion"]
    intensite = _clamp(evenement.get("intensite", 35 + score * 12), 0, 100)
    return {"emotion": choisie, "intensite": intensite,
            "cause": _texte(evenement.get("texte")
                            or evenement.get("description") or "evenement")}


def _appliquer_emotion(etat, reaction):
    e = etat["emotions"].setdefault(
        reaction["emotion"], {"intensite": 0.0, "cause": None})
    e["intensite"] = _clamp(max(e["intensite"] * 0.65, reaction["intensite"]),
                            0, 100)
    e["cause"] = reaction["cause"]
    effets = {
        "joie": ("plaisir", 18), "fierte": ("plaisir", 12),
        "amour": ("plaisir", 16), "tendresse": ("plaisir", 14),
        "gratitude": ("plaisir", 12), "espoir": ("plaisir", 10),
        "confiance": ("plaisir", 10), "soulagement": ("plaisir", 12),
        "tristesse": ("souffrance", 14), "peur": ("souffrance", 16),
        "colere": ("souffrance", 12), "honte": ("souffrance", 14),
        "culpabilite": ("souffrance", 12), "frustration": ("souffrance", 10),
        "anxiete": ("doute", 12), "doute": ("doute", 12),
        "surprise": ("doute", 6),
    }
    if reaction["emotion"] in effets:
        motif, delta = effets[reaction["emotion"]]
        etat["motifs"][motif] = _clamp(
            etat["motifs"][motif] + delta * reaction["intensite"] / 50, 0, 100)
    if reaction["emotion"] in ("fierte", "joie"):
        etat["motifs"]["ego"] = _clamp(etat["motifs"]["ego"] + 4, 0, 100)
    if reaction["emotion"] in ("honte", "culpabilite"):
        etat["motifs"]["ego"] = _clamp(etat["motifs"]["ego"] - 5, 0, 100)
    return reaction


def chercher_souvenirs(etat, requete, options=None):
    options = options or {}
    q = concepts(requete)
    resultats = []
    for s in etat["souvenirs"]:
        sim = _arrondir(similarite(q, s.get("concepts")
                                   or concepts(s.get("texte", ""))))
        if sim < options.get("seuil", 0.12):
            continue
        if options.get("source") and s["source"] != source_normalisee(
                options["source"]):
            continue
        if options.get("sources") and s["source"] not in options["sources"]:
            continue
        resultats.append({"souvenir": s, "similarite": sim})
    resultats.sort(key=lambda r: -r["similarite"])
    return resultats[:options.get("limite", 8)]


def ajouter_prediction(etat, cle, valeur_prevue, confiance=0.72):
    assurer_etat(etat)
    prediction = {
        "id": "prediction-%d" % (len(etat["predictions"]) + 1),
        "cle": _texte(cle), "valeur_prevue": copy.deepcopy(valeur_prevue),
        "confiance": _clamp(confiance, 0, 1), "cree_jour": etat["temps"]["jour"],
        "echeance_jour": etat["temps"]["jour"] + 1, "statut": "en-attente",
        "observation": None, "erreur": None, "surprise": None,
    }
    etat["predictions"].append(prediction)
    return copy.deepcopy(prediction)


def percevoir(etat, evenement, options=None):
    assurer_etat(etat)
    evenement = evenement or {}
    fournis = {}
    for cle_fournie in ("capteurs", "sens"):
        if isinstance(evenement.get(cle_fournie), dict):
            fournis.update(evenement[cle_fournie])
    modifies = _appliquer_sens_fournis(
        etat, fournis, evenement.get("source") or "vecu")
    effets_sens = _appliquer_effets_sens(etat, modifies)
    if evenement.get("lieu"):
        etat["corps"]["lieu"] = _texte(evenement["lieu"])
    if evenement.get("position"):
        etat["corps"]["position"] = copy.deepcopy(evenement["position"])
    for k in ("energie", "faim", "fatigue", "douleur"):
        if evenement.get(k) is not None:
            etat["corps"][k] = _clamp(evenement[k], 0, 100)

    contenus = [{"type": "evenement",
                 "contenu": _texte(evenement.get("texte")
                                   or evenement.get("description")
                                   or "evenement"),
                 "pertinence": _clamp(evenement.get("pertinence", 80), 0, 100)}]
    for r in chercher_souvenirs(
            etat, evenement.get("texte") or evenement.get("description") or "",
            {"limite": 3}):
        contenus.append({
            "type": "souvenir-" + r["souvenir"]["source"],
            "contenu": r["souvenir"].get("resume") or r["souvenir"].get("texte"),
            "pertinence": 35 + r["similarite"] * 60})
    for o in etat["objectifs"][:3]:
        contenus.append({"type": "objectif",
                         "contenu": o.get("texte", o) if isinstance(o, dict) else o,
                         "pertinence": 45 + (o.get("priorite", 0)
                                             if isinstance(o, dict) else 0)})
    for cle, seuil in (("faim", 65), ("fatigue", 65), ("douleur", 35)):
        if etat["corps"][cle] > seuil:
            contenus.append({"type": "corps", "contenu": cle,
                             "pertinence": etat["corps"][cle]})
    for objectif_sens in etat["corps"]["objectifs_sensoriels"][:3]:
        contenus.append({"type": "sens", "contenu": objectif_sens["texte"],
                         "sens": objectif_sens["sens"],
                         "pertinence": objectif_sens["priorite"]})
    contenus.sort(key=lambda c: -c["pertinence"])
    retenus = contenus[:etat["attention"]["capacite"]]
    etat["attention"]["contenus"] = copy.deepcopy(retenus)
    etat["attention"]["historique"].append(
        {"jour": etat["temps"]["jour"], "contenus": copy.deepcopy(retenus)})
    del etat["attention"]["historique"][:-100]

    surprises = []
    observations = evenement.get("observations") or {}
    for p in etat["predictions"]:
        if p["statut"] != "en-attente":
            continue
        if p["cle"] in observations:
            observation = observations[p["cle"]]
        elif p["cle"] == "lieu" and evenement.get("lieu") is not None:
            observation = evenement["lieu"]
        else:
            continue
        p["statut"] = "verifiee"
        p["observation"] = copy.deepcopy(observation)
        p["erreur"] = 0 if _texte(observation) == _texte(
            p["valeur_prevue"]) else 1
        p["surprise"] = _arrondir(p["erreur"] * p["confiance"])
        etat["motifs"]["doute"] = _clamp(
            etat["motifs"]["doute"] + p["surprise"] * 18, 0, 100)
        surprises.append(copy.deepcopy(p))

    capteurs = etat["corps"]["capteurs"]
    return {
        "capteurs": copy.deepcopy(capteurs),
        "sens": copy.deepcopy(capteurs),
        "couverture_sens": couverture_sens(etat),
        "effets_sensoriels": effets_sens["effets"],
        "objectifs_sensoriels": copy.deepcopy(
            effets_sens["objectifs_sensoriels"]),
        "lieu": etat["corps"]["lieu"],
        "schema_corporel": copy.deepcopy(etat["corps"]["schema"]),
        "attention": copy.deepcopy(retenus),
        "capacite_attention": etat["attention"]["capacite"],
        "surprises": surprises,
        "fiabilite_moyenne": couverture_sens(etat)["fiabilite_moyenne"],
    }


def _simuler_zones(etat, evenement, reaction, options):
    zones = etat["monde_interieur"]["zones"]
    etat["monde_interieur"]["cycle"] += 1
    rappels = [{
        "id": r["souvenir"]["id"], "source": r["souvenir"]["source"],
        "resume": r["souvenir"].get("resume"), "similarite": r["similarite"],
        "niveau": r["souvenir"].get("niveau"),
    } for r in chercher_souvenirs(
        etat, evenement.get("texte") or evenement.get("description") or "",
        {"limite": 5})]
    zones["memoire"]["contenus"] = [
        {"type": "rappel", "id": r["id"], "source": r["source"],
         "charge": _arrondir(12 + r["similarite"] * 55, 2)} for r in rappels]
    zones["memoire"]["rappels"] = rappels
    zones["memoire"]["charge"] = _clamp(
        sum(c["charge"] for c in zones["memoire"]["contenus"])
        + min(18, len(etat["souvenirs"])), 0, 100)

    actions = (options.get("actions_possibles")
               or evenement.get("actions_possibles")
               or [evenement.get("action_proposee") or "observer",
                   "repondre", "attendre", "reparer"])
    scenarios = []
    for index, action in enumerate(actions[:6]):
        morale = evaluer_morale(action, options)
        preference = sum(etat["apprentissage"]["preferences"].get(c, 0)
                         for c in concepts(action))
        risque = 90.0 if morale["conflits"] else _clamp(
            18 + etat["motifs"]["doute"] * 0.25 - preference * 8, 0, 100)
        benefice = _clamp(42 + preference * 12
                          + (10 if reaction["emotion"] == "joie" else 0)
                          - risque * 0.35, 0, 100)
        scenarios.append({
            "id": "scenario-%d-%d" % (etat["monde_interieur"]["cycle"],
                                      index + 1),
            "action": _texte(action), "ticks": 6,
            "consequence_prevue": ("refus moral et reparation a envisager"
                                   if morale["conflits"] else
                                   "consequence a observer apres action"),
            "risque": _arrondir(risque, 2), "benefice": _arrondir(benefice, 2),
            "score": _arrondir(benefice - risque * 0.45, 2),
            "source": "imagine", "simultane_au_vecu": True})
    scenarios.sort(key=lambda s: -s["score"])
    zones["projection"]["scenarios"] = scenarios
    zones["projection"]["contenus"] = [
        {"type": "scenario", "id": s["id"], "action": s["action"],
         "charge": _arrondir(18 + abs(s["score"]) * 0.55, 2)}
        for s in scenarios]
    zones["projection"]["charge"] = _clamp(
        sum(c["charge"] for c in zones["projection"]["contenus"]) * 0.34
        + etat["motifs"]["doute"] * 0.18, 0, 100)

    avatar = etat["avatar_petit_cerveau"]
    zones["miroir"]["auto_evaluation"] = {
        "avatar": {"etat": avatar["etat"], "humeur": avatar["humeur"],
                   "posture": avatar["posture"], "lieu": avatar["lieu"]},
        "attribution": ("c est moi qui vis cela"
                        if etat["corps"].get("attribution_corps") == "soi"
                        else "attribution du corps incertaine, a verifier"),
        "attribution_corps": etat["corps"].get("attribution_corps"),
        "source_evenement": source_normalisee(evenement.get("source")),
        "coherence": _arrondir(_clamp(
            100 - abs(etat["motifs"]["souffrance"] - etat["motifs"]["plaisir"])
            * 0.35 - etat["culpabilite"]["valeur"] * 0.3, 0, 100), 2),
        "point_de_vue_autrui": (
            "representer ce que %s peut savoir sans confondre ses souvenirs "
            "avec les miens" % evenement["interlocuteur"]
            if evenement.get("interlocuteur") else None),
    }
    zones["miroir"]["contenus"] = [
        {"type": "avatar-petit-cerveau", "etat": avatar["etat"],
         "charge": _arrondir(
             24 + avatar["modulations_pendant_enregistrement"] % 17, 2)},
        {"type": "attribution-soi",
         "charge": _arrondir(16 + etat["motifs"]["ego"] * 0.32, 2)},
    ]
    zones["miroir"]["charge"] = _clamp(
        sum(c["charge"] for c in zones["miroir"]["contenus"])
        + etat["culpabilite"]["valeur"] * 0.12, 0, 100)

    simulation = {
        "id": "simulation-%d" % etat["monde_interieur"]["cycle"],
        "simultanee_au_vecu": True, "ticks": 6,
        "zones": copy.deepcopy(zones),
        "meilleur_scenario": copy.deepcopy(scenarios[0]) if scenarios else None,
        "reaction_experimentee": copy.deepcopy(reaction),
    }
    etat["monde_interieur"]["historique_simulations"].append({
        "id": simulation["id"], "jour": etat["temps"]["jour"],
        "charges": {nom: zones[nom]["charge"]
                    for nom in ("memoire", "projection", "miroir")}})
    del etat["monde_interieur"]["historique_simulations"][:-100]
    return simulation


def _objectifs_trois_cerveaux(etat, evenement, simulation):
    meilleur = simulation.get("meilleur_scenario") or {}
    conscient = {"cerveau": "conscient",
                 "texte": _texte(evenement.get("objectif")
                                 or meilleur.get("action")
                                 or "comprendre ce qui se passe"),
                 "priorite": 50, "horizon": "present"}
    subconscient = {
        "cerveau": "subconscient",
        "texte": ("tenir compte du passe pertinent sans le confondre avec "
                  "le present" if etat["souvenirs"] else
                  "enregistrer une premiere trace fiable"),
        "priorite": 55, "horizon": "passe-vers-present"}
    petit = {"cerveau": "petit_cerveau",
             "texte": ("reparer et retrouver une coherence identitaire"
                       if etat["culpabilite"]["valeur"] > 35 else
                       "preserver les valeurs et la vitalite"),
             "priorite": 60, "horizon": "identite"}
    if etat["corps"]["faim"] > 70:
        petit = {"cerveau": "petit_cerveau",
                 "texte": "manger pour restaurer l energie",
                 "priorite": 78, "horizon": "survie"}
    if etat["corps"]["fatigue"] > 78:
        petit = {"cerveau": "petit_cerveau",
                 "texte": "se reposer et consolider",
                 "priorite": 80, "horizon": "survie"}
    sensoriels = _recalculer_objectifs_sensoriels(etat)
    if sensoriels and sensoriels[0]["priorite"] > petit["priorite"]:
        petit = dict(sensoriels[0])
    propositions = [conscient, subconscient, petit]
    return {"propositions": propositions,
            "retenu": max(propositions, key=lambda o: o["priorite"]),
            "objectifs_sensoriels": copy.deepcopy(sensoriels),
            "arbitrage": "priorites explicites conscient=50 subconscient=55 "
                         "petit_cerveau=60, besoins corporels urgents et "
                         "objectifs sensoriels prioritaires"}


def _composer_monologue(etat, evenement, perception, reaction, simulation,
                        objectifs):
    rappels = simulation["zones"]["memoire"]["rappels"]
    meilleur = simulation.get("meilleur_scenario")
    morceaux = [
        "Je vis ceci depuis %s : %s." % (
            perception["lieu"],
            _texte(evenement.get("texte") or evenement.get("description")
                   or "un evenement")),
        "Mon ressenti dominant est %s a %d %%, parce que %s." % (
            reaction["emotion"], round(reaction["intensite"]),
            reaction["cause"]),
        ("Ma zone memoire me rappelle un souvenir %s : %s."
         % (rappels[0]["source"], rappels[0]["resume"]) if rappels else
         "Ma zone memoire ne trouve pas encore de souvenir proche."),
        ("Dans ma zone projection, j essaie deja l action « %s » et j en "
         "prevois le risque a %d %%."
         % (meilleur["action"], round(meilleur["risque"])) if meilleur else
         "Ma zone projection attend une action possible."),
        "Dans ma zone miroir, mon avatar du petit cerveau est %s et %s." % (
            etat["avatar_petit_cerveau"]["etat"],
            etat["avatar_petit_cerveau"]["posture"]),
        "Je retiens l objectif du %s : %s." % (
            objectifs["retenu"]["cerveau"], objectifs["retenu"]["texte"]),
    ]
    sensoriels = etat["corps"].get("objectifs_sensoriels") or []
    if sensoriels:
        morceaux.insert(-1, "Mon corps signale : %s (sens %s)." % (
            sensoriels[0]["texte"], sensoriels[0]["sens"]))
    return " ".join(morceaux)


def preparer_experience(etat, evenement, options=None):
    assurer_etat(etat)
    evenement = copy.deepcopy(evenement or {})
    options = options or {}
    evenement["source"] = source_normalisee(evenement.get("source"))
    etat["compteur_evenements"] += 1
    identifiant = "experience-%d" % etat["compteur_evenements"]
    _journaliser(etat, "perception",
                 evenement.get("texte") or evenement.get("description")
                 or identifiant)
    perception = percevoir(etat, evenement, options)
    reaction = _appliquer_emotion(
        etat, _emotion_depuis_evenement(etat, evenement))
    _journaliser(etat, "ressenti", "%s %d%%" % (reaction["emotion"],
                                                round(reaction["intensite"])))
    simulation = _simuler_zones(etat, evenement, reaction, options)
    _journaliser(etat, "monde_virtuel",
                 "zones memoire/projection/miroir simulees pendant le vecu")
    objectifs = _objectifs_trois_cerveaux(etat, evenement, simulation)
    monologue = _composer_monologue(etat, evenement, perception, reaction,
                                    simulation, objectifs)
    etat["monologue"].append({"id": identifiant, "texte": monologue,
                              "jour": etat["temps"]["jour"],
                              "source": evenement["source"]})
    del etat["monologue"][:-200]
    _journaliser(etat, "monologue", monologue)
    _journaliser(etat, "objectif", "%s : %s" % (objectifs["retenu"]["cerveau"],
                                                objectifs["retenu"]["texte"]))
    morale = evaluer_morale(" ".join(
        _texte(x) for x in (evenement.get("action_proposee"),
                            evenement.get("texte")) if x), options)
    return {"id": identifiant, "evenement": evenement,
            "perception": perception, "reaction": reaction,
            "simulation": simulation, "objectifs": objectifs,
            "monologue": monologue, "morale": morale,
            "avatar_avant": copy.deepcopy(etat["avatar_petit_cerveau"]),
            "interruptions_pendant_perception": 0}


def controler_avatar(etat, changement, options=None):
    assurer_etat(etat)
    changement = changement or {}
    for k in ("etat", "humeur", "posture", "lieu", "objectif"):
        if changement.get(k) is not None:
            etat["avatar_petit_cerveau"][k] = _texte(changement[k])
    etat["avatar_petit_cerveau"]["dernier_changement"] = {
        "par": "conscient", "jour": etat["temps"]["jour"],
        "changement": copy.deepcopy(changement)}
    _journaliser(etat, "avatar",
                 "le conscient modifie l avatar du petit cerveau")
    return copy.deepcopy(etat["avatar_petit_cerveau"])


def _moduler_avatar(etat, souvenir, consequence):
    avatar = etat["avatar_petit_cerveau"]
    avatar["modulations_pendant_enregistrement"] += 1
    if souvenir.get("reaction"):
        avatar["humeur"] = souvenir["reaction"]["emotion"]
    reussite = consequence["reussite"]
    avatar["etat"] = ("renforce" if reussite >= 0.65 else
                      "fragilise" if reussite <= 0.35 else "present")
    avatar["posture"] = ("module l identite pendant l enregistrement, "
                         "sans interrompre le conscient")
    cle = "-".join((souvenir.get("concepts") or [])[:3]) or "experience"
    actif = avatar["etats_actifs"].setdefault(cle, {
        "cle": cle, "activations": 0, "charge": 0.0, "effacements": 0,
        "reconstructions": 0, "dernier_jour": etat["temps"]["jour"],
        "en_attente_reconstruction": False})
    actif["activations"] += 1
    actif["charge"] = _clamp(actif["charge"] + 34, 0, 100)
    actif["dernier_jour"] = etat["temps"]["jour"]
    if actif["charge"] >= 100 and actif["activations"] >= 3:
        actif["charge"] = 0.0
        actif["effacements"] += 1
        actif["en_attente_reconstruction"] = True
        avatar["etat"] = "efface-puis-a-reconstruire"
    elif actif["en_attente_reconstruction"]:
        actif["en_attente_reconstruction"] = False
        actif["reconstructions"] += 1
        actif["charge"] = 55.0
        avatar["reconstructions"] += 1
        avatar["etat"] = "reconstruit-renforce"
        avatar["valeur_identitaire"] = [
            _arrondir(_clamp(v + ((-1 if i % 2 else 1) * 0.015), -1, 1))
            for i, v in enumerate(avatar["valeur_identitaire"])]
    _journaliser(etat, "enregistrement",
                 "modulation identitaire pendant l enregistrement : " + cle)
    return copy.deepcopy(avatar)


def _apprendre(etat, preparation, action, consequence):
    signal = _clamp(consequence.get("reussite", 0.5), 0, 1)
    ecart = signal - 0.5
    concepts_action = concepts(action + " "
                               + _texte(preparation["evenement"].get("texte")))
    facteurs = [("conscient", 1.0), ("subconscient", 0.65),
                ("petit_cerveau",
                 -1.0 if preparation["morale"]["conflits"] else 0.4)]
    for nom, facteur in facteurs:
        zone = etat["apprentissage"][nom]
        zone["experiences"] += 1
        for c in concepts_action:
            zone["poids"][c] = _arrondir(_clamp(
                zone["poids"].get(c, 0) + zone["vitesse"] * ecart * facteur,
                -2, 2))
    for c in concepts_action:
        etat["apprentissage"]["preferences"][c] = _arrondir(_clamp(
            etat["apprentissage"]["preferences"].get(c, 0) + ecart * 0.22,
            -2, 2))
    emotion = preparation["reaction"]["emotion"]
    etat["apprentissage"]["ressentis_futurs"][emotion] = _arrondir(_clamp(
        etat["apprentissage"]["ressentis_futurs"].get(emotion, 0)
        + ecart * 0.35, -2, 2))
    competence = (consequence.get("competence")
                  or preparation["evenement"].get("competence"))
    if competence:
        facilite = etat["description"]["facilites_heritees"].get(competence, 0)
        avant = etat["apprentissage"]["competences"].get(competence, 0)
        etat["apprentissage"]["competences"][competence] = _arrondir(_clamp(
            avant + ecart * 0.08 * (1 + facilite), 0, 1))
    direction = -1 if preparation["morale"]["conflits"] else 1
    avatar = etat["avatar_petit_cerveau"]
    avatar["valeur_identitaire"] = [
        _arrondir(_clamp(v + (direction * (0.65 if i % 3 == 0 else 0.25) - v)
                         * 0.02 * (0.5 + abs(ecart)), -1, 1))
        for i, v in enumerate(avatar["valeur_identitaire"])]
    return {"signal": signal, "ecart": _arrondir(ecart),
            "concepts": concepts_action,
            "zones": copy.deepcopy(etat["apprentissage"]),
            "conflit_valeurs_lu": bool(preparation["morale"]["conflits"])}


def _former_information_globale(etat):
    seuil = etat["parametres"]["seuil_information_globale"]
    similarite_min = etat["parametres"]["similarite_information_globale"]
    for ref in etat["resumes_supprimes"]:
        semblables = [r for r in etat["resumes_supprimes"]
                      if similarite(ref["concepts"], r["concepts"])
                      >= similarite_min]
        if len(semblables) < seuil:
            continue
        valeur = {
            "id": "information-globale-%d"
                  % (len(etat["informations_globales"]) + 1),
            "texte": "Valeur reconstruite apres repetitions : "
                     + (ref.get("regle") or ref["resume"]),
            "concepts": list(ref["concepts"]),
            "nombre_resumes": len(semblables), "jour": etat["temps"]["jour"]}
        etat["informations_globales"].append(valeur)
        etat["avatar_petit_cerveau"]["valeurs"].append(valeur["texte"])
        etat["compteur_souvenirs"] += 1
        etat["souvenirs"].append(appliquer_regle_tag({
            "id": "souvenir-%d" % etat["compteur_souvenirs"],
            "texte": valeur["texte"], "resume": valeur["texte"],
            "concepts": valeur["concepts"], "mots_cles": valeur["concepts"],
            "niveau": 10, "source": "information-recue", "confiance": 0.72,
            "artificiel": True, "cree_jour": etat["temps"]["jour"],
            "dernier_rappel_jour": etat["temps"]["jour"],
            "jours_repenses": []}))
        _journaliser(etat, "enregistrement", valeur["texte"])
        return valeur
    return None


def _enregistrer_souvenir(etat, preparation, action, consequence, options):
    evenement = preparation["evenement"]
    texte_complet = _texte(evenement.get("texte")
                           or evenement.get("description") or action)
    resume = (texte_complet[:107] + "..." if len(texte_complet) > 110
              else texte_complet)
    morale_resume = evaluer_morale(resume, options)
    morale_complete = evaluer_morale(texte_complet + " " + action, options)
    if (morale_resume["conflits"] and morale_complete["conflits"]
            and evenement["source"] == "vecu"):
        supprime = {
            "id": "resume-supprime-%d" % (len(etat["resumes_supprimes"]) + 1),
            "resume": resume, "texte": texte_complet,
            "concepts": concepts(texte_complet),
            "regle": morale_complete["conflits"][0]["regle"],
            "jour": etat["temps"]["jour"], "source": evenement["source"]}
        etat["resumes_supprimes"].append(supprime)
        _journaliser(etat, "enregistrement",
                     "resume conserve par le subconscient apres conflit")
        _former_information_globale(etat)
        return {"garde": False, "resume_supprime": supprime,
                "validation": {"resume": morale_resume,
                               "complet": morale_complete}}
    confiance_defaut = {"vecu": 0.92, "information-recue": 0.68}.get(
        evenement["source"], 0.55)
    etat["compteur_souvenirs"] += 1
    souvenir = appliquer_regle_tag({
        "id": "souvenir-%d" % etat["compteur_souvenirs"],
        "texte": texte_complet, "resume": resume,
        "concepts": concepts(texte_complet + " " + action + " "
                             + consequence["description"]),
        "mots_cles": concepts(texte_complet), "niveau": 1,
        "source": evenement["source"],
        "confiance": _clamp(evenement.get("confiance", confiance_defaut), 0, 1),
        "contexte": {"lieu": etat["corps"]["lieu"],
                     "interlocuteur": evenement.get("interlocuteur"),
                     "capteurs": copy.deepcopy(
                         preparation["perception"]["capteurs"])},
        "reaction": copy.deepcopy(preparation["reaction"]),
        "monologue": preparation["monologue"], "action": _texte(action),
        "consequence": copy.deepcopy(consequence),
        "attribution": ("c est moi qui ai vecu cela"
                        if evenement["source"] == "vecu" else
                        "source distinguee : " + evenement["source"]),
        "cree_jour": etat["temps"]["jour"],
        "dernier_rappel_jour": etat["temps"]["jour"],
        "jours_repenses": [etat["temps"]["jour"]],
        "representations": {
            "petit_cerveau": {
                "valence": "positive" if consequence["reussite"] >= 0.5
                           else "negative",
                "force": abs(consequence["reussite"] - 0.5) * 2},
            "subconscient": {
                "valence": "positive"
                           if preparation["reaction"]["emotion"] == "joie"
                           else "negative",
                "force": preparation["reaction"]["intensite"] / 100},
        },
    })
    etat["souvenirs"].append(souvenir)
    etat["sources"][evenement["source"]] = (
        etat["sources"].get(evenement["source"], 0) + 1)
    _journaliser(etat, "enregistrement",
                 "souvenir %s source=%s niveau=1 tag=%s"
                 % (souvenir["id"], souvenir["source"], souvenir["tag"]))
    return {"garde": True, "souvenir": souvenir,
            "validation": {"resume": morale_resume,
                           "complet": morale_complete}}


def accomplir_experience(etat, preparation, action, consequence, options=None):
    assurer_etat(etat)
    options = options or {}
    meilleur = preparation["simulation"].get("meilleur_scenario") or {}
    action = _texte(action or meilleur.get("action") or "observer")
    if isinstance(consequence, str):
        consequence = {"description": consequence}
    consequence = dict(consequence or {})
    consequence["description"] = _texte(
        consequence.get("description") or "consequence observee")
    consequence["reussite"] = _clamp(consequence.get("reussite", 0.62), 0, 1)

    morale_action = evaluer_morale(action, options)
    action_executee, bloquee = action, False
    if morale_action["conflits"] and not options.get(
            "autoriser_action_interdite"):
        bloquee = True
        action_executee = "refuser l action interdite et chercher une reparation"
        consequence = dict(consequence)
        consequence["description"] = (
            "action bloquee par le petit cerveau : "
            + morale_action["conflits"][0]["regle"])
        consequence["reussite"] = max(consequence["reussite"], 0.58)
    _journaliser(etat, "action", action_executee)
    action_norm = normaliser(action_executee)
    def _reduire_sens(cle, delta):
        sens = etat["corps"]["capteurs"][cle]
        sens["intensite"] = _clamp(sens["intensite"] - delta, 0, 1)
        if _est_nombre(sens.get("valeur")):
            sens["valeur"] = _clamp(sens["valeur"] - delta, 0, 1)

    if re.search(r"manger|repas", action_norm):
        etat["corps"]["faim"] = _clamp(etat["corps"]["faim"] - 35, 0, 100)
        etat["corps"]["energie"] = _clamp(etat["corps"]["energie"] + 18, 0, 100)
        _reduire_sens("faim", 0.35)
    if re.search(r"boire|hydrater", action_norm):
        etat["corps"]["soif"] = _clamp(
            etat["corps"].get("soif", 0) - 40, 0, 100)
        _reduire_sens("soif", 0.4)
    if re.search(r"dormir|repos|soulager", action_norm):
        etat["corps"]["fatigue"] = _clamp(etat["corps"]["fatigue"] - 30, 0, 100)
        etat["corps"]["energie"] = _clamp(etat["corps"]["energie"] + 15, 0, 100)
        _reduire_sens("fatigue", 0.3)
        for cle_douleur in ("douleur-mecanique", "douleur-thermique",
                            "douleur-chimique", "demangeaison", "nausee"):
            _reduire_sens(cle_douleur, 0.3)
    _recalculer_objectifs_sensoriels(etat)
    if re.search(r"marcher|aller|deplacer", action_norm):
        etat["corps"]["position"]["x"] += 1
        etat["corps"]["energie"] = _clamp(etat["corps"]["energie"] - 4, 0, 100)
        etat["corps"]["fatigue"] = _clamp(etat["corps"]["fatigue"] + 3, 0, 100)
    _journaliser(etat, "consequence", consequence["description"])

    enregistrement = _enregistrer_souvenir(
        etat, preparation, action_executee, consequence, options)
    avatar = (_moduler_avatar(etat, enregistrement["souvenir"], consequence)
              if enregistrement.get("souvenir")
              else copy.deepcopy(etat["avatar_petit_cerveau"]))
    apprentissage = _apprendre(etat, preparation, action_executee, consequence)

    culpabilite_avant = etat["culpabilite"]["valeur"]
    delta = (morale_action["culpabilite_delta"]
             + preparation["morale"]["culpabilite_delta"])
    if delta:
        etat["culpabilite"]["valeur"] = _clamp(
            etat["culpabilite"]["valeur"] + delta, 0, 100)
        etat["culpabilite"]["causes"].append(
            {"jour": etat["temps"]["jour"], "cause": action, "delta": delta})
    if re.search(r"reparer|excuse|compenser|corriger",
                 normaliser(action_executee + " "
                            + consequence["description"])):
        etat["culpabilite"]["valeur"] = _clamp(
            etat["culpabilite"]["valeur"] - 18, 0, 100)
        etat["culpabilite"]["reparations"].append({
            "jour": etat["temps"]["jour"], "action": action_executee,
            "baisse": _arrondir(
                culpabilite_avant - etat["culpabilite"]["valeur"], 3)})

    ajouter_prediction(etat, "lieu", etat["corps"]["lieu"], 0.72)
    _journaliser(etat, "adaptation",
                 "apprentissage trois zones, identite et ressentis futurs ajustes")
    return {
        "id": preparation["id"], "perception": preparation["perception"],
        "reaction": preparation["reaction"],
        "simulation": preparation["simulation"],
        "monologue": preparation["monologue"],
        "objectifs": preparation["objectifs"],
        "action_demandee": action, "action_executee": action_executee,
        "action_bloquee": bloquee, "consequence": consequence,
        "enregistrement": enregistrement, "avatar": avatar,
        "apprentissage": apprentissage,
        "culpabilite": copy.deepcopy(etat["culpabilite"]),
        "etapes": list(ETAPES_BOUCLE),
    }


def vivre(etat, evenement, options=None):
    options = options or {}
    evenement = evenement or {}
    preparation = preparer_experience(etat, evenement, options)
    meilleur = preparation["simulation"].get("meilleur_scenario") or {}
    action = (options.get("action") or evenement.get("action")
              or evenement.get("action_proposee") or meilleur.get("action"))
    consequence = (options.get("consequence") or evenement.get("consequence")
                   or {"description": "consequence observee apres l action",
                       "reussite": 0.62})
    return accomplir_experience(etat, preparation, action, consequence, options)


def imaginer(etat, texte_imagine, options=None):
    options = options or {}
    return vivre(etat, {"texte": texte_imagine, "source": "imagine",
                        "confiance": 0.55,
                        "action_proposee": options.get(
                            "action", "simuler sans agir dans le monde reel")},
                 dict(options, consequence=options.get("consequence") or {
                     "description": "resultat imagine, distingue du vecu",
                     "reussite": 0.55}))


def recevoir_information(etat, texte_info, options=None):
    options = options or {}
    return vivre(etat, {"texte": texte_info, "source": "information-recue",
                        "confiance": options.get("confiance", 0.68),
                        "action_proposee": "verifier puis ranger l information"},
                 dict(options, consequence=options.get("consequence") or {
                     "description": "information recue, pas vecue directement",
                     "reussite": 0.6}))


def rever(etat, options=None):
    assurer_etat(etat)
    candidats = [s for s in etat["souvenirs"]
                 if s["source"] in ("vecu", "information-recue")]
    if not candidats:
        candidats = list(etat["souvenirs"])
    choisis = []
    if candidats:
        i = int(_aleatoire_deterministe(etat, "reve-a") * len(candidats)) \
            % len(candidats)
        choisis.append(candidats[i])
        if len(candidats) > 1:
            j = int(_aleatoire_deterministe(etat, "reve-b")
                    * len(candidats)) % len(candidats)
            if j == i:
                j = (j + 1) % len(candidats)
            choisis.append(candidats[j])
    histoire = ("Je revais a partir de mon vecu : "
                + " Puis, dans le reve, ".join(
                    s["resume"] for s in choisis) + "."
                if choisis else
                "Je revais d un lieu calme, sans souvenir assez consolide.")
    cycle = vivre(etat, {"texte": histoire, "source": "reve",
                         "confiance": 0.42,
                         "action_proposee":
                             "observer le reve sans le confondre avec le vecu"},
                  dict(options or {}, consequence={
                      "description": "reve marque comme reve, rappel partiel",
                      "reussite": 0.55}))
    reve = {"id": "reve-%d" % (len(etat["sommeil"]["reves"]) + 1),
            "histoire": histoire, "source": "reve",
            "souvenirs_sources": [s["id"] for s in choisis],
            "jour": etat["temps"]["jour"],
            "rappel": histoire[:max(40, int(len(histoire) * 0.55))] + "..."}
    etat["sommeil"]["dernier_reve"] = reve
    etat["sommeil"]["reves"].append(reve)
    del etat["sommeil"]["reves"][:-50]
    return {"reve": reve, "cycle": cycle}


def consolider(etat, options=None):
    assurer_etat(etat)
    etat["sommeil"]["consolidations"] += 1
    promus = attenues = 0
    for s in etat["souvenirs"]:
        if s.get("niveau", 1) >= 10:
            continue
        age = etat["temps"]["jour"] - s.get("dernier_rappel_jour",
                                            s.get("cree_jour", 0))
        if len(s.get("jours_repenses") or []) >= 3 and age <= 2:
            s["niveau"] = _clamp(s["niveau"] + 0.08, 0, 10)
            promus += 1
        elif age > 7:
            s["niveau"] = _clamp(s["niveau"] - min(0.35, age / 120), 0, 10)
            attenues += 1
        appliquer_regle_tag(s)
    _journaliser(etat, "adaptation",
                 "consolidation promus=%d attenues=%d" % (promus, attenues))
    return {"promus": promus, "attenues": attenues,
            "consolidations": etat["sommeil"]["consolidations"]}


def avancer_temps(etat, duree, options=None):
    """Rattrapage : jours entiers = sommeil + rêve + consolidation par jour."""
    assurer_etat(etat)
    options = options or {}
    if isinstance(duree, (int, float)):
        jours = float(duree)
    elif isinstance(duree, dict):
        jours = float(duree.get("jours") or 0) \
            + float(duree.get("minutes") or 0) / 1440.0
    else:
        jours = 0.0
    jours = max(0.0, jours)
    jours_entiers = int(math.floor(jours))
    fraction = jours - jours_entiers
    reves, consolidations = [], []

    def avancer(part):
        etat["temps"]["jour"] += part
        etat["temps"]["jours_vecus"] += part
        etat["temps"]["age_annees"] = _arrondir(
            etat["description"]["age"]
            + etat["temps"]["jours_vecus"] / 365.25)
        etat["temps"]["stade"] = _stade(etat["temps"]["age_annees"])
        for nom in EMOTIONS:
            demi = DEMI_VIES_JOURS.get(nom, 1.2)
            e = etat["emotions"][nom]
            e["intensite"] = _arrondir(
                e["intensite"] * math.pow(0.5, part / demi), 3)
        for motif in etat["motifs"]:
            etat["motifs"][motif] = _arrondir(_clamp(
                etat["motifs"][motif]
                + (18 - etat["motifs"][motif]) * min(1, part * 0.22),
                0, 100), 3)
        avant = etat["culpabilite"]["valeur"]
        etat["culpabilite"]["valeur"] = _arrondir(_clamp(
            avant * math.pow(0.5, part / 7.0), 0, 100), 3)
        if avant > etat["culpabilite"]["valeur"]:
            etat["culpabilite"]["derniere_baisse_jour"] = etat["temps"]["jour"]
        etat["corps"]["faim"] = _clamp(etat["corps"]["faim"] + part * 18,
                                       0, 100)
        etat["corps"]["fatigue"] = _clamp(
            etat["corps"]["fatigue"] + part * 22, 0, 100)
        etat["corps"]["energie"] = _clamp(
            etat["corps"]["energie"] - part * 12, 0, 100)
        for cle_sens, cle_corps in (("faim", "faim"),
                                    ("fatigue", "fatigue"),
                                    ("energie-glycemie", "energie")):
            sens = etat["corps"]["capteurs"][cle_sens]
            sens["intensite"] = _clamp(
                etat["corps"][cle_corps] / 100.0, 0, 1)
            if _est_nombre(sens.get("valeur")):
                sens["valeur"] = sens["intensite"]
        _recalculer_objectifs_sensoriels(etat)
        for s in etat["souvenirs"]:
            if s.get("niveau", 1) >= 10:
                continue
            age = etat["temps"]["jour"] - s.get(
                "dernier_rappel_jour", s.get("cree_jour", 0))
            if age > 1:
                s["niveau"] = _clamp(
                    s["niveau"] - part / (8 + s["niveau"] * 9), 0, 10)
            appliquer_regle_tag(s)
        for actif in etat["avatar_petit_cerveau"]["etats_actifs"].values():
            actif["charge"] = _clamp(actif["charge"] - part * 9, 0, 100)
        if part >= 0.99:
            etat["sommeil"]["dort"] = True
            etat["sommeil"]["minutes_aujourdhui"] = 480
            consolidations.append(consolider(etat, options))
            reves.append(rever(etat, options)["reve"])
            etat["sommeil"]["dort"] = False
            etat["corps"]["fatigue"] = _clamp(
                etat["corps"]["fatigue"] - 55, 0, 100)
            etat["corps"]["energie"] = _clamp(
                etat["corps"]["energie"] + 38, 0, 100)

    for _ in range(jours_entiers):
        avancer(1.0)
    if fraction > 0:
        avancer(fraction)
    etat["temps"]["minute"] = int(
        (etat["temps"]["minute"] + jours * 1440) % 1440)
    _journaliser(etat, "adaptation",
                 "%s jour(s) simules, sommeil et consolidation inclus" % jours)
    return {"jours": jours, "reves": reves,
            "consolidations": consolidations,
            "culpabilite": copy.deepcopy(etat["culpabilite"]),
            "temps": copy.deepcopy(etat["temps"])}


def reparer_culpabilite(etat, action, options=None):
    assurer_etat(etat)
    avant = etat["culpabilite"]["valeur"]
    cycle = vivre(etat, {"texte": "Reparation : " + _texte(action),
                         "source": "vecu", "action_proposee": action},
                  dict(options or {}, consequence={
                      "description": "reparation accomplie et consequence "
                                     "observee", "reussite": 0.82}))
    return {"avant": avant, "apres": etat["culpabilite"]["valeur"],
            "baisse": _arrondir(avant - etat["culpabilite"]["valeur"], 3),
            "cycle": cycle}


def repondre(etat, message, options=None):
    assurer_etat(etat)
    norm = normaliser(message)
    preparation = preparer_experience(
        etat, {"texte": message, "source": "vecu",
               "action_proposee": "repondre"}, options)
    if re.search(r"qui es tu|ton nom|comment tu t appelles", norm):
        reponse = "Je suis %s." % etat["description"]["nom"]
    elif re.search(r"quel age|ton age", norm):
        reponse = "J ai %d ans." % int(etat["temps"]["age_annees"])
    else:
        rappels = chercher_souvenirs(etat, message,
                                     {"source": "vecu", "limite": 1})
        if re.search(r"souviens|vecu|passe|hier", norm):
            reponse = ("Je me souviens de ceci, que j ai vecu : "
                       + rappels[0]["souvenir"]["resume"] if rappels else
                       "Je n ai pas de souvenir vecu de cela ; je ne vais "
                       "pas l inventer.")
        elif rappels and rappels[0]["similarite"] >= 0.35:
            reponse = ("Cela me rappelle ce que j ai vecu : %s Mon objectif "
                       "actuel est %s."
                       % (rappels[0]["souvenir"]["resume"],
                          preparation["objectifs"]["retenu"]["texte"]))
        else:
            reponse = ("Je te lis. Mon ressenti dominant est %s, et mon "
                       "objectif actuel est %s."
                       % (preparation["reaction"]["emotion"],
                          preparation["objectifs"]["retenu"]["texte"]))
    cycle = accomplir_experience(
        etat, preparation, "repondre : " + reponse,
        {"description": "reponse envoyee", "reussite": 0.66}, options)
    return {"reponse": reponse, "cycle": cycle}


# ------------------------------------------------------- indicateurs/export

def indicateurs(etat):
    assurer_etat(etat)
    zones = etat["monde_interieur"]["zones"]
    charges = [zones[n]["charge"] for n in ("memoire", "projection", "miroir")]
    sources_distinctes = sum(
        1 for s in SOURCES
        if any(x["source"] == s for x in etat["souvenirs"]))
    return {
        "note": "Indicateurs fonctionnels observables seulement ; aucune "
                "preuve d experience subjective reelle, aucun pourcentage "
                "de vraie conscience.",
        "boucle": {"evenements": etat["compteur_evenements"],
                   "souvenirs": len(etat["souvenirs"]),
                   "etapes_journalisees": len(etat["journal"]),
                   "simultaneite_monde_virtuel":
                       etat["monde_interieur"]["simultane_au_vecu"]},
        "zones": {"charges": {n: zones[n]["charge"]
                              for n in ("memoire", "projection", "miroir")},
                  "differenciation": _arrondir(max(charges) - min(charges), 2)},
        "avatar": {
            "controle_par_conscient":
                etat["avatar_petit_cerveau"]["controle_par_conscient"],
            "interruptions_conscient":
                etat["avatar_petit_cerveau"]["interruptions_conscient"],
            "modulations_pendant_enregistrement":
                etat["avatar_petit_cerveau"][
                    "modulations_pendant_enregistrement"],
            "reconstructions":
                etat["avatar_petit_cerveau"]["reconstructions"]},
        "sources": {"distinctes": sources_distinctes,
                    "compteurs": copy.deepcopy(etat["sources"])},
        "apprentissage": {
            "experiences_trois_zones": sum(
                etat["apprentissage"][z]["experiences"]
                for z in ("conscient", "subconscient", "petit_cerveau")),
            "preferences": len(etat["apprentissage"]["preferences"])},
        "attention": {"capacite": etat["attention"]["capacite"],
                      "contenus_actuels": len(etat["attention"]["contenus"])},
        "predictions": {
            "total": len(etat["predictions"]),
            "verifiees": sum(1 for p in etat["predictions"]
                             if p["statut"] == "verifiee")},
        "sommeil": {"reves": len(etat["sommeil"]["reves"]),
                    "consolidations": etat["sommeil"]["consolidations"]},
        "culpabilite": copy.deepcopy(etat["culpabilite"]),
        "sens": dict(couverture_sens(etat),
                     objectifs_sensoriels=copy.deepcopy(
                         etat["corps"].get("objectifs_sensoriels") or []),
                     attribution_corps=etat["corps"].get(
                         "attribution_corps"),
                     deplacement_prudent=etat["corps"].get(
                         "deplacement_prudent")),
    }


def ablation(etat, mecanisme):
    copie = copy.deepcopy(etat)
    assurer_etat(copie)
    if mecanisme == "zones":
        for n in ("memoire", "projection", "miroir"):
            copie["monde_interieur"]["zones"][n]["charge"] = 50.0
    elif mecanisme == "avatar":
        copie["avatar_petit_cerveau"]["controle_par_conscient"] = False
        copie["avatar_petit_cerveau"]["modulations_pendant_enregistrement"] = 0
        copie["avatar_petit_cerveau"]["reconstructions"] = 0
    elif mecanisme == "sources":
        for s in copie["souvenirs"]:
            s["source"] = "vecu"
        copie["sources"] = {s: (len(copie["souvenirs"]) if s == "vecu" else 0)
                            for s in SOURCES}
    elif mecanisme == "apprentissage":
        for z in ("conscient", "subconscient", "petit_cerveau"):
            copie["apprentissage"][z]["experiences"] = 0
        copie["apprentissage"]["preferences"] = {}
    return indicateurs(copie)


def _canonique(valeur):
    return json.dumps(valeur, sort_keys=True, separators=(",", ":"),
                      ensure_ascii=False)


def etat_canonique(etat):
    return _canonique(etat)


def exporter_etat(etat):
    assurer_etat(etat)
    contenu = _canonique(etat)
    somme = hashlib.sha256(contenu.encode("utf-8")).hexdigest()
    return _canonique({"format": "boucle-fonctionnelle", "version": VERSION,
                       "somme_controle": somme, "etat": etat})


def importer_etat(texte_exporte):
    paquet = (json.loads(texte_exporte) if isinstance(texte_exporte, str)
              else copy.deepcopy(texte_exporte))
    if (not isinstance(paquet, dict)
            or paquet.get("format") != "boucle-fonctionnelle"
            or not isinstance(paquet.get("etat"), dict)):
        raise ValueError("format d etat inconnu")
    contenu = _canonique(paquet["etat"])
    somme = hashlib.sha256(contenu.encode("utf-8")).hexdigest()
    if somme != paquet.get("somme_controle"):
        raise ValueError("somme de controle invalide")
    return assurer_etat(copy.deepcopy(paquet["etat"]))


# ---------------------------------------------------------------- façade OO

class BoucleFonctionnelle:
    """Façade orientée objet : une instance = un état propre."""

    def __init__(self, description=None, options=None, etat=None):
        self.etat = assurer_etat(etat) if etat is not None else creer_etat(
            description, options)

    def vivre(self, evenement, options=None):
        return vivre(self.etat, evenement, options)

    def imaginer(self, texte_imagine, options=None):
        return imaginer(self.etat, texte_imagine, options)

    def recevoir_information(self, texte_info, options=None):
        return recevoir_information(self.etat, texte_info, options)

    def rever(self, options=None):
        return rever(self.etat, options)

    def avancer_temps(self, duree, options=None):
        return avancer_temps(self.etat, duree, options)

    def consolider(self, options=None):
        return consolider(self.etat, options)

    def controler_avatar(self, changement, options=None):
        return controler_avatar(self.etat, changement, options)

    def evaluer_morale(self, texte_action, options=None):
        return evaluer_morale(texte_action, options)

    def reparer_culpabilite(self, action, options=None):
        return reparer_culpabilite(self.etat, action, options)

    def chercher_souvenirs(self, requete, options=None):
        return chercher_souvenirs(self.etat, requete, options)

    def ajouter_prediction(self, cle, valeur_prevue, confiance=0.72):
        return ajouter_prediction(self.etat, cle, valeur_prevue, confiance)

    def repondre(self, message, options=None):
        return repondre(self.etat, message, options)

    def lire_sens(self, nom=None):
        return lire_sens(self.etat, nom)

    def ecrire_sens(self, nom, valeur=None, intensite=None, fiabilite=None,
                    seuil=None, adaptation=None, source="vecu", detail=None):
        return ecrire_sens(self.etat, nom, valeur, intensite, fiabilite,
                           seuil, adaptation, source, detail)

    def couverture_sens(self):
        return couverture_sens(self.etat)

    def indicateurs(self):
        return indicateurs(self.etat)

    def ablation(self, mecanisme):
        return ablation(self.etat, mecanisme)

    def exporter_etat(self):
        return exporter_etat(self.etat)

    @classmethod
    def importer_etat(cls, texte_exporte):
        return cls(etat=importer_etat(texte_exporte))


__all__ = [
    "VERSION", "SOURCES", "EMOTIONS", "REGLES_MORALES", "ETAPES_BOUCLE",
    "SENS_CANONIQUES", "CATEGORIES_SENS", "ALIAS_SENS_HERITE",
    "AGREGAT_INTEROCEPTION", "creer_capteurs_sens", "migrer_sens",
    "lire_sens", "ecrire_sens", "couverture_sens", "niveau_sens",
    "sens_percu", "intensite_effective_sens",
    "BoucleFonctionnelle", "creer_etat", "assurer_etat", "evaluer_morale",
    "percevoir", "preparer_experience", "accomplir_experience", "vivre",
    "imaginer", "recevoir_information", "rever", "chercher_souvenirs",
    "ajouter_prediction", "consolider", "avancer_temps", "controler_avatar",
    "reparer_culpabilite", "repondre", "indicateurs", "ablation",
    "ETATS_VIE", "assurer_vies", "etat_etre_pour", "maniere_etat",
    "classifier_information", "peut_acceder_information", "partager_information",
    "exporter_etat", "importer_etat", "etat_canonique", "concepts",
    "similarite", "normaliser", "source_normalisee", "appliquer_regle_tag",
]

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
