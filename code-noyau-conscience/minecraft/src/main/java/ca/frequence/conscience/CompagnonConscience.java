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
}
