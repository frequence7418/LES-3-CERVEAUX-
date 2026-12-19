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

    private CarteBoucle Evenement(string texte, string action)
    {
        var e = new CarteBoucle();
        e["texte"] = texte; e["source"] = "vecu"; e["action_proposee"] = action;
        var capteurs = new CarteBoucle();
        capteurs["position_x"] = transform.position.x;
        capteurs["position_y"] = transform.position.y;
        capteurs["position_z"] = transform.position.z;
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
