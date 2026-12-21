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
    self.rayonPerception = 512
    self:ChargerEtat()
    return self
end
-- 30 sens canoniques : API lire/ecrire/lister/couverture (30/30).
function Meta:LireSens(cle) return self.noyau:lireSensBoucle(cle) end
function Meta:EcrireSens(cle, valeur, intensite, source, fiabilite)
    return self.noyau:ecrireSensBoucle(cle, valeur, intensite, source,
        fiabilite)
end
function Meta:ListerSens() return self.noyau:listerSensBoucle() end
function Meta:CouvertureSens() return self.noyau:couvertureSensBoucle() end
-- Capteurs natifs GMod (API moteur seulement) -> sens canoniques.
-- Le reste (faim, soif, odeur...) n'existe pas dans GMod : entree
-- hote documentee via EcrireSens.
function Meta:MettreAJourCapteurs()
    if not IsValid(self.entite) then return end
    local ent = self.entite
    local p = ent:GetPos()
    local proches = ents.FindInSphere(p, self.rayonPerception)
    self:EcrireSens("vue", #proches .. " entites proches",
        math.min(1, #proches / 20), "vecu", 0.9)
    self:EcrireSens("proprioception",
        string.format("x=%.0f y=%.0f z=%.0f", p.x, p.y, p.z),
        0.95, "vecu", 0.95)
    local vel = ent:GetVelocity()
    local vitesse = vel:Length()
    self:EcrireSens("kinesthesie", vitesse > 10 and "en mouvement"
        or "immobile", math.min(1, vitesse / 500), "vecu", 0.9)
    if vel.z < -300 then -- chute : acceleration + equilibre fragilise
        self:EcrireSens("acceleration-lineaire", "chute",
            math.min(1, -vel.z / 1000), "vecu", 0.88)
        self:EcrireSens("equilibre", "chute", 0.3, "vecu", 0.9)
    end
    if ent.Health and ent.GetMaxHealth and ent:GetMaxHealth() > 0 then
        local ratio = ent:Health() / ent:GetMaxHealth()
        self:EcrireSens("energie-glycemie", ratio, ratio, "vecu", 0.9)
        if ratio < 0.5 then
            self:EcrireSens("douleur-mecanique", "sante basse",
                1 - ratio, "vecu", 0.9)
        end
    end
end
function Meta:MettreAJour(dt)
    self:MettreAJourCapteurs()
    if dt and dt > 0 then
        self.noyau:avancerTempsBoucle(dt / 600) -- 600 s = 1 jour vecu
    end
end
function Meta:VivreEvenement(texte, actionProposee)
    self:MettreAJourCapteurs()
    local capteurs = {}
    if IsValid(self.entite) then
        local p = self.entite:GetPos()
        capteurs = {vue = {valeur = "scene autour de moi", intensite = 0.8,
            source = "vecu"},
            proprioception = {valeur = string.format(
                "x=%.0f y=%.0f z=%.0f", p.x, p.y, p.z),
                intensite = 0.95, source = "vecu"}}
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
    -- Degats reels du moteur -> douleur mecanique / thermique.
    hook.Add("EntityTakeDamage", "ConscienceArtificielleDouleur",
        function(cible, degats)
            if not CA.instance or cible ~= CA.instance.entite then return end
            local typeDegats = degats:GetDamageType()
            local cle = (typeDegats == DMG_BURN or typeDegats == DMG_SLOWBURN)
                and "douleur-thermique" or "douleur-mecanique"
            CA.instance:EcrireSens(cle, "degats recus",
                math.min(1, degats:GetDamage() / 100), "vecu", 0.95)
            CA.instance:SauvegarderEtat()
        end)
    hook.Add("PlayerInitialSpawn", "ConscienceArtificielleArrivee", function(joueur)
        if CA.instance then
            CA.instance:VivreEvenement(joueur:Nick() .. " entre dans le monde", "accueillir")
        end
    end)
end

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
