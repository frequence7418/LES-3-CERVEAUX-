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

## 30 sens canoniques : API lire/écrire/lister/couverture (30/30).
func lire_sens(cle: String) -> Dictionary:
	return noyau.lire_sens_boucle(cle)

func ecrire_sens(cle: String, valeur: Variant, intensite: Variant = null,
		source: Variant = "vecu", fiabilite: Variant = null) -> Dictionary:
	return noyau.ecrire_sens_boucle(cle, valeur, intensite, source, fiabilite)

func lister_sens() -> Array:
	return noyau.lister_sens_boucle()

func couverture_sens() -> Dictionary:
	return noyau.couverture_sens_boucle()

## Santé optionnelle branchée par l'hôte (0..1) : Godot n'a pas de
## santé native, c'est une entrée hôte documentée, pas un capteur inventé.
@export var sante_hote: float = -1.0
var _vitesse_precedente: Vector3 = Vector3.ZERO

func _capteurs() -> Dictionary:
	# Capteurs natifs Godot (API moteur seulement) -> sens canoniques.
	# Le reste (faim, soif, odeur...) n'existe pas dans Godot : entrée
	# hôte documentée via ecrire_sens().
	var c: Dictionary = {}
	var p := global_position
	c["proprioception"] = {"valeur": "x=%.1f y=%.1f z=%.1f" % [p.x, p.y, p.z],
		"intensite": 0.95, "source": "vecu"}
	c["vue"] = {"valeur": "scène autour de moi", "intensite": 0.8,
		"source": "vecu"}
	var corps := get_parent() as CharacterBody3D
	if corps == null:
		corps = self as CharacterBody3D
	if corps != null:
		var vel: Vector3 = corps.velocity
		c["kinesthesie"] = {"valeur": "en mouvement" if vel.length() > 0.1
			else "immobile", "intensite": clampf(vel.length() / 10.0, 0.0, 1.0),
			"source": "vecu"}
		var accel: float = (vel - _vitesse_precedente).length()
		_vitesse_precedente = vel
		if accel > 1.0:
			c["acceleration-lineaire"] = {"valeur": "accélération",
				"intensite": clampf(accel / 20.0, 0.0, 1.0), "source": "vecu"}
		if vel.y < -5.0: # chute
			c["equilibre"] = {"valeur": "chute", "intensite": 0.3,
				"source": "vecu"}
		c["agence-corps"] = {"valeur": "corps contrôlé par le personnage",
			"intensite": 0.9, "source": "vecu"}
	if sante_hote >= 0.0:
		var ratio := clampf(sante_hote, 0.0, 1.0)
		c["energie-glycemie"] = {"valeur": ratio, "intensite": ratio,
			"source": "vecu"}
		if ratio < 0.5:
			c["douleur-mecanique"] = {"valeur": "santé basse",
				"intensite": 1.0 - ratio, "source": "vecu"}
	return c

## Dégâts signalés par l'hôte (signal de jeu) -> douleur mécanique.
func recevoir_degats(montant: float, thermique: bool = false) -> Dictionary:
	var cle := "douleur-thermique" if thermique else "douleur-mecanique"
	var r := ecrire_sens(cle, "dégâts reçus", clampf(montant / 100.0, 0.0, 1.0),
		"vecu", 0.95)
	sauvegarder_etat()
	return r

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
