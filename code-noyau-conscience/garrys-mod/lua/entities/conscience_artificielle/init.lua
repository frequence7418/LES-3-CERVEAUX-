-- Entité NPC « conscience artificielle » (serveur). NON testé dans Garry's Mod.
AddCSLuaFile("cl_init.lua")
AddCSLuaFile("shared.lua")
include("shared.lua")

function ENT:Initialize()
	self:SetModel("models/Humans/Group01/Female_01.mdl") -- modèle d'exemple, à remplacer
	self:SetMoveType(MOVETYPE_STEP)
	self:SetSolid(SOLID_BBOX)
	self:SetUseType(SIMPLE_USE)
	-- Personnage d'exemple neutre, depuis une description.
	self.Conscience = ConscienceArtificielle.Nouvelle({
		nom = "Noa", genre = "féminin", age = 24,
		traits = { "curieuse", "patiente", "franche" },
		valeurs = { "honnêteté", "entraide", "liberté" },
		aspiration = "cartographier les lieux qu'elle découvre",
	}, self)
end

function ENT:Think()
	self.Conscience:MettreAJour(0.1)
	self:NextThink(CurTime() + 0.1)
	return true
end

-- Touche « utiliser » : le personnage se présente dans le chat du joueur.
function ENT:Use(activateur)
	if IsValid(activateur) and activateur:IsPlayer() then
		self.Conscience:Parler(activateur, "Comment tu t'appelles ?")
	end
end

-- Chat de proximité : un joueur proche qui écrit reçoit une réponse.
hook.Add("PlayerSay", "ConscienceArtificielle_Dialogue", function(joueur, texte)
	for _, ent in ipairs(ents.FindByClass("conscience_artificielle")) do
		if IsValid(ent.Conscience)
			and joueur:GetPos():Distance(ent:GetPos()) <= ent.Conscience.rayonPerception then
			ent.Conscience:Parler(joueur, texte)
		end
	end
end)
