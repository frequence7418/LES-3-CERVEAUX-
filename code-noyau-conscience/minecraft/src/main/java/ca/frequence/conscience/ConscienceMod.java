package ca.frequence.conscience;

import com.mojang.brigadier.arguments.StringArgumentType;
import net.fabricmc.api.ModInitializer;
import net.fabricmc.fabric.api.command.v2.CommandRegistrationCallback;
import net.fabricmc.fabric.api.event.lifecycle.v1.ServerTickEvents;
import net.fabricmc.fabric.api.message.v1.ServerMessageEvents;
import net.minecraft.server.MinecraftServer;
import net.minecraft.server.command.CommandManager;
import net.minecraft.server.network.ServerPlayerEntity;
import net.minecraft.text.Text;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Point d'entrée du mod Fabric « Conscience artificielle ».
 *
 * - Un compagnon (personnage d'exemple neutre, voir CompagnonConscience)
 *   perçoit le monde autour du premier joueur connecté, toutes les
 *   ~10 secondes de jeu.
 * - Dialogue : commande /conscience parler &lt;message&gt;, ou chat en
 *   commençant le message par le nom du compagnon suivi de « : ».
 * - /conscience etat : résumé (émotion dominante, souvenirs, mémoire).
 * - /conscience rever : le compagnon rêve (deux éléments chaotiques de
 *   sa mémoire) et raconte la partie rappelable.
 *
 * Aucun vécu inventé : les réponses viennent des faits perçus dans le jeu
 * ou disent honnêtement « je ne sais pas ».
 */
public class ConscienceMod implements ModInitializer {

    public static final String MOD_ID = "conscience";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);

    private CompagnonConscience compagnon;

    @Override
    public void onInitialize() {
        compagnon = CompagnonConscience.exemple();
        LOGGER.info("Conscience artificielle : {} est éveillée.", compagnon.nom());

        // Perception périodique (le compagnon vit au rythme du monde).
        ServerTickEvents.END_SERVER_TICK.register((MinecraftServer serveur) -> {
            if (!serveur.getPlayerManager().getPlayerList().isEmpty()) {
                ServerPlayerEntity joueur =
                    serveur.getPlayerManager().getPlayerList().get(0);
                compagnon.percevoirDepuisJoueur(joueur);
            }
        });

        // Dialogue par le chat : « Nora: comment vas-tu ? »
        ServerMessageEvents.CHAT_MESSAGE.register((message, expediteur, params) -> {
            String texte = message.getContent().getString();
            String prefixe = compagnon.nom() + ":";
            if (texte.startsWith(prefixe)) {
                String question = texte.substring(prefixe.length()).trim();
                compagnon.percevoirDepuisJoueur(expediteur);
                String reponse = compagnon.parler(question);
                expediteur.getServer().getPlayerManager().broadcast(
                    Text.literal("<" + compagnon.nom() + "> " + reponse), false);
            }
        });

        // Commandes /conscience ...
        CommandRegistrationCallback.EVENT.register((dispatcher, accesRegistre, environnement) -> {
            dispatcher.register(CommandManager.literal("conscience")
                .then(CommandManager.literal("parler")
                    .then(CommandManager.argument("message", StringArgumentType.greedyString())
                        .executes(contexte -> {
                            ServerPlayerEntity joueur =
                                contexte.getSource().getPlayerOrThrow();
                            compagnon.percevoirDepuisJoueur(joueur);
                            String reponse = compagnon.parler(
                                StringArgumentType.getString(contexte, "message"));
                            contexte.getSource().sendFeedback(
                                () -> Text.literal("<" + compagnon.nom() + "> " + reponse),
                                false);
                            return 1;
                        })))
                .then(CommandManager.literal("etat")
                    .executes(contexte -> {
                        contexte.getSource().sendFeedback(
                            () -> Text.literal(compagnon.etat()), false);
                        return 1;
                    }))
                .then(CommandManager.literal("rever")
                    .executes(contexte -> {
                        String reve = compagnon.noyau().rever();
                        contexte.getSource().sendFeedback(
                            () -> Text.literal("<" + compagnon.nom() + "> "
                                + "Je viens de rêver : " + reve), false);
                        return 1;
                    })));
        });
    }
}
