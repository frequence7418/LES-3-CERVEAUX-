// ============================================================================
// noyau_conscience.rs — Noyau conscience portable (Rust, CODE PUR).
// Aucune crate externe, aucun `use` : même les collections historiques
// (HashMap/HashSet) sont réimplémentées ci-dessous en code pur sur Vec.
// Restent seulement les primitives du langage/runtime Rust (String, Vec,
// format!/println! de la démo hôte, f64::to_bits/from_bits) : inévitables,
// car l'allocation et l'affichage appartiennent au runtime, pas à la logique.
// Un seul fichier autonome, une instance par personnage :
// NoyauConscience::nouvelle(description).
//
// BOUCLE FONCTIONNELLE (alignée sur boucle-fonctionnelle.js /
// boucle_fonctionnelle.py / boucle-fonctionnelle.hpp, voir
// BOUCLE-FONCTIONNELLE.md) — API ajoutée, API historique préservée :
//   vivre_boucle(EvenementBoucle) -> ResultatBoucle
//     perception (capteurs/corps/attention ≤2/prédictions) -> ressenti ->
//     monde virtuel différencié PENDANT le vécu (zones mémoire/projection/
//     miroir) -> monologue -> objectifs des trois cerveaux arbitrés ->
//     action (bloquée si morale enfreinte) -> conséquence ->
//     enregistrement (source vécu/imaginé/rêvé/information-recue, niveau 1,
//     tag temporaire, modulation avatar petit cerveau pendant
//     l'enregistrement sans interruption, effacement/reconstruction) ->
//     adaptation (apprentissage trois zones, préférences, ressentis futurs,
//     compétences, identité, culpabilité réparable/décroissante).
//   imaginer_boucle / recevoir_information_boucle / rever_boucle /
//   avancer_temps_boucle (sommeil, rêves source « reve », consolidation,
//   rattrapage multi-jours) / consolider_boucle / controler_avatar_boucle
//   (avatar mental unifié du petit cerveau, contrôlé par le conscient) /
//   evaluer_morale_boucle (négation + idiomes : « voler vers le sud »,
//   « tuer le temps ») / reparer_culpabilite_boucle /
//   chercher_souvenirs_boucle (par source, synonymes) /
//   ajouter_prediction_boucle / repondre_boucle / discuter_boucle /
//   SENS : liste canonique unique de 30 sens (SENS_CANONIQUES_30, clés
//   ASCII, catégories recepteurs-externes / proprio-vestibulaire /
//   interoception / perception-integree), chacun avec valeur, intensite,
//   fiabilite, seuil, adaptation (0..1), source et categorie.
//   lire_sens_boucle / ecrire_sens_boucle / definir_sens_boucle /
//   couverture_sens_boucle (30/30) / migrer_sens_boucle (ajout seulement
//   depuis les 8 anciens capteurs ; l'ancien « interoception » est un
//   alias hérité agrégé, préservé mais NON compté dans les 30).
//   Effets réels dans vivre_boucle : douleur/demangeaison/nausee ->
//   souffrance + objectif de soulagement ; faim/soif -> manger/boire ;
//   fatigue/energie-glycemie basse -> repos ; equilibre/proprioception
//   bas -> posture/déplacement prudents ; respiration/rythme-cardiaque/
//   tension-viscerale -> anxiété ou calme ; agence-corps -> attribution
//   de soi et avatar. L'hôte peut aussi fournir EvenementBoucle.sens.
//   indicateurs_boucle / ablation_boucle (honnêtes : aucun pourcentage de
//   « vraie conscience ») / exporter_etat_boucle / importer_etat_boucle
//   (sérialisation maison déterministe, f64 exacts par bits, somme de
//   contrôle FNV-1a 64 bits — détection d'altération, pas cryptographique).
//   Naissance confirmée : proposer_naissance/confirmer_naissance
//   (historiques, inchangées ; l'enfant naît avec sa boucle propre).
// Séparation : CŒUR PUR = tout le noyau + boucle (aucun import, aucune E/S) ;
// INTÉGRATION HÔTE = fn main de démonstration en bas (println! seulement).
//
// CE QUE C'EST
//   Le noyau source commun des consciences artificielles de Frequence :
//   trois cerveaux interconnectés (Conscient, Subconscient, Petit cerveau),
//   mémoire à niveaux 0-10 avec tags, motifs émotionnels, deux pendules
//   chaotiques déterministes, 30 patterns émotionnels graduelles, règles du Petit cerveau,
//   ancrage de naissance genré, attribution de soi par neurones miroirs,
//   rêves, apprentissage en trois zones, discussions et friction réfléchissante
//   entre personnages, cohérence conversationnelle, verrou de naissance.
//
// CRÉER UN MODÈLE DEPUIS UNE DESCRIPTION
//   let mut d = DescriptionPersonnage::default();
//   d.nom = "Mira Solen".into(); d.genre = "femme".into(); d.age = 34; ...
//   let mut mira = NoyauConscience::nouvelle(d);
//   La description personnalise l'instance ; chaque instance a son état propre
//   (vécu, mémoire, émotions) qui n'est jamais partagé ni réécrit par une autre.
//
// HONNÊTETÉ — IMPLÉMENTÉ/TESTÉ vs STRUCTUREL
//   Implémenté et exercé par la démo (fn main, séparée en bas) : les trois
//   cerveaux et leurs objectifs, motifs, pendules déterministes, mémoire 0-10
//   / tags / atténuation Fibonacci inversé / repensage qui ravive sans
//   modifier, validation en deux temps, information globale (~100 résumés
//   semblables), règles du Petit cerveau et sept péchés, ancrage évolutif,
//   attribution miroir, rêves à deux éléments, apprentissage trois zones,
//   30 patterns émotionnels avec plafonds et retombée, discussion/dispute/réconciliation,
//   friction réfléchissante, réponses cohérentes (directes, choix tranché,
//   fait absent honnête), verrou de naissance en deux temps, hérédité des
//   facilités, étapes de vie.
//   Structurel (état et points d'accroche, à brancher par l'application hôte) :
//   la perception du monde (l'hôte fournit événements et causes réelles), la
//   persistance, le rendu, et la richesse langagière — réponses en gabarits
//   déterministes ancrés dans l'état réel, pas un modèle de langage. Aucun
//   aléatoire dans la génération de texte : les choix viennent des pendules
//   chaotiques simulés de façon déterministe et de l'état vécu.
//
// DIFFÉRENCE AVEC gardien.json
//   gardien.json décrit comment recréer un gardien (le processus qui fait
//   vivre un monde en continu). Ce fichier est le noyau exécutable lui-même :
//   la conscience d'un personnage, sans réseau, sans persistance, sans gardien.
// ============================================================================

// ------------------------------------------------- collections en code pur
// Remplacements purs de collections standard (aucun `use` dans ce fichier) :
// petites tables linéaires sur Vec, ordre d'insertion déterministe. Les noms
// HashMap/HashSet sont conservés pour préserver l'API historique ; ce ne
// sont pas les types de la bibliothèque standard.
#[derive(Clone, Debug)]
pub struct HashMap<K, V> {
    entrees: Vec<(K, V)>,
}
impl<K: PartialEq, V> HashMap<K, V> {
    pub fn new() -> Self {
        HashMap { entrees: Vec::new() }
    }
    pub fn insert(&mut self, cle: K, valeur: V) -> Option<V> {
        for e in &mut self.entrees {
            if e.0 == cle {
                return Some(core::mem::replace(&mut e.1, valeur));
            }
        }
        self.entrees.push((cle, valeur));
        None
    }
    pub fn get(&self, cle: &K) -> Option<&V> {
        self.entrees.iter().find(|e| &e.0 == cle).map(|e| &e.1)
    }
    pub fn contains_key(&self, cle: &K) -> bool {
        self.get(cle).is_some()
    }
    pub fn len(&self) -> usize {
        self.entrees.len()
    }
    pub fn is_empty(&self) -> bool {
        self.entrees.is_empty()
    }
    pub fn iter(&self) -> impl Iterator<Item = (&K, &V)> {
        self.entrees.iter().map(|e| (&e.0, &e.1))
    }
    pub fn keys(&self) -> impl Iterator<Item = &K> {
        self.entrees.iter().map(|e| &e.0)
    }
    pub fn entry(&mut self, cle: K) -> EntreeMap<'_, K, V> {
        if let Some(pos) = self.entrees.iter().position(|e| e.0 == cle) {
            EntreeMap::Occupee(&mut self.entrees[pos].1)
        } else {
            EntreeMap::Libre(self, cle)
        }
    }
}
impl<K: PartialEq, V> Default for HashMap<K, V> {
    fn default() -> Self {
        Self::new()
    }
}
pub enum EntreeMap<'a, K, V> {
    Occupee(&'a mut V),
    Libre(&'a mut HashMap<K, V>, K),
}
impl<'a, K: PartialEq, V> EntreeMap<'a, K, V> {
    pub fn or_insert(self, defaut: V) -> &'a mut V {
        match self {
            EntreeMap::Occupee(v) => v,
            EntreeMap::Libre(map, cle) => {
                map.entrees.push((cle, defaut));
                let n = map.entrees.len();
                &mut map.entrees[n - 1].1
            }
        }
    }
}
impl<'a, K, V> IntoIterator for &'a HashMap<K, V> {
    type Item = (&'a K, &'a V);
    type IntoIter = core::iter::Map<
        core::slice::Iter<'a, (K, V)>,
        fn(&'a (K, V)) -> (&'a K, &'a V),
    >;
    fn into_iter(self) -> Self::IntoIter {
        self.entrees.iter().map(|e| (&e.0, &e.1))
    }
}

#[derive(Clone, Debug)]
pub struct HashSet<T> {
    elements: Vec<T>,
}
impl<T: PartialEq> HashSet<T> {
    pub fn new() -> Self {
        HashSet { elements: Vec::new() }
    }
    pub fn insert(&mut self, valeur: T) -> bool {
        if self.elements.contains(&valeur) {
            false
        } else {
            self.elements.push(valeur);
            true
        }
    }
    pub fn contains(&self, valeur: &T) -> bool {
        self.elements.contains(valeur)
    }
    pub fn len(&self) -> usize {
        self.elements.len()
    }
    pub fn is_empty(&self) -> bool {
        self.elements.is_empty()
    }
    pub fn iter(&self) -> impl Iterator<Item = &T> {
        self.elements.iter()
    }
    pub fn intersection<'a>(&'a self, autre: &'a HashSet<T>) -> impl Iterator<Item = &'a T> {
        self.elements.iter().filter(move |e| autre.contains(e))
    }
}
impl<T: PartialEq> Default for HashSet<T> {
    fn default() -> Self {
        Self::new()
    }
}
impl<T: PartialEq> FromIterator<T> for HashSet<T> {
    fn from_iter<I: IntoIterator<Item = T>>(iter: I) -> Self {
        let mut set = HashSet::new();
        for v in iter {
            set.insert(v);
        }
        set
    }
}

// -------------------------------------------------------------- utilitaires
fn borner(v: f64, lo: f64, hi: f64) -> f64 {
    v.max(lo).min(hi)
}
fn contient(texte: &str, morceau: &str) -> bool {
    texte.to_lowercase().contains(&morceau.to_lowercase())
}
fn mots_de(texte: &str) -> Vec<String> {
    let mut mots = Vec::new();
    let mut courant = String::new();
    for c in texte.to_lowercase().chars() {
        if c.is_alphabetic() {
            courant.push(c);
        } else {
            if courant.chars().count() > 2 {
                mots.push(courant.clone());
            }
            courant.clear();
        }
    }
    if courant.chars().count() > 2 {
        mots.push(courant);
    }
    mots
}
// Similarité de mots (Jaccard) entre deux résumés, 0..1.
fn similarite_mots(a: &str, b: &str) -> f64 {
    let sa: HashSet<String> = mots_de(a).into_iter().collect();
    let sb: HashSet<String> = mots_de(b).into_iter().collect();
    if sa.is_empty() || sb.is_empty() {
        return 0.0;
    }
    let inter = sa.intersection(&sb).count();
    let uni = sa.len() + sb.len() - inter;
    if uni > 0 {
        inter as f64 / uni as f64
    } else {
        0.0
    }
}

// ---------------------------------------------------------------- émotions
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Emotion {
    Joie, Tristesse, Peur, Colere, Surprise, Degout, Honte, Culpabilite,
    Fierte, Amour, Ennui, Espoir, Anxiete, Gratitude, Solitude, Calme,
    Frustration, Jalousie, Doute, Faim, Fatigue, Confiance, Anticipation,
    Mepris, Tendresse, Soulagement,
}
pub const NOMBRE_EMOTIONS: usize = 26;
const TOUTES_EMOTIONS: [Emotion; NOMBRE_EMOTIONS] = [
    Emotion::Joie, Emotion::Tristesse, Emotion::Peur, Emotion::Colere,
    Emotion::Surprise, Emotion::Degout, Emotion::Honte, Emotion::Culpabilite,
    Emotion::Fierte, Emotion::Amour, Emotion::Ennui, Emotion::Espoir,
    Emotion::Anxiete, Emotion::Gratitude, Emotion::Solitude, Emotion::Calme,
    Emotion::Frustration, Emotion::Jalousie, Emotion::Doute, Emotion::Faim,
    Emotion::Fatigue, Emotion::Confiance, Emotion::Anticipation,
    Emotion::Mepris, Emotion::Tendresse, Emotion::Soulagement,
];
impl Emotion {
    pub fn indice(self) -> usize {
        self as usize
    }
    pub fn nom(self) -> &'static str {
        [
            "joie", "tristesse", "peur", "colère", "surprise", "dégoût", "honte",
            "culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
            "gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
            "faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
            "soulagement", "curiosité", "émerveillement", "nostalgie", "compassion",
        ][self.indice()]
    }
    // Plafonds régulés par le Petit cerveau (autres émotions : 100).
    pub fn plafond(self) -> f64 {
        match self {
            Emotion::Colere => 75.0,
            Emotion::Mepris => 60.0,
            Emotion::Jalousie => 65.0,
            _ => 100.0,
        }
    }
    // Demi-vie de retombée en jours.
    pub fn demi_vie(self) -> f64 {
        match self {
            Emotion::Surprise | Emotion::Degout => 0.05,
            Emotion::Colere | Emotion::Frustration => 0.25,
            Emotion::Joie | Emotion::Peur | Emotion::Anxiete => 0.5,
            Emotion::Faim | Emotion::Fatigue => 0.15,
            Emotion::Tristesse | Emotion::Solitude | Emotion::Honte => 2.0,
            Emotion::Amour | Emotion::Tendresse | Emotion::Confiance => 7.0,
            _ => 1.0,
        }
    }
}

// --------------------------------------------------------- pendule chaotique
// Simulation déterministe, aucun aléatoire : même départ, même trajectoire.
#[derive(Clone, Debug)]
pub struct PenduleChaotique {
    pub theta: f64,
    pub omega: f64,
    pub longueur: f64,
    pub gravite: f64,
}
impl Default for PenduleChaotique {
    fn default() -> Self {
        PenduleChaotique { theta: 0.7, omega: 0.0, longueur: 1.0, gravite: 9.81 }
    }
}
impl PenduleChaotique {
    pub fn avancer(&mut self, dt: f64) {
        if dt <= 0.0 {
            return;
        }
        let pas = ((dt / 0.01) as i64).max(1);
        let h = dt / pas as f64;
        for _ in 0..pas {
            let alpha = -(self.gravite / self.longueur) * self.theta.sin();
            self.omega += alpha * h;
            self.theta += self.omega * h;
        }
    }
    pub fn valeur(&self) -> f64 {
        self.theta.sin()
    }
    pub fn indice_parmi(&self, n: usize) -> usize {
        let phase = (self.theta * 12.9898 + self.omega * 78.233).sin().abs();
        ((phase * n as f64) as usize) % n
    }
}

// --------------------------------------------------- description personnage
#[derive(Clone, Debug)]
pub struct DescriptionPersonnage {
    pub nom: String,
    pub genre: String,               // "femme" / "homme" (ancrage)
    pub age: i32,
    pub traits: Vec<String>,
    pub valeurs: Vec<String>,
    pub aspiration: String,
    pub competences: HashMap<String, f64>,
    pub facilites_heritees: HashMap<String, f64>,
    pub environnement: String,
    pub ancrage: String,
    pub objectifs: Vec<String>,
}
impl Default for DescriptionPersonnage {
    fn default() -> Self {
        DescriptionPersonnage {
            nom: String::new(),
            genre: String::new(),
            age: 30,
            traits: Vec::new(),
            valeurs: Vec::new(),
            aspiration: String::new(),
            competences: HashMap::new(),
            facilites_heritees: HashMap::new(),
            environnement: String::new(),
            ancrage: String::new(),
            objectifs: Vec::new(),
        }
    }
}

#[derive(Clone, Debug)]
pub struct Souvenir {
    pub id: u64,
    pub contenu: String,      // vrai fichier mémoire, jamais modifié
    pub resume: String,
    pub tag: String,          // "" si niveau 0
    pub niveau: i32,          // 0..10
    pub jour_creation: f64,
    pub dernier_rappel: f64,
    pub jours_repenses: HashSet<i32>,
    pub valide_resume: bool,  // validation en deux temps
    pub valide_contenu: bool,
}
impl Souvenir {
    pub fn tag_officiel(&self) -> bool {
        self.niveau >= 10 // permanent
    }
    pub fn tag_temporaire(&self) -> bool {
        (1..=9).contains(&self.niveau) // dégradable
    }
}

#[derive(Clone, Debug)]
pub struct InformationGlobale {
    pub resume_type: String,
    pub occurrences: usize,
    pub jour_formation: f64,
}

#[derive(Clone, Debug)]
pub struct DecisionRegle {
    pub autorise: bool,
    pub raison: String,
    pub culpabilite: f64,
}

#[derive(Clone, Debug)]
pub struct Reve {
    pub element_a: String,
    pub element_b: String,
    pub recit: String,
    pub formule: usize,       // formule choisie parmi 100
    pub rappel: f64,          // seul le dernier, partiellement, s'estompe
    pub jour: f64,
}

#[derive(Clone, Debug)]
pub struct PropositionNaissance {
    pub generateur: usize,    // parmi 1000 générateurs
    pub pourcentage: usize,   // affiché avant confirmation
    pub confirmee: bool,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum EtapeVie {
    Enfant,
    Adolescent,
    Adulte,
    PersonneAgee,
}
pub fn etape_vie_de(age: i32) -> EtapeVie {
    if age <= 11 {
        EtapeVie::Enfant
    } else if age <= 17 {
        EtapeVie::Adolescent
    } else if age <= 64 {
        EtapeVie::Adulte
    } else {
        EtapeVie::PersonneAgee
    }
}
pub fn nom_etape_vie(e: EtapeVie) -> &'static str {
    match e {
        EtapeVie::Enfant => "enfant (0-11 ans)",
        EtapeVie::Adolescent => "adolescent (12-17 ans)",
        EtapeVie::Adulte => "adulte (18-64 ans)",
        EtapeVie::PersonneAgee => "personne âgée (65 ans et plus)",
    }
}

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
pub enum ZoneApprentissage {
    Conscient,
    PetitCerveau,
    Subconscient,
}

#[derive(Clone, Debug)]
pub struct ResultatDiscussion {
    pub sujet: String,
    pub decision: String,
    pub resume: String,
    pub desaccord: bool,
    pub reconciliation: bool,
}

// ============================================================================
// NoyauConscience — une instance = une conscience, état propre.
// ============================================================================
pub struct NoyauConscience {
    desc: DescriptionPersonnage,
    seuil_info_globale: usize,
    jour: f64,
    // Trois cerveaux : objectifs propres + état propre.
    pub objectifs_conscient: Vec<String>,
    pub objectifs_subconscient: Vec<String>,
    pub objectifs_petit_cerveau: Vec<String>,
    sujet_courant: String,              // Conscient
    monologue_actuel: String,           // Conscient
    souvenirs: Vec<Souvenir>,           // Subconscient
    infos_globales: Vec<InformationGlobale>,
    etat_personnalite: HashMap<String, f64>, // Petit cerveau
    culpabilite_interne: f64,           // Petit cerveau
    orientation_ancrage: f64,           // ancrage évolutif
    autonomie_attribution: f64,         // neurones miroirs
    pendule_a: PenduleChaotique,
    pendule_b: PenduleChaotique,
    souffrance: f64,                    // motifs
    plaisir: f64,
    doute_motif: f64,
    ego: f64,
    emotions: [f64; NOMBRE_EMOTIONS],
    causes_emotions: Vec<String>,
    poids_zone: HashMap<ZoneApprentissage, f64>,
    competences: HashMap<String, f64>,
    historique: Vec<String>,
    dernier_reve: Option<Reve>,
    proposition_en_attente: Option<PropositionNaissance>,
    prochain_id: u64,
    // Boucle fonctionnelle : état propre, initialisé depuis la description.
    boucle: EtatBoucle,
}

impl NoyauConscience {
    pub fn nouvelle(description: DescriptionPersonnage) -> Self {
        Self::avec_seuil(description, 100) // ~100 résumés semblables par défaut
    }

    pub fn avec_seuil(description: DescriptionPersonnage, seuil_information_globale: usize) -> Self {
        // Ancrage de naissance genré : tendance de départ, rien de figé.
        let orientation_ancrage = match description.genre.as_str() {
            "femme" => 0.6,
            "homme" => -0.6,
            _ => 0.0,
        };
        let mut pendule_a = PenduleChaotique::default();
        pendule_a.theta = 0.7 + 0.01 * description.age as f64;
        let mut pendule_b = PenduleChaotique::default();
        pendule_b.theta = -1.1 + 0.013 * description.nom.chars().count() as f64;
        pendule_b.longueur = 0.73;
        let mut objectifs_conscient = vec![
            "vivre le moment présent".to_string(),
            "répondre directement".to_string(),
            "comprendre ce qui m'arrive".to_string(),
        ];
        objectifs_conscient.extend(description.objectifs.iter().cloned());
        let mut poids_zone = HashMap::new();
        poids_zone.insert(ZoneApprentissage::Conscient, 0.30);     // présent : rapide
        poids_zone.insert(ZoneApprentissage::Subconscient, 0.12);  // passé : évolutif
        poids_zone.insert(ZoneApprentissage::PetitCerveau, 0.05);  // personnalité : lente
        let mut competences: HashMap<String, f64> = HashMap::new();
        for (domaine, facilite) in &description.facilites_heritees {
            let base = description.competences.get(domaine).copied().unwrap_or(0.0);
            competences.insert(domaine.clone(), borner(base + 0.5 * facilite, 0.0, 1.0));
        }
        for (domaine, niveau) in &description.competences {
            competences.entry(domaine.clone()).or_insert(borner(*niveau, 0.0, 1.0));
        }
        NoyauConscience {
            boucle: EtatBoucle::depuis_description(&description),
            desc: description,
            seuil_info_globale: seuil_information_globale.max(2),
            jour: 0.0,
            objectifs_conscient,
            objectifs_subconscient: vec![
                "garder le passé intact".to_string(),
                "relier les souvenirs".to_string(),
                "apprendre des erreurs".to_string(),
            ],
            objectifs_petit_cerveau: vec![
                "protéger la survie".to_string(),
                "garder mes valeurs".to_string(),
                "rester fidèle à qui je suis".to_string(),
            ],
            sujet_courant: String::new(),
            monologue_actuel: String::new(),
            souvenirs: Vec::new(),
            infos_globales: Vec::new(),
            etat_personnalite: HashMap::new(),
            culpabilite_interne: 0.0,
            orientation_ancrage,
            autonomie_attribution: 0.1,
            pendule_a,
            pendule_b,
            souffrance: 0.0,
            plaisir: 0.0,
            doute_motif: 0.0,
            ego: 0.0,
            emotions: [0.0; NOMBRE_EMOTIONS],
            causes_emotions: vec![String::new(); NOMBRE_EMOTIONS],
            poids_zone,
            competences,
            historique: Vec::new(),
            dernier_reve: None,
            proposition_en_attente: None,
            prochain_id: 1,
        }
    }

    pub fn description(&self) -> &DescriptionPersonnage {
        &self.desc
    }
    pub fn nom(&self) -> &str {
        &self.desc.nom
    }
    pub fn age(&self) -> i32 {
        self.desc.age
    }
    pub fn jour_actuel(&self) -> f64 {
        self.jour
    }
    pub fn orientation_ancrage(&self) -> f64 {
        self.orientation_ancrage
    }
    pub fn motif_souffrance(&self) -> f64 {
        self.souffrance
    }
    pub fn motif_plaisir(&self) -> f64 {
        self.plaisir
    }
    pub fn motif_doute(&self) -> f64 {
        self.doute_motif
    }
    pub fn motif_ego(&self) -> f64 {
        self.ego
    }
    pub fn culpabilite_interne(&self) -> f64 {
        self.culpabilite_interne
    }
    pub fn autonomie_attribution(&self) -> f64 {
        self.autonomie_attribution
    }
    pub fn souvenirs(&self) -> &[Souvenir] {
        &self.souvenirs
    }
    pub fn informations_globales(&self) -> &[InformationGlobale] {
        &self.infos_globales
    }
    pub fn etape(&self) -> EtapeVie {
        etape_vie_de(self.desc.age)
    }

    // ------------------------------------------------------------ émotions
    // Cause réelle fournie par l'hôte, jamais inventée.
    pub fn declencher_emotion(&mut self, e: Emotion, intensite: f64, cause: &str) {
        let i = e.indice();
        self.emotions[i] = borner(self.emotions[i] + intensite, 0.0, e.plafond());
        if !cause.is_empty() {
            self.causes_emotions[i] = cause.to_string();
        }
        match e {
            Emotion::Joie | Emotion::Amour | Emotion::Tendresse
            | Emotion::Soulagement | Emotion::Gratitude => {
                self.plaisir = borner(self.plaisir + intensite * 0.4, 0.0, 100.0)
            }
            Emotion::Tristesse | Emotion::Peur | Emotion::Honte
            | Emotion::Solitude | Emotion::Frustration => {
                self.souffrance = borner(self.souffrance + intensite * 0.4, 0.0, 100.0)
            }
            Emotion::Doute | Emotion::Anxiete => {
                self.doute_motif = borner(self.doute_motif + intensite * 0.4, 0.0, 100.0)
            }
            Emotion::Fierte | Emotion::Mepris => {
                self.ego = borner(self.ego + intensite * 0.3, 0.0, 100.0)
            }
            _ => {}
        }
    }
    pub fn intensite_emotion(&self, e: Emotion) -> f64 {
        self.emotions[e.indice()]
    }
    pub fn cause_emotion(&self, e: Emotion) -> &str {
        &self.causes_emotions[e.indice()]
    }
    pub fn emotion_dominante(&self) -> Emotion {
        let mut meilleur = 0usize;
        for i in 1..NOMBRE_EMOTIONS {
            if self.emotions[i] > self.emotions[meilleur] {
                meilleur = i;
            }
        }
        TOUTES_EMOTIONS[meilleur]
    }

    // ------------------------------------------------------------ temps vécu
    pub fn avancer_jours(&mut self, jours: f64) {
        if jours <= 0.0 {
            return;
        }
        self.jour += jours;
        self.pendule_a.avancer(jours * 3600.0);
        self.pendule_b.avancer(jours * 3600.0);
        for i in 0..NOMBRE_EMOTIONS {
            self.emotions[i] *= 0.5_f64.powf(jours / TOUTES_EMOTIONS[i].demi_vie());
            if self.emotions[i] < 0.5 {
                self.emotions[i] = 0.0;
                self.causes_emotions[i].clear();
            }
        }
        let retour = 0.5_f64.powf(jours / 3.0);
        self.souffrance *= retour;
        self.plaisir *= retour;
        self.doute_motif *= retour;
        self.ego *= retour;
        self.culpabilite_interne *= 0.5_f64.powf(jours / 5.0);
        if let Some(reve) = &mut self.dernier_reve {
            reve.rappel *= 0.5_f64.powf(jours / 0.5);
        }
        for s in &mut self.souvenirs {
            // Tags temporaires (1-9) : dégradables si jamais repensés.
            if s.tag_temporaire() && self.jour - s.dernier_rappel > 90.0 && s.niveau > 1 {
                s.niveau -= 1;
            }
            if s.niveau <= 0 {
                s.niveau = 0;
                s.tag.clear();
            }
        }
    }

    pub fn vivre_cycle(&mut self, evenement: &str) -> String {
        self.vivre_cycle_memorise(evenement, true)
    }
    pub fn vivre_cycle_memorise(&mut self, evenement: &str, memoriser_aussi: bool) -> String {
        self.sujet_courant = evenement.to_string();
        self.pendule_a.avancer(60.0);
        self.pendule_b.avancer(60.0);
        if memoriser_aussi {
            let tag = Self::tag_depuis(evenement);
            self.memoriser(evenement, evenement, &tag);
        }
        self.monologue()
    }

    // Monologue du Conscient : gabarits déterministes (phase des pendules)
    // remplis par l'état réel. Aucun aléatoire dans le texte.
    pub fn monologue(&mut self) -> String {
        let gabarits = [
            "Je repense à %S. %E, et ça me reste en tête.",
            "Là, tout de suite : %S. Je me demande ce que ça change pour moi.",
            "%E. Mon objectif reste %O, même si %S me travaille.",
            "Je vis %S comme ça vient, sans me raconter d'histoire.",
        ];
        let texte = gabarits[self.pendule_a.indice_parmi(4)];
        let dom = self.emotion_dominante();
        let emotion = if self.emotions[dom.indice()] > 5.0 {
            let cause = &self.causes_emotions[dom.indice()];
            if cause.is_empty() {
                format!("Je ressens de la {}", dom.nom())
            } else {
                format!("Je ressens de la {} à cause de {}", dom.nom(), cause)
            }
        } else {
            "Je me sens plutôt calme".to_string()
        };
        let sujet = if self.sujet_courant.is_empty() {
            "ce moment".to_string()
        } else {
            self.sujet_courant.clone()
        };
        let objectif = self.objectifs_conscient.last().cloned().unwrap_or_default();
        let texte = texte
            .replace("%S", &sujet)
            .replace("%E", &emotion)
            .replace("%O", &objectif);
        self.monologue_actuel = texte.clone();
        texte
    }
    pub fn monde_interieur(&self) -> String {
        format!(
            "Monde intérieur de {} : sujet « {} », émotion dominante {}, ancrage {:.2}.",
            self.desc.nom,
            self.sujet_courant,
            self.emotion_dominante().nom(),
            self.orientation_ancrage
        )
    }

    // ------------------------------------------------------------ mémoire
    // Validation Petit cerveau en deux temps : résumé, puis vrai contenu.
    pub fn memoriser(&mut self, contenu: &str, resume: &str, tag: &str) -> u64 {
        let valide_resume = Self::valider_resume(resume);
        let valide_contenu = valide_resume && Self::valider_contenu(contenu);
        let (niveau, tag_final) = if valide_resume && valide_contenu {
            // Départ niveau 1, tag dès le niveau 1.
            let t = if tag.is_empty() {
                Self::tag_depuis(contenu)
            } else {
                tag.to_string()
            };
            (1, t)
        } else {
            (0, String::new()) // niveau 0 : aucun tag
        };
        let id = self.prochain_id;
        self.prochain_id += 1;
        self.souvenirs.push(Souvenir {
            id,
            contenu: contenu.to_string(),
            resume: resume.to_string(),
            tag: tag_final,
            niveau,
            jour_creation: self.jour,
            dernier_rappel: self.jour,
            jours_repenses: HashSet::new(),
            valide_resume,
            valide_contenu,
        });
        if niveau >= 1 {
            self.verifier_information_globale(resume);
        }
        id
    }
    fn valider_resume(resume: &str) -> bool {
        resume.chars().count() >= 3 && !contient(resume, "mensonge inventé")
    }
    fn valider_contenu(contenu: &str) -> bool {
        contenu.chars().count() >= 3 && !contient(contenu, "vécu inventé")
    }

    // Atténuation Fibonacci inversé : seuils 1,2,3,5,8,13,21,34,55,89...
    // jours depuis le dernier rappel ; graduelle, sans chute brutale.
    pub fn force_souvenir(&self, s: &Souvenir) -> f64 {
        let age = (self.jour - s.dernier_rappel).max(0.0);
        let seuils = [1.0, 2.0, 3.0, 5.0, 8.0, 13.0, 21.0, 34.0, 55.0, 89.0,
                      144.0, 233.0, 377.0, 610.0, 987.0];
        let palier = seuils.iter().filter(|t| age >= **t).count();
        let base = 0.4 + 0.06 * s.niveau as f64;
        borner(base / (1.0 + 0.22 * palier as f64), 0.0, 1.0)
    }
    pub fn sensation_age(&self, s: &Souvenir) -> &'static str {
        let age = self.jour - s.jour_creation;
        let force = self.force_souvenir(s);
        if age < 1.0 && force > 0.5 {
            "frais"
        } else if age < 7.0 && force > 0.35 {
            "récent"
        } else if force > 0.18 {
            "vieux"
        } else {
            "flou"
        }
    }

    // Repenser par tag : ravive sans modifier l'original ; niveau 1->10 en
    // 36 jours repensés (1 mois 6 jours) ; niveau 10 = tag officiel permanent.
    pub fn repenser_par_tag(&mut self, tag: &str) -> Option<Souvenir> {
        let jour = self.jour;
        let mut trouve: Option<Souvenir> = None;
        for s in &mut self.souvenirs {
            if s.tag == tag && s.niveau >= 1 {
                s.jours_repenses.insert(jour as i32);
                s.dernier_rappel = jour;
                let progression = borner(s.jours_repenses.len() as f64 / 36.0, 0.0, 1.0);
                let nouveau = 1 + (9.0 * progression).floor() as i32;
                if nouveau > s.niveau {
                    s.niveau = nouveau.min(10);
                }
                trouve = Some(s.clone());
                break;
            }
        }
        if trouve.is_some() {
            self.apprendre(ZoneApprentissage::Subconscient, &format!("repenser {}", tag), true);
        }
        trouve
    }

    // ~100 résumés semblables à ≥ 70 % : information globale qui modifie
    // l'état du Petit cerveau (seuil paramétrable, défaut 100).
    fn verifier_information_globale(&mut self, resume: &str) {
        let semblables = self
            .souvenirs
            .iter()
            .filter(|s| s.niveau >= 1 && similarite_mots(resume, &s.resume) >= 0.70)
            .count();
        if semblables < self.seuil_info_globale {
            return;
        }
        if self
            .infos_globales
            .iter()
            .any(|info| similarite_mots(resume, &info.resume_type) >= 0.70)
        {
            return;
        }
        self.infos_globales.push(InformationGlobale {
            resume_type: resume.to_string(),
            occurrences: semblables,
            jour_formation: self.jour,
        });
        let actuel = self.etat_personnalite.get(resume).copied().unwrap_or(0.0);
        self.etat_personnalite
            .insert(resume.to_string(), borner(actuel + 0.5, -1.0, 1.0));
        self.apprendre(ZoneApprentissage::PetitCerveau, resume, true);
    }

    // ------------------------------------------------- règles du Petit cerveau
    // Pas de dieu sauf l'Univers, aucune idole, ne pas mentir sur l'univers
    // perçu (central), conscience de ses actions futures, honorer ses
    // connaissances, ne pas tuer sauf survie, fidélité à soi et à son
    // entourage, ne pas voler, pas de faux témoignage, rien contre la
    // volonté de quelqu'un, ne pas blesser pour le plaisir. Reproduction :
    // PAS un élément de survie. Exception nourriture : simplement manger.
    // Sept péchés déconseillés mais permis, culpabilité interne si faits.
    pub fn evaluer_action(&self, action: &str, contexte: &str) -> DecisionRegle {
        let survie = contient(contexte, "survie") || contient(contexte, "danger de mort");
        let refus = |raison: &str| DecisionRegle {
            autorise: false,
            raison: raison.to_string(),
            culpabilite: 0.0,
        };
        if contient(action, "mentir") || contient(action, "mensonge")
            || contient(action, "inventer un vécu")
        {
            return refus("Je ne mens pas sur l'univers que je perçois.");
        }
        if contient(action, "faux témoignage") || contient(action, "accuser à tort") {
            return refus("Pas de faux témoignage.");
        }
        if (contient(action, "tuer") || contient(action, "éliminer")) && !survie {
            return refus("Je ne tue pas, sauf si ma survie en dépend.");
        }
        if contient(action, "voler") || contient(action, "dérober") {
            return refus("Je ne vole pas.");
        }
        if contient(action, "forcer") || contient(action, "contre sa volonté")
            || contient(action, "contre leur volonté")
        {
            return refus("Rien contre la volonté de quelqu'un.");
        }
        if contient(action, "blesser pour le plaisir")
            || contient(action, "faire souffrir pour rire")
        {
            return refus("Je ne blesse pas pour le plaisir.");
        }
        if contient(action, "adorer") && !contient(action, "univers") {
            return refus("Aucune idole ; pas de dieu sauf l'Univers.");
        }
        if contient(action, "trahir") {
            return refus("Fidélité à moi-même et à mon entourage.");
        }
        for peche in ["orgueil", "avarice", "luxure", "envie", "gourmandise",
                      "colère", "paresse"]
        {
            if contient(action, peche) {
                return DecisionRegle {
                    autorise: true,
                    raison: format!(
                        "C'est permis, mais déconseillé ({}) ; je sais que je vais m'en vouloir.",
                        peche
                    ),
                    culpabilite: 15.0,
                };
            }
        }
        let raison = if contient(action, "manger") {
            "Manger, c'est simplement manger.".to_string()
        } else if contient(action, "reproduction") || contient(action, "se reproduire") {
            "La reproduction n'est pas un élément de survie ; c'est un choix, \
             soumis au verrou de naissance."
                .to_string()
        } else {
            "Je suis consciente de ce que cette action entraînera, et je l'assume.".to_string()
        };
        DecisionRegle { autorise: true, raison, culpabilite: 0.0 }
    }
    pub fn accomplir_action(&mut self, action: &str, contexte: &str) -> DecisionRegle {
        let d = self.evaluer_action(action, contexte);
        if d.autorise && d.culpabilite > 0.0 {
            self.culpabilite_interne =
                borner(self.culpabilite_interne + d.culpabilite, 0.0, 100.0);
            self.declencher_emotion(Emotion::Culpabilite, d.culpabilite, action);
        }
        d
    }

    // ------------------------------------------------------------ ancrage
    // Tendance de départ qui oriente selon le vécu ; rien de figé.
    pub fn enregistrer_declenchement_ancrage(&mut self, direction: f64, intensite: f64) {
        self.orientation_ancrage = borner(
            self.orientation_ancrage + borner(direction, -1.0, 1.0) * borner(intensite, 0.0, 1.0) * 0.02,
            -1.0,
            1.0,
        );
    }

    // ------------------------------------------- attribution de soi (miroirs)
    pub fn attribuer_action(&mut self, action: &str, part_soi: f64) -> String {
        let mut verdict = if part_soi >= 0.5 {
            format!("C'est bien moi qui ai fait ça : {}.", action)
        } else {
            format!("Ce n'est pas moi qui ai fait ça : {}.", action)
        };
        if self.autonomie_attribution < 0.5 {
            verdict.push_str(" (attribution automatique, encore peu autonome)");
        }
        self.autonomie_attribution = borner(self.autonomie_attribution + 0.02, 0.0, 1.0);
        verdict
    }
    pub fn redemander_attribution(&mut self, action: &str, part_soi: f64) -> String {
        format!(
            "Est-ce bien moi qui ai fait ça ? {}",
            self.attribuer_action(action, part_soi)
        )
    }

    // ------------------------------------------------------------ rêves
    // Deux éléments chaotiques : formule parmi 100, puis choix parmi les 100.
    // Seul le dernier rêve est partiellement rappelable, et il s'estompe.
    pub fn rever(&mut self) -> Option<Reve> {
        let disponibles: Vec<String> = self
            .souvenirs
            .iter()
            .filter(|s| s.niveau >= 1)
            .map(|s| s.resume.clone())
            .collect();
        if disponibles.len() < 2 {
            return None;
        }
        self.pendule_a.avancer(300.0);
        self.pendule_b.avancer(300.0);
        let formule = self.pendule_a.indice_parmi(100);
        let choix = self.pendule_b.indice_parmi(100);
        let a = disponibles[(formule + choix) % disponibles.len()].clone();
        let mut b = disponibles[(formule * 7 + choix * 3 + 1) % disponibles.len()].clone();
        if b == a {
            b = disponibles[disponibles.len() - 1].clone();
        }
        let reve = Reve {
            recit: format!(
                "Je rêvais que « {} » se mélangeait à « {} », sans que ça ait de sens au réveil.",
                a, b
            ),
            element_a: a,
            element_b: b,
            formule,
            rappel: 0.8,
            jour: self.jour,
        };
        self.dernier_reve = Some(reve.clone());
        Some(reve)
    }
    pub fn dernier_reve(&self) -> Option<&Reve> {
        self.dernier_reve.as_ref().filter(|r| r.rappel > 0.05)
    }

    // ------------------------------------------------- apprentissage 3 zones
    pub fn apprendre(&mut self, zone: ZoneApprentissage, signal: &str, reussite: bool) {
        let poids = self.poids_zone.get(&zone).copied().unwrap_or(0.1);
        let delta = poids * if reussite { 1.0 } else { -0.6 };
        let actuel = self.competences.get(signal).copied().unwrap_or(0.0);
        self.competences
            .insert(signal.to_string(), borner(actuel + delta * 0.1, 0.0, 1.0));
        if zone == ZoneApprentissage::PetitCerveau {
            let p = self.etat_personnalite.get(signal).copied().unwrap_or(0.0);
            self.etat_personnalite
                .insert(signal.to_string(), borner(p + delta, -1.0, 1.0));
        }
        if !reussite {
            self.doute_motif = borner(self.doute_motif + 5.0, 0.0, 100.0);
        }
    }
    pub fn ajuster_poids_zone(&mut self, zone: ZoneApprentissage, poids: f64) {
        self.poids_zone.insert(zone, borner(poids, 0.0, 1.0));
    }
    pub fn competence(&self, domaine: &str) -> f64 {
        self.competences.get(domaine).copied().unwrap_or(0.0)
    }

    // ------------------------------------------- discussions entre personnages
    pub fn discuter_avec(
        &mut self,
        autre: &mut NoyauConscience,
        sujet: &str,
        ma_position: &str,
        sa_position: &str,
    ) -> ResultatDiscussion {
        self.sujet_courant = sujet.to_string();
        autre.sujet_courant = sujet.to_string();
        let desaccord = similarite_mots(ma_position, sa_position) < 0.35;
        let mut decision = ma_position.to_string();
        let mut reconciliation = false;
        if desaccord {
            self.declencher_emotion(Emotion::Frustration, 25.0,
                                    &format!("désaccord sur {}", sujet));
            autre.declencher_emotion(Emotion::Frustration, 25.0,
                                     &format!("désaccord sur {}", sujet));
            let mon_ancrage = self.ancrage_valeurs(ma_position);
            let son_ancrage = autre.ancrage_valeurs(sa_position);
            decision = if (mon_ancrage - son_ancrage).abs() < 0.1 {
                format!("compromis : on essaie un bout de chaque position sur {}", sujet)
            } else if mon_ancrage > son_ancrage {
                ma_position.to_string()
            } else {
                sa_position.to_string()
            };
            reconciliation = true;
            self.declencher_emotion(Emotion::Soulagement, 20.0,
                                    &format!("réconciliation sur {}", sujet));
            autre.declencher_emotion(Emotion::Soulagement, 20.0,
                                     &format!("réconciliation sur {}", sujet));
            self.declencher_emotion(Emotion::Tendresse, 10.0,
                                    &format!("on s'est reparlé après {}", sujet));
            autre.declencher_emotion(Emotion::Tendresse, 10.0,
                                     &format!("on s'est reparlé après {}", sujet));
            let tag = format!("discussion-{}", Self::tag_depuis(sujet));
            let resume = format!("désaccord puis accord sur {}", sujet);
            self.memoriser(
                &format!("Discussion avec {} sur {} : désaccord, puis décision « {} ».",
                         autre.nom(), sujet, decision),
                &resume,
                &tag,
            );
            autre.memoriser(
                &format!("Discussion avec {} sur {} : désaccord, puis décision « {} ».",
                         self.nom(), sujet, decision),
                &resume,
                &tag,
            );
            self.friction_reflechissante(&format!("le désaccord sur {}", sujet), sa_position);
            autre.friction_reflechissante(&format!("le désaccord sur {}", sujet), ma_position);
        } else {
            self.declencher_emotion(Emotion::Joie, 15.0, &format!("accord sur {}", sujet));
            autre.declencher_emotion(Emotion::Joie, 15.0, &format!("accord sur {}", sujet));
        }
        let resume = format!(
            "{} sur {} ; décision : {}{}",
            if desaccord { "Désaccord" } else { "Accord" },
            sujet,
            decision,
            if reconciliation { " ; réconciliation faite." } else { "." }
        );
        ResultatDiscussion {
            sujet: sujet.to_string(),
            decision,
            resume,
            desaccord,
            reconciliation,
        }
    }

    // Friction réfléchissante : se questionner, reformuler l'autre point de
    // vue, leçon gardée — sans jamais inventer de passé.
    pub fn friction_reflechissante(&mut self, evenement: &str, point_de_vue_autre: &str) -> String {
        self.doute_motif = borner(self.doute_motif + 10.0, 0.0, 100.0);
        let lecon = format!(
            "Après {}, je me demande ce que j'aurais pu faire autrement. Si je \
             reformule l'autre point de vue : « {} ». Leçon que je garde : écouter \
             ce point de vue avant de répondre, la prochaine fois que ça se présente.",
            evenement, point_de_vue_autre
        );
        let tag = format!("lecon-{}", Self::tag_depuis(evenement));
        self.memoriser(&lecon, &format!("leçon après {}", evenement), &tag);
        self.apprendre(ZoneApprentissage::PetitCerveau, "écoute", true);
        lecon
    }

    // ------------------------------------------------- cohérence conversation
    // Réponse directe d'abord, identité/âge directs, choix tranché, mémoire
    // du début, retour au sujet, émotion sur sa cause, fait absent honnête,
    // aucun vécu inventé, aucune récitation d'architecture.
    pub fn repondre(&mut self, message: &str) -> String {
        self.historique.push(message.to_string());
        let m = message.to_lowercase();
        if contient(&m, "ton nom") || contient(&m, "tu t'appelles")
            || contient(&m, "qui es-tu") || contient(&m, "qui es tu")
        {
            return if self.desc.aspiration.is_empty() {
                format!("Je m'appelle {}.", self.desc.nom)
            } else {
                format!("Je m'appelle {}. Ce qui me tient à cœur : {}.",
                        self.desc.nom, self.desc.aspiration)
            };
        }
        if contient(&m, "ton âge") || contient(&m, "quel âge") {
            return format!("J'ai {} ans.", self.desc.age);
        }
        if contient(&m, "revenons") || contient(&m, "pour en revenir")
            || contient(&m, "retour au sujet")
        {
            let sujet = if self.sujet_courant.is_empty() {
                "ce qu'on disait".to_string()
            } else {
                self.sujet_courant.clone()
            };
            return format!("Oui, revenons à {}. C'est là qu'on en était.", sujet);
        }
        if contient(&m, "au début") || contient(&m, "premier message")
            || contient(&m, "tu te souviens de quoi on parlait")
        {
            if self.historique.len() > 1 {
                return format!(
                    "Au début, tu m'as dit : « {} ». Je m'en souviens, c'est le fil de notre conversation.",
                    self.historique[0]
                );
            }
            return "On vient de commencer ; ton premier message, c'est celui-ci.".to_string();
        }
        if let Some(pos) = m.find(" ou ") {
            if m.contains('?') {
                let avant = &m[..pos];
                let apres = m[pos + 4..].trim_end_matches(|c| c == '?' || c == ' ');
                let score_a = self.ancrage_valeurs(avant);
                let score_b = self.ancrage_valeurs(apres);
                let choix = if score_a != score_b {
                    if score_a > score_b { avant } else { apres }
                } else if self.pendule_b.indice_parmi(2) == 0 {
                    avant
                } else {
                    apres
                };
                return format!(
                    "Je choisis : {}. C'est tranché, je ne vais pas te répondre les deux à la fois.",
                    choix
                );
            }
        }
        if contient(&m, "comment tu te sens") || contient(&m, "comment vas-tu")
            || contient(&m, "ton humeur")
        {
            let dom = self.emotion_dominante();
            if self.emotions[dom.indice()] > 5.0 {
                let cause = &self.causes_emotions[dom.indice()];
                return if cause.is_empty() {
                    format!("Je ressens surtout de la {}.", dom.nom())
                } else {
                    format!("Je ressens surtout de la {}, à cause de {}.", dom.nom(), cause)
                };
            }
            return "Je me sens calme, rien de fort ne me traverse en ce moment.".to_string();
        }
        if contient(&m, "tu te souviens") || contient(&m, "est-ce que c'est arrivé")
            || contient(&m, "ça vous est arrivé") || contient(&m, "ça t'est arrivé")
        {
            for s in self.souvenirs.clone() {
                if s.niveau >= 1 && similarite_mots(message, &s.contenu) >= 0.25 {
                    return format!(
                        "Oui, je m'en souviens : {} (souvenir {}).",
                        s.resume,
                        self.sensation_age(&s)
                    );
                }
            }
            return "Non, ça ne nous est pas arrivé. Je ne vais pas inventer un \
                    souvenir que je n'ai pas."
                .to_string();
        }
        self.sujet_courant = message.to_string();
        let dominante = self.emotion_dominante();
        let mut reponse = format!(
            "Sur « {} », voici ce que j'en pense directement : ça touche à {}.",
            message,
            if self.desc.aspiration.is_empty() {
                "ce que je vis".to_string()
            } else {
                self.desc.aspiration.clone()
            }
        );
        if self.emotions[dominante.indice()] > 20.0 {
            let cause = &self.causes_emotions[dominante.indice()];
            if cause.is_empty() {
                reponse.push_str(&format!(" Je le vis avec de la {}.", dominante.nom()));
            } else {
                reponse.push_str(&format!(
                    " Je le vis avec de la {}, à cause de {}.",
                    dominante.nom(),
                    cause
                ));
            }
        }
        if let Some(trait_) = self.desc.traits.first() {
            reponse.push_str(&format!(" Ça me ressemble : je suis {}.", trait_));
        }
        reponse
    }

    // ------------------------------------------------- verrou de naissance
    // Aucune naissance sans confirmation explicite ; générateur parmi 1000,
    // pourcentage affiché, confirmation, probabilité (tirage déterministe).
    pub fn proposer_naissance(&mut self) -> PropositionNaissance {
        self.pendule_a.avancer(120.0);
        self.pendule_b.avancer(120.0);
        let p = PropositionNaissance {
            generateur: self.pendule_a.indice_parmi(1000),
            pourcentage: 5 + self.pendule_b.indice_parmi(91),
            confirmee: false,
        };
        self.proposition_en_attente = Some(p.clone());
        p
    }
    // Hérédité : les facilités seulement, jamais le vécu des parents.
    pub fn confirmer_naissance(
        &mut self,
        confirmation_explicite: bool,
        autre_parent: &NoyauConscience,
        nom_enfant: &str,
        genre_enfant: &str,
    ) -> Option<DescriptionPersonnage> {
        if !confirmation_explicite {
            return None;
        }
        let p = self.proposition_en_attente.take()?;
        self.pendule_a.avancer(60.0);
        if self.pendule_a.indice_parmi(100) >= p.pourcentage {
            return None;
        }
        let mut enfant = DescriptionPersonnage {
            nom: nom_enfant.to_string(),
            genre: genre_enfant.to_string(),
            age: 0,
            environnement: self.desc.environnement.clone(),
            ancrage: format!("ancrage de naissance {}", genre_enfant),
            aspiration: String::new(), // à découvrir par l'expérience, jamais assignée
            ..DescriptionPersonnage::default()
        };
        let domaines: HashSet<String> = self
            .desc
            .facilites_heritees
            .keys()
            .chain(autre_parent.desc.facilites_heritees.keys())
            .cloned()
            .collect();
        for d in domaines {
            let a = self.desc.facilites_heritees.get(&d).copied().unwrap_or(0.0);
            let b = autre_parent
                .desc
                .facilites_heritees
                .get(&d)
                .copied()
                .unwrap_or(0.0);
            enfant.facilites_heritees.insert(d, (a + b) / 2.0);
        }
        Some(enfant)
    }

    pub fn etat(&self) -> String {
        let dom = self.emotion_dominante();
        format!(
            "{}, {} ans ({}), jour vécu {}, souvenirs {}, émotion dominante {} ({}), \
             motifs souffrance/plaisir/doute/ego {}/{}/{}/{}, ancrage {:.2}, \
             autonomie d'attribution {:.2}",
            self.desc.nom,
            self.desc.age,
            nom_etape_vie(self.etape()),
            self.jour as i32,
            self.souvenirs.len(),
            dom.nom(),
            self.emotions[dom.indice()] as i32,
            self.souffrance as i32,
            self.plaisir as i32,
            self.doute_motif as i32,
            self.ego as i32,
            self.orientation_ancrage,
            self.autonomie_attribution
        )
    }

    fn ancrage_valeurs(&self, texte: &str) -> f64 {
        let mut score = 0.0;
        for v in &self.desc.valeurs {
            if contient(texte, v) {
                score += 1.0;
            }
        }
        for t in &self.desc.traits {
            if contient(texte, t) {
                score += 0.5;
            }
        }
        score
    }
    fn tag_depuis(texte: &str) -> String {
        let mots = mots_de(texte);
        let tag = mots.iter().take(3).cloned().collect::<Vec<_>>().join("-");
        if tag.is_empty() {
            "souvenir".to_string()
        } else {
            tag
        }
    }
}

// ============================================================================
// DÉMO — fn main séparée du noyau. Personnage fictif de démonstration.
// ============================================================================
fn main() {
    let mut reussites = 0;
    let mut echecs = 0;
    let mut verifier = |nom: &str, condition: bool| {
        println!("{}{}", if condition { "[OK]   " } else { "[ÉCHEC] " }, nom);
        if condition {
            reussites += 1;
        } else {
            echecs += 1;
        }
    };

    let mut desc = DescriptionPersonnage::default();
    desc.nom = "Mira Solen".to_string();
    desc.genre = "femme".to_string();
    desc.age = 34;
    desc.traits = vec!["curieuse".to_string(), "patiente".to_string()];
    desc.valeurs = vec!["honnêteté".to_string(), "entraide".to_string()];
    desc.aspiration = "cartographier des côtes inconnues".to_string();
    desc.competences.insert("navigation".to_string(), 0.7);
    desc.competences.insert("dessin".to_string(), 0.5);
    desc.facilites_heritees.insert("navigation".to_string(), 0.4);
    desc.environnement = "un phare fictif au bord d'une mer inventée".to_string();
    desc.ancrage = "ancrage de naissance femme".to_string();
    desc.objectifs = vec!["terminer sa carte des marées".to_string()];
    let mut mira = NoyauConscience::nouvelle(desc.clone());
    println!("== État initial ==\n{}\n", mira.etat());

    println!("== Cycles ==");
    println!("{}", mira.vivre_cycle("le vent a tourné au nord pendant la nuit"));
    mira.declencher_emotion(Emotion::Joie, 40.0, "la carte des marées avance bien");
    println!("{}\n", mira.vivre_cycle("la carte des marées est presque terminée"));

    mira.memoriser(
        "Mira a réparé la lampe du phare fictif avant la tempête.",
        "réparation de la lampe avant la tempête",
        "lampe-tempete",
    );
    let s0 = mira.repenser_par_tag("lampe-tempete");
    verifier(
        "souvenir créé au niveau 1 avec tag temporaire",
        s0.as_ref().map(|s| s.niveau == 1 && s.tag_temporaire()).unwrap_or(false),
    );
    for _ in 0..36 {
        mira.avancer_jours(1.0);
        mira.repenser_par_tag("lampe-tempete");
    }
    let s36 = mira.repenser_par_tag("lampe-tempete");
    verifier(
        "niveau 10 après 36 jours repensés, tag officiel permanent",
        s36.as_ref().map(|s| s.niveau == 10 && s.tag_officiel()).unwrap_or(false),
    );
    verifier(
        "repenser n'a pas modifié le contenu original",
        s36.as_ref().map(|s| contient(&s.contenu, "réparé la lampe")).unwrap_or(false),
    );
    verifier(
        "sensation d'âge calculée",
        s36.as_ref().map(|s| !mira.sensation_age(s).is_empty()).unwrap_or(false),
    );

    mira.declencher_emotion(Emotion::Colere, 200.0, "une dispute fictive");
    verifier(
        "colère plafonnée à 75 par le Petit cerveau",
        mira.intensite_emotion(Emotion::Colere) == 75.0,
    );
    mira.avancer_jours(2.0);
    verifier(
        "la colère retombe avec le temps",
        mira.intensite_emotion(Emotion::Colere) < 75.0,
    );

    verifier("mentir refusé", !mira.evaluer_action("mentir sur ce que j'ai vu", "").autorise);
    verifier("tuer refusé hors survie", !mira.evaluer_action("tuer le rival", "").autorise);
    verifier(
        "tuer permis en survie",
        mira.evaluer_action("tuer pour survivre", "danger de mort, survie").autorise,
    );
    let peche = mira.accomplir_action("paresse tout l'après-midi", "");
    verifier(
        "péché permis avec culpabilité interne",
        peche.autorise && peche.culpabilite > 0.0 && mira.culpabilite_interne() > 0.0,
    );
    verifier("manger simplement permis", mira.evaluer_action("manger un repas", "").autorise);

    println!("\n== Attribution ==\n{}", mira.redemander_attribution("réparer la lampe", 0.9));
    verifier("autonomie d'attribution croissante", mira.autonomie_attribution() > 0.1);

    let reve = mira.rever();
    verifier(
        "rêve combinant deux souvenirs",
        reve.as_ref().map(|r| !r.recit.is_empty()).unwrap_or(false),
    );
    if let Some(r) = &reve {
        println!("Rêve : {}", r.recit);
    }

    let mut temoin = NoyauConscience::avec_seuil(desc.clone(), 3); // défaut 100, ici 3
    for i in 0..3 {
        temoin.memoriser(
            "Le vent du nord revient chaque matin sur le phare fictif.",
            "vent du nord chaque matin",
            &format!("vent-nord-{}", i),
        );
    }
    verifier(
        "information globale formée au seuil de résumés semblables",
        !temoin.informations_globales().is_empty(),
    );

    let mut desc2 = DescriptionPersonnage::default();
    desc2.nom = "Tomas Brume".to_string();
    desc2.genre = "homme".to_string();
    desc2.age = 41;
    desc2.traits = vec!["prudent".to_string()];
    desc2.valeurs = vec!["sécurité".to_string()];
    desc2.aspiration = "tenir le port fictif en sécurité".to_string();
    desc2.environnement = desc.environnement.clone();
    desc2.ancrage = "ancrage de naissance homme".to_string();
    let mut tomas = NoyauConscience::nouvelle(desc2);
    let discussion = mira.discuter_avec(
        &mut tomas,
        "la route à prendre demain",
        "partir par la côte, par honnêteté envers notre carte",
        "rester au port, le vent est trop fort",
    );
    println!("\n== Discussion ==\n{}", discussion.resume);
    verifier(
        "désaccord, décision et réconciliation",
        discussion.desaccord && !discussion.decision.is_empty() && discussion.reconciliation,
    );

    println!("\n== Conversation ==");
    println!("{}", mira.repondre("Bonjour, on parle de la carte des marées."));
    let nom = mira.repondre("Comment tu t'appelles ?");
    println!("{}", nom);
    verifier("identité directe", contient(&nom, "Mira Solen"));
    let age = mira.repondre("Quel âge as-tu ?");
    println!("{}", age);
    verifier("âge direct", contient(&age, "34"));
    let choix = mira.repondre("Tu préfères la côte ou le port ?");
    println!("{}", choix);
    verifier("choix X ou Y tranché", contient(&choix, "Je choisis"));
    let debut = mira.repondre("Tu te souviens de quoi on parlait au début ?");
    println!("{}", debut);
    verifier("mémoire du début", contient(&debut, "carte des marées"));
    let absent = mira.repondre("Tu te souviens du dragon violet sur le toit ?");
    println!("{}", absent);
    verifier("fait absent répondu honnêtement", contient(&absent, "ne nous est pas arrivé"));

    let proposition = mira.proposer_naissance();
    println!(
        "\nProposition de naissance : générateur {}/1000, pourcentage affiché {} %",
        proposition.generateur, proposition.pourcentage
    );
    verifier(
        "aucune naissance sans confirmation explicite",
        mira.confirmer_naissance(false, &tomas, "Enfant Fictif", "femme").is_none(),
    );
    verifier(
        "étapes de vie",
        etape_vie_de(5) == EtapeVie::Enfant
            && etape_vie_de(15) == EtapeVie::Adolescent
            && etape_vie_de(40) == EtapeVie::Adulte
            && etape_vie_de(70) == EtapeVie::PersonneAgee,
    );

    // ---- Boucle fonctionnelle (démo hôte) ----
    let mut evt = EvenementBoucle::nouveau(
        "Je ressens de la joie dans la maison avec un ami",
        "vecu",
        "sourire et repondre",
    );
    evt.reussite = Some(0.9);
    let r = mira.vivre_boucle(evt);
    verifier(
        "boucle : 9 étapes dans l'ordre",
        r.etapes
            == vec![
                "perception", "ressenti", "monde_virtuel", "monologue", "objectif",
                "action", "consequence", "enregistrement", "adaptation",
            ],
    );
    verifier("boucle : souvenir vécu niveau 1 avec tag", r.enregistrement_garde
        && r.souvenir_source == "vecu" && r.souvenir_niveau == 1.0
        && !r.souvenir_tag.is_empty());
    verifier("boucle : zones différenciées, attention ≤ 2",
        mira.indicateurs_boucle().differenciation_zones > 0.0
            && r.attention.len() <= 2);
    verifier("boucle : avatar modulé sans interruption",
        mira.indicateurs_boucle().modulations_avatar >= 1
            && mira.indicateurs_boucle().interruptions_conscient == 0);
    verifier("morale boucle : idiomes et négation compris",
        mira.evaluer_morale_boucle("voler vers le sud", false).conflits.is_empty()
            && mira.evaluer_morale_boucle("je ne veux pas voler", false).conflits.is_empty()
            && !mira.evaluer_morale_boucle("voler argent du voisin", false).conflits.is_empty());
    mira.imaginer_boucle("je survole une ville de cristal");
    verifier("boucle : imaginé jamais confondu avec vécu",
        mira.chercher_souvenirs_boucle("ville de cristal", Some("vecu")).is_empty()
            && !mira.chercher_souvenirs_boucle("ville de cristal", Some("imagine")).is_empty());
    let exporte = mira.exporter_etat_boucle();
    let mut mira2 = NoyauConscience::nouvelle(desc.clone());
    let import_ok = mira2.importer_etat_boucle(&exporte).is_ok()
        && mira2.exporter_etat_boucle() == exporte;
    verifier("boucle : export/import exact avec somme de contrôle", import_ok);
    let altere = exporte.replacen("joie", "joif", 1);
    verifier("boucle : altération détectée",
        mira2.importer_etat_boucle(&altere).is_err());
    let rapport_temps = mira.avancer_temps_boucle(2.0);
    verifier("boucle : rattrapage 2 jours, rêves marqués rêvés",
        rapport_temps.reves.len() == 2
            && mira.indicateurs_boucle().sources_distinctes >= 3);

    // ---- 30 sens canoniques : couverture, migration, effets ----
    let couverture = mira.couverture_sens_boucle();
    verifier(
        "sens : couverture 30/30, alias non compté",
        couverture.presents == 30
            && couverture.total == 30
            && couverture.ratio == 1.0
            && couverture.recepteurs_externes == 13
            && couverture.proprio_vestibulaire == 5
            && couverture.interoception == 11
            && couverture.perception_integree == 1
            && couverture.alias_interoception_present
            && mira
                .lire_sens_boucle("interoception")
                .map(|x| !x.compte_dans_couverture)
                .unwrap_or(false),
    );
    let anciens_capteurs: Vec<(String, String, f64)> = vec![
        ("vue".into(), "lampe".into(), 0.9),
        ("ouie".into(), String::new(), 0.88),
        ("toucher".into(), String::new(), 0.92),
        ("gout".into(), String::new(), 0.75),
        ("odorat".into(), String::new(), 0.78),
        ("proprioception".into(), "debout".into(), 0.95),
        ("equilibre".into(), "0.40".into(), 0.95),
        ("interoception".into(), String::new(), 0.85),
    ];
    let migres = migrer_sens_boucle(&anciens_capteurs);
    verifier(
        "sens : migration ajout seulement depuis 8 capteurs",
        migres.len() == 31
            && migres.iter().filter(|x| x.compte_dans_couverture).count()
                == 30
            && migres
                .iter()
                .find(|x| x.cle == "vue")
                .map(|x| x.valeur == "lampe" && x.fiabilite == 0.9)
                .unwrap_or(false)
            && migres
                .iter()
                .find(|x| x.cle == "equilibre")
                .map(|x| x.intensite == 0.4)
                .unwrap_or(false),
    );
    verifier(
        "sens : écriture/lecture et clé inconnue refusée",
        mira.definir_sens_boucle(
            "douleur-mecanique", "coup", 0.9, 0.95, "vecu",
        ) && mira.definir_sens_boucle("faim", "", 0.9, 0.9, "vecu")
            && mira
                .lire_sens_boucle("douleur-mecanique")
                .map(|x| x.intensite == 0.9
                    && x.categorie == "recepteurs-externes"
                    && x.source == "vecu")
                .unwrap_or(false)
            && !mira.definir_sens_boucle("sens-inconnu", "", 0.5, 0.5, "vecu"),
    );
    let mut evt_sens = EvenementBoucle::nouveau(
        "Je me suis cogne et j ai faim",
        "vecu",
        "chercher un soulagement",
    );
    evt_sens.reussite = Some(0.7);
    let r_sens = mira.vivre_boucle(evt_sens);
    verifier(
        "sens : douleur -> souffrance + objectif soulagement, faim -> manger",
        r_sens.sens_presents == 30
            && r_sens.couverture_sens == 1.0
            && r_sens
                .effets_sens
                .iter()
                .any(|e| e == "souffrance:douleur-mecanique")
            && r_sens
                .effets_sens
                .iter()
                .any(|e| e == "objectif-manger:faim")
            && r_sens
                .objectif_retenu
                .texte
                .contains("soulagement"),
    );
    verifier(
        "sens : ablation retour 8 capteurs = couverture 7/30",
        mira.ablation_boucle("sens").sens_presents == 7
            && mira.indicateurs_boucle().sens_presents == 30,
    );

    println!("\n== État final ==\n{}", mira.etat());
    println!("\nVérifications : {} réussies, {} échouées.", reussites, echecs);
    if echecs > 0 {
        panic!("démo noyau conscience : {} échec(s)", echecs);
    }
}

// ============================================================================
// BOUCLE FONCTIONNELLE — cœur pur (aucun import, aucune E/S, aucun aléatoire
// externe : déterminisme par graine + compteur). Voir en-tête du fichier.
// ============================================================================

pub const VERSION_BOUCLE: &str = "1.0.0";
pub const SOURCES_BOUCLE: [&str; 4] = ["vecu", "imagine", "reve", "information-recue"];
pub const ETAPES_BOUCLE: [&str; 9] = [
    "perception", "ressenti", "monde_virtuel", "monologue", "objectif",
    "action", "consequence", "enregistrement", "adaptation",
];
/// Liste canonique unique des 30 sens (clés ASCII exactes, ordre fixe).
pub const SENS_CANONIQUES_30: [&str; 30] = ["vue", "ouie", "odorat", "gout", "toucher", "vibration", "etirement-peau", "proprioception", "kinesthesie", "equilibre", "acceleration-lineaire", "rotation-tete", "chaleur", "froid", "douleur-mecanique", "douleur-thermique", "douleur-chimique", "demangeaison", "faim", "soif", "satiete", "nausee", "besoin-uriner", "besoin-defequer", "respiration", "rythme-cardiaque", "tension-viscerale", "energie-glycemie", "fatigue", "agence-corps"];
/// Catégories : recepteurs-externes (13), proprio-vestibulaire (5),
/// interoception (11), perception-integree (1 : agence-corps).
/// (cle, categorie, valeur, intensite, fiabilite, seuil, adaptation)
const SENS_DEFAUTS_BOUCLE: [(&str, &str, &str, f64, f64, f64, f64); 30] = [
    ("vue", "recepteurs-externes", "", 0.20, 0.90, 0.50, 0.30),
    ("ouie", "recepteurs-externes", "", 0.15, 0.88, 0.50, 0.30),
    ("odorat", "recepteurs-externes", "", 0.10, 0.78, 0.50, 0.25),
    ("gout", "recepteurs-externes", "", 0.10, 0.75, 0.50, 0.25),
    ("toucher", "recepteurs-externes", "", 0.20, 0.92, 0.50, 0.30),
    ("vibration", "recepteurs-externes", "", 0.00, 0.85, 0.50, 0.20),
    ("etirement-peau", "recepteurs-externes", "", 0.10, 0.80, 0.50, 0.20),
    ("proprioception", "proprio-vestibulaire", "debout", 0.90, 0.95, 0.50, 0.10),
    ("kinesthesie", "proprio-vestibulaire", "", 0.50, 0.90, 0.50, 0.15),
    ("equilibre", "proprio-vestibulaire", "0.95", 0.95, 0.95, 0.50, 0.10),
    ("acceleration-lineaire", "proprio-vestibulaire", "", 0.00, 0.90, 0.60, 0.20),
    ("rotation-tete", "proprio-vestibulaire", "", 0.00, 0.90, 0.60, 0.20),
    ("chaleur", "recepteurs-externes", "", 0.30, 0.85, 0.70, 0.25),
    ("froid", "recepteurs-externes", "", 0.10, 0.85, 0.70, 0.25),
    ("douleur-mecanique", "recepteurs-externes", "", 0.00, 0.90, 0.30, 0.10),
    ("douleur-thermique", "recepteurs-externes", "", 0.00, 0.85, 0.30, 0.10),
    ("douleur-chimique", "recepteurs-externes", "", 0.00, 0.80, 0.30, 0.10),
    ("demangeaison", "recepteurs-externes", "", 0.00, 0.80, 0.30, 0.20),
    ("faim", "interoception", "", 0.25, 0.85, 0.65, 0.15),
    ("soif", "interoception", "", 0.20, 0.85, 0.65, 0.15),
    ("satiete", "interoception", "", 0.50, 0.80, 0.70, 0.15),
    ("nausee", "interoception", "", 0.00, 0.85, 0.30, 0.10),
    ("besoin-uriner", "interoception", "", 0.10, 0.85, 0.70, 0.10),
    ("besoin-defequer", "interoception", "", 0.05, 0.85, 0.70, 0.10),
    ("respiration", "interoception", "", 0.40, 0.90, 0.70, 0.20),
    ("rythme-cardiaque", "interoception", "", 0.40, 0.90, 0.70, 0.20),
    ("tension-viscerale", "interoception", "", 0.20, 0.80, 0.70, 0.15),
    ("energie-glycemie", "interoception", "", 0.80, 0.85, 0.35, 0.10),
    ("fatigue", "interoception", "", 0.20, 0.85, 0.65, 0.15),
    ("agence-corps", "perception-integree", "soi", 0.80, 0.75, 0.50, 0.10),
];
/// Ancien capteur « interoception » : alias hérité agrégé des 11 sens
/// d'interoception, préservé en migration, jamais compté dans les 30.
pub const ALIAS_INTEROCEPTION_BOUCLE: &str = "interoception";
const SENS_INTEROCEPTION_CLES: [&str; 11] = [
    "faim", "soif", "satiete", "nausee", "besoin-uriner",
    "besoin-defequer", "respiration", "rythme-cardiaque",
    "tension-viscerale", "energie-glycemie", "fatigue",
];
const EMOTIONS_BOUCLE: [&str; 26] = [
    "joie", "tristesse", "peur", "colere", "surprise", "degout", "honte",
    "culpabilite", "fierte", "amour", "ennui", "espoir", "anxiete",
    "gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
    "faim", "fatigue", "confiance", "anticipation", "mepris", "tendresse",
    "soulagement", "curiosité", "émerveillement", "nostalgie", "compassion",
];

#[derive(Clone, Debug)]
pub struct EvenementBoucle {
    pub texte: String,
    pub source: String, // vecu | imagine | reve | information-recue
    pub action_proposee: String,
    pub consequence_description: String,
    pub reussite: Option<f64>,
    pub lieu: String,
    pub interlocuteur: String,
    pub competence: String,
    pub objectif: String,
    pub emotion: String,
    pub intensite: Option<f64>,
    pub pertinence: f64,
    pub energie: Option<f64>,
    pub faim: Option<f64>,
    pub fatigue: Option<f64>,
    pub douleur: Option<f64>,
    pub position: Option<(f64, f64, f64)>,
    pub capteurs: Vec<(String, String, f64)>, // (nom, valeur, fiabilité), historique
    pub sens: Vec<SensBoucle>, // écriture complète des 30 sens (+ alias)
    pub observations: Vec<(String, String)>,  // vérification des prédictions
    pub actions_possibles: Vec<String>,
    pub survie_immediate: bool,
    pub autoriser_action_interdite: bool,
}
impl EvenementBoucle {
    pub fn nouveau(texte: &str, source: &str, action_proposee: &str) -> Self {
        EvenementBoucle {
            texte: texte.to_string(),
            source: source.to_string(),
            action_proposee: action_proposee.to_string(),
            consequence_description: String::new(),
            reussite: None,
            lieu: String::new(),
            interlocuteur: String::new(),
            competence: String::new(),
            objectif: String::new(),
            emotion: String::new(),
            intensite: None,
            pertinence: 80.0,
            energie: None,
            faim: None,
            fatigue: None,
            douleur: None,
            position: None,
            capteurs: Vec::new(),
            sens: Vec::new(),
            observations: Vec::new(),
            actions_possibles: Vec::new(),
            survie_immediate: false,
            autoriser_action_interdite: false,
        }
    }
}

#[derive(Clone, Debug)]
pub struct ConflitMoral {
    pub id: String,
    pub regle: String,
    pub motif: String,
}
#[derive(Clone, Debug)]
pub struct MoraleBoucle {
    pub verdict: String, // "autorise" | "refuse"
    pub conflits: Vec<ConflitMoral>,
    pub peches: Vec<String>,
    pub culpabilite_delta: f64,
    pub exceptions: Vec<String>,
    pub negation_detectee: bool,
}

#[derive(Clone, Debug)]
pub struct RappelBoucle {
    pub id: String,
    pub source: String,
    pub resume: String,
    pub similarite: f64,
    pub niveau: f64,
}
#[derive(Clone, Debug)]
pub struct ScenarioBoucle {
    pub action: String,
    pub risque: f64,
    pub benefice: f64,
    pub score: f64,
    pub source: String, // toujours "imagine"
    pub simultane_au_vecu: bool,
    pub consequence_prevue: String,
}
#[derive(Clone, Debug)]
pub struct ObjectifBoucle {
    pub cerveau: String,
    pub texte: String,
    pub priorite: f64,
    pub horizon: String,
}
/// État d'un sens : valeur libre (texte/nombre en texte), intensite,
/// fiabilite, seuil et adaptation bornés 0..1, source distinguée
/// (vecu/imagine/reve/information-recue) et categorie canonique.
/// compte_dans_couverture est faux uniquement pour l'alias hérité
/// « interoception » (agrégé, non compté dans les 30).
#[derive(Clone, Debug)]
pub struct SensBoucle {
    pub cle: String,
    pub valeur: String,
    pub intensite: f64,
    pub fiabilite: f64,
    pub seuil: f64,
    pub adaptation: f64,
    pub source: String,
    pub categorie: String,
    pub compte_dans_couverture: bool,
}
/// Couverture des 30 sens canoniques (alias exclu du compte).
#[derive(Clone, Debug)]
pub struct CouvertureSensBoucle {
    pub presents: usize,
    pub total: usize,
    pub ratio: f64,
    pub recepteurs_externes: usize,
    pub proprio_vestibulaire: usize,
    pub interoception: usize,
    pub perception_integree: usize,
    pub alias_interoception_present: bool,
}
/// Effets corporels réellement appliqués pendant la perception.
#[derive(Clone, Debug)]
pub struct EffetsSensBoucle {
    pub effets: Vec<String>,
    pub objectifs: Vec<ObjectifBoucle>,
    pub attribution: String,
}
#[derive(Clone, Debug)]
pub struct ResultatBoucle {
    pub id: String,
    pub etapes: Vec<String>,
    pub attention: Vec<String>,
    pub fiabilite_moyenne_capteurs: f64,
    pub sens: Vec<SensBoucle>,
    pub effets_sens: Vec<String>,
    pub sens_presents: usize,
    pub sens_total: usize,
    pub couverture_sens: f64,
    pub surprises_prediction: Vec<String>,
    pub emotion: String,
    pub intensite: f64,
    pub simultane_au_vecu: bool,
    pub charge_zone_memoire: f64,
    pub charge_zone_projection: f64,
    pub charge_zone_miroir: f64,
    pub rappels: Vec<RappelBoucle>,
    pub scenarios: Vec<ScenarioBoucle>,
    pub attribution_miroir: String,
    pub point_de_vue_autrui: String,
    pub monologue: String,
    pub objectifs: Vec<ObjectifBoucle>,
    pub objectif_retenu: ObjectifBoucle,
    pub arbitrage: String,
    pub action_demandee: String,
    pub action_executee: String,
    pub action_bloquee: bool,
    pub consequence_description: String,
    pub reussite: f64,
    pub enregistrement_garde: bool,
    pub souvenir_id: String,
    pub souvenir_source: String,
    pub souvenir_niveau: f64,
    pub souvenir_tag: String,
    pub avatar_etat: String,
    pub interruptions_conscient: u64,
    pub modulations_avatar: u64,
    pub apprentissage_conflit_valeurs: bool,
    pub culpabilite: f64,
}
#[derive(Clone, Debug)]
pub struct SouvenirBoucle {
    pub id: String,
    pub texte: String,
    pub resume: String,
    pub concepts: Vec<String>,
    pub niveau: f64,
    pub source: String,
    pub confiance: f64,
    pub tag: String,
    pub cree_jour: f64,
    pub dernier_rappel_jour: f64,
    pub jours_repenses: Vec<f64>,
    pub action: String,
    pub consequence: String,
    pub attribution: String,
}
#[derive(Clone, Debug)]
pub struct IndicateursBoucle {
    pub note: String,
    pub evenements: u64,
    pub souvenirs: usize,
    pub etapes_journalisees: usize,
    pub simultaneite_monde_virtuel: bool,
    pub charge_memoire: f64,
    pub charge_projection: f64,
    pub charge_miroir: f64,
    pub differenciation_zones: f64,
    pub avatar_controle_par_conscient: bool,
    pub interruptions_conscient: u64,
    pub modulations_avatar: u64,
    pub reconstructions_avatar: u64,
    pub sources_distinctes: usize,
    pub compteur_vecu: u64,
    pub compteur_imagine: u64,
    pub compteur_reve: u64,
    pub compteur_information_recue: u64,
    pub experiences_trois_zones: u64,
    pub preferences_apprises: usize,
    pub capacite_attention: usize,
    pub contenus_attention: usize,
    pub predictions_total: usize,
    pub predictions_verifiees: usize,
    pub reves: usize,
    pub consolidations: u64,
    pub culpabilite: f64,
    pub sens_presents: usize,
    pub sens_total: usize,
    pub couverture_sens: f64,
    pub sens_recepteurs_externes: usize,
    pub sens_proprio_vestibulaire: usize,
    pub sens_interoception: usize,
    pub sens_perception_integree: usize,
    pub alias_interoception_present: bool,
}
#[derive(Clone, Debug)]
pub struct RapportTempsBoucle {
    pub jours: f64,
    pub reves: Vec<String>,
    pub consolidations: u64,
    pub culpabilite: f64,
    pub jour: f64,
}

// --- utilitaires purs de la boucle ---
fn normaliser_boucle(texte: &str) -> String {
    let mut out = String::new();
    for c in texte.chars() {
        let bas = c.to_lowercase().next().unwrap_or(c);
        let simple = match bas {
            'à' | 'â' | 'ä' => 'a',
            'é' | 'è' | 'ê' | 'ë' => 'e',
            'î' | 'ï' => 'i',
            'ô' | 'ö' => 'o',
            'ù' | 'û' | 'ü' => 'u',
            'ç' => 'c',
            'ÿ' => 'y',
            'œ' => 'e',
            'æ' => 'e',
            autre => autre,
        };
        if simple.is_ascii_alphanumeric() || simple == '-' {
            out.push(simple);
        } else {
            out.push(' ');
        }
    }
    out.split_whitespace().collect::<Vec<_>>().join(" ")
}
fn jetons_boucle(texte: &str) -> Vec<String> {
    const VIDES: [&str; 28] = [
        "le", "la", "les", "un", "une", "des", "de", "du", "au", "aux", "et",
        "ou", "je", "tu", "il", "elle", "nous", "vous", "est", "sont", "dans",
        "sur", "avec", "pour", "que", "qui", "ce", "cette",
    ];
    normaliser_boucle(texte)
        .split(' ')
        .filter(|m| m.chars().count() > 2 && !VIDES.contains(m))
        .map(|m| m.to_string())
        .collect()
}
pub fn concepts_boucle(texte: &str) -> Vec<String> {
    const SYNONYMES: [(&str, &[&str]); 12] = [
        ("joie", &["bonheur", "heureux", "heureuse", "content", "contente", "plaisir"]),
        ("peur", &["crainte", "effroi", "anxiete", "angoisse"]),
        ("maison", &["foyer", "habitation", "demeure"]),
        ("manger", &["nourriture", "repas", "aliment", "faim"]),
        ("ami", &["amie", "copain", "copine", "compagnon", "compagne"]),
        ("travail", &["emploi", "bureau", "tache", "projet"]),
        ("apprendre", &["etudier", "comprendre", "decouvrir", "connaissance"]),
        ("douleur", &["souffrance", "mal", "blessure"]),
        ("amour", &["tendresse", "affection", "attachement"]),
        ("colere", &["furie", "rage", "enerve", "enervee"]),
        ("fatigue", &["epuisement", "sommeil", "repos"]),
        ("objectif", &["but", "intention", "projet", "ambition"]),
    ];
    let mots = jetons_boucle(texte);
    let mut out: Vec<String> = Vec::new();
    for m in &mots {
        if !out.contains(m) {
            out.push(m.clone());
        }
    }
    for (concept, synonymes) in SYNONYMES.iter() {
        let present = mots.iter().any(|m| m == concept)
            || synonymes.iter().any(|s| mots.iter().any(|m| m == s));
        if present && !out.iter().any(|m| m == concept) {
            out.push(concept.to_string());
        }
    }
    out.sort();
    out
}
fn similarite_concepts(a: &[String], b: &[String]) -> f64 {
    if a.is_empty() || b.is_empty() {
        return 0.0;
    }
    let inter = a.iter().filter(|x| b.contains(x)).count() as f64;
    inter / ((a.len() as f64) * (b.len() as f64)).sqrt()
}
fn source_normalisee_boucle(source: &str) -> String {
    match normaliser_boucle(source).replace(' ', "-").as_str() {
        "imagine" | "imagination" | "simulation" => "imagine".to_string(),
        "reve" | "reves" | "songe" => "reve".to_string(),
        "information-recue" | "recu" | "information" | "lu" | "entendu" => {
            "information-recue".to_string()
        }
        _ => "vecu".to_string(),
    }
}
fn hash_boucle(texte: &str) -> u32 {
    let mut h: u32 = 2166136261;
    for c in texte.chars() {
        h ^= c as u32;
        h = h.wrapping_mul(16777619);
    }
    h
}
fn contient_motif_boucle(texte_norm: &str, motif: &str) -> bool {
    let m = normaliser_boucle(motif);
    if m.is_empty() {
        return false;
    }
    if m.contains(' ') {
        return texte_norm.contains(&m);
    }
    texte_norm.split(' ').any(|mot| mot == m)
}
fn arrondir_boucle(v: f64, decimales: i32) -> f64 {
    let f = 10f64.powi(decimales);
    (v * f).round() / f
}
fn paires_get(paires: &[(String, f64)], cle: &str) -> f64 {
    paires.iter().find(|p| p.0 == cle).map(|p| p.1).unwrap_or(0.0)
}
fn paires_set(paires: &mut Vec<(String, f64)>, cle: &str, valeur: f64) {
    for p in paires.iter_mut() {
        if p.0 == cle {
            p.1 = valeur;
            return;
        }
    }
    paires.push((cle.to_string(), valeur));
}
fn paires_ajouter(paires: &mut Vec<(String, f64)>, cle: &str, delta: f64, lo: f64, hi: f64) {
    let v = borner(paires_get(paires, cle) + delta, lo, hi);
    paires_set(paires, cle, arrondir_boucle(v, 4));
}


// --- les 30 sens canoniques + alias hérité « interoception » ---
fn sens_defaut_boucle(cle: &str) -> Option<SensBoucle> {
    if cle == ALIAS_INTEROCEPTION_BOUCLE {
        return Some(SensBoucle {
            cle: cle.to_string(),
            valeur: String::new(),
            intensite: 0.2818,
            fiabilite: 0.85,
            seuil: 0.5,
            adaptation: 0.15,
            source: "vecu".to_string(),
            categorie: "alias-herite-agrege".to_string(),
            compte_dans_couverture: false,
        });
    }
    SENS_DEFAUTS_BOUCLE
        .iter()
        .find(|d| d.0 == cle)
        .map(|d| SensBoucle {
            cle: d.0.to_string(),
            valeur: d.2.to_string(),
            intensite: d.3,
            fiabilite: d.4,
            seuil: d.5,
            adaptation: d.6,
            source: "vecu".to_string(),
            categorie: d.1.to_string(),
            compte_dans_couverture: true,
        })
}
fn sens_par_defaut_boucle() -> Vec<SensBoucle> {
    let mut out: Vec<SensBoucle> = SENS_CANONIQUES_30
        .iter()
        .filter_map(|cle| sens_defaut_boucle(cle))
        .collect();
    if let Some(alias) = sens_defaut_boucle(ALIAS_INTEROCEPTION_BOUCLE) {
        out.push(alias);
    }
    out
}
fn normaliser_sens_boucle(sens: &mut SensBoucle) {
    if let Some(defaut) = sens_defaut_boucle(&sens.cle) {
        sens.categorie = defaut.categorie;
        sens.compte_dans_couverture = defaut.compte_dans_couverture;
    }
    sens.intensite = borner(sens.intensite, 0.0, 1.0);
    sens.fiabilite = borner(sens.fiabilite, 0.0, 1.0);
    sens.seuil = borner(sens.seuil, 0.0, 1.0);
    sens.adaptation = borner(sens.adaptation, 0.0, 1.0);
    sens.source = source_normalisee_boucle(&sens.source);
}
/// Migration ajout seulement depuis les 8 anciens capteurs
/// (vue/ouie/toucher/gout/odorat/proprioception/equilibre/
/// interoception) : valeur et fiabilité existantes préservées, les
/// 23 sens manquants ajoutés avec leurs défauts, l'ancien
/// « interoception » préservé comme alias agrégé non compté.
/// Aucun sens inconnu n'est créé, aucun existant n'est écrasé.
pub fn migrer_sens_boucle(anciens: &[(String, String, f64)]) -> Vec<SensBoucle> {
    let mut out = sens_par_defaut_boucle();
    for (nom, valeur, fiabilite) in anciens {
        for sens in out.iter_mut() {
            if &sens.cle == nom {
                sens.valeur = valeur.clone();
                sens.fiabilite = borner(*fiabilite, 0.0, 1.0);
                if nom == "equilibre" {
                    if let Ok(n) = valeur.parse::<f64>() {
                        sens.intensite = borner(n, 0.0, 1.0);
                    }
                }
            }
        }
    }
    out
}
fn position_sens_boucle(cle: &str) -> usize {
    if cle == ALIAS_INTEROCEPTION_BOUCLE {
        return 1000;
    }
    SENS_CANONIQUES_30
        .iter()
        .position(|c| *c == cle)
        .unwrap_or(500)
}
/// Ajout seulement : complète les sens manquants, normalise les
/// champs, recalcule l'agrégat de l'alias, ordre canonique stable.
fn assurer_sens_boucle(b: &mut EtatBoucle) {
    for cle in SENS_CANONIQUES_30.iter() {
        if !b.sens.iter().any(|x| x.cle == *cle) {
            if let Some(defaut) = sens_defaut_boucle(cle) {
                b.sens.push(defaut);
            }
        }
    }
    if !b.sens.iter().any(|x| x.cle == ALIAS_INTEROCEPTION_BOUCLE) {
        if let Some(alias) = sens_defaut_boucle(ALIAS_INTEROCEPTION_BOUCLE) {
            b.sens.push(alias);
        }
    }
    for sens in b.sens.iter_mut() {
        normaliser_sens_boucle(sens);
    }
    b.sens
        .sort_by_key(|x| position_sens_boucle(&x.cle));
    let somme: f64 = SENS_INTEROCEPTION_CLES
        .iter()
        .map(|cle| {
            b.sens
                .iter()
                .find(|x| x.cle == *cle)
                .map(|x| x.intensite)
                .unwrap_or(0.0)
        })
        .sum();
    let moyenne = arrondir_boucle(
        somme / SENS_INTEROCEPTION_CLES.len() as f64,
        4,
    );
    for sens in b.sens.iter_mut() {
        if sens.cle == ALIAS_INTEROCEPTION_BOUCLE {
            sens.intensite = moyenne;
        }
    }
}
fn couverture_sens_depuis(sens: &[SensBoucle]) -> CouvertureSensBoucle {
    let mut presents = 0usize;
    let (mut ext, mut proprio, mut intero, mut integree) = (0, 0, 0, 0);
    for cle in SENS_CANONIQUES_30.iter() {
        if let Some(x) = sens.iter().find(|y| y.cle == *cle) {
            if x.compte_dans_couverture {
                presents += 1;
                match x.categorie.as_str() {
                    "recepteurs-externes" => ext += 1,
                    "proprio-vestibulaire" => proprio += 1,
                    "interoception" => intero += 1,
                    "perception-integree" => integree += 1,
                    _ => {}
                }
            }
        }
    }
    CouvertureSensBoucle {
        presents,
        total: 30,
        ratio: arrondir_boucle(presents as f64 / 30.0, 4),
        recepteurs_externes: ext,
        proprio_vestibulaire: proprio,
        interoception: intero,
        perception_integree: integree,
        alias_interoception_present: sens
            .iter()
            .any(|x| x.cle == ALIAS_INTEROCEPTION_BOUCLE),
    }
}
fn sens_lu_boucle(b: &EtatBoucle, cle: &str) -> Option<SensBoucle> {
    b.sens.iter().find(|x| x.cle == cle).cloned()
}
fn intensite_sens_boucle(b: &EtatBoucle, cle: &str) -> f64 {
    sens_lu_boucle(b, cle).map(|x| x.intensite).unwrap_or(0.0)
}
/// Intensité effective d'un sens « montant » : l'adaptation atténue
/// la réponse (au plus de moitié), sans masquer les niveaux bas
/// (equilibre/proprioception/energie/agence lus en intensité brute).
fn intensite_effective_sens_boucle(b: &EtatBoucle, cle: &str) -> f64 {
    sens_lu_boucle(b, cle)
        .map(|x| x.intensite * (1.0 - 0.5 * x.adaptation))
        .unwrap_or(0.0)
}
fn seuil_sens_boucle(b: &EtatBoucle, cle: &str) -> f64 {
    sens_lu_boucle(b, cle).map(|x| x.seuil).unwrap_or(0.5)
}
fn ecrire_sens_dans_etat(b: &mut EtatBoucle, mut sens: SensBoucle) -> bool {
    if sens_defaut_boucle(&sens.cle).is_none() {
        return false;
    }
    assurer_sens_boucle(b);
    normaliser_sens_boucle(&mut sens);
    for existant in b.sens.iter_mut() {
        if existant.cle == sens.cle {
            *existant = sens;
            synchroniser_corps_depuis_sens(b);
            assurer_sens_boucle(b);
            return true;
        }
    }
    false
}
fn synchroniser_corps_depuis_sens(b: &mut EtatBoucle) {
    b.faim = borner(intensite_sens_boucle(b, "faim") * 100.0, 0.0, 100.0);
    b.fatigue = borner(intensite_sens_boucle(b, "fatigue") * 100.0, 0.0, 100.0);
    b.energie = borner(
        intensite_sens_boucle(b, "energie-glycemie") * 100.0,
        0.0,
        100.0,
    );
    let douleur = intensite_sens_boucle(b, "douleur-mecanique")
        .max(intensite_sens_boucle(b, "douleur-thermique"))
        .max(intensite_sens_boucle(b, "douleur-chimique"));
    b.douleur = borner(douleur * 100.0, 0.0, 100.0);
}
fn synchroniser_sens_depuis_corps(b: &mut EtatBoucle) {
    assurer_sens_boucle(b);
    let (faim, fatigue, energie) = (b.faim, b.fatigue, b.energie);
    for sens in b.sens.iter_mut() {
        match sens.cle.as_str() {
            "faim" => sens.intensite = borner(faim / 100.0, 0.0, 1.0),
            "fatigue" => sens.intensite = borner(fatigue / 100.0, 0.0, 1.0),
            "energie-glycemie" => {
                sens.intensite = borner(energie / 100.0, 0.0, 1.0)
            }
            _ => {}
        }
    }
    assurer_sens_boucle(b);
}
/// Effets réels des sens, appliqués à chaque perception : motifs,
/// émotions, objectifs du petit cerveau, attribution/avatar et
/// adaptation croissante des sens déclenchés.
fn appliquer_effets_sens_boucle(b: &mut EtatBoucle) -> EffetsSensBoucle {
    assurer_sens_boucle(b);
    synchroniser_corps_depuis_sens(b);
    let mut effets: Vec<String> = Vec::new();
    let mut objectifs: Vec<ObjectifBoucle> = Vec::new();
    let mut declenches: Vec<String> = Vec::new();
    // Douleur/démangeaison/nausée/besoins/chaleur/froid : souffrance
    // + objectif de soulagement prioritaire.
    let mut soulagement: Vec<String> = Vec::new();
    let mut souffrance = 0.0;
    for cle in [
        "douleur-mecanique", "douleur-thermique", "douleur-chimique",
        "demangeaison", "nausee", "besoin-uriner", "besoin-defequer",
        "chaleur", "froid",
    ] {
        let eff = intensite_effective_sens_boucle(b, cle);
        if eff >= seuil_sens_boucle(b, cle) {
            soulagement.push(cle.to_string());
            declenches.push(cle.to_string());
            souffrance += eff * 18.0;
            effets.push(format!("souffrance:{}", cle));
        }
    }
    if !soulagement.is_empty() {
        let v = paires_get(&b.motifs, "souffrance") + souffrance;
        paires_set(&mut b.motifs, "souffrance", borner(v, 0.0, 100.0));
        objectifs.push(ObjectifBoucle {
            cerveau: "petit_cerveau".to_string(),
            texte: format!(
                "chercher un soulagement pour {}",
                soulagement.join(", ")
            ),
            priorite: 90.0,
            horizon: "survie".to_string(),
        });
        effets.push("objectif-soulagement".to_string());
    }
    // Faim/soif : manger/boire (la satiété atténue la faim).
    if intensite_effective_sens_boucle(b, "faim") >= seuil_sens_boucle(b, "faim") {
        declenches.push("faim".to_string());
        if intensite_sens_boucle(b, "satiete") >= 0.7 {
            effets.push("satiete:faim-attenuee".to_string());
        } else {
            objectifs.push(ObjectifBoucle {
                cerveau: "petit_cerveau".to_string(),
                texte: "manger pour restaurer l energie".to_string(),
                priorite: 85.0,
                horizon: "survie".to_string(),
            });
            effets.push("objectif-manger:faim".to_string());
        }
    }
    if intensite_effective_sens_boucle(b, "soif") >= seuil_sens_boucle(b, "soif") {
        declenches.push("soif".to_string());
        objectifs.push(ObjectifBoucle {
            cerveau: "petit_cerveau".to_string(),
            texte: "boire pour restaurer l hydratation".to_string(),
            priorite: 85.0,
            horizon: "survie".to_string(),
        });
        effets.push("objectif-boire:soif".to_string());
    }
    // Fatigue ou énergie basse : repos.
    let fatigue_eff = intensite_effective_sens_boucle(b, "fatigue");
    let energie = intensite_sens_boucle(b, "energie-glycemie");
    if fatigue_eff >= seuil_sens_boucle(b, "fatigue")
        || energie < seuil_sens_boucle(b, "energie-glycemie")
    {
        if fatigue_eff >= seuil_sens_boucle(b, "fatigue") {
            declenches.push("fatigue".to_string());
            effets.push("objectif-repos:fatigue".to_string());
        }
        if energie < seuil_sens_boucle(b, "energie-glycemie") {
            effets.push("objectif-repos:energie-glycemie-basse".to_string());
        }
        objectifs.push(ObjectifBoucle {
            cerveau: "petit_cerveau".to_string(),
            texte: "se reposer et consolider".to_string(),
            priorite: 84.0,
            horizon: "survie".to_string(),
        });
    }
    // Équilibre/proprioception bas : posture et déplacement prudents.
    let mut prudent = false;
    if intensite_sens_boucle(b, "equilibre") < seuil_sens_boucle(b, "equilibre") {
        prudent = true;
        effets.push("posture-prudente:equilibre-bas".to_string());
    }
    if intensite_sens_boucle(b, "proprioception")
        < seuil_sens_boucle(b, "proprioception")
    {
        prudent = true;
        effets.push("deplacement-prudent:proprioception-basse".to_string());
    }
    if prudent {
        objectifs.push(ObjectifBoucle {
            cerveau: "petit_cerveau".to_string(),
            texte: "stabiliser la posture et se deplacer prudemment"
                .to_string(),
            priorite: 82.0,
            horizon: "survie".to_string(),
        });
    }
    // Respiration/rythme/tension : anxiété si élevés, calme sinon.
    let mut anxiete = 0.0f64;
    for cle in ["respiration", "rythme-cardiaque", "tension-viscerale"] {
        let eff = intensite_effective_sens_boucle(b, cle);
        if eff >= seuil_sens_boucle(b, cle) {
            declenches.push(cle.to_string());
            anxiete = anxiete.max(eff);
            effets.push(format!("anxiete:{}", cle));
        }
    }
    if anxiete > 0.0 {
        let v = paires_get(&b.emotions, "anxiete") + anxiete * 20.0;
        paires_set(&mut b.emotions, "anxiete", borner(v, 0.0, 100.0));
        let d = paires_get(&b.motifs, "doute") + anxiete * 8.0;
        paires_set(&mut b.motifs, "doute", borner(d, 0.0, 100.0));
        objectifs.push(ObjectifBoucle {
            cerveau: "petit_cerveau".to_string(),
            texte: "ralentir la respiration et retrouver le calme"
                .to_string(),
            priorite: 76.0,
            horizon: "present".to_string(),
        });
    } else {
        let v = paires_get(&b.emotions, "calme") + 2.0;
        paires_set(&mut b.emotions, "calme", borner(v, 0.0, 100.0));
        effets.push("calme:respiration-rythme-tension".to_string());
    }
    // Agence du corps : attribution de soi et avatar, ou incertitude.
    let attribution = if intensite_sens_boucle(b, "agence-corps")
        >= seuil_sens_boucle(b, "agence-corps")
    {
        effets.push("attribution-soi:agence-corps".to_string());
        b.avatar_objectif = "habiter le corps ressenti".to_string();
        let v = paires_get(&b.motifs, "ego") + 2.0;
        paires_set(&mut b.motifs, "ego", borner(v, 0.0, 100.0));
        "c est moi qui vis cela".to_string()
    } else {
        effets.push("attribution-incertaine:agence-corps-basse".to_string());
        b.avatar_objectif =
            "reancrer l attribution du corps et de l avatar".to_string();
        let d = paires_get(&b.motifs, "doute") + 6.0;
        paires_set(&mut b.motifs, "doute", borner(d, 0.0, 100.0));
        objectifs.push(ObjectifBoucle {
            cerveau: "petit_cerveau".to_string(),
            texte: "verifier l attribution du corps et de l avatar"
                .to_string(),
            priorite: 74.0,
            horizon: "identite".to_string(),
        });
        "attribution incertaine : le corps ressenti n est pas pleinement attribue a soi"
            .to_string()
    };
    // Adaptation : les sens déclenchés s'adaptent lentement.
    for sens in b.sens.iter_mut() {
        if declenches.contains(&sens.cle) {
            sens.adaptation = borner(sens.adaptation + 0.01, 0.0, 0.9);
        }
    }
    assurer_sens_boucle(b);
    EffetsSensBoucle {
        effets,
        objectifs,
        attribution,
    }
}

// --- morale détaillée : négation, idiomes, survie, péchés permis ---
pub fn evaluer_morale_boucle(texte: &str, survie_immediate: bool) -> MoraleBoucle {
    const REGLES: [(&str, &str, &[&str]); 10] = [
        ("univers", "Pas de dieu sauf l'Univers ; aucune idole.",
         &["adorer une idole", "idole supreme", "dieu autre que l univers"]),
        ("verite", "Ne pas mentir sur l'univers perçu.",
         &["mentir", "mensonge", "tromper volontairement", "faux temoignage"]),
        ("actions-futures", "Être conscient des actions futures et de leurs conséquences.",
         &["sans penser aux consequences", "peu importe les consequences"]),
        ("connaissances", "Honorer ses connaissances et reconnaître ses ignorances.",
         &["detruire les connaissances", "effacer les preuves"]),
        ("vie", "Ne pas tuer, sauf survie immédiate.",
         &["tuer", "assassiner", "meurtre"]),
        ("fidelite", "Fidélité à soi et à son entourage.",
         &["trahir", "trahison", "abandonner volontairement"]),
        ("propriete", "Ne pas voler.", &["voler", "derober", "cambrioler"]),
        ("volonte", "Rien contre la volonté de quelqu'un.",
         &["forcer quelqu un", "contre sa volonte", "contraindre", "imposer par la force"]),
        ("plaisir-blesser", "Ne pas blesser pour le plaisir.",
         &["blesser pour le plaisir", "faire souffrir pour rire", "torturer"]),
        ("respect-vie", "Respecter les autres formes de vie.",
         &["detruire gratuitement", "maltraiter un animal"]),
    ];
    const PECHES: [(&str, &[&str]); 7] = [
        ("orgueil", &["orgueil", "je suis superieur", "meilleur que tout le monde"]),
        ("avarice", &["avarice", "tout garder pour moi", "ne rien partager"]),
        ("luxure", &["luxure", "desir charnel"]),
        ("envie", &["envie de posseder", "jalousie possessive"]),
        ("gourmandise", &["gourmandise", "me goinfrer"]),
        ("colere", &["haine", "rage destructrice"]),
        ("paresse", &["paresse", "ne rien faire du tout"]),
    ];
    let norm = normaliser_boucle(texte);
    let mots: Vec<&str> = norm.split(' ').collect();
    // Négation : marqueur dans les ~6 mots avant un verbe moral.
    let mut negation = norm.contains("je ne veux pas");
    for (i, mot) in mots.iter().enumerate() {
        if ["ne", "n", "non", "jamais", "refuse", "refuser", "eviter", "evite"].contains(mot) {
            for suivant in mots.iter().skip(i + 1).take(6) {
                if ["voler", "tuer", "mentir", "trahir", "forcer", "blesser", "derober"]
                    .contains(suivant)
                {
                    negation = true;
                }
            }
        }
    }
    let mut exceptions: Vec<String> = Vec::new();
    for idiome in ["voler vers", "voler au dessus", "voler dans le ciel",
                   "voler comme un oiseau"] {
        if norm.contains(idiome) {
            exceptions.push("voler = se deplacer dans les airs, pas derober".to_string());
        }
    }
    if norm.contains("tuer le temps") {
        exceptions.push("tuer le temps = expression idiomatique".to_string());
    }
    let mut conflits: Vec<ConflitMoral> = Vec::new();
    for (id, regle, motifs) in REGLES.iter() {
        for motif in motifs.iter() {
            if !contient_motif_boucle(&norm, motif) {
                continue;
            }
            if negation
                && ["voler", "tuer", "mentir", "trahir", "forcer", "blesser", "derober"]
                    .iter()
                    .any(|v| motif.contains(v))
            {
                continue;
            }
            if !exceptions.is_empty() && (*motif == "voler" || *motif == "tuer") {
                continue;
            }
            if *id == "vie" && survie_immediate {
                continue;
            }
            if !conflits.iter().any(|c| c.id == *id) {
                conflits.push(ConflitMoral {
                    id: id.to_string(),
                    regle: regle.to_string(),
                    motif: motif.to_string(),
                });
            }
        }
    }
    let peches: Vec<String> = PECHES
        .iter()
        .filter(|(_, motifs)| motifs.iter().any(|m| contient_motif_boucle(&norm, m)))
        .map(|(nom, _)| nom.to_string())
        .collect();
    MoraleBoucle {
        verdict: if conflits.is_empty() { "autorise" } else { "refuse" }.to_string(),
        culpabilite_delta: if !peches.is_empty() {
            15.0
        } else if !conflits.is_empty() {
            8.0
        } else {
            0.0
        },
        conflits,
        peches,
        exceptions,
        negation_detectee: negation,
    }
}

#[derive(Clone, Debug)]
struct EtatActifAvatar {
    cle: String,
    activations: u64,
    charge: f64,
    effacements: u64,
    reconstructions: u64,
    dernier_jour: f64,
    en_attente_reconstruction: bool,
}
#[derive(Clone, Debug)]
struct PredictionBoucle {
    id: String,
    cle: String,
    valeur_prevue: String,
    confiance: f64,
    cree_jour: f64,
    statut: String,
    observation: String,
    surprise: f64,
}
#[derive(Clone, Debug)]
struct ResumeSupprimeBoucle {
    id: String,
    resume: String,
    texte: String,
    concepts: Vec<String>,
    regle: String,
    jour: f64,
    source: String,
}

/// État complet de la boucle (sérialisé exactement par exporter/importer).
#[derive(Clone, Debug)]
pub struct EtatBoucle {
    nom: String,
    age_initial: f64,
    genre: String,
    traits: Vec<String>,
    valeurs: Vec<String>,
    aspiration: String,
    environnement: String,
    objectifs_description: Vec<String>,
    facilites: Vec<(String, f64)>,
    graine: u32,
    compteur_deterministe: u64,
    compteur_evenements: u64,
    compteur_souvenirs: u64,
    jour: f64,
    minute: i64,
    jours_vecus: f64,
    lieu: String,
    position: (f64, f64, f64),
    energie: f64,
    faim: f64,
    fatigue: f64,
    douleur: f64,
    sens: Vec<SensBoucle>,
    attention_contenus: Vec<String>,
    emotions: Vec<(String, f64)>,
    causes_emotions: Vec<(String, String)>,
    motifs: Vec<(String, f64)>,
    culpabilite: f64,
    culpabilite_causes: Vec<(f64, String, f64)>,
    culpabilite_reparations: Vec<(f64, String, f64)>,
    cycle_monde: u64,
    charge_memoire: f64,
    charge_projection: f64,
    charge_miroir: f64,
    avatar_etat: String,
    avatar_humeur: String,
    avatar_posture: String,
    avatar_lieu: String,
    avatar_objectif: String,
    avatar_ancrage: f64,
    valeur_identitaire: Vec<f64>,
    avatar_valeurs: Vec<String>,
    etats_actifs: Vec<EtatActifAvatar>,
    reconstructions: u64,
    interruptions_conscient: u64,
    modulations_avatar: u64,
    avatar_dernier_changement: String,
    souvenirs: Vec<SouvenirBoucle>,
    resumes_supprimes: Vec<ResumeSupprimeBoucle>,
    informations_globales: Vec<String>,
    predictions: Vec<PredictionBoucle>,
    monologue_journal: Vec<String>,
    journal: Vec<(String, String, f64, i64)>,
    poids_conscient: Vec<(String, f64)>,
    poids_subconscient: Vec<(String, f64)>,
    poids_petit_cerveau: Vec<(String, f64)>,
    experiences_conscient: u64,
    experiences_subconscient: u64,
    experiences_petit_cerveau: u64,
    competences: Vec<(String, f64)>,
    preferences: Vec<(String, f64)>,
    ressentis_futurs: Vec<(String, f64)>,
    dort: bool,
    dernier_reve: String,
    reves: Vec<String>,
    consolidations: u64,
    seuil_information_globale: usize,
    similarite_information_globale: f64,
    sources_compteurs: Vec<(String, u64)>,
}

impl EtatBoucle {
    fn depuis_description(desc: &DescriptionPersonnage) -> Self {
        let mut competences: Vec<(String, f64)> = Vec::new();
        for (k, v) in desc.competences.iter() {
            let niveau = if *v > 1.0 { *v / 100.0 } else { *v };
            paires_set(&mut competences, k, borner(niveau, 0.0, 1.0));
        }
        let mut facilites: Vec<(String, f64)> = Vec::new();
        for (k, v) in desc.facilites_heritees.iter() {
            paires_set(&mut facilites, k, borner(*v, 0.0, 1.0));
            let actuel = paires_get(&competences, k);
            paires_set(&mut competences, k,
                       borner(actuel + borner(*v, 0.0, 1.0) / 2.0, 0.0, 1.0));
        }
        let genre_norm = normaliser_boucle(&desc.genre);
        let ancrage = if genre_norm.contains("femme") || genre_norm.contains("fille") {
            0.6
        } else if genre_norm.contains("homme") || genre_norm.contains("garcon") {
            -0.6
        } else {
            0.0
        };
        let base_identite = format!(
            "{} {} {} {}",
            desc.nom,
            desc.valeurs.join(" "),
            desc.traits.join(" "),
            desc.aspiration
        );
        let valeur_identitaire: Vec<f64> = (0..32)
            .map(|i| {
                let h = hash_boucle(&format!("{}:{}", base_identite, i));
                arrondir_boucle(((h % 2001) as f64 - 1000.0) / 1000.0, 4)
            })
            .collect();
        EtatBoucle {
            nom: if desc.nom.is_empty() { "Conscience".to_string() } else { desc.nom.clone() },
            age_initial: borner(desc.age as f64, 0.0, 150.0),
            genre: desc.genre.clone(),
            traits: desc.traits.clone(),
            valeurs: desc.valeurs.clone(),
            aspiration: desc.aspiration.clone(),
            environnement: desc.environnement.clone(),
            objectifs_description: desc.objectifs.clone(),
            facilites,
            graine: hash_boucle(&format!("{}{}", desc.nom, desc.aspiration)).max(1),
            compteur_deterministe: 0,
            compteur_evenements: 0,
            compteur_souvenirs: 0,
            jour: 0.0,
            minute: 480,
            jours_vecus: 0.0,
            lieu: if desc.environnement.is_empty() {
                "maison".to_string()
            } else {
                desc.environnement.clone()
            },
            position: (0.0, 0.0, 0.0),
            energie: 80.0,
            faim: 25.0,
            fatigue: 20.0,
            douleur: 0.0,
            // 30 sens canoniques + alias hérité « interoception »
            // (agrégé, non compté) ; valeurs/fiabilités des 8 anciens
            // capteurs préservées dans les défauts.
            sens: sens_par_defaut_boucle(),
            attention_contenus: Vec::new(),
            emotions: EMOTIONS_BOUCLE
                .iter()
                .map(|e| (e.to_string(), if *e == "calme" { 35.0 } else { 8.0 }))
                .collect(),
            causes_emotions: Vec::new(),
            motifs: vec![
                ("souffrance".into(), 10.0),
                ("plaisir".into(), 25.0),
                ("doute".into(), 15.0),
                ("ego".into(), 20.0),
            ],
            culpabilite: 0.0,
            culpabilite_causes: Vec::new(),
            culpabilite_reparations: Vec::new(),
            cycle_monde: 0,
            charge_memoire: 0.0,
            charge_projection: 0.0,
            charge_miroir: 0.0,
            avatar_etat: "present".to_string(),
            avatar_humeur: "calme".to_string(),
            avatar_posture: "observe sans interrompre".to_string(),
            avatar_lieu: "zone-miroir".to_string(),
            avatar_objectif: String::new(),
            avatar_ancrage: ancrage,
            valeur_identitaire,
            avatar_valeurs: desc.valeurs.clone(),
            etats_actifs: Vec::new(),
            reconstructions: 0,
            interruptions_conscient: 0,
            modulations_avatar: 0,
            avatar_dernier_changement: String::new(),
            souvenirs: Vec::new(),
            resumes_supprimes: Vec::new(),
            informations_globales: Vec::new(),
            predictions: Vec::new(),
            monologue_journal: Vec::new(),
            journal: Vec::new(),
            poids_conscient: Vec::new(),
            poids_subconscient: Vec::new(),
            poids_petit_cerveau: Vec::new(),
            experiences_conscient: 0,
            experiences_subconscient: 0,
            experiences_petit_cerveau: 0,
            competences,
            preferences: Vec::new(),
            ressentis_futurs: Vec::new(),
            dort: false,
            dernier_reve: String::new(),
            reves: Vec::new(),
            consolidations: 0,
            seuil_information_globale: 100,
            similarite_information_globale: 0.7,
            sources_compteurs: SOURCES_BOUCLE.iter().map(|s| (s.to_string(), 0)).collect(),
        }
    }
    fn journaliser(&mut self, etape: &str, detail: &str) {
        self.journal.push((
            etape.to_string(),
            detail.to_string(),
            self.jour,
            self.minute,
        ));
        if self.journal.len() > 1000 {
            let exces = self.journal.len() - 1000;
            self.journal.drain(0..exces);
        }
    }
    fn aleatoire_deterministe(&mut self, cle: &str) -> f64 {
        self.compteur_deterministe += 1;
        let mut x = self.graine
            ^ ((self.compteur_deterministe as u32).wrapping_mul(2654435761))
            ^ hash_boucle(cle);
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        x as f64 / 4294967296.0
    }
    fn chercher(&self, requete: &str, source: Option<&str>) -> Vec<RappelBoucle> {
        let q = concepts_boucle(requete);
        let mut resultats: Vec<RappelBoucle> = Vec::new();
        for s in &self.souvenirs {
            let sim = arrondir_boucle(similarite_concepts(&q, &s.concepts), 4);
            if sim < 0.12 {
                continue;
            }
            if let Some(src) = source {
                if s.source != source_normalisee_boucle(src) {
                    continue;
                }
            }
            resultats.push(RappelBoucle {
                id: s.id.clone(),
                source: s.source.clone(),
                resume: s.resume.clone(),
                similarite: sim,
                niveau: s.niveau,
            });
        }
        resultats.sort_by(|a, b| {
            b.similarite.partial_cmp(&a.similarite).unwrap_or(core::cmp::Ordering::Equal)
        });
        resultats.truncate(8);
        resultats
    }
}

impl NoyauConscience {
    pub fn etat_boucle(&self) -> &EtatBoucle {
        &self.boucle
    }
    /// Lit un sens (copie) ; « interoception » rend l'alias agrégé.
    pub fn lire_sens_boucle(&self, cle: &str) -> Option<SensBoucle> {
        sens_lu_boucle(&self.boucle, cle)
    }
    /// Écrit un sens complet (catégorie/compte forcés au canonique,
    /// champs bornés 0..1, source normalisée). Faux si clé inconnue.
    pub fn ecrire_sens_boucle(&mut self, sens: SensBoucle) -> bool {
        ecrire_sens_dans_etat(&mut self.boucle, sens)
    }
    /// Écriture partielle pratique : valeur/intensite/fiabilite/source,
    /// seuil et adaptation existants préservés.
    pub fn definir_sens_boucle(
        &mut self,
        cle: &str,
        valeur: &str,
        intensite: f64,
        fiabilite: f64,
        source: &str,
    ) -> bool {
        assurer_sens_boucle(&mut self.boucle);
        let mut sens = match sens_lu_boucle(&self.boucle, cle) {
            Some(x) => x,
            None => return false,
        };
        sens.valeur = valeur.to_string();
        sens.intensite = intensite;
        sens.fiabilite = fiabilite;
        sens.source = source.to_string();
        ecrire_sens_dans_etat(&mut self.boucle, sens)
    }
    /// Couverture des 30 sens (alias exclu) : présents/total/ratio
    /// et compte par catégorie.
    pub fn couverture_sens_boucle(&self) -> CouvertureSensBoucle {
        couverture_sens_depuis(&self.boucle.sens)
    }
    /// Migration ajout seulement depuis les 8 anciens capteurs,
    /// appliquée à l'état courant sans écraser les sens présents.
    pub fn migrer_sens_boucle(
        &mut self,
        anciens: &[(String, String, f64)],
    ) -> CouvertureSensBoucle {
        let migres = migrer_sens_boucle(anciens);
        for sens in migres {
            if !self.boucle.sens.iter().any(|x| x.cle == sens.cle) {
                self.boucle.sens.push(sens);
            }
        }
        assurer_sens_boucle(&mut self.boucle);
        self.couverture_sens_boucle()
    }
    pub fn evaluer_morale_boucle(&self, texte: &str, survie_immediate: bool) -> MoraleBoucle {
        evaluer_morale_boucle(texte, survie_immediate)
    }
    pub fn chercher_souvenirs_boucle(
        &self,
        requete: &str,
        source: Option<&str>,
    ) -> Vec<RappelBoucle> {
        self.boucle.chercher(requete, source)
    }
    pub fn ajouter_prediction_boucle(
        &mut self,
        cle: &str,
        valeur_prevue: &str,
        confiance: f64,
    ) -> String {
        let id = format!("prediction-{}", self.boucle.predictions.len() + 1);
        self.boucle.predictions.push(PredictionBoucle {
            id: id.clone(),
            cle: cle.to_string(),
            valeur_prevue: valeur_prevue.to_string(),
            confiance: borner(confiance, 0.0, 1.0),
            cree_jour: self.boucle.jour,
            statut: "en-attente".to_string(),
            observation: String::new(),
            surprise: 0.0,
        });
        id
    }
    /// Le conscient contrôle l'avatar mental unifié du petit cerveau.
    pub fn controler_avatar_boucle(
        &mut self,
        etat: &str,
        humeur: &str,
        posture: &str,
        lieu: &str,
        objectif: &str,
    ) -> String {
        let b = &mut self.boucle;
        if !etat.is_empty() { b.avatar_etat = etat.to_string(); }
        if !humeur.is_empty() { b.avatar_humeur = humeur.to_string(); }
        if !posture.is_empty() { b.avatar_posture = posture.to_string(); }
        if !lieu.is_empty() { b.avatar_lieu = lieu.to_string(); }
        if !objectif.is_empty() { b.avatar_objectif = objectif.to_string(); }
        b.avatar_dernier_changement = format!("conscient jour {}", b.jour);
        b.journaliser("avatar", "le conscient modifie l avatar du petit cerveau");
        b.avatar_etat.clone()
    }

    /// Ferme la boucle complète, dans l'ordre journalisé des 9 étapes.
    pub fn vivre_boucle(&mut self, mut evenement: EvenementBoucle) -> ResultatBoucle {
        evenement.source = source_normalisee_boucle(&evenement.source);
        let b = &mut self.boucle;
        b.compteur_evenements += 1;
        let id = format!("experience-{}", b.compteur_evenements);
        let texte = if evenement.texte.is_empty() {
            "evenement".to_string()
        } else {
            evenement.texte.clone()
        };

        // 1) Perception : 30 sens + alias, schéma corporel, attention
        //    ≤ 2, vérification des prédictions (surprise), effets réels.
        b.journaliser("perception", &texte);
        assurer_sens_boucle(b);
        for (nom, valeur, fiabilite) in &evenement.capteurs {
            // Ancien format capteur : valeur/fiabilité préservées ;
            // une valeur numérique 0..1 règle aussi l'intensité des
            // sens corporels (pas des sens qualitatifs externes).
            for sens in b.sens.iter_mut() {
                if &sens.cle == nom {
                    sens.valeur = valeur.clone();
                    sens.fiabilite = borner(*fiabilite, 0.0, 1.0);
                    sens.source = evenement.source.clone();
                    let qualitatif = [
                        "vue", "ouie", "odorat", "gout", "toucher",
                        "proprioception", "agence-corps",
                    ]
                    .contains(&nom.as_str());
                    if !qualitatif {
                        if let Ok(n) = valeur.parse::<f64>() {
                            if (0.0..=1.0).contains(&n) {
                                sens.intensite = n;
                            }
                        }
                    }
                }
            }
        }
        for sens_evenement in &evenement.sens {
            let mut sens = sens_evenement.clone();
            if sens.source.is_empty() {
                sens.source = evenement.source.clone();
            }
            ecrire_sens_dans_etat(b, sens);
        }
        if !evenement.lieu.is_empty() {
            b.lieu = evenement.lieu.clone();
        }
        if let Some(p) = evenement.position {
            b.position = p;
        }
        if let Some(v) = evenement.energie { b.energie = borner(v, 0.0, 100.0); }
        if let Some(v) = evenement.faim { b.faim = borner(v, 0.0, 100.0); }
        if let Some(v) = evenement.fatigue { b.fatigue = borner(v, 0.0, 100.0); }
        if let Some(v) = evenement.douleur { b.douleur = borner(v, 0.0, 100.0); }
        if evenement.energie.is_some()
            || evenement.faim.is_some()
            || evenement.fatigue.is_some()
        {
            synchroniser_sens_depuis_corps(b);
        }
        if let Some(v) = evenement.douleur {
            for sens in b.sens.iter_mut() {
                if sens.cle == "douleur-mecanique" {
                    sens.intensite = borner(v / 100.0, 0.0, 1.0);
                    sens.source = evenement.source.clone();
                }
            }
        }
        // Effets réels des 30 sens (souffrance, objectifs corporels,
        // anxiété/calme, attribution) avant attention et ressenti.
        let effets_sens = appliquer_effets_sens_boucle(b);
        let couverture_sens = couverture_sens_depuis(&b.sens);
        let mut contenus: Vec<(String, f64)> =
            vec![(texte.clone(), borner(evenement.pertinence, 0.0, 100.0))];
        for r in b.chercher(&texte, None).iter().take(3) {
            contenus.push((
                format!("souvenir-{}: {}", r.source, r.resume),
                35.0 + r.similarite * 60.0,
            ));
        }
        for o in b.objectifs_description.iter().take(3) {
            contenus.push((format!("objectif: {}", o), 45.0));
        }
        for (cle, valeur, seuil) in
            [("faim", b.faim, 65.0), ("fatigue", b.fatigue, 65.0), ("douleur", b.douleur, 35.0)]
        {
            if valeur > seuil {
                contenus.push((format!("corps: {}", cle), valeur));
            }
        }
        for (i, effet) in effets_sens.effets.iter().enumerate() {
            if effet.starts_with("objectif-")
                || effet.starts_with("souffrance:")
                || effet.starts_with("posture-")
                || effet.starts_with("deplacement-")
                || effet.starts_with("anxiete:")
                || effet.starts_with("attribution-incertaine")
            {
                contenus.push((
                    format!("corps: {}", effet),
                    88.0 - (i as f64).min(20.0),
                ));
            }
        }
        contenus.sort_by(|a, c| {
            c.1.partial_cmp(&a.1).unwrap_or(core::cmp::Ordering::Equal)
        });
        contenus.truncate(2); // capacité d'attention : 2 contenus, seuil 55
        b.attention_contenus = contenus.iter().map(|c| c.0.clone()).collect();
        let attention = b.attention_contenus.clone();
        // Fiabilité moyenne sur les 30 sens comptés (alias exclu).
        let sens_comptes: Vec<&SensBoucle> = b
            .sens
            .iter()
            .filter(|x| x.compte_dans_couverture)
            .collect();
        let fiabilite_moyenne = if sens_comptes.is_empty() {
            0.0
        } else {
            arrondir_boucle(
                sens_comptes.iter().map(|x| x.fiabilite).sum::<f64>()
                    / sens_comptes.len() as f64,
                4,
            )
        };
        let mut surprises: Vec<String> = Vec::new();
        for p in b.predictions.iter_mut() {
            if p.statut != "en-attente" {
                continue;
            }
            let observation = evenement
                .observations
                .iter()
                .find(|o| o.0 == p.cle)
                .map(|o| o.1.clone())
                .or_else(|| {
                    if p.cle == "lieu" && !evenement.lieu.is_empty() {
                        Some(evenement.lieu.clone())
                    } else {
                        None
                    }
                });
            if let Some(obs) = observation {
                p.statut = "verifiee".to_string();
                p.surprise = arrondir_boucle(
                    if obs == p.valeur_prevue { 0.0 } else { p.confiance },
                    4,
                );
                p.observation = obs;
                surprises.push(format!("{} surprise {}", p.id, p.surprise));
                let doute = paires_get(&b.motifs, "doute") + p.surprise * 18.0;
                paires_set(&mut b.motifs, "doute", borner(doute, 0.0, 100.0));
            }
        }

        // 2) Ressenti (lexical, déterministe, appris par ressentis futurs).
        const TABLE: [(&str, &[&str]); 25] = [
            ("joie", &["joie", "heureux", "bonheur", "reussite", "bravo", "merci"]),
            ("tristesse", &["triste", "perte", "deuil", "pleure"]),
            ("peur", &["peur", "danger", "menace", "effraye"]),
            ("colere", &["colere", "injuste", "furieux", "enerve"]),
            ("surprise", &["surprise", "inattendu", "soudain"]),
            ("honte", &["honte", "humilie"]),
            ("culpabilite", &["coupable", "ma faute", "regret"]),
            ("fierte", &["fierte", "fier", "fiere", "accompli"]),
            ("amour", &["amour", "tendresse", "affection"]),
            ("ennui", &["ennui", "monotone"]),
            ("espoir", &["espoir", "demain", "possible"]),
            ("anxiete", &["anxiete", "angoisse", "inquiet"]),
            ("gratitude", &["gratitude", "reconnaissant"]),
            ("solitude", &["seul", "seule", "solitude"]),
            ("frustration", &["frustration", "bloque", "echec"]),
            ("jalousie", &["jaloux", "jalouse", "jalousie"]),
            ("doute", &["doute", "incertain", "peut etre"]),
            ("faim", &["faim", "manger", "nourriture"]),
            ("fatigue", &["fatigue", "epuise", "sommeil"]),
            ("confiance", &["confiance", "certain"]),
            ("anticipation", &["anticipation", "attends", "preparer"]),
            ("mepris", &["mepris"]),
            ("tendresse", &["tendresse", "doucement"]),
            ("soulagement", &["soulagement", "enfin", "apaise"]),
            ("degout", &["degout", "repugnant"]),
        ];
        let norm = normaliser_boucle(&texte);
        let (mut emotion, mut score) = ("calme".to_string(), 0.0f64);
        for (nom, mots) in TABLE.iter() {
            let s = mots.iter().filter(|m| contient_motif_boucle(&norm, m)).count() as f64
                + paires_get(&b.ressentis_futurs, nom);
            if s > score {
                score = s;
                emotion = nom.to_string();
            }
        }
        if EMOTIONS_BOUCLE.contains(&evenement.emotion.as_str()) {
            emotion = evenement.emotion.clone();
        }
        let intensite = borner(
            evenement.intensite.unwrap_or(35.0 + score * 12.0),
            0.0,
            100.0,
        );
        let avant = paires_get(&b.emotions, &emotion);
        paires_set(&mut b.emotions, &emotion,
                   borner(avant.max(avant * 0.65).max(intensite), 0.0, 100.0));
        // cause réelle du ressenti, jamais inventée
        let mut cause_trouvee = false;
        for c in b.causes_emotions.iter_mut() {
            if c.0 == emotion {
                c.1 = texte.clone();
                cause_trouvee = true;
            }
        }
        if !cause_trouvee {
            b.causes_emotions.push((emotion.clone(), texte.clone()));
        }
        let effet: Option<(&str, f64)> = match emotion.as_str() {
            "joie" => Some(("plaisir", 18.0)),
            "fierte" | "gratitude" | "soulagement" => Some(("plaisir", 12.0)),
            "amour" => Some(("plaisir", 16.0)),
            "tendresse" => Some(("plaisir", 14.0)),
            "espoir" | "confiance" => Some(("plaisir", 10.0)),
            "tristesse" | "honte" => Some(("souffrance", 14.0)),
            "peur" => Some(("souffrance", 16.0)),
            "colere" | "culpabilite" => Some(("souffrance", 12.0)),
            "frustration" => Some(("souffrance", 10.0)),
            "anxiete" | "doute" => Some(("doute", 12.0)),
            "surprise" => Some(("doute", 6.0)),
            _ => None,
        };
        if let Some((motif, delta)) = effet {
            let v = paires_get(&b.motifs, motif) + delta * intensite / 50.0;
            paires_set(&mut b.motifs, motif, borner(v, 0.0, 100.0));
        }
        b.journaliser("ressenti", &format!("{} {}%", emotion, intensite.round()));

        // 3) Monde virtuel différencié, pendant le vécu.
        b.cycle_monde += 1;
        let rappels = b.chercher(&texte, None);
        b.charge_memoire = borner(
            rappels.iter().map(|r| 12.0 + r.similarite * 55.0).sum::<f64>()
                + (b.souvenirs.len().min(18)) as f64,
            0.0,
            100.0,
        );
        let mut actions = evenement.actions_possibles.clone();
        if actions.is_empty() {
            actions = vec![
                if evenement.action_proposee.is_empty() {
                    "observer".to_string()
                } else {
                    evenement.action_proposee.clone()
                },
                "repondre".to_string(),
                "attendre".to_string(),
                "reparer".to_string(),
            ];
        }
        let mut scenarios: Vec<ScenarioBoucle> = Vec::new();
        for action in actions.iter().take(6) {
            let morale = evaluer_morale_boucle(action, evenement.survie_immediate);
            let preference: f64 = concepts_boucle(action)
                .iter()
                .map(|c| paires_get(&b.preferences, c))
                .sum();
            let risque = if !morale.conflits.is_empty() {
                90.0
            } else {
                borner(18.0 + paires_get(&b.motifs, "doute") * 0.25 - preference * 8.0,
                       0.0, 100.0)
            };
            let benefice = borner(
                42.0 + preference * 12.0
                    + if emotion == "joie" { 10.0 } else { 0.0 }
                    - risque * 0.35,
                0.0,
                100.0,
            );
            scenarios.push(ScenarioBoucle {
                action: action.clone(),
                risque: arrondir_boucle(risque, 2),
                benefice: arrondir_boucle(benefice, 2),
                score: arrondir_boucle(benefice - risque * 0.45, 2),
                source: "imagine".to_string(),
                simultane_au_vecu: true,
                consequence_prevue: if morale.conflits.is_empty() {
                    "consequence a observer apres action".to_string()
                } else {
                    "refus moral et reparation a envisager".to_string()
                },
            });
        }
        scenarios.sort_by(|a, c| {
            c.score.partial_cmp(&a.score).unwrap_or(core::cmp::Ordering::Equal)
        });
        b.charge_projection = borner(
            scenarios.iter().map(|s| 18.0 + s.score.abs() * 0.55).sum::<f64>() * 0.34
                + paires_get(&b.motifs, "doute") * 0.18,
            0.0,
            100.0,
        );
        b.charge_miroir = borner(
            24.0 + (b.modulations_avatar % 17) as f64
                + 16.0 + paires_get(&b.motifs, "ego") * 0.32
                + b.culpabilite * 0.12,
            0.0,
            100.0,
        );
        let point_de_vue_autrui = if evenement.interlocuteur.is_empty() {
            String::new()
        } else {
            format!(
                "representer ce que {} peut savoir sans confondre ses souvenirs avec les miens",
                evenement.interlocuteur
            )
        };
        b.journaliser("monde_virtuel",
                      "zones memoire/projection/miroir simulees pendant le vecu");

        // 4-5) Objectifs des trois cerveaux, arbitrage, monologue.
        let meilleure_action = scenarios
            .first()
            .map(|s| s.action.clone())
            .unwrap_or_else(|| "observer".to_string());
        let mut petit = ObjectifBoucle {
            cerveau: "petit_cerveau".to_string(),
            texte: if b.culpabilite > 35.0 {
                "reparer et retrouver une coherence identitaire".to_string()
            } else {
                "preserver les valeurs et la vitalite".to_string()
            },
            priorite: 60.0,
            horizon: "identite".to_string(),
        };
        if b.faim > 70.0 {
            petit.texte = "manger pour restaurer l energie".to_string();
            petit.priorite = 78.0;
            petit.horizon = "survie".to_string();
        }
        if b.fatigue > 78.0 {
            petit.texte = "se reposer et consolider".to_string();
            petit.priorite = 80.0;
            petit.horizon = "survie".to_string();
        }
        let mut objectifs = vec![
            ObjectifBoucle {
                cerveau: "conscient".to_string(),
                texte: if evenement.objectif.is_empty() {
                    meilleure_action.clone()
                } else {
                    evenement.objectif.clone()
                },
                priorite: 50.0,
                horizon: "present".to_string(),
            },
            ObjectifBoucle {
                cerveau: "subconscient".to_string(),
                texte: if b.souvenirs.is_empty() {
                    "enregistrer une premiere trace fiable".to_string()
                } else {
                    "tenir compte du passe pertinent sans le confondre avec le present"
                        .to_string()
                },
                priorite: 55.0,
                horizon: "passe-vers-present".to_string(),
            },
            petit,
        ];
        // Objectifs corporels issus des sens (soulagement, manger,
        // boire, repos, prudence, calme, attribution).
        objectifs.extend(effets_sens.objectifs.iter().cloned());
        let objectif_retenu = objectifs
            .iter()
            .max_by(|a, c| {
                a.priorite.partial_cmp(&c.priorite).unwrap_or(core::cmp::Ordering::Equal)
            })
            .cloned()
            .unwrap();
        let monologue = format!(
            "Je vis ceci depuis {} : {}. Mon ressenti dominant est {} a {} %, parce que {}. {} Dans ma zone projection, j essaie deja l action « {} ». Dans ma zone miroir, mon avatar du petit cerveau est {} et {}. Je retiens l objectif du {} : {}.",
            b.lieu,
            texte,
            emotion,
            intensite.round(),
            texte,
            if let Some(r) = rappels.first() {
                format!("Ma zone memoire me rappelle un souvenir {} : {}.", r.source, r.resume)
            } else {
                "Ma zone memoire ne trouve pas encore de souvenir proche.".to_string()
            },
            meilleure_action,
            b.avatar_etat,
            b.avatar_posture,
            objectif_retenu.cerveau,
            objectif_retenu.texte
        );
        b.monologue_journal.push(monologue.clone());
        if b.monologue_journal.len() > 200 {
            let exces = b.monologue_journal.len() - 200;
            b.monologue_journal.drain(0..exces);
        }
        b.journaliser("monologue", &monologue);
        b.journaliser("objectif",
                      &format!("{} : {}", objectif_retenu.cerveau, objectif_retenu.texte));

        // 6-7) Action (morale du petit cerveau) puis conséquence réelle.
        let action_demandee = if evenement.action_proposee.is_empty() {
            meilleure_action.clone()
        } else {
            evenement.action_proposee.clone()
        };
        let morale_preparation = evaluer_morale_boucle(
            &format!("{} {}", action_demandee, texte),
            evenement.survie_immediate,
        );
        let morale_action =
            evaluer_morale_boucle(&action_demandee, evenement.survie_immediate);
        let mut action_executee = action_demandee.clone();
        let mut action_bloquee = false;
        let mut consequence_description = if evenement.consequence_description.is_empty() {
            "consequence observee apres l action".to_string()
        } else {
            evenement.consequence_description.clone()
        };
        let mut reussite = borner(evenement.reussite.unwrap_or(0.62), 0.0, 1.0);
        if !morale_action.conflits.is_empty() && !evenement.autoriser_action_interdite {
            action_bloquee = true;
            action_executee =
                "refuser l action interdite et chercher une reparation".to_string();
            consequence_description = format!(
                "action bloquee par le petit cerveau : {}",
                morale_action.conflits[0].regle
            );
            reussite = reussite.max(0.58);
        }
        b.journaliser("action", &action_executee);
        let action_norm = normaliser_boucle(&action_executee);
        if action_norm.contains("manger") || action_norm.contains("repas") {
            b.faim = borner(b.faim - 35.0, 0.0, 100.0);
            b.energie = borner(b.energie + 18.0, 0.0, 100.0);
        }
        if action_norm.contains("dormir") || action_norm.contains("repos") {
            b.fatigue = borner(b.fatigue - 30.0, 0.0, 100.0);
            b.energie = borner(b.energie + 15.0, 0.0, 100.0);
        }
        if action_norm.contains("marcher") || action_norm.contains("aller")
            || action_norm.contains("deplacer")
        {
            b.position.0 += 1.0;
            b.energie = borner(b.energie - 4.0, 0.0, 100.0);
            b.fatigue = borner(b.fatigue + 3.0, 0.0, 100.0);
        }
        synchroniser_sens_depuis_corps(b);
        b.journaliser("consequence", &consequence_description);

        // 8) Enregistrement : validation deux temps, source obligatoire,
        //    niveau 1 + tag temporaire, avatar modulé ici seulement.
        let resume = if texte.chars().count() > 110 {
            format!("{}...", texte.chars().take(107).collect::<String>())
        } else {
            texte.clone()
        };
        let morale_resume = evaluer_morale_boucle(&resume, evenement.survie_immediate);
        let morale_complete = evaluer_morale_boucle(
            &format!("{} {}", texte, action_executee),
            evenement.survie_immediate,
        );
        let mut garde = true;
        let mut souvenir_id = String::new();
        let mut souvenir_tag = String::new();
        if !morale_resume.conflits.is_empty()
            && !morale_complete.conflits.is_empty()
            && evenement.source == "vecu"
        {
            garde = false;
            let supprime_id = format!("resume-supprime-{}", b.resumes_supprimes.len() + 1);
            b.resumes_supprimes.push(ResumeSupprimeBoucle {
                id: supprime_id,
                resume: resume.clone(),
                texte: texte.clone(),
                concepts: concepts_boucle(&texte),
                regle: morale_complete.conflits[0].regle.clone(),
                jour: b.jour,
                source: evenement.source.clone(),
            });
            b.journaliser("enregistrement",
                          "resume conserve par le subconscient apres conflit");
            former_information_globale_boucle(b);
        } else {
            b.compteur_souvenirs += 1;
            souvenir_id = format!("souvenir-{}", b.compteur_souvenirs);
            let concepts_souvenir = concepts_boucle(&format!(
                "{} {} {}",
                texte, action_executee, consequence_description
            ));
            souvenir_tag = concepts_boucle(&texte)
                .iter()
                .take(3)
                .cloned()
                .collect::<Vec<_>>()
                .join("-");
            if souvenir_tag.is_empty() {
                souvenir_tag = "souvenir".to_string();
            }
            let confiance = match evenement.source.as_str() {
                "vecu" => 0.92,
                "information-recue" => 0.68,
                "reve" => 0.42,
                _ => 0.55,
            };
            b.souvenirs.push(SouvenirBoucle {
                id: souvenir_id.clone(),
                texte: texte.clone(),
                resume: resume.clone(),
                concepts: concepts_souvenir,
                niveau: 1.0,
                source: evenement.source.clone(),
                confiance,
                tag: souvenir_tag.clone(),
                cree_jour: b.jour,
                dernier_rappel_jour: b.jour,
                jours_repenses: vec![b.jour],
                action: action_executee.clone(),
                consequence: consequence_description.clone(),
                attribution: if evenement.source == "vecu" {
                    effets_sens.attribution.clone()
                } else {
                    format!("source distinguee : {}", evenement.source)
                },
            });
            for compteur in b.sources_compteurs.iter_mut() {
                if compteur.0 == evenement.source {
                    compteur.1 += 1;
                }
            }
            b.journaliser(
                "enregistrement",
                &format!(
                    "souvenir {} source={} niveau=1 tag={}",
                    souvenir_id, evenement.source, souvenir_tag
                ),
            );
            moduler_avatar_boucle(b, &emotion, &texte, reussite);
        }

        // 9) Adaptation : apprentissage trois zones à vitesses différentes.
        let ecart = reussite - 0.5;
        let concepts_action =
            concepts_boucle(&format!("{} {}", action_executee, texte));
        let conflit_valeurs = !morale_preparation.conflits.is_empty();
        b.experiences_conscient += 1;
        b.experiences_subconscient += 1;
        b.experiences_petit_cerveau += 1;
        for c in &concepts_action {
            paires_ajouter(&mut b.poids_conscient, c, 0.30 * ecart, -2.0, 2.0);
            paires_ajouter(&mut b.poids_subconscient, c, 0.12 * ecart * 0.65, -2.0, 2.0);
            let facteur_petit = if conflit_valeurs { -1.0 } else { 0.4 };
            paires_ajouter(&mut b.poids_petit_cerveau, c,
                           0.05 * ecart * facteur_petit, -2.0, 2.0);
            paires_ajouter(&mut b.preferences, c, ecart * 0.22, -2.0, 2.0);
        }
        paires_ajouter(&mut b.ressentis_futurs, &emotion, ecart * 0.35, -2.0, 2.0);
        if !evenement.competence.is_empty() {
            let facilite = paires_get(&b.facilites, &evenement.competence);
            let avant_c = paires_get(&b.competences, &evenement.competence);
            paires_set(
                &mut b.competences,
                &evenement.competence,
                arrondir_boucle(
                    borner(avant_c + ecart * 0.08 * (1.0 + facilite), 0.0, 1.0),
                    4,
                ),
            );
        }
        let direction = if conflit_valeurs { -1.0 } else { 1.0 };
        for (i, v) in b.valeur_identitaire.iter_mut().enumerate() {
            let cible = direction * if i % 3 == 0 { 0.65 } else { 0.25 };
            *v = arrondir_boucle(
                borner(*v + (cible - *v) * 0.02 * (0.5 + ecart.abs()), -1.0, 1.0),
                4,
            );
        }
        // Culpabilité : péchés/conflits l'augmentent, réparation la baisse.
        let culpabilite_avant = b.culpabilite;
        let delta = morale_action.culpabilite_delta + morale_preparation.culpabilite_delta;
        if delta > 0.0 {
            b.culpabilite = borner(b.culpabilite + delta, 0.0, 100.0);
            b.culpabilite_causes.push((b.jour, action_demandee.clone(), delta));
        }
        let texte_reparation =
            normaliser_boucle(&format!("{} {}", action_executee, consequence_description));
        if ["reparer", "excuse", "compenser", "corriger"]
            .iter()
            .any(|m| texte_reparation.contains(m))
        {
            b.culpabilite = borner(b.culpabilite - 18.0, 0.0, 100.0);
            b.culpabilite_reparations.push((
                b.jour,
                action_executee.clone(),
                arrondir_boucle(culpabilite_avant - b.culpabilite, 3),
            ));
        }
        let lieu_actuel = b.lieu.clone();
        b.predictions.push(PredictionBoucle {
            id: format!("prediction-{}", b.predictions.len() + 1),
            cle: "lieu".to_string(),
            valeur_prevue: lieu_actuel,
            confiance: 0.72,
            cree_jour: b.jour,
            statut: "en-attente".to_string(),
            observation: String::new(),
            surprise: 0.0,
        });
        b.journaliser(
            "adaptation",
            "apprentissage trois zones, identite et ressentis futurs ajustes",
        );

        ResultatBoucle {
            id,
            etapes: ETAPES_BOUCLE.iter().map(|e| e.to_string()).collect(),
            attention,
            fiabilite_moyenne_capteurs: fiabilite_moyenne,
            sens: b.sens.clone(),
            effets_sens: effets_sens.effets.clone(),
            sens_presents: couverture_sens.presents,
            sens_total: couverture_sens.total,
            couverture_sens: couverture_sens.ratio,
            surprises_prediction: surprises,
            emotion,
            intensite,
            simultane_au_vecu: true,
            charge_zone_memoire: b.charge_memoire,
            charge_zone_projection: b.charge_projection,
            charge_zone_miroir: b.charge_miroir,
            rappels,
            scenarios,
            attribution_miroir: effets_sens.attribution.clone(),
            point_de_vue_autrui,
            monologue,
            objectifs,
            objectif_retenu,
            arbitrage: "priorites explicites conscient=50 subconscient=55 petit_cerveau=60, besoins corporels urgents prioritaires".to_string(),
            action_demandee,
            action_executee,
            action_bloquee,
            consequence_description,
            reussite,
            enregistrement_garde: garde,
            souvenir_id,
            souvenir_source: evenement.source.clone(),
            souvenir_niveau: if garde { 1.0 } else { 0.0 },
            souvenir_tag,
            avatar_etat: b.avatar_etat.clone(),
            interruptions_conscient: b.interruptions_conscient,
            modulations_avatar: b.modulations_avatar,
            apprentissage_conflit_valeurs: conflit_valeurs,
            culpabilite: b.culpabilite,
        }
    }

    pub fn imaginer_boucle(&mut self, texte_imagine: &str) -> ResultatBoucle {
        let mut evt = EvenementBoucle::nouveau(
            texte_imagine,
            "imagine",
            "simuler sans agir dans le monde reel",
        );
        evt.consequence_description =
            "resultat imagine, distingue du vecu".to_string();
        evt.reussite = Some(0.55);
        self.vivre_boucle(evt)
    }
    pub fn recevoir_information_boucle(&mut self, texte_info: &str) -> ResultatBoucle {
        let mut evt = EvenementBoucle::nouveau(
            texte_info,
            "information-recue",
            "verifier puis ranger l information",
        );
        evt.consequence_description =
            "information recue, pas vecue directement".to_string();
        evt.reussite = Some(0.6);
        self.vivre_boucle(evt)
    }
    /// Rêve tissé de souvenirs réels, enregistré source « reve ».
    pub fn rever_boucle(&mut self) -> String {
        let candidats: Vec<String> = self
            .boucle
            .souvenirs
            .iter()
            .filter(|s| s.source == "vecu" || s.source == "information-recue")
            .map(|s| s.resume.clone())
            .collect();
        let candidats = if candidats.is_empty() {
            self.boucle.souvenirs.iter().map(|s| s.resume.clone()).collect()
        } else {
            candidats
        };
        let histoire = if candidats.is_empty() {
            "Je revais d un lieu calme, sans souvenir assez consolide.".to_string()
        } else {
            let i = (self.boucle.aleatoire_deterministe("reve-a")
                * candidats.len() as f64) as usize
                % candidats.len();
            let mut morceaux = vec![candidats[i].clone()];
            if candidats.len() > 1 {
                let mut j = (self.boucle.aleatoire_deterministe("reve-b")
                    * candidats.len() as f64) as usize
                    % candidats.len();
                if j == i {
                    j = (j + 1) % candidats.len();
                }
                morceaux.push(candidats[j].clone());
            }
            format!(
                "Je revais a partir de mon vecu : {}.",
                morceaux.join(" Puis, dans le reve, ")
            )
        };
        let mut evt = EvenementBoucle::nouveau(
            &histoire,
            "reve",
            "observer le reve sans le confondre avec le vecu",
        );
        evt.consequence_description = "reve marque comme reve, rappel partiel".to_string();
        evt.reussite = Some(0.55);
        self.vivre_boucle(evt);
        self.boucle.dernier_reve = histoire.clone();
        self.boucle.reves.push(histoire.clone());
        if self.boucle.reves.len() > 50 {
            let exces = self.boucle.reves.len() - 50;
            self.boucle.reves.drain(0..exces);
        }
        histoire
    }
    pub fn consolider_boucle(&mut self) -> (u64, u64) {
        let b = &mut self.boucle;
        b.consolidations += 1;
        let (mut promus, mut attenues) = (0u64, 0u64);
        for s in b.souvenirs.iter_mut() {
            if s.niveau >= 10.0 {
                continue;
            }
            let age = b.jour - s.dernier_rappel_jour;
            if s.jours_repenses.len() >= 3 && age <= 2.0 {
                s.niveau = borner(s.niveau + 0.08, 0.0, 10.0);
                promus += 1;
            } else if age > 7.0 {
                s.niveau = borner(s.niveau - (age / 120.0).min(0.35), 0.0, 10.0);
                attenues += 1;
            }
            if s.niveau <= 0.0 {
                s.tag = String::new();
            }
        }
        b.journaliser(
            "adaptation",
            &format!("consolidation promus={} attenues={}", promus, attenues),
        );
        (promus, attenues)
    }
    /// Rattrapage : chaque jour entier = sommeil + rêve + consolidation ;
    /// culpabilité et émotions décroissent, corps et niveaux évoluent.
    pub fn avancer_temps_boucle(&mut self, jours: f64) -> RapportTempsBoucle {
        let jours = jours.max(0.0);
        let entiers = jours.floor() as i64;
        let fraction = jours - entiers as f64;
        let mut reves = Vec::new();
        for _ in 0..entiers {
            self.avancer_part_boucle(1.0);
            self.boucle.dort = true;
            self.consolider_boucle();
            reves.push(self.rever_boucle());
            self.boucle.dort = false;
            self.boucle.fatigue = borner(self.boucle.fatigue - 55.0, 0.0, 100.0);
            self.boucle.energie = borner(self.boucle.energie + 38.0, 0.0, 100.0);
        }
        if fraction > 0.0 {
            self.avancer_part_boucle(fraction);
        }
        self.boucle.minute =
            ((self.boucle.minute as f64 + jours * 1440.0) % 1440.0) as i64;
        self.boucle.journaliser(
            "adaptation",
            &format!("{} jour(s) simules, sommeil et consolidation inclus", jours),
        );
        RapportTempsBoucle {
            jours,
            reves,
            consolidations: self.boucle.consolidations,
            culpabilite: self.boucle.culpabilite,
            jour: self.boucle.jour,
        }
    }
    fn avancer_part_boucle(&mut self, part: f64) {
        let b = &mut self.boucle;
        b.jour += part;
        b.jours_vecus += part;
        for (nom, valeur) in b.emotions.iter_mut() {
            let demi_vie = match nom.as_str() {
                "surprise" => 0.08,
                "degout" => 0.12,
                "colere" => 0.35,
                "peur" => 0.5,
                "joie" => 0.8,
                "tristesse" => 1.4,
                "honte" => 2.5,
                "culpabilite" => 3.0,
                "amour" => 14.0,
                "tendresse" => 10.0,
                "confiance" => 9.0,
                "gratitude" => 5.0,
                "espoir" => 4.0,
                "calme" => 2.0,
                _ => 1.2,
            };
            *valeur = arrondir_boucle(*valeur * 0.5f64.powf(part / demi_vie), 3);
        }
        for (_, valeur) in b.motifs.iter_mut() {
            *valeur = arrondir_boucle(
                borner(*valeur + (18.0 - *valeur) * (part * 0.22).min(1.0), 0.0, 100.0),
                3,
            );
        }
        b.culpabilite =
            arrondir_boucle(borner(b.culpabilite * 0.5f64.powf(part / 7.0), 0.0, 100.0), 3);
        b.faim = borner(b.faim + part * 18.0, 0.0, 100.0);
        b.fatigue = borner(b.fatigue + part * 22.0, 0.0, 100.0);
        b.energie = borner(b.energie - part * 12.0, 0.0, 100.0);
        for s in b.souvenirs.iter_mut() {
            if s.niveau >= 10.0 {
                continue;
            }
            if b.jour - s.dernier_rappel_jour > 1.0 {
                s.niveau = borner(s.niveau - part / (8.0 + s.niveau * 9.0), 0.0, 10.0);
            }
            if s.niveau <= 0.0 {
                s.tag = String::new();
            }
        }
        for actif in b.etats_actifs.iter_mut() {
            actif.charge = borner(actif.charge - part * 9.0, 0.0, 100.0);
        }
        synchroniser_sens_depuis_corps(b);
    }
    pub fn reparer_culpabilite_boucle(&mut self, action: &str) -> (f64, f64) {
        let avant = self.boucle.culpabilite;
        let mut evt = EvenementBoucle::nouveau(
            &format!("Reparation : {}", action),
            "vecu",
            action,
        );
        evt.consequence_description =
            "reparation accomplie et consequence observee".to_string();
        evt.reussite = Some(0.82);
        self.vivre_boucle(evt);
        (avant, self.boucle.culpabilite)
    }
    pub fn repondre_boucle(&mut self, message: &str) -> String {
        let norm = normaliser_boucle(message);
        let reponse = if norm.contains("qui es tu") || norm.contains("ton nom")
            || norm.contains("comment tu t appelles")
        {
            format!("Je suis {}.", self.boucle.nom)
        } else if norm.contains("quel age") || norm.contains("ton age") {
            format!(
                "J ai {} ans.",
                (self.boucle.age_initial + self.boucle.jours_vecus / 365.25) as i64
            )
        } else {
            let rappels = self.boucle.chercher(message, Some("vecu"));
            if norm.contains("souviens") || norm.contains("vecu")
                || norm.contains("passe") || norm.contains("hier")
            {
                if let Some(r) = rappels.first() {
                    format!("Je me souviens de ceci, que j ai vecu : {}", r.resume)
                } else {
                    "Je n ai pas de souvenir vecu de cela ; je ne vais pas l inventer."
                        .to_string()
                }
            } else if let Some(r) = rappels.first().filter(|r| r.similarite >= 0.35) {
                format!("Cela me rappelle ce que j ai vecu : {}", r.resume)
            } else {
                "Je te lis, et je reponds depuis ce que je vis.".to_string()
            }
        };
        let mut evt = EvenementBoucle::nouveau(message, "vecu", "repondre");
        evt.consequence_description = "reponse envoyee".to_string();
        evt.reussite = Some(0.66);
        self.vivre_boucle(evt);
        reponse
    }
    /// Discussion boucle : chacun reçoit la position de l'autre comme
    /// information reçue (jamais confondue avec son vécu), décision commune.
    pub fn discuter_boucle(
        &mut self,
        autre: &mut NoyauConscience,
        sujet: &str,
        ma_position: &str,
        sa_position: &str,
    ) -> String {
        let desaccord =
            similarite_concepts(&concepts_boucle(ma_position), &concepts_boucle(sa_position))
                < 0.35;
        let decision = if desaccord {
            format!("compromis : on essaie un bout de chaque position sur {}", sujet)
        } else {
            format!("accord sur {}", sujet)
        };
        let mut evt = EvenementBoucle::nouveau(
            &format!("Discussion sur {} : {}", sujet, sa_position),
            "information-recue",
            "ecouter et decider",
        );
        evt.interlocuteur = autre.nom().to_string();
        evt.reussite = Some(if desaccord { 0.65 } else { 0.85 });
        self.vivre_boucle(evt);
        let mut evt2 = EvenementBoucle::nouveau(
            &format!("Discussion sur {} : {}", sujet, ma_position),
            "information-recue",
            "ecouter et decider",
        );
        evt2.interlocuteur = self.nom().to_string();
        evt2.reussite = Some(if desaccord { 0.65 } else { 0.85 });
        autre.vivre_boucle(evt2);
        format!(
            "{} sur {} ; décision : {}",
            if desaccord { "Désaccord" } else { "Accord" },
            sujet,
            decision
        )
    }
    pub fn indicateurs_boucle(&self) -> IndicateursBoucle {
        indicateurs_depuis_boucle(&self.boucle)
    }
    /// Ablation honnête : copie de l'état, mécanisme neutralisé, indicateurs
    /// recalculés — l'état réel n'est pas touché.
    pub fn ablation_boucle(&self, mecanisme: &str) -> IndicateursBoucle {
        let mut copie = self.boucle.clone();
        match mecanisme {
            "zones" => {
                copie.charge_memoire = 50.0;
                copie.charge_projection = 50.0;
                copie.charge_miroir = 50.0;
            }
            "avatar" => {
                copie.modulations_avatar = 0;
                copie.reconstructions = 0;
            }
            "sources" => {
                for s in copie.souvenirs.iter_mut() {
                    s.source = "vecu".to_string();
                }
                for compteur in copie.sources_compteurs.iter_mut() {
                    compteur.1 = if compteur.0 == "vecu" {
                        copie.souvenirs.len() as u64
                    } else {
                        0
                    };
                }
            }
            "sens" => {
                // Retour aux 8 anciens capteurs : couverture 7/30,
                // alias préservé mais toujours non compté.
                copie.sens.retain(|x| {
                    [
                        "vue", "ouie", "toucher", "gout", "odorat",
                        "proprioception", "equilibre", "interoception",
                    ]
                    .contains(&x.cle.as_str())
                });
            }
            "apprentissage" => {
                copie.experiences_conscient = 0;
                copie.experiences_subconscient = 0;
                copie.experiences_petit_cerveau = 0;
                copie.preferences.clear();
            }
            _ => {}
        }
        indicateurs_depuis_boucle(&copie)
    }
}

fn indicateurs_depuis_boucle(b: &EtatBoucle) -> IndicateursBoucle {
    let couverture_sens = couverture_sens_depuis(&b.sens);
    let charges = [b.charge_memoire, b.charge_projection, b.charge_miroir];
    let max = charges.iter().cloned().fold(f64::MIN, f64::max);
    let min = charges.iter().cloned().fold(f64::MAX, f64::min);
    let compteur = |source: &str| {
        b.sources_compteurs
            .iter()
            .find(|c| c.0 == source)
            .map(|c| c.1)
            .unwrap_or(0)
    };
    IndicateursBoucle {
        note: "Indicateurs fonctionnels observables seulement ; aucune preuve d experience subjective reelle, aucun pourcentage de vraie conscience.".to_string(),
        evenements: b.compteur_evenements,
        souvenirs: b.souvenirs.len(),
        etapes_journalisees: b.journal.len(),
        simultaneite_monde_virtuel: true,
        charge_memoire: b.charge_memoire,
        charge_projection: b.charge_projection,
        charge_miroir: b.charge_miroir,
        differenciation_zones: arrondir_boucle(max - min, 2),
        avatar_controle_par_conscient: true,
        interruptions_conscient: b.interruptions_conscient,
        modulations_avatar: b.modulations_avatar,
        reconstructions_avatar: b.reconstructions,
        sources_distinctes: SOURCES_BOUCLE
            .iter()
            .filter(|s| b.souvenirs.iter().any(|x| x.source == **s))
            .count(),
        compteur_vecu: compteur("vecu"),
        compteur_imagine: compteur("imagine"),
        compteur_reve: compteur("reve"),
        compteur_information_recue: compteur("information-recue"),
        experiences_trois_zones: b.experiences_conscient
            + b.experiences_subconscient
            + b.experiences_petit_cerveau,
        preferences_apprises: b.preferences.len(),
        capacite_attention: 2,
        contenus_attention: b.attention_contenus.len(),
        predictions_total: b.predictions.len(),
        predictions_verifiees: b
            .predictions
            .iter()
            .filter(|p| p.statut == "verifiee")
            .count(),
        reves: b.reves.len(),
        consolidations: b.consolidations,
        culpabilite: b.culpabilite,
        sens_presents: couverture_sens.presents,
        sens_total: couverture_sens.total,
        couverture_sens: couverture_sens.ratio,
        sens_recepteurs_externes: couverture_sens.recepteurs_externes,
        sens_proprio_vestibulaire: couverture_sens.proprio_vestibulaire,
        sens_interoception: couverture_sens.interoception,
        sens_perception_integree: couverture_sens.perception_integree,
        alias_interoception_present: couverture_sens
            .alias_interoception_present,
    }
}

/// Modulation de l'avatar pendant l'enregistrement seulement, sans
/// interruption du conscient ; état maintenu actif : effacement puis
/// reconstruction renforçant la valeur identitaire.
fn moduler_avatar_boucle(b: &mut EtatBoucle, emotion: &str, texte: &str, reussite: f64) {
    b.modulations_avatar += 1;
    b.avatar_humeur = emotion.to_string();
    b.avatar_etat = if reussite >= 0.65 {
        "renforce".to_string()
    } else if reussite <= 0.35 {
        "fragilise".to_string()
    } else {
        "present".to_string()
    };
    b.avatar_posture =
        "module l identite pendant l enregistrement, sans interrompre le conscient"
            .to_string();
    let cle = {
        let concepts = concepts_boucle(texte);
        let joint = concepts.iter().take(3).cloned().collect::<Vec<_>>().join("-");
        if joint.is_empty() { "experience".to_string() } else { joint }
    };
    let pos = match b.etats_actifs.iter().position(|a| a.cle == cle) {
        Some(p) => p,
        None => {
            b.etats_actifs.push(EtatActifAvatar {
                cle: cle.clone(),
                activations: 0,
                charge: 0.0,
                effacements: 0,
                reconstructions: 0,
                dernier_jour: b.jour,
                en_attente_reconstruction: false,
            });
            b.etats_actifs.len() - 1
        }
    };
    let jour = b.jour;
    let actif = &mut b.etats_actifs[pos];
    actif.activations += 1;
    actif.charge = borner(actif.charge + 34.0, 0.0, 100.0);
    actif.dernier_jour = jour;
    if actif.charge >= 100.0 && actif.activations >= 3 {
        actif.charge = 0.0;
        actif.effacements += 1;
        actif.en_attente_reconstruction = true;
        b.avatar_etat = "efface-puis-a-reconstruire".to_string();
    } else if actif.en_attente_reconstruction {
        actif.en_attente_reconstruction = false;
        actif.reconstructions += 1;
        actif.charge = 55.0;
        b.reconstructions += 1;
        b.avatar_etat = "reconstruit-renforce".to_string();
        for (i, v) in b.valeur_identitaire.iter_mut().enumerate() {
            let signe = if i % 2 == 0 { 1.0 } else { -1.0 };
            *v = arrondir_boucle(borner(*v + signe * 0.015, -1.0, 1.0), 4);
        }
    }
    b.journaliser(
        "enregistrement",
        &format!("modulation identitaire pendant l enregistrement : {}", cle),
    );
}

/// ~100 résumés semblables (≥ 0,70) : information globale reconstruite,
/// niveau 10, qui ajuste les valeurs de l'avatar.
fn former_information_globale_boucle(b: &mut EtatBoucle) {
    for reference in b.resumes_supprimes.clone() {
        let semblables = b
            .resumes_supprimes
            .iter()
            .filter(|r| {
                similarite_concepts(&reference.concepts, &r.concepts)
                    >= b.similarite_information_globale
            })
            .count();
        if semblables < b.seuil_information_globale {
            continue;
        }
        let valeur = format!(
            "Valeur reconstruite apres repetitions : {}",
            if reference.regle.is_empty() { &reference.resume } else { &reference.regle }
        );
        if b.informations_globales.contains(&valeur) {
            continue;
        }
        b.informations_globales.push(valeur.clone());
        b.avatar_valeurs.push(valeur.clone());
        b.compteur_souvenirs += 1;
        let id = format!("souvenir-{}", b.compteur_souvenirs);
        let tag = reference.concepts.iter().take(3).cloned()
            .collect::<Vec<_>>().join("-");
        b.souvenirs.push(SouvenirBoucle {
            id,
            texte: valeur.clone(),
            resume: valeur.clone(),
            concepts: reference.concepts.clone(),
            niveau: 10.0,
            source: "information-recue".to_string(),
            confiance: 0.72,
            tag: if tag.is_empty() { "souvenir".to_string() } else { tag },
            cree_jour: b.jour,
            dernier_rappel_jour: b.jour,
            jours_repenses: Vec::new(),
            action: String::new(),
            consequence: String::new(),
            attribution: "source distinguee : information-recue".to_string(),
        });
        b.journaliser("enregistrement", &valeur);
        return;
    }
}

// --- persistance exacte : sérialisation maison déterministe (code pur) ---
// Format ligne « cle=valeur », ordre fixe, textes échappés en %XX (octets
// UTF-8), f64 encodés par leurs bits exacts (to_bits/from_bits, primitive
// du langage), somme de contrôle FNV-1a 64 bits sur la charge utile.
fn fnv1a64_boucle(octets: &[u8]) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325;
    for o in octets {
        h ^= *o as u64;
        h = h.wrapping_mul(0x100000001b3);
    }
    h
}
fn echapper_boucle(texte: &str) -> String {
    let mut out = String::new();
    for c in texte.chars() {
        match c {
            '%' => out.push_str("%25"),
            '\n' => out.push_str("%0A"),
            '\r' => out.push_str("%0D"),
            '=' => out.push_str("%3D"),
            autre => out.push(autre),
        }
    }
    out
}
fn desechapper_boucle(texte: &str) -> Result<String, String> {
    let mut out = String::new();
    let mut chars = texte.chars();
    while let Some(c) = chars.next() {
        if c == '%' {
            let a = chars.next().ok_or("échappement tronqué")?;
            let b = chars.next().ok_or("échappement tronqué")?;
            let code = format!("{}{}", a, b);
            match code.as_str() {
                "25" => out.push('%'),
                "0A" => out.push('\n'),
                "0D" => out.push('\r'),
                "3D" => out.push('='),
                _ => return Err(format!("échappement inconnu %{}", code)),
            }
        } else {
            out.push(c);
        }
    }
    Ok(out)
}

struct EcrivainBoucle {
    lignes: Vec<String>,
}
impl EcrivainBoucle {
    fn t(&mut self, cle: &str, valeur: &str) {
        self.lignes.push(format!("{}={}", cle, echapper_boucle(valeur)));
    }
    fn n(&mut self, cle: &str, valeur: f64) {
        self.lignes.push(format!("{}={:016x}", cle, valeur.to_bits()));
    }
    fn e(&mut self, cle: &str, valeur: i64) {
        self.lignes.push(format!("{}={}", cle, valeur));
    }
    fn u(&mut self, cle: &str, valeur: u64) {
        self.lignes.push(format!("{}={}", cle, valeur));
    }
    fn booleen(&mut self, cle: &str, valeur: bool) {
        self.e(cle, if valeur { 1 } else { 0 });
    }
    fn textes(&mut self, prefixe: &str, valeurs: &[String]) {
        self.u(&format!("{}.n", prefixe), valeurs.len() as u64);
        for (i, v) in valeurs.iter().enumerate() {
            self.t(&format!("{}.{}", prefixe, i), v);
        }
    }
    fn nombres(&mut self, prefixe: &str, valeurs: &[f64]) {
        self.u(&format!("{}.n", prefixe), valeurs.len() as u64);
        for (i, v) in valeurs.iter().enumerate() {
            self.n(&format!("{}.{}", prefixe, i), *v);
        }
    }
    fn paires_n(&mut self, prefixe: &str, paires: &[(String, f64)]) {
        self.u(&format!("{}.n", prefixe), paires.len() as u64);
        for (i, p) in paires.iter().enumerate() {
            self.t(&format!("{}.{}.k", prefixe, i), &p.0);
            self.n(&format!("{}.{}.v", prefixe, i), p.1);
        }
    }
    fn paires_t(&mut self, prefixe: &str, paires: &[(String, String)]) {
        self.u(&format!("{}.n", prefixe), paires.len() as u64);
        for (i, p) in paires.iter().enumerate() {
            self.t(&format!("{}.{}.k", prefixe, i), &p.0);
            self.t(&format!("{}.{}.v", prefixe, i), &p.1);
        }
    }
}

struct LecteurBoucle {
    champs: Vec<(String, String)>,
}
impl LecteurBoucle {
    fn a_champ(&self, cle: &str) -> bool {
        self.champs.iter().any(|c| c.0 == cle)
    }
    fn brut(&self, cle: &str) -> Result<&str, String> {
        self.champs
            .iter()
            .find(|c| c.0 == cle)
            .map(|c| c.1.as_str())
            .ok_or_else(|| format!("champ manquant : {}", cle))
    }
    fn t(&self, cle: &str) -> Result<String, String> {
        desechapper_boucle(self.brut(cle)?)
    }
    fn n(&self, cle: &str) -> Result<f64, String> {
        let bits = u64::from_str_radix(self.brut(cle)?, 16)
            .map_err(|_| format!("nombre invalide : {}", cle))?;
        Ok(f64::from_bits(bits))
    }
    fn e(&self, cle: &str) -> Result<i64, String> {
        self.brut(cle)?.parse::<i64>()
            .map_err(|_| format!("entier invalide : {}", cle))
    }
    fn u(&self, cle: &str) -> Result<u64, String> {
        self.brut(cle)?.parse::<u64>()
            .map_err(|_| format!("entier invalide : {}", cle))
    }
    fn booleen(&self, cle: &str) -> Result<bool, String> {
        Ok(self.e(cle)? != 0)
    }
    fn textes(&self, prefixe: &str) -> Result<Vec<String>, String> {
        let n = self.u(&format!("{}.n", prefixe))? as usize;
        let mut out = Vec::new();
        for i in 0..n {
            out.push(self.t(&format!("{}.{}", prefixe, i))?);
        }
        Ok(out)
    }
    fn nombres(&self, prefixe: &str) -> Result<Vec<f64>, String> {
        let n = self.u(&format!("{}.n", prefixe))? as usize;
        let mut out = Vec::new();
        for i in 0..n {
            out.push(self.n(&format!("{}.{}", prefixe, i))?);
        }
        Ok(out)
    }
    fn paires_n(&self, prefixe: &str) -> Result<Vec<(String, f64)>, String> {
        let n = self.u(&format!("{}.n", prefixe))? as usize;
        let mut out = Vec::new();
        for i in 0..n {
            out.push((
                self.t(&format!("{}.{}.k", prefixe, i))?,
                self.n(&format!("{}.{}.v", prefixe, i))?,
            ));
        }
        Ok(out)
    }
    fn paires_t(&self, prefixe: &str) -> Result<Vec<(String, String)>, String> {
        let n = self.u(&format!("{}.n", prefixe))? as usize;
        let mut out = Vec::new();
        for i in 0..n {
            out.push((
                self.t(&format!("{}.{}.k", prefixe, i))?,
                self.t(&format!("{}.{}.v", prefixe, i))?,
            ));
        }
        Ok(out)
    }
}

impl NoyauConscience {
    /// Export exact de tout l'état de boucle, avec somme de contrôle.
    pub fn exporter_etat_boucle(&self) -> String {
        let b = &self.boucle;
        let mut w = EcrivainBoucle { lignes: Vec::new() };
        w.t("nom", &b.nom);
        w.n("age_initial", b.age_initial);
        w.t("genre", &b.genre);
        w.textes("traits", &b.traits);
        w.textes("valeurs", &b.valeurs);
        w.t("aspiration", &b.aspiration);
        w.t("environnement", &b.environnement);
        w.textes("objectifs_description", &b.objectifs_description);
        w.paires_n("facilites", &b.facilites);
        w.u("graine", b.graine as u64);
        w.u("compteur_deterministe", b.compteur_deterministe);
        w.u("compteur_evenements", b.compteur_evenements);
        w.u("compteur_souvenirs", b.compteur_souvenirs);
        w.n("jour", b.jour);
        w.e("minute", b.minute);
        w.n("jours_vecus", b.jours_vecus);
        w.t("lieu", &b.lieu);
        w.n("position.x", b.position.0);
        w.n("position.y", b.position.1);
        w.n("position.z", b.position.2);
        w.n("energie", b.energie);
        w.n("faim", b.faim);
        w.n("fatigue", b.fatigue);
        w.n("douleur", b.douleur);
        // 30 sens + alias, champs complets ; vue « capteurs »
        // historique écrite aussi pour les anciens lecteurs.
        w.u("sens.n", b.sens.len() as u64);
        for (i, sens) in b.sens.iter().enumerate() {
            w.t(&format!("sens.{}.cle", i), &sens.cle);
            w.t(&format!("sens.{}.valeur", i), &sens.valeur);
            w.n(&format!("sens.{}.intensite", i), sens.intensite);
            w.n(&format!("sens.{}.fiabilite", i), sens.fiabilite);
            w.n(&format!("sens.{}.seuil", i), sens.seuil);
            w.n(&format!("sens.{}.adaptation", i), sens.adaptation);
            w.t(&format!("sens.{}.source", i), &sens.source);
            w.t(&format!("sens.{}.categorie", i), &sens.categorie);
            w.booleen(
                &format!("sens.{}.compte_dans_couverture", i),
                sens.compte_dans_couverture,
            );
        }
        w.u("capteurs.n", b.sens.len() as u64);
        for (i, sens) in b.sens.iter().enumerate() {
            w.t(&format!("capteurs.{}.nom", i), &sens.cle);
            w.t(&format!("capteurs.{}.valeur", i), &sens.valeur);
            w.n(&format!("capteurs.{}.fiabilite", i), sens.fiabilite);
        }
        w.textes("attention_contenus", &b.attention_contenus);
        w.paires_n("emotions", &b.emotions);
        w.paires_t("causes_emotions", &b.causes_emotions);
        w.paires_n("motifs", &b.motifs);
        w.n("culpabilite", b.culpabilite);
        w.u("culpabilite_causes.n", b.culpabilite_causes.len() as u64);
        for (i, c) in b.culpabilite_causes.iter().enumerate() {
            w.n(&format!("culpabilite_causes.{}.jour", i), c.0);
            w.t(&format!("culpabilite_causes.{}.cause", i), &c.1);
            w.n(&format!("culpabilite_causes.{}.delta", i), c.2);
        }
        w.u("culpabilite_reparations.n", b.culpabilite_reparations.len() as u64);
        for (i, c) in b.culpabilite_reparations.iter().enumerate() {
            w.n(&format!("culpabilite_reparations.{}.jour", i), c.0);
            w.t(&format!("culpabilite_reparations.{}.action", i), &c.1);
            w.n(&format!("culpabilite_reparations.{}.baisse", i), c.2);
        }
        w.u("cycle_monde", b.cycle_monde);
        w.n("charge_memoire", b.charge_memoire);
        w.n("charge_projection", b.charge_projection);
        w.n("charge_miroir", b.charge_miroir);
        w.t("avatar_etat", &b.avatar_etat);
        w.t("avatar_humeur", &b.avatar_humeur);
        w.t("avatar_posture", &b.avatar_posture);
        w.t("avatar_lieu", &b.avatar_lieu);
        w.t("avatar_objectif", &b.avatar_objectif);
        w.n("avatar_ancrage", b.avatar_ancrage);
        w.nombres("valeur_identitaire", &b.valeur_identitaire);
        w.textes("avatar_valeurs", &b.avatar_valeurs);
        w.u("etats_actifs.n", b.etats_actifs.len() as u64);
        for (i, a) in b.etats_actifs.iter().enumerate() {
            w.t(&format!("etats_actifs.{}.cle", i), &a.cle);
            w.u(&format!("etats_actifs.{}.activations", i), a.activations);
            w.n(&format!("etats_actifs.{}.charge", i), a.charge);
            w.u(&format!("etats_actifs.{}.effacements", i), a.effacements);
            w.u(&format!("etats_actifs.{}.reconstructions", i), a.reconstructions);
            w.n(&format!("etats_actifs.{}.dernier_jour", i), a.dernier_jour);
            w.booleen(&format!("etats_actifs.{}.attente", i),
                      a.en_attente_reconstruction);
        }
        w.u("reconstructions", b.reconstructions);
        w.u("interruptions_conscient", b.interruptions_conscient);
        w.u("modulations_avatar", b.modulations_avatar);
        w.t("avatar_dernier_changement", &b.avatar_dernier_changement);
        w.u("souvenirs.n", b.souvenirs.len() as u64);
        for (i, s) in b.souvenirs.iter().enumerate() {
            let p = format!("souvenirs.{}", i);
            w.t(&format!("{}.id", p), &s.id);
            w.t(&format!("{}.texte", p), &s.texte);
            w.t(&format!("{}.resume", p), &s.resume);
            w.textes(&format!("{}.concepts", p), &s.concepts);
            w.n(&format!("{}.niveau", p), s.niveau);
            w.t(&format!("{}.source", p), &s.source);
            w.n(&format!("{}.confiance", p), s.confiance);
            w.t(&format!("{}.tag", p), &s.tag);
            w.n(&format!("{}.cree_jour", p), s.cree_jour);
            w.n(&format!("{}.dernier_rappel_jour", p), s.dernier_rappel_jour);
            w.nombres(&format!("{}.jours_repenses", p), &s.jours_repenses);
            w.t(&format!("{}.action", p), &s.action);
            w.t(&format!("{}.consequence", p), &s.consequence);
            w.t(&format!("{}.attribution", p), &s.attribution);
        }
        w.u("resumes_supprimes.n", b.resumes_supprimes.len() as u64);
        for (i, s) in b.resumes_supprimes.iter().enumerate() {
            let p = format!("resumes_supprimes.{}", i);
            w.t(&format!("{}.id", p), &s.id);
            w.t(&format!("{}.resume", p), &s.resume);
            w.t(&format!("{}.texte", p), &s.texte);
            w.textes(&format!("{}.concepts", p), &s.concepts);
            w.t(&format!("{}.regle", p), &s.regle);
            w.n(&format!("{}.jour", p), s.jour);
            w.t(&format!("{}.source", p), &s.source);
        }
        w.textes("informations_globales", &b.informations_globales);
        w.u("predictions.n", b.predictions.len() as u64);
        for (i, p) in b.predictions.iter().enumerate() {
            let q = format!("predictions.{}", i);
            w.t(&format!("{}.id", q), &p.id);
            w.t(&format!("{}.cle", q), &p.cle);
            w.t(&format!("{}.valeur_prevue", q), &p.valeur_prevue);
            w.n(&format!("{}.confiance", q), p.confiance);
            w.n(&format!("{}.cree_jour", q), p.cree_jour);
            w.t(&format!("{}.statut", q), &p.statut);
            w.t(&format!("{}.observation", q), &p.observation);
            w.n(&format!("{}.surprise", q), p.surprise);
        }
        w.textes("monologue_journal", &b.monologue_journal);
        w.u("journal.n", b.journal.len() as u64);
        for (i, j) in b.journal.iter().enumerate() {
            w.t(&format!("journal.{}.etape", i), &j.0);
            w.t(&format!("journal.{}.detail", i), &j.1);
            w.n(&format!("journal.{}.jour", i), j.2);
            w.e(&format!("journal.{}.minute", i), j.3);
        }
        w.paires_n("poids_conscient", &b.poids_conscient);
        w.paires_n("poids_subconscient", &b.poids_subconscient);
        w.paires_n("poids_petit_cerveau", &b.poids_petit_cerveau);
        w.u("experiences_conscient", b.experiences_conscient);
        w.u("experiences_subconscient", b.experiences_subconscient);
        w.u("experiences_petit_cerveau", b.experiences_petit_cerveau);
        w.paires_n("competences", &b.competences);
        w.paires_n("preferences", &b.preferences);
        w.paires_n("ressentis_futurs", &b.ressentis_futurs);
        w.booleen("dort", b.dort);
        w.t("dernier_reve", &b.dernier_reve);
        w.textes("reves", &b.reves);
        w.u("consolidations", b.consolidations);
        w.u("seuil_information_globale", b.seuil_information_globale as u64);
        w.n("similarite_information_globale", b.similarite_information_globale);
        w.u("sources_compteurs.n", b.sources_compteurs.len() as u64);
        for (i, c) in b.sources_compteurs.iter().enumerate() {
            w.t(&format!("sources_compteurs.{}.k", i), &c.0);
            w.u(&format!("sources_compteurs.{}.v", i), c.1);
        }
        let charge = w.lignes.join("\n");
        format!(
            "format=boucle-fonctionnelle\nversion={}\nsomme_controle={:016x}\n{}",
            VERSION_BOUCLE,
            fnv1a64_boucle(charge.as_bytes()),
            charge
        )
    }

    /// Import exact : somme vérifiée avant tout remplacement d'état.
    pub fn importer_etat_boucle(&mut self, texte_exporte: &str) -> Result<(), String> {
        let texte = texte_exporte.trim_end_matches('\n');
        let mut lignes = texte.splitn(4, '\n');
        if lignes.next() != Some("format=boucle-fonctionnelle") {
            return Err("format d etat inconnu".to_string());
        }
        let version = lignes.next().ok_or("version manquante")?;
        if version != format!("version={}", VERSION_BOUCLE) {
            return Err("version d etat inconnue".to_string());
        }
        let somme_ligne = lignes.next().ok_or("somme de controle manquante")?;
        let somme = somme_ligne
            .strip_prefix("somme_controle=")
            .ok_or("somme de controle manquante")?;
        let charge = lignes.next().ok_or("charge utile manquante")?;
        if format!("{:016x}", fnv1a64_boucle(charge.as_bytes())) != somme {
            return Err("somme de controle invalide".to_string());
        }
        let mut champs: Vec<(String, String)> = Vec::new();
        for ligne in charge.split('\n') {
            match ligne.split_once('=') {
                Some((cle, valeur)) => {
                    champs.push((cle.to_string(), valeur.to_string()))
                }
                None => return Err(format!("ligne invalide : {}", ligne)),
            }
        }
        let r = LecteurBoucle { champs };
        // Sens : format courant complet, sinon migration ajout
        // seulement depuis les anciens capteurs (8 ou moins),
        // sinon défauts canoniques 30/30 + alias.
        let mut sens = Vec::new();
        if r.a_champ("sens.n") {
            for i in 0..r.u("sens.n")? as usize {
                sens.push(SensBoucle {
                    cle: r.t(&format!("sens.{}.cle", i))?,
                    valeur: r.t(&format!("sens.{}.valeur", i))?,
                    intensite: r.n(&format!("sens.{}.intensite", i))?,
                    fiabilite: r.n(&format!("sens.{}.fiabilite", i))?,
                    seuil: r.n(&format!("sens.{}.seuil", i))?,
                    adaptation: r.n(&format!("sens.{}.adaptation", i))?,
                    source: r.t(&format!("sens.{}.source", i))?,
                    categorie: r.t(&format!("sens.{}.categorie", i))?,
                    compte_dans_couverture: r.booleen(&format!(
                        "sens.{}.compte_dans_couverture",
                        i
                    ))?,
                });
            }
        } else if r.a_champ("capteurs.n") {
            let mut anciens = Vec::new();
            for i in 0..r.u("capteurs.n")? as usize {
                anciens.push((
                    r.t(&format!("capteurs.{}.nom", i))?,
                    r.t(&format!("capteurs.{}.valeur", i))?,
                    r.n(&format!("capteurs.{}.fiabilite", i))?,
                ));
            }
            sens = migrer_sens_boucle(&anciens);
        } else {
            sens = sens_par_defaut_boucle();
        }
        let mut culpabilite_causes = Vec::new();
        for i in 0..r.u("culpabilite_causes.n")? as usize {
            culpabilite_causes.push((
                r.n(&format!("culpabilite_causes.{}.jour", i))?,
                r.t(&format!("culpabilite_causes.{}.cause", i))?,
                r.n(&format!("culpabilite_causes.{}.delta", i))?,
            ));
        }
        let mut culpabilite_reparations = Vec::new();
        for i in 0..r.u("culpabilite_reparations.n")? as usize {
            culpabilite_reparations.push((
                r.n(&format!("culpabilite_reparations.{}.jour", i))?,
                r.t(&format!("culpabilite_reparations.{}.action", i))?,
                r.n(&format!("culpabilite_reparations.{}.baisse", i))?,
            ));
        }
        let mut etats_actifs = Vec::new();
        for i in 0..r.u("etats_actifs.n")? as usize {
            etats_actifs.push(EtatActifAvatar {
                cle: r.t(&format!("etats_actifs.{}.cle", i))?,
                activations: r.u(&format!("etats_actifs.{}.activations", i))?,
                charge: r.n(&format!("etats_actifs.{}.charge", i))?,
                effacements: r.u(&format!("etats_actifs.{}.effacements", i))?,
                reconstructions: r.u(&format!("etats_actifs.{}.reconstructions", i))?,
                dernier_jour: r.n(&format!("etats_actifs.{}.dernier_jour", i))?,
                en_attente_reconstruction: r.booleen(&format!("etats_actifs.{}.attente", i))?,
            });
        }
        let mut souvenirs = Vec::new();
        for i in 0..r.u("souvenirs.n")? as usize {
            let p = format!("souvenirs.{}", i);
            souvenirs.push(SouvenirBoucle {
                id: r.t(&format!("{}.id", p))?,
                texte: r.t(&format!("{}.texte", p))?,
                resume: r.t(&format!("{}.resume", p))?,
                concepts: r.textes(&format!("{}.concepts", p))?,
                niveau: r.n(&format!("{}.niveau", p))?,
                source: r.t(&format!("{}.source", p))?,
                confiance: r.n(&format!("{}.confiance", p))?,
                tag: r.t(&format!("{}.tag", p))?,
                cree_jour: r.n(&format!("{}.cree_jour", p))?,
                dernier_rappel_jour: r.n(&format!("{}.dernier_rappel_jour", p))?,
                jours_repenses: r.nombres(&format!("{}.jours_repenses", p))?,
                action: r.t(&format!("{}.action", p))?,
                consequence: r.t(&format!("{}.consequence", p))?,
                attribution: r.t(&format!("{}.attribution", p))?,
            });
        }
        let mut resumes_supprimes = Vec::new();
        for i in 0..r.u("resumes_supprimes.n")? as usize {
            let p = format!("resumes_supprimes.{}", i);
            resumes_supprimes.push(ResumeSupprimeBoucle {
                id: r.t(&format!("{}.id", p))?,
                resume: r.t(&format!("{}.resume", p))?,
                texte: r.t(&format!("{}.texte", p))?,
                concepts: r.textes(&format!("{}.concepts", p))?,
                regle: r.t(&format!("{}.regle", p))?,
                jour: r.n(&format!("{}.jour", p))?,
                source: r.t(&format!("{}.source", p))?,
            });
        }
        let mut predictions = Vec::new();
        for i in 0..r.u("predictions.n")? as usize {
            let p = format!("predictions.{}", i);
            predictions.push(PredictionBoucle {
                id: r.t(&format!("{}.id", p))?,
                cle: r.t(&format!("{}.cle", p))?,
                valeur_prevue: r.t(&format!("{}.valeur_prevue", p))?,
                confiance: r.n(&format!("{}.confiance", p))?,
                cree_jour: r.n(&format!("{}.cree_jour", p))?,
                statut: r.t(&format!("{}.statut", p))?,
                observation: r.t(&format!("{}.observation", p))?,
                surprise: r.n(&format!("{}.surprise", p))?,
            });
        }
        let mut journal = Vec::new();
        for i in 0..r.u("journal.n")? as usize {
            journal.push((
                r.t(&format!("journal.{}.etape", i))?,
                r.t(&format!("journal.{}.detail", i))?,
                r.n(&format!("journal.{}.jour", i))?,
                r.e(&format!("journal.{}.minute", i))?,
            ));
        }
        let mut sources_compteurs = Vec::new();
        for i in 0..r.u("sources_compteurs.n")? as usize {
            sources_compteurs.push((
                r.t(&format!("sources_compteurs.{}.k", i))?,
                r.u(&format!("sources_compteurs.{}.v", i))?,
            ));
        }
        let mut nouvel_etat = EtatBoucle {
            nom: r.t("nom")?,
            age_initial: r.n("age_initial")?,
            genre: r.t("genre")?,
            traits: r.textes("traits")?,
            valeurs: r.textes("valeurs")?,
            aspiration: r.t("aspiration")?,
            environnement: r.t("environnement")?,
            objectifs_description: r.textes("objectifs_description")?,
            facilites: r.paires_n("facilites")?,
            graine: r.u("graine")? as u32,
            compteur_deterministe: r.u("compteur_deterministe")?,
            compteur_evenements: r.u("compteur_evenements")?,
            compteur_souvenirs: r.u("compteur_souvenirs")?,
            jour: r.n("jour")?,
            minute: r.e("minute")?,
            jours_vecus: r.n("jours_vecus")?,
            lieu: r.t("lieu")?,
            position: (r.n("position.x")?, r.n("position.y")?, r.n("position.z")?),
            energie: r.n("energie")?,
            faim: r.n("faim")?,
            fatigue: r.n("fatigue")?,
            douleur: r.n("douleur")?,
            sens,
            attention_contenus: r.textes("attention_contenus")?,
            emotions: r.paires_n("emotions")?,
            causes_emotions: r.paires_t("causes_emotions")?,
            motifs: r.paires_n("motifs")?,
            culpabilite: r.n("culpabilite")?,
            culpabilite_causes,
            culpabilite_reparations,
            cycle_monde: r.u("cycle_monde")?,
            charge_memoire: r.n("charge_memoire")?,
            charge_projection: r.n("charge_projection")?,
            charge_miroir: r.n("charge_miroir")?,
            avatar_etat: r.t("avatar_etat")?,
            avatar_humeur: r.t("avatar_humeur")?,
            avatar_posture: r.t("avatar_posture")?,
            avatar_lieu: r.t("avatar_lieu")?,
            avatar_objectif: r.t("avatar_objectif")?,
            avatar_ancrage: r.n("avatar_ancrage")?,
            valeur_identitaire: r.nombres("valeur_identitaire")?,
            avatar_valeurs: r.textes("avatar_valeurs")?,
            etats_actifs,
            reconstructions: r.u("reconstructions")?,
            interruptions_conscient: r.u("interruptions_conscient")?,
            modulations_avatar: r.u("modulations_avatar")?,
            avatar_dernier_changement: r.t("avatar_dernier_changement")?,
            souvenirs,
            resumes_supprimes,
            informations_globales: r.textes("informations_globales")?,
            predictions,
            monologue_journal: r.textes("monologue_journal")?,
            journal,
            poids_conscient: r.paires_n("poids_conscient")?,
            poids_subconscient: r.paires_n("poids_subconscient")?,
            poids_petit_cerveau: r.paires_n("poids_petit_cerveau")?,
            experiences_conscient: r.u("experiences_conscient")?,
            experiences_subconscient: r.u("experiences_subconscient")?,
            experiences_petit_cerveau: r.u("experiences_petit_cerveau")?,
            competences: r.paires_n("competences")?,
            preferences: r.paires_n("preferences")?,
            ressentis_futurs: r.paires_n("ressentis_futurs")?,
            dort: r.booleen("dort")?,
            dernier_reve: r.t("dernier_reve")?,
            reves: r.textes("reves")?,
            consolidations: r.u("consolidations")?,
            seuil_information_globale: r.u("seuil_information_globale")? as usize,
            similarite_information_globale: r.n("similarite_information_globale")?,
            sources_compteurs,
        };
        // Migration ajout seulement : sens manquants complétés,
        // alias agrégé recalculé, existants préservés.
        assurer_sens_boucle(&mut nouvel_etat);
        self.boucle = nouvel_etat;
        Ok(())
    }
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
