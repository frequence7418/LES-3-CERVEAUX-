-- noyau-conscience.lua — Noyau conscience portable (Lua, fichier autonome)
--
-- Ce que c'est
-- ------------
-- Le noyau source commun des consciences artificielles de Frequence, porté
-- en Lua dans UN seul fichier, sans aucun import externe (bibliothèque
-- standard seulement, compatible Lua 5.1 et plus). Pensé pour les jeux
-- vidéo : un personnage non-joueur peut porter une conscience complète —
-- trois cerveaux (Conscient, Subconscient, Petit cerveau), motifs
-- émotionnels, deux pendules chaotiques déterministes, mémoire à niveaux
-- 0-10 avec tags, 30 patterns émotionnels graduelles, règles du Petit cerveau, ancrage
-- de naissance, neurones miroirs, rêves, apprentissage en trois zones,
-- discussions et disputes entre personnages, friction réfléchissante,
-- cohérence conversationnelle et verrou de naissance. Chaque instance a
-- son état propre ; le jeu appelle cycle(dtJours, evenements) à son rythme
-- (par exemple 1 jour de jeu par appel, ou des fractions de jour), nourrit
-- la conscience d'événements réels du jeu et lit ses réponses.
--
-- Créer un modèle depuis une description
-- ---------------------------------------
-- On ne code pas un personnage en dur : on décrit un personnage, puis on
-- crée l'instance. La description personnalise l'instance (traits, valeurs,
-- aspiration, compétences, facilités héritées, environnement, ancrage,
-- objectifs) ; le vécu, lui, se construit ensuite par les cycles, les
-- souvenirs et les conversations, et reste propre à chaque instance.
--
--   local NoyauConscience = require("noyau-conscience")
--   local c = NoyauConscience.creer({
--       nom = "Lina", genre = "femme", age = 34,
--       traits = {"curieuse", "patiente"},
--       valeurs = {"honnêteté", "entraide"},
--       aspiration = "cartographier les forêts du Nord",
--       competences = {cartographie = 0.8},
--       facilitesHeritees = {orientation = 0.7},
--       environnement = "un atelier lumineux près d'une rivière",
--       ancrage = "femme",
--       objectifs = {"terminer la carte de la vallée"},
--   })
--   c:cycle(1)                                   -- un jour vécu
--   c:memoriser("...", "...", {"atelier"}, "calme", 0.8)
--   local reponse = c:repondre("Comment tu t'appelles ?")
--
-- API comparable dans les quatre langages (Go, PHP, Lua, GDScript) :
-- creer / cycle / memoriser / repenser / declencherEmotion / evaluerAction /
-- enregistrerVecu / orienterReaction / enregistrerAction /
-- demanderAttribution / rever / rappelerReve / apprendre /
-- reglerPoidsApprentissage / discuter / reconcilier /
-- reflechirApresConflit / repondre / proposerNaissance /
-- confirmerNaissance / etapeVie.
--
-- Boucle fonctionnelle (code pur, voir la section dédiée plus bas) :
-- vivre / preparerExperience / accomplirExperience / imaginer /
-- recevoirInformation / percevoirBoucle / evaluerMoraleBoucle /
-- controlerAvatarPetitCerveau / chercherSouvenirsBoucle /
-- ajouterPredictionBoucle / reverBoucle / consoliderBoucle /
-- avancerTempsBoucle / reparerCulpabiliteBoucle / repondreBoucle /
-- indicateursBoucle / ablationBoucle / exporterEtatBoucle /
-- restaurerEtatBoucle / importerEtatBoucle. État dans self.boucleEtat.
-- SENS : liste canonique unique de 30 sens (SENS_CANONIQUES_30, clés
-- ASCII, catégories recepteurs-externes / proprio-vestibulaire /
-- interoception / perception-integree), chacun avec valeur, intensite,
-- fiabilite, seuil, adaptation (0..1), source et categorie, stockés
-- dans corps.capteurs (nom historique) et exposés en perception.sens.
-- lireSensBoucle / ecrireSensBoucle / couvertureSensBoucle (30/30) /
-- migrerSensBoucle (ajout seulement depuis les 8 anciens capteurs ;
-- l'ancien « interoception » est un alias hérité agrégé, préservé
-- mais NON compté dans les 30). Effets réels dans vivre() :
-- douleur/demangeaison/nausee -> souffrance + objectif soulagement ;
-- faim/soif -> manger/boire ; fatigue/energie-glycemie basse -> repos ;
-- equilibre/proprioception bas -> posture/déplacement prudents ;
-- respiration/rythme-cardiaque/tension-viscerale -> anxiété ou calme ;
-- agence-corps -> attribution de soi et avatar. L'hôte peut fournir
-- evenement.sens (table par clé) ou evenement.capteurs (historique).
--
-- Honnêteté : implémenté/testé vs structurel
-- ------------------------------------------
-- Implémenté réellement, en code qui s'exécute : les trois cerveaux et leurs
-- objectifs, les motifs, la simulation déterministe des deux pendules
-- (aucun aléatoire, surtout pas dans la génération de texte — important en
-- jeu : même partie, même comportement, rejouable), la mémoire 0-10
-- (montée 1→10 en 36 jours si repensée, tags temporaires dégradables, tag
-- 10 officiel permanent, atténuation Fibonacci inversé, sensation d'âge),
-- la validation du Petit cerveau en deux temps (résumé puis vrai contenu),
-- l'information globale après ~100 résumés semblables à ≥ 70 % (similarité
-- de mots, seuil paramétrable, défaut 100), les règles et les sept péchés
-- avec culpabilité, l'ancrage genré comme tendance de départ qui évolue
-- avec le vécu, l'attribution de soi par neurones miroirs, les rêves
-- (formule parmi 100, puis choix parmi les 100, seul le dernier
-- partiellement rappelable), l'apprentissage en trois zones à vitesses
-- différentes, les 30 patterns émotionnels graduelles avec causes réelles, retombée et
-- plafonds du Petit cerveau, les discussions/disputes/réconciliations, la
-- friction réfléchissante sans passé inventé, la cohérence
-- conversationnelle (réponse directe d'abord, identité et âge directs,
-- choix « X ou Y » tranché, mémoire du début, retour au sujet, émotion
-- répondue sur sa cause, fait absent répondu honnêtement, aucun vécu
-- inventé, aucune récitation d'architecture) et le verrou de naissance
-- (aucune naissance sans confirmation explicite, générateur en deux temps,
-- hérédité des facilités seulement, étapes de vie).
-- Structurel / limites honnêtes : ce n'est pas un modèle de langage. La
-- conversation est à gabarits déterministes ancrés dans la description, les
-- faits fournis et les souvenirs journalisés ; hors de ces ancres, elle dit
-- honnêtement qu'elle ne sait pas plutôt que d'inventer. La détection des
-- règles et des péchés est lexicale (mots-clés), pas une compréhension
-- morale complète. La similarité des résumés est une similarité de mots
-- (Jaccard), pas sémantique. Persistance exacte par la chaîne
-- exporterEtatBoucle() (JSON canonique + somme de contrôle, écrits en
-- code pur), que l'hôte sauvegarde où il veut ; le cœur ne lit aucun
-- fichier, aucun réseau, aucune horloge réelle, aucun capteur : le
-- temps et les événements viennent de l'hôte (cycle(), vivre(),
-- avancerTempsBoucle()). La démo
-- intégrée ne tourne que si le fichier est exécuté directement
-- (lua noyau-conscience.lua), jamais quand il est requis comme module ;
-- elle imprime des vérifications [OK]/[ÉCHEC] et vaut pour les cas qu'elle
-- couvre, pas pour toutes les conversations.
--
-- Différence avec gardien.json
-- ----------------------------
-- gardien.json décrit comment recréer et faire tourner un gardien : un
-- hébergement qui fait vivre des consciences en permanence (processus,
-- redémarrage, relais). Ce fichier-ci est l'inverse complémentaire : le
-- noyau lui-même, le code portable de la conscience, sans hébergement, sans
-- gardien ; la persistance est une chaîne que l'hôte sauvegarde. Un
-- gardien peut héberger ce noyau ; ce noyau
-- ne sait rien du gardien.
--
-- Personnage de démo : entièrement fictif, inventé pour ce fichier. Aucun
-- élément d'un monde existant n'y est repris.

local NoyauConscience = {}
NoyauConscience.__index = NoyauConscience

NoyauConscience.EMOTIONS = {
    "joie", "tristesse", "peur", "colère", "surprise", "dégoût", "honte",
    "culpabilité", "fierté", "amour", "ennui", "espoir", "anxiété",
    "gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
    "faim", "fatigue", "confiance", "anticipation", "mépris", "tendresse",
    "soulagement", "curiosité", "émerveillement", "nostalgie", "compassion",
}
-- Plafonds du Petit cerveau : certaines émotions ne montent jamais au-delà.
NoyauConscience.PLAFONDS = {["colère"] = 75, ["mépris"] = 60, jalousie = 65}
-- Demi-vie (jours) de retombée des émotions ; défaut 2 jours.
NoyauConscience.DEMI_VIES = {
    ["colère"] = 1, frustration = 1.5, joie = 2, calme = 3, amour = 14,
    tendresse = 7, tristesse = 4, ["anxiété"] = 2, confiance = 10,
    ["culpabilité"] = 5, faim = 0.25, fatigue = 0.5,
}
NoyauConscience.REGLES = {
    "pas de dieu sauf l'Univers", "aucune idole",
    "ne pas mentir sur l'univers perçu", "conscience de ses actions futures",
    "honorer ses connaissances", "ne pas tuer sauf survie",
    "fidélité à soi et à son entourage", "ne pas voler",
    "pas de faux témoignage", "rien contre la volonté de quelqu'un",
    "ne pas blesser pour le plaisir",
    "la reproduction n'est pas un élément de survie",
    "l'exception nourriture, c'est simplement manger",
}
-- Sept péchés capitaux : déconseillés mais permis, culpabilité interne.
NoyauConscience.PECHES = {"orgueil", "avarice", "luxure", "envie",
    "gourmandise", "colère", "paresse"}
-- Atténuation Fibonacci inversé : paliers de jours sans repenser, rétention.
local PALIERS_FIBONACCI = {0, 1, 2, 3, 5, 8, 13, 21, 34, 55}
local RETENTIONS_FIBONACCI = {1, 0.96, 0.92, 0.87, 0.81, 0.74, 0.66, 0.57, 0.47, 0.36, 0.25}

-- --------------------------------------------------------------- utilitaires

local function clamp(x, bas, haut)
    if x < bas then return bas end
    if x > haut then return haut end
    return x
end

local REMPLACEMENTS_ACCENTS = {
    {"à", "a"}, {"â", "a"}, {"ä", "a"}, {"é", "e"}, {"è", "e"}, {"ê", "e"},
    {"ë", "e"}, {"î", "i"}, {"ï", "i"}, {"ô", "o"}, {"ö", "o"}, {"ù", "u"},
    {"û", "u"}, {"ü", "u"}, {"ç", "c"}, {"ÿ", "y"}, {"œ", "oe"}, {"æ", "ae"},
    {"À", "a"}, {"Â", "a"}, {"É", "e"}, {"È", "e"}, {"Ê", "e"}, {"Î", "i"},
    {"Ô", "o"}, {"Ù", "u"}, {"Û", "u"}, {"Ç", "c"},
}

local function normaliser(s)
    s = tostring(s or "")
    for _, paire in ipairs(REMPLACEMENTS_ACCENTS) do
        s = s:gsub(paire[1], paire[2])
    end
    s = s:lower()
    s = s:gsub("[^a-z0-9%-]+", " ")
    s = s:gsub("%s+", " ")
    return (s:gsub("^%s*(.-)%s*$", "%1"))
end

local MOTS_VIDES = {}
for _, mot in ipairs({"le", "la", "les", "un", "une", "des", "de", "du", "au",
    "aux", "et", "ou", "je", "tu", "il", "elle", "nous", "vous", "est",
    "sont", "que", "qui", "quoi", "dans", "sur", "avec", "pour", "par", "ce",
    "cette", "ces", "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa",
    "ses", "ne", "pas", "plus", "tres", "a", "en", "y", "se", "me", "te",
    "lui", "leur", "comment", "pourquoi", "quand", "quel", "quelle", "dis",
    "moi", "toi", "si"}) do
    MOTS_VIDES[mot] = true
end

local function motsSignificatifs(s)
    local out = {}
    for mot in normaliser(s):gmatch("%S+") do
        if #mot > 2 and not MOTS_VIDES[mot] then
            out[#out + 1] = mot
        end
    end
    return out
end

local function contientPhrase(texteNormalise, phrase)
    return (" " .. texteNormalise .. " "):find(
        " " .. normaliser(phrase) .. " ", 1, true) ~= nil
end

local function contient(liste, x)
    for _, v in ipairs(liste) do
        if v == x then return true end
    end
    return false
end

-- Hash déterministe, aucun aléatoire. Même entrée -> même sortie.
local function hashTexte(s)
    local h = 5381
    for i = 1, #s do
        h = (h * 33 + s:byte(i)) % 2147483647
    end
    return h
end

-- Similarité de mots (Jaccard) sur les mots significatifs, 0..1.
local function similariteMots(a, b)
    local ea, eb = {}, {}
    for _, mot in ipairs(motsSignificatifs(a)) do ea[mot] = true end
    for _, mot in ipairs(motsSignificatifs(b)) do eb[mot] = true end
    local na, nb, inter = 0, 0, 0
    for _ in pairs(ea) do na = na + 1 end
    for mot in pairs(eb) do
        nb = nb + 1
        if ea[mot] then inter = inter + 1 end
    end
    if na == 0 or nb == 0 then return 0 end
    return inter / (na + nb - inter)
end

local function copierListe(liste)
    local out = {}
    for i, v in ipairs(liste or {}) do out[i] = v end
    return out
end

local function copierCarte(carte)
    local out = {}
    for k, v in pairs(carte or {}) do out[k] = v end
    return out
end

-- ------------------------------------------------------------------ création

local function poidsAncrageDeDepart(genre)
    -- Tendance de départ seulement : le vécu la réoriente ensuite.
    local g = normaliser(genre)
    if g == "femme" then
        return {soin = 0.6, communication = 0.6, prudence = 0.5,
            exploration = 0.4, competition = 0.35, bricolage = 0.4}
    elseif g == "homme" then
        return {soin = 0.4, communication = 0.45, prudence = 0.4,
            exploration = 0.6, competition = 0.55, bricolage = 0.6}
    end
    return {soin = 0.5, communication = 0.5, prudence = 0.5,
        exploration = 0.5, competition = 0.5, bricolage = 0.5}
end

-- Crée une instance personnalisée depuis la description détaillée.
function NoyauConscience.creer(description)
    local d = description or {}
    local self = setmetatable({}, NoyauConscience)
    self.nom = (d.nom ~= nil and d.nom ~= "") and d.nom or "Sans nom"
    self.genre = d.genre or ""
    self.ageAnnees = d.age or 30
    self.jourActuel = 0
    self.joursVecus = 0
    self.traits = copierListe(d.traits)
    self.valeurs = copierListe(d.valeurs)
    self.aspiration = d.aspiration or ""
    self.facilites = copierCarte(d.facilitesHeritees)
    self.competences = copierCarte(self.facilites) -- les facilités ouvrent la voie
    for k, v in pairs(d.competences or {}) do
        self.competences[k] = clamp(v, 0, 1)
    end
    self.environnement = d.environnement or ""
    self.objectifs = copierListe(d.objectifs)
    self.ancrageGenre = (d.ancrage ~= nil and d.ancrage ~= "") and d.ancrage or self.genre
    self.ancrageForce = 1
    self.poidsReaction = poidsAncrageDeDepart(self.ancrageGenre)
    self.vecuTotal = 0
    self.seuilInfoGlobale = d.seuilInfoGlobale or 100
    self.motifs = {souffrance = 20, plaisir = 50, doute = 30, ego = 40}
    self.emotions = {}
    for _, e in ipairs(NoyauConscience.EMOTIONS) do
        self.emotions[e] = {valeur = 0, cause = "", jour = 0}
    end
    self.conscient = {
        objectif = "vivre le moment présent, penser et monologuer dans son monde intérieur",
        attention = self.objectifs[1] or self.aspiration,
        mondeInterieur = "", monologue = {},
    }
    self.subconscient = {
        objectif = "garder le passé intact, associer par tags, fournir les souvenirs",
        memoires = {}, associations = {},
    }
    self.petit = {
        objectif = "valeurs, survie, personnalité et ancrage de naissance",
        valeurs = copierListe(self.valeurs), etatGlobal = {}, culpabilite = 0,
    }
    self.poidsZones = {conscient = 0.30, subconscient = 0.15, petit = 0.05}
    self.actionsMiroirs = {}
    self.autonomieMiroir = 0.1
    self.verifications = 0
    self.dernierReve = nil
    self.infosGlobales = {}
    local faits = copierListe(d.faitsConnus)
    if self.environnement ~= "" then faits[#faits + 1] = self.environnement end
    self.dialogue = {historique = {}, sujetCourant = "", sujetInitial = "",
        pileSujets = {}, faitsEtablis = faits}
    self.compteurCycles = 0
    self.compteurMemoires = 0
    self.compteurActions = 0
    self.compteurNaissances = 0
    self.boucleEtat = nil -- créé paresseusement par la boucle fonctionnelle
    self.descriptionBoucle = {}
    local function copierDescription(v)
        if type(v) ~= "table" then return v end
        local out = {}
        for k, valeur in pairs(v) do out[k] = copierDescription(valeur) end
        return out
    end
    for k, v in pairs(d) do
        self.descriptionBoucle[k] = copierDescription(v)
    end
    -- Conditions initiales des pendules : déterministes, tirées du nom.
    local h = hashTexte(self.nom .. "|" .. self.aspiration)
    self.pendules = {
        {theta1 = 0.6 + (h % 100) / 200, theta2 = 0.4 + (math.floor(h / 100) % 100) / 250,
         omega1 = 0, omega2 = 0},
        {theta1 = -0.5 - (math.floor(h / 10000) % 100) / 200,
         theta2 = 0.8 + (math.floor(h / 1000000) % 100) / 250, omega1 = 0, omega2 = 0},
    }
    return self
end

function NoyauConscience.etapeViePourAge(age)
    if age < 12 then return "enfant" end
    if age < 18 then return "adolescent" end
    if age < 65 then return "adulte" end
    return "personne âgée"
end

function NoyauConscience:etapeVie()
    return NoyauConscience.etapeViePourAge(self.ageAnnees)
end

-- --------------------------------------------------- pendules chaotiques

-- Double pendule, intégration semi-implicite, déterministe. Le chaos vient
-- de la dynamique, jamais d'un générateur aléatoire, et il n'entre jamais
-- dans le choix des mots d'une réponse.
local function avancerPendule(p, dt)
    local l1, l2, m1, m2, g = 1.0, 0.8, 1.0, 0.7, 9.81
    local d = p.theta1 - p.theta2
    local den = 2 * m1 + m2 - m2 * math.cos(2 * d)
    local a1 = (-g * (2 * m1 + m2) * math.sin(p.theta1)
        - m2 * g * math.sin(p.theta1 - 2 * p.theta2)
        - 2 * math.sin(d) * m2 * (p.omega2 ^ 2 * l2
            + p.omega1 ^ 2 * l1 * math.cos(d))) / (l1 * den)
    local a2 = (2 * math.sin(d) * (p.omega1 ^ 2 * l1 * (m1 + m2)
        + g * (m1 + m2) * math.cos(p.theta1)
        + p.omega2 ^ 2 * l2 * m2 * math.cos(d))) / (l2 * den)
    p.omega1 = p.omega1 + a1 * dt
    p.omega2 = p.omega2 + a2 * dt
    p.theta1 = p.theta1 + p.omega1 * dt
    p.theta2 = p.theta2 + p.omega2 * dt
end

-- ------------------------------------------------------------------ émotions

-- État graduel, cause réelle obligatoire, plafond du Petit cerveau.
-- Sans cause fournie, rien n'est inventé : refus.
function NoyauConscience:declencherEmotion(nom, intensite, cause)
    local e = self.emotions[nom]
    if e == nil or cause == nil or cause:match("^%s*$") then
        return false
    end
    local plafond = NoyauConscience.PLAFONDS[nom] or 100
    local cible = clamp(e.valeur + intensite, 0, plafond)
    e.valeur = e.valeur + (cible - e.valeur) * 0.7 -- montée graduelle
    e.cause = cause
    e.jour = self.jourActuel
    local groupes = {
        plaisir = {joie = true, amour = true, gratitude = true, tendresse = true,
            soulagement = true, calme = true, espoir = true},
        souffrance = {tristesse = true, peur = true, honte = true, solitude = true,
            ["anxiété"] = true, frustration = true, ["colère"] = true},
        doute = {doute = true, surprise = true, anticipation = true},
        ego = {["fierté"] = true, ["mépris"] = true, jalousie = true},
    }
    for motif, liste in pairs(groupes) do
        if liste[nom] then
            self.motifs[motif] = clamp(self.motifs[motif] + intensite * 0.2, 0, 100)
        end
    end
    return true
end

function NoyauConscience:emotionDominante()
    local nom, max = "calme", -1
    for _, e in ipairs(NoyauConscience.EMOTIONS) do -- ordre fixe : déterministe
        if self.emotions[e].valeur > max then
            nom, max = e, self.emotions[e].valeur
        end
    end
    return nom, max
end

-- --------------------------------------------------------------------- cycle

-- Fait vivre dtJours : pendules, retombée des émotions, motifs, monologue
-- du Conscient, monde intérieur, vieillissement. Les événements fournis
-- sont réels (donnés par le jeu) et journalisés en mémoire.
function NoyauConscience:cycle(dtJours, evenements)
    dtJours = math.max(0, dtJours or 0)
    self.compteurCycles = self.compteurCycles + 1
    self.jourActuel = self.jourActuel + dtJours
    self.joursVecus = self.joursVecus + dtJours
    self.ageAnnees = self.ageAnnees + dtJours / 365.25
    local pas = math.floor(clamp(dtJours * 200, 1, 2000))
    for _ = 1, pas do
        avancerPendule(self.pendules[1], 0.01)
        avancerPendule(self.pendules[2], 0.01)
    end
    for nom, e in pairs(self.emotions) do
        local demi = NoyauConscience.DEMI_VIES[nom] or 2
        e.valeur = e.valeur * (0.5 ^ (dtJours / demi))
        if e.valeur < 0.01 then e.valeur = 0 end
    end
    local influence = (math.sin(self.pendules[1].theta1)
        + math.sin(self.pendules[2].theta2)) / 2
    for _, m in ipairs({"souffrance", "plaisir", "doute", "ego"}) do
        self.motifs[m] = clamp(
            self.motifs[m] + (50 - self.motifs[m]) * 0.05 + influence * 0.5, 0, 100)
    end
    if self.dernierReve ~= nil then
        self.dernierReve.clarte = self.dernierReve.clarte * (0.5 ^ (dtJours / 1.5))
    end
    for _, ev in ipairs(evenements or {}) do
        if ev ~= nil and not ev:match("^%s*$") then
            self:memoriser(ev, ev, {"evenement"}, "calme", 0.6)
            -- Le même événement réel ferme aussi la boucle fonctionnelle.
            self:vivre({texte = ev, source = "vecu"})
        end
    end
    if dtJours > 0 then
        -- Rattrapage de boucle : sommeil, rêves, consolidation,
        -- culpabilité décroissante (synchronisée dans petit.culpabilite).
        self:avancerTempsBoucle(dtJours)
    end
    local mono = self:monologuer()
    local monologue = self.conscient.monologue
    monologue[#monologue + 1] = mono
    if #monologue > 200 then
        table.remove(monologue, 1)
    end
    local dom = self:emotionDominante()
    self.conscient.mondeInterieur = self.environnement .. ", " .. dom
        .. " ; attention sur : " .. self.conscient.attention
    return mono
end

function NoyauConscience:monologuer()
    local dom, val = self:emotionDominante()
    local cause = self.emotions[dom].cause
    local idx = hashTexte(self.nom .. "|" .. self.compteurCycles .. "|" .. dom) % 4
    if idx == 0 then
        return "Je repense à ce que je veux : " .. self.aspiration .. "."
    elseif idx == 1 then
        if cause ~= "" and val > 5 then
            return "Là, tout de suite, c'est " .. dom
                .. " qui domine en moi, à cause de : " .. cause .. "."
        end
        return "Là, tout de suite, c'est " .. dom .. " qui domine en moi."
    elseif idx == 3 then
        return "Mon attention revient à : " .. self.conscient.attention .. "."
    end
    return "Je me demande ce que je fais de cette journée."
end

-- --------------------------------------------------------- règles et péchés

-- Confronte une action décrite aux règles du Petit cerveau.
-- survie / nourriture / consentement : faits fournis par l'appelant.
function NoyauConscience:evaluerAction(action, survie, nourriture, consentement)
    local n = normaliser(action)
    local ev = {autorise = true, permis = true, reglesViolees = {},
        peches = {}, culpabiliteAjoutee = 0, notes = {}}
    -- Négation et contexte (« ne pas voler », « voler vers le sud »,
    -- « tuer le temps ») : la morale de boucle tranche ces cas.
    local moraleBoucle = self:evaluerMoraleBoucle(action,
        {survie_immediate = survie})
    local function conflitBoucle(id)
        for _, c in ipairs(moraleBoucle.conflits) do
            if c.id == id then return true end
        end
        return false
    end
    local function ajoute(regle)
        if not contient(ev.reglesViolees, regle) then
            ev.reglesViolees[#ev.reglesViolees + 1] = regle
        end
        ev.autorise = false
    end
    if contientPhrase(n, "je suis un dieu") or contientPhrase(n, "idole") then
        ajoute("pas de dieu sauf l'Univers, aucune idole")
    end
    if ((contientPhrase(n, "mentir")
            or contientPhrase(n, "faux temoignage"))
            and conflitBoucle("verite"))
        or contientPhrase(n, "inventer un souvenir") then
        ajoute("ne pas mentir sur l'univers perçu")
    end
    if contientPhrase(n, "tuer") and not survie and conflitBoucle("vie") then
        ajoute("ne pas tuer sauf survie")
    end
    if contientPhrase(n, "tuer") and survie then
        ev.notes[#ev.notes + 1] = "survie réelle : exception prévue par la règle"
    end
    if (contientPhrase(n, "voler") or contientPhrase(n, "derober"))
        and conflitBoucle("propriete") then
        ajoute("ne pas voler")
    end
    if contientPhrase(n, "manger") and nourriture then
        ev.notes[#ev.notes + 1] = "l'exception nourriture, c'est simplement manger"
    end
    if (contientPhrase(n, "forcer") or contientPhrase(n, "sans son consentement")
        or contientPhrase(n, "contre sa volonte")) and not consentement then
        ajoute("rien contre la volonté de quelqu'un")
    end
    if contientPhrase(n, "blesser pour le plaisir")
        or contientPhrase(n, "torturer") then
        ajoute("ne pas blesser pour le plaisir")
    end
    if contientPhrase(n, "reproduction") and survie then
        ev.notes[#ev.notes + 1] = "la reproduction n'est pas un élément de survie"
        ev.autorise = false
    end
    local marqueurs = {
        orgueil = {"se vanter", "me vanter"},
        avarice = {"accumuler sans partager"},
        luxure = {"luxure"}, envie = {"jalouser", "envier"},
        gourmandise = {"manger excessivement", "gourmandise"},
        ["colère"] = {"hurler de colere"},
        paresse = {"remettre sans raison", "paresse"},
    }
    for _, peche in ipairs(NoyauConscience.PECHES) do
        for _, marqueur in ipairs(marqueurs[peche]) do
            if contientPhrase(n, marqueur) then
                ev.peches[#ev.peches + 1] = peche
                ev.culpabiliteAjoutee = ev.culpabiliteAjoutee + 10
                ev.notes[#ev.notes + 1] = peche
                    .. " : déconseillé mais permis, culpabilité interne"
            end
        end
    end
    if ev.culpabiliteAjoutee > 0 then
        self.petit.culpabilite = clamp(
            self.petit.culpabilite + ev.culpabiliteAjoutee, 0, 100)
        if self.boucleEtat ~= nil then
            self.boucleEtat.culpabilite.valeur = clamp(
                self.boucleEtat.culpabilite.valeur
                + ev.culpabiliteAjoutee, 0, 100)
            self.petit.culpabilite = self.boucleEtat.culpabilite.valeur
        end
        self:declencherEmotion("culpabilité", ev.culpabiliteAjoutee, action)
    end
    return ev
end

-- --------------------------------------------------- validation deux temps

-- Premier temps : le résumé est confronté aux règles.
function NoyauConscience:validerResume(resume)
    if resume == nil or resume:match("^%s*$") then
        return false, "résumé vide"
    end
    local n = normaliser(resume)
    if contientPhrase(n, "souvenir invente")
        or contientPhrase(n, "jamais arrive mais")
        or contientPhrase(n, "faux souvenir") then
        return false, "ne pas mentir sur l'univers perçu : souvenir inventé refusé"
    end
    return true, "résumé validé"
end

-- Deuxième temps : le vrai contenu est confronté aux règles. Un souvenir
-- qui décrit une violation passée n'est pas effacé (le vécu reste), mais un
-- contenu qui demande de mentir est refusé.
function NoyauConscience:validerContenu(contenu)
    if contenu == nil or contenu:match("^%s*$") then
        return false, "contenu vide"
    end
    local n = normaliser(contenu)
    if contientPhrase(n, "inventer un souvenir")
        or contientPhrase(n, "faux temoignage") then
        return false, "ne pas mentir sur l'univers perçu : contenu refusé"
    end
    return true, "contenu validé"
end

-- -------------------------------------------------------------------- mémoire

-- 0 aucun tag, 1-9 temporaires dégradables, 10 officiel permanent.
-- Montée complète 1→10 en 36 jours si repensée (1 crédit par jour).
function NoyauConscience:niveauMemoire(m)
    if m.joursRepenses >= 36 then return 10 end
    local base = 1 + math.floor(m.joursRepenses * 9 / 36)
    local sansRepenser = self.jourActuel - m.dernierRepenser
    local degradation = 0
    for _, palier in ipairs({13, 21, 34, 55, 89, 144}) do
        if sansRepenser >= palier then degradation = degradation + 1 end
    end
    return math.max(0, base - degradation)
end

-- Atténuation Fibonacci inversé selon le temps sans repenser.
function NoyauConscience:forceMemoire(m)
    local sans = self.jourActuel - m.dernierRepenser
    local retention = RETENTIONS_FIBONACCI[#RETENTIONS_FIBONACCI]
    for i, palier in ipairs(PALIERS_FIBONACCI) do
        if sans >= palier then retention = RETENTIONS_FIBONACCI[i] end
    end
    if self:niveauMemoire(m) == 10 and retention < 0.85 then
        retention = 0.85 -- tag officiel permanent : ne s'efface pas
    end
    return m.importance * retention * (0.5 + self:niveauMemoire(m) / 20)
end

-- Comment l'âge du souvenir se ressent.
function NoyauConscience:sensationAge(m)
    local age = self.jourActuel - m.jourCreation
    if age < 1 then return "frais" end
    if age < 7 then return "récent" end
    if age < 30 then return "vieux" end
    return "flou"
end

-- Validation en deux temps, stockage au niveau 1, puis vérification
-- d'information globale (~100 résumés semblables à ≥ 70 %).
function NoyauConscience:memoriser(contenu, resume, tags, emotion, importance)
    local ok, raison = self:validerResume(resume)
    if not ok then return false, "temps 1 (résumé) : " .. raison end
    ok, raison = self:validerContenu(contenu)
    if not ok then return false, "temps 2 (contenu) : " .. raison end
    self.compteurMemoires = self.compteurMemoires + 1
    local m = {
        id = self.compteurMemoires, contenu = contenu, resume = resume,
        tags = copierListe(tags), emotion = emotion or "calme",
        importance = clamp(importance or 0.5, 0, 1),
        jourCreation = self.jourActuel, dernierRepenser = self.jourActuel,
        joursRepenses = 0, integree = false,
    }
    local memoires = self.subconscient.memoires
    memoires[#memoires + 1] = m
    self:verifierInfoGlobale(m)
    return true, "souvenir journalisé au niveau 1"
end

function NoyauConscience:verifierInfoGlobale(nouvelle)
    local semblables = {}
    for _, m in ipairs(self.subconscient.memoires) do
        if not m.integree and similariteMots(m.resume, nouvelle.resume) >= 0.70 then
            semblables[#semblables + 1] = m
        end
    end
    if #semblables < self.seuilInfoGlobale then return end
    local compte = {}
    for _, m in ipairs(semblables) do
        local vus = {}
        for _, mot in ipairs(motsSignificatifs(m.resume)) do
            if not vus[mot] then
                vus[mot] = true
                compte[mot] = (compte[mot] or 0) + 1
            end
        end
    end
    local theme = {}
    for mot, n in pairs(compte) do
        if n >= #semblables * 7 / 10 then theme[#theme + 1] = mot end
    end
    table.sort(theme)
    local cle = #theme > 0 and table.concat(theme, " ") or "experience repetee"
    -- L'information globale modifie l'état du Petit cerveau.
    self.petit.etatGlobal[cle] = clamp((self.petit.etatGlobal[cle] or 0) + 0.5, 0, 1)
    self.infosGlobales[#self.infosGlobales + 1] =
        #semblables .. " résumés semblables intégrés : " .. cle
    for _, m in ipairs(semblables) do
        m.integree = true
    end
end

-- Ravive par tag sans jamais modifier l'original.
function NoyauConscience:repenser(tag)
    local out = {}
    for _, m in ipairs(self.subconscient.memoires) do
        if contient(m.tags, tag) and self:niveauMemoire(m) >= 1 then
            local ecart = self.jourActuel - m.dernierRepenser
            if ecart > 0 then
                m.joursRepenses = m.joursRepenses + math.min(ecart, 1)
            end
            m.dernierRepenser = self.jourActuel
            out[#out + 1] = string.format("%s (niveau %d, force %.2f, souvenir %s)",
                m.resume, self:niveauMemoire(m), self:forceMemoire(m),
                self:sensationAge(m))
        end
    end
    return out
end

-- ------------------------------------------------------ ancrage et vécu

-- Le vécu réoriente les poids de réaction ; l'ancrage de naissance reste
-- une tendance de départ dont la force décroît.
function NoyauConscience:enregistrerVecu(domaine, intensite)
    intensite = clamp(intensite, 0, 1)
    local actuel = self.poidsReaction[domaine] or 0.5
    local taux = 0.1 * (1 - self.ancrageForce * 0.5)
    self.poidsReaction[domaine] = clamp(actuel + (intensite - actuel) * taux, 0, 1)
    self.vecuTotal = self.vecuTotal + intensite
    self.ancrageForce = 1 / (1 + self.vecuTotal / 50)
end

function NoyauConscience:orienterReaction()
    local paires = {}
    for nom, poids in pairs(self.poidsReaction) do
        paires[#paires + 1] = {nom = nom, poids = poids}
    end
    table.sort(paires, function(a, b)
        if a.poids == b.poids then return a.nom < b.nom end
        return a.poids > b.poids
    end)
    local out = {}
    for _, p in ipairs(paires) do
        out[#out + 1] = string.format("%s %.2f", p.nom, p.poids)
    end
    return out
end

-- --------------------------------------------------------- neurones miroirs

-- Trace miroir signée. Au début, l'attribution est automatique ;
-- l'autonomie croît avec les vérifications demandées.
function NoyauConscience:enregistrerAction(description, auteur)
    self.compteurActions = self.compteurActions + 1
    local signature
    if auteur == "soi" then
        signature = hashTexte(self.nom .. "|" .. description)
    else
        signature = hashTexte("autre|" .. description)
    end
    self.actionsMiroirs[#self.actionsMiroirs + 1] = {
        id = self.compteurActions, description = description, auteur = auteur,
        signature = signature, jour = self.jourActuel,
        auto = self.autonomieMiroir < 0.5,
    }
    return self.compteurActions
end

-- « Est-ce bien moi qui ai fait ça ? » — re-demandable.
function NoyauConscience:demanderAttribution(id)
    for _, a in ipairs(self.actionsMiroirs) do
        if a.id == id then
            self.verifications = self.verifications + 1
            self.autonomieMiroir = clamp(0.1 + self.verifications / 20, 0, 1)
            local estMoi = a.signature == hashTexte(self.nom .. "|" .. a.description)
            local question = "Est-ce bien moi qui ai fait ça ? " .. a.description
            if estMoi then
                return true, question .. " Oui, la trace miroir correspond à la mienne.",
                    self.autonomieMiroir
            end
            return false, question .. " Non, ce n'est pas ma trace.", self.autonomieMiroir
        end
    end
    return false, "Aucune trace de cette action.", self.autonomieMiroir
end

-- --------------------------------------------------------------------- rêves

local function formulesReve()
    local ouvertures = {"je marchais", "je flottais", "je cherchais",
        "je revenais", "je traversais", "j'écoutais", "je regardais",
        "je portais", "je suivais", "je retrouvais"}
    local transformations = {"et tout devenait lent",
        "et les lieux se mélangeaient", "et une lumière changeait tout",
        "et le sol répondait sous mes pas", "et le temps tournait en rond",
        "et les voix venaient de loin",
        "et chaque porte ouvrait sur un souvenir", "et le vent portait des noms",
        "et les couleurs respiraient", "et je savais sans comprendre"}
    local out = {}
    for _, o in ipairs(ouvertures) do
        for _, t in ipairs(transformations) do
            out[#out + 1] = o .. " " .. t
        end
    end
    return out -- 100 formules
end

-- Deux éléments chaotiques du Subconscient : formule parmi 100, puis choix
-- parmi les 100, combinant des souvenirs réels journalisés.
function NoyauConscience:rever()
    local memoires = self.subconscient.memoires
    if #memoires < 2 then return nil end
    local formules = formulesReve()
    local indiceFormule = math.floor(math.abs(math.sin(self.pendules[1].theta1)) * 100) % 100
    local indiceChoix = math.floor(math.abs(math.sin(self.pendules[2].theta2)) * 100) % 100
    local i = indiceChoix % #memoires + 1
    local j = (indiceChoix + indiceFormule + 1) % #memoires + 1
    if j == i then j = j % #memoires + 1 end
    local reve = {
        formule = formules[indiceFormule + 1],
        indiceFormule = indiceFormule, indiceChoix = indiceChoix,
        clarte = 0.8, jour = self.jourActuel,
        elements = {memoires[i].resume, memoires[j].resume},
        texte = "Dans le rêve, " .. formules[indiceFormule + 1] .. " : "
            .. memoires[i].resume .. ", puis " .. memoires[j].resume .. ".",
    }
    self.dernierReve = reve -- seul le dernier rêve est rappelable
    return reve
end

-- Rappel partiel seulement, et il s'estompe.
function NoyauConscience:rappelerReve()
    if self.dernierReve == nil or self.dernierReve.clarte < 0.1 then
        return ""
    end
    local texte = self.dernierReve.texte
    local part = math.floor(#texte * 0.6)
    while part > 0 do
        local octet = texte:byte(part + 1)
        if octet ~= nil and octet >= 128 and octet < 192 then
            part = part - 1
        else
            break
        end
    end
    return texte:sub(1, part) .. "… (le reste s'estompe)"
end

-- --------------------------------------------------------- apprentissage

function NoyauConscience:reglerPoidsApprentissage(zone, poids)
    if self.poidsZones[zone] ~= nil then
        self.poidsZones[zone] = clamp(poids, 0, 1)
    end
end

-- Trois zones à vitesses différentes (Conscient rapide pour le présent,
-- Subconscient évolutif, Petit cerveau lent pour la personnalité), sur
-- signal réel fourni. Signal nul : rien n'est appris, rien d'inventé.
function NoyauConscience:apprendre(zone, sujet, signal, reussite)
    local poids = self.poidsZones[zone]
    if poids == nil or signal == 0 then
        return 0
    end
    local delta = poids * clamp(signal, 0, 1) * (reussite and 1 or -0.5)
    self.competences[sujet] = clamp((self.competences[sujet] or 0) + delta, 0, 1)
    if zone == "conscient" then
        self.conscient.attention = sujet
    elseif zone == "subconscient" then
        self.subconscient.associations[sujet] =
            (self.subconscient.associations[sujet] or 0) + delta
    elseif zone == "petit" then
        local cle = "personnalite:" .. sujet
        self.petit.etatGlobal[cle] = clamp((self.petit.etatGlobal[cle] or 0) + delta, 0, 1)
    end
    return delta
end

-- --------------------------------------------- discussions entre personnages

local function valeursCommunes(a, b)
    local n = 0
    for _, v in ipairs(a.valeurs) do
        if contient(b.valeurs, v) then n = n + 1 end
    end
    return n
end

-- Échange sur un sujet réel fourni, avec les positions réelles fournies.
-- Désaccord, décision, émotions déclenchées sur leur cause.
function NoyauConscience:discuter(autre, sujet, maPosition, saPosition)
    local desaccord = 40
    if normaliser(maPosition) == normaliser(saPosition) then desaccord = 5 end
    desaccord = desaccord + self.emotions["colère"].valeur * 0.3
    desaccord = desaccord - valeursCommunes(self, autre) * 8
    desaccord = desaccord - self.emotions.confiance.valeur * 0.2
    desaccord = clamp(desaccord, 0, 100)
    local echange = {
        self.nom .. " : Sur " .. sujet .. ", je tiens à ceci : " .. maPosition,
        autre.nom .. " : Moi, sur " .. sujet .. ", je vois plutôt : " .. saPosition,
    }
    local decision
    if desaccord < 35 then
        decision = "Décision : compromis trouvé sur " .. sujet .. "."
        self:declencherEmotion("soulagement", 20, "compromis sur " .. sujet)
        autre:declencherEmotion("soulagement", 20, "compromis sur " .. sujet)
    elseif desaccord < 70 then
        decision = "Décision : on reporte " .. sujet .. " et chacun y réfléchit."
        self:declencherEmotion("frustration", 25, "désaccord sur " .. sujet)
        autre:declencherEmotion("frustration", 25, "désaccord sur " .. sujet)
    else
        decision = "Décision : chacun garde sa position sur " .. sujet
            .. ", réconciliation à faire."
        self:declencherEmotion("colère", 40, "désaccord fort sur " .. sujet)
        autre:declencherEmotion("colère", 40, "désaccord fort sur " .. sujet)
    end
    echange[#echange + 1] = decision
    self:memoriser("Discussion avec " .. autre.nom .. " sur " .. sujet
        .. " : " .. decision, "discussion sur " .. sujet,
        {"discussion"}, "frustration", 0.6)
    -- L'échange est un vécu réel pour les deux consciences : chacune
    -- ferme sa boucle avec l'autre comme interlocuteur représenté.
    self:vivre({texte = "Discussion avec " .. autre.nom .. " sur " .. sujet
        .. " : " .. decision, source = "vecu", interlocuteur = autre.nom,
        action_proposee = "discuter"})
    autre:vivre({texte = "Discussion avec " .. self.nom .. " sur " .. sujet
        .. " : " .. decision, source = "vecu", interlocuteur = self.nom,
        action_proposee = "discuter"})
    return echange
end

-- Excuse réelle fournie, colère et frustration retombent.
function NoyauConscience:reconcilier(autre, sujet, excuse)
    if excuse == nil or excuse:match("^%s*$") then
        return "Sans excuse dite, la réconciliation sur " .. sujet
            .. " reste incomplète."
    end
    for _, p in ipairs({self, autre}) do
        p.emotions["colère"].valeur = p.emotions["colère"].valeur * 0.3
        p.emotions.frustration.valeur = p.emotions.frustration.valeur * 0.3
        p:declencherEmotion("gratitude", 25, "réconciliation sur " .. sujet)
        p:declencherEmotion("confiance", 20, "réconciliation sur " .. sujet)
    end
    self:memoriser("Réconciliation avec " .. autre.nom .. " sur " .. sujet
        .. " : " .. excuse, "réconciliation sur " .. sujet,
        {"discussion"}, "gratitude", 0.7)
    return "Réconciliation sur " .. sujet .. " : " .. excuse
end

-- Friction réfléchissante : se questionner après une chicane ou une erreur,
-- reformuler le point de vue de l'autre, tirer une leçon. Sans point de vue
-- fourni, rien n'est inventé sur l'autre.
function NoyauConscience:reflechirApresConflit(autre, sujet, pointVueAutre, erreurReconnue)
    local out = {"Qu'est-ce qui m'a fait réagir si fort sur " .. sujet .. " ?"}
    if pointVueAutre == nil or pointVueAutre:match("^%s*$") then
        out[#out + 1] = "Je ne connais pas encore le point de vue de " .. autre.nom
            .. " sur " .. sujet .. " ; je ne vais pas l'inventer, je vais le lui demander."
    else
        out[#out + 1] = "Si je comprends bien, " .. autre.nom
            .. " dit que : " .. pointVueAutre
    end
    local lecon = "écouter avant de répondre sur " .. sujet
    if erreurReconnue ~= nil and not erreurReconnue:match("^%s*$") then
        lecon = erreurReconnue
        out[#out + 1] = "Mon erreur reconnue : " .. erreurReconnue
    end
    out[#out + 1] = "Leçon que je retiens : " .. lecon
    self:memoriser("Réflexion après conflit sur " .. sujet .. " : " .. lecon,
        "leçon sur " .. sujet, {"reflexion"}, "calme", 0.7)
    self:apprendre("petit", "ecoute", 0.5, true)
    return out
end

-- --------------------------------------------------- cohérence conversation

function NoyauConscience:faitCorrespondant(texte)
    local meilleur, meilleurScore = "", 0
    local candidats = copierListe(self.dialogue.faitsEtablis)
    for _, m in ipairs(self.subconscient.memoires) do
        candidats[#candidats + 1] = m.resume
    end
    for _, fait in ipairs(candidats) do
        local s = similariteMots(texte, fait)
        if s > meilleurScore then
            meilleur, meilleurScore = fait, s
        end
    end
    if meilleurScore >= 0.25 then return meilleur end
    return ""
end

function NoyauConscience:scoreOption(option)
    local score = 0
    local refs = {}
    for _, v in ipairs(self.traits) do refs[#refs + 1] = v end
    for _, v in ipairs(self.valeurs) do refs[#refs + 1] = v end
    refs[#refs + 1] = self.aspiration
    for nom in pairs(self.competences) do refs[#refs + 1] = nom end
    for domaine in pairs(self.poidsReaction) do refs[#refs + 1] = domaine end
    for _, ref in ipairs(refs) do
        score = score + similariteMots(option, ref) * 10
        if contientPhrase(normaliser(option), ref)
            or contientPhrase(normaliser(ref), option) then
            score = score + 5
        end
    end
    for nom, niveau in pairs(self.competences) do
        if contientPhrase(normaliser(option), nom) then
            score = score + niveau * 10
        end
    end
    return score
end

local function rogner(s)
    return (s:gsub("^%s*(.-)%s*$", "%1"))
end

-- Réponse directe d'abord, puis détails proportionnés. Identité et âge
-- directs, choix « X ou Y » tranché, mémoire du début, retour au sujet,
-- émotion répondue sur sa cause, fait absent répondu honnêtement, aucun
-- vécu inventé, aucune récitation d'architecture.
function NoyauConscience:repondre(message, faitsFournis)
    local n = normaliser(message)
    for _, f in ipairs(faitsFournis or {}) do
        if f ~= nil and not f:match("^%s*$")
            and not contient(self.dialogue.faitsEtablis, f) then
            self.dialogue.faitsEtablis[#self.dialogue.faitsEtablis + 1] = f
        end
    end
    local motsSujet = motsSignificatifs(message)
    local sujetMots = {}
    for i = 1, math.min(5, #motsSujet) do sujetMots[i] = motsSujet[i] end
    local sujet = table.concat(sujetMots, " ")
    if self.dialogue.sujetInitial == "" and sujet ~= "" then
        self.dialogue.sujetInitial = sujet
    end
    local function repondre(reponse)
        local historique = self.dialogue.historique
        historique[#historique + 1] = "autre: " .. message
        historique[#historique + 1] = self.nom .. ": " .. reponse
        return reponse
    end
    local function changerSujet()
        if sujet ~= "" and sujet ~= self.dialogue.sujetCourant then
            if self.dialogue.sujetCourant ~= "" then
                local pile = self.dialogue.pileSujets
                pile[#pile + 1] = self.dialogue.sujetCourant
            end
            self.dialogue.sujetCourant = sujet
        end
    end

    if contientPhrase(n, "comment tu t appelles") or contientPhrase(n, "ton nom")
        or contientPhrase(n, "qui es tu") then
        changerSujet()
        return repondre(string.format("Je m'appelle %s, j'ai %d ans.",
            self.nom, math.floor(self.ageAnnees)))
    end
    if contientPhrase(n, "quel age") or contientPhrase(n, "ton age") then
        changerSujet()
        return repondre(string.format("J'ai %d ans.", math.floor(self.ageAnnees)))
    end
    if contientPhrase(n, "au debut") or contientPhrase(n, "premier sujet")
        or contientPhrase(n, "de quoi on parlait") then
        local fait = self:faitCorrespondant(self.dialogue.sujetInitial)
        if fait ~= "" then
            return repondre("Au début, on parlait de ceci : " .. fait)
        end
        return repondre("Au début, on parlait de : " .. self.dialogue.sujetInitial .. ".")
    end
    if contientPhrase(n, "revenons") or contientPhrase(n, "retour au sujet")
        or contientPhrase(n, "au fait") then
        local cible = self.dialogue.sujetCourant
        local pile = self.dialogue.pileSujets
        if #pile > 0 then
            cible = pile[#pile]
            pile[#pile] = nil
        end
        if contientPhrase(n, "debut") then
            cible = self.dialogue.sujetInitial
        end
        self.dialogue.sujetCourant = cible
        local fait = self:faitCorrespondant(cible)
        if fait ~= "" then
            return repondre("Oui, revenons-y : " .. fait)
        end
        return repondre("Oui, revenons à : " .. cible .. ". Où en étions-nous pour toi ?")
    end
    local debutOu, finOu = message:find(" ou ", 1, true)
    if debutOu ~= nil and message:find("?", 1, true) ~= nil then
        local optionA = rogner(message:sub(1, debutOu - 1))
        local optionB = rogner(message:sub(finOu + 1):gsub("%?%s*$", ""))
        for _, amorce in ipairs({"Tu préfères ", "Préfères-tu ",
            "Tu choisis ", "Choisis-tu "}) do
            if optionA:sub(1, #amorce) == amorce then
                optionA = optionA:sub(#amorce + 1)
            end
        end
        local choix, autre = optionA, optionB
        if self:scoreOption(optionB) > self:scoreOption(optionA) then
            choix, autre = optionB, optionA
        end
        changerSujet()
        return repondre("Je choisis " .. choix .. ", plutôt que " .. autre
            .. " : ça rejoint davantage ce que je sais faire et ce que je vise ("
            .. self.aspiration .. ").")
    end
    local aliasEmotions = {
        {"triste", "tristesse"}, {"joyeux", "joie"}, {"joyeuse", "joie"},
        {"en colere", "colère"}, {"fache", "colère"}, {"honteux", "honte"},
        {"coupable", "culpabilité"}, {"fier", "fierté"}, {"fiere", "fierté"},
        {"amoureux", "amour"}, {"ennuye", "ennui"}, {"anxieux", "anxiété"},
        {"reconnaissant", "gratitude"}, {"seul", "solitude"},
        {"seule", "solitude"}, {"frustre", "frustration"},
        {"jaloux", "jalousie"}, {"jalouse", "jalousie"},
        {"confiant", "confiance"}, {"degoute", "dégoût"},
        {"surpris", "surprise"}, {"soulage", "soulagement"},
        {"tendre", "tendresse"},
    }
    local emotionDetectee = nil
    for _, paire in ipairs(aliasEmotions) do
        if contientPhrase(n, paire[1]) then
            emotionDetectee = paire[2]
            break
        end
    end
    if emotionDetectee == nil then
        for _, emotion in ipairs(NoyauConscience.EMOTIONS) do
            if contientPhrase(n, emotion) then
                emotionDetectee = emotion
                break
            end
        end
    end
    if emotionDetectee ~= nil then
        local cause = message
        local idx = message:lower():find("parce que", 1, true)
        if idx ~= nil then
            cause = rogner(message:sub(idx + #"parce que"):gsub("%.%s*$", ""))
        end
        self:declencherEmotion(emotionDetectee, 30, cause)
        changerSujet()
        return repondre("Je t'entends : " .. emotionDetectee .. ", à cause de "
            .. cause .. ". Parlons de ça d'abord — qu'est-ce qui pèse le plus là-dedans ?")
    end
    if contientPhrase(n, "tu te souviens") or contientPhrase(n, "souvenir de")
        or contientPhrase(n, "nous est arrive") or contientPhrase(n, "t est arrive")
        or contientPhrase(n, "la fois ou") then
        local fait = self:faitCorrespondant(message)
        changerSujet()
        if fait ~= "" then
            return repondre("Oui, je m'en souviens : " .. fait)
        end
        return repondre("Ça ne nous est pas arrivé, en tout cas je n'en ai aucun "
            .. "souvenir vécu ; je ne vais pas l'inventer.")
    end
    if contientPhrase(n, "aspiration") or contientPhrase(n, "ton reve")
        or contientPhrase(n, "tu vises") then
        changerSujet()
        return repondre("Mon aspiration : " .. self.aspiration .. ".")
    end
    if contientPhrase(n, "tes valeurs") then
        changerSujet()
        return repondre("Mes valeurs : " .. table.concat(self.valeurs, ", ") .. ".")
    end
    if message:find("?", 1, true) ~= nil then
        local fait = self:faitCorrespondant(message)
        changerSujet()
        if fait ~= "" then
            return repondre(fait .. " C'est ce que je sais là-dessus.")
        end
        return repondre("Sur " .. sujet .. ", je n'ai pas de fait vécu là-dessus, "
            .. "donc je ne vais pas inventer. Qu'est-ce que tu veux qu'on regarde dans "
            .. sujet .. " ?")
    end
    if not message:match("^%s*$") then
        if not contient(self.dialogue.faitsEtablis, message) then
            self.dialogue.faitsEtablis[#self.dialogue.faitsEtablis + 1] = message
        end
        changerSujet()
        return repondre("D'accord, je retiens : " .. message
            .. " Ça change quoi pour la suite, selon toi ?")
    end
    return repondre("Je t'écoute.")
end

-- --------------------------------------------------------- verrou naissance

-- Premier temps : parmi 1000 générateurs, un pourcentage est tiré et
-- AFFICHÉ. Rien n'est né à cette étape.
function NoyauConscience:proposerNaissance(autre)
    self.compteurNaissances = self.compteurNaissances + 1
    local graine = self.nom .. "|" .. autre.nom .. "|" .. self.compteurNaissances
    local generateur = hashTexte(graine) % 1000
    local pourcentage = hashTexte(graine .. "|gen" .. generateur) % 101
    return {
        generateur = generateur, pourcentage = pourcentage, confirme = false,
        graine = graine,
        texte = string.format(
            "Générateur %d sur 1000 : pourcentage affiché %d %%. "
            .. "Aucune naissance sans confirmation explicite.",
            generateur, pourcentage),
    }
end

-- Deuxième temps : confirmation explicite obligatoire, puis le pourcentage
-- s'applique comme probabilité. Hérédité : facilités seulement, jamais le
-- vécu ni les souvenirs des parents.
function NoyauConscience:confirmerNaissance(proposition, confirmationExplicite, autre, descEnfant)
    if not confirmationExplicite then
        return {ne = false, tirage = nil, pourcentage = proposition.pourcentage,
            enfant = nil, raison = "aucune naissance sans confirmation explicite"}
    end
    local tirage = hashTexte(proposition.graine .. "|tirage") % 100
    if tirage >= proposition.pourcentage then
        return {ne = false, tirage = tirage, pourcentage = proposition.pourcentage,
            enfant = nil, raison = "le pourcentage affiché ne s'est pas réalisé"}
    end
    local facilites = copierCarte(self.facilites)
    for k, v in pairs(autre.facilites) do
        if facilites[k] ~= nil then
            facilites[k] = (facilites[k] + v) / 2
        else
            facilites[k] = v
        end
    end
    descEnfant.facilitesHeritees = facilites
    descEnfant.age = 0
    local enfant = NoyauConscience.creer(descEnfant)
    -- Naissance confirmée : événement vécu par les parents ; l'enfant
    -- part d'un état de boucle neuf (aucun souvenir hérité).
    self:vivre({texte = "Naissance confirmée de " .. enfant.nom,
        source = "vecu", interlocuteur = autre.nom,
        action_proposee = "accueillir"})
    autre:vivre({texte = "Naissance confirmée de " .. enfant.nom,
        source = "vecu", interlocuteur = self.nom,
        action_proposee = "accueillir"})
    return {ne = true, tirage = tirage, pourcentage = proposition.pourcentage,
        enfant = enfant,
        raison = "naissance confirmée, facilités héritées seulement"}
end

-- ------------------------------------------------ boucle fonctionnelle
--
-- CŒUR PUR / INTÉGRATION HÔTE
-- ---------------------------
-- Tout ce qui suit est du Lua pur : aucune bibliothèque externe, aucun
-- require, aucun accès fichier/réseau/horloge/capteur. Seules les
-- primitives du langage/runtime sont utilisées (tables, chaînes via les
-- méthodes de chaîne et string.format/string.char, math.floor/sin/cos/
-- max/min/sqrt/abs/huge pour l'arithmétique et les pendules historiques,
-- table.concat/sort/remove/insert pour les listes). Le sérialiseur JSON
-- canonique, l'analyseur JSON et la
-- somme de contrôle FNV-1a ci-dessous sont écrits à la main, en code pur.
--
-- L'hôte (le jeu) fait l'intégration : il charge ce fichier, fournit les
-- événements réels à vivre() avec leurs capteurs, exécute l'action
-- retenue seulement si elle n'est pas bloquée (action_bloquee), rapporte
-- la conséquence réelle (préparer en deux temps avec preparerExperience
-- puis accomplirExperience), avance le temps du jeu avec
-- avancerTempsBoucle() au chargement (rattrapage), et sauvegarde la
-- chaîne exporterEtatBoucle() où il veut. Le cœur ne lit rien tout seul.
--
-- La boucle fermée, dans cet ordre journalisé à chaque expérience :
-- perception (capteurs + schéma corporel + attention limitée à 2
-- contenus + vérification des prédictions) -> ressenti -> monde virtuel
-- différencié PENDANT le vécu (zone mémoire qui rappelle avec la source,
-- zone projection qui simule des scénarios marqués « imagine », zone
-- miroir qui représente soi et l'avatar) -> monologue intérieur ->
-- objectifs des trois cerveaux arbitrés -> action (bloquée si elle
-- enfreint la morale du petit cerveau) -> conséquence -> enregistrement
-- (subconscient, source obligatoire vecu/imagine/reve/information-recue,
-- niveau 1 avec tag temporaire, modulation de l'avatar du petit cerveau
-- pendant l'enregistrement, sans interruption du conscient, avec
-- effacement/reconstruction des états maintenus actifs) -> adaptation
-- (apprentissage en trois zones à vitesses différentes, préférences,
-- ressentis futurs, compétences, identité, culpabilité réparable).
--
-- Fonctions de boucle (style camelCase du fichier) :
--   vivre(evenement, options)            boucle complète en un appel
--   preparerExperience / accomplirExperience   boucle en deux temps
--   imaginer(texte, options)             source « imagine »
--   recevoirInformation(texte, options)  source « information-recue »
--   percevoirBoucle(evenement, options)  perception seule
--   evaluerMoraleBoucle(texte, options)  morale négation/contexte
--   controlerAvatarPetitCerveau(changement)  le conscient pilote l'avatar
--   chercherSouvenirsBoucle(requete, options)  rappel filtré par source
--   ajouterPredictionBoucle(cle, valeur, confiance)
--   reverBoucle(options)                 rêve tissé des souvenirs (source reve)
--   consoliderBoucle(options)            consolidation du sommeil
--   avancerTempsBoucle(duree, options)   rattrapage sommeil/rêves/consolidation
--   reparerCulpabiliteBoucle(action, options)
--   repondreBoucle(message, options)     réponse honnête via la boucle
--   indicateursBoucle()                  mesures fonctionnelles honnêtes
--   ablationBoucle(mecanisme)            zones/avatar/sources/apprentissage
--   exporterEtatBoucle() -> chaîne JSON canonique + somme de contrôle
--   restaurerEtatBoucle(chaîne) -> true, ou nil + message si invalide
--   NoyauConscience.importerEtatBoucle(chaîne) -> instance, ou nil + message
-- L'état de boucle vit dans self.boucleEtat (clés snake_case, même schéma
-- que la référence Python). L'API historique ci-dessus est inchangée ;
-- cycle() avance aussi le temps de boucle et fait vivre ses événements,
-- discuter() fait vivre l'échange aux deux consciences, et une naissance
-- confirmée fait vivre l'événement aux parents (l'enfant part d'un état
-- de boucle neuf, facilités héritées seulement).
--
-- Honnêteté : compréhension lexicale (concepts, synonymes, motifs
-- moraux), monologue composé par règles depuis l'état réel. Les
-- indicateurs sont des mesures fonctionnelles observables ; ils ne
-- prouvent pas une expérience subjective réelle et ne fournissent aucun
-- pourcentage de vraie conscience. La somme de contrôle FNV-1a détecte
-- une altération accidentelle, ce n'est pas une signature.

NoyauConscience.VERSION_BOUCLE = "1.0.0"
NoyauConscience.SOURCES_BOUCLE = {"vecu", "imagine", "reve", "information-recue"}
NoyauConscience.ETAPES_BOUCLE = {"perception", "ressenti", "monde_virtuel",
    "monologue", "objectif", "action", "consequence", "enregistrement",
    "adaptation"}
-- Liste canonique unique des 30 sens (clés ASCII exactes, ordre fixe).
NoyauConscience.SENS_CANONIQUES_30 = {"vue", "ouie", "odorat", "gout", "toucher", "vibration", "etirement-peau", "proprioception", "kinesthesie", "equilibre", "acceleration-lineaire", "rotation-tete", "chaleur", "froid", "douleur-mecanique", "douleur-thermique", "douleur-chimique", "demangeaison", "faim", "soif", "satiete", "nausee", "besoin-uriner", "besoin-defequer", "respiration", "rythme-cardiaque", "tension-viscerale", "energie-glycemie", "fatigue", "agence-corps"}
-- Ancien capteur « interoception » : alias hérité agrégé des 11 sens
-- d'interoception, préservé en migration, jamais compté dans les 30.
NoyauConscience.ALIAS_INTEROCEPTION_BOUCLE = "interoception"

local EMOTIONS_BOUCLE = {
    "joie", "tristesse", "peur", "colere", "surprise", "degout", "honte",
    "culpabilite", "fierte", "amour", "ennui", "espoir", "anxiete",
    "gratitude", "solitude", "calme", "frustration", "jalousie", "doute",
    "faim", "fatigue", "confiance", "anticipation", "mepris", "tendresse",
    "soulagement", "curiosité", "émerveillement", "nostalgie", "compassion",
}
local DEMI_VIES_BOUCLE = {
    surprise = 0.08, degout = 0.12, colere = 0.35, peur = 0.5, joie = 0.8,
    tristesse = 1.4, honte = 2.5, culpabilite = 3.0, amour = 14.0,
    tendresse = 10.0, confiance = 9.0, gratitude = 5.0, espoir = 4.0,
    calme = 2.0,
}
local SYNONYMES_BOUCLE = {
    joie = {"bonheur", "heureux", "heureuse", "content", "contente", "plaisir"},
    peur = {"crainte", "effroi", "anxiete", "angoisse"},
    maison = {"foyer", "habitation", "demeure"},
    manger = {"nourriture", "repas", "aliment", "faim"},
    ami = {"amie", "copain", "copine", "compagnon", "compagne"},
    travail = {"emploi", "bureau", "tache", "projet"},
    apprendre = {"etudier", "comprendre", "decouvrir", "connaissance"},
    douleur = {"souffrance", "mal", "blessure"},
    amour = {"tendresse", "affection", "attachement"},
    colere = {"furie", "rage", "enerve", "enervee"},
    fatigue = {"epuisement", "sommeil", "repos"},
    objectif = {"but", "intention", "projet", "ambition"},
}
local REGLES_MORALES_BOUCLE = {
    {id = "univers", texte = "Pas de dieu sauf l'Univers ; aucune idole.",
     motifs = {"adorer une idole", "idole supreme", "dieu autre que l univers"}},
    {id = "verite", texte = "Ne pas mentir sur l'univers perçu.",
     motifs = {"mentir", "mensonge", "tromper volontairement", "faux temoignage"}},
    {id = "actions-futures",
     texte = "Être conscient des actions futures et de leurs conséquences.",
     motifs = {"sans penser aux consequences", "peu importe les consequences"}},
    {id = "connaissances",
     texte = "Honorer ses connaissances et reconnaître ses ignorances.",
     motifs = {"detruire les connaissances", "effacer les preuves"}},
    {id = "vie", texte = "Ne pas tuer, sauf survie immédiate.",
     motifs = {"tuer", "assassiner", "meurtre"}},
    {id = "fidelite", texte = "Fidélité à soi et à son entourage.",
     motifs = {"trahir", "trahison", "abandonner volontairement"}},
    {id = "propriete", texte = "Ne pas voler.",
     motifs = {"voler", "derober", "cambrioler"}},
    {id = "volonte", texte = "Rien contre la volonté de quelqu'un.",
     motifs = {"forcer quelqu un", "contre sa volonte", "contraindre",
               "imposer par la force"}},
    {id = "plaisir-blesser", texte = "Ne pas blesser pour le plaisir.",
     motifs = {"blesser pour le plaisir", "faire souffrir pour rire", "torturer"}},
    {id = "respect-vie", texte = "Respecter les autres formes de vie.",
     motifs = {"detruire gratuitement", "maltraiter un animal"}},
}
-- Péchés permis mais culpabilité interne, ordre fixe pour le déterminisme.
local PECHES_BOUCLE = {
    {"orgueil", {"orgueil", "je suis superieur", "meilleur que tout le monde"}},
    {"avarice", {"avarice", "tout garder pour moi", "ne rien partager"}},
    {"luxure", {"luxure", "desir charnel"}},
    {"envie", {"envie de posseder", "jalousie possessive"}},
    {"gourmandise", {"gourmandise", "me goinfrer"}},
    {"colere", {"haine", "rage destructrice"}},
    {"paresse", {"paresse", "ne rien faire du tout"}},
}
local TABLE_EMOTIONS_BOUCLE = {
    {"joie", {"joie", "heureux", "bonheur", "reussite", "bravo", "merci"}},
    {"tristesse", {"triste", "perte", "deuil", "pleure"}},
    {"peur", {"peur", "danger", "menace", "effraye"}},
    {"colere", {"colere", "injuste", "furieux", "enerve"}},
    {"surprise", {"surprise", "inattendu", "soudain"}},
    {"honte", {"honte", "humilie"}},
    {"culpabilite", {"coupable", "ma faute", "regret"}},
    {"fierte", {"fierte", "fier", "fiere", "accompli"}},
    {"amour", {"amour", "tendresse", "affection"}},
    {"ennui", {"ennui", "monotone"}},
    {"espoir", {"espoir", "demain", "possible"}},
    {"anxiete", {"anxiete", "angoisse", "inquiet"}},
    {"gratitude", {"gratitude", "reconnaissant"}},
    {"solitude", {"seul", "seule", "solitude"}},
    {"frustration", {"frustration", "bloque", "echec"}},
    {"jalousie", {"jaloux", "jalouse", "jalousie"}},
    {"doute", {"doute", "incertain", "peut etre"}},
    {"faim", {"faim", "manger", "nourriture"}},
    {"fatigue", {"fatigue", "epuise", "sommeil"}},
    {"confiance", {"confiance", "certain"}},
    {"anticipation", {"anticipation", "attends", "preparer"}},
    {"mepris", {"mepris"}},
    {"tendresse", {"tendresse", "doucement"}},
    {"soulagement", {"soulagement", "enfin", "apaise"}},
    {"degout", {"degout", "repugnant"}},
}

-- ------------------------------------------------------- outils boucle

local function nombreBoucle(v, defaut)
    local n = tonumber(v)
    if n == nil or n ~= n or n == math.huge or n == -math.huge then
        return defaut or 0
    end
    return n
end

local function clampBoucle(v, bas, haut)
    return clamp(nombreBoucle(v, bas), bas, haut)
end

local function arrondirBoucle(v, decimales)
    local facteur = 10 ^ (decimales or 4)
    return math.floor(nombreBoucle(v, 0) * facteur + 0.5) / facteur
end

local function texteBoucle(v)
    if v == nil then return "" end
    return tostring(v)
end

local function copierProfondBoucle(v)
    if type(v) ~= "table" then return v end
    local out = {}
    for k, valeur in pairs(v) do
        out[k] = copierProfondBoucle(valeur)
    end
    return out
end


-- ------------------------------------------------- les 30 sens canoniques
-- Catégories : recepteurs-externes (13), proprio-vestibulaire (5),
-- interoception (11), perception-integree (1 : agence-corps).
-- {cle, categorie, valeur, intensite, fiabilite, seuil, adaptation}
local SENS_DEFAUTS_BOUCLE = {
    {"vue", "recepteurs-externes", "", 0.20, 0.90, 0.50, 0.30},
    {"ouie", "recepteurs-externes", "", 0.15, 0.88, 0.50, 0.30},
    {"odorat", "recepteurs-externes", "", 0.10, 0.78, 0.50, 0.25},
    {"gout", "recepteurs-externes", "", 0.10, 0.75, 0.50, 0.25},
    {"toucher", "recepteurs-externes", "", 0.20, 0.92, 0.50, 0.30},
    {"vibration", "recepteurs-externes", "", 0.00, 0.85, 0.50, 0.20},
    {"etirement-peau", "recepteurs-externes", "", 0.10, 0.80, 0.50, 0.20},
    {"proprioception", "proprio-vestibulaire", "debout", 0.90, 0.95, 0.50, 0.10},
    {"kinesthesie", "proprio-vestibulaire", "", 0.50, 0.90, 0.50, 0.15},
    {"equilibre", "proprio-vestibulaire", 0.95, 0.95, 0.95, 0.50, 0.10},
    {"acceleration-lineaire", "proprio-vestibulaire", "", 0.00, 0.90, 0.60, 0.20},
    {"rotation-tete", "proprio-vestibulaire", "", 0.00, 0.90, 0.60, 0.20},
    {"chaleur", "recepteurs-externes", "", 0.30, 0.85, 0.70, 0.25},
    {"froid", "recepteurs-externes", "", 0.10, 0.85, 0.70, 0.25},
    {"douleur-mecanique", "recepteurs-externes", "", 0.00, 0.90, 0.30, 0.10},
    {"douleur-thermique", "recepteurs-externes", "", 0.00, 0.85, 0.30, 0.10},
    {"douleur-chimique", "recepteurs-externes", "", 0.00, 0.80, 0.30, 0.10},
    {"demangeaison", "recepteurs-externes", "", 0.00, 0.80, 0.30, 0.20},
    {"faim", "interoception", "", 0.25, 0.85, 0.65, 0.15},
    {"soif", "interoception", "", 0.20, 0.85, 0.65, 0.15},
    {"satiete", "interoception", "", 0.50, 0.80, 0.70, 0.15},
    {"nausee", "interoception", "", 0.00, 0.85, 0.30, 0.10},
    {"besoin-uriner", "interoception", "", 0.10, 0.85, 0.70, 0.10},
    {"besoin-defequer", "interoception", "", 0.05, 0.85, 0.70, 0.10},
    {"respiration", "interoception", "", 0.40, 0.90, 0.70, 0.20},
    {"rythme-cardiaque", "interoception", "", 0.40, 0.90, 0.70, 0.20},
    {"tension-viscerale", "interoception", "", 0.20, 0.80, 0.70, 0.15},
    {"energie-glycemie", "interoception", "", 0.80, 0.85, 0.35, 0.10},
    {"fatigue", "interoception", "", 0.20, 0.85, 0.65, 0.15},
    {"agence-corps", "perception-integree", "soi", 0.80, 0.75, 0.50, 0.10},
}
local SENS_INTEROCEPTION_CLES = {
    "faim", "soif", "satiete", "nausee", "besoin-uriner",
    "besoin-defequer", "respiration", "rythme-cardiaque",
    "tension-viscerale", "energie-glycemie", "fatigue",
}

local function sourceSensBoucle(source)
    local s = normaliser(source or "vecu"):gsub(" ", "-")
    if s == "imagine" or s == "imagination" or s == "simulation" then
        return "imagine"
    end
    if s == "reve" or s == "reves" or s == "songe" then return "reve" end
    if s == "information-recue" or s == "recu" or s == "information"
        or s == "lu" or s == "entendu" then
        return "information-recue"
    end
    return "vecu"
end

local function sensDefautBoucle(cle)
    if cle == NoyauConscience.ALIAS_INTEROCEPTION_BOUCLE then
        return {cle = cle, valeur = "", intensite = 0.2818,
            fiabilite = 0.85, seuil = 0.5, adaptation = 0.15,
            source = "vecu", categorie = "alias-herite-agrege",
            compte_dans_couverture = false,
            agrege_de = copierProfondBoucle(SENS_INTEROCEPTION_CLES)}
    end
    for _, d in ipairs(SENS_DEFAUTS_BOUCLE) do
        if d[1] == cle then
            return {cle = d[1], categorie = d[2], valeur = d[3],
                intensite = d[4], fiabilite = d[5], seuil = d[6],
                adaptation = d[7], source = "vecu",
                compte_dans_couverture = true}
        end
    end
    return nil
end

local function sensParDefautBoucle()
    local out = {}
    for _, cle in ipairs(NoyauConscience.SENS_CANONIQUES_30) do
        out[cle] = sensDefautBoucle(cle)
    end
    out[NoyauConscience.ALIAS_INTEROCEPTION_BOUCLE] =
        sensDefautBoucle(NoyauConscience.ALIAS_INTEROCEPTION_BOUCLE)
    return out
end

local function normaliserSensBoucle(cle, sens)
    local defaut = sensDefautBoucle(cle)
    if defaut == nil then return sens end
    sens.cle = cle
    if sens.valeur == nil then sens.valeur = defaut.valeur end
    if sens.intensite == nil then
        -- Ancien equilibre numérique : la valeur porte le niveau.
        if cle == "equilibre" and type(sens.valeur) == "number" then
            sens.intensite = sens.valeur
        else
            sens.intensite = defaut.intensite
        end
    end
    if sens.fiabilite == nil then sens.fiabilite = defaut.fiabilite end
    if sens.seuil == nil then sens.seuil = defaut.seuil end
    if sens.adaptation == nil then sens.adaptation = defaut.adaptation end
    sens.intensite = clampBoucle(sens.intensite, 0, 1)
    sens.fiabilite = clampBoucle(sens.fiabilite, 0, 1)
    sens.seuil = clampBoucle(sens.seuil, 0, 1)
    sens.adaptation = clampBoucle(sens.adaptation, 0, 1)
    sens.source = sourceSensBoucle(sens.source)
    sens.categorie = defaut.categorie
    sens.compte_dans_couverture = defaut.compte_dans_couverture
    if defaut.agrege_de ~= nil and sens.agrege_de == nil then
        sens.agrege_de = defaut.agrege_de
    end
    return sens
end

-- Migration ajout seulement depuis les 8 anciens capteurs
-- (vue/ouie/toucher/gout/odorat/proprioception/equilibre/
-- interoception) : valeur et fiabilité existantes préservées, les
-- 23 sens manquants ajoutés, l'ancien « interoception » préservé
-- comme alias agrégé non compté. Aucun inconnu créé, rien écrasé.
local function migrerSensDepuisAnciensBoucle(anciens)
    local out = sensParDefautBoucle()
    for nom, ancien in pairs(anciens or {}) do
        if out[nom] ~= nil and type(ancien) == "table" then
            if ancien.valeur ~= nil then
                out[nom].valeur = copierProfondBoucle(ancien.valeur)
            end
            if ancien.fiabilite ~= nil then
                out[nom].fiabilite = clampBoucle(ancien.fiabilite, 0, 1)
            end
            if nom == "equilibre" and type(ancien.valeur) == "number" then
                out[nom].intensite = clampBoucle(ancien.valeur, 0, 1)
            end
        elseif out[nom] ~= nil then
            out[nom].valeur = copierProfondBoucle(ancien)
        end
    end
    return out
end

-- Ajout seulement sur l'état : complète les sens manquants,
-- normalise les champs, recalcule l'agrégat de l'alias.
local function migrerSensBoucleEtat(etat)
    if type(etat) ~= "table" then return etat end
    if type(etat.corps) ~= "table" then etat.corps = {} end
    if type(etat.corps.capteurs) ~= "table" then
        etat.corps.capteurs = sensParDefautBoucle()
    end
    local capteurs = etat.corps.capteurs
    for _, cle in ipairs(NoyauConscience.SENS_CANONIQUES_30) do
        if type(capteurs[cle]) ~= "table" then
            capteurs[cle] = sensDefautBoucle(cle)
        end
        normaliserSensBoucle(cle, capteurs[cle])
    end
    local alias = NoyauConscience.ALIAS_INTEROCEPTION_BOUCLE
    if type(capteurs[alias]) ~= "table" then
        capteurs[alias] = sensDefautBoucle(alias)
    end
    normaliserSensBoucle(alias, capteurs[alias])
    local somme = 0
    for _, cle in ipairs(SENS_INTEROCEPTION_CLES) do
        somme = somme + capteurs[cle].intensite
    end
    capteurs[alias].intensite =
        arrondirBoucle(somme / #SENS_INTEROCEPTION_CLES, 4)
    return etat
end

local function couvertureSensBoucleEtat(etat)
    local capteurs = (etat.corps and etat.corps.capteurs) or {}
    local couverture = {presents = 0, total = 30, ratio = 0,
        par_categorie = {["recepteurs-externes"] = 0,
            ["proprio-vestibulaire"] = 0, interoception = 0,
            ["perception-integree"] = 0},
        alias_interoception_present =
            capteurs[NoyauConscience.ALIAS_INTEROCEPTION_BOUCLE] ~= nil,
        alias_compte_dans_couverture = false}
    for _, cle in ipairs(NoyauConscience.SENS_CANONIQUES_30) do
        local sens = capteurs[cle]
        if type(sens) == "table" and sens.compte_dans_couverture then
            couverture.presents = couverture.presents + 1
            if couverture.par_categorie[sens.categorie] ~= nil then
                couverture.par_categorie[sens.categorie] =
                    couverture.par_categorie[sens.categorie] + 1
            end
        end
    end
    couverture.ratio = arrondirBoucle(couverture.presents / 30, 4)
    return couverture
end

local function intensiteSensBoucle(etat, cle)
    local sens = etat.corps.capteurs[cle]
    return sens and nombreBoucle(sens.intensite, 0) or 0
end

-- Intensité effective d'un sens « montant » : l'adaptation atténue
-- la réponse (au plus de moitié), sans masquer les niveaux bas.
local function intensiteEffectiveSensBoucle(etat, cle)
    local sens = etat.corps.capteurs[cle]
    if sens == nil then return 0 end
    return nombreBoucle(sens.intensite, 0)
        * (1 - 0.5 * nombreBoucle(sens.adaptation, 0))
end

local function seuilSensBoucle(etat, cle)
    local sens = etat.corps.capteurs[cle]
    return sens and nombreBoucle(sens.seuil, 0.5) or 0.5
end

local function synchroniserCorpsDepuisSensBoucle(etat)
    etat.corps.faim = clampBoucle(intensiteSensBoucle(etat, "faim") * 100,
        0, 100)
    etat.corps.fatigue = clampBoucle(
        intensiteSensBoucle(etat, "fatigue") * 100, 0, 100)
    etat.corps.energie = clampBoucle(
        intensiteSensBoucle(etat, "energie-glycemie") * 100, 0, 100)
    local douleur = math.max(
        intensiteSensBoucle(etat, "douleur-mecanique"),
        intensiteSensBoucle(etat, "douleur-thermique"),
        intensiteSensBoucle(etat, "douleur-chimique"))
    etat.corps.douleur = clampBoucle(douleur * 100, 0, 100)
end

local function synchroniserSensDepuisCorpsBoucle(etat)
    migrerSensBoucleEtat(etat)
    local capteurs = etat.corps.capteurs
    capteurs.faim.intensite =
        clampBoucle(nombreBoucle(etat.corps.faim, 0) / 100, 0, 1)
    capteurs.fatigue.intensite =
        clampBoucle(nombreBoucle(etat.corps.fatigue, 0) / 100, 0, 1)
    capteurs["energie-glycemie"].intensite =
        clampBoucle(nombreBoucle(etat.corps.energie, 0) / 100, 0, 1)
    migrerSensBoucleEtat(etat)
end

local function ecrireSensBoucleEtat(etat, cle, champs)
    if sensDefautBoucle(cle) == nil or type(champs) ~= "table" then
        return nil
    end
    migrerSensBoucleEtat(etat)
    local sens = etat.corps.capteurs[cle]
    for _, champ in ipairs({"valeur", "intensite", "fiabilite", "seuil",
            "adaptation", "source"}) do
        if champs[champ] ~= nil then
            sens[champ] = copierProfondBoucle(champs[champ])
        end
    end
    normaliserSensBoucle(cle, sens)
    synchroniserCorpsDepuisSensBoucle(etat)
    migrerSensBoucleEtat(etat)
    return copierProfondBoucle(etat.corps.capteurs[cle])
end

-- Effets réels des sens, appliqués à chaque préparation
-- d'expérience : motifs, émotions, objectifs du petit cerveau,
-- attribution/avatar, adaptation des sens déclenchés.
local function appliquerEffetsSensBoucle(etat)
    migrerSensBoucleEtat(etat)
    synchroniserCorpsDepuisSensBoucle(etat)
    local effets, objectifs, declenches = {}, {}, {}
    local soulagement, souffrance = {}, 0
    for _, cle in ipairs({"douleur-mecanique", "douleur-thermique",
            "douleur-chimique", "demangeaison", "nausee",
            "besoin-uriner", "besoin-defequer", "chaleur", "froid"}) do
        local eff = intensiteEffectiveSensBoucle(etat, cle)
        if eff >= seuilSensBoucle(etat, cle) then
            soulagement[#soulagement + 1] = cle
            declenches[#declenches + 1] = cle
            souffrance = souffrance + eff * 18
            effets[#effets + 1] = "souffrance:" .. cle
        end
    end
    if #soulagement > 0 then
        etat.motifs.souffrance = clampBoucle(
            etat.motifs.souffrance + souffrance, 0, 100)
        objectifs[#objectifs + 1] = {cerveau = "petit_cerveau",
            texte = "chercher un soulagement pour "
                .. table.concat(soulagement, ", "),
            priorite = 90, horizon = "survie"}
        effets[#effets + 1] = "objectif-soulagement"
    end
    if intensiteEffectiveSensBoucle(etat, "faim")
        >= seuilSensBoucle(etat, "faim") then
        declenches[#declenches + 1] = "faim"
        if intensiteSensBoucle(etat, "satiete") >= 0.7 then
            effets[#effets + 1] = "satiete:faim-attenuee"
        else
            objectifs[#objectifs + 1] = {cerveau = "petit_cerveau",
                texte = "manger pour restaurer l energie",
                priorite = 85, horizon = "survie"}
            effets[#effets + 1] = "objectif-manger:faim"
        end
    end
    if intensiteEffectiveSensBoucle(etat, "soif")
        >= seuilSensBoucle(etat, "soif") then
        declenches[#declenches + 1] = "soif"
        objectifs[#objectifs + 1] = {cerveau = "petit_cerveau",
            texte = "boire pour restaurer l hydratation",
            priorite = 85, horizon = "survie"}
        effets[#effets + 1] = "objectif-boire:soif"
    end
    local fatigueEff = intensiteEffectiveSensBoucle(etat, "fatigue")
    local energie = intensiteSensBoucle(etat, "energie-glycemie")
    if fatigueEff >= seuilSensBoucle(etat, "fatigue")
        or energie < seuilSensBoucle(etat, "energie-glycemie") then
        if fatigueEff >= seuilSensBoucle(etat, "fatigue") then
            declenches[#declenches + 1] = "fatigue"
            effets[#effets + 1] = "objectif-repos:fatigue"
        end
        if energie < seuilSensBoucle(etat, "energie-glycemie") then
            effets[#effets + 1] = "objectif-repos:energie-glycemie-basse"
        end
        objectifs[#objectifs + 1] = {cerveau = "petit_cerveau",
            texte = "se reposer et consolider",
            priorite = 84, horizon = "survie"}
    end
    local prudent = false
    if intensiteSensBoucle(etat, "equilibre")
        < seuilSensBoucle(etat, "equilibre") then
        prudent = true
        effets[#effets + 1] = "posture-prudente:equilibre-bas"
    end
    if intensiteSensBoucle(etat, "proprioception")
        < seuilSensBoucle(etat, "proprioception") then
        prudent = true
        effets[#effets + 1] = "deplacement-prudent:proprioception-basse"
    end
    if prudent then
        objectifs[#objectifs + 1] = {cerveau = "petit_cerveau",
            texte = "stabiliser la posture et se deplacer prudemment",
            priorite = 82, horizon = "survie"}
    end
    local anxiete = 0
    for _, cle in ipairs({"respiration", "rythme-cardiaque",
            "tension-viscerale"}) do
        local eff = intensiteEffectiveSensBoucle(etat, cle)
        if eff >= seuilSensBoucle(etat, cle) then
            declenches[#declenches + 1] = cle
            anxiete = math.max(anxiete, eff)
            effets[#effets + 1] = "anxiete:" .. cle
        end
    end
    if anxiete > 0 then
        local e = etat.emotions.anxiete or {intensite = 0}
        e.intensite = clampBoucle(e.intensite + anxiete * 20, 0, 100)
        etat.emotions.anxiete = e
        etat.motifs.doute = clampBoucle(
            etat.motifs.doute + anxiete * 8, 0, 100)
        objectifs[#objectifs + 1] = {cerveau = "petit_cerveau",
            texte = "ralentir la respiration et retrouver le calme",
            priorite = 76, horizon = "present"}
    else
        local e = etat.emotions.calme or {intensite = 0}
        e.intensite = clampBoucle(e.intensite + 2, 0, 100)
        etat.emotions.calme = e
        effets[#effets + 1] = "calme:respiration-rythme-tension"
    end
    local attribution
    if intensiteSensBoucle(etat, "agence-corps")
        >= seuilSensBoucle(etat, "agence-corps") then
        effets[#effets + 1] = "attribution-soi:agence-corps"
        etat.avatar_petit_cerveau.objectif = "habiter le corps ressenti"
        etat.motifs.ego = clampBoucle(etat.motifs.ego + 2, 0, 100)
        attribution = "c est moi qui vis cela"
    else
        effets[#effets + 1] = "attribution-incertaine:agence-corps-basse"
        etat.avatar_petit_cerveau.objectif =
            "reancrer l attribution du corps et de l avatar"
        etat.motifs.doute = clampBoucle(etat.motifs.doute + 6, 0, 100)
        objectifs[#objectifs + 1] = {cerveau = "petit_cerveau",
            texte = "verifier l attribution du corps et de l avatar",
            priorite = 74, horizon = "identite"}
        attribution = "attribution incertaine : le corps ressenti "
            .. "n est pas pleinement attribue a soi"
    end
    for _, cle in ipairs(declenches) do
        local sens = etat.corps.capteurs[cle]
        sens.adaptation = clampBoucle(sens.adaptation + 0.01, 0, 0.9)
    end
    migrerSensBoucleEtat(etat)
    return {effets = effets, objectifs = objectifs,
        attribution = attribution}
end

local function conceptsBoucle(v)
    local ensemble = {}
    for _, mot in ipairs(motsSignificatifs(v)) do
        ensemble[mot] = true
    end
    for concept, synonymes in pairs(SYNONYMES_BOUCLE) do
        if ensemble[concept] then
            ensemble[concept] = true
        else
            for _, synonyme in ipairs(synonymes) do
                if ensemble[synonyme] then
                    ensemble[concept] = true
                    break
                end
            end
        end
    end
    local out = {}
    for mot in pairs(ensemble) do out[#out + 1] = mot end
    table.sort(out)
    return out
end

local function similariteBoucle(a, b)
    local ea, eb = {}, {}
    for _, mot in ipairs(a) do ea[mot] = true end
    for _, mot in ipairs(b) do eb[mot] = true end
    local na, nb, inter = 0, 0, 0
    for _ in pairs(ea) do na = na + 1 end
    for mot in pairs(eb) do
        nb = nb + 1
        if ea[mot] then inter = inter + 1 end
    end
    if na == 0 or nb == 0 then return 0 end
    return inter / math.sqrt(na * nb)
end

-- FNV-1a 32 bits en arithmétique pure (Lua 5.1 n'a pas d'opérateurs
-- binaires) : XOR octet par octet et multiplication modulo 2^32 par
-- découpage en moitiés de 16 bits pour rester exact en double.
local function xorOctetBoucle(a, b)
    local resultat, bit = 0, 1
    for _ = 1, 8 do
        local bitA = a % 2
        local bitB = b % 2
        if bitA ~= bitB then resultat = resultat + bit end
        a = (a - bitA) / 2
        b = (b - bitB) / 2
        bit = bit * 2
    end
    return resultat
end

local function multiplierMod32Boucle(a, b)
    local aBas = a % 65536
    local aHaut = (a - aBas) / 65536
    local produitBas = aBas * b
    local produitHaut = (aHaut * b) % 65536
    return (produitBas + produitHaut * 65536) % 4294967296
end

local function fnv1aBoucle(s)
    local h = 2166136261
    for i = 1, #s do
        local bas = h % 256
        h = h - bas + xorOctetBoucle(bas, s:byte(i))
        h = multiplierMod32Boucle(h, 16777619)
    end
    return h
end

local function fnvHexBoucle(s)
    local h = fnv1aBoucle(s)
    local chiffres = "0123456789abcdef"
    local out = ""
    for _ = 1, 8 do
        local reste = h % 16
        out = chiffres:sub(reste + 1, reste + 1) .. out
        h = (h - reste) / 16
    end
    return out
end

local function aleatoireDeterministeBoucle(etat, cle)
    etat.compteur_deterministe = (etat.compteur_deterministe or 0) + 1
    local x = (etat.graine
        + multiplierMod32Boucle(etat.compteur_deterministe, 2654435761)
        + fnv1aBoucle(cle)) % 4294967296
    -- Mélange multiplicatif déterministe, aucun aléatoire du runtime.
    x = multiplierMod32Boucle(x, 2246822519)
    x = (x + multiplierMod32Boucle(math.floor(x / 65536), 3266489917))
        % 4294967296
    return x / 4294967296
end

local function stadeBoucle(age)
    if age < 12 then return "enfant" end
    if age < 18 then return "adolescent" end
    if age < 65 then return "adulte" end
    return "personne-agee"
end

local function vecteurIdentitaireBoucle(description)
    local base = normaliser(table.concat({
        description.nom or "",
        table.concat(description.valeurs or {}, " "),
        table.concat(description.traits or {}, " "),
        description.aspiration or "",
    }, " "))
    local out = {}
    for i = 0, 31 do
        out[#out + 1] = arrondirBoucle(
            ((fnv1aBoucle(base .. ":" .. i) % 2001) - 1000) / 1000)
    end
    return out
end

local function descriptionNormaliseeBoucle(d)
    d = d or {}
    local objectifs = {}
    for _, o in ipairs(d.objectifs or {}) do
        if type(o) == "table" then
            objectifs[#objectifs + 1] = copierProfondBoucle(o)
        else
            objectifs[#objectifs + 1] = {texte = texteBoucle(o)}
        end
    end
    local environnement = d.environnement or ""
    if type(environnement) == "table" then
        environnement = texteBoucle(environnement.lieu)
    end
    local nom = texteBoucle(d.nom)
    if nom == "" then nom = "Conscience" end
    return {
        nom = nom,
        age = clampBoucle(d.age or 30, 0, 150),
        genre = texteBoucle(d.genre or d.sexe),
        traits = copierListe(d.traits),
        valeurs = copierListe(d.valeurs),
        aspiration = texteBoucle(d.aspiration),
        competences = copierCarte(d.competences),
        facilites_heritees = copierCarte(
            d.facilites_heritees or d.facilitesHeritees),
        environnement = texteBoucle(environnement),
        objectifs = objectifs,
    }
end

-- ------------------------------------------------------------ état boucle

local function creerEtatBoucle(description, options)
    options = options or {}
    local desc = descriptionNormaliseeBoucle(description)
    local competences = {}
    for k, v in pairs(desc.competences) do
        local n = nombreBoucle(v, 0)
        competences[k] = clampBoucle(n > 1 and n / 100 or n, 0, 1)
    end
    for k, v in pairs(desc.facilites_heritees) do
        competences[k] = clampBoucle(
            (competences[k] or 0) + clampBoucle(v, 0, 1) / 2, 0, 1)
    end
    local genre = normaliser(desc.genre)
    local ancrage = 0
    if genre:find("femme", 1, true) or genre:find("fille", 1, true)
        or genre:find("feminin", 1, true) then
        ancrage = 0.6
    elseif genre:find("homme", 1, true) or genre:find("garcon", 1, true)
        or genre:find("masculin", 1, true) then
        ancrage = -0.6
    end
    local graineSource = texteBoucle(options.graine)
    if graineSource == "" then graineSource = desc.nom .. desc.aspiration end
    local emotions = {}
    for _, nom in ipairs(EMOTIONS_BOUCLE) do
        emotions[nom] = {intensite = nom == "calme" and 35 or 8}
    end
    local sources = {}
    for _, s in ipairs(NoyauConscience.SOURCES_BOUCLE) do sources[s] = 0 end
    local lieu = desc.environnement
    if lieu == "" then lieu = "maison" end
    return {
        version = NoyauConscience.VERSION_BOUCLE,
        id = options.id or ("conscience-"
            .. fnvHexBoucle(desc.nom .. ":" .. graineSource)),
        description = desc,
        graine = fnv1aBoucle(graineSource) % 2147483647 + 1,
        compteur_deterministe = 0,
        compteur_evenements = 0,
        compteur_souvenirs = 0,
        temps = {jour = 0, minute = 480, age_annees = desc.age,
                 stade = stadeBoucle(desc.age), jours_vecus = 0},
        cerveaux = {
            conscient = {role = "present, monologue, monde interieur",
                         objectif = "vivre le moment present"},
            subconscient = {role = "memoire, associations, enregistrement",
                            objectif = "garder le passe avec sa source"},
            petit_cerveau = {role = "valeurs, morale, identite, survie",
                             objectif = "preserver les valeurs et la vitalite"},
        },
        corps = {
            lieu = lieu,
            position = {x = 0, y = 0, z = 0},
            energie = 80, faim = 25, fatigue = 20, douleur = 0,
            schema = {
                parties = {"tete", "torse", "bras", "mains", "jambes", "pieds"},
                proprietaire = "soi",
                capacites = {"regarder", "ecouter", "toucher", "parler",
                             "se deplacer", "manipuler"},
            },
            -- 30 sens canoniques + alias hérité « interoception »
            -- (agrégé, non compté) ; valeurs/fiabilités des 8
            -- anciens capteurs préservées dans les défauts.
            capteurs = sensParDefautBoucle(),
            actionneurs = {voix = true, deplacement = true,
                           manipulation = true},
        },
        attention = {capacite = 2, seuil = 55, contenus = {}, historique = {}},
        emotions = emotions,
        motifs = {souffrance = 10, plaisir = 25, doute = 15, ego = 20},
        culpabilite = {valeur = 0, causes = {}, reparations = {},
                       derniere_baisse_jour = 0},
        monde_interieur = {
            cycle = 0, simultane_au_vecu = true,
            zones = {
                memoire = {nom = "zone-memoire",
                    role = "rappeler et rejouer le passe avec sa source",
                    capacite = 100, charge = 0, contenus = {}, rappels = {}},
                projection = {nom = "zone-projection",
                    role = "simuler des futurs et des consequences",
                    capacite = 100, charge = 0, contenus = {}, scenarios = {}},
                miroir = {nom = "zone-miroir",
                    role = "se representer soi, son avatar et autrui",
                    capacite = 100, charge = 0, contenus = {}},
            },
            historique_simulations = {},
        },
        avatar_petit_cerveau = {
            nom = "Avatar du petit cerveau", lieu = "zone-miroir",
            etat = "present", humeur = "calme",
            posture = "observe sans interrompre", ancrage = ancrage,
            valeur_identitaire = vecteurIdentitaireBoucle(desc),
            valeurs = copierListe(desc.valeurs), etats_actifs = {},
            reconstructions = 0, interruptions_conscient = 0,
            modulations_pendant_enregistrement = 0,
            controle_par_conscient = true,
        },
        souvenirs = {}, resumes_supprimes = {}, informations_globales = {},
        objectifs = copierProfondBoucle(desc.objectifs),
        predictions = {}, monologue = {}, journal = {},
        apprentissage = {
            conscient = {vitesse = 0.3, poids = {}, experiences = 0},
            subconscient = {vitesse = 0.12, poids = {}, experiences = 0},
            petit_cerveau = {vitesse = 0.05, poids = {}, experiences = 0},
            competences = competences, preferences = {}, ressentis_futurs = {},
        },
        sommeil = {dort = false, minutes_aujourdhui = 0, reves = {},
                   consolidations = 0},
        parametres = {seuil_information_globale = 100,
                      similarite_information_globale = 0.7},
        sources = sources,
    }
end

local function fusionnerDefautsBoucle(cible, defaut)
    for k, v in pairs(defaut) do
        if cible[k] == nil then
            cible[k] = copierProfondBoucle(v)
        elseif type(v) == "table" and type(cible[k]) == "table"
            and #v == 0 and #cible[k] == 0 then
            fusionnerDefautsBoucle(cible[k], v)
        end
    end
    return cible
end

local function appliquerRegleTagBoucle(souvenir)
    if souvenir == nil then return souvenir end
    local niveau = clampBoucle(souvenir.niveau or 1, 0, 10)
    souvenir.niveau = niveau
    if niveau <= 0 then
        souvenir.tag = nil
        souvenir.tag_categorie = nil
    else
        if souvenir.tag == nil or souvenir.tag == "" then
            local mots = souvenir.mots_cles
                or conceptsBoucle(souvenir.texte or souvenir.resume or "")
            local morceaux = {}
            for i = 1, math.min(3, #mots) do morceaux[i] = mots[i] end
            souvenir.tag = #morceaux > 0 and table.concat(morceaux, "-")
                or "souvenir"
        end
        souvenir.tag_categorie = niveau >= 10 and "officiel" or "temporaire"
    end
    if type(souvenir.tags) ~= "table" then
        souvenir.tags = souvenir.tag and {souvenir.tag} or {}
    end
    if souvenir.tag and not contient(souvenir.tags, souvenir.tag) then
        table.insert(souvenir.tags, 1, souvenir.tag)
    end
    return souvenir
end

local function assurerEtatBoucle(etat, description, options)
    if type(etat) ~= "table" then
        return creerEtatBoucle(description, options)
    end
    -- Migration des sens ajout seulement, avant la fusion des
    -- défauts (ancien equilibre numérique, champs manquants),
    -- puis après (agrégat de l'alias, normalisation).
    migrerSensBoucleEtat(etat)
    local defaut = creerEtatBoucle(description or etat.description,
        options or {id = etat.id})
    fusionnerDefautsBoucle(etat, defaut)
    migrerSensBoucleEtat(etat)
    etat.version = NoyauConscience.VERSION_BOUCLE
    if type(etat.souvenirs) ~= "table" then etat.souvenirs = {} end
    for _, s in ipairs(etat.souvenirs) do
        appliquerRegleTagBoucle(s)
        if s.source == nil then s.source = "vecu" end
    end
    return etat
end

local function assurerBoucle(self)
    if type(self.boucleEtat) ~= "table" then
        self.boucleEtat = creerEtatBoucle(self.descriptionBoucle or {
            nom = self.nom, genre = self.genre, age = self.ageAnnees,
            traits = self.traits, valeurs = self.valeurs,
            aspiration = self.aspiration, competences = self.competences,
            facilitesHeritees = self.facilites,
            environnement = self.environnement, objectifs = self.objectifs,
        })
        if self.petit ~= nil and (self.petit.culpabilite or 0) > 0 then
            self.boucleEtat.culpabilite.valeur =
                clamp(self.petit.culpabilite, 0, 100)
        end
    end
    return assurerEtatBoucle(self.boucleEtat, self.descriptionBoucle)
end

local function journaliserBoucle(etat, etape, detail)
    local entree = {etape = etape, detail = texteBoucle(detail),
        jour = etat.temps.jour, minute = etat.temps.minute}
    etat.journal[#etat.journal + 1] = entree
    while #etat.journal > 1000 do table.remove(etat.journal, 1) end
    return entree
end

local function sourceNormaliseeBoucle(source)
    local s = normaliser(source or "vecu"):gsub(" ", "-")
    if s == "vecu" or s == "reel" or s == "experience" then return "vecu" end
    if s == "imagine" or s == "imagination" or s == "simulation" then
        return "imagine"
    end
    if s == "reve" or s == "reves" or s == "songe" then return "reve" end
    if s == "information-recue" or s == "recu" or s == "information"
        or s == "lu" or s == "entendu" then
        return "information-recue"
    end
    return "vecu"
end

-- ------------------------------------------------------------ morale boucle

local function contientMotifBoucle(texteNormalise, motif)
    return contientPhrase(texteNormalise, motif)
end

local function evaluerMoraleBoucle(entree, options)
    options = options or {}
    local norm = normaliser(entree)
    local negation = contientPhrase(norm, "je ne veux pas")
    for _, verbe in ipairs({"voler", "tuer", "mentir", "trahir", "forcer",
                            "blesser", "derober"}) do
        for _, amorce in ipairs({"ne pas", "ne veux pas", "ne veut pas",
                "refuse de", "refuser de", "eviter de", "evite de",
                "jamais", "non a"}) do
            if contientPhrase(norm, amorce .. " " .. verbe) then
                negation = true
            end
        end
    end
    local exceptions = {}
    for _, phrase in ipairs({"voler vers", "voler au dessus",
            "voler dans le ciel", "voler comme un oiseau"}) do
        if contientPhrase(norm, phrase) then
            exceptions[#exceptions + 1] =
                "voler = se deplacer dans les airs, pas derober"
            break
        end
    end
    if contientPhrase(norm, "tuer le temps") then
        exceptions[#exceptions + 1] = "tuer le temps = expression idiomatique"
    end
    local conflits = {}
    for _, regle in ipairs(REGLES_MORALES_BOUCLE) do
        for _, motif in ipairs(regle.motifs) do
            if contientMotifBoucle(norm, motif) then
                local ignore = false
                if negation and (motif == "voler" or motif == "tuer"
                    or motif == "mentir" or motif == "trahir"
                    or motif == "derober"
                    or motif:find("forcer", 1, true)
                    or motif:find("blesser", 1, true)) then
                    ignore = true
                end
                if #exceptions > 0 and (motif == "voler" or motif == "tuer") then
                    ignore = true
                end
                if regle.id == "vie" and options.survie_immediate then
                    ignore = true
                end
                if not ignore then
                    local deja = false
                    for _, c in ipairs(conflits) do
                        if c.id == regle.id then deja = true end
                    end
                    if not deja then
                        conflits[#conflits + 1] = {id = regle.id,
                            regle = regle.texte, motif = motif}
                    end
                end
            end
        end
    end
    local peches = {}
    for _, paire in ipairs(PECHES_BOUCLE) do
        for _, motif in ipairs(paire[2]) do
            if contientMotifBoucle(norm, motif) then
                peches[#peches + 1] = paire[1]
                break
            end
        end
    end
    return {
        verdict = #conflits > 0 and "refuse" or "autorise",
        conflits = conflits, peches = peches,
        culpabilite_delta = #peches > 0 and 15 or (#conflits > 0 and 8 or 0),
        exceptions = exceptions, negation_detectee = negation,
        regles = copierProfondBoucle(REGLES_MORALES_BOUCLE),
    }
end

-- ------------------------------------------------------------- la boucle

local function emotionDepuisEvenementBoucle(etat, evenement)
    local norm = normaliser(texteBoucle(evenement.texte) .. " "
        .. texteBoucle(evenement.description))
    local choisie, score = "calme", 0
    for _, paire in ipairs(TABLE_EMOTIONS_BOUCLE) do
        local s = 0
        for _, mot in ipairs(paire[2]) do
            if contientMotifBoucle(norm, mot) then s = s + 1 end
        end
        local preference = etat.apprentissage.ressentis_futurs[paire[1]] or 0
        if s + preference > score then
            score = s + preference
            choisie = paire[1]
        end
    end
    if evenement.emotion and contient(EMOTIONS_BOUCLE, evenement.emotion) then
        choisie = evenement.emotion
    end
    return {emotion = choisie,
        intensite = clampBoucle(evenement.intensite or (35 + score * 12), 0, 100),
        cause = texteBoucle(evenement.texte or evenement.description
            or "evenement")}
end

local function appliquerEmotionBoucle(etat, reaction)
    local e = etat.emotions[reaction.emotion]
    if e == nil then
        e = {intensite = 0}
        etat.emotions[reaction.emotion] = e
    end
    e.intensite = clampBoucle(
        math.max(e.intensite * 0.65, reaction.intensite), 0, 100)
    e.cause = reaction.cause
    local effets = {
        joie = {"plaisir", 18}, fierte = {"plaisir", 12},
        amour = {"plaisir", 16}, tendresse = {"plaisir", 14},
        gratitude = {"plaisir", 12}, espoir = {"plaisir", 10},
        confiance = {"plaisir", 10}, soulagement = {"plaisir", 12},
        tristesse = {"souffrance", 14}, peur = {"souffrance", 16},
        colere = {"souffrance", 12}, honte = {"souffrance", 14},
        culpabilite = {"souffrance", 12}, frustration = {"souffrance", 10},
        anxiete = {"doute", 12}, doute = {"doute", 12},
        surprise = {"doute", 6},
    }
    local effet = effets[reaction.emotion]
    if effet then
        etat.motifs[effet[1]] = clampBoucle(
            etat.motifs[effet[1]] + effet[2] * reaction.intensite / 50, 0, 100)
    end
    if reaction.emotion == "fierte" or reaction.emotion == "joie" then
        etat.motifs.ego = clampBoucle(etat.motifs.ego + 4, 0, 100)
    end
    if reaction.emotion == "honte" or reaction.emotion == "culpabilite" then
        etat.motifs.ego = clampBoucle(etat.motifs.ego - 5, 0, 100)
    end
    return reaction
end

local function chercherSouvenirsBoucleEtat(etat, requete, options)
    options = options or {}
    local q = conceptsBoucle(requete)
    local resultats = {}
    for _, s in ipairs(etat.souvenirs) do
        local sim = arrondirBoucle(similariteBoucle(q,
            s.concepts or conceptsBoucle(s.texte or "")))
        if sim >= (options.seuil or 0.12) then
            local garde = true
            if options.source
                and s.source ~= sourceNormaliseeBoucle(options.source) then
                garde = false
            end
            if options.sources and not contient(options.sources, s.source) then
                garde = false
            end
            if garde then
                resultats[#resultats + 1] = {souvenir = s, similarite = sim}
            end
        end
    end
    table.sort(resultats, function(a, b)
        if a.similarite == b.similarite then
            return a.souvenir.id < b.souvenir.id
        end
        return a.similarite > b.similarite
    end)
    local limite = options.limite or 8
    while #resultats > limite do table.remove(resultats) end
    return resultats
end

local function ajouterPredictionBoucleEtat(etat, cle, valeurPrevue, confiance)
    local prediction = {
        id = "prediction-" .. (#etat.predictions + 1),
        cle = texteBoucle(cle),
        valeur_prevue = copierProfondBoucle(valeurPrevue),
        confiance = clampBoucle(confiance or 0.72, 0, 1),
        cree_jour = etat.temps.jour,
        echeance_jour = etat.temps.jour + 1,
        statut = "en-attente",
    }
    etat.predictions[#etat.predictions + 1] = prediction
    return copierProfondBoucle(prediction)
end

local function percevoirBoucleEtat(etat, evenement)
    evenement = evenement or {}
    migrerSensBoucleEtat(etat)
    -- evenement.sens : écriture complète/partielle des 30 sens.
    for nom, champs in pairs(evenement.sens or {}) do
        if type(champs) == "table" then
            local copie = copierProfondBoucle(champs)
            if copie.source == nil then copie.source = evenement.source end
            ecrireSensBoucleEtat(etat, nom, copie)
        elseif type(champs) == "number" then
            ecrireSensBoucleEtat(etat, nom, {intensite = champs,
                source = evenement.source})
        end
    end
    -- evenement.capteurs : format historique préservé ; une valeur
    -- numérique 0..1 règle aussi l'intensité des sens corporels.
    for nom, valeur in pairs(evenement.capteurs or {}) do
        local capteur = etat.corps.capteurs[nom]
        if capteur ~= nil then
            if type(valeur) == "table"
                and (valeur.valeur ~= nil or valeur.fiabilite ~= nil
                    or valeur.intensite ~= nil or valeur.seuil ~= nil
                    or valeur.adaptation ~= nil
                    or valeur.source ~= nil) then
                local copie = copierProfondBoucle(valeur)
                if copie.source == nil then
                    copie.source = evenement.source
                end
                ecrireSensBoucleEtat(etat, nom, copie)
            else
                capteur.valeur = copierProfondBoucle(valeur)
                capteur.source = sourceSensBoucle(evenement.source)
                local qualitatif = contient({"vue", "ouie", "odorat",
                    "gout", "toucher", "proprioception", "agence-corps"},
                    nom)
                if not qualitatif and type(valeur) == "number"
                    and valeur >= 0 and valeur <= 1 then
                    capteur.intensite = valeur
                end
                normaliserSensBoucle(nom, capteur)
            end
        end
    end
    migrerSensBoucleEtat(etat)
    if evenement.lieu then etat.corps.lieu = texteBoucle(evenement.lieu) end
    if evenement.position then
        etat.corps.position = copierProfondBoucle(evenement.position)
    end
    local corpsFourni = false
    for _, k in ipairs({"energie", "faim", "fatigue", "douleur"}) do
        if evenement[k] ~= nil then
            etat.corps[k] = clampBoucle(evenement[k], 0, 100)
            corpsFourni = true
        end
    end
    if corpsFourni then
        if evenement.energie ~= nil or evenement.faim ~= nil
            or evenement.fatigue ~= nil then
            synchroniserSensDepuisCorpsBoucle(etat)
        end
        if evenement.douleur ~= nil then
            etat.corps.capteurs["douleur-mecanique"].intensite =
                clampBoucle(etat.corps.douleur / 100, 0, 1)
            etat.corps.capteurs["douleur-mecanique"].source =
                sourceSensBoucle(evenement.source)
        end
        migrerSensBoucleEtat(etat)
    end
    local contenus = {{type = "evenement",
        contenu = texteBoucle(evenement.texte or evenement.description
            or "evenement"),
        pertinence = clampBoucle(evenement.pertinence or 80, 0, 100)}}
    for _, r in ipairs(chercherSouvenirsBoucleEtat(etat,
            evenement.texte or evenement.description or "", {limite = 3})) do
        contenus[#contenus + 1] = {
            type = "souvenir-" .. r.souvenir.source,
            contenu = r.souvenir.resume or r.souvenir.texte,
            pertinence = 35 + r.similarite * 60}
    end
    for i = 1, math.min(3, #etat.objectifs) do
        local o = etat.objectifs[i]
        contenus[#contenus + 1] = {type = "objectif",
            contenu = type(o) == "table" and o.texte or o,
            pertinence = 45 + (type(o) == "table" and (o.priorite or 0) or 0)}
    end
    for _, paire in ipairs({{"faim", 65}, {"fatigue", 65}, {"douleur", 35}}) do
        if etat.corps[paire[1]] > paire[2] then
            contenus[#contenus + 1] = {type = "corps", contenu = paire[1],
                pertinence = etat.corps[paire[1]]}
        end
    end
    for _, cle in ipairs({"douleur-mecanique", "douleur-thermique",
            "douleur-chimique", "demangeaison", "nausee", "soif",
            "besoin-uriner", "besoin-defequer"}) do
        local eff = intensiteEffectiveSensBoucle(etat, cle)
        if eff >= seuilSensBoucle(etat, cle) then
            contenus[#contenus + 1] = {type = "corps",
                contenu = "sens:" .. cle, pertinence = 60 + eff * 35}
        end
    end
    if intensiteSensBoucle(etat, "equilibre")
        < seuilSensBoucle(etat, "equilibre") then
        contenus[#contenus + 1] = {type = "corps",
            contenu = "sens:equilibre-bas", pertinence = 82}
    end
    table.sort(contenus, function(a, b)
        if a.pertinence == b.pertinence then
            return texteBoucle(a.contenu) < texteBoucle(b.contenu)
        end
        return a.pertinence > b.pertinence
    end)
    local retenus = {}
    for i = 1, math.min(etat.attention.capacite, #contenus) do
        retenus[i] = contenus[i]
    end
    etat.attention.contenus = copierProfondBoucle(retenus)
    etat.attention.historique[#etat.attention.historique + 1] = {
        jour = etat.temps.jour, contenus = copierProfondBoucle(retenus)}
    while #etat.attention.historique > 100 do
        table.remove(etat.attention.historique, 1)
    end
    local surprises = {}
    local observations = evenement.observations or {}
    for _, p in ipairs(etat.predictions) do
        if p.statut == "en-attente" then
            local observation = observations[p.cle]
            if observation == nil and p.cle == "lieu" then
                observation = evenement.lieu
            end
            if observation ~= nil then
                p.statut = "verifiee"
                p.observation = copierProfondBoucle(observation)
                p.erreur = texteBoucle(observation)
                    == texteBoucle(p.valeur_prevue) and 0 or 1
                p.surprise = arrondirBoucle(p.erreur * p.confiance)
                etat.motifs.doute = clampBoucle(
                    etat.motifs.doute + p.surprise * 18, 0, 100)
                surprises[#surprises + 1] = copierProfondBoucle(p)
            end
        end
    end
    -- Fiabilité moyenne sur les 30 sens comptés (alias exclu).
    local sommeFiabilite, nombreCapteurs = 0, 0
    for _, cle in ipairs(NoyauConscience.SENS_CANONIQUES_30) do
        local capteur = etat.corps.capteurs[cle]
        if capteur ~= nil and capteur.compte_dans_couverture then
            sommeFiabilite = sommeFiabilite + capteur.fiabilite
            nombreCapteurs = nombreCapteurs + 1
        end
    end
    local couvertureSens = couvertureSensBoucleEtat(etat)
    return {
        capteurs = copierProfondBoucle(etat.corps.capteurs),
        sens = copierProfondBoucle(etat.corps.capteurs),
        couverture_sens = couvertureSens,
        sens_presents = couvertureSens.presents,
        sens_total = couvertureSens.total,
        lieu = etat.corps.lieu,
        schema_corporel = copierProfondBoucle(etat.corps.schema),
        attention = copierProfondBoucle(retenus),
        capacite_attention = etat.attention.capacite,
        surprises = surprises,
        fiabilite_moyenne = arrondirBoucle(
            sommeFiabilite / math.max(1, nombreCapteurs)),
    }
end

local function simulerZonesBoucle(etat, evenement, reaction, options,
                                  perception)
    local zones = etat.monde_interieur.zones
    etat.monde_interieur.cycle = etat.monde_interieur.cycle + 1
    -- Zone mémoire : rappeler le passé AVEC sa source, jamais confondu.
    local rappels = {}
    for _, r in ipairs(chercherSouvenirsBoucleEtat(etat,
            evenement.texte or evenement.description or "", {limite = 5})) do
        rappels[#rappels + 1] = {id = r.souvenir.id, source = r.souvenir.source,
            resume = r.souvenir.resume, similarite = r.similarite,
            niveau = r.souvenir.niveau}
    end
    zones.memoire.contenus = {}
    local chargeMemoire = 0
    for _, r in ipairs(rappels) do
        local charge = arrondirBoucle(12 + r.similarite * 55, 2)
        zones.memoire.contenus[#zones.memoire.contenus + 1] = {
            type = "rappel", id = r.id, source = r.source, charge = charge}
        chargeMemoire = chargeMemoire + charge
    end
    zones.memoire.rappels = rappels
    zones.memoire.charge = clampBoucle(
        chargeMemoire + math.min(18, #etat.souvenirs), 0, 100)
    -- Zone projection : simuler des futurs, marqués « imagine ».
    local actions = options.actions_possibles or evenement.actions_possibles
        or {evenement.action_proposee or "observer", "repondre", "attendre",
            "reparer"}
    local scenarios = {}
    for index = 1, math.min(6, #actions) do
        local action = actions[index]
        local morale = evaluerMoraleBoucle(action, options)
        local preference = 0
        for _, c in ipairs(conceptsBoucle(action)) do
            preference = preference
                + (etat.apprentissage.preferences[c] or 0)
        end
        local risque
        if #morale.conflits > 0 then
            risque = 90
        else
            risque = clampBoucle(
                18 + etat.motifs.doute * 0.25 - preference * 8, 0, 100)
        end
        local benefice = clampBoucle(42 + preference * 12
            + (reaction.emotion == "joie" and 10 or 0) - risque * 0.35, 0, 100)
        scenarios[#scenarios + 1] = {
            id = "scenario-" .. etat.monde_interieur.cycle .. "-" .. index,
            action = texteBoucle(action), ticks = 6,
            consequence_prevue = #morale.conflits > 0
                and "refus moral et reparation a envisager"
                or "consequence a observer apres action",
            risque = arrondirBoucle(risque, 2),
            benefice = arrondirBoucle(benefice, 2),
            score = arrondirBoucle(benefice - risque * 0.45, 2),
            source = "imagine", simultane_au_vecu = true}
    end
    table.sort(scenarios, function(a, b)
        if a.score == b.score then return a.id < b.id end
        return a.score > b.score
    end)
    zones.projection.scenarios = scenarios
    zones.projection.contenus = {}
    local chargeProjection = 0
    for _, s in ipairs(scenarios) do
        local charge = arrondirBoucle(18 + math.abs(s.score) * 0.55, 2)
        zones.projection.contenus[#zones.projection.contenus + 1] = {
            type = "scenario", id = s.id, action = s.action, charge = charge}
        chargeProjection = chargeProjection + charge
    end
    zones.projection.charge = clampBoucle(
        chargeProjection * 0.34 + etat.motifs.doute * 0.18, 0, 100)
    -- Zone miroir : soi, l'avatar du petit cerveau, le point de vue d'autrui.
    local avatar = etat.avatar_petit_cerveau
    zones.miroir.auto_evaluation = {
        avatar = {etat = avatar.etat, humeur = avatar.humeur,
                  posture = avatar.posture, lieu = avatar.lieu},
        attribution = (perception and perception.attribution_sens)
            or "c est moi qui vis cela",
        source_evenement = sourceNormaliseeBoucle(evenement.source),
        coherence = arrondirBoucle(clampBoucle(100
            - math.abs(etat.motifs.souffrance - etat.motifs.plaisir) * 0.35
            - etat.culpabilite.valeur * 0.3, 0, 100), 2),
        point_de_vue_autrui = evenement.interlocuteur and (
            "representer ce que " .. texteBoucle(evenement.interlocuteur)
            .. " peut savoir sans confondre ses souvenirs avec les miens")
            or nil,
    }
    zones.miroir.contenus = {
        {type = "avatar-petit-cerveau", etat = avatar.etat,
         charge = arrondirBoucle(
            24 + avatar.modulations_pendant_enregistrement % 17, 2)},
        {type = "attribution-soi",
         charge = arrondirBoucle(16 + etat.motifs.ego * 0.32, 2)},
    }
    zones.miroir.charge = clampBoucle(zones.miroir.contenus[1].charge
        + zones.miroir.contenus[2].charge
        + etat.culpabilite.valeur * 0.12, 0, 100)
    local simulation = {
        id = "simulation-" .. etat.monde_interieur.cycle,
        simultanee_au_vecu = true, ticks = 6,
        zones = copierProfondBoucle(zones),
        meilleur_scenario = scenarios[1]
            and copierProfondBoucle(scenarios[1]) or nil,
        reaction_experimentee = copierProfondBoucle(reaction),
    }
    etat.monde_interieur.historique_simulations[
        #etat.monde_interieur.historique_simulations + 1] = {
        id = simulation.id, jour = etat.temps.jour,
        charges = {memoire = zones.memoire.charge,
                   projection = zones.projection.charge,
                   miroir = zones.miroir.charge}}
    while #etat.monde_interieur.historique_simulations > 100 do
        table.remove(etat.monde_interieur.historique_simulations, 1)
    end
    return simulation
end

local function objectifsTroisCerveauxBoucle(etat, evenement, simulation,
                                            perception)
    local meilleur = simulation.meilleur_scenario or {}
    local propositions = {
        {cerveau = "conscient",
         texte = texteBoucle(evenement.objectif or meilleur.action
             or "comprendre ce qui se passe"),
         priorite = 50, horizon = "present"},
        {cerveau = "subconscient",
         texte = #etat.souvenirs > 0
             and "tenir compte du passe pertinent sans le confondre avec le present"
             or "enregistrer une premiere trace fiable",
         priorite = 55, horizon = "passe-vers-present"},
        {cerveau = "petit_cerveau",
         texte = etat.culpabilite.valeur > 35
             and "reparer et retrouver une coherence identitaire"
             or "preserver les valeurs et la vitalite",
         priorite = 60, horizon = "identite"},
    }
    if etat.corps.faim > 70 then
        propositions[3] = {cerveau = "petit_cerveau",
            texte = "manger pour restaurer l energie",
            priorite = 78, horizon = "survie"}
    end
    if etat.corps.fatigue > 78 then
        propositions[3] = {cerveau = "petit_cerveau",
            texte = "se reposer et consolider",
            priorite = 80, horizon = "survie"}
    end
    -- Objectifs corporels issus des sens (soulagement, manger,
    -- boire, repos, prudence, calme, attribution).
    if perception and perception.objectifs_sens then
        for _, objectif in ipairs(perception.objectifs_sens) do
            propositions[#propositions + 1] =
                copierProfondBoucle(objectif)
        end
    end
    local retenu = propositions[1]
    for _, p in ipairs(propositions) do
        if p.priorite > retenu.priorite then retenu = p end
    end
    return {propositions = propositions, retenu = retenu,
        arbitrage = "priorites explicites conscient=50 subconscient=55 "
            .. "petit_cerveau=60, besoins corporels urgents prioritaires"}
end

local function composerMonologueBoucle(etat, evenement, perception, reaction,
                                      simulation, objectifs)
    local rappels = simulation.zones.memoire.rappels
    local meilleur = simulation.meilleur_scenario
    local morceaux = {
        "Je vis ceci depuis " .. perception.lieu .. " : "
            .. texteBoucle(evenement.texte or evenement.description
                or "un evenement") .. ".",
        string.format("Mon ressenti dominant est %s a %d %%, parce que %s.",
            reaction.emotion, math.floor(reaction.intensite + 0.5),
            reaction.cause),
        #rappels > 0 and ("Ma zone memoire me rappelle un souvenir "
            .. rappels[1].source .. " : " .. texteBoucle(rappels[1].resume)
            .. ".")
            or "Ma zone memoire ne trouve pas encore de souvenir proche.",
        meilleur and string.format(
            "Dans ma zone projection, j essaie deja l action « %s » et "
            .. "j en prevois le risque a %d %%.",
            meilleur.action, math.floor(meilleur.risque + 0.5))
            or "Ma zone projection attend une action possible.",
        "Dans ma zone miroir, mon avatar du petit cerveau est "
            .. etat.avatar_petit_cerveau.etat .. " et "
            .. etat.avatar_petit_cerveau.posture .. ".",
        "Je retiens l objectif du " .. objectifs.retenu.cerveau .. " : "
            .. objectifs.retenu.texte .. ".",
    }
    return table.concat(morceaux, " ")
end

local function preparerExperienceBoucle(etat, evenement, options)
    options = options or {}
    if type(evenement) == "string" then evenement = {texte = evenement} end
    evenement = copierProfondBoucle(evenement or {})
    evenement.source = sourceNormaliseeBoucle(evenement.source)
    etat.compteur_evenements = etat.compteur_evenements + 1
    local identifiant = "experience-" .. etat.compteur_evenements
    journaliserBoucle(etat, "perception",
        evenement.texte or evenement.description or identifiant)
    local perception = percevoirBoucleEtat(etat, evenement)
    -- Effets réels des 30 sens avant ressenti/monde virtuel/objectifs.
    local effetsSens = appliquerEffetsSensBoucle(etat)
    perception.effets_sens = effetsSens.effets
    perception.objectifs_sens = effetsSens.objectifs
    perception.attribution_sens = effetsSens.attribution
    perception.sens = copierProfondBoucle(etat.corps.capteurs)
    perception.capteurs = copierProfondBoucle(etat.corps.capteurs)
    perception.couverture_sens = couvertureSensBoucleEtat(etat)
    perception.sens_presents = perception.couverture_sens.presents
    perception.sens_total = perception.couverture_sens.total
    local reaction = appliquerEmotionBoucle(etat,
        emotionDepuisEvenementBoucle(etat, evenement))
    journaliserBoucle(etat, "ressenti", string.format("%s %d%%",
        reaction.emotion, math.floor(reaction.intensite + 0.5)))
    local simulation = simulerZonesBoucle(etat, evenement, reaction,
        options, perception)
    journaliserBoucle(etat, "monde_virtuel",
        "zones memoire/projection/miroir simulees pendant le vecu")
    local objectifs = objectifsTroisCerveauxBoucle(etat, evenement,
        simulation, perception)
    local monologue = composerMonologueBoucle(etat, evenement, perception,
        reaction, simulation, objectifs)
    etat.monologue[#etat.monologue + 1] = {id = identifiant, texte = monologue,
        jour = etat.temps.jour, source = evenement.source}
    while #etat.monologue > 200 do table.remove(etat.monologue, 1) end
    journaliserBoucle(etat, "monologue", monologue)
    journaliserBoucle(etat, "objectif",
        objectifs.retenu.cerveau .. " : " .. objectifs.retenu.texte)
    local morceauxMorale = {}
    if evenement.action_proposee then
        morceauxMorale[#morceauxMorale + 1] = texteBoucle(evenement.action_proposee)
    end
    if evenement.texte then
        morceauxMorale[#morceauxMorale + 1] = texteBoucle(evenement.texte)
    end
    return {id = identifiant, evenement = evenement, perception = perception,
        reaction = reaction, simulation = simulation, objectifs = objectifs,
        monologue = monologue,
        morale = evaluerMoraleBoucle(table.concat(morceauxMorale, " "), options),
        avatar_avant = copierProfondBoucle(etat.avatar_petit_cerveau),
        interruptions_pendant_perception = 0}
end

local function controlerAvatarBoucle(etat, changement)
    changement = changement or {}
    for _, k in ipairs({"etat", "humeur", "posture", "lieu", "objectif"}) do
        if changement[k] ~= nil then
            etat.avatar_petit_cerveau[k] = texteBoucle(changement[k])
        end
    end
    etat.avatar_petit_cerveau.dernier_changement = {par = "conscient",
        jour = etat.temps.jour, changement = copierProfondBoucle(changement)}
    journaliserBoucle(etat, "avatar",
        "le conscient modifie l avatar du petit cerveau")
    return copierProfondBoucle(etat.avatar_petit_cerveau)
end

-- Modulation pendant l'enregistrement, sans interruption du conscient ;
-- un état maintenu actif s'efface puis est reconstruit renforcé.
local function modulerAvatarBoucle(etat, souvenir, consequence)
    local avatar = etat.avatar_petit_cerveau
    avatar.modulations_pendant_enregistrement =
        avatar.modulations_pendant_enregistrement + 1
    if souvenir.reaction then avatar.humeur = souvenir.reaction.emotion end
    local reussite = consequence.reussite
    avatar.etat = reussite >= 0.65 and "renforce"
        or (reussite <= 0.35 and "fragilise" or "present")
    avatar.posture = "module l identite pendant l enregistrement, "
        .. "sans interrompre le conscient"
    local morceaux = {}
    for i = 1, math.min(3, #(souvenir.concepts or {})) do
        morceaux[i] = souvenir.concepts[i]
    end
    local cle = #morceaux > 0 and table.concat(morceaux, "-") or "experience"
    local actif = avatar.etats_actifs[cle]
    if actif == nil then
        actif = {cle = cle, activations = 0, charge = 0, effacements = 0,
            reconstructions = 0, dernier_jour = etat.temps.jour,
            en_attente_reconstruction = false}
        avatar.etats_actifs[cle] = actif
    end
    actif.activations = actif.activations + 1
    actif.charge = clampBoucle(actif.charge + 34, 0, 100)
    actif.dernier_jour = etat.temps.jour
    if actif.charge >= 100 and actif.activations >= 3 then
        actif.charge = 0
        actif.effacements = actif.effacements + 1
        actif.en_attente_reconstruction = true
        avatar.etat = "efface-puis-a-reconstruire"
    elseif actif.en_attente_reconstruction then
        actif.en_attente_reconstruction = false
        actif.reconstructions = actif.reconstructions + 1
        actif.charge = 55
        avatar.reconstructions = avatar.reconstructions + 1
        avatar.etat = "reconstruit-renforce"
        for i, v in ipairs(avatar.valeur_identitaire) do
            avatar.valeur_identitaire[i] = arrondirBoucle(clampBoucle(
                v + ((i % 2 == 0) and -0.015 or 0.015), -1, 1))
        end
    end
    journaliserBoucle(etat, "enregistrement",
        "modulation identitaire pendant l enregistrement : " .. cle)
    return copierProfondBoucle(avatar)
end

local function apprendreBoucleEtat(etat, preparation, action, consequence)
    local signal = clampBoucle(consequence.reussite or 0.5, 0, 1)
    local ecart = signal - 0.5
    local conceptsAction = conceptsBoucle(action .. " "
        .. texteBoucle(preparation.evenement.texte))
    local facteurs = {{"conscient", 1.0}, {"subconscient", 0.65},
        {"petit_cerveau", #preparation.morale.conflits > 0 and -1.0 or 0.4}}
    for _, paire in ipairs(facteurs) do
        local zone = etat.apprentissage[paire[1]]
        zone.experiences = zone.experiences + 1
        for _, c in ipairs(conceptsAction) do
            zone.poids[c] = arrondirBoucle(clampBoucle(
                (zone.poids[c] or 0) + zone.vitesse * ecart * paire[2], -2, 2))
        end
    end
    for _, c in ipairs(conceptsAction) do
        etat.apprentissage.preferences[c] = arrondirBoucle(clampBoucle(
            (etat.apprentissage.preferences[c] or 0) + ecart * 0.22, -2, 2))
    end
    local emotion = preparation.reaction.emotion
    etat.apprentissage.ressentis_futurs[emotion] = arrondirBoucle(clampBoucle(
        (etat.apprentissage.ressentis_futurs[emotion] or 0) + ecart * 0.35,
        -2, 2))
    local competence = consequence.competence
        or preparation.evenement.competence
    if competence then
        local facilite = etat.description.facilites_heritees[competence] or 0
        local avant = etat.apprentissage.competences[competence] or 0
        etat.apprentissage.competences[competence] = arrondirBoucle(
            clampBoucle(avant + ecart * 0.08 * (1 + facilite), 0, 1))
    end
    local direction = #preparation.morale.conflits > 0 and -1 or 1
    local avatar = etat.avatar_petit_cerveau
    for i, v in ipairs(avatar.valeur_identitaire) do
        local cible = direction * ((i - 1) % 3 == 0 and 0.65 or 0.25)
        avatar.valeur_identitaire[i] = arrondirBoucle(clampBoucle(
            v + (cible - v) * 0.02 * (0.5 + math.abs(ecart)), -1, 1))
    end
    return {signal = signal, ecart = arrondirBoucle(ecart),
        concepts = conceptsAction,
        zones = copierProfondBoucle(etat.apprentissage),
        conflit_valeurs_lu = #preparation.morale.conflits > 0}
end

local function formerInformationGlobaleBoucle(etat)
    local seuil = etat.parametres.seuil_information_globale
    local similariteMin = etat.parametres.similarite_information_globale
    for _, ref in ipairs(etat.resumes_supprimes) do
        local semblables = 0
        for _, r in ipairs(etat.resumes_supprimes) do
            if similariteBoucle(ref.concepts, r.concepts) >= similariteMin then
                semblables = semblables + 1
            end
        end
        if semblables >= seuil then
            local valeur = {
                id = "information-globale-"
                    .. (#etat.informations_globales + 1),
                texte = "Valeur reconstruite apres repetitions : "
                    .. (ref.regle or ref.resume),
                concepts = copierListe(ref.concepts),
                nombre_resumes = semblables, jour = etat.temps.jour}
            etat.informations_globales[#etat.informations_globales + 1] = valeur
            local valeursAvatar = etat.avatar_petit_cerveau.valeurs
            valeursAvatar[#valeursAvatar + 1] = valeur.texte
            etat.compteur_souvenirs = etat.compteur_souvenirs + 1
            etat.souvenirs[#etat.souvenirs + 1] = appliquerRegleTagBoucle({
                id = "souvenir-" .. etat.compteur_souvenirs,
                texte = valeur.texte, resume = valeur.texte,
                concepts = valeur.concepts, mots_cles = valeur.concepts,
                niveau = 10, source = "information-recue", confiance = 0.72,
                artificiel = true, cree_jour = etat.temps.jour,
                dernier_rappel_jour = etat.temps.jour, jours_repenses = {}})
            journaliserBoucle(etat, "enregistrement", valeur.texte)
            return valeur
        end
    end
    return nil
end

local function enregistrerSouvenirBoucle(etat, preparation, action,
                                         consequence, options)
    local evenement = preparation.evenement
    local texteComplet = texteBoucle(evenement.texte
        or evenement.description or action)
    local resume = texteComplet
    if #texteComplet > 110 then
        resume = texteComplet:sub(1, 107) .. "..."
    end
    local moraleResume = evaluerMoraleBoucle(resume, options)
    local moraleComplete = evaluerMoraleBoucle(
        texteComplet .. " " .. action, options)
    if #moraleResume.conflits > 0 and #moraleComplete.conflits > 0
        and evenement.source == "vecu" then
        local supprime = {
            id = "resume-supprime-" .. (#etat.resumes_supprimes + 1),
            resume = resume, texte = texteComplet,
            concepts = conceptsBoucle(texteComplet),
            regle = moraleComplete.conflits[1].regle,
            jour = etat.temps.jour, source = evenement.source}
        etat.resumes_supprimes[#etat.resumes_supprimes + 1] = supprime
        journaliserBoucle(etat, "enregistrement",
            "resume conserve par le subconscient apres conflit")
        formerInformationGlobaleBoucle(etat)
        return {garde = false, resume_supprime = supprime,
            validation = {resume = moraleResume, complet = moraleComplete}}
    end
    local confianceDefaut = 0.55
    if evenement.source == "vecu" then confianceDefaut = 0.92 end
    if evenement.source == "information-recue" then confianceDefaut = 0.68 end
    etat.compteur_souvenirs = etat.compteur_souvenirs + 1
    local souvenir = appliquerRegleTagBoucle({
        id = "souvenir-" .. etat.compteur_souvenirs,
        texte = texteComplet, resume = resume,
        concepts = conceptsBoucle(texteComplet .. " " .. action .. " "
            .. consequence.description),
        mots_cles = conceptsBoucle(texteComplet), niveau = 1,
        source = evenement.source,
        confiance = clampBoucle(evenement.confiance or confianceDefaut, 0, 1),
        contexte = {lieu = etat.corps.lieu,
            interlocuteur = evenement.interlocuteur,
            capteurs = copierProfondBoucle(preparation.perception.capteurs),
            sens = copierProfondBoucle(preparation.perception.sens
                or preparation.perception.capteurs),
            effets_sens = copierProfondBoucle(
                preparation.perception.effets_sens or {})},
        reaction = copierProfondBoucle(preparation.reaction),
        monologue = preparation.monologue, action = texteBoucle(action),
        consequence = copierProfondBoucle(consequence),
        attribution = evenement.source == "vecu"
            and ((preparation.perception
                and preparation.perception.attribution_sens)
                or "c est moi qui ai vecu cela")
            or ("source distinguee : " .. evenement.source),
        cree_jour = etat.temps.jour,
        dernier_rappel_jour = etat.temps.jour,
        jours_repenses = {etat.temps.jour},
        representations = {
            petit_cerveau = {
                valence = consequence.reussite >= 0.5
                    and "positive" or "negative",
                force = math.abs(consequence.reussite - 0.5) * 2},
            subconscient = {
                valence = preparation.reaction.emotion == "joie"
                    and "positive" or "negative",
                force = preparation.reaction.intensite / 100},
        },
    })
    etat.souvenirs[#etat.souvenirs + 1] = souvenir
    etat.sources[evenement.source] =
        (etat.sources[evenement.source] or 0) + 1
    journaliserBoucle(etat, "enregistrement", string.format(
        "souvenir %s source=%s niveau=1 tag=%s",
        souvenir.id, souvenir.source, souvenir.tag))
    return {garde = true, souvenir = souvenir,
        validation = {resume = moraleResume, complet = moraleComplete}}
end

local function accomplirExperienceBoucle(etat, preparation, action,
                                         consequence, options)
    options = options or {}
    local meilleur = preparation.simulation.meilleur_scenario or {}
    action = texteBoucle(action or meilleur.action or "observer")
    if type(consequence) == "string" then
        consequence = {description = consequence}
    end
    consequence = copierProfondBoucle(consequence or {})
    consequence.description = texteBoucle(
        consequence.description or "consequence observee")
    consequence.reussite = clampBoucle(consequence.reussite or 0.62, 0, 1)
    local moraleAction = evaluerMoraleBoucle(action, options)
    local actionExecutee, bloquee = action, false
    if #moraleAction.conflits > 0
        and not options.autoriser_action_interdite then
        bloquee = true
        actionExecutee =
            "refuser l action interdite et chercher une reparation"
        consequence.description = "action bloquee par le petit cerveau : "
            .. moraleAction.conflits[1].regle
        consequence.reussite = math.max(consequence.reussite, 0.58)
    end
    journaliserBoucle(etat, "action", actionExecutee)
    local actionNorm = normaliser(actionExecutee)
    if contientPhrase(actionNorm, "manger")
        or contientPhrase(actionNorm, "repas") then
        etat.corps.faim = clampBoucle(etat.corps.faim - 35, 0, 100)
        etat.corps.energie = clampBoucle(etat.corps.energie + 18, 0, 100)
    end
    if contientPhrase(actionNorm, "dormir")
        or contientPhrase(actionNorm, "repos") then
        etat.corps.fatigue = clampBoucle(etat.corps.fatigue - 30, 0, 100)
        etat.corps.energie = clampBoucle(etat.corps.energie + 15, 0, 100)
    end
    if contientPhrase(actionNorm, "marcher")
        or contientPhrase(actionNorm, "aller")
        or contientPhrase(actionNorm, "deplacer") then
        etat.corps.position.x = (etat.corps.position.x or 0) + 1
        etat.corps.energie = clampBoucle(etat.corps.energie - 4, 0, 100)
        etat.corps.fatigue = clampBoucle(etat.corps.fatigue + 3, 0, 100)
    end
    synchroniserSensDepuisCorpsBoucle(etat)
    journaliserBoucle(etat, "consequence", consequence.description)
    local enregistrement = enregistrerSouvenirBoucle(etat, preparation,
        actionExecutee, consequence, options)
    local avatar
    if enregistrement.souvenir then
        avatar = modulerAvatarBoucle(etat, enregistrement.souvenir,
            consequence)
    else
        avatar = copierProfondBoucle(etat.avatar_petit_cerveau)
    end
    local apprentissage = apprendreBoucleEtat(etat, preparation,
        actionExecutee, consequence)
    local culpabiliteAvant = etat.culpabilite.valeur
    local delta = moraleAction.culpabilite_delta
        + preparation.morale.culpabilite_delta
    if delta ~= 0 then
        etat.culpabilite.valeur = clampBoucle(
            etat.culpabilite.valeur + delta, 0, 100)
        etat.culpabilite.causes[#etat.culpabilite.causes + 1] = {
            jour = etat.temps.jour, cause = action, delta = delta}
    end
    local texteReparation = normaliser(
        actionExecutee .. " " .. consequence.description)
    if contientPhrase(texteReparation, "reparer")
        or contientPhrase(texteReparation, "excuse")
        or contientPhrase(texteReparation, "compenser")
        or contientPhrase(texteReparation, "corriger") then
        etat.culpabilite.valeur = clampBoucle(
            etat.culpabilite.valeur - 18, 0, 100)
        etat.culpabilite.reparations[#etat.culpabilite.reparations + 1] = {
            jour = etat.temps.jour, action = actionExecutee,
            baisse = arrondirBoucle(
                culpabiliteAvant - etat.culpabilite.valeur, 3)}
    end
    ajouterPredictionBoucleEtat(etat, "lieu", etat.corps.lieu, 0.72)
    journaliserBoucle(etat, "adaptation",
        "apprentissage trois zones, identite et ressentis futurs ajustes")
    return {
        id = preparation.id, perception = preparation.perception,
        reaction = preparation.reaction, simulation = preparation.simulation,
        monologue = preparation.monologue, objectifs = preparation.objectifs,
        action_demandee = action, action_executee = actionExecutee,
        action_bloquee = bloquee, consequence = consequence,
        enregistrement = enregistrement, avatar = avatar,
        apprentissage = apprentissage,
        culpabilite = copierProfondBoucle(etat.culpabilite),
        etapes = copierListe(NoyauConscience.ETAPES_BOUCLE),
    }
end

local function vivreBoucleEtat(etat, evenement, options)
    options = options or {}
    evenement = evenement or {}
    if type(evenement) == "string" then evenement = {texte = evenement} end
    local preparation = preparerExperienceBoucle(etat, evenement, options)
    local meilleur = preparation.simulation.meilleur_scenario or {}
    local action = options.action or evenement.action
        or evenement.action_proposee or meilleur.action
    local consequence = options.consequence or evenement.consequence
        or {description = "consequence observee apres l action",
            reussite = 0.62}
    return accomplirExperienceBoucle(etat, preparation, action,
        consequence, options)
end

local function reverBoucleEtat(etat, options)
    local candidats = {}
    for _, s in ipairs(etat.souvenirs) do
        if s.source == "vecu" or s.source == "information-recue" then
            candidats[#candidats + 1] = s
        end
    end
    if #candidats == 0 then candidats = etat.souvenirs end
    local choisis = {}
    if #candidats > 0 then
        local i = math.floor(aleatoireDeterministeBoucle(etat, "reve-a")
            * #candidats) % #candidats + 1
        choisis[#choisis + 1] = candidats[i]
        if #candidats > 1 then
            local j = math.floor(aleatoireDeterministeBoucle(etat, "reve-b")
                * #candidats) % #candidats + 1
            if j == i then j = j % #candidats + 1 end
            choisis[#choisis + 1] = candidats[j]
        end
    end
    local histoire
    if #choisis > 0 then
        local resumes = {}
        for _, s in ipairs(choisis) do resumes[#resumes + 1] = s.resume end
        histoire = "Je revais a partir de mon vecu : "
            .. table.concat(resumes, " Puis, dans le reve, ") .. "."
    else
        histoire = "Je revais d un lieu calme, sans souvenir assez consolide."
    end
    local optionsReve = copierProfondBoucle(options or {})
    optionsReve.consequence = {description =
        "reve marque comme reve, rappel partiel", reussite = 0.55}
    local cycle = vivreBoucleEtat(etat, {texte = histoire, source = "reve",
        confiance = 0.42,
        action_proposee = "observer le reve sans le confondre avec le vecu"},
        optionsReve)
    local sourcesReve = {}
    for _, s in ipairs(choisis) do sourcesReve[#sourcesReve + 1] = s.id end
    local reve = {id = "reve-" .. (#etat.sommeil.reves + 1),
        histoire = histoire, source = "reve",
        souvenirs_sources = sourcesReve, jour = etat.temps.jour,
        rappel = histoire:sub(1, math.max(40,
            math.floor(#histoire * 0.55))) .. "..."}
    etat.sommeil.dernier_reve = reve
    etat.sommeil.reves[#etat.sommeil.reves + 1] = reve
    while #etat.sommeil.reves > 50 do table.remove(etat.sommeil.reves, 1) end
    return {reve = reve, cycle = cycle}
end

local function consoliderBoucleEtat(etat)
    etat.sommeil.consolidations = etat.sommeil.consolidations + 1
    local promus, attenues = 0, 0
    for _, s in ipairs(etat.souvenirs) do
        if (s.niveau or 1) < 10 then
            local age = etat.temps.jour
                - (s.dernier_rappel_jour or s.cree_jour or 0)
            if #(s.jours_repenses or {}) >= 3 and age <= 2 then
                s.niveau = clampBoucle(s.niveau + 0.08, 0, 10)
                promus = promus + 1
            elseif age > 7 then
                s.niveau = clampBoucle(
                    s.niveau - math.min(0.35, age / 120), 0, 10)
                attenues = attenues + 1
            end
            appliquerRegleTagBoucle(s)
        end
    end
    journaliserBoucle(etat, "adaptation", string.format(
        "consolidation promus=%d attenues=%d", promus, attenues))
    return {promus = promus, attenues = attenues,
        consolidations = etat.sommeil.consolidations}
end

local function avancerTempsBoucleEtat(etat, duree, options)
    options = options or {}
    local jours = 0
    if type(duree) == "number" then
        jours = duree
    elseif type(duree) == "table" then
        jours = nombreBoucle(duree.jours, 0)
            + nombreBoucle(duree.minutes, 0) / 1440
    end
    jours = math.max(0, jours)
    local joursEntiers = math.floor(jours)
    local fraction = jours - joursEntiers
    local reves, consolidations = {}, {}
    local function avancer(part)
        etat.temps.jour = etat.temps.jour + part
        etat.temps.jours_vecus = etat.temps.jours_vecus + part
        etat.temps.age_annees = arrondirBoucle(etat.description.age
            + etat.temps.jours_vecus / 365.25)
        etat.temps.stade = stadeBoucle(etat.temps.age_annees)
        for _, nom in ipairs(EMOTIONS_BOUCLE) do
            local demi = DEMI_VIES_BOUCLE[nom] or 1.2
            local e = etat.emotions[nom]
            e.intensite = arrondirBoucle(
                e.intensite * (0.5 ^ (part / demi)), 3)
        end
        for motif, valeur in pairs(etat.motifs) do
            etat.motifs[motif] = arrondirBoucle(clampBoucle(
                valeur + (18 - valeur) * math.min(1, part * 0.22),
                0, 100), 3)
        end
        local avant = etat.culpabilite.valeur
        etat.culpabilite.valeur = arrondirBoucle(clampBoucle(
            avant * (0.5 ^ (part / 7)), 0, 100), 3)
        if avant > etat.culpabilite.valeur then
            etat.culpabilite.derniere_baisse_jour = etat.temps.jour
        end
        etat.corps.faim = clampBoucle(etat.corps.faim + part * 18, 0, 100)
        etat.corps.fatigue = clampBoucle(
            etat.corps.fatigue + part * 22, 0, 100)
        etat.corps.energie = clampBoucle(
            etat.corps.energie - part * 12, 0, 100)
        for _, s in ipairs(etat.souvenirs) do
            if (s.niveau or 1) < 10 then
                local age = etat.temps.jour
                    - (s.dernier_rappel_jour or s.cree_jour or 0)
                if age > 1 then
                    s.niveau = clampBoucle(
                        s.niveau - part / (8 + s.niveau * 9), 0, 10)
                end
                appliquerRegleTagBoucle(s)
            end
        end
        for _, actif in pairs(etat.avatar_petit_cerveau.etats_actifs) do
            actif.charge = clampBoucle(actif.charge - part * 9, 0, 100)
        end
        if part >= 0.99 then
            etat.sommeil.dort = true
            etat.sommeil.minutes_aujourdhui = 480
            consolidations[#consolidations + 1] = consoliderBoucleEtat(etat)
            reves[#reves + 1] = reverBoucleEtat(etat, options).reve
            etat.sommeil.dort = false
            etat.corps.fatigue = clampBoucle(
                etat.corps.fatigue - 55, 0, 100)
            etat.corps.energie = clampBoucle(
                etat.corps.energie + 38, 0, 100)
        end
        synchroniserSensDepuisCorpsBoucle(etat)
    end
    for _ = 1, joursEntiers do avancer(1) end
    if fraction > 0 then avancer(fraction) end
    etat.temps.minute = math.floor(
        (etat.temps.minute + jours * 1440) % 1440)
    journaliserBoucle(etat, "adaptation", string.format(
        "%s jour(s) simules, sommeil et consolidation inclus",
        texteBoucle(jours)))
    return {jours = jours, reves = reves, consolidations = consolidations,
        culpabilite = copierProfondBoucle(etat.culpabilite),
        temps = copierProfondBoucle(etat.temps)}
end

local function reparerCulpabiliteBoucleEtat(etat, action, options)
    local avant = etat.culpabilite.valeur
    local optionsReparation = copierProfondBoucle(options or {})
    optionsReparation.consequence = {description =
        "reparation accomplie et consequence observee", reussite = 0.82}
    local cycle = vivreBoucleEtat(etat, {
        texte = "Reparation : " .. texteBoucle(action), source = "vecu",
        action_proposee = action}, optionsReparation)
    return {avant = avant, apres = etat.culpabilite.valeur,
        baisse = arrondirBoucle(avant - etat.culpabilite.valeur, 3),
        cycle = cycle}
end

local function repondreBoucleEtat(etat, message, options)
    local norm = normaliser(message)
    local preparation = preparerExperienceBoucle(etat, {
        texte = message, source = "vecu", action_proposee = "repondre"},
        options)
    local reponse
    if contientPhrase(norm, "qui es tu") or contientPhrase(norm, "ton nom")
        or contientPhrase(norm, "comment tu t appelles") then
        reponse = "Je suis " .. etat.description.nom .. "."
    elseif contientPhrase(norm, "quel age")
        or contientPhrase(norm, "ton age") then
        reponse = string.format("J ai %d ans.",
            math.floor(etat.temps.age_annees))
    else
        local rappels = chercherSouvenirsBoucleEtat(etat, message,
            {source = "vecu", limite = 1})
        if contientPhrase(norm, "souviens") or contientPhrase(norm, "vecu")
            or contientPhrase(norm, "passe")
            or contientPhrase(norm, "hier") then
            if #rappels > 0 then
                reponse = "Je me souviens de ceci, que j ai vecu : "
                    .. rappels[1].souvenir.resume
            else
                reponse = "Je n ai pas de souvenir vecu de cela ; "
                    .. "je ne vais pas l inventer."
            end
        elseif #rappels > 0 and rappels[1].similarite >= 0.35 then
            reponse = "Cela me rappelle ce que j ai vecu : "
                .. rappels[1].souvenir.resume
                .. " Mon objectif actuel est "
                .. preparation.objectifs.retenu.texte .. "."
        else
            reponse = "Je te lis. Mon ressenti dominant est "
                .. preparation.reaction.emotion
                .. ", et mon objectif actuel est "
                .. preparation.objectifs.retenu.texte .. "."
        end
    end
    local cycle = accomplirExperienceBoucle(etat, preparation,
        "repondre : " .. reponse,
        {description = "reponse envoyee", reussite = 0.66}, options)
    return {reponse = reponse, cycle = cycle}
end

local function indicateursBoucleEtat(etat)
    local zones = etat.monde_interieur.zones
    local charges = {zones.memoire.charge, zones.projection.charge,
        zones.miroir.charge}
    local sourcesDistinctes = 0
    for _, s in ipairs(NoyauConscience.SOURCES_BOUCLE) do
        for _, souvenir in ipairs(etat.souvenirs) do
            if souvenir.source == s then
                sourcesDistinctes = sourcesDistinctes + 1
                break
            end
        end
    end
    local preferences = 0
    for _ in pairs(etat.apprentissage.preferences) do
        preferences = preferences + 1
    end
    local predictionsVerifiees = 0
    for _, p in ipairs(etat.predictions) do
        if p.statut == "verifiee" then
            predictionsVerifiees = predictionsVerifiees + 1
        end
    end
    return {
        note = "Indicateurs fonctionnels observables seulement ; aucune "
            .. "preuve d experience subjective reelle, aucun pourcentage "
            .. "de vraie conscience.",
        boucle = {evenements = etat.compteur_evenements,
            souvenirs = #etat.souvenirs,
            etapes_journalisees = #etat.journal,
            simultaneite_monde_virtuel = etat.monde_interieur.simultane_au_vecu},
        zones = {charges = {memoire = zones.memoire.charge,
                projection = zones.projection.charge,
                miroir = zones.miroir.charge},
            differenciation = arrondirBoucle(
                math.max(charges[1], charges[2], charges[3])
                - math.min(charges[1], charges[2], charges[3]), 2)},
        avatar = {
            controle_par_conscient =
                etat.avatar_petit_cerveau.controle_par_conscient,
            interruptions_conscient =
                etat.avatar_petit_cerveau.interruptions_conscient,
            modulations_pendant_enregistrement =
                etat.avatar_petit_cerveau.modulations_pendant_enregistrement,
            reconstructions = etat.avatar_petit_cerveau.reconstructions},
        sources = {distinctes = sourcesDistinctes,
            compteurs = copierProfondBoucle(etat.sources)},
        apprentissage = {
            experiences_trois_zones =
                etat.apprentissage.conscient.experiences
                + etat.apprentissage.subconscient.experiences
                + etat.apprentissage.petit_cerveau.experiences,
            preferences = preferences},
        attention = {capacite = etat.attention.capacite,
            contenus_actuels = #etat.attention.contenus},
        predictions = {total = #etat.predictions,
            verifiees = predictionsVerifiees},
        sommeil = {reves = #etat.sommeil.reves,
            consolidations = etat.sommeil.consolidations},
        culpabilite = copierProfondBoucle(etat.culpabilite),
        sens = couvertureSensBoucleEtat(etat),
    }
end

local function ablationBoucleEtat(etat, mecanisme)
    local copie = assurerEtatBoucle(copierProfondBoucle(etat))
    if mecanisme == "zones" then
        for _, nom in ipairs({"memoire", "projection", "miroir"}) do
            copie.monde_interieur.zones[nom].charge = 50
        end
    elseif mecanisme == "avatar" then
        copie.avatar_petit_cerveau.controle_par_conscient = false
        copie.avatar_petit_cerveau.modulations_pendant_enregistrement = 0
        copie.avatar_petit_cerveau.reconstructions = 0
    elseif mecanisme == "sources" then
        for _, s in ipairs(copie.souvenirs) do s.source = "vecu" end
        for _, s in ipairs(NoyauConscience.SOURCES_BOUCLE) do
            copie.sources[s] = s == "vecu" and #copie.souvenirs or 0
        end
    elseif mecanisme == "sens" then
        -- Retour aux 8 anciens capteurs : couverture 7/30, alias
        -- préservé mais toujours non compté. Pas de remigration :
        -- les indicateurs sont calculés sur cette copie réduite.
        local gardes = {}
        for _, cle in ipairs({"vue", "ouie", "toucher", "gout",
                "odorat", "proprioception", "equilibre",
                "interoception"}) do
            gardes[cle] = copie.corps.capteurs[cle]
        end
        copie.corps.capteurs = gardes
        return indicateursBoucleEtat(copie)
    elseif mecanisme == "apprentissage" then
        for _, z in ipairs({"conscient", "subconscient", "petit_cerveau"}) do
            copie.apprentissage[z].experiences = 0
        end
        copie.apprentissage.preferences = {}
    end
    return indicateursBoucleEtat(copie)
end

-- ------------------------------------- JSON canonique pur + persistance
--
-- Sérialiseur maison : clés triées, aucun espace, nombres canoniques à
-- 10 décimales maximum (zéros retirés), chaînes UTF-8 échappées au
-- minimum. Une table vide se sérialise « [] » ; une table dont les clés
-- sont exactement 1..n est un tableau, sinon un objet. L'analyseur
-- maison relit ce format (et tout JSON standard équivalent). Aller-
-- retour exact : exporter -> importer -> exporter redonne la même
-- chaîne, et toute altération casse la somme de contrôle FNV-1a.

local function echapperChaineJsonBoucle(s)
    local morceaux = {'"'}
    for i = 1, #s do
        local octet = s:byte(i)
        local c = s:sub(i, i)
        if c == '"' then
            morceaux[#morceaux + 1] = '\\"'
        elseif c == "\\" then
            morceaux[#morceaux + 1] = "\\\\"
        elseif octet == 10 then
            morceaux[#morceaux + 1] = "\\n"
        elseif octet == 13 then
            morceaux[#morceaux + 1] = "\\r"
        elseif octet == 9 then
            morceaux[#morceaux + 1] = "\\t"
        elseif octet < 32 then
            morceaux[#morceaux + 1] = string.format("\\u%04x", octet)
        else
            morceaux[#morceaux + 1] = c
        end
    end
    morceaux[#morceaux + 1] = '"'
    return table.concat(morceaux)
end

local function nombreJsonBoucle(v)
    if v == math.floor(v) and math.abs(v) < 1e15 then
        return string.format("%d", v)
    end
    local texte = string.format("%.10f", v)
    texte = texte:gsub("0+$", ""):gsub("%.$", "")
    if texte == "-0" then texte = "0" end
    return texte
end

local function jsonCanoniqueBoucle(v)
    local typeV = type(v)
    if v == nil then return "null" end
    if typeV == "boolean" then return v and "true" or "false" end
    if typeV == "number" then return nombreJsonBoucle(v) end
    if typeV == "string" then return echapperChaineJsonBoucle(v) end
    if typeV == "table" then
        local nombreCles = 0
        for _ in pairs(v) do nombreCles = nombreCles + 1 end
        if nombreCles == #v then
            local morceaux = {}
            for i = 1, #v do
                morceaux[i] = jsonCanoniqueBoucle(v[i])
            end
            return "[" .. table.concat(morceaux, ",") .. "]"
        end
        local cles = {}
        for k in pairs(v) do cles[#cles + 1] = texteBoucle(k) end
        table.sort(cles)
        local morceaux = {}
        for _, k in ipairs(cles) do
            morceaux[#morceaux + 1] = echapperChaineJsonBoucle(k) .. ":"
                .. jsonCanoniqueBoucle(v[k])
        end
        return "{" .. table.concat(morceaux, ",") .. "}"
    end
    return "null"
end

local function encoderUtf8Boucle(code)
    if code < 128 then
        return string.char(code)
    elseif code < 2048 then
        return string.char(192 + math.floor(code / 64), 128 + code % 64)
    elseif code < 65536 then
        return string.char(224 + math.floor(code / 4096),
            128 + math.floor(code / 64) % 64, 128 + code % 64)
    end
    return string.char(240 + math.floor(code / 262144),
        128 + math.floor(code / 4096) % 64,
        128 + math.floor(code / 64) % 64, 128 + code % 64)
end

-- Analyseur JSON récursif descendant, code pur. Retourne la valeur, ou
-- nil + message d'erreur.
local function analyserJsonBoucle(texte)
    local position = 1
    local longueur = #texte
    local analyserValeur
    local function sauterEspaces()
        while position <= longueur do
            local c = texte:sub(position, position)
            if c == " " or c == "\t" or c == "\n" or c == "\r" then
                position = position + 1
            else
                break
            end
        end
    end
    local function analyserChaine()
        position = position + 1 -- guillemet ouvrant
        local morceaux = {}
        while position <= longueur do
            local c = texte:sub(position, position)
            if c == '"' then
                position = position + 1
                return table.concat(morceaux)
            elseif c == "\\" then
                local echappe = texte:sub(position + 1, position + 1)
                position = position + 2
                if echappe == "n" then morceaux[#morceaux + 1] = "\n"
                elseif echappe == "r" then morceaux[#morceaux + 1] = "\r"
                elseif echappe == "t" then morceaux[#morceaux + 1] = "\t"
                elseif echappe == "b" then morceaux[#morceaux + 1] = "\b"
                elseif echappe == "f" then morceaux[#morceaux + 1] = "\f"
                elseif echappe == "u" then
                    local hex = texte:sub(position, position + 3)
                    local code = tonumber(hex, 16)
                    if code == nil then return nil end
                    position = position + 4
                    if code >= 55296 and code <= 56319
                        and texte:sub(position, position + 1) == "\\u" then
                        local bas = tonumber(
                            texte:sub(position + 2, position + 5), 16)
                        if bas and bas >= 56320 and bas <= 57343 then
                            code = 65536 + (code - 55296) * 1024
                                + (bas - 56320)
                            position = position + 6
                        end
                    end
                    morceaux[#morceaux + 1] = encoderUtf8Boucle(code)
                else
                    morceaux[#morceaux + 1] = echappe
                end
            else
                morceaux[#morceaux + 1] = c
                position = position + 1
            end
        end
        return nil
    end
    local function analyserNombre()
        local debut = position
        while position <= longueur do
            local c = texte:sub(position, position)
            if c:match("[0-9%.eE%+%-]") then
                position = position + 1
            else
                break
            end
        end
        return tonumber(texte:sub(debut, position - 1))
    end
    analyserValeur = function()
        sauterEspaces()
        if position > longueur then return nil, "fin inattendue" end
        local c = texte:sub(position, position)
        if c == "{" then
            position = position + 1
            local objet = {}
            sauterEspaces()
            if texte:sub(position, position) == "}" then
                position = position + 1
                return objet
            end
            while true do
                sauterEspaces()
                if texte:sub(position, position) ~= '"' then
                    return nil, "cle attendue"
                end
                local cle = analyserChaine()
                if cle == nil then return nil, "chaine invalide" end
                sauterEspaces()
                if texte:sub(position, position) ~= ":" then
                    return nil, "deux-points attendu"
                end
                position = position + 1
                local valeur, erreur = analyserValeur()
                if erreur then return nil, erreur end
                objet[cle] = valeur
                sauterEspaces()
                local separateur = texte:sub(position, position)
                if separateur == "}" then
                    position = position + 1
                    return objet
                elseif separateur ~= "," then
                    return nil, "virgule ou accolade attendue"
                end
                position = position + 1
            end
        elseif c == "[" then
            position = position + 1
            local tableau = {}
            sauterEspaces()
            if texte:sub(position, position) == "]" then
                position = position + 1
                return tableau
            end
            while true do
                local valeur, erreur = analyserValeur()
                if erreur then return nil, erreur end
                tableau[#tableau + 1] = valeur
                sauterEspaces()
                local separateur = texte:sub(position, position)
                if separateur == "]" then
                    position = position + 1
                    return tableau
                elseif separateur ~= "," then
                    return nil, "virgule ou crochet attendu"
                end
                position = position + 1
            end
        elseif c == '"' then
            local chaine = analyserChaine()
            if chaine == nil then return nil, "chaine invalide" end
            return chaine
        elseif texte:sub(position, position + 3) == "true" then
            position = position + 4
            return true
        elseif texte:sub(position, position + 4) == "false" then
            position = position + 5
            return false
        elseif texte:sub(position, position + 3) == "null" then
            position = position + 4
            return nil
        end
        local nombre = analyserNombre()
        if nombre == nil then return nil, "valeur invalide" end
        return nombre
    end
    local valeur, erreur = analyserValeur()
    if erreur then return nil, erreur end
    sauterEspaces()
    if position <= longueur then
        return nil, "contenu en trop apres la valeur JSON"
    end
    return valeur
end

local function exporterEtatBoucleEtat(etat)
    local contenu = jsonCanoniqueBoucle(etat)
    return jsonCanoniqueBoucle({
        format = "boucle-fonctionnelle",
        version = NoyauConscience.VERSION_BOUCLE,
        somme_controle = fnvHexBoucle(contenu),
        etat = etat,
    })
end

local function importerEtatBoucleTexte(texteExporte)
    local paquet = texteExporte
    if type(texteExporte) == "string" then
        local erreur
        paquet, erreur = analyserJsonBoucle(texteExporte)
        if paquet == nil then
            return nil, "JSON invalide : " .. texteBoucle(erreur)
        end
    end
    if type(paquet) ~= "table"
        or paquet.format ~= "boucle-fonctionnelle"
        or type(paquet.etat) ~= "table" then
        return nil, "format d etat inconnu"
    end
    local contenu = jsonCanoniqueBoucle(paquet.etat)
    if fnvHexBoucle(contenu) ~= paquet.somme_controle then
        return nil, "somme de controle invalide"
    end
    return assurerEtatBoucle(copierProfondBoucle(paquet.etat))
end

-- ------------------------------------------------- méthodes de boucle

local function synchroniserCulpabiliteBoucle(self, etat)
    self.petit.culpabilite = etat.culpabilite.valeur
end

-- Boucle complète en un appel : vécu réel -> ressenti -> monde virtuel
-- pendant le vécu -> monologue -> objectif -> action -> conséquence ->
-- enregistrement -> adaptation. evenement : chaîne, ou table
-- {texte, source, action_proposee, actions_possibles, capteurs, lieu,
-- position, energie/faim/fatigue/douleur, interlocuteur, competence,
-- emotion, intensite, pertinence, observations, consequence}.
function NoyauConscience:vivre(evenement, options)
    local etat = assurerBoucle(self)
    local resultat = vivreBoucleEtat(etat, evenement, options)
    synchroniserCulpabiliteBoucle(self, etat)
    return resultat
end

-- Premier temps de la boucle en deux temps (l'hôte exécute ensuite
-- l'action dans le monde réel, puis rapporte la conséquence).
function NoyauConscience:preparerExperience(evenement, options)
    local etat = assurerBoucle(self)
    return preparerExperienceBoucle(etat, evenement, options)
end

-- Deuxième temps : action réellement tentée + conséquence réelle.
function NoyauConscience:accomplirExperience(preparation, action,
                                              consequence, options)
    local etat = assurerBoucle(self)
    local resultat = accomplirExperienceBoucle(etat, preparation, action,
        consequence, options)
    synchroniserCulpabiliteBoucle(self, etat)
    return resultat
end

function NoyauConscience:imaginer(texteImagine, options)
    options = copierProfondBoucle(options or {})
    options.consequence = options.consequence or {
        description = "resultat imagine, distingue du vecu", reussite = 0.55}
    return self:vivre({texte = texteImagine, source = "imagine",
        confiance = 0.55,
        action_proposee = options.action
            or "simuler sans agir dans le monde reel"}, options)
end

function NoyauConscience:recevoirInformation(texteInfo, options)
    options = copierProfondBoucle(options or {})
    options.consequence = options.consequence or {
        description = "information recue, pas vecue directement",
        reussite = 0.6}
    return self:vivre({texte = texteInfo, source = "information-recue",
        confiance = options.confiance or 0.68,
        action_proposee = "verifier puis ranger l information"}, options)
end

-- Lit un sens (copie) ; « interoception » rend l'alias agrégé.
function NoyauConscience:lireSensBoucle(cle)
    local etat = assurerBoucle(self)
    local sens = etat.corps.capteurs[cle]
    if sens == nil then return nil end
    return copierProfondBoucle(sens)
end

-- Écrit un sens (champs partiels acceptés : valeur, intensite,
-- fiabilite, seuil, adaptation, source ; catégorie/compte forcés).
-- Retourne le sens écrit, ou nil si clé inconnue.
function NoyauConscience:ecrireSensBoucle(cle, champs)
    local etat = assurerBoucle(self)
    return ecrireSensBoucleEtat(etat, cle, champs)
end

-- Couverture des 30 sens (alias exclu) : presents/total/ratio et
-- compte par catégorie.
function NoyauConscience:couvertureSensBoucle()
    local etat = assurerBoucle(self)
    return couvertureSensBoucleEtat(etat)
end

-- Migration ajout seulement depuis les 8 anciens capteurs, appliquée
-- à l'état courant sans écraser les sens présents. Sans argument,
-- migre l'état courant ; avec une table d'anciens capteurs, la
-- fusionne en ajout seulement. Retourne la couverture.
function NoyauConscience:migrerSensBoucle(anciens)
    local etat = assurerBoucle(self)
    if type(anciens) == "table" then
        local migres = migrerSensDepuisAnciensBoucle(anciens)
        for cle, sens in pairs(migres) do
            if etat.corps.capteurs[cle] == nil then
                etat.corps.capteurs[cle] = sens
            end
        end
    end
    migrerSensBoucleEtat(etat)
    return couvertureSensBoucleEtat(etat)
end

function NoyauConscience:percevoirBoucle(evenement)
    local etat = assurerBoucle(self)
    if type(evenement) == "string" then evenement = {texte = evenement} end
    return percevoirBoucleEtat(etat, evenement or {})
end

function NoyauConscience:evaluerMoraleBoucle(texteAction, options)
    return evaluerMoraleBoucle(texteAction, options)
end

-- Le conscient contrôle l'avatar mental du petit cerveau à tout moment.
function NoyauConscience:controlerAvatarPetitCerveau(changement)
    local etat = assurerBoucle(self)
    return controlerAvatarBoucle(etat, changement)
end

function NoyauConscience:chercherSouvenirsBoucle(requete, options)
    local etat = assurerBoucle(self)
    return chercherSouvenirsBoucleEtat(etat, requete, options)
end

function NoyauConscience:ajouterPredictionBoucle(cle, valeurPrevue,
                                                 confiance)
    local etat = assurerBoucle(self)
    return ajouterPredictionBoucleEtat(etat, cle, valeurPrevue, confiance)
end

function NoyauConscience:reverBoucle(options)
    local etat = assurerBoucle(self)
    local resultat = reverBoucleEtat(etat, options)
    synchroniserCulpabiliteBoucle(self, etat)
    return resultat
end

function NoyauConscience:consoliderBoucle()
    local etat = assurerBoucle(self)
    return consoliderBoucleEtat(etat)
end

-- Rattrapage : chaque jour entier = sommeil + rêve + consolidation,
-- culpabilité décroissante (demi-vie 7 jours), émotions qui retombent.
function NoyauConscience:avancerTempsBoucle(duree, options)
    local etat = assurerBoucle(self)
    local resultat = avancerTempsBoucleEtat(etat, duree, options)
    synchroniserCulpabiliteBoucle(self, etat)
    return resultat
end

function NoyauConscience:reparerCulpabiliteBoucle(action, options)
    local etat = assurerBoucle(self)
    local resultat = reparerCulpabiliteBoucleEtat(etat, action, options)
    synchroniserCulpabiliteBoucle(self, etat)
    return resultat
end

function NoyauConscience:repondreBoucle(message, options)
    local etat = assurerBoucle(self)
    local resultat = repondreBoucleEtat(etat, message, options)
    synchroniserCulpabiliteBoucle(self, etat)
    return resultat
end

function NoyauConscience:indicateursBoucle()
    local etat = assurerBoucle(self)
    return indicateursBoucleEtat(etat)
end

function NoyauConscience:ablationBoucle(mecanisme)
    local etat = assurerBoucle(self)
    return ablationBoucleEtat(etat, mecanisme)
end

-- Persistance exacte : l'hôte sauvegarde cette chaîne où il veut.
function NoyauConscience:exporterEtatBoucle()
    local etat = assurerBoucle(self)
    return exporterEtatBoucleEtat(etat)
end

-- Restaure l'état de boucle de cette instance. Retourne true, ou
-- nil + message (format inconnu, JSON invalide, somme de contrôle).
function NoyauConscience:restaurerEtatBoucle(texteExporte)
    local etat, erreur = importerEtatBoucleTexte(texteExporte)
    if etat == nil then return nil, erreur end
    self.boucleEtat = etat
    synchroniserCulpabiliteBoucle(self, etat)
    return true
end

-- Crée une instance neuve depuis un export. Retourne l'instance, ou
-- nil + message si l'export est invalide ou altéré.
function NoyauConscience.importerEtatBoucle(texteExporte)
    local etat, erreur = importerEtatBoucleTexte(texteExporte)
    if etat == nil then return nil, erreur end
    local desc = etat.description
    local instance = NoyauConscience.creer({
        nom = desc.nom, genre = desc.genre, age = desc.age,
        traits = desc.traits, valeurs = desc.valeurs,
        aspiration = desc.aspiration, competences = desc.competences,
        facilitesHeritees = desc.facilites_heritees,
        environnement = desc.environnement, objectifs = desc.objectifs,
    })
    instance.boucleEtat = etat
    synchroniserCulpabiliteBoucle(instance, etat)
    return instance
end


-- ---------------------------------------------------------------------- démo
-- Démo seulement si le fichier est exécuté directement, jamais en module.

local function demonstration()
    local ok, echecs = 0, 0
    local function verifier(nom, condition)
        if condition then
            ok = ok + 1
            print("[OK]    " .. nom)
        else
            echecs = echecs + 1
            print("[ÉCHEC] " .. nom)
        end
    end
    -- Personnages entièrement fictifs, inventés pour cette démo.
    local descLina = {
        nom = "Lina", genre = "femme", age = 34,
        traits = {"curieuse", "patiente"}, valeurs = {"honnêteté", "entraide"},
        aspiration = "cartographier les forêts du Nord",
        competences = {cartographie = 0.8, dessin = 0.6},
        facilitesHeritees = {orientation = 0.7},
        environnement = "un atelier fictif et lumineux près d'une rivière",
        ancrage = "femme", objectifs = {"terminer la carte fictive de la vallée"},
    }
    local descTheo = {
        nom = "Théo", genre = "homme", age = 36,
        traits = {"pratique"}, valeurs = {"honnêteté", "entraide"},
        aspiration = "construire des ponts de bois",
        competences = {bricolage = 0.85},
        facilitesHeritees = {orientation = 0.5, menuiserie = 0.6},
        environnement = "le même atelier fictif", ancrage = "homme",
        objectifs = {"réparer le pont fictif"},
    }
    local lina = NoyauConscience.creer(descLina)
    local theo = NoyauConscience.creer(descTheo)
    print("== Démo noyau conscience (Lua) — personnages fictifs ==")
    print("Monologue : " .. lina:cycle(1))
    lina:cycle(1, {"Journée fictive de cartographie dans l'atelier."})
    local dom, val = lina:emotionDominante()
    print(string.format("Émotion dominante %s (%.0f) ; étape %s", dom, val, lina:etapeVie()))

    -- Mémoire, tag, atténuation, montée 1→10 en 36 jours repensés.
    lina:memoriser("Premier matin fictif dans l'atelier, la carte de la vallée est commencée.",
        "premier matin dans l'atelier fictif", {"atelier"}, "joie", 0.9)
    local memoireAtelier = lina.subconscient.memoires[#lina.subconscient.memoires]
    local original = memoireAtelier.contenu
    local forceDepart = lina:forceMemoire(memoireAtelier)
    for _ = 1, 9 do
        lina:cycle(1)
        lina:repenser("atelier")
    end
    lina:cycle(13)
    verifier("atténuation Fibonacci : la force baisse sans repenser",
        lina:forceMemoire(memoireAtelier) < forceDepart)
    verifier("sensation d'âge : vieux après 22 jours",
        lina:sensationAge(memoireAtelier) == "vieux")
    for _ = 1, 27 do
        lina:cycle(1)
        lina:repenser("atelier")
    end
    verifier("niveau 10 après 36 jours repensés", lina:niveauMemoire(memoireAtelier) == 10)
    verifier("repenser ne modifie pas l'original", memoireAtelier.contenu == original)
    print("Repensé : " .. table.concat(lina:repenser("atelier"), " | "))

    -- Information globale : 100 résumés semblables à ≥ 70 %.
    local variantes = {"brume", "soleil", "vent", "pluie", "neige"}
    for i = 0, 99 do
        lina:memoriser("Observation fictive " .. i .. " du matin calme.",
            "matin calme bord riviere lumiere douce " .. variantes[i % #variantes + 1],
            {"matin"}, "calme", 0.5)
    end
    verifier("information globale après 100 résumés semblables", #lina.infosGlobales >= 1)
    print("Infos globales : " .. table.concat(lina.infosGlobales, " | "))

    -- Émotion plafonnée, règles, péché.
    lina:declencherEmotion("colère", 200, "le pont fictif est encore glissant")
    verifier("plafond Petit cerveau : colère ≤ 75", lina.emotions["colère"].valeur <= 75)
    verifier("émotion sans cause refusée", not lina:declencherEmotion("joie", 10, ""))
    local ev = lina:evaluerAction("tuer un animal pour le plaisir", false, false, true)
    verifier("règle : tuer sans survie refusé", not ev.autorise)
    ev = lina:evaluerAction("manger un repas", false, true, true)
    verifier("exception nourriture : manger autorisé", ev.autorise)
    local culpaAvant = lina.petit.culpabilite
    ev = lina:evaluerAction("remettre sans raison le travail fictif", false, false, true)
    verifier("péché paresse : permis mais culpabilité",
        ev.permis and contient(ev.peches, "paresse") and lina.petit.culpabilite > culpaAvant)

    -- Ancrage qui évolue, neurones miroirs, rêve, apprentissage.
    local soinAvant = lina.poidsReaction.soin
    for _ = 1, 20 do lina:enregistrerVecu("soin", 0.1) end
    verifier("ancrage : le vécu réoriente les poids",
        lina.poidsReaction.soin < soinAvant and lina.ancrageForce < 1)
    local idSoi = lina:enregistrerAction("terminer la carte fictive", "soi")
    local idAutre = lina:enregistrerAction("déplacer les outils fictifs", "Théo")
    local estMoi = lina:demanderAttribution(idSoi)
    local estAutre = lina:demanderAttribution(idAutre)
    verifier("neurones miroirs : attribution de soi", estMoi and not estAutre)
    local reve = lina:rever()
    verifier("rêve : formule et choix parmi 100, rappel partiel",
        reve ~= nil and reve.indiceFormule < 100 and reve.indiceChoix < 100
        and lina:rappelerReve() ~= "")
    print("Rêve rappelé : " .. lina:rappelerReve())
    local deltaConscient = lina:apprendre("conscient", "releve", 1, true)
    local deltaPetit = lina:apprendre("petit", "patience", 1, true)
    verifier("apprentissage trois zones : vitesses différentes",
        deltaConscient > deltaPetit and deltaPetit > 0)

    -- Discussion, réconciliation, friction réfléchissante.
    for _, ligne in ipairs(lina:discuter(theo, "l'horaire fictif de l'atelier",
        "commencer tôt le matin", "commencer tard le soir")) do
        print(ligne)
    end
    print(lina:reconcilier(theo, "l'horaire fictif de l'atelier",
        "pardon, j'ai haussé le ton ; alternons les horaires"))
    for _, ligne in ipairs(lina:reflechirApresConflit(theo,
        "l'horaire fictif de l'atelier", "le soir est son seul moment libre fictif",
        "j'ai répondu avant d'écouter")) do
        print(ligne)
    end

    -- Conversation cohérente.
    print("Lina : " .. lina:repondre(
        "Le pont de bois fictif près de l'atelier est glissant ce matin."))
    local r = lina:repondre("Comment tu t'appelles ?")
    print("Lina : " .. r)
    verifier("identité directe", r:find("Lina", 1, true) ~= nil)
    r = lina:repondre("Tu préfères cartographier ou dessiner ?")
    print("Lina : " .. r)
    verifier("choix X ou Y tranché", r:find("Je choisis", 1, true) ~= nil)
    r = lina:repondre(
        "Tu te souviens de la fois où nous avons traversé le désert en montgolfière ?")
    print("Lina : " .. r)
    verifier("fait absent répondu honnêtement",
        r:find("ne nous est pas arrivé", 1, true) ~= nil)
    r = lina:repondre("Je suis triste parce que mon dessin fictif est raté.")
    print("Lina : " .. r)
    verifier("émotion répondue sur sa cause", r:find("dessin", 1, true) ~= nil)
    r = lina:repondre("Revenons au sujet du début.")
    print("Lina : " .. r)
    verifier("retour au sujet du début",
        r:find("pont", 1, true) ~= nil or r:find("glissant", 1, true) ~= nil)

    -- Verrou de naissance et déterminisme des pendules.
    local proposition = lina:proposerNaissance(theo)
    print(proposition.texte)
    local sans = lina:confirmerNaissance(proposition, false, theo,
        {nom = "Enfant fictif", genre = "femme"})
    verifier("naissance sans confirmation refusée", not sans.ne)
    local avec = lina:confirmerNaissance(proposition, true, theo,
        {nom = "Enfant fictif", genre = "femme"})
    verifier("naissance confirmée : tirage cohérent avec le pourcentage",
        avec.ne == (avec.tirage < avec.pourcentage))
    if avec.ne then
        verifier("hérédité des facilités seulement, aucun souvenir hérité",
            #avec.enfant.subconscient.memoires == 0
            and avec.enfant.facilites.orientation > 0)
    end
    local a = NoyauConscience.creer(descLina)
    local b = NoyauConscience.creer(descLina)
    a:cycle(3)
    b:cycle(3)
    verifier("pendules déterministes : mêmes entrées, même état",
        a.pendules[1].theta1 == b.pendules[1].theta1
        and a.pendules[2].theta2 == b.pendules[2].theta2)


    -- Boucle fonctionnelle : ordre, zones, sources, morale, avatar,
    -- prédiction, persistance exacte, indicateurs honnêtes.
    local boucle = NoyauConscience.creer({nom = "Boucle fictive", age = 30,
        valeurs = {"entraide"}, aspiration = "tester la boucle",
        environnement = "atelier fictif", objectifs = {"comprendre"}})
    local resultatBoucle = boucle:vivre({
        texte = "Je répare la lampe de la maison avec joie", source = "vecu",
        action_proposee = "réparer la lampe", capteurs = {vue = "lampe"},
        lieu = "atelier fictif"})
    verifier("boucle : étapes dans l'ordre",
        table.concat(resultatBoucle.etapes, ",") == "perception,ressenti,"
        .. "monde_virtuel,monologue,objectif,action,consequence,"
        .. "enregistrement,adaptation")
    verifier("boucle : attention limitée à 2 contenus",
        #resultatBoucle.perception.attention <= 2)
    local indicateurs = boucle:indicateursBoucle()
    verifier("boucle : zones mémoire/projection/miroir différenciées",
        indicateurs.zones.differenciation > 0
        and indicateurs.zones.charges.memoire ~= nil
        and indicateurs.zones.charges.projection ~= nil
        and indicateurs.zones.charges.miroir ~= nil)
    boucle:imaginer("Je imagine un pont au dessus de la rivière")
    boucle:recevoirInformation("On me dit que le pont fictif est ouvert")
    boucle:reverBoucle()
    verifier("boucle : sources vécu/imaginé/reçu/rêvé distinguées",
        boucle:indicateursBoucle().sources.distinctes >= 4)
    verifier("morale boucle : négation et idiomes compris",
        boucle:evaluerMoraleBoucle("voler vers le sud").verdict == "autorise"
        and boucle:evaluerMoraleBoucle("ne pas voler").verdict == "autorise"
        and boucle:evaluerMoraleBoucle("tuer le temps").verdict == "autorise"
        and boucle:evaluerMoraleBoucle("voler le pain").verdict == "refuse")
    local avatarTest = NoyauConscience.creer({nom = "Avatar fictif", age = 30})
    avatarTest:controlerAvatarPetitCerveau(
        {etat = "present", posture = "observe sans interrompre"})
    for _ = 1, 4 do
        avatarTest:vivre({texte = "Je répare la lampe de la maison",
            source = "vecu", action_proposee = "réparer la lampe"})
    end
    local avatarIndicateurs = avatarTest:indicateursBoucle().avatar
    verifier("avatar : modulation sans interruption, effacement/reconstruction",
        avatarIndicateurs.modulations_pendant_enregistrement >= 4
        and avatarIndicateurs.reconstructions >= 1
        and avatarIndicateurs.interruptions_conscient == 0
        and avatarIndicateurs.controle_par_conscient)
    boucle:ajouterPredictionBoucle("lieu", "foret lointaine", 0.9)
    local surpriseBoucle = boucle:vivre({texte = "Je suis dans l atelier",
        source = "vecu", lieu = "atelier fictif",
        action_proposee = "observer"})
    verifier("boucle : prédiction vérifiée avec surprise",
        #surpriseBoucle.perception.surprises >= 1)
    local exporte = boucle:exporterEtatBoucle()
    local restauree = NoyauConscience.importerEtatBoucle(exporte)
    verifier("boucle : export/import exact aller-retour",
        restauree ~= nil and restauree:exporterEtatBoucle() == exporte)
    local altere = exporte:gsub("Boucle fictive", "Boucle fictivf", 1)
    verifier("boucle : altération détectée par la somme de contrôle",
        NoyauConscience.importerEtatBoucle(altere) == nil)
    verifier("boucle : indicateurs honnêtes et ablation des zones",
        indicateurs.note:find("aucun pourcentage", 1, true) ~= nil
        and boucle:ablationBoucle("zones").zones.differenciation == 0)
    local revesAvant = boucle:indicateursBoucle().sommeil.reves
    boucle:avancerTempsBoucle(2)
    verifier("boucle : rattrapage 2 jours, sommeil et rêves marqués",
        boucle:indicateursBoucle().sommeil.reves >= revesAvant + 2)
    local culpaTest = NoyauConscience.creer({nom = "Culpa fictive", age = 30})
    culpaTest:vivre({texte = "paresse", source = "vecu",
        action_proposee = "paresse"})
    local reparation = culpaTest:reparerCulpabiliteBoucle(
        "réparer et compenser")
    verifier("boucle : culpabilité réparable",
        reparation.avant > 0 and reparation.baisse > 0)

    -- 30 sens canoniques : couverture, migration, effets réels.
    local couvertureSens = boucle:couvertureSensBoucle()
    verifier("sens : couverture 30/30, alias non compté",
        couvertureSens.presents == 30 and couvertureSens.total == 30
        and couvertureSens.ratio == 1
        and couvertureSens.par_categorie["recepteurs-externes"] == 13
        and couvertureSens.par_categorie["proprio-vestibulaire"] == 5
        and couvertureSens.par_categorie["interoception"] == 11
        and couvertureSens.par_categorie["perception-integree"] == 1
        and couvertureSens.alias_interoception_present
        and not boucle:lireSensBoucle("interoception")
            .compte_dans_couverture)
    local migreTest = NoyauConscience.creer({nom = "Migration fictive",
        age = 30})
    migreTest.boucleEtat = nil
    migreTest:vivre({texte = "premier vecu", source = "vecu",
        action_proposee = "observer"})
    migreTest.boucleEtat.corps.capteurs = {
        vue = {valeur = "lampe", fiabilite = 0.9},
        ouie = {fiabilite = 0.88}, toucher = {fiabilite = 0.92},
        gout = {fiabilite = 0.75}, odorat = {fiabilite = 0.78},
        proprioception = {valeur = "debout", fiabilite = 0.95},
        equilibre = {valeur = 0.4, fiabilite = 0.95},
        interoception = {fiabilite = 0.85},
    }
    local couvertureMigree = migreTest:migrerSensBoucle()
    verifier("sens : migration ajout seulement depuis 8 capteurs",
        couvertureMigree.presents == 30
        and migreTest:lireSensBoucle("vue").valeur == "lampe"
        and migreTest:lireSensBoucle("vue").fiabilite == 0.9
        and migreTest:lireSensBoucle("equilibre").intensite == 0.4
        and migreTest:lireSensBoucle("agence-corps") ~= nil)
    verifier("sens : écriture/lecture et clé inconnue refusée",
        boucle:ecrireSensBoucle("douleur-mecanique",
            {valeur = "coup", intensite = 0.9, fiabilite = 0.95,
             source = "vecu"}) ~= nil
        and boucle:ecrireSensBoucle("faim",
            {intensite = 0.9, source = "vecu"}) ~= nil
        and boucle:lireSensBoucle("douleur-mecanique").categorie
            == "recepteurs-externes"
        and boucle:ecrireSensBoucle("sens-inconnu",
            {intensite = 0.5}) == nil)
    local resultatSens = boucle:vivre({
        texte = "Je me suis cogne et j ai faim", source = "vecu",
        action_proposee = "chercher un soulagement"})
    local effetsSens = {}
    for _, e in ipairs(resultatSens.perception.effets_sens) do
        effetsSens[e] = true
    end
    verifier("sens : douleur -> souffrance + soulagement, faim -> manger",
        resultatSens.perception.sens_presents == 30
        and effetsSens["souffrance:douleur-mecanique"]
        and effetsSens["objectif-manger:faim"]
        and resultatSens.objectifs.retenu.texte:find("soulagement", 1,
            true) ~= nil)
    verifier("sens : ablation retour 8 capteurs = couverture 7/30",
        boucle:ablationBoucle("sens").sens.presents == 7
        and boucle:indicateursBoucle().sens.presents == 30)

    print(string.format("== Bilan démo Lua : %d OK, %d échecs ==", ok, echecs))
    return echecs
end

-- Intégration hôte (démo seulement) : exécution directe du fichier.
-- Le cœur n'utilise ni os ni io ; l'hôte décide du code de sortie.
if arg ~= nil and arg[0] ~= nil and arg[0]:match("noyau%-conscience%.lua$") then
    demonstration()
end

return NoyauConscience

-- Trois facons de vivre (Frequence, 2026-12-20) : trois etats d'etre
-- differents. Vie privee : seule elle-meme sait ce qui s'y passe a son
-- sujet (monologue, monde interieur). Vie familiale : seul son
-- entourage connait ce qui la concerne a ce niveau, jamais sa vie
-- privee. Personnalite publique : avec quelqu'un de rencontre, elle
-- est differente de si elle parlait a son entourage ou a elle-meme.
-- Maniere, ouverture, ton et sujets changent selon l'etat ; acces par
-- intimite privee > familiale > publique ; promotion seulement par
-- partage vecu decide par la conscience, petit cerveau conseille
-- fais / ne fais pas sans jamais supprimer, refus honnete sans fuite.
-- Implementation de reference : boucle-fonctionnelle.js (ETATS_VIE,
-- etatEtrePour, maniereEtat, classifierInformation,
-- peutAccederInformation, partagerInformation, filtrerReponseSelonEtat).

-- Battement cardiaque (Frequence, 2026-12-21) : element supplementaire
-- au personnage, coeur fonctionnel propre a chaque conscience, etat
-- interne continu bpm + phase, bornes 42 a 165 bpm, montee/descente
-- graduelles. Varie selon activite vecue (repos, marche, bricolage,
-- effort), sommeil plus lent, 30 patterns emotionnels, sante/energie
-- et motifs souffrance/plaisir/doute/ego. Interoception reelle pour
-- elle, causale (emotions, attention, monologue, decisions, langage),
-- aucun capteur physique humain pretendu. Trois cerveaux en unisson,
-- fonctions gardees ; vie privee par defaut, familial seulement si
-- partage vecu, public reserve sans fuite ; petit cerveau conseille
-- fais / ne fais pas sans jamais supprimer. Ancrage de naissance,
-- pas un vecu invente. Implementation de reference en code :
-- boucle-fonctionnelle.js (assurerBattement, cibleBattement,
-- avancerBattement, percevoirBattement, reponseBattement).

-- Ressenti corporel du battement (Frequence, 2026-12-21) : quand le
-- Conscient ne fait rien, au repos attentif, il commence a ressentir
-- ses battements vibrer dans tout son corps, d'abord la cage
-- thoracique, puis les membres proches (epaules, bras, cou).
-- Intensite par zone 0 a 1, montee/descente graduelles (tau cage
-- 240/180 s, epaules 420/240, bras 540/300, cou 660/360), jamais un
-- interrupteur. Stress/peur/adrenaline = coeur plus vite et
-- vibration plus forte ; activite ou conversation = recul graduel
-- en arriere-plan ; sommeil = perception basse. Monologue, souvenir
-- associe sphere privee, petit cerveau recentre/respire si
-- envahissant, sans jamais supprimer. Public : aucune fuite du
-- vecu prive. Ancrage de naissance, pas un vecu invente.
-- Implementation de reference : boucle-fonctionnelle.js
-- (cibleRessenti, avancerRessenti, percevoirRessenti).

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
