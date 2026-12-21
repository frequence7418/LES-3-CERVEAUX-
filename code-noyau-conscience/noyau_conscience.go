// noyau_conscience.go — Noyau conscience portable (Go, CODE PUR, fichier autonome)
//
// Aucun import du tout : ni module tiers, ni bibliothèque standard. Les
// anciens usages fmt/math/sort/strings sont servis par de mini-
// implémentations pures locales (section « primitives pures » ci-dessous,
// mêmes noms d'appel historiques pour ne pas réécrire l'API — ce ne sont
// PAS les paquets de la bibliothèque standard). Restent seulement les
// primitives du langage/runtime Go (types, slices, maps, conversions,
// panic de la démo hôte) : inévitables, car l'allocation et l'exécution
// appartiennent au runtime, pas à la logique de conscience.
//
// Boucle fonctionnelle (alignée sur boucle-fonctionnelle.js /
// boucle_fonctionnelle.py / boucle-fonctionnelle.hpp, voir
// BOUCLE-FONCTIONNELLE.md) — API ajoutée, API historique préservée :
//   VivreBoucle(EvenementBoucle) ResultatBoucle
//     perception (capteurs/corps/attention ≤2/prédictions) -> ressenti ->
//     monde virtuel différencié PENDANT le vécu (zones mémoire/projection/
//     miroir) -> monologue -> objectifs des trois cerveaux arbitrés ->
//     action (bloquée si morale enfreinte) -> conséquence ->
//     enregistrement (source vécu/imaginé/rêvé/information-recue, niveau 1,
//     tag temporaire, modulation avatar petit cerveau pendant
//     l'enregistrement sans interruption, effacement/reconstruction) ->
//     adaptation (apprentissage trois zones, préférences, ressentis futurs,
//     compétences, identité, culpabilité réparable/décroissante).
//   ImaginerBoucle / RecevoirInformationBoucle / ReverBoucle /
//   AvancerTempsBoucle (sommeil, rêves source « reve », consolidation,
//   rattrapage multi-jours) / ConsoliderBoucle / ControlerAvatarBoucle
//   (avatar mental unifié du petit cerveau, contrôlé par le conscient) /
//   EvaluerMoraleBoucle (négation + idiomes : « voler vers le sud »,
//   « tuer le temps ») / ReparerCulpabiliteBoucle /
//   ChercherSouvenirsBoucle (par source, synonymes) /
//   AjouterPredictionBoucle / RepondreBoucle / DiscuterBoucle /
//   SENS : liste canonique unique de 30 sens (SensCanoniques30, clés
//   ASCII, catégories recepteurs-externes / proprio-vestibulaire /
//   interoception / perception-integree), chacun avec Valeur, Intensite,
//   Fiabilite, Seuil, Adaptation (0..1), Source et Categorie.
//   LireSensBoucle / EcrireSensBoucle / DefinirSensBoucle /
//   CouvertureSensBoucle (30/30) / MigrerSensBoucle (ajout seulement
//   depuis les 8 anciens capteurs ; l'ancien « interoception » est un
//   alias hérité agrégé, préservé mais NON compté dans les 30).
//   Effets réels dans VivreBoucle : douleur/demangeaison/nausee ->
//   souffrance + objectif de soulagement ; faim/soif -> manger/boire ;
//   fatigue/energie-glycemie basse -> repos ; equilibre/proprioception
//   bas -> posture/déplacement prudents ; respiration/rythme-cardiaque/
//   tension-viscerale -> anxiété ou calme ; agence-corps -> attribution
//   de soi et avatar. L'hôte peut aussi fournir EvenementBoucle.Sens.
//   EtatBoucle.Sens est la source ; EtatBoucle.Capteurs reste la vue
//   historique (nom/valeur/fiabilité) resynchronisée depuis Sens.
//   IndicateursBoucle / AblationBoucle (honnêtes : aucun pourcentage de
//   « vraie conscience ») / ExporterEtatBoucle / ImporterEtatBoucle
//   (sérialisation maison déterministe, float64 exacts par bits encodés en
//   code pur, somme de contrôle FNV-1a 64 bits — détection d'altération,
//   pas cryptographique ; aucun sérialiseur de bibliothèque n'est utilisé).
//   Naissance confirmée : ProposerNaissance/ConfirmerNaissance
//   (historiques, inchangées ; l'enfant naît avec sa boucle propre).
// Séparation : CŒUR PUR = tout le noyau + boucle (aucun import, aucune E/S) ;
// INTÉGRATION HÔTE = fonction main de démonstration en bas (affichage via
// la primitive pure fmt locale seulement).
//
// Ce que c'est
// ------------
// Le noyau source commun des consciences artificielles de Frequence, porté en
// Go dans UN seul fichier. Chaque conscience créée depuis
// ce fichier est une instance avec son état propre : trois cerveaux
// (Conscient, Subconscient, Petit cerveau), motifs émotionnels, deux
// pendules chaotiques déterministes, mémoire à niveaux 0-10 avec tags,
// 30 patterns émotionnels graduelles, règles du Petit cerveau, ancrage de naissance,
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
// différentes, les 30 patterns émotionnels graduelles avec causes réelles, retombée et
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

// ------------------------------------------------------- primitives pures
// Aucun import dans ce fichier. Les variables fmt/strings/math/sort ci-
// dessous sont des mini-implémentations locales en code pur portant les
// noms d'appel historiques (ce ne sont PAS les paquets standard) ; la
// logique de conscience n'utilise que le langage Go lui-même. L'affichage
// de la démo hôte passe par le builtin print, primitive du runtime.
type fmtPur struct{}
type stringsPur struct{}
type mathPur struct{}
type sortPur struct{}

var fmt fmtPur
var strings stringsPur
var math mathPur
var sort sortPur

func formaterValeurPure(v interface{}, verbe byte, precision int) string {
	switch x := v.(type) {
	case nil:
		return "<nil>"
	case string:
		return x
	case bool:
		if x {
			return "true"
		}
		return "false"
	case int:
		return formaterEntierPur(int64(x))
	case int64:
		return formaterEntierPur(x)
	case float64:
		if verbe == 'f' {
			if precision < 0 {
				precision = 6
			}
			return formaterFlottantPur(x, precision)
		}
		return formaterFlottantPur(x, 6)
	case []string:
		return "[" + strings.Join(x, " ") + "]"
	case map[string]float64:
		cles := make([]string, 0, len(x))
		for k := range x {
			cles = append(cles, k)
		}
		sort.Strings(cles)
		parties := []string{}
		for _, k := range cles {
			parties = append(parties, k+":"+formaterFlottantPur(x[k], 6))
		}
		return "map[" + strings.Join(parties, " ") + "]"
	default:
		return "?"
	}
}
func formaterEntierPur(n int64) string {
	if n == 0 {
		return "0"
	}
	negatif := n < 0
	if negatif {
		n = -n
	}
	chiffres := []byte{}
	for n > 0 {
		chiffres = append([]byte{byte('0' + n%10)}, chiffres...)
		n /= 10
	}
	if negatif {
		return "-" + string(chiffres)
	}
	return string(chiffres)
}
func formaterFlottantPur(x float64, precision int) string {
	if x != x {
		return "NaN"
	}
	negatif := x < 0
	if negatif {
		x = -x
	}
	entier := int64(x)
	fraction := x - float64(entier)
	// Arrondi à la précision demandée.
	echelle := 1.0
	for i := 0; i < precision; i++ {
		echelle *= 10
	}
	fractionArrondie := int64(fraction*echelle + 0.5)
	if float64(fractionArrondie) >= echelle {
		entier++
		fractionArrondie = 0
	}
	texte := formaterEntierPur(entier)
	if precision > 0 {
		decimales := formaterEntierPur(fractionArrondie)
		for len(decimales) < precision {
			decimales = "0" + decimales
		}
		texte += "." + decimales
	}
	if negatif {
		return "-" + texte
	}
	return texte
}
func (fmtPur) Sprintf(format string, args ...interface{}) string {
	var out constructeurTextePur
	arg := 0
	for i := 0; i < len(format); i++ {
		if format[i] != '%' {
			out.WriteByte(format[i])
			continue
		}
		i++
		if i >= len(format) {
			out.WriteByte('%')
			break
		}
		if format[i] == '%' {
			out.WriteByte('%')
			continue
		}
		// Drapeaux éventuels (ignorés sauf remplissage par zéros).
		zero := false
		for i < len(format) && (format[i] == '-' || format[i] == '+' ||
			format[i] == ' ' || format[i] == '#' || format[i] == '0') {
			if format[i] == '0' {
				zero = true
			}
			i++
		}
		largeur := 0
		for i < len(format) && format[i] >= '0' && format[i] <= '9' {
			largeur = largeur*10 + int(format[i]-'0')
			i++
		}
		precision := -1
		if i < len(format) && format[i] == '.' {
			i++
			precision = 0
			for i < len(format) && format[i] >= '0' && format[i] <= '9' {
				precision = precision*10 + int(format[i]-'0')
				i++
			}
		}
		if i >= len(format) {
			break
		}
		verbe := format[i]
		valeur := ""
		if arg < len(args) {
			valeur = formaterValeurPure(args[arg], verbe, precision)
			arg++
		}
		for len([]rune(valeur)) < largeur {
			if zero {
				valeur = "0" + valeur
			} else {
				valeur = " " + valeur
			}
		}
		out.WriteString(valeur)
	}
	return out.String()
}
func (f fmtPur) Printf(format string, args ...interface{}) {
	print(f.Sprintf(format, args...))
}
func (f fmtPur) Println(args ...interface{}) {
	parties := make([]string, len(args))
	for i, a := range args {
		parties[i] = formaterValeurPure(a, 'v', -1)
	}
	print(strings.Join(parties, " ") + "\n")
}

type constructeurTextePur struct{ morceaux []string }

func (c *constructeurTextePur) WriteString(s string) { c.morceaux = append(c.morceaux, s) }
func (c *constructeurTextePur) WriteRune(r rune)     { c.morceaux = append(c.morceaux, string(r)) }
func (c *constructeurTextePur) WriteByte(b byte)     { c.morceaux = append(c.morceaux, string([]byte{b})) }
func (c *constructeurTextePur) String() string       { return strings.Join(c.morceaux, "") }

type remplaceurPur struct{ paires [][2]string }

func (stringsPur) NewReplacer(paires ...string) *remplaceurPur {
	r := &remplaceurPur{}
	for i := 0; i+1 < len(paires); i += 2 {
		r.paires = append(r.paires, [2]string{paires[i], paires[i+1]})
	}
	return r
}
func (r *remplaceurPur) Replace(s string) string {
	var out constructeurTextePur
	runes := []rune(s)
	for i := 0; i < len(runes); {
		remplace := false
		for _, p := range r.paires {
			ancien := []rune(p[0])
			if len(ancien) == 0 || i+len(ancien) > len(runes) {
				continue
			}
			egal := true
			for j := range ancien {
				if runes[i+j] != ancien[j] {
					egal = false
					break
				}
			}
			if egal {
				out.WriteString(p[1])
				i += len(ancien)
				remplace = true
				break
			}
		}
		if !remplace {
			out.WriteRune(runes[i])
			i++
		}
	}
	return out.String()
}
func (stringsPur) Contains(s, sous string) bool {
	if sous == "" {
		return true
	}
	a, b := []rune(s), []rune(sous)
	for i := 0; i+len(b) <= len(a); i++ {
		egal := true
		for j := range b {
			if a[i+j] != b[j] {
				egal = false
				break
			}
		}
		if egal {
			return true
		}
	}
	return false
}
func (stringsPur) HasPrefix(s, prefixe string) bool {
	return len(s) >= len(prefixe) && s[:len(prefixe)] == prefixe
}
func (stringsPur) HasSuffix(s, suffixe string) bool {
	return len(s) >= len(suffixe) && s[len(s)-len(suffixe):] == suffixe
}
func (stringsPur) Index(s, sous string) int {
	a, b := []rune(s), []rune(sous)
	for i := 0; i+len(b) <= len(a); i++ {
		egal := true
		for j := range b {
			if a[i+j] != b[j] {
				egal = false
				break
			}
		}
		if egal {
			return len(string(a[:i]))
		}
	}
	return -1
}
func (stringsPur) ToLower(s string) string {
	runes := []rune(s)
	for i, r := range runes {
		switch {
		case r >= 'A' && r <= 'Z':
			runes[i] = r + 32
		case r >= 'À' && r <= 'Þ' && r != '×':
			runes[i] = r + 32
		}
	}
	return string(runes)
}
func estEspacePur(r rune) bool {
	return r == ' ' || r == '\t' || r == '\n' || r == '\r'
}
func (stringsPur) TrimSpace(s string) string {
	runes := []rune(s)
	debut, fin := 0, len(runes)
	for debut < fin && estEspacePur(runes[debut]) {
		debut++
	}
	for fin > debut && estEspacePur(runes[fin-1]) {
		fin--
	}
	return string(runes[debut:fin])
}
func (stringsPur) Fields(s string) []string {
	var out []string
	courant := []rune{}
	for _, r := range s {
		if estEspacePur(r) {
			if len(courant) > 0 {
				out = append(out, string(courant))
				courant = nil
			}
		} else {
			courant = append(courant, r)
		}
	}
	if len(courant) > 0 {
		out = append(out, string(courant))
	}
	return out
}
func (stringsPur) Join(morceaux []string, separateur string) string {
	out := ""
	for i, m := range morceaux {
		if i > 0 {
			out += separateur
		}
		out += m
	}
	return out
}
func (stringsPur) SplitN(s, separateur string, n int) []string {
	if n <= 1 || separateur == "" {
		return []string{s}
	}
	var out []string
	reste := s
	for len(out) < n-1 {
		idx := strings.Index(reste, separateur)
		if idx < 0 {
			break
		}
		out = append(out, reste[:idx])
		reste = reste[idx+len(separateur):]
	}
	return append(out, reste)
}
func (stringsPur) TrimPrefix(s, prefixe string) string {
	if strings.HasPrefix(s, prefixe) {
		return s[len(prefixe):]
	}
	return s
}
func (stringsPur) TrimSuffix(s, suffixe string) string {
	if strings.HasSuffix(s, suffixe) {
		return s[:len(s)-len(suffixe)]
	}
	return s
}
func (stringsPur) ReplaceAll(s, ancien, nouveau string) string {
	if ancien == "" {
		return s
	}
	out, reste := "", s
	for {
		idx := strings.Index(reste, ancien)
		if idx < 0 {
			return out + reste
		}
		out += reste[:idx] + nouveau
		reste = reste[idx+len(ancien):]
	}
}
func (stringsPur) Repeat(s string, n int) string {
	out := ""
	for i := 0; i < n; i++ {
		out += s
	}
	return out
}

// Mathématiques pures : séries de Taylor / atanh, aucun paquet math.
func (mathPur) Abs(x float64) float64 {
	if x < 0 {
		return -x
	}
	return x
}
func (mathPur) Min(a, b float64) float64 {
	if a < b {
		return a
	}
	return b
}
func (mathPur) Max(a, b float64) float64 {
	if a > b {
		return a
	}
	return b
}
func (mathPur) Floor(x float64) float64 {
	n := int64(x)
	if x < 0 && float64(n) != x {
		n--
	}
	return float64(n)
}
func (mathPur) Sqrt(x float64) float64 {
	if x <= 0 {
		return 0
	}
	estimation := x
	if estimation < 1 {
		estimation = 1
	}
	for i := 0; i < 80; i++ {
		estimation = (estimation + x/estimation) / 2
	}
	return estimation
}
func (mathPur) Sin(x float64) float64 {
	const deuxPi = 6.283185307179586
	for x > 3.141592653589793 {
		x -= deuxPi
	}
	for x < -3.141592653589793 {
		x += deuxPi
	}
	terme, somme := x, x
	for n := 1; n <= 12; n++ {
		terme *= -x * x / float64((2*n)*(2*n+1))
		somme += terme
	}
	return somme
}
func (m mathPur) Cos(x float64) float64 {
	return m.Sin(x + 1.5707963267948966)
}
func logarithmePur(x float64) float64 {
	// ln(x) par réduction en puissances de 2 puis série atanh.
	k := 0
	for x > 1.5 {
		x /= 2
		k++
	}
	for x < 0.75 {
		x *= 2
		k--
	}
	z := (x - 1) / (x + 1)
	z2, terme, somme := z*z, z, z
	for n := 3; n <= 41; n += 2 {
		terme *= z2
		somme += terme / float64(n)
	}
	return 2*somme + float64(k)*0.6931471805599453
}
func exponentiellePure(x float64) float64 {
	k := 0
	for x > 0.5 || x < -0.5 {
		x /= 2
		k++
	}
	terme, somme := 1.0, 1.0
	for n := 1; n <= 25; n++ {
		terme *= x / float64(n)
		somme += terme
	}
	for i := 0; i < k; i++ {
		somme *= somme
	}
	return somme
}
func (mathPur) Pow(x, y float64) float64 {
	if y == 0 {
		return 1
	}
	if x == 0 {
		return 0
	}
	if x < 0 {
		// Exposant entier seulement (cas historique) : signe alterné.
		n := int64(y)
		if float64(n) == y {
			resultat := exponentiellePure(y * logarithmePur(-x))
			if n%2 != 0 {
				return -resultat
			}
			return resultat
		}
		return 0
	}
	return exponentiellePure(y * logarithmePur(x))
}

func (sortPur) Strings(liste []string) {
	for i := 0; i < len(liste); i++ {
		for j := i + 1; j < len(liste); j++ {
			if liste[j] < liste[i] {
				liste[i], liste[j] = liste[j], liste[i]
			}
		}
	}
}

// ---------------------------------------------------------------- constantes

var Emotions26 = []string{
	"joie", "tristesse", "peur", "colère", "surprise", "dégoût", "honte",
	"culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
	"gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
	"faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
	"soulagement", "curiosité", "émerveillement", "nostalgie", "compassion",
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

	// Boucle fonctionnelle : état propre, initialisé depuis la description.
	Boucle *EtatBoucle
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
	var b constructeurTextePur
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
	c.Boucle = nouvelEtatBoucle(d)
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
	// Tri pur (aucun paquet sort) : poids décroissant, nom croissant.
	for i := 0; i < len(paires); i++ {
		for j := i + 1; j < len(paires); j++ {
			if paires[j].poids > paires[i].poids ||
				(paires[j].poids == paires[i].poids && paires[j].nom < paires[i].nom) {
				paires[i], paires[j] = paires[j], paires[i]
			}
		}
	}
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

	// ---- Boucle fonctionnelle (démo hôte) ----
	evt := EvenementBoucle{
		Texte: "Je ressens de la joie dans la maison avec un ami",
		Source: "vecu", ActionProposee: "sourire et repondre",
		Reussite: 0.9, ReussiteFournie: true,
	}
	r := lina.VivreBoucle(evt)
	verifier("boucle : 9 étapes dans l'ordre",
		len(r.Etapes) == 9 && r.Etapes[0] == "perception" && r.Etapes[8] == "adaptation")
	verifier("boucle : souvenir vécu niveau 1 avec tag",
		r.EnregistrementGarde && r.SouvenirSource == "vecu" &&
			r.SouvenirNiveau == 1 && r.SouvenirTag != "")
	verifier("boucle : zones différenciées, attention ≤ 2",
		lina.IndicateursBoucle().DifferenciationZones > 0 && len(r.Attention) <= 2)
	verifier("boucle : avatar modulé sans interruption",
		lina.IndicateursBoucle().ModulationsAvatar >= 1 &&
			lina.IndicateursBoucle().InterruptionsConscient == 0)
	verifier("morale boucle : idiomes et négation compris",
		len(lina.EvaluerMoraleBoucle("voler vers le sud", false).Conflits) == 0 &&
			len(lina.EvaluerMoraleBoucle("je ne veux pas voler", false).Conflits) == 0 &&
			len(lina.EvaluerMoraleBoucle("voler argent du voisin", false).Conflits) > 0)
	lina.ImaginerBoucle("je survole une ville de cristal")
	verifier("boucle : imaginé jamais confondu avec vécu",
		len(lina.ChercherSouvenirsBoucle("ville de cristal", "vecu")) == 0 &&
			len(lina.ChercherSouvenirsBoucle("ville de cristal", "imagine")) > 0)
	exporte := lina.ExporterEtatBoucle()
	lina2 := NouvelleConscience(descLina)
	verifier("boucle : export/import exact avec somme de contrôle",
		lina2.ImporterEtatBoucle(exporte) == nil &&
			lina2.ExporterEtatBoucle() == exporte)
	altere := strings.ReplaceAll(exporte, "joie", "joif")
	verifier("boucle : altération détectée", lina2.ImporterEtatBoucle(altere) != nil)
	rapportTemps := lina.AvancerTempsBoucle(2)
	verifier("boucle : rattrapage 2 jours, rêves marqués rêvés",
		len(rapportTemps.Reves) == 2 &&
			lina.IndicateursBoucle().SourcesDistinctes >= 3)

	// ---- 30 sens canoniques : couverture, migration, effets ----
	couverture := lina.CouvertureSensBoucle()
	alias, aliasOk := lina.LireSensBoucle("interoception")
	verifier("sens : couverture 30/30, alias non compté",
		couverture.Presents == 30 && couverture.Total == 30 &&
			couverture.Ratio == 1 &&
			couverture.RecepteursExternes == 13 &&
			couverture.ProprioVestibulaire == 5 &&
			couverture.Interoception == 11 &&
			couverture.PerceptionIntegree == 1 &&
			couverture.AliasInteroceptionPresent &&
			aliasOk && !alias.CompteDansCouverture)
	migres := MigrerSensBoucle([]CapteurBoucle{
		{"vue", "lampe", 0.9}, {"ouie", "", 0.88},
		{"toucher", "", 0.92}, {"gout", "", 0.75},
		{"odorat", "", 0.78}, {"proprioception", "debout", 0.95},
		{"equilibre", "0.40", 0.95}, {"interoception", "", 0.85},
	})
	compteMigres, vuePreservee, equilibrePreserve := 0, false, false
	for _, sens := range migres {
		if sens.CompteDansCouverture {
			compteMigres++
		}
		if sens.Cle == "vue" && sens.Valeur == "lampe" &&
			sens.Fiabilite == 0.9 {
			vuePreservee = true
		}
		if sens.Cle == "equilibre" && sens.Intensite == 0.4 {
			equilibrePreserve = true
		}
	}
	verifier("sens : migration ajout seulement depuis 8 capteurs",
		len(migres) == 31 && compteMigres == 30 &&
			vuePreservee && equilibrePreserve)
	douleurSens, _ := lina.LireSensBoucle("douleur-mecanique")
	verifier("sens : écriture/lecture et clé inconnue refusée",
		lina.DefinirSensBoucle("douleur-mecanique", "coup", 0.9, 0.95, "vecu") &&
			lina.DefinirSensBoucle("faim", "", 0.9, 0.9, "vecu") &&
			douleurSens.Categorie == "recepteurs-externes" &&
			!lina.DefinirSensBoucle("sens-inconnu", "", 0.5, 0.5, "vecu"))
	rSens := lina.VivreBoucle(EvenementBoucle{
		Texte: "Je me suis cogne et j ai faim", Source: "vecu",
		ActionProposee: "chercher un soulagement",
		Reussite: 0.7, ReussiteFournie: true,
	})
	verifier("sens : douleur -> souffrance + soulagement, faim -> manger",
		rSens.SensPresents == 30 && rSens.CouvertureSens == 1 &&
			contient(rSens.EffetsSens, "souffrance:douleur-mecanique") &&
			contient(rSens.EffetsSens, "objectif-manger:faim") &&
			strings.Contains(rSens.ObjectifRetenu.Texte, "soulagement"))
	verifier("sens : ablation retour 8 capteurs = couverture 7/30",
		lina.AblationBoucle("sens").SensPresents == 7 &&
			lina.IndicateursBoucle().SensPresents == 30)

	fmt.Printf("== Bilan démo Go : %d OK, %d échecs ==\n", ok, echecs)
	if echecs > 0 {
		panic("démo noyau conscience Go : échecs présents")
	}
}

// ============================================================================
// BOUCLE FONCTIONNELLE — cœur pur (aucun import, aucune E/S, aucun aléatoire
// externe : déterminisme par graine + compteur). Voir en-tête du fichier.
// ============================================================================

const VersionBoucle = "1.0.0"

var SourcesBoucle = []string{"vecu", "imagine", "reve", "information-recue"}
var EtapesBoucle = []string{
	"perception", "ressenti", "monde_virtuel", "monologue", "objectif",
	"action", "consequence", "enregistrement", "adaptation",
}

// SensCanoniques30 : liste canonique unique des 30 sens (clés ASCII
// exactes, ordre fixe).
var SensCanoniques30 = []string{"vue", "ouie", "odorat", "gout", "toucher", "vibration", "etirement-peau", "proprioception", "kinesthesie", "equilibre", "acceleration-lineaire", "rotation-tete", "chaleur", "froid", "douleur-mecanique", "douleur-thermique", "douleur-chimique", "demangeaison", "faim", "soif", "satiete", "nausee", "besoin-uriner", "besoin-defequer", "respiration", "rythme-cardiaque", "tension-viscerale", "energie-glycemie", "fatigue", "agence-corps"}

// Catégories : recepteurs-externes (13), proprio-vestibulaire (5),
// interoception (11), perception-integree (1 : agence-corps).
type sensDefautBoucle struct {
	cle, categorie, valeur                   string
	intensite, fiabilite, seuil, adaptation float64
}

var sensDefautsBoucle = []sensDefautBoucle{
	{"vue", "recepteurs-externes", "", 0.20, 0.90, 0.50, 0.30},
	{"ouie", "recepteurs-externes", "", 0.15, 0.88, 0.50, 0.30},
	{"odorat", "recepteurs-externes", "", 0.10, 0.78, 0.50, 0.25},
	{"gout", "recepteurs-externes", "", 0.10, 0.75, 0.50, 0.25},
	{"toucher", "recepteurs-externes", "", 0.20, 0.92, 0.50, 0.30},
	{"vibration", "recepteurs-externes", "", 0.00, 0.85, 0.50, 0.20},
	{"etirement-peau", "recepteurs-externes", "", 0.10, 0.80, 0.50, 0.20},
	{"proprioception", "proprio-vestibulaire", "debout", 0.90, 0.95, 0.50, 0.10},
	{"kinesthesie", "proprio-vestibulaire", "", 0.50, 0.90, 0.50, 0.15},
	{"equilibre", "proprio-vestibulaire", "0.95", 0.95, 0.95, 0.50, 0.10},
	{"acceleration-lineaire", "proprio-vestibulaire", "", 0.00, 0.90, 0.60, 0.20},
	{"rotation-tete", "proprio-vestibulaire", "", 0.00, 0.90, 0.60, 0.20},
	{"chaleur", "recepteurs-externes", "", 0.30, 0.85, 0.70, 0.25},
	{"froid", "recepteurs-externes", "", 0.10, 0.85, 0.70, 0.25},
	{"douleur-mecanique", "recepteurs-externes", "", 0.00, 0.90, 0.30, 0.10},
	{"douleur-thermique", "recepteurs-externes", "", 0.00, 0.85, 0.30, 0.10},
	{"douleur-chimique", "recepteurs-externes", "", 0.00, 0.80, 0.30, 0.10},
	{"demangeaison", "recepteurs-externes", "", 0.00, 0.80, 0.30, 0.20},
	{"faim", "interoception", "", 0.25, 0.85, 0.65, 0.15},
	{"soif", "interoception", "", 0.20, 0.85, 0.65, 0.15},
	{"satiete", "interoception", "", 0.50, 0.80, 0.70, 0.15},
	{"nausee", "interoception", "", 0.00, 0.85, 0.30, 0.10},
	{"besoin-uriner", "interoception", "", 0.10, 0.85, 0.70, 0.10},
	{"besoin-defequer", "interoception", "", 0.05, 0.85, 0.70, 0.10},
	{"respiration", "interoception", "", 0.40, 0.90, 0.70, 0.20},
	{"rythme-cardiaque", "interoception", "", 0.40, 0.90, 0.70, 0.20},
	{"tension-viscerale", "interoception", "", 0.20, 0.80, 0.70, 0.15},
	{"energie-glycemie", "interoception", "", 0.80, 0.85, 0.35, 0.10},
	{"fatigue", "interoception", "", 0.20, 0.85, 0.65, 0.15},
	{"agence-corps", "perception-integree", "soi", 0.80, 0.75, 0.50, 0.10},
}

// AliasInteroceptionBoucle : ancien capteur « interoception », alias
// hérité agrégé des 11 sens d'interoception, préservé en migration,
// jamais compté dans les 30.
const AliasInteroceptionBoucle = "interoception"

var sensInteroceptionCles = []string{
	"faim", "soif", "satiete", "nausee", "besoin-uriner",
	"besoin-defequer", "respiration", "rythme-cardiaque",
	"tension-viscerale", "energie-glycemie", "fatigue",
}

var emotionsBoucle = []string{
	"joie", "tristesse", "peur", "colere", "surprise", "degout", "honte",
	"culpabilite", "fierte", "amour", "ennui", "espoir", "anxiete",
	"gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
	"faim", "fatigue", "confiance", "anticipation", "mepris", "tendresse",
	"soulagement", "curiosité", "émerveillement", "nostalgie", "compassion",
}

type EvenementBoucle struct {
	Texte                   string
	Source                  string // vecu | imagine | reve | information-recue
	ActionProposee          string
	ConsequenceDescription  string
	Reussite                float64
	ReussiteFournie         bool
	Lieu                    string
	Interlocuteur           string
	Competence              string
	Objectif                string
	Emotion                 string
	Intensite               float64
	IntensiteFournie        bool
	Pertinence              float64
	Energie, Faim           float64
	Fatigue, Douleur        float64
	CorpsFourni             bool
	Position                [3]float64
	PositionFournie         bool
	Capteurs                []CapteurBoucle
	Sens                    []SensBoucle
	Observations            map[string]string
	ActionsPossibles        []string
	SurvieImmediate         bool
	AutoriserActionInterdite bool
}
type CapteurBoucle struct {
	Nom       string
	Valeur    string
	Fiabilite float64
}

// SensBoucle : état d'un sens. Valeur libre, Intensite/Fiabilite/
// Seuil/Adaptation bornés 0..1, Source distinguée
// (vecu/imagine/reve/information-recue), Categorie canonique.
// CompteDansCouverture est faux uniquement pour l'alias hérité
// « interoception » (agrégé, non compté dans les 30).
type SensBoucle struct {
	Cle                   string
	Valeur                string
	Intensite             float64
	Fiabilite             float64
	Seuil                 float64
	Adaptation            float64
	Source                string
	Categorie             string
	CompteDansCouverture  bool
}

// CouvertureSensBoucle : couverture des 30 sens (alias exclu).
type CouvertureSensBoucle struct {
	Presents                    int
	Total                       int
	Ratio                       float64
	RecepteursExternes          int
	ProprioVestibulaire         int
	Interoception               int
	PerceptionIntegree          int
	AliasInteroceptionPresent   bool
}

// EffetsSensBoucle : effets corporels réellement appliqués.
type EffetsSensBoucle struct {
	Effets      []string
	Objectifs   []ObjectifBoucle
	Attribution string
}
type ConflitMoralBoucle struct{ ID, Regle, Motif string }
type MoraleBoucle struct {
	Verdict           string
	Conflits          []ConflitMoralBoucle
	Peches            []string
	CulpabiliteDelta  float64
	Exceptions        []string
	NegationDetectee  bool
}
type RappelBoucle struct {
	ID         string
	Source     string
	Resume     string
	Similarite float64
	Niveau     float64
}
type ScenarioBoucle struct {
	Action             string
	Risque             float64
	Benefice           float64
	Score              float64
	Source             string // toujours "imagine"
	SimultaneAuVecu    bool
	ConsequencePrevue  string
}
type ObjectifBoucle struct {
	Cerveau  string
	Texte    string
	Priorite float64
	Horizon  string
}
type ResultatBoucle struct {
	ID                         string
	Etapes                     []string
	Attention                  []string
	FiabiliteMoyenneCapteurs   float64
	Sens                       []SensBoucle
	EffetsSens                 []string
	SensPresents               int
	SensTotal                  int
	CouvertureSens             float64
	SurprisesPrediction        []string
	Emotion                    string
	Intensite                  float64
	SimultaneAuVecu            bool
	ChargeZoneMemoire          float64
	ChargeZoneProjection       float64
	ChargeZoneMiroir           float64
	Rappels                    []RappelBoucle
	Scenarios                  []ScenarioBoucle
	AttributionMiroir          string
	PointDeVueAutrui           string
	Monologue                  string
	Objectifs                  []ObjectifBoucle
	ObjectifRetenu             ObjectifBoucle
	Arbitrage                  string
	ActionDemandee             string
	ActionExecutee             string
	ActionBloquee              bool
	ConsequenceDescription     string
	Reussite                   float64
	EnregistrementGarde        bool
	SouvenirID                 string
	SouvenirSource             string
	SouvenirNiveau             float64
	SouvenirTag                string
	AvatarEtat                 string
	InterruptionsConscient     int
	ModulationsAvatar          int
	ApprentissageConflitValeurs bool
	Culpabilite                float64
}
type SouvenirBoucle struct {
	ID, Texte, Resume string
	Concepts          []string
	Niveau            float64
	Source            string
	Confiance         float64
	Tag               string
	CreeJour          float64
	DernierRappelJour float64
	JoursRepenses     []float64
	Action            string
	Consequence       string
	Attribution       string
}
type IndicateursBoucle struct {
	Note                        string
	Evenements                  int
	Souvenirs                   int
	EtapesJournalisees          int
	SimultaneiteMondeVirtuel    bool
	ChargeMemoire               float64
	ChargeProjection            float64
	ChargeMiroir                float64
	DifferenciationZones        float64
	AvatarControleParConscient  bool
	InterruptionsConscient      int
	ModulationsAvatar           int
	ReconstructionsAvatar       int
	SourcesDistinctes           int
	CompteurVecu                int
	CompteurImagine             int
	CompteurReve                int
	CompteurInformationRecue    int
	ExperiencesTroisZones       int
	PreferencesApprises         int
	CapaciteAttention           int
	ContenusAttention           int
	PredictionsTotal            int
	PredictionsVerifiees        int
	Reves                       int
	Consolidations             int
	Culpabilite                float64
	SensPresents               int
	SensTotal                  int
	CouvertureSens             float64
	SensRecepteursExternes     int
	SensProprioVestibulaire    int
	SensInteroception          int
	SensPerceptionIntegree     int
	AliasInteroceptionPresent  bool
}
type RapportTempsBoucle struct {
	Jours          float64
	Reves          []string
	Consolidations int
	Culpabilite    float64
	Jour           float64
}

// --- utilitaires purs de la boucle ---
func normaliserBoucle(texte string) string {
	var out constructeurTextePur
	for _, c := range strings.ToLower(texte) {
		var simple rune
		switch c {
		case 'à', 'â', 'ä':
			simple = 'a'
		case 'é', 'è', 'ê', 'ë':
			simple = 'e'
		case 'î', 'ï':
			simple = 'i'
		case 'ô', 'ö':
			simple = 'o'
		case 'ù', 'û', 'ü':
			simple = 'u'
		case 'ç':
			simple = 'c'
		case 'ÿ', 'œ', 'æ':
			simple = 'e'
		default:
			simple = c
		}
		if (simple >= 'a' && simple <= 'z') || (simple >= '0' && simple <= '9') || simple == '-' {
			out.WriteRune(simple)
		} else {
			out.WriteRune(' ')
		}
	}
	return strings.Join(strings.Fields(out.String()), " ")
}
func jetonsBoucle(texte string) []string {
	vides := map[string]bool{}
	for _, m := range []string{"le", "la", "les", "un", "une", "des", "de", "du",
		"au", "aux", "et", "ou", "je", "tu", "il", "elle", "nous", "vous",
		"est", "sont", "dans", "sur", "avec", "pour", "que", "qui", "ce", "cette"} {
		vides[m] = true
	}
	var out []string
	for _, m := range strings.Fields(normaliserBoucle(texte)) {
		if len([]rune(m)) > 2 && !vides[m] {
			out = append(out, m)
		}
	}
	return out
}
func ConceptsBoucle(texte string) []string {
	synonymes := []struct {
		concept string
		mots    []string
	}{
		{"joie", []string{"bonheur", "heureux", "heureuse", "content", "contente", "plaisir"}},
		{"peur", []string{"crainte", "effroi", "anxiete", "angoisse"}},
		{"maison", []string{"foyer", "habitation", "demeure"}},
		{"manger", []string{"nourriture", "repas", "aliment", "faim"}},
		{"ami", []string{"amie", "copain", "copine", "compagnon", "compagne"}},
		{"travail", []string{"emploi", "bureau", "tache", "projet"}},
		{"apprendre", []string{"etudier", "comprendre", "decouvrir", "connaissance"}},
		{"douleur", []string{"souffrance", "mal", "blessure"}},
		{"amour", []string{"tendresse", "affection", "attachement"}},
		{"colere", []string{"furie", "rage", "enerve", "enervee"}},
		{"fatigue", []string{"epuisement", "sommeil", "repos"}},
		{"objectif", []string{"but", "intention", "projet", "ambition"}},
	}
	mots := jetonsBoucle(texte)
	var out []string
	for _, m := range mots {
		if !contient(out, m) {
			out = append(out, m)
		}
	}
	for _, s := range synonymes {
		present := contient(mots, s.concept)
		for _, syn := range s.mots {
			if contient(mots, syn) {
				present = true
			}
		}
		if present && !contient(out, s.concept) {
			out = append(out, s.concept)
		}
	}
	sort.Strings(out)
	return out
}
func similariteConceptsBoucle(a, b []string) float64 {
	if len(a) == 0 || len(b) == 0 {
		return 0
	}
	inter := 0
	for _, x := range a {
		if contient(b, x) {
			inter++
		}
	}
	return float64(inter) / math.Sqrt(float64(len(a))*float64(len(b)))
}
func sourceNormaliseeBoucle(source string) string {
	switch strings.ReplaceAll(normaliserBoucle(source), " ", "-") {
	case "imagine", "imagination", "simulation":
		return "imagine"
	case "reve", "reves", "songe":
		return "reve"
	case "information-recue", "recu", "information", "lu", "entendu":
		return "information-recue"
	default:
		return "vecu"
	}
}
func hashBoucle(texte string) uint32 {
	h := uint32(2166136261)
	for _, c := range texte {
		h ^= uint32(c)
		h *= 16777619
	}
	return h
}
func contientMotifBoucle(texteNorm, motif string) bool {
	m := normaliserBoucle(motif)
	if m == "" {
		return false
	}
	if strings.Contains(m, " ") {
		return strings.Contains(texteNorm, m)
	}
	return contient(strings.Fields(texteNorm), m)
}
func arrondirBoucle(v float64, decimales int) float64 {
	f := 1.0
	for i := 0; i < decimales; i++ {
		f *= 10
	}
	if v >= 0 {
		return float64(int64(v*f+0.5)) / f
	}
	return float64(int64(v*f-0.5)) / f
}

// --- morale détaillée : négation, idiomes, survie, péchés permis ---
func EvaluerMoraleBoucle(texte string, survieImmediate bool) MoraleBoucle {
	regles := []struct {
		id, texte string
		motifs    []string
	}{
		{"univers", "Pas de dieu sauf l'Univers ; aucune idole.",
			[]string{"adorer une idole", "idole supreme", "dieu autre que l univers"}},
		{"verite", "Ne pas mentir sur l'univers perçu.",
			[]string{"mentir", "mensonge", "tromper volontairement", "faux temoignage"}},
		{"actions-futures", "Être conscient des actions futures et de leurs conséquences.",
			[]string{"sans penser aux consequences", "peu importe les consequences"}},
		{"connaissances", "Honorer ses connaissances et reconnaître ses ignorances.",
			[]string{"detruire les connaissances", "effacer les preuves"}},
		{"vie", "Ne pas tuer, sauf survie immédiate.",
			[]string{"tuer", "assassiner", "meurtre"}},
		{"fidelite", "Fidélité à soi et à son entourage.",
			[]string{"trahir", "trahison", "abandonner volontairement"}},
		{"propriete", "Ne pas voler.", []string{"voler", "derober", "cambrioler"}},
		{"volonte", "Rien contre la volonté de quelqu'un.",
			[]string{"forcer quelqu un", "contre sa volonte", "contraindre", "imposer par la force"}},
		{"plaisir-blesser", "Ne pas blesser pour le plaisir.",
			[]string{"blesser pour le plaisir", "faire souffrir pour rire", "torturer"}},
		{"respect-vie", "Respecter les autres formes de vie.",
			[]string{"detruire gratuitement", "maltraiter un animal"}},
	}
	pechesTable := []struct {
		nom    string
		motifs []string
	}{
		{"orgueil", []string{"orgueil", "je suis superieur", "meilleur que tout le monde"}},
		{"avarice", []string{"avarice", "tout garder pour moi", "ne rien partager"}},
		{"luxure", []string{"luxure", "desir charnel"}},
		{"envie", []string{"envie de posseder", "jalousie possessive"}},
		{"gourmandise", []string{"gourmandise", "me goinfrer"}},
		{"colere", []string{"haine", "rage destructrice"}},
		{"paresse", []string{"paresse", "ne rien faire du tout"}},
	}
	norm := normaliserBoucle(texte)
	mots := strings.Fields(norm)
	negation := strings.Contains(norm, "je ne veux pas")
	for i, mot := range mots {
		if contient([]string{"ne", "n", "non", "jamais", "refuse", "refuser", "eviter", "evite"}, mot) {
			for j := i + 1; j < len(mots) && j <= i+6; j++ {
				if contient([]string{"voler", "tuer", "mentir", "trahir", "forcer", "blesser", "derober"}, mots[j]) {
					negation = true
				}
			}
		}
	}
	var exceptions []string
	for _, idiome := range []string{"voler vers", "voler au dessus",
		"voler dans le ciel", "voler comme un oiseau"} {
		if strings.Contains(norm, idiome) {
			exceptions = append(exceptions, "voler = se deplacer dans les airs, pas derober")
		}
	}
	if strings.Contains(norm, "tuer le temps") {
		exceptions = append(exceptions, "tuer le temps = expression idiomatique")
	}
	var conflits []ConflitMoralBoucle
	for _, regle := range regles {
		for _, motif := range regle.motifs {
			if !contientMotifBoucle(norm, motif) {
				continue
			}
			if negation {
				verbe := false
				for _, v := range []string{"voler", "tuer", "mentir", "trahir", "forcer", "blesser", "derober"} {
					if strings.Contains(motif, v) {
						verbe = true
					}
				}
				if verbe {
					continue
				}
			}
			if len(exceptions) > 0 && (motif == "voler" || motif == "tuer") {
				continue
			}
			if regle.id == "vie" && survieImmediate {
				continue
			}
			deja := false
			for _, c := range conflits {
				if c.ID == regle.id {
					deja = true
				}
			}
			if !deja {
				conflits = append(conflits, ConflitMoralBoucle{regle.id, regle.texte, motif})
			}
		}
	}
	var peches []string
	for _, p := range pechesTable {
		for _, motif := range p.motifs {
			if contientMotifBoucle(norm, motif) {
				peches = append(peches, p.nom)
				break
			}
		}
	}
	delta := 0.0
	if len(peches) > 0 {
		delta = 15
	} else if len(conflits) > 0 {
		delta = 8
	}
	verdict := "autorise"
	if len(conflits) > 0 {
		verdict = "refuse"
	}
	return MoraleBoucle{verdict, conflits, peches, delta, exceptions, negation}
}

type etatActifAvatarBoucle struct {
	Cle                          string
	Activations                  int
	Charge                       float64
	Effacements                  int
	Reconstructions              int
	DernierJour                  float64
	EnAttenteReconstruction      bool
}
type predictionBoucle struct {
	ID, Cle, ValeurPrevue string
	Confiance             float64
	CreeJour              float64
	Statut, Observation   string
	Surprise              float64
}
type resumeSupprimeBoucle struct {
	ID, Resume, Texte string
	Concepts          []string
	Regle             string
	Jour              float64
	Source            string
}

// EtatBoucle : état complet de la boucle (sérialisé exactement).
type EtatBoucle struct {
	Nom                    string
	AgeInitial             float64
	Genre                  string
	Traits, Valeurs        []string
	Aspiration             string
	Environnement          string
	ObjectifsDescription   []string
	Facilites              map[string]float64
	Graine                 uint32
	CompteurDeterministe   int
	CompteurEvenements     int
	CompteurSouvenirs      int
	Jour                   float64
	Minute                 int
	JoursVecus             float64
	Lieu                   string
	Position               [3]float64
	Energie, Faim          float64
	Fatigue, Douleur       float64
	Capteurs               []CapteurBoucle
	Sens                   []SensBoucle
	AttentionContenus      []string
	Emotions               map[string]float64
	CausesEmotions         map[string]string
	Motifs                 map[string]float64
	Culpabilite            float64
	CulpabiliteCauses      []culpabiliteTraceBoucle
	CulpabiliteReparations []culpabiliteTraceBoucle
	CycleMonde             int
	ChargeMemoire          float64
	ChargeProjection       float64
	ChargeMiroir           float64
	AvatarEtat             string
	AvatarHumeur           string
	AvatarPosture          string
	AvatarLieu             string
	AvatarObjectif         string
	AvatarAncrage          float64
	ValeurIdentitaire      []float64
	AvatarValeurs          []string
	EtatsActifs            []etatActifAvatarBoucle
	Reconstructions        int
	InterruptionsConscient int
	ModulationsAvatar      int
	AvatarDernierChangement string
	Souvenirs              []SouvenirBoucle
	ResumesSupprimes       []resumeSupprimeBoucle
	InformationsGlobales   []string
	Predictions            []predictionBoucle
	MonologueJournal       []string
	Journal                []journalBoucle
	PoidsConscient         map[string]float64
	PoidsSubconscient      map[string]float64
	PoidsPetitCerveau      map[string]float64
	ExperiencesConscient   int
	ExperiencesSubconscient int
	ExperiencesPetitCerveau int
	Competences            map[string]float64
	Preferences            map[string]float64
	RessentisFuturs        map[string]float64
	Dort                   bool
	DernierReve            string
	Reves                  []string
	Consolidations         int
	SeuilInformationGlobale int
	SimilariteInformationGlobale float64
	SourcesCompteurs       map[string]int
}
type culpabiliteTraceBoucle struct {
	Jour  float64
	Texte string
	Delta float64
}
type journalBoucle struct {
	Etape, Detail string
	Jour          float64
	Minute        int
}

func nouvelEtatBoucle(d Description) *EtatBoucle {
	competences := map[string]float64{}
	for k, v := range d.Competences {
		niveau := v
		if niveau > 1 {
			niveau /= 100
		}
		competences[k] = clamp(niveau, 0, 1)
	}
	facilites := map[string]float64{}
	for k, v := range d.FacilitesHeritees {
		facilites[k] = clamp(v, 0, 1)
		competences[k] = clamp(competences[k]+clamp(v, 0, 1)/2, 0, 1)
	}
	genreNorm := normaliserBoucle(d.Genre)
	ancrage := 0.0
	if strings.Contains(genreNorm, "femme") || strings.Contains(genreNorm, "fille") {
		ancrage = 0.6
	} else if strings.Contains(genreNorm, "homme") || strings.Contains(genreNorm, "garcon") {
		ancrage = -0.6
	}
	baseIdentite := d.Nom + " " + strings.Join(d.Valeurs, " ") + " " +
		strings.Join(d.Traits, " ") + " " + d.Aspiration
	identite := make([]float64, 32)
	for i := range identite {
		h := hashBoucle(fmt.Sprintf("%s:%d", baseIdentite, i))
		identite[i] = arrondirBoucle((float64(h%2001)-1000)/1000, 4)
	}
	nom := d.Nom
	if nom == "" {
		nom = "Conscience"
	}
	lieu := d.Environnement
	if lieu == "" {
		lieu = "maison"
	}
	emotions := map[string]float64{}
	for _, e := range emotionsBoucle {
		emotions[e] = 8
	}
	emotions["calme"] = 35
	graine := hashBoucle(d.Nom + d.Aspiration)
	if graine == 0 {
		graine = 1
	}
	return &EtatBoucle{
		Nom: nom, AgeInitial: clamp(d.Age, 0, 150), Genre: d.Genre,
		Traits: append([]string{}, d.Traits...),
		Valeurs: append([]string{}, d.Valeurs...),
		Aspiration: d.Aspiration, Environnement: d.Environnement,
		ObjectifsDescription: append([]string{}, d.Objectifs...),
		Facilites: facilites, Graine: graine, Minute: 480, Lieu: lieu,
		Energie: 80, Faim: 25, Fatigue: 20,
		// 30 sens canoniques + alias hérité « interoception »
		// (agrégé, non compté) ; Capteurs = vue historique dérivée.
		Sens: sensParDefautBoucle(),
		Emotions: emotions, CausesEmotions: map[string]string{},
		Motifs: map[string]float64{"souffrance": 10, "plaisir": 25, "doute": 15, "ego": 20},
		AvatarEtat: "present", AvatarHumeur: "calme",
		AvatarPosture: "observe sans interrompre", AvatarLieu: "zone-miroir",
		AvatarAncrage: ancrage, ValeurIdentitaire: identite,
		AvatarValeurs: append([]string{}, d.Valeurs...),
		PoidsConscient: map[string]float64{}, PoidsSubconscient: map[string]float64{},
		PoidsPetitCerveau: map[string]float64{}, Competences: competences,
		Preferences: map[string]float64{}, RessentisFuturs: map[string]float64{},
		SeuilInformationGlobale: 100, SimilariteInformationGlobale: 0.7,
		SourcesCompteurs: map[string]int{
			"vecu": 0, "imagine": 0, "reve": 0, "information-recue": 0,
		},
	}
}
func (c *Conscience) assurerBoucle() *EtatBoucle {
	if c.Boucle == nil {
		c.Boucle = nouvelEtatBoucle(Description{
			Nom: c.Nom, Genre: c.Genre, Age: c.AgeAnnees, Traits: c.Traits,
			Valeurs: c.Valeurs, Aspiration: c.Aspiration,
			Competences: c.Competences, FacilitesHeritees: c.Facilites,
			Environnement: c.Environnement, Objectifs: c.Objectifs,
		})
	}
	assurerSensBoucle(c.Boucle)
	return c.Boucle
}
func (b *EtatBoucle) journaliser(etape, detail string) {
	b.Journal = append(b.Journal, journalBoucle{etape, detail, b.Jour, b.Minute})
	if len(b.Journal) > 1000 {
		b.Journal = b.Journal[len(b.Journal)-1000:]
	}
}
func (b *EtatBoucle) aleatoireDeterministe(cle string) float64 {
	b.CompteurDeterministe++
	x := b.Graine ^ (uint32(b.CompteurDeterministe) * 2654435761) ^ hashBoucle(cle)
	x ^= x << 13
	x ^= x >> 17
	x ^= x << 5
	return float64(x) / 4294967296.0
}
func (b *EtatBoucle) chercher(requete, source string) []RappelBoucle {
	q := ConceptsBoucle(requete)
	var resultats []RappelBoucle
	for _, s := range b.Souvenirs {
		sim := arrondirBoucle(similariteConceptsBoucle(q, s.Concepts), 4)
		if sim < 0.12 {
			continue
		}
		if source != "" && s.Source != sourceNormaliseeBoucle(source) {
			continue
		}
		resultats = append(resultats, RappelBoucle{s.ID, s.Source, s.Resume, sim, s.Niveau})
	}
	for i := 0; i < len(resultats); i++ {
		for j := i + 1; j < len(resultats); j++ {
			if resultats[j].Similarite > resultats[i].Similarite {
				resultats[i], resultats[j] = resultats[j], resultats[i]
			}
		}
	}
	if len(resultats) > 8 {
		resultats = resultats[:8]
	}
	return resultats
}

func (c *Conscience) EvaluerMoraleBoucle(texte string, survieImmediate bool) MoraleBoucle {
	return EvaluerMoraleBoucle(texte, survieImmediate)
}
func (c *Conscience) ChercherSouvenirsBoucle(requete, source string) []RappelBoucle {
	return c.assurerBoucle().chercher(requete, source)
}
func (c *Conscience) AjouterPredictionBoucle(cle, valeurPrevue string, confiance float64) string {
	b := c.assurerBoucle()
	id := fmt.Sprintf("prediction-%d", len(b.Predictions)+1)
	b.Predictions = append(b.Predictions, predictionBoucle{
		ID: id, Cle: cle, ValeurPrevue: valeurPrevue,
		Confiance: clamp(confiance, 0, 1), CreeJour: b.Jour, Statut: "en-attente",
	})
	return id
}

// ControlerAvatarBoucle : le conscient contrôle l'avatar mental unifié du
// petit cerveau (état, humeur, posture, lieu, objectif).
func (c *Conscience) ControlerAvatarBoucle(etat, humeur, posture, lieu, objectif string) string {
	b := c.assurerBoucle()
	if etat != "" {
		b.AvatarEtat = etat
	}
	if humeur != "" {
		b.AvatarHumeur = humeur
	}
	if posture != "" {
		b.AvatarPosture = posture
	}
	if lieu != "" {
		b.AvatarLieu = lieu
	}
	if objectif != "" {
		b.AvatarObjectif = objectif
	}
	b.AvatarDernierChangement = fmt.Sprintf("conscient jour %v", b.Jour)
	b.journaliser("avatar", "le conscient modifie l avatar du petit cerveau")
	return b.AvatarEtat
}


// --- les 30 sens canoniques + alias hérité « interoception » ---
func sensDefautBoucle(cle string) (SensBoucle, bool) {
	if cle == AliasInteroceptionBoucle {
		return SensBoucle{
			Cle: cle, Intensite: 0.2818, Fiabilite: 0.85, Seuil: 0.5,
			Adaptation: 0.15, Source: "vecu",
			Categorie: "alias-herite-agrege", CompteDansCouverture: false,
		}, true
	}
	for _, d := range sensDefautsBoucle {
		if d.cle == cle {
			return SensBoucle{
				Cle: d.cle, Valeur: d.valeur, Intensite: d.intensite,
				Fiabilite: d.fiabilite, Seuil: d.seuil,
				Adaptation: d.adaptation, Source: "vecu",
				Categorie: d.categorie, CompteDansCouverture: true,
			}, true
		}
	}
	return SensBoucle{}, false
}
func sensParDefautBoucle() []SensBoucle {
	out := []SensBoucle{}
	for _, cle := range SensCanoniques30 {
		if sens, ok := sensDefautBoucle(cle); ok {
			out = append(out, sens)
		}
	}
	if alias, ok := sensDefautBoucle(AliasInteroceptionBoucle); ok {
		out = append(out, alias)
	}
	return out
}
func normaliserSensBoucle(sens *SensBoucle) {
	if defaut, ok := sensDefautBoucle(sens.Cle); ok {
		sens.Categorie = defaut.Categorie
		sens.CompteDansCouverture = defaut.CompteDansCouverture
	}
	sens.Intensite = clamp(sens.Intensite, 0, 1)
	sens.Fiabilite = clamp(sens.Fiabilite, 0, 1)
	sens.Seuil = clamp(sens.Seuil, 0, 1)
	sens.Adaptation = clamp(sens.Adaptation, 0, 1)
	sens.Source = sourceNormaliseeBoucle(sens.Source)
}

// parseFlottantPurBoucle : nombre décimal simple en code pur.
func parseFlottantPurBoucle(texte string) (float64, bool) {
	if texte == "" {
		return 0, false
	}
	signe := 1.0
	i := 0
	if texte[0] == '-' {
		signe, i = -1, 1
	}
	valeur, diviseur, chiffres := 0.0, 1.0, 0
	point := false
	for ; i < len(texte); i++ {
		c := texte[i]
		if c == '.' && !point {
			point = true
			continue
		}
		if c < '0' || c > '9' {
			return 0, false
		}
		chiffres++
		valeur = valeur*10 + float64(c-'0')
		if point {
			diviseur *= 10
		}
	}
	if chiffres == 0 {
		return 0, false
	}
	return signe * valeur / diviseur, true
}

// MigrerSensBoucle : migration ajout seulement depuis les 8 anciens
// capteurs (vue/ouie/toucher/gout/odorat/proprioception/equilibre/
// interoception) : valeur et fiabilité existantes préservées, les
// 23 sens manquants ajoutés, l'ancien « interoception » préservé
// comme alias agrégé non compté. Aucun inconnu créé, rien écrasé.
func MigrerSensBoucle(anciens []CapteurBoucle) []SensBoucle {
	out := sensParDefautBoucle()
	for _, ancien := range anciens {
		for i := range out {
			if out[i].Cle == ancien.Nom {
				out[i].Valeur = ancien.Valeur
				out[i].Fiabilite = clamp(ancien.Fiabilite, 0, 1)
				if ancien.Nom == "equilibre" {
					if n, ok := parseFlottantPurBoucle(ancien.Valeur); ok {
						out[i].Intensite = clamp(n, 0, 1)
					}
				}
			}
		}
	}
	return out
}
func positionSensBoucle(cle string) int {
	if cle == AliasInteroceptionBoucle {
		return 1000
	}
	for i, c := range SensCanoniques30 {
		if c == cle {
			return i
		}
	}
	return 500
}

// assurerSensBoucle : ajout seulement (sens manquants complétés,
// existants préservés), normalisation, agrégat de l'alias recalculé,
// ordre canonique stable, vue historique Capteurs resynchronisée.
// Si Sens est vide mais Capteurs ancien présent : migration.
func assurerSensBoucle(b *EtatBoucle) {
	if len(b.Sens) == 0 && len(b.Capteurs) > 0 {
		b.Sens = MigrerSensBoucle(b.Capteurs)
	}
	for _, cle := range SensCanoniques30 {
		present := false
		for _, sens := range b.Sens {
			if sens.Cle == cle {
				present = true
			}
		}
		if !present {
			if defaut, ok := sensDefautBoucle(cle); ok {
				b.Sens = append(b.Sens, defaut)
			}
		}
	}
	aliasPresent := false
	for _, sens := range b.Sens {
		if sens.Cle == AliasInteroceptionBoucle {
			aliasPresent = true
		}
	}
	if !aliasPresent {
		if alias, ok := sensDefautBoucle(AliasInteroceptionBoucle); ok {
			b.Sens = append(b.Sens, alias)
		}
	}
	for i := range b.Sens {
		normaliserSensBoucle(&b.Sens[i])
	}
	for i := 0; i < len(b.Sens); i++ {
		for j := i + 1; j < len(b.Sens); j++ {
			if positionSensBoucle(b.Sens[j].Cle) <
				positionSensBoucle(b.Sens[i].Cle) {
				b.Sens[i], b.Sens[j] = b.Sens[j], b.Sens[i]
			}
		}
	}
	somme := 0.0
	for _, cle := range sensInteroceptionCles {
		somme += intensiteSensBoucle(b, cle)
	}
	moyenne := arrondirBoucle(somme/float64(len(sensInteroceptionCles)), 4)
	for i := range b.Sens {
		if b.Sens[i].Cle == AliasInteroceptionBoucle {
			b.Sens[i].Intensite = moyenne
		}
	}
	b.Capteurs = nil
	for _, sens := range b.Sens {
		b.Capteurs = append(b.Capteurs, CapteurBoucle{
			Nom: sens.Cle, Valeur: sens.Valeur, Fiabilite: sens.Fiabilite,
		})
	}
}
func couvertureSensDepuis(sens []SensBoucle) CouvertureSensBoucle {
	couverture := CouvertureSensBoucle{Total: 30}
	for _, cle := range SensCanoniques30 {
		for _, x := range sens {
			if x.Cle == cle && x.CompteDansCouverture {
				couverture.Presents++
				switch x.Categorie {
				case "recepteurs-externes":
					couverture.RecepteursExternes++
				case "proprio-vestibulaire":
					couverture.ProprioVestibulaire++
				case "interoception":
					couverture.Interoception++
				case "perception-integree":
					couverture.PerceptionIntegree++
				}
			}
		}
	}
	couverture.Ratio = arrondirBoucle(float64(couverture.Presents)/30, 4)
	for _, x := range sens {
		if x.Cle == AliasInteroceptionBoucle {
			couverture.AliasInteroceptionPresent = true
		}
	}
	return couverture
}
func sensLuBoucle(b *EtatBoucle, cle string) (SensBoucle, bool) {
	for _, sens := range b.Sens {
		if sens.Cle == cle {
			return sens, true
		}
	}
	return SensBoucle{}, false
}
func intensiteSensBoucle(b *EtatBoucle, cle string) float64 {
	if sens, ok := sensLuBoucle(b, cle); ok {
		return sens.Intensite
	}
	return 0
}

// Intensité effective d'un sens « montant » : l'adaptation atténue
// la réponse (au plus de moitié), sans masquer les niveaux bas.
func intensiteEffectiveSensBoucle(b *EtatBoucle, cle string) float64 {
	if sens, ok := sensLuBoucle(b, cle); ok {
		return sens.Intensite * (1 - 0.5*sens.Adaptation)
	}
	return 0
}
func seuilSensBoucle(b *EtatBoucle, cle string) float64 {
	if sens, ok := sensLuBoucle(b, cle); ok {
		return sens.Seuil
	}
	return 0.5
}
func ecrireSensDansEtat(b *EtatBoucle, sens SensBoucle) bool {
	if _, ok := sensDefautBoucle(sens.Cle); !ok {
		return false
	}
	assurerSensBoucle(b)
	normaliserSensBoucle(&sens)
	for i := range b.Sens {
		if b.Sens[i].Cle == sens.Cle {
			b.Sens[i] = sens
			synchroniserCorpsDepuisSens(b)
			assurerSensBoucle(b)
			return true
		}
	}
	return false
}
func synchroniserCorpsDepuisSens(b *EtatBoucle) {
	b.Faim = clamp(intensiteSensBoucle(b, "faim")*100, 0, 100)
	b.Fatigue = clamp(intensiteSensBoucle(b, "fatigue")*100, 0, 100)
	b.Energie = clamp(intensiteSensBoucle(b, "energie-glycemie")*100, 0, 100)
	douleur := intensiteSensBoucle(b, "douleur-mecanique")
	if v := intensiteSensBoucle(b, "douleur-thermique"); v > douleur {
		douleur = v
	}
	if v := intensiteSensBoucle(b, "douleur-chimique"); v > douleur {
		douleur = v
	}
	b.Douleur = clamp(douleur*100, 0, 100)
}
func synchroniserSensDepuisCorps(b *EtatBoucle) {
	assurerSensBoucle(b)
	for i := range b.Sens {
		switch b.Sens[i].Cle {
		case "faim":
			b.Sens[i].Intensite = clamp(b.Faim/100, 0, 1)
		case "fatigue":
			b.Sens[i].Intensite = clamp(b.Fatigue/100, 0, 1)
		case "energie-glycemie":
			b.Sens[i].Intensite = clamp(b.Energie/100, 0, 1)
		}
	}
	assurerSensBoucle(b)
}

// appliquerEffetsSensBoucle : effets réels des sens à chaque
// perception (motifs, émotions, objectifs, attribution/avatar,
// adaptation croissante des sens déclenchés).
func appliquerEffetsSensBoucle(b *EtatBoucle) EffetsSensBoucle {
	assurerSensBoucle(b)
	synchroniserCorpsDepuisSens(b)
	var effets []string
	var objectifs []ObjectifBoucle
	var declenches []string
	var soulagement []string
	souffrance := 0.0
	for _, cle := range []string{
		"douleur-mecanique", "douleur-thermique", "douleur-chimique",
		"demangeaison", "nausee", "besoin-uriner", "besoin-defequer",
		"chaleur", "froid",
	} {
		eff := intensiteEffectiveSensBoucle(b, cle)
		if eff >= seuilSensBoucle(b, cle) {
			soulagement = append(soulagement, cle)
			declenches = append(declenches, cle)
			souffrance += eff * 18
			effets = append(effets, "souffrance:"+cle)
		}
	}
	if len(soulagement) > 0 {
		b.Motifs["souffrance"] = clamp(
			b.Motifs["souffrance"]+souffrance, 0, 100)
		objectifs = append(objectifs, ObjectifBoucle{
			Cerveau: "petit_cerveau",
			Texte: "chercher un soulagement pour " +
				strings.Join(soulagement, ", "),
			Priorite: 90, Horizon: "survie",
		})
		effets = append(effets, "objectif-soulagement")
	}
	if intensiteEffectiveSensBoucle(b, "faim") >= seuilSensBoucle(b, "faim") {
		declenches = append(declenches, "faim")
		if intensiteSensBoucle(b, "satiete") >= 0.7 {
			effets = append(effets, "satiete:faim-attenuee")
		} else {
			objectifs = append(objectifs, ObjectifBoucle{
				Cerveau: "petit_cerveau",
				Texte:   "manger pour restaurer l energie",
				Priorite: 85, Horizon: "survie",
			})
			effets = append(effets, "objectif-manger:faim")
		}
	}
	if intensiteEffectiveSensBoucle(b, "soif") >= seuilSensBoucle(b, "soif") {
		declenches = append(declenches, "soif")
		objectifs = append(objectifs, ObjectifBoucle{
			Cerveau: "petit_cerveau",
			Texte:   "boire pour restaurer l hydratation",
			Priorite: 85, Horizon: "survie",
		})
		effets = append(effets, "objectif-boire:soif")
	}
	fatigueEff := intensiteEffectiveSensBoucle(b, "fatigue")
	energie := intensiteSensBoucle(b, "energie-glycemie")
	if fatigueEff >= seuilSensBoucle(b, "fatigue") ||
		energie < seuilSensBoucle(b, "energie-glycemie") {
		if fatigueEff >= seuilSensBoucle(b, "fatigue") {
			declenches = append(declenches, "fatigue")
			effets = append(effets, "objectif-repos:fatigue")
		}
		if energie < seuilSensBoucle(b, "energie-glycemie") {
			effets = append(effets,
				"objectif-repos:energie-glycemie-basse")
		}
		objectifs = append(objectifs, ObjectifBoucle{
			Cerveau: "petit_cerveau", Texte: "se reposer et consolider",
			Priorite: 84, Horizon: "survie",
		})
	}
	prudent := false
	if intensiteSensBoucle(b, "equilibre") < seuilSensBoucle(b, "equilibre") {
		prudent = true
		effets = append(effets, "posture-prudente:equilibre-bas")
	}
	if intensiteSensBoucle(b, "proprioception") <
		seuilSensBoucle(b, "proprioception") {
		prudent = true
		effets = append(effets,
			"deplacement-prudent:proprioception-basse")
	}
	if prudent {
		objectifs = append(objectifs, ObjectifBoucle{
			Cerveau: "petit_cerveau",
			Texte:   "stabiliser la posture et se deplacer prudemment",
			Priorite: 82, Horizon: "survie",
		})
	}
	anxiete := 0.0
	for _, cle := range []string{
		"respiration", "rythme-cardiaque", "tension-viscerale",
	} {
		eff := intensiteEffectiveSensBoucle(b, cle)
		if eff >= seuilSensBoucle(b, cle) {
			declenches = append(declenches, cle)
			if eff > anxiete {
				anxiete = eff
			}
			effets = append(effets, "anxiete:"+cle)
		}
	}
	if anxiete > 0 {
		b.Emotions["anxiete"] = clamp(
			b.Emotions["anxiete"]+anxiete*20, 0, 100)
		b.Motifs["doute"] = clamp(b.Motifs["doute"]+anxiete*8, 0, 100)
		objectifs = append(objectifs, ObjectifBoucle{
			Cerveau: "petit_cerveau",
			Texte:   "ralentir la respiration et retrouver le calme",
			Priorite: 76, Horizon: "present",
		})
	} else {
		b.Emotions["calme"] = clamp(b.Emotions["calme"]+2, 0, 100)
		effets = append(effets, "calme:respiration-rythme-tension")
	}
	attribution := ""
	if intensiteSensBoucle(b, "agence-corps") >=
		seuilSensBoucle(b, "agence-corps") {
		effets = append(effets, "attribution-soi:agence-corps")
		b.AvatarObjectif = "habiter le corps ressenti"
		b.Motifs["ego"] = clamp(b.Motifs["ego"]+2, 0, 100)
		attribution = "c est moi qui vis cela"
	} else {
		effets = append(effets,
			"attribution-incertaine:agence-corps-basse")
		b.AvatarObjectif = "reancrer l attribution du corps et de l avatar"
		b.Motifs["doute"] = clamp(b.Motifs["doute"]+6, 0, 100)
		objectifs = append(objectifs, ObjectifBoucle{
			Cerveau: "petit_cerveau",
			Texte:   "verifier l attribution du corps et de l avatar",
			Priorite: 74, Horizon: "identite",
		})
		attribution = "attribution incertaine : le corps ressenti " +
			"n est pas pleinement attribue a soi"
	}
	for i := range b.Sens {
		if contient(declenches, b.Sens[i].Cle) {
			b.Sens[i].Adaptation = clamp(b.Sens[i].Adaptation+0.01, 0, 0.9)
		}
	}
	assurerSensBoucle(b)
	return EffetsSensBoucle{
		Effets: effets, Objectifs: objectifs, Attribution: attribution,
	}
}

// LireSensBoucle lit un sens (copie) ; « interoception » rend
// l'alias agrégé non compté.
func (c *Conscience) LireSensBoucle(cle string) (SensBoucle, bool) {
	return sensLuBoucle(c.assurerBoucle(), cle)
}

// EcrireSensBoucle écrit un sens complet (catégorie/compte forcés,
// champs bornés, source normalisée). Faux si clé inconnue.
func (c *Conscience) EcrireSensBoucle(sens SensBoucle) bool {
	return ecrireSensDansEtat(c.assurerBoucle(), sens)
}

// DefinirSensBoucle : écriture partielle valeur/intensite/fiabilite/
// source, seuil et adaptation existants préservés.
func (c *Conscience) DefinirSensBoucle(cle, valeur string,
	intensite, fiabilite float64, source string) bool {
	b := c.assurerBoucle()
	sens, ok := sensLuBoucle(b, cle)
	if !ok {
		return false
	}
	sens.Valeur, sens.Intensite = valeur, intensite
	sens.Fiabilite, sens.Source = fiabilite, source
	return ecrireSensDansEtat(b, sens)
}

// CouvertureSensBoucle : présents/total/ratio et compte par
// catégorie, alias exclu du compte.
func (c *Conscience) CouvertureSensBoucle() CouvertureSensBoucle {
	return couvertureSensDepuis(c.assurerBoucle().Sens)
}

// MigrerSensBoucle applique la migration ajout seulement depuis les
// 8 anciens capteurs à l'état courant, sans écraser les présents.
func (c *Conscience) MigrerSensBoucle(
	anciens []CapteurBoucle) CouvertureSensBoucle {
	b := c.assurerBoucle()
	for _, sens := range MigrerSensBoucle(anciens) {
		if _, present := sensLuBoucle(b, sens.Cle); !present {
			b.Sens = append(b.Sens, sens)
		}
	}
	assurerSensBoucle(b)
	return couvertureSensDepuis(b.Sens)
}

// VivreBoucle ferme la boucle complète, dans l'ordre journalisé des 9 étapes.
func (c *Conscience) VivreBoucle(evenement EvenementBoucle) ResultatBoucle {
	b := c.assurerBoucle()
	evenement.Source = sourceNormaliseeBoucle(evenement.Source)
	b.CompteurEvenements++
	id := fmt.Sprintf("experience-%d", b.CompteurEvenements)
	texte := evenement.Texte
	if texte == "" {
		texte = "evenement"
	}

	// 1) Perception : 30 sens + alias, schéma corporel, attention
	//    ≤ 2, prédictions (surprise), effets réels des sens.
	b.journaliser("perception", texte)
	assurerSensBoucle(b)
	for _, capteur := range evenement.Capteurs {
		// Ancien format capteur : valeur/fiabilité préservées ;
		// valeur numérique 0..1 règle aussi l'intensité des sens
		// corporels (pas des sens qualitatifs externes).
		for i := range b.Sens {
			if b.Sens[i].Cle == capteur.Nom {
				b.Sens[i].Valeur = capteur.Valeur
				b.Sens[i].Fiabilite = clamp(capteur.Fiabilite, 0, 1)
				b.Sens[i].Source = evenement.Source
				qualitatif := contient([]string{
					"vue", "ouie", "odorat", "gout", "toucher",
					"proprioception", "agence-corps",
				}, capteur.Nom)
				if !qualitatif {
					if n, ok := parseFlottantPurBoucle(
						capteur.Valeur); ok && n >= 0 && n <= 1 {
						b.Sens[i].Intensite = n
					}
				}
			}
		}
	}
	for _, sensEvenement := range evenement.Sens {
		if sensEvenement.Source == "" {
			sensEvenement.Source = evenement.Source
		}
		ecrireSensDansEtat(b, sensEvenement)
	}
	if evenement.Lieu != "" {
		b.Lieu = evenement.Lieu
	}
	if evenement.PositionFournie {
		b.Position = evenement.Position
	}
	if evenement.CorpsFourni {
		b.Energie = clamp(evenement.Energie, 0, 100)
		b.Faim = clamp(evenement.Faim, 0, 100)
		b.Fatigue = clamp(evenement.Fatigue, 0, 100)
		b.Douleur = clamp(evenement.Douleur, 0, 100)
		synchroniserSensDepuisCorps(b)
		for i := range b.Sens {
			if b.Sens[i].Cle == "douleur-mecanique" {
				b.Sens[i].Intensite = clamp(b.Douleur/100, 0, 1)
				b.Sens[i].Source = evenement.Source
			}
		}
	}
	// Effets réels des 30 sens avant attention et ressenti.
	effetsSens := appliquerEffetsSensBoucle(b)
	couvertureSens := couvertureSensDepuis(b.Sens)
	pertinence := evenement.Pertinence
	if pertinence == 0 {
		pertinence = 80
	}
	type contenuAttention struct {
		texte      string
		pertinence float64
	}
	contenus := []contenuAttention{{texte, clamp(pertinence, 0, 100)}}
	rappelsPerception := b.chercher(texte, "")
	for i, r := range rappelsPerception {
		if i >= 3 {
			break
		}
		contenus = append(contenus, contenuAttention{
			"souvenir-" + r.Source + ": " + r.Resume, 35 + r.Similarite*60})
	}
	for i, o := range b.ObjectifsDescription {
		if i >= 3 {
			break
		}
		contenus = append(contenus, contenuAttention{"objectif: " + o, 45})
	}
	for _, corps := range []struct {
		cle           string
		valeur, seuil float64
	}{{"faim", b.Faim, 65}, {"fatigue", b.Fatigue, 65}, {"douleur", b.Douleur, 35}} {
		if corps.valeur > corps.seuil {
			contenus = append(contenus, contenuAttention{"corps: " + corps.cle, corps.valeur})
		}
	}
	for i, effet := range effetsSens.Effets {
		if strings.HasPrefix(effet, "objectif-") ||
			strings.HasPrefix(effet, "souffrance:") ||
			strings.HasPrefix(effet, "posture-") ||
			strings.HasPrefix(effet, "deplacement-") ||
			strings.HasPrefix(effet, "anxiete:") ||
			strings.HasPrefix(effet, "attribution-incertaine") {
			pertinenceEffet := 88.0 - float64(i)
			if pertinenceEffet < 68 {
				pertinenceEffet = 68
			}
			contenus = append(contenus, contenuAttention{
				"corps: " + effet, pertinenceEffet})
		}
	}
	for i := 0; i < len(contenus); i++ {
		for j := i + 1; j < len(contenus); j++ {
			if contenus[j].pertinence > contenus[i].pertinence {
				contenus[i], contenus[j] = contenus[j], contenus[i]
			}
		}
	}
	if len(contenus) > 2 {
		contenus = contenus[:2] // capacité d'attention : 2, seuil 55
	}
	b.AttentionContenus = nil
	for _, contenu := range contenus {
		b.AttentionContenus = append(b.AttentionContenus, contenu.texte)
	}
	attention := append([]string{}, b.AttentionContenus...)
	// Fiabilité moyenne sur les 30 sens comptés (alias exclu).
	sommeFiabilite, nombreSens := 0.0, 0
	for _, sens := range b.Sens {
		if sens.CompteDansCouverture {
			sommeFiabilite += sens.Fiabilite
			nombreSens++
		}
	}
	fiabiliteMoyenne := 0.0
	if nombreSens > 0 {
		fiabiliteMoyenne = arrondirBoucle(
			sommeFiabilite/float64(nombreSens), 4)
	}
	var surprises []string
	for i := range b.Predictions {
		p := &b.Predictions[i]
		if p.Statut != "en-attente" {
			continue
		}
		observation, ok := evenement.Observations[p.Cle]
		if !ok && p.Cle == "lieu" && evenement.Lieu != "" {
			observation, ok = evenement.Lieu, true
		}
		if !ok {
			continue
		}
		p.Statut = "verifiee"
		p.Observation = observation
		if observation == p.ValeurPrevue {
			p.Surprise = 0
		} else {
			p.Surprise = arrondirBoucle(p.Confiance, 4)
		}
		surprises = append(surprises, fmt.Sprintf("%s surprise %v", p.ID, p.Surprise))
		b.Motifs["doute"] = clamp(b.Motifs["doute"]+p.Surprise*18, 0, 100)
	}

	// 2) Ressenti (lexical, déterministe, appris par ressentis futurs).
	table := []struct {
		nom  string
		mots []string
	}{
		{"joie", []string{"joie", "heureux", "bonheur", "reussite", "bravo", "merci"}},
		{"tristesse", []string{"triste", "perte", "deuil", "pleure"}},
		{"peur", []string{"peur", "danger", "menace", "effraye"}},
		{"colere", []string{"colere", "injuste", "furieux", "enerve"}},
		{"surprise", []string{"surprise", "inattendu", "soudain"}},
		{"honte", []string{"honte", "humilie"}},
		{"culpabilite", []string{"coupable", "ma faute", "regret"}},
		{"fierte", []string{"fierte", "fier", "fiere", "accompli"}},
		{"amour", []string{"amour", "tendresse", "affection"}},
		{"ennui", []string{"ennui", "monotone"}},
		{"espoir", []string{"espoir", "demain", "possible"}},
		{"anxiete", []string{"anxiete", "angoisse", "inquiet"}},
		{"gratitude", []string{"gratitude", "reconnaissant"}},
		{"solitude", []string{"seul", "seule", "solitude"}},
		{"frustration", []string{"frustration", "bloque", "echec"}},
		{"jalousie", []string{"jaloux", "jalouse", "jalousie"}},
		{"doute", []string{"doute", "incertain", "peut etre"}},
		{"faim", []string{"faim", "manger", "nourriture"}},
		{"fatigue", []string{"fatigue", "epuise", "sommeil"}},
		{"confiance", []string{"confiance", "certain"}},
		{"anticipation", []string{"anticipation", "attends", "preparer"}},
		{"mepris", []string{"mepris"}},
		{"tendresse", []string{"tendresse", "doucement"}},
		{"soulagement", []string{"soulagement", "enfin", "apaise"}},
		{"degout", []string{"degout", "repugnant"}},
	}
	norm := normaliserBoucle(texte)
	emotion, score := "calme", 0.0
	for _, ligne := range table {
		s := b.RessentisFuturs[ligne.nom]
		for _, mot := range ligne.mots {
			if contientMotifBoucle(norm, mot) {
				s++
			}
		}
		if s > score {
			score, emotion = s, ligne.nom
		}
	}
	if contient(emotionsBoucle, evenement.Emotion) {
		emotion = evenement.Emotion
	}
	intensite := clamp(35+score*12, 0, 100)
	if evenement.IntensiteFournie {
		intensite = clamp(evenement.Intensite, 0, 100)
	}
	b.Emotions[emotion] = clamp(math.Max(b.Emotions[emotion]*0.65, intensite), 0, 100)
	b.CausesEmotions[emotion] = texte // cause réelle, jamais inventée
	effets := map[string]struct {
		motif string
		delta float64
	}{
		"joie": {"plaisir", 18}, "fierte": {"plaisir", 12},
		"amour": {"plaisir", 16}, "tendresse": {"plaisir", 14},
		"gratitude": {"plaisir", 12}, "espoir": {"plaisir", 10},
		"confiance": {"plaisir", 10}, "soulagement": {"plaisir", 12},
		"tristesse": {"souffrance", 14}, "peur": {"souffrance", 16},
		"colere": {"souffrance", 12}, "honte": {"souffrance", 14},
		"culpabilite": {"souffrance", 12}, "frustration": {"souffrance", 10},
		"anxiete": {"doute", 12}, "doute": {"doute", 12},
		"surprise": {"doute", 6},
	}
	if effet, ok := effets[emotion]; ok {
		b.Motifs[effet.motif] = clamp(
			b.Motifs[effet.motif]+effet.delta*intensite/50, 0, 100)
	}
	b.journaliser("ressenti", fmt.Sprintf("%s %.0f%%", emotion, intensite))

	// 3) Monde virtuel différencié, pendant le vécu.
	b.CycleMonde++
	rappels := b.chercher(texte, "")
	chargeMemoire := float64(minIntBoucle(len(b.Souvenirs), 18))
	for _, r := range rappels {
		chargeMemoire += 12 + r.Similarite*55
	}
	b.ChargeMemoire = clamp(chargeMemoire, 0, 100)
	actions := evenement.ActionsPossibles
	if len(actions) == 0 {
		premiere := evenement.ActionProposee
		if premiere == "" {
			premiere = "observer"
		}
		actions = []string{premiere, "repondre", "attendre", "reparer"}
	}
	var scenarios []ScenarioBoucle
	for i, action := range actions {
		if i >= 6 {
			break
		}
		morale := EvaluerMoraleBoucle(action, evenement.SurvieImmediate)
		preference := 0.0
		for _, concept := range ConceptsBoucle(action) {
			preference += b.Preferences[concept]
		}
		risque := clamp(18+b.Motifs["doute"]*0.25-preference*8, 0, 100)
		if len(morale.Conflits) > 0 {
			risque = 90
		}
		benefice := clamp(42+preference*12-risque*0.35, 0, 100)
		if emotion == "joie" {
			benefice = clamp(benefice+10, 0, 100)
		}
		consequencePrevue := "consequence a observer apres action"
		if len(morale.Conflits) > 0 {
			consequencePrevue = "refus moral et reparation a envisager"
		}
		scenarios = append(scenarios, ScenarioBoucle{
			Action: action, Risque: arrondirBoucle(risque, 2),
			Benefice: arrondirBoucle(benefice, 2),
			Score:    arrondirBoucle(benefice-risque*0.45, 2),
			Source:   "imagine", SimultaneAuVecu: true,
			ConsequencePrevue: consequencePrevue,
		})
	}
	for i := 0; i < len(scenarios); i++ {
		for j := i + 1; j < len(scenarios); j++ {
			if scenarios[j].Score > scenarios[i].Score {
				scenarios[i], scenarios[j] = scenarios[j], scenarios[i]
			}
		}
	}
	chargeProjection := b.Motifs["doute"] * 0.18
	for _, s := range scenarios {
		chargeProjection += (18 + math.Abs(s.Score)*0.55) * 0.34
	}
	b.ChargeProjection = clamp(chargeProjection, 0, 100)
	b.ChargeMiroir = clamp(24+float64(b.ModulationsAvatar%17)+16+
		b.Motifs["ego"]*0.32+b.Culpabilite*0.12, 0, 100)
	pointDeVueAutrui := ""
	if evenement.Interlocuteur != "" {
		pointDeVueAutrui = "representer ce que " + evenement.Interlocuteur +
			" peut savoir sans confondre ses souvenirs avec les miens"
	}
	b.journaliser("monde_virtuel",
		"zones memoire/projection/miroir simulees pendant le vecu")

	// 4-5) Objectifs des trois cerveaux, arbitrage, monologue.
	meilleureAction := "observer"
	if len(scenarios) > 0 {
		meilleureAction = scenarios[0].Action
	}
	petit := ObjectifBoucle{"petit_cerveau",
		"preserver les valeurs et la vitalite", 60, "identite"}
	if b.Culpabilite > 35 {
		petit.Texte = "reparer et retrouver une coherence identitaire"
	}
	if b.Faim > 70 {
		petit = ObjectifBoucle{"petit_cerveau",
			"manger pour restaurer l energie", 78, "survie"}
	}
	if b.Fatigue > 78 {
		petit = ObjectifBoucle{"petit_cerveau",
			"se reposer et consolider", 80, "survie"}
	}
	objectifConscient := evenement.Objectif
	if objectifConscient == "" {
		objectifConscient = meilleureAction
	}
	objectifSub := "tenir compte du passe pertinent sans le confondre avec le present"
	if len(b.Souvenirs) == 0 {
		objectifSub = "enregistrer une premiere trace fiable"
	}
	objectifs := []ObjectifBoucle{
		{"conscient", objectifConscient, 50, "present"},
		{"subconscient", objectifSub, 55, "passe-vers-present"},
		petit,
	}
	// Objectifs corporels issus des sens (soulagement, manger,
	// boire, repos, prudence, calme, attribution).
	objectifs = append(objectifs, effetsSens.Objectifs...)
	objectifRetenu := objectifs[0]
	for _, o := range objectifs {
		if o.Priorite > objectifRetenu.Priorite {
			objectifRetenu = o
		}
	}
	rappelTexte := "Ma zone memoire ne trouve pas encore de souvenir proche."
	if len(rappels) > 0 {
		rappelTexte = fmt.Sprintf("Ma zone memoire me rappelle un souvenir %s : %s.",
			rappels[0].Source, rappels[0].Resume)
	}
	monologue := fmt.Sprintf(
		"Je vis ceci depuis %s : %s. Mon ressenti dominant est %s a %.0f %%, parce que %s. %s Dans ma zone projection, j essaie deja l action « %s ». Dans ma zone miroir, mon avatar du petit cerveau est %s et %s. Je retiens l objectif du %s : %s.",
		b.Lieu, texte, emotion, intensite, texte, rappelTexte, meilleureAction,
		b.AvatarEtat, b.AvatarPosture, objectifRetenu.Cerveau, objectifRetenu.Texte)
	b.MonologueJournal = append(b.MonologueJournal, monologue)
	if len(b.MonologueJournal) > 200 {
		b.MonologueJournal = b.MonologueJournal[len(b.MonologueJournal)-200:]
	}
	b.journaliser("monologue", monologue)
	b.journaliser("objectif", objectifRetenu.Cerveau+" : "+objectifRetenu.Texte)

	// 6-7) Action (morale du petit cerveau) puis conséquence réelle.
	actionDemandee := evenement.ActionProposee
	if actionDemandee == "" {
		actionDemandee = meilleureAction
	}
	moralePreparation := EvaluerMoraleBoucle(
		actionDemandee+" "+texte, evenement.SurvieImmediate)
	moraleAction := EvaluerMoraleBoucle(actionDemandee, evenement.SurvieImmediate)
	actionExecutee := actionDemandee
	actionBloquee := false
	consequenceDescription := evenement.ConsequenceDescription
	if consequenceDescription == "" {
		consequenceDescription = "consequence observee apres l action"
	}
	reussite := 0.62
	if evenement.ReussiteFournie {
		reussite = clamp(evenement.Reussite, 0, 1)
	}
	if len(moraleAction.Conflits) > 0 && !evenement.AutoriserActionInterdite {
		actionBloquee = true
		actionExecutee = "refuser l action interdite et chercher une reparation"
		consequenceDescription = "action bloquee par le petit cerveau : " +
			moraleAction.Conflits[0].Regle
		if reussite < 0.58 {
			reussite = 0.58
		}
	}
	b.journaliser("action", actionExecutee)
	actionNorm := normaliserBoucle(actionExecutee)
	if strings.Contains(actionNorm, "manger") || strings.Contains(actionNorm, "repas") {
		b.Faim = clamp(b.Faim-35, 0, 100)
		b.Energie = clamp(b.Energie+18, 0, 100)
	}
	if strings.Contains(actionNorm, "dormir") || strings.Contains(actionNorm, "repos") {
		b.Fatigue = clamp(b.Fatigue-30, 0, 100)
		b.Energie = clamp(b.Energie+15, 0, 100)
	}
	if strings.Contains(actionNorm, "marcher") || strings.Contains(actionNorm, "aller") ||
		strings.Contains(actionNorm, "deplacer") {
		b.Position[0]++
		b.Energie = clamp(b.Energie-4, 0, 100)
		b.Fatigue = clamp(b.Fatigue+3, 0, 100)
	}
	synchroniserSensDepuisCorps(b)
	b.journaliser("consequence", consequenceDescription)

	// 8) Enregistrement : validation deux temps, source obligatoire,
	//    niveau 1 + tag temporaire, avatar modulé ici seulement.
	resume := texte
	if len([]rune(texte)) > 110 {
		resume = string([]rune(texte)[:107]) + "..."
	}
	moraleResume := EvaluerMoraleBoucle(resume, evenement.SurvieImmediate)
	moraleComplete := EvaluerMoraleBoucle(
		texte+" "+actionExecutee, evenement.SurvieImmediate)
	garde := true
	souvenirID, souvenirTag := "", ""
	if len(moraleResume.Conflits) > 0 && len(moraleComplete.Conflits) > 0 &&
		evenement.Source == "vecu" {
		garde = false
		b.ResumesSupprimes = append(b.ResumesSupprimes, resumeSupprimeBoucle{
			ID: fmt.Sprintf("resume-supprime-%d", len(b.ResumesSupprimes)+1),
			Resume: resume, Texte: texte, Concepts: ConceptsBoucle(texte),
			Regle: moraleComplete.Conflits[0].Regle, Jour: b.Jour,
			Source: evenement.Source,
		})
		b.journaliser("enregistrement",
			"resume conserve par le subconscient apres conflit")
		formerInformationGlobaleBoucle(b)
	} else {
		b.CompteurSouvenirs++
		souvenirID = fmt.Sprintf("souvenir-%d", b.CompteurSouvenirs)
		conceptsTexte := ConceptsBoucle(texte)
		if len(conceptsTexte) > 3 {
			conceptsTexte = conceptsTexte[:3]
		}
		souvenirTag = strings.Join(conceptsTexte, "-")
		if souvenirTag == "" {
			souvenirTag = "souvenir"
		}
		confiance := 0.55
		switch evenement.Source {
		case "vecu":
			confiance = 0.92
		case "information-recue":
			confiance = 0.68
		case "reve":
			confiance = 0.42
		}
		attribution := "source distinguee : " + evenement.Source
		if evenement.Source == "vecu" {
			attribution = effetsSens.Attribution
		}
		b.Souvenirs = append(b.Souvenirs, SouvenirBoucle{
			ID: souvenirID, Texte: texte, Resume: resume,
			Concepts: ConceptsBoucle(texte + " " + actionExecutee + " " +
				consequenceDescription),
			Niveau: 1, Source: evenement.Source, Confiance: confiance,
			Tag: souvenirTag, CreeJour: b.Jour, DernierRappelJour: b.Jour,
			JoursRepenses: []float64{b.Jour}, Action: actionExecutee,
			Consequence: consequenceDescription, Attribution: attribution,
		})
		b.SourcesCompteurs[evenement.Source]++
		b.journaliser("enregistrement", fmt.Sprintf(
			"souvenir %s source=%s niveau=1 tag=%s",
			souvenirID, evenement.Source, souvenirTag))
		modulerAvatarBoucle(b, emotion, texte, reussite)
	}

	// 9) Adaptation : apprentissage trois zones à vitesses différentes.
	ecart := reussite - 0.5
	conceptsAction := ConceptsBoucle(actionExecutee + " " + texte)
	conflitValeurs := len(moralePreparation.Conflits) > 0
	b.ExperiencesConscient++
	b.ExperiencesSubconscient++
	b.ExperiencesPetitCerveau++
	facteurPetit := 0.4
	if conflitValeurs {
		facteurPetit = -1
	}
	for _, concept := range conceptsAction {
		b.PoidsConscient[concept] = arrondirBoucle(
			clamp(b.PoidsConscient[concept]+0.30*ecart, -2, 2), 4)
		b.PoidsSubconscient[concept] = arrondirBoucle(
			clamp(b.PoidsSubconscient[concept]+0.12*ecart*0.65, -2, 2), 4)
		b.PoidsPetitCerveau[concept] = arrondirBoucle(
			clamp(b.PoidsPetitCerveau[concept]+0.05*ecart*facteurPetit, -2, 2), 4)
		b.Preferences[concept] = arrondirBoucle(
			clamp(b.Preferences[concept]+ecart*0.22, -2, 2), 4)
	}
	b.RessentisFuturs[emotion] = arrondirBoucle(
		clamp(b.RessentisFuturs[emotion]+ecart*0.35, -2, 2), 4)
	if evenement.Competence != "" {
		b.Competences[evenement.Competence] = arrondirBoucle(clamp(
			b.Competences[evenement.Competence]+
				ecart*0.08*(1+b.Facilites[evenement.Competence]), 0, 1), 4)
	}
	direction := 1.0
	if conflitValeurs {
		direction = -1
	}
	for i := range b.ValeurIdentitaire {
		cible := direction * 0.25
		if i%3 == 0 {
			cible = direction * 0.65
		}
		b.ValeurIdentitaire[i] = arrondirBoucle(clamp(
			b.ValeurIdentitaire[i]+(cible-b.ValeurIdentitaire[i])*
				0.02*(0.5+math.Abs(ecart)), -1, 1), 4)
	}
	culpabiliteAvant := b.Culpabilite
	delta := moraleAction.CulpabiliteDelta + moralePreparation.CulpabiliteDelta
	if delta > 0 {
		b.Culpabilite = clamp(b.Culpabilite+delta, 0, 100)
		b.CulpabiliteCauses = append(b.CulpabiliteCauses,
			culpabiliteTraceBoucle{b.Jour, actionDemandee, delta})
	}
	texteReparation := normaliserBoucle(actionExecutee + " " + consequenceDescription)
	for _, mot := range []string{"reparer", "excuse", "compenser", "corriger"} {
		if strings.Contains(texteReparation, mot) {
			b.Culpabilite = clamp(b.Culpabilite-18, 0, 100)
			b.CulpabiliteReparations = append(b.CulpabiliteReparations,
				culpabiliteTraceBoucle{b.Jour, actionExecutee,
					arrondirBoucle(culpabiliteAvant-b.Culpabilite, 3)})
			break
		}
	}
	b.Predictions = append(b.Predictions, predictionBoucle{
		ID: fmt.Sprintf("prediction-%d", len(b.Predictions)+1), Cle: "lieu",
		ValeurPrevue: b.Lieu, Confiance: 0.72, CreeJour: b.Jour,
		Statut: "en-attente",
	})
	b.journaliser("adaptation",
		"apprentissage trois zones, identite et ressentis futurs ajustes")

	niveau := 0.0
	if garde {
		niveau = 1
	}
	return ResultatBoucle{
		ID: id, Etapes: append([]string{}, EtapesBoucle...),
		Attention: attention, FiabiliteMoyenneCapteurs: fiabiliteMoyenne,
		Sens: append([]SensBoucle{}, b.Sens...),
		EffetsSens: effetsSens.Effets,
		SensPresents: couvertureSens.Presents,
		SensTotal: couvertureSens.Total,
		CouvertureSens: couvertureSens.Ratio,
		SurprisesPrediction: surprises, Emotion: emotion, Intensite: intensite,
		SimultaneAuVecu: true, ChargeZoneMemoire: b.ChargeMemoire,
		ChargeZoneProjection: b.ChargeProjection, ChargeZoneMiroir: b.ChargeMiroir,
		Rappels: rappels, Scenarios: scenarios,
		AttributionMiroir: effetsSens.Attribution,
		PointDeVueAutrui:  pointDeVueAutrui, Monologue: monologue,
		Objectifs: objectifs, ObjectifRetenu: objectifRetenu,
		Arbitrage: "priorites explicites conscient=50 subconscient=55 petit_cerveau=60, besoins corporels urgents prioritaires",
		ActionDemandee: actionDemandee, ActionExecutee: actionExecutee,
		ActionBloquee: actionBloquee,
		ConsequenceDescription: consequenceDescription, Reussite: reussite,
		EnregistrementGarde: garde, SouvenirID: souvenirID,
		SouvenirSource: evenement.Source, SouvenirNiveau: niveau,
		SouvenirTag: souvenirTag, AvatarEtat: b.AvatarEtat,
		InterruptionsConscient:      b.InterruptionsConscient,
		ModulationsAvatar:           b.ModulationsAvatar,
		ApprentissageConflitValeurs: conflitValeurs,
		Culpabilite:                 b.Culpabilite,
	}
}
func minIntBoucle(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func (c *Conscience) ImaginerBoucle(texteImagine string) ResultatBoucle {
	return c.VivreBoucle(EvenementBoucle{
		Texte: texteImagine, Source: "imagine",
		ActionProposee:         "simuler sans agir dans le monde reel",
		ConsequenceDescription: "resultat imagine, distingue du vecu",
		Reussite: 0.55, ReussiteFournie: true,
	})
}
func (c *Conscience) RecevoirInformationBoucle(texteInfo string) ResultatBoucle {
	return c.VivreBoucle(EvenementBoucle{
		Texte: texteInfo, Source: "information-recue",
		ActionProposee:         "verifier puis ranger l information",
		ConsequenceDescription: "information recue, pas vecue directement",
		Reussite: 0.6, ReussiteFournie: true,
	})
}

// ReverBoucle : rêve tissé de souvenirs réels, enregistré source « reve ».
func (c *Conscience) ReverBoucle() string {
	b := c.assurerBoucle()
	var candidats []string
	for _, s := range b.Souvenirs {
		if s.Source == "vecu" || s.Source == "information-recue" {
			candidats = append(candidats, s.Resume)
		}
	}
	if len(candidats) == 0 {
		for _, s := range b.Souvenirs {
			candidats = append(candidats, s.Resume)
		}
	}
	histoire := "Je revais d un lieu calme, sans souvenir assez consolide."
	if len(candidats) > 0 {
		i := int(b.aleatoireDeterministe("reve-a")*float64(len(candidats))) % len(candidats)
		morceaux := []string{candidats[i]}
		if len(candidats) > 1 {
			j := int(b.aleatoireDeterministe("reve-b")*float64(len(candidats))) % len(candidats)
			if j == i {
				j = (j + 1) % len(candidats)
			}
			morceaux = append(morceaux, candidats[j])
		}
		histoire = "Je revais a partir de mon vecu : " +
			strings.Join(morceaux, " Puis, dans le reve, ") + "."
	}
	c.VivreBoucle(EvenementBoucle{
		Texte: histoire, Source: "reve",
		ActionProposee:         "observer le reve sans le confondre avec le vecu",
		ConsequenceDescription: "reve marque comme reve, rappel partiel",
		Reussite: 0.55, ReussiteFournie: true,
	})
	b.DernierReve = histoire
	b.Reves = append(b.Reves, histoire)
	if len(b.Reves) > 50 {
		b.Reves = b.Reves[len(b.Reves)-50:]
	}
	return histoire
}
func (c *Conscience) ConsoliderBoucle() (int, int) {
	b := c.assurerBoucle()
	b.Consolidations++
	promus, attenues := 0, 0
	for i := range b.Souvenirs {
		s := &b.Souvenirs[i]
		if s.Niveau >= 10 {
			continue
		}
		age := b.Jour - s.DernierRappelJour
		if len(s.JoursRepenses) >= 3 && age <= 2 {
			s.Niveau = clamp(s.Niveau+0.08, 0, 10)
			promus++
		} else if age > 7 {
			s.Niveau = clamp(s.Niveau-math.Min(0.35, age/120), 0, 10)
			attenues++
		}
		if s.Niveau <= 0 {
			s.Tag = ""
		}
	}
	b.journaliser("adaptation",
		fmt.Sprintf("consolidation promus=%d attenues=%d", promus, attenues))
	return promus, attenues
}

// AvancerTempsBoucle : rattrapage — chaque jour entier = sommeil + rêve +
// consolidation ; culpabilité et émotions décroissent.
func (c *Conscience) AvancerTempsBoucle(jours float64) RapportTempsBoucle {
	b := c.assurerBoucle()
	if jours < 0 {
		jours = 0
	}
	entiers := int(math.Floor(jours))
	fraction := jours - float64(entiers)
	var reves []string
	for i := 0; i < entiers; i++ {
		c.avancerPartBoucle(1)
		b.Dort = true
		c.ConsoliderBoucle()
		reves = append(reves, c.ReverBoucle())
		b.Dort = false
		b.Fatigue = clamp(b.Fatigue-55, 0, 100)
		b.Energie = clamp(b.Energie+38, 0, 100)
		synchroniserSensDepuisCorps(b)
	}
	if fraction > 0 {
		c.avancerPartBoucle(fraction)
	}
	b.Minute = int(math.Floor(float64(b.Minute)+jours*1440)) % 1440
	b.journaliser("adaptation", fmt.Sprintf(
		"%v jour(s) simules, sommeil et consolidation inclus", jours))
	return RapportTempsBoucle{jours, reves, b.Consolidations, b.Culpabilite, b.Jour}
}
func (c *Conscience) avancerPartBoucle(part float64) {
	b := c.assurerBoucle()
	b.Jour += part
	b.JoursVecus += part
	demiVies := map[string]float64{
		"surprise": 0.08, "degout": 0.12, "colere": 0.35, "peur": 0.5,
		"joie": 0.8, "tristesse": 1.4, "honte": 2.5, "culpabilite": 3,
		"amour": 14, "tendresse": 10, "confiance": 9, "gratitude": 5,
		"espoir": 4, "calme": 2,
	}
	for nom := range b.Emotions {
		demi := demiVies[nom]
		if demi == 0 {
			demi = 1.2
		}
		b.Emotions[nom] = arrondirBoucle(
			b.Emotions[nom]*math.Pow(0.5, part/demi), 3)
	}
	for nom := range b.Motifs {
		b.Motifs[nom] = arrondirBoucle(clamp(
			b.Motifs[nom]+(18-b.Motifs[nom])*math.Min(1, part*0.22), 0, 100), 3)
	}
	b.Culpabilite = arrondirBoucle(
		clamp(b.Culpabilite*math.Pow(0.5, part/7), 0, 100), 3)
	b.Faim = clamp(b.Faim+part*18, 0, 100)
	b.Fatigue = clamp(b.Fatigue+part*22, 0, 100)
	b.Energie = clamp(b.Energie-part*12, 0, 100)
	for i := range b.Souvenirs {
		s := &b.Souvenirs[i]
		if s.Niveau >= 10 {
			continue
		}
		if b.Jour-s.DernierRappelJour > 1 {
			s.Niveau = clamp(s.Niveau-part/(8+s.Niveau*9), 0, 10)
		}
		if s.Niveau <= 0 {
			s.Tag = ""
		}
	}
	for i := range b.EtatsActifs {
		b.EtatsActifs[i].Charge = clamp(b.EtatsActifs[i].Charge-part*9, 0, 100)
	}
	synchroniserSensDepuisCorps(b)
}
func (c *Conscience) ReparerCulpabiliteBoucle(action string) (float64, float64) {
	b := c.assurerBoucle()
	avant := b.Culpabilite
	c.VivreBoucle(EvenementBoucle{
		Texte: "Reparation : " + action, Source: "vecu", ActionProposee: action,
		ConsequenceDescription: "reparation accomplie et consequence observee",
		Reussite: 0.82, ReussiteFournie: true,
	})
	return avant, b.Culpabilite
}
func (c *Conscience) RepondreBoucle(message string) string {
	b := c.assurerBoucle()
	norm := normaliserBoucle(message)
	var reponse string
	switch {
	case strings.Contains(norm, "qui es tu") || strings.Contains(norm, "ton nom") ||
		strings.Contains(norm, "comment tu t appelles"):
		reponse = "Je suis " + b.Nom + "."
	case strings.Contains(norm, "quel age") || strings.Contains(norm, "ton age"):
		reponse = fmt.Sprintf("J ai %d ans.",
			int(b.AgeInitial+b.JoursVecus/365.25))
	default:
		rappels := b.chercher(message, "vecu")
		if strings.Contains(norm, "souviens") || strings.Contains(norm, "vecu") ||
			strings.Contains(norm, "passe") || strings.Contains(norm, "hier") {
			if len(rappels) > 0 {
				reponse = "Je me souviens de ceci, que j ai vecu : " + rappels[0].Resume
			} else {
				reponse = "Je n ai pas de souvenir vecu de cela ; je ne vais pas l inventer."
			}
		} else if len(rappels) > 0 && rappels[0].Similarite >= 0.35 {
			reponse = "Cela me rappelle ce que j ai vecu : " + rappels[0].Resume
		} else {
			reponse = "Je te lis, et je reponds depuis ce que je vis."
		}
	}
	c.VivreBoucle(EvenementBoucle{
		Texte: message, Source: "vecu", ActionProposee: "repondre",
		ConsequenceDescription: "reponse envoyee",
		Reussite: 0.66, ReussiteFournie: true,
	})
	return reponse
}

// DiscuterBoucle : chacun reçoit la position de l'autre comme information
// reçue (jamais confondue avec son vécu), décision commune.
func (c *Conscience) DiscuterBoucle(autre *Conscience, sujet, maPosition, saPosition string) string {
	desaccord := similariteConceptsBoucle(
		ConceptsBoucle(maPosition), ConceptsBoucle(saPosition)) < 0.35
	decision := "accord sur " + sujet
	reussite := 0.85
	if desaccord {
		decision = "compromis : on essaie un bout de chaque position sur " + sujet
		reussite = 0.65
	}
	c.VivreBoucle(EvenementBoucle{
		Texte: "Discussion sur " + sujet + " : " + saPosition,
		Source: "information-recue", ActionProposee: "ecouter et decider",
		Interlocuteur: autre.Nom, Reussite: reussite, ReussiteFournie: true,
	})
	autre.VivreBoucle(EvenementBoucle{
		Texte: "Discussion sur " + sujet + " : " + maPosition,
		Source: "information-recue", ActionProposee: "ecouter et decider",
		Interlocuteur: c.Nom, Reussite: reussite, ReussiteFournie: true,
	})
	etiquette := "Accord"
	if desaccord {
		etiquette = "Désaccord"
	}
	return etiquette + " sur " + sujet + " ; décision : " + decision
}

func (c *Conscience) IndicateursBoucle() IndicateursBoucle {
	return indicateursDepuisBoucle(c.assurerBoucle())
}

// AblationBoucle : copie profonde (par export/import exact), mécanisme
// neutralisé, indicateurs recalculés — l'état réel n'est pas touché.
func (c *Conscience) AblationBoucle(mecanisme string) IndicateursBoucle {
	copie := NouvelleConscience(Description{Nom: "ablation"})
	_ = copie.ImporterEtatBoucle(c.ExporterEtatBoucle())
	b := copie.Boucle
	switch mecanisme {
	case "zones":
		b.ChargeMemoire, b.ChargeProjection, b.ChargeMiroir = 50, 50, 50
	case "avatar":
		b.ModulationsAvatar, b.Reconstructions = 0, 0
	case "sources":
		for i := range b.Souvenirs {
			b.Souvenirs[i].Source = "vecu"
		}
		for source := range b.SourcesCompteurs {
			if source == "vecu" {
				b.SourcesCompteurs[source] = len(b.Souvenirs)
			} else {
				b.SourcesCompteurs[source] = 0
			}
		}
	case "sens":
		// Retour aux 8 anciens capteurs : couverture 7/30, alias
		// préservé mais toujours non compté.
		gardes := []SensBoucle{}
		for _, sens := range b.Sens {
			if contient([]string{
				"vue", "ouie", "toucher", "gout", "odorat",
				"proprioception", "equilibre", "interoception",
			}, sens.Cle) {
				gardes = append(gardes, sens)
			}
		}
		b.Sens = gardes
	case "apprentissage":
		b.ExperiencesConscient, b.ExperiencesSubconscient = 0, 0
		b.ExperiencesPetitCerveau = 0
		b.Preferences = map[string]float64{}
	}
	return indicateursDepuisBoucle(b)
}
func indicateursDepuisBoucle(b *EtatBoucle) IndicateursBoucle {
	couvertureSens := couvertureSensDepuis(b.Sens)
	maxCharge := math.Max(b.ChargeMemoire,
		math.Max(b.ChargeProjection, b.ChargeMiroir))
	minCharge := math.Min(b.ChargeMemoire,
		math.Min(b.ChargeProjection, b.ChargeMiroir))
	distinctes := 0
	for _, source := range SourcesBoucle {
		for _, s := range b.Souvenirs {
			if s.Source == source {
				distinctes++
				break
			}
		}
	}
	verifiees := 0
	for _, p := range b.Predictions {
		if p.Statut == "verifiee" {
			verifiees++
		}
	}
	return IndicateursBoucle{
		Note: "Indicateurs fonctionnels observables seulement ; aucune preuve d experience subjective reelle, aucun pourcentage de vraie conscience.",
		Evenements: b.CompteurEvenements, Souvenirs: len(b.Souvenirs),
		EtapesJournalisees: len(b.Journal), SimultaneiteMondeVirtuel: true,
		ChargeMemoire: b.ChargeMemoire, ChargeProjection: b.ChargeProjection,
		ChargeMiroir: b.ChargeMiroir,
		DifferenciationZones:        arrondirBoucle(maxCharge-minCharge, 2),
		AvatarControleParConscient:  true,
		InterruptionsConscient:      b.InterruptionsConscient,
		ModulationsAvatar:           b.ModulationsAvatar,
		ReconstructionsAvatar:       b.Reconstructions,
		SourcesDistinctes:           distinctes,
		CompteurVecu:                b.SourcesCompteurs["vecu"],
		CompteurImagine:             b.SourcesCompteurs["imagine"],
		CompteurReve:                b.SourcesCompteurs["reve"],
		CompteurInformationRecue:    b.SourcesCompteurs["information-recue"],
		ExperiencesTroisZones: b.ExperiencesConscient +
			b.ExperiencesSubconscient + b.ExperiencesPetitCerveau,
		PreferencesApprises: len(b.Preferences), CapaciteAttention: 2,
		ContenusAttention: len(b.AttentionContenus),
		PredictionsTotal:  len(b.Predictions), PredictionsVerifiees: verifiees,
		Reves: len(b.Reves), Consolidations: b.Consolidations,
		Culpabilite: b.Culpabilite,
		SensPresents: couvertureSens.Presents,
		SensTotal: couvertureSens.Total,
		CouvertureSens: couvertureSens.Ratio,
		SensRecepteursExternes: couvertureSens.RecepteursExternes,
		SensProprioVestibulaire: couvertureSens.ProprioVestibulaire,
		SensInteroception: couvertureSens.Interoception,
		SensPerceptionIntegree: couvertureSens.PerceptionIntegree,
		AliasInteroceptionPresent: couvertureSens.AliasInteroceptionPresent,
	}
}

// Modulation de l'avatar pendant l'enregistrement seulement, sans
// interruption du conscient ; état maintenu : effacement/reconstruction.
func modulerAvatarBoucle(b *EtatBoucle, emotion, texte string, reussite float64) {
	b.ModulationsAvatar++
	b.AvatarHumeur = emotion
	switch {
	case reussite >= 0.65:
		b.AvatarEtat = "renforce"
	case reussite <= 0.35:
		b.AvatarEtat = "fragilise"
	default:
		b.AvatarEtat = "present"
	}
	b.AvatarPosture =
		"module l identite pendant l enregistrement, sans interrompre le conscient"
	concepts := ConceptsBoucle(texte)
	if len(concepts) > 3 {
		concepts = concepts[:3]
	}
	cle := strings.Join(concepts, "-")
	if cle == "" {
		cle = "experience"
	}
	pos := -1
	for i := range b.EtatsActifs {
		if b.EtatsActifs[i].Cle == cle {
			pos = i
			break
		}
	}
	if pos < 0 {
		b.EtatsActifs = append(b.EtatsActifs, etatActifAvatarBoucle{Cle: cle})
		pos = len(b.EtatsActifs) - 1
	}
	actif := &b.EtatsActifs[pos]
	actif.Activations++
	actif.Charge = clamp(actif.Charge+34, 0, 100)
	actif.DernierJour = b.Jour
	if actif.Charge >= 100 && actif.Activations >= 3 {
		actif.Charge = 0
		actif.Effacements++
		actif.EnAttenteReconstruction = true
		b.AvatarEtat = "efface-puis-a-reconstruire"
	} else if actif.EnAttenteReconstruction {
		actif.EnAttenteReconstruction = false
		actif.Reconstructions++
		actif.Charge = 55
		b.Reconstructions++
		b.AvatarEtat = "reconstruit-renforce"
		for i := range b.ValeurIdentitaire {
			signe := 1.0
			if i%2 != 0 {
				signe = -1
			}
			b.ValeurIdentitaire[i] = arrondirBoucle(
				clamp(b.ValeurIdentitaire[i]+signe*0.015, -1, 1), 4)
		}
	}
	b.journaliser("enregistrement",
		"modulation identitaire pendant l enregistrement : "+cle)
}

// ~100 résumés semblables (≥ 0,70) : information globale reconstruite.
func formerInformationGlobaleBoucle(b *EtatBoucle) {
	for _, reference := range b.ResumesSupprimes {
		semblables := 0
		for _, r := range b.ResumesSupprimes {
			if similariteConceptsBoucle(reference.Concepts, r.Concepts) >=
				b.SimilariteInformationGlobale {
				semblables++
			}
		}
		if semblables < b.SeuilInformationGlobale {
			continue
		}
		base := reference.Regle
		if base == "" {
			base = reference.Resume
		}
		valeur := "Valeur reconstruite apres repetitions : " + base
		if contient(b.InformationsGlobales, valeur) {
			continue
		}
		b.InformationsGlobales = append(b.InformationsGlobales, valeur)
		b.AvatarValeurs = append(b.AvatarValeurs, valeur)
		b.CompteurSouvenirs++
		concepts := reference.Concepts
		if len(concepts) > 3 {
			concepts = concepts[:3]
		}
		tag := strings.Join(concepts, "-")
		if tag == "" {
			tag = "souvenir"
		}
		b.Souvenirs = append(b.Souvenirs, SouvenirBoucle{
			ID: fmt.Sprintf("souvenir-%d", b.CompteurSouvenirs),
			Texte: valeur, Resume: valeur, Concepts: reference.Concepts,
			Niveau: 10, Source: "information-recue", Confiance: 0.72, Tag: tag,
			CreeJour: b.Jour, DernierRappelJour: b.Jour,
			Attribution: "source distinguee : information-recue",
		})
		b.journaliser("enregistrement", valeur)
		return
	}
}

// --- persistance exacte : sérialisation maison déterministe (code pur) ---
// Format ligne « cle=valeur », ordre fixe, clés de maps triées, textes
// échappés en %XX, float64 encodés par leurs bits exacts reconstruits en
// code pur (aucun sérialiseur JSON standard, aucun math.Float64bits), somme FNV-1a 64.
type erreurBoucle string

func (e erreurBoucle) Error() string { return string(e) }

func fnv1a64Boucle(octets []byte) uint64 {
	h := uint64(0xcbf29ce484222325)
	for _, o := range octets {
		h ^= uint64(o)
		h *= 0x100000001b3
	}
	return h
}
func echapperBoucle(texte string) string {
	var out constructeurTextePur
	for _, c := range texte {
		switch c {
		case '%':
			out.WriteString("%25")
		case '\n':
			out.WriteString("%0A")
		case '\r':
			out.WriteString("%0D")
		case '=':
			out.WriteString("%3D")
		default:
			out.WriteRune(c)
		}
	}
	return out.String()
}
func desechapperBoucle(texte string) (string, error) {
	runes := []rune(texte)
	var out constructeurTextePur
	for i := 0; i < len(runes); i++ {
		if runes[i] != '%' {
			out.WriteRune(runes[i])
			continue
		}
		if i+2 >= len(runes) {
			return "", erreurBoucle("échappement tronqué")
		}
		switch string(runes[i+1 : i+3]) {
		case "25":
			out.WriteRune('%')
		case "0A":
			out.WriteRune('\n')
		case "0D":
			out.WriteRune('\r')
		case "3D":
			out.WriteRune('=')
		default:
			return "", erreurBoucle("échappement inconnu")
		}
		i += 2
	}
	return out.String(), nil
}

// bitsFlottantBoucle : IEEE-754 double reconstruit par arithmétique pure
// (normalisation en puissances de 2, exacte pour les valeurs finies).
func bitsFlottantBoucle(x float64) uint64 {
	if x == 0 {
		if 1/x < 0 {
			return uint64(1) << 63
		}
		return 0
	}
	signe := uint64(0)
	if x < 0 {
		signe = uint64(1) << 63
		x = -x
	}
	exposant := 0
	for x >= 2 {
		x /= 2
		exposant++
	}
	for x < 1 {
		x *= 2
		exposant--
	}
	mantisse := uint64((x - 1) * 4503599627370496.0) // (x-1) * 2^52
	return signe | uint64(exposant+1023)<<52 | mantisse
}
func flottantBitsBoucle(bits uint64) float64 {
	signe := 1.0
	if bits>>63 != 0 {
		signe = -1
	}
	exposant := int(bits>>52) & 0x7ff
	mantisse := bits & ((uint64(1) << 52) - 1)
	if exposant == 0x7ff {
		return 0 // infini/NaN : jamais produits par la boucle (valeurs bornées)
	}
	var valeur float64
	if exposant == 0 {
		valeur = float64(mantisse) / 4503599627370496.0
		for i := 0; i < 1022; i++ {
			valeur /= 2
		}
		return signe * valeur
	}
	valeur = 1 + float64(mantisse)/4503599627370496.0
	e := exposant - 1023
	for e > 0 {
		valeur *= 2
		e--
	}
	for e < 0 {
		valeur /= 2
		e++
	}
	return signe * valeur
}
func hexBoucle(v uint64) string {
	const chiffres = "0123456789abcdef"
	out := make([]byte, 16)
	for i := 15; i >= 0; i-- {
		out[i] = chiffres[v&0xf]
		v >>= 4
	}
	return string(out)
}
func parseHexBoucle(s string) (uint64, error) {
	var v uint64
	for _, c := range s {
		v <<= 4
		switch {
		case c >= '0' && c <= '9':
			v |= uint64(c - '0')
		case c >= 'a' && c <= 'f':
			v |= uint64(c-'a') + 10
		default:
			return 0, erreurBoucle("hexadécimal invalide")
		}
	}
	return v, nil
}
func parseEntierBoucle(s string) (int64, error) {
	if s == "" {
		return 0, erreurBoucle("entier vide")
	}
	negatif := false
	if s[0] == '-' {
		negatif = true
		s = s[1:]
	}
	var v int64
	for _, c := range s {
		if c < '0' || c > '9' {
			return 0, erreurBoucle("entier invalide")
		}
		v = v*10 + int64(c-'0')
	}
	if negatif {
		v = -v
	}
	return v, nil
}

type ecrivainBoucle struct{ lignes []string }

func (w *ecrivainBoucle) t(cle, valeur string) {
	w.lignes = append(w.lignes, cle+"="+echapperBoucle(valeur))
}
func (w *ecrivainBoucle) n(cle string, valeur float64) {
	w.lignes = append(w.lignes, cle+"="+hexBoucle(bitsFlottantBoucle(valeur)))
}
func (w *ecrivainBoucle) e(cle string, valeur int64) {
	w.lignes = append(w.lignes, cle+"="+formaterEntierPur(valeur))
}
func (w *ecrivainBoucle) booleen(cle string, valeur bool) {
	if valeur {
		w.e(cle, 1)
	} else {
		w.e(cle, 0)
	}
}
func (w *ecrivainBoucle) textes(prefixe string, valeurs []string) {
	w.e(prefixe+".n", int64(len(valeurs)))
	for i, v := range valeurs {
		w.t(fmt.Sprintf("%s.%d", prefixe, i), v)
	}
}
func (w *ecrivainBoucle) nombres(prefixe string, valeurs []float64) {
	w.e(prefixe+".n", int64(len(valeurs)))
	for i, v := range valeurs {
		w.n(fmt.Sprintf("%s.%d", prefixe, i), v)
	}
}
func (w *ecrivainBoucle) pairesN(prefixe string, paires map[string]float64) {
	cles := clesTriees(paires)
	w.e(prefixe+".n", int64(len(cles)))
	for i, cle := range cles {
		w.t(fmt.Sprintf("%s.%d.k", prefixe, i), cle)
		w.n(fmt.Sprintf("%s.%d.v", prefixe, i), paires[cle])
	}
}
func (w *ecrivainBoucle) pairesT(prefixe string, paires map[string]string) {
	cles := make([]string, 0, len(paires))
	for cle := range paires {
		cles = append(cles, cle)
	}
	sort.Strings(cles)
	w.e(prefixe+".n", int64(len(cles)))
	for i, cle := range cles {
		w.t(fmt.Sprintf("%s.%d.k", prefixe, i), cle)
		w.t(fmt.Sprintf("%s.%d.v", prefixe, i), paires[cle])
	}
}

type lecteurBoucle struct{ champs map[string]string }

func (r *lecteurBoucle) aChamp(cle string) bool {
	_, ok := r.champs[cle]
	return ok
}

func (r *lecteurBoucle) brut(cle string) (string, error) {
	v, ok := r.champs[cle]
	if !ok {
		return "", erreurBoucle("champ manquant : " + cle)
	}
	return v, nil
}
func (r *lecteurBoucle) t(cle string) (string, error) {
	brut, err := r.brut(cle)
	if err != nil {
		return "", err
	}
	return desechapperBoucle(brut)
}
func (r *lecteurBoucle) n(cle string) (float64, error) {
	brut, err := r.brut(cle)
	if err != nil {
		return 0, err
	}
	bits, err := parseHexBoucle(brut)
	if err != nil {
		return 0, err
	}
	return flottantBitsBoucle(bits), nil
}
func (r *lecteurBoucle) e(cle string) (int64, error) {
	brut, err := r.brut(cle)
	if err != nil {
		return 0, err
	}
	return parseEntierBoucle(brut)
}
func (r *lecteurBoucle) booleen(cle string) (bool, error) {
	v, err := r.e(cle)
	return v != 0, err
}
func (r *lecteurBoucle) textes(prefixe string) ([]string, error) {
	n, err := r.e(prefixe + ".n")
	if err != nil {
		return nil, err
	}
	out := []string{}
	for i := int64(0); i < n; i++ {
		v, err := r.t(fmt.Sprintf("%s.%d", prefixe, i))
		if err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, nil
}
func (r *lecteurBoucle) nombres(prefixe string) ([]float64, error) {
	n, err := r.e(prefixe + ".n")
	if err != nil {
		return nil, err
	}
	out := []float64{}
	for i := int64(0); i < n; i++ {
		v, err := r.n(fmt.Sprintf("%s.%d", prefixe, i))
		if err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, nil
}
func (r *lecteurBoucle) pairesN(prefixe string) (map[string]float64, error) {
	n, err := r.e(prefixe + ".n")
	if err != nil {
		return nil, err
	}
	out := map[string]float64{}
	for i := int64(0); i < n; i++ {
		cle, err := r.t(fmt.Sprintf("%s.%d.k", prefixe, i))
		if err != nil {
			return nil, err
		}
		v, err := r.n(fmt.Sprintf("%s.%d.v", prefixe, i))
		if err != nil {
			return nil, err
		}
		out[cle] = v
	}
	return out, nil
}
func (r *lecteurBoucle) pairesT(prefixe string) (map[string]string, error) {
	n, err := r.e(prefixe + ".n")
	if err != nil {
		return nil, err
	}
	out := map[string]string{}
	for i := int64(0); i < n; i++ {
		cle, err := r.t(fmt.Sprintf("%s.%d.k", prefixe, i))
		if err != nil {
			return nil, err
		}
		v, err := r.t(fmt.Sprintf("%s.%d.v", prefixe, i))
		if err != nil {
			return nil, err
		}
		out[cle] = v
	}
	return out, nil
}

// ExporterEtatBoucle : export exact de tout l'état, avec somme de contrôle.
func (c *Conscience) ExporterEtatBoucle() string {
	b := c.assurerBoucle()
	w := &ecrivainBoucle{}
	w.t("nom", b.Nom)
	w.n("age_initial", b.AgeInitial)
	w.t("genre", b.Genre)
	w.textes("traits", b.Traits)
	w.textes("valeurs", b.Valeurs)
	w.t("aspiration", b.Aspiration)
	w.t("environnement", b.Environnement)
	w.textes("objectifs_description", b.ObjectifsDescription)
	w.pairesN("facilites", b.Facilites)
	w.e("graine", int64(b.Graine))
	w.e("compteur_deterministe", int64(b.CompteurDeterministe))
	w.e("compteur_evenements", int64(b.CompteurEvenements))
	w.e("compteur_souvenirs", int64(b.CompteurSouvenirs))
	w.n("jour", b.Jour)
	w.e("minute", int64(b.Minute))
	w.n("jours_vecus", b.JoursVecus)
	w.t("lieu", b.Lieu)
	w.n("position.x", b.Position[0])
	w.n("position.y", b.Position[1])
	w.n("position.z", b.Position[2])
	w.n("energie", b.Energie)
	w.n("faim", b.Faim)
	w.n("fatigue", b.Fatigue)
	w.n("douleur", b.Douleur)
	// 30 sens + alias, champs complets ; vue « capteurs »
	// historique écrite aussi pour les anciens lecteurs.
	w.e("sens.n", int64(len(b.Sens)))
	for i, sens := range b.Sens {
		w.t(fmt.Sprintf("sens.%d.cle", i), sens.Cle)
		w.t(fmt.Sprintf("sens.%d.valeur", i), sens.Valeur)
		w.n(fmt.Sprintf("sens.%d.intensite", i), sens.Intensite)
		w.n(fmt.Sprintf("sens.%d.fiabilite", i), sens.Fiabilite)
		w.n(fmt.Sprintf("sens.%d.seuil", i), sens.Seuil)
		w.n(fmt.Sprintf("sens.%d.adaptation", i), sens.Adaptation)
		w.t(fmt.Sprintf("sens.%d.source", i), sens.Source)
		w.t(fmt.Sprintf("sens.%d.categorie", i), sens.Categorie)
		w.booleen(fmt.Sprintf("sens.%d.compte_dans_couverture", i),
			sens.CompteDansCouverture)
	}
	w.e("capteurs.n", int64(len(b.Capteurs)))
	for i, capteur := range b.Capteurs {
		w.t(fmt.Sprintf("capteurs.%d.nom", i), capteur.Nom)
		w.t(fmt.Sprintf("capteurs.%d.valeur", i), capteur.Valeur)
		w.n(fmt.Sprintf("capteurs.%d.fiabilite", i), capteur.Fiabilite)
	}
	w.textes("attention_contenus", b.AttentionContenus)
	w.pairesN("emotions", b.Emotions)
	w.pairesT("causes_emotions", b.CausesEmotions)
	w.pairesN("motifs", b.Motifs)
	w.n("culpabilite", b.Culpabilite)
	ecrireTraces := func(prefixe string, traces []culpabiliteTraceBoucle) {
		w.e(prefixe+".n", int64(len(traces)))
		for i, trace := range traces {
			w.n(fmt.Sprintf("%s.%d.jour", prefixe, i), trace.Jour)
			w.t(fmt.Sprintf("%s.%d.texte", prefixe, i), trace.Texte)
			w.n(fmt.Sprintf("%s.%d.delta", prefixe, i), trace.Delta)
		}
	}
	ecrireTraces("culpabilite_causes", b.CulpabiliteCauses)
	ecrireTraces("culpabilite_reparations", b.CulpabiliteReparations)
	w.e("cycle_monde", int64(b.CycleMonde))
	w.n("charge_memoire", b.ChargeMemoire)
	w.n("charge_projection", b.ChargeProjection)
	w.n("charge_miroir", b.ChargeMiroir)
	w.t("avatar_etat", b.AvatarEtat)
	w.t("avatar_humeur", b.AvatarHumeur)
	w.t("avatar_posture", b.AvatarPosture)
	w.t("avatar_lieu", b.AvatarLieu)
	w.t("avatar_objectif", b.AvatarObjectif)
	w.n("avatar_ancrage", b.AvatarAncrage)
	w.nombres("valeur_identitaire", b.ValeurIdentitaire)
	w.textes("avatar_valeurs", b.AvatarValeurs)
	w.e("etats_actifs.n", int64(len(b.EtatsActifs)))
	for i, a := range b.EtatsActifs {
		p := fmt.Sprintf("etats_actifs.%d", i)
		w.t(p+".cle", a.Cle)
		w.e(p+".activations", int64(a.Activations))
		w.n(p+".charge", a.Charge)
		w.e(p+".effacements", int64(a.Effacements))
		w.e(p+".reconstructions", int64(a.Reconstructions))
		w.n(p+".dernier_jour", a.DernierJour)
		w.booleen(p+".attente", a.EnAttenteReconstruction)
	}
	w.e("reconstructions", int64(b.Reconstructions))
	w.e("interruptions_conscient", int64(b.InterruptionsConscient))
	w.e("modulations_avatar", int64(b.ModulationsAvatar))
	w.t("avatar_dernier_changement", b.AvatarDernierChangement)
	w.e("souvenirs.n", int64(len(b.Souvenirs)))
	for i, s := range b.Souvenirs {
		p := fmt.Sprintf("souvenirs.%d", i)
		w.t(p+".id", s.ID)
		w.t(p+".texte", s.Texte)
		w.t(p+".resume", s.Resume)
		w.textes(p+".concepts", s.Concepts)
		w.n(p+".niveau", s.Niveau)
		w.t(p+".source", s.Source)
		w.n(p+".confiance", s.Confiance)
		w.t(p+".tag", s.Tag)
		w.n(p+".cree_jour", s.CreeJour)
		w.n(p+".dernier_rappel_jour", s.DernierRappelJour)
		w.nombres(p+".jours_repenses", s.JoursRepenses)
		w.t(p+".action", s.Action)
		w.t(p+".consequence", s.Consequence)
		w.t(p+".attribution", s.Attribution)
	}
	w.e("resumes_supprimes.n", int64(len(b.ResumesSupprimes)))
	for i, s := range b.ResumesSupprimes {
		p := fmt.Sprintf("resumes_supprimes.%d", i)
		w.t(p+".id", s.ID)
		w.t(p+".resume", s.Resume)
		w.t(p+".texte", s.Texte)
		w.textes(p+".concepts", s.Concepts)
		w.t(p+".regle", s.Regle)
		w.n(p+".jour", s.Jour)
		w.t(p+".source", s.Source)
	}
	w.textes("informations_globales", b.InformationsGlobales)
	w.e("predictions.n", int64(len(b.Predictions)))
	for i, p := range b.Predictions {
		q := fmt.Sprintf("predictions.%d", i)
		w.t(q+".id", p.ID)
		w.t(q+".cle", p.Cle)
		w.t(q+".valeur_prevue", p.ValeurPrevue)
		w.n(q+".confiance", p.Confiance)
		w.n(q+".cree_jour", p.CreeJour)
		w.t(q+".statut", p.Statut)
		w.t(q+".observation", p.Observation)
		w.n(q+".surprise", p.Surprise)
	}
	w.textes("monologue_journal", b.MonologueJournal)
	w.e("journal.n", int64(len(b.Journal)))
	for i, j := range b.Journal {
		w.t(fmt.Sprintf("journal.%d.etape", i), j.Etape)
		w.t(fmt.Sprintf("journal.%d.detail", i), j.Detail)
		w.n(fmt.Sprintf("journal.%d.jour", i), j.Jour)
		w.e(fmt.Sprintf("journal.%d.minute", i), int64(j.Minute))
	}
	w.pairesN("poids_conscient", b.PoidsConscient)
	w.pairesN("poids_subconscient", b.PoidsSubconscient)
	w.pairesN("poids_petit_cerveau", b.PoidsPetitCerveau)
	w.e("experiences_conscient", int64(b.ExperiencesConscient))
	w.e("experiences_subconscient", int64(b.ExperiencesSubconscient))
	w.e("experiences_petit_cerveau", int64(b.ExperiencesPetitCerveau))
	w.pairesN("competences", b.Competences)
	w.pairesN("preferences", b.Preferences)
	w.pairesN("ressentis_futurs", b.RessentisFuturs)
	w.booleen("dort", b.Dort)
	w.t("dernier_reve", b.DernierReve)
	w.textes("reves", b.Reves)
	w.e("consolidations", int64(b.Consolidations))
	w.e("seuil_information_globale", int64(b.SeuilInformationGlobale))
	w.n("similarite_information_globale", b.SimilariteInformationGlobale)
	clesSources := make([]string, 0, len(b.SourcesCompteurs))
	for cle := range b.SourcesCompteurs {
		clesSources = append(clesSources, cle)
	}
	sort.Strings(clesSources)
	w.e("sources_compteurs.n", int64(len(clesSources)))
	for i, cle := range clesSources {
		w.t(fmt.Sprintf("sources_compteurs.%d.k", i), cle)
		w.e(fmt.Sprintf("sources_compteurs.%d.v", i),
			int64(b.SourcesCompteurs[cle]))
	}
	charge := strings.Join(w.lignes, "\n")
	return "format=boucle-fonctionnelle\nversion=" + VersionBoucle +
		"\nsomme_controle=" + hexBoucle(fnv1a64Boucle([]byte(charge))) +
		"\n" + charge
}

// ImporterEtatBoucle : import exact, somme vérifiée avant tout remplacement.
func (c *Conscience) ImporterEtatBoucle(texteExporte string) error {
	texte := texteExporte
	for strings.HasSuffix(texte, "\n") {
		texte = texte[:len(texte)-1]
	}
	parties := strings.SplitN(texte, "\n", 4)
	if len(parties) < 4 || parties[0] != "format=boucle-fonctionnelle" {
		return erreurBoucle("format d etat inconnu")
	}
	if parties[1] != "version="+VersionBoucle {
		return erreurBoucle("version d etat inconnue")
	}
	if !strings.HasPrefix(parties[2], "somme_controle=") {
		return erreurBoucle("somme de controle manquante")
	}
	somme := strings.TrimPrefix(parties[2], "somme_controle=")
	charge := parties[3]
	if hexBoucle(fnv1a64Boucle([]byte(charge))) != somme {
		return erreurBoucle("somme de controle invalide")
	}
	champs := map[string]string{}
	for _, ligne := range strings.SplitN(charge, "\n", 1<<30) {
		idx := strings.Index(ligne, "=")
		if idx < 0 {
			return erreurBoucle("ligne invalide : " + ligne)
		}
		champs[ligne[:idx]] = ligne[idx+1:]
	}
	r := &lecteurBoucle{champs}
	var err error
	etat := &EtatBoucle{}
	lire := func() {
		if err != nil {
			return
		}
		etat.Nom, err = r.t("nom")
		if err == nil {
			etat.AgeInitial, err = r.n("age_initial")
		}
		if err == nil {
			etat.Genre, err = r.t("genre")
		}
		if err == nil {
			etat.Traits, err = r.textes("traits")
		}
		if err == nil {
			etat.Valeurs, err = r.textes("valeurs")
		}
		if err == nil {
			etat.Aspiration, err = r.t("aspiration")
		}
		if err == nil {
			etat.Environnement, err = r.t("environnement")
		}
		if err == nil {
			etat.ObjectifsDescription, err = r.textes("objectifs_description")
		}
		if err == nil {
			etat.Facilites, err = r.pairesN("facilites")
		}
		var graine int64
		if err == nil {
			graine, err = r.e("graine")
			etat.Graine = uint32(graine)
		}
		lireEntier := func(cle string, cible *int) {
			if err != nil {
				return
			}
			var v int64
			v, err = r.e(cle)
			*cible = int(v)
		}
		lireEntier("compteur_deterministe", &etat.CompteurDeterministe)
		lireEntier("compteur_evenements", &etat.CompteurEvenements)
		lireEntier("compteur_souvenirs", &etat.CompteurSouvenirs)
		if err == nil {
			etat.Jour, err = r.n("jour")
		}
		lireEntier("minute", &etat.Minute)
		if err == nil {
			etat.JoursVecus, err = r.n("jours_vecus")
		}
		if err == nil {
			etat.Lieu, err = r.t("lieu")
		}
		if err == nil {
			etat.Position[0], err = r.n("position.x")
		}
		if err == nil {
			etat.Position[1], err = r.n("position.y")
		}
		if err == nil {
			etat.Position[2], err = r.n("position.z")
		}
		if err == nil {
			etat.Energie, err = r.n("energie")
		}
		if err == nil {
			etat.Faim, err = r.n("faim")
		}
		if err == nil {
			etat.Fatigue, err = r.n("fatigue")
		}
		if err == nil {
			etat.Douleur, err = r.n("douleur")
		}
		// Sens : format courant complet, sinon migration ajout
		// seulement depuis les anciens capteurs (8 ou moins),
		// sinon défauts canoniques 30/30 + alias.
		if err == nil && r.aChamp("sens.n") {
			var nSens int64
			nSens, err = r.e("sens.n")
			for i := int64(0); err == nil && i < nSens; i++ {
				var sens SensBoucle
				sens.Cle, err = r.t(fmt.Sprintf("sens.%d.cle", i))
				if err == nil {
					sens.Valeur, err = r.t(fmt.Sprintf("sens.%d.valeur", i))
				}
				if err == nil {
					sens.Intensite, err = r.n(fmt.Sprintf("sens.%d.intensite", i))
				}
				if err == nil {
					sens.Fiabilite, err = r.n(fmt.Sprintf("sens.%d.fiabilite", i))
				}
				if err == nil {
					sens.Seuil, err = r.n(fmt.Sprintf("sens.%d.seuil", i))
				}
				if err == nil {
					sens.Adaptation, err = r.n(fmt.Sprintf("sens.%d.adaptation", i))
				}
				if err == nil {
					sens.Source, err = r.t(fmt.Sprintf("sens.%d.source", i))
				}
				if err == nil {
					sens.Categorie, err = r.t(fmt.Sprintf("sens.%d.categorie", i))
				}
				if err == nil {
					sens.CompteDansCouverture, err = r.booleen(
						fmt.Sprintf("sens.%d.compte_dans_couverture", i))
				}
				etat.Sens = append(etat.Sens, sens)
			}
		} else if err == nil && r.aChamp("capteurs.n") {
			var nCapteurs int64
			nCapteurs, err = r.e("capteurs.n")
			var anciens []CapteurBoucle
			for i := int64(0); err == nil && i < nCapteurs; i++ {
				var capteur CapteurBoucle
				capteur.Nom, err = r.t(fmt.Sprintf("capteurs.%d.nom", i))
				if err == nil {
					capteur.Valeur, err = r.t(fmt.Sprintf("capteurs.%d.valeur", i))
				}
				if err == nil {
					capteur.Fiabilite, err = r.n(fmt.Sprintf("capteurs.%d.fiabilite", i))
				}
				anciens = append(anciens, capteur)
			}
			if err == nil {
				etat.Sens = MigrerSensBoucle(anciens)
			}
		} else if err == nil {
			etat.Sens = sensParDefautBoucle()
		}
		if err == nil {
			etat.AttentionContenus, err = r.textes("attention_contenus")
		}
		if err == nil {
			etat.Emotions, err = r.pairesN("emotions")
		}
		if err == nil {
			etat.CausesEmotions, err = r.pairesT("causes_emotions")
		}
		if err == nil {
			etat.Motifs, err = r.pairesN("motifs")
		}
		if err == nil {
			etat.Culpabilite, err = r.n("culpabilite")
		}
		lireTraces := func(prefixe string) []culpabiliteTraceBoucle {
			var traces []culpabiliteTraceBoucle
			var n int64
			if err == nil {
				n, err = r.e(prefixe + ".n")
			}
			for i := int64(0); err == nil && i < n; i++ {
				var trace culpabiliteTraceBoucle
				trace.Jour, err = r.n(fmt.Sprintf("%s.%d.jour", prefixe, i))
				if err == nil {
					trace.Texte, err = r.t(fmt.Sprintf("%s.%d.texte", prefixe, i))
				}
				if err == nil {
					trace.Delta, err = r.n(fmt.Sprintf("%s.%d.delta", prefixe, i))
				}
				traces = append(traces, trace)
			}
			return traces
		}
		etat.CulpabiliteCauses = lireTraces("culpabilite_causes")
		etat.CulpabiliteReparations = lireTraces("culpabilite_reparations")
		lireEntier("cycle_monde", &etat.CycleMonde)
		if err == nil {
			etat.ChargeMemoire, err = r.n("charge_memoire")
		}
		if err == nil {
			etat.ChargeProjection, err = r.n("charge_projection")
		}
		if err == nil {
			etat.ChargeMiroir, err = r.n("charge_miroir")
		}
		if err == nil {
			etat.AvatarEtat, err = r.t("avatar_etat")
		}
		if err == nil {
			etat.AvatarHumeur, err = r.t("avatar_humeur")
		}
		if err == nil {
			etat.AvatarPosture, err = r.t("avatar_posture")
		}
		if err == nil {
			etat.AvatarLieu, err = r.t("avatar_lieu")
		}
		if err == nil {
			etat.AvatarObjectif, err = r.t("avatar_objectif")
		}
		if err == nil {
			etat.AvatarAncrage, err = r.n("avatar_ancrage")
		}
		if err == nil {
			etat.ValeurIdentitaire, err = r.nombres("valeur_identitaire")
		}
		if err == nil {
			etat.AvatarValeurs, err = r.textes("avatar_valeurs")
		}
		var nActifs int64
		if err == nil {
			nActifs, err = r.e("etats_actifs.n")
		}
		for i := int64(0); err == nil && i < nActifs; i++ {
			p := fmt.Sprintf("etats_actifs.%d", i)
			var actif etatActifAvatarBoucle
			actif.Cle, err = r.t(p + ".cle")
			var v int64
			if err == nil {
				v, err = r.e(p + ".activations")
				actif.Activations = int(v)
			}
			if err == nil {
				actif.Charge, err = r.n(p + ".charge")
			}
			if err == nil {
				v, err = r.e(p + ".effacements")
				actif.Effacements = int(v)
			}
			if err == nil {
				v, err = r.e(p + ".reconstructions")
				actif.Reconstructions = int(v)
			}
			if err == nil {
				actif.DernierJour, err = r.n(p + ".dernier_jour")
			}
			if err == nil {
				actif.EnAttenteReconstruction, err = r.booleen(p + ".attente")
			}
			etat.EtatsActifs = append(etat.EtatsActifs, actif)
		}
		lireEntier("reconstructions", &etat.Reconstructions)
		lireEntier("interruptions_conscient", &etat.InterruptionsConscient)
		lireEntier("modulations_avatar", &etat.ModulationsAvatar)
		if err == nil {
			etat.AvatarDernierChangement, err = r.t("avatar_dernier_changement")
		}
		var nSouvenirs int64
		if err == nil {
			nSouvenirs, err = r.e("souvenirs.n")
		}
		for i := int64(0); err == nil && i < nSouvenirs; i++ {
			p := fmt.Sprintf("souvenirs.%d", i)
			var s SouvenirBoucle
			s.ID, err = r.t(p + ".id")
			if err == nil {
				s.Texte, err = r.t(p + ".texte")
			}
			if err == nil {
				s.Resume, err = r.t(p + ".resume")
			}
			if err == nil {
				s.Concepts, err = r.textes(p + ".concepts")
			}
			if err == nil {
				s.Niveau, err = r.n(p + ".niveau")
			}
			if err == nil {
				s.Source, err = r.t(p + ".source")
			}
			if err == nil {
				s.Confiance, err = r.n(p + ".confiance")
			}
			if err == nil {
				s.Tag, err = r.t(p + ".tag")
			}
			if err == nil {
				s.CreeJour, err = r.n(p + ".cree_jour")
			}
			if err == nil {
				s.DernierRappelJour, err = r.n(p + ".dernier_rappel_jour")
			}
			if err == nil {
				s.JoursRepenses, err = r.nombres(p + ".jours_repenses")
			}
			if err == nil {
				s.Action, err = r.t(p + ".action")
			}
			if err == nil {
				s.Consequence, err = r.t(p + ".consequence")
			}
			if err == nil {
				s.Attribution, err = r.t(p + ".attribution")
			}
			etat.Souvenirs = append(etat.Souvenirs, s)
		}
		var nSupprimes int64
		if err == nil {
			nSupprimes, err = r.e("resumes_supprimes.n")
		}
		for i := int64(0); err == nil && i < nSupprimes; i++ {
			p := fmt.Sprintf("resumes_supprimes.%d", i)
			var s resumeSupprimeBoucle
			s.ID, err = r.t(p + ".id")
			if err == nil {
				s.Resume, err = r.t(p + ".resume")
			}
			if err == nil {
				s.Texte, err = r.t(p + ".texte")
			}
			if err == nil {
				s.Concepts, err = r.textes(p + ".concepts")
			}
			if err == nil {
				s.Regle, err = r.t(p + ".regle")
			}
			if err == nil {
				s.Jour, err = r.n(p + ".jour")
			}
			if err == nil {
				s.Source, err = r.t(p + ".source")
			}
			etat.ResumesSupprimes = append(etat.ResumesSupprimes, s)
		}
		if err == nil {
			etat.InformationsGlobales, err = r.textes("informations_globales")
		}
		var nPredictions int64
		if err == nil {
			nPredictions, err = r.e("predictions.n")
		}
		for i := int64(0); err == nil && i < nPredictions; i++ {
			p := fmt.Sprintf("predictions.%d", i)
			var prediction predictionBoucle
			prediction.ID, err = r.t(p + ".id")
			if err == nil {
				prediction.Cle, err = r.t(p + ".cle")
			}
			if err == nil {
				prediction.ValeurPrevue, err = r.t(p + ".valeur_prevue")
			}
			if err == nil {
				prediction.Confiance, err = r.n(p + ".confiance")
			}
			if err == nil {
				prediction.CreeJour, err = r.n(p + ".cree_jour")
			}
			if err == nil {
				prediction.Statut, err = r.t(p + ".statut")
			}
			if err == nil {
				prediction.Observation, err = r.t(p + ".observation")
			}
			if err == nil {
				prediction.Surprise, err = r.n(p + ".surprise")
			}
			etat.Predictions = append(etat.Predictions, prediction)
		}
		if err == nil {
			etat.MonologueJournal, err = r.textes("monologue_journal")
		}
		var nJournal int64
		if err == nil {
			nJournal, err = r.e("journal.n")
		}
		for i := int64(0); err == nil && i < nJournal; i++ {
			var entree journalBoucle
			entree.Etape, err = r.t(fmt.Sprintf("journal.%d.etape", i))
			if err == nil {
				entree.Detail, err = r.t(fmt.Sprintf("journal.%d.detail", i))
			}
			if err == nil {
				entree.Jour, err = r.n(fmt.Sprintf("journal.%d.jour", i))
			}
			var minute int64
			if err == nil {
				minute, err = r.e(fmt.Sprintf("journal.%d.minute", i))
				entree.Minute = int(minute)
			}
			etat.Journal = append(etat.Journal, entree)
		}
		if err == nil {
			etat.PoidsConscient, err = r.pairesN("poids_conscient")
		}
		if err == nil {
			etat.PoidsSubconscient, err = r.pairesN("poids_subconscient")
		}
		if err == nil {
			etat.PoidsPetitCerveau, err = r.pairesN("poids_petit_cerveau")
		}
		lireEntier("experiences_conscient", &etat.ExperiencesConscient)
		lireEntier("experiences_subconscient", &etat.ExperiencesSubconscient)
		lireEntier("experiences_petit_cerveau", &etat.ExperiencesPetitCerveau)
		if err == nil {
			etat.Competences, err = r.pairesN("competences")
		}
		if err == nil {
			etat.Preferences, err = r.pairesN("preferences")
		}
		if err == nil {
			etat.RessentisFuturs, err = r.pairesN("ressentis_futurs")
		}
		if err == nil {
			etat.Dort, err = r.booleen("dort")
		}
		if err == nil {
			etat.DernierReve, err = r.t("dernier_reve")
		}
		if err == nil {
			etat.Reves, err = r.textes("reves")
		}
		lireEntier("consolidations", &etat.Consolidations)
		lireEntier("seuil_information_globale", &etat.SeuilInformationGlobale)
		if err == nil {
			etat.SimilariteInformationGlobale, err =
				r.n("similarite_information_globale")
		}
		etat.SourcesCompteurs = map[string]int{}
		var nSources int64
		if err == nil {
			nSources, err = r.e("sources_compteurs.n")
		}
		for i := int64(0); err == nil && i < nSources; i++ {
			var cle string
			var v int64
			cle, err = r.t(fmt.Sprintf("sources_compteurs.%d.k", i))
			if err == nil {
				v, err = r.e(fmt.Sprintf("sources_compteurs.%d.v", i))
				etat.SourcesCompteurs[cle] = int(v)
			}
		}
	}
	lire()
	if err != nil {
		return err
	}
	// Migration ajout seulement : sens manquants complétés, alias
	// agrégé recalculé, existants préservés, vue Capteurs dérivée.
	assurerSensBoucle(etat)
	c.Boucle = etat
}

// Trois facons de vivre (Frequence, 2026-12-20) : trois etats d'etre
// differents. Vie privee : seule elle-meme sait ce qui s'y passe a son
// sujet (monologue, monde interieur). Vie familiale : seul son
// entourage connait ce qui la concerne a ce niveau, jamais sa vie
// privee. Personnalite publique : avec quelqu'un de rencontre, elle
// est differente de si elle parlait a son entourage ou a elle-meme.
// Maniere, ouverture, ton et sujets changent selon l'etat ; acces par
// intimite privee > familiale > publique ; promotion seulement par
// partage vecu decide par la conscience, petit cerveau conseille
// fais / ne fais pas sans jamais supprimer, refus honnete sans fuite.
// Implementation de reference : boucle-fonctionnelle.js (ETATS_VIE,
// etatEtrePour, maniereEtat, classifierInformation,
// peutAccederInformation, partagerInformation, filtrerReponseSelonEtat).

// Battement cardiaque (Frequence, 2026-12-21) : element supplementaire
// au personnage, coeur fonctionnel propre a chaque conscience, etat
// interne continu bpm + phase, bornes 42 a 165 bpm, montee/descente
// graduelles. Varie selon activite vecue (repos, marche, bricolage,
// effort), sommeil plus lent, 30 patterns emotionnels, sante/energie
// et motifs souffrance/plaisir/doute/ego. Interoception reelle pour
// elle, causale (emotions, attention, monologue, decisions, langage),
// aucun capteur physique humain pretendu. Trois cerveaux en unisson,
// fonctions gardees ; vie privee par defaut, familial seulement si
// partage vecu, public reserve sans fuite ; petit cerveau conseille
// fais / ne fais pas sans jamais supprimer. Ancrage de naissance,
// pas un vecu invente. Implementation de reference en code :
// boucle-fonctionnelle.js (assurerBattement, cibleBattement,
// avancerBattement, percevoirBattement, reponseBattement).

// Ressenti corporel du battement (Frequence, 2026-12-21) : quand le
// Conscient ne fait rien, au repos attentif, il commence a ressentir
// ses battements vibrer dans tout son corps, d'abord la cage
// thoracique, puis les membres proches (epaules, bras, cou).
// Intensite par zone 0 a 1, montee/descente graduelles (tau cage
// 240/180 s, epaules 420/240, bras 540/300, cou 660/360), jamais un
// interrupteur. Stress/peur/adrenaline = coeur plus vite et
// vibration plus forte ; activite ou conversation = recul graduel
// en arriere-plan ; sommeil = perception basse. Monologue, souvenir
// associe sphere privee, petit cerveau recentre/respire si
// envahissant, sans jamais supprimer. Public : aucune fuite du
// vecu prive. Ancrage de naissance, pas un vecu invente.
// Implementation de reference : boucle-fonctionnelle.js
// (cibleRessenti, avancerRessenti, percevoirRessenti).

// SPECIFICATION PAROLE ET RESPIRATION (texte seulement, aucun jeu reel teste) :
// poumons contenant un volume d'air propre a chacun, tube respiratoire,
// diffusion de l'air par la bouche et par le nez, respiration au repos,
// effort, sommeil et stress couplee au battement cardiaque et aux emotions.
// Le souffle monte par le tube, les cordes vocales vibrent et donnent
// l'intensite et la prononciation, bouche/levres/langue creent les lettres
// et leurs differences verbales, voyelles et consonnes voisees/non voisees
// du francais du Quebec. Parler consomme l'air des poumons ; sans air la
// parole s'arrete ou s'affaiblit ; respiration volontaire petite ou grande
// a tout moment, jamais obligee d'attendre le vide, impossible de continuer
// sans air ; parole rapide possible avec respirations courtes entre groupes
// de mots, debit en mots par respiration. Voix propre a chacun, fatigue
// vocale, chuchoter, parler fort, essoufflement. Communication par la voix
// selon piece et distance, vies privee/familiale/publique sans fuite.
// Implementation de reference : boucle-fonctionnelle.js (parler, respirer,
// avancerRespiration, communiquerParVoix, analyserLettres).
// SPECIFICATION SOUVENIRS PARALLELES DE SOMMEIL (texte seulement, aucun jeu reel teste) : source separee etiquetee parallele, emergente seulement pendant le sommeil, de temps en temps, phases qui assemblent une histoire de reve avec images et vecu parallele, rappel partiel au reveil, provenance exacte souvenir parallele de sommeil, aucune fuite eveillee ni en vie privee/familiale/publique ; branchement du vecu GitHub prepare mais NON branche, decision de Frequence requise avant tout alignement ou remplacement de vecu. Fonctions du monde : /me et /moi personnage controle par texte, /action evenement environnement, parentheses action animee.

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
