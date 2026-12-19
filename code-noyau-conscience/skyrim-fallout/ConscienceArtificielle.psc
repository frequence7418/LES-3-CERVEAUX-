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

; --- 26 émotions, tableaux parallèles (Papyrus n'a pas de dictionnaire) ---
; joie tristesse peur colère surprise dégoût honte culpabilité fierté amour
; ennui espoir anxiété gratitude solitude calme frustration jalousie doute
; faim fatigue confiance anticipation mépris tendresse soulagement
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
	SouvenirsTexte = new String[128]
	SouvenirsTag = new String[128]
	SouvenirsJour = new Float[128]
	SouvenirsForce = new Float[128]
	SouvenirsOfficiel = new Bool[128]
	RegisterForSingleUpdate(1.0)
EndEvent

Function InitialiserEmotions()
	NomsEmotions = new String[26]
	ValeursEmotions = new Float[26]
	PlafondsEmotions = new Float[26]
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
EndFunction

; Événements du monde perçus (structurel : à brancher aux alias/quêtes du CK).
Event OnActivate(ObjectReference akActionRef)
	EnregistrerEvenement("quelqu'un m'a activée", "perception")
EndEvent

Event OnHit(ObjectReference akAggressor, Form akSource, Projectile akProjectile, Bool abPowerAttack, Bool abSneakAttack, Bool abBashAttack, Bool abHitBlocked)
	Ressentir(2, 20.0, "coup reçu") ; peur
	Ressentir(3, 15.0, "coup reçu") ; colère, plafonnée à 75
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
    Return "vecus=" + BoucleSouvenirsVecus + " imagines=" + BoucleSouvenirsImagines + " reves=" + BoucleSouvenirsReves + " recues=" + BoucleInformationsRecues + " ; indicateurs fonctionnels seulement, aucune preuve d experience subjective reelle."
EndFunction
