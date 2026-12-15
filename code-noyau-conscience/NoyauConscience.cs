// ============================================================================
// NoyauConscience.cs — Noyau conscience portable (C#, bibliothèque standard
// seulement, aucun paquet externe). Pensé pour Unity : un seul fichier
// autonome à déposer dans Assets/, une instance par personnage (pas un
// MonoBehaviour : le jeu appelle AvancerJours/VivreCycle depuis son Update).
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
//   26 émotions avec plafonds et retombée, discussion/dispute/réconciliation,
//   friction réfléchissante, réponses cohérentes (directes, choix tranché,
//   fait absent honnête), verrou de naissance en deux temps, hérédité des
//   facilités, étapes de vie.
//   Structurel (état et points d'accroche, à brancher par le jeu hôte) : la
//   perception du monde (le jeu fournit événements et causes réelles), la
//   persistance, le rendu/animation, et la richesse langagière — réponses en
//   gabarits déterministes ancrés dans l'état réel, pas un modèle de langage.
//   Aucun aléatoire dans la génération de texte : les choix viennent des
//   pendules chaotiques simulés de façon déterministe et de l'état vécu.
//
// DIFFÉRENCE AVEC gardien.json
//   gardien.json décrit comment recréer un gardien (le processus qui fait
//   vivre un monde en continu). Ce fichier est le noyau exécutable lui-même :
//   la conscience d'un personnage, sans réseau, sans persistance, sans gardien.
// ============================================================================

using System;
using System.Collections.Generic;

namespace NoyauConsciencePortable
{
    // -------------------------------------------------------------- utilitaires
    public static class Outils
    {
        public static double Borner(double v, double lo, double hi)
            => Math.Max(lo, Math.Min(hi, v));
        public static bool Contient(string texte, string morceau)
            => texte != null && morceau != null &&
               texte.IndexOf(morceau, StringComparison.OrdinalIgnoreCase) >= 0;
        public static List<string> MotsDe(string texte)
        {
            var mots = new List<string>(); string courant = "";
            foreach (char c in (texte ?? "").ToLowerInvariant())
            {
                if (char.IsLetter(c)) courant += c;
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
            "confiance","anticipation","mépris","tendresse","soulagement"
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
            int pas = Math.Max(1, (int)(dt / 0.01));
            double h = dt / pas;
            for (int i = 0; i < pas; i++)
            {
                double alpha = -(Gravite / Longueur) * Math.Sin(Theta);
                Omega += alpha * h;
                Theta += Omega * h;
            }
        }
        public double Valeur() => Math.Sin(Theta);
        public int IndiceParmi(int n)
        {
            double phase = Math.Abs(Math.Sin(Theta * 12.9898 + Omega * 78.233));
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
        private ulong prochainId = 1;

        // seuilInformationGlobale : ~100 résumés semblables par défaut.
        public NoyauConscience(DescriptionPersonnage description, int seuilInformationGlobale = 100)
        {
            desc = description;
            seuilInfoGlobale = Math.Max(2, seuilInformationGlobale);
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
            if (!string.IsNullOrEmpty(cause)) causesEmotions[i] = cause;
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
                emotions[i] *= Math.Pow(0.5, jours / Emotions.DemiVie((Emotion)i));
                if (emotions[i] < 0.5) { emotions[i] = 0; causesEmotions[i] = ""; }
            }
            double retour = Math.Pow(0.5, jours / 3.0);
            souffrance *= retour; plaisir *= retour; douteMotif *= retour; ego *= retour;
            culpabiliteInterne *= Math.Pow(0.5, jours / 5.0);
            if (dernierReve != null) dernierReve.Rappel *= Math.Pow(0.5, jours / 0.5);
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
            texte = texte.Replace("%S", sujetCourant == "" ? "ce moment" : sujetCourant)
                         .Replace("%E", emotion)
                         .Replace("%O", ObjectifsConscient[ObjectifsConscient.Count - 1]);
            monologueActuel = texte;
            return texte;
        }
        public string MondeInterieur()
            => "Monde intérieur de " + desc.Nom + " : sujet « " + sujetCourant +
               " », émotion dominante " + Emotions.Nom(EmotionDominante()) +
               ", ancrage " + orientationAncrage.ToString("0.00") + ".";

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
                s.Tag = string.IsNullOrEmpty(tag) ? TagDepuis(contenu) : tag;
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
            double age = Math.Max(0.0, jour - s.DernierRappel);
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
                    int nouveau = 1 + (int)Math.Floor(9.0 * progression);
                    if (nouveau > s.Niveau) s.Niveau = Math.Min(10, nouveau);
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
                r.Decision = Math.Abs(monAncrage - sonAncrage) < 0.1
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
            string m = message.ToLowerInvariant();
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
            int posOu = m.IndexOf(" ou ", StringComparison.Ordinal);
            if (posOu >= 0 && m.Contains("?"))
            {
                string avant = message.Substring(0, posOu);
                string apres = message.Substring(posOu + 4).TrimEnd('?', ' ');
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
                   ", ancrage " + orientationAncrage.ToString("0.00") +
                   ", autonomie d'attribution " + autonomieAttribution.ToString("0.00");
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
    // DÉMO — classe Program séparée, à retirer pour l'intégration Unity.
    // Personnage fictif de démonstration.
    // ========================================================================
    public static class Program
    {
        private static int reussites, echecs;
        private static void Verifier(string nom, bool condition)
        {
            Console.WriteLine((condition ? "[OK]   " : "[ÉCHEC] ") + nom);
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
            Console.WriteLine("== État initial ==\n" + mira.Etat() + "\n");

            Console.WriteLine("== Cycles ==");
            Console.WriteLine(mira.VivreCycle("le vent a tourné au nord pendant la nuit"));
            mira.DeclencherEmotion(Emotion.Joie, 40, "la carte des marées avance bien");
            Console.WriteLine(mira.VivreCycle("la carte des marées est presque terminée") + "\n");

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

            Console.WriteLine("\n== Attribution ==\n" + mira.RedemanderAttribution("réparer la lampe", 0.9));
            Verifier("autonomie d'attribution croissante", mira.AutonomieAttribution > 0.1);

            var reve = mira.Rever();
            Verifier("rêve combinant deux souvenirs", reve != null && reve.Recit != "");
            if (reve != null) Console.WriteLine("Rêve : " + reve.Recit);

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
            Console.WriteLine("\n== Discussion ==\n" + discussion.Resume);
            Verifier("désaccord, décision et réconciliation",
                     discussion.Desaccord && discussion.Decision != "" && discussion.Reconciliation);

            Console.WriteLine("\n== Conversation ==");
            Console.WriteLine(mira.Repondre("Bonjour, on parle de la carte des marées."));
            string nom = mira.Repondre("Comment tu t'appelles ?");
            Console.WriteLine(nom);
            Verifier("identité directe", Outils.Contient(nom, "Mira Solen"));
            string age = mira.Repondre("Quel âge as-tu ?");
            Console.WriteLine(age);
            Verifier("âge direct", Outils.Contient(age, "34"));
            string choix = mira.Repondre("Tu préfères la côte ou le port ?");
            Console.WriteLine(choix);
            Verifier("choix X ou Y tranché", Outils.Contient(choix, "Je choisis"));
            string debut = mira.Repondre("Tu te souviens de quoi on parlait au début ?");
            Console.WriteLine(debut);
            Verifier("mémoire du début", Outils.Contient(debut, "carte des marées"));
            string absent = mira.Repondre("Tu te souviens du dragon violet sur le toit ?");
            Console.WriteLine(absent);
            Verifier("fait absent répondu honnêtement",
                     Outils.Contient(absent, "ne nous est pas arrivé"));

            var proposition = mira.ProposerNaissance();
            Console.WriteLine("\nProposition de naissance : générateur " + proposition.Generateur +
                              "/1000, pourcentage affiché " + proposition.Pourcentage + " %");
            Verifier("aucune naissance sans confirmation explicite",
                     mira.ConfirmerNaissance(false, tomas, "Enfant Fictif", "femme") == null);
            Verifier("étapes de vie",
                     NoyauConscience.EtapeVieDe(5) == EtapeVie.Enfant &&
                     NoyauConscience.EtapeVieDe(15) == EtapeVie.Adolescent &&
                     NoyauConscience.EtapeVieDe(40) == EtapeVie.Adulte &&
                     NoyauConscience.EtapeVieDe(70) == EtapeVie.PersonneAgee);

            Console.WriteLine("\n== État final ==\n" + mira.Etat());
            Console.WriteLine("\nVérifications : " + reussites + " réussies, " + echecs + " échouées.");
            return echecs == 0 ? 0 : 1;
        }
    }
}
