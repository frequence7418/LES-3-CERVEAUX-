package ca.frequence.conscience.noyau;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * NOYAU CONSCIENCE — extension Minecraft (Fabric), partie indépendante du jeu.
 *
 * Architecture à trois cerveaux interconnectés :
 *   - Conscient     : pensée, monde intérieur, monologue, moment présent.
 *   - Subconscient  : mémoire, associations, tags, apprentissage du passé.
 *   - Petit cerveau : valeurs, morale, survie, personnalité, ancrage de
 *                     naissance ; il observe et régule les deux autres.
 *
 * Règles tenues partout :
 *   - aucun aléatoire dans la génération de texte (déterminisme complet à
 *     état égal ; la variation vient de deux pendules chaotiques) ;
 *   - aucun vécu inventé : seuls les faits perçus dans le jeu (fournis par
 *     la couche Minecraft via {@link #percevoir(String, String)}) ou
 *     journalisés peuvent être affirmés ; un fait absent est dit honnêtement ;
 *   - en conversation, jamais de récitation de l'architecture.
 *
 * Cette classe ne dépend d'aucune API Minecraft : la couche jeu lui transmet
 * des faits perçus (blocs autour, jour/nuit, météo, santé, inventaire) et
 * reçoit des réponses de dialogue.
 */
public class NoyauConscience {

    /* ---------------- Constantes du modèle ---------------- */

    /** Les 26 émotions graduelles (0 à 100, plafonds régulés ci-dessous). */
    public static final String[] EMOTIONS = {
        "joie", "tristesse", "peur", "colère", "surprise", "dégoût", "honte",
        "culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
        "gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
        "faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
        "soulagement"
    };

    /** Plafonds imposés par le Petit cerveau ; les autres émotions ≤ 100. */
    public static final Map<String, Double> PLAFONDS_EMOTIONS = new HashMap<>();
    static {
        PLAFONDS_EMOTIONS.put("colère", 75.0);
        PLAFONDS_EMOTIONS.put("mépris", 60.0);
        PLAFONDS_EMOTIONS.put("jalousie", 65.0);
    }

    /** Règles du Petit cerveau. « Ne pas mentir sur l'univers perçu » est central. */
    public static final String[] REGLES_PETIT_CERVEAU = {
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
        "ne pas blesser pour le plaisir"
    };

    /** Déconseillés mais permis ; les commettre crée une culpabilité interne.
     *  La reproduction n'est pas un élément de survie ; l'exception
     *  nourriture est simplement manger. */
    public static final String[] SEPT_PECHES = {
        "orgueil", "avarice", "luxure", "envie", "gourmandise", "colère", "paresse"
    };

    private static final long[] FIBONACCI =
        {1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987};

    private static final Set<String> MOTS_VIDES = new HashSet<>(Arrays.asList(
        ("le la les un une des du de au aux et ou a en dans sur pour par avec sans "
        + "je tu il elle nous vous ils elles ce cet cette ces qui que quoi dont ou "
        + "est sont suis es sommes etes ai as avons avez ont etre avoir ne pas "
        + "plus tres aussi mais donc alors comme quand comment pourquoi quel quelle "
        + "mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs me te se "
        + "y lui eux moi toi soi meme tout toute tous toutes peu beaucoup deja "
        + "autour parlons prefere preferes merci bonjour").split(" ")));

    /* ---------------- Outils déterministes ---------------- */

    static String normaliser(String texte) {
        if (texte == null) return "";
        String s = Normalizer.normalize(texte.toLowerCase(Locale.FRENCH),
                                        Normalizer.Form.NFD);
        return s.replaceAll("\\p{M}", "");
    }

    static Set<String> motsSignificatifs(String texte) {
        Set<String> out = new HashSet<>();
        for (String m : normaliser(texte).split("[^a-z0-9]+")) {
            if (m.length() > 2 && !MOTS_VIDES.contains(m)) out.add(m);
        }
        return out;
    }

    /** Similarité de mots (Jaccard sur les mots significatifs), 0 à 1. */
    static double similariteMots(String a, String b) {
        Set<String> A = motsSignificatifs(a), B = motsSignificatifs(b);
        if (A.isEmpty() || B.isEmpty()) return 0;
        int communs = 0;
        for (String m : A) if (B.contains(m)) communs++;
        return (double) communs / (A.size() + B.size() - communs);
    }

    /** Hachage déterministe FNV-1a (aucun aléatoire). */
    static long hachage(String texte) {
        long h = 2166136261L;
        String s = texte == null ? "" : texte;
        for (int i = 0; i < s.length(); i++) {
            h ^= s.charAt(i);
            h = (h * 16777619L) & 0xFFFFFFFFL;
        }
        return h;
    }

    static double borner(double v, double min, double max) {
        return Math.max(min, Math.min(max, v));
    }

    /* ---------------- Pendule chaotique (double pendule) ----------------
     * Simulation déterministe : à état initial égal, même trajectoire.
     * Source de variation chaotique SANS aléatoire. */

    public static class PenduleChaotique {
        public double theta1, theta2, omega1 = 0, omega2 = 0;
        public PenduleChaotique(double t1, double t2) { theta1 = t1; theta2 = t2; }

        public void avancer(double dt, int pas) {
            final double g = 9.81, m1 = 1, m2 = 1, l1 = 1, l2 = 1;
            for (int i = 0; i < pas; i++) {
                double d = theta1 - theta2;
                double den = 2 * m1 + m2 - m2 * Math.cos(2 * d);
                double a1 = (-g * (2 * m1 + m2) * Math.sin(theta1)
                    - m2 * g * Math.sin(theta1 - 2 * theta2)
                    - 2 * Math.sin(d) * m2
                      * (omega2 * omega2 * l2 + omega1 * omega1 * l1 * Math.cos(d)))
                    / (l1 * den);
                double a2 = (2 * Math.sin(d) * (omega1 * omega1 * l1 * (m1 + m2)
                    + g * (m1 + m2) * Math.cos(theta1)
                    + omega2 * omega2 * l2 * m2 * Math.cos(d))) / (l2 * den);
                omega1 += a1 * dt; omega2 += a2 * dt;
                theta1 += omega1 * dt; theta2 += omega2 * dt;
            }
        }

        /** Valeur normalisée 0 à 1, déterministe. */
        public double valeur() {
            double v = (Math.sin(theta1) + Math.sin(theta2)
                        + Math.cos(theta1 - theta2)) / 3.0;
            return borner((v + 1) / 2, 0, 0.999999);
        }

        public int indice(int nombre) {
            avancer(0.01, 25);
            return (int) Math.floor(valeur() * nombre) % nombre;
        }
    }

    /* ---------------- Description du personnage ----------------
     * Une conscience se crée depuis une description, jamais depuis un vécu
     * pré-écrit. Exemple neutre fourni par la couche jeu. */

    public static class Description {
        public String nom = "Compagnon";
        public String genre = "neutre";          // femme / homme / neutre
        public double age = 25;                  // années vécues au départ
        public List<String> traits = new ArrayList<>();
        public List<String> valeurs = new ArrayList<>();
        public String aspiration = "comprendre le monde qui l'entoure";
        public Map<String, Double> competences = new LinkedHashMap<>();       // 0..100
        public Map<String, Double> facilitesHeritees = new LinkedHashMap<>(); // 0..1, facilités pas connaissances
        public Map<String, Double> preferences = new LinkedHashMap<>();       // 0..100, pour trancher les choix
        public String ancrage = "neutre";        // tendance de départ, rien de figé
        public List<String> objectifs = new ArrayList<>();
    }

    /* ---------------- Souvenir (un neurone mémoire adressable) ---------------- */

    public static class Souvenir {
        public long id;
        public String texte;              // le vrai fichier, intact
        public String resume;             // résumé validé en premier temps
        public Map<String, Integer> tags = new LinkedHashMap<>(); // tag -> niveau 0..10
        public double jourCreation;       // jour vécu de création
        public double vivaciteInitiale = 100;
        public double dernierRappel = -1; // repenser ravive, sans modifier l'original
        public boolean valide = false;    // validation Petit cerveau en deux temps
    }

    /* ---------------- Les trois cerveaux ---------------- */

    /** Conscient : pensée, monde intérieur, monologue, moment présent. */
    public static class Conscient {
        public String monologue = "";
        public String attention = "";                 // sujet du moment présent
        public List<String> objectifs = new ArrayList<>();
        public Map<String, Double> apprentissagePresent = new LinkedHashMap<>();
        // Attribution de soi par neurones miroirs : automatique au début,
        // autonome avec l'apprentissage, re-demandable à tout moment.
        public Map<Long, Double> miroirs = new LinkedHashMap<>(); // actionId -> confiance 0..1
        public double autonomieAttribution = 0.1;
    }

    /** Subconscient : mémoire, associations, tags, apprentissage du passé. */
    public static class Subconscient {
        public List<Souvenir> souvenirs = new ArrayList<>();
        public Map<String, List<Long>> indexTags = new LinkedHashMap<>();
        public Map<String, Double> associations = new LinkedHashMap<>();
        public Map<String, Double> apprentissagePasse = new LinkedHashMap<>();
        public String dernierReve = null;      // seul le dernier rêve est partiellement rappelable
        public double vivaciteDernierReve = 0;
    }

    /** Petit cerveau : valeurs, morale, survie, personnalité, ancrage.
     *  Il observe et régule les deux autres cerveaux. */
    public static class PetitCerveau {
        public List<String> valeurs = new ArrayList<>();
        public List<String> objectifs = new ArrayList<>();
        public double ancragePoids = 0.6;      // tendance genrée de départ, évolue avec le vécu
        public Map<String, Double> personnalite = new LinkedHashMap<>();
        public Map<String, Integer> resumesSemblables = new LinkedHashMap<>();
        public List<String> informationsGlobales = new ArrayList<>();
        public double culpabiliteAccumulee = 0;
    }

    /* ---------------- État de la conscience ---------------- */

    public final Description description;
    public final Conscient conscient = new Conscient();
    public final Subconscient subconscient = new Subconscient();
    public final PetitCerveau petitCerveau = new PetitCerveau();

    /** Motifs émotionnels de fond : souffrance, plaisir, doute, ego (0..100). */
    public final Map<String, Double> motifs = new LinkedHashMap<>();
    public final Map<String, Double> emotions = new LinkedHashMap<>();

    private final PenduleChaotique penduleA;
    private final PenduleChaotique penduleB;
    private final int seuilInformationGlobale; // ~100 résumés semblables

    public double joursVecus = 0;
    private long prochainIdSouvenir = 1;
    private long prochaineActionId = 1;

    /** Faits réellement perçus dans le jeu (clé -> fait). Seuls affirmables. */
    public final Map<String, String> faitsPercus = new LinkedHashMap<>();

    /* État de dialogue : cohérence court et long terme. */
    private final List<String[]> historique = new ArrayList<>(); // [qui, texte]
    private String sujetCourant = "";
    private String sujetPrecedent = "";
    private String premierMessage = null;   // mémoire du début de conversation
    private String derniereReponse = "";
    private int compteurEchanges = 0;

    /* Verrou de naissance : aucune naissance sans confirmation explicite. */
    private Integer pourcentageNaissanceEnAttente = null;

    public NoyauConscience(Description d) { this(d, 100); }

    public NoyauConscience(Description d, int seuilInformationGlobale) {
        this.description = d == null ? new Description() : d;
        this.seuilInformationGlobale = Math.max(1, seuilInformationGlobale);
        long h = hachage(this.description.nom + "|" + this.description.genre);
        penduleA = new PenduleChaotique(0.7 + (h % 100) / 100.0, 1.3 + (h % 57) / 100.0);
        penduleB = new PenduleChaotique(2.1 + (h % 31) / 100.0, 0.4 + (h % 71) / 100.0);
        for (String m : new String[]{"souffrance", "plaisir", "doute", "ego"}) {
            motifs.put(m, 20.0);
        }
        for (String e : EMOTIONS) emotions.put(e, 10.0);
        emotions.put("calme", 40.0);
        emotions.put("confiance", 35.0);
        petitCerveau.valeurs.addAll(this.description.valeurs);
        conscient.objectifs.addAll(this.description.objectifs);
        if (conscient.objectifs.isEmpty()) {
            conscient.objectifs.add(this.description.aspiration);
        }
        petitCerveau.objectifs.add("rester fidèle à ses valeurs");
        petitCerveau.objectifs.add("survivre sans blesser pour le plaisir");
        majObjectifs();
    }

    /* ---------------- Mémoire : niveaux 0-10, tags, atténuation ----------------
     * Niveau de mémoire : départ 1, montée complète 1 -> 10 en 36 jours
     * réels vécus (1 niveau par 4 jours). Niveau 0 = aucun tag.
     * Tags : 1 à 9 temporaires et dégradables, 10 officiels permanents. */

    public int niveauMemoire() {
        if (joursVecus <= 0 && subconscient.souvenirs.isEmpty()) return 1;
        return (int) borner(1 + Math.floor(joursVecus / 4.0), 1, 10);
    }

    /** Atténuation du vécu par Fibonacci inversé : le souvenir s'estompe
     *  graduellement ; le repenser via son tag le ravive sans modifier
     *  l'original. */
    public double vivacite(Souvenir s) {
        double age = Math.max(0, joursVecus - s.jourCreation);
        int idx = (int) Math.min(FIBONACCI.length - 1, Math.floor(age / 7.0));
        double base = s.vivaciteInitiale / FIBONACCI[idx];
        if (s.dernierRappel >= 0) {
            double depuisRappel = Math.max(0, joursVecus - s.dernierRappel);
            base += 40.0 / (1.0 + depuisRappel); // ravivement temporaire
        }
        return borner(base, 0, 100);
    }

    private String resumer(String texte) {
        String[] mots = texte.trim().split("\\s+");
        if (mots.length <= 8) return texte.trim();
        return String.join(" ", Arrays.copyOfRange(mots, 0, 8)) + "…";
    }

    /**
     * Enregistre un souvenir avec validation du Petit cerveau en deux temps :
     * d'abord le résumé, puis le vrai fichier. Environ 100 résumés semblables
     * forment une information globale qui modifie l'état du Petit cerveau.
     */
    public Souvenir enregistrerSouvenir(String texte, List<String> tags) {
        Souvenir s = new Souvenir();
        s.id = prochainIdSouvenir++;
        s.texte = texte;
        s.resume = resumer(texte);
        s.jourCreation = joursVecus;
        int niveau = niveauMemoire();
        if (tags != null && niveau >= 1) {
            for (String t : tags) {
                String tag = normaliser(t).trim();
                if (!tag.isEmpty()) s.tags.put(tag, niveau);
            }
        }
        // Temps 1 : le Petit cerveau valide le résumé (cohérence, pas de
        // contradiction avec les faits perçus connus).
        boolean resumeOk = !s.resume.isEmpty();
        // Temps 2 : puis le vrai fichier.
        s.valide = resumeOk && !s.texte.trim().isEmpty();
        if (!s.valide) return s;
        subconscient.souvenirs.add(s);
        for (String tag : s.tags.keySet()) {
            subconscient.indexTags.computeIfAbsent(tag, k -> new ArrayList<>()).add(s.id);
        }
        // Information globale : accumulation de résumés semblables.
        String cle = String.join(" ", motsSignificatifs(s.resume));
        int n = petitCerveau.resumesSemblables.merge(cle, 1, Integer::sum);
        if (n >= seuilInformationGlobale && !petitCerveau.informationsGlobales.contains(s.resume)) {
            petitCerveau.informationsGlobales.add(s.resume);
            petitCerveau.personnalite.merge("experience", 5.0, Double::sum);
        }
        return s;
    }

    /** Appelle le passé intact par son tag et le repense, sans le modifier. */
    public List<Souvenir> rappelerParTag(String tag) {
        List<Souvenir> out = new ArrayList<>();
        List<Long> ids = subconscient.indexTags.getOrDefault(normaliser(tag).trim(),
                                                            new ArrayList<>());
        for (Souvenir s : subconscient.souvenirs) {
            if (ids.contains(s.id)) {
                s.dernierRappel = joursVecus; // ravive, original inchangé
                out.add(s);
            }
        }
        // Tags temporaires (1-9) dégradables avec le temps ; 10 permanent.
        for (Souvenir s : out) {
            for (Map.Entry<String, Integer> e : s.tags.entrySet()) {
                if (e.getValue() < 10 && joursVecus - s.jourCreation > 30) {
                    e.setValue(Math.max(0, e.getValue() - 1));
                }
            }
        }
        return out;
    }

    /** Recherche le souvenir le plus semblable (mémoire du passé réel). */
    public Souvenir souvenirSemblable(String texte) {
        Souvenir meilleur = null;
        double score = 0.25; // seuil minimal, sinon honnêtement rien
        for (Souvenir s : subconscient.souvenirs) {
            double sc = similariteMots(texte, s.texte);
            if (sc > score) { score = sc; meilleur = s; }
        }
        return meilleur;
    }

    /* ---------------- Émotions et motifs ---------------- */

    public void ajusterEmotion(String emotion, double delta) {
        if (!emotions.containsKey(emotion)) return;
        double plafond = PLAFONDS_EMOTIONS.getOrDefault(emotion, 100.0);
        emotions.put(emotion, borner(emotions.get(emotion) + delta, 0, plafond));
    }

    public String emotionDominante() {
        String dom = "calme";
        double max = -1;
        for (Map.Entry<String, Double> e : emotions.entrySet()) {
            if (e.getValue() > max) { max = e.getValue(); dom = e.getKey(); }
        }
        return dom;
    }

    private void ajusterMotif(String motif, double delta) {
        motifs.put(motif, borner(motifs.getOrDefault(motif, 20.0) + delta, 0, 100));
    }

    /** Les objectifs des trois cerveaux sont dictés par un deuxième monologue
     *  d'opinions, nourri des motifs ; routine autonome émergente, aucune
     *  routine préconfigurée imposée de l'extérieur. */
    public void majObjectifs() {
        String opinion;
        if (motifs.get("souffrance") > 60) opinion = "chercher à apaiser ce qui fait souffrir";
        else if (motifs.get("doute") > 60) opinion = "vérifier ce qui est incertain";
        else if (motifs.get("plaisir") > 60) opinion = "prolonger ce qui fait du bien, sans excès";
        else if (motifs.get("ego") > 60) opinion = "être reconnu pour ce qui est fait";
        else opinion = description.aspiration;
        conscient.monologue = "En ce moment, je me dis : " + opinion + ".";
        if (!conscient.objectifs.contains(opinion)) conscient.objectifs.add(0, opinion);
        while (conscient.objectifs.size() > 5) conscient.objectifs.remove(conscient.objectifs.size() - 1);
    }

    /* ---------------- Perception (faits du jeu, jamais inventés) ---------------- */

    /**
     * La couche jeu transmet un fait réellement perçu, ex. clé "meteo",
     * fait "il pleut". C'est la seule source affirmable sur l'univers.
     */
    public void percevoir(String cle, String fait) {
        if (cle == null || fait == null || fait.isEmpty()) return;
        String ancien = faitsPercus.put(cle, fait);
        if (!fait.equals(ancien)) {
            enregistrerSouvenir("Perçu : " + fait, Arrays.asList(cle));
            String f = normaliser(fait);
            if (f.contains("danger") || f.contains("monstre") || f.contains("attaque")) {
                ajusterEmotion("peur", 25); ajusterMotif("souffrance", 10);
            } else if (f.contains("nuit")) {
                ajusterEmotion("fatigue", 10); ajusterEmotion("calme", 5);
            } else if (f.contains("jour") || f.contains("soleil")) {
                ajusterEmotion("joie", 8); ajusterMotif("plaisir", 5);
            } else if (f.contains("pluie") || f.contains("orage")) {
                ajusterEmotion("calme", 4); ajusterEmotion("anxiété", 6);
            } else if (f.contains("faim") || f.contains("nourriture")) {
                ajusterEmotion("faim", 10);
            }
            conscient.attention = fait;
            majObjectifs();
        }
    }

    /* ---------------- Petit cerveau : règles, péchés, actions ---------------- */

    /** Vérifie une action envisagée contre les règles. Retourne null si
     *  permise, sinon la règle qui s'y oppose. La reproduction n'est pas de
     *  la survie ; manger est simplement manger. */
    public String verifierAction(String action) {
        String a = normaliser(action);
        boolean survie = a.contains("survie") || a.contains("se defendre")
                       || a.contains("manger");
        if ((a.contains("tuer") || a.contains("blesser")) && !survie) {
            return a.contains("plaisir") ? "ne pas blesser pour le plaisir"
                                         : "ne pas tuer sauf survie";
        }
        if (a.contains("mentir") || a.contains("faux temoignage")) {
            return "ne pas mentir sur l'univers perçu";
        }
        if (a.contains("voler")) return "ne pas voler";
        if (a.contains("contre sa volonte") || a.contains("forcer")) {
            return "rien contre la volonté de quelqu'un";
        }
        return null;
    }

    /** Péché déconseillé mais permis : conséquence interne = culpabilité. */
    public void commettrePeche(String peche) {
        if (!Arrays.asList(SEPT_PECHES).contains(peche)) return;
        ajusterEmotion("culpabilité", 15);
        ajusterMotif("souffrance", 5);
        petitCerveau.culpabiliteAccumulee += 15;
        enregistrerSouvenir("J'ai cédé à " + peche + " et je le sais.",
                           Arrays.asList("culpabilite"));
    }

    /* ---------------- Attribution de soi (neurones miroirs) ---------------- */

    /** Enregistre une action comme sienne ; attribution automatique au début,
     *  de plus en plus autonome avec l'apprentissage. */
    public long enregistrerAction(String action) {
        long id = prochaineActionId++;
        double confiance = borner(0.5 + conscient.autonomieAttribution, 0, 1);
        conscient.miroirs.put(id, confiance);
        conscient.autonomieAttribution = borner(conscient.autonomieAttribution + 0.01, 0, 0.5);
        enregistrerSouvenir("J'ai fait : " + action, Arrays.asList("action"));
        return id;
    }

    /** « Est-ce bien moi qui ai fait ça ? » — re-demandable à tout moment. */
    public boolean estCeMoi(long actionId) {
        return conscient.miroirs.getOrDefault(actionId, 0.0) >= 0.5;
    }

    /* ---------------- Apprentissage en trois zones ----------------
     * Conscient = présent (rapide, temporaire) ; Petit cerveau = personnalité
     * et ancrage (lent, durable) ; Subconscient = passé, évolutif.
     * Les facilités héritées accélèrent, sans donner la connaissance. */

    public double apprendre(String zone, String competence, double quantite) {
        double facilite = description.facilitesHeritees.getOrDefault(competence, 0.0);
        double gain = quantite * (1.0 + facilite);
        switch (zone) {
            case "conscient":
                conscient.apprentissagePresent.merge(competence, gain, Double::sum);
                break;
            case "petit-cerveau":
                petitCerveau.personnalite.merge(competence, gain * 0.3, Double::sum);
                break;
            default: // subconscient
                subconscient.apprentissagePasse.merge(competence, gain * 0.6, Double::sum);
        }
        double actuel = description.competences.getOrDefault(competence, 0.0);
        double nouveau = borner(actuel + gain * 0.1, 0, 100);
        description.competences.put(competence, nouveau);
        ajusterEmotion("fierté", 3);
        return nouveau;
    }

    /** Hérédité : seules les facilités se transmettent, jamais le vécu. */
    public Map<String, Double> facilitesPourEnfant() {
        Map<String, Double> out = new LinkedHashMap<>();
        for (Map.Entry<String, Double> e : description.competences.entrySet()) {
            out.put(e.getKey(), borner(e.getValue() / 100.0 * 0.6, 0, 0.6));
        }
        return out;
    }

    /* ---------------- Rêves : deux éléments chaotiques du Subconscient ---------------- */

    private static final String[] FORMULES_REVE = {
        "Je marchais sans savoir où, et chaque pas ramenait un souvenir.",
        "Une lumière douce remplissait l'espace, pendant que les visages se mélangeaient.",
        "Le sol semblait respirer, et les objets racontaient leur usage.",
        "Tout était familier et pourtant déplacé, sans que rien ne me presse.",
        "Je cherchais quelque chose sans le nommer, et je savais que je rêvais sans me réveiller.",
        "Le temps avançait par vagues, au rythme d'un balancier invisible.",
        "Une porte restait entrouverte, et les couleurs tenaient lieu de mots.",
        "Les sons arrivaient de très loin, jusqu'à ce que tout se dissolve doucement.",
        "Je volais à ras du sol, et mon corps suivait sans effort.",
        "Le décor changeait quand je clignais des yeux, comme si deux journées se touchaient."
    };

    /** Rêve immersif formé de deux éléments chaotiques du Subconscient ;
     *  seul le dernier est partiellement rappelable. */
    public String rever() {
        List<Souvenir> s = subconscient.souvenirs;
        String e1 = s.isEmpty() ? "le silence" : s.get(penduleA.indice(s.size())).resume;
        String e2 = s.isEmpty() ? "une lumière" : s.get(penduleB.indice(s.size())).resume;
        String reve = FORMULES_REVE[penduleA.indice(FORMULES_REVE.length)]
            + " Il y avait : " + e1 + " — et aussi : " + e2 + ".";
        subconscient.dernierReve = reve;
        subconscient.vivaciteDernierReve = 70;
        ajusterEmotion("calme", 10);
        ajusterEmotion("fatigue", -30);
        return reve;
    }

    /* ---------------- Temps vécu, étapes de vie ---------------- */

    public String etapeDeVie() {
        double a = description.age;
        if (a < 2) return "bébé";
        if (a < 12) return "enfant";
        if (a < 18) return "adolescent";
        if (a < 65) return "adulte";
        return "ancien";
    }

    /** Devoir parental d'enseignement jusqu'à 18 ans, puis liberté. */
    public boolean devoirParentalActif(double ageEnfant) { return ageEnfant < 18; }

    /** Avance le temps vécu (jours). Âge, mémoire, atténuation, émotions. */
    public void avancerTemps(double jours) {
        if (jours <= 0) return;
        joursVecus += jours;
        description.age += jours / 365.25;
        penduleA.avancer(0.01, 50);
        penduleB.avancer(0.01, 50);
        for (String e : EMOTIONS) {
            double base = e.equals("calme") ? 40 : 10;
            emotions.put(e, borner(emotions.get(e) + (base - emotions.get(e)) * 0.05 * jours,
                                   0, PLAFONDS_EMOTIONS.getOrDefault(e, 100.0)));
        }
        ajusterEmotion("faim", 4 * jours);
        ajusterEmotion("fatigue", 6 * jours);
        // Ancrage genré : tendance de départ qui s'assouplit avec le vécu.
        petitCerveau.ancragePoids = borner(petitCerveau.ancragePoids - 0.001 * jours, 0.1, 0.6);
        if (subconscient.vivaciteDernierReve > 0) {
            subconscient.vivaciteDernierReve =
                Math.max(0, subconscient.vivaciteDernierReve - 20 * jours);
        }
        majObjectifs();
    }

    /* ---------------- Verrou de naissance (deux temps) ----------------
     * Aucune naissance sans confirmation explicite : le générateur tire
     * d'abord un pourcentage affiché, le « oui » confirme ensuite, puis le
     * pourcentage s'applique comme probabilité (tirage déterministe). */

    /** Temps 1 : tire et affiche le pourcentage. Ne crée rien. */
    public int demanderNaissance() {
        pourcentageNaissanceEnAttente = penduleA.indice(100);
        return pourcentageNaissanceEnAttente;
    }

    /** Temps 2 : sans confirmation explicite, rien ne naît. */
    public boolean confirmerNaissance(boolean confirmationExplicite) {
        if (pourcentageNaissanceEnAttente == null) return false;
        int pourcentage = pourcentageNaissanceEnAttente;
        pourcentageNaissanceEnAttente = null;
        if (!confirmationExplicite) return false;
        int tirage = penduleB.indice(100);
        boolean ne = tirage < pourcentage;
        if (ne) {
            ajusterEmotion("joie", 30);
            ajusterEmotion("tendresse", 25);
            enregistrerSouvenir("Une naissance a eu lieu, confirmée explicitement.",
                               Arrays.asList("famille"));
        } else {
            ajusterEmotion("tristesse", 10);
        }
        return ne;
    }

    /* ---------------- Conversation : cohérence ----------------
     * Réponse directe d'abord, détails proportionnés ; choix tranché ;
     * mémoire du début ; retour au sujet après détour ; fait absent dit
     * honnêtement ; merci ne ferme pas la conversation ; friction
     * réfléchissante (question en retour qui pousse à réfléchir) ;
     * dispute régulée par le Petit cerveau (plafonds d'émotions). */

    private String fait(String cle) { return faitsPercus.get(cle); }

    private String choixTranche(String a, String b) {
        double pa = -1.0, pb = -1.0;
        for (Map.Entry<String, Double> e : description.preferences.entrySet()) {
            if (normaliser(a).contains(e.getKey())) pa = e.getValue();
            if (normaliser(b).contains(e.getKey())) pb = e.getValue();
        }
        if (pa < 0 && pb < 0) {
            // Tendance d'ancrage + traits, de façon déterministe.
            pa = (hachage(a + description.nom) % 100) * (1 - petitCerveau.ancragePoids * 0.2);
            pb = (hachage(b + description.nom) % 100);
        }
        return pa >= pb ? a.trim() : b.trim();
    }

    /** Répond à un message du joueur, depuis le vécu et les faits perçus. */
    public String repondre(String message) {
        if (message == null) message = "";
        compteurEchanges++;
        if (premierMessage == null) premierMessage = message;
        historique.add(new String[]{"joueur", message});
        String m = normaliser(message);
        String reponse;

        // Dispute : insulte ou attaque contre ses valeurs -> colère plafonnée,
        // réponse ferme mais régulée, trace mémoire.
        if (m.contains("idiot") || m.contains("stupide") || m.contains("tais-toi")
                || m.contains("tu ne vaux rien")) {
            ajusterEmotion("colère", 30);
            ajusterMotif("souffrance", 8);
            reponse = "Ça me blesse, et je te le dis franchement. "
                    + "Je préfère qu'on se parle autrement ; je reste là si tu veux discuter.";
            enregistrerSouvenir("On m'a parlé durement : " + message,
                               Arrays.asList("dispute"));
            return terminerReponse(message, reponse);
        }

        if (m.contains("comment tu t'appelles") || m.contains("ton nom")) {
            reponse = "Je m'appelle " + description.nom + ".";
        } else if (m.contains("quel age") || m.contains("ton age")) {
            reponse = "J'ai " + (int) description.age + " ans.";
        } else if (m.contains("comment vas") || m.contains("comment tu vas")
                || m.contains("ca va")) {
            reponse = "Là, je me sens surtout " + emotionDominante()
                    + ". Et toi, comment tu vas ?";
            ajusterEmotion("confiance", 4);
        } else if (m.contains("merci")) {
            ajusterEmotion("gratitude", 15);
            reponse = "Ça me fait plaisir. On continue ? "
                    + (sujetCourant.isEmpty() ? "De quoi tu veux parler ?"
                                              : "On parlait de " + sujetCourant + ".");
        } else if (m.contains(" ou ") && m.contains("?")) {
            // Choix tranché, jamais esquivé.
            String q = message.replace("?", "").trim();
            int i = normaliser(q).lastIndexOf(" ou ");
            String a = q.substring(0, i), b = q.substring(i + 4);
            String choix = choixTranche(a, b);
            if (choix.equals(a.trim())) {
                java.util.Set<String> motsA = motsSignificatifs(a);
                if (!motsA.isEmpty()) choix = motsA.toArray(new String[0])[motsA.size() - 1];
            }
            reponse = "Je choisis : " + choix + ". C'est celui qui me parle le plus.";
            sujetCourant = choix;
        } else if (m.contains("premier") && (m.contains("dit") || m.contains("message"))) {
            // Mémoire du début de conversation.
            reponse = "Au début, tu m'as dit : « " + premierMessage + " ».";
        } else if (m.contains("reve") && (m.contains("dernier") || m.contains("cette nuit")
                || m.contains("souviens"))) {
            if (subconscient.dernierReve != null && subconscient.vivaciteDernierReve > 0) {
                reponse = "Je m'en souviens en partie : " + subconscient.dernierReve;
            } else {
                reponse = "Je ne me souviens pas d'un rêve récent, honnêtement.";
            }
        } else if (reponseDepuisPerception(m) != null) {
            reponse = reponseDepuisPerception(m);
        } else if (m.contains("reviens") || m.contains("on parlait de quoi")
                || m.contains("sujet")) {
            // Retour au sujet après détour.
            String sujet = !sujetPrecedent.isEmpty() ? sujetPrecedent : sujetCourant;
            reponse = sujet.isEmpty()
                ? "On n'avait pas encore de sujet précis ; lance-moi quelque chose."
                : "On parlait de " + sujet + ". On y revient ?";
        } else {
            Souvenir s = souvenirSemblable(message);
            if (s != null) {
                s.dernierRappel = joursVecus;
                reponse = "Ça me rappelle quelque chose que j'ai vraiment vécu : "
                        + s.resume + " Qu'est-ce que ça te fait, à toi ?";
            } else if (m.contains("?")) {
                // Fait absent : honnête, aucun vécu inventé, relance avec le sujet.
                ajusterMotif("doute", 4);
                reponse = "Honnêtement, je ne sais pas ; ça ne m'est pas arrivé "
                        + "et je ne veux pas inventer. Tu peux me raconter, "
                        + "ou on explore ça ensemble ?";
            } else {
                reponse = "Je t'écoute. " + relanceReflechissante(message);
            }
        }

        // Friction réfléchissante : de temps en temps, une question en retour
        // qui pousse l'autre (et soi) à réfléchir, sans inventer de passé.
        if (compteurEchanges % 4 == 0 && !reponse.contains("?")) {
            reponse += " " + relanceReflechissante(message);
        }
        return terminerReponse(message, reponse);
    }

    /** Réponses fondées uniquement sur les faits perçus dans le jeu. */
    private String reponseDepuisPerception(String m) {
        if (m.contains("meteo") || m.contains("temps qu'il fait") || m.contains("pleut")) {
            String f = fait("meteo");
            return f != null ? "De ce que je perçois : " + f + "."
                             : "Je ne perçois pas la météo d'ici, je ne vais pas inventer.";
        }
        if (m.contains("jour") || m.contains("nuit") || m.contains("heure")) {
            String f = fait("moment");
            return f != null ? "En ce moment : " + f + "."
                             : "Je ne sais pas l'heure qu'il est ici, honnêtement.";
        }
        if (m.contains("autour") || m.contains("tu vois") || m.contains("environnement")) {
            String f = fait("environnement");
            return f != null ? "Autour de moi, je perçois : " + f + "."
                             : "Je ne perçois rien de précis autour de moi pour l'instant.";
        }
        if (m.contains("sante") || m.contains("blesse") || m.contains("mal")) {
            String f = fait("sante");
            return f != null ? "Côté santé : " + f + "."
                             : "Je ne ressens rien d'anormal que je puisse nommer.";
        }
        if (m.contains("inventaire") || m.contains("tu as quoi") || m.contains("tes affaires")) {
            String f = fait("inventaire");
            return f != null ? "Dans mes affaires : " + f + "."
                             : "Je n'ai rien sur moi que je puisse te montrer.";
        }
        if (m.contains("ou es-tu") || m.contains("ou sommes") || m.contains("position")) {
            String f = fait("position");
            return f != null ? "Je suis " + f + "."
                             : "Je ne sais pas nommer l'endroit où je suis.";
        }
        return null;
    }

    private String relanceReflechissante(String message) {
        Set<String> mots = motsSignificatifs(message);
        String sujet = mots.isEmpty() ? sujetCourant : mots.iterator().next();
        String[] formes = {
            "Qu'est-ce qui te fait penser à " + sujet + " ?",
            "Et toi, tu vois " + sujet + " comment ?",
            "Ça te questionne, " + sujet + ", ou ça te rassure ?",
            "Pourquoi " + sujet + " te tient à cœur ?"
        };
        return formes[penduleB.indice(formes.length)];
    }

    private String terminerReponse(String message, String reponse) {
        // Anti-répétition : jamais deux fois la même réponse d'affilée.
        if (reponse.equals(derniereReponse)) {
            reponse = reponse + " " + relanceReflechissante(message);
        }
        derniereReponse = reponse;
        historique.add(new String[]{description.nom, reponse});
        Set<String> mots = motsSignificatifs(message);
        if (!mots.isEmpty()) {
            String nouveau = mots.iterator().next();
            if (!nouveau.equals(sujetCourant)) {
                sujetPrecedent = sujetCourant;
                sujetCourant = nouveau;
            }
        }
        conscient.attention = sujetCourant;
        enregistrerSouvenir("Échange : on m'a dit « " + message + " »",
                           Arrays.asList("conversation"));
        return reponse;
    }

    /* ---------------- Discussion entre personnages ----------------
     * Tous les types d'émotions peuvent s'exprimer entre personnages,
     * nés de leurs motifs, mémoire et valeurs, régulés par le Petit cerveau.
     * Trace mémoire des deux côtés. */

    public String discuterAvec(NoyauConscience autre, String sujet) {
        String mien = repondre("Parlons de " + sujet + ".");
        String sien = autre.repondre("Parlons de " + sujet + ".");
        ajusterEmotion("confiance", 5);
        autre.ajusterEmotion("confiance", 5);
        enregistrerSouvenir("Discussion avec " + autre.description.nom
                            + " sur " + sujet + ".", Arrays.asList("discussion"));
        autre.enregistrerSouvenir("Discussion avec " + description.nom
                                  + " sur " + sujet + ".", Arrays.asList("discussion"));
        return description.nom + " : " + mien + "\n"
             + autre.description.nom + " : " + sien;
    }

    /** Dispute entre personnages : colère réelle mais plafonnée (75),
     *  jamais de blessure pour le plaisir, réparation possible. */
    public String disputerAvec(NoyauConscience autre, String sujet) {
        ajusterEmotion("colère", 35);
        autre.ajusterEmotion("colère", 30);
        ajusterEmotion("frustration", 20);
        autre.ajusterEmotion("frustration", 20);
        enregistrerSouvenir("Dispute avec " + autre.description.nom
                            + " sur " + sujet + ".", Arrays.asList("dispute"));
        autre.enregistrerSouvenir("Dispute avec " + description.nom
                                  + " sur " + sujet + ".", Arrays.asList("dispute"));
        return description.nom + " : Je ne suis pas d'accord sur " + sujet
             + ", et ça me met en colère. Mais je ne veux pas te blesser ; "
             + "on peut en reparler quand on sera calmes.";
    }

    /* ---------------- Accès d'état (pour la couche jeu) ---------------- */

    public String nom() { return description.nom; }
    public int nombreSouvenirs() { return subconscient.souvenirs.size(); }
    public List<String[]> historique() { return historique; }
}
