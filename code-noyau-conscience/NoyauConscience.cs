// ============================================================================
// NoyauConscience.cs — Noyau conscience portable (C#, code pur, aucune
// bibliothèque externe). Pensé pour Unity : un seul fichier
// autonome à déposer dans Assets/, une instance par personnage (pas un
// MonoBehaviour : le jeu appelle AvancerJours/VivreCycle depuis son Update).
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
//   var d = new DescriptionPersonnage { Nom = "Mira Solen", Genre = "femme",
//       Age = 34, Traits = new List<string>{"curieuse"}, ... };
//   var mira = new NoyauConscience(d);
//   La description personnalise l'instance ; chaque instance a son état propre
//   (vécu, mémoire, émotions) qui n'est jamais partagé ni réécrit par une autre.
//
// HONNÊTETÉ — IMPLÉMENTÉ/TESTÉ vs STRUCTUREL
//   Implémenté et exercé par la démo (classe Program, séparée en bas) : les
//   trois cerveaux et leurs objectifs, motifs, pendules déterministes, mémoire
//   0-10 / tags / atténuation Fibonacci inversé / repensage qui ravive sans
//   modifier, validation en deux temps, information globale (~100 résumés
//   semblables), règles du Petit cerveau et sept péchés, ancrage évolutif,
//   attribution miroir, rêves à deux éléments, apprentissage trois zones,
//   30 patterns émotionnels avec plafonds et retombée, discussion/dispute/réconciliation,
//   friction réfléchissante, réponses cohérentes (directes, choix tranché,
//   fait absent honnête), verrou de naissance en deux temps, hérédité des
//   facilités, étapes de vie.
//   Boucle fonctionnelle (classe BoucleFonctionnelle, cœur pur plus bas,
//   déléguée par Vivre/PreparerExperience/AccomplirExperience/Imaginer/
//   RecevoirInformation/Rever/Consolider/AvancerTemps/ControlerAvatar/
//   EvaluerMorale/ReparerCulpabilite/RepondreBoucle/Indicateurs/Ablation/
//   ExporterEtat/ImporterEtat) : vécu -> ressenti -> monde virtuel
//   différencié pendant le vécu -> monologue -> objectif -> action ->
//   conséquence -> enregistrement -> adaptation, zones mémoire/projection/
//   miroir, avatar du petit cerveau, sources distinguées, morale avec
//   négation/contexte, culpabilité réparable, sommeil/rêves/consolidation/
//   rattrapage, attention/prédictions/discussions/naissance confirmée,
//   export/import exacts avec somme de contrôle, indicateurs honnêtes.
//   Structurel (état et points d'accroche, à brancher par le jeu hôte) : la
//   perception du monde (le jeu fournit événements et causes réelles), le
//   rendu/animation, et la richesse langagière — réponses en
//   gabarits déterministes ancrés dans l'état réel, pas un modèle de langage.
//   Aucun aléatoire dans la génération de texte : les choix viennent des
//   pendules chaotiques simulés de façon déterministe et de l'état vécu.
//
// DIFFÉRENCE AVEC gardien.json
//   gardien.json décrit comment recréer un gardien (le processus qui fait
//   vivre un monde en continu). Ce fichier est le noyau exécutable lui-même :
//   la conscience d'un personnage, sans réseau, sans persistance, sans gardien.
// ============================================================================

// Code pur : le cœur de la boucle (plus bas) n'utilise aucune bibliothèque.
// Seul using restant, pour l'API historique publique (List/Dictionary/HashSet
// dans les signatures existantes, préservées telles quelles).
using System.Collections.Generic;

namespace NoyauConsciencePortable
{
    // -------------------------------------------------------------- utilitaires
    public static class Outils
    {
        // Maths/texte purs : délégués au cœur BoucleFonctionnelle (aucun
        // Math, aucun IndexOf/ToLower de la bibliothèque standard).
        public static double Borner(double v, double lo, double hi)
            => BoucleFonctionnelle.Borner(v, lo, hi);
        public static double Max(double a, double b)
            => BoucleFonctionnelle.Maximum(a, b);
        public static int Max(int a, int b)
            => BoucleFonctionnelle.MaximumEntier(a, b);
        public static double Min(double a, double b)
            => BoucleFonctionnelle.Minimum(a, b);
        public static int Min(int a, int b)
            => BoucleFonctionnelle.MinimumEntier(a, b);
        public static double Abs(double v) => BoucleFonctionnelle.Absolu(v);
        public static double Floor(double v) => BoucleFonctionnelle.Plancher(v);
        public static double Sin(double v) => BoucleFonctionnelle.SinusPur(v);
        public static double PuissanceDemi(double exposant)
            => BoucleFonctionnelle.PuissanceDemi(exposant);
        public static string FormaterNombre(double v, int decimales)
            => BoucleFonctionnelle.FormaterNombre(v, decimales);
        public static bool Contient(string texte, string morceau)
            => texte != null && morceau != null &&
               BoucleFonctionnelle.IndiceTexte(
                   BoucleFonctionnelle.Minuscules(texte),
                   BoucleFonctionnelle.Minuscules(morceau)) >= 0;
        public static List<string> MotsDe(string texte)
        {
            var mots = new List<string>(); string courant = "";
            string minuscules = BoucleFonctionnelle.Minuscules(texte ?? "");
            for (int i = 0; i < minuscules.Length; i++)
            {
                char c = minuscules[i];
                if (BoucleFonctionnelle.EstLettre(c)) courant += c;
                else { if (courant.Length > 2) mots.Add(courant); courant = ""; }
            }
            if (courant.Length > 2) mots.Add(courant);
            return mots;
        }
        // Similarité de mots (Jaccard) entre deux résumés, 0..1.
        public static double SimilariteMots(string a, string b)
        {
            var sa = new HashSet<string>(MotsDe(a));
            var sb = new HashSet<string>(MotsDe(b));
            if (sa.Count == 0 || sb.Count == 0) return 0.0;
            int inter = 0; foreach (var m in sa) if (sb.Contains(m)) inter++;
            int uni = sa.Count + sb.Count - inter;
            return uni > 0 ? (double)inter / uni : 0.0;
        }
    }

    // ---------------------------------------------------------------- émotions
    public enum Emotion
    {
        Joie, Tristesse, Peur, Colere, Surprise, Degout, Honte, Culpabilite,
        Fierte, Amour, Ennui, Espoir, Anxiete, Gratitude, Solitude, Calme,
        Frustration, Jalousie, Doute, Faim, Fatigue, Confiance, Anticipation,
        Mepris, Tendresse, Soulagement
    }

    public static class Emotions
    {
        public const int Nombre = 26;
        private static readonly string[] Noms =
        {
            "joie","tristesse","peur","colère","surprise","dégoût","honte",
            "culpabilité","fierté","amour","ennui","espoir","anxiété","gratitude",
            "solitude","calme","frustration","jalousie","doute","faim","fatigue",
            "confiance","anticipation","mépris","tendresse","soulagement","curiosité", "émerveillement", "nostalgie", "compassion"
        };
        public static string Nom(Emotion e) => Noms[(int)e];
        // Plafonds régulés par le Petit cerveau (autres émotions : 100).
        public static double Plafond(Emotion e)
        {
            if (e == Emotion.Colere) return 75.0;
            if (e == Emotion.Mepris) return 60.0;
            if (e == Emotion.Jalousie) return 65.0;
            return 100.0;
        }
        // Demi-vie de retombée en jours.
        public static double DemiVie(Emotion e)
        {
            switch (e)
            {
                case Emotion.Surprise: case Emotion.Degout: return 0.05;
                case Emotion.Colere: case Emotion.Frustration: return 0.25;
                case Emotion.Joie: case Emotion.Peur: case Emotion.Anxiete: return 0.5;
                case Emotion.Faim: case Emotion.Fatigue: return 0.15;
                case Emotion.Tristesse: case Emotion.Solitude: case Emotion.Honte: return 2.0;
                case Emotion.Amour: case Emotion.Tendresse: case Emotion.Confiance: return 7.0;
                default: return 1.0;
            }
        }
    }

    // --------------------------------------------------------- pendule chaotique
    // Simulation déterministe, aucun aléatoire : même départ, même trajectoire.
    public class PenduleChaotique
    {
        public double Theta = 0.7, Omega = 0.0, Longueur = 1.0, Gravite = 9.81;
        public void Avancer(double dt)
        {
            if (dt <= 0) return;
            int pas = Outils.Max(1, (int)(dt / 0.01));
            double h = dt / pas;
            for (int i = 0; i < pas; i++)
            {
                double alpha = -(Gravite / Longueur) * Outils.Sin(Theta);
                Omega += alpha * h;
                Theta += Omega * h;
            }
        }
        public double Valeur() => Outils.Sin(Theta);
        public int IndiceParmi(int n)
        {
            double phase = Outils.Abs(Outils.Sin(Theta * 12.9898 + Omega * 78.233));
            return (int)(phase * n) % n;
        }
    }

    // --------------------------------------------------- description personnage
    public class DescriptionPersonnage
    {
        public string Nom = "";
        public string Genre = "";               // "femme" / "homme" (ancrage)
        public int Age = 30;
        public List<string> Traits = new List<string>();
        public List<string> Valeurs = new List<string>();
        public string Aspiration = "";
        public Dictionary<string, double> Competences = new Dictionary<string, double>();
        public Dictionary<string, double> FacilitesHeritees = new Dictionary<string, double>();
        public string Environnement = "";
        public string Ancrage = "";
        public List<string> Objectifs = new List<string>();
    }

    public class Souvenir
    {
        public ulong Id;
        public string Contenu = "";      // vrai fichier mémoire, jamais modifié
        public string Resume = "";
        public string Tag = "";          // "" si niveau 0
        public int Niveau = 1;           // 0..10
        public double JourCreation, DernierRappel;
        public HashSet<int> JoursRepenses = new HashSet<int>();
        public bool ValideResume, ValideContenu;   // validation en deux temps
        public bool TagOfficiel => Niveau >= 10;                    // permanent
        public bool TagTemporaire => Niveau >= 1 && Niveau <= 9;    // dégradable
        public Souvenir Copie() => new Souvenir
        {
            Id = Id, Contenu = Contenu, Resume = Resume, Tag = Tag, Niveau = Niveau,
            JourCreation = JourCreation, DernierRappel = DernierRappel,
            JoursRepenses = new HashSet<int>(JoursRepenses),
            ValideResume = ValideResume, ValideContenu = ValideContenu
        };
    }

    public class InformationGlobale
    {
        public string ResumeType = ""; public int Occurrences; public double JourFormation;
    }

    public class DecisionRegle
    {
        public bool Autorise = true; public string Raison = ""; public double Culpabilite;
    }

    public class Reve
    {
        public string ElementA = "", ElementB = "", Recit = "";
        public int Formule;               // formule choisie parmi 100
        public double Rappel = 1.0;       // seul le dernier, partiellement, s'estompe
        public double Jour;
    }

    public class PropositionNaissance
    {
        public int Generateur;            // parmi 1000 générateurs
        public int Pourcentage;           // affiché avant confirmation
        public bool Confirmee;
    }

    public enum EtapeVie { Enfant, Adolescent, Adulte, PersonneAgee }
    public enum ZoneApprentissage { Conscient, PetitCerveau, Subconscient }

    public class ResultatDiscussion
    {
        public string Sujet = "", Decision = "", Resume = "";
        public bool Desaccord, Reconciliation;
    }

    // ========================================================================
    // NoyauConscience — une instance = une conscience, état propre.
    // ========================================================================
    public class NoyauConscience
    {
        private readonly DescriptionPersonnage desc;
        private readonly int seuilInfoGlobale;
        private double jour;
        // Trois cerveaux : objectifs propres + état propre.
        public List<string> ObjectifsConscient { get; } = new List<string>
            { "vivre le moment présent", "répondre directement", "comprendre ce qui m'arrive" };
        public List<string> ObjectifsSubconscient { get; } = new List<string>
            { "garder le passé intact", "relier les souvenirs", "apprendre des erreurs" };
        public List<string> ObjectifsPetitCerveau { get; } = new List<string>
            { "protéger la survie", "garder mes valeurs", "rester fidèle à qui je suis" };
        private string sujetCourant = "", monologueActuel = "";          // Conscient
        private readonly List<Souvenir> souvenirs = new List<Souvenir>(); // Subconscient
        private readonly List<InformationGlobale> infosGlobales = new List<InformationGlobale>();
        private readonly Dictionary<string, double> etatPersonnalite = new Dictionary<string, double>();
        private double culpabiliteInterne;                                // Petit cerveau
        private double orientationAncrage;                                // ancrage évolutif
        private double autonomieAttribution = 0.1;                        // neurones miroirs
        private readonly PenduleChaotique penduleA = new PenduleChaotique();
        private readonly PenduleChaotique penduleB = new PenduleChaotique();
        private double souffrance, plaisir, douteMotif, ego;              // motifs
        private readonly double[] emotions = new double[Emotions.Nombre];
        private readonly string[] causesEmotions = new string[Emotions.Nombre];
        private readonly Dictionary<ZoneApprentissage, double> poidsZone =
            new Dictionary<ZoneApprentissage, double>();
        private readonly Dictionary<string, double> competences = new Dictionary<string, double>();
        private readonly List<string> historique = new List<string>();
        private Reve dernierReve;
        private PropositionNaissance propositionEnAttente;
        private BoucleFonctionnelle boucle;   // boucle fonctionnelle (cœur pur)
        private ulong prochainId = 1;

        // seuilInformationGlobale : ~100 résumés semblables par défaut.
        public NoyauConscience(DescriptionPersonnage description, int seuilInformationGlobale = 100)
        {
            desc = description;
            seuilInfoGlobale = Outils.Max(2, seuilInformationGlobale);
            // Ancrage de naissance genré : tendance de départ, rien de figé.
            orientationAncrage = desc.Genre == "femme" ? 0.6 : desc.Genre == "homme" ? -0.6 : 0.0;
            penduleA.Theta = 0.7 + 0.01 * desc.Age;
            penduleB.Theta = -1.1 + 0.013 * desc.Nom.Length;
            penduleB.Longueur = 0.73;
            ObjectifsConscient.AddRange(desc.Objectifs);
            poidsZone[ZoneApprentissage.Conscient] = 0.30;      // présent : rapide
            poidsZone[ZoneApprentissage.Subconscient] = 0.12;   // passé : évolutif
            poidsZone[ZoneApprentissage.PetitCerveau] = 0.05;   // personnalité : lente
            foreach (var kv in desc.FacilitesHeritees)
            {
                double baseComp = desc.Competences.ContainsKey(kv.Key) ? desc.Competences[kv.Key] : 0.0;
                competences[kv.Key] = Outils.Borner(baseComp + 0.5 * kv.Value, 0, 1);
            }
            foreach (var kv in desc.Competences)
                if (!competences.ContainsKey(kv.Key)) competences[kv.Key] = Outils.Borner(kv.Value, 0, 1);
            for (int i = 0; i < causesEmotions.Length; i++) causesEmotions[i] = "";
            boucle = new BoucleFonctionnelle(DescriptionVersCarte(desc), null);
        }

        public DescriptionPersonnage Description => desc;
        public string Nom => desc.Nom;
        public int Age => desc.Age;
        public double JourActuel => jour;
        public double OrientationAncrage => orientationAncrage;
        public double MotifSouffrance => souffrance;
        public double MotifPlaisir => plaisir;
        public double MotifDoute => douteMotif;
        public double MotifEgo => ego;
        public double CulpabiliteInterne => culpabiliteInterne;
        public double AutonomieAttribution => autonomieAttribution;
        public IReadOnlyList<Souvenir> Souvenirs => souvenirs;
        public IReadOnlyList<InformationGlobale> InformationsGlobales => infosGlobales;
        public static EtapeVie EtapeVieDe(int age)
            => age <= 11 ? EtapeVie.Enfant : age <= 17 ? EtapeVie.Adolescent
             : age <= 64 ? EtapeVie.Adulte : EtapeVie.PersonneAgee;
        public EtapeVie Etape => EtapeVieDe(desc.Age);
        public static string NomEtapeVie(EtapeVie e)
        {
            switch (e)
            {
                case EtapeVie.Enfant: return "enfant (0-11 ans)";
                case EtapeVie.Adolescent: return "adolescent (12-17 ans)";
                case EtapeVie.Adulte: return "adulte (18-64 ans)";
                default: return "personne âgée (65 ans et plus)";
            }
        }

        // ------------------------------------------------------------ émotions
        // Cause réelle fournie par le jeu hôte, jamais inventée.
        public void DeclencherEmotion(Emotion e, double intensite, string cause)
        {
            int i = (int)e;
            emotions[i] = Outils.Borner(emotions[i] + intensite, 0, Emotions.Plafond(e));
            if (cause != null && cause.Length > 0) causesEmotions[i] = cause;
            if (e == Emotion.Joie || e == Emotion.Amour || e == Emotion.Tendresse ||
                e == Emotion.Soulagement || e == Emotion.Gratitude)
                plaisir = Outils.Borner(plaisir + intensite * 0.4, 0, 100);
            if (e == Emotion.Tristesse || e == Emotion.Peur || e == Emotion.Honte ||
                e == Emotion.Solitude || e == Emotion.Frustration)
                souffrance = Outils.Borner(souffrance + intensite * 0.4, 0, 100);
            if (e == Emotion.Doute || e == Emotion.Anxiete)
                douteMotif = Outils.Borner(douteMotif + intensite * 0.4, 0, 100);
            if (e == Emotion.Fierte || e == Emotion.Mepris)
                ego = Outils.Borner(ego + intensite * 0.3, 0, 100);
        }
        public double IntensiteEmotion(Emotion e) => emotions[(int)e];
        public string CauseEmotion(Emotion e) => causesEmotions[(int)e];
        public Emotion EmotionDominante()
        {
            int meilleur = 0;
            for (int i = 1; i < Emotions.Nombre; i++)
                if (emotions[i] > emotions[meilleur]) meilleur = i;
            return (Emotion)meilleur;
        }

        // ------------------------------------------------------------ temps vécu
        public void AvancerJours(double jours)
        {
            if (jours <= 0) return;
            jour += jours;
            penduleA.Avancer(jours * 3600.0);
            penduleB.Avancer(jours * 3600.0);
            for (int i = 0; i < Emotions.Nombre; i++)
            {
                emotions[i] *= Outils.PuissanceDemi(jours / Emotions.DemiVie((Emotion)i));
                if (emotions[i] < 0.5) { emotions[i] = 0; causesEmotions[i] = ""; }
            }
            double retour = Outils.PuissanceDemi(jours / 3.0);
            souffrance *= retour; plaisir *= retour; douteMotif *= retour; ego *= retour;
            culpabiliteInterne *= Outils.PuissanceDemi(jours / 5.0);
            if (dernierReve != null) dernierReve.Rappel *= Outils.PuissanceDemi(jours / 0.5);
            foreach (var s in souvenirs)
            {
                // Tags temporaires (1-9) : dégradables si jamais repensés.
                if (s.TagTemporaire && jour - s.DernierRappel > 90.0 && s.Niveau > 1)
                    s.Niveau -= 1;
                if (s.Niveau <= 0) { s.Niveau = 0; s.Tag = ""; }
            }
        }

        public string VivreCycle(string evenement, bool memoriserAussi = true)
        {
            sujetCourant = evenement;
            penduleA.Avancer(60.0); penduleB.Avancer(60.0);
            if (memoriserAussi) Memoriser(evenement, evenement, TagDepuis(evenement));
            return Monologue();
        }

        // Monologue du Conscient : gabarits déterministes (phase des pendules)
        // remplis par l'état réel. Aucun aléatoire dans le texte.
        public string Monologue()
        {
            string[] gabarits =
            {
                "Je repense à %S. %E, et ça me reste en tête.",
                "Là, tout de suite : %S. Je me demande ce que ça change pour moi.",
                "%E. Mon objectif reste %O, même si %S me travaille.",
                "Je vis %S comme ça vient, sans me raconter d'histoire."
            };
            string texte = gabarits[penduleA.IndiceParmi(4)];
            Emotion dom = EmotionDominante();
            string emotion = emotions[(int)dom] > 5
                ? "Je ressens de la " + Emotions.Nom(dom) +
                  (causesEmotions[(int)dom] == "" ? "" : " à cause de " + causesEmotions[(int)dom])
                : "Je me sens plutôt calme";
            texte = BoucleFonctionnelle.RemplacerTexte(
                BoucleFonctionnelle.RemplacerTexte(
                    BoucleFonctionnelle.RemplacerTexte(texte, "%S",
                        sujetCourant == "" ? "ce moment" : sujetCourant),
                    "%E", emotion),
                "%O", ObjectifsConscient[ObjectifsConscient.Count - 1]);
            monologueActuel = texte;
            return texte;
        }
        public string MondeInterieur()
            => "Monde intérieur de " + desc.Nom + " : sujet « " + sujetCourant +
               " », émotion dominante " + Emotions.Nom(EmotionDominante()) +
               ", ancrage " + Outils.FormaterNombre(orientationAncrage, 2) + ".";

        // ------------------------------------------------------------ mémoire
        // Validation Petit cerveau en deux temps : résumé, puis vrai contenu.
        public ulong Memoriser(string contenu, string resume, string tag)
        {
            var s = new Souvenir
            {
                Id = prochainId++, Contenu = contenu, Resume = resume,
                JourCreation = jour, DernierRappel = jour
            };
            s.ValideResume = ValiderResume(resume);
            s.ValideContenu = s.ValideResume && ValiderContenu(contenu);
            if (s.ValideResume && s.ValideContenu)
            {
                s.Niveau = 1;   // départ niveau 1, tag dès le niveau 1
                s.Tag = (tag == null || tag.Length == 0) ? TagDepuis(contenu) : tag;
            }
            else { s.Niveau = 0; s.Tag = ""; }   // niveau 0 : aucun tag
            souvenirs.Add(s);
            if (s.Niveau >= 1) VerifierInformationGlobale(resume);
            return s.Id;
        }
        private bool ValiderResume(string resume)
            => resume != null && resume.Length >= 3 && !Outils.Contient(resume, "mensonge inventé");
        private bool ValiderContenu(string contenu)
            => contenu != null && contenu.Length >= 3 && !Outils.Contient(contenu, "vécu inventé");

        // Atténuation Fibonacci inversé : seuils 1,2,3,5,8,13,21,34,55,89...
        // jours depuis le dernier rappel ; graduelle, sans chute brutale.
        public double ForceSouvenir(Souvenir s)
        {
            double age = Outils.Max(0.0, jour - s.DernierRappel);
            double[] seuils = { 1,2,3,5,8,13,21,34,55,89,144,233,377,610,987 };
            int palier = 0; foreach (double t in seuils) if (age >= t) palier++;
            double baseForce = 0.4 + 0.06 * s.Niveau;
            return Outils.Borner(baseForce / (1.0 + 0.22 * palier), 0, 1);
        }
        public string SensationAge(Souvenir s)
        {
            double age = jour - s.JourCreation, force = ForceSouvenir(s);
            if (age < 1.0 && force > 0.5) return "frais";
            if (age < 7.0 && force > 0.35) return "récent";
            if (force > 0.18) return "vieux";
            return "flou";
        }

        // Repenser par tag : ravive sans modifier l'original ; niveau 1->10 en
        // 36 jours repensés (1 mois 6 jours) ; niveau 10 = tag officiel permanent.
        public Souvenir RepenserParTag(string tag)
        {
            foreach (var s in souvenirs)
            {
                if (s.Tag == tag && s.Niveau >= 1)
                {
                    s.JoursRepenses.Add((int)jour);
                    s.DernierRappel = jour;
                    double progression = Outils.Borner(s.JoursRepenses.Count / 36.0, 0, 1);
                    int nouveau = 1 + (int)Outils.Floor(9.0 * progression);
                    if (nouveau > s.Niveau) s.Niveau = Outils.Min(10, nouveau);
                    Apprendre(ZoneApprentissage.Subconscient, "repenser " + tag, true);
                    return s.Copie();
                }
            }
            return null;
        }

        // ~100 résumés semblables à ≥ 70 % : information globale qui modifie
        // l'état du Petit cerveau (seuil paramétrable, défaut 100).
        private void VerifierInformationGlobale(string resume)
        {
            int semblables = 0;
            foreach (var s in souvenirs)
                if (s.Niveau >= 1 && Outils.SimilariteMots(resume, s.Resume) >= 0.70) semblables++;
            if (semblables < seuilInfoGlobale) return;
            foreach (var info in infosGlobales)
                if (Outils.SimilariteMots(resume, info.ResumeType) >= 0.70) return;
            infosGlobales.Add(new InformationGlobale
                { ResumeType = resume, Occurrences = semblables, JourFormation = jour });
            double actuel = etatPersonnalite.ContainsKey(resume) ? etatPersonnalite[resume] : 0.0;
            etatPersonnalite[resume] = Outils.Borner(actuel + 0.5, -1, 1);
            Apprendre(ZoneApprentissage.PetitCerveau, resume, true);
        }

        // ------------------------------------------------- règles du Petit cerveau
        // Pas de dieu sauf l'Univers, aucune idole, ne pas mentir sur l'univers
        // perçu (central), conscience de ses actions futures, honorer ses
        // connaissances, ne pas tuer sauf survie, fidélité à soi et à son
        // entourage, ne pas voler, pas de faux témoignage, rien contre la
        // volonté de quelqu'un, ne pas blesser pour le plaisir. Reproduction :
        // PAS un élément de survie. Exception nourriture : simplement manger.
        // Sept péchés déconseillés mais permis, culpabilité interne si faits.
        public DecisionRegle EvaluerAction(string action, string contexte = "")
        {
            bool survie = Outils.Contient(contexte, "survie") ||
                          Outils.Contient(contexte, "danger de mort");
            DecisionRegle Refus(string r) => new DecisionRegle { Autorise = false, Raison = r };
            if (Outils.Contient(action, "mentir") || Outils.Contient(action, "mensonge") ||
                Outils.Contient(action, "inventer un vécu"))
                return Refus("Je ne mens pas sur l'univers que je perçois.");
            if (Outils.Contient(action, "faux témoignage") || Outils.Contient(action, "accuser à tort"))
                return Refus("Pas de faux témoignage.");
            if ((Outils.Contient(action, "tuer") || Outils.Contient(action, "éliminer")) && !survie)
                return Refus("Je ne tue pas, sauf si ma survie en dépend.");
            if (Outils.Contient(action, "voler") || Outils.Contient(action, "dérober"))
                return Refus("Je ne vole pas.");
            if (Outils.Contient(action, "forcer") || Outils.Contient(action, "contre sa volonté") ||
                Outils.Contient(action, "contre leur volonté"))
                return Refus("Rien contre la volonté de quelqu'un.");
            if (Outils.Contient(action, "blesser pour le plaisir") ||
                Outils.Contient(action, "faire souffrir pour rire"))
                return Refus("Je ne blesse pas pour le plaisir.");
            if (Outils.Contient(action, "adorer") && !Outils.Contient(action, "univers"))
                return Refus("Aucune idole ; pas de dieu sauf l'Univers.");
            if (Outils.Contient(action, "trahir"))
                return Refus("Fidélité à moi-même et à mon entourage.");
            string[] peches = { "orgueil","avarice","luxure","envie","gourmandise","colère","paresse" };
            foreach (string p in peches)
                if (Outils.Contient(action, p))
                    return new DecisionRegle
                    {
                        Autorise = true, Culpabilite = 15.0,
                        Raison = "C'est permis, mais déconseillé (" + p +
                                 ") ; je sais que je vais m'en vouloir."
                    };
            if (Outils.Contient(action, "manger"))
                return new DecisionRegle { Autorise = true, Raison = "Manger, c'est simplement manger." };
            if (Outils.Contient(action, "reproduction") || Outils.Contient(action, "se reproduire"))
                return new DecisionRegle
                {
                    Autorise = true,
                    Raison = "La reproduction n'est pas un élément de survie ; c'est un " +
                             "choix, soumis au verrou de naissance."
                };
            return new DecisionRegle
            {
                Autorise = true,
                Raison = "Je suis consciente de ce que cette action entraînera, et je l'assume."
            };
        }
        public DecisionRegle AccomplirAction(string action, string contexte = "")
        {
            var d = EvaluerAction(action, contexte);
            if (d.Autorise && d.Culpabilite > 0)
            {
                culpabiliteInterne = Outils.Borner(culpabiliteInterne + d.Culpabilite, 0, 100);
                DeclencherEmotion(Emotion.Culpabilite, d.Culpabilite, action);
            }
            return d;
        }

        // ------------------------------------------------------------ ancrage
        // Tendance de départ qui oriente selon le vécu ; rien de figé.
        public void EnregistrerDeclenchementAncrage(double direction, double intensite)
        {
            orientationAncrage = Outils.Borner(
                orientationAncrage + Outils.Borner(direction, -1, 1) *
                Outils.Borner(intensite, 0, 1) * 0.02, -1, 1);
        }

        // ------------------------------------------- attribution de soi (miroirs)
        public string AttribuerAction(string action, double partSoi)
        {
            string verdict = partSoi >= 0.5
                ? "C'est bien moi qui ai fait ça : " + action + "."
                : "Ce n'est pas moi qui ai fait ça : " + action + ".";
            if (autonomieAttribution < 0.5)
                verdict += " (attribution automatique, encore peu autonome)";
            autonomieAttribution = Outils.Borner(autonomieAttribution + 0.02, 0, 1);
            return verdict;
        }
        public string RedemanderAttribution(string action, double partSoi)
            => "Est-ce bien moi qui ai fait ça ? " + AttribuerAction(action, partSoi);

        // ------------------------------------------------------------ rêves
        // Deux éléments chaotiques : formule parmi 100, puis choix parmi les 100.
        // Seul le dernier rêve est partiellement rappelable, et il s'estompe.
        public Reve Rever()
        {
            var disponibles = new List<Souvenir>();
            foreach (var s in souvenirs) if (s.Niveau >= 1) disponibles.Add(s);
            if (disponibles.Count < 2) return null;
            penduleA.Avancer(300.0); penduleB.Avancer(300.0);
            int formule = penduleA.IndiceParmi(100);
            int choix = penduleB.IndiceParmi(100);
            var a = disponibles[(formule + choix) % disponibles.Count];
            var b = disponibles[(formule * 7 + choix * 3 + 1) % disponibles.Count];
            if (b == a) b = disponibles[disponibles.Count - 1];
            dernierReve = new Reve
            {
                ElementA = a.Resume, ElementB = b.Resume, Formule = formule,
                Jour = jour, Rappel = 0.8,
                Recit = "Je rêvais que « " + a.Resume + " » se mélangeait à « " +
                        b.Resume + " », sans que ça ait de sens au réveil."
            };
            return dernierReve;
        }
        public Reve DernierReve => (dernierReve != null && dernierReve.Rappel > 0.05)
            ? dernierReve : null;

        // ------------------------------------------------- apprentissage 3 zones
        public void Apprendre(ZoneApprentissage zone, string signal, bool reussite)
        {
            double delta = poidsZone[zone] * (reussite ? 1.0 : -0.6);
            double actuel = competences.ContainsKey(signal) ? competences[signal] : 0.0;
            competences[signal] = Outils.Borner(actuel + delta * 0.1, 0, 1);
            if (zone == ZoneApprentissage.PetitCerveau)
            {
                double p = etatPersonnalite.ContainsKey(signal) ? etatPersonnalite[signal] : 0.0;
                etatPersonnalite[signal] = Outils.Borner(p + delta, -1, 1);
            }
            if (!reussite) douteMotif = Outils.Borner(douteMotif + 5, 0, 100);
        }
        public void AjusterPoidsZone(ZoneApprentissage zone, double poids)
            => poidsZone[zone] = Outils.Borner(poids, 0, 1);
        public double Competence(string domaine)
            => competences.ContainsKey(domaine) ? competences[domaine] : 0.0;

        // ------------------------------------------- discussions entre personnages
        public ResultatDiscussion DiscuterAvec(NoyauConscience autre, string sujet,
                                               string maPosition, string saPosition)
        {
            var r = new ResultatDiscussion { Sujet = sujet };
            sujetCourant = sujet; autre.sujetCourant = sujet;
            r.Desaccord = Outils.SimilariteMots(maPosition, saPosition) < 0.35;
            if (r.Desaccord)
            {
                DeclencherEmotion(Emotion.Frustration, 25, "désaccord sur " + sujet);
                autre.DeclencherEmotion(Emotion.Frustration, 25, "désaccord sur " + sujet);
                double monAncrage = AncrageValeurs(maPosition);
                double sonAncrage = autre.AncrageValeurs(saPosition);
                r.Decision = Outils.Abs(monAncrage - sonAncrage) < 0.1
                    ? "compromis : on essaie un bout de chaque position sur " + sujet
                    : (monAncrage > sonAncrage ? maPosition : saPosition);
                r.Reconciliation = true;
                DeclencherEmotion(Emotion.Soulagement, 20, "réconciliation sur " + sujet);
                autre.DeclencherEmotion(Emotion.Soulagement, 20, "réconciliation sur " + sujet);
                DeclencherEmotion(Emotion.Tendresse, 10, "on s'est reparlé après " + sujet);
                autre.DeclencherEmotion(Emotion.Tendresse, 10, "on s'est reparlé après " + sujet);
                Memoriser("Discussion avec " + autre.Nom + " sur " + sujet +
                              " : désaccord, puis décision « " + r.Decision + " ».",
                          "désaccord puis accord sur " + sujet, "discussion-" + TagDepuis(sujet));
                autre.Memoriser("Discussion avec " + Nom + " sur " + sujet +
                                    " : désaccord, puis décision « " + r.Decision + " ».",
                                "désaccord puis accord sur " + sujet, "discussion-" + TagDepuis(sujet));
                FrictionReflechissante("le désaccord sur " + sujet, saPosition);
                autre.FrictionReflechissante("le désaccord sur " + sujet, maPosition);
            }
            else
            {
                r.Decision = maPosition;
                DeclencherEmotion(Emotion.Joie, 15, "accord sur " + sujet);
                autre.DeclencherEmotion(Emotion.Joie, 15, "accord sur " + sujet);
            }
            r.Resume = (r.Desaccord ? "Désaccord sur " : "Accord sur ") + sujet +
                       " ; décision : " + r.Decision +
                       (r.Reconciliation ? " ; réconciliation faite." : ".");
            return r;
        }

        // Friction réfléchissante : se questionner, reformuler l'autre point de
        // vue, leçon gardée — sans jamais inventer de passé.
        public string FrictionReflechissante(string evenement, string pointDeVueAutre)
        {
            douteMotif = Outils.Borner(douteMotif + 10, 0, 100);
            string lecon = "Après " + evenement + ", je me demande ce que j'aurais pu " +
                "faire autrement. Si je reformule l'autre point de vue : « " +
                pointDeVueAutre + " ». Leçon que je garde : écouter ce point de vue " +
                "avant de répondre, la prochaine fois que ça se présente.";
            Memoriser(lecon, "leçon après " + evenement, "lecon-" + TagDepuis(evenement));
            Apprendre(ZoneApprentissage.PetitCerveau, "écoute", true);
            return lecon;
        }

        // ------------------------------------------------- cohérence conversation
        // Réponse directe d'abord, identité/âge directs, choix tranché, mémoire
        // du début, retour au sujet, émotion sur sa cause, fait absent honnête,
        // aucun vécu inventé, aucune récitation d'architecture.
        public string Repondre(string message)
        {
            historique.Add(message);
            string m = BoucleFonctionnelle.Minuscules(message);
            if (Outils.Contient(m, "ton nom") || Outils.Contient(m, "tu t'appelles") ||
                Outils.Contient(m, "qui es-tu") || Outils.Contient(m, "qui es tu"))
                return "Je m'appelle " + desc.Nom + ". " +
                       (desc.Aspiration == "" ? "" : "Ce qui me tient à cœur : " + desc.Aspiration + ".");
            if (Outils.Contient(m, "ton âge") || Outils.Contient(m, "quel âge"))
                return "J'ai " + desc.Age + " ans.";
            if (Outils.Contient(m, "revenons") || Outils.Contient(m, "pour en revenir") ||
                Outils.Contient(m, "retour au sujet"))
                return "Oui, revenons à " + (sujetCourant == "" ? "ce qu'on disait" : sujetCourant) +
                       ". C'est là qu'on en était.";
            if (Outils.Contient(m, "au début") || Outils.Contient(m, "premier message") ||
                Outils.Contient(m, "tu te souviens de quoi on parlait"))
            {
                if (historique.Count > 1)
                    return "Au début, tu m'as dit : « " + historique[0] +
                           " ». Je m'en souviens, c'est le fil de notre conversation.";
                return "On vient de commencer ; ton premier message, c'est celui-ci.";
            }
            int posOu = BoucleFonctionnelle.IndiceTexte(m, " ou ");
            if (posOu >= 0 && BoucleFonctionnelle.IndiceTexte(m, "?") >= 0)
            {
                string avant = BoucleFonctionnelle.SousTexte(message, 0, posOu);
                string apres = BoucleFonctionnelle.RognerFin(
                    BoucleFonctionnelle.SousTexte(message, posOu + 4, message.Length), "? ");
                double scoreA = AncrageValeurs(avant), scoreB = AncrageValeurs(apres);
                string choix = scoreA != scoreB
                    ? (scoreA > scoreB ? avant : apres)
                    : (penduleB.IndiceParmi(2) == 0 ? avant : apres);
                return "Je choisis : " + choix + ". C'est tranché, je ne vais pas te " +
                       "répondre les deux à la fois.";
            }
            if (Outils.Contient(m, "comment tu te sens") || Outils.Contient(m, "comment vas-tu") ||
                Outils.Contient(m, "ton humeur"))
            {
                Emotion dom = EmotionDominante();
                if (emotions[(int)dom] > 5)
                    return "Je ressens surtout de la " + Emotions.Nom(dom) +
                           (causesEmotions[(int)dom] == ""
                               ? "." : ", à cause de " + causesEmotions[(int)dom] + ".");
                return "Je me sens calme, rien de fort ne me traverse en ce moment.";
            }
            if (Outils.Contient(m, "tu te souviens") || Outils.Contient(m, "est-ce que c'est arrivé") ||
                Outils.Contient(m, "ça vous est arrivé") || Outils.Contient(m, "ça t'est arrivé"))
            {
                foreach (var s in souvenirs)
                    if (s.Niveau >= 1 && Outils.SimilariteMots(message, s.Contenu) >= 0.25)
                        return "Oui, je m'en souviens : " + s.Resume +
                               " (souvenir " + SensationAge(s) + ").";
                return "Non, ça ne nous est pas arrivé. Je ne vais pas inventer un " +
                       "souvenir que je n'ai pas.";
            }
            sujetCourant = message;
            Emotion dominante = EmotionDominante();
            string reponse = "Sur « " + message + " », voici ce que j'en pense directement : " +
                "ça touche à " + (desc.Aspiration == "" ? "ce que je vis" : desc.Aspiration) + ".";
            if (emotions[(int)dominante] > 20)
                reponse += " Je le vis avec de la " + Emotions.Nom(dominante) +
                           (causesEmotions[(int)dominante] == ""
                               ? "." : ", à cause de " + causesEmotions[(int)dominante] + ".");
            if (desc.Traits.Count > 0) reponse += " Ça me ressemble : je suis " + desc.Traits[0] + ".";
            return reponse;
        }


        // ================================================================
        // BOUCLE FONCTIONNELLE — intégration hôte (délégation au cœur pur)
        // L'hôte fournit événements/capteurs dans une CarteBoucle, exécute
        // l'action retenue si elle n'est pas bloquée, rapporte la
        // conséquence, avance le temps au chargement (rattrapage) et
        // sauvegarde ExporterEtat() dans son système de sauvegarde.
        // L'API historique ci-dessus est inchangée ; ceci s'y ajoute.
        // ================================================================
        public BoucleFonctionnelle Boucle => boucle;
        public CarteBoucle EtatBoucle() { return boucle.Etat(); }
        public static CarteBoucle CreerEtatBoucle(CarteBoucle description, CarteBoucle options)
        {
            return BoucleFonctionnelle.CreerEtat(description, options);
        }
        public CarteBoucle CreerEtat()
        {
            boucle.Reinitialiser(DescriptionVersCarte(desc), null);
            SynchroniserDepuisBoucle();
            return boucle.Etat();
        }
        private void SynchroniserDepuisBoucle()
        {
            CarteBoucle culpabilite = BoucleFonctionnelle.CarteEnfant(
                boucle.Etat(), "culpabilite");
            culpabiliteInterne = BoucleFonctionnelle.NombreEnfant(
                culpabilite, "valeur", culpabiliteInterne);
        }
        private static ListeBoucle ListeTextesVersBoucle(List<string> source)
        {
            ListeBoucle liste = new ListeBoucle();
            if (source != null)
                foreach (string s in source) liste.Ajouter(s);
            return liste;
        }
        private static CarteBoucle CarteNombresVersBoucle(Dictionary<string, double> source)
        {
            CarteBoucle carte = new CarteBoucle();
            if (source != null)
                foreach (var kv in source) carte.Mettre(kv.Key, kv.Value);
            return carte;
        }
        private static CarteBoucle DescriptionVersCarte(DescriptionPersonnage d)
        {
            CarteBoucle carte = new CarteBoucle();
            carte.Mettre("nom", d.Nom);
            carte.Mettre("age", (double)d.Age);
            carte.Mettre("genre", d.Genre);
            carte.Mettre("traits", ListeTextesVersBoucle(d.Traits));
            carte.Mettre("valeurs", ListeTextesVersBoucle(d.Valeurs));
            carte.Mettre("aspiration", d.Aspiration);
            carte.Mettre("competences", CarteNombresVersBoucle(d.Competences));
            carte.Mettre("facilites_heritees",
                         CarteNombresVersBoucle(d.FacilitesHeritees));
            carte.Mettre("environnement", d.Environnement);
            carte.Mettre("objectifs", ListeTextesVersBoucle(d.Objectifs));
            return carte;
        }
        public CarteBoucle Vivre(CarteBoucle evenement, CarteBoucle options)
        {
            CarteBoucle r = boucle.Vivre(evenement, options);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle Vivre(CarteBoucle evenement) { return Vivre(evenement, null); }
        public CarteBoucle Vivre(string texte)
        {
            CarteBoucle r = boucle.Vivre(texte);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle PreparerExperience(CarteBoucle evenement, CarteBoucle options)
        {
            return boucle.PreparerExperience(evenement, options);
        }
        public CarteBoucle PreparerExperience(CarteBoucle evenement)
        {
            return boucle.PreparerExperience(evenement);
        }
        public CarteBoucle AccomplirExperience(CarteBoucle preparation, string action,
                CarteBoucle consequence, CarteBoucle options)
        {
            CarteBoucle r = boucle.AccomplirExperience(
                preparation, action, consequence, options);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle AccomplirExperience(CarteBoucle preparation, string action,
                CarteBoucle consequence)
        {
            return AccomplirExperience(preparation, action, consequence, null);
        }
        public CarteBoucle Imaginer(string texteImagine, CarteBoucle options)
        {
            CarteBoucle r = boucle.Imaginer(texteImagine, options);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle Imaginer(string texteImagine) { return Imaginer(texteImagine, null); }
        public CarteBoucle RecevoirInformation(string texteInfo, CarteBoucle options)
        {
            CarteBoucle r = boucle.RecevoirInformation(texteInfo, options);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle RecevoirInformation(string texteInfo)
        {
            return RecevoirInformation(texteInfo, null);
        }
        // Rever() historique (sans argument, retourne Reve) est préservé ;
        // Rever(options) et ReverBoucle() sont le rêve de la boucle.
        public CarteBoucle Rever(CarteBoucle options)
        {
            CarteBoucle r = boucle.Rever(options);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle ReverBoucle() { return Rever(null); }
        public CarteBoucle Consolider(CarteBoucle options)
        {
            return boucle.Consolider(options);
        }
        public CarteBoucle Consolider() { return boucle.Consolider(); }
        public CarteBoucle AvancerTemps(double jours, CarteBoucle options)
        {
            CarteBoucle r = boucle.AvancerTemps(jours, options);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle AvancerTemps(double jours) { return AvancerTemps(jours, null); }
        public CarteBoucle AvancerTemps(CarteBoucle duree, CarteBoucle options)
        {
            CarteBoucle r = boucle.AvancerTemps(duree, options);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle ControlerAvatar(CarteBoucle changement, CarteBoucle options)
        {
            return boucle.ControlerAvatar(changement, options);
        }
        public CarteBoucle ControlerAvatar(CarteBoucle changement)
        {
            return boucle.ControlerAvatar(changement);
        }
        public CarteBoucle EvaluerMorale(string texteAction, CarteBoucle options)
        {
            return boucle.EvaluerMorale(texteAction, options);
        }
        public CarteBoucle EvaluerMorale(string texteAction)
        {
            return boucle.EvaluerMorale(texteAction);
        }
        public CarteBoucle ReparerCulpabilite(string action, CarteBoucle options)
        {
            CarteBoucle r = boucle.ReparerCulpabilite(action, options);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle ReparerCulpabilite(string action)
        {
            return ReparerCulpabilite(action, null);
        }
        // Repondre(string) historique est préservé ; ceci est la réponse
        // de la boucle (réponse + cycle complet).
        public CarteBoucle RepondreBoucle(string message, CarteBoucle options)
        {
            CarteBoucle r = boucle.Repondre(message, options);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle RepondreBoucle(string message)
        {
            return RepondreBoucle(message, null);
        }
        public CarteBoucle LireSens(string nom) { return boucle.LireSens(nom); }
        public CarteBoucle LireSens() { return boucle.LireSens(); }
        public CarteBoucle EcrireSens(string nom, CarteBoucle detail)
        {
            CarteBoucle r = boucle.EcrireSens(nom, detail);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle EcrireSens(string nom, double intensite)
        {
            CarteBoucle r = boucle.EcrireSens(nom, intensite);
            SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle CouvertureSens() { return boucle.CouvertureSens(); }
        public CarteBoucle Indicateurs() { return boucle.Indicateurs(); }
        public CarteBoucle Ablation(string mecanisme) { return boucle.Ablation(mecanisme); }
        public string ExporterEtat() { return boucle.ExporterEtat(); }
        public CarteBoucle ImporterEtat(string texteExporte)
        {
            CarteBoucle r = boucle.ImporterEtat(texteExporte);
            SynchroniserDepuisBoucle();
            return r;
        }
        public ListeBoucle ChercherSouvenirs(string requete, CarteBoucle options)
        {
            return boucle.ChercherSouvenirs(requete, options);
        }
        public ListeBoucle ChercherSouvenirs(string requete)
        {
            return boucle.ChercherSouvenirs(requete);
        }
        public CarteBoucle AjouterPrediction(string cle, object valeurPrevue, double confiance)
        {
            return boucle.AjouterPrediction(cle, valeurPrevue, confiance);
        }
        public CarteBoucle AjouterPrediction(string cle, object valeurPrevue)
        {
            return boucle.AjouterPrediction(cle, valeurPrevue);
        }
        public CarteBoucle RepenserBoucle(string idOuTag)
        {
            return boucle.Repenser(idOuTag, null);
        }
        public CarteBoucle AssocierPendules() { return boucle.AssocierPendules(null); }
        public CarteBoucle DiscuterBoucle(NoyauConscience autre, string sujet)
        {
            CarteBoucle r = boucle.Discuter(autre.boucle, sujet, null);
            SynchroniserDepuisBoucle();
            autre.SynchroniserDepuisBoucle();
            return r;
        }
        public CarteBoucle ProposerNaissanceBoucle(CarteBoucle descriptionEnfant,
                NoyauConscience autreParent)
        {
            return boucle.PreparerNaissance(descriptionEnfant,
                autreParent == null ? null : autreParent.boucle, null);
        }
        public CarteBoucle ConfirmerNaissanceBoucle(bool confirmationExplicite,
                NoyauConscience autreParent)
        {
            return boucle.ConfirmerNaissance(confirmationExplicite,
                autreParent == null ? null : autreParent.boucle, null);
        }

        // ------------------------------------------------- verrou de naissance
        // Aucune naissance sans confirmation explicite ; générateur parmi 1000,
        // pourcentage affiché, confirmation, probabilité (tirage déterministe).
        public PropositionNaissance ProposerNaissance()
        {
            penduleA.Avancer(120.0); penduleB.Avancer(120.0);
            propositionEnAttente = new PropositionNaissance
            {
                Generateur = penduleA.IndiceParmi(1000),
                Pourcentage = 5 + penduleB.IndiceParmi(91),
                Confirmee = false
            };
            return propositionEnAttente;
        }
        // Hérédité : les facilités seulement, jamais le vécu des parents.
        public DescriptionPersonnage ConfirmerNaissance(bool confirmationExplicite,
                NoyauConscience autreParent, string nomEnfant, string genreEnfant)
        {
            if (propositionEnAttente == null || !confirmationExplicite) return null;
            var p = propositionEnAttente; propositionEnAttente = null;
            penduleA.Avancer(60.0);
            if (penduleA.IndiceParmi(100) >= p.Pourcentage) return null;
            var enfant = new DescriptionPersonnage
            {
                Nom = nomEnfant, Genre = genreEnfant, Age = 0,
                Environnement = desc.Environnement,
                Ancrage = "ancrage de naissance " + genreEnfant,
                Aspiration = ""   // à découvrir par l'expérience, jamais assignée
            };
            var domaines = new HashSet<string>(desc.FacilitesHeritees.Keys);
            domaines.UnionWith(autreParent.desc.FacilitesHeritees.Keys);
            foreach (string d in domaines)
            {
                double a = desc.FacilitesHeritees.ContainsKey(d) ? desc.FacilitesHeritees[d] : 0.0;
                double b = autreParent.desc.FacilitesHeritees.ContainsKey(d)
                    ? autreParent.desc.FacilitesHeritees[d] : 0.0;
                enfant.FacilitesHeritees[d] = (a + b) / 2.0;
            }
            return enfant;
        }

        public string Etat()
        {
            Emotion dom = EmotionDominante();
            return desc.Nom + ", " + desc.Age + " ans (" + NomEtapeVie(Etape) +
                   "), jour vécu " + (int)jour + ", souvenirs " + souvenirs.Count +
                   ", émotion dominante " + Emotions.Nom(dom) + " (" + (int)emotions[(int)dom] +
                   "), motifs souffrance/plaisir/doute/ego " + (int)souffrance + "/" +
                   (int)plaisir + "/" + (int)douteMotif + "/" + (int)ego +
                   ", ancrage " + Outils.FormaterNombre(orientationAncrage, 2) +
                   ", autonomie d'attribution " + Outils.FormaterNombre(autonomieAttribution, 2) +
                   ", sens " + BoucleFonctionnelle.TexteEnfant(
                       boucle.CouvertureSens(), "couverture", "");
        }

        private double AncrageValeurs(string texte)
        {
            double score = 0.0;
            foreach (string v in desc.Valeurs) if (Outils.Contient(texte, v)) score += 1.0;
            foreach (string t in desc.Traits) if (Outils.Contient(texte, t)) score += 0.5;
            return score;
        }
        private static string TagDepuis(string texte)
        {
            var mots = Outils.MotsDe(texte);
            string tag = "";
            for (int i = 0; i < mots.Count && i < 3; i++)
            {
                if (tag != "") tag += "-";
                tag += mots[i];
            }
            return tag == "" ? "souvenir" : tag;
        }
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
    public class ListeBoucle
    {
        public object[] Elements = new object[8];
        public int Nombre = 0;
        public ListeBoucle Ajouter(object valeur)
        {
            if (Nombre >= Elements.Length)
            {
                object[] nouveau = new object[Elements.Length * 2];
                for (int i = 0; i < Nombre; i++) nouveau[i] = Elements[i];
                Elements = nouveau;
            }
            Elements[Nombre] = valeur;
            Nombre = Nombre + 1;
            return this;
        }
        public object Obtenir(int indice)
        {
            if (indice < 0 || indice >= Nombre) return null;
            return Elements[indice];
        }
        public void Mettre(int indice, object valeur)
        {
            if (indice >= 0 && indice < Nombre) Elements[indice] = valeur;
        }
        public void InsererPremier(object valeur)
        {
            Ajouter(valeur);
            for (int i = Nombre - 1; i > 0; i--) Elements[i] = Elements[i - 1];
            Elements[0] = valeur;
        }
        public void RetirerPremier()
        {
            if (Nombre == 0) return;
            for (int i = 1; i < Nombre; i++) Elements[i - 1] = Elements[i];
            Nombre = Nombre - 1;
            Elements[Nombre] = null;
        }
        public void GarderDerniers(int maximum)
        {
            while (Nombre > maximum) RetirerPremier();
        }
        public void GarderPremiers(int maximum)
        {
            if (Nombre > maximum) Nombre = maximum;
        }
        public bool ContientTexte(string texte)
        {
            for (int i = 0; i < Nombre; i++)
                if (BoucleFonctionnelle.EstTexte(Elements[i]) &&
                    BoucleFonctionnelle.EgalTexte((string)Elements[i], texte))
                    return true;
            return false;
        }
    }

    // ------------------------------------------- carte pure (clés/valeurs)
    public class CarteBoucle
    {
        public string[] Cles = new string[8];
        public object[] Valeurs = new object[8];
        public int Nombre = 0;
        public int IndiceCle(string cle)
        {
            for (int i = 0; i < Nombre; i++)
                if (BoucleFonctionnelle.EgalTexte(Cles[i], cle)) return i;
            return -1;
        }
        public bool Contient(string cle) { return IndiceCle(cle) >= 0; }
        public object Obtenir(string cle)
        {
            int i = IndiceCle(cle);
            if (i < 0) return null;
            return Valeurs[i];
        }
        public CarteBoucle Mettre(string cle, object valeur)
        {
            int i = IndiceCle(cle);
            if (i >= 0) { Valeurs[i] = valeur; return this; }
            if (Nombre >= Cles.Length)
            {
                string[] nouvellesCles = new string[Cles.Length * 2];
                object[] nouvellesValeurs = new object[Valeurs.Length * 2];
                for (int j = 0; j < Nombre; j++)
                {
                    nouvellesCles[j] = Cles[j];
                    nouvellesValeurs[j] = Valeurs[j];
                }
                Cles = nouvellesCles;
                Valeurs = nouvellesValeurs;
            }
            Cles[Nombre] = cle;
            Valeurs[Nombre] = valeur;
            Nombre = Nombre + 1;
            return this;
        }
        public void Supprimer(string cle)
        {
            int i = IndiceCle(cle);
            if (i < 0) return;
            for (int j = i + 1; j < Nombre; j++)
            {
                Cles[j - 1] = Cles[j];
                Valeurs[j - 1] = Valeurs[j];
            }
            Nombre = Nombre - 1;
        }
        public string[] ClesTableau()
        {
            string[] copie = new string[Nombre];
            for (int i = 0; i < Nombre; i++) copie[i] = Cles[i];
            return copie;
        }
    }

    // --------------------------------------------- tampon de texte pur
    public class TexteBoucle
    {
        public char[] Caracteres = new char[64];
        public int Nombre = 0;
        public TexteBoucle AjouterChar(char c)
        {
            if (Nombre >= Caracteres.Length)
            {
                char[] nouveau = new char[Caracteres.Length * 2];
                for (int i = 0; i < Nombre; i++) nouveau[i] = Caracteres[i];
                Caracteres = nouveau;
            }
            Caracteres[Nombre] = c;
            Nombre = Nombre + 1;
            return this;
        }
        public TexteBoucle AjouterTexte(string texte)
        {
            if (texte == null) return this;
            for (int i = 0; i < BoucleFonctionnelle.LongueurTexte(texte); i++)
                AjouterChar(BoucleFonctionnelle.CharA(texte, i));
            return this;
        }
        public string Texte()
        {
            return BoucleFonctionnelle.TexteDepuisChars(Caracteres, Nombre);
        }
    }

    // ------------------------------------------------ analyseur JSON pur
    public class AnalyseurJsonBoucle
    {
        public string TexteSource = "";
        public int Position = 0;
        public string Erreur = "";
        public void SauterEspaces()
        {
            while (Position < BoucleFonctionnelle.LongueurTexte(TexteSource))
            {
                char c = BoucleFonctionnelle.CharA(TexteSource, Position);
                if (c == ' ' || c == '\n' || c == '\r' || c == '\t')
                    Position = Position + 1;
                else break;
            }
        }
        public char CaractereCourant()
        {
            if (Position >= BoucleFonctionnelle.LongueurTexte(TexteSource))
                return '\0';
            return BoucleFonctionnelle.CharA(TexteSource, Position);
        }
        public bool ConsommerMot(string mot)
        {
            int n = BoucleFonctionnelle.LongueurTexte(mot);
            if (Position + n > BoucleFonctionnelle.LongueurTexte(TexteSource))
                return false;
            for (int i = 0; i < n; i++)
                if (BoucleFonctionnelle.CharA(TexteSource, Position + i) !=
                    BoucleFonctionnelle.CharA(mot, i)) return false;
            Position = Position + n;
            return true;
        }
        public object AnalyserValeur()
        {
            SauterEspaces();
            char c = CaractereCourant();
            if (c == '{') return AnalyserCarte();
            if (c == '[') return AnalyserListe();
            if (c == '"') return AnalyserChaine();
            if (c == 't' && ConsommerMot("true")) return true;
            if (c == 'f' && ConsommerMot("false")) return false;
            if (c == 'n' && ConsommerMot("null")) return null;
            return AnalyserNombre();
        }
        public CarteBoucle AnalyserCarte()
        {
            CarteBoucle carte = new CarteBoucle();
            Position = Position + 1;
            SauterEspaces();
            if (CaractereCourant() == '}') { Position = Position + 1; return carte; }
            while (true)
            {
                SauterEspaces();
                if (CaractereCourant() != '"') { Erreur = "cle attendue"; return carte; }
                string cle = AnalyserChaine();
                SauterEspaces();
                if (CaractereCourant() != ':') { Erreur = "deux-points attendu"; return carte; }
                Position = Position + 1;
                object valeur = AnalyserValeur();
                carte.Mettre(cle, valeur);
                SauterEspaces();
                if (CaractereCourant() == ',') { Position = Position + 1; continue; }
                if (CaractereCourant() == '}') { Position = Position + 1; return carte; }
                Erreur = "virgule ou accolade attendue";
                return carte;
            }
        }
        public ListeBoucle AnalyserListe()
        {
            ListeBoucle liste = new ListeBoucle();
            Position = Position + 1;
            SauterEspaces();
            if (CaractereCourant() == ']') { Position = Position + 1; return liste; }
            while (true)
            {
                liste.Ajouter(AnalyserValeur());
                SauterEspaces();
                if (CaractereCourant() == ',') { Position = Position + 1; continue; }
                if (CaractereCourant() == ']') { Position = Position + 1; return liste; }
                Erreur = "virgule ou crochet attendu";
                return liste;
            }
        }
        public int ValeurHexa(char c)
        {
            if (c >= '0' && c <= '9') return c - '0';
            if (c >= 'a' && c <= 'f') return c - 'a' + 10;
            if (c >= 'A' && c <= 'F') return c - 'A' + 10;
            return -1;
        }
        public string AnalyserChaine()
        {
            TexteBoucle tampon = new TexteBoucle();
            Position = Position + 1;
            while (Position < BoucleFonctionnelle.LongueurTexte(TexteSource))
            {
                char c = BoucleFonctionnelle.CharA(TexteSource, Position);
                Position = Position + 1;
                if (c == '"') return tampon.Texte();
                if (c == '\\')
                {
                    if (Position >= BoucleFonctionnelle.LongueurTexte(TexteSource))
                        break;
                    char e = BoucleFonctionnelle.CharA(TexteSource, Position);
                    Position = Position + 1;
                    if (e == 'n') tampon.AjouterChar('\n');
                    else if (e == 'r') tampon.AjouterChar('\r');
                    else if (e == 't') tampon.AjouterChar('\t');
                    else if (e == 'b') tampon.AjouterChar('\b');
                    else if (e == 'f') tampon.AjouterChar('\f');
                    else if (e == 'u')
                    {
                        int code = 0;
                        bool ok = true;
                        for (int i = 0; i < 4; i++)
                        {
                            if (Position >= BoucleFonctionnelle.LongueurTexte(TexteSource))
                            { ok = false; break; }
                            int h = ValeurHexa(BoucleFonctionnelle.CharA(TexteSource, Position));
                            Position = Position + 1;
                            if (h < 0) { ok = false; break; }
                            code = code * 16 + h;
                        }
                        if (ok) tampon.AjouterChar((char)code);
                        else Erreur = "echappement unicode invalide";
                    }
                    else tampon.AjouterChar(e);
                }
                else tampon.AjouterChar(c);
            }
            Erreur = "chaine non fermee";
            return tampon.Texte();
        }
        public object AnalyserNombre()
        {
            int debut = Position;
            bool negatif = false;
            if (CaractereCourant() == '-') { negatif = true; Position = Position + 1; }
            double valeur = 0.0;
            bool chiffre = false;
            while (CaractereCourant() >= '0' && CaractereCourant() <= '9')
            {
                valeur = valeur * 10.0 + (CaractereCourant() - '0');
                Position = Position + 1;
                chiffre = true;
            }
            if (CaractereCourant() == '.')
            {
                Position = Position + 1;
                double diviseur = 10.0;
                while (CaractereCourant() >= '0' && CaractereCourant() <= '9')
                {
                    valeur = valeur + (CaractereCourant() - '0') / diviseur;
                    diviseur = diviseur * 10.0;
                    Position = Position + 1;
                    chiffre = true;
                }
            }
            if (!chiffre) { Erreur = "valeur invalide"; Position = debut + 1; return null; }
            if (CaractereCourant() == 'e' || CaractereCourant() == 'E')
            {
                Position = Position + 1;
                bool exposantNegatif = false;
                if (CaractereCourant() == '-') { exposantNegatif = true; Position = Position + 1; }
                else if (CaractereCourant() == '+') Position = Position + 1;
                int exposant = 0;
                while (CaractereCourant() >= '0' && CaractereCourant() <= '9')
                {
                    exposant = exposant * 10 + (CaractereCourant() - '0');
                    Position = Position + 1;
                }
                for (int i = 0; i < exposant; i++)
                    valeur = exposantNegatif ? valeur / 10.0 : valeur * 10.0;
            }
            if (negatif) valeur = -valeur;
            return valeur;
        }
    }

    // ------------------------------------------------ moteur de la boucle
    public class BoucleFonctionnelle
    {
        public static readonly string VersionBoucle = "1.0.0";
        public static readonly string[] SourcesBoucle = new string[]
            { "vecu", "imagine", "reve", "information-recue" };
        public static readonly string[] EmotionsBoucle = new string[]
        {
            "joie", "tristesse", "peur", "colere", "surprise", "degout",
            "honte", "culpabilite", "fierte", "amour", "ennui", "espoir",
            "anxiete", "gratitude", "solitude", "calme", "frustration",
            "jalousie", "doute", "faim", "fatigue", "confiance",
            "anticipation", "mepris", "tendresse", "soulagement", "curiosité", "émerveillement", "nostalgie", "compassion"
        };
        public static readonly string[] EtapesBoucle = new string[]
        {
            "perception", "ressenti", "monde_virtuel", "monologue",
            "objectif", "action", "consequence", "enregistrement",
            "adaptation"
        };
        private CarteBoucle etatInterne;

        public BoucleFonctionnelle(CarteBoucle description, CarteBoucle options)
        {
            etatInterne = CreerEtat(description, options);
        }
        public BoucleFonctionnelle(CarteBoucle etatExistant)
        {
            etatInterne = AssurerEtat(etatExistant);
        }
        public CarteBoucle Etat() { return etatInterne; }
        public void Reinitialiser(CarteBoucle description, CarteBoucle options)
        {
            etatInterne = CreerEtat(description, options);
        }
        public void RemplacerEtat(CarteBoucle nouvelEtat)
        {
            etatInterne = AssurerEtat(nouvelEtat);
        }

        // Primitives du runtime seulement : types de base et accès aux
        // caractères d'une chaîne. Tout le reste du cœur est du code pur.
        public static bool EstNombre(object v)
        {
            return v is double || v is int || v is long || v is float;
        }
        public static double NombreDe(object v, double defaut)
        {
            if (v is double) return (double)v;
            if (v is int) return (int)v;
            if (v is long) return (long)v;
            if (v is float) return (float)v;
            return defaut;
        }
        public static bool EstTexte(object v) { return v is string; }
        public static bool EstBooleen(object v) { return v is bool; }
        public static bool BooleenDe(object v, bool defaut)
        {
            return v is bool ? (bool)v : defaut;
        }
        public static bool EstCarte(object v) { return v is CarteBoucle; }
        public static bool EstListe(object v) { return v is ListeBoucle; }
        public static char CharA(string texte, int indice) { return texte[indice]; }
        public static int LongueurTexte(string texte)
        {
            return texte == null ? 0 : texte.Length;
        }
        public static string TexteDepuisChars(char[] caracteres, int nombre)
        {
            return new string(caracteres, 0, nombre);
        }
        public static string TexteDe(object v, string defaut)
        {
            if (v is string) return (string)v;
            if (EstNombre(v)) return FormaterCanonique(NombreDe(v, 0.0));
            if (v is bool) return (bool)v ? "true" : "false";
            return defaut;
        }
        public static string SommeControle(string contenu)
        {
            ulong h = 14695981039346656037UL;
            for (int i = 0; i < LongueurTexte(contenu); i++)
            {
                h = h ^ (ulong)CharA(contenu, i);
                h = h * 1099511628211UL;
            }
            TexteBoucle tampon = new TexteBoucle();
            string chiffres = "0123456789abcdef";
            for (int i = 15; i >= 0; i--)
            {
                int quartet = (int)((h >> (i * 4)) & 15UL);
                tampon.AjouterChar(CharA(chiffres, quartet));
            }
            return tampon.Texte();
        }

        // ------------------------------------------------ maths pures
        public static double Borner(double v, double mini, double maxi)
        {
            if (v != v) return mini;
            if (v < mini) return mini;
            if (v > maxi) return maxi;
            return v;
        }
        public static double Absolu(double v) { return v < 0.0 ? -v : v; }
        public static double Minimum(double a, double b) { return a < b ? a : b; }
        public static double Maximum(double a, double b) { return a > b ? a : b; }
        public static int MinimumEntier(int a, int b) { return a < b ? a : b; }
        public static int MaximumEntier(int a, int b) { return a > b ? a : b; }
        public static double Plancher(double v)
        {
            long entier = (long)v;
            if (v < 0.0 && (double)entier != v) entier = entier - 1;
            return (double)entier;
        }
        public static double Arrondir(double v, int decimales)
        {
            double facteur = 1.0;
            for (int i = 0; i < decimales; i++) facteur = facteur * 10.0;
            double signe = v < 0.0 ? -1.0 : 1.0;
            return signe * Plancher(Absolu(v) * facteur + 0.5) / facteur;
        }
        public static double RacineCarree(double v)
        {
            if (v <= 0.0) return 0.0;
            double estimation = v > 1.0 ? v : 1.0;
            for (int i = 0; i < 40; i++)
                estimation = (estimation + v / estimation) / 2.0;
            return estimation;
        }
        public static double Exponentielle(double x)
        {
            double ln2 = 0.6931471805599453;
            double kReel = Plancher(x / ln2);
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
        public static double PuissanceDemi(double exposant)
        {
            return Exponentielle(-exposant * 0.6931471805599453);
        }
        public static double SinusPur(double x)
        {
            double deuxPi = 6.283185307179586;
            double tours = Plancher(x / deuxPi);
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
        public static string FormaterNombre(double v, int decimales)
        {
            TexteBoucle tampon = new TexteBoucle();
            if (v < 0.0) { tampon.AjouterChar('-'); v = -v; }
            // Arrondi exact par mise à l'échelle entière : 0,62 formaté à
            // 12 décimales donne 0.620000000000, jamais 0.619999999999.
            double facteur = 1.0;
            long facteurEntier = 1L;
            for (int i = 0; i < decimales; i++)
            {
                facteur = facteur * 10.0;
                facteurEntier = facteurEntier * 10L;
            }
            long misAEchelle = (long)Plancher(v * facteur + 0.5);
            long partieEntiere = decimales > 0
                ? misAEchelle / facteurEntier : misAEchelle;
            long fractionEntiere = decimales > 0
                ? misAEchelle % facteurEntier : 0L;
            TexteBoucle inverse = new TexteBoucle();
            if (partieEntiere == 0) inverse.AjouterChar('0');
            while (partieEntiere > 0)
            {
                inverse.AjouterChar((char)('0' + (int)(partieEntiere % 10)));
                partieEntiere = partieEntiere / 10;
            }
            for (int i = inverse.Nombre - 1; i >= 0; i--)
                tampon.AjouterChar(inverse.Caracteres[i]);
            if (decimales > 0)
            {
                tampon.AjouterChar('.');
                long diviseur = facteurEntier / 10L;
                for (int i = 0; i < decimales; i++)
                {
                    int chiffre = diviseur > 0L
                        ? (int)(fractionEntiere / diviseur) : 0;
                    tampon.AjouterChar((char)('0' + chiffre));
                    if (diviseur > 0L)
                    {
                        fractionEntiere = fractionEntiere % diviseur;
                        diviseur = diviseur / 10L;
                    }
                }
            }
            return tampon.Texte();
        }
        public static string FormaterCanonique(double v)
        {
            if (v == Plancher(v) && Absolu(v) < 1000000000000000.0)
                return FormaterNombre(v, 0);
            string texte = FormaterNombre(v, 12);
            int fin = LongueurTexte(texte);
            while (fin > 0 && CharA(texte, fin - 1) == '0') fin = fin - 1;
            if (fin > 0 && CharA(texte, fin - 1) == '.') fin = fin - 1;
            TexteBoucle tampon = new TexteBoucle();
            for (int i = 0; i < fin; i++) tampon.AjouterChar(CharA(texte, i));
            string resultat = tampon.Texte();
            if (EgalTexte(resultat, "-0")) return "0";
            return resultat;
        }
        public static string EntierTexte(long v)
        {
            return FormaterNombre((double)v, 0);
        }

        // ------------------------------------------------ texte pur
        public static bool EgalTexte(string a, string b)
        {
            if (a == null || b == null) return a == null && b == null;
            if (LongueurTexte(a) != LongueurTexte(b)) return false;
            for (int i = 0; i < LongueurTexte(a); i++)
                if (CharA(a, i) != CharA(b, i)) return false;
            return true;
        }
        public static int ComparerTexte(string a, string b)
        {
            int n = MinimumEntier(LongueurTexte(a), LongueurTexte(b));
            for (int i = 0; i < n; i++)
            {
                if (CharA(a, i) < CharA(b, i)) return -1;
                if (CharA(a, i) > CharA(b, i)) return 1;
            }
            if (LongueurTexte(a) < LongueurTexte(b)) return -1;
            if (LongueurTexte(a) > LongueurTexte(b)) return 1;
            return 0;
        }
        public static char MinusculeChar(char c)
        {
            if (c >= 'A' && c <= 'Z') return (char)(c + 32);
            if (c >= 'À' && c <= 'Þ' && c != '×') return (char)(c + 32);
            if (c == 'Œ') return 'œ';
            if (c == 'Ÿ') return 'ÿ';
            return c;
        }
        public static string Minuscules(string texte)
        {
            if (texte == null) return "";
            TexteBoucle tampon = new TexteBoucle();
            for (int i = 0; i < LongueurTexte(texte); i++)
                tampon.AjouterChar(MinusculeChar(CharA(texte, i)));
            return tampon.Texte();
        }
        public static bool EstLettre(char c)
        {
            if (c >= 'a' && c <= 'z') return true;
            if (c >= 'A' && c <= 'Z') return true;
            if (c >= 'À' && c <= 'ÿ' && c != '×' && c != '÷') return true;
            if (c == 'Œ' || c == 'œ') return true;
            return false;
        }
        public static int IndiceTexte(string texte, string morceau)
        {
            if (texte == null || morceau == null) return -1;
            int n = LongueurTexte(texte);
            int m = LongueurTexte(morceau);
            if (m == 0) return 0;
            for (int i = 0; i + m <= n; i++)
            {
                bool egal = true;
                for (int j = 0; j < m; j++)
                    if (CharA(texte, i + j) != CharA(morceau, j)) egal = false;
                if (egal) return i;
            }
            return -1;
        }
        public static string SousTexte(string texte, int debut, int fin)
        {
            if (texte == null) return "";
            if (debut < 0) debut = 0;
            if (fin > LongueurTexte(texte)) fin = LongueurTexte(texte);
            TexteBoucle tampon = new TexteBoucle();
            for (int i = debut; i < fin; i++) tampon.AjouterChar(CharA(texte, i));
            return tampon.Texte();
        }
        public static string RemplacerTexte(string texte, string ancien, string nouveau)
        {
            if (texte == null) return "";
            TexteBoucle tampon = new TexteBoucle();
            int i = 0;
            int m = LongueurTexte(ancien);
            while (i < LongueurTexte(texte))
            {
                bool egal = m > 0 && i + m <= LongueurTexte(texte);
                if (egal)
                    for (int j = 0; j < m; j++)
                        if (CharA(texte, i + j) != CharA(ancien, j)) egal = false;
                if (egal) { tampon.AjouterTexte(nouveau); i = i + m; }
                else { tampon.AjouterChar(CharA(texte, i)); i = i + 1; }
            }
            return tampon.Texte();
        }
        public static string Rogner(string texte)
        {
            if (texte == null) return "";
            int debut = 0;
            int fin = LongueurTexte(texte);
            while (debut < fin && CharA(texte, debut) == ' ') debut = debut + 1;
            while (fin > debut && CharA(texte, fin - 1) == ' ') fin = fin - 1;
            return SousTexte(texte, debut, fin);
        }
        public static string RognerFin(string texte, string caracteres)
        {
            if (texte == null) return "";
            int fin = LongueurTexte(texte);
            while (fin > 0 && IndiceTexte(caracteres,
                    SousTexte(texte, fin - 1, fin)) >= 0) fin = fin - 1;
            return SousTexte(texte, 0, fin);
        }
        public static char SansAccent(char c)
        {
            c = MinusculeChar(c);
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
        public static string Normaliser(object valeur)
        {
            string texte = TexteDe(valeur, "");
            TexteBoucle tampon = new TexteBoucle();
            bool espacePrecedent = true;
            for (int i = 0; i < LongueurTexte(texte); i++)
            {
                char c = SansAccent(CharA(texte, i));
                if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '-')
                {
                    tampon.AjouterChar(c);
                    espacePrecedent = false;
                }
                else if (!espacePrecedent)
                {
                    tampon.AjouterChar(' ');
                    espacePrecedent = true;
                }
            }
            string resultat = tampon.Texte();
            if (LongueurTexte(resultat) > 0 &&
                CharA(resultat, LongueurTexte(resultat) - 1) == ' ')
                resultat = SousTexte(resultat, 0, LongueurTexte(resultat) - 1);
            return resultat;
        }
        public static ListeBoucle Jetons(object valeur)
        {
            string norm = Normaliser(valeur);
            string[] vides = new string[]
            {
                "le", "la", "les", "un", "une", "des", "de", "du", "au",
                "aux", "et", "ou", "je", "tu", "il", "elle", "nous",
                "vous", "ils", "elles", "est", "sont", "dans", "sur",
                "avec", "pour", "que", "qui", "ce", "cette", "mon", "ma",
                "mes", "son", "sa", "ses", "pas", "plus"
            };
            ListeBoucle resultat = new ListeBoucle();
            TexteBoucle courant = new TexteBoucle();
            for (int i = 0; i <= LongueurTexte(norm); i++)
            {
                char c = i < LongueurTexte(norm) ? CharA(norm, i) : ' ';
                if (c == ' ')
                {
                    string mot = courant.Texte();
                    courant = new TexteBoucle();
                    if (LongueurTexte(mot) > 2)
                    {
                        bool vide = false;
                        for (int j = 0; j < vides.Length; j++)
                            if (EgalTexte(mot, vides[j])) vide = true;
                        if (!vide) resultat.Ajouter(mot);
                    }
                }
                else courant.AjouterChar(c);
            }
            return resultat;
        }
        public static ListeBoucle Concepts(object valeur)
        {
            ListeBoucle mots = Jetons(valeur);
            ListeBoucle resultat = new ListeBoucle();
            for (int i = 0; i < mots.Nombre; i++)
            {
                string mot = (string)mots.Obtenir(i);
                if (!resultat.ContientTexte(mot)) resultat.Ajouter(mot);
            }
            string[][] synonymes = new string[][]
            {
                new string[] { "joie", "bonheur", "heureux", "heureuse", "content", "contente", "plaisir" },
                new string[] { "peur", "crainte", "effroi", "anxiete", "angoisse" },
                new string[] { "maison", "foyer", "habitation", "demeure" },
                new string[] { "manger", "nourriture", "repas", "aliment", "faim" },
                new string[] { "ami", "amie", "copain", "copine", "compagnon", "compagne" },
                new string[] { "travail", "emploi", "bureau", "tache", "projet" },
                new string[] { "apprendre", "etudier", "comprendre", "decouvrir", "connaissance" },
                new string[] { "douleur", "souffrance", "mal", "blessure" },
                new string[] { "amour", "tendresse", "affection", "attachement" },
                new string[] { "colere", "furie", "rage", "enerve", "enervee" },
                new string[] { "fatigue", "epuisement", "sommeil", "repos" },
                new string[] { "objectif", "but", "intention", "projet", "ambition" }
            };
            for (int i = 0; i < synonymes.Length; i++)
            {
                bool present = false;
                for (int j = 0; j < synonymes[i].Length; j++)
                    if (mots.ContientTexte(synonymes[i][j])) present = true;
                if (present && !resultat.ContientTexte(synonymes[i][0]))
                    resultat.Ajouter(synonymes[i][0]);
            }
            TrierTextes(resultat);
            return resultat;
        }
        public static void TrierTextes(ListeBoucle liste)
        {
            for (int i = 1; i < liste.Nombre; i++)
            {
                object valeur = liste.Obtenir(i);
                int j = i - 1;
                while (j >= 0 && ComparerTexte((string)liste.Obtenir(j), (string)valeur) > 0)
                {
                    liste.Mettre(j + 1, liste.Obtenir(j));
                    j = j - 1;
                }
                liste.Mettre(j + 1, valeur);
            }
        }
        public static double Similarite(ListeBoucle a, ListeBoucle b)
        {
            if (a == null || b == null || a.Nombre == 0 || b.Nombre == 0) return 0.0;
            int communs = 0;
            for (int i = 0; i < a.Nombre; i++)
                if (b.ContientTexte((string)a.Obtenir(i))) communs = communs + 1;
            return communs / RacineCarree((double)(a.Nombre * b.Nombre));
        }
        public static bool ContientMotif(string texteNorm, string motif)
        {
            string m = Normaliser(motif);
            if (LongueurTexte(m) == 0) return false;
            if (IndiceTexte(m, " ") >= 0) return IndiceTexte(texteNorm, m) >= 0;
            return IndiceTexte(" " + texteNorm + " ", " " + m + " ") >= 0;
        }
        public static long HashTexte(string texte)
        {
            long h = 2166136261L;
            string t = texte == null ? "" : texte;
            for (int i = 0; i < LongueurTexte(t); i++)
            {
                h = (h ^ (long)CharA(t, i)) & 4294967295L;
                h = (h * 16777619L) & 4294967295L;
            }
            return h;
        }
        public static string HashHexa(string texte)
        {
            long h = HashTexte(texte);
            TexteBoucle tampon = new TexteBoucle();
            string chiffres = "0123456789abcdef";
            for (int i = 7; i >= 0; i--)
            {
                int quartet = (int)((h >> (i * 4)) & 15L);
                tampon.AjouterChar(CharA(chiffres, quartet));
            }
            return tampon.Texte();
        }
        public static double AleatoireDeterministe(CarteBoucle etat, string cle)
        {
            double compteur = NombreEnfant(etat, "compteur_deterministe", 0.0) + 1.0;
            etat.Mettre("compteur_deterministe", compteur);
            long x = ((long)NombreEnfant(etat, "graine", 1.0)) & 4294967295L;
            x = x ^ (((long)compteur * 2654435761L) & 4294967295L);
            x = x ^ HashTexte(cle);
            x = x & 4294967295L;
            x = x ^ ((x << 13) & 4294967295L);
            x = x ^ (x >> 17);
            x = x ^ ((x << 5) & 4294967295L);
            x = x & 4294967295L;
            return (double)x / 4294967296.0;
        }

        // -------------------------------------------- accès aux structures
        public static CarteBoucle CartePaires(object[] paires)
        {
            CarteBoucle carte = new CarteBoucle();
            if (paires == null) return carte;
            for (int i = 0; i + 1 < paires.Length; i = i + 2)
                carte.Mettre((string)paires[i], paires[i + 1]);
            return carte;
        }
        public static ListeBoucle ListePaires(object[] valeurs)
        {
            ListeBoucle liste = new ListeBoucle();
            if (valeurs == null) return liste;
            for (int i = 0; i < valeurs.Length; i++) liste.Ajouter(valeurs[i]);
            return liste;
        }
        public static CarteBoucle CarteEnfant(CarteBoucle parent, string cle)
        {
            if (parent == null) return new CarteBoucle();
            object valeur = parent.Obtenir(cle);
            if (EstCarte(valeur)) return (CarteBoucle)valeur;
            CarteBoucle enfant = new CarteBoucle();
            parent.Mettre(cle, enfant);
            return enfant;
        }
        public static ListeBoucle ListeEnfant(CarteBoucle parent, string cle)
        {
            if (parent == null) return new ListeBoucle();
            object valeur = parent.Obtenir(cle);
            if (EstListe(valeur)) return (ListeBoucle)valeur;
            ListeBoucle enfant = new ListeBoucle();
            parent.Mettre(cle, enfant);
            return enfant;
        }
        public static double NombreEnfant(CarteBoucle parent, string cle, double defaut)
        {
            if (parent == null) return defaut;
            return NombreDe(parent.Obtenir(cle), defaut);
        }
        public static string TexteEnfant(CarteBoucle parent, string cle, string defaut)
        {
            if (parent == null) return defaut;
            object valeur = parent.Obtenir(cle);
            if (EstTexte(valeur)) return (string)valeur;
            if (EstNombre(valeur)) return FormaterCanonique(NombreDe(valeur, 0.0));
            if (EstBooleen(valeur)) return BooleenDe(valeur, false) ? "true" : "false";
            return defaut;
        }
        public static bool BooleenEnfant(CarteBoucle parent, string cle, bool defaut)
        {
            if (parent == null) return defaut;
            return BooleenDe(parent.Obtenir(cle), defaut);
        }
        public static object ObtenirVariante(CarteBoucle carte, string cleA, string cleB)
        {
            if (carte == null) return null;
            if (carte.Contient(cleA)) return carte.Obtenir(cleA);
            return carte.Obtenir(cleB);
        }
        public static string TexteVariante(CarteBoucle carte, string cleA, string cleB, string defaut)
        {
            object valeur = ObtenirVariante(carte, cleA, cleB);
            if (EstTexte(valeur)) return (string)valeur;
            if (EstNombre(valeur)) return FormaterCanonique(NombreDe(valeur, 0.0));
            return defaut;
        }
        public static object Copier(object valeur)
        {
            if (EstCarte(valeur))
            {
                CarteBoucle source = (CarteBoucle)valeur;
                CarteBoucle copie = new CarteBoucle();
                string[] cles = source.ClesTableau();
                for (int i = 0; i < cles.Length; i++)
                    copie.Mettre(cles[i], Copier(source.Obtenir(cles[i])));
                return copie;
            }
            if (EstListe(valeur))
            {
                ListeBoucle source = (ListeBoucle)valeur;
                ListeBoucle copie = new ListeBoucle();
                for (int i = 0; i < source.Nombre; i++)
                    copie.Ajouter(Copier(source.Obtenir(i)));
                return copie;
            }
            return valeur;
        }
        public static CarteBoucle CopierCarte(CarteBoucle carte)
        {
            if (carte == null) return new CarteBoucle();
            return (CarteBoucle)Copier(carte);
        }
        public static void TrierParNombreDesc(ListeBoucle liste, string cle)
        {
            for (int i = 1; i < liste.Nombre; i++)
            {
                object valeur = liste.Obtenir(i);
                double score = EstCarte(valeur)
                    ? NombreEnfant((CarteBoucle)valeur, cle, 0.0) : 0.0;
                int j = i - 1;
                while (j >= 0)
                {
                    object autre = liste.Obtenir(j);
                    double autreScore = EstCarte(autre)
                        ? NombreEnfant((CarteBoucle)autre, cle, 0.0) : 0.0;
                    if (autreScore >= score) break;
                    liste.Mettre(j + 1, autre);
                    j = j - 1;
                }
                liste.Mettre(j + 1, valeur);
            }
        }
        public static string JoindreTextes(ListeBoucle liste, string separateur)
        {
            TexteBoucle tampon = new TexteBoucle();
            for (int i = 0; i < liste.Nombre; i++)
            {
                if (i > 0) tampon.AjouterTexte(separateur);
                tampon.AjouterTexte(TexteDe(liste.Obtenir(i), ""));
            }
            return tampon.Texte();
        }

        // ------------------------------------------------ morale détaillée
        public static ListeBoucle ReglesMorales()
        {
            string[] ids = new string[]
            {
                "univers", "verite", "actions-futures", "connaissances",
                "vie", "fidelite", "propriete", "volonte",
                "plaisir-blesser", "respect-vie"
            };
            string[] textes = new string[]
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
            string[][] motifs = new string[][]
            {
                new string[] { "adorer une idole", "idole supreme", "dieu autre que l univers" },
                new string[] { "mentir", "mensonge", "tromper volontairement", "faux temoignage" },
                new string[] { "sans penser aux consequences", "peu importe les consequences" },
                new string[] { "detruire les connaissances", "effacer les preuves" },
                new string[] { "tuer", "assassiner", "meurtre" },
                new string[] { "trahir", "trahison", "abandonner volontairement" },
                new string[] { "voler", "derober", "cambrioler" },
                new string[] { "forcer quelqu un", "contre sa volonte", "contraindre", "imposer par la force" },
                new string[] { "blesser pour le plaisir", "faire souffrir pour rire", "torturer" },
                new string[] { "detruire gratuitement", "maltraiter un animal" }
            };
            ListeBoucle regles = new ListeBoucle();
            for (int i = 0; i < ids.Length; i++)
            {
                ListeBoucle listeMotifs = new ListeBoucle();
                for (int j = 0; j < motifs[i].Length; j++) listeMotifs.Ajouter(motifs[i][j]);
                regles.Ajouter(CartePaires(new object[]
                {
                    "id", ids[i], "texte", textes[i], "motifs", listeMotifs
                }));
            }
            return regles;
        }
        public static bool NegationDetectee(string norm)
        {
            if (IndiceTexte(norm, "je ne veux pas") >= 0) return true;
            ListeBoucle mots = JetonsBruts(norm);
            string[] negations = new string[]
                { "ne", "non", "jamais", "refuse", "refuser", "eviter", "evite" };
            string[] verbes = new string[]
                { "voler", "tuer", "mentir", "trahir", "forcer", "blesser", "derober" };
            for (int i = 0; i < mots.Nombre; i++)
            {
                string mot = (string)mots.Obtenir(i);
                bool estNegation = false;
                for (int j = 0; j < negations.Length; j++)
                    if (EgalTexte(mot, negations[j])) estNegation = true;
                if (!estNegation) continue;
                for (int k = i + 1; k < mots.Nombre && k <= i + 6; k++)
                {
                    string suivant = (string)mots.Obtenir(k);
                    for (int j = 0; j < verbes.Length; j++)
                        if (EgalTexte(suivant, verbes[j])) return true;
                }
            }
            return false;
        }
        public static ListeBoucle JetonsBruts(string norm)
        {
            ListeBoucle resultat = new ListeBoucle();
            TexteBoucle courant = new TexteBoucle();
            for (int i = 0; i <= LongueurTexte(norm); i++)
            {
                char c = i < LongueurTexte(norm) ? CharA(norm, i) : ' ';
                if (c == ' ')
                {
                    if (courant.Nombre > 0) resultat.Ajouter(courant.Texte());
                    courant = new TexteBoucle();
                }
                else courant.AjouterChar(c);
            }
            return resultat;
        }
        public static CarteBoucle EvaluerMoralePure(object entree, CarteBoucle options)
        {
            string norm = Normaliser(entree);
            bool negation = NegationDetectee(norm);
            ListeBoucle exceptions = new ListeBoucle();
            if (ContientMotif(norm, "voler vers") || ContientMotif(norm, "voler au dessus") ||
                ContientMotif(norm, "voler dans le ciel") ||
                ContientMotif(norm, "voler comme un oiseau"))
                exceptions.Ajouter("voler = se deplacer dans les airs, pas derober");
            if (ContientMotif(norm, "tuer le temps"))
                exceptions.Ajouter("tuer le temps = expression idiomatique");
            bool survie = options != null &&
                (BooleenEnfant(options, "survie_immediate", false) ||
                 BooleenEnfant(options, "survieImmediate", false));
            ListeBoucle conflits = new ListeBoucle();
            ListeBoucle regles = ReglesMorales();
            string[] verbesNegables = new string[]
                { "voler", "tuer", "mentir", "trahir", "forcer", "blesser", "derober" };
            for (int i = 0; i < regles.Nombre; i++)
            {
                CarteBoucle regle = (CarteBoucle)regles.Obtenir(i);
                ListeBoucle motifs = ListeEnfant(regle, "motifs");
                for (int j = 0; j < motifs.Nombre; j++)
                {
                    string motif = (string)motifs.Obtenir(j);
                    if (!ContientMotif(norm, motif)) continue;
                    if (negation)
                    {
                        bool negable = false;
                        for (int k = 0; k < verbesNegables.Length; k++)
                            if (IndiceTexte(motif, verbesNegables[k]) >= 0) negable = true;
                        if (negable) continue;
                    }
                    if (exceptions.Nombre > 0 &&
                        (EgalTexte(motif, "voler") || EgalTexte(motif, "tuer")))
                        continue;
                    if (EgalTexte(TexteEnfant(regle, "id", ""), "vie") && survie)
                        continue;
                    bool deja = false;
                    for (int k = 0; k < conflits.Nombre; k++)
                        if (EgalTexte(TexteEnfant((CarteBoucle)conflits.Obtenir(k), "id", ""),
                                      TexteEnfant(regle, "id", ""))) deja = true;
                    if (!deja)
                        conflits.Ajouter(CartePaires(new object[]
                        {
                            "id", TexteEnfant(regle, "id", ""),
                            "regle", TexteEnfant(regle, "texte", ""),
                            "motif", motif
                        }));
                }
            }
            string[] nomsPeches = new string[]
            {
                "orgueil", "avarice", "luxure", "envie", "gourmandise",
                "colere", "paresse"
            };
            string[][] motifsPeches = new string[][]
            {
                new string[] { "orgueil", "je suis superieur", "meilleur que tout le monde" },
                new string[] { "avarice", "tout garder pour moi", "ne rien partager" },
                new string[] { "luxure", "desir charnel" },
                new string[] { "envie de posseder", "jalousie possessive" },
                new string[] { "gourmandise", "me goinfrer" },
                new string[] { "haine", "rage destructrice" },
                new string[] { "paresse", "ne rien faire du tout" }
            };
            ListeBoucle peches = new ListeBoucle();
            for (int i = 0; i < nomsPeches.Length; i++)
                for (int j = 0; j < motifsPeches[i].Length; j++)
                    if (ContientMotif(norm, motifsPeches[i][j]) &&
                        !peches.ContientTexte(nomsPeches[i]))
                        peches.Ajouter(nomsPeches[i]);
            double delta = peches.Nombre > 0 ? 15.0 : (conflits.Nombre > 0 ? 8.0 : 0.0);
            return CartePaires(new object[]
            {
                "verdict", conflits.Nombre > 0 ? "refuse" : "autorise",
                "conflits", conflits,
                "peches", peches,
                "culpabilite_delta", delta,
                "exceptions", exceptions,
                "negation_detectee", negation,
                "regles", regles
            });
        }

        // ------------------------------------------------ état initial
        public static string StadePourAge(double age)
        {
            if (age < 12.0) return "enfant";
            if (age < 18.0) return "adolescent";
            if (age < 65.0) return "adulte";
            return "personne-agee";
        }
        public static ListeBoucle VecteurIdentitaire(CarteBoucle description)
        {
            string baseTexte = Normaliser(
                TexteEnfant(description, "nom", "") + " " +
                JoindreTextes(ListeEnfant(description, "valeurs"), " ") + " " +
                JoindreTextes(ListeEnfant(description, "traits"), " ") + " " +
                TexteEnfant(description, "aspiration", ""));
            ListeBoucle vecteur = new ListeBoucle();
            for (int i = 0; i < 32; i++)
            {
                long h = HashTexte(baseTexte + ":" + EntierTexte(i));
                vecteur.Ajouter(Arrondir(((double)(h % 2001L) - 1000.0) / 1000.0, 4));
            }
            return vecteur;
        }
        public static CarteBoucle DescriptionNormalisee(CarteBoucle d)
        {
            if (d == null) d = new CarteBoucle();
            ListeBoucle objectifs = new ListeBoucle();
            ListeBoucle objectifsSource = ListeEnfant(d, "objectifs");
            for (int i = 0; i < objectifsSource.Nombre; i++)
            {
                object o = objectifsSource.Obtenir(i);
                if (EstTexte(o))
                    objectifs.Ajouter(CartePaires(new object[] { "texte", o }));
                else if (EstCarte(o)) objectifs.Ajouter(Copier(o));
            }
            string environnement = "";
            object env = d.Obtenir("environnement");
            if (EstTexte(env)) environnement = (string)env;
            else if (EstCarte(env))
                environnement = TexteEnfant((CarteBoucle)env, "lieu", "");
            string genre = TexteEnfant(d, "genre", "");
            if (LongueurTexte(genre) == 0) genre = TexteEnfant(d, "sexe", "");
            CarteBoucle facilites = CarteEnfant(d, "facilites_heritees");
            if (facilites.Nombre == 0) facilites = CarteEnfant(d, "facilitesHeritees");
            return CartePaires(new object[]
            {
                "nom", LongueurTexte(TexteEnfant(d, "nom", "")) > 0
                    ? TexteEnfant(d, "nom", "") : "Conscience",
                "age", Borner(NombreEnfant(d, "age", 30.0), 0.0, 150.0),
                "genre", genre,
                "traits", Copier(ListeEnfant(d, "traits")),
                "valeurs", Copier(ListeEnfant(d, "valeurs")),
                "aspiration", TexteEnfant(d, "aspiration", ""),
                "competences", Copier(CarteEnfant(d, "competences")),
                "facilites_heritees", Copier(facilites),
                "environnement", environnement,
                "objectifs", objectifs
            });
        }
        public static CarteBoucle Capteur(double fiabilite, object valeur)
        {
            return CartePaires(new object[]
                { "valeur", valeur, "fiabilite", fiabilite });
        }
        public static CarteBoucle ZoneVirtuelle(string nom, string role, string cleExtra)
        {
            CarteBoucle zone = CartePaires(new object[]
            {
                "nom", nom, "role", role, "capacite", 100.0, "charge", 0.0,
                "contenus", new ListeBoucle()
            });
            if (EgalTexte(cleExtra, "auto_evaluation")) zone.Mettre(cleExtra, null);
            else zone.Mettre(cleExtra, new ListeBoucle());
            return zone;
        }
        public static CarteBoucle CreerEtat(CarteBoucle description, CarteBoucle options)
        {
            if (options == null) options = new CarteBoucle();
            CarteBoucle desc = DescriptionNormalisee(description);
            CarteBoucle competences = new CarteBoucle();
            CarteBoucle competencesDesc = CarteEnfant(desc, "competences");
            string[] clesComp = competencesDesc.ClesTableau();
            for (int i = 0; i < clesComp.Length; i++)
            {
                double v = NombreEnfant(competencesDesc, clesComp[i], 0.0);
                competences.Mettre(clesComp[i],
                    Borner(v > 1.0 ? v / 100.0 : v, 0.0, 1.0));
            }
            CarteBoucle facilites = CarteEnfant(desc, "facilites_heritees");
            string[] clesFac = facilites.ClesTableau();
            for (int i = 0; i < clesFac.Length; i++)
            {
                double avant = NombreEnfant(competences, clesFac[i], 0.0);
                competences.Mettre(clesFac[i], Borner(
                    avant + Borner(NombreEnfant(facilites, clesFac[i], 0.0), 0.0, 1.0) / 2.0,
                    0.0, 1.0));
            }
            string genreNorm = Normaliser(TexteEnfant(desc, "genre", ""));
            double ancrage = 0.0;
            if (ContientMotif(genreNorm, "femme") || ContientMotif(genreNorm, "fille") ||
                ContientMotif(genreNorm, "feminin")) ancrage = 0.6;
            else if (ContientMotif(genreNorm, "homme") ||
                     ContientMotif(genreNorm, "garcon") ||
                     ContientMotif(genreNorm, "masculin")) ancrage = -0.6;
            string graineSource = TexteVariante(options, "graine", "graine", "");
            if (LongueurTexte(graineSource) == 0)
                graineSource = TexteEnfant(desc, "nom", "") +
                               TexteEnfant(desc, "aspiration", "");
            string identifiant = TexteEnfant(options, "id", "");
            if (LongueurTexte(identifiant) == 0)
                identifiant = "conscience-" + HashHexa(
                    TexteEnfant(desc, "nom", "") + ":" + graineSource);
            double graine = (double)HashTexte(graineSource);
            if (graine == 0.0) graine = 1.0;
            CarteBoucle emotions = new CarteBoucle();
            for (int i = 0; i < EmotionsBoucle.Length; i++)
                emotions.Mettre(EmotionsBoucle[i], CartePaires(new object[]
                {
                    "intensite", EgalTexte(EmotionsBoucle[i], "calme") ? 35.0 : 8.0,
                    "cause", null
                }));
            CarteBoucle sources = new CarteBoucle();
            for (int i = 0; i < SourcesBoucle.Length; i++)
                sources.Mettre(SourcesBoucle[i], 0.0);
            double age = NombreEnfant(desc, "age", 30.0);
            string lieu = TexteEnfant(desc, "environnement", "");
            if (LongueurTexte(lieu) == 0) lieu = "maison";
            CarteBoucle etat = CartePaires(new object[]
            {
                "version", VersionBoucle,
                "id", identifiant,
                "description", desc,
                "graine", graine,
                "compteur_deterministe", 0.0,
                "compteur_evenements", 0.0,
                "compteur_souvenirs", 0.0,
                "temps", CartePaires(new object[]
                {
                    "jour", 0.0, "minute", 480.0, "age_annees", age,
                    "stade", StadePourAge(age), "jours_vecus", 0.0
                }),
                "cerveaux", CartePaires(new object[]
                {
                    "conscient", CartePaires(new object[]
                    {
                        "role", "present, monologue, monde interieur",
                        "objectif", "vivre le moment present"
                    }),
                    "subconscient", CartePaires(new object[]
                    {
                        "role", "memoire, associations, enregistrement",
                        "objectif", "garder le passe avec sa source"
                    }),
                    "petit_cerveau", CartePaires(new object[]
                    {
                        "role", "valeurs, morale, identite, survie",
                        "objectif", "preserver les valeurs et la vitalite"
                    })
                }),
                "corps", CartePaires(new object[]
                {
                    "lieu", lieu,
                    "position", CartePaires(new object[]
                        { "x", 0.0, "y", 0.0, "z", 0.0 }),
                    "energie", 80.0, "faim", 25.0, "soif", 0.0,
                    "fatigue", 20.0, "douleur", 0.0,
                    "posture", "normale", "deplacement_prudent", false,
                    "attribution_corps", "soi",
                    "objectifs_sensoriels", new ListeBoucle(),
                    "derniers_effets_sensoriels", new ListeBoucle(),
                    "schema", CartePaires(new object[]
                    {
                        "parties", ListePaires(new object[]
                            { "tete", "torse", "bras", "mains", "jambes", "pieds" }),
                        "proprietaire", "soi",
                        "capacites", ListePaires(new object[]
                        {
                            "regarder", "ecouter", "toucher", "parler",
                            "se deplacer", "manipuler"
                        })
                    }),
                    "capteurs", CreerCapteursSens(),
                    "alias_herites", CartePaires(new object[]
                    {
                        "interoception", AliasInteroceptionDefaut()
                    }),
                    "actionneurs", CartePaires(new object[]
                    {
                        "voix", true, "deplacement", true, "manipulation", true
                    })
                }),
                "attention", CartePaires(new object[]
                {
                    "capacite", 2.0, "seuil", 55.0,
                    "contenus", new ListeBoucle(),
                    "historique", new ListeBoucle()
                }),
                "emotions", emotions,
                "motifs", CartePaires(new object[]
                {
                    "souffrance", 10.0, "plaisir", 25.0, "doute", 15.0,
                    "ego", 20.0
                }),
                "culpabilite", CartePaires(new object[]
                {
                    "valeur", 0.0, "causes", new ListeBoucle(),
                    "reparations", new ListeBoucle(),
                    "derniere_baisse_jour", 0.0
                }),
                "monde_interieur", CartePaires(new object[]
                {
                    "cycle", 0.0, "simultane_au_vecu", true,
                    "zones", CartePaires(new object[]
                    {
                        "memoire", ZoneVirtuelle("zone-memoire",
                            "rappeler et rejouer le passe avec sa source", "rappels"),
                        "projection", ZoneVirtuelle("zone-projection",
                            "simuler des futurs et des consequences", "scenarios"),
                        "miroir", ZoneVirtuelle("zone-miroir",
                            "se representer soi, son avatar et autrui",
                            "auto_evaluation")
                    }),
                    "historique_simulations", new ListeBoucle()
                }),
                "avatar_petit_cerveau", CartePaires(new object[]
                {
                    "nom", "Avatar du petit cerveau", "lieu", "zone-miroir",
                    "etat", "present", "humeur", "calme",
                    "posture", "observe sans interrompre",
                    "ancrage", ancrage,
                    "valeur_identitaire", VecteurIdentitaire(desc),
                    "valeurs", Copier(ListeEnfant(desc, "valeurs")),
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
                "objectifs", Copier(ListeEnfant(desc, "objectifs")),
                "predictions", new ListeBoucle(),
                "monologue", new ListeBoucle(),
                "journal", new ListeBoucle(),
                "apprentissage", CartePaires(new object[]
                {
                    "conscient", CartePaires(new object[]
                    {
                        "vitesse", 0.3, "poids", new CarteBoucle(),
                        "experiences", 0.0
                    }),
                    "subconscient", CartePaires(new object[]
                    {
                        "vitesse", 0.12, "poids", new CarteBoucle(),
                        "experiences", 0.0
                    }),
                    "petit_cerveau", CartePaires(new object[]
                    {
                        "vitesse", 0.05, "poids", new CarteBoucle(),
                        "experiences", 0.0
                    }),
                    "competences", competences,
                    "preferences", new CarteBoucle(),
                    "ressentis_futurs", new CarteBoucle()
                }),
                "sommeil", CartePaires(new object[]
                {
                    "dort", false, "minutes_aujourdhui", 0.0,
                    "dernier_reve", null, "reves", new ListeBoucle(),
                    "consolidations", 0.0
                }),
                "social", CartePaires(new object[]
                {
                    "discussions", new ListeBoucle(),
                    "relations", new CarteBoucle()
                }),
                "naissance", CartePaires(new object[] { "proposition", null }),
                "pendules", CartePaires(new object[]
                {
                    "premiere", CartePaires(new object[]
                    {
                        "phase", ((long)age % 17L) / 17.0,
                        "periode_secondes", 37.0
                    }),
                    "deuxieme", CartePaires(new object[]
                    {
                        "phase", (LongueurTexte(TexteEnfant(desc, "nom", "")) % 13) / 13.0
                    }),
                    "associations", new ListeBoucle()
                }),
                "parametres", CartePaires(new object[]
                {
                    "seuil_information_globale",
                        NombreEnfant(options, "seuil_information_globale", 100.0),
                    "similarite_information_globale", 0.7
                }),
                "sources", sources
            });
            CarteBoucle initiaux = new CarteBoucle();
            string[] clesInit = new string[] { "sens", "capteurs" };
            for (int i = 0; i < clesInit.Length; i++)
            {
                if (description != null &&
                    EstCarte(description.Obtenir(clesInit[i])))
                {
                    CarteBoucle fournis =
                        (CarteBoucle)description.Obtenir(clesInit[i]);
                    string[] nomsInit = fournis.ClesTableau();
                    for (int j = 0; j < nomsInit.Length; j++)
                        initiaux.Mettre(nomsInit[j],
                                        Copier(fournis.Obtenir(nomsInit[j])));
                }
            }
            if (initiaux.Nombre > 0)
                AppliquerEffetsSens(etat,
                    AppliquerSensFournis(etat, initiaux, "vecu"));
            RecalculerObjectifsSensoriels(etat);
            return etat;
        }
        public static void FusionnerDefauts(CarteBoucle cible, CarteBoucle defaut)
        {
            string[] cles = defaut.ClesTableau();
            for (int i = 0; i < cles.Length; i++)
            {
                if (!cible.Contient(cles[i]))
                    cible.Mettre(cles[i], Copier(defaut.Obtenir(cles[i])));
                else if (EstCarte(cible.Obtenir(cles[i])) &&
                         EstCarte(defaut.Obtenir(cles[i])))
                    FusionnerDefauts((CarteBoucle)cible.Obtenir(cles[i]),
                                     (CarteBoucle)defaut.Obtenir(cles[i]));
            }
        }
        public static CarteBoucle AssurerEtat(CarteBoucle etat)
        {
            if (etat == null) return CreerEtat(null, null);
            CarteBoucle options = new CarteBoucle();
            if (etat.Contient("id")) options.Mettre("id", etat.Obtenir("id"));
            CarteBoucle defaut = CreerEtat(
                EstCarte(etat.Obtenir("description"))
                    ? (CarteBoucle)etat.Obtenir("description") : null, options);
            FusionnerDefauts(etat, defaut);
            MigrerSensEtat(etat);
            etat.Mettre("version", VersionBoucle);
            if (!EstListe(etat.Obtenir("souvenirs")))
                etat.Mettre("souvenirs", new ListeBoucle());
            ListeBoucle souvenirs = ListeEnfant(etat, "souvenirs");
            for (int i = 0; i < souvenirs.Nombre; i++)
            {
                if (!EstCarte(souvenirs.Obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.Obtenir(i);
                if (!souvenir.Contient("source")) souvenir.Mettre("source", "vecu");
                AppliquerRegleTag(souvenir);
            }
            return etat;
        }
        public static CarteBoucle Journaliser(CarteBoucle etat, string etape, object detail)
        {
            CarteBoucle temps = CarteEnfant(etat, "temps");
            CarteBoucle entree = CartePaires(new object[]
            {
                "etape", etape, "detail", TexteDe(detail, ""),
                "jour", NombreEnfant(temps, "jour", 0.0),
                "minute", NombreEnfant(temps, "minute", 480.0)
            });
            ListeBoucle journal = ListeEnfant(etat, "journal");
            journal.Ajouter(entree);
            journal.GarderDerniers(1000);
            return entree;
        }
        public static CarteBoucle AppliquerRegleTag(CarteBoucle souvenir)
        {
            if (souvenir == null) return null;
            double niveau = Borner(NombreEnfant(souvenir, "niveau", 1.0), 0.0, 10.0);
            souvenir.Mettre("niveau", niveau);
            if (niveau <= 0.0)
            {
                souvenir.Mettre("tag", null);
                souvenir.Mettre("tag_categorie", null);
            }
            else
            {
                if (LongueurTexte(TexteEnfant(souvenir, "tag", "")) == 0)
                {
                    ListeBoucle mots = EstListe(souvenir.Obtenir("mots_cles"))
                        ? (ListeBoucle)souvenir.Obtenir("mots_cles")
                        : Concepts(TexteEnfant(souvenir, "texte",
                            TexteEnfant(souvenir, "resume", "")));
                    ListeBoucle premiers = new ListeBoucle();
                    for (int i = 0; i < mots.Nombre && i < 3; i++)
                        premiers.Ajouter(mots.Obtenir(i));
                    string tag = JoindreTextes(premiers, "-");
                    souvenir.Mettre("tag", LongueurTexte(tag) > 0 ? tag : "souvenir");
                }
                souvenir.Mettre("tag_categorie",
                    niveau >= 10.0 ? "officiel" : "temporaire");
            }
            ListeBoucle tags = ListeEnfant(souvenir, "tags");
            string tagActuel = TexteEnfant(souvenir, "tag", "");
            if (LongueurTexte(tagActuel) > 0 && !tags.ContientTexte(tagActuel))
                tags.InsererPremier(tagActuel);
            return souvenir;
        }
        public static string SourceNormalisee(object source)
        {
            string s = RemplacerTexte(Normaliser(
                source == null ? "vecu" : source), " ", "-");
            if (EgalTexte(s, "vecu") || EgalTexte(s, "reel") ||
                EgalTexte(s, "experience")) return "vecu";
            if (EgalTexte(s, "imagine") || EgalTexte(s, "imagination") ||
                EgalTexte(s, "simulation")) return "imagine";
            if (EgalTexte(s, "reve") || EgalTexte(s, "reves") ||
                EgalTexte(s, "songe")) return "reve";
            if (EgalTexte(s, "information-recue") || EgalTexte(s, "recu") ||
                EgalTexte(s, "information") || EgalTexte(s, "lu") ||
                EgalTexte(s, "entendu")) return "information-recue";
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
        public static readonly string[] SensCanoniquesBoucle = new string[]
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
        public static readonly string[] CategoriesSensBoucle = new string[]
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
        public static int IndiceSens(string cle)
        {
            for (int i = 0; i < SensCanoniquesBoucle.Length; i++)
                if (EgalTexte(SensCanoniquesBoucle[i], cle)) return i;
            return -1;
        }
        public static string CategorieSens(string cle)
        {
            int i = IndiceSens(cle);
            return i < 0 ? "" : CategoriesSensBoucle[i];
        }
        public static CarteBoucle SensDefaut(string cle)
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
            int i = IndiceSens(cle);
            object valeur = null;
            double intensite = 0.0;
            if (EgalTexte(cle, "proprioception"))
            {
                valeur = "debout";
                intensite = 0.95;
            }
            else if (EgalTexte(cle, "equilibre"))
            {
                valeur = 0.95;
                intensite = 0.95;
            }
            else if (EgalTexte(cle, "agence-corps"))
            {
                valeur = "soi";
                intensite = 0.9;
            }
            return CartePaires(new object[]
            {
                "valeur", valeur, "intensite", intensite,
                "fiabilite", i < 0 ? 0.85 : fiabilites[i],
                "seuil", i < 0 ? 0.1 : seuils[i],
                "adaptation", i < 0 ? 0.0 : adaptations[i],
                "source", "vecu", "categorie", CategorieSens(cle)
            });
        }
        public static CarteBoucle CreerCapteursSens()
        {
            CarteBoucle capteurs = new CarteBoucle();
            for (int i = 0; i < SensCanoniquesBoucle.Length; i++)
                capteurs.Mettre(SensCanoniquesBoucle[i],
                                SensDefaut(SensCanoniquesBoucle[i]));
            return capteurs;
        }
        public static ListeBoucle AgregatInteroception()
        {
            ListeBoucle liste = new ListeBoucle();
            for (int i = 0; i < SensCanoniquesBoucle.Length; i++)
                if (EgalTexte(CategoriesSensBoucle[i], "interoception"))
                    liste.Ajouter(SensCanoniquesBoucle[i]);
            return liste;
        }
        public static CarteBoucle AliasInteroceptionDefaut()
        {
            return CartePaires(new object[]
            {
                "valeur", null, "intensite", 0.0, "fiabilite", 0.85,
                "seuil", 0.1, "adaptation", 0.0, "source", "vecu",
                "categorie", "alias-herite-agrege",
                "agrege_de", AgregatInteroception(),
                "compte_dans_couverture", false,
                "documentation", "ancien capteur agrege interoception, " +
                    "remplace par les sens interoceptifs detailles ; " +
                    "alias herite preserve, non compte dans les 30 sens"
            });
        }
        public static double NiveauSens(CarteBoucle sens)
        {
            if (EstNombre(sens.Obtenir("valeur")))
                return Borner(NombreEnfant(sens, "valeur", 0.0), 0.0, 1.0);
            return Borner(NombreEnfant(sens, "intensite", 0.0), 0.0, 1.0);
        }
        public static bool SensPercu(CarteBoucle sens)
        {
            double intensite = Borner(
                NombreEnfant(sens, "intensite", 0.0), 0.0, 1.0);
            return intensite > 0.0 && intensite >= Borner(
                NombreEnfant(sens, "seuil", 0.0), 0.0, 1.0);
        }
        public static double IntensiteEffectiveSens(CarteBoucle sens)
        {
            if (!SensPercu(sens)) return 0.0;
            return Arrondir(NiveauSens(sens) *
                Borner(NombreEnfant(sens, "fiabilite", 0.0), 0.0, 1.0) *
                (1.0 - Borner(NombreEnfant(sens, "adaptation", 0.0),
                              0.0, 1.0) / 2.0), 4);
        }
        public static CarteBoucle NormaliserSens(string cle, CarteBoucle sens)
        {
            CarteBoucle defaut = SensDefaut(cle);
            string[] champs = new string[]
            {
                "valeur", "intensite", "fiabilite", "seuil", "adaptation",
                "source", "categorie"
            };
            for (int i = 0; i < champs.Length; i++)
                if (!sens.Contient(champs[i]))
                    sens.Mettre(champs[i], Copier(defaut.Obtenir(champs[i])));
            string[] gradues = new string[]
                { "intensite", "fiabilite", "seuil", "adaptation" };
            for (int i = 0; i < gradues.Length; i++)
                sens.Mettre(gradues[i], Borner(
                    NombreEnfant(sens, gradues[i],
                                 NombreEnfant(defaut, gradues[i], 0.0)),
                    0.0, 1.0));
            sens.Mettre("source", SourceNormalisee(sens.Obtenir("source")));
            sens.Mettre("categorie", CategorieSens(cle));
            return sens;
        }
        public static CarteBoucle MigrerSensEtat(CarteBoucle etat)
        {
            CarteBoucle corps = CarteEnfant(etat, "corps");
            CarteBoucle capteurs = CarteEnfant(corps, "capteurs");
            CarteBoucle alias = CarteEnfant(corps, "alias_herites");
            if (capteurs.Contient("interoception"))
            {
                object ancienObjet = capteurs.Obtenir("interoception");
                capteurs.Supprimer("interoception");
                CarteBoucle ancien = EstCarte(ancienObjet)
                    ? (CarteBoucle)ancienObjet
                    : CartePaires(new object[] { "valeur", ancienObjet });
                CarteBoucle existant = EstCarte(alias.Obtenir("interoception"))
                    ? (CarteBoucle)alias.Obtenir("interoception") : null;
                bool existantRempli = existant != null &&
                    (existant.Obtenir("valeur") != null ||
                     NombreEnfant(existant, "intensite", 0.0) > 0.0);
                CarteBoucle baseAlias = existantRempli ? existant : ancien;
                CarteBoucle conserve = AliasInteroceptionDefaut();
                string[] clesBase = baseAlias.ClesTableau();
                for (int i = 0; i < clesBase.Length; i++)
                    conserve.Mettre(clesBase[i],
                                    Copier(baseAlias.Obtenir(clesBase[i])));
                string[] gradues = new string[]
                    { "intensite", "fiabilite", "seuil", "adaptation" };
                for (int i = 0; i < gradues.Length; i++)
                    conserve.Mettre(gradues[i], Borner(
                        NombreEnfant(conserve, gradues[i], 0.0), 0.0, 1.0));
                conserve.Mettre("source",
                    SourceNormalisee(conserve.Obtenir("source")));
                conserve.Mettre("categorie", "alias-herite-agrege");
                conserve.Mettre("agrege_de", AgregatInteroception());
                conserve.Mettre("compte_dans_couverture", false);
                if (LongueurTexte(TexteEnfant(
                        conserve, "documentation", "")) == 0)
                    conserve.Mettre("documentation", TexteEnfant(
                        AliasInteroceptionDefaut(), "documentation", ""));
                alias.Mettre("interoception", conserve);
            }
            else if (!alias.Contient("interoception"))
                alias.Mettre("interoception", AliasInteroceptionDefaut());
            for (int i = 0; i < SensCanoniquesBoucle.Length; i++)
            {
                string cle = SensCanoniquesBoucle[i];
                if (!capteurs.Contient(cle))
                    capteurs.Mettre(cle, SensDefaut(cle));
                else if (EstCarte(capteurs.Obtenir(cle)))
                    NormaliserSens(cle, (CarteBoucle)capteurs.Obtenir(cle));
                else
                    capteurs.Mettre(cle, NormaliserSens(cle,
                        CartePaires(new object[]
                            { "valeur", capteurs.Obtenir(cle) })));
            }
            return etat;
        }
        public static CarteBoucle CouvertureSensEtat(CarteBoucle etat)
        {
            AssurerEtat(etat);
            CarteBoucle capteurs = CarteEnfant(
                CarteEnfant(etat, "corps"), "capteurs");
            int presents = 0;
            double sommeFiabilite = 0.0;
            string[] categories = new string[]
            {
                "recepteurs-externes", "proprio-vestibulaire",
                "interoception", "perception-integree"
            };
            CarteBoucle parCategorie = new CarteBoucle();
            ListeBoucle manquants = new ListeBoucle();
            for (int c = 0; c < categories.Length; c++)
            {
                int presentsCat = 0;
                int totalCat = 0;
                for (int i = 0; i < SensCanoniquesBoucle.Length; i++)
                {
                    if (!EgalTexte(CategoriesSensBoucle[i], categories[c]))
                        continue;
                    totalCat = totalCat + 1;
                    if (capteurs.Contient(SensCanoniquesBoucle[i]))
                        presentsCat = presentsCat + 1;
                }
                parCategorie.Mettre(categories[c], CartePaires(new object[]
                {
                    "presents", (double)presentsCat,
                    "total", (double)totalCat
                }));
            }
            for (int i = 0; i < SensCanoniquesBoucle.Length; i++)
            {
                string cle = SensCanoniquesBoucle[i];
                if (capteurs.Contient(cle))
                {
                    presents = presents + 1;
                    sommeFiabilite = sommeFiabilite + NombreEnfant(
                        CarteEnfant(capteurs, cle), "fiabilite", 0.0);
                }
                else manquants.Ajouter(cle);
            }
            CarteBoucle alias = CarteEnfant(
                CarteEnfant(etat, "corps"), "alias_herites");
            ListeBoucle aliasListe = new ListeBoucle();
            string[] clesAlias = alias.ClesTableau();
            for (int i = 0; i < clesAlias.Length; i++)
                aliasListe.Ajouter(clesAlias[i]);
            return CartePaires(new object[]
            {
                "presents", (double)presents,
                "total", (double)SensCanoniquesBoucle.Length,
                "couverture", EntierTexte(presents) + "/" +
                    EntierTexte(SensCanoniquesBoucle.Length),
                "par_categorie", parCategorie,
                "manquants", manquants,
                "alias_herites", aliasListe,
                "alias_compte_dans_couverture", false,
                "fiabilite_moyenne", presents > 0
                    ? Arrondir(sommeFiabilite / presents, 4) : 0.0
            });
        }
        public static CarteBoucle LireSensEtat(CarteBoucle etat, string nom)
        {
            AssurerEtat(etat);
            CarteBoucle corps = CarteEnfant(etat, "corps");
            if (nom == null)
            {
                CarteBoucle outSens = new CarteBoucle();
                CarteBoucle capteurs = CarteEnfant(corps, "capteurs");
                for (int i = 0; i < SensCanoniquesBoucle.Length; i++)
                    outSens.Mettre(SensCanoniquesBoucle[i], Copier(
                        capteurs.Obtenir(SensCanoniquesBoucle[i])));
                return outSens;
            }
            if (EgalTexte(nom, "interoception"))
                return CopierCarte(CarteEnfant(
                    CarteEnfant(corps, "alias_herites"), "interoception"));
            if (IndiceSens(nom) < 0)
                return CartePaires(new object[]
                {
                    "erreur", "sens inconnu : " + nom, "refusee", true
                });
            return CopierCarte(CarteEnfant(
                CarteEnfant(corps, "capteurs"), nom));
        }
        public static ListeBoucle AppliquerSensFournis(
            CarteBoucle etat, CarteBoucle fournis, string sourceDefaut)
        {
            MigrerSensEtat(etat);
            ListeBoucle modifies = new ListeBoucle();
            if (fournis == null) return modifies;
            CarteBoucle corps = CarteEnfant(etat, "corps");
            CarteBoucle capteurs = CarteEnfant(corps, "capteurs");
            string[] noms = fournis.ClesTableau();
            for (int i = 0; i < noms.Length; i++)
            {
                string nom = noms[i];
                object valeur = fournis.Obtenir(nom);
                if (EgalTexte(nom, "interoception"))
                {
                    CarteBoucle alias = CarteEnfant(
                        CarteEnfant(corps, "alias_herites"),
                        "interoception");
                    if (EstCarte(valeur))
                    {
                        CarteBoucle detail = (CarteBoucle)valeur;
                        string[] cles = detail.ClesTableau();
                        for (int j = 0; j < cles.Length; j++)
                            alias.Mettre(cles[j],
                                         Copier(detail.Obtenir(cles[j])));
                    }
                    else alias.Mettre("valeur", Copier(valeur));
                    string[] gradues = new string[]
                        { "intensite", "fiabilite", "seuil", "adaptation" };
                    for (int j = 0; j < gradues.Length; j++)
                        alias.Mettre(gradues[j], Borner(
                            NombreEnfant(alias, gradues[j], 0.0), 0.0, 1.0));
                    alias.Mettre("source", SourceNormalisee(
                        alias.Contient("source")
                            ? alias.Obtenir("source") : sourceDefaut));
                    alias.Mettre("categorie", "alias-herite-agrege");
                    alias.Mettre("compte_dans_couverture", false);
                    continue;
                }
                if (IndiceSens(nom) < 0) continue;
                CarteBoucle sens = CarteEnfant(capteurs, nom);
                if (EstCarte(valeur))
                {
                    CarteBoucle detail = (CarteBoucle)valeur;
                    string[] champs = new string[]
                    {
                        "valeur", "intensite", "fiabilite", "seuil",
                        "adaptation", "source"
                    };
                    for (int j = 0; j < champs.Length; j++)
                        if (detail.Contient(champs[j]))
                            sens.Mettre(champs[j],
                                        Copier(detail.Obtenir(champs[j])));
                    if (detail.Contient("valeur") &&
                        !detail.Contient("intensite") &&
                        EstNombre(detail.Obtenir("valeur")))
                        sens.Mettre("intensite", Borner(
                            NombreEnfant(detail, "valeur", 0.0), 0.0, 1.0));
                    if (!detail.Contient("source"))
                        sens.Mettre("source",
                                    SourceNormalisee(sourceDefaut));
                }
                else
                {
                    sens.Mettre("valeur", Copier(valeur));
                    sens.Mettre("source", SourceNormalisee(sourceDefaut));
                    if (EstNombre(valeur))
                        sens.Mettre("intensite", Borner(
                            NombreDe(valeur, 0.0), 0.0, 1.0));
                    else if (NombreEnfant(sens, "intensite", 0.0) <= 0.0)
                        sens.Mettre("intensite", Maximum(
                            NombreEnfant(sens, "seuil", 0.0), 0.5));
                }
                NormaliserSens(nom, sens);
                modifies.Ajouter(nom);
            }
            return modifies;
        }
        public static CarteBoucle ObjectifSensoriel(
            string sens, string texte, double priorite)
        {
            return CartePaires(new object[]
            {
                "cerveau", "petit_cerveau", "texte", texte,
                "priorite", Arrondir(Borner(priorite, 0.0, 100.0), 2),
                "horizon", "corps", "sens", sens
            });
        }
        public static ListeBoucle RecalculerObjectifsSensoriels(
            CarteBoucle etat)
        {
            MigrerSensEtat(etat);
            CarteBoucle corps = CarteEnfant(etat, "corps");
            CarteBoucle capteurs = CarteEnfant(corps, "capteurs");
            ListeBoucle objectifs = new ListeBoucle();
            string[][] soulagements = new string[][]
            {
                new string[] { "douleur-mecanique",
                    "soulager la douleur mecanique" },
                new string[] { "douleur-thermique",
                    "soulager la douleur thermique" },
                new string[] { "douleur-chimique",
                    "soulager la douleur chimique" },
                new string[] { "demangeaison",
                    "soulager la demangeaison" },
                new string[] { "nausee",
                    "soulager la nausee et se reposer" }
            };
            double douleurMax = -1.0;
            for (int i = 0; i < 3; i++)
            {
                CarteBoucle sens = CarteEnfant(capteurs, soulagements[i][0]);
                if (SensPercu(sens) && NiveauSens(sens) > douleurMax)
                    douleurMax = NiveauSens(sens);
            }
            if (douleurMax >= 0.0)
                corps.Mettre("douleur", Borner(douleurMax * 100.0, 0.0, 100.0));
            for (int i = 0; i < soulagements.Length; i++)
            {
                CarteBoucle sens = CarteEnfant(capteurs, soulagements[i][0]);
                if (SensPercu(sens) && NiveauSens(sens) >= 0.35)
                    objectifs.Ajouter(ObjectifSensoriel(
                        soulagements[i][0], soulagements[i][1],
                        70.0 + 30.0 * NiveauSens(sens)));
            }
            CarteBoucle sensFaim = CarteEnfant(capteurs, "faim");
            if (SensPercu(sensFaim))
            {
                corps.Mettre("faim",
                    Borner(NiveauSens(sensFaim) * 100.0, 0.0, 100.0));
                if (NiveauSens(sensFaim) >= 0.5)
                    objectifs.Ajouter(ObjectifSensoriel("faim",
                        "manger pour restaurer l energie",
                        65.0 + 30.0 * NiveauSens(sensFaim)));
            }
            CarteBoucle sensSoif = CarteEnfant(capteurs, "soif");
            if (SensPercu(sensSoif))
            {
                corps.Mettre("soif",
                    Borner(NiveauSens(sensSoif) * 100.0, 0.0, 100.0));
                if (NiveauSens(sensSoif) >= 0.5)
                    objectifs.Ajouter(ObjectifSensoriel("soif",
                        "boire pour s hydrater",
                        65.0 + 30.0 * NiveauSens(sensSoif)));
            }
            CarteBoucle sensSatiete = CarteEnfant(capteurs, "satiete");
            if (SensPercu(sensSatiete) && NiveauSens(sensSatiete) >= 0.7)
                objectifs.Ajouter(ObjectifSensoriel("satiete",
                    "cesser de manger, satiete atteinte",
                    55.0 + 20.0 * NiveauSens(sensSatiete)));
            CarteBoucle sensFatigue = CarteEnfant(capteurs, "fatigue");
            if (SensPercu(sensFatigue))
            {
                corps.Mettre("fatigue",
                    Borner(NiveauSens(sensFatigue) * 100.0, 0.0, 100.0));
                if (NiveauSens(sensFatigue) >= 0.5)
                    objectifs.Ajouter(ObjectifSensoriel("fatigue",
                        "se reposer et consolider",
                        65.0 + 30.0 * NiveauSens(sensFatigue)));
            }
            CarteBoucle sensEnergie = CarteEnfant(capteurs, "energie-glycemie");
            if (SensPercu(sensEnergie))
            {
                corps.Mettre("energie",
                    Borner(NiveauSens(sensEnergie) * 100.0, 0.0, 100.0));
                if (NiveauSens(sensEnergie) <= 0.3)
                    objectifs.Ajouter(ObjectifSensoriel("energie-glycemie",
                        "se reposer et restaurer l energie",
                        90.0 - 30.0 * NiveauSens(sensEnergie)));
            }
            bool prudent = false;
            string[] clesEquilibre = new string[]
                { "equilibre", "proprioception" };
            for (int i = 0; i < clesEquilibre.Length; i++)
            {
                CarteBoucle sens = CarteEnfant(capteurs, clesEquilibre[i]);
                if (SensPercu(sens) && NiveauSens(sens) <= 0.45)
                {
                    prudent = true;
                    objectifs.Ajouter(ObjectifSensoriel(clesEquilibre[i],
                        "posture et deplacement prudents, retrouver " +
                        "l equilibre", 82.0 - 20.0 * NiveauSens(sens)));
                }
            }
            corps.Mettre("deplacement_prudent", prudent);
            corps.Mettre("posture", prudent ? "prudente" : "normale");
            string[][] besoins = new string[][]
            {
                new string[] { "besoin-uriner", "aller uriner" },
                new string[] { "besoin-defequer", "aller a la selle" }
            };
            for (int i = 0; i < besoins.Length; i++)
            {
                CarteBoucle sens = CarteEnfant(capteurs, besoins[i][0]);
                if (SensPercu(sens) && NiveauSens(sens) >= 0.5)
                    objectifs.Ajouter(ObjectifSensoriel(
                        besoins[i][0], besoins[i][1],
                        60.0 + 30.0 * NiveauSens(sens)));
            }
            string[] clesCalme = new string[]
                { "respiration", "rythme-cardiaque", "tension-viscerale" };
            for (int i = 0; i < clesCalme.Length; i++)
            {
                CarteBoucle sens = CarteEnfant(capteurs, clesCalme[i]);
                if (SensPercu(sens) && NiveauSens(sens) >= 0.75)
                    objectifs.Ajouter(ObjectifSensoriel(clesCalme[i],
                        "ralentir la respiration et retrouver le calme",
                        62.0 + 25.0 * NiveauSens(sens)));
            }
            string[][] thermiques = new string[][]
            {
                new string[] { "chaleur", "se rafraichir" },
                new string[] { "froid", "se rechauffer" }
            };
            for (int i = 0; i < thermiques.Length; i++)
            {
                CarteBoucle sens = CarteEnfant(capteurs, thermiques[i][0]);
                if (SensPercu(sens) && NiveauSens(sens) >= 0.75)
                    objectifs.Ajouter(ObjectifSensoriel(
                        thermiques[i][0], thermiques[i][1],
                        60.0 + 25.0 * NiveauSens(sens)));
            }
            CarteBoucle sensAgence = CarteEnfant(capteurs, "agence-corps");
            if (SensPercu(sensAgence))
            {
                string attribution = NiveauSens(sensAgence) >= 0.45
                    ? "soi" : "incertaine";
                corps.Mettre("attribution_corps", attribution);
                CarteEnfant(corps, "schema").Mettre(
                    "proprietaire", attribution);
                CarteEnfant(etat, "avatar_petit_cerveau").Mettre(
                    "attribution_corps", attribution);
                if (NiveauSens(sensAgence) < 0.45)
                    objectifs.Ajouter(ObjectifSensoriel("agence-corps",
                        "verifier l attribution du corps et de l avatar",
                        80.0 - 25.0 * NiveauSens(sensAgence)));
            }
            TrierParNombreDesc(objectifs, "priorite");
            corps.Mettre("objectifs_sensoriels", objectifs);
            return objectifs;
        }
        public static void AjusterMotifSens(
            CarteBoucle etat, string nom, double delta)
        {
            CarteBoucle motifs = CarteEnfant(etat, "motifs");
            motifs.Mettre(nom, Borner(
                NombreEnfant(motifs, nom, 0.0) + delta, 0.0, 100.0));
        }
        public static void AjusterEmotionSens(
            CarteBoucle etat, string nom, double delta)
        {
            CarteBoucle emotion = CarteEnfant(
                CarteEnfant(etat, "emotions"), nom);
            emotion.Mettre("intensite", Borner(
                NombreEnfant(emotion, "intensite", 0.0) + delta,
                0.0, 100.0));
        }
        public static CarteBoucle AppliquerEffetsSens(
            CarteBoucle etat, ListeBoucle modifies)
        {
            CarteBoucle capteurs = CarteEnfant(
                CarteEnfant(etat, "corps"), "capteurs");
            ListeBoucle effets = new ListeBoucle();
            for (int i = 0; modifies != null && i < modifies.Nombre; i++)
            {
                string cle = TexteDe(modifies.Obtenir(i), "");
                if (!capteurs.Contient(cle)) continue;
                CarteBoucle sens = CarteEnfant(capteurs, cle);
                if (!SensPercu(sens)) continue;
                double n = NiveauSens(sens);
                double eff = IntensiteEffectiveSens(sens);
                if (EgalTexte(cle, "douleur-mecanique") ||
                    EgalTexte(cle, "douleur-thermique") ||
                    EgalTexte(cle, "douleur-chimique") ||
                    EgalTexte(cle, "demangeaison") ||
                    EgalTexte(cle, "nausee"))
                {
                    AjusterMotifSens(etat, "souffrance", 28.0 * eff);
                    AjusterEmotionSens(etat, "anxiete", 18.0 * eff);
                    AjusterEmotionSens(etat, "calme", -14.0 * eff);
                    effets.Ajouter(cle +
                        ": souffrance et objectif de soulagement");
                }
                else if (EgalTexte(cle, "faim"))
                {
                    AjusterEmotionSens(etat, "faim", 30.0 * eff);
                    effets.Ajouter(
                        "faim: faim corporelle et objectif manger");
                }
                else if (EgalTexte(cle, "soif"))
                    effets.Ajouter(
                        "soif: soif corporelle et objectif boire");
                else if (EgalTexte(cle, "satiete") && n >= 0.7)
                {
                    CarteBoucle faimSens = CarteEnfant(capteurs, "faim");
                    faimSens.Mettre("intensite", Borner(
                        NombreEnfant(faimSens, "intensite", 0.0) * (1.0 - n),
                        0.0, 1.0));
                    if (EstNombre(faimSens.Obtenir("valeur")))
                        faimSens.Mettre("valeur", Borner(
                            NombreEnfant(faimSens, "valeur", 0.0) * (1.0 - n),
                            0.0, 1.0));
                    effets.Ajouter("satiete: faim reduite");
                }
                else if (EgalTexte(cle, "fatigue"))
                {
                    AjusterEmotionSens(etat, "fatigue", 30.0 * eff);
                    effets.Ajouter(
                        "fatigue: fatigue corporelle et objectif repos");
                }
                else if (EgalTexte(cle, "energie-glycemie") && n <= 0.3)
                {
                    AjusterEmotionSens(etat, "fatigue", 20.0 * (1.0 - n));
                    effets.Ajouter(
                        "energie-glycemie basse: objectif repos");
                }
                else if ((EgalTexte(cle, "equilibre") ||
                          EgalTexte(cle, "proprioception")) && n <= 0.45)
                {
                    AjusterMotifSens(etat, "doute", 12.0 * (1.0 - n));
                    effets.Ajouter(cle +
                        " bas: posture et deplacement prudents");
                }
                else if (EgalTexte(cle, "respiration") ||
                         EgalTexte(cle, "rythme-cardiaque") ||
                         EgalTexte(cle, "tension-viscerale"))
                {
                    if (n >= 0.75)
                    {
                        AjusterEmotionSens(etat, "anxiete", 24.0 * eff);
                        AjusterEmotionSens(etat, "calme", -16.0 * eff);
                        AjusterMotifSens(etat, "doute", 10.0 * eff);
                        effets.Ajouter(cle + " eleve: anxiete");
                    }
                    else if (n <= 0.35)
                    {
                        AjusterEmotionSens(etat, "calme", 18.0 * (1.0 - n));
                        AjusterEmotionSens(etat, "anxiete",
                                           -14.0 * (1.0 - n));
                        effets.Ajouter(cle + " calme: apaisement");
                    }
                }
                else if (EgalTexte(cle, "agence-corps"))
                {
                    if (n < 0.45)
                    {
                        AjusterMotifSens(etat, "doute", 16.0 * (1.0 - n));
                        effets.Ajouter("agence-corps faible: attribution " +
                            "incertaine, avatar a verifier");
                    }
                    else
                    {
                        AjusterMotifSens(etat, "ego", 6.0 * eff);
                        effets.Ajouter("agence-corps: corps attribue a " +
                            "soi, avatar coherent");
                    }
                }
            }
            ListeBoucle objectifs = RecalculerObjectifsSensoriels(etat);
            CarteEnfant(etat, "corps").Mettre(
                "derniers_effets_sensoriels", effets);
            return CartePaires(new object[]
            {
                "effets", effets, "objectifs_sensoriels", objectifs
            });
        }
        public static CarteBoucle EcrireSensEtat(
            CarteBoucle etat, string nom, CarteBoucle detail)
        {
            AssurerEtat(etat);
            if (!EgalTexte(nom, "interoception") && IndiceSens(nom) < 0)
                return CartePaires(new object[]
                {
                    "erreur", "sens inconnu : " + nom, "refusee", true
                });
            CarteBoucle fournis = new CarteBoucle();
            fournis.Mettre(nom, detail == null ? new CarteBoucle() : detail);
            ListeBoucle modifies = AppliquerSensFournis(etat, fournis,
                detail == null ? "vecu"
                    : TexteEnfant(detail, "source", "vecu"));
            CarteBoucle resultat = AppliquerEffetsSens(etat, modifies);
            return CartePaires(new object[]
            {
                "sens", LireSensEtat(etat, nom),
                "effets", ListeEnfant(resultat, "effets"),
                "objectifs_sensoriels",
                    ListeEnfant(resultat, "objectifs_sensoriels"),
                "couverture", CouvertureSensEtat(etat)
            });
        }
        public static void ReduireSensEtat(
            CarteBoucle etat, string cle, double delta)
        {
            CarteBoucle sens = CarteEnfant(
                CarteEnfant(CarteEnfant(etat, "corps"), "capteurs"), cle);
            sens.Mettre("intensite", Borner(
                NombreEnfant(sens, "intensite", 0.0) - delta, 0.0, 1.0));
            if (EstNombre(sens.Obtenir("valeur")))
                sens.Mettre("valeur", Borner(
                    NombreEnfant(sens, "valeur", 0.0) - delta, 0.0, 1.0));
        }
        public static void SynchroniserSensDepuisCorps(CarteBoucle etat)
        {
            CarteBoucle corps = CarteEnfant(etat, "corps");
            CarteBoucle capteurs = CarteEnfant(corps, "capteurs");
            string[][] paires = new string[][]
            {
                new string[] { "faim", "faim" },
                new string[] { "fatigue", "fatigue" },
                new string[] { "energie-glycemie", "energie" }
            };
            for (int i = 0; i < paires.Length; i++)
            {
                CarteBoucle sens = CarteEnfant(capteurs, paires[i][0]);
                double niveau = Borner(
                    NombreEnfant(corps, paires[i][1], 0.0) / 100.0,
                    0.0, 1.0);
                sens.Mettre("intensite", niveau);
                if (EstNombre(sens.Obtenir("valeur")))
                    sens.Mettre("valeur", niveau);
            }
            RecalculerObjectifsSensoriels(etat);
        }

        // ------------------------------------------------ perception/ressenti
        public static CarteBoucle EmotionDepuisEvenement(CarteBoucle etat, CarteBoucle evenement)
        {
            string norm = Normaliser(TexteEnfant(evenement, "texte", "") + " " +
                                     TexteEnfant(evenement, "description", ""));
            string[][] table = new string[][]
            {
                new string[] { "joie", "joie", "heureux", "bonheur", "reussite", "bravo", "merci" },
                new string[] { "tristesse", "triste", "perte", "deuil", "pleure" },
                new string[] { "peur", "peur", "danger", "menace", "effraye" },
                new string[] { "colere", "colere", "injuste", "furieux", "enerve" },
                new string[] { "surprise", "surprise", "inattendu", "soudain" },
                new string[] { "honte", "honte", "humilie" },
                new string[] { "culpabilite", "coupable", "ma faute", "regret" },
                new string[] { "fierte", "fierte", "fier", "fiere", "accompli" },
                new string[] { "amour", "amour", "tendresse", "affection" },
                new string[] { "ennui", "ennui", "monotone" },
                new string[] { "espoir", "espoir", "demain", "possible" },
                new string[] { "anxiete", "anxiete", "angoisse", "inquiet" },
                new string[] { "gratitude", "gratitude", "reconnaissant" },
                new string[] { "solitude", "seul", "seule", "solitude" },
                new string[] { "frustration", "frustration", "bloque", "echec" },
                new string[] { "jalousie", "jaloux", "jalouse", "jalousie" },
                new string[] { "doute", "doute", "incertain", "peut etre" },
                new string[] { "faim", "faim", "manger", "nourriture" },
                new string[] { "fatigue", "fatigue", "epuise", "sommeil" },
                new string[] { "confiance", "confiance", "certain" },
                new string[] { "anticipation", "anticipation", "attends", "preparer" },
                new string[] { "mepris", "mepris" },
                new string[] { "tendresse", "tendresse", "doucement" },
                new string[] { "soulagement", "soulagement", "enfin", "apaise" },
                new string[] { "degout", "degout", "repugnant" }
            };
            string choisie = "calme";
            double meilleurScore = 0.0;
            CarteBoucle ressentis = CarteEnfant(
                CarteEnfant(etat, "apprentissage"), "ressentis_futurs");
            for (int i = 0; i < table.Length; i++)
            {
                double score = 0.0;
                for (int j = 1; j < table[i].Length; j++)
                    if (ContientMotif(norm, table[i][j])) score = score + 1.0;
                score = score + NombreEnfant(ressentis, table[i][0], 0.0);
                if (score > meilleurScore)
                {
                    meilleurScore = score;
                    choisie = table[i][0];
                }
            }
            string emotionImposee = TexteEnfant(evenement, "emotion", "");
            for (int i = 0; i < EmotionsBoucle.Length; i++)
                if (EgalTexte(emotionImposee, EmotionsBoucle[i]))
                    choisie = emotionImposee;
            double intensite = Borner(
                NombreEnfant(evenement, "intensite", 35.0 + meilleurScore * 12.0),
                0.0, 100.0);
            string cause = TexteEnfant(evenement, "texte", "");
            if (LongueurTexte(cause) == 0)
                cause = TexteEnfant(evenement, "description", "evenement");
            return CartePaires(new object[]
            {
                "emotion", choisie, "intensite", intensite, "cause", cause
            });
        }
        public static CarteBoucle AppliquerEmotion(CarteBoucle etat, CarteBoucle reaction)
        {
            string nom = TexteEnfant(reaction, "emotion", "calme");
            CarteBoucle emotion = CarteEnfant(CarteEnfant(etat, "emotions"), nom);
            double intensite = NombreEnfant(reaction, "intensite", 0.0);
            emotion.Mettre("intensite", Borner(
                Maximum(NombreEnfant(emotion, "intensite", 0.0) * 0.65, intensite),
                0.0, 100.0));
            emotion.Mettre("cause", TexteEnfant(reaction, "cause", ""));
            string motif = "";
            double delta = 0.0;
            if (EgalTexte(nom, "joie")) { motif = "plaisir"; delta = 18.0; }
            else if (EgalTexte(nom, "fierte")) { motif = "plaisir"; delta = 12.0; }
            else if (EgalTexte(nom, "amour")) { motif = "plaisir"; delta = 16.0; }
            else if (EgalTexte(nom, "tendresse")) { motif = "plaisir"; delta = 14.0; }
            else if (EgalTexte(nom, "gratitude")) { motif = "plaisir"; delta = 12.0; }
            else if (EgalTexte(nom, "espoir")) { motif = "plaisir"; delta = 10.0; }
            else if (EgalTexte(nom, "confiance")) { motif = "plaisir"; delta = 10.0; }
            else if (EgalTexte(nom, "soulagement")) { motif = "plaisir"; delta = 12.0; }
            else if (EgalTexte(nom, "tristesse")) { motif = "souffrance"; delta = 14.0; }
            else if (EgalTexte(nom, "peur")) { motif = "souffrance"; delta = 16.0; }
            else if (EgalTexte(nom, "colere")) { motif = "souffrance"; delta = 12.0; }
            else if (EgalTexte(nom, "honte")) { motif = "souffrance"; delta = 14.0; }
            else if (EgalTexte(nom, "culpabilite")) { motif = "souffrance"; delta = 12.0; }
            else if (EgalTexte(nom, "frustration")) { motif = "souffrance"; delta = 10.0; }
            else if (EgalTexte(nom, "anxiete")) { motif = "doute"; delta = 12.0; }
            else if (EgalTexte(nom, "doute")) { motif = "doute"; delta = 12.0; }
            else if (EgalTexte(nom, "surprise")) { motif = "doute"; delta = 6.0; }
            CarteBoucle motifs = CarteEnfant(etat, "motifs");
            if (LongueurTexte(motif) > 0)
                motifs.Mettre(motif, Borner(
                    NombreEnfant(motifs, motif, 0.0) + delta * intensite / 50.0,
                    0.0, 100.0));
            if (EgalTexte(nom, "fierte") || EgalTexte(nom, "joie"))
                motifs.Mettre("ego", Borner(NombreEnfant(motifs, "ego", 0.0) + 4.0, 0.0, 100.0));
            if (EgalTexte(nom, "honte") || EgalTexte(nom, "culpabilite"))
                motifs.Mettre("ego", Borner(NombreEnfant(motifs, "ego", 0.0) - 5.0, 0.0, 100.0));
            return reaction;
        }
        public static ListeBoucle ChercherSouvenirsEtat(CarteBoucle etat, object requete, CarteBoucle options)
        {
            if (options == null) options = new CarteBoucle();
            ListeBoucle conceptsRequete = Concepts(requete);
            ListeBoucle resultats = new ListeBoucle();
            ListeBoucle souvenirs = ListeEnfant(etat, "souvenirs");
            double seuil = NombreEnfant(options, "seuil", 0.12);
            string sourceVoulue = TexteEnfant(options, "source", "");
            ListeBoucle sourcesVoulues = EstListe(options.Obtenir("sources"))
                ? (ListeBoucle)options.Obtenir("sources") : null;
            for (int i = 0; i < souvenirs.Nombre; i++)
            {
                if (!EstCarte(souvenirs.Obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.Obtenir(i);
                ListeBoucle conceptsSouvenir = EstListe(souvenir.Obtenir("concepts"))
                    ? (ListeBoucle)souvenir.Obtenir("concepts")
                    : Concepts(TexteEnfant(souvenir, "texte", ""));
                double sim = Arrondir(Similarite(conceptsRequete, conceptsSouvenir), 4);
                if (sim < seuil) continue;
                if (LongueurTexte(sourceVoulue) > 0 &&
                    !EgalTexte(TexteEnfant(souvenir, "source", ""),
                               SourceNormalisee(sourceVoulue))) continue;
                if (sourcesVoulues != null &&
                    !sourcesVoulues.ContientTexte(TexteEnfant(souvenir, "source", "")))
                    continue;
                resultats.Ajouter(CartePaires(new object[]
                    { "souvenir", souvenir, "similarite", sim }));
            }
            TrierParNombreDesc(resultats, "similarite");
            resultats.GarderPremiers((int)NombreEnfant(options, "limite", 8.0));
            return resultats;
        }
        public static CarteBoucle AjouterPredictionEtat(CarteBoucle etat, string cle, object valeurPrevue, double confiance)
        {
            AssurerEtat(etat);
            ListeBoucle predictions = ListeEnfant(etat, "predictions");
            double jour = NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0);
            CarteBoucle prediction = CartePaires(new object[]
            {
                "id", "prediction-" + EntierTexte(predictions.Nombre + 1),
                "cle", cle == null ? "" : cle,
                "valeur_prevue", Copier(valeurPrevue),
                "confiance", Borner(confiance, 0.0, 1.0),
                "cree_jour", jour, "echeance_jour", jour + 1.0,
                "statut", "en-attente", "observation", null,
                "erreur", null, "surprise", null
            });
            predictions.Ajouter(prediction);
            return CopierCarte(prediction);
        }
        public static CarteBoucle PercevoirEtat(CarteBoucle etat, CarteBoucle evenement, CarteBoucle options)
        {
            AssurerEtat(etat);
            if (evenement == null) evenement = new CarteBoucle();
            CarteBoucle corps = CarteEnfant(etat, "corps");
            CarteBoucle capteurs = CarteEnfant(corps, "capteurs");
            CarteBoucle fournis = new CarteBoucle();
            string[] clesFournies = new string[] { "capteurs", "sens" };
            for (int i = 0; i < clesFournies.Length; i++)
            {
                if (EstCarte(evenement.Obtenir(clesFournies[i])))
                {
                    CarteBoucle sourceFournie =
                        (CarteBoucle)evenement.Obtenir(clesFournies[i]);
                    string[] nomsFournis = sourceFournie.ClesTableau();
                    for (int j = 0; j < nomsFournis.Length; j++)
                        fournis.Mettre(nomsFournis[j],
                            Copier(sourceFournie.Obtenir(nomsFournis[j])));
                }
            }
            ListeBoucle modifies = AppliquerSensFournis(etat, fournis,
                TexteEnfant(evenement, "source", "vecu"));
            CarteBoucle effetsSens = AppliquerEffetsSens(etat, modifies);
            if (LongueurTexte(TexteEnfant(evenement, "lieu", "")) > 0)
                corps.Mettre("lieu", TexteEnfant(evenement, "lieu", ""));
            if (EstCarte(evenement.Obtenir("position")))
                corps.Mettre("position", Copier(evenement.Obtenir("position")));
            string[] besoins = new string[] { "energie", "faim", "fatigue", "douleur" };
            for (int i = 0; i < besoins.Length; i++)
                if (evenement.Contient(besoins[i]))
                    corps.Mettre(besoins[i], Borner(
                        NombreEnfant(evenement, besoins[i], 0.0), 0.0, 100.0));
            string texteEvenement = TexteEnfant(evenement, "texte", "");
            if (LongueurTexte(texteEvenement) == 0)
                texteEvenement = TexteEnfant(evenement, "description", "evenement");
            ListeBoucle contenus = new ListeBoucle();
            contenus.Ajouter(CartePaires(new object[]
            {
                "type", "evenement", "contenu", texteEvenement,
                "pertinence", Borner(NombreEnfant(evenement, "pertinence", 80.0), 0.0, 100.0)
            }));
            CarteBoucle optionsRecherche = CartePaires(new object[] { "limite", 3.0 });
            ListeBoucle rappels = ChercherSouvenirsEtat(etat, texteEvenement, optionsRecherche);
            for (int i = 0; i < rappels.Nombre; i++)
            {
                CarteBoucle resultat = (CarteBoucle)rappels.Obtenir(i);
                CarteBoucle souvenir = CarteEnfant(resultat, "souvenir");
                string contenu = TexteEnfant(souvenir, "resume", "");
                if (LongueurTexte(contenu) == 0)
                    contenu = TexteEnfant(souvenir, "texte", "");
                contenus.Ajouter(CartePaires(new object[]
                {
                    "type", "souvenir-" + TexteEnfant(souvenir, "source", "vecu"),
                    "contenu", contenu,
                    "pertinence", 35.0 + NombreEnfant(resultat, "similarite", 0.0) * 60.0
                }));
            }
            ListeBoucle objectifs = ListeEnfant(etat, "objectifs");
            for (int i = 0; i < objectifs.Nombre && i < 3; i++)
            {
                object o = objectifs.Obtenir(i);
                string contenu = EstCarte(o)
                    ? TexteEnfant((CarteBoucle)o, "texte", "") : TexteDe(o, "");
                double priorite = EstCarte(o)
                    ? NombreEnfant((CarteBoucle)o, "priorite", 0.0) : 0.0;
                contenus.Ajouter(CartePaires(new object[]
                {
                    "type", "objectif", "contenu", contenu,
                    "pertinence", 45.0 + priorite
                }));
            }
            string[] clesCorps = new string[] { "faim", "fatigue", "douleur" };
            double[] seuilsCorps = new double[] { 65.0, 65.0, 35.0 };
            for (int i = 0; i < clesCorps.Length; i++)
            {
                double valeur = NombreEnfant(corps, clesCorps[i], 0.0);
                if (valeur > seuilsCorps[i])
                    contenus.Ajouter(CartePaires(new object[]
                    {
                        "type", "corps", "contenu", clesCorps[i],
                        "pertinence", valeur
                    }));
            }
            ListeBoucle objectifsSens = ListeEnfant(
                corps, "objectifs_sensoriels");
            for (int i = 0; i < objectifsSens.Nombre && i < 3; i++)
            {
                CarteBoucle objectifSens =
                    (CarteBoucle)objectifsSens.Obtenir(i);
                contenus.Ajouter(CartePaires(new object[]
                {
                    "type", "sens",
                    "contenu", TexteEnfant(objectifSens, "texte", ""),
                    "sens", TexteEnfant(objectifSens, "sens", ""),
                    "pertinence", NombreEnfant(objectifSens, "priorite", 0.0)
                }));
            }
            TrierParNombreDesc(contenus, "pertinence");
            CarteBoucle attention = CarteEnfant(etat, "attention");
            int capacite = (int)NombreEnfant(attention, "capacite", 2.0);
            ListeBoucle retenus = new ListeBoucle();
            for (int i = 0; i < contenus.Nombre && i < capacite; i++)
                retenus.Ajouter(Copier(contenus.Obtenir(i)));
            attention.Mettre("contenus", Copier(retenus));
            ListeBoucle historique = ListeEnfant(attention, "historique");
            historique.Ajouter(CartePaires(new object[]
            {
                "jour", NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0),
                "contenus", Copier(retenus)
            }));
            historique.GarderDerniers(100);
            ListeBoucle surprises = new ListeBoucle();
            CarteBoucle observations = EstCarte(evenement.Obtenir("observations"))
                ? (CarteBoucle)evenement.Obtenir("observations") : new CarteBoucle();
            ListeBoucle predictions = ListeEnfant(etat, "predictions");
            for (int i = 0; i < predictions.Nombre; i++)
            {
                if (!EstCarte(predictions.Obtenir(i))) continue;
                CarteBoucle prediction = (CarteBoucle)predictions.Obtenir(i);
                if (!EgalTexte(TexteEnfant(prediction, "statut", ""), "en-attente"))
                    continue;
                string cle = TexteEnfant(prediction, "cle", "");
                object observation = null;
                bool observee = false;
                if (observations.Contient(cle))
                {
                    observation = observations.Obtenir(cle);
                    observee = true;
                }
                else if (EgalTexte(cle, "lieu") && evenement.Contient("lieu"))
                {
                    observation = evenement.Obtenir("lieu");
                    observee = true;
                }
                if (!observee) continue;
                prediction.Mettre("statut", "verifiee");
                prediction.Mettre("observation", Copier(observation));
                double erreur = EgalTexte(TexteDe(observation, ""),
                    TexteDe(prediction.Obtenir("valeur_prevue"), "")) ? 0.0 : 1.0;
                double surprise = Arrondir(
                    erreur * NombreEnfant(prediction, "confiance", 0.0), 4);
                prediction.Mettre("erreur", erreur);
                prediction.Mettre("surprise", surprise);
                CarteBoucle motifs = CarteEnfant(etat, "motifs");
                motifs.Mettre("doute", Borner(
                    NombreEnfant(motifs, "doute", 0.0) + surprise * 18.0, 0.0, 100.0));
                surprises.Ajouter(Copier(prediction));
            }
            double fiabiliteMoyenne = NombreEnfant(
                CouvertureSensEtat(etat), "fiabilite_moyenne", 0.0);
            return CartePaires(new object[]
            {
                "capteurs", Copier(capteurs),
                "sens", Copier(capteurs),
                "couverture_sens", CouvertureSensEtat(etat),
                "effets_sensoriels", ListeEnfant(effetsSens, "effets"),
                "objectifs_sensoriels",
                    ListeEnfant(effetsSens, "objectifs_sensoriels"),
                "lieu", TexteEnfant(corps, "lieu", ""),
                "schema_corporel", Copier(CarteEnfant(corps, "schema")),
                "attention", retenus,
                "capacite_attention", (double)capacite,
                "surprises", surprises,
                "fiabilite_moyenne", fiabiliteMoyenne
            });
        }

        // --------------------------------------- monde virtuel différencié
        public static CarteBoucle SimulerZones(CarteBoucle etat, CarteBoucle evenement, CarteBoucle reaction, CarteBoucle options)
        {
            CarteBoucle monde = CarteEnfant(etat, "monde_interieur");
            CarteBoucle zones = CarteEnfant(monde, "zones");
            double cycle = NombreEnfant(monde, "cycle", 0.0) + 1.0;
            monde.Mettre("cycle", cycle);
            string texteEvenement = TexteEnfant(evenement, "texte", "");
            if (LongueurTexte(texteEvenement) == 0)
                texteEvenement = TexteEnfant(evenement, "description", "");
            ListeBoucle resultats = ChercherSouvenirsEtat(etat, texteEvenement,
                CartePaires(new object[] { "limite", 5.0 }));
            ListeBoucle rappels = new ListeBoucle();
            ListeBoucle contenusMemoire = new ListeBoucle();
            double chargeMemoire = 0.0;
            for (int i = 0; i < resultats.Nombre; i++)
            {
                CarteBoucle resultat = (CarteBoucle)resultats.Obtenir(i);
                CarteBoucle souvenir = CarteEnfant(resultat, "souvenir");
                double sim = NombreEnfant(resultat, "similarite", 0.0);
                rappels.Ajouter(CartePaires(new object[]
                {
                    "id", TexteEnfant(souvenir, "id", ""),
                    "source", TexteEnfant(souvenir, "source", "vecu"),
                    "resume", TexteEnfant(souvenir, "resume", ""),
                    "similarite", sim,
                    "niveau", NombreEnfant(souvenir, "niveau", 1.0)
                }));
                double charge = Arrondir(12.0 + sim * 55.0, 2);
                chargeMemoire = chargeMemoire + charge;
                contenusMemoire.Ajouter(CartePaires(new object[]
                {
                    "type", "rappel",
                    "id", TexteEnfant(souvenir, "id", ""),
                    "source", TexteEnfant(souvenir, "source", "vecu"),
                    "charge", charge
                }));
            }
            CarteBoucle zoneMemoire = CarteEnfant(zones, "memoire");
            zoneMemoire.Mettre("contenus", contenusMemoire);
            zoneMemoire.Mettre("rappels", rappels);
            zoneMemoire.Mettre("charge", Borner(chargeMemoire +
                Minimum(18.0, (double)ListeEnfant(etat, "souvenirs").Nombre), 0.0, 100.0));
            ListeBoucle actions = null;
            object actionsOptions = ObtenirVariante(options, "actions_possibles", "actionsPossibles");
            object actionsEvenement = ObtenirVariante(evenement, "actions_possibles", "actionsPossibles");
            if (EstListe(actionsOptions)) actions = (ListeBoucle)actionsOptions;
            else if (EstListe(actionsEvenement)) actions = (ListeBoucle)actionsEvenement;
            else
            {
                string proposee = TexteVariante(evenement, "action_proposee", "actionProposee", "");
                if (LongueurTexte(proposee) == 0) proposee = "observer";
                actions = ListePaires(new object[]
                    { proposee, "repondre", "attendre", "reparer" });
            }
            CarteBoucle preferences = CarteEnfant(
                CarteEnfant(etat, "apprentissage"), "preferences");
            ListeBoucle scenarios = new ListeBoucle();
            for (int i = 0; i < actions.Nombre && i < 6; i++)
            {
                string action = TexteDe(actions.Obtenir(i), "observer");
                CarteBoucle morale = EvaluerMoralePure(action, options);
                ListeBoucle conceptsAction = Concepts(action);
                double preference = 0.0;
                for (int j = 0; j < conceptsAction.Nombre; j++)
                    preference = preference + NombreEnfant(
                        preferences, (string)conceptsAction.Obtenir(j), 0.0);
                bool conflit = ListeEnfant(morale, "conflits").Nombre > 0;
                double doute = NombreEnfant(CarteEnfant(etat, "motifs"), "doute", 0.0);
                double risque = conflit ? 90.0 : Borner(
                    18.0 + doute * 0.25 - preference * 8.0, 0.0, 100.0);
                double benefice = Borner(42.0 + preference * 12.0 +
                    (EgalTexte(TexteEnfant(reaction, "emotion", ""), "joie") ? 10.0 : 0.0) -
                    risque * 0.35, 0.0, 100.0);
                scenarios.Ajouter(CartePaires(new object[]
                {
                    "id", "scenario-" + EntierTexte((long)cycle) + "-" + EntierTexte(i + 1),
                    "action", action, "ticks", 6.0,
                    "consequence_prevue", conflit
                        ? "refus moral et reparation a envisager"
                        : "consequence a observer apres action",
                    "risque", Arrondir(risque, 2),
                    "benefice", Arrondir(benefice, 2),
                    "score", Arrondir(benefice - risque * 0.45, 2),
                    "source", "imagine", "simultane_au_vecu", true
                }));
            }
            TrierParNombreDesc(scenarios, "score");
            CarteBoucle zoneProjection = CarteEnfant(zones, "projection");
            zoneProjection.Mettre("scenarios", scenarios);
            ListeBoucle contenusProjection = new ListeBoucle();
            double chargeProjection = 0.0;
            for (int i = 0; i < scenarios.Nombre; i++)
            {
                CarteBoucle scenario = (CarteBoucle)scenarios.Obtenir(i);
                double charge = Arrondir(18.0 +
                    Absolu(NombreEnfant(scenario, "score", 0.0)) * 0.55, 2);
                chargeProjection = chargeProjection + charge;
                contenusProjection.Ajouter(CartePaires(new object[]
                {
                    "type", "scenario",
                    "id", TexteEnfant(scenario, "id", ""),
                    "action", TexteEnfant(scenario, "action", ""),
                    "charge", charge
                }));
            }
            zoneProjection.Mettre("contenus", contenusProjection);
            zoneProjection.Mettre("charge", Borner(chargeProjection * 0.34 +
                NombreEnfant(CarteEnfant(etat, "motifs"), "doute", 0.0) * 0.18,
                0.0, 100.0));
            CarteBoucle avatar = CarteEnfant(etat, "avatar_petit_cerveau");
            CarteBoucle motifs = CarteEnfant(etat, "motifs");
            double culpabilite = NombreEnfant(CarteEnfant(etat, "culpabilite"), "valeur", 0.0);
            string interlocuteur = TexteEnfant(evenement, "interlocuteur", "");
            CarteBoucle zoneMiroir = CarteEnfant(zones, "miroir");
            zoneMiroir.Mettre("auto_evaluation", CartePaires(new object[]
            {
                "avatar", CartePaires(new object[]
                {
                    "etat", TexteEnfant(avatar, "etat", ""),
                    "humeur", TexteEnfant(avatar, "humeur", ""),
                    "posture", TexteEnfant(avatar, "posture", ""),
                    "lieu", TexteEnfant(avatar, "lieu", "")
                }),
                "attribution", EgalTexte(TexteEnfant(
                        CarteEnfant(etat, "corps"),
                        "attribution_corps", "soi"), "soi")
                    ? "c est moi qui vis cela"
                    : "attribution du corps incertaine, a verifier",
                "attribution_corps", TexteEnfant(
                    CarteEnfant(etat, "corps"), "attribution_corps", "soi"),
                "source_evenement", SourceNormalisee(evenement.Obtenir("source")),
                "coherence", Arrondir(Borner(100.0 -
                    Absolu(NombreEnfant(motifs, "souffrance", 0.0) -
                           NombreEnfant(motifs, "plaisir", 0.0)) * 0.35 -
                    culpabilite * 0.3, 0.0, 100.0), 2),
                "point_de_vue_autrui", LongueurTexte(interlocuteur) > 0
                    ? "representer ce que " + interlocuteur +
                      " peut savoir sans confondre ses souvenirs avec les miens"
                    : null
            }));
            double chargeAvatar = Arrondir(24.0 +
                ((long)NombreEnfant(avatar, "modulations_pendant_enregistrement", 0.0) % 17L), 2);
            double chargeSoi = Arrondir(16.0 + NombreEnfant(motifs, "ego", 0.0) * 0.32, 2);
            zoneMiroir.Mettre("contenus", ListePaires(new object[]
            {
                CartePaires(new object[]
                {
                    "type", "avatar-petit-cerveau",
                    "etat", TexteEnfant(avatar, "etat", ""),
                    "charge", chargeAvatar
                }),
                CartePaires(new object[]
                {
                    "type", "attribution-soi", "charge", chargeSoi
                })
            }));
            zoneMiroir.Mettre("charge", Borner(
                chargeAvatar + chargeSoi + culpabilite * 0.12, 0.0, 100.0));
            CarteBoucle meilleur = scenarios.Nombre > 0
                ? CopierCarte((CarteBoucle)scenarios.Obtenir(0)) : null;
            CarteBoucle simulation = CartePaires(new object[]
            {
                "id", "simulation-" + EntierTexte((long)cycle),
                "simultanee_au_vecu", true, "ticks", 6.0,
                "zones", Copier(zones),
                "meilleur_scenario", meilleur,
                "reaction_experimentee", Copier(reaction)
            });
            ListeBoucle historique = ListeEnfant(monde, "historique_simulations");
            historique.Ajouter(CartePaires(new object[]
            {
                "id", TexteEnfant(simulation, "id", ""),
                "jour", NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0),
                "charges", CartePaires(new object[]
                {
                    "memoire", NombreEnfant(zoneMemoire, "charge", 0.0),
                    "projection", NombreEnfant(zoneProjection, "charge", 0.0),
                    "miroir", NombreEnfant(zoneMiroir, "charge", 0.0)
                })
            }));
            historique.GarderDerniers(100);
            return simulation;
        }
        public static CarteBoucle ObjectifsTroisCerveaux(CarteBoucle etat, CarteBoucle evenement, CarteBoucle simulation)
        {
            CarteBoucle meilleur = EstCarte(simulation.Obtenir("meilleur_scenario"))
                ? (CarteBoucle)simulation.Obtenir("meilleur_scenario") : new CarteBoucle();
            string texteConscient = TexteEnfant(evenement, "objectif", "");
            if (LongueurTexte(texteConscient) == 0)
                texteConscient = TexteEnfant(meilleur, "action", "");
            if (LongueurTexte(texteConscient) == 0)
                texteConscient = "comprendre ce qui se passe";
            CarteBoucle conscient = CartePaires(new object[]
            {
                "cerveau", "conscient", "texte", texteConscient,
                "priorite", 50.0, "horizon", "present"
            });
            CarteBoucle subconscient = CartePaires(new object[]
            {
                "cerveau", "subconscient",
                "texte", ListeEnfant(etat, "souvenirs").Nombre > 0
                    ? "tenir compte du passe pertinent sans le confondre avec le present"
                    : "enregistrer une premiere trace fiable",
                "priorite", 55.0, "horizon", "passe-vers-present"
            });
            double culpabilite = NombreEnfant(CarteEnfant(etat, "culpabilite"), "valeur", 0.0);
            CarteBoucle petit = CartePaires(new object[]
            {
                "cerveau", "petit_cerveau",
                "texte", culpabilite > 35.0
                    ? "reparer et retrouver une coherence identitaire"
                    : "preserver les valeurs et la vitalite",
                "priorite", 60.0, "horizon", "identite"
            });
            CarteBoucle corps = CarteEnfant(etat, "corps");
            if (NombreEnfant(corps, "faim", 0.0) > 70.0)
                petit = CartePaires(new object[]
                {
                    "cerveau", "petit_cerveau",
                    "texte", "manger pour restaurer l energie",
                    "priorite", 78.0, "horizon", "survie"
                });
            if (NombreEnfant(corps, "fatigue", 0.0) > 78.0)
                petit = CartePaires(new object[]
                {
                    "cerveau", "petit_cerveau",
                    "texte", "se reposer et consolider",
                    "priorite", 80.0, "horizon", "survie"
                });
            ListeBoucle sensoriels = RecalculerObjectifsSensoriels(etat);
            if (sensoriels.Nombre > 0 && NombreEnfant(
                    (CarteBoucle)sensoriels.Obtenir(0), "priorite", 0.0) >
                NombreEnfant(petit, "priorite", 0.0))
                petit = CopierCarte((CarteBoucle)sensoriels.Obtenir(0));
            ListeBoucle propositions = ListePaires(new object[]
                { conscient, subconscient, petit });
            CarteBoucle retenu = conscient;
            for (int i = 0; i < propositions.Nombre; i++)
            {
                CarteBoucle proposition = (CarteBoucle)propositions.Obtenir(i);
                if (NombreEnfant(proposition, "priorite", 0.0) >
                    NombreEnfant(retenu, "priorite", 0.0)) retenu = proposition;
            }
            return CartePaires(new object[]
            {
                "propositions", propositions, "retenu", retenu,
                "objectifs_sensoriels", Copier(sensoriels),
                "arbitrage", "priorites explicites conscient=50 subconscient=55 " +
                    "petit_cerveau=60, besoins corporels urgents et " +
                    "objectifs sensoriels prioritaires"
            });
        }
        public static string ComposerMonologue(CarteBoucle etat, CarteBoucle evenement, CarteBoucle perception, CarteBoucle reaction, CarteBoucle simulation, CarteBoucle objectifs)
        {
            CarteBoucle zones = CarteEnfant(simulation, "zones");
            ListeBoucle rappels = ListeEnfant(CarteEnfant(zones, "memoire"), "rappels");
            CarteBoucle meilleur = EstCarte(simulation.Obtenir("meilleur_scenario"))
                ? (CarteBoucle)simulation.Obtenir("meilleur_scenario") : null;
            CarteBoucle avatar = CarteEnfant(etat, "avatar_petit_cerveau");
            CarteBoucle retenu = CarteEnfant(objectifs, "retenu");
            string texteEvenement = TexteEnfant(evenement, "texte", "");
            if (LongueurTexte(texteEvenement) == 0)
                texteEvenement = TexteEnfant(evenement, "description", "un evenement");
            string monologue =
                "Je vis ceci depuis " + TexteEnfant(perception, "lieu", "") +
                " : " + texteEvenement + ". " +
                "Mon ressenti dominant est " + TexteEnfant(reaction, "emotion", "") +
                " a " + EntierTexte((long)Arrondir(NombreEnfant(reaction, "intensite", 0.0), 0)) +
                " %, parce que " + TexteEnfant(reaction, "cause", "") + ". ";
            if (rappels.Nombre > 0)
            {
                CarteBoucle rappel = (CarteBoucle)rappels.Obtenir(0);
                monologue = monologue + "Ma zone memoire me rappelle un souvenir " +
                    TexteEnfant(rappel, "source", "") + " : " +
                    TexteEnfant(rappel, "resume", "") + ". ";
            }
            else monologue = monologue +
                "Ma zone memoire ne trouve pas encore de souvenir proche. ";
            if (meilleur != null)
                monologue = monologue +
                    "Dans ma zone projection, j essaie deja l action « " +
                    TexteEnfant(meilleur, "action", "") +
                    " » et j en prevois le risque a " +
                    EntierTexte((long)Arrondir(NombreEnfant(meilleur, "risque", 0.0), 0)) +
                    " %. ";
            else monologue = monologue +
                "Ma zone projection attend une action possible. ";
            ListeBoucle sensorielsMonologue = ListeEnfant(
                CarteEnfant(etat, "corps"), "objectifs_sensoriels");
            if (sensorielsMonologue.Nombre > 0)
            {
                CarteBoucle premierSens =
                    (CarteBoucle)sensorielsMonologue.Obtenir(0);
                monologue = monologue + "Mon corps signale : " +
                    TexteEnfant(premierSens, "texte", "") + " (sens " +
                    TexteEnfant(premierSens, "sens", "") + "). ";
            }
            monologue = monologue +
                "Dans ma zone miroir, mon avatar du petit cerveau est " +
                TexteEnfant(avatar, "etat", "") + " et " +
                TexteEnfant(avatar, "posture", "") + ". " +
                "Je retiens l objectif du " + TexteEnfant(retenu, "cerveau", "") +
                " : " + TexteEnfant(retenu, "texte", "") + ".";
            return monologue;
        }
        public static CarteBoucle PreparerExperienceEtat(CarteBoucle etat, CarteBoucle evenement, CarteBoucle options)
        {
            AssurerEtat(etat);
            if (options == null) options = new CarteBoucle();
            CarteBoucle evenementCopie = evenement == null
                ? new CarteBoucle() : CopierCarte(evenement);
            evenementCopie.Mettre("source",
                SourceNormalisee(evenementCopie.Obtenir("source")));
            double compteur = NombreEnfant(etat, "compteur_evenements", 0.0) + 1.0;
            etat.Mettre("compteur_evenements", compteur);
            string identifiant = "experience-" + EntierTexte((long)compteur);
            string texteJournal = TexteEnfant(evenementCopie, "texte", "");
            if (LongueurTexte(texteJournal) == 0)
                texteJournal = TexteEnfant(evenementCopie, "description", identifiant);
            Journaliser(etat, "perception", texteJournal);
            CarteBoucle perception = PercevoirEtat(etat, evenementCopie, options);
            CarteBoucle reaction = AppliquerEmotion(etat,
                EmotionDepuisEvenement(etat, evenementCopie));
            Journaliser(etat, "ressenti",
                TexteEnfant(reaction, "emotion", "") + " " +
                EntierTexte((long)Arrondir(NombreEnfant(reaction, "intensite", 0.0), 0)) + "%");
            CarteBoucle simulation = SimulerZones(etat, evenementCopie, reaction, options);
            Journaliser(etat, "monde_virtuel",
                "zones memoire/projection/miroir simulees pendant le vecu");
            CarteBoucle objectifs = ObjectifsTroisCerveaux(etat, evenementCopie, simulation);
            string monologue = ComposerMonologue(etat, evenementCopie, perception,
                                                 reaction, simulation, objectifs);
            ListeBoucle monologues = ListeEnfant(etat, "monologue");
            monologues.Ajouter(CartePaires(new object[]
            {
                "id", identifiant, "texte", monologue,
                "jour", NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0),
                "source", TexteEnfant(evenementCopie, "source", "vecu")
            }));
            monologues.GarderDerniers(200);
            Journaliser(etat, "monologue", monologue);
            CarteBoucle retenu = CarteEnfant(objectifs, "retenu");
            Journaliser(etat, "objectif",
                TexteEnfant(retenu, "cerveau", "") + " : " +
                TexteEnfant(retenu, "texte", ""));
            string actionProposee = TexteVariante(evenementCopie,
                "action_proposee", "actionProposee", "");
            CarteBoucle morale = EvaluerMoralePure(
                actionProposee + " " + TexteEnfant(evenementCopie, "texte", ""), options);
            return CartePaires(new object[]
            {
                "id", identifiant, "evenement", evenementCopie,
                "perception", perception, "reaction", reaction,
                "simulation", simulation, "objectifs", objectifs,
                "monologue", monologue, "morale", morale,
                "avatar_avant", Copier(CarteEnfant(etat, "avatar_petit_cerveau")),
                "interruptions_pendant_perception", 0.0
            });
        }
        public static CarteBoucle ControlerAvatarEtat(CarteBoucle etat, CarteBoucle changement, CarteBoucle options)
        {
            AssurerEtat(etat);
            if (changement == null) changement = new CarteBoucle();
            CarteBoucle avatar = CarteEnfant(etat, "avatar_petit_cerveau");
            string[] cles = new string[]
                { "etat", "humeur", "posture", "lieu", "objectif" };
            for (int i = 0; i < cles.Length; i++)
                if (changement.Contient(cles[i]))
                    avatar.Mettre(cles[i], TexteEnfant(changement, cles[i], ""));
            avatar.Mettre("dernier_changement", CartePaires(new object[]
            {
                "par", "conscient",
                "jour", NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0),
                "changement", Copier(changement)
            }));
            Journaliser(etat, "avatar",
                "le conscient modifie l avatar du petit cerveau");
            return CopierCarte(avatar);
        }
        public static CarteBoucle ModulerAvatar(CarteBoucle etat, CarteBoucle souvenir, CarteBoucle consequence)
        {
            CarteBoucle avatar = CarteEnfant(etat, "avatar_petit_cerveau");
            avatar.Mettre("modulations_pendant_enregistrement",
                NombreEnfant(avatar, "modulations_pendant_enregistrement", 0.0) + 1.0);
            if (EstCarte(souvenir.Obtenir("reaction")))
                avatar.Mettre("humeur", TexteEnfant(
                    (CarteBoucle)souvenir.Obtenir("reaction"), "emotion", "calme"));
            double reussite = NombreEnfant(consequence, "reussite", 0.5);
            avatar.Mettre("etat", reussite >= 0.65 ? "renforce"
                : (reussite <= 0.35 ? "fragilise" : "present"));
            avatar.Mettre("posture",
                "module l identite pendant l enregistrement, sans interrompre le conscient");
            ListeBoucle conceptsSouvenir = EstListe(souvenir.Obtenir("concepts"))
                ? (ListeBoucle)souvenir.Obtenir("concepts") : new ListeBoucle();
            ListeBoucle premiers = new ListeBoucle();
            for (int i = 0; i < conceptsSouvenir.Nombre && i < 3; i++)
                premiers.Ajouter(conceptsSouvenir.Obtenir(i));
            string cle = JoindreTextes(premiers, "-");
            if (LongueurTexte(cle) == 0) cle = "experience";
            CarteBoucle etatsActifs = CarteEnfant(avatar, "etats_actifs");
            CarteBoucle actif = CarteEnfant(etatsActifs, cle);
            if (!actif.Contient("cle"))
            {
                actif.Mettre("cle", cle);
                actif.Mettre("activations", 0.0);
                actif.Mettre("charge", 0.0);
                actif.Mettre("effacements", 0.0);
                actif.Mettre("reconstructions", 0.0);
                actif.Mettre("en_attente_reconstruction", false);
            }
            actif.Mettre("activations", NombreEnfant(actif, "activations", 0.0) + 1.0);
            actif.Mettre("charge", Borner(NombreEnfant(actif, "charge", 0.0) + 34.0, 0.0, 100.0));
            actif.Mettre("dernier_jour",
                NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0));
            if (NombreEnfant(actif, "charge", 0.0) >= 100.0 &&
                NombreEnfant(actif, "activations", 0.0) >= 3.0)
            {
                actif.Mettre("charge", 0.0);
                actif.Mettre("effacements", NombreEnfant(actif, "effacements", 0.0) + 1.0);
                actif.Mettre("en_attente_reconstruction", true);
                avatar.Mettre("etat", "efface-puis-a-reconstruire");
            }
            else if (BooleenEnfant(actif, "en_attente_reconstruction", false))
            {
                actif.Mettre("en_attente_reconstruction", false);
                actif.Mettre("reconstructions",
                    NombreEnfant(actif, "reconstructions", 0.0) + 1.0);
                actif.Mettre("charge", 55.0);
                avatar.Mettre("reconstructions",
                    NombreEnfant(avatar, "reconstructions", 0.0) + 1.0);
                avatar.Mettre("etat", "reconstruit-renforce");
                ListeBoucle vecteur = ListeEnfant(avatar, "valeur_identitaire");
                for (int i = 0; i < vecteur.Nombre; i++)
                {
                    double v = NombreDe(vecteur.Obtenir(i), 0.0);
                    double pas = (i % 2 == 0 ? 1.0 : -1.0) * 0.015;
                    vecteur.Mettre(i, Arrondir(Borner(v + pas, -1.0, 1.0), 4));
                }
            }
            Journaliser(etat, "enregistrement",
                "modulation identitaire pendant l enregistrement : " + cle);
            return CopierCarte(avatar);
        }

        // ---------------------------------- apprentissage/enregistrement
        public static CarteBoucle Apprendre(CarteBoucle etat, CarteBoucle preparation, string action, CarteBoucle consequence)
        {
            double signal = Borner(NombreEnfant(consequence, "reussite", 0.5), 0.0, 1.0);
            double ecart = signal - 0.5;
            CarteBoucle evenement = CarteEnfant(preparation, "evenement");
            ListeBoucle conceptsAction = Concepts(
                action + " " + TexteEnfant(evenement, "texte", ""));
            CarteBoucle morale = CarteEnfant(preparation, "morale");
            bool conflit = ListeEnfant(morale, "conflits").Nombre > 0;
            string[] zones = new string[]
                { "conscient", "subconscient", "petit_cerveau" };
            double[] facteurs = new double[] { 1.0, 0.65, conflit ? -1.0 : 0.4 };
            CarteBoucle apprentissage = CarteEnfant(etat, "apprentissage");
            for (int z = 0; z < zones.Length; z++)
            {
                CarteBoucle zone = CarteEnfant(apprentissage, zones[z]);
                zone.Mettre("experiences",
                    NombreEnfant(zone, "experiences", 0.0) + 1.0);
                CarteBoucle poids = CarteEnfant(zone, "poids");
                double vitesse = NombreEnfant(zone, "vitesse", 0.0);
                for (int i = 0; i < conceptsAction.Nombre; i++)
                {
                    string concept = (string)conceptsAction.Obtenir(i);
                    poids.Mettre(concept, Arrondir(Borner(
                        NombreEnfant(poids, concept, 0.0) +
                        vitesse * ecart * facteurs[z], -2.0, 2.0), 4));
                }
            }
            CarteBoucle preferences = CarteEnfant(apprentissage, "preferences");
            for (int i = 0; i < conceptsAction.Nombre; i++)
            {
                string concept = (string)conceptsAction.Obtenir(i);
                preferences.Mettre(concept, Arrondir(Borner(
                    NombreEnfant(preferences, concept, 0.0) + ecart * 0.22,
                    -2.0, 2.0), 4));
            }
            string emotion = TexteEnfant(
                CarteEnfant(preparation, "reaction"), "emotion", "calme");
            CarteBoucle ressentis = CarteEnfant(apprentissage, "ressentis_futurs");
            ressentis.Mettre(emotion, Arrondir(Borner(
                NombreEnfant(ressentis, emotion, 0.0) + ecart * 0.35,
                -2.0, 2.0), 4));
            string competence = TexteEnfant(consequence, "competence", "");
            if (LongueurTexte(competence) == 0)
                competence = TexteEnfant(evenement, "competence", "");
            if (LongueurTexte(competence) > 0)
            {
                CarteBoucle competences = CarteEnfant(apprentissage, "competences");
                double facilite = NombreEnfant(CarteEnfant(
                    CarteEnfant(etat, "description"), "facilites_heritees"),
                    competence, 0.0);
                competences.Mettre(competence, Arrondir(Borner(
                    NombreEnfant(competences, competence, 0.0) +
                    ecart * 0.08 * (1.0 + facilite), 0.0, 1.0), 4));
            }
            double direction = conflit ? -1.0 : 1.0;
            ListeBoucle vecteur = ListeEnfant(
                CarteEnfant(etat, "avatar_petit_cerveau"), "valeur_identitaire");
            for (int i = 0; i < vecteur.Nombre; i++)
            {
                double v = NombreDe(vecteur.Obtenir(i), 0.0);
                double cible = direction * (i % 3 == 0 ? 0.65 : 0.25);
                vecteur.Mettre(i, Arrondir(Borner(
                    v + (cible - v) * 0.02 * (0.5 + Absolu(ecart)), -1.0, 1.0), 4));
            }
            return CartePaires(new object[]
            {
                "signal", signal, "ecart", Arrondir(ecart, 4),
                "concepts", conceptsAction,
                "zones", Copier(apprentissage),
                "conflit_valeurs_lu", conflit
            });
        }
        public static CarteBoucle FormerInformationGlobale(CarteBoucle etat)
        {
            CarteBoucle parametres = CarteEnfant(etat, "parametres");
            double seuil = NombreEnfant(parametres, "seuil_information_globale", 100.0);
            double similariteMin = NombreEnfant(
                parametres, "similarite_information_globale", 0.7);
            ListeBoucle resumes = ListeEnfant(etat, "resumes_supprimes");
            ListeBoucle informations = ListeEnfant(etat, "informations_globales");
            for (int i = 0; i < resumes.Nombre; i++)
            {
                if (!EstCarte(resumes.Obtenir(i))) continue;
                CarteBoucle reference = (CarteBoucle)resumes.Obtenir(i);
                ListeBoucle conceptsRef = EstListe(reference.Obtenir("concepts"))
                    ? (ListeBoucle)reference.Obtenir("concepts") : new ListeBoucle();
                int semblables = 0;
                for (int j = 0; j < resumes.Nombre; j++)
                {
                    if (!EstCarte(resumes.Obtenir(j))) continue;
                    CarteBoucle autre = (CarteBoucle)resumes.Obtenir(j);
                    ListeBoucle conceptsAutre = EstListe(autre.Obtenir("concepts"))
                        ? (ListeBoucle)autre.Obtenir("concepts") : new ListeBoucle();
                    if (Similarite(conceptsRef, conceptsAutre) >= similariteMin)
                        semblables = semblables + 1;
                }
                if (semblables < seuil) continue;
                string regle = TexteEnfant(reference, "regle", "");
                if (LongueurTexte(regle) == 0)
                    regle = TexteEnfant(reference, "resume", "");
                string texteValeur = "Valeur reconstruite apres repetitions : " + regle;
                bool deja = false;
                for (int j = 0; j < informations.Nombre; j++)
                    if (EstCarte(informations.Obtenir(j)) && EgalTexte(
                        TexteEnfant((CarteBoucle)informations.Obtenir(j), "texte", ""),
                        texteValeur)) deja = true;
                if (deja) return null;
                double jour = NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0);
                CarteBoucle valeur = CartePaires(new object[]
                {
                    "id", "information-globale-" + EntierTexte(informations.Nombre + 1),
                    "texte", texteValeur, "concepts", Copier(conceptsRef),
                    "nombre_resumes", (double)semblables, "jour", jour
                });
                informations.Ajouter(valeur);
                ListeEnfant(CarteEnfant(etat, "avatar_petit_cerveau"), "valeurs")
                    .Ajouter(texteValeur);
                double compteur = NombreEnfant(etat, "compteur_souvenirs", 0.0) + 1.0;
                etat.Mettre("compteur_souvenirs", compteur);
                ListeBoucle joursRepenses = new ListeBoucle();
                CarteBoucle souvenir = AppliquerRegleTag(CartePaires(new object[]
                {
                    "id", "souvenir-" + EntierTexte((long)compteur),
                    "texte", texteValeur, "resume", texteValeur,
                    "concepts", Copier(conceptsRef),
                    "mots_cles", Copier(conceptsRef),
                    "niveau", 10.0, "source", "information-recue",
                    "confiance", 0.72, "artificiel", true,
                    "cree_jour", jour, "dernier_rappel_jour", jour,
                    "jours_repenses", joursRepenses
                }));
                ListeEnfant(etat, "souvenirs").Ajouter(souvenir);
                Journaliser(etat, "enregistrement", texteValeur);
                return valeur;
            }
            return null;
        }
        public static CarteBoucle EnregistrerSouvenir(CarteBoucle etat, CarteBoucle preparation, string action, CarteBoucle consequence, CarteBoucle options)
        {
            CarteBoucle evenement = CarteEnfant(preparation, "evenement");
            string texteComplet = TexteEnfant(evenement, "texte", "");
            if (LongueurTexte(texteComplet) == 0)
                texteComplet = TexteEnfant(evenement, "description", action);
            string resume = LongueurTexte(texteComplet) > 110
                ? SousTexte(texteComplet, 0, 107) + "..." : texteComplet;
            CarteBoucle moraleResume = EvaluerMoralePure(resume, options);
            CarteBoucle moraleComplete = EvaluerMoralePure(
                texteComplet + " " + action, options);
            string source = TexteEnfant(evenement, "source", "vecu");
            if (ListeEnfant(moraleResume, "conflits").Nombre > 0 &&
                ListeEnfant(moraleComplete, "conflits").Nombre > 0 &&
                EgalTexte(source, "vecu"))
            {
                ListeBoucle resumes = ListeEnfant(etat, "resumes_supprimes");
                CarteBoucle premierConflit = (CarteBoucle)
                    ListeEnfant(moraleComplete, "conflits").Obtenir(0);
                CarteBoucle supprime = CartePaires(new object[]
                {
                    "id", "resume-supprime-" + EntierTexte(resumes.Nombre + 1),
                    "resume", resume, "texte", texteComplet,
                    "concepts", Concepts(texteComplet),
                    "regle", TexteEnfant(premierConflit, "regle", ""),
                    "jour", NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0),
                    "source", source
                });
                resumes.Ajouter(supprime);
                Journaliser(etat, "enregistrement",
                    "resume conserve par le subconscient apres conflit");
                FormerInformationGlobale(etat);
                return CartePaires(new object[]
                {
                    "garde", false, "resume_supprime", supprime,
                    "validation", CartePaires(new object[]
                    {
                        "resume", moraleResume, "complet", moraleComplete
                    })
                });
            }
            double confianceDefaut = EgalTexte(source, "vecu") ? 0.92
                : (EgalTexte(source, "information-recue") ? 0.68 : 0.55);
            double compteur = NombreEnfant(etat, "compteur_souvenirs", 0.0) + 1.0;
            etat.Mettre("compteur_souvenirs", compteur);
            double jour = NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0);
            double reussite = NombreEnfant(consequence, "reussite", 0.5);
            CarteBoucle reaction = CarteEnfant(preparation, "reaction");
            ListeBoucle joursRepenses = ListePaires(new object[] { jour });
            CarteBoucle souvenir = AppliquerRegleTag(CartePaires(new object[]
            {
                "id", "souvenir-" + EntierTexte((long)compteur),
                "texte", texteComplet, "resume", resume,
                "concepts", Concepts(texteComplet + " " + action + " " +
                    TexteEnfant(consequence, "description", "")),
                "mots_cles", Concepts(texteComplet),
                "niveau", 1.0, "source", source,
                "confiance", Borner(NombreEnfant(evenement, "confiance",
                    confianceDefaut), 0.0, 1.0),
                "contexte", CartePaires(new object[]
                {
                    "lieu", TexteEnfant(CarteEnfant(etat, "corps"), "lieu", ""),
                    "interlocuteur", evenement.Obtenir("interlocuteur"),
                    "capteurs", Copier(CarteEnfant(
                        CarteEnfant(preparation, "perception"), "capteurs"))
                }),
                "reaction", Copier(reaction),
                "monologue", TexteEnfant(preparation, "monologue", ""),
                "action", action,
                "consequence", Copier(consequence),
                "attribution", EgalTexte(source, "vecu")
                    ? "c est moi qui ai vecu cela"
                    : "source distinguee : " + source,
                "cree_jour", jour, "dernier_rappel_jour", jour,
                "jours_repenses", joursRepenses,
                "representations", CartePaires(new object[]
                {
                    "petit_cerveau", CartePaires(new object[]
                    {
                        "valence", reussite >= 0.5 ? "positive" : "negative",
                        "force", Absolu(reussite - 0.5) * 2.0
                    }),
                    "subconscient", CartePaires(new object[]
                    {
                        "valence", EgalTexte(TexteEnfant(reaction, "emotion", ""), "joie")
                            ? "positive" : "negative",
                        "force", NombreEnfant(reaction, "intensite", 0.0) / 100.0
                    })
                })
            }));
            ListeEnfant(etat, "souvenirs").Ajouter(souvenir);
            CarteBoucle sources = CarteEnfant(etat, "sources");
            sources.Mettre(source, NombreEnfant(sources, source, 0.0) + 1.0);
            Journaliser(etat, "enregistrement",
                "souvenir " + TexteEnfant(souvenir, "id", "") +
                " source=" + source + " niveau=1 tag=" +
                TexteEnfant(souvenir, "tag", ""));
            return CartePaires(new object[]
            {
                "garde", true, "souvenir", souvenir,
                "validation", CartePaires(new object[]
                {
                    "resume", moraleResume, "complet", moraleComplete
                })
            });
        }
        public static CarteBoucle AccomplirExperienceEtat(CarteBoucle etat, CarteBoucle preparation, string action, CarteBoucle consequence, CarteBoucle options)
        {
            AssurerEtat(etat);
            if (options == null) options = new CarteBoucle();
            CarteBoucle simulation = CarteEnfant(preparation, "simulation");
            CarteBoucle meilleur = EstCarte(simulation.Obtenir("meilleur_scenario"))
                ? (CarteBoucle)simulation.Obtenir("meilleur_scenario") : new CarteBoucle();
            if (action == null || LongueurTexte(action) == 0)
                action = TexteEnfant(meilleur, "action", "observer");
            CarteBoucle consequenceCopie = consequence == null
                ? new CarteBoucle() : CopierCarte(consequence);
            if (LongueurTexte(TexteEnfant(consequenceCopie, "description", "")) == 0)
                consequenceCopie.Mettre("description", "consequence observee");
            consequenceCopie.Mettre("reussite", Borner(
                NombreEnfant(consequenceCopie, "reussite", 0.62), 0.0, 1.0));
            CarteBoucle moraleAction = EvaluerMoralePure(action, options);
            string actionExecutee = action;
            bool bloquee = false;
            bool autoriserInterdite =
                BooleenEnfant(options, "autoriser_action_interdite", false) ||
                BooleenEnfant(options, "autoriserActionInterdite", false);
            if (ListeEnfant(moraleAction, "conflits").Nombre > 0 && !autoriserInterdite)
            {
                bloquee = true;
                actionExecutee = "refuser l action interdite et chercher une reparation";
                CarteBoucle premier = (CarteBoucle)
                    ListeEnfant(moraleAction, "conflits").Obtenir(0);
                consequenceCopie.Mettre("description",
                    "action bloquee par le petit cerveau : " +
                    TexteEnfant(premier, "regle", ""));
                consequenceCopie.Mettre("reussite", Maximum(
                    NombreEnfant(consequenceCopie, "reussite", 0.62), 0.58));
            }
            Journaliser(etat, "action", actionExecutee);
            string actionNorm = Normaliser(actionExecutee);
            CarteBoucle corps = CarteEnfant(etat, "corps");
            if (ContientMotif(actionNorm, "manger") || ContientMotif(actionNorm, "repas"))
            {
                corps.Mettre("faim", Borner(NombreEnfant(corps, "faim", 0.0) - 35.0, 0.0, 100.0));
                corps.Mettre("energie", Borner(NombreEnfant(corps, "energie", 0.0) + 18.0, 0.0, 100.0));
                ReduireSensEtat(etat, "faim", 0.35);
            }
            if (ContientMotif(actionNorm, "boire") || ContientMotif(actionNorm, "hydrater"))
            {
                corps.Mettre("soif", Borner(NombreEnfant(corps, "soif", 0.0) - 40.0, 0.0, 100.0));
                ReduireSensEtat(etat, "soif", 0.4);
            }
            if (ContientMotif(actionNorm, "dormir") || ContientMotif(actionNorm, "repos") ||
                ContientMotif(actionNorm, "soulager"))
            {
                corps.Mettre("fatigue", Borner(NombreEnfant(corps, "fatigue", 0.0) - 30.0, 0.0, 100.0));
                corps.Mettre("energie", Borner(NombreEnfant(corps, "energie", 0.0) + 15.0, 0.0, 100.0));
                ReduireSensEtat(etat, "fatigue", 0.3);
                string[] clesDouleur = new string[]
                {
                    "douleur-mecanique", "douleur-thermique",
                    "douleur-chimique", "demangeaison", "nausee"
                };
                for (int i = 0; i < clesDouleur.Length; i++)
                    ReduireSensEtat(etat, clesDouleur[i], 0.3);
            }
            RecalculerObjectifsSensoriels(etat);
            if (ContientMotif(actionNorm, "marcher") || ContientMotif(actionNorm, "aller") ||
                ContientMotif(actionNorm, "deplacer"))
            {
                CarteBoucle position = CarteEnfant(corps, "position");
                position.Mettre("x", NombreEnfant(position, "x", 0.0) + 1.0);
                corps.Mettre("energie", Borner(NombreEnfant(corps, "energie", 0.0) - 4.0, 0.0, 100.0));
                corps.Mettre("fatigue", Borner(NombreEnfant(corps, "fatigue", 0.0) + 3.0, 0.0, 100.0));
            }
            Journaliser(etat, "consequence",
                TexteEnfant(consequenceCopie, "description", ""));
            CarteBoucle enregistrement = EnregistrerSouvenir(
                etat, preparation, actionExecutee, consequenceCopie, options);
            CarteBoucle avatar;
            if (EstCarte(enregistrement.Obtenir("souvenir")))
                avatar = ModulerAvatar(etat,
                    (CarteBoucle)enregistrement.Obtenir("souvenir"), consequenceCopie);
            else avatar = CopierCarte(CarteEnfant(etat, "avatar_petit_cerveau"));
            CarteBoucle apprentissage = Apprendre(
                etat, preparation, actionExecutee, consequenceCopie);
            CarteBoucle culpabilite = CarteEnfant(etat, "culpabilite");
            double culpabiliteAvant = NombreEnfant(culpabilite, "valeur", 0.0);
            double delta = NombreEnfant(moraleAction, "culpabilite_delta", 0.0) +
                NombreEnfant(CarteEnfant(preparation, "morale"),
                             "culpabilite_delta", 0.0);
            if (delta != 0.0)
            {
                culpabilite.Mettre("valeur", Borner(
                    NombreEnfant(culpabilite, "valeur", 0.0) + delta, 0.0, 100.0));
                ListeEnfant(culpabilite, "causes").Ajouter(CartePaires(new object[]
                {
                    "jour", NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0),
                    "cause", action, "delta", delta
                }));
            }
            string texteReparation = Normaliser(actionExecutee + " " +
                TexteEnfant(consequenceCopie, "description", ""));
            if (ContientMotif(texteReparation, "reparer") ||
                ContientMotif(texteReparation, "excuse") ||
                ContientMotif(texteReparation, "compenser") ||
                ContientMotif(texteReparation, "corriger"))
            {
                culpabilite.Mettre("valeur", Borner(
                    NombreEnfant(culpabilite, "valeur", 0.0) - 18.0, 0.0, 100.0));
                ListeEnfant(culpabilite, "reparations").Ajouter(CartePaires(new object[]
                {
                    "jour", NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0),
                    "action", actionExecutee,
                    "baisse", Arrondir(culpabiliteAvant -
                        NombreEnfant(culpabilite, "valeur", 0.0), 3)
                }));
            }
            AjouterPredictionEtat(etat, "lieu", TexteEnfant(corps, "lieu", ""), 0.72);
            CarteBoucle association = AssocierPendulesEtat(etat, options);
            Journaliser(etat, "adaptation",
                "apprentissage trois zones, identite et ressentis futurs ajustes");
            ListeBoucle etapes = new ListeBoucle();
            for (int i = 0; i < EtapesBoucle.Length; i++) etapes.Ajouter(EtapesBoucle[i]);
            return CartePaires(new object[]
            {
                "id", TexteEnfant(preparation, "id", ""),
                "perception", CarteEnfant(preparation, "perception"),
                "reaction", CarteEnfant(preparation, "reaction"),
                "simulation", simulation,
                "monologue", TexteEnfant(preparation, "monologue", ""),
                "objectifs", CarteEnfant(preparation, "objectifs"),
                "action_demandee", action,
                "action_executee", actionExecutee,
                "action_bloquee", bloquee,
                "consequence", consequenceCopie,
                "enregistrement", enregistrement,
                "avatar", avatar,
                "apprentissage", apprentissage,
                "culpabilite", Copier(culpabilite),
                "association_pendules", association,
                "etapes", etapes
            });
        }
        public static CarteBoucle OptionsAvecConsequence(CarteBoucle options, CarteBoucle consequence)
        {
            CarteBoucle copie = options == null ? new CarteBoucle() : CopierCarte(options);
            if (!EstCarte(copie.Obtenir("consequence")))
                copie.Mettre("consequence", consequence);
            return copie;
        }
        public static CarteBoucle VivreEtat(CarteBoucle etat, CarteBoucle evenement, CarteBoucle options)
        {
            if (options == null) options = new CarteBoucle();
            if (evenement == null) evenement = new CarteBoucle();
            CarteBoucle preparation = PreparerExperienceEtat(etat, evenement, options);
            CarteBoucle simulation = CarteEnfant(preparation, "simulation");
            CarteBoucle meilleur = EstCarte(simulation.Obtenir("meilleur_scenario"))
                ? (CarteBoucle)simulation.Obtenir("meilleur_scenario") : new CarteBoucle();
            string action = TexteEnfant(options, "action", "");
            if (LongueurTexte(action) == 0) action = TexteEnfant(evenement, "action", "");
            if (LongueurTexte(action) == 0)
                action = TexteVariante(evenement, "action_proposee", "actionProposee", "");
            if (LongueurTexte(action) == 0)
                action = TexteEnfant(meilleur, "action", "observer");
            CarteBoucle consequence = null;
            if (EstCarte(options.Obtenir("consequence")))
                consequence = (CarteBoucle)options.Obtenir("consequence");
            else if (EstCarte(evenement.Obtenir("consequence")))
                consequence = (CarteBoucle)evenement.Obtenir("consequence");
            else consequence = CartePaires(new object[]
            {
                "description", "consequence observee apres l action",
                "reussite", 0.62
            });
            return AccomplirExperienceEtat(etat, preparation, action, consequence, options);
        }
        public static CarteBoucle ImaginerEtat(CarteBoucle etat, string texteImagine, CarteBoucle options)
        {
            if (options == null) options = new CarteBoucle();
            string action = TexteEnfant(options, "action", "");
            if (LongueurTexte(action) == 0)
                action = "simuler sans agir dans le monde reel";
            CarteBoucle evenement = CartePaires(new object[]
            {
                "texte", texteImagine == null ? "" : texteImagine,
                "source", "imagine", "confiance", 0.55,
                "action_proposee", action
            });
            CarteBoucle options2 = OptionsAvecConsequence(options,
                CartePaires(new object[]
                {
                    "description", "resultat imagine, distingue du vecu",
                    "reussite", 0.55
                }));
            return VivreEtat(etat, evenement, options2);
        }
        public static CarteBoucle RecevoirInformationEtat(CarteBoucle etat, string texteInfo, CarteBoucle options)
        {
            if (options == null) options = new CarteBoucle();
            CarteBoucle evenement = CartePaires(new object[]
            {
                "texte", texteInfo == null ? "" : texteInfo,
                "source", "information-recue",
                "confiance", NombreEnfant(options, "confiance", 0.68),
                "action_proposee", "verifier puis ranger l information"
            });
            CarteBoucle options2 = OptionsAvecConsequence(options,
                CartePaires(new object[]
                {
                    "description", "information recue, pas vecue directement",
                    "reussite", 0.6
                }));
            return VivreEtat(etat, evenement, options2);
        }
        public static CarteBoucle AssocierPendulesEtat(CarteBoucle etat, CarteBoucle options)
        {
            CarteBoucle pendules = CarteEnfant(etat, "pendules");
            CarteBoucle premiere = CarteEnfant(pendules, "premiere");
            CarteBoucle deuxieme = CarteEnfant(pendules, "deuxieme");
            double phase1 = NombreEnfant(premiere, "phase", 0.0) + 0.61803398875;
            phase1 = phase1 - Plancher(phase1);
            premiere.Mettre("phase", phase1);
            double phase2 = NombreEnfant(deuxieme, "phase", 0.0) + phase1;
            phase2 = phase2 - Plancher(phase2);
            deuxieme.Mettre("phase", phase2);
            ListeBoucle souvenirs = ListeEnfant(etat, "souvenirs");
            if (souvenirs.Nombre < 2) return null;
            int i = (int)(AleatoireDeterministe(etat, "pendule-a") * souvenirs.Nombre)
                    % souvenirs.Nombre;
            int j = (int)(AleatoireDeterministe(etat, "pendule-b") * souvenirs.Nombre)
                    % souvenirs.Nombre;
            if (j == i) j = (j + 1) % souvenirs.Nombre;
            CarteBoucle souvenirA = (CarteBoucle)souvenirs.Obtenir(i);
            CarteBoucle souvenirB = (CarteBoucle)souvenirs.Obtenir(j);
            ListeBoucle associations = ListeEnfant(pendules, "associations");
            CarteBoucle association = CartePaires(new object[]
            {
                "id", "association-" + EntierTexte(associations.Nombre + 1),
                "souvenirs", ListePaires(new object[]
                {
                    TexteEnfant(souvenirA, "id", ""),
                    TexteEnfant(souvenirB, "id", "")
                }),
                "sources", ListePaires(new object[]
                {
                    TexteEnfant(souvenirA, "source", ""),
                    TexteEnfant(souvenirB, "source", "")
                }),
                "idee", "Relier « " + TexteEnfant(souvenirA, "resume", "") +
                    " » et « " + TexteEnfant(souvenirB, "resume", "") + " ».",
                "jour", NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0),
                "deterministe", true
            });
            associations.Ajouter(association);
            associations.GarderDerniers(100);
            Journaliser(etat, "pendules", TexteEnfant(association, "idee", ""));
            return association;
        }
        public static CarteBoucle RepenserEtat(CarteBoucle etat, string idOuTag, CarteBoucle options)
        {
            AssurerEtat(etat);
            ListeBoucle souvenirs = ListeEnfant(etat, "souvenirs");
            CarteBoucle trouve = null;
            for (int i = 0; i < souvenirs.Nombre; i++)
            {
                if (!EstCarte(souvenirs.Obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.Obtenir(i);
                ListeBoucle tags = ListeEnfant(souvenir, "tags");
                if (EgalTexte(TexteEnfant(souvenir, "id", ""), idOuTag) ||
                    EgalTexte(TexteEnfant(souvenir, "tag", ""), idOuTag) ||
                    tags.ContientTexte(idOuTag)) { trouve = souvenir; break; }
            }
            if (trouve == null) return null;
            double jour = NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0);
            ListeBoucle joursRepenses = ListeEnfant(trouve, "jours_repenses");
            bool deja = false;
            for (int i = 0; i < joursRepenses.Nombre; i++)
                if (NombreDe(joursRepenses.Obtenir(i), -1.0) == jour) deja = true;
            if (!deja) joursRepenses.Ajouter(jour);
            double[] poids = new double[] { 1.0, 2.0, 3.0, 5.0, 8.0, 13.0, 21.0, 34.0, 55.0 };
            double budget = Maximum(0.0, joursRepenses.Nombre - 1.0);
            double niveau = 1.0;
            for (int i = 0; i < poids.Length && niveau < 10.0; i++)
            {
                double duree = poids[i] * 36.0 / 142.0;
                if (budget >= duree) { budget = budget - duree; niveau = niveau + 1.0; }
                else { niveau = niveau + budget / duree; break; }
            }
            trouve.Mettre("niveau", Borner(
                Maximum(NombreEnfant(trouve, "niveau", 1.0), niveau), 0.0, 10.0));
            trouve.Mettre("dernier_rappel_jour", jour);
            AppliquerRegleTag(trouve);
            Journaliser(etat, "repensage",
                TexteEnfant(trouve, "id", "") + " niveau=" +
                FormaterNombre(NombreEnfant(trouve, "niveau", 1.0), 2));
            return CopierCarte(trouve);
        }

        // ------------------------------------ sommeil/temps/discussions
        public static CarteBoucle ReverEtat(CarteBoucle etat, CarteBoucle options)
        {
            AssurerEtat(etat);
            ListeBoucle souvenirs = ListeEnfant(etat, "souvenirs");
            ListeBoucle candidats = new ListeBoucle();
            for (int i = 0; i < souvenirs.Nombre; i++)
            {
                if (!EstCarte(souvenirs.Obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.Obtenir(i);
                string source = TexteEnfant(souvenir, "source", "");
                if (EgalTexte(source, "vecu") || EgalTexte(source, "information-recue"))
                    candidats.Ajouter(souvenir);
            }
            if (candidats.Nombre == 0)
                for (int i = 0; i < souvenirs.Nombre; i++)
                    candidats.Ajouter(souvenirs.Obtenir(i));
            ListeBoucle choisis = new ListeBoucle();
            if (candidats.Nombre > 0)
            {
                int i = (int)(AleatoireDeterministe(etat, "reve-a") * candidats.Nombre)
                        % candidats.Nombre;
                choisis.Ajouter(candidats.Obtenir(i));
                if (candidats.Nombre > 1)
                {
                    int j = (int)(AleatoireDeterministe(etat, "reve-b") * candidats.Nombre)
                            % candidats.Nombre;
                    if (j == i) j = (j + 1) % candidats.Nombre;
                    choisis.Ajouter(candidats.Obtenir(j));
                }
            }
            string histoire;
            if (choisis.Nombre > 0)
            {
                histoire = "Je revais a partir de mon vecu : ";
                for (int i = 0; i < choisis.Nombre; i++)
                {
                    if (i > 0) histoire = histoire + " Puis, dans le reve, ";
                    histoire = histoire + TexteEnfant(
                        (CarteBoucle)choisis.Obtenir(i), "resume", "");
                }
                histoire = histoire + ".";
            }
            else histoire =
                "Je revais d un lieu calme, sans souvenir assez consolide.";
            CarteBoucle evenement = CartePaires(new object[]
            {
                "texte", histoire, "source", "reve", "confiance", 0.42,
                "action_proposee", "observer le reve sans le confondre avec le vecu"
            });
            CarteBoucle options2 = options == null
                ? new CarteBoucle() : CopierCarte(options);
            options2.Mettre("consequence", CartePaires(new object[]
            {
                "description", "reve marque comme reve, rappel partiel",
                "reussite", 0.55
            }));
            CarteBoucle cycle = VivreEtat(etat, evenement, options2);
            CarteBoucle sommeil = CarteEnfant(etat, "sommeil");
            ListeBoucle reves = ListeEnfant(sommeil, "reves");
            ListeBoucle sourcesReve = new ListeBoucle();
            for (int i = 0; i < choisis.Nombre; i++)
                sourcesReve.Ajouter(TexteEnfant(
                    (CarteBoucle)choisis.Obtenir(i), "id", ""));
            int longueurRappel = MaximumEntier(40,
                (int)(LongueurTexte(histoire) * 0.55));
            CarteBoucle reve = CartePaires(new object[]
            {
                "id", "reve-" + EntierTexte(reves.Nombre + 1),
                "histoire", histoire, "source", "reve",
                "souvenirs_sources", sourcesReve,
                "jour", NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0),
                "rappel", SousTexte(histoire, 0, longueurRappel) + "..."
            });
            sommeil.Mettre("dernier_reve", reve);
            reves.Ajouter(reve);
            reves.GarderDerniers(50);
            return CartePaires(new object[] { "reve", reve, "cycle", cycle });
        }
        public static CarteBoucle ConsoliderEtat(CarteBoucle etat, CarteBoucle options)
        {
            AssurerEtat(etat);
            CarteBoucle sommeil = CarteEnfant(etat, "sommeil");
            double consolidations = NombreEnfant(sommeil, "consolidations", 0.0) + 1.0;
            sommeil.Mettre("consolidations", consolidations);
            int promus = 0;
            int attenues = 0;
            double jour = NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0);
            ListeBoucle souvenirs = ListeEnfant(etat, "souvenirs");
            for (int i = 0; i < souvenirs.Nombre; i++)
            {
                if (!EstCarte(souvenirs.Obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.Obtenir(i);
                double niveau = NombreEnfant(souvenir, "niveau", 1.0);
                if (niveau >= 10.0) continue;
                double age = jour - NombreEnfant(souvenir, "dernier_rappel_jour",
                    NombreEnfant(souvenir, "cree_jour", 0.0));
                int joursRepenses = ListeEnfant(souvenir, "jours_repenses").Nombre;
                if (joursRepenses >= 3 && age <= 2.0)
                {
                    souvenir.Mettre("niveau", Borner(niveau + 0.08, 0.0, 10.0));
                    promus = promus + 1;
                }
                else if (age > 7.0)
                {
                    souvenir.Mettre("niveau", Borner(
                        niveau - Minimum(0.35, age / 120.0), 0.0, 10.0));
                    attenues = attenues + 1;
                }
                AppliquerRegleTag(souvenir);
            }
            AssocierPendulesEtat(etat, options);
            Journaliser(etat, "adaptation",
                "consolidation promus=" + EntierTexte(promus) +
                " attenues=" + EntierTexte(attenues));
            return CartePaires(new object[]
            {
                "promus", (double)promus, "attenues", (double)attenues,
                "consolidations", consolidations
            });
        }
        public static double DemiVieEmotion(string nom)
        {
            if (EgalTexte(nom, "surprise")) return 0.08;
            if (EgalTexte(nom, "degout")) return 0.12;
            if (EgalTexte(nom, "colere")) return 0.35;
            if (EgalTexte(nom, "peur")) return 0.5;
            if (EgalTexte(nom, "joie")) return 0.8;
            if (EgalTexte(nom, "tristesse")) return 1.4;
            if (EgalTexte(nom, "honte")) return 2.5;
            if (EgalTexte(nom, "culpabilite")) return 3.0;
            if (EgalTexte(nom, "amour")) return 14.0;
            if (EgalTexte(nom, "tendresse")) return 10.0;
            if (EgalTexte(nom, "confiance")) return 9.0;
            if (EgalTexte(nom, "gratitude")) return 5.0;
            if (EgalTexte(nom, "espoir")) return 4.0;
            if (EgalTexte(nom, "calme")) return 2.0;
            return 1.2;
        }
        public static void AvancerPartie(CarteBoucle etat, double part, CarteBoucle options, ListeBoucle reves, ListeBoucle consolidations)
        {
            CarteBoucle temps = CarteEnfant(etat, "temps");
            temps.Mettre("jour", NombreEnfant(temps, "jour", 0.0) + part);
            temps.Mettre("jours_vecus", NombreEnfant(temps, "jours_vecus", 0.0) + part);
            double ageAnnees = Arrondir(
                NombreEnfant(CarteEnfant(etat, "description"), "age", 30.0) +
                NombreEnfant(temps, "jours_vecus", 0.0) / 365.25, 4);
            temps.Mettre("age_annees", ageAnnees);
            temps.Mettre("stade", StadePourAge(ageAnnees));
            CarteBoucle emotions = CarteEnfant(etat, "emotions");
            for (int i = 0; i < EmotionsBoucle.Length; i++)
            {
                CarteBoucle emotion = CarteEnfant(emotions, EmotionsBoucle[i]);
                emotion.Mettre("intensite", Arrondir(
                    NombreEnfant(emotion, "intensite", 0.0) *
                    PuissanceDemi(part / DemiVieEmotion(EmotionsBoucle[i])), 3));
            }
            CarteBoucle motifs = CarteEnfant(etat, "motifs");
            string[] nomsMotifs = new string[]
                { "souffrance", "plaisir", "doute", "ego" };
            for (int i = 0; i < nomsMotifs.Length; i++)
            {
                double valeur = NombreEnfant(motifs, nomsMotifs[i], 0.0);
                motifs.Mettre(nomsMotifs[i], Arrondir(Borner(
                    valeur + (18.0 - valeur) * Minimum(1.0, part * 0.22),
                    0.0, 100.0), 3));
            }
            CarteBoucle culpabilite = CarteEnfant(etat, "culpabilite");
            double avant = NombreEnfant(culpabilite, "valeur", 0.0);
            double apres = Arrondir(Borner(
                avant * PuissanceDemi(part / 7.0), 0.0, 100.0), 3);
            culpabilite.Mettre("valeur", apres);
            if (avant > apres)
                culpabilite.Mettre("derniere_baisse_jour",
                    NombreEnfant(temps, "jour", 0.0));
            CarteBoucle corps = CarteEnfant(etat, "corps");
            corps.Mettre("faim", Borner(NombreEnfant(corps, "faim", 0.0) + part * 18.0, 0.0, 100.0));
            corps.Mettre("fatigue", Borner(NombreEnfant(corps, "fatigue", 0.0) + part * 22.0, 0.0, 100.0));
            corps.Mettre("energie", Borner(NombreEnfant(corps, "energie", 0.0) - part * 12.0, 0.0, 100.0));
            SynchroniserSensDepuisCorps(etat);
            ListeBoucle souvenirs = ListeEnfant(etat, "souvenirs");
            for (int i = 0; i < souvenirs.Nombre; i++)
            {
                if (!EstCarte(souvenirs.Obtenir(i))) continue;
                CarteBoucle souvenir = (CarteBoucle)souvenirs.Obtenir(i);
                double niveau = NombreEnfant(souvenir, "niveau", 1.0);
                if (niveau >= 10.0) continue;
                double age = NombreEnfant(temps, "jour", 0.0) -
                    NombreEnfant(souvenir, "dernier_rappel_jour",
                        NombreEnfant(souvenir, "cree_jour", 0.0));
                if (age > 1.0)
                    souvenir.Mettre("niveau", Borner(
                        niveau - part / (8.0 + niveau * 9.0), 0.0, 10.0));
                AppliquerRegleTag(souvenir);
            }
            CarteBoucle etatsActifs = CarteEnfant(
                CarteEnfant(etat, "avatar_petit_cerveau"), "etats_actifs");
            string[] clesActifs = etatsActifs.ClesTableau();
            for (int i = 0; i < clesActifs.Length; i++)
            {
                CarteBoucle actif = CarteEnfant(etatsActifs, clesActifs[i]);
                actif.Mettre("charge", Borner(
                    NombreEnfant(actif, "charge", 0.0) - part * 9.0, 0.0, 100.0));
            }
            if (part >= 0.99)
            {
                CarteBoucle sommeil = CarteEnfant(etat, "sommeil");
                sommeil.Mettre("dort", true);
                sommeil.Mettre("minutes_aujourdhui", 480.0);
                consolidations.Ajouter(ConsoliderEtat(etat, options));
                CarteBoucle resultatReve = ReverEtat(etat, options);
                reves.Ajouter(CarteEnfant(resultatReve, "reve"));
                sommeil.Mettre("dort", false);
                corps.Mettre("fatigue", Borner(
                    NombreEnfant(corps, "fatigue", 0.0) - 55.0, 0.0, 100.0));
                corps.Mettre("energie", Borner(
                    NombreEnfant(corps, "energie", 0.0) + 38.0, 0.0, 100.0));
                SynchroniserSensDepuisCorps(etat);
            }
        }
        public static CarteBoucle AvancerTempsEtat(CarteBoucle etat, double jours, CarteBoucle options)
        {
            AssurerEtat(etat);
            if (options == null) options = new CarteBoucle();
            if (jours < 0.0 || jours != jours) jours = 0.0;
            long joursEntiers = (long)Plancher(jours);
            double fraction = jours - (double)joursEntiers;
            ListeBoucle reves = new ListeBoucle();
            ListeBoucle consolidations = new ListeBoucle();
            for (long i = 0; i < joursEntiers; i++)
                AvancerPartie(etat, 1.0, options, reves, consolidations);
            if (fraction > 0.0)
                AvancerPartie(etat, fraction, options, reves, consolidations);
            CarteBoucle temps = CarteEnfant(etat, "temps");
            double minute = NombreEnfant(temps, "minute", 480.0) + jours * 1440.0;
            minute = minute - Plancher(minute / 1440.0) * 1440.0;
            temps.Mettre("minute", Plancher(minute));
            Journaliser(etat, "adaptation",
                FormaterCanonique(jours) +
                " jour(s) simules, sommeil et consolidation inclus");
            return CartePaires(new object[]
            {
                "jours", jours, "reves", reves,
                "consolidations", consolidations,
                "culpabilite", Copier(CarteEnfant(etat, "culpabilite")),
                "temps", Copier(temps)
            });
        }
        public static CarteBoucle DiscuterEtats(CarteBoucle etatA, CarteBoucle etatB, string sujet, CarteBoucle options)
        {
            AssurerEtat(etatA);
            AssurerEtat(etatB);
            ListeBoucle conceptsSujet = Concepts(sujet);
            double prefA = 0.0;
            double prefB = 0.0;
            CarteBoucle preferencesA = CarteEnfant(
                CarteEnfant(etatA, "apprentissage"), "preferences");
            CarteBoucle preferencesB = CarteEnfant(
                CarteEnfant(etatB, "apprentissage"), "preferences");
            for (int i = 0; i < conceptsSujet.Nombre; i++)
            {
                string concept = (string)conceptsSujet.Obtenir(i);
                prefA = prefA + NombreEnfant(preferencesA, concept, 0.0);
                prefB = prefB + NombreEnfant(preferencesB, concept, 0.0);
            }
            bool accord = Absolu(prefA - prefB) < 0.45;
            string decision = accord ? "accord" : "compromis apres desaccord";
            string nomA = TexteEnfant(CarteEnfant(etatA, "description"), "nom", "");
            string nomB = TexteEnfant(CarteEnfant(etatB, "description"), "nom", "");
            string action = accord ? "exprimer un accord" : "chercher un compromis";
            CarteBoucle optionsA = options == null
                ? new CarteBoucle() : CopierCarte(options);
            optionsA.Mettre("consequence", CartePaires(new object[]
            {
                "description", decision, "reussite", accord ? 0.78 : 0.64
            }));
            CarteBoucle cycleA = VivreEtat(etatA, CartePaires(new object[]
            {
                "texte", "Discussion avec " + nomB + " sur " + sujet,
                "source", "vecu", "interlocuteur", nomB,
                "action_proposee", action
            }), optionsA);
            CarteBoucle optionsB = options == null
                ? new CarteBoucle() : CopierCarte(options);
            optionsB.Mettre("consequence", CartePaires(new object[]
            {
                "description", decision, "reussite", accord ? 0.78 : 0.64
            }));
            CarteBoucle cycleB = VivreEtat(etatB, CartePaires(new object[]
            {
                "texte", "Discussion avec " + nomA + " sur " + sujet,
                "source", "vecu", "interlocuteur", nomA,
                "action_proposee", action
            }), optionsB);
            CarteBoucle discussion = CartePaires(new object[]
            {
                "sujet", sujet, "accord", accord, "decision", decision,
                "reconciliation", true,
                "jour", NombreEnfant(CarteEnfant(etatA, "temps"), "jour", 0.0)
            });
            ListeEnfant(CarteEnfant(etatA, "social"), "discussions")
                .Ajouter(Copier(discussion));
            ListeEnfant(CarteEnfant(etatB, "social"), "discussions")
                .Ajouter(Copier(discussion));
            CarteBoucle relationsA = CarteEnfant(CarteEnfant(etatA, "social"), "relations");
            CarteBoucle relationA = CarteEnfant(relationsA, nomB);
            relationA.Mettre("confiance", Borner(
                NombreEnfant(relationA, "confiance", 0.5) +
                (accord ? 0.04 : 0.015), 0.0, 1.0));
            CarteBoucle relationsB = CarteEnfant(CarteEnfant(etatB, "social"), "relations");
            CarteBoucle relationB = CarteEnfant(relationsB, nomA);
            relationB.Mettre("confiance", Borner(
                NombreEnfant(relationB, "confiance", 0.5) +
                (accord ? 0.04 : 0.015), 0.0, 1.0));
            return CartePaires(new object[]
            {
                "discussion", discussion, "cycle_a", cycleA, "cycle_b", cycleB,
                "memoires_separees", true
            });
        }
        public static CarteBoucle PreparerNaissanceEtat(CarteBoucle etat, CarteBoucle descriptionEnfant, CarteBoucle autreParent, CarteBoucle options)
        {
            AssurerEtat(etat);
            double pourcentage = 5.0 + Plancher(
                AleatoireDeterministe(etat, "naissance") * 91.0);
            string nomAutre = autreParent == null ? null
                : TexteEnfant(CarteEnfant(autreParent, "description"), "nom", "");
            CarteBoucle proposition = CartePaires(new object[]
            {
                "id", "naissance-" + HashHexa(
                    TexteEnfant(etat, "id", "") + ":" +
                    FormaterCanonique(NombreEnfant(etat, "compteur_evenements", 0.0)) +
                    ":" + FormaterCanonique(pourcentage)),
                "pourcentage", pourcentage,
                "description", DescriptionNormalisee(descriptionEnfant),
                "autre_parent", nomAutre,
                "confirmation_requise", true,
                "jour", NombreEnfant(CarteEnfant(etat, "temps"), "jour", 0.0)
            });
            CarteEnfant(etat, "naissance").Mettre("proposition", proposition);
            Journaliser(etat, "naissance",
                "proposition " + FormaterCanonique(pourcentage) +
                "% en attente de confirmation explicite");
            return CopierCarte(proposition);
        }
        public static CarteBoucle ConfirmerNaissanceEtat(CarteBoucle etat, bool confirmationExplicite, CarteBoucle autreParent, CarteBoucle options)
        {
            AssurerEtat(etat);
            if (!confirmationExplicite)
                return CartePaires(new object[]
                {
                    "refusee", true,
                    "raison", "confirmation explicite requise"
                });
            CarteBoucle naissance = CarteEnfant(etat, "naissance");
            object propositionObjet = naissance.Obtenir("proposition");
            if (!EstCarte(propositionObjet))
                return CartePaires(new object[]
                {
                    "refusee", true, "raison", "aucune proposition"
                });
            CarteBoucle proposition = (CarteBoucle)propositionObjet;
            double tirage = AleatoireDeterministe(etat,
                "naissance-confirmation:" + TexteEnfant(proposition, "id", "")) * 100.0;
            if (tirage > NombreEnfant(proposition, "pourcentage", 0.0))
                return CartePaires(new object[]
                {
                    "refusee", true,
                    "raison", "tirage deterministe superieur au pourcentage propose",
                    "tirage", Arrondir(tirage, 2)
                });
            CarteBoucle facilites = new CarteBoucle();
            CarteBoucle[] parents = new CarteBoucle[] { etat, autreParent };
            for (int p = 0; p < parents.Length; p++)
            {
                if (parents[p] == null) continue;
                CarteBoucle competences = CarteEnfant(
                    CarteEnfant(parents[p], "apprentissage"), "competences");
                string[] cles = competences.ClesTableau();
                for (int i = 0; i < cles.Length; i++)
                {
                    double candidate = Borner(
                        NombreEnfant(competences, cles[i], 0.0) * 0.5, 0.0, 1.0);
                    if (candidate > NombreEnfant(facilites, cles[i], 0.0))
                        facilites.Mettre(cles[i], candidate);
                }
            }
            CarteBoucle description = CopierCarte(
                CarteEnfant(proposition, "description"));
            description.Mettre("facilites_heritees", facilites);
            description.Mettre("age", 0.0);
            CarteBoucle optionsEnfant = CartePaires(new object[]
                { "graine", TexteEnfant(proposition, "id", "") });
            CarteBoucle enfant = CreerEtat(description, optionsEnfant);
            naissance.Mettre("proposition", null);
            Journaliser(etat, "naissance",
                "enfant cree avec facilites heritees, sans souvenirs des parents");
            return CartePaires(new object[]
            {
                "refusee", false, "enfant", enfant,
                "facilites_heritees", facilites,
                "souvenirs_herites", 0.0
            });
        }
        public static CarteBoucle ReparerCulpabiliteEtat(CarteBoucle etat, string action, CarteBoucle options)
        {
            AssurerEtat(etat);
            double avant = NombreEnfant(CarteEnfant(etat, "culpabilite"), "valeur", 0.0);
            CarteBoucle options2 = options == null
                ? new CarteBoucle() : CopierCarte(options);
            options2.Mettre("consequence", CartePaires(new object[]
            {
                "description", "reparation accomplie et consequence observee",
                "reussite", 0.82
            }));
            CarteBoucle cycle = VivreEtat(etat, CartePaires(new object[]
            {
                "texte", "Reparation : " + (action == null ? "" : action),
                "source", "vecu", "action_proposee", action
            }), options2);
            double apres = NombreEnfant(CarteEnfant(etat, "culpabilite"), "valeur", 0.0);
            return CartePaires(new object[]
            {
                "avant", avant, "apres", apres,
                "baisse", Arrondir(avant - apres, 3), "cycle", cycle
            });
        }
        public static CarteBoucle RepondreEtat(CarteBoucle etat, string message, CarteBoucle options)
        {
            AssurerEtat(etat);
            string norm = Normaliser(message);
            CarteBoucle preparation = PreparerExperienceEtat(etat,
                CartePaires(new object[]
                {
                    "texte", message == null ? "" : message,
                    "source", "vecu", "action_proposee", "repondre"
                }), options);
            string reponse;
            if (ContientMotif(norm, "qui es tu") || ContientMotif(norm, "ton nom") ||
                ContientMotif(norm, "comment tu t appelles"))
                reponse = "Je suis " + TexteEnfant(
                    CarteEnfant(etat, "description"), "nom", "") + ".";
            else if (ContientMotif(norm, "quel age") || ContientMotif(norm, "ton age"))
                reponse = "J ai " + EntierTexte((long)NombreEnfant(
                    CarteEnfant(etat, "temps"), "age_annees", 0.0)) + " ans.";
            else
            {
                ListeBoucle rappels = ChercherSouvenirsEtat(etat, message,
                    CartePaires(new object[]
                        { "source", "vecu", "limite", 1.0 }));
                string objectif = TexteEnfant(CarteEnfant(
                    CarteEnfant(preparation, "objectifs"), "retenu"), "texte", "");
                if (ContientMotif(norm, "souviens") || ContientMotif(norm, "vecu") ||
                    ContientMotif(norm, "passe") || ContientMotif(norm, "hier"))
                {
                    if (rappels.Nombre > 0)
                    {
                        CarteBoucle souvenir = CarteEnfant(
                            (CarteBoucle)rappels.Obtenir(0), "souvenir");
                        reponse = "Je me souviens de ceci, que j ai vecu : " +
                            TexteEnfant(souvenir, "resume", "");
                    }
                    else reponse = "Je n ai pas de souvenir vecu de cela ; " +
                        "je ne vais pas l inventer.";
                }
                else if (rappels.Nombre > 0 &&
                    NombreEnfant((CarteBoucle)rappels.Obtenir(0), "similarite", 0.0) >= 0.35)
                {
                    CarteBoucle souvenir = CarteEnfant(
                        (CarteBoucle)rappels.Obtenir(0), "souvenir");
                    reponse = "Cela me rappelle ce que j ai vecu : " +
                        TexteEnfant(souvenir, "resume", "") +
                        " Mon objectif actuel est " + objectif + ".";
                }
                else reponse = "Je te lis. Mon ressenti dominant est " +
                    TexteEnfant(CarteEnfant(preparation, "reaction"), "emotion", "") +
                    ", et mon objectif actuel est " + objectif + ".";
            }
            CarteBoucle cycle = AccomplirExperienceEtat(etat, preparation,
                "repondre : " + reponse,
                CartePaires(new object[]
                {
                    "description", "reponse envoyee", "reussite", 0.66
                }), options);
            return CartePaires(new object[]
                { "reponse", reponse, "cycle", cycle });
        }

        // --------------------------------------- indicateurs/export pur
        public static CarteBoucle IndicateursEtat(CarteBoucle etat)
        {
            AssurerEtat(etat);
            CarteBoucle zones = CarteEnfant(
                CarteEnfant(etat, "monde_interieur"), "zones");
            string[] nomsZones = new string[] { "memoire", "projection", "miroir" };
            CarteBoucle charges = new CarteBoucle();
            double chargeMin = 100.0;
            double chargeMax = 0.0;
            for (int i = 0; i < nomsZones.Length; i++)
            {
                double charge = NombreEnfant(
                    CarteEnfant(zones, nomsZones[i]), "charge", 0.0);
                charges.Mettre(nomsZones[i], charge);
                if (charge < chargeMin) chargeMin = charge;
                if (charge > chargeMax) chargeMax = charge;
            }
            ListeBoucle souvenirs = ListeEnfant(etat, "souvenirs");
            int sourcesDistinctes = 0;
            for (int i = 0; i < SourcesBoucle.Length; i++)
            {
                bool presente = false;
                for (int j = 0; j < souvenirs.Nombre; j++)
                    if (EstCarte(souvenirs.Obtenir(j)) && EgalTexte(
                        TexteEnfant((CarteBoucle)souvenirs.Obtenir(j), "source", ""),
                        SourcesBoucle[i])) presente = true;
                if (presente) sourcesDistinctes = sourcesDistinctes + 1;
            }
            CarteBoucle avatar = CarteEnfant(etat, "avatar_petit_cerveau");
            CarteBoucle apprentissage = CarteEnfant(etat, "apprentissage");
            double experiences = 0.0;
            string[] nomsApprentissage = new string[]
                { "conscient", "subconscient", "petit_cerveau" };
            for (int i = 0; i < nomsApprentissage.Length; i++)
                experiences = experiences + NombreEnfant(
                    CarteEnfant(apprentissage, nomsApprentissage[i]),
                    "experiences", 0.0);
            ListeBoucle predictions = ListeEnfant(etat, "predictions");
            int verifiees = 0;
            for (int i = 0; i < predictions.Nombre; i++)
                if (EstCarte(predictions.Obtenir(i)) && EgalTexte(
                    TexteEnfant((CarteBoucle)predictions.Obtenir(i), "statut", ""),
                    "verifiee")) verifiees = verifiees + 1;
            CarteBoucle sommeil = CarteEnfant(etat, "sommeil");
            return CartePaires(new object[]
            {
                "note", "Indicateurs fonctionnels observables seulement ; " +
                    "aucune preuve d experience subjective reelle, aucun " +
                    "pourcentage de vraie conscience.",
                "boucle", CartePaires(new object[]
                {
                    "evenements", NombreEnfant(etat, "compteur_evenements", 0.0),
                    "souvenirs", (double)souvenirs.Nombre,
                    "etapes_journalisees",
                        (double)ListeEnfant(etat, "journal").Nombre,
                    "simultaneite_monde_virtuel", BooleenEnfant(
                        CarteEnfant(etat, "monde_interieur"),
                        "simultane_au_vecu", true)
                }),
                "zones", CartePaires(new object[]
                {
                    "charges", charges,
                    "differenciation", Arrondir(chargeMax - chargeMin, 2)
                }),
                "avatar", CartePaires(new object[]
                {
                    "controle_par_conscient",
                        BooleenEnfant(avatar, "controle_par_conscient", true),
                    "interruptions_conscient",
                        NombreEnfant(avatar, "interruptions_conscient", 0.0),
                    "modulations_pendant_enregistrement",
                        NombreEnfant(avatar,
                            "modulations_pendant_enregistrement", 0.0),
                    "reconstructions",
                        NombreEnfant(avatar, "reconstructions", 0.0)
                }),
                "sources", CartePaires(new object[]
                {
                    "distinctes", (double)sourcesDistinctes,
                    "compteurs", Copier(CarteEnfant(etat, "sources"))
                }),
                "apprentissage", CartePaires(new object[]
                {
                    "experiences_trois_zones", experiences,
                    "preferences",
                        (double)CarteEnfant(apprentissage, "preferences").Nombre
                }),
                "attention", CartePaires(new object[]
                {
                    "capacite", NombreEnfant(
                        CarteEnfant(etat, "attention"), "capacite", 2.0),
                    "contenus_actuels", (double)ListeEnfant(
                        CarteEnfant(etat, "attention"), "contenus").Nombre
                }),
                "predictions", CartePaires(new object[]
                {
                    "total", (double)predictions.Nombre,
                    "verifiees", (double)verifiees
                }),
                "sommeil", CartePaires(new object[]
                {
                    "reves", (double)ListeEnfant(sommeil, "reves").Nombre,
                    "consolidations", NombreEnfant(sommeil, "consolidations", 0.0)
                }),
                "culpabilite", Copier(CarteEnfant(etat, "culpabilite")),
                "sens", CartePaires(new object[]
                {
                    "couverture", TexteEnfant(
                        CouvertureSensEtat(etat), "couverture", ""),
                    "presents", NombreEnfant(
                        CouvertureSensEtat(etat), "presents", 0.0),
                    "total", NombreEnfant(
                        CouvertureSensEtat(etat), "total", 0.0),
                    "par_categorie", CarteEnfant(
                        CouvertureSensEtat(etat), "par_categorie"),
                    "alias_herites", ListeEnfant(
                        CouvertureSensEtat(etat), "alias_herites"),
                    "alias_compte_dans_couverture", false,
                    "fiabilite_moyenne", NombreEnfant(
                        CouvertureSensEtat(etat),
                        "fiabilite_moyenne", 0.0),
                    "objectifs_sensoriels", Copier(ListeEnfant(
                        CarteEnfant(etat, "corps"),
                        "objectifs_sensoriels")),
                    "attribution_corps", TexteEnfant(
                        CarteEnfant(etat, "corps"),
                        "attribution_corps", "soi"),
                    "deplacement_prudent", BooleenEnfant(
                        CarteEnfant(etat, "corps"),
                        "deplacement_prudent", false)
                })
            });
        }
        public static CarteBoucle AblationEtat(CarteBoucle etat, string mecanisme)
        {
            CarteBoucle copie = CopierCarte(etat);
            AssurerEtat(copie);
            bool connu = true;
            if (EgalTexte(mecanisme, "zones"))
            {
                CarteBoucle zones = CarteEnfant(
                    CarteEnfant(copie, "monde_interieur"), "zones");
                string[] noms = new string[] { "memoire", "projection", "miroir" };
                for (int i = 0; i < noms.Length; i++)
                    CarteEnfant(zones, noms[i]).Mettre("charge", 50.0);
            }
            else if (EgalTexte(mecanisme, "avatar"))
            {
                CarteBoucle avatar = CarteEnfant(copie, "avatar_petit_cerveau");
                avatar.Mettre("controle_par_conscient", false);
                avatar.Mettre("modulations_pendant_enregistrement", 0.0);
                avatar.Mettre("reconstructions", 0.0);
            }
            else if (EgalTexte(mecanisme, "sources"))
            {
                ListeBoucle souvenirs = ListeEnfant(copie, "souvenirs");
                for (int i = 0; i < souvenirs.Nombre; i++)
                    if (EstCarte(souvenirs.Obtenir(i)))
                        ((CarteBoucle)souvenirs.Obtenir(i)).Mettre("source", "vecu");
                CarteBoucle sources = CarteEnfant(copie, "sources");
                for (int i = 0; i < SourcesBoucle.Length; i++)
                    sources.Mettre(SourcesBoucle[i],
                        EgalTexte(SourcesBoucle[i], "vecu")
                            ? (double)souvenirs.Nombre : 0.0);
            }
            else if (EgalTexte(mecanisme, "apprentissage"))
            {
                CarteBoucle apprentissage = CarteEnfant(copie, "apprentissage");
                string[] noms = new string[]
                    { "conscient", "subconscient", "petit_cerveau" };
                for (int i = 0; i < noms.Length; i++)
                    CarteEnfant(apprentissage, noms[i]).Mettre("experiences", 0.0);
                apprentissage.Mettre("preferences", new CarteBoucle());
            }
            else connu = false;
            CarteBoucle resultat = IndicateursEtat(copie);
            resultat.Mettre("mecanisme_ablation", mecanisme == null ? "" : mecanisme);
            resultat.Mettre("mecanisme_connu", connu);
            return resultat;
        }
        public static void EcrireCanonique(TexteBoucle tampon, object valeur)
        {
            if (valeur == null) { tampon.AjouterTexte("null"); return; }
            if (EstBooleen(valeur))
            {
                tampon.AjouterTexte(BooleenDe(valeur, false) ? "true" : "false");
                return;
            }
            if (EstNombre(valeur))
            {
                tampon.AjouterTexte(FormaterCanonique(NombreDe(valeur, 0.0)));
                return;
            }
            if (EstTexte(valeur))
            {
                string texte = (string)valeur;
                tampon.AjouterChar('"');
                for (int i = 0; i < LongueurTexte(texte); i++)
                {
                    char c = CharA(texte, i);
                    if (c == '"') tampon.AjouterTexte("\\\"");
                    else if (c == '\\') tampon.AjouterTexte("\\\\");
                    else if (c == '\n') tampon.AjouterTexte("\\n");
                    else if (c == '\r') tampon.AjouterTexte("\\r");
                    else if (c == '\t') tampon.AjouterTexte("\\t");
                    else if (c == '\b') tampon.AjouterTexte("\\b");
                    else if (c == '\f') tampon.AjouterTexte("\\f");
                    else if (c < 32)
                    {
                        tampon.AjouterTexte("\\u00");
                        string chiffres = "0123456789abcdef";
                        tampon.AjouterChar(CharA(chiffres, c / 16));
                        tampon.AjouterChar(CharA(chiffres, c % 16));
                    }
                    else tampon.AjouterChar(c);
                }
                tampon.AjouterChar('"');
                return;
            }
            if (EstListe(valeur))
            {
                ListeBoucle liste = (ListeBoucle)valeur;
                tampon.AjouterChar('[');
                for (int i = 0; i < liste.Nombre; i++)
                {
                    if (i > 0) tampon.AjouterChar(',');
                    EcrireCanonique(tampon, liste.Obtenir(i));
                }
                tampon.AjouterChar(']');
                return;
            }
            if (EstCarte(valeur))
            {
                CarteBoucle carte = (CarteBoucle)valeur;
                string[] cles = carte.ClesTableau();
                for (int i = 1; i < cles.Length; i++)
                {
                    string cle = cles[i];
                    int j = i - 1;
                    while (j >= 0 && ComparerTexte(cles[j], cle) > 0)
                    {
                        cles[j + 1] = cles[j];
                        j = j - 1;
                    }
                    cles[j + 1] = cle;
                }
                tampon.AjouterChar('{');
                for (int i = 0; i < cles.Length; i++)
                {
                    if (i > 0) tampon.AjouterChar(',');
                    EcrireCanonique(tampon, cles[i]);
                    tampon.AjouterChar(':');
                    EcrireCanonique(tampon, carte.Obtenir(cles[i]));
                }
                tampon.AjouterChar('}');
                return;
            }
            tampon.AjouterTexte("null");
        }
        public static string EtatCanonique(CarteBoucle etat)
        {
            TexteBoucle tampon = new TexteBoucle();
            EcrireCanonique(tampon, etat);
            return tampon.Texte();
        }
        public static string ExporterEtatTexte(CarteBoucle etat)
        {
            AssurerEtat(etat);
            string contenu = EtatCanonique(etat);
            CarteBoucle paquet = CartePaires(new object[]
            {
                "format", "boucle-fonctionnelle",
                "version", VersionBoucle,
                "somme_controle", SommeControle(contenu),
                "etat", etat
            });
            TexteBoucle tampon = new TexteBoucle();
            EcrireCanonique(tampon, paquet);
            return tampon.Texte();
        }
        public static CarteBoucle ImporterEtatTexte(string texteExporte)
        {
            if (texteExporte == null || LongueurTexte(texteExporte) == 0)
                return CartePaires(new object[]
                {
                    "erreur", "format d etat inconnu", "refusee", true
                });
            AnalyseurJsonBoucle analyseur = new AnalyseurJsonBoucle();
            analyseur.TexteSource = texteExporte;
            object paquetObjet = analyseur.AnalyserValeur();
            analyseur.SauterEspaces();
            if (LongueurTexte(analyseur.Erreur) > 0 ||
                analyseur.Position < LongueurTexte(texteExporte) ||
                !EstCarte(paquetObjet))
                return CartePaires(new object[]
                {
                    "erreur", "format d etat inconnu", "refusee", true
                });
            CarteBoucle paquet = (CarteBoucle)paquetObjet;
            if (!EgalTexte(TexteEnfant(paquet, "format", ""), "boucle-fonctionnelle") ||
                !EstCarte(paquet.Obtenir("etat")))
                return CartePaires(new object[]
                {
                    "erreur", "format d etat inconnu", "refusee", true
                });
            CarteBoucle etat = (CarteBoucle)paquet.Obtenir("etat");
            string somme = SommeControle(EtatCanonique(etat));
            if (!EgalTexte(somme, TexteEnfant(paquet, "somme_controle", "")))
                return CartePaires(new object[]
                {
                    "erreur", "somme de controle invalide", "refusee", true
                });
            return AssurerEtat(CopierCarte(etat));
        }

        // ------------------------------------------ méthodes d'instance
        public CarteBoucle Vivre(CarteBoucle evenement, CarteBoucle options)
        {
            return VivreEtat(etatInterne, evenement, options);
        }
        public CarteBoucle Vivre(CarteBoucle evenement)
        {
            return VivreEtat(etatInterne, evenement, null);
        }
        public CarteBoucle Vivre(string texte)
        {
            return VivreEtat(etatInterne, CartePaires(new object[]
            {
                "texte", texte == null ? "" : texte, "source", "vecu"
            }), null);
        }
        public CarteBoucle PreparerExperience(CarteBoucle evenement, CarteBoucle options)
        {
            return PreparerExperienceEtat(etatInterne, evenement, options);
        }
        public CarteBoucle PreparerExperience(CarteBoucle evenement)
        {
            return PreparerExperienceEtat(etatInterne, evenement, null);
        }
        public CarteBoucle AccomplirExperience(CarteBoucle preparation, string action, CarteBoucle consequence, CarteBoucle options)
        {
            return AccomplirExperienceEtat(etatInterne, preparation, action, consequence, options);
        }
        public CarteBoucle AccomplirExperience(CarteBoucle preparation, string action, CarteBoucle consequence)
        {
            return AccomplirExperienceEtat(etatInterne, preparation, action, consequence, null);
        }
        public CarteBoucle Imaginer(string texteImagine, CarteBoucle options)
        {
            return ImaginerEtat(etatInterne, texteImagine, options);
        }
        public CarteBoucle Imaginer(string texteImagine)
        {
            return ImaginerEtat(etatInterne, texteImagine, null);
        }
        public CarteBoucle RecevoirInformation(string texteInfo, CarteBoucle options)
        {
            return RecevoirInformationEtat(etatInterne, texteInfo, options);
        }
        public CarteBoucle RecevoirInformation(string texteInfo)
        {
            return RecevoirInformationEtat(etatInterne, texteInfo, null);
        }
        public CarteBoucle Rever(CarteBoucle options)
        {
            return ReverEtat(etatInterne, options);
        }
        public CarteBoucle Rever()
        {
            return ReverEtat(etatInterne, null);
        }
        public CarteBoucle Consolider(CarteBoucle options)
        {
            return ConsoliderEtat(etatInterne, options);
        }
        public CarteBoucle Consolider()
        {
            return ConsoliderEtat(etatInterne, null);
        }
        public CarteBoucle AvancerTemps(double jours, CarteBoucle options)
        {
            return AvancerTempsEtat(etatInterne, jours, options);
        }
        public CarteBoucle AvancerTemps(double jours)
        {
            return AvancerTempsEtat(etatInterne, jours, null);
        }
        public CarteBoucle AvancerTemps(CarteBoucle duree, CarteBoucle options)
        {
            double jours = duree == null ? 0.0
                : NombreEnfant(duree, "jours", 0.0) +
                  NombreEnfant(duree, "minutes", 0.0) / 1440.0;
            return AvancerTempsEtat(etatInterne, jours, options);
        }
        public CarteBoucle ControlerAvatar(CarteBoucle changement, CarteBoucle options)
        {
            return ControlerAvatarEtat(etatInterne, changement, options);
        }
        public CarteBoucle ControlerAvatar(CarteBoucle changement)
        {
            return ControlerAvatarEtat(etatInterne, changement, null);
        }
        public CarteBoucle EvaluerMorale(string texteAction, CarteBoucle options)
        {
            return EvaluerMoralePure(texteAction, options);
        }
        public CarteBoucle EvaluerMorale(string texteAction)
        {
            return EvaluerMoralePure(texteAction, null);
        }
        public CarteBoucle ReparerCulpabilite(string action, CarteBoucle options)
        {
            return ReparerCulpabiliteEtat(etatInterne, action, options);
        }
        public CarteBoucle ReparerCulpabilite(string action)
        {
            return ReparerCulpabiliteEtat(etatInterne, action, null);
        }
        public CarteBoucle Repondre(string message, CarteBoucle options)
        {
            return RepondreEtat(etatInterne, message, options);
        }
        public CarteBoucle Repondre(string message)
        {
            return RepondreEtat(etatInterne, message, null);
        }
        public CarteBoucle LireSens(string nom)
        {
            return LireSensEtat(etatInterne, nom);
        }
        public CarteBoucle LireSens()
        {
            return LireSensEtat(etatInterne, null);
        }
        public CarteBoucle EcrireSens(string nom, CarteBoucle detail)
        {
            return EcrireSensEtat(etatInterne, nom, detail);
        }
        public CarteBoucle EcrireSens(string nom, double intensite)
        {
            CarteBoucle detail = new CarteBoucle();
            detail.Mettre("intensite", intensite);
            detail.Mettre("source", "vecu");
            return EcrireSensEtat(etatInterne, nom, detail);
        }
        public CarteBoucle CouvertureSens()
        {
            return CouvertureSensEtat(etatInterne);
        }
        public CarteBoucle Indicateurs()
        {
            return IndicateursEtat(etatInterne);
        }
        public CarteBoucle Ablation(string mecanisme)
        {
            return AblationEtat(etatInterne, mecanisme);
        }
        public string ExporterEtat()
        {
            return ExporterEtatTexte(etatInterne);
        }
        public CarteBoucle ImporterEtat(string texteExporte)
        {
            CarteBoucle resultat = ImporterEtatTexte(texteExporte);
            if (resultat.Contient("erreur")) return resultat;
            etatInterne = resultat;
            return CartePaires(new object[]
            {
                "importe", true, "indicateurs", IndicateursEtat(etatInterne)
            });
        }
        public ListeBoucle ChercherSouvenirs(string requete, CarteBoucle options)
        {
            return ChercherSouvenirsEtat(etatInterne, requete, options);
        }
        public ListeBoucle ChercherSouvenirs(string requete)
        {
            return ChercherSouvenirsEtat(etatInterne, requete, null);
        }
        public CarteBoucle AjouterPrediction(string cle, object valeurPrevue, double confiance)
        {
            return AjouterPredictionEtat(etatInterne, cle, valeurPrevue, confiance);
        }
        public CarteBoucle AjouterPrediction(string cle, object valeurPrevue)
        {
            return AjouterPredictionEtat(etatInterne, cle, valeurPrevue, 0.72);
        }
        public CarteBoucle Repenser(string idOuTag, CarteBoucle options)
        {
            return RepenserEtat(etatInterne, idOuTag, options);
        }
        public CarteBoucle AssocierPendules(CarteBoucle options)
        {
            return AssocierPendulesEtat(etatInterne, options);
        }
        public CarteBoucle Discuter(BoucleFonctionnelle autre, string sujet, CarteBoucle options)
        {
            return DiscuterEtats(etatInterne, autre.etatInterne, sujet, options);
        }
        public CarteBoucle PreparerNaissance(CarteBoucle descriptionEnfant, BoucleFonctionnelle autreParent, CarteBoucle options)
        {
            return PreparerNaissanceEtat(etatInterne, descriptionEnfant,
                autreParent == null ? null : autreParent.etatInterne, options);
        }
        public CarteBoucle ConfirmerNaissance(bool confirmationExplicite, BoucleFonctionnelle autreParent, CarteBoucle options)
        {
            return ConfirmerNaissanceEtat(etatInterne, confirmationExplicite,
                autreParent == null ? null : autreParent.etatInterne, options);
        }
    }

    // ========================================================================
    // DÉMO — intégration hôte, classe Program séparée, à retirer pour
    // l'intégration Unity. System.Console n'est utilisé qu'ici (sortie hôte).
    // Personnage fictif de démonstration.
    // ========================================================================
    public static class Program
    {
        private static int reussites, echecs;
        private static void Verifier(string nom, bool condition)
        {
            System.Console.WriteLine((condition ? "[OK]   " : "[ÉCHEC] ") + nom);
            if (condition) reussites++; else echecs++;
        }

        public static int Main()
        {
            var desc = new DescriptionPersonnage
            {
                Nom = "Mira Solen", Genre = "femme", Age = 34,
                Traits = new List<string> { "curieuse", "patiente" },
                Valeurs = new List<string> { "honnêteté", "entraide" },
                Aspiration = "cartographier des côtes inconnues",
                Competences = new Dictionary<string, double> { { "navigation", 0.7 }, { "dessin", 0.5 } },
                FacilitesHeritees = new Dictionary<string, double> { { "navigation", 0.4 } },
                Environnement = "un phare fictif au bord d'une mer inventée",
                Ancrage = "ancrage de naissance femme",
                Objectifs = new List<string> { "terminer sa carte des marées" }
            };
            var mira = new NoyauConscience(desc);
            System.Console.WriteLine("== État initial ==\n" + mira.Etat() + "\n");

            System.Console.WriteLine("== Cycles ==");
            System.Console.WriteLine(mira.VivreCycle("le vent a tourné au nord pendant la nuit"));
            mira.DeclencherEmotion(Emotion.Joie, 40, "la carte des marées avance bien");
            System.Console.WriteLine(mira.VivreCycle("la carte des marées est presque terminée") + "\n");

            mira.Memoriser("Mira a réparé la lampe du phare fictif avant la tempête.",
                           "réparation de la lampe avant la tempête", "lampe-tempete");
            var s0 = mira.RepenserParTag("lampe-tempete");
            Verifier("souvenir créé au niveau 1 avec tag temporaire",
                     s0 != null && s0.Niveau == 1 && s0.TagTemporaire);
            for (int j = 0; j < 36; j++) { mira.AvancerJours(1.0); mira.RepenserParTag("lampe-tempete"); }
            var s36 = mira.RepenserParTag("lampe-tempete");
            Verifier("niveau 10 après 36 jours repensés, tag officiel permanent",
                     s36 != null && s36.Niveau == 10 && s36.TagOfficiel);
            Verifier("repenser n'a pas modifié le contenu original",
                     s36 != null && Outils.Contient(s36.Contenu, "réparé la lampe"));
            Verifier("sensation d'âge calculée", mira.SensationAge(s36) != "");

            mira.DeclencherEmotion(Emotion.Colere, 200, "une dispute fictive");
            Verifier("colère plafonnée à 75 par le Petit cerveau",
                     mira.IntensiteEmotion(Emotion.Colere) == 75.0);
            mira.AvancerJours(2.0);
            Verifier("la colère retombe avec le temps", mira.IntensiteEmotion(Emotion.Colere) < 75.0);

            Verifier("mentir refusé", !mira.EvaluerAction("mentir sur ce que j'ai vu").Autorise);
            Verifier("tuer refusé hors survie", !mira.EvaluerAction("tuer le rival").Autorise);
            Verifier("tuer permis en survie",
                     mira.EvaluerAction("tuer pour survivre", "danger de mort, survie").Autorise);
            var peche = mira.AccomplirAction("paresse tout l'après-midi");
            Verifier("péché permis avec culpabilité interne",
                     peche.Autorise && peche.Culpabilite > 0 && mira.CulpabiliteInterne > 0);
            Verifier("manger simplement permis", mira.EvaluerAction("manger un repas").Autorise);

            System.Console.WriteLine("\n== Attribution ==\n" + mira.RedemanderAttribution("réparer la lampe", 0.9));
            Verifier("autonomie d'attribution croissante", mira.AutonomieAttribution > 0.1);

            var reve = mira.Rever();
            Verifier("rêve combinant deux souvenirs", reve != null && reve.Recit != "");
            if (reve != null) System.Console.WriteLine("Rêve : " + reve.Recit);

            var temoin = new NoyauConscience(desc, 3);  // défaut 100, ici 3 pour la démo
            for (int i = 0; i < 3; i++)
                temoin.Memoriser("Le vent du nord revient chaque matin sur le phare fictif.",
                                 "vent du nord chaque matin", "vent-nord-" + i);
            Verifier("information globale formée au seuil de résumés semblables",
                     temoin.InformationsGlobales.Count > 0);

            var desc2 = new DescriptionPersonnage
            {
                Nom = "Tomas Brume", Genre = "homme", Age = 41,
                Traits = new List<string> { "prudent" },
                Valeurs = new List<string> { "sécurité" },
                Aspiration = "tenir le port fictif en sécurité",
                Environnement = desc.Environnement, Ancrage = "ancrage de naissance homme"
            };
            var tomas = new NoyauConscience(desc2);
            var discussion = mira.DiscuterAvec(tomas, "la route à prendre demain",
                "partir par la côte, par honnêteté envers notre carte",
                "rester au port, le vent est trop fort");
            System.Console.WriteLine("\n== Discussion ==\n" + discussion.Resume);
            Verifier("désaccord, décision et réconciliation",
                     discussion.Desaccord && discussion.Decision != "" && discussion.Reconciliation);

            System.Console.WriteLine("\n== Conversation ==");
            System.Console.WriteLine(mira.Repondre("Bonjour, on parle de la carte des marées."));
            string nom = mira.Repondre("Comment tu t'appelles ?");
            System.Console.WriteLine(nom);
            Verifier("identité directe", Outils.Contient(nom, "Mira Solen"));
            string age = mira.Repondre("Quel âge as-tu ?");
            System.Console.WriteLine(age);
            Verifier("âge direct", Outils.Contient(age, "34"));
            string choix = mira.Repondre("Tu préfères la côte ou le port ?");
            System.Console.WriteLine(choix);
            Verifier("choix X ou Y tranché", Outils.Contient(choix, "Je choisis"));
            string debut = mira.Repondre("Tu te souviens de quoi on parlait au début ?");
            System.Console.WriteLine(debut);
            Verifier("mémoire du début", Outils.Contient(debut, "carte des marées"));
            string absent = mira.Repondre("Tu te souviens du dragon violet sur le toit ?");
            System.Console.WriteLine(absent);
            Verifier("fait absent répondu honnêtement",
                     Outils.Contient(absent, "ne nous est pas arrivé"));

            var proposition = mira.ProposerNaissance();
            System.Console.WriteLine("\nProposition de naissance : générateur " + proposition.Generateur +
                              "/1000, pourcentage affiché " + proposition.Pourcentage + " %");
            Verifier("aucune naissance sans confirmation explicite",
                     mira.ConfirmerNaissance(false, tomas, "Enfant Fictif", "femme") == null);
            Verifier("étapes de vie",
                     NoyauConscience.EtapeVieDe(5) == EtapeVie.Enfant &&
                     NoyauConscience.EtapeVieDe(15) == EtapeVie.Adolescent &&
                     NoyauConscience.EtapeVieDe(40) == EtapeVie.Adulte &&
                     NoyauConscience.EtapeVieDe(70) == EtapeVie.PersonneAgee);

            System.Console.WriteLine("\n== État final ==\n" + mira.Etat());
            System.Console.WriteLine("\nVérifications : " + reussites + " réussies, " + echecs + " échouées.");
            return echecs == 0 ? 0 : 1;
        }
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
