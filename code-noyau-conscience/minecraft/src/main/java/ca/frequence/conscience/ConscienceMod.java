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
