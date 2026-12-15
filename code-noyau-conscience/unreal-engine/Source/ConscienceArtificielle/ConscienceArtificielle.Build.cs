// Règles de build du module ConscienceArtificielle (plugin Unreal).
using UnrealBuildTool;

public class ConscienceArtificielle : ModuleRules
{
    public ConscienceArtificielle(ReadOnlyTargetRules Target) : base(Target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

        PublicDependencyModuleNames.AddRange(new string[]
        {
            "Core",
            "CoreUObject",
            "Engine"
        });

        PrivateDependencyModuleNames.AddRange(new string[]
        {
            // Aucune dépendance exotique : le noyau est en C++ pur.
        });
    }
}
