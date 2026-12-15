using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;
using UnityEngine;
using UnityEngine.Events;

/// <summary>
/// CONSCIENCE ARTIFICIELLE — extension Unity (script autonome).
///
/// Glissez ce composant sur un GameObject : le personnage perçoit son
/// environnement Unity (position, objets autour par OverlapSphere, regard
/// par Raycast, temps du jeu, collisions/triggers) et dialogue avec le
/// joueur via <see cref="RecevoirMessage"/>.
///
/// Architecture à trois cerveaux interconnectés :
///   - Conscient     : pensée, monde intérieur, monologue, moment présent.
///   - Subconscient  : mémoire, associations, tags, apprentissage du passé.
///   - Petit cerveau : valeurs, morale, survie, personnalité, ancrage de
///                     naissance ; il observe et régule les deux autres.
///
/// Règles tenues partout : aucun aléatoire dans la génération de texte
/// (déterminisme complet à état égal ; variation par deux pendules
/// chaotiques), aucun vécu inventé (seuls les faits perçus dans la scène
/// ou journalisés sont affirmés ; un fait absent est dit honnêtement),
/// jamais de récitation de l'architecture en conversation.
/// </summary>
public class ConscienceArtificielle : MonoBehaviour
{
    /* ---------------- Description du personnage (Inspector) ----------------
     * Une conscience se crée depuis une description, jamais depuis un
     * vécu pré-écrit. Personnage d'exemple neutre par défaut. */

    [Header("Description du personnage")]
    public string nom = "Nora";
    [Tooltip("femme / homme / neutre")]
    public string genre = "femme";
    public float age = 29f;
    public string[] traits = { "curieuse", "calme", "observatrice" };
    public string[] valeurs = { "honnêteté", "fidélité", "respect du vivant" };
    public string aspiration = "explorer ce monde et comprendre comment il fonctionne";
    [Tooltip("Tendance de départ (femme / homme / neutre), rien de figé")]
    public string ancrage = "femme";
    public string[] objectifs = { "apprendre chaque jour", "veiller sur son entourage" };

    [Header("Perception Unity")]
    [Tooltip("Rayon de perception des objets autour (OverlapSphere)")]
    public float rayonPerception = 6f;
    [Tooltip("Secondes réelles pour un jour vécu dans le jeu")]
    public float secondesParJour = 600f;
    [Tooltip("Couches perçues")]
    public LayerMask couchesPercues = ~0;

    [Header("Dialogue")]
    [Tooltip("Déclenché avec chaque réponse du personnage")]
    public UnityEvent<string> OnReponse = new UnityEvent<string>();

    /* ---------------- Constantes du modèle ---------------- */

    /// <summary>Les 26 émotions graduelles (0 à 100, plafonds régulés).</summary>
    public static readonly string[] Emotions =
    {
        "joie", "tristesse", "peur", "colère", "surprise", "dégoût", "honte",
        "culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
        "gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
        "faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
        "soulagement"
    };

    /// <summary>Plafonds imposés par le Petit cerveau ; autres émotions ≤ 100.</summary>
    public static readonly Dictionary<string, double> PlafondsEmotions =
        new Dictionary<string, double>
        {
            { "colère", 75.0 }, { "mépris", 60.0 }, { "jalousie", 65.0 }
        };

    /// <summary>Règles du Petit cerveau. « Ne pas mentir sur l'univers perçu »
    /// est central.</summary>
    public static readonly string[] ReglesPetitCerveau =
    {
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

    /// <summary>Déconseillés mais permis ; les commettre crée une culpabilité
    /// interne. La reproduction n'est pas un élément de survie ; l'exception
    /// nourriture est simplement manger.</summary>
    public static readonly string[] SeptPeches =
    {
        "orgueil", "avarice", "luxure", "envie", "gourmandise", "colère", "paresse"
    };

    private static readonly long[] Fibonacci =
        { 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987 };

    private static readonly HashSet<string> MotsVides = new HashSet<string>(
        ("le la les un une des du de au aux et ou a en dans sur pour par avec sans "
        + "je tu il elle nous vous ils elles ce cet cette ces qui que quoi dont ou "
        + "est sont suis es sommes etes ai as avons avez ont etre avoir ne pas "
        + "plus tres aussi mais donc alors comme quand comment pourquoi quel quelle "
        + "mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs me te se "
        + "y lui eux moi toi soi meme tout toute tous toutes peu beaucoup deja "
        + "autour parlons prefere preferes merci bonjour")
        .Split(' '));

    /* ---------------- Outils déterministes ---------------- */

    private static string Normaliser(string texte)
    {
        if (string.IsNullOrEmpty(texte)) return "";
        string s = texte.ToLowerInvariant().Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder();
        foreach (char c in s)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)
                sb.Append(c);
        }
        return sb.ToString();
    }

    private static HashSet<string> MotsSignificatifs(string texte)
    {
        var outSet = new HashSet<string>();
        foreach (string m in Normaliser(texte).Split(
                     new[] { ' ', ',', '.', ';', ':', '!', '?', '\'', '«', '»', '(', ')', '-' },
                     StringSplitOptions.RemoveEmptyEntries))
        {
            if (m.Length > 2 && !MotsVides.Contains(m)) outSet.Add(m);
        }
        return outSet;
    }

    /// <summary>Similarité de mots (Jaccard), 0 à 1.</summary>
    private static double SimilariteMots(string a, string b)
    {
        var A = MotsSignificatifs(a);
        var B = MotsSignificatifs(b);
        if (A.Count == 0 || B.Count == 0) return 0;
        int communs = 0;
        foreach (string m in A) if (B.Contains(m)) communs++;
        return (double)communs / (A.Count + B.Count - communs);
    }

    /// <summary>Hachage déterministe FNV-1a (aucun aléatoire).</summary>
    private static uint Hachage(string texte)
    {
        uint h = 2166136261u;
        if (texte != null)
            foreach (char c in texte) { h ^= c; h *= 16777619u; }
        return h;
    }

    private static double Borner(double v, double min, double max)
        => Math.Max(min, Math.Min(max, v));

    /* ---------------- Pendule chaotique (double pendule) ----------------
     * Déterministe : à état initial égal, même trajectoire. Variation
     * chaotique SANS aléatoire. */

    public class PenduleChaotique
    {
        public double Theta1, Theta2, Omega1, Omega2;
        public PenduleChaotique(double t1, double t2) { Theta1 = t1; Theta2 = t2; }

        public void Avancer(double dt, int pas)
        {
            const double g = 9.81, m1 = 1, m2 = 1, l1 = 1, l2 = 1;
            for (int i = 0; i < pas; i++)
            {
                double d = Theta1 - Theta2;
                double den = 2 * m1 + m2 - m2 * Math.Cos(2 * d);
                double a1 = (-g * (2 * m1 + m2) * Math.Sin(Theta1)
                    - m2 * g * Math.Sin(Theta1 - 2 * Theta2)
                    - 2 * Math.Sin(d) * m2
                      * (Omega2 * Omega2 * l2 + Omega1 * Omega1 * l1 * Math.Cos(d)))
                    / (l1 * den);
                double a2 = (2 * Math.Sin(d) * (Omega1 * Omega1 * l1 * (m1 + m2)
                    + g * (m1 + m2) * Math.Cos(Theta1)
                    + Omega2 * Omega2 * l2 * m2 * Math.Cos(d))) / (l2 * den);
                Omega1 += a1 * dt; Omega2 += a2 * dt;
                Theta1 += Omega1 * dt; Theta2 += Omega2 * dt;
            }
        }

        public double Valeur()
        {
            double v = (Math.Sin(Theta1) + Math.Sin(Theta2)
                        + Math.Cos(Theta1 - Theta2)) / 3.0;
            return Borner((v + 1) / 2, 0, 0.999999);
        }

        public int Indice(int nombre)
        {
            Avancer(0.01, 25);
            return (int)Math.Floor(Valeur() * nombre) % nombre;
        }
    }

    /* ---------------- Souvenir (un neurone mémoire adressable) ---------------- */

    public class Souvenir
    {
        public long Id;
        public string Texte;               // le vrai fichier, intact
        public string Resume;              // résumé validé en premier temps
        public Dictionary<string, int> Tags = new Dictionary<string, int>(); // 0..10
        public double JourCreation;
        public double VivaciteInitiale = 100;
        public double DernierRappel = -1;  // repenser ravive, original inchangé
        public bool Valide;
    }

    /* ---------------- Les trois cerveaux ---------------- */

    /// <summary>Conscient : pensée, monde intérieur, monologue, présent.</summary>
    public class Conscient
    {
        public string Monologue = "";
        public string Attention = "";
        public List<string> Objectifs = new List<string>();
        public Dictionary<string, double> ApprentissagePresent =
            new Dictionary<string, double>();
        // Attribution de soi par neurones miroirs : automatique au début,
        // autonome avec l'apprentissage, re-demandable à tout moment.
        public Dictionary<long, double> Miroirs = new Dictionary<long, double>();
        public double AutonomieAttribution = 0.1;
    }

    /// <summary>Subconscient : mémoire, associations, tags, passé.</summary>
    public class Subconscient
    {
        public List<Souvenir> Souvenirs = new List<Souvenir>();
        public Dictionary<string, List<long>> IndexTags =
            new Dictionary<string, List<long>>();
        public Dictionary<string, double> Associations =
            new Dictionary<string, double>();
        public Dictionary<string, double> ApprentissagePasse =
            new Dictionary<string, double>();
        public string DernierReve;          // seul le dernier est partiellement rappelable
        public double VivaciteDernierReve;
    }

    /// <summary>Petit cerveau : valeurs, morale, survie, personnalité, ancrage.
    /// Il observe et régule les deux autres.</summary>
    public class PetitCerveau
    {
        public List<string> Valeurs = new List<string>();
        public List<string> Objectifs = new List<string>();
        public double AncragePoids = 0.6;   // tendance genrée, évolue avec le vécu
        public Dictionary<string, double> Personnalite =
            new Dictionary<string, double>();
        public Dictionary<string, int> ResumesSemblables =
            new Dictionary<string, int>();
        public List<string> InformationsGlobales = new List<string>();
        public double CulpabiliteAccumulee;
    }

    /* ---------------- État de la conscience ---------------- */

    public Conscient conscient = new Conscient();
    public Subconscient subconscient = new Subconscient();
    public PetitCerveau petitCerveau = new PetitCerveau();

    /// <summary>Motifs de fond : souffrance, plaisir, doute, ego (0..100).</summary>
    public Dictionary<string, double> motifs = new Dictionary<string, double>();
    public Dictionary<string, double> emotions = new Dictionary<string, double>();
    public Dictionary<string, double> competences = new Dictionary<string, double>();
    /// <summary>Facilités héritées (0..1) : accélèrent, ne donnent pas le savoir.</summary>
    public Dictionary<string, double> facilitesHeritees =
        new Dictionary<string, double>();
    public Dictionary<string, double> preferences = new Dictionary<string, double>();

    private PenduleChaotique penduleA, penduleB;
    private const int SeuilInformationGlobale = 100; // ~100 résumés semblables

    public double joursVecus;
    private long prochainIdSouvenir = 1;
    private long prochaineActionId = 1;

    /// <summary>Faits réellement perçus dans la scène. Seuls affirmables.</summary>
    public Dictionary<string, string> faitsPercus = new Dictionary<string, string>();

    /* État de dialogue : cohérence court et long terme. */
    private readonly List<string[]> historique = new List<string[]>();
    private string sujetCourant = "";
    private string sujetPrecedent = "";
    private string premierMessage;
    private string derniereReponse = "";
    private int compteurEchanges;

    private int? pourcentageNaissanceEnAttente;
    private float prochainTempsPerception;

    /* ---------------- Cycle de vie Unity ---------------- */

    private void Awake()
    {
        uint h = Hachage(nom + "|" + genre);
        penduleA = new PenduleChaotique(0.7 + (h % 100) / 100.0, 1.3 + (h % 57) / 100.0);
        penduleB = new PenduleChaotique(2.1 + (h % 31) / 100.0, 0.4 + (h % 71) / 100.0);
        foreach (string m in new[] { "souffrance", "plaisir", "doute", "ego" })
            motifs[m] = 20.0;
        foreach (string e in Emotions) emotions[e] = 10.0;
        emotions["calme"] = 40.0;
        emotions["confiance"] = 35.0;
        petitCerveau.Valeurs.AddRange(valeurs);
        conscient.Objectifs.AddRange(objectifs);
        if (conscient.Objectifs.Count == 0) conscient.Objectifs.Add(aspiration);
        petitCerveau.Objectifs.Add("rester fidèle à ses valeurs");
        petitCerveau.Objectifs.Add("survivre sans blesser pour le plaisir");
        MajObjectifs();
    }

    private void Update()
    {
        // Le temps du jeu fait vivre le personnage.
        if (secondesParJour > 0) AvancerTemps(Time.deltaTime / secondesParJour);
        if (Time.time >= prochainTempsPerception)
        {
            prochainTempsPerception = Time.time + 2f; // perception aux 2 secondes
            PercevoirEnvironnement();
        }
    }

    /* ---------------- Perception Unity (faits réels de la scène) ---------------- */

    /// <summary>Perçoit position, objets autour, regard et moment du jeu.</summary>
    public void PercevoirEnvironnement()
    {
        Vector3 p = transform.position;
        Percevoir("position", "à la position (" + p.x.ToString("0.0") + ", "
            + p.y.ToString("0.0") + ", " + p.z.ToString("0.0") + ") de la scène "
            + gameObject.scene.name);

        // Objets autour : OverlapSphere réel, comptage par nom.
        Collider[] touches = Physics.OverlapSphere(p, rayonPerception, couchesPercues);
        var comptes = new Dictionary<string, int>();
        foreach (Collider c in touches)
        {
            if (c.gameObject == gameObject) continue;
            string n = c.gameObject.name;
            comptes[n] = comptes.TryGetValue(n, out int v) ? v + 1 : 1;
        }
        if (comptes.Count == 0)
        {
            Percevoir("environnement", "rien de précis à portée de perception");
        }
        else
        {
            var parties = new List<string>();
            foreach (var e in comptes)
            {
                parties.Add(e.Key + " ×" + e.Value);
                if (parties.Count >= 6) break;
            }
            Percevoir("environnement", string.Join(", ", parties));
        }

        // Regard : Raycast devant soi.
        if (Physics.Raycast(p + Vector3.up * 1.6f, transform.forward,
                            out RaycastHit hit, rayonPerception * 2f, couchesPercues))
        {
            Percevoir("regard", hit.collider.gameObject.name + " à "
                + hit.distance.ToString("0.0") + " m devant moi");
        }

        // Moment du jeu : fraction du jour vécu.
        double fraction = joursVecus - Math.Floor(joursVecus);
        string moment = fraction < 0.25 ? "le matin"
                      : fraction < 0.5 ? "la journée"
                      : fraction < 0.75 ? "le soir"
                      : "la nuit";
        Percevoir("moment", moment + " (jour vécu "
            + (Math.Floor(joursVecus) + 1).ToString("0") + ")");
    }

    private void OnTriggerEnter(Collider autre)
    {
        Percevoir("evenement", autre.gameObject.name + " vient d'entrer dans ma zone");
        AjusterEmotion("surprise", 10);
    }

    private void OnCollisionEnter(Collision collision)
    {
        Percevoir("evenement", "contact avec " + collision.gameObject.name);
        if (collision.relativeVelocity.magnitude > 4f)
        {
            AjusterEmotion("peur", 15);
            AjusterMotif("souffrance", 8);
        }
    }

    /// <summary>Enregistre un fait réellement perçu (seule source affirmable).</summary>
    public void Percevoir(string cle, string fait)
    {
        if (string.IsNullOrEmpty(cle) || string.IsNullOrEmpty(fait)) return;
        if (faitsPercus.TryGetValue(cle, out string ancien) && ancien == fait) return;
        faitsPercus[cle] = fait;
        EnregistrerSouvenir("Perçu : " + fait, new[] { cle });
        string f = Normaliser(fait);
        if (f.Contains("danger") || f.Contains("attaque"))
        { AjusterEmotion("peur", 25); AjusterMotif("souffrance", 10); }
        else if (f.Contains("nuit"))
        { AjusterEmotion("fatigue", 10); AjusterEmotion("calme", 5); }
        else if (f.Contains("jour") || f.Contains("soleil"))
        { AjusterEmotion("joie", 8); AjusterMotif("plaisir", 5); }
        conscient.Attention = fait;
        MajObjectifs();
    }

    /* ---------------- Mémoire : niveaux 0-10, tags, atténuation ----------------
     * Départ niveau 1, montée complète 1 -> 10 en 36 jours vécus
     * (1 niveau par 4 jours). Niveau 0 = aucun tag. Tags 1-9 temporaires
     * et dégradables, 10 officiels permanents. */

    public int NiveauMemoire()
        => (int)Borner(1 + Math.Floor(joursVecus / 4.0), 1, 10);

    /// <summary>Atténuation Fibonacci inversé : s'estompe graduellement ;
    /// repenser par tag ravive sans modifier l'original.</summary>
    public double Vivacite(Souvenir s)
    {
        double ageSouvenir = Math.Max(0, joursVecus - s.JourCreation);
        int idx = (int)Math.Min(Fibonacci.Length - 1, Math.Floor(ageSouvenir / 7.0));
        double baseV = s.VivaciteInitiale / Fibonacci[idx];
        if (s.DernierRappel >= 0)
            baseV += 40.0 / (1.0 + Math.Max(0, joursVecus - s.DernierRappel));
        return Borner(baseV, 0, 100);
    }

    private static string Resumer(string texte)
    {
        string[] mots = texte.Trim().Split(' ');
        if (mots.Length <= 8) return texte.Trim();
        return string.Join(" ", mots, 0, 8) + "…";
    }

    /// <summary>Validation Petit cerveau en deux temps : résumé, puis vrai
    /// fichier. ~100 résumés semblables = information globale qui modifie
    /// l'état du Petit cerveau.</summary>
    public Souvenir EnregistrerSouvenir(string texte, string[] tags)
    {
        var s = new Souvenir
        {
            Id = prochainIdSouvenir++,
            Texte = texte,
            Resume = Resumer(texte),
            JourCreation = joursVecus
        };
        int niveau = NiveauMemoire();
        if (tags != null && niveau >= 1)
            foreach (string t in tags)
            {
                string tag = Normaliser(t).Trim();
                if (tag.Length > 0) s.Tags[tag] = niveau;
            }
        bool resumeOk = s.Resume.Length > 0;                 // temps 1
        s.Valide = resumeOk && s.Texte.Trim().Length > 0;    // temps 2
        if (!s.Valide) return s;
        subconscient.Souvenirs.Add(s);
        foreach (string tag in s.Tags.Keys)
        {
            if (!subconscient.IndexTags.TryGetValue(tag, out var ids))
                subconscient.IndexTags[tag] = ids = new List<long>();
            ids.Add(s.Id);
        }
        string cle = string.Join(" ", MotsSignificatifs(s.Resume));
        int n = petitCerveau.ResumesSemblables.TryGetValue(cle, out int c) ? c + 1 : 1;
        petitCerveau.ResumesSemblables[cle] = n;
        if (n >= SeuilInformationGlobale
            && !petitCerveau.InformationsGlobales.Contains(s.Resume))
        {
            petitCerveau.InformationsGlobales.Add(s.Resume);
            petitCerveau.Personnalite["experience"] =
                (petitCerveau.Personnalite.TryGetValue("experience", out double e) ? e : 0) + 5;
        }
        return s;
    }

    /// <summary>Appelle le passé intact par son tag, sans le modifier.</summary>
    public List<Souvenir> RappelerParTag(string tag)
    {
        var outList = new List<Souvenir>();
        if (!subconscient.IndexTags.TryGetValue(Normaliser(tag).Trim(), out var ids))
            return outList;
        foreach (Souvenir s in subconscient.Souvenirs)
        {
            if (!ids.Contains(s.Id)) continue;
            s.DernierRappel = joursVecus; // ravive, original inchangé
            foreach (string t in new List<string>(s.Tags.Keys))
                if (s.Tags[t] < 10 && joursVecus - s.JourCreation > 30)
                    s.Tags[t] = Math.Max(0, s.Tags[t] - 1); // dégradation 1-9
            outList.Add(s);
        }
        return outList;
    }

    public Souvenir SouvenirSemblable(string texte)
    {
        Souvenir meilleur = null;
        double score = 0.25;
        foreach (Souvenir s in subconscient.Souvenirs)
        {
            double sc = SimilariteMots(texte, s.Texte);
            if (sc > score) { score = sc; meilleur = s; }
        }
        return meilleur;
    }

    /* ---------------- Émotions, motifs, objectifs ---------------- */

    public void AjusterEmotion(string emotion, double delta)
    {
        if (!emotions.ContainsKey(emotion)) return;
        double plafond = PlafondsEmotions.TryGetValue(emotion, out double p) ? p : 100.0;
        emotions[emotion] = Borner(emotions[emotion] + delta, 0, plafond);
    }

    public string EmotionDominante()
    {
        string dom = "calme";
        double max = -1;
        foreach (var e in emotions)
            if (e.Value > max) { max = e.Value; dom = e.Key; }
        return dom;
    }

    private void AjusterMotif(string motif, double delta)
        => motifs[motif] = Borner(
            (motifs.TryGetValue(motif, out double v) ? v : 20) + delta, 0, 100);

    /// <summary>Objectifs dictés par un deuxième monologue d'opinions nourri
    /// des motifs ; routine autonome émergente, rien de préconfiguré.</summary>
    public void MajObjectifs()
    {
        string opinion =
            motifs["souffrance"] > 60 ? "chercher à apaiser ce qui fait souffrir"
            : motifs["doute"] > 60 ? "vérifier ce qui est incertain"
            : motifs["plaisir"] > 60 ? "prolonger ce qui fait du bien, sans excès"
            : motifs["ego"] > 60 ? "être reconnu pour ce qui est fait"
            : aspiration;
        conscient.Monologue = "En ce moment, je me dis : " + opinion + ".";
        if (!conscient.Objectifs.Contains(opinion))
            conscient.Objectifs.Insert(0, opinion);
        while (conscient.Objectifs.Count > 5)
            conscient.Objectifs.RemoveAt(conscient.Objectifs.Count - 1);
    }

    /* ---------------- Petit cerveau : règles, péchés, actions ---------------- */

    /// <summary>Retourne null si l'action est permise, sinon la règle opposée.
    /// La reproduction n'est pas de la survie ; manger est simplement manger.</summary>
    public string VerifierAction(string action)
    {
        string a = Normaliser(action);
        bool survie = a.Contains("survie") || a.Contains("se defendre")
                   || a.Contains("manger");
        if ((a.Contains("tuer") || a.Contains("blesser")) && !survie)
            return a.Contains("plaisir") ? "ne pas blesser pour le plaisir"
                                         : "ne pas tuer sauf survie";
        if (a.Contains("mentir") || a.Contains("faux temoignage"))
            return "ne pas mentir sur l'univers perçu";
        if (a.Contains("voler")) return "ne pas voler";
        if (a.Contains("contre sa volonte") || a.Contains("forcer"))
            return "rien contre la volonté de quelqu'un";
        return null;
    }

    /// <summary>Péché déconseillé mais permis : culpabilité interne.</summary>
    public void CommettrePeche(string peche)
    {
        if (Array.IndexOf(SeptPeches, peche) < 0) return;
        AjusterEmotion("culpabilité", 15);
        AjusterMotif("souffrance", 5);
        petitCerveau.CulpabiliteAccumulee += 15;
        EnregistrerSouvenir("J'ai cédé à " + peche + " et je le sais.",
                            new[] { "culpabilite" });
    }

    /* ---------------- Attribution de soi (neurones miroirs) ---------------- */

    public long EnregistrerAction(string action)
    {
        long id = prochaineActionId++;
        conscient.Miroirs[id] = Borner(0.5 + conscient.AutonomieAttribution, 0, 1);
        conscient.AutonomieAttribution =
            Borner(conscient.AutonomieAttribution + 0.01, 0, 0.5);
        EnregistrerSouvenir("J'ai fait : " + action, new[] { "action" });
        return id;
    }

    /// <summary>« Est-ce bien moi qui ai fait ça ? » — re-demandable.</summary>
    public bool EstCeMoi(long actionId)
        => conscient.Miroirs.TryGetValue(actionId, out double c) && c >= 0.5;

    /* ---------------- Apprentissage en trois zones ----------------
     * Conscient = présent ; Petit cerveau = personnalité/ancrage ;
     * Subconscient = passé évolutif. Facilités héritées = accélérateur. */

    public double Apprendre(string zone, string competence, double quantite)
    {
        double facilite = facilitesHeritees.TryGetValue(competence, out double f) ? f : 0;
        double gain = quantite * (1.0 + facilite);
        Dictionary<string, double> cible =
            zone == "conscient" ? conscient.ApprentissagePresent
            : zone == "petit-cerveau" ? petitCerveau.Personnalite
            : subconscient.ApprentissagePasse;
        double facteur = zone == "conscient" ? 1.0 : zone == "petit-cerveau" ? 0.3 : 0.6;
        cible[competence] = (cible.TryGetValue(competence, out double v) ? v : 0)
                            + gain * facteur;
        double actuel = competences.TryGetValue(competence, out double a) ? a : 0;
        double nouveau = Borner(actuel + gain * 0.1, 0, 100);
        competences[competence] = nouveau;
        AjusterEmotion("fierté", 3);
        return nouveau;
    }

    /// <summary>Hérédité : seules les facilités se transmettent, jamais le vécu.</summary>
    public Dictionary<string, double> FacilitesPourEnfant()
    {
        var outD = new Dictionary<string, double>();
        foreach (var e in competences)
            outD[e.Key] = Borner(e.Value / 100.0 * 0.6, 0, 0.6);
        return outD;
    }

    /* ---------------- Rêves : deux éléments chaotiques ---------------- */

    private static readonly string[] FormulesReve =
    {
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

    /// <summary>Rêve immersif de deux éléments chaotiques du Subconscient ;
    /// seul le dernier est partiellement rappelable.</summary>
    public string Rever()
    {
        var s = subconscient.Souvenirs;
        string e1 = s.Count == 0 ? "le silence" : s[penduleA.Indice(s.Count)].Resume;
        string e2 = s.Count == 0 ? "une lumière" : s[penduleB.Indice(s.Count)].Resume;
        string reve = FormulesReve[penduleA.Indice(FormulesReve.Length)]
            + " Il y avait : " + e1 + " — et aussi : " + e2 + ".";
        subconscient.DernierReve = reve;
        subconscient.VivaciteDernierReve = 70;
        AjusterEmotion("calme", 10);
        AjusterEmotion("fatigue", -30);
        return reve;
    }

    /* ---------------- Temps vécu, étapes de vie ---------------- */

    public string EtapeDeVie()
        => age < 2 ? "bébé" : age < 12 ? "enfant" : age < 18 ? "adolescent"
         : age < 65 ? "adulte" : "ancien";

    /// <summary>Devoir parental d'enseignement jusqu'à 18 ans, puis liberté.</summary>
    public bool DevoirParentalActif(double ageEnfant) => ageEnfant < 18;

    public void AvancerTemps(double jours)
    {
        if (jours <= 0) return;
        joursVecus += jours;
        age += (float)(jours / 365.25);
        penduleA.Avancer(0.01, 5);
        penduleB.Avancer(0.01, 5);
        foreach (string e in Emotions)
        {
            double baseV = e == "calme" ? 40 : 10;
            double plafond = PlafondsEmotions.TryGetValue(e, out double p) ? p : 100.0;
            emotions[e] = Borner(emotions[e] + (baseV - emotions[e]) * 0.05 * jours,
                                 0, plafond);
        }
        AjusterEmotion("faim", 4 * jours);
        AjusterEmotion("fatigue", 6 * jours);
        // Ancrage genré : tendance de départ qui s'assouplit avec le vécu.
        petitCerveau.AncragePoids =
            Borner(petitCerveau.AncragePoids - 0.001 * jours, 0.1, 0.6);
        if (subconscient.VivaciteDernierReve > 0)
            subconscient.VivaciteDernierReve =
                Math.Max(0, subconscient.VivaciteDernierReve - 20 * jours);
        MajObjectifs();
    }

    /* ---------------- Verrou de naissance (deux temps) ----------------
     * Aucune naissance sans confirmation explicite : pourcentage tiré et
     * affiché d'abord, « oui » ensuite, puis probabilité appliquée
     * (tirage déterministe). */

    /// <summary>Temps 1 : tire et affiche le pourcentage. Ne crée rien.</summary>
    public int DemanderNaissance()
    {
        pourcentageNaissanceEnAttente = penduleA.Indice(100);
        return pourcentageNaissanceEnAttente.Value;
    }

    /// <summary>Temps 2 : sans confirmation explicite, rien ne naît.</summary>
    public bool ConfirmerNaissance(bool confirmationExplicite)
    {
        if (!pourcentageNaissanceEnAttente.HasValue) return false;
        int pourcentage = pourcentageNaissanceEnAttente.Value;
        pourcentageNaissanceEnAttente = null;
        if (!confirmationExplicite) return false;
        bool ne = penduleB.Indice(100) < pourcentage;
        if (ne)
        {
            AjusterEmotion("joie", 30);
            AjusterEmotion("tendresse", 25);
            EnregistrerSouvenir("Une naissance a eu lieu, confirmée explicitement.",
                                new[] { "famille" });
        }
        else AjusterEmotion("tristesse", 10);
        return ne;
    }

    /* ---------------- Conversation : cohérence ----------------
     * Réponse directe d'abord ; choix tranché ; mémoire du début ; retour
     * au sujet après détour ; fait absent honnête ; merci ne ferme pas ;
     * friction réfléchissante ; dispute régulée (plafonds). */

    private string Fait(string cle)
        => faitsPercus.TryGetValue(cle, out string f) ? f : null;

    private string ChoixTranche(string a, string b)
    {
        double pa = -1, pb = -1;
        foreach (var e in preferences)
        {
            if (Normaliser(a).Contains(e.Key)) pa = e.Value;
            if (Normaliser(b).Contains(e.Key)) pb = e.Value;
        }
        if (pa < 0 && pb < 0)
        {
            pa = (Hachage(a + nom) % 100) * (1 - petitCerveau.AncragePoids * 0.2);
            pb = Hachage(b + nom) % 100;
        }
        return pa >= pb ? a.Trim() : b.Trim();
    }

    /// <summary>Point d'entrée du dialogue joueur. Retourne la réponse et
    /// déclenche OnReponse. Depuis le vécu et les faits perçus seulement.</summary>
    public string RecevoirMessage(string message)
    {
        if (message == null) message = "";
        PercevoirEnvironnement();
        compteurEchanges++;
        if (premierMessage == null) premierMessage = message;
        historique.Add(new[] { "joueur", message });
        string m = Normaliser(message);
        string reponse;

        if (m.Contains("idiot") || m.Contains("stupide") || m.Contains("tais-toi")
                || m.Contains("tu ne vaux rien"))
        {
            AjusterEmotion("colère", 30); // plafonnée à 75 par le Petit cerveau
            AjusterMotif("souffrance", 8);
            reponse = "Ça me blesse, et je te le dis franchement. "
                    + "Je préfère qu'on se parle autrement ; je reste là si tu veux discuter.";
            EnregistrerSouvenir("On m'a parlé durement : " + message,
                                new[] { "dispute" });
            return TerminerReponse(message, reponse);
        }

        if (m.Contains("comment tu t'appelles") || m.Contains("ton nom"))
            reponse = "Je m'appelle " + nom + ".";
        else if (m.Contains("quel age") || m.Contains("ton age"))
            reponse = "J'ai " + (int)age + " ans.";
        else if (m.Contains("comment vas") || m.Contains("comment tu vas")
                || m.Contains("ca va"))
        {
            reponse = "Là, je me sens surtout " + EmotionDominante()
                    + ". Et toi, comment tu vas ?";
            AjusterEmotion("confiance", 4);
        }
        else if (m.Contains("merci"))
        {
            AjusterEmotion("gratitude", 15);
            reponse = "Ça me fait plaisir. On continue ? "
                    + (sujetCourant.Length == 0 ? "De quoi tu veux parler ?"
                                                : "On parlait de " + sujetCourant + ".");
        }
        else if (m.Contains(" ou ") && m.Contains("?"))
        {
            string q = message.Replace("?", "").Trim();
            int i = Normaliser(q).LastIndexOf(" ou ", StringComparison.Ordinal);
            string optA = q.Substring(0, i);
            string choix = ChoixTranche(optA, q.Substring(i + 4));
            if (choix == optA.Trim())
                foreach (string mot in MotsSignificatifs(optA)) choix = mot;
            reponse = "Je choisis : " + choix + ". C'est celui qui me parle le plus.";
            sujetCourant = choix;
        }
        else if (m.Contains("premier") && (m.Contains("dit") || m.Contains("message")))
            reponse = "Au début, tu m'as dit : « " + premierMessage + " ».";
        else if (m.Contains("reve") && (m.Contains("dernier") || m.Contains("cette nuit")
                || m.Contains("souviens")))
            reponse = subconscient.DernierReve != null
                      && subconscient.VivaciteDernierReve > 0
                ? "Je m'en souviens en partie : " + subconscient.DernierReve
                : "Je ne me souviens pas d'un rêve récent, honnêtement.";
        else if (ReponseDepuisPerception(m) != null)
            reponse = ReponseDepuisPerception(m);
        else if (m.Contains("reviens") || m.Contains("on parlait de quoi")
                || m.Contains("sujet"))
        {
            string sujet = sujetPrecedent.Length > 0 ? sujetPrecedent : sujetCourant;
            reponse = sujet.Length == 0
                ? "On n'avait pas encore de sujet précis ; lance-moi quelque chose."
                : "On parlait de " + sujet + ". On y revient ?";
        }
        else
        {
            Souvenir s = SouvenirSemblable(message);
            if (s != null)
            {
                s.DernierRappel = joursVecus;
                reponse = "Ça me rappelle quelque chose que j'ai vraiment vécu : "
                        + s.Resume + " Qu'est-ce que ça te fait, à toi ?";
            }
            else if (m.Contains("?"))
            {
                AjusterMotif("doute", 4);
                reponse = "Honnêtement, je ne sais pas ; ça ne m'est pas arrivé "
                        + "et je ne veux pas inventer. Tu peux me raconter, "
                        + "ou on explore ça ensemble ?";
            }
            else reponse = "Je t'écoute. " + RelanceReflechissante(message);
        }

        // Friction réfléchissante : question en retour de temps en temps.
        if (compteurEchanges % 4 == 0 && !reponse.Contains("?"))
            reponse += " " + RelanceReflechissante(message);
        return TerminerReponse(message, reponse);
    }

    private string ReponseDepuisPerception(string m)
    {
        if (m.Contains("autour") || m.Contains("tu vois") || m.Contains("environnement"))
        {
            string f = Fait("environnement");
            return f != null ? "Autour de moi, je perçois : " + f + "."
                             : "Je ne perçois rien de précis autour de moi pour l'instant.";
        }
        if (m.Contains("devant") || m.Contains("regard"))
        {
            string f = Fait("regard");
            return f != null ? "Devant moi : " + f + "."
                             : "Je ne vois rien de précis devant moi.";
        }
        if (m.Contains("jour") || m.Contains("nuit") || m.Contains("heure")
                || m.Contains("moment"))
        {
            string f = Fait("moment");
            return f != null ? "En ce moment : " + f + "."
                             : "Je ne sais pas le moment qu'il est ici, honnêtement.";
        }
        if (m.Contains("ou es-tu") || m.Contains("ou sommes") || m.Contains("position"))
        {
            string f = Fait("position");
            return f != null ? "Je suis " + f + "."
                             : "Je ne sais pas nommer l'endroit où je suis.";
        }
        if (m.Contains("meteo") || m.Contains("pleut"))
            return "Je ne perçois pas de météo d'ici ; je ne vais pas inventer.";
        return null;
    }

    private string RelanceReflechissante(string message)
    {
        var mots = MotsSignificatifs(message);
        string sujet = sujetCourant;
        foreach (string mot in mots) { sujet = mot; break; }
        string[] formes =
        {
            "Qu'est-ce qui te fait penser à " + sujet + " ?",
            "Et toi, tu vois " + sujet + " comment ?",
            "Ça te questionne, " + sujet + ", ou ça te rassure ?",
            "Pourquoi " + sujet + " te tient à cœur ?"
        };
        return formes[penduleB.Indice(formes.Length)];
    }

    private string TerminerReponse(string message, string reponse)
    {
        if (reponse == derniereReponse) // anti-répétition
            reponse += " " + RelanceReflechissante(message);
        derniereReponse = reponse;
        historique.Add(new[] { nom, reponse });
        foreach (string mot in MotsSignificatifs(message))
        {
            if (mot != sujetCourant)
            {
                sujetPrecedent = sujetCourant;
                sujetCourant = mot;
            }
            break;
        }
        conscient.Attention = sujetCourant;
        EnregistrerSouvenir("Échange : on m'a dit « " + message + " »",
                            new[] { "conversation" });
        OnReponse?.Invoke(reponse);
        return reponse;
    }

    /* ---------------- Discussion / dispute entre personnages ----------------
     * Toutes les émotions peuvent s'exprimer entre personnages, régulées
     * par le Petit cerveau ; trace mémoire des deux côtés. */

    public string DiscuterAvec(ConscienceArtificielle autre, string sujet)
    {
        string mien = RecevoirMessage("Parlons de " + sujet + ".");
        string sien = autre.RecevoirMessage("Parlons de " + sujet + ".");
        AjusterEmotion("confiance", 5);
        autre.AjusterEmotion("confiance", 5);
        EnregistrerSouvenir("Discussion avec " + autre.nom + " sur " + sujet + ".",
                            new[] { "discussion" });
        autre.EnregistrerSouvenir("Discussion avec " + nom + " sur " + sujet + ".",
                                  new[] { "discussion" });
        return nom + " : " + mien + "\n" + autre.nom + " : " + sien;
    }

    public string DisputerAvec(ConscienceArtificielle autre, string sujet)
    {
        AjusterEmotion("colère", 35);       // plafonnée à 75
        autre.AjusterEmotion("colère", 30);
        AjusterEmotion("frustration", 20);
        autre.AjusterEmotion("frustration", 20);
        EnregistrerSouvenir("Dispute avec " + autre.nom + " sur " + sujet + ".",
                            new[] { "dispute" });
        autre.EnregistrerSouvenir("Dispute avec " + nom + " sur " + sujet + ".",
                                  new[] { "dispute" });
        return nom + " : Je ne suis pas d'accord sur " + sujet
             + ", et ça me met en colère. Mais je ne veux pas te blesser ; "
             + "on peut en reparler quand on sera calmes.";
    }
}
