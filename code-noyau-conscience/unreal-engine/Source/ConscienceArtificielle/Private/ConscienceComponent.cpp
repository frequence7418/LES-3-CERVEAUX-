// ConscienceComponent.cpp — couche Unreal autour du noyau C++ pur.
#include "ConscienceComponent.h"

#include "Engine/World.h"
#include "GameFramework/Actor.h"
#include "Kismet/KismetSystemLibrary.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"

UConscienceComponent::UConscienceComponent()
{
    PrimaryComponentTick.bCanEverTick = true;
    PrimaryComponentTick.TickInterval = 0.5f; // perception aux 0,5 s, pas chaque frame
}

std::string UConscienceComponent::VersStd(const FString& Texte)
{
    return std::string(TCHAR_TO_UTF8(*Texte));
}

FString UConscienceComponent::VersFString(const std::string& Texte)
{
    return FString(UTF8_TO_TCHAR(Texte.c_str()));
}

void UConscienceComponent::ConstruireNoyauSiNecessaire()
{
    if (Noyau.IsValid()) return;
    Conscience::Description Description;
    Description.nom = VersStd(NomPersonnage);
    Description.genre = VersStd(Genre);
    Description.age = Age;
    for (const FString& T : Traits) Description.traits.push_back(VersStd(T));
    for (const FString& V : Valeurs) Description.valeurs.push_back(VersStd(V));
    Description.aspiration = VersStd(Aspiration);
    Description.ancrage = VersStd(Ancrage);
    for (const FString& O : Objectifs) Description.objectifs.push_back(VersStd(O));
    Description.preferences["explorer"] = 80.0;
    Description.preferences["rester"] = 35.0;
    Description.competences["exploration"] = 40.0;
    Noyau = MakeUnique<Conscience::NoyauConscience>(Description);
}

void UConscienceComponent::BeginPlay()
{
    Super::BeginPlay();
    ConstruireNoyauSiNecessaire();
    InitialiserBoucle();
    if (AActor* Proprietaire = GetOwner())
        Proprietaire->OnTakeAnyDamage.AddDynamic(
            this, &UConscienceComponent::SurDegatsRecus);
    PercevoirEnvironnement();
}

// Capteurs natifs Unreal (API moteur seulement) -> sens canoniques.
void UConscienceComponent::MettreAJourCapteursNatifs()
{
    InitialiserBoucle();
    AActor* Proprietaire = GetOwner();
    if (!Proprietaire) return;
    const FVector P = Proprietaire->GetActorLocation();
    Boucle.ecrireSens("proprioception",
        VersStd(FString::Printf(TEXT("x=%.0f y=%.0f z=%.0f"),
                                P.X, P.Y, P.Z)),
        0.95, "vecu", 0.95);
    Boucle.ecrireSens("vue", "scene autour de moi", 0.8, "vecu", 0.9);
    const FVector Vel = Proprietaire->GetVelocity();
    const double Vitesse = Vel.Size();
    Boucle.ecrireSens("kinesthesie",
        Vitesse > 10.0 ? "en mouvement" : "immobile",
        FMath::Clamp(Vitesse / 1000.0, 0.0, 1.0), "vecu", 0.9);
    if (Vel.Z < -500.0) // chute (cm/s Unreal)
    {
        Boucle.ecrireSens("acceleration-lineaire", "chute",
            FMath::Clamp(-Vel.Z / 2000.0, 0.0, 1.0), "vecu", 0.88);
        Boucle.ecrireSens("equilibre", "chute", 0.3, "vecu", 0.9);
    }
    Boucle.ecrireSens("agence-corps", "corps controle par le personnage",
                      0.9, "vecu", 0.9);
}

void UConscienceComponent::SurDegatsRecus(AActor* /*ActeurEndommage*/,
    float Degats, const UDamageType* /*TypeDegats*/,
    AController* /*Instigateur*/, AActor* /*Cause*/)
{
    RecevoirDegats(Degats, false);
}

void UConscienceComponent::RecevoirDegats(float Montant, bool Thermique)
{
    InitialiserBoucle();
    Boucle.ecrireSens(Thermique ? "douleur-thermique" : "douleur-mecanique",
        "degats recus", FMath::Clamp(Montant / 100.0, 0.0, 1.0),
        "vecu", 0.95);
    SauvegarderEtatBoucle();
}

FString UConscienceComponent::LireSens(const FString& Cle)
{
    InitialiserBoucle();
    auto R = Boucle.lireSens(VersStd(Cle));
    if (!R.ok) return VersFString(R.erreur);
    return Cle + FString::Printf(
        TEXT(" valeur=%s intensite=%.2f fiabilite=%.2f seuil=%.2f adaptation=%.2f source=%s categorie=%s"),
        *VersFString(R.sens.valeur), R.sens.intensite, R.sens.fiabilite,
        R.sens.seuil, R.sens.adaptation, *VersFString(R.sens.source),
        *VersFString(R.sens.categorie));
}

FString UConscienceComponent::EcrireSens(const FString& Cle,
    const FString& Valeur, float Intensite, const FString& Source)
{
    InitialiserBoucle();
    auto R = Boucle.ecrireSens(VersStd(Cle), VersStd(Valeur), Intensite,
                               VersStd(Source));
    if (!R.ok) return VersFString(R.erreur);
    SauvegarderEtatBoucle();
    return LireSens(Cle);
}

FString UConscienceComponent::CouvertureSens()
{
    InitialiserBoucle();
    auto Cov = Boucle.couvertureSens();
    return VersFString(Cov.couverture) + TEXT(" ") +
        VersFString(Cov.alias_herite);
}

FString UConscienceComponent::ListerSens()
{
    InitialiserBoucle();
    FString Out;
    for (const auto& Paire : Boucle.listerSens())
    {
        if (!Out.IsEmpty()) Out += TEXT(",");
        Out += VersFString(Paire.first);
    }
    return Out;
}

void UConscienceComponent::TickComponent(float DeltaTime, ELevelTick TickType,
                                         FActorComponentTickFunction* ThisTickFunction)
{
    Super::TickComponent(DeltaTime, TickType, ThisTickFunction);
    ConstruireNoyauSiNecessaire();
    // Le temps du monde fait vivre le personnage.
    if (SecondesParJour > 0.0f)
        Noyau->AvancerTemps(DeltaTime / SecondesParJour);
    TempsDepuisPerception += DeltaTime;
    if (TempsDepuisPerception >= 2.0f)
    {
        TempsDepuisPerception = 0.0f;
        PercevoirEnvironnement();
    }
}

void UConscienceComponent::PercevoirEnvironnement()
{
    ConstruireNoyauSiNecessaire();
    AActor* Proprietaire = GetOwner();
    UWorld* Monde = GetWorld();
    if (!Proprietaire || !Monde) return;

    MettreAJourCapteursNatifs();
    const FVector Position = Proprietaire->GetActorLocation();
    Noyau->Percevoir("position",
        VersStd(FString::Printf(
            TEXT("à la position (%.0f, %.0f, %.0f) du niveau %s"),
            Position.X, Position.Y, Position.Z, *Monde->GetName())));

    // Acteurs autour : overlap sphérique réel, comptage par nom.
    TArray<AActor*> ActeursTrouves;
    TArray<TEnumAsByte<EObjectTypeQuery>> TypesObjets;
    TypesObjets.Add(UEngineTypes::ConvertToObjectType(ECC_WorldStatic));
    TypesObjets.Add(UEngineTypes::ConvertToObjectType(ECC_WorldDynamic));
    TypesObjets.Add(UEngineTypes::ConvertToObjectType(ECC_Pawn));
    TArray<AActor*> AIgnorer;
    AIgnorer.Add(Proprietaire);
    UKismetSystemLibrary::SphereOverlapActors(
        Monde, Position, RayonPerception, TypesObjets,
        AActor::StaticClass(), AIgnorer, ActeursTrouves);

    TMap<FString, int32> Comptes;
    for (AActor* Acteur : ActeursTrouves)
    {
        if (Acteur) Comptes.FindOrAdd(Acteur->GetName())++;
    }
    if (Comptes.Num() == 0)
    {
        Noyau->Percevoir("environnement", "rien de précis à portée de perception");
    }
    else
    {
        TArray<FString> Parties;
        for (const TPair<FString, int32>& Paire : Comptes)
        {
            Parties.Add(FString::Printf(TEXT("%s ×%d"), *Paire.Key, Paire.Value));
            if (Parties.Num() >= 6) break;
        }
        Noyau->Percevoir("environnement",
                         VersStd(FString::Join(Parties, TEXT(", "))));
    }

    // Moment du jeu : fraction du jour vécu + temps du monde.
    const double Jours = Noyau->JoursVecus();
    const double Fraction = Jours - FMath::FloorToDouble(Jours);
    const FString Moment = Fraction < 0.25 ? TEXT("le matin")
                         : Fraction < 0.5  ? TEXT("la journée")
                         : Fraction < 0.75 ? TEXT("le soir")
                                           : TEXT("la nuit");
    Noyau->Percevoir("moment",
        VersStd(FString::Printf(TEXT("%s (jour vécu %.0f, temps du monde %.0f s)"),
                                *Moment, FMath::FloorToDouble(Jours) + 1,
                                Monde->GetTimeSeconds())));
}

FString UConscienceComponent::RecevoirMessage(const FString& Message)
{
    ConstruireNoyauSiNecessaire();
    PercevoirEnvironnement();
    const FString Reponse = VersFString(Noyau->Repondre(VersStd(Message)));
    OnReponse.Broadcast(Reponse);
    return Reponse;
}

FString UConscienceComponent::EmotionDominante() const
{
    return Noyau.IsValid() ? VersFString(Noyau->EmotionDominante())
                           : FString(TEXT("calme"));
}

int32 UConscienceComponent::NiveauMemoire() const
{
    return Noyau.IsValid() ? Noyau->NiveauMemoire() : 1;
}

int32 UConscienceComponent::NombreSouvenirs() const
{
    return Noyau.IsValid() ? static_cast<int32>(Noyau->NombreSouvenirs()) : 0;
}

FString UConscienceComponent::Rever()
{
    ConstruireNoyauSiNecessaire();
    return VersFString(Noyau->Rever());
}

int32 UConscienceComponent::DemanderNaissance()
{
    ConstruireNoyauSiNecessaire();
    return Noyau->DemanderNaissance();
}

bool UConscienceComponent::ConfirmerNaissance(bool ConfirmationExplicite)
{
    ConstruireNoyauSiNecessaire();
    return Noyau->ConfirmerNaissance(ConfirmationExplicite);
}

// ---- Boucle fonctionnelle : intégration Unreal (événements/persistance) ----
void UConscienceComponent::InitialiserBoucle()
{
    if (BoucleInitialisee) return;
    boucle_fonctionnelle::Description d;
    d.nom = VersStd(NomPersonnage);
    d.genre = VersStd(Genre);
    d.age = Age;
    d.aspiration = VersStd(Aspiration);
    Boucle = boucle_fonctionnelle::BoucleFonctionnelle(d);
    BoucleInitialisee = true;
    ChargerEtatBoucle();
}
FString UConscienceComponent::VivreEvenement(const FString& Texte,
                                             const FString& ActionProposee)
{
    InitialiserBoucle();
    MettreAJourCapteursNatifs();
    boucle_fonctionnelle::Evenement e;
    e.texte = VersStd(Texte); e.source = "vecu";
    e.action_proposee = VersStd(ActionProposee);
    if (AActor* Proprietaire = GetOwner())
    {
        const FVector P = Proprietaire->GetActorLocation();
        boucle_fonctionnelle::Capteur proprio;
        proprio.valeur = VersStd(FString::Printf(
            TEXT("x=%.0f y=%.0f z=%.0f"), P.X, P.Y, P.Z));
        proprio.valeur_definie = true;
        proprio.intensite = 0.95;
        proprio.fiabilite = 0.95;
        proprio.source = "vecu";
        e.capteurs["proprioception"] = proprio;
    }
    auto R = Boucle.vivre(e);
    SauvegarderEtatBoucle();
    return VersFString(R.monologue);
}
FString UConscienceComponent::Imaginer(const FString& Texte)
{
    InitialiserBoucle();
    return VersFString(Boucle.imaginer(VersStd(Texte)).monologue);
}
FString UConscienceComponent::RecevoirInformation(const FString& Texte)
{
    InitialiserBoucle();
    return VersFString(Boucle.recevoirInformation(VersStd(Texte)).monologue);
}
FString UConscienceComponent::ReverBoucle()
{
    InitialiserBoucle();
    Boucle.consolider();
    return VersFString(Boucle.rever().histoire);
}
FString UConscienceComponent::IndicateursBoucle()
{
    InitialiserBoucle();
    return VersFString(Boucle.indicateurs().note);
}
bool UConscienceComponent::SauvegarderEtatBoucle()
{
    InitialiserBoucle();
    const FString Chemin = FPaths::ProjectSavedDir() +
        TEXT("conscience-") + NomPersonnage + TEXT(".txt");
    return FFileHelper::SaveStringToFile(
        VersFString(Boucle.exporterEtat()), *Chemin);
}
bool UConscienceComponent::ChargerEtatBoucle()
{
    const FString Chemin = FPaths::ProjectSavedDir() +
        TEXT("conscience-") + NomPersonnage + TEXT(".txt");
    FString Texte;
    if (!FFileHelper::LoadFileToString(Texte, *Chemin)) return false;
    try { Boucle = boucle_fonctionnelle::BoucleFonctionnelle::importerEtat(VersStd(Texte)); return true; } catch (...) { return false; }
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
