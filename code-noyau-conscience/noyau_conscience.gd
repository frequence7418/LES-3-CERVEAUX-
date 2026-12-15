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
## 0-10 avec tags, 26 émotions graduelles, règles du Petit cerveau, ancrage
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
## différentes, les 26 émotions graduelles avec causes réelles, retombée et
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
## (Jaccard), pas sémantique. Aucune persistance, aucun réseau, aucune
## horloge réelle : le temps avance quand le jeu appelle cycle(). La démo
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
## gardien, sans persistance. Un gardien peut héberger ce noyau ; ce noyau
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
		"soulagement",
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
	if _contient_phrase(n, "je suis un dieu") or _contient_phrase(n, "idole"):
		_ajouter_regle(ev, "pas de dieu sauf l'Univers, aucune idole")
	if _contient_phrase(n, "mentir") or _contient_phrase(n, "faux temoignage") \
			or _contient_phrase(n, "inventer un souvenir"):
		_ajouter_regle(ev, "ne pas mentir sur l'univers perçu")
	if _contient_phrase(n, "tuer") and not survie:
		_ajouter_regle(ev, "ne pas tuer sauf survie")
	if _contient_phrase(n, "tuer") and survie:
		(ev["notes"] as Array).append("survie réelle : exception prévue par la règle")
	if _contient_phrase(n, "voler") or _contient_phrase(n, "derober"):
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
	return {"ne": true, "tirage": tirage,
		"pourcentage": int(proposition["pourcentage"]),
		"enfant": NoyauConscience.creer(description_enfant),
		"raison": "naissance confirmée, facilités héritées seulement"}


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

	print("== Bilan démo GDScript : %d OK, %d échecs ==" % [
		int(bilan["ok"]), int(bilan["echecs"])])
