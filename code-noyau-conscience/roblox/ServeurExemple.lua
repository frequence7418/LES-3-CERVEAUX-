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

-- SPECIFICATION PAROLE ET RESPIRATION (texte seulement, aucun jeu reel teste) :
-- poumons contenant un volume d'air propre a chacun, tube respiratoire,
-- diffusion de l'air par la bouche et par le nez, respiration au repos,
-- effort, sommeil et stress couplee au battement cardiaque et aux emotions.
-- Le souffle monte par le tube, les cordes vocales vibrent et donnent
-- l'intensite et la prononciation, bouche/levres/langue creent les lettres
-- et leurs differences verbales, voyelles et consonnes voisees/non voisees
-- du francais du Quebec. Parler consomme l'air des poumons ; sans air la
-- parole s'arrete ou s'affaiblit ; respiration volontaire petite ou grande
-- a tout moment, jamais obligee d'attendre le vide, impossible de continuer
-- sans air ; parole rapide possible avec respirations courtes entre groupes
-- de mots, debit en mots par respiration. Voix propre a chacun, fatigue
-- vocale, chuchoter, parler fort, essoufflement. Communication par la voix
-- selon piece et distance, vies privee/familiale/publique sans fuite.
-- Implementation de reference : boucle-fonctionnelle.js (parler, respirer,
-- avancerRespiration, communiquerParVoix, analyserLettres).
-- SPECIFICATION SOUVENIRS PARALLELES DE SOMMEIL (texte seulement, aucun jeu reel teste) : source separee etiquetee parallele, emergente seulement pendant le sommeil, de temps en temps, phases qui assemblent une histoire de reve avec images et vecu parallele, rappel partiel au reveil, provenance exacte souvenir parallele de sommeil, aucune fuite eveillee ni en vie privee/familiale/publique ; branchement du vecu GitHub prepare mais NON branche, decision de Frequence requise avant tout alignement ou remplacement de vecu. Fonctions du monde : /me et /moi personnage controle par texte, /action evenement environnement, parentheses action animee.

# Specification /me spatial (Frequence, 2026-12-21) : point d'apparition du visiteur automatiquement sur la rue devant l'entree, jamais directement dedans ; position reelle trottoir/cour/jardin/entree/interieur si invite ; audition causale selon distance, murs, interieur/exterieur, porte ; salut du trottoir entendu dans la cour pas dans la maison ; sonnette entendue en dedans pas dehors ; conversation selectionnee canal declare, venue/occupee/refus libres. Texte seulement, aucun jeu reel teste.
