class_name ConscienceArtificielle
extends Node3D
## Extension Godot 4 du noyau « conscience artificielle » de Frequence.
## Personnage d'exemple neutre, créé depuis une description. Aucun élément
## d'un monde particulier n'est codé ici : la perception vient de la scène.
## NON testé dans Godot sur cette machine (voir README.md).

signal reponse_dialogue(texte: String)
signal emotion_changee(nom: String, valeur: float)
signal souvenir_valide(id: int)

# --- Description du personnage (à remplacer par la vôtre) ---
@export var nom_personnage: String = "Noa"
@export var genre: String = "féminin" # ancrage genré : tendance de départ, jamais figée
@export var age_ans: float = 24.0
@export var traits: PackedStringArray = ["curieuse", "patiente", "franche"]
@export var valeurs: PackedStringArray = ["honnêteté", "entraide", "liberté"]
@export var aspiration: String = "cartographier les lieux qu'elle découvre"
@export var rayon_perception: float = 12.0
@export var zone_perception: Area3D # optionnel : Area3D enfant avec CollisionShape3D

const EMOTIONS: Array[String] = ["joie","tristesse","peur","colère","surprise","dégoût",
	"honte","culpabilité","fierté","amour","ennui","espoir","anxiété","gratitude",
	"solitude","calme","frustration","jalousie","doute","faim","fatigue","confiance",
	"anticipation","mépris","tendresse","soulagement"] # 26 émotions
const PLAFONDS: Dictionary = {"colère": 75.0, "mépris": 60.0, "jalousie": 65.0}
const REGLES_PETIT_CERVEAU: Array[String] = [
	"pas de dieu sauf l'Univers", "aucune idole",
	"ne pas mentir sur l'univers perçu", # règle centrale
	"conscience de ses actions futures", "honorer ses connaissances",
	"ne pas tuer sauf survie", "fidélité à soi et à son entourage",
	"ne pas voler", "pas de faux témoignage",
	"rien contre la volonté de quelqu'un", "ne pas blesser pour le plaisir",
	"la reproduction n'est pas un élément de survie",
	"l'exception nourriture est simplement manger",
	"les sept péchés capitaux sont déconseillés mais permis, avec culpabilité"]
const ETAPES_VIE: Array = [[0.0,"bébé"],[2.0,"petite enfance"],[6.0,"enfance"],
	[12.0,"adolescence"],[18.0,"adulte"],[65.0,"aînée"]] # devoir parental jusqu'à 18 ans

# --- Trois cerveaux interconnectés ---
# Conscient : présent, monologue, monde intérieur. Subconscient : mémoire,
# associations, tags. Petit cerveau : valeurs, morale, survie, personnalité,
# ancrage de naissance ; il observe et régule les deux autres.
var conscient: Dictionary = {"monologue": "", "attention": "", "objectif": "percevoir le présent"}
var subconscient: Dictionary = {"objectif": "relier le présent au passé vécu"}
var petit_cerveau: Dictionary = {"objectif": "garder qui je suis et réguler",
	"ancrage_genre": "", "culpabilite": 0.0}
var second_monologue: String = "" # opinions qui dictent les objectifs des trois cerveaux
var motifs: Dictionary = {"souffrance": 0.0, "plaisir": 0.0, "doute": 0.0, "ego": 0.0}
var emotions: Dictionary = {}
var facilites: Dictionary = {} # hérédité : seules les facilités se transmettent, pas le vécu

# --- Pendules chaotiques déterministes (aucun aléatoire dans le texte) ---
var _pendule_a: float = 0.731
var _pendule_b: float = 1.917
var _temps_interne: float = 0.0

# --- Mémoire : niveaux 0-10, départ 1, montée complète 1→10 en 36 jours réels ---
var niveau_memoire: float = 1.0
var _jours_vecus: float = 0.0
var souvenirs: Array[Dictionary] = [] # un souvenir = un neurone adressable
var _prochain_id: int = 1
var _resumes_en_attente: Array[Dictionary] = []
var _compteur_resumes_semblables: Dictionary = {}
var dernier_reve: String = "" # seul le dernier rêve est partiellement rappelable
var _dialogue: Array[Dictionary] = [] # mémoire du début de conversation (cohérence)
var _sujet_courant: String = ""
var _perception: Dictionary = {"heure": "", "joueur_proche": false, "objets": []}

func _ready() -> void:
	petit_cerveau["ancrage_genre"] = genre
	for e in EMOTIONS:
		emotions[e] = 0.0
	emotions["calme"] = 40.0
	if zone_perception:
		zone_perception.body_entered.connect(_on_corps_entre)
		zone_perception.body_exited.connect(_on_corps_sorti)

func _process(delta: float) -> void:
	_temps_interne += delta
	_avancer_pendules(delta)
	_jours_vecus += delta / 86400.0
	niveau_memoire = clampf(1.0 + 9.0 * _jours_vecus / 36.0, 1.0, 10.0)
	age_ans += delta / (86400.0 * 365.25)
	_percevoir()
	_reguler_emotions(delta)

func _avancer_pendules(delta: float) -> void:
	# Deux pendules couplés, intégration déterministe : même état, même suite.
	var va: float = -sin(_pendule_a) - 0.35 * sin(_pendule_a - _pendule_b)
	var vb: float = -sin(_pendule_b) - 0.35 * sin(_pendule_b - _pendule_a)
	_pendule_a += va * delta
	_pendule_b += vb * delta

func _chaos() -> float: # valeur déterministe dans [-1, 1], jamais un tirage
	return clampf(sin(_pendule_a * 3.1) * cos(_pendule_b * 2.3), -1.0, 1.0)

# --- Perception Godot : arbre de scène, Area3D, raycast, temps ---
func _percevoir() -> void:
	var heure: Dictionary = Time.get_time_dict_from_system()
	_perception["heure"] = "%02d:%02d" % [heure.hour, heure.minute]
	var objets: Array[String] = []
	var joueur_proche: bool = false
	for noeud in get_tree().get_nodes_in_group("perceptible"):
		if noeud is Node3D and global_position.distance_to(noeud.global_position) <= rayon_perception:
			objets.append(String(noeud.name))
	for joueur in get_tree().get_nodes_in_group("joueur"):
		if joueur is Node3D and global_position.distance_to(joueur.global_position) <= rayon_perception:
			joueur_proche = true
	_perception["objets"] = objets
	_perception["joueur_proche"] = joueur_proche

func _on_corps_entre(corps: Node3D) -> void:
	_enregistrer_evenement("entrée dans ma zone de perception : " + String(corps.name), ["perception"])

func _on_corps_sorti(corps: Node3D) -> void:
	_enregistrer_evenement("sortie de ma zone de perception : " + String(corps.name), ["perception"])

## Raycast de regard : ce qui est réellement devant, rien d'inventé.
func regarder_devant(distance: float = 8.0) -> String:
	var espace: PhysicsDirectSpaceState3D = get_world_3d().direct_space_state
	var requete := PhysicsRayQueryParameters3D.create(
		global_position + Vector3.UP * 1.6,
		global_position + Vector3.UP * 1.6 - global_transform.basis.z * distance)
	var touche: Dictionary = espace.intersect_ray(requete)
	if touche.is_empty():
		return "" # fait absent : dit honnêtement, jamais comblé par une invention
	return String((touche["collider"] as Node).name)

# --- Émotions : états graduels, plafonds régulés par le Petit cerveau ---
func ressentir(emotion: String, intensite: float, cause: String = "") -> void:
	if not emotions.has(emotion):
		return
	var plafond: float = PLAFONDS.get(emotion, 100.0)
	emotions[emotion] = clampf(emotions[emotion] + intensite, 0.0, plafond)
	emotion_changee.emit(emotion, emotions[emotion])
	if cause != "":
		_enregistrer_evenement("ressenti " + emotion + " : " + cause, ["émotion", emotion])

func _reguler_emotions(delta: float) -> void:
	for e in emotions:
		emotions[e] = maxf(0.0, emotions[e] - delta * 0.4)
	if emotions["colère"] > 60.0: # le Petit cerveau freine avant le plafond
		emotions["calme"] = minf(100.0, emotions["calme"] + delta * 2.0)

func emotion_dominante() -> String:
	var meilleure: String = "calme"
	for e in emotions:
		if emotions[e] > emotions[meilleure]:
			meilleure = e
	return meilleure

# --- Mémoire, tags, atténuation, validation en deux temps ---
## Tags : niveau 0 aucun ; 1-9 temporaires et dégradables ; 10 officiels permanents.
func _tags_autorises(tags: Array) -> Array:
	if niveau_memoire < 1.0:
		return []
	return tags

func _enregistrer_evenement(texte: String, tags: Array) -> void:
	# Résumé d'abord, validation du Petit cerveau en deux temps ensuite.
	_resumes_en_attente.append({"texte": texte, "tags": _tags_autorises(tags),
		"jour": _jours_vecus, "etape_validation": 0})
	_valider_en_attente()

func _valider_en_attente() -> void:
	while not _resumes_en_attente.is_empty():
		var resume: Dictionary = _resumes_en_attente[0]
		if resume["etape_validation"] == 0: # temps 1 : le résumé est-il fidèle au perçu ?
			if String(resume["texte"]).strip_edges() == "":
				_resumes_en_attente.pop_front()
				continue
			resume["etape_validation"] = 1
		# temps 2 : le vrai fichier (neurone) est créé
		var id: int = _prochain_id
		_prochain_id += 1
		souvenirs.append({"id": id, "texte": resume["texte"], "tags": resume["tags"],
			"jour": resume["jour"], "officiel": niveau_memoire >= 10.0, "force": 1.0})
		_resumes_en_attente.pop_front()
		souvenir_valide.emit(id)
		var cle: String = ",".join(PackedStringArray(resume["tags"]))
		_compteur_resumes_semblables[cle] = int(_compteur_resumes_semblables.get(cle, 0)) + 1
		if _compteur_resumes_semblables[cle] >= 100:
			# ~100 résumés semblables = information globale qui modifie le Petit cerveau
			petit_cerveau["information_globale_" + cle] = true
			_compteur_resumes_semblables[cle] = 0

## Atténuation du vécu par Fibonacci inversé : estompage graduel, jamais d'un coup.
func force_souvenir(souvenir: Dictionary) -> float:
	var age_jours: float = maxf(0.0, _jours_vecus - float(souvenir["jour"]))
	var fib: Array[float] = [1.0, 1.0, 2.0, 3.0, 5.0, 8.0, 13.0, 21.0, 34.0, 55.0, 89.0]
	var palier: int = mini(int(age_jours), fib.size() - 1)
	return clampf(float(souvenir["force"]) * fib[fib.size() - 1 - palier] / 89.0, 0.0, 1.0)

## Le tag appelle le passé intact pour le repenser, sans le modifier ; le repenser le ravive.
func rappeler_par_tag(tag: String) -> Array[Dictionary]:
	var trouves: Array[Dictionary] = []
	for s in souvenirs:
		if tag in s["tags"]:
			s["force"] = minf(1.0, float(s["force"]) + 0.25) # ravivé, original inchangé
			trouves.append(s)
	return trouves

# --- Attribution de soi par neurones miroirs ---
func est_ce_moi(action: String, auteur_percu: String) -> bool:
	# Automatique au début, autonome avec l'apprentissage, re-demandable.
	var miroir: bool = auteur_percu == nom_personnage
	conscient["monologue"] = ("C'est moi qui ai fait ça : " if miroir else "Ce n'est pas moi : ") + action
	return miroir

# --- Rêves : deux éléments chaotiques du Subconscient, immersifs ---
func rever() -> String:
	if souvenirs.size() < 2:
		dernier_reve = ""
		return dernier_reve
	var i: int = int(absf(_chaos()) * float(souvenirs.size() - 1))
	var j: int = (i + 1 + int(absf(sin(_pendule_b)) * 3.0)) % souvenirs.size()
	dernier_reve = "Je rêvais de « %s », et ça se mêlait à « %s »." % [
		souvenirs[i]["texte"], souvenirs[j]["texte"]]
	return dernier_reve

# --- Apprentissage en trois zones ---
func apprendre(fait: String, zone: String) -> void:
	match zone:
		"conscient": # présent
			conscient["attention"] = fait
		"petit_cerveau": # personnalité et ancrage de naissance
			if fait not in traits:
				traits.append(fait)
		"subconscient": # passé, de façon évolutive
			_enregistrer_evenement(fait, ["apprentissage"])
		_:
			_enregistrer_evenement(fait, ["apprentissage"])

func etape_de_vie() -> String:
	var etape: String = "bébé"
	for e in ETAPES_VIE:
		if age_ans >= float(e[0]):
			etape = String(e[1])
	return etape

# --- Naissance : verrou, confirmation explicite obligatoire ---
## Le générateur tire d'abord un pourcentage affiché ; le oui explicite confirme
## ensuite, et le pourcentage s'applique comme probabilité. Sans oui : rien.
func proposer_naissance(pourcentage_affiche: float) -> Dictionary:
	return {"pourcentage": clampf(pourcentage_affiche, 0.0, 100.0), "en_attente_confirmation": true}

func confirmer_naissance(proposition: Dictionary, confirmation_explicite: bool,
		autre: ConscienceArtificielle) -> ConscienceArtificielle:
	if not confirmation_explicite or not proposition.get("en_attente_confirmation", false):
		return null
	# Probabilité déterministe issue des pendules (pas d'aléatoire dans le texte).
	if absf(_chaos()) * 100.0 > float(proposition["pourcentage"]):
		return null
	var enfant := ConscienceArtificielle.new()
	enfant.age_ans = 0.0
	enfant.genre = autre.genre if _chaos() > 0.0 else genre
	# Hérédité cumulative des facilités seulement ; le vécu reste à chacun.
	for f in facilites:
		enfant.facilites[f] = facilites[f]
	for f in autre.facilites:
		enfant.facilites[f] = maxf(float(enfant.facilites.get(f, 0.0)), float(autre.facilites[f]))
	return enfant

# --- Cohérence : réponse directe, choix tranché, mémoire du début, fait absent honnête ---
func repondre(message: String) -> String:
	var m: String = message.strip_edges()
	_dialogue.append({"role": "joueur", "texte": m})
	if _dialogue.size() == 1:
		_sujet_courant = m
	var bas: String = m.to_lower()
	var reponse: String
	if bas.contains("comment tu t'appelles") or bas.contains("ton nom"):
		reponse = "Je m'appelle %s, j'ai %d ans. Mon aspiration : %s." % [
			nom_personnage, int(age_ans), aspiration]
	elif bas.contains("ou es-tu") or bas.contains("où es-tu") or bas.contains("que vois-tu"):
		var objets: Array = _perception["objets"]
		if objets.is_empty():
			reponse = "Je suis ici, il est %s, et je ne perçois rien de particulier autour de moi." % _perception["heure"]
		else:
			reponse = "Il est %s. Autour de moi, je perçois : %s." % [
				_perception["heure"], ", ".join(PackedStringArray(objets))]
	elif bas.contains(" ou "): # choix tranché, jamais renvoyé sans réponse
		var choix: PackedStringArray = m.split(" ou ")
		reponse = "Je choisis : " + choix[0].strip_edges().trim_suffix("?") + "."
	elif bas.contains("au debut") or bas.contains("au début"):
		reponse = "Au début, tu m'as dit : « %s »." % _dialogue[0]["texte"]
	elif bas.contains("reve") or bas.contains("rêve"):
		reponse = dernier_reve if dernier_reve != "" else "Je ne me rappelle pas d'un rêve récent, honnêtement."
	else:
		# Sujet mentionné repris directement ; aucun fait inventé sur l'univers perçu.
		reponse = "Sur « %s » : je te réponds directement, depuis ce que je perçois et ce que j'ai vécu. Je ressens surtout de la %s en ce moment." % [
			m.trim_suffix("?"), emotion_dominante()]
	_dialogue.append({"role": nom_personnage, "texte": reponse})
	_enregistrer_evenement("échange : " + m, ["dialogue"])
	reponse_dialogue.emit(reponse)
	return reponse

# --- Discussion, dispute et friction réfléchissante entre personnages ---
func interagir_avec(autre: ConscienceArtificielle, sujet: String) -> String:
	# Émotions nées des motifs et de la mémoire, régulées par les valeurs.
	if emotions["colère"] > 50.0:
		ressentir("frustration", 5.0, "dispute avec " + autre.nom_personnage)
		autre.ressentir("tristesse", 4.0, "dispute avec " + nom_personnage)
		return "%s, je suis en colère à propos de %s, et je te le dis franchement." % [autre.nom_personnage, sujet]
	ressentir("confiance", 3.0)
	autre.ressentir("joie", 3.0)
	# Friction qui pousse à réfléchir sur soi, sans passé inventé.
	return "%s, qu'est-ce que %s change pour toi, au fond ? Moi, ça me fait repenser à qui je suis." % [
		autre.nom_personnage, sujet]

## Exemple d'usage depuis un autre script :
##   var noa: ConscienceArtificielle = $Noa
##   print(noa.repondre("Comment tu t'appelles ?"))
