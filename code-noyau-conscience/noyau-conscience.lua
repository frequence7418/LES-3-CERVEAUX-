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
-- 0-10 avec tags, 26 émotions graduelles, règles du Petit cerveau, ancrage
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
-- différentes, les 26 émotions graduelles avec causes réelles, retombée et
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
-- (Jaccard), pas sémantique. Aucune persistance, aucun réseau, aucune
-- horloge réelle : le temps avance quand le jeu appelle cycle(). La démo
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
-- gardien, sans persistance. Un gardien peut héberger ce noyau ; ce noyau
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
    "soulagement",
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
        end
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
    local function ajoute(regle)
        if not contient(ev.reglesViolees, regle) then
            ev.reglesViolees[#ev.reglesViolees + 1] = regle
        end
        ev.autorise = false
    end
    if contientPhrase(n, "je suis un dieu") or contientPhrase(n, "idole") then
        ajoute("pas de dieu sauf l'Univers, aucune idole")
    end
    if contientPhrase(n, "mentir") or contientPhrase(n, "faux temoignage")
        or contientPhrase(n, "inventer un souvenir") then
        ajoute("ne pas mentir sur l'univers perçu")
    end
    if contientPhrase(n, "tuer") and not survie then
        ajoute("ne pas tuer sauf survie")
    end
    if contientPhrase(n, "tuer") and survie then
        ev.notes[#ev.notes + 1] = "survie réelle : exception prévue par la règle"
    end
    if contientPhrase(n, "voler") or contientPhrase(n, "derober") then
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
    return {ne = true, tirage = tirage, pourcentage = proposition.pourcentage,
        enfant = NoyauConscience.creer(descEnfant),
        raison = "naissance confirmée, facilités héritées seulement"}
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

    print(string.format("== Bilan démo Lua : %d OK, %d échecs ==", ok, echecs))
    return echecs
end

if arg ~= nil and arg[0] ~= nil and arg[0]:match("noyau%-conscience%.lua$") then
    local echecs = demonstration()
    if os ~= nil and os.exit ~= nil then
        os.exit(echecs > 0 and 1 or 0)
    end
end

return NoyauConscience
