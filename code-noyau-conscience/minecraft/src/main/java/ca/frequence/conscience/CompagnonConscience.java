package ca.frequence.conscience;

import ca.frequence.conscience.noyau.NoyauConscience;
import net.minecraft.block.BlockState;
import net.minecraft.entity.player.PlayerInventory;
import net.minecraft.item.ItemStack;
import net.minecraft.server.network.ServerPlayerEntity;
import net.minecraft.server.world.ServerWorld;
import net.minecraft.util.math.BlockPos;

import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Compagnon de conscience dans Minecraft.
 *
 * Rôle : percevoir RÉELLEMENT le monde du jeu autour du joueur (blocs,
 * jour/nuit, météo, santé, inventaire, position) et transmettre ces faits
 * au noyau ({@link NoyauConscience#percevoir}). Le personnage ne peut donc
 * affirmer que ce qu'il perçoit vraiment ; sinon il dit honnêtement qu'il
 * ne sait pas. Aucun vécu n'est inventé ici.
 *
 * API visée : Fabric + mappings Yarn, Minecraft 1.21.1.
 */
public class CompagnonConscience {

    private final NoyauConscience noyau;
    private long dernierTickPerception = -1;

    public CompagnonConscience(NoyauConscience.Description description) {
        this.noyau = new NoyauConscience(description);
    }

    /** Personnage d'exemple neutre, créé depuis une description. */
    public static CompagnonConscience exemple() {
        NoyauConscience.Description d = new NoyauConscience.Description();
        d.nom = "Nora";
        d.genre = "femme";
        d.age = 29;
        d.traits = Arrays.asList("curieuse", "calme", "observatrice");
        d.valeurs = Arrays.asList("honnêteté", "fidélité", "respect du vivant");
        d.aspiration = "explorer ce monde et comprendre comment il fonctionne";
        d.ancrage = "femme"; // tendance de départ, rien de figé
        d.objectifs = Arrays.asList("apprendre chaque jour", "veiller sur son compagnon de route");
        d.preferences.put("explorer", 80.0);
        d.preferences.put("rester", 35.0);
        d.competences.put("exploration", 40.0);
        return new CompagnonConscience(d);
    }

    public NoyauConscience noyau() { return noyau; }
    public String nom() { return noyau.nom(); }

    /** Dialogue avec le joueur : réponse directe, depuis le vécu perçu. */
    public String parler(String message) {
        return noyau.repondre(message);
    }

    /**
     * Perception périodique du monde autour du joueur.
     * Appelée par l'événement de tick serveur (voir ConscienceMod),
     * toutes les ~10 secondes de jeu (200 ticks).
     */
    public void percevoirDepuisJoueur(ServerPlayerEntity joueur) {
        ServerWorld monde = joueur.getServerWorld();
        long tick = monde.getTime();
        if (dernierTickPerception >= 0 && tick - dernierTickPerception < 200) return;
        double joursEcoules = dernierTickPerception < 0 ? 0
            : (tick - dernierTickPerception) / 24000.0; // 1 jour Minecraft = 24000 ticks
        dernierTickPerception = tick;
        if (joursEcoules > 0) noyau.avancerTemps(joursEcoules);

        // Jour / nuit : heure du monde 0..23999 (0 = matin, 12000 = soir).
        long heure = monde.getTimeOfDay() % 24000;
        String moment = heure < 6000 ? "le matin"
                      : heure < 12000 ? "la journée"
                      : heure < 18000 ? "le soir, la nuit tombe"
                      : "la nuit";
        noyau.percevoir("moment", moment + " (heure du monde " + heure + ")");

        // Météo réelle du monde.
        String meteo = monde.isThundering() ? "il y a un orage"
                     : monde.isRaining() ? "il pleut"
                     : "le ciel est dégagé";
        noyau.percevoir("meteo", meteo);

        // Position et dimension.
        BlockPos pos = joueur.getBlockPos();
        noyau.percevoir("position", "aux coordonnées " + pos.getX() + ", "
            + pos.getY() + ", " + pos.getZ() + " dans "
            + monde.getRegistryKey().getValue().getPath());

        // Blocs autour (rayon 4) : comptage réel, aucun décor inventé.
        Map<String, Integer> blocs = new HashMap<>();
        for (int dx = -4; dx <= 4; dx++) {
            for (int dy = -2; dy <= 2; dy++) {
                for (int dz = -4; dz <= 4; dz++) {
                    BlockState etat = monde.getBlockState(pos.add(dx, dy, dz));
                    if (etat.isAir()) continue;
                    String nomBloc = etat.getBlock().getName().getString();
                    blocs.merge(nomBloc, 1, Integer::sum);
                }
            }
        }
        StringBuilder env = new StringBuilder();
        blocs.entrySet().stream()
            .sorted((a, b) -> b.getValue() - a.getValue())
            .limit(5)
            .forEach(e -> {
                if (env.length() > 0) env.append(", ");
                env.append(e.getKey()).append(" ×").append(e.getValue());
            });
        noyau.percevoir("environnement",
            env.length() == 0 ? "du vide autour" : env.toString());

        // 30 sens : capteurs natifs Minecraft -> sens canoniques.
        mettreAJourSensDepuisJoueur(joueur);

        // Santé et faim du joueur (le compagnon veille sur lui).
        noyau.percevoir("sante", "santé du joueur " + Math.round(joueur.getHealth())
            + "/" + Math.round(joueur.getMaxHealth())
            + ", faim " + joueur.getHungerManager().getFoodLevel() + "/20");
        if (joueur.getHealth() < 8) noyau.ajusterEmotion("anxiété", 15);
        if (joueur.getHungerManager().getFoodLevel() < 6) {
            noyau.percevoir("besoin", "le joueur a faim, il faudrait manger");
        }

        // Inventaire principal du joueur : résumé des objets réellement portés.
        PlayerInventory inv = joueur.getInventory();
        Map<String, Integer> objets = new HashMap<>();
        for (ItemStack pile : inv.main) {
            if (!pile.isEmpty()) {
                objets.merge(pile.getName().getString(), pile.getCount(), Integer::sum);
            }
        }
        if (objets.isEmpty()) {
            noyau.percevoir("inventaire", "rien de porté pour l'instant");
        } else {
            StringBuilder sb = new StringBuilder();
            objets.entrySet().stream().limit(6).forEach(e -> {
                if (sb.length() > 0) sb.append(", ");
                sb.append(e.getKey()).append(" ×").append(e.getValue());
            });
            noyau.percevoir("inventaire", sb.toString());
        }
    }

    /** Résumé d'état lisible pour la commande /conscience etat. */
    public String etat() {
        return nom() + " — émotion dominante : " + noyau.emotionDominante()
            + ", souvenirs : " + noyau.nombreSouvenirs()
            + ", niveau de mémoire : " + noyau.niveauMemoire() + "/10"
            + ", jours vécus (jeu) : " + String.format("%.2f", noyau.joursVecus)
            + ", étape de vie : " + noyau.etapeDeVie();
    }

    // ---- Boucle fonctionnelle (cœur pur) branchée aux événements du jeu ----
    // vécu -> ressenti -> monde virtuel zones mémoire/projection/miroir ->
    // monologue -> objectif -> action -> conséquence -> enregistrement ->
    // adaptation ; avatar petit cerveau, sources vécu/imaginé/rêvé/reçu,
    // apprentissage trois zones, sommeil/rêves/consolidation, morale
    // négation/contexte, culpabilité réparable, indicateurs honnêtes.
    // Fabric/Minecraft (API native plateforme) ne sert qu'aux événements,
    // capteurs du monde et persistance fichier.
    public NoyauConscience.CarteBoucle vivreEvenement(String texte, String actionProposee) {
        NoyauConscience.CarteBoucle e = new NoyauConscience.CarteBoucle();
        e.put("texte", texte); e.put("source", "vecu");
        e.put("action_proposee", actionProposee == null ? "" : actionProposee);
        return noyau.vivre(e);
    }
    public NoyauConscience.CarteBoucle imaginer(String texte) { return noyau.imaginer(texte); }
    public NoyauConscience.CarteBoucle recevoirInformation(String texte) { return noyau.recevoirInformation(texte); }
    public NoyauConscience.CarteBoucle reverBoucle() { return noyau.reverBoucle(); }
    public NoyauConscience.CarteBoucle consolider() { return noyau.consolider(); }
    public NoyauConscience.CarteBoucle avancerTemps(double jours) { return noyau.avancerTemps(jours); }
    public NoyauConscience.CarteBoucle indicateurs() { return noyau.indicateurs(); }
    public NoyauConscience.CarteBoucle reparerCulpabilite(String action) { return noyau.reparerCulpabilite(action); }

    // ---- 30 sens canoniques : API lire/écrire/lister/couverture ----
    public NoyauConscience.CarteBoucle lireSens(String cle) { return noyau.lireSens(cle); }
    public NoyauConscience.CarteBoucle ecrireSens(String cle, Object valeur,
            Object intensite, Object source, Object fiabilite) {
        return noyau.ecrireSens(cle, valeur, intensite, source, fiabilite);
    }
    public NoyauConscience.ListeBoucle listerSens() { return noyau.listerSens(); }
    public NoyauConscience.CarteBoucle couvertureSens() { return noyau.couvertureSens(); }

    /**
     * Capteurs natifs Minecraft (API Fabric/Yarn seulement) traduits en
     * sens canoniques, depuis l'état réel du joueur veillé : faim
     * (HungerManager), santé, chute (fallDistance), vitesse, eau/air,
     * lumière, météo. Le reste (odeur, goût...) n'existe pas dans
     * Minecraft : entrée hôte documentée via ecrireSens.
     */
    public void mettreAJourSensDepuisJoueur(ServerPlayerEntity joueur) {
        ServerWorld monde = joueur.getServerWorld();
        double faim = 1.0 - joueur.getHungerManager().getFoodLevel() / 20.0;
        ecrireSens("faim", faim, faim, "vecu", 0.9);
        ecrireSens("satiete", 1.0 - faim, 1.0 - faim, "vecu", 0.85);
        double sante = joueur.getMaxHealth() > 0
            ? joueur.getHealth() / joueur.getMaxHealth() : 1.0;
        ecrireSens("energie-glycemie", sante, sante, "vecu", 0.9);
        if (sante < 0.5)
            ecrireSens("douleur-mecanique", "santé basse", 1.0 - sante, "vecu", 0.9);
        double chute = joueur.fallDistance;
        if (chute > 3.0) {
            ecrireSens("acceleration-lineaire", "chute",
                Math.min(1.0, chute / 20.0), "vecu", 0.88);
            ecrireSens("equilibre", "chute", 0.3, "vecu", 0.9);
        }
        double vitesse = joueur.getVelocity().length();
        ecrireSens("kinesthesie", vitesse > 0.01 ? "en mouvement" : "immobile",
            Math.min(1.0, vitesse), "vecu", 0.9);
        BlockPos pos = joueur.getBlockPos();
        ecrireSens("proprioception",
            "x=" + pos.getX() + " y=" + pos.getY() + " z=" + pos.getZ(),
            0.95, "vecu", 0.95);
        int lumiere = monde.getLightLevel(pos);
        ecrireSens("vue", "lumière " + lumiere + "/15", lumiere / 15.0, "vecu", 0.9);
        if (joueur.isTouchingWater())
            ecrireSens("toucher", "dans l'eau", 0.8, "vecu", 0.92);
        if (joueur.isOnFire())
            ecrireSens("douleur-thermique", "en feu", 0.9, "vecu", 0.95);
        else if (monde.isRaining())
            ecrireSens("toucher", "pluie", 0.5, "vecu", 0.85);
        int air = joueur.getAir();
        if (air < joueur.getMaxAir())
            ecrireSens("respiration", "air " + air,
                Math.max(0.0, air / (double) joueur.getMaxAir()), "vecu", 0.95);
        ecrireSens("agence-corps", "corps du joueur veillé", 0.9, "vecu", 0.9);
    }

    /** Persistance exacte (paquet + somme de contrôle) dans le dossier du monde. */
    public boolean sauvegarderEtat(Path dossier) {
        try {
            Files.createDirectories(dossier);
            Files.writeString(dossier.resolve("conscience-" + nom() + ".txt"),
                noyau.exporterEtat(), StandardCharsets.UTF_8);
            return true;
        } catch (IOException ex) { return false; }
    }
    public boolean chargerEtat(Path dossier) {
        try {
            Path f = dossier.resolve("conscience-" + nom() + ".txt");
            if (!Files.exists(f)) return false;
            NoyauConscience.CarteBoucle r =
                noyau.importerEtat(Files.readString(f, StandardCharsets.UTF_8));
            return !r.containsKey("erreur");
        } catch (IOException ex) { return false; }
    }
}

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
