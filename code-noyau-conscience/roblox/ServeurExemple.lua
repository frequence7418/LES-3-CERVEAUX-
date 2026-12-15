--[[
	Script serveur d'exemple (à placer dans ServerScriptService, type Script).
	Dialogue par chat du jeu et par RemoteEvent. NON testé dans Roblox Studio.
]]
local ServerScriptService = game:GetService("ServerScriptService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local ConscienceArtificielle = require(ServerScriptService:WaitForChild("ConscienceArtificielle"))

-- Personnage d'exemple neutre ; remplacez le Model par le vôtre dans le workspace.
local modele = workspace:FindFirstChild("Noa")
local noa = ConscienceArtificielle.new({
	nom = "Noa", genre = "féminin", age = 24,
	traits = { "curieuse", "patiente", "franche" },
	valeurs = { "honnêteté", "entraide", "liberté" },
	aspiration = "cartographier les lieux qu'elle découvre",
}, modele)

-- RemoteEvent de dialogue : créez-le dans ReplicatedStorage sous ce nom,
-- ou laissez ce script le créer. Côté client : FireServer(message),
-- et écoutez OnClientEvent pour afficher la réponse.
local evenementDialogue = ReplicatedStorage:FindFirstChild("DialogueConscience")
if not evenementDialogue then
	evenementDialogue = Instance.new("RemoteEvent")
	evenementDialogue.Name = "DialogueConscience"
	evenementDialogue.Parent = ReplicatedStorage
end

evenementDialogue.OnServerEvent:Connect(function(joueur, message)
	if typeof(message) ~= "string" or #message > 500 then return end
	local reponse = noa:repondre(message)
	evenementDialogue:FireClient(joueur, noa.nom, reponse)
end)

-- Dialogue via le chat : un joueur proche qui écrit reçoit une réponse
-- renvoyée au même joueur par le RemoteEvent (le chat système ne peut pas
-- parler à la place d'un NPC sans bulle de dialogue).
Players.PlayerAdded:Connect(function(joueur)
	joueur.Chatted:Connect(function(message)
		local perception = noa:percevoir()
		for _, nomProche in ipairs(perception.joueursProches) do
			if nomProche == joueur.Name then
				evenementDialogue:FireClient(joueur, noa.nom, noa:repondre(message))
			end
		end
	end)
end)

-- Boucle de vie : pendules, mémoire, émotions, perception.
RunService.Heartbeat:Connect(function(delta)
	noa:mettreAJour(delta)
end)
