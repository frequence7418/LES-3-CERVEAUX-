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
