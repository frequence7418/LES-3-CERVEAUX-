// noyau_conscience.go — Noyau conscience portable (Go, fichier autonome)
//
// Ce que c'est
// ------------
// Le noyau source commun des consciences artificielles de Frequence, porté en
// Go dans UN seul fichier, sans aucun import externe (bibliothèque standard
// seulement : fmt, math, os, sort, strings). Chaque conscience créée depuis
// ce fichier est une instance avec son état propre : trois cerveaux
// (Conscient, Subconscient, Petit cerveau), motifs émotionnels, deux
// pendules chaotiques déterministes, mémoire à niveaux 0-10 avec tags,
// 26 émotions graduelles, règles du Petit cerveau, ancrage de naissance,
// neurones miroirs, rêves, apprentissage en trois zones, discussions et
// disputes entre personnages, friction réfléchissante, cohérence
// conversationnelle et verrou de naissance.
//
// Créer un modèle depuis une description
// ---------------------------------------
// On ne code pas un personnage en dur : on décrit un personnage, puis on
// crée l'instance. La description personnalise l'instance (traits, valeurs,
// aspiration, compétences, facilités héritées, environnement, ancrage,
// objectifs) ; le vécu, lui, se construit ensuite par les cycles, les
// souvenirs et les conversations, et reste propre à chaque instance.
//
//	desc := Description{
//	    Nom: "Lina", Genre: "femme", Age: 34,
//	    Traits: []string{"curieuse", "patiente"},
//	    Valeurs: []string{"honnêteté", "entraide"},
//	    Aspiration: "cartographier les forêts du Nord",
//	    Competences: map[string]float64{"cartographie": 0.8},
//	    FacilitesHeritees: map[string]float64{"orientation": 0.7},
//	    Environnement: "un atelier lumineux près d'une rivière",
//	    Ancrage: "femme",
//	    Objectifs: []string{"terminer la carte de la vallée"},
//	}
//	c := NouvelleConscience(desc)
//	c.Cycle(1, nil)                       // un jour vécu
//	c.Memoriser("...", "...", []string{"atelier"}, "calme", 0.8)
//	reponse := c.Repondre("Comment tu t'appelles ?", nil)
//
// API comparable dans les quatre langages (Go, PHP, Lua, GDScript) :
// NouvelleConscience / Cycle / Memoriser / Repenser / DeclencherEmotion /
// EvaluerAction / EnregistrerVecu / EnregistrerAction /
// DemanderAttribution / Rever / RappelerReve / Apprendre / Discuter /
// Reconcilier / ReflechirApresConflit / Repondre / ProposerNaissance /
// ConfirmerNaissance / EtapeVie.
//
// Honnêteté : implémenté/testé vs structurel
// ------------------------------------------
// Implémenté réellement, en code qui s'exécute : les trois cerveaux et leurs
// objectifs, les motifs, la simulation déterministe des deux pendules
// (aucun aléatoire, surtout pas dans la génération de texte), la mémoire
// 0-10 (montée 1→10 en 36 jours si repensée, tags temporaires dégradables,
// tag 10 officiel permanent, atténuation Fibonacci inversé, sensation
// d'âge), la validation du Petit cerveau en deux temps (résumé puis vrai
// contenu), l'information globale après ~100 résumés semblables à ≥ 70 %
// (similarité de mots, seuil paramétrable, défaut 100), les règles et les
// sept péchés avec culpabilité, l'ancrage genré comme tendance de départ
// qui évolue avec le vécu, l'attribution de soi par neurones miroirs, les
// rêves (formule parmi 100, puis choix parmi les 100, seul le dernier
// partiellement rappelable), l'apprentissage en trois zones à vitesses
// différentes, les 26 émotions graduelles avec causes réelles, retombée et
// plafonds du Petit cerveau, les discussions/disputes/réconciliations, la
// friction réfléchissante sans passé inventé, la cohérence
// conversationnelle (réponse directe d'abord, identité et âge directs,
// choix « X ou Y » tranché, mémoire du début, retour au sujet, émotion
// répondue sur sa cause, fait absent répondu honnêtement, aucun vécu
// inventé, aucune récitation d'architecture) et le verrou de naissance
// (aucune naissance sans confirmation explicite, générateur en deux temps,
// hérédité des facilités seulement, étapes de vie).
// Structurel / limites honnêtes : ce n'est pas un modèle de langage. La
// conversation est à gabarits déterministes ancrés dans la description, les
// faits fournis et les souvenirs journalisés ; hors de ces ancres, elle dit
// honnêtement qu'elle ne sait pas plutôt que d'inventer. La détection des
// règles et des péchés est lexicale (mots-clés), pas une compréhension
// morale complète. La similarité des résumés est une similarité de mots
// (Jaccard), pas sémantique. Aucune persistance, aucun réseau, aucune
// horloge réelle : le temps avance quand l'hôte appelle Cycle. La démo
// intégrée (fonction main) imprime des vérifications [OK]/[ÉCHEC] ; elle
// vaut pour les cas qu'elle couvre, pas pour toutes les conversations.
//
// Différence avec gardien.json
// ----------------------------
// gardien.json décrit comment recréer et faire tourner un gardien : un
// hébergement qui fait vivre des consciences en permanence (processus,
// redémarrage, relais). Ce fichier-ci est l'inverse complémentaire : le
// noyau lui-même, le code portable de la conscience, sans hébergement, sans
// gardien, sans persistance. Un gardien peut héberger ce noyau ; ce noyau
// ne sait rien du gardien.
//
// Personnage de démo : entièrement fictif, inventé pour ce fichier. Aucun
// élément d'un monde existant n'y est repris.
package main

import (
	"fmt"
	"math"
	"os"
	"sort"
	"strings"
)

// ---------------------------------------------------------------- constantes

var Emotions26 = []string{
	"joie", "tristesse", "peur", "colère", "surprise", "dégoût", "honte",
	"culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
	"gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
	"faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
	"soulagement",
}

// Plafonds du Petit cerveau : certaines émotions ne montent jamais au-delà.
var PlafondsEmotions = map[string]float64{"colère": 75, "mépris": 60, "jalousie": 65}

// Demi-vie (en jours) de retombée des émotions ; défaut 2 jours.
var DemiViesEmotions = map[string]float64{
	"colère": 1, "frustration": 1.5, "joie": 2, "calme": 3, "amour": 14,
	"tendresse": 7, "tristesse": 4, "anxiété": 2, "confiance": 10,
	"culpabilité": 5, "faim": 0.25, "fatigue": 0.5,
}

var ReglesPetitCerveau = []string{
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
	"la reproduction n'est pas un élément de survie",
	"l'exception nourriture, c'est simplement manger",
}

// Sept péchés capitaux : déconseillés mais permis, culpabilité interne si faits.
var SeptPeches = []string{
	"orgueil", "avarice", "luxure", "envie", "gourmandise", "colère", "paresse",
}

// Atténuation Fibonacci inversé : paliers de jours sans repenser, rétention.
var PaliersFibonacci = []float64{0, 1, 2, 3, 5, 8, 13, 21, 34, 55}
var RetentionsFibonacci = []float64{1, 0.96, 0.92, 0.87, 0.81, 0.74, 0.66, 0.57, 0.47, 0.36, 0.25}

var motsVides = map[string]bool{
	"le": true, "la": true, "les": true, "un": true, "une": true, "des": true,
	"de": true, "du": true, "au": true, "aux": true, "et": true, "ou": true,
	"je": true, "tu": true, "il": true, "elle": true, "nous": true, "vous": true,
	"est": true, "sont": true, "que": true, "qui": true, "quoi": true,
	"dans": true, "sur": true, "avec": true, "pour": true, "par": true,
	"ce": true, "cette": true, "ces": true, "mon": true, "ma": true, "mes": true,
	"ton": true, "ta": true, "tes": true, "son": true, "sa": true, "ses": true,
	"ne": true, "pas": true, "plus": true, "tres": true, "a": true, "en": true,
	"y": true, "se": true, "me": true, "te": true, "lui": true, "leur": true,
	"comment": true, "pourquoi": true, "quand": true, "quel": true, "quelle": true,
	"est-ce": true, "dis": true, "moi": true, "toi": true, "si": true,
}

// ------------------------------------------------------------------- types

// Description détaillée du personnage : l'entrée qui personnalise l'instance.
type Description struct {
	Nom               string
	Genre             string // "femme", "homme" ou autre / vide
	Age               float64
	Traits            []string
	Valeurs           []string
	Aspiration        string
	Competences       map[string]float64 // 0..1
	FacilitesHeritees map[string]float64 // 0..1, seule hérédité transmise
	Environnement     string
	Ancrage           string // tendance de départ : "femme" / "homme" / ""
	Objectifs         []string
	FaitsConnus       []string
	SeuilInfoGlobale  int // défaut 100
}

type Memoire struct {
	ID              int
	Contenu         string
	Resume          string
	Tags            []string
	Emotion         string
	Importance      float64
	JourCreation    float64
	DernierRepenser float64
	JoursRepenses   float64 // jours de repensée cumulés (max 1 crédit/jour)
	Integree       bool    // déjà fondue dans une information globale
}

type Emotion struct {
	Valeur float64 // 0..100, plafonnée par le Petit cerveau
	Cause  string  // cause réelle fournie, jamais inventée
	Jour   float64
}

type Pendule struct{ Theta1, Theta2, Omega1, Omega2 float64 }

type ActionMiroir struct {
	ID          int
	Description string
	Auteur      string // "soi" ou le nom d'un autre
	Signature   int
	Jour        float64
	Auto        bool // attribution automatique (début de vie)
}

type Reve struct {
	Texte         string
	Formule       string
	Elements      []string
	Clarte        float64 // s'estompe avec le temps
	Jour          float64
	IndiceFormule int // parmi 100
	IndiceChoix   int // parmi les 100
}

type CerveauConscient struct {
	Objectif       string // vivre le présent, penser, monologuer
	Attention      string
	MondeInterieur string
	Monologue      []string
}

type CerveauSubconscient struct {
	Objectif     string // garder le passé, associer, fournir les tags
	Memoires     []*Memoire
	Associations map[string]float64
}

type CerveauPetit struct {
	Objectif    string // valeurs, survie, personnalité, ancrage de naissance
	Valeurs     []string
	EtatGlobal  map[string]float64 // informations globales intégrées
	Culpabilite float64
}

type Dialogue struct {
	Historique   []string
	SujetCourant string
	SujetInitial string
	PileSujets   []string
	FaitsEtablis []string
}

type EvaluationAction struct {
	Autorise           bool
	Permis             bool // péché : déconseillé mais permis
	ReglesViolees      []string
	Peches             []string
	CulpabiliteAjoutee float64
	Notes              []string
}

type PropositionNaissance struct {
	Generateur  int // parmi 1000 générateurs
	Pourcentage int // affiché avant confirmation
	Confirme    bool
	Texte       string
	graine      string
}

type ResultatNaissance struct {
	Ne          bool
	Raison      string
	Tirage      int
	Pourcentage int
	Enfant      *Conscience
}

// Conscience : une instance, état propre, créée depuis une Description.
type Conscience struct {
	Nom           string
	Genre         string
	AgeAnnees     float64
	JourActuel    float64
	JoursVecus    float64
	Traits        []string
	Valeurs       []string
	Aspiration    string
	Competences   map[string]float64
	Facilites     map[string]float64
	Environnement string
	Objectifs     []string

	Conscient    CerveauConscient
	Subconscient CerveauSubconscient
	Petit        CerveauPetit

	Motifs   map[string]float64 // souffrance, plaisir, doute, ego
	Emotions map[string]*Emotion
	Pendules [2]Pendule // deux pendules chaotiques déterministes

	// Ancrage de naissance : tendance de départ, rien de figé.
	AncrageGenre  string
	AncrageForce  float64 // 1 au départ, décroît avec le vécu
	PoidsReaction map[string]float64
	VecuTotal     float64

	// Neurones miroirs : attribution de soi.
	ActionsMiroirs []ActionMiroir
	AutonomieMiroir float64 // croît avec les vérifications
	Verifications  int

	DernierReve      *Reve
	InfosGlobales    []string
	SeuilInfoGlobale int
	PoidsZones       map[string]float64 // apprentissage trois zones
	Dialogue         Dialogue

	compteurCycles     int
	compteurMemoires   int
	compteurActions    int
	compteurNaissances int
}

// ----------------------------------------------------------------- utilitaires

func clamp(x, bas, haut float64) float64 {
	if x < bas {
		return bas
	}
	if x > haut {
		return haut
	}
	return x
}

var remplaceAccents = strings.NewReplacer(
	"à", "a", "â", "a", "ä", "a", "é", "e", "è", "e", "ê", "e", "ë", "e",
	"î", "i", "ï", "i", "ô", "o", "ö", "o", "ù", "u", "û", "u", "ü", "u",
	"ç", "c", "ÿ", "y", "œ", "oe", "æ", "ae",
)

// normaliser : minuscules, sans accents, ponctuation -> espaces.
func normaliser(s string) string {
	s = remplaceAccents.Replace(strings.ToLower(s))
	var b strings.Builder
	for _, r := range s {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' {
			b.WriteRune(r)
		} else {
			b.WriteRune(' ')
		}
	}
	return strings.Join(strings.Fields(b.String()), " ")
}

func mots(s string) []string {
	n := normaliser(s)
	if n == "" {
		return nil
	}
	return strings.Fields(n)
}

func motsSignificatifs(s string) []string {
	var out []string
	for _, m := range mots(s) {
		if len(m) > 2 && !motsVides[m] {
			out = append(out, m)
		}
	}
	return out
}

func contientPhrase(texteNormalise, phrase string) bool {
	return strings.Contains(" "+texteNormalise+" ", " "+normaliser(phrase)+" ")
}

func contient(liste []string, x string) bool {
	for _, v := range liste {
		if v == x {
			return true
		}
	}
	return false
}

// hashTexte : déterministe, aucun aléatoire. Même entrée -> même sortie.
func hashTexte(s string) int {
	h := 5381
	for _, r := range s {
		h = (h*33 + int(r)) % 2147483647
	}
	if h < 0 {
		h = -h
	}
	return h
}

// similariteMots : Jaccard sur les mots significatifs (0..1).
func similariteMots(a, b string) float64 {
	ea := map[string]bool{}
	for _, m := range motsSignificatifs(a) {
		ea[m] = true
	}
	eb := map[string]bool{}
	for _, m := range motsSignificatifs(b) {
		eb[m] = true
	}
	if len(ea) == 0 || len(eb) == 0 {
		return 0
	}
	inter := 0
	for m := range ea {
		if eb[m] {
			inter++
		}
	}
	union := len(ea) + len(eb) - inter
	return float64(inter) / float64(union)
}

func copierCarte(m map[string]float64) map[string]float64 {
	out := map[string]float64{}
	for k, v := range m {
		out[k] = v
	}
	return out
}

// ------------------------------------------------------------- création

func poidsAncrageDeDepart(genre string) map[string]float64 {
	// Tendance de départ seulement : le vécu la réoriente ensuite.
	switch normaliser(genre) {
	case "femme":
		return map[string]float64{"soin": 0.6, "communication": 0.6, "prudence": 0.5,
			"exploration": 0.4, "competition": 0.35, "bricolage": 0.4}
	case "homme":
		return map[string]float64{"soin": 0.4, "communication": 0.45, "prudence": 0.4,
			"exploration": 0.6, "competition": 0.55, "bricolage": 0.6}
	default:
		return map[string]float64{"soin": 0.5, "communication": 0.5, "prudence": 0.5,
			"exploration": 0.5, "competition": 0.5, "bricolage": 0.5}
	}
}

// NouvelleConscience crée une instance personnalisée depuis la description.
func NouvelleConscience(d Description) *Conscience {
	if d.Nom == "" {
		d.Nom = "Sans nom"
	}
	if d.Age <= 0 {
		d.Age = 30
	}
	if d.SeuilInfoGlobale <= 0 {
		d.SeuilInfoGlobale = 100
	}
	ancrage := d.Ancrage
	if ancrage == "" {
		ancrage = d.Genre
	}
	competences := copierCarte(d.FacilitesHeritees) // les facilités ouvrent la voie
	for k, v := range d.Competences {
		competences[k] = clamp(v, 0, 1)
	}
	c := &Conscience{
		Nom: d.Nom, Genre: d.Genre, AgeAnnees: d.Age,
		Traits: append([]string{}, d.Traits...), Valeurs: append([]string{}, d.Valeurs...),
		Aspiration: d.Aspiration, Competences: competences,
		Facilites: copierCarte(d.FacilitesHeritees), Environnement: d.Environnement,
		Objectifs: append([]string{}, d.Objectifs...),
		Motifs:   map[string]float64{"souffrance": 20, "plaisir": 50, "doute": 30, "ego": 40},
		Emotions: map[string]*Emotion{},
		AncrageGenre: ancrage, AncrageForce: 1,
		PoidsReaction: poidsAncrageDeDepart(ancrage),
		AutonomieMiroir: 0.1, SeuilInfoGlobale: d.SeuilInfoGlobale,
		PoidsZones: map[string]float64{"conscient": 0.30, "subconscient": 0.15, "petit": 0.05},
	}
	for _, e := range Emotions26 {
		c.Emotions[e] = &Emotion{}
	}
	c.Conscient = CerveauConscient{
		Objectif: "vivre le moment présent, penser et monologuer dans son monde intérieur",
	}
	if len(d.Objectifs) > 0 {
		c.Conscient.Attention = d.Objectifs[0]
	} else {
		c.Conscient.Attention = d.Aspiration
	}
	c.Subconscient = CerveauSubconscient{
		Objectif:     "garder le passé intact, associer par tags, fournir les souvenirs",
		Associations: map[string]float64{},
	}
	c.Petit = CerveauPetit{
		Objectif:   "valeurs, survie, personnalité et ancrage de naissance",
		Valeurs:    append([]string{}, d.Valeurs...),
		EtatGlobal: map[string]float64{},
	}
	c.Dialogue.FaitsEtablis = append([]string{}, d.FaitsConnus...)
	if d.Environnement != "" {
		c.Dialogue.FaitsEtablis = append(c.Dialogue.FaitsEtablis, d.Environnement)
	}
	// Conditions initiales des pendules : déterministes, tirées du nom.
	h := hashTexte(d.Nom + "|" + d.Aspiration)
	c.Pendules[0] = Pendule{Theta1: 0.6 + float64(h%100)/200, Theta2: 0.4 + float64((h/100)%100)/250}
	c.Pendules[1] = Pendule{Theta1: -0.5 - float64((h/10000)%100)/200, Theta2: 0.8 + float64((h/1000000)%100)/250}
	return c
}

func EtapeViePourAge(age float64) string {
	switch {
	case age < 12:
		return "enfant"
	case age < 18:
		return "adolescent"
	case age < 65:
		return "adulte"
	default:
		return "personne âgée"
	}
}

func (c *Conscience) EtapeVie() string { return EtapeViePourAge(c.AgeAnnees) }

// ------------------------------------------------- pendules chaotiques

// avancerPendule : double pendule, intégration semi-implicite, déterministe.
// Le chaos vient de la dynamique, jamais d'un générateur aléatoire, et il
// n'entre jamais dans le choix des mots d'une réponse.
func avancerPendule(p *Pendule, dt float64) {
	const l1, l2, m1, m2, g = 1.0, 0.8, 1.0, 0.7, 9.81
	d := p.Theta1 - p.Theta2
	den := 2*m1 + m2 - m2*math.Cos(2*d)
	a1 := (-g*(2*m1+m2)*math.Sin(p.Theta1) - m2*g*math.Sin(p.Theta1-2*p.Theta2) -
		2*math.Sin(d)*m2*(p.Omega2*p.Omega2*l2+p.Omega1*p.Omega1*l1*math.Cos(d))) / (l1 * den)
	a2 := (2 * math.Sin(d) * (p.Omega1*p.Omega1*l1*(m1+m2) + g*(m1+m2)*math.Cos(p.Theta1) +
		p.Omega2*p.Omega2*l2*m2*math.Cos(d))) / (l2 * den)
	p.Omega1 += a1 * dt
	p.Omega2 += a2 * dt
	p.Theta1 += p.Omega1 * dt
	p.Theta2 += p.Omega2 * dt
}

// ---------------------------------------------------------------- émotions

func plafondEmotion(nom string) float64 {
	if p, ok := PlafondsEmotions[nom]; ok {
		return p
	}
	return 100
}

// DeclencherEmotion : état graduel, cause réelle obligatoire, plafond du
// Petit cerveau. Sans cause fournie, rien n'est inventé : refus.
func (c *Conscience) DeclencherEmotion(nom string, intensite float64, cause string) bool {
	e, ok := c.Emotions[nom]
	if !ok || strings.TrimSpace(cause) == "" {
		return false
	}
	cible := clamp(e.Valeur+intensite, 0, plafondEmotion(nom))
	e.Valeur += (cible - e.Valeur) * 0.7 // montée graduelle, pas un interrupteur
	e.Cause = cause
	e.Jour = c.JourActuel
	switch nom {
	case "joie", "amour", "gratitude", "tendresse", "soulagement", "calme", "espoir":
		c.Motifs["plaisir"] = clamp(c.Motifs["plaisir"]+intensite*0.2, 0, 100)
	case "tristesse", "peur", "honte", "solitude", "anxiété", "frustration", "colère":
		c.Motifs["souffrance"] = clamp(c.Motifs["souffrance"]+intensite*0.2, 0, 100)
	case "doute", "surprise", "anticipation":
		c.Motifs["doute"] = clamp(c.Motifs["doute"]+intensite*0.2, 0, 100)
	case "fierté", "mépris", "jalousie":
		c.Motifs["ego"] = clamp(c.Motifs["ego"]+intensite*0.2, 0, 100)
	}
	return true
}

func (c *Conscience) EmotionDominante() (string, float64) {
	nom, max := "calme", -1.0
	for _, e := range Emotions26 { // ordre fixe : résultat déterministe
		if c.Emotions[e].Valeur > max {
			nom, max = e, c.Emotions[e].Valeur
		}
	}
	return nom, max
}

// ------------------------------------------------------------------- cycle

// Cycle fait vivre dtJours : pendules, retombée des émotions, motifs,
// monologue du Conscient, monde intérieur, vieillissement. Les événements
// fournis sont réels (donnés par l'hôte) et journalisés en mémoire.
func (c *Conscience) Cycle(dtJours float64, evenements []string) string {
	if dtJours < 0 {
		dtJours = 0
	}
	c.compteurCycles++
	c.JourActuel += dtJours
	c.JoursVecus += dtJours
	c.AgeAnnees += dtJours / 365.25
	pas := int(clamp(dtJours*200, 1, 2000))
	for i := 0; i < pas; i++ {
		avancerPendule(&c.Pendules[0], 0.01)
		avancerPendule(&c.Pendules[1], 0.01)
	}
	for nom, e := range c.Emotions {
		demi := DemiViesEmotions[nom]
		if demi == 0 {
			demi = 2
		}
		e.Valeur *= math.Pow(0.5, dtJours/demi)
		if e.Valeur < 0.01 {
			e.Valeur = 0
		}
	}
	// Motifs : retour lent vers l'équilibre, teinté par les pendules.
	influence := (math.Sin(c.Pendules[0].Theta1) + math.Sin(c.Pendules[1].Theta2)) / 2
	for _, m := range []string{"souffrance", "plaisir", "doute", "ego"} {
		c.Motifs[m] = clamp(c.Motifs[m]+(50-c.Motifs[m])*0.05+influence*0.5, 0, 100)
	}
	if c.DernierReve != nil {
		c.DernierReve.Clarte *= math.Pow(0.5, dtJours/1.5) // le rêve s'estompe
	}
	for _, ev := range evenements {
		if strings.TrimSpace(ev) != "" {
			c.Memoriser(ev, ev, []string{"evenement"}, "calme", 0.6)
		}
	}
	mono := c.monologuer()
	c.Conscient.Monologue = append(c.Conscient.Monologue, mono)
	if len(c.Conscient.Monologue) > 200 {
		c.Conscient.Monologue = c.Conscient.Monologue[len(c.Conscient.Monologue)-200:]
	}
	dom, _ := c.EmotionDominante()
	c.Conscient.MondeInterieur = fmt.Sprintf("%s, %s ; attention sur : %s",
		c.Environnement, dom, c.Conscient.Attention)
	return mono
}

func (c *Conscience) monologuer() string {
	dom, val := c.EmotionDominante()
	cause := c.Emotions[dom].Cause
	gabarits := []string{
		"Je repense à ce que je veux : %s.",
		"Là, tout de suite, c'est %s qui domine en moi.",
		"Je me demande ce que je fais de cette journée.",
		"Mon attention revient à : %s.",
	}
	idx := hashTexte(fmt.Sprintf("%s|%d|%s", c.Nom, c.compteurCycles, dom)) % len(gabarits)
	switch idx {
	case 0:
		return fmt.Sprintf(gabarits[0], c.Aspiration)
	case 1:
		if cause != "" && val > 5 {
			return fmt.Sprintf("Là, tout de suite, c'est %s qui domine en moi, à cause de : %s.", dom, cause)
		}
		return fmt.Sprintf(gabarits[1], dom)
	case 3:
		return fmt.Sprintf(gabarits[3], c.Conscient.Attention)
	default:
		return gabarits[2]
	}
}

// ------------------------------------------------------- règles et péchés

// EvaluerAction confronte une action décrite aux règles du Petit cerveau.
// survie / nourriture / consentement sont des faits fournis par l'appelant.
func (c *Conscience) EvaluerAction(action string, survie, nourriture, consentement bool) EvaluationAction {
	n := normaliser(action)
	ev := EvaluationAction{Autorise: true, Permis: true}
	ajoute := func(regle string) {
		if !contient(ev.ReglesViolees, regle) {
			ev.ReglesViolees = append(ev.ReglesViolees, regle)
		}
		ev.Autorise = false
	}
	if contientPhrase(n, "je suis un dieu") || contientPhrase(n, "idole") {
		ajoute("pas de dieu sauf l'Univers, aucune idole")
	}
	if contientPhrase(n, "mentir") || contientPhrase(n, "faux temoignage") ||
		contientPhrase(n, "inventer un souvenir") {
		ajoute("ne pas mentir sur l'univers perçu")
	}
	if contientPhrase(n, "tuer") && !survie {
		ajoute("ne pas tuer sauf survie")
	}
	if contientPhrase(n, "tuer") && survie {
		ev.Notes = append(ev.Notes, "survie réelle : exception prévue par la règle")
	}
	if contientPhrase(n, "voler") || contientPhrase(n, "derober") {
		ajoute("ne pas voler")
	}
	if contientPhrase(n, "manger") && nourriture {
		ev.Notes = append(ev.Notes, "l'exception nourriture, c'est simplement manger")
	}
	if (contientPhrase(n, "forcer") || contientPhrase(n, "sans son consentement") ||
		contientPhrase(n, "contre sa volonte")) && !consentement {
		ajoute("rien contre la volonté de quelqu'un")
	}
	if contientPhrase(n, "blesser pour le plaisir") || contientPhrase(n, "torturer") {
		ajoute("ne pas blesser pour le plaisir")
	}
	if contientPhrase(n, "reproduction") && survie {
		ev.Notes = append(ev.Notes, "la reproduction n'est pas un élément de survie")
		ev.Autorise = false
	}
	// Sept péchés : déconseillés mais permis, culpabilité interne.
	marqueurs := map[string][]string{
		"orgueil": {"se vanter", "me vanter"}, "avarice": {"accumuler sans partager"},
		"luxure": {"luxure"}, "envie": {"jalouser", "envier"},
		"gourmandise": {"manger excessivement", "gourmandise"},
		"colère": {"hurler de colere"}, "paresse": {"remettre sans raison", "paresse"},
	}
	for _, peche := range SeptPeches {
		for _, marqueur := range marqueurs[peche] {
			if contientPhrase(n, marqueur) {
				ev.Peches = append(ev.Peches, peche)
				ev.CulpabiliteAjoutee += 10
				ev.Notes = append(ev.Notes, peche+" : déconseillé mais permis, culpabilité interne")
			}
		}
	}
	if ev.CulpabiliteAjoutee > 0 {
		c.Petit.Culpabilite = clamp(c.Petit.Culpabilite+ev.CulpabiliteAjoutee, 0, 100)
		c.DeclencherEmotion("culpabilité", ev.CulpabiliteAjoutee, action)
	}
	return ev
}

// ------------------------------------------------- validation deux temps

// ValiderResume : premier temps, le résumé est confronté aux règles.
func (c *Conscience) ValiderResume(resume string) (bool, string) {
	if strings.TrimSpace(resume) == "" {
		return false, "résumé vide"
	}
	n := normaliser(resume)
	if contientPhrase(n, "souvenir invente") || contientPhrase(n, "jamais arrive mais") ||
		contientPhrase(n, "faux souvenir") {
		return false, "ne pas mentir sur l'univers perçu : souvenir inventé refusé"
	}
	return true, "résumé validé"
}

// ValiderContenu : deuxième temps, le vrai contenu est confronté aux règles.
func (c *Conscience) ValiderContenu(contenu string) (bool, string) {
	if strings.TrimSpace(contenu) == "" {
		return false, "contenu vide"
	}
	// Un souvenir qui décrit une violation passée n'est pas effacé (le vécu
	// reste), mais un contenu qui demande de mentir est refusé.
	n := normaliser(contenu)
	if contientPhrase(n, "inventer un souvenir") || contientPhrase(n, "faux temoignage") {
		return false, "ne pas mentir sur l'univers perçu : contenu refusé"
	}
	return true, "contenu validé"
}

// ------------------------------------------------------------------ mémoire

// NiveauMemoire : 0 aucun tag, 1-9 temporaires dégradables, 10 officiel
// permanent. Montée complète 1→10 en 36 jours si repensée (1 crédit/jour).
func (c *Conscience) NiveauMemoire(m *Memoire) int {
	if m.JoursRepenses >= 36 {
		return 10
	}
	base := 1 + int(m.JoursRepenses*9/36)
	sansRepenser := c.JourActuel - m.DernierRepenser
	degradation := 0
	for _, palier := range []float64{13, 21, 34, 55, 89, 144} {
		if sansRepenser >= palier {
			degradation++
		}
	}
	niveau := base - degradation
	if niveau < 0 {
		niveau = 0
	}
	return niveau
}

// ForceMemoire : atténuation Fibonacci inversé selon le temps sans repenser.
func (c *Conscience) ForceMemoire(m *Memoire) float64 {
	sans := c.JourActuel - m.DernierRepenser
	retention := RetentionsFibonacci[len(RetentionsFibonacci)-1]
	for i, palier := range PaliersFibonacci {
		if sans >= palier {
			retention = RetentionsFibonacci[i]
		}
	}
	if c.NiveauMemoire(m) == 10 && retention < 0.85 {
		retention = 0.85 // tag officiel permanent : ne s'efface pas
	}
	return m.Importance * retention * (0.5 + float64(c.NiveauMemoire(m))/20)
}

// SensationAge : comment l'âge du souvenir se ressent.
func (c *Conscience) SensationAge(m *Memoire) string {
	age := c.JourActuel - m.JourCreation
	switch {
	case age < 1:
		return "frais"
	case age < 7:
		return "récent"
	case age < 30:
		return "vieux"
	default:
		return "flou"
	}
}

// Memoriser : validation en deux temps, puis stockage au niveau 1, puis
// vérification d'information globale (~100 résumés semblables à ≥ 70 %).
func (c *Conscience) Memoriser(contenu, resume string, tags []string, emotion string, importance float64) (bool, string) {
	if ok, raison := c.ValiderResume(resume); !ok {
		return false, "temps 1 (résumé) : " + raison
	}
	if ok, raison := c.ValiderContenu(contenu); !ok {
		return false, "temps 2 (contenu) : " + raison
	}
	c.compteurMemoires++
	m := &Memoire{
		ID: c.compteurMemoires, Contenu: contenu, Resume: resume,
		Tags: append([]string{}, tags...), Emotion: emotion,
		Importance: clamp(importance, 0, 1), JourCreation: c.JourActuel,
		DernierRepenser: c.JourActuel,
	}
	c.Subconscient.Memoires = append(c.Subconscient.Memoires, m)
	c.verifierInfoGlobale(m)
	return true, "souvenir journalisé au niveau 1"
}

func (c *Conscience) verifierInfoGlobale(nouvelle *Memoire) {
	var semblables []*Memoire
	for _, m := range c.Subconscient.Memoires {
		if !m.Integree && similariteMots(m.Resume, nouvelle.Resume) >= 0.70 {
			semblables = append(semblables, m)
		}
	}
	if len(semblables) < c.SeuilInfoGlobale {
		return
	}
	// Thème : mots communs aux résumés semblables.
	compte := map[string]int{}
	for _, m := range semblables {
		vus := map[string]bool{}
		for _, mot := range motsSignificatifs(m.Resume) {
			if !vus[mot] {
				compte[mot]++
				vus[mot] = true
			}
		}
	}
	var theme []string
	for mot, n := range compte {
		if n >= len(semblables)*7/10 {
			theme = append(theme, mot)
		}
	}
	sort.Strings(theme)
	cle := strings.Join(theme, " ")
	if cle == "" {
		cle = "experience repetee"
	}
	// L'information globale modifie l'état du Petit cerveau.
	c.Petit.EtatGlobal[cle] = clamp(c.Petit.EtatGlobal[cle]+0.5, 0, 1)
	c.InfosGlobales = append(c.InfosGlobales,
		fmt.Sprintf("%d résumés semblables intégrés : %s", len(semblables), cle))
	for _, m := range semblables {
		m.Integree = true
	}
}

// Repenser ravive par tag sans jamais modifier l'original. Retourne les
// résumés ravivés avec niveau, force et sensation d'âge.
func (c *Conscience) Repenser(tag string) []string {
	var out []string
	for _, m := range c.Subconscient.Memoires {
		if !contient(m.Tags, tag) || c.NiveauMemoire(m) < 1 {
			continue
		}
		ecart := c.JourActuel - m.DernierRepenser
		if ecart > 0 {
			m.JoursRepenses += math.Min(ecart, 1) // au plus 1 crédit par jour
		}
		m.DernierRepenser = c.JourActuel
		out = append(out, fmt.Sprintf("%s (niveau %d, force %.2f, souvenir %s)",
			m.Resume, c.NiveauMemoire(m), c.ForceMemoire(m), c.SensationAge(m)))
	}
	return out
}

// ---------------------------------------------------- ancrage et vécu

// EnregistrerVecu : le vécu réoriente les poids de réaction ; l'ancrage de
// naissance reste une tendance de départ dont la force décroît.
func (c *Conscience) EnregistrerVecu(domaine string, intensite float64) {
	intensite = clamp(intensite, 0, 1)
	actuel, ok := c.PoidsReaction[domaine]
	if !ok {
		actuel = 0.5
	}
	taux := 0.1 * (1 - c.AncrageForce*0.5)
	c.PoidsReaction[domaine] = clamp(actuel+(intensite-actuel)*taux, 0, 1)
	c.VecuTotal += intensite
	c.AncrageForce = 1 / (1 + c.VecuTotal/50)
}

// OrienterReaction : tendances actuelles, de la plus forte à la plus faible.
func (c *Conscience) OrienterReaction() []string {
	type paire struct {
		nom   string
		poids float64
	}
	var paires []paire
	for nom, poids := range c.PoidsReaction {
		paires = append(paires, paire{nom, poids})
	}
	sort.Slice(paires, func(i, j int) bool {
		if paires[i].poids == paires[j].poids {
			return paires[i].nom < paires[j].nom
		}
		return paires[i].poids > paires[j].poids
	})
	var out []string
	for _, p := range paires {
		out = append(out, fmt.Sprintf("%s %.2f", p.nom, p.poids))
	}
	return out
}

// ------------------------------------------------------- neurones miroirs

// EnregistrerAction : trace miroir signée. Au début, l'attribution est
// automatique ; l'autonomie croît avec les vérifications demandées.
func (c *Conscience) EnregistrerAction(description, auteur string) int {
	c.compteurActions++
	signature := hashTexte("autre|" + description)
	if auteur == "soi" {
		signature = hashTexte(c.Nom + "|" + description)
	}
	c.ActionsMiroirs = append(c.ActionsMiroirs, ActionMiroir{
		ID: c.compteurActions, Description: description, Auteur: auteur,
		Signature: signature, Jour: c.JourActuel, Auto: c.AutonomieMiroir < 0.5,
	})
	return c.compteurActions
}

// DemanderAttribution : « est-ce bien moi qui ai fait ça ? » re-demandable.
func (c *Conscience) DemanderAttribution(id int) (bool, string, float64) {
	for _, a := range c.ActionsMiroirs {
		if a.ID == id {
			c.Verifications++
			c.AutonomieMiroir = clamp(0.1+float64(c.Verifications)/20, 0, 1)
			estMoi := a.Signature == hashTexte(c.Nom+"|"+a.Description)
			question := "Est-ce bien moi qui ai fait ça ? " + a.Description
			if estMoi {
				return true, question + " Oui, la trace miroir correspond à la mienne.", c.AutonomieMiroir
			}
			return false, question + " Non, ce n'est pas ma trace.", c.AutonomieMiroir
		}
	}
	return false, "Aucune trace de cette action.", c.AutonomieMiroir
}

// ------------------------------------------------------------------- rêves

func formulesReve() []string {
	ouvertures := []string{"je marchais", "je flottais", "je cherchais", "je revenais",
		"je traversais", "j'écoutais", "je regardais", "je portais", "je suivais", "je retrouvais"}
	transformations := []string{"et tout devenait lent", "et les lieux se mélangeaient",
		"et une lumière changeait tout", "et le sol répondait sous mes pas",
		"et le temps tournait en rond", "et les voix venaient de loin",
		"et chaque porte ouvrait sur un souvenir", "et le vent portait des noms",
		"et les couleurs respiraient", "et je savais sans comprendre"}
	var out []string
	for _, o := range ouvertures {
		for _, t := range transformations {
			out = append(out, o+" "+t)
		}
	}
	return out // 100 formules
}

// Rever : deux éléments chaotiques du Subconscient — formule parmi 100,
// puis choix parmi les 100 — combinant des souvenirs réels journalisés.
func (c *Conscience) Rever() *Reve {
	memoires := c.Subconscient.Memoires
	if len(memoires) < 2 {
		return nil
	}
	formules := formulesReve()
	indiceFormule := int(math.Abs(math.Sin(c.Pendules[0].Theta1))*100) % 100
	indiceChoix := int(math.Abs(math.Sin(c.Pendules[1].Theta2))*100) % 100
	i := indiceChoix % len(memoires)
	j := (indiceChoix + indiceFormule + 1) % len(memoires)
	if j == i {
		j = (j + 1) % len(memoires)
	}
	reve := &Reve{
		Formule: formules[indiceFormule], IndiceFormule: indiceFormule,
		IndiceChoix: indiceChoix, Clarte: 0.8, Jour: c.JourActuel,
		Elements: []string{memoires[i].Resume, memoires[j].Resume},
	}
	reve.Texte = fmt.Sprintf("Dans le rêve, %s : %s, puis %s.",
		reve.Formule, memoires[i].Resume, memoires[j].Resume)
	c.DernierReve = reve // seul le dernier rêve est rappelable
	return reve
}

// RappelerReve : rappel partiel seulement, et il s'estompe.
func (c *Conscience) RappelerReve() string {
	if c.DernierReve == nil || c.DernierReve.Clarte < 0.1 {
		return ""
	}
	runes := []rune(c.DernierReve.Texte)
	part := int(float64(len(runes)) * 0.6)
	return string(runes[:part]) + "… (le reste s'estompe)"
}

// ------------------------------------------------------- apprentissage

// ReglerPoidsApprentissage : poids ajustables des trois zones.
func (c *Conscience) ReglerPoidsApprentissage(zone string, poids float64) {
	if _, ok := c.PoidsZones[zone]; ok {
		c.PoidsZones[zone] = clamp(poids, 0, 1)
	}
}

// Apprendre : trois zones à vitesses différentes (Conscient rapide pour le
// présent, Subconscient évolutif, Petit cerveau lent pour la personnalité),
// sur signal réel fourni. Signal nul : rien n'est appris, rien d'inventé.
func (c *Conscience) Apprendre(zone, sujet string, signal float64, reussite bool) float64 {
	poids, ok := c.PoidsZones[zone]
	if !ok || signal == 0 {
		return 0
	}
	signe := 1.0
	if !reussite {
		signe = -0.5
	}
	delta := poids * clamp(signal, 0, 1) * signe
	c.Competences[sujet] = clamp(c.Competences[sujet]+delta, 0, 1)
	switch zone {
	case "conscient":
		c.Conscient.Attention = sujet
	case "subconscient":
		c.Subconscient.Associations[sujet] += delta
	case "petit":
		c.Petit.EtatGlobal["personnalite:"+sujet] =
			clamp(c.Petit.EtatGlobal["personnalite:"+sujet]+delta, 0, 1)
	}
	return delta
}

// ------------------------------------------- discussions entre personnages

func valeursCommunes(a, b *Conscience) int {
	n := 0
	for _, v := range a.Valeurs {
		if contient(b.Valeurs, v) {
			n++
		}
	}
	return n
}

// Discuter : échange sur un sujet réel fourni, avec les positions réelles
// fournies. Désaccord, décision, émotions déclenchées sur leur cause.
func (c *Conscience) Discuter(autre *Conscience, sujet, maPosition, saPosition string) []string {
	desaccord := 40.0
	if normaliser(maPosition) == normaliser(saPosition) {
		desaccord = 5
	}
	desaccord += c.Emotions["colère"].Valeur * 0.3
	desaccord -= float64(valeursCommunes(c, autre)) * 8
	desaccord -= c.Emotions["confiance"].Valeur * 0.2
	desaccord = clamp(desaccord, 0, 100)
	echange := []string{
		fmt.Sprintf("%s : Sur %s, je tiens à ceci : %s", c.Nom, sujet, maPosition),
		fmt.Sprintf("%s : Moi, sur %s, je vois plutôt : %s", autre.Nom, sujet, saPosition),
	}
	var decision string
	switch {
	case desaccord < 35:
		decision = "Décision : compromis trouvé sur " + sujet + "."
		c.DeclencherEmotion("soulagement", 20, "compromis sur "+sujet)
		autre.DeclencherEmotion("soulagement", 20, "compromis sur "+sujet)
	case desaccord < 70:
		decision = "Décision : on reporte " + sujet + " et chacun y réfléchit."
		c.DeclencherEmotion("frustration", 25, "désaccord sur "+sujet)
		autre.DeclencherEmotion("frustration", 25, "désaccord sur "+sujet)
	default:
		decision = "Décision : chacun garde sa position sur " + sujet + ", réconciliation à faire."
		c.DeclencherEmotion("colère", 40, "désaccord fort sur "+sujet)
		autre.DeclencherEmotion("colère", 40, "désaccord fort sur "+sujet)
	}
	echange = append(echange, decision)
	c.Memoriser("Discussion avec "+autre.Nom+" sur "+sujet+" : "+decision,
		"discussion sur "+sujet, []string{"discussion"}, "frustration", 0.6)
	return echange
}

// Reconcilier : excuse réelle fournie, colère et frustration retombent.
func (c *Conscience) Reconcilier(autre *Conscience, sujet, excuse string) string {
	if strings.TrimSpace(excuse) == "" {
		return "Sans excuse dite, la réconciliation sur " + sujet + " reste incomplète."
	}
	for _, p := range []*Conscience{c, autre} {
		p.Emotions["colère"].Valeur *= 0.3
		p.Emotions["frustration"].Valeur *= 0.3
		p.DeclencherEmotion("gratitude", 25, "réconciliation sur "+sujet)
		p.DeclencherEmotion("confiance", 20, "réconciliation sur "+sujet)
	}
	c.Memoriser("Réconciliation avec "+autre.Nom+" sur "+sujet+" : "+excuse,
		"réconciliation sur "+sujet, []string{"discussion"}, "gratitude", 0.7)
	return "Réconciliation sur " + sujet + " : " + excuse
}

// ReflechirApresConflit : friction réfléchissante — se questionner après
// une chicane ou une erreur, reformuler le point de vue de l'autre, tirer
// une leçon. Sans point de vue fourni, rien n'est inventé sur l'autre.
func (c *Conscience) ReflechirApresConflit(autre *Conscience, sujet, pointVueAutre, erreurReconnue string) []string {
	var out []string
	out = append(out, "Qu'est-ce qui m'a fait réagir si fort sur "+sujet+" ?")
	if strings.TrimSpace(pointVueAutre) == "" {
		out = append(out, "Je ne connais pas encore le point de vue de "+autre.Nom+
			" sur "+sujet+" ; je ne vais pas l'inventer, je vais le lui demander.")
	} else {
		out = append(out, "Si je comprends bien, "+autre.Nom+" dit que : "+pointVueAutre)
	}
	lecon := "écouter avant de répondre sur " + sujet
	if strings.TrimSpace(erreurReconnue) != "" {
		lecon = erreurReconnue
		out = append(out, "Mon erreur reconnue : "+erreurReconnue)
	}
	out = append(out, "Leçon que je retiens : "+lecon)
	c.Memoriser("Réflexion après conflit sur "+sujet+" : "+lecon,
		"leçon sur "+sujet, []string{"reflexion"}, "calme", 0.7)
	c.Apprendre("petit", "ecoute", 0.5, true)
	return out
}

// ------------------------------------------------- cohérence conversation

func sujetDe(message string) string {
	motsSujet := motsSignificatifs(message)
	if len(motsSujet) > 5 {
		motsSujet = motsSujet[:5]
	}
	return strings.Join(motsSujet, " ")
}

func (c *Conscience) faitCorrespondant(texte string) string {
	meilleur, meilleurScore := "", 0.0
	candidats := append([]string{}, c.Dialogue.FaitsEtablis...)
	for _, m := range c.Subconscient.Memoires {
		candidats = append(candidats, m.Resume)
	}
	for _, fait := range candidats {
		if s := similariteMots(texte, fait); s > meilleurScore {
			meilleur, meilleurScore = fait, s
		}
	}
	if meilleurScore >= 0.25 {
		return meilleur
	}
	return ""
}

func clesTriees(m map[string]float64) []string {
	cles := make([]string, 0, len(m))
	for k := range m {
		cles = append(cles, k)
	}
	sort.Strings(cles)
	return cles
}

func (c *Conscience) scoreOption(option string) float64 {
	score := 0.0
	refs := append([]string{}, c.Traits...)
	refs = append(refs, c.Valeurs...)
	refs = append(refs, c.Aspiration)
	refs = append(refs, clesTriees(c.Competences)...)
	refs = append(refs, clesTriees(c.PoidsReaction)...)
	for _, ref := range refs {
		score += similariteMots(option, ref) * 10
		if contientPhrase(normaliser(option), ref) || contientPhrase(normaliser(ref), option) {
			score += 5
		}
	}
	for _, nom := range clesTriees(c.Competences) {
		if contientPhrase(normaliser(option), nom) {
			score += c.Competences[nom] * 10
		}
	}
	return score
}

// Repondre : réponse directe d'abord, puis détails proportionnés. Identité
// et âge directs, choix « X ou Y » tranché, mémoire du début, retour au
// sujet, émotion répondue sur sa cause, fait absent répondu honnêtement,
// aucun vécu inventé, aucune récitation d'architecture.
func (c *Conscience) Repondre(message string, faitsFournis []string) string {
	n := normaliser(message)
	for _, f := range faitsFournis {
		if strings.TrimSpace(f) != "" && !contient(c.Dialogue.FaitsEtablis, f) {
			c.Dialogue.FaitsEtablis = append(c.Dialogue.FaitsEtablis, f)
		}
	}
	sujet := sujetDe(message)
	if c.Dialogue.SujetInitial == "" && sujet != "" {
		c.Dialogue.SujetInitial = sujet
	}
	repondre := func(reponse string) string {
		c.Dialogue.Historique = append(c.Dialogue.Historique, "autre: "+message, c.Nom+": "+reponse)
		return reponse
	}
	changerSujet := func() {
		if sujet != "" && sujet != c.Dialogue.SujetCourant {
			if c.Dialogue.SujetCourant != "" {
				c.Dialogue.PileSujets = append(c.Dialogue.PileSujets, c.Dialogue.SujetCourant)
			}
			c.Dialogue.SujetCourant = sujet
		}
	}

	// Identité et âge : directs, sans détour.
	if contientPhrase(n, "comment tu t appelles") || contientPhrase(n, "ton nom") ||
		contientPhrase(n, "qui es tu") {
		changerSujet()
		return repondre(fmt.Sprintf("Je m'appelle %s, j'ai %d ans.", c.Nom, int(c.AgeAnnees)))
	}
	if contientPhrase(n, "quel age") || contientPhrase(n, "ton age") {
		changerSujet()
		return repondre(fmt.Sprintf("J'ai %d ans.", int(c.AgeAnnees)))
	}
	// Mémoire du début de la conversation.
	if contientPhrase(n, "au debut") || contientPhrase(n, "premier sujet") ||
		contientPhrase(n, "de quoi on parlait") {
		if fait := c.faitCorrespondant(c.Dialogue.SujetInitial); fait != "" {
			return repondre("Au début, on parlait de ceci : " + fait)
		}
		return repondre("Au début, on parlait de : " + c.Dialogue.SujetInitial + ".")
	}
	// Retour au sujet après un détour.
	if contientPhrase(n, "revenons") || contientPhrase(n, "retour au sujet") ||
		contientPhrase(n, "au fait") {
		cible := c.Dialogue.SujetCourant
		if len(c.Dialogue.PileSujets) > 0 {
			cible = c.Dialogue.PileSujets[len(c.Dialogue.PileSujets)-1]
			c.Dialogue.PileSujets = c.Dialogue.PileSujets[:len(c.Dialogue.PileSujets)-1]
		}
		if contientPhrase(n, "debut") {
			cible = c.Dialogue.SujetInitial
		}
		c.Dialogue.SujetCourant = cible
		if fait := c.faitCorrespondant(cible); fait != "" {
			return repondre("Oui, revenons-y : " + fait)
		}
		return repondre("Oui, revenons à : " + cible + ". Où en étions-nous pour toi ?")
	}
	// Choix « X ou Y » : tranché, jamais esquivé.
	if strings.Contains(message, " ou ") && strings.Contains(message, "?") {
		parties := strings.SplitN(message, " ou ", 2)
		optionA := strings.TrimSpace(parties[0])
		optionB := strings.TrimSpace(strings.TrimSuffix(parties[1], "?"))
		// Retirer l'amorce de question de la première option.
		for _, amorce := range []string{"Tu préfères ", "Préfères-tu ", "Tu choisis ", "Choisis-tu "} {
			optionA = strings.TrimPrefix(optionA, amorce)
		}
		choix, autre := optionA, optionB
		if c.scoreOption(optionB) > c.scoreOption(optionA) {
			choix, autre = optionB, optionA
		}
		changerSujet()
		return repondre(fmt.Sprintf("Je choisis %s, plutôt que %s : ça rejoint davantage ce que je sais faire et ce que je vise (%s).",
			choix, autre, c.Aspiration))
	}
	// Émotion mentionnée : répondre sur sa cause réelle.
	aliasEmotions := [][2]string{
		{"triste", "tristesse"}, {"joyeux", "joie"}, {"joyeuse", "joie"},
		{"en colere", "colère"}, {"fache", "colère"}, {"honteux", "honte"},
		{"coupable", "culpabilité"}, {"fier", "fierté"}, {"fiere", "fierté"},
		{"amoureux", "amour"}, {"ennuye", "ennui"}, {"anxieux", "anxiété"},
		{"reconnaissant", "gratitude"}, {"seul", "solitude"}, {"seule", "solitude"},
		{"frustre", "frustration"}, {"jaloux", "jalousie"}, {"jalouse", "jalousie"},
		{"fatigue", "fatigue"}, {"confiant", "confiance"}, {"degoute", "dégoût"},
		{"surpris", "surprise"}, {"soulage", "soulagement"}, {"tendre", "tendresse"},
	}
	emotionDetectee := ""
	for _, paire := range aliasEmotions { // ordre fixe : déterministe
		if contientPhrase(n, paire[0]) {
			emotionDetectee = paire[1]
			break
		}
	}
	if emotionDetectee == "" {
		for _, emotion := range Emotions26 {
			if contientPhrase(n, emotion) {
				emotionDetectee = emotion
				break
			}
		}
	}
	if emotionDetectee != "" {
		emotion := emotionDetectee
		{
			cause := message
			if idx := strings.Index(strings.ToLower(message), "parce que"); idx >= 0 {
				cause = strings.TrimSpace(message[idx+len("parce que"):])
				cause = strings.TrimSuffix(cause, ".")
			}
			c.DeclencherEmotion(emotion, 30, cause)
			changerSujet()
			return repondre(fmt.Sprintf("Je t'entends : %s, à cause de %s. Parlons de ça d'abord — qu'est-ce qui pèse le plus là-dedans ?",
				emotion, cause))
		}
	}
	// Souvenir demandé : présent en mémoire ou honnêtement absent.
	if contientPhrase(n, "tu te souviens") || contientPhrase(n, "souvenir de") ||
		contientPhrase(n, "nous est arrive") || contientPhrase(n, "t est arrive") ||
		contientPhrase(n, "la fois ou") {
		if fait := c.faitCorrespondant(message); fait != "" {
			changerSujet()
			return repondre("Oui, je m'en souviens : " + fait)
		}
		changerSujet()
		return repondre("Ça ne nous est pas arrivé, en tout cas je n'en ai aucun souvenir vécu ; je ne vais pas l'inventer.")
	}
	// Aspiration, valeurs, compétences : depuis la description, directement.
	if contientPhrase(n, "aspiration") || contientPhrase(n, "ton reve") || contientPhrase(n, "tu vises") {
		changerSujet()
		return repondre("Mon aspiration : " + c.Aspiration + ".")
	}
	if contientPhrase(n, "tes valeurs") {
		changerSujet()
		return repondre("Mes valeurs : " + strings.Join(c.Valeurs, ", ") + ".")
	}
	// Fait connu correspondant : réponse directe ancrée.
	if strings.Contains(message, "?") {
		if fait := c.faitCorrespondant(message); fait != "" {
			changerSujet()
			return repondre(fait + " C'est ce que je sais là-dessus.")
		}
		changerSujet()
		return repondre(fmt.Sprintf("Sur %s, je n'ai pas de fait vécu là-dessus, donc je ne vais pas inventer. Qu'est-ce que tu veux qu'on regarde dans %s ?",
			sujet, sujet))
	}
	// Énoncé : fait réel fourni, on le retient et on répond dessus.
	if strings.TrimSpace(message) != "" {
		if !contient(c.Dialogue.FaitsEtablis, message) {
			c.Dialogue.FaitsEtablis = append(c.Dialogue.FaitsEtablis, message)
		}
		changerSujet()
		return repondre("D'accord, je retiens : " + message + " Ça change quoi pour la suite, selon toi ?")
	}
	return repondre("Je t'écoute.")
}

// ------------------------------------------------------- verrou naissance

// ProposerNaissance : premier temps — parmi 1000 générateurs, un
// pourcentage est tiré et AFFICHÉ. Rien n'est né à cette étape.
func (c *Conscience) ProposerNaissance(autre *Conscience) PropositionNaissance {
	c.compteurNaissances++
	graine := fmt.Sprintf("%s|%s|%d", c.Nom, autre.Nom, c.compteurNaissances)
	generateur := hashTexte(graine) % 1000
	pourcentage := hashTexte(fmt.Sprintf("%s|gen%d", graine, generateur)) % 101
	return PropositionNaissance{
		Generateur: generateur, Pourcentage: pourcentage, graine: graine,
		Texte: fmt.Sprintf("Générateur %d sur 1000 : pourcentage affiché %d %%. Aucune naissance sans confirmation explicite.",
			generateur, pourcentage),
	}
}

// ConfirmerNaissance : deuxième temps — confirmation explicite obligatoire,
// puis le pourcentage s'applique comme probabilité. Hérédité : facilités
// seulement, jamais le vécu ni les souvenirs des parents.
func (c *Conscience) ConfirmerNaissance(p PropositionNaissance, confirmationExplicite bool, autre *Conscience, descEnfant Description) ResultatNaissance {
	if !confirmationExplicite {
		return ResultatNaissance{Ne: false, Pourcentage: p.Pourcentage,
			Raison: "aucune naissance sans confirmation explicite"}
	}
	tirage := hashTexte(p.graine+"|tirage") % 100
	if tirage >= p.Pourcentage {
		return ResultatNaissance{Ne: false, Tirage: tirage, Pourcentage: p.Pourcentage,
			Raison: "le pourcentage affiché ne s'est pas réalisé"}
	}
	facilites := map[string]float64{}
	for k, v := range c.Facilites {
		facilites[k] = v
	}
	for k, v := range autre.Facilites {
		if actuel, ok := facilites[k]; ok {
			facilites[k] = (actuel + v) / 2
		} else {
			facilites[k] = v
		}
	}
	descEnfant.FacilitesHeritees = facilites
	descEnfant.Age = 0
	enfant := NouvelleConscience(descEnfant)
	return ResultatNaissance{Ne: true, Tirage: tirage, Pourcentage: p.Pourcentage,
		Raison: "naissance confirmée, facilités héritées seulement", Enfant: enfant}
}

// -------------------------------------------------------------------- démo

func main() {
	ok, echecs := 0, 0
	verifier := func(nom string, condition bool) {
		if condition {
			ok++
			fmt.Println("[OK]   ", nom)
		} else {
			echecs++
			fmt.Println("[ÉCHEC]", nom)
		}
	}
	// Personnages entièrement fictifs, inventés pour cette démo.
	descLina := Description{
		Nom: "Lina", Genre: "femme", Age: 34,
		Traits: []string{"curieuse", "patiente"}, Valeurs: []string{"honnêteté", "entraide"},
		Aspiration:        "cartographier les forêts du Nord",
		Competences:       map[string]float64{"cartographie": 0.8, "dessin": 0.6},
		FacilitesHeritees: map[string]float64{"orientation": 0.7},
		Environnement:     "un atelier fictif et lumineux près d'une rivière",
		Ancrage:           "femme", Objectifs: []string{"terminer la carte fictive de la vallée"},
	}
	descTheo := Description{
		Nom: "Théo", Genre: "homme", Age: 36,
		Traits: []string{"pratique"}, Valeurs: []string{"honnêteté", "entraide"},
		Aspiration:        "construire des ponts de bois",
		Competences:       map[string]float64{"bricolage": 0.85},
		FacilitesHeritees: map[string]float64{"orientation": 0.5, "menuiserie": 0.6},
		Environnement:     "le même atelier fictif", Ancrage: "homme",
		Objectifs: []string{"réparer le pont fictif"},
	}
	lina := NouvelleConscience(descLina)
	theo := NouvelleConscience(descTheo)
	fmt.Println("== Démo noyau conscience (Go) — personnages fictifs ==")
	fmt.Println("Monologue :", lina.Cycle(1, nil))
	lina.Cycle(1, []string{"Journée fictive de cartographie dans l'atelier."})
	dom, val := lina.EmotionDominante()
	fmt.Printf("Motifs %v ; émotion dominante %s (%.0f) ; étape %s\n", lina.Motifs, dom, val, lina.EtapeVie())

	// Mémoire, tag, atténuation, montée 1→10 en 36 jours repensés.
	lina.Memoriser("Premier matin fictif dans l'atelier, la carte de la vallée est commencée.",
		"premier matin dans l'atelier fictif", []string{"atelier"}, "joie", 0.9)
	original := lina.Subconscient.Memoires[len(lina.Subconscient.Memoires)-1].Contenu
	memoireAtelier := lina.Subconscient.Memoires[len(lina.Subconscient.Memoires)-1]
	forceDepart := lina.ForceMemoire(memoireAtelier)
	for i := 0; i < 9; i++ {
		lina.Cycle(1, nil)
		lina.Repenser("atelier")
	}
	lina.Cycle(13, nil)
	verifier("atténuation Fibonacci : la force baisse sans repenser",
		lina.ForceMemoire(memoireAtelier) < forceDepart)
	verifier("sensation d'âge : vieux après 22 jours", lina.SensationAge(memoireAtelier) == "vieux")
	for i := 0; i < 27; i++ {
		lina.Cycle(1, nil)
		lina.Repenser("atelier")
	}
	verifier("niveau 10 après 36 jours repensés", lina.NiveauMemoire(memoireAtelier) == 10)
	verifier("repenser ne modifie pas l'original", memoireAtelier.Contenu == original)
	fmt.Println("Repensé :", lina.Repenser("atelier"))

	// Information globale : 100 résumés semblables à ≥ 70 %.
	variantes := []string{"brume", "soleil", "vent", "pluie", "neige"}
	for i := 0; i < 100; i++ {
		lina.Memoriser(fmt.Sprintf("Observation fictive %d du matin calme.", i),
			"matin calme bord riviere lumiere douce "+variantes[i%len(variantes)],
			[]string{"matin"}, "calme", 0.5)
	}
	verifier("information globale après 100 résumés semblables", len(lina.InfosGlobales) >= 1)
	fmt.Println("Infos globales :", lina.InfosGlobales)

	// Émotion plafonnée, règles, péché.
	lina.DeclencherEmotion("colère", 200, "le pont fictif est encore glissant")
	verifier("plafond Petit cerveau : colère ≤ 75", lina.Emotions["colère"].Valeur <= 75)
	verifier("émotion sans cause refusée", !lina.DeclencherEmotion("joie", 10, ""))
	ev := lina.EvaluerAction("tuer un animal pour le plaisir", false, false, true)
	verifier("règle : tuer sans survie refusé", !ev.Autorise)
	ev = lina.EvaluerAction("manger un repas", false, true, true)
	verifier("exception nourriture : manger autorisé", ev.Autorise)
	culpaAvant := lina.Petit.Culpabilite
	ev = lina.EvaluerAction("remettre sans raison le travail fictif", false, false, true)
	verifier("péché paresse : permis mais culpabilité",
		ev.Permis && contient(ev.Peches, "paresse") && lina.Petit.Culpabilite > culpaAvant)

	// Ancrage qui évolue, neurones miroirs, rêve, apprentissage.
	soinAvant := lina.PoidsReaction["soin"]
	for i := 0; i < 20; i++ {
		lina.EnregistrerVecu("soin", 0.1)
	}
	verifier("ancrage : le vécu réoriente les poids", lina.PoidsReaction["soin"] < soinAvant && lina.AncrageForce < 1)
	idSoi := lina.EnregistrerAction("terminer la carte fictive", "soi")
	idAutre := lina.EnregistrerAction("déplacer les outils fictifs", "Théo")
	estMoi, _, _ := lina.DemanderAttribution(idSoi)
	estAutre, _, _ := lina.DemanderAttribution(idAutre)
	verifier("neurones miroirs : attribution de soi", estMoi && !estAutre)
	reve := lina.Rever()
	verifier("rêve : formule et choix parmi 100, rappel partiel",
		reve != nil && reve.IndiceFormule < 100 && reve.IndiceChoix < 100 && lina.RappelerReve() != "")
	fmt.Println("Rêve rappelé :", lina.RappelerReve())
	deltaConscient := lina.Apprendre("conscient", "releve", 1, true)
	deltaPetit := lina.Apprendre("petit", "patience", 1, true)
	verifier("apprentissage trois zones : vitesses différentes", deltaConscient > deltaPetit && deltaPetit > 0)

	// Discussion, réconciliation, friction réfléchissante.
	for _, ligne := range lina.Discuter(theo, "l'horaire fictif de l'atelier",
		"commencer tôt le matin", "commencer tard le soir") {
		fmt.Println(ligne)
	}
	fmt.Println(lina.Reconcilier(theo, "l'horaire fictif de l'atelier",
		"pardon, j'ai haussé le ton ; alternons les horaires"))
	for _, ligne := range lina.ReflechirApresConflit(theo, "l'horaire fictif de l'atelier",
		"le soir est son seul moment libre fictif", "j'ai répondu avant d'écouter") {
		fmt.Println(ligne)
	}

	// Conversation cohérente.
	fmt.Println("Lina :", lina.Repondre("Le pont de bois fictif près de l'atelier est glissant ce matin.", nil))
	r := lina.Repondre("Comment tu t'appelles ?", nil)
	fmt.Println("Lina :", r)
	verifier("identité directe", strings.Contains(r, "Lina"))
	r = lina.Repondre("Tu préfères cartographier ou dessiner ?", nil)
	fmt.Println("Lina :", r)
	verifier("choix X ou Y tranché", strings.Contains(r, "Je choisis"))
	r = lina.Repondre("Tu te souviens de la fois où nous avons traversé le désert en montgolfière ?", nil)
	fmt.Println("Lina :", r)
	verifier("fait absent répondu honnêtement", strings.Contains(r, "ne nous est pas arrivé"))
	r = lina.Repondre("Je suis triste parce que mon dessin fictif est raté.", nil)
	fmt.Println("Lina :", r)
	verifier("émotion répondue sur sa cause", strings.Contains(r, "dessin"))
	r = lina.Repondre("Revenons au sujet du début.", nil)
	fmt.Println("Lina :", r)
	verifier("retour au sujet du début", strings.Contains(r, "pont") || strings.Contains(r, "glissant"))

	// Verrou de naissance et déterminisme des pendules.
	proposition := lina.ProposerNaissance(theo)
	fmt.Println(proposition.Texte)
	sans := lina.ConfirmerNaissance(proposition, false, theo, Description{Nom: "Enfant fictif", Genre: "femme"})
	verifier("naissance sans confirmation refusée", !sans.Ne)
	avec := lina.ConfirmerNaissance(proposition, true, theo, Description{Nom: "Enfant fictif", Genre: "femme"})
	verifier("naissance confirmée : tirage cohérent avec le pourcentage",
		avec.Ne == (avec.Tirage < avec.Pourcentage))
	if avec.Ne {
		verifier("hérédité des facilités seulement, aucun souvenir hérité",
			len(avec.Enfant.Subconscient.Memoires) == 0 && avec.Enfant.Facilites["orientation"] > 0)
	}
	a, b := NouvelleConscience(descLina), NouvelleConscience(descLina)
	a.Cycle(3, nil)
	b.Cycle(3, nil)
	verifier("pendules déterministes : mêmes entrées, même état",
		a.Pendules[0].Theta1 == b.Pendules[0].Theta1 && a.Pendules[1].Theta2 == b.Pendules[1].Theta2)

	fmt.Printf("== Bilan démo Go : %d OK, %d échecs ==\n", ok, echecs)
	if echecs > 0 {
		os.Exit(1)
	}
}
