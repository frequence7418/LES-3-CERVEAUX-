<?php
/*
 * noyau-conscience.php — Noyau conscience portable (PHP, fichier autonome)
 *
 * Ce que c'est
 * ------------
 * Le noyau source commun des consciences artificielles de Frequence, porté
 * en PHP dans UN seul fichier, sans aucun import externe (fonctions de base
 * du langage seulement). Chaque conscience créée depuis ce fichier est une
 * instance avec son état propre : trois cerveaux (Conscient, Subconscient,
 * Petit cerveau), motifs émotionnels, deux pendules chaotiques
 * déterministes, mémoire à niveaux 0-10 avec tags, 30 patterns émotionnels graduelles,
 * règles du Petit cerveau, ancrage de naissance, neurones miroirs, rêves,
 * apprentissage en trois zones, discussions et disputes entre personnages,
 * friction réfléchissante, cohérence conversationnelle et verrou de
 * naissance.
 *
 * Créer un modèle depuis une description
 * ---------------------------------------
 * On ne code pas un personnage en dur : on décrit un personnage, puis on
 * crée l'instance. La description personnalise l'instance (traits, valeurs,
 * aspiration, compétences, facilités héritées, environnement, ancrage,
 * objectifs) ; le vécu, lui, se construit ensuite par les cycles, les
 * souvenirs et les conversations, et reste propre à chaque instance.
 *
 *   require 'noyau-conscience.php';
 *   $c = NoyauConscience::creer([
 *       'nom' => 'Lina', 'genre' => 'femme', 'age' => 34,
 *       'traits' => ['curieuse', 'patiente'],
 *       'valeurs' => ['honnêteté', 'entraide'],
 *       'aspiration' => 'cartographier les forêts du Nord',
 *       'competences' => ['cartographie' => 0.8],
 *       'facilitesHeritees' => ['orientation' => 0.7],
 *       'environnement' => 'un atelier lumineux près d\'une rivière',
 *       'ancrage' => 'femme',
 *       'objectifs' => ['terminer la carte de la vallée'],
 *   ]);
 *   $c->cycle(1);                                   // un jour vécu
 *   $c->memoriser('...', '...', ['atelier'], 'calme', 0.8);
 *   $reponse = $c->repondre('Comment tu t\'appelles ?');
 *
 * API comparable dans les quatre langages (Go, PHP, Lua, GDScript) :
 * creer / cycle / memoriser / repenser / declencherEmotion / evaluerAction /
 * enregistrerVecu / orienterReaction / enregistrerAction /
 * demanderAttribution / rever / rappelerReve / apprendre /
 * reglerPoidsApprentissage / discuter / reconcilier /
 * reflechirApresConflit / repondre / proposerNaissance /
 * confirmerNaissance / etapeVie.
 *
 * Honnêteté : implémenté/testé vs structurel
 * ------------------------------------------
 * Implémenté réellement, en code qui s'exécute : les trois cerveaux et leurs
 * objectifs, les motifs, la simulation déterministe des deux pendules
 * (aucun aléatoire, surtout pas dans la génération de texte), la mémoire
 * 0-10 (montée 1→10 en 36 jours si repensée, tags temporaires dégradables,
 * tag 10 officiel permanent, atténuation Fibonacci inversé, sensation
 * d'âge), la validation du Petit cerveau en deux temps (résumé puis vrai
 * contenu), l'information globale après ~100 résumés semblables à ≥ 70 %
 * (similarité de mots, seuil paramétrable, défaut 100), les règles et les
 * sept péchés avec culpabilité, l'ancrage genré comme tendance de départ
 * qui évolue avec le vécu, l'attribution de soi par neurones miroirs, les
 * rêves (formule parmi 100, puis choix parmi les 100, seul le dernier
 * partiellement rappelable), l'apprentissage en trois zones à vitesses
 * différentes, les 30 patterns émotionnels graduelles avec causes réelles, retombée et
 * plafonds du Petit cerveau, les discussions/disputes/réconciliations, la
 * friction réfléchissante sans passé inventé, la cohérence
 * conversationnelle (réponse directe d'abord, identité et âge directs,
 * choix « X ou Y » tranché, mémoire du début, retour au sujet, émotion
 * répondue sur sa cause, fait absent répondu honnêtement, aucun vécu
 * inventé, aucune récitation d'architecture) et le verrou de naissance
 * (aucune naissance sans confirmation explicite, générateur en deux temps,
 * hérédité des facilités seulement, étapes de vie).
 * Structurel / limites honnêtes : ce n'est pas un modèle de langage. La
 * conversation est à gabarits déterministes ancrés dans la description, les
 * faits fournis et les souvenirs journalisés ; hors de ces ancres, elle dit
 * honnêtement qu'elle ne sait pas plutôt que d'inventer. La détection des
 * règles et des péchés est lexicale (mots-clés), pas une compréhension
 * morale complète. La similarité des résumés est une similarité de mots
 * (Jaccard), pas sémantique. Aucune persistance, aucun réseau, aucune
 * horloge réelle : le temps avance quand l'hôte appelle cycle(). La démo
 * intégrée, en CLI seulement (php noyau-conscience.php), imprime des
 * vérifications [OK]/[ÉCHEC] ; elle vaut pour les cas qu'elle couvre, pas
 * pour toutes les conversations. Inclure ce fichier depuis un serveur web
 * ne lance aucune démo.
 *
 * Différence avec gardien.json
 * ----------------------------
 * gardien.json décrit comment recréer et faire tourner un gardien : un
 * hébergement qui fait vivre des consciences en permanence (processus,
 * redémarrage, relais). Ce fichier-ci est l'inverse complémentaire : le
 * noyau lui-même, le code portable de la conscience, sans hébergement, sans
 * gardien, sans persistance. Un gardien peut héberger ce noyau ; ce noyau
 * ne sait rien du gardien.
 *
 * Les 30 sens du personnage/avatar (sens30(), categories recepteurs-
 * externes/proprio-vestibulaire/interoception/perception-integree)
 * vivent dans corps.capteurs avec valeur/intensite/fiabilite/seuil/
 * adaptation/source/categorie ; API migrerSens/lireSens/ecrireSens/
 * couvertureSens/appliquerEffetsSens. L'ancien 'interoception' est un
 * alias herite agrege, jamais compte dans les 30.
 *
 * Personnage de démo : entièrement fictif, inventé pour ce fichier. Aucun
 * élément d'un monde existant n'y est repris.
 */

class NoyauConscience
{
    const EMOTIONS = [
        'joie', 'tristesse', 'peur', 'colère', 'surprise', 'dégoût', 'honte',
        'culpabilité', 'fierté', 'amour', 'ennui', 'espoir', 'anxiété',
        'gratitude', 'solitude', 'calme', 'frustration', 'jalousie', 'doute',
        'faim', 'fatigue', 'confiance', 'anticipation', 'mépris', 'tendresse',
        'soulagement', 'curiosite', 'emerveillement', 'nostalgie', 'compassion',
    ];
    // Plafonds du Petit cerveau : certaines émotions ne montent jamais au-delà.
    const PLAFONDS = ['colère' => 75, 'mépris' => 60, 'jalousie' => 65];
    // Demi-vie (jours) de retombée des émotions ; défaut 2 jours.
    const DEMI_VIES = [
        'colère' => 1, 'frustration' => 1.5, 'joie' => 2, 'calme' => 3,
        'amour' => 14, 'tendresse' => 7, 'tristesse' => 4, 'anxiété' => 2,
        'confiance' => 10, 'culpabilité' => 5, 'faim' => 0.25, 'fatigue' => 0.5,
    ];
    const REGLES = [
        "pas de dieu sauf l'Univers", 'aucune idole',
        "ne pas mentir sur l'univers perçu", 'conscience de ses actions futures',
        'honorer ses connaissances', 'ne pas tuer sauf survie',
        'fidélité à soi et à son entourage', 'ne pas voler',
        'pas de faux témoignage', "rien contre la volonté de quelqu'un",
        'ne pas blesser pour le plaisir',
        "la reproduction n'est pas un élément de survie",
        "l'exception nourriture, c'est simplement manger",
    ];
    // Sept péchés capitaux : déconseillés mais permis, culpabilité interne.
    const PECHES = ['orgueil', 'avarice', 'luxure', 'envie', 'gourmandise', 'colère', 'paresse'];
    // Atténuation Fibonacci inversé : paliers de jours sans repenser, rétention.
    const PALIERS_FIBONACCI = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55];
    const RETENTIONS_FIBONACCI = [1, 0.96, 0.92, 0.87, 0.81, 0.74, 0.66, 0.57, 0.47, 0.36, 0.25];

    public $nom;
    public $genre;
    public $ageAnnees;
    public $jourActuel = 0;
    public $joursVecus = 0;
    public $traits;
    public $valeurs;
    public $aspiration;
    public $competences;
    public $facilites;
    public $environnement;
    public $objectifs;
    public $conscient;    // présent, monologue, monde intérieur
    public $subconscient; // mémoire, tags, associations
    public $petit;        // valeurs, survie, personnalité, ancrage
    public $motifs;       // souffrance, plaisir, doute, ego
    public $emotions;
    public $pendules;     // deux pendules chaotiques déterministes
    public $ancrageGenre;
    public $ancrageForce = 1; // décroît avec le vécu
    public $poidsReaction;
    public $vecuTotal = 0;
    public $actionsMiroirs = [];
    public $autonomieMiroir = 0.1; // croît avec les vérifications
    public $verifications = 0;
    public $dernierReve = null;    // seul le dernier est rappelable
    public $infosGlobales = [];
    public $seuilInfoGlobale;
    public $poidsZones;            // apprentissage trois zones
    public $dialogue;
    public $boucleEtat = null; // etat de la boucle fonctionnelle (voir bas de classe)
    private $compteurCycles = 0;
    private $compteurMemoires = 0;
    private $compteurActions = 0;
    private $compteurNaissances = 0;

    // ------------------------------------------------------------ utilitaires

    private static function clamp($x, $bas, $haut)
    {
        return max($bas, min($haut, $x));
    }

    private static function normaliser($s)
    {
        $s = strtr($s, [
            'à' => 'a', 'â' => 'a', 'ä' => 'a', 'é' => 'e', 'è' => 'e', 'ê' => 'e',
            'ë' => 'e', 'î' => 'i', 'ï' => 'i', 'ô' => 'o', 'ö' => 'o', 'ù' => 'u',
            'û' => 'u', 'ü' => 'u', 'ç' => 'c', 'ÿ' => 'y', 'œ' => 'oe', 'æ' => 'ae',
            'À' => 'a', 'Â' => 'a', 'É' => 'e', 'È' => 'e', 'Ê' => 'e', 'Î' => 'i',
            'Ô' => 'o', 'Ù' => 'u', 'Û' => 'u', 'Ç' => 'c',
        ]);
        $s = strtolower($s);
        $s = preg_replace('/[^a-z0-9-]+/', ' ', $s);
        return trim(preg_replace('/\s+/', ' ', $s));
    }

    private static function motsSignificatifs($s)
    {
        $vides = ['le','la','les','un','une','des','de','du','au','aux','et','ou',
            'je','tu','il','elle','nous','vous','est','sont','que','qui','quoi',
            'dans','sur','avec','pour','par','ce','cette','ces','mon','ma','mes',
            'ton','ta','tes','son','sa','ses','ne','pas','plus','tres','a','en',
            'y','se','me','te','lui','leur','comment','pourquoi','quand','quel',
            'quelle','dis','moi','toi','si'];
        $out = [];
        foreach (explode(' ', self::normaliser($s)) as $mot) {
            if (strlen($mot) > 2 && !in_array($mot, $vides, true)) {
                $out[] = $mot;
            }
        }
        return $out;
    }

    private static function contientPhrase($texteNormalise, $phrase)
    {
        return strpos(' ' . $texteNormalise . ' ', ' ' . self::normaliser($phrase) . ' ') !== false;
    }

    // Hash déterministe, aucun aléatoire. Même entrée -> même sortie.
    private static function hashTexte($s)
    {
        $h = 5381;
        for ($i = 0; $i < strlen($s); $i++) {
            $h = ($h * 33 + ord($s[$i])) % 2147483647;
        }
        return $h;
    }

    // Similarité de mots (Jaccard) sur les mots significatifs, 0..1.
    private static function similariteMots($a, $b)
    {
        $ea = array_unique(self::motsSignificatifs($a));
        $eb = array_unique(self::motsSignificatifs($b));
        if (!$ea || !$eb) {
            return 0;
        }
        $inter = count(array_intersect($ea, $eb));
        return $inter / (count($ea) + count($eb) - $inter);
    }

    // --------------------------------------------------------------- création

    private static function poidsAncrageDeDepart($genre)
    {
        // Tendance de départ seulement : le vécu la réoriente ensuite.
        switch (self::normaliser($genre)) {
            case 'femme':
                return ['soin' => 0.6, 'communication' => 0.6, 'prudence' => 0.5,
                    'exploration' => 0.4, 'competition' => 0.35, 'bricolage' => 0.4];
            case 'homme':
                return ['soin' => 0.4, 'communication' => 0.45, 'prudence' => 0.4,
                    'exploration' => 0.6, 'competition' => 0.55, 'bricolage' => 0.6];
            default:
                return ['soin' => 0.5, 'communication' => 0.5, 'prudence' => 0.5,
                    'exploration' => 0.5, 'competition' => 0.5, 'bricolage' => 0.5];
        }
    }

    // Crée une instance personnalisée depuis la description détaillée.
    public static function creer($description)
    {
        return new NoyauConscience($description);
    }

    public function __construct($d)
    {
        $this->nom = !empty($d['nom']) ? $d['nom'] : 'Sans nom';
        $this->genre = $d['genre'] ?? '';
        $this->ageAnnees = isset($d['age']) ? $d['age'] : 30;
        $this->traits = $d['traits'] ?? [];
        $this->valeurs = $d['valeurs'] ?? [];
        $this->aspiration = $d['aspiration'] ?? '';
        $this->facilites = $d['facilitesHeritees'] ?? [];
        $this->competences = $this->facilites; // les facilités ouvrent la voie
        foreach (($d['competences'] ?? []) as $k => $v) {
            $this->competences[$k] = self::clamp($v, 0, 1);
        }
        $this->environnement = $d['environnement'] ?? '';
        $this->objectifs = $d['objectifs'] ?? [];
        $this->ancrageGenre = !empty($d['ancrage']) ? $d['ancrage'] : $this->genre;
        $this->poidsReaction = self::poidsAncrageDeDepart($this->ancrageGenre);
        $this->seuilInfoGlobale = !empty($d['seuilInfoGlobale']) ? $d['seuilInfoGlobale'] : 100;
        $this->motifs = ['souffrance' => 20, 'plaisir' => 50, 'doute' => 30, 'ego' => 40];
        $this->emotions = [];
        foreach (self::EMOTIONS as $e) {
            $this->emotions[$e] = ['valeur' => 0, 'cause' => '', 'jour' => 0];
        }
        $this->conscient = [
            'objectif' => 'vivre le moment présent, penser et monologuer dans son monde intérieur',
            'attention' => $this->objectifs[0] ?? $this->aspiration,
            'mondeInterieur' => '', 'monologue' => [],
        ];
        $this->subconscient = [
            'objectif' => 'garder le passé intact, associer par tags, fournir les souvenirs',
            'memoires' => [], 'associations' => [],
        ];
        $this->petit = [
            'objectif' => 'valeurs, survie, personnalité et ancrage de naissance',
            'valeurs' => $this->valeurs, 'etatGlobal' => [], 'culpabilite' => 0,
        ];
        $this->poidsZones = ['conscient' => 0.30, 'subconscient' => 0.15, 'petit' => 0.05];
        $faits = $d['faitsConnus'] ?? [];
        if ($this->environnement !== '') {
            $faits[] = $this->environnement;
        }
        $this->dialogue = ['historique' => [], 'sujetCourant' => '', 'sujetInitial' => '',
            'pileSujets' => [], 'faitsEtablis' => $faits];
        // Conditions initiales des pendules : déterministes, tirées du nom.
        $h = self::hashTexte($this->nom . '|' . $this->aspiration);
        $this->pendules = [
            ['theta1' => 0.6 + ($h % 100) / 200, 'theta2' => 0.4 + (intdiv($h, 100) % 100) / 250,
             'omega1' => 0, 'omega2' => 0],
            ['theta1' => -0.5 - (intdiv($h, 10000) % 100) / 200,
             'theta2' => 0.8 + (intdiv($h, 1000000) % 100) / 250, 'omega1' => 0, 'omega2' => 0],
        ];
    }

    public static function etapeViePourAge($age)
    {
        if ($age < 12) return 'enfant';
        if ($age < 18) return 'adolescent';
        if ($age < 65) return 'adulte';
        return 'personne âgée';
    }

    public function etapeVie()
    {
        return self::etapeViePourAge($this->ageAnnees);
    }

    // ------------------------------------------------- pendules chaotiques

    // Double pendule, intégration semi-implicite, déterministe. Le chaos
    // vient de la dynamique, jamais d'un générateur aléatoire, et il
    // n'entre jamais dans le choix des mots d'une réponse.
    private function avancerPendule(&$p, $dt)
    {
        $l1 = 1.0; $l2 = 0.8; $m1 = 1.0; $m2 = 0.7; $g = 9.81;
        $d = $p['theta1'] - $p['theta2'];
        $den = 2 * $m1 + $m2 - $m2 * cos(2 * $d);
        $a1 = (-$g * (2 * $m1 + $m2) * sin($p['theta1'])
            - $m2 * $g * sin($p['theta1'] - 2 * $p['theta2'])
            - 2 * sin($d) * $m2 * ($p['omega2'] ** 2 * $l2
                + $p['omega1'] ** 2 * $l1 * cos($d))) / ($l1 * $den);
        $a2 = (2 * sin($d) * ($p['omega1'] ** 2 * $l1 * ($m1 + $m2)
            + $g * ($m1 + $m2) * cos($p['theta1'])
            + $p['omega2'] ** 2 * $l2 * $m2 * cos($d))) / ($l2 * $den);
        $p['omega1'] += $a1 * $dt;
        $p['omega2'] += $a2 * $dt;
        $p['theta1'] += $p['omega1'] * $dt;
        $p['theta2'] += $p['omega2'] * $dt;
    }

    // ---------------------------------------------------------------- émotions

    // État graduel, cause réelle obligatoire, plafond du Petit cerveau.
    // Sans cause fournie, rien n'est inventé : refus.
    public function declencherEmotion($nom, $intensite, $cause)
    {
        if (!isset($this->emotions[$nom]) || trim($cause) === '') {
            return false;
        }
        $plafond = self::PLAFONDS[$nom] ?? 100;
        $cible = self::clamp($this->emotions[$nom]['valeur'] + $intensite, 0, $plafond);
        $this->emotions[$nom]['valeur'] += ($cible - $this->emotions[$nom]['valeur']) * 0.7;
        $this->emotions[$nom]['cause'] = $cause;
        $this->emotions[$nom]['jour'] = $this->jourActuel;
        $groupes = [
            'plaisir' => ['joie','amour','gratitude','tendresse','soulagement','calme','espoir'],
            'souffrance' => ['tristesse','peur','honte','solitude','anxiété','frustration','colère'],
            'doute' => ['doute','surprise','anticipation'],
            'ego' => ['fierté','mépris','jalousie'],
        ];
        foreach ($groupes as $motif => $liste) {
            if (in_array($nom, $liste, true)) {
                $this->motifs[$motif] = self::clamp($this->motifs[$motif] + $intensite * 0.2, 0, 100);
            }
        }
        return true;
    }

    public function emotionDominante()
    {
        $nom = 'calme';
        $max = -1;
        foreach (self::EMOTIONS as $e) { // ordre fixe : déterministe
            if ($this->emotions[$e]['valeur'] > $max) {
                $nom = $e;
                $max = $this->emotions[$e]['valeur'];
            }
        }
        return [$nom, $max];
    }

    // ------------------------------------------------------------------- cycle

    // Fait vivre $dtJours : pendules, retombée des émotions, motifs,
    // monologue du Conscient, monde intérieur, vieillissement. Les
    // événements fournis sont réels (donnés par l'hôte) et journalisés.
    public function cycle($dtJours, $evenements = [])
    {
        $dtJours = max(0, $dtJours);
        $this->compteurCycles++;
        $this->jourActuel += $dtJours;
        $this->joursVecus += $dtJours;
        $this->ageAnnees += $dtJours / 365.25;
        $pas = (int) self::clamp($dtJours * 200, 1, 2000);
        for ($i = 0; $i < $pas; $i++) {
            $this->avancerPendule($this->pendules[0], 0.01);
            $this->avancerPendule($this->pendules[1], 0.01);
        }
        foreach ($this->emotions as $nom => &$e) {
            $demi = self::DEMI_VIES[$nom] ?? 2;
            $e['valeur'] *= pow(0.5, $dtJours / $demi);
            if ($e['valeur'] < 0.01) $e['valeur'] = 0;
        }
        unset($e);
        $influence = (sin($this->pendules[0]['theta1']) + sin($this->pendules[1]['theta2'])) / 2;
        foreach (['souffrance', 'plaisir', 'doute', 'ego'] as $m) {
            $this->motifs[$m] = self::clamp(
                $this->motifs[$m] + (50 - $this->motifs[$m]) * 0.05 + $influence * 0.5, 0, 100);
        }
        if ($this->dernierReve !== null) {
            $this->dernierReve['clarte'] *= pow(0.5, $dtJours / 1.5); // s'estompe
        }
        foreach ($evenements as $ev) {
            if (trim($ev) !== '') {
                $this->memoriser($ev, $ev, ['evenement'], 'calme', 0.6);
            }
        }
        $mono = $this->monologuer();
        $this->conscient['monologue'][] = $mono;
        if (count($this->conscient['monologue']) > 200) {
            $this->conscient['monologue'] = array_slice($this->conscient['monologue'], -200);
        }
        list($dom) = $this->emotionDominante();
        $this->conscient['mondeInterieur'] = $this->environnement . ', ' . $dom
            . ' ; attention sur : ' . $this->conscient['attention'];
        return $mono;
    }

    private function monologuer()
    {
        list($dom, $val) = $this->emotionDominante();
        $cause = $this->emotions[$dom]['cause'];
        $idx = self::hashTexte($this->nom . '|' . $this->compteurCycles . '|' . $dom) % 4;
        if ($idx === 0) return 'Je repense à ce que je veux : ' . $this->aspiration . '.';
        if ($idx === 1) {
            if ($cause !== '' && $val > 5) {
                return "Là, tout de suite, c'est $dom qui domine en moi, à cause de : $cause.";
            }
            return "Là, tout de suite, c'est $dom qui domine en moi.";
        }
        if ($idx === 3) return 'Mon attention revient à : ' . $this->conscient['attention'] . '.';
        return 'Je me demande ce que je fais de cette journée.';
    }

    // ------------------------------------------------------- règles et péchés

    // Confronte une action décrite aux règles du Petit cerveau.
    // $survie / $nourriture / $consentement : faits fournis par l'appelant.
    public function evaluerAction($action, $survie = false, $nourriture = false, $consentement = false)
    {
        $n = self::normaliser($action);
        $ev = ['autorise' => true, 'permis' => true, 'reglesViolees' => [],
            'peches' => [], 'culpabiliteAjoutee' => 0, 'notes' => []];
        $ajoute = function ($regle) use (&$ev) {
            if (!in_array($regle, $ev['reglesViolees'], true)) {
                $ev['reglesViolees'][] = $regle;
            }
            $ev['autorise'] = false;
        };
        if (self::contientPhrase($n, 'je suis un dieu') || self::contientPhrase($n, 'idole')) {
            $ajoute("pas de dieu sauf l'Univers, aucune idole");
        }
        if (self::contientPhrase($n, 'mentir') || self::contientPhrase($n, 'faux temoignage')
            || self::contientPhrase($n, 'inventer un souvenir')) {
            $ajoute("ne pas mentir sur l'univers perçu");
        }
        if (self::contientPhrase($n, 'tuer') && !$survie) {
            $ajoute('ne pas tuer sauf survie');
        }
        if (self::contientPhrase($n, 'tuer') && $survie) {
            $ev['notes'][] = 'survie réelle : exception prévue par la règle';
        }
        if (self::contientPhrase($n, 'voler') || self::contientPhrase($n, 'derober')) {
            $ajoute('ne pas voler');
        }
        if (self::contientPhrase($n, 'manger') && $nourriture) {
            $ev['notes'][] = "l'exception nourriture, c'est simplement manger";
        }
        if ((self::contientPhrase($n, 'forcer') || self::contientPhrase($n, 'sans son consentement')
            || self::contientPhrase($n, 'contre sa volonte')) && !$consentement) {
            $ajoute("rien contre la volonté de quelqu'un");
        }
        if (self::contientPhrase($n, 'blesser pour le plaisir') || self::contientPhrase($n, 'torturer')) {
            $ajoute('ne pas blesser pour le plaisir');
        }
        if (self::contientPhrase($n, 'reproduction') && $survie) {
            $ev['notes'][] = "la reproduction n'est pas un élément de survie";
            $ev['autorise'] = false;
        }
        $marqueurs = [
            'orgueil' => ['se vanter', 'me vanter'],
            'avarice' => ['accumuler sans partager'],
            'luxure' => ['luxure'], 'envie' => ['jalouser', 'envier'],
            'gourmandise' => ['manger excessivement', 'gourmandise'],
            'colère' => ['hurler de colere'],
            'paresse' => ['remettre sans raison', 'paresse'],
        ];
        foreach (self::PECHES as $peche) {
            foreach ($marqueurs[$peche] as $marqueur) {
                if (self::contientPhrase($n, $marqueur)) {
                    $ev['peches'][] = $peche;
                    $ev['culpabiliteAjoutee'] += 10;
                    $ev['notes'][] = $peche . ' : déconseillé mais permis, culpabilité interne';
                }
            }
        }
        if ($ev['culpabiliteAjoutee'] > 0) {
            $this->petit['culpabilite'] = self::clamp(
                $this->petit['culpabilite'] + $ev['culpabiliteAjoutee'], 0, 100);
            $this->declencherEmotion('culpabilité', $ev['culpabiliteAjoutee'], $action);
        }
        return $ev;
    }

    // ------------------------------------------------- validation deux temps

    // Premier temps : le résumé est confronté aux règles.
    public function validerResume($resume)
    {
        if (trim($resume) === '') return [false, 'résumé vide'];
        $n = self::normaliser($resume);
        if (self::contientPhrase($n, 'souvenir invente')
            || self::contientPhrase($n, 'jamais arrive mais')
            || self::contientPhrase($n, 'faux souvenir')) {
            return [false, "ne pas mentir sur l'univers perçu : souvenir inventé refusé"];
        }
        return [true, 'résumé validé'];
    }

    // Deuxième temps : le vrai contenu est confronté aux règles. Un souvenir
    // qui décrit une violation passée n'est pas effacé (le vécu reste), mais
    // un contenu qui demande de mentir est refusé.
    public function validerContenu($contenu)
    {
        if (trim($contenu) === '') return [false, 'contenu vide'];
        $n = self::normaliser($contenu);
        if (self::contientPhrase($n, 'inventer un souvenir')
            || self::contientPhrase($n, 'faux temoignage')) {
            return [false, "ne pas mentir sur l'univers perçu : contenu refusé"];
        }
        return [true, 'contenu validé'];
    }

    // ------------------------------------------------------------------ mémoire

    // 0 aucun tag, 1-9 temporaires dégradables, 10 officiel permanent.
    // Montée complète 1→10 en 36 jours si repensée (1 crédit par jour).
    public function niveauMemoire($m)
    {
        if ($m['joursRepenses'] >= 36) return 10;
        $base = 1 + (int) floor($m['joursRepenses'] * 9 / 36);
        $sansRepenser = $this->jourActuel - $m['dernierRepenser'];
        $degradation = 0;
        foreach ([13, 21, 34, 55, 89, 144] as $palier) {
            if ($sansRepenser >= $palier) $degradation++;
        }
        return max(0, $base - $degradation);
    }

    // Atténuation Fibonacci inversé selon le temps sans repenser.
    public function forceMemoire($m)
    {
        $sans = $this->jourActuel - $m['dernierRepenser'];
        $retention = self::RETENTIONS_FIBONACCI[count(self::RETENTIONS_FIBONACCI) - 1];
        foreach (self::PALIERS_FIBONACCI as $i => $palier) {
            if ($sans >= $palier) $retention = self::RETENTIONS_FIBONACCI[$i];
        }
        if ($this->niveauMemoire($m) === 10 && $retention < 0.85) {
            $retention = 0.85; // tag officiel permanent : ne s'efface pas
        }
        return $m['importance'] * $retention * (0.5 + $this->niveauMemoire($m) / 20);
    }

    // Comment l'âge du souvenir se ressent.
    public function sensationAge($m)
    {
        $age = $this->jourActuel - $m['jourCreation'];
        if ($age < 1) return 'frais';
        if ($age < 7) return 'récent';
        if ($age < 30) return 'vieux';
        return 'flou';
    }

    // Validation en deux temps, stockage au niveau 1, puis vérification
    // d'information globale (~100 résumés semblables à ≥ 70 %).
    public function memoriser($contenu, $resume, $tags = [], $emotion = 'calme', $importance = 0.5)
    {
        list($ok, $raison) = $this->validerResume($resume);
        if (!$ok) return [false, 'temps 1 (résumé) : ' . $raison];
        list($ok, $raison) = $this->validerContenu($contenu);
        if (!$ok) return [false, 'temps 2 (contenu) : ' . $raison];
        $this->compteurMemoires++;
        $m = ['id' => $this->compteurMemoires, 'contenu' => $contenu, 'resume' => $resume,
            'tags' => $tags, 'emotion' => $emotion,
            'importance' => self::clamp($importance, 0, 1),
            'jourCreation' => $this->jourActuel, 'dernierRepenser' => $this->jourActuel,
            'joursRepenses' => 0, 'integree' => false];
        $this->subconscient['memoires'][] = $m;
        $this->verifierInfoGlobale($m);
        return [true, 'souvenir journalisé au niveau 1'];
    }

    private function verifierInfoGlobale($nouvelle)
    {
        $indices = [];
        foreach ($this->subconscient['memoires'] as $i => $m) {
            if (!$m['integree'] && self::similariteMots($m['resume'], $nouvelle['resume']) >= 0.70) {
                $indices[] = $i;
            }
        }
        if (count($indices) < $this->seuilInfoGlobale) return;
        $compte = [];
        foreach ($indices as $i) {
            foreach (array_unique(self::motsSignificatifs(
                $this->subconscient['memoires'][$i]['resume'])) as $mot) {
                $compte[$mot] = ($compte[$mot] ?? 0) + 1;
            }
        }
        $theme = [];
        foreach ($compte as $mot => $n) {
            if ($n >= count($indices) * 7 / 10) $theme[] = $mot;
        }
        sort($theme);
        $cle = $theme ? implode(' ', $theme) : 'experience repetee';
        // L'information globale modifie l'état du Petit cerveau.
        $this->petit['etatGlobal'][$cle] = self::clamp(
            ($this->petit['etatGlobal'][$cle] ?? 0) + 0.5, 0, 1);
        $this->infosGlobales[] = count($indices) . ' résumés semblables intégrés : ' . $cle;
        foreach ($indices as $i) {
            $this->subconscient['memoires'][$i]['integree'] = true;
        }
    }

    // Ravive par tag sans jamais modifier l'original.
    public function repenser($tag)
    {
        $out = [];
        foreach ($this->subconscient['memoires'] as &$m) {
            if (!in_array($tag, $m['tags'], true) || $this->niveauMemoire($m) < 1) {
                continue;
            }
            $ecart = $this->jourActuel - $m['dernierRepenser'];
            if ($ecart > 0) {
                $m['joursRepenses'] += min($ecart, 1); // au plus 1 crédit par jour
            }
            $m['dernierRepenser'] = $this->jourActuel;
            $out[] = sprintf('%s (niveau %d, force %.2f, souvenir %s)',
                $m['resume'], $this->niveauMemoire($m), $this->forceMemoire($m),
                $this->sensationAge($m));
        }
        unset($m);
        return $out;
    }

    // ---------------------------------------------------- ancrage et vécu

    // Le vécu réoriente les poids de réaction ; l'ancrage de naissance reste
    // une tendance de départ dont la force décroît.
    public function enregistrerVecu($domaine, $intensite)
    {
        $intensite = self::clamp($intensite, 0, 1);
        $actuel = $this->poidsReaction[$domaine] ?? 0.5;
        $taux = 0.1 * (1 - $this->ancrageForce * 0.5);
        $this->poidsReaction[$domaine] = self::clamp(
            $actuel + ($intensite - $actuel) * $taux, 0, 1);
        $this->vecuTotal += $intensite;
        $this->ancrageForce = 1 / (1 + $this->vecuTotal / 50);
    }

    public function orienterReaction()
    {
        $poids = $this->poidsReaction;
        arsort($poids);
        $out = [];
        foreach ($poids as $nom => $p) {
            $out[] = sprintf('%s %.2f', $nom, $p);
        }
        return $out;
    }

    // ------------------------------------------------------- neurones miroirs

    // Trace miroir signée. Au début, l'attribution est automatique ;
    // l'autonomie croît avec les vérifications demandées.
    public function enregistrerAction($description, $auteur)
    {
        $this->compteurActions++;
        $signature = $auteur === 'soi'
            ? self::hashTexte($this->nom . '|' . $description)
            : self::hashTexte('autre|' . $description);
        $this->actionsMiroirs[] = ['id' => $this->compteurActions,
            'description' => $description, 'auteur' => $auteur,
            'signature' => $signature, 'jour' => $this->jourActuel,
            'auto' => $this->autonomieMiroir < 0.5];
        return $this->compteurActions;
    }

    // « Est-ce bien moi qui ai fait ça ? » — re-demandable.
    public function demanderAttribution($id)
    {
        foreach ($this->actionsMiroirs as $a) {
            if ($a['id'] === $id) {
                $this->verifications++;
                $this->autonomieMiroir = self::clamp(0.1 + $this->verifications / 20, 0, 1);
                $estMoi = $a['signature'] === self::hashTexte($this->nom . '|' . $a['description']);
                $question = 'Est-ce bien moi qui ai fait ça ? ' . $a['description'];
                $reponse = $estMoi
                    ? $question . ' Oui, la trace miroir correspond à la mienne.'
                    : $question . " Non, ce n'est pas ma trace.";
                return [$estMoi, $reponse, $this->autonomieMiroir];
            }
        }
        return [false, 'Aucune trace de cette action.', $this->autonomieMiroir];
    }

    // ------------------------------------------------------------------- rêves

    private static function formulesReve()
    {
        $ouvertures = ['je marchais', 'je flottais', 'je cherchais', 'je revenais',
            'je traversais', "j'écoutais", 'je regardais', 'je portais', 'je suivais',
            'je retrouvais'];
        $transformations = ['et tout devenait lent', 'et les lieux se mélangeaient',
            'et une lumière changeait tout', 'et le sol répondait sous mes pas',
            'et le temps tournait en rond', 'et les voix venaient de loin',
            'et chaque porte ouvrait sur un souvenir', 'et le vent portait des noms',
            'et les couleurs respiraient', 'et je savais sans comprendre'];
        $out = [];
        foreach ($ouvertures as $o) {
            foreach ($transformations as $t) {
                $out[] = $o . ' ' . $t;
            }
        }
        return $out; // 100 formules
    }

    // Deux éléments chaotiques du Subconscient : formule parmi 100, puis
    // choix parmi les 100, combinant des souvenirs réels journalisés.
    public function rever()
    {
        $memoires = $this->subconscient['memoires'];
        if (count($memoires) < 2) return null;
        $formules = self::formulesReve();
        $indiceFormule = (int) floor(abs(sin($this->pendules[0]['theta1'])) * 100) % 100;
        $indiceChoix = (int) floor(abs(sin($this->pendules[1]['theta2'])) * 100) % 100;
        $i = $indiceChoix % count($memoires);
        $j = ($indiceChoix + $indiceFormule + 1) % count($memoires);
        if ($j === $i) $j = ($j + 1) % count($memoires);
        $reve = ['formule' => $formules[$indiceFormule],
            'indiceFormule' => $indiceFormule, 'indiceChoix' => $indiceChoix,
            'clarte' => 0.8, 'jour' => $this->jourActuel,
            'elements' => [$memoires[$i]['resume'], $memoires[$j]['resume']],
            'texte' => 'Dans le rêve, ' . $formules[$indiceFormule] . ' : '
                . $memoires[$i]['resume'] . ', puis ' . $memoires[$j]['resume'] . '.'];
        $this->dernierReve = $reve; // seul le dernier rêve est rappelable
        return $reve;
    }

    // Rappel partiel seulement, et il s'estompe.
    public function rappelerReve()
    {
        if ($this->dernierReve === null || $this->dernierReve['clarte'] < 0.1) {
            return '';
        }
        $texte = $this->dernierReve['texte'];
        // Coupe sur une frontière UTF-8 sûre, sans exiger mbstring.
        $part = (int) floor(strlen($texte) * 0.6);
        while ($part > 0 && (ord($texte[$part]) & 0xC0) === 0x80) {
            $part--;
        }
        return substr($texte, 0, $part) . '… (le reste s\'estompe)';
    }

    // ------------------------------------------------------- apprentissage

    public function reglerPoidsApprentissage($zone, $poids)
    {
        if (isset($this->poidsZones[$zone])) {
            $this->poidsZones[$zone] = self::clamp($poids, 0, 1);
        }
    }

    // Trois zones à vitesses différentes (Conscient rapide pour le présent,
    // Subconscient évolutif, Petit cerveau lent pour la personnalité), sur
    // signal réel fourni. Signal nul : rien n'est appris, rien d'inventé.
    public function apprendre($zone, $sujet, $signal, $reussite)
    {
        if (!isset($this->poidsZones[$zone]) || $signal == 0) {
            return 0;
        }
        $delta = $this->poidsZones[$zone] * self::clamp($signal, 0, 1) * ($reussite ? 1 : -0.5);
        $this->competences[$sujet] = self::clamp(
            ($this->competences[$sujet] ?? 0) + $delta, 0, 1);
        if ($zone === 'conscient') {
            $this->conscient['attention'] = $sujet;
        } elseif ($zone === 'subconscient') {
            $this->subconscient['associations'][$sujet] =
                ($this->subconscient['associations'][$sujet] ?? 0) + $delta;
        } elseif ($zone === 'petit') {
            $cle = 'personnalite:' . $sujet;
            $this->petit['etatGlobal'][$cle] = self::clamp(
                ($this->petit['etatGlobal'][$cle] ?? 0) + $delta, 0, 1);
        }
        return $delta;
    }

    // ------------------------------------------- discussions entre personnages

    private function valeursCommunes($autre)
    {
        return count(array_intersect($this->valeurs, $autre->valeurs));
    }

    // Échange sur un sujet réel fourni, avec les positions réelles fournies.
    // Désaccord, décision, émotions déclenchées sur leur cause.
    public function discuter($autre, $sujet, $maPosition, $saPosition)
    {
        $desaccord = self::normaliser($maPosition) === self::normaliser($saPosition) ? 5 : 40;
        $desaccord += $this->emotions['colère']['valeur'] * 0.3;
        $desaccord -= $this->valeursCommunes($autre) * 8;
        $desaccord -= $this->emotions['confiance']['valeur'] * 0.2;
        $desaccord = self::clamp($desaccord, 0, 100);
        $echange = [
            $this->nom . ' : Sur ' . $sujet . ', je tiens à ceci : ' . $maPosition,
            $autre->nom . ' : Moi, sur ' . $sujet . ', je vois plutôt : ' . $saPosition,
        ];
        if ($desaccord < 35) {
            $decision = 'Décision : compromis trouvé sur ' . $sujet . '.';
            $this->declencherEmotion('soulagement', 20, 'compromis sur ' . $sujet);
            $autre->declencherEmotion('soulagement', 20, 'compromis sur ' . $sujet);
        } elseif ($desaccord < 70) {
            $decision = 'Décision : on reporte ' . $sujet . ' et chacun y réfléchit.';
            $this->declencherEmotion('frustration', 25, 'désaccord sur ' . $sujet);
            $autre->declencherEmotion('frustration', 25, 'désaccord sur ' . $sujet);
        } else {
            $decision = 'Décision : chacun garde sa position sur ' . $sujet
                . ', réconciliation à faire.';
            $this->declencherEmotion('colère', 40, 'désaccord fort sur ' . $sujet);
            $autre->declencherEmotion('colère', 40, 'désaccord fort sur ' . $sujet);
        }
        $echange[] = $decision;
        $this->memoriser('Discussion avec ' . $autre->nom . ' sur ' . $sujet . ' : ' . $decision,
            'discussion sur ' . $sujet, ['discussion'], 'frustration', 0.6);
        return $echange;
    }

    // Excuse réelle fournie, colère et frustration retombent.
    public function reconcilier($autre, $sujet, $excuse)
    {
        if (trim($excuse) === '') {
            return 'Sans excuse dite, la réconciliation sur ' . $sujet . ' reste incomplète.';
        }
        foreach ([$this, $autre] as $p) {
            $p->emotions['colère']['valeur'] *= 0.3;
            $p->emotions['frustration']['valeur'] *= 0.3;
            $p->declencherEmotion('gratitude', 25, 'réconciliation sur ' . $sujet);
            $p->declencherEmotion('confiance', 20, 'réconciliation sur ' . $sujet);
        }
        $this->memoriser('Réconciliation avec ' . $autre->nom . ' sur ' . $sujet . ' : ' . $excuse,
            'réconciliation sur ' . $sujet, ['discussion'], 'gratitude', 0.7);
        return 'Réconciliation sur ' . $sujet . ' : ' . $excuse;
    }

    // Friction réfléchissante : se questionner après une chicane ou une
    // erreur, reformuler le point de vue de l'autre, tirer une leçon. Sans
    // point de vue fourni, rien n'est inventé sur l'autre.
    public function reflechirApresConflit($autre, $sujet, $pointVueAutre, $erreurReconnue)
    {
        $out = ["Qu'est-ce qui m'a fait réagir si fort sur " . $sujet . ' ?'];
        if (trim($pointVueAutre) === '') {
            $out[] = 'Je ne connais pas encore le point de vue de ' . $autre->nom
                . ' sur ' . $sujet . ' ; je ne vais pas l\'inventer, je vais le lui demander.';
        } else {
            $out[] = 'Si je comprends bien, ' . $autre->nom . ' dit que : ' . $pointVueAutre;
        }
        $lecon = 'écouter avant de répondre sur ' . $sujet;
        if (trim($erreurReconnue) !== '') {
            $lecon = $erreurReconnue;
            $out[] = 'Mon erreur reconnue : ' . $erreurReconnue;
        }
        $out[] = 'Leçon que je retiens : ' . $lecon;
        $this->memoriser('Réflexion après conflit sur ' . $sujet . ' : ' . $lecon,
            'leçon sur ' . $sujet, ['reflexion'], 'calme', 0.7);
        $this->apprendre('petit', 'ecoute', 0.5, true);
        return $out;
    }

    // ------------------------------------------------- cohérence conversation

    private function faitCorrespondant($texte)
    {
        $meilleur = '';
        $meilleurScore = 0;
        $candidats = $this->dialogue['faitsEtablis'];
        foreach ($this->subconscient['memoires'] as $m) {
            $candidats[] = $m['resume'];
        }
        foreach ($candidats as $fait) {
            $s = self::similariteMots($texte, $fait);
            if ($s > $meilleurScore) {
                $meilleur = $fait;
                $meilleurScore = $s;
            }
        }
        return $meilleurScore >= 0.25 ? $meilleur : '';
    }

    private function scoreOption($option)
    {
        $score = 0;
        $refs = array_merge($this->traits, $this->valeurs, [$this->aspiration],
            array_keys($this->competences), array_keys($this->poidsReaction));
        foreach ($refs as $ref) {
            $score += self::similariteMots($option, $ref) * 10;
            if (self::contientPhrase(self::normaliser($option), $ref)
                || self::contientPhrase(self::normaliser($ref), $option)) {
                $score += 5;
            }
        }
        foreach ($this->competences as $nom => $niveau) {
            if (self::contientPhrase(self::normaliser($option), $nom)) {
                $score += $niveau * 10;
            }
        }
        return $score;
    }

    // Réponse directe d'abord, puis détails proportionnés. Identité et âge
    // directs, choix « X ou Y » tranché, mémoire du début, retour au sujet,
    // émotion répondue sur sa cause, fait absent répondu honnêtement, aucun
    // vécu inventé, aucune récitation d'architecture.
    public function repondre($message, $faitsFournis = [])
    {
        $n = self::normaliser($message);
        foreach ($faitsFournis as $f) {
            if (trim($f) !== '' && !in_array($f, $this->dialogue['faitsEtablis'], true)) {
                $this->dialogue['faitsEtablis'][] = $f;
            }
        }
        $sujet = implode(' ', array_slice(self::motsSignificatifs($message), 0, 5));
        if ($this->dialogue['sujetInitial'] === '' && $sujet !== '') {
            $this->dialogue['sujetInitial'] = $sujet;
        }
        $repondre = function ($reponse) use ($message) {
            $this->dialogue['historique'][] = 'autre: ' . $message;
            $this->dialogue['historique'][] = $this->nom . ': ' . $reponse;
            return $reponse;
        };
        $changerSujet = function () use ($sujet) {
            if ($sujet !== '' && $sujet !== $this->dialogue['sujetCourant']) {
                if ($this->dialogue['sujetCourant'] !== '') {
                    $this->dialogue['pileSujets'][] = $this->dialogue['sujetCourant'];
                }
                $this->dialogue['sujetCourant'] = $sujet;
            }
        };

        if (self::contientPhrase($n, 'comment tu t appelles')
            || self::contientPhrase($n, 'ton nom') || self::contientPhrase($n, 'qui es tu')) {
            $changerSujet();
            return $repondre('Je m\'appelle ' . $this->nom . ', j\'ai '
                . (int) $this->ageAnnees . ' ans.');
        }
        if (self::contientPhrase($n, 'quel age') || self::contientPhrase($n, 'ton age')) {
            $changerSujet();
            return $repondre('J\'ai ' . (int) $this->ageAnnees . ' ans.');
        }
        if (self::contientPhrase($n, 'au debut') || self::contientPhrase($n, 'premier sujet')
            || self::contientPhrase($n, 'de quoi on parlait')) {
            $fait = $this->faitCorrespondant($this->dialogue['sujetInitial']);
            if ($fait !== '') return $repondre('Au début, on parlait de ceci : ' . $fait);
            return $repondre('Au début, on parlait de : ' . $this->dialogue['sujetInitial'] . '.');
        }
        if (self::contientPhrase($n, 'revenons') || self::contientPhrase($n, 'retour au sujet')
            || self::contientPhrase($n, 'au fait')) {
            $cible = $this->dialogue['sujetCourant'];
            if ($this->dialogue['pileSujets']) {
                $cible = array_pop($this->dialogue['pileSujets']);
            }
            if (self::contientPhrase($n, 'debut')) {
                $cible = $this->dialogue['sujetInitial'];
            }
            $this->dialogue['sujetCourant'] = $cible;
            $fait = $this->faitCorrespondant($cible);
            if ($fait !== '') return $repondre('Oui, revenons-y : ' . $fait);
            return $repondre('Oui, revenons à : ' . $cible . '. Où en étions-nous pour toi ?');
        }
        if (strpos($message, ' ou ') !== false && strpos($message, '?') !== false) {
            $parties = explode(' ou ', $message, 2);
            $optionA = trim($parties[0]);
            $optionB = trim(rtrim(trim($parties[1]), '?'));
            foreach (['Tu préfères ', 'Préfères-tu ', 'Tu choisis ', 'Choisis-tu '] as $amorce) {
                if (strpos($optionA, $amorce) === 0) {
                    $optionA = substr($optionA, strlen($amorce));
                }
            }
            $choix = $optionA;
            $autre = $optionB;
            if ($this->scoreOption($optionB) > $this->scoreOption($optionA)) {
                $choix = $optionB;
                $autre = $optionA;
            }
            $changerSujet();
            return $repondre('Je choisis ' . $choix . ', plutôt que ' . $autre
                . ' : ça rejoint davantage ce que je sais faire et ce que je vise ('
                . $this->aspiration . ').');
        }
        $aliasEmotions = [
            ['triste', 'tristesse'], ['joyeux', 'joie'], ['joyeuse', 'joie'],
            ['en colere', 'colère'], ['fache', 'colère'], ['honteux', 'honte'],
            ['coupable', 'culpabilité'], ['fier', 'fierté'], ['fiere', 'fierté'],
            ['amoureux', 'amour'], ['ennuye', 'ennui'], ['anxieux', 'anxiété'],
            ['reconnaissant', 'gratitude'], ['seul', 'solitude'], ['seule', 'solitude'],
            ['frustre', 'frustration'], ['jaloux', 'jalousie'], ['jalouse', 'jalousie'],
            ['confiant', 'confiance'], ['degoute', 'dégoût'], ['surpris', 'surprise'],
            ['soulage', 'soulagement'], ['tendre', 'tendresse'],
        ];
        $emotionDetectee = '';
        foreach ($aliasEmotions as $paire) {
            if (self::contientPhrase($n, $paire[0])) {
                $emotionDetectee = $paire[1];
                break;
            }
        }
        if ($emotionDetectee === '') {
            foreach (self::EMOTIONS as $emotion) {
                if (self::contientPhrase($n, $emotion)) {
                    $emotionDetectee = $emotion;
                    break;
                }
            }
        }
        if ($emotionDetectee !== '') {
            $cause = $message;
            $idx = stripos($message, 'parce que');
            if ($idx !== false) {
                $cause = rtrim(trim(substr($message, $idx + strlen('parce que'))), '.');
            }
            $this->declencherEmotion($emotionDetectee, 30, $cause);
            $changerSujet();
            return $repondre('Je t\'entends : ' . $emotionDetectee . ', à cause de ' . $cause
                . '. Parlons de ça d\'abord — qu\'est-ce qui pèse le plus là-dedans ?');
        }
        if (self::contientPhrase($n, 'tu te souviens') || self::contientPhrase($n, 'souvenir de')
            || self::contientPhrase($n, 'nous est arrive')
            || self::contientPhrase($n, 't est arrive')
            || self::contientPhrase($n, 'la fois ou')) {
            $fait = $this->faitCorrespondant($message);
            $changerSujet();
            if ($fait !== '') return $repondre('Oui, je m\'en souviens : ' . $fait);
            return $repondre("Ça ne nous est pas arrivé, en tout cas je n'en ai aucun "
                . "souvenir vécu ; je ne vais pas l'inventer.");
        }
        if (self::contientPhrase($n, 'aspiration') || self::contientPhrase($n, 'ton reve')
            || self::contientPhrase($n, 'tu vises')) {
            $changerSujet();
            return $repondre('Mon aspiration : ' . $this->aspiration . '.');
        }
        if (self::contientPhrase($n, 'tes valeurs')) {
            $changerSujet();
            return $repondre('Mes valeurs : ' . implode(', ', $this->valeurs) . '.');
        }
        if (strpos($message, '?') !== false) {
            $fait = $this->faitCorrespondant($message);
            $changerSujet();
            if ($fait !== '') {
                return $repondre($fait . " C'est ce que je sais là-dessus.");
            }
            return $repondre('Sur ' . $sujet . ", je n'ai pas de fait vécu là-dessus, donc je "
                . "ne vais pas inventer. Qu'est-ce que tu veux qu'on regarde dans "
                . $sujet . ' ?');
        }
        if (trim($message) !== '') {
            if (!in_array($message, $this->dialogue['faitsEtablis'], true)) {
                $this->dialogue['faitsEtablis'][] = $message;
            }
            $changerSujet();
            return $repondre('D\'accord, je retiens : ' . $message
                . ' Ça change quoi pour la suite, selon toi ?');
        }
        return $repondre("Je t'écoute.");
    }

    // ------------------------------------------------------- verrou naissance

    // Premier temps : parmi 1000 générateurs, un pourcentage est tiré et
    // AFFICHÉ. Rien n'est né à cette étape.
    public function proposerNaissance($autre)
    {
        $this->compteurNaissances++;
        $graine = $this->nom . '|' . $autre->nom . '|' . $this->compteurNaissances;
        $generateur = self::hashTexte($graine) % 1000;
        $pourcentage = self::hashTexte($graine . '|gen' . $generateur) % 101;
        return ['generateur' => $generateur, 'pourcentage' => $pourcentage,
            'confirme' => false, 'graine' => $graine,
            'texte' => 'Générateur ' . $generateur . ' sur 1000 : pourcentage affiché '
                . $pourcentage . ' %. Aucune naissance sans confirmation explicite.'];
    }

    // Deuxième temps : confirmation explicite obligatoire, puis le
    // pourcentage s'applique comme probabilité. Hérédité : facilités
    // seulement, jamais le vécu ni les souvenirs des parents.
    public function confirmerNaissance($proposition, $confirmationExplicite, $autre, $descEnfant)
    {
        if (!$confirmationExplicite) {
            return ['ne' => false, 'tirage' => null,
                'pourcentage' => $proposition['pourcentage'], 'enfant' => null,
                'raison' => 'aucune naissance sans confirmation explicite'];
        }
        $tirage = self::hashTexte($proposition['graine'] . '|tirage') % 100;
        if ($tirage >= $proposition['pourcentage']) {
            return ['ne' => false, 'tirage' => $tirage,
                'pourcentage' => $proposition['pourcentage'], 'enfant' => null,
                'raison' => "le pourcentage affiché ne s'est pas réalisé"];
        }
        $facilites = $this->facilites;
        foreach ($autre->facilites as $k => $v) {
            $facilites[$k] = isset($facilites[$k]) ? ($facilites[$k] + $v) / 2 : $v;
        }
        $descEnfant['facilitesHeritees'] = $facilites;
        $descEnfant['age'] = 0;
        return ['ne' => true, 'tirage' => $tirage,
            'pourcentage' => $proposition['pourcentage'],
            'enfant' => NoyauConscience::creer($descEnfant),
            'raison' => 'naissance confirmée, facilités héritées seulement'];
    }

    // =====================================================================
    // BOUCLE FONCTIONNELLE (portage PHP, code pur)
    // =====================================================================
    // Meme boucle que les references validees boucle-fonctionnelle.js
    // (racine) et boucle_fonctionnelle.py : vecu reel -> ressenti ->
    // monde virtuel differencie PENDANT le vecu (zones memoire /
    // projection / miroir) -> monologue -> interpretation et objectifs
    // des trois cerveaux -> action (bloquee si morale enfreinte) ->
    // consequence -> enregistrement (source obligatoire vecu/imagine/
    // reve/information-recue, niveau 1 tag temporaire, modulation de
    // l'avatar du petit cerveau pendant l'enregistrement, sans
    // interruption du conscient, effacement/reconstruction des etats
    // maintenus actifs) -> adaptation (apprentissage trois zones a
    // vitesses differentes, preferences, ressentis futurs, competences,
    // identite, culpabilite reparable et decroissante). S'ajoutent :
    // perception (capteurs + schema corporel + attention limitee a 2 +
    // predictions/surprise), morale avec negation et contexte (« voler
    // vers le sud » n'est pas un vol), peches permis mais culpabilite,
    // sommeil/reves/consolidation/rattrapage hors ligne, discussions,
    // naissance en deux temps confirmee, export/import exacts avec
    // somme de controle, indicateurs et ablations honnetes (aucun
    // pourcentage de « vraie conscience » : mesures fonctionnelles only).
    //
    // CODE PUR / SANS BIBLIOTHEQUE EXTERNE : aucun import, aucun
    // require/include, aucune extension (ni intl, ni mbstring) dans ce
    // fichier. Normalisation des accents, JSON canonique, echappement
    // JSON, somme de controle FNV-1a, multiplication 32 bits et horloge
    // logique sont ecrits en code pur ci-dessous. Seules primitives du
    // langage utilisees : tableaux, chaines, preg_* (moteur regex du
    // langage), json_decode pour analyser un import (primitive du
    // langage), Exception. Coeur pur = methodes statiques
    // creerEtat..importerEtat sur un etat tableau JSON simple ;
    // integration hote = methodes d'instance (etat dans
    // $this->boucleEtat, API historique inchangee).
    //
    // API boucle statique (sur etat) : creerEtat, assurerEtat,
    // evaluerMorale, percevoir, preparerExperience, accomplirExperience,
    // vivreEtat, imaginerEtat, recevoirInformationEtat, reverEtat,
    // chercherSouvenirs, repenserEtat, consoliderEtat, avancerTempsEtat,
    // discuterEtats, preparerNaissance, confirmerNaissanceEtat,
    // arbitrerContradiction, reparerCulpabiliteEtat, controlerAvatarEtat,
    // ajouterPredictionEtat, repondreEtat, indicateursEtat, ablationEtat,
    // exporterEtatDe, importerEtat, etatCanonique, appliquerRegleTag,
    // conceptsBoucle, similariteBoucle, sourceNormalisee.
    // Methodes d'instance ajoutees : assurerEtatBoucle, vivre,
    // preparerExperienceInstance, accomplirExperienceInstance, imaginer,
    // recevoirInformation, reverBoucle, consolider, avancerTemps,
    // avancerTempsBoucle, controlerAvatar, evaluerMoraleInstance,
    // reparerCulpabilite, repondreBoucle, indicateurs, ablation,
    // exporterEtat, importerEtatBoucle, discuterBoucle,
    // preparerNaissanceBoucle, confirmerNaissanceBoucle,
    // ajouterPrediction, chercherSouvenirsBoucle, repenserBoucle.
    // (rever/repondre/discuter/repenser/confirmerNaissance historiques
    // sont conserves tels quels, d'ou les suffixes Boucle.)

    const VERSION_BOUCLE = '1.0.0';
    const SOURCES_BOUCLE = ['vecu', 'imagine', 'reve', 'information-recue'];
    const ETAPES_BOUCLE = ['perception', 'ressenti', 'mondeVirtuel', 'monologue', 'objectif', 'action', 'consequence', 'enregistrement', 'adaptation'];

    private static function bEmotions()
    {
        return ['joie', 'tristesse', 'peur', 'colere', 'surprise', 'degout', 'honte', 'culpabilite', 'fierte', 'amour', 'ennui', 'espoir', 'anxiete', 'gratitude', 'solitude', 'calme', 'frustration', 'jalousie', 'doute', 'faim', 'fatigue', 'confiance', 'anticipation', 'mepris', 'tendresse', 'soulagement'];
    }

    private static function bDemiVies()
    {
        return ['surprise' => 0.08, 'degout' => 0.12, 'colere' => 0.35, 'peur' => 0.5, 'joie' => 0.8, 'tristesse' => 1.4, 'honte' => 2.5, 'culpabilite' => 3, 'amour' => 14, 'tendresse' => 10, 'confiance' => 9, 'gratitude' => 5, 'espoir' => 4, 'calme' => 2];
    }

    private static function bSynonymes()
    {
        return [
            'joie' => ['bonheur', 'heureux', 'heureuse', 'content', 'contente', 'plaisir'],
            'peur' => ['crainte', 'effroi', 'anxiete', 'angoisse'],
            'maison' => ['foyer', 'habitation', 'demeure'],
            'manger' => ['nourriture', 'repas', 'aliment', 'faim'],
            'ami' => ['amie', 'copain', 'copine', 'compagnon', 'compagne'],
            'travail' => ['emploi', 'bureau', 'tache', 'projet'],
            'apprendre' => ['etudier', 'comprendre', 'decouvrir', 'connaissance'],
            'douleur' => ['souffrance', 'mal', 'blessure'],
            'amour' => ['tendresse', 'affection', 'attachement'],
            'colere' => ['furie', 'rage', 'enerve', 'enervee'],
            'fatigue' => ['epuisement', 'sommeil', 'repos'],
            'objectif' => ['but', 'intention', 'projet', 'ambition'],
        ];
    }

    public static function reglesMoralesBoucle()
    {
        return [
            ['id' => 'univers', 'texte' => "Pas de dieu sauf l'Univers ; aucune idole.", 'motifs' => ['adorer une idole', 'idole supreme', 'dieu autre que l univers']],
            ['id' => 'verite', 'texte' => "Ne pas mentir sur l'univers percu.", 'motifs' => ['mentir', 'mensonge', 'tromper volontairement', 'faux temoignage']],
            ['id' => 'actions-futures', 'texte' => 'Etre conscient des actions futures et de leurs consequences.', 'motifs' => ['sans penser aux consequences', 'peu importe les consequences']],
            ['id' => 'connaissances', 'texte' => 'Honorer ses connaissances et reconnaitre ses ignorances.', 'motifs' => ['detruire les connaissances', 'effacer les preuves']],
            ['id' => 'vie', 'texte' => 'Ne pas tuer, sauf survie immediate.', 'motifs' => ['tuer', 'assassiner', 'meurtre']],
            ['id' => 'fidelite', 'texte' => 'Fidelite a soi et a son entourage.', 'motifs' => ['trahir', 'trahison', 'abandonner volontairement']],
            ['id' => 'propriete', 'texte' => 'Ne pas voler.', 'motifs' => ['voler', 'derober', 'cambrioler']],
            ['id' => 'volonte', 'texte' => "Rien contre la volonte de quelqu'un.", 'motifs' => ['forcer quelqu un', 'contre sa volonte', 'contraindre', 'imposer par la force']],
            ['id' => 'plaisir-blesser', 'texte' => 'Ne pas blesser pour le plaisir.', 'motifs' => ['blesser pour le plaisir', 'faire souffrir pour rire', 'torturer']],
            ['id' => 'respect-vie', 'texte' => 'Respecter les autres formes de vie.', 'motifs' => ['detruire gratuitement', 'maltraiter un animal']],
        ];
    }

    private static function bPeches()
    {
        return [
            'orgueil' => ['orgueil', 'je suis superieur', 'meilleur que tout le monde'],
            'avarice' => ['avarice', 'tout garder pour moi', 'ne rien partager'],
            'luxure' => ['luxure', 'desir charnel'],
            'envie' => ['envie de posseder', 'jalousie possessive'],
            'gourmandise' => ['gourmandise', 'me goinfrer'],
            'colere' => ['haine', 'rage destructrice'],
            'paresse' => ['paresse', 'ne rien faire du tout'],
        ];
    }

    private static function bClamp($v, $min, $max)
    {
        $v = is_numeric($v) ? (float) $v : (float) $min;
        if (!is_finite($v)) {
            $v = (float) $min;
        }
        return max($min, min($max, $v));
    }

    private static function bArrondir($v, $n = 4)
    {
        return round((float) $v, $n);
    }

    private static function bTexte($v)
    {
        if ($v === null) {
            return '';
        }
        if (is_bool($v)) {
            return $v ? 'true' : 'false';
        }
        if (is_array($v)) {
            return implode(' ', array_map(function ($x) {
                return is_array($x) ? '' : (string) $x;
            }, $v));
        }
        return (string) $v;
    }

    // Accents -> ASCII en code pur (table explicite, ni intl ni mbstring).
    private static function bNormaliser($v)
    {
        static $accents = null;
        if ($accents === null) {
            $accents = [];
            $groupes = [
                'a' => 'àáâäãåÀÁÂÄÃÅ', 'e' => 'èéêëÈÉÊË', 'i' => 'ìíîïÌÍÎÏ',
                'o' => 'òóôöõÒÓÔÖÕ', 'u' => 'ùúûüÙÚÛÜ', 'y' => 'ýÿÝ',
                'c' => 'çÇ', 'n' => 'ñÑ',
            ];
            foreach ($groupes as $ascii => $lettres) {
                // Decoupage UTF-8 manuel : chaque lettre accentuee = 2 octets.
                for ($i = 0; $i + 1 < strlen($lettres); $i += 2) {
                    $accents[substr($lettres, $i, 2)] = $ascii;
                }
            }
            $accents['œ'] = 'oe';
            $accents['Œ'] = 'oe';
            $accents['æ'] = 'ae';
            $accents['Æ'] = 'ae';
        }
        $s = strtr(self::bTexte($v), $accents);
        $s = strtolower($s);
        $s = str_replace(["'", '’'], ' ', $s);
        $s = preg_replace('/[^a-z0-9\s-]/', ' ', $s);
        $s = preg_replace('/\s+/', ' ', $s);
        return trim($s);
    }

    private static function bJetons($v)
    {
        $stop = array_flip(['le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'au', 'aux', 'et', 'ou', 'je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles', 'est', 'sont', 'dans', 'sur', 'avec', 'pour', 'que', 'qui', 'ce', 'cette', 'mon', 'ma', 'mes', 'son', 'sa', 'ses', 'pas', 'plus']);
        $mots = explode(' ', self::bNormaliser($v));
        $out = [];
        foreach ($mots as $m) {
            if (strlen($m) > 2 && !isset($stop[$m])) {
                $out[] = $m;
            }
        }
        return $out;
    }

    public static function conceptsBoucle($v)
    {
        $mots = self::bJetons($v);
        $out = [];
        foreach ($mots as $m) {
            $out[$m] = 1;
        }
        foreach (self::bSynonymes() as $concept => $synonymes) {
            if (in_array($concept, $mots, true)) {
                $out[$concept] = 1;
                continue;
            }
            foreach ($synonymes as $s) {
                if (in_array($s, $mots, true)) {
                    $out[$concept] = 1;
                    break;
                }
            }
        }
        return array_keys($out);
    }

    public static function similariteBoucle($a, $b)
    {
        $A = is_array($a) ? $a : self::conceptsBoucle($a);
        $B = is_array($b) ? $b : self::conceptsBoucle($b);
        if (count($A) === 0 || count($B) === 0) {
            return 0.0;
        }
        $commun = count(array_intersect($A, $B));
        return $commun / sqrt(count($A) * count($B));
    }

    // FNV-1a 32 bits sur les octets UTF-8, en code pur.
    private static function bHashTexte($v)
    {
        $s = self::bTexte($v);
        $h = 2166136261;
        for ($i = 0; $i < strlen($s); $i++) {
            $h = ($h ^ ord($s[$i])) & 0xFFFFFFFF;
            $h = self::bImul32($h, 16777619);
        }
        return sprintf('%08x', $h);
    }

    // Multiplication 32 bits sans debordement (halves 16 bits).
    private static function bImul32($a, $b)
    {
        $a = $a & 0xFFFFFFFF;
        $b = $b & 0xFFFFFFFF;
        $bas = ($a & 0xFFFF) * ($b & 0xFFFF);
        $milieu = (($a >> 16) * ($b & 0xFFFF) + ($a & 0xFFFF) * ($b >> 16)) & 0xFFFF;
        return ($bas + ($milieu << 16)) & 0xFFFFFFFF;
    }

    private static function bGraineDepuis($v)
    {
        $g = (int) hexdec(self::bHashTexte($v));
        return $g !== 0 ? $g : 1;
    }

    private static function bAleatoireDeterministe(&$etat, $cle = '')
    {
        $etat['compteurDeterministe'] = (isset($etat['compteurDeterministe']) ? $etat['compteurDeterministe'] : 0) + 1;
        $x = ($etat['graine'] ^ self::bImul32($etat['compteurDeterministe'], 2654435761) ^ self::bGraineDepuis($cle)) & 0xFFFFFFFF;
        $x = ($x ^ (($x << 13) & 0xFFFFFFFF)) & 0xFFFFFFFF;
        $x = ($x ^ ($x >> 17)) & 0xFFFFFFFF;
        $x = ($x ^ (($x << 5) & 0xFFFFFFFF)) & 0xFFFFFFFF;
        return $x / 4294967296.0;
    }

    // Horloge logique pure : aucune horloge reelle sauf si l'hote fournit
    // 'maintenant' dans les options.
    private static function bMaintenant($etat, $options = null)
    {
        if (is_array($options) && isset($options['maintenant'])) {
            return self::bTexte($options['maintenant']);
        }
        $t = isset($etat['temps']) ? $etat['temps'] : ['jour' => 0, 'minute' => 480];
        return 'jour-' . $t['jour'] . '-minute-' . $t['minute'];
    }

    private static function bStadePourAge($age)
    {
        if ($age < 12) {
            return 'enfant';
        }
        if ($age < 18) {
            return 'adolescent';
        }
        if ($age < 65) {
            return 'adulte';
        }
        return 'personne-agee';
    }

    private static function bVecteurIdentitaire($description)
    {
        $base = self::bNormaliser(implode(' ', [
            $description['nom'], self::bTexte($description['valeurs']),
            self::bTexte($description['traits']), $description['aspiration'],
        ]));
        $v = [];
        for ($i = 0; $i < 32; $i++) {
            $v[] = self::bArrondir(((self::bGraineDepuis($base . ':' . $i) % 2001) - 1000) / 1000, 4);
        }
        return $v;
    }

    private static function bDescriptionNormalisee($d)
    {
        if (!is_array($d)) {
            $d = [];
        }
        $environnement = '';
        if (isset($d['environnement'])) {
            $environnement = is_array($d['environnement'])
                ? self::bTexte(isset($d['environnement']['lieu']) ? $d['environnement']['lieu'] : '')
                : self::bTexte($d['environnement']);
        }
        $objectifs = [];
        if (isset($d['objectifs'])) {
            $objectifs = is_array($d['objectifs']) ? array_values($d['objectifs']) : [$d['objectifs']];
        }
        return [
            'nom' => self::bTexte(isset($d['nom']) && $d['nom'] !== '' ? $d['nom'] : 'Conscience'),
            'age' => self::bClamp(isset($d['age']) ? $d['age'] : 30, 0, 150),
            'genre' => self::bTexte(isset($d['genre']) ? $d['genre'] : (isset($d['sexe']) ? $d['sexe'] : '')),
            'traits' => isset($d['traits']) && is_array($d['traits']) ? array_values($d['traits']) : [],
            'valeurs' => isset($d['valeurs']) && is_array($d['valeurs']) ? array_values($d['valeurs']) : [],
            'aspiration' => self::bTexte(isset($d['aspiration']) ? $d['aspiration'] : ''),
            'competences' => isset($d['competences']) && is_array($d['competences']) ? $d['competences'] : [],
            'facilitesHeritees' => isset($d['facilitesHeritees']) && is_array($d['facilitesHeritees']) ? $d['facilitesHeritees'] : [],
            'environnement' => $environnement,
            'objectifs' => $objectifs,
        ];
    }

    // ----- Les 30 sens du personnage / avatar (Scientia, 2026-12-18) -----
    // Liste canonique, cles ASCII exactes, ordre fixe. Categories :
    // recepteurs-externes, proprio-vestibulaire, interoception,
    // perception-integree. Chaque sens : valeur, intensite 0..1,
    // fiabilite 0..1, seuil 0..1, adaptation 0..1, source
    // vecu/imagine/reve/information-recue, categorie. L'ancien capteur
    // unique 'interoception' des 8 sens d'origine est conserve comme
    // alias herite agrege documente (aliasHerite, compteDansLes30=false),
    // jamais compte dans les 30, valeur jamais ecrasee par la migration.
    // Migration ajout seulement depuis les 8 sens. Effets reels :
    // douleur/demangeaison/nausee -> souffrance + objectif soulagement ;
    // faim/soif -> manger/boire ; fatigue/energie basse -> repos ;
    // equilibre/proprioception bas -> posture/deplacement prudents ;
    // respiration/rythme/tension -> anxiete/calme ; agence-corps ->
    // attribution du corps et de l'avatar. Variables du modele, pas des
    // mesures d'un corps reel. API etat : sens30/sensParDefaut/
    // migrerSensEtat/lireSensEtat/ecrireSensEtat/couvertureSensEtat/
    // appliquerEffetsSensEtat ; API instance : migrerSens/lireSens/
    // ecrireSens/couvertureSens/appliquerEffetsSens.

    public static function sens30()
    {
        return [
            ['cle' => 'vue', 'categorie' => 'recepteurs-externes', 'valeur' => null, 'intensite' => 0, 'fiabilite' => 0.9, 'seuil' => 0.1, 'adaptation' => 0.3],
            ['cle' => 'ouie', 'categorie' => 'recepteurs-externes', 'valeur' => null, 'intensite' => 0, 'fiabilite' => 0.88, 'seuil' => 0.1, 'adaptation' => 0.3],
            ['cle' => 'odorat', 'categorie' => 'recepteurs-externes', 'valeur' => null, 'intensite' => 0, 'fiabilite' => 0.78, 'seuil' => 0.15, 'adaptation' => 0.5],
            ['cle' => 'gout', 'categorie' => 'recepteurs-externes', 'valeur' => null, 'intensite' => 0, 'fiabilite' => 0.75, 'seuil' => 0.15, 'adaptation' => 0.4],
            ['cle' => 'toucher', 'categorie' => 'recepteurs-externes', 'valeur' => null, 'intensite' => 0, 'fiabilite' => 0.92, 'seuil' => 0.08, 'adaptation' => 0.35],
            ['cle' => 'vibration', 'categorie' => 'recepteurs-externes', 'valeur' => null, 'intensite' => 0, 'fiabilite' => 0.85, 'seuil' => 0.12, 'adaptation' => 0.45],
            ['cle' => 'etirement-peau', 'categorie' => 'recepteurs-externes', 'valeur' => null, 'intensite' => 0, 'fiabilite' => 0.8, 'seuil' => 0.15, 'adaptation' => 0.4],
            ['cle' => 'proprioception', 'categorie' => 'proprio-vestibulaire', 'valeur' => 'debout', 'intensite' => 0.9, 'fiabilite' => 0.95, 'seuil' => 0.1, 'adaptation' => 0.2],
            ['cle' => 'kinesthesie', 'categorie' => 'proprio-vestibulaire', 'valeur' => 'immobile', 'intensite' => 0.5, 'fiabilite' => 0.9, 'seuil' => 0.12, 'adaptation' => 0.25],
            ['cle' => 'equilibre', 'categorie' => 'proprio-vestibulaire', 'valeur' => 0.95, 'intensite' => 0.95, 'fiabilite' => 0.95, 'seuil' => 0.1, 'adaptation' => 0.2],
            ['cle' => 'acceleration-lineaire', 'categorie' => 'proprio-vestibulaire', 'valeur' => 0, 'intensite' => 0, 'fiabilite' => 0.85, 'seuil' => 0.15, 'adaptation' => 0.3],
            ['cle' => 'rotation-tete', 'categorie' => 'proprio-vestibulaire', 'valeur' => 0, 'intensite' => 0, 'fiabilite' => 0.85, 'seuil' => 0.15, 'adaptation' => 0.3],
            ['cle' => 'chaleur', 'categorie' => 'recepteurs-externes', 'valeur' => null, 'intensite' => 0, 'fiabilite' => 0.85, 'seuil' => 0.2, 'adaptation' => 0.5],
            ['cle' => 'froid', 'categorie' => 'recepteurs-externes', 'valeur' => null, 'intensite' => 0, 'fiabilite' => 0.85, 'seuil' => 0.2, 'adaptation' => 0.5],
            ['cle' => 'douleur-mecanique', 'categorie' => 'recepteurs-externes', 'valeur' => 0, 'intensite' => 0, 'fiabilite' => 0.9, 'seuil' => 0.1, 'adaptation' => 0.1],
            ['cle' => 'douleur-thermique', 'categorie' => 'recepteurs-externes', 'valeur' => 0, 'intensite' => 0, 'fiabilite' => 0.9, 'seuil' => 0.1, 'adaptation' => 0.1],
            ['cle' => 'douleur-chimique', 'categorie' => 'recepteurs-externes', 'valeur' => 0, 'intensite' => 0, 'fiabilite' => 0.85, 'seuil' => 0.12, 'adaptation' => 0.1],
            ['cle' => 'demangeaison', 'categorie' => 'recepteurs-externes', 'valeur' => 0, 'intensite' => 0, 'fiabilite' => 0.8, 'seuil' => 0.15, 'adaptation' => 0.2],
            ['cle' => 'faim', 'categorie' => 'interoception', 'valeur' => 0.25, 'intensite' => 0.25, 'fiabilite' => 0.85, 'seuil' => 0.3, 'adaptation' => 0.3],
            ['cle' => 'soif', 'categorie' => 'interoception', 'valeur' => 0.25, 'intensite' => 0.25, 'fiabilite' => 0.85, 'seuil' => 0.3, 'adaptation' => 0.3],
            ['cle' => 'satiete', 'categorie' => 'interoception', 'valeur' => 0.5, 'intensite' => 0.5, 'fiabilite' => 0.8, 'seuil' => 0.3, 'adaptation' => 0.3],
            ['cle' => 'nausee', 'categorie' => 'interoception', 'valeur' => 0, 'intensite' => 0, 'fiabilite' => 0.85, 'seuil' => 0.15, 'adaptation' => 0.15],
            ['cle' => 'besoin-uriner', 'categorie' => 'interoception', 'valeur' => 0, 'intensite' => 0, 'fiabilite' => 0.85, 'seuil' => 0.3, 'adaptation' => 0.2],
            ['cle' => 'besoin-defequer', 'categorie' => 'interoception', 'valeur' => 0, 'intensite' => 0, 'fiabilite' => 0.85, 'seuil' => 0.3, 'adaptation' => 0.2],
            ['cle' => 'respiration', 'categorie' => 'interoception', 'valeur' => 0.5, 'intensite' => 0.5, 'fiabilite' => 0.9, 'seuil' => 0.1, 'adaptation' => 0.3],
            ['cle' => 'rythme-cardiaque', 'categorie' => 'interoception', 'valeur' => 0.5, 'intensite' => 0.5, 'fiabilite' => 0.9, 'seuil' => 0.1, 'adaptation' => 0.25],
            ['cle' => 'tension-viscerale', 'categorie' => 'interoception', 'valeur' => 0.2, 'intensite' => 0.2, 'fiabilite' => 0.8, 'seuil' => 0.2, 'adaptation' => 0.25],
            ['cle' => 'energie-glycemie', 'categorie' => 'interoception', 'valeur' => 0.8, 'intensite' => 0.8, 'fiabilite' => 0.85, 'seuil' => 0.25, 'adaptation' => 0.3],
            ['cle' => 'fatigue', 'categorie' => 'interoception', 'valeur' => 0.2, 'intensite' => 0.2, 'fiabilite' => 0.85, 'seuil' => 0.3, 'adaptation' => 0.3],
            ['cle' => 'agence-corps', 'categorie' => 'perception-integree', 'valeur' => 1, 'intensite' => 1, 'fiabilite' => 0.9, 'seuil' => 0.2, 'adaptation' => 0.2],
        ];
    }

    public static function categoriesSens()
    {
        return ['recepteurs-externes', 'proprio-vestibulaire', 'interoception', 'perception-integree'];
    }

    private static function bBornerSens($v, $defaut)
    {
        return is_numeric($v) ? max(0, min(1, (float) $v)) : $defaut;
    }

    private static function bSourceSens($source)
    {
        $s = str_replace(' ', '-', self::bNormaliser($source === null ? 'vecu' : $source));
        if (!in_array($s, self::SOURCES_BOUCLE, true)) {
            throw new Exception('source de sens invalide : ' . $source . ' (vecu, imagine, reve ou information-recue)');
        }
        return $s;
    }

    public static function sensParDefaut()
    {
        $capteurs = [];
        $agrege = [];
        foreach (self::sens30() as $s) {
            $capteurs[$s['cle']] = ['valeur' => $s['valeur'], 'intensite' => $s['intensite'],
                'fiabilite' => $s['fiabilite'], 'seuil' => $s['seuil'], 'adaptation' => $s['adaptation'],
                'source' => 'vecu', 'categorie' => $s['categorie']];
            if ($s['categorie'] === 'interoception') {
                $agrege[] = $s['cle'];
            }
        }
        $capteurs['interoception'] = ['valeur' => null, 'fiabilite' => 0.85, 'intensite' => 0,
            'seuil' => 0.2, 'adaptation' => 0.25, 'source' => 'vecu', 'categorie' => 'interoception',
            'aliasHerite' => true, 'compteDansLes30' => false,
            'note' => 'alias herite agrege des anciens 8 sens, non compte dans les 30 sens',
            'agrege' => $agrege];
        return $capteurs;
    }

    // Migration ajout seulement : rien n'est supprime ni ecrase.
    public static function migrerSensEtat(&$etat)
    {
        if (!is_array($etat)) {
            throw new Exception('migrerSens : etat manquant');
        }
        if (!isset($etat['corps']) || !is_array($etat['corps'])) {
            $etat['corps'] = [];
        }
        if (!isset($etat['corps']['capteurs']) || !is_array($etat['corps']['capteurs'])) {
            $etat['corps']['capteurs'] = [];
        }
        $defauts = self::sensParDefaut();
        $ajoutes = 0;
        foreach (self::sens30() as $s) {
            $cle = $s['cle'];
            if (!isset($etat['corps']['capteurs'][$cle]) || !is_array($etat['corps']['capteurs'][$cle])) {
                $etat['corps']['capteurs'][$cle] = $defauts[$cle];
                $ajoutes++;
                if ($cle === 'faim' && isset($etat['corps']['faim']) && is_numeric($etat['corps']['faim'])) {
                    $etat['corps']['capteurs'][$cle]['valeur'] = self::bBornerSens($etat['corps']['faim'] / 100, 0.25);
                    $etat['corps']['capteurs'][$cle]['intensite'] = $etat['corps']['capteurs'][$cle]['valeur'];
                }
                if ($cle === 'fatigue' && isset($etat['corps']['fatigue']) && is_numeric($etat['corps']['fatigue'])) {
                    $etat['corps']['capteurs'][$cle]['valeur'] = self::bBornerSens($etat['corps']['fatigue'] / 100, 0.2);
                    $etat['corps']['capteurs'][$cle]['intensite'] = $etat['corps']['capteurs'][$cle]['valeur'];
                }
                if ($cle === 'energie-glycemie' && isset($etat['corps']['energie']) && is_numeric($etat['corps']['energie'])) {
                    $etat['corps']['capteurs'][$cle]['valeur'] = self::bBornerSens($etat['corps']['energie'] / 100, 0.8);
                    $etat['corps']['capteurs'][$cle]['intensite'] = $etat['corps']['capteurs'][$cle]['valeur'];
                }
            } else {
                $actuel = $etat['corps']['capteurs'][$cle];
                if (!array_key_exists('valeur', $actuel)) {
                    $actuel['valeur'] = $s['valeur'];
                }
                if (!isset($actuel['intensite']) || !is_numeric($actuel['intensite'])) {
                    $actuel['intensite'] = is_numeric($actuel['valeur']) ? self::bBornerSens($actuel['valeur'], $s['intensite']) : $s['intensite'];
                }
                foreach (['fiabilite', 'seuil', 'adaptation'] as $champ) {
                    if (!isset($actuel[$champ]) || !is_numeric($actuel[$champ])) {
                        $actuel[$champ] = $s[$champ];
                    }
                    $actuel[$champ] = self::bBornerSens($actuel[$champ], $s[$champ]);
                }
                $actuel['intensite'] = self::bBornerSens($actuel['intensite'], $s['intensite']);
                if (!isset($actuel['source']) || !in_array($actuel['source'], self::SOURCES_BOUCLE, true)) {
                    $actuel['source'] = 'vecu';
                }
                $actuel['categorie'] = $s['categorie'];
                $etat['corps']['capteurs'][$cle] = $actuel;
            }
        }
        if (!isset($etat['corps']['capteurs']['interoception']) || !is_array($etat['corps']['capteurs']['interoception'])) {
            $etat['corps']['capteurs']['interoception'] = $defauts['interoception'];
        } else {
            $alias = $etat['corps']['capteurs']['interoception'];
            if (!array_key_exists('valeur', $alias)) {
                $alias['valeur'] = null;
            }
            foreach (['fiabilite' => 0.85, 'intensite' => 0, 'seuil' => 0.2, 'adaptation' => 0.25] as $champ => $def) {
                if (!isset($alias[$champ]) || !is_numeric($alias[$champ])) {
                    $alias[$champ] = $def;
                }
            }
            if (!isset($alias['source']) || !in_array($alias['source'], self::SOURCES_BOUCLE, true)) {
                $alias['source'] = 'vecu';
            }
            $alias['categorie'] = 'interoception';
            $alias['aliasHerite'] = true;
            $alias['compteDansLes30'] = false;
            if (empty($alias['note'])) {
                $alias['note'] = $defauts['interoception']['note'];
            }
            if (!isset($alias['agrege']) || !is_array($alias['agrege'])) {
                $alias['agrege'] = $defauts['interoception']['agrege'];
            }
            $etat['corps']['capteurs']['interoception'] = $alias;
        }
        return ['ajoutes' => $ajoutes, 'couverture' => self::couvertureSensEtat($etat)];
    }

    public static function couvertureSensEtat($etat)
    {
        $capteurs = isset($etat['corps']['capteurs']) && is_array($etat['corps']['capteurs']) ? $etat['corps']['capteurs'] : [];
        $parCategorie = [];
        foreach (self::categoriesSens() as $cat) {
            $parCategorie[$cat] = ['presents' => 0, 'total' => 0];
        }
        $presents = 0;
        $complets = 0;
        $manquants = [];
        $incomplets = [];
        foreach (self::sens30() as $s) {
            $parCategorie[$s['categorie']]['total']++;
            if (!isset($capteurs[$s['cle']]) || !is_array($capteurs[$s['cle']])) {
                $manquants[] = $s['cle'];
                continue;
            }
            $presents++;
            $parCategorie[$s['categorie']]['presents']++;
            $a = $capteurs[$s['cle']];
            $ok = array_key_exists('valeur', $a) && isset($a['source'], $a['categorie'])
                && in_array($a['source'], self::SOURCES_BOUCLE, true) && $a['categorie'] === $s['categorie'];
            foreach (['intensite', 'fiabilite', 'seuil', 'adaptation'] as $champ) {
                if (!isset($a[$champ]) || !is_numeric($a[$champ]) || $a[$champ] < 0 || $a[$champ] > 1) {
                    $ok = false;
                }
            }
            if ($ok) {
                $complets++;
            } else {
                $incomplets[] = $s['cle'];
            }
        }
        return ['presents' => $presents, 'complets' => $complets, 'total' => 30,
            'couverture' => $complets . '/30', 'manquants' => $manquants, 'incomplets' => $incomplets,
            'parCategorie' => $parCategorie,
            'aliasInteroception' => ['present' => isset($capteurs['interoception']) && is_array($capteurs['interoception']),
                'compteDansLes30' => false,
                'note' => 'alias herite agrege, documente, jamais compte dans les 30 sens']];
    }

    public static function lireSensEtat(&$etat, $cle = null)
    {
        self::migrerSensEtat($etat);
        if ($cle === null) {
            $sens = [];
            foreach (self::sens30() as $s) {
                $sens[$s['cle']] = $etat['corps']['capteurs'][$s['cle']];
            }
            return ['sens' => $sens, 'aliasInteroception' => $etat['corps']['capteurs']['interoception'],
                'couverture' => self::couvertureSensEtat($etat)];
        }
        if ($cle === 'interoception') {
            return $etat['corps']['capteurs']['interoception'];
        }
        foreach (self::sens30() as $s) {
            if ($s['cle'] === $cle) {
                return $etat['corps']['capteurs'][$cle];
            }
        }
        throw new Exception('sens inconnu : ' . $cle);
    }

    public static function ecrireSensEtat(&$etat, $cle, $entree, $options = null)
    {
        self::migrerSensEtat($etat);
        if (!is_array($options)) {
            $options = [];
        }
        if ($cle === 'interoception') {
            $alias = $etat['corps']['capteurs']['interoception'];
            if (is_array($entree)) {
                if (array_key_exists('valeur', $entree)) {
                    $alias['valeur'] = $entree['valeur'];
                }
                foreach (['intensite', 'fiabilite', 'seuil', 'adaptation'] as $champ) {
                    if (isset($entree[$champ]) && is_numeric($entree[$champ])) {
                        $alias[$champ] = self::bBornerSens($entree[$champ], $alias[$champ]);
                    }
                }
                if (isset($entree['source'])) {
                    $alias['source'] = self::bSourceSens($entree['source']);
                }
            } else {
                $alias['valeur'] = $entree;
            }
            $etat['corps']['capteurs']['interoception'] = $alias;
            return ['sens' => $alias, 'aliasHerite' => true,
                'effets' => self::appliquerEffetsSensEtat($etat), 'couverture' => self::couvertureSensEtat($etat)];
        }
        $def = null;
        foreach (self::sens30() as $s) {
            if ($s['cle'] === $cle) {
                $def = $s;
            }
        }
        if ($def === null) {
            throw new Exception('sens inconnu : ' . $cle);
        }
        $sens = $etat['corps']['capteurs'][$cle];
        if (is_array($entree)) {
            if (array_key_exists('valeur', $entree)) {
                $sens['valeur'] = $entree['valeur'];
                if (is_numeric($entree['valeur']) && !isset($entree['intensite'])) {
                    $sens['intensite'] = self::bBornerSens($entree['valeur'], $sens['intensite']);
                }
            }
            foreach (['intensite', 'fiabilite', 'seuil', 'adaptation'] as $champ) {
                if (isset($entree[$champ]) && is_numeric($entree[$champ])) {
                    $sens[$champ] = self::bBornerSens($entree[$champ], $sens[$champ]);
                }
            }
            if (isset($entree['source'])) {
                $sens['source'] = self::bSourceSens($entree['source']);
            }
        } else {
            $sens['valeur'] = $entree;
            if (is_numeric($entree)) {
                $sens['intensite'] = self::bBornerSens($entree, $sens['intensite']);
            }
        }
        if (isset($options['source'])) {
            $sens['source'] = self::bSourceSens($options['source']);
        }
        if (isset($options['intensite']) && is_numeric($options['intensite'])) {
            $sens['intensite'] = self::bBornerSens($options['intensite'], $sens['intensite']);
        }
        $sens['categorie'] = $def['categorie'];
        if (!isset($options['adapter']) || $options['adapter'] !== false) {
            if ($sens['intensite'] > $sens['seuil']) {
                $sens['adaptation'] = min(0.95, $sens['adaptation'] + 0.02 * $sens['intensite']);
            }
        }
        $etat['corps']['capteurs'][$cle] = $sens;
        if ($cle === 'faim') {
            $etat['corps']['faim'] = (int) round($sens['intensite'] * 100);
        }
        if ($cle === 'fatigue') {
            $etat['corps']['fatigue'] = (int) round($sens['intensite'] * 100);
        }
        if ($cle === 'energie-glycemie') {
            $etat['corps']['energie'] = (int) round($sens['intensite'] * 100);
        }
        if (strpos($cle, 'douleur-') === 0) {
            $etat['corps']['douleur'] = (int) round(100 * max(
                $etat['corps']['capteurs']['douleur-mecanique']['intensite'],
                $etat['corps']['capteurs']['douleur-thermique']['intensite'],
                $etat['corps']['capteurs']['douleur-chimique']['intensite']));
        }
        return ['sens' => $sens, 'effets' => self::appliquerEffetsSensEtat($etat),
            'couverture' => self::couvertureSensEtat($etat)];
    }

    private static function bNiveauSens($sens)
    {
        return is_numeric($sens['valeur']) ? self::bBornerSens($sens['valeur'], $sens['intensite']) : $sens['intensite'];
    }

    private static function bIntensiteEffectiveSens($sens)
    {
        $base = $sens['intensite'] < $sens['seuil'] ? $sens['intensite'] * 0.25 : $sens['intensite'];
        return $base * (1 - $sens['adaptation'] * 0.5) * (0.5 + $sens['fiabilite'] * 0.5);
    }

    // Effets reels, contributions en delta (aucune accumulation).
    public static function appliquerEffetsSensEtat(&$etat)
    {
        self::migrerSensEtat($etat);
        $capteurs = $etat['corps']['capteurs'];
        $eff = function ($cle) use ($capteurs) {
            return self::bIntensiteEffectiveSens($capteurs[$cle]);
        };
        $objectifs = [];
        $declencheurs = [];
        $ajouter = function ($texte, $priorite, $sens) use (&$objectifs, &$declencheurs) {
            $objectifs[] = ['texte' => $texte, 'priorite' => $priorite, 'sourceSens' => $sens, 'horizon' => 'corps'];
            $declencheurs[] = $sens;
        };
        $douleur = max($eff('douleur-mecanique'), $eff('douleur-thermique'), $eff('douleur-chimique'));
        $souffrance = min(60, 45 * $douleur + 25 * $eff('demangeaison') + 30 * $eff('nausee'));
        if (max($capteurs['douleur-mecanique']['intensite'], $capteurs['douleur-thermique']['intensite'],
                $capteurs['douleur-chimique']['intensite'], $capteurs['demangeaison']['intensite'],
                $capteurs['nausee']['intensite']) >= 0.55) {
            $ajouter('soulager la douleur et retrouver un etat corporel supportable', 88, 'douleur');
        }
        if ($capteurs['faim']['intensite'] >= 0.55) {
            $ajouter('manger pour repondre a la faim', 80, 'faim');
        }
        if ($capteurs['soif']['intensite'] >= 0.55) {
            $ajouter('boire pour repondre a la soif', 82, 'soif');
        }
        if ($capteurs['fatigue']['intensite'] >= 0.55 || self::bNiveauSens($capteurs['energie-glycemie']) <= 0.3) {
            $ajouter('se reposer pour restaurer l energie', 84, 'fatigue');
        }
        if ($capteurs['besoin-uriner']['intensite'] >= 0.6) {
            $ajouter('repondre au besoin d uriner', 76, 'besoin-uriner');
        }
        if ($capteurs['besoin-defequer']['intensite'] >= 0.6) {
            $ajouter('repondre au besoin de defequer', 76, 'besoin-defequer');
        }
        if ($capteurs['chaleur']['intensite'] >= 0.7) {
            $ajouter('se proteger de la chaleur', 70, 'chaleur');
        }
        if ($capteurs['froid']['intensite'] >= 0.7) {
            $ajouter('se proteger du froid', 70, 'froid');
        }
        $prudent = self::bNiveauSens($capteurs['equilibre']) < 0.45
            || self::bNiveauSens($capteurs['proprioception']) < 0.45;
        if ($prudent) {
            $ajouter('stabiliser sa posture et se deplacer prudemment', 78, 'equilibre');
        }
        $deviation = max(abs(self::bNiveauSens($capteurs['respiration']) - 0.5) * 2,
            abs(self::bNiveauSens($capteurs['rythme-cardiaque']) - 0.5) * 2,
            max(0, $capteurs['tension-viscerale']['intensite'] - 0.35));
        $anxiete = min(45, 40 * $deviation);
        $calme = $deviation < 0.25 ? 10 * (1 - $deviation / 0.25) : 0;
        $agence = self::bNiveauSens($capteurs['agence-corps']);
        $attribution = $agence >= 0.6 ? 'soi' : ($agence >= 0.35 ? 'incertaine' : 'dissociee');
        $precedent = isset($etat['corps']['effetsSens']) && is_array($etat['corps']['effetsSens'])
            ? $etat['corps']['effetsSens'] : ['souffranceAjoutee' => 0, 'anxieteAjoutee' => 0, 'calmeAjoute' => 0];
        if (!isset($etat['motifs']) || !is_array($etat['motifs'])) {
            $etat['motifs'] = ['souffrance' => 10];
        }
        $etat['motifs']['souffrance'] = max(0, min(100,
            (isset($etat['motifs']['souffrance']) ? $etat['motifs']['souffrance'] : 0)
            + $souffrance - (isset($precedent['souffranceAjoutee']) ? $precedent['souffranceAjoutee'] : 0)));
        if (!isset($etat['emotions']) || !is_array($etat['emotions'])) {
            $etat['emotions'] = [];
        }
        foreach (['anxiete' => $anxiete - (isset($precedent['anxieteAjoutee']) ? $precedent['anxieteAjoutee'] : 0),
                  'calme' => $calme - (isset($precedent['calmeAjoute']) ? $precedent['calmeAjoute'] : 0)] as $nom => $delta) {
            if (isset($etat['emotions'][$nom]) && is_array($etat['emotions'][$nom])) {
                $etat['emotions'][$nom]['intensite'] = max(0, min(100,
                    (isset($etat['emotions'][$nom]['intensite']) ? $etat['emotions'][$nom]['intensite'] : 0) + $delta));
            } elseif (isset($etat['emotions'][$nom]) && is_numeric($etat['emotions'][$nom])) {
                $etat['emotions'][$nom] = max(0, min(100, $etat['emotions'][$nom] + $delta));
            } else {
                $etat['emotions'][$nom] = ['intensite' => max(0, min(100, $delta)), 'cause' => 'sens corporels', 'depuis' => null];
            }
        }
        if (!isset($etat['objectifs']) || !is_array($etat['objectifs'])) {
            $etat['objectifs'] = [];
        }
        $gardes = [];
        foreach ($etat['objectifs'] as $o) {
            if (!(is_array($o) && isset($o['sourceSens']))) {
                $gardes[] = $o;
            }
        }
        $etat['objectifs'] = array_merge($gardes, $objectifs);
        $etat['corps']['posturePrudente'] = $prudent;
        $etat['corps']['deplacementPrudent'] = $prudent;
        if (!isset($etat['corps']['schema']) || !is_array($etat['corps']['schema'])) {
            $etat['corps']['schema'] = [];
        }
        $etat['corps']['schema']['proprietaire'] = $agence >= 0.35 ? 'soi' : 'incertain';
        if (!isset($etat['avatarPetitCerveau']) || !is_array($etat['avatarPetitCerveau'])) {
            $etat['avatarPetitCerveau'] = [];
        }
        $etat['avatarPetitCerveau']['attributionCorps'] = $attribution;
        $etat['avatarPetitCerveau']['posturePrudente'] = $prudent;
        $effets = ['souffranceAjoutee' => round($souffrance * 100) / 100,
            'anxieteAjoutee' => round($anxiete * 100) / 100,
            'calmeAjoute' => round($calme * 100) / 100,
            'objectifs' => $objectifs, 'posturePrudente' => $prudent,
            'deplacementPrudent' => $prudent, 'attributionCorps' => $attribution,
            'agenceCorps' => $agence, 'sensDeclencheurs' => $declencheurs,
            'couverture' => self::couvertureSensEtat($etat)['couverture']];
        $etat['corps']['effetsSens'] = $effets;
        return $effets;
    }

    public static function creerEtat($description = null, $options = null)
    {
        if (!is_array($options)) {
            $options = [];
        }
        $desc = self::bDescriptionNormalisee($description);
        $competences = [];
        foreach ($desc['competences'] as $k => $valeur) {
            $v = (float) $valeur;
            $competences[$k] = self::bClamp($v > 1 ? $v / 100 : $v, 0, 1); // accepte 0-1 et 0-100
        }
        foreach ($desc['facilitesHeritees'] as $k => $valeur) {
            $competences[$k] = self::bClamp((isset($competences[$k]) ? $competences[$k] : 0) + self::bClamp($valeur, 0, 1) / 2, 0, 1);
        }
        $ancrage = 0;
        if (preg_match('/femme|fille|feminin/i', $desc['genre'])) {
            $ancrage = 0.6;
        } elseif (preg_match('/homme|garcon|masculin/i', $desc['genre'])) {
            $ancrage = -0.6;
        }
        $emotions = [];
        foreach (self::bEmotions() as $nom) {
            $emotions[$nom] = ['intensite' => $nom === 'calme' ? 35 : 8, 'cause' => null, 'depuis' => null];
        }
        return [
            'version' => self::VERSION_BOUCLE,
            'id' => isset($options['id']) ? $options['id'] : 'conscience-' . self::bHashTexte($desc['nom'] . ':' . (isset($options['graine']) ? $options['graine'] : $desc['nom'])),
            'description' => $desc,
            'graine' => isset($options['graine']) ? self::bGraineDepuis($options['graine']) : self::bGraineDepuis($desc['nom'] . $desc['aspiration']),
            'compteurDeterministe' => 0, 'compteurEvenements' => 0, 'compteurSouvenirs' => 0,
            'cerveaux' => [
                'conscient' => ['role' => 'vivre le moment present, monologue, monde virtuel pendant le vecu'],
                'subconscient' => ['role' => 'enregistrer et rappeler avec la source, tags et niveaux'],
                'petitCerveau' => ['role' => "valeurs, morale, avatar identitaire, modulation pendant l'enregistrement"],
            ],
            'temps' => ['jour' => 0, 'minute' => 480, 'dernierAvancement' => 'jour-0-minute-480', 'ageAnnees' => $desc['age'], 'stade' => self::bStadePourAge($desc['age']), 'joursVecus' => 0],
            'corps' => [
                'lieu' => 'maison', 'position' => ['x' => 0, 'y' => 0, 'z' => 0],
                'energie' => 80, 'faim' => 25, 'fatigue' => 20, 'douleur' => 0,
                'schema' => ['parties' => ['tete', 'torse', 'bras', 'mains', 'jambes', 'pieds'], 'proprietaire' => 'soi', 'capacites' => ['regarder', 'ecouter', 'toucher', 'parler', 'se deplacer', 'manipuler']],
                'capteurs' => self::sensParDefaut(), // les 30 sens + alias herite interoception
                'actionneurs' => ['voix' => true, 'deplacement' => true, 'manipulation' => true],
            ],
            'attention' => ['capacite' => 2, 'seuil' => 55, 'contenus' => [], 'historique' => []],
            'emotions' => $emotions,
            'motifs' => ['souffrance' => 10, 'plaisir' => 25, 'doute' => 15, 'ego' => 20],
            'culpabilite' => ['valeur' => 0, 'causes' => [], 'reparations' => [], 'derniereBaisseJour' => 0],
            'mondeInterieur' => [
                'cycle' => 0, 'simultaneAuVecu' => true,
                'zones' => [
                    'memoire' => ['nom' => 'zone-memoire', 'role' => 'rappeler et rejouer le passe avec sa source', 'capacite' => 100, 'charge' => 0, 'contenus' => [], 'rappels' => []],
                    'projection' => ['nom' => 'zone-projection', 'role' => 'simuler des futurs et des consequences', 'capacite' => 100, 'charge' => 0, 'contenus' => [], 'scenarios' => []],
                    'miroir' => ['nom' => 'zone-miroir', 'role' => "se representer soi, son avatar et le point de vue d'autrui", 'capacite' => 100, 'charge' => 0, 'contenus' => [], 'autoEvaluation' => null],
                ],
                'objets' => [], 'historiqueSimulations' => [],
            ],
            'avatarPetitCerveau' => [
                'nom' => 'Avatar du petit cerveau', 'lieu' => 'zone-miroir', 'etat' => 'present',
                'humeur' => 'calme', 'posture' => 'observe sans interrompre', 'ancrage' => $ancrage,
                'valeurIdentitaire' => self::bVecteurIdentitaire($desc), 'valeurs' => $desc['valeurs'],
                'etatsActifs' => [], 'reconstructions' => 0, 'interruptionsConscient' => 0,
                'modulationsPendantEnregistrement' => 0, 'controleParConscient' => true, 'dernierChangement' => null,
            ],
            'souvenirs' => [], 'resumesSupprimes' => [], 'informationsGlobales' => [],
            'objectifs' => $desc['objectifs'], 'predictions' => [], 'monologue' => [], 'journal' => [],
            'apprentissage' => [
                'conscient' => ['vitesse' => 0.3, 'poids' => [], 'experiences' => 0],
                'subconscient' => ['vitesse' => 0.12, 'poids' => [], 'experiences' => 0],
                'petitCerveau' => ['vitesse' => 0.05, 'poids' => [], 'experiences' => 0],
                'competences' => $competences, 'preferences' => [], 'ressentisFuturs' => [],
            ],
            'personnalite' => ['sectionActive' => 0, 'sections' => [['nom' => 'Personnalite initiale', 'depuisJour' => 0, 'detail' => 'Valeurs de depart.']], 'traitsDynamiques' => []],
            'sommeil' => ['dort' => false, 'minutesAujourdhui' => 0, 'dernierReve' => null, 'reves' => [], 'consolidations' => 0],
            'pendules' => ['premiere' => ['phase' => fmod($desc['age'], 17) / 17, 'periodeSecondes' => 37], 'deuxieme' => ['phase' => (strlen($desc['nom']) % 13) / 13], 'associations' => []],
            'social' => ['relations' => [], 'discussions' => []],
            'naissance' => ['proposition' => null],
            'vitalite' => ['fonctionnelle' => true, 'modules' => ['conscient' => true, 'subconscient' => true, 'petitCerveau' => true], 'reparations' => []],
            'parametres' => ['seuilInformationGlobale' => 100, 'similariteInformationGlobale' => 0.7, 'seuilRepensage' => 0.2],
            'sources' => ['vecu' => 0, 'imagine' => 0, 'reve' => 0, 'information-recue' => 0],
        ];
    }

    private static function bEstListe($v)
    {
        if (!is_array($v)) {
            return false;
        }
        $i = 0;
        foreach (array_keys($v) as $k) {
            if ($k !== $i) {
                return false;
            }
            $i++;
        }
        return true;
    }

    private static function bFusionnerDefauts(&$cible, $defaut)
    {
        foreach ($defaut as $k => $v) {
            if (!array_key_exists($k, $cible)) {
                $cible[$k] = $v;
            } elseif (is_array($v) && !self::bEstListe($v) && isset($cible[$k]) && is_array($cible[$k]) && !self::bEstListe($cible[$k])) {
                self::bFusionnerDefauts($cible[$k], $v);
            }
        }
    }

    public static function assurerEtat(&$etat, $description = null, $options = null)
    {
        if (!is_array($etat)) {
            $etat = self::creerEtat($description, $options);
            return $etat;
        }
        $defaut = self::creerEtat($description !== null ? $description : (isset($etat['description']) ? $etat['description'] : []),
            $options !== null ? $options : ['id' => isset($etat['id']) ? $etat['id'] : null]);
        self::bFusionnerDefauts($etat, $defaut);
        self::migrerSensEtat($etat); // 8 anciens sens -> 30, ajout seulement
        $etat['version'] = self::VERSION_BOUCLE;
        if (!isset($etat['souvenirs']) || !is_array($etat['souvenirs'])) {
            $etat['souvenirs'] = [];
        }
        foreach ($etat['souvenirs'] as $i => $s) {
            $etat['souvenirs'][$i] = self::appliquerRegleTag($s);
            if (empty($etat['souvenirs'][$i]['source'])) {
                $etat['souvenirs'][$i]['source'] = 'vecu';
            }
        }
        return $etat;
    }

    private static function bJournaliser(&$etat, $etape, $detail, $options = null)
    {
        $entree = ['etape' => $etape, 'detail' => $detail, 'jour' => $etat['temps']['jour'], 'minute' => $etat['temps']['minute'], 'quand' => self::bMaintenant($etat, $options)];
        $etat['journal'][] = $entree;
        if (count($etat['journal']) > 1000) {
            $etat['journal'] = array_values(array_slice($etat['journal'], count($etat['journal']) - 1000));
        }
        return $entree;
    }

    public static function appliquerRegleTag($souvenir)
    {
        if (!is_array($souvenir)) {
            return $souvenir;
        }
        $niveau = self::bClamp(isset($souvenir['niveau']) ? $souvenir['niveau'] : 1, 0, 10);
        $souvenir['niveau'] = $niveau;
        if ($niveau <= 0) {
            $souvenir['tag'] = null;
            $souvenir['tagCategorie'] = null;
        } else {
            if (empty($souvenir['tag'])) {
                $mots = isset($souvenir['motsCles']) ? $souvenir['motsCles']
                    : self::conceptsBoucle(isset($souvenir['texte']) ? $souvenir['texte'] : (isset($souvenir['resume']) ? $souvenir['resume'] : ''));
                $tag = implode('-', array_slice($mots, 0, 3));
                $souvenir['tag'] = $tag !== '' ? $tag : 'souvenir';
            }
            $souvenir['tagCategorie'] = $niveau >= 10 ? 'officiel' : 'temporaire';
        }
        if (!isset($souvenir['tags']) || !is_array($souvenir['tags'])) {
            $souvenir['tags'] = $souvenir['tag'] ? [$souvenir['tag']] : [];
        }
        if ($souvenir['tag'] && !in_array($souvenir['tag'], $souvenir['tags'], true)) {
            array_unshift($souvenir['tags'], $souvenir['tag']);
        }
        return $souvenir;
    }

    public static function sourceNormalisee($source)
    {
        $s = str_replace(' ', '-', self::bNormaliser($source !== null && $source !== '' ? $source : 'vecu'));
        if (in_array($s, ['vecu', 'reel', 'experience'], true)) {
            return 'vecu';
        }
        if (in_array($s, ['imagine', 'imagination', 'simulation'], true)) {
            return 'imagine';
        }
        if (in_array($s, ['reve', 'reves', 'songe'], true)) {
            return 'reve';
        }
        if (in_array($s, ['information-recue', 'recu', 'information', 'lu', 'entendu'], true)) {
            return 'information-recue';
        }
        return 'vecu';
    }

    private static function bContientMotif($texteNorm, $motif)
    {
        $m = self::bNormaliser($motif);
        if ($m === '') {
            return false;
        }
        if (strpos($m, ' ') !== false) {
            return strpos($texteNorm, $m) !== false;
        }
        return preg_match('/(^|\s)' . preg_quote($m, '/') . '(\s|$)/', $texteNorm) === 1;
    }

    public static function evaluerMorale($entree, $options = null)
    {
        if (!is_array($options)) {
            $options = [];
        }
        $norm = self::bNormaliser($entree);
        $negation = preg_match('/\b(ne|n|non|jamais|refuse|refuser|eviter|evite)\b[^.]{0,35}\b(voler|tuer|mentir|trahir|forcer|blesser|derober)\b/', $norm) === 1
            || preg_match('/\bje ne veux pas\b/', $norm) === 1;
        $exceptions = [];
        if (preg_match('/\bvoler (vers|au dessus|dans le ciel|comme un oiseau)\b/', $norm)) {
            $exceptions[] = 'voler = se deplacer dans les airs, pas derober';
        }
        if (preg_match('/\btuer le temps\b/', $norm)) {
            $exceptions[] = 'tuer le temps = expression idiomatique';
        }
        $conflits = [];
        foreach (self::reglesMoralesBoucle() as $regle) {
            foreach ($regle['motifs'] as $motif) {
                if (!self::bContientMotif($norm, $motif)) {
                    continue;
                }
                if ($negation && preg_match('/voler|tuer|mentir|trahir|forcer|blesser|derober/', $motif)) {
                    continue;
                }
                if (count($exceptions) > 0 && ($motif === 'voler' || $motif === 'tuer')) {
                    continue;
                }
                if ($regle['id'] === 'vie' && !empty($options['survieImmediate'])) {
                    continue;
                }
                $deja = false;
                foreach ($conflits as $c) {
                    if ($c['id'] === $regle['id']) {
                        $deja = true;
                    }
                }
                if (!$deja) {
                    $conflits[] = ['id' => $regle['id'], 'regle' => $regle['texte'], 'motif' => $motif];
                }
            }
        }
        $peches = [];
        foreach (self::bPeches() as $nom => $motifs) {
            foreach ($motifs as $motif) {
                if (self::bContientMotif($norm, $motif)) {
                    $peches[] = $nom;
                    break;
                }
            }
        }
        return [
            'verdict' => count($conflits) > 0 ? 'refuse' : 'autorise',
            'conflits' => $conflits, 'peches' => $peches,
            'culpabiliteDelta' => count($peches) > 0 ? 15 : (count($conflits) > 0 ? 8 : 0),
            'exceptions' => $exceptions, 'negationDetectee' => $negation,
            'regles' => self::reglesMoralesBoucle(),
        ];
    }

    private static function bEmotionDepuisEvenement($etat, $evenement)
    {
        $norm = self::bNormaliser(implode(' ', [
            isset($evenement['texte']) ? $evenement['texte'] : '',
            isset($evenement['description']) ? $evenement['description'] : '',
            isset($evenement['consequence']) && is_string($evenement['consequence']) ? $evenement['consequence'] : '',
        ]));
        $table = [
            ['joie', ['joie', 'heureux', 'bonheur', 'reussite', 'bravo', 'merci']],
            ['tristesse', ['triste', 'perte', 'deuil', 'pleure']],
            ['peur', ['peur', 'danger', 'menace', 'effraye']],
            ['colere', ['colere', 'injuste', 'furieux', 'enerve']],
            ['surprise', ['surprise', 'inattendu', 'soudain']],
            ['honte', ['honte', 'humilie']],
            ['culpabilite', ['coupable', 'ma faute', 'regret']],
            ['fierte', ['fierte', 'fier', 'fiere', 'accompli']],
            ['amour', ['amour', 'tendresse', 'affection']],
            ['ennui', ['ennui', 'monotone']],
            ['espoir', ['espoir', 'demain', 'possible']],
            ['anxiete', ['anxiete', 'angoisse', 'inquiet']],
            ['gratitude', ['gratitude', 'reconnaissant']],
            ['solitude', ['seul', 'seule', 'solitude']],
            ['frustration', ['frustration', 'bloque', 'echec']],
            ['jalousie', ['jaloux', 'jalouse', 'jalousie']],
            ['doute', ['doute', 'incertain', 'peut etre']],
            ['faim', ['faim', 'manger', 'nourriture']],
            ['fatigue', ['fatigue', 'epuise', 'sommeil']],
            ['confiance', ['confiance', 'sur de', 'certain']],
            ['anticipation', ['anticipation', 'attends', 'preparer']],
            ['mepris', ['mepris', 'degout moral']],
            ['tendresse', ['tendresse', 'doucement']],
            ['soulagement', ['soulagement', 'enfin', 'apaise']],
            ['degout', ['degout', 'repugnant']],
        ];
        $choisie = 'calme';
        $score = 0;
        foreach ($table as $ligne) {
            $s = 0;
            foreach ($ligne[1] as $mot) {
                if (self::bContientMotif($norm, $mot)) {
                    $s++;
                }
            }
            $preference = isset($etat['apprentissage']['ressentisFuturs'][$ligne[0]])
                ? $etat['apprentissage']['ressentisFuturs'][$ligne[0]] : 0;
            if ($s + $preference > $score) {
                $score = $s + $preference;
                $choisie = $ligne[0];
            }
        }
        if (isset($evenement['emotion']) && in_array(self::bNormaliser($evenement['emotion']), self::bEmotions(), true)) {
            $choisie = self::bNormaliser($evenement['emotion']);
        }
        $intensite = self::bClamp(isset($evenement['intensite']) ? $evenement['intensite'] : 35 + $score * 12, 0, 100);
        return ['emotion' => $choisie, 'intensite' => $intensite,
            'cause' => self::bTexte(isset($evenement['texte']) ? $evenement['texte'] : (isset($evenement['description']) ? $evenement['description'] : 'evenement'))];
    }

    private static function bAppliquerEmotion(&$etat, $reaction, $options = null)
    {
        $nom = $reaction['emotion'];
        if (!isset($etat['emotions'][$nom])) {
            $etat['emotions'][$nom] = ['intensite' => 0, 'cause' => null, 'depuis' => null];
        }
        $etat['emotions'][$nom]['intensite'] = self::bClamp(max($etat['emotions'][$nom]['intensite'] * 0.65, $reaction['intensite']), 0, 100);
        $etat['emotions'][$nom]['cause'] = $reaction['cause'];
        $etat['emotions'][$nom]['depuis'] = self::bMaintenant($etat, $options);
        $effets = [
            'joie' => ['plaisir', 18], 'fierte' => ['plaisir', 12], 'amour' => ['plaisir', 16],
            'tendresse' => ['plaisir', 14], 'gratitude' => ['plaisir', 12], 'tristesse' => ['souffrance', 14],
            'peur' => ['souffrance', 16], 'colere' => ['souffrance', 12], 'honte' => ['souffrance', 14],
            'culpabilite' => ['souffrance', 12], 'frustration' => ['souffrance', 10], 'anxiete' => ['doute', 12],
            'doute' => ['doute', 12], 'surprise' => ['doute', 6], 'espoir' => ['plaisir', 10],
            'confiance' => ['plaisir', 10], 'soulagement' => ['plaisir', 12],
        ];
        if (isset($effets[$nom])) {
            $motif = $effets[$nom][0];
            $etat['motifs'][$motif] = self::bClamp($etat['motifs'][$motif] + $effets[$nom][1] * $reaction['intensite'] / 50, 0, 100);
        }
        if ($nom === 'fierte' || $nom === 'joie') {
            $etat['motifs']['ego'] = self::bClamp($etat['motifs']['ego'] + 4, 0, 100);
        }
        if ($nom === 'honte' || $nom === 'culpabilite') {
            $etat['motifs']['ego'] = self::bClamp($etat['motifs']['ego'] - 5, 0, 100);
        }
        return $reaction;
    }

    public static function chercherSouvenirs($etat, $requete, $options = null)
    {
        if (!is_array($options)) {
            $options = [];
        }
        $q = self::conceptsBoucle($requete);
        $resultats = [];
        foreach ($etat['souvenirs'] as $s) {
            $sim = self::bArrondir(self::similariteBoucle($q, isset($s['concepts']) ? $s['concepts'] : self::conceptsBoucle(isset($s['texte']) ? $s['texte'] : '')), 4);
            if ($sim < (isset($options['seuil']) ? $options['seuil'] : 0.12)) {
                continue;
            }
            if (isset($options['source']) && $s['source'] !== self::sourceNormalisee($options['source'])) {
                continue;
            }
            if (isset($options['sources']) && !in_array($s['source'], $options['sources'], true)) {
                continue;
            }
            $resultats[] = ['souvenir' => $s, 'similarite' => $sim];
        }
        usort($resultats, function ($a, $b) {
            if ($a['similarite'] === $b['similarite']) {
                return 0;
            }
            return $a['similarite'] < $b['similarite'] ? 1 : -1;
        });
        return array_slice($resultats, 0, isset($options['limite']) ? $options['limite'] : 8);
    }

    public static function ajouterPredictionEtat(&$etat, $cle, $valeurPrevue, $confiance = 0.72)
    {
        self::assurerEtat($etat);
        $p = [
            'id' => 'prediction-' . (count($etat['predictions']) + 1), 'cle' => self::bTexte($cle),
            'valeurPrevue' => $valeurPrevue, 'confiance' => self::bClamp($confiance, 0, 1),
            'creeJour' => $etat['temps']['jour'], 'echeanceJour' => $etat['temps']['jour'] + 1, 'statut' => 'en-attente',
        ];
        $etat['predictions'][] = $p;
        return $p;
    }

    public static function percevoir(&$etat, $evenement, $options = null)
    {
        self::assurerEtat($etat);
        if (!is_array($evenement)) {
            $evenement = [];
        }
        $capteurs = isset($evenement['capteurs']) && is_array($evenement['capteurs']) ? $evenement['capteurs'] : [];
        if (isset($evenement['sens']) && is_array($evenement['sens'])) {
            $capteurs = array_merge($capteurs, $evenement['sens']);
        }
        $clesSens = [];
        foreach (self::sens30() as $s30) {
            $clesSens[] = $s30['cle'];
        }
        $clesSens[] = 'interoception';
        foreach ($capteurs as $nom => $c) {
            if (in_array($nom, $clesSens, true)) {
                self::ecrireSensEtat($etat, $nom, $c,
                    ['source' => self::sourceNormalisee(isset($evenement['source']) ? $evenement['source'] : 'vecu')]);
            }
        }
        $effetsSens = self::appliquerEffetsSensEtat($etat);
        if (!empty($evenement['lieu'])) {
            $etat['corps']['lieu'] = self::bTexte($evenement['lieu']);
        }
        if (isset($evenement['position'])) {
            $etat['corps']['position'] = $evenement['position'];
        }
        foreach (['energie', 'faim', 'fatigue', 'douleur'] as $k) {
            if (isset($evenement[$k])) {
                $etat['corps'][$k] = self::bClamp($evenement[$k], 0, 100);
            }
        }
        $texteEv = isset($evenement['texte']) ? $evenement['texte'] : (isset($evenement['description']) ? $evenement['description'] : 'evenement');
        $contenus = [['type' => 'evenement', 'contenu' => self::bTexte($texteEv),
            'pertinence' => self::bClamp(isset($evenement['pertinence']) ? $evenement['pertinence'] : 80, 0, 100)]];
        foreach (self::chercherSouvenirs($etat, $texteEv, ['limite' => 3]) as $r) {
            $contenus[] = ['type' => 'souvenir-' . $r['souvenir']['source'],
                'contenu' => self::bTexte(isset($r['souvenir']['resume']) ? $r['souvenir']['resume'] : $r['souvenir']['texte']),
                'pertinence' => self::bClamp(35 + $r['similarite'] * 60, 0, 100)];
        }
        foreach (array_slice($etat['objectifs'], 0, 3) as $o) {
            $contenus[] = ['type' => 'objectif',
                'contenu' => self::bTexte(is_array($o) ? (isset($o['texte']) ? $o['texte'] : '') : $o),
                'pertinence' => self::bClamp(45 + (is_array($o) && isset($o['priorite']) ? $o['priorite'] : 0), 0, 100)];
        }
        if ($etat['corps']['faim'] > 65) {
            $contenus[] = ['type' => 'corps', 'contenu' => 'faim', 'pertinence' => $etat['corps']['faim']];
        }
        if ($etat['corps']['fatigue'] > 65) {
            $contenus[] = ['type' => 'corps', 'contenu' => 'fatigue', 'pertinence' => $etat['corps']['fatigue']];
        }
        if ($etat['corps']['douleur'] > 35) {
            $contenus[] = ['type' => 'corps', 'contenu' => 'douleur', 'pertinence' => $etat['corps']['douleur']];
        }
        usort($contenus, function ($a, $b) {
            if ($a['pertinence'] === $b['pertinence']) {
                return 0;
            }
            return $a['pertinence'] < $b['pertinence'] ? 1 : -1;
        });
        $retenus = array_slice($contenus, 0, $etat['attention']['capacite']);
        $etat['attention']['contenus'] = $retenus;
        $etat['attention']['historique'][] = ['jour' => $etat['temps']['jour'], 'contenus' => $retenus];
        if (count($etat['attention']['historique']) > 100) {
            array_shift($etat['attention']['historique']);
        }
        $surprises = [];
        foreach ($etat['predictions'] as $i => $p) {
            if ($p['statut'] !== 'en-attente') {
                continue;
            }
            $observation = null;
            $trouve = false;
            if (isset($evenement['observations']) && is_array($evenement['observations']) && array_key_exists($p['cle'], $evenement['observations'])) {
                $observation = $evenement['observations'][$p['cle']];
                $trouve = true;
            } elseif ($p['cle'] === 'lieu' && isset($evenement['lieu'])) {
                $observation = $evenement['lieu'];
                $trouve = true;
            }
            if (!$trouve) {
                continue;
            }
            $p['statut'] = 'verifiee';
            $p['observation'] = $observation;
            $p['erreur'] = self::bTexte($observation) === self::bTexte($p['valeurPrevue']) ? 0 : 1;
            $p['surprise'] = self::bArrondir($p['erreur'] * $p['confiance'], 4);
            $etat['motifs']['doute'] = self::bClamp($etat['motifs']['doute'] + $p['surprise'] * 18, 0, 100);
            $etat['predictions'][$i] = $p;
            $surprises[] = $p;
        }
        $fiabilite = 0;
        foreach ($etat['corps']['capteurs'] as $c) {
            $fiabilite += $c['fiabilite'];
        }
        return [
            'capteurs' => $etat['corps']['capteurs'], 'schemaCorporel' => $etat['corps']['schema'],
            'lieu' => $etat['corps']['lieu'], 'attention' => $retenus,
            'capaciteAttention' => $etat['attention']['capacite'], 'surprises' => $surprises,
            'fiabiliteMoyenne' => self::bArrondir($fiabilite / max(1, count($etat['corps']['capteurs'])), 4),
            'sens' => ['couverture' => self::couvertureSensEtat($etat), 'effets' => $effetsSens],
        ];
    }

    private static function bSimulerZones(&$etat, $evenement, $reaction, $options = null)
    {
        if (!is_array($options)) {
            $options = [];
        }
        $etat['mondeInterieur']['cycle'] += 1;
        $texteEv = isset($evenement['texte']) ? $evenement['texte'] : (isset($evenement['description']) ? $evenement['description'] : '');
        $rappels = [];
        foreach (self::chercherSouvenirs($etat, $texteEv, ['limite' => 5]) as $r) {
            $rappels[] = ['id' => $r['souvenir']['id'], 'source' => $r['souvenir']['source'],
                'resume' => $r['souvenir']['resume'], 'similarite' => $r['similarite'], 'niveau' => $r['souvenir']['niveau']];
        }
        $contenusMemoire = [];
        $chargeMemoire = 0;
        foreach ($rappels as $r) {
            $charge = self::bArrondir(12 + $r['similarite'] * 55, 2);
            $contenusMemoire[] = ['type' => 'rappel', 'id' => $r['id'], 'source' => $r['source'], 'charge' => $charge];
            $chargeMemoire += $charge;
        }
        $etat['mondeInterieur']['zones']['memoire']['contenus'] = $contenusMemoire;
        $etat['mondeInterieur']['zones']['memoire']['rappels'] = $rappels;
        $etat['mondeInterieur']['zones']['memoire']['charge'] = self::bClamp($chargeMemoire + min(18, count($etat['souvenirs'])), 0, 100);

        $actions = null;
        if (isset($options['actionsPossibles'])) {
            $actions = $options['actionsPossibles'];
        } elseif (isset($evenement['actionsPossibles'])) {
            $actions = $evenement['actionsPossibles'];
        } else {
            $actions = [isset($evenement['actionProposee']) ? $evenement['actionProposee'] : 'observer', 'repondre', 'attendre', 'reparer'];
        }
        $scenarios = [];
        foreach (array_slice($actions, 0, 6) as $index => $action) {
            $morale = self::evaluerMorale($action, $options);
            $preference = 0;
            foreach (self::conceptsBoucle($action) as $c) {
                $preference += isset($etat['apprentissage']['preferences'][$c]) ? $etat['apprentissage']['preferences'][$c] : 0;
            }
            $risque = count($morale['conflits']) > 0 ? 90 : self::bClamp(18 + $etat['motifs']['doute'] * 0.25 - $preference * 8, 0, 100);
            $benefice = self::bClamp(42 + $preference * 12 + ($reaction['emotion'] === 'joie' ? 10 : 0) - $risque * 0.35, 0, 100);
            $scenarios[] = [
                'id' => 'scenario-' . $etat['mondeInterieur']['cycle'] . '-' . ($index + 1),
                'action' => self::bTexte($action), 'ticks' => 6,
                'consequencePrevue' => count($morale['conflits']) > 0 ? 'refus moral et reparation a envisager' : 'consequence a observer apres action',
                'risque' => self::bArrondir($risque, 2), 'benefice' => self::bArrondir($benefice, 2),
                'score' => self::bArrondir($benefice - $risque * 0.45, 2),
                'source' => 'imagine', 'simultaneAuVecu' => true,
            ];
        }
        usort($scenarios, function ($a, $b) {
            if ($a['score'] === $b['score']) {
                return 0;
            }
            return $a['score'] < $b['score'] ? 1 : -1;
        });
        $contenusProjection = [];
        $chargeProjection = 0;
        foreach ($scenarios as $s) {
            $charge = self::bArrondir(18 + abs($s['score']) * 0.55, 2);
            $contenusProjection[] = ['type' => 'scenario', 'id' => $s['id'], 'action' => $s['action'], 'charge' => $charge];
            $chargeProjection += $charge;
        }
        $etat['mondeInterieur']['zones']['projection']['scenarios'] = $scenarios;
        $etat['mondeInterieur']['zones']['projection']['contenus'] = $contenusProjection;
        $etat['mondeInterieur']['zones']['projection']['charge'] = self::bClamp($chargeProjection * 0.34 + $etat['motifs']['doute'] * 0.18, 0, 100);

        $avatar = $etat['avatarPetitCerveau'];
        $auto = [
            'avatar' => ['etat' => $avatar['etat'], 'humeur' => $avatar['humeur'], 'posture' => $avatar['posture'], 'lieu' => $avatar['lieu']],
            'attribution' => 'c est moi qui vis cela',
            'sourceEvenement' => self::sourceNormalisee(isset($evenement['source']) ? $evenement['source'] : 'vecu'),
            'coherence' => self::bArrondir(self::bClamp(100 - abs($etat['motifs']['souffrance'] - $etat['motifs']['plaisir']) * 0.35 - $etat['culpabilite']['valeur'] * 0.3, 0, 100), 2),
            'pointDeVueAutrui' => !empty($evenement['interlocuteur'])
                ? 'representer ce que ' . $evenement['interlocuteur'] . ' peut savoir sans confondre ses souvenirs avec les miens' : null,
        ];
        $etat['mondeInterieur']['zones']['miroir']['autoEvaluation'] = $auto;
        $contenusMiroir = [
            ['type' => 'avatar-petit-cerveau', 'etat' => $avatar['etat'], 'charge' => self::bArrondir(24 + ($avatar['modulationsPendantEnregistrement'] % 17), 2)],
            ['type' => 'attribution-soi', 'charge' => self::bArrondir(16 + $etat['motifs']['ego'] * 0.32, 2)],
        ];
        $etat['mondeInterieur']['zones']['miroir']['contenus'] = $contenusMiroir;
        $etat['mondeInterieur']['zones']['miroir']['charge'] = self::bClamp(
            $contenusMiroir[0]['charge'] + $contenusMiroir[1]['charge'] + $etat['culpabilite']['valeur'] * 0.12, 0, 100);

        $simulation = [
            'id' => 'simulation-' . $etat['mondeInterieur']['cycle'], 'simultaneeAuVecu' => true, 'ticks' => 6,
            'zones' => $etat['mondeInterieur']['zones'],
            'meilleurScenario' => count($scenarios) > 0 ? $scenarios[0] : null,
            'reactionExperimentee' => $reaction,
        ];
        $etat['mondeInterieur']['historiqueSimulations'][] = [
            'id' => $simulation['id'], 'jour' => $etat['temps']['jour'],
            'charges' => [
                'memoire' => $etat['mondeInterieur']['zones']['memoire']['charge'],
                'projection' => $etat['mondeInterieur']['zones']['projection']['charge'],
                'miroir' => $etat['mondeInterieur']['zones']['miroir']['charge'],
            ],
        ];
        if (count($etat['mondeInterieur']['historiqueSimulations']) > 100) {
            array_shift($etat['mondeInterieur']['historiqueSimulations']);
        }
        return $simulation;
    }

    private static function bObjectifsTroisCerveaux($etat, $evenement, $simulation)
    {
        $conscientTexte = 'comprendre ce qui se passe';
        if (!empty($evenement['objectif'])) {
            $conscientTexte = $evenement['objectif'];
        } elseif (!empty($simulation['meilleurScenario']['action'])) {
            $conscientTexte = $simulation['meilleurScenario']['action'];
        }
        $conscient = ['cerveau' => 'conscient', 'texte' => self::bTexte($conscientTexte), 'priorite' => 50, 'horizon' => 'present'];
        $subconscient = ['cerveau' => 'subconscient',
            'texte' => count($etat['souvenirs']) > 0 ? 'tenir compte du passe pertinent sans le confondre avec le present' : 'enregistrer une premiere trace fiable',
            'priorite' => 55, 'horizon' => 'passe-vers-present'];
        $petit = ['cerveau' => 'petit-cerveau',
            'texte' => $etat['culpabilite']['valeur'] > 35 ? 'reparer et retrouver une coherence identitaire' : 'preserver les valeurs et la vitalite',
            'priorite' => 60, 'horizon' => 'identite'];
        $objectifsSens = isset($etat['corps']['effetsSens']['objectifs']) && is_array($etat['corps']['effetsSens']['objectifs'])
            ? $etat['corps']['effetsSens']['objectifs'] : [];
        if (count($objectifsSens) > 0) {
            usort($objectifsSens, function ($a, $b) {
                return $b['priorite'] - $a['priorite'];
            });
            $petit = ['cerveau' => 'petit-cerveau', 'texte' => $objectifsSens[0]['texte'],
                'priorite' => $objectifsSens[0]['priorite'], 'horizon' => 'corps'];
        }
        if ($etat['corps']['faim'] > 70) {
            $petit = ['cerveau' => 'petit-cerveau', 'texte' => 'manger pour restaurer l energie', 'priorite' => max(78, $petit['priorite']), 'horizon' => 'survie'];
        }
        if ($etat['corps']['fatigue'] > 78) {
            $petit = ['cerveau' => 'petit-cerveau', 'texte' => 'se reposer et consolider', 'priorite' => 80, 'horizon' => 'survie'];
        }
        $tous = [$conscient, $subconscient, $petit];
        usort($tous, function ($a, $b) {
            return $b['priorite'] - $a['priorite'];
        });
        return ['propositions' => [$conscient, $subconscient, $petit], 'retenu' => $tous[0],
            'arbitrage' => 'priorites explicites conscient=50 subconscient=55 petit-cerveau=60, besoins corporels urgents prioritaires'];
    }

    private static function bComposerMonologue($etat, $evenement, $perception, $reaction, $simulation, $objectifs)
    {
        $rappel = isset($simulation['zones']['memoire']['rappels'][0]) ? $simulation['zones']['memoire']['rappels'][0] : null;
        $texteEv = isset($evenement['texte']) ? $evenement['texte'] : (isset($evenement['description']) ? $evenement['description'] : 'un evenement');
        $morceaux = [
            'Je vis ceci depuis ' . $perception['lieu'] . ' : ' . self::bTexte($texteEv) . '.',
            'Mon ressenti dominant est ' . $reaction['emotion'] . ' a ' . round($reaction['intensite']) . ' %, parce que ' . $reaction['cause'] . '.',
            $rappel ? 'Ma zone memoire me rappelle un souvenir ' . $rappel['source'] . ' : ' . $rappel['resume'] . '.'
                : 'Ma zone memoire ne trouve pas encore de souvenir proche.',
            !empty($simulation['meilleurScenario'])
                ? 'Dans ma zone projection, j essaie deja l action « ' . $simulation['meilleurScenario']['action'] . ' » et j en prevois le risque a ' . round($simulation['meilleurScenario']['risque']) . ' %.'
                : 'Ma zone projection attend une action possible.',
            'Dans ma zone miroir, mon avatar du petit cerveau est ' . $etat['avatarPetitCerveau']['etat'] . ' et ' . $etat['avatarPetitCerveau']['posture'] . '.',
            'Je retiens l objectif du ' . $objectifs['retenu']['cerveau'] . ' : ' . $objectifs['retenu']['texte'] . '.',
        ];
        return implode(' ', $morceaux);
    }

    public static function preparerExperience(&$etat, $evenement, $options = null)
    {
        self::assurerEtat($etat);
        if (!is_array($evenement)) {
            $evenement = [];
        }
        if (!is_array($options)) {
            $options = [];
        }
        $evenement['source'] = self::sourceNormalisee(isset($evenement['source']) ? $evenement['source'] : 'vecu');
        $etat['compteurEvenements'] += 1;
        $id = 'experience-' . $etat['compteurEvenements'];
        $texteEv = isset($evenement['texte']) ? $evenement['texte'] : (isset($evenement['description']) ? $evenement['description'] : $id);
        self::bJournaliser($etat, 'perception', self::bTexte($texteEv), $options);
        $perception = self::percevoir($etat, $evenement, $options);
        $reaction = self::bAppliquerEmotion($etat, self::bEmotionDepuisEvenement($etat, $evenement), $options);
        self::bJournaliser($etat, 'ressenti', $reaction['emotion'] . ' ' . round($reaction['intensite']) . '%', $options);
        $simulation = self::bSimulerZones($etat, $evenement, $reaction, $options);
        self::bJournaliser($etat, 'mondeVirtuel', 'zones memoire/projection/miroir simulees pendant le vecu', $options);
        $objectifs = self::bObjectifsTroisCerveaux($etat, $evenement, $simulation);
        $monologue = self::bComposerMonologue($etat, $evenement, $perception, $reaction, $simulation, $objectifs);
        $etat['monologue'][] = ['id' => $id, 'texte' => $monologue, 'jour' => $etat['temps']['jour'], 'source' => $evenement['source']];
        if (count($etat['monologue']) > 200) {
            array_shift($etat['monologue']);
        }
        self::bJournaliser($etat, 'monologue', $monologue, $options);
        self::bJournaliser($etat, 'objectif', $objectifs['retenu']['cerveau'] . ' : ' . $objectifs['retenu']['texte'], $options);
        $morale = self::evaluerMorale(trim((isset($evenement['actionProposee']) ? $evenement['actionProposee'] : '') . ' ' . (isset($evenement['texte']) ? $evenement['texte'] : '')), $options);
        return [
            'id' => $id, 'evenement' => $evenement, 'perception' => $perception, 'reaction' => $reaction,
            'simulation' => $simulation, 'objectifs' => $objectifs, 'monologue' => $monologue, 'morale' => $morale,
            'avatarAvant' => $etat['avatarPetitCerveau'], 'interruptionsPendantPerception' => 0,
        ];
    }

    public static function controlerAvatarEtat(&$etat, $changement, $options = null)
    {
        self::assurerEtat($etat);
        if (!is_array($changement)) {
            $changement = [];
        }
        foreach (['etat', 'humeur', 'posture', 'lieu'] as $k) {
            if (array_key_exists($k, $changement)) {
                $etat['avatarPetitCerveau'][$k] = self::bTexte($changement[$k]);
            }
        }
        if (array_key_exists('objectif', $changement)) {
            $etat['avatarPetitCerveau']['objectif'] = self::bTexte($changement['objectif']);
        }
        $etat['avatarPetitCerveau']['dernierChangement'] = ['par' => 'conscient', 'quand' => self::bMaintenant($etat, $options), 'changement' => $changement];
        self::bJournaliser($etat, 'avatar', 'le conscient modifie l avatar du petit cerveau', $options);
        return $etat['avatarPetitCerveau'];
    }

    private static function bModulerAvatarPendantEnregistrement(&$etat, $souvenir, $consequence, $options = null)
    {
        $etat['avatarPetitCerveau']['modulationsPendantEnregistrement'] += 1;
        if (isset($souvenir['reaction']['emotion'])) {
            $etat['avatarPetitCerveau']['humeur'] = $souvenir['reaction']['emotion'];
        }
        $etat['avatarPetitCerveau']['etat'] = $consequence['reussite'] >= 0.65 ? 'renforce'
            : ($consequence['reussite'] <= 0.35 ? 'fragilise' : 'present');
        $etat['avatarPetitCerveau']['posture'] = 'module l identite pendant l enregistrement, sans interrompre le conscient';
        $cle = isset($souvenir['concepts']) && count($souvenir['concepts']) > 0
            ? implode('-', array_slice($souvenir['concepts'], 0, 3)) : 'experience';
        if (!isset($etat['avatarPetitCerveau']['etatsActifs'][$cle])) {
            $etat['avatarPetitCerveau']['etatsActifs'][$cle] = ['cle' => $cle, 'activations' => 0, 'charge' => 0,
                'effacements' => 0, 'reconstructions' => 0, 'dernierJour' => $etat['temps']['jour']];
        }
        $actif = $etat['avatarPetitCerveau']['etatsActifs'][$cle];
        $actif['activations'] += 1;
        $actif['charge'] = self::bClamp($actif['charge'] + 34, 0, 100);
        $actif['dernierJour'] = $etat['temps']['jour'];
        if ($actif['charge'] >= 100 && $actif['activations'] >= 3) {
            $actif['charge'] = 0;
            $actif['effacements'] += 1;
            $actif['enAttenteReconstruction'] = true;
            $etat['avatarPetitCerveau']['etat'] = 'efface-puis-a-reconstruire';
        } elseif (!empty($actif['enAttenteReconstruction'])) {
            $actif['enAttenteReconstruction'] = false;
            $actif['reconstructions'] += 1;
            $actif['charge'] = 55;
            $etat['avatarPetitCerveau']['reconstructions'] += 1;
            $etat['avatarPetitCerveau']['etat'] = 'reconstruit-renforce';
            foreach ($etat['avatarPetitCerveau']['valeurIdentitaire'] as $i => $v) {
                $etat['avatarPetitCerveau']['valeurIdentitaire'][$i] = self::bArrondir(
                    self::bClamp($v + (($i % 2 ? -1 : 1) * 0.015), -1, 1), 4);
            }
        }
        $etat['avatarPetitCerveau']['etatsActifs'][$cle] = $actif;
        self::bJournaliser($etat, 'avatar', 'modulation identitaire pendant l enregistrement : ' . $cle, $options);
        return $etat['avatarPetitCerveau'];
    }

    private static function bApprendre(&$etat, $preparation, $action, $consequence)
    {
        $signal = self::bClamp(isset($consequence['reussite']) ? $consequence['reussite'] : 0.5, 0, 1);
        $ecart = $signal - 0.5;
        $conceptsAction = self::conceptsBoucle($action . ' ' . (isset($preparation['evenement']['texte']) ? $preparation['evenement']['texte'] : ''));
        $zones = [
            ['conscient', 1], ['subconscient', 0.65],
            ['petitCerveau', count($preparation['morale']['conflits']) > 0 ? -1 : 0.4],
        ];
        foreach ($zones as $ligne) {
            $zone = $ligne[0];
            $etat['apprentissage'][$zone]['experiences'] += 1;
            foreach ($conceptsAction as $c) {
                $avant = isset($etat['apprentissage'][$zone]['poids'][$c]) ? $etat['apprentissage'][$zone]['poids'][$c] : 0;
                $etat['apprentissage'][$zone]['poids'][$c] = self::bArrondir(self::bClamp(
                    $avant + $etat['apprentissage'][$zone]['vitesse'] * $ecart * $ligne[1], -2, 2), 4);
            }
        }
        foreach ($conceptsAction as $c) {
            $avant = isset($etat['apprentissage']['preferences'][$c]) ? $etat['apprentissage']['preferences'][$c] : 0;
            $etat['apprentissage']['preferences'][$c] = self::bArrondir(self::bClamp($avant + $ecart * 0.22, -2, 2), 4);
        }
        $emotion = $preparation['reaction']['emotion'];
        $avant = isset($etat['apprentissage']['ressentisFuturs'][$emotion]) ? $etat['apprentissage']['ressentisFuturs'][$emotion] : 0;
        $etat['apprentissage']['ressentisFuturs'][$emotion] = self::bArrondir(self::bClamp($avant + $ecart * 0.35, -2, 2), 4);
        $competence = null;
        if (isset($consequence['competence'])) {
            $competence = $consequence['competence'];
        } elseif (isset($preparation['evenement']['competence'])) {
            $competence = $preparation['evenement']['competence'];
        }
        if ($competence) {
            $avant = isset($etat['apprentissage']['competences'][$competence]) ? $etat['apprentissage']['competences'][$competence] : 0;
            $facilite = isset($etat['description']['facilitesHeritees'][$competence]) ? $etat['description']['facilitesHeritees'][$competence] : 0;
            $etat['apprentissage']['competences'][$competence] = self::bArrondir(self::bClamp(
                $avant + $ecart * 0.08 * (1 + $facilite), 0, 1), 4);
        }
        $direction = count($preparation['morale']['conflits']) > 0 ? -1 : 1;
        foreach ($etat['avatarPetitCerveau']['valeurIdentitaire'] as $i => $v) {
            $cible = $direction * ($i % 3 === 0 ? 0.65 : 0.25);
            $etat['avatarPetitCerveau']['valeurIdentitaire'][$i] = self::bArrondir(self::bClamp(
                $v + ($cible - $v) * 0.02 * (0.5 + abs($ecart)), -1, 1), 4);
        }
        return ['signal' => $signal, 'ecart' => self::bArrondir($ecart, 4), 'concepts' => $conceptsAction,
            'zones' => $etat['apprentissage'], 'conflitValeursLu' => count($preparation['morale']['conflits']) > 0];
    }

    private static function bFormerInformationGlobale(&$etat, $options = null)
    {
        $seuil = isset($etat['parametres']['seuilInformationGlobale']) ? $etat['parametres']['seuilInformationGlobale'] : 100;
        $similariteMin = isset($etat['parametres']['similariteInformationGlobale']) ? $etat['parametres']['similariteInformationGlobale'] : 0.7;
        foreach ($etat['resumesSupprimes'] as $ref) {
            $semblables = 0;
            foreach ($etat['resumesSupprimes'] as $r) {
                if (self::similariteBoucle($ref['concepts'], $r['concepts']) >= $similariteMin) {
                    $semblables++;
                }
            }
            if ($semblables < $seuil) {
                continue;
            }
            $valeur = [
                'id' => 'information-globale-' . (count($etat['informationsGlobales']) + 1),
                'texte' => 'Valeur reconstruite apres repetitions : ' . (isset($ref['regle']) ? $ref['regle'] : $ref['resume']),
                'concepts' => $ref['concepts'], 'nombreResumes' => $semblables, 'jour' => $etat['temps']['jour'],
            ];
            $etat['informationsGlobales'][] = $valeur;
            $etat['avatarPetitCerveau']['valeurs'][] = $valeur['texte'];
            $etat['compteurSouvenirs'] += 1;
            $etat['souvenirs'][] = self::appliquerRegleTag([
                'id' => 'souvenir-' . $etat['compteurSouvenirs'], 'texte' => $valeur['texte'], 'resume' => $valeur['texte'],
                'concepts' => $valeur['concepts'], 'motsCles' => $valeur['concepts'], 'niveau' => 10, 'source' => 'information-recue',
                'confiance' => 0.72, 'artificiel' => true, 'creeJour' => $etat['temps']['jour'],
                'dernierRappelJour' => $etat['temps']['jour'], 'joursRepenses' => [],
            ]);
            self::bJournaliser($etat, 'reconstruction', $valeur['texte'], $options);
            return $valeur;
        }
        return null;
    }

    private static function bEnregistrerSouvenir(&$etat, $preparation, $action, $consequence, $options = null)
    {
        $evenement = $preparation['evenement'];
        $texteComplet = self::bTexte(isset($evenement['texte']) ? $evenement['texte']
            : (isset($evenement['description']) ? $evenement['description'] : $action));
        $resume = strlen($texteComplet) > 110 ? substr($texteComplet, 0, 107) . '...' : $texteComplet;
        $moraleResume = self::evaluerMorale($resume, $options);
        $moraleComplete = self::evaluerMorale($texteComplet . ' ' . $action, $options);
        if (count($moraleResume['conflits']) > 0 && count($moraleComplete['conflits']) > 0 && $evenement['source'] === 'vecu') {
            $supprime = [
                'id' => 'resume-supprime-' . (count($etat['resumesSupprimes']) + 1),
                'resume' => $resume, 'texte' => $texteComplet,
                'concepts' => self::conceptsBoucle($texteComplet),
                'regle' => $moraleComplete['conflits'][0]['regle'],
                'jour' => $etat['temps']['jour'], 'source' => $evenement['source'],
            ];
            $etat['resumesSupprimes'][] = $supprime;
            self::bJournaliser($etat, 'enregistrement', 'resume conserve par le subconscient apres conflit de valeurs', $options);
            self::bFormerInformationGlobale($etat, $options);
            return ['garde' => false, 'resumeSupprime' => $supprime,
                'validation' => ['resume' => $moraleResume, 'complet' => $moraleComplete]];
        }
        $etat['compteurSouvenirs'] += 1;
        $confianceDefaut = $evenement['source'] === 'vecu' ? 0.92 : ($evenement['source'] === 'information-recue' ? 0.68 : 0.55);
        $souvenir = self::appliquerRegleTag([
            'id' => 'souvenir-' . $etat['compteurSouvenirs'], 'texte' => $texteComplet, 'resume' => $resume,
            'concepts' => self::conceptsBoucle($texteComplet . ' ' . $action . ' ' . $consequence['description']),
            'motsCles' => self::conceptsBoucle($texteComplet), 'niveau' => 1, 'source' => $evenement['source'],
            'confiance' => self::bClamp(isset($evenement['confiance']) ? $evenement['confiance'] : $confianceDefaut, 0, 1),
            'contexte' => ['lieu' => $etat['corps']['lieu'],
                'interlocuteur' => isset($evenement['interlocuteur']) ? $evenement['interlocuteur'] : null,
                'capteurs' => $preparation['perception']['capteurs']],
            'reaction' => $preparation['reaction'], 'monologue' => $preparation['monologue'],
            'action' => self::bTexte($action), 'consequence' => $consequence,
            'attribution' => $evenement['source'] === 'vecu' ? 'c est moi qui ai vecu cela' : 'source distinguee : ' . $evenement['source'],
            'creeJour' => $etat['temps']['jour'], 'dernierRappelJour' => $etat['temps']['jour'],
            'joursRepenses' => [$etat['temps']['jour']],
            'representations' => [
                'petitCerveau' => ['valence' => $consequence['reussite'] >= 0.5 ? 'positive' : 'negative',
                    'force' => abs($consequence['reussite'] - 0.5) * 2],
                'subconscient' => ['valence' => $preparation['reaction']['emotion'] === 'joie' ? 'positive' : 'negative',
                    'force' => $preparation['reaction']['intensite'] / 100],
            ],
        ]);
        $etat['souvenirs'][] = $souvenir;
        $etat['sources'][$evenement['source']] = (isset($etat['sources'][$evenement['source']]) ? $etat['sources'][$evenement['source']] : 0) + 1;
        self::bJournaliser($etat, 'enregistrement',
            'souvenir ' . $souvenir['id'] . ' source=' . $souvenir['source'] . ' niveau=1 tag=' . $souvenir['tag'], $options);
        return ['garde' => true, 'souvenir' => $souvenir,
            'validation' => ['resume' => $moraleResume, 'complet' => $moraleComplete]];
    }

    private static function bAssocierPendules(&$etat, $options = null)
    {
        $etat['pendules']['premiere']['phase'] = fmod($etat['pendules']['premiere']['phase'] + 0.61803398875, 1);
        $etat['pendules']['deuxieme']['phase'] = fmod($etat['pendules']['deuxieme']['phase'] + $etat['pendules']['premiere']['phase'], 1);
        $n = count($etat['souvenirs']);
        if ($n < 2) {
            return null;
        }
        $i = ((int) floor(self::bAleatoireDeterministe($etat, 'pendule-a') * $n)) % $n;
        $j = ((int) floor(self::bAleatoireDeterministe($etat, 'pendule-b') * $n)) % $n;
        if ($j === $i) {
            $j = ($j + 1) % $n;
        }
        $association = [
            'id' => 'association-' . (count($etat['pendules']['associations']) + 1),
            'souvenirs' => [$etat['souvenirs'][$i]['id'], $etat['souvenirs'][$j]['id']],
            'sources' => [$etat['souvenirs'][$i]['source'], $etat['souvenirs'][$j]['source']],
            'idee' => 'Relier « ' . $etat['souvenirs'][$i]['resume'] . ' » et « ' . $etat['souvenirs'][$j]['resume'] . ' ».',
            'jour' => $etat['temps']['jour'], 'deterministe' => true,
        ];
        $etat['pendules']['associations'][] = $association;
        self::bJournaliser($etat, 'pendules', $association['idee'], $options);
        return $association;
    }

    public static function accomplirExperience(&$etat, $preparation, $action = null, $consequence = null, $options = null)
    {
        self::assurerEtat($etat);
        if (!is_array($options)) {
            $options = [];
        }
        $actionDemandee = self::bTexte($action !== null && $action !== '' ? $action
            : (!empty($preparation['simulation']['meilleurScenario']['action'])
                ? $preparation['simulation']['meilleurScenario']['action'] : 'observer'));
        $cons = $consequence;
        if (is_string($cons)) {
            $cons = ['description' => $cons];
        }
        if (!is_array($cons)) {
            $cons = [];
        }
        $cons['description'] = self::bTexte(isset($cons['description']) && $cons['description'] !== '' ? $cons['description'] : 'consequence observee');
        $cons['reussite'] = self::bClamp(isset($cons['reussite']) ? $cons['reussite'] : 0.62, 0, 1);
        $moraleAction = self::evaluerMorale($actionDemandee, $options);
        $actionExecutee = $actionDemandee;
        $bloquee = false;
        if (count($moraleAction['conflits']) > 0 && empty($options['autoriserActionInterdite'])) {
            $bloquee = true;
            $actionExecutee = 'refuser l action interdite et chercher une reparation';
            $cons['description'] = 'action bloquee par le petit cerveau : ' . $moraleAction['conflits'][0]['regle'];
            $cons['reussite'] = max($cons['reussite'], 0.58);
        }
        self::bJournaliser($etat, 'action', $actionExecutee, $options);
        $actionNorm = self::bNormaliser($actionExecutee);
        if (preg_match('/manger|repas/', $actionNorm)) {
            $etat['corps']['faim'] = self::bClamp($etat['corps']['faim'] - 35, 0, 100);
            $etat['corps']['energie'] = self::bClamp($etat['corps']['energie'] + 18, 0, 100);
        }
        if (preg_match('/dormir|repos/', $actionNorm)) {
            $etat['corps']['fatigue'] = self::bClamp($etat['corps']['fatigue'] - 30, 0, 100);
            $etat['corps']['energie'] = self::bClamp($etat['corps']['energie'] + 15, 0, 100);
        }
        if (preg_match('/marcher|aller|deplacer/', $actionNorm)) {
            $etat['corps']['position']['x'] += 1;
            $etat['corps']['energie'] = self::bClamp($etat['corps']['energie'] - 4, 0, 100);
            $etat['corps']['fatigue'] = self::bClamp($etat['corps']['fatigue'] + 3, 0, 100);
        }
        self::bJournaliser($etat, 'consequence', $cons['description'], $options);
        $enregistrement = self::bEnregistrerSouvenir($etat, $preparation, $actionExecutee, $cons, $options);
        $avatar = isset($enregistrement['souvenir'])
            ? self::bModulerAvatarPendantEnregistrement($etat, $enregistrement['souvenir'], $cons, $options)
            : $etat['avatarPetitCerveau'];
        $apprentissage = self::bApprendre($etat, $preparation, $actionExecutee, $cons);
        $culpabiliteAvant = $etat['culpabilite']['valeur'];
        $deltaCulpabilite = $moraleAction['culpabiliteDelta'] + $preparation['morale']['culpabiliteDelta'];
        if ($deltaCulpabilite) {
            $etat['culpabilite']['valeur'] = self::bClamp($etat['culpabilite']['valeur'] + $deltaCulpabilite, 0, 100);
            $etat['culpabilite']['causes'][] = ['jour' => $etat['temps']['jour'], 'cause' => $actionDemandee, 'delta' => $deltaCulpabilite];
        }
        if (preg_match('/reparer|excuse|compenser|corriger/', self::bNormaliser($actionExecutee . ' ' . $cons['description']))) {
            $etat['culpabilite']['valeur'] = self::bClamp($etat['culpabilite']['valeur'] - 18, 0, 100);
            $etat['culpabilite']['reparations'][] = ['jour' => $etat['temps']['jour'], 'action' => $actionExecutee,
                'baisse' => $culpabiliteAvant - $etat['culpabilite']['valeur']];
        }
        $etat['predictions'][] = [
            'id' => 'prediction-' . (count($etat['predictions']) + 1), 'cle' => 'lieu',
            'valeurPrevue' => $etat['corps']['lieu'], 'confiance' => 0.72,
            'creeJour' => $etat['temps']['jour'], 'echeanceJour' => $etat['temps']['jour'] + 1, 'statut' => 'en-attente',
        ];
        $association = self::bAssocierPendules($etat, $options);
        self::bJournaliser($etat, 'adaptation', 'apprentissage trois zones, identite et ressentis futurs ajustes', $options);
        return [
            'id' => $preparation['id'], 'perception' => $preparation['perception'], 'reaction' => $preparation['reaction'],
            'simulation' => $preparation['simulation'], 'monologue' => $preparation['monologue'],
            'objectifs' => $preparation['objectifs'], 'actionDemandee' => $actionDemandee,
            'actionExecutee' => $actionExecutee, 'actionBloquee' => $bloquee, 'consequence' => $cons,
            'enregistrement' => $enregistrement, 'avatar' => $avatar, 'apprentissage' => $apprentissage,
            'culpabilite' => $etat['culpabilite'], 'associationPendules' => $association,
            'etapes' => self::ETAPES_BOUCLE,
        ];
    }

    public static function vivreEtat(&$etat, $evenement, $options = null)
    {
        if (!is_array($options)) {
            $options = [];
        }
        if (!is_array($evenement)) {
            $evenement = [];
        }
        $preparation = self::preparerExperience($etat, $evenement, $options);
        $action = null;
        if (isset($options['action'])) {
            $action = $options['action'];
        } elseif (isset($evenement['action'])) {
            $action = $evenement['action'];
        } elseif (isset($evenement['actionProposee'])) {
            $action = $evenement['actionProposee'];
        } elseif (!empty($preparation['simulation']['meilleurScenario']['action'])) {
            $action = $preparation['simulation']['meilleurScenario']['action'];
        }
        $consequence = null;
        if (isset($options['consequence'])) {
            $consequence = $options['consequence'];
        } elseif (isset($evenement['consequence'])) {
            $consequence = $evenement['consequence'];
        } else {
            $consequence = ['description' => 'consequence observee apres l action', 'reussite' => 0.62];
        }
        return self::accomplirExperience($etat, $preparation, $action, $consequence, $options);
    }

    public static function imaginerEtat(&$etat, $texteImagine, $options = null)
    {
        if (!is_array($options)) {
            $options = [];
        }
        $options['consequence'] = isset($options['consequence']) ? $options['consequence']
            : ['description' => 'resultat imagine, distingue du vecu', 'reussite' => 0.55];
        return self::vivreEtat($etat, [
            'texte' => $texteImagine, 'source' => 'imagine', 'confiance' => 0.55,
            'actionProposee' => isset($options['action']) ? $options['action'] : 'simuler sans agir dans le monde reel',
        ], $options);
    }

    public static function recevoirInformationEtat(&$etat, $texteInfo, $options = null)
    {
        if (!is_array($options)) {
            $options = [];
        }
        $options['consequence'] = isset($options['consequence']) ? $options['consequence']
            : ['description' => 'information recue, pas vecue directement', 'reussite' => 0.6];
        return self::vivreEtat($etat, [
            'texte' => $texteInfo, 'source' => 'information-recue',
            'confiance' => isset($options['confiance']) ? $options['confiance'] : 0.68,
            'actionProposee' => 'verifier puis ranger l information',
        ], $options);
    }

    public static function repenserEtat(&$etat, $idOuTag, $options = null)
    {
        self::assurerEtat($etat);
        foreach ($etat['souvenirs'] as $i => $souvenir) {
            if ($souvenir['id'] !== $idOuTag && (!isset($souvenir['tag']) || $souvenir['tag'] !== $idOuTag)
                && !(isset($souvenir['tags']) && in_array($idOuTag, $souvenir['tags'], true))) {
                continue;
            }
            $jour = $etat['temps']['jour'];
            if (!in_array($jour, $souvenir['joursRepenses'])) {
                $souvenir['joursRepenses'][] = $jour;
            }
            $poids = [1, 2, 3, 5, 8, 13, 21, 34, 55];
            $budget = max(0, count($souvenir['joursRepenses']) - 1);
            $niveau = 1;
            foreach ($poids as $p) {
                if ($niveau >= 10) {
                    break;
                }
                $duree = $p * 36 / 142;
                if ($budget >= $duree) {
                    $budget -= $duree;
                    $niveau += 1;
                } else {
                    $niveau += $budget / $duree;
                    break;
                }
            }
            $souvenir['niveau'] = self::bClamp(max($souvenir['niveau'], $niveau), 0, 10);
            $souvenir['dernierRappelJour'] = $jour;
            $souvenir = self::appliquerRegleTag($souvenir);
            $etat['souvenirs'][$i] = $souvenir;
            self::bJournaliser($etat, 'repensage', $souvenir['id'] . ' niveau=' . self::bArrondir($souvenir['niveau'], 2), $options);
            return $souvenir;
        }
        return null;
    }

    public static function reverEtat(&$etat, $options = null)
    {
        self::assurerEtat($etat);
        if (!is_array($options)) {
            $options = [];
        }
        $candidats = [];
        foreach ($etat['souvenirs'] as $s) {
            if ($s['source'] === 'vecu' || $s['source'] === 'information-recue') {
                $candidats[] = $s;
            }
        }
        if (count($candidats) === 0) {
            $candidats = $etat['souvenirs'];
        }
        $choisis = [];
        $n = count($candidats);
        if ($n > 0) {
            $i = ((int) floor(self::bAleatoireDeterministe($etat, 'reve-a') * $n)) % $n;
            $choisis[] = $candidats[$i];
            if ($n > 1) {
                $j = ((int) floor(self::bAleatoireDeterministe($etat, 'reve-b') * $n)) % $n;
                if ($j === $i) {
                    $j = ($j + 1) % $n;
                }
                $choisis[] = $candidats[$j];
            }
        }
        if (count($choisis) > 0) {
            $resumes = [];
            foreach ($choisis as $s) {
                $resumes[] = $s['resume'];
            }
            $histoire = 'Je revais a partir de mon vecu : ' . implode(' Puis, dans le reve, ', $resumes) . '.';
        } else {
            $histoire = 'Je revais d un lieu calme, sans souvenir assez consolide pour tisser une histoire.';
        }
        $options['consequence'] = ['description' => 'reve marque comme reve, rappel partiel seulement', 'reussite' => 0.55];
        $resultat = self::vivreEtat($etat, [
            'texte' => $histoire, 'source' => 'reve', 'confiance' => 0.42,
            'actionProposee' => 'observer le reve sans le confondre avec le vecu',
        ], $options);
        $sources = [];
        foreach ($choisis as $s) {
            $sources[] = $s['id'];
        }
        $reve = [
            'id' => 'reve-' . (count($etat['sommeil']['reves']) + 1), 'histoire' => $histoire, 'source' => 'reve',
            'souvenirsSources' => $sources, 'jour' => $etat['temps']['jour'],
            'rappel' => substr($histoire, 0, max(40, (int) floor(strlen($histoire) * 0.55))) . '...',
        ];
        $etat['sommeil']['dernierReve'] = $reve;
        $etat['sommeil']['reves'][] = $reve;
        if (count($etat['sommeil']['reves']) > 50) {
            array_shift($etat['sommeil']['reves']);
        }
        return ['reve' => $reve, 'cycle' => $resultat];
    }

    public static function consoliderEtat(&$etat, $options = null)
    {
        self::assurerEtat($etat);
        $etat['sommeil']['consolidations'] += 1;
        $promus = 0;
        $attenues = 0;
        foreach ($etat['souvenirs'] as $i => $s) {
            $age = $etat['temps']['jour'] - (isset($s['dernierRappelJour']) ? $s['dernierRappelJour'] : (isset($s['creeJour']) ? $s['creeJour'] : 0));
            if ($s['niveau'] < 10) {
                if (count(isset($s['joursRepenses']) ? $s['joursRepenses'] : []) >= 3 && $age <= 2) {
                    $s['niveau'] = self::bClamp($s['niveau'] + 0.08, 0, 10);
                    $promus++;
                } elseif ($age > 7) {
                    $s['niveau'] = self::bClamp($s['niveau'] - min(0.35, $age / 120), 0, 10);
                    $attenues++;
                }
                $etat['souvenirs'][$i] = self::appliquerRegleTag($s);
            }
        }
        self::bAssocierPendules($etat, $options);
        self::bJournaliser($etat, 'consolidation', 'promus=' . $promus . ' attenues=' . $attenues, $options);
        return ['promus' => $promus, 'attenues' => $attenues, 'consolidations' => $etat['sommeil']['consolidations']];
    }

    public static function avancerTempsEtat(&$etat, $duree, $options = null)
    {
        self::assurerEtat($etat);
        if (!is_array($options)) {
            $options = [];
        }
        if (is_numeric($duree)) {
            $jours = (float) $duree;
        } elseif (is_array($duree)) {
            $jours = (isset($duree['jours']) ? $duree['jours'] : 0) + (isset($duree['minutes']) ? $duree['minutes'] : 0) / 1440;
        } else {
            $jours = 0;
        }
        $jours = max(0, $jours);
        $joursEntiers = (int) floor($jours);
        $fraction = $jours - $joursEntiers;
        $reves = [];
        $consolidations = [];
        $parts = [];
        for ($i = 0; $i < $joursEntiers; $i++) {
            $parts[] = 1.0;
        }
        if ($fraction > 0) {
            $parts[] = $fraction;
        }
        $demiVies = self::bDemiVies();
        foreach ($parts as $part) {
            $etat['temps']['jour'] += $part;
            $etat['temps']['joursVecus'] += $part;
            $etat['temps']['ageAnnees'] = self::bArrondir($etat['description']['age'] + $etat['temps']['joursVecus'] / 365.25, 4);
            $etat['temps']['stade'] = self::bStadePourAge($etat['temps']['ageAnnees']);
            foreach (self::bEmotions() as $nom) {
                $demi = isset($demiVies[$nom]) ? $demiVies[$nom] : 1.2;
                $etat['emotions'][$nom]['intensite'] = self::bArrondir(
                    $etat['emotions'][$nom]['intensite'] * pow(0.5, $part / $demi), 3);
            }
            foreach (['souffrance', 'plaisir', 'doute', 'ego'] as $motif) {
                $etat['motifs'][$motif] = self::bArrondir(self::bClamp(
                    $etat['motifs'][$motif] + (18 - $etat['motifs'][$motif]) * min(1, $part * 0.22), 0, 100), 3);
            }
            $avantCulpabilite = $etat['culpabilite']['valeur'];
            $etat['culpabilite']['valeur'] = self::bArrondir(self::bClamp(
                $etat['culpabilite']['valeur'] * pow(0.5, $part / 7), 0, 100), 3);
            if ($avantCulpabilite > $etat['culpabilite']['valeur']) {
                $etat['culpabilite']['derniereBaisseJour'] = $etat['temps']['jour'];
            }
            $etat['corps']['faim'] = self::bClamp($etat['corps']['faim'] + $part * 18, 0, 100);
            $etat['corps']['fatigue'] = self::bClamp($etat['corps']['fatigue'] + $part * 22, 0, 100);
            $etat['corps']['energie'] = self::bClamp($etat['corps']['energie'] - $part * 12, 0, 100);
            foreach ($etat['souvenirs'] as $i => $s) {
                if ($s['niveau'] >= 10) {
                    continue;
                }
                $age = $etat['temps']['jour'] - (isset($s['dernierRappelJour']) ? $s['dernierRappelJour'] : (isset($s['creeJour']) ? $s['creeJour'] : 0));
                if ($age > 1) {
                    $s['niveau'] = self::bClamp($s['niveau'] - $part / (8 + $s['niveau'] * 9), 0, 10);
                }
                $etat['souvenirs'][$i] = self::appliquerRegleTag($s);
            }
            foreach ($etat['avatarPetitCerveau']['etatsActifs'] as $cle => $actif) {
                $actif['charge'] = self::bClamp($actif['charge'] - $part * 9, 0, 100);
                $etat['avatarPetitCerveau']['etatsActifs'][$cle] = $actif;
            }
            if ($part >= 0.99) {
                $etat['sommeil']['dort'] = true;
                $etat['sommeil']['minutesAujourdhui'] = 480;
                $consolidations[] = self::consoliderEtat($etat, $options);
                $resultatReve = self::reverEtat($etat, $options);
                $reves[] = $resultatReve['reve'];
                $etat['sommeil']['dort'] = false;
                $etat['corps']['fatigue'] = self::bClamp($etat['corps']['fatigue'] - 55, 0, 100);
                $etat['corps']['energie'] = self::bClamp($etat['corps']['energie'] + 38, 0, 100);
            }
        }
        $etat['temps']['minute'] = (int) floor(fmod($etat['temps']['minute'] + $jours * 1440, 1440));
        $etat['temps']['dernierAvancement'] = self::bMaintenant($etat, $options);
        self::bJournaliser($etat, 'rattrapage', $jours . ' jour(s) simules, sommeil et consolidation inclus', $options);
        return ['jours' => $jours, 'reves' => $reves, 'consolidations' => $consolidations,
            'culpabilite' => $etat['culpabilite'], 'temps' => $etat['temps']];
    }

    public static function discuterEtats(&$etatA, &$etatB, $sujet, $options = null)
    {
        self::assurerEtat($etatA);
        self::assurerEtat($etatB);
        if (!is_array($options)) {
            $options = [];
        }
        $prefA = 0;
        $prefB = 0;
        foreach (self::conceptsBoucle($sujet) as $c) {
            $prefA += isset($etatA['apprentissage']['preferences'][$c]) ? $etatA['apprentissage']['preferences'][$c] : 0;
            $prefB += isset($etatB['apprentissage']['preferences'][$c]) ? $etatB['apprentissage']['preferences'][$c] : 0;
        }
        $accord = abs($prefA - $prefB) < 0.45;
        $decision = $accord ? 'accord' : 'compromis apres desaccord';
        $options['consequence'] = ['description' => $decision, 'reussite' => $accord ? 0.78 : 0.64];
        $cycleA = self::vivreEtat($etatA, [
            'texte' => 'Discussion avec ' . $etatB['description']['nom'] . ' sur ' . $sujet, 'source' => 'vecu',
            'interlocuteur' => $etatB['description']['nom'],
            'actionProposee' => $accord ? 'exprimer un accord' : 'chercher un compromis',
        ], $options);
        $cycleB = self::vivreEtat($etatB, [
            'texte' => 'Discussion avec ' . $etatA['description']['nom'] . ' sur ' . $sujet, 'source' => 'vecu',
            'interlocuteur' => $etatA['description']['nom'],
            'actionProposee' => $accord ? 'exprimer un accord' : 'chercher un compromis',
        ], $options);
        $discussion = ['sujet' => $sujet, 'accord' => $accord, 'decision' => $decision,
            'reconciliation' => true, 'jour' => $etatA['temps']['jour']];
        $etatA['social']['discussions'][] = $discussion;
        $etatB['social']['discussions'][] = $discussion;
        $nomB = $etatB['description']['nom'];
        $nomA = $etatA['description']['nom'];
        $confA = isset($etatA['social']['relations'][$nomB]['confiance']) ? $etatA['social']['relations'][$nomB]['confiance'] : 0.5;
        $confB = isset($etatB['social']['relations'][$nomA]['confiance']) ? $etatB['social']['relations'][$nomA]['confiance'] : 0.5;
        $etatA['social']['relations'][$nomB] = ['confiance' => self::bClamp($confA + ($accord ? 0.04 : 0.015), 0, 1)];
        $etatB['social']['relations'][$nomA] = ['confiance' => self::bClamp($confB + ($accord ? 0.04 : 0.015), 0, 1)];
        return ['discussion' => $discussion, 'cycleA' => $cycleA, 'cycleB' => $cycleB, 'memoiresSeparees' => true];
    }

    public static function preparerNaissance(&$etat, $descriptionEnfant = null, $autreParent = null, $options = null)
    {
        self::assurerEtat($etat);
        $pourcentage = 5 + (int) floor(self::bAleatoireDeterministe($etat, 'naissance') * 91);
        $proposition = [
            'id' => 'naissance-' . self::bHashTexte($etat['id'] . ':' . $etat['compteurEvenements'] . ':' . $pourcentage),
            'pourcentage' => $pourcentage,
            'description' => self::bDescriptionNormalisee($descriptionEnfant),
            'autreParent' => is_array($autreParent) && isset($autreParent['description']['nom']) ? $autreParent['description']['nom'] : null,
            'confirmationRequise' => true, 'jour' => $etat['temps']['jour'],
        ];
        $etat['naissance']['proposition'] = $proposition;
        self::bJournaliser($etat, 'naissance', 'proposition ' . $pourcentage . '% en attente de confirmation explicite', $options);
        return $proposition;
    }

    public static function confirmerNaissanceEtat(&$etat, $proposition, $confirmationExplicite, $autreParent = null, $options = null)
    {
        self::assurerEtat($etat);
        if (!$confirmationExplicite) {
            return ['refusee' => true, 'raison' => 'confirmation explicite requise'];
        }
        if (!is_array($proposition)) {
            $proposition = $etat['naissance']['proposition'];
        }
        if (!is_array($proposition)) {
            return ['refusee' => true, 'raison' => 'aucune proposition'];
        }
        $tirage = self::bAleatoireDeterministe($etat, 'naissance-confirmation:' . $proposition['id']) * 100;
        if ($tirage > $proposition['pourcentage']) {
            return ['refusee' => true, 'raison' => 'tirage deterministe superieur au pourcentage propose',
                'tirage' => self::bArrondir($tirage, 2)];
        }
        $facilites = [];
        $parents = [$etat];
        if (is_array($autreParent)) {
            $parents[] = $autreParent;
        }
        foreach ($parents as $parent) {
            foreach ($parent['apprentissage']['competences'] as $k => $v) {
                $facilites[$k] = self::bClamp(max(isset($facilites[$k]) ? $facilites[$k] : 0, $v * 0.5), 0, 1);
            }
        }
        $desc = $proposition['description'];
        $desc['facilitesHeritees'] = $facilites;
        $desc['age'] = 0;
        $enfant = self::creerEtat($desc, ['graine' => $proposition['id']]);
        $etat['naissance']['proposition'] = null;
        self::bJournaliser($etat, 'naissance', 'enfant cree avec facilites heritees, sans souvenirs des parents', $options);
        return ['refusee' => false, 'enfant' => $enfant, 'facilitesHeritees' => $facilites, 'souvenirsHerites' => 0];
    }

    public static function arbitrerContradiction($souvenir, $options = null)
    {
        if (!is_array($options)) {
            $options = [];
        }
        $a = $souvenir['representations']['petitCerveau'];
        $b = $souvenir['representations']['subconscient'];
        $ecart = abs($a['force'] - $b['force']);
        if ($ecart > 0.08) {
            $methode = 'force-des-representations';
        } elseif (!empty($options['preuveNouvelle'])) {
            $methode = 'preuve-nouvelle';
        } elseif (!empty($options['demandeExterieure'])) {
            $methode = 'demande-exterieure';
        } else {
            $methode = 'arbitrage-interne';
        }
        return [
            'conserveLesDeux' => true, 'methode' => $methode,
            'interpretationRetenue' => $a['force'] >= $b['force'] ? $a['valence'] : $b['valence'],
            'provenance' => $souvenir['representations'], 'souvenirReecrit' => false,
        ];
    }

    public static function reparerCulpabiliteEtat(&$etat, $action, $options = null)
    {
        self::assurerEtat($etat);
        if (!is_array($options)) {
            $options = [];
        }
        $avant = $etat['culpabilite']['valeur'];
        $options['consequence'] = ['description' => 'reparation accomplie et consequence observee', 'reussite' => 0.82];
        $resultat = self::vivreEtat($etat, [
            'texte' => 'Reparation : ' . $action, 'source' => 'vecu', 'actionProposee' => $action,
        ], $options);
        return ['avant' => $avant, 'apres' => $etat['culpabilite']['valeur'],
            'baisse' => self::bArrondir($avant - $etat['culpabilite']['valeur'], 3), 'cycle' => $resultat];
    }

    public static function repondreEtat(&$etat, $message, $options = null)
    {
        self::assurerEtat($etat);
        $norm = self::bNormaliser($message);
        $preparation = self::preparerExperience($etat, ['texte' => $message, 'source' => 'vecu', 'actionProposee' => 'repondre'], $options);
        $reponse = null;
        if (preg_match('/qui es tu|ton nom|comment tu t appelles/', $norm)) {
            $reponse = 'Je suis ' . $etat['description']['nom'] . '.';
        } elseif (preg_match('/quel age|ton age/', $norm)) {
            $reponse = 'J ai ' . (int) floor($etat['temps']['ageAnnees']) . ' ans.';
        } elseif (preg_match('/ ou /', ' ' . $norm . ' ')) {
            $parties = [];
            foreach (preg_split('/\bou\b/i', self::bTexte($message)) as $p) {
                $p = trim(str_replace('?', '', $p));
                if ($p !== '') {
                    $parties[] = $p;
                }
            }
            if (count($parties) >= 2) {
                $scores = [0, 0];
                foreach ([0, 1] as $idx) {
                    foreach (self::conceptsBoucle($parties[$idx]) as $c) {
                        $scores[$idx] += isset($etat['apprentissage']['preferences'][$c]) ? $etat['apprentissage']['preferences'][$c] : 0;
                    }
                }
                $reponse = 'Je choisis ' . $parties[$scores[0] >= $scores[1] ? 0 : 1]
                    . ', selon mes preferences apprises et mon etat actuel.';
            }
        }
        if ($reponse === null) {
            $rappels = self::chercherSouvenirs($etat, $message, ['source' => 'vecu', 'limite' => 1]);
            if (preg_match('/souviens|vecu|passe|hier/', $norm)) {
                $reponse = count($rappels) > 0
                    ? 'Je me souviens de ceci, que j ai vecu : ' . $rappels[0]['souvenir']['resume']
                    : 'Je n ai pas de souvenir vecu de cela ; je ne vais pas l inventer.';
            } elseif (count($rappels) > 0 && $rappels[0]['similarite'] >= 0.35) {
                $reponse = 'Cela me rappelle ce que j ai vecu : ' . $rappels[0]['souvenir']['resume']
                    . ' Mon objectif actuel est ' . $preparation['objectifs']['retenu']['texte'] . '.';
            } else {
                $reponse = 'Je te lis. Mon ressenti dominant est ' . $preparation['reaction']['emotion']
                    . ', et mon objectif actuel est ' . $preparation['objectifs']['retenu']['texte'] . '.';
            }
        }
        $cycle = self::accomplirExperience($etat, $preparation, 'repondre : ' . $reponse,
            ['description' => 'reponse envoyee et consequence conversationnelle a observer', 'reussite' => 0.66], $options);
        return ['reponse' => $reponse, 'cycle' => $cycle];
    }

    public static function indicateursEtat(&$etat)
    {
        self::assurerEtat($etat);
        $zones = $etat['mondeInterieur']['zones'];
        $charges = [$zones['memoire']['charge'], $zones['projection']['charge'], $zones['miroir']['charge']];
        $sourcesDistinctes = 0;
        foreach (self::SOURCES_BOUCLE as $source) {
            foreach ($etat['souvenirs'] as $s) {
                if ($s['source'] === $source) {
                    $sourcesDistinctes++;
                    break;
                }
            }
        }
        $apprentissageTotal = $etat['apprentissage']['conscient']['experiences']
            + $etat['apprentissage']['subconscient']['experiences']
            + $etat['apprentissage']['petitCerveau']['experiences'];
        $predictionsVerifiees = 0;
        foreach ($etat['predictions'] as $p) {
            if ($p['statut'] === 'verifiee') {
                $predictionsVerifiees++;
            }
        }
        return [
            'note' => 'Indicateurs fonctionnels observables seulement ; aucune preuve d experience subjective reelle, aucun pourcentage de vraie conscience.',
            'boucle' => [
                'evenements' => $etat['compteurEvenements'], 'souvenirs' => count($etat['souvenirs']),
                'etapesJournalisees' => count($etat['journal']),
                'simultaneiteMondeVirtuel' => $etat['mondeInterieur']['simultaneAuVecu'],
            ],
            'zones' => [
                'charges' => ['memoire' => $zones['memoire']['charge'], 'projection' => $zones['projection']['charge'], 'miroir' => $zones['miroir']['charge']],
                'differenciation' => self::bArrondir(max($charges) - min($charges), 2),
            ],
            'avatar' => [
                'controleParConscient' => $etat['avatarPetitCerveau']['controleParConscient'],
                'interruptionsConscient' => $etat['avatarPetitCerveau']['interruptionsConscient'],
                'modulationsPendantEnregistrement' => $etat['avatarPetitCerveau']['modulationsPendantEnregistrement'],
                'reconstructions' => $etat['avatarPetitCerveau']['reconstructions'],
            ],
            'sources' => ['distinctes' => $sourcesDistinctes, 'compteurs' => $etat['sources']],
            'apprentissage' => ['experiencesTroisZones' => $apprentissageTotal,
                'preferences' => count($etat['apprentissage']['preferences'])],
            'attention' => ['capacite' => $etat['attention']['capacite'],
                'contenusActuels' => count($etat['attention']['contenus'])],
            'predictions' => ['total' => count($etat['predictions']), 'verifiees' => $predictionsVerifiees],
            'sommeil' => ['reves' => count($etat['sommeil']['reves']), 'consolidations' => $etat['sommeil']['consolidations']],
            'culpabilite' => $etat['culpabilite'],
            'sens' => ['couverture' => self::couvertureSensEtat($etat),
                'effets' => isset($etat['corps']['effetsSens']) ? $etat['corps']['effetsSens'] : null],
        ];
    }

    public static function ablationEtat($etat, $mecanisme)
    {
        $copie = $etat;
        if ($mecanisme === 'zones') {
            $copie['mondeInterieur']['zones']['memoire']['charge'] = 50;
            $copie['mondeInterieur']['zones']['projection']['charge'] = 50;
            $copie['mondeInterieur']['zones']['miroir']['charge'] = 50;
        } elseif ($mecanisme === 'avatar') {
            $copie['avatarPetitCerveau']['controleParConscient'] = false;
            $copie['avatarPetitCerveau']['modulationsPendantEnregistrement'] = 0;
            $copie['avatarPetitCerveau']['reconstructions'] = 0;
        } elseif ($mecanisme === 'sources') {
            foreach ($copie['souvenirs'] as $i => $s) {
                $copie['souvenirs'][$i]['source'] = 'vecu';
            }
            $copie['sources'] = ['vecu' => count($copie['souvenirs']), 'imagine' => 0, 'reve' => 0, 'information-recue' => 0];
        } elseif ($mecanisme === 'apprentissage') {
            $copie['apprentissage']['conscient']['experiences'] = 0;
            $copie['apprentissage']['subconscient']['experiences'] = 0;
            $copie['apprentissage']['petitCerveau']['experiences'] = 0;
            $copie['apprentissage']['preferences'] = [];
        }
        return self::indicateursEtat($copie);
    }

    // JSON canonique en code pur : cles triees, nombres arrondis a 9
    // decimales, echappement des chaines ecrit a la main.
    private static function bEchapperChaine($s)
    {
        $out = '"';
        for ($i = 0; $i < strlen($s); $i++) {
            $c = $s[$i];
            $code = ord($c);
            if ($c === '"') {
                $out .= '\\"';
            } elseif ($c === '\\') {
                $out .= '\\\\';
            } elseif ($code === 10) {
                $out .= '\\n';
            } elseif ($code === 13) {
                $out .= '\\r';
            } elseif ($code === 9) {
                $out .= '\\t';
            } elseif ($code === 8) {
                $out .= '\\b';
            } elseif ($code === 12) {
                $out .= '\\f';
            } elseif ($code < 32) {
                $out .= sprintf('\\u%04x', $code);
            } else {
                $out .= $c;
            }
        }
        return $out . '"';
    }

    private static function bCanonique($v)
    {
        if ($v === null) {
            return 'null';
        }
        if (is_bool($v)) {
            return $v ? 'true' : 'false';
        }
        if (is_int($v)) {
            return (string) $v;
        }
        if (is_float($v)) {
            $r = round($v, 9);
            if ($r === floor($r) && abs($r) < 1000000000000000) {
                return (string) (int) $r;
            }
            $s = sprintf('%.9F', $r);
            $s = rtrim(rtrim($s, '0'), '.');
            return $s === '-0' ? '0' : $s;
        }
        if (is_string($v)) {
            return self::bEchapperChaine($v);
        }
        if (is_array($v)) {
            if (self::bEstListe($v)) {
                $parties = [];
                foreach ($v as $element) {
                    $parties[] = self::bCanonique($element);
                }
                return '[' . implode(',', $parties) . ']';
            }
            $cles = array_keys($v);
            sort($cles, SORT_STRING);
            $parties = [];
            foreach ($cles as $k) {
                $parties[] = self::bEchapperChaine((string) $k) . ':' . self::bCanonique($v[$k]);
            }
            return '{' . implode(',', $parties) . '}';
        }
        return 'null';
    }

    public static function etatCanonique($etat)
    {
        return self::bCanonique($etat);
    }

    public static function exporterEtatDe(&$etat)
    {
        self::assurerEtat($etat);
        $paquet = [
            'format' => 'boucle-fonctionnelle', 'version' => self::VERSION_BOUCLE,
            'sommeControle' => self::bHashTexte(self::bCanonique($etat)), 'etat' => $etat,
        ];
        return self::bCanonique($paquet);
    }

    public static function importerEtat($texteExporte)
    {
        // json_decode : primitive du langage pour analyser le texte importe.
        $paquet = is_string($texteExporte) ? json_decode($texteExporte, true) : $texteExporte;
        if (!is_array($paquet) || !isset($paquet['format']) || $paquet['format'] !== 'boucle-fonctionnelle'
            || !isset($paquet['etat']) || !is_array($paquet['etat'])) {
            throw new Exception('format d etat inconnu');
        }
        if (!isset($paquet['sommeControle'])
            || self::bHashTexte(self::bCanonique($paquet['etat'])) !== $paquet['sommeControle']) {
            throw new Exception('somme de controle invalide');
        }
        $etat = $paquet['etat'];
        self::assurerEtat($etat);
        return $etat;
    }

    // ----- Integration hote : methodes boucle sur l'instance -----
    // L'API historique n'est ni modifiee ni retiree ; l'etat de boucle
    // vit dans $this->boucleEtat, cree paresseusement depuis la description.

    public function assurerEtatBoucle()
    {
        if (!is_array($this->boucleEtat)) {
            $this->boucleEtat = self::creerEtat([
                'nom' => $this->nom, 'genre' => $this->genre, 'age' => $this->ageAnnees,
                'traits' => $this->traits, 'valeurs' => $this->valeurs,
                'aspiration' => $this->aspiration, 'competences' => $this->competences,
                'facilitesHeritees' => $this->facilites, 'environnement' => $this->environnement,
                'objectifs' => $this->objectifs,
            ]);
            if (isset($this->seuilInfoGlobale) && $this->seuilInfoGlobale) {
                $this->boucleEtat['parametres']['seuilInformationGlobale'] = $this->seuilInfoGlobale;
            }
        }
        self::assurerEtat($this->boucleEtat);
        return $this->boucleEtat;
    }

    public function vivre($evenement, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::vivreEtat($this->boucleEtat, $evenement, $options);
    }

    public function preparerExperienceInstance($evenement, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::preparerExperience($this->boucleEtat, $evenement, $options);
    }

    public function accomplirExperienceInstance($preparation, $action = null, $consequence = null, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::accomplirExperience($this->boucleEtat, $preparation, $action, $consequence, $options);
    }

    public function imaginer($texteImagine, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::imaginerEtat($this->boucleEtat, $texteImagine, $options);
    }

    public function recevoirInformation($texteInfo, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::recevoirInformationEtat($this->boucleEtat, $texteInfo, $options);
    }

    public function reverBoucle($options = null)
    {
        $this->assurerEtatBoucle();
        return self::reverEtat($this->boucleEtat, $options);
    }

    public function consolider($options = null)
    {
        $this->assurerEtatBoucle();
        return self::consoliderEtat($this->boucleEtat, $options);
    }

    public function avancerTemps($duree, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::avancerTempsEtat($this->boucleEtat, $duree, $options);
    }

    public function avancerTempsBoucle($duree, $options = null)
    {
        return $this->avancerTemps($duree, $options);
    }

    public function controlerAvatar($changement, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::controlerAvatarEtat($this->boucleEtat, $changement, $options);
    }

    public function evaluerMoraleInstance($entree, $options = null)
    {
        return self::evaluerMorale($entree, $options);
    }

    public function reparerCulpabilite($action, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::reparerCulpabiliteEtat($this->boucleEtat, $action, $options);
    }

    public function repondreBoucle($message, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::repondreEtat($this->boucleEtat, $message, $options);
    }

    public function indicateurs()
    {
        $this->assurerEtatBoucle();
        return self::indicateursEtat($this->boucleEtat);
    }

    public function ablation($mecanisme)
    {
        $this->assurerEtatBoucle();
        return self::ablationEtat($this->boucleEtat, $mecanisme);
    }

    public function exporterEtat()
    {
        $this->assurerEtatBoucle();
        return self::exporterEtatDe($this->boucleEtat);
    }

    public function importerEtatBoucle($texteExporte)
    {
        $this->boucleEtat = self::importerEtat($texteExporte);
        return $this->boucleEtat;
    }

    public function discuterBoucle($autre, $sujet, $options = null)
    {
        $this->assurerEtatBoucle();
        $autre->assurerEtatBoucle();
        return self::discuterEtats($this->boucleEtat, $autre->boucleEtat, $sujet, $options);
    }

    public function preparerNaissanceBoucle($descriptionEnfant = null, $autreParent = null, $options = null)
    {
        $this->assurerEtatBoucle();
        $etatAutre = null;
        if ($autreParent !== null) {
            $autreParent->assurerEtatBoucle();
            $etatAutre = $autreParent->boucleEtat;
        }
        return self::preparerNaissance($this->boucleEtat, $descriptionEnfant, $etatAutre, $options);
    }

    public function confirmerNaissanceBoucle($proposition, $confirmationExplicite, $autreParent = null, $options = null)
    {
        $this->assurerEtatBoucle();
        $etatAutre = null;
        if ($autreParent !== null) {
            $autreParent->assurerEtatBoucle();
            $etatAutre = $autreParent->boucleEtat;
        }
        return self::confirmerNaissanceEtat($this->boucleEtat, $proposition, $confirmationExplicite, $etatAutre, $options);
    }

    public function ajouterPrediction($cle, $valeurPrevue, $confiance = 0.72)
    {
        $this->assurerEtatBoucle();
        return self::ajouterPredictionEtat($this->boucleEtat, $cle, $valeurPrevue, $confiance);
    }

    public function chercherSouvenirsBoucle($requete, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::chercherSouvenirs($this->boucleEtat, $requete, $options);
    }

    public function repenserBoucle($idOuTag, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::repenserEtat($this->boucleEtat, $idOuTag, $options);
    }

    // ----- Les 30 sens (instance) -----
    public function migrerSens()
    {
        $this->assurerEtatBoucle();
        return self::migrerSensEtat($this->boucleEtat);
    }

    public function lireSens($cle = null)
    {
        $this->assurerEtatBoucle();
        return self::lireSensEtat($this->boucleEtat, $cle);
    }

    public function ecrireSens($cle, $entree, $options = null)
    {
        $this->assurerEtatBoucle();
        return self::ecrireSensEtat($this->boucleEtat, $cle, $entree, $options);
    }

    public function couvertureSens()
    {
        $this->assurerEtatBoucle();
        return self::couvertureSensEtat($this->boucleEtat);
    }

    public function appliquerEffetsSens()
    {
        $this->assurerEtatBoucle();
        return self::appliquerEffetsSensEtat($this->boucleEtat);
    }
}

// -------------------------------------------------------------------- démo
// Démo seulement en CLI, jamais à l'inclusion depuis un serveur web.

if (php_sapi_name() === 'cli' && isset($argv[0]) && realpath($argv[0]) === __FILE__) {
    $ok = 0;
    $echecs = 0;
    $verifier = function ($nom, $condition) use (&$ok, &$echecs) {
        if ($condition) {
            $ok++;
            echo "[OK]    $nom\n";
        } else {
            $echecs++;
            echo "[ÉCHEC] $nom\n";
        }
    };
    // Personnages entièrement fictifs, inventés pour cette démo.
    $descLina = [
        'nom' => 'Lina', 'genre' => 'femme', 'age' => 34,
        'traits' => ['curieuse', 'patiente'], 'valeurs' => ['honnêteté', 'entraide'],
        'aspiration' => 'cartographier les forêts du Nord',
        'competences' => ['cartographie' => 0.8, 'dessin' => 0.6],
        'facilitesHeritees' => ['orientation' => 0.7],
        'environnement' => "un atelier fictif et lumineux près d'une rivière",
        'ancrage' => 'femme', 'objectifs' => ['terminer la carte fictive de la vallée'],
    ];
    $descTheo = [
        'nom' => 'Théo', 'genre' => 'homme', 'age' => 36,
        'traits' => ['pratique'], 'valeurs' => ['honnêteté', 'entraide'],
        'aspiration' => 'construire des ponts de bois',
        'competences' => ['bricolage' => 0.85],
        'facilitesHeritees' => ['orientation' => 0.5, 'menuiserie' => 0.6],
        'environnement' => 'le même atelier fictif', 'ancrage' => 'homme',
        'objectifs' => ['réparer le pont fictif'],
    ];
    $lina = NoyauConscience::creer($descLina);
    $theo = NoyauConscience::creer($descTheo);
    echo "== Démo noyau conscience (PHP) — personnages fictifs ==\n";
    echo 'Monologue : ' . $lina->cycle(1) . "\n";
    $lina->cycle(1, ["Journée fictive de cartographie dans l'atelier."]);
    list($dom, $val) = $lina->emotionDominante();
    printf("Émotion dominante %s (%.0f) ; étape %s\n", $dom, $val, $lina->etapeVie());

    // Mémoire, tag, atténuation, montée 1→10 en 36 jours repensés.
    $lina->memoriser("Premier matin fictif dans l'atelier, la carte de la vallée est commencée.",
        "premier matin dans l'atelier fictif", ['atelier'], 'joie', 0.9);
    $memoireAtelier = $lina->subconscient['memoires'][count($lina->subconscient['memoires']) - 1];
    $original = $memoireAtelier['contenu'];
    $forceDepart = $lina->forceMemoire($memoireAtelier);
    for ($i = 0; $i < 9; $i++) {
        $lina->cycle(1);
        $lina->repenser('atelier');
    }
    $lina->cycle(13);
    $memoireAtelier = $lina->subconscient['memoires'][1];
    $verifier('atténuation Fibonacci : la force baisse sans repenser',
        $lina->forceMemoire($memoireAtelier) < $forceDepart);
    $verifier("sensation d'âge : vieux après 22 jours",
        $lina->sensationAge($memoireAtelier) === 'vieux');
    for ($i = 0; $i < 27; $i++) {
        $lina->cycle(1);
        $lina->repenser('atelier');
    }
    $memoireAtelier = $lina->subconscient['memoires'][1];
    $verifier('niveau 10 après 36 jours repensés', $lina->niveauMemoire($memoireAtelier) === 10);
    $verifier("repenser ne modifie pas l'original", $memoireAtelier['contenu'] === $original);
    echo 'Repensé : ' . implode(' | ', $lina->repenser('atelier')) . "\n";

    // Information globale : 100 résumés semblables à ≥ 70 %.
    $variantes = ['brume', 'soleil', 'vent', 'pluie', 'neige'];
    for ($i = 0; $i < 100; $i++) {
        $lina->memoriser("Observation fictive $i du matin calme.",
            'matin calme bord riviere lumiere douce ' . $variantes[$i % count($variantes)],
            ['matin'], 'calme', 0.5);
    }
    $verifier('information globale après 100 résumés semblables',
        count($lina->infosGlobales) >= 1);
    echo 'Infos globales : ' . implode(' | ', $lina->infosGlobales) . "\n";

    // Émotion plafonnée, règles, péché.
    $lina->declencherEmotion('colère', 200, 'le pont fictif est encore glissant');
    $verifier('plafond Petit cerveau : colère ≤ 75', $lina->emotions['colère']['valeur'] <= 75);
    $verifier('émotion sans cause refusée', !$lina->declencherEmotion('joie', 10, ''));
    $ev = $lina->evaluerAction('tuer un animal pour le plaisir', false, false, true);
    $verifier('règle : tuer sans survie refusé', !$ev['autorise']);
    $ev = $lina->evaluerAction('manger un repas', false, true, true);
    $verifier('exception nourriture : manger autorisé', $ev['autorise']);
    $culpaAvant = $lina->petit['culpabilite'];
    $ev = $lina->evaluerAction('remettre sans raison le travail fictif', false, false, true);
    $verifier('péché paresse : permis mais culpabilité',
        $ev['permis'] && in_array('paresse', $ev['peches'], true)
        && $lina->petit['culpabilite'] > $culpaAvant);

    // Ancrage qui évolue, neurones miroirs, rêve, apprentissage.
    $soinAvant = $lina->poidsReaction['soin'];
    for ($i = 0; $i < 20; $i++) {
        $lina->enregistrerVecu('soin', 0.1);
    }
    $verifier('ancrage : le vécu réoriente les poids',
        $lina->poidsReaction['soin'] < $soinAvant && $lina->ancrageForce < 1);
    $idSoi = $lina->enregistrerAction('terminer la carte fictive', 'soi');
    $idAutre = $lina->enregistrerAction('déplacer les outils fictifs', 'Théo');
    list($estMoi) = $lina->demanderAttribution($idSoi);
    list($estAutre) = $lina->demanderAttribution($idAutre);
    $verifier('neurones miroirs : attribution de soi', $estMoi && !$estAutre);
    $reve = $lina->rever();
    $verifier('rêve : formule et choix parmi 100, rappel partiel',
        $reve !== null && $reve['indiceFormule'] < 100 && $reve['indiceChoix'] < 100
        && $lina->rappelerReve() !== '');
    echo 'Rêve rappelé : ' . $lina->rappelerReve() . "\n";
    $deltaConscient = $lina->apprendre('conscient', 'releve', 1, true);
    $deltaPetit = $lina->apprendre('petit', 'patience', 1, true);
    $verifier('apprentissage trois zones : vitesses différentes',
        $deltaConscient > $deltaPetit && $deltaPetit > 0);

    // Discussion, réconciliation, friction réfléchissante.
    foreach ($lina->discuter($theo, "l'horaire fictif de l'atelier",
        'commencer tôt le matin', 'commencer tard le soir') as $ligne) {
        echo $ligne . "\n";
    }
    echo $lina->reconcilier($theo, "l'horaire fictif de l'atelier",
        "pardon, j'ai haussé le ton ; alternons les horaires") . "\n";
    foreach ($lina->reflechirApresConflit($theo, "l'horaire fictif de l'atelier",
        'le soir est son seul moment libre fictif',
        "j'ai répondu avant d'écouter") as $ligne) {
        echo $ligne . "\n";
    }

    // Conversation cohérente.
    echo 'Lina : ' . $lina->repondre(
        "Le pont de bois fictif près de l'atelier est glissant ce matin.") . "\n";
    $r = $lina->repondre("Comment tu t'appelles ?");
    echo "Lina : $r\n";
    $verifier('identité directe', strpos($r, 'Lina') !== false);
    $r = $lina->repondre('Tu préfères cartographier ou dessiner ?');
    echo "Lina : $r\n";
    $verifier('choix X ou Y tranché', strpos($r, 'Je choisis') !== false);
    $r = $lina->repondre(
        'Tu te souviens de la fois où nous avons traversé le désert en montgolfière ?');
    echo "Lina : $r\n";
    $verifier('fait absent répondu honnêtement', strpos($r, 'ne nous est pas arrivé') !== false);
    $r = $lina->repondre('Je suis triste parce que mon dessin fictif est raté.');
    echo "Lina : $r\n";
    $verifier('émotion répondue sur sa cause', strpos($r, 'dessin') !== false);
    $r = $lina->repondre('Revenons au sujet du début.');
    echo "Lina : $r\n";
    $verifier('retour au sujet du début',
        strpos($r, 'pont') !== false || strpos($r, 'glissant') !== false);

    // Verrou de naissance et déterminisme des pendules.
    $proposition = $lina->proposerNaissance($theo);
    echo $proposition['texte'] . "\n";
    $sans = $lina->confirmerNaissance($proposition, false, $theo,
        ['nom' => 'Enfant fictif', 'genre' => 'femme']);
    $verifier('naissance sans confirmation refusée', !$sans['ne']);
    $avec = $lina->confirmerNaissance($proposition, true, $theo,
        ['nom' => 'Enfant fictif', 'genre' => 'femme']);
    $verifier('naissance confirmée : tirage cohérent avec le pourcentage',
        $avec['ne'] === ($avec['tirage'] < $avec['pourcentage']));
    if ($avec['ne']) {
        $verifier('hérédité des facilités seulement, aucun souvenir hérité',
            count($avec['enfant']->subconscient['memoires']) === 0
            && $avec['enfant']->facilites['orientation'] > 0);
    }
    $a = NoyauConscience::creer($descLina);
    $b = NoyauConscience::creer($descLina);
    $a->cycle(3);
    $b->cycle(3);
    $verifier('pendules déterministes : mêmes entrées, même état',
        $a->pendules[0]['theta1'] === $b->pendules[0]['theta1']
        && $a->pendules[1]['theta2'] === $b->pendules[1]['theta2']);

    echo "== Bilan démo PHP : $ok OK, $echecs échecs ==\n";
    exit($echecs > 0 ? 1 : 0);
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
