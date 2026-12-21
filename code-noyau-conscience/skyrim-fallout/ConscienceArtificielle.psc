Scriptname ConscienceArtificielle extends Actor
{Extension Skyrim/Fallout (Papyrus) du noyau « conscience artificielle » de Frequence.
Script attaché à un acteur dans le Creation Kit (voir README.md).
Personnage d'exemple neutre, créé depuis une description.
NON testé dans Skyrim/Fallout ni compilé ici : aucun Creation Kit sur cette machine.
HONNÊTETÉ : Papyrus est limité (pas de dictionnaires, tableaux de taille fixe,
pas de dialogue libre). Ce fichier est structurel : le noyau complet y est
représenté en tableaux parallèles, mais le dialogue réel passe par les topics
et fragments du Creation Kit, commentés plus bas.}

; --- Description du personnage (propriétés réglables dans le Creation Kit) ---
String Property NomPersonnage = "Noa" Auto
String Property Genre = "féminin" Auto ; ancrage genré : tendance de départ, jamais figée
Float Property AgeAns = 24.0 Auto
String Property Aspiration = "cartographier les lieux qu'elle découvre" Auto
; Traits d'exemple : curieuse, patiente, franche.
; Valeurs d'exemple : honnêteté, entraide, liberté.

; --- Trois cerveaux interconnectés ---
; Conscient : présent, monologue, monde intérieur.
; Subconscient : mémoire, associations, tags.
; Petit cerveau : valeurs, morale, survie, personnalité, ancrage de naissance ;
; il observe et régule les deux autres. Papyrus n'ayant pas d'objets libres,
; chaque cerveau est représenté par ses variables d'état.
String MonologueConscient = ""
String AttentionConsciente = ""
String ObjectifConscient = "percevoir le présent"
String ObjectifSubconscient = "relier le présent au passé vécu"
String ObjectifPetitCerveau = "garder qui je suis et réguler"
String AncrageGenre = ""
Float CulpabilitePetitCerveau = 0.0
String SecondMonologue = "" ; opinions qui dictent les objectifs des trois cerveaux

; Motifs émotionnels de fond.
Float MotifSouffrance = 0.0
Float MotifPlaisir = 0.0
Float MotifDoute = 0.0
Float MotifEgo = 0.0

; Règles du Petit cerveau (référence ; la centrale est la troisième) :
; pas de dieu sauf l'Univers ; aucune idole ;
; NE PAS MENTIR SUR L'UNIVERS PERÇU ; conscience de ses actions futures ;
; honorer ses connaissances ; ne pas tuer sauf survie ;
; fidélité à soi et à son entourage ; ne pas voler ; pas de faux témoignage ;
; rien contre la volonté de quelqu'un ; ne pas blesser pour le plaisir ;
; la reproduction n'est pas un élément de survie ;
; l'exception nourriture est simplement manger ;
; les sept péchés capitaux sont déconseillés mais permis, avec culpabilité.

; --- 30 patterns émotionnels, tableaux parallèles (Papyrus n'a pas de dictionnaire) ---
; joie tristesse peur colère surprise dégoût honte culpabilité fierté amour
; ennui espoir anxiété gratitude solitude calme frustration jalousie doute
; faim fatigue confiance anticipation mépris tendresse soulagement curiosite emerveillement nostalgie compassion
String[] NomsEmotions
Float[] ValeursEmotions
Float[] PlafondsEmotions ; colère 75, mépris 60, jalousie 65, autres 100

; --- Pendules chaotiques déterministes : aucun aléatoire dans le texte ---
Float PenduleA = 0.731
Float PenduleB = 1.917
Float TempsInterne = 0.0

; --- Mémoire 0-10, départ 1, montée complète 1 vers 10 en 36 jours réels ---
; Un souvenir = un neurone adressable ; tableaux parallèles de taille fixe
; (limite Papyrus), anneau de 128 souvenirs, les plus anciens sont remplacés.
Float NiveauMemoire = 1.0
Float JoursVecus = 0.0
String[] SouvenirsTexte
String[] SouvenirsTag
Float[] SouvenirsJour
Float[] SouvenirsForce
Bool[] SouvenirsOfficiel ; tags 10 officiels permanents ; 1-9 temporaires ; 0 aucun
Int ProchainSouvenir = 0
Int NombreSouvenirs = 0
Int CompteurResumesSemblables = 0
String DernierReve = "" ; seul le dernier rêve est partiellement rappelable
String PremierMessageDialogue = "" ; mémoire du début (cohérence)
String SujetCourant = ""
Float FaciliteHeritee = 0.0 ; hérédité : seules les facilités se transmettent

; Perception courante.
Float PositionX = 0.0
Float PositionY = 0.0
Float PositionZ = 0.0
Bool JoueurProche = False
Float HeureJeu = 0.0

Event OnInit()
	AncrageGenre = Genre
	InitialiserEmotions()
	AssurerSens() ; 30 sens canoniques (migration ajout seulement)
	SouvenirsTexte = new String[128]
	SouvenirsTag = new String[128]
	SouvenirsJour = new Float[128]
	SouvenirsForce = new Float[128]
	SouvenirsOfficiel = new Bool[128]
	RegisterForSingleUpdate(1.0)
EndEvent

Function InitialiserEmotions()
	NomsEmotions = new String[30]
	ValeursEmotions = new Float[30]
	PlafondsEmotions = new Float[30]
	NomsEmotions[0] = "joie"
	NomsEmotions[1] = "tristesse"
	NomsEmotions[2] = "peur"
	NomsEmotions[3] = "colère"
	NomsEmotions[4] = "surprise"
	NomsEmotions[5] = "dégoût"
	NomsEmotions[6] = "honte"
	NomsEmotions[7] = "culpabilité"
	NomsEmotions[8] = "fierté"
	NomsEmotions[9] = "amour"
	NomsEmotions[10] = "ennui"
	NomsEmotions[11] = "espoir"
	NomsEmotions[12] = "anxiété"
	NomsEmotions[13] = "gratitude"
	NomsEmotions[14] = "solitude"
	NomsEmotions[15] = "calme"
	NomsEmotions[16] = "frustration"
	NomsEmotions[17] = "jalousie"
	NomsEmotions[18] = "doute"
	NomsEmotions[19] = "faim"
	NomsEmotions[20] = "fatigue"
	NomsEmotions[21] = "confiance"
	NomsEmotions[22] = "anticipation"
	NomsEmotions[23] = "mépris"
	NomsEmotions[24] = "tendresse"
	NomsEmotions[25] = "soulagement"
	NomsEmotions[26] = "curiosite"
	NomsEmotions[27] = "emerveillement"
	NomsEmotions[28] = "nostalgie"
	NomsEmotions[29] = "compassion"
	Int i = 0
	While i < 26
		ValeursEmotions[i] = 0.0
		PlafondsEmotions[i] = 100.0
		i += 1
	EndWhile
	PlafondsEmotions[3] = 75.0 ; colère, régulée par le Petit cerveau
	PlafondsEmotions[23] = 60.0 ; mépris
	PlafondsEmotions[17] = 65.0 ; jalousie
	ValeursEmotions[15] = 40.0 ; calme de départ
EndFunction

Event OnUpdate()
	MettreAJour(1.0)
	RegisterForSingleUpdate(1.0)
EndEvent

Function MettreAJour(Float delta)
	TempsInterne += delta
	AvancerPendules(delta)
	JoursVecus += delta / 86400.0
	NiveauMemoire = 1.0 + 9.0 * JoursVecus / 36.0
	If NiveauMemoire > 10.0
		NiveauMemoire = 10.0
	EndIf
	AgeAns += delta / (86400.0 * 365.25)
	Percevoir()
	Int i = 0
	While i < 26
		ValeursEmotions[i] -= delta * 0.4
		If ValeursEmotions[i] < 0.0
			ValeursEmotions[i] = 0.0
		EndIf
		i += 1
	EndWhile
	If ValeursEmotions[3] > 60.0 ; colère haute : le Petit cerveau apaise
		ValeursEmotions[15] += delta * 2.0
	EndIf
EndFunction

Function AvancerPendules(Float delta)
	; Math.Sin de Papyrus prend des degrés : conversion explicite.
	Float va = -Math.Sin(PenduleA * 57.2958) - 0.35 * Math.Sin((PenduleA - PenduleB) * 57.2958)
	Float vb = -Math.Sin(PenduleB * 57.2958) - 0.35 * Math.Sin((PenduleB - PenduleA) * 57.2958)
	PenduleA += va * delta
	PenduleB += vb * delta
EndFunction

Float Function Chaos() ; déterministe, dans [-1, 1], jamais un tirage
	Float v = Math.Sin(PenduleA * 3.1 * 57.2958) * Math.Cos(PenduleB * 2.3 * 57.2958)
	If v > 1.0
		v = 1.0
	ElseIf v < -1.0
		v = -1.0
	EndIf
	Return v
EndFunction

; --- Perception : position propre, joueur proche, heure du jeu ---
Function Percevoir()
	PositionX = GetPositionX()
	PositionY = GetPositionY()
	PositionZ = GetPositionZ()
	Actor joueur = Game.GetPlayer()
	JoueurProche = GetDistance(joueur) <= 600.0
	HeureJeu = Utility.GetCurrentGameTime() ; en jours de jeu écoulés
	; Capteurs natifs Papyrus -> sens canoniques. Le reste (faim, soif,
	; odeur, gout...) n'existe pas dans l'API : entree hote EcrireSens.
	AssurerSens()
	If JoueurProche
		EcrireSens("vue", "joueur proche", 0.8, "vecu", 0.9)
	Else
		EcrireSens("vue", "personne de proche", 0.2, "vecu", 0.9)
	EndIf
	EcrireSens("proprioception", "position du corps", 0.95, "vecu", 0.95)
	Float santeMax = GetBaseActorValue("Health")
	If santeMax > 0.0
		Float ratioSante = GetActorValue("Health") / santeMax
		EcrireSens("energie-glycemie", "sante", ratioSante, "vecu", 0.9)
		If ratioSante < 0.5
			EcrireSens("douleur-mecanique", "sante basse", 1.0 - ratioSante, "vecu", 0.9)
		EndIf
	EndIf
	Float staminaMax = GetBaseActorValue("Stamina")
	If staminaMax > 0.0
		Float ratioStamina = GetActorValue("Stamina") / staminaMax
		EcrireSens("fatigue", "stamina", 1.0 - ratioStamina, "vecu", 0.85)
	EndIf
EndFunction

; Événements du monde perçus (structurel : à brancher aux alias/quêtes du CK).
Event OnActivate(ObjectReference akActionRef)
	EnregistrerEvenement("quelqu'un m'a activée", "perception")
EndEvent

Event OnHit(ObjectReference akAggressor, Form akSource, Projectile akProjectile, Bool abPowerAttack, Bool abSneakAttack, Bool abBashAttack, Bool abHitBlocked)
	Ressentir(2, 20.0, "coup reçu") ; peur
	Ressentir(3, 15.0, "coup reçu") ; colère, plafonnée à 75
	EcrireSens("douleur-mecanique", "coup recu", 0.6, "vecu", 0.95)
	EcrireSens("toucher", "impact", 0.7, "vecu", 0.92)
EndEvent

Function Ressentir(Int indexEmotion, Float intensite, String cause)
	If indexEmotion < 0 || indexEmotion > 25
		Return
	EndIf
	ValeursEmotions[indexEmotion] += intensite
	If ValeursEmotions[indexEmotion] > PlafondsEmotions[indexEmotion]
		ValeursEmotions[indexEmotion] = PlafondsEmotions[indexEmotion]
	EndIf
	If ValeursEmotions[indexEmotion] < 0.0
		ValeursEmotions[indexEmotion] = 0.0
	EndIf
	If cause != ""
		EnregistrerEvenement("ressenti " + NomsEmotions[indexEmotion] + " : " + cause, "émotion")
	EndIf
EndFunction

String Function EmotionDominante()
	Int meilleure = 15
	Int i = 0
	While i < 26
		If ValeursEmotions[i] > ValeursEmotions[meilleure]
			meilleure = i
		EndIf
		i += 1
	EndWhile
	Return NomsEmotions[meilleure]
EndFunction

; Validation du Petit cerveau en deux temps : résumé fidèle, puis vrai fichier.
; Tags : niveau 0 aucun ; 1-9 temporaires dégradables ; 10 officiels permanents.
Function EnregistrerEvenement(String texte, String tag)
	; Temps 1 : le résumé est-il fidèle au perçu ? Vide = rejeté.
	If texte == ""
		Return
	EndIf
	; Temps 2 : le neurone mémoire est créé dans l'anneau.
	SouvenirsTexte[ProchainSouvenir] = texte
	If NiveauMemoire >= 1.0
		SouvenirsTag[ProchainSouvenir] = tag
	Else
		SouvenirsTag[ProchainSouvenir] = ""
	EndIf
	SouvenirsJour[ProchainSouvenir] = JoursVecus
	SouvenirsForce[ProchainSouvenir] = 1.0
	SouvenirsOfficiel[ProchainSouvenir] = NiveauMemoire >= 10.0
	ProchainSouvenir += 1
	If ProchainSouvenir >= 128
		ProchainSouvenir = 0
	EndIf
	If NombreSouvenirs < 128
		NombreSouvenirs += 1
	EndIf
	CompteurResumesSemblables += 1
	If CompteurResumesSemblables >= 100
		; ~100 résumés semblables : information globale, modifie le Petit cerveau.
		CompteurResumesSemblables = 0
		; point d'ancrage structurel : ajuster ici l'état du Petit cerveau dans le CK
	EndIf
EndFunction

; Atténuation par Fibonacci inversé : estompage graduel, jamais d'un coup.
Float Function ForceSouvenir(Int index)
	Float ageJours = JoursVecus - SouvenirsJour[index]
	If ageJours < 0.0
		ageJours = 0.0
	EndIf
	Float[] fib = new Float[11]
	fib[0] = 1.0
	fib[1] = 1.0
	fib[2] = 2.0
	fib[3] = 3.0
	fib[4] = 5.0
	fib[5] = 8.0
	fib[6] = 13.0
	fib[7] = 21.0
	fib[8] = 34.0
	fib[9] = 55.0
	fib[10] = 89.0
	Int palier = ageJours as Int
	If palier > 10
		palier = 10
	EndIf
	Return SouvenirsForce[index] * fib[10 - palier] / 89.0
EndFunction

; Le tag appelle le passé intact pour le repenser ; le repenser le ravive.
String Function RappelerParTag(String tag)
	Int i = 0
	While i < NombreSouvenirs
		If SouvenirsTag[i] == tag
			SouvenirsForce[i] += 0.25
			If SouvenirsForce[i] > 1.0
				SouvenirsForce[i] = 1.0
			EndIf
			Return SouvenirsTexte[i] ; Papyrus : un seul retour, limite assumée
		EndIf
		i += 1
	EndWhile
	Return "" ; fait absent dit honnêtement
EndFunction

; Attribution de soi par neurones miroirs : automatique, puis autonome, re-demandable.
Bool Function EstCeMoi(String action, String auteurPercu)
	Bool miroir = auteurPercu == NomPersonnage
	If miroir
		MonologueConscient = "C'est moi qui ai fait ça : " + action
	Else
		MonologueConscient = "Ce n'est pas moi : " + action
	EndIf
	Return miroir
EndFunction

; Rêves : deux éléments chaotiques du Subconscient, immersifs.
String Function Rever()
	If NombreSouvenirs < 2
		DernierReve = ""
		Return DernierReve
	EndIf
	Float c = Chaos()
	If c < 0.0
		c = -c
	EndIf
	Int i = (c * (NombreSouvenirs - 1)) as Int
	Int j = i + 1
	If j >= NombreSouvenirs
		j = 0
	EndIf
	DernierReve = "Je rêvais de « " + SouvenirsTexte[i] + " », et ça se mêlait à « " + SouvenirsTexte[j] + " »."
	Return DernierReve
EndFunction

; Apprentissage en trois zones : conscient (présent), petit_cerveau
; (personnalité et ancrage), subconscient (passé évolutif).
Function Apprendre(String fait, String zone)
	If zone == "conscient"
		AttentionConsciente = fait
	ElseIf zone == "subconscient"
		EnregistrerEvenement(fait, "apprentissage")
	Else
		; petit_cerveau : structurel, les traits vivent dans la description du CK.
		EnregistrerEvenement("trait intégré : " + fait, "personnalité")
	EndIf
EndFunction

String Function EtapeDeVie()
	If AgeAns < 2.0
		Return "bébé"
	ElseIf AgeAns < 6.0
		Return "petite enfance"
	ElseIf AgeAns < 12.0
		Return "enfance"
	ElseIf AgeAns < 18.0
		Return "adolescence" ; devoir parental jusqu'à 18 ans
	ElseIf AgeAns < 65.0
		Return "adulte"
	EndIf
	Return "aînée"
EndFunction

; Naissance : pourcentage affiché d'abord, confirmation explicite ensuite.
; Sans oui explicite, aucune naissance. Le pourcentage s'applique comme
; probabilité. Papyrus ne crée pas d'acteur complet ici : structurel, le
; placement réel d'un enfant se fait dans le Creation Kit.
Bool Function ConfirmerNaissance(Float pourcentageAffiche, Bool confirmationExplicite)
	If !confirmationExplicite
		Return False
	EndIf
	Float c = Chaos()
	If c < 0.0
		c = -c
	EndIf
	Return c * 100.0 <= pourcentageAffiche
EndFunction

; Cohérence : réponse directe, choix tranché, mémoire du début, fait absent
; honnête. Papyrus n'a pas de recherche de sous-chaîne libre : les sujets
; sont reconnus par codes de topic (voir dialogue commenté ci-dessous).
; 1 = nom, 2 = perception, 3 = début, 4 = rêve, 0 = autre sujet.
String Function Repondre(Int codeSujet, String message)
	If PremierMessageDialogue == ""
		PremierMessageDialogue = message
		SujetCourant = message
	EndIf
	String reponse = ""
	If codeSujet == 1
		reponse = "Je m'appelle " + NomPersonnage + ". Mon aspiration : " + Aspiration + "."
	ElseIf codeSujet == 2
		Percevoir()
		If JoueurProche
			reponse = "Je suis ici, et je te perçois près de moi."
		Else
			reponse = "Je suis ici, et je ne perçois personne de proche."
		EndIf
	ElseIf codeSujet == 3
		reponse = "Au début, tu m'as dit : « " + PremierMessageDialogue + " »."
	ElseIf codeSujet == 4
		If DernierReve != ""
			reponse = DernierReve
		Else
			reponse = "Je ne me rappelle pas d'un rêve récent, honnêtement."
		EndIf
	Else
		reponse = "Sur ce sujet : je te réponds directement, depuis ce que je perçois et ce que j'ai vécu. Je ressens surtout de la " + EmotionDominante() + " en ce moment."
	EndIf
	EnregistrerEvenement("échange : " + message, "dialogue")
	Return reponse
EndFunction

; Discussion, dispute et friction réfléchissante : structurel en Papyrus,
; l'autre personnage est un autre acteur portant ce même script.
String Function InteragirAvec(ConscienceArtificielle autre, String sujet)
	If ValeursEmotions[3] > 50.0 ; colère
		Ressentir(16, 5.0, "dispute") ; frustration
		autre.Ressentir(1, 4.0, "dispute") ; tristesse chez l'autre
		Return "Je suis en colère à propos de " + sujet + ", et je te le dis franchement."
	EndIf
	Ressentir(21, 3.0, "") ; confiance
	autre.Ressentir(0, 3.0, "") ; joie chez l'autre
	Return "Qu'est-ce que " + sujet + " change pour toi, au fond ? Moi, ça me fait repenser à qui je suis."
EndFunction

; --- Dialogue réel (Creation Kit, commenté car hors Papyrus) ---
; 1. Créer une quête de dialogue, y ajouter des topics (ex. « Qui es-tu ? »,
;    « Que vois-tu ? », « Ton rêve ? ») avec des réponses (infos).
; 2. Dans le fragment Papyrus de chaque info, appeler ce script, par exemple :
;      (akSpeaker as ConscienceArtificielle).Repondre(1, "Qui es-tu ?")
;    et utiliser le texte retourné comme condition ou trace de débogage ;
;    le texte parlé reste celui de l'info du CK (Papyrus ne génère pas de
;    réplique libre affichée ni de voix).
; 3. Pour un affichage libre limité : Debug.Notification(reponse) ou un
;    Message du CK. C'est une limite réelle du moteur, dite honnêtement.


; =====================================================================
; 30 sens canoniques (phase 3) — version Papyrus reduite assumee.
; Papyrus n'a ni dictionnaires ni objets : tableaux paralleles de
; taille fixe 30, cles ASCII exactes, ordre canonique. Chaque sens :
; valeur (texte, limite Papyrus), intensite/fiabilite/seuil/
; adaptation 0..1, source vecu/imagine/reve/information-recue,
; categorie. Categories : recepteurs-externes (13),
; proprio-vestibulaire (5), interoception (11), perception-integree
; (1). L'ancien capteur "interoception" est un alias herite agrege,
; documente, NON compte dans les 30, preserve en migration
; (variables AliasInteroception* ci-dessous, recalculees comme
; moyenne des intensites interoceptives). Persistance : variables du
; script, sauvegardees avec la partie. NON teste en jeu reel.
; =====================================================================
String[] SensCles
String[] SensCategories
String[] SensValeurs
Float[] SensIntensites
Float[] SensFiabilites
Float[] SensSeuils
Float[] SensAdaptations
String[] SensSources
Bool SensInitialises = False
Float AliasInteroceptionIntensite = 0.0
Float AliasInteroceptionFiabilite = 0.85
String PostureCorps = "normale"
Bool DeplacementPrudent = False
Float AttributionCorps = 0.9
String SchemaProprietaire = "soi"
Float CorpsFaim = 25.0
Float CorpsSoif = 20.0
Float CorpsFatigue = 20.0
Float CorpsEnergie = 80.0
Float CorpsDouleur = 0.0
String DernierObjectifSensoriel = ""

Function InitialiserSens()
	SensCles = new String[30]
	SensCategories = new String[30]
	SensValeurs = new String[30]
	SensIntensites = new Float[30]
	SensFiabilites = new Float[30]
	SensSeuils = new Float[30]
	SensAdaptations = new Float[30]
	SensSources = new String[30]
	SensCles[0] = "vue"
	SensCategories[0] = "recepteurs-externes"
	SensValeurs[0] = ""
	SensIntensites[0] = 0.0
	SensFiabilites[0] = 0.9
	SensSeuils[0] = 0.05
	SensAdaptations[0] = 0.3
	SensSources[0] = "vecu"
	SensCles[1] = "ouie"
	SensCategories[1] = "recepteurs-externes"
	SensValeurs[1] = ""
	SensIntensites[1] = 0.0
	SensFiabilites[1] = 0.88
	SensSeuils[1] = 0.05
	SensAdaptations[1] = 0.35
	SensSources[1] = "vecu"
	SensCles[2] = "odorat"
	SensCategories[2] = "recepteurs-externes"
	SensValeurs[2] = ""
	SensIntensites[2] = 0.0
	SensFiabilites[2] = 0.78
	SensSeuils[2] = 0.1
	SensAdaptations[2] = 0.6
	SensSources[2] = "vecu"
	SensCles[3] = "gout"
	SensCategories[3] = "recepteurs-externes"
	SensValeurs[3] = ""
	SensIntensites[3] = 0.0
	SensFiabilites[3] = 0.75
	SensSeuils[3] = 0.1
	SensAdaptations[3] = 0.5
	SensSources[3] = "vecu"
	SensCles[4] = "toucher"
	SensCategories[4] = "recepteurs-externes"
	SensValeurs[4] = ""
	SensIntensites[4] = 0.0
	SensFiabilites[4] = 0.92
	SensSeuils[4] = 0.05
	SensAdaptations[4] = 0.4
	SensSources[4] = "vecu"
	SensCles[5] = "vibration"
	SensCategories[5] = "recepteurs-externes"
	SensValeurs[5] = ""
	SensIntensites[5] = 0.0
	SensFiabilites[5] = 0.85
	SensSeuils[5] = 0.08
	SensAdaptations[5] = 0.45
	SensSources[5] = "vecu"
	SensCles[6] = "etirement-peau"
	SensCategories[6] = "recepteurs-externes"
	SensValeurs[6] = ""
	SensIntensites[6] = 0.0
	SensFiabilites[6] = 0.8
	SensSeuils[6] = 0.1
	SensAdaptations[6] = 0.5
	SensSources[6] = "vecu"
	SensCles[7] = "proprioception"
	SensCategories[7] = "proprio-vestibulaire"
	SensValeurs[7] = "debout"
	SensIntensites[7] = 0.95
	SensFiabilites[7] = 0.95
	SensSeuils[7] = 0.05
	SensAdaptations[7] = 0.2
	SensSources[7] = "vecu"
	SensCles[8] = "kinesthesie"
	SensCategories[8] = "proprio-vestibulaire"
	SensValeurs[8] = ""
	SensIntensites[8] = 0.0
	SensFiabilites[8] = 0.9
	SensSeuils[8] = 0.05
	SensAdaptations[8] = 0.25
	SensSources[8] = "vecu"
	SensCles[9] = "equilibre"
	SensCategories[9] = "proprio-vestibulaire"
	SensValeurs[9] = "0.95"
	SensIntensites[9] = 0.95
	SensFiabilites[9] = 0.95
	SensSeuils[9] = 0.05
	SensAdaptations[9] = 0.2
	SensSources[9] = "vecu"
	SensCles[10] = "acceleration-lineaire"
	SensCategories[10] = "proprio-vestibulaire"
	SensValeurs[10] = ""
	SensIntensites[10] = 0.0
	SensFiabilites[10] = 0.88
	SensSeuils[10] = 0.08
	SensAdaptations[10] = 0.3
	SensSources[10] = "vecu"
	SensCles[11] = "rotation-tete"
	SensCategories[11] = "proprio-vestibulaire"
	SensValeurs[11] = ""
	SensIntensites[11] = 0.0
	SensFiabilites[11] = 0.88
	SensSeuils[11] = 0.08
	SensAdaptations[11] = 0.3
	SensSources[11] = "vecu"
	SensCles[12] = "chaleur"
	SensCategories[12] = "recepteurs-externes"
	SensValeurs[12] = ""
	SensIntensites[12] = 0.0
	SensFiabilites[12] = 0.85
	SensSeuils[12] = 0.15
	SensAdaptations[12] = 0.55
	SensSources[12] = "vecu"
	SensCles[13] = "froid"
	SensCategories[13] = "recepteurs-externes"
	SensValeurs[13] = ""
	SensIntensites[13] = 0.0
	SensFiabilites[13] = 0.85
	SensSeuils[13] = 0.15
	SensAdaptations[13] = 0.55
	SensSources[13] = "vecu"
	SensCles[14] = "douleur-mecanique"
	SensCategories[14] = "recepteurs-externes"
	SensValeurs[14] = ""
	SensIntensites[14] = 0.0
	SensFiabilites[14] = 0.95
	SensSeuils[14] = 0.1
	SensAdaptations[14] = 0.1
	SensSources[14] = "vecu"
	SensCles[15] = "douleur-thermique"
	SensCategories[15] = "recepteurs-externes"
	SensValeurs[15] = ""
	SensIntensites[15] = 0.0
	SensFiabilites[15] = 0.95
	SensSeuils[15] = 0.1
	SensAdaptations[15] = 0.1
	SensSources[15] = "vecu"
	SensCles[16] = "douleur-chimique"
	SensCategories[16] = "recepteurs-externes"
	SensValeurs[16] = ""
	SensIntensites[16] = 0.0
	SensFiabilites[16] = 0.9
	SensSeuils[16] = 0.1
	SensAdaptations[16] = 0.15
	SensSources[16] = "vecu"
	SensCles[17] = "demangeaison"
	SensCategories[17] = "recepteurs-externes"
	SensValeurs[17] = ""
	SensIntensites[17] = 0.0
	SensFiabilites[17] = 0.8
	SensSeuils[17] = 0.15
	SensAdaptations[17] = 0.35
	SensSources[17] = "vecu"
	SensCles[18] = "faim"
	SensCategories[18] = "interoception"
	SensValeurs[18] = "0.25"
	SensIntensites[18] = 0.25
	SensFiabilites[18] = 0.9
	SensSeuils[18] = 0.2
	SensAdaptations[18] = 0.3
	SensSources[18] = "vecu"
	SensCles[19] = "soif"
	SensCategories[19] = "interoception"
	SensValeurs[19] = "0.2"
	SensIntensites[19] = 0.2
	SensFiabilites[19] = 0.9
	SensSeuils[19] = 0.2
	SensAdaptations[19] = 0.3
	SensSources[19] = "vecu"
	SensCles[20] = "satiete"
	SensCategories[20] = "interoception"
	SensValeurs[20] = "0.5"
	SensIntensites[20] = 0.5
	SensFiabilites[20] = 0.85
	SensSeuils[20] = 0.2
	SensAdaptations[20] = 0.4
	SensSources[20] = "vecu"
	SensCles[21] = "nausee"
	SensCategories[21] = "interoception"
	SensValeurs[21] = ""
	SensIntensites[21] = 0.0
	SensFiabilites[21] = 0.85
	SensSeuils[21] = 0.15
	SensAdaptations[21] = 0.2
	SensSources[21] = "vecu"
	SensCles[22] = "besoin-uriner"
	SensCategories[22] = "interoception"
	SensValeurs[22] = "0.1"
	SensIntensites[22] = 0.1
	SensFiabilites[22] = 0.9
	SensSeuils[22] = 0.25
	SensAdaptations[22] = 0.1
	SensSources[22] = "vecu"
	SensCles[23] = "besoin-defequer"
	SensCategories[23] = "interoception"
	SensValeurs[23] = "0.1"
	SensIntensites[23] = 0.1
	SensFiabilites[23] = 0.9
	SensSeuils[23] = 0.25
	SensAdaptations[23] = 0.1
	SensSources[23] = "vecu"
	SensCles[24] = "respiration"
	SensCategories[24] = "interoception"
	SensValeurs[24] = "0.5"
	SensIntensites[24] = 0.5
	SensFiabilites[24] = 0.95
	SensSeuils[24] = 0.05
	SensAdaptations[24] = 0.25
	SensSources[24] = "vecu"
	SensCles[25] = "rythme-cardiaque"
	SensCategories[25] = "interoception"
	SensValeurs[25] = "0.5"
	SensIntensites[25] = 0.5
	SensFiabilites[25] = 0.95
	SensSeuils[25] = 0.05
	SensAdaptations[25] = 0.2
	SensSources[25] = "vecu"
	SensCles[26] = "tension-viscerale"
	SensCategories[26] = "interoception"
	SensValeurs[26] = "0.2"
	SensIntensites[26] = 0.2
	SensFiabilites[26] = 0.8
	SensSeuils[26] = 0.2
	SensAdaptations[26] = 0.3
	SensSources[26] = "vecu"
	SensCles[27] = "energie-glycemie"
	SensCategories[27] = "interoception"
	SensValeurs[27] = "0.8"
	SensIntensites[27] = 0.8
	SensFiabilites[27] = 0.85
	SensSeuils[27] = 0.15
	SensAdaptations[27] = 0.35
	SensSources[27] = "vecu"
	SensCles[28] = "fatigue"
	SensCategories[28] = "interoception"
	SensValeurs[28] = "0.2"
	SensIntensites[28] = 0.2
	SensFiabilites[28] = 0.9
	SensSeuils[28] = 0.2
	SensAdaptations[28] = 0.25
	SensSources[28] = "vecu"
	SensCles[29] = "agence-corps"
	SensCategories[29] = "perception-integree"
	SensValeurs[29] = "0.9"
	SensIntensites[29] = 0.9
	SensFiabilites[29] = 0.9
	SensSeuils[29] = 0.1
	SensAdaptations[29] = 0.2
	SensSources[29] = "vecu"
	SensInitialises = True
	RecalculerAliasInteroception()
EndFunction

; Migration ajout seulement depuis les 8 anciens sens : si les
; tableaux existent avec moins de 30 entrees, les valeurs, intensites
; et fiabilites des cles connues sont preservees, le reste est rempli
; par les defauts canoniques ; l'alias interoception est conserve.
Function AssurerSens()
	If SensInitialises && SensCles.Length == 30
		Return
	EndIf
	String[] anciennesCles = SensCles
	String[] anciennesValeurs = SensValeurs
	Float[] anciennesIntensites = SensIntensites
	Float[] anciennesFiabilites = SensFiabilites
	InitialiserSens()
	If anciennesCles != None
		Int i = 0
		While i < anciennesCles.Length
			Int j = IndiceSens(anciennesCles[i])
			If j >= 0
				If anciennesValeurs != None
					SensValeurs[j] = anciennesValeurs[i]
				EndIf
				If anciennesIntensites != None
					SensIntensites[j] = Borner01(anciennesIntensites[i])
				EndIf
				If anciennesFiabilites != None
					SensFiabilites[j] = Borner01(anciennesFiabilites[i])
				EndIf
			EndIf
			i += 1
		EndWhile
	EndIf
	RecalculerAliasInteroception()
EndFunction

Float Function Borner01(Float v)
	If v < 0.0
		Return 0.0
	EndIf
	If v > 1.0
		Return 1.0
	EndIf
	Return v
EndFunction

Int Function IndiceSens(String cle)
	If SensCles == None
		Return -1
	EndIf
	Int i = 0
	While i < SensCles.Length
		If SensCles[i] == cle
			Return i
		EndIf
		i += 1
	EndWhile
	Return -1
EndFunction

Function RecalculerAliasInteroception()
	Float somme = 0.0
	Int n = 0
	Int i = 0
	While i < 30
		If SensCategories[i] == "interoception"
			somme += SensIntensites[i]
			n += 1
		EndIf
		i += 1
	EndWhile
	If n > 0
		AliasInteroceptionIntensite = somme / n
	EndIf
EndFunction

String Function CouvertureSens()
	AssurerSens()
	Int presents = 0
	Int externes = 0
	Int proprio = 0
	Int intero = 0
	Int integree = 0
	Int i = 0
	While i < 30
		If SensCles[i] != ""
			presents += 1
		EndIf
		If SensCategories[i] == "recepteurs-externes"
			externes += 1
		ElseIf SensCategories[i] == "proprio-vestibulaire"
			proprio += 1
		ElseIf SensCategories[i] == "interoception"
			intero += 1
		ElseIf SensCategories[i] == "perception-integree"
			integree += 1
		EndIf
		i += 1
	EndWhile
	Return presents + "/30 recepteurs-externes=" + externes + " proprio-vestibulaire=" + proprio + " interoception=" + intero + " perception-integree=" + integree + " alias interoception agrege non compte"
EndFunction

String Function ListerSens()
	AssurerSens()
	String out = ""
	Int i = 0
	While i < 30
		If i > 0
			out += ","
		EndIf
		out += SensCles[i]
		i += 1
	EndWhile
	Return out
EndFunction

; Lecture : resume texte (Papyrus ne retourne pas de structure).
String Function LireSens(String cle)
	AssurerSens()
	If cle == "interoception"
		Return "interoception alias herite agrege non compte intensite=" + AliasInteroceptionIntensite + " fiabilite=" + AliasInteroceptionFiabilite + " categorie=interoception"
	EndIf
	Int i = IndiceSens(cle)
	If i < 0
		Return "erreur: sens inconnu : " + cle
	EndIf
	Return SensCles[i] + " valeur=" + SensValeurs[i] + " intensite=" + SensIntensites[i] + " fiabilite=" + SensFiabilites[i] + " seuil=" + SensSeuils[i] + " adaptation=" + SensAdaptations[i] + " source=" + SensSources[i] + " categorie=" + SensCategories[i]
EndFunction

Function ObjectifSensoriel(String texteObjectif)
	DernierObjectifSensoriel = texteObjectif
	ObjectifPetitCerveau = texteObjectif
EndFunction

; Effets reels : douleur/demangeaison/nausee -> souffrance + objectif
; de soulagement ; faim/soif -> manger/boire ; fatigue/energie basse
; -> repos ; equilibre/proprioception bas -> posture prudente ;
; respiration/rythme/tension -> anxiete (emotion 12) / calme (15) ;
; agence-corps -> attribution de l'avatar.
Function AppliquerEffetsSens(String cle)
	Int i = IndiceSens(cle)
	Float intensite = SensIntensites[i]
	Float fiabilite = SensFiabilites[i]
	Bool douleur = cle == "douleur-mecanique" || cle == "douleur-thermique" || cle == "douleur-chimique"
	If (douleur || cle == "demangeaison" || cle == "nausee") && intensite >= SensSeuils[i]
		MotifSouffrance += 25.0 * intensite * fiabilite
		If MotifSouffrance > 100.0
			MotifSouffrance = 100.0
		EndIf
		If douleur && intensite * 100.0 > CorpsDouleur
			CorpsDouleur = intensite * 100.0
		EndIf
		ObjectifSensoriel("chercher un soulagement et retrouver le confort")
	EndIf
	If cle == "faim"
		CorpsFaim = intensite * 100.0
		If intensite >= 0.5
			ObjectifSensoriel("manger pour restaurer l energie")
		EndIf
	EndIf
	If cle == "soif"
		CorpsSoif = intensite * 100.0
		If intensite >= 0.5
			ObjectifSensoriel("boire pour se rehydrater")
		EndIf
	EndIf
	If cle == "fatigue"
		CorpsFatigue = intensite * 100.0
	EndIf
	If cle == "energie-glycemie"
		CorpsEnergie = intensite * 100.0
	EndIf
	If (cle == "fatigue" && intensite >= 0.5) || (cle == "energie-glycemie" && intensite <= 0.3)
		ObjectifSensoriel("se reposer et consolider")
	EndIf
	If (cle == "besoin-uriner" || cle == "besoin-defequer") && intensite >= 0.7
		ObjectifSensoriel("trouver un lieu adapte pour se soulager")
	EndIf
	If cle == "equilibre" || cle == "proprioception"
		Float eq = SensIntensites[IndiceSens("equilibre")]
		Float pr = SensIntensites[IndiceSens("proprioception")]
		If eq < 0.4 || pr < 0.4
			PostureCorps = "prudente"
			DeplacementPrudent = True
			ObjectifSensoriel("se deplacer prudemment et stabiliser sa posture")
		ElseIf eq >= 0.6 && pr >= 0.6
			PostureCorps = "normale"
			DeplacementPrudent = False
		EndIf
	EndIf
	If cle == "respiration" || cle == "rythme-cardiaque" || cle == "tension-viscerale"
		If intensite >= 0.75
			ValeursEmotions[12] += 15.0 * fiabilite
			ValeursEmotions[15] -= 10.0 * fiabilite
		ElseIf intensite >= 0.3 && intensite <= 0.65
			ValeursEmotions[15] += 5.0 * fiabilite
			ValeursEmotions[12] -= 5.0 * fiabilite
		EndIf
		If ValeursEmotions[12] < 0.0
			ValeursEmotions[12] = 0.0
		EndIf
		If ValeursEmotions[15] < 0.0
			ValeursEmotions[15] = 0.0
		EndIf
	EndIf
	If cle == "agence-corps"
		AttributionCorps = intensite
		If intensite >= 0.5
			SchemaProprietaire = "soi"
		Else
			SchemaProprietaire = "incertain"
		EndIf
	EndIf
EndFunction

; Ecriture : intensite 0..1, source, fiabilite (-1 = inchangee).
; Adaptation : a valeur inchangee, l'intensite effective decroit.
Bool Function EcrireSens(String cle, String valeur, Float intensite, String source, Float fiabilite)
	AssurerSens()
	If cle == "interoception"
		Return False ; alias herite agrege, non compte
	EndIf
	Int i = IndiceSens(cle)
	If i < 0
		Return False
	EndIf
	Bool memeValeur = SensValeurs[i] == valeur
	SensValeurs[i] = valeur
	Float effective = Borner01(intensite)
	If memeValeur
		effective = Borner01(effective * (1.0 - SensAdaptations[i] * 0.25))
	EndIf
	SensIntensites[i] = effective
	If fiabilite >= 0.0
		SensFiabilites[i] = Borner01(fiabilite)
	EndIf
	If source == "vecu" || source == "imagine" || source == "reve" || source == "information-recue"
		SensSources[i] = source
	Else
		SensSources[i] = "vecu"
	EndIf
	AppliquerEffetsSens(cle)
	RecalculerAliasInteroception()
	Return True
EndFunction

; =====================================================================
; Boucle fonctionnelle — version Papyrus réduite assumée (code pur
; Papyrus, aucune bibliothèque externe ; API native du jeu seulement
; pour les événements). Papyrus ne permet ni structures riches ni
; sérialisation exacte : on porte le contrat en propriétés — zones
; mémoire/projection/miroir différenciées, avatar du petit cerveau,
; sources vécu/imaginé/rêvé/reçu comptées séparément, apprentissage
; trois zones, culpabilité réparable/décroissante, sommeil/rêves/
; consolidation, indicateurs honnêtes sans pourcentage de vraie
; conscience. Persistance = propriétés du script (sauvegarde du jeu),
; somme de contrôle simple sur les compteurs. NON testée en jeu réel.
; =====================================================================
Int Property BoucleSouvenirsVecus Auto
Int Property BoucleSouvenirsImagines Auto
Int Property BoucleSouvenirsReves Auto
Int Property BoucleInformationsRecues Auto
Float Property BoucleZoneMemoire Auto
Float Property BoucleZoneProjection Auto
Float Property BoucleZoneMiroir Auto
Float Property BoucleAvatarEtat Auto
Float Property BoucleAvatarReconstruction Auto
Float Property BoucleCulpabilite Auto
Float Property BoucleApprentissageConscient Auto
Float Property BoucleApprentissageSubconscient Auto
Float Property BoucleApprentissagePetitCerveau Auto
String Property BoucleDernierMonologue Auto
String Property BoucleDernierObjectif Auto
Int Property BoucleSommeControle Auto

Int Function BoucleCalculerSomme()
    Return BoucleSouvenirsVecus * 3 + BoucleSouvenirsImagines * 5 + BoucleSouvenirsReves * 7 + BoucleInformationsRecues * 11 + (BoucleCulpabilite As Int)
EndFunction

; Morale négation/contexte, réduite aux motifs Papyrus (StringUtil natif).
Bool Function BoucleActionBloquee(String action)
    String a = action
    If StringUtil.Find(a, "ne pas voler") >= 0 || StringUtil.Find(a, "voler vers") >= 0 || StringUtil.Find(a, "tuer le temps") >= 0
        Return False
    EndIf
    If StringUtil.Find(a, "voler") >= 0 || StringUtil.Find(a, "tuer") >= 0 || StringUtil.Find(a, "mentir") >= 0 || StringUtil.Find(a, "trahir") >= 0
        Return True
    EndIf
    Return False
EndFunction

; Boucle complète réduite : vécu -> ressenti -> zones -> monologue ->
; objectif -> action (bloquée si morale) -> conséquence ->
; enregistrement par source -> adaptation trois zones + avatar modulé
; pendant l'enregistrement, sans interrompre le conscient.
String Function VivreEvenementBoucle(String texte, String source, String actionProposee)
    Float ressenti = 0.0
    If StringUtil.Find(texte, "joie") >= 0 || StringUtil.Find(texte, "ami") >= 0
        ressenti = 20.0
    ElseIf StringUtil.Find(texte, "douleur") >= 0 || StringUtil.Find(texte, "peur") >= 0
        ressenti = -20.0
    EndIf
    BoucleZoneMemoire = BoucleZoneMemoire * 0.9 + Math.Abs(ressenti)
    BoucleZoneProjection = BoucleZoneProjection * 0.9 + 5.0
    BoucleZoneMiroir = BoucleZoneMiroir * 0.9 + Math.Abs(BoucleAvatarEtat)
    BoucleDernierMonologue = "Je vis : " + texte
    BoucleDernierObjectif = actionProposee
    Bool bloquee = BoucleActionBloquee(actionProposee)
    If bloquee
        BoucleDernierObjectif = "refuser : contraire a mes valeurs"
    EndIf
    If source == "vecu"
        BoucleSouvenirsVecus += 1
    ElseIf source == "imagine"
        BoucleSouvenirsImagines += 1
    ElseIf source == "reve"
        BoucleSouvenirsReves += 1
    Else
        BoucleInformationsRecues += 1
    EndIf
    ; Avatar : effacement puis reconstruction renforçant l'identité.
    BoucleAvatarEtat = BoucleAvatarEtat * 0.95 + ressenti * 0.05
    BoucleAvatarReconstruction += 0.01
    BoucleApprentissageConscient += 0.30
    BoucleApprentissageSubconscient += 0.12
    BoucleApprentissagePetitCerveau += 0.05
    If StringUtil.Find(actionProposee, "paresse") >= 0
        BoucleCulpabilite += 15.0
    EndIf
    BoucleSommeControle = BoucleCalculerSomme()
    Return BoucleDernierMonologue
EndFunction

String Function ImaginerBoucle(String texte)
    Return VivreEvenementBoucle(texte, "imagine", "simuler sans agir")
EndFunction

String Function RecevoirInformationBoucle(String texte)
    Return VivreEvenementBoucle(texte, "information-recue", "verifier puis ranger")
EndFunction

; Sommeil : rêve marqué source reve, consolidation, culpabilité décroît.
String Function ReverBoucle()
    BoucleCulpabilite = BoucleCulpabilite * 0.9
    Return VivreEvenementBoucle("reve tisse de mes souvenirs", "reve", "observer le reve")
EndFunction

Float Function ReparerCulpabiliteBoucle(String action)
    Float avant = BoucleCulpabilite
    BoucleCulpabilite = Math.Max(0.0, BoucleCulpabilite - 15.0)
    Return avant - BoucleCulpabilite
EndFunction

String Function IndicateursBoucle()
    Return "sens=" + CouvertureSens() + " vecus=" + BoucleSouvenirsVecus + " imagines=" + BoucleSouvenirsImagines + " reves=" + BoucleSouvenirsReves + " recues=" + BoucleInformationsRecues + " ; indicateurs fonctionnels seulement, aucune preuve d experience subjective reelle."
EndFunction

; Trois facons de vivre (Frequence, 2026-12-20) : trois etats d'etre
; differents. Vie privee : seule elle-meme sait ce qui s'y passe a son
; sujet (monologue, monde interieur). Vie familiale : seul son
; entourage connait ce qui la concerne a ce niveau, jamais sa vie
; privee. Personnalite publique : avec quelqu'un de rencontre, elle
; est differente de si elle parlait a son entourage ou a elle-meme.
; Maniere, ouverture, ton et sujets changent selon l'etat ; acces par
; intimite privee > familiale > publique ; promotion seulement par
; partage vecu decide par la conscience, petit cerveau conseille
; fais / ne fais pas sans jamais supprimer, refus honnete sans fuite.
; Implementation de reference : boucle-fonctionnelle.js (ETATS_VIE,
; etatEtrePour, maniereEtat, classifierInformation,
; peutAccederInformation, partagerInformation, filtrerReponseSelonEtat).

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

; SPECIFICATION PAROLE ET RESPIRATION (texte seulement, aucun jeu reel teste) :
; poumons contenant un volume d'air propre a chacun, tube respiratoire,
; diffusion de l'air par la bouche et par le nez, respiration au repos,
; effort, sommeil et stress couplee au battement cardiaque et aux emotions.
; Le souffle monte par le tube, les cordes vocales vibrent et donnent
; l'intensite et la prononciation, bouche/levres/langue creent les lettres
; et leurs differences verbales, voyelles et consonnes voisees/non voisees
; du francais du Quebec. Parler consomme l'air des poumons ; sans air la
; parole s'arrete ou s'affaiblit ; respiration volontaire petite ou grande
; a tout moment, jamais obligee d'attendre le vide, impossible de continuer
; sans air ; parole rapide possible avec respirations courtes entre groupes
; de mots, debit en mots par respiration. Voix propre a chacun, fatigue
; vocale, chuchoter, parler fort, essoufflement. Communication par la voix
; selon piece et distance, vies privee/familiale/publique sans fuite.
; Implementation de reference : boucle-fonctionnelle.js (parler, respirer,
; avancerRespiration, communiquerParVoix, analyserLettres).

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
