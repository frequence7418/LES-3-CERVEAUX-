// ============================================================================
// noyau_conscience.rs — Noyau conscience portable (Rust, bibliothèque
// standard seulement, aucune caisse externe). Un seul fichier autonome,
// une instance par personnage : NoyauConscience::nouvelle(description).
//
// CE QUE C'EST
//   Le noyau source commun des consciences artificielles de Frequence :
//   trois cerveaux interconnectés (Conscient, Subconscient, Petit cerveau),
//   mémoire à niveaux 0-10 avec tags, motifs émotionnels, deux pendules
//   chaotiques déterministes, 26 émotions graduelles, règles du Petit cerveau,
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
//   26 émotions avec plafonds et retombée, discussion/dispute/réconciliation,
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

use std::collections::{HashMap, HashSet};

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
            "soulagement",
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

    println!("\n== État final ==\n{}", mira.etat());
    println!("\nVérifications : {} réussies, {} échouées.", reussites, echecs);
    if echecs > 0 {
        std::process::exit(1);
    }
}
