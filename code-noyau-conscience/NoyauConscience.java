// ============================================================================
// NoyauConscience.java — Noyau conscience portable (Java, code pur, aucune
// bibliothèque externe). Un seul fichier autonome,
// une instance par personnage : new NoyauConscience(description).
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
//   DescriptionPersonnage d = new DescriptionPersonnage();
//   d.nom = "Mira Solen"; d.genre = "femme"; d.age = 34; ...
//   NoyauConscience mira = new NoyauConscience(d);
//   La description personnalise l'instance ; chaque instance a son état propre
//   (vécu, mémoire, émotions) qui n'est jamais partagé ni réécrit par une autre.
//
// HONNÊTETÉ — IMPLÉMENTÉ/TESTÉ vs STRUCTUREL
//   Implémenté et exercé par la démo (main, séparée en bas) : les trois
//   cerveaux et leurs objectifs, motifs, pendules déterministes, mémoire 0-10
//   / tags / atténuation Fibonacci inversé / repensage qui ravive sans
//   modifier, validation en deux temps, information globale (~100 résumés
//   semblables), règles du Petit cerveau et sept péchés, ancrage évolutif,
//   attribution miroir, rêves à deux éléments, apprentissage trois zones,
//   30 patterns émotionnels avec plafonds et retombée, discussion/dispute/réconciliation,
//   friction réfléchissante, réponses cohérentes (directes, choix tranché,
//   fait absent honnête), verrou de naissance en deux temps, hérédité des
//   facilités, étapes de vie.
//   Boucle fonctionnelle (classe BoucleFonctionnelle, cœur pur plus bas,
//   déléguée par vivre/preparerExperience/accomplirExperience/imaginer/
//   recevoirInformation/reverBoucle/consolider/avancerTemps/controlerAvatar/
//   evaluerMorale/reparerCulpabilite/repondreBoucle/indicateurs/ablation/
//   exporterEtat/importerEtat) : vécu -> ressenti -> monde virtuel
//   différencié pendant le vécu -> monologue -> objectif -> action ->
//   conséquence -> enregistrement -> adaptation, zones mémoire/projection/
//   miroir, avatar du petit cerveau, sources distinguées, morale avec
//   négation/contexte, culpabilité réparable, sommeil/rêves/consolidation/
//   rattrapage, attention/prédictions/discussions/naissance confirmée,
//   export/import exacts avec somme de contrôle, indicateurs honnêtes.
//   Structurel (état et points d'accroche, à brancher par l'application hôte) :
//   la perception du monde (l'hôte fournit événements et causes réelles), le
//   rendu, et la richesse langagière — réponses en gabarits
//   déterministes ancrés dans l'état réel, pas un modèle de langage. Aucun
//   aléatoire dans la génération de texte : les choix viennent des pendules
//   chaotiques simulés de façon déterministe et de l'état vécu.
//
// DIFFÉRENCE AVEC gardien.json
//   gardien.json décrit comment recréer un gardien (le processus qui fait
//   vivre un monde en continu). Ce fichier est le noyau exécutable lui-même :
//   la conscience d'un personnage, sans réseau, sans persistance, sans gardien.
// ============================================================================

// Code pur : le cœur de la boucle (plus bas) n'utilise aucune bibliothèque,
// pas même java.util. Les imports java.util ci-dessous ne servent qu'à
// l'API historique publique (List/Map/Set dans les signatures existantes,
// préservées telles quelles).
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class NoyauConscience {

    // -------------------------------------------------------------- utilitaires
    // Maths/texte purs : délégués au cœur BoucleFonctionnelle (aucun Math,
    // aucun tampon, aucune minuscule et aucun test de lettre de la bibliothèque standard).
    static double borner(double v, double lo, double hi) {
        return BoucleFonctionnelle.borner(v, lo, hi);
    }
    static double max(double a, double b) { return BoucleFonctionnelle.maximum(a, b); }
    static int max(int a, int b) { return BoucleFonctionnelle.maximumEntier(a, b); }
    static double min(double a, double b) { return BoucleFonctionnelle.minimum(a, b); }
    static int min(int a, int b) { return BoucleFonctionnelle.minimumEntier(a, b); }
    static double abs(double v) { return BoucleFonctionnelle.absolu(v); }
    static double floor(double v) { return BoucleFonctionnelle.plancher(v); }
    static double sin(double v) { return BoucleFonctionnelle.sinusPur(v); }
    static double puissanceDemi(double exposant) {
        return BoucleFonctionnelle.puissanceDemi(exposant);
    }
    static boolean egalTexte(String a, String b) {
        return BoucleFonctionnelle.egalTexte(a, b);
    }
    static List<String> listeDe(String... valeurs) {
        List<String> liste = new ArrayList<>();
        for (String v : valeurs) liste.add(v);
        return liste;
    }
    static boolean contient(String texte, String morceau) {
        return texte != null && morceau != null &&
               BoucleFonctionnelle.indiceTexte(
                   BoucleFonctionnelle.minuscules(texte),
                   BoucleFonctionnelle.minuscules(morceau)) >= 0;
    }
    static List<String> motsDe(String texte) {
        List<String> mots = new ArrayList<>();
        String courant = "";
        String minuscules = BoucleFonctionnelle.minuscules(texte == null ? "" : texte);
        for (int i = 0; i < minuscules.length(); i++) {
            char c = minuscules.charAt(i);
            if (BoucleFonctionnelle.estLettre(c)) courant += c;
            else {
                if (courant.length() > 2) mots.add(courant);
                courant = "";
            }
        }
        if (courant.length() > 2) mots.add(courant);
        return mots;
    }
    // Similarité de mots (Jaccard) entre deux résumés, 0..1.
    static double similariteMots(String a, String b) {
        Set<String> sa = new HashSet<>(motsDe(a));
        Set<String> sb = new HashSet<>(motsDe(b));
        if (sa.length() == 0 || sb.length() == 0) return 0.0;
        int inter = 0;
        for (String m : sa) if (sb.contains(m)) inter++;
        int uni = sa.size() + sb.size() - inter;
        return uni > 0 ? (double) inter / uni : 0.0;
    }

    // ---------------------------------------------------------------- émotions
    public enum Emotion {
        JOIE, TRISTESSE, PEUR, COLERE, SURPRISE, DEGOUT, HONTE, CULPABILITE,
        FIERTE, AMOUR, ENNUI, ESPOIR, ANXIETE, GRATITUDE, SOLITUDE, CALME,
        FRUSTRATION, JALOUSIE, DOUTE, FAIM, FATIGUE, CONFIANCE, ANTICIPATION,
        MEPRIS, TENDRESSE, SOULAGEMENT
    }
    private static final String[] NOMS_EMOTIONS = {
        "joie","tristesse","peur","colère","surprise","dégoût","honte",
        "culpabilité","fierté","amour","ennui","espoir","anxiété","gratitude",
        "solitude","calme","frustration","jalousie","doute","faim","fatigue",
        "confiance","anticipation","mépris","tendresse","soulagement","curiosité", "émerveillement", "nostalgie", "compassion"
    };
    public static String nomEmotion(Emotion e) { return NOMS_EMOTIONS[e.ordinal()]; }
    // Plafonds régulés par le Petit cerveau (autres émotions : 100).
    public static double plafondEmotion(Emotion e) {
        if (e == Emotion.COLERE) return 75.0;
        if (e == Emotion.MEPRIS) return 60.0;
        if (e == Emotion.JALOUSIE) return 65.0;
        return 100.0;
    }
    // Demi-vie de retombée en jours.
    public static double demiVieEmotion(Emotion e) {
        switch (e) {
            case SURPRISE: case DEGOUT: return 0.05;
            case COLERE: case FRUSTRATION: return 0.25;
            case JOIE: case PEUR: case ANXIETE: return 0.5;
            case FAIM: case FATIGUE: return 0.15;
            case TRISTESSE: case SOLITUDE: case HONTE: return 2.0;
            case AMOUR: case TENDRESSE: case CONFIANCE: return 7.0;
            default: return 1.0;
        }
    }

    // --------------------------------------------------------- pendule chaotique
    // Simulation déterministe, aucun aléatoire : même départ, même trajectoire.
    public static class PenduleChaotique {
        public double theta = 0.7, omega = 0.0, longueur = 1.0, gravite = 9.81;
        public void avancer(double dt) {
            if (dt <= 0) return;
            int pas = max(1, (int) (dt / 0.01));
            double h = dt / pas;
            for (int i = 0; i < pas; i++) {
                double alpha = -(gravite / longueur) * sin(theta);
                omega += alpha * h;
                theta += omega * h;
            }
        }
        public double valeur() { return sin(theta); }
        public int indiceParmi(int n) {
            double phase = abs(sin(theta * 12.9898 + omega * 78.233));
            return (int) (phase * n) % n;
        }
    }

    // --------------------------------------------------- description personnage
    public static class DescriptionPersonnage {
        public String nom = "";
        public String genre = "";               // "femme" / "homme" (ancrage)
        public int age = 30;
        public List<String> traits = new ArrayList<>();
        public List<String> valeurs = new ArrayList<>();
        public String aspiration = "";
        public Map<String, Double> competences = new HashMap<>();
        public Map<String, Double> facilitesHeritees = new HashMap<>();
        public String environnement = "";
        public String ancrage = "";
        public List<String> objectifs = new ArrayList<>();
    }

    public static class Souvenir {
        public long id;
        public String contenu = "";      // vrai fichier mémoire, jamais modifié
        public String resume = "";
        public String tag = "";          // "" si niveau 0
        public int niveau = 1;           // 0..10
        public double jourCreation, dernierRappel;
        public Set<Integer> joursRepenses = new HashSet<>();
        public boolean valideResume, valideContenu;   // validation en deux temps
        public boolean tagOfficiel() { return niveau >= 10; }              // permanent
        public boolean tagTemporaire() { return niveau >= 1 && niveau <= 9; } // dégradable
        Souvenir copie() {
            Souvenir s = new Souvenir();
            s.id = id; s.contenu = contenu; s.resume = resume; s.tag = tag;
            s.niveau = niveau; s.jourCreation = jourCreation;
            s.dernierRappel = dernierRappel;
            s.joursRepenses = new HashSet<>(joursRepenses);
            s.valideResume = valideResume; s.valideContenu = valideContenu;
            return s;
        }
    }

    public static class InformationGlobale {
        public String resumeType = ""; public int occurrences; public double jourFormation;
    }

    public static class DecisionRegle {
        public boolean autorise = true; public String raison = ""; public double culpabilite;
    }

    public static class Reve {
        public String elementA = "", elementB = "", recit = "";
        public int formule;               // formule choisie parmi 100
        public double rappel = 1.0;       // seul le dernier, partiellement, s'estompe
        public double jour;
    }

    public static class PropositionNaissance {
        public int generateur;            // parmi 1000 générateurs
        public int pourcentage;           // affiché avant confirmation
        public boolean confirmee;
    }

    public enum EtapeVie { ENFANT, ADOLESCENT, ADULTE, PERSONNE_AGEE }
    public enum ZoneApprentissage { CONSCIENT, PETIT_CERVEAU, SUBCONSCIENT }

    public static class ResultatDiscussion {
        public String sujet = "", decision = "", resume = "";
        public boolean desaccord, reconciliation;
    }

    // ========================================================================
    // État propre de l'instance.
    // ========================================================================
    private final DescriptionPersonnage desc;
    private final int seuilInfoGlobale;
    private double jour;
    // Trois cerveaux : objectifs propres + état propre.
    public final List<String> objectifsConscient = new ArrayList<>(listeDe(
        "vivre le moment présent", "répondre directement", "comprendre ce qui m'arrive"));
    public final List<String> objectifsSubconscient = new ArrayList<>(listeDe(
        "garder le passé intact", "relier les souvenirs", "apprendre des erreurs"));
    public final List<String> objectifsPetitCerveau = new ArrayList<>(listeDe(
        "protéger la survie", "garder mes valeurs", "rester fidèle à qui je suis"));
    private String sujetCourant = "", monologueActuel = "";            // Conscient
    private final List<Souvenir> souvenirs = new ArrayList<>();        // Subconscient
    private final List<InformationGlobale> infosGlobales = new ArrayList<>();
    private final Map<String, Double> etatPersonnalite = new HashMap<>();
    private double culpabiliteInterne;                                 // Petit cerveau
    private double orientationAncrage;                                 // ancrage évolutif
    private double autonomieAttribution = 0.1;                         // neurones miroirs
    private final PenduleChaotique penduleA = new PenduleChaotique();
    private final PenduleChaotique penduleB = new PenduleChaotique();
    private double souffrance, plaisir, douteMotif, ego;               // motifs
    private final double[] emotions = new double[Emotion.values().length];
    private final String[] causesEmotions = new String[Emotion.values().length];
    private final Map<ZoneApprentissage, Double> poidsZone = new HashMap<>();
    private final Map<String, Double> competences = new HashMap<>();
    private final List<String> historique = new ArrayList<>();
    private Reve dernierReve;
    private PropositionNaissance propositionEnAttente;
    private BoucleFonctionnelle boucle;   // boucle fonctionnelle (cœur pur)
    private long prochainId = 1;

    public NoyauConscience(DescriptionPersonnage description) {
        this(description, 100);   // ~100 résumés semblables par défaut
    }

    public NoyauConscience(DescriptionPersonnage description, int seuilInformationGlobale) {
        desc = description;
        seuilInfoGlobale = max(2, seuilInformationGlobale);
        // Ancrage de naissance genré : tendance de départ, rien de figé.
        orientationAncrage = egalTexte(desc.genre, "femme") ? 0.6
                           : egalTexte(desc.genre, "homme") ? -0.6 : 0.0;
        penduleA.theta = 0.7 + 0.01 * desc.age;
        penduleB.theta = -1.1 + 0.013 * desc.nom.length();
        penduleB.longueur = 0.73;
        objectifsConscient.addAll(desc.objectifs);
        poidsZone.put(ZoneApprentissage.CONSCIENT, 0.30);      // présent : rapide
        poidsZone.put(ZoneApprentissage.SUBCONSCIENT, 0.12);   // passé : évolutif
        poidsZone.put(ZoneApprentissage.PETIT_CERVEAU, 0.05);  // personnalité : lente
        for (Map.Entry<String, Double> e : desc.facilitesHeritees.entrySet()) {
            double base = desc.competences.getOrDefault(e.getKey(), 0.0);
            competences.put(e.getKey(), borner(base + 0.5 * e.getValue(), 0, 1));
        }
        for (Map.Entry<String, Double> e : desc.competences.entrySet())
            competences.putIfAbsent(e.getKey(), borner(e.getValue(), 0, 1));
        for (int i = 0; i < causesEmotions.length; i++) causesEmotions[i] = "";
        boucle = new BoucleFonctionnelle(descriptionVersCarte(desc), null);
    }

    public DescriptionPersonnage description() { return desc; }
    public String nom() { return desc.nom; }
    public int age() { return desc.age; }
    public double jourActuel() { return jour; }
    public double orientationAncrage() { return orientationAncrage; }
    public double motifSouffrance() { return souffrance; }
    public double motifPlaisir() { return plaisir; }
    public double motifDoute() { return douteMotif; }
    public double motifEgo() { return ego; }
    public double culpabiliteInterne() { return culpabiliteInterne; }
    public double autonomieAttribution() { return autonomieAttribution; }
    public List<Souvenir> souvenirs() { return souvenirs; }
    public List<InformationGlobale> informationsGlobales() { return infosGlobales; }
    public static EtapeVie etapeVieDe(int age) {
        if (age <= 11) return EtapeVie.ENFANT;
        if (age <= 17) return EtapeVie.ADOLESCENT;
        if (age <= 64) return EtapeVie.ADULTE;
        return EtapeVie.PERSONNE_AGEE;
    }
    public EtapeVie etape() { return etapeVieDe(desc.age); }
    public static String nomEtapeVie(EtapeVie e) {
        switch (e) {
            case ENFANT: return "enfant (0-11 ans)";
            case ADOLESCENT: return "adolescent (12-17 ans)";
            case ADULTE: return "adulte (18-64 ans)";
            default: return "personne âgée (65 ans et plus)";
        }
    }

    // ------------------------------------------------------------ émotions
    // Cause réelle fournie par l'hôte, jamais inventée.
    public void declencherEmotion(Emotion e, double intensite, String cause) {
        int i = e.ordinal();
        emotions[i] = borner(emotions[i] + intensite, 0, plafondEmotion(e));
        if (cause != null && !cause.length() == 0) causesEmotions[i] = cause;
        if (e == Emotion.JOIE || e == Emotion.AMOUR || e == Emotion.TENDRESSE ||
            e == Emotion.SOULAGEMENT || e == Emotion.GRATITUDE)
            plaisir = borner(plaisir + intensite * 0.4, 0, 100);
        if (e == Emotion.TRISTESSE || e == Emotion.PEUR || e == Emotion.HONTE ||
            e == Emotion.SOLITUDE || e == Emotion.FRUSTRATION)
            souffrance = borner(souffrance + intensite * 0.4, 0, 100);
        if (e == Emotion.DOUTE || e == Emotion.ANXIETE)
            douteMotif = borner(douteMotif + intensite * 0.4, 0, 100);
        if (e == Emotion.FIERTE || e == Emotion.MEPRIS)
            ego = borner(ego + intensite * 0.3, 0, 100);
    }
    public double intensiteEmotion(Emotion e) { return emotions[e.ordinal()]; }
    public String causeEmotion(Emotion e) { return causesEmotions[e.ordinal()]; }
    public Emotion emotionDominante() {
        int meilleur = 0;
        for (int i = 1; i < emotions.length; i++)
            if (emotions[i] > emotions[meilleur]) meilleur = i;
        return Emotion.values()[meilleur];
    }

    // ------------------------------------------------------------ temps vécu
    public void avancerJours(double jours) {
        if (jours <= 0) return;
        jour += jours;
        penduleA.avancer(jours * 3600.0);
        penduleB.avancer(jours * 3600.0);
        for (int i = 0; i < emotions.length; i++) {
            emotions[i] *= puissanceDemi(jours / demiVieEmotion(Emotion.values()[i]));
            if (emotions[i] < 0.5) { emotions[i] = 0; causesEmotions[i] = ""; }
        }
        double retour = puissanceDemi(jours / 3.0);
        souffrance *= retour; plaisir *= retour; douteMotif *= retour; ego *= retour;
        culpabiliteInterne *= puissanceDemi(jours / 5.0);
        if (dernierReve != null) dernierReve.rappel *= puissanceDemi(jours / 0.5);
        for (Souvenir s : souvenirs) {
            // Tags temporaires (1-9) : dégradables si jamais repensés.
            if (s.tagTemporaire() && jour - s.dernierRappel > 90.0 && s.niveau > 1)
                s.niveau -= 1;
            if (s.niveau <= 0) { s.niveau = 0; s.tag = ""; }
        }
    }

    public String vivreCycle(String evenement) { return vivreCycle(evenement, true); }
    public String vivreCycle(String evenement, boolean memoriserAussi) {
        sujetCourant = evenement;
        penduleA.avancer(60.0); penduleB.avancer(60.0);
        if (memoriserAussi) memoriser(evenement, evenement, tagDepuis(evenement));
        return monologue();
    }

    // Monologue du Conscient : gabarits déterministes (phase des pendules)
    // remplis par l'état réel. Aucun aléatoire dans le texte.
    public String monologue() {
        String[] gabarits = {
            "Je repense à %S. %E, et ça me reste en tête.",
            "Là, tout de suite : %S. Je me demande ce que ça change pour moi.",
            "%E. Mon objectif reste %O, même si %S me travaille.",
            "Je vis %S comme ça vient, sans me raconter d'histoire."
        };
        String texte = gabarits[penduleA.indiceParmi(4)];
        Emotion dom = emotionDominante();
        String emotion = emotions[dom.ordinal()] > 5
            ? "Je ressens de la " + nomEmotion(dom) +
              (causesEmotions[dom.ordinal()].length() == 0
                  ? "" : " à cause de " + causesEmotions[dom.ordinal()])
            : "Je me sens plutôt calme";
        texte = BoucleFonctionnelle.remplacerTexte(
            BoucleFonctionnelle.remplacerTexte(
                BoucleFonctionnelle.remplacerTexte(texte, "%S",
                    sujetCourant.length() == 0 ? "ce moment" : sujetCourant),
                "%E", emotion),
            "%O", objectifsConscient.get(objectifsConscient.size() - 1));
        monologueActuel = texte;
        return texte;
    }
    public String mondeInterieur() {
        return "Monde intérieur de " + desc.nom + " : sujet « " + sujetCourant +
               " », émotion dominante " + nomEmotion(emotionDominante()) +
               ", ancrage " + BoucleFonctionnelle.formaterNombre(orientationAncrage, 2) + ".";
    }

    // ------------------------------------------------------------ mémoire
    // Validation Petit cerveau en deux temps : résumé, puis vrai contenu.
    public long memoriser(String contenu, String resume, String tag) {
        Souvenir s = new Souvenir();
        s.id = prochainId++; s.contenu = contenu; s.resume = resume;
        s.jourCreation = jour; s.dernierRappel = jour;
        s.valideResume = validerResume(resume);
        s.valideContenu = s.valideResume && validerContenu(contenu);
        if (s.valideResume && s.valideContenu) {
            s.niveau = 1;   // départ niveau 1, tag dès le niveau 1
            s.tag = (tag == null || tag.length() == 0) ? tagDepuis(contenu) : tag;
        } else { s.niveau = 0; s.tag = ""; }   // niveau 0 : aucun tag
        souvenirs.add(s);
        if (s.niveau >= 1) verifierInformationGlobale(resume);
        return s.id;
    }
    private boolean validerResume(String resume) {
        return resume != null && resume.length() >= 3 && !contient(resume, "mensonge inventé");
    }
    private boolean validerContenu(String contenu) {
        return contenu != null && contenu.length() >= 3 && !contient(contenu, "vécu inventé");
    }

    // Atténuation Fibonacci inversé : seuils 1,2,3,5,8,13,21,34,55,89...
    // jours depuis le dernier rappel ; graduelle, sans chute brutale.
    public double forceSouvenir(Souvenir s) {
        double age = max(0.0, jour - s.dernierRappel);
        double[] seuils = {1,2,3,5,8,13,21,34,55,89,144,233,377,610,987};
        int palier = 0;
        for (double t : seuils) if (age >= t) palier++;
        double base = 0.4 + 0.06 * s.niveau;
        return borner(base / (1.0 + 0.22 * palier), 0, 1);
    }
    public String sensationAge(Souvenir s) {
        double age = jour - s.jourCreation, force = forceSouvenir(s);
        if (age < 1.0 && force > 0.5) return "frais";
        if (age < 7.0 && force > 0.35) return "récent";
        if (force > 0.18) return "vieux";
        return "flou";
    }

    // Repenser par tag : ravive sans modifier l'original ; niveau 1->10 en
    // 36 jours repensés (1 mois 6 jours) ; niveau 10 = tag officiel permanent.
    public Souvenir repenserParTag(String tag) {
        for (Souvenir s : souvenirs) {
            if (egalTexte(s.tag, tag) && s.niveau >= 1) {
                s.joursRepenses.add((int) jour);
                s.dernierRappel = jour;
                double progression = borner(s.joursRepenses.size() / 36.0, 0, 1);
                int nouveau = 1 + (int) floor(9.0 * progression);
                if (nouveau > s.niveau) s.niveau = min(10, nouveau);
                apprendre(ZoneApprentissage.SUBCONSCIENT, "repenser " + tag, true);
                return s.copie();
            }
        }
        return null;
    }

    // ~100 résumés semblables à ≥ 70 % : information globale qui modifie
    // l'état du Petit cerveau (seuil paramétrable, défaut 100).
    private void verifierInformationGlobale(String resume) {
        int semblables = 0;
        for (Souvenir s : souvenirs)
            if (s.niveau >= 1 && similariteMots(resume, s.resume) >= 0.70) semblables++;
        if (semblables < seuilInfoGlobale) return;
        for (InformationGlobale info : infosGlobales)
            if (similariteMots(resume, info.resumeType) >= 0.70) return;
        InformationGlobale info = new InformationGlobale();
        info.resumeType = resume; info.occurrences = semblables; info.jourFormation = jour;
        infosGlobales.add(info);
        etatPersonnalite.put(resume,
            borner(etatPersonnalite.getOrDefault(resume, 0.0) + 0.5, -1, 1));
        apprendre(ZoneApprentissage.PETIT_CERVEAU, resume, true);
    }

    // ------------------------------------------------- règles du Petit cerveau
    // Pas de dieu sauf l'Univers, aucune idole, ne pas mentir sur l'univers
    // perçu (central), conscience de ses actions futures, honorer ses
    // connaissances, ne pas tuer sauf survie, fidélité à soi et à son
    // entourage, ne pas voler, pas de faux témoignage, rien contre la
    // volonté de quelqu'un, ne pas blesser pour le plaisir. Reproduction :
    // PAS un élément de survie. Exception nourriture : simplement manger.
    // Sept péchés déconseillés mais permis, culpabilité interne si faits.
    public DecisionRegle evaluerAction(String action) { return evaluerAction(action, ""); }
    public DecisionRegle evaluerAction(String action, String contexte) {
        boolean survie = contient(contexte, "survie") || contient(contexte, "danger de mort");
        DecisionRegle d = new DecisionRegle();
        String refus = null;
        if (contient(action, "mentir") || contient(action, "mensonge") ||
            contient(action, "inventer un vécu"))
            refus = "Je ne mens pas sur l'univers que je perçois.";
        else if (contient(action, "faux témoignage") || contient(action, "accuser à tort"))
            refus = "Pas de faux témoignage.";
        else if ((contient(action, "tuer") || contient(action, "éliminer")) && !survie)
            refus = "Je ne tue pas, sauf si ma survie en dépend.";
        else if (contient(action, "voler") || contient(action, "dérober"))
            refus = "Je ne vole pas.";
        else if (contient(action, "forcer") || contient(action, "contre sa volonté") ||
                 contient(action, "contre leur volonté"))
            refus = "Rien contre la volonté de quelqu'un.";
        else if (contient(action, "blesser pour le plaisir") ||
                 contient(action, "faire souffrir pour rire"))
            refus = "Je ne blesse pas pour le plaisir.";
        else if (contient(action, "adorer") && !contient(action, "univers"))
            refus = "Aucune idole ; pas de dieu sauf l'Univers.";
        else if (contient(action, "trahir"))
            refus = "Fidélité à moi-même et à mon entourage.";
        if (refus != null) { d.autorise = false; d.raison = refus; return d; }
        String[] peches = {"orgueil","avarice","luxure","envie","gourmandise","colère","paresse"};
        for (String p : peches) {
            if (contient(action, p)) {
                d.autorise = true; d.culpabilite = 15.0;
                d.raison = "C'est permis, mais déconseillé (" + p +
                           ") ; je sais que je vais m'en vouloir.";
                return d;
            }
        }
        d.autorise = true;
        if (contient(action, "manger")) d.raison = "Manger, c'est simplement manger.";
        else if (contient(action, "reproduction") || contient(action, "se reproduire"))
            d.raison = "La reproduction n'est pas un élément de survie ; c'est un " +
                       "choix, soumis au verrou de naissance.";
        else d.raison = "Je suis consciente de ce que cette action entraînera, et je l'assume.";
        return d;
    }
    public DecisionRegle accomplirAction(String action) { return accomplirAction(action, ""); }
    public DecisionRegle accomplirAction(String action, String contexte) {
        DecisionRegle d = evaluerAction(action, contexte);
        if (d.autorise && d.culpabilite > 0) {
            culpabiliteInterne = borner(culpabiliteInterne + d.culpabilite, 0, 100);
            declencherEmotion(Emotion.CULPABILITE, d.culpabilite, action);
        }
        return d;
    }

    // ------------------------------------------------------------ ancrage
    // Tendance de départ qui oriente selon le vécu ; rien de figé.
    public void enregistrerDeclenchementAncrage(double direction, double intensite) {
        orientationAncrage = borner(
            orientationAncrage + borner(direction, -1, 1) * borner(intensite, 0, 1) * 0.02,
            -1, 1);
    }

    // ------------------------------------------- attribution de soi (miroirs)
    public String attribuerAction(String action, double partSoi) {
        String verdict = partSoi >= 0.5
            ? "C'est bien moi qui ai fait ça : " + action + "."
            : "Ce n'est pas moi qui ai fait ça : " + action + ".";
        if (autonomieAttribution < 0.5)
            verdict += " (attribution automatique, encore peu autonome)";
        autonomieAttribution = borner(autonomieAttribution + 0.02, 0, 1);
        return verdict;
    }
    public String redemanderAttribution(String action, double partSoi) {
        return "Est-ce bien moi qui ai fait ça ? " + attribuerAction(action, partSoi);
    }

    // ------------------------------------------------------------ rêves
    // Deux éléments chaotiques : formule parmi 100, puis choix parmi les 100.
    // Seul le dernier rêve est partiellement rappelable, et il s'estompe.
    public Reve rever() {
        List<Souvenir> disponibles = new ArrayList<>();
        for (Souvenir s : souvenirs) if (s.niveau >= 1) disponibles.add(s);
        if (disponibles.size() < 2) return null;
        penduleA.avancer(300.0); penduleB.avancer(300.0);
        int formule = penduleA.indiceParmi(100);
        int choix = penduleB.indiceParmi(100);
        Souvenir a = disponibles.get((formule + choix) % disponibles.size());
        Souvenir b = disponibles.get((formule * 7 + choix * 3 + 1) % disponibles.size());
        if (b == a) b = disponibles.get(disponibles.size() - 1);
        Reve r = new Reve();
        r.elementA = a.resume; r.elementB = b.resume; r.formule = formule;
        r.jour = jour; r.rappel = 0.8;
        r.recit = "Je rêvais que « " + a.resume + " » se mélangeait à « " +
                  b.resume + " », sans que ça ait de sens au réveil.";
        dernierReve = r;
        return r;
    }
    public Reve dernierReve() {
        return (dernierReve != null && dernierReve.rappel > 0.05) ? dernierReve : null;
    }

    // ------------------------------------------------- apprentissage 3 zones
    public void apprendre(ZoneApprentissage zone, String signal, boolean reussite) {
        double delta = poidsZone.get(zone) * (reussite ? 1.0 : -0.6);
        competences.put(signal,
            borner(competences.getOrDefault(signal, 0.0) + delta * 0.1, 0, 1));
        if (zone == ZoneApprentissage.PETIT_CERVEAU)
            etatPersonnalite.put(signal,
                borner(etatPersonnalite.getOrDefault(signal, 0.0) + delta, -1, 1));
        if (!reussite) douteMotif = borner(douteMotif + 5, 0, 100);
    }
    public void ajusterPoidsZone(ZoneApprentissage zone, double poids) {
        poidsZone.put(zone, borner(poids, 0, 1));
    }
    public double competence(String domaine) {
        return competences.getOrDefault(domaine, 0.0);
    }

    // ------------------------------------------- discussions entre personnages
    public ResultatDiscussion discuterAvec(NoyauConscience autre, String sujet,
                                           String maPosition, String saPosition) {
        ResultatDiscussion r = new ResultatDiscussion();
        r.sujet = sujet;
        sujetCourant = sujet; autre.sujetCourant = sujet;
        r.desaccord = similariteMots(maPosition, saPosition) < 0.35;
        if (r.desaccord) {
            declencherEmotion(Emotion.FRUSTRATION, 25, "désaccord sur " + sujet);
            autre.declencherEmotion(Emotion.FRUSTRATION, 25, "désaccord sur " + sujet);
            double monAncrage = ancrageValeurs(maPosition);
            double sonAncrage = autre.ancrageValeurs(saPosition);
            r.decision = abs(monAncrage - sonAncrage) < 0.1
                ? "compromis : on essaie un bout de chaque position sur " + sujet
                : (monAncrage > sonAncrage ? maPosition : saPosition);
            r.reconciliation = true;
            declencherEmotion(Emotion.SOULAGEMENT, 20, "réconciliation sur " + sujet);
            autre.declencherEmotion(Emotion.SOULAGEMENT, 20, "réconciliation sur " + sujet);
            declencherEmotion(Emotion.TENDRESSE, 10, "on s'est reparlé après " + sujet);
            autre.declencherEmotion(Emotion.TENDRESSE, 10, "on s'est reparlé après " + sujet);
            memoriser("Discussion avec " + autre.nom() + " sur " + sujet +
                          " : désaccord, puis décision « " + r.decision + " ».",
                      "désaccord puis accord sur " + sujet, "discussion-" + tagDepuis(sujet));
            autre.memoriser("Discussion avec " + nom() + " sur " + sujet +
                                " : désaccord, puis décision « " + r.decision + " ».",
                            "désaccord puis accord sur " + sujet, "discussion-" + tagDepuis(sujet));
            frictionReflechissante("le désaccord sur " + sujet, saPosition);
            autre.frictionReflechissante("le désaccord sur " + sujet, maPosition);
        } else {
            r.decision = maPosition;
            declencherEmotion(Emotion.JOIE, 15, "accord sur " + sujet);
            autre.declencherEmotion(Emotion.JOIE, 15, "accord sur " + sujet);
        }
        r.resume = (r.desaccord ? "Désaccord sur " : "Accord sur ") + sujet +
                   " ; décision : " + r.decision +
                   (r.reconciliation ? " ; réconciliation faite." : ".");
        return r;
    }

    // Friction réfléchissante : se questionner, reformuler l'autre point de
    // vue, leçon gardée — sans jamais inventer de passé.
    public String frictionReflechissante(String evenement, String pointDeVueAutre) {
        douteMotif = borner(douteMotif + 10, 0, 100);
        String lecon = "Après " + evenement + ", je me demande ce que j'aurais pu " +
            "faire autrement. Si je reformule l'autre point de vue : « " +
            pointDeVueAutre + " ». Leçon que je garde : écouter ce point de vue " +
            "avant de répondre, la prochaine fois que ça se présente.";
        memoriser(lecon, "leçon après " + evenement, "lecon-" + tagDepuis(evenement));
        apprendre(ZoneApprentissage.PETIT_CERVEAU, "écoute", true);
        return lecon;
    }

    // ------------------------------------------------- cohérence conversation
    // Réponse directe d'abord, identité/âge directs, choix tranché, mémoire
    // du début, retour au sujet, émotion sur sa cause, fait absent honnête,
    // aucun vécu inventé, aucune récitation d'architecture.
    public String repondre(String message) {
        historique.add(message);
        String m = BoucleFonctionnelle.minuscules(message);
        if (contient(m, "ton nom") || contient(m, "tu t'appelles") ||
            contient(m, "qui es-tu") || contient(m, "qui es tu"))
            return "Je m'appelle " + desc.nom + ". " +
                   (desc.aspiration.length() == 0 ? ""
                       : "Ce qui me tient à cœur : " + desc.aspiration + ".");
        if (contient(m, "ton âge") || contient(m, "quel âge"))
            return "J'ai " + desc.age + " ans.";
        if (contient(m, "revenons") || contient(m, "pour en revenir") ||
            contient(m, "retour au sujet"))
            return "Oui, revenons à " +
                   (sujetCourant.length() == 0 ? "ce qu'on disait" : sujetCourant) +
                   ". C'est là qu'on en était.";
        if (contient(m, "au début") || contient(m, "premier message") ||
            contient(m, "tu te souviens de quoi on parlait")) {
            if (historique.size() > 1)
                return "Au début, tu m'as dit : « " + historique.get(0) +
                       " ». Je m'en souviens, c'est le fil de notre conversation.";
            return "On vient de commencer ; ton premier message, c'est celui-ci.";
        }
        int posOu = BoucleFonctionnelle.indiceTexte(m, " ou ");
        if (posOu >= 0 && BoucleFonctionnelle.indiceTexte(m, "?") >= 0) {
            String avant = BoucleFonctionnelle.sousTexte(message, 0, posOu);
            String apres = BoucleFonctionnelle.rogner(BoucleFonctionnelle.remplacerTexte(
                BoucleFonctionnelle.sousTexte(message, posOu + 4, message.length()), "?", ""));
            double scoreA = ancrageValeurs(avant), scoreB = ancrageValeurs(apres);
            String choix = scoreA != scoreB
                ? (scoreA > scoreB ? avant : apres)
                : (penduleB.indiceParmi(2) == 0 ? avant : apres);
            return "Je choisis : " + choix + ". C'est tranché, je ne vais pas te " +
                   "répondre les deux à la fois.";
        }
        if (contient(m, "comment tu te sens") || contient(m, "comment vas-tu") ||
            contient(m, "ton humeur")) {
            Emotion dom = emotionDominante();
            if (emotions[dom.ordinal()] > 5)
                return "Je ressens surtout de la " + nomEmotion(dom) +
                       (causesEmotions[dom.ordinal()].length() == 0
                           ? "." : ", à cause de " + causesEmotions[dom.ordinal()] + ".");
            return "Je me sens calme, rien de fort ne me traverse en ce moment.";
        }
        if (contient(m, "tu te souviens") || contient(m, "est-ce que c'est arrivé") ||
            contient(m, "ça vous est arrivé") || contient(m, "ça t'est arrivé")) {
            for (Souvenir s : souvenirs)
                if (s.niveau >= 1 && similariteMots(message, s.contenu) >= 0.25)
                    return "Oui, je m'en souviens : " + s.resume +
                           " (souvenir " + sensationAge(s) + ").";
            return "Non, ça ne nous est pas arrivé. Je ne vais pas inventer un " +
                   "souvenir que je n'ai pas.";
        }
        sujetCourant = message;
        Emotion dominante = emotionDominante();
        String reponse = "Sur « " + message + " », voici ce que j'en pense directement : " +
            "ça touche à " + (desc.aspiration.length() == 0 ? "ce que je vis" : desc.aspiration) + ".";
        if (emotions[dominante.ordinal()] > 20)
            reponse += " Je le vis avec de la " + nomEmotion(dominante) +
                       (causesEmotions[dominante.ordinal()].length() == 0
                           ? "." : ", à cause de " + causesEmotions[dominante.ordinal()] + ".");
        if (!desc.traits.length() == 0)
            reponse += " Ça me ressemble : je suis " + desc.traits.get(0) + ".";
        return reponse;
    }


    // ================================================================
    // BOUCLE FONCTIONNELLE — intégration hôte (délégation au cœur pur)
    // L'hôte fournit événements/capteurs dans une CarteBoucle, exécute
    // l'action retenue si elle n'est pas bloquée, rapporte la
    // conséquence, avance le temps au chargement (rattrapage) et
    // sauvegarde exporterEtat() dans son système de sauvegarde.
    // L'API historique ci-dessus est inchangée ; ceci s'y ajoute.
    // ================================================================
    public BoucleFonctionnelle boucle() { return boucle; }
    public CarteBoucle etatBoucle() { return boucle.etat(); }
    public static CarteBoucle creerEtatBoucle(CarteBoucle description, CarteBoucle options) {
        return BoucleFonctionnelle.creerEtat(description, options);
    }
    public CarteBoucle creerEtat() {
        boucle.reinitialiser(descriptionVersCarte(desc), null);
        synchroniserDepuisBoucle();
        return boucle.etat();
    }
    private void synchroniserDepuisBoucle() {
        CarteBoucle culpabilite = BoucleFonctionnelle.carteEnfant(
            boucle.etat(), "culpabilite");
        culpabiliteInterne = BoucleFonctionnelle.nombreEnfant(
            culpabilite, "valeur", culpabiliteInterne);
    }
    private static ListeBoucle listeTextesVersBoucle(List<String> source) {
        ListeBoucle liste = new ListeBoucle();
        if (source != null)
            for (String s : source) liste.ajouter(s);
        return liste;
    }
    private static CarteBoucle carteNombresVersBoucle(Map<String, Double> source) {
        CarteBoucle carte = new CarteBoucle();
        if (source != null)
            for (Map.Entry<String, Double> e : source.entrySet())
                carte.mettre(e.getKey(), e.getValue());
        return carte;
    }
    private static CarteBoucle descriptionVersCarte(DescriptionPersonnage d) {
        CarteBoucle carte = new CarteBoucle();
        carte.mettre("nom", d.nom);
        carte.mettre("age", (double) d.age);
        carte.mettre("genre", d.genre);
        carte.mettre("traits", listeTextesVersBoucle(d.traits));
        carte.mettre("valeurs", listeTextesVersBoucle(d.valeurs));
        carte.mettre("aspiration", d.aspiration);
        carte.mettre("competences", carteNombresVersBoucle(d.competences));
        carte.mettre("facilites_heritees", carteNombresVersBoucle(d.facilitesHeritees));
        carte.mettre("environnement", d.environnement);
        carte.mettre("objectifs", listeTextesVersBoucle(d.objectifs));
        return carte;
    }
    public CarteBoucle vivre(CarteBoucle evenement, CarteBoucle options) {
        CarteBoucle r = boucle.vivre(evenement, options);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle vivre(CarteBoucle evenement) { return vivre(evenement, null); }
    public CarteBoucle vivre(String texte) {
        CarteBoucle r = boucle.vivre(texte);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle preparerExperience(CarteBoucle evenement, CarteBoucle options) {
        return boucle.preparerExperience(evenement, options);
    }
    public CarteBoucle preparerExperience(CarteBoucle evenement) {
        return boucle.preparerExperience(evenement);
    }
    public CarteBoucle accomplirExperience(CarteBoucle preparation, String action,
            CarteBoucle consequence, CarteBoucle options) {
        CarteBoucle r = boucle.accomplirExperience(
            preparation, action, consequence, options);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle accomplirExperience(CarteBoucle preparation, String action,
            CarteBoucle consequence) {
        return accomplirExperience(preparation, action, consequence, null);
    }
    public CarteBoucle imaginer(String texteImagine, CarteBoucle options) {
        CarteBoucle r = boucle.imaginer(texteImagine, options);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle imaginer(String texteImagine) { return imaginer(texteImagine, null); }
    public CarteBoucle recevoirInformation(String texteInfo, CarteBoucle options) {
        CarteBoucle r = boucle.recevoirInformation(texteInfo, options);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle recevoirInformation(String texteInfo) {
        return recevoirInformation(texteInfo, null);
    }
    // rever() historique (sans argument, retourne Reve) est préservé ;
    // rever(options) et reverBoucle() sont le rêve de la boucle.
    public CarteBoucle rever(CarteBoucle options) {
        CarteBoucle r = boucle.rever(options);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle reverBoucle() { return rever(null); }
    public CarteBoucle consolider(CarteBoucle options) {
        return boucle.consolider(options);
    }
    public CarteBoucle consolider() { return boucle.consolider(); }
    public CarteBoucle avancerTemps(double jours, CarteBoucle options) {
        CarteBoucle r = boucle.avancerTemps(jours, options);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle avancerTemps(double jours) { return avancerTemps(jours, null); }
    public CarteBoucle avancerTemps(CarteBoucle duree, CarteBoucle options) {
        CarteBoucle r = boucle.avancerTemps(duree, options);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle controlerAvatar(CarteBoucle changement, CarteBoucle options) {
        return boucle.controlerAvatar(changement, options);
    }
    public CarteBoucle controlerAvatar(CarteBoucle changement) {
        return boucle.controlerAvatar(changement);
    }
    public CarteBoucle evaluerMorale(String texteAction, CarteBoucle options) {
        return boucle.evaluerMorale(texteAction, options);
    }
    public CarteBoucle evaluerMorale(String texteAction) {
        return boucle.evaluerMorale(texteAction);
    }
    public CarteBoucle reparerCulpabilite(String action, CarteBoucle options) {
        CarteBoucle r = boucle.reparerCulpabilite(action, options);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle reparerCulpabilite(String action) {
        return reparerCulpabilite(action, null);
    }
    // repondre(String) historique est préservé ; ceci est la réponse
    // de la boucle (réponse + cycle complet).
    public CarteBoucle repondreBoucle(String message, CarteBoucle options) {
        CarteBoucle r = boucle.repondre(message, options);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle repondreBoucle(String message) {
        return repondreBoucle(message, null);
    }
    public CarteBoucle lireSens(String nom) { return boucle.lireSens(nom); }
    public CarteBoucle lireSens() { return boucle.lireSens(); }
    public CarteBoucle ecrireSens(String nom, CarteBoucle detail) {
        CarteBoucle r = boucle.ecrireSens(nom, detail);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle ecrireSens(String nom, double intensite) {
        CarteBoucle r = boucle.ecrireSens(nom, intensite);
        synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle couvertureSens() { return boucle.couvertureSens(); }
    public CarteBoucle indicateurs() { return boucle.indicateurs(); }
    public CarteBoucle ablation(String mecanisme) { return boucle.ablation(mecanisme); }
    public String exporterEtat() { return boucle.exporterEtat(); }
    public CarteBoucle importerEtat(String texteExporte) {
        CarteBoucle r = boucle.importerEtat(texteExporte);
        synchroniserDepuisBoucle();
        return r;
    }
    public ListeBoucle chercherSouvenirs(String requete, CarteBoucle options) {
        return boucle.chercherSouvenirs(requete, options);
    }
    public ListeBoucle chercherSouvenirs(String requete) {
        return boucle.chercherSouvenirs(requete);
    }
    public CarteBoucle ajouterPrediction(String cle, Object valeurPrevue, double confiance) {
        return boucle.ajouterPrediction(cle, valeurPrevue, confiance);
    }
    public CarteBoucle ajouterPrediction(String cle, Object valeurPrevue) {
        return boucle.ajouterPrediction(cle, valeurPrevue);
    }
    public CarteBoucle repenserBoucle(String idOuTag) {
        return boucle.repenser(idOuTag, null);
    }
    public CarteBoucle associerPendules() { return boucle.associerPendules(null); }
    public CarteBoucle discuterBoucle(NoyauConscience autre, String sujet) {
        CarteBoucle r = boucle.discuter(autre.boucle, sujet, null);
        synchroniserDepuisBoucle();
        autre.synchroniserDepuisBoucle();
        return r;
    }
    public CarteBoucle proposerNaissanceBoucle(CarteBoucle descriptionEnfant,
            NoyauConscience autreParent) {
        return boucle.preparerNaissance(descriptionEnfant,
            autreParent == null ? null : autreParent.boucle, null);
    }
    public CarteBoucle confirmerNaissanceBoucle(boolean confirmationExplicite,
            NoyauConscience autreParent) {
        return boucle.confirmerNaissance(confirmationExplicite,
            autreParent == null ? null : autreParent.boucle, null);
    }

    // ------------------------------------------------- verrou de naissance
    // Aucune naissance sans confirmation explicite ; générateur parmi 1000,
    // pourcentage affiché, confirmation, probabilité (tirage déterministe).
    public PropositionNaissance proposerNaissance() {
        penduleA.avancer(120.0); penduleB.avancer(120.0);
        PropositionNaissance p = new PropositionNaissance();
        p.generateur = penduleA.indiceParmi(1000);
        p.pourcentage = 5 + penduleB.indiceParmi(91);
        p.confirmee = false;
        propositionEnAttente = p;
        return p;
    }
    // Hérédité : les facilités seulement, jamais le vécu des parents.
    public DescriptionPersonnage confirmerNaissance(boolean confirmationExplicite,
            NoyauConscience autreParent, String nomEnfant, String genreEnfant) {
        if (propositionEnAttente == null || !confirmationExplicite) return null;
        PropositionNaissance p = propositionEnAttente;
        propositionEnAttente = null;
        penduleA.avancer(60.0);
        if (penduleA.indiceParmi(100) >= p.pourcentage) return null;
        DescriptionPersonnage enfant = new DescriptionPersonnage();
        enfant.nom = nomEnfant; enfant.genre = genreEnfant; enfant.age = 0;
        enfant.environnement = desc.environnement;
        enfant.ancrage = "ancrage de naissance " + genreEnfant;
        enfant.aspiration = "";   // à découvrir par l'expérience, jamais assignée
        Set<String> domaines = new HashSet<>(desc.facilitesHeritees.keySet());
        domaines.addAll(autreParent.desc.facilitesHeritees.keySet());
        for (String d : domaines) {
            double a = desc.facilitesHeritees.getOrDefault(d, 0.0);
            double b = autreParent.desc.facilitesHeritees.getOrDefault(d, 0.0);
            enfant.facilitesHeritees.put(d, (a + b) / 2.0);
        }
        return enfant;
    }

    public String etat() {
        Emotion dom = emotionDominante();
        return desc.nom + ", " + desc.age + " ans (" + nomEtapeVie(etape()) +
               "), jour vécu " + (int) jour + ", souvenirs " + souvenirs.size() +
               ", émotion dominante " + nomEmotion(dom) + " (" + (int) emotions[dom.ordinal()] +
               "), motifs souffrance/plaisir/doute/ego " + (int) souffrance + "/" +
               (int) plaisir + "/" + (int) douteMotif + "/" + (int) ego +
               ", ancrage " + BoucleFonctionnelle.formaterNombre(orientationAncrage, 2) +
               ", autonomie d'attribution " + BoucleFonctionnelle.formaterNombre(autonomieAttribution, 2) +
               ", sens " + BoucleFonctionnelle.texteEnfant(
                   boucle.couvertureSens(), "couverture", "");
    }

    private double ancrageValeurs(String texte) {
        double score = 0.0;
        for (String v : desc.valeurs) if (contient(texte, v)) score += 1.0;
        for (String t : desc.traits) if (contient(texte, t)) score += 0.5;
        return score;
    }
    private static String tagDepuis(String texte) {
        List<String> mots = motsDe(texte);
        String tag = "";
        for (int i = 0; i < mots.size() && i < 3; i++) {
            if (tag.length() > 0) tag += "-";
            tag += mots.get(i);
        }
        return tag.length() == 0 ? "souvenir" : tag;
    }

    // ========================================================================
    // BOUCLE FONCTIONNELLE — CŒUR PUR (code pur du langage)
    // ------------------------------------------------------------------------
    // Séparation cœur pur / intégration hôte :
    //   * Ce cœur ne dépend d'aucune bibliothèque externe et n'utilise aucune
    //     collection, aucun JSON, aucune fonction mathématique et aucune
    //     fonction de texte de la bibliothèque standard. Listes, cartes,
    //     tampon de texte, normalisation, concepts, morale, sinus,
    //     exponentielle, racine carrée, formatage et analyse JSON canonique,
    //     somme de contrôle et tirages déterministes sont écrits ici, à la
    //     main, avec seulement les primitives du langage/runtime : nombres,
    //     booléens, caractères, chaînes, tableaux, objets et classes.
    //   * L'intégration hôte (plus haut : description historique, démo,
    //     console) fournit les événements/capteurs et exécute l'action
    //     retenue si elle n'est pas bloquée ; elle rapporte la conséquence.
    // Boucle fermée, dans l'ordre journalisé : perception -> ressenti ->
    // monde virtuel différencié pendant le vécu (zones mémoire, projection,
    // miroir) -> monologue -> objectif arbitré des trois cerveaux -> action
    // (bloquée si morale enfreinte) -> conséquence -> enregistrement
    // (source obligatoire vécu/imaginé/rêvé/information reçue, niveau 1,
    // tag temporaire, modulation de l'avatar du petit cerveau pendant
    // l'enregistrement, sans interruption du conscient, effacement puis
    // reconstruction des états maintenus actifs) -> adaptation
    // (apprentissage trois zones, préférences, ressentis futurs,
    // compétences, identité, culpabilité réparable et décroissante).
    // Honnêteté : compréhension lexicale déterministe ; les indicateurs sont
    // des mesures fonctionnelles observables, aucune preuve d'expérience
    // subjective réelle, aucun pourcentage de « vraie conscience ».
    // Export : JSON canonique maison (clés triées, nombres à 12 décimales
    // au plus) + somme de contrôle FNV-1a 64 bits (détection d'altération
    // accidentelle, pas une signature cryptographique).
    // ========================================================================

    // ------------------------------------------------- liste pure (tableau)
    public static class ListeBoucle
    {
        public Object[] elements = new Object[8];
        public int nombre = 0;
        public ListeBoucle ajouter(Object valeur)
        {
            if (nombre >= elements.length)
            {
                Object[] nouveau = new Object[elements.length * 2];
                for (int i = 0; i < nombre; i++) nouveau[i] = elements[i];
                elements = nouveau;
            }
            elements[nombre] = valeur;
            nombre = nombre + 1;
            return this;
        }
        public Object obtenir(int indice)
        {
            if (indice < 0 || indice >= nombre) return null;
            return elements[indice];
        }
        public void mettre(int indice, Object valeur)
        {
            if (indice >= 0 && indice < nombre) elements[indice] = valeur;
        }
        public void insererPremier(Object valeur)
        {
            ajouter(valeur);
            for (int i = nombre - 1; i > 0; i--) elements[i] = elements[i - 1];
            elements[0] = valeur;
        }
        public void retirerPremier()
        {
            if (nombre == 0) return;
            for (int i = 1; i < nombre; i++) elements[i - 1] = elements[i];
            nombre = nombre - 1;
            elements[nombre] = null;
        }
        public void garderDerniers(int maximum)
        {
            while (nombre > maximum) retirerPremier();
        }
        public void garderPremiers(int maximum)
        {
            if (nombre > maximum) nombre = maximum;
        }
        public boolean contientTexte(String texte)
        {
            for (int i = 0; i < nombre; i++)
                if (BoucleFonctionnelle.estTexte(elements[i]) &&
                    BoucleFonctionnelle.egalTexte((String)elements[i], texte))
                    return true;
            return false;
        }
    }

    // ------------------------------------------- carte pure (clés/valeurs)
    public static class CarteBoucle
    {
        public String[] cles = new String[8];
        public Object[] valeurs = new Object[8];
        public int nombre = 0;
        public int indiceCle(String cle)
        {
            for (int i = 0; i < nombre; i++)
                if (BoucleFonctionnelle.egalTexte(cles[i], cle)) return i;
            return -1;
        }
        public boolean contient(String cle) { return indiceCle(cle) >= 0; }
        public Object obtenir(String cle)
        {
            int i = indiceCle(cle);
            if (i < 0) return null;
            return valeurs[i];
        }
        public CarteBoucle mettre(String cle, Object valeur)
        {
            int i = indiceCle(cle);
            if (i >= 0) { valeurs[i] = valeur; return this; }
            if (nombre >= cles.length)
            {
                String[] nouvellesCles = new String[cles.length * 2];
                Object[] nouvellesValeurs = new Object[valeurs.length * 2];
                for (int j = 0; j < nombre; j++)
                {
                    nouvellesCles[j] = cles[j];
                    nouvellesValeurs[j] = valeurs[j];
                }
                cles = nouvellesCles;
                valeurs = nouvellesValeurs;
            }
            cles[nombre] = cle;
            valeurs[nombre] = valeur;
            nombre = nombre + 1;
            return this;
        }
        public void supprimer(String cle)
        {
            int i = indiceCle(cle);
            if (i < 0) return;
            for (int j = i + 1; j < nombre; j++)
            {
                cles[j - 1] = cles[j];
                valeurs[j - 1] = valeurs[j];
            }
            nombre = nombre - 1;
        }
        public String[] clesTableau()
        {
            String[] copie = new String[nombre];
            for (int i = 0; i < nombre; i++) copie[i] = cles[i];
            return copie;
        }
    }

    // --------------------------------------------- tampon de texte pur
    public static class TexteBoucle
    {
        public char[] caracteres = new char[64];
        public int nombre = 0;
        public TexteBoucle ajouterChar(char c)
        {
            if (nombre >= caracteres.length)
            {
                char[] nouveau = new char[caracteres.length * 2];
                for (int i = 0; i < nombre; i++) nouveau[i] = caracteres[i];
                caracteres = nouveau;
            }
            caracteres[nombre] = c;
            nombre = nombre + 1;
            return this;
        }
        public TexteBoucle ajouterTexte(String texte)
        {
            if (texte == null) return this;
            for (int i = 0; i < BoucleFonctionnelle.longueurTexte(texte); i++)
                ajouterChar(BoucleFonctionnelle.charA(texte, i));
            return this;
        }
        public String texte()
        {
            return BoucleFonctionnelle.texteDepuisChars(caracteres, nombre);
        }
    }

    // ------------------------------------------------ analyseur JSON pur
    public static class AnalyseurJsonBoucle
    {
        public String texteSource = "";
        public int position = 0;
        public String erreur = "";
        public void sauterEspaces()
        {
            while (position < BoucleFonctionnelle.longueurTexte(texteSource))
            {
                char c = BoucleFonctionnelle.charA(texteSource, position);
                if (c == ' ' || c == '\n' || c == '\r' || c == '\t')
                    position = position + 1;
                else break;
            }
        }
        public char caractereCourant()
        {
            if (position >= BoucleFonctionnelle.longueurTexte(texteSource))
                return '\0';
            return BoucleFonctionnelle.charA(texteSource, position);
        }
        public boolean consommerMot(String mot)
        {
            int n = BoucleFonctionnelle.longueurTexte(mot);
            if (position + n > BoucleFonctionnelle.longueurTexte(texteSource))
                return false;
            for (int i = 0; i < n; i++)
                if (BoucleFonctionnelle.charA(texteSource, position + i) !=
                    BoucleFonctionnelle.charA(mot, i)) return false;
            position = position + n;
            return true;
        }
        public Object analyserValeur()
        {
            sauterEspaces();
            char c = caractereCourant();
            if (c == '{') return analyserCarte();
            if (c == '[') return analyserListe();
            if (c == '"') return analyserChaine();
            if (c == 't' && consommerMot("true")) return true;
            if (c == 'f' && consommerMot("false")) return false;
            if (c == 'n' && consommerMot("null")) return null;
            return analyserNombre();
        }
        public CarteBoucle analyserCarte()
        {
            CarteBoucle carte = new CarteBoucle();
            position = position + 1;
            sauterEspaces();
            if (caractereCourant() == '}') { position = position + 1; return carte; }
            while (true)
            {
                sauterEspaces();
                if (caractereCourant() != '"') { erreur = "cle attendue"; return carte; }
                String cle = analyserChaine();
                sauterEspaces();
                if (caractereCourant() != ':') { erreur = "deux-points attendu"; return carte; }
                position = position + 1;
                Object valeur = analyserValeur();
                carte.mettre(cle, valeur);
                sauterEspaces();
                if (caractereCourant() == ',') { position = position + 1; continue; }
                if (caractereCourant() == '}') { position = position + 1; return carte; }
                erreur = "virgule ou accolade attendue";
                return carte;
            }
        }
        public ListeBoucle analyserListe()
        {
            ListeBoucle liste = new ListeBoucle();
            position = position + 1;
            sauterEspaces();
            if (caractereCourant() == ']') { position = position + 1; return liste; }
            while (true)
            {
                liste.ajouter(analyserValeur());
                sauterEspaces();
                if (caractereCourant() == ',') { position = position + 1; continue; }
                if (caractereCourant() == ']') { position = position + 1; return liste; }
                erreur = "virgule ou crochet attendu";
                return liste;
            }
        }
        public int valeurHexa(char c)
        {
            if (c >= '0' && c <= '9') return c - '0';
            if (c >= 'a' && c <= 'f') return c - 'a' + 10;
            if (c >= 'A' && c <= 'F') return c - 'A' + 10;
            return -1;
        }
        public String analyserChaine()
        {
            TexteBoucle tampon = new TexteBoucle();
            position = position + 1;
            while (position < BoucleFonctionnelle.longueurTexte(texteSource))
            {
                char c = BoucleFonctionnelle.charA(texteSource, position);
                position = position + 1;
                if (c == '"') return tampon.texte();
                if (c == '\\')
                {
                    if (position >= BoucleFonctionnelle.longueurTexte(texteSource))
                        break;
                    char e = BoucleFonctionnelle.charA(texteSource, position);
                    position = position + 1;
                    if (e == 'n') tampon.ajouterChar('\n');
                    else if (e == 'r') tampon.ajouterChar('\r');
                    else if (e == 't') tampon.ajouterChar('\t');
                    else if (e == 'b') tampon.ajouterChar('\b');
                    else if (e == 'f') tampon.ajouterChar('\f');
                    else if (e == 'u')
                    {
                        int code = 0;
                        boolean ok = true;
                        for (int i = 0; i < 4; i++)
                        {
                            if (position >= BoucleFonctionnelle.longueurTexte(texteSource))
                            { ok = false; break; }
                            int h = valeurHexa(BoucleFonctionnelle.charA(texteSource, position));
                            position = position + 1;
                            if (h < 0) { ok = false; break; }
                            code = code * 16 + h;
                        }
                        if (ok) tampon.ajouterChar((char)code);
                        else erreur = "echappement unicode invalide";
                    }
                    else tampon.ajouterChar(e);
                }
                else tampon.ajouterChar(c);
            }
            erreur = "chaine non fermee";
            return tampon.texte();
        }
        public Object analyserNombre()
        {
            int debut = position;
            boolean negatif = false;
            if (caractereCourant() == '-') { negatif = true; position = position + 1; }
            double valeur = 0.0;
            boolean chiffre = false;
            while (caractereCourant() >= '0' && caractereCourant() <= '9')
            {
                valeur = valeur * 10.0 + (caractereCourant() - '0');
                position = position + 1;
                chiffre = true;
            }
            if (caractereCourant() == '.')
            {
                position = position + 1;
                double diviseur = 10.0;
                while (caractereCourant() >= '0' && caractereCourant() <= '9')
                {
                    valeur = valeur + (caractereCourant() - '0') / diviseur;
                    diviseur = diviseur * 10.0;
                    position = position + 1;
                    chiffre = true;
                }
            }
            if (!chiffre) { erreur = "valeur invalide"; position = debut + 1; return null; }
            if (caractereCourant() == 'e' || caractereCourant() == 'E')
            {
                position = position + 1;
                boolean exposantNegatif = false;
                if (caractereCourant() == '-') { exposantNegatif = true; position = position + 1; }
                else if (caractereCourant() == '+') position = position + 1;
                int exposant = 0;
                while (caractereCourant() >= '0' && caractereCourant() <= '9')
                {
                    exposant = exposant * 10 + (caractereCourant() - '0');
                    position = position + 1;
                }
                for (int i = 0; i < exposant; i++)
                    valeur = exposantNegatif ? valeur / 10.0 : valeur * 10.0;
            }
            if (negatif) valeur = -valeur;
            return valeur;
        }
    }

    // ------------------------------------------------ moteur de la boucle
    public static class BoucleFonctionnelle
    {
        public static final String versionBoucle = "1.0.0";
        public static final String[] sourcesBoucle = new String[]
            { "vecu", "imagine", "reve", "information-recue" };
        public static final String[] emotionsBoucle = new String[]
        {
            "joie", "tristesse", "peur", "colere", "surprise", "degout",
            "honte", "culpabilite", "fierte", "amour", "ennui", "espoir",
            "anxiete", "gratitude", "solitude", "calme", "frustration",
            "jalousie", "doute", "faim", "fatigue", "confiance",
            "anticipation", "mepris", "tendresse", "soulagement", "curiosité", "émerveillement", "nostalgie", "compassion"
        };
        public static final String[] etapesBoucle = new String[]
        {
            "perception", "ressenti", "monde_virtuel", "monologue",
            "objectif", "action", "consequence", "enregistrement",
            "adaptation"
        };
        private CarteBoucle etatInterne;

        public BoucleFonctionnelle(CarteBoucle description, CarteBoucle options)
        {
            etatInterne = creerEtat(description, options);
        }
        public BoucleFonctionnelle(CarteBoucle etatExistant)
        {
            etatInterne = assurerEtat(etatExistant);
        }
        public CarteBoucle etat() { return etatInterne; }
        public void reinitialiser(CarteBoucle description, CarteBoucle options)
        {
            etatInterne = creerEtat(description, options);
        }
        public void remplacerEtat(CarteBoucle nouvelEtat)
        {
            etatInterne = assurerEtat(nouvelEtat);
        }

        // Primitives du runtime seulement : types de base et accès aux
        // caractères d'une chaîne. Tout le reste du cœur est du code pur.
        public static boolean estNombre(Object v) {
            return v instanceof Double || v instanceof Integer ||
                   v instanceof Long || v instanceof Float;
        }
        public static double nombreDe(Object v, double defaut) {
            if (v instanceof Double) return ((Double) v).doubleValue();
            if (v instanceof Integer) return ((Integer) v).intValue();
            if (v instanceof Long) return ((Long) v).longValue();
            if (v instanceof Float) return ((Float) v).floatValue();
            return defaut;
        }
        public static boolean estTexte(Object v) { return v instanceof String; }
        public static boolean estBooleen(Object v) { return v instanceof Boolean; }
        public static boolean booleenDe(Object v, boolean defaut) {
            return v instanceof Boolean ? ((Boolean) v).booleanValue() : defaut;
        }
        public static boolean estCarte(Object v) { return v instanceof CarteBoucle; }
        public static boolean estListe(Object v) { return v instanceof ListeBoucle; }
        public static char charA(String texte, int indice) { return texte.charAt(indice); }
        public static int longueurTexte(String texte) {
            return texte == null ? 0 : texte.length();
        }
        public static String texteDepuisChars(char[] caracteres, int nombre) {
            return new String(caracteres, 0, nombre);
        }
        public static String texteDe(Object v, String defaut) {
            if (v instanceof String) return (String) v;
            if (estNombre(v)) return formaterCanonique(nombreDe(v, 0.0));
            if (v instanceof Boolean)
                return ((Boolean) v).booleanValue() ? "true" : "false";
            return defaut;
        }
        public static String sommeControle(String contenu) {
            long h = -3750763034362895579L;
            for (int i = 0; i < longueurTexte(contenu); i++) {
                h = h ^ (long) charA(contenu, i);
                h = h * 1099511628211L;
            }
            TexteBoucle tampon = new TexteBoucle();
            String chiffres = "0123456789abcdef";
            for (int i = 15; i >= 0; i--) {
                int quartet = (int) ((h >>> (i * 4)) & 15L);
                tampon.ajouterChar(charA(chiffres, quartet));
            }
            return tampon.texte();
        }
        // ------------------------------------------------ maths pures
        public static double borner(double v, double mini, double maxi)
        {
            if (v != v) return mini;
            if (v < mini) return mini;
            if (v > maxi) return maxi;
            return v;
        }
        public static double absolu(double v) { return v < 0.0 ? -v : v; }
        public static double minimum(double a, double b) { return a < b ? a : b; }
        public static double maximum(double a, double b) { return a > b ? a : b; }
        public static int minimumEntier(int a, int b) { return a < b ? a : b; }
        public static int maximumEntier(int a, int b) { return a > b ? a : b; }
        public static double plancher(double v)
        {
            long entier = (long)v;
            if (v < 0.0 && (double)entier != v) entier = entier - 1;
            return (double)entier;
        }
        public static double arrondir(double v, int decimales)
        {
            double facteur = 1.0;
            for (int i = 0; i < decimales; i++) facteur = facteur * 10.0;
            double signe = v < 0.0 ? -1.0 : 1.0;
            return signe * plancher(absolu(v) * facteur + 0.5) / facteur;
        }
        public static double racineCarree(double v)
        {
            if (v <= 0.0) return 0.0;
            double estimation = v > 1.0 ? v : 1.0;
            for (int i = 0; i < 40; i++)
                estimation = (estimation + v / estimation) / 2.0;
            return estimation;
        }
        public static double exponentielle(double x)
        {
            double ln2 = 0.6931471805599453;
            double kReel = plancher(x / ln2);
            long k = (long)kReel;
            double r = x - kReel * ln2;
            double somme = 1.0;
            double terme = 1.0;
            for (int i = 1; i <= 20; i++)
            {
                terme = terme * r / i;
                somme = somme + terme;
            }
            if (k > 0) for (long i = 0; i < k; i++) somme = somme * 2.0;
            if (k < 0) for (long i = 0; i < -k; i++) somme = somme / 2.0;
            return somme;
        }
        public static double puissanceDemi(double exposant)
        {
            return exponentielle(-exposant * 0.6931471805599453);
        }
        public static double sinusPur(double x)
        {
            double deuxPi = 6.283185307179586;
            double tours = plancher(x / deuxPi);
            x = x - tours * deuxPi;
            if (x > 3.141592653589793) x = x - deuxPi;
            double somme = x;
            double terme = x;
            for (int i = 1; i <= 12; i++)
            {
                terme = -terme * x * x / ((2 * i) * (2 * i + 1));
                somme = somme + terme;
            }
            return somme;
        }
        public static String formaterNombre(double v, int decimales)
        {
            TexteBoucle tampon = new TexteBoucle();
            if (v < 0.0) { tampon.ajouterChar('-'); v = -v; }
            // Arrondi exact par mise à l'échelle entière : 0,62 formaté à
            // 12 décimales donne 0.620000000000, jamais 0.619999999999.
            double facteur = 1.0;
            long facteurEntier = 1L;
            for (int i = 0; i < decimales; i++)
            {
                facteur = facteur * 10.0;
                facteurEntier = facteurEntier * 10L;
            }
            long misAEchelle = (long)plancher(v * facteur + 0.5);
            long partieEntiere = decimales > 0
                ? misAEchelle / facteurEntier : misAEchelle;
            long fractionEntiere = decimales > 0
                ? misAEchelle % facteurEntier : 0L;
            TexteBoucle inverse = new TexteBoucle();
            if (partieEntiere == 0) inverse.ajouterChar('0');
            while (partieEntiere > 0)
            {
                inverse.ajouterChar((char)('0' + (int)(partieEntiere % 10)));
                partieEntiere = partieEntiere / 10;
            }
            for (int i = inverse.nombre - 1; i >= 0; i--)
                tampon.ajouterChar(inverse.caracteres[i]);
            if (decimales > 0)
            {
                tampon.ajouterChar('.');
                long diviseur = facteurEntier / 10L;
                for (int i = 0; i < decimales; i++)
                {
                    int chiffre = diviseur > 0L
                        ? (int)(fractionEntiere / diviseur) : 0;
                    tampon.ajouterChar((char)('0' + chiffre));
                    if (diviseur > 0L)
                    {
                        fractionEntiere = fractionEntiere % diviseur;
                        diviseur = diviseur / 10L;
                    }
                }
            }
            return tampon.texte();
        }
        public static String formaterCanonique(double v)
        {
            if (v == plancher(v) && absolu(v) < 1000000000000000.0)
                return formaterNombre(v, 0);
            String texte = formaterNombre(v, 12);
            int fin = longueurTexte(texte);
            while (fin > 0 && charA(texte, fin - 1) == '0') fin = fin - 1;
            if (fin > 0 && charA(texte, fin - 1) == '.') fin = fin - 1;
            TexteBoucle tampon = new TexteBoucle();
            for (int i = 0; i < fin; i++) tampon.ajouterChar(charA(texte, i));
            String resultat = tampon.texte();
            if (egalTexte(resultat, "-0")) return "0";
            return resultat;
        }
        public static String entierTexte(long v)
        {
            return formaterNombre((double)v, 0);
        }

        // ------------------------------------------------ texte pur
        public static boolean egalTexte(String a, String b)
        {
            if (a == null || b == null) return a == null && b == null;
            if (longueurTexte(a) != longueurTexte(b)) return false;
            for (int i = 0; i < longueurTexte(a); i++)
                if (charA(a, i) != charA(b, i)) return false;
            return true;
        }
        public static int comparerTexte(String a, String b)
        {
            int n = minimumEntier(longueurTexte(a), longueurTexte(b));
            for (int i = 0; i < n; i++)
            {
                if (charA(a, i) < charA(b, i)) return -1;
                if (charA(a, i) > charA(b, i)) return 1;
            }
            if (longueurTexte(a) < longueurTexte(b)) return -1;
            if (longueurTexte(a) > longueurTexte(b)) return 1;
            return 0;
        }
        public static char minusculeChar(char c)
        {
            if (c >= 'A' && c <= 'Z') return (char)(c + 32);
            if (c >= 'À' && c <= 'Þ' && c != '×') return (char)(c + 32);
            if (c == 'Œ') return 'œ';
            if (c == 'Ÿ') return 'ÿ';
            return c;
        }
        public static String minuscules(String texte)
        {
            if (texte == null) return "";
            TexteBoucle tampon = new TexteBoucle();
            for (int i = 0; i < longueurTexte(texte); i++)
                tampon.ajouterChar(minusculeChar(charA(texte, i)));
            return tampon.texte();
        }
        public static boolean estLettre(char c)
        {
            if (c >= 'a' && c <= 'z') return true;
            if (c >= 'A' && c <= 'Z') return true;
            if (c >= 'À' && c <= 'ÿ' && c != '×' && c != '÷') return true;
            if (c == 'Œ' || c == 'œ') return true;
            return false;
        }
        public static int indiceTexte(String texte, String morceau)
        {
            if (texte == null || morceau == null) return -1;
            int n = longueurTexte(texte);
            int m = longueurTexte(morceau);
            if (m == 0) return 0;
            for (int i = 0; i + m <= n; i++)
            {
                boolean egal = true;
                for (int j = 0; j < m; j++)
                    if (charA(texte, i + j) != charA(morceau, j)) egal = false;
                if (egal) return i;
            }
            return -1;
        }
        public static String sousTexte(String texte, int debut, int fin)
        {
            if (texte == null) return "";
            if (debut < 0) debut = 0;
            if (fin > longueurTexte(texte)) fin = longueurTexte(texte);
            TexteBoucle tampon = new TexteBoucle();
            for (int i = debut; i < fin; i++) tampon.ajouterChar(charA(texte, i));
            return tampon.texte();
        }
        public static String remplacerTexte(String texte, String ancien, String nouveau)
        {
            if (texte == null) return "";
            TexteBoucle tampon = new TexteBoucle();
            int i = 0;
            int m = longueurTexte(ancien);
            while (i < longueurTexte(texte))
            {
                boolean egal = m > 0 && i + m <= longueurTexte(texte);
                if (egal)
                    for (int j = 0; j < m; j++)
                        if (charA(texte, i + j) != charA(ancien, j)) egal = false;
                if (egal) { tampon.ajouterTexte(nouveau); i = i + m; }
                else { tampon.ajouterChar(charA(texte, i)); i = i + 1; }
            }
            return tampon.texte();
        }
        public static String rogner(String texte)
        {
            if (texte == null) return "";
            int debut = 0;
            int fin = longueurTexte(texte);
            while (debut < fin && charA(texte, debut) == ' ') debut = debut + 1;
            while (fin > debut && charA(texte, fin - 1) == ' ') fin = fin - 1;
            return sousTexte(texte, debut, fin);
        }
        public static String rognerFin(String texte, String caracteres)
        {
            if (texte == null) return "";
            int fin = longueurTexte(texte);
            while (fin > 0 && indiceTexte(caracteres,
                    sousTexte(texte, fin - 1, fin)) >= 0) fin = fin - 1;
            return sousTexte(texte, 0, fin);
        }
        public static char sansAccent(char c)
        {
            c = minusculeChar(c);
            if (c == 'à' || c == 'á' || c == 'â' || c == 'ã' || c == 'ä' || c == 'å' || c == 'æ') return 'a';
            if (c == 'è' || c == 'é' || c == 'ê' || c == 'ë') return 'e';
            if (c == 'ì' || c == 'í' || c == 'î' || c == 'ï') return 'i';
            if (c == 'ò' || c == 'ó' || c == 'ô' || c == 'õ' || c == 'ö' || c == 'œ') return 'o';
            if (c == 'ù' || c == 'ú' || c == 'û' || c == 'ü') return 'u';
            if (c == 'ý' || c == 'ÿ') return 'y';
            if (c == 'ç') return 'c';
            if (c == 'ñ') return 'n';
            return c;
        }
        public static String normaliser(Object valeur)
        {
            String texte = texteDe(valeur, "");
            TexteBoucle tampon = new TexteBoucle();
            boolean espacePrecedent = true;
            for (int i = 0; i < longueurTexte(texte); i++)
            {
                char c = sansAccent(charA(texte, i));
                if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '-')
                {
                    tampon.ajouterChar(c);
                    espacePrecedent = false;
                }
                else if (!espacePrecedent)
                {
                    tampon.ajouterChar(' ');
                    espacePrecedent = true;
                }
            }
            String resultat = tampon.texte();
            if (longueurTexte(resultat) > 0 &&
                charA(resultat, longueurTexte(resultat) - 1) == ' ')
                resultat = sousTexte(resultat, 0, longueurTexte(resultat) - 1);
            return resultat;
        }
        public static ListeBoucle jetons(Object valeur)
        {
            String norm = normaliser(valeur);
            String[] vides = new String[]
            {
                "le", "la", "les", "un", "une", "des", "de", "du", "au",
                "aux", "et", "ou", "je", "tu", "il", "elle", "nous",
                "vous", "ils", "elles", "est", "sont", "dans", "sur",
                "avec", "pour", "que", "qui", "ce", "cette", "mon", "ma",
                "mes", "son", "sa", "ses", "pas", "plus"
            };
            ListeBoucle resultat = new ListeBoucle();
            TexteBoucle courant = new TexteBoucle();
            for (int i = 0; i <= longueurTexte(norm); i++)
            {
                char c = i < longueurTexte(norm) ? charA(norm, i) : ' ';
                if (c == ' ')
                {
                    String mot = courant.texte();
                    courant = new TexteBoucle();
                    if (longueurTexte(mot) > 2)
                    {
                        boolean vide = false;
                        for (int j = 0; j < vides.length; j++)
                            if (egalTexte(mot, vides[j])) vide = true;
                        if (!vide) resultat.ajouter(mot);
                    }
                }
                else courant.ajouterChar(c);
            }
            return resultat;
        }
        public static ListeBoucle concepts(Object valeur)
        {
            ListeBoucle mots = jetons(valeur);
            ListeBoucle resultat = new ListeBoucle();
            for (int i = 0; i < mots.nombre; i++)
            {
                String mot = (String)mots.obtenir(i);
                if (!resultat.contientTexte(mot)) resultat.ajouter(mot);
            }
            String[][] synonymes = new String[][]
            {
                new String[] { "joie", "bonheur", "heureux", "heureuse", "content", "contente", "plaisir" },
                new String[] { "peur", "crainte", "effroi", "anxiete", "angoisse" },
                new String[] { "maison", "foyer", "habitation", "demeure" },
                new String[] { "manger", "nourriture", "repas", "aliment", "faim" },
                new String[] { "ami", "amie", "copain", "copine", "compagnon", "compagne" },
                new String[] { "travail", "emploi", "bureau", "tache", "projet" },
                new String[] { "apprendre", "etudier", "comprendre", "decouvrir", "connaissance" },
                new String[] { "douleur", "souffrance", "mal", "blessure" },
                new String[] { "amour", "tendresse", "affection", "attachement" },
                new String[] { "colere", "furie", "rage", "enerve", "enervee" },
                new String[] { "fatigue", "epuisement", "sommeil", "repos" },
                new String[] { "objectif", "but", "intention", "projet", "ambition" }
            };
            for (int i = 0; i < synonymes.length; i++)
            {
                boolean present = false;
                for (int j = 0; j < synonymes[i].length; j++)
                    if (mots.contientTexte(synonymes[i][j])) present = true;
                if (present && !resultat.contientTexte(synonymes[i][0]))
                    resultat.ajouter(synonymes[i][0]);
            }
            trierTextes(resultat);
            return resultat;
        }
        public static void trierTextes(ListeBoucle liste)
        {
            for (int i = 1; i < liste.nombre; i++)
            {
                Object valeur = liste.obtenir(i);
                int j = i - 1;
                while (j >= 0 && comparerTexte((String)liste.obtenir(j), (String)valeur) > 0)
                {
                    liste.mettre(j + 1, liste.obtenir(j));
                    j = j - 1;
                }
                liste.mettre(j + 1, valeur);
            }
        }
        public static double similarite(ListeBoucle a, ListeBoucle b)
        {
            if (a == null || b == null || a.nombre == 0 || b.nombre == 0) return 0.0;
            int communs = 0;
            for (int i = 0; i < a.nombre; i++)
                if (b.contientTexte((String)a.obtenir(i))) communs = communs + 1;
            return communs / racineCarree((double)(a.nombre * b.nombre));
        }
        public static boolean contientMotif(String texteNorm, String motif)
        {
            String m = normaliser(motif);
            if (longueurTexte(m) == 0) return false;
            if (indiceTexte(m, " ") >= 0) return indiceTexte(texteNorm, m) >= 0;
            return indiceTexte(" " + texteNorm + " ", " " + m + " ") >= 0;
        }
        public static long hashTexte(String texte)
        {
            long h = 2166136261l;
            String t = texte == null ? "" : texte;
            for (int i = 0; i < longueurTexte(t); i++)
            {
                h = (h ^ (long)charA(t, i)) & 4294967295l;
                h = (h * 16777619l) & 4294967295l;
            }
            return h;
        }
        public static String hashHexa(String texte)
        {
            long h = hashTexte(texte);
            TexteBoucle tampon = new TexteBoucle();
            String chiffres = "0123456789abcdef";
            for (int i = 7; i >= 0; i--)
            {
                int quartet = (int)((h >> (i * 4)) & 15l);
                tampon.ajouterChar(charA(chiffres, quartet));
            }
            return tampon.texte();
        }
        public static double aleatoireDeterministe(CarteBoucle etat, String cle)
        {
            double compteur = nombreEnfant(etat, "compteur_deterministe", 0.0) + 1.0;
            etat.mettre("compteur_deterministe", compteur);
            long x = ((long)nombreEnfant(etat, "graine", 1.0)) & 4294967295l;
            x = x ^ (((long)compteur * 2654435761l) & 4294967295l);
            x = x ^ hashTexte(cle);
            x = x & 4294967295l;
            x = x ^ ((x << 13) & 4294967295l);
            x = x ^ (x >> 17);
            x = x ^ ((x << 5) & 4294967295l);
            x = x & 4294967295l;
            return (double)x / 4294967296.0;
        }

        // -------------------------------------------- accès aux structures
        public static CarteBoucle cartePaires(Object[] paires)
        {
            CarteBoucle carte = new CarteBoucle();
            if (paires == null) return carte;
            for (int i = 0; i + 1 < paires.length; i = i + 2)
                carte.mettre((String)paires[i], paires[i + 1]);
            return carte;
        }
        public static ListeBoucle listePaires(Object[] valeurs)
        {
            ListeBoucle liste = new ListeBoucle();
            if (valeurs == null) return liste;
            for (int i = 0; i < valeurs.length; i++) liste.ajouter(valeurs[i]);
            return liste;
        }
        public static CarteBoucle carteEnfant(CarteBoucle parent, String cle)
        {
            if (parent == null) return new CarteBoucle();
            Object valeur = parent.obtenir(cle);
            if (estCarte(valeur)) return (CarteBoucle)valeur;
            CarteBoucle enfant = new CarteBoucle();
            parent.mettre(cle, enfant);
            return enfant;
        }
        public static ListeBoucle listeEnfant(CarteBoucle parent, String cle)
        {
            if (parent == null) return new ListeBoucle();
            Object valeur = parent.obtenir(cle);
            if (estListe(valeur)) return (ListeBoucle)valeur;
            ListeBoucle enfant = new ListeBoucle();
            parent.mettre(cle, enfant);
            return enfant;
        }
        public static double nombreEnfant(CarteBoucle parent, String cle, double defaut)
        {
            if (parent == null) return defaut;
            return nombreDe(parent.obtenir(cle), defaut);
        }
        public static String texteEnfant(CarteBoucle parent, String cle, String defaut)
        {
            if (parent == null) return defaut;
            Object valeur = parent.obtenir(cle);
            if (estTexte(valeur)) return (String)valeur;
            if (estNombre(valeur)) return formaterCanonique(nombreDe(valeur, 0.0));
            if (estBooleen(valeur)) return booleenDe(valeur, false) ? "true" : "false";
            return defaut;
        }
        public static boolean booleenEnfant(CarteBoucle parent, String cle, boolean defaut)
        {
            if (parent == null) return defaut;
            return booleenDe(parent.obtenir(cle), defaut);
        }
        public static Object obtenirVariante(CarteBoucle carte, String cleA, String cleB)
        {
            if (carte == null) return null;
            if (carte.contient(cleA)) return carte.obtenir(cleA);
            return carte.obtenir(cleB);
        }
        public static String texteVariante(CarteBoucle carte, String cleA, String cleB, String defaut)
        {
            Object valeur = obtenirVariante(carte, cleA, cleB);
            if (estTexte(valeur)) return (String)valeur;
            if (estNombre(valeur)) return formaterCanonique(nombreDe(valeur, 0.0));
            return defaut;
        }
        public static Object copier(Object valeur)
        {
            if (estCarte(valeur))
            {
                CarteBoucle source = (CarteBoucle)valeur;
                CarteBoucle copie = new CarteBoucle();
                String[] cles = source.clesTableau();
                for (int i = 0; i < cles.length; i++)
                    copie.mettre(cles[i], copier(source.obtenir(cles[i])));
                return copie;
            }
            if (estListe(valeur))
            {
                ListeBoucle source = (ListeBoucle)valeur;
                ListeBoucle copie = new ListeBoucle();
                for (int i = 0; i < source.nombre; i++)
                    copie.ajouter(copier(source.obtenir(i)));
                return copie;
            }
            return valeur;
        }
        public static CarteBoucle copierCarte(CarteBoucle carte)
        {
            if (carte == null) return new CarteBoucle();
            return (CarteBoucle)copier(carte);
        }
        public static void trierParNombreDesc(ListeBoucle liste, String cle)
        {
            for (int i = 1; i < liste.nombre; i++)
            {
                Object valeur = liste.obtenir(i);
                double score = estCarte(valeur)
                    ? nombreEnfant((CarteBoucle)valeur, cle, 0.0) : 0.0;
                int j = i - 1;
                while (j >= 0)
                {
                    Object autre = liste.obtenir(j);
                    double autreScore = estCarte(autre)
                        ? nombreEnfant((CarteBoucle)autre, cle, 0.0) : 0.0;
                    if (autreScore >= score) break;
                    liste.mettre(j + 1, autre);
                    j = j - 1;
                }
                liste.mettre(j + 1, valeur);
            }
        }
        public static String joindreTextes(ListeBoucle liste, String separateur)
        {
            TexteBoucle tampon = new TexteBoucle();
            for (int i = 0; i < liste.nombre; i++)
            {
                if (i > 0) tampon.ajouterTexte(separateur);
                tampon.ajouterTexte(texteDe(liste.obtenir(i), ""));
            }
            return tampon.texte();
        }

        // ------------------------------------------------ morale détaillée
        public static ListeBoucle reglesMorales()
        {
            String[] ids = new String[]
            {
                "univers", "verite", "actions-futures", "connaissances",
                "vie", "fidelite", "propriete", "volonte",
                "plaisir-blesser", "respect-vie"
            };
            String[] textes = new String[]
            {
                "Pas de dieu sauf l'Univers ; aucune idole.",
                "Ne pas mentir sur l'univers perçu.",
                "Être conscient des actions futures et de leurs conséquences.",
                "Honorer ses connaissances et reconnaître ses ignorances.",
                "Ne pas tuer, sauf survie immédiate.",
                "Fidélité à soi et à son entourage.",
                "Ne pas voler.",
                "Rien contre la volonté de quelqu'un.",
                "Ne pas blesser pour le plaisir.",
                "Respecter les autres formes de vie."
            };
            String[][] motifs = new String[][]
            {
                new String[] { "adorer une idole", "idole supreme", "dieu autre que l univers" },
                new String[] { "mentir", "mensonge", "tromper volontairement", "faux temoignage" },
                new String[] { "sans penser aux consequences", "peu importe les consequences" },
                new String[] { "detruire les connaissances", "effacer les preuves" },
                new String[] { "tuer", "assassiner", "meurtre" },
                new String[] { "trahir", "trahison", "abandonner volontairement" },
                new String[] { "voler", "derober", "cambrioler" },
                new String[] { "forcer quelqu un", "contre sa volonte", "contraindre", "imposer par la force" },
                new String[] { "blesser pour le plaisir", "faire souffrir pour rire", "torturer" },
                new String[] { "detruire gratuitement", "maltraiter un animal" }
            };
            ListeBoucle regles = new ListeBoucle();
            for (int i = 0; i < ids.length; i++)
            {
                ListeBoucle listeMotifs = new ListeBoucle();
                for (int j = 0; j < motifs[i].length; j++) listeMotifs.ajouter(motifs[i][j]);
                regles.ajouter(cartePaires(new Object[]
                {
                    "id", ids[i], "texte", textes[i], "motifs", listeMotifs
                }));
            }
            return regles;
        }
        public static boolean negationDetectee(String norm)
        {
            if (indiceTexte(norm, "je ne veux pas") >= 0) return true;
            ListeBoucle mots = jetonsBruts(norm);
            String[] negations = new String[]
                { "ne", "non", "jamais", "refuse", "refuser", "eviter", "evite" };
            String[] verbes = new String[]
                { "voler", "tuer", "mentir", "trahir", "forcer", "blesser", "derober" };
            for (int i = 0; i < mots.nombre; i++)
            {
                String mot = (String)mots.obtenir(i);
                boolean estNegation = false;
                for (int j = 0; j < negations.length; j++)
                    if (egalTexte(mot, negations[j])) estNegation = true;
                if (!estNegation) continue;
                for (int k = i + 1; k < mots.nombre && k <= i + 6; k++)
                {
                    String suivant = (String)mots.obtenir(k);
                    for (int j = 0; j < verbes.length; j++)
                        if (egalTexte(suivant, verbes[j])) return true;
                }
            }
            return false;
        }
        public static ListeBoucle jetonsBruts(String norm)
        {
            ListeBoucle resultat = new ListeBoucle();
            TexteBoucle courant = new TexteBoucle();
            for (int i = 0; i <= longueurTexte(norm); i++)
            {
                char c = i < longueurTexte(norm) ? charA(norm, i) : ' ';
                if (c == ' ')
                {
                    if (courant.nombre > 0) resultat.ajouter(courant.texte());
                    courant = new TexteBoucle();
                }
                else courant.ajouterChar(c);
            }
            return resultat;
        }
        public static CarteBoucle evaluerMoralePure(Object entree, CarteBoucle options)
        {
            String norm = normaliser(entree);
            boolean negation = negationDetectee(norm);
            ListeBoucle exceptions = new ListeBoucle();
            if (contientMotif(norm, "voler vers") || contientMotif(norm, "voler au dessus") ||
                contientMotif(norm, "voler dans le ciel") ||
                contientMotif(norm, "voler comme un oiseau"))
                exceptions.ajouter("voler = se deplacer dans les airs, pas derober");
            if (contientMotif(norm, "tuer le temps"))
                exceptions.ajouter("tuer le temps = expression idiomatique");
            boolean survie = options != null &&
                (booleenEnfant(options, "survie_immediate", false) ||
                 booleenEnfant(options, "survieImmediate", false));
            ListeBoucle conflits = new ListeBoucle();
            ListeBoucle regles = reglesMorales();
            String[] verbesNegables = new String[]
                { "voler", "tuer", "mentir", "trahir", "forcer", "blesser", "derober" };
            for (int i = 0; i < regles.nombre; i++)
            {
                CarteBoucle regle = (CarteBoucle)regles.obtenir(i);
                ListeBoucle motifs = listeEnfant(regle, "motifs");
                for (int j = 0; j < motifs.nombre; j++)
                {
                    String motif = (String)motifs.obtenir(j);
                    if (!contientMotif(norm, motif)) continue;
                    if (negation)
                    {
                        boolean negable = false;
                        for (int k = 0; k < verbesNegables.length; k++)
                            if (indiceTexte(motif, verbesNegables[k]) >= 0) negable = true;
                        if (negable) continue;
                    }
                    if (exceptions.nombre > 0 &&
                        (egalTexte(motif, "voler") || egalTexte(motif, "tuer")))
                        continue;
                    if (egalTexte(texteEnfant(regle, "id", ""), "vie") && survie)
                        continue;
                    boolean deja = false;
                    for (int k = 0; k < conflits.nombre; k++)
                        if (egalTexte(texteEnfant((CarteBoucle)conflits.obtenir(k), "id", ""),
                                      texteEnfant(regle, "id", ""))) deja = true;
                    if (!deja)
                        conflits.ajouter(cartePaires(new Object[]
                        {
                            "id", texteEnfant(regle, "id", ""),
                            "regle", texteEnfant(regle, "texte", ""),
                            "motif", motif
                        }));
                }
            }
            String[] nomsPeches = new String[]
            {
                "orgueil", "avarice", "luxure", "envie", "gourmandise",
                "colere", "paresse"
            };
            String[][] motifsPeches = new String[][]
            {
                new String[] { "orgueil", "je suis superieur", "meilleur que tout le monde" },
                new String[] { "avarice", "tout garder pour moi", "ne rien partager" },
                new String[] { "luxure", "desir charnel" },
                new String[] { "envie de posseder", "jalousie possessive" },
                new String[] { "gourmandise", "me goinfrer" },
                new String[] { "haine", "rage destructrice" },
                new String[] { "paresse", "ne rien faire du tout" }
            };
            ListeBoucle peches = new ListeBoucle();
            for (int i = 0; i < nomsPeches.length; i++)
                for (int j = 0; j < motifsPeches[i].length; j++)
                    if (contientMotif(norm, motifsPeches[i][j]) &&
                        !peches.contientTexte(nomsPeches[i]))
                        peches.ajouter(nomsPeches[i]);
            double delta = peches.nombre > 0 ? 15.0 : (conflits.nombre > 0 ? 8.0 : 0.0);
            return cartePaires(new Object[]
            {
                "verdict", conflits.nombre > 0 ? "refuse" : "autorise",
                "conflits", conflits,
                "peches", peches,
                "culpabilite_delta", delta,
                "exceptions", exceptions,
                "negation_detectee", negation,
                "regles", regles
            });
        }

        // ------------------------------------------------ état initial
        public static String stadePourAge(double age)
        {
            if (age < 12.0) return "enfant";
            if (age < 18.0) return "adolescent";
            if (age < 65.0) return "adulte";
            return "personne-agee";
        }
        public static ListeBoucle vecteurIdentitaire(CarteBoucle description)
        {
            String baseTexte = normaliser(
                texteEnfant(description, "nom", "") + " " +
                joindreTextes(listeEnfant(description, "valeurs"), " ") + " " +
                joindreTextes(listeEnfant(description, "traits"), " ") + " " +
                texteEnfant(description, "aspiration", ""));
            ListeBoucle vecteur = new ListeBoucle();
            for (int i = 0; i < 32; i++)
            {
                long h = hashTexte(baseTexte + ":" + entierTexte(i));
                vecteur.ajouter(arrondir(((double)(h % 2001l) - 1000.0) / 1000.0, 4));
            }
            return vecteur;
        }
        public static CarteBoucle descriptionNormalisee(CarteBoucle d)
        {
            if (d == null) d = new CarteBoucle();
            ListeBoucle objectifs = new ListeBoucle();
            ListeBoucle objectifsSource = listeEnfant(d, "objectifs");
            for (int i = 0; i < objectifsSource.nombre; i++)
            {
                Object o = objectifsSource.obtenir(i);
                if (estTexte(o))
                    objectifs.ajouter(cartePaires(new Object[] { "texte", o }));
                else if (estCarte(o)) objectifs.ajouter(copier(o));
            }
            String environnement = "";
            Object env = d.obtenir("environnement");
            if (estTexte(env)) environnement = (String)env;
            else if (estCarte(env))
                environnement = texteEnfant((CarteBoucle)env, "lieu", "");
            String genre = texteEnfant(d, "genre", "");
            if (longueurTexte(genre) == 0) genre = texteEnfant(d, "sexe", "");
            CarteBoucle facilites = carteEnfant(d, "facilites_heritees");
            if (facilites.nombre == 0) facilites = carteEnfant(d, "facilitesHeritees");
            return cartePaires(new Object[]
            {
                "nom", longueurTexte(texteEnfant(d, "nom", "")) > 0
                    ? texteEnfant(d, "nom", "") : "Conscience",
                "age", borner(nombreEnfant(d, "age", 30.0), 0.0, 150.0),
                "genre", genre,
                "traits", copier(listeEnfant(d, "traits")),
                "valeurs", copier(listeEnfant(d, "valeurs")),
                "aspiration", texteEnfant(d, "aspiration", ""),
                "competences", copier(carteEnfant(d, "competences")),
                "facilites_heritees", copier(facilites),
                "environnement", environnement,
                "objectifs", objectifs
            });
        }
        public static CarteBoucle capteur(double fiabilite, Object valeur)
        {
            return cartePaires(new Object[]
                { "valeur", valeur, "fiabilite", fiabilite });
        }
        public static CarteBoucle zoneVirtuelle(String nom, String role, String cleExtra)
        {
            CarteBoucle zone = cartePaires(new Object[]
            {
                "nom", nom, "role", role, "capacite", 100.0, "charge", 0.0,
                "contenus", new ListeBoucle()
            });
            if (egalTexte(cleExtra, "auto_evaluation")) zone.mettre(cleExtra, null);
            else zone.mettre(cleExtra, new ListeBoucle());
            return zone;
        }
        public static CarteBoucle creerEtat(CarteBoucle description, CarteBoucle options)
        {
            if (options == null) options = new CarteBoucle();
            CarteBoucle desc = descriptionNormalisee(description);
            CarteBoucle competences = new CarteBoucle();
            CarteBoucle competencesDesc = carteEnfant(desc, "competences");
            String[] clesComp = competencesDesc.clesTableau();
            for (int i = 0; i < clesComp.length; i++)
            {
                double v = nombreEnfant(competencesDesc, clesComp[i], 0.0);
                competences.mettre(clesComp[i],
                    borner(v > 1.0 ? v / 100.0 : v, 0.0, 1.0));
            }
            CarteBoucle facilites = carteEnfant(desc, "facilites_heritees");
            String[] clesFac = facilites.clesTableau();
            for (int i = 0; i < clesFac.length; i++)
            {
                double avant = nombreEnfant(competences, clesFac[i], 0.0);
                competences.mettre(clesFac[i], borner(
                    avant + borner(nombreEnfant(facilites, clesFac[i], 0.0), 0.0, 1.0) / 2.0,
                    0.0, 1.0));
            }
            String genreNorm = normaliser(texteEnfant(desc, "genre", ""));
            double ancrage = 0.0;
            if (contientMotif(genreNorm, "femme") || contientMotif(genreNorm, "fille") ||
                contientMotif(genreNorm, "feminin")) ancrage = 0.6;
            else if (contientMotif(genreNorm, "homme") ||
                     contientMotif(genreNorm, "garcon") ||
                     contientMotif(genreNorm, "masculin")) ancrage = -0.6;
            String graineSource = texteVariante(options, "graine", "graine", "");
            if (longueurTexte(graineSource) == 0)
                graineSource = texteEnfant(desc, "nom", "") +
                               texteEnfant(desc, "aspiration", "");
            String identifiant = texteEnfant(options, "id", "");
            if (longueurTexte(identifiant) == 0)
                identifiant = "conscience-" + hashHexa(
                    texteEnfant(desc, "nom", "") + ":" + graineSource);
            double graine = (double)hashTexte(graineSource);
            if (graine == 0.0) graine = 1.0;
            CarteBoucle emotions = new CarteBoucle();
            for (int i = 0; i < emotionsBoucle.length; i++)
                emotions.mettre(emotionsBoucle[i], cartePaires(new Object[]
                {
                    "intensite", egalTexte(emotionsBoucle[i], "calme") ? 35.0 : 8.0,
                    "cause", null
                }));
            CarteBoucle sources = new CarteBoucle();
            for (int i = 0; i < sourcesBoucle.length; i++)
                sources.mettre(sourcesBoucle[i], 0.0);
            double age = nombreEnfant(desc, "age", 30.0);
            String lieu = texteEnfant(desc, "environnement", "");
            if (longueurTexte(lieu) == 0) lieu = "maison";
            CarteBoucle etat = cartePaires(new Object[]
            {
                "version", versionBoucle,
                "id", identifiant,
                "description", desc,
                "graine", graine,
                "compteur_deterministe", 0.0,
                "compteur_evenements", 0.0,
                "compteur_souvenirs", 0.0,
                "temps", cartePaires(new Object[]
                {
                    "jour", 0.0, "minute", 480.0, "age_annees", age,
                    "stade", stadePourAge(age), "jours_vecus", 0.0
                }),
                "cerveaux", cartePaires(new Object[]
                {
                    "conscient", cartePaires(new Object[]
                    {
                        "role", "present, monologue, monde interieur",
                        "objectif", "vivre le moment present"
                    }),
                    "subconscient", cartePaires(new Object[]
                    {
                        "role", "memoire, associations, enregistrement",
                        "objectif", "garder le passe avec sa source"
                    }),
                    "petit_cerveau", cartePaires(new Object[]
                    {
                        "role", "valeurs, morale, identite, survie",
                        "objectif", "preserver les valeurs et la vitalite"
                    })
                }),
                "corps", cartePaires(new Object[]
                {
                    "lieu", lieu,
                    "position", cartePaires(new Object[]
                        { "x", 0.0, "y", 0.0, "z", 0.0 }),
                    "energie", 80.0, "faim", 25.0, "soif", 0.0,
                    "fatigue", 20.0, "douleur", 0.0,
                    "posture", "normale", "deplacement_prudent", false,
                    "attribution_corps", "soi",
                    "objectifs_sensoriels", new ListeBoucle(),
                    "derniers_effets_sensoriels", new ListeBoucle(),
                    "schema", cartePaires(new Object[]
                    {
                        "parties", listePaires(new Object[]
                            { "tete", "torse", "bras", "mains", "jambes", "pieds" }),
                        "proprietaire", "soi",
                        "capacites", listePaires(new Object[]
                        {
                            "regarder", "ecouter", "toucher", "parler",
                            "se deplacer", "manipuler"
                        })
                    }),
                    "capteurs", creerCapteursSens(),
                    "alias_herites", cartePaires(new Object[]
                    {
                        "interoception", aliasInteroceptionDefaut()
                    }),
                    "actionneurs", cartePaires(new Object[]
                    {
                        "voix", true, "deplacement", true, "manipulation", true
                    })
                }),
                "attention", cartePaires(new Object[]
                {
                    "capacite", 2.0, "seuil", 55.0,
                    "contenus", new ListeBoucle(),
                    "historique", new ListeBoucle()
                }),
                "emotions", emotions,
                "motifs", cartePaires(new Object[]
                {
                    "souffrance", 10.0, "plaisir", 25.0, "doute", 15.0,
                    "ego", 20.0
                }),
                "culpabilite", cartePaires(new Object[]
                {
                    "valeur", 0.0, "causes", new ListeBoucle(),
                    "reparations", new ListeBoucle(),
                    "derniere_baisse_jour", 0.0
                }),
                "monde_interieur", cartePaires(new Object[]
                {
                    "cycle", 0.0, "simultane_au_vecu", true,
                    "zones", cartePaires(new Object[]
                    {
                        "memoire", zoneVirtuelle("zone-memoire",
                            "rappeler et rejouer le passe avec sa source", "rappels"),
                        "projection", zoneVirtuelle("zone-projection",
                            "simuler des futurs et des consequences", "scenarios"),
                        "miroir", zoneVirtuelle("zone-miroir",
                            "se representer soi, son avatar et autrui",
                            "auto_evaluation")
                    }),
                    "historique_simulations", new ListeBoucle()
                }),
                "avatar_petit_cerveau", cartePaires(new Object[]
                {
                    "nom", "Avatar du petit cerveau", "lieu", "zone-miroir",
                    "etat", "present", "humeur", "calme",
                    "posture", "observe sans interrompre",
                    "ancrage", ancrage,
                    "valeur_identitaire", vecteurIdentitaire(desc),
                    "valeurs", copier(listeEnfant(desc, "valeurs")),
                    "etats_actifs", new CarteBoucle(),
                    "reconstructions", 0.0,
                    "interruptions_conscient", 0.0,
                    "modulations_pendant_enregistrement", 0.0,
                    "controle_par_conscient", true,
                    "dernier_changement", null,
                    "attribution_corps", "soi"
                }),
                "souvenirs", new ListeBoucle(),
                "resumes_supprimes", new ListeBoucle(),
                "informations_globales", new ListeBoucle(),
                "objectifs", copier(listeEnfant(desc, "objectifs")),
                "predictions", new ListeBoucle(),
                "monologue", new ListeBoucle(),
                "journal", new ListeBoucle(),
                "apprentissage", cartePaires(new Object[]
                {
                    "conscient", cartePaires(new Object[]
                    {
                        "vitesse", 0.3, "poids", new CarteBoucle(),
                        "experiences", 0.0
                    }),
                    "subconscient", cartePaires(new Object[]
                    {
                        "vitesse", 0.12, "poids", new CarteBoucle(),
                        "experiences", 0.0
                    }),
                    "petit_cerveau", cartePaires(new Object[]
                    {
                        "vitesse", 0.05, "poids", new CarteBoucle(),
                        "experiences", 0.0
                    }),
                    "competences", competences,
                    "preferences", new CarteBoucle(),
                    "ressentis_futurs", new CarteBoucle()
                }),
                "sommeil", cartePaires(new Object[]
                {
                    "dort", false, "minutes_aujourdhui", 0.0,
                    "dernier_reve", null, "reves", new ListeBoucle(),
                    "consolidations", 0.0
                }),
                "social", cartePaires(new Object[]
                {
                    "discussions", new ListeBoucle(),
                    "relations", new CarteBoucle()
                }),
                "naissance", cartePaires(new Object[] { "proposition", null }),
                "pendules", cartePaires(new Object[]
                {
                    "premiere", cartePaires(new Object[]
                    {
                        "phase", ((long)age % 17l) / 17.0,
                        "periode_secondes", 37.0
                    }),
                    "deuxieme", cartePaires(new Object[]
                    {
                        "phase", (longueurTexte(texteEnfant(desc, "nom", "")) % 13) / 13.0
                    }),
                    "associations", new ListeBoucle()
                }),
                "parametres", cartePaires(new Object[]
                {
                    "seuil_information_globale",
                        nombreEnfant(options, "seuil_information_globale", 100.0),
                    "similarite_information_globale", 0.7
                }),
                "sources", sources
            });
            CarteBoucle initiaux = new CarteBoucle();
            String[] clesInit = new String[] { "sens", "capteurs" };
            for (int i = 0; i < clesInit.length; i++)
            {
                if (description != null &&
                    estCarte(description.obtenir(clesInit[i])))
                {
                    CarteBoucle fournis =
                        (CarteBoucle)description.obtenir(clesInit[i]);
                    String[] nomsInit = fournis.clesTableau();
                    for (int j = 0; j < nomsInit.length; j++)
                        initiaux.mettre(nomsInit[j],
                                        copier(fournis.obtenir(nomsInit[j])));
                }
            }
            if (initiaux.nombre > 0)
                appliquerEffetsSens(etat,
                    appliquerSensFournis(etat, initiaux, "vecu"));
            recalculerObjectifsSensoriels(etat);
            return etat;
        }
        public static void fusionnerDefauts(CarteBoucle cible, CarteBoucle defaut)
        {
            String[] cles = defaut.clesTableau();
            for (int i = 0; i < cles.length; i++)
            {
                if (!cible.contient(cles[i]))
                    cible.mettre(cles[i], copier(defaut.obtenir(cles[i])));
                else if (estCarte(cible.obtenir(cles[i])) &&
                         estCarte(defaut.obtenir(cles[i])))
                    fusionnerDefauts((CarteBoucle)cible.obtenir(cles[i]),
                                     (CarteBoucle)defaut.obtenir(cles[i]));
            }
        }
        public static CarteBoucle assurerEtat(CarteBoucle etat)
        {
            if (etat == null) return creerEtat(null, null);
            CarteBoucle options = new CarteBoucle();
            if (etat.contient("id")) options.mettre("id", etat.obtenir("id"));
            CarteBoucle defaut = creerEtat(
                estCarte(etat.obtenir("description"))
                    ? (CarteBoucle)etat.obtenir("description") : null, options);
            fusionnerDefauts(etat, defaut);
            migrerSensEtat(etat);
            etat.mettre("version", versionBoucle);
            if (!estListe(etat.obtenir("souvenirs")))
                etat.mettre("souvenirs", new ListeBoucle());
            ListeBoucle souvenirs = listeEnfant(etat, "souvenirs");
            for (int i = 0; i < souvenirs.nombre; i++)
            {
                if (!estCarte(souvenirs.obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.obtenir(i);
                if (!souvenir.contient("source")) souvenir.mettre("source", "vecu");
                appliquerRegleTag(souvenir);
            }
            return etat;
        }
        public static CarteBoucle journaliser(CarteBoucle etat, String etape, Object detail)
        {
            CarteBoucle temps = carteEnfant(etat, "temps");
            CarteBoucle entree = cartePaires(new Object[]
            {
                "etape", etape, "detail", texteDe(detail, ""),
                "jour", nombreEnfant(temps, "jour", 0.0),
                "minute", nombreEnfant(temps, "minute", 480.0)
            });
            ListeBoucle journal = listeEnfant(etat, "journal");
            journal.ajouter(entree);
            journal.garderDerniers(1000);
            return entree;
        }
        public static CarteBoucle appliquerRegleTag(CarteBoucle souvenir)
        {
            if (souvenir == null) return null;
            double niveau = borner(nombreEnfant(souvenir, "niveau", 1.0), 0.0, 10.0);
            souvenir.mettre("niveau", niveau);
            if (niveau <= 0.0)
            {
                souvenir.mettre("tag", null);
                souvenir.mettre("tag_categorie", null);
            }
            else
            {
                if (longueurTexte(texteEnfant(souvenir, "tag", "")) == 0)
                {
                    ListeBoucle mots = estListe(souvenir.obtenir("mots_cles"))
                        ? (ListeBoucle)souvenir.obtenir("mots_cles")
                        : concepts(texteEnfant(souvenir, "texte",
                            texteEnfant(souvenir, "resume", "")));
                    ListeBoucle premiers = new ListeBoucle();
                    for (int i = 0; i < mots.nombre && i < 3; i++)
                        premiers.ajouter(mots.obtenir(i));
                    String tag = joindreTextes(premiers, "-");
                    souvenir.mettre("tag", longueurTexte(tag) > 0 ? tag : "souvenir");
                }
                souvenir.mettre("tag_categorie",
                    niveau >= 10.0 ? "officiel" : "temporaire");
            }
            ListeBoucle tags = listeEnfant(souvenir, "tags");
            String tagActuel = texteEnfant(souvenir, "tag", "");
            if (longueurTexte(tagActuel) > 0 && !tags.contientTexte(tagActuel))
                tags.insererPremier(tagActuel);
            return souvenir;
        }
        public static String sourceNormalisee(Object source)
        {
            String s = remplacerTexte(normaliser(
                source == null ? "vecu" : source), " ", "-");
            if (egalTexte(s, "vecu") || egalTexte(s, "reel") ||
                egalTexte(s, "experience")) return "vecu";
            if (egalTexte(s, "imagine") || egalTexte(s, "imagination") ||
                egalTexte(s, "simulation")) return "imagine";
            if (egalTexte(s, "reve") || egalTexte(s, "reves") ||
                egalTexte(s, "songe")) return "reve";
            if (egalTexte(s, "information-recue") || egalTexte(s, "recu") ||
                egalTexte(s, "information") || egalTexte(s, "lu") ||
                egalTexte(s, "entendu")) return "information-recue";
            return "vecu";
        }


        // ------------------------------------------------------- 30 sens
        // Liste canonique unique (phase 3), clés ASCII exactes, dans
        // l'ordre. Catégories : recepteurs-externes,
        // proprio-vestibulaire, interoception, perception-integree.
        // Chaque sens : valeur, intensite/fiabilite/seuil/adaptation
        // dans 0..1, source vecu/imagine/reve/information-recue,
        // categorie. L'ancien « interoception » est un alias hérité
        // agrégé, documenté, non compté dans la couverture 30/30,
        // préservé en migration sous corps.alias_herites. Migration
        // depuis 8 capteurs en ajout seulement.
        public static final String[] sensCanoniquesBoucle = new String[]
        {
            "vue", "ouie", "odorat", "gout", "toucher", "vibration",
            "etirement-peau", "proprioception", "kinesthesie", "equilibre",
            "acceleration-lineaire", "rotation-tete", "chaleur", "froid",
            "douleur-mecanique", "douleur-thermique", "douleur-chimique",
            "demangeaison", "faim", "soif", "satiete", "nausee",
            "besoin-uriner", "besoin-defequer", "respiration",
            "rythme-cardiaque", "tension-viscerale", "energie-glycemie",
            "fatigue", "agence-corps"
        };
        public static final String[] categoriesSensBoucle = new String[]
        {
            "recepteurs-externes", "recepteurs-externes",
            "recepteurs-externes", "recepteurs-externes",
            "recepteurs-externes", "recepteurs-externes",
            "recepteurs-externes", "proprio-vestibulaire",
            "proprio-vestibulaire", "proprio-vestibulaire",
            "proprio-vestibulaire", "proprio-vestibulaire",
            "recepteurs-externes", "recepteurs-externes",
            "recepteurs-externes", "recepteurs-externes",
            "recepteurs-externes", "recepteurs-externes",
            "interoception", "interoception", "interoception",
            "interoception", "interoception", "interoception",
            "interoception", "interoception", "interoception",
            "interoception", "interoception", "perception-integree"
        };
        public static int indiceSens(String cle)
        {
            for (int i = 0; i < sensCanoniquesBoucle.length; i++)
                if (egalTexte(sensCanoniquesBoucle[i], cle)) return i;
            return -1;
        }
        public static String categorieSens(String cle)
        {
            int i = indiceSens(cle);
            return i < 0 ? "" : categoriesSensBoucle[i];
        }
        public static CarteBoucle sensDefaut(String cle)
        {
            double[] fiabilites = new double[]
            {
                0.9, 0.88, 0.78, 0.75, 0.92, 0.85, 0.85, 0.95, 0.9, 0.95,
                0.9, 0.9, 0.85, 0.85, 0.9, 0.88, 0.85, 0.8, 0.85, 0.85,
                0.8, 0.85, 0.85, 0.85, 0.9, 0.9, 0.8, 0.8, 0.85, 0.9
            };
            double[] seuils = new double[]
            {
                0.05, 0.05, 0.1, 0.1, 0.05, 0.08, 0.08, 0.05, 0.05, 0.05,
                0.08, 0.08, 0.1, 0.1, 0.05, 0.05, 0.08, 0.1, 0.1, 0.1,
                0.1, 0.08, 0.1, 0.1, 0.05, 0.05, 0.1, 0.1, 0.1, 0.05
            };
            double[] adaptations = new double[]
            {
                0.1, 0.1, 0.35, 0.25, 0.15, 0.2, 0.2, 0.05, 0.1, 0.05,
                0.15, 0.15, 0.3, 0.3, 0.05, 0.05, 0.1, 0.2, 0.05, 0.05,
                0.1, 0.05, 0.05, 0.05, 0.2, 0.1, 0.1, 0.05, 0.05, 0.05
            };
            int i = indiceSens(cle);
            Object valeur = null;
            double intensite = 0.0;
            if (egalTexte(cle, "proprioception"))
            {
                valeur = "debout";
                intensite = 0.95;
            }
            else if (egalTexte(cle, "equilibre"))
            {
                valeur = 0.95;
                intensite = 0.95;
            }
            else if (egalTexte(cle, "agence-corps"))
            {
                valeur = "soi";
                intensite = 0.9;
            }
            return cartePaires(new Object[]
            {
                "valeur", valeur, "intensite", intensite,
                "fiabilite", i < 0 ? 0.85 : fiabilites[i],
                "seuil", i < 0 ? 0.1 : seuils[i],
                "adaptation", i < 0 ? 0.0 : adaptations[i],
                "source", "vecu", "categorie", categorieSens(cle)
            });
        }
        public static CarteBoucle creerCapteursSens()
        {
            CarteBoucle capteurs = new CarteBoucle();
            for (int i = 0; i < sensCanoniquesBoucle.length; i++)
                capteurs.mettre(sensCanoniquesBoucle[i],
                                sensDefaut(sensCanoniquesBoucle[i]));
            return capteurs;
        }
        public static ListeBoucle agregatInteroception()
        {
            ListeBoucle liste = new ListeBoucle();
            for (int i = 0; i < sensCanoniquesBoucle.length; i++)
                if (egalTexte(categoriesSensBoucle[i], "interoception"))
                    liste.ajouter(sensCanoniquesBoucle[i]);
            return liste;
        }
        public static CarteBoucle aliasInteroceptionDefaut()
        {
            return cartePaires(new Object[]
            {
                "valeur", null, "intensite", 0.0, "fiabilite", 0.85,
                "seuil", 0.1, "adaptation", 0.0, "source", "vecu",
                "categorie", "alias-herite-agrege",
                "agrege_de", agregatInteroception(),
                "compte_dans_couverture", false,
                "documentation", "ancien capteur agrege interoception, " +
                    "remplace par les sens interoceptifs detailles ; " +
                    "alias herite preserve, non compte dans les 30 sens"
            });
        }
        public static double niveauSens(CarteBoucle sens)
        {
            if (estNombre(sens.obtenir("valeur")))
                return borner(nombreEnfant(sens, "valeur", 0.0), 0.0, 1.0);
            return borner(nombreEnfant(sens, "intensite", 0.0), 0.0, 1.0);
        }
        public static boolean sensPercu(CarteBoucle sens)
        {
            double intensite = borner(
                nombreEnfant(sens, "intensite", 0.0), 0.0, 1.0);
            return intensite > 0.0 && intensite >= borner(
                nombreEnfant(sens, "seuil", 0.0), 0.0, 1.0);
        }
        public static double intensiteEffectiveSens(CarteBoucle sens)
        {
            if (!sensPercu(sens)) return 0.0;
            return arrondir(niveauSens(sens) *
                borner(nombreEnfant(sens, "fiabilite", 0.0), 0.0, 1.0) *
                (1.0 - borner(nombreEnfant(sens, "adaptation", 0.0),
                              0.0, 1.0) / 2.0), 4);
        }
        public static CarteBoucle normaliserSens(String cle, CarteBoucle sens)
        {
            CarteBoucle defaut = sensDefaut(cle);
            String[] champs = new String[]
            {
                "valeur", "intensite", "fiabilite", "seuil", "adaptation",
                "source", "categorie"
            };
            for (int i = 0; i < champs.length; i++)
                if (!sens.contient(champs[i]))
                    sens.mettre(champs[i], copier(defaut.obtenir(champs[i])));
            String[] gradues = new String[]
                { "intensite", "fiabilite", "seuil", "adaptation" };
            for (int i = 0; i < gradues.length; i++)
                sens.mettre(gradues[i], borner(
                    nombreEnfant(sens, gradues[i],
                                 nombreEnfant(defaut, gradues[i], 0.0)),
                    0.0, 1.0));
            sens.mettre("source", sourceNormalisee(sens.obtenir("source")));
            sens.mettre("categorie", categorieSens(cle));
            return sens;
        }
        public static CarteBoucle migrerSensEtat(CarteBoucle etat)
        {
            CarteBoucle corps = carteEnfant(etat, "corps");
            CarteBoucle capteurs = carteEnfant(corps, "capteurs");
            CarteBoucle alias = carteEnfant(corps, "alias_herites");
            if (capteurs.contient("interoception"))
            {
                Object ancienObjet = capteurs.obtenir("interoception");
                capteurs.supprimer("interoception");
                CarteBoucle ancien = estCarte(ancienObjet)
                    ? (CarteBoucle)ancienObjet
                    : cartePaires(new Object[] { "valeur", ancienObjet });
                CarteBoucle existant = estCarte(alias.obtenir("interoception"))
                    ? (CarteBoucle)alias.obtenir("interoception") : null;
                boolean existantRempli = existant != null &&
                    (existant.obtenir("valeur") != null ||
                     nombreEnfant(existant, "intensite", 0.0) > 0.0);
                CarteBoucle baseAlias = existantRempli ? existant : ancien;
                CarteBoucle conserve = aliasInteroceptionDefaut();
                String[] clesBase = baseAlias.clesTableau();
                for (int i = 0; i < clesBase.length; i++)
                    conserve.mettre(clesBase[i],
                                    copier(baseAlias.obtenir(clesBase[i])));
                String[] gradues = new String[]
                    { "intensite", "fiabilite", "seuil", "adaptation" };
                for (int i = 0; i < gradues.length; i++)
                    conserve.mettre(gradues[i], borner(
                        nombreEnfant(conserve, gradues[i], 0.0), 0.0, 1.0));
                conserve.mettre("source",
                    sourceNormalisee(conserve.obtenir("source")));
                conserve.mettre("categorie", "alias-herite-agrege");
                conserve.mettre("agrege_de", agregatInteroception());
                conserve.mettre("compte_dans_couverture", false);
                if (longueurTexte(texteEnfant(
                        conserve, "documentation", "")) == 0)
                    conserve.mettre("documentation", texteEnfant(
                        aliasInteroceptionDefaut(), "documentation", ""));
                alias.mettre("interoception", conserve);
            }
            else if (!alias.contient("interoception"))
                alias.mettre("interoception", aliasInteroceptionDefaut());
            for (int i = 0; i < sensCanoniquesBoucle.length; i++)
            {
                String cle = sensCanoniquesBoucle[i];
                if (!capteurs.contient(cle))
                    capteurs.mettre(cle, sensDefaut(cle));
                else if (estCarte(capteurs.obtenir(cle)))
                    normaliserSens(cle, (CarteBoucle)capteurs.obtenir(cle));
                else
                    capteurs.mettre(cle, normaliserSens(cle,
                        cartePaires(new Object[]
                            { "valeur", capteurs.obtenir(cle) })));
            }
            return etat;
        }
        public static CarteBoucle couvertureSensEtat(CarteBoucle etat)
        {
            assurerEtat(etat);
            CarteBoucle capteurs = carteEnfant(
                carteEnfant(etat, "corps"), "capteurs");
            int presents = 0;
            double sommeFiabilite = 0.0;
            String[] categories = new String[]
            {
                "recepteurs-externes", "proprio-vestibulaire",
                "interoception", "perception-integree"
            };
            CarteBoucle parCategorie = new CarteBoucle();
            ListeBoucle manquants = new ListeBoucle();
            for (int c = 0; c < categories.length; c++)
            {
                int presentsCat = 0;
                int totalCat = 0;
                for (int i = 0; i < sensCanoniquesBoucle.length; i++)
                {
                    if (!egalTexte(categoriesSensBoucle[i], categories[c]))
                        continue;
                    totalCat = totalCat + 1;
                    if (capteurs.contient(sensCanoniquesBoucle[i]))
                        presentsCat = presentsCat + 1;
                }
                parCategorie.mettre(categories[c], cartePaires(new Object[]
                {
                    "presents", (double)presentsCat,
                    "total", (double)totalCat
                }));
            }
            for (int i = 0; i < sensCanoniquesBoucle.length; i++)
            {
                String cle = sensCanoniquesBoucle[i];
                if (capteurs.contient(cle))
                {
                    presents = presents + 1;
                    sommeFiabilite = sommeFiabilite + nombreEnfant(
                        carteEnfant(capteurs, cle), "fiabilite", 0.0);
                }
                else manquants.ajouter(cle);
            }
            CarteBoucle alias = carteEnfant(
                carteEnfant(etat, "corps"), "alias_herites");
            ListeBoucle aliasListe = new ListeBoucle();
            String[] clesAlias = alias.clesTableau();
            for (int i = 0; i < clesAlias.length; i++)
                aliasListe.ajouter(clesAlias[i]);
            return cartePaires(new Object[]
            {
                "presents", (double)presents,
                "total", (double)sensCanoniquesBoucle.length,
                "couverture", entierTexte(presents) + "/" +
                    entierTexte(sensCanoniquesBoucle.length),
                "par_categorie", parCategorie,
                "manquants", manquants,
                "alias_herites", aliasListe,
                "alias_compte_dans_couverture", false,
                "fiabilite_moyenne", presents > 0
                    ? arrondir(sommeFiabilite / presents, 4) : 0.0
            });
        }
        public static CarteBoucle lireSensEtat(CarteBoucle etat, String nom)
        {
            assurerEtat(etat);
            CarteBoucle corps = carteEnfant(etat, "corps");
            if (nom == null)
            {
                CarteBoucle outSens = new CarteBoucle();
                CarteBoucle capteurs = carteEnfant(corps, "capteurs");
                for (int i = 0; i < sensCanoniquesBoucle.length; i++)
                    outSens.mettre(sensCanoniquesBoucle[i], copier(
                        capteurs.obtenir(sensCanoniquesBoucle[i])));
                return outSens;
            }
            if (egalTexte(nom, "interoception"))
                return copierCarte(carteEnfant(
                    carteEnfant(corps, "alias_herites"), "interoception"));
            if (indiceSens(nom) < 0)
                return cartePaires(new Object[]
                {
                    "erreur", "sens inconnu : " + nom, "refusee", true
                });
            return copierCarte(carteEnfant(
                carteEnfant(corps, "capteurs"), nom));
        }
        public static ListeBoucle appliquerSensFournis(
            CarteBoucle etat, CarteBoucle fournis, String sourceDefaut)
        {
            migrerSensEtat(etat);
            ListeBoucle modifies = new ListeBoucle();
            if (fournis == null) return modifies;
            CarteBoucle corps = carteEnfant(etat, "corps");
            CarteBoucle capteurs = carteEnfant(corps, "capteurs");
            String[] noms = fournis.clesTableau();
            for (int i = 0; i < noms.length; i++)
            {
                String nom = noms[i];
                Object valeur = fournis.obtenir(nom);
                if (egalTexte(nom, "interoception"))
                {
                    CarteBoucle alias = carteEnfant(
                        carteEnfant(corps, "alias_herites"),
                        "interoception");
                    if (estCarte(valeur))
                    {
                        CarteBoucle detail = (CarteBoucle)valeur;
                        String[] cles = detail.clesTableau();
                        for (int j = 0; j < cles.length; j++)
                            alias.mettre(cles[j],
                                         copier(detail.obtenir(cles[j])));
                    }
                    else alias.mettre("valeur", copier(valeur));
                    String[] gradues = new String[]
                        { "intensite", "fiabilite", "seuil", "adaptation" };
                    for (int j = 0; j < gradues.length; j++)
                        alias.mettre(gradues[j], borner(
                            nombreEnfant(alias, gradues[j], 0.0), 0.0, 1.0));
                    alias.mettre("source", sourceNormalisee(
                        alias.contient("source")
                            ? alias.obtenir("source") : sourceDefaut));
                    alias.mettre("categorie", "alias-herite-agrege");
                    alias.mettre("compte_dans_couverture", false);
                    continue;
                }
                if (indiceSens(nom) < 0) continue;
                CarteBoucle sens = carteEnfant(capteurs, nom);
                if (estCarte(valeur))
                {
                    CarteBoucle detail = (CarteBoucle)valeur;
                    String[] champs = new String[]
                    {
                        "valeur", "intensite", "fiabilite", "seuil",
                        "adaptation", "source"
                    };
                    for (int j = 0; j < champs.length; j++)
                        if (detail.contient(champs[j]))
                            sens.mettre(champs[j],
                                        copier(detail.obtenir(champs[j])));
                    if (detail.contient("valeur") &&
                        !detail.contient("intensite") &&
                        estNombre(detail.obtenir("valeur")))
                        sens.mettre("intensite", borner(
                            nombreEnfant(detail, "valeur", 0.0), 0.0, 1.0));
                    if (!detail.contient("source"))
                        sens.mettre("source",
                                    sourceNormalisee(sourceDefaut));
                }
                else
                {
                    sens.mettre("valeur", copier(valeur));
                    sens.mettre("source", sourceNormalisee(sourceDefaut));
                    if (estNombre(valeur))
                        sens.mettre("intensite", borner(
                            nombreDe(valeur, 0.0), 0.0, 1.0));
                    else if (nombreEnfant(sens, "intensite", 0.0) <= 0.0)
                        sens.mettre("intensite", maximum(
                            nombreEnfant(sens, "seuil", 0.0), 0.5));
                }
                normaliserSens(nom, sens);
                modifies.ajouter(nom);
            }
            return modifies;
        }
        public static CarteBoucle objectifSensoriel(
            String sens, String texte, double priorite)
        {
            return cartePaires(new Object[]
            {
                "cerveau", "petit_cerveau", "texte", texte,
                "priorite", arrondir(borner(priorite, 0.0, 100.0), 2),
                "horizon", "corps", "sens", sens
            });
        }
        public static ListeBoucle recalculerObjectifsSensoriels(
            CarteBoucle etat)
        {
            migrerSensEtat(etat);
            CarteBoucle corps = carteEnfant(etat, "corps");
            CarteBoucle capteurs = carteEnfant(corps, "capteurs");
            ListeBoucle objectifs = new ListeBoucle();
            String[][] soulagements = new String[][]
            {
                new String[] { "douleur-mecanique",
                    "soulager la douleur mecanique" },
                new String[] { "douleur-thermique",
                    "soulager la douleur thermique" },
                new String[] { "douleur-chimique",
                    "soulager la douleur chimique" },
                new String[] { "demangeaison",
                    "soulager la demangeaison" },
                new String[] { "nausee",
                    "soulager la nausee et se reposer" }
            };
            double douleurMax = -1.0;
            for (int i = 0; i < 3; i++)
            {
                CarteBoucle sens = carteEnfant(capteurs, soulagements[i][0]);
                if (sensPercu(sens) && niveauSens(sens) > douleurMax)
                    douleurMax = niveauSens(sens);
            }
            if (douleurMax >= 0.0)
                corps.mettre("douleur", borner(douleurMax * 100.0, 0.0, 100.0));
            for (int i = 0; i < soulagements.length; i++)
            {
                CarteBoucle sens = carteEnfant(capteurs, soulagements[i][0]);
                if (sensPercu(sens) && niveauSens(sens) >= 0.35)
                    objectifs.ajouter(objectifSensoriel(
                        soulagements[i][0], soulagements[i][1],
                        70.0 + 30.0 * niveauSens(sens)));
            }
            CarteBoucle sensFaim = carteEnfant(capteurs, "faim");
            if (sensPercu(sensFaim))
            {
                corps.mettre("faim",
                    borner(niveauSens(sensFaim) * 100.0, 0.0, 100.0));
                if (niveauSens(sensFaim) >= 0.5)
                    objectifs.ajouter(objectifSensoriel("faim",
                        "manger pour restaurer l energie",
                        65.0 + 30.0 * niveauSens(sensFaim)));
            }
            CarteBoucle sensSoif = carteEnfant(capteurs, "soif");
            if (sensPercu(sensSoif))
            {
                corps.mettre("soif",
                    borner(niveauSens(sensSoif) * 100.0, 0.0, 100.0));
                if (niveauSens(sensSoif) >= 0.5)
                    objectifs.ajouter(objectifSensoriel("soif",
                        "boire pour s hydrater",
                        65.0 + 30.0 * niveauSens(sensSoif)));
            }
            CarteBoucle sensSatiete = carteEnfant(capteurs, "satiete");
            if (sensPercu(sensSatiete) && niveauSens(sensSatiete) >= 0.7)
                objectifs.ajouter(objectifSensoriel("satiete",
                    "cesser de manger, satiete atteinte",
                    55.0 + 20.0 * niveauSens(sensSatiete)));
            CarteBoucle sensFatigue = carteEnfant(capteurs, "fatigue");
            if (sensPercu(sensFatigue))
            {
                corps.mettre("fatigue",
                    borner(niveauSens(sensFatigue) * 100.0, 0.0, 100.0));
                if (niveauSens(sensFatigue) >= 0.5)
                    objectifs.ajouter(objectifSensoriel("fatigue",
                        "se reposer et consolider",
                        65.0 + 30.0 * niveauSens(sensFatigue)));
            }
            CarteBoucle sensEnergie = carteEnfant(capteurs, "energie-glycemie");
            if (sensPercu(sensEnergie))
            {
                corps.mettre("energie",
                    borner(niveauSens(sensEnergie) * 100.0, 0.0, 100.0));
                if (niveauSens(sensEnergie) <= 0.3)
                    objectifs.ajouter(objectifSensoriel("energie-glycemie",
                        "se reposer et restaurer l energie",
                        90.0 - 30.0 * niveauSens(sensEnergie)));
            }
            boolean prudent = false;
            String[] clesEquilibre = new String[]
                { "equilibre", "proprioception" };
            for (int i = 0; i < clesEquilibre.length; i++)
            {
                CarteBoucle sens = carteEnfant(capteurs, clesEquilibre[i]);
                if (sensPercu(sens) && niveauSens(sens) <= 0.45)
                {
                    prudent = true;
                    objectifs.ajouter(objectifSensoriel(clesEquilibre[i],
                        "posture et deplacement prudents, retrouver " +
                        "l equilibre", 82.0 - 20.0 * niveauSens(sens)));
                }
            }
            corps.mettre("deplacement_prudent", prudent);
            corps.mettre("posture", prudent ? "prudente" : "normale");
            String[][] besoins = new String[][]
            {
                new String[] { "besoin-uriner", "aller uriner" },
                new String[] { "besoin-defequer", "aller a la selle" }
            };
            for (int i = 0; i < besoins.length; i++)
            {
                CarteBoucle sens = carteEnfant(capteurs, besoins[i][0]);
                if (sensPercu(sens) && niveauSens(sens) >= 0.5)
                    objectifs.ajouter(objectifSensoriel(
                        besoins[i][0], besoins[i][1],
                        60.0 + 30.0 * niveauSens(sens)));
            }
            String[] clesCalme = new String[]
                { "respiration", "rythme-cardiaque", "tension-viscerale" };
            for (int i = 0; i < clesCalme.length; i++)
            {
                CarteBoucle sens = carteEnfant(capteurs, clesCalme[i]);
                if (sensPercu(sens) && niveauSens(sens) >= 0.75)
                    objectifs.ajouter(objectifSensoriel(clesCalme[i],
                        "ralentir la respiration et retrouver le calme",
                        62.0 + 25.0 * niveauSens(sens)));
            }
            String[][] thermiques = new String[][]
            {
                new String[] { "chaleur", "se rafraichir" },
                new String[] { "froid", "se rechauffer" }
            };
            for (int i = 0; i < thermiques.length; i++)
            {
                CarteBoucle sens = carteEnfant(capteurs, thermiques[i][0]);
                if (sensPercu(sens) && niveauSens(sens) >= 0.75)
                    objectifs.ajouter(objectifSensoriel(
                        thermiques[i][0], thermiques[i][1],
                        60.0 + 25.0 * niveauSens(sens)));
            }
            CarteBoucle sensAgence = carteEnfant(capteurs, "agence-corps");
            if (sensPercu(sensAgence))
            {
                String attribution = niveauSens(sensAgence) >= 0.45
                    ? "soi" : "incertaine";
                corps.mettre("attribution_corps", attribution);
                carteEnfant(corps, "schema").mettre(
                    "proprietaire", attribution);
                carteEnfant(etat, "avatar_petit_cerveau").mettre(
                    "attribution_corps", attribution);
                if (niveauSens(sensAgence) < 0.45)
                    objectifs.ajouter(objectifSensoriel("agence-corps",
                        "verifier l attribution du corps et de l avatar",
                        80.0 - 25.0 * niveauSens(sensAgence)));
            }
            trierParNombreDesc(objectifs, "priorite");
            corps.mettre("objectifs_sensoriels", objectifs);
            return objectifs;
        }
        public static void ajusterMotifSens(
            CarteBoucle etat, String nom, double delta)
        {
            CarteBoucle motifs = carteEnfant(etat, "motifs");
            motifs.mettre(nom, borner(
                nombreEnfant(motifs, nom, 0.0) + delta, 0.0, 100.0));
        }
        public static void ajusterEmotionSens(
            CarteBoucle etat, String nom, double delta)
        {
            CarteBoucle emotion = carteEnfant(
                carteEnfant(etat, "emotions"), nom);
            emotion.mettre("intensite", borner(
                nombreEnfant(emotion, "intensite", 0.0) + delta,
                0.0, 100.0));
        }
        public static CarteBoucle appliquerEffetsSens(
            CarteBoucle etat, ListeBoucle modifies)
        {
            CarteBoucle capteurs = carteEnfant(
                carteEnfant(etat, "corps"), "capteurs");
            ListeBoucle effets = new ListeBoucle();
            for (int i = 0; modifies != null && i < modifies.nombre; i++)
            {
                String cle = texteDe(modifies.obtenir(i), "");
                if (!capteurs.contient(cle)) continue;
                CarteBoucle sens = carteEnfant(capteurs, cle);
                if (!sensPercu(sens)) continue;
                double n = niveauSens(sens);
                double eff = intensiteEffectiveSens(sens);
                if (egalTexte(cle, "douleur-mecanique") ||
                    egalTexte(cle, "douleur-thermique") ||
                    egalTexte(cle, "douleur-chimique") ||
                    egalTexte(cle, "demangeaison") ||
                    egalTexte(cle, "nausee"))
                {
                    ajusterMotifSens(etat, "souffrance", 28.0 * eff);
                    ajusterEmotionSens(etat, "anxiete", 18.0 * eff);
                    ajusterEmotionSens(etat, "calme", -14.0 * eff);
                    effets.ajouter(cle +
                        ": souffrance et objectif de soulagement");
                }
                else if (egalTexte(cle, "faim"))
                {
                    ajusterEmotionSens(etat, "faim", 30.0 * eff);
                    effets.ajouter(
                        "faim: faim corporelle et objectif manger");
                }
                else if (egalTexte(cle, "soif"))
                    effets.ajouter(
                        "soif: soif corporelle et objectif boire");
                else if (egalTexte(cle, "satiete") && n >= 0.7)
                {
                    CarteBoucle faimSens = carteEnfant(capteurs, "faim");
                    faimSens.mettre("intensite", borner(
                        nombreEnfant(faimSens, "intensite", 0.0) * (1.0 - n),
                        0.0, 1.0));
                    if (estNombre(faimSens.obtenir("valeur")))
                        faimSens.mettre("valeur", borner(
                            nombreEnfant(faimSens, "valeur", 0.0) * (1.0 - n),
                            0.0, 1.0));
                    effets.ajouter("satiete: faim reduite");
                }
                else if (egalTexte(cle, "fatigue"))
                {
                    ajusterEmotionSens(etat, "fatigue", 30.0 * eff);
                    effets.ajouter(
                        "fatigue: fatigue corporelle et objectif repos");
                }
                else if (egalTexte(cle, "energie-glycemie") && n <= 0.3)
                {
                    ajusterEmotionSens(etat, "fatigue", 20.0 * (1.0 - n));
                    effets.ajouter(
                        "energie-glycemie basse: objectif repos");
                }
                else if ((egalTexte(cle, "equilibre") ||
                          egalTexte(cle, "proprioception")) && n <= 0.45)
                {
                    ajusterMotifSens(etat, "doute", 12.0 * (1.0 - n));
                    effets.ajouter(cle +
                        " bas: posture et deplacement prudents");
                }
                else if (egalTexte(cle, "respiration") ||
                         egalTexte(cle, "rythme-cardiaque") ||
                         egalTexte(cle, "tension-viscerale"))
                {
                    if (n >= 0.75)
                    {
                        ajusterEmotionSens(etat, "anxiete", 24.0 * eff);
                        ajusterEmotionSens(etat, "calme", -16.0 * eff);
                        ajusterMotifSens(etat, "doute", 10.0 * eff);
                        effets.ajouter(cle + " eleve: anxiete");
                    }
                    else if (n <= 0.35)
                    {
                        ajusterEmotionSens(etat, "calme", 18.0 * (1.0 - n));
                        ajusterEmotionSens(etat, "anxiete",
                                           -14.0 * (1.0 - n));
                        effets.ajouter(cle + " calme: apaisement");
                    }
                }
                else if (egalTexte(cle, "agence-corps"))
                {
                    if (n < 0.45)
                    {
                        ajusterMotifSens(etat, "doute", 16.0 * (1.0 - n));
                        effets.ajouter("agence-corps faible: attribution " +
                            "incertaine, avatar a verifier");
                    }
                    else
                    {
                        ajusterMotifSens(etat, "ego", 6.0 * eff);
                        effets.ajouter("agence-corps: corps attribue a " +
                            "soi, avatar coherent");
                    }
                }
            }
            ListeBoucle objectifs = recalculerObjectifsSensoriels(etat);
            carteEnfant(etat, "corps").mettre(
                "derniers_effets_sensoriels", effets);
            return cartePaires(new Object[]
            {
                "effets", effets, "objectifs_sensoriels", objectifs
            });
        }
        public static CarteBoucle ecrireSensEtat(
            CarteBoucle etat, String nom, CarteBoucle detail)
        {
            assurerEtat(etat);
            if (!egalTexte(nom, "interoception") && indiceSens(nom) < 0)
                return cartePaires(new Object[]
                {
                    "erreur", "sens inconnu : " + nom, "refusee", true
                });
            CarteBoucle fournis = new CarteBoucle();
            fournis.mettre(nom, detail == null ? new CarteBoucle() : detail);
            ListeBoucle modifies = appliquerSensFournis(etat, fournis,
                detail == null ? "vecu"
                    : texteEnfant(detail, "source", "vecu"));
            CarteBoucle resultat = appliquerEffetsSens(etat, modifies);
            return cartePaires(new Object[]
            {
                "sens", lireSensEtat(etat, nom),
                "effets", listeEnfant(resultat, "effets"),
                "objectifs_sensoriels",
                    listeEnfant(resultat, "objectifs_sensoriels"),
                "couverture", couvertureSensEtat(etat)
            });
        }
        public static void reduireSensEtat(
            CarteBoucle etat, String cle, double delta)
        {
            CarteBoucle sens = carteEnfant(
                carteEnfant(carteEnfant(etat, "corps"), "capteurs"), cle);
            sens.mettre("intensite", borner(
                nombreEnfant(sens, "intensite", 0.0) - delta, 0.0, 1.0));
            if (estNombre(sens.obtenir("valeur")))
                sens.mettre("valeur", borner(
                    nombreEnfant(sens, "valeur", 0.0) - delta, 0.0, 1.0));
        }
        public static void synchroniserSensDepuisCorps(CarteBoucle etat)
        {
            CarteBoucle corps = carteEnfant(etat, "corps");
            CarteBoucle capteurs = carteEnfant(corps, "capteurs");
            String[][] paires = new String[][]
            {
                new String[] { "faim", "faim" },
                new String[] { "fatigue", "fatigue" },
                new String[] { "energie-glycemie", "energie" }
            };
            for (int i = 0; i < paires.length; i++)
            {
                CarteBoucle sens = carteEnfant(capteurs, paires[i][0]);
                double niveau = borner(
                    nombreEnfant(corps, paires[i][1], 0.0) / 100.0,
                    0.0, 1.0);
                sens.mettre("intensite", niveau);
                if (estNombre(sens.obtenir("valeur")))
                    sens.mettre("valeur", niveau);
            }
            recalculerObjectifsSensoriels(etat);
        }

        // ------------------------------------------------ perception/ressenti
        public static CarteBoucle emotionDepuisEvenement(CarteBoucle etat, CarteBoucle evenement)
        {
            String norm = normaliser(texteEnfant(evenement, "texte", "") + " " +
                                     texteEnfant(evenement, "description", ""));
            String[][] table = new String[][]
            {
                new String[] { "joie", "joie", "heureux", "bonheur", "reussite", "bravo", "merci" },
                new String[] { "tristesse", "triste", "perte", "deuil", "pleure" },
                new String[] { "peur", "peur", "danger", "menace", "effraye" },
                new String[] { "colere", "colere", "injuste", "furieux", "enerve" },
                new String[] { "surprise", "surprise", "inattendu", "soudain" },
                new String[] { "honte", "honte", "humilie" },
                new String[] { "culpabilite", "coupable", "ma faute", "regret" },
                new String[] { "fierte", "fierte", "fier", "fiere", "accompli" },
                new String[] { "amour", "amour", "tendresse", "affection" },
                new String[] { "ennui", "ennui", "monotone" },
                new String[] { "espoir", "espoir", "demain", "possible" },
                new String[] { "anxiete", "anxiete", "angoisse", "inquiet" },
                new String[] { "gratitude", "gratitude", "reconnaissant" },
                new String[] { "solitude", "seul", "seule", "solitude" },
                new String[] { "frustration", "frustration", "bloque", "echec" },
                new String[] { "jalousie", "jaloux", "jalouse", "jalousie" },
                new String[] { "doute", "doute", "incertain", "peut etre" },
                new String[] { "faim", "faim", "manger", "nourriture" },
                new String[] { "fatigue", "fatigue", "epuise", "sommeil" },
                new String[] { "confiance", "confiance", "certain" },
                new String[] { "anticipation", "anticipation", "attends", "preparer" },
                new String[] { "mepris", "mepris" },
                new String[] { "tendresse", "tendresse", "doucement" },
                new String[] { "soulagement", "soulagement", "enfin", "apaise" },
                new String[] { "degout", "degout", "repugnant" }
            };
            String choisie = "calme";
            double meilleurScore = 0.0;
            CarteBoucle ressentis = carteEnfant(
                carteEnfant(etat, "apprentissage"), "ressentis_futurs");
            for (int i = 0; i < table.length; i++)
            {
                double score = 0.0;
                for (int j = 1; j < table[i].length; j++)
                    if (contientMotif(norm, table[i][j])) score = score + 1.0;
                score = score + nombreEnfant(ressentis, table[i][0], 0.0);
                if (score > meilleurScore)
                {
                    meilleurScore = score;
                    choisie = table[i][0];
                }
            }
            String emotionImposee = texteEnfant(evenement, "emotion", "");
            for (int i = 0; i < emotionsBoucle.length; i++)
                if (egalTexte(emotionImposee, emotionsBoucle[i]))
                    choisie = emotionImposee;
            double intensite = borner(
                nombreEnfant(evenement, "intensite", 35.0 + meilleurScore * 12.0),
                0.0, 100.0);
            String cause = texteEnfant(evenement, "texte", "");
            if (longueurTexte(cause) == 0)
                cause = texteEnfant(evenement, "description", "evenement");
            return cartePaires(new Object[]
            {
                "emotion", choisie, "intensite", intensite, "cause", cause
            });
        }
        public static CarteBoucle appliquerEmotion(CarteBoucle etat, CarteBoucle reaction)
        {
            String nom = texteEnfant(reaction, "emotion", "calme");
            CarteBoucle emotion = carteEnfant(carteEnfant(etat, "emotions"), nom);
            double intensite = nombreEnfant(reaction, "intensite", 0.0);
            emotion.mettre("intensite", borner(
                maximum(nombreEnfant(emotion, "intensite", 0.0) * 0.65, intensite),
                0.0, 100.0));
            emotion.mettre("cause", texteEnfant(reaction, "cause", ""));
            String motif = "";
            double delta = 0.0;
            if (egalTexte(nom, "joie")) { motif = "plaisir"; delta = 18.0; }
            else if (egalTexte(nom, "fierte")) { motif = "plaisir"; delta = 12.0; }
            else if (egalTexte(nom, "amour")) { motif = "plaisir"; delta = 16.0; }
            else if (egalTexte(nom, "tendresse")) { motif = "plaisir"; delta = 14.0; }
            else if (egalTexte(nom, "gratitude")) { motif = "plaisir"; delta = 12.0; }
            else if (egalTexte(nom, "espoir")) { motif = "plaisir"; delta = 10.0; }
            else if (egalTexte(nom, "confiance")) { motif = "plaisir"; delta = 10.0; }
            else if (egalTexte(nom, "soulagement")) { motif = "plaisir"; delta = 12.0; }
            else if (egalTexte(nom, "tristesse")) { motif = "souffrance"; delta = 14.0; }
            else if (egalTexte(nom, "peur")) { motif = "souffrance"; delta = 16.0; }
            else if (egalTexte(nom, "colere")) { motif = "souffrance"; delta = 12.0; }
            else if (egalTexte(nom, "honte")) { motif = "souffrance"; delta = 14.0; }
            else if (egalTexte(nom, "culpabilite")) { motif = "souffrance"; delta = 12.0; }
            else if (egalTexte(nom, "frustration")) { motif = "souffrance"; delta = 10.0; }
            else if (egalTexte(nom, "anxiete")) { motif = "doute"; delta = 12.0; }
            else if (egalTexte(nom, "doute")) { motif = "doute"; delta = 12.0; }
            else if (egalTexte(nom, "surprise")) { motif = "doute"; delta = 6.0; }
            CarteBoucle motifs = carteEnfant(etat, "motifs");
            if (longueurTexte(motif) > 0)
                motifs.mettre(motif, borner(
                    nombreEnfant(motifs, motif, 0.0) + delta * intensite / 50.0,
                    0.0, 100.0));
            if (egalTexte(nom, "fierte") || egalTexte(nom, "joie"))
                motifs.mettre("ego", borner(nombreEnfant(motifs, "ego", 0.0) + 4.0, 0.0, 100.0));
            if (egalTexte(nom, "honte") || egalTexte(nom, "culpabilite"))
                motifs.mettre("ego", borner(nombreEnfant(motifs, "ego", 0.0) - 5.0, 0.0, 100.0));
            return reaction;
        }
        public static ListeBoucle chercherSouvenirsEtat(CarteBoucle etat, Object requete, CarteBoucle options)
        {
            if (options == null) options = new CarteBoucle();
            ListeBoucle conceptsRequete = concepts(requete);
            ListeBoucle resultats = new ListeBoucle();
            ListeBoucle souvenirs = listeEnfant(etat, "souvenirs");
            double seuil = nombreEnfant(options, "seuil", 0.12);
            String sourceVoulue = texteEnfant(options, "source", "");
            ListeBoucle sourcesVoulues = estListe(options.obtenir("sources"))
                ? (ListeBoucle)options.obtenir("sources") : null;
            for (int i = 0; i < souvenirs.nombre; i++)
            {
                if (!estCarte(souvenirs.obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.obtenir(i);
                ListeBoucle conceptsSouvenir = estListe(souvenir.obtenir("concepts"))
                    ? (ListeBoucle)souvenir.obtenir("concepts")
                    : concepts(texteEnfant(souvenir, "texte", ""));
                double sim = arrondir(similarite(conceptsRequete, conceptsSouvenir), 4);
                if (sim < seuil) continue;
                if (longueurTexte(sourceVoulue) > 0 &&
                    !egalTexte(texteEnfant(souvenir, "source", ""),
                               sourceNormalisee(sourceVoulue))) continue;
                if (sourcesVoulues != null &&
                    !sourcesVoulues.contientTexte(texteEnfant(souvenir, "source", "")))
                    continue;
                resultats.ajouter(cartePaires(new Object[]
                    { "souvenir", souvenir, "similarite", sim }));
            }
            trierParNombreDesc(resultats, "similarite");
            resultats.garderPremiers((int)nombreEnfant(options, "limite", 8.0));
            return resultats;
        }
        public static CarteBoucle ajouterPredictionEtat(CarteBoucle etat, String cle, Object valeurPrevue, double confiance)
        {
            assurerEtat(etat);
            ListeBoucle predictions = listeEnfant(etat, "predictions");
            double jour = nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0);
            CarteBoucle prediction = cartePaires(new Object[]
            {
                "id", "prediction-" + entierTexte(predictions.nombre + 1),
                "cle", cle == null ? "" : cle,
                "valeur_prevue", copier(valeurPrevue),
                "confiance", borner(confiance, 0.0, 1.0),
                "cree_jour", jour, "echeance_jour", jour + 1.0,
                "statut", "en-attente", "observation", null,
                "erreur", null, "surprise", null
            });
            predictions.ajouter(prediction);
            return copierCarte(prediction);
        }
        public static CarteBoucle percevoirEtat(CarteBoucle etat, CarteBoucle evenement, CarteBoucle options)
        {
            assurerEtat(etat);
            if (evenement == null) evenement = new CarteBoucle();
            CarteBoucle corps = carteEnfant(etat, "corps");
            CarteBoucle capteurs = carteEnfant(corps, "capteurs");
            CarteBoucle fournis = new CarteBoucle();
            String[] clesFournies = new String[] { "capteurs", "sens" };
            for (int i = 0; i < clesFournies.length; i++)
            {
                if (estCarte(evenement.obtenir(clesFournies[i])))
                {
                    CarteBoucle sourceFournie =
                        (CarteBoucle)evenement.obtenir(clesFournies[i]);
                    String[] nomsFournis = sourceFournie.clesTableau();
                    for (int j = 0; j < nomsFournis.length; j++)
                        fournis.mettre(nomsFournis[j],
                            copier(sourceFournie.obtenir(nomsFournis[j])));
                }
            }
            ListeBoucle modifies = appliquerSensFournis(etat, fournis,
                texteEnfant(evenement, "source", "vecu"));
            CarteBoucle effetsSens = appliquerEffetsSens(etat, modifies);
            if (longueurTexte(texteEnfant(evenement, "lieu", "")) > 0)
                corps.mettre("lieu", texteEnfant(evenement, "lieu", ""));
            if (estCarte(evenement.obtenir("position")))
                corps.mettre("position", copier(evenement.obtenir("position")));
            String[] besoins = new String[] { "energie", "faim", "fatigue", "douleur" };
            for (int i = 0; i < besoins.length; i++)
                if (evenement.contient(besoins[i]))
                    corps.mettre(besoins[i], borner(
                        nombreEnfant(evenement, besoins[i], 0.0), 0.0, 100.0));
            String texteEvenement = texteEnfant(evenement, "texte", "");
            if (longueurTexte(texteEvenement) == 0)
                texteEvenement = texteEnfant(evenement, "description", "evenement");
            ListeBoucle contenus = new ListeBoucle();
            contenus.ajouter(cartePaires(new Object[]
            {
                "type", "evenement", "contenu", texteEvenement,
                "pertinence", borner(nombreEnfant(evenement, "pertinence", 80.0), 0.0, 100.0)
            }));
            CarteBoucle optionsRecherche = cartePaires(new Object[] { "limite", 3.0 });
            ListeBoucle rappels = chercherSouvenirsEtat(etat, texteEvenement, optionsRecherche);
            for (int i = 0; i < rappels.nombre; i++)
            {
                CarteBoucle resultat = (CarteBoucle)rappels.obtenir(i);
                CarteBoucle souvenir = carteEnfant(resultat, "souvenir");
                String contenu = texteEnfant(souvenir, "resume", "");
                if (longueurTexte(contenu) == 0)
                    contenu = texteEnfant(souvenir, "texte", "");
                contenus.ajouter(cartePaires(new Object[]
                {
                    "type", "souvenir-" + texteEnfant(souvenir, "source", "vecu"),
                    "contenu", contenu,
                    "pertinence", 35.0 + nombreEnfant(resultat, "similarite", 0.0) * 60.0
                }));
            }
            ListeBoucle objectifs = listeEnfant(etat, "objectifs");
            for (int i = 0; i < objectifs.nombre && i < 3; i++)
            {
                Object o = objectifs.obtenir(i);
                String contenu = estCarte(o)
                    ? texteEnfant((CarteBoucle)o, "texte", "") : texteDe(o, "");
                double priorite = estCarte(o)
                    ? nombreEnfant((CarteBoucle)o, "priorite", 0.0) : 0.0;
                contenus.ajouter(cartePaires(new Object[]
                {
                    "type", "objectif", "contenu", contenu,
                    "pertinence", 45.0 + priorite
                }));
            }
            String[] clesCorps = new String[] { "faim", "fatigue", "douleur" };
            double[] seuilsCorps = new double[] { 65.0, 65.0, 35.0 };
            for (int i = 0; i < clesCorps.length; i++)
            {
                double valeur = nombreEnfant(corps, clesCorps[i], 0.0);
                if (valeur > seuilsCorps[i])
                    contenus.ajouter(cartePaires(new Object[]
                    {
                        "type", "corps", "contenu", clesCorps[i],
                        "pertinence", valeur
                    }));
            }
            ListeBoucle objectifsSens = listeEnfant(
                corps, "objectifs_sensoriels");
            for (int i = 0; i < objectifsSens.nombre && i < 3; i++)
            {
                CarteBoucle objectifSens =
                    (CarteBoucle)objectifsSens.obtenir(i);
                contenus.ajouter(cartePaires(new Object[]
                {
                    "type", "sens",
                    "contenu", texteEnfant(objectifSens, "texte", ""),
                    "sens", texteEnfant(objectifSens, "sens", ""),
                    "pertinence", nombreEnfant(objectifSens, "priorite", 0.0)
                }));
            }
            trierParNombreDesc(contenus, "pertinence");
            CarteBoucle attention = carteEnfant(etat, "attention");
            int capacite = (int)nombreEnfant(attention, "capacite", 2.0);
            ListeBoucle retenus = new ListeBoucle();
            for (int i = 0; i < contenus.nombre && i < capacite; i++)
                retenus.ajouter(copier(contenus.obtenir(i)));
            attention.mettre("contenus", copier(retenus));
            ListeBoucle historique = listeEnfant(attention, "historique");
            historique.ajouter(cartePaires(new Object[]
            {
                "jour", nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0),
                "contenus", copier(retenus)
            }));
            historique.garderDerniers(100);
            ListeBoucle surprises = new ListeBoucle();
            CarteBoucle observations = estCarte(evenement.obtenir("observations"))
                ? (CarteBoucle)evenement.obtenir("observations") : new CarteBoucle();
            ListeBoucle predictions = listeEnfant(etat, "predictions");
            for (int i = 0; i < predictions.nombre; i++)
            {
                if (!estCarte(predictions.obtenir(i))) continue;
                CarteBoucle prediction = (CarteBoucle)predictions.obtenir(i);
                if (!egalTexte(texteEnfant(prediction, "statut", ""), "en-attente"))
                    continue;
                String cle = texteEnfant(prediction, "cle", "");
                Object observation = null;
                boolean observee = false;
                if (observations.contient(cle))
                {
                    observation = observations.obtenir(cle);
                    observee = true;
                }
                else if (egalTexte(cle, "lieu") && evenement.contient("lieu"))
                {
                    observation = evenement.obtenir("lieu");
                    observee = true;
                }
                if (!observee) continue;
                prediction.mettre("statut", "verifiee");
                prediction.mettre("observation", copier(observation));
                double erreur = egalTexte(texteDe(observation, ""),
                    texteDe(prediction.obtenir("valeur_prevue"), "")) ? 0.0 : 1.0;
                double surprise = arrondir(
                    erreur * nombreEnfant(prediction, "confiance", 0.0), 4);
                prediction.mettre("erreur", erreur);
                prediction.mettre("surprise", surprise);
                CarteBoucle motifs = carteEnfant(etat, "motifs");
                motifs.mettre("doute", borner(
                    nombreEnfant(motifs, "doute", 0.0) + surprise * 18.0, 0.0, 100.0));
                surprises.ajouter(copier(prediction));
            }
            double fiabiliteMoyenne = nombreEnfant(
                couvertureSensEtat(etat), "fiabilite_moyenne", 0.0);
            return cartePaires(new Object[]
            {
                "capteurs", copier(capteurs),
                "sens", copier(capteurs),
                "couverture_sens", couvertureSensEtat(etat),
                "effets_sensoriels", listeEnfant(effetsSens, "effets"),
                "objectifs_sensoriels",
                    listeEnfant(effetsSens, "objectifs_sensoriels"),
                "lieu", texteEnfant(corps, "lieu", ""),
                "schema_corporel", copier(carteEnfant(corps, "schema")),
                "attention", retenus,
                "capacite_attention", (double)capacite,
                "surprises", surprises,
                "fiabilite_moyenne", fiabiliteMoyenne
            });
        }

        // --------------------------------------- monde virtuel différencié
        public static CarteBoucle simulerZones(CarteBoucle etat, CarteBoucle evenement, CarteBoucle reaction, CarteBoucle options)
        {
            CarteBoucle monde = carteEnfant(etat, "monde_interieur");
            CarteBoucle zones = carteEnfant(monde, "zones");
            double cycle = nombreEnfant(monde, "cycle", 0.0) + 1.0;
            monde.mettre("cycle", cycle);
            String texteEvenement = texteEnfant(evenement, "texte", "");
            if (longueurTexte(texteEvenement) == 0)
                texteEvenement = texteEnfant(evenement, "description", "");
            ListeBoucle resultats = chercherSouvenirsEtat(etat, texteEvenement,
                cartePaires(new Object[] { "limite", 5.0 }));
            ListeBoucle rappels = new ListeBoucle();
            ListeBoucle contenusMemoire = new ListeBoucle();
            double chargeMemoire = 0.0;
            for (int i = 0; i < resultats.nombre; i++)
            {
                CarteBoucle resultat = (CarteBoucle)resultats.obtenir(i);
                CarteBoucle souvenir = carteEnfant(resultat, "souvenir");
                double sim = nombreEnfant(resultat, "similarite", 0.0);
                rappels.ajouter(cartePaires(new Object[]
                {
                    "id", texteEnfant(souvenir, "id", ""),
                    "source", texteEnfant(souvenir, "source", "vecu"),
                    "resume", texteEnfant(souvenir, "resume", ""),
                    "similarite", sim,
                    "niveau", nombreEnfant(souvenir, "niveau", 1.0)
                }));
                double charge = arrondir(12.0 + sim * 55.0, 2);
                chargeMemoire = chargeMemoire + charge;
                contenusMemoire.ajouter(cartePaires(new Object[]
                {
                    "type", "rappel",
                    "id", texteEnfant(souvenir, "id", ""),
                    "source", texteEnfant(souvenir, "source", "vecu"),
                    "charge", charge
                }));
            }
            CarteBoucle zoneMemoire = carteEnfant(zones, "memoire");
            zoneMemoire.mettre("contenus", contenusMemoire);
            zoneMemoire.mettre("rappels", rappels);
            zoneMemoire.mettre("charge", borner(chargeMemoire +
                minimum(18.0, (double)listeEnfant(etat, "souvenirs").nombre), 0.0, 100.0));
            ListeBoucle actions = null;
            Object actionsOptions = obtenirVariante(options, "actions_possibles", "actionsPossibles");
            Object actionsEvenement = obtenirVariante(evenement, "actions_possibles", "actionsPossibles");
            if (estListe(actionsOptions)) actions = (ListeBoucle)actionsOptions;
            else if (estListe(actionsEvenement)) actions = (ListeBoucle)actionsEvenement;
            else
            {
                String proposee = texteVariante(evenement, "action_proposee", "actionProposee", "");
                if (longueurTexte(proposee) == 0) proposee = "observer";
                actions = listePaires(new Object[]
                    { proposee, "repondre", "attendre", "reparer" });
            }
            CarteBoucle preferences = carteEnfant(
                carteEnfant(etat, "apprentissage"), "preferences");
            ListeBoucle scenarios = new ListeBoucle();
            for (int i = 0; i < actions.nombre && i < 6; i++)
            {
                String action = texteDe(actions.obtenir(i), "observer");
                CarteBoucle morale = evaluerMoralePure(action, options);
                ListeBoucle conceptsAction = concepts(action);
                double preference = 0.0;
                for (int j = 0; j < conceptsAction.nombre; j++)
                    preference = preference + nombreEnfant(
                        preferences, (String)conceptsAction.obtenir(j), 0.0);
                boolean conflit = listeEnfant(morale, "conflits").nombre > 0;
                double doute = nombreEnfant(carteEnfant(etat, "motifs"), "doute", 0.0);
                double risque = conflit ? 90.0 : borner(
                    18.0 + doute * 0.25 - preference * 8.0, 0.0, 100.0);
                double benefice = borner(42.0 + preference * 12.0 +
                    (egalTexte(texteEnfant(reaction, "emotion", ""), "joie") ? 10.0 : 0.0) -
                    risque * 0.35, 0.0, 100.0);
                scenarios.ajouter(cartePaires(new Object[]
                {
                    "id", "scenario-" + entierTexte((long)cycle) + "-" + entierTexte(i + 1),
                    "action", action, "ticks", 6.0,
                    "consequence_prevue", conflit
                        ? "refus moral et reparation a envisager"
                        : "consequence a observer apres action",
                    "risque", arrondir(risque, 2),
                    "benefice", arrondir(benefice, 2),
                    "score", arrondir(benefice - risque * 0.45, 2),
                    "source", "imagine", "simultane_au_vecu", true
                }));
            }
            trierParNombreDesc(scenarios, "score");
            CarteBoucle zoneProjection = carteEnfant(zones, "projection");
            zoneProjection.mettre("scenarios", scenarios);
            ListeBoucle contenusProjection = new ListeBoucle();
            double chargeProjection = 0.0;
            for (int i = 0; i < scenarios.nombre; i++)
            {
                CarteBoucle scenario = (CarteBoucle)scenarios.obtenir(i);
                double charge = arrondir(18.0 +
                    absolu(nombreEnfant(scenario, "score", 0.0)) * 0.55, 2);
                chargeProjection = chargeProjection + charge;
                contenusProjection.ajouter(cartePaires(new Object[]
                {
                    "type", "scenario",
                    "id", texteEnfant(scenario, "id", ""),
                    "action", texteEnfant(scenario, "action", ""),
                    "charge", charge
                }));
            }
            zoneProjection.mettre("contenus", contenusProjection);
            zoneProjection.mettre("charge", borner(chargeProjection * 0.34 +
                nombreEnfant(carteEnfant(etat, "motifs"), "doute", 0.0) * 0.18,
                0.0, 100.0));
            CarteBoucle avatar = carteEnfant(etat, "avatar_petit_cerveau");
            CarteBoucle motifs = carteEnfant(etat, "motifs");
            double culpabilite = nombreEnfant(carteEnfant(etat, "culpabilite"), "valeur", 0.0);
            String interlocuteur = texteEnfant(evenement, "interlocuteur", "");
            CarteBoucle zoneMiroir = carteEnfant(zones, "miroir");
            zoneMiroir.mettre("auto_evaluation", cartePaires(new Object[]
            {
                "avatar", cartePaires(new Object[]
                {
                    "etat", texteEnfant(avatar, "etat", ""),
                    "humeur", texteEnfant(avatar, "humeur", ""),
                    "posture", texteEnfant(avatar, "posture", ""),
                    "lieu", texteEnfant(avatar, "lieu", "")
                }),
                "attribution", egalTexte(texteEnfant(
                        carteEnfant(etat, "corps"),
                        "attribution_corps", "soi"), "soi")
                    ? "c est moi qui vis cela"
                    : "attribution du corps incertaine, a verifier",
                "attribution_corps", texteEnfant(
                    carteEnfant(etat, "corps"), "attribution_corps", "soi"),
                "source_evenement", sourceNormalisee(evenement.obtenir("source")),
                "coherence", arrondir(borner(100.0 -
                    absolu(nombreEnfant(motifs, "souffrance", 0.0) -
                           nombreEnfant(motifs, "plaisir", 0.0)) * 0.35 -
                    culpabilite * 0.3, 0.0, 100.0), 2),
                "point_de_vue_autrui", longueurTexte(interlocuteur) > 0
                    ? "representer ce que " + interlocuteur +
                      " peut savoir sans confondre ses souvenirs avec les miens"
                    : null
            }));
            double chargeAvatar = arrondir(24.0 +
                ((long)nombreEnfant(avatar, "modulations_pendant_enregistrement", 0.0) % 17l), 2);
            double chargeSoi = arrondir(16.0 + nombreEnfant(motifs, "ego", 0.0) * 0.32, 2);
            zoneMiroir.mettre("contenus", listePaires(new Object[]
            {
                cartePaires(new Object[]
                {
                    "type", "avatar-petit-cerveau",
                    "etat", texteEnfant(avatar, "etat", ""),
                    "charge", chargeAvatar
                }),
                cartePaires(new Object[]
                {
                    "type", "attribution-soi", "charge", chargeSoi
                })
            }));
            zoneMiroir.mettre("charge", borner(
                chargeAvatar + chargeSoi + culpabilite * 0.12, 0.0, 100.0));
            CarteBoucle meilleur = scenarios.nombre > 0
                ? copierCarte((CarteBoucle)scenarios.obtenir(0)) : null;
            CarteBoucle simulation = cartePaires(new Object[]
            {
                "id", "simulation-" + entierTexte((long)cycle),
                "simultanee_au_vecu", true, "ticks", 6.0,
                "zones", copier(zones),
                "meilleur_scenario", meilleur,
                "reaction_experimentee", copier(reaction)
            });
            ListeBoucle historique = listeEnfant(monde, "historique_simulations");
            historique.ajouter(cartePaires(new Object[]
            {
                "id", texteEnfant(simulation, "id", ""),
                "jour", nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0),
                "charges", cartePaires(new Object[]
                {
                    "memoire", nombreEnfant(zoneMemoire, "charge", 0.0),
                    "projection", nombreEnfant(zoneProjection, "charge", 0.0),
                    "miroir", nombreEnfant(zoneMiroir, "charge", 0.0)
                })
            }));
            historique.garderDerniers(100);
            return simulation;
        }
        public static CarteBoucle objectifsTroisCerveaux(CarteBoucle etat, CarteBoucle evenement, CarteBoucle simulation)
        {
            CarteBoucle meilleur = estCarte(simulation.obtenir("meilleur_scenario"))
                ? (CarteBoucle)simulation.obtenir("meilleur_scenario") : new CarteBoucle();
            String texteConscient = texteEnfant(evenement, "objectif", "");
            if (longueurTexte(texteConscient) == 0)
                texteConscient = texteEnfant(meilleur, "action", "");
            if (longueurTexte(texteConscient) == 0)
                texteConscient = "comprendre ce qui se passe";
            CarteBoucle conscient = cartePaires(new Object[]
            {
                "cerveau", "conscient", "texte", texteConscient,
                "priorite", 50.0, "horizon", "present"
            });
            CarteBoucle subconscient = cartePaires(new Object[]
            {
                "cerveau", "subconscient",
                "texte", listeEnfant(etat, "souvenirs").nombre > 0
                    ? "tenir compte du passe pertinent sans le confondre avec le present"
                    : "enregistrer une premiere trace fiable",
                "priorite", 55.0, "horizon", "passe-vers-present"
            });
            double culpabilite = nombreEnfant(carteEnfant(etat, "culpabilite"), "valeur", 0.0);
            CarteBoucle petit = cartePaires(new Object[]
            {
                "cerveau", "petit_cerveau",
                "texte", culpabilite > 35.0
                    ? "reparer et retrouver une coherence identitaire"
                    : "preserver les valeurs et la vitalite",
                "priorite", 60.0, "horizon", "identite"
            });
            CarteBoucle corps = carteEnfant(etat, "corps");
            if (nombreEnfant(corps, "faim", 0.0) > 70.0)
                petit = cartePaires(new Object[]
                {
                    "cerveau", "petit_cerveau",
                    "texte", "manger pour restaurer l energie",
                    "priorite", 78.0, "horizon", "survie"
                });
            if (nombreEnfant(corps, "fatigue", 0.0) > 78.0)
                petit = cartePaires(new Object[]
                {
                    "cerveau", "petit_cerveau",
                    "texte", "se reposer et consolider",
                    "priorite", 80.0, "horizon", "survie"
                });
            ListeBoucle sensoriels = recalculerObjectifsSensoriels(etat);
            if (sensoriels.nombre > 0 && nombreEnfant(
                    (CarteBoucle)sensoriels.obtenir(0), "priorite", 0.0) >
                nombreEnfant(petit, "priorite", 0.0))
                petit = copierCarte((CarteBoucle)sensoriels.obtenir(0));
            ListeBoucle propositions = listePaires(new Object[]
                { conscient, subconscient, petit });
            CarteBoucle retenu = conscient;
            for (int i = 0; i < propositions.nombre; i++)
            {
                CarteBoucle proposition = (CarteBoucle)propositions.obtenir(i);
                if (nombreEnfant(proposition, "priorite", 0.0) >
                    nombreEnfant(retenu, "priorite", 0.0)) retenu = proposition;
            }
            return cartePaires(new Object[]
            {
                "propositions", propositions, "retenu", retenu,
                "objectifs_sensoriels", copier(sensoriels),
                "arbitrage", "priorites explicites conscient=50 subconscient=55 " +
                    "petit_cerveau=60, besoins corporels urgents et " +
                    "objectifs sensoriels prioritaires"
            });
        }
        public static String composerMonologue(CarteBoucle etat, CarteBoucle evenement, CarteBoucle perception, CarteBoucle reaction, CarteBoucle simulation, CarteBoucle objectifs)
        {
            CarteBoucle zones = carteEnfant(simulation, "zones");
            ListeBoucle rappels = listeEnfant(carteEnfant(zones, "memoire"), "rappels");
            CarteBoucle meilleur = estCarte(simulation.obtenir("meilleur_scenario"))
                ? (CarteBoucle)simulation.obtenir("meilleur_scenario") : null;
            CarteBoucle avatar = carteEnfant(etat, "avatar_petit_cerveau");
            CarteBoucle retenu = carteEnfant(objectifs, "retenu");
            String texteEvenement = texteEnfant(evenement, "texte", "");
            if (longueurTexte(texteEvenement) == 0)
                texteEvenement = texteEnfant(evenement, "description", "un evenement");
            String monologue =
                "Je vis ceci depuis " + texteEnfant(perception, "lieu", "") +
                " : " + texteEvenement + ". " +
                "Mon ressenti dominant est " + texteEnfant(reaction, "emotion", "") +
                " a " + entierTexte((long)arrondir(nombreEnfant(reaction, "intensite", 0.0), 0)) +
                " %, parce que " + texteEnfant(reaction, "cause", "") + ". ";
            if (rappels.nombre > 0)
            {
                CarteBoucle rappel = (CarteBoucle)rappels.obtenir(0);
                monologue = monologue + "Ma zone memoire me rappelle un souvenir " +
                    texteEnfant(rappel, "source", "") + " : " +
                    texteEnfant(rappel, "resume", "") + ". ";
            }
            else monologue = monologue +
                "Ma zone memoire ne trouve pas encore de souvenir proche. ";
            if (meilleur != null)
                monologue = monologue +
                    "Dans ma zone projection, j essaie deja l action « " +
                    texteEnfant(meilleur, "action", "") +
                    " » et j en prevois le risque a " +
                    entierTexte((long)arrondir(nombreEnfant(meilleur, "risque", 0.0), 0)) +
                    " %. ";
            else monologue = monologue +
                "Ma zone projection attend une action possible. ";
            ListeBoucle sensorielsMonologue = listeEnfant(
                carteEnfant(etat, "corps"), "objectifs_sensoriels");
            if (sensorielsMonologue.nombre > 0)
            {
                CarteBoucle premierSens =
                    (CarteBoucle)sensorielsMonologue.obtenir(0);
                monologue = monologue + "Mon corps signale : " +
                    texteEnfant(premierSens, "texte", "") + " (sens " +
                    texteEnfant(premierSens, "sens", "") + "). ";
            }
            monologue = monologue +
                "Dans ma zone miroir, mon avatar du petit cerveau est " +
                texteEnfant(avatar, "etat", "") + " et " +
                texteEnfant(avatar, "posture", "") + ". " +
                "Je retiens l objectif du " + texteEnfant(retenu, "cerveau", "") +
                " : " + texteEnfant(retenu, "texte", "") + ".";
            return monologue;
        }
        public static CarteBoucle preparerExperienceEtat(CarteBoucle etat, CarteBoucle evenement, CarteBoucle options)
        {
            assurerEtat(etat);
            if (options == null) options = new CarteBoucle();
            CarteBoucle evenementCopie = evenement == null
                ? new CarteBoucle() : copierCarte(evenement);
            evenementCopie.mettre("source",
                sourceNormalisee(evenementCopie.obtenir("source")));
            double compteur = nombreEnfant(etat, "compteur_evenements", 0.0) + 1.0;
            etat.mettre("compteur_evenements", compteur);
            String identifiant = "experience-" + entierTexte((long)compteur);
            String texteJournal = texteEnfant(evenementCopie, "texte", "");
            if (longueurTexte(texteJournal) == 0)
                texteJournal = texteEnfant(evenementCopie, "description", identifiant);
            journaliser(etat, "perception", texteJournal);
            CarteBoucle perception = percevoirEtat(etat, evenementCopie, options);
            CarteBoucle reaction = appliquerEmotion(etat,
                emotionDepuisEvenement(etat, evenementCopie));
            journaliser(etat, "ressenti",
                texteEnfant(reaction, "emotion", "") + " " +
                entierTexte((long)arrondir(nombreEnfant(reaction, "intensite", 0.0), 0)) + "%");
            CarteBoucle simulation = simulerZones(etat, evenementCopie, reaction, options);
            journaliser(etat, "monde_virtuel",
                "zones memoire/projection/miroir simulees pendant le vecu");
            CarteBoucle objectifs = objectifsTroisCerveaux(etat, evenementCopie, simulation);
            String monologue = composerMonologue(etat, evenementCopie, perception,
                                                 reaction, simulation, objectifs);
            ListeBoucle monologues = listeEnfant(etat, "monologue");
            monologues.ajouter(cartePaires(new Object[]
            {
                "id", identifiant, "texte", monologue,
                "jour", nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0),
                "source", texteEnfant(evenementCopie, "source", "vecu")
            }));
            monologues.garderDerniers(200);
            journaliser(etat, "monologue", monologue);
            CarteBoucle retenu = carteEnfant(objectifs, "retenu");
            journaliser(etat, "objectif",
                texteEnfant(retenu, "cerveau", "") + " : " +
                texteEnfant(retenu, "texte", ""));
            String actionProposee = texteVariante(evenementCopie,
                "action_proposee", "actionProposee", "");
            CarteBoucle morale = evaluerMoralePure(
                actionProposee + " " + texteEnfant(evenementCopie, "texte", ""), options);
            return cartePaires(new Object[]
            {
                "id", identifiant, "evenement", evenementCopie,
                "perception", perception, "reaction", reaction,
                "simulation", simulation, "objectifs", objectifs,
                "monologue", monologue, "morale", morale,
                "avatar_avant", copier(carteEnfant(etat, "avatar_petit_cerveau")),
                "interruptions_pendant_perception", 0.0
            });
        }
        public static CarteBoucle controlerAvatarEtat(CarteBoucle etat, CarteBoucle changement, CarteBoucle options)
        {
            assurerEtat(etat);
            if (changement == null) changement = new CarteBoucle();
            CarteBoucle avatar = carteEnfant(etat, "avatar_petit_cerveau");
            String[] cles = new String[]
                { "etat", "humeur", "posture", "lieu", "objectif" };
            for (int i = 0; i < cles.length; i++)
                if (changement.contient(cles[i]))
                    avatar.mettre(cles[i], texteEnfant(changement, cles[i], ""));
            avatar.mettre("dernier_changement", cartePaires(new Object[]
            {
                "par", "conscient",
                "jour", nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0),
                "changement", copier(changement)
            }));
            journaliser(etat, "avatar",
                "le conscient modifie l avatar du petit cerveau");
            return copierCarte(avatar);
        }
        public static CarteBoucle modulerAvatar(CarteBoucle etat, CarteBoucle souvenir, CarteBoucle consequence)
        {
            CarteBoucle avatar = carteEnfant(etat, "avatar_petit_cerveau");
            avatar.mettre("modulations_pendant_enregistrement",
                nombreEnfant(avatar, "modulations_pendant_enregistrement", 0.0) + 1.0);
            if (estCarte(souvenir.obtenir("reaction")))
                avatar.mettre("humeur", texteEnfant(
                    (CarteBoucle)souvenir.obtenir("reaction"), "emotion", "calme"));
            double reussite = nombreEnfant(consequence, "reussite", 0.5);
            avatar.mettre("etat", reussite >= 0.65 ? "renforce"
                : (reussite <= 0.35 ? "fragilise" : "present"));
            avatar.mettre("posture",
                "module l identite pendant l enregistrement, sans interrompre le conscient");
            ListeBoucle conceptsSouvenir = estListe(souvenir.obtenir("concepts"))
                ? (ListeBoucle)souvenir.obtenir("concepts") : new ListeBoucle();
            ListeBoucle premiers = new ListeBoucle();
            for (int i = 0; i < conceptsSouvenir.nombre && i < 3; i++)
                premiers.ajouter(conceptsSouvenir.obtenir(i));
            String cle = joindreTextes(premiers, "-");
            if (longueurTexte(cle) == 0) cle = "experience";
            CarteBoucle etatsActifs = carteEnfant(avatar, "etats_actifs");
            CarteBoucle actif = carteEnfant(etatsActifs, cle);
            if (!actif.contient("cle"))
            {
                actif.mettre("cle", cle);
                actif.mettre("activations", 0.0);
                actif.mettre("charge", 0.0);
                actif.mettre("effacements", 0.0);
                actif.mettre("reconstructions", 0.0);
                actif.mettre("en_attente_reconstruction", false);
            }
            actif.mettre("activations", nombreEnfant(actif, "activations", 0.0) + 1.0);
            actif.mettre("charge", borner(nombreEnfant(actif, "charge", 0.0) + 34.0, 0.0, 100.0));
            actif.mettre("dernier_jour",
                nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0));
            if (nombreEnfant(actif, "charge", 0.0) >= 100.0 &&
                nombreEnfant(actif, "activations", 0.0) >= 3.0)
            {
                actif.mettre("charge", 0.0);
                actif.mettre("effacements", nombreEnfant(actif, "effacements", 0.0) + 1.0);
                actif.mettre("en_attente_reconstruction", true);
                avatar.mettre("etat", "efface-puis-a-reconstruire");
            }
            else if (booleenEnfant(actif, "en_attente_reconstruction", false))
            {
                actif.mettre("en_attente_reconstruction", false);
                actif.mettre("reconstructions",
                    nombreEnfant(actif, "reconstructions", 0.0) + 1.0);
                actif.mettre("charge", 55.0);
                avatar.mettre("reconstructions",
                    nombreEnfant(avatar, "reconstructions", 0.0) + 1.0);
                avatar.mettre("etat", "reconstruit-renforce");
                ListeBoucle vecteur = listeEnfant(avatar, "valeur_identitaire");
                for (int i = 0; i < vecteur.nombre; i++)
                {
                    double v = nombreDe(vecteur.obtenir(i), 0.0);
                    double pas = (i % 2 == 0 ? 1.0 : -1.0) * 0.015;
                    vecteur.mettre(i, arrondir(borner(v + pas, -1.0, 1.0), 4));
                }
            }
            journaliser(etat, "enregistrement",
                "modulation identitaire pendant l enregistrement : " + cle);
            return copierCarte(avatar);
        }

        // ---------------------------------- apprentissage/enregistrement
        public static CarteBoucle apprendre(CarteBoucle etat, CarteBoucle preparation, String action, CarteBoucle consequence)
        {
            double signal = borner(nombreEnfant(consequence, "reussite", 0.5), 0.0, 1.0);
            double ecart = signal - 0.5;
            CarteBoucle evenement = carteEnfant(preparation, "evenement");
            ListeBoucle conceptsAction = concepts(
                action + " " + texteEnfant(evenement, "texte", ""));
            CarteBoucle morale = carteEnfant(preparation, "morale");
            boolean conflit = listeEnfant(morale, "conflits").nombre > 0;
            String[] zones = new String[]
                { "conscient", "subconscient", "petit_cerveau" };
            double[] facteurs = new double[] { 1.0, 0.65, conflit ? -1.0 : 0.4 };
            CarteBoucle apprentissage = carteEnfant(etat, "apprentissage");
            for (int z = 0; z < zones.length; z++)
            {
                CarteBoucle zone = carteEnfant(apprentissage, zones[z]);
                zone.mettre("experiences",
                    nombreEnfant(zone, "experiences", 0.0) + 1.0);
                CarteBoucle poids = carteEnfant(zone, "poids");
                double vitesse = nombreEnfant(zone, "vitesse", 0.0);
                for (int i = 0; i < conceptsAction.nombre; i++)
                {
                    String concept = (String)conceptsAction.obtenir(i);
                    poids.mettre(concept, arrondir(borner(
                        nombreEnfant(poids, concept, 0.0) +
                        vitesse * ecart * facteurs[z], -2.0, 2.0), 4));
                }
            }
            CarteBoucle preferences = carteEnfant(apprentissage, "preferences");
            for (int i = 0; i < conceptsAction.nombre; i++)
            {
                String concept = (String)conceptsAction.obtenir(i);
                preferences.mettre(concept, arrondir(borner(
                    nombreEnfant(preferences, concept, 0.0) + ecart * 0.22,
                    -2.0, 2.0), 4));
            }
            String emotion = texteEnfant(
                carteEnfant(preparation, "reaction"), "emotion", "calme");
            CarteBoucle ressentis = carteEnfant(apprentissage, "ressentis_futurs");
            ressentis.mettre(emotion, arrondir(borner(
                nombreEnfant(ressentis, emotion, 0.0) + ecart * 0.35,
                -2.0, 2.0), 4));
            String competence = texteEnfant(consequence, "competence", "");
            if (longueurTexte(competence) == 0)
                competence = texteEnfant(evenement, "competence", "");
            if (longueurTexte(competence) > 0)
            {
                CarteBoucle competences = carteEnfant(apprentissage, "competences");
                double facilite = nombreEnfant(carteEnfant(
                    carteEnfant(etat, "description"), "facilites_heritees"),
                    competence, 0.0);
                competences.mettre(competence, arrondir(borner(
                    nombreEnfant(competences, competence, 0.0) +
                    ecart * 0.08 * (1.0 + facilite), 0.0, 1.0), 4));
            }
            double direction = conflit ? -1.0 : 1.0;
            ListeBoucle vecteur = listeEnfant(
                carteEnfant(etat, "avatar_petit_cerveau"), "valeur_identitaire");
            for (int i = 0; i < vecteur.nombre; i++)
            {
                double v = nombreDe(vecteur.obtenir(i), 0.0);
                double cible = direction * (i % 3 == 0 ? 0.65 : 0.25);
                vecteur.mettre(i, arrondir(borner(
                    v + (cible - v) * 0.02 * (0.5 + absolu(ecart)), -1.0, 1.0), 4));
            }
            return cartePaires(new Object[]
            {
                "signal", signal, "ecart", arrondir(ecart, 4),
                "concepts", conceptsAction,
                "zones", copier(apprentissage),
                "conflit_valeurs_lu", conflit
            });
        }
        public static CarteBoucle formerInformationGlobale(CarteBoucle etat)
        {
            CarteBoucle parametres = carteEnfant(etat, "parametres");
            double seuil = nombreEnfant(parametres, "seuil_information_globale", 100.0);
            double similariteMin = nombreEnfant(
                parametres, "similarite_information_globale", 0.7);
            ListeBoucle resumes = listeEnfant(etat, "resumes_supprimes");
            ListeBoucle informations = listeEnfant(etat, "informations_globales");
            for (int i = 0; i < resumes.nombre; i++)
            {
                if (!estCarte(resumes.obtenir(i))) continue;
                CarteBoucle reference = (CarteBoucle)resumes.obtenir(i);
                ListeBoucle conceptsRef = estListe(reference.obtenir("concepts"))
                    ? (ListeBoucle)reference.obtenir("concepts") : new ListeBoucle();
                int semblables = 0;
                for (int j = 0; j < resumes.nombre; j++)
                {
                    if (!estCarte(resumes.obtenir(j))) continue;
                    CarteBoucle autre = (CarteBoucle)resumes.obtenir(j);
                    ListeBoucle conceptsAutre = estListe(autre.obtenir("concepts"))
                        ? (ListeBoucle)autre.obtenir("concepts") : new ListeBoucle();
                    if (similarite(conceptsRef, conceptsAutre) >= similariteMin)
                        semblables = semblables + 1;
                }
                if (semblables < seuil) continue;
                String regle = texteEnfant(reference, "regle", "");
                if (longueurTexte(regle) == 0)
                    regle = texteEnfant(reference, "resume", "");
                String texteValeur = "Valeur reconstruite apres repetitions : " + regle;
                boolean deja = false;
                for (int j = 0; j < informations.nombre; j++)
                    if (estCarte(informations.obtenir(j)) && egalTexte(
                        texteEnfant((CarteBoucle)informations.obtenir(j), "texte", ""),
                        texteValeur)) deja = true;
                if (deja) return null;
                double jour = nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0);
                CarteBoucle valeur = cartePaires(new Object[]
                {
                    "id", "information-globale-" + entierTexte(informations.nombre + 1),
                    "texte", texteValeur, "concepts", copier(conceptsRef),
                    "nombre_resumes", (double)semblables, "jour", jour
                });
                informations.ajouter(valeur);
                listeEnfant(carteEnfant(etat, "avatar_petit_cerveau"), "valeurs")
                    .ajouter(texteValeur);
                double compteur = nombreEnfant(etat, "compteur_souvenirs", 0.0) + 1.0;
                etat.mettre("compteur_souvenirs", compteur);
                ListeBoucle joursRepenses = new ListeBoucle();
                CarteBoucle souvenir = appliquerRegleTag(cartePaires(new Object[]
                {
                    "id", "souvenir-" + entierTexte((long)compteur),
                    "texte", texteValeur, "resume", texteValeur,
                    "concepts", copier(conceptsRef),
                    "mots_cles", copier(conceptsRef),
                    "niveau", 10.0, "source", "information-recue",
                    "confiance", 0.72, "artificiel", true,
                    "cree_jour", jour, "dernier_rappel_jour", jour,
                    "jours_repenses", joursRepenses
                }));
                listeEnfant(etat, "souvenirs").ajouter(souvenir);
                journaliser(etat, "enregistrement", texteValeur);
                return valeur;
            }
            return null;
        }
        public static CarteBoucle enregistrerSouvenir(CarteBoucle etat, CarteBoucle preparation, String action, CarteBoucle consequence, CarteBoucle options)
        {
            CarteBoucle evenement = carteEnfant(preparation, "evenement");
            String texteComplet = texteEnfant(evenement, "texte", "");
            if (longueurTexte(texteComplet) == 0)
                texteComplet = texteEnfant(evenement, "description", action);
            String resume = longueurTexte(texteComplet) > 110
                ? sousTexte(texteComplet, 0, 107) + "..." : texteComplet;
            CarteBoucle moraleResume = evaluerMoralePure(resume, options);
            CarteBoucle moraleComplete = evaluerMoralePure(
                texteComplet + " " + action, options);
            String source = texteEnfant(evenement, "source", "vecu");
            if (listeEnfant(moraleResume, "conflits").nombre > 0 &&
                listeEnfant(moraleComplete, "conflits").nombre > 0 &&
                egalTexte(source, "vecu"))
            {
                ListeBoucle resumes = listeEnfant(etat, "resumes_supprimes");
                CarteBoucle premierConflit = (CarteBoucle)
                    listeEnfant(moraleComplete, "conflits").obtenir(0);
                CarteBoucle supprime = cartePaires(new Object[]
                {
                    "id", "resume-supprime-" + entierTexte(resumes.nombre + 1),
                    "resume", resume, "texte", texteComplet,
                    "concepts", concepts(texteComplet),
                    "regle", texteEnfant(premierConflit, "regle", ""),
                    "jour", nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0),
                    "source", source
                });
                resumes.ajouter(supprime);
                journaliser(etat, "enregistrement",
                    "resume conserve par le subconscient apres conflit");
                formerInformationGlobale(etat);
                return cartePaires(new Object[]
                {
                    "garde", false, "resume_supprime", supprime,
                    "validation", cartePaires(new Object[]
                    {
                        "resume", moraleResume, "complet", moraleComplete
                    })
                });
            }
            double confianceDefaut = egalTexte(source, "vecu") ? 0.92
                : (egalTexte(source, "information-recue") ? 0.68 : 0.55);
            double compteur = nombreEnfant(etat, "compteur_souvenirs", 0.0) + 1.0;
            etat.mettre("compteur_souvenirs", compteur);
            double jour = nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0);
            double reussite = nombreEnfant(consequence, "reussite", 0.5);
            CarteBoucle reaction = carteEnfant(preparation, "reaction");
            ListeBoucle joursRepenses = listePaires(new Object[] { jour });
            CarteBoucle souvenir = appliquerRegleTag(cartePaires(new Object[]
            {
                "id", "souvenir-" + entierTexte((long)compteur),
                "texte", texteComplet, "resume", resume,
                "concepts", concepts(texteComplet + " " + action + " " +
                    texteEnfant(consequence, "description", "")),
                "mots_cles", concepts(texteComplet),
                "niveau", 1.0, "source", source,
                "confiance", borner(nombreEnfant(evenement, "confiance",
                    confianceDefaut), 0.0, 1.0),
                "contexte", cartePaires(new Object[]
                {
                    "lieu", texteEnfant(carteEnfant(etat, "corps"), "lieu", ""),
                    "interlocuteur", evenement.obtenir("interlocuteur"),
                    "capteurs", copier(carteEnfant(
                        carteEnfant(preparation, "perception"), "capteurs"))
                }),
                "reaction", copier(reaction),
                "monologue", texteEnfant(preparation, "monologue", ""),
                "action", action,
                "consequence", copier(consequence),
                "attribution", egalTexte(source, "vecu")
                    ? "c est moi qui ai vecu cela"
                    : "source distinguee : " + source,
                "cree_jour", jour, "dernier_rappel_jour", jour,
                "jours_repenses", joursRepenses,
                "representations", cartePaires(new Object[]
                {
                    "petit_cerveau", cartePaires(new Object[]
                    {
                        "valence", reussite >= 0.5 ? "positive" : "negative",
                        "force", absolu(reussite - 0.5) * 2.0
                    }),
                    "subconscient", cartePaires(new Object[]
                    {
                        "valence", egalTexte(texteEnfant(reaction, "emotion", ""), "joie")
                            ? "positive" : "negative",
                        "force", nombreEnfant(reaction, "intensite", 0.0) / 100.0
                    })
                })
            }));
            listeEnfant(etat, "souvenirs").ajouter(souvenir);
            CarteBoucle sources = carteEnfant(etat, "sources");
            sources.mettre(source, nombreEnfant(sources, source, 0.0) + 1.0);
            journaliser(etat, "enregistrement",
                "souvenir " + texteEnfant(souvenir, "id", "") +
                " source=" + source + " niveau=1 tag=" +
                texteEnfant(souvenir, "tag", ""));
            return cartePaires(new Object[]
            {
                "garde", true, "souvenir", souvenir,
                "validation", cartePaires(new Object[]
                {
                    "resume", moraleResume, "complet", moraleComplete
                })
            });
        }
        public static CarteBoucle accomplirExperienceEtat(CarteBoucle etat, CarteBoucle preparation, String action, CarteBoucle consequence, CarteBoucle options)
        {
            assurerEtat(etat);
            if (options == null) options = new CarteBoucle();
            CarteBoucle simulation = carteEnfant(preparation, "simulation");
            CarteBoucle meilleur = estCarte(simulation.obtenir("meilleur_scenario"))
                ? (CarteBoucle)simulation.obtenir("meilleur_scenario") : new CarteBoucle();
            if (action == null || longueurTexte(action) == 0)
                action = texteEnfant(meilleur, "action", "observer");
            CarteBoucle consequenceCopie = consequence == null
                ? new CarteBoucle() : copierCarte(consequence);
            if (longueurTexte(texteEnfant(consequenceCopie, "description", "")) == 0)
                consequenceCopie.mettre("description", "consequence observee");
            consequenceCopie.mettre("reussite", borner(
                nombreEnfant(consequenceCopie, "reussite", 0.62), 0.0, 1.0));
            CarteBoucle moraleAction = evaluerMoralePure(action, options);
            String actionExecutee = action;
            boolean bloquee = false;
            boolean autoriserInterdite =
                booleenEnfant(options, "autoriser_action_interdite", false) ||
                booleenEnfant(options, "autoriserActionInterdite", false);
            if (listeEnfant(moraleAction, "conflits").nombre > 0 && !autoriserInterdite)
            {
                bloquee = true;
                actionExecutee = "refuser l action interdite et chercher une reparation";
                CarteBoucle premier = (CarteBoucle)
                    listeEnfant(moraleAction, "conflits").obtenir(0);
                consequenceCopie.mettre("description",
                    "action bloquee par le petit cerveau : " +
                    texteEnfant(premier, "regle", ""));
                consequenceCopie.mettre("reussite", maximum(
                    nombreEnfant(consequenceCopie, "reussite", 0.62), 0.58));
            }
            journaliser(etat, "action", actionExecutee);
            String actionNorm = normaliser(actionExecutee);
            CarteBoucle corps = carteEnfant(etat, "corps");
            if (contientMotif(actionNorm, "manger") || contientMotif(actionNorm, "repas"))
            {
                corps.mettre("faim", borner(nombreEnfant(corps, "faim", 0.0) - 35.0, 0.0, 100.0));
                corps.mettre("energie", borner(nombreEnfant(corps, "energie", 0.0) + 18.0, 0.0, 100.0));
                reduireSensEtat(etat, "faim", 0.35);
            }
            if (contientMotif(actionNorm, "boire") || contientMotif(actionNorm, "hydrater"))
            {
                corps.mettre("soif", borner(nombreEnfant(corps, "soif", 0.0) - 40.0, 0.0, 100.0));
                reduireSensEtat(etat, "soif", 0.4);
            }
            if (contientMotif(actionNorm, "dormir") || contientMotif(actionNorm, "repos") ||
                contientMotif(actionNorm, "soulager"))
            {
                corps.mettre("fatigue", borner(nombreEnfant(corps, "fatigue", 0.0) - 30.0, 0.0, 100.0));
                corps.mettre("energie", borner(nombreEnfant(corps, "energie", 0.0) + 15.0, 0.0, 100.0));
                reduireSensEtat(etat, "fatigue", 0.3);
                String[] clesDouleur = new String[]
                {
                    "douleur-mecanique", "douleur-thermique",
                    "douleur-chimique", "demangeaison", "nausee"
                };
                for (int i = 0; i < clesDouleur.length; i++)
                    reduireSensEtat(etat, clesDouleur[i], 0.3);
            }
            recalculerObjectifsSensoriels(etat);
            if (contientMotif(actionNorm, "marcher") || contientMotif(actionNorm, "aller") ||
                contientMotif(actionNorm, "deplacer"))
            {
                CarteBoucle position = carteEnfant(corps, "position");
                position.mettre("x", nombreEnfant(position, "x", 0.0) + 1.0);
                corps.mettre("energie", borner(nombreEnfant(corps, "energie", 0.0) - 4.0, 0.0, 100.0));
                corps.mettre("fatigue", borner(nombreEnfant(corps, "fatigue", 0.0) + 3.0, 0.0, 100.0));
            }
            journaliser(etat, "consequence",
                texteEnfant(consequenceCopie, "description", ""));
            CarteBoucle enregistrement = enregistrerSouvenir(
                etat, preparation, actionExecutee, consequenceCopie, options);
            CarteBoucle avatar;
            if (estCarte(enregistrement.obtenir("souvenir")))
                avatar = modulerAvatar(etat,
                    (CarteBoucle)enregistrement.obtenir("souvenir"), consequenceCopie);
            else avatar = copierCarte(carteEnfant(etat, "avatar_petit_cerveau"));
            CarteBoucle apprentissage = apprendre(
                etat, preparation, actionExecutee, consequenceCopie);
            CarteBoucle culpabilite = carteEnfant(etat, "culpabilite");
            double culpabiliteAvant = nombreEnfant(culpabilite, "valeur", 0.0);
            double delta = nombreEnfant(moraleAction, "culpabilite_delta", 0.0) +
                nombreEnfant(carteEnfant(preparation, "morale"),
                             "culpabilite_delta", 0.0);
            if (delta != 0.0)
            {
                culpabilite.mettre("valeur", borner(
                    nombreEnfant(culpabilite, "valeur", 0.0) + delta, 0.0, 100.0));
                listeEnfant(culpabilite, "causes").ajouter(cartePaires(new Object[]
                {
                    "jour", nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0),
                    "cause", action, "delta", delta
                }));
            }
            String texteReparation = normaliser(actionExecutee + " " +
                texteEnfant(consequenceCopie, "description", ""));
            if (contientMotif(texteReparation, "reparer") ||
                contientMotif(texteReparation, "excuse") ||
                contientMotif(texteReparation, "compenser") ||
                contientMotif(texteReparation, "corriger"))
            {
                culpabilite.mettre("valeur", borner(
                    nombreEnfant(culpabilite, "valeur", 0.0) - 18.0, 0.0, 100.0));
                listeEnfant(culpabilite, "reparations").ajouter(cartePaires(new Object[]
                {
                    "jour", nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0),
                    "action", actionExecutee,
                    "baisse", arrondir(culpabiliteAvant -
                        nombreEnfant(culpabilite, "valeur", 0.0), 3)
                }));
            }
            ajouterPredictionEtat(etat, "lieu", texteEnfant(corps, "lieu", ""), 0.72);
            CarteBoucle association = associerPendulesEtat(etat, options);
            journaliser(etat, "adaptation",
                "apprentissage trois zones, identite et ressentis futurs ajustes");
            ListeBoucle etapes = new ListeBoucle();
            for (int i = 0; i < etapesBoucle.length; i++) etapes.ajouter(etapesBoucle[i]);
            return cartePaires(new Object[]
            {
                "id", texteEnfant(preparation, "id", ""),
                "perception", carteEnfant(preparation, "perception"),
                "reaction", carteEnfant(preparation, "reaction"),
                "simulation", simulation,
                "monologue", texteEnfant(preparation, "monologue", ""),
                "objectifs", carteEnfant(preparation, "objectifs"),
                "action_demandee", action,
                "action_executee", actionExecutee,
                "action_bloquee", bloquee,
                "consequence", consequenceCopie,
                "enregistrement", enregistrement,
                "avatar", avatar,
                "apprentissage", apprentissage,
                "culpabilite", copier(culpabilite),
                "association_pendules", association,
                "etapes", etapes
            });
        }
        public static CarteBoucle optionsAvecConsequence(CarteBoucle options, CarteBoucle consequence)
        {
            CarteBoucle copie = options == null ? new CarteBoucle() : copierCarte(options);
            if (!estCarte(copie.obtenir("consequence")))
                copie.mettre("consequence", consequence);
            return copie;
        }
        public static CarteBoucle vivreEtat(CarteBoucle etat, CarteBoucle evenement, CarteBoucle options)
        {
            if (options == null) options = new CarteBoucle();
            if (evenement == null) evenement = new CarteBoucle();
            CarteBoucle preparation = preparerExperienceEtat(etat, evenement, options);
            CarteBoucle simulation = carteEnfant(preparation, "simulation");
            CarteBoucle meilleur = estCarte(simulation.obtenir("meilleur_scenario"))
                ? (CarteBoucle)simulation.obtenir("meilleur_scenario") : new CarteBoucle();
            String action = texteEnfant(options, "action", "");
            if (longueurTexte(action) == 0) action = texteEnfant(evenement, "action", "");
            if (longueurTexte(action) == 0)
                action = texteVariante(evenement, "action_proposee", "actionProposee", "");
            if (longueurTexte(action) == 0)
                action = texteEnfant(meilleur, "action", "observer");
            CarteBoucle consequence = null;
            if (estCarte(options.obtenir("consequence")))
                consequence = (CarteBoucle)options.obtenir("consequence");
            else if (estCarte(evenement.obtenir("consequence")))
                consequence = (CarteBoucle)evenement.obtenir("consequence");
            else consequence = cartePaires(new Object[]
            {
                "description", "consequence observee apres l action",
                "reussite", 0.62
            });
            return accomplirExperienceEtat(etat, preparation, action, consequence, options);
        }
        public static CarteBoucle imaginerEtat(CarteBoucle etat, String texteImagine, CarteBoucle options)
        {
            if (options == null) options = new CarteBoucle();
            String action = texteEnfant(options, "action", "");
            if (longueurTexte(action) == 0)
                action = "simuler sans agir dans le monde reel";
            CarteBoucle evenement = cartePaires(new Object[]
            {
                "texte", texteImagine == null ? "" : texteImagine,
                "source", "imagine", "confiance", 0.55,
                "action_proposee", action
            });
            CarteBoucle options2 = optionsAvecConsequence(options,
                cartePaires(new Object[]
                {
                    "description", "resultat imagine, distingue du vecu",
                    "reussite", 0.55
                }));
            return vivreEtat(etat, evenement, options2);
        }
        public static CarteBoucle recevoirInformationEtat(CarteBoucle etat, String texteInfo, CarteBoucle options)
        {
            if (options == null) options = new CarteBoucle();
            CarteBoucle evenement = cartePaires(new Object[]
            {
                "texte", texteInfo == null ? "" : texteInfo,
                "source", "information-recue",
                "confiance", nombreEnfant(options, "confiance", 0.68),
                "action_proposee", "verifier puis ranger l information"
            });
            CarteBoucle options2 = optionsAvecConsequence(options,
                cartePaires(new Object[]
                {
                    "description", "information recue, pas vecue directement",
                    "reussite", 0.6
                }));
            return vivreEtat(etat, evenement, options2);
        }
        public static CarteBoucle associerPendulesEtat(CarteBoucle etat, CarteBoucle options)
        {
            CarteBoucle pendules = carteEnfant(etat, "pendules");
            CarteBoucle premiere = carteEnfant(pendules, "premiere");
            CarteBoucle deuxieme = carteEnfant(pendules, "deuxieme");
            double phase1 = nombreEnfant(premiere, "phase", 0.0) + 0.61803398875;
            phase1 = phase1 - plancher(phase1);
            premiere.mettre("phase", phase1);
            double phase2 = nombreEnfant(deuxieme, "phase", 0.0) + phase1;
            phase2 = phase2 - plancher(phase2);
            deuxieme.mettre("phase", phase2);
            ListeBoucle souvenirs = listeEnfant(etat, "souvenirs");
            if (souvenirs.nombre < 2) return null;
            int i = (int)(aleatoireDeterministe(etat, "pendule-a") * souvenirs.nombre)
                    % souvenirs.nombre;
            int j = (int)(aleatoireDeterministe(etat, "pendule-b") * souvenirs.nombre)
                    % souvenirs.nombre;
            if (j == i) j = (j + 1) % souvenirs.nombre;
            CarteBoucle souvenirA = (CarteBoucle)souvenirs.obtenir(i);
            CarteBoucle souvenirB = (CarteBoucle)souvenirs.obtenir(j);
            ListeBoucle associations = listeEnfant(pendules, "associations");
            CarteBoucle association = cartePaires(new Object[]
            {
                "id", "association-" + entierTexte(associations.nombre + 1),
                "souvenirs", listePaires(new Object[]
                {
                    texteEnfant(souvenirA, "id", ""),
                    texteEnfant(souvenirB, "id", "")
                }),
                "sources", listePaires(new Object[]
                {
                    texteEnfant(souvenirA, "source", ""),
                    texteEnfant(souvenirB, "source", "")
                }),
                "idee", "Relier « " + texteEnfant(souvenirA, "resume", "") +
                    " » et « " + texteEnfant(souvenirB, "resume", "") + " ».",
                "jour", nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0),
                "deterministe", true
            });
            associations.ajouter(association);
            associations.garderDerniers(100);
            journaliser(etat, "pendules", texteEnfant(association, "idee", ""));
            return association;
        }
        public static CarteBoucle repenserEtat(CarteBoucle etat, String idOuTag, CarteBoucle options)
        {
            assurerEtat(etat);
            ListeBoucle souvenirs = listeEnfant(etat, "souvenirs");
            CarteBoucle trouve = null;
            for (int i = 0; i < souvenirs.nombre; i++)
            {
                if (!estCarte(souvenirs.obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.obtenir(i);
                ListeBoucle tags = listeEnfant(souvenir, "tags");
                if (egalTexte(texteEnfant(souvenir, "id", ""), idOuTag) ||
                    egalTexte(texteEnfant(souvenir, "tag", ""), idOuTag) ||
                    tags.contientTexte(idOuTag)) { trouve = souvenir; break; }
            }
            if (trouve == null) return null;
            double jour = nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0);
            ListeBoucle joursRepenses = listeEnfant(trouve, "jours_repenses");
            boolean deja = false;
            for (int i = 0; i < joursRepenses.nombre; i++)
                if (nombreDe(joursRepenses.obtenir(i), -1.0) == jour) deja = true;
            if (!deja) joursRepenses.ajouter(jour);
            double[] poids = new double[] { 1.0, 2.0, 3.0, 5.0, 8.0, 13.0, 21.0, 34.0, 55.0 };
            double budget = maximum(0.0, joursRepenses.nombre - 1.0);
            double niveau = 1.0;
            for (int i = 0; i < poids.length && niveau < 10.0; i++)
            {
                double duree = poids[i] * 36.0 / 142.0;
                if (budget >= duree) { budget = budget - duree; niveau = niveau + 1.0; }
                else { niveau = niveau + budget / duree; break; }
            }
            trouve.mettre("niveau", borner(
                maximum(nombreEnfant(trouve, "niveau", 1.0), niveau), 0.0, 10.0));
            trouve.mettre("dernier_rappel_jour", jour);
            appliquerRegleTag(trouve);
            journaliser(etat, "repensage",
                texteEnfant(trouve, "id", "") + " niveau=" +
                formaterNombre(nombreEnfant(trouve, "niveau", 1.0), 2));
            return copierCarte(trouve);
        }

        // ------------------------------------ sommeil/temps/discussions
        public static CarteBoucle reverEtat(CarteBoucle etat, CarteBoucle options)
        {
            assurerEtat(etat);
            ListeBoucle souvenirs = listeEnfant(etat, "souvenirs");
            ListeBoucle candidats = new ListeBoucle();
            for (int i = 0; i < souvenirs.nombre; i++)
            {
                if (!estCarte(souvenirs.obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.obtenir(i);
                String source = texteEnfant(souvenir, "source", "");
                if (egalTexte(source, "vecu") || egalTexte(source, "information-recue"))
                    candidats.ajouter(souvenir);
            }
            if (candidats.nombre == 0)
                for (int i = 0; i < souvenirs.nombre; i++)
                    candidats.ajouter(souvenirs.obtenir(i));
            ListeBoucle choisis = new ListeBoucle();
            if (candidats.nombre > 0)
            {
                int i = (int)(aleatoireDeterministe(etat, "reve-a") * candidats.nombre)
                        % candidats.nombre;
                choisis.ajouter(candidats.obtenir(i));
                if (candidats.nombre > 1)
                {
                    int j = (int)(aleatoireDeterministe(etat, "reve-b") * candidats.nombre)
                            % candidats.nombre;
                    if (j == i) j = (j + 1) % candidats.nombre;
                    choisis.ajouter(candidats.obtenir(j));
                }
            }
            String histoire;
            if (choisis.nombre > 0)
            {
                histoire = "Je revais a partir de mon vecu : ";
                for (int i = 0; i < choisis.nombre; i++)
                {
                    if (i > 0) histoire = histoire + " Puis, dans le reve, ";
                    histoire = histoire + texteEnfant(
                        (CarteBoucle)choisis.obtenir(i), "resume", "");
                }
                histoire = histoire + ".";
            }
            else histoire =
                "Je revais d un lieu calme, sans souvenir assez consolide.";
            CarteBoucle evenement = cartePaires(new Object[]
            {
                "texte", histoire, "source", "reve", "confiance", 0.42,
                "action_proposee", "observer le reve sans le confondre avec le vecu"
            });
            CarteBoucle options2 = options == null
                ? new CarteBoucle() : copierCarte(options);
            options2.mettre("consequence", cartePaires(new Object[]
            {
                "description", "reve marque comme reve, rappel partiel",
                "reussite", 0.55
            }));
            CarteBoucle cycle = vivreEtat(etat, evenement, options2);
            CarteBoucle sommeil = carteEnfant(etat, "sommeil");
            ListeBoucle reves = listeEnfant(sommeil, "reves");
            ListeBoucle sourcesReve = new ListeBoucle();
            for (int i = 0; i < choisis.nombre; i++)
                sourcesReve.ajouter(texteEnfant(
                    (CarteBoucle)choisis.obtenir(i), "id", ""));
            int longueurRappel = maximumEntier(40,
                (int)(longueurTexte(histoire) * 0.55));
            CarteBoucle reve = cartePaires(new Object[]
            {
                "id", "reve-" + entierTexte(reves.nombre + 1),
                "histoire", histoire, "source", "reve",
                "souvenirs_sources", sourcesReve,
                "jour", nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0),
                "rappel", sousTexte(histoire, 0, longueurRappel) + "..."
            });
            sommeil.mettre("dernier_reve", reve);
            reves.ajouter(reve);
            reves.garderDerniers(50);
            return cartePaires(new Object[] { "reve", reve, "cycle", cycle });
        }
        public static CarteBoucle consoliderEtat(CarteBoucle etat, CarteBoucle options)
        {
            assurerEtat(etat);
            CarteBoucle sommeil = carteEnfant(etat, "sommeil");
            double consolidations = nombreEnfant(sommeil, "consolidations", 0.0) + 1.0;
            sommeil.mettre("consolidations", consolidations);
            int promus = 0;
            int attenues = 0;
            double jour = nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0);
            ListeBoucle souvenirs = listeEnfant(etat, "souvenirs");
            for (int i = 0; i < souvenirs.nombre; i++)
            {
                if (!estCarte(souvenirs.obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.obtenir(i);
                double niveau = nombreEnfant(souvenir, "niveau", 1.0);
                if (niveau >= 10.0) continue;
                double age = jour - nombreEnfant(souvenir, "dernier_rappel_jour",
                    nombreEnfant(souvenir, "cree_jour", 0.0));
                int joursRepenses = listeEnfant(souvenir, "jours_repenses").nombre;
                if (joursRepenses >= 3 && age <= 2.0)
                {
                    souvenir.mettre("niveau", borner(niveau + 0.08, 0.0, 10.0));
                    promus = promus + 1;
                }
                else if (age > 7.0)
                {
                    souvenir.mettre("niveau", borner(
                        niveau - minimum(0.35, age / 120.0), 0.0, 10.0));
                    attenues = attenues + 1;
                }
                appliquerRegleTag(souvenir);
            }
            associerPendulesEtat(etat, options);
            journaliser(etat, "adaptation",
                "consolidation promus=" + entierTexte(promus) +
                " attenues=" + entierTexte(attenues));
            return cartePaires(new Object[]
            {
                "promus", (double)promus, "attenues", (double)attenues,
                "consolidations", consolidations
            });
        }
        public static double demiVieEmotion(String nom)
        {
            if (egalTexte(nom, "surprise")) return 0.08;
            if (egalTexte(nom, "degout")) return 0.12;
            if (egalTexte(nom, "colere")) return 0.35;
            if (egalTexte(nom, "peur")) return 0.5;
            if (egalTexte(nom, "joie")) return 0.8;
            if (egalTexte(nom, "tristesse")) return 1.4;
            if (egalTexte(nom, "honte")) return 2.5;
            if (egalTexte(nom, "culpabilite")) return 3.0;
            if (egalTexte(nom, "amour")) return 14.0;
            if (egalTexte(nom, "tendresse")) return 10.0;
            if (egalTexte(nom, "confiance")) return 9.0;
            if (egalTexte(nom, "gratitude")) return 5.0;
            if (egalTexte(nom, "espoir")) return 4.0;
            if (egalTexte(nom, "calme")) return 2.0;
            return 1.2;
        }
        public static void avancerPartie(CarteBoucle etat, double part, CarteBoucle options, ListeBoucle reves, ListeBoucle consolidations)
        {
            CarteBoucle temps = carteEnfant(etat, "temps");
            temps.mettre("jour", nombreEnfant(temps, "jour", 0.0) + part);
            temps.mettre("jours_vecus", nombreEnfant(temps, "jours_vecus", 0.0) + part);
            double ageAnnees = arrondir(
                nombreEnfant(carteEnfant(etat, "description"), "age", 30.0) +
                nombreEnfant(temps, "jours_vecus", 0.0) / 365.25, 4);
            temps.mettre("age_annees", ageAnnees);
            temps.mettre("stade", stadePourAge(ageAnnees));
            CarteBoucle emotions = carteEnfant(etat, "emotions");
            for (int i = 0; i < emotionsBoucle.length; i++)
            {
                CarteBoucle emotion = carteEnfant(emotions, emotionsBoucle[i]);
                emotion.mettre("intensite", arrondir(
                    nombreEnfant(emotion, "intensite", 0.0) *
                    puissanceDemi(part / demiVieEmotion(emotionsBoucle[i])), 3));
            }
            CarteBoucle motifs = carteEnfant(etat, "motifs");
            String[] nomsMotifs = new String[]
                { "souffrance", "plaisir", "doute", "ego" };
            for (int i = 0; i < nomsMotifs.length; i++)
            {
                double valeur = nombreEnfant(motifs, nomsMotifs[i], 0.0);
                motifs.mettre(nomsMotifs[i], arrondir(borner(
                    valeur + (18.0 - valeur) * minimum(1.0, part * 0.22),
                    0.0, 100.0), 3));
            }
            CarteBoucle culpabilite = carteEnfant(etat, "culpabilite");
            double avant = nombreEnfant(culpabilite, "valeur", 0.0);
            double apres = arrondir(borner(
                avant * puissanceDemi(part / 7.0), 0.0, 100.0), 3);
            culpabilite.mettre("valeur", apres);
            if (avant > apres)
                culpabilite.mettre("derniere_baisse_jour",
                    nombreEnfant(temps, "jour", 0.0));
            CarteBoucle corps = carteEnfant(etat, "corps");
            corps.mettre("faim", borner(nombreEnfant(corps, "faim", 0.0) + part * 18.0, 0.0, 100.0));
            corps.mettre("fatigue", borner(nombreEnfant(corps, "fatigue", 0.0) + part * 22.0, 0.0, 100.0));
            corps.mettre("energie", borner(nombreEnfant(corps, "energie", 0.0) - part * 12.0, 0.0, 100.0));
            synchroniserSensDepuisCorps(etat);
            ListeBoucle souvenirs = listeEnfant(etat, "souvenirs");
            for (int i = 0; i < souvenirs.nombre; i++)
            {
                if (!estCarte(souvenirs.obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.obtenir(i);
                double niveau = nombreEnfant(souvenir, "niveau", 1.0);
                if (niveau >= 10.0) continue;
                double age = nombreEnfant(temps, "jour", 0.0) -
                    nombreEnfant(souvenir, "dernier_rappel_jour",
                        nombreEnfant(souvenir, "cree_jour", 0.0));
                if (age > 1.0)
                    souvenir.mettre("niveau", borner(
                        niveau - part / (8.0 + niveau * 9.0), 0.0, 10.0));
                appliquerRegleTag(souvenir);
            }
            CarteBoucle etatsActifs = carteEnfant(
                carteEnfant(etat, "avatar_petit_cerveau"), "etats_actifs");
            String[] clesActifs = etatsActifs.clesTableau();
            for (int i = 0; i < clesActifs.length; i++)
            {
                CarteBoucle actif = carteEnfant(etatsActifs, clesActifs[i]);
                actif.mettre("charge", borner(
                    nombreEnfant(actif, "charge", 0.0) - part * 9.0, 0.0, 100.0));
            }
            if (part >= 0.99)
            {
                CarteBoucle sommeil = carteEnfant(etat, "sommeil");
                sommeil.mettre("dort", true);
                sommeil.mettre("minutes_aujourdhui", 480.0);
                consolidations.ajouter(consoliderEtat(etat, options));
                CarteBoucle resultatReve = reverEtat(etat, options);
                reves.ajouter(carteEnfant(resultatReve, "reve"));
                sommeil.mettre("dort", false);
                corps.mettre("fatigue", borner(
                    nombreEnfant(corps, "fatigue", 0.0) - 55.0, 0.0, 100.0));
                corps.mettre("energie", borner(
                    nombreEnfant(corps, "energie", 0.0) + 38.0, 0.0, 100.0));
                synchroniserSensDepuisCorps(etat);
            }
        }
        public static CarteBoucle avancerTempsEtat(CarteBoucle etat, double jours, CarteBoucle options)
        {
            assurerEtat(etat);
            if (options == null) options = new CarteBoucle();
            if (jours < 0.0 || jours != jours) jours = 0.0;
            long joursEntiers = (long)plancher(jours);
            double fraction = jours - (double)joursEntiers;
            ListeBoucle reves = new ListeBoucle();
            ListeBoucle consolidations = new ListeBoucle();
            for (long i = 0; i < joursEntiers; i++)
                avancerPartie(etat, 1.0, options, reves, consolidations);
            if (fraction > 0.0)
                avancerPartie(etat, fraction, options, reves, consolidations);
            CarteBoucle temps = carteEnfant(etat, "temps");
            double minute = nombreEnfant(temps, "minute", 480.0) + jours * 1440.0;
            minute = minute - plancher(minute / 1440.0) * 1440.0;
            temps.mettre("minute", plancher(minute));
            journaliser(etat, "adaptation",
                formaterCanonique(jours) +
                " jour(s) simules, sommeil et consolidation inclus");
            return cartePaires(new Object[]
            {
                "jours", jours, "reves", reves,
                "consolidations", consolidations,
                "culpabilite", copier(carteEnfant(etat, "culpabilite")),
                "temps", copier(temps)
            });
        }
        public static CarteBoucle discuterEtats(CarteBoucle etatA, CarteBoucle etatB, String sujet, CarteBoucle options)
        {
            assurerEtat(etatA);
            assurerEtat(etatB);
            ListeBoucle conceptsSujet = concepts(sujet);
            double prefA = 0.0;
            double prefB = 0.0;
            CarteBoucle preferencesA = carteEnfant(
                carteEnfant(etatA, "apprentissage"), "preferences");
            CarteBoucle preferencesB = carteEnfant(
                carteEnfant(etatB, "apprentissage"), "preferences");
            for (int i = 0; i < conceptsSujet.nombre; i++)
            {
                String concept = (String)conceptsSujet.obtenir(i);
                prefA = prefA + nombreEnfant(preferencesA, concept, 0.0);
                prefB = prefB + nombreEnfant(preferencesB, concept, 0.0);
            }
            boolean accord = absolu(prefA - prefB) < 0.45;
            String decision = accord ? "accord" : "compromis apres desaccord";
            String nomA = texteEnfant(carteEnfant(etatA, "description"), "nom", "");
            String nomB = texteEnfant(carteEnfant(etatB, "description"), "nom", "");
            String action = accord ? "exprimer un accord" : "chercher un compromis";
            CarteBoucle optionsA = options == null
                ? new CarteBoucle() : copierCarte(options);
            optionsA.mettre("consequence", cartePaires(new Object[]
            {
                "description", decision, "reussite", accord ? 0.78 : 0.64
            }));
            CarteBoucle cycleA = vivreEtat(etatA, cartePaires(new Object[]
            {
                "texte", "Discussion avec " + nomB + " sur " + sujet,
                "source", "vecu", "interlocuteur", nomB,
                "action_proposee", action
            }), optionsA);
            CarteBoucle optionsB = options == null
                ? new CarteBoucle() : copierCarte(options);
            optionsB.mettre("consequence", cartePaires(new Object[]
            {
                "description", decision, "reussite", accord ? 0.78 : 0.64
            }));
            CarteBoucle cycleB = vivreEtat(etatB, cartePaires(new Object[]
            {
                "texte", "Discussion avec " + nomA + " sur " + sujet,
                "source", "vecu", "interlocuteur", nomA,
                "action_proposee", action
            }), optionsB);
            CarteBoucle discussion = cartePaires(new Object[]
            {
                "sujet", sujet, "accord", accord, "decision", decision,
                "reconciliation", true,
                "jour", nombreEnfant(carteEnfant(etatA, "temps"), "jour", 0.0)
            });
            listeEnfant(carteEnfant(etatA, "social"), "discussions")
                .ajouter(copier(discussion));
            listeEnfant(carteEnfant(etatB, "social"), "discussions")
                .ajouter(copier(discussion));
            CarteBoucle relationsA = carteEnfant(carteEnfant(etatA, "social"), "relations");
            CarteBoucle relationA = carteEnfant(relationsA, nomB);
            relationA.mettre("confiance", borner(
                nombreEnfant(relationA, "confiance", 0.5) +
                (accord ? 0.04 : 0.015), 0.0, 1.0));
            CarteBoucle relationsB = carteEnfant(carteEnfant(etatB, "social"), "relations");
            CarteBoucle relationB = carteEnfant(relationsB, nomA);
            relationB.mettre("confiance", borner(
                nombreEnfant(relationB, "confiance", 0.5) +
                (accord ? 0.04 : 0.015), 0.0, 1.0));
            return cartePaires(new Object[]
            {
                "discussion", discussion, "cycle_a", cycleA, "cycle_b", cycleB,
                "memoires_separees", true
            });
        }
        public static CarteBoucle preparerNaissanceEtat(CarteBoucle etat, CarteBoucle descriptionEnfant, CarteBoucle autreParent, CarteBoucle options)
        {
            assurerEtat(etat);
            double pourcentage = 5.0 + plancher(
                aleatoireDeterministe(etat, "naissance") * 91.0);
            String nomAutre = autreParent == null ? null
                : texteEnfant(carteEnfant(autreParent, "description"), "nom", "");
            CarteBoucle proposition = cartePaires(new Object[]
            {
                "id", "naissance-" + hashHexa(
                    texteEnfant(etat, "id", "") + ":" +
                    formaterCanonique(nombreEnfant(etat, "compteur_evenements", 0.0)) +
                    ":" + formaterCanonique(pourcentage)),
                "pourcentage", pourcentage,
                "description", descriptionNormalisee(descriptionEnfant),
                "autre_parent", nomAutre,
                "confirmation_requise", true,
                "jour", nombreEnfant(carteEnfant(etat, "temps"), "jour", 0.0)
            });
            carteEnfant(etat, "naissance").mettre("proposition", proposition);
            journaliser(etat, "naissance",
                "proposition " + formaterCanonique(pourcentage) +
                "% en attente de confirmation explicite");
            return copierCarte(proposition);
        }
        public static CarteBoucle confirmerNaissanceEtat(CarteBoucle etat, boolean confirmationExplicite, CarteBoucle autreParent, CarteBoucle options)
        {
            assurerEtat(etat);
            if (!confirmationExplicite)
                return cartePaires(new Object[]
                {
                    "refusee", true,
                    "raison", "confirmation explicite requise"
                });
            CarteBoucle naissance = carteEnfant(etat, "naissance");
            Object propositionObjet = naissance.obtenir("proposition");
            if (!estCarte(propositionObjet))
                return cartePaires(new Object[]
                {
                    "refusee", true, "raison", "aucune proposition"
                });
            CarteBoucle proposition = (CarteBoucle)propositionObjet;
            double tirage = aleatoireDeterministe(etat,
                "naissance-confirmation:" + texteEnfant(proposition, "id", "")) * 100.0;
            if (tirage > nombreEnfant(proposition, "pourcentage", 0.0))
                return cartePaires(new Object[]
                {
                    "refusee", true,
                    "raison", "tirage deterministe superieur au pourcentage propose",
                    "tirage", arrondir(tirage, 2)
                });
            CarteBoucle facilites = new CarteBoucle();
            CarteBoucle[] parents = new CarteBoucle[] { etat, autreParent };
            for (int p = 0; p < parents.length; p++)
            {
                if (parents[p] == null) continue;
                CarteBoucle competences = carteEnfant(
                    carteEnfant(parents[p], "apprentissage"), "competences");
                String[] cles = competences.clesTableau();
                for (int i = 0; i < cles.length; i++)
                {
                    double candidate = borner(
                        nombreEnfant(competences, cles[i], 0.0) * 0.5, 0.0, 1.0);
                    if (candidate > nombreEnfant(facilites, cles[i], 0.0))
                        facilites.mettre(cles[i], candidate);
                }
            }
            CarteBoucle description = copierCarte(
                carteEnfant(proposition, "description"));
            description.mettre("facilites_heritees", facilites);
            description.mettre("age", 0.0);
            CarteBoucle optionsEnfant = cartePaires(new Object[]
                { "graine", texteEnfant(proposition, "id", "") });
            CarteBoucle enfant = creerEtat(description, optionsEnfant);
            naissance.mettre("proposition", null);
            journaliser(etat, "naissance",
                "enfant cree avec facilites heritees, sans souvenirs des parents");
            return cartePaires(new Object[]
            {
                "refusee", false, "enfant", enfant,
                "facilites_heritees", facilites,
                "souvenirs_herites", 0.0
            });
        }
        public static CarteBoucle reparerCulpabiliteEtat(CarteBoucle etat, String action, CarteBoucle options)
        {
            assurerEtat(etat);
            double avant = nombreEnfant(carteEnfant(etat, "culpabilite"), "valeur", 0.0);
            CarteBoucle options2 = options == null
                ? new CarteBoucle() : copierCarte(options);
            options2.mettre("consequence", cartePaires(new Object[]
            {
                "description", "reparation accomplie et consequence observee",
                "reussite", 0.82
            }));
            CarteBoucle cycle = vivreEtat(etat, cartePaires(new Object[]
            {
                "texte", "Reparation : " + (action == null ? "" : action),
                "source", "vecu", "action_proposee", action
            }), options2);
            double apres = nombreEnfant(carteEnfant(etat, "culpabilite"), "valeur", 0.0);
            return cartePaires(new Object[]
            {
                "avant", avant, "apres", apres,
                "baisse", arrondir(avant - apres, 3), "cycle", cycle
            });
        }
        public static CarteBoucle repondreEtat(CarteBoucle etat, String message, CarteBoucle options)
        {
            assurerEtat(etat);
            String norm = normaliser(message);
            CarteBoucle preparation = preparerExperienceEtat(etat,
                cartePaires(new Object[]
                {
                    "texte", message == null ? "" : message,
                    "source", "vecu", "action_proposee", "repondre"
                }), options);
            String reponse;
            if (contientMotif(norm, "qui es tu") || contientMotif(norm, "ton nom") ||
                contientMotif(norm, "comment tu t appelles"))
                reponse = "Je suis " + texteEnfant(
                    carteEnfant(etat, "description"), "nom", "") + ".";
            else if (contientMotif(norm, "quel age") || contientMotif(norm, "ton age"))
                reponse = "J ai " + entierTexte((long)nombreEnfant(
                    carteEnfant(etat, "temps"), "age_annees", 0.0)) + " ans.";
            else
            {
                ListeBoucle rappels = chercherSouvenirsEtat(etat, message,
                    cartePaires(new Object[]
                        { "source", "vecu", "limite", 1.0 }));
                String objectif = texteEnfant(carteEnfant(
                    carteEnfant(preparation, "objectifs"), "retenu"), "texte", "");
                if (contientMotif(norm, "souviens") || contientMotif(norm, "vecu") ||
                    contientMotif(norm, "passe") || contientMotif(norm, "hier"))
                {
                    if (rappels.nombre > 0)
                    {
                        CarteBoucle souvenir = carteEnfant(
                            (CarteBoucle)rappels.obtenir(0), "souvenir");
                        reponse = "Je me souviens de ceci, que j ai vecu : " +
                            texteEnfant(souvenir, "resume", "");
                    }
                    else reponse = "Je n ai pas de souvenir vecu de cela ; " +
                        "je ne vais pas l inventer.";
                }
                else if (rappels.nombre > 0 &&
                    nombreEnfant((CarteBoucle)rappels.obtenir(0), "similarite", 0.0) >= 0.35)
                {
                    CarteBoucle souvenir = carteEnfant(
                        (CarteBoucle)rappels.obtenir(0), "souvenir");
                    reponse = "Cela me rappelle ce que j ai vecu : " +
                        texteEnfant(souvenir, "resume", "") +
                        " Mon objectif actuel est " + objectif + ".";
                }
                else reponse = "Je te lis. Mon ressenti dominant est " +
                    texteEnfant(carteEnfant(preparation, "reaction"), "emotion", "") +
                    ", et mon objectif actuel est " + objectif + ".";
            }
            CarteBoucle cycle = accomplirExperienceEtat(etat, preparation,
                "repondre : " + reponse,
                cartePaires(new Object[]
                {
                    "description", "reponse envoyee", "reussite", 0.66
                }), options);
            return cartePaires(new Object[]
                { "reponse", reponse, "cycle", cycle });
        }

        // --------------------------------------- indicateurs/export pur
        public static CarteBoucle indicateursEtat(CarteBoucle etat)
        {
            assurerEtat(etat);
            CarteBoucle zones = carteEnfant(
                carteEnfant(etat, "monde_interieur"), "zones");
            String[] nomsZones = new String[] { "memoire", "projection", "miroir" };
            CarteBoucle charges = new CarteBoucle();
            double chargeMin = 100.0;
            double chargeMax = 0.0;
            for (int i = 0; i < nomsZones.length; i++)
            {
                double charge = nombreEnfant(
                    carteEnfant(zones, nomsZones[i]), "charge", 0.0);
                charges.mettre(nomsZones[i], charge);
                if (charge < chargeMin) chargeMin = charge;
                if (charge > chargeMax) chargeMax = charge;
            }
            ListeBoucle souvenirs = listeEnfant(etat, "souvenirs");
            int sourcesDistinctes = 0;
            for (int i = 0; i < sourcesBoucle.length; i++)
            {
                boolean presente = false;
                for (int j = 0; j < souvenirs.nombre; j++)
                    if (estCarte(souvenirs.obtenir(j)) && egalTexte(
                        texteEnfant((CarteBoucle)souvenirs.obtenir(j), "source", ""),
                        sourcesBoucle[i])) presente = true;
                if (presente) sourcesDistinctes = sourcesDistinctes + 1;
            }
            CarteBoucle avatar = carteEnfant(etat, "avatar_petit_cerveau");
            CarteBoucle apprentissage = carteEnfant(etat, "apprentissage");
            double experiences = 0.0;
            String[] nomsApprentissage = new String[]
                { "conscient", "subconscient", "petit_cerveau" };
            for (int i = 0; i < nomsApprentissage.length; i++)
                experiences = experiences + nombreEnfant(
                    carteEnfant(apprentissage, nomsApprentissage[i]),
                    "experiences", 0.0);
            ListeBoucle predictions = listeEnfant(etat, "predictions");
            int verifiees = 0;
            for (int i = 0; i < predictions.nombre; i++)
                if (estCarte(predictions.obtenir(i)) && egalTexte(
                    texteEnfant((CarteBoucle)predictions.obtenir(i), "statut", ""),
                    "verifiee")) verifiees = verifiees + 1;
            CarteBoucle sommeil = carteEnfant(etat, "sommeil");
            return cartePaires(new Object[]
            {
                "note", "Indicateurs fonctionnels observables seulement ; " +
                    "aucune preuve d experience subjective reelle, aucun " +
                    "pourcentage de vraie conscience.",
                "boucle", cartePaires(new Object[]
                {
                    "evenements", nombreEnfant(etat, "compteur_evenements", 0.0),
                    "souvenirs", (double)souvenirs.nombre,
                    "etapes_journalisees",
                        (double)listeEnfant(etat, "journal").nombre,
                    "simultaneite_monde_virtuel", booleenEnfant(
                        carteEnfant(etat, "monde_interieur"),
                        "simultane_au_vecu", true)
                }),
                "zones", cartePaires(new Object[]
                {
                    "charges", charges,
                    "differenciation", arrondir(chargeMax - chargeMin, 2)
                }),
                "avatar", cartePaires(new Object[]
                {
                    "controle_par_conscient",
                        booleenEnfant(avatar, "controle_par_conscient", true),
                    "interruptions_conscient",
                        nombreEnfant(avatar, "interruptions_conscient", 0.0),
                    "modulations_pendant_enregistrement",
                        nombreEnfant(avatar,
                            "modulations_pendant_enregistrement", 0.0),
                    "reconstructions",
                        nombreEnfant(avatar, "reconstructions", 0.0)
                }),
                "sources", cartePaires(new Object[]
                {
                    "distinctes", (double)sourcesDistinctes,
                    "compteurs", copier(carteEnfant(etat, "sources"))
                }),
                "apprentissage", cartePaires(new Object[]
                {
                    "experiences_trois_zones", experiences,
                    "preferences",
                        (double)carteEnfant(apprentissage, "preferences").nombre
                }),
                "attention", cartePaires(new Object[]
                {
                    "capacite", nombreEnfant(
                        carteEnfant(etat, "attention"), "capacite", 2.0),
                    "contenus_actuels", (double)listeEnfant(
                        carteEnfant(etat, "attention"), "contenus").nombre
                }),
                "predictions", cartePaires(new Object[]
                {
                    "total", (double)predictions.nombre,
                    "verifiees", (double)verifiees
                }),
                "sommeil", cartePaires(new Object[]
                {
                    "reves", (double)listeEnfant(sommeil, "reves").nombre,
                    "consolidations", nombreEnfant(sommeil, "consolidations", 0.0)
                }),
                "culpabilite", copier(carteEnfant(etat, "culpabilite")),
                "sens", cartePaires(new Object[]
                {
                    "couverture", texteEnfant(
                        couvertureSensEtat(etat), "couverture", ""),
                    "presents", nombreEnfant(
                        couvertureSensEtat(etat), "presents", 0.0),
                    "total", nombreEnfant(
                        couvertureSensEtat(etat), "total", 0.0),
                    "par_categorie", carteEnfant(
                        couvertureSensEtat(etat), "par_categorie"),
                    "alias_herites", listeEnfant(
                        couvertureSensEtat(etat), "alias_herites"),
                    "alias_compte_dans_couverture", false,
                    "fiabilite_moyenne", nombreEnfant(
                        couvertureSensEtat(etat),
                        "fiabilite_moyenne", 0.0),
                    "objectifs_sensoriels", copier(listeEnfant(
                        carteEnfant(etat, "corps"),
                        "objectifs_sensoriels")),
                    "attribution_corps", texteEnfant(
                        carteEnfant(etat, "corps"),
                        "attribution_corps", "soi"),
                    "deplacement_prudent", booleenEnfant(
                        carteEnfant(etat, "corps"),
                        "deplacement_prudent", false)
                })
            });
        }
        public static CarteBoucle ablationEtat(CarteBoucle etat, String mecanisme)
        {
            CarteBoucle copie = copierCarte(etat);
            assurerEtat(copie);
            boolean connu = true;
            if (egalTexte(mecanisme, "zones"))
            {
                CarteBoucle zones = carteEnfant(
                    carteEnfant(copie, "monde_interieur"), "zones");
                String[] noms = new String[] { "memoire", "projection", "miroir" };
                for (int i = 0; i < noms.length; i++)
                    carteEnfant(zones, noms[i]).mettre("charge", 50.0);
            }
            else if (egalTexte(mecanisme, "avatar"))
            {
                CarteBoucle avatar = carteEnfant(copie, "avatar_petit_cerveau");
                avatar.mettre("controle_par_conscient", false);
                avatar.mettre("modulations_pendant_enregistrement", 0.0);
                avatar.mettre("reconstructions", 0.0);
            }
            else if (egalTexte(mecanisme, "sources"))
            {
                ListeBoucle souvenirs = listeEnfant(copie, "souvenirs");
                for (int i = 0; i < souvenirs.nombre; i++)
                    if (estCarte(souvenirs.obtenir(i)))
                        ((CarteBoucle)souvenirs.obtenir(i)).mettre("source", "vecu");
                CarteBoucle sources = carteEnfant(copie, "sources");
                for (int i = 0; i < sourcesBoucle.length; i++)
                    sources.mettre(sourcesBoucle[i],
                        egalTexte(sourcesBoucle[i], "vecu")
                            ? (double)souvenirs.nombre : 0.0);
            }
            else if (egalTexte(mecanisme, "apprentissage"))
            {
                CarteBoucle apprentissage = carteEnfant(copie, "apprentissage");
                String[] noms = new String[]
                    { "conscient", "subconscient", "petit_cerveau" };
                for (int i = 0; i < noms.length; i++)
                    carteEnfant(apprentissage, noms[i]).mettre("experiences", 0.0);
                apprentissage.mettre("preferences", new CarteBoucle());
            }
            else connu = false;
            CarteBoucle resultat = indicateursEtat(copie);
            resultat.mettre("mecanisme_ablation", mecanisme == null ? "" : mecanisme);
            resultat.mettre("mecanisme_connu", connu);
            return resultat;
        }
        public static void ecrireCanonique(TexteBoucle tampon, Object valeur)
        {
            if (valeur == null) { tampon.ajouterTexte("null"); return; }
            if (estBooleen(valeur))
            {
                tampon.ajouterTexte(booleenDe(valeur, false) ? "true" : "false");
                return;
            }
            if (estNombre(valeur))
            {
                tampon.ajouterTexte(formaterCanonique(nombreDe(valeur, 0.0)));
                return;
            }
            if (estTexte(valeur))
            {
                String texte = (String)valeur;
                tampon.ajouterChar('"');
                for (int i = 0; i < longueurTexte(texte); i++)
                {
                    char c = charA(texte, i);
                    if (c == '"') tampon.ajouterTexte("\\\"");
                    else if (c == '\\') tampon.ajouterTexte("\\\\");
                    else if (c == '\n') tampon.ajouterTexte("\\n");
                    else if (c == '\r') tampon.ajouterTexte("\\r");
                    else if (c == '\t') tampon.ajouterTexte("\\t");
                    else if (c == '\b') tampon.ajouterTexte("\\b");
                    else if (c == '\f') tampon.ajouterTexte("\\f");
                    else if (c < 32)
                    {
                        tampon.ajouterTexte("\\u00");
                        String chiffres = "0123456789abcdef";
                        tampon.ajouterChar(charA(chiffres, c / 16));
                        tampon.ajouterChar(charA(chiffres, c % 16));
                    }
                    else tampon.ajouterChar(c);
                }
                tampon.ajouterChar('"');
                return;
            }
            if (estListe(valeur))
            {
                ListeBoucle liste = (ListeBoucle)valeur;
                tampon.ajouterChar('[');
                for (int i = 0; i < liste.nombre; i++)
                {
                    if (i > 0) tampon.ajouterChar(',');
                    ecrireCanonique(tampon, liste.obtenir(i));
                }
                tampon.ajouterChar(']');
                return;
            }
            if (estCarte(valeur))
            {
                CarteBoucle carte = (CarteBoucle)valeur;
                String[] cles = carte.clesTableau();
                for (int i = 1; i < cles.length; i++)
                {
                    String cle = cles[i];
                    int j = i - 1;
                    while (j >= 0 && comparerTexte(cles[j], cle) > 0)
                    {
                        cles[j + 1] = cles[j];
                        j = j - 1;
                    }
                    cles[j + 1] = cle;
                }
                tampon.ajouterChar('{');
                for (int i = 0; i < cles.length; i++)
                {
                    if (i > 0) tampon.ajouterChar(',');
                    ecrireCanonique(tampon, cles[i]);
                    tampon.ajouterChar(':');
                    ecrireCanonique(tampon, carte.obtenir(cles[i]));
                }
                tampon.ajouterChar('}');
                return;
            }
            tampon.ajouterTexte("null");
        }
        public static String etatCanonique(CarteBoucle etat)
        {
            TexteBoucle tampon = new TexteBoucle();
            ecrireCanonique(tampon, etat);
            return tampon.texte();
        }
        public static String exporterEtatTexte(CarteBoucle etat)
        {
            assurerEtat(etat);
            String contenu = etatCanonique(etat);
            CarteBoucle paquet = cartePaires(new Object[]
            {
                "format", "boucle-fonctionnelle",
                "version", versionBoucle,
                "somme_controle", sommeControle(contenu),
                "etat", etat
            });
            TexteBoucle tampon = new TexteBoucle();
            ecrireCanonique(tampon, paquet);
            return tampon.texte();
        }
        public static CarteBoucle importerEtatTexte(String texteExporte)
        {
            if (texteExporte == null || longueurTexte(texteExporte) == 0)
                return cartePaires(new Object[]
                {
                    "erreur", "format d etat inconnu", "refusee", true
                });
            AnalyseurJsonBoucle analyseur = new AnalyseurJsonBoucle();
            analyseur.texteSource = texteExporte;
            Object paquetObjet = analyseur.analyserValeur();
            analyseur.sauterEspaces();
            if (longueurTexte(analyseur.erreur) > 0 ||
                analyseur.position < longueurTexte(texteExporte) ||
                !estCarte(paquetObjet))
                return cartePaires(new Object[]
                {
                    "erreur", "format d etat inconnu", "refusee", true
                });
            CarteBoucle paquet = (CarteBoucle)paquetObjet;
            if (!egalTexte(texteEnfant(paquet, "format", ""), "boucle-fonctionnelle") ||
                !estCarte(paquet.obtenir("etat")))
                return cartePaires(new Object[]
                {
                    "erreur", "format d etat inconnu", "refusee", true
                });
            CarteBoucle etat = (CarteBoucle)paquet.obtenir("etat");
            String somme = sommeControle(etatCanonique(etat));
            if (!egalTexte(somme, texteEnfant(paquet, "somme_controle", "")))
                return cartePaires(new Object[]
                {
                    "erreur", "somme de controle invalide", "refusee", true
                });
            return assurerEtat(copierCarte(etat));
        }

        // ------------------------------------------ méthodes d'instance
        public CarteBoucle vivre(CarteBoucle evenement, CarteBoucle options)
        {
            return vivreEtat(etatInterne, evenement, options);
        }
        public CarteBoucle vivre(CarteBoucle evenement)
        {
            return vivreEtat(etatInterne, evenement, null);
        }
        public CarteBoucle vivre(String texte)
        {
            return vivreEtat(etatInterne, cartePaires(new Object[]
            {
                "texte", texte == null ? "" : texte, "source", "vecu"
            }), null);
        }
        public CarteBoucle preparerExperience(CarteBoucle evenement, CarteBoucle options)
        {
            return preparerExperienceEtat(etatInterne, evenement, options);
        }
        public CarteBoucle preparerExperience(CarteBoucle evenement)
        {
            return preparerExperienceEtat(etatInterne, evenement, null);
        }
        public CarteBoucle accomplirExperience(CarteBoucle preparation, String action, CarteBoucle consequence, CarteBoucle options)
        {
            return accomplirExperienceEtat(etatInterne, preparation, action, consequence, options);
        }
        public CarteBoucle accomplirExperience(CarteBoucle preparation, String action, CarteBoucle consequence)
        {
            return accomplirExperienceEtat(etatInterne, preparation, action, consequence, null);
        }
        public CarteBoucle imaginer(String texteImagine, CarteBoucle options)
        {
            return imaginerEtat(etatInterne, texteImagine, options);
        }
        public CarteBoucle imaginer(String texteImagine)
        {
            return imaginerEtat(etatInterne, texteImagine, null);
        }
        public CarteBoucle recevoirInformation(String texteInfo, CarteBoucle options)
        {
            return recevoirInformationEtat(etatInterne, texteInfo, options);
        }
        public CarteBoucle recevoirInformation(String texteInfo)
        {
            return recevoirInformationEtat(etatInterne, texteInfo, null);
        }
        public CarteBoucle rever(CarteBoucle options)
        {
            return reverEtat(etatInterne, options);
        }
        public CarteBoucle rever()
        {
            return reverEtat(etatInterne, null);
        }
        public CarteBoucle consolider(CarteBoucle options)
        {
            return consoliderEtat(etatInterne, options);
        }
        public CarteBoucle consolider()
        {
            return consoliderEtat(etatInterne, null);
        }
        public CarteBoucle avancerTemps(double jours, CarteBoucle options)
        {
            return avancerTempsEtat(etatInterne, jours, options);
        }
        public CarteBoucle avancerTemps(double jours)
        {
            return avancerTempsEtat(etatInterne, jours, null);
        }
        public CarteBoucle avancerTemps(CarteBoucle duree, CarteBoucle options)
        {
            double jours = duree == null ? 0.0
                : nombreEnfant(duree, "jours", 0.0) +
                  nombreEnfant(duree, "minutes", 0.0) / 1440.0;
            return avancerTempsEtat(etatInterne, jours, options);
        }
        public CarteBoucle controlerAvatar(CarteBoucle changement, CarteBoucle options)
        {
            return controlerAvatarEtat(etatInterne, changement, options);
        }
        public CarteBoucle controlerAvatar(CarteBoucle changement)
        {
            return controlerAvatarEtat(etatInterne, changement, null);
        }
        public CarteBoucle evaluerMorale(String texteAction, CarteBoucle options)
        {
            return evaluerMoralePure(texteAction, options);
        }
        public CarteBoucle evaluerMorale(String texteAction)
        {
            return evaluerMoralePure(texteAction, null);
        }
        public CarteBoucle reparerCulpabilite(String action, CarteBoucle options)
        {
            return reparerCulpabiliteEtat(etatInterne, action, options);
        }
        public CarteBoucle reparerCulpabilite(String action)
        {
            return reparerCulpabiliteEtat(etatInterne, action, null);
        }
        public CarteBoucle repondre(String message, CarteBoucle options)
        {
            return repondreEtat(etatInterne, message, options);
        }
        public CarteBoucle repondre(String message)
        {
            return repondreEtat(etatInterne, message, null);
        }
        public CarteBoucle lireSens(String nom)
        {
            return lireSensEtat(etatInterne, nom);
        }
        public CarteBoucle lireSens()
        {
            return lireSensEtat(etatInterne, null);
        }
        public CarteBoucle ecrireSens(String nom, CarteBoucle detail)
        {
            return ecrireSensEtat(etatInterne, nom, detail);
        }
        public CarteBoucle ecrireSens(String nom, double intensite)
        {
            CarteBoucle detail = new CarteBoucle();
            detail.mettre("intensite", intensite);
            detail.mettre("source", "vecu");
            return ecrireSensEtat(etatInterne, nom, detail);
        }
        public CarteBoucle couvertureSens()
        {
            return couvertureSensEtat(etatInterne);
        }
        public CarteBoucle indicateurs()
        {
            return indicateursEtat(etatInterne);
        }
        public CarteBoucle ablation(String mecanisme)
        {
            return ablationEtat(etatInterne, mecanisme);
        }
        public String exporterEtat()
        {
            return exporterEtatTexte(etatInterne);
        }
        public CarteBoucle importerEtat(String texteExporte)
        {
            CarteBoucle resultat = importerEtatTexte(texteExporte);
            if (resultat.contient("erreur")) return resultat;
            etatInterne = resultat;
            return cartePaires(new Object[]
            {
                "importe", true, "indicateurs", indicateursEtat(etatInterne)
            });
        }
        public ListeBoucle chercherSouvenirs(String requete, CarteBoucle options)
        {
            return chercherSouvenirsEtat(etatInterne, requete, options);
        }
        public ListeBoucle chercherSouvenirs(String requete)
        {
            return chercherSouvenirsEtat(etatInterne, requete, null);
        }
        public CarteBoucle ajouterPrediction(String cle, Object valeurPrevue, double confiance)
        {
            return ajouterPredictionEtat(etatInterne, cle, valeurPrevue, confiance);
        }
        public CarteBoucle ajouterPrediction(String cle, Object valeurPrevue)
        {
            return ajouterPredictionEtat(etatInterne, cle, valeurPrevue, 0.72);
        }
        public CarteBoucle repenser(String idOuTag, CarteBoucle options)
        {
            return repenserEtat(etatInterne, idOuTag, options);
        }
        public CarteBoucle associerPendules(CarteBoucle options)
        {
            return associerPendulesEtat(etatInterne, options);
        }
        public CarteBoucle discuter(BoucleFonctionnelle autre, String sujet, CarteBoucle options)
        {
            return discuterEtats(etatInterne, autre.etatInterne, sujet, options);
        }
        public CarteBoucle preparerNaissance(CarteBoucle descriptionEnfant, BoucleFonctionnelle autreParent, CarteBoucle options)
        {
            return preparerNaissanceEtat(etatInterne, descriptionEnfant,
                autreParent == null ? null : autreParent.etatInterne, options);
        }
        public CarteBoucle confirmerNaissance(boolean confirmationExplicite, BoucleFonctionnelle autreParent, CarteBoucle options)
        {
            return confirmerNaissanceEtat(etatInterne, confirmationExplicite,
                autreParent == null ? null : autreParent.etatInterne, options);
        }
    }

    // ========================================================================
    // DÉMO — intégration hôte, main séparée du noyau. Personnage fictif de
    // démonstration. System.out/System.exit ne sont utilisés qu'ici.
    // ========================================================================
    private static int reussites, echecs;
    private static void verifier(String nom, boolean condition) {
        System.out.println((condition ? "[OK]   " : "[ÉCHEC] ") + nom);
        if (condition) reussites++; else echecs++;
    }

    public static void main(String[] args) {
        DescriptionPersonnage desc = new DescriptionPersonnage();
        desc.nom = "Mira Solen"; desc.genre = "femme"; desc.age = 34;
        desc.traits = new ArrayList<>(listeDe("curieuse", "patiente"));
        desc.valeurs = new ArrayList<>(listeDe("honnêteté", "entraide"));
        desc.aspiration = "cartographier des côtes inconnues";
        desc.competences.put("navigation", 0.7); desc.competences.put("dessin", 0.5);
        desc.facilitesHeritees.put("navigation", 0.4);
        desc.environnement = "un phare fictif au bord d'une mer inventée";
        desc.ancrage = "ancrage de naissance femme";
        desc.objectifs = new ArrayList<>(listeDe("terminer sa carte des marées"));
        NoyauConscience mira = new NoyauConscience(desc);
        System.out.println("== État initial ==\n" + mira.etat() + "\n");

        System.out.println("== Cycles ==");
        System.out.println(mira.vivreCycle("le vent a tourné au nord pendant la nuit"));
        mira.declencherEmotion(Emotion.JOIE, 40, "la carte des marées avance bien");
        System.out.println(mira.vivreCycle("la carte des marées est presque terminée") + "\n");

        mira.memoriser("Mira a réparé la lampe du phare fictif avant la tempête.",
                       "réparation de la lampe avant la tempête", "lampe-tempete");
        Souvenir s0 = mira.repenserParTag("lampe-tempete");
        verifier("souvenir créé au niveau 1 avec tag temporaire",
                 s0 != null && s0.niveau == 1 && s0.tagTemporaire());
        for (int j = 0; j < 36; j++) { mira.avancerJours(1.0); mira.repenserParTag("lampe-tempete"); }
        Souvenir s36 = mira.repenserParTag("lampe-tempete");
        verifier("niveau 10 après 36 jours repensés, tag officiel permanent",
                 s36 != null && s36.niveau == 10 && s36.tagOfficiel());
        verifier("repenser n'a pas modifié le contenu original",
                 s36 != null && contient(s36.contenu, "réparé la lampe"));
        verifier("sensation d'âge calculée", !mira.sensationAge(s36).length() == 0);

        mira.declencherEmotion(Emotion.COLERE, 200, "une dispute fictive");
        verifier("colère plafonnée à 75 par le Petit cerveau",
                 mira.intensiteEmotion(Emotion.COLERE) == 75.0);
        mira.avancerJours(2.0);
        verifier("la colère retombe avec le temps", mira.intensiteEmotion(Emotion.COLERE) < 75.0);

        verifier("mentir refusé", !mira.evaluerAction("mentir sur ce que j'ai vu").autorise);
        verifier("tuer refusé hors survie", !mira.evaluerAction("tuer le rival").autorise);
        verifier("tuer permis en survie",
                 mira.evaluerAction("tuer pour survivre", "danger de mort, survie").autorise);
        DecisionRegle peche = mira.accomplirAction("paresse tout l'après-midi");
        verifier("péché permis avec culpabilité interne",
                 peche.autorise && peche.culpabilite > 0 && mira.culpabiliteInterne() > 0);
        verifier("manger simplement permis", mira.evaluerAction("manger un repas").autorise);

        System.out.println("\n== Attribution ==\n" + mira.redemanderAttribution("réparer la lampe", 0.9));
        verifier("autonomie d'attribution croissante", mira.autonomieAttribution() > 0.1);

        Reve reve = mira.rever();
        verifier("rêve combinant deux souvenirs", reve != null && !reve.recit.length() == 0);
        if (reve != null) System.out.println("Rêve : " + reve.recit);

        NoyauConscience temoin = new NoyauConscience(desc, 3);  // défaut 100, ici 3
        for (int i = 0; i < 3; i++)
            temoin.memoriser("Le vent du nord revient chaque matin sur le phare fictif.",
                             "vent du nord chaque matin", "vent-nord-" + i);
        verifier("information globale formée au seuil de résumés semblables",
                 !temoin.informationsGlobales().length() == 0);

        DescriptionPersonnage desc2 = new DescriptionPersonnage();
        desc2.nom = "Tomas Brume"; desc2.genre = "homme"; desc2.age = 41;
        desc2.traits = new ArrayList<>(listeDe("prudent"));
        desc2.valeurs = new ArrayList<>(listeDe("sécurité"));
        desc2.aspiration = "tenir le port fictif en sécurité";
        desc2.environnement = desc.environnement;
        desc2.ancrage = "ancrage de naissance homme";
        NoyauConscience tomas = new NoyauConscience(desc2);
        ResultatDiscussion discussion = mira.discuterAvec(tomas, "la route à prendre demain",
            "partir par la côte, par honnêteté envers notre carte",
            "rester au port, le vent est trop fort");
        System.out.println("\n== Discussion ==\n" + discussion.resume);
        verifier("désaccord, décision et réconciliation",
                 discussion.desaccord && !discussion.decision.length() == 0 && discussion.reconciliation);

        System.out.println("\n== Conversation ==");
        System.out.println(mira.repondre("Bonjour, on parle de la carte des marées."));
        String nom = mira.repondre("Comment tu t'appelles ?");
        System.out.println(nom);
        verifier("identité directe", contient(nom, "Mira Solen"));
        String age = mira.repondre("Quel âge as-tu ?");
        System.out.println(age);
        verifier("âge direct", contient(age, "34"));
        String choix = mira.repondre("Tu préfères la côte ou le port ?");
        System.out.println(choix);
        verifier("choix X ou Y tranché", contient(choix, "Je choisis"));
        String debut = mira.repondre("Tu te souviens de quoi on parlait au début ?");
        System.out.println(debut);
        verifier("mémoire du début", contient(debut, "carte des marées"));
        String absent = mira.repondre("Tu te souviens du dragon violet sur le toit ?");
        System.out.println(absent);
        verifier("fait absent répondu honnêtement", contient(absent, "ne nous est pas arrivé"));

        PropositionNaissance proposition = mira.proposerNaissance();
        System.out.println("\nProposition de naissance : générateur " + proposition.generateur +
                           "/1000, pourcentage affiché " + proposition.pourcentage + " %");
        verifier("aucune naissance sans confirmation explicite",
                 mira.confirmerNaissance(false, tomas, "Enfant Fictif", "femme") == null);
        verifier("étapes de vie",
                 etapeVieDe(5) == EtapeVie.ENFANT && etapeVieDe(15) == EtapeVie.ADOLESCENT &&
                 etapeVieDe(40) == EtapeVie.ADULTE && etapeVieDe(70) == EtapeVie.PERSONNE_AGEE);

        System.out.println("\n== État final ==\n" + mira.etat());
        System.out.println("\nVérifications : " + reussites + " réussies, " + echecs + " échouées.");
        if (echecs > 0) System.exit(1);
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
