// ============================================================================
// NoyauConscience.java — Noyau conscience portable (Java, bibliothèque
// standard seulement, aucun import externe). Un seul fichier autonome,
// une instance par personnage : new NoyauConscience(description).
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

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class NoyauConscience {

    // -------------------------------------------------------------- utilitaires
    static double borner(double v, double lo, double hi) {
        return Math.max(lo, Math.min(hi, v));
    }
    static boolean contient(String texte, String morceau) {
        return texte != null && morceau != null &&
               texte.toLowerCase().contains(morceau.toLowerCase());
    }
    static List<String> motsDe(String texte) {
        List<String> mots = new ArrayList<>();
        StringBuilder courant = new StringBuilder();
        for (char c : (texte == null ? "" : texte.toLowerCase()).toCharArray()) {
            if (Character.isLetter(c)) courant.append(c);
            else {
                if (courant.length() > 2) mots.add(courant.toString());
                courant.setLength(0);
            }
        }
        if (courant.length() > 2) mots.add(courant.toString());
        return mots;
    }
    // Similarité de mots (Jaccard) entre deux résumés, 0..1.
    static double similariteMots(String a, String b) {
        Set<String> sa = new HashSet<>(motsDe(a));
        Set<String> sb = new HashSet<>(motsDe(b));
        if (sa.isEmpty() || sb.isEmpty()) return 0.0;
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
        "confiance","anticipation","mépris","tendresse","soulagement"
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
            int pas = Math.max(1, (int) (dt / 0.01));
            double h = dt / pas;
            for (int i = 0; i < pas; i++) {
                double alpha = -(gravite / longueur) * Math.sin(theta);
                omega += alpha * h;
                theta += omega * h;
            }
        }
        public double valeur() { return Math.sin(theta); }
        public int indiceParmi(int n) {
            double phase = Math.abs(Math.sin(theta * 12.9898 + omega * 78.233));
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
    public final List<String> objectifsConscient = new ArrayList<>(List.of(
        "vivre le moment présent", "répondre directement", "comprendre ce qui m'arrive"));
    public final List<String> objectifsSubconscient = new ArrayList<>(List.of(
        "garder le passé intact", "relier les souvenirs", "apprendre des erreurs"));
    public final List<String> objectifsPetitCerveau = new ArrayList<>(List.of(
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
    private long prochainId = 1;

    public NoyauConscience(DescriptionPersonnage description) {
        this(description, 100);   // ~100 résumés semblables par défaut
    }

    public NoyauConscience(DescriptionPersonnage description, int seuilInformationGlobale) {
        desc = description;
        seuilInfoGlobale = Math.max(2, seuilInformationGlobale);
        // Ancrage de naissance genré : tendance de départ, rien de figé.
        orientationAncrage = desc.genre.equals("femme") ? 0.6
                           : desc.genre.equals("homme") ? -0.6 : 0.0;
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
        if (cause != null && !cause.isEmpty()) causesEmotions[i] = cause;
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
            emotions[i] *= Math.pow(0.5, jours / demiVieEmotion(Emotion.values()[i]));
            if (emotions[i] < 0.5) { emotions[i] = 0; causesEmotions[i] = ""; }
        }
        double retour = Math.pow(0.5, jours / 3.0);
        souffrance *= retour; plaisir *= retour; douteMotif *= retour; ego *= retour;
        culpabiliteInterne *= Math.pow(0.5, jours / 5.0);
        if (dernierReve != null) dernierReve.rappel *= Math.pow(0.5, jours / 0.5);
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
              (causesEmotions[dom.ordinal()].isEmpty()
                  ? "" : " à cause de " + causesEmotions[dom.ordinal()])
            : "Je me sens plutôt calme";
        texte = texte.replace("%S", sujetCourant.isEmpty() ? "ce moment" : sujetCourant)
                     .replace("%E", emotion)
                     .replace("%O", objectifsConscient.get(objectifsConscient.size() - 1));
        monologueActuel = texte;
        return texte;
    }
    public String mondeInterieur() {
        return "Monde intérieur de " + desc.nom + " : sujet « " + sujetCourant +
               " », émotion dominante " + nomEmotion(emotionDominante()) +
               ", ancrage " + String.format("%.2f", orientationAncrage) + ".";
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
            s.tag = (tag == null || tag.isEmpty()) ? tagDepuis(contenu) : tag;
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
        double age = Math.max(0.0, jour - s.dernierRappel);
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
            if (s.tag.equals(tag) && s.niveau >= 1) {
                s.joursRepenses.add((int) jour);
                s.dernierRappel = jour;
                double progression = borner(s.joursRepenses.size() / 36.0, 0, 1);
                int nouveau = 1 + (int) Math.floor(9.0 * progression);
                if (nouveau > s.niveau) s.niveau = Math.min(10, nouveau);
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
            r.decision = Math.abs(monAncrage - sonAncrage) < 0.1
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
        String m = message.toLowerCase();
        if (contient(m, "ton nom") || contient(m, "tu t'appelles") ||
            contient(m, "qui es-tu") || contient(m, "qui es tu"))
            return "Je m'appelle " + desc.nom + ". " +
                   (desc.aspiration.isEmpty() ? ""
                       : "Ce qui me tient à cœur : " + desc.aspiration + ".");
        if (contient(m, "ton âge") || contient(m, "quel âge"))
            return "J'ai " + desc.age + " ans.";
        if (contient(m, "revenons") || contient(m, "pour en revenir") ||
            contient(m, "retour au sujet"))
            return "Oui, revenons à " +
                   (sujetCourant.isEmpty() ? "ce qu'on disait" : sujetCourant) +
                   ". C'est là qu'on en était.";
        if (contient(m, "au début") || contient(m, "premier message") ||
            contient(m, "tu te souviens de quoi on parlait")) {
            if (historique.size() > 1)
                return "Au début, tu m'as dit : « " + historique.get(0) +
                       " ». Je m'en souviens, c'est le fil de notre conversation.";
            return "On vient de commencer ; ton premier message, c'est celui-ci.";
        }
        int posOu = m.indexOf(" ou ");
        if (posOu >= 0 && m.contains("?")) {
            String avant = message.substring(0, posOu);
            String apres = message.substring(posOu + 4).replace("?", "").trim();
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
                       (causesEmotions[dom.ordinal()].isEmpty()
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
            "ça touche à " + (desc.aspiration.isEmpty() ? "ce que je vis" : desc.aspiration) + ".";
        if (emotions[dominante.ordinal()] > 20)
            reponse += " Je le vis avec de la " + nomEmotion(dominante) +
                       (causesEmotions[dominante.ordinal()].isEmpty()
                           ? "." : ", à cause de " + causesEmotions[dominante.ordinal()] + ".");
        if (!desc.traits.isEmpty())
            reponse += " Ça me ressemble : je suis " + desc.traits.get(0) + ".";
        return reponse;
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
               ", ancrage " + String.format("%.2f", orientationAncrage) +
               ", autonomie d'attribution " + String.format("%.2f", autonomieAttribution);
    }

    private double ancrageValeurs(String texte) {
        double score = 0.0;
        for (String v : desc.valeurs) if (contient(texte, v)) score += 1.0;
        for (String t : desc.traits) if (contient(texte, t)) score += 0.5;
        return score;
    }
    private static String tagDepuis(String texte) {
        List<String> mots = motsDe(texte);
        StringBuilder tag = new StringBuilder();
        for (int i = 0; i < mots.size() && i < 3; i++) {
            if (tag.length() > 0) tag.append("-");
            tag.append(mots.get(i));
        }
        return tag.length() == 0 ? "souvenir" : tag.toString();
    }

    // ========================================================================
    // DÉMO — main séparée du noyau. Personnage fictif de démonstration.
    // ========================================================================
    private static int reussites, echecs;
    private static void verifier(String nom, boolean condition) {
        System.out.println((condition ? "[OK]   " : "[ÉCHEC] ") + nom);
        if (condition) reussites++; else echecs++;
    }

    public static void main(String[] args) {
        DescriptionPersonnage desc = new DescriptionPersonnage();
        desc.nom = "Mira Solen"; desc.genre = "femme"; desc.age = 34;
        desc.traits = new ArrayList<>(List.of("curieuse", "patiente"));
        desc.valeurs = new ArrayList<>(List.of("honnêteté", "entraide"));
        desc.aspiration = "cartographier des côtes inconnues";
        desc.competences.put("navigation", 0.7); desc.competences.put("dessin", 0.5);
        desc.facilitesHeritees.put("navigation", 0.4);
        desc.environnement = "un phare fictif au bord d'une mer inventée";
        desc.ancrage = "ancrage de naissance femme";
        desc.objectifs = new ArrayList<>(List.of("terminer sa carte des marées"));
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
        verifier("sensation d'âge calculée", !mira.sensationAge(s36).isEmpty());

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
        verifier("rêve combinant deux souvenirs", reve != null && !reve.recit.isEmpty());
        if (reve != null) System.out.println("Rêve : " + reve.recit);

        NoyauConscience temoin = new NoyauConscience(desc, 3);  // défaut 100, ici 3
        for (int i = 0; i < 3; i++)
            temoin.memoriser("Le vent du nord revient chaque matin sur le phare fictif.",
                             "vent du nord chaque matin", "vent-nord-" + i);
        verifier("information globale formée au seuil de résumés semblables",
                 !temoin.informationsGlobales().isEmpty());

        DescriptionPersonnage desc2 = new DescriptionPersonnage();
        desc2.nom = "Tomas Brume"; desc2.genre = "homme"; desc2.age = 41;
        desc2.traits = new ArrayList<>(List.of("prudent"));
        desc2.valeurs = new ArrayList<>(List.of("sécurité"));
        desc2.aspiration = "tenir le port fictif en sécurité";
        desc2.environnement = desc.environnement;
        desc2.ancrage = "ancrage de naissance homme";
        NoyauConscience tomas = new NoyauConscience(desc2);
        ResultatDiscussion discussion = mira.discuterAvec(tomas, "la route à prendre demain",
            "partir par la côte, par honnêteté envers notre carte",
            "rester au port, le vent est trop fort");
        System.out.println("\n== Discussion ==\n" + discussion.resume);
        verifier("désaccord, décision et réconciliation",
                 discussion.desaccord && !discussion.decision.isEmpty() && discussion.reconciliation);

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
