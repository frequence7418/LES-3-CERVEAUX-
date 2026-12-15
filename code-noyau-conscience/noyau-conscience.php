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
 * déterministes, mémoire à niveaux 0-10 avec tags, 26 émotions graduelles,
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
 * différentes, les 26 émotions graduelles avec causes réelles, retombée et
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
        'soulagement',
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
