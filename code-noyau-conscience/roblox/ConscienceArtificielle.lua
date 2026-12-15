--!strict
--[[
	Extension Roblox (Luau) du noyau « conscience artificielle » de Frequence.
	ModuleScript à placer dans ServerScriptService (voir README.md).
	Personnage d'exemple neutre, créé depuis une description. La perception
	vient du workspace réel du jeu, jamais d'un décor inventé.
	NON testé dans Roblox Studio sur cette machine.
]]

local Players = game:GetService("Players")
local Lighting = game:GetService("Lighting")

local ConscienceArtificielle = {}
ConscienceArtificielle.__index = ConscienceArtificielle

local EMOTIONS = { "joie", "tristesse", "peur", "colère", "surprise", "dégoût",
	"honte", "culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
	"gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
	"faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
	"soulagement" } -- 26 émotions
local PLAFONDS = { ["colère"] = 75, ["mépris"] = 60, ["jalousie"] = 65 }
local REGLES_PETIT_CERVEAU = {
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

export type Description = {
	nom: string?, genre: string?, age: number?, traits: { string }?,
	valeurs: { string }?, aspiration: string?,
}

function ConscienceArtificielle.new(description: Description?, modele: Model?)
	local self = setmetatable({}, ConscienceArtificielle)
	local d: Description = description or {}
	-- Description neutre d'exemple, à remplacer par la vôtre.
	self.nom = d.nom or "Noa"
	self.genre = d.genre or "féminin" -- ancrage genré : tendance, jamais figée
	self.age = d.age or 24
	self.traits = d.traits or { "curieuse", "patiente", "franche" }
	self.valeurs = d.valeurs or { "honnêteté", "entraide", "liberté" }
	self.aspiration = d.aspiration or "cartographier les lieux qu'elle découvre"
	self.modele = modele -- Model du personnage dans le workspace (optionnel)
	self.rayonPerception = 40 -- studs

	-- Trois cerveaux interconnectés.
	-- Conscient : présent, monologue, monde intérieur.
	-- Subconscient : mémoire, associations, tags.
	-- Petit cerveau : valeurs, morale, survie, personnalité, ancrage ; il régule.
	self.conscient = { monologue = "", attention = "", objectif = "percevoir le présent" }
	self.subconscient = { objectif = "relier le présent au passé vécu" }
	self.petitCerveau = { objectif = "garder qui je suis et réguler",
		ancrageGenre = self.genre, culpabilite = 0 }
	self.secondMonologue = "" -- opinions qui dictent les objectifs des trois cerveaux
	self.motifs = { souffrance = 0, plaisir = 0, doute = 0, ego = 0 }
	self.emotions = {}
	for _, e in ipairs(EMOTIONS) do self.emotions[e] = 0 end
	self.emotions["calme"] = 40
	self.facilites = {} -- hérédité : seules les facilités se transmettent, pas le vécu

	-- Pendules chaotiques déterministes : aucun aléatoire dans le texte.
	self._penduleA, self._penduleB, self._tempsInterne = 0.731, 1.917, 0

	-- Mémoire 0-10, départ 1, montée complète 1→10 en 36 jours réels.
	self.niveauMemoire, self.joursVecus = 1, 0
	self.souvenirs, self._prochainId = {}, 1 -- un souvenir = un neurone adressable
	self._resumesEnAttente, self._compteurResumes = {}, {}
	self.dernierReve = "" -- seul le dernier rêve est partiellement rappelable
	self._dialogue, self._sujetCourant = {}, {}
	self._perception = { heureJeu = 0, joueursProches = {}, objets = {} }
	return self
end

function ConscienceArtificielle:_avancerPendules(delta: number)
	local va = -math.sin(self._penduleA) - 0.35 * math.sin(self._penduleA - self._penduleB)
	local vb = -math.sin(self._penduleB) - 0.35 * math.sin(self._penduleB - self._penduleA)
	self._penduleA += va * delta
	self._penduleB += vb * delta
end

function ConscienceArtificielle:_chaos(): number -- déterministe, dans [-1, 1]
	return math.clamp(math.sin(self._penduleA * 3.1) * math.cos(self._penduleB * 2.3), -1, 1)
end

-- Perception Roblox : workspace, joueurs proches, temps du jeu.
function ConscienceArtificielle:percevoir()
	self._perception.heureJeu = Lighting.ClockTime
	local racine = self.modele and self.modele:FindFirstChild("HumanoidRootPart")
	local objets, proches = {}, {}
	if racine then
		for _, objet in ipairs(workspace:GetDescendants()) do
			if objet:IsA("BasePart") and objet ~= racine
				and (objet.Position - racine.Position).Magnitude <= self.rayonPerception then
				table.insert(objets, objet.Name)
				if #objets >= 12 then break end
			end
		end
		for _, joueur in ipairs(Players:GetPlayers()) do
			local perso = joueur.Character
			local hrp = perso and perso:FindFirstChild("HumanoidRootPart")
			if hrp and (hrp.Position - racine.Position).Magnitude <= self.rayonPerception then
				table.insert(proches, joueur.Name)
			end
		end
	end
	self._perception.objets, self._perception.joueursProches = objets, proches
	return self._perception
end

-- Émotions graduelles, plafonds régulés par le Petit cerveau.
function ConscienceArtificielle:ressentir(emotion: string, intensite: number, cause: string?)
	if self.emotions[emotion] == nil then return end
	local plafond = PLAFONDS[emotion] or 100
	self.emotions[emotion] = math.clamp(self.emotions[emotion] + intensite, 0, plafond)
	if cause then
		self:_enregistrerEvenement("ressenti " .. emotion .. " : " .. cause, { "émotion", emotion })
	end
end

function ConscienceArtificielle:emotionDominante(): string
	local meilleure = "calme"
	for e, v in pairs(self.emotions) do
		if v > self.emotions[meilleure] then meilleure = e end
	end
	return meilleure
end

-- Mémoire, tags (0 aucun ; 1-9 temporaires dégradables ; 10 officiels permanents),
-- validation du Petit cerveau en deux temps : résumé, puis vrai fichier.
function ConscienceArtificielle:_enregistrerEvenement(texte: string, tags: { string })
	local tagsAutorises = if self.niveauMemoire >= 1 then tags else {}
	table.insert(self._resumesEnAttente,
		{ texte = texte, tags = tagsAutorises, jour = self.joursVecus, etape = 0 })
	self:_validerEnAttente()
end

function ConscienceArtificielle:_validerEnAttente()
	while #self._resumesEnAttente > 0 do
		local resume = self._resumesEnAttente[1]
		if resume.etape == 0 then -- temps 1 : résumé fidèle au perçu ?
			if resume.texte:gsub("%s", "") == "" then
				table.remove(self._resumesEnAttente, 1)
				continue
			end
			resume.etape = 1
		end
		-- temps 2 : le neurone mémoire est créé
		table.insert(self.souvenirs, { id = self._prochainId, texte = resume.texte,
			tags = resume.tags, jour = resume.jour,
			officiel = self.niveauMemoire >= 10, force = 1 })
		self._prochainId += 1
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
function ConscienceArtificielle:forceSouvenir(souvenir): number
	local fib = { 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89 }
	local palier = math.min(math.floor(math.max(0, self.joursVecus - souvenir.jour)), #fib - 1)
	return math.clamp(souvenir.force * fib[#fib - palier] / 89, 0, 1)
end

-- Le tag appelle le passé intact pour le repenser ; le repenser le ravive.
function ConscienceArtificielle:rappelerParTag(tag: string)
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
function ConscienceArtificielle:estCeMoi(action: string, auteurPercu: string): boolean
	local miroir = auteurPercu == self.nom
	self.conscient.monologue = (if miroir then "C'est moi qui ai fait ça : "
		else "Ce n'est pas moi : ") .. action
	return miroir
end

-- Rêves : deux éléments chaotiques du Subconscient, immersifs.
function ConscienceArtificielle:rever(): string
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
function ConscienceArtificielle:apprendre(fait: string, zone: string)
	if zone == "conscient" then
		self.conscient.attention = fait -- présent
	elseif zone == "petit_cerveau" then
		table.insert(self.traits, fait) -- personnalité et ancrage de naissance
	else
		self:_enregistrerEvenement(fait, { "apprentissage" }) -- passé évolutif
	end
end

function ConscienceArtificielle:etapeDeVie(): string
	local etape = "bébé"
	for _, e in ipairs(ETAPES_VIE) do
		if self.age >= e[1] then etape = e[2] end
	end
	return etape
end

-- Naissance : pourcentage affiché d'abord, confirmation explicite ensuite.
-- Sans oui explicite, aucune naissance. Le pourcentage s'applique comme probabilité.
function ConscienceArtificielle:proposerNaissance(pourcentage: number)
	return { pourcentage = math.clamp(pourcentage, 0, 100), enAttenteConfirmation = true }
end

function ConscienceArtificielle:confirmerNaissance(proposition, confirmationExplicite: boolean, autre)
	if not confirmationExplicite or not proposition.enAttenteConfirmation then
		return nil
	end
	if math.abs(self:_chaos()) * 100 > proposition.pourcentage then
		return nil
	end
	local enfant = ConscienceArtificielle.new({
		nom = "Enfant de " .. self.nom, age = 0,
		genre = if self:_chaos() > 0 then autre.genre else self.genre,
	})
	for f, v in pairs(self.facilites) do enfant.facilites[f] = v end
	for f, v in pairs(autre.facilites) do
		enfant.facilites[f] = math.max(enfant.facilites[f] or 0, v)
	end -- hérédité des facilités seulement ; le vécu reste à chacun
	return enfant
end

-- Cohérence : réponse directe, choix tranché, mémoire du début, fait absent honnête.
function ConscienceArtificielle:repondre(message: string): string
	local m = message:gsub("^%s+", ""):gsub("%s+$", "")
	table.insert(self._dialogue, { role = "joueur", texte = m })
	if #self._dialogue == 1 then self._sujetCourant = m end
	local bas = m:lower()
	local reponse: string
	if bas:find("ton nom", 1, true) or bas:find("comment tu t'appelles", 1, true) then
		reponse = string.format("Je m'appelle %s, j'ai %d ans. Mon aspiration : %s.",
			self.nom, math.floor(self.age), self.aspiration)
	elseif bas:find("que vois-tu", 1, true) or bas:find("où es-tu", 1, true) then
		self:percevoir()
		if #self._perception.objets == 0 then
			reponse = string.format(
				"Il est %.1f h dans le jeu, et je ne perçois rien de particulier autour de moi.",
				self._perception.heureJeu)
		else
			reponse = string.format("Il est %.1f h dans le jeu. Autour de moi, je perçois : %s.",
				self._perception.heureJeu, table.concat(self._perception.objets, ", "))
		end
	elseif bas:find(" ou ", 1, true) then -- choix tranché
		reponse = "Je choisis : " .. (m:match("^(.-) ou ") or m) .. "."
	elseif bas:find("au début", 1, true) then
		reponse = "Au début, tu m'as dit : « " .. self._dialogue[1].texte .. " »."
	elseif bas:find("rêve", 1, true) then
		reponse = if self.dernierReve ~= "" then self.dernierReve
			else "Je ne me rappelle pas d'un rêve récent, honnêtement."
	else
		reponse = string.format(
			"Sur « %s » : je te réponds directement, depuis ce que je perçois et ce que j'ai vécu. Je ressens surtout de la %s en ce moment.",
			(m:gsub("%?$", "")), self:emotionDominante())
	end
	table.insert(self._dialogue, { role = self.nom, texte = reponse })
	self:_enregistrerEvenement("échange : " .. m, { "dialogue" })
	return reponse
end

-- Discussion, dispute et friction réfléchissante entre personnages.
function ConscienceArtificielle:interagirAvec(autre, sujet: string): string
	if self.emotions["colère"] > 50 then
		self:ressentir("frustration", 5, "dispute avec " .. autre.nom)
		autre:ressentir("tristesse", 4, "dispute avec " .. self.nom)
		return string.format("%s, je suis en colère à propos de %s, et je te le dis franchement.",
			autre.nom, sujet)
	end
	self:ressentir("confiance", 3)
	autre:ressentir("joie", 3)
	return string.format(
		"%s, qu'est-ce que %s change pour toi, au fond ? Moi, ça me fait repenser à qui je suis.",
		autre.nom, sujet)
end

-- Boucle de vie à appeler depuis le script serveur (delta en secondes).
function ConscienceArtificielle:mettreAJour(delta: number)
	self._tempsInterne += delta
	self:_avancerPendules(delta)
	self.joursVecus += delta / 86400
	self.niveauMemoire = math.clamp(1 + 9 * self.joursVecus / 36, 1, 10)
	self.age += delta / (86400 * 365.25)
	self:percevoir()
	for e, v in pairs(self.emotions) do
		self.emotions[e] = math.max(0, v - delta * 0.4)
	end
	if self.emotions["colère"] > 60 then
		self.emotions["calme"] = math.min(100, self.emotions["calme"] + delta * 2)
	end
end

ConscienceArtificielle.EMOTIONS = EMOTIONS
ConscienceArtificielle.REGLES_PETIT_CERVEAU = REGLES_PETIT_CERVEAU

return ConscienceArtificielle
