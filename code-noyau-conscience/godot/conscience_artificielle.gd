class_name ConscienceArtificielle
extends Node3D
## Extension Godot 4 — intégration moteur seulement.
## La logique de conscience vit dans le cœur pur noyau_conscience.gd
## (boucle fonctionnelle, code pur, zéro import) : vécu -> ressenti ->
## monde virtuel zones mémoire/projection/miroir pendant le vécu ->
## monologue -> objectif -> action -> conséquence -> enregistrement ->
## adaptation ; avatar du petit cerveau, sources vécu/imaginé/rêvé/reçu,
## apprentissage trois zones, sommeil/rêves/consolidation, morale avec
## négation/contexte, culpabilité réparable, indicateurs honnêtes sans
## pourcentage de vraie conscience. Ici : événements Godot, capteurs de
## scène et persistance user:// seulement. NON testée dans Godot réel ici.
const Noyau = preload("noyau_conscience.gd")
signal reponse_texte(texte: String)
signal cycle_boucle(resultat: Dictionary)
@export var nom_personnage: String = "Nora"
@export var genre: String = "femme"
@export var age: int = 29
@export var aspiration: String = "explorer ce monde"
@export var fichier_sauvegarde: String = "user://conscience_etat.txt"
@export var secondes_par_jour: float = 600.0
var noyau: RefCounted
var _accum_jours: float = 0.0

func _ready() -> void:
	noyau = Noyau.new({"nom": nom_personnage, "genre": genre, "age": age,
		"aspiration": aspiration, "ancrage": genre})
	charger_etat()

func _process(delta: float) -> void:
	_accum_jours += delta / maxf(1.0, secondes_par_jour)
	if _accum_jours >= 0.05:
		var jours := _accum_jours
		_accum_jours = 0.0
		noyau.avancer_temps_boucle(jours) # sommeil/rêves/consolidation/rattrapage
		sauvegarder_etat()

## Événement réel du jeu -> boucle complète, source vécu.
func vivre_evenement(texte: String, action_proposee: String = "") -> Dictionary:
	var r: Dictionary = noyau.vivre({"texte": texte, "source": "vecu",
		"action_proposee": action_proposee, "capteurs": _capteurs()})
	cycle_boucle.emit(r)
	sauvegarder_etat()
	return r

func imaginer(texte: String) -> Dictionary:
	return noyau.imaginer(texte)
func recevoir_information(texte: String) -> Dictionary:
	return noyau.recevoir_information(texte)
func rever() -> Dictionary:
	return noyau.rever_boucle()
func consolider() -> Dictionary:
	return noyau.consolider_boucle()
func indicateurs() -> Dictionary:
	return noyau.indicateurs_boucle()
func controler_avatar(changement: Dictionary) -> Dictionary:
	return noyau.controler_avatar_petit_cerveau(changement)
func reparer_culpabilite(action: String) -> Dictionary:
	return noyau.reparer_culpabilite_boucle(action)

func parler(message: String) -> String:
	vivre_evenement("Le joueur me dit : " + message, "répondre au joueur")
	var r: Dictionary = noyau.repondre_boucle(message)
	var texte := str(r.get("texte", r.get("reponse", "")))
	reponse_texte.emit(texte)
	return texte

func _capteurs() -> Dictionary:
	# Capteurs hôte seulement : position de scène, aucun vécu inventé.
	return {"position_x": global_position.x, "position_y": global_position.y,
		"position_z": global_position.z}

func sauvegarder_etat() -> bool:
	var f := FileAccess.open(fichier_sauvegarde, FileAccess.WRITE)
	if f == null: return false
	f.store_string(noyau.exporter_etat_boucle()) # paquet exact + somme de contrôle
	return true

func charger_etat() -> bool:
	if not FileAccess.file_exists(fichier_sauvegarde): return false
	var texte := FileAccess.get_file_as_string(fichier_sauvegarde)
	if texte.is_empty(): return false
	var r: Array = noyau.restaurer_etat_boucle(texte)
	return r.size() > 0 and bool(r[0])
