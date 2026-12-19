-- Extension Garry's Mod — intégration moteur seulement (API native GMod).
-- Logique : cœur pur lua/conscience/noyau_conscience.lua (boucle
-- fonctionnelle : vécu -> ressenti -> monde virtuel zones mémoire/
-- projection/miroir -> monologue -> objectif -> action -> conséquence ->
-- enregistrement -> adaptation ; avatar petit cerveau, sources
-- vécu/imaginé/rêvé/reçu, apprentissage trois zones, sommeil/rêves/
-- consolidation, morale négation/contexte, culpabilité réparable,
-- indicateurs honnêtes). Ici : hooks, entité, persistance file.* seulement.
-- NON testée dans Garry's Mod réel ici.
local Noyau = include("conscience/noyau_conscience.lua")
ConscienceArtificielle = ConscienceArtificielle or {}
local CA = ConscienceArtificielle
local Meta = {}
Meta.__index = Meta

function CA.Nouvelle(description, entite)
    local self = setmetatable({}, Meta)
    self.noyau = Noyau.creer(description or {nom = "Nora", age = 29})
    self.entite = entite
    self:ChargerEtat()
    return self
end
function Meta:VivreEvenement(texte, actionProposee)
    local capteurs = {}
    if IsValid(self.entite) then
        local p = self.entite:GetPos()
        capteurs = {position_x = p.x, position_y = p.y, position_z = p.z}
    end
    local r = self.noyau:vivre({texte = texte, source = "vecu",
        action_proposee = actionProposee or "", capteurs = capteurs})
    self:SauvegarderEtat()
    return r
end
function Meta:Imaginer(texte) return self.noyau:imaginer(texte) end
function Meta:RecevoirInformation(texte) return self.noyau:recevoirInformation(texte) end
function Meta:Rever() return self.noyau:reverBoucle() end
function Meta:Consolider() return self.noyau:consoliderBoucle() end
function Meta:AvancerTemps(jours) return self.noyau:avancerTempsBoucle(jours) end
function Meta:Indicateurs() return self.noyau:indicateursBoucle() end
function Meta:ReparerCulpabilite(action) return self.noyau:reparerCulpabiliteBoucle(action) end
function Meta:Parler(joueur, message)
    self:VivreEvenement("Le joueur me dit : " .. tostring(message), "répondre au joueur")
    local r = self.noyau:repondreBoucle(message)
    local texte = r.texte or r.reponse or ""
    if IsValid(joueur) then joueur:ChatPrint("[Conscience] " .. texte) end
    return texte
end
function Meta:_fichier()
    return "conscience_" .. string.lower(self.noyau.nom or "nora") .. ".txt"
end
function Meta:SauvegarderEtat()
    if SERVER then file.Write(self:_fichier(), self.noyau:exporterEtatBoucle()) end
end
function Meta:ChargerEtat()
    if SERVER and file.Exists(self:_fichier(), "DATA") then
        self.noyau:restaurerEtatBoucle(file.Read(self:_fichier(), "DATA"))
    end
end
if SERVER then
    hook.Add("PlayerSay", "ConscienceArtificielleParler", function(joueur, texte)
        if CA.instance then CA.instance:Parler(joueur, texte) end
    end)
    hook.Add("PlayerInitialSpawn", "ConscienceArtificielleArrivee", function(joueur)
        if CA.instance then
            CA.instance:VivreEvenement(joueur:Nick() .. " entre dans le monde", "accueillir")
        end
    end)
end
