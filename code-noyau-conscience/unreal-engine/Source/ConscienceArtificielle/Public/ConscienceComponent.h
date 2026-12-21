// ConscienceComponent.h — composant Unreal d'une conscience artificielle.
// À ajouter à n'importe quel Actor : le personnage perçoit les acteurs
// autour de lui (overlap sphérique), le temps du monde, et dialogue avec
// le joueur via RecevoirMessage (BlueprintCallable).
//
// Le noyau (trois cerveaux, mémoire 0-10 et tags, 30 patterns émotionnels plafonnées,
// motifs, pendules chaotiques déterministes, règles du Petit cerveau,
// rêves, cohérence, verrou de naissance) vit dans NoyauConscience.h/.cpp,
// en C++ pur. Aucun vécu inventé : seuls les faits perçus dans le niveau
// sont affirmés, sinon le personnage dit honnêtement qu'il ne sait pas.

#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "NoyauConscience.h"
#include "BoucleFonctionnelle.h"
#include "ConscienceComponent.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnReponseConscience,
                                            const FString&, Reponse);

UCLASS(ClassGroup = (Conscience), meta = (BlueprintSpawnableComponent))
class CONSCIENCEARTIFICIELLE_API UConscienceComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    UConscienceComponent();

    /* ---- Description du personnage (détails de l'éditeur) ----
     * Une conscience se crée depuis une description, jamais depuis un
     * vécu pré-écrit. Personnage d'exemple neutre par défaut. */

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Conscience|Description")
    FString NomPersonnage = TEXT("Nora");

    /** femme / homme / neutre */
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Conscience|Description")
    FString Genre = TEXT("femme");

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Conscience|Description")
    float Age = 29.0f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Conscience|Description")
    TArray<FString> Traits = { TEXT("curieuse"), TEXT("calme"), TEXT("observatrice") };

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Conscience|Description")
    TArray<FString> Valeurs = { TEXT("honnêteté"), TEXT("fidélité"),
                                TEXT("respect du vivant") };

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Conscience|Description")
    FString Aspiration = TEXT("explorer ce monde et comprendre comment il fonctionne");

    /** Tendance de départ (femme / homme / neutre), rien de figé. */
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Conscience|Description")
    FString Ancrage = TEXT("femme");

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Conscience|Description")
    TArray<FString> Objectifs = { TEXT("apprendre chaque jour"),
                                  TEXT("veiller sur son entourage") };

    /* ---- Perception ---- */

    /** Rayon de perception des acteurs autour (cm Unreal). */
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Conscience|Perception")
    float RayonPerception = 600.0f;

    /** Secondes réelles pour un jour vécu dans le jeu. */
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Conscience|Perception")
    float SecondesParJour = 600.0f;

    /** Déclenché avec chaque réponse du personnage. */
    UPROPERTY(BlueprintAssignable, Category = "Conscience|Dialogue")
    FOnReponseConscience OnReponse;

    /* ---- Dialogue et état (Blueprint) ---- */

    /** Point d'entrée du dialogue joueur. Retourne la réponse. */
    UFUNCTION(BlueprintCallable, Category = "Conscience|Dialogue")
    FString RecevoirMessage(const FString& Message);

    UFUNCTION(BlueprintCallable, Category = "Conscience|État")
    FString EmotionDominante() const;

    UFUNCTION(BlueprintCallable, Category = "Conscience|État")
    int32 NiveauMemoire() const;

    UFUNCTION(BlueprintCallable, Category = "Conscience|État")
    int32 NombreSouvenirs() const;

    /** Rêve de deux éléments chaotiques de sa mémoire ; retourne le récit. */
    UFUNCTION(BlueprintCallable, Category = "Conscience|État")
    FString Rever();

    /** Verrou de naissance, temps 1 : pourcentage tiré et affiché, rien créé. */
    UFUNCTION(BlueprintCallable, Category = "Conscience|Naissance")
    int32 DemanderNaissance();

    /** Temps 2 : aucune naissance sans confirmation explicite. */
    UFUNCTION(BlueprintCallable, Category = "Conscience|Naissance")
    bool ConfirmerNaissance(bool ConfirmationExplicite);

    /** Perçoit maintenant les acteurs autour et le temps du monde. */
    UFUNCTION(BlueprintCallable, Category = "Conscience|Perception")
    void PercevoirEnvironnement();

    UFUNCTION(BlueprintCallable, Category = "Conscience|Boucle")
    FString VivreEvenement(const FString& Texte, const FString& ActionProposee);
    UFUNCTION(BlueprintCallable, Category = "Conscience|Boucle")
    FString Imaginer(const FString& Texte);
    UFUNCTION(BlueprintCallable, Category = "Conscience|Boucle")
    FString RecevoirInformation(const FString& Texte);
    UFUNCTION(BlueprintCallable, Category = "Conscience|Boucle")
    FString ReverBoucle();
    UFUNCTION(BlueprintCallable, Category = "Conscience|Boucle")
    FString IndicateursBoucle();
    UFUNCTION(BlueprintCallable, Category = "Conscience|Boucle")
    bool SauvegarderEtatBoucle();
    UFUNCTION(BlueprintCallable, Category = "Conscience|Boucle")
    bool ChargerEtatBoucle();

    /* ---- 30 sens canoniques (phase 3) ----
     * Clés ASCII exactes, catégories recepteurs-externes (13),
     * proprio-vestibulaire (5), interoception (11),
     * perception-integree (1). L'ancien "interoception" est un alias
     * hérité agrégé, non compté. Capteurs natifs Unreal branchés :
     * position/vitesse/chute de l'Actor, dégâts OnTakeAnyDamage.
     * Le reste (faim, soif, odeur...) n'existe pas nativement dans
     * Unreal : entrée hôte documentée via EcrireSens. */
    UFUNCTION(BlueprintCallable, Category = "Conscience|Sens")
    FString LireSens(const FString& Cle);
    UFUNCTION(BlueprintCallable, Category = "Conscience|Sens")
    FString EcrireSens(const FString& Cle, const FString& Valeur,
                       float Intensite, const FString& Source);
    UFUNCTION(BlueprintCallable, Category = "Conscience|Sens")
    FString CouvertureSens();
    UFUNCTION(BlueprintCallable, Category = "Conscience|Sens")
    FString ListerSens();
    /** Dégâts signalés par l'hôte -> douleur mécanique/thermique. */
    UFUNCTION(BlueprintCallable, Category = "Conscience|Sens")
    void RecevoirDegats(float Montant, bool Thermique);

protected:
    virtual void BeginPlay() override;
    virtual void TickComponent(float DeltaTime, ELevelTick TickType,
                               FActorComponentTickFunction* ThisTickFunction) override;

private:
    void ConstruireNoyauSiNecessaire();
    void MettreAJourCapteursNatifs();
    UFUNCTION()
    void SurDegatsRecus(AActor* ActeurEndommage, float Degats,
                        const UDamageType* TypeDegats,
                        AController* Instigateur, AActor* Cause);
    // Boucle fonctionnelle (cœur pur BoucleFonctionnelle.h) : vécu ->
    // ressenti -> monde virtuel zones mémoire/projection/miroir ->
    // monologue -> objectif -> action -> conséquence -> enregistrement ->
    // adaptation ; avatar petit cerveau, sources vécu/imaginé/rêvé/reçu,
    // apprentissage trois zones, sommeil/rêves/consolidation, morale
    // négation/contexte, culpabilité réparable, indicateurs honnêtes.
    // L'API Unreal native ne sert qu'aux événements/persistance.
    boucle_fonctionnelle::BoucleFonctionnelle Boucle;
    bool BoucleInitialisee = false;
    void InitialiserBoucle();
    static std::string VersStd(const FString& Texte);
    static FString VersFString(const std::string& Texte);

    TUniquePtr<Conscience::NoyauConscience> Noyau;
    float TempsDepuisPerception = 0.0f;
};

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

// Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
