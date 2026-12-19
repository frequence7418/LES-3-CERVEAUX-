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
    PercevoirEnvironnement();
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
    boucle_fonctionnelle::Evenement e;
    e.texte = VersStd(Texte); e.source = "vecu";
    e.action_proposee = VersStd(ActionProposee);
    if (AActor* Proprietaire = GetOwner())
    {
        const FVector P = Proprietaire->GetActorLocation();
        e.capteurs["position_x"] = {std::to_string(P.X), true, 0.9};
        e.capteurs["position_y"] = {std::to_string(P.Y), true, 0.9};
        e.capteurs["position_z"] = {std::to_string(P.Z), true, 0.9};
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
