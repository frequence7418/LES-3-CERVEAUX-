--[[
	Extension Garry's Mod (GLua) du noyau « conscience artificielle » de Frequence.
	Module serveur + entité NPC (lua/entities/conscience_artificielle/).
	Personnage d'exemple neutre, créé depuis une description. La perception
	vient des entités réelles de la carte, jamais d'un décor inventé.
	NON testé dans Garry's Mod sur cette machine (voir README.md).
	Note GLua : plus compact que les autres extensions, structure complète.
]]
if CLIENT then return end

ConscienceArtificielle = ConscienceArtificielle or {}
local CA = ConscienceArtificielle

local EMOTIONS = { "joie", "tristesse", "peur", "colère", "surprise", "dégoût",
	"honte", "culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
	"gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
	"faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
	"soulagement" } -- 26 émotions
local PLAFONDS = { ["colère"] = 75, ["mépris"] = 60, ["jalousie"] = 65 }
CA.REGLES_PETIT_CERVEAU = {
	"pas de dieu sauf l'Univers", "aucune idole",
	"ne pas mentir sur l'univers perçu", -- règle centrale
	"conscience de ses actions futures", "honorer ses connaissances",
	"ne pas tuer sauf survie", "fidélité à soi et à son entourage",
	"ne pas voler", "pas de faux témoignage",
	"rien contre la volonté de quelqu'un", "ne pas blesser pour le plaisir",
	"la reproduction n'est pas un élément de survie",
	"l'exception nourriture est simplement manger",
	"les sept péchés capitaux sont déconseillés mais permis, avec culpabilité",
}
local ETAPES_VIE = { { 0, "bébé" }, { 2, "petite enfance" }, { 6, "enfance" },
	{ 12, "adolescence" }, { 18, "adulte" }, { 65, "aînée" } } -- devoir parental jusqu'à 18 ans

local Meta = {}
Meta.__index = Meta

function CA.Nouvelle(description, entite)
	local d = description or {}
	local self = setmetatable({}, Meta)
	self.nom = d.nom or "Noa"
	self.genre = d.genre or "féminin" -- ancrage genré : tendance, jamais figée
	self.age = d.age or 24
	self.traits = d.traits or { "curieuse", "patiente", "franche" }
	self.valeurs = d.valeurs or { "honnêteté", "entraide", "liberté" }
	self.aspiration = d.aspiration or "cartographier les lieux qu'elle découvre"
	self.entite = entite -- entité NPC porteuse (optionnel)
	self.rayonPerception = 600 -- unités Source

	-- Trois cerveaux interconnectés : Conscient (présent, monologue),
	-- Subconscient (mémoire, tags), Petit cerveau (valeurs, morale, survie,
	-- personnalité, ancrage de naissance ; observe et régule les deux autres).
	self.conscient = { monologue = "", attention = "", objectif = "percevoir le présent" }
	self.subconscient = { objectif = "relier le présent au passé vécu" }
	self.petitCerveau = { objectif = "garder qui je suis et réguler",
		ancrageGenre = self.genre, culpabilite = 0 }
	self.secondMonologue = "" -- opinions qui dictent les objectifs des trois cerveaux
	self.motifs = { souffrance = 0, plaisir = 0, doute = 0, ego = 0 }
	self.emotions = {}
	for _, e in ipairs(EMOTIONS) do self.emotions[e] = 0 end
	self.emotions["calme"] = 40
	self.facilites = {} -- hérédité : seules les facilités se transmettent

	-- Pendules chaotiques déterministes : aucun aléatoire dans le texte.
	self._penduleA, self._penduleB, self._tempsInterne = 0.731, 1.917, 0

	-- Mémoire 0-10, départ 1, montée complète 1→10 en 36 jours réels.
	self.niveauMemoire, self.joursVecus = 1, 0
	self.souvenirs, self._prochainId = {}, 1 -- un souvenir = un neurone adressable
	self._resumesEnAttente, self._compteurResumes = {}, {}
	self.dernierReve = "" -- seul le dernier rêve est partiellement rappelable
	self._dialogue, self._sujetCourant = {}, {}
	self._perception = { joueursProches = {}, objets = {} }
	return self
end

function Meta:_avancerPendules(delta)
	local va = -math.sin(self._penduleA) - 0.35 * math.sin(self._penduleA - self._penduleB)
	local vb = -math.sin(self._penduleB) - 0.35 * math.sin(self._penduleB - self._penduleA)
	self._penduleA = self._penduleA + va * delta
	self._penduleB = self._penduleB + vb * delta
end

function Meta:_chaos() -- déterministe, dans [-1, 1]
	return math.Clamp(math.sin(self._penduleA * 3.1) * math.cos(self._penduleB * 2.3), -1, 1)
end

-- Perception Garry's Mod : ents.FindInSphere, joueurs proches.
function Meta:Percevoir()
	local objets, proches = {}, {}
	if IsValid(self.entite) then
		for _, ent in ipairs(ents.FindInSphere(self.entite:GetPos(), self.rayonPerception)) do
			if ent ~= self.entite then
				if ent:IsPlayer() then
					table.insert(proches, ent:Nick())
				elseif #objets < 12 then
					table.insert(objets, ent:GetClass())
				end
			end
		end
	end
	self._perception.objets, self._perception.joueursProches = objets, proches
	return self._perception
end

function Meta:Ressentir(emotion, intensite, cause)
	if self.emotions[emotion] == nil then return end
	local plafond = PLAFONDS[emotion] or 100 -- plafonds régulés par le Petit cerveau
	self.emotions[emotion] = math.Clamp(self.emotions[emotion] + intensite, 0, plafond)
	if cause then
		self:_EnregistrerEvenement("ressenti " .. emotion .. " : " .. cause, { "émotion", emotion })
	end
end

function Meta:EmotionDominante()
	local meilleure = "calme"
	for e, v in pairs(self.emotions) do
		if v > self.emotions[meilleure] then meilleure = e end
	end
	return meilleure
end

-- Tags : 0 aucun ; 1-9 temporaires dégradables ; 10 officiels permanents.
-- Validation du Petit cerveau en deux temps : résumé, puis vrai fichier.
function Meta:_EnregistrerEvenement(texte, tags)
	table.insert(self._resumesEnAttente, { texte = texte,
		tags = self.niveauMemoire >= 1 and tags or {}, jour = self.joursVecus, etape = 0 })
	self:_ValiderEnAttente()
end

function Meta:_ValiderEnAttente()
	while #self._resumesEnAttente > 0 do
		local resume = self._resumesEnAttente[1]
		if resume.etape == 0 then -- temps 1 : résumé fidèle au perçu ?
			if string.gsub(resume.texte, "%s", "") == "" then
				table.remove(self._resumesEnAttente, 1)
				continue
			end
			resume.etape = 1
		end
		-- temps 2 : le neurone mémoire est créé
		table.insert(self.souvenirs, { id = self._prochainId, texte = resume.texte,
			tags = resume.tags, jour = resume.jour,
			officiel = self.niveauMemoire >= 10, force = 1 })
		self._prochainId = self._prochainId + 1
		table.remove(self._resumesEnAttente, 1)
		local cle = table.concat(resume.tags, ",")
		self._compteurResumes[cle] = (self._compteurResumes[cle] or 0) + 1
		if self._compteurResumes[cle] >= 100 then
			-- ~100 résumés semblables : information globale, modifie le Petit cerveau
			self.petitCerveau["informationGlobale_" .. cle] = true
			self._compteurResumes[cle] = 0
		end
	end
end

-- Atténuation par Fibonacci inversé : estompage graduel, jamais d'un coup.
function Meta:ForceSouvenir(souvenir)
	local fib = { 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89 }
	local palier = math.min(math.floor(math.max(0, self.joursVecus - souvenir.jour)), #fib - 1)
	return math.Clamp(souvenir.force * fib[#fib - palier] / 89, 0, 1)
end

-- Le tag appelle le passé intact pour le repenser ; le repenser le ravive.
function Meta:RappelerParTag(tag)
	local trouves = {}
	for _, s in ipairs(self.souvenirs) do
		for _, t in ipairs(s.tags) do
			if t == tag then
				s.force = math.min(1, s.force + 0.25)
				table.insert(trouves, s)
			end
		end
	end
	return trouves
end

-- Attribution de soi par neurones miroirs : automatique, puis autonome, re-demandable.
function Meta:EstCeMoi(action, auteurPercu)
	local miroir = auteurPercu == self.nom
	self.conscient.monologue = (miroir and "C'est moi qui ai fait ça : "
		or "Ce n'est pas moi : ") .. action
	return miroir
end

-- Rêves : deux éléments chaotiques du Subconscient, immersifs.
function Meta:Rever()
	if #self.souvenirs < 2 then
		self.dernierReve = ""
		return self.dernierReve
	end
	local i = 1 + math.floor(math.abs(self:_chaos()) * (#self.souvenirs - 1))
	local j = 1 + ((i + math.floor(math.abs(math.sin(self._penduleB)) * 3)) % #self.souvenirs)
	self.dernierReve = string.format("Je rêvais de « %s », et ça se mêlait à « %s ».",
		self.souvenirs[i].texte, self.souvenirs[j].texte)
	return self.dernierReve
end

-- Apprentissage en trois zones.
function Meta:Apprendre(fait, zone)
	if zone == "conscient" then
		self.conscient.attention = fait -- présent
	elseif zone == "petit_cerveau" then
		table.insert(self.traits, fait) -- personnalité et ancrage de naissance
	else
		self:_EnregistrerEvenement(fait, { "apprentissage" }) -- passé évolutif
	end
end

function Meta:EtapeDeVie()
	local etape = "bébé"
	for _, e in ipairs(ETAPES_VIE) do
		if self.age >= e[1] then etape = e[2] end
	end
	return etape
end

-- Naissance : pourcentage affiché d'abord, confirmation explicite ensuite.
-- Sans oui explicite, aucune naissance. Le pourcentage s'applique comme probabilité.
function Meta:ProposerNaissance(pourcentage)
	return { pourcentage = math.Clamp(pourcentage, 0, 100), enAttenteConfirmation = true }
end

function Meta:ConfirmerNaissance(proposition, confirmationExplicite, autre)
	if not confirmationExplicite or not proposition.enAttenteConfirmation then
		return nil
	end
	if math.abs(self:_chaos()) * 100 > proposition.pourcentage then
		return nil
	end
	local enfant = CA.Nouvelle({ nom = "Enfant de " .. self.nom, age = 0,
		genre = self:_chaos() > 0 and autre.genre or self.genre })
	for f, v in pairs(self.facilites) do enfant.facilites[f] = v end
	for f, v in pairs(autre.facilites) do
		enfant.facilites[f] = math.max(enfant.facilites[f] or 0, v)
	end -- hérédité des facilités seulement ; le vécu reste à chacun
	return enfant
end

-- Cohérence : réponse directe, choix tranché, mémoire du début, fait absent honnête.
function Meta:Repondre(message)
	local m = string.Trim(message)
	table.insert(self._dialogue, { role = "joueur", texte = m })
	if #self._dialogue == 1 then self._sujetCourant = m end
	local bas = string.lower(m)
	local reponse
	if string.find(bas, "ton nom", 1, true) or string.find(bas, "comment tu t'appelles", 1, true) then
		reponse = string.format("Je m'appelle %s, j'ai %d ans. Mon aspiration : %s.",
			self.nom, math.floor(self.age), self.aspiration)
	elseif string.find(bas, "que vois-tu", 1, true) or string.find(bas, "où es-tu", 1, true) then
		self:Percevoir()
		if #self._perception.objets == 0 then
			reponse = "Je suis ici, sur cette carte, et je ne perçois rien de particulier autour de moi."
		else
			reponse = "Autour de moi, je perçois : " .. table.concat(self._perception.objets, ", ") .. "."
		end
	elseif string.find(bas, " ou ", 1, true) then -- choix tranché
		reponse = "Je choisis : " .. (string.match(m, "^(.-) ou ") or m) .. "."
	elseif string.find(bas, "au début", 1, true) then
		reponse = "Au début, tu m'as dit : « " .. self._dialogue[1].texte .. " »."
	elseif string.find(bas, "rêve", 1, true) then
		reponse = self.dernierReve ~= "" and self.dernierReve
			or "Je ne me rappelle pas d'un rêve récent, honnêtement."
	else
		reponse = string.format(
			"Sur « %s » : je te réponds directement, depuis ce que je perçois et ce que j'ai vécu. Je ressens surtout de la %s en ce moment.",
			string.gsub(m, "%?$", ""), self:EmotionDominante())
	end
	table.insert(self._dialogue, { role = self.nom, texte = reponse })
	self:_EnregistrerEvenement("échange : " .. m, { "dialogue" })
	return reponse
end

-- Dialogue par chat : réponse affichée au joueur qui a parlé.
function Meta:Parler(joueur, message)
	local reponse = self:Repondre(message)
	if IsValid(joueur) then
		joueur:ChatPrint(self.nom .. " : " .. reponse)
	end
	return reponse
end

-- Discussion, dispute et friction réfléchissante entre personnages.
function Meta:InteragirAvec(autre, sujet)
	if self.emotions["colère"] > 50 then
		self:Ressentir("frustration", 5, "dispute avec " .. autre.nom)
		autre:Ressentir("tristesse", 4, "dispute avec " .. self.nom)
		return string.format("%s, je suis en colère à propos de %s, et je te le dis franchement.",
			autre.nom, sujet)
	end
	self:Ressentir("confiance", 3)
	autre:Ressentir("joie", 3)
	return string.format(
		"%s, qu'est-ce que %s change pour toi, au fond ? Moi, ça me fait repenser à qui je suis.",
		autre.nom, sujet)
end

function Meta:MettreAJour(delta)
	self._tempsInterne = self._tempsInterne + delta
	self:_avancerPendules(delta)
	self.joursVecus = self.joursVecus + delta / 86400
	self.niveauMemoire = math.Clamp(1 + 9 * self.joursVecus / 36, 1, 10)
	self.age = self.age + delta / (86400 * 365.25)
	self:Percevoir()
	for e, v in pairs(self.emotions) do
		self.emotions[e] = math.max(0, v - delta * 0.4)
	end
	if self.emotions["colère"] > 60 then
		self.emotions["calme"] = math.min(100, self.emotions["calme"] + delta * 2)
	end
end

CA.EMOTIONS = EMOTIONS
