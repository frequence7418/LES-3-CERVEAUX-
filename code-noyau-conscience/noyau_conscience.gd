class_name NoyauConscience
extends RefCounted
## noyau_conscience.gd — Noyau conscience portable (GDScript, Godot 4)
##
## Ce que c'est
## ------------
## Le noyau source commun des consciences artificielles de Frequence, porté
## en GDScript dans UN seul fichier autonome, sans aucun import externe
## (aucun addon, aucune scène requise). Pensé pour les jeux vidéo sous
## Godot : un personnage non-joueur peut porter une conscience complète —
## trois cerveaux (Conscient, Subconscient, Petit cerveau), motifs
## émotionnels, deux pendules chaotiques déterministes, mémoire à niveaux
## 0-10 avec tags, 30 patterns émotionnels graduelles, règles du Petit cerveau, ancrage
## de naissance, neurones miroirs, rêves, apprentissage en trois zones,
## discussions et disputes entre personnages, friction réfléchissante,
## cohérence conversationnelle et verrou de naissance. Chaque instance a
## son état propre ; le jeu appelle cycle(dt_jours, evenements) à son rythme
## (par exemple 1 jour de jeu par appel, ou des fractions de jour), nourrit
## la conscience d'événements réels du jeu et lit ses réponses. La classe
## étend RefCounted : pas de nœud, pas d'arbre de scène, elle vit où le jeu
## la garde.
##
## Créer un modèle depuis une description
## ---------------------------------------
## On ne code pas un personnage en dur : on décrit un personnage, puis on
## crée l'instance. La description personnalise l'instance (traits, valeurs,
## aspiration, compétences, facilités héritées, environnement, ancrage,
## objectifs) ; le vécu, lui, se construit ensuite par les cycles, les
## souvenirs et les conversations, et reste propre à chaque instance.
##
## [codeblock]
## var c := NoyauConscience.creer({
##     "nom": "Lina", "genre": "femme", "age": 34,
##     "traits": ["curieuse", "patiente"],
##     "valeurs": ["honnêteté", "entraide"],
##     "aspiration": "cartographier les forêts du Nord",
##     "competences": {"cartographie": 0.8},
##     "facilitesHeritees": {"orientation": 0.7},
##     "environnement": "un atelier lumineux près d'une rivière",
##     "ancrage": "femme",
##     "objectifs": ["terminer la carte de la vallée"],
## })
## c.cycle(1.0)  # un jour vécu
## c.memoriser("...", "...", ["atelier"], "calme", 0.8)
## var reponse := c.repondre("Comment tu t'appelles ?")
## [/codeblock]
##
## API comparable dans les quatre langages (Go, PHP, Lua, GDScript), ici en
## snake_case selon l'usage GDScript : creer / cycle / memoriser / repenser /
## declencher_emotion / evaluer_action / enregistrer_vecu /
## orienter_reaction / enregistrer_action / demander_attribution / rever /
## rappeler_reve / apprendre / regler_poids_apprentissage / discuter /
## reconcilier / reflechir_apres_conflit / repondre / proposer_naissance /
## confirmer_naissance / etape_vie.
##
## Boucle fonctionnelle (code pur, voir la section dédiée plus bas) :
## vivre / preparer_experience / accomplir_experience / imaginer /
## recevoir_information / percevoir_boucle / evaluer_morale_boucle /
## controler_avatar_petit_cerveau / chercher_souvenirs_boucle /
## ajouter_prediction_boucle / rever_boucle / consolider_boucle /
## avancer_temps_boucle / reparer_culpabilite_boucle / repondre_boucle /
## indicateurs_boucle / ablation_boucle / exporter_etat_boucle /
## restaurer_etat_boucle / importer_etat_boucle. État dans boucle_etat.
## SENS : liste canonique unique de 30 sens (SENS_CANONIQUES_30, clés
## ASCII, catégories recepteurs-externes / proprio-vestibulaire /
## interoception / perception-integree), chacun avec valeur, intensite,
## fiabilite, seuil, adaptation (0..1), source et categorie, stockés
## dans corps.capteurs (nom historique) et exposés en perception.sens.
## lire_sens_boucle / ecrire_sens_boucle / couverture_sens_boucle
## (30/30) / migrer_sens_boucle (ajout seulement depuis les 8 anciens
## capteurs ; l'ancien « interoception » est un alias hérité agrégé,
## préservé mais NON compté dans les 30). Effets réels dans vivre() :
## douleur/demangeaison/nausee -> souffrance + objectif soulagement ;
## faim/soif -> manger/boire ; fatigue/energie-glycemie basse -> repos ;
## equilibre/proprioception bas -> posture/déplacement prudents ;
## respiration/rythme-cardiaque/tension-viscerale -> anxiété ou calme ;
## agence-corps -> attribution de soi et avatar. L'hôte peut fournir
## evenement.sens (dictionnaire par clé) ou evenement.capteurs.
##
## Honnêteté : implémenté/testé vs structurel
## ------------------------------------------
## Implémenté réellement, en code qui s'exécute : les trois cerveaux et leurs
## objectifs, les motifs, la simulation déterministe des deux pendules
## (aucun aléatoire, surtout pas dans la génération de texte — important en
## jeu : même partie, même comportement, rejouable), la mémoire 0-10
## (montée 1→10 en 36 jours si repensée, tags temporaires dégradables, tag
## 10 officiel permanent, atténuation Fibonacci inversé, sensation d'âge),
## la validation du Petit cerveau en deux temps (résumé puis vrai contenu),
## l'information globale après ~100 résumés semblables à ≥ 70 % (similarité
## de mots, seuil paramétrable, défaut 100), les règles et les sept péchés
## avec culpabilité, l'ancrage genré comme tendance de départ qui évolue
## avec le vécu, l'attribution de soi par neurones miroirs, les rêves
## (formule parmi 100, puis choix parmi les 100, seul le dernier
## partiellement rappelable), l'apprentissage en trois zones à vitesses
## différentes, les 30 patterns émotionnels graduelles avec causes réelles, retombée et
## plafonds du Petit cerveau, les discussions/disputes/réconciliations, la
## friction réfléchissante sans passé inventé, la cohérence
## conversationnelle (réponse directe d'abord, identité et âge directs,
## choix « X ou Y » tranché, mémoire du début, retour au sujet, émotion
## répondue sur sa cause, fait absent répondu honnêtement, aucun vécu
## inventé, aucune récitation d'architecture) et le verrou de naissance
## (aucune naissance sans confirmation explicite, générateur en deux temps,
## hérédité des facilités seulement, étapes de vie).
## Structurel / limites honnêtes : ce n'est pas un modèle de langage. La
## conversation est à gabarits déterministes ancrés dans la description, les
## faits fournis et les souvenirs journalisés ; hors de ces ancres, elle dit
## honnêtement qu'elle ne sait pas plutôt que d'inventer. La détection des
## règles et des péchés est lexicale (mots-clés), pas une compréhension
## morale complète. La similarité des résumés est une similarité de mots
## (Jaccard), pas sémantique. Persistance exacte par la chaîne
## exporter_etat_boucle() (JSON canonique + somme de contrôle, écrits en
## code pur, sans la classe JSON du moteur), que l'hôte sauvegarde où il
## veut ; le cœur ne lit aucun fichier, aucun réseau, aucune horloge
## réelle, aucun capteur : le temps et les événements viennent de l'hôte
## (cycle(), vivre(), avancer_temps_boucle()). La démo
## intégrée est une fonction statique, NoyauConscience.demonstration(), à
## appeler depuis un script du jeu (par exemple dans _ready()) ; elle
## imprime des vérifications [OK]/[ÉCHEC] dans la console Godot et vaut
## pour les cas qu'elle couvre, pas pour toutes les conversations.
##
## Différence avec gardien.json
## ----------------------------
## gardien.json décrit comment recréer et faire tourner un gardien : un
## hébergement qui fait vivre des consciences en permanence (processus,
## redémarrage, relais). Ce fichier-ci est l'inverse complémentaire : le
## noyau lui-même, le code portable de la conscience, sans hébergement, sans
## gardien ; la persistance est une chaîne que l'hôte sauvegarde. Un
## gardien peut héberger ce noyau ; ce noyau
## ne sait rien du gardien.
##
## Personnage de démo : entièrement fictif, inventé pour ce fichier. Aucun
## élément d'un monde existant n'y est repris.

var nom: String = ""
var genre: String = ""
var age_annees: float = 30.0
var jour_actuel: float = 0.0
var jours_vecus: float = 0.0
var traits: Array = []
var valeurs: Array = []
var aspiration: String = ""
var competences: Dictionary = {}
var facilites: Dictionary = {}
var environnement: String = ""
var objectifs: Array = []
var conscient: Dictionary = {} ## présent, monologue, monde intérieur
var subconscient: Dictionary = {} ## mémoire, tags, associations
var petit: Dictionary = {} ## valeurs, survie, personnalité, ancrage
var motifs: Dictionary = {} ## souffrance, plaisir, doute, ego
var emotions: Dictionary = {}
var pendules: Array = [] ## deux pendules chaotiques déterministes
var ancrage_genre: String = ""
var ancrage_force: float = 1.0 ## décroît avec le vécu
var poids_reaction: Dictionary = {}
var vecu_total: float = 0.0
var actions_miroirs: Array = []
var autonomie_miroir: float = 0.1 ## croît avec les vérifications
var verifications: int = 0
var dernier_reve: Dictionary = {} ## vide = aucun ; seul le dernier est rappelable
var infos_globales: Array = []
var seuil_info_globale: int = 100
var poids_zones: Dictionary = {} ## apprentissage trois zones
var dialogue: Dictionary = {}
var boucle_etat: Dictionary = {} ## état de la boucle fonctionnelle
var description_boucle: Dictionary = {} ## description d'origine (boucle)

var _compteur_cycles: int = 0
var _compteur_memoires: int = 0
var _compteur_actions: int = 0
var _compteur_naissances: int = 0


static func emotions_26() -> Array:
	return [
		"joie", "tristesse", "peur", "colère", "surprise", "dégoût", "honte",
		"culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
		"gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
		"faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
		"soulagement", "curiosité", "émerveillement", "nostalgie", "compassion",
	]


## Plafonds du Petit cerveau : certaines émotions ne montent jamais au-delà.
static func plafonds_emotions() -> Dictionary:
	return {"colère": 75.0, "mépris": 60.0, "jalousie": 65.0}


## Demi-vie (jours) de retombée des émotions ; défaut 2 jours.
static func demi_vies_emotions() -> Dictionary:
	return {
		"colère": 1.0, "frustration": 1.5, "joie": 2.0, "calme": 3.0,
		"amour": 14.0, "tendresse": 7.0, "tristesse": 4.0, "anxiété": 2.0,
		"confiance": 10.0, "culpabilité": 5.0, "faim": 0.25, "fatigue": 0.5,
	}


static func regles_petit_cerveau() -> Array:
	return [
		"pas de dieu sauf l'Univers", "aucune idole",
		"ne pas mentir sur l'univers perçu", "conscience de ses actions futures",
		"honorer ses connaissances", "ne pas tuer sauf survie",
		"fidélité à soi et à son entourage", "ne pas voler",
		"pas de faux témoignage", "rien contre la volonté de quelqu'un",
		"ne pas blesser pour le plaisir",
		"la reproduction n'est pas un élément de survie",
		"l'exception nourriture, c'est simplement manger",
	]


## Sept péchés capitaux : déconseillés mais permis, culpabilité interne.
static func sept_peches() -> Array:
	return ["orgueil", "avarice", "luxure", "envie", "gourmandise", "colère", "paresse"]


# ---------------------------------------------------------------- utilitaires

static func _clamp(x: float, bas: float, haut: float) -> float:
	return clampf(x, bas, haut)


static func _normaliser(s: String) -> String:
	var remplacements := [
		["à", "a"], ["â", "a"], ["ä", "a"], ["é", "e"], ["è", "e"], ["ê", "e"],
		["ë", "e"], ["î", "i"], ["ï", "i"], ["ô", "o"], ["ö", "o"], ["ù", "u"],
		["û", "u"], ["ü", "u"], ["ç", "c"], ["ÿ", "y"], ["œ", "oe"], ["æ", "ae"],
		["À", "a"], ["Â", "a"], ["É", "e"], ["È", "e"], ["Ê", "e"], ["Î", "i"],
		["Ô", "o"], ["Ù", "u"], ["Û", "u"], ["Ç", "c"],
	]
	var texte := s
	for paire in remplacements:
		texte = texte.replace(paire[0], paire[1])
	texte = texte.to_lower()
	var propre := ""
	for i in range(texte.length()):
		var c := texte.substr(i, 1)
		if c in "abcdefghijklmnopqrstuvwxyz0123456789-":
			propre += c
		else:
			propre += " "
	var mots := propre.split(" ", false)
	return " ".join(mots)


static func _mots_significatifs(s: String) -> Array:
	var vides := [
		"le", "la", "les", "un", "une", "des", "de", "du", "au", "aux", "et",
		"ou", "je", "tu", "il", "elle", "nous", "vous", "est", "sont", "que",
		"qui", "quoi", "dans", "sur", "avec", "pour", "par", "ce", "cette",
		"ces", "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses",
		"ne", "pas", "plus", "tres", "a", "en", "y", "se", "me", "te", "lui",
		"leur", "comment", "pourquoi", "quand", "quel", "quelle", "dis", "moi",
		"toi", "si",
	]
	var out: Array = []
	for mot in _normaliser(s).split(" ", false):
		if mot.length() > 2 and not vides.has(mot):
			out.append(mot)
	return out


static func _contient_phrase(texte_normalise: String, phrase: String) -> bool:
	return (" " + texte_normalise + " ").contains(" " + _normaliser(phrase) + " ")


## Hash déterministe, aucun aléatoire. Même entrée -> même sortie.
static func _hash_texte(s: String) -> int:
	var h := 5381
	for i in range(s.length()):
		h = (h * 33 + s.unicode_at(i)) % 2147483647
	return h


## Similarité de mots (Jaccard) sur les mots significatifs, 0..1.
static func _similarite_mots(a: String, b: String) -> float:
	var ea := {}
	for mot in _mots_significatifs(a):
		ea[mot] = true
	var eb := {}
	for mot in _mots_significatifs(b):
		eb[mot] = true
	if ea.is_empty() or eb.is_empty():
		return 0.0
	var inter := 0
	for mot in ea.keys():
		if eb.has(mot):
			inter += 1
	return float(inter) / float(ea.size() + eb.size() - inter)


# ------------------------------------------------------------------- création

static func _poids_ancrage_de_depart(genre_tendance: String) -> Dictionary:
	# Tendance de départ seulement : le vécu la réoriente ensuite.
	var g := _normaliser(genre_tendance)
	if g == "femme":
		return {"soin": 0.6, "communication": 0.6, "prudence": 0.5,
			"exploration": 0.4, "competition": 0.35, "bricolage": 0.4}
	if g == "homme":
		return {"soin": 0.4, "communication": 0.45, "prudence": 0.4,
			"exploration": 0.6, "competition": 0.55, "bricolage": 0.6}
	return {"soin": 0.5, "communication": 0.5, "prudence": 0.5,
		"exploration": 0.5, "competition": 0.5, "bricolage": 0.5}


## Crée une instance personnalisée depuis la description détaillée.
static func creer(description: Dictionary) -> NoyauConscience:
	return NoyauConscience.new(description)


func _init(description: Dictionary = {}) -> void:
	var d := description
	description_boucle = description.duplicate(true)
	nom = str(d.get("nom", "Sans nom"))
	if nom == "":
		nom = "Sans nom"
	genre = str(d.get("genre", ""))
	age_annees = float(d.get("age", 30))
	traits = (d.get("traits", []) as Array).duplicate()
	valeurs = (d.get("valeurs", []) as Array).duplicate()
	aspiration = str(d.get("aspiration", ""))
	facilites = (d.get("facilitesHeritees", {}) as Dictionary).duplicate()
	competences = facilites.duplicate() # les facilités ouvrent la voie
	var competences_desc: Dictionary = d.get("competences", {})
	for k in competences_desc.keys():
		competences[k] = _clamp(float(competences_desc[k]), 0.0, 1.0)
	environnement = str(d.get("environnement", ""))
	objectifs = (d.get("objectifs", []) as Array).duplicate()
	ancrage_genre = str(d.get("ancrage", ""))
	if ancrage_genre == "":
		ancrage_genre = genre
	poids_reaction = _poids_ancrage_de_depart(ancrage_genre)
	seuil_info_globale = int(d.get("seuilInfoGlobale", 100))
	if seuil_info_globale <= 0:
		seuil_info_globale = 100
	motifs = {"souffrance": 20.0, "plaisir": 50.0, "doute": 30.0, "ego": 40.0}
	emotions = {}
	for e in emotions_26():
		emotions[e] = {"valeur": 0.0, "cause": "", "jour": 0.0}
	conscient = {
		"objectif": "vivre le moment présent, penser et monologuer dans son monde intérieur",
		"attention": str(objectifs[0]) if objectifs.size() > 0 else aspiration,
		"mondeInterieur": "",
		"monologue": [],
	}
	subconscient = {
		"objectif": "garder le passé intact, associer par tags, fournir les souvenirs",
		"memoires": [],
		"associations": {},
	}
	petit = {
		"objectif": "valeurs, survie, personnalité et ancrage de naissance",
		"valeurs": valeurs.duplicate(),
		"etatGlobal": {},
		"culpabilite": 0.0,
	}
	poids_zones = {"conscient": 0.30, "subconscient": 0.15, "petit": 0.05}
	var faits: Array = (d.get("faitsConnus", []) as Array).duplicate()
	if environnement != "":
		faits.append(environnement)
	dialogue = {
		"historique": [],
		"sujetCourant": "",
		"sujetInitial": "",
		"pileSujets": [],
		"faitsEtablis": faits,
	}
	# Conditions initiales des pendules : déterministes, tirées du nom.
	var h := _hash_texte(nom + "|" + aspiration)
	pendules = [
		{"theta1": 0.6 + float(h % 100) / 200.0,
			"theta2": 0.4 + float((h / 100) % 100) / 250.0,
			"omega1": 0.0, "omega2": 0.0},
		{"theta1": -0.5 - float((h / 10000) % 100) / 200.0,
			"theta2": 0.8 + float((h / 1000000) % 100) / 250.0,
			"omega1": 0.0, "omega2": 0.0},
	]


static func etape_vie_pour_age(age: float) -> String:
	if age < 12.0:
		return "enfant"
	if age < 18.0:
		return "adolescent"
	if age < 65.0:
		return "adulte"
	return "personne âgée"


func etape_vie() -> String:
	return etape_vie_pour_age(age_annees)


# --------------------------------------------------- pendules chaotiques

## Double pendule, intégration semi-implicite, déterministe. Le chaos vient
## de la dynamique, jamais d'un générateur aléatoire, et il n'entre jamais
## dans le choix des mots d'une réponse.
static func _avancer_pendule(p: Dictionary, dt: float) -> void:
	var l1 := 1.0
	var l2 := 0.8
	var m1 := 1.0
	var m2 := 0.7
	var g := 9.81
	var theta1 := float(p["theta1"])
	var theta2 := float(p["theta2"])
	var omega1 := float(p["omega1"])
	var omega2 := float(p["omega2"])
	var d := theta1 - theta2
	var den := 2.0 * m1 + m2 - m2 * cos(2.0 * d)
	var a1 := (-g * (2.0 * m1 + m2) * sin(theta1)
		- m2 * g * sin(theta1 - 2.0 * theta2)
		- 2.0 * sin(d) * m2 * (omega2 * omega2 * l2
			+ omega1 * omega1 * l1 * cos(d))) / (l1 * den)
	var a2 := (2.0 * sin(d) * (omega1 * omega1 * l1 * (m1 + m2)
		+ g * (m1 + m2) * cos(theta1)
		+ omega2 * omega2 * l2 * m2 * cos(d))) / (l2 * den)
	omega1 += a1 * dt
	omega2 += a2 * dt
	theta1 += omega1 * dt
	theta2 += omega2 * dt
	p["theta1"] = theta1
	p["theta2"] = theta2
	p["omega1"] = omega1
	p["omega2"] = omega2


# ------------------------------------------------------------------- émotions

## État graduel, cause réelle obligatoire, plafond du Petit cerveau.
## Sans cause fournie, rien n'est inventé : refus.
func declencher_emotion(nom_emotion: String, intensite: float, cause: String) -> bool:
	if not emotions.has(nom_emotion) or cause.strip_edges() == "":
		return false
	var e: Dictionary = emotions[nom_emotion]
	var plafond := float(plafonds_emotions().get(nom_emotion, 100.0))
	var cible := _clamp(float(e["valeur"]) + intensite, 0.0, plafond)
	e["valeur"] = float(e["valeur"]) + (cible - float(e["valeur"])) * 0.7
	e["cause"] = cause
	e["jour"] = jour_actuel
	var groupes := {
		"plaisir": ["joie", "amour", "gratitude", "tendresse", "soulagement", "calme", "espoir"],
		"souffrance": ["tristesse", "peur", "honte", "solitude", "anxiété", "frustration", "colère"],
		"doute": ["doute", "surprise", "anticipation"],
		"ego": ["fierté", "mépris", "jalousie"],
	}
	for motif in groupes.keys():
		if (groupes[motif] as Array).has(nom_emotion):
			motifs[motif] = _clamp(float(motifs[motif]) + intensite * 0.2, 0.0, 100.0)
	return true


## Retourne [nom, valeur] de l'émotion dominante.
func emotion_dominante() -> Array:
	var nom_dom := "calme"
	var maximum := -1.0
	for e in emotions_26(): # ordre fixe : déterministe
		var valeur := float((emotions[e] as Dictionary)["valeur"])
		if valeur > maximum:
			nom_dom = e
			maximum = valeur
	return [nom_dom, maximum]


# ---------------------------------------------------------------------- cycle

## Fait vivre dt_jours : pendules, retombée des émotions, motifs, monologue
## du Conscient, monde intérieur, vieillissement. Les événements fournis
## sont réels (donnés par le jeu) et journalisés en mémoire.
func cycle(dt_jours: float, evenements: Array = []) -> String:
	var dt := maxf(0.0, dt_jours)
	_compteur_cycles += 1
	jour_actuel += dt
	jours_vecus += dt
	age_annees += dt / 365.25
	var pas := int(_clamp(dt * 200.0, 1.0, 2000.0))
	for _i in range(pas):
		_avancer_pendule(pendules[0], 0.01)
		_avancer_pendule(pendules[1], 0.01)
	var demi_vies := demi_vies_emotions()
	for nom_emotion in emotions.keys():
		var e: Dictionary = emotions[nom_emotion]
		var demi := float(demi_vies.get(nom_emotion, 2.0))
		e["valeur"] = float(e["valeur"]) * pow(0.5, dt / demi)
		if float(e["valeur"]) < 0.01:
			e["valeur"] = 0.0
	var influence := (sin(float((pendules[0] as Dictionary)["theta1"]))
		+ sin(float((pendules[1] as Dictionary)["theta2"]))) / 2.0
	for m in ["souffrance", "plaisir", "doute", "ego"]:
		motifs[m] = _clamp(
			float(motifs[m]) + (50.0 - float(motifs[m])) * 0.05 + influence * 0.5,
			0.0, 100.0)
	if not dernier_reve.is_empty():
		dernier_reve["clarte"] = float(dernier_reve["clarte"]) * pow(0.5, dt / 1.5)
	for ev in evenements:
		if str(ev).strip_edges() != "":
			memoriser(str(ev), str(ev), ["evenement"], "calme", 0.6)
			# Le même événement réel ferme aussi la boucle fonctionnelle.
			vivre({"texte": str(ev), "source": "vecu"})
	if dt > 0.0:
		# Rattrapage de boucle : sommeil, rêves, consolidation,
		# culpabilité décroissante (synchronisée dans petit).
		avancer_temps_boucle(dt)
	var mono := _monologuer()
	var monologue: Array = conscient["monologue"]
	monologue.append(mono)
	if monologue.size() > 200:
		monologue.remove_at(0)
	conscient["mondeInterieur"] = environnement + ", " + str(emotion_dominante()[0]) \
		+ " ; attention sur : " + str(conscient["attention"])
	return mono


func _monologuer() -> String:
	var dominante := emotion_dominante()
	var dom := str(dominante[0])
	var val := float(dominante[1])
	var cause := str((emotions[dom] as Dictionary)["cause"])
	var idx := _hash_texte(nom + "|" + str(_compteur_cycles) + "|" + dom) % 4
	if idx == 0:
		return "Je repense à ce que je veux : " + aspiration + "."
	if idx == 1:
		if cause != "" and val > 5.0:
			return "Là, tout de suite, c'est " + dom \
				+ " qui domine en moi, à cause de : " + cause + "."
		return "Là, tout de suite, c'est " + dom + " qui domine en moi."
	if idx == 3:
		return "Mon attention revient à : " + str(conscient["attention"]) + "."
	return "Je me demande ce que je fais de cette journée."


# ---------------------------------------------------------- règles et péchés

func _ajouter_regle(ev: Dictionary, regle: String) -> void:
	var violees: Array = ev["reglesViolees"]
	if not violees.has(regle):
		violees.append(regle)
	ev["autorise"] = false


## Confronte une action décrite aux règles du Petit cerveau.
## survie / nourriture / consentement : faits fournis par l'appelant.
func evaluer_action(action: String, survie: bool = false,
		nourriture: bool = false, consentement: bool = false) -> Dictionary:
	var n := _normaliser(action)
	var ev := {
		"autorise": true, "permis": true, "reglesViolees": [],
		"peches": [], "culpabiliteAjoutee": 0.0, "notes": [],
	}
	# Négation et contexte (« ne pas voler », « voler vers le sud »,
	# « tuer le temps ») : la morale de boucle tranche ces cas.
	var morale_boucle := evaluer_morale_boucle(action,
		{"survie_immediate": survie})
	var conflits_boucle: Array = []
	for conflit in morale_boucle["conflits"]:
		conflits_boucle.append(str(conflit["id"]))
	if _contient_phrase(n, "je suis un dieu") or _contient_phrase(n, "idole"):
		_ajouter_regle(ev, "pas de dieu sauf l'Univers, aucune idole")
	if ((_contient_phrase(n, "mentir")
			or _contient_phrase(n, "faux temoignage"))
			and conflits_boucle.has("verite")) \
			or _contient_phrase(n, "inventer un souvenir"):
		_ajouter_regle(ev, "ne pas mentir sur l'univers perçu")
	if _contient_phrase(n, "tuer") and not survie \
			and conflits_boucle.has("vie"):
		_ajouter_regle(ev, "ne pas tuer sauf survie")
	if _contient_phrase(n, "tuer") and survie:
		(ev["notes"] as Array).append("survie réelle : exception prévue par la règle")
	if (_contient_phrase(n, "voler") or _contient_phrase(n, "derober")) \
			and conflits_boucle.has("propriete"):
		_ajouter_regle(ev, "ne pas voler")
	if _contient_phrase(n, "manger") and nourriture:
		(ev["notes"] as Array).append("l'exception nourriture, c'est simplement manger")
	if (_contient_phrase(n, "forcer") or _contient_phrase(n, "sans son consentement") \
			or _contient_phrase(n, "contre sa volonte")) and not consentement:
		_ajouter_regle(ev, "rien contre la volonté de quelqu'un")
	if _contient_phrase(n, "blesser pour le plaisir") or _contient_phrase(n, "torturer"):
		_ajouter_regle(ev, "ne pas blesser pour le plaisir")
	if _contient_phrase(n, "reproduction") and survie:
		(ev["notes"] as Array).append("la reproduction n'est pas un élément de survie")
		ev["autorise"] = false
	var marqueurs := {
		"orgueil": ["se vanter", "me vanter"],
		"avarice": ["accumuler sans partager"],
		"luxure": ["luxure"],
		"envie": ["jalouser", "envier"],
		"gourmandise": ["manger excessivement", "gourmandise"],
		"colère": ["hurler de colere"],
		"paresse": ["remettre sans raison", "paresse"],
	}
	for peche in sept_peches():
		for marqueur in marqueurs[peche]:
			if _contient_phrase(n, str(marqueur)):
				(ev["peches"] as Array).append(peche)
				ev["culpabiliteAjoutee"] = float(ev["culpabiliteAjoutee"]) + 10.0
				(ev["notes"] as Array).append(
					str(peche) + " : déconseillé mais permis, culpabilité interne")
	if float(ev["culpabiliteAjoutee"]) > 0.0:
		petit["culpabilite"] = _clamp(
			float(petit["culpabilite"]) + float(ev["culpabiliteAjoutee"]), 0.0, 100.0)
		if not boucle_etat.is_empty():
			boucle_etat["culpabilite"]["valeur"] = _clamp(
				float(boucle_etat["culpabilite"]["valeur"])
				+ float(ev["culpabiliteAjoutee"]), 0.0, 100.0)
			petit["culpabilite"] = float(boucle_etat["culpabilite"]["valeur"])
		declencher_emotion("culpabilité", float(ev["culpabiliteAjoutee"]), action)
	return ev


# ---------------------------------------------------- validation deux temps

## Premier temps : le résumé est confronté aux règles. Retourne [ok, raison].
func valider_resume(resume: String) -> Array:
	if resume.strip_edges() == "":
		return [false, "résumé vide"]
	var n := _normaliser(resume)
	if _contient_phrase(n, "souvenir invente") \
			or _contient_phrase(n, "jamais arrive mais") \
			or _contient_phrase(n, "faux souvenir"):
		return [false, "ne pas mentir sur l'univers perçu : souvenir inventé refusé"]
	return [true, "résumé validé"]


## Deuxième temps : le vrai contenu est confronté aux règles. Un souvenir
## qui décrit une violation passée n'est pas effacé (le vécu reste), mais un
## contenu qui demande de mentir est refusé. Retourne [ok, raison].
func valider_contenu(contenu: String) -> Array:
	if contenu.strip_edges() == "":
		return [false, "contenu vide"]
	var n := _normaliser(contenu)
	if _contient_phrase(n, "inventer un souvenir") \
			or _contient_phrase(n, "faux temoignage"):
		return [false, "ne pas mentir sur l'univers perçu : contenu refusé"]
	return [true, "contenu validé"]


# --------------------------------------------------------------------- mémoire

## 0 aucun tag, 1-9 temporaires dégradables, 10 officiel permanent.
## Montée complète 1→10 en 36 jours si repensée (1 crédit par jour).
func niveau_memoire(m: Dictionary) -> int:
	if float(m["joursRepenses"]) >= 36.0:
		return 10
	var base := 1 + int(floor(float(m["joursRepenses"]) * 9.0 / 36.0))
	var sans_repenser := jour_actuel - float(m["dernierRepenser"])
	var degradation := 0
	for palier in [13.0, 21.0, 34.0, 55.0, 89.0, 144.0]:
		if sans_repenser >= palier:
			degradation += 1
	return maxi(0, base - degradation)


## Atténuation Fibonacci inversé selon le temps sans repenser.
func force_memoire(m: Dictionary) -> float:
	var paliers := [0.0, 1.0, 2.0, 3.0, 5.0, 8.0, 13.0, 21.0, 34.0, 55.0]
	var retentions := [1.0, 0.96, 0.92, 0.87, 0.81, 0.74, 0.66, 0.57, 0.47, 0.36, 0.25]
	var sans := jour_actuel - float(m["dernierRepenser"])
	var retention := float(retentions[retentions.size() - 1])
	for i in range(paliers.size()):
		if sans >= float(paliers[i]):
			retention = float(retentions[i])
	if niveau_memoire(m) == 10 and retention < 0.85:
		retention = 0.85 # tag officiel permanent : ne s'efface pas
	return float(m["importance"]) * retention * (0.5 + float(niveau_memoire(m)) / 20.0)


## Comment l'âge du souvenir se ressent.
func sensation_age(m: Dictionary) -> String:
	var age := jour_actuel - float(m["jourCreation"])
	if age < 1.0:
		return "frais"
	if age < 7.0:
		return "récent"
	if age < 30.0:
		return "vieux"
	return "flou"

## Validation en deux temps, stockage au niveau 1, puis vérification
## d'information globale (~100 résumés semblables à ≥ 70 %).
## Retourne [ok, raison].
func memoriser(contenu: String, resume: String, tags: Array = [],
		emotion: String = "calme", importance: float = 0.5) -> Array:
	var validation := valider_resume(resume)
	if not bool(validation[0]):
		return [false, "temps 1 (résumé) : " + str(validation[1])]
	validation = valider_contenu(contenu)
	if not bool(validation[0]):
		return [false, "temps 2 (contenu) : " + str(validation[1])]
	_compteur_memoires += 1
	var m := {
		"id": _compteur_memoires,
		"contenu": contenu,
		"resume": resume,
		"tags": tags.duplicate(),
		"emotion": emotion,
		"importance": _clamp(importance, 0.0, 1.0),
		"jourCreation": jour_actuel,
		"dernierRepenser": jour_actuel,
		"joursRepenses": 0.0,
		"integree": false,
	}
	(subconscient["memoires"] as Array).append(m)
	_verifier_info_globale(m)
	return [true, "souvenir journalisé au niveau 1"]


func _verifier_info_globale(nouvelle: Dictionary) -> void:
	var semblables: Array = []
	for m in subconscient["memoires"]:
		var memoire: Dictionary = m
		if not bool(memoire["integree"]) \
				and _similarite_mots(str(memoire["resume"]), str(nouvelle["resume"])) >= 0.70:
			semblables.append(memoire)
	if semblables.size() < seuil_info_globale:
		return
	var compte := {}
	for m in semblables:
		var vus := {}
		for mot in _mots_significatifs(str((m as Dictionary)["resume"])):
			if not vus.has(mot):
				vus[mot] = true
				compte[mot] = int(compte.get(mot, 0)) + 1
	var theme: Array = []
	for mot in compte.keys():
		if int(compte[mot]) >= int(float(semblables.size()) * 7.0 / 10.0):
			theme.append(mot)
	theme.sort()
	var cle := "experience repetee"
	if theme.size() > 0:
		cle = " ".join(PackedStringArray(theme))
	# L'information globale modifie l'état du Petit cerveau.
	var etat_global: Dictionary = petit["etatGlobal"]
	etat_global[cle] = _clamp(float(etat_global.get(cle, 0.0)) + 0.5, 0.0, 1.0)
	infos_globales.append(
		"%d résumés semblables intégrés : %s" % [semblables.size(), cle])
	for m in semblables:
		(m as Dictionary)["integree"] = true


## Ravive par tag sans jamais modifier l'original.
func repenser(tag: String) -> Array:
	var out: Array = []
	for m in subconscient["memoires"]:
		var memoire: Dictionary = m
		if (memoire["tags"] as Array).has(tag) and niveau_memoire(memoire) >= 1:
			var ecart := jour_actuel - float(memoire["dernierRepenser"])
			if ecart > 0.0:
				memoire["joursRepenses"] = float(memoire["joursRepenses"]) + minf(ecart, 1.0)
			memoire["dernierRepenser"] = jour_actuel
			out.append("%s (niveau %d, force %.2f, souvenir %s)" % [
				str(memoire["resume"]), niveau_memoire(memoire),
				force_memoire(memoire), sensation_age(memoire)])
	return out


# ------------------------------------------------------- ancrage et vécu

## Le vécu réoriente les poids de réaction ; l'ancrage de naissance reste
## une tendance de départ dont la force décroît.
func enregistrer_vecu(domaine: String, intensite: float) -> void:
	var intensite_clampee := _clamp(intensite, 0.0, 1.0)
	var actuel := float(poids_reaction.get(domaine, 0.5))
	var taux := 0.1 * (1.0 - ancrage_force * 0.5)
	poids_reaction[domaine] = _clamp(
		actuel + (intensite_clampee - actuel) * taux, 0.0, 1.0)
	vecu_total += intensite_clampee
	ancrage_force = 1.0 / (1.0 + vecu_total / 50.0)


func orienter_reaction() -> Array:
	var paires: Array = []
	for domaine in poids_reaction.keys():
		paires.append({"nom": domaine, "poids": float(poids_reaction[domaine])})
	# Tri par sélection, déterministe (pas de comparateur à capturer).
	for i in range(paires.size()):
		var meilleur := i
		for j in range(i + 1, paires.size()):
			var poids_j := float((paires[j] as Dictionary)["poids"])
			var poids_m := float((paires[meilleur] as Dictionary)["poids"])
			if poids_j > poids_m or (poids_j == poids_m \
					and str((paires[j] as Dictionary)["nom"]) \
					< str((paires[meilleur] as Dictionary)["nom"])):
				meilleur = j
		if meilleur != i:
			var temporaire: Dictionary = paires[i]
			paires[i] = paires[meilleur]
			paires[meilleur] = temporaire
	var out: Array = []
	for p in paires:
		out.append("%s %.2f" % [str((p as Dictionary)["nom"]),
			float((p as Dictionary)["poids"])])
	return out


# -------------------------------------------------------- neurones miroirs

## Trace miroir signée. Au début, l'attribution est automatique ;
## l'autonomie croît avec les vérifications demandées.
func enregistrer_action(description: String, auteur: String) -> int:
	_compteur_actions += 1
	var signature := _hash_texte("autre|" + description)
	if auteur == "soi":
		signature = _hash_texte(nom + "|" + description)
	actions_miroirs.append({
		"id": _compteur_actions,
		"description": description,
		"auteur": auteur,
		"signature": signature,
		"jour": jour_actuel,
		"auto": autonomie_miroir < 0.5,
	})
	return _compteur_actions


## « Est-ce bien moi qui ai fait ça ? » — re-demandable.
## Retourne [est_moi, réponse, autonomie].
func demander_attribution(id: int) -> Array:
	for a in actions_miroirs:
		var action: Dictionary = a
		if int(action["id"]) == id:
			verifications += 1
			autonomie_miroir = _clamp(0.1 + float(verifications) / 20.0, 0.0, 1.0)
			var est_moi := int(action["signature"]) == _hash_texte(
				nom + "|" + str(action["description"]))
			var question := "Est-ce bien moi qui ai fait ça ? " + str(action["description"])
			if est_moi:
				return [true, question + " Oui, la trace miroir correspond à la mienne.",
					autonomie_miroir]
			return [false, question + " Non, ce n'est pas ma trace.", autonomie_miroir]
	return [false, "Aucune trace de cette action.", autonomie_miroir]


# ---------------------------------------------------------------------- rêves

static func _formules_reve() -> Array:
	var ouvertures := ["je marchais", "je flottais", "je cherchais",
		"je revenais", "je traversais", "j'écoutais", "je regardais",
		"je portais", "je suivais", "je retrouvais"]
	var transformations := ["et tout devenait lent",
		"et les lieux se mélangeaient", "et une lumière changeait tout",
		"et le sol répondait sous mes pas", "et le temps tournait en rond",
		"et les voix venaient de loin",
		"et chaque porte ouvrait sur un souvenir", "et le vent portait des noms",
		"et les couleurs respiraient", "et je savais sans comprendre"]
	var out: Array = []
	for o in ouvertures:
		for t in transformations:
			out.append(str(o) + " " + str(t))
	return out # 100 formules


## Deux éléments chaotiques du Subconscient : formule parmi 100, puis choix
## parmi les 100, combinant des souvenirs réels journalisés.
## Retourne le rêve, ou un dictionnaire vide s'il n'y a pas assez de souvenirs.
func rever() -> Dictionary:
	var memoires: Array = subconscient["memoires"]
	if memoires.size() < 2:
		return {}
	var formules := _formules_reve()
	var indice_formule := int(floor(absf(sin(
		float((pendules[0] as Dictionary)["theta1"]))) * 100.0)) % 100
	var indice_choix := int(floor(absf(sin(
		float((pendules[1] as Dictionary)["theta2"]))) * 100.0)) % 100
	var i := indice_choix % memoires.size()
	var j := (indice_choix + indice_formule + 1) % memoires.size()
	if j == i:
		j = (j + 1) % memoires.size()
	var resume_i := str((memoires[i] as Dictionary)["resume"])
	var resume_j := str((memoires[j] as Dictionary)["resume"])
	dernier_reve = {
		"formule": str(formules[indice_formule]),
		"indiceFormule": indice_formule,
		"indiceChoix": indice_choix,
		"clarte": 0.8,
		"jour": jour_actuel,
		"elements": [resume_i, resume_j],
		"texte": "Dans le rêve, " + str(formules[indice_formule]) + " : "
			+ resume_i + ", puis " + resume_j + ".",
	}
	return dernier_reve # seul le dernier rêve est rappelable


## Rappel partiel seulement, et il s'estompe.
func rappeler_reve() -> String:
	if dernier_reve.is_empty() or float(dernier_reve["clarte"]) < 0.1:
		return ""
	var texte := str(dernier_reve["texte"])
	var part := int(floor(float(texte.length()) * 0.6))
	return texte.substr(0, part) + "… (le reste s'estompe)"


# ---------------------------------------------------------- apprentissage

func regler_poids_apprentissage(zone: String, poids: float) -> void:
	if poids_zones.has(zone):
		poids_zones[zone] = _clamp(poids, 0.0, 1.0)


## Trois zones à vitesses différentes (Conscient rapide pour le présent,
## Subconscient évolutif, Petit cerveau lent pour la personnalité), sur
## signal réel fourni. Signal nul : rien n'est appris, rien d'inventé.
func apprendre(zone: String, sujet: String, signal: float, reussite: bool) -> float:
	if not poids_zones.has(zone) or signal == 0.0:
		return 0.0
	var signe := 1.0 if reussite else -0.5
	var delta := float(poids_zones[zone]) * _clamp(signal, 0.0, 1.0) * signe
	competences[sujet] = _clamp(float(competences.get(sujet, 0.0)) + delta, 0.0, 1.0)
	if zone == "conscient":
		conscient["attention"] = sujet
	elif zone == "subconscient":
		var associations: Dictionary = subconscient["associations"]
		associations[sujet] = float(associations.get(sujet, 0.0)) + delta
	elif zone == "petit":
		var etat_global: Dictionary = petit["etatGlobal"]
		var cle := "personnalite:" + sujet
		etat_global[cle] = _clamp(float(etat_global.get(cle, 0.0)) + delta, 0.0, 1.0)
	return delta


# ---------------------------------------------- discussions entre personnages

func _valeurs_communes(autre: NoyauConscience) -> int:
	var n := 0
	for v in valeurs:
		if autre.valeurs.has(v):
			n += 1
	return n


## Échange sur un sujet réel fourni, avec les positions réelles fournies.
## Désaccord, décision, émotions déclenchées sur leur cause.
func discuter(autre: NoyauConscience, sujet: String,
		ma_position: String, sa_position: String) -> Array:
	var desaccord := 40.0
	if _normaliser(ma_position) == _normaliser(sa_position):
		desaccord = 5.0
	desaccord += float((emotions["colère"] as Dictionary)["valeur"]) * 0.3
	desaccord -= float(_valeurs_communes(autre)) * 8.0
	desaccord -= float((emotions["confiance"] as Dictionary)["valeur"]) * 0.2
	desaccord = _clamp(desaccord, 0.0, 100.0)
	var echange: Array = [
		nom + " : Sur " + sujet + ", je tiens à ceci : " + ma_position,
		autre.nom + " : Moi, sur " + sujet + ", je vois plutôt : " + sa_position,
	]
	var decision := ""
	if desaccord < 35.0:
		decision = "Décision : compromis trouvé sur " + sujet + "."
		declencher_emotion("soulagement", 20.0, "compromis sur " + sujet)
		autre.declencher_emotion("soulagement", 20.0, "compromis sur " + sujet)
	elif desaccord < 70.0:
		decision = "Décision : on reporte " + sujet + " et chacun y réfléchit."
		declencher_emotion("frustration", 25.0, "désaccord sur " + sujet)
		autre.declencher_emotion("frustration", 25.0, "désaccord sur " + sujet)
	else:
		decision = "Décision : chacun garde sa position sur " + sujet \
			+ ", réconciliation à faire."
		declencher_emotion("colère", 40.0, "désaccord fort sur " + sujet)
		autre.declencher_emotion("colère", 40.0, "désaccord fort sur " + sujet)
	echange.append(decision)
	memoriser("Discussion avec " + autre.nom + " sur " + sujet + " : " + decision,
		"discussion sur " + sujet, ["discussion"], "frustration", 0.6)
	# L'échange est un vécu réel pour les deux consciences : chacune
	# ferme sa boucle avec l'autre comme interlocuteur représenté.
	vivre({"texte": "Discussion avec " + autre.nom + " sur " + sujet
		+ " : " + decision, "source": "vecu", "interlocuteur": autre.nom,
		"action_proposee": "discuter"})
	autre.vivre({"texte": "Discussion avec " + nom + " sur " + sujet
		+ " : " + decision, "source": "vecu", "interlocuteur": nom,
		"action_proposee": "discuter"})
	return echange


## Excuse réelle fournie, colère et frustration retombent.
func reconcilier(autre: NoyauConscience, sujet: String, excuse: String) -> String:
	if excuse.strip_edges() == "":
		return "Sans excuse dite, la réconciliation sur " + sujet + " reste incomplète."
	for p in [self, autre]:
		var personne: NoyauConscience = p
		var colere: Dictionary = personne.emotions["colère"]
		colere["valeur"] = float(colere["valeur"]) * 0.3
		var frustration: Dictionary = personne.emotions["frustration"]
		frustration["valeur"] = float(frustration["valeur"]) * 0.3
		personne.declencher_emotion("gratitude", 25.0, "réconciliation sur " + sujet)
		personne.declencher_emotion("confiance", 20.0, "réconciliation sur " + sujet)
	memoriser("Réconciliation avec " + autre.nom + " sur " + sujet + " : " + excuse,
		"réconciliation sur " + sujet, ["discussion"], "gratitude", 0.7)
	return "Réconciliation sur " + sujet + " : " + excuse


## Friction réfléchissante : se questionner après une chicane ou une erreur,
## reformuler le point de vue de l'autre, tirer une leçon. Sans point de vue
## fourni, rien n'est inventé sur l'autre.
func reflechir_apres_conflit(autre: NoyauConscience, sujet: String,
		point_vue_autre: String, erreur_reconnue: String) -> Array:
	var out: Array = ["Qu'est-ce qui m'a fait réagir si fort sur " + sujet + " ?"]
	if point_vue_autre.strip_edges() == "":
		out.append("Je ne connais pas encore le point de vue de " + autre.nom
			+ " sur " + sujet + " ; je ne vais pas l'inventer, je vais le lui demander.")
	else:
		out.append("Si je comprends bien, " + autre.nom + " dit que : " + point_vue_autre)
	var lecon := "écouter avant de répondre sur " + sujet
	if erreur_reconnue.strip_edges() != "":
		lecon = erreur_reconnue
		out.append("Mon erreur reconnue : " + erreur_reconnue)
	out.append("Leçon que je retiens : " + lecon)
	memoriser("Réflexion après conflit sur " + sujet + " : " + lecon,
		"leçon sur " + sujet, ["reflexion"], "calme", 0.7)
	apprendre("petit", "ecoute", 0.5, true)
	return out


# ---------------------------------------------------- cohérence conversation

func _fait_correspondant(texte: String) -> String:
	var meilleur := ""
	var meilleur_score := 0.0
	var candidats: Array = (dialogue["faitsEtablis"] as Array).duplicate()
	for m in subconscient["memoires"]:
		candidats.append(str((m as Dictionary)["resume"]))
	for fait in candidats:
		var score := _similarite_mots(texte, str(fait))
		if score > meilleur_score:
			meilleur = str(fait)
			meilleur_score = score
	if meilleur_score >= 0.25:
		return meilleur
	return ""


func _score_option(option: String) -> float:
	var score := 0.0
	var refs: Array = []
	refs.append_array(traits)
	refs.append_array(valeurs)
	refs.append(aspiration)
	for nom_competence in competences.keys():
		refs.append(nom_competence)
	for domaine in poids_reaction.keys():
		refs.append(domaine)
	for ref in refs:
		score += _similarite_mots(option, str(ref)) * 10.0
		if _contient_phrase(_normaliser(option), str(ref)) \
				or _contient_phrase(_normaliser(str(ref)), option):
			score += 5.0
	for nom_competence in competences.keys():
		if _contient_phrase(_normaliser(option), str(nom_competence)):
			score += float(competences[nom_competence]) * 10.0
	return score


func _enregistrer_reponse(message: String, reponse: String) -> String:
	var historique: Array = dialogue["historique"]
	historique.append("autre: " + message)
	historique.append(nom + ": " + reponse)
	return reponse


func _changer_sujet(sujet: String) -> void:
	if sujet != "" and sujet != str(dialogue["sujetCourant"]):
		if str(dialogue["sujetCourant"]) != "":
			(dialogue["pileSujets"] as Array).append(str(dialogue["sujetCourant"]))
		dialogue["sujetCourant"] = sujet


## Réponse directe d'abord, puis détails proportionnés. Identité et âge
## directs, choix « X ou Y » tranché, mémoire du début, retour au sujet,
## émotion répondue sur sa cause, fait absent répondu honnêtement, aucun
## vécu inventé, aucune récitation d'architecture.
func repondre(message: String, faits_fournis: Array = []) -> String:
	var n := _normaliser(message)
	for f in faits_fournis:
		if str(f).strip_edges() != "" \
				and not (dialogue["faitsEtablis"] as Array).has(str(f)):
			(dialogue["faitsEtablis"] as Array).append(str(f))
	var mots_sujet := _mots_significatifs(message)
	var sujet_mots: Array = []
	for i in range(mini(5, mots_sujet.size())):
		sujet_mots.append(mots_sujet[i])
	var sujet := " ".join(PackedStringArray(sujet_mots))
	if str(dialogue["sujetInitial"]) == "" and sujet != "":
		dialogue["sujetInitial"] = sujet

	if _contient_phrase(n, "comment tu t appelles") \
			or _contient_phrase(n, "ton nom") or _contient_phrase(n, "qui es tu"):
		_changer_sujet(sujet)
		return _enregistrer_reponse(message,
			"Je m'appelle %s, j'ai %d ans." % [nom, int(floor(age_annees))])
	if _contient_phrase(n, "quel age") or _contient_phrase(n, "ton age"):
		_changer_sujet(sujet)
		return _enregistrer_reponse(message,
			"J'ai %d ans." % int(floor(age_annees)))
	if _contient_phrase(n, "au debut") or _contient_phrase(n, "premier sujet") \
			or _contient_phrase(n, "de quoi on parlait"):
		var fait_debut := _fait_correspondant(str(dialogue["sujetInitial"]))
		if fait_debut != "":
			return _enregistrer_reponse(message,
				"Au début, on parlait de ceci : " + fait_debut)
		return _enregistrer_reponse(message,
			"Au début, on parlait de : " + str(dialogue["sujetInitial"]) + ".")
	if _contient_phrase(n, "revenons") or _contient_phrase(n, "retour au sujet") \
			or _contient_phrase(n, "au fait"):
		var cible := str(dialogue["sujetCourant"])
		var pile: Array = dialogue["pileSujets"]
		if pile.size() > 0:
			cible = str(pile[pile.size() - 1])
			pile.remove_at(pile.size() - 1)
		if _contient_phrase(n, "debut"):
			cible = str(dialogue["sujetInitial"])
		dialogue["sujetCourant"] = cible
		var fait_retour := _fait_correspondant(cible)
		if fait_retour != "":
			return _enregistrer_reponse(message, "Oui, revenons-y : " + fait_retour)
		return _enregistrer_reponse(message,
			"Oui, revenons à : " + cible + ". Où en étions-nous pour toi ?")
	var debut_ou := message.find(" ou ")
	if debut_ou >= 0 and message.contains("?"):
		var option_a := message.substr(0, debut_ou).strip_edges()
		var option_b := message.substr(debut_ou + 4).strip_edges().trim_suffix("?").strip_edges()
		for amorce in ["Tu préfères ", "Préfères-tu ", "Tu choisis ", "Choisis-tu "]:
			if option_a.begins_with(amorce):
				option_a = option_a.substr(amorce.length())
		var choix := option_a
		var autre_option := option_b
		if _score_option(option_b) > _score_option(option_a):
			choix = option_b
			autre_option = option_a
		_changer_sujet(sujet)
		return _enregistrer_reponse(message,
			"Je choisis " + choix + ", plutôt que " + autre_option
			+ " : ça rejoint davantage ce que je sais faire et ce que je vise ("
			+ aspiration + ").")
	var alias_emotions := [
		["triste", "tristesse"], ["joyeux", "joie"], ["joyeuse", "joie"],
		["en colere", "colère"], ["fache", "colère"], ["honteux", "honte"],
		["coupable", "culpabilité"], ["fier", "fierté"], ["fiere", "fierté"],
		["amoureux", "amour"], ["ennuye", "ennui"], ["anxieux", "anxiété"],
		["reconnaissant", "gratitude"], ["seul", "solitude"],
		["seule", "solitude"], ["frustre", "frustration"],
		["jaloux", "jalousie"], ["jalouse", "jalousie"],
		["confiant", "confiance"], ["degoute", "dégoût"],
		["surpris", "surprise"], ["soulage", "soulagement"],
		["tendre", "tendresse"],
	]
	var emotion_detectee := ""
	for paire in alias_emotions:
		if _contient_phrase(n, str(paire[0])):
			emotion_detectee = str(paire[1])
			break
	if emotion_detectee == "":
		for emotion in emotions_26():
			if _contient_phrase(n, str(emotion)):
				emotion_detectee = str(emotion)
				break
	if emotion_detectee != "":
		var cause := message
		var idx := message.to_lower().find("parce que")
		if idx >= 0:
			cause = message.substr(idx + 9).strip_edges().trim_suffix(".")
		declencher_emotion(emotion_detectee, 30.0, cause)
		_changer_sujet(sujet)
		return _enregistrer_reponse(message,
			"Je t'entends : " + emotion_detectee + ", à cause de " + cause
			+ ". Parlons de ça d'abord — qu'est-ce qui pèse le plus là-dedans ?")
	if _contient_phrase(n, "tu te souviens") or _contient_phrase(n, "souvenir de") \
			or _contient_phrase(n, "nous est arrive") \
			or _contient_phrase(n, "t est arrive") \
			or _contient_phrase(n, "la fois ou"):
		var fait_souvenir := _fait_correspondant(message)
		_changer_sujet(sujet)
		if fait_souvenir != "":
			return _enregistrer_reponse(message,
				"Oui, je m'en souviens : " + fait_souvenir)
		return _enregistrer_reponse(message,
			"Ça ne nous est pas arrivé, en tout cas je n'en ai aucun "
			+ "souvenir vécu ; je ne vais pas l'inventer.")
	if _contient_phrase(n, "aspiration") or _contient_phrase(n, "ton reve") \
			or _contient_phrase(n, "tu vises"):
		_changer_sujet(sujet)
		return _enregistrer_reponse(message, "Mon aspiration : " + aspiration + ".")
	if _contient_phrase(n, "tes valeurs"):
		_changer_sujet(sujet)
		return _enregistrer_reponse(message,
			"Mes valeurs : " + ", ".join(PackedStringArray(valeurs)) + ".")
	if message.contains("?"):
		var fait_question := _fait_correspondant(message)
		_changer_sujet(sujet)
		if fait_question != "":
			return _enregistrer_reponse(message,
				fait_question + " C'est ce que je sais là-dessus.")
		return _enregistrer_reponse(message,
			"Sur " + sujet + ", je n'ai pas de fait vécu là-dessus, donc je "
			+ "ne vais pas inventer. Qu'est-ce que tu veux qu'on regarde dans "
			+ sujet + " ?")
	if message.strip_edges() != "":
		if not (dialogue["faitsEtablis"] as Array).has(message):
			(dialogue["faitsEtablis"] as Array).append(message)
		_changer_sujet(sujet)
		return _enregistrer_reponse(message,
			"D'accord, je retiens : " + message
			+ " Ça change quoi pour la suite, selon toi ?")
	return _enregistrer_reponse(message, "Je t'écoute.")


# --------------------------------------------------------- verrou naissance

## Premier temps : parmi 1000 générateurs, un pourcentage est tiré et
## AFFICHÉ. Rien n'est né à cette étape.
func proposer_naissance(autre: NoyauConscience) -> Dictionary:
	_compteur_naissances += 1
	var graine := nom + "|" + autre.nom + "|" + str(_compteur_naissances)
	var generateur := _hash_texte(graine) % 1000
	var pourcentage := _hash_texte(graine + "|gen" + str(generateur)) % 101
	return {
		"generateur": generateur,
		"pourcentage": pourcentage,
		"confirme": false,
		"graine": graine,
		"texte": "Générateur %d sur 1000 : pourcentage affiché %d %%. " % [
			generateur, pourcentage]
			+ "Aucune naissance sans confirmation explicite.",
	}


## Deuxième temps : confirmation explicite obligatoire, puis le pourcentage
## s'applique comme probabilité. Hérédité : facilités seulement, jamais le
## vécu ni les souvenirs des parents.
func confirmer_naissance(proposition: Dictionary, confirmation_explicite: bool,
		autre: NoyauConscience, desc_enfant: Dictionary) -> Dictionary:
	if not confirmation_explicite:
		return {"ne": false, "tirage": -1,
			"pourcentage": int(proposition["pourcentage"]), "enfant": null,
			"raison": "aucune naissance sans confirmation explicite"}
	var tirage := _hash_texte(str(proposition["graine"]) + "|tirage") % 100
	if tirage >= int(proposition["pourcentage"]):
		return {"ne": false, "tirage": tirage,
			"pourcentage": int(proposition["pourcentage"]), "enfant": null,
			"raison": "le pourcentage affiché ne s'est pas réalisé"}
	var facilites_enfant := facilites.duplicate()
	for k in autre.facilites.keys():
		if facilites_enfant.has(k):
			facilites_enfant[k] = (float(facilites_enfant[k])
				+ float(autre.facilites[k])) / 2.0
		else:
			facilites_enfant[k] = autre.facilites[k]
	var description_enfant := desc_enfant.duplicate()
	description_enfant["facilitesHeritees"] = facilites_enfant
	description_enfant["age"] = 0
	var enfant := NoyauConscience.creer(description_enfant)
	# Naissance confirmée : événement vécu par les parents ; l'enfant
	# part d'un état de boucle neuf (aucun souvenir hérité).
	vivre({"texte": "Naissance confirmée de " + enfant.nom,
		"source": "vecu", "interlocuteur": autre.nom,
		"action_proposee": "accueillir"})
	autre.vivre({"texte": "Naissance confirmée de " + enfant.nom,
		"source": "vecu", "interlocuteur": nom,
		"action_proposee": "accueillir"})
	return {"ne": true, "tirage": tirage,
		"pourcentage": int(proposition["pourcentage"]),
		"enfant": enfant,
		"raison": "naissance confirmée, facilités héritées seulement"}


# ------------------------------------------------- boucle fonctionnelle
#
# CŒUR PUR / INTÉGRATION HÔTE
# ---------------------------
# Tout ce qui suit est du GDScript pur : aucune bibliothèque externe,
# aucun addon, aucun preload/load, aucune scène, aucun accès fichier/
# réseau/horloge/capteur, et même pas la classe JSON du moteur : le
# sérialiseur JSON canonique, l'analyseur JSON et la somme de contrôle
# FNV-1a ci-dessous sont écrits à la main, en code pur. Seules les
# primitives du langage/runtime GDScript sont utilisées (Array,
# Dictionary, String et leurs méthodes, conversions int/float/str/bool,
# fonctions mathématiques globales floor/pow/sqrt/sin/cos/absf/maxf/
# minf/maxi/mini/clampf, typeof et les constantes TYPE_*).
#
# L'hôte (le jeu Godot) fait l'intégration : il fournit les événements
# réels à vivre() avec leurs capteurs, exécute l'action retenue
# seulement si elle n'est pas bloquée (action_bloquee), rapporte la
# conséquence réelle (préparer en deux temps avec preparer_experience
# puis accomplir_experience), avance le temps du jeu avec
# avancer_temps_boucle() au chargement (rattrapage), et sauvegarde la
# chaîne exporter_etat_boucle() où il veut (par exemple user://, côté
# hôte seulement). Le cœur ne lit rien tout seul ; la classe reste un
# RefCounted sans nœud ni arbre de scène.
#
# La boucle fermée, dans cet ordre journalisé à chaque expérience :
# perception (capteurs + schéma corporel + attention limitée à 2
# contenus + vérification des prédictions) -> ressenti -> monde virtuel
# différencié PENDANT le vécu (zone mémoire qui rappelle avec la source,
# zone projection qui simule des scénarios marqués « imagine », zone
# miroir qui représente soi et l'avatar) -> monologue intérieur ->
# objectifs des trois cerveaux arbitrés -> action (bloquée si elle
# enfreint la morale du petit cerveau) -> conséquence -> enregistrement
# (subconscient, source obligatoire vecu/imagine/reve/information-recue,
# niveau 1 avec tag temporaire, modulation de l'avatar du petit cerveau
# pendant l'enregistrement, sans interruption du conscient, avec
# effacement/reconstruction des états maintenus actifs) -> adaptation
# (apprentissage en trois zones à vitesses différentes, préférences,
# ressentis futurs, compétences, identité, culpabilité réparable).
#
# Fonctions de boucle (snake_case, usage GDScript) :
#   vivre(evenement, options)             boucle complète en un appel
#   preparer_experience / accomplir_experience   boucle en deux temps
#   imaginer(texte, options)              source « imagine »
#   recevoir_information(texte, options)  source « information-recue »
#   percevoir_boucle(evenement)           perception seule
#   evaluer_morale_boucle(texte, options) morale négation/contexte
#   controler_avatar_petit_cerveau(changement)  le conscient pilote l'avatar
#   chercher_souvenirs_boucle(requete, options) rappel filtré par source
#   ajouter_prediction_boucle(cle, valeur, confiance)
#   rever_boucle(options)                 rêve tissé des souvenirs (source reve)
#   consolider_boucle()                   consolidation du sommeil
#   avancer_temps_boucle(duree, options)  rattrapage sommeil/rêves/consolidation
#   reparer_culpabilite_boucle(action, options)
#   repondre_boucle(message, options)     réponse honnête via la boucle
#   indicateurs_boucle()                  mesures fonctionnelles honnêtes
#   ablation_boucle(mecanisme)            zones/avatar/sources/apprentissage
#   exporter_etat_boucle() -> String JSON canonique + somme de contrôle
#   restaurer_etat_boucle(chaine) -> [true, ""] ou [false, message]
#   NoyauConscience.importer_etat_boucle(chaine) -> instance ou null
# L'état de boucle vit dans boucle_etat (clés snake_case, même schéma
# que la référence Python). L'API historique ci-dessus est inchangée ;
# cycle() avance aussi le temps de boucle et fait vivre ses événements,
# discuter() fait vivre l'échange aux deux consciences, et une naissance
# confirmée fait vivre l'événement aux parents (l'enfant part d'un état
# de boucle neuf, facilités héritées seulement).
#
# Honnêteté : compréhension lexicale (concepts, synonymes, motifs
# moraux), monologue composé par règles depuis l'état réel. Les
# indicateurs sont des mesures fonctionnelles observables ; ils ne
# prouvent pas une expérience subjective réelle et ne fournissent aucun
# pourcentage de vraie conscience. La somme de contrôle FNV-1a détecte
# une altération accidentelle, ce n'est pas une signature.

const VERSION_BOUCLE := "1.0.0"
const SOURCES_BOUCLE := ["vecu", "imagine", "reve", "information-recue"]
const ETAPES_BOUCLE := ["perception", "ressenti", "monde_virtuel",
	"monologue", "objectif", "action", "consequence", "enregistrement",
	"adaptation"]
# Liste canonique unique des 30 sens (clés ASCII exactes, ordre fixe).
const SENS_CANONIQUES_30 := ["vue", "ouie", "odorat", "gout", "toucher", "vibration", "etirement-peau", "proprioception", "kinesthesie", "equilibre", "acceleration-lineaire", "rotation-tete", "chaleur", "froid", "douleur-mecanique", "douleur-thermique", "douleur-chimique", "demangeaison", "faim", "soif", "satiete", "nausee", "besoin-uriner", "besoin-defequer", "respiration", "rythme-cardiaque", "tension-viscerale", "energie-glycemie", "fatigue", "agence-corps"]
# Ancien capteur « interoception » : alias hérité agrégé des 11 sens
# d'interoception, préservé en migration, jamais compté dans les 30.
const ALIAS_INTEROCEPTION_BOUCLE := "interoception"


static func _emotions_boucle() -> Array:
	return [
		"joie", "tristesse", "peur", "colere", "surprise", "degout",
		"honte", "culpabilite", "fierte", "amour", "ennui", "espoir",
		"anxiete", "gratitude", "solitude", "calme", "frustration",
		"jalousie", "doute", "faim", "fatigue", "confiance",
		"anticipation", "mepris", "tendresse", "soulagement",
	]


static func _demi_vies_boucle() -> Dictionary:
	return {
		"surprise": 0.08, "degout": 0.12, "colere": 0.35, "peur": 0.5,
		"joie": 0.8, "tristesse": 1.4, "honte": 2.5, "culpabilite": 3.0,
		"amour": 14.0, "tendresse": 10.0, "confiance": 9.0,
		"gratitude": 5.0, "espoir": 4.0, "calme": 2.0,
	}


static func _synonymes_boucle() -> Dictionary:
	return {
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


static func _regles_morales_boucle() -> Array:
	return [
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


# Péchés permis mais culpabilité interne, ordre fixe pour le déterminisme.
static func _peches_boucle() -> Array:
	return [
		["orgueil", ["orgueil", "je suis superieur", "meilleur que tout le monde"]],
		["avarice", ["avarice", "tout garder pour moi", "ne rien partager"]],
		["luxure", ["luxure", "desir charnel"]],
		["envie", ["envie de posseder", "jalousie possessive"]],
		["gourmandise", ["gourmandise", "me goinfrer"]],
		["colere", ["haine", "rage destructrice"]],
		["paresse", ["paresse", "ne rien faire du tout"]],
	]


static func _table_emotions_boucle() -> Array:
	return [
		["joie", ["joie", "heureux", "bonheur", "reussite", "bravo", "merci"]],
		["tristesse", ["triste", "perte", "deuil", "pleure"]],
		["peur", ["peur", "danger", "menace", "effraye"]],
		["colere", ["colere", "injuste", "furieux", "enerve"]],
		["surprise", ["surprise", "inattendu", "soudain"]],
		["honte", ["honte", "humilie"]],
		["culpabilite", ["coupable", "ma faute", "regret"]],
		["fierte", ["fierte", "fier", "fiere", "accompli"]],
		["amour", ["amour", "tendresse", "affection"]],
		["ennui", ["ennui", "monotone"]],
		["espoir", ["espoir", "demain", "possible"]],
		["anxiete", ["anxiete", "angoisse", "inquiet"]],
		["gratitude", ["gratitude", "reconnaissant"]],
		["solitude", ["seul", "seule", "solitude"]],
		["frustration", ["frustration", "bloque", "echec"]],
		["jalousie", ["jaloux", "jalouse", "jalousie"]],
		["doute", ["doute", "incertain", "peut etre"]],
		["faim", ["faim", "manger", "nourriture"]],
		["fatigue", ["fatigue", "epuise", "sommeil"]],
		["confiance", ["confiance", "certain"]],
		["anticipation", ["anticipation", "attends", "preparer"]],
		["mepris", ["mepris"]],
		["tendresse", ["tendresse", "doucement"]],
		["soulagement", ["soulagement", "enfin", "apaise"]],
		["degout", ["degout", "repugnant"]],
	]


# -------------------------------------------------------- outils boucle

static func _nombre_boucle(v: Variant, defaut: float = 0.0) -> float:
	if v == null:
		return defaut
	var n := float(v)
	if is_nan(n) or is_inf(n):
		return defaut
	return n


static func _clamp_boucle(v: Variant, bas: float, haut: float) -> float:
	return clampf(_nombre_boucle(v, bas), bas, haut)


static func _arrondir_boucle(v: Variant, decimales: int = 4) -> float:
	var facteur := pow(10.0, float(decimales))
	return floor(_nombre_boucle(v) * facteur + 0.5) / facteur


static func _texte_boucle(v: Variant) -> String:
	if v == null:
		return ""
	return str(v)


static func _copie_profonde_boucle(v: Variant) -> Variant:
	if typeof(v) == TYPE_DICTIONARY:
		return (v as Dictionary).duplicate(true)
	if typeof(v) == TYPE_ARRAY:
		return (v as Array).duplicate(true)
	return v


static func _joindre_boucle(morceaux: Array, separateur: String) -> String:
	var out := ""
	for i in range(morceaux.size()):
		if i > 0:
			out += separateur
		out += str(morceaux[i])
	return out



# ------------------------------------------------- les 30 sens canoniques
# Catégories : recepteurs-externes (13), proprio-vestibulaire (5),
# interoception (11), perception-integree (1 : agence-corps).
# [cle, categorie, valeur, intensite, fiabilite, seuil, adaptation]
static func _sens_defauts_boucle() -> Array:
	return [
		["vue", "recepteurs-externes", "", 0.20, 0.90, 0.50, 0.30],
		["ouie", "recepteurs-externes", "", 0.15, 0.88, 0.50, 0.30],
		["odorat", "recepteurs-externes", "", 0.10, 0.78, 0.50, 0.25],
		["gout", "recepteurs-externes", "", 0.10, 0.75, 0.50, 0.25],
		["toucher", "recepteurs-externes", "", 0.20, 0.92, 0.50, 0.30],
		["vibration", "recepteurs-externes", "", 0.00, 0.85, 0.50, 0.20],
		["etirement-peau", "recepteurs-externes", "", 0.10, 0.80, 0.50, 0.20],
		["proprioception", "proprio-vestibulaire", "debout", 0.90, 0.95, 0.50, 0.10],
		["kinesthesie", "proprio-vestibulaire", "", 0.50, 0.90, 0.50, 0.15],
		["equilibre", "proprio-vestibulaire", 0.95, 0.95, 0.95, 0.50, 0.10],
		["acceleration-lineaire", "proprio-vestibulaire", "", 0.00, 0.90, 0.60, 0.20],
		["rotation-tete", "proprio-vestibulaire", "", 0.00, 0.90, 0.60, 0.20],
		["chaleur", "recepteurs-externes", "", 0.30, 0.85, 0.70, 0.25],
		["froid", "recepteurs-externes", "", 0.10, 0.85, 0.70, 0.25],
		["douleur-mecanique", "recepteurs-externes", "", 0.00, 0.90, 0.30, 0.10],
		["douleur-thermique", "recepteurs-externes", "", 0.00, 0.85, 0.30, 0.10],
		["douleur-chimique", "recepteurs-externes", "", 0.00, 0.80, 0.30, 0.10],
		["demangeaison", "recepteurs-externes", "", 0.00, 0.80, 0.30, 0.20],
		["faim", "interoception", "", 0.25, 0.85, 0.65, 0.15],
		["soif", "interoception", "", 0.20, 0.85, 0.65, 0.15],
		["satiete", "interoception", "", 0.50, 0.80, 0.70, 0.15],
		["nausee", "interoception", "", 0.00, 0.85, 0.30, 0.10],
		["besoin-uriner", "interoception", "", 0.10, 0.85, 0.70, 0.10],
		["besoin-defequer", "interoception", "", 0.05, 0.85, 0.70, 0.10],
		["respiration", "interoception", "", 0.40, 0.90, 0.70, 0.20],
		["rythme-cardiaque", "interoception", "", 0.40, 0.90, 0.70, 0.20],
		["tension-viscerale", "interoception", "", 0.20, 0.80, 0.70, 0.15],
		["energie-glycemie", "interoception", "", 0.80, 0.85, 0.35, 0.10],
		["fatigue", "interoception", "", 0.20, 0.85, 0.65, 0.15],
		["agence-corps", "perception-integree", "soi", 0.80, 0.75, 0.50, 0.10],
	]


static func _sens_interoception_cles() -> Array:
	return ["faim", "soif", "satiete", "nausee", "besoin-uriner",
		"besoin-defequer", "respiration", "rythme-cardiaque",
		"tension-viscerale", "energie-glycemie", "fatigue"]


static func _source_sens_boucle(source: Variant) -> String:
	var s := _normaliser(_texte_boucle(source) if source != null
		else "vecu").replace(" ", "-")
	if s in ["imagine", "imagination", "simulation"]:
		return "imagine"
	if s in ["reve", "reves", "songe"]:
		return "reve"
	if s in ["information-recue", "recu", "information", "lu",
			"entendu"]:
		return "information-recue"
	return "vecu"


static func _sens_defaut_boucle(cle: String) -> Dictionary:
	if cle == ALIAS_INTEROCEPTION_BOUCLE:
		return {"cle": cle, "valeur": "", "intensite": 0.2818,
			"fiabilite": 0.85, "seuil": 0.5, "adaptation": 0.15,
			"source": "vecu", "categorie": "alias-herite-agrege",
			"compte_dans_couverture": false,
			"agrege_de": _sens_interoception_cles()}
	for d in _sens_defauts_boucle():
		if d[0] == cle:
			return {"cle": d[0], "categorie": d[1], "valeur": d[2],
				"intensite": d[3], "fiabilite": d[4], "seuil": d[5],
				"adaptation": d[6], "source": "vecu",
				"compte_dans_couverture": true}
	return {}


static func _sens_par_defaut_boucle() -> Dictionary:
	var out := {}
	for cle in SENS_CANONIQUES_30:
		out[cle] = _sens_defaut_boucle(cle)
	out[ALIAS_INTEROCEPTION_BOUCLE] = _sens_defaut_boucle(
		ALIAS_INTEROCEPTION_BOUCLE)
	return out


static func _normaliser_sens_boucle(cle: String,
		sens: Dictionary) -> Dictionary:
	var defaut := _sens_defaut_boucle(cle)
	if defaut.is_empty():
		return sens
	sens["cle"] = cle
	if sens.get("valeur", null) == null:
		sens["valeur"] = defaut["valeur"]
	if sens.get("intensite", null) == null:
		# Ancien equilibre numérique : la valeur porte le niveau.
		if cle == "equilibre" and (typeof(sens["valeur"]) == TYPE_FLOAT
				or typeof(sens["valeur"]) == TYPE_INT):
			sens["intensite"] = sens["valeur"]
		else:
			sens["intensite"] = defaut["intensite"]
	for champ in ["fiabilite", "seuil", "adaptation"]:
		if sens.get(champ, null) == null:
			sens[champ] = defaut[champ]
	for champ in ["intensite", "fiabilite", "seuil", "adaptation"]:
		sens[champ] = _clamp_boucle(sens[champ], 0.0, 1.0)
	sens["source"] = _source_sens_boucle(sens.get("source", "vecu"))
	sens["categorie"] = defaut["categorie"]
	sens["compte_dans_couverture"] = defaut["compte_dans_couverture"]
	if defaut.has("agrege_de") and not sens.has("agrege_de"):
		sens["agrege_de"] = defaut["agrege_de"]
	return sens


# Migration ajout seulement depuis les 8 anciens capteurs
# (vue/ouie/toucher/gout/odorat/proprioception/equilibre/
# interoception) : valeur et fiabilité existantes préservées, les
# 23 sens manquants ajoutés, l'ancien « interoception » préservé
# comme alias agrégé non compté. Aucun inconnu créé, rien écrasé.
static func _migrer_sens_depuis_anciens_boucle(
		anciens: Dictionary) -> Dictionary:
	var out := _sens_par_defaut_boucle()
	for nom in anciens.keys():
		if out.has(nom) and typeof(anciens[nom]) == TYPE_DICTIONARY:
			var ancien: Dictionary = anciens[nom]
			if ancien.get("valeur", null) != null:
				out[nom]["valeur"] = _copie_profonde_boucle(
					ancien["valeur"])
			if ancien.get("fiabilite", null) != null:
				out[nom]["fiabilite"] = _clamp_boucle(
					ancien["fiabilite"], 0.0, 1.0)
			if nom == "equilibre" and (typeof(ancien.get("valeur"))
					== TYPE_FLOAT or typeof(ancien.get("valeur"))
					== TYPE_INT):
				out[nom]["intensite"] = _clamp_boucle(
					ancien["valeur"], 0.0, 1.0)
		elif out.has(nom):
			out[nom]["valeur"] = _copie_profonde_boucle(anciens[nom])
	return out


# Ajout seulement sur l'état : complète les sens manquants,
# normalise les champs, recalcule l'agrégat de l'alias.
static func _migrer_sens_boucle_etat(etat: Dictionary) -> Dictionary:
	if typeof(etat.get("corps", null)) != TYPE_DICTIONARY:
		etat["corps"] = {}
	if typeof(etat["corps"].get("capteurs", null)) != TYPE_DICTIONARY:
		etat["corps"]["capteurs"] = _sens_par_defaut_boucle()
	var capteurs: Dictionary = etat["corps"]["capteurs"]
	for cle in SENS_CANONIQUES_30:
		if typeof(capteurs.get(cle, null)) != TYPE_DICTIONARY:
			capteurs[cle] = _sens_defaut_boucle(cle)
		_normaliser_sens_boucle(cle, capteurs[cle])
	if typeof(capteurs.get(ALIAS_INTEROCEPTION_BOUCLE, null)) \
			!= TYPE_DICTIONARY:
		capteurs[ALIAS_INTEROCEPTION_BOUCLE] = _sens_defaut_boucle(
			ALIAS_INTEROCEPTION_BOUCLE)
	_normaliser_sens_boucle(ALIAS_INTEROCEPTION_BOUCLE,
		capteurs[ALIAS_INTEROCEPTION_BOUCLE])
	var somme := 0.0
	for cle in _sens_interoception_cles():
		somme += _nombre_boucle(capteurs[cle]["intensite"])
	capteurs[ALIAS_INTEROCEPTION_BOUCLE]["intensite"] = \
		_arrondir_boucle(somme / float(
			_sens_interoception_cles().size()), 4)
	return etat


static func _couverture_sens_boucle_etat(
		etat: Dictionary) -> Dictionary:
	var capteurs: Dictionary = {}
	if typeof(etat.get("corps", null)) == TYPE_DICTIONARY:
		capteurs = etat["corps"].get("capteurs", {})
	var couverture := {"presents": 0, "total": 30, "ratio": 0.0,
		"par_categorie": {"recepteurs-externes": 0,
			"proprio-vestibulaire": 0, "interoception": 0,
			"perception-integree": 0},
		"alias_interoception_present":
			capteurs.has(ALIAS_INTEROCEPTION_BOUCLE),
		"alias_compte_dans_couverture": false}
	for cle in SENS_CANONIQUES_30:
		var sens: Variant = capteurs.get(cle, null)
		if typeof(sens) == TYPE_DICTIONARY \
				and bool(sens.get("compte_dans_couverture", false)):
			couverture["presents"] = int(couverture["presents"]) + 1
			var categorie := _texte_boucle(sens.get("categorie", ""))
			if couverture["par_categorie"].has(categorie):
				couverture["par_categorie"][categorie] = int(
					couverture["par_categorie"][categorie]) + 1
	couverture["ratio"] = _arrondir_boucle(
		float(couverture["presents"]) / 30.0, 4)
	return couverture


static func _intensite_sens_boucle(etat: Dictionary,
		cle: String) -> float:
	var sens: Variant = etat["corps"]["capteurs"].get(cle, null)
	if typeof(sens) != TYPE_DICTIONARY:
		return 0.0
	return _nombre_boucle(sens.get("intensite", 0.0))


# Intensité effective d'un sens « montant » : l'adaptation atténue
# la réponse (au plus de moitié), sans masquer les niveaux bas.
static func _intensite_effective_sens_boucle(etat: Dictionary,
		cle: String) -> float:
	var sens: Variant = etat["corps"]["capteurs"].get(cle, null)
	if typeof(sens) != TYPE_DICTIONARY:
		return 0.0
	return _nombre_boucle(sens.get("intensite", 0.0)) \
		* (1.0 - 0.5 * _nombre_boucle(sens.get("adaptation", 0.0)))


static func _seuil_sens_boucle(etat: Dictionary, cle: String) -> float:
	var sens: Variant = etat["corps"]["capteurs"].get(cle, null)
	if typeof(sens) != TYPE_DICTIONARY:
		return 0.5
	return _nombre_boucle(sens.get("seuil", 0.5), 0.5)


static func _synchroniser_corps_depuis_sens_boucle(
		etat: Dictionary) -> void:
	etat["corps"]["faim"] = _clamp_boucle(
		_intensite_sens_boucle(etat, "faim") * 100.0, 0.0, 100.0)
	etat["corps"]["fatigue"] = _clamp_boucle(
		_intensite_sens_boucle(etat, "fatigue") * 100.0, 0.0, 100.0)
	etat["corps"]["energie"] = _clamp_boucle(
		_intensite_sens_boucle(etat, "energie-glycemie") * 100.0,
		0.0, 100.0)
	var douleur := maxf(_intensite_sens_boucle(etat,
		"douleur-mecanique"), maxf(_intensite_sens_boucle(etat,
		"douleur-thermique"), _intensite_sens_boucle(etat,
		"douleur-chimique")))
	etat["corps"]["douleur"] = _clamp_boucle(douleur * 100.0, 0.0, 100.0)


static func _synchroniser_sens_depuis_corps_boucle(
		etat: Dictionary) -> void:
	_migrer_sens_boucle_etat(etat)
	var capteurs: Dictionary = etat["corps"]["capteurs"]
	capteurs["faim"]["intensite"] = _clamp_boucle(
		_nombre_boucle(etat["corps"].get("faim", 0.0)) / 100.0,
		0.0, 1.0)
	capteurs["fatigue"]["intensite"] = _clamp_boucle(
		_nombre_boucle(etat["corps"].get("fatigue", 0.0)) / 100.0,
		0.0, 1.0)
	capteurs["energie-glycemie"]["intensite"] = _clamp_boucle(
		_nombre_boucle(etat["corps"].get("energie", 0.0)) / 100.0,
		0.0, 1.0)
	_migrer_sens_boucle_etat(etat)


static func _ecrire_sens_boucle_etat(etat: Dictionary, cle: String,
		champs: Dictionary) -> Variant:
	if _sens_defaut_boucle(cle).is_empty():
		return null
	_migrer_sens_boucle_etat(etat)
	var sens: Dictionary = etat["corps"]["capteurs"][cle]
	for champ in ["valeur", "intensite", "fiabilite", "seuil",
			"adaptation", "source"]:
		if champs.has(champ):
			sens[champ] = _copie_profonde_boucle(champs[champ])
	_normaliser_sens_boucle(cle, sens)
	_synchroniser_corps_depuis_sens_boucle(etat)
	_migrer_sens_boucle_etat(etat)
	return _copie_profonde_boucle(etat["corps"]["capteurs"][cle])


# Effets réels des sens, appliqués à chaque préparation
# d'expérience : motifs, émotions, objectifs du petit cerveau,
# attribution/avatar, adaptation des sens déclenchés.
static func _appliquer_effets_sens_boucle(
		etat: Dictionary) -> Dictionary:
	_migrer_sens_boucle_etat(etat)
	_synchroniser_corps_depuis_sens_boucle(etat)
	var effets: Array = []
	var objectifs: Array = []
	var declenches: Array = []
	var soulagement: Array = []
	var souffrance := 0.0
	for cle in ["douleur-mecanique", "douleur-thermique",
			"douleur-chimique", "demangeaison", "nausee",
			"besoin-uriner", "besoin-defequer", "chaleur", "froid"]:
		var eff := _intensite_effective_sens_boucle(etat, cle)
		if eff >= _seuil_sens_boucle(etat, cle):
			soulagement.append(cle)
			declenches.append(cle)
			souffrance += eff * 18.0
			effets.append("souffrance:" + cle)
	if not soulagement.is_empty():
		etat["motifs"]["souffrance"] = _clamp_boucle(
			_nombre_boucle(etat["motifs"]["souffrance"]) + souffrance,
			0.0, 100.0)
		objectifs.append({"cerveau": "petit_cerveau",
			"texte": "chercher un soulagement pour "
				+ _joindre_boucle(soulagement, ", "),
			"priorite": 90, "horizon": "survie"})
		effets.append("objectif-soulagement")
	if _intensite_effective_sens_boucle(etat, "faim") \
			>= _seuil_sens_boucle(etat, "faim"):
		declenches.append("faim")
		if _intensite_sens_boucle(etat, "satiete") >= 0.7:
			effets.append("satiete:faim-attenuee")
		else:
			objectifs.append({"cerveau": "petit_cerveau",
				"texte": "manger pour restaurer l energie",
				"priorite": 85, "horizon": "survie"})
			effets.append("objectif-manger:faim")
	if _intensite_effective_sens_boucle(etat, "soif") \
			>= _seuil_sens_boucle(etat, "soif"):
		declenches.append("soif")
		objectifs.append({"cerveau": "petit_cerveau",
			"texte": "boire pour restaurer l hydratation",
			"priorite": 85, "horizon": "survie"})
		effets.append("objectif-boire:soif")
	var fatigue_eff := _intensite_effective_sens_boucle(etat, "fatigue")
	var energie := _intensite_sens_boucle(etat, "energie-glycemie")
	if fatigue_eff >= _seuil_sens_boucle(etat, "fatigue") \
			or energie < _seuil_sens_boucle(etat, "energie-glycemie"):
		if fatigue_eff >= _seuil_sens_boucle(etat, "fatigue"):
			declenches.append("fatigue")
			effets.append("objectif-repos:fatigue")
		if energie < _seuil_sens_boucle(etat, "energie-glycemie"):
			effets.append("objectif-repos:energie-glycemie-basse")
		objectifs.append({"cerveau": "petit_cerveau",
			"texte": "se reposer et consolider",
			"priorite": 84, "horizon": "survie"})
	var prudent := false
	if _intensite_sens_boucle(etat, "equilibre") \
			< _seuil_sens_boucle(etat, "equilibre"):
		prudent = true
		effets.append("posture-prudente:equilibre-bas")
	if _intensite_sens_boucle(etat, "proprioception") \
			< _seuil_sens_boucle(etat, "proprioception"):
		prudent = true
		effets.append("deplacement-prudent:proprioception-basse")
	if prudent:
		objectifs.append({"cerveau": "petit_cerveau",
			"texte": "stabiliser la posture et se deplacer prudemment",
			"priorite": 82, "horizon": "survie"})
	var anxiete := 0.0
	for cle in ["respiration", "rythme-cardiaque",
			"tension-viscerale"]:
		var eff := _intensite_effective_sens_boucle(etat, cle)
		if eff >= _seuil_sens_boucle(etat, cle):
			declenches.append(cle)
			anxiete = maxf(anxiete, eff)
			effets.append("anxiete:" + cle)
	if anxiete > 0.0:
		var e: Dictionary = etat["emotions"].get("anxiete",
			{"intensite": 0.0})
		e["intensite"] = _clamp_boucle(
			_nombre_boucle(e.get("intensite", 0.0)) + anxiete * 20.0,
			0.0, 100.0)
		etat["emotions"]["anxiete"] = e
		etat["motifs"]["doute"] = _clamp_boucle(
			_nombre_boucle(etat["motifs"]["doute"]) + anxiete * 8.0,
			0.0, 100.0)
		objectifs.append({"cerveau": "petit_cerveau",
			"texte": "ralentir la respiration et retrouver le calme",
			"priorite": 76, "horizon": "present"})
	else:
		var e: Dictionary = etat["emotions"].get("calme",
			{"intensite": 0.0})
		e["intensite"] = _clamp_boucle(
			_nombre_boucle(e.get("intensite", 0.0)) + 2.0, 0.0, 100.0)
		etat["emotions"]["calme"] = e
		effets.append("calme:respiration-rythme-tension")
	var attribution := ""
	if _intensite_sens_boucle(etat, "agence-corps") \
			>= _seuil_sens_boucle(etat, "agence-corps"):
		effets.append("attribution-soi:agence-corps")
		etat["avatar_petit_cerveau"]["objectif"] = \
			"habiter le corps ressenti"
		etat["motifs"]["ego"] = _clamp_boucle(
			_nombre_boucle(etat["motifs"]["ego"]) + 2.0, 0.0, 100.0)
		attribution = "c est moi qui vis cela"
	else:
		effets.append("attribution-incertaine:agence-corps-basse")
		etat["avatar_petit_cerveau"]["objectif"] = \
			"reancrer l attribution du corps et de l avatar"
		etat["motifs"]["doute"] = _clamp_boucle(
			_nombre_boucle(etat["motifs"]["doute"]) + 6.0, 0.0, 100.0)
		objectifs.append({"cerveau": "petit_cerveau",
			"texte": "verifier l attribution du corps et de l avatar",
			"priorite": 74, "horizon": "identite"})
		attribution = "attribution incertaine : le corps ressenti " \
			+ "n est pas pleinement attribue a soi"
	for cle in declenches:
		var sens: Dictionary = etat["corps"]["capteurs"][cle]
		sens["adaptation"] = _clamp_boucle(
			_nombre_boucle(sens["adaptation"]) + 0.01, 0.0, 0.9)
	_migrer_sens_boucle_etat(etat)
	return {"effets": effets, "objectifs": objectifs,
		"attribution": attribution}


static func _concepts_boucle(v: Variant) -> Array:
	var ensemble := {}
	for mot in _mots_significatifs(_texte_boucle(v)):
		ensemble[mot] = true
	var synonymes := _synonymes_boucle()
	for concept in synonymes.keys():
		if ensemble.has(concept):
			ensemble[concept] = true
		else:
			for synonyme in synonymes[concept]:
				if ensemble.has(synonyme):
					ensemble[concept] = true
					break
	var out: Array = ensemble.keys()
	out.sort()
	return out


static func _similarite_boucle(a: Array, b: Array) -> float:
	var ea := {}
	for mot in a:
		ea[mot] = true
	var eb := {}
	for mot in b:
		eb[mot] = true
	if ea.is_empty() or eb.is_empty():
		return 0.0
	var inter := 0
	for mot in eb.keys():
		if ea.has(mot):
			inter += 1
	return float(inter) / sqrt(float(ea.size() * eb.size()))


# Tri par sélection déterministe : clé numérique décroissante, puis id.
static func _trier_boucle(liste: Array, cle: String) -> void:
	for i in range(liste.size()):
		var meilleur := i
		for j in range(i + 1, liste.size()):
			var valeur_j := _nombre_boucle((liste[j] as Dictionary).get(cle, 0))
			var valeur_m := _nombre_boucle(
				(liste[meilleur] as Dictionary).get(cle, 0))
			var id_j := _texte_boucle((liste[j] as Dictionary).get("id", ""))
			var id_m := _texte_boucle(
				(liste[meilleur] as Dictionary).get("id", ""))
			if valeur_j > valeur_m or (valeur_j == valeur_m and id_j < id_m):
				meilleur = j
		if meilleur != i:
			var temporaire: Variant = liste[i]
			liste[i] = liste[meilleur]
			liste[meilleur] = temporaire


# FNV-1a 32 bits en code pur, sur les octets UTF-8 encodés à la main.
static func _octets_utf8_boucle(s: String) -> Array:
	var octets: Array = []
	for i in range(s.length()):
		var code := s.unicode_at(i)
		if code < 128:
			octets.append(code)
		elif code < 2048:
			octets.append(192 + code / 64)
			octets.append(128 + code % 64)
		elif code < 65536:
			octets.append(224 + code / 4096)
			octets.append(128 + (code / 64) % 64)
			octets.append(128 + code % 64)
		else:
			octets.append(240 + code / 262144)
			octets.append(128 + (code / 4096) % 64)
			octets.append(128 + (code / 64) % 64)
			octets.append(128 + code % 64)
	return octets


static func _fnv1a_boucle(s: String) -> int:
	var h := 2166136261
	for octet in _octets_utf8_boucle(s):
		h = (h ^ int(octet)) & 0xffffffff
		h = (h * 16777619) & 0xffffffff
	return h


static func _fnv_hex_boucle(s: String) -> String:
	var h := _fnv1a_boucle(s)
	var chiffres := "0123456789abcdef"
	var out := ""
	for _i in range(8):
		var reste := h % 16
		out = chiffres.substr(reste, 1) + out
		h = (h - reste) / 16
	return out


static func _aleatoire_deterministe_boucle(etat: Dictionary, cle: String) -> float:
	etat["compteur_deterministe"] = int(etat.get("compteur_deterministe", 0)) + 1
	var x := (int(etat["graine"])
		+ int(etat["compteur_deterministe"]) * 2654435761
		+ _fnv1a_boucle(cle)) & 0xffffffff
	# Mélange déterministe, aucun aléatoire du runtime.
	x = (x * 2246822519) & 0xffffffff
	x = (x ^ (x >> 13)) & 0xffffffff
	x = (x * 3266489917) & 0xffffffff
	x = (x ^ (x >> 16)) & 0xffffffff
	return float(x) / 4294967296.0


static func _stade_boucle(age: float) -> String:
	if age < 12.0:
		return "enfant"
	if age < 18.0:
		return "adolescent"
	if age < 65.0:
		return "adulte"
	return "personne-agee"


static func _vecteur_identitaire_boucle(description: Dictionary) -> Array:
	var base := _normaliser(_joindre_boucle([
		_texte_boucle(description.get("nom", "")),
		_joindre_boucle(description.get("valeurs", []), " "),
		_joindre_boucle(description.get("traits", []), " "),
		_texte_boucle(description.get("aspiration", "")),
	], " "))
	var out: Array = []
	for i in range(32):
		out.append(_arrondir_boucle(
			float((_fnv1a_boucle(base + ":" + str(i)) % 2001) - 1000) / 1000.0))
	return out


static func _description_normalisee_boucle(d: Dictionary) -> Dictionary:
	var objectifs: Array = []
	for o in d.get("objectifs", []):
		if typeof(o) == TYPE_DICTIONARY:
			objectifs.append(_copie_profonde_boucle(o))
		else:
			objectifs.append({"texte": _texte_boucle(o)})
	var environnement: Variant = d.get("environnement", "")
	if typeof(environnement) == TYPE_DICTIONARY:
		environnement = _texte_boucle(
			(environnement as Dictionary).get("lieu", ""))
	var nom := _texte_boucle(d.get("nom", ""))
	if nom == "":
		nom = "Conscience"
	var genre := _texte_boucle(d.get("genre", ""))
	if genre == "":
		genre = _texte_boucle(d.get("sexe", ""))
	var facilites: Variant = d.get("facilites_heritees", null)
	if facilites == null:
		facilites = d.get("facilitesHeritees", {})
	return {
		"nom": nom,
		"age": _clamp_boucle(d.get("age", 30), 0.0, 150.0),
		"genre": genre,
		"traits": (d.get("traits", []) as Array).duplicate(),
		"valeurs": (d.get("valeurs", []) as Array).duplicate(),
		"aspiration": _texte_boucle(d.get("aspiration", "")),
		"competences": (d.get("competences", {}) as Dictionary).duplicate(),
		"facilites_heritees": (facilites as Dictionary).duplicate(),
		"environnement": _texte_boucle(environnement),
		"objectifs": objectifs,
	}


# ------------------------------------------------------------- état boucle

static func _creer_etat_boucle(description: Dictionary,
		options: Dictionary = {}) -> Dictionary:
	var desc := _description_normalisee_boucle(description)
	var competences := {}
	for k in (desc["competences"] as Dictionary).keys():
		var n := _nombre_boucle(desc["competences"][k])
		competences[k] = _clamp_boucle(n / 100.0 if n > 1.0 else n, 0.0, 1.0)
	for k in (desc["facilites_heritees"] as Dictionary).keys():
		competences[k] = _clamp_boucle(
			_nombre_boucle(competences.get(k, 0.0))
			+ _clamp_boucle(desc["facilites_heritees"][k], 0.0, 1.0) / 2.0,
			0.0, 1.0)
	var genre := _normaliser(_texte_boucle(desc["genre"]))
	var ancrage := 0.0
	if genre.contains("femme") or genre.contains("fille") \
			or genre.contains("feminin"):
		ancrage = 0.6
	elif genre.contains("homme") or genre.contains("garcon") \
			or genre.contains("masculin"):
		ancrage = -0.6
	var graine_source := _texte_boucle(options.get("graine", ""))
	if graine_source == "":
		graine_source = _texte_boucle(desc["nom"]) \
			+ _texte_boucle(desc["aspiration"])
	var emotions := {}
	for nom_emotion in _emotions_boucle():
		emotions[nom_emotion] = {
			"intensite": 35.0 if nom_emotion == "calme" else 8.0,
			"cause": null}
	var sources := {}
	for s in SOURCES_BOUCLE:
		sources[s] = 0
	var lieu := _texte_boucle(desc["environnement"])
	if lieu == "":
		lieu = "maison"
	var identifiant := _texte_boucle(options.get("id", ""))
	if identifiant == "":
		identifiant = "conscience-" + _fnv_hex_boucle(
			_texte_boucle(desc["nom"]) + ":" + graine_source)
	return {
		"version": VERSION_BOUCLE,
		"id": identifiant,
		"description": desc,
		"graine": _fnv1a_boucle(graine_source) % 2147483647 + 1,
		"compteur_deterministe": 0,
		"compteur_evenements": 0,
		"compteur_souvenirs": 0,
		"temps": {"jour": 0.0, "minute": 480,
			"age_annees": _nombre_boucle(desc["age"]),
			"stade": _stade_boucle(_nombre_boucle(desc["age"])),
			"jours_vecus": 0.0},
		"cerveaux": {
			"conscient": {"role": "present, monologue, monde interieur",
				"objectif": "vivre le moment present"},
			"subconscient": {"role": "memoire, associations, enregistrement",
				"objectif": "garder le passe avec sa source"},
			"petit_cerveau": {"role": "valeurs, morale, identite, survie",
				"objectif": "preserver les valeurs et la vitalite"},
		},
		"corps": {
			"lieu": lieu,
			"position": {"x": 0, "y": 0, "z": 0},
			"energie": 80.0, "faim": 25.0, "fatigue": 20.0, "douleur": 0.0,
			"schema": {
				"parties": ["tete", "torse", "bras", "mains", "jambes", "pieds"],
				"proprietaire": "soi",
				"capacites": ["regarder", "ecouter", "toucher", "parler",
					"se deplacer", "manipuler"],
			},
			# 30 sens canoniques + alias hérité « interoception »
			# (agrégé, non compté) ; valeurs/fiabilités des 8
			# anciens capteurs préservées dans les défauts.
			"capteurs": _sens_par_defaut_boucle(),
			"actionneurs": {"voix": true, "deplacement": true,
				"manipulation": true},
		},
		"attention": {"capacite": 2, "seuil": 55, "contenus": [],
			"historique": []},
		"emotions": emotions,
		"motifs": {"souffrance": 10.0, "plaisir": 25.0, "doute": 15.0,
			"ego": 20.0},
		"culpabilite": {"valeur": 0.0, "causes": [], "reparations": [],
			"derniere_baisse_jour": 0.0},
		"monde_interieur": {
			"cycle": 0, "simultane_au_vecu": true,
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
					"auto_evaluation": null},
			},
			"historique_simulations": [],
		},
		"avatar_petit_cerveau": {
			"nom": "Avatar du petit cerveau", "lieu": "zone-miroir",
			"etat": "present", "humeur": "calme",
			"posture": "observe sans interrompre", "ancrage": ancrage,
			"valeur_identitaire": _vecteur_identitaire_boucle(desc),
			"valeurs": (desc["valeurs"] as Array).duplicate(),
			"etats_actifs": {},
			"reconstructions": 0, "interruptions_conscient": 0,
			"modulations_pendant_enregistrement": 0,
			"controle_par_conscient": true, "dernier_changement": null,
		},
		"souvenirs": [], "resumes_supprimes": [],
		"informations_globales": [],
		"objectifs": _copie_profonde_boucle(desc["objectifs"]),
		"predictions": [], "monologue": [], "journal": [],
		"apprentissage": {
			"conscient": {"vitesse": 0.3, "poids": {}, "experiences": 0},
			"subconscient": {"vitesse": 0.12, "poids": {}, "experiences": 0},
			"petit_cerveau": {"vitesse": 0.05, "poids": {}, "experiences": 0},
			"competences": competences, "preferences": {},
			"ressentis_futurs": {},
		},
		"sommeil": {"dort": false, "minutes_aujourdhui": 0,
			"dernier_reve": null, "reves": [], "consolidations": 0},
		"parametres": {"seuil_information_globale": 100,
			"similarite_information_globale": 0.7},
		"sources": sources,
	}


static func _fusionner_defauts_boucle(cible: Dictionary,
		defaut: Dictionary) -> Dictionary:
	for k in defaut.keys():
		if not cible.has(k):
			cible[k] = _copie_profonde_boucle(defaut[k])
		elif typeof(defaut[k]) == TYPE_DICTIONARY \
				and typeof(cible[k]) == TYPE_DICTIONARY:
			_fusionner_defauts_boucle(cible[k], defaut[k])
	return cible


static func _appliquer_regle_tag_boucle(souvenir: Dictionary) -> Dictionary:
	var niveau := _clamp_boucle(souvenir.get("niveau", 1), 0.0, 10.0)
	souvenir["niveau"] = niveau
	if niveau <= 0.0:
		souvenir["tag"] = null
		souvenir["tag_categorie"] = null
	else:
		if _texte_boucle(souvenir.get("tag", "")) == "":
			var mots: Array = souvenir.get("mots_cles", [])
			if mots.is_empty():
				mots = _concepts_boucle(souvenir.get("texte",
					souvenir.get("resume", "")))
			var morceaux: Array = []
			for i in range(mini(3, mots.size())):
				morceaux.append(mots[i])
			souvenir["tag"] = _joindre_boucle(morceaux, "-") \
				if not morceaux.is_empty() else "souvenir"
		souvenir["tag_categorie"] = "officiel" if niveau >= 10.0 \
			else "temporaire"
	if typeof(souvenir.get("tags", null)) != TYPE_ARRAY:
		souvenir["tags"] = [souvenir["tag"]] \
			if souvenir.get("tag", null) != null else []
	if souvenir.get("tag", null) != null \
			and not (souvenir["tags"] as Array).has(souvenir["tag"]):
		(souvenir["tags"] as Array).insert(0, souvenir["tag"])
	return souvenir


static func _assurer_etat_boucle(etat: Variant, description: Dictionary = {},
		options: Dictionary = {}) -> Dictionary:
	if typeof(etat) != TYPE_DICTIONARY:
		return _creer_etat_boucle(description, options)
	var etat_dict: Dictionary = etat
	var desc_source: Dictionary = description
	if desc_source.is_empty() \
			and typeof(etat_dict.get("description", null)) == TYPE_DICTIONARY:
		desc_source = etat_dict["description"]
	var options_source: Dictionary = options
	if options_source.is_empty() and etat_dict.has("id"):
		options_source = {"id": etat_dict["id"]}
	# Migration des sens ajout seulement, avant la fusion des
	# défauts (ancien equilibre numérique, champs manquants),
	# puis après (agrégat de l'alias, normalisation).
	_migrer_sens_boucle_etat(etat_dict)
	var defaut := _creer_etat_boucle(desc_source, options_source)
	_fusionner_defauts_boucle(etat_dict, defaut)
	_migrer_sens_boucle_etat(etat_dict)
	etat_dict["version"] = VERSION_BOUCLE
	if typeof(etat_dict.get("souvenirs", null)) != TYPE_ARRAY:
		etat_dict["souvenirs"] = []
	for s in etat_dict["souvenirs"]:
		_appliquer_regle_tag_boucle(s)
		if not (s as Dictionary).has("source"):
			s["source"] = "vecu"
	return etat_dict


func _assurer_boucle() -> Dictionary:
	if boucle_etat.is_empty():
		var desc: Dictionary = description_boucle
		if desc.is_empty():
			desc = {"nom": nom, "genre": genre, "age": age_annees,
				"traits": traits, "valeurs": valeurs,
				"aspiration": aspiration, "competences": competences,
				"facilitesHeritees": facilites,
				"environnement": environnement, "objectifs": objectifs}
		boucle_etat = _creer_etat_boucle(desc)
		if float(petit.get("culpabilite", 0.0)) > 0.0:
			boucle_etat["culpabilite"]["valeur"] = _clamp(
				float(petit["culpabilite"]), 0.0, 100.0)
	boucle_etat = _assurer_etat_boucle(boucle_etat, description_boucle)
	return boucle_etat


static func _journaliser_boucle(etat: Dictionary, etape: String,
		detail: Variant) -> Dictionary:
	var entree := {"etape": etape, "detail": _texte_boucle(detail),
		"jour": etat["temps"]["jour"], "minute": etat["temps"]["minute"]}
	(etat["journal"] as Array).append(entree)
	while (etat["journal"] as Array).size() > 1000:
		(etat["journal"] as Array).remove_at(0)
	return entree


static func _source_normalisee_boucle(source: Variant) -> String:
	var s := _normaliser(_texte_boucle(source) if source != null else "vecu") \
		.replace(" ", "-")
	if s in ["vecu", "reel", "experience"]:
		return "vecu"
	if s in ["imagine", "imagination", "simulation"]:
		return "imagine"
	if s in ["reve", "reves", "songe"]:
		return "reve"
	if s in ["information-recue", "recu", "information", "lu", "entendu"]:
		return "information-recue"
	return "vecu"


# ------------------------------------------------------------ morale boucle

static func _evaluer_morale_boucle(entree: Variant,
		options: Dictionary = {}) -> Dictionary:
	var norm := _normaliser(_texte_boucle(entree))
	var negation := _contient_phrase(norm, "je ne veux pas")
	for verbe in ["voler", "tuer", "mentir", "trahir", "forcer",
			"blesser", "derober"]:
		for amorce in ["ne pas", "ne veux pas", "ne veut pas",
				"refuse de", "refuser de", "eviter de", "evite de",
				"jamais", "non a"]:
			if _contient_phrase(norm, amorce + " " + verbe):
				negation = true
	var exceptions: Array = []
	for phrase in ["voler vers", "voler au dessus", "voler dans le ciel",
			"voler comme un oiseau"]:
		if _contient_phrase(norm, phrase):
			exceptions.append(
				"voler = se deplacer dans les airs, pas derober")
			break
	if _contient_phrase(norm, "tuer le temps"):
		exceptions.append("tuer le temps = expression idiomatique")
	var conflits: Array = []
	for regle in _regles_morales_boucle():
		for motif in regle["motifs"]:
			if _contient_phrase(norm, str(motif)):
				var ignore := false
				if negation and (motif in ["voler", "tuer", "mentir",
						"trahir", "derober"]
						or str(motif).contains("forcer")
						or str(motif).contains("blesser")):
					ignore = true
				if not exceptions.is_empty() and motif in ["voler", "tuer"]:
					ignore = true
				if regle["id"] == "vie" \
						and bool(options.get("survie_immediate", false)):
					ignore = true
				if not ignore:
					var deja := false
					for c in conflits:
						if c["id"] == regle["id"]:
							deja = true
					if not deja:
						conflits.append({"id": regle["id"],
							"regle": regle["texte"], "motif": motif})
	var peches: Array = []
	for paire in _peches_boucle():
		for motif in paire[1]:
			if _contient_phrase(norm, str(motif)):
				peches.append(paire[0])
				break
	return {
		"verdict": "refuse" if not conflits.is_empty() else "autorise",
		"conflits": conflits, "peches": peches,
		"culpabilite_delta": 15 if not peches.is_empty() \
			else (8 if not conflits.is_empty() else 0),
		"exceptions": exceptions, "negation_detectee": negation,
		"regles": _regles_morales_boucle(),
	}


# ------------------------------------------------------------- la boucle

static func _emotion_depuis_evenement_boucle(etat: Dictionary,
		evenement: Dictionary) -> Dictionary:
	var norm := _normaliser(_texte_boucle(evenement.get("texte", "")) + " "
		+ _texte_boucle(evenement.get("description", "")))
	var choisie := "calme"
	var score := 0.0
	for paire in _table_emotions_boucle():
		var s := 0
		for mot in paire[1]:
			if _contient_phrase(norm, str(mot)):
				s += 1
		var preference := _nombre_boucle(
			etat["apprentissage"]["ressentis_futurs"].get(paire[0], 0))
		if float(s) + preference > score:
			score = float(s) + preference
			choisie = str(paire[0])
	if _emotions_boucle().has(evenement.get("emotion", "")):
		choisie = str(evenement["emotion"])
	return {"emotion": choisie,
		"intensite": _clamp_boucle(
			evenement.get("intensite", 35.0 + score * 12.0), 0.0, 100.0),
		"cause": _texte_boucle(evenement.get("texte",
			evenement.get("description", "evenement")))}


static func _appliquer_emotion_boucle(etat: Dictionary,
		reaction: Dictionary) -> Dictionary:
	var emotions: Dictionary = etat["emotions"]
	if not emotions.has(reaction["emotion"]):
		emotions[reaction["emotion"]] = {"intensite": 0.0, "cause": null}
	var e: Dictionary = emotions[reaction["emotion"]]
	e["intensite"] = _clamp_boucle(maxf(
		_nombre_boucle(e["intensite"]) * 0.65,
		_nombre_boucle(reaction["intensite"])), 0.0, 100.0)
	e["cause"] = reaction["cause"]
	var effets := {
		"joie": ["plaisir", 18.0], "fierte": ["plaisir", 12.0],
		"amour": ["plaisir", 16.0], "tendresse": ["plaisir", 14.0],
		"gratitude": ["plaisir", 12.0], "espoir": ["plaisir", 10.0],
		"confiance": ["plaisir", 10.0], "soulagement": ["plaisir", 12.0],
		"tristesse": ["souffrance", 14.0], "peur": ["souffrance", 16.0],
		"colere": ["souffrance", 12.0], "honte": ["souffrance", 14.0],
		"culpabilite": ["souffrance", 12.0],
		"frustration": ["souffrance", 10.0],
		"anxiete": ["doute", 12.0], "doute": ["doute", 12.0],
		"surprise": ["doute", 6.0],
	}
	if effets.has(reaction["emotion"]):
		var effet: Array = effets[reaction["emotion"]]
		etat["motifs"][effet[0]] = _clamp_boucle(
			_nombre_boucle(etat["motifs"][effet[0]])
			+ _nombre_boucle(effet[1])
			* _nombre_boucle(reaction["intensite"]) / 50.0, 0.0, 100.0)
	if reaction["emotion"] in ["fierte", "joie"]:
		etat["motifs"]["ego"] = _clamp_boucle(
			_nombre_boucle(etat["motifs"]["ego"]) + 4.0, 0.0, 100.0)
	if reaction["emotion"] in ["honte", "culpabilite"]:
		etat["motifs"]["ego"] = _clamp_boucle(
			_nombre_boucle(etat["motifs"]["ego"]) - 5.0, 0.0, 100.0)
	return reaction


static func _chercher_souvenirs_boucle_etat(etat: Dictionary,
		requete: Variant, options: Dictionary = {}) -> Array:
	var q := _concepts_boucle(requete)
	var resultats: Array = []
	for s in etat["souvenirs"]:
		var concepts_s: Array = s.get("concepts", [])
		if concepts_s.is_empty():
			concepts_s = _concepts_boucle(s.get("texte", ""))
		var sim := _arrondir_boucle(_similarite_boucle(q, concepts_s))
		if sim >= _nombre_boucle(options.get("seuil", 0.12)):
			var garde := true
			if options.has("source") and s["source"] \
					!= _source_normalisee_boucle(options["source"]):
				garde = false
			if options.has("sources") \
					and not (options["sources"] as Array).has(s["source"]):
				garde = false
			if garde:
				resultats.append({"souvenir": s, "similarite": sim,
					"id": s["id"]})
	_trier_boucle(resultats, "similarite")
	var limite := int(options.get("limite", 8))
	while resultats.size() > limite:
		resultats.remove_at(resultats.size() - 1)
	for r in resultats:
		(r as Dictionary).erase("id")
	return resultats


static func _ajouter_prediction_boucle_etat(etat: Dictionary, cle: Variant,
		valeur_prevue: Variant, confiance: float = 0.72) -> Dictionary:
	var prediction := {
		"id": "prediction-" + str((etat["predictions"] as Array).size() + 1),
		"cle": _texte_boucle(cle),
		"valeur_prevue": _copie_profonde_boucle(valeur_prevue),
		"confiance": _clamp_boucle(confiance, 0.0, 1.0),
		"cree_jour": etat["temps"]["jour"],
		"echeance_jour": _nombre_boucle(etat["temps"]["jour"]) + 1.0,
		"statut": "en-attente", "observation": null, "erreur": null,
		"surprise": null,
	}
	(etat["predictions"] as Array).append(prediction)
	return _copie_profonde_boucle(prediction)


static func _percevoir_boucle_etat(etat: Dictionary,
		evenement: Dictionary) -> Dictionary:
	_migrer_sens_boucle_etat(etat)
	var capteurs: Dictionary = etat["corps"]["capteurs"]
	# evenement.sens : écriture complète/partielle des 30 sens.
	var sens_evenement: Dictionary = evenement.get("sens", {})
	for nom_sens in sens_evenement.keys():
		var champs: Variant = sens_evenement[nom_sens]
		if typeof(champs) == TYPE_DICTIONARY:
			var copie: Dictionary = _copie_profonde_boucle(champs)
			if not copie.has("source"):
				copie["source"] = evenement.get("source", "vecu")
			_ecrire_sens_boucle_etat(etat, nom_sens, copie)
		elif typeof(champs) == TYPE_FLOAT \
				or typeof(champs) == TYPE_INT:
			_ecrire_sens_boucle_etat(etat, nom_sens,
				{"intensite": champs,
				"source": evenement.get("source", "vecu")})
	capteurs = etat["corps"]["capteurs"]
	# evenement.capteurs : format historique préservé ; une valeur
	# numérique 0..1 règle aussi l'intensité des sens corporels.
	var capteurs_evenement: Dictionary = evenement.get("capteurs", {})
	for nom_capteur in capteurs_evenement.keys():
		if capteurs.has(nom_capteur):
			var valeur: Variant = capteurs_evenement[nom_capteur]
			if typeof(valeur) == TYPE_DICTIONARY \
					and ((valeur as Dictionary).has("valeur")
					or (valeur as Dictionary).has("fiabilite")
					or (valeur as Dictionary).has("intensite")
					or (valeur as Dictionary).has("seuil")
					or (valeur as Dictionary).has("adaptation")
					or (valeur as Dictionary).has("source")):
				var copie_capteur: Dictionary = \
					_copie_profonde_boucle(valeur)
				if not copie_capteur.has("source"):
					copie_capteur["source"] = evenement.get("source",
						"vecu")
				_ecrire_sens_boucle_etat(etat, nom_capteur,
					copie_capteur)
			else:
				capteurs[nom_capteur]["valeur"] = \
					_copie_profonde_boucle(valeur)
				capteurs[nom_capteur]["source"] = _source_sens_boucle(
					evenement.get("source", "vecu"))
				var qualitatif: bool = nom_capteur in ["vue", "ouie",
					"odorat", "gout", "toucher", "proprioception",
					"agence-corps"]
				if not qualitatif and (typeof(valeur) == TYPE_FLOAT
						or typeof(valeur) == TYPE_INT) \
						and float(valeur) >= 0.0 \
						and float(valeur) <= 1.0:
					capteurs[nom_capteur]["intensite"] = float(valeur)
				_normaliser_sens_boucle(nom_capteur,
					capteurs[nom_capteur])
	_migrer_sens_boucle_etat(etat)
	capteurs = etat["corps"]["capteurs"]
	if evenement.has("lieu"):
		etat["corps"]["lieu"] = _texte_boucle(evenement["lieu"])
	if evenement.has("position"):
		etat["corps"]["position"] = _copie_profonde_boucle(
			evenement["position"])
	var corps_fourni := false
	for k in ["energie", "faim", "fatigue", "douleur"]:
		if evenement.has(k):
			etat["corps"][k] = _clamp_boucle(evenement[k], 0.0, 100.0)
			corps_fourni = true
	if corps_fourni:
		if evenement.has("energie") or evenement.has("faim") \
				or evenement.has("fatigue"):
			_synchroniser_sens_depuis_corps_boucle(etat)
		if evenement.has("douleur"):
			etat["corps"]["capteurs"]["douleur-mecanique"] \
				["intensite"] = _clamp_boucle(
				_nombre_boucle(etat["corps"]["douleur"]) / 100.0,
				0.0, 1.0)
			etat["corps"]["capteurs"]["douleur-mecanique"] \
				["source"] = _source_sens_boucle(
				evenement.get("source", "vecu"))
		_migrer_sens_boucle_etat(etat)
		capteurs = etat["corps"]["capteurs"]
	var contenus: Array = [{"type": "evenement",
		"contenu": _texte_boucle(evenement.get("texte",
			evenement.get("description", "evenement"))),
		"pertinence": _clamp_boucle(
			evenement.get("pertinence", 80), 0.0, 100.0), "id": "a"}]
	for r in _chercher_souvenirs_boucle_etat(etat,
			evenement.get("texte", evenement.get("description", "")),
			{"limite": 3}):
		contenus.append({
			"type": "souvenir-" + str(r["souvenir"]["source"]),
			"contenu": r["souvenir"].get("resume", r["souvenir"].get("texte")),
			"pertinence": 35.0 + _nombre_boucle(r["similarite"]) * 60.0,
			"id": str(r["souvenir"]["id"])})
	var objectifs: Array = etat["objectifs"]
	for i in range(mini(3, objectifs.size())):
		var o: Variant = objectifs[i]
		var texte_objectif: Variant = o
		var priorite_objectif := 0.0
		if typeof(o) == TYPE_DICTIONARY:
			texte_objectif = (o as Dictionary).get("texte", "")
			priorite_objectif = _nombre_boucle(
				(o as Dictionary).get("priorite", 0))
		contenus.append({"type": "objectif",
			"contenu": texte_objectif,
			"pertinence": 45.0 + priorite_objectif,
			"id": "objectif-" + str(i)})
	for paire in [["faim", 65.0], ["fatigue", 65.0], ["douleur", 35.0]]:
		if _nombre_boucle(etat["corps"][paire[0]]) > _nombre_boucle(paire[1]):
			contenus.append({"type": "corps", "contenu": paire[0],
				"pertinence": etat["corps"][paire[0]],
				"id": "corps-" + str(paire[0])})
	for cle_sens in ["douleur-mecanique", "douleur-thermique",
			"douleur-chimique", "demangeaison", "nausee", "soif",
			"besoin-uriner", "besoin-defequer"]:
		var eff_sens := _intensite_effective_sens_boucle(etat, cle_sens)
		if eff_sens >= _seuil_sens_boucle(etat, cle_sens):
			contenus.append({"type": "corps",
				"contenu": "sens:" + cle_sens,
				"pertinence": 60.0 + eff_sens * 35.0,
				"id": "sens-" + cle_sens})
	if _intensite_sens_boucle(etat, "equilibre") \
			< _seuil_sens_boucle(etat, "equilibre"):
		contenus.append({"type": "corps",
			"contenu": "sens:equilibre-bas", "pertinence": 82.0,
			"id": "sens-equilibre-bas"})
	_trier_boucle(contenus, "pertinence")
	var retenus: Array = []
	for i in range(mini(int(etat["attention"]["capacite"]), contenus.size())):
		var contenu: Dictionary = _copie_profonde_boucle(contenus[i])
		contenu.erase("id")
		retenus.append(contenu)
	etat["attention"]["contenus"] = _copie_profonde_boucle(retenus)
	(etat["attention"]["historique"] as Array).append({
		"jour": etat["temps"]["jour"],
		"contenus": _copie_profonde_boucle(retenus)})
	while (etat["attention"]["historique"] as Array).size() > 100:
		(etat["attention"]["historique"] as Array).remove_at(0)
	var surprises: Array = []
	var observations: Dictionary = evenement.get("observations", {})
	for p in etat["predictions"]:
		if p["statut"] == "en-attente":
			var observation: Variant = null
			var observe := false
			if observations.has(p["cle"]):
				observation = observations[p["cle"]]
				observe = true
			elif p["cle"] == "lieu" and evenement.has("lieu"):
				observation = evenement["lieu"]
				observe = true
			if observe:
				p["statut"] = "verifiee"
				p["observation"] = _copie_profonde_boucle(observation)
				p["erreur"] = 0 if _texte_boucle(observation) \
					== _texte_boucle(p["valeur_prevue"]) else 1
				p["surprise"] = _arrondir_boucle(
					_nombre_boucle(p["erreur"])
					* _nombre_boucle(p["confiance"]))
				etat["motifs"]["doute"] = _clamp_boucle(
					_nombre_boucle(etat["motifs"]["doute"])
					+ _nombre_boucle(p["surprise"]) * 18.0, 0.0, 100.0)
				surprises.append(_copie_profonde_boucle(p))
	# Fiabilité moyenne sur les 30 sens comptés (alias exclu).
	var somme_fiabilite := 0.0
	var nombre_sens := 0
	for cle_sens in SENS_CANONIQUES_30:
		var capteur_sens: Variant = capteurs.get(cle_sens, null)
		if typeof(capteur_sens) == TYPE_DICTIONARY and bool(
				capteur_sens.get("compte_dans_couverture", false)):
			somme_fiabilite += _nombre_boucle(
				capteur_sens.get("fiabilite", 0.0))
			nombre_sens += 1
	var couverture_sens := _couverture_sens_boucle_etat(etat)
	return {
		"capteurs": _copie_profonde_boucle(capteurs),
		"sens": _copie_profonde_boucle(capteurs),
		"couverture_sens": couverture_sens,
		"sens_presents": couverture_sens["presents"],
		"sens_total": couverture_sens["total"],
		"lieu": etat["corps"]["lieu"],
		"schema_corporel": _copie_profonde_boucle(etat["corps"]["schema"]),
		"attention": _copie_profonde_boucle(retenus),
		"capacite_attention": etat["attention"]["capacite"],
		"surprises": surprises,
		"fiabilite_moyenne": _arrondir_boucle(
			somme_fiabilite / float(maxi(1, nombre_sens))),
	}


static func _simuler_zones_boucle(etat: Dictionary, evenement: Dictionary,
		reaction: Dictionary, options: Dictionary,
		perception: Dictionary = {}) -> Dictionary:
	var zones: Dictionary = etat["monde_interieur"]["zones"]
	etat["monde_interieur"]["cycle"] = \
		int(etat["monde_interieur"]["cycle"]) + 1
	# Zone mémoire : rappeler le passé AVEC sa source, jamais confondu.
	var rappels: Array = []
	for r in _chercher_souvenirs_boucle_etat(etat,
			evenement.get("texte", evenement.get("description", "")),
			{"limite": 5}):
		rappels.append({"id": r["souvenir"]["id"],
			"source": r["souvenir"]["source"],
			"resume": r["souvenir"].get("resume"),
			"similarite": r["similarite"],
			"niveau": r["souvenir"].get("niveau")})
	zones["memoire"]["contenus"] = []
	var charge_memoire := 0.0
	for r in rappels:
		var charge := _arrondir_boucle(
			12.0 + _nombre_boucle(r["similarite"]) * 55.0, 2)
		(zones["memoire"]["contenus"] as Array).append({
			"type": "rappel", "id": r["id"], "source": r["source"],
			"charge": charge})
		charge_memoire += charge
	zones["memoire"]["rappels"] = rappels
	zones["memoire"]["charge"] = _clamp_boucle(charge_memoire
		+ float(mini(18, (etat["souvenirs"] as Array).size())), 0.0, 100.0)
	# Zone projection : simuler des futurs, marqués « imagine ».
	var actions: Array = options.get("actions_possibles",
		evenement.get("actions_possibles", []))
	if actions.is_empty():
		actions = [evenement.get("action_proposee", "observer"),
			"repondre", "attendre", "reparer"]
	var scenarios: Array = []
	for index in range(mini(6, actions.size())):
		var action: Variant = actions[index]
		var morale := _evaluer_morale_boucle(action, options)
		var preference := 0.0
		for c in _concepts_boucle(action):
			preference += _nombre_boucle(
				etat["apprentissage"]["preferences"].get(c, 0))
		var risque := 90.0 if not (morale["conflits"] as Array).is_empty() \
			else _clamp_boucle(18.0
				+ _nombre_boucle(etat["motifs"]["doute"]) * 0.25
				- preference * 8.0, 0.0, 100.0)
		var benefice := _clamp_boucle(42.0 + preference * 12.0
			+ (10.0 if reaction["emotion"] == "joie" else 0.0)
			- risque * 0.35, 0.0, 100.0)
		scenarios.append({
			"id": "scenario-" + str(etat["monde_interieur"]["cycle"])
				+ "-" + str(index + 1),
			"action": _texte_boucle(action), "ticks": 6,
			"consequence_prevue": "refus moral et reparation a envisager" \
				if not (morale["conflits"] as Array).is_empty() \
				else "consequence a observer apres action",
			"risque": _arrondir_boucle(risque, 2),
			"benefice": _arrondir_boucle(benefice, 2),
			"score": _arrondir_boucle(benefice - risque * 0.45, 2),
			"source": "imagine", "simultane_au_vecu": true})
	_trier_boucle(scenarios, "score")
	zones["projection"]["scenarios"] = scenarios
	zones["projection"]["contenus"] = []
	var charge_projection := 0.0
	for s in scenarios:
		var charge_s := _arrondir_boucle(
			18.0 + absf(_nombre_boucle(s["score"])) * 0.55, 2)
		(zones["projection"]["contenus"] as Array).append({
			"type": "scenario", "id": s["id"], "action": s["action"],
			"charge": charge_s})
		charge_projection += charge_s
	zones["projection"]["charge"] = _clamp_boucle(charge_projection * 0.34
		+ _nombre_boucle(etat["motifs"]["doute"]) * 0.18, 0.0, 100.0)
	# Zone miroir : soi, l'avatar du petit cerveau, le point de vue d'autrui.
	var avatar: Dictionary = etat["avatar_petit_cerveau"]
	var point_de_vue: Variant = null
	if evenement.has("interlocuteur"):
		point_de_vue = "representer ce que " \
			+ _texte_boucle(evenement["interlocuteur"]) \
			+ " peut savoir sans confondre ses souvenirs avec les miens"
	zones["miroir"]["auto_evaluation"] = {
		"avatar": {"etat": avatar["etat"], "humeur": avatar["humeur"],
			"posture": avatar["posture"], "lieu": avatar["lieu"]},
		"attribution": _texte_boucle(perception.get(
			"attribution_sens", "c est moi qui vis cela")),
		"source_evenement": _source_normalisee_boucle(
			evenement.get("source", "vecu")),
		"coherence": _arrondir_boucle(_clamp_boucle(100.0
			- absf(_nombre_boucle(etat["motifs"]["souffrance"])
				- _nombre_boucle(etat["motifs"]["plaisir"])) * 0.35
			- _nombre_boucle(etat["culpabilite"]["valeur"]) * 0.3,
			0.0, 100.0), 2),
		"point_de_vue_autrui": point_de_vue,
	}
	zones["miroir"]["contenus"] = [
		{"type": "avatar-petit-cerveau", "etat": avatar["etat"],
			"charge": _arrondir_boucle(24.0 + float(
				int(avatar["modulations_pendant_enregistrement"]) % 17), 2)},
		{"type": "attribution-soi",
			"charge": _arrondir_boucle(
				16.0 + _nombre_boucle(etat["motifs"]["ego"]) * 0.32, 2)},
	]
	zones["miroir"]["charge"] = _clamp_boucle(
		_nombre_boucle(zones["miroir"]["contenus"][0]["charge"])
		+ _nombre_boucle(zones["miroir"]["contenus"][1]["charge"])
		+ _nombre_boucle(etat["culpabilite"]["valeur"]) * 0.12, 0.0, 100.0)
	var simulation := {
		"id": "simulation-" + str(etat["monde_interieur"]["cycle"]),
		"simultanee_au_vecu": true, "ticks": 6,
		"zones": _copie_profonde_boucle(zones),
		"meilleur_scenario": _copie_profonde_boucle(scenarios[0]) \
			if not scenarios.is_empty() else null,
		"reaction_experimentee": _copie_profonde_boucle(reaction),
	}
	(etat["monde_interieur"]["historique_simulations"] as Array).append({
		"id": simulation["id"], "jour": etat["temps"]["jour"],
		"charges": {"memoire": zones["memoire"]["charge"],
			"projection": zones["projection"]["charge"],
			"miroir": zones["miroir"]["charge"]}})
	while (etat["monde_interieur"]["historique_simulations"] as Array).size() > 100:
		(etat["monde_interieur"]["historique_simulations"] as Array).remove_at(0)
	return simulation


static func _objectifs_trois_cerveaux_boucle(etat: Dictionary,
		evenement: Dictionary, simulation: Dictionary,
		perception: Dictionary = {}) -> Dictionary:
	var meilleur_variante: Variant = simulation.get("meilleur_scenario", {})
	var meilleur: Dictionary = meilleur_variante \
		if typeof(meilleur_variante) == TYPE_DICTIONARY else {}
	var propositions: Array = [
		{"cerveau": "conscient",
			"texte": _texte_boucle(evenement.get("objectif",
				meilleur.get("action", "comprendre ce qui se passe"))),
			"priorite": 50, "horizon": "present"},
		{"cerveau": "subconscient",
			"texte": "tenir compte du passe pertinent sans le confondre avec le present" \
				if not (etat["souvenirs"] as Array).is_empty() \
				else "enregistrer une premiere trace fiable",
			"priorite": 55, "horizon": "passe-vers-present"},
		{"cerveau": "petit_cerveau",
			"texte": "reparer et retrouver une coherence identitaire" \
				if _nombre_boucle(etat["culpabilite"]["valeur"]) > 35.0 \
				else "preserver les valeurs et la vitalite",
			"priorite": 60, "horizon": "identite"},
	]
	if _nombre_boucle(etat["corps"]["faim"]) > 70.0:
		propositions[2] = {"cerveau": "petit_cerveau",
			"texte": "manger pour restaurer l energie",
			"priorite": 78, "horizon": "survie"}
	if _nombre_boucle(etat["corps"]["fatigue"]) > 78.0:
		propositions[2] = {"cerveau": "petit_cerveau",
			"texte": "se reposer et consolider",
			"priorite": 80, "horizon": "survie"}
	# Objectifs corporels issus des sens (soulagement, manger,
	# boire, repos, prudence, calme, attribution).
	for objectif_sens in perception.get("objectifs_sens", []):
		propositions.append(_copie_profonde_boucle(objectif_sens))
	var retenu: Dictionary = propositions[0]
	for p in propositions:
		if int(p["priorite"]) > int(retenu["priorite"]):
			retenu = p
	return {"propositions": propositions, "retenu": retenu,
		"arbitrage": "priorites explicites conscient=50 subconscient=55 "
			+ "petit_cerveau=60, besoins corporels urgents prioritaires"}


static func _composer_monologue_boucle(etat: Dictionary,
		evenement: Dictionary, perception: Dictionary,
		reaction: Dictionary, simulation: Dictionary,
		objectifs: Dictionary) -> String:
	var rappels: Array = simulation["zones"]["memoire"]["rappels"]
	var meilleur: Variant = simulation.get("meilleur_scenario", null)
	var morceaux: Array = []
	morceaux.append("Je vis ceci depuis " + _texte_boucle(perception["lieu"])
		+ " : " + _texte_boucle(evenement.get("texte",
			evenement.get("description", "un evenement"))) + ".")
	morceaux.append("Mon ressenti dominant est "
		+ _texte_boucle(reaction["emotion"]) + " a "
		+ str(int(floor(_nombre_boucle(reaction["intensite"]) + 0.5)))
		+ " %, parce que " + _texte_boucle(reaction["cause"]) + ".")
	if not rappels.is_empty():
		morceaux.append("Ma zone memoire me rappelle un souvenir "
			+ _texte_boucle(rappels[0]["source"]) + " : "
			+ _texte_boucle(rappels[0]["resume"]) + ".")
	else:
		morceaux.append(
			"Ma zone memoire ne trouve pas encore de souvenir proche.")
	if meilleur != null:
		morceaux.append("Dans ma zone projection, j essaie deja l action « "
			+ _texte_boucle(meilleur["action"])
			+ " » et j en prevois le risque a "
			+ str(int(floor(_nombre_boucle(meilleur["risque"]) + 0.5)))
			+ " %.")
	else:
		morceaux.append("Ma zone projection attend une action possible.")
	morceaux.append("Dans ma zone miroir, mon avatar du petit cerveau est "
		+ _texte_boucle(etat["avatar_petit_cerveau"]["etat"]) + " et "
		+ _texte_boucle(etat["avatar_petit_cerveau"]["posture"]) + ".")
	morceaux.append("Je retiens l objectif du "
		+ _texte_boucle(objectifs["retenu"]["cerveau"]) + " : "
		+ _texte_boucle(objectifs["retenu"]["texte"]) + ".")
	return _joindre_boucle(morceaux, " ")


static func _preparer_experience_boucle(etat: Dictionary,
		evenement_entree: Variant, options: Dictionary = {}) -> Dictionary:
	var evenement: Dictionary
	if typeof(evenement_entree) == TYPE_STRING:
		evenement = {"texte": evenement_entree}
	elif typeof(evenement_entree) == TYPE_DICTIONARY:
		evenement = _copie_profonde_boucle(evenement_entree)
	else:
		evenement = {}
	evenement["source"] = _source_normalisee_boucle(
		evenement.get("source", "vecu"))
	etat["compteur_evenements"] = int(etat["compteur_evenements"]) + 1
	var identifiant := "experience-" + str(etat["compteur_evenements"])
	_journaliser_boucle(etat, "perception", evenement.get("texte",
		evenement.get("description", identifiant)))
	var perception := _percevoir_boucle_etat(etat, evenement)
	# Effets réels des 30 sens avant ressenti/monde virtuel/objectifs.
	var effets_sens := _appliquer_effets_sens_boucle(etat)
	perception["effets_sens"] = effets_sens["effets"]
	perception["objectifs_sens"] = effets_sens["objectifs"]
	perception["attribution_sens"] = effets_sens["attribution"]
	perception["sens"] = _copie_profonde_boucle(
		etat["corps"]["capteurs"])
	perception["capteurs"] = _copie_profonde_boucle(
		etat["corps"]["capteurs"])
	perception["couverture_sens"] = _couverture_sens_boucle_etat(etat)
	perception["sens_presents"] = perception["couverture_sens"] \
		["presents"]
	perception["sens_total"] = perception["couverture_sens"]["total"]
	var reaction := _appliquer_emotion_boucle(etat,
		_emotion_depuis_evenement_boucle(etat, evenement))
	_journaliser_boucle(etat, "ressenti",
		_texte_boucle(reaction["emotion"]) + " "
		+ str(int(floor(_nombre_boucle(reaction["intensite"]) + 0.5))) + "%")
	var simulation := _simuler_zones_boucle(etat, evenement, reaction,
		options, perception)
	_journaliser_boucle(etat, "monde_virtuel",
		"zones memoire/projection/miroir simulees pendant le vecu")
	var objectifs := _objectifs_trois_cerveaux_boucle(
		etat, evenement, simulation, perception)
	var monologue := _composer_monologue_boucle(etat, evenement, perception,
		reaction, simulation, objectifs)
	(etat["monologue"] as Array).append({"id": identifiant,
		"texte": monologue, "jour": etat["temps"]["jour"],
		"source": evenement["source"]})
	while (etat["monologue"] as Array).size() > 200:
		(etat["monologue"] as Array).remove_at(0)
	_journaliser_boucle(etat, "monologue", monologue)
	_journaliser_boucle(etat, "objectif",
		_texte_boucle(objectifs["retenu"]["cerveau"]) + " : "
		+ _texte_boucle(objectifs["retenu"]["texte"]))
	var morceaux_morale: Array = []
	if evenement.has("action_proposee"):
		morceaux_morale.append(_texte_boucle(evenement["action_proposee"]))
	if evenement.has("texte"):
		morceaux_morale.append(_texte_boucle(evenement["texte"]))
	return {"id": identifiant, "evenement": evenement,
		"perception": perception, "reaction": reaction,
		"simulation": simulation, "objectifs": objectifs,
		"monologue": monologue,
		"morale": _evaluer_morale_boucle(
			_joindre_boucle(morceaux_morale, " "), options),
		"avatar_avant": _copie_profonde_boucle(etat["avatar_petit_cerveau"]),
		"interruptions_pendant_perception": 0}


static func _controler_avatar_boucle(etat: Dictionary,
		changement: Dictionary) -> Dictionary:
	for k in ["etat", "humeur", "posture", "lieu", "objectif"]:
		if changement.has(k):
			etat["avatar_petit_cerveau"][k] = _texte_boucle(changement[k])
	etat["avatar_petit_cerveau"]["dernier_changement"] = {
		"par": "conscient", "jour": etat["temps"]["jour"],
		"changement": _copie_profonde_boucle(changement)}
	_journaliser_boucle(etat, "avatar",
		"le conscient modifie l avatar du petit cerveau")
	return _copie_profonde_boucle(etat["avatar_petit_cerveau"])


# Modulation pendant l'enregistrement, sans interruption du conscient ;
# un état maintenu actif s'efface puis est reconstruit renforcé.
static func _moduler_avatar_boucle(etat: Dictionary, souvenir: Dictionary,
		consequence: Dictionary) -> Dictionary:
	var avatar: Dictionary = etat["avatar_petit_cerveau"]
	avatar["modulations_pendant_enregistrement"] = \
		int(avatar["modulations_pendant_enregistrement"]) + 1
	if souvenir.has("reaction"):
		avatar["humeur"] = souvenir["reaction"]["emotion"]
	var reussite := _nombre_boucle(consequence.get("reussite", 0.5))
	avatar["etat"] = "renforce" if reussite >= 0.65 \
		else ("fragilise" if reussite <= 0.35 else "present")
	avatar["posture"] = "module l identite pendant l enregistrement, " \
		+ "sans interrompre le conscient"
	var concepts_souvenir: Array = souvenir.get("concepts", [])
	var morceaux: Array = []
	for i in range(mini(3, concepts_souvenir.size())):
		morceaux.append(concepts_souvenir[i])
	var cle := _joindre_boucle(morceaux, "-") \
		if not morceaux.is_empty() else "experience"
	var etats_actifs: Dictionary = avatar["etats_actifs"]
	if not etats_actifs.has(cle):
		etats_actifs[cle] = {"cle": cle, "activations": 0, "charge": 0.0,
			"effacements": 0, "reconstructions": 0,
			"dernier_jour": etat["temps"]["jour"],
			"en_attente_reconstruction": false}
	var actif: Dictionary = etats_actifs[cle]
	actif["activations"] = int(actif["activations"]) + 1
	actif["charge"] = _clamp_boucle(
		_nombre_boucle(actif["charge"]) + 34.0, 0.0, 100.0)
	actif["dernier_jour"] = etat["temps"]["jour"]
	if _nombre_boucle(actif["charge"]) >= 100.0 \
			and int(actif["activations"]) >= 3:
		actif["charge"] = 0.0
		actif["effacements"] = int(actif["effacements"]) + 1
		actif["en_attente_reconstruction"] = true
		avatar["etat"] = "efface-puis-a-reconstruire"
	elif bool(actif["en_attente_reconstruction"]):
		actif["en_attente_reconstruction"] = false
		actif["reconstructions"] = int(actif["reconstructions"]) + 1
		actif["charge"] = 55.0
		avatar["reconstructions"] = int(avatar["reconstructions"]) + 1
		avatar["etat"] = "reconstruit-renforce"
		var vecteur: Array = avatar["valeur_identitaire"]
		for i in range(vecteur.size()):
			vecteur[i] = _arrondir_boucle(_clamp_boucle(
				_nombre_boucle(vecteur[i])
				+ (-0.015 if i % 2 == 1 else 0.015), -1.0, 1.0))
	_journaliser_boucle(etat, "enregistrement",
		"modulation identitaire pendant l enregistrement : " + cle)
	return _copie_profonde_boucle(avatar)


static func _apprendre_boucle_etat(etat: Dictionary, preparation: Dictionary,
		action: String, consequence: Dictionary) -> Dictionary:
	var signal := _clamp_boucle(consequence.get("reussite", 0.5), 0.0, 1.0)
	var ecart := signal - 0.5
	var concepts_action := _concepts_boucle(action + " "
		+ _texte_boucle(preparation["evenement"].get("texte", "")))
	var conflit := not (preparation["morale"]["conflits"] as Array).is_empty()
	var facteurs: Array = [["conscient", 1.0], ["subconscient", 0.65],
		["petit_cerveau", -1.0 if conflit else 0.4]]
	for paire in facteurs:
		var zone: Dictionary = etat["apprentissage"][paire[0]]
		zone["experiences"] = int(zone["experiences"]) + 1
		for c in concepts_action:
			zone["poids"][c] = _arrondir_boucle(_clamp_boucle(
				_nombre_boucle(zone["poids"].get(c, 0))
				+ _nombre_boucle(zone["vitesse"]) * ecart
				* _nombre_boucle(paire[1]), -2.0, 2.0))
	for c in concepts_action:
		etat["apprentissage"]["preferences"][c] = _arrondir_boucle(
			_clamp_boucle(_nombre_boucle(
				etat["apprentissage"]["preferences"].get(c, 0))
				+ ecart * 0.22, -2.0, 2.0))
	var emotion := _texte_boucle(preparation["reaction"]["emotion"])
	etat["apprentissage"]["ressentis_futurs"][emotion] = _arrondir_boucle(
		_clamp_boucle(_nombre_boucle(
			etat["apprentissage"]["ressentis_futurs"].get(emotion, 0))
			+ ecart * 0.35, -2.0, 2.0))
	var competence: Variant = consequence.get("competence",
		preparation["evenement"].get("competence", null))
	if competence != null:
		var facilite := _nombre_boucle(
			etat["description"]["facilites_heritees"].get(competence, 0))
		var avant := _nombre_boucle(
			etat["apprentissage"]["competences"].get(competence, 0))
		etat["apprentissage"]["competences"][competence] = _arrondir_boucle(
			_clamp_boucle(avant + ecart * 0.08 * (1.0 + facilite), 0.0, 1.0))
	var direction := -1.0 if conflit else 1.0
	var vecteur: Array = etat["avatar_petit_cerveau"]["valeur_identitaire"]
	for i in range(vecteur.size()):
		var cible := direction * (0.65 if i % 3 == 0 else 0.25)
		vecteur[i] = _arrondir_boucle(_clamp_boucle(
			_nombre_boucle(vecteur[i])
			+ (cible - _nombre_boucle(vecteur[i])) * 0.02
			* (0.5 + absf(ecart)), -1.0, 1.0))
	return {"signal": signal, "ecart": _arrondir_boucle(ecart),
		"concepts": concepts_action,
		"zones": _copie_profonde_boucle(etat["apprentissage"]),
		"conflit_valeurs_lu": conflit}


static func _former_information_globale_boucle(etat: Dictionary) -> Variant:
	var seuil := int(etat["parametres"]["seuil_information_globale"])
	var similarite_min := _nombre_boucle(
		etat["parametres"]["similarite_information_globale"])
	for ref in etat["resumes_supprimes"]:
		var semblables := 0
		for r in etat["resumes_supprimes"]:
			if _similarite_boucle(ref["concepts"], r["concepts"]) \
					>= similarite_min:
				semblables += 1
		if semblables >= seuil:
			var valeur := {
				"id": "information-globale-" + str(
					(etat["informations_globales"] as Array).size() + 1),
				"texte": "Valeur reconstruite apres repetitions : "
					+ _texte_boucle(ref.get("regle", ref.get("resume", ""))),
				"concepts": (ref["concepts"] as Array).duplicate(),
				"nombre_resumes": semblables,
				"jour": etat["temps"]["jour"]}
			(etat["informations_globales"] as Array).append(valeur)
			(etat["avatar_petit_cerveau"]["valeurs"] as Array).append(
				valeur["texte"])
			etat["compteur_souvenirs"] = int(etat["compteur_souvenirs"]) + 1
			(etat["souvenirs"] as Array).append(
				_appliquer_regle_tag_boucle({
					"id": "souvenir-" + str(etat["compteur_souvenirs"]),
					"texte": valeur["texte"], "resume": valeur["texte"],
					"concepts": valeur["concepts"],
					"mots_cles": valeur["concepts"],
					"niveau": 10, "source": "information-recue",
					"confiance": 0.72, "artificiel": true,
					"cree_jour": etat["temps"]["jour"],
					"dernier_rappel_jour": etat["temps"]["jour"],
					"jours_repenses": []}))
			_journaliser_boucle(etat, "enregistrement", valeur["texte"])
			return valeur
	return null


static func _enregistrer_souvenir_boucle(etat: Dictionary,
		preparation: Dictionary, action: String,
		consequence: Dictionary, options: Dictionary) -> Dictionary:
	var evenement: Dictionary = preparation["evenement"]
	var texte_complet := _texte_boucle(evenement.get("texte",
		evenement.get("description", action)))
	var resume := texte_complet
	if texte_complet.length() > 110:
		resume = texte_complet.substr(0, 107) + "..."
	var morale_resume := _evaluer_morale_boucle(resume, options)
	var morale_complete := _evaluer_morale_boucle(
		texte_complet + " " + action, options)
	if not (morale_resume["conflits"] as Array).is_empty() \
			and not (morale_complete["conflits"] as Array).is_empty() \
			and evenement["source"] == "vecu":
		var supprime := {
			"id": "resume-supprime-" + str(
				(etat["resumes_supprimes"] as Array).size() + 1),
			"resume": resume, "texte": texte_complet,
			"concepts": _concepts_boucle(texte_complet),
			"regle": morale_complete["conflits"][0]["regle"],
			"jour": etat["temps"]["jour"], "source": evenement["source"]}
		(etat["resumes_supprimes"] as Array).append(supprime)
		_journaliser_boucle(etat, "enregistrement",
			"resume conserve par le subconscient apres conflit")
		_former_information_globale_boucle(etat)
		return {"garde": false, "resume_supprime": supprime,
			"validation": {"resume": morale_resume,
				"complet": morale_complete}}
	var confiance_defaut := 0.55
	if evenement["source"] == "vecu":
		confiance_defaut = 0.92
	if evenement["source"] == "information-recue":
		confiance_defaut = 0.68
	etat["compteur_souvenirs"] = int(etat["compteur_souvenirs"]) + 1
	var souvenir := _appliquer_regle_tag_boucle({
		"id": "souvenir-" + str(etat["compteur_souvenirs"]),
		"texte": texte_complet, "resume": resume,
		"concepts": _concepts_boucle(texte_complet + " " + action + " "
			+ _texte_boucle(consequence["description"])),
		"mots_cles": _concepts_boucle(texte_complet), "niveau": 1,
		"source": evenement["source"],
		"confiance": _clamp_boucle(
			evenement.get("confiance", confiance_defaut), 0.0, 1.0),
		"contexte": {"lieu": etat["corps"]["lieu"],
			"interlocuteur": evenement.get("interlocuteur", null),
			"capteurs": _copie_profonde_boucle(
				preparation["perception"]["capteurs"]),
			"sens": _copie_profonde_boucle(
				preparation["perception"].get("sens",
				preparation["perception"]["capteurs"])),
			"effets_sens": _copie_profonde_boucle(
				preparation["perception"].get("effets_sens", []))},
		"reaction": _copie_profonde_boucle(preparation["reaction"]),
		"monologue": preparation["monologue"], "action": action,
		"consequence": _copie_profonde_boucle(consequence),
		"attribution": _texte_boucle(preparation["perception"].get(
				"attribution_sens", "c est moi qui ai vecu cela")) \
			if evenement["source"] == "vecu" \
			else "source distinguee : " + _texte_boucle(evenement["source"]),
		"cree_jour": etat["temps"]["jour"],
		"dernier_rappel_jour": etat["temps"]["jour"],
		"jours_repenses": [etat["temps"]["jour"]],
		"representations": {
			"petit_cerveau": {
				"valence": "positive" \
					if _nombre_boucle(consequence["reussite"]) >= 0.5 \
					else "negative",
				"force": absf(_nombre_boucle(consequence["reussite"]) - 0.5)
					* 2.0},
			"subconscient": {
				"valence": "positive" \
					if preparation["reaction"]["emotion"] == "joie" \
					else "negative",
				"force": _nombre_boucle(
					preparation["reaction"]["intensite"]) / 100.0},
		},
	})
	(etat["souvenirs"] as Array).append(souvenir)
	etat["sources"][evenement["source"]] = \
		int(etat["sources"].get(evenement["source"], 0)) + 1
	_journaliser_boucle(etat, "enregistrement",
		"souvenir " + _texte_boucle(souvenir["id"]) + " source="
		+ _texte_boucle(souvenir["source"]) + " niveau=1 tag="
		+ _texte_boucle(souvenir["tag"]))
	return {"garde": true, "souvenir": souvenir,
		"validation": {"resume": morale_resume, "complet": morale_complete}}


static func _accomplir_experience_boucle(etat: Dictionary,
		preparation: Dictionary, action_entree: Variant,
		consequence_entree: Variant,
		options: Dictionary = {}) -> Dictionary:
	var meilleur_variante: Variant = preparation["simulation"].get(
		"meilleur_scenario", {})
	var meilleur: Dictionary = meilleur_variante \
		if typeof(meilleur_variante) == TYPE_DICTIONARY else {}
	var action := _texte_boucle(action_entree) \
		if action_entree != null else _texte_boucle(
			meilleur.get("action", "observer"))
	var consequence: Dictionary
	if typeof(consequence_entree) == TYPE_STRING:
		consequence = {"description": consequence_entree}
	elif typeof(consequence_entree) == TYPE_DICTIONARY:
		consequence = _copie_profonde_boucle(consequence_entree)
	else:
		consequence = {}
	consequence["description"] = _texte_boucle(
		consequence.get("description", "consequence observee"))
	consequence["reussite"] = _clamp_boucle(
		consequence.get("reussite", 0.62), 0.0, 1.0)
	var morale_action := _evaluer_morale_boucle(action, options)
	var action_executee := action
	var bloquee := false
	if not (morale_action["conflits"] as Array).is_empty() \
			and not bool(options.get("autoriser_action_interdite", false)):
		bloquee = true
		action_executee = \
			"refuser l action interdite et chercher une reparation"
		consequence["description"] = \
			"action bloquee par le petit cerveau : " \
			+ _texte_boucle(morale_action["conflits"][0]["regle"])
		consequence["reussite"] = maxf(
			_nombre_boucle(consequence["reussite"]), 0.58)
	_journaliser_boucle(etat, "action", action_executee)
	var action_norm := _normaliser(action_executee)
	if _contient_phrase(action_norm, "manger") \
			or _contient_phrase(action_norm, "repas"):
		etat["corps"]["faim"] = _clamp_boucle(
			_nombre_boucle(etat["corps"]["faim"]) - 35.0, 0.0, 100.0)
		etat["corps"]["energie"] = _clamp_boucle(
			_nombre_boucle(etat["corps"]["energie"]) + 18.0, 0.0, 100.0)
	if _contient_phrase(action_norm, "dormir") \
			or _contient_phrase(action_norm, "repos"):
		etat["corps"]["fatigue"] = _clamp_boucle(
			_nombre_boucle(etat["corps"]["fatigue"]) - 30.0, 0.0, 100.0)
		etat["corps"]["energie"] = _clamp_boucle(
			_nombre_boucle(etat["corps"]["energie"]) + 15.0, 0.0, 100.0)
	if _contient_phrase(action_norm, "marcher") \
			or _contient_phrase(action_norm, "aller") \
			or _contient_phrase(action_norm, "deplacer"):
		etat["corps"]["position"]["x"] = \
			_nombre_boucle(etat["corps"]["position"].get("x", 0)) + 1.0
		etat["corps"]["energie"] = _clamp_boucle(
			_nombre_boucle(etat["corps"]["energie"]) - 4.0, 0.0, 100.0)
		etat["corps"]["fatigue"] = _clamp_boucle(
			_nombre_boucle(etat["corps"]["fatigue"]) + 3.0, 0.0, 100.0)
	_synchroniser_sens_depuis_corps_boucle(etat)
	_journaliser_boucle(etat, "consequence", consequence["description"])
	var enregistrement := _enregistrer_souvenir_boucle(etat, preparation,
		action_executee, consequence, options)
	var avatar: Dictionary
	if enregistrement.has("souvenir"):
		avatar = _moduler_avatar_boucle(etat, enregistrement["souvenir"],
			consequence)
	else:
		avatar = _copie_profonde_boucle(etat["avatar_petit_cerveau"])
	var apprentissage := _apprendre_boucle_etat(etat, preparation,
		action_executee, consequence)
	var culpabilite_avant := _nombre_boucle(etat["culpabilite"]["valeur"])
	var delta := _nombre_boucle(morale_action["culpabilite_delta"]) \
		+ _nombre_boucle(preparation["morale"]["culpabilite_delta"])
	if delta != 0.0:
		etat["culpabilite"]["valeur"] = _clamp_boucle(
			culpabilite_avant + delta, 0.0, 100.0)
		(etat["culpabilite"]["causes"] as Array).append({
			"jour": etat["temps"]["jour"], "cause": action, "delta": delta})
	var texte_reparation := _normaliser(action_executee + " "
		+ _texte_boucle(consequence["description"]))
	if _contient_phrase(texte_reparation, "reparer") \
			or _contient_phrase(texte_reparation, "excuse") \
			or _contient_phrase(texte_reparation, "compenser") \
			or _contient_phrase(texte_reparation, "corriger"):
		etat["culpabilite"]["valeur"] = _clamp_boucle(
			_nombre_boucle(etat["culpabilite"]["valeur"]) - 18.0, 0.0, 100.0)
		(etat["culpabilite"]["reparations"] as Array).append({
			"jour": etat["temps"]["jour"], "action": action_executee,
			"baisse": _arrondir_boucle(culpabilite_avant
				- _nombre_boucle(etat["culpabilite"]["valeur"]), 3)})
	_ajouter_prediction_boucle_etat(etat, "lieu", etat["corps"]["lieu"], 0.72)
	_journaliser_boucle(etat, "adaptation",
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
		"culpabilite": _copie_profonde_boucle(etat["culpabilite"]),
		"etapes": ETAPES_BOUCLE.duplicate(),
	}


static func _vivre_boucle_etat(etat: Dictionary, evenement_entree: Variant,
		options: Dictionary = {}) -> Dictionary:
	var evenement: Dictionary
	if typeof(evenement_entree) == TYPE_STRING:
		evenement = {"texte": evenement_entree}
	elif typeof(evenement_entree) == TYPE_DICTIONARY:
		evenement = evenement_entree
	else:
		evenement = {}
	var preparation := _preparer_experience_boucle(etat, evenement, options)
	var meilleur_variante: Variant = preparation["simulation"].get(
		"meilleur_scenario", {})
	var meilleur: Dictionary = meilleur_variante \
		if typeof(meilleur_variante) == TYPE_DICTIONARY else {}
	var action: Variant = options.get("action",
		evenement.get("action", evenement.get("action_proposee",
			meilleur.get("action", "observer"))))
	var consequence: Variant = options.get("consequence",
		evenement.get("consequence",
			{"description": "consequence observee apres l action",
				"reussite": 0.62}))
	return _accomplir_experience_boucle(etat, preparation, action,
		consequence, options)


static func _rever_boucle_etat(etat: Dictionary,
		options: Dictionary = {}) -> Dictionary:
	var candidats: Array = []
	for s in etat["souvenirs"]:
		if s["source"] in ["vecu", "information-recue"]:
			candidats.append(s)
	if candidats.is_empty():
		candidats = etat["souvenirs"]
	var choisis: Array = []
	if not candidats.is_empty():
		var i := int(floor(_aleatoire_deterministe_boucle(etat, "reve-a")
			* float(candidats.size()))) % candidats.size()
		choisis.append(candidats[i])
		if candidats.size() > 1:
			var j := int(floor(_aleatoire_deterministe_boucle(etat, "reve-b")
				* float(candidats.size()))) % candidats.size()
			if j == i:
				j = (j + 1) % candidats.size()
			choisis.append(candidats[j])
	var histoire := ""
	if not choisis.is_empty():
		var resumes: Array = []
		for s in choisis:
			resumes.append(s["resume"])
		histoire = "Je revais a partir de mon vecu : " \
			+ _joindre_boucle(resumes, " Puis, dans le reve, ") + "."
	else:
		histoire = "Je revais d un lieu calme, sans souvenir assez consolide."
	var options_reve: Dictionary = _copie_profonde_boucle(options)
	options_reve["consequence"] = {
		"description": "reve marque comme reve, rappel partiel",
		"reussite": 0.55}
	var cycle := _vivre_boucle_etat(etat, {"texte": histoire,
		"source": "reve", "confiance": 0.42,
		"action_proposee": "observer le reve sans le confondre avec le vecu"},
		options_reve)
	var sources_reve: Array = []
	for s in choisis:
		sources_reve.append(s["id"])
	var reve := {"id": "reve-" + str(
			(etat["sommeil"]["reves"] as Array).size() + 1),
		"histoire": histoire, "source": "reve",
		"souvenirs_sources": sources_reve, "jour": etat["temps"]["jour"],
		"rappel": histoire.substr(0, maxi(40,
			int(floor(float(histoire.length()) * 0.55)))) + "..."}
	etat["sommeil"]["dernier_reve"] = reve
	(etat["sommeil"]["reves"] as Array).append(reve)
	while (etat["sommeil"]["reves"] as Array).size() > 50:
		(etat["sommeil"]["reves"] as Array).remove_at(0)
	return {"reve": reve, "cycle": cycle}


static func _consolider_boucle_etat(etat: Dictionary) -> Dictionary:
	etat["sommeil"]["consolidations"] = \
		int(etat["sommeil"]["consolidations"]) + 1
	var promus := 0
	var attenues := 0
	for s in etat["souvenirs"]:
		if _nombre_boucle(s.get("niveau", 1)) < 10.0:
			var age := _nombre_boucle(etat["temps"]["jour"]) \
				- _nombre_boucle(s.get("dernier_rappel_jour",
					s.get("cree_jour", 0)))
			if (s.get("jours_repenses", []) as Array).size() >= 3 \
					and age <= 2.0:
				s["niveau"] = _clamp_boucle(
					_nombre_boucle(s["niveau"]) + 0.08, 0.0, 10.0)
				promus += 1
			elif age > 7.0:
				s["niveau"] = _clamp_boucle(_nombre_boucle(s["niveau"])
					- minf(0.35, age / 120.0), 0.0, 10.0)
				attenues += 1
			_appliquer_regle_tag_boucle(s)
	_journaliser_boucle(etat, "adaptation",
		"consolidation promus=" + str(promus)
		+ " attenues=" + str(attenues))
	return {"promus": promus, "attenues": attenues,
		"consolidations": etat["sommeil"]["consolidations"]}


static func _avancer_temps_boucle_etat(etat: Dictionary, duree: Variant,
		options: Dictionary = {}) -> Dictionary:
	var jours := 0.0
	if typeof(duree) == TYPE_INT or typeof(duree) == TYPE_FLOAT:
		jours = _nombre_boucle(duree)
	elif typeof(duree) == TYPE_DICTIONARY:
		jours = _nombre_boucle((duree as Dictionary).get("jours", 0)) \
			+ _nombre_boucle((duree as Dictionary).get("minutes", 0)) / 1440.0
	jours = maxf(0.0, jours)
	var jours_entiers := int(floor(jours))
	var fraction := jours - float(jours_entiers)
	var reves: Array = []
	var consolidations: Array = []
	var parties: Array = []
	for _i in range(jours_entiers):
		parties.append(1.0)
	if fraction > 0.0:
		parties.append(fraction)
	for part_variante in parties:
		var part := _nombre_boucle(part_variante)
		etat["temps"]["jour"] = _nombre_boucle(etat["temps"]["jour"]) + part
		etat["temps"]["jours_vecus"] = \
			_nombre_boucle(etat["temps"]["jours_vecus"]) + part
		etat["temps"]["age_annees"] = _arrondir_boucle(
			_nombre_boucle(etat["description"]["age"])
			+ _nombre_boucle(etat["temps"]["jours_vecus"]) / 365.25)
		etat["temps"]["stade"] = _stade_boucle(
			_nombre_boucle(etat["temps"]["age_annees"]))
		var demi_vies := _demi_vies_boucle()
		for nom_emotion in _emotions_boucle():
			var demi := _nombre_boucle(demi_vies.get(nom_emotion, 1.2))
			var e: Dictionary = etat["emotions"][nom_emotion]
			e["intensite"] = _arrondir_boucle(
				_nombre_boucle(e["intensite"]) * pow(0.5, part / demi), 3)
		for motif in (etat["motifs"] as Dictionary).keys():
			var valeur := _nombre_boucle(etat["motifs"][motif])
			etat["motifs"][motif] = _arrondir_boucle(_clamp_boucle(
				valeur + (18.0 - valeur) * minf(1.0, part * 0.22),
				0.0, 100.0), 3)
		var avant := _nombre_boucle(etat["culpabilite"]["valeur"])
		etat["culpabilite"]["valeur"] = _arrondir_boucle(_clamp_boucle(
			avant * pow(0.5, part / 7.0), 0.0, 100.0), 3)
		if avant > _nombre_boucle(etat["culpabilite"]["valeur"]):
			etat["culpabilite"]["derniere_baisse_jour"] = etat["temps"]["jour"]
		etat["corps"]["faim"] = _clamp_boucle(
			_nombre_boucle(etat["corps"]["faim"]) + part * 18.0, 0.0, 100.0)
		etat["corps"]["fatigue"] = _clamp_boucle(
			_nombre_boucle(etat["corps"]["fatigue"]) + part * 22.0, 0.0, 100.0)
		etat["corps"]["energie"] = _clamp_boucle(
			_nombre_boucle(etat["corps"]["energie"]) - part * 12.0, 0.0, 100.0)
		for s in etat["souvenirs"]:
			if _nombre_boucle(s.get("niveau", 1)) < 10.0:
				var age_s := _nombre_boucle(etat["temps"]["jour"]) \
					- _nombre_boucle(s.get("dernier_rappel_jour",
						s.get("cree_jour", 0)))
				if age_s > 1.0:
					s["niveau"] = _clamp_boucle(_nombre_boucle(s["niveau"])
						- part / (8.0 + _nombre_boucle(s["niveau"]) * 9.0),
						0.0, 10.0)
				_appliquer_regle_tag_boucle(s)
		var etats_actifs: Dictionary = \
			etat["avatar_petit_cerveau"]["etats_actifs"]
		for cle in etats_actifs.keys():
			etats_actifs[cle]["charge"] = _clamp_boucle(
				_nombre_boucle(etats_actifs[cle]["charge"]) - part * 9.0,
				0.0, 100.0)
		if part >= 0.99:
			etat["sommeil"]["dort"] = true
			etat["sommeil"]["minutes_aujourdhui"] = 480
			consolidations.append(_consolider_boucle_etat(etat))
			reves.append(_rever_boucle_etat(etat, options)["reve"])
			etat["sommeil"]["dort"] = false
			etat["corps"]["fatigue"] = _clamp_boucle(
				_nombre_boucle(etat["corps"]["fatigue"]) - 55.0, 0.0, 100.0)
			etat["corps"]["energie"] = _clamp_boucle(
				_nombre_boucle(etat["corps"]["energie"]) + 38.0, 0.0, 100.0)
		_synchroniser_sens_depuis_corps_boucle(etat)
	etat["temps"]["minute"] = int(fposmod(
		_nombre_boucle(etat["temps"]["minute"]) + jours * 1440.0, 1440.0))
	_journaliser_boucle(etat, "adaptation",
		str(jours) + " jour(s) simules, sommeil et consolidation inclus")
	return {"jours": jours, "reves": reves,
		"consolidations": consolidations,
		"culpabilite": _copie_profonde_boucle(etat["culpabilite"]),
		"temps": _copie_profonde_boucle(etat["temps"])}


static func _reparer_culpabilite_boucle_etat(etat: Dictionary,
		action: Variant, options: Dictionary = {}) -> Dictionary:
	var avant := _nombre_boucle(etat["culpabilite"]["valeur"])
	var options_reparation: Dictionary = _copie_profonde_boucle(options)
	options_reparation["consequence"] = {
		"description": "reparation accomplie et consequence observee",
		"reussite": 0.82}
	var cycle := _vivre_boucle_etat(etat, {
		"texte": "Reparation : " + _texte_boucle(action), "source": "vecu",
		"action_proposee": action}, options_reparation)
	return {"avant": avant,
		"apres": etat["culpabilite"]["valeur"],
		"baisse": _arrondir_boucle(
			avant - _nombre_boucle(etat["culpabilite"]["valeur"]), 3),
		"cycle": cycle}


static func _repondre_boucle_etat(etat: Dictionary, message: Variant,
		options: Dictionary = {}) -> Dictionary:
	var norm := _normaliser(_texte_boucle(message))
	var preparation := _preparer_experience_boucle(etat, {
		"texte": message, "source": "vecu", "action_proposee": "repondre"},
		options)
	var reponse := ""
	if _contient_phrase(norm, "qui es tu") \
			or _contient_phrase(norm, "ton nom") \
			or _contient_phrase(norm, "comment tu t appelles"):
		reponse = "Je suis " + _texte_boucle(etat["description"]["nom"]) + "."
	elif _contient_phrase(norm, "quel age") \
			or _contient_phrase(norm, "ton age"):
		reponse = "J ai " + str(int(floor(
			_nombre_boucle(etat["temps"]["age_annees"])))) + " ans."
	else:
		var rappels := _chercher_souvenirs_boucle_etat(etat, message,
			{"source": "vecu", "limite": 1})
		if _contient_phrase(norm, "souviens") \
				or _contient_phrase(norm, "vecu") \
				or _contient_phrase(norm, "passe") \
				or _contient_phrase(norm, "hier"):
			if not rappels.is_empty():
				reponse = "Je me souviens de ceci, que j ai vecu : " \
					+ _texte_boucle(rappels[0]["souvenir"]["resume"])
			else:
				reponse = "Je n ai pas de souvenir vecu de cela ; " \
					+ "je ne vais pas l inventer."
		elif not rappels.is_empty() \
				and _nombre_boucle(rappels[0]["similarite"]) >= 0.35:
			reponse = "Cela me rappelle ce que j ai vecu : " \
				+ _texte_boucle(rappels[0]["souvenir"]["resume"]) \
				+ " Mon objectif actuel est " \
				+ _texte_boucle(preparation["objectifs"]["retenu"]["texte"]) \
				+ "."
		else:
			reponse = "Je te lis. Mon ressenti dominant est " \
				+ _texte_boucle(preparation["reaction"]["emotion"]) \
				+ ", et mon objectif actuel est " \
				+ _texte_boucle(preparation["objectifs"]["retenu"]["texte"]) \
				+ "."
	var cycle := _accomplir_experience_boucle(etat, preparation,
		"repondre : " + reponse,
		{"description": "reponse envoyee", "reussite": 0.66}, options)
	return {"reponse": reponse, "cycle": cycle}


static func _indicateurs_boucle_etat(etat: Dictionary) -> Dictionary:
	var zones: Dictionary = etat["monde_interieur"]["zones"]
	var charges: Array = [zones["memoire"]["charge"],
		zones["projection"]["charge"], zones["miroir"]["charge"]]
	var sources_distinctes := 0
	for s in SOURCES_BOUCLE:
		for souvenir in etat["souvenirs"]:
			if souvenir["source"] == s:
				sources_distinctes += 1
				break
	var predictions_verifiees := 0
	for p in etat["predictions"]:
		if p["statut"] == "verifiee":
			predictions_verifiees += 1
	return {
		"note": "Indicateurs fonctionnels observables seulement ; aucune "
			+ "preuve d experience subjective reelle, aucun pourcentage "
			+ "de vraie conscience.",
		"boucle": {"evenements": etat["compteur_evenements"],
			"souvenirs": (etat["souvenirs"] as Array).size(),
			"etapes_journalisees": (etat["journal"] as Array).size(),
			"simultaneite_monde_virtuel":
				etat["monde_interieur"]["simultane_au_vecu"]},
		"zones": {"charges": {"memoire": zones["memoire"]["charge"],
				"projection": zones["projection"]["charge"],
				"miroir": zones["miroir"]["charge"]},
			"differenciation": _arrondir_boucle(
				maxf(maxf(_nombre_boucle(charges[0]),
						_nombre_boucle(charges[1])),
					_nombre_boucle(charges[2]))
				- minf(minf(_nombre_boucle(charges[0]),
						_nombre_boucle(charges[1])),
					_nombre_boucle(charges[2])), 2)},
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
			"compteurs": _copie_profonde_boucle(etat["sources"])},
		"apprentissage": {
			"experiences_trois_zones":
				int(etat["apprentissage"]["conscient"]["experiences"])
				+ int(etat["apprentissage"]["subconscient"]["experiences"])
				+ int(etat["apprentissage"]["petit_cerveau"]["experiences"]),
			"preferences":
				(etat["apprentissage"]["preferences"] as Dictionary).size()},
		"attention": {"capacite": etat["attention"]["capacite"],
			"contenus_actuels":
				(etat["attention"]["contenus"] as Array).size()},
		"predictions": {"total": (etat["predictions"] as Array).size(),
			"verifiees": predictions_verifiees},
		"sommeil": {"reves": (etat["sommeil"]["reves"] as Array).size(),
			"consolidations": etat["sommeil"]["consolidations"]},
		"culpabilite": _copie_profonde_boucle(etat["culpabilite"]),
		"sens": _couverture_sens_boucle_etat(etat),
	}


static func _ablation_boucle_etat(etat: Dictionary,
		mecanisme: String) -> Dictionary:
	var copie := _assurer_etat_boucle(_copie_profonde_boucle(etat))
	if mecanisme == "zones":
		for nom_zone in ["memoire", "projection", "miroir"]:
			copie["monde_interieur"]["zones"][nom_zone]["charge"] = 50.0
	elif mecanisme == "avatar":
		copie["avatar_petit_cerveau"]["controle_par_conscient"] = false
		copie["avatar_petit_cerveau"][
			"modulations_pendant_enregistrement"] = 0
		copie["avatar_petit_cerveau"]["reconstructions"] = 0
	elif mecanisme == "sources":
		for s in copie["souvenirs"]:
			s["source"] = "vecu"
		for s in SOURCES_BOUCLE:
			copie["sources"][s] = (copie["souvenirs"] as Array).size() \
				if s == "vecu" else 0
	elif mecanisme == "sens":
		# Retour aux 8 anciens capteurs : couverture 7/30, alias
		# préservé mais toujours non compté. Pas de remigration :
		# les indicateurs sont calculés sur cette copie réduite.
		var gardes := {}
		for cle_sens in ["vue", "ouie", "toucher", "gout", "odorat",
				"proprioception", "equilibre", "interoception"]:
			gardes[cle_sens] = copie["corps"]["capteurs"][cle_sens]
		copie["corps"]["capteurs"] = gardes
		return _indicateurs_boucle_etat(copie)
	elif mecanisme == "apprentissage":
		for z in ["conscient", "subconscient", "petit_cerveau"]:
			copie["apprentissage"][z]["experiences"] = 0
		copie["apprentissage"]["preferences"] = {}
	return _indicateurs_boucle_etat(copie)


# ------------------------------------- JSON canonique pur + persistance
#
# Sérialiseur maison : clés triées, aucun espace, nombres canoniques à
# 10 décimales maximum (zéros retirés), chaînes UTF-8 échappées au
# minimum. L'analyseur maison relit ce format (et tout JSON standard
# équivalent). Aller-retour exact : exporter -> importer -> exporter
# redonne la même chaîne, et toute altération casse la somme de
# contrôle FNV-1a.

static func _echapper_chaine_json_boucle(s: String) -> String:
	var morceaux: Array = ["\""]
	for i in range(s.length()):
		var code := s.unicode_at(i)
		var c := s.substr(i, 1)
		if c == "\"":
			morceaux.append("\\\"")
		elif c == "\\":
			morceaux.append("\\\\")
		elif code == 10:
			morceaux.append("\\n")
		elif code == 13:
			morceaux.append("\\r")
		elif code == 9:
			morceaux.append("\\t")
		elif code < 32:
			morceaux.append("\\u%04x" % code)
		else:
			morceaux.append(c)
	morceaux.append("\"")
	return _joindre_boucle(morceaux, "")


static func _nombre_json_boucle(v: float) -> String:
	if v == floor(v) and absf(v) < 1000000000000000.0:
		return str(int(v))
	var texte := "%0.10f" % v
	while texte.ends_with("0"):
		texte = texte.substr(0, texte.length() - 1)
	if texte.ends_with("."):
		texte = texte.substr(0, texte.length() - 1)
	if texte == "-0":
		texte = "0"
	return texte


static func _json_canonique_boucle(v: Variant) -> String:
	if v == null:
		return "null"
	if typeof(v) == TYPE_BOOL:
		return "true" if bool(v) else "false"
	if typeof(v) == TYPE_INT or typeof(v) == TYPE_FLOAT:
		return _nombre_json_boucle(_nombre_boucle(v))
	if typeof(v) == TYPE_STRING:
		return _echapper_chaine_json_boucle(str(v))
	if typeof(v) == TYPE_ARRAY:
		var morceaux: Array = []
		for element in v:
			morceaux.append(_json_canonique_boucle(element))
		return "[" + _joindre_boucle(morceaux, ",") + "]"
	if typeof(v) == TYPE_DICTIONARY:
		var cles: Array = []
		for k in (v as Dictionary).keys():
			cles.append(_texte_boucle(k))
		cles.sort()
		var morceaux_dict: Array = []
		for k in cles:
			morceaux_dict.append(_echapper_chaine_json_boucle(k) + ":"
				+ _json_canonique_boucle((v as Dictionary)[k]))
		return "{" + _joindre_boucle(morceaux_dict, ",") + "}"
	return "null"


# Analyseur JSON récursif descendant, code pur. Le curseur porte la
# position et l'erreur éventuelle (null est une valeur JSON valide).
static func _sauter_espaces_json_boucle(curseur: Dictionary) -> void:
	var texte := _texte_boucle(curseur["texte"])
	while int(curseur["position"]) < texte.length():
		var c := texte.substr(int(curseur["position"]), 1)
		if c in [" ", "\t", "\n", "\r"]:
			curseur["position"] = int(curseur["position"]) + 1
		else:
			break


static func _analyser_chaine_json_boucle(curseur: Dictionary) -> String:
	var texte := _texte_boucle(curseur["texte"])
	curseur["position"] = int(curseur["position"]) + 1
	var morceaux: Array = []
	while int(curseur["position"]) < texte.length():
		var c := texte.substr(int(curseur["position"]), 1)
		if c == "\"":
			curseur["position"] = int(curseur["position"]) + 1
			return _joindre_boucle(morceaux, "")
		elif c == "\\":
			var echappe := texte.substr(int(curseur["position"]) + 1, 1)
			curseur["position"] = int(curseur["position"]) + 2
			if echappe == "n":
				morceaux.append("\n")
			elif echappe == "r":
				morceaux.append("\r")
			elif echappe == "t":
				morceaux.append("\t")
			elif echappe == "b":
				morceaux.append(char(8))
			elif echappe == "f":
				morceaux.append(char(12))
			elif echappe == "u":
				var hex := texte.substr(int(curseur["position"]), 4)
				curseur["position"] = int(curseur["position"]) + 4
				var code := _hexadecimal_boucle(hex)
				if code < 0:
					curseur["erreur"] = "echappement unicode invalide"
					return ""
				if code >= 55296 and code <= 56319 \
						and texte.substr(int(curseur["position"]), 2) == "\\u":
					var bas := _hexadecimal_boucle(texte.substr(
						int(curseur["position"]) + 2, 4))
					if bas >= 56320 and bas <= 57343:
						code = 65536 + (code - 55296) * 1024 + (bas - 56320)
						curseur["position"] = int(curseur["position"]) + 6
				morceaux.append(char(code))
			else:
				morceaux.append(echappe)
		else:
			morceaux.append(c)
			curseur["position"] = int(curseur["position"]) + 1
	curseur["erreur"] = "chaine non terminee"
	return ""


static func _hexadecimal_boucle(hex: String) -> int:
	if hex.length() != 4:
		return -1
	var valeur := 0
	var chiffres := "0123456789abcdef"
	for i in range(4):
		var rang := chiffres.find(hex.substr(i, 1).to_lower())
		if rang < 0:
			return -1
		valeur = valeur * 16 + rang
	return valeur


static func _analyser_valeur_json_boucle(curseur: Dictionary) -> Variant:
	var texte := _texte_boucle(curseur["texte"])
	_sauter_espaces_json_boucle(curseur)
	if int(curseur["position"]) >= texte.length():
		curseur["erreur"] = "fin inattendue"
		return null
	var c := texte.substr(int(curseur["position"]), 1)
	if c == "{":
		curseur["position"] = int(curseur["position"]) + 1
		var objet := {}
		_sauter_espaces_json_boucle(curseur)
		if texte.substr(int(curseur["position"]), 1) == "}":
			curseur["position"] = int(curseur["position"]) + 1
			return objet
		while true:
			_sauter_espaces_json_boucle(curseur)
			if texte.substr(int(curseur["position"]), 1) != "\"":
				curseur["erreur"] = "cle attendue"
				return null
			var cle := _analyser_chaine_json_boucle(curseur)
			if _texte_boucle(curseur["erreur"]) != "":
				return null
			_sauter_espaces_json_boucle(curseur)
			if texte.substr(int(curseur["position"]), 1) != ":":
				curseur["erreur"] = "deux-points attendu"
				return null
			curseur["position"] = int(curseur["position"]) + 1
			var valeur: Variant = _analyser_valeur_json_boucle(curseur)
			if _texte_boucle(curseur["erreur"]) != "":
				return null
			objet[cle] = valeur
			_sauter_espaces_json_boucle(curseur)
			var separateur := texte.substr(int(curseur["position"]), 1)
			if separateur == "}":
				curseur["position"] = int(curseur["position"]) + 1
				return objet
			elif separateur != ",":
				curseur["erreur"] = "virgule ou accolade attendue"
				return null
			curseur["position"] = int(curseur["position"]) + 1
	elif c == "[":
		curseur["position"] = int(curseur["position"]) + 1
		var tableau: Array = []
		_sauter_espaces_json_boucle(curseur)
		if texte.substr(int(curseur["position"]), 1) == "]":
			curseur["position"] = int(curseur["position"]) + 1
			return tableau
		while true:
			var element: Variant = _analyser_valeur_json_boucle(curseur)
			if _texte_boucle(curseur["erreur"]) != "":
				return null
			tableau.append(element)
			_sauter_espaces_json_boucle(curseur)
			var separateur_tab := texte.substr(int(curseur["position"]), 1)
			if separateur_tab == "]":
				curseur["position"] = int(curseur["position"]) + 1
				return tableau
			elif separateur_tab != ",":
				curseur["erreur"] = "virgule ou crochet attendu"
				return null
			curseur["position"] = int(curseur["position"]) + 1
	elif c == "\"":
		var chaine := _analyser_chaine_json_boucle(curseur)
		if _texte_boucle(curseur["erreur"]) != "":
			return null
		return chaine
	elif texte.substr(int(curseur["position"]), 4) == "true":
		curseur["position"] = int(curseur["position"]) + 4
		return true
	elif texte.substr(int(curseur["position"]), 5) == "false":
		curseur["position"] = int(curseur["position"]) + 5
		return false
	elif texte.substr(int(curseur["position"]), 4) == "null":
		curseur["position"] = int(curseur["position"]) + 4
		return null
	var debut := int(curseur["position"])
	while int(curseur["position"]) < texte.length():
		var caractere := texte.substr(int(curseur["position"]), 1)
		if caractere in ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9",
				".", "e", "E", "+", "-"]:
			curseur["position"] = int(curseur["position"]) + 1
		else:
			break
	var nombre_texte := texte.substr(debut,
		int(curseur["position"]) - debut)
	if nombre_texte == "" or nombre_texte == "-":
		curseur["erreur"] = "valeur invalide"
		return null
	return float(nombre_texte)


static func _analyser_json_boucle(texte: String) -> Dictionary:
	var curseur := {"texte": texte, "position": 0, "erreur": ""}
	var valeur: Variant = _analyser_valeur_json_boucle(curseur)
	if _texte_boucle(curseur["erreur"]) == "":
		_sauter_espaces_json_boucle(curseur)
		if int(curseur["position"]) < texte.length():
			curseur["erreur"] = "contenu en trop apres la valeur JSON"
	return {"valeur": valeur, "erreur": curseur["erreur"]}


static func _exporter_etat_boucle_etat(etat: Dictionary) -> String:
	var contenu := _json_canonique_boucle(etat)
	return _json_canonique_boucle({
		"format": "boucle-fonctionnelle",
		"version": VERSION_BOUCLE,
		"somme_controle": _fnv_hex_boucle(contenu),
		"etat": etat,
	})


# Retourne [etat, ""] ou [null, message].
static func _importer_etat_boucle_texte(texte_exporte: Variant) -> Array:
	var paquet: Variant = texte_exporte
	if typeof(texte_exporte) == TYPE_STRING:
		var analyse := _analyser_json_boucle(str(texte_exporte))
		if _texte_boucle(analyse["erreur"]) != "":
			return [null, "JSON invalide : " + _texte_boucle(analyse["erreur"])]
		paquet = analyse["valeur"]
	if typeof(paquet) != TYPE_DICTIONARY \
			or (paquet as Dictionary).get("format", "") \
				!= "boucle-fonctionnelle" \
			or typeof((paquet as Dictionary).get("etat", null)) \
				!= TYPE_DICTIONARY:
		return [null, "format d etat inconnu"]
	var contenu := _json_canonique_boucle(paquet["etat"])
	if _fnv_hex_boucle(contenu) != _texte_boucle(paquet.get(
			"somme_controle", "")):
		return [null, "somme de controle invalide"]
	return [_assurer_etat_boucle(_copie_profonde_boucle(paquet["etat"])), ""]


# ------------------------------------------------- méthodes de boucle

func _synchroniser_culpabilite_boucle(etat: Dictionary) -> void:
	petit["culpabilite"] = _nombre_boucle(etat["culpabilite"]["valeur"])


## Boucle complète en un appel : vécu réel -> ressenti -> monde virtuel
## pendant le vécu -> monologue -> objectif -> action -> conséquence ->
## enregistrement -> adaptation. evenement : String, ou Dictionary
## {texte, source, action_proposee, actions_possibles, capteurs, lieu,
## position, energie/faim/fatigue/douleur, interlocuteur, competence,
## emotion, intensite, pertinence, observations, consequence}.
func vivre(evenement: Variant, options: Dictionary = {}) -> Dictionary:
	var etat := _assurer_boucle()
	var resultat := _vivre_boucle_etat(etat, evenement, options)
	_synchroniser_culpabilite_boucle(etat)
	return resultat


## Premier temps de la boucle en deux temps (l'hôte exécute ensuite
## l'action dans le monde réel, puis rapporte la conséquence).
func preparer_experience(evenement: Variant,
		options: Dictionary = {}) -> Dictionary:
	var etat := _assurer_boucle()
	return _preparer_experience_boucle(etat, evenement, options)


## Deuxième temps : action réellement tentée + conséquence réelle.
func accomplir_experience(preparation: Dictionary, action: Variant,
		consequence: Variant, options: Dictionary = {}) -> Dictionary:
	var etat := _assurer_boucle()
	var resultat := _accomplir_experience_boucle(etat, preparation, action,
		consequence, options)
	_synchroniser_culpabilite_boucle(etat)
	return resultat


func imaginer(texte_imagine: String,
		options: Dictionary = {}) -> Dictionary:
	var options_copie: Dictionary = _copie_profonde_boucle(options)
	if not options_copie.has("consequence"):
		options_copie["consequence"] = {
			"description": "resultat imagine, distingue du vecu",
			"reussite": 0.55}
	return vivre({"texte": texte_imagine, "source": "imagine",
		"confiance": 0.55,
		"action_proposee": options_copie.get("action",
			"simuler sans agir dans le monde reel")}, options_copie)


func recevoir_information(texte_info: String,
		options: Dictionary = {}) -> Dictionary:
	var options_copie: Dictionary = _copie_profonde_boucle(options)
	if not options_copie.has("consequence"):
		options_copie["consequence"] = {
			"description": "information recue, pas vecue directement",
			"reussite": 0.6}
	return vivre({"texte": texte_info, "source": "information-recue",
		"confiance": options_copie.get("confiance", 0.68),
		"action_proposee": "verifier puis ranger l information"},
		options_copie)


# Lit un sens (copie) ; « interoception » rend l'alias agrégé.
func lire_sens_boucle(cle: String) -> Variant:
	var etat := _assurer_boucle()
	var sens: Variant = etat["corps"]["capteurs"].get(cle, null)
	if sens == null:
		return null
	return _copie_profonde_boucle(sens)


# Écrit un sens (champs partiels acceptés : valeur, intensite,
# fiabilite, seuil, adaptation, source ; catégorie/compte forcés).
# Retourne le sens écrit, ou null si clé inconnue.
func ecrire_sens_boucle(cle: String, champs: Dictionary) -> Variant:
	var etat := _assurer_boucle()
	return _ecrire_sens_boucle_etat(etat, cle, champs)


# Couverture des 30 sens (alias exclu) : presents/total/ratio et
# compte par catégorie.
func couverture_sens_boucle() -> Dictionary:
	var etat := _assurer_boucle()
	return _couverture_sens_boucle_etat(etat)


# Migration ajout seulement depuis les 8 anciens capteurs, appliquée
# à l'état courant sans écraser les sens présents. Sans argument,
# migre l'état courant ; avec un dictionnaire d'anciens capteurs, le
# fusionne en ajout seulement. Retourne la couverture.
func migrer_sens_boucle(anciens: Dictionary = {}) -> Dictionary:
	var etat := _assurer_boucle()
	if not anciens.is_empty():
		var migres := _migrer_sens_depuis_anciens_boucle(anciens)
		for cle_sens in migres.keys():
			if not etat["corps"]["capteurs"].has(cle_sens):
				etat["corps"]["capteurs"][cle_sens] = migres[cle_sens]
	_migrer_sens_boucle_etat(etat)
	return _couverture_sens_boucle_etat(etat)


func percevoir_boucle(evenement: Variant) -> Dictionary:
	var etat := _assurer_boucle()
	var evenement_dict: Dictionary
	if typeof(evenement) == TYPE_STRING:
		evenement_dict = {"texte": evenement}
	elif typeof(evenement) == TYPE_DICTIONARY:
		evenement_dict = evenement
	else:
		evenement_dict = {}
	return _percevoir_boucle_etat(etat, evenement_dict)


func evaluer_morale_boucle(texte_action: String,
		options: Dictionary = {}) -> Dictionary:
	return _evaluer_morale_boucle(texte_action, options)


## Le conscient contrôle l'avatar mental du petit cerveau à tout moment.
func controler_avatar_petit_cerveau(changement: Dictionary) -> Dictionary:
	var etat := _assurer_boucle()
	return _controler_avatar_boucle(etat, changement)


func chercher_souvenirs_boucle(requete: String,
		options: Dictionary = {}) -> Array:
	var etat := _assurer_boucle()
	return _chercher_souvenirs_boucle_etat(etat, requete, options)


func ajouter_prediction_boucle(cle: String, valeur_prevue: Variant,
		confiance: float = 0.72) -> Dictionary:
	var etat := _assurer_boucle()
	return _ajouter_prediction_boucle_etat(etat, cle, valeur_prevue, confiance)


func rever_boucle(options: Dictionary = {}) -> Dictionary:
	var etat := _assurer_boucle()
	var resultat := _rever_boucle_etat(etat, options)
	_synchroniser_culpabilite_boucle(etat)
	return resultat


func consolider_boucle() -> Dictionary:
	var etat := _assurer_boucle()
	return _consolider_boucle_etat(etat)


## Rattrapage : chaque jour entier = sommeil + rêve + consolidation,
## culpabilité décroissante (demi-vie 7 jours), émotions qui retombent.
func avancer_temps_boucle(duree: Variant,
		options: Dictionary = {}) -> Dictionary:
	var etat := _assurer_boucle()
	var resultat := _avancer_temps_boucle_etat(etat, duree, options)
	_synchroniser_culpabilite_boucle(etat)
	return resultat


func reparer_culpabilite_boucle(action: String,
		options: Dictionary = {}) -> Dictionary:
	var etat := _assurer_boucle()
	var resultat := _reparer_culpabilite_boucle_etat(etat, action, options)
	_synchroniser_culpabilite_boucle(etat)
	return resultat


func repondre_boucle(message: String,
		options: Dictionary = {}) -> Dictionary:
	var etat := _assurer_boucle()
	var resultat := _repondre_boucle_etat(etat, message, options)
	_synchroniser_culpabilite_boucle(etat)
	return resultat


func indicateurs_boucle() -> Dictionary:
	var etat := _assurer_boucle()
	return _indicateurs_boucle_etat(etat)


func ablation_boucle(mecanisme: String) -> Dictionary:
	var etat := _assurer_boucle()
	return _ablation_boucle_etat(etat, mecanisme)


## Persistance exacte : l'hôte sauvegarde cette chaîne où il veut.
func exporter_etat_boucle() -> String:
	var etat := _assurer_boucle()
	return _exporter_etat_boucle_etat(etat)


## Restaure l'état de boucle de cette instance.
## Retourne [true, ""] ou [false, message].
func restaurer_etat_boucle(texte_exporte: Variant) -> Array:
	var resultat := _importer_etat_boucle_texte(texte_exporte)
	if resultat[0] == null:
		return [false, resultat[1]]
	boucle_etat = resultat[0]
	_synchroniser_culpabilite_boucle(boucle_etat)
	return [true, ""]


## Crée une instance neuve depuis un export, ou null si l'export est
## invalide ou altéré (somme de contrôle).
static func importer_etat_boucle(texte_exporte: Variant) -> Variant:
	var resultat := _importer_etat_boucle_texte(texte_exporte)
	if resultat[0] == null:
		return null
	var etat: Dictionary = resultat[0]
	var desc: Dictionary = etat["description"]
	var instance := NoyauConscience.creer({
		"nom": desc["nom"], "genre": desc["genre"], "age": desc["age"],
		"traits": desc["traits"], "valeurs": desc["valeurs"],
		"aspiration": desc["aspiration"],
		"competences": desc["competences"],
		"facilitesHeritees": desc["facilites_heritees"],
		"environnement": desc["environnement"],
		"objectifs": desc["objectifs"],
	})
	instance.boucle_etat = etat
	instance._synchroniser_culpabilite_boucle(etat)
	return instance


# ---------------------------------------------------------------------- démo

static func _verifier(bilan: Dictionary, nom_verification: String, condition: bool) -> void:
	if condition:
		bilan["ok"] = int(bilan["ok"]) + 1
		print("[OK]    " + nom_verification)
	else:
		bilan["echecs"] = int(bilan["echecs"]) + 1
		print("[ÉCHEC] " + nom_verification)


## Démo à appeler depuis un script du jeu, par exemple dans _ready() :
## NoyauConscience.demonstration(). Personnages entièrement fictifs.
static func demonstration() -> void:
	var bilan := {"ok": 0, "echecs": 0}
	var desc_lina := {
		"nom": "Lina", "genre": "femme", "age": 34,
		"traits": ["curieuse", "patiente"], "valeurs": ["honnêteté", "entraide"],
		"aspiration": "cartographier les forêts du Nord",
		"competences": {"cartographie": 0.8, "dessin": 0.6},
		"facilitesHeritees": {"orientation": 0.7},
		"environnement": "un atelier fictif et lumineux près d'une rivière",
		"ancrage": "femme", "objectifs": ["terminer la carte fictive de la vallée"],
	}
	var desc_theo := {
		"nom": "Théo", "genre": "homme", "age": 36,
		"traits": ["pratique"], "valeurs": ["honnêteté", "entraide"],
		"aspiration": "construire des ponts de bois",
		"competences": {"bricolage": 0.85},
		"facilitesHeritees": {"orientation": 0.5, "menuiserie": 0.6},
		"environnement": "le même atelier fictif", "ancrage": "homme",
		"objectifs": ["réparer le pont fictif"],
	}
	var lina := NoyauConscience.creer(desc_lina)
	var theo := NoyauConscience.creer(desc_theo)
	print("== Démo noyau conscience (GDScript) — personnages fictifs ==")
	print("Monologue : " + lina.cycle(1.0))
	lina.cycle(1.0, ["Journée fictive de cartographie dans l'atelier."])
	var dominante := lina.emotion_dominante()
	print("Émotion dominante %s (%.0f) ; étape %s" % [
		str(dominante[0]), float(dominante[1]), lina.etape_vie()])

	# Mémoire, tag, atténuation, montée 1→10 en 36 jours repensés.
	lina.memoriser(
		"Premier matin fictif dans l'atelier, la carte de la vallée est commencée.",
		"premier matin dans l'atelier fictif", ["atelier"], "joie", 0.9)
	var memoires_lina: Array = lina.subconscient["memoires"]
	var memoire_atelier: Dictionary = memoires_lina[memoires_lina.size() - 1]
	var original := str(memoire_atelier["contenu"])
	var force_depart := lina.force_memoire(memoire_atelier)
	for _i in range(9):
		lina.cycle(1.0)
		lina.repenser("atelier")
	lina.cycle(13.0)
	_verifier(bilan, "atténuation Fibonacci : la force baisse sans repenser",
		lina.force_memoire(memoire_atelier) < force_depart)
	_verifier(bilan, "sensation d'âge : vieux après 22 jours",
		lina.sensation_age(memoire_atelier) == "vieux")
	for _i in range(27):
		lina.cycle(1.0)
		lina.repenser("atelier")
	_verifier(bilan, "niveau 10 après 36 jours repensés",
		lina.niveau_memoire(memoire_atelier) == 10)
	_verifier(bilan, "repenser ne modifie pas l'original",
		str(memoire_atelier["contenu"]) == original)
	print("Repensé : " + " | ".join(PackedStringArray(lina.repenser("atelier"))))

	# Information globale : 100 résumés semblables à ≥ 70 %.
	var variantes := ["brume", "soleil", "vent", "pluie", "neige"]
	for i in range(100):
		lina.memoriser("Observation fictive %d du matin calme." % i,
			"matin calme bord riviere lumiere douce " + str(variantes[i % variantes.size()]),
			["matin"], "calme", 0.5)
	_verifier(bilan, "information globale après 100 résumés semblables",
		lina.infos_globales.size() >= 1)
	print("Infos globales : " + " | ".join(PackedStringArray(lina.infos_globales)))

	# Émotion plafonnée, règles, péché.
	lina.declencher_emotion("colère", 200.0, "le pont fictif est encore glissant")
	_verifier(bilan, "plafond Petit cerveau : colère ≤ 75",
		float((lina.emotions["colère"] as Dictionary)["valeur"]) <= 75.0)
	_verifier(bilan, "émotion sans cause refusée",
		not lina.declencher_emotion("joie", 10.0, ""))
	var ev := lina.evaluer_action("tuer un animal pour le plaisir", false, false, true)
	_verifier(bilan, "règle : tuer sans survie refusé", not bool(ev["autorise"]))
	ev = lina.evaluer_action("manger un repas", false, true, true)
	_verifier(bilan, "exception nourriture : manger autorisé", bool(ev["autorise"]))
	var culpa_avant := float(lina.petit["culpabilite"])
	ev = lina.evaluer_action("remettre sans raison le travail fictif", false, false, true)
	_verifier(bilan, "péché paresse : permis mais culpabilité",
		bool(ev["permis"]) and (ev["peches"] as Array).has("paresse")
		and float(lina.petit["culpabilite"]) > culpa_avant)

	# Ancrage qui évolue, neurones miroirs, rêve, apprentissage.
	var soin_avant := float(lina.poids_reaction["soin"])
	for _i in range(20):
		lina.enregistrer_vecu("soin", 0.1)
	_verifier(bilan, "ancrage : le vécu réoriente les poids",
		float(lina.poids_reaction["soin"]) < soin_avant and lina.ancrage_force < 1.0)
	var id_soi := lina.enregistrer_action("terminer la carte fictive", "soi")
	var id_autre := lina.enregistrer_action("déplacer les outils fictifs", "Théo")
	var est_moi := bool(lina.demander_attribution(id_soi)[0])
	var est_autre := bool(lina.demander_attribution(id_autre)[0])
	_verifier(bilan, "neurones miroirs : attribution de soi", est_moi and not est_autre)
	var reve := lina.rever()
	_verifier(bilan, "rêve : formule et choix parmi 100, rappel partiel",
		not reve.is_empty() and int(reve["indiceFormule"]) < 100
		and int(reve["indiceChoix"]) < 100 and lina.rappeler_reve() != "")
	print("Rêve rappelé : " + lina.rappeler_reve())
	var delta_conscient := lina.apprendre("conscient", "releve", 1.0, true)
	var delta_petit := lina.apprendre("petit", "patience", 1.0, true)
	_verifier(bilan, "apprentissage trois zones : vitesses différentes",
		delta_conscient > delta_petit and delta_petit > 0.0)

	# Discussion, réconciliation, friction réfléchissante.
	for ligne in lina.discuter(theo, "l'horaire fictif de l'atelier",
			"commencer tôt le matin", "commencer tard le soir"):
		print(str(ligne))
	print(lina.reconcilier(theo, "l'horaire fictif de l'atelier",
		"pardon, j'ai haussé le ton ; alternons les horaires"))
	for ligne in lina.reflechir_apres_conflit(theo, "l'horaire fictif de l'atelier",
			"le soir est son seul moment libre fictif", "j'ai répondu avant d'écouter"):
		print(str(ligne))

	# Conversation cohérente.
	print("Lina : " + lina.repondre(
		"Le pont de bois fictif près de l'atelier est glissant ce matin."))
	var r := lina.repondre("Comment tu t'appelles ?")
	print("Lina : " + r)
	_verifier(bilan, "identité directe", r.contains("Lina"))
	r = lina.repondre("Tu préfères cartographier ou dessiner ?")
	print("Lina : " + r)
	_verifier(bilan, "choix X ou Y tranché", r.contains("Je choisis"))
	r = lina.repondre(
		"Tu te souviens de la fois où nous avons traversé le désert en montgolfière ?")
	print("Lina : " + r)
	_verifier(bilan, "fait absent répondu honnêtement",
		r.contains("ne nous est pas arrivé"))
	r = lina.repondre("Je suis triste parce que mon dessin fictif est raté.")
	print("Lina : " + r)
	_verifier(bilan, "émotion répondue sur sa cause", r.contains("dessin"))
	r = lina.repondre("Revenons au sujet du début.")
	print("Lina : " + r)
	_verifier(bilan, "retour au sujet du début",
		r.contains("pont") or r.contains("glissant"))

	# Verrou de naissance et déterminisme des pendules.
	var proposition := lina.proposer_naissance(theo)
	print(str(proposition["texte"]))
	var sans := lina.confirmer_naissance(proposition, false, theo,
		{"nom": "Enfant fictif", "genre": "femme"})
	_verifier(bilan, "naissance sans confirmation refusée", not bool(sans["ne"]))
	var avec := lina.confirmer_naissance(proposition, true, theo,
		{"nom": "Enfant fictif", "genre": "femme"})
	_verifier(bilan, "naissance confirmée : tirage cohérent avec le pourcentage",
		bool(avec["ne"]) == (int(avec["tirage"]) < int(avec["pourcentage"])))
	if bool(avec["ne"]):
		var enfant: NoyauConscience = avec["enfant"]
		_verifier(bilan, "hérédité des facilités seulement, aucun souvenir hérité",
			(enfant.subconscient["memoires"] as Array).is_empty()
			and float(enfant.facilites.get("orientation", 0.0)) > 0.0)
	var a := NoyauConscience.creer(desc_lina)
	var b := NoyauConscience.creer(desc_lina)
	a.cycle(3.0)
	b.cycle(3.0)
	_verifier(bilan, "pendules déterministes : mêmes entrées, même état",
		float((a.pendules[0] as Dictionary)["theta1"])
			== float((b.pendules[0] as Dictionary)["theta1"])
		and float((a.pendules[1] as Dictionary)["theta2"])
			== float((b.pendules[1] as Dictionary)["theta2"]))


	# Boucle fonctionnelle : ordre, zones, sources, morale, avatar,
	# prédiction, persistance exacte, indicateurs honnêtes.
	var boucle := NoyauConscience.creer({"nom": "Boucle fictive", "age": 30,
		"valeurs": ["entraide"], "aspiration": "tester la boucle",
		"environnement": "atelier fictif", "objectifs": ["comprendre"]})
	var resultat_boucle := boucle.vivre({
		"texte": "Je répare la lampe de la maison avec joie",
		"source": "vecu", "action_proposee": "réparer la lampe",
		"capteurs": {"vue": "lampe"}, "lieu": "atelier fictif"})
	_verifier(bilan, "boucle : étapes dans l'ordre",
		resultat_boucle["etapes"] == ["perception", "ressenti",
			"monde_virtuel", "monologue", "objectif", "action",
			"consequence", "enregistrement", "adaptation"])
	_verifier(bilan, "boucle : attention limitée à 2 contenus",
		(resultat_boucle["perception"]["attention"] as Array).size() <= 2)
	var indicateurs := boucle.indicateurs_boucle()
	_verifier(bilan, "boucle : zones mémoire/projection/miroir différenciées",
		float(indicateurs["zones"]["differenciation"]) > 0.0
		and indicateurs["zones"]["charges"].has("memoire")
		and indicateurs["zones"]["charges"].has("projection")
		and indicateurs["zones"]["charges"].has("miroir"))
	boucle.imaginer("Je imagine un pont au dessus de la rivière")
	boucle.recevoir_information("On me dit que le pont fictif est ouvert")
	boucle.rever_boucle()
	_verifier(bilan, "boucle : sources vécu/imaginé/reçu/rêvé distinguées",
		int(boucle.indicateurs_boucle()["sources"]["distinctes"]) >= 4)
	_verifier(bilan, "morale boucle : négation et idiomes compris",
		boucle.evaluer_morale_boucle("voler vers le sud")["verdict"] == "autorise"
		and boucle.evaluer_morale_boucle("ne pas voler")["verdict"] == "autorise"
		and boucle.evaluer_morale_boucle("tuer le temps")["verdict"] == "autorise"
		and boucle.evaluer_morale_boucle("voler le pain")["verdict"] == "refuse")
	var avatar_test := NoyauConscience.creer(
		{"nom": "Avatar fictif", "age": 30})
	avatar_test.controler_avatar_petit_cerveau(
		{"etat": "present", "posture": "observe sans interrompre"})
	for _i in range(4):
		avatar_test.vivre({"texte": "Je répare la lampe de la maison",
			"source": "vecu", "action_proposee": "réparer la lampe"})
	var avatar_indicateurs: Dictionary = \
		avatar_test.indicateurs_boucle()["avatar"]
	_verifier(bilan,
		"avatar : modulation sans interruption, effacement/reconstruction",
		int(avatar_indicateurs["modulations_pendant_enregistrement"]) >= 4
		and int(avatar_indicateurs["reconstructions"]) >= 1
		and int(avatar_indicateurs["interruptions_conscient"]) == 0
		and bool(avatar_indicateurs["controle_par_conscient"]))
	boucle.ajouter_prediction_boucle("lieu", "foret lointaine", 0.9)
	var surprise_boucle := boucle.vivre({"texte": "Je suis dans l atelier",
		"source": "vecu", "lieu": "atelier fictif",
		"action_proposee": "observer"})
	_verifier(bilan, "boucle : prédiction vérifiée avec surprise",
		(surprise_boucle["perception"]["surprises"] as Array).size() >= 1)
	var exporte := boucle.exporter_etat_boucle()
	var restauree: Variant = NoyauConscience.importer_etat_boucle(exporte)
	_verifier(bilan, "boucle : export/import exact aller-retour",
		restauree != null and restauree.exporter_etat_boucle() == exporte)
	var altere := exporte.replace("Boucle fictive", "Boucle fictivf")
	_verifier(bilan, "boucle : altération détectée par la somme de contrôle",
		NoyauConscience.importer_etat_boucle(altere) == null)
	_verifier(bilan, "boucle : indicateurs honnêtes et ablation des zones",
		str(indicateurs["note"]).contains("aucun pourcentage")
		and float(boucle.ablation_boucle("zones")["zones"][
			"differenciation"]) == 0.0)
	var reves_avant := int(boucle.indicateurs_boucle()["sommeil"]["reves"])
	boucle.avancer_temps_boucle(2.0)
	_verifier(bilan, "boucle : rattrapage 2 jours, sommeil et rêves marqués",
		int(boucle.indicateurs_boucle()["sommeil"]["reves"]) >= reves_avant + 2)
	var culpa_test := NoyauConscience.creer(
		{"nom": "Culpa fictive", "age": 30})
	culpa_test.vivre({"texte": "paresse", "source": "vecu",
		"action_proposee": "paresse"})
	var reparation := culpa_test.reparer_culpabilite_boucle(
		"réparer et compenser")
	_verifier(bilan, "boucle : culpabilité réparable",
		float(reparation["avant"]) > 0.0 and float(reparation["baisse"]) > 0.0)

	# 30 sens canoniques : couverture, migration, effets réels.
	var couverture_sens := boucle.couverture_sens_boucle()
	_verifier(bilan, "sens : couverture 30/30, alias non compté",
		int(couverture_sens["presents"]) == 30
		and int(couverture_sens["total"]) == 30
		and float(couverture_sens["ratio"]) == 1.0
		and int(couverture_sens["par_categorie"] \
			["recepteurs-externes"]) == 13
		and int(couverture_sens["par_categorie"] \
			["proprio-vestibulaire"]) == 5
		and int(couverture_sens["par_categorie"]["interoception"]) == 11
		and int(couverture_sens["par_categorie"] \
			["perception-integree"]) == 1
		and bool(couverture_sens["alias_interoception_present"])
		and not bool(boucle.lire_sens_boucle("interoception") \
			["compte_dans_couverture"]))
	var migre_test := NoyauConscience.creer(
		{"nom": "Migration fictive", "age": 30})
	migre_test.vivre({"texte": "premier vecu", "source": "vecu",
		"action_proposee": "observer"})
	migre_test.boucle_etat["corps"]["capteurs"] = {
		"vue": {"valeur": "lampe", "fiabilite": 0.9},
		"ouie": {"valeur": null, "fiabilite": 0.88},
		"toucher": {"valeur": null, "fiabilite": 0.92},
		"gout": {"valeur": null, "fiabilite": 0.75},
		"odorat": {"valeur": null, "fiabilite": 0.78},
		"proprioception": {"valeur": "debout", "fiabilite": 0.95},
		"equilibre": {"valeur": 0.4, "fiabilite": 0.95},
		"interoception": {"valeur": null, "fiabilite": 0.85},
	}
	var couverture_migree := migre_test.migrer_sens_boucle()
	_verifier(bilan, "sens : migration ajout seulement depuis 8 capteurs",
		int(couverture_migree["presents"]) == 30
		and str(migre_test.lire_sens_boucle("vue")["valeur"]) == "lampe"
		and float(migre_test.lire_sens_boucle("vue")["fiabilite"]) == 0.9
		and float(migre_test.lire_sens_boucle("equilibre") \
			["intensite"]) == 0.4
		and migre_test.lire_sens_boucle("agence-corps") != null)
	_verifier(bilan, "sens : écriture/lecture et clé inconnue refusée",
		boucle.ecrire_sens_boucle("douleur-mecanique",
			{"valeur": "coup", "intensite": 0.9, "fiabilite": 0.95,
			"source": "vecu"}) != null
		and boucle.ecrire_sens_boucle("faim",
			{"intensite": 0.9, "source": "vecu"}) != null
		and str(boucle.lire_sens_boucle("douleur-mecanique") \
			["categorie"]) == "recepteurs-externes"
		and boucle.ecrire_sens_boucle("sens-inconnu",
			{"intensite": 0.5}) == null)
	var resultat_sens := boucle.vivre({
		"texte": "Je me suis cogne et j ai faim", "source": "vecu",
		"action_proposee": "chercher un soulagement"})
	_verifier(bilan,
		"sens : douleur -> souffrance + soulagement, faim -> manger",
		int(resultat_sens["perception"]["sens_presents"]) == 30
		and (resultat_sens["perception"]["effets_sens"] as Array) \
			.has("souffrance:douleur-mecanique")
		and (resultat_sens["perception"]["effets_sens"] as Array) \
			.has("objectif-manger:faim")
		and str(resultat_sens["objectifs"]["retenu"]["texte"]) \
			.contains("soulagement"))
	_verifier(bilan, "sens : ablation retour 8 capteurs = couverture 7/30",
		int(boucle.ablation_boucle("sens")["sens"]["presents"]) == 7
		and int(boucle.indicateurs_boucle()["sens"]["presents"]) == 30)

	print("== Bilan démo GDScript : %d OK, %d échecs ==" % [
		int(bilan["ok"]), int(bilan["echecs"])])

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
