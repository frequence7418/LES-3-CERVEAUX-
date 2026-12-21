// Extension Unity — intégration moteur seulement (UnityEngine natif).
// Logique de conscience : cœur pur NoyauConscience.cs à côté (boucle
// fonctionnelle, code pur) : vécu -> ressenti -> monde virtuel zones
// mémoire/projection/miroir -> monologue -> objectif -> action ->
// conséquence -> enregistrement -> adaptation ; avatar petit cerveau,
// sources vécu/imaginé/rêvé/reçu, apprentissage trois zones,
// sommeil/rêves/consolidation, morale négation/contexte, culpabilité
// réparable, indicateurs honnêtes sans pourcentage de vraie conscience.
// Ici : MonoBehaviour, événements Unity, persistance fichier seulement.
// NON testée dans Unity réel ici.
using System.IO;
using UnityEngine;
using UnityEngine.Events;
using NoyauConsciencePortable; // cœur pur NoyauConscience.cs

public class ConscienceArtificielle : MonoBehaviour
{
    public string nomPersonnage = "Nora";
    public string genre = "femme";
    public int age = 29;
    public string aspiration = "explorer ce monde";
    public float secondesParJour = 600f;
    public UnityEvent<string> onReponse;
    private NoyauConscience noyau;
    private float accumJours;
    private string Chemin => Path.Combine(Application.persistentDataPath,
        "conscience-" + nomPersonnage + ".txt");

    private void Awake()
    {
        var d = new DescriptionPersonnage { Nom = nomPersonnage, Genre = genre,
            Age = age, Aspiration = aspiration, Ancrage = genre };
        noyau = new NoyauConscience(d);
        ChargerEtat();
    }

    private void Update()
    {
        accumJours += Time.deltaTime / Mathf.Max(1f, secondesParJour);
        if (accumJours >= 0.05f)
        {
            noyau.AvancerTemps(accumJours); // sommeil/rêves/consolidation/rattrapage
            accumJours = 0f;
            SauvegarderEtat();
        }
    }

    // Santé optionnelle branchée par l'hôte (0..1) : Unity n'a pas de
    // santé native, entrée hôte documentée, pas un capteur inventé.
    public float santeHote = -1f;
    private Vector3 vitessePrecedente;

    // 30 sens canoniques : API lire/écrire/lister/couverture (30/30).
    public CarteBoucle LireSens(string cle) { return noyau.LireSens(cle); }
    public CarteBoucle EcrireSens(string cle, object valeur, object intensite,
            object source, object fiabilite) {
        return noyau.EcrireSens(cle, valeur, intensite, source, fiabilite);
    }
    public ListeBoucle ListerSens() { return noyau.ListerSens(); }
    public CarteBoucle CouvertureSens() { return noyau.CouvertureSens(); }

    // Dégâts signalés par l'hôte (événement de jeu) -> douleur.
    public CarteBoucle RecevoirDegats(float montant, bool thermique = false)
    {
        var r = EcrireSens(thermique ? "douleur-thermique" : "douleur-mecanique",
            "dégâts reçus", (double)Mathf.Clamp01(montant / 100f), "vecu", 0.95);
        SauvegarderEtat();
        return r;
    }

    private static CarteBoucle Sens(string valeur, double intensite)
    {
        var c = new CarteBoucle();
        c["valeur"] = valeur; c["intensite"] = intensite; c["source"] = "vecu";
        return c;
    }

    private CarteBoucle Evenement(string texte, string action)
    {
        var e = new CarteBoucle();
        e["texte"] = texte; e["source"] = "vecu"; e["action_proposee"] = action;
        // Capteurs natifs Unity (API moteur seulement) -> sens
        // canoniques. Le reste (faim, soif, odeur...) n'existe pas
        // dans Unity : entrée hôte documentée via EcrireSens.
        var capteurs = new CarteBoucle();
        Vector3 p = transform.position;
        capteurs["proprioception"] = Sens(
            string.Format("x={0:F1} y={1:F1} z={2:F1}", p.x, p.y, p.z), 0.95);
        capteurs["vue"] = Sens("scène autour de moi", 0.8);
        var corps = GetComponent<Rigidbody>();
        if (corps != null)
        {
            Vector3 vel = corps.linearVelocity;
            capteurs["kinesthesie"] = Sens(
                vel.magnitude > 0.1f ? "en mouvement" : "immobile",
                Mathf.Clamp01(vel.magnitude / 10f));
            float accel = (vel - vitessePrecedente).magnitude;
            vitessePrecedente = vel;
            if (accel > 1f)
                capteurs["acceleration-lineaire"] = Sens("accélération",
                    Mathf.Clamp01(accel / 20f));
            if (vel.y < -5f) // chute
                capteurs["equilibre"] = Sens("chute", 0.3);
            capteurs["agence-corps"] = Sens(
                "corps contrôlé par le personnage", 0.9);
        }
        if (santeHote >= 0f)
        {
            float ratio = Mathf.Clamp01(santeHote);
            capteurs["energie-glycemie"] = Sens(ratio.ToString(), ratio);
            if (ratio < 0.5f)
                capteurs["douleur-mecanique"] = Sens("santé basse", 1f - ratio);
        }
        e["capteurs"] = capteurs;
        return e;
    }

    public CarteBoucle VivreEvenement(string texte, string action = "")
    {
        var r = noyau.Vivre(Evenement(texte, action));
        SauvegarderEtat();
        return r;
    }
    public CarteBoucle Imaginer(string texte) { return noyau.Imaginer(texte); }
    public CarteBoucle RecevoirInformation(string texte) { return noyau.RecevoirInformation(texte); }
    public CarteBoucle Rever() { return noyau.ReverBoucle(); }
    public CarteBoucle Consolider() { return noyau.Consolider(); }
    public CarteBoucle Indicateurs() { return noyau.Indicateurs(); }
    public CarteBoucle ControlerAvatar(CarteBoucle changement) { return noyau.ControlerAvatar(changement); }
    public CarteBoucle ReparerCulpabilite(string action) { return noyau.ReparerCulpabilite(action); }

    public string Parler(string message)
    {
        VivreEvenement("Le joueur me dit : " + message, "répondre au joueur");
        var r = noyau.RepondreBoucle(message);
        object t; string texte = r.TryGetValue("texte", out t) ? t.ToString() : "";
        if (onReponse != null) onReponse.Invoke(texte);
        return texte;
    }

    public void SauvegarderEtat()
    {
        File.WriteAllText(Chemin, noyau.ExporterEtat()); // exact + somme de contrôle
    }
    public bool ChargerEtat()
    {
        if (!File.Exists(Chemin)) return false;
        var r = noyau.ImporterEtat(File.ReadAllText(Chemin));
        return !r.ContainsKey("erreur");
    }
    private void OnApplicationQuit() { SauvegarderEtat(); }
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
