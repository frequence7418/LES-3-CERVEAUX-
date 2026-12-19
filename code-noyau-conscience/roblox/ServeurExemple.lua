-- Exemple serveur Roblox : événements + DataStore (API native seulement).
-- La logique de conscience vit dans ConscienceArtificielle (cœur pur).
local ServerScriptService = game:GetService("ServerScriptService")
local DataStoreService = game:GetService("DataStoreService")
local Players = game:GetService("Players")
local ConscienceArtificielle = require(ServerScriptService:WaitForChild("ConscienceArtificielle"))
local magasin = DataStoreService:GetDataStore("ConscienceArtificielleBoucleV1")
local conscience = ConscienceArtificielle.new({nom = "Nora", genre = "femme", age = 29})

local ok, sauvegarde = pcall(function() return magasin:GetAsync("nora") end)
if ok and sauvegarde then conscience:restaurerEtat(sauvegarde) end
conscience:avancerTemps(1) -- rattrapage sommeil/rêves/consolidation au chargement

-- Degats reels (Humanoid.HealthChanged) -> douleur mecanique.
local modele = workspace:FindFirstChild("Noa")
if modele then
    conscience.modele = modele
    local humanoid = modele:FindFirstChildOfClass("Humanoid")
    if humanoid then
        local santeAvant = humanoid.Health
        humanoid.HealthChanged:Connect(function(sante)
            if sante < santeAvant then
                conscience:ecrireSens("douleur-mecanique", "degats recus",
                    math.min(1, (santeAvant - sante) / 100), "vecu", 0.95)
            end
            santeAvant = sante
        end)
    end
end
print("[Conscience] sens :", conscience:couvertureSens().couverture)

Players.PlayerAdded:Connect(function(joueur)
    conscience:vivreEvenement(joueur.Name .. " entre dans le monde", "accueillir")
    joueur.Chatted:Connect(function(message)
        local reponse = conscience:parler(message)
        print("[Nora] " .. reponse)
    end)
end)
game:BindToClose(function()
    pcall(function() magasin:SetAsync("nora", conscience:exporterEtat()) end)
end)
