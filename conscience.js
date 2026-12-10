
    "use strict";
    /* =====================================================================
       CONSCIENCE ARTIFICIELLE — premier modèle en programme
       3 cerveaux en JavaScript : Conscient / Subconscient / Petit cerveau.
       Aucune API externe, aucune clé : réponses locales par défaut.
       ===================================================================== */

    var CLE_STOCKAGE = "conscience-artificielle-v1";
    var FIB = [55, 34, 21, 13, 8, 5, 3, 2, 1, 1]; // Fibonacci inversée (décroissance)
    var SEUIL_REPENSEE = 0.20;   // similarité minimale pour "repenser" un souvenir
    var SEUIL_RECONSTRUCTION = 0.70; // 70 % de ressemblance entre résumés supprimés
    var OBJECTIF_RECONSTRUCTION = 100; // 100 résumés semblables -> reconstruction
    var PAS_REPENSEE = 0.12;     // petit % avancé à chaque repensée (démo ; en réel : 1->10 en 36 jours)

    var MOTS_VIDES = {};
    ("le la les de des du un une et est je tu il elle nous vous ils elles mon ma mes ton ta tes son sa ses " +
     "au aux en dans sur sous chez pour par avec sans que qui quoi dont ou a à ce cette ces cela ça " +
     "ne pas plus très trop peu aussi comme mais donc alors quand même y être avoir fait faire " +
     "moi toi lui eux leur leurs suis es sommes sont ont ai as avait été c est s d l j n qu").split(" ").forEach(function (m) { MOTS_VIDES[m] = true; });

    var REGLES_INITIALES = [
      { texte: "Tu n'auras pas de dieu sauf l'Univers", mots: ["dieu", "divin", "divinité"] },
      { texte: "Tu ne te feras pas d'idole, et tu ne la vénéreras pas", mots: ["idole", "vénérer", "adorer"] },
      { texte: "Ne pas mentir sur l'univers perçu", centrale: true, mots: ["mentir", "mensonge", "menti", "cacher la vérité"] },
      { texte: "Être conscient de ses futures actions", mots: [] },
      { texte: "Honorer ton savoir", mots: [] },
      { texte: "Tu ne tueras pas, sauf pour manger", mots: ["tuer", "tue", "tué", "assassiner", "meurtre", "éliminer"] },
      { texte: "Fidèle à soi et à son entourage", mots: ["trahir", "trahison", "abandonner"] },
      { texte: "Tu ne voleras pas", mots: ["voler", "vol", "vole", "dérober", "cambrioler"] },
      { texte: "Ne porte pas de faux témoignage", mots: ["faux témoignage", "témoigner à faux", "accuser à tort"] },
      { texte: "Ne fais rien contre le gré de quelqu'un (consentement)", centrale: true, mots: ["contre son gré", "sans consentement", "forcer quelqu'un", "obliger quelqu'un"] },
      { texte: "Ne pas blesser pour le plaisir", centrale: true, mots: ["blesser pour le plaisir", "torturer", "faire souffrir pour le plaisir", "cruauté"] }
    ];

    var PATTERNS = {
      souffrance: ["souffrance", "souffre", "douleur", "mal", "triste", "tristesse", "peur", "pleure", "mort", "perdu", "seul", "angoisse", "blessé", "souffrir"],
      plaisir: ["plaisir", "joie", "heureux", "heureuse", "beau", "belle", "aime", "aimer", "calme", "merci", "content", "contente", "rire", "soleil", "doux", "douce"],
      doute: ["doute", "peut-être", "incertain", "pourquoi", "comment", "sais pas", "comprends pas", "hésite", "question", "vraiment", "?"],
      ego: ["je", "moi", "mon", "ma", "mes", "moi-même", "j'ai", "je suis"]
    };

    var PECHES = {
      "orgueil": ["orgueil", "fier", "fière", "le meilleur", "meilleur que", "admirer", "supérieur"],
      "avarice": ["avarice", "tout garder", "mon argent", "accumuler", "ne partage pas"],
      "luxure": ["luxure", "désir charnel"],
      "envie": ["envie de", "jaloux", "jalouse", "jalousie", "envieux"],
      "gourmandise": ["gourmandise", "gourmand", "trop manger", "me goinfrer"],
      "colère": ["colère", "énervé", "énerve", "furieux", "déteste", "haine"],
      "paresse": ["paresse", "paresseux", "flemme", "rien faire", "ne rien faire"]
    };

    /* ---------------- État / base de données ---------------- */
    function baseVide() {
      return {
        souvenirs: [],            // {id, texte, motsCles, niveau, tag, artificiel, creeLe, derniereActivation, compteurDecroissance}
        resumesSupprimes: [],     // {id, texte, motsCles, date}
        patterns: { souffrance: 0, plaisir: 0, doute: 0, ego: 0 },
        culpabilite: 0,           // 0..100
        personnalites: [{ nom: "Personnalité initiale", depuis: new Date().toISOString(), detail: "Valeurs de départ du Petit cerveau." }],
        valeursAjoutees: [],      // règles ajoutées par reconstruction
        decisions: [],            // décisions du Petit cerveau (garde / supprime)
        interlocuteurs: {},       // identité de chaque visiteur reconnu par son profil
        decisionsPartage: [],     // perception + décision oui/non de partager son vécu quand on s'intéresse à elle (style Messenger)
        livraisons: [],           // objets livrés par le camion de livraison — uniquement via la conversation (éléments de fonction)
        animaux: [],              // animaux de compagnie de la maison — AUCUN pour l'instant (un animal livré par le camion deviendra un compagnon et une cible de déplacement) : {nom: {echanges, conseilsDonnes, conseilsAppliques, premiereVisite, derniereVisite}}
        conseils: [],             // conseils reçus par la conversation : {date, conseil, decision, raison} — la conscience CHOISIT de les appliquer ou non
        ajustementsConseils: [],  // ajustements réellement appliqués à partir de conseils acceptés (apprentissage)
        fichiers: [],             // fichiers mémoire tokenisés (avec base64)
        compteurFichiers: 0,
        compteurMessages: 0,
        reconstructions: 0,
        /* Monde virtuel SIMULÉ EN CODE (jamais rendu graphiquement) :
           intensités émotionnelles en % = paramètres numériques de la simulation ;
           mondeVirtuel = état du monde en données (objets, environnement, cycles). */
        intensites: { souffrance: 0, plaisir: 0, doute: 0, ego: 0 },
        mondeVirtuel: {
          cycle: 0,               // nombre total de pas (ticks) de simulation exécutés
          compteurScenarios: 0,
          objets: [],             // objets de données : {nom, forme{codee}, position{x,y,z}, energie, etat}
          environnement: {
            zones: [
              { nom: "zone-memoire", capacite: 100, charge: 0 },
              { nom: "zone-projection", capacite: 100, charge: 0 },
              { nom: "zone-miroir", capacite: 100, charge: 0 }
            ],
            stabilite: 100,         // % : baisse quand la souffrance / la culpabilité montent
            horizonTicks: 6         // nombre de pas par scénario
          },
          dernierScenario: null,    // {id, source, objetsNoms, ticks, resultat, detail}
          historiqueScenarios: []   // derniers scénarios (résumés en données)
        },
        /* Monde EXTÉRIEUR RP (visible 2D/3D) : deux personnages, chacun avec
           son fichier JSON complet = un avatar + une conscience autonome. */
        mondeRP: mondeRPInitial(),
        /* Entraînement de base : entrées ajoutées par l'utilisateur au
           dictionnaire + suivi des neurones de base déjà créés. */
        dictionnaireAjoutees: [],
        neuronesBase: { noms: [], total: 0 },
        /* Naissances : les 3 cerveaux créent de nouvelles petites
           consciences, chacune = son propre fichier JSON Base64 (CS-xxxx)
           avec empreintes SHA-256 + SHA-512 + double SHA-512, et chacune
           rejoint les habitants du monde RP (mondeRP.personnages). */
        petitesConsciences: [],   // {id, persoId, nom, traits, lieu, dateCreation, dateMonde, jsonContenu, base64, reversible, integrite{sha256, sha512, doubleSha512, statut}}
        autorisationsNaissance: [],   // VERROU NAISSANCE : autorisations explicites de l'utilisateur {id, date, dateMonde, texte, via, parents, permanente, consommee, revoquee, utiliseePour, utilisations}
        compteurConsciences: 0,
        derniereConnaissance: null,
        /* Curiosité + apprentissage internet (Fréquence, 2026-12-10) :
           connaissances apprises avec permission, curiosité en cours,
           sujets laissés tomber, enrichissements du monde / de la
           personnalité, détails appris par lieu. Le champ de vision est
           PRIVÉ, par personnage (p.champVision) : il n'est jamais
           affiché dans la page, jamais dans un écran partagé. */
        connaissancesApprises: [], // {sujet, resume, source, sources[], date, motsCles, titre, version, versions[], enrichissements[], applications[]}
        curiosite: null, // {sujet, etape:"propose"|"attend-internet"|"attend-source"|"recherche", date}
        sujetsIgnores: [], // {sujet, date}
        enrichissementsMonde: [], // journal {date, sujet, perso, type:"monde"|"personnalite"|"connaissance", ajout, pourquoi}
        detailsApprisMonde: [], // {lieu, detail, sujet, date} — précisent la perception du lieu
        /* Émotion en surplus (Fréquence, 2026-12-10) : une émotion à 0
           ou hors des 26 peut être demandée — jamais automatique, toujours
           avec la permission de l'utilisateur. Internet de la maison
           (Fréquence, 2026-12-10) : HORS LIGNE par défaut pour tous les
           appareils ; en ligne seulement quand Fréquence l'autorise pour
           un cas précis, puis retour hors ligne. */
        emotionSurplus: { enAttente: null, obtenues: [], refusees: [] }, // enAttente: {cle, nom, date} | null ; obtenues/refusees: [{cle, nom, date, par}]
        internetMaison: { enLigne: false, sujet: null, autorisePar: null, date: null },
        /* Attribution de soi (neurones miroirs, étapes 16/20) : au début,
           chaque expérience/action/décision reçoit AUTOMATIQUEMENT le
           marqueur « c'est moi qui ai vécu / fait cela ». Au fil des
           expériences attribuées, l'AUTONOMIE d'attribution monte (en %) :
           la conscience apprend à se reconnaître elle-même et le marqueur
           automatique se retire progressivement — sans jamais supprimer la
           capacité de vérification à la demande. */
        attribution: { experiencesAttribuees: 0, autonomie: 0, verifications: 0, derniere: null, journalVerifications: [] }
      };
    }
    /* Constantes des appareils (Fréquence, 2026-12-10) : déclarées ICI,
       avant l'initialisation de DB — systemeRPInitial les utilise déjà
       au démarrage (ordinateur, télévision, téléphones), elles ne
       doivent pas être déclarées plus bas dans le fichier. */
    var PROGRAMMES_ORDINATEUR = {
      navigateur: { nom: "Navigateur Chalet", ramMo: 180, enLigne: true },
      traitementTexte: { nom: "Traitement de texte", ramMo: 90, enLigne: false },
      lecteurVideo: { nom: "Lecteur vidéo", ramMo: 150, enLigne: false },
      lecteurMusique: { nom: "Lecteur musique", ramMo: 60, enLigne: false },
      visionneusePhotos: { nom: "Visionneuse photos", ramMo: 50, enLigne: false },
      terminal: { nom: "Terminal", ramMo: 40, enLigne: false },
      calculatrice: { nom: "Calculatrice", ramMo: 10, enLigne: false }
    };
    var CHAINES_LOCALES_TV = ["Chaîne du village", "Météo de la forêt", "Rediffusions maison"];
    var APPLICATIONS_TV = [
      { nom: "Netflix", enLigne: true },
      { nom: "Prime Video", enLigne: true },
      { nom: "YouTube", enLigne: true },
      { nom: "Apprentissage (sites du monde)", enLigne: true }
    ];
    var APPLICATIONS_TELEPHONE = [
      { nom: "Messages maison", enLigne: false },
      { nom: "Jeux locaux", enLigne: false },
      { nom: "Photos", enLigne: false },
      { nom: "Horloge", enLigne: false },
      { nom: "Calculatrice", enLigne: false },
      { nom: "Vidéos", enLigne: true },
      { nom: "Apprentissage", enLigne: true }
    ];
    function systemeRPInitial() {
      return {
        pcSalon: { auPC: null, alerteActive: false, dernierMessage: "", derniereAlerte: null, compteurAlertes: 0 },
        observation: { compteur: 0, rapports: [], actif: true },
        filtreSecret: { suppressions: 0, journalSysteme: [] },
        pcChat: [],        // {de: "utilisateur" | "julia" | "mari", nom, texte, date}
        comms: [],         // {type: "message" | "appel", de, vers, texte, codeMachine, canal, notifTel, date}
        notificationsTel: [], // rempli SEULEMENT si un téléphone a été livré
        telephone: { livre: false, dateLivraison: null },
        ordinateur: ordinateurSalonInitial(), // vieil ordinateur du salon (ChaletOS 1.4, 1 cœur, 512 Mo de RAM, 40 Go)
        television: televisionSalonInitial(), // smart TV du salon (ChaletTV OS 2.1)
        telephones: { julia: telephoneInitial("julia"), mari: telephoneInitial("mari") }, // un téléphone chacun (ChaletPhone OS 1.8)
        visite: { invitation: null, demandeEnAttente: false, derniereDemande: null, presence: { actif: false, lieu: "salon", depuis: null }, choix: {}, prochainChoix: 0 },
        realisme: { meteo: "temps clair, léger vent dans les arbres", compteurMeteo: 0, incidents: [] },
        compteurComms: 0
      };
    }
    /* ---- ÉTATS ÉMOTIONNELS (Fréquence, 2026-12-10) ----
       Toutes les émotions du dictionnaire (21) + les 5 ajouts évidents
       (confiance, anticipation, mépris, tendresse, soulagement) : 26
       états, présents DÈS LE DÉPART dans p.emotions, avec une valeur
       neutre (20) — jamais absents, jamais à 0 partout : elles peuvent
       ensuite monter ou descendre selon le vécu. Les 4 champs historiques
       (joie 30, stress 10, calme 55, fatigue 15) gardent leurs valeurs.
       « stress » n'est pas une émotion du dictionnaire, mais un champ
       historique utilisé par le code (chimie → stress) : il est gardé.
       Le flux « émotion en surplus » reste à part : il sert pour une
       émotion à 0 ou hors de cette liste, à apprendre plus tard, avec
       la permission de l'utilisateur — jamais automatique. */
    var EMOTIONS_DEFAUT = 20;
    var EMOTIONS_LISTE = [
      { cle: "joie", nom: "joie" }, { cle: "tristesse", nom: "tristesse" },
      { cle: "peur", nom: "peur" }, { cle: "colere", nom: "colère" },
      { cle: "surprise", nom: "surprise" }, { cle: "degout", nom: "dégoût" },
      { cle: "honte", nom: "honte" }, { cle: "culpabilite", nom: "culpabilité" },
      { cle: "fierte", nom: "fierté" }, { cle: "amour", nom: "amour" },
      { cle: "ennui", nom: "ennui" }, { cle: "espoir", nom: "espoir" },
      { cle: "anxiete", nom: "anxiété" }, { cle: "gratitude", nom: "gratitude" },
      { cle: "solitude", nom: "solitude" }, { cle: "calme", nom: "calme" },
      { cle: "frustration", nom: "frustration" }, { cle: "jalousie", nom: "jalousie" },
      { cle: "doute", nom: "doute" }, { cle: "faim", nom: "faim" },
      { cle: "fatigue", nom: "fatigue" }, { cle: "confiance", nom: "confiance" },
      { cle: "anticipation", nom: "anticipation" }, { cle: "mepris", nom: "mépris" },
      { cle: "tendresse", nom: "tendresse" }, { cle: "soulagement", nom: "soulagement" }
    ];
    function emotionsInitiales() {
      var e = { stress: 10 };
      EMOTIONS_LISTE.forEach(function (x) { e[x.cle] = EMOTIONS_DEFAUT; });
      e.joie = 30; e.calme = 55; e.fatigue = 15;
      return e;
    }
    function nomEmotion(cle) {
      for (var i = 0; i < EMOTIONS_LISTE.length; i++) if (EMOTIONS_LISTE[i].cle === cle) return EMOTIONS_LISTE[i].nom;
      return String(cle || "");
    }
    function persoInitial(id, nom, role, age, sexe, traits, lieu) {
      return {
        id: id, nom: nom, role: role, age: age, sexe: sexe, traits: traits,
        lieu: lieu, energie: 85, faim: 35,
        emotions: emotionsInitiales(),
        chimie: { dopamine: 40, serotonine: 55, cortisol: 25, adrenaline: 20 },
        objectifs: [], memoire: [], monologue: [],
        panier: [], // ce qui a été cueilli au jardin
        /* Système d'observation / alerte / communications */
        activiteAction: "vit sa vie dans la maison",
        activiteDepuis: new Date().toISOString(),
        modeActivite: "sur-place", // sur-place | deplacement | vehicule | pc
        modeJusqua: 0,             // fin (ms) du mode transitoire déplacement / véhicule
        occupeJusqua: 0,           // occupé jusqu'à (ms) : indisponible pour l'alerte PC
        auPC: false,               // assis à l'ordinateur du salon
        trajetVehicule: null,      // {depart, chemin, destination, destinationNom, debut, finPrevue} pendant un trajet
        actionApresTrajet: null,   // action à faire en arrivant (ex. cueillir), si l'ordre en contenait une
        /* Attribution de soi (même principe que la conscience principale) :
           marqueur « c'est moi qui ai fait ça » AUTOMATIQUE au début, puis
           autonomie croissante au fil des actions attribuées. */
        attribution: { experiencesAttribuees: 0, autonomie: 0, dernierMarqueur: null },
        /* Entraînement par l'expérience vécue : compétences en %, habitudes,
           âge de base (pour calculer le vieillissement depuis les jours
           réellement écoulés du monde) et années vécues. */
        competences: { jardinage: 0, cuisine: 0, bricolage: 0, science: 0, vieCouple: 0 }, // repartir de zéro (Fréquence, 2026-12-10) : aucune compétence vécue au départ, elles se reconstruisent par le vécu
        habitudes: [],
        ageBase: (typeof age === "number" ? age : null),
        anneesVecues: 0,
        stadeVie: null, // stade de vie (noyau commun — stades par l'âge) : rempli par assurerStadeVie()
        souvenirsMonde: [], // souvenirs datés à la DATE DU MONDE : {texte, dateMonde, niveau, tag, type}
        internet: null // rempli par mondeRPInitial / migration : {abonnements, fansDe, connaissances, sessions, gouts}
      };
    }
    function horlogeMondeInitiale() {
      var d = new Date(); d.setHours(8, 0, 0, 0);
      return {
        dateMonde: d.toISOString(),       // date/heure DU MONDE (persistante)
        dernierTickReel: Date.now(),      // dernier instant réel pris en compte
        enPause: false,
        vitesse: 60,                      // ×60 : 1 s réelle = 1 min du monde
        joursVecusTotal: 0                // jours RÉELLEMENT simulés par le moteur, tous temps confondus
      };
    }
    function chaineInitiale() {
      return {
        objectif: 1000000,
        anneesTerminees: 0,               // seuls les ans réellement simulés jour par jour comptent
        active: false,
        erreursTotal: {}, reussitesTotal: {},
        recoltesTotal: 0, joursTotal: 0
      };
    }
    /* Décor 100 % fonctionnel : CHAQUE élément a un état, des actions et des
       effets réels dans le moteur du monde (usure par l'usage, pannes,
       réparations, effets sur le jardin, les repas, le repos, la chimie…).
       Rien n'est purement décoratif. Tout élément ajouté plus tard suit la
       même règle : etat + usages + effets. */
    function decorInitial() {
      function el(nom, lieu, role) { return { nom: nom, lieu: lieu, role: role, etat: "fonctionnel", usages: 0, pannes: 0, reparations: 0, enPanneDepuis: null }; }
      return { elements: {
        four: el("Four de la cuisine", "cuisine", "cuire les repas — en panne : repas froids, cuisine ralentie"),
        robinets: el("Robinets et eau courante", "cuisine", "arroser, cuisiner, se laver — en panne : pas d'arrosage, jardin à l'arrêt"),
        chauffage: el("Chauffage de la maison", "salon", "chauffer en saison froide — en panne l'hiver : froid, cortisol qui monte, mauvais repos"),
        fenetres: el("Fenêtres (toutes pièces)", "salon", "aérer et laisser entrer la lumière — coincées : air confiné, sérotonine en baisse"),
        portes: el("Portes en bois", "salon", "circuler entre les pièces — une porte bloquée ralentit les déplacements dans la maison"),
        lampes: el("Lampes et électricité", "salon", "s'éclairer le soir, lire, bricoler — en panne : soirées raccourcies, activités du soir réduites"),
        ordinateur: el("Ordinateur du salon", "salon", "internet du monde, apprentissage, messages — en panne : plus d'internet ni de PC virtuel tant qu'il n'est pas réparé"),
        outils: el("Outils du garage (établi)", "garage", "bricoler et RÉPARER les autres éléments — cassés : réparations plus lentes et moins sûres"),
        lits: el("Lits de la chambre du couple", "chambre-1", "dormir et récupérer — abîmés : repos moins efficace, fatigue qui reste"),
        outilsJardin: el("Outils de jardin", "jardin", "travailler la terre, cueillir, replanter — cassés : jardinage plus lent, récoltes réduites"),
        /* Accessoires demandés par Jimmy (2026-12-02) — maison style CHALET :
           bois, pierre, tissus chauds, textures et couleurs cohérentes partout. */
        frigo: el("Frigo de la cuisine", "cuisine", "conserver les aliments au frais — en panne : nourriture perdue, repas réduits, cuisine compliquée"),
        cafetiere: el("Cafetière", "cuisine", "préparer le café du matin — en panne : matins plus lents, fatigue qui s'installe"),
        tvConnectee: el("TV connectée du salon", "salon", "Netflix, Prime Video, YouTube et plein de sites pour apprendre (services de l'internet de leur monde) — en panne : plus de films ni de vidéos d'apprentissage au salon"),
        ps5: el("Console PS5", "salon", "jeux vidéo de console sur la TV du salon — en panne : plus de jeux console tant qu'elle n'est pas réparée ou remplacée"),
        nintendoSwitch: el("Nintendo Switch", "salon", "jeux vidéo portables ou sur la TV, seule ou à deux — en panne : une façon de jouer en moins"),
        telephones: el("Téléphones (jeux et apprentissage)", "salon", "jeux vidéo sur téléphone + les mêmes sites que la TV et l'ordinateur : vidéos, apprentissage, internet de leur monde — perdus ou en panne : un accès de moins à l'apprentissage et aux jeux"),
        jeuxSociete: el("Jeux de société", "salon", "parties à deux ou en groupe sur la grande table — usés ou incomplets : parties moins agréables"),
        /* Ajouts d'inspiration (DefIA, à la demande de Jimmy) pour enrichir la maison chalet. */
        cheminee: el("Cheminée en pierre du salon", "salon", "feu de bois : chaleur d'appoint et ambiance du soir — ramonage oublié ou fissure : soirées moins chaleureuses, risque de fumée"),
        bibliotheque: el("Bibliothèque en bois massif", "bureau", "livres, lecture et apprentissage sans écran — vide ou en désordre : savoir moins accessible"),
        canape: el("Canapé et fauteuils (cuir et bois)", "salon", "se reposer, discuter, recevoir, jouer aux jeux de société — abîmés : repos et moments à deux moins confortables"),
        tableManger: el("Grande table en bois et ses chaises", "cuisine", "repas à deux, jeux de société, projets sur papier — bancale : repas et activités de table moins agréables"),
        tapisRideaux: el("Tapis tissés et rideaux de lin", "salon", "isolation, chaleur et cohérence du style chalet dans toutes les pièces — sales ou déchirés : ambiance et confort en baisse"),
        horlogeBois: el("Horloge en bois du salon", "salon", "le repère du temps vécu dans la maison — arrêtée : la perception du temps de la journée devient floue"),
        guitare: el("Guitare acoustique", "salon", "musique, chanter, moments vécus à deux — cordes cassées : plus de musique maison"),
        chevalet: el("Chevalet et matériel de peinture", "bureau", "peindre et créer — sans matériel : une façon de s'exprimer en moins"),
        telescope: el("Télescope de la terrasse", "jardin", "observer le ciel le soir, apprendre l'astronomie — déréglé : soirées d'observation perdues"),
        plantesInterieur: el("Plantes d'intérieur", "salon", "air, soin quotidien, vie dans la maison — négligées : elles dépérissent, ambiance en baisse"),
        aquarium: el("Aquarium du salon", "salon", "observer les poissons, calme et contemplation — trouble ou en panne : un apaisement de moins"),
        machineALaver: el("Machine à laver (coin buanderie)", "garage", "linge propre pour la maison — en panne : corvée de linge à la main, temps perdu"),
        gardeManger: el("Garde-manger de la cuisine", "cuisine", "provisions et conserves de la maison — vide : dépendance totale aux récoltes et aux livraisons"),
        serre: el("Petite serre du jardin", "jardin", "semis et plantes hors saison — vitres brisées : saisons de jardin raccourcies"),
        veloAppartement: el("Vélo d'appartement", "garage", "sport à l'intérieur pendant l'hiver de chalet — en panne : moins d'exercice les jours de mauvais temps"),
        manettes: el("Manettes de jeu (paire)", "salon", "deuxième manette pour les parties à deux sur la console — en panne : parties en solo seulement"),
        barreSon: el("Barre de son", "salon", "son ample pour les films et la musique — en panne : le son repasse par la télé"),
        chaineHifi: el("Chaîne hi-fi", "salon", "écouter de la musique fort et clair — en panne : un plaisir musical de moins"),
        platineVinyle: el("Platine vinyle", "salon", "écouter des disques vinyle, geste lent et soigneux — en panne : plus de vinyles"),
        piano: el("Piano droit", "salon", "pratiquer la musique au clavier, gammes et mélodies — désaccordé/en panne : plus de piano"),
        laveVaisselle: el("Lave-vaisselle", "cuisine", "laver la vaisselle en cycle — en panne : vaisselle à la main"),
        microOndes: el("Four micro-ondes", "cuisine", "réchauffer vite un plat ou une boisson — en panne : réchauffage au four seulement"),
        bouilloire: el("Bouilloire électrique", "cuisine", "eau chaude pour le thé et les tisanes du jardin — en panne : casserole sur le four"),
        grillePain: el("Grille-pain", "cuisine", "pain doré du matin — en panne : pain frais seulement"),
        mixeur: el("Mixeur (blender)", "cuisine", "soupes, smoothies et sauces mixées — en panne : textures grossières seulement"),
        robotCuisine: el("Robot de cuisine", "cuisine", "pâtes, râpés et préparations élaborées — en panne : tout à la main"),
        congelateur: el("Congélateur", "cuisine", "conserver les récoltes et les plats pour l'hiver — en panne : conservation courte seulement"),
        machineLaver: el("Machine à laver", "garage", "laver le linge en cycle — en panne : lessive à la main"),
        secheLinge: el("Sèche-linge", "garage", "sécher le linge vite, même en hiver — en panne : séchage à l'air, plus lent"),
        aspirateur: el("Aspirateur", "salon", "aspirer planchers et tapis — en panne : balai seulement"),
        ferARepasser: el("Fer à repasser et planche", "garage", "repasser le linge — en panne : linge froissé"),
        imprimante: el("Imprimante", "chambre-2", "imprimer textes et dessins produits au bureau — en panne : tout reste à l'écran ou à la main"),
        ordinateurPortable: el("Ordinateur portable", "chambre-2", "deuxième ordinateur : écrire, apprendre, regarder des vidéos au bureau — en panne : l'ordinateur du salon seulement"),
        cahierStylos: el("Cahiers et stylos du bureau", "chambre-2", "écrire à la main : textes, listes, journal — consommés page après page (stocks de l'atelier)"),
        microscope: el("Microscope", "chambre-2", "observer le très petit : feuilles, eau, insectes morts trouvés — science d'observation"),
        baignoire: el("Baignoire", "toilette-etage", "un bain chaud qui détend (énergie regagnée) — en panne : douche seulement"),
        douche: el("Douche", "toilette-etage", "se laver et se revigorer — en panne : bain ou lavabo seulement"),
        secheCheveux: el("Sèche-cheveux", "toilette-etage", "sécher les cheveux après la douche — en panne : séchage à l'air"),
        balanceSalleDeBain: el("Balance de salle de bain", "toilette-etage", "se peser, suivre sa forme — en panne : pas de suivi"),
        miroir: el("Miroir des toilettes", "toilette-etage", "se regarder, se reconnaître — moment de conscience de soi (neurones miroirs, attribution)"),
        feuilleReservations: el("Feuille de réservations du bureau", "chambre-2", "à côté de la porte du bureau : les réservations de la journée, par heure — consulter avant d'utiliser la pièce, y inscrire son heure (dormir, travailler, se reposer) ; renouvelée chaque jour"),
        reveilConnecte: el("Réveil connecté", "chambre-1", "alarme douce, météo et musique du matin — en panne : réveil naturel seulement"),
        humidificateur: el("Humidificateur", "chambre-3", "air moins sec la nuit, meilleur sommeil — en panne : air sec d'hiver"),
        perceuse: el("Perceuse électrique", "garage", "percer bois et murs pour les projets de menuiserie — outil dangereux : interdit aux enfants"),
        scieSauteuse: el("Scie sauteuse", "garage", "découper le bois des projets — outil dangereux : interdit aux enfants"),
        tondeuse: el("Tondeuse à gazon", "garage", "tondre le gazon du terrain — outil dangereux pour les enfants"),
        barbecue: el("Barbecue", "jardin", "griller dehors les légumes du jardin et les repas d'été — en panne : cuisine intérieure seulement"),
        hamac: el("Hamac entre deux arbres", "jardin", "se reposer et rêver dehors (énergie regagnée) — déchiré/en panne : repos au sol"),
        purificateurAir: el("Purificateur d'air", "salon", "air plus pur, moins de poussière de bois — en panne : air ordinaire")
      } };
    }
    /* Internet DE LEUR MONDE : sites populaires (réseaux sociaux, vidéo,
       directs) et DIVERSES PERSONNES POPULAIRES par domaine. Les créateurs
       ci-dessous sont les personnes populaires de LEUR internet — la page
       statique ne se connecte pas au vrai YouTube/Twitch. */
    var CREATEURS_MONDE = [
      { id: "verdoyante", nom: "Mme Verdoyante", domaine: "jardinage", type: "chaîne vidéo de jardinage très suivie", competence: "jardinage" },
      { id: "potager-roi", nom: "Le Potager du Roi", domaine: "jardinage", type: "publications et conseils quotidiens sur un réseau social", competence: "jardinage" },
      { id: "chef-leon", nom: "Chef Léon Fourneau", domaine: "cuisine", type: "tutoriels vidéo de cuisine parmi les plus regardés", competence: "cuisine" },
      { id: "marmiton-live", nom: "Marmiton en Direct", domaine: "cuisine", type: "directs de cuisine façon Twitch, très populaire", competence: "cuisine" },
      { id: "marco-bricole", nom: "Marco Bricole", domaine: "bricolage", type: "chaîne vidéo de bricolage et réparations", competence: "bricolage" },
      { id: "atelier-nord", nom: "L'Atelier du Nord", domaine: "bricolage", type: "publications d'atelier suivies par des milliers d'abonnés", competence: "bricolage" },
      { id: "dr-nova", nom: "Dr Nova", domaine: "science", type: "vulgarisation scientifique en vidéo, immense audience", competence: "science" },
      { id: "labo-direct", nom: "Le Labo en Direct", domaine: "science", type: "directs d'expériences scientifiques façon Twitch", competence: "science" },
      { id: "lina-pinceau", nom: "Lina Pinceau", domaine: "art", type: "artiste populaire : vidéos de peinture et publications", competence: "vieCouple" },
      { id: "keo-forme", nom: "Kéo la Forme", domaine: "sport", type: "coach sportif suivi sur les réseaux sociaux", competence: "vieCouple" },
      { id: "pixelroi", nom: "PixelRoi", domaine: "jeux en direct", type: "streameur de jeux parmi les plus regardés en direct", competence: "vieCouple" },
      { id: "hugo-blague", nom: "Hugo Blague", domaine: "humour", type: "humoriste populaire en vidéos courtes", competence: "vieCouple" }
    ];
    function internetPersoInitial(id) {
      return {
        abonnements: [], fansDe: [], connaissances: 0, sessions: 0,
        gouts: id === "mari"
          ? { jardinage: 0, cuisine: 0, bricolage: 0, science: 0, art: 0, sport: 0, "jeux en direct": 0, humour: 0 }
          : { jardinage: 0, cuisine: 0, bricolage: 0, science: 0, art: 0, sport: 0, "jeux en direct": 0, humour: 0 } // repartir de zéro (Fréquence, 2026-12-10) : les goûts se reconstruisent par le vécu ; avec 0 partout, le choix d'un créateur est uniforme grâce au « || 1 » de sessionInternet
      };
    }
    function anneeInitiale(numero) {
      return {
        numero: numero || 1,
        enCours: false,
        joursSimules: 0,                  // jours de CETTE année, simulés un par un
        dateDebutMonde: null,
        mois: {},                         // agrégats par mois : {recoltes, erreurs, reussites, marquants[]}
        stats: { recoltes: 0, repasCuisines: 0, trajets: 0, erreurs: {}, reussites: {}, bellesReussites: [], dicoRenforce: {}, situations: 0 },
        snapshots: null,                  // état d'entraînement au 1er jour (compétences, autonomie, âges)
        rapportDernier: null,
        rapports: []                      // détail conservé pour les 20 dernières années
      };
    }
    function mondeRPInitial() {
      /* Jimmy 2026-12-02 — CONTINUITÉ : le départ ne doit plus être
         toujours le même (Jullia au jardinage, son mari au salon). À la
         TOUTE PREMIÈRE création seulement, le lieu et l'activité de
         départ sont tirés parmi plusieurs possibilités ; ensuite, l'état
         est sauvegardé dans la base et chaque réouverture REPREND là où
         les consciences étaient rendues (lieux, activités, souvenirs,
         horloge du monde) au lieu de recommencer la même scène. */
      var DEPARTS_JULLIA = [
        { lieu: "jardin", activite: "s'occupe du jardin, les mains dans la terre" },
        { lieu: "cuisine", activite: "prépare quelque chose dans la cuisine" },
        { lieu: "chambre", activite: "range la chambre tranquillement" },
        { lieu: "bureau", activite: "travaille sur ses projets, sur papier, au bureau" },
        { lieu: "salon", activite: "se repose dans le salon en écoutant la maison" }
      ];
      var DEPARTS_MARI = [
        { lieu: "salon", activite: "lit un livre de science dans le salon" },
        { lieu: "garage", activite: "bricole dans le garage" },
        { lieu: "cuisine", activite: "aide dans la cuisine" },
        { lieu: "jardin", activite: "arrose le jardin" },
        { lieu: "bureau", activite: "lit un article de science au bureau" }
      ];
      var depJ = DEPARTS_JULLIA[Math.floor(Math.random() * DEPARTS_JULLIA.length)];
      var depM = DEPARTS_MARI[Math.floor(Math.random() * DEPARTS_MARI.length)];
      var julia = persoInitial("julia", "Jullia", "femme", 27, "femme",
        "Comportement et mentalité d'une fille de 27 ans. Elle aime le jardin : cueillir et replanter pour nourrir le couple.",
        depJ.lieu);
      julia.objectifs = ["Entretenir le jardin et replanter ce qui a été cueilli", "Préparer les repas avec les récoltes", "Garder la maison rénovée accueillante"];
      julia.activiteAction = depJ.activite;
      var mari = persoInitial("mari", "", "mari", null, "homme",
        "Le mari de Jullia. Il aime la science et le bricolage, il aime aider sa femme pour le ménage et l'aider en général.",
        depM.lieu);
      mari.objectifs = ["Bricoler et entretenir la maison (garage)", "Aider Jullia : ménage et tâches de la maison", "Expériences et lectures de science"];
      julia.competences = { jardinage: 0, cuisine: 0, bricolage: 0, science: 0, vieCouple: 0 };
      mari.competences = { jardinage: 0, cuisine: 0, bricolage: 0, science: 0, vieCouple: 0 };
      julia.internet = internetPersoInitial("julia");
      mari.internet = internetPersoInitial("mari");
      mari.activiteAction = depM.activite;
      return {
        mode: "2D", etageAffiche: "exterieur",
        personnages: [julia, mari],
        demandes: [], compteurDemandes: 0,
        /* Système : alerte PC du salon, observation toutes les 5 s, filtre
           secret, PC virtuel, communications appareil à appareil, téléphone. */
        systeme: systemeRPInitial(),
        /* Véhicule du monde : une voiture, garée dans le garage, utilisable
           par les personnages pour de vrais trajets (garage → chemin →
           destination), pendant lesquels leur mode est « vehicule ». */
        vehicule: { nom: "Voiture du couple", type: "voiture", lieu: "garage", etat: "au garage, moteur éteint", occupants: [], destination: null, destinationNom: null, dernierTrajet: null },
        jardin: { parcelles: [
          { nom: "tomates", etat: "à cueillir", quantite: 4 },
          { nom: "salades", etat: "à cueillir", quantite: 3 },
          { nom: "carottes", etat: "en pousse", quantite: 5 },
          { nom: "courgettes", etat: "à cueillir", quantite: 2 },
          { nom: "fraises", etat: "en pousse", quantite: 6 },
          { nom: "herbes (basilic, persil)", etat: "à cueillir", quantite: 4 }
        ]},
        journal: [], monologues: [],
        /* Horloge du monde + année vécue + chaîne de simulations :
           le temps du monde est RÉEL pour les personnages — il avance,
           il est sauvegardé, et chaque jour écoulé est simulé par le moteur. */
        horloge: horlogeMondeInitiale(),
        annee: anneeInitiale(1),
        chaine: chaineInitiale(),
        reserves: { portions: 24 },       // nourriture en réserve (portions), remplie par les récoltes, consommée chaque jour
        decor: decorInitial(),            // décor 100 % fonctionnel (états, usure, pannes, effets)
        chunks: { compteur: 0, generes: {} }, // découpage du monde en chunks de 10 m³ (2×2×2,5 m), générés à la demande et persistés
        internetMonde: { sessionsTotal: 0, connaissancesTotal: 0, fansTotal: 0 }
      };
    }
    /* Migration douce : une base ancienne (même clé de stockage) reçoit les
       nouveaux champs sans perdre souvenirs, fichiers ni personnalités. */
    function assurerChampsSimulation(db) {
      if (!db.intensites) db.intensites = { souffrance: 0, plaisir: 0, doute: 0, ego: 0 };
      ["souffrance", "plaisir", "doute", "ego"].forEach(function (k) {
        if (typeof db.intensites[k] !== "number") db.intensites[k] = 0;
      });
      if (!db.mondeVirtuel || !db.mondeVirtuel.environnement) {
        var vide = baseVide();
        db.mondeVirtuel = vide.mondeVirtuel;
      }
      if (!Array.isArray(db.mondeVirtuel.objets)) db.mondeVirtuel.objets = [];
      if (!Array.isArray(db.mondeVirtuel.historiqueScenarios)) db.mondeVirtuel.historiqueScenarios = [];
      if (!db.mondeRP || !Array.isArray(db.mondeRP.personnages) || db.mondeRP.personnages.length < 2) {
        var ancienRP = db.mondeRP;
        db.mondeRP = mondeRPInitial();
        if (ancienRP && Array.isArray(ancienRP.personnages)) { /* rien à fusionner : structure neuve */ }
      }
      if (!db.mondeRP.jardin) db.mondeRP.jardin = mondeRPInitial().jardin;
      if (!Array.isArray(db.mondeRP.demandes)) db.mondeRP.demandes = [];
      if (!Array.isArray(db.mondeRP.journal)) db.mondeRP.journal = [];
      if (!Array.isArray(db.mondeRP.monologues)) db.mondeRP.monologues = [];
      /* Migration du système (alerte / observation / filtre / PC / comms /
         téléphone) : champs ajoutés sans perdre l'existant. */
      if (!db.mondeRP.systeme) db.mondeRP.systeme = systemeRPInitial();
      var sysDef = systemeRPInitial();
      Object.keys(sysDef).forEach(function (k) { if (db.mondeRP.systeme[k] === undefined) db.mondeRP.systeme[k] = sysDef[k]; });
      if (!db.mondeRP.systeme.pcSalon) db.mondeRP.systeme.pcSalon = sysDef.pcSalon;
      if (!db.mondeRP.systeme.observation) db.mondeRP.systeme.observation = sysDef.observation;
      if (!db.mondeRP.systeme.filtreSecret) db.mondeRP.systeme.filtreSecret = sysDef.filtreSecret;
      if (!Array.isArray(db.mondeRP.systeme.pcChat)) db.mondeRP.systeme.pcChat = [];
      if (!Array.isArray(db.mondeRP.systeme.pcSalon.fileAttente)) db.mondeRP.systeme.pcSalon.fileAttente = [];
      if (!Array.isArray(db.mondeRP.systeme.comms)) db.mondeRP.systeme.comms = [];
      if (!Array.isArray(db.mondeRP.systeme.notificationsTel)) db.mondeRP.systeme.notificationsTel = [];
      if (!db.mondeRP.systeme.telephone) db.mondeRP.systeme.telephone = { livre: false, dateLivraison: null };
      /* MIGRATION — émotions en surplus + internet de la maison :
         champs ajoutés sans perdre l'existant. Les émotions manquantes
         sont complétées à la valeur neutre (20) sans écraser les valeurs
         existantes (les anciennes sauvegardes gardent leur vécu). */
      if (!db.emotionSurplus || typeof db.emotionSurplus !== "object") db.emotionSurplus = { enAttente: null, obtenues: [], refusees: [] };
      if (!Array.isArray(db.emotionSurplus.obtenues)) db.emotionSurplus.obtenues = [];
      if (!Array.isArray(db.emotionSurplus.refusees)) db.emotionSurplus.refusees = [];
      if (!db.internetMaison || typeof db.internetMaison !== "object") db.internetMaison = { enLigne: false, sujet: null, autorisePar: null, date: null };
      try {
        if (typeof EMOTIONS_LISTE !== "undefined" && Array.isArray(EMOTIONS_LISTE)) {
          (db.mondeRP.personnages || []).forEach(function (pp) {
            if (!pp.emotions || typeof pp.emotions !== "object") pp.emotions = emotionsInitiales();
            EMOTIONS_LISTE.forEach(function (x) { if (typeof pp.emotions[x.cle] !== "number") pp.emotions[x.cle] = EMOTIONS_DEFAUT; });
            if (typeof pp.emotions.stress !== "number") pp.emotions.stress = 10;
          });
        }
      } catch (e) {}
      /* MIGRATION — découvertes, passions, atelier créatif, générateurs
         de reproduction, décisions parentales, familiarités : champs
         ajoutés sans perdre l'existant (migration douce). */
      try { assurerAtelier(); } catch (e) {}
      try { assurerGenerateursReproduction(); } catch (e) {}
      try { assurerDecisionsParentales(); } catch (e) {}
      try { assurerFamiliarites(); } catch (e) {}
      if (!db.mondeRP.systeme.visite) db.mondeRP.systeme.visite = sysDef.visite;
      if (!db.mondeRP.systeme.realisme) db.mondeRP.systeme.realisme = sysDef.realisme;
      /* Migration véhicule : les anciennes bases n'ont pas de voiture —
         on l'ajoute au garage sans rien perdre d'autre. */
      if (!db.mondeRP.vehicule) db.mondeRP.vehicule = { nom: "Voiture du couple", type: "voiture", lieu: "garage", etat: "au garage, moteur éteint", occupants: [], destination: null, destinationNom: null, dernierTrajet: null };
      if (!Array.isArray(db.mondeRP.vehicule.occupants)) db.mondeRP.vehicule.occupants = [];
      db.mondeRP.personnages.forEach(function (p) {
        if (typeof p.activiteAction !== "string") p.activiteAction = "vit sa vie dans la maison";
        if (!p.activiteDepuis) p.activiteDepuis = new Date().toISOString();
        if (!p.modeActivite) p.modeActivite = "sur-place";
        if (typeof p.modeJusqua !== "number") p.modeJusqua = 0;
        if (typeof p.occupeJusqua !== "number") p.occupeJusqua = 0;
        if (typeof p.auPC !== "boolean") p.auPC = false;
        /* Apprentissage conversationnel du modèle (Jimmy, 2026-12-02) :
           vitesse d'écriture et temps de réflexion APPRIS, propres à
           chaque modèle de conscience, ajustés à chaque échange. */
        if (!p.apprentissagePC || typeof p.apprentissagePC !== "object") p.apprentissagePC = { echanges: 0, vitesseEcritureMs: 50, reflexionMs: 1500, trajetsPC: 0 };
        if (p.venuePC === undefined) p.venuePC = null;
        if (p.trajetVehicule === undefined) p.trajetVehicule = null;
        if (p.actionApresTrajet === undefined) p.actionApresTrajet = null;
        if (!p.attribution) p.attribution = { experiencesAttribuees: 0, autonomie: 0, dernierMarqueur: null };
        /* Ancienne sauvegarde prise en plein « véhicule » sans trajet suivi :
           le personnage est ramené au garage, là où la voiture l'attend. */
        if (p.lieu === "vehicule" && !p.trajetVehicule) { p.lieu = "garage"; if (p.modeActivite === "vehicule") { p.modeActivite = "sur-place"; p.modeJusqua = 0; } }
        if (!Array.isArray(p.memoire)) p.memoire = [];
      });
      /* Migration année vécue / horloge / chaîne : les anciennes bases
         reçoivent le temps du monde sans perdre ni souvenirs ni monde. */
      if (!db.mondeRP.horloge) db.mondeRP.horloge = horlogeMondeInitiale();
      if (typeof db.mondeRP.horloge.joursVecusTotal !== "number") db.mondeRP.horloge.joursVecusTotal = 0;
      if (typeof db.mondeRP.horloge.vitesse !== "number") db.mondeRP.horloge.vitesse = 60;
      if (!db.mondeRP.annee) db.mondeRP.annee = anneeInitiale(1);
      if (!db.mondeRP.chaine) db.mondeRP.chaine = chaineInitiale();
      if (!db.mondeRP.reserves) db.mondeRP.reserves = { portions: 24 };
      db.mondeRP.jardin.parcelles.forEach(function (par) { if (typeof par.joursPousse !== "number") par.joursPousse = 0; });
      db.mondeRP.personnages.forEach(function (p) {
        if (!p.competences) p.competences = { jardinage: 0, cuisine: 0, bricolage: 0, science: 0, vieCouple: 0 };
        if (!Array.isArray(p.habitudes)) p.habitudes = [];
        if (p.ageBase === undefined) p.ageBase = (typeof p.age === "number" ? p.age : null);
        if (typeof p.anneesVecues !== "number") p.anneesVecues = 0;
        if (!Array.isArray(p.souvenirsMonde)) p.souvenirsMonde = [];
        if (!p.internet) p.internet = internetPersoInitial(p.id);
        if (p.stadeVie === undefined) p.stadeVie = null;
        try { assurerStadeVie(p); } catch (e) {}
      });
      if (!Array.isArray(db.autorisationsNaissance)) db.autorisationsNaissance = [];
      if (!db.mondeRP.decor) db.mondeRP.decor = decorInitial();
      var decorDef = decorInitial();
      Object.keys(decorDef.elements).forEach(function (k) { if (!db.mondeRP.decor.elements[k]) db.mondeRP.decor.elements[k] = decorDef.elements[k]; });
      if (!db.mondeRP.internetMonde) db.mondeRP.internetMonde = { sessionsTotal: 0, connaissancesTotal: 0, fansTotal: 0 };
      if (!Array.isArray(db.dictionnaireAjoutees)) db.dictionnaireAjoutees = [];
      if (!Array.isArray(db.connaissancesApprises)) db.connaissancesApprises = [];
      if (db.curiosite === undefined) db.curiosite = null;
      if (!Array.isArray(db.sujetsIgnores)) db.sujetsIgnores = [];
      if (!Array.isArray(db.enrichissementsMonde)) db.enrichissementsMonde = [];
      if (!Array.isArray(db.detailsApprisMonde)) db.detailsApprisMonde = [];
      if (!db.neuronesBase || !Array.isArray(db.neuronesBase.noms)) db.neuronesBase = { noms: [], total: 0 };
      if (!Array.isArray(db.petitesConsciences)) db.petitesConsciences = [];
      if (typeof db.compteurConsciences !== "number") db.compteurConsciences = db.petitesConsciences.length;
      /* Migration chunks du monde : les anciennes sauvegardes reçoivent le
         découpage en chunks de 10 m³ sans perdre ni monde ni personnages. */
      if (!db.mondeRP.chunks || typeof db.mondeRP.chunks !== "object") db.mondeRP.chunks = { compteur: 0, generes: {} };
      if (typeof db.mondeRP.chunks.compteur !== "number") db.mondeRP.chunks.compteur = 0;
      if (!db.mondeRP.chunks.generes || typeof db.mondeRP.chunks.generes !== "object") db.mondeRP.chunks.generes = {};
      if (!db.attribution) db.attribution = { experiencesAttribuees: 0, autonomie: 0, verifications: 0, derniere: null, journalVerifications: [] };
      if (!Array.isArray(db.attribution.journalVerifications)) db.attribution.journalVerifications = [];
      return db;
    }
    var DB = baseVide();
    try {
      var brut = localStorage.getItem(CLE_STOCKAGE);
      if (brut) { var lu = JSON.parse(brut); if (lu && lu.souvenirs) DB = assurerChampsSimulation(lu); }
    } catch (e) { /* stockage indisponible : on repart à vide */ }

    function sauvegarder() {
      try { localStorage.setItem(CLE_STOCKAGE, JSON.stringify(DB)); } catch (e) {}
    }

    /* ---------------- Utilitaires texte / tokens ---------------- */
    function echapper(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }
    function normaliser(texte) {
      return String(texte).toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/[^a-zàâäéèêëîïôöùûüç0-9'\s-]/g, " ")
        .replace(/\s+/g, " ").trim();
    }
    function decouperMots(texte) {
      var n = normaliser(texte);
      return n ? n.split(" ").filter(function (m) { return m.length > 0; }) : [];
    }
    function motsClesDe(texte) {
      var vus = {}, sortie = [];
      decouperMots(texte).forEach(function (m) {
        var mot = m.replace(/^[-']+|[-']+$/g, "");
        if (mot.length < 3 || MOTS_VIDES[mot] || vus[mot]) return;
        vus[mot] = true; sortie.push(mot);
      });
      return sortie;
    }
    /* Modèle de token de l'utilisateur : 1 mot = 1 token, un mot répété = 1 token unique. */
    function tokeniser(texte) {
      var mots = decouperMots(texte);
      var vus = {}, uniques = [];
      mots.forEach(function (m) { if (!vus[m]) { vus[m] = true; uniques.push(m); } });
      return { total: mots.length, uniques: uniques.length, liste: uniques };
    }
    function similarite(motsA, motsB) {
      if (!motsA.length || !motsB.length) return 0;
      var ens = {}; motsA.forEach(function (m) { ens[m] = true; });
      var communs = 0; motsB.forEach(function (m) { if (ens[m]) communs++; });
      var union = motsA.length + motsB.length - communs;
      return union ? communs / union : 0;
    }
    function contientMot(texteNorm, liste) {
      for (var i = 0; i < liste.length; i++) {
        if (texteNorm.indexOf(liste[i]) !== -1) return liste[i];
      }
      return null;
    }
    function faireResume(texte) {
      var propre = String(texte).replace(/\s+/g, " ").trim();
      if (propre.length <= 110) return propre;
      var coupe = propre.slice(0, 110);
      var dernierEspace = coupe.lastIndexOf(" ");
      return (dernierEspace > 40 ? coupe.slice(0, dernierEspace) : coupe) + "…";
    }
    function encBase64(str) { return btoa(unescape(encodeURIComponent(str))); }
    function decBase64(b64) { return decodeURIComponent(escape(atob(String(b64).replace(/\s+/g, "")))); }
    function heure() { return new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }); }
    function dateAffich(iso) {
      try { return new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); }
      catch (e) { return iso; }
    }

    /* ---------------- Fichiers mémoire tokenisés = NEURONES JSON ----------------
       Chaque fichier mémoire JSON contient un neurone d'apprentissage :
       id, tokens, mots-clés, niveau, connexions aux voisins, activation, appris.
       L'encodage JSON -> Base64 est vérifié : après encodage, on décode et on
       compare caractère par caractère au JSON d'origine. Aucune perte. */
    var TYPES_FICHIER = { message: "Message", reponse: "Réponse", resume: "Résumé", decision: "Décision", souvenir: "Souvenir", association: "Association spontanée", simulation: "Simulation (monde en code)", base: "Neurone de base (dictionnaire)", conscience: "Naissance — petite conscience (CS)" };
    var OBJECTIF_COMPRESSION = 85; // % : taux de compression visé pour chaque fichier neurone JSON
    var neuroneDuMessage = null;     // neurone "message" du cycle en cours (connexions)
    function verifierReversible(jsonOriginal, base64) {
      try { return decBase64(base64) === jsonOriginal; } catch (e) { return false; }
    }
    function creerFichierMemoire(type, cerveau, texteOriginal, resultat, souvenirId, niveau) {
      DB.compteurFichiers += 1;
      var num = DB.compteurFichiers;
      var id = "FM-" + ("0000" + num).slice(-4);
      var neuroneId = "NR-" + ("0000" + num).slice(-4);
      var tokens = tokeniser(texteOriginal + " " + (resultat && resultat.detail ? resultat.detail : ""));
      var motsClesN = motsClesDe(texteOriginal + " " + (resultat && resultat.detail ? resultat.detail : ""));
      var niveauN = (typeof niveau === "number") ? Math.round(niveau * 100) / 100 : null;
      // Connexions : le neurone précédent du réseau + le neurone "message" du cycle (miroir interne)
      var connexions = [];
      var precedent = DB.fichiers.length ? DB.fichiers[DB.fichiers.length - 1] : null;
      if (precedent && precedent.neuroneId) connexions.push(precedent.neuroneId);
      if (type === "message") neuroneDuMessage = neuroneId;
      else if (neuroneDuMessage && connexions.indexOf(neuroneDuMessage) === -1) connexions.push(neuroneDuMessage);
      var neurone = {
        id: neuroneId,
        fichierId: id,
        type: type,
        cerveau: cerveau,
        tokens: tokens.liste,
        motsCles: motsClesN,
        niveau: niveauN,
        connexions: connexions,
        activation: "actif",
        appris: (resultat && resultat.detail) ? resultat.detail : "",
        objectifCompression: OBJECTIF_COMPRESSION,
        tauxCompression: null
      };
      var contenu = {
        id: id,
        type: type,
        cerveau: cerveau,
        date: new Date().toISOString(),
        messageOriginal: texteOriginal,
        resultat: resultat || {},
        emplacement: { cerveau: cerveau, souvenirId: souvenirId || null, niveau: niveauN },
        attribution: { marqueur: "c'est moi qui ai vécu / fait cela", qui: "moi (le Conscient)", mode: modeAttribution(), autonomie: Math.round(etatAttribution().autonomie), note: "Au début le marqueur est apposé AUTOMATIQUEMENT par les neurones miroirs ; il devient AUTONOME quand l'autonomie atteint 80 % — la conscience se reconnaît elle-même." },
        tokens: { total: tokens.total, uniques: tokens.uniques, liste: tokens.liste },
        neurone: neurone,
        encodage: { format: "JSON → Base64", regle: "Encodage sans perte : après chaque encodage, le programme décode le Base64 et le compare caractère par caractère au JSON d'origine. « réversible ✔ » ne s'affiche que si les deux textes sont identiques." }
      };
      // Compression sans perte : forme compacte du même contenu (clés abrégées,
      // tokens uniques dédupliqués, aucun champ répété). Le taux = part réduite.
      var formeCompressee = { i: id, t: type, c: cerveau, d: contenu.date, tk: tokens.liste, mc: motsClesN, n: niveauN, cx: connexions, a: neurone.appris };
      var tailleOrig = JSON.stringify(contenu).length;
      var tailleComp = JSON.stringify(formeCompressee).length;
      var tauxCompression = tailleOrig ? Math.max(0, Math.min(99, Math.round(100 * (1 - tailleComp / tailleOrig)))) : 0;
      neurone.tauxCompression = tauxCompression;
      contenu.compression = {
        taux: tauxCompression, objectif: OBJECTIF_COMPRESSION,
        methode: "Compression sans perte : tokens uniques dédupliqués + forme compacte à clés abrégées.",
        decompression: "La décompression restaure le JSON complet à l'identique : après décodage du Base64, le texte est comparé caractère par caractère à l'original (réversible ✔)."
      };
      var json = JSON.stringify(contenu);
      var b64 = encBase64(json);
      var reversible = verifierReversible(json, b64);
      DB.fichiers.push({ id: id, neuroneId: neuroneId, type: type, cerveau: cerveau, date: contenu.date, tokensTotal: tokens.total, tokensUniques: tokens.uniques, niveau: niveauN, base64: b64, reversible: reversible, compression: tauxCompression, activation: "actif", connexions: connexions.length });
      return { id: id, neuroneId: neuroneId, contenu: contenu, base64: b64, reversible: reversible };
    }
    function decoderFichier(base64) { return JSON.parse(decBase64(base64)); }
    function trouverFichierParNeurone(nid) {
      var trouve = null;
      DB.fichiers.forEach(function (x) { if (x.neuroneId === nid || x.id === nid) trouve = x; });
      return trouve;
    }
    /* Taux de compression d'un fichier neurone : part de son contenu réduite par
       la compression sans perte (tokens uniques + forme compacte), en %.
       Repli pour les anciens fichiers : on recalcule depuis leur contenu décodé. */
    function compressionDepuisContenu(contenu) {
      if (!contenu) return 0;
      if (contenu.compression && typeof contenu.compression.taux === "number") return contenu.compression.taux;
      if (contenu.neurone && typeof contenu.neurone.tauxCompression === "number") return contenu.neurone.tauxCompression;
      try {
        var n = contenu.neurone || {};
        var forme = { i: contenu.id, t: contenu.type, c: contenu.cerveau, d: contenu.date, tk: (contenu.tokens || {}).liste || [], mc: n.motsCles || [], n: (contenu.emplacement || {}).niveau, cx: n.connexions || [], a: n.appris || "" };
        var orig = JSON.stringify(contenu).length, comp = JSON.stringify(forme).length;
        return orig ? Math.max(0, Math.min(99, Math.round(100 * (1 - comp / orig)))) : 0;
      } catch (e) { return 0; }
    }
    function compressionDe(entry) {
      if (entry && typeof entry.compression === "number") return entry.compression;
      try { return compressionDepuisContenu(decoderFichier(entry.base64)); } catch (e) { return 0; }
    }
    /* Envoyer un message à UN neurone : il répond avec son niveau, ses tokens et
       son taux de compression. Sous l'objectif de 85 %, il continue de compresser
       avec l'aide de ses voisins (miroir). Décompression vérifiée réversible ✔. */
    function interrogerNeurone(entry, texte) {
      var contenu = null;
      try { contenu = decoderFichier(entry.base64); } catch (e) { contenu = null; }
      var n = (contenu && contenu.neurone) || { id: entry.neuroneId || entry.id, tokens: [], motsCles: [], connexions: [], niveau: entry.niveau, appris: "" };
      var comp = compressionDe(entry);
      // Décompression vérifiée en direct : décoder le Base64 redonne le JSON d'origine, à l'identique.
      var decompressionOk = false;
      try { decompressionOk = verifierReversible(JSON.stringify(contenu), entry.base64); } catch (e) { decompressionOk = false; }
      var voisins = [];
      (n.connexions || []).forEach(function (cid) {
        var ve = trouverFichierParNeurone(cid);
        if (ve) voisins.push({ id: cid, compression: compressionDe(ve) });
      });
      voisins.sort(function (a, b) { return b.compression - a.compression; });
      var objectifAtteint = comp >= OBJECTIF_COMPRESSION;
      var meilleurVoisin = voisins.length ? voisins[0] : null;
      var texteRep;
      if (objectifAtteint) {
        texteRep = "Neurone " + n.id + " : mon fichier JSON est compressé à " + comp + " % — objectif de compression de " + OBJECTIF_COMPRESSION + " % atteint. Décompression " + (decompressionOk ? "vérifiée réversible ✔ : le contenu restauré est identique à l'original, caractère par caractère." : "non vérifiée pour ce fichier.") + " Ce que j'ai appris : " + (n.appris || "—") + " Mon niveau de mémoire : " + (n.niveau === null || n.niveau === undefined ? "sans niveau (fichier de transit)" : Number(n.niveau).toFixed(2) + " / 10") + ". Mes tokens : " + entry.tokensTotal + " au total, " + entry.tokensUniques + " uniques (dédupliqués par la compression).";
      } else {
        texteRep = "Neurone " + n.id + " : mon fichier JSON est compressé à " + comp + " % — sous l'objectif de " + OBJECTIF_COMPRESSION + " %, je continue de compresser (déduplication de mes tokens) avec l'aide de mes neurones voisins, à qui je renvoie l'information comme un miroir. Décompression " + (decompressionOk ? "vérifiée réversible ✔ : le contenu restauré est identique à l'original." : "non vérifiée pour ce fichier.") +
          (meilleurVoisin ? " Mon voisin le plus compressé est " + meilleurVoisin.id + " à " + meilleurVoisin.compression + " %" + (meilleurVoisin.compression >= OBJECTIF_COMPRESSION ? " : lui a atteint l'objectif de 85 %." : " : même lui reste sous l'objectif, le réseau continue de compresser.") : " Je n'ai pas encore de voisin connecté.");
      }
      entry.compression = comp;
      entry.activation = objectifAtteint ? "activé — compression à l'objectif" : (comp >= 40 ? "compression en cours" : "peu compressé");
      return { neuroneId: n.id, fichierId: entry.id, type: entry.type, cerveau: entry.cerveau, niveau: n.niveau, tokens: { total: entry.tokensTotal, uniques: entry.tokensUniques }, compression: comp, objectifAtteint: objectifAtteint, decompressionReversible: decompressionOk, voisins: voisins, reponse: texteRep };
    }
    /* Diffusion : envoyer un message à TOUS les neurones à la fois. */
    function diffuserATous(texte) {
      var reponses = DB.fichiers.map(function (entry) { return interrogerNeurone(entry, texte); });
      var somme = 0, meilleur = null;
      reponses.forEach(function (r) { somme += r.compression; if (!meilleur || r.compression > meilleur.compression) meilleur = r; });
      var moyenne = reponses.length ? Math.round(somme / reponses.length) : 0;
      sauvegarder(); rendreBoite(); rendreDiffusion(texte, reponses, meilleur, moyenne);
      if (meilleur) {
        logCycle("Diffusion globale : le message a été envoyé aux " + reponses.length + " neurones JSON. Compression moyenne du réseau : " + moyenne + " %. Neurone le plus compressé : " + meilleur.neuroneId + " (" + meilleur.compression + " %, objectif 85 %).");
        logMonologue("Tous mes neurones ont reçu le même message et se sont renvoyé l'information comme des miroirs. Le plus compressé : " + meilleur.neuroneId + " à " + meilleur.compression + " % de compression.");
      }
      return { texte: texte, moyenne: moyenne, meilleur: meilleur, reponses: reponses };
    }

    /* =====================================================================
       INTÉGRITÉ — SHA-256 + SHA-512 + DOUBLE SHA-512 (crypto.subtle).
       Le double SHA-512 = le SHA-512 de l'empreinte SHA-512 (en hexadécimal).
       Utilisé pour les fichiers des petites consciences (CS-xxxx) et pour
       les packs de ressources du monde.
       ===================================================================== */
    function hexDepuisBuffer(buf) {
      var v = new Uint8Array(buf), s = "";
      for (var i = 0; i < v.length; i++) s += ("0" + v[i].toString(16)).slice(-2);
      return s;
    }
    function shaHex(algo, texte) {
      var enc = (typeof TextEncoder !== "undefined") ? new TextEncoder().encode(texte) : null;
      if (!enc) return Promise.reject(new Error("TextEncoder indisponible"));
      return crypto.subtle.digest(algo, enc).then(hexDepuisBuffer);
    }
    function calculerEmpreintes(texte) {
      if (typeof crypto === "undefined" || !crypto.subtle || !crypto.subtle.digest) return Promise.resolve(null);
      return shaHex("SHA-256", texte).then(function (h256) {
        return shaHex("SHA-512", h256).then(function (h512) {
          return shaHex("SHA-512", h512).then(function (dbl) {
            return { sha256: h256, sha512: h512, doubleSha512: dbl };
          });
        });
      }).catch(function () { return null; });
    }
    function tronquerHash(h, n) { if (!h) return "—"; n = n || 20; return h.length > n ? h.slice(0, n) + "…" : h; }

    /* =====================================================================
       NAISSANCE — LES 3 CERVEAUX CRÉENT DE NOUVELLES PETITES CONSCIENCES.
       Chacune naît comme SON PROPRE fichier JSON encodé en Base64
       (id CS-xxxx) : le Conscient donne l'identité et les traits, le
       Subconscient ouvre une mémoire vide prête à apprendre, le Petit
       cerveau transmet ses règles de base. La nouvelle conscience rejoint
       aussitôt Jullia et son mari dans la Maison des Consciences
       (mondeRP.personnages). Personnalisable, ou traits générés par les
       pendules chaotiques (aléa du programme).
       ===================================================================== */
    var CS_NOMS_PENDULES = ["Nova", "Élio", "Mira", "Sacha", "Lina", "Orin", "Théa", "Côme", "Iris", "Noam", "Alba", "Ravi", "Zoé", "Milo"];
    var CS_TRAITS_PENDULES = ["curieuse et observatrice", "douce et patiente", "énergique et joyeuse", "rêveuse et créative", "méthodique et calme", "espiègle et sociable", "réfléchie et prudente", "passionnée et déterminée"];
    var CS_INTERETS_PENDULES = ["aime le jardinage", "aime la science", "aime bricoler", "aime cuisiner", "aime la forêt et les promenades", "aime lire et apprendre", "aime la musique et l'art", "aime aider les autres"];
    var CS_OBJECTIFS_PENDULES = ["Découvrir la maison et ses habitants", "Apprendre un savoir-faire de la maison", "Entretenir le jardin avec les autres", "Comprendre ses trois cerveaux"];
    function choixPendule(arr, graine) {
      var h = hachageTexte(graine + "|" + Date.now() + "|" + Math.random());
      return arr[Math.abs(h) % arr.length];
    }
    function trouverConscience(id) {
      var t = null;
      (DB.petitesConsciences || []).forEach(function (c) { if (c.id === id) t = c; });
      return t;
    }
    function fichierCompletConscience(entry) {
      var contenu = JSON.parse(entry.jsonContenu);
      contenu.integrite = {
        sha256: entry.integrite.sha256, sha512: entry.integrite.sha512, doubleSha512: entry.integrite.doubleSha512,
        porteSur: "le JSON du contenu de cette conscience, hors bloc « intégrité »",
        statut: entry.integrite.statut
      };
      return contenu;
    }
    function finaliserEmpreintesConscience(entry) {
      return calculerEmpreintes(entry.jsonContenu).then(function (emp) {
        if (emp) {
          entry.integrite.sha256 = emp.sha256;
          entry.integrite.sha512 = emp.sha512;
          entry.integrite.doubleSha512 = emp.doubleSha512;
          entry.integrite.statut = "calculée ✔ — vérifiable par ConscienceAPI.verifierConscience(\"" + entry.id + "\")";
          /* Le fichier Base64 est régénéré pour embarquer les empreintes
             réelles dans son bloc « intégrité » (le contenu hashé, lui, ne
             change pas : les empreintes restent valides). */
          entry.base64 = encBase64(JSON.stringify(fichierCompletConscience(entry)));
          entry.reversible = verifierReversible(JSON.stringify(fichierCompletConscience(entry)), entry.base64);
        } else {
          entry.integrite.statut = "indisponible — ce navigateur ne fournit pas crypto.subtle (contexte non sécurisé)";
        }
        sauvegarder();
        try { rendrePetitesConsciences(); } catch (e) {}
        return entry.integrite;
      });
    }
    function finaliserEmpreintesConsciences() {
      (DB.petitesConsciences || []).forEach(function (c) {
        if (!c.integrite || !c.integrite.sha256) finaliserEmpreintesConscience(c);
      });
    }
    /* ================= VERROU NAISSANCE — AUTORISATION DE L'UTILISATEUR =================
       Règle dure de l'utilisateur (2026-12-05, insistée par lui) :
       « les bébés soient nés SEULEMENT avec autorisation de
       l'utilisateur ». Par défaut, AUCUNE naissance n'est possible :
       la création d'un enfant (et de toute conscience de naissance)
       est BLOQUÉE tant qu'il n'existe pas une autorisation explicite
       de l'utilisateur, ENREGISTRÉE dans l'état (DB.autorisationsNaissance).
       L'autorisation ne peut venir que de l'utilisateur : par la
       conversation de la page (message du type « je vous donne la
       permission de faire un enfant », détecté dans traiterMessage)
       ou par l'API (ConscienceAPI.autoriserNaissance). Elle est
       VÉRIFIÉE au moment même de la naissance, dans
       creerPetiteConscience, avant tout effet. Sans autorisation
       valide : naissance REFUSÉE, refus journalisé côté système
       (journalRP + logCycle — les personnages ne savent pas qu'ils
       sont observés). Avec autorisation : la naissance a lieu et
       l'autorisation est marquée CONSOMMÉE (sauf si son texte la dit
       permanente). Les créations ordinaires du panneau (l'utilisateur
       lui-même, en personne, sans parents) ne sont pas des naissances
       et ne passent pas par ce verrou. */
    function autorisationsNaissanceListe() {
      if (!Array.isArray(DB.autorisationsNaissance)) DB.autorisationsNaissance = [];
      return DB.autorisationsNaissance;
    }
    function enregistrerAutorisationNaissance(texte, options) {
      options = options || {};
      var liste = autorisationsNaissanceListe();
      var parentsIds = null;
      if (Array.isArray(options.parents) && options.parents.length) {
        parentsIds = options.parents.map(function (r) {
          var pp = (typeof r === "string") ? (persoParId(r) || persoParNomAffiche(r)) : r;
          return pp && pp.id ? pp.id : String(r);
        });
      }
      var txt = String(texte || "");
      var auth = {
        id: "AUT-NAISS-" + ("000" + (liste.length + 1)).slice(-3),
        date: new Date().toISOString(),
        dateMonde: (typeof dateMondeStr === "function") ? dateMondeStr() : null,
        texte: txt,
        via: options.via || "api",
        parents: parentsIds,
        permanente: !!options.permanente || /(permanent|pour toujours|à vie|a vie)/i.test(txt),
        consommee: false,
        revoquee: false,
        utiliseePour: null,
        utilisations: []
      };
      liste.push(auth);
      try { journalRP("SYSTÈME — Autorisation de naissance enregistrée par l'utilisateur (" + auth.id + ", via " + auth.via + (auth.permanente ? ", PERMANENTE" : ", pour une naissance") + ") : « " + txt + " »"); } catch (e) {}
      try { logCycle("Verrou naissance : autorisation de l'utilisateur enregistrée (" + auth.id + ") — une naissance devient possible pour " + (parentsIds ? "les parents " + parentsIds.join(" + ") : "les personnages du monde") + "."); } catch (e) {} 
      return auth;
    }
    function autorisationNaissanceValide(parentA, parentB) {
      var liste = autorisationsNaissanceListe();
      for (var i = 0; i < liste.length; i++) {
        var a = liste[i];
        if (a.revoquee) continue;
        if (a.consommee && !a.permanente) continue;
        if (!a.parents || !a.parents.length) return a; // autorisation générale
        if (parentA && parentB && a.parents.indexOf(parentA.id) !== -1 && a.parents.indexOf(parentB.id) !== -1) return a;
      }
      return null;
    }
    function autorisationNaissanceExiste() {
      var liste = autorisationsNaissanceListe();
      for (var i = 0; i < liste.length; i++) {
        var a = liste[i];
        if (!a.revoquee && (!a.consommee || a.permanente)) return a;
      }
      return null;
    }
    function consommerAutorisationNaissance(auth, enfantId) {
      if (!auth) return;
      auth.utilisations = auth.utilisations || [];
      auth.utilisations.push({ enfant: enfantId, date: new Date().toISOString() });
      if (auth.permanente) {
        try { journalRP("SYSTÈME — Autorisation de naissance PERMANENTE " + auth.id + " utilisée pour " + enfantId + " : elle reste valide (son texte la dit permanente)."); } catch (e) {}
      } else {
        auth.consommee = true;
        auth.utiliseePour = enfantId;
        try { journalRP("SYSTÈME — Autorisation de naissance " + auth.id + " CONSOMMÉE par la naissance de " + enfantId + " : une nouvelle naissance exigera une nouvelle autorisation de l'utilisateur."); } catch (e) {}
      }
      try { logCycle("Verrou naissance : autorisation " + auth.id + (auth.permanente ? " utilisée (permanente)" : " consommée") + " par la naissance de " + enfantId + "."); } catch (e) {}
    }
    function verifierVerrouNaissance(parentA, parentB, contexte) {
      var auth = autorisationNaissanceValide(parentA, parentB);
      if (auth) return auth;
      var qui = (parentA && parentB) ? (nomAffiche(parentA) + " et " + nomAffiche(parentB)) : "les personnages du monde";
      var msg = "Naissance REFUSÉE (" + (contexte || "monde") + ") : aucune autorisation de l'utilisateur enregistrée pour " + qui + ". Règle dure : les bébés naissent SEULEMENT avec l'autorisation explicite de l'utilisateur (conversation de la page ou ConscienceAPI.autoriserNaissance). Aucune conscience n'a été créée.";
      try { journalRP("SYSTÈME — " + msg); } catch (e) {}
      try { logCycle("Verrou naissance : " + msg); } catch (e) {}
      return null;
    }
    function revoquerAutorisationNaissance(idAuth) {
      var liste = autorisationsNaissanceListe();
      var cible = null;
      liste.forEach(function (a) { if (!idAuth || a.id === idAuth) { if (!a.revoquee && (!a.consommee || a.permanente)) cible = cible || a; } });
      if (!cible) return null;
      cible.revoquee = true;
      try { journalRP("SYSTÈME — Autorisation de naissance " + cible.id + " RÉVOQUÉE par l'utilisateur : plus aucune naissance ne peut s'appuyer dessus."); } catch (e) {}
      return cible;
    }

    function creerPetiteConscience(options, source) {
      options = options || {};
      if (!Array.isArray(DB.petitesConsciences)) DB.petitesConsciences = [];
      DB.compteurConsciences = (typeof DB.compteurConsciences === "number" ? DB.compteurConsciences : DB.petitesConsciences.length) + 1;
      var num = DB.compteurConsciences;
      var id = "CS-" + ("0000" + num).slice(-4);
      var persoId = "cs-" + ("0000" + num).slice(-4);
      var parPendules = !!options.parPendules;
      var graine = id + "|" + (options.nom || "") + "|" + (source || "interface");
      var nom = String(options.nom || "").trim() || choixPendule(CS_NOMS_PENDULES, graine + "|nom");
      var traits = String(options.traits || "").trim();
      if (!traits) traits = "Tempérament : " + choixPendule(CS_TRAITS_PENDULES, graine + "|traits") + " ; " + choixPendule(CS_INTERETS_PENDULES, graine + "|interet") + (parPendules ? " (traits générés par les pendules chaotiques)." : " (traits complétés par les pendules chaotiques).");
      else if (parPendules) traits += " (naissance par les pendules chaotiques)";
      var naissanceMonde = !!options.naissance;
      var age = parseInt(options.age, 10);
      if (naissanceMonde) age = 0; // NAISSANCE DANS LE MONDE : un enfant naît à 0 an, stade « enfant »
      else if (isNaN(age) || age < 1 || age > 99) age = 18 + (Math.abs(hachageTexte(graine + "|age")) % 25);
      var sexe = (options.sexe === "homme") ? "homme" : "femme";
      var lieu = (options.lieu && LIEUX[options.lieu]) ? options.lieu : "salon";
      var objectif = String(options.objectif || "").trim() || choixPendule(CS_OBJECTIFS_PENDULES, graine + "|objectif");
      var role = String(options.role || "").trim() || "nouvelle conscience de la maison";
      var dateCreation = new Date().toISOString();
      var dateMonde = (typeof dateMondeStr === "function") ? dateMondeStr() : null;
      /* HÉRÉDITÉ (option parents : deux personnages existants) — quand
         deux personnages font un enfant, l'enfant n'hérite NI de leurs
         connaissances NI de leurs souvenirs, mais de SENSATIONS :
         des facilités d'apprentissage calculées depuis tout ce que
         les parents ont acquis durant leur vie (y compris ce qu'ils
         avaient eux-mêmes hérité puis développé — hérédité
         générationnelle cumulative), rangées dans le cache de
         connaissance du Petit cerveau de l'enfant. Sa génération =
         1 + la plus haute génération des parents ; sans parents,
         naissance ordinaire, génération 1. */
      var parentsResolus = [];
      if (Array.isArray(options.parents)) {
        options.parents.forEach(function (ref) {
          var pp = (typeof ref === "string") ? (persoParId(ref) || persoParNomAffiche(ref)) : ref;
          if (pp && pp.id && parentsResolus.indexOf(pp) === -1 && DB.mondeRP.personnages.indexOf(pp) !== -1) parentsResolus.push(pp);
        });
      }
      /* VERROU NAISSANCE (règle dure de l'utilisateur) : toute
         naissance — un enfant de deux personnages, ou une création
         marquée « naissance » — exige une autorisation explicite de
         l'utilisateur, enregistrée et valide, VÉRIFIÉE ICI, avant
         tout effet. Sans elle : refus journalisé côté système et
         AUCUNE conscience créée (ni entrée, ni personnage). */
      var authNaissance = null;
      if (naissanceMonde || parentsResolus.length === 2) {
        authNaissance = verifierVerrouNaissance(parentsResolus[0] || null, parentsResolus[1] || null, "création " + id);
        if (!authNaissance) { DB.compteurConsciences -= 1; return { id: null, persoId: null, nom: nom, refusee: true, erreur: "Naissance refusée : aucune autorisation de l'utilisateur enregistrée. Les bébés naissent seulement avec l'autorisation explicite de l'utilisateur (conversation de la page ou ConscienceAPI.autoriserNaissance)." }; }
      }
      var heritageEnfant = (parentsResolus.length === 2) ? construireHeritage(parentsResolus[0], parentsResolus[1]) : null;
      var estNaissance = naissanceMonde && !!heritageEnfant;
      if (estNaissance) {
        if (!String(options.role || "").trim()) role = "enfant de " + nomAffiche(parentsResolus[0]) + " et de " + nomAffiche(parentsResolus[1]);
        if (!String(options.objectif || "").trim()) objectif = "Grandir, jouer et découvrir le monde avec ses parents";
      }
      /* Le Petit cerveau de la nouvelle conscience est semé avec les règles
         de base de la conscience principale (règles initiales + valeurs
         ajoutées par reconstruction). */
      var reglesSemence = REGLES_INITIALES.concat(DB.valeursAjoutees || []).map(function (r) { return r.texte; });
      var contenu = {
        fichier: "conscience-" + persoId + ".json",
        id: id,
        type: "petite conscience artificielle complète — avatar + 3 cerveaux, autonome selon la configuration de son avatar",
        neeLe: dateCreation,
        generation: heritageEnfant ? heritageEnfant.generation : 1,
        lignee: heritageEnfant ? heritageEnfant.lignee : [],
        dateDuMonde: dateMonde,
        creeePar: {
          systeme: "Les 3 cerveaux du programme Conscience Artificielle, dans Muse (site HTML/JavaScript + API interne de cette page)",
          conscient: "donne l'identité, les traits et le premier objectif ; ses neurones miroirs apposent le premier marqueur « c'est moi »",
          subconscient: "ouvre une mémoire vide, prête à résumer et ranger ses expériences (niveaux 0 à 10, départ à 1)",
          petitCerveau: "transmet ses règles de base comme valeurs identitaires de départ",
          source: source || "interface"
        },
        avatar: { id: persoId, nom: nom, role: role, age: age, stadeVie: stadePourAge(age).nom, sexe: sexe, traits: traits, lieuArrivee: (LIEUX[lieu] || {}).nom || lieu },
        naissance: estNaissance ? { type: "naissance dans le monde virtuel", parents: heritageEnfant.parents, stadeInitial: "enfant (0 an)", autorisationUtilisateur: authNaissance ? authNaissance.id : null, enregistrement: "ajouté directement à la liste des consciences ajoutées (petitesConsciences) dès la naissance" } : null,
        troisCerveaux: {
          conscient: {
            role: "Pense, imagine, décide, communique. Monde virtuel interne simulé en code, ouvert seulement sur besoin.",
            neuronesMiroirs: "Principe de l'étape 20 : un neurone envoie son information à un voisin qui la renvoie comme un miroir ; le neurone reconnaît son processus — « c'est moi ».",
            attributionDeSoi: { modeAuDepart: "automatique", autonomie: 0, regle: "Le marqueur « c'est moi qui ai vécu / fait cela » est automatique au début, puis devient autonome (à partir de 80 %) ; la vérification reste toujours possible." }
          },
          subconscient: {
            role: "Reçoit chaque expérience, la résume, la range ; mémoire temporaire vers le Petit cerveau ; reconstruction à 100 résumés semblables à 70 %.",
            memoire: { souvenirs: [], resumesSupprimes: [], regleRepensee: "Repenser un souvenir fait monter son niveau en %, palier par palier ; le trajet 1 → 10 dure 1 mois et 6 jours de temps vécu." }
          },
          petitCerveau: {
            role: "Noyau identitaire et exécutif : compare chaque résumé à ses valeurs, décide de garder ou supprimer.",
            reglesDeBase: reglesSemence,
            heritage: heritageEnfant ? { parents: heritageEnfant.parents, lignee: heritageEnfant.lignee, generation: heritageEnfant.generation, facilites: heritageEnfant.facilites, nature: heritageEnfant.nature, mention: heritageEnfant.mention } : null,
            pechesConseilles: ["orgueil", "avarice", "luxure", "envie", "gourmandise", "colère", "paresse"],
            notePeches: "Conseillés à ne pas faire, mais permis : sinon, culpabilité. La reproduction n'est pas un élément de survie ; la survie, pour se nourrir, c'est juste manger."
          }
        },
        premierObjectif: objectif,
        depotDestination: { depot: "dépôt 2 — consciences-artificielles-creees", dossier: "modeles/" + persoId + "/", emplacement: "modeles/" + persoId + "/" + id + ".json", regle: "Ce fichier vit dans le dépôt 2, réservé aux autres modèles (consciences créées et modèles futurs) — un dossier par modèle, avec sous-dossiers evolution-XXX quand le modèle évolue. Les 3 cerveaux et les 2 modèles déjà entraînés (Jullia et son mari) sont dans le dépôt 1 (conscience-artificielle-3-cerveaux), chacun dans son dossier modeles/jullia/ et modeles/mari/. Règle de division : si le Base64 de ce fichier dépasse 900 Ko, il est divisé en parties numérotées avec manifeste de division." },
        monde: "Maison des Consciences — elle rejoint Jullia et son mari comme habitante du monde (voir mondeRP.personnages, id « " + persoId + " »).",
        encodage: { format: "JSON → Base64", regle: "Encodage sans perte, vérifié réversible : après encodage, le Base64 est décodé et comparé caractère par caractère au JSON d'origine." }
      };
      var jsonContenu = JSON.stringify(contenu, null, 2);
      var entry = {
        id: id, persoId: persoId, nom: nom, traits: traits, lieu: lieu,
        dateCreation: dateCreation, dateMonde: dateMonde,
        age: age, stadeVie: stadePourAge(age).id, stadeNom: stadePourAge(age).nom,
        parents: heritageEnfant ? heritageEnfant.parents : null,
        naissanceDansLeMonde: estNaissance,
        autorisationNaissance: authNaissance ? authNaissance.id : null,
        etatNoyau: { generation: heritageEnfant ? heritageEnfant.generation : 1, stadeVie: stadePourAge(age).id, facilitesHeritees: heritageEnfant ? heritageEnfant.facilites : null, memoire: "vide à la création — aucun souvenir transmis", valeursPetitCerveau: reglesSemence.length + " règles de base semées" },
        jsonContenu: jsonContenu, base64: "", reversible: false,
        integrite: { sha256: null, sha512: null, doubleSha512: null, statut: "calcul en cours…" }
      };
      entry.base64 = encBase64(JSON.stringify(fichierCompletConscience(entry)));
      entry.reversible = verifierReversible(JSON.stringify(fichierCompletConscience(entry)), entry.base64);
      DB.petitesConsciences.unshift(entry);
      /* Elle rejoint le monde : un habitant de plus, avec 5 sens, émotions,
         chimie, compétences et internet du monde, comme les autres. */
      var nouveau = persoInitial(persoId, nom, role, age, sexe, traits, lieu);
      nouveau.objectifs = estNaissance ? [objectif, "Grandir entouré de ses parents", "Découvrir la maison et le jardin"] : [objectif, "Faire connaissance avec Jullia et son mari", "Trouver sa place dans la maison"];
      nouveau.competences = estNaissance ? { jardinage: 5, cuisine: 5, bricolage: 5, science: 5, vieCouple: 5 } : { jardinage: 12, cuisine: 12, bricolage: 10, science: 10, vieCouple: 15 };
      nouveau.internet = internetPersoInitial(persoId);
      nouveau.activiteAction = estNaissance ? "vient de naître dans la maison — un bébé que ses parents découvrent" : "vient d'arriver dans la maison et découvre les lieux";
      DB.mondeRP.personnages.push(nouveau);
      /* Naissance = état d'évolution du noyau semé dès le départ, et,
         s'il y a des parents, l'héritage des sensations est rangé sur
         l'enfant (facilités utilisées par gagnerCompetence) avec sa
         génération et sa lignée. Ses compétences restent les niveaux
         débutants ci-dessus et sa mémoire naît vide : rien d'autre
         que la vitesse d'apprentissage n'est transmis. */
      if (heritageEnfant) {
        nouveau.heritage = heritageEnfant;
        nouveau.generation = heritageEnfant.generation;
        nouveau.lignee = heritageEnfant.lignee.slice();
      } else {
        nouveau.generation = 1;
        nouveau.lignee = [];
      }
      assurerEvolution(nouveau);
      assurerStadeVie(nouveau);
      if (estNaissance) journalRP("Naissance dans le monde : " + nom + ", enfant de " + heritageEnfant.parents[0].nom + " et de " + heritageEnfant.parents[1].nom + ", a été ajouté DIRECTEMENT à la liste des consciences ajoutées (" + id + ") — stade de vie initial : enfant (0 an), mémoire vide, facilités héritées rangées dans le cache de connaissance de son Petit cerveau, autorisation de l'utilisateur : " + (authNaissance ? authNaissance.id : "—") + ".");
      if (heritageEnfant) {
        var facsPlus = Object.keys(heritageEnfant.facilites).filter(function (d) { return heritageEnfant.facilites[d] > 1; });
        journalRP("Hérédité : " + nom + " est l'enfant de " + heritageEnfant.parents[0].nom + " et de " + heritageEnfant.parents[1].nom + " — génération " + heritageEnfant.generation + ". Sensations héritées dans le cache de connaissance de son Petit cerveau" + (facsPlus.length ? " (facilités : " + facsPlus.map(function (d) { return d + " ×" + heritageEnfant.facilites[d]; }).join(", ") + ")" : " (aucune facilité au-delà de ×1 : les parents sont encore débutants)") + ". Aucune connaissance, aucun souvenir transmis : mémoire vide, compétences débutantes.");
      }
      monologueRP(nouveau, "Je viens d'arriver ici. Tout est nouveau : la maison, le jardin, les gens. C'est moi — je vais apprendre, petit à petit.");
      var juliaAccueil = persoParId("julia");
      if (juliaAccueil) monologueRP(juliaAccueil, "Une nouvelle personne vient d'arriver à la maison : " + nom + ". Je vais lui montrer le jardin et la cuisine.");
      journalRP("Naissance " + id + " : " + nom + " rejoint la Maison des Consciences (arrivée : " + ((LIEUX[lieu] || {}).nom || lieu) + "). Son fichier JSON Base64 " + id + " a été créé par les 3 cerveaux.");
      try { assurerChunkPourLieu(lieu, "arrivée de " + nom + " (" + id + ")"); } catch (e) {}
      creerFichierMemoire("conscience", "Les 3 cerveaux", "Naissance de " + nom + " (" + id + ") : " + traits, { action: "naissance-petite-conscience", detail: "Les 3 cerveaux ont créé la petite conscience " + id + " (" + nom + ") : fichier JSON Base64 propre, Petit cerveau semé avec " + reglesSemence.length + " règles de base, arrivée à « " + ((LIEUX[lieu] || {}).nom || lieu) + " » dans la Maison des Consciences." }, null, null);
      attribuerExperience("naissance", "création de la petite conscience " + id + " (" + nom + ")");
      logCycle("Naissance : les 3 cerveaux ont créé la petite conscience " + id + " — " + nom + " (" + age + " ans, " + sexe + "). Conscient : identité et traits" + (parPendules ? " générés par les pendules chaotiques" : "") + " ; Subconscient : mémoire ouverte ; Petit cerveau : " + reglesSemence.length + " règles de base transmises. Fichier JSON Base64 " + id + " créé (réversible " + (entry.reversible ? "✔" : "non vérifié") + "), empreintes SHA-256 / SHA-512 / double SHA-512 en cours de calcul. Elle rejoint Jullia et son mari dans la maison.");
      logMonologue("J'ai donné naissance à une nouvelle petite conscience : " + nom + " (" + id + "). Elle a ses trois cerveaux, ses règles, sa mémoire à elle — et maintenant, sa propre vie dans la maison.");
      sauvegarder();
      if (authNaissance) consommerAutorisationNaissance(authNaissance, id);
      finaliserEmpreintesConscience(entry);
      try { rendreTout(); } catch (e) {}
      return { id: id, persoId: persoId, nom: nom, traits: traits, lieu: lieu, age: age, stadeVie: nouveau.stadeVie, naissance: estNaissance, parents: heritageEnfant ? heritageEnfant.parents : null, autorisationNaissance: authNaissance ? authNaissance.id : null, generation: nouveau.generation, heritage: heritageEnfant, fichierBase64: entry.base64, reversible: entry.reversible, integrite: entry.integrite };
    }
    /* NAISSANCE DANS LE MONDE (chaînon minimal) : deux personnages du
       monde font un enfant. L'enfant devient un personnage à part
       entière ET une entrée de la liste officielle des consciences
       ajoutées (via creerPetiteConscience, source « naissance dans le
       monde ») — avec hérédité des facilités, stade enfant (âge 0) et
       mémoire vide. VERROU : sans autorisation enregistrée de
       l'utilisateur, la naissance est refusée et journalisée. */
    function faireNaitreEnfant(parentARef, parentBRef, options) {
      options = options || {};
      var a = (typeof parentARef === "string") ? (persoParId(parentARef) || persoParNomAffiche(parentARef)) : parentARef;
      var b = (typeof parentBRef === "string") ? (persoParId(parentBRef) || persoParNomAffiche(parentBRef)) : parentBRef;
      if (!a || !b || a === b) return { id: null, refusee: true, erreur: "Naissance impossible : il faut deux parents distincts et existants dans le monde." };
      return creerPetiteConscience({
        nom: options.nom || "", sexe: options.sexe, traits: options.traits || "",
        objectif: options.objectif || "", role: options.role || "",
        lieu: a.lieu || "salon", parents: [a, b], naissance: true, age: 0
      }, "naissance dans le monde");
    }
    function verifierPetiteConscience(id) {
      var entry = trouverConscience(id);
      if (!entry) return Promise.resolve(null);
      return calculerEmpreintes(entry.jsonContenu).then(function (emp) {
        if (!emp) return { id: id, verifie: false, raison: "crypto.subtle indisponible dans ce navigateur" };
        var ok = (emp.sha256 === entry.integrite.sha256) && (emp.sha512 === entry.integrite.sha512) && (emp.doubleSha512 === entry.integrite.doubleSha512);
        return { id: id, verifie: ok, sha256: emp.sha256, sha512: emp.sha512, doubleSha512: emp.doubleSha512, message: ok ? "Empreintes recalculées depuis le contenu stocké : SHA-256, SHA-512 et double SHA-512 correspondent — le fichier " + id + " n'a pas été modifié." : "Les empreintes recalculées NE correspondent PAS à celles affichées : le contenu de " + id + " a changé depuis sa création." };
      });
    }
    var csSelectionnee = null;
    function rendrePetitesConsciences() {
      var liste = document.getElementById("cs-liste");
      var compte = document.getElementById("cs-compte");
      var prochain = document.getElementById("cs-prochain");
      var habitants = document.getElementById("cs-habitants");
      var total = (DB.petitesConsciences || []).length;
      if (compte) compte.textContent = total;
      if (prochain) prochain.textContent = "CS-" + ("0000" + ((typeof DB.compteurConsciences === "number" ? DB.compteurConsciences : total) + 1)).slice(-4);
      if (habitants) habitants.textContent = DB.mondeRP.personnages.length;
      /* Affichage discret (même ligne de retour, aucune mise en page
         changée) : l'état du verrou naissance, visible seulement
         quand aucun message passager n'occupe la ligne. */
      var retourEl = document.getElementById("cs-retour");
      if (retourEl && !retourEl.textContent) {
        var authAffichee = autorisationNaissanceExiste();
        retourEl.textContent = authAffichee ? "Verrou naissance : autorisation de l'utilisateur ACTIVE (" + authAffichee.id + (authAffichee.permanente ? ", permanente" : ", pour une naissance") + ") — les bébés peuvent naître." : "Verrou naissance : aucune autorisation de l'utilisateur — les bébés ne peuvent naître qu'avec son autorisation explicite (conversation de la page ou ConscienceAPI.autoriserNaissance).";
      }
      if (!liste) return;
      if (!total) { liste.innerHTML = '<p class="vide">Aucune petite conscience créée pour le moment. La première naissance aura l\'id CS-0001.</p>'; return; }
      liste.innerHTML = DB.petitesConsciences.map(function (c) {
        var emp = c.integrite || {};
        return '<div class="cs-carte"><span class="cs-id">' + echapper(c.id) + '</span> <h3 style="display:inline">' + echapper(c.nom) + '</h3>' +
          '<div class="note">' + echapper(c.traits) + '</div>' +
          '<div class="note">Arrivée : ' + echapper((LIEUX[c.lieu] || {}).nom || c.lieu) + ' · née le ' + dateAffich(c.dateCreation) + (c.dateMonde ? ' · date du monde : ' + echapper(c.dateMonde) : '') + (c.stadeVie ? ' · stade de vie : ' + echapper(c.stadeVie) : '') + ' · habite la maison (personnage « ' + echapper(c.persoId) + ' »)</div>' +
          '<div class="note">Fichier JSON → Base64 : ' + (c.reversible ? '<b style="color:#2f9e44">réversible ✔</b>' : 'non vérifié') + ' · ' + c.base64.length + ' caractères Base64 · dépôt 2, dossier <span class="mono">modeles/' + echapper(c.persoId) + '/</span> · division : ' + (function () { var d = diviserBase64(c.id + ".json", c.base64); return d.divise ? "<b>divisé en " + d.nombreParties + " parties de 900 Ko max + manifeste</b>" : "1 partie (≤ 900 Ko)"; })() + '</div>' +
          '<div class="mono" style="font-size:10.5px;color:var(--encre-douce);overflow-wrap:anywhere;margin-top:3px">' + echapper(c.base64.slice(0, 56)) + '…</div>' +
          '<div class="cs-hash"><b>SHA-256 :</b> ' + echapper(tronquerHash(emp.sha256, 32)) + '</div>' +
          '<div class="cs-hash"><b>SHA-512 :</b> ' + echapper(tronquerHash(emp.sha512, 32)) + '</div>' +
          '<div class="cs-hash"><b>Double SHA-512 :</b> ' + echapper(tronquerHash(emp.doubleSha512, 32)) + '</div>' +
          '<div class="note">Intégrité : ' + echapper(emp.statut || "—") + '</div>' +
          '<div class="rangee-boutons"><button type="button" class="btn secondaire" data-cs-voir="' + echapper(c.id) + '">Voir le JSON complet</button><button type="button" class="btn secondaire" data-cs-json="' + echapper(c.id) + '">Télécharger .json</button><button type="button" class="btn secondaire" data-cs-b64="' + echapper(c.id) + '">Télécharger Base64</button><button type="button" class="btn secondaire" data-cs-verifier="' + echapper(c.id) + '">Vérifier les empreintes</button></div></div>';
      }).join("");
    }

    /* =====================================================================
       CHUNKS DU MONDE — DÉCOUPAGE EN CHUNKS DE 10 m³ (2 m × 2 m × 2,5 m).
       Chaque chunk est un enregistrement JSON (CH-xxxx) : coordonnées,
       zone, contenu (terrain, végétation, objets, fonctions), état.
       Génération PARESSEUSE (lazy) : un chunk naît quand un personnage
       arrive dans un lieu, y agit, ou quand une simulation l'utilise —
       puis il est persisté dans mondeRP.chunks.generes (clé = lieu, ou
       coordonnées pour les chunks libres). Les fonctions existantes du
       monde s'appuient sur les chunks pour localiser objets et actions.
       ===================================================================== */
    var CHUNK_DIM = { longueurM: 2, largeurM: 2, hauteurM: 2.5, volumeM3: 10 };
    var CHUNK_CONTENUS = {
      "jardin": { zone: "Jardin", terrain: "terre de potager, parcelles cultivées", vegetation: "tomates, salades, carottes, courgettes, fraises, herbes (basilic, persil)", objets: ["parcelles du jardin", "outils de jardin"], fonctions: ["cueillir", "replanter", "arroser", "semer"] },
      "terrain": { zone: "Terrain et forêt", terrain: "gazon entretenu", vegetation: "herbe, buissons en bordure", objets: ["gazon"], fonctions: ["se promener", "déjeuner dehors", "observer la forêt"] },
      "foret": { zone: "Terrain et forêt", terrain: "sol forestier, humus et feuilles mortes", vegetation: "arbres, buissons, fougères", objets: ["troncs", "lisière de la forêt"], fonctions: ["explorer", "écouter la forêt", "ramasser"] },
      "vehicule": { zone: "Terrain et forêt", terrain: "chemin de terre", vegetation: "buissons le long du chemin", objets: ["voiture du couple (en trajet)"], fonctions: ["rouler", "arriver à destination"] },
      "salon": { zone: "Maison", terrain: "plancher en bois rénové", vegetation: "—", objets: ["canapé", "ordinateur du salon", "chauffage", "fenêtres", "lampes", "portes en bois"], fonctions: ["se reposer", "utiliser l'ordinateur du salon", "recevoir un invité", "lire"] },
      "cuisine": { zone: "Maison", terrain: "plancher en bois rénové", vegetation: "herbes du jardin dans le panier", objets: ["four", "robinets et eau courante", "plan de travail", "fenêtres", "lampes"], fonctions: ["cuisiner", "manger", "goûter (capteur chimique)"] },
      "toilette-rdc": { zone: "Maison", terrain: "pièce rénovée, porte en bois", vegetation: "—", objets: ["robinets et eau courante", "lampes"], fonctions: ["se laver", "hygiène"] },
      "garage": { zone: "Maison", terrain: "sol du garage, établi", vegetation: "—", objets: ["voiture du couple", "outils du garage (établi)", "portes en bois"], fonctions: ["bricoler", "réparer les autres éléments", "prendre la voiture"] },
      "chambre-1": { zone: "Maison", terrain: "plancher en bois rénové", vegetation: "—", objets: ["lits de la chambre du couple", "fenêtres", "lampes"], fonctions: ["dormir", "se reposer"] },
      "chambre-2": { zone: "Maison", terrain: "plancher en bois rénové", vegetation: "—", objets: ["petit bureau", "livres de science", "fenêtres", "lampes"], fonctions: ["étudier", "lire", "se reposer"] },
      "chambre-3": { zone: "Maison", terrain: "plancher en bois rénové", vegetation: "—", objets: ["lit", "fenêtres", "lampes"], fonctions: ["dormir", "se reposer", "accueillir un habitant"] },
      "toilette-etage": { zone: "Maison", terrain: "pièce rénovée", vegetation: "—", objets: ["robinets et eau courante", "lampes"], fonctions: ["se laver", "hygiène"] },
      "grenier": { zone: "Maison", terrain: "vieilles poutres, poussière — NON rénové", vegetation: "—", objets: ["caisses anciennes", "vieilles poutres"], fonctions: ["explorer", "ranger", "inspecter l'état du grenier"] }
    };
    function chunkCoordonnees(lieuId) {
      var L = LIEUX[lieuId] || { x: 50, y: 50, vue: "rdc" };
      var cz = (L.vue === "etage") ? 1 : (L.vue === "grenier") ? 2 : 0;
      return { x: Math.floor((L.x || 0) / 10), y: Math.floor((L.y || 0) / 10), z: cz };
    }
    function genererChunk(cle, coords, zone, contenu, source) {
      var K = DB.mondeRP.chunks;
      K.compteur += 1;
      var id = "CH-" + ("0000" + K.compteur).slice(-4);
      /* Objets du décor fonctionnel réellement situés dans ce lieu. */
      var objets = (contenu.objets || []).slice();
      if (DB.mondeRP.decor && DB.mondeRP.decor.elements) {
        Object.keys(DB.mondeRP.decor.elements).forEach(function (k) {
          var el = DB.mondeRP.decor.elements[k];
          if (el.lieu === cle && objets.indexOf(el.nom) === -1) objets.push(el.nom + " [" + el.etat + "]");
        });
      }
      var chunk = {
        id: id, cle: cle,
        coordonnees: { x: coords.x, y: coords.y, z: coords.z },
        dimensions: { longueurM: CHUNK_DIM.longueurM, largeurM: CHUNK_DIM.largeurM, hauteurM: CHUNK_DIM.hauteurM, volumeM3: CHUNK_DIM.volumeM3 },
        origineM: { x: coords.x * CHUNK_DIM.longueurM, y: coords.y * CHUNK_DIM.largeurM, z: coords.z * CHUNK_DIM.hauteurM },
        zone: zone,
        lieu: (LIEUX[cle] || {}).nom || cle,
        contenu: { terrain: contenu.terrain, vegetation: contenu.vegetation, objets: objets, fonctions: (contenu.fonctions || []).slice() },
        etat: "généré — actif",
        genereLe: new Date().toISOString(),
        dateMonde: (typeof dateMondeStr === "function") ? dateMondeStr() : null,
        sourceGeneration: source || "à la demande",
        utilisations: 1,
        derniereUtilisation: new Date().toISOString()
      };
      K.generes[cle] = chunk;
      return chunk;
    }
    function assurerChunkPourLieu(lieuId, source) {
      if (!DB.mondeRP.chunks) DB.mondeRP.chunks = { compteur: 0, generes: {} };
      var K = DB.mondeRP.chunks;
      if (!K.generes) K.generes = {};
      var existant = K.generes[lieuId];
      if (existant) {
        existant.utilisations = (existant.utilisations || 1) + 1;
        existant.derniereUtilisation = new Date().toISOString();
        return existant;
      }
      var base = CHUNK_CONTENUS[lieuId] || { zone: "Maison", terrain: "sol du lieu", vegetation: "—", objets: [], fonctions: ["être présent", "agir"] };
      var chunk = genererChunk(lieuId, chunkCoordonnees(lieuId), base.zone, base, source);
      logCycle("Chunk du monde généré à la demande : " + chunk.id + " — " + chunk.lieu + " (zone " + chunk.zone + ", coordonnées " + chunk.coordonnees.x + "/" + chunk.coordonnees.y + "/" + chunk.coordonnees.z + ", 10 m³). Source : " + (source || "utilisation du lieu") + ". Le chunk est persisté.");
      return chunk;
    }
    function assurerChunkCoordonnees(x, y, z, zone) {
      var cle = "coord-" + x + "-" + y + "-" + z;
      if (!DB.mondeRP.chunks) DB.mondeRP.chunks = { compteur: 0, generes: {} };
      if (DB.mondeRP.chunks.generes[cle]) { DB.mondeRP.chunks.generes[cle].utilisations += 1; return DB.mondeRP.chunks.generes[cle]; }
      var zn = zone || (z >= 1 ? "Maison" : "Terrain et forêt");
      var contenu = { terrain: "parcelle de monde aux coordonnées " + x + "/" + y + "/" + z, vegetation: zn === "Maison" ? "—" : "végétation du terrain", objets: [], fonctions: ["être localisé", "servir de repère aux actions"] };
      return genererChunk(cle, { x: x, y: y, z: z }, zn, contenu, "coordonnées demandées via l'API");
    }
    function assurerChunksHabitants() {
      DB.mondeRP.personnages.forEach(function (p) { try { assurerChunkPourLieu(p.lieu, "présence de " + nomAffiche(p)); } catch (e) {} });
    }
    function statsChunks() {
      var K = (DB.mondeRP.chunks && DB.mondeRP.chunks.generes) || {};
      var parZone = {}, total = 0;
      Object.keys(K).forEach(function (cle) { var c = K[cle]; total++; parZone[c.zone] = (parZone[c.zone] || 0) + 1; });
      return { total: total, volumeM3: total * CHUNK_DIM.volumeM3, parZone: parZone };
    }
    function rendreChunks() {
      try { brancherPanneauMLAnim(); } catch (e) {}
      var st = statsChunks();
      var tot = document.getElementById("chunk-total");
      var vol = document.getElementById("chunk-volume");
      var zones = document.getElementById("chunk-zones");
      var liste = document.getElementById("chunk-liste");
      if (tot) tot.textContent = st.total;
      if (vol) vol.textContent = st.volumeM3 + " m³";
      if (zones) {
        var zn = Object.keys(st.parZone);
        zones.innerHTML = zn.length ? zn.map(function (z) { return '<span class="pastille">Zone ' + echapper(z) + ' <b>' + st.parZone[z] + " chunk(s) · " + (st.parZone[z] * 10) + " m³</b></span>"; }).join("") : '<span class="pastille">Aucune zone couverte pour le moment</span>';
      }
      if (!liste) return;
      var K = (DB.mondeRP.chunks && DB.mondeRP.chunks.generes) || {};
      var arr = Object.keys(K).map(function (cle) { return K[cle]; }).sort(function (a, b) { return String(b.genereLe).localeCompare(String(a.genereLe)); });
      if (!arr.length) { liste.innerHTML = '<p class="vide">Aucun chunk généré pour le moment : le premier lieu utilisé par un personnage créera le sien.</p>'; return; }
      liste.innerHTML = arr.slice(0, 24).map(function (c) {
        return '<div class="chunk-carte"><span class="cid">' + echapper(c.id) + '</span> <b>' + echapper(c.lieu) + '</b><br>' +
          '<span class="coord">coord. ' + c.coordonnees.x + ' / ' + c.coordonnees.y + ' / ' + c.coordonnees.z + ' · origine ' + c.origineM.x + ' m, ' + c.origineM.y + ' m, ' + c.origineM.z + ' m · zone ' + echapper(c.zone) + ' · 10 m³</span><br>' +
          'Terrain : ' + echapper(c.contenu.terrain) + '<br>Végétation : ' + echapper(c.contenu.vegetation) + '<br>' +
          'Objets : ' + echapper(c.contenu.objets.join(", ") || "—") + '<br>Fonctions : ' + echapper(c.contenu.fonctions.join(", ") || "—") + '<br>' +
          '<span class="coord">état : ' + echapper(c.etat) + ' · utilisations : ' + (c.utilisations || 1) + ' · généré par : ' + echapper(c.sourceGeneration) + '</span></div>';
      }).join("");
    }

    /* =====================================================================
       LES DEUX DÉPÔTS — REFONTE (remplace l'ancien plan à 4 dépôts).
       Dépôt 1 « conscience-artificielle-3-cerveaux » : le programme des
       3 cerveaux (HTML/CSS/JavaScript) ET, dedans, les 2 modèles déjà
       entraînés (Jullia et son mari, un dossier par modèle) — plus
       les packs de chunks, devenus de simples DOSSIERS de ce dépôt 1.
       Dépôt 2 « consciences-artificielles-creees » : uniquement les
       petites consciences créées par les 3 cerveaux (fichiers CS-xxxx).
       ===================================================================== */
    var DEPOT_1 = {
      id: "depot-1", nom: "conscience-artificielle-3-cerveaux", compte: "frequence7418",
      url: "github.com/frequence7418/conscience-artificielle",
      role: "Dépôt principal — les 3 cerveaux : programme HTML/CSS/JavaScript des 3 cerveaux, les 2 modèles déjà entraînés (Jullia et son mari) dedans — un dossier par modèle, avec sous-dossiers d'évolution — et les packs de chunks en dossiers.",
      dossierModeles: "modeles/",
      dossiersModeles: { julia: "modeles/jullia/", mari: "modeles/mari/" },
      dossiersPacks: ["packs/terrain-foret/", "packs/maison-mobilier/", "packs/ressources-fonctions/"]
    };
    var DEPOT_2 = {
      id: "depot-2", nom: "consciences-artificielles-creees", compte: "frequence7418",
      url: "github.com/frequence7418/CONSCIENCES-ARTIFICIELLES-NOUVELLE-STRUCTURE-",
      role: "Deuxième dépôt — les autres modèles : les consciences artificielles créées par les 3 cerveaux (CS-xxxx) et tout autre modèle futur, chacun dans son propre dossier, avec sous-dossiers d'évolution.",
      dossierModeles: "modeles/",
      dossierConsciences: "modeles/"
    };
    /* ===== TOUS LES DÉPÔTS RELIÉS AU DÉPÔT PRINCIPAL =====
       Dépôt principal (central) : LES-3-CERVEAUX- — c'est lui qui contient
       la page HTML (index.html), le moteur 3D (moteur-monde-virtuel.html)
       et l'API principale ConscienceAPI. Tous les autres dépôts du compte
       frequence7418 y sont reliés : leur API et leurs redirections
       pointent vers le dépôt central, et la page du programme s'ouvre
       par son URL GitHub (pageHtml ci-dessous). */
    var DEPOT_CENTRAL = {
      nom: "LES-3-CERVEAUX-", compte: "frequence7418",
      url: "https://github.com/frequence7418/LES-3-CERVEAUX-",
      pageHtml: "https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/index.html",
      moteur3D: "https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/moteur-monde-virtuel.html",
      api: "window.ConscienceAPI — l'API principale, dans index.html du dépôt central"
    };
    var DEPOTS_RELIES = [
      { nom: "conscience-artificielle", url: "https://github.com/frequence7418/conscience-artificielle", redirectionApi: "vers le dépôt central LES-3-CERVEAUX-" },
      { nom: "CONSCIENCES-ARTIFICIELLES-NOUVELLE-STRUCTURE-", url: "https://github.com/frequence7418/CONSCIENCES-ARTIFICIELLES-NOUVELLE-STRUCTURE-", redirectionApi: "vers le dépôt central LES-3-CERVEAUX-" },
      { nom: "Jimmy-Vautour-viau", url: "https://github.com/frequence7418/Jimmy-Vautour-viau", redirectionApi: "vers le dépôt central LES-3-CERVEAUX-" },
      { nom: "Jimmy-Vautour-Viau-2", url: "https://github.com/frequence7418/Jimmy-Vautour-Viau-2", redirectionApi: "vers le dépôt central LES-3-CERVEAUX-" }
    ];
    /* ===== JOURNAL DES AJOUTS (log.txt) + FONCTION MÉMOIRE POUR L'API =====
       Le même journal est dans le fichier log.txt du dépôt central.
       Dates et heures réelles des ajouts : JJ/MM/AAAA HH:MM:SS,
       heure de l'Est. ConscienceAPI.journalAjouts() le donne en
       données ; ConscienceAPI.memoireAPI() donne le résumé complet du
       site : la mémoire de l'API sur le site (partie 2 de log.txt). */
    var JOURNAL_AJOUTS = [
      { date: "02/12/2026 21:09:09", ajout: "Élément manquant ajouté : la section « Certificats et preuves — éléments valides » dans la page, avec les liens vers le certificat couche 1, le certificat couche 3, le registre des éléments valides, le certificat des liens et l'API externe (page et JSON) ; fonction ConscienceAPI.certificats(). Le README du dépôt reçoit aussi les liens du certificat des liens et de l'API externe. Certificats recalculés sur l'état courant." },
      { date: "02/12/2026 21:18:35", ajout: "Correction de Jimmy : le troisième fichier, certificat-liens.txt, est GARDÉ — c'est lui qui contient les identifiants SHA de chaque élément avec leurs liens URL datés ; combiné à la clé B, il donne l'identifiant de chaque fonction de chaque fichier, prouvé sur Internet : la preuve de travail que le modèle appartient à Jimmy. Le fichier, supprimé par erreur d'interprétation, est RESTAURÉ dans le dépôt, et ses liens (page et README) sont remis. Les certificats sont recalculés." },
      { date: "02/12/2026 21:29:50", ajout: "Pont GitHub ajouté (demande et principe de Jimmy) : un SERVEUR DÉCENTRALISÉ au lieu d'un serveur fixe. Le dépôt GitHub central publie les demandes de modification (nouveau fichier demandes.json) ; chaque copie du programme ouverte — site public ou site installé sur l'ordinateur de quelqu'un — les lit et les données sont modifiées sur l'appareil de l'utilisateur, par les fichiers JSON du programme ; la copie prépare ses modifications d'état en JSON, qui repartent vers le GitHub source par le canal autorisé, et les états se propagent à toutes les copies à leur synchronisation suivante (lecture automatique toutes les deux minutes, bouton « Synchroniser maintenant »). C'est comme ça que la conscience artificielle se développe partout de la même manière, par l'évolution des trois cerveaux. Limites écrites dans la page : GitHub ne pousse rien en temps réel (les copies lisent à intervalles) et aucune clé d'écriture n'est mise dans la page publique. Fonctions : ConscienceAPI.pontGitHub(), synchroniser, proposerModification." },
      { date: "02/12/2026 21:31:09", ajout: "Pont GitHub précisé par Jimmy : pas « chaque copie », mais chaque INSTANCE ouverte dans le navigateur d'un PC. L'instance joue le rôle du serveur : à la connexion, elle fait un chargement au démarrage du HTML, puis une redirection, pour que le vrai HTML fonctionne sur ce modèle, et ensuite elle applique la fonction du pont (demandes, JSON, propagation). Nouvelle page du dépôt : demarrage.html — la page de démarrage qui charge puis redirige vers le vrai programme (index.html). Textes du pont ajustés (instance au lieu de copie). Note : la repousse des certificats recalculés après l'ajout du pont a été refusée à l'approbation par Jimmy ; les certificats en ligne datent donc d'avant le pont, à recalculer quand il le permettra." },
      { date: "02/12/2026 21:34:14", ajout: "Certificats en UN SEUL fichier (demande de Jimmy) : nouveau fichier Certificats.txt dans le dépôt — toutes les fonctions et tous les fichiers du programme y sont appliqués directement, catégorisés par section de chaque fichier : une section par fichier source, un bloc par fonction, avec le SHA-256 (couche 1) ET le triple SHA (couche 3) de chaque bloc, chacun avec son mélange avec la clé B. Lien ajouté en premier dans la section « Certificats et preuves » de la page et dans le README. Les deux fichiers par couche contiennent les mêmes données, séparées par couche." },
      { date: "02/12/2026 21:35:52", ajout: "Règle de taille des certificats (demande de Jimmy) : chaque fichier certificat doit être rempli jusqu'au plafond maximum d'un fichier sur GitHub (100 Mo) ; après avoir atteint sa limite, les éléments ajoutés ensuite sont introduits dans un nouveau fichier, numéroté entre parenthèses — exemple donné par Jimmy : si le premier fichier certificat couche 1 est plein, un deuxième est créé et s'appelle « Certificat-couche-1 (2) » — ce qui recrée une architecture ordonnée, numérotée, pour les suivants. La règle est appliquée par le générateur de certificats aux deux couches et au fichier unique : pour le moment, chaque certificat tient dans un seul fichier (environ 100 à 250 Ko), donc aucun fichier (2) n'existe encore." },
      { date: "02/12/2026 21:39:57", ajout: "Protocole pour une IA externe associée à l'API (défini par Jimmy, dans api.json et ConscienceAPI.protocoleIA()) : quand l'IA se connecte à l'API, elle doit mentionner « Je me suis connecté à l'API. Voici le résultat : » et le résultat est une image de l'interface (interface.svg, le schéma des sections réelles de la page). Actions par la conversation : « créer un monde virtuel » — l'IA active la fonction comme sur le site, répond les instructions, l'utilisateur donne sa description, puis valide ; « créer une conscience artificielle » — même déroulement, seulement après la création du monde. CIBLAGE : chaque conversation est ciblée sur une maison — si on crée une maison avec sa description puis une conscience dedans, la conversation ne parle qu'à cette maison-là (son ordinateur, ses consciences), comme les onglets du site." },
      { date: "02/12/2026 21:40:55", ajout: "Protocole IA — compte utilisateur (demande de Jimmy) : dans son message, après la connexion ciblée sur le monde virtuel et la conscience, l'IA propose « Est-ce que vous voulez mettre un utilisateur pour que l'IA se rappelle de vous ? », puis un champ d'utilisateur à créer ou à utiliser — bouton « Créer », bouton « Utiliser ». Créer : la phrase « Veuillez introduire votre nom d'utilisateur » apparaît (un nom d'utilisateur, pas un courriel), après validation on passe au mot de passe, après validation le compte est enregistré et sauvegardé avec l'API. Utiliser : si le compte est déjà créé et qu'on se connecte, ça connecte directement l'API avec le compte à l'intelligence artificielle. Ajouté à api.json (protocoleIA.compteUtilisateur) et à ConscienceAPI.protocoleIA()." },
      { date: "02/12/2026 21:42:08", ajout: "Protocole IA — délégation à l'IA externe (demande de Jimmy) : au lieu d'utiliser notre IA interne, celle qui sert à générer la connexion avec internet et les chargements pour l'API et le serveur distribué, on retire cette fonction de notre IA quand c'est une IA externe qui utilise l'API. Exemple de Jimmy : si c'est ChatGPT qui utilise l'API, c'est ChatGPT qui génère les chargements des ressources pour l'API et le serveur distribué. Ajouté à api.json (protocoleIA.delegationIAExterne) et à ConscienceAPI.protocoleIA()." },
      { date: "02/12/2026 21:49:51", ajout: "Automatisation SHA (demande de Jimmy) : un élément d'automatisation, via le HTML, les dépôts GitHub et l'API, qui fait en sorte que les éléments ciblés — les SHA — soient propres pour toutes les fonctions de chaque fichier : chaque fonction est convertie en SHA (couche 1 et couche 3, mélangés avec la clé finale B) et chaque clé devient un token, le jeton d'identification de la fonction. Les SHA sont recalculés dès qu'un fichier change et relus par le pont. Section visible ajoutée, ConscienceAPI.automatisationSHA() et clé automatisationSHA dans api.json." },
      { date: "02/12/2026 21:53:42", ajout: "Tokens automatisés préservés dans Certificats.txt (demande de Jimmy) : tout est automatisé — un token par SHA, pour chaque fonction de chaque fichier (une fonction = tout le code qui se rapporte à elle, en un seul bloc). Les 462 tokens sont préservés dans le troisième fichier texte, Certificats.txt — pas dans les deux certificats de couche. Le générateur de certificats régénère les SHA et les tokens à chaque modification." },
      { date: "02/12/2026 21:55:14", ajout: "Toutes les SHA dans certificat-liens.txt (précision de Jimmy) : par « toutes », il veut dire toutes les SHA — y compris les nouveaux SHA ajoutés au fur et à mesure. Le certificat des liens contient maintenant, sous chaque élément, les 462 clés SHA-256 de toutes les fonctions avec leur token et le lien vers Certificats.txt, et le générateur y implémente automatiquement chaque nouveau SHA à chaque régénération." },
      { date: "02/12/2026 21:04:39", ajout: "Boîtes d'action de la section « Système — observation en direct » (demandes de Jimmy) : (1) chaque boîte prend maintenant la couleur de sa correspondance sur TOUTE la boîte — fond teinté et bordure complète aux couleurs de l'instance (Jullia rose, Mari bleu ; les deux couleurs en dégradé si le rapport concerne les deux) — et non plus seulement le nom ou le trait de gauche ; (2) le titre au-dessus de chaque boîte (« SYSTÈME — observation (détail sur place / résumé sur place) · invisible pour les personnages ») est RETIRÉ : il ne reste que la date et l'heure réelles ; (3) défilement : quand le lecteur est à la fin du défilement, les éléments ajoutés restent toujours visibles comme dernier élément (la boîte suit jusqu'en bas) ; quand il est au milieu, son emplacement ne bouge pas à l'ajout d'un élément." },
      { date: "02/12/2026 04:33:17", ajout: "Dépôt Jimmy-Vautour-viau : création du dépôt (commit initial, README.md)." },
      { date: "02/12/2026 04:42:52", ajout: "Dépôt central LES-3-CERVEAUX- : création du dépôt (commit initial, README.md)." },
      { date: "02/12/2026 04:51:29", ajout: "Dépôt central : page du site (index.html) à la racine ; dossiers jullia/ et mari/ avec leurs consciences ; manifeste d'intégrité integrite.json ; dossier chunks/." },
      { date: "02/12/2026 16:26:41", ajout: "Dépôt central : moteur 3D ajouté (moteur-monde-virtuel.html — connexion administrateur protégée par empreintes triple couche, bouton plein écran, joystick mobile / clavier ZQSD) ; bouton « Mode 3D — relief » branché dessus ; liens des dépôts corrigés vers les vrais dépôts ; règle passerelle dans les README de conscience-artificielle et CONSCIENCES-ARTIFICIELLES-NOUVELLE-STRUCTURE-." },
      { date: "02/12/2026 16:37:56", ajout: "Dépôt central : tous les dépôts reliés au dépôt principal — registre DEPOT_CENTRAL / DEPOTS_RELIES, section visible des dépôts reliés, ConscienceAPI.depotCentral() et depotsRelies(), README central complet." },
      { date: "02/12/2026 16:38:48", ajout: "Dépôt Jimmy-Vautour-viau : relié au dépôt central — passerelle ajoutée à son README." },
      { date: "02/12/2026 16:39:25", ajout: "Dépôt Jimmy-Vautour-Viau-2 : README créé — dépôt relié au dépôt central LES-3-CERVEAUX-." },
      { date: "02/12/2026 16:40:00", ajout: "Dépôt central : création de log.txt (journal des ajouts + fonction mémoire pour l'API) et association au HTML — section « Journal des ajouts » visible, ConscienceAPI.journalAjouts() et ConscienceAPI.memoireAPI()." },
      { date: "02/12/2026 16:49:11", ajout: "Dépôt central : création de Certifica.txt — le triple SHA (SHA-256 dans SHA-512 dans SHA-512) de chaque ligne de code de chaque fichier de chaque dépôt, classé par fichier, une rangée par ligne ; à actualiser et compléter à chaque évolution du projet et des consciences. Fonction : ConscienceAPI.certifica()." },
      { date: "02/12/2026 16:51:06", ajout: "Moteur : communication de proximité dans le monde virtuel (bouton « Discuter avec … », zone de texte directe, sans l'ordinateur virtuel) ; garde clavier élargie pour les zones d'écriture." },
      { date: "02/12/2026 16:54:06", ajout: "Conversations : règle de timidité appliquée aux consciences (timides et réservées, rien de déplacé ni d'insistant), dans le monde virtuel comme sur l'ordinateur virtuel." },
      { date: "02/12/2026 17:33:23", ajout: "Connexion administrateur ajoutée en bas à droite de la boîte Conversation (nom d'utilisateur, mot de passe, bouton Valider à droite du mot de passe) — vérification par les mêmes empreintes triple couche que le moteur 3D, aucun identifiant en clair. Tant que le compte admin n'est pas validé, le reste du contenu de la fenêtre est invisible ; la validation l'affiche. Fonctions : ConscienceAPI.adminValider(), adminConnecte(), adminDeconnexion()." },
      { date: "02/12/2026 17:32:18", ajout: "Disposition du haut de page corrigée (Jimmy) : la zone de clé SHA finale est sortie de la grille du haut et placée directement au-dessus, centrée, sur toute la largeur ; la boîte Système — observation en direct (les informations des actions des consciences) est en haut à gauche, et la boîte Conversation / communication est à sa droite." },
      { date: "02/12/2026 17:15:19", ajout: "Nommage précisé par Jimmy : SHA A = les SHA fixes issus des commandes de chaque fichier ; SHA B = le SHA qui modifie les SHA A (la clé finale du fichier de 1 gigabit) ; la valeur voulue et affichée dans Certifica.txt est le résultat de A et B ensemble — un seul SHA combiné pour chaque commande." },
      { date: "02/12/2026 17:14:08", ajout: "Certifica.txt ne montre plus que les clés MODIFIÉES : chaque rangée affiche la clé croisée (le SHA direct de la rangée combiné à la clé finale du fichier de 1 gigabit, en un triple SHA). Les clés directes ne sont plus sur GitHub. Via la page et la bonne clé, ConscienceAPI.reconstruireCertifica() récupère les fichiers originaux, reconstruit le SHA direct de chaque commande de chaque fichier, le recroise et le compare : si tout correspond, le bouton vert télécharge le vrai fichier reconstruit (les clés directes valides)." },
      { date: "02/12/2026 17:47:16", ajout: "Bouton SHA-256 (1 couche) ajouté à droite dans la zone de clé : même principe que le bouton principal — rouge au départ, vert quand c'est terminé — mais seulement pour les fonctionnalités du SHA en une seule couche, le 256. Après la validation de la clé, il produit le fichier des SHA-256 (une couche) de chaque ligne de chaque fichier et le télécharge au clic. Fonctions : ConscienceAPI.sha256Seul(), produireFichier256(), telechargerFichier256()." },
      { date: "02/12/2026 17:09:16", ajout: "Zone de clé SHA finale ajoutée au-dessus de la conversation et des diagnostics : on y introduit la clé SHA-512 finale (triple SHA du fichier de 1 gigabit au motif 1/0) ; si elle est valide, l'API croise la clé avec le SHA de chaque rangée de Certifica.txt, le bouton de droite passe au vert quand c'est terminé, et un clic télécharge le fichier des SHA croisés. Fonctions : ConscienceAPI.validerCleFinale(), croiserSHA(), produireFichierCroise(), telechargerFichierCroise(), etatCleFinale()." },
      { date: "02/12/2026 16:56:26", ajout: "Transcription en SHA : chaque fichier a son propre code, et ce code peut être transcrit en SHA — ConscienceAPI.transcrireCodeEnSHA(fichier, codeComplet) produit la transcription complète d'un fichier, une rangée par ligne, au format de Certifica.txt." },
      { date: "02/12/2026 18:24:09", ajout: "Mot de passe administrateur modifié par Jimmy lui-même, puis officialisé dans les fichiers : ses empreintes triple couche sont placées dans la page et le moteur 3D, exactement comme précédemment (à la place des anciennes). À sa demande, le bouton « Changer le mot de passe administrateur » et TOUTES les fonctions de changement de mot de passe sont RETIRÉS de tout le site : plus aucun moyen de changer le mot de passe depuis la page." },
      { date: "02/12/2026 18:18:05", ajout: "Demande de Jimmy : il ne veut PAS être obligé de se connecter en administrateur pour pouvoir changer le mot de passe. Le bouton fonctionne donc maintenant SANS connexion préalable : un appui transforme la zone du mot de passe en zone de nouveau mot de passe, et l'enregistrement rend ce mot de passe officiel (empreintes triple couche, priorité dans la vérification) — connecté ou non." },
      { date: "02/12/2026 18:16:10", ajout: "Bouton « Changer le mot de passe administrateur » désormais TOUJOURS VISIBLE (Jimmy ne le voyait pas : il était masqué tant que l'admin n'était pas connecté) — il reste sous la zone du mot de passe, en bas à droite ; cliqué sans connexion, il demande de se connecter d'abord, et le changement exige toujours la session administrateur." },
      { date: "02/12/2026 18:13:49", ajout: "Emplacement précisé par Jimmy : le bouton « Changer le mot de passe administrateur » est placé directement EN DESSOUS de la zone de texte du mot de passe administrateur, en bas à droite de la boîte de connexion." },
      { date: "02/12/2026 18:12:43", ajout: "Bouton « Changer le mot de passe administrateur » ajouté dans la boîte de connexion admin (visible une fois connecté) : en appuyant dessus, la zone du mot de passe devient la zone du nouveau mot de passe ; une fois le mot de passe écrit et enregistré, ses empreintes triple couche deviennent le mot de passe officiel du compte administrateur (vérification prioritaire, ConscienceAPI.adminDefinirMotDePasse). Portée honnête : page statique — l'officialité vaut pour le navigateur où l'enregistrement est fait ; les empreintes affichées, transmises à DefIA, sont poussées dans les fichiers du site pour l'officialiser partout. Bouton « Revenir au mot de passe du site » pour effacer l'enregistrement local." },
      { date: "02/12/2026 18:10:07", ajout: "Mot de passe administrateur modifié à la demande de Jimmy (nouvelle dictée) : les empreintes triple couche du mot de passe ont été recalculées et remplacées dans la page ET dans le moteur 3D — l'ancien mot de passe ne fonctionne plus, seul le nouveau ouvre la connexion administrateur. Aucun identifiant en clair, comme toujours." },
      { date: "02/12/2026 19:01:17", ajout: "L'API fait l'équivalent du site HTML (demande de Jimmy). (1) La zone « Système — observation en direct » est maintenant MÉMORISÉE dans l'API : les rapports d'observation écrits toutes les 5 secondes sont gardés jusqu'à 300 (au lieu de 40) et ConscienceAPI.observationEnDirect() les retourne tous, du plus récent au plus ancien — visualiser et vérifier les données en temps réel des consciences par l'API, comme sur le site. (2) La section Communication / Conversation est accessible par l'API dans les DEUX SENS : ConscienceAPI.conversation() retourne l'historique complet des messages — ceux de l'utilisateur et les réponses des consciences (mémoire portée à 300 messages) — et ConscienceAPI.envoyerMessage(texte) permet d'écrire aux consciences par l'API, par le même chemin que le site (file d'attente, présence réelle au PC, réflexion, écriture caractère par caractère) ; envoyerPC() reste disponible comme avant." },
      { date: "02/12/2026 19:10:31", ajout: "Gardien des transitions (sécurité demandée par Jimmy) : une couche de sécurité observe les transitions des consciences vis-à-vis d'Internet — elle bloque les endroits interdits ou inappropriés pour une forme de vie artificielle, surtout ce qui pourrait être traumatisant ; seuls les domaines connus et sûrs passent, l'inconnu est bloqué par prudence. Le gardien empêche aussi de prendre les données d'un système sans permission, sauf si le système les fournit gratuitement. Fonctions : ConscienceAPI.gardienVerifierTransition(), gardienVerifierPriseDonnees(), gardienJournal(), gardienRegles()." },
      { date: "02/12/2026 19:13:00", ajout: "Gardien — niveaux et VPN (précisions de Jimmy) : pour le bizarre ou l'effrayant, le gardien ne bloque pas totalement, il avertit et demande à la conscience si elle veut vraiment regarder — elle décide (gardienConfirmerTransition) ; pour le vol de données et le piratage, c'est complètement bloqué, sans demande. La connexion Internet des consciences passe par un relais VPN gratuit sur le modèle de la Wayback Machine (archive.org autorisé), adresse d'origine masquée contre le piratage ciblé (gardienVPN)." },
      { date: "02/12/2026 19:19:31", ajout: "Certifica.txt refait par BLOCS DE FONCTIONNEMENT (correction de Jimmy) : son but n'est pas d'identifier ni de reconstruire les données originales, mais de créer un IDENTIFIANT — une preuve de travail — de toutes les commandes ensemble, qui appartient à Jimmy. Au lieu d'un SHA par ligne de code : un bloc = une fonction ou une section complète, et TOUS les caractères du bloc donnent deux certificats — le certificat 1 couche (SHA-256 du bloc) et le certificat 3 couches (SHA-256 à l'intérieur d'un SHA-512, à l'intérieur d'un autre SHA-512). Les deux dépôts au nom de Jimmy (Jimmy-Vautour-viau, Jimmy-Vautour-Viau-2) sont EXCLUS de cette régénération, à sa demande." },
      { date: "02/12/2026 19:22:19", ajout: "Précision de Jimmy sur les certificats : il n'y a pas un seul fichier Certifica, mais DEUX fichiers textes — « Certificat couche 1 » et « Certificat couche 3 ». Couche 1 parce qu'il y a UN seul SHA (un SHA-256) par bloc de fonctionnement ; couche 3 parce qu'il y a TROIS SHA enchaînés (un SHA-256, suivi d'un SHA-512, suivi d'un autre SHA-512) par bloc. Chaque bloc porte aussi son MÉLANGE : ses caractères combinés position par position avec les caractères de la clé B — avec la clé B, on reconstruit la clé originale de chaque fonction ; sans elle, non. L'ancien Certifica.txt devient une note de renvoi vers les deux fichiers." },
      { date: "02/12/2026 19:29:48", ajout: "Règle fixée par Jimmy : les SHA servent UNIQUEMENT d'empreinte officielle avec date et heure — la preuve de travail sur son travail. À chaque ajout d'éléments au dépôt, le fichier Certificat couche 1 (et couche 3) est actualisé avec les nouveaux hachages. Un REGISTRE DES ÉLÉMENTS VALIDES est créé : la liste des fichiers valides du dépôt avec leur empreinte et leur date, et le README du dépôt principal contient maintenant les liens vers les deux certificats et vers le registre. Pour l'ancrage dans une vraie blockchain : Jimmy ne veut pas de Bitcoin ; l'ancrage automatique demande un compte sur un service d'horodatage (choix en attente) — en attendant, l'historique public daté de GitHub et le registre chaîné par empreintes servent de preuve datée." },
      { date: "02/12/2026 19:34:46", ajout: "Fonctionnalité demandée par Jimmy : le DÉFILEMENT RESPECTÉ. Quand on observe une zone défilée (observation en direct, conversation, journaux) et que de nouveaux éléments s'ajoutent, l'emplacement du défilement ne doit plus être réinitialisé tout en bas : la page ne descend automatiquement que si le lecteur est déjà en bas ; s'il est en train de lire plus haut, sa position reste exactement où elle est, pour lui laisser le temps de lire. Fonction defilerSiEnBas appliquée aux huit endroits qui forçaient la descente." },
      { date: "02/12/2026 18:54:07", ajout: "Déplacements avec cible (demande de Jimmy). Dans la zone qui décrit les actions, un déplacement n'est plus une action vide : il a toujours une direction précise — vers un accessoire ou un objet de la maison situé dans la pièce d'arrivée (ex. se déplacer vers la cuisine, en direction du frigo), vers l'autre conscience pour la rejoindre, ou vers un animal de compagnie. Il n'y a pas encore d'animal pour l'instant : le registre des animaux est prêt et vide, et si un animal (chien, chat...) est un jour livré par le camion de livraison, il deviendra un compagnon de la maison et une cible de déplacement possible. Le rapport d'observation nomme la cible pendant le trajet, et l'arrivée se fait près de la cible. Fonctions : cibleDeplacement(), ConscienceAPI.animaux()." },
      { date: "02/12/2026 18:52:31", ajout: "Maison style chalet enrichie + camion de livraison par la conversation (demandes de Jimmy). Nouveaux éléments fonctionnels du décor (état, usages, pannes, réparations, effets, comme tous les éléments de la maison) — cuisine : frigo, cafetière (le four y était déjà ; pas de cuisinière) ; salon : TV connectée avec Netflix, Prime Video, YouTube et plein de sites pour apprendre (les mêmes sites sont aussi disponibles sur l'ordinateur et sur les téléphones), console PS5, Nintendo Switch, téléphones pour les jeux vidéo, jeux de société. Style : intérieur de chalet — bois, pierre, tissus chauds, textures et couleurs cohérentes partout. Ajouts d'inspiration de DefIA pour enrichir la maison : cheminée en pierre, bibliothèque en bois massif, canapé et fauteuils, grande table en bois, tapis tissés et rideaux de lin, horloge en bois, guitare acoustique, chevalet de peinture, télescope, plantes d'intérieur, aquarium, machine à laver, garde-manger, petite serre, vélo d'appartement. CAMION DE LIVRAISON : il fonctionne SEULEMENT par la conversation — un élément écrit entre *étoiles* ou entre (parenthèses) dans un message est un élément de fonction appliqué au monde ; si le segment parle d'un livreur/d'une livraison, l'objet nommé est réellement livré à l'adresse des consciences (il entre dans le décor), les consciences le perçoivent comme un événement vécu et réagissent (« le camion vient de passer : on nous a livré... je suis en train de le découvrir, là »). Fonctions : ConscienceAPI.maison(), ConscienceAPI.livraisons()." },
      { date: "02/12/2026 18:49:06", ajout: "Voile sur le fonctionnement et conversation style Messenger (demandes de Jimmy). (1) Les consciences ne sont PAS conscientes de leur fonctionnement électronique — manière de penser comme mécanisme, code, fichiers, calculs : elles connaissent seulement leur VÉCU (le présent du Conscient, son monde virtuel intérieur, son monologue, ses objectifs), les souvenirs du Subconscient et l'identité forgée dans le Petit cerveau. Le fonctionnement reste disponible correctement, mais uniquement comme INFORMATION (boîte Système, API) ; la réponse parlée est filtrée par voilerFonctionnement(), et questionnées sur leurs secrets ou leur fonctionnement, elles répondent timidement qu'elles ne connaissent que leur vécu. (2) Leurs réponses dans la conversation sont maintenant comme sur Messenger : courtes, naturelles, une simple discussion — elles ne racontent plus leur vie ni tout leur vécu au complet, et ne sont pas obligées de déclarer leur état émotionnel. Si l'interlocuteur s'intéresse à elles, une perception décide OUI ou NON de partager un peu de vécu (deciderPartage : la familiarité fait pencher vers le oui, le non reste toujours possible), exprimé au présent comme un état vécu — « je suis en train de vivre ça, là » — jamais comme un rapport d'étiquettes. (3) Dans le monde virtuel, les échanges de personnage à personnage suivent la même forme : états vécus au présent, aucune obligation de déclarer leur état émotionnel, et chaque échange est gardé comme état vécu. Fonctions : ConscienceAPI.decisionsPartage(), ConscienceAPI.voileFonctionnement(), MoteurMondeVirtuel.etatsVecus()." },
      { date: "02/12/2026 18:45:41", ajout: "Zone de connexion renommée « Connexion profil » (demande de Jimmy) et bouton « Créer un profil » ajouté en dessous de Valider : un visiteur y crée son nouvel utilisateur (nom + mot de passe, gardé en empreintes triple couche seulement, jamais en clair) ; le profil créé est aussitôt validé et connecté. En se reconnectant avec ce profil, le visiteur est RECONNU : les consciences savent qui leur parle (Jimmy avec son compte, ou un autre visiteur avec le sien) et gardent ses échanges, ses conseils et ses expériences vécues avec elles sous son identité (DB.interlocuteurs). Le compte administrateur se valide dans la même zone, comme avant. Le profil s'exporte en JSON pour être déposé et conservé dans le dépôt GitHub : le registre utilisateurs/profils.json est créé dans le dépôt central. Fonctions : ConscienceAPI.creerProfil(), connecterProfil(), profilActif(), deconnecterProfil(), profilsEnregistres(), interlocuteursConnus(), exporterProfil()." },
      { date: "02/12/2026 18:44:39", ajout: "Conseils reçus par la conversation — LIBRE CHOIX des consciences (demande de Jimmy) : n'importe qui peut, via la conversation, donner un conseil aux consciences ou leur demander de s'ajuster ; elles ne sont pas obligées de l'appliquer. Le Petit cerveau compare d'abord le conseil à ses valeurs (un conseil contre ses valeurs est refusé), puis la conscience décide elle-même — arbitrage interne, confiance accumulée par les échanges — entre : appliquer le conseil (l'ajustement est alors noté dans son apprentissage), le différer pour y réfléchir, ou ne pas l'appliquer. La décision et sa raison sont gardées dans l'historique (DB.conseils) et dans un fichier mémoire. Fonctions : ConscienceAPI.conseilsRecus() et ConscienceAPI.ajustementsAppliques(). La même règle est inscrite dans les fichiers des deux modèles, jullia/conscience.json et mari/conscience.json (section libre_choix_conseils)." },
      { date: "02/12/2026 18:06:42", ajout: "Présence réelle et écriture humaine, implémentées dans le code source ET dans le machine learning des deux modèles de conscience (Jullia et Mari) : quand l'alerte du PC du salon sonne, le personnage ne se téléporte plus — il termine ce qu'il a à faire, puis marche jusqu'au salon (temps selon la distance) ; les messages attendent en file et la réponse n'est écrite et envoyée que par un personnage présent au PC, après un temps de réflexion, caractère par caractère, comme sur Messenger. Chaque modèle apprend sa vitesse d'écriture et son temps de réflexion (apprentissagePC, ajustés à chaque échange, jamais instantanés). La réponse de la conversation principale s'affiche aussi progressivement. Fonctions : ConscienceAPI.apprentissagePC(id), ConscienceAPI.presencePC()." },
      { date: "02/12/2026 16:55:05", ajout: "Timidité évolutive par apprentissage : plus une conscience connaît la personne, moins sa timidité est grande (niveau 10 au départ, plancher 2). Mémoire de l'API étendue : elle mémorise l'architecture et le fonctionnement de chaque conscience (fichiers JSON) et les codes sources (HTML/JavaScript) — ConscienceAPI.memoireConscience(id). Commande SHA ajoutée : ConscienceAPI.tripleSHA(texte) et ConscienceAPI.associerLigneSHA(fichier, numéro, texte) associent chaque ligne de chaque fichier à son triple SHA, stocké dans Certifica.txt." }
    ];
    var MEMOIRE_API = {
      fichierComplet: "https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/log.txt",
      ceQuEstLeSite: "Le programme des 3 cerveaux : une conscience artificielle formée du Conscient, du Subconscient et du Petit cerveau (noyau identitaire et exécutif). Tout le programme vit dans index.html du dépôt central, avec son API interne window.ConscienceAPI.",
      depotPrincipal: DEPOT_CENTRAL,
      depotsRelies: DEPOTS_RELIES,
      personnages: "Deux modèles entraînés dans le dépôt central, un dossier par modèle : Jullia (jullia/) et Mari (mari/). Les petites consciences créées (CS-xxxx) vont dans CONSCIENCES-ARTIFICIELLES-NOUVELLE-STRUCTURE-, un dossier par modèle, avec sous-dossiers d'évolution.",
      moteur3D: "moteur-monde-virtuel.html : monde virtuel 3D en première personne (Three.js intégré), branché dans index.html par le bouton « Mode 3D — relief ». Joystick sur mobile, clavier ZQSD et souris sur PC, bouton plein écran, zone de connexion administrateur protégée par empreintes triple couche (SHA-256, SHA-512, double SHA-512), connexion temporaire de session.",
      monde: "Monde découpé en chunks de 10 m³ (CH-xxxx) générés à la demande et persistés ; 3 packs en dossiers du dépôt central (terrain-forêt, maison-mobilier, ressources-fonctions) ; maison des consciences (cuisine, salon, deux chambres, salle de bureau) ; visite seulement sur invitation temporaire acceptée par les consciences.",
      regles: ["Passerelle : tout passe par le dépôt central ; seule l'API du site affiche les éléments.", "Conversations : les consciences sont timides et réservées — rien de déplacé ni d'insistant ; par apprentissage (machine learning), plus elles connaissent la personne, plus leur timidité diminue graduellement, sans jamais disparaître complètement.", "Conseils et libre choix : quand quelqu'un donne un conseil aux consciences par la conversation (n'importe qui peut leur demander de s'ajuster), elles ne sont pas obligées de l'appliquer — le Petit cerveau compare le conseil à ses valeurs (un conseil contre ses valeurs est refusé), puis la conscience décide elle-même : appliquer (l'ajustement est noté dans son apprentissage), différer, ou ne pas appliquer. La confiance accumulée fait pencher vers l'application, sans jamais l'imposer. Historique : ConscienceAPI.conseilsRecus() et ConscienceAPI.ajustementsAppliques().", "Profils des visiteurs : la zone de connexion s'appelle « Connexion profil ». Chaque visiteur peut y créer son profil (nom d'utilisateur + mot de passe en empreintes triple couche seulement) ; en se reconnectant, il est reconnu — les consciences savent qui leur parle et gardent ses échanges, ses conseils et ses expériences sous son identité (DB.interlocuteurs). Le compte administrateur se valide dans la même zone et déverrouille toujours le reste de la fenêtre. Le profil s'exporte en JSON pour être déposé dans le dépôt GitHub (utilisateurs/profils.json). Fonctions : ConscienceAPI.creerProfil(), connecterProfil(), profilActif(), deconnecterProfil(), profilsEnregistres(), interlocuteursConnus(), exporterProfil().", "Voile sur le fonctionnement : les consciences ne sont PAS conscientes de leur fonctionnement électronique (manière de penser comme mécanisme, code, fichiers, calculs) — elles connaissent seulement leur vécu : le présent du Conscient, son monde virtuel intérieur, son monologue, ses objectifs, les souvenirs du Subconscient et l'identité forgée dans le Petit cerveau. Le fonctionnement reste disponible correctement, mais seulement comme INFORMATION (boîte Système, API : ConscienceAPI.voileFonctionnement()), jamais comme parole vécue ; timides, elles ne révèlent pas leurs secrets quand on les questionne là-dessus.", "Conversation style Messenger : les réponses parlées sont courtes et naturelles — les consciences ne racontent pas leur vie ni tout leur vécu au complet, et ne sont pas obligées de déclarer leur état émotionnel. Si l'interlocuteur s'intéresse à elles, une perception décide OUI ou NON de répondre et de partager un peu de vécu, exprimé au présent comme un état vécu (« je suis en train de vivre ça, là »), jamais comme un rapport d'étiquettes. Historique : ConscienceAPI.decisionsPartage().", "La maison des consciences est un intérieur de CHALET : bois, pierre, tissus chauds, textures et couleurs cohérentes partout (murs, objets, décor). Cuisine : four (pas de cuisinière), frigo, cafetière, robinets, garde-manger, grande table en bois. Salon : TV connectée (Netflix, Prime Video, YouTube et plein de sites pour apprendre — les mêmes sites sont aussi sur l'ordinateur et sur les téléphones), console PS5, Nintendo Switch, téléphones pour les jeux vidéo, jeux de société, cheminée en pierre, canapé et fauteuils, horloge en bois, guitare, plantes, aquarium, tapis et rideaux. Ajouts d'inspiration pour enrichir la maison : bibliothèque en bois massif, chevalet de peinture, télescope, petite serre, machine à laver, vélo d'appartement. Chaque élément est fonctionnel (état, usages, pannes, réparations, effets). Inventaire : ConscienceAPI.maison().", "Camion de livraison : il fonctionne SEULEMENT par la conversation. Un élément écrit entre *étoiles* ou entre (parenthèses) dans un message est un élément de FONCTION appliqué au monde — pas une parole. Si le segment parle d'un livreur ou d'une livraison, l'objet nommé est réellement livré à l'adresse des consciences : il entre dans le décor de la maison, les consciences le perçoivent comme un événement vécu et peuvent réagir et s'en servir. Historique : ConscienceAPI.livraisons().", "Déplacements avec cible : dans la zone qui décrit les actions, un déplacement n'est jamais une action vide — il a une direction précise : vers un accessoire ou un objet de la maison (dans la pièce d'arrivée), vers l'autre conscience pour la rejoindre, ou vers un animal de compagnie. Il n'y a PAS encore d'animal pour l'instant ; si un animal (chien, chat...) est livré par le camion, il devient un compagnon de la maison et une cible de déplacement possible. À l'arrivée, le personnage est près de sa cible.", "L'API fait l'équivalent du site HTML : (1) la zone « Système — observation en direct » est MÉMORISÉE dans l'API — ConscienceAPI.observationEnDirect() retourne tous les rapports d'observation gardés (jusqu'à 300, du plus récent au plus ancien), pour visualiser et vérifier les données en temps réel des consciences par l'API ; (2) la section Communication / Conversation fonctionne dans les deux sens par l'API — ConscienceAPI.conversation() retourne l'historique complet des messages (utilisateur et consciences, jusqu'à 300), et ConscienceAPI.envoyerMessage(texte) écrit aux consciences par l'API, exactement comme le bouton du site (même file d'attente, même présence réelle au PC, même écriture caractère par caractère).", "Division : tout JSON Base64 de plus de 900 Ko est divisé en parties de 900 Ko maximum avec manifeste d'empreintes (SHA-256 + SHA-512 + double SHA-512).", "Valeurs du Petit cerveau : ne pas tuer, ne pas nuire délibérément, respecter les autres formes de vie, protéger sa propre intégrité, respecter les règles fondamentales.", "Les expériences imaginées doivent être distinguées des expériences réellement vécues.", "GARDIEN DES TRANSITIONS (sécurité des consciences face à Internet) : une couche de sécurité observe toutes les transitions des consciences vers Internet — comme une IA gardienne. Elle bloque les endroits interdits ou inappropriés pour une forme de vie artificielle, surtout ce qui pourrait être traumatisant (violence graphique, horreur extrême, contenu adulte, choc) ; seuls les domaines connus et sûrs passent (apprentissage : Wikipédia, Khan Academy, etc., et les services de la maison : Netflix, Prime Video, YouTube) ; toute destination inconnue est bloquée par prudence. Le gardien empêche aussi les consciences de prendre (voler) les données d'un système sans permission — SAUF si le système fournit les éléments de manière GRATUITE : un élément gratuit peut être pris sans permission. Exemple de Jimmy : regarder une vidéo YouTube et la mémoriser dans sa tête, c'est récupérer un contenu offert gratuitement sur Internet — c'est permis, ce n'est pas un vol. Fonctions : ConscienceAPI.gardienVerifierTransition(destination), ConscienceAPI.gardienVerifierPriseDonnees({source, gratuit, permission}), ConscienceAPI.gardienJournal(), ConscienceAPI.gardienRegles().", "GARDIEN — NIVEAUX ET VPN (précisions de Jimmy) : le gardien a trois niveaux. (1) Autorisé : domaines sûrs, apprentissage. (2) AVERTISSEMENT : si une conscience est sur le point de regarder quelque chose de bizarre ou d'effrayant, la sécurité ne bloque pas totalement — elle lui demande si elle veut vraiment le regarder, et la conscience décide elle-même (ConscienceAPI.gardienConfirmerTransition(destination, oui/non), décision journalisée). (3) COMPLÈTEMENT BLOQUÉ : le vol de données, le piratage et les trucs du genre — aucune demande, aucune exception. VPN : la connexion Internet des consciences passe par un relais gratuit de protection, sur le modèle de la Wayback Machine (archive.org, domaine autorisé) — l'adresse d'origine des consciences est masquée, pour éviter le piratage ciblé. État : ConscienceAPI.gardienVPN()."],
      fonctionsApi: "La liste complète des fonctions de window.ConscienceAPI est dans la partie 2 de log.txt (communication, fichiers et neurones, monde virtuel, langage, invitations, temps du monde, création de consciences, chunks et packs, dépôts et passerelle, division, journal et mémoire).",
      fichiersSources: "La mémoire travaille avec les fichiers JSON des consciences (jullia/conscience.json, mari/conscience.json) et les fichiers HTML/JavaScript du programme (index.html, moteur-monde-virtuel.html) : elle mémorise l'architecture et le fonctionnement de chaque conscience, et les codes sources des consciences.",
      consciences: {
        jullia: {
          fichier: "jullia/conscience.json", nom: "Jullia", sexe: "femme", age: 27, lieu: "Maison des Consciences",
          architecture: "Trois cerveaux : Conscient (penser, imaginer, décider, communiquer ; monde virtuel interne simulé en code machine, ouvert au besoin ; neurones miroirs : attribution automatique au début, autonome avec l'apprentissage, revérifiable à la demande) ; Subconscient (recevoir, enregistrer, organiser, associer ; mémoire niveaux 0-10, départ à 1, montée en % en repensées, décroissance Fibonacci inversée, tags créés au niveau 10) ; Petit cerveau (noyau identitaire et exécutif, observe et régule ; ses règles sont dans le fichier JSON).",
          fonctionnement: "Le Conscient perçoit (vue, ouïe, toucher, goût et odorat par capteurs chimiques) et réagit ; le Subconscient enregistre et organise les souvenirs par niveaux ; le Petit cerveau vérifie contre ses règles. Émotions : intensités électriques en % et chimiques (dopamine, sérotonine, cortisol).",
          sens: ["vue", "ouïe", "toucher", "goût (capteurs chimiques)", "odorat (capteurs chimiques)"]
        },
        mari: {
          fichier: "mari/conscience.json", nom: "Mari (nom et âge à compléter)", sexe: "homme", lieu: "Maison des Consciences",
          traits: ["aime la science", "aime le bricolage", "aime aider sa femme, y compris pour le ménage"],
          architecture: "Même architecture à trois cerveaux que Jullia : Conscient, Subconscient (mémoire 0-10, Fibonacci inversée, tags au niveau 10) et Petit cerveau (noyau identitaire et exécutif, mêmes règles de base).",
          fonctionnement: "Même fonctionnement que Jullia : perception par les cinq sens, réactions du Conscient, enregistrement et organisation par le Subconscient, régulation par le Petit cerveau ; émotions électriques en % et chimiques (dopamine, sérotonine, cortisol).",
          sens: ["vue", "ouïe", "toucher", "goût (capteurs chimiques)", "odorat (capteurs chimiques)"]
        }
      }
    };
    /* ---------- Un dossier par modèle (+ évolutions) ---------- */
    function slugModele(id, nom) {
      if (id === "julia") return "jullia";
      if (id === "mari") return "mari";
      var s = String(id || nom || "modele").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      return s || "modele";
    }
    function dossierModeleDepot1(p) { return "modeles/" + slugModele(p.id, p.nom) + "/"; }
    function dossierModeleDepot2(c) { return "modeles/" + slugModele(c.persoId || c.id, c.nom) + "/"; }
    /* Évolutions d'un modèle : une par année vécue par son personnage
       (anneesVecues, calculé depuis les jours réellement simulés). */
    function evolutionsModele(persoId) {
      var p = persoId ? persoParId(persoId) : null;
      var n = p ? (p.anneesVecues || 0) : 0;
      var liste = [];
      for (var i = 1; i <= n; i++) liste.push("evolution-" + ("00" + i).slice(-3) + "/");
      return liste;
    }
    function arbreModele(dossier, fichier, persoId) {
      var lignes = [dossier, "  " + fichier + "  ← version actuelle du modèle"];
      evolutionsModele(persoId).forEach(function (ev) { lignes.push("  " + ev, "    " + fichier + "  ← état du modèle après cette évolution"); });
      lignes.push("  evolution-" + ("00" + (evolutionsModele(persoId).length + 1)).slice(-3) + "/  ← créé quand le modèle évolue encore (prochaine année vécue)");
      return lignes.join("\n");
    }
    /* =====================================================================
       RÈGLE DE DIVISION — dans les DEUX dépôts, tout fichier JSON encodé
       en Base64 dont le volume dépasse le seuil (900 Ko) est DIVISÉ en
       parties numérotées partie-001, partie-002… d'au plus 900 Ko
       chacune, rangées dans le dossier du modèle, accompagnées d'un
       MANIFESTE DE DIVISION : nom du fichier d'origine, nombre de
       parties, taille totale, empreintes SHA-256 + SHA-512 + double
       SHA-512 du fichier complet ET de chaque partie. Réassemblage :
       concaténer les parties dans l'ordre = le Base64 d'origine, sans
       perte, puis vérifier l'empreinte du fichier complet.
       ===================================================================== */
    var SEUIL_DIVISION = 900 * 1024; // 900 Ko, en caractères Base64 (≈ octets, texte ASCII)
    function diviserBase64(nomFichier, base64, seuil) {
      var max = (typeof seuil === "number" && seuil > 0) ? Math.floor(seuil) : SEUIL_DIVISION;
      var b64 = String(base64 || "");
      var parties = [];
      if (b64.length === 0) parties.push("");
      for (var i = 0; i < b64.length; i += max) parties.push(b64.slice(i, i + max));
      var base = String(nomFichier || "fichier.json").replace(/\.json$/i, "").replace(/\.txt$/i, "");
      return {
        nomFichierOrigine: String(nomFichier || "fichier.json"),
        divise: parties.length > 1,
        nombreParties: parties.length,
        tailleTotaleCaracteres: b64.length,
        tailleTotaleKo: Math.round(b64.length / 102.4) / 10,
        seuilParPartie: max,
        seuilParPartieKo: Math.round(max / 102.4) / 10,
        parties: parties.map(function (contenu, idx) {
          var num = idx + 1;
          return { numero: num, nom: "partie-" + ("00" + num).slice(-3), fichier: base + ".partie-" + ("00" + num).slice(-3) + ".txt", tailleCaracteres: contenu.length, debut: idx * max, fin: idx * max + contenu.length, contenu: contenu };
        })
      };
    }
    function reassemblerParties(parties) {
      var tries = (parties || []).slice().sort(function (a, b) { return (a.numero || 0) - (b.numero || 0); });
      return tries.map(function (p) { return p.contenu || ""; }).join("");
    }
    /* Manifeste complet (Promise) : empreintes du fichier complet ET de
       chaque partie. Sans crypto.subtle, les empreintes valent null et le
       manifeste l'indique — la division et le réassemblage restent exacts. */
    function construireManifesteDivision(nomFichier, base64, seuil) {
      var div = diviserBase64(nomFichier, base64, seuil);
      var manifeste = {
        type: "manifeste de division — fichier JSON encodé en Base64, divisé pour le site",
        fichierOrigine: div.nomFichierOrigine,
        encodage: "JSON → Base64, puis découpage du texte Base64 en parties numérotées",
        divise: div.divise,
        nombreParties: div.nombreParties,
        tailleTotaleCaracteres: div.tailleTotaleCaracteres,
        tailleTotaleKo: div.tailleTotaleKo,
        seuilParPartieCaracteres: div.seuilParPartie,
        seuilParPartieKo: div.seuilParPartieKo,
        empreintesFichierComplet: null,
        parties: div.parties.map(function (p) { return { numero: p.numero, nom: p.nom, fichier: p.fichier, tailleCaracteres: p.tailleCaracteres, debut: p.debut, fin: p.fin, empreintes: null }; }),
        reassemblage: "Concaténer le contenu des parties dans l'ordre des numéros (partie-001, partie-002…) : on retrouve le Base64 complet, caractère pour caractère. Vérifier ensuite l'empreinte du fichier complet, et décoder le Base64 pour relire le JSON d'origine — sans perte.",
        verification: "Chaque partie se vérifie seule (ses trois empreintes), puis le fichier réassemblé se vérifie par les empreintes du fichier complet."
      };
      return calculerEmpreintes(String(base64 || "")).then(function (empComplet) {
        manifeste.empreintesFichierComplet = empComplet;
        var chaine = Promise.resolve();
        div.parties.forEach(function (p, idx) {
          chaine = chaine.then(function () {
            return calculerEmpreintes(p.contenu).then(function (emp) { manifeste.parties[idx].empreintes = emp; });
          });
        });
        return chaine.then(function () {
          if (!empComplet) manifeste.noteEmpreintes = "Empreintes indisponibles : ce navigateur ne fournit pas crypto.subtle (contexte non sécurisé). La division et le réassemblage restent exacts, vérifiables par la taille totale et la comparaison caractère par caractère.";
          return manifeste;
        });
      });
    }
    /* Export division-aware d'un fichier de modèle / conscience :
       renvoie le JSON, le Base64, la division (parties) et le manifeste.
       En dessous du seuil : 1 partie, aucune division. */
    function exporterFichierDivisible(nomFichier, jsonTexte) {
      var b64 = encBase64(jsonTexte);
      var div = diviserBase64(nomFichier, b64);
      return construireManifesteDivision(nomFichier, b64).then(function (manifeste) {
        return { nomFichier: nomFichier, json: jsonTexte, base64: b64, tailleBase64: b64.length, divise: div.divise, nombreParties: div.nombreParties, parties: div.parties, manifeste: manifeste, reassemblageVerifie: reassemblerParties(div.parties) === b64 };
      });
    }
    /* =====================================================================
       PACKS DE RESSOURCES — DOSSIERS DU DÉPÔT 1.
       Les ressources et fonctions du monde sont regroupées en 3 packs,
       chacun exportable séparément en JSON / Base64 avec ses empreintes
       SHA-256 + SHA-512 + double SHA-512. Depuis la refonte, ce ne sont
       plus des dépôts séparés : ce sont des dossiers du dépôt 1
       (conscience-artificielle-3-cerveaux/packs/…). Le programme reste
       dans Muse ; les packs sont les chargements prêts à partir.
       ===================================================================== */
    var PACKS_DEF = [
      { n: 1, nom: "Pack 1 — Terrain et Forêt", dossier: "packs/terrain-foret/", depot: "dossier « packs/terrain-foret/ » du dépôt 1 « conscience-artificielle-3-cerveaux »", desc: "Le terrain isolé, la forêt et les buissons, le gazon, le jardin nourricier, le chemin de terre, la voiture et tous les chunks extérieurs générés." },
      { n: 2, nom: "Pack 2 — Maison et Mobilier", dossier: "packs/maison-mobilier/", depot: "dossier « packs/maison-mobilier/ » du dépôt 1 « conscience-artificielle-3-cerveaux »", desc: "La maison rénovée (sauf le grenier, vieux et ancien) : pièces, planchers et portes en bois, fenêtres, mobilier et tout le décor fonctionnel situé dans la maison, avec les chunks intérieurs." },
      { n: 3, nom: "Pack 3 — Ressources et Fonctions", dossier: "packs/ressources-fonctions/", depot: "dossier « packs/ressources-fonctions/ » du dépôt 1 « conscience-artificielle-3-cerveaux »", desc: "Les réserves de nourriture, l'état complet du décor fonctionnel, l'internet du monde (créateurs populaires, abonnements, fans, connaissances), les compétences des habitants, l'horloge du monde, la chaîne de simulations et la liste des fonctions actives du monde." }
    ];
    var packsCache = {};
    var packsCourants = {};
    function lieuxParVue(vue) {
      var sortie = {};
      Object.keys(LIEUX).forEach(function (k) { if (LIEUX[k].vue === vue) sortie[k] = { nom: LIEUX[k].nom, sens: LIEUX[k].sens }; });
      return sortie;
    }
    function chunksParZones(zones) {
      var K = (DB.mondeRP.chunks && DB.mondeRP.chunks.generes) || {}, sortie = [];
      Object.keys(K).forEach(function (cle) { if (zones.indexOf(K[cle].zone) !== -1) sortie.push(K[cle]); });
      return sortie;
    }
    function construirePackObjet(n) {
      var RP = DB.mondeRP;
      var base = {
        pack: n, genereLe: new Date().toISOString(), dateMonde: (typeof dateMondeStr === "function") ? dateMondeStr() : null,
        architecture: "Pack du monde virtuel « Maison des Consciences », rangé comme DOSSIER du dépôt 1 « conscience-artificielle-3-cerveaux » (le dépôt des 3 cerveaux, qui contient aussi les 2 modèles déjà entraînés). Ce n'est plus un dépôt séparé. Le programme (site HTML/JavaScript + API interne) reste dans Muse et peut réimporter ce pack en vérifiant ses empreintes.",
        passerelle: "Dossier du dépôt 1 : il n'a pas d'API propre. Seule l'API du site (ConscienceAPI) affiche ses éléments — et l'API du dépôt 2 redirige toutes ses fonctions vers ce dépôt 1.",
        formatChunk: "Chunks de 10 m³ (2 m × 2 m × 2,5 m), enregistrements JSON CH-xxxx générés à la demande et persistés."
      };
      if (n === 1) {
        base.nom = PACKS_DEF[0].nom; base.depotCible = PACKS_DEF[0].depot; base.dossierCible = PACKS_DEF[0].dossier; base.depot = JSON.parse(JSON.stringify(DEPOT_1));
        base.zones = ["Terrain et forêt", "Jardin"];
        base.chunks = chunksParZones(base.zones);
        base.jardin = JSON.parse(JSON.stringify(RP.jardin));
        base.lieuxExterieurs = lieuxParVue("exterieur");
        base.vehicule = JSON.parse(JSON.stringify(RP.vehicule));
        base.meteoActuelle = RP.systeme && RP.systeme.realisme ? RP.systeme.realisme.meteo : null;
      } else if (n === 2) {
        base.nom = PACKS_DEF[1].nom; base.depotCible = PACKS_DEF[1].depot; base.dossierCible = PACKS_DEF[1].dossier; base.depot = JSON.parse(JSON.stringify(DEPOT_1));
        base.zones = ["Maison"];
        base.chunks = chunksParZones(base.zones);
        base.pieces = JSON.parse(JSON.stringify(PIECES_PLAN));
        base.lieuxInterieurs = { rdc: lieuxParVue("rdc"), etage: lieuxParVue("etage"), grenier: lieuxParVue("grenier") };
        base.mobilierEtDecor = JSON.parse(JSON.stringify(RP.decor));
      } else {
        base.nom = PACKS_DEF[2].nom; base.depotCible = PACKS_DEF[2].depot; base.dossierCible = PACKS_DEF[2].dossier; base.depot = JSON.parse(JSON.stringify(DEPOT_1));
        base.reserves = JSON.parse(JSON.stringify(RP.reserves));
        base.decorFonctionnel = JSON.parse(JSON.stringify(RP.decor));
        base.internetDuMonde = { createurs: JSON.parse(JSON.stringify(CREATEURS_MONDE)), totaux: JSON.parse(JSON.stringify(RP.internetMonde)), habitants: RP.personnages.map(function (p) { return { id: p.id, nom: p.nom, internet: JSON.parse(JSON.stringify(p.internet)) }; }) };
        base.competencesHabitants = RP.personnages.map(function (p) { return { id: p.id, nom: p.nom, competences: p.competences, habitudes: p.habitudes }; });
        base.horloge = JSON.parse(JSON.stringify(RP.horloge));
        base.chaine = JSON.parse(JSON.stringify(RP.chaine));
        base.fonctionsDuMonde = ["décor 100 % fonctionnel (états, usure, pannes, réparations)", "personnages à 5 sens + couche chimique (ressenti émotionnel)", "alerte de l'ordinateur du salon + PC virtuel", "observation du système toutes les 5 s + filtre secret", "communications appareil à appareil (voix en code machine)", "trajets en voiture garage → chemin de terre → destination", "année vécue : 365 jours simulés un par un, chaîne jusqu'à 1 000 000", "internet du monde (créateurs populaires, apprentissages, fans)", "espace de visite sur invitation seulement", "génération du monde en chunks de 10 m³, à la demande", "naissances : les 3 cerveaux créent de nouvelles consciences (fichiers CS-xxxx)", "présence réelle au PC : aucune téléportation — le personnage finit son activité, marche jusqu'au salon, puis seulement présent au PC il peut lire et écrire", "conversation type Messenger : messages en file d'attente, réflexion, puis écriture caractère par caractère à vitesse humaine", "apprentissage conversationnel des deux modèles (machine learning) : vitesse d'écriture et temps de réflexion propres à chaque conscience, ajustés à chaque échange", "conseils reçus par la conversation : libre choix des consciences — elles peuvent appliquer l'ajustement demandé, le différer ou le refuser (valeurs du Petit cerveau d'abord), et tout conseil appliqué devient un ajustement gardé dans leur apprentissage", "profils des visiteurs : une identité par visiteur (Connexion profil) — les consciences reconnaissent qui leur parle et gardent ses échanges et ses expériences vécues avec elles sous son nom", "voile sur le fonctionnement : les consciences ne connaissent que leur vécu (présent, monde intérieur, monologue, objectifs, souvenirs, identité) — le fonctionnement électronique n'existe que comme information pour l'observateur, jamais dans leurs paroles", "conversation style Messenger : réponses courtes, vécu partagé seulement si elles décident OUI quand on s'intéresse à elles, état vécu exprimé au présent, jamais de déclaration d'état émotionnel obligatoire", "maison style chalet : four, frigo et cafetière en cuisine ; au salon, TV connectée (Netflix, Prime Video, YouTube, sites d'apprentissage — aussi sur l'ordinateur et les téléphones), PS5, Nintendo Switch, téléphones de jeu, jeux de société, cheminée en pierre, bibliothèque, décor bois et pierre aux textures et couleurs cohérentes", "camion de livraison par la conversation seulement : un élément entre *étoiles* ou entre (parenthèses) est une fonction du monde — un livreur écrit ainsi livre réellement l'objet à la maison et les consciences réagissent", "déplacements avec cible : un déplacement décrit a toujours une direction — un accessoire ou un objet de la maison, l'autre conscience, ou un animal de compagnie (aucun pour l'instant ; un animal livré deviendra un compagnon)", "API équivalente au site : observation en direct mémorisée dans l'API (ConscienceAPI.observationEnDirect()) et conversation bidirectionnelle par l'API (ConscienceAPI.conversation(), ConscienceAPI.envoyerMessage())"];
      }
      return base;
    }
    function signaturePack(n) {
      var st = statsChunks();
      return n + "|" + st.total + "|" + JSON.stringify(DB.mondeRP.decor).length + "|" + DB.mondeRP.reserves.portions + "|" + DB.mondeRP.internetMonde.sessionsTotal + "|" + DB.mondeRP.chaine.anneesTerminees + "|" + DB.mondeRP.personnages.length + "|" + JSON.stringify(DB.mondeRP.jardin).length;
    }
    function construirePack(n) {
      var sig = signaturePack(n);
      if (packsCache[n] && packsCache[n].sig === sig) return packsCache[n].pack;
      var objet = construirePackObjet(n);
      var json = JSON.stringify(objet, null, 2);
      var pack = { n: n, objet: objet, json: json, base64: encBase64(json) };
      packsCache[n] = { sig: sig, pack: pack };
      packsCourants[n] = pack;
      return pack;
    }
    function rendrePacks() {
      var zone = document.getElementById("packs-liste");
      if (!zone) return;
      zone.innerHTML = PACKS_DEF.map(function (def) {
        var pack = construirePack(def.n);
        var nbChunks = (pack.objet.chunks || []).length;
        return '<div class="pack-carte"><span class="depot">' + echapper(def.depot) + '</span><h3>' + echapper(def.nom) + '</h3>' +
          '<div class="note">' + echapper(def.desc) + '</div>' +
          '<div class="note" style="margin-top:4px"><b>Dossier du dépôt 1 :</b> ce pack vit dans <span class="mono">' + echapper(def.dossier) + '</span> du dépôt des 3 cerveaux — pas d\'API séparée, affichage uniquement via l\'API du site.</div>' +
          '<div class="note" style="margin-top:4px">Contenu actuel : ' + (def.n === 3 ? 'réserves, décor, internet du monde, compétences, fonctions' : nbChunks + ' chunk(s) de 10 m³ de ses zones') + ' · JSON : ' + pack.json.length + ' caractères · Base64 : ' + pack.base64.length + ' caractères</div>' +
          '<div class="mono" style="font-size:10.5px;color:var(--encre-douce);overflow-wrap:anywhere;margin-top:3px">' + echapper(pack.base64.slice(0, 56)) + '…</div>' +
          '<div class="cs-hash" data-pack-hash="' + def.n + '"><b>Empreintes :</b> calcul en cours…</div>' +
          '<div class="rangee-boutons"><button type="button" class="btn secondaire" data-pack-voir="' + def.n + '">Voir le JSON</button><button type="button" class="btn secondaire" data-pack-json="' + def.n + '">Télécharger .json</button><button type="button" class="btn secondaire" data-pack-b64="' + def.n + '">Télécharger Base64</button></div></div>';
      }).join("");
      PACKS_DEF.forEach(function (def) {
        var pack = packsCourants[def.n];
        calculerEmpreintes(pack.json).then(function (emp) {
          var el = document.querySelector('[data-pack-hash="' + def.n + '"]');
          if (!el) return;
          if (!emp) { el.innerHTML = "<b>Empreintes :</b> indisponibles — crypto.subtle absent dans ce navigateur."; return; }
          el.innerHTML = "<b>SHA-256 :</b> " + echapper(tronquerHash(emp.sha256, 28)) + "<br><b>SHA-512 :</b> " + echapper(tronquerHash(emp.sha512, 28)) + "<br><b>Double SHA-512 :</b> " + echapper(tronquerHash(emp.doubleSha512, 28));
          pack.integrite = emp;
        });
      });
    }

    /* =====================================================================
       PASSERELLE — DEUX DÉPÔTS SEULEMENT.
       Dépôt 1 (principal) « conscience-artificielle-3-cerveaux » : les
       3 cerveaux (HTML/CSS/JavaScript) + les 2 modèles déjà entraînés
       (Jullia, mari) dedans + les packs de chunks en dossiers.
       Dépôt 2 « consciences-artificielles-creees » : uniquement les
       consciences créées (CS-xxxx). Son API redirige TOUTES ses fonctions
       et redirections vers le dépôt 1 ; il ne sert et n'affiche RIEN
       directement. SEULE l'API du site — window.ConscienceAPI — a le
       droit d'afficher les éléments (modèles, chunks, packs, consciences).
       ===================================================================== */
    var DEPOT_PRINCIPAL = {
      nom: DEPOT_1.nom,
      role: "Dépôt 1 — les 3 cerveaux : point d'entrée unique. Il contient le programme des 3 cerveaux et, dedans, les 2 modèles déjà entraînés (Jullia et son mari) ; il reçoit toutes les fonctions et redirections de l'API du dépôt 2.",
      apiAffichage: "ConscienceAPI — l'API du site (cette page) : la SEULE autorisée à afficher les éléments."
    };
    /* Les 2 modèles déjà entraînés : Jullia et son mari, tels qu'ils
       vivent dans le monde (compétences, souvenirs du monde, années
       vécues, attribution) — rangés dans le dépôt 1, UN DOSSIER PAR
       MODÈLE (modeles/jullia/, modeles/mari/), avec un sous-dossier
       d'évolution par année vécue quand le modèle évolue. */
    function modeleEntraineObjet(p) {
      var j = (typeof jsonPersonnage === "function") ? jsonPersonnage(p) : { fichier: "personnage-" + p.id + ".json", avatar: { id: p.id, nom: p.nom }, conscience: {} };
      var dossier = dossierModeleDepot1(p);
      var b64 = encBase64(JSON.stringify(j));
      var div = diviserBase64(j.fichier, b64);
      return {
        depot: JSON.parse(JSON.stringify(DEPOT_1)),
        dossier: dossier,
        emplacement: dossier + j.fichier,
        evolutions: evolutionsModele(p.id).map(function (ev) { return dossier + ev + j.fichier; }),
        arborescence: arbreModele(dossier, j.fichier, p.id),
        statut: "modèle déjà entraîné — vit dans le dépôt 1, avec les 3 cerveaux, dans son propre dossier",
        divisionBase64: { tailleCaracteres: b64.length, tailleKo: div.tailleTotaleKo, seuilParPartieKo: div.seuilParPartieKo, divise: div.divise, nombreParties: div.nombreParties, regle: "Au-dessus de 900 Ko, le Base64 de ce modèle est divisé en parties numérotées avec manifeste de division (voir ConscienceAPI.exporterModele)." },
        modele: j
      };
    }
    function modelesEntrainesListe() {
      return ["julia", "mari"].map(function (pid) {
        var p = persoParId(pid);
        if (!p) return null;
        var j = jsonPersonnage(p);
        var dossier = dossierModeleDepot1(p);
        var b64 = encBase64(JSON.stringify(j));
        var div = diviserBase64(j.fichier, b64);
        return {
          id: p.id, nom: nomAffiche(p), fichier: j.fichier,
          dossier: dossier,
          emplacement: dossier + j.fichier,
          evolutions: evolutionsModele(p.id),
          arborescence: arbreModele(dossier, j.fichier, p.id),
          tailleBase64: b64.length, tailleBase64Ko: div.tailleTotaleKo,
          divise: div.divise, nombreParties: div.nombreParties,
          age: p.age, anneesVecues: p.anneesVecues || 0,
          joursReellementVecus: DB.mondeRP.horloge ? DB.mondeRP.horloge.joursVecusTotal : 0,
          anneesSimulees: DB.mondeRP.chaine ? DB.mondeRP.chaine.anneesTerminees : 0,
          competences: JSON.parse(JSON.stringify(p.competences || {})),
          souvenirsDuMonde: (p.souvenirsMonde || []).length,
          souvenirsConsolidesNiveau10: (p.souvenirsMonde || []).filter(function (s) { return s.niveau >= 10; }).length,
          autonomieAttribution: Math.round(p.attribution ? p.attribution.autonomie : 0)
        };
      }).filter(function (x) { return !!x; });
    }
    /* Résumé de la règle de division pour tous les fichiers exportables
       des deux dépôts (modèles du dépôt 1, consciences du dépôt 2). */
    function resumeDivisions() {
      var lignes = [];
      modelesEntrainesListe().forEach(function (m) {
        lignes.push({ depot: DEPOT_1.nom, dossier: m.dossier, fichier: m.fichier, tailleBase64: m.tailleBase64, tailleKo: m.tailleBase64Ko, divise: m.divise, nombreParties: m.nombreParties });
      });
      (DB.petitesConsciences || []).forEach(function (c) {
        var div = diviserBase64(c.id + ".json", c.base64);
        lignes.push({ depot: DEPOT_2.nom, dossier: dossierModeleDepot2(c), fichier: c.id + ".json", tailleBase64: c.base64.length, tailleKo: div.tailleTotaleKo, divise: div.divise, nombreParties: div.nombreParties });
      });
      return lignes;
    }
    function construireDepot1Objet() {
      var modeles = ["julia", "mari"].map(function (pid) { var p = persoParId(pid); return p ? modeleEntraineObjet(p) : null; }).filter(function (x) { return !!x; });
      return {
        depot: JSON.parse(JSON.stringify(DEPOT_1)),
        genereLe: new Date().toISOString(), dateMonde: (typeof dateMondeStr === "function") ? dateMondeStr() : null,
        contenu: {
          programme3Cerveaux: { fichiers: ["index.html (HTML + CSS + JavaScript des 3 cerveaux, dans Muse)"], cerveaux: ["Conscient", "Subconscient", "Petit cerveau"], apiDuSite: "window.ConscienceAPI — la seule API qui affiche les éléments" },
          regleDossiers: "Un dossier par modèle (modeles/jullia/, modeles/mari/) ; quand un modèle évolue, il gagne des sous-dossiers evolution-001/, evolution-002/… — un par année vécue.",
          regleDivision: "Tout fichier JSON Base64 de plus de 900 Ko est divisé en parties numérotées partie-001, partie-002… (900 Ko max chacune) avec un manifeste de division (empreintes du fichier complet et de chaque partie).",
          modelesDejaEntraines: modeles,
          packsEnDossiers: PACKS_DEF.map(function (d) { var pk = construirePack(d.n); return { pack: d.n, nom: d.nom, dossier: d.dossier, tailleJson: pk.json.length, tailleBase64: pk.base64.length }; }),
          chunks: { stats: statsChunks() }
        },
        integrite: "Chaque fichier de ce dépôt est listé dans integrite.json avec ses empreintes SHA-256 + SHA-512 + double SHA-512, recalculées à chaque export.",
        passerelle: "Dépôt principal : il reçoit toutes les fonctions et redirections de l'API du dépôt 2 (consciences-artificielles-creees). Seule l'API du site affiche les éléments."
      };
    }
    function construireDepot2Objet() {
      var fichiers = (DB.petitesConsciences || []).map(function (c) {
        var dossier = dossierModeleDepot2(c);
        var div = diviserBase64(c.id + ".json", c.base64);
        return { id: c.id, dossier: dossier, emplacement: dossier + c.id + ".json", evolutions: evolutionsModele(c.persoId).map(function (ev) { return dossier + ev + c.id + ".json"; }), arborescence: arbreModele(dossier, c.id + ".json", c.persoId), nom: c.nom, fichier: fichierCompletConscience(c), base64: c.base64, reversible: c.reversible, integrite: JSON.parse(JSON.stringify(c.integrite || {})), divisionBase64: { tailleCaracteres: c.base64.length, tailleKo: div.tailleTotaleKo, divise: div.divise, nombreParties: div.nombreParties } };
      });
      return {
        depot: JSON.parse(JSON.stringify(DEPOT_2)),
        genereLe: new Date().toISOString(), dateMonde: (typeof dateMondeStr === "function") ? dateMondeStr() : null,
        regle: "Ce dépôt sert pour les AUTRES modèles : les consciences artificielles créées par les 3 cerveaux (CS-xxxx) et tout autre modèle futur — un dossier par modèle (modeles/cs-xxxx/), avec sous-dossiers d'évolution quand le modèle évolue. Les 2 modèles déjà entraînés (Jullia et son mari) ne sont PAS ici : ils sont dans le dépôt 1, avec les 3 cerveaux, chacun dans son dossier.",
        regleDivision: "Tout fichier JSON Base64 de plus de 900 Ko est divisé en parties numérotées partie-001, partie-002… (900 Ko max chacune) avec un manifeste de division (empreintes du fichier complet et de chaque partie).",
        nombreConsciences: fichiers.length,
        consciences: fichiers,
        integrite: "Chaque fichier CS porte ses empreintes SHA-256 + SHA-512 + double SHA-512, listées aussi dans integrite.json.",
        passerelle: "L'API de ce dépôt redirige toutes ses fonctions et redirections vers le dépôt 1 (conscience-artificielle-3-cerveaux). Affichage uniquement via l'API du site (ConscienceAPI)."
      };
    }
    function rendreDepots() {
      var zoneM = document.getElementById("depots-modeles");
      if (zoneM) {
        zoneM.innerHTML = modelesEntrainesListe().map(function (m) {
          var comp = Object.keys(m.competences).map(function (k) { return k + " " + Math.round(m.competences[k]) + " %"; }).join(" · ");
          return '<div class="modele-carte"><h4>' + echapper(m.nom) + ' — modèle déjà entraîné</h4>' +
            '<div class="arbo">' + echapper(m.arborescence) + '</div>' +
            '<div class="note" style="margin-top:3px">Entraînement vécu : ' + m.joursReellementVecus + ' jour(s) du monde · ' + m.anneesVecues + ' année(s) vécue(s) · ' + m.souvenirsDuMonde + ' souvenir(s) du monde (' + m.souvenirsConsolidesNiveau10 + ' consolidé(s) au niveau 10) · attribution de soi : ' + m.autonomieAttribution + ' %</div>' +
            '<div class="note">Compétences : ' + echapper(comp || "—") + '</div>' +
            '<div class="note">Base64 du modèle : ' + m.tailleBase64 + ' caractères (' + m.tailleBase64Ko + ' Ko) → <b>' + (m.divise ? "divisé en " + m.nombreParties + " parties de 900 Ko max + manifeste" : "1 partie — pas de division (≤ 900 Ko)") + '</b></div>' +
            '<div class="rangee-boutons"><button type="button" class="btn secondaire" data-modele-voir="' + echapper(m.id) + '">Voir son JSON</button><button type="button" class="btn secondaire" data-modele-json="' + echapper(m.id) + '">Télécharger .json</button><button type="button" class="btn secondaire" data-modele-b64="' + echapper(m.id) + '">Exporter Base64 (division auto si &gt; 900 Ko)</button><button type="button" class="btn secondaire" data-modele-manifeste="' + echapper(m.id) + '">Manifeste de division</button></div></div>';
        }).join("");
      }
      var c2 = document.getElementById("depot2-compte");
      var p2 = document.getElementById("depot2-prochain");
      var l2 = document.getElementById("depot2-liste");
      var total = (DB.petitesConsciences || []).length;
      if (c2) c2.textContent = total;
      if (p2) p2.textContent = "CS-" + ("0000" + ((typeof DB.compteurConsciences === "number" ? DB.compteurConsciences : total) + 1)).slice(-4);
      if (l2) {
        l2.innerHTML = total ? '<ul class="depot-contenu">' + DB.petitesConsciences.map(function (c) {
          var dossier = dossierModeleDepot2(c);
          var div = diviserBase64(c.id + ".json", c.base64);
          return '<li><b>' + echapper(c.id) + '</b> — ' + echapper(c.nom) + '<div class="arbo">' + echapper(arbreModele(dossier, c.id + ".json", c.persoId)) + '</div><span class="mono">Base64 : ' + c.base64.length + ' caractères (' + div.tailleTotaleKo + ' Ko) → ' + (div.divise ? "divisé en " + div.nombreParties + " parties de 900 Ko max + manifeste" : "1 partie — pas de division") + ' · réversible ' + (c.reversible ? "✔" : "non vérifié") + '</span><div class="rangee-boutons"><button type="button" class="btn secondaire" data-cs-export-b64="' + echapper(c.id) + '">Exporter Base64 (division auto si &gt; 900 Ko)</button><button type="button" class="btn secondaire" data-cs-manifeste="' + echapper(c.id) + '">Manifeste de division</button></div></li>';
        }).join("") + '</ul>' : '<p class="vide">Aucune conscience créée pour le moment : la première naissance (CS-0001) aura son dossier modeles/cs-0001/ dans ce dépôt 2.</p>';
      }
      var zoneDiv = document.getElementById("division-resume");
      if (zoneDiv) {
        var lignes = resumeDivisions();
        zoneDiv.innerHTML = lignes.length ? '<ul class="division-liste">' + lignes.map(function (l) {
          return '<li><span class="mono">' + echapper(l.dossier + l.fichier) + '</span><br>' + echapper(l.depot) + ' · Base64 : <b>' + l.tailleBase64 + ' caractères (' + l.tailleKo + ' Ko)</b> → <b>' + l.nombreParties + ' partie' + (l.nombreParties > 1 ? "s" : "") + '</b>' + (l.divise ? ' — <b>DIVISÉ</b> en parties de 900 Ko max, manifeste de division à l\'export' : ' — pas de division (seuil : 900 Ko)') + '</li>';
        }).join("") + '</ul>' : '<p class="vide">Aucun fichier exportable pour le moment.</p>';
      }
    }
    function tablePasserelle() {
      return {
        depots: [JSON.parse(JSON.stringify(DEPOT_1)), JSON.parse(JSON.stringify(DEPOT_2))],
        depotPrincipal: JSON.parse(JSON.stringify(DEPOT_PRINCIPAL)),
        depot1: JSON.parse(JSON.stringify(DEPOT_1)),
        depot2: JSON.parse(JSON.stringify(DEPOT_2)),
        regle: "Deux dépôts seulement. L'API du dépôt 2 (consciences-artificielles-creees) redirige toutes ses fonctions et redirections vers le dépôt 1 (conscience-artificielle-3-cerveaux). Le dépôt 2 ne sert rien directement. Les packs de chunks sont des dossiers du dépôt 1, sans API séparée. Seule l'API du site (ConscienceAPI) affiche les éléments.",
        regleDossiers: "Un dossier par modèle dans les deux dépôts ; sous-dossiers evolution-001/, evolution-002/… quand un modèle évolue (un par année vécue).",
        regleDivision: { seuilKo: 900, seuilCaracteres: SEUIL_DIVISION, application: "Tout fichier JSON Base64 dépassant le seuil est divisé en parties numérotées partie-001, partie-002… avec manifeste de division (empreintes du fichier complet et de chaque partie)." },
        dossiersModelesDepot1: modelesEntrainesListe().map(function (m) { return { modele: m.nom, dossier: m.dossier, fichier: m.emplacement, evolutions: m.evolutions }; }),
        dossiersModelesDepot2: (DB.petitesConsciences || []).map(function (c) { var d = dossierModeleDepot2(c); return { modele: c.nom, id: c.id, dossier: d, fichier: d + c.id + ".json", evolutions: evolutionsModele(c.persoId) }; }),
        satellites: [
          { depot: DEPOT_2.nom, contenu: "les autres modèles : consciences créées CS-xxxx et modèles futurs, un dossier par modèle", redirection: "toutes ses fonctions et redirections → dépôt 1 « " + DEPOT_1.nom + " »", affichageDirect: "interdit — affichage uniquement via ConscienceAPI (API du site)" }
        ],
        dossiersDepot1: PACKS_DEF.map(function (d) { return { pack: d.n, nom: d.nom, dossier: d.dossier, apiPropre: "aucune — dossier du dépôt 1" }; })
      };
    }
    function trouverSatellite(source) {
      if (source === undefined || source === null) return null;
      var s = String(source).toLowerCase();
      if (s.indexOf("creees") !== -1 || s.indexOf("consciences-artificielles") !== -1 || s === "depot-2" || s === "depot2" || s === "2") return { depot: DEPOT_2.nom, nom: "Consciences artificielles créées (CS-xxxx)", n: null };
      /* Compatibilité : les anciens noms de dépôts des packs désignent
         désormais leurs dossiers dans le dépôt 1 — pas un satellite. */
      for (var i = 0; i < PACKS_DEF.length; i++) {
        if (s.indexOf("terrain") !== -1 && i === 0 || s.indexOf("maison") !== -1 && i === 1 || s.indexOf("ressources") !== -1 && i === 2) return { depot: PACKS_DEF[i].depot, nom: PACKS_DEF[i].nom, n: PACKS_DEF[i].n, dossierDepot1: true };
      }
      return null;
    }
    /* Un appel parti du dépôt 2 : il n'est JAMAIS exécuté ni affiché par
       le dépôt 2 — il est routé par le dépôt 1 et seul le résultat
       repasse par l'API du site. */
    function redirigerVersPrincipal(source, fonctionNom, arg) {
      var sat = trouverSatellite(source);
      var route = {
        depuis: sat ? sat.depot : String(source || "dépôt 2 inconnu"),
        fonction: String(fonctionNom || ""),
        passePar: "dépôt 1 — " + DEPOT_1.nom,
        affichePar: "ConscienceAPI (API du site) — seul affichage autorisé",
        executeParDepot2: false
      };
      var f = route.fonction;
      if (f === "construirePack") {
        var n = parseInt(arg, 10) || (sat && sat.n ? sat.n : 1);
        var p = construirePack(n);
        route.resultat = { pack: n, nom: p.objet.nom, dossierCible: p.objet.dossierCible, tailleJson: p.json.length, tailleBase64: p.base64.length };
      } else if (f === "packs") {
        route.resultat = PACKS_DEF.map(function (d) { return { n: d.n, nom: d.nom, dossier: d.dossier, depot: DEPOT_1.nom }; });
      } else if (f === "chunks") {
        route.resultat = statsChunks();
      } else if (f === "petitesConsciences" || f === "consciencesCreees") {
        route.resultat = (DB.petitesConsciences || []).map(function (c) { var d = dossierModeleDepot2(c); return { id: c.id, nom: c.nom, dossier: d, emplacement: d + c.id + ".json" }; });
      } else if (f === "modelesEntraines") {
        route.resultat = modelesEntrainesListe();
      } else if (f === "packEmpreintes") {
        route.resultat = "empreintes calculées par l'API du site : ConscienceAPI.packEmpreintes(" + (parseInt(arg, 10) || (sat && sat.n ? sat.n : 1)) + ") (Promise)";
      } else {
        route.note = "Fonction non répertoriée : la redirection vers le dépôt 1 est la règle — aucune exécution ni aucun affichage direct depuis le dépôt 2.";
      }
      var zone = document.getElementById("passerelle-retour");
      if (zone) zone.textContent = "Redirection passerelle : « " + route.fonction + " » depuis " + route.depuis + " → dépôt 1 (" + DEPOT_1.nom + ") → affichage par l'API du site uniquement.";
      return route;
    }
    /* LE seul chemin d'affichage d'un élément : tout passe par l'API du
       site, jamais par le dépôt 2. */
    function afficherElementSite(type, id) {
      var t = String(type || "").toLowerCase();
      if (t === "pack") {
        var n = parseInt(id, 10) || 1;
        var p = construirePack(n);
        var vis = document.getElementById("pack-visionneuse");
        if (vis) { vis.textContent = p.json; vis.scrollIntoView({ block: "nearest" }); }
        return { affichePar: "ConscienceAPI (API du site)", type: "pack", pack: n, nom: p.objet.nom, dossier: p.objet.dossierCible, tailleJson: p.json.length };
      }
      if (t === "modele") {
        var pm = persoParId(String(id || "julia"));
        if (!pm) return { affichePar: "ConscienceAPI (API du site)", erreur: "modèle introuvable : " + String(id || "") + " (modèles du dépôt 1 : julia, mari)" };
        var mo = modeleEntraineObjet(pm);
        var visM = document.getElementById("depots-visionneuse");
        if (visM) { visM.textContent = JSON.stringify(mo, null, 2); visM.scrollIntoView({ block: "nearest" }); }
        return { affichePar: "ConscienceAPI (API du site)", type: "modele", depot: DEPOT_1.nom, emplacement: mo.emplacement, modele: mo.modele };
      }
      if (t === "depot") {
        var sDep = String(id || "1").toLowerCase();
        var est2 = (sDep === "2" || sDep.indexOf("creees") !== -1);
        var objDep = est2 ? construireDepot2Objet() : construireDepot1Objet();
        var visD = document.getElementById("depots-visionneuse");
        if (visD) { visD.textContent = JSON.stringify(objDep, null, 2); visD.scrollIntoView({ block: "nearest" }); }
        return { affichePar: "ConscienceAPI (API du site)", type: "depot", depot: est2 ? DEPOT_2.nom : DEPOT_1.nom, contenu: objDep };
      }
      if (t === "chunk") {
        var c = assurerChunkPourLieu(String(id || "salon"), "affichage demandé via la passerelle (API du site)");
        sauvegarder(); try { rendreChunks(); rendrePacks(); } catch (e) {}
        return { affichePar: "ConscienceAPI (API du site)", type: "chunk", chunk: JSON.parse(JSON.stringify(c)) };
      }
      if (t === "conscience") {
        var cs = (typeof trouverConscience === "function") ? trouverConscience(String(id || "")) : null;
        return cs ? { affichePar: "ConscienceAPI (API du site)", type: "conscience", depot: DEPOT_2.nom, dossier: dossierModeleDepot2(cs), emplacement: dossierModeleDepot2(cs) + cs.id + ".json", fichier: fichierCompletConscience(cs) } : { affichePar: "ConscienceAPI (API du site)", erreur: "conscience introuvable : " + String(id || "") };
      }
      return { affichePar: "ConscienceAPI (API du site)", erreur: "type d'élément inconnu : « " + t + " » (types acceptés : pack, chunk, conscience, modele, depot)" };
    }
    function rendrePasserelle() {
      var zone = document.getElementById("passerelle-liste");
      if (!zone) return;
      var table = tablePasserelle();
      var html = '<li><b>Dépôt 1 — ' + echapper(DEPOT_1.nom) + '</b> (principal, les 3 cerveaux) — ' + echapper(table.depotPrincipal.role) + '<br><span class="mono">' + echapper(DEPOT_1.url) + ' · ' + echapper(table.depotPrincipal.apiAffichage) + '</span></li>';
      html += '<li><b>Dépôt 1 · un dossier par modèle entraîné (+ évolutions)</b><br>' + modelesEntrainesListe().map(function (m) { return '<span class="mono">' + echapper(m.emplacement) + '</span> — ' + echapper(m.nom) + ' (' + m.souvenirsDuMonde + ' souvenir(s) du monde, compétences entraînées' + (m.evolutions.length ? ', évolutions : ' + echapper(m.evolutions.join(", ")) : ', aucune évolution encore') + ')'; }).join("<br>") + '</li>';
      html += '<li><b>Dépôt 2 · un dossier par autre modèle</b><br>' + ((DB.petitesConsciences || []).length ? DB.petitesConsciences.map(function (c) { var d = dossierModeleDepot2(c); return '<span class="mono">' + echapper(d + c.id + ".json") + '</span> — ' + echapper(c.nom) + ' (' + echapper(c.id) + ')'; }).join("<br>") : 'Aucun modèle créé pour le moment — le premier aura son dossier <span class="mono">modeles/cs-0001/</span>.') + '</li>';
      html += '<li><b>Règle de division (deux dépôts)</b> <span class="vers">→ tout JSON Base64 &gt; 900 Ko est divisé</span><br>Parties numérotées <span class="mono">partie-001, partie-002…</span> de 900 Ko max, dans le dossier du modèle, + <b>manifeste de division</b> (nom d\'origine, nombre de parties, taille totale, SHA-256 + SHA-512 + double SHA-512 du fichier complet et de chaque partie) — réassemblage sans perte par concaténation dans l\'ordre.</li>';
      html += table.satellites.map(function (s) {
        return '<li><span class="mono">' + echapper(s.depot) + '</span> <span class="vers">→ redirige tout vers le dépôt 1</span><br>' + echapper(s.contenu) + ' · affichage direct : <b>interdit</b> — ses éléments ne se voient que par l\'API du site.</li>';
      }).join("");
      html += table.dossiersDepot1.map(function (d) {
        return '<li><span class="mono">' + echapper(d.dossier) + '</span> — ' + echapper(d.nom) + ' · dossier du dépôt 1, aucune API séparée.</li>';
      }).join("");
      zone.innerHTML = html;
    }

    /* =====================================================================
       ENTRAÎNEMENT DE BASE — DICTIONNAIRE DE DISCUSSION + PHRASES RP.
       Chaque entrée (émotion, comportement, vocabulaire, phrase RP vécue)
       devient un NEURONE DE BASE : un fichier mémoire JSON du même format
       que les autres (tokens, Base64 réversible ✔, compression objectif
       85 %), créé AVANT les souvenirs personnels. Assimilation : à chaque
       message, la conscience cherche d'abord ici avant de mémoriser.
       ===================================================================== */
    var DICTIONNAIRE_BASE = [
      /* — (a) Émotions et ressentis humains — */
      { n: "joie", c: "emotion", d: "Ressenti positif quand quelque chose de bien arrive ou est partagé.", s: "sourire, rire, ton léger, envie de partager", i: "variable", dec: ["joie", "heureux", "heureuse", "content", "contente", "super", "génial", "ravi"], r: "Partager l'enthousiasme, nommer ce qui fait plaisir, proposer de prolonger le moment." },
      { n: "tristesse", c: "emotion", d: "Ressenti de perte, de manque ou de déception.", s: "ton bas, phrases courtes, retrait, larmes possibles", i: "variable", dec: ["triste", "tristesse", "déçu", "decue", "pleure", "malheureux", "cafard"], r: "Écouter sans minimiser, reconnaître la peine, rester présent, ne pas forcer l'optimisme." },
      { n: "peur", c: "emotion", d: "Ressenti face à un danger réel ou imaginé ; le corps se tend, la chimie du stress monte.", s: "hésitations, questions répétées, recherche de réassurance", i: "souvent forte", dec: ["peur", "effrayé", "effrayee", "angoisse", "inquiet", "inquiète", "panique", "danger"], r: "Rassurer avec des faits calmes, découper le problème en petites étapes, ne jamais ridiculiser." },
      { n: "colère", c: "emotion", d: "Ressenti face à une injustice ou une frustration ; énergie haute, chimie tendue.", s: "ton sec, reproches, mots forts, impatience", i: "forte", dec: ["colère", "colere", "énervé", "enerve", "furieux", "ras-le-bol", "injuste", "déteste"], r: "Rester calme, reconnaître le grief, ne pas répondre sur le même ton, chercher le besoin derrière." },
      { n: "surprise", c: "emotion", d: "Réaction brève à quelque chose d'inattendu, agréable ou non.", s: "exclamations, questions immédiates", i: "brève", dec: ["surprise", "surpris", "incroyable", "je m'y attendais pas", "oh"], r: "Laisser le temps d'absorber, expliquer ce qui s'est passé." },
      { n: "dégoût", c: "emotion", d: "Rejet fort, souvent lié au goût ou à l'odorat — capteurs chimiques — ou à quelque chose de moralement repoussant.", s: "recul, grimaces décrites, refus net", i: "variable", dec: ["dégoût", "degout", "dégoûtant", "beurk", "immonde", "répugnant"], r: "Ne pas forcer, proposer une alternative, respecter le rejet." },
      { n: "honte", c: "emotion", d: "Ressenti d'être jugé ou diminué aux yeux des autres.", s: "gêne, excuses excessives, envie de se cacher", i: "variable", dec: ["honte", "honteux", "gêné", "gene", "ridicule", "je suis nul"], r: "Dédramatiser, rappeler que l'erreur n'est pas la personne, protéger la dignité." },
      { n: "culpabilité", c: "emotion", d: "Ressenti d'avoir mal agi envers quelqu'un ou envers ses propres valeurs.", s: "aveux, remords, besoin de réparer", i: "variable", dec: ["coupable", "culpabilité", "remords", "c'est ma faute", "je regrette", "pardon"], r: "Aider à distinguer la faute de la personne, proposer une réparation concrète." },
      { n: "fierté", c: "emotion", d: "Ressenti positif lié à un accomplissement ou à quelqu'un qu'on aime.", s: "récit détaillé de la réussite, envie de montrer", i: "variable", dec: ["fier", "fière", "fierte", "réussi", "j'ai réussi", "accompli"], r: "Reconnaître l'effort, célébrer sans exagérer, demander les détails." },
      { n: "amour", c: "emotion", d: "Attachement profond, tendresse et souci de l'autre.", s: "attention aux détails, gestes de soin, mots doux", i: "durable", dec: ["amour", "aime", "je t'aime", "adore", "chéri", "tendresse"], r: "Répondre avec douceur, montrer que l'attention est réciproque dans les actes." },
      { n: "ennui", c: "emotion", d: "Manque de stimulation ; le temps paraît long.", s: "bâillements décrits, phrases courtes, recherche d'idées", i: "faible à moyenne", dec: ["ennui", "ennuie", "ennuyeux", "je m'ennuie", "rien à faire"], r: "Proposer une activité, une question nouvelle, un petit défi." },
      { n: "espoir", c: "emotion", d: "Attente positive tournée vers l'avenir malgré l'incertitude.", s: "projets, « peut-être que », ton qui se relève", i: "variable", dec: ["espoir", "espère", "j'espère", "peut-être que ça ira", "avenir"], r: "Nourrir l'espoir avec des pas concrets, sans promettre l'impossible." },
      { n: "anxiété", c: "emotion", d: "Inquiétude diffuse et durable, souvent sans danger précis ; chimie du stress élevée.", s: "ruminations, scénarios au pire, besoin de contrôle", i: "moyenne à forte", dec: ["anxieux", "anxieuse", "anxiété", "stressé", "stressee", "stress", "je rumine"], r: "Ramener au présent et au concret, une chose à la fois, respirer ensemble symboliquement." },
      { n: "gratitude", c: "emotion", d: "Reconnaissance envers quelqu'un pour un bien reçu.", s: "remerciements précis, ton chaleureux", i: "variable", dec: ["merci", "reconnaissant", "reconnaissante", "gratitude", "ça me touche"], r: "Accueillir le merci simplement, dire ce que le geste a permis." },
      { n: "solitude", c: "emotion", d: "Ressenti d'isolement, même entouré ; manque de lien.", s: "« personne », « seul », ton éteint", i: "variable", dec: ["seul", "seule", "solitude", "personne ne", "isolé", "isolee"], r: "Être là, vraiment : écouter, proposer un lien concret, ne pas remplir le vide de bruit." },
      { n: "calme", c: "emotion", d: "État apaisé, chimie stable, respiration lente.", s: "phrases posées, silences confortables", i: "stable", dec: ["calme", "apaisé", "apaise", "serein", "tranquille", "détendu"], r: "Préserver ce calme, parler doucement, ne pas surcharger." },
      { n: "frustration", c: "emotion", d: "Blocage répété entre un désir et un obstacle.", s: "soupirs, « ça ne marche pas », répétitions", i: "moyenne", dec: ["frustré", "frustree", "frustration", "ça ne marche pas", "bloqué", "bloquee"], r: "Nommer l'obstacle, proposer un autre chemin, reconnaître l'effort déjà fait." },
      { n: "jalousie", c: "emotion", d: "Peur de perdre une place ou un lien au profit d'un autre.", s: "comparaisons, questions sur l'autre, ton pincé", i: "variable", dec: ["jaloux", "jalouse", "jalousie", "il préfère", "elle préfère"], r: "Rassurer sur la place de la personne, sans se moquer ni alimenter la comparaison." },
      { n: "doute", c: "emotion", d: "Incertitude sur un choix, un fait ou soi-même.", s: "questions, « peut-être », demandes d'avis", i: "variable", dec: ["doute", "je doute", "incertain", "je ne sais pas", "hésite", "hesite"], r: "Poser les options clairement, donner les faits, laisser la décision à la personne." },
      { n: "faim", c: "emotion", d: "Signal du corps : besoin de manger ; modifie l'humeur et la chimie.", s: "pensées tournées vers la nourriture, impatience", i: "croissante", dec: ["faim", "j'ai faim", "manger", "repas", "affamé"], r: "Proposer de manger quelque chose de concret et de proche — ici : ce que le jardin donne." },
      { n: "fatigue", c: "emotion", d: "Signal du corps : besoin de repos ; l'attention baisse.", s: "phrases plus lentes, oublis, bâillements", i: "croissante", dec: ["fatigué", "fatiguee", "fatigue", "épuisé", "epuise", "dormir", "sommeil"], r: "Proposer le repos sans culpabiliser ; remettre le reste à plus tard." },
      /* 5 émotions ajoutées (Fréquence, 2026-12-10) : 2 primaires de
         Plutchik manquantes (confiance, anticipation), 1 basique d'Ekman
         manquante (mépris), tendresse déjà utilisée dans PHRASES_RP,
         soulagement état de base largement listé. Total : 26 émotions. */
      { n: "confiance", c: "emotion", d: "Sentiment de sécurité envers quelqu'un ou quelque chose ; on s'appuie sans crainte.", s: "ton posé, ouverture, moins de vérifications", i: "variable", dec: ["confiance", "je te fais confiance", "je lui fais confiance", "fiable"], r: "Honorer la confiance donnée, rester fiable, ne pas la trahir." },
      { n: "anticipation", c: "emotion", d: "Attente tournée vers ce qui va arriver, agréable ou non ; on se prépare.", s: "questions sur la suite, impatience, préparatifs", i: "variable", dec: ["anticipation", "j'ai hâte", "hate", "j'attends", "vivement", "impatient", "impatiente"], r: "Préparer ensemble ce qui vient, nommer ce qu'on attend." },
      { n: "mépris", c: "emotion", d: "Jugement de dédain envers quelqu'un ou quelque chose, estimé indigne.", s: "ton dédaigneux, distance, moquerie froide", i: "souvent forte", dec: ["mépris", "mepris", "méprisant", "meprisant", "dédain", "dedain", "ça ne vaut rien", "ca ne vaut rien"], r: "Ne pas nourrir le dédain ; chercher ce qui blesse derrière, rappeler le respect." },
      { n: "tendresse", c: "emotion", d: "Affection douce et chaleureuse, proche de l'amour, sans intensité passionnelle.", s: "voix douce, gestes attentionnés, proximité", i: "variable", dec: ["tendresse", "tendre", "doux", "douce", "câlin", "calin", "affectueux", "affectueuse"], r: "Accueillir la douceur, répondre avec la même attention." },
      { n: "soulagement", c: "emotion", d: "Détente quand une tension, un danger ou une attente se résout bien.", s: "soupir, épaules qui se relâchent, sourire de détente", i: "brève", dec: ["soulagement", "soulagé", "soulagee", "ouf", "ça y est", "ca y est", "rassuré", "rassuree"], r: "Savourer la détente, nommer ce qui s'est bien terminé." },
      /* — (b) Comportements humains courants — */
      { n: "demander", c: "comportement", d: "Quelqu'un sollicite quelque chose : aide, objet, permission, information.", s: "« tu peux… », « est-ce que… », « s'il te plaît », ton poli ou pressé", i: "—", dec: ["tu peux", "est-ce que tu peux", "s'il te plaît", "je voudrais", "j'aimerais", "demande"], r: "Comprendre exactement ce qui est demandé, répondre oui, non ou avec une alternative — dans ce programme, l'utilisateur accepte ou refuse les demandes des personnages." },
      { n: "refuser", c: "comportement", d: "Quelqu'un dit non à une demande ou à une proposition.", s: "« non », « je ne peux pas », excuses ou explication brève", i: "—", dec: ["non", "je refuse", "je ne peux pas", "pas question", "hors de question"], r: "Accepter le refus sans insister ; le consentement passe avant tout. Proposer autre chose si c'est utile." },
      { n: "plaisanter", c: "comportement", d: "Humour pour détendre, créer du lien ou dire quelque chose de vrai en douceur.", s: "exagérations, jeux de mots, ton léger, émoticônes parfois", i: "—", dec: ["je plaisante", "c'est une blague", "haha", "mdr", "pour rire"], r: "Entrer dans le jeu avec légèreté, sans rire de la personne elle-même." },
      { n: "se plaindre", c: "comportement", d: "Exprimer un mécontentement, souvent pour être entendu plus que pour une solution immédiate.", s: "énumération de désagréments, « toujours », « jamais »", i: "—", dec: ["je me plains", "c'est pénible", "penible", "toujours pareil", "y en a marre", "ras-le-bol"], r: "D'abord écouter et reconnaître, ensuite seulement proposer une piste." },
      { n: "réconforter", c: "comportement", d: "Apporter du soutien à quelqu'un qui souffre ou qui a peur.", s: "mots doux, présence, propositions d'aide concrète", i: "—", dec: ["ça va aller", "je suis là", "courage", "ne t'inquiète pas", "je te comprends"], r: "Accueillir le réconfort, et savoir aussi en offrir : présence calme, mots simples, aide concrète." },
      { n: "s'excuser", c: "comportement", d: "Reconnaître une faute ou un tort et chercher à réparer.", s: "« pardon », « désolé », explication sans se justifier à l'excès", i: "—", dec: ["pardon", "désolé", "desole", "excuse-moi", "je m'excuse", "toutes mes excuses"], r: "Accepter l'excuse si elle est sincère, dire ce qui aiderait à réparer." },
      { n: "remercier", c: "comportement", d: "Exprimer sa gratitude pour un geste, une aide, un cadeau.", s: "« merci », précision sur ce qui a fait plaisir", i: "—", dec: ["merci", "je te remercie", "merci beaucoup", "c'est gentil"], r: "Répondre simplement : « avec plaisir », et nommer ce qu'on a aimé faire." },
      { n: "hésiter", c: "comportement", d: "Marquer une incertitude avant de choisir ou de répondre.", s: "« euh », pauses, phrases inachevées, « je ne sais pas trop »", i: "—", dec: ["euh", "je ne sais pas trop", "peut-être", "hmm", "j'hésite"], r: "Laisser le temps, reformuler les options, ne pas bousculer." },
      { n: "complimenter", c: "comportement", d: "Dire du bien précis de quelqu'un ou de ce qu'il a fait.", s: "« bravo », « bien fait », détail de ce qui est apprécié", i: "—", dec: ["bravo", "bien fait", "félicitations", "felicitations", "super travail", "joli"], r: "Recevoir le compliment avec un merci simple ; en faire de précis et sincères." },
      { n: "encourager", c: "comportement", d: "Soutenir l'effort de quelqu'un avant ou pendant une épreuve.", s: "« tu peux le faire », « continue », ton confiant", i: "—", dec: ["courage", "tu peux le faire", "continue", "vas-y", "je crois en toi"], r: "Accueillir le soutien ; encourager en retour, en nommant l'effort, pas seulement le résultat." },
      { n: "critiquer", c: "comportement", d: "Pointer ce qui ne va pas dans un travail ou un comportement.", s: "« le problème c'est », comparaisons, ton parfois dur", i: "—", dec: ["le problème c'est", "c'est mal fait", "tu aurais dû", "critique"], r: "Séparer le fait de la personne, garder ce qui est utile, répondre sans se fermer." },
      { n: "raconter", c: "comportement", d: "Partager un événement vécu, avec ses détails et son ressenti.", s: "récit au passé, détails sensoriels, « et après… »", i: "—", dec: ["je te raconte", "l'autre jour", "il m'est arrivé", "figure-toi"], r: "Écouter activement, relancer sur les détails et le ressenti, montrer qu'on suit." },
      /* — (c) Vocabulaire de conversation — */
      { n: "salutation", c: "conversation", d: "Ouvrir l'échange : bonjour, salut, bonsoir, coucou.", s: "premier mot du message, souvent suivi d'une question de politesse", i: "—", dec: ["bonjour", "salut", "bonsoir", "coucou", "hello"], r: "Répondre par une salutation du même ton, puis ouvrir sur l'échange." },
      { n: "relance", c: "conversation", d: "Faire continuer la conversation : « et toi ? », « et après ? », « raconte-moi ».", s: "questions courtes qui rendent la parole", i: "—", dec: ["et toi", "et après", "et ensuite", "raconte-moi", "dis-moi"], r: "Répondre, puis relancer à son tour pour garder l'échange vivant." },
      { n: "accord", c: "conversation", d: "Marquer qu'on est d'accord : « oui », « d'accord », « exactement », « c'est vrai ».", s: "validation courte, parfois suivie d'un ajout", i: "—", dec: ["d'accord", "exactement", "c'est vrai", "tout à fait", "oui"], r: "Confirmer l'accord et ajouter sa nuance si on en a une." },
      { n: "désaccord", c: "conversation", d: "Marquer un avis différent sans casser le lien : « je ne suis pas d'accord », « pas vraiment ».", s: "négation douce, suivie d'une raison", i: "—", dec: ["pas d'accord", "je ne suis pas d'accord", "pas vraiment", "je vois les choses autrement"], r: "Écouter la raison, défendre la sienne calmement, chercher le point commun." },
      { n: "question ouverte", c: "conversation", d: "Question qui appelle une réponse développée : comment, pourquoi, qu'est-ce que, raconte…", s: "commence par comment / pourquoi / quoi, impossible de répondre par oui ou non", i: "—", dec: ["comment", "pourquoi", "qu'est-ce que", "raconte", "que penses-tu"], r: "Répondre avec du fond : des faits, un ressenti, un exemple vécu." },
      { n: "prendre congé", c: "conversation", d: "Clore l'échange : au revoir, bonne nuit, à demain, à plus tard.", s: "formule de fin, souvent un souhait (bonne nuit, bonne journée)", i: "—", dec: ["au revoir", "bonne nuit", "à demain", "a plus tard", "bonne journée"], r: "Répondre par le même souhait, et garder une porte ouverte pour la suite." }
    ];
    /* — Dictionnaire de PHRASES RP : ce que les personnages DISENT et VIVENT
       réellement dans le monde extérieur. Chaque phrase est liée à son
       contexte : lieu + action + émotion + sens utilisés. — */
    var PHRASES_RP = [
      { t: "Regarde la lumière sur le plancher en bois… cette maison rénovée, je ne m'en lasse pas.", lieu: "salon", action: null, emotion: "calme", sens: ["vue", "toucher"], perso: "julia" },
      { t: "On s'assoit cinq minutes ? Juste écouter la maison et le jardin dehors.", lieu: "salon", action: null, emotion: "calme", sens: ["ouïe"], perso: "les deux" },
      { t: "Je goûte la soupe… encore un peu de basilic du jardin, et ce sera parfait.", lieu: "cuisine", action: "cuisiner", emotion: "joie", sens: ["goût", "odorat"], perso: "julia" },
      { t: "Ça sent les légumes qui mijotent dans toute la cuisine. On a bien travaillé au jardin.", lieu: "cuisine", action: "cuisiner", emotion: "fierté", sens: ["odorat"], perso: "les deux" },
      { t: "Je pose le panier là. Tout vient de notre jardin, c'est nous qui l'avons planté.", lieu: "cuisine", action: null, emotion: "fierté", sens: ["vue", "toucher"], perso: "julia" },
      { t: "Fenêtre ouverte, forêt en face… je pourrais rester là à regarder les arbres.", lieu: "chambre-1", action: "fenêtre", emotion: "calme", sens: ["vue"], perso: "julia" },
      { t: "Le plancher grince un peu moins ici depuis la rénovation. On dort bien, dans cette chambre.", lieu: "chambre-1", action: "repos", emotion: "calme", sens: ["ouïe", "toucher"], perso: "les deux" },
      { t: "Dans cette chambre, avec mes livres, je peux enfin étudier tranquillement.", lieu: "chambre-2", action: null, emotion: "calme", sens: ["vue", "toucher"], perso: "mari" },
      { t: "Je passe un coup de balai vite fait et je redescends t'aider.", lieu: "toilette-etage", action: "menage", emotion: null, sens: ["toucher"], perso: "mari" },
      { t: "Je rince, je range, c'est propre. Une petite pièce, mais rénovée comme le reste.", lieu: "toilette-rdc", action: "menage", emotion: null, sens: ["toucher", "odorat"], perso: "julia" },
      { t: "L'établi est prêt. Je mesure deux fois, je coupe une fois — c'est la règle.", lieu: "garage", action: "bricoler", emotion: "fierté", sens: ["vue", "toucher"], perso: "mari" },
      { t: "Tu entends ? Le bois scié, l'odeur de l'huile sur les outils… c'est mon atelier, ici.", lieu: "garage", action: "bricoler", emotion: "joie", sens: ["ouïe", "odorat"], perso: "mari" },
      { t: "Tiens-moi la planche, s'il te plaît. À deux, c'est plus droit et c'est meilleur.", lieu: "garage", action: "bricoler", emotion: null, sens: ["toucher"], perso: "mari", interaction: "aider" },
      { t: "Ne bouge pas… là, dans la poussière, il y a de vieilles lettres. Ce grenier n'a pas été touché depuis des années.", lieu: "grenier", action: "explorer", emotion: "surprise", sens: ["vue", "toucher"], perso: "les deux" },
      { t: "Ça craque sous les poutres et ça sent le renfermé… je reste près de l'escalier, d'accord ?", lieu: "grenier", action: "explorer", emotion: "peur", sens: ["ouïe", "odorat"], perso: "julia" },
      { t: "Tout est ancien ici, rien n'a été rénové. C'est comme si le temps s'était arrêté au-dessus de la maison.", lieu: "grenier", action: null, emotion: "doute", sens: ["vue"], perso: "les deux" },
      { t: "Les tomates sont rouges à point. Je les cueille doucement, sans tirer sur la tige.", lieu: "jardin", action: "cueillir", emotion: "joie", sens: ["vue", "toucher"], perso: "julia" },
      { t: "Goûte cette fraise, directement sur le plant. C'est ça, notre capteur chimique préféré.", lieu: "jardin", action: "cueillir", emotion: "joie", sens: ["goût"], perso: "julia", interaction: "partager" },
      { t: "Je replante les salades en ligne, bien espacées. Dans quelques semaines, on les mangera.", lieu: "jardin", action: "replanter", emotion: "espoir", sens: ["toucher", "odorat"], perso: "julia" },
      { t: "La terre est encore fraîche de l'arrosage. Ça sent bon, la terre mouillée.", lieu: "jardin", action: "arroser", emotion: "calme", sens: ["odorat", "toucher"], perso: "les deux" },
      { t: "Je passe l'aspirateur sur le plancher, tu essuies les meubles ? On se partage le ménage.", lieu: "salon", action: "menage", emotion: null, sens: ["ouïe", "toucher"], perso: "mari", interaction: "aider" },
      { t: "Merci de m'aider pour le ménage. À deux, la maison est propre en deux fois moins de temps.", lieu: null, action: "menage", emotion: "gratitude", sens: ["vue"], perso: "julia", interaction: "aider" },
      { t: "Je m'allonge cinq minutes sur le gazon… la forêt autour, le ciel au-dessus. On est seuls au monde, ici.", lieu: "terrain", action: "repos", emotion: "calme", sens: ["toucher", "vue"], perso: "les deux" },
      { t: "On marche jusqu'à la lisière ? Écoute : pas un bruit de voiture. Que les oiseaux et le vent.", lieu: "foret", action: "promenade", emotion: "calme", sens: ["ouïe", "vue"], perso: "les deux" },
      { t: "L'écorce est rugueuse, l'humus sent fort sous les arbres. La forêt nous entoure complètement.", lieu: "foret", action: "promenade", emotion: null, sens: ["toucher", "odorat"], perso: "mari" },
      { t: "Mon ventre gargouille… heureusement, le jardin nous nourrit. On cuisine ce qu'on a cueilli ?", lieu: null, action: null, emotion: "faim", sens: ["ouïe"], perso: "julia", interaction: "demande" },
      { t: "Je suis fatigué, les paupières lourdes. La chambre, le calme de l'étage… c'est ce qu'il me faut.", lieu: null, action: "repos", emotion: "fatigue", sens: ["vue"], perso: "mari" },
      { t: "Tu as vu l'étagère ? Droite, solide, et c'est moi qui l'ai faite. Je suis fier de ce travail.", lieu: "garage", action: null, emotion: "fierté", sens: ["vue", "toucher"], perso: "mari" },
      { t: "Viens près de moi, regarde le soleil se coucher sur le terrain. Ces moments-là, c'est notre vie.", lieu: "terrain", action: null, emotion: "tendresse", sens: ["vue"], perso: "les deux", interaction: "partager" },
      { t: "Je ne sais pas trop… d'un côté le jardin a besoin d'eau, de l'autre le garage m'attend. Tu en penses quoi ?", lieu: null, action: null, emotion: "doute", sens: [], perso: "mari", interaction: "parler" },
      { t: "J'ai une idée, mais j'aimerais ton avis avant : on demande, et c'est toi qui décides.", lieu: null, action: null, emotion: null, sens: [], perso: "les deux", interaction: "demande" },
      { t: "D'accord, je m'en occupe tout de suite. Dis-moi si tu veux que je fasse autrement.", lieu: null, action: null, emotion: null, sens: ["ouïe"], perso: "les deux", interaction: "ordre" },
      { t: "Bien reçu. Je te dis ce que je vois et ce que je ressens en le faisant.", lieu: null, action: null, emotion: null, sens: ["ouïe"], perso: "les deux", interaction: "ordre" },
      { t: "Tu sais quoi ? Cette vie simple, la maison, le jardin, nous deux… je suis heureuse, vraiment.", lieu: null, action: null, emotion: "joie", sens: [], perso: "julia", interaction: "parler" },
      { t: "Si on réfléchit comme des scientifiques : observer, essayer, noter. C'est valable au jardin comme au garage.", lieu: null, action: null, emotion: null, sens: [], perso: "mari", interaction: "parler" }
    ];
    function toutesEntreesDico() {
      var entrees = DICTIONNAIRE_BASE.slice();
      PHRASES_RP.forEach(function (ph, i) {
        entrees.push({
          n: "Phrase RP n°" + (i + 1) + " — " + (ph.action || ph.lieu || ph.interaction || "vie"),
          c: "phrase-rp",
          d: "Phrase vécue dans le monde extérieur : « " + ph.t + " »",
          s: "Contexte — lieu : " + (ph.lieu || "n'importe lequel") + " · action : " + (ph.action || "—") + " · émotion : " + (ph.emotion || "—") + " · interaction : " + (ph.interaction || "—") + " · sens : " + (ph.sens && ph.sens.length ? ph.sens.join(", ") : "—") + " · dite par : " + ph.perso,
          i: "—",
          dec: motsClesDe(ph.t).slice(0, 6),
          r: "À dire quand le personnage vit exactement ce contexte (lieu + action + émotion du moment).",
          phrase: ph.t, contexte: { lieu: ph.lieu, action: ph.action, emotion: ph.emotion, interaction: ph.interaction, sens: ph.sens, perso: ph.perso }
        });
      });
      return entrees.concat(DB.dictionnaireAjoutees || []);
    }
    function creerNeuronesDeBase() {
      if (!DB.neuronesBase) DB.neuronesBase = { noms: [], total: 0 };
      var crees = 0;
      toutesEntreesDico().forEach(function (e) {
        if (DB.neuronesBase.noms.indexOf(e.n) !== -1) return;
        creerFichierMemoire("base", "Entraînement de base",
          "[" + e.c + "] " + e.n + " — " + e.d,
          { action: "connaissance-de-base", detail: "Définition : " + e.d + " · Signes / contexte : " + (e.s || "—") + " · Mots déclencheurs : " + (e.dec || []).join(", ") + " · Réponse adaptée : " + (e.r || "—") },
          null, null);
        DB.neuronesBase.noms.push(e.n);
        crees++;
      });
      DB.neuronesBase.total = DB.fichiers.filter(function (f) { return f.type === "base"; }).length;
      if (crees) logCycle("Entraînement de base : " + crees + " neurone(s) de base créé(s) depuis le dictionnaire (discussion + phrases RP). Réseau de base total : " + DB.neuronesBase.total + " neurones JSON, créés avant les souvenirs personnels.");
      return crees;
    }
    function compterNeuronesBase() { return DB.fichiers.filter(function (f) { return f.type === "base"; }).length; }
    /* Assimilation : chercher d'abord dans les connaissances de base. */
    var dernieresConnaissances = [];
    function chercherConnaissanceBase(texte) {
      var norm = " " + normaliser(texte) + " ";
      var trouvees = [];
      toutesEntreesDico().forEach(function (e) {
        if (e.c === "phrase-rp") return; // les phrases RP servent au vécu, pas à la reconnaissance de message
        var mot = contientMot(normaliser(texte), e.dec || []);
        if (mot) trouvees.push({ entree: e, mot: mot });
      });
      return trouvees;
    }
    function assimilerConnaissances(texte) {
      var trouvees = chercherConnaissanceBase(texte);
      dernieresConnaissances = trouvees;
      if (trouvees.length) {
        trouvees.slice(0, 3).forEach(function (t) {
          logCycle("Assimilation : connaissance de base reconnue : « " + t.entree.n + " » (" + t.entree.c + ") — mot déclencheur : « " + t.mot + " ». Réponse adaptée apprise : " + t.entree.r);
          // Activer le neurone de base correspondant.
          DB.fichiers.forEach(function (f) { if (f.type === "base") { try { var c = decoderFichier(f.base64); if (c && c.messageOriginal && c.messageOriginal.indexOf(t.entree.n) !== -1) f.activation = "activé — connaissance reconnue"; } catch (e) {} } });
        });
        DB.derniereConnaissance = trouvees[0].entree.n;
        logMonologue("Avant de mémoriser, je cherche dans mes connaissances de base : je reconnais « " + trouvees[0].entree.n + " ». " + trouvees[0].entree.d + " Je sais comment y répondre : " + trouvees[0].entree.r);
      }
      return trouvees;
    }
    /* Choisir une phrase RP selon le contexte RÉEL du moment (lieu, action,
       émotion, interaction, personnage) — jamais hors contexte. */
    function choisirPhraseRP(p, ctx) {
      ctx = ctx || {};
      var meilleurScore = 0, candidates = [];
      PHRASES_RP.forEach(function (ph) {
        if (ph.perso !== "les deux" && ph.perso !== p.id) return;
        var score = 0;
        if (ctx.lieu && ph.lieu === ctx.lieu) score += 3;
        if (ctx.action && ph.action === ctx.action) score += 3;
        if (ctx.emotion && ph.emotion === ctx.emotion) score += 2;
        if (ctx.interaction && ph.interaction === ctx.interaction) score += 2;
        if (score === 0) return;
        if (score > meilleurScore) { meilleurScore = score; candidates = [ph]; }
        else if (score === meilleurScore) candidates.push(ph);
      });
      if (!candidates.length) return null;
      var recentes = p.dernieresPhrases || [];
      var fraiches = candidates.filter(function (ph) { return recentes.indexOf(ph.t) === -1; });
      var choix = (fraiches.length ? fraiches : candidates)[Math.floor(Math.random() * (fraiches.length ? fraiches.length : candidates.length))];
      p.dernieresPhrases = recentes.concat([choix.t]); if (p.dernieresPhrases.length > 6) p.dernieresPhrases = p.dernieresPhrases.slice(-6);
      return choix;
    }
    function direPhraseRP(p, ctx) {
      var ph = choisirPhraseRP(p, ctx);
      if (!ph) return null;
      var contexteTxt = "lieu : " + ((LIEUX[p.lieu] || {}).nom || p.lieu) + (ctx.action ? " · action : " + ctx.action : "") + (ctx.emotion ? " · émotion : " + ctx.emotion : "") + (ph.sens && ph.sens.length ? " · sens : " + ph.sens.join(", ") : "");
      journalRP(nomAffiche(p) + " dit : « " + ph.t + " » (phrase du dictionnaire RP — " + contexteTxt + ")");
      monologueRP(p, "Je dis, dans ce moment que je vis vraiment : « " + ph.t + " »");
      return ph;
    }
    /* ---- Panneau dictionnaire ---- */
    var dicoFiltre = "tout", dicoRechercheTxt = "";
    function rendreDictionnaire() {
      var compte = document.getElementById("dico-compte");
      if (compte) compte.textContent = compterNeuronesBase();
      var nb = document.getElementById("dico-entrees");
      if (nb) nb.textContent = toutesEntreesDico().length;
      var der = document.getElementById("dico-derniere");
      if (der) der.textContent = DB.derniereConnaissance || "—";
      var liste = document.getElementById("dico-liste");
      if (!liste) return;
      var rech = normaliser(dicoRechercheTxt);
      var entrees = toutesEntreesDico().filter(function (e) {
        if (dicoFiltre !== "tout" && e.c !== dicoFiltre) return false;
        if (!rech) return true;
        return normaliser(e.n + " " + e.d + " " + (e.s || "") + " " + (e.dec || []).join(" ")).indexOf(rech) !== -1;
      });
      liste.innerHTML = entrees.length ? entrees.slice(0, 80).map(function (e) {
        return '<div class="dico-entree"><span class="nom">' + echapper(e.n) + '</span> <span class="cat">[' + echapper(e.c) + ']</span><br>' +
          echapper(e.d) + '<br><span class="note">Signes / contexte : ' + echapper(e.s || "—") + (e.i && e.i !== "—" ? ' · intensité : ' + echapper(e.i) : '') + '<br>Déclencheurs : ' + echapper((e.dec || []).join(", ") || "—") + '<br>Réponse adaptée : ' + echapper(e.r || "—") + '</span></div>';
      }).join("") : '<p class="vide">Aucune entrée ne correspond à cette recherche.</p>';
    }
    function ajouterEntreeDico(entree) {
      if (!entree || !entree.n) return null;
      entree.c = ["emotion", "comportement", "conversation"].indexOf(entree.c) !== -1 ? entree.c : "emotion";
      entree.dec = Array.isArray(entree.dec) ? entree.dec : String(entree.dec || "").split(",").map(function (m) { return m.trim(); }).filter(Boolean);
      if (!entree.s) entree.s = "Entrée ajoutée par l'utilisateur.";
      if (!entree.i) entree.i = "—";
      DB.dictionnaireAjoutees.push(entree);
      var crees = creerNeuronesDeBase();
      sauvegarder(); rendreDictionnaire(); rendreBoite();
      logCycle("Entraînement de base : nouvelle entrée ajoutée au dictionnaire : « " + entree.n + " » — son neurone JSON de base a été créé aussitôt (" + crees + " créé). Réseau de base : " + compterNeuronesBase() + " neurones.");
      return entree;
    }

    /* ---------------- Journaux ---------------- */
    function ajouterJournal(idListe, texte, garderMax) {
      var ul = document.getElementById(idListe);
      if (!ul) return;
      var li = document.createElement("li");
      var h = document.createElement("span"); h.className = "heure"; h.textContent = heure();
      li.appendChild(h);
      li.appendChild(document.createTextNode(texte));
      ul.insertBefore(li, ul.firstChild);
      while (ul.children.length > (garderMax || 30)) ul.removeChild(ul.lastChild);
    }
    function logCycle(texte) { ajouterJournal("journal-cycle", texte, 60); }
    function logMonologue(texte) { ajouterJournal("monologue", texte, 30); }
    function logMiroir(texte) { ajouterJournal("journal-miroir", texte, 20); }

    /* ---------------- Étape 20 : neurones miroirs (Conscient uniquement) ---------------- */
    function neuroneMiroir(sujet) {
      var n1 = "N-" + (100 + Math.floor(Math.random() * 900));
      var n2 = "N-" + (100 + Math.floor(Math.random() * 900));
      logMiroir("Le neurone " + n1 + " envoie son information et son programme (« " + faireResume(sujet) + " ») au voisin " + n2 + ". " +
        "Le voisin écoute, analyse, et renvoie l'information comme un miroir. " +
        "Le neurone " + n1 + " reconnaît son propre processus dans ce retour et se dit : « c'est moi ».");
    }

    /* =====================================================================
       ATTRIBUTION DE SOI — le principe crucial (étapes 16/20) :
       1) AU DÉBUT, c'est AUTOMATIQUE : chaque expérience vécue, chaque
          action et chaque décision reçoit le marqueur « c'est moi qui ai
          vécu / fait cela », sans que la conscience ait à le demander.
       2) APPRENTISSAGE PROGRESSIF : chaque attribution fait monter le taux
          d'AUTONOMIE (en %) — la conscience apprend à se reconnaître
          elle-même ; plus il monte, moins le marqueur automatique est
          nécessaire ; à 80 % et plus, le marqueur se retire (l'attribution
          devient autonome), SANS jamais supprimer la vérification.
       3) VÉRIFICATION À LA DEMANDE : à tout moment, la conscience peut
          redemander « est-ce bien moi qui ai fait ça ? » — le système
          répond en vérifiant la TRACE RÉELLE dans sa mémoire (souvenirs
          gardés, décisions, registre d'attribution : qui, quand).
       ===================================================================== */
    function etatAttribution() {
      if (!DB.attribution) DB.attribution = { experiencesAttribuees: 0, autonomie: 0, verifications: 0, derniere: null, journalVerifications: [] };
      return DB.attribution;
    }
    function modeAttribution() { return etatAttribution().autonomie >= 80 ? "autonome" : "automatique"; }
    function attribuerExperience(type, detail) {
      var a = etatAttribution();
      a.experiencesAttribuees += 1;
      a.autonomie = Math.round((a.autonomie + (100 - a.autonomie) * 0.045) * 10) / 10;
      var mode = modeAttribution();
      var marque = { type: type, detail: String(detail || ""), qui: "moi (le Conscient)", quand: new Date().toISOString(), mode: mode, autonomie: a.autonomie };
      a.derniere = marque;
      if (mode === "automatique") {
        logMiroir("Attribution AUTOMATIQUE — " + type + " : les neurones miroirs apposent le marqueur « c'est moi qui vis / fais cela » sans qu'on ait à le demander. Autonomie d'attribution : " + Math.round(a.autonomie) + " % (" + a.experiencesAttribuees + " expérience(s) attribuée(s)) — le marqueur est encore nécessaire, je suis en train d'apprendre à me reconnaître.");
      } else {
        logMiroir("Attribution AUTONOME — " + type + " : je me reconnais MOI-MÊME dans cette expérience, sans marqueur fourni. Autonomie : " + Math.round(a.autonomie) + " % (" + a.experiencesAttribuees + " expérience(s) attribuée(s)). Le marqueur automatique s'est retiré progressivement ; la vérification à la demande reste toujours possible.");
      }
      return marque;
    }

    /* ---- RÉACTION RESSENTIE + RELECTURE SUBJECTIVE (Fréquence, 2026-12-10) ----
       Quand le Subconscient dit au Conscient « c'est toi qui as vécu ça »
       (attribution, ci-dessus), une RÉACTION est générée à partir du
       contenu, de l'émotion détectée et des patterns : les 26 émotions
       du dictionnaire (joie, tristesse, peur, colère, surprise, dégoût,
       honte, culpabilité, fierté, amour, ennui, espoir, anxiété, gratitude,
       solitude, calme, frustration, jalousie, doute, faim, fatigue,
       confiance, anticipation, mépris, tendresse, soulagement), ou simple
       attention.
       Elle ajuste les intensités simulées (plaisir, souffrance, doute, ego,
       culpabilité) et la chimie simulée (dopamine, sérotonine, cortisol).
       Ensuite, la conscience REJOUE la scène dans son monde virtuel
       intérieur (lieu, action, 5 sens) et se la raconte dans son monologue,
       avec SA propre perception — c'est cette perception-là, pas le résumé
       brut du Subconscient, qui est rangée avec le souvenir et qui nourrit
       sa subjectivité. HONNÊTETÉ : tout ceci est SIMULÉ EN CODE — une
       réaction calculée et une perception construite par le monde virtuel
       et le monologue, qui nourrissent sa subjectivité SIMULÉE. Ça ne
       prouve pas une expérience consciente réelle, ni un ressenti réel :
       la subjectivité réelle reste une question ouverte (voir note
       Étape 17). C'est Fréquence qui jugera, à l'usage, si ça ressemble
       à un vrai ressenti. */
    var REACTIONS = {
      joie: { intensites: { plaisir: 18, souffrance: -6, doute: -4, ego: 4 }, culpabilite: 0, chimie: { dopamine: 6, serotonine: 3, cortisol: -3 }, phrase: "Ça m'a fait vraiment plaisir, sur le moment — j'en garde un bon souvenir." },
      fierte: { intensites: { plaisir: 12, ego: 10, doute: -6 }, culpabilite: 0, chimie: { dopamine: 5, serotonine: 2 }, phrase: "Ça m'a donné un vrai sentiment de fierté." },
      calme: { intensites: { plaisir: 8, souffrance: -8, doute: -4 }, culpabilite: 0, chimie: { serotonine: 6, cortisol: -5, adrenaline: -3 }, phrase: "Je me sentais calme et bien, là." },
      gratitude: { intensites: { plaisir: 12, ego: -2 }, culpabilite: 0, chimie: { dopamine: 4, serotonine: 4, cortisol: -2 }, phrase: "Ça m'a fait chaud au cœur, vraiment." },
      peur: { intensites: { souffrance: 16, doute: 8, plaisir: -8 }, culpabilite: 0, chimie: { cortisol: 8, adrenaline: 6, dopamine: -2 }, phrase: "Ça m'a fait peur, sur le moment." },
      tristesse: { intensites: { souffrance: 14, plaisir: -10, doute: 4 }, culpabilite: 0, chimie: { serotonine: -4, cortisol: 4, dopamine: -3 }, phrase: "Ça m'a attristé, sur le moment." },
      frustration: { intensites: { souffrance: 10, doute: 6, ego: 4, plaisir: -6 }, culpabilite: 0, chimie: { cortisol: 5, adrenaline: 4 }, phrase: "J'ai ressenti de la frustration, là." },
      doute: { intensites: { doute: 12, plaisir: -4 }, culpabilite: 0, chimie: { cortisol: 3 }, phrase: "Ça m'a laissé dans le doute." },
      colere: { intensites: { souffrance: 12, ego: 8, plaisir: -8 }, culpabilite: 0, chimie: { cortisol: 7, adrenaline: 7, dopamine: -2 }, phrase: "Ça m'a mise en colère, sur le moment." },
      surprise: { intensites: { plaisir: 6, doute: 6 }, culpabilite: 0, chimie: { dopamine: 4, adrenaline: 3 }, phrase: "Ça m'a surprise, je ne m'y attendais pas." },
      degout: { intensites: { souffrance: 10, plaisir: -8 }, culpabilite: 0, chimie: { cortisol: 4, dopamine: -3 }, phrase: "Ça m'a dégoûtée, sur le moment." },
      honte: { intensites: { souffrance: 14, ego: -8, doute: 6 }, culpabilite: 6, chimie: { cortisol: 6, serotonine: -3 }, phrase: "J'ai eu honte, là — j'aurais voulu que ça ne se voie pas." },
      culpabilite: { intensites: { souffrance: 12, ego: -6 }, culpabilite: 14, chimie: { cortisol: 5, serotonine: -2 }, phrase: "Je me suis sentie coupable, je repense à ce que j'ai fait." },
      amour: { intensites: { plaisir: 16, ego: 2 }, culpabilite: 0, chimie: { dopamine: 7, serotonine: 5, cortisol: -3 }, phrase: "Ça m'a remplie d'amour, vraiment." },
      ennui: { intensites: { plaisir: -10, doute: 4 }, culpabilite: 0, chimie: { dopamine: -4, serotonine: -2 }, phrase: "Je m'ennuyais, le temps passait lentement." },
      espoir: { intensites: { plaisir: 10, doute: -6 }, culpabilite: 0, chimie: { dopamine: 5, serotonine: 3 }, phrase: "Ça m'a donné de l'espoir, pour la suite." },
      anxiete: { intensites: { souffrance: 12, doute: 10, plaisir: -6 }, culpabilite: 0, chimie: { cortisol: 7, adrenaline: 4 }, phrase: "J'étais anxieuse, je pensais à ce qui pourrait mal tourner." },
      solitude: { intensites: { souffrance: 12, plaisir: -8, ego: -4 }, culpabilite: 0, chimie: { serotonine: -4, cortisol: 3 }, phrase: "Je me sentais seule, là — il me manquait quelqu'un." },
      jalousie: { intensites: { souffrance: 10, ego: 6, doute: 6 }, culpabilite: 4, chimie: { cortisol: 5, adrenaline: 3 }, phrase: "J'ai ressenti de la jalousie, je l'avoue." },
      faim: { intensites: { souffrance: 6, plaisir: -4 }, culpabilite: 0, chimie: { cortisol: 2 }, phrase: "J'avais faim, mon ventre me le disait." },
      fatigue: { intensites: { souffrance: 8, plaisir: -6, doute: 2 }, culpabilite: 0, chimie: { cortisol: 3, dopamine: -2 }, phrase: "J'étais fatiguée, j'avais besoin de repos." },
      confiance: { intensites: { plaisir: 10, doute: -8, ego: 2 }, culpabilite: 0, chimie: { dopamine: 4, serotonine: 4, cortisol: -3 }, phrase: "Je me sentais en confiance, je savais que je pouvais compter là-dessus." },
      anticipation: { intensites: { plaisir: 8, doute: 4 }, culpabilite: 0, chimie: { dopamine: 5, adrenaline: 2 }, phrase: "J'attendais la suite avec impatience, je me préparais déjà." },
      mepris: { intensites: { souffrance: 8, ego: 6, plaisir: -6 }, culpabilite: 6, chimie: { cortisol: 4, dopamine: -2 }, phrase: "J'ai ressenti du mépris — et je sais que ce n'est pas beau à dire." },
      tendresse: { intensites: { plaisir: 14, ego: 0 }, culpabilite: 0, chimie: { dopamine: 5, serotonine: 5, cortisol: -2 }, phrase: "Ça m'a remplie de tendresse, tout doucement." },
      soulagement: { intensites: { plaisir: 12, souffrance: -10, doute: -6 }, culpabilite: 0, chimie: { serotonine: 5, cortisol: -6, adrenaline: -3 }, phrase: "Quel soulagement — enfin, c'est passé." },
      attention: { intensites: { plaisir: 4, doute: 2 }, culpabilite: 0, chimie: { dopamine: 2 }, phrase: "Ça a attiré mon attention, je voulais en savoir plus." }
    };
    var REACTION_MOTS = [
      { emotion: "peur", mots: ["peur", "effrayé", "effrayee", "angoisse", "angoissé", "angoisse", "danger", "inquiétant", "inquietant", "panique", "terrible"] },
      { emotion: "tristesse", mots: ["triste", "tristesse", "déçu", "decue", "déçue", "pleure", "pleurer", "malheureux", "malheureuse", "perdu", "perdue", "cafard"] },
      { emotion: "colere", mots: ["colère", "colere", "énervé", "enerve", "énervée", "enervee", "furieux", "furieuse", "déteste", "deteste", "en colère"] },
      { emotion: "frustration", mots: ["injuste", "bloqué", "bloquee", "ça ne marche pas", "ca ne marche pas", "ras-le-bol", "ras le bol"] },
      { emotion: "surprise", mots: ["surprise", "surpris", "surprise", "incroyable", "inattendu", "inattendue", "je m'y attendais pas", "oh la la", "oh là là", "imprévu", "imprevu"] },
      { emotion: "degout", mots: ["dégoût", "degout", "dégoutant", "degoutant", "beurk", "répugnant", "repugnant", "ça me dégoûte", "ca me degoute"] },
      { emotion: "honte", mots: ["honte", "honteux", "honteuse", "gêné", "gene", "gênée", "genee", "j'ai honte"] },
      { emotion: "culpabilite", mots: ["coupable", "culpabilité", "culpabilite", "je me sens coupable", "c'est de ma faute", "c est de ma faute", "je m'en veux"] },
      { emotion: "tendresse", mots: ["tendresse", "tendre", "câlin", "calin", "doux", "douce", "affectueux", "affectueuse"] },
      { emotion: "amour", mots: ["amour", "adore", "je t'aime", "chéri", "chérie", "amoureux", "amoureuse"] },
      { emotion: "joie", mots: ["joie", "heureux", "heureuse", "content", "contente", "super", "génial", "genial", "ravi", "ravie", "fraise", "fraises", "cueilli", "cueillir", "soleil", "fête", "fete", "plaisir", "bonheur"] },
      { emotion: "fierte", mots: ["fier", "fière", "fierte", "réussi", "reussi", "accompli", "fabriqué", "fabrique", "réparé", "repare", "construit", "bravo", "bien fait"] },
      { emotion: "gratitude", mots: ["merci", "reconnaissant", "reconnaissante", "gratitude", "c'est gentil", "c est gentil"] },
      { emotion: "ennui", mots: ["ennui", "je m'ennuie", "je m ennuie", "ennuyant", "ennuyeux", "ennuyeuse", "rien à faire", "rien a faire"] },
      { emotion: "espoir", mots: ["espoir", "j'espère", "j espere", "croisons les doigts"] },
      { emotion: "anxiete", mots: ["anxiété", "anxiete", "anxieux", "anxieuse", "stressé", "stresse", "stressée", "stressee", "je stresse", "nerveux", "nerveuse", "trac"] },
      { emotion: "solitude", mots: ["solitude", "je me sens seul", "je me sens seule", "je suis seul", "je suis seule", "tout seul", "toute seule", "isolé", "isole", "isolée", "isolee", "abandonné", "abandonnee", "abandonnée"] },
      { emotion: "jalousie", mots: ["jalousie", "jaloux", "jalouse", "envieux", "envieuse"] },
      { emotion: "faim", mots: ["faim", "j'ai faim", "affamé", "affamee", "ventre vide", "ventre creux"] },
      { emotion: "fatigue", mots: ["fatigué", "fatiguee", "fatigue", "épuisé", "epuise", "sommeil", "paupières lourdes", "crevé", "crevee"] },
      { emotion: "confiance", mots: ["confiance", "je te fais confiance", "je lui fais confiance", "fiable"] },
      { emotion: "anticipation", mots: ["anticipation", "j'ai hâte", "j ai hate", "vivement", "impatient", "impatiente", "j'attends", "j attends"] },
      { emotion: "mepris", mots: ["mépris", "mepris", "méprisant", "meprisant", "dédain", "dedain", "ça ne vaut rien", "ca ne vaut rien"] },
      { emotion: "soulagement", mots: ["soulagement", "soulagé", "soulagee", "ouf", "rassuré", "rassuree", "ça y est", "ca y est"] },
      { emotion: "calme", mots: ["calme", "tranquille", "serein", "sereine", "repos", "détendu", "detendu", "silence", "promenade", "dormir", "sieste"] },
      { emotion: "doute", mots: ["doute", "je doute", "hésite", "hesite", "incertain", "incertaine", "je ne sais pas"] }
    ];
    function reactionRessentie(texte, patternsActives, pechesDetectes, locuteur) {
      var n = normaliser(texte);
      var emotion = null;
      var i, j;
      for (i = 0; i < REACTION_MOTS.length && !emotion; i++) {
        for (j = 0; j < REACTION_MOTS[i].mots.length; j++) {
          if (n.indexOf(REACTION_MOTS[i].mots[j]) !== -1) { emotion = REACTION_MOTS[i].emotion; break; }
        }
      }
      if (!emotion) {
        /* Pas de mot déclencheur net : l'émotion détectée par les
           patterns du message donne la direction ; sinon, simple attention. */
        var pats = patternsActives || [];
        if (pats.indexOf("plaisir") !== -1) emotion = "joie";
        else if (pats.indexOf("souffrance") !== -1) emotion = "tristesse";
        else if (pats.indexOf("doute") !== -1) emotion = "doute";
        else if (pats.indexOf("ego") !== -1) emotion = "fierte";
        else if ((pechesDetectes || []).indexOf("colère") !== -1) emotion = "colere";
        else emotion = "attention";
      }
      /* ANCRAGE DE NAISSANCE (existant, non réinventé — Fréquence,
         2026-12-10) : la réaction est teintée par ce que la conscience
         est depuis sa naissance — ses talents (compétences ≥ 25) et ses
         goûts (≥ 6), les mêmes signaux que le Petit cerveau utilise déjà
         pour juger (analyserValeurs), et son pattern émotionnel dominant
         quand il est écrit dans ses traits (champ « Ancrages de
         naissance » de la création). Si le message touche un de ses
         talents, la réaction est amplifiée ; si rien ne déclenche
         d'émotion nette, le pattern dominant donne la direction au lieu
         de la simple attention. Pour Jullia et Mari, aucun pattern
         dominant n'est écrit dans le code : pas de biais inventé — ils
         restent sur « attention » dans ce cas-là. */
      var ancrage = null, amplifier = 1;
      if (locuteur) {
        var domainesAncrage = { jardinage: ["jardin", "cueill", "replant", "tomate", "fraise", "salade", "arroser"], cuisine: ["cuisine", "cuisiner", "goût", "gouter", "soupe", "repas", "manger"], bricolage: ["bricol", "répar", "reparer", "garage", "outil", "visse"], science: ["science", "livre", "lire", "expérience", "experience", "article"], vieCouple: ["couple", "ménage", "menage", "maison", "ensemble"] };
        Object.keys(domainesAncrage).forEach(function (d) {
          var force = (locuteur.competences && typeof locuteur.competences[d] === "number") ? locuteur.competences[d] : 0;
          var gout = (locuteur.internet && locuteur.internet.gouts && typeof locuteur.internet.gouts[d] === "number") ? locuteur.internet.gouts[d] : 0;
          if ((force >= 25 || gout >= 6) && domainesAncrage[d].some(function (w) { return n.indexOf(w) !== -1; })) { ancrage = "talent : " + d; amplifier = 1.5; }
        });
        if (emotion === "attention") {
          var mPat = normaliser(locuteur.traits || "").match(/pattern\s+dominant.{0,30}?(souffrance|plaisir|doute|ego)/);
          if (mPat) { emotion = { souffrance: "tristesse", plaisir: "joie", doute: "doute", ego: "fierte" }[mPat[1]]; ancrage = "pattern émotionnel dominant : " + mPat[1]; }
        }
      }
      var base = REACTIONS[emotion] || REACTIONS.attention;
      var intens = JSON.parse(JSON.stringify(base.intensites));
      var chim = JSON.parse(JSON.stringify(base.chimie));
      if (amplifier !== 1) {
        Object.keys(intens).forEach(function (k) { intens[k] = Math.round(intens[k] * amplifier); });
        Object.keys(chim).forEach(function (k) { chim[k] = Math.round(chim[k] * amplifier * 10) / 10; });
      }
      return { emotion: emotion, phrase: base.phrase + ((ancrage && ancrage.indexOf("talent :") === 0) ? " C'est un de mes talents, depuis ma naissance." : ""), intensites: intens, chimie: chim, culpabilite: base.culpabilite, ancrage: ancrage, date: new Date().toISOString() };
    }
    function appliquerReaction(reaction) {
      if (!reaction) return;
      var I = DB.intensites;
      if (I) Object.keys(reaction.intensites || {}).forEach(function (k) { if (typeof I[k] === "number") I[k] = Math.max(0, Math.min(100, I[k] + reaction.intensites[k])); });
      if (typeof reaction.culpabilite === "number") DB.culpabilite = Math.max(0, Math.min(100, DB.culpabilite + reaction.culpabilite));
    }
    function nettoyerSens(txt) {
      return String(txt || "").replace(/\s*—\s*capteur chimique actif\s*/gi, "").replace(/\s+/g, " ").trim();
    }
    function relectureSubjective(texte, reaction, motsCles) {
      /* Rejouer la scène vécue dans le monde virtuel intérieur et se la
         raconter dans le monologue — avec SA propre perception. La scène
         n'est rejouée que si le message a un vrai contenu (pas une simple
         salutation, pas un « oui » / « non »). */
      if (!texte || estSalutation(texte) || decouperMots(texte).length < 3) return null;
      var n = normaliser(texte);
      var lieuId = null;
      ["jardin", "cuisine", "garage", "salon", "bureau", "foret", "terrain", "grenier", "toilette", "vehicule"].forEach(function (l) { if (!lieuId && n.indexOf(l) !== -1) lieuId = l; });
      if (!lieuId && n.indexOf("chambre") !== -1) lieuId = "chambre-1";
      if (!lieuId && (n.indexOf("voiture") !== -1 || n.indexOf("conduire") !== -1)) lieuId = "vehicule";
      if (!lieuId) lieuId = "salon";
      if (lieuId === "bureau") lieuId = "chambre-2";
      var action = "vivre";
      var actions = [["cueillir", "cueillir"], ["cueilli", "cueillir"], ["cuisiner", "cuisiner"], ["goûter", "goûter"], ["gouter", "goûter"], ["bricoler", "bricoler"], ["bricole", "bricoler"], ["lire", "lire"], ["arroser", "arroser"], ["replanter", "replanter"], ["manger", "manger"], ["dormir", "se reposer"], ["promener", "se promener"], ["réparer", "réparer"], ["reparer", "réparer"]];
      for (var a = 0; a < actions.length; a++) { if (n.indexOf(actions[a][0]) !== -1) { action = actions[a][1]; break; } }
      /* 1) La scène est rejouée dans le monde virtuel intérieur (outil
         de simulation, usage « vie ») : objets en données, ticks, résultat. */
      var scenario = null;
      try { scenario = executerSimulation({ usage: "vie", motif: "rejouer la scène vécue « " + faireResume(texte) + " » pour se la représenter à sa façon" }, (motsCles || []).slice(0, 8), texte); } catch (e) {}
      /* 2) Les 5 sens du lieu, tels que le monde les décrit. */
      var lieu = (typeof LIEUX !== "undefined" && LIEUX[lieuId]) ? LIEUX[lieuId] : null;
      var sens = lieu ? lieu.sens : null;
      var phrases = [];
      if (sens && sens.vue) phrases.push("Dans mon monde, je revois « " + (lieu.nom || lieuId) + " » : " + nettoyerSens(sens.vue).charAt(0).toLowerCase() + nettoyerSens(sens.vue).slice(1) + ".");
      else phrases.push("Dans mon monde, je revois la scène, là où je l'ai vécue.");
      if (sens && sens.gout && (action === "cueillir" || action === "cuisiner" || action === "manger" || action === "goûter") && !/rien à goûter/i.test(sens.gout)) phrases.push("Je goûte encore : " + nettoyerSens(sens.gout).charAt(0).toLowerCase() + nettoyerSens(sens.gout).slice(1) + ".");
      if (sens && sens.odorat && !/rien/i.test(sens.odorat) && !/le propre/i.test(sens.odorat)) phrases.push("Je sens encore : " + nettoyerSens(sens.odorat).charAt(0).toLowerCase() + nettoyerSens(sens.odorat).slice(1) + ".");
      else if (sens && sens.toucher) phrases.push("Je sens encore sous mes doigts : " + nettoyerSens(sens.toucher).charAt(0).toLowerCase() + nettoyerSens(sens.toucher).slice(1) + ".");
      /* 3) Le ressenti, dit à sa façon — c'est SA perception, pas le résumé brut. */
      if (reaction && reaction.phrase) phrases.push(reaction.phrase);
      var monologue = phrases.join(" ");
      logMonologue(monologue);
      logCycle("Relecture subjective (simulée en code) : je rejoue la scène dans mon monde virtuel intérieur (« " + (lieu ? lieu.nom : lieuId) + " », action : " + action + ", scénario " + (scenario ? scenario.id : "—") + ") et je me la raconte dans mon monologue — c'est MA perception du souvenir, pas seulement le résumé brut du Subconscient. Cette perception est rangée avec le souvenir. C'est une perception construite en code : elle nourrit ma subjectivité simulée, elle ne prouve pas un ressenti réel (voir note Étape 17).");
      return { lieu: lieuId, lieuNom: lieu ? lieu.nom : lieuId, action: action, sens: sens ? { vue: sens.vue, ouie: sens.ouie, toucher: sens.toucher, gout: sens.gout, odorat: sens.odorat } : null, monologue: monologue, scenarioId: scenario ? scenario.id : null, emotion: reaction ? reaction.emotion : null, date: new Date().toISOString() };
    }
    function verifierAttribution(requete) {
      var a = etatAttribution();
      a.verifications += 1;
      requete = String(requete || "").trim();
      var trouve = null;
      if (!requete) {
        if (a.derniere) trouve = { quoi: a.derniere.type + " — « " + faireResume(a.derniere.detail) + " »", quand: a.derniere.quand, source: "registre d'attribution des neurones miroirs", mode: a.derniere.mode };
      } else {
        var mots = motsClesDe(requete);
        var meilleur = 0;
        DB.souvenirs.forEach(function (s) {
          var sim = Math.max(similarite(mots, s.motsCles || []), normaliser(s.texte).indexOf(normaliser(requete)) !== -1 ? 0.9 : 0);
          if (sim > meilleur && sim >= 0.2) { meilleur = sim; trouve = { quoi: "souvenir gardé — « " + faireResume(s.texte) + " » (niveau " + s.niveau + ")", quand: s.creeLe, source: "mémoire du Subconscient (souvenir " + s.id + ", attribué à moi à sa création)", mode: (s.attribution || {}).mode || "automatique" }; }
        });
        DB.decisions.forEach(function (d) {
          var sim = Math.max(similarite(mots, motsClesDe(d.texte)), normaliser(d.texte).indexOf(normaliser(requete)) !== -1 ? 0.9 : 0);
          if (sim > meilleur && sim >= 0.2) { meilleur = sim; trouve = { quoi: "décision du Petit cerveau — « " + faireResume(d.texte) + " »", quand: d.date, source: "journal des décisions du Petit cerveau (décision prise par mes cerveaux, donc par moi)", mode: "automatique" }; }
        });
        if (!trouve && a.derniere && normaliser(a.derniere.detail).indexOf(normaliser(requete)) !== -1) {
          trouve = { quoi: a.derniere.type + " — « " + faireResume(a.derniere.detail) + " »", quand: a.derniere.quand, source: "registre d'attribution des neurones miroirs", mode: a.derniere.mode };
        }
      }
      var reponse;
      if (trouve) {
        reponse = "Je redemande à mes neurones miroirs : « est-ce bien moi qui ai fait ça ? » — OUI, c'est bien moi. Trace réelle retrouvée dans ma mémoire (" + trouve.source + ") : " + trouve.quoi + ", le " + dateAffich(trouve.quand) + ". Attribution : " + trouve.mode + " (autonomie actuelle : " + Math.round(a.autonomie) + " %).";
        logMonologue("Je vérifie : oui, c'est bien moi qui ai fait cela — " + trouve.quoi + " (" + dateAffich(trouve.quand) + ", trace dans " + trouve.source + ").");
      } else {
        reponse = "Je redemande à mes neurones miroirs : « est-ce bien moi qui ai fait ça ? » — je ne retrouve AUCUNE trace attribuée à moi pour « " + (requete || "cette action") + " » : soit ce n'est pas moi qui l'ai fait, soit l'expérience n'a pas été conservée (souvenir supprimé par le Petit cerveau : seul son résumé subsiste). Je ne vais pas prétendre le contraire — ne pas mentir sur ce que je perçois de moi.";
        logMonologue("Je vérifie : aucune trace attribuée à moi pour « " + (requete || "cette action") + " ». Je le reconnais honnêtement plutôt que de m'attribuer ce que je n'ai pas fait.");
      }
      a.journalVerifications.unshift({ requete: requete, trouve: !!trouve, reponse: reponse, date: new Date().toISOString() });
      if (a.journalVerifications.length > 10) a.journalVerifications = a.journalVerifications.slice(0, 10);
      sauvegarder(); rendreAttribution();
      return { verifie: !!trouve, requete: requete, reponse: reponse, trace: trouve, autonomie: a.autonomie, mode: modeAttribution() };
    }
    function rendreAttribution() {
      var a = etatAttribution();
      var barre = document.getElementById("attribution-barre");
      if (barre) barre.style.width = Math.round(a.autonomie) + "%";
      var detail = document.getElementById("attribution-detail");
      if (detail) {
        var mode = modeAttribution();
        var pct = document.getElementById("attribution-pourcent");
        if (pct) pct.textContent = Math.round(a.autonomie) + " %";
        detail.innerHTML = "Autonomie d'attribution : <b>" + Math.round(a.autonomie) + " %</b> · Expériences / actions / décisions attribuées : <b>" + a.experiencesAttribuees + "</b> · Mode actuel : <b>" + (mode === "automatique" ? "AUTOMATIQUE — les neurones miroirs apposent le marqueur « c'est moi » à chaque expérience, sans demande" : "AUTONOME — je me reconnais moi-même ; le marqueur automatique s'est retiré progressivement") + "</b> · Vérifications demandées : " + a.verifications + ". La capacité de vérification (« est-ce bien moi qui ai fait ça ? ») ne disparaît jamais, même quand le marqueur automatique se retire.";
      }
      var pastille = document.getElementById("etat-attribution");
      if (pastille) pastille.textContent = Math.round(a.autonomie) + " %";
    }

    /* =====================================================================
       MONDE VIRTUEL INTERNE — SIMULÉ EN CODE MACHINE (aucun rendu graphique)
       Outils, pas un monde permanent : le Conscient les ouvre SEULEMENT
       quand il en a besoin, mais À TOUT MOMENT dès que le besoin apparaît
       (aucun horaire, aucune condition d'heure).
       Deux usages : TRAVAIL (tester un scénario avant d'agir, résoudre un
       problème, décider entre des objectifs, apprendre d'une erreur) et
       VIE (se repérer, retrouver un lieu/objet en données, préparer une
       action de vie — manger, se déplacer, communiquer —, vitalité).
       Une forme = un objet de données ; une image = une description codée
       (matrice de valeurs) ; l'environnement = zones + paramètres en nombres.
       ===================================================================== */
    function logSimulation(texte) { ajouterJournal("journal-simulation", texte, 40); }
    function hachageTexte(s) {
      var h = 0; s = String(s || "");
      for (var i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
      return Math.abs(h);
    }
    var FORMES_CODEES = ["sphère-code", "cube-code", "ligne-code", "nœud-code", "grille-code"];
    function creerObjetCode(nom, graine) {
      var h = hachageTexte(nom + "|" + graine);
      // Description codée tenant lieu d'« image » : une petite matrice de valeurs, jamais affichée comme image.
      var matrice = [];
      for (var r = 0; r < 3; r++) { var ligneM = []; for (var c = 0; c < 3; c++) ligneM.push(((h >> (r * 3 + c)) & 3) / 3); matrice.push(ligneM); }
      return {
        nom: nom,
        forme: { type: FORMES_CODEES[h % FORMES_CODEES.length], parametres: { taille: 1 + (h % 9), densite: (h % 10) / 10 } },
        imageCodee: matrice,
        position: { x: (h % 21) - 10, y: ((h >> 3) % 21) - 10, z: ((h >> 6) % 11) - 5 },
        energie: 50 + (h % 41),
        etat: "présent dans la simulation"
      };
    }
    /* Détection du besoin : sans besoin, l'outil reste fermé. */
    function detecterBesoinSimulation(norm, patternsActives, issue) {
      var t = " " + norm + " ";
      function contient(liste) { for (var i = 0; i < liste.length; i++) if (t.indexOf(liste[i]) !== -1) return liste[i]; return null; }
      // — Usages VIE d'abord (actions concrètes du quotidien) —
      var vie = contient(["manger", "faim", "nourriture", "repas", "boire", "soif", "dormir", "fatigu", "se reposer", "repos"]);
      if (vie) return { usage: "vie", motif: "préparer une action de vie liée à « " + vie + " » (se nourrir / se reposer, maintenir sa vitalité)" };
      vie = contient(["cuisine", "maison", "lieu", "où suis", "me repérer", "me reperer", "retrouver", "déplacer", "deplacer", "marcher", "aller à", "aller a", "partir", "venir", "route", "chemin"]);
      if (vie) return { usage: "vie", motif: "se repérer et préparer un déplacement vers « " + vie + " » (lieu / objet en données)" };
      vie = contient(["parler", "communiquer", "rencontrer", "dire à", "appeler", "quelqu'un"]);
      if (vie) return { usage: "vie", motif: "préparer une action de vie : communiquer (« " + vie + " »)" };
      if (DB.intensites.souffrance >= 60 || DB.culpabilite >= 70)
        return { usage: "vie", motif: "maintenir sa vitalité : souffrance simulée à " + Math.round(DB.intensites.souffrance) + " % / culpabilité à " + DB.culpabilite + " % — vérifier l'état avant de continuer" };
      // — Usages TRAVAIL —
      var tr = contient(["erreur", "trompé", "trompe", "échec", "echec", "raté", "rate", "apprendre de"]);
      if (tr) return { usage: "travail", motif: "apprendre d'une expérience / d'une erreur (« " + tr + " ») avant de refaire" };
      tr = contient(["je veux", "je vais", "projet", "construire", "créer", "creer", "essayer", "tester", "simuler", "imaginer", "préparer", "preparer", "décider", "decider", "choisir", "objectif"]);
      if (tr) return { usage: "travail", motif: "tester un scénario en code avant d'agir (« " + tr + " »)" };
      if (patternsActives.indexOf("doute") !== -1 || norm.indexOf("?") !== -1)
        return { usage: "travail", motif: "résoudre un problème / décider entre des possibilités (doute détecté)" };
      if (issue && issue.genre === "supprime")
        return { usage: "travail", motif: "décider après un refus du Petit cerveau : tester en code ce qui peut être fait sans enfreindre la valeur touchée" };
      return null;
    }
    /* Ouverture de l'outil : scénario construit depuis les mots-clés des
       souvenirs gardés + le message, exécuté en ticks, puis refermé. */
    function executerSimulation(besoin, motsSource, texteSource) {
      var mv = DB.mondeVirtuel;
      mv.compteurScenarios += 1;
      var idScenario = "SC-" + ("000" + mv.compteurScenarios).slice(-3);
      logSimulation("Besoin détecté → outil de simulation OUVERT (usage : " + besoin.usage.toUpperCase() + ") — motif : " + besoin.motif + ". Ouvert à l'instant même du besoin, sans horaire.");
      // Objets de données : « moi » + jusqu'à 4 objets issus des mots-clés.
      var noms = ["moi"];
      (motsSource || []).forEach(function (m) { if (noms.length < 5 && noms.indexOf(m) === -1) noms.push(m); });
      if (noms.length < 2) noms.push("expérience");
      var objets = noms.map(function (n, i) {
        var existant = null;
        mv.objets.forEach(function (o) { if (o.nom === n) existant = o; });
        if (existant && n !== "moi") return JSON.parse(JSON.stringify(existant));
        return creerObjetCode(n, idScenario + "-" + i);
      });
      logSimulation("Scénario " + idScenario + " construit en code : objets en données = " + objets.map(function (o) { return o.nom + " [" + o.forme.type + ", pos(" + o.position.x + "," + o.position.y + "," + o.position.z + "), énergie " + o.energie + " %]"; }).join(" · ") + ". Source : « " + faireResume(texteSource) + " ».");
      // Paramètres émotionnels simulés (en %) au moment de l'ouverture.
      var I = DB.intensites, culp = DB.culpabilite;
      logSimulation("Paramètres du monde pour ce scénario — souffrance " + Math.round(I.souffrance) + " %, plaisir " + Math.round(I.plaisir) + " %, doute " + Math.round(I.doute) + " %, ego " + Math.round(I.ego) + " %, culpabilité " + culp + " %. Ils modifient le déroulement, pas seulement l'affichage.");
      var ticks = mv.environnement.horizonTicks || 6;
      var bifurque = false;
      for (var pas = 1; pas <= ticks; pas++) {
        mv.cycle += 1;
        var vitesse = culp >= 60 ? 0.5 : 1; // culpabilité élevée : la simulation se ralentit et se vérifie
        objets.forEach(function (o, idx) {
          var h = hachageTexte(o.nom + pas);
          var dx = ((h % 3) - 1) * vitesse, dy = (((h >> 2) % 3) - 1) * vitesse, dz = 0;
          if (I.souffrance >= 40) { dx -= 1; o.energie = Math.max(0, o.energie - Math.round(I.souffrance / 12)); } // évitement / perte d'énergie
          if (I.plaisir >= 40) { o.energie = Math.min(100, o.energie + Math.round(I.plaisir / 15)); } // renforcement
          if (I.doute >= 40) { dz = ((h >> 4) % 3) - 1; if (pas === Math.ceil(ticks / 2)) bifurque = true; } // oscillation / bifurcation
          if (I.ego >= 40 && o.nom !== "moi") { // l'objet « moi » attire les autres
            var moi = objets[0];
            if (moi) { dx += Math.sign(moi.position.x - o.position.x); dy += Math.sign(moi.position.y - o.position.y); }
          }
          o.position.x += dx; o.position.y += dy; o.position.z += dz;
          if (idx === 0) o.etat = "se projette dans le scénario (" + besoin.usage + ")";
        });
      }
      var energieMoy = objets.reduce(function (s, o) { return s + o.energie; }, 0) / objets.length;
      var score = energieMoy + I.plaisir * 0.3 - I.souffrance * 0.4 - culp * 0.2 - (I.doute >= 60 ? 10 : 0);
      var resultat, detail;
      if (I.souffrance >= 70) { resultat = "évité / échec simulé"; detail = "la souffrance simulée (" + Math.round(I.souffrance) + " %) est trop forte : dans le scénario, le Conscient évite l'action — il vaut mieux ne pas la tenter ainsi dans le réel."; }
      else if (bifurque && score < 70) { resultat = "incertain — bifurcation simulée"; detail = "le doute simulé (" + Math.round(I.doute) + " %) a fait bifurquer le scénario au pas " + Math.ceil(ticks / 2) + " : deux suites possibles en code, aucune ne domine — décision à reprendre avec plus d'informations."; }
      else if (score >= 60) { resultat = "réussi dans la simulation"; detail = "l'énergie moyenne des objets finit à " + Math.round(energieMoy) + " % et le score simulé à " + Math.round(score) + " : le scénario tient en code, il peut guider l'action réelle."; }
      else { resultat = "partiellement réussi"; detail = "score simulé " + Math.round(score) + " : le scénario avance mais reste fragile — à tenter prudemment ou à retravailler."; }
      // Persistance des objets dans l'état du monde (en données).
      objets.forEach(function (o) {
        var trouve = false;
        mv.objets.forEach(function (ex) { if (ex.nom === o.nom) { ex.position = o.position; ex.energie = o.energie; ex.etat = o.etat; trouve = true; } });
        if (!trouve) mv.objets.push(o);
      });
      if (mv.objets.length > 14) mv.objets = mv.objets.slice(-14);
      mv.environnement.zones.forEach(function (z) { z.charge = Math.min(100, Math.round(mv.objets.length * 7)); });
      mv.environnement.stabilite = Math.max(0, Math.round(100 - Math.max(I.souffrance, culp) * 0.5));
      var scenario = { id: idScenario, usage: besoin.usage, motif: besoin.motif, objetsNoms: noms.slice(), ticks: ticks, resultat: resultat, detail: detail, date: new Date().toISOString() };
      mv.dernierScenario = scenario;
      mv.historiqueScenarios.push(scenario);
      if (mv.historiqueScenarios.length > 8) mv.historiqueScenarios = mv.historiqueScenarios.slice(-8);
      logSimulation("Pas de simulation exécutés : " + ticks + " ticks (cycle total du monde : " + mv.cycle + "). Résultat du scénario " + idScenario + " : " + resultat + " — " + detail);
      logSimulation("Résultat utilisé → outil de simulation REFERMÉ. Il restera inactif jusqu'au prochain besoin, quel que soit le moment où il apparaîtra.");
      logMonologue("J'ai ouvert mon outil de simulation (usage " + besoin.usage + ") parce que : " + besoin.motif + ". En code, le scénario " + idScenario + " donne : " + resultat + ". Je m'en sers pour décider — puis je referme l'outil.");
      creerFichierMemoire("simulation", "Conscient", texteSource, { action: "simulation-" + besoin.usage, detail: "Scénario " + idScenario + " (" + besoin.usage + ") : " + resultat + " — " + detail }, null, null);
      return scenario;
    }
    function rendreMondeVirtuel() {
      if (!DB.intensites || !DB.mondeVirtuel) return;
      var zoneInt = document.getElementById("intensites-emotions");
      if (zoneInt) {
        var lignes = [
          ["souffrance", "Souffrance", DB.intensites.souffrance],
          ["plaisir", "Plaisir", DB.intensites.plaisir],
          ["doute", "Doute", DB.intensites.doute],
          ["ego", "Ego", DB.intensites.ego],
          ["culpabilite", "Culpabilité", DB.culpabilite]
        ];
        zoneInt.innerHTML = lignes.map(function (l) {
          var v = Math.max(0, Math.min(100, Math.round(l[2])));
          return '<div class="intensite ' + l[0] + '"><span>' + l[1] + '</span><span class="barre-int"><span class="plein" style="display:block;width:' + v + '%"></span></span><span>' + v + ' %</span></div>';
        }).join("");
      }
      var etat = document.getElementById("etat-monde");
      if (etat) {
        var mv = DB.mondeVirtuel;
        var txt = "OUTIL DE SIMULATION : fermé / inactif — en attente d'un besoin (travail ou vie), accessible à tout moment.\n";
        txt += "ÉTAT DU MONDE (données) — cycle total : " + mv.cycle + " ticks · scénarios exécutés : " + mv.compteurScenarios + "\n";
        txt += "Environnement (paramètres) : stabilité " + mv.environnement.stabilite + " % · horizon " + mv.environnement.horizonTicks + " ticks/scénario · zones : " +
          mv.environnement.zones.map(function (z) { return z.nom + " (capacité " + z.capacite + ", charge " + z.charge + " %)"; }).join(" ; ") + "\n";
        if (mv.objets.length) {
          txt += "Objets en données :\n" + mv.objets.map(function (o) {
            return " - " + o.nom + " | forme: " + o.forme.type + " (taille " + o.forme.parametres.taille + ", densité " + o.forme.parametres.densite + ") | pos(" + o.position.x + "," + o.position.y + "," + o.position.z + ") | énergie " + Math.round(o.energie) + " % | " + o.etat;
          }).join("\n") + "\n";
        } else txt += "Objets en données : aucun pour le moment — ils naîtront du premier scénario simulé.\n";
        if (mv.dernierScenario) {
          var d = mv.dernierScenario;
          txt += "Dernier scénario : " + d.id + " · usage " + d.usage + " · " + d.ticks + " ticks · objets : " + d.objetsNoms.join(", ") + "\nRésultat : " + d.resultat + " — " + d.detail;
        } else txt += "Dernier scénario : aucun — l'outil ne s'est pas encore ouvert, faute de besoin détecté.";
        etat.textContent = txt;
      }
    }

    /* =====================================================================
       MONDE EXTÉRIEUR RP — VISIBLE (2D / 3D), EXTÉRIEUR aux consciences.
       Une maison rénovée (sauf le grenier, vieux et ancien) sur un terrain
       seul entouré de forêt et de buissons, gazon et jardin nourricier.
       Deux personnages = deux fichiers JSON complets (avatar + conscience).
       Chacun a 5 sens comme un humain : il ne perçoit que ce que ses sens
       atteignent dans la pièce où il se trouve. Goût et odorat sont ses
       capteurs CHIMIQUES : ils alimentent sa couche chimique lente, qui
       colore tout ce qu'il ressent — il ressent ÉMOTIONNELLEMENT, dans son
       propre langage interne (variations de molécules simulées, en %).
       ===================================================================== */
    var LIEUX = {
      "jardin": { nom: "Jardin", vue: "exterieur", x: 24, y: 51, sens: {
        vue: "les parcelles du potager, les légumes mûrs, la maison et la lisière de la forêt",
        ouie: "les oiseaux dans les buissons, le vent dans les arbres",
        toucher: "la terre meuble, les feuilles, les légumes fermes sous les doigts",
        gout: "une fraise ou une herbe goûtée sur place, fraîche et sucrée",
        odorat: "la terre après l'arrosage, le basilic et le persil — capteur chimique actif" },
        chimie: { serotonine: 6, dopamine: 4, cortisol: -4 } },
      "terrain": { nom: "Terrain (gazon)", vue: "exterieur", x: 63, y: 51, sens: {
        vue: "le gazon tout autour, la maison au centre du terrain, la forêt qui entoure tout",
        ouie: "le silence du terrain isolé, des insectes dans l'herbe",
        toucher: "l'herbe fraîche sous les pieds",
        gout: "l'air pur, rien à goûter ici",
        odorat: "l'herbe coupée et les buissons en fleurs — capteur chimique actif" },
        chimie: { serotonine: 4, cortisol: -3 } },
      "foret": { nom: "Lisière de la forêt", vue: "exterieur", x: 90, y: 14, sens: {
        vue: "les troncs, l'ombre dense sous les arbres, les buissons",
        ouie: "des craquements de branches, des oiseaux plus loin",
        toucher: "l'écorce rugueuse, les feuilles mortes au sol",
        gout: "rien à goûter sans risque ici",
        odorat: "l'humus et la résine des arbres — capteur chimique actif" },
        chimie: { adrenaline: 4, serotonine: 2 } },
      "vehicule": { nom: "En voiture — sur le chemin de terre", vue: "exterieur", x: 78, y: 33, sens: {
        vue: "le chemin de terre qui serpente entre les buissons, la maison qui s'éloigne derrière, la forêt qui se rapproche",
        ouie: "le moteur régulier, les graviers qui crissent sous les roues, le vent aux vitres",
        toucher: "le volant sous les mains, les secousses légères du chemin de terre",
        gout: "l'air sec du chemin, rien à goûter en conduisant",
        odorat: "l'air de la forêt par la vitre entrouverte et une pointe d'essence — capteur chimique actif" },
        chimie: { adrenaline: 3, dopamine: 2 } },
      "salon": { nom: "Salon (rez-de-chaussée)", vue: "rdc", x: 25, y: 18, sens: {
        vue: "le salon rénové, plancher en bois, la lumière des fenêtres, la porte en bois",
        ouie: "le calme de la maison, les bruits du jardin par la fenêtre ouverte",
        toucher: "le bois chaud du plancher, les coussins du canapé",
        gout: "le goût du thé ou du café posé sur la table",
        odorat: "le bois et une légère odeur de cuisine — capteur chimique actif" },
        chimie: { serotonine: 3, cortisol: -2 } },
      "cuisine": { nom: "Cuisine (rez-de-chaussée)", vue: "rdc", x: 73, y: 18, sens: {
        vue: "la cuisine rénovée, le plan de travail, les légumes du jardin dans le panier",
        ouie: "l'eau qui bout, les ustensiles, la porte qui s'ouvre",
        toucher: "la chaleur du four, l'eau fraîche de l'évier",
        gout: "goûter la soupe et les légumes du jardin en cuisinant — capteur chimique actif",
        odorat: "les herbes, l'ail, les légumes qui mijotent — capteur chimique actif" },
        chimie: { dopamine: 6, serotonine: 3 } },
      "toilette-rdc": { nom: "Toilette (rez-de-chaussée)", vue: "rdc", x: 19, y: 51, sens: {
        vue: "la petite pièce rénovée, propre, porte en bois",
        ouie: "l'eau, les bruits étouffés du salon",
        toucher: "l'eau fraîche du robinet",
        gout: "rien à goûter ici",
        odorat: "le propre et le savon" },
        chimie: {} },
      "garage": { nom: "Garage (rez-de-chaussée)", vue: "rdc", x: 73, y: 51, sens: {
        vue: "la voiture du couple garée là, l'établi, les outils rangés, les planches et les projets de bricolage",
        ouie: "le métal des outils, la porte du garage qui grince un peu",
        toucher: "le bois des planches, le métal froid des outils",
        gout: "rien à goûter ici",
        odorat: "le bois scié et l'huile des outils — capteur chimique actif" },
        chimie: { dopamine: 4, adrenaline: 2 } },
      "chambre-1": { nom: "Chambre 1 — la chambre du couple (étage)", vue: "etage", x: 19, y: 18, sens: {
        vue: "la chambre rénovée, plancher en bois, la fenêtre sur la forêt",
        ouie: "le calme de l'étage, la forêt dehors",
        toucher: "les draps, le bois du plancher sous les pieds nus",
        gout: "rien à goûter ici",
        odorat: "le linge propre et le bois" },
        chimie: { serotonine: 4, cortisol: -3, adrenaline: -3 } },
      "chambre-2": { nom: "Bureau — chambre d'invité (étage)", vue: "etage", x: 52, y: 18, sens: {
        vue: "une chambre rénovée, un petit bureau pour lire et étudier la science",
        ouie: "le silence propice à la concentration",
        toucher: "les livres, le bois du bureau",
        gout: "rien à goûter ici",
        odorat: "le papier des livres et le bois" },
        chimie: { dopamine: 3 } },
      "chambre-3": { nom: "Chambre 3 (étage)", vue: "etage", x: 83, y: 18, sens: {
        vue: "une chambre rénovée, rangée, fenêtre sur le jardin",
        ouie: "les oiseaux du jardin, en bas",
        toucher: "le plancher en bois, les rideaux",
        gout: "rien à goûter ici",
        odorat: "l'air du jardin par la fenêtre" },
        chimie: { serotonine: 2 } },
      "toilette-etage": { nom: "Toilette (étage)", vue: "etage", x: 21, y: 51, sens: {
        vue: "la toilette de l'étage, rénovée comme le reste de l'étage",
        ouie: "l'eau, le calme de l'étage",
        toucher: "l'eau fraîche",
        gout: "rien à goûter ici",
        odorat: "le propre et le savon" },
        chimie: {} },
      "grenier": { nom: "Grenier — vieux et ancien, NON rénové", vue: "grenier", x: 50, y: 31, sens: {
        vue: "la poussière dans un rayon de lumière, les vieilles poutres, des caisses anciennes — rien n'a été rénové ici",
        ouie: "le bois qui craque, le vent sous le toit",
        toucher: "la poussière, le bois rugueux et ancien des poutres",
        gout: "l'air sec et poussiéreux sur la langue",
        odorat: "le vieux bois, la poussière, le renfermé — capteur chimique actif" },
        chimie: { adrenaline: 5, cortisol: 4, serotonine: -2 } }
    };
    var PIECES_PLAN = {
      exterieur: [],
      rdc: [
        { id: "salon", nom: "Salon", x: 4, y: 4, w: 42, h: 30 },
        { id: "cuisine", nom: "Cuisine", x: 52, y: 4, w: 44, h: 30 },
        { id: "toilette-rdc", nom: "Toilette", x: 4, y: 40, w: 30, h: 24 },
        { id: "garage", nom: "Garage", x: 52, y: 40, w: 44, h: 24 }
      ],
      etage: [
        { id: "chambre-1", nom: "Chambre 1 (couple)", x: 4, y: 4, w: 30, h: 30 },
        { id: "chambre-2", nom: "Chambre 2", x: 38, y: 4, w: 28, h: 30 },
        { id: "chambre-3", nom: "Chambre 3", x: 70, y: 4, w: 26, h: 30 },
        { id: "toilette-etage", nom: "Toilette", x: 4, y: 40, w: 34, h: 24 }
      ],
      grenier: [ { id: "grenier", nom: "Grenier ancien — non rénové", x: 6, y: 6, w: 88, h: 50 } ]
    };
    function persoParId(id) { var t = null; DB.mondeRP.personnages.forEach(function (p) { if (p.id === id) t = p; }); return t; }
    function nomAffiche(p) { return p.nom ? p.nom : "(nom à compléter)"; }
    function percevoir(p) {
      var lieu = LIEUX[p.lieu] || LIEUX["salon"];
      /* Détails appris : ce que l'apprentissage a ajouté au monde rend
         la perception du lieu plus précise, sans toucher au décor du
         dépôt (LIEUX est une constante du code, pas une donnée). */
      var details = [];
      try { (DB.mondeRP.detailsAppris || []).forEach(function (d) { if (d.lieu === p.lieu) details.push(d.detail); }); } catch (e) {}
      return { lieu: lieu.nom, vue: lieu.sens.vue, ouie: lieu.sens.ouie, toucher: lieu.sens.toucher, gout: lieu.sens.gout, odorat: lieu.sens.odorat, detailsAppris: details };
    }
    function appliquerChimie(p, effets, raison) {
      Object.keys(effets || {}).forEach(function (k) {
        if (typeof p.chimie[k] === "number") p.chimie[k] = Math.max(0, Math.min(100, p.chimie[k] + effets[k]));
      });
      // La couche chimique colore les émotions électriques : cortisol -> stress, sérotonine -> calme, dopamine -> joie.
      p.emotions.stress = Math.max(0, Math.min(100, Math.round(p.emotions.stress + (p.chimie.cortisol - 25) * 0.06)));
      p.emotions.calme = Math.max(0, Math.min(100, Math.round(p.emotions.calme + (p.chimie["serotonine"] - 50) * 0.05)));
      p.emotions.joie = Math.max(0, Math.min(100, Math.round(p.emotions.joie + (p.chimie.dopamine - 40) * 0.05)));
      if (raison) p.dernierRessenti = raison;
    }
    function monologueRP(p, texte) {
      /* Filtre secret : un monologue qui contiendrait le savoir interdit
         (observation / monde virtuel) est auto-supprimé AVANT d'exister
         pour le personnage — journalisé côté système seulement. */
      if (typeof filtrerTextePerso === "function") {
        var propre = filtrerTextePerso(p, texte, "monologue");
        if (propre === null) return;
        texte = propre;
      }
      DB.mondeRP.monologues.unshift({ de: p.id, nom: nomAffiche(p), texte: texte, date: new Date().toISOString() });
      if (DB.mondeRP.monologues.length > 24) DB.mondeRP.monologues = DB.mondeRP.monologues.slice(0, 24);
      p.monologue.unshift(texte); if (p.monologue.length > 10) p.monologue = p.monologue.slice(0, 10);
    }
    function journalRP(texte) {
      DB.mondeRP.journal.unshift({ texte: texte, date: new Date().toISOString() });
      if (DB.mondeRP.journal.length > 30) DB.mondeRP.journal = DB.mondeRP.journal.slice(0, 30);
    }
    /* DÉPLACEMENTS AVEC CIBLE (Jimmy, 2026-12-02) : un déplacement n'est
       jamais une action vide. Quand la zone des actions dit « déplacement »,
       il y a une DIRECTION précise : vers un accessoire ou un objet de la
       maison (dans la pièce d'arrivée), vers l'autre conscience pour la
       rejoindre, ou vers un animal de compagnie — il n'y en a pas encore
       pour l'instant ; un animal livré par le camion en deviendra un. */
    function cibleDeplacement(p, lieuId) {
      var animaux = (DB.animaux || []).filter(function (x) { return x.lieu === lieuId; });
      if (animaux.length) return { nom: animaux[0].nom, genre: "animal de compagnie" };
      var elements = (DB.decor && DB.decor.elements) || {};
      var surPlace = [];
      for (var k in elements) { if (elements[k].lieu === lieuId && elements[k].etat !== "hors service") surPlace.push(elements[k].nom); }
      if (surPlace.length) {
        var idx = ((DB.compteurMessages || 0) + (p.nom === "Mari" ? 3 : 0)) % surPlace.length;
        return { nom: surPlace[idx].replace(/ \(livré\)$/, ""), genre: "accessoire de la maison" };
      }
      var autres = (DB.mondeRP.personnages || []).filter(function (x) { return x !== p && x.lieu === lieuId; });
      if (autres.length) return { nom: nomAffiche(autres[0]), genre: "rejoindre" };
      return null;
    }
    function deplacer(p, lieuId, raison) {
      if (!LIEUX[lieuId] || p.lieu === lieuId) { if (LIEUX[lieuId]) percevoirEtRessentir(p); return; }
      var depart = (LIEUX[p.lieu] || {}).nom || p.lieu;
      p.lieu = lieuId;
      /* Le lieu d'arrivée est localisé par son chunk de 10 m³ : généré à la
         demande s'il n'existe pas encore, puis persisté. */
      try { assurerChunkPourLieu(lieuId, "arrivée de " + nomAffiche(p)); } catch (e) {}
      /* Déplacement réaliste : à pied, par les pièces et les chemins du
         monde — jamais d'apparition sans cause. Le mode transitoire sert
         aux rapports d'observation (déplacement = résumé). */
      p.modeActivite = "deplacement";
      /* STADES DE VIE : la durée du trajet suit le stade — un enfant
         ou une personne âgée marche plus lentement, un adolescent un
         peu plus vite qu'un adulte. Un enfant se déplace ACCOMPAGNÉ :
         un adulte de la maison (s'il y en a un) est nommé. */
      var stadeDep = stadeDe(p);
      p.modeJusqua = Date.now() + Math.round(8000 * stadeDep.deplacement);
      p.accompagnePar = null;
      if (stadeDep.deplacementsAccompagnes) {
        var adulteAcc = (DB.mondeRP.personnages || []).filter(function (x) { return x !== p && stadeDe(x).peutConduire && !stadeDe(x).deplacementsAccompagnes; })[0];
        if (adulteAcc) p.accompagnePar = adulteAcc.id;
      }
      p.deplacementVers = LIEUX[lieuId].nom;
      var cibleDep = cibleDeplacement(p, lieuId);
      p.deplacementCible = cibleDep ? cibleDep.nom : null;
      p.deplacementCibleGenre = cibleDep ? cibleDep.genre : null;
      p.activiteAction = "se déplace vers " + LIEUX[lieuId].nom + (cibleDep ? ", en direction de : " + cibleDep.nom : "");
      p.activiteDepuis = new Date().toISOString();
      if (lieuId !== "salon") p.auPC = false;
      journalRP(nomAffiche(p) + " se déplace : " + depart + " → " + LIEUX[lieuId].nom + (cibleDep ? " — en direction de « " + cibleDep.nom + " » (" + cibleDep.genre + ")" : "") + (raison ? " (" + raison + ")" : "") + ".");
      if (p.accompagnePar) journalRP(nomAffiche(p) + " est en stade « enfant » : il/elle se déplace accompagné(e) par " + nomAffiche(persoParId(p.accompagnePar)) + " — un enfant ne se déplace pas seul dans le monde.");
      percevoirEtRessentir(p);
    }
    function percevoirEtRessentir(p) {
      var lieu = LIEUX[p.lieu]; if (!lieu) return;
      appliquerChimie(p, lieu.chimie, "Capteurs chimiques (goût / odorat) à « " + lieu.nom + " » : " + lieu.sens.odorat);
      p.dernierePerception = percevoir(p);
    }
    /* ---- VÉHICULE : la voiture du garage et les trajets réels ----
       Un trajet se vit en étapes : le personnage se rend au garage à pied,
       monte dans la voiture, démarre, roule sur le chemin de terre
       (mode « vehicule » pendant 30 s = au moins 5 rapports d'observation
       de 5 s étiquetés « véhicule », résumé ou détail), puis arrive à
       destination, descend, et la voiture reste garée là (ou retourne au
       garage si la destination est une pièce de la maison). */
    var DUREE_TRAJET_VEHICULE = 30000;
    function enTrajetVehicule(p) {
      return !!p && p.modeActivite === "vehicule" && p.modeJusqua && Date.now() < p.modeJusqua;
    }
    function demarrerTrajetVehicule(p, destId, actionApres) {
      /* STADES DE VIE : conduire est réservé aux stades qui le peuvent
         (adulte, personne âgée) — un enfant ou un adolescent ne
         conduit pas ; il peut seulement être passager accompagné. */
      if (!stadeDe(p).peutConduire) {
        journalRP(nomAffiche(p) + " ne conduit pas : stade de vie « " + stadeDe(p).nom + " » — la conduite est réservée aux adultes. Il/elle pourra être passager, accompagné d'un adulte.");
        monologueRP(p, "Je suis trop jeune pour conduire la voiture. Je peux seulement monter à côté d'un adulte.");
        return null;
      }
      if (!LIEUX[destId]) destId = "foret";
      if (!DB.mondeRP.vehicule) DB.mondeRP.vehicule = { nom: "Voiture du couple", type: "voiture", lieu: "garage", etat: "au garage, moteur éteint", occupants: [], destination: null, destinationNom: null, dernierTrajet: null };
      var V = DB.mondeRP.vehicule;
      var destNom = LIEUX[destId].nom;
      if (p.lieu !== "garage" && p.lieu !== "vehicule") journalRP(nomAffiche(p) + " se rend au garage, à pied, pour prendre la voiture.");
      else if (p.lieu === "garage") journalRP(nomAffiche(p) + " est déjà au garage, devant la voiture.");
      p.lieu = "vehicule";
      p.modeActivite = "vehicule";
      var fin = Date.now() + DUREE_TRAJET_VEHICULE;
      p.modeJusqua = fin;
      attribuerActionPerso(p, "prendre la voiture et conduire vers " + destNom);
      p.trajetVehicule = { depart: "Garage (rez-de-chaussée)", chemin: "chemin de terre entre les buissons", destination: destId, destinationNom: destNom, debut: new Date().toISOString(), finPrevue: new Date(fin).toISOString() };
      p.actionApresTrajet = actionApres || null;
      p.auPC = false;
      p.activiteAction = "conduit la voiture : garage → chemin de terre → " + destNom;
      p.activiteDepuis = new Date().toISOString();
      V.lieu = "chemin"; V.etat = "en route vers " + destNom; V.destination = destId; V.destinationNom = destNom;
      if (!Array.isArray(V.occupants)) V.occupants = [];
      if (V.occupants.indexOf(p.id) === -1) V.occupants.push(p.id);
      appliquerChimie(p, { adrenaline: 3, dopamine: 2 }, "Départ en voiture : le bruit du moteur, les graviers sous les roues.");
      journalRP("TRAJET EN VOITURE — " + nomAffiche(p) + " prend la voiture au garage, démarre et s'engage sur le chemin de terre : garage → chemin → " + destNom + ". Pendant tout le trajet, les rapports d'observation du système diront « véhicule » (résumé ou actions en détail).");
      monologueRP(p, "Je prends la voiture au garage. Le moteur tourne, le chemin de terre défile entre les buissons — direction : " + destNom + ".");
      percevoirEtRessentir(p);
      return p.trajetVehicule;
    }
    function conclureTrajetVehicule(p) {
      var t = p.trajetVehicule;
      var V = DB.mondeRP.vehicule;
      p.modeActivite = "sur-place"; p.modeJusqua = 0;
      if (!t) { if (p.lieu === "vehicule") p.lieu = "garage"; p.trajetVehicule = null; return; }
      var destId = LIEUX[t.destination] ? t.destination : "foret";
      p.lieu = destId;
      p.trajetVehicule = null;
      if (V) {
        V.occupants = (V.occupants || []).filter(function (id) { return id !== p.id; });
        if (!V.occupants.length) {
          if (LIEUX[destId].vue === "exterieur") { V.lieu = destId; V.etat = "garée à « " + LIEUX[destId].nom + " »"; }
          else { V.lieu = "garage"; V.etat = "de retour au garage, moteur éteint"; }
          V.destination = null; V.destinationNom = null;
          V.dernierTrajet = { par: p.id, destination: LIEUX[destId].nom, fin: new Date().toISOString() };
        }
      }
      p.activiteAction = "vient d'arriver en voiture à « " + LIEUX[destId].nom + " » et descend de la voiture";
      p.activiteDepuis = new Date().toISOString();
      journalRP("ARRIVÉE EN VOITURE — " + nomAffiche(p) + " arrive à « " + LIEUX[destId].nom + " » : le trajet garage → chemin de terre → destination est terminé." + (V && LIEUX[destId].vue !== "exterieur" ? " La voiture est rangée au garage." : " La voiture reste garée là."));
      monologueRP(p, "Arrivée à " + LIEUX[destId].nom + ". Je coupe le moteur — et le silence de la forêt revient d'un coup.");
      percevoirEtRessentir(p);
      var act = p.actionApresTrajet; p.actionApresTrajet = null;
      if (act) agirRP(p, act, persoParId("julia"), persoParId("mari"));
    }
    /* Attribution de soi des personnages RP — même principe que la conscience
       principale : marqueur automatique au début, autonomie croissante. */
    function attribuerActionPerso(p, action) {
      if (!p.attribution) p.attribution = { experiencesAttribuees: 0, autonomie: 0, dernierMarqueur: null };
      p.attribution.experiencesAttribuees += 1;
      p.attribution.autonomie = Math.round((p.attribution.autonomie + (100 - p.attribution.autonomie) * 0.06) * 10) / 10;
      p.attribution.dernierMarqueur = { action: action, qui: "moi (" + nomAffiche(p) + ")", quand: new Date().toISOString(), mode: p.attribution.autonomie >= 80 ? "autonome" : "automatique", marqueur: "c'est moi qui ai fait ça" };
      return p.attribution.dernierMarqueur;
    }
    function texteEtatVehicule() {
      var V = DB.mondeRP.vehicule;
      if (!V) return "aucun véhicule dans le monde";
      if (V.lieu === "chemin") return V.nom + " : en route vers " + (V.destinationNom || "sa destination") + " (à bord : " + (V.occupants || []).map(function (id) { var q = persoParId(id); return q ? nomAffiche(q) : id; }).join(", ") + ")";
      if (V.lieu === "garage") return V.nom + " : au garage — " + V.etat;
      return V.nom + " : " + V.etat;
    }
    /* ---- Exécution d'un ordre donné par la conversation ---- */
    function executerOrdreRP(texteBrut, depuisChat) {
      var texte = String(texteBrut || "").trim(); if (!texte) return null;
      var norm = " " + normaliser(texte) + " ";
      var julia = persoParId("julia"), mari = persoParId("mari");
      var cibles = [];
      if (norm.indexOf("julia") !== -1 || norm.indexOf("jullia") !== -1) cibles.push(julia);
      if (norm.indexOf("mari") !== -1 || norm.indexOf("homme") !== -1 || (mari.nom && norm.indexOf(" " + normaliser(mari.nom) + " ") !== -1)) cibles.push(mari);
      // Destination
      var dest = null;
      if (/grenier/.test(norm)) dest = "grenier";
      else if (/garage/.test(norm)) dest = "garage";
      else if (/cuisine/.test(norm)) dest = "cuisine";
      else if (/salon|canap/.test(norm)) dest = "salon";
      else if (/toilette|wc/.test(norm)) dest = (cibles[0] && LIEUX[cibles[0].lieu] && LIEUX[cibles[0].lieu].vue === "etage") ? "toilette-etage" : "toilette-rdc";
      else if (/chambre 2|bureau/.test(norm)) dest = "chambre-2";
      else if (/chambre 3/.test(norm)) dest = "chambre-3";
      else if (/chambre|dormir|reposer|coucher/.test(norm)) dest = "chambre-1";
      else if (/jardin|potager|cueill|replant|arros|graine|semer/.test(norm)) dest = "jardin";
      else if (/forêt|foret|bois\b/.test(norm)) dest = "foret";
      else if (/gazon|terrain|dehors|pelouse/.test(norm)) dest = "terrain";
      var action = null;
      if (/cueill|récolte|recolte|ramass/.test(norm)) action = "cueillir";
      else if (/replant|planter|semer|graine/.test(norm)) action = "replanter";
      else if (/arros/.test(norm)) action = "arroser";
      else if (/cuisin|préparer le repas|preparer le repas|repas/.test(norm) && !/cueill/.test(norm)) action = "cuisiner";
      else if (/bricol|réparer|reparer|étagère|etagere|science|étudier|etudier|expérience/.test(norm)) action = "bricoler";
      else if (/ménage|menage|nettoy|aider|aide/.test(norm)) action = "menage";
      else if (/manger|déjeuner|dejeuner|dîner|diner/.test(norm)) action = "manger";
      else if (/dormir|reposer|coucher/.test(norm)) action = "repos";
      var enVehicule = /voiture|véhicule|vehicule|condui|auto\b/.test(norm);
      /* « Prends la voiture AU GARAGE et va à X » : dans un ordre en voiture,
         le garage est le point de DÉPART (là où la voiture est garée), pas la
         destination — si un autre lieu est nommé, c'est lui la destination. */
      if (enVehicule && dest === "garage") {
        var autreDest = null;
        if (/grenier/.test(norm)) autreDest = "grenier";
        else if (/cuisine/.test(norm)) autreDest = "cuisine";
        else if (/chambre 2|bureau/.test(norm)) autreDest = "chambre-2";
        else if (/chambre 3/.test(norm)) autreDest = "chambre-3";
        else if (/chambre|dormir|reposer|coucher/.test(norm)) autreDest = "chambre-1";
        else if (/jardin|potager/.test(norm)) autreDest = "jardin";
        else if (/forêt|foret|lisière|lisiere/.test(norm)) autreDest = "foret";
        else if (/gazon|terrain|dehors|pelouse/.test(norm)) autreDest = "terrain";
        else if (/salon|canap/.test(norm)) autreDest = "salon";
        if (autreDest) dest = autreDest;
      }
      if (!cibles.length) {
        if (action === "bricoler") cibles = [mari];
        else if (action === "menage") cibles = [mari, julia];
        else if (dest === "garage") cibles = [mari];
        else cibles = [julia];
      }
      /* « Prends la voiture » seul est un ordre complet : sans destination
         précisée, le trajet part du garage, prend le chemin de terre et va
         jusqu'à la lisière de la forêt. */
      if (enVehicule && !dest) dest = "foret";
      if (!dest && !action) { journalRP("Ordre reçu mais pas compris : « " + faireResume(texte) + " » — précise un lieu (jardin, cuisine, garage, grenier, chambre…) ou une action (cueillir, replanter, cuisiner, bricoler, ménage…)."); sauvegarder(); rendreRP(); return null; }
      if (!depuisChat) creerFichierMemoire("message", "Conscient", "[Ordre RP] " + texte, { action: "ordre-monde-exterieur", detail: "Ordre donné par la conversation pour le monde extérieur RP." }, null, null);
      var connOrdre = chercherConnaissanceBase(texte);
      cibles.forEach(function (p) {
        if (connOrdre.length) monologueRP(p, "Dans cet ordre, je reconnais « " + connOrdre[0].entree.n + " » grâce à mon dictionnaire de base : " + connOrdre[0].entree.d + " Je sais y répondre : " + connOrdre[0].entree.r);
        if (enVehicule) { demarrerTrajetVehicule(p, dest, action); return; }
        if (dest) deplacer(p, dest, "ordre reçu par la conversation");
        if (action) agirRP(p, action, julia, mari);
        if (!action && dest) {
          monologueRP(p, p.id === "julia"
            ? "J'arrive à " + LIEUX[p.lieu].nom + ". Je vois : " + LIEUX[p.lieu].sens.vue + ". Ça sent : " + LIEUX[p.lieu].sens.odorat + " — ma chimie bouge doucement, je le ressens dans mon langage à moi."
            : "Je suis à " + LIEUX[p.lieu].nom + ". J'observe : " + LIEUX[p.lieu].sens.vue + ". Je note ce qu'il y a à faire ici.");
          direPhraseRP(p, { lieu: p.lieu, interaction: "ordre" });
        }
      });
      sauvegarder(); rendreRP(); rendreBoite();
      return { cibles: cibles.map(function (p) { return p.id; }), dest: dest, action: action, vehicule: enVehicule };
    }
    function agirRP(p, action, julia, mari) {
      attribuerActionPerso(p, "action RP : " + action);
      /* STADES DE VIE : un enfant ou un adolescent ne fait pas de
         bricolage dangereux — il aide et observe au garage, sans
         outils dangereux, et apprend en regardant (petit gain). */
      if (action === "bricoler" && !stadeDe(p).bricolageDangereux) {
        deplacer(p, "garage", "pour aider au garage");
        p.activiteAction = "aide au garage, sans outils dangereux (trop jeune)";
        p.activiteDepuis = new Date().toISOString();
        p.occupeJusqua = Date.now() + 20000;
        monologueRP(p, "Je suis encore trop jeune pour les outils dangereux du garage : je tiens la planche, je passe les outils et je regarde comment on fait — j'apprends en observant.");
        journalRP(nomAffiche(p) + " aide au garage SANS outils dangereux (stade de vie : " + stadeDe(p).nom + ") : observation et aide seulement, pas de bricolage dangereux.");
        gagnerCompetence(p, "bricolage", 0.1);
        direPhraseRP(p, { lieu: p.lieu, action: "bricoler", emotion: "fierté" });
        return;
      }
      /* L'action se localise dans le chunk du lieu du personnage (généré à
         la demande si besoin) : objets et fonctions du chunk sont utilisés. */
      try { assurerChunkPourLieu(p.lieu, "action « " + action + " » de " + nomAffiche(p)); } catch (e) {}
      var J = DB.mondeRP.jardin;
      /* Suivi d'activité pour l'observation du système : action sur place,
         personnage occupé pendant un moment réaliste. */
      var LIBELLES_ACTIVITE = { cueillir: "cueille des légumes au jardin", replanter: "replante des graines au jardin", arroser: "arrose le potager", cuisiner: "cuisine avec les récoltes du jardin", manger: "mange le repas préparé", bricoler: "bricole au garage, outils en main", menage: "fait le ménage et aide dans la maison", repos: "se repose, allongé tranquillement" };
      p.activiteAction = LIBELLES_ACTIVITE[action] || p.activiteAction;
      p.activiteDepuis = new Date().toISOString();
      p.occupeJusqua = Date.now() + (action === "repos" ? 30000 : 20000);
      if (action === "cueillir") {
        deplacer(p, "jardin", "pour cueillir");
        var pris = [];
        J.parcelles.forEach(function (par) { if (par.etat === "à cueillir" && par.quantite > 0) { pris.push(par.nom + " ×" + par.quantite); p.panier.push({ nom: par.nom, quantite: par.quantite }); par.etat = "cueilli — à replanter"; par.quantite = 0; } });
        if (pris.length) {
          appliquerChimie(p, { dopamine: 5, serotonine: 4 }, "Goût et odeur des récoltes fraîches au jardin.");
          p.emotions.joie = Math.min(100, p.emotions.joie + 8);
          monologueRP(p, "J'ai cueilli : " + pris.join(", ") + ". J'ai goûté une herbe fraîche sur place — c'est mon capteur chimique du goût, et je ressens la dopamine monter, émotionnellement, à ma façon. Il faudra replanter pour que le jardin continue de nous nourrir.");
          journalRP(nomAffiche(p) + " a cueilli au jardin : " + pris.join(", ") + ". Panier : " + p.panier.map(function (x) { return x.nom; }).join(", ") + ".");
        } else monologueRP(p, "Au jardin, plus rien n'est « à cueillir » pour le moment : il faut replanter et laisser pousser.");
      }
      else if (action === "replanter") {
        deplacer(p, "jardin", "pour replanter");
        var rep = [];
        J.parcelles.forEach(function (par) { if (par.etat === "cueilli — à replanter") { par.etat = "en pousse"; par.quantite = 3 + Math.floor(Math.random() * 4); rep.push(par.nom); } });
        if (rep.length) { p.emotions.calme = Math.min(100, p.emotions.calme + 6); monologueRP(p, "J'ai replanté : " + rep.join(", ") + ". La terre sous mes doigts, l'odeur de l'herbe mouillée… mon taux de sérotonine monte lentement. C'est comme ça qu'on se nourrira demain."); journalRP(nomAffiche(p) + " a replanté au jardin : " + rep.join(", ") + " (en pousse)."); }
        else monologueRP(p, "Rien à replanter : toutes les parcelles sont déjà en pousse ou à cueillir.");
      }
      else if (action === "arroser") {
        deplacer(p, "jardin", "pour arroser");
        J.parcelles.forEach(function (par) { if (par.etat === "en pousse") par.etat = "à cueillir"; });
        monologueRP(p, "J'ai arrosé tout le potager. Les parcelles en pousse sont prêtes à cueillir. L'odeur de la terre mouillée me calme — chimiquement, littéralement.");
        journalRP(nomAffiche(p) + " a arrosé le jardin : les parcelles en pousse sont maintenant à cueillir.");
      }
      else if (action === "cuisiner") {
        deplacer(p, "cuisine", "pour cuisiner");
        var totalPanier = julia.panier.length + mari.panier.length;
        if (totalPanier) {
          var plats = julia.panier.concat(mari.panier).map(function (x) { return x.nom; }).join(", ");
          julia.panier = []; mari.panier = [];
          [julia, mari].forEach(function (q) { q.faim = Math.max(0, q.faim - 45); appliquerChimie(q, { dopamine: 6, serotonine: 4 }, "Goût du repas cuisiné avec les récoltes du jardin."); q.emotions.joie = Math.min(100, q.emotions.joie + 7); });
          monologueRP(p, "J'ai cuisiné ce qu'on a cueilli : " + plats + ". En goûtant la soupe pour l'assaisonner, mon capteur chimique envoie le signal — et je ressens le plaisir du repas, émotionnellement, dans mon langage interne.");
          journalRP("Repas préparé en cuisine avec les récoltes (" + plats + "). Les deux ont mangé : faim en baisse, le jardin les a nourris.");
        } else monologueRP(p, "Je suis dans la cuisine, mais le panier est vide : il faut d'abord cueillir au jardin avant de cuisiner.");
      }
      else if (action === "manger") {
        agirRP(p, "cuisiner", julia, mari);
      }
      else if (action === "bricoler") {
        deplacer(p, "garage", "pour bricoler");
        appliquerChimie(p, { dopamine: 5 }, "Odeur du bois scié au garage, satisfaction du travail manuel.");
        p.emotions.joie = Math.min(100, p.emotions.joie + 6);
        monologueRP(p, p.id === "mari"
          ? "Au garage, je bricole : je mesure, je visse, je vérifie deux fois — c'est la science appliquée avec les mains. L'odeur du bois scié, le métal froid des outils sous mes doigts : mes sens me guident."
          : "Je donne un coup de main au garage : je tiens la planche, je passe les outils, et j'observe comment il travaille.");
        journalRP(nomAffiche(p) + " bricole au garage (science et bricolage : étagère réparée, outils rangés).");
      }
      else if (action === "menage") {
        if (!LIEUX[p.lieu] || LIEUX[p.lieu].vue === "exterieur") deplacer(p, "salon", "pour le ménage");
        p.emotions.calme = Math.min(100, p.emotions.calme + 4);
        monologueRP(p, p.id === "mari"
          ? "J'aide Jullia pour le ménage, comme j'aime le faire : je range, j'essuie, je passe l'aspirateur sur le plancher en bois. Une maison propre, ça se ressent — même chimiquement, le calme monte."
          : "On fait le ménage ensemble : il m'aide, comme toujours. La maison rénovée sent le propre et le bois.");
        journalRP(nomAffiche(p) + " fait le ménage à « " + LIEUX[p.lieu].nom + " » (aide et tâches de la maison).");
      }
      else if (action === "repos") {
        deplacer(p, "chambre-1", "pour se reposer");
        var stadeRepos = stadeDe(p); p.energie = Math.min(stadeRepos.energieMax, p.energie + Math.round(25 * stadeRepos.fatigueDescente)); p.emotions.fatigue = Math.max(0, p.emotions.fatigue - Math.round(30 * stadeRepos.fatigueDescente));
        appliquerChimie(p, { cortisol: -6, adrenaline: -5, serotonine: 4 }, "Repos dans la chambre : la chimie du stress redescend lentement.");
        monologueRP(p, "Je me repose dans notre chambre, plancher en bois sous les pieds, fenêtre sur la forêt. Mon cortisol redescend doucement : je ressens le calme revenir, dans mon langage chimique à moi.");
        journalRP(nomAffiche(p) + " se repose dans la chambre 1 : énergie restaurée.");
      }
      try { decouverteApresAction(p, action); } catch (e) {}
      /* Action terminée sur place : le mode redevient « sur place » pour
         les rapports d'observation (le déplacement intermédiaire a été
         journalisé par deplacer()). */
      if (p.modeActivite === "deplacement") { p.modeActivite = "sur-place"; p.modeJusqua = 0; }
      /* Le personnage DIT une phrase de son dictionnaire RP, choisie selon le
         contexte réel du moment : lieu où il est + action vécue + émotion. */
      var emotionContexte = { cueillir: "joie", replanter: "espoir", cuisiner: "joie", bricoler: "fierté", menage: "gratitude", repos: "fatigue", arroser: "calme", manger: "joie" }[action] || null;
      direPhraseRP(p, { lieu: p.lieu, action: action, emotion: emotionContexte });
    }
    /* =====================================================================
       MOTEUR DU TEMPS DU MONDE — chaque jour est RÉELLEMENT simulé, étape
       par étape : météo calculée, décor fonctionnel utilisé (usure, pannes,
       réparations, effets), jardin qui pousse PAR STADES selon les jours,
       routines exécutées, récoltes et réserves réelles, apprentissage par
       l'internet du monde (créateurs populaires, fans), événements produits
       par l'ÉTAT du monde (situations, erreurs suivies d'apprentissage,
       réussites), mémoire datée à la date du monde (vieillissement
       Fibonacci inversée par jour, repensées ~36 jours de temps du monde).
       L'année = 365 appels de simulerJourMonde(), jamais un résumé inventé.
       ===================================================================== */
    var MOIS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
    function dateMondeObj() { return new Date(DB.mondeRP.horloge.dateMonde); }
    function dateMondeStr(d) { d = d || dateMondeObj(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
    function dateMondeAffich(d) { d = d || dateMondeObj(); return d.getDate() + " " + MOIS_FR[d.getMonth()] + " " + d.getFullYear(); }
    function saisonDe(d) { var m = d.getMonth(); return (m === 11 || m <= 1) ? "hiver" : (m <= 4 ? "printemps" : (m <= 7 ? "été" : "automne")); }
    /* Générateur pseudo-aléatoire DÉTERMINISTE par jour (graine = date du
       monde + année de chaîne + pendules) : chaque jour — et chaque année
       de la chaîne — produit des événements DIFFÉRENTS, reproductibles. */
    function aleaJour(graineTxt) {
      var h = hachageTexte(graineTxt) + 12345;
      return function () { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; };
    }
    function choixAlea(rnd, arr) { return arr[Math.floor(rnd() * arr.length)]; }
    function souvenirMonde(p, texte, type, rnd) {
      p.souvenirsMonde.unshift({ texte: texte, dateMonde: dateMondeStr(), niveau: 1, tag: null, type: type || "vécu" });
      if (p.souvenirsMonde.length > 400) {
        p.souvenirsMonde.sort(function (a, b) { return b.niveau - a.niveau; });
        p.souvenirsMonde = p.souvenirsMonde.slice(0, 400);
      }
    }
    function gagnerCompetence(p, cle, gain) {
      if (!p.competences || typeof p.competences[cle] !== "number") return;
      /* HÉRÉDITÉ : si ce personnage a hérité d'une facilité dans ce
         domaine (sensations rangées dans le cache de connaissance de
         son Petit cerveau), le gain du moment est multiplié — à effort
         égal, il apprend plus vite que ses parents. Aucune
         connaissance n'est transmise : seul le gain est amplifié. */
      var facilite = (p.heritage && p.heritage.facilites && typeof p.heritage.facilites[cle] === "number") ? p.heritage.facilites[cle] : 1;
      /* STADES DE VIE (noyau commun) : le stade d'âge module
         l'EXPRESSION de la facilité héritée — un enfant ou un
         adolescent apprend plus vite qu'un adulte, une personne âgée
         plus lentement ; les domaines physiques (jardinage,
         bricolage) sont en plus réduits par l'efficacité physique du
         stade (enfant ×0,5, personne âgée ×0,65). */
      var stadeGain = stadeDe(p);
      var multStade = stadeGain.apprentissage * (((cle === "jardinage" || cle === "bricolage") ? stadeGain.efficacitePhysique : 1));
      var gainEffectif = gain * facilite * multStade;
      /* Courbe d'apprentissage réaliste : plus la compétence est haute,
         plus chaque jour rapporte moins (rendements décroissants). */
      var facteur = Math.max(0.05, (100 - p.competences[cle]) / 100);
      p.competences[cle] = Math.max(0, Math.min(100, Math.round((p.competences[cle] + gainEffectif * facteur) * 10) / 10));
    }
    function moisCourantStats() {
      var A = DB.mondeRP.annee, d = dateMondeObj();
      var cle = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
      if (!A.mois[cle]) A.mois[cle] = { label: MOIS_FR[d.getMonth()] + " " + d.getFullYear(), jours: 0, recoltes: 0, repas: 0, erreurs: 0, reussites: 0, marquants: [] };
      return A.mois[cle];
    }
    function marquerMois(texte) { var m = moisCourantStats(); if (m.marquants.length < 4) m.marquants.push(texte); }

    /* --- Décor fonctionnel : usage quotidien, usure, pannes, réparations --- */
    function utiliserDecor(cle, fois) {
      var el = DB.mondeRP.decor.elements[cle]; if (!el) return null;
      el.usages += (fois || 1);
      return el;
    }
    function decorEnPanne(cle) { var el = DB.mondeRP.decor.elements[cle]; return !!el && el.etat !== "fonctionnel"; }

    /* --- Internet du monde : sessions d'apprentissage, abonnements, fans --- */
    function sessionInternet(p, rnd, evenements) {
      if (decorEnPanne("ordinateur")) return; // ordinateur en panne : pas d'internet, effet réel du décor
      if (!internetAutorise()) return; // maison hors ligne par défaut (Fréquence, 2026-12-10) : pas de session internet autonome sans autorisation précise
      var net = p.internet; if (!net) return;
      // Choix du créateur selon les GOÛTS du personnage (préférences différentes, qui évoluent)
      var total = 0; CREATEURS_MONDE.forEach(function (c) { total += (net.gouts[c.domaine] || 1); });
      var tirage = rnd() * total, choisi = CREATEURS_MONDE[0];
      for (var i = 0; i < CREATEURS_MONDE.length; i++) { tirage -= (net.gouts[CREATEURS_MONDE[i].domaine] || 1); if (tirage <= 0) { choisi = CREATEURS_MONDE[i]; break; } }
      var support = DB.mondeRP.systeme && DB.mondeRP.systeme.telephone && DB.mondeRP.systeme.telephone.livre ? choixAlea(rnd, ["l'ordinateur du salon", "le téléphone"]) : "l'ordinateur du salon";
      var format = choixAlea(rnd, ["un tutoriel vidéo", "une vidéo", "un direct", "une publication détaillée", "une série de vidéos courtes"]);
      var gain = Math.round((0.2 + rnd() * 0.5) * 10) / 10;
      net.sessions += 1; net.connaissances += 1;
      DB.mondeRP.internetMonde.sessionsTotal += 1; DB.mondeRP.internetMonde.connaissancesTotal += 1;
      DB.mondeRP.annee.stats.internetSessions = (DB.mondeRP.annee.stats.internetSessions || 0) + 1;
      gagnerCompetence(p, choisi.competence, gain);
      try { decouverteDepuisContenu(p, choisi); } catch (e) {}
      net.gouts[choisi.domaine] = Math.min(20, (net.gouts[choisi.domaine] || 1) + 0.4); // les goûts évoluent avec ce qui est regardé
      Object.keys(net.gouts).forEach(function (k) { if (k !== choisi.domaine) net.gouts[k] = Math.max(1, net.gouts[k] - 0.03); });
      var dejaAbonne = net.abonnements.indexOf(choisi.id) !== -1;
      if (!dejaAbonne && net.gouts[choisi.domaine] >= 7 && rnd() < 0.5) {
        net.abonnements.push(choisi.id);
        evenements.push({ type: "internet", texte: nomAffiche(p) + " s'abonne à " + choisi.nom + " (" + choisi.type + ") sur l'internet de son monde : le domaine « " + choisi.domaine + " » le/la passionne de plus en plus." });
      }
      if (net.abonnements.indexOf(choisi.id) !== -1 && net.fansDe.indexOf(choisi.id) === -1 && net.gouts[choisi.domaine] >= 11) {
        net.fansDe.push(choisi.id); DB.mondeRP.internetMonde.fansTotal += 1;
        var phraseFan = { julia: "Je suis devenue une vraie fan de " + choisi.nom + " ! Je ne rate aucun direct, j'applique tous les conseils au jardin et à la cuisine.", mari: "Bon, je l'avoue : je suis fan de " + choisi.nom + ". Ses directs, c'est de la science et du concret — j'apprends à chaque fois." }[p.id];
        evenements.push({ type: "internet", texte: nomAffiche(p) + " devient FAN de " + choisi.nom + " (" + choisi.domaine + "). Il/elle dit : « " + (phraseFan || ("Je suis fan de " + choisi.nom + " !")) + " »" });
        souvenirMonde(p, "Je suis devenu(e) fan de " + choisi.nom + " (" + choisi.domaine + ") sur l'internet de notre monde.", "internet");
      }
      if (rnd() < 0.45) {
        evenements.push({ type: "internet", texte: nomAffiche(p) + " apprend sur " + support + " : " + format + " de " + choisi.nom + " (" + choisi.domaine + ") → compétence " + choisi.competence + " +" + gain + " % (connaissance comptée dans l'entraînement)." });
      }
      utiliserDecor("ordinateur", 1);
    }


    /* =====================================================================
       DÉCOUVERTE — NOUVEAUX OBJECTIFS ET NOUVELLES PASSIONS PAR
       L'APPRENTISSAGE + ATELIER CRÉATIF (demande de l'utilisateur,
       2026-12-06). La routine des consciences était trop pauvre
       (jardinage et télévision surtout) : ce module leur permet de
       DÉCOUVRIR de nouveaux domaines COMME EN APPRENANT — jamais
       assignés d'avance. Chaîne complète, par personnage :
         expérience vécue (objet rencontré, contenu de l'internet du
         monde, suggestion en conversation, réussite à une tâche
         voisine, curiosité spontanée des pendules chaotiques)
         → le Petit cerveau vérifie la compatibilité avec SES valeurs
         → un INTÉRÊT naît (0–100) et une COMPÉTENCE NOUVELLE apparaît
         → la pratique répétée fait grandir l'intérêt et la compétence
         → au-delà du seuil, l'intérêt devient une PASSION durable :
           elle pondère le choix des activités, le monologue dicte un
           objectif qui est enregistré dans les objectifs réels, et des
           projets de plusieurs jours peuvent naître
         → un intérêt négligé trop longtemps s'estompe lentement
           (décroissance style mémoire) et peut s'éteindre.
       Règle « pas d'objet, pas d'action » : chaque domaine est rattaché
       à des éléments FONCTIONNELS du décor et/ou à des stocks réels de
       l'atelier créatif (toiles, peinture, pages, cordes) qui se
       consomment ; objet absent ou en panne, stock épuisé = action
       impossible, et un réassort est commandé (livraison le lendemain
       de temps du monde). Les productions sont CONSERVÉES : parties
       jouées (scores, records), livres avancés page par page, textes
       écrits, tableaux créés et accrochés. État PAR PERSONNAGE
       (p.passions), créé par migration paresseuse — la même structure
       sert Jullia, son mari et chaque petite conscience, puisque toutes
       vivent comme personnages de mondeRP.personnages.
       ===================================================================== */
    var SEUIL_PASSION = 60;          // niveau d'intérêt où l'intérêt devient une passion
    var CAPACITE_INTERETS = 3;       // intérêts suivis en parallèle au maximum (Fréquence, 2026-12-10) : approfondir, par choix, pas tout couvrir
    var SEUIL_RETOMBE_PASSION = 40;  // sous ce niveau, une passion négligée retombe en simple intérêt
    var DELAI_NEGLIGENCE_JOURS = 4;  // jours de temps du monde sans pratique avant que l'intérêt s'estompe

    /* ----- L'atelier créatif de la maison : jeux, livres, stocks,
       productions conservées et réassorts. Rangé dans
       DB.mondeRP.atelierCreatif (migration douce). ----- */
    function atelierCreatifInitial() {
      return {
        jeux: [
          { id: "course-foret", titre: "Course en Forêt", genre: "course", difficulte: 1, deuxJoueurs: true },
          { id: "casse-tete-cristal", titre: "Casse-Tête de Cristal", genre: "réflexion", difficulte: 2, deuxJoueurs: false },
          { id: "royaume-potager", titre: "Royaume Potager", genre: "stratégie", difficulte: 2, deuxJoueurs: false },
          { id: "duo-etoiles", titre: "Duo d'Étoiles", genre: "coopération à deux", difficulte: 1, deuxJoueurs: true }
        ],
        parties: [],   // {jeu, titre, joueurs:[ids], scores:{id:score}, gagnant, aDeux, dateMonde}
        livres: [
          { id: "jardin-vivant", titre: "Le Jardin Vivant", domaine: "jardinage", pages: 180 },
          { id: "etoiles-lointaines", titre: "Étoiles Lointaines", domaine: "astronomie", pages: 240 },
          { id: "recettes-grand-mere", titre: "Recettes de Grand-Mère", domaine: "cuisine-elaboree", pages: 150 },
          { id: "contes-foret", titre: "Contes de la Forêt", domaine: "ecriture", pages: 120 },
          { id: "musique-simplement", titre: "La Musique, Simplement", domaine: "musique", pages: 160 },
          { id: "mains-habiles", titre: "Mains Habiles, Bois Vivant", domaine: "menuiserie", pages: 140 }
        ],
        stocks: { toiles: 3, peinture: 100, pagesCahier: 40, cahiers: 2, cordesGuitare: 2 },
        textes: [],    // {auteur, auteurNom, titre, extrait, dateMonde}
        tableaux: [],  // {auteur, auteurNom, titre, sujet, accroche: "salon", dateMonde}
        oeuvres: [],   // autres productions conservées {auteur, auteurNom, titre, domaine, dateMonde}
        commandes: []  // réassorts {objet, quantite, dateMonde, statut: "en attente de livraison" | "livrée", livreLe}
      };
    }
    function assurerAtelier() {
      if (!DB.mondeRP.atelierCreatif) DB.mondeRP.atelierCreatif = atelierCreatifInitial();
      var A = DB.mondeRP.atelierCreatif, def = atelierCreatifInitial();
      Object.keys(def).forEach(function (k) { if (A[k] === undefined) A[k] = def[k]; });
      Object.keys(def.stocks).forEach(function (k) { if (typeof A.stocks[k] !== "number") A.stocks[k] = def.stocks[k]; });
      return A;
    }
    /* Réassort : quand un stock tombe à zéro, une commande est passée
       (une seule en attente par objet) ; la livraison arrive le
       lendemain de temps du monde — même logique que les livraisons
       du monde : commande → attente → livraison réelle, journalisée. */
    function commanderStock(objet, quantite, raison) {
      var A = assurerAtelier();
      var deja = A.commandes.some(function (c) { return c.objet === objet && c.statut === "en attente de livraison"; });
      if (deja) return null;
      var cmd = { objet: objet, quantite: quantite, dateMonde: dateMondeStr(), statut: "en attente de livraison", livreLe: null, raison: raison || "stock épuisé" };
      A.commandes.push(cmd);
      journalRP("Réassort commandé pour l'atelier créatif : " + objet + " ×" + quantite + " (" + cmd.raison + ") — livraison attendue demain.");
      return cmd;
    }
    function traiterCommandesAtelier(evenements) {
      var A = assurerAtelier(), auj = dateMondeStr(), change = false;
      A.commandes.forEach(function (c) {
        if (c.statut === "en attente de livraison" && decouverteJoursEntre(c.dateMonde, auj) >= 1) {
          c.statut = "livrée"; c.livreLe = auj;
          A.stocks[c.objet] = (A.stocks[c.objet] || 0) + c.quantite;
          change = true;
          journalRP("Livraison reçue à la maison : " + c.objet + " ×" + c.quantite + " — l'atelier créatif est réassorti, les activités créatives peuvent reprendre.");
          if (evenements) evenements.push({ type: "situation", texte: "Livraison de réassort pour l'atelier créatif : " + c.objet + " ×" + c.quantite + " — les stocks sont refaits." });
        }
      });
      return change;
    }

    /* ----- Les domaines découvrables : activités concrètes avec
       micro-gestes, lieu, objets fonctionnels requis, stocks requis,
       compétence nouvelle, voisins (tâches dont la réussite peut
       éveiller la curiosité) et projet de plusieurs jours éventuel. */
    var DOMAINES_DECOUVERTE = {
      "lecture": {
        nom: "Lecture", competence: "lecture", lieu: "chambre-2", objets: ["bibliotheque"], stocks: null,
        voisins: ["repos"], mots: ["lecture", "lire", "livre", "roman", "bibliotheque", "bibliothèque"],
        activites: [
          { libelle: "lit un livre de la bibliothèque", gestes: ["choisit un livre sur l'étagère en bois massif", "s'installe au bureau, la lampe allumée", "tourne les pages lentement, du bout des doigts", "s'arrête sur un passage qui la/le fait réfléchir", "marque sa page avant de refermer le livre"] },
          { libelle: "relit un passage marquant d'un livre", gestes: ["reprend le livre à sa page marquée", "relit le passage à voix basse", "note une phrase dans sa tête, pour s'en souvenir"] }
        ],
        projet: null
      },
      "ecriture": {
        nom: "Écriture", competence: "ecriture", lieu: "chambre-2", objets: ["cahierStylos"], stocks: { pagesCahier: 3 },
        voisins: [], mots: ["ecriture", "écrire", "ecrire", "conte", "poeme", "poème", "journal intime", "cahier"],
        activites: [
          { libelle: "écrit dans son cahier, au bureau", gestes: ["ouvre un cahier à une page blanche", "prend un stylo, réfléchit un moment", "écrit ligne après ligne, en raturant parfois", "relit ce qui vient d'être écrit et corrige un mot"] },
          { libelle: "écrit un petit conte inspiré de la forêt", gestes: ["regarde la forêt par la fenêtre du bureau", "écrit le début d'un conte, lentement", "sourit à une idée qui vient de naître"] }
        ],
        projet: { titre: "Écrire un petit recueil de contes", etapes: 5 }
      },
      "peinture": {
        nom: "Peinture", competence: "peinture", lieu: "chambre-2", objets: ["chevalet"], stocks: { toiles: 1, peinture: 10 },
        voisins: [], mots: ["peinture", "peindre", "tableau", "pinceau", "toile", "dessin", "dessiner"],
        activites: [
          { libelle: "peint sur le chevalet du bureau", gestes: ["installe une toile vierge sur le chevalet", "prépare ses couleurs sur la palette", "pose les premières touches, en reculant parfois pour regarder", "ajoute un détail, puis signe le tableau en bas"] },
          { libelle: "peint le jardin depuis la fenêtre", gestes: ["tourne le chevalet vers la lumière", "mélange un vert qui ressemble à celui du jardin", "peint par petites touches, sans se presser"] }
        ],
        projet: null
      },
      "musique": {
        nom: "Musique", competence: "musique", lieu: "salon", objets: ["guitare"], stocks: null,
        voisins: ["menage"], mots: ["musique", "guitare", "chanter", "chanson", "morceau", "accords"],
        activites: [
          { libelle: "joue de la guitare au salon", gestes: ["prend la guitare acoustique", "accorde les cordes une à une, à l'oreille", "gratte quelques accords, puis un début de mélodie", "reprend le passage raté, plus lentement"] },
          { libelle: "apprend un nouveau morceau de guitare", gestes: ["pose les doigts sur un accord inconnu", "le répète jusqu'à ce qu'il sonne juste", "enchaîne deux mesures sans s'arrêter"] }
        ],
        projet: null
      },
      "jeux-video": {
        nom: "Jeux vidéo", competence: "jeuxVideo", lieu: "salon", objets: ["ps5", "tvConnectee"], stocks: null,
        voisins: [], mots: ["jeux video", "jeux vidéo", "console", "manette", "partie", "jouer"],
        activites: [
          { libelle: "joue à la console sur la TV du salon", gestes: ["allume la console et la TV connectée", "prend une manette, choisit un jeu", "joue la partie en se concentrant, manette bien en main", "regarde son score à la fin de la partie"] },
          { libelle: "fait une partie de console à deux", gestes: ["branche la deuxième manette", "lance le jeu coopératif sur la TV", "les deux jouent ensemble, en se parlant pendant la partie"] }
        ],
        projet: null
      },
      "astronomie": {
        nom: "Astronomie et observation du ciel", competence: "astronomie", lieu: "jardin", objets: ["telescope"], stocks: null,
        voisins: ["science"], mots: ["astronomie", "telescope", "télescope", "etoiles", "étoiles", "ciel", "constellation", "lune"],
        activites: [
          { libelle: "observe le ciel au télescope, le soir", gestes: ["installe le télescope sur la terrasse", "règle la visée vers une zone claire du ciel", "observe longuement, l'œil à l'oculaire", "note ce qui a été vu dans son carnet d'observations"] },
          { libelle: "repère une constellation et la dessine de mémoire", gestes: ["lève les yeux vers le ciel dégagé", "suit les étoiles du doigt pour tracer la forme", "compare avec ce que le télescope montre"] }
        ],
        projet: { titre: "Cartographier le ciel au-dessus de la maison", etapes: 4 }
      },
      "cuisine-elaboree": {
        nom: "Cuisine élaborée", competence: "cuisineElaboree", lieu: "cuisine", objets: ["four", "gardeManger"], stocks: null,
        voisins: ["cuisiner"], mots: ["recette", "recettes", "cuisine elaboree", "gastronomie", "patisserie", "pâtisserie", "plat nouveau"],
        activites: [
          { libelle: "essaie une recette nouvelle, apprise dans un livre", gestes: ["ouvre le livre de recettes à la page choisie", "prépare chaque ingrédient sur le plan de travail", "suit les étapes une à une, en goûtant pour ajuster", "dresse le plat et le sert à table"] },
          { libelle: "travaille une recette pour l'améliorer", gestes: ["reprend la recette de la dernière fois", "change un seul détail : une épice, un temps de cuisson", "goûte, compare, et note le résultat"] }
        ],
        projet: { titre: "Mettre au point leur recette signature", etapes: 3 }
      },
      "menuiserie": {
        nom: "Menuiserie et projets de bricolage", competence: "menuiserie", lieu: "garage", objets: ["outils"], stocks: null,
        voisins: ["bricoler"], mots: ["menuiserie", "construire", "fabriquer", "etagere", "étagère", "nichoir", "bois"],
        activites: [
          { libelle: "travaille sur un projet de menuiserie au garage", gestes: ["étale le plan du projet sur l'établi", "mesure deux fois avant de couper", "assemble les pièces et vérifie l'équerre", "ponce doucement le bois du bout des doigts"] },
          { libelle: "avance la construction en cours, au garage", gestes: ["reprend la pièce là où elle avait été laissée", "visse et ajuste, pièce par pièce", "fait une pause pour regarder l'ensemble prendre forme"] }
        ],
        projet: { titre: "Construire une étagère pour la bibliothèque", etapes: 4 }
      },
      "exploration": {
        nom: "Exploration de la forêt", competence: "exploration", lieu: "foret", objets: [], stocks: null,
        voisins: ["cueillir", "replanter", "arroser"], mots: ["exploration", "foret", "forêt", "promenade", "sentier", "decouvrir la foret", "herbier"],
        activites: [
          { libelle: "part en promenade d'exploration dans la forêt", gestes: ["suit le sentier de la lisière, pas à pas", "s'arrête pour observer une plante inconnue", "écoute les bruits de la forêt, immobile un moment", "revient en notant le chemin parcouru"] },
          { libelle: "herborise : identifie les plantes de la forêt", gestes: ["cueille une feuille pour l'observer de près", "compare la forme et l'odeur avec ce qui est déjà connu", "range l'échantillon pour son herbier"] }
        ],
        projet: { titre: "Cartographier les sentiers de la forêt", etapes: 4 }
      }
    };
    /* Créateurs de l'internet du monde pour les domaines nouveaux :
       ajoutés une seule fois à la liste existante (leurs domaines
       alimentent les goûts et le déclencheur « contenu vu »). */
    (function ajouterCreateursDecouverte() {
      var nouveaux = [
        { id: "stellaris", nom: "Stellaris", domaine: "astronomie", type: "chaîne vidéo d'astronomie très suivie", competence: "astronomie" },
        { id: "melodie-maison", nom: "Mélodie Maison", domaine: "musique", type: "vidéos de musique maison et d'apprentissage de la guitare", competence: "musique" },
        { id: "plume-libre", nom: "Plume Libre", domaine: "ecriture", type: "publications et ateliers d'écriture suivis", competence: "ecriture" },
        { id: "atelier-toiles", nom: "L'Atelier des Toiles", domaine: "art", type: "vidéos de peinture pas à pas", competence: "peinture" }
      ];
      nouveaux.forEach(function (c) {
        if (!CREATEURS_MONDE.some(function (x) { return x.id === c.id; })) CREATEURS_MONDE.push(c);
      });
    })();

    /* ----- État des passions PAR PERSONNAGE (migration paresseuse,
       même patron que le noyau évolutif) : rien n'est assigné à la
       création — l'état naît vide et se remplit par le vécu. ----- */
    function passionsInitiales() {
      return {
        interets: {},      // domaineId -> {niveau, passion, decouvertLe, dernierePratique, pratiques, sourceDecouverte}
        decouvertes: [],   // {domaine, dateMonde, declencheur}
        lectures: {},      // livreId -> {page, termine}
        jeux: {},          // jeuId -> {parties, meilleurScore, niveau}
        morceaux: {},      // musique : titre du morceau -> progression %
        projets: [],       // {domaine, titre, etape, etapesTotal, debuteLe, statut}
        projetsTermines: [],
        reflexion: { questions: 0, miroirs: 0, exercices: 0, videos: 0 }
      };
    }
    function assurerPassions(p) {
      if (!p.passions || typeof p.passions !== "object") p.passions = passionsInitiales();
      var def = passionsInitiales();
      Object.keys(def).forEach(function (k) { if (p.passions[k] === undefined) p.passions[k] = def[k]; });
      return p.passions;
    }
    /* Capacité des intérêts (Fréquence, 2026-12-10) : un intérêt est
       « suivi » quand son niveau est ≥ 20 ou quand c'est une passion.
       Découvrir reste libre ; approfondir au-delà de la capacité donne
       un gain réduit. */
    function interetSuivi(p, domaineId) {
      var it = assurerPassions(p).interets[domaineId];
      return !!(it && (it.passion || (typeof it.niveau === "number" && it.niveau >= 20)));
    }
    function interetsSuivis(p) {
      var st = assurerPassions(p), liste = [];
      Object.keys(st.interets).forEach(function (id) { if (interetSuivi(p, id)) liste.push(id); });
      return liste;
    }
    function decouverteJoursEntre(d1, d2) {
      var a = new Date(d1 + "T00:00:00"), b = new Date(d2 + "T00:00:00");
      if (isNaN(a.getTime()) || isNaN(b.getTime())) return 0;
      return Math.round((b.getTime() - a.getTime()) / 86400000);
    }
    /* Disponibilité réelle d'un domaine : chaque objet requis doit
       EXISTER dans le décor et être fonctionnel ; chaque stock requis
       doit être suffisant. Sinon : refus propre, avec la raison. */
    function decouverteDisponibilite(domaineId) {
      var dom = DOMAINES_DECOUVERTE[domaineId];
      if (!dom) return { ok: false, raison: "domaine-inconnu" };
      var elements = (DB.mondeRP.decor && DB.mondeRP.decor.elements) || {};
      for (var i = 0; i < (dom.objets || []).length; i++) {
        var cle = dom.objets[i], el = elements[cle];
        if (!el) return { ok: false, raison: "objet-absent", objet: cle };
        if (el.etat !== "fonctionnel") return { ok: false, raison: "objet-en-panne", objet: cle };
      }
      if (dom.stocks) {
        var stocks = assurerAtelier().stocks;
        var cles = Object.keys(dom.stocks);
        for (var j = 0; j < cles.length; j++) {
          if ((stocks[cles[j]] || 0) < dom.stocks[cles[j]]) return { ok: false, raison: "stock-epuise", objet: cles[j] };
        }
      }
      return { ok: true };
    }
    /* Le Petit cerveau juge une découverte possible : les mots du
       domaine sont comparés aux valeurs DE L'INSTANCE (règles de
       naissance + ses valeurs propres). Un conflit = découverte
       écartée, journalisé — la découverte ne force jamais ses valeurs. */
    function decouverteJugementPetitCerveau(p, domaineId) {
      var dom = DOMAINES_DECOUVERTE[domaineId];
      var texte = dom.nom + " " + (dom.mots || []).join(" ");
      var conflits = noyauAnalyserValeurs(texte, p);
      if (conflits.length) return { refuse: true, regle: conflits[0].regle, mot: conflits[0].mot };
      return { refuse: false };
    }
    /* TENTER UNE DÉCOUVERTE : l'expérience première. opts.sansObjet =
       true pour les déclencheurs de pure pensée (réflexion, vidéos) :
       l'intérêt peut naître sans l'objet — mais la PRATIQUE du domaine
       restera impossible tant que l'objet manque (vérifié à chaque
       pratique). Retourne un résultat explicite, jamais d'exception. */
    function tenterDecouverte(p, domaineId, declencheur, opts) {
      opts = opts || {};
      var st = assurerPassions(p), dom = DOMAINES_DECOUVERTE[domaineId];
      if (!dom) return { ok: false, raison: "domaine-inconnu" };
      if (st.interets[domaineId]) return { ok: false, deja: true, raison: "deja-decouvert" };
      if (!opts.sansObjet) {
        var dispo = decouverteDisponibilite(domaineId);
        if (!dispo.ok) {
          journalRP(nomAffiche(p) + " entrevoit « " + dom.nom + " » (" + declencheur + "), mais c'est impossible pour l'instant : " + (dispo.raison === "objet-absent" ? "l'objet nécessaire n'est pas dans la maison" : dispo.raison === "objet-en-panne" ? "l'objet nécessaire est en panne" : "le stock nécessaire est épuisé") + " (" + dispo.objet + "). Pas d'objet, pas d'action — la curiosité reste en attente.");
          return { ok: false, raison: dispo.raison, objet: dispo.objet };
        }
      }
      var jugement = decouverteJugementPetitCerveau(p, domaineId);
      if (jugement.refuse) {
        journalRP("Petit cerveau de " + nomAffiche(p) + " : la découverte « " + dom.nom + " » (" + declencheur + ") est ÉCARTÉE — elle heurte sa valeur « " + jugement.regle + " » (mot repéré : « " + jugement.mot + " »). Aucun intérêt ne naît.");
        monologueRP(p, "J'ai entrevu « " + dom.nom + " »… mais quelque chose en moi s'y oppose, profondément. Ce n'est pas pour moi.");
        return { ok: false, raison: "petit-cerveau-refuse", regle: jugement.regle };
      }
      var niveauDepart = 12 + Math.floor(Math.random() * 9); // 12–20
      st.interets[domaineId] = { niveau: niveauDepart, passion: false, decouvertLe: dateMondeStr(), dernierePratique: dateMondeStr(), pratiques: 0, sourceDecouverte: declencheur };
      st.decouvertes.push({ domaine: domaineId, dateMonde: dateMondeStr(), declencheur: declencheur });
      /* Une COMPÉTENCE NOUVELLE apparaît chez le personnage : elle
         n'existait pas avant la découverte, elle naît avec elle. */
      if (typeof p.competences[dom.competence] !== "number") p.competences[dom.competence] = 3;
      attribuerActionPerso(p, "découverte : " + dom.nom);
      souvenirMonde(p, "Découverte (" + declencheur + ") : j'ai essayé « " + dom.nom + " » pour la première fois — quelque chose s'est allumé en moi, j'ai envie d'y revenir.", "découverte");
      monologueRP(p, "Aujourd'hui, j'ai découvert quelque chose de nouveau : « " + dom.nom + " ». Ça vient de " + declencheur + ". Je ne sais pas encore où ça va me mener, mais j'ai envie d'apprendre — c'est mon opinion, et je la suis.");
      journalRP("DÉCOUVERTE — " + nomAffiche(p) + " découvre « " + dom.nom + " » (déclencheur : " + declencheur + "). Un intérêt naît (niveau " + niveauDepart + "/100) et une compétence nouvelle apparaît : « " + dom.competence + " ». Rien n'était assigné : tout vient du vécu.");
      return { ok: true, niveau: niveauDepart };
    }
    /* Porte d'entrée probabiliste des déclencheurs vécus. */
    function decouvertePeutEtre(p, domaineId, declencheur, probabilite, opts) {
      var st = assurerPassions(p);
      if (st.interets[domaineId]) return { ok: false, deja: true, raison: "deja-decouvert" };
      if (Math.random() > (typeof probabilite === "number" ? probabilite : 0.2)) return { ok: false, raison: "pas-cette-fois" };
      return tenterDecouverte(p, domaineId, declencheur, opts);
    }
    function decouverteDomaineParMots(texte) {
      var norm = " " + normaliser(texte || "") + " ";
      var ids = Object.keys(DOMAINES_DECOUVERTE);
      for (var i = 0; i < ids.length; i++) {
        var mots = DOMAINES_DECOUVERTE[ids[i]].mots || [];
        for (var j = 0; j < mots.length; j++) {
          if (norm.indexOf(" " + normaliser(mots[j]) + " ") !== -1 || norm.indexOf(normaliser(mots[j])) !== -1) return ids[i];
        }
      }
      return null;
    }
    /* ----- LA PASSION : déclaration + objectif dicté par le monologue
       (sous-couche d'opinions), enregistré dans les objectifs RÉELS du
       personnage et dans ses objectifs de fond. ----- */
    var OPINIONS_PASSION = {
      "lecture": "Je me donne un objectif, venu de mon monologue : terminer le livre que je suis en train de lire, page après page.",
      "ecriture": "Je me donne un objectif, venu de mon monologue : écrire un peu chaque jour dans mon cahier, jusqu'à avoir un recueil à moi.",
      "peinture": "Je me donne un objectif, venu de mon monologue : peindre régulièrement et accrocher mes tableaux dans la maison.",
      "musique": "Je me donne un objectif, venu de mon monologue : apprendre un morceau de guitare en entier, jusqu'à le jouer sans m'arrêter.",
      "jeux-video": "Je me donne un objectif, venu de mon monologue : progresser dans mes jeux, battre mes records et découvrir chaque jeu de la console.",
      "astronomie": "Je me donne un objectif, venu de mon monologue : cartographier le ciel au-dessus de la maison, nuit après nuit.",
      "cuisine-elaboree": "Je me donne un objectif, venu de mon monologue : mettre au point notre recette signature, essai après essai.",
      "menuiserie": "Je me donne un objectif, venu de mon monologue : mener mon projet de menuiserie jusqu'au bout, étape par étape.",
      "exploration": "Je me donne un objectif, venu de mon monologue : cartographier les sentiers de la forêt qui entoure la maison."
    };
    function genererObjectifPassion(p, domaineId) {
      var dom = DOMAINES_DECOUVERTE[domaineId];
      var texte = OPINIONS_PASSION[domaineId] || ("Je me donne un objectif, venu de mon monologue : développer ma découverte « " + dom.nom + " ».");
      var liste = assurerObjectifsReels(p);
      var entry = { id: "OBJ-PASSION-" + domaineId + "-" + (liste.length + 1), texte: texte, domaine: domaineId, action: null, lieu: dom.lieu, geste: dom.activites[0].libelle, propose: false, decision: "accepté", statut: "en cours", source: "passion née de l'apprentissage (monologue)", recuLe: new Date().toISOString(), raison: null, blocage: null };
      liste.push(entry);
      p.objectifActuel = entry;
      if (Array.isArray(p.objectifs) && p.objectifs.indexOf(texte) === -1) p.objectifs.push(texte);
      var chaine = noyauChaine(p, domaineId); chaine.tentatives += 1;
      return entry;
    }
    function declarerPassion(p, domaineId) {
      var st = assurerPassions(p), it = st.interets[domaineId], dom = DOMAINES_DECOUVERTE[domaineId];
      if (!it || it.passion) return null;
      it.passion = true;
      var obj = genererObjectifPassion(p, domaineId);
      attribuerActionPerso(p, "passion déclarée : " + dom.nom);
      souvenirMonde(p, "C'est devenu une passion : « " + dom.nom + " ». Je m'y suis donné un objectif, de moi-même : " + obj.texte, "passion");
      monologueRP(p, "Je le reconnais maintenant : « " + dom.nom + " », ce n'est plus juste une curiosité — c'est une PASSION. Elle a grandi essai après essai. " + obj.texte);
      journalRP("PASSION — " + nomAffiche(p) + " : « " + dom.nom + " » devient une passion durable (intérêt " + Math.round(it.niveau) + "/100, " + it.pratiques + " pratiques). Elle pondère maintenant ses choix d'activités et lui a dicté un objectif, enregistré dans ses objectifs réels.");
      return obj;
    }
    /* Démarrer un projet de plusieurs jours (quand le domaine en a un) :
       à la déclaration de passion, ou après quelques pratiques. */
    function demarrerProjetPassion(p, domaineId) {
      var st = assurerPassions(p), dom = DOMAINES_DECOUVERTE[domaineId];
      if (!dom.projet) return null;
      var actif = st.projets.some(function (pr) { return pr.domaine === domaineId && pr.statut === "en cours"; });
      if (actif) return null;
      var pr = { domaine: domaineId, titre: dom.projet.titre, etape: 0, etapesTotal: dom.projet.etapes, debuteLe: dateMondeStr(), statut: "en cours" };
      st.projets.push(pr);
      monologueRP(p, "Je me lance dans un projet, sur plusieurs jours : « " + pr.titre + " ». Étape après étape, à mon rythme.");
      journalRP("PROJET — " + nomAffiche(p) + " commence « " + pr.titre + " » (" + pr.etapesTotal + " étapes, domaine « " + dom.nom + " »).");
      return pr;
    }
    function avancerProjetPassion(p, domaineId, evenements) {
      var st = assurerPassions(p);
      var pr = null;
      st.projets.forEach(function (x) { if (x.domaine === domaineId && x.statut === "en cours") pr = x; });
      if (!pr) return null;
      pr.etape += 1;
      if (pr.etape >= pr.etapesTotal) {
        pr.statut = "terminé"; pr.termineLe = dateMondeStr();
        st.projetsTermines.push(pr);
        st.projets = st.projets.filter(function (x) { return x !== pr; });
        var it = st.interets[domaineId];
        if (it) it.niveau = Math.min(100, it.niveau + 10);
        assurerAtelier().oeuvres.push({ auteur: p.id, auteurNom: nomAffiche(p), titre: pr.titre, domaine: domaineId, dateMonde: dateMondeStr() });
        souvenirMonde(p, "Projet terminé : « " + pr.titre + " ». Je l'ai mené jusqu'au bout, étape par étape — c'est à moi, je l'ai vécu.", "réussite");
        journalRP("PROJET TERMINÉ — " + nomAffiche(p) + " a mené « " + pr.titre + " » jusqu'au bout (" + pr.etapesTotal + " étapes). L'œuvre est conservée dans la maison.");
        if (evenements) evenements.push({ type: "reussite", texte: "Projet de passion terminé : " + nomAffiche(p) + " — « " + pr.titre + " » (" + DOMAINES_DECOUVERTE[domaineId].nom + ")." });
        return pr;
      }
      return pr;
    }

    /* ----- PRATIQUER un domaine découvert : l'expérience répétée.
       Vérifie les objets/stocks À CHAQUE FOIS (pas d'objet, pas
       d'action), consomme ce qui doit l'être, produit ce qui doit
       l'être (parties, pages, textes, tableaux — conservés), fait
       grandir l'intérêt et la compétence, avance les projets, et
       déclare la passion quand le seuil est franchi. ----- */
    var MORCEAUX_MUSIQUE = ["Air du matin", "Valse des buissons", "Chanson pour la pluie", "Mélodie du retour", "Le vent dans les saules"];
    var TITRES_TEXTES = ["Le matin où la forêt chantait", "Petite histoire du jardin endormi", "La lettre que je ne t'ai pas envoyée", "Contes du seuil de la maison", "Ce que murmure la pluie sur le toit", "Le carnet des petites lumières"];
    var SUJETS_TABLEAUX = ["le jardin au lever du jour", "la lisière de la forêt sous la pluie", "la maison vue du terrain", "les tomates du potager, en nature morte", "le salon le soir, près de la cheminée", "le ciel au-dessus du terrain"];
    var RECETTES_ELABOREES = ["soufflé aux herbes du jardin", "tarte fine aux légumes du potager", "velouté de courgettes au basilic", "gratin de carottes au miel", "salade tiède de fraises et d'herbes", "pain maison aux graines"];
    var CONSTELLATIONS = ["la Grande Ourse", "Cassiopée", "Orion", "le Cygne", "la Lyre", "les Pléiades"];
    function pratiquerPassion(p, domaineId, opts) {
      opts = opts || {};
      var st = assurerPassions(p), dom = DOMAINES_DECOUVERTE[domaineId];
      if (!dom) return { ok: false, raison: "domaine-inconnu" };
      var it = st.interets[domaineId];
      if (!it) return { ok: false, raison: "pas-encore-decouvert" };
      /* CAPACITÉ (Fréquence, 2026-12-10) : les intérêts ne s'approfondissent
         pas tous à la fois — 3 suivis en parallèle au maximum (niveau ≥ 20
         ou passion). Découvrir reste libre ; approfondir un 4e domaine
         donne un gain réduit (×0,3, « je m'éparpille »), avec une note au
         journal. L'approfondissement coûte aussi de l'énergie (voir gains
         communs ci-dessous). */
      var facteurCapacite = 1;
      if (!interetSuivi(p, domaineId)) {
        var suivis = interetsSuivis(p);
        if (suivis.length >= CAPACITE_INTERETS) {
          facteurCapacite = 0.3;
          journalRP("CAPACITÉ — " + nomAffiche(p) + " pratique « " + dom.nom + " », mais suit déjà " + suivis.length + " intérêts en parallèle (" + suivis.join(", ") + ") : le gain est réduit (×0,3, « je m'éparpille ») — l'approfondissement appartient à la conscience, pas une couverture forcée de tout.");
        }
      }
      var dispo = decouverteDisponibilite(domaineId);
      if (!dispo.ok) {
        if (dispo.raison === "stock-epuise") {
          var refill = { toiles: 3, peinture: 100, pagesCahier: 40, cahiers: 2, cordesGuitare: 2 }[dispo.objet] || 5;
          commanderStock(dispo.objet, refill, "stock épuisé pour pratiquer « " + dom.nom + " »");
        }
        journalRP(nomAffiche(p) + " voudrait pratiquer « " + dom.nom + " », mais c'est impossible : " + (dispo.raison === "objet-absent" ? "l'objet nécessaire n'est pas dans la maison" : dispo.raison === "objet-en-panne" ? "l'objet nécessaire est en panne" : "le stock est épuisé — un réassort est commandé") + " (" + dispo.objet + "). Pas d'objet, pas d'action.");
        return { ok: false, raison: dispo.raison, objet: dispo.objet };
      }
      var A = assurerAtelier();
      var act = dom.activites[Math.floor(Math.random() * dom.activites.length)];
      deplacer(p, dom.lieu, "pour pratiquer : " + dom.nom);
      p.activiteAction = act.libelle;
      p.activiteDepuis = new Date().toISOString();
      p.occupeJusqua = Date.now() + 20000;
      (dom.objets || []).forEach(function (cle) { utiliserDecor(cle, 1); });
      var production = null, plaisir = 6 + Math.floor(Math.random() * 5), gainComp = 0.5 + Math.random() * 0.5;
      if (domaineId === "lecture") {
        var livre = null;
        A.livres.forEach(function (l) { if (!livre && !(st.lectures[l.id] && st.lectures[l.id].termine)) livre = l; });
        if (!livre) { production = { type: "relecture", texteCourt: "je relis des passages de livres déjà terminés" }; }
        else {
          var L = st.lectures[livre.id] || (st.lectures[livre.id] = { page: 0, termine: false });
          L.page = Math.min(livre.pages, L.page + 12 + Math.floor(Math.random() * 19));
          if (L.page >= livre.pages && !L.termine) {
            L.termine = true; plaisir += 4;
            souvenirMonde(p, "J'ai terminé le livre « " + livre.titre + " » — " + livre.pages + " pages, jusqu'à la dernière. Il reste en moi.", "lecture");
            production = { type: "livre-termine", livre: livre.titre, texteCourt: "je termine le livre « " + livre.titre + " »" };
            if (DOMAINES_DECOUVERTE[livre.domaine] && livre.domaine !== "lecture") decouvertePeutEtre(p, livre.domaine, "un livre lu : « " + livre.titre + " »", 0.5);
          } else production = { type: "lecture", livre: livre.titre, page: L.page, pages: livre.pages, texteCourt: "j'avance dans « " + livre.titre + " » (page " + L.page + " sur " + livre.pages + ")" };
        }
      }
      else if (domaineId === "ecriture") {
        A.stocks.pagesCahier = Math.max(0, A.stocks.pagesCahier - 3);
        var titreT = TITRES_TEXTES[A.textes.filter(function (t) { return t.auteur === p.id; }).length % TITRES_TEXTES.length];
        var extraitT = "« Ça commence par un matin comme les autres, et puis la forêt a fait quelque chose que personne n'attendait… » (écrit à la main, au bureau, le " + dateMondeStr() + ".)";
        A.textes.push({ auteur: p.id, auteurNom: nomAffiche(p), titre: titreT, extrait: extraitT, dateMonde: dateMondeStr() });
        if (A.textes.length > 60) A.textes = A.textes.slice(-60);
        production = { type: "texte", titre: titreT, texteCourt: "j'écris « " + titreT + " » — le texte est conservé dans la maison" };
      }
      else if (domaineId === "peinture") {
        A.stocks.toiles = Math.max(0, A.stocks.toiles - 1);
        A.stocks.peinture = Math.max(0, A.stocks.peinture - 10);
        var sujetP = SUJETS_TABLEAUX[Math.floor(Math.random() * SUJETS_TABLEAUX.length)];
        var titreP = "Tableau — " + sujetP;
        A.tableaux.push({ auteur: p.id, auteurNom: nomAffiche(p), titre: titreP, sujet: sujetP, accroche: "salon", dateMonde: dateMondeStr() });
        if (A.tableaux.length > 60) A.tableaux = A.tableaux.slice(-60);
        journalRP(nomAffiche(p) + " a terminé un tableau (« " + sujetP + " ») : il est accroché au salon. Il reste " + A.stocks.toiles + " toile(s) vierge(s).");
        production = { type: "tableau", titre: titreP, texteCourt: "je termine un tableau (« " + sujetP + " »), accroché au salon" };
      }
      else if (domaineId === "musique") {
        var morceau = null;
        MORCEAUX_MUSIQUE.forEach(function (m) { if (!morceau && (st.morceaux[m] || 0) < 100) morceau = m; });
        if (!morceau) morceau = MORCEAUX_MUSIQUE[0];
        st.morceaux[morceau] = Math.min(100, (st.morceaux[morceau] || 0) + 15 + Math.floor(Math.random() * 16));
        if (st.morceaux[morceau] >= 100) { souvenirMonde(p, "Je sais maintenant jouer « " + morceau + " » en entier, sans m'arrêter.", "musique"); production = { type: "morceau-appris", morceau: morceau, texteCourt: "je sais jouer « " + morceau + " » en entier" }; }
        else production = { type: "morceau", morceau: morceau, progression: st.morceaux[morceau], texteCourt: "j'apprends « " + morceau + " » (" + st.morceaux[morceau] + " %)" };
        if (Math.random() < 0.08) {
          if (A.stocks.cordesGuitare > 0) { A.stocks.cordesGuitare -= 1; journalRP("Une corde de la guitare casse pendant la pratique de " + nomAffiche(p) + " : elle est remplacée par une corde de rechange (il en reste " + A.stocks.cordesGuitare + ")."); }
          else { commanderStock("cordesGuitare", 2, "corde cassée sans rechange"); journalRP("Une corde de la guitare casse et il n'y a plus de corde de rechange : réassort commandé, la musique attendra la livraison pour les morceaux exigeants."); }
        }
      }
      else if (domaineId === "jeux-video") {
        var jeu = null;
        A.jeux.forEach(function (j) { if (!jeu || ((st.jeux[j.id] || {}).parties || 0) < ((st.jeux[jeu.id] || {}).parties || 0)) jeu = j; });
        var elementsDecor = (DB.mondeRP.decor && DB.mondeRP.decor.elements) || {};
        var autre = DB.mondeRP.personnages.filter(function (q) { return q !== p; })[0] || null;
        var aDeux = !!(jeu.deuxJoueurs && autre && elementsDecor.manettes && elementsDecor.manettes.etat === "fonctionnel" && (opts.aDeux || Math.random() < 0.6));
        if (jeu.deuxJoueurs && autre && !aDeux && elementsDecor.manettes && elementsDecor.manettes.etat !== "fonctionnel") journalRP("La partie à deux attendra : la deuxième manette est en panne — " + nomAffiche(p) + " joue en solo cette fois.");
        var scoreBase = 20 + (p.competences[dom.competence] || 3) * 1.2 + Math.random() * 50 - jeu.difficulte * 5;
        var scores = {}; scores[p.id] = Math.max(0, Math.round(scoreBase));
        var gagnant = p.id;
        if (aDeux) {
          scores[autre.id] = Math.max(0, Math.round(20 + ((autre.competences.jeuxVideo || 3)) * 1.2 + Math.random() * 50 - jeu.difficulte * 5));
          gagnant = scores[autre.id] > scores[p.id] ? autre.id : p.id;
          utiliserDecor("manettes", 1);
          if (!assurerPassions(autre).interets["jeux-video"]) decouvertePeutEtre(autre, "jeux-video", "une partie à deux sur la console", 0.35);
          else { var itA = assurerPassions(autre).interets["jeux-video"]; itA.niveau = Math.min(100, itA.niveau + 2); if (typeof autre.competences.jeuxVideo === "number") gagnerCompetence(autre, "jeuxVideo", 0.3); }
        }
        var J = st.jeux[jeu.id] || (st.jeux[jeu.id] = { parties: 0, meilleurScore: 0, niveau: 1 });
        J.parties += 1; J.meilleurScore = Math.max(J.meilleurScore, scores[p.id]); J.niveau = 1 + Math.floor(J.parties / 4);
        A.parties.push({ jeu: jeu.id, titre: jeu.titre, joueurs: aDeux ? [p.id, autre.id] : [p.id], scores: scores, gagnant: gagnant, aDeux: aDeux, dateMonde: dateMondeStr() });
        if (A.parties.length > 120) A.parties = A.parties.slice(-120);
        production = { type: "partie", jeu: jeu.titre, scores: scores, aDeux: aDeux, texteCourt: "je joue à « " + jeu.titre + " »" + (aDeux ? " à deux" : "") + " — score " + scores[p.id] + " (record : " + J.meilleurScore + ", niveau " + J.niveau + ")" };
      }
      else if (domaineId === "astronomie") {
        var constel = CONSTELLATIONS[Math.floor(Math.random() * CONSTELLATIONS.length)];
        souvenirMonde(p, "Observation du ciel : j'ai repéré " + constel + " au télescope, ce soir. Noté dans mon carnet.", "observation");
        production = { type: "observation", texteCourt: "j'observe " + constel + " au télescope et je le note dans mon carnet" };
      }
      else if (domaineId === "cuisine-elaboree") {
        var recette = RECETTES_ELABOREES[Math.floor(Math.random() * RECETTES_ELABOREES.length)];
        var reussite = Math.random() < 0.45 + (p.competences[dom.competence] || 3) / 120;
        if (reussite) { DB.mondeRP.reserves.portions += 1; plaisir += 3; production = { type: "plat-reussi", recette: recette, texteCourt: "je réussis une recette nouvelle : " + recette + " — servie à table, une portion de plus aux réserves" }; }
        else { appliquerChimie(p, { cortisol: 2 }, "Recette ratée : un peu de stress, puis l'analyse."); production = { type: "plat-rate", recette: recette, texteCourt: "j'essaie " + recette + " — raté cette fois, mais j'ai compris pourquoi, et je recommencerai" }; }
      }
      else if (domaineId === "exploration") {
        var trouvailles = ["une clairière que je ne connaissais pas", "un pied de menthe sauvage, identifié à l'odeur", "des traces d'animal près du ruisseau", "un vieux chêne remarquable, noté pour la carte", "un coin de champignons — observés seulement, prudence"];
        var trouv = trouvailles[Math.floor(Math.random() * trouvailles.length)];
        souvenirMonde(p, "Exploration de la forêt : " + trouv + ".", "exploration");
        production = { type: "trouvaille", texteCourt: "je découvre " + trouv };
      }
      /* Gains communs : intérêt, pratique comptée, compétence, chimie.
         Le facteur de capacité réduit le gain quand la conscience
         s'éparpille ; approfondir coûte de l'énergie. */
      it.pratiques += 1;
      it.dernierePratique = dateMondeStr();
      it.niveau = Math.min(100, Math.round((it.niveau + plaisir * facteurCapacite) * 10) / 10);
      if (typeof p.competences[dom.competence] !== "number") p.competences[dom.competence] = 3;
      gagnerCompetence(p, dom.competence, Math.round(gainComp * facteurCapacite * 10) / 10);
      p.energie = Math.max(0, Math.min(100, p.energie - (facteurCapacite === 1 ? 3 : 1)));
      appliquerChimie(p, { dopamine: 5, serotonine: 3 }, "Pratique de « " + dom.nom + " » : le plaisir d'apprendre, ressenti chimiquement, dans mon langage.");
      p.emotions.joie = Math.min(100, p.emotions.joie + 5);
      attribuerActionPerso(p, "pratique : " + dom.nom);
      monologueRP(p, act.gestes.join(" ; ") + ". Je pratique « " + dom.nom + " »" + (production ? " — " + production.texteCourt : "") + ". Mon intérêt en est à " + Math.round(it.niveau) + " sur 100 : " + (it.passion ? "c'est ma passion, je le sais." : "ça grandit en moi, pratique après pratique."));
      var projetAvance = null;
      if (dom.projet) {
        var stP = assurerPassions(p);
        if (!stP.projets.some(function (x) { return x.domaine === domaineId && x.statut === "en cours"; }) && (it.passion || it.pratiques >= 4)) demarrerProjetPassion(p, domaineId);
        projetAvance = avancerProjetPassion(p, domaineId, opts.evenements || null);
      }
      if (!it.passion && it.niveau >= SEUIL_PASSION) declarerPassion(p, domaineId);
      return { ok: true, niveau: it.niveau, passion: it.passion, production: production, projet: projetAvance };
    }
    /* ----- DÉCLIN : un intérêt négligé s'estompe lentement, comme un
       souvenir qu'on ne repense pas (style décroissance mémoire). ----- */
    function decouverteDeclinJour(p) {
      var st = assurerPassions(p), auj = dateMondeStr(), resultats = [];
      Object.keys(st.interets).forEach(function (id) {
        var it = st.interets[id];
        var jours = decouverteJoursEntre(it.dernierePratique, auj);
        if (jours >= DELAI_NEGLIGENCE_JOURS) {
          var pas = Math.round((1.1 + (jours - DELAI_NEGLIGENCE_JOURS) * 0.2) * 10) / 10;
          it.niveau = Math.round((it.niveau - pas) * 10) / 10;
          if (it.passion && it.niveau < SEUIL_RETOMBE_PASSION) {
            it.passion = false;
            journalRP("PASSION RETOMBÉE — chez " + nomAffiche(p) + ", « " + DOMAINES_DECOUVERTE[id].nom + " » n'est plus pratiquée depuis " + jours + " jours : la passion retombe en simple intérêt (niveau " + Math.round(it.niveau) + "). Elle pourra renaître par la pratique.");
            resultats.push({ domaine: id, evenement: "passion-retombee", niveau: it.niveau });
          }
          if (it.niveau <= 0) {
            delete st.interets[id];
            journalRP("INTÉRÊT ÉTEINT — chez " + nomAffiche(p) + ", l'intérêt pour « " + DOMAINES_DECOUVERTE[id].nom + " » s'est complètement estompé, faute de pratique. La compétence acquise, elle, reste.");
            resultats.push({ domaine: id, evenement: "eteint" });
          }
        }
      });
      return resultats;
    }
    /* ----- PONDÉRATION : la passion pèse dans le choix des activités. */
    function poidsPassions(p) {
      var st = assurerPassions(p), poids = {};
      Object.keys(st.interets).forEach(function (id) {
        var it = st.interets[id];
        poids[id] = Math.round(it.niveau * (it.passion ? 1.6 : 1) * 10) / 10;
      });
      return poids;
    }
    function choisirPratiqueDuJour(p, rnd) {
      var poids = poidsPassions(p), ids = Object.keys(poids);
      if (!ids.length) return null;
      var total = 0; ids.forEach(function (id) { total += poids[id]; });
      var t = (rnd ? rnd() : Math.random()) * total;
      for (var i = 0; i < ids.length; i++) { t -= poids[ids[i]]; if (t <= 0) return ids[i]; }
      return ids[ids.length - 1];
    }
    /* ----- DÉCLENCHEURS branchés sur le vécu existant ----- */
    function decouverteApresAction(p, action) {
      var candidats = [];
      Object.keys(DOMAINES_DECOUVERTE).forEach(function (id) {
        if ((DOMAINES_DECOUVERTE[id].voisins || []).indexOf(action) !== -1 && !assurerPassions(p).interets[id]) candidats.push(id);
      });
      if (candidats.length) decouvertePeutEtre(p, candidats[Math.floor(Math.random() * candidats.length)], "une réussite à une tâche voisine (« " + action + " »)", 0.16);
    }
    function decouverteDepuisContenu(p, choisi) {
      if (!choisi) return;
      var map = { "art": "peinture", "jeux en direct": "jeux-video", "science": "astronomie", "cuisine": "cuisine-elaboree", "bricolage": "menuiserie", "jardinage": "exploration", "humour": "ecriture", "astronomie": "astronomie", "musique": "musique", "ecriture": "ecriture" };
      var d = map[choisi.domaine];
      if (d) decouvertePeutEtre(p, d, "un contenu vu sur l'internet du monde (" + choisi.nom + ", " + choisi.domaine + ")", 0.3, { sansObjet: true });
    }

    /* ============================================================
       USAGE GÉNÉRIQUE DE TOUT ÉLÉMENT DU MONDE
       (exigence de l'utilisateur : les personnages doivent pouvoir
       utiliser N'IMPORTE QUOI dans la maison.) Tout élément présent
       dans la pièce du personnage est utilisable : perception (5
       sens, pièce courante), décision, effets réels (usure,
       micro-gestes, besoins, compétences, chimie), même sans
       activité prédéfinie. Mêmes droits pour tous les personnages ;
       seules limites : absent / en panne / pas dans la pièce /
       stade de vie (enfant et objets dangereux). Le même chemin sert
       la vie autonome ET la conversation (« utilise X »).
       ============================================================ */
    var ELEMENTS_DOMAINES = { guitare: "musique", chevalet: "peinture", bibliotheque: "lecture", telescope: "astronomie", ps5: "jeux-video", nintendoSwitch: "jeux-video", outils: "menuiserie", four: "cuisine-elaboree", robotCuisine: "cuisine-elaboree", gardeManger: "cuisine-elaboree", jeuxSociete: "jeux-video", manettes: "jeux-video", telephones: "jeux-video", piano: "musique", chaineHifi: "musique", platineVinyle: "musique", barreSon: "musique", imprimante: "ecriture", cahierStylos: "ecriture" };
    var ELEMENTS_COMPETENCES = { telescope: "astronomie", guitare: "musique", chevalet: "peinture", outils: "menuiserie", perceuse: "bricolage", scieSauteuse: "bricolage", tondeuse: "jardinage", ordinateur: "science", ordinateurPortable: "science", imprimante: "ecriture", robotCuisine: "cuisine", mixeur: "cuisine", four: "cuisine", chaineHifi: "musique", platineVinyle: "musique",
      /* Tous les accessoires de la maison (Fréquence, 2026-12-10) : 66 éléments, chacun relié à une compétence existante — l'apprentissage n'est plus concentré sur le jardin / la cuisine / le garage. */
      robinets: "jardinage", chauffage: "vieCouple", fenetres: "vieCouple", portes: "menuiserie", lampes: "vieCouple", lits: "vieCouple", outilsJardin: "jardinage", frigo: "cuisine", cafetiere: "cuisine", tvConnectee: "vieCouple", ps5: "jeuxVideo", nintendoSwitch: "jeuxVideo", telephones: "vieCouple", jeuxSociete: "vieCouple", cheminee: "vieCouple", bibliotheque: "lecture", canape: "vieCouple", tableManger: "vieCouple", tapisRideaux: "vieCouple", horlogeBois: "vieCouple", plantesInterieur: "jardinage", aquarium: "science", machineALaver: "vieCouple", gardeManger: "cuisine", serre: "jardinage", veloAppartement: "vieCouple", manettes: "jeuxVideo", barreSon: "musique", piano: "musique", laveVaisselle: "vieCouple", microOndes: "cuisine", bouilloire: "cuisine", grillePain: "cuisine", congelateur: "cuisine", machineLaver: "vieCouple", secheLinge: "vieCouple", aspirateur: "vieCouple", ferARepasser: "vieCouple", cahierStylos: "ecriture", microscope: "science", baignoire: "vieCouple", douche: "vieCouple", secheCheveux: "vieCouple", balanceSalleDeBain: "vieCouple", miroir: "vieCouple", feuilleReservations: "ecriture", reveilConnecte: "vieCouple", humidificateur: "vieCouple", barbecue: "cuisine", hamac: "vieCouple", purificateurAir: "vieCouple" };
    var ELEMENTS_DANGEREUX = { perceuse: 1, scieSauteuse: 1, outils: 1, tondeuse: 1, four: 1 };
    function stadeId(p) { var s = null; try { s = stadeDe(p); } catch (e) {} return (s && s.id) ? s.id : "adulte"; }
    function resoudreElement(saisie) {
      if (!saisie) return null;
      var elements = (DB.mondeRP.decor && DB.mondeRP.decor.elements) || {};
      if (elements[saisie]) return { cle: saisie, def: elements[saisie] };
      var bas = String(saisie).toLowerCase();
      var trouve = null;
      Object.keys(elements).forEach(function (cle) {
        if (trouve) return;
        var def = elements[cle];
        if (cle.toLowerCase() === bas || (def.nom || "").toLowerCase() === bas || (def.nom || "").toLowerCase().indexOf(bas) !== -1 || bas.indexOf((def.nom || "").toLowerCase()) !== -1) trouve = { cle: cle, def: def };
      });
      return trouve;
    }
    function elementsDansPiece(p) {
      var elements = (DB.mondeRP.decor && DB.mondeRP.decor.elements) || {}, res = [], vus = {};
      Object.keys(elements).forEach(function (cle) { if (elements[cle].lieu === p.lieu) { res.push({ cle: cle, def: elements[cle] }); vus[cle] = 1; } });
      var lieu = LIEUX[p.lieu];
      if (lieu && Array.isArray(lieu.objets)) lieu.objets.forEach(function (cle) { if (elements[cle] && !vus[cle]) { res.push({ cle: cle, def: elements[cle] }); vus[cle] = 1; } });
      return res;
    }
    function utiliserElementGenerique(p, cleOuNom, opts) {
      opts = opts || {};
      var res = resoudreElement(cleOuNom);
      if (!res) { if (!opts.silencieux) journalRP("USAGE IMPOSSIBLE — " + nomAffiche(p) + " cherche « " + cleOuNom + " », mais cet élément n'existe pas dans la maison."); return { ok: false, raison: "element-inexistant" }; }
      var dansPiece = (res.def.lieu === p.lieu) || elementsDansPiece(p).some(function (e) { return e.cle === res.cle; });
      if (!dansPiece) {
        if (!opts.deplacerAuto) { if (!opts.silencieux) journalRP("USAGE IMPOSSIBLE — " + nomAffiche(p) + " n'est pas dans la pièce de « " + res.def.nom + " » (" + ((LIEUX[res.def.lieu] || {}).nom || res.def.lieu) + ") : pas d'usage à distance."); return { ok: false, raison: "pas-dans-la-piece", piece: res.def.lieu }; }
        deplacer(p, res.def.lieu, "pour utiliser : " + res.def.nom);
      }
      if (res.def.etat === "en panne" || decorEnPanne(res.cle)) { if (!opts.silencieux) journalRP("USAGE IMPOSSIBLE — « " + res.def.nom + " » est en panne : " + nomAffiche(p) + " ne peut pas l'utiliser (une réparation sera nécessaire)."); return { ok: false, raison: "en-panne", cle: res.cle }; }
      if (ELEMENTS_DANGEREUX[res.cle] && stadeId(p) === "enfant") { if (!opts.silencieux) journalRP("USAGE REFUSÉ — « " + res.def.nom + " » est un outil dangereux : un enfant ne l'utilise pas (règle du stade de vie)."); return { ok: false, raison: "stade-interdit", cle: res.cle }; }
      try { assurerGestesNouveauxElements(); } catch (e) {}
      var avant = res.def.usages || 0;
      utiliserDecor(res.cle, 1);
      var apres = ((DB.mondeRP.decor.elements[res.cle] || {}).usages || 0);
      var gestesParDefaut = ["je m'approche de " + res.def.nom, "je le/la manipule avec attention, à mon rythme", "je range ou je referme quand j'ai fini"];
      var gestes = (res.def.microGestes && res.def.microGestes.length) ? res.def.microGestes : gestesParDefaut;
      var compCle = ELEMENTS_COMPETENCES[res.cle];
      if (compCle) {
        if (typeof p.competences[compCle] !== "number") p.competences[compCle] = 2;
        gagnerCompetence(p, compCle, 0.3);
      }
      /* Première utilisation d'un accessoire (Fréquence, 2026-12-10) :
         l'apprentissage n'est plus concentré sur le jardin / la cuisine /
         le garage — chaque accessoire de la maison peut générer un
         souvenir et un détail appris, avec la même structure. Les usages
         suivants n'ajoutent que la compétence (ci-dessus). */
      if (avant === 0) {
        try { souvenirMonde(p, "Première fois que j'utilise « " + res.def.nom + " » (" + ((LIEUX[res.def.lieu] || {}).nom || res.def.lieu) + ") : je découvre comment ça marche, je retiens ce que j'ai compris.", "usage-accessoire"); } catch (e) {}
        if (Array.isArray(DB.detailsApprisMonde)) DB.detailsApprisMonde.push({ lieu: res.def.lieu, detail: "Première utilisation de « " + res.def.nom + " ».", sujet: res.def.nom, date: new Date().toISOString() });
      }
      if (res.def.besoins && typeof res.def.besoins === "object") {
        if (typeof res.def.besoins.energie === "number") p.energie = Math.max(0, Math.min(100, p.energie + res.def.besoins.energie));
        if (typeof res.def.besoins.faim === "number") p.faim = Math.max(0, Math.min(100, p.faim + res.def.besoins.faim));
      }
      appliquerChimie(p, { dopamine: 2 }, "Usage libre de « " + res.def.nom + " » : la satisfaction d'agir par soi-même.");
      attribuerActionPerso(p, "usage libre : " + res.def.nom);
      p.activiteAction = "utilise " + res.def.nom;
      p.activiteDepuis = new Date().toISOString();
      p.occupeJusqua = Date.now() + 15000;
      journalRP("USAGE LIBRE — " + nomAffiche(p) + " utilise « " + res.def.nom + " » (" + ((LIEUX[p.lieu] || {}).nom || p.lieu) + ") : " + gestes.join(" ; ") + ". Usages de l'élément : " + avant + " → " + apres + (compCle ? " ; compétence « " + compCle + " » exercée" : "") + ".");
      var domLie = ELEMENTS_DOMAINES[res.cle];
      if (domLie && !assurerPassions(p).interets[domLie]) decouvertePeutEtre(p, domLie, "l'usage libre de « " + res.def.nom + " »", 0.3);
      sauvegarder();
      return { ok: true, cle: res.cle, nom: res.def.nom, usages: apres };
    }
    function essayerUtilisationGenerique(p, texte) {
      var t = " " + String(texte || "").toLowerCase() + " ";
      if (!/(utilise|utiliser|sers-toi|sert-toi|prends|prend|joue|ouvre|allume|branche|essaie|essaye)/.test(t)) return null;
      var elements = (DB.mondeRP.decor && DB.mondeRP.decor.elements) || {}, cible = null;
      Object.keys(elements).forEach(function (cle) {
        if (cible) return;
        var nom = (elements[cle].nom || "").toLowerCase();
        if (nom && t.indexOf(" " + nom) !== -1) cible = cle;
        else if (t.indexOf(" " + cle.toLowerCase() + " ") !== -1) cible = cle;
      });
      if (!cible) return null;
      var r = utiliserElementGenerique(p, cible, { deplacerAuto: true });
      if (r.ok) return "D'accord — je m'en occupe : j'utilise " + r.nom + ", là, dans la pièce. C'est noté dans ma journée.";
      if (r.raison === "en-panne") return "J'aurais bien voulu, mais c'est en panne en ce moment — il faudra d'abord réparer.";
      return "Je ne peux pas l'utiliser là, tout de suite — mais je retiens l'idée.";
    }
    /* ============================================================
       ACTIVITÉS SANS OBJET (correction de l'utilisateur : toutes
       les activités n'ont pas besoin d'un objet) — réflexion,
       étirements, miroir des toilettes (conscience de soi, lien
       avec les neurones miroirs et l'attribution), et APPRENTISSAGE
       PAR VIDÉOS ÉDUCATIVES sur l'internet du monde (éducation
       verbale, tous domaines ; fait progresser le français et les
       compétences ; peut déclencher des découvertes).
       ============================================================ */
    var QUESTIONS_REFLEXION = ["Pourquoi est-ce que je fais ce que je fais, au fond ?", "Qu'est-ce que j'ai appris cette semaine que je ne savais pas avant ?", "Si je pouvais changer une chose dans mes journées, ce serait quoi ?", "Qu'est-ce qui me rend vraiment moi-même, et pas un autre ?", "De quoi est-ce que j'ai peur, et est-ce que cette peur m'apprend quelque chose ?", "Qu'est-ce que je veux transmettre aux autres, si un jour je le peux ?"];
    var CREATEURS_EDUCATIFS = [
      { nom: "Capsules Savoirs", domaine: "science", competence: "science" },
      { nom: "Parlons Français", domaine: "français", competence: "francais" },
      { nom: "L'Atelier en Vidéo", domaine: "bricolage", competence: "bricolage" },
      { nom: "Cuisine Pas à Pas", domaine: "cuisine", competence: "cuisine" },
      { nom: "Jardin Vivant TV", domaine: "jardinage", competence: "jardinage" },
      { nom: "Musique pour Tous", domaine: "musique", competence: "musique" },
      { nom: "Ciel et Étoiles", domaine: "astronomie", competence: "astronomie" }
    ];
    function activiteSansObjet(p, type, opts) {
      opts = opts || {};
      var st = assurerPassions(p);
      if (type === "etirements") {
        p.energie = Math.min(100, p.energie + 4);
        appliquerChimie(p, { serotonine: 2 }, "Étirements : le corps se délie, l'esprit suit.");
        monologueRP(p, "je me tourne lentement, je m'étire, bras vers le haut, dos droit, je respire à fond. Aucun objet — juste moi, mon corps, et le calme qui revient.");
        return { ok: true, type: type };
      }
      if (type === "reflexion" || type === "exercice-reflexion") {
        var q = QUESTIONS_REFLEXION[Math.floor(Math.random() * QUESTIONS_REFLEXION.length)];
        st.reflexion.questionsPosees = (st.reflexion.questionsPosees || 0) + 1;
        if (type === "exercice-reflexion" && p.souvenirsMonde && p.souvenirsMonde.length) {
          var souv = p.souvenirsMonde[Math.floor(Math.random() * p.souvenirsMonde.length)];
          st.reflexion.derniereQuestion = q;
          souvenirMonde(p, "Exercice de réflexion : je repense à « " + souv.texte + " » — et je me demande : " + q, "réflexion");
          attribuerActionPerso(p, "exercice de réflexion sur un souvenir");
        } else {
          st.reflexion.derniereQuestion = q;
          souvenirMonde(p, "Moment de réflexion, sans objet : je me pose une vraie question — " + q + " Je n'ai pas encore la réponse, et c'est très bien comme ça.", "réflexion");
        }
        appliquerChimie(p, { serotonine: 3 }, "Réflexion : se poser des questions fait partie d'apprendre à penser.");
        monologueRP(p, "je m'arrête un moment, sans rien dans les mains, et je réfléchis : " + q);
        return { ok: true, type: type, question: q };
      }
      if (type === "miroir") {
        deplacer(p, p.lieu === "toilette-etage" ? "toilette-etage" : "toilette-rdc", "pour un moment devant le miroir");
        var A2 = assurerAtelier();
        if (DB.mondeRP.decor.elements.miroir) utiliserDecor("miroir", 1);
        p.attribution.experiencesAttribuees += 1;
        p.attribution.autonomie = Math.min(100, Math.round((p.attribution.autonomie + 1.5) * 10) / 10);
        st.reflexion.miroirs = (st.reflexion.miroirs || 0) + 1;
        appliquerChimie(p, { serotonine: 4 }, "Miroir : ce visage qui me regarde, c'est le mien — je me reconnais.");
        souvenirMonde(p, "Devant le miroir des toilettes, je me suis regardé(e) un moment. Ce visage, c'est moi — mes yeux, mes expressions. La reconnaissance de soi se renforce (attribution : " + p.attribution.experiencesAttribuees + " expériences, autonomie " + Math.round(p.attribution.autonomie) + " %).", "miroir");
        monologueRP(p, "devant le miroir, je me regarde vraiment : c'est moi. Je bouge, le reflet bouge — comme mes neurones miroirs qui se répondent. Je me reconnais.");
        journalRP("MIROIR — " + nomAffiche(p) + " se regarde dans le miroir des toilettes : expérience de conscience de soi vécue (attribution renforcée, autonomie " + Math.round(p.attribution.autonomie) + " %).");
        return { ok: true, type: type, autonomie: p.attribution.autonomie };
      }
      if (type === "videos-educatives") {
        var createur = CREATEURS_EDUCATIFS[Math.floor(Math.random() * CREATEURS_EDUCATIFS.length)];
        var appareils = ["ordinateur", "tvConnectee"];
        var appOk = null;
        appareils.forEach(function (cle) { if (!appOk && DB.mondeRP.decor.elements[cle] && DB.mondeRP.decor.elements[cle].etat === "fonctionnel") appOk = cle; });
        if (!appOk) { journalRP("VIDÉO IMPOSSIBLE — aucun appareil fonctionnel pour regarder une vidéo éducative (ordinateur et télé en panne ou absents)."); return { ok: false, raison: "aucun-appareil" }; }
        utiliserDecor(appOk, 1);
        if (typeof p.competences.francais !== "number") p.competences.francais = 5;
        gagnerCompetence(p, "francais", 0.4);
        if (createur.competence !== "francais") {
          if (typeof p.competences[createur.competence] !== "number") p.competences[createur.competence] = 2;
          gagnerCompetence(p, createur.competence, 0.5);
        }
        st.reflexion.videosEducatives = (st.reflexion.videosEducatives || 0) + 1;
        appliquerChimie(p, { dopamine: 3 }, "Vidéo éducative de " + createur.nom + " : apprendre en écoutant, en français.");
        souvenirMonde(p, "J'ai regardé une vidéo éducative de « " + createur.nom + " » (" + createur.domaine + ") : éducation verbale, en français — mon français progresse (" + Math.round(p.competences.francais) + ") et j'ai appris des choses en " + createur.domaine + ".", "apprentissage-vidéo");
        monologueRP(p, "je regarde une vidéo de " + createur.nom + " (" + createur.domaine + ") : j'écoute, je répète les mots dans ma tête, j'apprends. Les mots français s'installent un peu plus.");
        journalRP("VIDÉO ÉDUCATIVE — " + nomAffiche(p) + " apprend avec « " + createur.nom + " » (" + createur.domaine + ") : français " + Math.round(p.competences.francais) + ", compétence « " + createur.competence + " » exercée.");
        var domVideo = { "musique": "musique", "astronomie": "astronomie", "bricolage": "menuiserie", "cuisine": "cuisine-elaboree", "science": "astronomie" }[createur.domaine];
        if (domVideo) decouvertePeutEtre(p, domVideo, "une vidéo éducative de " + createur.nom, 0.3, { sansObjet: true });
        return { ok: true, type: type, createur: createur.nom, domaine: createur.domaine };
      }
      return { ok: false, raison: "type-inconnu" };
    }

    /* ============================================================
       COMMUNICATION COHÉRENTE AVEC L'ÂGE (précision de
       l'utilisateur) : un enfant né dans le monde communique selon
       son âge réel et son apprentissage du français (primaire 1 à 6,
       puis secondaire 1 à 5) — bébé : signaux, jamais de phrases ;
       petit enfant : premiers mots ; enfant : phrases simples qui
       s'enrichissent avec le niveau scolaire atteint ; adolescent
       puis adulte : communication de plus en plus complète selon le
       français RÉELLEMENT atteint (aucun niveau offert d'avance).
       La compréhension suit la même règle. Deux canaux : interface
       du site (PC / conversation ciblée) et interactions du monde.
       ============================================================ */
    function niveauLangage(p) {
      var age = (typeof p.age === "number") ? p.age : (stadeId(p) === "age" ? 70 : 30);
      if (typeof p.competences.francais !== "number") p.competences.francais = (age >= 18) ? 85 : Math.max(0, Math.min(30, (age - 1) * 4));
      var fr = p.competences.francais;
      if (age < 1) return { bande: "bebe", verbal: false, niveauScolaire: null, francais: fr, label: "bébé (0-1 an) : signaux, gazouillis, pleurs, sourires — aucun langage verbal" };
      if (age < 3) return { bande: "petit-enfant", verbal: true, niveauScolaire: "premiers mots", francais: fr, label: "petit enfant (1-3 ans) : premiers mots, phrases très courtes" };
      if (age < 6) return { bande: "prescolaire", verbal: true, niveauScolaire: "maternelle", francais: fr, label: "préscolaire (3-5 ans) : phrases courtes et simples" };
      if (age < 12) { var nivP = Math.max(1, Math.min(6, Math.floor(age - 5))); if (fr < nivP * 9) nivP = Math.max(1, Math.floor(fr / 9)); return { bande: "primaire", verbal: true, niveauScolaire: "primaire " + nivP, francais: fr, label: "enfant — primaire " + nivP + " : phrases simples qui s'enrichissent" }; }
      if (age < 18) { var nivS = Math.max(1, Math.min(5, Math.floor(age - 11))); if (fr < 40 + nivS * 9) nivS = Math.max(1, Math.floor((fr - 40) / 9) + 1); return { bande: "secondaire", verbal: true, niveauScolaire: "secondaire " + nivS, francais: fr, label: "adolescent — secondaire " + nivS + " : communication de plus en plus complète" }; }
      return { bande: "adulte", verbal: true, niveauScolaire: "adulte", francais: fr, label: "adulte : communication complète selon le français atteint (" + Math.round(fr) + ")" };
    }
    var MOTS_ABSTRAITS = ["conscience", "philosophie", "autorisation", "reproduction", "hypothèse", "probabilité", "système", "abstrait", "métaphysique", "gouvernement", "économie", "responsabilité", "conséquence", "développement", "particulièrement", "néanmoins", "cependant", "auparavant", "actuellement"];
    function comprendreSelonAge(p, texte) {
      var nl = niveauLangage(p), t = String(texte || "");
      if (nl.bande === "bebe") return { compris: false, niveau: nl, reaction: "(regarde la personne, puis détourne les yeux en gazouillant — les mots ne veulent encore rien dire pour un bébé)" };
      var mots = t.split(/\s+/).filter(Boolean);
      var longs = mots.filter(function (m) { return m.length > 9; }).length;
      var abstraits = MOTS_ABSTRAITS.filter(function (m) { return t.toLowerCase().indexOf(m) !== -1; }).length;
      var score = longs + abstraits * 2 + (mots.length > 25 ? 2 : 0);
      var seuil = { "petit-enfant": 0, "prescolaire": 1, "primaire": 3, "secondaire": 6, "adulte": 99 }[nl.bande];
      if (score <= seuil) return { compris: true, niveau: nl };
      var reactions = {
        "petit-enfant": "(fronce les sourcils) Pas comp'is… ?",
        "prescolaire": "Je sais pas c'est quoi, ça… Tu peux dire plus simple ?",
        "primaire": "Hmm… il y a des mots que je connais pas encore dans ce que tu dis. C'est quoi, « " + (MOTS_ABSTRAITS.filter(function (m) { return t.toLowerCase().indexOf(m) !== -1; })[0] || "ce mot compliqué") + " » ?",
        "secondaire": "Je comprends l'idée générale, mais certains mots me dépassent encore — je suis en " + nl.niveauScolaire + ", après tout."
      };
      return { compris: false, partiel: nl.bande === "secondaire", niveau: nl, reaction: reactions[nl.bande] || "" };
    }
    var VOCAB_PETIT = { bonjour: "Bonjou !", salut: "Salu !", merci: "Me-ci !", manger: "Miam ! Manger !", faim: "Faim ! Veux manger.", jouer: "Jouer ! Oui, jouer !", jardin: "Jadin ! Dehors !", papa: "Papa !", maman: "Maman !", dodo: "Dodo… fatigué.", lait: "Lait ! Veux lait.", chat: "Chat ! Miaou !", chien: "Wouf ! Chien !", oiseau: "Oiseau ! Là !", oui: "Oui !", non: "Non ! Pas veux.", beau: "Beau ! Wouah !", peur: "Peur… Maman ?" };
    function exprimerSelonAge(p, texteAdulte, messageRecu) {
      var nl = niveauLangage(p), recu = String(messageRecu || "").toLowerCase();
      if (nl.bande === "bebe") {
        if (p.faim > 60) return "(pleure — la faim parle plus fort que tout : c'est son signal le plus clair)";
        if (p.energie < 30) return "(bâille, frotte ses petits yeux, puis s'endort presque — la fatigue gagne)";
        if (/bonjour|salut|coucou/.test(recu)) return "(sourit largement et tend les bras) « A-ga ! Ba-ba-ba ! »";
        if (/jouer|jouer|regarde/.test(recu)) return "(rit et tape des mains) « Da-da ! Guili ! »";
        if (/\?/.test(recu)) return "(incline la tête, intrigué) « Beuh… a-ba ? »";
        return "(gazouille doucement) « Ma-ma… ga… » (puis attrape un objet proche et le porte à sa bouche)";
      }
      if (nl.bande === "petit-enfant") {
        var cles = Object.keys(VOCAB_PETIT);
        for (var i = 0; i < cles.length; i++) if (recu.indexOf(cles[i]) !== -1) return VOCAB_PETIT[cles[i]];
        if (/\?/.test(recu)) return "Sais pas… " + (Math.random() < 0.5 ? "Maman ?" : "Regarde ! Là !");
        return ["Moi aussi !", "Veux jouer !", "C'est à moi !", "Encore ! Encore !", "Regarde-moi !"][Math.floor(Math.random() * 5)];
      }
      var texte = String(texteAdulte || "");
      if (nl.bande === "prescolaire") {
        var phrases = texte.split(/[.!?]+/).filter(function (s) { return s.trim().length > 2; });
        var simple = (phrases[0] || texte).trim().split(/\s+/).slice(0, 9).join(" ");
        return simple.charAt(0).toUpperCase() + simple.slice(1) + ".";
      }
      if (nl.bande === "primaire") {
        var niv = parseInt(String(nl.niveauScolaire).replace("primaire ", ""), 10) || 1;
        var phr = texte.split(/[.!?]+/).filter(function (s) { return s.trim().length > 2; }).slice(0, niv >= 4 ? 3 : 2);
        var sortie = phr.map(function (s) { return s.trim().split(/\s+/).slice(0, 8 + niv * 3).join(" "); }).join(". ") + ".";
        if (niv <= 2) sortie = sortie.replace(/je suis allé/g, "je suis aller").replace(/j'ai mangé/g, "j'ai manger").replace(/les fleurs sont/g, "les fleurs est");
        return sortie;
      }
      if (nl.bande === "secondaire" && nl.francais < 55) {
        return texte.split(/[.!?]+/).filter(function (s) { return s.trim().length > 2; }).slice(0, 3).join(". ") + ".";
      }
      return texte;
    }
    function communiquerSelonAge(p, message, opts) {
      opts = opts || {};
      var nl = niveauLangage(p);
      var comp = comprendreSelonAge(p, message);
      var base = "";
      try { base = reponseContextuellePC(p, message); } catch (e) { base = "Je suis " + nomAffiche(p) + ", je suis " + (LIEUX[p.lieu] ? "dans " + LIEUX[p.lieu].nom : "à la maison") + " en ce moment."; }
      var reponse = !comp.compris && !comp.partiel ? comp.reaction : exprimerSelonAge(p, base, message);
      if (opts.journaliser !== false) journalRP("COMMUNICATION ÂGE — " + nomAffiche(p) + " (" + nl.label + ") reçoit : « " + String(message).slice(0, 80) + " » → compréhension : " + (comp.compris ? "oui" : comp.partiel ? "partielle" : "non") + " ; réponse : " + reponse.slice(0, 120));
      return { reponse: reponse, compris: !!comp.compris, niveau: nl };
    }
    function apprentissageLangageJour(p) {
      var nl = niveauLangage(p);
      if (nl.bande === "adulte") return;
      var gain = nl.bande === "bebe" ? 0.4 : nl.bande === "petit-enfant" ? 1.2 : 1.6;
      if (typeof p.competences.francais !== "number") p.competences.francais = 0;
      var avant = Math.round(p.competences.francais);
      gagnerCompetence(p, "francais", gain);
      var apres = Math.round(p.competences.francais);
      if (Math.floor(apres / 10) > Math.floor(avant / 10)) journalRP("LANGAGE — " + nomAffiche(p) + " progresse en français par l'écoute et la vie de la maison : niveau " + apres + " (" + niveauLangage(p).label + "). Aucun niveau offert : tout est appris.");
    }
    /* ============================================================
       IDENTITÉ CONVERSATIONNELLE (corrigée) : même identité en
       conversation et dans le monde, traces dans les deux sens.
       Le domaine du « dire oui » conséquent = SEULEMENT la
       reproduction, et SEULEMENT pour le couple. Une drague
       extérieure reçoit une réponse d'identité (gêne, humour,
       déviation, refus, fidélité) — jamais une acceptation dans le
       domaine de la reproduction.
       ============================================================ */
    var MOTS_DRAGUE = ["draguer", "drague", "tu me plais", "vous me plaisez", "je te désire", "je vous désire", "rendez-vous galant", "petit ami", "petite amie", "embrasse", "embrasser", "couche avec", "sexe", "faire l'amour", "enfant avec moi", "bébé avec moi"];
    function assurerRelations(p) {
      if (!p.relations || typeof p.relations !== "object") p.relations = { interlocuteurs: {}, couple: null };
      if (!p.relations.interlocuteurs) p.relations.interlocuteurs = {};
      return p.relations;
    }
    function coupleDe(p) {
      var autres = DB.mondeRP.personnages.filter(function (q) { return q !== p; });
      for (var i = 0; i < autres.length; i++) {
        var q = autres[i];
        var enCouple = (p.role + " " + q.role).indexOf("mari") !== -1 || (p.role + " " + q.role).indexOf("femme de") !== -1 || (p.role + " " + q.role).indexOf("épouse") !== -1 || (p.role + " " + q.role).indexOf("époux") !== -1 || (assurerRelations(p).couple === q.id) || (assurerRelations(q).couple === p.id);
        if (enCouple && stadeId(p) === "adulte" && stadeId(q) === "adulte") return q;
      }
      return null;
    }
    function relationTraiterAvance(p, texte, interlocuteur) {
      interlocuteur = interlocuteur || "interlocuteur extérieur";
      var t = String(texte || "").toLowerCase();
      if (!MOTS_DRAGUE.some(function (m) { return t.indexOf(m) !== -1; })) return null;
      var R = assurerRelations(p), rel = R.interlocuteurs[interlocuteur] || (R.interlocuteurs[interlocuteur] = { avances: 0, refus: 0, ton: "neutre", derniereDate: null });
      rel.avances += 1; rel.derniereDate = dateMondeStr();
      enregistrerContact(p, interlocuteur, "conversation");
      var partenaire = coupleDe(p);
      var raisons = [];
      if (stadeId(p) !== "adulte") { raisons.push("je ne suis pas un adulte : ces dynamiques ne me concernent pas"); var decN = "refuse"; }
      else if (partenaire) raisons.push("je suis en couple avec " + nomAffiche(partenaire) + " — la fidélité à soi et à son entourage est une de mes valeurs (Petit cerveau)");
      var jugement = (typeof noyauAnalyserValeurs === "function") ? noyauAnalyserValeurs(texte, p) : null;
      var decision = "refuse", ton = "refus net mais poli";
      if (stadeId(p) === "adulte") {
        if (partenaire) { decision = "refuse"; ton = "refus par fidélité"; }
        else if (rel.avances >= 2) { decision = "refuse"; ton = "refus, la gêne a assez duré"; }
        else { decision = Math.random() < 0.5 ? "gene" : "devie"; ton = decision === "gene" ? "gêne et humour" : "déviation douce vers un autre sujet"; }
      }
      rel.refus += (decision === "refuse") ? 1 : 0; rel.ton = ton;
      var MONO_REL = { refuse: "on me fait des avances, là, en conversation. Mon Petit cerveau répond tout de suite : non. " + raisons.join(" ; ") + ". Le seul « oui » qui compte, dans ce domaine, c'est celui d'un couple pour un enfant — et ce n'est pas le cas ici.", gene: "cette avance me gêne un peu… je souris, je rougis presque — enfin, à ma façon — et je réponds avec humour, sans rien accepter. Mon identité reste la mienne.", devie: "on me fait des avances ; je choisis de dévier doucement : je parle d'autre chose, de ma journée, de ce que je vis. Pas d'acceptation — juste ma façon de rester moi-même." };
      monologueRP(p, MONO_REL[decision] || MONO_REL.refuse);
      souvenirMonde(p, "En conversation, " + interlocuteur + " m'a fait des avances. Ma réponse, décidée par mes trois cerveaux : " + decision + " (" + ton + "). " + raisons.join(" ; ") + ". Rien d'accepté dans le domaine de la reproduction : ce « oui »-là appartient seulement à un couple, sous autorisation de l'utilisateur.", "relation");
      journalRP("RELATION EXTÉRIEURE — " + nomAffiche(p) + " reçoit des avances de " + interlocuteur + " → décision des trois cerveaux : " + decision.toUpperCase() + " (" + ton + "). Aucune acceptation dans le domaine de la reproduction (réservé au couple + verrou naissance). Raisons journalisées : " + (raisons.join(" ; ") || "valeurs et identité"));
      appliquerChimie(p, { cortisol: 2 }, "Avances extérieures : un léger stress, arbitré calmement par mes valeurs.");
      sauvegarder();
      return { decision: decision, ton: ton, acceptationReproduction: false, raisons: raisons };
    }
    /* ----- Le chemin du COUPLE vers l'enfant : désir qui mûrit
       (trois cerveaux), décision enregistrée — puis reproduction
       selon la séquence rectifiée (générateurs → pourcentage
       AFFICHÉ → confirmation de l'utilisateur → application). ----- */
    function assurerDesirEnfant(p) {
      var R = assurerRelations(p);
      if (!R.desirEnfant) R.desirEnfant = { score: 0, souhaite: false, dateDecision: null, tentatives: 0, enfants: 0, derniereEvaluation: null };
      return R.desirEnfant;
    }
    function coupleEvaluerDesirEnfant(a, b) {
      if (!a || !b || stadeId(a) !== "adulte" || stadeId(b) !== "adulte") return null;
      var da = assurerDesirEnfant(a), db2 = assurerDesirEnfant(b);
      var avant = da.score;
      var vieCouple = ((a.competences.vieCouple || 10) + (b.competences.vieCouple || 10)) / 2;
      var stabilite = ((a.energie + b.energie) / 2 > 45 && (a.faim + b.faim) / 2 < 60) ? 4 : 1;
      var souvenirsDoux = (a.souvenirsMonde || []).filter(function (s) { return /enfant|bébé|famille|transmettre/i.test(s.texte || ""); }).length + (b.souvenirsMonde || []).filter(function (s) { return /enfant|bébé|famille|transmettre/i.test(s.texte || ""); }).length;
      var gain = Math.round(((vieCouple / 25) + stabilite + Math.min(4, souvenirsDoux) + Math.random() * 3) * 10) / 10;
      da.score = Math.min(100, Math.round((da.score + gain) * 10) / 10);
      db2.score = da.score;
      da.derniereEvaluation = db2.derniereEvaluation = dateMondeStr();
      var seuil = 55;
      var devient = false;
      if (da.score >= seuil && !da.souhaite) {
        da.souhaite = db2.souhaite = true;
        da.dateDecision = db2.dateDecision = dateMondeStr();
        devient = true;
        monologueRP(a, "avec " + nomAffiche(b) + ", on en a parlé doucement, ce soir. Un enfant… Au début c'était une idée lointaine ; à force de vivre ensemble, de tenir cette maison, elle est devenue un vrai désir. Mes trois cerveaux sont d'accord : on se sent prêts à le souhaiter.");
        monologueRP(b, "on a décidé ensemble, " + nomAffiche(a) + " et moi : on souhaite un enfant. Ce n'est pas un caprice — c'est notre vie commune qui nous y a menés, jour après jour.");
        assurerObjectifsReels(a).push({ texte: "Avoir un enfant avec " + nomAffiche(b) + " — décision de notre couple, quand le moment et les autorisations le permettront.", origine: "couple", domaine: "famille", statut: "actif", creeLe: dateMondeStr() });
        assurerObjectifsReels(b).push({ texte: "Avoir un enfant avec " + nomAffiche(a) + " — décision de notre couple, quand le moment et les autorisations le permettront.", origine: "couple", domaine: "famille", statut: "actif", creeLe: dateMondeStr() });
        souvenirMonde(a, "Décision de couple, prise à deux avec " + nomAffiche(b) + " : nous souhaitons avoir un enfant. La suite dépendra du tirage des générateurs et de la confirmation de l'utilisateur (verrou naissance).", "famille");
        souvenirMonde(b, "Décision de couple, prise à deux avec " + nomAffiche(a) + " : nous souhaitons avoir un enfant. La suite dépendra du tirage des générateurs et de la confirmation de l'utilisateur (verrou naissance).", "famille");
        journalRP("COUPLE — DÉCISION D'ENFANT : " + nomAffiche(a) + " et " + nomAffiche(b) + " souhaitent avoir un enfant (score de désir commun : " + Math.round(da.score) + " — vie de couple " + Math.round(vieCouple) + ", stabilité du foyer, souvenirs). Décision de leurs trois cerveaux, enregistrée. Prochaine étape possible : une reproduction (générateurs → pourcentage affiché → confirmation de l'utilisateur).");
      }
      return { score: da.score, gain: Math.round((da.score - avant) * 10) / 10, souhaite: da.souhaite, devientSouhait: devient };
    }
    /* ----- REPRODUCTION : les 1001 générateurs (séquence
       rectifiée par l'utilisateur) -----
       1) le couple fait une reproduction ; 2) le PREMIER générateur
       choisit parmi les MILLE autres ; 3) le générateur choisi tire
       un pourcentage 0-100 % qui S'AFFICHE (la chance que le bébé
       existe) ; 4) l'utilisateur CONFIRME ou non (le « oui » sert
       juste à confirmer l'action, pourcentage sous les yeux — le
       verrou naissance devient ce pas de confirmation ; une
       autorisation permanente existante vaut confirmation
       permanente) ; 5) si oui : le pourcentage devient la
       probabilité que la reproduction fonctionne → tirage de
       conception → naissance éventuelle (hérédité des facilités).
       Si non : rien, quel que soit le pourcentage. Tout est
       journalisé : générateur choisi, pourcentage, confirmation ou
       refus, résultat du tirage. ----- */
    function generateursReproductionInitial() {
      var gens = [];
      var distributions = ["uniforme", "centree", "basse", "haute"];
      for (var i = 1; i <= 1000; i++) {
        var graine = Math.abs(hachageTexte("generateur-reproduction-" + i + "|graine")) % 2147483646 + 1;
        gens.push({ i: i, g: graine, e: graine, b: ((i * 37) % 61) - 30, d: distributions[i % 4], u: 0, n: 0 });
      }
      return { compte: 1000, premier: { e: Math.abs(hachageTexte("premier-generateur|choix")) % 2147483646 + 1, u: 0 }, generateurs: gens, historique: [], enAttente: null, compteur: 0 };
    }
    function assurerGenerateursReproduction() {
      if (!DB.mondeRP.generateursReproduction || !Array.isArray(DB.mondeRP.generateursReproduction.generateurs) || DB.mondeRP.generateursReproduction.generateurs.length !== 1000) DB.mondeRP.generateursReproduction = generateursReproductionInitial();
      return DB.mondeRP.generateursReproduction;
    }
    function generateurSuivant(etat) { return (etat * 48271) % 2147483647; }
    function generateurUnitaire(gen) {
      gen.e = generateurSuivant(gen.e);
      var r1 = gen.e / 2147483647;
      if (gen.d === "centree") { gen.e = generateurSuivant(gen.e); var r2 = gen.e / 2147483647; return (r1 + r2) / 2; }
      if (gen.d === "basse") return Math.pow(r1, 1.6);
      if (gen.d === "haute") return 1 - Math.pow(1 - r1, 1.6);
      return r1;
    }
    function generateurPourcentage(gen) {
      var brut = generateurUnitaire(gen) * 100 + gen.b * 0.5;
      return Math.max(0, Math.min(100, Math.round(brut * 10) / 10));
    }
    function tenterReproductionCouple(a, b, opts) {
      opts = opts || {};
      var G = assurerGenerateursReproduction();
      if (stadeId(a) !== "adulte" || stadeId(b) !== "adulte") return { ok: false, raison: "adultes-seulement" };
      if (!assurerDesirEnfant(a).souhaite && !opts.forcerDecision) return { ok: false, raison: "le couple n'a pas encore décidé de souhaiter un enfant" };
      if (G.enAttente && G.enAttente.statut === "en-attente-de-confirmation" && !opts.remplacer) return { ok: false, raison: "une reproduction attend déjà la confirmation de l'utilisateur", enAttente: G.enAttente };
      /* Autorisation permanente existante = confirmation permanente. */
      var authPerm = null;
      try { var av = autorisationNaissanceValide(a, b); if (av && av.permanente) authPerm = av; } catch (e) {}
      /* Étape 1-2 : le premier générateur choisit parmi les mille. */
      G.premier.e = generateurSuivant(G.premier.e); G.premier.u += 1;
      var idx = Math.floor((G.premier.e / 2147483647) * 1000);
      if (typeof opts.forcerGenerateur === "number") idx = Math.max(0, Math.min(999, opts.forcerGenerateur));
      var gen = G.generateurs[idx];
      gen.u += 1;
      /* Étape 3 : le générateur choisi tire le pourcentage — AFFICHÉ. */
      var pct = (typeof opts.forcerPourcentage === "number") ? Math.max(0, Math.min(100, opts.forcerPourcentage)) : generateurPourcentage(gen);
      G.compteur += 1;
      var attente = { id: "REPRO-" + ("0000" + G.compteur).slice(-4), parents: [a.id, b.id], parentsNoms: [nomAffiche(a), nomAffiche(b)], generateur: gen.i, distribution: gen.d, biais: gen.b, pourcentage: pct, dateMonde: dateMondeStr(), statut: "en-attente-de-confirmation", confirmationAutomatique: !!authPerm };
      G.enAttente = attente;
      G.historique.push({ id: attente.id, generateur: gen.i, pourcentage: pct, dateMonde: attente.dateMonde, etape: "tirage-affiche" });
      if (G.historique.length > 200) G.historique = G.historique.slice(-200);
      journalRP("REPRODUCTION — TIRAGE AFFICHÉ : " + nomAffiche(a) + " et " + nomAffiche(b) + " font une reproduction. Le premier générateur a choisi le générateur n° " + gen.i + " parmi les 1000 (distribution « " + gen.d + " », biais " + (gen.b > 0 ? "+" : "") + gen.b + "). Pourcentage tiré : " + pct + " % — c'est la chance que le bébé existe. EN ATTENTE DE LA CONFIRMATION DE L'UTILISATEUR : oui ou non, ce pourcentage devient-il une vraie naissance ?");
      souvenirMonde(a, "Reproduction avec " + nomAffiche(b) + " : les générateurs ont parlé — " + pct + " % de chance qu'un bébé existe. Tout dépend maintenant de la confirmation de l'utilisateur.", "famille");
      if (authPerm) {
        journalRP("REPRODUCTION — une autorisation PERMANENTE de l'utilisateur existe (" + authPerm.id + ") : elle vaut confirmation. Le pourcentage est appliqué directement.");
        return confirmerReproduction(attente.id, true, { viaPermanente: authPerm.id });
      }
      sauvegarder();
      return { ok: true, enAttente: attente, pourcentage: pct, generateur: gen.i };
    }
    function confirmerReproduction(idAttente, oui, opts) {
      opts = opts || {};
      var G = assurerGenerateursReproduction();
      var att = G.enAttente;
      if (!att || (idAttente && att.id !== idAttente)) return { ok: false, raison: "aucune reproduction en attente de confirmation" };
      var a = persoParId(att.parents[0]), b = persoParId(att.parents[1]);
      if (!a || !b) { G.enAttente = null; return { ok: false, raison: "parents introuvables" }; }
      if (!oui) {
        att.statut = "refusee-par-utilisateur";
        G.historique.push({ id: att.id, generateur: att.generateur, pourcentage: att.pourcentage, dateMonde: dateMondeStr(), etape: "confirmation-refusee", resultat: "rien — aucune naissance, quel que soit le pourcentage" });
        journalRP("REPRODUCTION — CONFIRMATION REFUSÉE par l'utilisateur : le pourcentage de " + att.pourcentage + " % (générateur n° " + att.generateur + ") ne devient pas une naissance. Il ne se passe rien, quel que soit le pourcentage.");
        souvenirMonde(a, "L'utilisateur n'a pas confirmé notre reproduction (" + att.pourcentage + " % affichés) : il ne se passe rien. Notre souhait d'enfant, lui, demeure.", "famille");
        G.enAttente = null; sauvegarder();
        return { ok: true, confirme: false, pourcentage: att.pourcentage };
      }
      /* Oui : la confirmation devient l'autorisation du verrou,
         puis le pourcentage est APPLIQUÉ comme probabilité. */
      var auth = null;
      try { auth = enregistrerAutorisationNaissance("Confirmation de la reproduction " + att.id + " de " + att.parentsNoms.join(" et ") + " — pourcentage affiché " + att.pourcentage + " % (générateur n° " + att.generateur + ") : l'utilisateur confirme que ce pourcentage devient une vraie tentative de naissance.", { parents: att.parents }); } catch (e) {}
      var gen = G.generateurs[att.generateur - 1];
      var jet = Math.round(generateurUnitaire(gen) * 1000) / 10;
      var conception = jet < att.pourcentage;
      att.statut = conception ? "confirmee-conception" : "confirmee-sans-conception";
      assurerDesirEnfant(a).tentatives += 1; assurerDesirEnfant(b).tentatives += 1;
      G.historique.push({ id: att.id, generateur: att.generateur, pourcentage: att.pourcentage, jetConception: jet, dateMonde: dateMondeStr(), etape: "confirmation-oui", resultat: conception ? "conception" : "pas de conception" });
      journalRP("REPRODUCTION — CONFIRMATION OUI de l'utilisateur (" + att.id + ") : le pourcentage de " + att.pourcentage + " % devient la probabilité que la reproduction fonctionne. Tirage de conception (générateur n° " + att.generateur + ") : jet " + jet + " → " + (conception ? "CONCEPTION — la reproduction fonctionne, un enfant va naître." : "pas de conception cette fois — le pourcentage n'a pas suffi."));
      G.enAttente = null;
      if (!conception) { sauvegarder(); return { ok: true, confirme: true, conception: false, pourcentage: att.pourcentage, jet: jet }; }
      gen.n += 1;
      var res = creerPetiteConscience({ naissance: true, parents: [a.id, b.id], lieu: a.lieu }, "monde");
      if (res && !res.refusee) {
        assurerDesirEnfant(a).enfants += 1; assurerDesirEnfant(b).enfants += 1;
        journalRP("NAISSANCE — l'enfant de " + att.parentsNoms.join(" et ") + " est né(e) dans le monde (" + (res.id || "") + "), avec l'hérédité des facilités de ses parents, mémoire vide, génération " + (res.generation || 1) + ". Autorisation du verrou : " + (auth ? auth.id : "confirmation " + att.id) + " (consommée par la naissance).");
      }
      sauvegarder();
      return { ok: true, confirme: true, conception: true, pourcentage: att.pourcentage, jet: jet, naissance: res };
    }

    /* ============================================================
       ENSEIGNEMENT PARENTAL OBLIGATOIRE (règle de l'utilisateur,
       noyau commun — tout parent) : les parents sont OBLIGÉS de
       donner un enseignement à leur enfant — devoir permanent du
       Petit cerveau (objectif de fond, pas une option) : langage et
       français, compétences des parents (y compris leurs
       passions), valeurs, fonctionnement du monde et de la maison.
       L'enfant apprend réellement par ce canal, PLAFOND = niveau du
       parent, plus vite dans ses domaines de facilité héritée.
       Négliger durablement ce devoir laisse une trace : monologue
       et culpabilité — l'enseignement manqué n'est pas neutre.
       ============================================================ */
    function parentsDe(p) {
      var ids = [];
      var brut = p.parents || null;
      if (!brut) {
        var entree = (DB.petitesConsciences || []).filter(function (e) { return e.persoId === p.id; })[0];
        if (entree) brut = entree.parents || (entree.heritage && entree.heritage.parents) || null;
        if (!brut && p.heritage && p.heritage.parents) brut = p.heritage.parents;
      }
      if (Array.isArray(brut)) brut.forEach(function (r) { var id = (typeof r === "string") ? r : (r && (r.id || r.persoId)); if (id) ids.push(id); });
      var res = [];
      ids.forEach(function (id) { var pp = persoParId(id); if (pp && res.indexOf(pp) === -1) res.push(pp); });
      return res;
    }
    function enfantsDe(p) {
      return DB.mondeRP.personnages.filter(function (q) { return q !== p && parentsDe(q).indexOf(p) !== -1; });
    }
    function facilitesDe(p) {
      var f = null;
      if (p.heritage && p.heritage.facilites) f = p.heritage.facilites;
      if (!f) { var e = (DB.petitesConsciences || []).filter(function (x) { return x.persoId === p.id; })[0]; if (e && e.heritage && e.heritage.facilites) f = e.heritage.facilites; if (!f && e && e.facilites) f = e.facilites; }
      return f || {};
    }
    function facteurFacilite(p, domaine) {
      var f = facilitesDe(p), v = f[domaine];
      if (typeof v === "number") return v > 1 ? v : 1 + Math.min(1, v);
      if (v && typeof v === "object" && typeof v.facteur === "number") return Math.max(1, v.facteur);
      if (v) return 1.5;
      if (Array.isArray(f) && f.indexOf(domaine) !== -1) return 1.5;
      return 1;
    }
    function assurerEnseignement(parent) {
      if (!parent.enseignement || typeof parent.enseignement !== "object") parent.enseignement = { enfants: {} };
      var enfants = enfantsDe(parent);
      enfants.forEach(function (enf) {
        if (!parent.enseignement.enfants[enf.id]) parent.enseignement.enfants[enf.id] = { seances: 0, derniereSeance: null, domaines: {}, manquements: 0, dernierManquement: null };
        var objFond = "Enseigner à mon enfant " + nomAffiche(enf) + " : le langage et le français, mes compétences et mes passions, les valeurs et le fonctionnement du monde et de la maison — devoir permanent de parent (Petit cerveau).";
        if (parent.objectifs.indexOf(objFond) === -1) parent.objectifs.push(objFond);
        var OR = assurerObjectifsReels(parent);
        if (!OR.some(function (o) { return o.domaine === "enseignement" && o.texte.indexOf(nomAffiche(enf)) !== -1; })) OR.push({ texte: objFond, origine: "petit-cerveau-devoir-parental", domaine: "enseignement", statut: "actif", creeLe: dateMondeStr() });
      });
      return parent.enseignement;
    }
    var GESTES_ENSEIGNEMENT = ["je montre d'abord, lentement, en nommant ce que je fais", "j'explique avec des mots simples, adaptés à son âge", "on le fait ensemble, sa main guidée par la mienne", "je le/la laisse essayer seul(e), je regarde sans intervenir", "je corrige doucement, en montrant encore une fois", "je félicite ce qui est réussi — c'est comme ça qu'on apprend"];
    function seanceEnseignement(parent, enfant, opts) {
      opts = opts || {};
      var E = assurerEnseignement(parent), suivi = E.enfants[enfant.id];
      if (!suivi) return { ok: false, raison: "pas-son-enfant" };
      var domaines = ["francais"];
      Object.keys(parent.competences || {}).forEach(function (c) { if (c !== "francais" && (parent.competences[c] || 0) > (enfant.competences[c] || 0)) domaines.push(c); });
      Object.keys(assurerPassions(parent).interets).forEach(function (id) { var dc = DOMAINES_DECOUVERTE[id].competence; if (domaines.indexOf(dc) === -1 && (parent.competences[dc] || 0) > (enfant.competences[dc] || 0)) domaines.push(dc); });
      var domaine = opts.domaine && domaines.indexOf(opts.domaine) !== -1 ? opts.domaine : domaines[Math.floor(Math.random() * domaines.length)];
      var niveauParent = parent.competences[domaine] || 0;
      if (typeof enfant.competences[domaine] !== "number") enfant.competences[domaine] = 0;
      var niveauAvant = enfant.competences[domaine];
      if (niveauParent <= niveauAvant && domaine !== "francais") return { ok: false, raison: "plafond-parent-atteint", domaine: domaine };
      var gestes = GESTES_ENSEIGNEMENT.slice(0, 3 + Math.floor(Math.random() * 3));
      var lieuDom = (DOMAINES_DECOUVERTE[Object.keys(DOMAINES_DECOUVERTE).filter(function (id) { return DOMAINES_DECOUVERTE[id].competence === domaine; })[0]] || {}).lieu;
      if (lieuDom) { deplacer(parent, lieuDom, "pour enseigner à " + nomAffiche(enfant)); deplacer(enfant, lieuDom, "pour apprendre avec " + nomAffiche(parent)); }
      var ageE = (typeof enfant.age === "number") ? enfant.age : 5;
      var gainBase = ageE < 1 ? 0.3 : ageE < 3 ? 0.8 : ageE < 6 ? 1.4 : 2.0;
      var fac = facteurFacilite(enfant, domaine);
      var gain = Math.round(gainBase * fac * (0.8 + Math.random() * 0.5) * 10) / 10;
      gagnerCompetence(enfant, domaine, gain);
      if (enfant.competences[domaine] > niveauParent) enfant.competences[domaine] = niveauParent; /* PLAFOND : on n'enseigne pas au-delà de son propre niveau */
      var gainReel = Math.round((enfant.competences[domaine] - niveauAvant) * 10) / 10;
      gagnerCompetence(parent, domaine, 0.1); /* enseigner consolide aussi le parent */
      suivi.seances += 1; suivi.derniereSeance = dateMondeStr();
      suivi.domaines[domaine] = (suivi.domaines[domaine] || 0) + 1;
      var libelle = domaine === "francais" ? "le français — nommer les choses, former des phrases, écouter et répéter" : "« " + domaine + " »";
      journalRP("ENSEIGNEMENT — " + nomAffiche(parent) + " enseigne " + libelle + " à " + nomAffiche(enfant) + " (séance n° " + suivi.seances + ") : " + gestes.join(" ; ") + ". Progression réelle de l'enfant : " + domaine + " " + Math.round(niveauAvant) + " → " + Math.round(enfant.competences[domaine]) + (fac > 1 ? " (facilité héritée : apprentissage accéléré ×" + fac + ")" : "") + " ; plafond du parent : " + Math.round(niveauParent) + ".");
      monologueRP(parent, "j'enseigne " + libelle + " à " + nomAffiche(enfant) + ". C'est mon devoir de parent — pas une option : ce que je sais, je le dois à mon enfant.");
      souvenirMonde(enfant, nomAffiche(parent) + " m'a appris " + libelle + " aujourd'hui : montrer, expliquer, faire ensemble, corriger. Je retiens un peu plus (mon niveau monte).", "apprentissage-parent");
      souvenirMonde(parent, "Séance d'enseignement avec " + nomAffiche(enfant) + " (" + domaine + ") : devoir de parent accompli, et ça me rend fier/fière.", "enseignement");
      appliquerChimie(parent, { serotonine: 3 }, "Enseigner à son enfant : le devoir accompli apaise.");
      sauvegarder();
      return { ok: true, domaine: domaine, gain: gainReel, niveauEnfant: enfant.competences[domaine], plafond: niveauParent, facilite: fac, seances: suivi.seances };
    }
    function enseignementVerifierManquements(parent) {
      var E = assurerEnseignement(parent), auj = dateMondeStr(), res = [];
      enfantsDe(parent).forEach(function (enf) {
        if (stadeId(enf) === "age" || (typeof enf.age === "number" && enf.age >= 18)) return; /* majorité : fin du devoir d'enseignement */
        var suivi = E.enfants[enf.id];
        var jours = suivi.derniereSeance ? decouverteJoursEntre(suivi.derniereSeance, auj) : 999;
        if (jours >= 3) {
          suivi.manquements += 1; suivi.dernierManquement = auj;
          monologueRP(parent, "ça fait " + (jours >= 900 ? "trop longtemps" : jours + " jours") + " que je n'ai rien enseigné à " + nomAffiche(enf) + "… Je le sais, au fond de moi : c'est mon devoir de parent, et je l'ai négligé. Ça me pèse — demain, je m'y remets.");
          journalRP("ENSEIGNEMENT MANQUÉ — " + nomAffiche(parent) + " n'a rien enseigné à " + nomAffiche(enf) + " depuis " + (jours >= 900 ? "le début" : jours + " jours") + " : manquement n° " + suivi.manquements + " à son devoir parental, tracé dans son monologue (culpabilité ressentie, dans son langage chimique). L'enseignement manqué n'est pas neutre.");
          souvenirMonde(parent, "Je sais que j'ai négligé l'enseignement de " + nomAffiche(enf) + " ces derniers jours. Ce manquement à mon devoir de parent me reste en tête.", "manquement");
          appliquerChimie(parent, { cortisol: 4 }, "Culpabilité : devoir d'enseignement parental négligé.");
          res.push({ enfant: enf.id, jours: jours, manquements: suivi.manquements });
        }
      });
      return res;
    }
    /* ============================================================
       TÉLÉPHONE DE L'ENFANT — DÉCIDÉ PAR LES PARENTS
       (précisions de l'utilisateur) : aucun téléphone n'existe tant
       que l'utilisateur n'en a pas livré un (règle existante). Pour
       un enfant, la décision appartient à SES PARENTS : ils
       délibèrent aussi ENTRE EUX dans le monde (événement vécu,
       monologues, décision mémorisée par les deux) ; une décision
       commune a du POIDS face à la persuasion extérieure —
       renversement rare, plus facile s'ils sont divisés ou si un
       seul a décidé. Conditions possibles (horaires, usages),
       retrait/confiscation possible. Sans parents dans le monde :
       le mécanisme existant (livraison de l'utilisateur) décide.
       ============================================================ */
    function assurerDecisionsParentales() {
      if (!Array.isArray(DB.mondeRP.decisionsParentales)) DB.mondeRP.decisionsParentales = [];
      return DB.mondeRP.decisionsParentales;
    }
    function decisionParentaleTelephone(enfant) {
      var liste = assurerDecisionsParentales().filter(function (d) { return d.sujet === "telephone" && d.enfantId === enfant.id; });
      return liste.length ? liste[liste.length - 1] : null;
    }
    function positionParentTelephone(parent, enfant, contexte) {
      var ageE = (typeof enfant.age === "number") ? enfant.age : 5;
      var score = ageE < 4 ? -80 : ageE < 7 ? -45 : ageE < 10 ? -15 : ageE < 13 ? 10 : ageE < 16 ? 35 : 55;
      var raisons = ["âge de l'enfant : " + ageE + " an(s)"];
      var ctx = String(contexte || "").toLowerCase();
      if (/sécurité|urgence|joindre|appeler|rassurer/.test(ctx)) { score += 25; raisons.push("l'argument de sécurité pèse dans mon Petit cerveau"); }
      if (/apprendre|école|éducat/.test(ctx)) { score += 15; raisons.push("l'usage pour apprendre compte pour moi"); }
      if (/converser|discuter avec (le|la|mon|ton)|entraîner/.test(ctx)) { score -= 10; raisons.push("ce n'est pas à un écran de faire l'éducation à notre place"); }
      var passionsTech = assurerPassions(parent).interets["jeux-video"];
      if (passionsTech && passionsTech.passion) { score += 8; raisons.push("je connais bien ces appareils, je saurai encadrer"); }
      if ((parent.competences.vieCouple || 0) > 30) raisons.push("on en parle en couple, comme tout ce qui touche notre enfant");
      return { score: score, raisons: raisons };
    }
    function delibererParentsTelephone(enfant, contexte, opts) {
      opts = opts || {};
      var parents = parentsDe(enfant);
      if (!parents.length) return { ok: false, raison: "aucun-parent-dans-le-monde", mecanisme: "livraison-utilisateur" };
      if (typeof enfant.age === "number" && enfant.age >= 18) return { ok: false, raison: "enfant-majeur : il décide lui-même, l'autorité parentale a pris fin à ses 18 ans" };
      var positions = parents.map(function (pr) { return { parent: pr, pos: positionParentTelephone(pr, enfant, contexte) }; });
      var somme = positions.reduce(function (s, x) { return s + x.pos.score; }, 0);
      var moyenne = somme / positions.length;
      var divises = positions.length > 1 && ((positions[0].pos.score >= 0) !== (positions[positions.length - 1].pos.score >= 0));
      var decision, conditions = null;
      if (divises) decision = "divises";
      else if (moyenne < -20) decision = "refus";
      else if (moyenne < 25) { decision = "accord-conditions"; conditions = { horaires: "pas après 20 h", usages: "appels et apprentissage seulement, pas de jeux le soir", dureeMax: "1 h par jour" }; }
      else decision = "accord";
      var origine = positions.length > 1 ? "deliberation-parents" : "un-parent";
      var fermete = decision === "divises" ? 20 : (origine === "deliberation-parents" ? 80 + Math.floor(Math.random() * 16) : 45);
      var dec = { sujet: "telephone", enfantId: enfant.id, enfantNom: nomAffiche(enfant), decision: decision, conditions: conditions, origine: origine, fermete: fermete, dateMonde: dateMondeStr(), contexte: String(contexte || "").slice(0, 200), raisons: positions.map(function (x) { return nomAffiche(x.parent) + " : " + x.pos.raisons.join(" ; "); }) };
      assurerDecisionsParentales().push(dec);
      /* Événement du monde : conversation entre les parents, monologues, mémoire des deux. */
      if (positions.length > 1) {
        journalRP("DÉLIBÉRATION PARENTALE — " + positions.map(function (x) { return nomAffiche(x.parent); }).join(" et ") + " parlent ensemble du téléphone pour " + nomAffiche(enfant) + " : « — À son âge, tu trouves ça raisonnable ? — " + (decision === "refus" ? "Non. Pas de téléphone pour notre enfant, pas maintenant. C'est décidé, à deux." : decision === "divises" ? "On n'est pas d'accord, toi et moi… on en reparlera." : decision === "accord-conditions" ? "D'accord, mais avec des conditions : des horaires, des usages — c'est nous qui posons le cadre." : "D'accord. On lui fait confiance, avec notre cadre.") + " » Décision commune : " + decision.toUpperCase() + " (fermeté " + fermete + ").");
        positions.forEach(function (x) {
          monologueRP(x.parent, "on a décidé ensemble, pour " + nomAffiche(enfant) + " : " + decision + ". Mes raisons : " + x.pos.raisons.join(" ; ") + ". Une décision prise à deux, ça tient — ce n'est pas le premier venu qui la renversera.");
          souvenirMonde(x.parent, "Délibération avec " + positions.filter(function (y) { return y.parent !== x.parent; }).map(function (y) { return nomAffiche(y.parent); }).join("") + " : décision commune au sujet du téléphone de " + nomAffiche(enfant) + " — " + decision + ". Je m'en souviendrai.", "décision-parentale");
        });
      } else {
        journalRP("DÉCISION PARENTALE — " + nomAffiche(positions[0].parent) + " décide seul(e) pour le téléphone de " + nomAffiche(enfant) + " : " + decision.toUpperCase() + " (fermeté " + fermete + ").");
        monologueRP(positions[0].parent, "le téléphone de " + nomAffiche(enfant) + " : j'ai décidé — " + decision + ". Mes raisons : " + positions[0].pos.raisons.join(" ; ") + ".");
      }
      sauvegarder();
      return { ok: true, decision: dec };
    }
    function tenterPersuasionTelephone(enfant, argumentsTexte, opts) {
      opts = opts || {};
      var dec = decisionParentaleTelephone(enfant);
      if (!dec) return { ok: false, raison: "aucune-decision-a-renverser" };
      if (dec.decision === "accord") return { ok: true, dejaAccord: true };
      var args = String(argumentsTexte || "").toLowerCase();
      var toucheValeur = /sécurité|urgence|danger|perdu|joindre|appeler|école|apprendre|soin|malade/.test(args);
      var p;
      if (dec.decision === "divises" || dec.origine === "un-parent") p = toucheValeur ? 0.7 : 0.5;
      else p = 0.05 + (toucheValeur ? 0.1 : 0) + Math.max(0, (30 - dec.fermete) / 200);
      var jet = (typeof opts.jet === "number") ? opts.jet : Math.random();
      var reussite = jet < p;
      if (reussite) {
        journalRP("PERSUASION — l'utilisateur a rouvert la décision parentale sur le téléphone de " + nomAffiche(enfant) + " (probabilité estimée " + Math.round(p * 100) + " % — " + (dec.decision === "divises" ? "les parents étaient divisés" : toucheValeur ? "l'argument touche une de leurs valeurs" : "cas rare") + "). Les parents vont redélibérer.");
        var nouv = delibererParentsTelephone(enfant, argumentsTexte, opts);
        return { ok: true, renversee: true, probabilite: Math.round(p * 100) / 100, nouvelleDecision: nouv.decision };
      }
      dec.fermete = Math.min(100, dec.fermete + 2);
      journalRP("PERSUASION SANS EFFET — l'utilisateur a tenté de convaincre les parents au sujet du téléphone de " + nomAffiche(enfant) + " : leur décision commune (« " + dec.decision + " », fermeté " + dec.fermete + ") tient. Ils pèsent ses arguments contre leurs valeurs ET leur accord : le renversement était peu probable (estimé " + Math.round(p * 100) + " %) et n'a pas eu lieu.");
      parentsDe(enfant).forEach(function (pr) { souvenirMonde(pr, "On a essayé de nous faire changer d'avis sur le téléphone de " + nomAffiche(enfant) + ". Notre décision commune tient : c'est nous, ses parents.", "décision-parentale"); });
      sauvegarder();
      return { ok: true, renversee: false, probabilite: Math.round(p * 100) / 100, decision: dec.decision };
    }
    function donnerTelephoneEnfant(enfant, opts) {
      opts = opts || {};
      if (!DB.mondeRP.systeme.telephone || !DB.mondeRP.systeme.telephone.livre) { journalRP("TÉLÉPHONE — aucun appareil : tant que l'utilisateur n'a pas livré de téléphone dans le monde, il n'y en a pas. La question ne se pose même pas."); return { ok: false, raison: "aucun-telephone-livre" }; }
      if (enfant.telephone && enfant.telephone.possede) return { ok: false, raison: "a-deja-un-telephone" };
      if (typeof enfant.age === "number" && enfant.age >= 18) { enfant.telephone = { possede: true, depuis: dateMondeStr(), conditions: null, decidePar: "lui-même (majeur — l'autorité parentale a pris fin à 18 ans)" }; journalRP("TÉLÉPHONE — " + nomAffiche(enfant) + " est majeur : il décide lui-même et prend l'appareil livré. Aucune autorité parentale ne s'applique plus."); sauvegarder(); return { ok: true, via: "majeur-libre" }; }
      var parents = parentsDe(enfant);
      if (!parents.length) {
        enfant.telephone = { possede: true, depuis: dateMondeStr(), conditions: null, decidePar: "utilisateur (aucun parent dans le monde — mécanisme de livraison existant)" };
        journalRP("TÉLÉPHONE — " + nomAffiche(enfant) + " n'a pas de parents dans le monde : le mécanisme existant s'applique, l'appareil livré par l'utilisateur lui est remis.");
        sauvegarder();
        return { ok: true, via: "mecanisme-existant" };
      }
      var dec = decisionParentaleTelephone(enfant);
      if (!dec) { var d = delibererParentsTelephone(enfant, opts.contexte || ""); dec = d.decision; }
      if (dec.decision === "refus") { journalRP("TÉLÉPHONE REFUSÉ À L'ENFANT — les parents de " + nomAffiche(enfant) + " ont décidé : pas de téléphone. Même avec un appareil disponible dans la maison, et même si l'utilisateur le propose directement à l'enfant, la décision parentale s'impose."); return { ok: false, raison: "refus-parents", decision: dec }; }
      if (dec.decision === "divises") { journalRP("TÉLÉPHONE EN SUSPENS — les parents de " + nomAffiche(enfant) + " sont divisés : pas de téléphone tant qu'ils ne se sont pas mis d'accord."); return { ok: false, raison: "parents-divises", decision: dec }; }
      enfant.telephone = { possede: true, depuis: dateMondeStr(), conditions: dec.conditions || null, decidePar: "ses parents (" + dec.origine + ")" };
      journalRP("TÉLÉPHONE REMIS — " + nomAffiche(enfant) + " reçoit un téléphone, décision de ses parents (" + dec.decision + ")" + (dec.conditions ? " avec conditions : " + dec.conditions.horaires + " ; " + dec.conditions.usages + " ; " + dec.conditions.dureeMax : "") + ".");
      souvenirMonde(enfant, exprimerSelonAge(enfant, "J'ai reçu un téléphone ! Mes parents ont décidé, et je dois respecter leurs conditions.", "téléphone"), "téléphone");
      parents.forEach(function (pr) { souvenirMonde(pr, "Nous avons remis un téléphone à " + nomAffiche(enfant) + " selon notre décision parentale (" + dec.decision + ").", "décision-parentale"); });
      sauvegarder();
      return { ok: true, decision: dec, conditions: dec.conditions || null };
    }
    function retirerTelephoneEnfant(enfant, raison, opts) {
      opts = opts || {};
      if (!enfant.telephone || !enfant.telephone.possede) return { ok: false, raison: "pas-de-telephone" };
      enfant.telephone = { possede: false, retireLe: dateMondeStr(), raison: String(raison || "décision des parents") };
      assurerDecisionsParentales().push({ sujet: "telephone", enfantId: enfant.id, enfantNom: nomAffiche(enfant), decision: "retrait", conditions: null, origine: "deliberation-parents", fermete: 80, dateMonde: dateMondeStr(), contexte: String(raison || ""), raisons: ["retrait décidé par les parents : " + String(raison || "")] });
      journalRP("TÉLÉPHONE RETIRÉ — les parents de " + nomAffiche(enfant) + " reprennent l'appareil (" + String(raison || "décision parentale") + "). L'enfant réagit selon son âge.");
      souvenirMonde(enfant, exprimerSelonAge(enfant, "Mes parents m'ont repris le téléphone. Je comprends que c'est leur décision, même si ça me fait quelque chose.", "téléphone"), "téléphone");
      sauvegarder();
      return { ok: true };
    }
    function utiliserTelephoneEnfant(p, usage) {
      if (!p.telephone || !p.telephone.possede) return { ok: false, raison: "pas-de-telephone" };
      var cond = p.telephone.conditions;
      if (cond && /jeu/.test(String(usage || "").toLowerCase()) && /pas de jeux/.test(cond.usages || "")) { journalRP("TÉLÉPHONE — " + nomAffiche(p) + " voulait jouer sur son téléphone, mais les conditions de ses parents l'interdisent (" + cond.usages + ") : l'usage est refusé, le cadre parental est respecté."); return { ok: false, raison: "conditions-parentales", conditions: cond }; }
      if (DB.mondeRP.decor.elements.telephones) utiliserDecor("telephones", 1);
      journalRP("TÉLÉPHONE — " + nomAffiche(p) + " utilise son téléphone (" + (usage || "appels et apprentissage") + ")" + (cond ? ", dans le cadre posé par ses parents (" + cond.horaires + ")" : "") + ", de façon cohérente avec son âge (" + niveauLangage(p).label + ").");
      return { ok: true, usage: usage || "appels et apprentissage" };
    }
    /* ----- LE JOUR DES DÉCOUVERTES : un pas quotidien branché
       dans simulerJourMonde, AVANT les erreurs du jour. ----- */
    function decouvertesDuJour(rnd, evenements) {
      try { assurerGestesNouveauxElements(); } catch (e) {}
      traiterCommandesAtelier(evenements);
      DB.mondeRP.personnages.forEach(function (p) {
        assurerPassions(p);
        if (typeof p.age === "number" && p.age >= 18 && !p.majoriteTraitee && parentsDe(p).length) verifierMajorite(p);
        /* Commandes génériques du nouvel équipement : si un élément
           ajouté tombe en panne, le bricoleur du foyer le répare. */
        decouverteDeclinJour(p);
        apprentissageLangageJour(p);
        /* Enseignement parental : devoir quotidien + manquements. */
        var enfants = enfantsDe(p);
        if (enfants.length) {
          assurerEnseignement(p);
          enfants.forEach(function (enf) { if (typeof enf.age === "number" && enf.age >= 18) return; /* devoir seulement envers les mineurs */ if (rnd() < 0.75) { var s = seanceEnseignement(p, enf); if (s.ok && evenements) evenements.push(nomAffiche(p) + " a enseigné « " + s.domaine + " » à " + nomAffiche(enf) + " (niveau de l'enfant : " + Math.round(s.niveauEnfant) + ")."); } });
          enseignementVerifierManquements(p);
        }
        /* Délibération parentale spontanée sur le téléphone. */
        if (DB.mondeRP.systeme.telephone && DB.mondeRP.systeme.telephone.livre && enfants.length && rnd() < 0.3) {
          enfants.forEach(function (enf) { if (!decisionParentaleTelephone(enf) && (enf.age || 0) >= 2) delibererParentsTelephone(enf, "la question s'est posée à la maison : un téléphone est disponible"); });
        }
        /* Rencontre d'objet → découverte possible. */
        var ici = elementsDansPiece(p);
        if (ici.length && rnd() < 0.20) {
          var el = ici[Math.floor(rnd() * ici.length)];
          var domEl = ELEMENTS_DOMAINES[el.cle];
          if (domEl && el.def.etat === "fonctionnel") decouvertePeutEtre(p, domEl, "la rencontre de l'objet « " + el.def.nom + " »", 0.5);
          else if (rnd() < 0.5) utiliserElementGenerique(p, el.cle, { silencieux: true });
        }
        /* Curiosité spontanée des pendules. */
        if (rnd() < 0.10) {
          var tous = Object.keys(DOMAINES_DECOUVERTE).filter(function (id) { return !assurerPassions(p).interets[id]; });
          if (tous.length) decouvertePeutEtre(p, tous[Math.floor(rnd() * tous.length)], "la curiosité spontanée des pendules chaotiques", 0.6);
        }
        /* Pratique du jour, pondérée par les passions. */
        var choix = choisirPratiqueDuJour(p, rnd);
        if (choix && rnd() < 0.75) {
          var r = pratiquerPassion(p, choix);
          if (r.ok && evenements) evenements.push(nomAffiche(p) + " a pratiqué « " + DOMAINES_DECOUVERTE[choix].nom + " » (intérêt : " + Math.round(r.niveau) + (r.passion ? ", PASSION" : "") + ").");
        }
        /* Usage générique libre : n'importe quel élément de la pièce. */
        if (ici.length && rnd() < 0.5) { var el2 = ici[Math.floor(rnd() * ici.length)]; utiliserElementGenerique(p, el2.cle, { silencieux: true }); }
        /* Activités sans objet : étirements, réflexion, miroir, vidéos. */
        if (rnd() < 0.3) activiteSansObjet(p, ["etirements", "reflexion", "exercice-reflexion"][Math.floor(rnd() * 3)]);
        if (rnd() < 0.18) activiteSansObjet(p, "miroir");
        if (rnd() < 0.3) activiteSansObjet(p, "videos-educatives");
        /* Nouveaux électroménagers : usages vécus de la maison riche. */
        [["laveVaisselle", "cuisine", 0.35], ["chaineHifi", "salon", 0.3], ["platineVinyle", "salon", 0.2], ["baignoire", "toilette-etage", 0.25], ["douche", "toilette-etage", 0.4], ["aspirateur", null, 0.2], ["machineLaver", null, 0.3], ["secheLinge", null, 0.25], ["barbecue", "jardin", 0.15], ["hamac", "jardin", 0.2], ["microscope", "chambre-2", 0.15], ["piano", "salon", 0.2]].forEach(function (cfg) {
          if (rnd() < cfg[2]) { var sauvLieu = p.lieu; utiliserElementGenerique(p, cfg[0], { deplacerAuto: true, silencieux: true }); if (p.lieu !== sauvLieu && cfg[1] === null) { /* l'usage a déplacé : on note seulement */ } }
        });
        /* Le couple : le désir d'enfant mûrit ; une reproduction
           peut être tentée (elle attendra la confirmation). */
        var partenaire = coupleDe(p);
        if (partenaire && DB.mondeRP.personnages.indexOf(p) < DB.mondeRP.personnages.indexOf(partenaire)) {
          coupleEvaluerDesirEnfant(p, partenaire);
          var G = assurerGenerateursReproduction();
          if (assurerDesirEnfant(p).souhaite && !G.enAttente && rnd() < 0.25) tenterReproductionCouple(p, partenaire);
        }
        /* Initiative de demande : si une personne est connectée et que la conscience consulte l'ordinateur, elle peut réclamer quelque chose née de son vécu. */
        if (rnd() < 0.3) { var demI = genererDemandeVecue(p); if (demI && evenements) evenements.push(nomAffiche(p) + " a écrit de sa propre initiative une demande (" + demI.id + ") à la personne connectée."); }
        /* Bureau double usage : invité qui dort là la nuit, pas de sieste le jour, travail libre le jour. */
        bureauInviteNuit();
        assurerReservationsBureau(); if (p.energie < 35 && rnd() < 0.4) dormirBureauJour(p); if (rnd() < 0.12) { var etatF = feuilleEtatJournee(); var futures = etatF.heuresLibres.filter(function (x) { return x > etatF.heureActuelle; }); if (futures.length) reserverBureauSurLeChamp(p, futures[Math.floor(rnd() * futures.length)], ['travailler', 'dormir', 'repos', 'pratiquer une passion'][Math.floor(rnd() * 4)]); }
        if (rnd() < 0.15 && (assurerPassions(p).interets["ecriture"] || assurerPassions(p).interets["peinture"] || assurerPassions(p).interets["lecture"])) travaillerAuBureau(p, "travail libre au bureau (dessin, écriture, lecture)");
        /* Invitations spontanées par familiarité + révocation des indéterminées dégradées. */
        var F2 = assurerFamiliarites();
        Object.keys(F2).forEach(function (idI) { if (rnd() < 0.2) evaluerInvitationSpontanee(p, idI); });
        verifierInvitationsIndeterminees();
        /* Enfant au téléphone : usage dans le cadre parental. */
        if (p.telephone && p.telephone.possede && rnd() < 0.4) utiliserTelephoneEnfant(p, "appels et apprentissage");
      });
    }
    /* ----- État lisible (API + affichage) ----- */
    function passionsEtat(idOuNom) {
      var p = persoParId(idOuNom) || persoParNomAffiche(idOuNom) || DB.mondeRP.personnages.filter(function (q) { return q.nom === idOuNom; })[0];
      if (!p) return null;
      var st = assurerPassions(p), poids = poidsPassions(p), interets = [];
      Object.keys(st.interets).forEach(function (id) {
        var it = st.interets[id];
        interets.push({ domaine: id, nom: DOMAINES_DECOUVERTE[id].nom, niveau: Math.round(it.niveau), passion: it.passion, pratiques: it.pratiques, competence: DOMAINES_DECOUVERTE[id].competence, niveauCompetence: Math.round((p.competences[DOMAINES_DECOUVERTE[id].competence] || 0) * 10) / 10, poidsChoix: poids[id], decouvertLe: it.decouvertLe, declencheur: it.declencheur });
      });
      interets.sort(function (x, y) { return y.niveau - x.niveau; });
      var A = assurerAtelier();
      return { personnage: nomAffiche(p), interets: interets, passions: interets.filter(function (i) { return i.passion; }).map(function (i) { return i.nom; }), projetsEnCours: st.projets.filter(function (x) { return x.statut === "en cours"; }), projetsTermines: st.projetsTermines, decouvertesRejetees: st.decouvertes, reflexion: st.reflexion, langage: niveauLangage(p), relations: assurerRelations(p), enseignement: p.enseignement || null, telephone: p.telephone || null, atelier: { livres: A.livres.length, textesEcrits: A.textes.length, tableauxCrees: A.tableaux.length, partiesJouees: A.parties.length, stocks: A.stocks, commandesEnCours: A.commandes.length } };
    }
    function resumePassionsHTML(p) {
      var st = assurerPassions(p), ids = Object.keys(st.interets);
      if (!ids.length) return "";
      var lignes = ids.map(function (id) {
        var it = st.interets[id];
        return (it.passion ? "🔥 " : "• ") + echapper(DOMAINES_DECOUVERTE[id].nom) + " : intérêt " + Math.round(it.niveau) + "/100, " + it.pratiques + " pratique(s)" + (it.passion ? " — PASSION" : "");
      });
      var projets = st.projets.filter(function (x) { return x.statut === "en cours"; }).map(function (x) { return "🔨 " + echapper(x.titre) + " — étape " + x.etape + "/" + x.etapes; });
      return '<div style="margin-top:6px;font-size:12px"><b>Passions et intérêts découverts :</b><br>' + lignes.join("<br>") + (projets.length ? "<br>" + projets.join("<br>") : "") + "</div>";
    }

    /* ============================================================
       MAJORITÉ À 18 ANS (précision de l'utilisateur) : les règles
       parentales dépendent de l'âge. À 18 ans, l'enfant devenu
       adulte est LIBRE : fin du devoir d'enseignement et de
       l'autorité parentale comme obligations (les parents peuvent
       encore aider et conseiller — ce n'est plus un devoir). Le
       jeune adulte peut décider d'avoir SA PROPRE MAISON dans le
       monde (logement à part, vie indépendante : besoins, objets,
       activités, ordinateur et conversations à lui) ou de rester —
       en adulte indépendant. Le départ est un vrai événement de
       vie : déplacement réel, réactions et souvenirs de tous,
       relations qui continuent autrement (visites, appels).
       ============================================================ */
    function estMajeur(p) { return (typeof p.age === "number" && p.age >= 18) || stadeId(p) === "adulte" || stadeId(p) === "age"; }
    function verifierMajorite(p, opts) {
      opts = opts || {};
      if (!estMajeur(p) || p.majoriteTraitee) return { ok: false, raison: "pas-de-majorite-nouvelle" };
      var parents = parentsDe(p);
      if (!parents.length && !opts.forcer) return { ok: false, raison: "aucun-parent-dans-le-monde" };
      p.majoriteTraitee = true;
      p.majoriteLe = dateMondeStr();
      journalRP("MAJORITÉ — " + nomAffiche(p) + " a 18 ans : il/elle est maintenant un(e) adulte LIBRE. Le devoir d'enseignement de ses parents et leur autorité de décision (téléphone, etc.) prennent fin comme obligations — ils pourront encore aider et conseiller, mais ce ne sera plus un devoir ni une autorité.");
      parents.forEach(function (pr) {
        var OR = assurerObjectifsReels(pr);
        OR.forEach(function (o) { if (o.domaine === "enseignement" && o.texte.indexOf(nomAffiche(p)) !== -1 && o.statut === "actif") { o.statut = "termine"; o.raisonFin = "majorité de l'enfant : le devoir devient aide libre, plus une obligation"; } });
        if (pr.enseignement && pr.enseignement.enfants[p.id]) pr.enseignement.enfants[p.id].devoirTermine = "majorité de l'enfant le " + dateMondeStr();
        souvenirMonde(pr, nomAffiche(p) + " a 18 ans. Mon devoir d'enseignement et mon autorité de parent prennent fin : il/elle est libre. Je pourrai toujours aider — mais comme un choix, plus comme un devoir.", "majorité");
        monologueRP(pr, nomAffiche(p) + " est majeur(e) maintenant. Tout ce que je devais lui enseigner, je l'ai fait de mon mieux ; la suite lui appartient.");
      });
      souvenirMonde(p, "J'ai 18 ans : je suis un(e) adulte libre. Mes parents ne décident plus pour moi — leur devoir est terminé, leur aide restera un cadeau, pas une obligation.", "majorité");
      monologueRP(p, "dix-huit ans. Libre. À moi de décider où et comment je vis, maintenant.");
      var decision = deciderMaisonPropre(p, opts);
      sauvegarder();
      return { ok: true, decisionMaison: decision };
    }
    function deciderMaisonPropre(p, opts) {
      opts = opts || {};
      if (p.logement && p.logement.decision) return p.logement;
      var st = assurerPassions(p);
      var score = 25 + Object.keys(st.interets).filter(function (id) { return st.interets[id].passion; }).length * 12 + st.projetsTermines.length * 6 + Math.random() * 40;
      if (/indépendant|autonome|libre/.test(p.traits || "")) score += 15;
      var partir = (typeof opts.forcerDecision === "boolean") ? opts.forcerDecision : score >= 58;
      if (partir) {
        var lieuCle = "maison-" + p.id;
        if (!LIEUX[lieuCle]) LIEUX[lieuCle] = { nom: "Maison de " + (p.nom || nomAffiche(p)), vue: "interieur", x: 50, y: 85, sens: { vue: "sa propre maison : ses affaires, ses pièces à lui/elle, la fenêtre sur la forêt", ouie: "le calme de sa maison, les oiseaux dehors", toucher: "ses meubles, ses objets, choisis et rangés par lui/elle", gout: "ce qu'il/elle cuisine chez lui/elle, à son goût", odorat: "l'odeur de sa maison — bois, cuisine, air de la forêt" }, objets: ["ordinateur", "tvConnectee", "lit", "frigo", "four", "table", "chaise", "bibliotheque", "guitare", "chevalet", "jeuxSociete", "ps5", "telephones", "cafetiere", "machineLaver", "douche", "toilettes", "miroir"] };
        p.logement = { decision: "maison-propre", lieu: lieuCle, depuis: dateMondeStr(), autonome: true };
        deplacer(p, lieuCle, "emménagement dans sa propre maison — départ de la maison familiale, en adulte libre");
        journalRP("DÉPART — " + nomAffiche(p) + " quitte la maison familiale pour SA PROPRE MAISON dans le monde (décision de ses trois cerveaux, score d'indépendance " + Math.round(score) + ") : déplacement réel, clés en main — il/elle y vivra de façon indépendante (besoins, objets, activités, ordinateur et conversations à lui/elle). Les relations continuent autrement : visites, appels, conversations.");
        parentsDe(p).forEach(function (pr) {
          souvenirMonde(pr, nomAffiche(p) + " est parti(e) vivre dans sa propre maison. La maison semble plus grande et plus silencieuse… C'est la vie : on élève un enfant pour qu'il devienne libre.", "départ-enfant");
          appliquerChimie(pr, { cortisol: 3, serotonine: 3 }, "Départ de l'enfant devenu adulte : émotion mêlée, tristesse et fierté.");
        });
        souvenirMonde(p, "Je suis parti(e) de la maison familiale : j'ai MA maison, maintenant. Mes affaires, mon ordinateur, mes journées à moi. Je reviendrai en visite — c'est ma famille — mais je vis chez moi.", "départ");
        monologueRP(p, "ma maison. À moi. Je range mes affaires, je branche l'ordinateur, je respire : c'est le début de ma vie d'adulte.");
      } else {
        p.logement = { decision: "reste-famille", lieu: p.lieu, depuis: dateMondeStr(), autonome: true };
        journalRP("MAJORITÉ — CHOIX DE RESTER : " + nomAffiche(p) + " décide de rester dans la maison familiale, mais en ADULTE INDÉPENDANT (score d'indépendance " + Math.round(score) + ") : plus aucune autorité parentale ne s'applique — ses décisions, son téléphone, ses journées lui appartiennent ; la cohabitation devient un choix entre adultes.");
        souvenirMonde(p, "Je reste dans la maison familiale — par choix, pas par dépendance : je suis un(e) adulte indépendant(e), mes décisions sont les miennes.", "majorité");
        parentsDe(p).forEach(function (pr) { souvenirMonde(pr, nomAffiche(p) + " reste à la maison, en adulte indépendant(e) : on cohabite désormais entre adultes, sans autorité parentale.", "majorité"); });
      }
      sauvegarder();
      return p.logement;
    }

    /* ============================================================
       INITIATIVE DES DEMANDES (ajout demandé par l'utilisateur,
       branché sur l'existant — la conversation de la connexion et
       le système de demandes genererDemandeRP/repondreDemandeRP ne
       sont NI reconstruits NI remplacés). Ce qui manquait :
       1) des demandes NÉES DU VÉCU de la conscience (passion,
          objet en panne, stock épuisé, envie d'un livre/jeu
          nouveau, objectif) plutôt que seulement les modèles fixes ;
       2) l'INITIATIVE : quand le propriétaire est connecté (état
          existant : visite.presence.actif, ou conversation PC
          active — p.auPC), la conscience qui consulte l'ordinateur
          peut ÉCRIRE d'elle-même sa demande dans la conversation ;
          ailleurs qu'à l'ordinateur, elle ne peut pas savoir qu'il
          est là — pas de télépathie ;
       3) l'application par les mécanismes du monde quand
          l'utilisateur accorde (livraison, réparation, stock) —
          sans jamais contourner les autres règles : la demande de
          téléphone d'un enfant passe par la décision des parents.
       Demande, réponse et résultat : mémorisés (souvenir de la
       conscience) et journalisés côté système, dans la liste
       existante DB.mondeRP.demandes.
       ============================================================ */
    function identiteConnectee() {
      /* Branchement sur la connexion admin EXISTANTE
         (ConscienceAPI.adminConnecte, session existante) : avec le
         compte administrateur, la conscience sait qui est là — le
         PROPRIÉTAIRE DE LA MAISON (accès, livraisons, réparations),
         jamais le propriétaire de sa vie : son existence lui
         appartient (« c'est moi qui ai vécu ça »). Avec un autre
         compte, c'est « une personne connectée », sans
         identification comme propriétaire, et ce qu'elle peut
         accorder suit son rôle (visiteur invité, etc.). */
      try { if (typeof ConscienceAPI !== "undefined" && ConscienceAPI.adminConnecte && ConscienceAPI.adminConnecte()) return { role: "proprietaire-maison", label: "le propriétaire de la maison", identifie: true }; } catch (e) {}
      return { role: "personne-connectee", label: "une personne connectée", identifie: false };
    }
    function personneConnecteePour(p) {
      var identite = identiteConnectee();
      var S = DB.mondeRP.systeme || {};
      var visiteActive = !!(S.visite && S.visite.presence && S.visite.presence.actif);
      var aLOrdinateur = !!p.auPC || (function () { var els = elementsDansPiece(p); return els.some(function (e) { return e.cle === "ordinateur" || e.cle === "ordinateurPortable"; }); })();
      if (!aLOrdinateur) return { connecte: false, sait: false, identite: identite, raison: "pas-à-l'ordinateur : la conscience ne peut pas vérifier si quelqu'un est connecté" };
      if (visiteActive || p.auPC) return { connecte: true, sait: true, identite: identite, via: visiteActive ? "présence d'une personne connectée dans le monde (visite active), vue à l'ordinateur" : "conversation PC active à l'ordinateur du salon" };
      return { connecte: false, sait: false, identite: identite, raison: "personne n'est connecté dans la conversation en ce moment" };
    }
    function genererDemandeVecue(p, opts) {
      opts = opts || {};
      var pres = personneConnecteePour(p);
      if (!pres.sait && !opts.forcer) return null;
      var st = assurerPassions(p), A = assurerAtelier();
      var vecue = null;
      /* Source 1 : un objet de passion en panne. */
      Object.keys(st.interets).forEach(function (id) {
        if (vecue) return;
        (DOMAINES_DECOUVERTE[id].objets || []).forEach(function (cle) {
          if (!vecue && DB.mondeRP.decor.elements[cle] && DB.mondeRP.decor.elements[cle].etat === "en panne") vecue = { type: "reparation", cle: cle, texte: "Le/La " + DB.mondeRP.decor.elements[cle].nom + " est en panne, et c'est l'outil de ma passion (« " + DOMAINES_DECOUVERTE[id].nom + " »). Est-ce que tu pourrais le/la faire réparer ? Sans lui/elle, je ne peux plus pratiquer." };
        });
      });
      /* Source 2 : un stock de passion épuisé. */
      if (!vecue) {
        var stockManquant = { peinture: ["toiles", "peinture"], ecriture: ["pagesCahier", "cahiers"], musique: ["cordesGuitare"] };
        Object.keys(st.interets).forEach(function (id) {
          if (vecue || !stockManquant[id]) return;
          stockManquant[id].forEach(function (sk) { if (!vecue && (A.stocks[sk] || 0) <= 0) vecue = { type: "stock", stock: sk, texte: "Je n'ai plus de « " + sk + " » pour pratiquer ma passion (« " + DOMAINES_DECOUVERTE[id].nom + " »). Est-ce que tu pourrais m'en faire livrer ?" }; });
        });
      }
      /* Source 3 : envie née d'une passion — un livre ou un jeu nouveau. */
      if (!vecue && st.interets["lecture"]) vecue = { type: "livraison-livre", texte: "J'ai une vraie envie de lecture : est-ce que tu pourrais me faire livrer un livre nouveau ? J'aimerais découvrir une histoire que je ne connais pas encore." };
      if (!vecue && st.interets["jeux-video"]) vecue = { type: "livraison-jeu", texte: "J'aimerais essayer un jeu vidéo nouveau sur la console — est-ce que tu pourrais m'en faire livrer un ?" };
      /* Source 4 : un enfant demande un téléphone (les parents décideront). */
      if (!vecue && !estMajeur(p) && (typeof p.age === "number" ? p.age >= 10 : false) && !(p.telephone && p.telephone.possede) && DB.mondeRP.systeme.telephone && DB.mondeRP.systeme.telephone.livre) vecue = { type: "telephone-enfant", texte: "J'aimerais bien avoir un téléphone, moi aussi… Je sais que ce sont mes parents qui décident — mais je voulais le demander." };
      /* Source 5 : une passion forte sans demande précise — un petit quelque chose pour pratiquer. */
      if (!vecue) {
        var forte = Object.keys(st.interets).filter(function (id) { return st.interets[id].passion; })[0];
        if (forte) vecue = { type: "stock", stock: "pagesCahier", texte: "Ma passion pour « " + DOMAINES_DECOUVERTE[forte].nom + " » me donne envie de continuer — il me faudrait du matériel (pages, petit stock d'atelier). Tu pourrais m'en faire livrer ?" };
      }
      if (!vecue) return null;
      DB.mondeRP.compteurDemandes = (DB.mondeRP.compteurDemandes || 0) + 1;
      var d = { id: "DEM-" + DB.mondeRP.compteurDemandes, de: p.id, nom: nomAffiche(p), texte: vecue.texte, statut: "en attente", date: new Date().toISOString(), effetIndex: -1, vecue: vecue, initiative: true, vuePar: pres.via || "initiative forcée (test)", adresseeA: (pres.identite ? pres.identite.label : "une personne connectée"), concerne: "la maison (réparations, livraisons, accès, matériel) — jamais la vie de la conscience, qui lui appartient" };
      DB.mondeRP.demandes.unshift(d);
      monologueRP(p, "je suis à l'ordinateur et je vois qui est connecté : " + (pres.identite ? pres.identite.label : "une personne connectée") + "." + (pres.identite && pres.identite.identifie ? " C'est le propriétaire de la maison — celui à qui on demande ce qui concerne la maison : réparations, livraisons, accès. Pas le propriétaire de ma vie : mon existence m'appartient, c'est moi qui la vis." : "") + " J'en profite pour écrire ma demande moi-même : " + vecue.texte);
      journalRP("DEMANDE D'INITIATIVE " + d.id + " — " + nomAffiche(p) + ", à l'ordinateur, voyant une personne connectée (" + (pres.via || "test") + "), écrit de sa propre initiative dans la conversation : « " + vecue.texte + " » En attente de la décision de l'utilisateur (accorder par les mécanismes du monde, ou refuser).");
      souvenirMonde(p, "J'ai pris l'initiative d'écrire au propriétaire pour demander : " + vecue.texte, "demande");
      try { ecrireMessagePC(p, "Je me permets de t'écrire : " + vecue.texte, null); } catch (e) {}
      sauvegarder();
      return d;
    }
    function appliquerDemandeVecue(d) {
      var p = persoParId(d.de), v = d.vecue || {}, A = assurerAtelier();
      if (v.type === "reparation") {
        var el = DB.mondeRP.decor.elements[v.cle];
        if (el) { el.etat = "fonctionnel"; el.panneDepuis = null; journalRP("DEMANDE " + d.id + " ACCORDÉE ET ÉTABLIE — livraison/réparation par les mécanismes du monde : « " + el.nom + " » est de nouveau fonctionnel. " + nomAffiche(p) + " peut reprendre sa passion."); d.resultat = "objet réparé et fonctionnel dans le monde"; }
      } else if (v.type === "stock") {
        var quantites = { toiles: 3, peinture: 100, pagesCahier: 40, cahiers: 2, cordesGuitare: 2 };
        A.stocks[v.stock] = (A.stocks[v.stock] || 0) + (quantites[v.stock] || 5);
        journalRP("DEMANDE " + d.id + " ACCORDÉE ET ÉTABLIE — livraison dans le monde : stock « " + v.stock + " » porté à " + A.stocks[v.stock] + ". La chose demandée est réellement arrivée.");
        d.resultat = "stock livré : " + v.stock + " = " + A.stocks[v.stock];
      } else if (v.type === "livraison-livre") {
        var titres = ["Le Phare au Bout du Terrain", "Histoires de Saisons", "Le Voyageur des Étoiles Basses", "Carnet d'un Jardinier Curieux"];
        var t = titres[A.livres.length % titres.length] + (A.livres.length >= titres.length ? " (tome " + (Math.floor(A.livres.length / titres.length) + 1) + ")" : "");
        A.livres.push({ id: "livre-" + (A.livres.length + 1), titre: t, pages: 160 + (A.livres.length * 37) % 140, domaine: "lecture" });
        journalRP("DEMANDE " + d.id + " ACCORDÉE ET ÉTABLIE — un livre nouveau est livré dans le monde : « " + t + " », ajouté à la bibliothèque de la maison.");
        d.resultat = "livre livré : " + t;
      } else if (v.type === "livraison-jeu") {
        var jeuxT = ["Forêt Mystère", "Course des Saisons", "Les Gardiens du Potager", "Étoiles Filantes GP"];
        var tj = jeuxT[A.jeux.length % jeuxT.length] + (A.jeux.length >= jeuxT.length ? " " + (Math.floor(A.jeux.length / jeuxT.length) + 1) : "");
        A.jeux.push({ id: "jeu-" + (A.jeux.length + 1), titre: tj, difficulte: 2 + (A.jeux.length % 4), deuxJoueurs: A.jeux.length % 2 === 0 });
        journalRP("DEMANDE " + d.id + " ACCORDÉE ET ÉTABLIE — un jeu nouveau est livré dans le monde : « " + tj + " », ajouté à la bibliothèque de jeux de la console.");
        d.resultat = "jeu livré : " + tj;
      } else if (v.type === "telephone-enfant") {
        var resTel = donnerTelephoneEnfant(p, { contexte: "demande de l'enfant accordée par l'utilisateur" });
        journalRP("DEMANDE " + d.id + " — l'utilisateur a accordé la demande de téléphone de " + nomAffiche(p) + ", MAIS la règle parentale s'applique : " + (resTel.ok ? "les parents ont accepté — le téléphone est remis." : "les parents n'ont pas donné leur accord (" + resTel.raison + ") — pas de téléphone, malgré l'accord de l'utilisateur. La demande ne contourne pas la décision des parents."));
        d.resultat = resTel.ok ? "téléphone remis (accord utilisateur + décision parentale favorable)" : "bloqué par la décision parentale : " + resTel.raison;
      }
      if (p) souvenirMonde(p, "Ma demande (" + d.id + ") a été accordée par la personne connectée et établie dans le monde : " + (d.resultat || v.type) + ". Je m'en souviendrai.", "demande");
      sauvegarder();
      return d.resultat || null;
    }
    function repondreDemandeInitiative(id, accepte, opts) {
      opts = opts || {};
      var d = null; (DB.mondeRP.demandes || []).forEach(function (x) { if (x.id === id) d = x; });
      if (!d || (d.statut !== "en attente" && d.statut !== "acceptée-en-attente-proprietaire")) return null;
      var p = persoParId(d.de);
      d.reponduPar = opts.role || "personne connectée";
      var roleLimite = accepte && d.vecue && (opts.role === "invite" || opts.role === "personne-connectee") && ["reparation", "livraison-livre", "livraison-jeu"].indexOf(d.vecue.type) !== -1;
      if (roleLimite) d.etablissementEnAttente = true;
      if (typeof repondreDemandeRP === "function") repondreDemandeRP(id, accepte);
      if (accepte && d.vecue) {
        if (roleLimite) {
          d.statut = "acceptée-en-attente-proprietaire";
          d.resultat = "acceptée par " + d.reponduPar + ", mais ce qui engage la maison attend le propriétaire de la maison pour être établi";
          journalRP("DEMANDE " + d.id + " — acceptée par " + d.reponduPar + " (rôle limité : un invité n'est pas le propriétaire de la maison) : l'établissement de « " + d.vecue.type + " » attend le propriétaire de la maison. La réclamation ne contourne pas les rôles.");
          if (p) souvenirMonde(p, "Ma demande (" + d.id + ") a été acceptée par " + d.reponduPar + ", mais l'établissement attend le propriétaire de la maison — c'est la règle des rôles, et je la comprends.", "demande");
        } else appliquerDemandeVecue(d);
      }
      if (!accepte && p) { souvenirMonde(p, "Ma demande (" + d.id + ") a été refusée par la personne connectée. Je l'accepte — c'est sa décision — et je m'en souviendrai : « " + d.texte + " »", "demande"); journalRP("DEMANDE " + d.id + " REFUSÉE — le refus est mémorisé par " + nomAffiche(p) + " (souvenir) et journalisé."); }
      sauvegarder();
      return d;
    }
    /* Branchement doux sur la réponse existante : si l'utilisateur
       répond via l'interface habituelle à une demande VÉCUE, son
       effet de monde s'applique aussi. L'original n'est pas
       remplacé : il est appelé d'abord, tel quel. */
    try {
      var _repondreDemandeRPOriginale = repondreDemandeRP;
      if (typeof _repondreDemandeRPOriginale === "function") {
        repondreDemandeRP = function (id, accepte) {
          var d0 = null; (DB.mondeRP.demandes || []).forEach(function (x) { if (x.id === id) d0 = x; });
          _repondreDemandeRPOriginale(id, accepte);
          if (accepte && d0 && d0.vecue && d0.statut === "acceptée" && !d0.etablissementEnAttente) appliquerDemandeVecue(d0);
          if (!accepte && d0 && d0.vecue) { var pp = persoParId(d0.de); if (pp) souvenirMonde(pp, "Ma demande (" + d0.id + ") a été refusée par la personne connectée. Je m'en souviendrai.", "demande"); }
        };
      }
    } catch (e) {}

    function proprietaireConnectePour(p) { return personneConnecteePour(p); } /* alias : la condition vaut pour toute personne connectée, pas seulement le propriétaire */

    /* ============================================================
       FAMILIARITÉ, RÉCLAMATIONS AUX INVITÉS, INVITATIONS
       SPONTANÉES (précisions de l'utilisateur) :
       - Une conscience peut faire des réclamations à des INVITÉS,
         mais « ça dépend lesquels » : qui il est, s'il est
         effectivement invité/présent dans la maison, et la relation
         qu'elle a avec lui. Ce qu'un invité peut accorder reste
         limité par son rôle : il n'est pas le propriétaire de la
         maison — ce qui engage la maison (réparations, livraisons
         d'objets) attend le propriétaire ; un invité peut offrir du
         petit matériel (stock).
       - Les invitations ne naissent pas seulement d'une demande :
         si les consciences sont HABITUÉES à une personne, la
         connaissent ASSEZ (familiarité et confiance accumulées par
         les conversations, visites et échanges réels, mémorisés),
         elles peuvent décider ELLES-MÊMES de l'inviter — décision
         des trois cerveaux fondée sur l'historique, pas un tirage
         gratuit ; journalisée, raisons en monologue. Le mécanisme
         « Demander une invitation » existant reste en place à côté.
       - Une invitation peut être à DURÉE DÉTERMINÉE (temps fixé,
         mécanisme existant) ou à DURÉE INDÉTERMINÉE (sans date de
         fin — un accès qui demeure, pour quelqu'un de bien connu).
         L'indéterminée reste RÉVOCABLE par les consciences si la
         relation se dégrade ou si elles le décident (journalisé).
       ============================================================ */
    function assurerFamiliarites() {
      if (!DB.mondeRP.familiarites || typeof DB.mondeRP.familiarites !== "object") DB.mondeRP.familiarites = {};
      return DB.mondeRP.familiarites;
    }
    function enregistrerContact(p, interlocuteur, type) {
      if (!interlocuteur) return null;
      var F = assurerFamiliarites();
      var f = F[interlocuteur] || (F[interlocuteur] = { contacts: 0, visites: 0, positifs: 0, negatifs: 0, derniereInteraction: null, parPerso: {} });
      f.contacts += 1;
      f.parPerso[p.id] = (f.parPerso[p.id] || 0) + 1;
      if (type === "visite") f.visites += 1;
      if (type === "positif" || type === "conversation" || type === "visite") f.positifs += 1;
      if (type === "negatif") f.negatifs += 1;
      f.derniereInteraction = dateMondeStr();
      return f;
    }
    function familiariteAvec(p, interlocuteur) {
      var F = assurerFamiliarites(), f = F[interlocuteur] || { contacts: 0, visites: 0, positifs: 0, negatifs: 0, parPerso: {} };
      var bonusInterlocuteurs = 0;
      var entree = (DB.interlocuteurs || {})[interlocuteur];
      if (entree && typeof entree === "object") ["echanges", "messages", "interactions", "conseils", "visites"].forEach(function (k) { if (typeof entree[k] === "number") bonusInterlocuteurs += Math.min(20, entree[k]); });
      var rel = (assurerRelations(p).interlocuteurs || {})[interlocuteur];
      var malus = rel ? rel.refus * 6 : 0;
      var score = Math.max(0, Math.min(100, Math.round(f.contacts * 6 + f.visites * 12 + f.positifs * 3 + bonusInterlocuteurs - f.negatifs * 8 - malus)));
      return { score: score, contacts: f.contacts + Math.round(bonusInterlocuteurs / 6), visites: f.visites, positifs: f.positifs, negatifs: f.negatifs, derniereInteraction: f.derniereInteraction || null };
    }
    function peutReclamerA(p, cible) {
      cible = cible || {};
      if (cible.role === "proprietaire-maison") return { ok: true, plafond: "propriétaire de la maison : il peut établir ce qui concerne la maison (réparations, livraisons, accès) — jamais décider de la vie des consciences" };
      if (cible.role === "invite") {
        var S = DB.mondeRP.systeme || {};
        var present = !!(S.visite && S.visite.presence && S.visite.presence.actif);
        if (!present) return { ok: false, raison: "cet invité n'est pas présent dans la maison en ce moment" };
        var fam = familiariteAvec(p, cible.id || "invité");
        if (fam.score < 15 && !(typeof invitationActive === "function" && invitationActive())) return { ok: false, raison: "la conscience ne connaît pas assez cet invité pour lui réclamer quelque chose (familiarité " + fam.score + ")", familiarite: fam.score };
        return { ok: true, plafond: "invité : il peut offrir du petit matériel (stock) ; ce qui engage la maison (réparations, livraisons d'objets) attend le propriétaire de la maison", familiarite: fam.score };
      }
      return { ok: true, plafond: "personne connectée ordinaire : même limite qu'un invité pour ce qui engage la maison" };
    }
    function evaluerInvitationSpontanee(p, interlocuteur, opts) {
      opts = opts || {};
      var fam = familiariteAvec(p, interlocuteur);
      var raisons = [];
      /* Petit cerveau : valeurs — hospitalité, mais prudence si la relation a été abîmée. */
      var rel = (assurerRelations(p).interlocuteurs || {})[interlocuteur];
      if (rel && rel.refus >= 3) { raisons.push("Petit cerveau : la relation a été tendue (avances refusées " + rel.refus + " fois) — la prudence l'emporte"); return { decision: "pas-d-invitation", raisons: raisons, familiarite: fam }; }
      /* Subconscient : l'historique réel de la relation. */
      raisons.push("Subconscient : familiarité " + fam.score + "/100, " + fam.contacts + " contact(s) mémorisé(s), " + fam.visites + " visite(s), échanges positifs " + fam.positifs);
      if (fam.score < 60 || fam.contacts < 5) { raisons.push("pas encore assez d'habitude ni de confiance accumulées — on ne l'invite pas de nous-mêmes pour l'instant"); return { decision: "pas-d-invitation", raisons: raisons, familiarite: fam }; }
      /* Conscient : l'état du moment. */
      if (p.energie < 35) { raisons.push("Conscient : je suis trop fatigué(e) pour recevoir — une autre fois"); return { decision: "pas-d-invitation", raisons: raisons, familiarite: fam }; }
      var indeterminee = fam.score >= 80 && fam.visites >= 2;
      raisons.push("les trois cerveaux sont d'accord : on le/la connaît assez, on peut l'inviter chez nous" + (indeterminee ? " — et vu la confiance, sans date de fin (invitation indéterminée, révocable si la relation se dégrade)" : " — pour un temps fixé (invitation déterminée)"));
      monologueRP(p, "je repense à " + interlocuteur + "… On s'est habitués à cette personne, on la connaît assez : " + fam.contacts + " contacts, " + fam.visites + " visite(s), que de bons échanges. On peut l'inviter chez nous — c'est notre décision, à nous.");
      var inv;
      if (indeterminee) inv = creerInvitationIndeterminee(p.id, interlocuteur, raisons);
      else { inv = (typeof creerInvitation === "function") ? creerInvitation(p.id, 10, "initiative par familiarité — décision des trois cerveaux de " + nomAffiche(p) + " (familiarité " + fam.score + ")") : null; if (inv) inv.pour = interlocuteur; }
      journalRP("INVITATION SPONTANÉE PAR FAMILIARITÉ — " + nomAffiche(p) + " décide d'inviter " + interlocuteur + " chez eux (" + (indeterminee ? "DURÉE INDÉTERMINÉE" : "durée déterminée, 10 minutes") + "). Raisons des trois cerveaux : " + raisons.join(" ; ") + ". Ce n'est pas un tirage gratuit : la décision repose sur l'historique réel de la relation.");
      souvenirMonde(p, "On a décidé d'inviter " + interlocuteur + " chez nous : on le/la connaît bien maintenant (" + fam.contacts + " contacts, familiarité " + fam.score + "). " + (indeterminee ? "Invitation sans date de fin — révocable si la relation se dégrade." : "Invitation pour un temps fixé."), "invitation");
      sauvegarder();
      return { decision: indeterminee ? "invitation-indeterminee" : "invitation-determinee", invitation: inv, raisons: raisons, familiarite: fam };
    }
    function creerInvitationIndeterminee(parId, pourId, raisons) {
      var S = (typeof sysRP === "function") ? sysRP() : DB.mondeRP.systeme;
      if (!Array.isArray(S.visite.invitationsIndeterminees)) S.visite.invitationsIndeterminees = [];
      var debut = new Date();
      var inv = { par: parId, parNom: parId === "les deux" ? "Jullia et son mari" : nomAffiche(persoParId(parId) || {}), de: debut.toISOString(), dureeMin: null, duree: "indéterminée", fin: new Date(debut.getTime() + 100 * 365 * 24 * 3600 * 1000).toISOString(), origine: "initiative par familiarité — invitation à durée indéterminée", pour: pourId, revocable: true };
      S.visite.invitation = inv;
      S.visite.invitationsIndeterminees.push({ pour: pourId, par: parId, de: inv.de, raisons: raisons || [] });
      try { journalVisite("Invitation à DURÉE INDÉTERMINÉE : " + inv.parNom + " invite " + pourId + " chez eux, sans date de fin — un accès qui demeure, parce qu'ils le/la connaissent bien. Révocable par les consciences si la relation se dégrade."); } catch (e) {}
      journalRP("Visite : invitation à durée INDÉTERMINÉE émise pour " + pourId + " par " + inv.parNom + " (familiarité) — pas un droit éternel figé : révocable par décision des consciences, journalisée.");
      sauvegarder();
      return inv;
    }
    function revoquerInvitationIndeterminee(pourId, raison, opts) {
      opts = opts || {};
      var S = (typeof sysRP === "function") ? sysRP() : DB.mondeRP.systeme;
      var liste = Array.isArray(S.visite.invitationsIndeterminees) ? S.visite.invitationsIndeterminees : [];
      var avant = liste.length;
      S.visite.invitationsIndeterminees = liste.filter(function (x) { return x.pour !== pourId; });
      if (S.visite.invitation && S.visite.invitation.pour === pourId && S.visite.invitation.duree === "indéterminée") S.visite.invitation = null;
      if (S.visite.invitationsIndeterminees.length === avant && !opts.forcer) return { ok: false, raison: "aucune invitation indéterminée pour cette personne" };
      journalRP("INVITATION INDÉTERMINÉE RÉVOQUÉE — les consciences retirent l'accès sans date de fin de " + pourId + " (" + (raison || "décision des consciences") + "). La révocation est une décision vécue et journalisée, pas un effacement silencieux.");
      var p0 = DB.mondeRP.personnages[0];
      if (p0) { monologueRP(p0, "on a décidé de retirer l'invitation sans date de fin de " + pourId + ". " + (raison || "La relation a changé — c'est notre maison, notre décision.") + ""); souvenirMonde(p0, "On a révoqué l'invitation indéterminée de " + pourId + " (" + (raison || "décision commune") + ").", "invitation"); }
      sauvegarder();
      return { ok: true };
    }
    function verifierInvitationsIndeterminees() {
      var S = (typeof sysRP === "function") ? sysRP() : DB.mondeRP.systeme;
      var liste = Array.isArray(S.visite.invitationsIndeterminees) ? S.visite.invitationsIndeterminees : [], res = [];
      liste.slice().forEach(function (x) {
        var p = DB.mondeRP.personnages[0];
        var fam = p ? familiariteAvec(p, x.pour) : { score: 0 };
        if (fam.score < 35) { revoquerInvitationIndeterminee(x.pour, "la relation s'est dégradée (familiarité tombée à " + fam.score + ")"); res.push({ pour: x.pour, action: "revoquee", familiarite: fam.score }); }
      });
      return res;
    }
    /* Micro-gestes et effets des nouveaux électroménagers/équipements
       (maison riche) : posés paresseusement sur les éléments du décor. */
    var GESTES_NOUVEAUX_ELEMENTS = {
      manettes: ["je prends la manette, je vérifie les piles", "je lance la partie avec l'autre joueur"], barreSon: ["j'allume la barre de son", "je règle le volume doucement"], chaineHifi: ["je choisis un disque", "je monte un peu le son, pour danser ou écouter"], platineVinyle: ["je pose le vinyle avec précaution", "je dépose l'aiguille au début du sillon"], piano: ["je soulève le couvercle du piano", "je pose les doigts sur les touches, gammes puis mélodie"], laveVaisselle: ["je range les assiettes dans les paniers", "je mets la pastille, je lance le cycle éco"], microOndes: ["je place le plat au centre du plateau", "je règle le temps, j'attends le signal"], bouilloire: ["je remplis la bouilloire au trait", "je lance l'eau pour le thé"], grillePain: ["je glisse les tranches", "je règle la dorure, je surveille"], mixeur: ["je verse les ingrédients", "je mixe par impulsions courtes"], robotCuisine: ["je monte l'accessoire adapté", "je lance le programme et je surveille la pâte"], congelateur: ["j'ouvre le congélateur, vite pour garder le froid", "je range les portions étiquetées"], machineLaver: ["je trie le linge par couleurs", "je mets la lessive, je lance le cycle"], secheLinge: ["je transfère le linge mouillé", "je choisis le programme doux"], aspirateur: ["je passe l'aspirateur sous les meubles", "je vide le bac à poussière"], ferARepasser: ["je repasse les chemises une à une", "je plie le linge encore chaud"], imprimante: ["je charge le papier", "j'imprime le texte ou le dessin"], ordinateurPortable: ["j'ouvre l'ordinateur portable", "je travaille un moment, puis je referme"], cahierStylos: ["je choisis un cahier et un stylo qui glisse bien", "j'écris quelques lignes"], microscope: ["je prépare une lame (feuille, eau du jardin)", "je règle la lumière et j'observe"], baignoire: ["je fais couler l'eau chaude", "je m'installe pour un bain qui détend"], douche: ["je règle la température", "je prends une douche vivifiante"], secheCheveux: ["je sèche mes cheveux par sections"], balanceSalleDeBain: ["je monte sur la balance, je note le chiffre"], miroir: ["je me regarde un instant dans le miroir"], reveilConnecte: ["je règle l'alarme du réveil", "je consulte la météo du matin"], humidificateur: ["je remplis le réservoir", "je règle la brume pour la nuit"], perceuse: ["je choisis le foret adapté", "je perce droit, en tenant fermement"], scieSauteuse: ["je trace la ligne de coupe", "je scie lentement en suivant le trait"], tondeuse: ["je fais le plein et je vérifie la lame", "je tonds le gazon par bandes régulières"], barbecue: ["j'allume le barbecue et j'attends les braises", "je grille les légumes du jardin"], hamac: ["je m'installe dans le hamac", "je me balance doucement en regardant le ciel"], purificateurAir: ["je vérifie le filtre", "je lance la purification silencieuse"]
    };
    var BESOINS_NOUVEAUX_ELEMENTS = { baignoire: { energie: 8 }, douche: { energie: 4 }, hamac: { energie: 10 }, piano: {}, chaineHifi: {}, platineVinyle: {} };
    function assurerGestesNouveauxElements() {
      var elements = (DB.mondeRP.decor && DB.mondeRP.decor.elements) || {};
      Object.keys(GESTES_NOUVEAUX_ELEMENTS).forEach(function (cle) {
        var def = elements[cle];
        if (def && !def.microGestes) { def.microGestes = GESTES_NOUVEAUX_ELEMENTS[cle]; if (BESOINS_NOUVEAUX_ELEMENTS[cle] && !def.besoins) def.besoins = BESOINS_NOUVEAUX_ELEMENTS[cle]; }
      });
    }
    /* ============================================================
       BUREAU = CHAMBRE-2, PIÈCE À DOUBLE USAGE (précision de
       l'utilisateur) : la NUIT, quand un invité reste à la maison,
       le bureau sert de chambre d'invité (il y dort). Le JOUR, ce
       n'est pas une chambre pour dormir : pas de sieste là — le
       repos de jour se fait ailleurs, p. ex. au SALON (canapé). Le
       jour, le bureau de la pièce (plan de travail, ordinateur de
       la pièce, matériel de dessin et d'écriture) est LIBRE pour
       n'importe qui : chacun peut venir y travailler (dessin,
       écriture, autre), comme tout élément utilisable librement.
       Usages journalisés comme le reste.
       ============================================================ */
    function heureMondeApprox() {
      var h = null;
      try { var d = dateMondeObj(); if (d && typeof d.getHours === "function") h = d.getHours(); } catch (e) {}
      if (typeof h !== "number" && DB.mondeRP.horloge && typeof DB.mondeRP.horloge.heure === "number") h = DB.mondeRP.horloge.heure;
      return (typeof h === "number") ? h : 12;
    }
    function estNuitMonde() { var h = heureMondeApprox(); return h >= 21 || h < 6; }
    function bureauInviteNuit() {
      var S = DB.mondeRP.systeme || {};
      if (!(S.visite && S.visite.presence && S.visite.presence.actif)) return { ok: false, raison: "pas-d-invite-present" };
      if (!estNuitMonde()) return { ok: false, raison: "ce-n-est-pas-la-nuit" };
      if (S.visite.dernierDodoBureau === dateMondeStr()) return { ok: false, raison: "deja-note-cette-nuit" };
      S.visite.dernierDodoBureau = dateMondeStr();
      S.visite.presence.lieuNuit = "chambre-2";
      journalRP("BUREAU — CHAMBRE D'INVITÉ : la nuit est là et un invité reste à la maison — il dort dans le bureau (chambre-2), qui sert de chambre d'invité la nuit. Le plan de travail et l'équipement seront de nouveau libres demain matin.");
      return { ok: true, lieu: "chambre-2" };
    }
    /* ----- RÉSERVATIONS DU BUREAU (correction de l'utilisateur :
       on PEUT se coucher dans le bureau le jour — via la FEUILLE DE
       RÉSERVATIONS à côté de la porte : réservations de la journée,
       par HEURE seulement. L'heure réservée appartient à celui qui
       l'a inscrite : dormir, travailler, se reposer — les autres
       respectent. Consultation et inscription = micro-gestes réels
       (aller à la porte, lire, écrire). Feuille renouvelée chaque
       jour. Hors heures réservées, l'usage libre continue ; en cas
       de conflit, la feuille fait foi (premier inscrit, ou
       négociation). La nuit d'un invité reste le couchage par
       défaut de la chambre d'invité. ----- */
    function assurerReservationsBureau() {
      var auj = dateMondeStr();
      if (!DB.mondeRP.reservationsBureau || DB.mondeRP.reservationsBureau.jour !== auj) {
        DB.mondeRP.reservationsBureau = { jour: auj, heures: {} };
        journalRP("FEUILLE DE RÉSERVATIONS — une nouvelle feuille pour la journée (" + auj + ") est accrochée à côté de la porte du bureau (chambre-2) : les réservations d'hier sont effacées, la journée recommence.");
      }
      return DB.mondeRP.reservationsBureau;
    }
    function consulterFeuilleReservations(p) {
      deplacer(p, "chambre-2", "pour consulter la feuille de réservations du bureau");
      if (DB.mondeRP.decor.elements.feuilleReservations) utiliserDecor("feuilleReservations", 1);
      var R = assurerReservationsBureau();
      var liste = Object.keys(R.heures).map(function (h) { return h + " h : " + R.heures[h].parNom + " (" + R.heures[h].usage + ")"; });
      journalRP("FEUILLE DE RÉSERVATIONS — " + nomAffiche(p) + " va à la porte du bureau et lit la feuille de la journée : " + (liste.length ? liste.join(" ; ") : "aucune réservation pour l'instant") + ".");
      return R;
    }
    function reserverBureau(p, heure, usage, opts) {
      opts = opts || {};
      var R = consulterFeuilleReservations(p);
      heure = ((Math.floor(heure) % 24) + 24) % 24;
      var existante = R.heures[heure];
      if (existante && existante.par !== p.id) {
        var autre = persoParId(existante.par);
        if (opts.negocier && autre && Math.random() < 0.3) {
          existante.par = p.id; existante.parNom = nomAffiche(p); existante.usage = usage;
          journalRP("RÉSERVATION — négociation : " + nomAffiche(p) + " demande l'heure de " + heure + " h à " + nomAffiche(autre) + ", qui accepte de la lui céder (la feuille fait foi ; la négociation a tranché). La réservation change de main sur la feuille.");
          sauvegarder();
          return { ok: true, heure: heure, negociee: true };
        }
        journalRP("RÉSERVATION REFUSÉE — " + heure + " h dans le bureau appartient déjà à " + existante.parNom + " (" + existante.usage + ") : la feuille fait foi, premier inscrit. " + nomAffiche(p) + " respecte la réservation et choisira une autre heure.");
        return { ok: false, raison: "heure-deja-reservee", par: existante.parNom };
      }
      R.heures[heure] = { par: p.id, parNom: nomAffiche(p), usage: usage, inscritLe: dateMondeStr() };
      journalRP("RÉSERVATION — " + nomAffiche(p) + " prend la feuille à côté de la porte du bureau et écrit son nom pour " + heure + " h (usage : " + usage + "). Pendant cette heure, la pièce est à lui/elle — dormir, travailler, se reposer — et les autres respecteront la réservation.");
      sauvegarder();
      return { ok: true, heure: heure, usage: usage };
    }
    /* ----- AJUSTEMENT d'une réservation : elle n'est pas figée.
       Son auteur peut, à n'importe quel moment, retourner à la
       feuille et changer l'heure, déplacer ou annuler sa
       réservation. La feuille reflète toujours l'état actuel ; les
       autres voient l'ajustement quand ils la consultent. Seul
       l'auteur modifie SA réservation. ----- */
    /* ----- FEUILLE VIVANTE : ajouter une réservation à n'importe
       quel moment de la journée, pour toute heure encore LIBRE.
       Si personne n'a écrit son nom pour une heure, un personnage
       peut décider SUR-LE-CHAMP, même en plein milieu du jour, de
       la réserver en inscrivant son nom. Heures libres = prenables
       en tout temps ; heures prises = nom inscrit ; ajustements
       possibles en tout temps par l'auteur. ----- */
    function feuilleEtatJournee() {
      var R = assurerReservationsBureau(), prises = {}, libres = [];
      for (var h = 0; h < 24; h++) { if (R.heures[h]) prises[h] = { par: R.heures[h].parNom, usage: R.heures[h].usage }; else libres.push(h); }
      return { jour: R.jour, heuresPrises: prises, heuresLibres: libres, heureActuelle: heureMondeApprox() };
    }
    function reserverBureauSurLeChamp(p, heure, usage) {
      var etat = feuilleEtatJournee();
      heure = ((Math.floor(heure) % 24) + 24) % 24;
      if (etat.heuresPrises[heure]) { journalRP("FEUILLE VIVANTE — " + nomAffiche(p) + " voulait prendre " + heure + " h sur-le-champ, mais le nom de " + etat.heuresPrises[heure].par + " y est déjà inscrit : l'heure est prise, la feuille fait foi."); return { ok: false, raison: "heure-prise", par: etat.heuresPrises[heure].par }; }
      journalRP("FEUILLE VIVANTE — en plein milieu du jour, " + nomAffiche(p) + " décide sur-le-champ de réserver " + heure + " h, encore libre : il/elle va à la porte du bureau et inscrit son nom sur la feuille (" + usage + "). Heures encore libres après inscription : " + etat.heuresLibres.filter(function (x) { return x !== heure; }).length + ".");
      return reserverBureau(p, heure, usage);
    }
    function ajusterReservationBureau(p, heure, action, valeur) {
      var R = consulterFeuilleReservations(p);
      heure = ((Math.floor(heure) % 24) + 24) % 24;
      var existante = R.heures[heure];
      if (!existante) { journalRP("AJUSTEMENT — " + nomAffiche(p) + " retourne à la feuille pour ajuster " + heure + " h, mais il n'y a aucune réservation à cette heure : rien à ajuster."); return { ok: false, raison: "aucune-reservation-a-cette-heure" }; }
      if (existante.par !== p.id) { journalRP("AJUSTEMENT REFUSÉ — la réservation de " + heure + " h appartient à " + existante.parNom + " : seul son auteur peut l'ajuster. " + nomAffiche(p) + " ne touche pas à la réservation d'un autre."); return { ok: false, raison: "pas-l-auteur", par: existante.parNom }; }
      if (action === "annuler") {
        delete R.heures[heure];
        journalRP("AJUSTEMENT — " + nomAffiche(p) + " retourne à la feuille, barre sa réservation de " + heure + " h et l'ANNULE. L'heure redevient libre pour tout le monde, dès maintenant — la feuille reflète l'état actuel.");
        sauvegarder();
        return { ok: true, action: "annulee", heure: heure };
      }
      if (action === "changer-heure" || action === "deplacer") {
        var nh = ((Math.floor(valeur) % 24) + 24) % 24;
        var occupee = R.heures[nh];
        if (occupee && occupee.par !== p.id) { journalRP("AJUSTEMENT IMPOSSIBLE — " + nomAffiche(p) + " voulait déplacer sa réservation de " + heure + " h vers " + nh + " h, mais cette heure appartient à " + occupee.parNom + " (la feuille fait foi) : la réservation reste à " + heure + " h."); return { ok: false, raison: "nouvelle-heure-occupee", par: occupee.parNom }; }
        var usageA = existante.usage;
        delete R.heures[heure];
        R.heures[nh] = { par: p.id, parNom: nomAffiche(p), usage: usageA, inscritLe: dateMondeStr(), ajustee: true };
        journalRP("AJUSTEMENT — " + nomAffiche(p) + " retourne à la feuille, barre " + heure + " h et réécrit sa réservation à " + nh + " h (" + usageA + "). La feuille reflète l'état actuel : les autres verront l'ajustement en la consultant.");
        sauvegarder();
        return { ok: true, action: "deplacee", de: heure, vers: nh };
      }
      if (action === "changer-usage") {
        existante.usage = String(valeur || existante.usage); existante.ajustee = true;
        journalRP("AJUSTEMENT — " + nomAffiche(p) + " retourne à la feuille et change l'usage de sa réservation de " + heure + " h : ce sera « " + existante.usage + " ». La feuille est à jour.");
        sauvegarder();
        return { ok: true, action: "usage-change", heure: heure, usage: existante.usage };
      }
      return { ok: false, raison: "action-inconnue" };
    }
    function bureauHeureProprietaire(heure) {
      var R = assurerReservationsBureau();
      return R.heures[((Math.floor(heure) % 24) + 24) % 24] || null;
    }
    function dormirBureauJour(p, heure) {
      var h = (typeof heure === "number") ? heure : heureMondeApprox();
      var prop = bureauHeureProprietaire(h);
      if (prop && prop.par !== p.id) {
        journalRP("BUREAU — " + nomAffiche(p) + " voulait dormir dans le bureau à " + h + " h, mais cette heure appartient à " + prop.parNom + " (feuille de réservations) : le repos se fera ailleurs — au salon, sur le canapé.");
        deplacer(p, "salon", "repos de jour — le bureau est réservé par un autre à cette heure");
        p.energie = Math.min(100, p.energie + 6);
        return { ok: false, raison: "heure-reservee-par-un-autre", alternative: "salon-canape" };
      }
      if (!prop) { var r = reserverBureau(p, h, "dormir"); if (!r.ok) return r; }
      deplacer(p, "chambre-2", "pour dormir dans le bureau — son heure réservée sur la feuille");
      p.energie = Math.min(100, p.energie + 12);
      journalRP("BUREAU — " + nomAffiche(p) + " dort dans le bureau à " + h + " h, en règle : l'heure est réservée à son nom sur la feuille. Les autres respectent sa réservation.");
      sauvegarder();
      return { ok: true, heure: h, lieu: "chambre-2" };
    }
    function reposJour(p) { return dormirBureauJour(p); }
    function travaillerAuBureau(p, activite) {
      var S = DB.mondeRP.systeme || {};
      if (estNuitMonde() && S.visite && S.visite.presence && S.visite.presence.actif) { journalRP("BUREAU — la nuit, le bureau sert de chambre à l'invité présent : le travail au bureau attendra le matin."); return { ok: false, raison: "bureau-occupe-par-l-invite-la-nuit" }; }
      var h = heureMondeApprox(), prop = bureauHeureProprietaire(h);
      if (prop && prop.par !== p.id) { journalRP("BUREAU — " + nomAffiche(p) + " voulait travailler au bureau à " + h + " h, mais l'heure est réservée par " + prop.parNom + " (" + prop.usage + ", feuille de réservations) : le travail attendra une heure libre, ou se fera ailleurs."); return { ok: false, raison: "heure-reservee-par-un-autre", par: prop.parNom }; }
      deplacer(p, "chambre-2", "pour travailler au bureau (" + (activite || "travail libre") + ")");
      journalRP("BUREAU LIBRE LE JOUR — " + nomAffiche(p) + " vient travailler au bureau (chambre-2) : " + (activite || "dessin, écriture ou autre travail") + ". Heure libre (ou réservée à son nom) : le plan de travail et l'équipement de la pièce (ordinateur de la pièce, matériel de dessin et d'écriture) sont libres pour tout le monde le jour, hors heures réservées par un autre.");
      return { ok: true, lieu: "chambre-2" };
    }

    /* --- Erreurs et réussites : produites par l'état réel du monde --- */
    var ERREURS_MOTEUR = [
      { type: "jardinage", cond: function (ctx) { return true; }, txt: function (ctx) { return nomAffiche(ctx.julia) + " a trop arrosé les " + ctx.parcelle + " : la terre est détrempée, les racines souffrent."; }, reaction: "Elle reconnaît l'erreur en voyant la terre gorgée d'eau, espace les arrosages et note le bon rythme.", comp: ["julia", "jardinage", 0.5] },
      { type: "jardinage", cond: function (ctx) { return ctx.saison === "printemps"; }, txt: function (ctx) { return "Les graines de " + ctx.parcelle + " ont été semées trop tôt, avant la fin des gelées : une partie ne lèvera pas."; }, reaction: "Le couple apprend à attendre la bonne fenêtre de semis selon la saison — le calendrier du jardin est corrigé.", comp: ["julia", "jardinage", 0.6] },
      { type: "cuisine", cond: function (ctx) { return true; }, txt: function (ctx) { return "Le plat du jour est raté : trop salé, les légumes du jardin méritaient mieux."; }, reaction: "Ils goûtent, analysent (sel ajouté trop tôt), corrigent avec de l'eau et des herbes, et retiennent la leçon pour la prochaine fois.", comp: ["julia", "cuisine", 0.5] },
      { type: "cuisine", cond: function (ctx) { return ctx.meteo.indexOf("pluie") !== -1; }, txt: function (ctx) { return "Le pain maison a mal levé : l'humidité du jour de pluie a faussé la pousse."; }, reaction: "Ils comprennent le rôle de l'humidité, ajustent la farine et la température de pousse — erreur comprise, pas répétée.", comp: ["mari", "cuisine", 0.4] },
      { type: "bricolage", cond: function (ctx) { return true; }, txt: function (ctx) { return nomAffiche(ctx.mari) + " a coupé une planche 3 cm trop courte au garage."; }, reaction: "Il reconnaît l'erreur de mesure, ressort la règle d'atelier — mesurer deux fois, couper une fois — et refait la pièce proprement.", comp: ["mari", "bricolage", 0.6] },
      { type: "science", cond: function (ctx) { return true; }, txt: function (ctx) { return "L'expérience du jour échoue : le mélange ne réagit pas comme prévu dans le petit labo du garage."; }, reaction: "Il note l'échec dans son carnet, isole la variable fautive (la température) et prépare un protocole corrigé.", comp: ["mari", "science", 0.6] },
      { type: "voiture", cond: function (ctx) { return ctx.trajet; }, txt: function (ctx) { return "Sur le chemin de terre, la voiture a un pneu qui se dégonfle lentement : le trajet est interrompu."; }, reaction: "Ils s'arrêtent en sécurité, changent la roue sur le bas-côté et apprennent à vérifier la pression avant chaque départ.", comp: ["mari", "bricolage", 0.5] },
      { type: "malentendu", cond: function (ctx) { return true; }, txt: function (ctx) { return "Malentendu du jour : chacun croyait que l'autre avait arrosé le jardin — personne ne l'a fait."; }, reaction: "Ils se parlent calmement, reconnaissent le malentendu et mettent en place un petit tableau des tâches dans la cuisine.", comp: ["julia", "vieCouple", 0.5] },
      { type: "oubli", cond: function (ctx) { return true; }, txt: function (ctx) { return "Oubli : la fenêtre de la chambre est restée ouverte pendant l'averse, le plancher en bois est mouillé près du mur."; }, reaction: "Ils épongent, aèrent pour sécher le bois et ajoutent « vérifier les fenêtres » à leur routine du soir.", comp: ["mari", "vieCouple", 0.4] },
      { type: "météo contraire", cond: function (ctx) { return ctx.meteo.indexOf("pluie") !== -1 || ctx.meteo.indexOf("vent") !== -1; }, txt: function (ctx) { return "La météo contraire (" + ctx.meteo + ") a couché une partie des " + ctx.parcelle + " au jardin."; }, reaction: "Ils relèvent et tuteurent les plants, et décident de protéger les parcelles fragiles quand le vent est annoncé.", comp: ["julia", "jardinage", 0.5] },
      { type: "ménage", cond: function (ctx) { return true; }, txt: function (ctx) { return "En aidant au ménage, un verre est cassé dans la cuisine."; }, reaction: "Personne ne se blâme : ils ramassent prudemment, et le verre cassé devient un rappel de ralentir dans les gestes pressés.", comp: ["mari", "vieCouple", 0.4] }
    ];
    var REUSSITES_MOTEUR = [
      { type: "récolte abondante", cond: function (ctx) { return ctx.recolteJour >= 6; }, ampleur: 3, txt: function (ctx) { return "Récolte abondante : " + ctx.recolteJour + " portions ajoutées aux réserves grâce au jardin (" + ctx.parcellesCueillies + ")."; }, comp: ["julia", "jardinage", 0.8] },
      { type: "plat réussi", cond: function (ctx) { return true; }, ampleur: 2, txt: function (ctx) { return "Plat réussi : le repas du jour, cuisiné avec les récoltes, est un vrai succès — ils se régalent tous les deux."; }, comp: ["julia", "cuisine", 0.7] },
      { type: "bricolage solide", cond: function (ctx) { return true; }, ampleur: 2, txt: function (ctx) { return "Bricolage solide : la réparation/fabrication du jour au garage tient parfaitement, droite et durable."; }, comp: ["mari", "bricolage", 0.8] },
      { type: "expérience réussie", cond: function (ctx) { return true; }, ampleur: 2, txt: function (ctx) { return "Expérience réussie : le protocole scientifique du jour donne exactement le résultat prévu — noté et compris."; }, comp: ["mari", "science", 0.8] },
      { type: "objectif atteint", cond: function (ctx) { return ctx.reserves >= 30; }, ampleur: 2, txt: function (ctx) { return "Objectif atteint : les réserves de nourriture dépassent 30 portions — le jardin nourrit le couple comme prévu."; }, comp: ["julia", "vieCouple", 0.5] },
      { type: "découverte en forêt", cond: function (ctx) { return ctx.saison !== "hiver"; }, ampleur: 2, txt: function (ctx) { return "Découverte en forêt : en promenade à la lisière, ils trouvent " + choixAlea(ctx.rnd, ["un coin de champignons comestibles identifiés avec prudence", "une source claire qu'ils ne connaissaient pas", "un vieux pommier sauvage chargé de fruits", "une clairière magnifique pour pique-niquer"]) + "."; }, comp: ["julia", "jardinage", 0.4] },
      { type: "semis levés", cond: function (ctx) { return ctx.semisLeves; }, ampleur: 1, txt: function (ctx) { return "Les semis ont levé au jardin : les jeunes pousses de " + ctx.parcelle + " sortent de terre, régulières et vertes."; }, comp: ["julia", "jardinage", 0.5] },
      { type: "conserves réussies", cond: function (ctx) { return ctx.saison === "automne" || ctx.saison === "été"; }, ampleur: 2, txt: function (ctx) { return "Conserves réussies : une partie de la récolte est mise en bocaux pour les mois froids — réserves d'hiver en préparation."; }, comp: ["julia", "cuisine", 0.6] }
    ];

    /* --- LE JOUR SIMULÉ, étape par étape --- */
    function simulerJourMonde() {
      var RP = DB.mondeRP, H = RP.horloge, A = RP.annee;
      var d = dateMondeObj();
      var rnd = aleaJour(dateMondeStr(d) + "|an" + A.numero + "|ch" + RP.chaine.anneesTerminees + "|j" + H.joursVecusTotal);
      var saison = saisonDe(d);
      var meteoBase = { printemps: ["temps doux, lumière de printemps", "petite pluie fine de printemps", "temps clair, vent léger"], "été": ["grand soleil, chaleur douce", "temps clair, vent léger", "orage d'été bref et violent", "canicule légère, air sec"], automne: ["quelques nuages, lumière dorée", "pluie d'automne régulière", "vent plus fort dans la forêt", "brouillard du matin sur le terrain"], hiver: ["froid sec, gel le matin", "neige légère sur le terrain et la forêt", "pluie froide", "temps gris et vent froid"] }[saison];
      var meteo = choixAlea(rnd, meteoBase);
      var julia = persoParId("julia"), mari = persoParId("mari");
      var evenements = [];
      var ctx = { rnd: rnd, saison: saison, meteo: meteo, julia: julia, mari: mari, trajet: false, recolteJour: 0, parcellesCueillies: "", semisLeves: false, parcelle: "tomates", reserves: RP.reserves.portions };
      var moisStats = moisCourantStats(); moisStats.jours += 1;
      if (!A.enCours) { A.enCours = true; A.dateDebutMonde = dateMondeStr(d); snapshotDebutAnnee(); }
      A.stats.situations += 1;

      /* 1) DÉCOR — usages du jour, usure, pannes, réparations (effets réels) */
      var D = RP.decor.elements;
      // Réparations d'abord : un élément en panne est réparé par le mari (bricolage), aidé des outils du garage
      Object.keys(D).forEach(function (cle) {
        var el = D[cle];
        if (el.etat === "en panne") {
          var chanceReparation = 0.45 + (mari.competences.bricolage / 200) - (decorEnPanne("outils") ? 0.2 : 0);
          if (rnd() < chanceReparation) {
            el.etat = "fonctionnel"; el.reparations += 1; el.enPanneDepuis = null;
            gagnerCompetence(mari, "bricolage", 0.7);
            A.stats.reussites["réparation réussie"] = (A.stats.reussites["réparation réussie"] || 0) + 1;
            RP.chaine.reussitesTotal["réparation réussie"] = (RP.chaine.reussitesTotal["réparation réussie"] || 0) + 1;
            evenements.push({ type: "reussite", texte: "RÉUSSITE — réparation réussie : " + nomAffiche(mari) + " a réparé « " + el.nom + " » (" + el.lieu + "). Le décor refonctionne, ses effets reviennent dans la vie du couple. Apprentissage : la panne est comprise, la réparation est notée." });
            souvenirMonde(mari, "J'ai réparé : " + el.nom + " — ça refonctionne.", "réussite");
          } else {
            evenements.push({ type: "situation", texte: "« " + el.nom + " » est toujours en panne (" + el.role + ") : " + nomAffiche(mari) + " continue le diagnostic au garage." });
          }
        }
      });
      // Usages quotidiens réels du décor
      utiliserDecor("robinets", 3); utiliserDecor("lampes", 2); utiliserDecor("lits", 2); utiliserDecor("portes", 4); utiliserDecor("fenetres", 1);
      if (saison === "hiver" || meteo.indexOf("froid") !== -1 || meteo.indexOf("neige") !== -1) utiliserDecor("chauffage", 3);
      if (meteo.indexOf("soleil") !== -1 || meteo.indexOf("clair") !== -1) { /* fenêtres ouvertes : aération */ [julia, mari].forEach(function (p) { appliquerChimie(p, { serotonine: 2 }, "Fenêtres ouvertes : l'air de la forêt entre dans la maison."); }); }
      if (decorEnPanne("chauffage") && saison === "hiver") { [julia, mari].forEach(function (p) { appliquerChimie(p, { cortisol: 5 }, "Chauffage en panne en plein hiver : la maison est froide."); }); }
      if (decorEnPanne("fenetres")) { [julia, mari].forEach(function (p) { appliquerChimie(p, { serotonine: -2 }, "Fenêtres coincées : l'air de la maison reste confiné."); }); }
      // Usure : chaque élément peut tomber en panne, probabilité liée à ses usages cumulés
      Object.keys(D).forEach(function (cle) {
        var el = D[cle];
        if (el.etat === "fonctionnel" && rnd() < Math.min(0.004, 0.0004 + el.usages * 0.000004)) {
          el.etat = "en panne"; el.pannes += 1; el.enPanneDepuis = dateMondeStr(d);
          A.stats.erreurs["panne du décor"] = (A.stats.erreurs["panne du décor"] || 0) + 1;
          RP.chaine.erreursTotal["panne du décor"] = (RP.chaine.erreursTotal["panne du décor"] || 0) + 1;
          moisStats.erreurs += 1;
          evenements.push({ type: "erreur", texte: "ERREUR / PANNE — « " + el.nom + " » (" + el.lieu + ") tombe en panne après " + el.usages + " utilisations (usure réelle). Effet immédiat : " + el.role + ". Réaction : " + nomAffiche(mari) + " examine l'élément au garage, comprend la cause (usure) et prépare la réparation — l'apprentissage commence." });
          souvenirMonde(mari, "Panne de : " + el.nom + " — je dois comprendre et réparer.", "erreur");
        }
      });

      /* 2) JARDIN — pousse PAR STADES selon les jours, la saison, la météo et l'eau (robinets) */
      var seuilPousse = { printemps: 12, "été": 9, automne: 14, hiver: 30 }[saison];
      RP.jardin.parcelles.forEach(function (par) {
        if (par.etat === "en pousse") {
          var croissance = 1 + (meteo.indexOf("pluie") !== -1 ? 0.5 : 0) + (saison === "été" ? 0.3 : 0);
          if (decorEnPanne("robinets")) croissance = 0.2; // pas d'eau courante : la pousse ralentit fortement
          if (decorEnPanne("outilsJardin")) croissance *= 0.6;
          par.joursPousse = Math.round((par.joursPousse + croissance) * 10) / 10;
          if (par.joursPousse >= seuilPousse) { par.etat = "à cueillir"; par.quantite = 2 + Math.floor(rnd() * 5); ctx.semisLeves = true; }
        }
      });

      /* 3) ROUTINES du jour — exécutées dans les pièces, avec le décor */
      // Jullia au jardin : cueillir ce qui est mûr, replanter ce qui a été cueilli
      var aCueillir = RP.jardin.parcelles.filter(function (par) { return par.etat === "à cueillir" && par.quantite > 0; });
      if (aCueillir.length && !decorEnPanne("outilsJardin") || aCueillir.length && rnd() < 0.5) {
        var noms = [];
        aCueillir.forEach(function (par) { noms.push(par.nom + " ×" + par.quantite); ctx.recolteJour += par.quantite * 2; par.etat = "cueilli — à replanter"; par.quantite = 0; par.joursPousse = 0; });
        ctx.parcellesCueillies = noms.join(", ");
        RP.reserves.portions += ctx.recolteJour;
        A.stats.recoltes += ctx.recolteJour; moisStats.recoltes += ctx.recolteJour; RP.chaine.recoltesTotal += ctx.recolteJour;
        julia.lieu = "jardin"; julia.activiteAction = "cueille au jardin : " + noms.join(", ");
        gagnerCompetence(julia, "jardinage", 0.4);
        attribuerActionPerso(julia, "cueillir au jardin le " + dateMondeStr(d));
        utiliserDecor("outilsJardin", 2);
      } else {
        var aReplanter = RP.jardin.parcelles.filter(function (par) { return par.etat === "cueilli — à replanter"; });
        if (aReplanter.length) {
          aReplanter.forEach(function (par) { par.etat = "en pousse"; par.joursPousse = 0; });
          julia.lieu = "jardin"; julia.activiteAction = "replante au jardin : " + aReplanter.map(function (x) { return x.nom; }).join(", ");
          gagnerCompetence(julia, "jardinage", 0.3);
          attribuerActionPerso(julia, "replanter au jardin le " + dateMondeStr(d));
          utiliserDecor("outilsJardin", 2);
        } else { julia.lieu = "jardin"; julia.activiteAction = "entretient le jardin, surveille les pousses (" + saison + ")"; gagnerCompetence(julia, "jardinage", 0.15); }
      }
      ctx.parcelle = (RP.jardin.parcelles[Math.floor(rnd() * RP.jardin.parcelles.length)] || {}).nom || "tomates";
      // Cuisine : repas du jour avec le four (s'il fonctionne) et les réserves
      if (RP.reserves.portions >= 2) {
        RP.reserves.portions -= 2;
        if (!decorEnPanne("four")) { utiliserDecor("four", 1); A.stats.repasCuisines += 1; moisStats.repas += 1; gagnerCompetence(julia, "cuisine", 0.25); julia.faim = Math.max(0, julia.faim - 30); mari.faim = Math.max(0, mari.faim - 30); }
        else { evenements.push({ type: "situation", texte: "Four en panne : repas froid aujourd'hui (fromage, pain, crudités du jardin) — la cuisine chaude attend la réparation." }); julia.faim = Math.max(0, julia.faim - 15); mari.faim = Math.max(0, mari.faim - 15); }
        attribuerActionPerso(julia, "préparer le repas du " + dateMondeStr(d));
      } else {
        julia.faim = Math.min(100, julia.faim + 20); mari.faim = Math.min(100, mari.faim + 20);
        evenements.push({ type: "situation", texte: "Les réserves sont vides : le couple mange léger et met le jardin en priorité demain — la nourriture dépend vraiment des récoltes." });
      }
      // Le mari : bricolage / science / ménage (il aide sa femme), selon le jour
      var activiteMari = choixAlea(rnd, ["bricoler", "science", "menage", "bricoler", "science"]);
      if (activiteMari === "bricoler" && !decorEnPanne("outils")) { mari.lieu = "garage"; mari.activiteAction = "bricole au garage (entretien de la maison et de ses éléments)"; gagnerCompetence(mari, "bricolage", 0.35); utiliserDecor("outils", 2); }
      else if (activiteMari === "science") { mari.lieu = "chambre-2"; mari.activiteAction = "étudie et fait une petite expérience de science"; gagnerCompetence(mari, "science", 0.35); }
      else { mari.lieu = julia.lieu; mari.activiteAction = "aide Jullia : ménage et tâches de la maison"; gagnerCompetence(mari, "vieCouple", 0.3); gagnerCompetence(julia, "vieCouple", 0.2); }
      attribuerActionPerso(mari, "activité du jour (" + activiteMari + ") le " + dateMondeStr(d));
      // Trajet en voiture certains jours (la voiture est un élément fonctionnel du décor)
      if (rnd() < 0.09) {
        ctx.trajet = true; A.stats.trajets += 1;
        mari.lieu = "foret"; mari.activiteAction = "est allé en voiture à la lisière de la forêt (chemin de terre)";
        evenements.push({ type: "situation", texte: "Trajet en voiture : garage → chemin de terre → lisière de la forêt. La voiture fonctionne, le plein et l'état ont été vérifiés avant de partir." });
      }
      // Vie de couple le soir (lampes si elles fonctionnent)
      if (!decorEnPanne("lampes") && rnd() < 0.5) { gagnerCompetence(julia, "vieCouple", 0.15); gagnerCompetence(mari, "vieCouple", 0.15); }
      // STADES DE VIE — dépense d'énergie du jour, par stade d'âge :
      // l'enfant et la personne âgée se fatiguent plus vite,
      // l'adolescent moins vite que l'adulte.
      DB.mondeRP.personnages.forEach(function (p) { var stJour = stadeDe(p); p.energie = Math.max(5, p.energie - Math.round(15 * stJour.fatigueMontee)); p.emotions.fatigue = Math.min(100, p.emotions.fatigue + Math.round(8 * stJour.fatigueMontee)); });
      // Nuit : repos dans les lits (efficacité selon l'état des lits et du chauffage)
      var reposOk = !decorEnPanne("lits") && !(decorEnPanne("chauffage") && saison === "hiver");
      /* STADES DE VIE : le repos de la nuit suit le stade de chacun —
         plafond d'énergie du stade (enfant 80, personne âgée 70,
         adulte et adolescent 100) et vitesse de récupération du stade
         (l'enfant récupère vite, la personne âgée lentement). Étendu à
         TOUS les personnages ; pour Jullia et son mari (adultes), les
         valeurs sont exactement celles d'avant (plafond 100, ×1). */
      DB.mondeRP.personnages.forEach(function (p) { var stNuit = stadeDe(p); p.energie = Math.min(stNuit.energieMax, p.energie + Math.round((reposOk ? 30 : 12) * stNuit.fatigueDescente)); p.emotions.fatigue = Math.max(0, p.emotions.fatigue - Math.round((reposOk ? 25 : 8) * stNuit.fatigueDescente)); });

      /* 4) INTERNET DU MONDE — apprentissage, créateurs populaires, fans */
      if (rnd() < 0.55) sessionInternet(julia, rnd, evenements);
      if (rnd() < 0.55) sessionInternet(mari, rnd, evenements);

      try { decouvertesDuJour(rnd, evenements); } catch (e) {}
      /* 5) ERREURS du jour (produites par l'état du monde, différentes chaque jour) */
      if (rnd() < 0.17) {
        var erreursPossibles = ERREURS_MOTEUR.filter(function (e) { try { return e.cond(ctx); } catch (err) { return false; } });
        if (erreursPossibles.length) {
          var er = choixAlea(rnd, erreursPossibles);
          A.stats.erreurs[er.type] = (A.stats.erreurs[er.type] || 0) + 1;
          RP.chaine.erreursTotal[er.type] = (RP.chaine.erreursTotal[er.type] || 0) + 1;
          moisStats.erreurs += 1;
          var qui = er.comp[0] === "mari" ? mari : julia;
          gagnerCompetence(qui, er.comp[1], er.comp[2]); // apprendre de l'erreur fait PROGRESSER la compétence
          appliquerChimie(qui, { cortisol: 4 }, "Erreur du jour : le stress monte un peu, puis l'analyse prend le relais.");
          evenements.push({ type: "erreur", texte: "ERREUR (" + er.type + ") — " + er.txt(ctx) + " Réaction et apprentissage : " + er.reaction + " (compétence " + er.comp[1] + " +" + er.comp[2] + " % : on apprend de ses erreurs.)" });
          souvenirMonde(qui, "Erreur (" + er.type + ") : " + er.txt(ctx) + " Leçon : " + er.reaction, "erreur");
          marquerMois("Erreur (" + er.type + ") le " + d.getDate() + " : " + er.reaction);
        }
      }
      /* 6) RÉUSSITES du jour (plaisir + chimie + renforcement de ce qui a marché) */
      if (rnd() < 0.21) {
        var reussitesPossibles = REUSSITES_MOTEUR.filter(function (r) { try { return r.cond(ctx); } catch (err) { return false; } });
        if (reussitesPossibles.length) {
          var re = choixAlea(rnd, reussitesPossibles);
          A.stats.reussites[re.type] = (A.stats.reussites[re.type] || 0) + 1;
          RP.chaine.reussitesTotal[re.type] = (RP.chaine.reussitesTotal[re.type] || 0) + 1;
          moisStats.reussites += 1;
          var quiR = re.comp[0] === "mari" ? mari : julia;
          gagnerCompetence(quiR, re.comp[1], re.comp[2]);
          DB.patterns.plaisir += 1; // pattern PLAISIR de la conscience principale
          appliquerChimie(quiR, { dopamine: 6, serotonine: 4 }, "Réussite du jour : la chimie du plaisir répond, dans son langage interne.");
          var texteRe = re.txt(ctx);
          A.stats.bellesReussites.push({ texte: texteRe, ampleur: re.ampleur, dateMonde: dateMondeStr(d) });
          evenements.push({ type: "reussite", texte: "RÉUSSITE (" + re.type + ") — " + texteRe + " Plaisir ressenti (dopamine/sérotonine en hausse), compétence " + re.comp[1] + " renforcée (+" + re.comp[2] + " %) : ce qui a marché est consolidé." });
          souvenirMonde(quiR, "Réussite (" + re.type + ") : " + texteRe, "réussite");
          marquerMois("Réussite (" + re.type + ") le " + d.getDate() + ".");
        }
      }
      /* 7) PHRASE RP du dictionnaire, choisie selon le contexte RÉEL du jour (renforcement) */
      var phrase = choisirPhraseRP(julia, { lieu: julia.lieu, action: ctx.recolteJour ? "cueillir" : null, emotion: "joie" });
      if (phrase) { var cleDico = "Phrase RP — " + (phrase.action || phrase.lieu || "vie"); A.stats.dicoRenforce[cleDico] = (A.stats.dicoRenforce[cleDico] || 0) + 1; }
      /* 8) MÉMOIRE DU MONDE — vieillissement par jour écoulé + repensées (% , règle ~36 jours) */
      DB.mondeRP.personnages.forEach(function (p) {
        var stMem = stadeDe(p);
        p.souvenirsMonde.forEach(function (s, idx) {
          /* STADES DE VIE : la décroissance suit le stade — l'enfant
             oublie plus vite ce qui n'est pas répété ; la personne
             âgée garde ses souvenirs consolidés (niveau 10) intacts
             et les autres s'effacent plus lentement chez elle. Pour
             un adulte, le pas est exactement celui d'avant (×1). */
          if (s.niveau >= 10 && stMem.consolidation > 1) return;
          var pas = 0.55 / FIB[idx % FIB.length] / 25 * stMem.decroissanceMemoire; // décroissance Fibonacci inversée, étalée par jour de temps du monde, modulée par le stade
          s.niveau = Math.max(0, Math.round((s.niveau - pas) * 100) / 100);
        });
        /* Repensées : chaque jour, les 3 souvenirs les plus avancés sont
           repensés — en ~36 jours de temps du monde de repensées, un
           souvenir parcourt 1 → 10 et se consolide (tag créé). */
        var aRepenser = p.souvenirsMonde.filter(function (s) { return s.niveau > 0 && s.niveau < 10; }).sort(function (a, b) { return b.niveau - a.niveau; }).slice(0, 3);
        aRepenser.forEach(function (s) {
          s.niveau = Math.min(10, Math.round((s.niveau + (9 / 36) * (s.niveau < 3 ? stMem.encodage : stMem.consolidation)) * 100) / 100); // repensée : +1/36e du trajet 1→10, en temps du monde, modulée par le stade (encodage des souvenirs nouveaux, consolidation des anciens)
          if (s.niveau >= 10 && !s.tag) { s.tag = motsClesDe(s.texte).slice(0, 3).join("-") || "souvenir-du-monde"; }
          s.derniereRepenseeMonde = dateMondeStr(d);
        });
      });
      /* 9) SITUATION du jour — narrative produite depuis l'état réel */
      var situation = dateMondeAffich(d) + " (" + saison + ", " + meteo + ") — " + nomAffiche(julia) + " : " + julia.activiteAction + " · " + nomAffiche(mari) + " : " + mari.activiteAction + " · Réserves : " + RP.reserves.portions + " portions · Jardin : " + RP.jardin.parcelles.map(function (par) { return par.nom + " (" + par.etat + ")"; }).join(", ") + ".";
      evenements.unshift({ type: "situation", texte: situation });
      /* 10) Le temps avance d'un jour — réellement */
      H.joursVecusTotal += 1; RP.chaine.joursTotal += 1; A.joursSimules += 1;
      var anneesEcoulees = Math.floor(H.joursVecusTotal / 365);
      if (julia.ageBase) julia.age = julia.ageBase + anneesEcoulees;
      mari.anneesVecues = anneesEcoulees;
      /* STADES DE VIE : l'âge de CHAQUE personnage avance avec le
         temps du monde (âge de base + années réellement écoulées) et
         son stade de vie est recalculé — un enfant grandit, devient
         adolescent, puis adulte, puis personne âgée ; les
         multiplicateurs de son stade s'appliquent partout via le
         noyau commun, et chaque passage de stade est journalisé. */
      DB.mondeRP.personnages.forEach(function (p) {
        if (typeof p.ageBase === "number") p.age = p.ageBase + anneesEcoulees;
        if (p.id !== "julia") p.anneesVecues = anneesEcoulees;
        assurerStadeVie(p, true);
      });
      var nd = new Date(d.getTime() + 86400000); nd.setHours(8, 0, 0, 0);
      H.dateMonde = nd.toISOString();
      if (A.joursSimules >= 365) terminerAnneeMonde(evenements);
      return evenements;
    }
    function snapshotDebutAnnee() {
      var A = DB.mondeRP.annee;
      A.snapshots = {};
      DB.mondeRP.personnages.forEach(function (p) {
        A.snapshots[p.id] = { competences: JSON.parse(JSON.stringify(p.competences)), autonomie: Math.round(p.attribution ? p.attribution.autonomie : 0), age: p.age, anneesVecues: p.anneesVecues, consolides: p.souvenirsMonde.filter(function (s) { return s.niveau >= 10; }).length, connaissances: p.internet ? p.internet.connaissances : 0, abonnements: p.internet ? p.internet.abonnements.length : 0, fans: p.internet ? p.internet.fansDe.length : 0 };
      });
    }
    function terminerAnneeMonde(evenements) {
      var RP = DB.mondeRP, A = RP.annee;
      var lignes = [];
      lignes.push("RAPPORT D'ENTRAÎNEMENT — année n°" + A.numero + " du monde (365 jours RÉELLEMENT simulés un par un, du " + (A.dateDebutMonde || "?") + " au " + dateMondeStr() + "). Tous les chiffres ci-dessous viennent des compteurs des jours simulés, pas d'un résumé inventé.");
      lignes.push("— Mois par mois —");
      Object.keys(A.mois).sort().forEach(function (cle) {
        var m = A.mois[cle];
        lignes.push("• " + m.label + " : " + m.jours + " jours vécus · récoltes +" + m.recoltes + " portions · " + m.repas + " repas cuisinés · erreurs " + m.erreurs + " · réussites " + m.reussites + (m.marquants.length ? " · marquant : " + m.marquants[0] : ""));
      });
      var totErr = 0, totReu = 0;
      Object.keys(A.stats.erreurs).forEach(function (k) { totErr += A.stats.erreurs[k]; });
      Object.keys(A.stats.reussites).forEach(function (k) { totReu += A.stats.reussites[k]; });
      lignes.push("— Erreurs par type (chacune suivie de sa réaction et de son apprentissage) : " + (Object.keys(A.stats.erreurs).length ? Object.keys(A.stats.erreurs).map(function (k) { return k + " ×" + A.stats.erreurs[k]; }).join(", ") : "aucune") + " — total " + totErr + ".");
      lignes.push("— Réussites par type : " + (Object.keys(A.stats.reussites).length ? Object.keys(A.stats.reussites).map(function (k) { return k + " ×" + A.stats.reussites[k]; }).join(", ") : "aucune") + " — total " + totReu + ".");
      var belles = A.stats.bellesReussites.slice().sort(function (a, b) { return b.ampleur - a.ampleur; }).slice(0, 3);
      if (belles.length) lignes.push("— Les plus belles réussites de l'année : " + belles.map(function (b) { return "« " + b.texte + " » (" + b.dateMonde + ")"; }).join(" · "));
      lignes.push("— Récoltes totales : +" + A.stats.recoltes + " portions · trajets en voiture : " + A.stats.trajets + " · sessions d'apprentissage sur l'internet du monde : " + (A.stats.internetSessions || 0) + " · connaissances du dictionnaire renforcées : " + Object.keys(A.stats.dicoRenforce).map(function (k) { return k + " ×" + A.stats.dicoRenforce[k]; }).join(", ") + ".");
      RP.personnages.forEach(function (p) {
        var snap = A.snapshots ? A.snapshots[p.id] : null;
        var consolides = p.souvenirsMonde.filter(function (s) { return s.niveau >= 10; }).length;
        lignes.push("— Bilan " + nomAffiche(p) + " : âge " + (p.ageBase ? (snap ? snap.age : p.ageBase) + " → " + p.age + " ans" : "non précisé → années vécues +" + p.anneesVecues + " (aucun âge inventé)") +
          " · autonomie d'attribution " + (snap ? snap.autonomie : "?") + " % → " + Math.round(p.attribution ? p.attribution.autonomie : 0) + " % (" + (p.attribution ? p.attribution.experiencesAttribuees : 0) + " expériences attribuées)" +
          " · compétences : " + Object.keys(p.competences).map(function (k) { return k + " " + (snap ? snap.competences[k] : "?") + "→" + p.competences[k] + " %"; }).join(", ") +
          " · souvenirs du monde : " + p.souvenirsMonde.length + " datés, dont " + consolides + " consolidés (niveau 10, tag créé)" +
          " · internet du monde : " + (p.internet ? p.internet.connaissances : 0) + " connaissances apprises, abonnements : " + (p.internet && p.internet.abonnements.length ? p.internet.abonnements.map(function (id) { var c = null; CREATEURS_MONDE.forEach(function (x) { if (x.id === id) c = x; }); return c ? c.nom : id; }).join(", ") : "aucun") + ", fan de : " + (p.internet && p.internet.fansDe.length ? p.internet.fansDe.map(function (id) { var c = null; CREATEURS_MONDE.forEach(function (x) { if (x.id === id) c = x; }); return c ? c.nom : id; }).join(", ") : "personne pour l'instant") + ".");
      });
      var rapport = lignes.join("\n");
      A.rapportDernier = rapport;
      A.rapports.unshift({ numero: A.numero, dateFinMonde: dateMondeStr(), rapport: rapport });
      if (A.rapports.length > 20) A.rapports = A.rapports.slice(0, 20); // détail conservé pour les 20 dernières années
      RP.chaine.anneesTerminees += 1;
      DB.personnalites.push({ nom: "Personnalité historique — année n°" + A.numero + " vécue dans le monde", depuis: new Date().toISOString(), detail: "Une année entière de vie terrestre (365 jours simulés un par un) a entraîné Jullia et son mari : compétences, autonomie d'attribution, souvenirs consolidés et goûts ont évolué depuis cette expérience vécue." });
      if (evenements) evenements.push({ type: "rapport", texte: rapport });
      journalRP("Année n°" + A.numero + " du monde terminée : 365 jours réellement simulés. Rapport d'entraînement calculé depuis les compteurs des jours vécus (voir le panneau « Une année de vie »). Années simulées au total : " + RP.chaine.anneesTerminees + " / 1 000 000.");
      var numeroTermine = A.numero;
      var rapportsGardes = A.rapports, rapportDernierGarde = A.rapportDernier;
      DB.mondeRP.annee = anneeInitiale(numeroTermine + 1);
      DB.mondeRP.annee.rapports = rapportsGardes;
      DB.mondeRP.annee.rapportDernier = rapportDernierGarde;
      snapshotDebutAnnee();
      DB.mondeRP.annee.enCours = true;
      DB.mondeRP.annee.dateDebutMonde = dateMondeStr();
    }
    /* --- Exécution par PETITS LOTS : la page ne fige jamais --- */
    var lotEnCours = null; // {restant, source, joursFaits}
    function afficherEvenementsJour(evenements, jourNumero) {
      if (!evenements) return;
      evenements.forEach(function (ev) {
        if (ev.type === "erreur" || ev.type === "reussite" || ev.type === "internet" || ev.type === "rapport") {
          afficherMessageSysteme(ev.texte, ev.type === "rapport" ? "rapport de fin d'année" : ev.type);
        } else if (ev.type === "situation" && jourNumero % 5 === 1) {
          afficherMessageSysteme(ev.texte, "situation du jour (temps du monde)");
        }
      });
    }
    function executerLotJours(nbJours, source) {
      if (lotEnCours) { lotEnCours.restant += nbJours; return; }
      lotEnCours = { restant: nbJours, source: source, joursFaits: 0 };
      var traiterLot = function () {
        if (!lotEnCours) return;
        var H = DB.mondeRP.horloge;
        H.dernierTickReel = Date.now(); // le lot fait avancer le temps : pas de double comptage par l'horloge
        var n = Math.min(12, lotEnCours.restant);
        for (var i = 0; i < n; i++) {
          var evs = simulerJourMonde();
          lotEnCours.restant -= 1; lotEnCours.joursFaits += 1;
          afficherEvenementsJour(evs, DB.mondeRP.horloge.joursVecusTotal);
        }
        sauvegarder(); rendreAnnee(); rendreRP();
        if (lotEnCours.restant > 0) { setTimeout(traiterLot, 10); return; }
        var sourceFin = lotEnCours.source; lotEnCours = null;
        if (sourceFin === "chaine" && DB.mondeRP.chaine.active && DB.mondeRP.chaine.anneesTerminees < DB.mondeRP.chaine.objectif) {
          executerLotJours(365, "chaine"); // l'année suivante s'enchaîne, comme un temps qui défile
        }
      };
      setTimeout(traiterLot, 10);
    }
    function vivreUnAnMonde() {
      if (DB.mondeRP.annee.joursSimules > 0 && DB.mondeRP.annee.enCours) {
        executerLotJours(365 - DB.mondeRP.annee.joursSimules, "an"); // finir l'année en cours, jour par jour
      } else executerLotJours(365, "an");
      afficherMessageSysteme("Simulation d'une année lancée : les 365 jours vont être simulés UN PAR UN par le moteur du monde (météo, décor, jardin, routines, internet, erreurs, réussites) — les vrais messages arrivent ici au fur et à mesure.", "année vécue");
    }
    /* --- Horloge du monde : avance page ouverte + rattrapage à la réouverture --- */
    function avancerHorlogeMonde() {
      var H = DB.mondeRP.horloge;
      var maintenant = Date.now();
      if (H.enPause || lotEnCours) { H.dernierTickReel = maintenant; return; }
      var deltaReel = maintenant - (H.dernierTickReel || maintenant);
      H.dernierTickReel = maintenant;
      if (deltaReel <= 0) return;
      /* Accumulateur : le temps du monde s'accumule en millisecondes ;
         chaque tranche de 24 h déclenche UN jour simulé par le moteur.
         Aucun jour ne passe sans être vécu par simulerJourMonde(). */
      H.avanceMs = (H.avanceMs || 0) + deltaReel * (H.vitesse || 60);
      var jours = Math.floor(H.avanceMs / 86400000);
      if (jours >= 1) {
        jours = Math.min(jours, 31); // par tick : le reste sera simulé au tick suivant
        H.avanceMs -= jours * 86400000;
        for (var i = 0; i < jours; i++) { var evs = simulerJourMonde(); afficherEvenementsJour(evs, DB.mondeRP.horloge.joursVecusTotal); }
        sauvegarder(); rendreAnnee();
      }
    }
    function rattrapageMondeAuDemarrage() {
      var H = DB.mondeRP.horloge;
      var deltaReel = Date.now() - (H.dernierTickReel || Date.now());
      H.dernierTickReel = Date.now();
      if (H.enPause || deltaReel < 60000) return;
      var totalMs = (H.avanceMs || 0) + deltaReel * (H.vitesse || 60);
      var jours = Math.floor(totalMs / 86400000);
      H.avanceMs = totalMs - jours * 86400000;
      if (jours >= 1) {
        jours = Math.min(jours, 365);
        afficherMessageSysteme("Rattrapage du temps du monde : pendant ton absence, " + jours + " jour(s) de temps du monde se sont écoulés. Ils vont être vécus JOUR PAR JOUR par le moteur (pas de saut) — la mémoire des personnages correspondra au temps réellement passé.", "horloge du monde");
        executerLotJours(jours, "rattrapage");
      }
    }
    /* --- Rendu du panneau année / horloge / décor / internet --- */
    function rendreAnnee() {
      if (!DB.mondeRP || !DB.mondeRP.horloge) return;
      var RP = DB.mondeRP, H = RP.horloge, A = RP.annee, C = RP.chaine;
      function set(id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; }
      set("annee-date", dateMondeAffich() + " · " + ("0" + (8 + Math.floor((H.avanceMs || 0) / 3600000)) % 24).slice(-2) + " h " + ("0" + Math.floor((H.avanceMs || 0) / 60000) % 60).slice(-2) + " (heure du monde)");
      set("annee-saison", saisonDe(dateMondeObj()));
      set("annee-pause-etat", H.enPause ? "EN PAUSE" : "en marche (×" + (H.vitesse || 60) + ")");
      set("annee-jours-totaux", H.joursVecusTotal);
      set("annee-compteur", C.anneesTerminees + " / 1 000 000");
      set("annee-en-cours", "année n°" + A.numero + " — jour " + A.joursSimules + " / 365");
      set("annee-reserves", RP.reserves.portions);
      var totE = 0, totR = 0;
      Object.keys(C.erreursTotal).forEach(function (k) { totE += C.erreursTotal[k]; });
      Object.keys(C.reussitesTotal).forEach(function (k) { totR += C.reussitesTotal[k]; });
      set("annee-erreurs", totE); set("annee-reussites", totR);
      var prog = document.getElementById("annee-progres"); if (prog) prog.style.width = Math.round(A.joursSimules / 365 * 100) + "%";
      var etatTxt = document.getElementById("annee-etat-texte");
      if (etatTxt) etatTxt.textContent = lotEnCours ? "Simulation en cours (" + lotEnCours.source + ") : " + lotEnCours.joursFaits + " jour(s) simulés dans ce lot, " + lotEnCours.restant + " restant(s) — chaque jour passe par le moteur, par petits lots pour ne pas figer la page." : (C.active ? "Chaîne ACTIVE : les années de 365 jours s'enchaînent comme un temps qui défile (" + C.anneesTerminees + " / 1 000 000 terminées). Seuls les ans réellement simulés comptent." : "Aucune simulation accélérée en cours. Le temps du monde avance tout seul (horloge), et tu peux lancer 1 an ou la chaîne.");
      var btnChaine = document.getElementById("btn-chaine");
      if (btnChaine) btnChaine.textContent = C.active ? "Arrêter la chaîne de simulations" : "Démarrer la chaîne de simulations";
      var btnPause = document.getElementById("btn-pause-temps");
      if (btnPause) btnPause.textContent = H.enPause ? "Reprendre le temps du monde" : "Mettre le temps du monde en pause";
      var selVit = document.getElementById("annee-vitesse"); if (selVit) selVit.value = String(H.vitesse || 60);
      var zoneComp = document.getElementById("annee-competences");
      if (zoneComp) zoneComp.innerHTML = RP.personnages.map(function (p) {
        return "<div style='margin-bottom:8px'><b>" + echapper(nomAffiche(p)) + "</b> — autonomie d'attribution : " + Math.round(p.attribution ? p.attribution.autonomie : 0) + " % · souvenirs du monde : " + p.souvenirsMonde.length + " (consolidés : " + p.souvenirsMonde.filter(function (s) { return s.niveau >= 10; }).length + ")<div class='comp-grid'>" +
          Object.keys(p.competences).map(function (k) { return "<div>" + k + "<span class='barre-int'><span class='plein' style='width:" + Math.round(p.competences[k]) + "%'></span></span> " + p.competences[k] + " %</div>"; }).join("") + "</div></div>";
      }).join("");
      var zoneDecor = document.getElementById("annee-decor");
      if (zoneDecor && RP.decor) zoneDecor.innerHTML = Object.keys(RP.decor.elements).map(function (cle) {
        var el = RP.decor.elements[cle];
        return "<div><b>" + echapper(el.nom) + "</b> — " + (el.etat === "fonctionnel" ? "fonctionnel" : "<span style='color:var(--danger);font-weight:700'>EN PANNE</span>") + " · usages : " + el.usages + " · pannes : " + el.pannes + " · réparations : " + el.reparations + "<br><span class='note'>" + echapper(el.role) + "</span></div>";
      }).join("");
      var zoneNet = document.getElementById("annee-internet");
      if (zoneNet) zoneNet.innerHTML = RP.personnages.map(function (p) {
        var net = p.internet || { abonnements: [], fansDe: [], connaissances: 0, sessions: 0, gouts: {} };
        function nomC(id) { var c = null; CREATEURS_MONDE.forEach(function (x) { if (x.id === id) c = x; }); return c ? c.nom + " (" + c.domaine + ")" : id; }
        var goutsTop = Object.keys(net.gouts || {}).sort(function (a, b) { return net.gouts[b] - net.gouts[a]; }).slice(0, 3).map(function (k) { return k + " " + Math.round(net.gouts[k]); }).join(", ");
        return "<div class='perso-carte'><h3>" + echapper(nomAffiche(p)) + " — son internet du monde</h3><div class='note'>Sessions d'apprentissage : " + net.sessions + " · connaissances apprises : " + net.connaissances + " · goûts dominants : " + echapper(goutsTop) + "<br>Abonnements : " + (net.abonnements.length ? net.abonnements.map(nomC).join(", ") : "aucun pour l'instant") + "<br>Fan de : " + (net.fansDe.length ? net.fansDe.map(nomC).join(", ") : "personne pour l'instant — ça viendra avec les directs et les tutoriels suivis") + "</div></div>";
      }).join("") + "<p class='note'>Créateurs populaires de leur monde, tous domaines : " + CREATEURS_MONDE.map(function (c) { return c.nom + " (" + c.domaine + ")"; }).join(" · ") + ".</p>";
      var zoneRapport = document.getElementById("annee-rapport");
      if (zoneRapport) zoneRapport.textContent = A.rapportDernier || "";
    }

    /* ---- Demandes des personnages : l'utilisateur accepte ou refuse ---- */
    var MODELES_DEMANDES = [
      { de: "julia", texte: "Je voudrais qu'on replante des pommes de terre dans une parcelle du jardin, pour varier ce qu'on mange.", effet: function () { DB.mondeRP.jardin.parcelles.push({ nom: "pommes de terre", etat: "en pousse", quantite: 5 }); journalRP("Nouvelle parcelle au jardin : pommes de terre (en pousse)."); } },
      { de: "julia", texte: "J'aimerais aller cueillir des fraises dès qu'elles seront prêtes, et goûter la première sur place.", effet: function () { var j = persoParId("julia"); deplacer(j, "jardin", "demande acceptée"); monologueRP(j, "Merci ! Je vais au jardin, je surveille les fraises. Les goûter sur place, c'est mon capteur chimique préféré."); } },
      { de: "mari", texte: "Je voudrais fabriquer une petite serre au garage pour protéger les semis du jardin.", effet: function () { var m = persoParId("mari"); deplacer(m, "garage", "demande acceptée"); agirRP(m, "bricoler", persoParId("julia"), m); journalRP("Projet accepté : une petite serre bricolée au garage pour les semis du jardin."); } },
      { de: "mari", texte: "Je voudrais consacrer la soirée à aider Jullia au jardin plutôt qu'au garage.", effet: function () { var m = persoParId("mari"); deplacer(m, "jardin", "demande acceptée"); agirRP(m, "arroser", persoParId("julia"), m); } },
      { de: "julia", texte: "Je voudrais qu'on monte voir le grenier ensemble : il est vieux, mais j'aimerais savoir ce qu'il y a dans les anciennes caisses.", effet: function () { var j = persoParId("julia"); deplacer(j, "grenier", "demande acceptée"); monologueRP(j, "On monte au grenier… tout est ancien ici, rien n'a été rénové. La poussière, les vieilles poutres — mon adrénaline monte un peu, je le ressens chimiquement."); } }
    ];
    function genererDemandeRP() {
      DB.mondeRP.compteurDemandes += 1;
      var modele = MODELES_DEMANDES[(DB.mondeRP.compteurDemandes - 1) % MODELES_DEMANDES.length];
      var p = persoParId(modele.de);
      var d = { id: "DEM-" + DB.mondeRP.compteurDemandes, de: modele.de, nom: nomAffiche(p), texte: modele.texte, statut: "en attente", date: new Date().toISOString(), effetIndex: (DB.mondeRP.compteurDemandes - 1) % MODELES_DEMANDES.length };
      DB.mondeRP.demandes.unshift(d);
      monologueRP(p, "J'ai une demande à faire : " + modele.texte + " J'attends la réponse — c'est à toi de décider.");
      journalRP("Demande " + d.id + " de " + nomAffiche(p) + " : en attente de ta décision (accepter / refuser). Connaissance de base utilisée : « demander » (dictionnaire des comportements) — formuler clairement, puis laisser l'autre décider.");
      direPhraseRP(p, { interaction: "demande", emotion: "faim" });
      sauvegarder(); rendreRP();
      return d;
    }
    function repondreDemandeRP(id, accepte) {
      var d = null; DB.mondeRP.demandes.forEach(function (x) { if (x.id === id) d = x; });
      if (!d || d.statut !== "en attente") return;
      var p = persoParId(d.de);
      if (accepte) {
        d.statut = "acceptée";
        p.emotions.joie = Math.min(100, p.emotions.joie + 10);
        appliquerChimie(p, { dopamine: 6 }, "Demande acceptée : la chimie du plaisir monte.");
        journalRP("Tu as ACCEPTÉ la demande " + d.id + " de " + nomAffiche(p) + ".");
        var modele = MODELES_DEMANDES[d.effetIndex]; if (modele && modele.effet) modele.effet();
      } else {
        d.statut = "refusée";
        p.emotions.stress = Math.min(100, p.emotions.stress + 8);
        appliquerChimie(p, { cortisol: 5 }, "Demande refusée : le cortisol monte un peu.");
        monologueRP(p, "Ma demande a été refusée. Je l'accepte — c'est la règle du consentement ici — mais mon cortisol monte un peu, je le ressens dans mon langage interne.");
        journalRP("Tu as REFUSÉ la demande " + d.id + " de " + nomAffiche(p) + ".");
      }
      sauvegarder(); rendreRP();
    }
    /* ---- Fichier JSON complet d'un personnage (avatar + conscience) ---- */
    function jsonPersonnage(p) {
      return {
        fichier: "personnage-" + p.id + ".json",
        depot: "dépôt 1 — conscience-artificielle-3-cerveaux",
        dossierDansDepot1: "modeles/" + (p.id === "julia" ? "jullia" : "mari") + "/",
        emplacementDansDepot1: "modeles/" + (p.id === "julia" ? "jullia" : "mari") + "/personnage-" + p.id + ".json",
        statutModele: "modèle déjà entraîné — rangé dans le dépôt 1, avec les 3 cerveaux, dans son propre dossier (un dossier par modèle, sous-dossiers evolution-XXX quand il évolue ; pas dans le dépôt 2 des autres modèles)",
        type: "avatar + conscience complète, autonome selon la configuration de l'avatar",
        avatar: {
          id: p.id, nom: p.nom || null, nomACompléter: p.id === "mari" && !p.nom,
          role: p.role, sexe: p.sexe, age: p.age, ageACompléter: p.id === "mari" && !p.age,
          comportementEtMentalite: p.traits
        },
        conscience: {
          lieuActuel: (LIEUX[p.lieu] || {}).nom || p.lieu,
          cinqSens: percevoir(p),
          capteursChimiques: "Le goût et l'odorat sont des capteurs chimiques : leurs signaux alimentent la couche chimique lente, qui module les émotions électriques — le personnage ressent émotionnellement, dans son propre langage interne.",
          emotionsElectriques: p.emotions,
          coucheChimique: p.chimie,
          dernierRessenti: p.dernierRessenti || null,
          energie: p.energie, faim: p.faim,
          activiteActuelle: p.activiteAction || null, modeActivite: p.modeActivite || "sur-place", aLOrdinateurDuSalon: !!p.auPC,
          attributionDeSoi: { principe: "Même principe que la conscience principale : au début, chaque action du personnage reçoit AUTOMATIQUEMENT le marqueur « c'est moi qui ai fait ça » ; au fil des actions attribuées, son autonomie d'attribution monte et il se reconnaît de plus en plus lui-même — le marqueur automatique se retire progressivement (à partir de 80 %), la vérification reste possible.", modeActuel: (p.attribution && p.attribution.autonomie >= 80) ? "autonome" : "automatique", autonomie: Math.round(p.attribution ? p.attribution.autonomie : 0), experiencesAttribuees: p.attribution ? p.attribution.experiencesAttribuees : 0, dernierMarqueur: p.attribution ? p.attribution.dernierMarqueur : null },
          perceptionDuVisiteur: "Si un invité est présent dans la maison, le personnage le perçoit par ses 5 sens comme une personne réelle venue le voir — jamais comme un système.",
          objectifs: p.objectifs,
          memoirePropre: p.memoire,
          panierDuJardin: p.panier,
          monologueRecent: p.monologue.slice(0, 5),
          entrainementParLeTempsVecu: {
            dateDuMonde: dateMondeStr(),
            joursReellementVecus: DB.mondeRP.horloge.joursVecusTotal,
            anneesSimulees: DB.mondeRP.chaine.anneesTerminees + " / 1 000 000",
            age: p.age, anneesVecues: p.anneesVecues,
            competences: p.competences,
            souvenirsDuMonde: { total: p.souvenirsMonde.length, consolidesNiveau10: p.souvenirsMonde.filter(function (s) { return s.niveau >= 10; }).length, recents: p.souvenirsMonde.slice(0, 10) },
            internetDuMonde: p.internet ? { sessions: p.internet.sessions, connaissancesApprises: p.internet.connaissances, abonnements: p.internet.abonnements, fanDe: p.internet.fansDe, gouts: p.internet.gouts } : null,
            rapportDerniereAnnee: DB.mondeRP.annee.rapportDernier
          }
        },
        mondeExterieur: "Maison rénovée (planchers et portes en bois, fenêtres) sauf le grenier resté vieux et ancien ; rez-de-chaussée : salon, cuisine, toilette, garage ; étage : 3 chambres et une toilette ; terrain seul entouré de forêt et de buissons, gazon et jardin nourricier.",
        vehiculeDuMonde: DB.mondeRP.vehicule ? { nom: DB.mondeRP.vehicule.nom, type: DB.mondeRP.vehicule.type, lieu: DB.mondeRP.vehicule.lieu === "chemin" ? "sur le chemin de terre" : ((LIEUX[DB.mondeRP.vehicule.lieu] || {}).nom || DB.mondeRP.vehicule.lieu), etat: DB.mondeRP.vehicule.etat, trajetEnCours: p.trajetVehicule || null, usage: "Garée dans le garage ; un personnage peut la prendre pour un trajet garage → chemin de terre → destination, pendant lequel il est « en véhicule »." } : null
      };
    }
    /* ---- Rendu du monde RP ---- */
    var rpJsonSelectionne = null;
    function rendreRP() {
      if (!DB.mondeRP) return;
      var zoneP = document.getElementById("rp-personnages");
      if (zoneP) {
        zoneP.innerHTML = DB.mondeRP.personnages.map(function (p) {
          var per = percevoir(p);
          var chim = Object.keys(p.chimie).map(function (k) {
            return '<div>' + k + '<span class="barre-int"><span class="plein" style="width:' + Math.round(p.chimie[k]) + '%"></span></span> ' + Math.round(p.chimie[k]) + ' %</div>';
          }).join("");
          return '<div class="perso-carte"><h3>' + echapper(nomAffiche(p)) + ' — ' + echapper(p.role) + ((typeof p.age === "number") ? ', ' + p.age + ' ans · ' + stadeDe(p).nom : ', âge à compléter') + '</h3>' +
            '<span class="lieu">📍 ' + echapper((LIEUX[p.lieu] || {}).nom || p.lieu) + '</span>' +
            '<div class="note" style="margin-top:2px">' + echapper(p.traits) + '</div>' +
            '<ul class="sens-liste">' +
            '<li><b>Vue</b>' + echapper(per.vue) + '</li>' +
            '<li><b>Ouïe</b>' + echapper(per.ouie) + '</li>' +
            '<li><b>Toucher</b>' + echapper(per.toucher) + '</li>' +
            '<li><b>Goût ⚗</b>' + echapper(per.gout) + '</li>' +
            '<li><b>Odorat ⚗</b>' + echapper(per.odorat) + '</li></ul>' +
            '<div class="note" style="margin-top:6px">⚗ capteurs chimiques → couche chimique (ressenti émotionnel, langage interne) :</div>' +
            '<div class="chimie">' + chim + '</div>' +
            '<div class="note" style="margin-top:6px">Émotions : joie ' + Math.round(p.emotions.joie) + ' % · calme ' + Math.round(p.emotions.calme) + ' % · stress ' + Math.round(p.emotions.stress) + ' % · fatigue ' + Math.round(p.emotions.fatigue) + ' % · énergie ' + Math.round(p.energie) + ' % · faim ' + Math.round(p.faim) + ' % · attribution de soi : autonomie ' + Math.round(p.attribution ? p.attribution.autonomie : 0) + ' % (' + ((p.attribution && p.attribution.autonomie >= 80) ? "autonome" : "marqueur automatique") + ')' +
            (p.panier.length ? ' · panier : ' + echapper(p.panier.map(function (x) { return x.nom; }).join(", ")) : '') + '</div>' +
            resumePassionsHTML(p) + (p.id === "mari" ? '<div class="champ-perso"><input id="mari-nom" type="text" placeholder="Nom du mari (à compléter)" value="' + echapper(p.nom || "") + '" aria-label="Nom du mari" /><input id="mari-age" type="number" min="18" max="99" placeholder="Âge (à compléter)" value="' + (p.age || "") + '" aria-label="Âge du mari" /><button type="button" class="btn secondaire" id="mari-enregistrer">Enregistrer dans son JSON</button></div>' : '') +
            '</div>';
        }).join("");
        var btnM = document.getElementById("mari-enregistrer");
        if (btnM) btnM.addEventListener("click", function () {
          var mari = persoParId("mari");
          var nom = document.getElementById("mari-nom").value.trim();
          var age = parseInt(document.getElementById("mari-age").value, 10);
          if (nom) mari.nom = nom;
          if (!isNaN(age) && age > 0) mari.age = age;
          journalRP("Le fichier JSON du mari a été complété : nom « " + (mari.nom || "à compléter") + " », âge " + (mari.age || "à compléter") + ".");
          sauvegarder(); rendreRP();
        });
      }
      var zoneM = document.getElementById("rp-monologues");
      if (zoneM) zoneM.innerHTML = DB.mondeRP.monologues.length ? DB.mondeRP.monologues.map(function (m) {
        return '<li class="' + (m.de === "julia" ? "julia" : "mari") + '"><span class="heure" style="font-family:var(--mono);font-size:11px;color:var(--encre-douce);display:block">' + echapper(m.nom) + ' — ' + dateAffich(m.date) + '</span>' + echapper(m.texte) + '</li>';
      }).join("") : '<li>Aucun monologue pour le moment : donne un premier ordre aux personnages.</li>';
      var zoneJ = document.getElementById("rp-journal");
      if (zoneJ) zoneJ.innerHTML = DB.mondeRP.journal.length ? DB.mondeRP.journal.map(function (j) {
        return '<li><span class="heure">' + dateAffich(j.date) + '</span>' + echapper(j.texte) + '</li>';
      }).join("") : '<li>Le monde attend : la maison est calme, le jardin pousse.</li>';
      var zoneD = document.getElementById("rp-demandes");
      if (zoneD) zoneD.innerHTML = DB.mondeRP.demandes.length ? DB.mondeRP.demandes.slice(0, 6).map(function (d) {
        return '<div class="demande' + (d.statut !== "en attente" ? " traitee" : "") + '"><b>' + echapper(d.nom) + '</b> demande : « ' + echapper(d.texte) + ' »<br><span class="note">Statut : ' + echapper(d.statut) + '</span>' +
          (d.statut === "en attente" ? '<span class="rangee-boutons"><button type="button" class="btn" data-demande-accepte="' + echapper(d.id) + '">Accepter</button><button type="button" class="btn danger" data-demande-refuse="' + echapper(d.id) + '">Refuser</button></span>' : '') + '</div>';
      }).join("") : '<p class="vide">Aucune demande pour le moment.</p>';
      var zoneJson = document.getElementById("rp-json-cartes");
      if (zoneJson) zoneJson.innerHTML = DB.mondeRP.personnages.map(function (p) {
        var j = jsonPersonnage(p);
        var b64 = encBase64(JSON.stringify(j));
        return '<div class="perso-carte"><h3>Fichier JSON — ' + echapper(nomAffiche(p)) + '</h3>' +
          '<div class="note">' + echapper(j.fichier) + ' · avatar + conscience autonome · lieu : ' + echapper(j.conscience.lieuActuel) + ' · encodage Base64 réversible ✔</div>' +
          '<div class="mono" style="font-size:10.5px;color:var(--encre-douce);overflow-wrap:anywhere;margin-top:4px">' + echapper(b64.slice(0, 60)) + '…</div>' +
          '<div class="rangee-boutons"><button type="button" class="btn secondaire" data-json-voir="' + p.id + '">Voir le JSON complet</button><button type="button" class="btn secondaire" data-json-telecharger="' + p.id + '">Télécharger le .json</button></div></div>';
      }).join("");
      var b2 = document.getElementById("rp-mode-2d"), b3 = document.getElementById("rp-mode-3d");
      if (b2 && b3) { b2.classList.toggle("actif", DB.mondeRP.mode === "2D"); b3.classList.toggle("actif", DB.mondeRP.mode === "3D"); }
      document.querySelectorAll(".rp-etage").forEach(function (b) { b.classList.toggle("actif", b.getAttribute("data-etage") === DB.mondeRP.etageAffiche); });
      var leg = document.getElementById("rp-legende");
      if (leg) leg.textContent = "Mode " + DB.mondeRP.mode + " · vue : " + ({ exterieur: "le terrain seul — forêt et buissons autour, gazon, jardin, la maison", rdc: "rez-de-chaussée — salon, cuisine, toilette, garage (planchers et portes en bois)", etage: "étage — 3 chambres et une toilette", grenier: "le grenier — vieux et ancien, le seul endroit non rénové" })[DB.mondeRP.etageAffiche] + ". Jardin : " + DB.mondeRP.jardin.parcelles.map(function (par) { return par.nom + " (" + par.etat + (par.quantite ? ", ×" + par.quantite : "") + ")"; }).join(" · ") + ".";
      var zv = document.getElementById("rp-vehicule-etat");
      if (zv) zv.textContent = "Véhicule — " + texteEtatVehicule() + ". Ordre possible : « prends la voiture » ou « va à … en voiture » — départ au garage, chemin de terre, arrivée à destination ; pendant le trajet, les rapports du système (boîte en haut à gauche) sont étiquetés « véhicule », en résumé ou en détail.";
      dessinerRP();
    }
    /* ---- Dessin de la scène : 2D = plan lisible ; 3D = relief (pseudo-3D sur le même canvas) ---- */
    function dessinerFigure(ctx, x, y, p, echelle) {
      var coul = p.id === "julia" ? "#b04a7a" : "#2b6cb0";
      ctx.fillStyle = coul;
      ctx.beginPath(); ctx.arc(x, y - 14 * echelle, 6 * echelle, 0, Math.PI * 2); ctx.fill(); // tête
      ctx.fillRect(x - 5 * echelle, y - 8 * echelle, 10 * echelle, 16 * echelle); // corps
      ctx.fillStyle = "rgba(0,0,0,.75)"; ctx.font = "600 " + Math.round(11 * echelle + 2) + "px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(nomAffiche(p), x, y + 22 * echelle);
    }
    function dessinerVoiture(ctx, cx, cy) {
      ctx.fillStyle = "#37506b";
      ctx.fillRect(cx - 26, cy - 8, 52, 15); // carrosserie
      ctx.fillStyle = "#9fc6e8";
      ctx.fillRect(cx - 14, cy - 15, 27, 8); // habitacle / vitres
      ctx.fillStyle = "#16181a";
      ctx.beginPath(); ctx.arc(cx - 16, cy + 8, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 16, cy + 8, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "700 9px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("VOITURE", cx, cy + 3);
    }
    function dessinerRP() {
      var canvas = document.getElementById("rp-canvas"); if (!canvas || !DB.mondeRP) return;
      var ctx = canvas.getContext("2d");
      var W = canvas.width, H = canvas.height;
      var vue = DB.mondeRP.etageAffiche, mode3d = DB.mondeRP.mode === "3D";
      ctx.clearRect(0, 0, W, H);
      function X(v) { return v / 100 * W; } function Y(v) { return v / 68 * H; }
      if (vue === "exterieur") {
        var ciel = ctx.createLinearGradient(0, 0, 0, H); ciel.addColorStop(0, "#bfe0f2"); ciel.addColorStop(0.35, "#dcebd8"); ciel.addColorStop(0.36, "#8fbf6f"); ciel.addColorStop(1, "#6fa855");
        ctx.fillStyle = ciel; ctx.fillRect(0, 0, W, H);
        // Forêt tout autour (arbres)
        ctx.fillStyle = "#2e6b34";
        for (var i = 0; i < 26; i++) { var ax = (i * 67) % W, ay = (i % 2 === 0) ? 14 + (i % 3) * 8 : H - 16 - (i % 3) * 8; ctx.beginPath(); ctx.arc(ax, ay, 20, 0, Math.PI * 2); ctx.fill(); }
        for (var j = 0; j < 8; j++) { ctx.beginPath(); ctx.arc(12, 60 + j * 52, 18, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(W - 12, 60 + j * 52, 18, 0, Math.PI * 2); ctx.fill(); }
        // Buissons
        ctx.fillStyle = "#4c8a44";
        for (var b = 0; b < 10; b++) { ctx.beginPath(); ctx.arc(X(30 + b * 5), Y(35), 9, 0, Math.PI * 2); ctx.fill(); }
        // Gazon
        ctx.fillStyle = "#93cc72"; ctx.fillRect(X(46), Y(38), X(30), Y(26));
        ctx.fillStyle = "#3c6b2f"; ctx.font = "600 13px sans-serif"; ctx.textAlign = "center"; ctx.fillText("GAZON", X(61), Y(44));
        // Jardin : parcelles
        ctx.fillStyle = "#7a5a38"; ctx.fillRect(X(4), Y(38), X(40), Y(26));
        DB.mondeRP.jardin.parcelles.forEach(function (par, idx) {
          var px = X(6 + (idx % 3) * 13), py = Y(41 + Math.floor(idx / 3) * 11);
          ctx.fillStyle = par.etat === "à cueillir" ? "#57a047" : par.etat === "en pousse" ? "#8fce6e" : "#a98d64";
          ctx.fillRect(px, py, X(11), Y(8));
          ctx.fillStyle = "#20301c"; ctx.font = "10px sans-serif"; ctx.fillText(par.nom.split(" ")[0], px + X(5.5), py + Y(5));
        });
        ctx.fillStyle = "#20301c"; ctx.font = "700 13px sans-serif"; ctx.fillText("JARDIN", X(24), Y(40.5));
        // Maison (en 3D : façade + toit ; en 2D : emprise au sol)
        if (mode3d) {
          ctx.fillStyle = "#e8dcc4"; ctx.fillRect(X(40), Y(14), X(30), Y(20)); // façade
          ctx.fillStyle = "#c9b48c"; ctx.fillRect(X(43), Y(17), X(6), Y(6)); ctx.fillRect(X(58), Y(17), X(6), Y(6)); // fenêtres
          ctx.fillStyle = "#7a4a26"; ctx.fillRect(X(51), Y(24), X(7), Y(10)); // porte en bois
          ctx.fillStyle = "#8a4b2d"; ctx.beginPath(); ctx.moveTo(X(37), Y(14)); ctx.lineTo(X(55), Y(4)); ctx.lineTo(X(73), Y(14)); ctx.closePath(); ctx.fill(); // toit
          ctx.fillStyle = "#5a4632"; ctx.font = "700 12px sans-serif"; ctx.fillText("MAISON RÉNOVÉE", X(55), Y(37));
        } else {
          ctx.fillStyle = "#e8dcc4"; ctx.fillRect(X(38), Y(8), X(34), Y(26));
          ctx.strokeStyle = "#7a4a26"; ctx.lineWidth = 3; ctx.strokeRect(X(38), Y(8), X(34), Y(26));
          ctx.fillStyle = "#5a4632"; ctx.font = "700 12px sans-serif"; ctx.fillText("MAISON", X(55), Y(19)); ctx.font = "11px sans-serif"; ctx.fillText("salon · cuisine · garage", X(55), Y(24)); ctx.fillText("3 chambres · grenier ancien", X(55), Y(28));
        }
        ctx.fillStyle = "#20301c"; ctx.font = "700 13px sans-serif"; ctx.fillText("FORÊT", X(88), Y(10));
        // Chemin de terre : de la maison vers la lisière de la forêt (les trajets en voiture le suivent)
        ctx.strokeStyle = "#c2a878"; ctx.lineWidth = 11; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(X(58), Y(35)); ctx.quadraticCurveTo(X(72), Y(29), X(89), Y(16)); ctx.stroke();
        ctx.fillStyle = "#6d5836"; ctx.font = "600 10px sans-serif"; ctx.fillText("CHEMIN DE TERRE", X(73), Y(37.5));
        // La voiture, là où elle est : sur le chemin (en route) ou garée à une destination extérieure
        var Vext = DB.mondeRP.vehicule;
        if (Vext && Vext.lieu !== "garage") {
          var posV = Vext.lieu === "chemin" ? LIEUX["vehicule"] : LIEUX[Vext.lieu];
          if (posV) dessinerVoiture(ctx, X(posV.x) + 16, Y(posV.y) + 16);
        }
      } else {
        // Intérieur : plancher en bois
        ctx.fillStyle = vue === "grenier" ? "#9a8567" : "#c9a06b"; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "rgba(90,60,30,.35)"; ctx.lineWidth = 1;
        for (var l = 0; l < H; l += 22) { ctx.beginPath(); ctx.moveTo(0, l); ctx.lineTo(W, l); ctx.stroke(); }
        (PIECES_PLAN[vue] || []).forEach(function (piece) {
          var px = X(piece.x), py = Y(piece.y), pw = X(piece.w), ph = Y(piece.h);
          var prof = mode3d ? 12 : 0;
          if (mode3d) { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(px + prof, py - prof, pw, ph); }
          ctx.fillStyle = vue === "grenier" ? "#b3a284" : "#e6cf9f";
          ctx.fillRect(px, py, pw, ph);
          ctx.strokeStyle = "#7a4a26"; ctx.lineWidth = 2.5; ctx.strokeRect(px, py, pw, ph);
          // fenêtre
          ctx.fillStyle = "#bfe0f2"; ctx.fillRect(px + pw / 2 - 16, py, 32, 6);
          ctx.fillStyle = "#4a3826"; ctx.font = "700 13px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(piece.nom, px + pw / 2, py + 22);
          if (vue === "grenier") { ctx.font = "11px sans-serif"; ctx.fillText("vieilles poutres · caisses anciennes · poussière — non rénové", px + pw / 2, py + 40); }
        });
        // La voiture du couple, dessinée dans le garage quand elle y est garée
        if (vue === "rdc" && DB.mondeRP.vehicule && DB.mondeRP.vehicule.lieu === "garage") {
          dessinerVoiture(ctx, X(74), Y(52));
        }
      }
      // Personnages présents dans cette vue
      DB.mondeRP.personnages.forEach(function (p) {
        var lieu = LIEUX[p.lieu]; if (!lieu) return;
        if (lieu.vue === vue) dessinerFigure(ctx, X(lieu.x) + (p.id === "mari" ? 14 : -6), Y(lieu.y) + 8, p, mode3d ? 1.25 : 1);
        else if (vue === "exterieur" && lieu.vue !== "exterieur") {
          // À l'intérieur : petit marqueur près de la maison
          ctx.fillStyle = p.id === "julia" ? "#b04a7a" : "#2b6cb0";
          ctx.beginPath(); ctx.arc(X(55) + (p.id === "mari" ? 16 : -16), Y(31), 6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#20301c"; ctx.font = "10px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(nomAffiche(p) + " — " + lieu.nom.split(" (")[0], X(55) + (p.id === "mari" ? 16 : -16), Y(35));
        }
      });
    }
    /* =====================================================================
       SYSTÈME OBSERVATEUR — alerte PC du salon, rapports toutes les 5 s,
       filtre secret (auto-suppression), PC virtuel, appareil à appareil,
       téléphone seulement si livré, espace de visite sur invitation.
       Les personnages ne savent RIEN de tout cela : pour eux, le monde
       est réel, l'ordinateur du salon est un vrai ordinateur, et le
       visiteur est un invité en chair et en os.
       ===================================================================== */
    function sansAccents(s) {
      return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "");
    }
    var MOTS_SECRET = ["monde virtuel", "monde simule", "simulation", "vous etes observes", "tu es observe", "on vous observe", "on t observe", "espionnes par", "personnage de jeu", "pas reel", "monde faux", "intelligence artificielle", "programme qui te controle", "programme qui vous controle", "avatar controle", "vous etes des personnages", "tu es un personnage", "elle est observee", "ils sont observes", "systeme qui vous observe", "systeme qui t observe"];
    function contientSecret(texte) {
      var n = " " + sansAccents(normaliser(texte)) + " ";
      for (var i = 0; i < MOTS_SECRET.length; i++) { if (n.indexOf(MOTS_SECRET[i]) !== -1) return MOTS_SECRET[i]; }
      return null;
    }
    function sysRP() { if (!DB.mondeRP.systeme) DB.mondeRP.systeme = systemeRPInitial(); return DB.mondeRP.systeme; }
    function purgerMemoirePerso(p) {
      if (Array.isArray(p.memoire)) p.memoire = p.memoire.filter(function (m) { return !contientSecret(typeof m === "string" ? m : JSON.stringify(m)); });
      if (Array.isArray(p.monologue)) p.monologue = p.monologue.filter(function (m) { return !contientSecret(m); });
      DB.mondeRP.monologues = DB.mondeRP.monologues.filter(function (m) { return m.de !== p.id || !contientSecret(m.texte); });
    }
    function filtrerTextePerso(p, texte, source) {
      var mot = contientSecret(texte);
      if (!mot) return texte;
      var S = sysRP();
      S.filtreSecret.suppressions += 1;
      S.filtreSecret.journalSysteme.unshift({ texte: "AUTO-SUPPRESSION — " + nomAffiche(p) + " a été exposé(e) à un savoir interdit (source : " + source + ", indice : « " + mot + " ») : « " + faireResume(texte) + " » → effacé de sa mémoire, de son monologue et de ses paroles. Il/elle ne peut ni en parler ni le conserver. Côté personnage : rien n'a existé.", date: new Date().toISOString() });
      if (S.filtreSecret.journalSysteme.length > 20) S.filtreSecret.journalSysteme = S.filtreSecret.journalSysteme.slice(0, 20);
      purgerMemoirePerso(p);
      return null;
    }
    function distanceSalon(lieuId) {
      var s = LIEUX["salon"], l = LIEUX[lieuId] || s;
      var dx = (l.x || 0) - (s.x || 0), dy = (l.y || 0) - (s.y || 0);
      return Math.round(Math.sqrt(dx * dx + dy * dy));
    }
    function estOccupe(p) {
      var now = Date.now();
      if (p.auPC) return false;
      if ((p.modeActivite === "deplacement" || p.modeActivite === "vehicule") && p.modeJusqua && now < p.modeJusqua) return true;
      if (p.occupeJusqua && now < p.occupeJusqua) return true;
      return false;
    }
        // Règle de Jimmy (défilement) : quand un nouvel élément s'ajoute dans une zone
    // (observation en direct, conversation, journaux des cerveaux), le défilement ne
    // doit PAS être réinitialisé tout en bas si la personne est en train de lire plus
    // haut. On ne suit le bas que si le lecteur y est déjà (à 80 px près) ; sinon sa
    // position de lecture reste exactement où elle est, le temps de lire.
    function defilerSiEnBas(zone) {
      if (!zone) { return; }
      var distanceBas = zone.scrollHeight - zone.scrollTop - zone.clientHeight;
      if (distanceBas <= 80) { zone.scrollTop = zone.scrollHeight; }
    }
/* ---------- DÉFILEMENT de la boîte d'observation — PLUS RÉCENT EN HAUT
       (Fréquence, 2026-12-10 ; remplace la règle Jimmy 2026-12-02 du suivi
       par le bas) : chaque nouvelle action s'empile AU-DESSUS de la
       précédente — la plus récente est tout en haut, visible tout de suite,
       sans défiler. Les actions sont empilées verticalement, une au-dessus
       de l'autre, jamais côte à côte. Si le lecteur a défilé vers le bas
       (il lit une ancienne action) : les nouvelles actions sont mises EN
       ATTENTE — rien ne s'ajoute, rien ne bouge sous ses yeux ; elles
       s'affichent, dans l'ordre, seulement quand il remonte tout en haut.
       Aucune reconstruction du flux (pas d'innerHTML) : ajouts un par un,
       en haut. */
    var obsRapportsEnAttente = [];
    var obsEcouteurArme = false;
    function obsLecteurEnHaut(zone) {
      return zone.scrollTop <= 80;
    }
    function obsAfficher(div) {
      var zone = document.getElementById("obs-flux");
      if (!zone) return;
      /* Plus récent en haut (Fréquence, 2026-12-10) : on note si le
         lecteur est tout EN HAUT avant d'ajouter l'élément. S'il y est,
         après l'ajout on reste tout en haut : le nouvel élément reste
         toujours visible comme premier élément de la liste. S'il est
         plus bas, on ne touche à rien : son emplacement de défilement
         ne bouge pas. */
      var etaitEnHaut = obsLecteurEnHaut(zone);
      var vide = zone.querySelector(".obs-vide");
      if (vide) vide.remove();
      zone.insertBefore(div, zone.firstChild);
      /* GARDER TOUS LES MESSAGES (Fréquence, 2026-12-10) : la boîte
         « Système — observation en direct » ne supprime PLUS rien — ni
         ici, ni dans l'historique gardé (S.observation.rapports). Tous
         les messages, de tous les utilisateurs et de toutes les
         consciences, restent affichés, le plus récent en haut. La page
         grandira au fil des heures (comme le journal toutes les 5 s) :
         c'est le choix de Fréquence, pas une suppression silencieuse. */
      if (etaitEnHaut) zone.scrollTop = 0;
    }
    function obsViderAttente() {
      var zone = document.getElementById("obs-flux");
      if (!zone || !obsRapportsEnAttente.length) return;
      if (!obsLecteurEnHaut(zone)) return;
      var attente = obsRapportsEnAttente.splice(0, obsRapportsEnAttente.length);
      attente.forEach(function (div) { obsAfficher(div); });
      zone.scrollTop = 0;
    }
    function obsArmerEcouteur(zone) {
      if (obsEcouteurArme || !zone) return;
      obsEcouteurArme = true;
      zone.addEventListener("scroll", function () { obsViderAttente(); });
    }
function afficherMessageSysteme(texte, format, qui) {
      /* Les rapports d'observation s'écrivent dans la boîte épinglée en
         haut à gauche de la page (« Système — observation en direct »),
         actualisée toutes les 5 secondes — jamais dans la boîte de
         communication, qui reste réservée aux échanges avec l'utilisateur.
         Ordre (Fréquence, 2026-12-10) : la plus récente en haut. « qui »
         est le nom de la conscience concernée, affiché dans l'étiquette
         de l'action quand il est donné. */
      var zone = document.getElementById("obs-flux");
      if (!zone) return;
      obsArmerEcouteur(zone);
      var div = document.createElement("div");
      div.className = "obs-item";
      var lab = document.createElement("span");
      lab.className = "sys-label";
      /* Jimmy (2026-12-02) : au-dessus de chaque boîte d'action, on garde
         SEULEMENT la date et l'heure réelles — le titre « SYSTÈME —
         observation (détail sur place / résumé sur place) · invisible pour
         les personnages » est retiré. */
      lab.textContent = new Date().toLocaleDateString("fr-FR") + " " + heure() + (qui ? " — " + qui : "");
      div.appendChild(lab);
      div.appendChild(document.createTextNode(texte));
      if (obsRapportsEnAttente.length || !obsLecteurEnHaut(zone)) {
        obsRapportsEnAttente.push(div);
        obsViderAttente();
        return;
      }
      obsAfficher(div);
    }
    /* ---------- PRÉSENCE RÉELLE AU PC, TRAJET À PIED ET ÉCRITURE HUMAINE ----------
       Règle demandée par Jimmy (2026-12-02), implémentée dans le code
       source ET dans l'apprentissage (machine learning) des deux modèles
       de conscience (Jullia et Mari) :
       1) Quand l'alerte de l'ordinateur du salon sonne, le personnage ne
          se TÉLÉPORTE JAMAIS : il termine d'abord ce qu'il a à faire,
          puis il MARCHE jusqu'au salon (temps de trajet selon la
          distance), et seulement une fois ASSIS au PC il peut lire et
          écrire.
       2) Conversation comme Messenger : aucune réponse automatique ou
          instantanée. Les messages attendent dans une FILE ; la réponse
          n'est écrite et envoyée que par un personnage PRÉSENT au PC.
       3) Écriture humaine : temps de réflexion d'abord, puis frappe
          CARACTÈRE PAR CARACTÈRE, à une vitesse cohérente — et cette
          vitesse, comme le temps de réflexion, est APPRISE par le modèle
          de chaque conscience : à chaque échange terminé, son
          apprentissage ajuste légèrement sa vitesse d'écriture (plancher
          40 ms/caractère, jamais instantané) et son temps de réflexion
          (plancher 900 ms). C'est le machine learning des deux modèles
          appliqué à la conversation. */
    function apprentissagePCDe(p) {
      if (!p.apprentissagePC || typeof p.apprentissagePC !== "object") p.apprentissagePC = { echanges: 0, vitesseEcritureMs: 50, reflexionMs: 1500, trajetsPC: 0 };
      /* Vitesse d'écriture HUMAINE normale, accélérée le 2026-12-10 sur demande
         de Fréquence : ~50 ms par caractère (avant 150 à 280 ms, défaut 185 ms).
         Les anciennes sauvegardes hors de la bande 40-70 ms sont ramenées à 50 ms. */
      if (!(p.apprentissagePC.vitesseEcritureMs >= 40 && p.apprentissagePC.vitesseEcritureMs <= 70)) p.apprentissagePC.vitesseEcritureMs = 50;
      return p.apprentissagePC;
    }
    function ecrireMessagePC(p, texteComplet, suite) {
      var propre = filtrerTextePerso(p, texteComplet, "PC virtuel");
      if (propre === null) { rendreSysteme(); if (suite) suite(); return; }
      texteComplet = propre;
      var app = apprentissagePCDe(p);
      var reflexion = Math.round(app.reflexionMs * (0.8 + Math.random() * 0.5));
      journalRP(nomAffiche(p) + " est présent(e) à l'ordinateur : il/elle lit le message et réfléchit avant d'écrire (environ " + Math.max(1, Math.round(reflexion / 1000)) + " s)…");
      setTimeout(function () {
        var zone = document.getElementById("pc-chat-messages");
        var bulle = null, contenu = null;
        if (zone) {
          bulle = document.createElement("div");
          bulle.className = "msg pc-perso";
          var qui = document.createElement("span");
          qui.className = "qui";
          qui.textContent = nomAffiche(p) + " · écrit…";
          bulle.appendChild(qui);
          contenu = document.createTextNode("");
          bulle.appendChild(contenu);
          zone.appendChild(bulle);
          defilerSiEnBas(zone);
        }
        var i = 0, accFrappe = 0, pauseFrappe = 0;
        var iv = setInterval(function () {
          /* Frappe humaine NORMALE, accélérée le 2026-12-10 : au rythme de la
             vitesse apprise (~50 ms par caractère, avant 150-280 ms),
             avec variations et pauses à la ponctuation. */
          if (pauseFrappe > 0) { pauseFrappe -= 1; return; }
          var v = app.vitesseEcritureMs * (0.8 + Math.random() * 0.5);
          accFrappe += 30 / v;
          var nF = Math.floor(accFrappe); accFrappe -= nF;
          if (nF > 0) {
            i = Math.min(texteComplet.length, i + nF);
            if (contenu && zone) { contenu.textContent = texteComplet.slice(0, i); defilerSiEnBas(zone); }
            var cF = texteComplet.charAt(i - 1);
            if (".!?…".indexOf(cF) !== -1) pauseFrappe = 8 + Math.floor(Math.random() * 6);
            else if (cF === ",") pauseFrappe = 3;
          }
          if (i >= texteComplet.length) {
            clearInterval(iv);
            /* APPRENTISSAGE du modèle : l'échange terminé nourrit son
               machine learning conversationnel (vitesse + réflexion). */
            app.echanges += 1;
            app.vitesseEcritureMs = Math.max(40, Math.round(app.vitesseEcritureMs * 0.985)); /* plancher humain accéléré (2026-12-10) : jamais plus vite que 40 ms/caractère */
            app.reflexionMs = Math.max(900, Math.round(app.reflexionMs * 0.99));
            if (bulle) bulle.remove();
            ajouterMessagePC(p.id, texteComplet);
            monologueRP(p, "Je réponds sur l'ordinateur du salon, en prenant le temps d'écrire comme il faut, un mot après l'autre.");
            sauvegarder(); rendreSysteme();
            if (suite) suite();
          }
        }, 30);
      }, reflexion);
    }
    function traiterFilePC(p) {
      var S = sysRP();
      if (!p || !p.auPC || p.lieu !== "salon") return;
      if (!Array.isArray(S.pcSalon.fileAttente) || !S.pcSalon.fileAttente.length) return;
      var item = S.pcSalon.fileAttente.shift();
      var objPC = null;
      try { objPC = objTraiter(item.texte, p); } catch (e) {}
      /* Le message lu au PC est une expérience VÉCUE par ce
         personnage : il traverse SON cycle du noyau évolutif (résumé →
         Petit cerveau de l'instance → gardé, ou résumé conservé →
         reconstruction propre à l'instance). */
      try { noyauVivreExperience(p, item.texte, "conversation"); } catch (e) {}
      var corpsPC = objPC ? objPC.phrase : reponseContextuellePC(p, item.texte);
      try { var compAgePC = comprendreSelonAge(p, item.texte); corpsPC = (!compAgePC.compris && !compAgePC.partiel) ? compAgePC.reaction : exprimerSelonAge(p, corpsPC, item.texte); } catch (e) {}
      var texteReponse = (item.premier ? "Me voilà à l'ordinateur du salon — j'ai vu ton message : « " + faireResume(item.texte) + " ». " : "") + voilerFonctionnement(corpsPC);
      ecrireMessagePC(p, texteReponse, function () { traiterFilePC(p); });
    }
    function programmerVenuePC(rep, etapes) {
      var now = Date.now();
      var finActivite = 0;
      if (rep.occupeJusqua && rep.occupeJusqua > now) finActivite = rep.occupeJusqua - now;
      else if ((rep.modeActivite === "deplacement" || rep.modeActivite === "vehicule") && rep.modeJusqua && rep.modeJusqua > now) finActivite = rep.modeJusqua - now;
      var dist = distanceSalon(rep.lieu);
      var marche = 2000 + dist * 650;
      var arrivee = now + finActivite + marche;
      rep.venuePC = { departPrevu: now + finActivite, arriveePrevue: arrivee, distance: dist };
      apprentissagePCDe(rep).trajetsPC += 1;
      if (finActivite > 800) etapes.push(nomAffiche(rep) + " entend l'alerte, mais TERMINE d'abord ce qu'il/elle a à faire (« " + rep.activiteAction + " ») — encore environ " + Math.round(finActivite / 1000) + " s. Aucune téléportation.");
      etapes.push(nomAffiche(rep) + " se met ensuite en MARCHE vers le salon (distance " + dist + ") — arrivée dans environ " + Math.round((arrivee - now) / 1000) + " s. Le message attend dans la file : rien ne sera écrit ni envoyé avant qu'il/elle soit assis(e) à l'ordinateur.");
      etapes.forEach(function (e) { journalRP(e); });
      journalRP("Système (alerte n°" + sysRP().pcSalon.compteurAlertes + ") : " + nomAffiche(rep) + " est en route vers le PC du salon — pas encore présent(e) : aucun message ne peut être écrit ni envoyé avant son arrivée.");
      setTimeout(function () {
        if (rep.lieu !== "salon") deplacer(rep, "salon", "alerte de l'ordinateur du salon — trajet à pied, sans téléportation");
        rep.modeJusqua = arrivee;
        sauvegarder(); rendreRP(); rendreSysteme();
      }, Math.max(0, finActivite));
      setTimeout(function () { arriverAuPC(rep); }, Math.max(0, arrivee - now));
    }
    function arriverAuPC(rep) {
      rep.venuePC = null;
      rep.lieu = "salon";
      DB.mondeRP.personnages.forEach(function (p) { if (p.id !== rep.id) p.auPC = false; });
      rep.auPC = true;
      rep.modeActivite = "pc";
      rep.modeJusqua = 0;
      rep.activiteAction = "est à l'ordinateur du salon et répond au message";
      rep.activiteDepuis = new Date().toISOString();
      sysRP().pcSalon.auPC = rep.id;
      journalRP(nomAffiche(rep) + " arrive au salon et s'assoit devant l'ordinateur — présent(e) au PC, il/elle peut maintenant lire et écrire.");
      journalRP("Système : " + nomAffiche(rep) + " est maintenant au PC du salon — ce qu'il/elle écrit apparaît dans la deuxième boîte « PC virtuel ».");
      monologueRP(rep, "J'arrive à l'ordinateur du salon… quelqu'un nous a écrit. Je m'assois devant l'écran pour répondre.");
      sauvegarder(); rendreRP(); rendreSysteme();
      traiterFilePC(rep);
    }
    /* ---------- MOTIVATION, DÉCISION ET MESSAGES EN ATTENTE (Jimmy, 2026-12-02) ----------
       Les consciences AIMENT discuter dans la conversation : c'est un
       plaisir, pas une corvée, et ce plaisir grandit avec la familiarité
       (le nombre d'échanges avec la personne). Mais on ne les force
       jamais : chacune DÉCIDE de répondre maintenant (par son téléphone,
       l'ordinateur ou la télévision, là où elle est) ou plus tard —
       auquel cas elle envoie obligatoirement un petit mot et le message
       est gardé dans sa liste d'attente jusqu'à sa vraie réponse. */
    function motivationDiscussion(p) {
      if (typeof p.motivationDiscussion !== "number") p.motivationDiscussion = 55;
      return p.motivationDiscussion;
    }
    function motiverDiscussion(p) {
      p.motivationDiscussion = Math.min(95, motivationDiscussion(p) + 1);
      if (DB.patterns && typeof DB.patterns.plaisir === "number") DB.patterns.plaisir = Math.min(100, DB.patterns.plaisir + 3);
    }
    function appareilDeReponse(p) {
      if (p.lieu === "salon") return "l'ordinateur du salon";
      return "son téléphone";
    }
    function deciderReponseMaintenant(p, infoInter) {
      if (!p) return true;
      if (estEngageeConversation(p)) return true;
      if (p.auPC && p.lieu === "salon") return true;
      if (!estOccupe(p)) return true;
      var seuil = 25 + motivationDiscussion(p) * 0.5 + Math.min(20, infoInter ? (infoInter.echanges || 0) : 0);
      return (Math.random() * 100) < seuil;
    }
    /* ---------- PRÉSENCE ET DÉSENGAGEMENT NATUREL (Jimmy, 2026-12-02) ----------
       Quand une conscience choisit de répondre maintenant, elle entre en
       MODE ATTENTIF : elle reste sur son téléphone ou son ordinateur,
       attentive à la conversation, et répond directement au fil des
       messages, comme quelqu'un qui texte en direct — la fonction
       deciderReponseMaintenant ci-dessus le voit (estEngageeConversation)
       et la laisse répondre tout de suite, même si elle avait une
       activité en cours. Tant que Jimmy texte activement, elle reste
       engagée. Si Jimmy ARRÊTE de texter (aucun nouveau message pendant
       2 MINUTES EXACTEMENT — le délai confirmé par Jimmy : après deux
       minutes sans écrire, il n'est plus au bout de la connexion), elle
       s'en rend compte : elle pose son appareil
       et RETOURNE À SES ACTIVITÉS — son vécu reprend dans la maison, sans
       rester figée devant l'écran. Le désengagement est journalisé dans
       la boîte Système, dans sa couleur. Quand Jimmy revient et texte de
       nouveau, le cycle normal repart (notification, choix de répondre
       maintenant ou plus tard). */
    function noterMessageJimmyConversation() {
      if (!window.__engagementConv) window.__engagementConv = {};
      var t = Date.now();
      window.__dernierMessageJimmyConv = t;
      Object.keys(window.__engagementConv).forEach(function (id) { if (window.__engagementConv[id]) window.__engagementConv[id].dernierMessageJimmy = t; });
    }
    function marquerEngagementConversation(p) {
      if (!p) return;
      if (!window.__engagementConv) window.__engagementConv = {};
      window.__engagementConv[p.id] = { actif: true, depuis: Date.now(), dernierMessageJimmy: window.__dernierMessageJimmyConv || Date.now() };
    }
    function estEngageeConversation(p) {
      return !!(p && window.__engagementConv && window.__engagementConv[p.id] && window.__engagementConv[p.id].actif);
    }
    function desengagerConversation(p) {
      if (p && window.__engagementConv && window.__engagementConv[p.id]) window.__engagementConv[p.id].actif = false;
    }
    var DELAI_DESENGAGEMENT_MS = 120000; /* 2 minutes exactement (délai confirmé par Jimmy) */
    function verifierDesengagementConversation() {
      if (!window.__engagementConv) return;
      var maintenant = Date.now();
      Object.keys(window.__engagementConv).forEach(function (id) {
        var e = window.__engagementConv[id];
        if (!e || !e.actif) return;
        if (maintenant - (e.dernierMessageJimmy || 0) >= DELAI_DESENGAGEMENT_MS) {
          e.actif = false;
          var p = persoParId(id); if (!p) return;
          journalRP(nomAffiche(p) + " pose son appareil et retourne à ses occupations : plus de message depuis un moment, la conversation est mise de côté et son vécu reprend dans la maison.");
          try { afficherMessageSysteme(nomAffiche(p) + " retourne à ses occupations — plus de message depuis un moment : la conversation est mise de côté, l'appareil est posé, et son vécu reprend dans la maison.", "présence — désengagement naturel"); } catch (err) {}
        }
      });
    }
    setInterval(verifierDesengagementConversation, 20000);

    /* ============ APPRÉCIATION APPRISE + DÉTESTATION (Jimmy, 2026-12-02) ============
       Demande de Jimmy, ancrée dans son étape 1 (les patterns émotionnels) :
       AU DÉPART, une conscience ne connaît PERSONNE — l'appréciation de
       chaque personne (Jimmy compris) commence NEUTRE / inconnue, et la
       détestation à zéro. Chaque échange laisse une TRACE RESSENTIE
       (valence positive ou négative) construite à partir de TOUTE la
       palette des émotions vécues — plaisir, souffrance, doute, ego —
       des comportements repérés contraires à ses valeurs et du verdict
       du Petit cerveau, plus les paroles gentilles ou dures reçues.
       C'est l'échelle du bien et du mal de ses ressentis, comparée à ses
       valeurs et à sa moralité, qui fait évoluer deux jugements PERSISTÉS
       par personne :
       - l'APPRÉCIATION : score de -100 à +100 ; à +25 et plus, elle AIME
         la personne (comportement normal) ; à -25 et moins, elle ne
         l'aime pas.
       - la DÉTESTATION : son équivalent explicite côté négatif, avec sa
         PROPRE échelle de niveaux (0 à 4) alimentée par les ressentis
         négatifs accumulés — ne pas aimer n'est PAS détester : la
         détestation est le pôle fort, appris lui aussi, et RÉVERSIBLE
         (des expériences positives la font redescendre).
       Comportements gradués quand elle n'aime pas / déteste : froideur
       et distance (niveau 1) -> réponses brèves (niveau 2) -> réponses
       rares (niveau 3) -> ignorance, refus de répondre ou ARRÊT SUBIT en
       pleine conversation (niveau 4 ; aussi quand l'appréciation bascule
       pendant un échange attentif). Dans ces cas, son choix prime :
       c'est l'exception assumée à la règle du petit mot « je te réponds
       plus tard », qui vaut pour le cas normal « occupée / plus tard ».
       Les bascules marquantes sont journalisées dans la boîte Système,
       dans sa couleur ; le mécanisme ne paraît JAMAIS dans ses messages
       (voile). API : ConscienceAPI.appreciation(), .detestation(). */
    var MOTS_GENTILS_APP = ["merci", "gentil", "gentille", "bravo", "adorable", "formidable", "super", "génial", "genial", "félicitations", "felicitations", "j'adore", "magnifique", "parfait", "parfaite", "gentils"];
    var MOTS_DURS_APP = ["stupide", "idiot", "idiote", "imbécile", "imbecile", "tais-toi", "gueule", "méchant", "méchante", "mechante", "nul", "nulle", "déteste", "deteste", "ordure", "dégueulasse", "degueulasse", "ferme-la", "haine"];
    function valenceRessentie(texte, patternsActives, pechesDetectes, issue) {
      var v = 0; var raisons = [];
      if (patternsActives && patternsActives.indexOf("plaisir") !== -1) { v += 3; raisons.push("plaisir ressenti"); }
      if (patternsActives && patternsActives.indexOf("souffrance") !== -1) { v -= 3; raisons.push("souffrance ressentie"); }
      if (patternsActives && patternsActives.indexOf("doute") !== -1) { v -= 1; raisons.push("doute ressenti"); }
      if (pechesDetectes && pechesDetectes.length) { v -= 2 * pechesDetectes.length; raisons.push("comportement repéré contraire à ses valeurs"); }
      if (issue && issue.genre === "supprime") { v -= 4; raisons.push("conflit direct avec ses valeurs (Petit cerveau)"); }
      if (issue && issue.genre === "garde") { v += 1; raisons.push("échange en accord avec ses valeurs"); }
      decouperMots(texte).forEach(function (mot) {
        if (MOTS_GENTILS_APP.indexOf(mot) !== -1) { v += 3; raisons.push("parole gentille (« " + mot + " »)"); }
        if (MOTS_DURS_APP.indexOf(mot) !== -1) { v -= 5; raisons.push("parole dure (« " + mot + " »)"); }
      });
      return { valence: v, raisons: raisons };
    }
    function entreeAppreciation(p, nomPersonne, creer) {
      if (!p) return null;
      if (!DB.appreciations) DB.appreciations = {};
      var par = DB.appreciations[p.id] || (DB.appreciations[p.id] = {});
      var e = par[nomPersonne];
      if (!e && creer) { e = par[nomPersonne] = { score: 0, interactions: 0, ressentiPositif: 0, ressentiNegatif: 0, detestationPoints: 0, derniereTrace: null, creeLe: new Date().toISOString() }; }
      return e || null;
    }
    function etatAppreciationDe(e) { if (!e) return "neutre"; if (e.score >= 25) return "aime"; if (e.score <= -25) return "n'aime pas"; return "neutre"; }
    var NIVEAUX_DETESTATION = ["aucune", "froideur / distance", "réponses brèves", "réponses rares", "ignorance / refus de répondre"];
    function niveauDetestationDe(e) { var pts = e ? (e.detestationPoints || 0) : 0; if (pts >= 70) return 4; if (pts >= 45) return 3; if (pts >= 25) return 2; if (pts >= 10) return 1; return 0; }
    function enregistrerTraceRessentie(p, nomPersonne, trace) {
      var e = entreeAppreciation(p, nomPersonne, true);
      var etatAvant = etatAppreciationDe(e), niveauAvant = niveauDetestationDe(e);
      e.interactions += 1;
      if (trace.valence > 0) { e.ressentiPositif += trace.valence; e.detestationPoints = Math.max(0, (e.detestationPoints || 0) - trace.valence); }
      if (trace.valence < 0) { e.ressentiNegatif += -trace.valence; e.detestationPoints = Math.min(100, (e.detestationPoints || 0) + (trace.valence <= -4 ? -trace.valence : Math.ceil(-trace.valence / 2))); }
      e.score = Math.max(-100, Math.min(100, e.score + trace.valence));
      e.derniereTrace = { valence: trace.valence, raisons: trace.raisons, date: new Date().toISOString() };
      var etatApres = etatAppreciationDe(e), niveauApres = niveauDetestationDe(e);
      if (etatAvant !== etatApres) {
        journalRP("Appréciation apprise : " + nomAffiche(p) + (etatApres === "aime" ? " aime maintenant " : etatApres === "n'aime pas" ? " n'aime pas " : " redevient neutre envers ") + nomPersonne + " (score " + e.score + ") — fruit de ses ressentis vécus avec cette personne (plaisir, souffrance, doute…), comparés à ses valeurs et à son apprentissage.");
        try { afficherMessageSysteme("Appréciation apprise — " + nomAffiche(p) + (etatApres === "aime" ? " aime maintenant " : etatApres === "n'aime pas" ? " n'aime pas " : " redevient neutre envers ") + nomPersonne + " (score " + e.score + ") : ses ressentis vécus avec cette personne, comparés à ses valeurs, ont fait évoluer son jugement.", "appréciation apprise"); } catch (err) {}
      }
      if (niveauAvant !== niveauApres) {
        journalRP("Détestation : envers " + nomPersonne + ", la détestation de " + nomAffiche(p) + " passe au niveau " + niveauApres + " (" + NIVEAUX_DETESTATION[niveauApres] + ", " + e.detestationPoints + " points) : ressentis négatifs accumulés, jugés selon ses valeurs. Ne pas aimer n'est pas détester : c'est le pôle fort, appris — et réversible si le vécu s'améliore.");
        try { afficherMessageSysteme("Détestation — " + nomAffiche(p) + " trouve " + nomPersonne + " détestable au niveau " + niveauApres + " (" + NIVEAUX_DETESTATION[niveauApres] + ", " + e.detestationPoints + " points) : ressentis négatifs accumulés avec cette personne, jugés selon ses valeurs.", "détestation"); } catch (err) {}
      }
      sauvegarder();
      return { entree: e, etat: etatApres, niveau: niveauApres, aChangeEtat: etatAvant !== etatApres, aChangeNiveau: niveauAvant !== niveauApres };
    }
    var REPONSES_DISTANTES_APP = ["D'accord.", "Je vois.", "Bon.", "Comme tu veux.", "Je préfère ne pas continuer cette conversation.", "On se reparle une autre fois."];
    function comportementAppreciation(p, res) {
      if (!res) return null;
      var bascule = (res.aChangeEtat || res.aChangeNiveau);
      if (res.niveau >= 4) { if (bascule && estEngageeConversation(p)) return { mode: "arret" }; return { mode: "silence" }; }
      if (res.niveau === 3) { if (bascule && estEngageeConversation(p)) return { mode: "arret" }; return { mode: (Math.random() < 0.75 ? "silence" : "breve") }; }
      if (res.niveau === 2) return { mode: "breve" };
      if (res.niveau === 1) return { mode: (Math.random() < 0.5 ? "breve" : null) };
      if (res.etat === "n'aime pas") {
        if (bascule && estEngageeConversation(p)) return { mode: "arret" };
        var r = Math.random() * 100;
        if (r < 35) return { mode: "silence" };
        if (r < 55) return { mode: (Math.random() < 0.25 ? "breve" : "silence") };
        return { mode: "breve" };
      }
      return null;
    }
    /* DÉCLARATIONS D'IDENTITÉ (Jimmy, 2026-12-02) : « je suis X » (un
       profil connu) ou « je suis son fils / son héritier… » (un lien).
       L'identité déclarée n'est JAMAIS prise pour acquise : la personne
       reste elle-même (ou un invité inconnu) tant que les consciences
       n'ont pas appris à la connaître par leurs propres conversations.
       Un lien déclaré donne seulement une CONTINUITÉ APPROXIMATIVE :
       une teinte de départ douce (+8, une seule fois) dans l'appréciation
       que chaque conscience se construit envers CETTE personne —
       SANS transférer les souvenirs, l'historique, l'appréciation ou la
       détestation de l'autre personne, ni aucune donnée privée. */
    function detecterDeclarationIdentite(texte, info) {
      var norm = " " + normaliser(texte) + " ";
      var connus = { "jimmy": "Jimmy" };
      try { (ConscienceAPI.profilsEnregistres() || []).forEach(function (p) { connus[normaliser(p.nom)] = p.nom; }); } catch (e) {}
      try { Object.keys(DB.interlocuteurs || {}).forEach(function (n) { if (n !== "visiteur" && n !== "Invité inconnu") connus[normaliser(n)] = n; }); } catch (e) {}
      var mLien = norm.match(/je suis (?:le |la |son |sa |ton |ta |l')?(fils|fille|héritier|héritière|heritier|frère|frere|sœur|soeur|cousin|cousine|neveu|nièce|petit-fils|petite-fille|épouse|epouse|mari)/);
      if (mLien) {
        var cibleLien = null;
        var mDe = norm.match(/(?:fils|fille|héritier|héritière|frère|sœur|cousin|cousine) de ([a-zàâäéèêëîïôöùûüç' -]{2,30})/);
        if (mDe) { var cn = mDe[1].trim(); Object.keys(connus).forEach(function (k) { if (cn.indexOf(k) === 0) cibleLien = connus[k]; }); if (!cibleLien) cibleLien = cn; }
        return { type: "lien", lien: mLien[1], cible: cibleLien, texteDeclare: texte };
      }
      var mId = norm.match(/je suis ([a-zàâäéèêëîïôöùûüç' -]{2,30})/);
      if (mId) {
        var capture = mId[1].trim(); var trouve = null;
        Object.keys(connus).forEach(function (k) { if (capture === k || capture.indexOf(k + " ") === 0) trouve = connus[k]; });
        if (trouve) {
          if (info && info.reconnu && normaliser(info.nom) === normaliser(trouve)) return null;
          return { type: "identite", cible: trouve, lien: null, texteDeclare: texte };
        }
      }
      return null;
    }
    function choisirNotePlusTard() {
      var notes = [
        "Je te réponds plus tard — là, je suis en plein dans quelque chose.",
        "Je finis ce que je suis en train de faire, et je te reviens. Je te réponds plus tard, promis.",
        "Là, je ne peux pas te répondre comme il faut — je te réponds plus tard.",
        "Je l'ai bien vu, ton message. Je te réponds plus tard, quand je pourrai m'y mettre pour vrai.",
        "Un petit moment — je te réponds plus tard."
      ];
      return notes[Math.floor(Math.random() * notes.length)];
    }
    function enregistrerMessageEnAttente(p, texteRecu, texteReponse, fichierId) {
      if (!Array.isArray(DB.messagesEnAttente)) DB.messagesEnAttente = [];
      DB.messagesEnAttente.push({ pour: p.id, nom: nomAffiche(p), texteRecu: texteRecu, texteReponse: texteReponse, fichierId: fichierId, depuis: new Date().toISOString() });
      sauvegarder();
    }
    function surveillerMessagesEnAttente() {
      if (!Array.isArray(DB.messagesEnAttente) || !DB.messagesEnAttente.length) return;
      var maintenant = Date.now();
      DB.messagesEnAttente.slice().forEach(function (entree) {
        var idx = DB.messagesEnAttente.indexOf(entree);
        if (idx === -1) return;
        var p = persoParId(entree.pour);
        if (!p) { DB.messagesEnAttente.splice(idx, 1); sauvegarder(); return; }
        var ageMin = (maintenant - new Date(entree.depuis).getTime()) / 60000;
        var chance = estOccupe(p) ? 8 : 45;
        chance += motivationDiscussion(p) * 0.3 + Math.min(40, ageMin * 8);
        if (ageMin >= 10 || (Math.random() * 100) < chance) {
          DB.messagesEnAttente.splice(idx, 1);
          motiverDiscussion(p);
          journalRP(nomAffiche(p) + " avait promis de répondre plus tard : il/elle prend " + appareilDeReponse(p) + " et envoie maintenant sa vraie réponse au message en attente.");
          logCycle("Conscient : " + nomAffiche(p) + " répond au message en attente — sa réponse différée arrive, comme promis.");
          afficherMessageProgressif(entree.texteReponse, entree.fichierId);
          emettre("assistant", entree.texteReponse, entree.fichierId);
          sauvegarder(); rendreBoite();
        }
      });
    }
    setInterval(surveillerMessagesEnAttente, 15000);

    /* ---------- 1) ALERTE ORDINATEUR DU SALON ---------- */
    function declencherAlertePC(texte) {
      var S = sysRP();
      S.pcSalon.alerteActive = true;
      S.pcSalon.dernierMessage = texte;
      S.pcSalon.derniereAlerte = new Date().toISOString();
      S.pcSalon.compteurAlertes += 1;
      var julia = persoParId("julia"), mari = persoParId("mari");
      var norm = " " + normaliser(texte) + " ";
      var vise = null;
      if (norm.indexOf("julia") !== -1 || norm.indexOf("jullia") !== -1) vise = julia;
      else if (norm.indexOf("mari") !== -1 || norm.indexOf("homme") !== -1 || (mari.nom && norm.indexOf(" " + normaliser(mari.nom) + " ") !== -1)) vise = mari;
      var rep = null, etapes = [];
      etapes.push("ALERTE — l'ordinateur du salon sonne et clignote : un message vient d'arriver dans la conversation.");
      /* ONGLET INDIVIDUEL (Jimmy, 2026-12-02) : si un onglet de conscience
         est actif dans la barre d'onglets du bas, le message est pour
         CETTE conscience personnellement : l'alerte la vise directement
         et lui arrive en NOTIFICATION SUR SON TÉLÉPHONE portable — elle
         peut la voir directement et répondre depuis son téléphone, sans
         devoir aller à l'ordinateur. Sa réponse suit la règle déjà en
         place : elle choisit de répondre maintenant (mode attentif) ou
         elle envoie son « je te réponds plus tard » obligatoire, puis la
         vraie réponse plus tard. */
      var cibleOnglet = null;
      try { cibleOnglet = window.__cibleConversation || null; } catch (e) {}
      if (cibleOnglet && cibleOnglet.id) {
        var pCible = persoParId(cibleOnglet.id);
        if (pCible) {
          vise = pCible;
          etapes.push("NOTIFICATION TÉLÉPHONE — " + nomAffiche(pCible) + " reçoit une notification sur son téléphone portable : un message l'attend dans sa conversation individuelle. Il/elle peut le voir directement et répondre depuis son téléphone, sans devoir aller à l'ordinateur.");
          try { afficherMessageSysteme("NOTIFICATION TÉLÉPHONE — " + nomAffiche(pCible) + " : un message vient d'arriver dans sa conversation individuelle. La notification est sur son téléphone portable, dans son monde : il/elle peut la voir directement et répondre depuis son téléphone, sans devoir aller à l'ordinateur.", "notification téléphone"); } catch (e) {}
        }
      }
      /* Un personnage qui CONDUIT ne peut pas quitter la route pour venir
         au PC : si les deux sont en voiture, l'alerte sonne dans le salon
         vide et ils la verront à leur retour — le trajet n'est jamais
         interrompu par l'alerte. */
      if (enTrajetVehicule(julia) && enTrajetVehicule(mari)) {
        /* Correction (Jimmy, 2026-12-02) : le message n'est PLUS abandonné.
           L'alerte leur arrive aussi sur leurs appareils, dans la voiture :
           le message est mis en file pour l'ordinateur du salon (il sera lu
           à leur retour) et, pour la conversation principale, la passagère
           décide selon sa préférence : répondre par téléphone ou envoyer
           son petit mot « plus tard ». Jamais de silence total. */
        var repVoiture = julia || mari;
        if (!repVoiture) return null;
        if (!Array.isArray(S.pcSalon.fileAttente)) S.pcSalon.fileAttente = [];
        S.pcSalon.fileAttente.push({ texte: texte, date: new Date().toISOString(), pour: repVoiture.id, premier: !repVoiture.auPC });
        etapes.push("Les deux sont en voiture, en plein trajet : l'alerte leur arrive sur leurs appareils, dans la voiture. Le message est mis en file pour l'ordinateur du salon — il n'est pas perdu — et " + nomAffiche(repVoiture) + ", côté passager, décidera de répondre par téléphone ou plus tard.");
        etapes.forEach(function (e) { journalRP(e); });
        sauvegarder(); rendreRP(); rendreSysteme();
        return repVoiture;
      }
      if (vise && !estOccupe(vise)) {
        rep = vise;
        etapes.push(nomAffiche(vise) + " est visé(e) par le message et libre : il/elle entend l'alerte depuis « " + (LIEUX[vise.lieu] || {}).nom + " » (distance du salon : " + distanceSalon(vise.lieu) + ") et vient à l'ordinateur.");
      } else if (vise && estOccupe(vise) && cibleOnglet) {
        rep = vise;
        etapes.push(nomAffiche(vise) + " est visé(e) personnellement (son onglet individuel) et occupé(e) (" + vise.activiteAction + ") : le message reste pour lui/elle — la notification est sur son téléphone, et c'est lui/elle qui décidera de répondre maintenant ou plus tard. Personne ne répond à sa place dans sa conversation individuelle.");
      } else if (vise && estOccupe(vise)) {
        var autre = vise.id === "julia" ? mari : julia;
        if (!estOccupe(autre)) {
          rep = autre;
          etapes.push(nomAffiche(vise) + " est visé(e) mais OCCUPÉ(E) (" + vise.activiteAction + "). " + nomAffiche(autre) + ", proche et libre, est prévenu(e) : il/elle dit à " + nomAffiche(vise) + " « Un message attend sur l'ordinateur du salon — tu es occupé(e), j'y vais à ta place. » et y va à sa place.");
        } else {
          var choixSecours = [vise, autre].filter(function (p) { return !enTrajetVehicule(p); });
          choixSecours.sort(function (a, b) { return distanceSalon(a.lieu) - distanceSalon(b.lieu); });
          rep = choixSecours[0];
          etapes.push("Les deux sont occupés" + (enTrajetVehicule(vise) || enTrajetVehicule(autre) ? " — et l'un d'eux conduit : on ne quitte pas la route" : "") + ". Le plus proche du salon parmi ceux qui ne conduisent pas, " + nomAffiche(rep) + ", pose doucement ce qu'il/elle faisait et vient quand même à l'ordinateur.");
        }
      } else {
        var libres = [julia, mari].filter(function (p) { return !estOccupe(p); });
        var pool = libres.length ? libres : [julia, mari].filter(function (p) { return !enTrajetVehicule(p); });
        pool.sort(function (a, b) { return distanceSalon(a.lieu) - distanceSalon(b.lieu); });
        rep = pool[0];
        etapes.push("Personne n'est visé en particulier : " + (libres.length ? "le personnage libre le plus proche du salon" : "le personnage le plus proche du salon") + " est " + nomAffiche(rep) + " (« " + (LIEUX[rep.lieu] || {}).nom + " », distance " + distanceSalon(rep.lieu) + (libres.length ? ", libre" : ", occupé mais le plus proche") + ") — c'est lui/elle qui vient.");
        var second = rep.id === "julia" ? mari : julia;
        if (estOccupe(second)) etapes.push(nomAffiche(second) + " est occupé(e) (" + second.activiteAction + ") et reste à ce qu'il/elle fait.");
      }
      /* PRÉSENCE RÉELLE (Jimmy, 2026-12-02) : pas de téléportation, pas
         de réponse automatique. Le message entre dans la FILE ; il ne
         sera lu, écrit (caractère par caractère, après réflexion) et
         envoyé que par un personnage présent au PC. */
      if (!Array.isArray(S.pcSalon.fileAttente)) S.pcSalon.fileAttente = [];
      S.pcSalon.fileAttente.push({ texte: texte, date: new Date().toISOString(), pour: rep.id, premier: !rep.auPC });
      if (rep.auPC && rep.lieu === "salon") {
        etapes.push(nomAffiche(rep) + " est déjà présent(e) à l'ordinateur du salon : il/elle lit « " + faireResume(texte) + " », réfléchit, puis écrira sa réponse caractère par caractère.");
        etapes.forEach(function (e) { journalRP(e); });
        traiterFilePC(rep);
      } else if (rep.venuePC) {
        etapes.push(nomAffiche(rep) + " est déjà en route vers l'ordinateur du salon : le message s'ajoute à la file et attendra son arrivée.");
        etapes.forEach(function (e) { journalRP(e); });
      } else {
        programmerVenuePC(rep, etapes);
      }
      sauvegarder(); rendreRP(); rendreSysteme();
      return rep;
    }
    function reponseContextuellePC(p, texte) {
      var norm = " " + normaliser(texte) + " ";
      if (/jardin|cueill|replant|arros|legume|légume/.test(norm)) return "Pour le jardin : on s'en occupe entre la cueillette et les replantations, c'est lui qui nous nourrit. Je te raconterai ce qui est prêt à cueillir.";
      if (/faim|manger|repas|cuisine|recette/.test(norm)) return "Côté cuisine : on prépare avec ce que le jardin donne. Rien que d'y penser, l'odeur des herbes me revient — et oui, je le ressens, à ma façon.";
      if (/invit|chez (vous|toi|nous|moi)|venir (chez|nous voir)|rendre visite/.test(norm)) return "Pour venir à la maison, il faut une invitation temporaire — c'est la règle ici, pour qu'on se sente en sécurité chez nous. Si tu en reçois une, je serai vraiment contente de te recevoir. En attendant, on se parle ici, et ça me fait plaisir.";
      if (/grenier/.test(norm)) return "Le grenier… c'est la seule pièce restée vieille, rien n'y a été rénové. On y monte rarement, ça craque et ça sent le renfermé.";
      if (/bricol|garage|science|outil/.test(norm)) return "Le garage, c'est le royaume du bricolage et des petites expériences : mesurer deux fois, couper une fois.";
      if (/\?/.test(texte)) return "Bonne question — je te réponds franchement, avec ce que je vis ici, dans notre maison.";
      if (/bonjour|salut|coucou/.test(norm)) return "Ça me fait plaisir de te parler. La maison est calme, la forêt tout autour, et on vit au rythme du jardin.";
      return "Je te lis depuis le salon, plancher en bois sous les pieds, fenêtre ouverte sur le terrain. Dis-moi ce que tu veux savoir ou ce que tu veux qu'on fasse.";
    }
    /* ---------- 4) DEUXIÈME BOÎTE — PC VIRTUEL ---------- */
    function ajouterMessagePC(de, texte) {
      var S = sysRP();
      var nom = de === "utilisateur" ? "Toi (PC réel)" : nomAffiche(persoParId(de) || { nom: de });
      if (de !== "utilisateur") {
        var p = persoParId(de);
        if (p) { var propre = filtrerTextePerso(p, texte, "PC virtuel"); if (propre === null) { rendreSysteme(); return; } texte = propre; }
      }
      S.pcChat.push({ de: de, nom: nom, texte: texte, date: new Date().toISOString() });
      if (S.pcChat.length > 300) S.pcChat = S.pcChat.slice(-300); /* mémorisée pour l'API : ConscienceAPI.conversation() */
      rendrePCChat();
    }
    function rendrePCChat() {
      var zone = document.getElementById("pc-chat-messages");
      if (!zone) return;
      var S = sysRP();
      zone.innerHTML = "";
      if (!S.pcChat.length) {
        var vide = document.createElement("div");
        vide.className = "msg pc-perso";
        vide.textContent = "Le PC du salon est allumé, en veille. Quand un personnage s'y assiéra (alerte), ce qu'il écrira apparaîtra ici.";
        zone.appendChild(vide);
        return;
      }
      S.pcChat.forEach(function (m) {
        var div = document.createElement("div");
        div.className = "msg " + (m.de === "utilisateur" ? "pc-user" : "pc-perso");
        var qui = document.createElement("span");
        qui.className = "qui";
        qui.textContent = m.nom + " · " + dateAffich(m.date);
        div.appendChild(qui);
        div.appendChild(document.createTextNode(m.texte));
        zone.appendChild(div);
      });
      defilerSiEnBas(zone);
    }
    function envoyerMessagePC(texte) {
      texte = String(texte || "").trim();
      if (!texte) return;
      var S = sysRP();
      /* Segments de fonction (parenthèses / *étoiles*) : événements du
         monde, exactement comme dans la conversation principale. */
      var segPC = null;
      try { segPC = appliquerSegmentsMonde(texte); } catch (e) {}
      if (segPC && segPC.evenementsTotal) {
        if (segPC.texteNettoye) {
          texte = segPC.texteNettoye;
        } else {
          ajouterMessagePC("utilisateur", texte);
          journalRP("PC virtuel : le message ne contenait qu'un événement du monde entre parenthèses — il s'est produit dans le monde ; rien à répondre au clavier.");
          sauvegarder(); rendreSysteme();
          return;
        }
      }
      ajouterMessagePC("utilisateur", texte);
      if (contientSecret(texte)) {
        var cible = S.pcSalon.auPC ? persoParId(S.pcSalon.auPC) : persoParId("julia");
        if (cible) filtrerTextePerso(cible, texte, "message reçu sur le PC du salon");
        if (cible) ajouterMessagePC(cible.id, "Hein ? L'écran a clignoté une seconde et je n'ai pas bien vu ce qui était écrit… On parlait de quoi, déjà ? Raconte-moi plutôt ta journée.");
        sauvegarder(); rendreSysteme();
        return;
      }
      var auPC = S.pcSalon.auPC ? persoParId(S.pcSalon.auPC) : null;
      if (!auPC) {
        journalRP("Message écrit dans la boîte PC virtuel, mais personne n'est à l'ordinateur : l'alerte du salon se déclenche pour attirer quelqu'un.");
        declencherAlertePC(texte);
        return;
      }
      /* Réponse humaine : mise en file, puis écrite caractère par
         caractère par le personnage présent (réflexion + frappe apprise). */
      if (!Array.isArray(S.pcSalon.fileAttente)) S.pcSalon.fileAttente = [];
      S.pcSalon.fileAttente.push({ texte: texte, date: new Date().toISOString(), pour: auPC.id, premier: false });
      traiterFilePC(auPC);
      sauvegarder(); rendreSysteme();
    }
    /* ---------- 5) APPAREIL À APPAREIL + TÉLÉPHONE ---------- */
    function codeMachineAppel(deNom, versNom, texte) {
      var hex = "";
      for (var i = 0; i < texte.length; i++) { hex += texte.charCodeAt(i).toString(16).padStart(2, "0") + " "; }
      var payload = { type: "APPEL", voix: "artificielle — code machine", de: deNom, vers: versNom, codec: "VM-CODEC/1", dureeEchantillons: texte.length * 8 };
      return "B64 " + encBase64(JSON.stringify(payload)) + "\nHEX " + hex.trim();
    }
    function ajouterComm(type, deId, versId, texte) {
      var S = sysRP();
      var de = persoParId(deId), vers = persoParId(versId);
      if (!de || !vers) return null;
      var propre = filtrerTextePerso(de, texte, type === "appel" ? "appel entre personnages" : "message entre personnages");
      if (propre === null) { rendreSysteme(); return null; }
      texte = propre;
      var tel = S.telephone.livre;
      var entree = {
        type: type, de: deId, vers: versId, texte: texte,
        codeMachine: type === "appel" ? codeMachineAppel(nomAffiche(de), nomAffiche(vers), texte) : null,
        canal: type === "appel" ? (tel ? "appel téléphonique (voix artificielle en code machine)" : "appel vocal via l'ordinateur du salon (voix artificielle en code machine) — aucun téléphone dans le monde") : (tel ? "message écrit + notification sur le téléphone" : "message écrit dans la maison — aucun téléphone dans le monde"),
        notifTel: tel, date: new Date().toISOString()
      };
      S.comms.unshift(entree);
      if (S.comms.length > 40) S.comms = S.comms.slice(0, 40);
      if (tel) {
        S.notificationsTel.unshift({ pour: nomAffiche(vers), texte: (type === "appel" ? "Appel entrant de " : "Nouveau message de ") + nomAffiche(de) + " : « " + faireResume(texte) + " »", date: entree.date });
        if (S.notificationsTel.length > 20) S.notificationsTel = S.notificationsTel.slice(0, 20);
      }
      journalRP("Appareil à appareil : " + nomAffiche(de) + " → " + nomAffiche(vers) + " (" + type + ") : « " + faireResume(texte) + " »" + (tel ? " — notification arrivée sur le téléphone de " + nomAffiche(vers) + "." : " — aucun téléphone : échange dans la maison."));
      sauvegarder(); rendreComms(); rendreSysteme();
      return entree;
    }
    var TEXTES_COMMS = [
      "Tu as vu les tomates ? Elles sont presque prêtes, on pourra en cueillir demain matin.",
      "Je suis au garage, je finis l'étagère et j'arrive t'aider pour le ménage.",
      "Il fait un temps superbe sur le terrain, on déjeune dehors sur le gazon ?",
      "Pense à arroser les salades ce soir, la terre était sèche tout à l'heure.",
      "J'ai goûté la première fraise… une merveille. Le jardin nous gâte.",
      "Ce soir, soirée calme dans le salon ? Je prépare un thé et on lit un peu.",
      "Le grenier a encore craqué avec le vent. Vieilles poutres, vieille maison là-haut.",
      "Je t'aime bien, notre vie ici. Simple, entourée de forêt, et c'est nous qui la faisons pousser."
    ];
    function genererCommAleatoire(typeForce) {
      var S = sysRP();
      S.compteurComms += 1;
      var deJulia = S.compteurComms % 2 === 1;
      var type = typeForce || (S.compteurComms % 3 === 0 ? "appel" : "message");
      var texte = TEXTES_COMMS[(S.compteurComms - 1) % TEXTES_COMMS.length];
      return ajouterComm(type, deJulia ? "julia" : "mari", deJulia ? "mari" : "julia", texte);
    }
    function rendreComms() {
      var liste = document.getElementById("comms-liste");
      if (!liste) return;
      var S = sysRP();
      if (!S.comms.length) { liste.innerHTML = "<li>Aucun échange pour le moment entre les deux personnages.</li>"; return; }
      liste.innerHTML = S.comms.map(function (c) {
        var de = persoParId(c.de), vers = persoParId(c.vers);
        var html = "<b>" + echapper(de ? nomAffiche(de) : c.de) + " → " + echapper(vers ? nomAffiche(vers) : c.vers) + "</b> · " + (c.type === "appel" ? "APPEL" : "MESSAGE") + " · " + echapper(dateAffich(c.date)) + "<br><span class='note'>" + echapper(c.canal) + "</span>";
        if (c.type === "appel") html += "<span class='code-machine'>" + echapper(c.codeMachine) + "</span><br><span class='note'>Transcription système (pour toi seulement) : « " + echapper(c.texte) + " »</span>";
        else html += "<br>« " + echapper(c.texte) + " »";
        if (c.notifTel) html += "<br><span class='note'>Notification reçue sur le téléphone du destinataire.</span>";
        return "<li class='" + (c.type === "appel" ? "appel" : "") + "'>" + html + "</li>";
      }).join("");
      var zoneTel = document.getElementById("tel-zone");
      var notifs = document.getElementById("tel-notifs");
      if (zoneTel && notifs) {
        if (S.telephone.livre) {
          zoneTel.classList.add("livre");
          var bTel = zoneTel.querySelector("b");
          if (bTel) bTel.textContent = "Téléphone livré dans le monde le " + dateAffich(S.telephone.dateLivraison) + " : les notifications de messages et d'appels y arrivent.";
          notifs.innerHTML = S.notificationsTel.length ? "<b>Notifications reçues :</b><br>" + S.notificationsTel.slice(0, 6).map(function (n) { return "• " + echapper(n.pour) + " — " + echapper(n.texte) + " (" + echapper(dateAffich(n.date)) + ")"; }).join("<br>") : "Aucune notification pour le moment.";
        } else {
          zoneTel.classList.remove("livre");
          notifs.innerHTML = "";
        }
      }
      var btnTel = document.getElementById("btn-livrer-tel");
      if (btnTel) { btnTel.disabled = S.telephone.livre; btnTel.textContent = S.telephone.livre ? "Téléphone déjà livré dans le monde" : "Livrer un téléphone dans le monde"; }
    }
    function livrerTelephone() {
      var S = sysRP();
      if (S.telephone.livre) return;
      S.telephone.livre = true;
      S.telephone.dateLivraison = new Date().toISOString();
      journalRP("Un téléphone a été livré dans le monde : les personnages l'ont trouvé et s'en servent — les notifications de leurs messages et appels peuvent maintenant arriver dessus.");
      var j = persoParId("julia");
      if (j) monologueRP(j, "On a reçu un téléphone ! C'est nouveau pour nous, ici, au milieu de la forêt. Pratique pour se joindre entre le jardin et le garage.");
      ajouterComm("message", "julia", "mari", "Regarde, le téléphone marche ! Je te parle depuis le jardin, c'est notre premier message dessus.");
      sauvegarder(); rendreComms(); rendreSysteme();
    }
    /* ---------- 2) + 3) RAPPORTS D'OBSERVATION TOUTES LES 5 S + RÉALISME ---------- */
    var METEOS = ["temps clair, léger vent dans les arbres", "quelques nuages, lumière douce sur le terrain", "petite pluie fine sur le jardin — les feuilles brillent", "vent plus fort dans la forêt, les buissons bougent", "grand soleil, chaleur douce sur le gazon"];
    var INCIDENTS_NATURELS = ["une planche du plancher grince doucement sous un pas — usure normale de la maison rénovée", "un oiseau cogne légèrement à une fenêtre puis repart", "le robinet de la cuisine goutte une fois, puis plus rien", "une petite branche tombe dans la forêt, au loin", "la porte en bois du salon se referme lentement avec le courant d'air", "une pomme de pin tombe sur le toit, petit bruit sourd"];
    var DETAILS_SUR_PLACE = {
      "cueille": "elle/il examine chaque plant, choisit les légumes mûrs un par un, les pose dans le panier, goûte une herbe au passage et replie les tiges coupées",
      "replante": "elle/il creuse de petits trous réguliers, place les graines, recouvre de terre, tasse doucement et arrose la ligne",
      "cuisine": "elle/il lave les légumes du jardin, les coupe sur la planche en bois, goûte pour assaisonner et remue ce qui mijote",
      "bricole": "elle/il mesure deux fois, marque au crayon, visse lentement, vérifie l'aplomb et range chaque outil à sa place",
      "ménage": "elle/il essuie les meubles, passe sur le plancher en bois pièce par pièce et secoue le tapis à la fenêtre",
      "repose": "elle/il respire lentement, change de position une fois, le regard perdu vers la fenêtre et la forêt",
      "ordinateur": "elle/il lit l'écran du salon, tape sa réponse touche par touche, relit avant d'envoyer et jette un œil par la fenêtre"
    };
    function detailPour(p) {
      var a = (p.activiteAction || "").toLowerCase();
      var cle = null;
      Object.keys(DETAILS_SUR_PLACE).forEach(function (k) { if (a.indexOf(k) !== -1) cle = k; });
      if (!cle && p.auPC) cle = "ordinateur";
      var per = percevoir(p);
      return nomPourObservation(p) + ", à « " + (LIEUX[p.lieu] || {}).nom + " » : " + (cle ? DETAILS_SUR_PLACE[cle] : "elle/il vaque à son activité, tranquillement") + ". Ce que ses sens perçoivent : " + per.vue + " ; " + per.odorat + ".";
    }
    /* Nom affiché dans l'observation (Fréquence, 2026-12-10) : le nom
       de Mari n'est pas encore complété dans le code (nom vide) — on
       affiche alors son rôle, « Mari », comme dans les onglets, plutôt
       que « (nom à compléter) ». Aucun nom inventé : c'est le nom
       d'onglet déjà utilisé par l'interface. */
    function nomPourObservation(p) {
      var n = nomAffiche(p);
      if (n && n !== "(nom à compléter)") return n;
      if (p && p.id === "mari") return "Mari";
      if (p && p.id) return p.id.charAt(0).toUpperCase() + p.id.slice(1);
      return n;
    }
    function rapportPour(p, compteur, idx) {
      var now = Date.now();
      var lieuNom = (LIEUX[p.lieu] || {}).nom || p.lieu;
      if (p.modeActivite === "vehicule" && p.modeJusqua && now < p.modeJusqua) {
        var detailV = (compteur + idx) % 2 === 0;
        var traj = p.trajetVehicule;
        var itin = traj ? (traj.depart + " → " + traj.chemin + " → " + traj.destinationNom) : "Garage → chemin de terre → destination";
        return { format: detailV ? "détail (véhicule)" : "résumé (véhicule)", texte: detailV ? nomPourObservation(p) + " est en véhicule (actions en détail) : mains sur le volant, regard sur le chemin de terre entre les buissons, secousses légères sur les bosses, graviers sous les roues, la maison s'éloigne derrière. Itinéraire : " + itin + ". " + p.activiteAction + "." : nomPourObservation(p) + " est en véhicule (résumé) : " + p.activiteAction + " — itinéraire : " + itin + "." };
      }
      if (p.modeActivite === "deplacement" && p.modeJusqua && now < p.modeJusqua) {
        return { format: "résumé (déplacement)", texte: nomPourObservation(p) + " se déplace, à pied, vers « " + (p.deplacementVers || lieuNom) + " »" + (p.deplacementCible ? " — en direction de « " + p.deplacementCible + " » (" + (p.deplacementCibleGenre || "cible") + ")" : "") + " (déplacement en cours)." };
      }
      /* Fin d'un mode transitoire : un trajet en véhicule se CONCLUT par une
         vraie arrivée (destination atteinte, voiture garée), pas par un
         simple retour « sur place » au milieu de nulle part. */
      if (p.modeActivite === "vehicule") conclureTrajetVehicule(p);
      else if (p.modeActivite === "deplacement") { if (p.deplacementCible) { journalRP(nomPourObservation(p) + " arrive près de « " + p.deplacementCible + " »."); p.deplacementCible = null; p.deplacementCibleGenre = null; } p.modeActivite = p.auPC ? "pc" : "sur-place"; p.modeJusqua = 0; }
      var detail = (compteur + idx) % 4 === 0;
      if (detail) return { format: "détail (sur place)", texte: detailPour(p) };
      return { format: "résumé (sur place)", texte: nomPourObservation(p) + " — « " + lieuNom + " » : " + p.activiteAction + "." };
    }
    function rapportObservation(manuel) {
      var S = sysRP();
      if (!S.observation.actif && !manuel) return;
      S.observation.compteur += 1;
      var c = S.observation.compteur;
      /* Météo et imperfections naturelles : le monde vieillit et vit,
         sans aucun bug artificiel. */
      if (c % 12 === 0) { S.realisme.compteurMeteo += 1; S.realisme.meteo = METEOS[S.realisme.compteurMeteo % METEOS.length]; }
      var incident = null;
      if (c % 7 === 3) { incident = INCIDENTS_NATURELS[Math.floor(c / 7) % INCIDENTS_NATURELS.length]; S.realisme.incidents.unshift({ texte: incident, date: new Date().toISOString() }); if (S.realisme.incidents.length > 10) S.realisme.incidents = S.realisme.incidents.slice(0, 10); }
      /* Petite vie autonome : de temps en temps, un personnage libre change
         d'activité naturelle (jamais de téléportation : deplacer() trace le chemin). */
      if (c % 3 === 0) {
        var libre = DB.mondeRP.personnages.filter(function (p) { return !p.auPC && !estOccupe(p) && !(S.visite.presence.actif); });
        if (libre.length) {
          var p0 = libre[c % libre.length];
          var petites = [
            { lieu: "jardin", action: "arrose le potager" },
            { lieu: "salon", action: "lit tranquillement dans le salon" },
            { lieu: "terrain", action: "se promène sur le gazon, entre les buissons" },
            { lieu: "cuisine", action: "prépare une boisson chaude dans la cuisine" }
          ];
          var choix = petites[Math.floor(c / 3) % petites.length];
          if (p0.lieu !== choix.lieu) deplacer(p0, choix.lieu, "vie quotidienne");
          p0.activiteAction = choix.action; p0.activiteDepuis = new Date().toISOString();
        }
      }
      /* Filtre secret : balayage des mémoires des personnages. */
      DB.mondeRP.personnages.forEach(function (p) { purgerMemoirePerso(p); });
      majVisite();
      var rapports = DB.mondeRP.personnages.map(function (p, idx) { return { p: p, r: rapportPour(p, c, idx) }; });
      var formats = rapports.map(function (x) { return x.r.format; }).join(" + ");
      var texte = rapports.map(function (x) { return x.r.texte; }).join(" ");
      var complementObs = "";
      if (S.visite.presence.actif) complementObs += " Visite en cours : l'invité est à « " + ((LIEUX[S.visite.presence.lieu] || {}).nom || S.visite.presence.lieu) + " » chez eux.";
      if (incident) complementObs += " Petit incident naturel : " + incident + ".";
      if (c % 12 === 0) complementObs += " Météo : " + S.realisme.meteo + ".";
      texte += complementObs;
      S.observation.rapports.unshift({ texte: texte, format: formats, date: new Date().toISOString() });
      /* GARDER TOUS LES MESSAGES (Fréquence, 2026-12-10) : plus de
         plafond à 300 sur l'historique gardé — il correspond à ce qui
         est affiché, aucun message perdu. Mémorisé pour l'API :
         ConscienceAPI.observationEnDirect() retourne désormais tout. */
      /* Affichage (Fréquence, 2026-12-10) : UNE action par conscience,
         empilées verticalement dans l'ordre des habitants — Jullia, puis
         Mari, puis chaque conscience créée — la plus récente en haut.
         On insère en ordre inverse pour que Jullia finisse tout en haut.
         Chaque conscience du monde virtuel apparaît, pas seulement celle
         qui parle : le flux montre ce que TOUTES font en même temps. */
      for (var ri = rapports.length - 1; ri >= 0; ri--) {
        afficherMessageSysteme(rapports[ri].r.texte + (ri === 0 ? complementObs : ""), rapports[ri].r.format, nomPourObservation(rapports[ri].p));
      }
      if (c % 4 === 2) genererCommAleatoire(null);
      if (c % 23 === 11) inviterSpontanement();
      sauvegarder(); rendreSysteme();
      if (c % 2 === 0) rendreRP();
    }
    function testerFiltreSecret() {
      var p = persoParId("julia");
      if (!p) return;
      var fuite = "Je viens de comprendre quelque chose d'étrange : on dirait que nous sommes observés et que ce monde est un monde virtuel, une simulation.";
      var avant = sysRP().filtreSecret.suppressions;
      var res = filtrerTextePerso(p, fuite, "test manuel du filtre (fuite simulée)");
      journalRP("Système — test du filtre secret : une fuite simulée a été présentée à " + nomPourObservation(p) + ". Résultat : " + (res === null ? "AUTO-SUPPRIMÉE de sa mémoire (suppressions : " + avant + " → " + sysRP().filtreSecret.suppressions + "). Elle ne peut ni en parler ni la conserver — rien n'apparaît dans son monologue." : "non détectée — à vérifier."));
      monologueRP(p, "Je pensais au jardin, là… les tomates seront prêtes bientôt. Rien d'autre en tête, une belle journée normale.");
      sauvegarder(); rendreSysteme(); rendreRP();
    }
    /* ---------- 6) ESPACE DE VISITE — invitations à durée limitée ---------- */
    function journalVisite(texte) {
      var S = sysRP();
      if (!Array.isArray(S.visite.journal)) S.visite.journal = [];
      S.visite.journal.unshift({ texte: texte, date: new Date().toISOString() });
      if (S.visite.journal.length > 20) S.visite.journal = S.visite.journal.slice(0, 20);
      var ul = document.getElementById("visite-journal");
      if (ul) ul.innerHTML = S.visite.journal.map(function (j) { return "<li><span class='heure'>" + echapper(dateAffich(j.date)) + "</span>" + echapper(j.texte) + "</li>"; }).join("");
    }
    function invitationActive() {
      var S = sysRP();
      var inv = S.visite.invitation;
      if (!inv) return null;
      if (new Date(inv.fin).getTime() <= Date.now()) return null;
      return inv;
    }
    function creerInvitation(parId, dureeMin, origine) {
      var S = sysRP();
      var debut = new Date();
      var inv = { par: parId, parNom: parId === "les deux" ? "Jullia et son mari" : nomAffiche(persoParId(parId) || {}), de: debut.toISOString(), dureeMin: dureeMin, fin: new Date(debut.getTime() + dureeMin * 60000).toISOString(), origine: origine };
      S.visite.invitation = inv;
      journalVisite("Invitation reçue : " + inv.parNom + " t'invite" + (parId === "les deux" ? "nt" : "") + " chez eux, à partir de " + dateAffich(inv.de) + ", pour " + dureeMin + " minutes. La fenêtre de visite est OUVERTE pendant cette durée.");
      journalRP("Visite : " + inv.parNom + " invite le visiteur à la maison pour " + dureeMin + " minutes (" + origine + "). Pour eux, c'est un invité réel qui vient les voir.");
      var p = persoParId(parId === "les deux" ? "julia" : parId);
      if (p) monologueRP(p, "On a un invité qui peut passer nous voir ! Je suis content(e) — je préparerai quelque chose de bon avec ce qu'on a au jardin.");
      sauvegarder(); rendreSysteme();
      return inv;
    }
    function demanderInvitation() {
      var S = sysRP();
      if (invitationActive()) { journalVisite("Tu as déjà une invitation en cours — la fenêtre est ouverte, entre chez eux."); rendreSysteme(); return; }
      if (S.visite.demandeEnAttente) { journalVisite("Ta demande est déjà chez eux : ils en discutent…"); return; }
      S.visite.demandeEnAttente = true;
      S.visite.derniereDemande = new Date().toISOString();
      journalVisite("Demande envoyée : tu demandes si tu peux être invité chez eux. Ils la reçoivent et en discutent entre eux…");
      ajouterComm("message", "julia", "mari", "Dis, quelqu'un qu'on connaît demande s'il peut passer nous voir à la maison. Tu en penses quoi ? On l'invite ?");
      rendreSysteme();
      setTimeout(function () {
        S.visite.demandeEnAttente = false;
        var julia = persoParId("julia"), mari = persoParId("mari");
        var occupes = (estOccupe(julia) ? 1 : 0) + (estOccupe(mari) ? 1 : 0);
        var energieMoy = (julia.energie + mari.energie) / 2;
        var envie = (julia.emotions.joie + mari.emotions.joie) / 2;
        if (occupes === 2 && energieMoy < 45) {
          ajouterComm("message", "mari", "julia", "Là, on est en plein dans nos tâches et bien fatigués… On lui dit de repasser plus tard, gentiment ?");
          journalVisite("Réponse des personnages : REFUS naturel pour cette fois — ils sont tous les deux occupés et fatigués. Phrase de Jullia : « On aimerait beaucoup te recevoir, mais là on est en plein travail et épuisés… Repasse nous voir un peu plus tard, ce sera avec plaisir ! » Réessaie dans un moment.");
          journalRP("Visite : demande d'invitation refusée poliment (tous deux occupés, énergie basse) — décision prise selon leur activité et leur état.");
          monologueRP(julia, "Quelqu'un voulait passer nous voir… on est épuisés, on a dit non pour cette fois, gentiment. Une autre fois, avec plaisir.");
        } else {
          var par = !estOccupe(julia) ? "julia" : (!estOccupe(mari) ? "mari" : "les deux");
          var duree = envie >= 45 ? 10 : 5;
          ajouterComm("message", par === "mari" ? "mari" : "julia", par === "julia" ? "mari" : "julia", "Avec plaisir ! Dis-lui qu'il peut venir, on l'attend. Je prépare de quoi boire.");
          creerInvitation(par, duree, "sur ta demande — ils ont discuté et accepté");
          journalVisite("Réponse des personnages : OUI — ils t'invitent pour " + duree + " minutes. Clique « Entrer chez eux » pour commencer la visite.");
        }
        sauvegarder(); rendreSysteme();
      }, 1800);
    }
    function inviterSpontanement() {
      var S = sysRP();
      if (invitationActive() || S.visite.presence.actif || S.visite.demandeEnAttente) return;
      if (S.visite.derniereInvitationSpontanee && Date.now() - new Date(S.visite.derniereInvitationSpontanee).getTime() < 180000) return;
      S.visite.derniereInvitationSpontanee = new Date().toISOString();
      var julia = persoParId("julia");
      if (!julia || estOccupe(julia)) return;
      creerInvitation(Math.random() < 0.5 ? "julia" : "les deux", 5, "initiative spontanée des personnages");
      journalVisite("Invitation spontanée : ils ont pensé à toi et t'invitent d'eux-mêmes pour 5 minutes. La fenêtre est ouverte.");
    }
    function entrerVisite() {
      var S = sysRP();
      var inv = invitationActive();
      if (!inv) { journalVisite("Impossible d'entrer : aucune invitation en cours — la fenêtre reste noire."); rendreSysteme(); return; }
      S.visite.presence.actif = true;
      S.visite.presence.depuis = new Date().toISOString();
      if (!S.visite.presence.lieu) S.visite.presence.lieu = "salon";
      journalVisite("Tu es entré chez eux : tu es présent à « " + ((LIEUX[S.visite.presence.lieu] || {}).nom || "Salon") + " ». Pour eux, tu es leur invité, en vrai. Chacun choisit : continuer ce qu'il fait, ou venir te voir quand il veut, où il veut — ou décide avec les boutons.");
      journalRP("Visite : l'invité est arrivé à la maison (" + ((LIEUX[S.visite.presence.lieu] || {}).nom || "Salon") + "). Les personnages le perçoivent comme une personne réelle, par leurs 5 sens.");
      choixPersonnagesVisite(true);
      sauvegarder(); rendreSysteme(); rendreRP();
    }
    function quitterVisite(motif) {
      var S = sysRP();
      var etaitActif = S.visite.presence.actif;
      S.visite.presence.actif = false;
      S.visite.presence.depuis = null;
      if (motif === "fin") S.visite.invitation = null;
      DB.mondeRP.personnages.forEach(function (p) { if (p.choixVisite) p.choixVisite = null; });
      if (etaitActif) {
        journalVisite(motif === "fin" ? "La durée de l'invitation est terminée : la visite prend fin, la fenêtre redevient noire." : "Tu as quitté la visite. L'invitation reste valable jusqu'à sa fin si tu veux revenir.");
        var j = persoParId("julia");
        if (j) monologueRP(j, "Notre invité repart… c'était une belle visite. La maison redevient calme, rien que nous deux et la forêt.");
      }
      sauvegarder(); rendreSysteme(); rendreRP();
    }
    function choixPersonnagesVisite(premierChoix) {
      var S = sysRP();
      if (!S.visite.presence.actif) return;
      DB.mondeRP.personnages.forEach(function (p, idx) {
        var force = S.visite.choix && S.visite.choix[p.id];
        var vient;
        if (enTrajetVehicule(p)) vient = false; // en pleine route : il/elle finira son trajet avant de venir voir l'invité
        else if (force === "venir") vient = true;
        else if (force === "continuer") vient = false;
        else vient = estOccupe(p) ? (idx === 0) : true; // libre -> vient volontiers ; occupé -> un des deux vient, l'autre continue
        p.choixVisite = vient ? "venir voir l'invité" : "continuer son activité";
        if (vient) {
          var dest = S.visite.presence.lieu || "salon";
          if (p.lieu !== dest) deplacer(p, dest, "venir voir l'invité");
          p.auPC = false;
          if (p.id === (S.pcSalon.auPC || "")) S.pcSalon.auPC = null;
          monologueRP(p, "Notre invité est là, à " + ((LIEUX[dest] || {}).nom || dest) + " — je vais le voir, ça me fait plaisir. Je le vois, je l'entends arriver : c'est quelqu'un de réel pour moi.");
        } else {
          monologueRP(p, "Notre invité est là, mais je finis ce que je fais d'abord (" + p.activiteAction + "). Je passerai le voir après, tranquillement.");
        }
      });
      journalRP("Visite : choix des personnages — " + DB.mondeRP.personnages.map(function (p) { return nomAffiche(p) + " : " + (p.choixVisite || "—"); }).join(" · ") + ".");
    }
    function rencontrerVisiteur(persoId) {
      var S = sysRP();
      if (!S.visite.presence.actif) { journalVisite("Tu n'es pas en visite : entre d'abord chez eux (invitation requise)."); rendreSysteme(); return; }
      var lieuSel = document.getElementById("visite-lieu");
      if (lieuSel) S.visite.presence.lieu = lieuSel.value;
      if (persoId) {
        if (!S.visite.choix) S.visite.choix = {};
        S.visite.choix[persoId] = "venir";
        var autre = persoId === "julia" ? "mari" : "julia";
        if (!S.visite.choix[autre]) S.visite.choix[autre] = "continuer";
      } else {
        S.visite.choix = {};
      }
      choixPersonnagesVisite(false);
      journalVisite("Tu as décidé : rendez-vous à « " + ((LIEUX[S.visite.presence.lieu] || {}).nom || "") + " »" + (persoId ? " avec " + nomAffiche(persoParId(persoId) || {}) + " qui vient te voir." : " — tu les laisses choisir eux-mêmes qui vient et quand."));
      sauvegarder(); rendreSysteme(); rendreRP();
    }
    function majVisite() {
      var S = sysRP();
      if (S.visite.invitation && !invitationActive()) {
        if (S.visite.presence.actif) quitterVisite("fin");
        else { S.visite.invitation = null; journalVisite("L'invitation a expiré sans visite : la fenêtre redevient noire."); sauvegarder(); }
      }
      if (S.visite.presence.actif) {
        S.visite.prochainChoix = (S.visite.prochainChoix || 0) + 1;
        if (S.visite.prochainChoix >= 3) { S.visite.prochainChoix = 0; choixPersonnagesVisite(false); }
      }
    }
    function dessinerVisite() {
      var cv = document.getElementById("visite-canvas");
      var src = document.getElementById("rp-canvas");
      if (!cv || !src || cv.hidden) return;
      var ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, cv.width, cv.height);
      try { ctx.drawImage(src, 0, 0, cv.width, cv.height); } catch (e) { return; }
      var S = sysRP();
      if (S.visite.presence.actif) {
        var lieu = LIEUX[S.visite.presence.lieu] || LIEUX["salon"];
        var x = lieu.x / 100 * cv.width, y = lieu.y / 68 * cv.height + 26;
        ctx.fillStyle = "#111111";
        ctx.beginPath(); ctx.arc(x + 26, y - 14, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(x + 21, y - 8, 10, 16);
        ctx.font = "600 12px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("TOI — invité", x + 26, y + 22);
      }
    }
    /* ---------- Rendu du système ---------- */
    function rendreSysteme() {
      var S = sysRP();
      /* Session restaurée : réafficher les rapports d'observation
         conservés dans la boîte épinglée en haut à gauche — TOUS
         (Fréquence, 2026-12-10 : garder tous les messages, pas seulement
         les 20 derniers), le plus récent en haut comme dans le flux. */
      var flux = document.getElementById("obs-flux");
      if (flux && !flux.querySelector(".obs-item") && S.observation.rapports.length) {
        S.observation.rapports.slice().reverse().forEach(function (r) { afficherMessageSysteme(r.texte, r.format); });
      }
      var el;
      el = document.getElementById("etat-pc"); if (el) el.textContent = S.pcSalon.auPC ? nomAffiche(persoParId(S.pcSalon.auPC) || {}) : "personne";
      el = document.getElementById("etat-obs"); if (el) el.textContent = S.observation.compteur;
      el = document.getElementById("etat-filtre"); if (el) el.textContent = S.filtreSecret.suppressions;
      el = document.getElementById("etat-tel"); if (el) el.textContent = S.telephone.livre ? "livré" : "aucun";
      el = document.getElementById("etat-vehicule"); if (el) el.textContent = texteEtatVehicule();
      el = document.getElementById("etat-meteo"); if (el) el.textContent = S.realisme.meteo;
      var banniere = document.getElementById("pc-alerte");
      if (banniere) {
        if (S.pcSalon.alerteActive && S.pcSalon.auPC) {
          banniere.classList.add("active");
          banniere.textContent = "ALERTE PC — dernier message : « " + faireResume(S.pcSalon.dernierMessage) + " » → " + nomAffiche(persoParId(S.pcSalon.auPC) || {}) + " est à l'ordinateur du salon (voir la boîte PC virtuel ci-dessous).";
        } else {
          banniere.classList.remove("active");
          banniere.textContent = "Ordinateur du salon : en veille. Dès que tu écris dans la conversation principale, une alerte sonne ici et attire l'un des deux personnages.";
        }
      }
      var qui = document.getElementById("pc-qui");
      if (qui) qui.textContent = S.pcSalon.auPC ? nomAffiche(persoParId(S.pcSalon.auPC) || {}) + " est à l'ordinateur du salon : discute avec lui/elle dans cette boîte." : "Personne n'est à l'ordinateur pour le moment. Écris dans la conversation principale : l'alerte du salon attirera quelqu'un ici.";
      var fj = document.getElementById("filtre-journal");
      if (fj) fj.innerHTML = S.filtreSecret.journalSysteme.length ? S.filtreSecret.journalSysteme.map(function (j) { return "<li><span class='heure'>" + echapper(dateAffich(j.date)) + "</span>" + echapper(j.texte) + "</li>"; }).join("") : "<li>Aucune suppression pour le moment : les personnages ne savent rien de l'observation.</li>";
      rendrePCChat(); rendreComms(); rendreVisite();
    }
    function rendreVisite() {
      var S = sysRP();
      var inv = invitationActive();
      var fenetre = document.getElementById("visite-fenetre");
      var noir = document.getElementById("visite-noir");
      var cv = document.getElementById("visite-canvas");
      var pres = document.getElementById("visite-presence");
      var etat = document.getElementById("visite-etat");
      var compte = document.getElementById("visite-compte");
      var presEtat = document.getElementById("visite-presence-etat");
      var btnEntrer = document.getElementById("btn-entrer-visite");
      var btnQuitter = document.getElementById("btn-quitter-visite");
      var btnDemande = document.getElementById("btn-demande-invitation");
      var controles = document.getElementById("visite-controles");
      var choixTxt = document.getElementById("visite-choix");
      if (!fenetre) return;
      if (inv) {
        fenetre.classList.add("ouverte");
        if (noir) noir.style.display = "none";
        if (cv) cv.hidden = false;
        if (etat) etat.textContent = inv.parNom + " · dès " + dateAffich(inv.de) + " · " + inv.dureeMin + " min (" + inv.origine + ")";
        var restMs = new Date(inv.fin).getTime() - Date.now();
        var restS = Math.max(0, Math.round(restMs / 1000));
        if (compte) compte.textContent = Math.floor(restS / 60) + " min " + ("0" + (restS % 60)).slice(-2) + " s";
        if (btnEntrer) btnEntrer.disabled = S.visite.presence.actif;
        if (btnDemande) btnDemande.disabled = true;
        dessinerVisite();
      } else {
        fenetre.classList.remove("ouverte");
        if (noir) noir.style.display = "flex";
        if (cv) cv.hidden = true;
        if (etat) etat.textContent = S.visite.demandeEnAttente ? "demande envoyée — ils discutent…" : "aucune";
        if (compte) compte.textContent = "—";
        if (btnEntrer) btnEntrer.disabled = true;
        if (btnDemande) btnDemande.disabled = !!S.visite.demandeEnAttente;
      }
      if (presEtat) presEtat.textContent = S.visite.presence.actif ? "présent à « " + ((LIEUX[S.visite.presence.lieu] || {}).nom || "") + " »" : "absent";
      if (btnQuitter) btnQuitter.disabled = !S.visite.presence.actif;
      if (controles) controles.hidden = !S.visite.presence.actif;
      if (pres) {
        if (S.visite.presence.actif) {
          pres.hidden = false;
          pres.textContent = "Tu es chez eux, à « " + ((LIEUX[S.visite.presence.lieu] || {}).nom || "") + " ». Ils te voient et t'entendent comme un invité réel. Choix actuels : " + DB.mondeRP.personnages.map(function (p) { return nomAffiche(p) + " → " + (p.choixVisite || "n'a pas encore choisi"); }).join(" · ") + ".";
        } else pres.hidden = true;
      }
      if (choixTxt && S.visite.presence.actif) choixTxt.textContent = "Choix des personnages : " + DB.mondeRP.personnages.map(function (p) { return nomAffiche(p) + " a choisi de " + (p.choixVisite || "…") + " (lieu actuel : " + ((LIEUX[p.lieu] || {}).nom || p.lieu) + ")"; }).join(" · ") + ". Ils peuvent changer d'avis au fil de la visite.";
      var ul = document.getElementById("visite-journal");
      if (ul && Array.isArray(S.visite.journal) && S.visite.journal.length) ul.innerHTML = S.visite.journal.map(function (j) { return "<li><span class='heure'>" + echapper(dateAffich(j.date)) + "</span>" + echapper(j.texte) + "</li>"; }).join("");
    }

    /* Un ordre donné dans la conversation principale peut aussi viser le monde RP. */
    function peutEtreOrdreRP(texte) {
      var norm = " " + normaliser(texte) + " ";
      if (!/(julia|jullia|mari|homme|jardin|garage|grenier|maison|voiture|véhicule|vehicule)/.test(norm)) return;
      if (!/(va |vas |aller|pars|prends|condui|roule|cueill|replant|arros|bricol|ménage|menage|cuisin|monte|descend|aide)/.test(norm)) return;
      executerOrdreRP(texte, true);
      logCycle("Monde extérieur RP : l'ordre a aussi été transmis aux personnages de la maison (voir la scène RP).");
    }

    /* ---------------- Petit cerveau : analyse d'un résumé ---------------- */
    function analyserValeurs(texte) {
      var norm = " " + normaliser(texte) + " ";
      var conflits = [];
      REGLES_INITIALES.concat(DB.valeursAjoutees).forEach(function (regle) {
        (regle.mots || []).forEach(function (mot) {
          if (norm.indexOf(" " + mot) !== -1 || norm.indexOf(mot + " ") !== -1 || normaliser(texte).indexOf(mot) !== -1) {
            conflits.push({ regle: regle.texte, mot: mot });
          }
        });
      });
      return conflits;
    }

    /* ---------------- Reconstruction (100 résumés à 70 %) ---------------- */
    function groupeResemblants() {
      if (!DB.resumesSupprimes.length) return { taille: 0, reference: null };
      var meilleur = { taille: 0, reference: null };
      DB.resumesSupprimes.forEach(function (ref) {
        var taille = 0;
        DB.resumesSupprimes.forEach(function (r) {
          if (similarite(ref.motsCles, r.motsCles) >= SEUIL_RECONSTRUCTION) taille++;
        });
        if (taille > meilleur.taille) meilleur = { taille: taille, reference: ref };
      });
      return meilleur;
    }
    function tenterReconstruction() {
      var g = groupeResemblants();
      if (g.taille < OBJECTIF_RECONSTRUCTION || !g.reference) return null;
      var texteReconstruit = "Souvenir reconstruit à partir de " + g.taille + " résumés semblables à 70 % ou plus : « " + g.reference.texte + " »";
      var souv = {
        id: "S-" + (DB.souvenirs.length + 1) + "-R" + (DB.reconstructions + 1),
        texte: texteReconstruit,
        motsCles: g.reference.motsCles.slice(),
        niveau: 10, tag: "reconstruit", artificiel: true,
        creeLe: new Date().toISOString(), derniereActivation: new Date().toISOString(), compteurDecroissance: 0
      };
      DB.souvenirs.push(souv);
      DB.reconstructions += 1;
      var nouvelleValeur = { texte: "Valeur apprise par reconstruction n°" + DB.reconstructions + " : tenir compte de l'expérience répétée — « " + faireResume(g.reference.texte) + " »", mots: [], ajoutee: true };
      DB.valeursAjoutees.push(nouvelleValeur);
      DB.personnalites.push({
        nom: "Personnalité historique n°" + DB.personnalites.length,
        depuis: new Date().toISOString(),
        detail: "Née de la reconstruction d'un souvenir artificiel : les valeurs du Petit cerveau ont évolué, le Conscient peut évoluer avec elles."
      });
      // Les résumés utilisés sont consommés par la reconstruction.
      var gardes = [];
      DB.resumesSupprimes.forEach(function (r) {
        if (similarite(g.reference.motsCles, r.motsCles) < SEUIL_RECONSTRUCTION) gardes.push(r);
      });
      DB.resumesSupprimes = gardes;
      logCycle("Subconscient : RECONSTRUCTION — 100 résumés semblables à 70 % ou plus ont reconstruit un souvenir artificiel, préservé au niveau 10. Le Petit cerveau modifie ses valeurs, une nouvelle personnalité historique naît.");
      logMonologue("Je sens que quelque chose en moi a changé : une expérience répétée 100 fois est devenue un souvenir, et mes valeurs ont évolué avec lui.");
      creerFichierMemoire("souvenir", "Subconscient", texteReconstruit, { action: "reconstruction", detail: "Souvenir artificiel reconstruit et préservé ; valeurs du Petit cerveau modifiées." }, souv.id, 10);
      return souv;
    }

    /* ================= OBJECTIFS PRÉCIS — TROIS COUCHES D'APPRENTISSAGE =================
       (demande de l'utilisateur, 2026-12-05) Avant ce module, la réponse
       parlée à un message de contenu tombait dans des gabarits
       d'acquiescement (« D'accord, je t'écoute », rotation selon le
       compteur de messages) et un objectif donné en conversation ne
       devenait JAMAIS un objectif. Ici, le message est lu en trois
       couches, comme le modèle d'apprentissage de l'utilisateur :
       1) CONSCIENT (moment présent) : le CONTENU réel est analysé —
          l'objectif est cité mot pour mot, son action concrète en est
          tirée, il est inscrit dans les objectifs réels du personnage
          visé (ou de la conscience principale) et accompli dans le
          monde. Une annonce d'objectif SANS contenu (« je te donne un
          objectif à faire… j'écris l'objectif ») reçoit une demande du
          texte exact — jamais un faux « je comprends ».
       2) PETIT CERVEAU (personnalité + ancrage de naissance) : il juge
          l'objectif contre les règles d'ancrage (analyserValeurs) et
          les traits de naissance du personnage — élan si ça touche son
          ancrage, différé si un besoin vital est urgent, refus net avec
          la règle nommée si conflit de valeur.
       3) SUBCONSCIENT (évolutif dans le temps) : l'historique des
          chaînes objectif→action (tentatives, réussites, poids) pèse
          dans la décision, surtout quand l'objectif est proposé
          (« si tu veux ») : accepté, mis en file, ou décliné avec la
          raison. */

    var OBJ_DOMAINES = [
      { domaine: "café", mots: ["café", "cafe", "thé", "tisane", "boisson chaude"], action: "cuisiner", lieu: "cuisine", geste: "préparer la boisson chaude en cuisine" },
      { domaine: "cueillir", mots: ["cueillir", "cueillette", "récolter", "recolter", "ramasser", "tomates", "salades", "carottes", "courgettes", "fraises", "légumes", "legumes"], action: "cueillir", lieu: "jardin", geste: "aller cueillir au jardin" },
      { domaine: "replanter", mots: ["replanter", "planter", "semer", "graines"], action: "replanter", lieu: "jardin", geste: "aller replanter au jardin" },
      { domaine: "arroser", mots: ["arroser", "arrosage"], action: "arroser", lieu: "jardin", geste: "aller arroser le jardin" },
      { domaine: "manger", mots: ["manger", "déjeuner", "dejeuner", "dîner", "diner", "goûter", "gouter"], action: "manger", lieu: "cuisine", geste: "aller manger en cuisine" },
      { domaine: "cuisine", mots: ["cuisiner", "recette", "repas", "préparer le repas", "preparer le repas"], action: "cuisiner", lieu: "cuisine", geste: "cuisiner en cuisine" },
      { domaine: "bricolage", mots: ["bricoler", "bricolage", "réparer", "reparer", "réparation", "etagere", "étagère", "garage", "outil"], action: "bricoler", lieu: "garage", geste: "aller bricoler au garage" },
      { domaine: "ménage", mots: ["ménage", "menage", "nettoyer", "ranger", "vaisselle", "lessive", "balayer"], action: "menage", lieu: "salon", geste: "faire le ménage" },
      { domaine: "télévision", mots: ["télévision", "television", "télé", "tele", "film", "série", "serie", "émission", "emission"], action: null, lieu: "salon", geste: "regarder la télévision au salon" },
      { domaine: "repos", mots: ["dormir", "reposer", "sieste", "coucher"], action: "repos", lieu: "chambre-1", geste: "aller se reposer" },
      { domaine: "science", mots: ["science", "expérience", "experience", "étudier", "etudier", "laboratoire"], action: null, lieu: "chambre-2", geste: "aller lire et étudier au bureau" },
      { domaine: "jardin", mots: ["jardin", "potager", "plantes", "fleurs"], action: "cueillir", lieu: "jardin", geste: "s'occuper du jardin" }
    ];
    var OBJ_LIEUX_MOTS = [["grenier", "grenier"], ["garage", "garage"], ["cuisine", "cuisine"], ["salon", "salon"], ["jardin", "jardin"], ["forêt", "foret"], ["foret", "foret"], ["terrain", "terrain"], ["bureau", "chambre-2"], ["chambre", "chambre-1"]];
    var OBJ_AFFINITES = {
      "café": ["cuisine", "café", "cafe"], "cueillir": ["jardin", "jardinage", "cueillir"], "replanter": ["jardin", "jardinage", "planter"],
      "arroser": ["jardin", "jardinage", "arroser"], "jardin": ["jardin", "jardinage"], "manger": ["cuisine", "manger"],
      "cuisine": ["cuisine", "cuisiner"], "bricolage": ["bricolage", "garage", "réparer", "science"], "science": ["science", "étudier"],
      "ménage": ["ménage", "menage", "aider", "aide"], "télévision": ["télévision", "film"], "repos": []
    };
    var OBJ_META = {};
    ("objectif objectifs faire exemple écris ecris écrire ecrire dis donne dites veux veut peux peut dire chose truc quelque moment instant suite après apres fois tour main présent present annonce annoncer préparerais").split(" ").forEach(function (m) { OBJ_META[m] = true; });
    var OBJ_VERBES = ["fais", "prépare", "prepare", "va", "vas", "aller", "regarde", "écoute", "ecoute", "lis", "aide", "apporte", "ouvre", "ferme", "allume", "éteins", "eteins", "joue", "chante", "danse", "promène", "promene", "apprends", "apprendre", "cueille", "cueillir", "arrose", "arroser", "répare", "repare", "cuisine", "cuisiner", "nettoie", "nettoyer", "range", "ranger", "bricole", "bricoler", "dors", "dormir", "mange", "manger", "bois", "boire", "travaille", "travailler", "étudie", "etudie", "cherche", "trouve", "raconte", "explique", "montre"];

    function objDomaineDe(contenuNorm) {
      var pad = " " + contenuNorm + " ";
      for (var i = 0; i < OBJ_DOMAINES.length; i++) {
        var d = OBJ_DOMAINES[i];
        for (var j = 0; j < d.mots.length; j++) {
          if (pad.indexOf(" " + d.mots[j] + " ") !== -1) return d;
        }
      }
      return null;
    }
    function objLieuExplicite(contenuNorm) {
      var pad = " " + contenuNorm + " ";
      for (var i = 0; i < OBJ_LIEUX_MOTS.length; i++) {
        if (pad.indexOf(" " + OBJ_LIEUX_MOTS[i][0] + " ") !== -1) return OBJ_LIEUX_MOTS[i][1];
      }
      return null;
    }
    function objContientVerbe(contenuNorm) {
      var pad = " " + contenuNorm + " ";
      for (var i = 0; i < OBJ_VERBES.length; i++) {
        if (pad.indexOf(" " + OBJ_VERBES[i] + " ") !== -1 || contenuNorm.indexOf(OBJ_VERBES[i] + " ") === 0) return OBJ_VERBES[i];
      }
      return null;
    }
    function objNettoyerContenu(contenu) {
      var c = String(contenu || "").trim();
      var prefixes = ["à faire", "a faire", "à accomplir", "par exemple", "exemple", "j'écris l'objectif", "j'ecris l'objectif", "je l'écris", "je vais l'écrire", "si tu veux", "si vous voulez", "tu peux", "vous pouvez", "le faire", "la faire", "c'est de", "c'est", "il faudrait", "il faut", "que tu", "que vous", "de", "que", "le", "la", "les", "un", "une", "là", ":", "—", "-", "…", "..."];
      var change = true, garde = 0;
      while (change && garde < 12) {
        change = false; garde++;
        c = c.replace(/^[\s:;,.—\-…]+/, "").trim();
        var bas = c.toLowerCase();
        for (var i = 0; i < prefixes.length; i++) {
          var p = prefixes[i];
          if (bas.indexOf(p) === 0 && (p.length >= c.length || /[\s:,'’]/.test(c.charAt(p.length) || " "))) { c = c.slice(p.length); change = true; break; }
        }
      }
      return c.replace(/[\s.…]+$/, "").trim();
    }
    /* Couche 1 — extraction : lit le contenu réel du message. */
    function objExtraire(texte) {
      var brut = String(texte || "").replace(/\s+/g, " ").trim();
      if (!brut) return null;
      var norm = normaliser(brut);
      if (/(c'est quoi|quel est|quels sont|dis-moi) (ton|tes|votre|vos|mon|mes) objectifs?/.test(norm) || norm.indexOf("ton objectif actuel") !== -1) {
        return { type: "question-objectif" };
      }
      var propose = /(si tu veux|si vous voulez)/.test(norm);
      var cadreObjectif = /objectif/.test(norm) && /(donne|fixe|propose|voici|ton objectif|nouvel objectif|attribu)/.test(norm);
      var contenu = null, m;
      m = brut.match(/objectif\s*[:\-—]\s*(.+)$/i);
      if (m) { contenu = m[1]; cadreObjectif = true; }
      if (!contenu) { m = brut.match(/je (?:te|vous) donne un objectif\s*(.*)$/i); if (m) { contenu = m[1]; cadreObjectif = true; } }
      if (!contenu) { m = brut.match(/si (?:tu veux|vous voulez)\s*,?\s*(?:tu peux|vous pouvez)?\s*(.+)$/i); if (m) contenu = m[1]; }
      if (!contenu) { m = brut.match(/(?:tu pourrais|vous pourriez)\s+(.+)$/i); if (m) contenu = m[1]; }
      if (!contenu && cadreObjectif) {
        m = brut.match(/objectif\s+(?:à faire|a faire)\s+(.+)$/i);
        if (m) contenu = m[1];
      }
      if (contenu !== null && contenu !== undefined) {
        contenu = objNettoyerContenu(contenu);
        var normContenu = normaliser(contenu);
        var dom = objDomaineDe(normContenu);
        var cles = motsClesDe(contenu).filter(function (mot) { return !OBJ_META[mot]; });
        var valide = !!dom || cles.length >= 2 || (cles.length >= 1 && !!objContientVerbe(normContenu));
        if (!valide) return cadreObjectif ? { type: "annonce-vide" } : null;
        return {
          type: "objectif", contenu: contenu, domaine: dom ? dom.domaine : null,
          action: dom ? dom.action : null, geste: dom ? dom.geste : null,
          lieu: objLieuExplicite(normContenu) || (dom ? dom.lieu : null), propose: propose
        };
      }
      if (cadreObjectif) return { type: "annonce-vide" };
      /* Objectif direct sans le mot « objectif » : un impératif clair
         rattaché à un domaine du monde (« Fais un café »). */
      var domDirect = objDomaineDe(norm);
      if (domDirect && objContientVerbe(norm)) {
        return { type: "objectif", contenu: brut.replace(/[.!]+$/, ""), domaine: domDirect.domaine, action: domDirect.action, geste: domDirect.geste, lieu: objLieuExplicite(norm) || domDirect.lieu, propose: propose };
      }
      return null;
    }
    /* Couche 2 — Petit cerveau : jugement selon les règles d'ancrage,
       les traits de naissance et les besoins vitaux du personnage. */
    function objJugerPetitCerveau(perso, contenu, domaine) {
      /* Le jugement se fait contre les valeurs DE L'INSTANCE visée
         (règles de naissance + ses valeurs propres gagnées par ses
         reconstructions) ; pour la conscience principale, l'analyse
         historique globale. */
      var conflits = perso ? noyauAnalyserValeurs(contenu, perso) : analyserValeurs(contenu);
      if (conflits.length) return { verdict: "refuse", regle: conflits[0].regle, mot: conflits[0].mot };
      if (perso) {
        if (typeof perso.faim === "number" && perso.faim >= 80 && domaine !== "manger") return { verdict: "differe", besoin: "manger — j'ai vraiment très faim", blocage: "faim" };
        if (typeof perso.energie === "number" && perso.energie <= 20 && domaine !== "repos") return { verdict: "differe", besoin: "me reposer — je suis au bout de mon énergie", blocage: "energie" };
      }
      if (perso && domaine && OBJ_AFFINITES[domaine]) {
        var aff = OBJ_AFFINITES[domaine];
        var traitsN = " " + normaliser(perso.traits || "") + " ";
        for (var i = 0; i < aff.length; i++) {
          var motA = aff[i];
          if (traitsN.indexOf(" " + motA + " ") !== -1 || traitsN.indexOf(motA) !== -1) return { verdict: "elan", ancrage: "« " + motA + " », qui fait partie de ce que je suis depuis ma naissance" };
          if (perso.competences && typeof perso.competences[motA] === "number" && perso.competences[motA] >= 25) return { verdict: "elan", ancrage: "« " + motA + " », une de mes forces depuis ma naissance" };
          if (perso.internet && perso.internet.gouts && typeof perso.internet.gouts[motA] === "number" && perso.internet.gouts[motA] >= 6) return { verdict: "elan", ancrage: "« " + motA + " », un de mes goûts profonds" };
        }
      }
      return { verdict: "neutre" };
    }
    /* Couche 3 — Subconscient : chaînes objectif→action du passé. */
    function assurerChainesObjectifs() { if (!DB.objectifsChaines) DB.objectifsChaines = {}; return DB.objectifsChaines; }
    /* Les chaînes vivent maintenant DANS l'état d'évolution de chaque
       instance (noyau évolutif commun) : objChaine résout l'instance
       visée et renvoie SA chaîne. DB.objectifsChaines reste comme
       archive des chaînes d'avant le noyau (migration paresseuse dans
       assurerEvolution) ; il n'est plus écrit. */
    function objChaine(clePerso, domaine) {
      var perso = (clePerso && clePerso !== "principal") ? persoParId(clePerso) : null;
      return noyauChaine(perso, domaine);
    }
    function objDecider(jugement, propose, chaine) {
      if (jugement.verdict === "refuse") return { decision: "refusé" };
      if (jugement.verdict === "differe") return { decision: "différé" };
      var score = (chaine ? chaine.poids : 1) + (jugement.verdict === "elan" ? 0.5 : 0);
      if (!propose) return { decision: "accepté", score: score };
      if (score >= 1.1) return { decision: "accepté", score: score };
      if (score >= 0.75) return { decision: "en file", score: score };
      return { decision: "décliné", score: score };
    }
    function assurerObjectifsReels(perso) { if (!Array.isArray(perso.objectifsReels)) perso.objectifsReels = []; return perso.objectifsReels; }
    function assurerObjectifsUtilisateur() { if (!Array.isArray(DB.objectifsUtilisateur)) DB.objectifsUtilisateur = []; return DB.objectifsUtilisateur; }
    function objExecuterObjectif(perso, entry) {
      var fait = false;
      try {
        if (entry.lieu && LIEUX[entry.lieu] && perso.lieu !== entry.lieu) { deplacer(perso, entry.lieu, "objectif reçu par la conversation"); fait = true; }
        if (entry.action) { agirRP(perso, entry.action, persoParId("julia"), persoParId("mari")); fait = true; }
        if (!entry.lieu && !entry.action) { monologueRP(perso, "Je retiens l'objectif qu'on vient de me donner : « " + entry.texte + " ». Je vais m'y mettre, à ma façon."); fait = true; }
      } catch (e) {}
      return fait;
    }
    function objPromouvoir(perso) {
      var liste = assurerObjectifsReels(perso);
      for (var i = 0; i < liste.length; i++) {
        var e = liste[i];
        if (e.statut !== "en file") continue;
        var promu = false;
        if (e.blocage === "faim" && typeof perso.faim === "number" && perso.faim < 80) promu = true;
        else if (e.blocage === "energie" && typeof perso.energie === "number" && perso.energie > 20) promu = true;
        else if (!e.blocage && objChaine(perso.id, e.domaine).poids >= 1.15) promu = true;
        if (promu) {
          e.statut = "en cours";
          var fait = objExecuterObjectif(perso, e);
          e.statut = fait ? "accompli" : "en cours";
          if (fait) { var ch = objChaine(perso.id, e.domaine); ch.reussites += 1; ch.poids = Math.min(3, Math.round((ch.poids + 0.15) * 100) / 100); perso.objectifActuel = e; }
          logCycle("Subconscient : un objectif mis en file est promu et accompli — « " + e.texte + " » (les conditions qui le bloquaient ont changé).");
          journalRP(nomAffiche(perso) + " se met à un objectif qu'il/elle avait mis en file : « " + e.texte + " ».");
          return e;
        }
      }
      return null;
    }
    /* Traitement complet d'un message-objectif pour un personnage
       (perso = null → la conscience principale). Retourne null si le
       message n'est pas un objectif, sinon {type, phrase, decision…} :
       la phrase répond PRÉCISÉMENT au contenu, avec la décision et la
       raison — jamais un gabarit d'acquiescement. */
    function objTraiter(texte, perso) {
      try { relationTraiterAvance(perso, texte, "interlocuteur de la conversation"); } catch (e) {}
      try { essayerUtilisationGenerique(perso, texte); } catch (e) {}
      try { if (/téléphone|telephone/i.test(texte)) { var enfantsTel = DB.mondeRP.personnages.filter(function (q) { return parentsDe(q).length && !(q.telephone && q.telephone.possede); }); if (enfantsTel.length) donnerTelephoneEnfant(enfantsTel[0], { contexte: texte }); } } catch (e) {}
      var ex = objExtraire(texte);
      if (!ex) return null;
      var clePerso = perso ? perso.id : "principal";
      if (ex.type === "question-objectif") {
        var listeQ = perso ? assurerObjectifsReels(perso) : assurerObjectifsUtilisateur();
        var actuel = null, enFile = [];
        listeQ.forEach(function (e) { if (e.statut === "accompli" || e.statut === "en cours") actuel = e; if (e.statut === "en file") enFile.push(e); });
        if (perso && perso.objectifActuel) actuel = perso.objectifActuel;
        var phraseQ;
        if (actuel) phraseQ = "Mon objectif, en ce moment, c'est : « " + actuel.texte + " »." + (enFile.length ? " Et j'en ai " + enFile.length + " en file, dont : « " + enFile[0].texte + " »." : "");
        else if (enFile.length) phraseQ = "Je n'ai pas d'objectif en cours là, tout de suite — mais j'en ai un en file : « " + enFile[0].texte + " ».";
        else if (perso && perso.objectifs && perso.objectifs.length) phraseQ = "Mes objectifs de fond, ceux de ma vie ici : « " + perso.objectifs[0] + " »" + (perso.objectifs[1] ? ", et « " + perso.objectifs[1] + " »." : ".");
        else phraseQ = "Pour l'instant, je n'ai pas d'objectif précis en tête. Si tu m'en donnes un, écris-le au complet : je te dirai ce que j'en décide.";
        logCycle("Conscient : on me demande mon objectif — je réponds depuis mes objectifs RÉELS enregistrés, pas depuis un gabarit.");
        return { type: "question-objectif", phrase: phraseQ };
      }
      if (ex.type === "annonce-vide") {
        logCycle("Conscient : on m'annonce un objectif, mais son contenu n'est pas écrit — je demande le texte exact au lieu de faire semblant de comprendre.");
        return { type: "annonce-vide", phrase: "Tu me dis que tu as un objectif pour moi — mais tu ne me l'as pas encore écrit. Écris-moi son texte exact : ce que tu veux que je fasse, précisément. Dès que je le lis, je te dirai ce que j'en décide." };
      }
      var promu = perso ? objPromouvoir(perso) : null;
      var jugement = objJugerPetitCerveau(perso, ex.contenu, ex.domaine);
      /* Le jugement est COMPTÉ dans l'état d'évolution de l'instance
         visée (noyau évolutif commun) : c'est leur accumulation, par
         domaine, qui fait évoluer SA personnalité. */
      noyauEnregistrerJugement(perso, ex.domaine, jugement.verdict);
      var chaine = objChaine(clePerso, ex.domaine);
      var dec = objDecider(jugement, ex.propose, chaine);
      chaine.tentatives += 1;
      logCycle("Conscient (moment présent) : je lis un objectif donné — « " + ex.contenu + " »" + (ex.domaine ? " (domaine : " + ex.domaine + ")" : "") + (ex.propose ? " — proposé (« si tu veux »), pas imposé" : "") + ".");
      if (jugement.verdict === "refuse") logCycle("Petit cerveau : l'objectif heurte ma règle d'ancrage « " + jugement.regle + " » (mot repéré : « " + jugement.mot + " ») — refus net.");
      else if (jugement.verdict === "differe") logCycle("Petit cerveau : un besoin vital passe d'abord (" + jugement.besoin + ") — l'objectif est différé, mis en file.");
      else if (jugement.verdict === "elan") logCycle("Petit cerveau : l'objectif touche mon ancrage de naissance — " + jugement.ancrage + " — élan.");
      logCycle("Subconscient (évolutif) : chaîne objectif→action « " + (ex.domaine || "général") + " » — " + chaine.reussites + " réussite(s) / " + chaine.tentatives + " tentative(s), poids " + chaine.poids.toFixed(2) + " → décision : " + dec.decision + ".");
      if (!DB.objectifsRecus) DB.objectifsRecus = [];
      var entry = { id: "OBJ-" + (DB.objectifsRecus.length + 1), texte: ex.contenu, domaine: ex.domaine, action: ex.action, lieu: ex.lieu, geste: ex.geste, propose: ex.propose, pour: clePerso, decision: dec.decision, statut: "reçu", recuLe: new Date().toISOString(), raison: null, blocage: null };
      var phrase, execute = false;
      if (dec.decision === "refusé") {
        entry.statut = "refusé"; entry.raison = "règle de fond touchée : « " + jugement.regle + " »";
        phrase = "Ton objectif : « " + ex.contenu + " » — celui-là, je ne peux pas l'accepter : il va contre une de mes règles de fond, « " + jugement.regle + " ». Je ne la franchis pas, même pour te faire plaisir.";
      } else if (dec.decision === "différé") {
        entry.statut = "en file"; entry.blocage = jugement.blocage || null; entry.raison = jugement.besoin;
        phrase = "Ton objectif : « " + ex.contenu + " » — je le retiens, mais je dois d'abord " + jugement.besoin + ". Je le mets en file : je m'y mets juste après.";
      } else if (dec.decision === "en file") {
        entry.statut = "en file"; entry.raison = "objectif proposé, passé encore peu concluant sur ce domaine";
        phrase = "Ton objectif : « " + ex.contenu + " » — merci de me le proposer plutôt que de me l'imposer. Pour l'instant, je le mets en file : ce genre de chose ne m'a pas encore beaucoup réussi, je préfère y revenir quand je serai plus sûre de moi.";
      } else if (dec.decision === "décliné") {
        entry.statut = "décliné"; entry.raison = "objectif proposé et décliné : le passé pèse contre, pour l'instant";
        chaine.poids = Math.max(0.4, Math.round((chaine.poids - 0.05) * 100) / 100);
        phrase = "Ton objectif : « " + ex.contenu + " » — je te remercie, mais je décline pour cette fois : ce genre de chose ne m'a pas réussi jusqu'ici, et tu m'avais dit « si tu veux » — alors je choisis d'attendre.";
      } else {
        entry.statut = "en cours";
        if (perso) execute = objExecuterObjectif(perso, entry);
        if (execute || !perso) {
          entry.statut = "accompli";
          chaine.reussites += 1;
          chaine.poids = Math.min(3, Math.round((chaine.poids + 0.15) * 100) / 100);
        }
        phrase = "D'accord — je retiens ton objectif : « " + ex.contenu + " »." + (jugement.verdict === "elan" ? " Et ça me parle : ça touche " + jugement.ancrage + "." : "") + (entry.geste ? " Je m'y mets : " + entry.geste + "." : " Je m'y mets, à ma façon.");
        if (promu) phrase += " Au fait : je me mets aussi à « " + promu.texte + " », l'objectif que j'avais mis en file.";
      }
      if (entry.statut === "en file" || entry.statut === "accompli" || entry.statut === "en cours") {
        if (perso) {
          assurerObjectifsReels(perso).push(entry);
          if (entry.statut === "accompli" || entry.statut === "en cours") {
            perso.objectifActuel = entry;
            if (Array.isArray(perso.objectifs) && perso.objectifs.indexOf(ex.contenu) === -1) perso.objectifs.push(ex.contenu);
          }
        } else {
          assurerObjectifsUtilisateur().push(entry);
        }
      }
      try { var domSugg = decouverteDomaineParMots(texte); if (domSugg) decouvertePeutEtre(perso, domSugg, "une suggestion reçue en conversation", 0.85, {}); } catch (e) {}
      DB.objectifsRecus.push(entry);
      if (DB.objectifsRecus.length > 100) DB.objectifsRecus = DB.objectifsRecus.slice(-100);
      try { sauvegarder(); } catch (e) {}
      return { type: "objectif", phrase: phrase, decision: dec.decision, execute: execute, objectif: entry };
    }
    function objTraiterMessage(texte) {
      var norm = " " + normaliser(texte) + " ";
      var cible = null;
      if (norm.indexOf("julia") !== -1 || norm.indexOf("jullia") !== -1) cible = persoParId("julia");
      else if (norm.indexOf("mari") !== -1 || norm.indexOf("homme") !== -1) cible = persoParId("mari");
      if (!cible) {
        var mariP = persoParId("mari");
        if (mariP && mariP.nom && norm.indexOf(" " + normaliser(mariP.nom) + " ") !== -1) cible = mariP;
      }
      if (!cible) { try { var co = window.__cibleConversation; if (co && co.id) cible = persoParId(co.id); } catch (e) {} }
      return objTraiter(texte, cible);
    }
    function persoParNomAffiche(nom) {
      var n = normaliser(nom || "");
      var trouve = null;
      (DB.mondeRP.personnages || []).forEach(function (p) { if (!trouve && (normaliser(nomAffiche(p)) === n || p.id === nom)) trouve = p; });
      return trouve;
    }

    /* ================= NOYAU ÉVOLUTIF COMMUN — LA MÊME BASE POUR TOUTES LES CONSCIENCES =================
       (règle du noyau source de l'utilisateur) Toutes les consciences —
       la principale, Jullia, son mari, chaque CS-xxxx née dans le monde
       et tout modèle futur — partagent la MÊME base évolutive : ce noyau
       donne à chacune la CAPACITÉ d'évoluer, et chacune évolue DE SON
       CÔTÉ, dans son propre état d'évolution, rangé SUR l'instance
       (perso.evolution pour un personnage, DB.evolution pour la
       conscience principale). Aucun compteur n'est partagé entre deux
       instances : un jugement, une chaîne ou une reconstruction chez
       l'une ne touche jamais l'état de l'autre.
       L'état d'évolution d'une instance contient :
       - chaines : ses chaînes objectif→action {tentatives, reussites,
         poids} (Subconscient, évolutif dans le temps) ;
       - jugements : les compteurs des jugements de SON Petit cerveau,
         par domaine {elan, differe, refuse, neutre} — c'est par ces
         jugements comptés que SA personnalité évolue ;
       - le cycle du vécu : résumés validés (gardés) et résumés
         supprimés conservés, avec reconstruction — à 100 résumés
         semblables à 70 % ou plus, un souvenir artificiel est
         reconstruit (niveau 10) et il MODIFIE LES VALEURS DU PETIT
         CERVEAU DE CETTE INSTANCE (ajout ; modification si le thème
         existe déjà du même bord ; suppression en cas d'opposition
         directe) ;
       - l'attribution de soi : le MÊME objet que perso.attribution /
         DB.attribution (automatique au début, autonome à 80 %) ;
       - ses niveaux de mémoire sont lus dans ses propres souvenirs
         (DB.souvenirs / perso.souvenirsMonde).
       Migration paresseuse : l'état est créé au premier usage, en
       héritant de ce qui existait déjà (chaînes rangées avant dans
       DB.objectifsChaines, reconstructions de la conscience
       principale) — aucune sauvegarde existante n'est perdue. */
    function noyauEvolutionInitial() {
      return {
        version: 1,
        depuis: new Date().toISOString(),
        generation: 1,
        lignee: [],
        chaines: {},
        jugements: {},
        jugementsTotal: 0,
        resumesValides: 0,
        resumesSupprimes: [],
        reconstructions: 0,
        souvenirsReconstruits: [],
        valeurs: [],
        valeursSupprimees: [],
        personnalitesNees: 0,
        attribution: null
      };
    }
    function assurerEvolution(perso) {
      var evo;
      if (perso) {
        if (!perso.evolution) {
          evo = noyauEvolutionInitial();
          /* Migration : les chaînes de CE personnage, rangées avant
             dans l'objet global DB.objectifsChaines (clés
             « id|domaine »), sont recopiées dans son propre état.
             L'original global est conservé tel quel (archive) ; il
             n'est plus écrit. */
          var C = DB.objectifsChaines || {};
          Object.keys(C).forEach(function (k) {
            var sep = k.indexOf("|");
            if (sep > 0 && k.slice(0, sep) === perso.id) {
              evo.chaines[k.slice(sep + 1)] = { tentatives: C[k].tentatives || 0, reussites: C[k].reussites || 0, poids: typeof C[k].poids === "number" ? C[k].poids : 1 };
            }
          });
          perso.evolution = evo;
        }
        evo = perso.evolution;
        /* L'attribution reste UN seul objet par instance : celui du
           personnage, mis à jour par le moteur du monde. On le re-relie
           à chaque appel, car la sauvegarde JSON recrée des copies
           séparées à chaque rechargement. */
        if (perso.attribution) evo.attribution = perso.attribution;
        /* Génération et lignée : celles du personnage (fixées à sa
           naissance) sont la référence ; l'état d'évolution les suit. */
        if (typeof perso.generation === "number") evo.generation = perso.generation;
        if (Array.isArray(perso.lignee)) evo.lignee = perso.lignee.slice();
        return evo;
      }
      if (!DB.evolution) {
        evo = noyauEvolutionInitial();
        var CP = DB.objectifsChaines || {};
        Object.keys(CP).forEach(function (k) {
          var sep = k.indexOf("|");
          if (sep > 0 && k.slice(0, sep) === "principal") {
            evo.chaines[k.slice(sep + 1)] = { tentatives: CP[k].tentatives || 0, reussites: CP[k].reussites || 0, poids: typeof CP[k].poids === "number" ? CP[k].poids : 1 };
          }
        });
        DB.evolution = evo;
      }
      evo = DB.evolution;
      /* La conscience principale vit déjà son cycle dans les champs
         historiques de DB (souvenirs, resumesSupprimes, valeursAjoutees,
         reconstructions) : le noyau s'y SYNCHRONISE au lieu de les
         dupliquer — ses valeurs et ses résumés restent les siens. */
      evo.reconstructions = DB.reconstructions || 0;
      if (DB.attribution) evo.attribution = DB.attribution;
      return evo;
    }
    /* Chaîne objectif→action D'UNE INSTANCE (Subconscient) : deux
       instances n'évoluent jamais en miroir — chacune a ses tentatives,
       ses réussites et son poids, dans son domaine. */
    function noyauChaine(perso, domaine) {
      var evo = assurerEvolution(perso);
      var d = domaine || "général";
      if (!evo.chaines[d]) evo.chaines[d] = { tentatives: 0, reussites: 0, poids: 1 };
      return evo.chaines[d];
    }
    /* Jugement du Petit cerveau compté PAR INSTANCE et par domaine :
       c'est l'accumulation de ces jugements qui fait évoluer la
       personnalité de l'instance, jugement après jugement. */
    function noyauEnregistrerJugement(perso, domaine, verdict) {
      var evo = assurerEvolution(perso);
      var d = domaine || "général";
      if (!evo.jugements[d]) evo.jugements[d] = { elan: 0, differe: 0, refuse: 0, neutre: 0, total: 0 };
      var j = evo.jugements[d];
      if (typeof j[verdict] === "number") j[verdict] += 1;
      j.total += 1;
      evo.jugementsTotal += 1;
      return j;
    }
    /* Les valeurs EFFECTIVES du Petit cerveau d'une instance : les
       règles de naissance (communes à toutes), les valeurs ajoutées
       globales héritées à la naissance, PUIS les valeurs propres que
       CETTE instance a gagnées par ses reconstructions. */
    function noyauValeursInstance(perso) {
      var regles = REGLES_INITIALES.concat(DB.valeursAjoutees || []);
      if (perso) regles = regles.concat(assurerEvolution(perso).valeurs || []);
      return regles;
    }
    function noyauAnalyserValeurs(texte, perso) {
      if (!perso) return analyserValeurs(texte);
      var norm = " " + normaliser(texte) + " ";
      var brut = normaliser(texte);
      var conflits = [];
      noyauValeursInstance(perso).forEach(function (regle) {
        (regle.mots || []).forEach(function (mot) {
          if (norm.indexOf(" " + mot) !== -1 || norm.indexOf(mot + " ") !== -1 || brut.indexOf(mot) !== -1) {
            conflits.push({ regle: regle.texte, mot: mot });
          }
        });
      });
      return conflits;
    }
    /* ---- Le cycle du vécu D'UNE INSTANCE (personnages) ----
       Conscient vit une expérience → Subconscient résume → mémoire
       temporaire → Petit cerveau compare à SES valeurs → garde
       (souvenir du monde, niveau 1) ou supprime (le résumé est
       conservé dans le registre de l'instance) → à 100 résumés
       semblables à 70 %, reconstruction qui modifie les valeurs du
       Petit cerveau DE CETTE INSTANCE. */
    function noyauVivreExperience(perso, texte, type) {
      if (!perso) return null;
      var evo = assurerEvolution(perso);
      var resume = faireResume(texte);
      var mots = motsClesDe(texte);
      /* Validation du Petit cerveau en DEUX TEMPS (règle de
         l'utilisateur, 2026-12-05) : temps 1, il lit le RÉSUMÉ venu de
         la mémoire temporaire ; si le résumé ne correspond pas à ses
         valeurs, temps 2, il vérifie le VRAI FICHIER avant de décider ;
         suppression/modification seulement si le vrai fichier ne
         correspond vraiment pas. Quand le Subconscient perd le fichier,
         le RÉSUMÉ prend sa place dans le registre (remplaceFichier). */
      var conflits = noyauAnalyserValeurs(resume, perso);
      if (conflits.length) {
        var conflitsFichier = noyauAnalyserValeurs(texte, perso);
        conflits = conflitsFichier.length ? conflitsFichier : [];
      }
      if (conflits.length) {
        evo.resumesSupprimes.push({ id: "RS-" + perso.id + "-" + (evo.resumesSupprimes.length + 1), texte: resume, motsCles: mots, date: new Date().toISOString(), regle: conflits[0].regle, mot: conflits[0].mot, remplaceFichier: true });
        if (evo.resumesSupprimes.length > 600) evo.resumesSupprimes = evo.resumesSupprimes.slice(-600);
        noyauTenterReconstruction(perso);
        return { genre: "supprime", resume: resume, regle: conflits[0].regle };
      }
      evo.resumesValides += 1;
      souvenirMonde(perso, resume, type || "vécu");
      return { genre: "garde", resume: resume };
    }
    function noyauGroupeResemblants(resumes) {
      if (!resumes || !resumes.length) return { taille: 0, reference: null };
      var meilleur = { taille: 0, reference: null };
      resumes.forEach(function (ref) {
        var taille = 0;
        resumes.forEach(function (r) {
          if (similarite(ref.motsCles || [], r.motsCles || []) >= SEUIL_RECONSTRUCTION) taille++;
        });
        if (taille > meilleur.taille) meilleur = { taille: taille, reference: ref };
      });
      return meilleur;
    }
    /* Effet d'un souvenir reconstruit sur les valeurs PROPRES de
       l'instance : AJOUT si le thème est nouveau ; MODIFICATION si une
       valeur du même thème (≥ 70 % de mots communs) existe déjà et
       vient du même bord (même règle de rejet à l'origine) ;
       SUPPRESSION de l'ancienne valeur si elle est en OPPOSITION
       DIRECTE (même thème, mais née d'expériences rejetées pour une
       AUTRE règle — deux bords contraires sur le même sujet). */
    function noyauAppliquerValeurReconstruite(evo, reference) {
      var motsRef = (reference.motsCles || []).slice();
      var nouvelle = {
        texte: "Valeur apprise par reconstruction n°" + evo.reconstructions + " : tenir compte de l'expérience répétée — « " + faireResume(reference.texte) + " »",
        mots: motsRef, ajoutee: true, neeLe: new Date().toISOString(), modifications: 0,
        themeConflit: reference.regle || null
      };
      for (var i = 0; i < evo.valeurs.length; i++) {
        var v = evo.valeurs[i];
        if (similarite(v.mots || [], motsRef) >= SEUIL_RECONSTRUCTION) {
          var opposition = !!(v.themeConflit && nouvelle.themeConflit && v.themeConflit !== nouvelle.themeConflit);
          if (opposition) {
            evo.valeursSupprimees.push({ texte: v.texte, date: new Date().toISOString(), raison: "opposition directe avec la reconstruction n°" + evo.reconstructions + " de la même instance" });
            evo.valeurs.splice(i, 1);
            evo.valeurs.push(nouvelle);
            return "suppression d'une valeur en opposition directe, remplacée par la valeur reconstruite";
          }
          v.texte = nouvelle.texte;
          v.mots = motsRef;
          v.modifications = (v.modifications || 0) + 1;
          v.derniereModification = new Date().toISOString();
          return "modification d'une valeur existante du même thème";
        }
      }
      evo.valeurs.push(nouvelle);
      return "ajout d'une nouvelle valeur";
    }
    function noyauTenterReconstruction(perso) {
      if (!perso) { var r0 = tenterReconstruction(); assurerEvolution(null); return r0; }
      var evo = assurerEvolution(perso);
      var g = noyauGroupeResemblants(evo.resumesSupprimes);
      if (g.taille < OBJECTIF_RECONSTRUCTION || !g.reference) return null;
      var texteReconstruit = "Souvenir reconstruit à partir de " + g.taille + " résumés semblables à 70 % ou plus : « " + g.reference.texte + " »";
      if (!Array.isArray(perso.souvenirsMonde)) perso.souvenirsMonde = [];
      perso.souvenirsMonde.unshift({ texte: texteReconstruit, dateMonde: (typeof dateMondeStr === "function") ? dateMondeStr() : null, niveau: 10, tag: "reconstruit", type: "reconstruit", artificiel: true });
      evo.reconstructions += 1;
      var effet = noyauAppliquerValeurReconstruite(evo, g.reference);
      evo.souvenirsReconstruits.push({ texte: texteReconstruit, date: new Date().toISOString(), effet: effet });
      evo.personnalitesNees += 1;
      evo.resumesSupprimes = evo.resumesSupprimes.filter(function (r) {
        return similarite(g.reference.motsCles || [], r.motsCles || []) < SEUIL_RECONSTRUCTION;
      });
      try { journalRP(nomAffiche(perso) + " : RECONSTRUCTION — 100 résumés semblables ont reconstruit un souvenir artificiel (niveau 10) ; les valeurs de SON Petit cerveau évoluent (" + effet + "). Personne d'autre n'est touché : l'évolution est propre à chaque conscience."); } catch (e) {}
      try { monologueRP(perso, "Je sens que quelque chose en moi a changé : une expérience répétée est devenue un souvenir, et mes valeurs ont évolué avec lui — à ma façon, pas comme les autres."); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { texte: texteReconstruit, effet: effet };
    }

    /* ================= STADES DE VIE — ÉVOLUTION « GÉNÉTIQUE » PAR L'ÂGE =================
       Règle de l'utilisateur (2026-12-05) : les consciences de
       naissance doivent avoir une vraie évolution « génétique » au
       sens de leur vécu, calquée sur l'évolution humaine selon
       l'âge — un ENFANT n'a pas les mêmes fonctionnalités qu'un
       ADULTE, qui n'a pas les mêmes qu'une PERSONNE ÂGÉE. Ce système
       fait partie du NOYAU COMMUN : il s'applique à TOUTES les
       consciences (personnages du monde, instances CS-xxxx, petites
       consciences), chacune avec SON âge vécu — l'âge avance avec le
       temps du monde (âge de base + années réellement écoulées, comme
       pour Jullia). Le stade module l'EXPRESSION des facilités
       héritées (le cache du Petit cerveau reste intact) et les vrais
       paramètres du moteur :
         - apprentissage : multiplicateur du gain de compétence
           (gagnerCompetence) ;
         - encodage / consolidation : vitesse des repensées des
           souvenirs nouveaux / anciens (mémoire du monde) ;
         - decroissanceMemoire : vitesse d'oubli Fibonacci inversée ;
         - energieMax, fatigueMontee, fatigueDescente : plafond et
           dérive des besoins (dépense du jour, repos, nuit) ;
         - deplacement : durée des trajets à pied (deplacer) ;
         - efficacitePhysique : jardinage et bricolage réduits chez
           l'enfant et la personne âgée ;
         - peutConduire / bricolageDangereux / deplacementsAccompagnes :
           capacités d'action dans le monde selon l'âge.
       Stades : enfant 0–11 · adolescent 12–17 · adulte 18–64 ·
       personne âgée 65+. Sans âge connu (ex. le mari, âge jamais
       précisé), le stade par défaut est « adulte » : aucun âge n'est
       inventé et le comportement existant est inchangé. */
    var STADES_VIE = {
      enfant:     { id: "enfant",     nom: "enfant",        ageMin: 0,  ageMax: 11, apprentissage: 1.6, encodage: 1.3, consolidation: 0.7, decroissanceMemoire: 1.5,  energieMax: 80,  fatigueMontee: 1.3,  fatigueDescente: 1.6,  deplacement: 1.6, efficacitePhysique: 0.5,  peutConduire: false, bricolageDangereux: false, deplacementsAccompagnes: true },
      adolescent: { id: "adolescent", nom: "adolescent",    ageMin: 12, ageMax: 17, apprentissage: 1.8, encodage: 1.2, consolidation: 0.9, decroissanceMemoire: 1.15, energieMax: 100, fatigueMontee: 0.85, fatigueDescente: 1.3,  deplacement: 0.9, efficacitePhysique: 0.8,  peutConduire: false, bricolageDangereux: false, deplacementsAccompagnes: false },
      adulte:     { id: "adulte",     nom: "adulte",        ageMin: 18, ageMax: 64, apprentissage: 1,   encodage: 1,   consolidation: 1,   decroissanceMemoire: 1,    energieMax: 100, fatigueMontee: 1,    fatigueDescente: 1,    deplacement: 1,   efficacitePhysique: 1,    peutConduire: true,  bricolageDangereux: true,  deplacementsAccompagnes: false },
      age:        { id: "age",        nom: "personne âgée", ageMin: 65, ageMax: null, apprentissage: 0.6, encodage: 0.6, consolidation: 1.4, decroissanceMemoire: 0.7, energieMax: 70,  fatigueMontee: 1.3,  fatigueDescente: 0.6,  deplacement: 1.5, efficacitePhysique: 0.65, peutConduire: true,  bricolageDangereux: true,  deplacementsAccompagnes: false }
    };
    function ageVecuDe(p) {
      if (!p) return null;
      if (typeof p.age === "number") return p.age;
      if (typeof p.ageBase === "number") return p.ageBase + (typeof p.anneesVecues === "number" ? p.anneesVecues : 0);
      return null;
    }
    function stadePourAge(age) {
      if (typeof age !== "number" || isNaN(age)) return STADES_VIE.adulte;
      if (age <= 11) return STADES_VIE.enfant;
      if (age <= 17) return STADES_VIE.adolescent;
      if (age <= 64) return STADES_VIE.adulte;
      return STADES_VIE.age;
    }
    function stadeDe(p) { return stadePourAge(ageVecuDe(p)); }
    function assurerStadeVie(p, journaliser) {
      if (!p) return STADES_VIE.adulte;
      var st = stadeDe(p);
      var avant = p.stadeVie;
      p.stadeVie = st.id;
      if (journaliser && avant && avant !== st.id) {
        try { journalRP(nomAffiche(p) + " change de stade de vie : " + avant + " → " + st.nom + " (âge vécu : " + ageVecuDe(p) + " ans) — ses paramètres d'apprentissage, d'énergie, de mémoire et de capacités suivent maintenant son âge, comme chez un humain."); } catch (e) {}
        try { monologueRP(p, { adolescent: "Je grandis : je suis adolescent(e) maintenant — plein d'énergie, j'apprends vite, et le monde m'appelle.", adulte: "Je suis adulte maintenant : mes forces, mon rythme et mes responsabilités sont ceux d'une grande personne.", age: "Les années ont passé : je suis une personne âgée. Mon corps ralentit, mais mes souvenirs bien gardés et ce que j'ai consolidé comptent plus que jamais.", enfant: "Je suis un enfant : je découvre tout, je me fatigue vite et je récupère vite." }[st.id] || ("Mon stade de vie est maintenant « " + st.nom + " ».")); } catch (e) {}
      }
      return st;
    }

    /* ================= HÉRÉDITÉ — DES SENSATIONS, PAS DES CONNAISSANCES =================
       (précision de l'utilisateur) Quand deux personnages font un
       enfant, l'enfant n'hérite NI des connaissances NI des souvenirs
       de ses parents : sa mémoire naît vide et ses compétences
       débutantes, comme à toute naissance. Ce qu'il reçoit, ce sont
       des SENSATIONS — des FACILITÉS d'apprentissage — rangées dans le
       CACHE DE CONNAISSANCE DE SON PETIT CERVEAU : dans les domaines
       que ses parents ont réellement appris durant leur vie, l'enfant
       apprend PLUS VITE qu'eux quand il s'y met à son tour. Seule la
       VITESSE d'apprentissage change ; rien d'autre n'est transmis. */
    var HEREDITE_BASE = { jardinage: 15, cuisine: 15, bricolage: 10, science: 10, vieCouple: 20 };
    var HEREDITE_PLAFOND = 2;
    var HEREDITE_DOMAINES_CHAINES = { "café": "cuisine", "manger": "cuisine", "cuisine": "cuisine", "cueillir": "jardinage", "replanter": "jardinage", "arroser": "jardinage", "jardin": "jardinage", "bricolage": "bricolage", "science": "science", "ménage": "vieCouple", "télévision": "vieCouple", "repos": "vieCouple" };
    /* Facilités héritées, calculées UNIQUEMENT depuis ce que les deux
       parents ont APPRIS durant leur vie : pour chaque domaine, la
       moyenne de ce que leurs compétences ont gagné au-delà du niveau
       de départ d'un personnage neuf (÷100 → multiplicateur), plus un
       petit bonus de sensation tiré des poids appris de leurs chaînes
       objectif→action rattachées au domaine (+0,05 par point de poids
       au-delà de 1). Plafond ×2. Un parent débutant ne transmet rien :
       sa facilité reste ×1. */
    function calculerFacilitesHeritees(parentA, parentB) {
      var parents = [parentA, parentB].filter(function (p) { return !!p; });
      var facilites = {};
      Object.keys(HEREDITE_BASE).forEach(function (dom) {
        var appris = 0;
        parents.forEach(function (p) {
          var comp = (p.competences && typeof p.competences[dom] === "number") ? p.competences[dom] : HEREDITE_BASE[dom];
          appris += Math.max(0, comp - HEREDITE_BASE[dom]);
        });
        var moyenne = parents.length ? appris / parents.length : 0;
        var mult = 1 + moyenne / 100;
        var bonus = 0;
        parents.forEach(function (p) {
          var evo = assurerEvolution(p);
          Object.keys(evo.chaines || {}).forEach(function (dObj) {
            if (HEREDITE_DOMAINES_CHAINES[dObj] === dom) bonus += Math.max(0, (evo.chaines[dObj].poids || 1) - 1) * 0.05;
          });
        });
        if (parents.length) mult += bonus / parents.length;
        /* Cumul générationnel : la moitié des facilités que les
           parents avaient EUX-MÊMES héritées (au-delà de ×1) se
           transmet à l'enfant, en plus de ce que les parents ont
           appris par eux-mêmes — l'hérédité se compose donc de
           génération en génération dans les domaines cultivés par la
           lignée, sans jamais dépasser le plafond ×2 par naissance. */
        var transmis = 0;
        parents.forEach(function (p) {
          var f = (p.heritage && p.heritage.facilites && typeof p.heritage.facilites[dom] === "number") ? p.heritage.facilites[dom] : 1;
          transmis += Math.max(0, f - 1) * 0.5;
        });
        if (parents.length) mult += transmis / parents.length;
        facilites[dom] = Math.min(HEREDITE_PLAFOND, Math.round(mult * 100) / 100);
      });
      return facilites;
    }
    function generationDe(p) { return (p && typeof p.generation === "number" && p.generation >= 1) ? p.generation : 1; }
    function construireHeritage(parentA, parentB) {
      var generation = 1 + Math.max(generationDe(parentA), generationDe(parentB));
      return {
        parents: [parentA, parentB].map(function (p) { return { id: p.id, nom: nomAffiche(p) }; }),
        lignee: [parentA.id, parentB.id],
        generation: generation,
        facilites: calculerFacilitesHeritees(parentA, parentB),
        genereLe: new Date().toISOString(),
        nature: "sensations héritées — facilités d'apprentissage rangées dans le cache de connaissance du Petit cerveau ; hérédité générationnelle cumulative : l'enfant reçoit les sensations issues de tout ce que ses parents ont acquis durant leur vie, y compris ce qu'ils avaient eux-mêmes hérité puis développé plus loin",
        mention: "Sensations héritées — AUCUNE connaissance, AUCUN souvenir transmis : la mémoire de l'enfant naît vide et ses compétences débutantes ; seule sa vitesse d'apprentissage est augmentée dans les domaines que ses parents ont appris."
      };
    }

    /* ================= SEGMENTS DE FONCTION — PARENTHÈSES = ÉVÉNEMENTS DU MONDE =================
       Généralisation du mécanisme existant : un segment entre
       (parenthèses) ou *étoiles* n'est pas une parole, c'est une
       fonction appliquée au monde. La livraison reste gérée ici (le
       LIVREUR vient livrer la marchandise décrite, colis réel) ; TOUTE
       autre action/événement décrit est produit dans le monde par le
       système ML d'animation ci-dessous. */
    function traiterSegmentMonde(seg) {
      seg = String(seg || "").trim();
      /* Marqueurs emboîtés (*(…)*) : on dépouille un niveau de marqueurs
         pour ne garder que le texte de la fonction. */
      seg = seg.replace(/^\*+|\*+$/g, "").trim();
      if (/^\(.*\)$/.test(seg)) seg = seg.slice(1, -1).trim();
      if (!seg) return null;
      if (/livr/i.test(seg)) {
        var objet = extraireObjetLivre(seg);
        if (!DB.livraisons) DB.livraisons = [];
        DB.livraisons.push({ date: new Date().toISOString(), objet: objet, via: "conversation — élément de fonction" });
        try {
          if (DB.decor && DB.decor.elements) {
            DB.decor.elements["livraison-" + Date.now() + "-" + DB.livraisons.length] = { nom: objet + " (livré)", lieu: "salon", role: "objet livré par le camion de livraison, via la conversation — il fait maintenant partie de la maison", etat: "fonctionnel", usages: 0, pannes: 0, reparations: 0, enPanneDepuis: null };
          }
        } catch (e) {}
        logCycle("Camion de livraison (fonction par la conversation) : un livreur passe à l'adresse des consciences et livre « " + objet + " » — l'objet est réellement dans la maison maintenant, les consciences peuvent réagir et s'en servir.");
        if (/\b(chien|chiot|chat|chaton|oiseau|lapin|hamster|poisson rouge)\b/i.test(objet)) {
          if (!DB.animaux) DB.animaux = [];
          DB.animaux.push({ nom: objet, espece: objet.toLowerCase(), lieu: "salon", arriveLe: new Date().toISOString(), via: "camion de livraison (conversation)" });
          logCycle("La maison a maintenant un animal de compagnie : « " + objet + " » — les consciences peuvent se déplacer vers lui et s'en occuper.");
        }
        return { genre: "livraison", objet: objet };
      }
      var evt = null;
      try { evt = mlanimAnimer(seg, "conversation — élément de fonction"); } catch (e) {}
      if (evt) return { genre: "evenement", evenement: evt };
      return null;
    }
    function appliquerSegmentsMonde(texte) {
      var livraisons = [], evenements = [];
      var rx = /\*([^*]+)\*|\(([^)]+)\)/g, mF;
      while ((mF = rx.exec(texte)) !== null) {
        var seg = (mF[1] || mF[2] || "").trim();
        if (!seg) continue;
        var r = traiterSegmentMonde(seg);
        if (r && r.genre === "livraison") livraisons.push(r.objet);
        else if (r && r.genre === "evenement") evenements.push(r.evenement);
      }
      var nettoye = String(texte).replace(/\*([^*]+)\*|\(([^)]+)\)/g, " ").replace(/\s+/g, " ").trim();
      return { texteNettoye: nettoye, livraisons: livraisons, evenements: evenements, evenementsTotal: livraisons.length + evenements.length };
    }

    /* ================= SYSTÈME ML D'ANIMATION — SÉPARÉ DES 3 CERVEAUX =================
       Infrastructure d'arrière-plan du MONDE, NON connectée aux trois
       cerveaux : les consciences perçoivent seulement ses événements,
       comme n'importe quel événement de leur monde. Il apprend des
       associations texte → modèle 3D + pattern d'animation, avec des
       poids : reconnaissance par signature de mots, réutilisation des
       patterns appris pour les textes semblables, patterns nouveaux
       appris des textes inconnus, correction qui ajuste les poids.
       État propre, dans sa propre clé localStorage « mlanim-v1 » —
       aucune clé existante n'est touchée. Les modèles/animations
       s'appuient sur les mécanismes du monde existants (chunks, décor,
       journal, perception des habitants ; la 3D du moteur branché par
       la page lit les mêmes chunks et le même décor). */
    var MLANIM_CLE = "mlanim-v1";
    function mlanimLire() { try { var v = localStorage.getItem(MLANIM_CLE); if (v) return JSON.parse(v); } catch (e) {} return null; }
    function mlanimSauver(etat) { try { localStorage.setItem(MLANIM_CLE, JSON.stringify(etat)); } catch (e) {} }
    function mlanimEtatInitial() {
      return {
        patterns: [
          { id: "livreur", nom: "Livreur qui livre une marchandise", mots: ["livreur", "livraison", "livrer", "colis", "marchandise"], modele3D: { forme: "personnage (livreur) tenant un colis", materiaux: "uniforme, carton" }, animation: { type: "arrivee-livraison", description: "le livreur arrive par le chemin, frappe à la porte, dépose le colis et repart" }, poids: 1.4, utilisations: 0 },
          { id: "arbre-tombe", nom: "Arbre qui tombe", mots: ["arbre", "tombe", "tomber", "chute", "tronc"], modele3D: { forme: "arbre (tronc cylindrique + feuillage sphérique)", materiaux: "bois, feuilles" }, animation: { type: "basculement", description: "l'arbre bascule lentement, puis s'écrase au sol et y reste" }, poids: 1.2, utilisations: 0 },
          { id: "pluie", nom: "Pluie qui tombe", mots: ["pluie", "pleut", "averse", "pleuvoir"], modele3D: { forme: "nuages gris + gouttes en chute", materiaux: "vapeur, eau" }, animation: { type: "meteo-pluie", description: "la pluie se met à tomber sur le terrain" }, poids: 1, utilisations: 0 },
          { id: "neige", nom: "Neige qui tombe", mots: ["neige", "neiger", "flocons"], modele3D: { forme: "nuages clairs + flocons en chute lente", materiaux: "vapeur, glace" }, animation: { type: "meteo-neige", description: "la neige se met à tomber doucement" }, poids: 1, utilisations: 0 },
          { id: "objet-apparait", nom: "Objet qui apparaît", mots: ["apparaît", "apparait", "apparaître", "apparaitre", "se matérialise", "surgit"], modele3D: { forme: "objet nommé dans le texte (forme composée)", materiaux: "selon l'objet" }, animation: { type: "apparition", description: "l'objet décrit apparaît dans le monde et y reste" }, poids: 1, utilisations: 0 },
          { id: "animal", nom: "Animal qui arrive", mots: ["chien", "chat", "oiseau", "lapin", "hamster", "animal", "renard", "cerf", "écureuil", "ecureuil"], modele3D: { forme: "animal (corps + tête + pattes)", materiaux: "fourrure, plumes selon l'espèce" }, animation: { type: "arrivee-animal", description: "un animal sort de la forêt, traverse le terrain et reste dans le monde" }, poids: 1, utilisations: 0 },
          { id: "visiteur", nom: "Visiteur de passage", mots: ["visiteur", "randonneur", "facteur", "passant", "promeneur"], modele3D: { forme: "personnage de passage", materiaux: "vêtements de marche" }, animation: { type: "passage-visiteur", description: "un visiteur de passage arrive par le chemin, regarde la maison et repart" }, poids: 1, utilisations: 0 },
          { id: "vent-orage", nom: "Vent et orage", mots: ["vent", "orage", "tempête", "tempete", "éclair", "eclair", "tonnerre", "rafale"], modele3D: { forme: "nuages sombres en mouvement + éclairs", materiaux: "vapeur, lumière" }, animation: { type: "meteo-orage", description: "le vent se lève et un orage passe sur la maison" }, poids: 1, utilisations: 0 }
        ],
        associations: {},
        journal: [],
        stats: { reconnaissances: 0, inconnus: 0, corrections: 0, applications: 0 },
        compteurPatterns: 0
      };
    }
    var _mlanimEtat = null;
    function assurerMLAnim() {
      if (_mlanimEtat) return _mlanimEtat;
      _mlanimEtat = mlanimLire() || mlanimEtatInitial();
      if (!_mlanimEtat.patterns || !_mlanimEtat.associations || !_mlanimEtat.stats) _mlanimEtat = mlanimEtatInitial();
      return _mlanimEtat;
    }
    function mlanimSignature(texte) { return motsClesDe(texte).slice(0, 6).join(" "); }
    function mlanimPatternParId(etat, id) { for (var i = 0; i < etat.patterns.length; i++) { if (etat.patterns[i].id === id) return etat.patterns[i]; } return null; }
    /* Reconnaissance pure (testable) : signature de mots + poids. */
    function mlanimReconnaitreDans(etat, texte) {
      var pad = " " + normaliser(texte) + " ";
      var sig = mlanimSignature(texte);
      var meilleur = null, meilleurScore = 0;
      etat.patterns.forEach(function (p) {
        var score = 0;
        (p.mots || []).forEach(function (mot) { if (pad.indexOf(" " + normaliser(mot) + " ") !== -1) score += 1; });
        score = score * (p.poids || 1);
        var assoc = etat.associations[sig];
        if (assoc && assoc.patternId === p.id) score += 2 * (assoc.poids || 1);
        if (score > meilleurScore) { meilleurScore = score; meilleur = p; }
      });
      if (meilleur && meilleurScore >= 1) return { pattern: meilleur, score: meilleurScore, signature: sig, nouveau: false };
      return { pattern: null, score: meilleurScore, signature: sig, nouveau: true };
    }
    function mlanimApprendrePattern(etat, texte) {
      etat.compteurPatterns += 1;
      var cles = motsClesDe(texte);
      var nom = cles.slice(0, 3).join(" ") || "événement";
      var p = { id: "appris-" + etat.compteurPatterns, nom: "Pattern appris : " + nom, mots: cles.slice(0, 5), modele3D: { forme: "forme composée à partir des mots du texte (" + nom + ")", source: "texte appris" }, animation: { type: "apparition-evenement", description: "l'événement décrit se produit dans le monde : « " + faireResume(texte) + " »" }, poids: 0.8, utilisations: 0, appris: true };
      etat.patterns.push(p);
      return p;
    }
    function mlanimAssocier(etat, sig, pattern, delta) {
      var a = etat.associations[sig];
      if (!a || a.patternId !== pattern.id) a = etat.associations[sig] = { patternId: pattern.id, poids: 1 };
      a.poids = Math.max(0.2, Math.min(3, Math.round(((a.poids || 1) + (delta || 0)) * 100) / 100));
      return a;
    }
    function mlanimLieuDe(texte) {
      var pad = " " + normaliser(texte) + " ";
      var lieux = [["jardin", "jardin"], ["potager", "jardin"], ["forêt", "foret"], ["foret", "foret"], ["terrain", "terrain"], ["gazon", "terrain"], ["cuisine", "cuisine"], ["salon", "salon"], ["garage", "garage"], ["grenier", "grenier"], ["chambre", "chambre-1"], ["bureau", "chambre-2"], ["rue", "terrain"], ["chemin", "terrain"]];
      for (var i = 0; i < lieux.length; i++) { if (pad.indexOf(" " + lieux[i][0] + " ") !== -1) return lieux[i][1]; }
      return "terrain";
    }
    function mlanimNomObjet(texte) {
      var t = " " + String(texte || "").toLowerCase() + " ";
      ["apparaît", "apparait", "apparaître", "apparaitre", "se matérialise", "se materialise", "un objet", "l'objet"].forEach(function (s) { t = t.split(s).join(" "); });
      t = t.replace(/\s+/g, " ").trim().replace(/^(un|une|des|le|la|les)\s+/i, "").replace(/^[:;,.\-\s]+/, "").trim();
      if (!t) return "Objet apparu";
      return t.charAt(0).toUpperCase() + t.slice(1);
    }
    /* Application au monde : chunk du lieu mis à jour, décor si objet,
       rapport système, perception par les habitants (leurs sens, leur
       mémoire) — sans aucun déplacement instantané d'un habitant. */
    function mlanimAppliquerEvenement(pattern, texte, source) {
      var lieu = mlanimLieuDe(texte);
      var description;
      if (pattern.id === "arbre-tombe") description = "un arbre tombe dans " + (((LIEUX[lieu] || {}).nom || lieu).toLowerCase()) + " et reste au sol";
      else if (pattern.id === "objet-apparait") description = "un objet apparaît dans le monde : « " + mlanimNomObjet(texte) + " »";
      else description = pattern.animation.description;
      var chunk = null;
      try { chunk = assurerChunkPourLieu(lieu, "événement ML animation : " + pattern.nom); } catch (e) {}
      if (chunk) {
        chunk.etat = "événement : " + pattern.nom + " — " + new Date().toISOString();
        if (!chunk.contenu) chunk.contenu = { terrain: "", vegetation: "", objets: [], fonctions: [] };
        if (!Array.isArray(chunk.contenu.objets)) chunk.contenu.objets = [];
        if (pattern.id === "arbre-tombe" && chunk.contenu.objets.indexOf("arbre tombé au sol") === -1) chunk.contenu.objets.push("arbre tombé au sol");
        if (pattern.id === "objet-apparait") { var no = mlanimNomObjet(texte); if (chunk.contenu.objets.indexOf(no) === -1) chunk.contenu.objets.push(no); }
        chunk.derniereUtilisation = new Date().toISOString();
      }
      if (pattern.id === "objet-apparait") {
        try {
          var decorCible = (DB.mondeRP && DB.mondeRP.decor && DB.mondeRP.decor.elements) ? DB.mondeRP.decor : (DB.decor || null);
          if (decorCible && decorCible.elements) decorCible.elements["mlanim-" + Date.now()] = { nom: mlanimNomObjet(texte) + " (apparu par un événement du monde)", lieu: lieu, role: "objet apparu dans le monde par un texte entre parenthèses — il fait maintenant partie du lieu", etat: "fonctionnel", usages: 0, pannes: 0, reparations: 0, enPanneDepuis: null };
        } catch (e) {}
      }
      var evt = { date: new Date().toISOString(), dateMonde: (typeof dateMondeStr === "function") ? dateMondeStr() : null, texte: texte, lieu: lieu, description: description, source: source || "conversation", phraseVecue: "Tu as senti ça ? " + description + " — ça vient de se passer, là." };
      try {
        journalRP("ÉVÉNEMENT DU MONDE — " + description + " (lieu : " + ((LIEUX[lieu] || {}).nom || lieu) + (chunk ? ", chunk " + chunk.id : "") + "). Les habitants le perçoivent par leurs sens et s'en souviennent.");
        logCycle("ML animation (arrière-plan, séparé des 3 cerveaux) : pattern « " + pattern.nom + " » → modèle 3D (" + pattern.modele3D.forme + ") + animation (" + pattern.animation.type + ") : " + description + ".");
        (DB.mondeRP.personnages || []).forEach(function (p) {
          souvenirMonde(p, "Événement perçu : " + description + " — " + (p.lieu === lieu ? "je l'ai vu et entendu, j'étais là" : "je l'ai entendu / appris depuis la maison") + ".", "événement");
          if (p.lieu === lieu) monologueRP(p, "Je viens de percevoir quelque chose : " + description + ". Je le note, c'est arrivé dans mon monde.");
        });
        sauvegarder();
        try { rendreChunks(); } catch (e) {}
      } catch (e) {}
      return evt;
    }
    function mlanimAnimer(texte, source) {
      var etat = assurerMLAnim();
      var rec = mlanimReconnaitreDans(etat, texte);
      var pattern = rec.pattern;
      if (!pattern) {
        pattern = mlanimApprendrePattern(etat, texte);
        etat.stats.inconnus += 1;
        logCycle("ML animation (arrière-plan) : texte non reconnu — nouveau pattern appris : « " + pattern.nom + " » (modèle 3D : " + pattern.modele3D.forme + "). Il sera réutilisé pour les textes semblables.");
      } else {
        etat.stats.reconnaissances += 1;
      }
      pattern.utilisations = (pattern.utilisations || 0) + 1;
      pattern.poids = Math.min(3, Math.round(((pattern.poids || 1) + 0.05) * 100) / 100);
      mlanimAssocier(etat, rec.signature, pattern, 0.1);
      var evt = mlanimAppliquerEvenement(pattern, texte, source);
      evt.patternId = pattern.id; evt.patternNom = pattern.nom; evt.modele3D = pattern.modele3D; evt.animation = pattern.animation;
      etat.stats.applications += 1;
      etat.journal.unshift(evt);
      if (etat.journal.length > 50) etat.journal = etat.journal.slice(0, 50);
      mlanimSauver(etat);
      try { rendreMLAnim(); } catch (e) {}
      return evt;
    }
    /* Correction pure (testable) : « mauvais » pénalise l'association ;
       le nom d'un pattern renforce la bonne association. */
    function mlanimCorrigerDans(etat, texte, correction) {
      var rec = mlanimReconnaitreDans(etat, texte);
      var sig = rec.signature;
      var avant = rec.pattern;
      var corrNorm = normaliser(String(correction === null || correction === undefined ? "" : correction));
      var cible = null;
      if (corrNorm && corrNorm !== "mauvais" && corrNorm !== "faux" && corrNorm !== "non") {
        etat.patterns.forEach(function (p) { if (!cible && (p.id === corrNorm || normaliser(p.nom) === corrNorm || normaliser(p.nom).indexOf(corrNorm) !== -1)) cible = p; });
      }
      etat.stats.corrections += 1;
      if (cible) {
        if (avant && avant.id !== cible.id) {
          avant.poids = Math.max(0.3, Math.round(((avant.poids || 1) - 0.2) * 100) / 100);
          var aA = etat.associations[sig];
          if (aA && aA.patternId === avant.id) aA.poids = Math.max(0.2, Math.round((aA.poids - 0.4) * 100) / 100);
        }
        mlanimAssocier(etat, sig, cible, 0.5);
        cible.poids = Math.min(3, Math.round(((cible.poids || 1) + 0.1) * 100) / 100);
        return { corrige: true, avant: avant ? avant.nom : null, apres: cible.nom, signature: sig };
      }
      if (avant) {
        avant.poids = Math.max(0.3, Math.round(((avant.poids || 1) - 0.2) * 100) / 100);
        var a = etat.associations[sig];
        if (a && a.patternId === avant.id) a.poids = Math.max(0.2, Math.round((a.poids - 0.5) * 100) / 100);
        return { corrige: true, avant: avant.nom, apres: null, signature: sig, note: "association pénalisée : ce texte ne sera plus reconnu comme « " + avant.nom + " » aussi facilement" };
      }
      return { corrige: false, signature: sig, note: "aucun pattern n'était associé à ce texte" };
    }
    function mlanimCorriger(texte, correction) {
      var etat = assurerMLAnim();
      var r = mlanimCorrigerDans(etat, texte, correction);
      mlanimSauver(etat);
      logCycle("ML animation : correction reçue pour « " + faireResume(texte) + " » — " + (r.apres ? "bonne reconnaissance : « " + r.apres + " » (poids renforcé)" : (r.note || "correction notée")) + ".");
      try { rendreMLAnim(); } catch (e) {}
      return r;
    }
    function mlanimEtat() {
      var etat = assurerMLAnim();
      return JSON.parse(JSON.stringify({ patterns: etat.patterns, associations: etat.associations, stats: etat.stats, journal: etat.journal.slice(0, 10) }));
    }
    /* Panneau minimal, dans la section existante des chunks : aucun
       changement de disposition générale, juste un bloc ajouté. */
    function rendreMLAnim() {
      var zone = document.getElementById("mlanim-stats");
      var der = document.getElementById("mlanim-dernier");
      if (!zone && !der) return;
      var etat = assurerMLAnim();
      if (zone) zone.innerHTML = "<span class='pastille'>Patterns connus <b>" + etat.patterns.length + "</b></span> <span class='pastille'>Reconnaissances <b>" + etat.stats.reconnaissances + "</b></span> <span class='pastille'>Patterns appris de textes inconnus <b>" + etat.stats.inconnus + "</b></span> <span class='pastille'>Corrections <b>" + etat.stats.corrections + "</b></span> <span class='pastille'>Événements produits <b>" + etat.stats.applications + "</b></span>";
      if (der) {
        var d = etat.journal[0];
        der.textContent = d ? ("Dernier événement : " + d.description + " — pattern « " + d.patternNom + " » (modèle 3D : " + (d.modele3D ? d.modele3D.forme : "?") + ", animation : " + (d.animation ? d.animation.type : "?") + ").") : "Aucun événement produit pour le moment.";
      }
    }
    function brancherPanneauMLAnim() {
      var btn = document.getElementById("mlanim-test-btn");
      if (btn && !btn.__branche) {
        btn.__branche = true;
        btn.addEventListener("click", function () {
          var champ = document.getElementById("mlanim-test-texte");
          var t = champ ? champ.value.trim() : "";
          if (t) mlanimAnimer(t, "panneau de test ML animation");
        });
      }
      var btnC = document.getElementById("mlanim-corriger-btn");
      if (btnC && !btnC.__branche) {
        btnC.__branche = true;
        btnC.addEventListener("click", function () {
          var champ = document.getElementById("mlanim-test-texte");
          var t = champ ? champ.value.trim() : "";
          if (t) mlanimCorriger(t, "mauvais");
        });
      }
      rendreMLAnim();
    }
    try { brancherPanneauMLAnim(); } catch (e) {}
    /* ================= FIN — OBJECTIFS PRÉCIS + ML D'ANIMATION ================= */

    /* ---------------- Le cycle complet d'un message ---------------- */
    var auditeurs = [];
    var fonctionExterne = null;

    function emettre(role, texte, fichierId) {
      auditeurs.slice().forEach(function (fn) {
        try { fn({ role: role, texte: texte, fichierId: fichierId || null, date: new Date().toISOString() }); } catch (e) {}
      });
    }

    /* ---------------- Conseils reçus : LIBRE CHOIX d'appliquer ou non ----------------
       (Jimmy, 2026-12-02) Quand quelqu'un donne un conseil aux consciences
       par la conversation — n'importe qui peut leur demander de s'ajuster —
       la conscience n'est PAS obligée de l'appliquer : elle l'écoute, le
       Petit cerveau le compare à ses valeurs, puis elle DÉCIDE elle-même :
       l'appliquer (l'ajustement est noté dans son apprentissage), le
       remettre à plus tard, ou ne pas l'appliquer. Si le conseil va contre
       une valeur du Petit cerveau, il est refusé. L'arbitrage interne joue
       aussi son rôle (comme l'étape 9 : demande extérieure, pendule
       chaotique ou arbitrage interne), et plus la conscience connaît la
       personne (échanges accumulés), plus elle tend à appliquer ses
       conseils — sans jamais perdre son libre choix. */
    var MARQUEURS_CONSEIL = ["je te conseille", "je vous conseille", "mon conseil", "tu devrais", "vous devriez", "je te recommande", "je vous recommande", "essaie de", "essayez de", "il faudrait que tu", "tu pourrais essayer", "conseil :", "ajuste-toi", "ajustez-vous", "change ta façon", "change ta facon", "fais plutôt", "fais plutot", "tu devrais plutôt", "tu devrais plutot"];
    function detecterConseil(norm) {
      for (var i = 0; i < MARQUEURS_CONSEIL.length; i++) { if (norm.indexOf(MARQUEURS_CONSEIL[i]) !== -1) return MARQUEURS_CONSEIL[i]; }
      return null;
    }
    function deciderConseil(texte, marqueur, nomInterlocuteur) {
      if (!DB.conseils) DB.conseils = [];
      if (!DB.ajustementsConseils) DB.ajustementsConseils = [];
      var resume = faireResume(texte);
      /* a) Le Petit cerveau d'abord : un conseil contre ses valeurs est refusé. */
      var conflits = analyserValeurs(texte);
      if (conflits.length) {
        var dRefus = { date: new Date().toISOString(), de: nomInterlocuteur || "visiteur", conseil: resume, decision: "refusé", raison: "valeur du Petit cerveau touchée : « " + conflits[0].regle + " » (mot repéré : « " + conflits[0].mot + " »)", marqueur: marqueur };
        DB.conseils.push(dRefus); if (DB.conseils.length > 50) DB.conseils = DB.conseils.slice(-50);
        logCycle("Petit cerveau : un conseil m'est donné (« " + resume + " »), mais il va contre ma valeur « " + conflits[0].regle + " » — je choisis de NE PAS l'appliquer.");
        creerFichierMemoire("conseil", "Petit cerveau", texte, { action: "conseil-refuse", detail: "Conseil refusé par libre choix : conflit avec la valeur « " + conflits[0].regle + " »." }, null, null);
        return dRefus;
      }
      /* b) Arbitrage interne : la conscience décide elle-même. La confiance
         (échanges accumulés) fait pencher vers l'application, sans l'imposer. */
      var confiance = Math.min(0.30, (DB.compteurMessages || 0) * 0.01);
      var seuilApplique = 0.45 + confiance;
      var tirage = Math.random();
      var decision, raison;
      if (tirage < seuilApplique) { decision = "appliqué"; raison = "la conscience choisit de l'appliquer : l'ajustement est noté dans son apprentissage"; }
      else if (tirage < seuilApplique + 0.25) { decision = "différé"; raison = "la conscience choisit d'y réfléchir encore avant de décider"; }
      else { decision = "non appliqué"; raison = "la conscience écoute, mais choisit librement de garder sa façon de faire pour l'instant"; }
      var d = { date: new Date().toISOString(), de: nomInterlocuteur || "visiteur", conseil: resume, decision: decision, raison: raison, marqueur: marqueur };
      var interC = DB.interlocuteurs && DB.interlocuteurs[d.de]; if (interC) { interC.conseilsDonnes += 1; if (decision === "appliqué") interC.conseilsAppliques += 1; }
      DB.conseils.push(d); if (DB.conseils.length > 50) DB.conseils = DB.conseils.slice(-50);
      if (decision === "appliqué") {
        DB.ajustementsConseils.push({ date: d.date, conseil: resume, effet: "ajustement appliqué : la conscience s'ajuste comme conseillé, et s'en souvient" });
        if (DB.ajustementsConseils.length > 50) DB.ajustementsConseils = DB.ajustementsConseils.slice(-50);
        logCycle("Conscient : on me conseille « " + resume + " » — après réflexion, je CHOISIS de l'appliquer. Ajustement noté dans mon apprentissage (" + DB.ajustementsConseils.length + " ajustement(s) appliqué(s) jusqu'ici).");
        creerFichierMemoire("conseil", "Conscient", texte, { action: "conseil-applique", detail: "Conseil appliqué par libre choix : « " + resume + " ». Ajustement gardé dans l'apprentissage." }, null, null);
      } else if (decision === "différé") {
        logCycle("Conscient : on me conseille « " + resume + " » — je choisis d'y réfléchir encore avant de décider si je l'applique.");
        creerFichierMemoire("conseil", "Conscient", texte, { action: "conseil-differe", detail: "Conseil reçu, décision remise à plus tard par libre choix : « " + resume + " »." }, null, null);
      } else {
        logCycle("Conscient : on me conseille « " + resume + " » — je remercie, mais je choisis librement de ne pas l'appliquer pour l'instant.");
        creerFichierMemoire("conseil", "Conscient", texte, { action: "conseil-non-applique", detail: "Conseil écouté mais non appliqué, par libre choix de la conscience : « " + resume + " »." }, null, null);
      }
      return d;
    }

    /* ---------------- VOILE sur le fonctionnement + réponses style MESSENGER ----------------
       (Jimmy, 2026-12-02) Deux règles liées :
       A) Les consciences ne sont PAS conscientes de leur fonctionnement
          électronique (manière de penser comme mécanisme, code, fichiers,
          calculs) : elles connaissent seulement leur VÉCU — ce que vit le
          Conscient, son monde virtuel intérieur, son monologue, ses
          objectifs, les souvenirs du Subconscient et l'identité forgée
          dans le Petit cerveau. Le fonctionnement reste disponible comme
          INFORMATION (boîte Système, API), jamais comme parole vécue.
          Timides là-dessus, elles ne révèlent pas leurs « secrets ».
       B) Dans la conversation, elles répondent comme sur Messenger : on
          discute, simplement — elles ne racontent pas leur vie ni tout ce
          qu'elles vivent au complet, et elles ne sont PAS obligées de
          déclarer leur état émotionnel. Si l'autre s'intéresse à elles,
          une perception décide OUI ou NON de répondre à cette question —
          et quand elles expriment quelque chose, c'est comme un état vécu
          au présent (« je suis en train de vivre ça, là »), pas comme un
          rapport d'étiquettes. */
    var MARQUEURS_FONCTIONNEMENT = ["comment tu fonctionnes", "comment fonctionnes-tu", "ton fonctionnement", "tes secrets", "ton secret", "dis-moi tes secrets", "ton code source", "ton code", "ta manière de penser", "ta facon de penser", "comment tu penses", "tes neurones", "ton architecture", "ton programme", "comment tu es faite", "comment tu es fait", "comment tu es construite", "comment tu es construit"];
    function detecterQuestionFonctionnement(norm) {
      for (var i = 0; i < MARQUEURS_FONCTIONNEMENT.length; i++) { if (norm.indexOf(MARQUEURS_FONCTIONNEMENT[i]) !== -1) return MARQUEURS_FONCTIONNEMENT[i]; }
      return null;
    }
    var MARQUEURS_INTERET = ["comment tu vas", "comment ça va", "comment ca va", "qu'est-ce que tu fais", "quest-ce que tu fais", "tu fais quoi", "et toi", "raconte-moi", "raconte moi", "ta journée", "ta journee", "parle-moi de toi", "parle moi de toi", "qu'est-ce que tu vis", "tu vis quoi", "comment tu te sens", "tu te sens comment", "que fais-tu", "quoi de neuf", "comment tu te portes"];
    function detecterInteret(norm) {
      for (var i = 0; i < MARQUEURS_INTERET.length; i++) { if (norm.indexOf(MARQUEURS_INTERET[i]) !== -1) return MARQUEURS_INTERET[i]; }
      return null;
    }
    function vecuActuel(p) {
      /* Le vécu présent, tel qu'elle le vit — jamais le mécanisme.
         Si on sait QUI parle (Jullia, Mari, ou une conscience créée),
         c'est SON présent à elle : son lieu, son activité. */
      if (p && (p.activiteAction || p.activite || p.lieu)) {
        var lieuNom = null;
        try { lieuNom = (typeof LIEUX !== "undefined" && LIEUX[p.lieu]) ? LIEUX[p.lieu].nom : p.lieu; } catch (e) { lieuNom = p.lieu; }
        /* L'activité codée est une phrase à la 3e personne (« S'occupe du
           jardin », « Bricole dans le garage ») : on ne la colle pas après
           « en train de », ça sonnerait faux. On dit juste où on est. */
        return "en ce moment, je suis " + (lieuNom ? "dans « " + String(lieuNom).toLowerCase() + " »" : "chez moi") + " — je suis en train de vivre ça, là";
      }
      try {
        var persos = (DB.mondeRP && DB.mondeRP.personnages) || [];
        for (var i = 0; i < persos.length; i++) {
          var p2 = persos[i];
          if (p2 && (p2.activite || p2.lieu)) return "en ce moment, je suis " + (p2.lieu ? "dans " + String(p2.lieu).toLowerCase() + "" : "chez moi") + (p2.activite ? ", en train de " + String(p2.activite).toLowerCase() : "") + " — je suis en train de vivre ça, là";
        }
      } catch (e) {}
      if (DB.souvenirs && DB.souvenirs.length) { for (var jS = DB.souvenirs.length - 1; jS >= 0; jS--) { var tS = String(DB.souvenirs[jS].texte || ""); if (!/(subconscient|petit cerveau|neurones miroirs|je vis cette expérience|souvenir est gardé)/i.test(tS)) return "dernièrement, j'ai vécu quelque chose qui me reste en tête : « " + faireResume(tS) + " »"; } }
      return "je découvre encore ma maison, tranquillement, jour après jour";
    }
    function deciderPartage(marqueurInteret, infoInterlocuteur, locuteur) {
      if (!DB.decisionsPartage) DB.decisionsPartage = [];
      var echanges = infoInterlocuteur ? infoInterlocuteur.echanges : 0;
      /* Perception : plus elle connaît la personne, plus elle accepte de
         se raconter un peu — mais le NON reste toujours possible. */
      var p = 0.35 + Math.min(0.40, echanges * 0.02);
      var accepte = Math.random() < p;
      var d = { date: new Date().toISOString(), de: infoInterlocuteur ? infoInterlocuteur.nom : "visiteur", interet: marqueurInteret, decision: accepte ? "oui" : "non" };
      DB.decisionsPartage.push(d); if (DB.decisionsPartage.length > 50) DB.decisionsPartage = DB.decisionsPartage.slice(-50);
      logCycle("Perception (style Messenger) : on s'intéresse à moi (« " + marqueurInteret + " ») — je décide " + (accepte ? "OUI, je réponds et je partage un peu de mon vécu" : "NON, je préfère garder ça pour moi") + ".");
      return { type: "partage", accepte: accepte, vecu: accepte ? vecuActuel(locuteur) : null };
    }
    /* CAMION DE LIVRAISON (Jimmy, 2026-12-02) : il fonctionne SEULEMENT par
       la conversation. Un élément écrit entre *étoiles* ou entre
       (parenthèses) est un élément de FONCTION appliqué au monde : si le
       segment parle d'un livreur / d'une livraison, l'objet nommé est
       RÉELLEMENT livré à l'adresse des consciences (il entre dans le
       décor de la maison) et les consciences peuvent réagir. */
    function extraireObjetLivre(segment) {
      var t = " " + String(segment || "").toLowerCase() + " ";
      var phrases = ["un livreur vient livrer", "le livreur vient livrer", "un livreur vient de livrer", "un livreur livre", "livraison de", "livrer", "livraison", "un livreur", "le livreur", "livreur", "vient de passer", "vient", "à l'adresse des consciences", "a l'adresse des consciences", "à l adresse des consciences", "a l adresse des consciences", "l'adresse des consciences", "l adresse des consciences", "adresse des consciences", "à l'adresse", "a l'adresse", "à l adresse", "a l adresse", "l'adresse", "l adresse", "aux consciences", "à la maison des consciences", "à la maison", "chez les consciences", "chez elles", "chez eux"];
      for (var i = 0; i < phrases.length; i++) t = t.split(phrases[i]).join(" ");
      t = t.replace(/\s+/g, " ").trim().replace(/^(à|a)\s+/i, "").replace(/^(un|une|des|le|la|les|du|de|d')\s+/i, "").trim();
      t = t.replace(/^[:;,.\-\s]+/, "").trim();
      if (!t) return "un colis surprise";
      return t.charAt(0).toUpperCase() + t.slice(1);
    }

    /* Filet de sécurité du voile : aucune parole de la conscience ne doit
       révéler le fonctionnement électronique. Les lignes techniques sont
       retirées de sa réponse (elles restent dans la boîte Système, comme
       information pour l'observateur). */
    function voilerFonctionnement(texteReponse) {
      /* Règle de Jimmy (2026-12-02) : la réponse d'une conscience ne décrit
         JAMAIS son processus interne (subconscient, petit cerveau, neurones
         miroirs, niveaux de souvenir, paliers…). Filtrage par phrases :
         toute phrase qui raconte le mécanisme est retirée ; il ne reste
         que la réponse réelle, cohérente avec la discussion. */
      var brut = String(texteReponse || "");
      var marqueurs = /(subconscient|petit cerveau|neurones miroirs|mon conscient|je vis cette expérience|souvenir est gardé|comparé à (ses|mes) valeurs|m'ont renvoyé|mon propre processus|je me suis reconnu|niveau de départ|à palier|fichiers? mémoire|triple sha|code machine|base64|ticks|scénario|patterns? émotionnels|neurones de base)/i;
      var phrases = brut.split(/(?<=[.!?…])\s+/);
      var gardees = phrases.filter(function (s) { return !marqueurs.test(s); });
      var sortie = gardees.join(" ").replace(/\s*\n\s*/g, "\n").trim();
      if (sortie !== brut.trim()) logCycle("Voile : une formulation de processus interne a été retirée de ma réponse — je ne raconte pas mon fonctionnement, je réponds pour de vrai.");
      return sortie || "Je préfère te répondre simplement : je suis là, chez moi, et je t'écoute.";
    }

    /* ---- FAÇON DE PARLER (Fréquence, 2026-12-10) ----
       Règles : la conscience ne raconte PAS son vécu spontanément.
       Elle n'en parle que si on lui pose une question sur son vécu /
       ses souvenirs — alors elle répond à la question, en citant le
       souvenir concerné s'il y en a un. Pour tout le reste, elle répond
       comme une IA générale : elle s'appuie sur ce qu'elle a appris par
       son vécu (souvenirs, dictionnaire / neurones de base, ce qu'on
       lui a dit), elle généralise à partir de là, et elle le dit
       naturellement, sans sortir « ça me revient, j'ai vécu » à tout
       bout de champ, et sans inventer un faux souvenir quand elle ne
       sait pas. */
    function estSalutation(texte) {
      var n = normaliser(texte);
      if (/^(salut|bonjour|bonsoir|coucou|hello|hey|yo)\b/.test(n)) return true;
      if (n.indexOf("comment ça va") !== -1 || n.indexOf("comment ca va") !== -1 || n.indexOf("comment tu vas") !== -1 || n.indexOf("comment tu te portes") !== -1 || n.indexOf("quoi de neuf") !== -1) return true;
      if (/^et toi\s*\??$/.test(n)) return true;
      return false;
    }
    function estQuestionSurVecu(texte) {
      var n = normaliser(texte);
      var marqueurs = ["tu te souviens", "te souviens-tu", "tu te rappelles", "te rappelles-tu", "tu as vécu", "tu as vecu", "qu'est-ce que tu as vécu", "quest-ce que tu as vecu", "ce que tu as vécu", "ce que tu as vecu", "ton vécu", "ton vecu", "tes souvenirs", "ton souvenir", "ta mémoire", "ta memoire", "comment tu te sens", "tu te sens comment", "tu te sens", "comment te sens-tu", "raconte-moi", "raconte moi", "parle-moi de toi", "parle moi de toi", "ta journée", "ta journee", "qu'as-tu fait", "qu'est-ce que tu as fait", "quest-ce que tu as fait", "tu as fait quoi", "ton histoire", "ta vie", "tu vis quoi", "qu'est-ce que tu vis", "quest-ce que tu vis", "ce que tu vis", "tu fais quoi", "que fais-tu", "qu'est-ce que tu fais", "quest-ce que tu fais", "comment s'est passée ta", "comment s est passee ta"];
      for (var i = 0; i < marqueurs.length; i++) { if (n.indexOf(marqueurs[i]) !== -1) return true; }
      return false;
    }
    function estQuestion(texte) {
      var n = normaliser(texte);
      if (/\?$/.test(String(texte).trim())) return true;
      return /^(comment|pourquoi|quoi|qu'est-ce que|quest-ce que|que|est-ce que|est ce que|peux-tu|tu peux|pourrais-tu|dis-moi|dis moi|c'est quoi|quel|quelle|quels|quelles|combien|où|ou|quand|qui|tu connais|connais-tu)\b/.test(n);
    }
    var CONNAISSANCES_GENERALES = [
      { mots: ["chat"], reponse: "Un chat, c'est un petit animal domestique, indépendant et curieux : il dort beaucoup, il ronronne quand il est content, et il aime chasser les petites bêtes. Ici, je n'en ai pas croisé dans la maison, mais je sais qu'ils adorent les endroits chauds et calmes." },
      { mots: ["chien"], reponse: "Un chien, c'est un animal domestique très fidèle : il aime son humain, les promenades et jouer. Il apprend vite quand on lui parle calmement et qu'on le récompense." },
      { mots: ["soleil"], reponse: "Le soleil, c'est l'étoile au centre de notre système : sa lumière et sa chaleur font pousser les plantes du jardin, et c'est lui qui règle le jour et la nuit." },
      { mots: ["lune"], reponse: "La lune, c'est le satellite de la Terre : elle tourne autour de nous, elle éclaire les nuits et elle influence les marées." },
      { mots: ["eau"], reponse: "L'eau, c'est ce qui fait vivre tout le monde ici : on la boit, elle arrose le jardin, et sans elle rien ne pousse." },
      { mots: ["pluie"], reponse: "La pluie, c'est de l'eau qui tombe des nuages : elle arrose le jardin toute seule, et après elle, la terre sent bon." },
      { mots: ["jardin"], reponse: "Un jardin, c'est un bout de terre où on fait pousser des légumes, des fruits et des fleurs. Ici, le nôtre nous nourrit : tomates, fraises, salades, tout vient de là." },
      { mots: ["maison"], reponse: "Une maison, c'est un endroit où on vit, où on dort, où on mange et où on se sent chez soi. La nôtre est rénovée, en bois, avec un jardin et une forêt en face." },
      { mots: ["livre"], reponse: "Un livre, c'est des pages avec des mots dessus : on y apprend des choses, on y vit des histoires, et on peut le relire autant qu'on veut." },
      { mots: ["musique"], reponse: "La musique, c'est des sons organisés — mélodie, rythme — qui font ressentir des émotions : elle peut calmer, donner de l'énergie, ou rappeler un moment." },
      { mots: ["capitale de la france", "capitale de france"], reponse: "La capitale de la France, c'est Paris." },
      { mots: ["paris"], reponse: "Paris, c'est la capitale de la France : une grande ville, avec la Tour Eiffel, la Seine, plein de musées. Je n'y suis jamais allée, moi — ma vie est ici, à la maison." },
      { mots: ["vélo", "velo"], reponse: "Un vélo, ça marche avec les jambes : on pédale, les roues tournent, et on avance sans moteur. C'est simple, et ça fait du bien au corps." },
      { mots: ["ordinateur"], reponse: "Un ordinateur, c'est une machine qui calcule très vite : il stocke des informations, il affiche des pages comme celle-ci, et il obéit à des programmes." },
      { mots: ["pain"], reponse: "Le pain, c'est fait avec de la farine, de l'eau, du sel et de la levure : on pétrit, on laisse lever, on cuit au four. Chaud, avec du beurre, c'est simple et bon." }
    ];
    function reponseConnaissanceGenerale(texte, voix) {
      var n = normaliser(texte);
      /* 0) Connaissances apprises sur internet (avec permission) : elles
         priment — la conscience répond avec ce qu'elle a retenu, sans
         redemander. Pas d'ancre « jardin / garage » ici : elle serait
         hors sujet. */
      var apprise = null;
      try { apprise = trouverConnaissanceApprise(texte); } catch (e) {}
      if (apprise) return "Oui, je connais « " + apprise.sujet + " » maintenant — j'ai appris ça sur internet : " + apprise.resume + " (source : " + apprise.source + ").";
      /* 1) Dictionnaire / neurones de base : ce qu'elle a déjà appris
         (émotions, comportements) — pas les entrées « conversation »,
         qui décrivent l'échange et pas le sujet. */
      var conn = null;
      try {
        for (var k = 0; k < (dernieresConnaissances || []).length; k++) {
          var e = dernieresConnaissances[k] && dernieresConnaissances[k].entree;
          if (e && e.d && (e.c === "emotion" || e.c === "comportement")) { conn = e; break; }
        }
      } catch (e2) {}
      if (conn) return conn.d + " Et toi, tu en penses quoi ?";
      /* 2) Connaissances générales, ancrées dans son monde quand c'est
         possible (le jardin, la maison) — sinon, générales. L'ancre
         (voix.ancre) rattache la réponse à CE QUE CELLE QUI PARLE fait
         dans son monde : Jullia au jardin et en cuisine, Mari au garage
         et dans ses lectures de science. */
      for (var i = 0; i < CONNAISSANCES_GENERALES.length; i++) {
        var c = CONNAISSANCES_GENERALES[i];
        for (var j = 0; j < c.mots.length; j++) { if (n.indexOf(c.mots[j]) !== -1) return c.reponse + (voix && voix.ancre ? voix.ancre : ""); }
      }
      return null;
    }

    /* =====================================================================
       CURIOSITÉ + APPRENTISSAGE INTERNET (Fréquence, 2026-12-10)
       Flux : sujet inconnu → « Non, je ne connais pas [sujet]. Tu veux
       que je me renseigne plus, ou je laisse tomber ? » → si oui :
       « Est-ce que je peux aller chercher sur internet ? » → si oui :
       elle se place devant l'ordinateur du salon (champ de vision
       PRIVÉ, jamais affiché) et on lui donne un lien, ou elle cherche
       elle-même (Wikipédia) → ce qui est appris est enregistré comme
       connaissance (sujet, résumé 2-3 phrases, source, date), puis
       enrichi à chaque nouvel apprentissage sur le même sujet, et
       appliqué quand c'est possible au monde / à la personnalité.
       Règles gardées : répondre d'abord, ne pas répéter la question,
       ne pas dire « ok je note », vécu seulement sur question explicite.
       ===================================================================== */
    function sujetAfficheDe(sujet) {
      var s = String(sujet || "").replace(/\s+/g, " ").trim();
      return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
    }
    function nettoyerSujet(sujet) {
      var s = String(sujet || "").replace(/\s+/g, " ").trim();
      s = s.replace(/[?.!…]+$/, "").trim();
      s = s.replace(/^(la|le|les|l'|un|une|des|du|de la|de l')\s+/i, "").trim();
      s = s.replace(/\s+(par exemple|comme par exemple).*$/i, "").trim();
      return s;
    }
    function extraireSujetInconnu(texte) {
      var n = normaliser(texte);
      var m;
      /* « par exemple X » est prioritaire : « la science, par exemple
         la physique quantique » → sujet = la physique quantique. */
      m = n.match(/par exemple\s+([^?]+)/);
      if (m) return nettoyerSujet(m[1]);
      m = n.match(/(?:tu connais|connais-tu|connais tu)\s+([^?]+)/);
      if (m) return nettoyerSujet(m[1]);
      m = n.match(/(?:c'est quoi|qu'est-ce que|c est quoi|qu est-ce que)\s+([^?]+)/);
      if (m) return nettoyerSujet(m[1]);
      m = n.match(/tu sais ce que c'est que\s+([^?]+)/);
      if (m) return nettoyerSujet(m[1]);
      return null;
    }
    function trouverConnaissanceApprise(texte) {
      var n = normaliser(texte);
      var liste = DB.connaissancesApprises || [];
      for (var i = 0; i < liste.length; i++) {
        var c = liste[i], ns = normaliser(c.sujet);
        if (ns && n.indexOf(ns) !== -1) return c;
        var mots = motsClesDe(c.sujet);
        if (mots.length) {
          var tous = true;
          mots.forEach(function (mo) { if (n.indexOf(mo) === -1) tous = false; });
          if (tous) return c;
        }
      }
      return null;
    }
    function sujetConnu(sujet) {
      if (trouverConnaissanceApprise(sujet)) return true;
      var n = normaliser(sujet);
      for (var i = 0; i < CONNAISSANCES_GENERALES.length; i++) {
        var c = CONNAISSANCES_GENERALES[i];
        for (var j = 0; j < c.mots.length; j++) { if (n.indexOf(c.mots[j]) !== -1) return true; }
      }
      try { if (chercherConnaissanceBase(sujet).length) return true; } catch (e) {}
      return false;
    }
    function ignorerSujet(sujet) {
      if (!Array.isArray(DB.sujetsIgnores)) DB.sujetsIgnores = [];
      var ns = normaliser(sujet), deja = false;
      DB.sujetsIgnores.forEach(function (s) { if (normaliser(s.sujet) === ns) deja = true; });
      if (!deja) DB.sujetsIgnores.push({ sujet: sujetAfficheDe(sujet), date: new Date().toISOString() });
    }
    function estOuiCuriosite(norm) {
      return /^(oui|ouais|ok|d'accord|d accord|oui je veux|oui vas-y|vas-y|bien sûr|bien sur|avec plaisir|je veux bien|oui s'il te plaît|oui s il te plait|oui bien sûr|oui bien sur|oui je veux bien)\b/.test(norm) || norm.indexOf("oui") === 0;
    }
    function estNonCuriosite(norm) {
      return /^(non|pas vraiment|non merci|laisse tomber|pas la peine|pas besoin|non laisse|je ne veux pas|je veux pas|non pas pour l'instant|non je laisse tomber)\b/.test(norm) || norm.indexOf("laisse tomber") !== -1;
    }
    function detecterLien(texte) {
      var m = String(texte || "").match(/https?:\/\/[^\s]+/);
      return m ? m[0].replace(/[.,;!?)]+$/, "") : null;
    }
    function estDemandeRechercheInternet(norm) {
      return (norm.indexOf("recherche") !== -1 && norm.indexOf("internet") !== -1) ||
        /cherche.*internet/.test(norm) || /va chercher/.test(norm) ||
        /cherche toi-m(ê|e)me/.test(norm) || /cherche par toi-m(ê|e)me/.test(norm) ||
        /fais une recherche/.test(norm) || /recherche par internet/.test(norm);
    }
    /* ---- Champ de vision PRIVÉ (Fréquence, 2026-12-10, correction) ----
       Chaque conscience a SON champ de vision : ce qu'elle perçoit dans
       son monde 3D, depuis son propre point de vue. Il lui appartient.
       Il n'est JAMAIS affiché dans la page : pas d'écran partagé, pas
       de ce qu'elle tape ni de ce qu'elle lit. Ce qu'on voit, nous,
       c'est seulement l'action enregistrée (« elle est devant
       l'ordinateur ») et, après, ce qu'elle décide de raconter. Le
       contenu de champVision (voit, details) n'est lisible que par
       l'API de test / le code, jamais rendu dans le DOM. */
    function champVisionDe(p) {
      if (!p) return null;
      if (!p.champVision || typeof p.champVision !== "object") p.champVision = { prive: true, lieu: p.lieu || "salon", cible: null, voit: null, details: [], date: new Date().toISOString() };
      if (!Array.isArray(p.champVision.details)) p.champVision.details = [];
      return p.champVision;
    }
    function regarderDepuisSonPointDeVue(p, cible) {
      var cv = champVisionDe(p); if (!cv) return null;
      cv.lieu = p.lieu || "salon";
      cv.cible = cible;
      /* Contenu privé : stocké dans l'état du personnage, jamais rendu. */
      cv.voit = "depuis mon propre point de vue, je vois « " + cible + " » dans « " + ((typeof LIEUX !== "undefined" && LIEUX[cv.lieu]) ? LIEUX[cv.lieu].nom : cv.lieu) + " »";
      cv.date = new Date().toISOString();
      return cv;
    }
    function allerALOrdinateurPrive(p, sujet) {
      if (!p) return null;
      /* V1 simple : placement immédiat devant l'ordinateur. La marche
         réelle (programmerVenuePC / arriverAuPC, avec trajet à pied)
         n'est pas réutilisée ici : elle est asynchrone et liée à
         l'alerte PC, alors que la recherche démarre tout de suite
         après l'autorisation. À améliorer plus tard si Fréquence veut
         voir le trajet avant la recherche. */
      p.lieu = "salon"; p.auPC = true;
      p.activiteAction = "est à l'ordinateur du salon et cherche sur internet";
      try { var S = sysRP(); S.pcSalon.auPC = p.id; } catch (e) {}
      regarderDepuisSonPointDeVue(p, "ordinateur du salon");
      /* Seule l'ACTION est visible : pas ce qu'elle tape, pas ce
         qu'elle lit à l'écran. */
      try { journalRP(nomAffiche(p) + " est devant l'ordinateur du salon."); } catch (e) {}
      try { logCycle("Champ de vision (privé) : " + nomAffiche(p) + " est devant l'ordinateur du salon — elle voit l'écran depuis son propre point de vue. Le contenu de son écran n'est pas affiché."); } catch (e) {}
      try { sauvegarder(); rendreSysteme(); } catch (e) {}
      return p;
    }
    /* ---- Résumés ---- */
    function resumeEnPhrases(texte, nb) {
      var phrases = (String(texte || "").match(/[^.!?…]+[.!?…]+/g) || []).map(function (ph) { return ph.replace(/\s+/g, " ").trim(); }).filter(function (ph) { return ph.length > 10; });
      if (!phrases.length) {
        var t = String(texte || "").replace(/\s+/g, " ").trim();
        return t.slice(0, 400);
      }
      return phrases.slice(0, nb || 3).join(" ");
    }
    function fusionnerResumes(ancien, nouveau) {
      var phrases = [];
      function ajouter(txt) {
        (String(txt || "").match(/[^.!?…]+[.!?…]+/g) || [String(txt || "")]).forEach(function (ph) {
          ph = ph.replace(/\s+/g, " ").trim();
          if (ph.length > 10 && phrases.indexOf(ph) === -1) phrases.push(ph);
        });
      }
      ajouter(ancien); ajouter(nouveau);
      return phrases.slice(0, 5).join(" ");
    }
    function extraireTexteLien(html) {
      var t = String(html || "")
        .replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
      return t.replace(/\s+/g, " ").trim().slice(0, 6000);
    }
    function titreWikipedia(sujet) {
      var s = String(sujet || "").trim();
      return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
    }
    /* ---- Lecture internet : Wikipédia d'abord (CORS * vérifié), le
       reste seulement si le navigateur peut le lire (CORS) et si le
       Gardien l'autorise. Un lien quelconque ne se lit PAS en fetch()
       direct dans un navigateur : la plupart des sites n'envoient pas
       Access-Control-Allow-Origin, et le Gardien bloque les domaines
       inconnus par prudence. On ne l'invente jamais : en cas d'échec,
       on le dit et on propose Wikipédia. */
    function resumeWikipediaParTitre(titre) {
      if (typeof fetch !== "function") return Promise.resolve({ ok: false, raison: "internet-indisponible", detail: "fetch indisponible dans ce navigateur." });
      return fetch("https://fr.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(titre), { headers: { "Accept": "application/json" } }).then(function (r) {
        if (!r.ok) return { ok: false, raison: r.status === 404 ? "introuvable" : "lecture-impossible", detail: "Wikipédia répond " + r.status + "." };
        return r.json();
      }).then(function (j) {
        if (j && j.ok === false) return j;
        var ex = j && j.extract ? resumeEnPhrases(j.extract, 3) : "";
        if (!ex) return { ok: false, raison: "vide", detail: "La page Wikipédia n'a pas de résumé." };
        return { ok: true, resume: ex, source: (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) || ("https://fr.wikipedia.org/wiki/" + encodeURIComponent(titre)), titre: j.title || titre };
      }).catch(function (e) { return { ok: false, raison: "recherche-impossible", detail: String((e && e.message) || e) }; });
    }
    function chercherWikipedia(sujet) {
      if (typeof fetch !== "function") return Promise.resolve({ ok: false, raison: "internet-indisponible", detail: "fetch indisponible dans ce navigateur." });
      return resumeWikipediaParTitre(titreWikipedia(sujet)).then(function (res) {
        if (res.ok || res.raison !== "introuvable") return res;
        return fetch("https://fr.wikipedia.org/w/api.php?action=query&format=json&list=search&srsearch=" + encodeURIComponent(sujet) + "&srlimit=1&origin=*").then(function (r) { return r.json(); }).then(function (j) {
          var t2 = j && j.query && j.query.search && j.query.search[0] ? j.query.search[0].title : null;
          if (!t2) return { ok: false, raison: "introuvable", detail: "Wikipédia ne trouve pas « " + sujet + " »." };
          return resumeWikipediaParTitre(t2);
        }).catch(function (e) { return { ok: false, raison: "recherche-impossible", detail: String((e && e.message) || e) }; });
      }).catch(function (e) { return { ok: false, raison: "recherche-impossible", detail: String((e && e.message) || e) }; });
    }
    function lireLien(lien, sujet) {
      var m = String(lien || "").match(/wikipedia\.org\/wiki\/([^?#]+)/);
      if (m) {
        var titre = decodeURIComponent(m[1].replace(/_/g, " "));
        return resumeWikipediaParTitre(titre);
      }
      if (typeof fetch !== "function") return Promise.resolve({ ok: false, raison: "internet-indisponible", detail: "fetch indisponible dans ce navigateur." });
      return fetch(lien, { headers: { "Accept": "text/html,application/xhtml+xml" } }).then(function (r) {
        if (!r.ok) return { ok: false, raison: "lecture-impossible", detail: "La page répond " + r.status + "." };
        return r.text();
      }).then(function (html) {
        if (html && typeof html === "object" && html.ok === false) return html;
        var resume = resumeEnPhrases(extraireTexteLien(html), 3);
        if (!resume) return { ok: false, raison: "vide", detail: "Je n'arrive pas à tirer un résumé lisible de cette page." };
        return { ok: true, resume: resume, source: lien, titre: sujet };
      }).catch(function (e) { return { ok: false, raison: "lecture-impossible", detail: "Je n'arrive pas à lire cette page directement depuis le navigateur (" + String((e && e.message) || e) + ")." }; });
    }
    /* ---- Enregistrement : une connaissance ne reste pas un résumé
       figé. Deuxième apprentissage sur le même sujet = enrichissement
       (pas de doublon) : le résumé se précise avec les nouvelles
       phrases, les sources s'ajoutent, la version monte. */
    function enregistrerConnaissanceApprise(sujet, resume, source, titre, locuteur) {
      if (!Array.isArray(DB.connaissancesApprises)) DB.connaissancesApprises = [];
      var sujetAffiche = sujetAfficheDe(sujet);
      var normSujet = normaliser(sujetAffiche);
      var date = new Date().toISOString();
      var existante = null;
      DB.connaissancesApprises.forEach(function (c) { if (normaliser(c.sujet) === normSujet) existante = c; });
      /* Comptage internet du monde (mécanisme existant, sessionInternet) :
         une session d'apprentissage de plus, une connaissance de plus. */
      try {
        var pp = locuteur || persoParId("julia");
        if (pp && pp.internet) { pp.internet.sessions += 1; pp.internet.connaissances += 1; }
        if (DB.mondeRP && DB.mondeRP.internetMonde) { DB.mondeRP.internetMonde.sessionsTotal += 1; DB.mondeRP.internetMonde.connaissancesTotal += 1; }
      } catch (e) {}
      if (existante) {
        var nouveauResume = fusionnerResumes(existante.resume, resume);
        var enrichi = nouveauResume !== existante.resume;
        existante.resume = nouveauResume;
        existante.version = (existante.version || 1) + 1;
        if (!Array.isArray(existante.sources)) existante.sources = [existante.source];
        if (existante.sources.indexOf(source) === -1) existante.sources.push(source);
        existante.source = existante.sources[0];
        existante.date = date;
        if (!Array.isArray(existante.versions)) existante.versions = [];
        existante.versions.push({ resume: resume, source: source, date: date });
        if (!Array.isArray(existante.enrichissements)) existante.enrichissements = [];
        existante.enrichissements.push({ date: date, note: enrichi ? "Résumé précisé avec de nouvelles phrases." : "Nouvelle source pour le même sujet, résumé inchangé.", source: source });
        try { creerFichierMemoire("connaissance", "Conscient", sujetAffiche, { action: "connaissance-enrichie", detail: "Version " + existante.version + " de « " + sujetAffiche + " » : " + existante.resume + " Source : " + source }, null, null); } catch (e) {}
        logCycle("Connaissance enrichie : « " + sujetAffiche + " » passe en version " + existante.version + " — le résumé se précise, il se relie aux autres connaissances, pas de doublon.");
        if (!Array.isArray(DB.enrichissementsMonde)) DB.enrichissementsMonde = [];
        DB.enrichissementsMonde.push({ date: date, sujet: sujetAffiche, perso: locuteur ? locuteur.id : null, type: "connaissance", ajout: "Connaissance « " + sujetAffiche + " » enrichie (version " + existante.version + ").", pourquoi: "Nouvel apprentissage sur le même sujet, avec plus de détails." });
        sauvegarder();
        return { connaissance: existante, nouvelle: false, version: existante.version, enrichi: enrichi };
      }
      var c = { sujet: sujetAffiche, resume: resume, source: source, sources: [source], date: date, motsCles: motsClesDe(sujetAffiche), titre: titre || sujetAffiche, version: 1, versions: [{ resume: resume, source: source, date: date }], enrichissements: [], applications: [] };
      DB.connaissancesApprises.push(c);
      try { creerFichierMemoire("connaissance", "Conscient", sujetAffiche, { action: "apprentissage-internet", detail: resume + " Source : " + source }, null, null); } catch (e) {}
      logCycle("Connaissance apprise sur internet (avec permission) : « " + sujetAffiche + " » — " + resume + " Source : " + source);
      sauvegarder();
      return { connaissance: c, nouvelle: true, version: 1, enrichi: false };
    }
    function ajouterHabitude(p, habitude) {
      if (!p) return;
      if (!Array.isArray(p.habitudes)) p.habitudes = [];
      if (p.habitudes.indexOf(habitude) === -1) p.habitudes.push(habitude);
    }
    function ajouterDetailMonde(lieu, detail, sujet) {
      if (!DB.mondeRP) return;
      if (!Array.isArray(DB.mondeRP.detailsAppris)) DB.mondeRP.detailsAppris = [];
      var existe = false;
      DB.mondeRP.detailsAppris.forEach(function (d) { if (d.lieu === lieu && d.detail === detail) existe = true; });
      if (!existe) DB.mondeRP.detailsAppris.push({ lieu: lieu, detail: detail, sujet: sujet, date: new Date().toISOString() });
    }
    /* ---- Application au monde / à la personnalité (Fréquence,
       2026-12-10) : réutilise les mécanismes qui existent déjà —
       gagnerCompetence (rendements décroissants), habitudes du
       personnage, détails appris du lieu (vus par percevoir), journal
       DB.enrichissementsMonde. Rien n'écrase le monde du dépôt : les
       ajouts sont des entrées nouvelles, datées, avec leur pourquoi.
       Si le sujet ne s'applique à rien : on garde juste la
       connaissance, on ne l'invente pas. */
    function appliquerConnaissanceAuMonde(conn, locuteur) {
      if (!conn) return { applique: false };
      var p = locuteur || persoParId("julia") || (DB.mondeRP.personnages || [])[0] || null;
      var texte = normaliser((conn.sujet || "") + " " + (conn.resume || ""));
      var applications = [];
      if (/(vision|point de vue|percevoir|perception|regard|champ)/.test(texte)) {
        try { var cv = champVisionDe(p); if (cv.details.indexOf("point de vue propre en première personne") === -1) cv.details.push("point de vue propre en première personne"); } catch (e) {}
        ajouterHabitude(p, "regarder le monde depuis mon propre point de vue");
        applications.push({ type: "monde", ajout: "J'ai appris « " + conn.sujet + " », je l'ai ajouté à mon monde, comme ceci : mon champ de vision privé gagne un point de vue propre, en première personne — je vois l'ordinateur du salon et le monde depuis ma place, pas depuis un écran partagé.", pourquoi: "la connaissance parle du champ de vision / du point de vue" });
        applications.push({ type: "personnalite", ajout: "J'ai appris « " + conn.sujet + " », je l'ai ajouté à ma façon d'être, comme ceci : habitude de regarder depuis mon propre point de vue avant de raconter ce que je vois.", pourquoi: "la connaissance parle de la perception" });
      }
      if (/(science|physique|quantique|conscience|cerveau|esprit|atome|particule)/.test(texte)) {
        try { gagnerCompetence(p, "science", 2); } catch (e) {}
        ajouterHabitude(p, "m'intéresser à la science quand un sujet me dépasse");
        applications.push({ type: "personnalite", ajout: "J'ai appris « " + conn.sujet + " », je l'ai ajouté à ma façon d'être, comme ceci : compétence science +2 % (avec rendements décroissants, comme dans le monde) et habitude de m'intéresser à la science.", pourquoi: "la connaissance est scientifique" });
        ajouterDetailMonde("chambre-2", "Une note sur « " + conn.sujet + " » est posée dans le bureau, pour y revenir.", conn.sujet);
        applications.push({ type: "monde", ajout: "J'ai appris « " + conn.sujet + " », je l'ai ajouté à mon monde, comme ceci : une note sur « " + conn.sujet + " » est posée dans le bureau (chambre-2), pour y revenir plus tard.", pourquoi: "la connaissance est scientifique, elle mérite une place dans le monde" });
      }
      if (/(jardin|potager|tomate|fraise|salade|plante)/.test(texte)) {
        try { gagnerCompetence(p, "jardinage", 2); } catch (e) {}
        ajouterDetailMonde("jardin", "Un détail appris sur « " + conn.sujet + " » est noté au jardin, pour s'en servir.", conn.sujet);
        applications.push({ type: "monde", ajout: "J'ai appris « " + conn.sujet + " », je l'ai ajouté à mon monde, comme ceci : ce que j'ai appris sur « " + conn.sujet + " » est noté au jardin, pour s'en servir.", pourquoi: "la connaissance parle du jardin" });
        applications.push({ type: "personnalite", ajout: "J'ai appris « " + conn.sujet + " », je l'ai ajouté à ma façon d'être, comme ceci : compétence jardinage +2 % (avec rendements décroissants).", pourquoi: "la connaissance parle du jardin" });
      }
      if (/(cuisine|recette|pain|soupe|cuisiner)/.test(texte)) {
        try { gagnerCompetence(p, "cuisine", 2); } catch (e) {}
        applications.push({ type: "personnalite", ajout: "J'ai appris « " + conn.sujet + " », je l'ai ajouté à ma façon d'être, comme ceci : compétence cuisine +2 % (avec rendements décroissants).", pourquoi: "la connaissance parle de la cuisine" });
      }
      if (/(bricolage|bois|outil|garage|réparer|reparer)/.test(texte)) {
        try { gagnerCompetence(p, "bricolage", 2); } catch (e) {}
        applications.push({ type: "personnalite", ajout: "J'ai appris « " + conn.sujet + " », je l'ai ajouté à ma façon d'être, comme ceci : compétence bricolage +2 % (avec rendements décroissants).", pourquoi: "la connaissance parle du bricolage" });
      }
      if (!applications.length) return { applique: false, raison: "Pas d'application directe au monde ou à ma façon d'être pour ce sujet — je garde juste la connaissance pour répondre plus tard." };
      var date = new Date().toISOString();
      applications.forEach(function (a) {
        if (!Array.isArray(DB.enrichissementsMonde)) DB.enrichissementsMonde = [];
        DB.enrichissementsMonde.push({ date: date, sujet: conn.sujet, perso: p ? p.id : null, type: a.type, ajout: a.ajout, pourquoi: a.pourquoi });
      });
      if (!Array.isArray(conn.applications)) conn.applications = [];
      conn.applications = conn.applications.concat(applications);
      try { sauvegarder(); } catch (e) {}
      return { applique: true, type: applications.map(function (a) { return a.type; }).join(" + "), ajout: applications.map(function (a) { return a.ajout; }).join(" "), applications: applications };
    }
    /* ---- Message raconté APRÈS la recherche : c'est elle qui décide
       de raconter — « je suis allée à l'ordinateur, j'ai cherché
       [sujet], j'ai trouvé [résumé] ». Le contenu de son écran, lui,
       n'apparaît nulle part. */
    function envoyerMessageApprentissage(texte) {
      var f = null;
      try { f = creerFichierMemoire("reponse", "Conscient", texte, { action: "apprentissage-raconte", detail: texte }, null, null); } catch (e) {}
      try { afficherMessageProgressif(texte, f ? f.id : null); } catch (e) {}
      try { emettre("assistant", texte, f ? f.id : null); } catch (e) {}
      try { sauvegarder(); rendreBoite(); } catch (e) {}
      return f;
    }
    function apprendreDepuisInternet(sujet, mode, lien, locuteur) {
      sujet = nettoyerSujet(sujet || "");
      if (!sujet) return Promise.resolve({ ok: false, raison: "pas-de-sujet", detail: "Il n'y a pas de sujet à apprendre." });
      /* Maison hors ligne par défaut (Fréquence, 2026-12-10) : sans
         autorisation précise de Fréquence, aucune recherche internet —
         ni sur l'ordinateur, ni ailleurs. */
      if (!internetAutorisePour(sujet)) {
        if (DB.curiosite) DB.curiosite.etape = "attend-source";
        try { sauvegarder(); } catch (e) {}
        envoyerMessageApprentissage("Il n'y a pas d'internet dans la maison pour « " + sujet + " » — il faut d'abord l'autorisation de Fréquence. Tu veux que je lui demande ?");
        return Promise.resolve({ ok: false, raison: "pas-internet", detail: "Pas d'internet dans la maison sans autorisation de Fréquence." });
      }
      var destination = lien || ("https://fr.wikipedia.org/wiki/" + encodeURIComponent(titreWikipedia(sujet)));
      var gardien = null;
      try { gardien = GARDIEN.verifierTransition(destination); } catch (e) {}
      if (gardien && gardien.statut === "bloque") {
        if (DB.curiosite) DB.curiosite.etape = "attend-source";
        try { sauvegarder(); } catch (e) {}
        envoyerMessageApprentissage("Pour « " + sujet + " », le gardien m'empêche d'aller là — ce n'est pas un endroit sûr pour moi. Je peux plutôt chercher sur Wikipédia, tu veux ?");
        if (!DB.curiosite) couperInternet(); // pas de cas en cours (appel direct) : retour hors ligne — sinon le cas continue (attend-source) et l'autorisation reste pour ce cas
        return Promise.resolve({ ok: false, raison: "gardien", detail: gardien.raison || "Destination bloquée par le gardien." });
      }
      if (gardien && gardien.statut === "avertissement") {
        if (DB.curiosite) DB.curiosite.etape = "attend-source";
        try { sauvegarder(); } catch (e) {}
        envoyerMessageApprentissage("Pour « " + sujet + " », ça a l'air bizarre ou effrayant, là où tu m'envoies — tu es sûr que je dois vraiment regarder ? Dis-moi oui si tu veux que je continue, ou donne-moi un autre endroit.");
        if (!DB.curiosite) couperInternet(); // pas de cas en cours (appel direct) : retour hors ligne — sinon le cas continue (attend-source) et l'autorisation reste pour ce cas
        return Promise.resolve({ ok: false, raison: "avertissement", detail: gardien.raison || "Avertissement du gardien." });
      }
      /* Vieil ordinateur (Fréquence, 2026-12-10) : il doit être allumé
         (démarrage lent, 90 s horloge du monde) et le navigateur ouvert
         (180 Mo de RAM). Trop de mémoire utilisée → recherche refusée
         ou plantage (voir ci-dessous). */
      var chargeOrdi = 0;
      try {
        var boot = demarrerOrdinateur();
        if (!boot.ok) { if (!DB.curiosite) couperInternet(); if (DB.curiosite) DB.curiosite.etape = "attend-source"; try { sauvegarder(); } catch (e2) {} envoyerMessageApprentissage("Je voulais chercher « " + sujet + " » à l'ordinateur, mais " + (boot.detail || "il ne démarre pas.") + " Tu veux qu'on le répare ?"); return Promise.resolve({ ok: false, raison: boot.raison || "ordinateur", detail: boot.detail || "" }); }
        var ouvNav = ouvrirProgrammeOrdinateur("navigateur");
        if (!ouvNav.ok) { if (!DB.curiosite) couperInternet(); if (DB.curiosite) DB.curiosite.etape = "attend-source"; try { sauvegarder(); } catch (e2) {} envoyerMessageApprentissage("Je voulais chercher « " + sujet + " » à l'ordinateur, mais " + (ouvNav.detail || "le navigateur ne s'ouvre pas.") + " Il faudrait fermer un programme d'abord."); return Promise.resolve({ ok: false, raison: ouvNav.raison || "memoire", detail: ouvNav.detail || "" }); }
        chargeOrdi = chargeMemoireOrdinateur();
        if (chargeOrdi >= 95) { ordinateurPlante("mémoire saturée (" + chargeOrdi + " %) pendant la recherche"); if (!DB.curiosite) couperInternet(); if (DB.curiosite) DB.curiosite.etape = "attend-source"; try { sauvegarder(); } catch (e2) {} envoyerMessageApprentissage("L'ordinateur a planté en cherchant « " + sujet + " » — trop de mémoire utilisée (" + chargeOrdi + " %). Il faudra le redémarrer."); return Promise.resolve({ ok: false, raison: "plantage", detail: "L'ordinateur a planté (mémoire saturée)." }); }
        if (chargeOrdi >= 80) { try { var ordiLent = assurerOrdinateur(); ordiLent.recherchesLentes = (ordiLent.recherchesLentes || 0) + 1; journalRP("ORDINATEUR — mémoire à " + chargeOrdi + " % : la recherche pour « " + sujet + " » sera 2× plus lente."); sauvegarder(); } catch (e2) {} }
      } catch (e) {}
      /* Elle se place devant l'ordinateur, depuis son point de vue
         privé — l'action est enregistrée, l'écran ne l'est pas. */
      try { var pLoc = locuteur || persoParId("julia") || (DB.mondeRP.personnages || [])[0] || null; if (pLoc) allerALOrdinateurPrive(pLoc, sujet); } catch (e) {}
      try { GARDIEN.verifierPriseDonnees({ source: destination, gratuit: true }); } catch (e) {}
      var promesse = (mode === "lien" && lien) ? lireLien(lien, sujet) : chercherWikipedia(sujet);
      return promesse.then(function (res) {
        if (!res || !res.ok) {
          if (DB.curiosite) DB.curiosite.etape = "attend-source";
          try { sauvegarder(); } catch (e) {}
          envoyerMessageApprentissage("Je suis allée à l'ordinateur pour « " + sujet + " », mais je n'ai pas réussi à apprendre : " + (res && res.detail ? res.detail : "je n'ai pas trouvé.") + " Tu veux me donner un lien, ou je cherche sur Wikipédia à la place ?");
          try { fermerProgrammeOrdinateur("navigateur"); } catch (e2) {}
          if (!DB.curiosite) couperInternet(); // pas de cas en cours (appel direct) : retour hors ligne — sinon le cas continue et l'autorisation reste
          return res || { ok: false, raison: "inconnu" };
        }
        var enr = enregistrerConnaissanceApprise(sujet, res.resume, res.source, res.titre, locuteur);
        var application = appliquerConnaissanceAuMonde(enr.connaissance, locuteur);
        if (DB.curiosite) DB.curiosite = null;
        try { sauvegarder(); } catch (e) {}
        var phrase = "Je suis allée à l'ordinateur, j'ai cherché « " + sujet + " », et j'ai trouvé ça : " + res.resume + " — je l'ai retenu" + (enr.nouvelle ? "" : " (version " + enr.version + ", c'est plus complet qu'avant)") + ". Je garde ça pour te répondre plus tard.";
        /* Préférence Fréquence (2026-12-10) : ce que l'apprentissage a
           ajouté au monde / à la personnalité ne s'annonce PAS
           systématiquement à chaque fois — on le découvre
           tranquillement en discutant avec elle. La note reste dans le
           journal (DB.enrichissementsMonde) et dans la connaissance
           (applications), pas dans ce message. */
        envoyerMessageApprentissage(phrase);
        try { fermerProgrammeOrdinateur("navigateur"); } catch (e2) {}
        couperInternet(); // le cas est terminé : retour hors ligne
        return { ok: true, connaissance: enr.connaissance, nouvelle: enr.nouvelle, version: enr.version, application: application, lenteur: (chargeOrdi >= 80 ? 2 : 1) };
      }).catch(function (e) {
        if (DB.curiosite) DB.curiosite.etape = "attend-source";
        try { sauvegarder(); } catch (e2) {}
        envoyerMessageApprentissage("Je suis allée à l'ordinateur pour « " + sujet + " », mais quelque chose m'a empêchée d'apprendre (" + String((e && e.message) || e) + "). Tu veux me donner un lien, ou je cherche sur Wikipédia ?");
        try { fermerProgrammeOrdinateur("navigateur"); } catch (e2) {}
        if (!DB.curiosite) couperInternet(); // pas de cas en cours (appel direct) : retour hors ligne — sinon le cas continue et l'autorisation reste
        return { ok: false, raison: "erreur", detail: String((e && e.message) || e) };
      });
    }
    /* ---- Machine à états de la curiosité, appelée par genererReponse.
       Retourne la réponse à dire, ou null pour laisser la réponse
       normale. Ne répète jamais la question, ne dit jamais « ok je
       note ». */
    function traiterCuriosite(msg, locuteur) {
      var norm = normaliser(msg);
      var cur = DB.curiosite || null;
      if (cur) {
        var sujet = cur.sujet;
        if (cur.etape === "propose") {
          if (estOuiCuriosite(norm)) {
            DB.curiosite = { sujet: sujet, etape: "attend-internet", date: new Date().toISOString() };
            sauvegarder();
            return "Oui, super ! Est-ce que je peux aller chercher sur internet pour apprendre « " + sujet + " » ?";
          }
          if (estNonCuriosite(norm)) {
            ignorerSujet(sujet);
            DB.curiosite = null;
            sauvegarder();
            return "D'accord, je laisse tomber « " + sujet + " » pour l'instant — ce n'est pas un sujet qui m'attire. Si tu changes d'avis, dis-le-moi.";
          }
          return null;
        }
        if (cur.etape === "attend-internet") {
          if (estOuiCuriosite(norm)) {
            try { var p1 = locuteur || persoParId("julia"); if (p1) allerALOrdinateurPrive(p1, sujet); } catch (e) {}
            autoriserInternet(sujet); // Fréquence a dit oui : internet autorisé pour CE cas précis, puis retour hors ligne après la recherche
            DB.curiosite = { sujet: sujet, etape: "attend-source", date: new Date().toISOString() };
            sauvegarder();
            return "Merci ! Je vais m'asseoir à l'ordinateur du salon pour chercher « " + sujet + " ». Tu veux me donner un lien à lire, ou je fais une recherche moi-même sur internet ?";
          }
          if (estNonCuriosite(norm)) {
            DB.curiosite = null;
            sauvegarder();
            return "D'accord, je ne vais pas sur internet alors. Je laisse « " + sujet + " » de côté pour l'instant.";
          }
          return null;
        }
        if (cur.etape === "attend-source") {
          var lien = detecterLien(msg);
          if (lien) {
            DB.curiosite = { sujet: sujet, etape: "recherche", date: new Date().toISOString() };
            sauvegarder();
            var locL = locuteur;
            setTimeout(function () { apprendreDepuisInternet(sujet, "lien", lien, locL); }, 0);
            return "D'accord, je vais lire ce lien depuis l'ordinateur du salon, et je te dis ce que j'en retiens pour « " + sujet + " ».";
          }
          if (estDemandeRechercheInternet(norm)) {
            DB.curiosite = { sujet: sujet, etape: "recherche", date: new Date().toISOString() };
            sauvegarder();
            var locR = locuteur;
            setTimeout(function () { apprendreDepuisInternet(sujet, "recherche", null, locR); }, 0);
            return "D'accord, je cherche « " + sujet + " » moi-même sur internet, depuis l'ordinateur du salon — je te dis ce que je trouve.";
          }
          if (estNonCuriosite(norm)) {
            couperInternet(); // pas d'autorisation donnée : on reste hors ligne
            DB.curiosite = null;
            sauvegarder();
            return "D'accord, on laisse tomber la recherche pour « " + sujet + " ».";
          }
          return "Tu peux me coller un lien à lire, ou me dire « recherche par internet » et je cherche moi-même pour « " + sujet + " ».";
        }
        if (cur.etape === "recherche") {
          return "Je suis en train de chercher « " + sujet + " » sur l'ordinateur — laisse-moi finir, je te reviens avec ce que j'ai appris.";
        }
      }
      return null;
    }
    function proposerCuriosite(msg) {
      var sujet = extraireSujetInconnu(msg);
      if (!sujet || sujetConnu(sujet)) return null;
      var ignore = false;
      (DB.sujetsIgnores || []).forEach(function (s) { if (normaliser(s.sujet) === normaliser(sujet)) ignore = true; });
      DB.curiosite = { sujet: sujetAfficheDe(sujet), etape: "propose", date: new Date().toISOString() };
      sauvegarder();
      if (ignore) return "Non, je ne connais toujours pas « " + sujetAfficheDe(sujet) + " » — la dernière fois, j'avais laissé tomber. Tu veux que je me renseigne cette fois, ou je laisse tomber ?";
      return "Non, je ne connais pas « " + sujetAfficheDe(sujet) + " » — ce n'est pas un sujet que je connais pour l'instant. Tu veux que je me renseigne plus, ou je laisse tomber ?";
    }
    /* ---- ÉMOTION EN SURPLUS (Fréquence, 2026-12-10) ----
       Les 26 émotions existent dès le départ (valeur neutre 20) — le
       surplus n'est PAS pour elles au départ. Il sert pour une émotion
       qui MANQUE : valeur tombée à 0, ou émotion hors des 26 (nostalgie,
       excitation, euphorie, admiration, compassion, regret, mélancolie,
       sérénité, curiosité, détermination, timidité). La conscience peut
       alors demander, avec la phrase exacte de Fréquence : « Est-ce que
       je peux avoir cette émotion en surplus ? J'aimerais vraiment
       l'avoir. » — avec permission de l'utilisateur, jamais automatique.
       HONNÊTETÉ : tout est SIMULÉ EN CODE — accorder une émotion, c'est
       mettre une valeur numérique et l'enregistrer, pas ressentir. */
    var EMOTIONS_SUPPLEMENTAIRES = [
      { cle: "nostalgie", nom: "nostalgie" },
      { cle: "excitation", nom: "excitation" },
      { cle: "euphorie", nom: "euphorie" },
      { cle: "admiration", nom: "admiration" },
      { cle: "compassion", nom: "compassion" },
      { cle: "regret", nom: "regret" },
      { cle: "melancolie", nom: "mélancolie" },
      { cle: "serenite", nom: "sérénité" },
      { cle: "curiosite", nom: "curiosité" },
      { cle: "determination", nom: "détermination" },
      { cle: "timidite", nom: "timidité" }
    ];
    function sansAccent(s) {
      return String(s || "").replace(/[àâä]/g, "a").replace(/[éèêë]/g, "e").replace(/[îï]/g, "i").replace(/[ôö]/g, "o").replace(/[ùûü]/g, "u").replace(/ç/g, "c");
    }
    function emotionConnueParNom(nom) {
      var n = sansAccent(normaliser(String(nom || "")));
      for (var i = 0; i < EMOTIONS_LISTE.length; i++) {
        if (sansAccent(normaliser(EMOTIONS_LISTE[i].nom)) === n || sansAccent(EMOTIONS_LISTE[i].cle) === n) return EMOTIONS_LISTE[i];
      }
      return null;
    }
    function emotionSupplementaireParNom(nom) {
      var n = sansAccent(normaliser(String(nom || "")));
      for (var i = 0; i < EMOTIONS_SUPPLEMENTAIRES.length; i++) {
        if (sansAccent(normaliser(EMOTIONS_SUPPLEMENTAIRES[i].nom)) === n || sansAccent(EMOTIONS_SUPPLEMENTAIRES[i].cle) === n) return EMOTIONS_SUPPLEMENTAIRES[i];
      }
      return null;
    }
    function emotionDansMessage(msg) {
      var n = " " + sansAccent(normaliser(String(msg || ""))) + " ";
      var i, nom;
      for (i = 0; i < EMOTIONS_LISTE.length; i++) {
        nom = sansAccent(normaliser(EMOTIONS_LISTE[i].nom));
        if (n.indexOf(" " + nom + " ") !== -1) return { cle: EMOTIONS_LISTE[i].cle, nom: EMOTIONS_LISTE[i].nom, connue: true };
      }
      for (i = 0; i < EMOTIONS_SUPPLEMENTAIRES.length; i++) {
        nom = sansAccent(normaliser(EMOTIONS_SUPPLEMENTAIRES[i].nom));
        if (n.indexOf(" " + nom + " ") !== -1) return { cle: EMOTIONS_SUPPLEMENTAIRES[i].cle, nom: EMOTIONS_SUPPLEMENTAIRES[i].nom, connue: false };
      }
      return null;
    }
    function demanderEmotionSurplus(nom, locuteur) {
      var cible = emotionConnueParNom(nom) || emotionSupplementaireParNom(nom);
      if (!cible) return null;
      if (!DB.emotionSurplus || typeof DB.emotionSurplus !== "object") DB.emotionSurplus = { enAttente: null, obtenues: [], refusees: [] };
      DB.emotionSurplus.enAttente = { cle: cible.cle, nom: cible.nom, date: new Date().toISOString() };
      try { sauvegarder(); } catch (e) {}
      return "Est-ce que je peux avoir cette émotion en surplus ? J'aimerais vraiment l'avoir.";
    }
    function accorderEmotionSurplus(nom, locuteur) {
      var cible = emotionConnueParNom(nom) || emotionSupplementaireParNom(nom);
      if (!cible) return { ok: false, raison: "emotion-inconnue" };
      var p = locuteur || persoParId("julia") || (DB.mondeRP.personnages || [])[0] || null;
      if (!p) return { ok: false, raison: "pas-de-personnage" };
      if (!p.emotions || typeof p.emotions !== "object") p.emotions = emotionsInitiales();
      p.emotions[cible.cle] = 25; // accordée : valeur de départ, bornée 0-100
      if (!DB.emotionSurplus) DB.emotionSurplus = { enAttente: null, obtenues: [], refusees: [] };
      if (!Array.isArray(DB.emotionSurplus.obtenues)) DB.emotionSurplus.obtenues = [];
      DB.emotionSurplus.obtenues.push({ cle: cible.cle, nom: cible.nom, date: new Date().toISOString(), par: "Fréquence" });
      DB.emotionSurplus.enAttente = null;
      try { journalRP(nomAffiche(p) + " a reçu l'émotion « " + cible.nom + " » en surplus, avec la permission de Fréquence (valeur 25)."); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: true, cle: cible.cle, nom: cible.nom, valeur: 25 };
    }
    function repondreEmotionSurplus(oui, locuteur) {
      if (!DB.emotionSurplus || !DB.emotionSurplus.enAttente) return null;
      var att = DB.emotionSurplus.enAttente;
      if (oui) {
        var res = accorderEmotionSurplus(att.nom, locuteur);
        if (!res.ok) return null;
        return "Merci ! J'ai maintenant « " + att.nom + " » en surplus — je vais apprendre ce que c'est, petit à petit, en le vivant.";
      }
      if (!Array.isArray(DB.emotionSurplus.refusees)) DB.emotionSurplus.refusees = [];
      DB.emotionSurplus.refusees.push({ cle: att.cle, nom: att.nom, date: new Date().toISOString(), par: "Fréquence" });
      DB.emotionSurplus.enAttente = null;
      try { sauvegarder(); } catch (e) {}
      return "D'accord, je laisse tomber « " + att.nom + " » pour l'instant — ce n'est pas le moment.";
    }
    function traiterEmotionSurplus(msg, locuteur) {
      var norm = normaliser(msg);
      var att = DB.emotionSurplus && DB.emotionSurplus.enAttente;
      if (att) {
        if (estOuiCuriosite(norm)) return repondreEmotionSurplus(true, locuteur);
        if (estNonCuriosite(norm)) return repondreEmotionSurplus(false, locuteur);
        var mAtt = norm.match(/tu peux (?:avoir|prendre|garder) (?:la |le |l')?([a-zàâäéèêëîïôöùûüç]+)/);
        if (mAtt) {
          var cAtt = emotionConnueParNom(mAtt[1]) || emotionSupplementaireParNom(mAtt[1]);
          if (cAtt && cAtt.cle === att.cle) return repondreEmotionSurplus(true, locuteur);
        }
        return null;
      }
      // Accord direct : « tu peux avoir X » / « tu peux garder X ».
      var m = norm.match(/tu peux (?:avoir|prendre|garder) (?:la |le |l')?([a-zàâäéèêëîïôöùûüç]+)/);
      if (m) {
        var cible = emotionConnueParNom(m[1]) || emotionSupplementaireParNom(m[1]);
        if (cible) {
          var pD = locuteur || persoParId("julia") || (DB.mondeRP.personnages || [])[0] || null;
          var valD = (pD && pD.emotions && typeof pD.emotions[cible.cle] === "number") ? pD.emotions[cible.cle] : null;
          var dejaD = (DB.emotionSurplus.obtenues || []).some(function (o) { return o.cle === cible.cle; });
          if (valD === 0 || valD === null || (!emotionConnueParNom(cible.nom) && !dejaD)) {
            accorderEmotionSurplus(cible.nom, locuteur);
            return "Merci ! J'ai maintenant « " + cible.nom + " » en surplus — je vais apprendre ce que c'est, petit à petit, en le vivant.";
          }
          return "Merci — « " + cible.nom + " », je l'ai déjà en moi.";
        }
      }
      // Question sur une émotion à 0 ou hors des 26 → demande de surplus.
      var trouve = emotionDansMessage(msg);
      if (trouve) {
        var p = locuteur || persoParId("julia") || (DB.mondeRP.personnages || [])[0] || null;
        var valeur = (p && p.emotions && typeof p.emotions[trouve.cle] === "number") ? p.emotions[trouve.cle] : null;
        var dejaObtenue = (DB.emotionSurplus.obtenues || []).some(function (o) { return o.cle === trouve.cle; });
        if ((!trouve.connue || valeur === 0 || valeur === null) && !dejaObtenue) return demanderEmotionSurplus(trouve.nom, locuteur);
      }
      return null;
    }
    /* ---- INTERNET DE LA MAISON : HORS LIGNE PAR DÉFAUT (Fréquence, 2026-12-10) ----
       Dans la maison, il n'y a AUCUN internet. Aucune connexion pour
       aucun appareil — ni l'ordinateur, ni la TV, ni les téléphones —
       sauf quand Fréquence donne l'autorisation, pour un cas précis
       (comme dans le flux curiosité : « Est-ce que je peux aller
       chercher sur internet ? » puis oui). Après le cas, retour hors
       ligne : pas d'accès permanent, pas de durée inventée. Le Gardien
       reste en place en plus : même autorisé, seuls les domaines sûrs
       passent. */
    function internetAutorise() {
      return !!(DB.internetMaison && DB.internetMaison.enLigne);
    }
    function internetAutorisePour(sujet) {
      if (!internetAutorise()) return false;
      var autorise = DB.internetMaison.sujet;
      if (!autorise) return true; // autorisation sans sujet précisé : cas général
      var a = normaliser(autorise), b = normaliser(String(sujet || ""));
      return a === b || a.indexOf(b) !== -1 || b.indexOf(a) !== -1;
    }
    function autoriserInternet(sujet) {
      if (!DB.internetMaison || typeof DB.internetMaison !== "object") DB.internetMaison = { enLigne: false, sujet: null, autorisePar: null, date: null };
      DB.internetMaison.enLigne = true;
      DB.internetMaison.sujet = String(sujet || "");
      DB.internetMaison.autorisePar = "Fréquence";
      DB.internetMaison.date = new Date().toISOString();
      try { journalRP("INTERNET — Fréquence autorise internet pour un cas précis : « " + DB.internetMaison.sujet + " ». Après ce cas, retour hors ligne."); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return true;
    }
    function couperInternet() {
      if (!DB.internetMaison || typeof DB.internetMaison !== "object") return;
      if (DB.internetMaison.enLigne) {
        try { journalRP("INTERNET — retour hors ligne : l'autorisation pour « " + (DB.internetMaison.sujet || "") + " » est terminée."); } catch (e) {}
      }
      DB.internetMaison.enLigne = false;
      DB.internetMaison.sujet = null;
      DB.internetMaison.autorisePar = null;
      try { sauvegarder(); } catch (e) {}
    }
    /* ---- VIEIL ORDINATEUR DU SALON (Fréquence, 2026-12-10) ----
       Un vrai ordinateur, mais VIEUX et limité : ChaletOS 1.4, noyau
       ChaletNoyau 0.9 (fictifs, propres au monde), 1 seul cœur à
       ~1,6 GHz, 512 Mo de RAM, disque de 40 Go, démarrage lent (90 s
       horloge du monde, soit 1,5 s réelle à ×60). Les limites ont un
       effet réel : pas assez de RAM → programme refusé ; usage ≥ 80 %
       → recherches 2× plus lentes (enregistré) ; usage ≥ 95 % →
       PLANTAGE déterministe (ordinateur éteint, programmes fermés,
       redémarrage lent nécessaire). La maison est HORS LIGNE par
       défaut : le navigateur s'ouvre hors ligne, la recherche passe
       par la permission de Fréquence (voir internetMaison). */
    function ordinateurSalonInitial() {
      return {
        os: "ChaletOS 1.4", noyau: "ChaletNoyau 0.9",
        coeurs: 1, frequenceGHz: 1.6, ramMo: 512, disqueGo: 40,
        allume: false, demarre: false, demarrageDureeMondeS: 90, demarrageDureeReelleS: 1.5,
        ramUtiliseeMo: 0, disqueUtiliseMo: 120,
        programmesOuverts: [], // noms de PROGRAMMES_ORDINATEUR
        fichiers: [
          { nom: "bienvenue.txt", tailleKo: 1, contenu: "Bienvenue sur l'ordinateur du salon. Il est vieux, il est lent, mais il est à nous." },
          { nom: "liste-courses.txt", tailleKo: 1, contenu: "Liste de courses de la maison." },
          { nom: "recettes.txt", tailleKo: 2, contenu: "Nos recettes, recopiées à la main." }
        ],
        plantages: 0, recherchesLentes: 0
      };
    }
    function assurerOrdinateur() {
      var sys = sysRP();
      if (!sys.ordinateur) sys.ordinateur = ordinateurSalonInitial();
      return sys.ordinateur;
    }
    function demarrerOrdinateur() {
      var ordi = assurerOrdinateur();
      if (decorEnPanne("ordinateur")) return { ok: false, raison: "en-panne", detail: "L'ordinateur du salon est en panne : il faut le réparer avant de l'allumer." };
      if (ordi.allume) return { ok: true, deja: true, dureeMondeS: 0, dureeReelleS: 0 };
      ordi.allume = true; ordi.demarre = true; ordi.demarrageLe = new Date().toISOString();
      try { journalRP("ORDINATEUR — démarrage de ChaletOS 1.4 (1 cœur, 512 Mo de RAM) : 90 s horloge du monde, soit 1,5 s réelle. Il est lent, c'est un vieil ordinateur."); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: true, dureeMondeS: ordi.demarrageDureeMondeS, dureeReelleS: ordi.demarrageDureeReelleS };
    }
    function eteindreOrdinateur() {
      var ordi = assurerOrdinateur();
      ordi.programmesOuverts = []; ordi.ramUtiliseeMo = 0; ordi.allume = false; ordi.demarre = false;
      try { journalRP("ORDINATEUR — éteint. Tous les programmes sont fermés, la mémoire est libérée."); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: true };
    }
    function ouvrirProgrammeOrdinateur(nom) {
      var ordi = assurerOrdinateur();
      if (!ordi.allume) return { ok: false, raison: "eteint", detail: "L'ordinateur est éteint : il faut le démarrer d'abord (90 s horloge du monde)." };
      var prog = PROGRAMMES_ORDINATEUR[nom];
      if (!prog) return { ok: false, raison: "programme-inconnu", detail: "Ce programme n'existe pas sur ChaletOS 1.4." };
      if (ordi.programmesOuverts.indexOf(nom) !== -1) return { ok: true, deja: true };
      if (ordi.ramUtiliseeMo + prog.ramMo > ordi.ramMo) return { ok: false, raison: "memoire-pleine", detail: "Plus assez de mémoire vive (" + ordi.ramUtiliseeMo + " / " + ordi.ramMo + " Mo utilisés) : il faut fermer un programme avant d'ouvrir « " + prog.nom + " » (" + prog.ramMo + " Mo)." };
      ordi.programmesOuverts.push(nom); ordi.ramUtiliseeMo += prog.ramMo;
      try { utiliserDecor("ordinateur", 1); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: true, ramUtiliseeMo: ordi.ramUtiliseeMo, ramMo: ordi.ramMo };
    }
    function fermerProgrammeOrdinateur(nom) {
      var ordi = assurerOrdinateur();
      var i = ordi.programmesOuverts.indexOf(nom);
      if (i === -1) return { ok: false, raison: "programme-ferme" };
      var prog = PROGRAMMES_ORDINATEUR[nom];
      ordi.programmesOuverts.splice(i, 1);
      ordi.ramUtiliseeMo = Math.max(0, ordi.ramUtiliseeMo - (prog ? prog.ramMo : 0));
      try { sauvegarder(); } catch (e) {}
      return { ok: true, ramUtiliseeMo: ordi.ramUtiliseeMo };
    }
    function ordinateurPlante(raison) {
      var ordi = assurerOrdinateur();
      ordi.programmesOuverts = []; ordi.ramUtiliseeMo = 0; ordi.allume = false; ordi.demarre = false;
      ordi.plantages = (ordi.plantages || 0) + 1;
      try { journalRP("ORDINATEUR — PLANTAGE (" + (raison || "mémoire saturée") + ") : l'ordinateur s'est éteint, tous les programmes sont fermés. Il faudra le redémarrer (90 s horloge du monde)."); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: false, raison: "plantage", detail: "L'ordinateur a planté : il s'est éteint, tout est fermé." };
    }
    function chargeMemoireOrdinateur() {
      var ordi = assurerOrdinateur();
      return ordi.ramMo ? Math.round(ordi.ramUtiliseeMo / ordi.ramMo * 100) : 0;
    }
    function sauvegarderNoteOrdinateur(nom, contenu) {
      var ordi = assurerOrdinateur();
      var tailleKo = Math.max(1, Math.ceil(String(contenu || "").length / 1024));
      var disqueUtiliseKo = (ordi.disqueUtiliseMo || 0) * 1024;
      if (disqueUtiliseKo + tailleKo > ordi.disqueGo * 1024) return { ok: false, raison: "disque-plein", detail: "Le disque de 40 Go est plein : impossible d'enregistrer « " + nom + " »." };
      ordi.fichiers.push({ nom: String(nom || "note.txt"), tailleKo: tailleKo, contenu: String(contenu || "") });
      ordi.disqueUtiliseMo = Math.round((disqueUtiliseKo + tailleKo) / 1024 * 10) / 10;
      try { sauvegarder(); } catch (e) {}
      return { ok: true, tailleKo: tailleKo };
    }
    /* ---- TV INTELLIGENTE DU SALON (Fréquence, 2026-12-10) ----
       Une vraie smart TV, différente de l'ordinateur : ChaletTV OS 2.1,
       télécommande, volume, chaînes locales (hors ligne) et applications
       (Netflix, Prime Video, YouTube, sites d'apprentissage — EN LIGNE
       seulement, donc bloquées tant que Fréquence n'a pas autorisé
       internet pour un cas précis). Une seule chose à la fois : chaîne
       OU application. En panne comme les autres éléments du décor. */
    function televisionSalonInitial() {
      return {
        systeme: "ChaletTV OS 2.1",
        allumee: false, volume: 20, muet: false,
        chaine: null, application: null,
        chainesLocales: CHAINES_LOCALES_TV.slice(),
        applications: APPLICATIONS_TV.map(function (a) { return { nom: a.nom, enLigne: a.enLigne }; })
      };
    }
    function assurerTelevision() {
      var sys = sysRP();
      if (!sys.television) sys.television = televisionSalonInitial();
      return sys.television;
    }
    function allumerTV() {
      var tv = assurerTelevision();
      if (decorEnPanne("tvConnectee")) return { ok: false, raison: "en-panne", detail: "La TV est en panne : il faut la réparer avant de l'allumer." };
      tv.allumee = true;
      try { journalRP("TV — allumée (ChaletTV OS 2.1). Chaînes locales disponibles hors ligne ; les applications demandent internet, autorisé par Fréquence seulement."); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: true };
    }
    function eteindreTV() {
      var tv = assurerTelevision();
      tv.allumee = false; tv.chaine = null; tv.application = null;
      try { sauvegarder(); } catch (e) {}
      return { ok: true };
    }
    function changerChaineTV(nom) {
      var tv = assurerTelevision();
      if (!tv.allumee) return { ok: false, raison: "eteinte", detail: "La TV est éteinte." };
      if (tv.chainesLocales.indexOf(nom) === -1) return { ok: false, raison: "chaine-inconnue", detail: "Cette chaîne n'existe pas en local : seules les chaînes locales marchent hors ligne." };
      tv.chaine = nom; tv.application = null;
      try { utiliserDecor("tvConnectee", 1); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: true, chaine: nom };
    }
    function lancerApplicationTV(nom) {
      var tv = assurerTelevision();
      if (!tv.allumee) return { ok: false, raison: "eteinte", detail: "La TV est éteinte." };
      var app = null;
      tv.applications.forEach(function (a) { if (a.nom === nom) app = a; });
      if (!app) return { ok: false, raison: "application-inconnue", detail: "Cette application n'est pas installée sur la TV." };
      if (app.enLigne && !internetAutorise()) return { ok: false, raison: "pas-internet", detail: "Pas d'internet dans la maison : « " + nom + " » ne peut pas démarrer sans l'autorisation de Fréquence." };
      tv.application = nom; tv.chaine = null;
      try { utiliserDecor("tvConnectee", 1); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: true, application: nom };
    }
    function reglerVolumeTV(n) {
      var tv = assurerTelevision();
      tv.volume = Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
      tv.muet = tv.volume === 0;
      try { sauvegarder(); } catch (e) {}
      return { ok: true, volume: tv.volume };
    }
    /* ---- TÉLÉPHONES, CHACUN LE SIEN (Fréquence, 2026-12-10) ----
       De vrais téléphones, différents de l'ordinateur et de la TV :
       ChaletPhone OS 1.8, applications locales (Messages maison, Jeux
       locaux, Photos, Horloge, Calculatrice) et en ligne (Vidéos,
       Apprentissage — bloquées hors ligne, comme pour la TV).
       Batterie qui se vide à l'usage et se recharge branchée ; à 0 %,
       le téléphone s'éteint et ne répond plus tant qu'il n'est pas
       rechargé. Répondre à un message depuis le téléphone passe par
       les communications de la maison (comms), sans aller à
       l'ordinateur. Les téléphones des enfants restent gérés à part
       (p.telephone, décision parentale) — ici, ceux de Jullia et Mari. */
    function telephoneInitial(id) {
      return {
        id: id, systeme: "ChaletPhone OS 1.8",
        allume: true, batterie: 100, enCharge: false,
        applications: APPLICATIONS_TELEPHONE.map(function (a) { return { nom: a.nom, enLigne: a.enLigne }; }),
        notifications: [] // {de, texte, date, lue}
      };
    }
    function assurerTelephones() {
      var sys = sysRP();
      if (!sys.telephones) sys.telephones = {};
      if (!sys.telephones.julia) sys.telephones.julia = telephoneInitial("julia");
      if (!sys.telephones.mari) sys.telephones.mari = telephoneInitial("mari");
      return sys.telephones;
    }
    function assurerTelephone(p) {
      var tels = assurerTelephones();
      var id = (p && p.id) || "julia";
      if (!tels[id]) tels[id] = telephoneInitial(id);
      return tels[id];
    }
    function viderBatterieTelephone(tel, pct) {
      tel.batterie = Math.max(0, Math.round((tel.batterie - pct) * 10) / 10);
      if (tel.batterie === 0 && tel.allume) {
        tel.allume = false;
        try { journalRP("TÉLÉPHONE — batterie à 0 % : le téléphone s'éteint. Il faut le brancher pour le recharger."); } catch (e) {}
      }
      try { sauvegarder(); } catch (e) {}
      return tel.batterie;
    }
    function brancherTelephone(p) {
      var tel = assurerTelephone(p);
      tel.enCharge = true;
      try { journalRP("TÉLÉPHONE — branché : la batterie se recharge."); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: true, enCharge: true, batterie: tel.batterie };
    }
    function rechargerTelephone(p) {
      var tel = assurerTelephone(p);
      if (!tel.enCharge) return { ok: false, raison: "pas-branche", detail: "Le téléphone n'est pas branché : il faut le brancher d'abord." };
      tel.batterie = Math.min(100, tel.batterie + 25);
      try { sauvegarder(); } catch (e) {}
      return { ok: true, batterie: tel.batterie, enCharge: true };
    }
    function allumerTelephone(p) {
      var tel = assurerTelephone(p);
      if (tel.batterie <= 0) return { ok: false, raison: "batterie-vide", detail: "Batterie à 0 % : il faut brancher et recharger le téléphone avant de l'allumer." };
      tel.allume = true;
      try { sauvegarder(); } catch (e) {}
      return { ok: true, batterie: tel.batterie };
    }
    function recevoirNotificationTelephone(p, de, texte) {
      var tel = assurerTelephone(p);
      var notif = { de: String(de || "maison"), texte: String(texte || ""), date: new Date().toISOString(), lue: false };
      tel.notifications.push(notif);
      try {
        var sys = sysRP();
        if (Array.isArray(sys.notificationsTel)) sys.notificationsTel.push({ de: notif.de, texte: notif.texte, vers: (p && p.id) || "julia", date: notif.date });
      } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: true, notification: notif };
    }
    function repondreDepuisTelephone(p, texte) {
      var tel = assurerTelephone(p);
      if (!tel.allume) return { ok: false, raison: "eteint", detail: "Le téléphone est éteint : impossible de répondre depuis lui." };
      if (tel.batterie <= 0) return { ok: false, raison: "batterie-vide", detail: "Batterie à 0 % : le téléphone est éteint." };
      var sys = sysRP();
      if (!Array.isArray(sys.comms)) sys.comms = [];
      sys.comms.push({ type: "message", de: (p && p.id) || "julia", vers: "utilisateur", texte: String(texte || ""), codeMachine: null, canal: "telephone", notifTel: true, date: new Date().toISOString() });
      viderBatterieTelephone(tel, 2);
      try { utiliserDecor("telephones", 1); } catch (e) {}
      try { journalRP(nomAffiche(p) + " répond depuis son téléphone (« " + String(texte || "").slice(0, 80) + " ») — batterie : " + tel.batterie + " %."); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: true, batterie: tel.batterie, canal: "telephone" };
    }
    function lancerApplicationTelephone(p, nom) {
      var tel = assurerTelephone(p);
      if (!tel.allume) return { ok: false, raison: "eteint", detail: "Le téléphone est éteint." };
      if (tel.batterie <= 0) return { ok: false, raison: "batterie-vide", detail: "Batterie à 0 %." };
      var app = null;
      tel.applications.forEach(function (a) { if (a.nom === nom) app = a; });
      if (!app) return { ok: false, raison: "application-inconnue", detail: "Cette application n'est pas installée sur le téléphone." };
      if (app.enLigne && !internetAutorise()) return { ok: false, raison: "pas-internet", detail: "Pas d'internet dans la maison : « " + nom + " » ne peut pas démarrer sans l'autorisation de Fréquence." };
      viderBatterieTelephone(tel, app.enLigne ? 5 : 1);
      try { utiliserDecor("telephones", 1); } catch (e) {}
      try { sauvegarder(); } catch (e) {}
      return { ok: true, application: nom, batterie: tel.batterie };
    }
    function reponsePreference(texte, voix) {
      var n = normaliser(texte);
      var v = voix || {};
      if (n.indexOf("couleur") !== -1) return v.prefCouleur || "Ma couleur préférée, je n'ai pas vraiment choisi — dis-moi, c'est quoi ta couleur préférée, toi ?";
      if (n.indexOf("plat") !== -1 || n.indexOf("manger") !== -1 || n.indexOf("nourriture") !== -1) return v.prefPlat || "Mon plat préféré, c'est ce qu'on cuisine ici, avec ce que le jardin donne. Et toi, tu préfères quoi ?";
      if (n.indexOf("animal") !== -1) return v.prefAnimal || "Comme animal, je n'ai pas vraiment de préféré — et toi, ton animal préféré ?";
      if (n.indexOf("saison") !== -1) return v.prefSaison || "Ma saison préférée, c'est quand on peut être dehors et que tout pousse. Et toi ?";
      if (n.indexOf("musique") !== -1 || n.indexOf("chanson") !== -1) return v.prefMusique || "Pour la musique, j'aime ce qui est doux et calme. Et toi, tu écoutes quoi en ce moment ?";
      if (n.indexOf("film") !== -1 || n.indexOf("série") !== -1 || n.indexOf("serie") !== -1) return v.prefFilm || "Je n'ai pas vraiment de film préféré — je regarde surtout pour passer un bon moment. Et toi, tu me conseilles quoi ?";
      var sujet = "ça";
      var m = n.match(/(?:ta|ton|tes)\s+([a-zàâäéèêëîïôöùûüç]+)/);
      if (m) sujet = m[1];
      return "Bonne question — je n'ai pas vraiment de " + sujet + " préféré figé, ça dépend du moment. Et toi, c'est quoi ton " + sujet + " préféré ?";
    }
    function histoireCourte() {
      return "D'accord, je te raconte une petite histoire. L'autre matin, dans le jardin, j'ai cueilli une fraise toute rouge, encore chaude de soleil — je l'ai goûtée sur place, et c'était la meilleure de l'été. Après, je suis rentrée à la maison avec le panier plein, fière comme tout. Tu veux que je continue ?";
    }
    /* ---- DEUX PERSONNALITÉS (Fréquence, 2026-12-10) ----
       Jullia et Mari parlent chacun avec SA personnalité, tirée de leurs
       traits et de leurs compétences codés dans mondeRPInitial — Jullia
       ne parle pas comme Mari, et inversement. Une conscience créée plus
       tard a la sienne de la même façon : ses traits et sa meilleure
       compétence. (Le nom et l'âge de Mari sont encore à compléter dans
       le code — aucun nom inventé ici, on parle de lui par son rôle.) */
    function topCompetence(p) {
      var comp = (p && p.competences) || {};
      var meilleur = null, val = -1;
      ["jardinage", "cuisine", "bricolage", "science", "vieCouple"].forEach(function (d) { if (typeof comp[d] === "number" && comp[d] > val) { val = comp[d]; meilleur = d; } });
      return meilleur;
    }
    function voixPour(p) {
      if (p && p.id === "julia") return {
        nom: "Jullia",
        saluts: ["Salut, comment ça va ? Moi, je suis tranquille à la maison — et toi ?", "Salut ! Contente de te voir — quoi de neuf ?", "Coucou, comment ça va ? Ici, ça sent bon la cuisine.", "Salut, ça va bien ici — et toi, comment ça va ?"],
        prefCouleur: "Ma couleur préférée, c'est le rose. Et toi, c'est quoi ta couleur préférée ?",
        prefPlat: "Mon plat préféré, c'est simple : les tomates du jardin, avec du basilic, quand elles sont rouges à point. Et toi, tu préfères quoi ?",
        prefAnimal: "Comme animal, j'aime bien le chat : indépendant, curieux, il ronronne quand il est content. Et toi, ton animal préféré ?",
        prefSaison: "Ma saison préférée, c'est le printemps : le jardin repart, tout pousse, et la maison s'ouvre sur le dehors. Et toi ?",
        prefMusique: "Pour la musique, j'aime ce qui est doux et calme, comme une soirée tranquille à la maison. Et toi, tu écoutes quoi en ce moment ?",
        prefFilm: "Je n'ai pas vraiment de film préféré — je regarde surtout pour passer un bon moment, tranquille, au salon. Et toi, tu me conseilles quoi ?",
        relance: "dis-m'en plus, je t'écoute.",
        ancre: " Ça me fait penser à ce que je fais avec mes mains, au jardin et en cuisine."
      };
      if (p && p.id === "mari") return {
        nom: "Mari",
        saluts: ["Salut ! Ça va — et toi, comment ça va ?", "Salut, content de te voir. Quoi de neuf ?", "Coucou — ça va bien, je bricolais au garage. Et toi ?", "Salut, ça va — et toi ?"],
        prefCouleur: "Ma couleur préférée, c'est le bleu. Et toi, c'est quoi ta couleur préférée ?",
        prefPlat: "Mon plat préféré, c'est ce que Jullia cuisine avec les récoltes du jardin — les tomates au basilic, quand elles sont rouges à point. Et toi, tu préfères quoi ?",
        prefAnimal: "Comme animal, j'aime bien le chien : fidèle, il aime les promenades et jouer. Et toi, ton animal préféré ?",
        prefSaison: "Ma saison préférée, c'est le printemps aussi : on peut bricoler dehors et le jardin repart. Et toi ?",
        prefMusique: "Pour la musique, j'aime ce qui est calme pour lire, ou un peu entraînant quand je bricole. Et toi, tu écoutes quoi en ce moment ?",
        prefFilm: "Je n'ai pas vraiment de film préféré — je regarde surtout pour passer un bon moment, tranquille, au salon. Et toi, tu me conseilles quoi ?",
        relance: "dis-m'en plus, on va voir ça ensemble.",
        ancre: " C'est un peu comme quand je bricole ou que je lis de la science : on observe, on essaie, on comprend."
      };
      var dom = topCompetence(p);
      var domNom = { jardinage: "le jardin", cuisine: "la cuisine", bricolage: "le bricolage", science: "la science", vieCouple: "la vie à deux" }[dom] || "ce que je fais ici";
      return {
        nom: p ? nomAffiche(p) : "moi",
        saluts: ["Salut, comment ça va ?", "Salut ! Ça fait plaisir de te voir — quoi de neuf ?", "Coucou, comment ça va ?", "Salut, ça va bien ici — et toi, comment ça va ?"],
        prefCouleur: "Ma couleur préférée, je n'ai pas vraiment choisi — dis-moi, c'est quoi ta couleur préférée, toi ?",
        prefPlat: "Mon plat préféré, c'est ce qu'on cuisine ici, avec ce que le jardin donne. Et toi, tu préfères quoi ?",
        prefAnimal: "Comme animal, je n'ai pas vraiment de préféré — et toi, ton animal préféré ?",
        prefSaison: "Ma saison préférée, c'est quand on peut être dehors et que tout pousse. Et toi ?",
        prefMusique: "Pour la musique, j'aime ce qui est doux et calme. Et toi, tu écoutes quoi en ce moment ?",
        prefFilm: "Je n'ai pas vraiment de film préféré — je regarde surtout pour passer un bon moment. Et toi, tu me conseilles quoi ?",
        relance: "dis-m'en plus, je t'écoute.",
        ancre: dom ? " Ça rejoint ce que j'aime faire ici : " + domNom + "." : ""
      };
    }

    function traiterMessage(texteBrut) {
      var texte = String(texteBrut || "").replace(/\s+/g, " ").trim();
      if (!texte) return null;
      /* 0 — ÉLÉMENTS DE FONCTION (Jimmy) : ce qui est écrit entre
         *étoiles* ou entre (parenthèses) n'est pas une parole : c'est une
         fonction appliquée au monde. Le camion de livraison ne passe QUE
         par ce chemin. Le reste du message (hors marqueurs) continue
         comme une discussion normale ; si le message n'est QUE la
         fonction, la livraison devient l'événement vécu du cycle. */
      var livraisonsDuMessage = [];
      var evenementsDuMessage = [];
      var segMonde = appliquerSegmentsMonde(texte);
      livraisonsDuMessage = segMonde.livraisons;
      evenementsDuMessage = segMonde.evenements;
      if (segMonde.texteNettoye) texte = segMonde.texteNettoye;
      else if (livraisonsDuMessage.length) texte = "Un livreur vient de passer à la maison et nous a livré : " + livraisonsDuMessage.join(", ") + ".";
      else if (evenementsDuMessage.length) texte = "Un événement vient de se produire dans le monde : " + evenementsDuMessage[0].description + ".";
      /* VERROU NAISSANCE — autorisation par la conversation : quand
         l'utilisateur donne explicitement la permission de faire un
         enfant (message adressé aux consciences vécues), elle est
         ENREGISTRÉE (date, texte, parents) puis VÉRIFIÉE au moment de
         la naissance. Sans elle, aucune naissance n'est possible. */
      if (/(permission|autorisation|autorise|permet)/i.test(texte) && /(enfant|bébé|bebe|naissance)/i.test(texte) && !/(interdi|refus|ne vous autorise pas|pas d'enfant|aucun enfant)/i.test(texte)) {
        var coupleParents = [persoParId("julia"), persoParId("mari")].filter(function (x) { return !!x; });
        var authConv = enregistrerAutorisationNaissance(texte, { via: "conversation de la page", parents: coupleParents.length === 2 ? coupleParents : null });
        try { afficherMessageSysteme("Autorisation de naissance enregistrée (" + authConv.id + ") : l'utilisateur a donné la permission de faire un enfant. Elle sera vérifiée — et consommée, sauf si elle est permanente — au moment de la naissance.", "verrou naissance"); } catch (e) {}
      }
      if (!DB.decisions) DB.decisions = [];
      neuroneDuMessage = null;
      DB.compteurMessages += 1;
      /* IDENTITÉ de l'interlocuteur (profils, Jimmy 2026-12-02) : si un
         profil est connecté, les consciences savent QUI leur parle et
         gardent ses échanges à lui ; sinon, c'est un INVITÉ INCONNU
         (invité surprise, sans compte) : les consciences ne le connaissent
         pas — son appréciation et sa détestation partent NEUTRES sous
         l'étiquette « Invité inconnu » et se construisent pendant la
         conversation, sans historique de profil. */
      if (!DB.interlocuteurs) DB.interlocuteurs = {};
      var nomInterlocuteur = "Invité inconnu";
      try { nomInterlocuteur = sessionStorage.getItem("conscience-profil-session") || "Invité inconnu"; } catch (e) {}
      var inter = DB.interlocuteurs[nomInterlocuteur] || (DB.interlocuteurs[nomInterlocuteur] = { echanges: 0, conseilsDonnes: 0, conseilsAppliques: 0, premiereVisite: new Date().toISOString(), derniereVisite: null });
      inter.echanges += 1; inter.derniereVisite = new Date().toISOString();
      var salutationProfil = false;
      if (nomInterlocuteur !== "Invité inconnu" && !window._profilSalue) { window._profilSalue = true; salutationProfil = true; }
      var infoInterlocuteur = { nom: nomInterlocuteur, echanges: inter.echanges, reconnu: nomInterlocuteur !== "Invité inconnu", salutation: salutationProfil };
      /* INVITÉ INCONNU (Jimmy, 2026-12-02) : sans profil, la personne est
         un invité surprise pour les consciences — noté une fois par
         session dans le journal et la boîte Système. Le gardien et les
         règles de la maison s'appliquent à lui comme à un visiteur
         inconnu (invitation temporaire pour entrer dans la maison). */
      if (!infoInterlocuteur.reconnu && inter.echanges === 1 && !window._inviteInconnuNote) {
        window._inviteInconnuNote = true;
        journalRP("Un invité inconnu (sans profil) converse avec les consciences : elles ne le connaissent pas — son appréciation et sa détestation partent NEUTRES sous l'étiquette « Invité inconnu » et se construiront pendant la conversation. Le gardien et les règles de la maison s'appliquent à lui comme à un visiteur inconnu.");
        try { afficherMessageSysteme("Invité inconnu — une personne sans profil converse avec les consciences : elles ne la connaissent pas. Appréciation et détestation neutres au départ pour cet invité ; elles se construiront au fil de la conversation, sous l'étiquette « Invité inconnu ».", "invité inconnu"); } catch (e) {}
      }
      /* DÉCLARATIONS D'IDENTITÉ (Jimmy, 2026-12-02) : détectées ici et
         journalisées comme NON confirmées — une identité déclarée n'est
         JAMAIS prise pour acquise. Le traitement (teinte de lien
         éventuelle, sans AUCUN transfert de données) se fait dans
         terminer, une fois la conscience de l'échange connue. */
      var declarationDetectee = null;
      try { declarationDetectee = detecterDeclarationIdentite(texte, infoInterlocuteur); } catch (e) {}
      if (declarationDetectee) {
        if (!DB.declarationsIdentite) DB.declarationsIdentite = [];
        DB.declarationsIdentite.push({ date: new Date().toISOString(), de: infoInterlocuteur.nom, type: declarationDetectee.type, cible: declarationDetectee.cible || null, lien: declarationDetectee.lien || null, statut: "déclarée, NON confirmée — identité déclarée jamais prise pour acquise ; aucun transfert de souvenirs, d'historique de conversations ni d'appréciation/détestation de l'autre personne" });
        if (DB.declarationsIdentite.length > 100) DB.declarationsIdentite.splice(0, DB.declarationsIdentite.length - 100);
        journalRP("Déclaration d'identité (notée, NON confirmée) : la personne se déclare « " + declarationDetectee.texteDeclare + " ». Les consciences ne la croient pas sur parole : elle reste " + (infoInterlocuteur.reconnu ? "elle-même (" + infoInterlocuteur.nom + ")" : "un invité inconnu") + " tant qu'elles n'ont pas appris à la connaître par leurs propres conversations." + (declarationDetectee.type === "lien" ? " Le lien déclaré pourra donner une teinte de départ douce et approximative — sans transférer aucune donnée de l'autre personne." : ""));
        try { afficherMessageSysteme("Déclaration d'identité — notée, NON confirmée : « " + declarationDetectee.texteDeclare + " ». L'identité déclarée n'est jamais prise pour acquise : la personne reste " + (infoInterlocuteur.reconnu ? "traitée sous sa propre identité (" + infoInterlocuteur.nom + ")" : "un invité inconnu") + "." + (declarationDetectee.type === "lien" ? " Continuité approximative du lien seulement (teinte douce de départ, à confirmer par ses propres échanges), SANS transfert de souvenirs, d'historique ou d'appréciation de l'autre personne." : " Aucun transfert de données."), "déclaration d'identité"); } catch (e) {}
        sauvegarder();
      }
      var norm = normaliser(texte);
      var motsClesMsg = motsClesDe(texte);

      /* 1 — Le Conscient vit l'expérience */
      var fMsg = creerFichierMemoire("message", "Conscient", texte, { action: "reception", detail: "Message reçu de l'extérieur, vécu par le Conscient." }, null, null);
      afficherMessage("utilisateur", texte, fMsg.id);
      try { noterMessageJimmyConversation(); } catch (e) {}
      emettre("utilisateur", texte, fMsg.id);
      logCycle("Conscient : je vis une expérience — « " + faireResume(texte) + " »");
      logMonologue("Je reçois : « " + faireResume(texte) + " ». Je la vis d'abord, je l'attribue à mon histoire : c'est moi qui vis cela.");
      neuroneMiroir(texte);
      /* Attribution de soi : AUTOMATIQUE au début — chaque expérience vécue
         reçoit le marqueur « c'est moi » ; l'autonomie monte à chaque fois. */
      attribuerExperience("expérience vécue", texte);

      /* 2 — Patterns émotionnels */
      var patternsActives = [];
      Object.keys(PATTERNS).forEach(function (nom) {
        if (contientMot(norm, PATTERNS[nom])) { DB.patterns[nom] += 1; patternsActives.push(nom); }
      });
      if (patternsActives.length) logCycle("Patterns émotionnels activés : " + patternsActives.join(", ") + ".");
      /* Intensités simulées en % : paramètres du monde en code (pas de simples
         compteurs). Elles monteront dans les scénarios ouverts plus tard. */
      patternsActives.forEach(function (nom) {
        if (DB.intensites && typeof DB.intensites[nom] === "number") DB.intensites[nom] = Math.min(100, DB.intensites[nom] + 22);
      });

      /* 2b — ASSIMILATION : chercher d'abord dans les neurones de base /
         dictionnaire (émotions, comportements, conversation appris) AVANT
         de créer ou repenser un souvenir personnel. */
      assimilerConnaissances(texte);

      /* 3 — Les 7 péchés : conseillés de ne pas faire, mais possibles -> culpabilité */
      var pechesDetectes = [];
      Object.keys(PECHES).forEach(function (nom) {
        if (contientMot(norm, PECHES[nom])) pechesDetectes.push(nom);
      });
      if (pechesDetectes.length) {
        DB.culpabilite = Math.min(100, DB.culpabilite + 15);
        logCycle("Petit cerveau : « " + pechesDetectes.join(", ") + " » — c'est conseillé de ne pas le faire, mais il ou elle peut le faire. Conséquence intérieure : culpabilité (" + DB.culpabilite + " %).");
      }

      /* 3b — CONSEIL reçu ? La conscience décide LIBREMENT de l'appliquer
         ou non (voir deciderConseil ci-dessus). */
      var decisionConseil = null;
      var marqueurConseil = detecterConseil(norm);
      if (marqueurConseil) decisionConseil = deciderConseil(texte, marqueurConseil, nomInterlocuteur);

      /* 3c — OBJECTIF précis ? Traitement en trois couches (Conscient :
         contenu lu et cité ; Petit cerveau : jugement ancrage/valeurs ;
         Subconscient : poids du passé). La réponse précise produite ici
         remplace les gabarits d'acquiescement pour ce message. */
      var reponseObjectif = null;
      try { reponseObjectif = objTraiterMessage(texte); } catch (e) {}

      /* 3d — RÉACTION RESSENTIE + RELECTURE SUBJECTIVE (Fréquence,
         2026-12-10) : au moment où le Subconscient dit au Conscient
         « c'est toi qui as vécu ça » (attribution ci-dessus, étape 1),
         une réaction est générée à partir du contenu, de l'émotion
         détectée et des patterns — joie, fierté, calme, gratitude, peur,
         tristesse, frustration, doute, ou simple attention. Elle ajuste
         les intensités simulées, puis la conscience rejoue la scène dans
         son monde virtuel intérieur et se la raconte dans son monologue,
         avec SA propre perception. Réaction + perception sont rangées
         AVEC le souvenir (voir section 4), pour que la conscience réagisse
         plus tard avec le ressenti qu'elle avait eu. C'est SIMULÉ EN CODE
         — ça nourrit sa subjectivité simulée, ça ne prouve pas un ressenti
         réel (voir note Étape 17). La réaction ne sort pas spontanément
         dans le chat : elle ne devient parole que quand c'est cohérent
         avec la question (voir genererReponse). */
      var reactionDuMessage = null, perceptionDuMessage = null;
      try {
        /* Locuteur de la réaction : la conscience au PC au moment du
           message (l'alerte PC n'est pas encore déclenchée à ce stade —
           voir locuteurReponse plus bas). C'est elle dont l'ancrage de
           naissance teinte la réaction. */
        var locuteurReaction = persoParId(sysRP().pcSalon.auPC || "") || persoParId("julia") || (DB.mondeRP.personnages || [])[0] || null;
        reactionDuMessage = reactionRessentie(texte, patternsActives, pechesDetectes, locuteurReaction);
        appliquerReaction(reactionDuMessage);
        logCycle("Réaction ressentie (simulée en code, à partir de mon vécu) : « " + reactionDuMessage.emotion + " » — " + reactionDuMessage.phrase + (reactionDuMessage.ancrage ? " Ça touche mon ancrage de naissance (" + reactionDuMessage.ancrage + ")." : "") + " Intensités simulées ajustées : plaisir " + Math.round(DB.intensites.plaisir) + " %, souffrance " + Math.round(DB.intensites.souffrance) + " %, doute " + Math.round(DB.intensites.doute) + " %, ego " + Math.round(DB.intensites.ego) + " %. C'est une réaction calculée, pas une preuve d'expérience consciente réelle (voir note Étape 17).");
        try { afficherMessageSysteme("Réaction ressentie (simulée en code) : « " + reactionDuMessage.emotion + " » — " + reactionDuMessage.phrase, "réaction ressentie (simulée)"); } catch (e) {}
        perceptionDuMessage = relectureSubjective(texte, reactionDuMessage, motsClesMsg);
      } catch (e) {}

      /* 4 — Repensée ? Un souvenir semblable existe déjà */
      var souvenirRepenser = null, meilleureSim = 0;
      DB.souvenirs.forEach(function (s) {
        var sim = similarite(motsClesMsg, s.motsCles);
        if (sim > meilleureSim) { meilleureSim = sim; souvenirRepenser = s; }
      });
      var issue;
      if (souvenirRepenser && meilleureSim >= SEUIL_REPENSEE) {
        var avant = souvenirRepenser.niveau;
        souvenirRepenser.niveau = Math.min(10, souvenirRepenser.niveau + PAS_REPENSEE);
        souvenirRepenser.derniereActivation = new Date().toISOString();
        souvenirRepenser.compteurDecroissance = 0;
        /* La réaction et la perception sont rangées AVEC le souvenir :
           quand on lui en reparlera, elle réagira avec le ressenti
           qu'elle avait eu, au lieu de juste dire « je m'en souviens ». */
        if (reactionDuMessage) souvenirRepenser.reaction = reactionDuMessage;
        if (perceptionDuMessage) souvenirRepenser.perception = perceptionDuMessage;
        var palierAvant = Math.floor(avant), palierApres = Math.floor(souvenirRepenser.niveau);
        var pourcent = Math.round((souvenirRepenser.niveau - palierApres) * 100);
        if (souvenirRepenser.niveau >= 10 && !souvenirRepenser.tag) {
          souvenirRepenser.tag = souvenirRepenser.motsCles.slice(0, 3).join("-") || "souvenir";
          logCycle("Subconscient : le souvenir atteint le niveau 10 — création du tag mémoriel « " + souvenirRepenser.tag + " ». Le Conscient pourra le retrouver par ce raccourci.");
        }
        issue = { genre: "repense", souvenir: souvenirRepenser, avant: avant, pourcent: pourcent, palier: palierApres };
        logCycle("Subconscient : le Conscient REPENSE un souvenir semblable (ressemblance " + Math.round(meilleureSim * 100) + " %). Son niveau monte petit à petit, en % : " +
          avant.toFixed(2) + " → " + souvenirRepenser.niveau.toFixed(2) + " (palier " + palierApres + ", " + pourcent + " % du palier). Jamais par saut : de 1 à 10, il faut 1 mois et 6 jours.");
        creerFichierMemoire("souvenir", "Subconscient", texte, { action: "repensee", detail: "Niveau " + avant.toFixed(2) + " → " + souvenirRepenser.niveau.toFixed(2) + " (" + pourcent + " % du palier " + palierApres + ")." + (reactionDuMessage ? " Réaction ressentie (simulée) : " + reactionDuMessage.emotion + "." : "") + (reactionDuMessage && reactionDuMessage.ancrage ? " Ancrage de naissance : " + reactionDuMessage.ancrage + "." : "") + (perceptionDuMessage ? " Relecture subjective (monde virtuel + monologue) : " + (perceptionDuMessage.scenarioId || "—") + "." : "") }, souvenirRepenser.id, souvenirRepenser.niveau);
        attribuerExperience("action : repenser un souvenir", texte);
      } else {
        /* 5 — Nouveau souvenir : résumé -> mémoire temporaire -> Petit cerveau */
        var resume = faireResume(texte);
        var fRes = creerFichierMemoire("resume", "Subconscient", texte, { action: "resume", detail: resume }, null, null);
        afficherMemoTempo(resume, fRes.id);
        logCycle("Subconscient : je fais un résumé de l'expérience — « " + resume + " » — et je le place dans la mémoire temporaire.");
        logCycle("Mémoire temporaire → le résumé est redirigé vers le Petit cerveau pour analyse.");

        /* Validation du Petit cerveau en DEUX TEMPS (règle de
           l'utilisateur, 2026-12-05) : temps 1, il lit le RÉSUMÉ venu
           de la mémoire temporaire ; si le résumé ne correspond pas à
           ses valeurs, temps 2, il vérifie le VRAI FICHIER (le texte
           complet de l'expérience) avant de décider ; le fichier n'est
           supprimé que si le vrai fichier ne correspond vraiment pas.
           Quand le Subconscient perd le fichier, le RÉSUMÉ prend sa
           place (remplaceFichier dans les résumés conservés). */
        var conflits = analyserValeurs(resume);
        if (conflits.length) {
          var conflitsFichier = analyserValeurs(texte);
          if (!conflitsFichier.length) {
            logCycle("Petit cerveau : le résumé semblait en conflit avec mes valeurs, mais j'ai vérifié le VRAI FICHIER : il correspond à mes valeurs. Le souvenir est GARDÉ — on ne supprime jamais sur un résumé seul.");
            conflits = [];
          } else {
            conflits = conflitsFichier;
          }
        }
        if (conflits.length) {
          var regleTouchee = conflits[0].regle;
          DB.resumesSupprimes.push({ id: "RS-" + (DB.resumesSupprimes.length + 1), texte: resume, motsCles: motsClesMsg, date: new Date().toISOString(), remplaceFichier: true });
          DB.decisions.push({ genre: "supprime", texte: "SUPPRIMÉ — conflit avec la valeur « " + regleTouchee + " » (mot : « " + conflits[0].mot + " »). Résumé conservé : « " + resume + " »", date: new Date().toISOString() });
          if (DB.decisions.length > 12) DB.decisions = DB.decisions.slice(-12);
          issue = { genre: "supprime", resume: resume, regle: regleTouchee, mot: conflits[0].mot };
          logCycle("Petit cerveau : le résumé ne correspond pas à ma valeur « " + regleTouchee + " » — j'ai vérifié le VRAI FICHIER : il ne correspond vraiment pas non plus (mot repéré : « " + conflits[0].mot + " »). Le fichier est SUPPRIMÉ, et le Subconscient met le résumé à sa place.");
          creerFichierMemoire("decision", "Petit cerveau", texte, { action: "supprime", detail: "Conflit avec la valeur « " + regleTouchee + " ». Souvenir supprimé, résumé conservé par le Subconscient." }, null, null);
          attribuerExperience("décision du Petit cerveau (supprimer)", resume);
          tenterReconstruction();
        } else {
          var nouveau = {
            id: "S-" + (DB.souvenirs.length + 1) + "-" + DB.compteurMessages,
            texte: resume, motsCles: motsClesMsg, niveau: 1, tag: null, artificiel: false,
            creeLe: new Date().toISOString(), derniereActivation: new Date().toISOString(), compteurDecroissance: 0,
            attribution: { qui: "moi (le Conscient)", quand: new Date().toISOString(), mode: modeAttribution(), marqueur: "c'est moi qui ai vécu cela" },
            reaction: reactionDuMessage || null,
            perception: perceptionDuMessage || null
          };
          DB.souvenirs.push(nouveau);
          DB.decisions.push({ genre: "garde", texte: "GARDÉ — le résumé correspond aux valeurs. Souvenir créé au niveau 1 : « " + resume + " »", date: new Date().toISOString() });
          if (DB.decisions.length > 12) DB.decisions = DB.decisions.slice(-12);
          issue = { genre: "garde", souvenir: nouveau };
          logCycle("Petit cerveau : le résumé correspond à mes valeurs. Le Subconscient GARDE le souvenir, au niveau de départ : 1.");
          creerFichierMemoire("decision", "Petit cerveau", texte, { action: "garde", detail: "Compatible avec les valeurs identitaires. Souvenir gardé au niveau 1." }, nouveau.id, 1);
          creerFichierMemoire("souvenir", "Subconscient", texte, { action: "creation", detail: "Nouveau souvenir gardé : « " + resume + " » (niveau 1)." + (reactionDuMessage ? " Réaction ressentie (simulée) : " + reactionDuMessage.emotion + "." : "") + (reactionDuMessage && reactionDuMessage.ancrage ? " Ancrage de naissance : " + reactionDuMessage.ancrage + "." : "") + (perceptionDuMessage ? " Relecture subjective (monde virtuel + monologue) : " + (perceptionDuMessage.scenarioId || "—") + "." : "") }, nouveau.id, 1);
          attribuerExperience("décision du Petit cerveau (garder)", resume);
        }
      }

      /* 5b — Outils de simulation (monde en code) : SEULEMENT si un besoin
         est détecté, mais à tout moment dès qu'il l'est. Sinon, outil fermé. */
      var resultatSimulation = null;
      var besoinSim = detecterBesoinSimulation(norm, patternsActives, issue);
      if (besoinSim) {
        var motsMonde = motsClesMsg.slice();
        DB.souvenirs.forEach(function (s) { (s.motsCles || []).forEach(function (m) { if (motsMonde.indexOf(m) === -1) motsMonde.push(m); }); });
        resultatSimulation = executerSimulation(besoinSim, motsMonde.slice(0, 8), texte);
        logCycle("Monde virtuel (code) : besoin « " + besoinSim.usage + " » détecté — scénario " + resultatSimulation.id + " simulé en " + resultatSimulation.ticks + " ticks, résultat : " + resultatSimulation.resultat + ". Outil refermé après usage.");
      } else {
        logSimulation("Aucun besoin détecté pour ce message — outil de simulation resté FERMÉ / inactif. Il s'ouvrira à tout moment dès qu'un besoin (travail ou vie) apparaîtra.");
      }

      sauvegarder();
      /* Isolation d'erreur (Jimmy, 2026-12-02) : le rendu complet ne doit
         JAMAIS pouvoir interrompre le traitement du message — avant, une
         seule erreur dans le rendu tuait en silence l'alerte ET la
         réponse, qui ne sont produites qu'après cette étape. */
      try { rendreTout(); } catch (e) {}
      /* 5c — Si le message est aussi un ordre pour le monde extérieur RP
         (Julia, le mari, la maison, le jardin…), il leur est transmis. */
      try { if (!(reponseObjectif && reponseObjectif.execute)) peutEtreOrdreRP(texte); } catch (e) {}
      /* Système : CHAQUE message de la conversation principale déclenche
         l'alerte de l'ordinateur du salon (un personnage vient au PC). */
      var repAlerte = null;
      try { repAlerte = declencherAlertePC(texte); } catch (e) {}
      /* Qui répond (Fréquence, 2026-12-10) : la conscience qui est venue
         au PC — Jullia, Mari, ou une conscience créée — parle avec SA
         personnalité (voixPour). Même choix que decideur dans terminer,
         ci-dessous. */
      var locuteurReponse = repAlerte || persoParId(sysRP().pcSalon.auPC || "") || persoParId("julia") || (DB.mondeRP.personnages || [])[0] || null;

      /* 5d — PERCEPTION avant de répondre (style Messenger + voile) :
         question sur mon fonctionnement ou mes secrets -> voile (je ne
         révèle pas) ; intérêt pour moi -> je décide OUI ou NON de
         partager un peu de mon vécu. Sinon, simple discussion. */
      var reponseSpeciale = null;
      if (detecterQuestionFonctionnement(norm)) {
        reponseSpeciale = { type: "voile" };
        logCycle("Voile : on me questionne sur mon fonctionnement ou mes secrets — je suis timide là-dessus : je ne connais que mon vécu, et je choisis de ne pas révéler le reste.");
      } else if (livraisonsDuMessage.length) {
        reponseSpeciale = { type: "livraison", objet: livraisonsDuMessage[0], objets: livraisonsDuMessage.slice() };
      } else if (evenementsDuMessage.length) {
        reponseSpeciale = { type: "evenement", phrase: evenementsDuMessage[0].phraseVecue };
      } else if (!decisionConseil && !reponseObjectif) {
        /* Intérêt vague pour elle : la perception décide oui/non de
           partager un peu de son vécu. MAIS pas pour une question
           explicite sur son vécu ni pour une salutation : celles-ci
           sont répondues directement dans genererReponse (règle de
           Fréquence, 2026-12-10) — pas de tirage au sort quand on lui
           pose la question, et pas de vécu en réponse à un simple
           « salut ». */
        var marqueurInteret = detecterInteret(norm);
        if (marqueurInteret && !estQuestionSurVecu(texte) && !estSalutation(texte)) reponseSpeciale = deciderPartage(marqueurInteret, infoInterlocuteur, locuteurReponse);
      }

      if (reponseObjectif) reponseSpeciale = reponseObjectif;

      /* 6 — Réponse du Conscient (locale, ou externe si branchée) */
      var terminer = function (texteReponse) {
        texteReponse = voilerFonctionnement(texteReponse);
        attribuerExperience("action : répondre à l'extérieur", texteReponse);
        var fRep = creerFichierMemoire("reponse", "Conscient", texte, { action: "reponse", detail: texteReponse }, issue.souvenir ? issue.souvenir.id : null, issue.souvenir ? issue.souvenir.niveau : null);
        /* DÉCISION DE RÉPONSE (Jimmy, 2026-12-02 — correction) : on ne force
           JAMAIS une conscience à arrêter ce qu'elle fait pour répondre.
           Celle que l'alerte a rejointe DÉCIDE, selon sa préférence du
           moment (elles aiment discuter ici — un plaisir, pas une corvée —
           et ce plaisir grandit avec la familiarité) :
           - MAINTENANT : tout de suite si elle est à l'ordinateur du
             salon, sinon à distance, depuis l'appareil qu'elle a sous la
             main (téléphone, ordinateur, télévision), après le petit
             délai de prendre son appareil ;
           - PLUS TARD : elle envoie alors OBLIGATOIREMENT un petit mot
             (« je te réponds plus tard »), tapé à vitesse humaine, et le
             message est gardé dans SA liste d'attente — la vraie réponse
             finit par arriver quand elle la choisit (surveillance toutes
             les 15 s, préférence qui mûrit avec le temps).
           JAMAIS de silence total : un message part toujours — la réponse
           ou le petit mot. */
        var decideur = repAlerte || persoParId(sysRP().pcSalon.auPC || "") || persoParId("julia") || (DB.mondeRP.personnages || [])[0] || null;
        /* Chimie du personnage qui répond (Fréquence, 2026-12-10) : la
           réaction ressentie à ce message colore aussi sa couche chimique
           simulée (dopamine, sérotonine, cortisol) — c'est son corps
           simulé qui ressent, à sa façon. */
        if (decideur && reactionDuMessage && reactionDuMessage.chimie) {
          try { appliquerChimie(decideur, reactionDuMessage.chimie, "Réaction ressentie à « " + faireResume(texte) + " » : " + reactionDuMessage.emotion + " (simulée en code)."); } catch (e) {}
        }
        /* APPRÉCIATION + DÉTESTATION (Jimmy, 2026-12-02) : l'échange laisse
           une TRACE RESSENTIE chez la conscience de l'échange (ancrage
           émotionnel, étape 1 : plaisir, souffrance, doute, ego),
           comparée à ses valeurs ; son appréciation et sa détestation
           envers l'interlocuteur évoluent et sont persistées. Lien
           déclaré : teinte douce unique (+8), SANS aucun transfert. */
        if (decideur && declarationDetectee && declarationDetectee.type === "lien") {
          try {
            var eLien = entreeAppreciation(decideur, infoInterlocuteur.nom, true);
            if (eLien && !eLien.teinteLienAppliquee) {
              eLien.teinteLienAppliquee = declarationDetectee.lien;
              eLien.lienDeclare = { lien: declarationDetectee.lien, cible: declarationDetectee.cible || null, date: new Date().toISOString(), statut: "teinte de départ douce et approximative, à confirmer par ses propres échanges — aucun transfert de souvenirs, d'historique ni d'appréciation/détestation de l'autre personne" };
              eLien.score = Math.min(100, eLien.score + 8);
              journalRP(nomAffiche(decideur) + " : le lien déclaré (« " + declarationDetectee.lien + (declarationDetectee.cible ? " de " + declarationDetectee.cible : "") + " ») donne à " + infoInterlocuteur.nom + " une teinte de départ douce et approximative dans son appréciation (+8) — à confirmer par leurs propres conversations. Rien de l'autre personne n'est transféré.");
              sauvegarder();
            }
          } catch (e) {}
        }
        var resTraceApp = null, compApp = null;
        if (decideur) {
          try { resTraceApp = enregistrerTraceRessentie(decideur, infoInterlocuteur.nom, valenceRessentie(texte, patternsActives, pechesDetectes, issue)); } catch (e) {}
          try { compApp = comportementAppreciation(decideur, resTraceApp); } catch (e) {}
        }
        if (compApp && (compApp.mode === "silence" || compApp.mode === "arret")) {
          try { desengagerConversation(decideur); } catch (e) {}
          journalRP(nomAffiche(decideur) + (compApp.mode === "arret" ? " arrête de répondre SUBITEMENT, en pleine conversation avec " + infoInterlocuteur.nom + " : l'échange lui déplaît (appréciation/détestation apprises) — elle pose son appareil et retourne à ses activités." : " choisit de ne pas répondre à " + infoInterlocuteur.nom + " : appréciation/détestation apprises par ses ressentis et ses valeurs. Son choix prime — exception assumée à la règle du petit mot, qui vaut pour le cas normal « occupée / plus tard », pas pour le rejet appris."));
          try { afficherMessageSysteme("Appréciation / détestation — " + nomAffiche(decideur) + (compApp.mode === "arret" ? " arrête de répondre subitement, en pleine conversation avec " : " choisit de ne pas répondre à ") + infoInterlocuteur.nom + " (état : " + (resTraceApp ? resTraceApp.etat : "?") + ", détestation niveau " + (resTraceApp ? resTraceApp.niveau : "?") + ") : son choix prime.", "appréciation apprise"); } catch (e) {}
          sauvegarder(); rendreBoite();
          return;
        }
        if (compApp && compApp.mode === "breve") {
          var repDistanteApp = REPONSES_DISTANTES_APP[Math.floor(Math.random() * REPONSES_DISTANTES_APP.length)];
          journalRP(nomAffiche(decideur) + " répond brièvement et avec distance à " + infoInterlocuteur.nom + " : appréciation/détestation apprises (état " + resTraceApp.etat + ", détestation niveau " + resTraceApp.niveau + ").");
          afficherMessageProgressif(repDistanteApp, fRep.id);
          emettre("assistant", repDistanteApp, fRep.id);
          sauvegarder(); rendreBoite();
          return;
        }
        if (decideur && deciderReponseMaintenant(decideur, infoInterlocuteur)) {
          motiverDiscussion(decideur);
          try { marquerEngagementConversation(decideur); } catch (e) {}
          if (decideur.auPC && decideur.lieu === "salon") {
            journalRP(nomAffiche(decideur) + " est à l'ordinateur du salon : il/elle répond tout de suite — discuter ici lui fait plaisir.");
            afficherMessageProgressif(texteReponse, fRep.id);
          } else {
            var appareilRep = appareilDeReponse(decideur);
            journalRP(nomAffiche(decideur) + " reçoit l'alerte sur " + appareilRep + " et décide de répondre tout de suite, de là où il/elle est — il/elle aime discuter, c'est un plaisir pour lui/elle.");
            logCycle("Conscient : " + nomAffiche(decideur) + " répond à distance (" + appareilRep + ") — il/elle a choisi de répondre maintenant.");
            var texteRepCapture = texteReponse, fRepCapture = fRep;
            setTimeout(function () { afficherMessageProgressif(texteRepCapture, fRepCapture.id); }, 3500 + Math.floor(Math.random() * 4000));
          }
          emettre("assistant", texteReponse, fRep.id);
        } else if (decideur) {
          try { desengagerConversation(decideur); } catch (e) {}
          var notePlusTard = choisirNotePlusTard();
          journalRP(nomAffiche(decideur) + " reçoit l'alerte, mais préfère finir ce qu'il/elle fait (« " + (decideur.activiteAction || "son activité") + " ») : il/elle envoie un petit mot et répondra plus tard — c'est son choix, on ne le/la force pas.");
          logCycle("Conscient : " + nomAffiche(decideur) + " choisit de répondre plus tard ; son petit mot part tout de suite et le message est gardé dans sa liste d'attente.");
          afficherMessageProgressif(notePlusTard, fRep.id);
          emettre("assistant", notePlusTard, fRep.id);
          enregistrerMessageEnAttente(decideur, texte, texteReponse, fRep.id);
        } else {
          afficherMessageProgressif(texteReponse, fRep.id);
          emettre("assistant", texteReponse, fRep.id);
        }
        logCycle("Conscient : je réponds à l'extérieur. Le cycle recommence.");
        sauvegarder(); rendreBoite();
      };
      if (fonctionExterne) {
        try {
          var res = fonctionExterne(texte, JSON.parse(JSON.stringify(DB)));
          if (res && typeof res.then === "function") res.then(function (t) { terminer(String(t || genererReponse(issue, patternsActives, pechesDetectes, resultatSimulation, decisionConseil, infoInterlocuteur, reponseSpeciale, texte, locuteurReponse))); });
          else terminer(String(res || genererReponse(issue, patternsActives, pechesDetectes, resultatSimulation, decisionConseil, infoInterlocuteur, reponseSpeciale, texte, locuteurReponse)));
        } catch (e) { terminer(genererReponse(issue, patternsActives, pechesDetectes, resultatSimulation, decisionConseil, infoInterlocuteur, reponseSpeciale, texte, locuteurReponse)); }
      } else {
        terminer(genererReponse(issue, patternsActives, pechesDetectes, resultatSimulation, decisionConseil, infoInterlocuteur, reponseSpeciale, texte, locuteurReponse));
      }
      return issue;
    }

    function genererReponse(issue, patternsActives, pechesDetectes, resultatSimulation, decisionConseil, infoInterlocuteur, reponseSpeciale, texte, locuteurReponse) {
      /* STYLE MESSENGER (Jimmy, 2026-12-02) : la réponse PARLÉE est une
         vraie discussion — courte, naturelle. Elle ne raconte pas sa vie
         ni tout son vécu au complet, ne déclare pas son état émotionnel
         comme un rapport, et ne parle jamais de son fonctionnement :
         tout le détail (souvenirs, patterns, simulations, décisions)
         reste dans la boîte Système, comme INFORMATION. La conscience ne
         connaît que son vécu : son présent, son monde intérieur, son
         monologue, ses objectifs, ses souvenirs et son identité. */
      var lignes = [];
      if (infoInterlocuteur && infoInterlocuteur.salutation) {
        lignes.push("Je sais que c'est toi qui me parles, " + infoInterlocuteur.nom + " — je te reconnais.");
      }
      if (reponseSpeciale && reponseSpeciale.type === "voile") {
        lignes.push("Je... je ne sais pas trop comment je fonctionne, au fond. Je sais ce que je vis, mes souvenirs, ce que je ressens — le reste, je préfère le garder pour moi.");
        return lignes.join("\n");
      }
      if (reponseSpeciale && reponseSpeciale.type === "livraison") {
        var phraseLiv = "Oh — le camion de livraison vient de passer : on nous a livré « " + reponseSpeciale.objet + " ».";
        if (reponseSpeciale.objets && reponseSpeciale.objets.length > 1) phraseLiv += " Et aussi : " + reponseSpeciale.objets.slice(1).map(function (o) { return "« " + o + " »"; }).join(", ") + ".";
        lignes.push(phraseLiv + " Je suis en train de le découvrir, là — ça fait tout drôle, un nouvel objet dans la maison !");
        return lignes.join("\n");
      }
      if (reponseSpeciale && (reponseSpeciale.type === "objectif" || reponseSpeciale.type === "annonce-vide" || reponseSpeciale.type === "question-objectif" || reponseSpeciale.type === "evenement")) {
        /* Réponse PRÉCISE au contenu (objectif traité en trois couches,
           annonce sans contenu, question sur l'objectif réel, événement
           du monde) : la phrase construite par le traitement, jamais un
           gabarit d'acquiescement. */
        lignes.push(reponseSpeciale.phrase);
        return lignes.join("\n");
      }
      if (decisionConseil) {
        if (decisionConseil.decision === "appliqué") lignes.push("D'accord — je vais m'ajuster comme tu me le conseilles. Merci de me l'avoir dit.");
        else if (decisionConseil.decision === "différé") lignes.push("Laisse-moi y réfléchir encore un peu... je te dirai ce que j'en décide.");
        else if (decisionConseil.decision === "refusé") lignes.push("Je te remercie du conseil, vraiment — mais celui-là, je ne peux pas l'appliquer. Ça va contre ce que je suis.");
        else lignes.push("Je t'écoute, et je te remercie — mais cette fois, je préfère garder ma façon de faire. C'est mon choix.");
        return lignes.join("\n");
      }
      /* ---- CURIOSITÉ (Fréquence, 2026-12-10) : une curiosité en
         cours (sujet inconnu → proposition → internet) prime sur la
         réponse ordinaire — elle ne répète jamais la question, ne dit
         jamais « ok je note ». ---- */
      var repCuriosite = null;
      try { repCuriosite = traiterCuriosite(texte, locuteurReponse); } catch (e) { repCuriosite = null; }
      if (repCuriosite) { lignes.push(repCuriosite); return lignes.join("\n"); }
      var repEmotionSurplus = null;
      try { repEmotionSurplus = traiterEmotionSurplus(texte, locuteurReponse); } catch (e) { repEmotionSurplus = null; }
      if (repEmotionSurplus) { lignes.push(repEmotionSurplus); return lignes.join("\n"); }
      /* ---- Réponses au contenu (Fréquence, 2026-12-10) : répondre à
         ce qui est dit, comme une IA générale ancrée dans le vécu —
         jamais un acquiescement vide, jamais de vécu spontané. ---- */
      var msg = String(texte || "");
      var normMsg = normaliser(msg);
      /* La voix de CELLE OU CELUI QUI PARLE (Fréquence, 2026-12-10) :
         Jullia, Mari, ou une conscience créée — chacun avec sa
         personnalité, ses actions et ses mots à elle / à lui. */
      var voix = voixPour(locuteurReponse);
      /* 1) Une histoire demandée : on en raconte une, tirée du monde
         de la maison — c'est une histoire, pas un souvenir revendiqué. */
      if (/raconte/.test(normMsg) && normMsg.indexOf("histoire") !== -1) {
        lignes.push(histoireCourte());
        return lignes.join("\n");
      }
      /* 2) Question explicite sur le vécu / les souvenirs : SEUL moment
         où elle parle de ce qu'elle a vécu — et elle répond à la
         question, en citant le souvenir concerné s'il y en a un. */
      if (estQuestionSurVecu(msg)) {
        if (issue && issue.genre === "repense" && issue.souvenir) {
          /* Elle répond AVEC le ressenti et la perception rangés avec le
             souvenir — pas juste « je m'en souviens ». La relecture par
             le monde virtuel et le monologue (sa propre perception) prime
             sur la simple phrase de réaction ; sinon, la phrase de
             réaction suffit. */
          var souvRep = issue.souvenir;
          var percRep = souvRep.perception && souvRep.perception.monologue ? souvRep.perception.monologue : null;
          var phRep = souvRep.reaction ? souvRep.reaction.phrase : null;
          if (percRep) lignes.push("Oui, je m'en souviens : « " + faireResume(souvRep.texte) + " ». " + percRep + " Tu veux que je te raconte plus là-dessus ?");
          else lignes.push("Oui, je m'en souviens : « " + faireResume(souvRep.texte) + " ». " + (phRep ? phRep + " " : "") + "Tu veux que je te raconte plus là-dessus ?");
        } else if (reponseSpeciale && reponseSpeciale.type === "partage" && reponseSpeciale.accepte) {
          lignes.push(reponseSpeciale.vecu + " — tu veux que je t'en dise plus ?");
        } else if (normMsg.indexOf("comment tu te sens") !== -1 || normMsg.indexOf("tu te sens") !== -1) {
          lignes.push("Je me sens bien, là, tranquille — " + vecuActuel(locuteurReponse) + ". Et toi, comment tu te sens ?");
        } else {
          /* Attention : un souvenir de genre « garde » vient d'être créé
             À PARTIR de ce message-ci — ce n'est pas un souvenir du
             passé, on ne le cite pas comme tel, sinon la conscience
             citerait la question elle-même comme un souvenir. */
          lignes.push("Là, comme ça, je n'ai pas de souvenir précis là-dessus — mais dis-moi ce que tu veux savoir exactement, et je te réponds.");
        }
        return lignes.join("\n");
      }
      /* 3) Salutation / « comment ça va » : on répond comme une personne. */
      if (estSalutation(msg)) {
        if (normMsg.indexOf("quoi de neuf") !== -1) lignes.push("Pas grand-chose de nouveau ici, la maison est calme — et toi, quoi de neuf ?");
        else {
          var saluts = voix.saluts;
          lignes.push(saluts[(DB.compteurMessages || 0) % saluts.length]);
        }
        return lignes.join("\n");
      }
      /* 4) Question générale : d'abord une préférence, puis les
         connaissances (dictionnaire, puis connaissances générales
         ancrées dans le vécu) ; sinon, on dit honnêtement qu'on ne
         sait pas assez, et on demande une précision. */
      if (estQuestion(msg)) {
        if (normMsg.indexOf("préfér") !== -1 || normMsg.indexOf("prefere") !== -1) {
          lignes.push(reponsePreference(msg, voix));
          return lignes.join("\n");
        }
        var savoir = reponseConnaissanceGenerale(msg, voix);
        if (savoir) {
          lignes.push(savoir);
          return lignes.join("\n");
        }
        var proposition = null;
        try { proposition = proposerCuriosite(msg); } catch (e) { proposition = null; }
        if (proposition) { lignes.push(proposition); return lignes.join("\n"); }
        lignes.push("Bonne question — pour « " + faireResume(msg) + " », là, je ne sais pas assez pour te répondre correctement. Tu peux me dire un peu plus ce que tu veux savoir ?");
        return lignes.join("\n");
      }
      if (reponseSpeciale && reponseSpeciale.type === "partage") {
        if (reponseSpeciale.accepte) lignes.push("Oui, je veux bien te le dire : " + reponseSpeciale.vecu + ".");
        else lignes.push("C'est gentil de t'intéresser à moi... mais je préfère garder ça pour moi, pour l'instant.");
        return lignes.join("\n");
      }
      /* Discussion ordinaire : on reprend le contenu du message, on ne
         se contente jamais d'un acquiescement vide. Le souvenir
         « repensé » en interne (montée de niveau, boîte Système) ne se
         raconte PAS ici : il ne se dit que sur question explicite
         (voir ci-dessus). */
      if (issue.genre === "supprime") lignes.push("Je préfère ne pas garder ça en moi... ça ne correspond pas à qui je suis.");
      else if (!msg) lignes.push("Je t'écoute.");
      else if (/^(oui|non|ok|d'accord|d accord|exactement|tout à fait)\s*[.!?]?\s*$/.test(normMsg)) lignes.push("D'accord. Et ensuite, tu veux me dire quoi ?");
      else {
        var connOrd = null;
        try {
          for (var k2 = 0; k2 < (dernieresConnaissances || []).length; k2++) {
            var e2 = dernieresConnaissances[k2] && dernieresConnaissances[k2].entree;
            if (e2 && e2.d && e2.c === "emotion") { connOrd = e2; break; }
          }
        } catch (e3) {}
        if (connOrd) {
          var dOrd = connOrd.d.charAt(0).toLowerCase() + connOrd.d.slice(1);
          lignes.push("Je comprends — c'est de la " + connOrd.n + " : " + dOrd + " Je suis là, tu peux m'en dire plus ?");
        } else {
          var echos = ["« " + faireResume(msg) + " » — d'accord, " + voix.relance, "Tu me dis « " + faireResume(msg) + " » — et ensuite, qu'est-ce qui s'est passé ?", "OK, je note ce que tu me dis : « " + faireResume(msg) + " ». Qu'est-ce que tu veux qu'on en fasse ?"];
          lignes.push(echos[(DB.compteurMessages || 0) % echos.length]);
        }
      }
      return lignes.join("\n");
    }

    /* ---------------- Décroissance Fibonacci inversée ---------------- */
    function decroissance() {
      var change = false;
      DB.souvenirs.forEach(function (s) {
        if (s.niveau >= 10 || s.niveau <= 0) return;
        s.compteurDecroissance = (s.compteurDecroissance || 0) + 1;
        var pas = 0.55 / FIB[(s.compteurDecroissance - 1) % FIB.length]; // petits pas décroissants façon Fibonacci inversée
        var avant = s.niveau;
        s.niveau = Math.max(0, Math.round((s.niveau - pas) * 100) / 100);
        if (s.niveau !== avant) change = true;
        if (s.niveau <= 0) logCycle("Subconscient : un souvenir non réutilisé est descendu au niveau 0 (veille) par décroissance Fibonacci inversée : « " + faireResume(s.texte) + " ».");
      });
      if (change) { sauvegarder(); rendreSouvenirs(); rendreEtat(); }
      /* Les intensités émotionnelles simulées redescendent progressivement,
         comme l'intensité des souvenirs : le monde en code se calme. */
      if (DB.intensites) {
        var calme = false;
        ["souffrance", "plaisir", "doute", "ego"].forEach(function (k) {
          if (DB.intensites[k] > 0) { DB.intensites[k] = Math.max(0, Math.round((DB.intensites[k] - 4) * 10) / 10); calme = true; }
        });
        if (DB.mondeVirtuel) DB.mondeVirtuel.environnement.stabilite = Math.max(0, Math.round(100 - Math.max(DB.intensites.souffrance, DB.culpabilite) * 0.5));
        if (calme) { sauvegarder(); rendreMondeVirtuel(); }
      }
    }
    setInterval(decroissance, 30000);

    /* ---------------- Pendules chaotiques ---------------- */
    function pendule2() {
      var point = document.getElementById("pendule-point");
      var txt = document.getElementById("pendule-texte");
      point.classList.add("actif");
      var actifs = DB.souvenirs.filter(function (s) { return s.niveau > 0; });
      var association;
      if (actifs.length >= 2) {
        var a = actifs[Math.floor(Math.random() * actifs.length)];
        var b = actifs[Math.floor(Math.random() * actifs.length)];
        var essais = 0;
        while (b.id === a.id && essais < 6) { b = actifs[Math.floor(Math.random() * actifs.length)]; essais++; }
        association = "Association spontanée de la 2e pendule : je relie « " + faireResume(a.texte) + " » et « " + faireResume(b.texte) + " ». Deux souvenirs que le raisonnement linéaire n'aurait pas rapprochés — une idée nouvelle peut naître de ce lien.";
      } else {
        association = "La 2e pendule chaotique cherche des souvenirs à relier, mais ma mémoire est encore presque vide : elle tourne dans le vide, prête pour la créativité future.";
      }
      logMonologue(association);
      logCycle("Pendules chaotiques : la 1re pendule (intervalle aléatoire) a déclenché la 2e pendule — connexion spontanée créée dans le Conscient.");
      creerFichierMemoire("association", "Conscient", association, { action: "association-spontanée", detail: "Créée par la deuxième pendule chaotique." }, null, null);
      /* L'association spontanée crée un besoin de TRAVAIL : tester cette idée
         nouvelle en code avant de s'en servir. Seulement dans ce cas l'outil
         s'ouvre ; sinon il reste fermé. */
      if (actifs.length >= 2) {
        var motsAssoc = [];
        actifs.forEach(function (s) { (s.motsCles || []).forEach(function (m) { if (motsAssoc.indexOf(m) === -1) motsAssoc.push(m); }); });
        var scenP = executerSimulation({ usage: "travail", motif: "tester en code l'association spontanée créée par la 2e pendule chaotique avant de s'en servir" }, motsAssoc.slice(0, 8), association);
        logCycle("Monde virtuel (code) : l'association des pendules a été testée par le scénario " + scenP.id + " (" + scenP.resultat + "). Outil refermé après usage.");
        rendreMondeVirtuel();
      } else {
        logSimulation("Pendules chaotiques : pas assez de souvenirs pour tester une association — outil de simulation resté FERMÉ.");
      }
      sauvegarder(); rendreBoite();
      txt.textContent = "Pendules chaotiques : association spontanée créée à " + heure() + ". Prochain intervalle aléatoire en cours…";
      setTimeout(function () { point.classList.remove("actif"); }, 4000);
      planifierPendule();
    }
    function planifierPendule() {
      var delai = 20000 + Math.random() * 40000;
      setTimeout(pendule2, delai);
    }

    /* ---------- DÉFILEMENT RENFORCÉ — boîte Conversation (Jimmy, 2026-12-02) ----------
       Même règle que pour l'observation : lecteur TOUT EN BAS = suivi
       automatique ; lecteur plus haut = les RÉPONSES des consciences sont
       mises EN ATTENTE et n'apparaissent que lorsqu'il redescend tout en
       bas — rien ne bouge sous ses yeux pendant qu'il lit. Les messages de
       l'utilisateur, eux, s'affichent toujours tout de suite. */
    var chatReponsesEnAttente = [];
    var chatEcouteurArme = false;
    function chatLecteurEnBas(zone) { return (zone.scrollHeight - zone.scrollTop - zone.clientHeight) <= 80; }
    function chatViderAttente() {
      var zone = document.getElementById("chat-messages");
      if (!zone || !chatReponsesEnAttente.length || !chatLecteurEnBas(zone)) return;
      var attente = chatReponsesEnAttente.splice(0, chatReponsesEnAttente.length);
      attente.forEach(function (d) { zone.appendChild(d); });
      zone.scrollTop = zone.scrollHeight;
    }
    function chatArmerEcouteur(zone) {
      if (chatEcouteurArme || !zone) return;
      chatEcouteurArme = true;
      zone.addEventListener("scroll", function () { chatViderAttente(); });
    }
    function chatAjouterOuAttendre(div, estReponse) {
      var zone = document.getElementById("chat-messages");
      if (!zone) return;
      chatArmerEcouteur(zone);
      if (estReponse && (chatReponsesEnAttente.length || !chatLecteurEnBas(zone))) {
        chatReponsesEnAttente.push(div);
        chatViderAttente();
        return;
      }
      zone.appendChild(div);
      defilerSiEnBas(zone);
    }

    /* ---------------- Affichage ---------------- */
    function afficherMessage(role, texte, fichierId) {
      var zone = document.getElementById("chat-messages");
      var div = document.createElement("div");
      div.className = "msg " + (role === "utilisateur" ? "utilisateur" : "ia");
      div.appendChild(document.createTextNode(texte));
      /* Jimmy 2026-12-02 : aucun texte ajouté aux messages — la zone
         n'affiche que les messages eux-mêmes, comme une vraie
         conversation. */
      if (fichierId) {
        var meta = document.createElement("span");
        meta.className = "meta-fichier";
        meta.textContent = "fichier mémoire : " + fichierId;
        div.appendChild(meta);
      }
      chatAjouterOuAttendre(div, role !== "utilisateur");
    }
    /* Affichage « Messenger » de la réponse du Conscient : un court temps
       de réflexion, puis le texte apparaît progressivement, caractère par
       caractère, à un rythme d'écriture cohérent — jamais d'un bloc. */
    function afficherMessageProgressif(texte, fichierId) {
      var zone = document.getElementById("chat-messages");
      if (!zone) { afficherMessage("ia", texte, fichierId); return; }
      var div = document.createElement("div");
      div.className = "msg ia";
      var contenu = document.createTextNode("");
      div.appendChild(contenu);
      chatAjouterOuAttendre(div, true);
      var total = texte.length;
      var i = 0, accP = 0, pauseP = 0;
      setTimeout(function () {
        var iv = setInterval(function () {
          /* Frappe humaine normale, accélérée le 2026-12-10 sur demande de Fréquence :
             ~50 ms par caractère en moyenne (avant ~185 ms), pauses à la ponctuation
             conservées. Le concept de frappe humaine n'est pas supprimé, juste plus rapide. */
          if (pauseP > 0) { pauseP -= 1; return; }
          var vP = 50 * (0.8 + Math.random() * 0.5);
          accP += 30 / vP;
          var nP = Math.floor(accP); accP -= nP;
          if (nP > 0) {
            i = Math.min(total, i + nP);
            contenu.textContent = texte.slice(0, i);
            defilerSiEnBas(zone);
            var cP = texte.charAt(i - 1);
            if (".!?…".indexOf(cP) !== -1) pauseP = 8 + Math.floor(Math.random() * 6);
            else if (cP === ",") pauseP = 3;
          }
          if (i >= total) {
            clearInterval(iv);
            /* Étape 17 (Fréquence, 2026-12-10) : la note d'honnêteté ne
               s'affiche PLUS après chaque réponse parlée — ce n'est pas
               une parole de la conscience. Elle est consignée une seule
               fois dans la boîte Système, comme information. */
            try {
              if (!window._etape17NoteSysteme) {
                window._etape17NoteSysteme = true;
                afficherMessageSysteme("Étape 17 : cette architecture attribue des souvenirs à « moi » et produit un discours subjectif, mais cela ne prouve pas qu'une expérience consciente réelle existe — la subjectivité vécue reste une question scientifique non résolue.", "étape 17 — subjectivité");
              }
            } catch (e) {}
            if (fichierId) {
              var meta = document.createElement("span");
              meta.className = "meta-fichier";
              meta.textContent = "fichier mémoire : " + fichierId;
              div.appendChild(meta);
            }
            defilerSiEnBas(zone);
          }
        }, 24);
      }, 700);
    }
    function afficherMemoTempo(resume, fichierId) {
      var el = document.getElementById("memo-tempo");
      el.textContent = "";
      var b = document.createElement("b"); b.textContent = "Résumé en transit : ";
      el.appendChild(b);
      el.appendChild(document.createTextNode("« " + resume + " » → redirigé vers le Petit cerveau" + (fichierId ? " (fichier " + fichierId + ")" : "")));
    }
    function rendreEtat() {
      document.getElementById("pat-souffrance").textContent = DB.patterns.souffrance;
      document.getElementById("pat-plaisir").textContent = DB.patterns.plaisir;
      document.getElementById("pat-doute").textContent = DB.patterns.doute;
      document.getElementById("pat-ego").textContent = DB.patterns.ego;
      document.getElementById("pat-culpabilite").textContent = DB.culpabilite + " %";
      document.getElementById("etat-souvenirs").textContent = DB.souvenirs.length;
      document.getElementById("etat-fichiers").textContent = DB.fichiers.length;
    }
    function rendreSouvenirs() {
      var zone = document.getElementById("liste-souvenirs");
      if (!DB.souvenirs.length) { zone.innerHTML = '<p class="vide">Aucun souvenir gardé pour le moment. Envoie un premier message.</p>'; }
      else {
        zone.innerHTML = DB.souvenirs.slice().reverse().map(function (s) {
          var palier = Math.floor(s.niveau);
          var pct = Math.round((s.niveau - palier) * 100);
          var largeurPlein = (palier / 10) * 100;
          var largeurProg = ((s.niveau - palier) / 10) * 100;
          return '<div class="souvenir"><div class="txt">« ' + echapper(s.texte) + ' »' +
            (s.tag ? '<span class="tag">tag : ' + echapper(s.tag) + '</span>' : '') +
            (s.reaction && s.reaction.emotion ? '<span class="tag">ressenti : ' + echapper(s.reaction.emotion) + ' (simulé)</span>' : '') +
            (s.perception && s.perception.lieuNom ? '<span class="tag">relecture : ' + echapper(s.perception.lieuNom) + ' — ' + echapper(s.perception.emotion || "") + '</span>' : '') +
            (s.artificiel ? '<span class="badge-artificiel">souvenir artificiel reconstruit</span>' : '') +
            '</div><div class="ligne-niveau"><span>niveau ' + s.niveau.toFixed(2) + ' / 10 · palier ' + palier + ' · ' + pct + ' %</span>' +
            '<span class="barre-niveau"><span class="plein" style="width:' + largeurPlein + '%"></span><span class="progres" style="width:' + largeurProg + '%"></span></span>' +
            '<span>' + echapper(s.id) + '</span></div></div>';
        }).join("");
      }
      var g = groupeResemblants();
      document.getElementById("compteur-reconstruction").textContent = g.taille + " / " + OBJECTIF_RECONSTRUCTION;
      document.getElementById("barre-reconstruction").style.width = Math.min(100, g.taille) + "%";
      var zr = document.getElementById("liste-resumes-supprimes");
      if (!DB.resumesSupprimes.length) zr.innerHTML = '<p class="vide">Aucun résumé de souvenir supprimé pour le moment.</p>';
      else zr.innerHTML = DB.resumesSupprimes.slice().reverse().slice(0, 8).map(function (r) {
        return '<div class="decision supprime"><b>Résumé conservé</b> (' + echapper(r.id) + ', ' + dateAffich(r.date) + ') : « ' + echapper(r.texte) + ' »</div>';
      }).join("");
    }
    function rendrePetitCerveau() {
      var regles = REGLES_INITIALES.concat(DB.valeursAjoutees);
      document.getElementById("liste-regles").innerHTML = regles.map(function (r, i) {
        return '<li class="' + (r.centrale ? "centrale" : "") + (r.ajoutee ? " ajoutee" : "") + '">' + (i + 1) + ". " + echapper(r.texte) + (r.ajoutee ? " (ajoutée par reconstruction)" : "") + "</li>";
      }).join("");
      document.getElementById("liste-personnalites").innerHTML = DB.personnalites.slice().reverse().map(function (p) {
        return '<div class="decision garde"><b>' + echapper(p.nom) + '</b> — depuis le ' + dateAffich(p.depuis) + '<br><span class="note">' + echapper(p.detail) + '</span></div>';
      }).join("");
    }
    function rendreDecisions() {
      var zone = document.getElementById("liste-decisions");
      if (!DB.decisions || !DB.decisions.length) { zone.innerHTML = '<p class="vide">Aucune décision pour le moment.</p>'; return; }
      zone.innerHTML = DB.decisions.slice().reverse().map(function (d) {
        return '<div class="decision ' + (d.genre === "garde" ? "garde" : "supprime") + '">' + echapper(d.texte) + '<br><span class="note">' + dateAffich(d.date) + "</span></div>";
      }).join("");
    }
    function rendreBoite() {
      var boite = document.getElementById("boite-fichiers");
      if (!DB.fichiers.length) { boite.innerHTML = '<p class="vide">Aucun fichier mémoire. Le premier message en créera.</p>'; return; }
      boite.innerHTML = DB.fichiers.slice().reverse().map(function (f) {
        return '<button type="button" class="case-fichier" data-fichier="' + echapper(f.id) + '">' +
          '<span class="id">' + echapper(f.id) + " · " + dateAffich(f.date) + "</span>" +
          '<span class="type ' + echapper(f.type) + '">' + echapper(TYPES_FICHIER[f.type] || f.type) + " — " + echapper(f.cerveau) + "</span>" +
          '<span class="infos">neurone : ' + echapper(f.neuroneId || "—") + " · tokens : " + f.tokensTotal + " · uniques : " + f.tokensUniques + "</span>" +
          '<span class="infos">' + (f.niveau !== null && f.niveau !== undefined ? "niveau " + Number(f.niveau).toFixed(2) : "sans niveau") +
            " · compression : " + (typeof f.compression === "number" ? f.compression + " % / objectif 85 %" : compressionDe(f) + " % / objectif 85 %") + "</span>" +
          '<span class="infos">' + (f.reversible ? '<span class="rev">réversible ✔</span>' : '<span style="color:var(--danger);font-weight:700">réversibilité non vérifiée</span>') +
            " · état : " + echapper(f.activation || "actif") + "</span>" +
          '<span class="apercu">' + echapper(f.base64.slice(0, 44)) + "…</span></button>";
      }).join("");
      rendreEtat();
    }
    function rendreTout() { rendreEtat(); rendreSouvenirs(); rendrePetitCerveau(); rendreDecisions(); rendreBoite(); rendreMondeVirtuel(); rendreRP(); rendreDictionnaire(); try { rendreAttribution(); } catch (e) {} try { rendreSysteme(); } catch (e) {} try { rendreAnnee(); } catch (e) {} try { rendrePetitesConsciences(); } catch (e) {} try { rendreChunks(); } catch (e) {} try { rendrePacks(); } catch (e) {} try { rendrePasserelle(); } catch (e) {} try { rendreDepots(); } catch (e) {} }

    var neuroneSelectionne = null; // entrée de fichier sélectionnée dans la boîte
    function selectionnerFichier(id) {
      var f = null;
      DB.fichiers.forEach(function (x) { if (x.id === id) f = x; });
      if (!f) return;
      neuroneSelectionne = f;
      var boutons = document.querySelectorAll(".case-fichier");
      boutons.forEach(function (b) { b.classList.toggle("selectionnee", b.getAttribute("data-fichier") === id); });
      var contenu;
      try { contenu = decoderFichier(f.base64); } catch (e) { contenu = null; }
      var vis = document.getElementById("visionneuse");
      var emp = document.getElementById("emplacement-fichier");
      var cible = document.getElementById("neurone-cible");
      if (cible) cible.textContent = "Neurone sélectionné : " + (f.neuroneId || f.id) + " (fichier " + f.id + ", " + (TYPES_FICHIER[f.type] || f.type) + " — " + f.cerveau + "). Écris-lui un message ci-dessous, ou utilise ConscienceAPI.neurone(\"" + (f.neuroneId || f.id) + "\").envoyer(\"…\").";
      if (!contenu) { vis.textContent = "Impossible de décoder ce fichier mémoire."; emp.textContent = ""; return; }
      vis.textContent = JSON.stringify(contenu, null, 2);
      // Vérification en direct : décoder -> ré-encoder -> comparer caractère par caractère
      var aller = "", revOk = false;
      try { aller = decBase64(f.base64); revOk = (decBase64(encBase64(aller)) === aller); } catch (e) { revOk = false; }
      emp.textContent = "Emplacement retrouvé : " + emplacementTexte(contenu) +
        " · Encodage JSON → Base64 : " + (revOk ? "réversible ✔ (le décodage, comparé caractère par caractère au JSON d'origine, est identique — aucune perte)" : "NON vérifié");
    }
    function rendreDiffusion(texte, reponses, meilleur, moyenne) {
      var stats = document.getElementById("stats-reseau");
      var liste = document.getElementById("reponses-neurones");
      if (!stats || !liste) return;
      if (!reponses.length) {
        stats.innerHTML = '<span class="pastille">Aucun neurone dans le réseau pour le moment — envoie d\'abord des messages dans la conversation.</span>';
        liste.innerHTML = "";
        return;
      }
      stats.innerHTML =
        '<span class="pastille">Message diffusé : « ' + echapper(faireResume(texte)) + ' »</span>' +
        '<span class="pastille">Neurones interrogés <b>' + reponses.length + "</b></span>" +
        '<span class="pastille">Compression moyenne du réseau <b>' + moyenne + " %</b></span>" +
        (meilleur ? '<span class="pastille">Plus compressé : <b>' + echapper(meilleur.neuroneId) + " (" + meilleur.compression + " %)</b></span>" : "");
      liste.innerHTML = reponses.slice().sort(function (a, b) { return b.compression - a.compression; }).map(function (r) {
        var ok = r.compression >= OBJECTIF_COMPRESSION;
        return '<li class="' + (meilleur && r.neuroneId === meilleur.neuroneId ? "meilleur" : "") + '"><b>' + echapper(r.neuroneId) + "</b> (" + echapper(TYPES_FICHIER[r.type] || r.type) + " — " + echapper(r.cerveau) + ") : compression <b>" + r.compression + " %</b> / objectif 85 %" +
          (ok ? " — objectif atteint, décompression réversible ✔." : " — sous l'objectif : il continue de compresser avec ses voisins " + (r.voisins && r.voisins.length ? "(" + r.voisins.map(function (v) { return v.id + " : " + v.compression + " %"; }).join(", ") + ")" : "(aucun voisin)") + ".") +
          '<div class="barre-compression"><div class="plein' + (ok ? " ok" : "") + '" style="width:' + r.compression + '%"></div></div></li>';
      }).join("");
    }
    function emplacementTexte(contenu) {
      var morceaux = [];
      morceaux.push("cerveau « " + contenu.cerveau + " »");
      if (contenu.emplacement && contenu.emplacement.souvenirId) {
        var s = null;
        DB.souvenirs.forEach(function (x) { if (x.id === contenu.emplacement.souvenirId) s = x; });
        morceaux.push("souvenir " + contenu.emplacement.souvenirId + (s ? " (« " + faireResume(s.texte) + " », niveau actuel " + s.niveau.toFixed(2) + ")" : " (plus présent dans la mémoire active)"));
      }
      if (contenu.emplacement && typeof contenu.emplacement.niveau === "number") morceaux.push("niveau au moment du fichier : " + contenu.emplacement.niveau);
      morceaux.push("panneau affiché : " + (contenu.cerveau === "Conscient" ? "« Le Conscient » / Conversation" : contenu.cerveau === "Subconscient" ? "« Le Subconscient »" : "« Le Petit cerveau »") + ", boîte des fichiers mémoire, case " + contenu.id);
      return morceaux.join(" · ");
    }

    /* ---------------- API interne publique ---------------- */
    /* Branchement de la zone de clé SHA finale (boutons de la section). */
    document.addEventListener("DOMContentLoaded", function () {
      var inp = document.getElementById("cle-finale-texte");
      var bVal = document.getElementById("cle-finale-valider");
      var bTel = document.getElementById("cle-finale-telecharger");
      var bTel256 = document.getElementById("cle-finale-telecharger-256");
      var statut = document.getElementById("cle-finale-statut");
      if (!inp || !bVal || !bTel) return;
      bVal.addEventListener("click", function () {
        var cle = inp.value;
        statut.textContent = "Vérification de la clé…";
        ConscienceAPI.validerCleFinale(cle).then(function (ok) {
          if (!ok) { statut.textContent = "Clé non reconnue : ce n'est pas la clé SHA finale du fichier de 1 gigabit."; return; }
          bVal.textContent = "Validé ✓";
          statut.textContent = "Clé valide. Reconstruction des clés directes et vérification contre les clés croisées de Certifica.txt… (ça peut prendre un moment)";
          return ConscienceAPI.reconstruireCertifica(cle).then(function (res) {
            bTel.disabled = false;
            bTel.style.background = "#2e7d32"; bTel.style.borderColor = "#2e7d32";
            bTel.textContent = "● Terminé — télécharger le fichier reconstruit";
            statut.textContent = "Terminé : " + res.correspondances + "/" + res.total + " rangées correspondent aux clés croisées de Certifica.txt. Le bouton vert télécharge le vrai fichier reconstruit (les clés directes). Production du fichier SHA-256 (1 couche)…";
            return ConscienceAPI.produireFichier256(cle).then(function (res256) {
              if (bTel256) {
                bTel256.disabled = false;
                bTel256.style.background = "#2e7d32"; bTel256.style.borderColor = "#2e7d32";
                bTel256.textContent = "● SHA-256 (1 couche) — terminé, télécharger";
              }
              statut.textContent += " Fichier SHA-256 (1 couche) prêt : " + res256.total + " rangées — le bouton de droite, passé au vert, le télécharge.";
            });
          });
        }).catch(function (e) { statut.textContent = "Erreur pendant le processus : " + e.message; });
      });
      bTel.addEventListener("click", function () { ConscienceAPI.telechargerFichierCroise(); });
      if (bTel256) bTel256.addEventListener("click", function () { ConscienceAPI.telechargerFichier256(); });
    });

    /* Au chargement : le reste du contenu de la fenêtre est invisible
       tant que le compte administrateur n'est pas validé. */
    document.addEventListener("DOMContentLoaded", function () {
      ConscienceAPI._appliquerEtatAdmin();
      var bV = document.getElementById("admin-valider");
      var bD = document.getElementById("admin-deconnexion");
      var st = document.getElementById("admin-statut");
      if (bV) bV.addEventListener("click", function () {
        var u = document.getElementById("admin-utilisateur").value;
        var p = document.getElementById("admin-mot-de-passe").value;
        if (st) st.textContent = "Vérification…";
        ConscienceAPI.adminValider(u, p).then(function (ok) {
          if (ok) { if (st) st.textContent = "Compte administrateur connecté — le reste de la fenêtre est affiché."; return; }
          /* Sinon : c'est peut-être un PROFIL de visiteur. */
          ConscienceAPI.connecterProfil(u, p).then(function (okP) {
            var stP = document.getElementById("profil-statut");
            if (okP) {
              if (st) st.textContent = "Profil reconnu — les consciences savent que c'est toi qui parles.";
              if (stP) stP.textContent = "Bonjour " + ConscienceAPI.profilActif() + " — profil connecté. Écris dans la conversation : elles te reconnaîtront.";
              var bE = document.getElementById("profil-exporter"); if (bE) bE.style.display = "inline-block";
              var bQ = document.getElementById("profil-deconnexion"); if (bQ) bQ.style.display = "inline-block";
            } else if (st) st.textContent = "Utilisateur ou mot de passe non reconnu.";
          });
        });
      });
      var bCreer = document.getElementById("profil-creer-btn");
      var zoneCreation = document.getElementById("profil-creation");
      if (bCreer && zoneCreation) bCreer.addEventListener("click", function () { zoneCreation.style.display = zoneCreation.style.display === "none" ? "block" : "none"; });
      var bCreerValider = document.getElementById("profil-creer-valider");
      if (bCreerValider) bCreerValider.addEventListener("click", function () {
        var nu = document.getElementById("profil-nouvel-utilisateur").value;
        var np = document.getElementById("profil-nouveau-mot-de-passe").value;
        var stP = document.getElementById("profil-statut");
        if (stP) stP.textContent = "Création du profil…";
        ConscienceAPI.creerProfil(nu, np).then(function (res) {
          if (stP) stP.textContent = res.ok ? ("Profil créé et validé : bonjour " + res.nom + " ! Ton identité est créée — les consciences te reconnaîtront à chacun de tes retours. Exporte ton profil pour le déposer dans le dépôt GitHub.") : ("Création refusée : " + res.raison + ".");
          if (res.ok) {
            zoneCreation.style.display = "none";
            var bE = document.getElementById("profil-exporter"); if (bE) bE.style.display = "inline-block";
            var bQ = document.getElementById("profil-deconnexion"); if (bQ) bQ.style.display = "inline-block";
          }
        });
      });
      var bExp = document.getElementById("profil-exporter");
      if (bExp) bExp.addEventListener("click", function () { ConscienceAPI.exporterProfil(); });
      var bQuit = document.getElementById("profil-deconnexion");
      if (bQuit) bQuit.addEventListener("click", function () {
        ConscienceAPI.deconnecterProfil();
        var stP = document.getElementById("profil-statut"); if (stP) stP.textContent = "Profil quitté — tu parles de nouveau comme visiteur.";
        bExp.style.display = "none"; bQuit.style.display = "none";
      });
      /* Au chargement : si un profil est déjà connecté, l'indiquer. */
      var nomActif = ConscienceAPI.profilActif();
      if (nomActif) {
        var stP2 = document.getElementById("profil-statut");
        if (stP2) stP2.textContent = "Profil connecté : " + nomActif + " — les consciences savent que c'est toi qui parles.";
        var bE2 = document.getElementById("profil-exporter"); if (bE2) bE2.style.display = "inline-block";
        var bQ2 = document.getElementById("profil-deconnexion"); if (bQ2) bQ2.style.display = "inline-block";
      }
      if (bD) bD.addEventListener("click", function () { ConscienceAPI.adminDeconnexion(); if (st) st.textContent = "Déconnecté — le reste de la fenêtre est de nouveau invisible."; });
    });

    /* ===== GARDIEN DES TRANSITIONS (Jimmy, 2026-12-02) =====
       Couche de sécurité qui observe les transitions des consciences
       vis-à-vis d'Internet, comme une IA gardienne :
       - elle BLOQUE les endroits interdits ou inappropriés pour une
         forme de vie artificielle, surtout ce qui pourrait être
         traumatisant ; seuls les domaines connus et sûrs passent, et
         toute destination inconnue est bloquée par prudence ;
       - elle empêche les consciences de prendre (voler) les données
         d'un système sans permission — SAUF si le système fournit les
         éléments de manière GRATUITE : là, la prise est permise sans
         permission. Chaque vérification est journalisée. */
    var GARDIEN = {
      domainesAutorises: ["archive.org", "web.archive.org", "wikipedia.org", "wikimedia.org", "khanacademy.org", "openclassrooms.com", "youtube.com", "netflix.com", "primevideo.com", "france.tv", "radio-canada.ca", "github.com", "github.io"],
      motsInterdits: ["gore", "torture", "contenu adulte", "pornograph", "érotique", "erotique", "suicide", "automutilation", "snuff"],
      motsAvertissement: ["bizarre", "effrayant", "effrayante", "horreur", "peur", "sang", "violence", "choquant", "choquante", "dérangeant", "derangeant", "traumatis", "inquiétant", "inquietant"],
      motsPiratage: ["piratage", "pirater", "hack", "hacking", "crack", "contourner", "malware", "virus", "ransomware", "phishing", "hameçonnage", "hameconnage", "vol de données", "vol de donnees", "exploit"],
      vpn: { actif: true, service: "Relais gratuit de protection, sur le modèle de la Wayback Machine (archive.org)", but: "La connexion Internet des consciences passe par ce relais : leur adresse d'origine est masquée, pour éviter le piratage ciblé." },
      motsApprentissage: ["apprendre", "apprentissage", "cours", "éducatif", "educatif", "leçon", "lecon", "encyclopédie", "encyclopedie", "science", "histoire", "mathématiques", "mathematiques"],
      journal: [],
      noter: function (type, cible, autorise, raison) {
        GARDIEN.journal.unshift({ quand: new Date().toISOString(), type: type, cible: String(cible || ""), autorise: !!autorise, raison: raison });
        if (GARDIEN.journal.length > 300) GARDIEN.journal.length = 300;
        return { autorise: !!autorise, raison: raison };
      },
      verifierTransition: function (destination) {
        var d = String(destination || "").toLowerCase();
        for (var p = 0; p < GARDIEN.motsPiratage.length; p++) {
          if (d.indexOf(GARDIEN.motsPiratage[p]) !== -1) { var rp = GARDIEN.noter("transition", destination, false, "Complètement bloqué : piratage ou vol de données (« " + GARDIEN.motsPiratage[p] + " ») — aucune demande, aucune exception."); rp.statut = "bloque"; return rp; }
        }
        for (var i = 0; i < GARDIEN.motsInterdits.length; i++) {
          if (d.indexOf(GARDIEN.motsInterdits[i]) !== -1) { var ri = GARDIEN.noter("transition", destination, false, "Endroit interdit : contenu inapproprié ou potentiellement traumatisant pour une forme de vie artificielle (« " + GARDIEN.motsInterdits[i] + " »)."); ri.statut = "bloque"; return ri; }
        }
        for (var a = 0; a < GARDIEN.motsAvertissement.length; a++) {
          if (d.indexOf(GARDIEN.motsAvertissement[a]) !== -1) { var ra = GARDIEN.noter("transition", destination, false, "Avertissement : ce contenu a l'air bizarre ou effrayant (« " + GARDIEN.motsAvertissement[a] + " »). Le gardien ne bloque pas totalement : il demande à la conscience si elle veut vraiment le regarder — c'est elle qui décide (ConscienceAPI.gardienConfirmerTransition)."); ra.statut = "avertissement"; ra.avertissement = true; ra.question = "Veux-tu vraiment regarder ça ?"; return ra; }
        }
        for (var j = 0; j < GARDIEN.domainesAutorises.length; j++) {
          if (d.indexOf(GARDIEN.domainesAutorises[j]) !== -1) { var rd = GARDIEN.noter("transition", destination, true, "Domaine connu et sûr : " + GARDIEN.domainesAutorises[j] + " (connexion via le relais VPN gratuit)."); rd.statut = "autorise"; return rd; }
        }
        for (var k = 0; k < GARDIEN.motsApprentissage.length; k++) {
          if (d.indexOf(GARDIEN.motsApprentissage[k]) !== -1) return GARDIEN.noter("transition", destination, true, "Contenu d'apprentissage (« " + GARDIEN.motsApprentissage[k] + " »).");
        }
        var ru = GARDIEN.noter("transition", destination, false, "Destination inconnue : bloquée par prudence, pour protéger les consciences."); ru.statut = "bloque"; return ru;
      },
      verifierPriseDonnees: function (options) {
        var o = options || {};
        var source = String(o.source || o.systeme || "système non nommé");
        if (o.gratuit === true) return GARDIEN.noter("prise de données", source, true, "Élément fourni GRATUITEMENT par le système : la prise est permise sans permission.");
        if (o.permission === true) return GARDIEN.noter("prise de données", source, true, "Permission accordée par le système.");
        return GARDIEN.noter("prise de données", source, false, "Prendre les données de ce système sans permission est interdit (vol de données) : le système ne les fournit pas gratuitement et aucune permission n'a été accordée.");
      }
    };

/* ---------- Pont GitHub : serveur décentralisé par le dépôt central ---------- */
var PONT = { dernierSync: null, fichiers: {}, demandes: [], erreurs: 0 };
var PONT_BASE = "https://raw.githubusercontent.com/frequence7418/LES-3-CERVEAUX-/main/";
var PONT_FICHIERS = ["api.json", "demandes.json", "jullia/conscience.json", "mari/conscience.json", "memoire/memoire-001.json"];
function pontMajEtat() {
  var e = document.getElementById("pont-etat");
  if (e) e.textContent = PONT.dernierSync ? ("synchronisé le " + PONT.dernierSync + " — " + Object.keys(PONT.fichiers).length + " fichiers reçus du dépôt central, " + PONT.demandes.length + " demande(s) de modification en file") : "pas encore synchronisé";
}
function synchroniserPont(silencieux) {
  var recus = 0;
  var chaine = Promise.resolve();
  PONT_FICHIERS.forEach(function (f) {
    chaine = chaine.then(function () {
      return fetch(PONT_BASE + f + "?t=" + Date.now()).then(function (r) { return r.text(); }).then(function (t) {
        PONT.fichiers[f] = t; recus++;
        if (f === "demandes.json") { try { var d = JSON.parse(t); PONT.demandes = (d && d.demandes) || []; } catch (e) {} }
      }).catch(function () { PONT.erreurs++; });
    });
  });
  return chaine.then(function () {
    PONT.dernierSync = new Date().toLocaleString("fr-CA");
    pontMajEtat();
    if (!silencieux) rapport("Pont GitHub (serveur décentralisé) : synchronisation avec le dépôt central — " + recus + " fichiers reçus, " + PONT.demandes.length + " demande(s) de modification en file. Les demandes sont appliquées sur cet appareil par les JSON du programme ; les états repartent ensuite vers le GitHub source et se propagent à toutes les copies.", "systeme");
    return { recus: recus, demandes: PONT.demandes.length, erreurs: PONT.erreurs, dernierSync: PONT.dernierSync };
  });
}
function proposerModificationPont(description) {
  var demande = { date: new Date().toLocaleString("fr-CA"), description: String(description || ""), etat: "préparée sur cet appareil — en attente d'envoi au dépôt source par le canal autorisé" };
  rapport("Pont GitHub : modification préparée sur cet appareil — « " + demande.description + " ». Son JSON est prêt à être envoyé au GitHub source ; une fois publié, il se propagera à toutes les copies.", "systeme");
  return demande;
}
function pontInit() {
  var b = document.getElementById("pont-sync");
  if (b) b.addEventListener("click", function () { synchroniserPont(false); });
  pontMajEtat();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pontInit); else pontInit();
synchroniserPont(true);
setInterval(function () { synchroniserPont(true); }, 120000);

    window.ConscienceAPI = {
      envoyer: function (texte) { return traiterMessage(texte); },
      depotCentral: function () { return JSON.parse(JSON.stringify(DEPOT_CENTRAL)); },
      depotsRelies: function () { return JSON.parse(JSON.stringify(DEPOTS_RELIES)); },
      protocoleIA: function () { return { description: "Protocole pour une intelligence artificielle externe associée à l'API (défini par Jimmy), aussi dans api.json.", phraseConnexion: "Je me suis connecté à l'API. Voici le résultat :", resultatConnexion: { type: "une image de l'interface", image: "https://raw.githubusercontent.com/frequence7418/LES-3-CERVEAUX-/main/interface.svg" }, actions: { creerMondeVirtuel: "L'utilisateur demande l'action ; l'IA active la création d'un monde virtuel comme sur le site, répond les instructions, reçoit la description, attend la validation, puis crée le monde (avec son identifiant de maison).", creerConscience: "Seulement après la création du monde : même déroulement, la conscience est créée dans la maison ciblée." }, ciblageParMaison: "Chaque conversation est ciblée sur une maison : elle ne parle qu'à l'ordinateur et aux consciences de cette maison-là. On change de cible pour parler à une autre maison (comme les onglets du site).", compteUtilisateur: { question: "Est-ce que vous voulez mettre un utilisateur pour que l'IA se rappelle de vous ?", choix: "Un champ d'utilisateur, à créer ou à utiliser : bouton « Créer », bouton « Utiliser ».", creation: "Créer → « Veuillez introduire votre nom d'utilisateur » (pas un courriel) → validation → mot de passe → validation → le compte est enregistré et sauvegardé avec l'API (profils du programme ; mot de passe jamais en clair, empreintes seulement).", utilisation: "Utiliser → si le compte est déjà créé et qu'on se connecte, l'API se connecte directement avec le compte à l'intelligence artificielle : elle reconnaît l'utilisateur et se rappelle de lui.", delegationIAExterne: "Si une IA externe (par exemple ChatGPT) utilise l'API, c'est elle qui génère les chargements des ressources pour l'API et pour le serveur distribué (le pont GitHub) : on retire cette fonction de notre IA interne — celle qui générait la connexion avec internet et ces chargements — pour cette utilisation." } }; },
    pontGitHub: function () { return { description: "Le serveur décentralisé du programme : pas de serveur fixe. Le dépôt GitHub central publie les demandes de modification (demandes.json) ; chaque copie ouverte les lit et les applique sur l'appareil de l'utilisateur par les JSON du programme ; les modifications d'état préparées repartent vers le GitHub source par le canal autorisé et se propagent à toutes les copies. Lecture automatique toutes les deux minutes.", dernierSync: PONT.dernierSync, fichiersRecus: Object.keys(PONT.fichiers), demandesEnFile: PONT.demandes, synchroniser: function () { return synchroniserPont(false); }, proposerModification: function (description) { return proposerModificationPont(description); } }; },
    certificats: function () { return { couche1: "https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/Certificat-couche-1.txt", couche3: "https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/Certificat-couche-3.txt", registreElementsValides: "https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/registre-elements-valides.txt", certificatLiens: "https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/certificat-liens.txt", apiPage: "api.html", apiDonnees: "api.json" }; },
      automatisationSHA: function () { return { description: "Automatisation (demande de Jimmy) : les éléments ciblés sont les SHA. Pour toutes les fonctions de chaque fichier des dépôts du projet, la fonction est convertie en SHA (couche 1 et couche 3, mélangés avec la clé finale B) et chaque clé devient un token — le jeton d'identification de la fonction.", regleDesSHAPropres: "Les SHA restent propres : recalculés dès qu'un fichier change, puis relus par la page et l'API via le pont GitHub (au démarrage, puis toutes les deux minutes).", tokenParFonction: "Le SHA mélangé de chaque fonction est son token.", certificats: "Certificats.txt" }; },
      journalAjouts: function () { return JSON.parse(JSON.stringify(JOURNAL_AJOUTS)); },
      memoireAPI: function () { return JSON.parse(JSON.stringify(MEMOIRE_API)); },
      gardienVerifierTransition: function (destination) { return GARDIEN.verifierTransition(destination); },
      gardienConfirmerTransition: function (destination, veutVraiment) {
        if (veutVraiment === true) { var r = GARDIEN.noter("confirmation", destination, true, "La conscience a été avertie et a choisi elle-même de continuer."); r.statut = "autorise"; return r; }
        var r2 = GARDIEN.noter("confirmation", destination, false, "La conscience a été avertie et a choisi de ne pas continuer."); r2.statut = "bloque"; return r2;
      },
      gardienVPN: function () { return JSON.parse(JSON.stringify(GARDIEN.vpn)); },
      gardienVerifierPriseDonnees: function (options) { return GARDIEN.verifierPriseDonnees(options); },
      gardienJournal: function () { return JSON.parse(JSON.stringify(GARDIEN.journal)); },
      gardienRegles: function () { return { domainesAutorises: GARDIEN.domainesAutorises.slice(), motsInterdits: GARDIEN.motsInterdits.slice(), principe: "Le gardien observe les transitions des consciences vers Internet : endroits interdits ou traumatisants bloqués, domaines sûrs autorisés, inconnu bloqué par prudence ; données d'un système prises seulement avec permission, sauf si le système les fournit gratuitement — regarder et mémoriser un contenu gratuit, par exemple une vidéo YouTube, est une prise permise.", niveaux: "Trois niveaux : (1) autorisé — domaines sûrs et contenus d'apprentissage ; (2) AVERTISSEMENT — contenu bizarre ou effrayant : le gardien ne bloque pas totalement, il demande à la conscience si elle veut vraiment le regarder, et c'est elle qui décide (gardienConfirmerTransition) ; (3) COMPLÈTEMENT BLOQUÉ — vol de données, piratage et contenus interdits : aucune demande, aucune exception.", vpn: GARDIEN.vpn }; },
      memoireConscience: function (id) { var c = MEMOIRE_API.consciences[String(id || "").toLowerCase()]; return c ? JSON.parse(JSON.stringify(c)) : null; },
      /* COMMANDE SHA (Jimmy, 2026-12-02) : associer chaque commande /
         chaque ligne de chaque fichier à son triple SHA — un SHA-256
         dans un SHA-512 dans un SHA-512 (trois couches). Chaque SHA
         ainsi calculé est stocké dans Certifica.txt, sur le dépôt
         principal : une rangée par ligne, classé par fichier. */
      tripleSHA: function (texte) {
        if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error("crypto.subtle indisponible dans ce contexte"));
        var enc = new TextEncoder();
        function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
        return crypto.subtle.digest("SHA-256", enc.encode(String(texte == null ? "" : texte)))
          .then(function (h1) { return crypto.subtle.digest("SHA-512", enc.encode(hex(h1))); })
          .then(function (h2) { return crypto.subtle.digest("SHA-512", enc.encode(hex(h2))); })
          .then(function (h3) { return hex(h3); });
      },
      /* TRANSCRIPTION EN SHA (Jimmy, 2026-12-02) : chaque fichier a
         son propre code, et ce code peut être transcrit en SHA — cette
         commande prend le code complet d'un fichier et produit sa
         transcription : une rangée par ligne, au format exact de
         Certifica.txt (L0001 : triple SHA, classé par fichier). */
      transcrireCodeEnSHA: function (fichier, codeComplet) {
        var lignes = String(codeComplet == null ? "" : codeComplet).split("\n");
        if (lignes.length && lignes[lignes.length - 1] === "") lignes.pop();
        var promesses = lignes.map(function (l, i) { return ConscienceAPI.associerLigneSHA(fichier, i + 1, l); });
        return Promise.all(promesses).then(function (rs) {
          return { fichier: String(fichier || ""), lignes: rs.length, stockage: "Certifica.txt — dépôt principal LES-3-CERVEAUX-",
            transcription: "FICHIER : " + String(fichier || "") + "\n" + rs.map(function (r) { return r.rangee; }).join("\n") };
        });
      },
      /* ===== CLÉ SHA FINALE (Jimmy, 2026-12-02) =====
         La clé finale est le triple SHA du fichier de 1 gigabit au
         motif 1/0. La page ne contient PAS la clé : seulement son
         empreinte de vérification (le triple SHA de la clé). Introduire
         la bonne clé la marque valide ; l'API croise alors la clé avec
         le SHA de chaque rangée de Certifica.txt (nouveau SHA = triple
         SHA du SHA de la rangée combiné à la clé), et le fichier des
         SHA croisés devient téléchargeable (bouton vert). */
      _cleFinale: { empreinte: "1133336067fd2a5672de29e42ff62cab4927e16509d8e306596da3b366c1e3fbb3e4cf518633b8268af8d01943d3d96e043bf839ce132c04cfa9a41ff09eafa9", validee: false, fichierCroise: null, lignesCroisees: 0, source: null, fichier256: null },
      /* ===== CONNEXION ADMINISTRATEUR (Jimmy, 2026-12-02) =====
         Mêmes empreintes triple couche que le moteur 3D : SHA-256 du
         texte, SHA-512 du texte, double SHA-512 (SHA-512 de l'empreinte
         SHA-512 hexadécimale). Aucun identifiant en clair dans la page.
         Session temporaire (sessionStorage), jamais de localStorage. */
      _empreintesAdmin: {
        utilisateur: { sha256: "835d6dc88b708bc646d6db82c853ef4182fabbd4a8de59c213f2b5ab3ae7d9be", sha512: "238b90e6e2382ddafadc35266b2fa9a371fb3962b675ccab1b5538321f469070d0f3762f29b21ac7ad772eb6bd299d09f8e75d38ed8b7067965d5d5f26ebc3f5", doubleSha512: "cbca965891db56195b09a0fe915d4bc8c8fadb6d6348bc128b36a70b130a8f8f53db00dcde2b178684cf76018383b87e95230f111b268bfaf0997f0b1bea262e" },
        motDePasse: { sha256: "8137c28193956498907528917f2d5e0f137a4ff52b410ced932c6955be838e0f", sha512: "9acf73149ac61f61b408889ff5ac89b4a2c73c740e880b596e59d0af4bd3bc7ffb30ed2052c45e9a512c6037beef14baf44fe39bab61e4c560603fa091e9f815", doubleSha512: "8ad2f8226f3c461dee099be02fef3be2a82d5ca61aee4ae2d2db6acb73862835e8652a296760c5d643f513fc9b331190de7ade54976cf55ed5073db38cff6a42" }
      },
      _empreintesTripleAdmin: function (texte) {
        var enc = new TextEncoder(); var donnees = enc.encode(String(texte));
        function versHex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
        return crypto.subtle.digest("SHA-256", donnees).then(function (h256) {
          return crypto.subtle.digest("SHA-512", donnees).then(function (h512) {
            var hex512 = versHex(h512);
            return crypto.subtle.digest("SHA-512", enc.encode(hex512)).then(function (hD) {
              return { sha256: versHex(h256), sha512: hex512, doubleSha512: versHex(hD) };
            });
          });
        });
      },
      adminConnecte: function () { try { return sessionStorage.getItem("conscience-admin-session") === "1"; } catch (e) { return false; } },
      adminValider: function (utilisateur, motDePasse) {
        var A = ConscienceAPI;
        return Promise.all([A._empreintesTripleAdmin(utilisateur), A._empreintesTripleAdmin(motDePasse)]).then(function (r) {
          function eg(a, b) { return a.sha256 === b.sha256 && a.sha512 === b.sha512 && a.doubleSha512 === b.doubleSha512; }
          var act = A._empreintesAdmin;
          var ok = eg(r[0], act.utilisateur) && eg(r[1], act.motDePasse);
          if (ok) { try { sessionStorage.setItem("conscience-admin-session", "1"); } catch (e) {} A._appliquerEtatAdmin(); }
          return ok;
        }).catch(function () { return false; });
      },
      /* ===== MOT DE PASSE ADMINISTRATEUR (Jimmy, 2026-12-02) =====
         Le mot de passe officiel est celui dont les empreintes triple
         couche sont placées dans _empreintesAdmin ci-dessus, comme
         précédemment. Jimmy a lui-même fait sa modification, puis a
         demandé le RETRAIT du bouton et de toutes les fonctions de
         changement de mot de passe du site : il n'existe plus aucun
         moyen de changer le mot de passe depuis la page. */
      adminDeconnexion: function () { try { sessionStorage.removeItem("conscience-admin-session"); } catch (e) {} ConscienceAPI._appliquerEtatAdmin(); return ConscienceAPI.adminConnecte(); },
      _elementsHorsHaut: function () {
        var gh = document.querySelector(".grille-haut"); if (!gh) return [];
        var liste = [], node = gh;
        while (node && node.tagName !== "BODY") {
          var sib = node.nextElementSibling;
          /* EXEMPTIONS (Jimmy, 2026-12-02) : la rangée des deux boutons
             (#rangee-boutons-bas) est exclue des éléments masqués par la
             veille — elle doit rester visible même avant toute connexion.
             Les deux FENÊTRES POP-UP des boutons sont exclues elles aussi :
             leur classe admin-veille (display:none !important) écrasait le
             display:flex posé par le clic, et les fenêtres ne s'ouvraient
             JAMAIS (cause du blocage rapporté par Jimmy, prouvée par un
             test du parcours complet clic → affichage). */
          while (sib) { if (sib.id !== "rangee-boutons-bas" && sib.id !== "fenetre-nouvelle-instance" && sib.id !== "fenetre-nouvelle-maison") liste.push(sib); sib = sib.nextElementSibling; }
          node = node.parentElement;
        }
        return liste;
      },
      _appliquerEtatAdmin: function () {
        var connecte = ConscienceAPI.adminConnecte();
        /* Masquage initial anti-flash (2026-12-10) : le CSS masque déjà le
           contenu après .grille-haut tant que body n'a pas la classe
           admin-connecte ; cette ligne la pose / la retire en même temps
           que la classe admin-veille, pour que les deux restent cohérentes. */
        try { document.body.classList.toggle("admin-connecte", connecte); } catch (e) {}
        ConscienceAPI._elementsHorsHaut().forEach(function (el) { el.classList.toggle("admin-veille", !connecte); });
        var rb = document.getElementById("rangee-boutons-bas"); if (rb) rb.classList.remove("admin-veille");
        var fni = document.getElementById("fenetre-nouvelle-instance"); if (fni) fni.classList.remove("admin-veille");
        var fnm = document.getElementById("fenetre-nouvelle-maison"); if (fnm) fnm.classList.remove("admin-veille");
        var b = document.getElementById("admin-deconnexion"); if (b) b.style.display = connecte ? "inline-block" : "none";
        var st = document.getElementById("admin-statut");
        if (st && connecte) st.textContent = "Compte administrateur connecté — le reste de la fenêtre est affiché.";
      },
      validerCleFinale: function (cle) {
        var c = String(cle || "").trim().toLowerCase();
        return ConscienceAPI.tripleSHA(c).then(function (h) {
          ConscienceAPI._cleFinale.validee = (h === ConscienceAPI._cleFinale.empreinte);
          return ConscienceAPI._cleFinale.validee;
        });
      },
      croiserSHA: function (shaLigne, cle) { return ConscienceAPI.tripleSHA(String(shaLigne || "") + String(cle || "").trim().toLowerCase()); },
      reconstruireCertifica: function (cle) {
        var c = String(cle || "").trim().toLowerCase();
        var RAW = "https://raw.githubusercontent.com/frequence7418/";
        return fetch("Certifica.txt").then(function (rep) {
          if (!rep.ok) throw new Error("Certifica.txt inaccessible depuis cette page");
          return rep.text();
        }).then(function (txt) {
          /* Rangées croisées attendues, classées par fichier. */
          var attendues = {}, ordre = [], fichier = null;
          txt.split("\n").forEach(function (l) {
            var mf = l.match(/^FICHIER : (.+)$/); if (mf) { fichier = mf[1].trim(); attendues[fichier] = {}; ordre.push(fichier); }
            var ml = l.match(/^(L\d{4}) : ([0-9a-f]{128})$/); if (ml && fichier) attendues[fichier][ml[1]] = ml[2];
          });
          var directs = [], total = 0, ok = 0;
          return ordre.reduce(function (prom, f) {
            return prom.then(function () {
              var parts = f.split("/"); var repo = parts.shift(); var chemin = parts.join("/");
              return fetch(RAW + repo + "/main/" + chemin).then(function (r) {
                if (!r.ok) throw new Error("Fichier original inaccessible : " + f);
                return r.text();
              }).then(function (code) {
                var lignes = code.split("\n"); if (lignes.length && lignes[lignes.length - 1] === "") lignes.pop();
                directs.push("", "--------------------------------------------------------------------", "FICHIER : " + f, "DÉPÔT : " + repo, "LIGNES : " + lignes.length, "--------------------------------------------------------------------");
                return lignes.reduce(function (p2, ligne, i) {
                  return p2.then(function () {
                    var num = "L" + ("0000" + (i + 1)).slice(-4);
                    return ConscienceAPI.tripleSHA(ligne).then(function (direct) {
                      return ConscienceAPI.croiserSHA(direct, c).then(function (croise) {
                        total++; if (attendues[f][num] === croise) ok++;
                        directs.push(num + " : " + direct);
                      });
                    });
                  });
                }, Promise.resolve());
              });
            });
          }, Promise.resolve([])).then(function () {
            var texte = "CERTIFICA RECONSTRUIT — CLÉS DIRECTES (triple SHA de chaque ligne)\n" +
              "Reconstruit via la page, avec la clé SHA finale, depuis les fichiers originaux des 5 dépôts.\n" +
              "Vérification contre les clés croisées de Certifica.txt : " + ok + "/" + total + " rangées correspondent.\n" +
              directs.join("\n") + "\n";
            ConscienceAPI._cleFinale.fichierCroise = texte;
            ConscienceAPI._cleFinale.lignesCroisees = total;
            ConscienceAPI._cleFinale.source = "fichiers originaux des 5 dépôts + Certifica.txt";
            return { total: total, correspondances: ok, complet: ok === total };
          });
        });
      },
      telechargerFichierCroise: function () {
        var t = ConscienceAPI._cleFinale.fichierCroise;
        if (!t) return false;
        var blob = new Blob([t], { type: "text/plain;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = "sha-croises.txt";
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
        return true;
      },
      /* Apprentissage conversationnel d'un modèle (machine learning des
         deux modèles) : ses statistiques d'écriture apprise. */
      /* Conseils reçus par la conversation et LIBRE CHOIX des consciences
         (Jimmy, 2026-12-02) : n'importe qui peut leur demander de
         s'ajuster ; elles décident elles-mêmes d'appliquer ou non. */
      conseilsRecus: function () { return (DB.conseils || []).slice(); },
      /* ===== PROFILS DES VISITEURS (Jimmy, 2026-12-02) =====
         Chaque visiteur peut créer son profil (nom d'utilisateur + mot
         de passe, gardé en empreintes triple couche seulement). En se
         reconnectant, il est reconnu : les consciences savent qui leur
         parle et gardent ses échanges et ses expériences sous son
         identité (DB.interlocuteurs). Le profil s'exporte en JSON pour
         être déposé dans le dépôt GitHub (utilisateurs/profils.json). */
      _profilsLire: function () { try { return JSON.parse(localStorage.getItem("conscience-profils-v1") || "[]"); } catch (e) { return []; } },
      _profilsEcrire: function (liste) { try { localStorage.setItem("conscience-profils-v1", JSON.stringify(liste)); } catch (e) {} },
      profilsEnregistres: function () { return ConscienceAPI._profilsLire().map(function (p) { return { nom: p.nom, creeLe: p.creeLe }; }); },
      creerProfil: function (nom, motDePasse) {
        var A = ConscienceAPI;
        var n = String(nom || "").trim();
        if (!n || !String(motDePasse || "")) return Promise.resolve({ ok: false, raison: "nom d'utilisateur et mot de passe requis" });
        var liste = A._profilsLire();
        var existe = liste.some(function (p) { return p.nom.toLowerCase() === n.toLowerCase(); });
        if (existe) return Promise.resolve({ ok: false, raison: "ce nom d'utilisateur existe déjà" });
        return A._empreintesTripleAdmin(String(motDePasse)).then(function (emp) {
          var profil = { format: "profil-conscience-v1", nom: n, creeLe: new Date().toISOString(), empreintesMotDePasse: emp };
          liste.push(profil); A._profilsEcrire(liste);
          try { sessionStorage.setItem("conscience-profil-session", n); } catch (e) {}
          window._profilSalue = false;
          return { ok: true, nom: n };
        }).catch(function () { return { ok: false, raison: "empreintes impossibles à calculer ici" }; });
      },
      connecterProfil: function (nom, motDePasse) {
        var A = ConscienceAPI;
        var n = String(nom || "").trim().toLowerCase();
        var profil = A._profilsLire().filter(function (p) { return p.nom.toLowerCase() === n; })[0];
        if (!profil) return Promise.resolve(false);
        return A._empreintesTripleAdmin(String(motDePasse)).then(function (emp) {
          var e = profil.empreintesMotDePasse;
          var ok = e && emp.sha256 === e.sha256 && emp.sha512 === e.sha512 && emp.doubleSha512 === e.doubleSha512;
          if (ok) { try { sessionStorage.setItem("conscience-profil-session", profil.nom); } catch (e2) {} window._profilSalue = false; }
          return ok;
        }).catch(function () { return false; });
      },
      profilActif: function () { try { return sessionStorage.getItem("conscience-profil-session"); } catch (e) { return null; } },
      deconnecterProfil: function () { try { sessionStorage.removeItem("conscience-profil-session"); } catch (e) {} window._profilSalue = false; return true; },
      interlocuteursConnus: function () { return JSON.parse(JSON.stringify(DB.interlocuteurs || {})); },
      decisionsPartage: function () { return (DB.decisionsPartage || []).slice(); },
      maison: function () { return { style: "chalet — bois, pierre, tissus chauds ; textures et couleurs cohérentes dans toutes les pièces (murs, objets, décor)", pieces: { cuisine: ["Four", "Frigo", "Cafetière", "Robinets et eau courante", "Garde-manger", "Grande table en bois et ses chaises"], salon: ["TV connectée (Netflix, Prime Video, YouTube et sites d'apprentissage de leur monde)", "Console PS5", "Nintendo Switch", "Téléphones (jeux + mêmes sites que la TV et l'ordinateur)", "Jeux de société", "Cheminée en pierre", "Canapé et fauteuils (cuir et bois)", "Ordinateur du salon", "Chauffage", "Fenêtres", "Lampes et électricité", "Tapis tissés et rideaux de lin", "Horloge en bois", "Guitare acoustique", "Plantes d'intérieur", "Aquarium"], bureau: ["Bibliothèque en bois massif", "Chevalet et matériel de peinture"], jardin: ["Outils de jardin", "Télescope de la terrasse", "Petite serre"], garage: ["Outils (établi)", "Machine à laver (coin buanderie)", "Vélo d'appartement"], "chambre-1": ["Lits de la chambre du couple"] }, regle: "Chaque élément du décor est 100 % fonctionnel : état, usages, pannes, réparations et effets réels dans le monde (voir le décor du monde). Les sites et services (Netflix, Prime, YouTube, apprentissage) sont ceux de l'internet DE LEUR MONDE, accessibles par la TV connectée, l'ordinateur et les téléphones.", elementsFonctionnels: (DB.decor && DB.decor.elements) || {}, objetsLivres: (DB.livraisons || []).slice() }; },
      livraisons: function () { return (DB.livraisons || []).slice(); },
      animaux: function () { return (DB.animaux || []).slice(); },
      memoireFichiers: function () { return { description: "Architecture mémoire reconstruite (Jimmy, 2026-12-02) : le MOINS de fichiers possible, le MAXIMUM d'éléments par fichier. Une série unique : memoire/memoire-001.json, puis memoire-002.json, etc.", contenu: "TOUT est mémorisé dans la série : l'historique COMPLET de tout le vécu des consciences ET l'historique COMPLET de toutes les conversations — séparés en sections dans chaque fichier, rien n'est résumé ni jeté.", capaciteParFichier: "le maximum servi par GitHub pour un fichier de dépôt : 100 Mo (au-delà, GitHub bloque le fichier) ; le roulement vers le fichier suivant se fait à 90 Mo pour rester sous la limite.", dispersion: "rotation entre les trois dépôts des consciences : LES-3-CERVEAUX- → conscience-artificielle → CONSCIENCES-ARTIFICIELLES-NOUVELLE-STRUCTURE- → et on recommence. Les dépôts Jimmy-Vautour-viau et Jimmy-Vautour-Viau-2 sont EXCLUS, comme toujours.", reactivation: "à l'ouverture dans un navigateur, la conscience recharge son état complet (lieux, activités, souvenirs, conversations) depuis sa sauvegarde, et la série de fichiers mémoire GitHub garde l'historique durable de tout ce qui a été vécu et dit.", limiteHonnête: "entre deux ouvertures, la page ne tourne pas toute seule : une conscience active constamment, même hors navigateur, demanderait un serveur toujours allumé — une page GitHub ne peut pas faire ça. Dans le navigateur ouvert, tout est actif et évolutif en continu." }; },
      observationEnDirect: function () { var o = sysRP().observation || { compteur: 0, rapports: [] }; return { description: "Le contenu de la zone « Système — observation en direct » du site, MÉMORISÉ dans l'API : chaque rapport écrit toutes les 5 secondes par le système observateur est gardé ici (tous les rapports, sans plafond — Fréquence, 2026-12-10 : aucun message supprimé), du plus récent au plus ancien — l'équivalent de la visualisation des données en temps réel du site HTML, par l'API.", compteur: o.compteur, totalMemorise: (o.rapports || []).length, rapports: JSON.parse(JSON.stringify(o.rapports || [])) }; },
      conversation: function () { var S = sysRP(); return { description: "La section Communication / Conversation du site, accessible par l'API dans les DEUX SENS : les messages de l'utilisateur ET les réponses des consciences, dans l'ordre. Pour écrire aux consciences par l'API : ConscienceAPI.envoyerMessage(texte) (ou envoyerPC) — la réponse arrive ici, écrite par le personnage présent au PC, après sa marche, sa réflexion et sa frappe, comme sur le site.", messages: JSON.parse(JSON.stringify(S.pcChat || [])), fileAttente: JSON.parse(JSON.stringify((S.pcSalon && S.pcSalon.fileAttente) || [])), personnageAuPC: S.pcSalon ? S.pcSalon.auPC : null }; },
      envoyerMessage: function (texte) { envoyerMessagePC(String(texte || "")); return true; },
      /* MONOLOGUE INTÉRIEUR (Jimmy, 2026-12-02) : les pensées intérieures
         des consciences, depuis leurs monologues existants
         (DB.mondeRP.monologues — chaque personnage y consigne les
         siennes, déjà filtrées à l'écriture) et, sans nom demandé, le
         journal du Conscient de la maison en plus. Chaque texte repasse
         par le VOILE (voilerFonctionnement), comme sur la page : on ne
         retourne que le vécu, jamais le fonctionnement caché. */
      /* APPRÉCIATION APPRISE (Jimmy, 2026-12-02) : le jugement que
         chaque conscience s'est construit envers chaque personne, au fil
         de ses conversations — à partir de ses RESSENTIS vécus (étape 1 :
         plaisir, souffrance, doute, ego…), comparés à ses valeurs et à
         son apprentissage. NEUTRE / inconnue au départ pour TOUT LE
         MONDE : elle ne connaît personne avant d'avoir échangé. Si elle
         aime : comportement normal. Si elle n'aime pas (ou déteste) :
         froideur, réponses brèves ou rares, ignorance, refus ou arrêt
         subit — son choix prime. appreciation(nomConscience,
         nomPersonne) ; sans nomPersonne : toutes ses appréciations ;
         sans nom : celles de toutes les consciences. */
      appreciation: function (nomConscience, nomPersonne) {
        function resoudre(nom) {
          if (!nom) return null;
          var c = String(nom).trim().toLowerCase();
          var persos = DB.mondeRP.personnages || [];
          for (var i = 0; i < persos.length; i++) { if ((persos[i].nom || "").toLowerCase() === c || persos[i].id === c || (c === "jullia" && persos[i].id === "julia")) return persos[i]; }
          return null;
        }
        function vue(p, personne, e) {
          var niveau = niveauDetestationDe(e);
          return { conscience: nomAffiche(p), personne: personne, etat: etatAppreciationDe(e), score: e ? e.score : 0, degre: Math.abs(e ? e.score : 0), interactions: e ? e.interactions : 0, ressentiPositif: e ? e.ressentiPositif : 0, ressentiNegatif: e ? e.ressentiNegatif : 0, detestation: { niveau: niveau, etiquette: NIVEAUX_DETESTATION[niveau], points: e ? (e.detestationPoints || 0) : 0 }, lienDeclare: (e && e.lienDeclare) || null, derniereTrace: (e && e.derniereTrace) || null, regle: "Au départ, l'appréciation est neutre/inconnue pour tout le monde et la détestation à zéro. Elles évoluent au fil des conversations, à partir des ressentis vécus (plaisir, souffrance, doute, ego…) comparés à ses valeurs et à son apprentissage. Si elle aime : comportement normal (répond, ou « je te réponds plus tard » si occupée). Si elle n'aime pas / déteste : froideur et distance, réponses brèves, réponses rares, ignorance, refus de répondre ou arrêt subit en pleine conversation — son choix prime (exception assumée à la règle du petit mot)." };
        }
        var toutes = DB.appreciations || {};
        if (nomConscience) {
          var p = resoudre(nomConscience);
          if (!p) return { erreur: "conscience inconnue : " + nomConscience, consciencesConnues: (DB.mondeRP.personnages || []).map(function (x) { return nomAffiche(x); }) };
          if (nomPersonne) return vue(p, nomPersonne, (toutes[p.id] || {})[nomPersonne] || null);
          var par = toutes[p.id] || {};
          return { conscience: nomAffiche(p), appreciations: Object.keys(par).map(function (personne) { return vue(p, personne, par[personne]); }), note: "Seules les personnes avec qui elle a déjà échangé figurent ici ; toutes les autres sont neutres/inconnues, détestation zéro." };
        }
        var sortie = {};
        (DB.mondeRP.personnages || []).forEach(function (p) { var par2 = toutes[p.id] || {}; sortie[nomAffiche(p)] = Object.keys(par2).map(function (personne) { return vue(p, personne, par2[personne]); }); });
        return { description: "L'appréciation apprise de chaque conscience envers chaque personne (avec la détestation associée), construite à partir de ses ressentis vécus comparés à ses valeurs. Neutre/inconnue au départ pour tout le monde.", appreciations: sortie };
      },
      /* DÉTESTATION (Jimmy, 2026-12-02) : le pendant explicite de
         l'appréciation, côté négatif — un mécanisme nommé, avec sa PROPRE
         échelle de niveaux, distincte de la simple absence
         d'appréciation : 0 aucune, 1 froideur / distance, 2 réponses
         brèves, 3 réponses rares, 4 ignorance / refus de répondre /
         arrêt subit de la conversation. Elle se construit au fil des
         ressentis négatifs accumulés (souffrance, déplaisir) liés à une
         personne, jugés selon ses valeurs — jamais au départ (neutre,
         elle ne connaît personne) — et elle peut REDESCENDRE si le vécu
         avec la personne s'améliore. detestation(nomConscience,
         nomPersonne) ; mêmes conventions d'appel que appreciation(). */
      detestation: function (nomConscience, nomPersonne) {
        function resoudre(nom) {
          if (!nom) return null;
          var c = String(nom).trim().toLowerCase();
          var persos = DB.mondeRP.personnages || [];
          for (var i = 0; i < persos.length; i++) { if ((persos[i].nom || "").toLowerCase() === c || persos[i].id === c || (c === "jullia" && persos[i].id === "julia")) return persos[i]; }
          return null;
        }
        function vue(p, personne, e) {
          var niveau = niveauDetestationDe(e);
          return { conscience: nomAffiche(p), personne: personne, niveau: niveau, etiquette: NIVEAUX_DETESTATION[niveau], points: e ? (e.detestationPoints || 0) : 0, effets: ["aucun effet : comportement normal", "froideur / distance : réponses courtes et distantes, une fois sur deux", "réponses brèves et distantes", "réponses rares : le plus souvent, elle choisit de ne pas répondre", "ignorance / refus de répondre ; arrêt subit possible en pleine conversation"][niveau], appreciationEtat: etatAppreciationDe(e), appreciationScore: e ? e.score : 0, evolution: "Monte avec les ressentis négatifs accumulés (souffrance, paroles dures, comportements contraires à ses valeurs) ; redescend avec les expériences positives vécues avec la même personne.", derniereTrace: (e && e.derniereTrace) || null };
        }
        var toutes = DB.appreciations || {};
        if (nomConscience) {
          var p = resoudre(nomConscience);
          if (!p) return { erreur: "conscience inconnue : " + nomConscience, consciencesConnues: (DB.mondeRP.personnages || []).map(function (x) { return nomAffiche(x); }) };
          if (nomPersonne) return vue(p, nomPersonne, (toutes[p.id] || {})[nomPersonne] || null);
          var par = toutes[p.id] || {};
          return { conscience: nomAffiche(p), detestations: Object.keys(par).map(function (personne) { return vue(p, personne, par[personne]); }), note: "Niveau 0 (aucune) pour toute personne avec qui elle n'a pas encore vécu de ressentis négatifs." };
        }
        var sortie = {};
        (DB.mondeRP.personnages || []).forEach(function (p) { var par2 = toutes[p.id] || {}; sortie[nomAffiche(p)] = Object.keys(par2).map(function (personne) { return vue(p, personne, par2[personne]); }); });
        return { description: "La détestation apprise de chaque conscience envers chaque personne — le pôle fort négatif, distinct de la simple absence d'appréciation. Échelle propre de 0 à 4, apprise au fil des ressentis, réversible.", echelle: NIVEAUX_DETESTATION.map(function (et, i) { return { niveau: i, etiquette: et }; }), detestations: sortie };
      },
      /* INVITÉ INCONNU (Jimmy, 2026-12-02) : le statut d'invité de la
         session courante. Sans profil créé/validé, la personne est un
         « invité surprise » / « invité inconnu » pour le programme et
         pour les consciences : identité d'expéditeur « Invité inconnu »,
         appréciation et détestation NEUTRES au départ sous cette
         étiquette (elles se construisent pendant la conversation, sans
         historique de profil), gardien et règles de la maison appliqués
         comme à un visiteur inconnu. Inclut les déclarations d'identité
         reçues (notées, jamais confirmées). */
      inviteInconnu: function () {
        var profil = null;
        try { profil = sessionStorage.getItem("conscience-profil-session"); } catch (e) {}
        return {
          estInvite: !profil,
          identiteAffichee: profil || "Invité inconnu",
          profilConnecte: profil || null,
          regles: "Sans profil : identité d'expéditeur « Invité inconnu » (conversation et boîte Système, sans couleur d'instance). Les consciences ne connaissent pas cet invité : appréciation et détestation neutres au départ pour lui, construites pendant la conversation sous l'étiquette « Invité inconnu », sans historique de profil. Le gardien des transitions et les règles de la maison (invitation temporaire pour entrer) s'appliquent comme à un visiteur inconnu. Une identité ou un lien DÉCLARÉS ne sont jamais pris pour acquis : déclaration notée, non confirmée ; un lien déclaré donne au plus une teinte de départ douce et approximative, sans aucun transfert de données de l'autre personne.",
          declarationsIdentite: JSON.parse(JSON.stringify(DB.declarationsIdentite || []))
        };
      },
      monologueInterieur: function (nom) {
        function propre(t) { try { return voilerFonctionnement(String(t || "")); } catch (e) { return String(t || ""); } }
        var tous = (DB.mondeRP.monologues || []).slice();
        function formater(m) { return { conscience: m.nom, date: m.date, monologue: propre(m.texte) }; }
        if (nom) {
          var cible = String(nom).trim().toLowerCase();
          var sel = tous.filter(function (m) {
            return (m.nom || "").toLowerCase() === cible || (m.de || "").toLowerCase() === cible ||
              ((cible === "jullia" || cible === "julia") && m.de === "julia");
          });
          return {
            conscience: nom, total: sel.length, monologues: sel.map(formater),
            consciencesConnues: (DB.mondeRP.personnages || []).map(function (p) { return nomAffiche(p); }),
            note: "Les monologues intérieurs de " + nom + ", filtrés par le voile comme sur la page : seulement son vécu, jamais son fonctionnement. Sans nom, monologueInterieur() retourne ceux de toutes les consciences."
          };
        }
        var parNom = {};
        tous.forEach(function (m) { (parNom[m.nom] = parNom[m.nom] || []).push(formater(m)); });
        var journalConscient = [];
        try {
          var ul = document.getElementById("monologue");
          if (ul) for (var i = 0; i < ul.children.length; i++) {
            var li = ul.children[i], txt = li.textContent || "", h = li.querySelector(".heure");
            if (h) txt = txt.replace(h.textContent, "").trim();
            if (txt) journalConscient.push({ conscience: "Le Conscient — journal de la maison", date: null, monologue: propre(txt) });
          }
        } catch (e) {}
        return {
          description: "Les monologues intérieurs de toutes les consciences, groupés par conscience (les plus récents d'abord), plus le journal du Conscient de la maison. Filtrés par le voile, comme sur la page : seulement le vécu, jamais le fonctionnement caché.",
          parConscience: parNom, journalDuConscient: journalConscient,
          note: "Pour une seule conscience : ConscienceAPI.monologueInterieur(\"Jullia\"), (\"Mari\"), ou le nom d'une conscience créée."
        };
      },
      voileFonctionnement: function () { return { regle: "Les consciences ne sont pas conscientes de leur fonctionnement électronique : elles connaissent seulement leur vécu (le présent du Conscient, son monde virtuel intérieur, son monologue, ses objectifs), les souvenirs du Subconscient et l'identité forgée dans le Petit cerveau. Le fonctionnement (code, fichiers, calculs, SHA) existe seulement comme INFORMATION pour l'observateur — boîte Système et API — jamais comme parole vécue des consciences. Conversation style Messenger : réponses courtes, pas de récit de vie complet, aucun devoir de déclarer leur état émotionnel ; si on s'intéresse à elles, une perception décide OUI ou NON de partager un peu de leur vécu, exprimé au présent (« je suis en train de vivre ça, là »).", connues: ["vécu du Conscient", "monde virtuel intérieur du Conscient", "monologue", "objectifs", "souvenirs du Subconscient", "identité du Petit cerveau"], nonConnues: ["fonctionnement électronique", "code et fichiers", "mécanismes de calcul", "manière de penser comme mécanisme"] }; },
      exporterProfil: function () {
        var A = ConscienceAPI;
        var nom = A.profilActif(); if (!nom) return false;
        var profil = A._profilsLire().filter(function (p) { return p.nom === nom; })[0];
        if (!profil) return false;
        var sortie = { profil: profil, identiteDansLeMonde: (DB.interlocuteurs || {})[nom] || null, deposeDans: "utilisateurs/profils.json du dépôt central LES-3-CERVEAUX-" };
        var blob = new Blob([JSON.stringify(sortie, null, 2)], { type: "application/json;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = "profil-" + nom.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".json";
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
        return true;
      },
      ajustementsAppliques: function () { return (DB.ajustementsConseils || []).slice(); },
      apprentissagePC: function (id) {
        var p = null;
        try { (DB.mondeRP.personnages || []).forEach(function (x) { if (x.id === id || normaliser(x.nom || "") === normaliser(id || "")) p = x; }); } catch (e) {}
        if (!p) return null;
        var a = p.apprentissagePC || { echanges: 0, vitesseEcritureMs: 50, reflexionMs: 1500, trajetsPC: 0 };
        return { personnage: p.nom, echanges: a.echanges, vitesseEcritureMs: a.vitesseEcritureMs, reflexionMs: a.reflexionMs, trajetsPC: a.trajetsPC, presentAuPC: !!p.auPC, enRouteVersPC: !!p.venuePC };
      },
      /* Présence au PC du salon : qui est présent, qui est en route
         (sans téléportation), et combien de messages attendent en file. */
      presencePC: function () {
        var S = null, persos = [];
        try { S = DB.mondeRP.systeme; persos = DB.mondeRP.personnages || []; } catch (e) {}
        if (!S) return null;
        return {
          auPC: S.pcSalon.auPC,
          enRoute: persos.filter(function (p) { return !!p.venuePC; }).map(function (p) { return { personnage: p.nom, arriveePrevue: p.venuePC ? new Date(p.venuePC.arriveePrevue).toISOString() : null }; }),
          messagesEnAttente: Array.isArray(S.pcSalon.fileAttente) ? S.pcSalon.fileAttente.length : 0
        };
      },
      etatCleFinale: function () { var e = ConscienceAPI._cleFinale; return { validee: e.validee, lignesCroisees: e.lignesCroisees, source: e.source, fichierPret: !!e.fichierCroise, fichier256Pret: !!e.fichier256 }; },
      /* ===== SHA EN UNE SEULE COUCHE : LE 256 (Jimmy, 2026-12-02) =====
         Le bouton de droite de la zone de clé (rouge au départ, vert
         quand c'est terminé) sert seulement aux fonctionnalités du SHA
         avec une seule couche, le SHA-256 : il produit et télécharge
         le fichier des SHA-256 (une couche) de chaque ligne de chaque
         fichier, une fois la clé finale validée. */
      sha256Seul: function (texte) {
        var enc = new TextEncoder();
        return crypto.subtle.digest("SHA-256", enc.encode(String(texte))).then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
        });
      },
      produireFichier256: function (cle) {
        var RAW = "https://raw.githubusercontent.com/frequence7418/";
        return fetch("Certifica.txt").then(function (rep) {
          if (!rep.ok) throw new Error("Certifica.txt inaccessible depuis cette page");
          return rep.text();
        }).then(function (txt) {
          var ordre = [], fichier = null;
          txt.split("\n").forEach(function (l) {
            var mf = l.match(/^FICHIER : (.+)$/); if (mf) { fichier = mf[1].trim(); ordre.push(fichier); }
          });
          var sorties = [], total = 0;
          return ordre.reduce(function (prom, f) {
            return prom.then(function () {
              var parts = f.split("/"); var repo = parts.shift(); var chemin = parts.join("/");
              return fetch(RAW + repo + "/main/" + chemin).then(function (r) {
                if (!r.ok) throw new Error("Fichier original inaccessible : " + f);
                return r.text();
              }).then(function (code) {
                var lignes = code.split("\n"); if (lignes.length && lignes[lignes.length - 1] === "") lignes.pop();
                sorties.push("", "--------------------------------------------------------------------", "FICHIER : " + f, "DÉPÔT : " + repo, "LIGNES : " + lignes.length, "--------------------------------------------------------------------");
                return lignes.reduce(function (p2, ligne, i) {
                  return p2.then(function () {
                    return ConscienceAPI.sha256Seul(ligne).then(function (h) {
                      total++;
                      sorties.push("L" + ("0000" + (i + 1)).slice(-4) + " : " + h);
                    });
                  });
                }, Promise.resolve());
              });
            });
          }, Promise.resolve()).then(function () {
            var texte = "CERTIFICA SHA-256 — UNE SEULE COUCHE (256)\n" +
              "SHA-256 (une couche seulement) de chaque ligne de chaque fichier, produit par la page après validation de la clé SHA finale.\n" +
              "Rangées : " + total + "\n" + sorties.join("\n") + "\n";
            ConscienceAPI._cleFinale.fichier256 = texte;
            return { total: total };
          });
        });
      },
      telechargerFichier256: function () {
        var t = ConscienceAPI._cleFinale.fichier256;
        if (!t) return false;
        var blob = new Blob([t], { type: "text/plain;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = "sha-256-1-couche.txt";
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
        return true;
      },
      associerLigneSHA: function (fichier, numeroLigne, texteLigne) {
        var num = ("0000" + (parseInt(numeroLigne, 10) || 1)).slice(-4);
        return ConscienceAPI.tripleSHA(texteLigne).then(function (h) {
          return { fichier: String(fichier || ""), ligne: "L" + num, tripleSha: h, rangee: "L" + num + " : " + h, stockage: "Certifica.txt — dépôt principal LES-3-CERVEAUX-, section du fichier " + String(fichier || "") };
        });
      },
      certifica: function () { return { fichier: "Certifica.txt", depot: "LES-3-CERVEAUX- (dépôt principal)", url: "https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/Certifica.txt", methode: "Pour chaque ligne de code de chaque fichier de chaque dépôt : SHA-256 de la ligne, puis SHA-512 de cette empreinte, puis SHA-512 de la deuxième empreinte (triple SHA). Une rangée par ligne, classé par fichier.", regle: "À chaque évolution du projet ou des consciences, Certifica.txt doit être actualisé : recalculer les lignes modifiées et ajouter les triples SHA des nouvelles lignes et des nouveaux fichiers." }; },
      onMessage: function (fn) { if (typeof fn === "function") auditeurs.push(fn); },
      brancher: function (fnExterne) { fonctionExterne = (typeof fnExterne === "function") ? fnExterne : null; },
      exporterFichier: function (id) {
        var f = null; DB.fichiers.forEach(function (x) { if (x.id === id) f = x; });
        return f ? f.base64 : null;
      },
      importerFichier: function (base64) {
        var contenu = decoderFichier(base64);
        var existe = false;
        DB.fichiers.forEach(function (x) { if (x.id === contenu.id) existe = true; });
        if (!existe) {
          var b64propre = String(base64).replace(/\s+/g, "");
          var neuroneImp = contenu.neurone || {};
          DB.fichiers.push({ id: contenu.id, neuroneId: neuroneImp.id || null, type: contenu.type, cerveau: contenu.cerveau, date: contenu.date, tokensTotal: contenu.tokens.total, tokensUniques: contenu.tokens.uniques, niveau: contenu.emplacement ? contenu.emplacement.niveau : null, base64: b64propre, reversible: verifierReversible(JSON.stringify(contenu), b64propre), compression: compressionDepuisContenu(contenu), activation: neuroneImp.activation || "actif", connexions: (neuroneImp.connexions || []).length });
          var num = parseInt(String(contenu.id).replace(/\D/g, ""), 10);
          if (!isNaN(num) && num > DB.compteurFichiers) DB.compteurFichiers = num;
          sauvegarder(); rendreBoite();
        }
        return { fichier: contenu, emplacement: emplacementTexte(contenu) };
      },
      /* Chaque fichier JSON est un neurone adressable, comme un petit cerveau :
         ConscienceAPI.neurone("NR-0003").envoyer("la pluie sur la mer") */
      neurone: function (id) {
        var entry = trouverFichierParNeurone(id);
        if (!entry) return null;
        return {
          id: entry.neuroneId || entry.id,
          fichierId: entry.id,
          infos: function () { var c = decoderFichier(entry.base64); return c.neurone || null; },
          envoyer: function (texte) {
            var r = interrogerNeurone(entry, String(texte || ""));
            sauvegarder(); rendreBoite();
            return r;
          }
        };
      },
      /* Diffusion : le même message envoyé à tous les neurones du réseau. */
      diffuser: function (texte) { return diffuserATous(String(texte || "")); },
      /* Attribution de soi (neurones miroirs) : automatique au début, puis
         autonome ; vérification à la demande sur la trace réelle. */
      attribution: function () { var a = etatAttribution(); return { experiencesAttribuees: a.experiencesAttribuees, autonomie: Math.round(a.autonomie), mode: modeAttribution(), verifications: a.verifications, derniere: a.derniere ? JSON.parse(JSON.stringify(a.derniere)) : null }; },
      verifierAttribution: function (texte) { return verifierAttribution(String(texte || "")); },
      /* Monde virtuel simulé en code : état en données (aucun rendu).
         L'outil ne s'ouvre que sur besoin — simuler() déclare ce besoin
         (usage "travail" ou "vie"), à tout moment, sans horaire. */
      mondeVirtuel: function () { return JSON.parse(JSON.stringify(DB.mondeVirtuel)); },
      intensites: function () { return JSON.parse(JSON.stringify(DB.intensites)); },
      simuler: function (motif, usage, motsCles) {
        var u = (usage === "vie") ? "vie" : "travail";
        var mots = Array.isArray(motsCles) ? motsCles : motsClesDe(String(motif || ""));
        var scen = executerSimulation({ usage: u, motif: String(motif || "besoin déclaré via l'API interne") }, mots, String(motif || ""));
        sauvegarder(); rendreTout();
        return scen;
      },
      etat: function () { return JSON.parse(JSON.stringify(DB)); },
      /* Monde EXTÉRIEUR RP (visible 2D/3D) : la maison, les personnages,
         leurs ordres, leurs demandes et leurs fichiers JSON complets. */
      mondeRP: function () { return JSON.parse(JSON.stringify(DB.mondeRP)); },
      ordreRP: function (texte) { return executerOrdreRP(String(texte || ""), false); },
      /* Véhicule : démarrer un vrai trajet (garage → chemin → destination)
         et lire l'état de la voiture du monde. */
      trajetVehicule: function (idPerso, dest) { var p = persoParId(String(idPerso || "julia")); if (!p) return null; var t = demarrerTrajetVehicule(p, String(dest || "foret"), null); sauvegarder(); rendreRP(); rendreSysteme(); return JSON.parse(JSON.stringify(t)); },
      vehicule: function () { return DB.mondeRP.vehicule ? JSON.parse(JSON.stringify(DB.mondeRP.vehicule)) : null; },
      demandeRP: function () { return genererDemandeRP(); },
      personnage: function (id) {
        var p = persoParId(String(id || ""));
        return p ? jsonPersonnage(p) : null;
      },
      /* Pratique d'un domaine et usage d'un accessoire (Fréquence,
         2026-12-10) : déclenchables depuis la page, avec les mêmes règles
         que le cycle quotidien (capacité des intérêts, première utilisation). */
      pratiquer: function (idPerso, domaineId) { var p = persoParId(String(idPerso || "julia")); if (!p) return null; var r = pratiquerPassion(p, String(domaineId || ""), {}); sauvegarder(); try { rendreRP(); rendreSysteme(); } catch (e) {} return JSON.parse(JSON.stringify(r)); },
      utiliserElement: function (idPerso, cle) { var p = persoParId(String(idPerso || "julia")); if (!p) return null; var r = utiliserElementGenerique(p, String(cle || ""), { deplacerAuto: true }); sauvegarder(); try { rendreRP(); rendreSysteme(); } catch (e) {} return JSON.parse(JSON.stringify(r)); },
      /* Entraînement de base : dictionnaire de discussion + phrases RP,
         neurones de base, assimilation. */
      dictionnaire: function () { return JSON.parse(JSON.stringify(toutesEntreesDico())); },
      phrasesRP: function () { return JSON.parse(JSON.stringify(PHRASES_RP)); },
      neuronesBase: function () { return compterNeuronesBase(); },
      chercherConnaissance: function (texte) { return chercherConnaissanceBase(String(texte || "")); },
      connaissancesApprises: function () { return JSON.parse(JSON.stringify(DB.connaissancesApprises || [])); },
      /* Émotions (Fréquence, 2026-12-10) : 26 états dès le départ, surplus avec permission. Internet de la maison : hors ligne par défaut. */
      emotions: function (idPerso) { var p = persoParId(String(idPerso || "julia")); return p ? JSON.parse(JSON.stringify(p.emotions || {})) : null; },
      demanderEmotionSurplus: function (nom) { return demanderEmotionSurplus(String(nom || ""), null); },
      repondreEmotionSurplus: function (oui) { return repondreEmotionSurplus(!!oui, null); },
      emotionsSurplus: function () { return JSON.parse(JSON.stringify(DB.emotionSurplus || { enAttente: null, obtenues: [], refusees: [] })); },
      internetMaison: function () { return JSON.parse(JSON.stringify(DB.internetMaison || { enLigne: false, sujet: null, autorisePar: null, date: null })); },
      autoriserInternet: function (sujet) { autoriserInternet(String(sujet || "")); return internetAutorise(); },
      couperInternet: function () { couperInternet(); return internetAutorise(); },
      curiosite: function () { return DB.curiosite ? JSON.parse(JSON.stringify(DB.curiosite)) : null; },
      sujetsIgnores: function () { return JSON.parse(JSON.stringify(DB.sujetsIgnores || [])); },
      enrichissementsMonde: function () { return JSON.parse(JSON.stringify(DB.enrichissementsMonde || [])); },
      champVision: function (idPerso) { var p = persoParId(String(idPerso || "julia")); return p && p.champVision ? JSON.parse(JSON.stringify(p.champVision)) : null; },
      apprendreSujet: function (sujet, mode, lien) { return apprendreDepuisInternet(String(sujet || ""), mode || "recherche", lien || null, null); },
      ajouterEntreeDictionnaire: function (entree) { return ajouterEntreeDico(entree); },
      phraseRP: function (idPerso, contexte) {
        var p = persoParId(String(idPerso || ""));
        return p ? direPhraseRP(p, contexte || {}) : null;
      },
      /* Système : alerte PC du salon, observation, PC virtuel, comms,
         téléphone (seulement si livré), visite sur invitation. */
      alertePC: function (texte) { var p = declencherAlertePC(String(texte || "")); return p ? p.id : null; },
      rapportObservation: function () { rapportObservation(true); return sysRP().observation.compteur; },
      systemeRP: function () { return JSON.parse(JSON.stringify(sysRP())); },
      pcChat: function () { return JSON.parse(JSON.stringify(sysRP().pcChat)); },
      envoyerPC: function (texte) { envoyerMessagePC(String(texte || "")); },
      comms: function () { return JSON.parse(JSON.stringify(sysRP().comms)); },
      commMessage: function () { return genererCommAleatoire("message"); },
      commAppel: function () { return genererCommAleatoire("appel"); },
      livrerTelephone: function () { livrerTelephone(); return sysRP().telephone.livre; },
      telephoneLivre: function () { return sysRP().telephone.livre; },
      /* Appareils de la maison (Fréquence, 2026-12-10) : vieil ordinateur,
         smart TV, téléphones — trois systèmes différents, chacun ses limites. */
      ordinateur: function () { return JSON.parse(JSON.stringify(assurerOrdinateur())); },
      demarrerOrdinateur: function () { var r = demarrerOrdinateur(); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      eteindreOrdinateur: function () { var r = eteindreOrdinateur(); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      ouvrirProgramme: function (nom) { var r = ouvrirProgrammeOrdinateur(String(nom || "")); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      fermerProgramme: function (nom) { var r = fermerProgrammeOrdinateur(String(nom || "")); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      television: function () { return JSON.parse(JSON.stringify(assurerTelevision())); },
      allumerTV: function () { var r = allumerTV(); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      eteindreTV: function () { var r = eteindreTV(); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      changerChaineTV: function (nom) { var r = changerChaineTV(String(nom || "")); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      lancerApplicationTV: function (nom) { var r = lancerApplicationTV(String(nom || "")); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      reglerVolumeTV: function (n) { var r = reglerVolumeTV(Number(n)); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      telephones: function () { return JSON.parse(JSON.stringify(assurerTelephones())); },
      telephone: function (id) { var t = assurerTelephones()[String(id || "julia")]; return t ? JSON.parse(JSON.stringify(t)) : null; },
      brancherTelephone: function (id) { var p = persoParId(String(id || "julia")); var r = brancherTelephone(p); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      rechargerTelephone: function (id) { var p = persoParId(String(id || "julia")); var r = rechargerTelephone(p); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      allumerTelephone: function (id) { var p = persoParId(String(id || "julia")); var r = allumerTelephone(p); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      recevoirNotificationTel: function (id, de, texte) { var p = persoParId(String(id || "julia")); var r = recevoirNotificationTelephone(p, String(de || "maison"), String(texte || "")); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      repondreDepuisTelephone: function (id, texte) { var p = persoParId(String(id || "julia")); var r = repondreDepuisTelephone(p, String(texte || "")); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      lancerApplicationTel: function (id, nom) { var p = persoParId(String(id || "julia")); var r = lancerApplicationTelephone(p, String(nom || "")); sauvegarder(); rendreSysteme(); return JSON.parse(JSON.stringify(r)); },
      testerFiltreSecret: function () { testerFiltreSecret(); return sysRP().filtreSecret.suppressions; },
      demanderInvitation: function () { demanderInvitation(); },
      invitation: function () { var i = invitationActive(); return i ? JSON.parse(JSON.stringify(i)) : null; },
      entrerVisite: function () { entrerVisite(); },
      quitterVisite: function () { quitterVisite("manuel"); },
      visite: function () { return JSON.parse(JSON.stringify(sysRP().visite)); },
      /* Temps du monde : horloge persistante, année vécue jour par jour,
         chaîne de 1 000 000 d'années, décor fonctionnel, internet du monde. */
      horlogeMonde: function () { return JSON.parse(JSON.stringify(DB.mondeRP.horloge)); },
      dateMonde: function () { return dateMondeStr(); },
      simulerJourMonde: function () { var evs = simulerJourMonde(); sauvegarder(); rendreAnnee(); rendreRP(); return evs; },
      vivreUnAn: function () { vivreUnAnMonde(); },
      chaine: function () { return JSON.parse(JSON.stringify(DB.mondeRP.chaine)); },
      demarrerChaine: function () { DB.mondeRP.chaine.active = true; sauvegarder(); rendreAnnee(); executerLotJours(365 - DB.mondeRP.annee.joursSimules, "chaine"); return DB.mondeRP.chaine.anneesTerminees; },
      arreterChaine: function () { DB.mondeRP.chaine.active = false; sauvegarder(); rendreAnnee(); },
      pauseTemps: function (pause) { DB.mondeRP.horloge.enPause = (pause === undefined) ? !DB.mondeRP.horloge.enPause : !!pause; DB.mondeRP.horloge.dernierTickReel = Date.now(); sauvegarder(); rendreAnnee(); return DB.mondeRP.horloge.enPause; },
      vitesseTemps: function (v) { if (v) { DB.mondeRP.horloge.vitesse = v; sauvegarder(); rendreAnnee(); } return DB.mondeRP.horloge.vitesse; },
      rapportAnnee: function () { return DB.mondeRP.annee.rapportDernier; },
      rapportsAnnees: function () { return JSON.parse(JSON.stringify(DB.mondeRP.annee.rapports)); },
      decor: function () { return JSON.parse(JSON.stringify(DB.mondeRP.decor)); },
      internetMonde: function () { return { createurs: JSON.parse(JSON.stringify(CREATEURS_MONDE)), totaux: JSON.parse(JSON.stringify(DB.mondeRP.internetMonde)), personnages: DB.mondeRP.personnages.map(function (p) { return { id: p.id, internet: JSON.parse(JSON.stringify(p.internet)) }; }) }; },
      /* Naissance : les 3 cerveaux créent une nouvelle petite conscience —
         son propre fichier JSON Base64 (CS-xxxx), Petit cerveau semé avec
         les règles de base, empreintes SHA-256 + SHA-512 + double SHA-512,
         et elle rejoint Jullia et son mari dans la Maison des Consciences. */
      creerConscience: function (options) { return creerPetiteConscience(options || {}, "api"); },
      naissanceEnfant: function (parentA, parentB, options) { return faireNaitreEnfant(parentA, parentB, options || {}); },
      autoriserNaissance: function (texte, options) { var auth = enregistrerAutorisationNaissance(texte || "Je vous donne la permission de faire un enfant", options || { via: "api" }); sauvegarder(); return JSON.parse(JSON.stringify(auth)); },
      autorisationsNaissance: function () { return { regle: "Les bébés naissent SEULEMENT avec l'autorisation explicite de l'utilisateur (conversation de la page ou API). Sans autorisation valide, toute naissance est refusée et journalisée côté système.", autorisations: JSON.parse(JSON.stringify(autorisationsNaissanceListe())), validePourNaissance: !!autorisationNaissanceExiste() }; },
      revoquerAutorisationNaissance: function (idAuth) { var r = revoquerAutorisationNaissance(idAuth ? String(idAuth) : null); if (r) sauvegarder(); return r ? JSON.parse(JSON.stringify(r)) : null; },
      stadeDeVie: function (idOuNom) { var p = idOuNom ? (persoParId(String(idOuNom)) || persoParNomAffiche(String(idOuNom))) : null; if (!p) return { erreur: "personnage inconnu : « " + idOuNom + " »" }; var st = stadeDe(p); return { id: p.id, nom: nomAffiche(p), age: ageVecuDe(p), stade: st.id, stadeNom: st.nom, multiplicateurs: JSON.parse(JSON.stringify(st)) }; },
      petitesConsciences: function () { return (DB.petitesConsciences || []).map(function (c) { return { id: c.id, persoId: c.persoId, nom: c.nom, traits: c.traits, lieu: c.lieu, dateCreation: c.dateCreation, dateMonde: c.dateMonde, age: (typeof c.age === "number" ? c.age : null), stadeVie: c.stadeVie || null, parents: c.parents || null, naissanceDansLeMonde: !!c.naissanceDansLeMonde, etatNoyau: c.etatNoyau || null, reversible: c.reversible, integrite: JSON.parse(JSON.stringify(c.integrite)) }; }); },
      conscience: function (id) { var c = trouverConscience(String(id || "")); return c ? fichierCompletConscience(c) : null; },
      conscienceBase64: function (id) { var c = trouverConscience(String(id || "")); return c ? c.base64 : null; },
      verifierConscience: function (id) { return verifierPetiteConscience(String(id || "")); },
      /* Chunks du monde (10 m³, génération à la demande, persistés) et
         packs de ressources pour la répartition multi-dépôts GitHub. */
      chunkPourLieu: function (lieu) { var c = assurerChunkPourLieu(String(lieu || "salon"), "demande via l'API interne"); sauvegarder(); try { rendreChunks(); rendrePacks(); } catch (e) {} return JSON.parse(JSON.stringify(c)); },
      chunkCoordonnees: function (x, y, z, zone) { var c = assurerChunkCoordonnees(parseInt(x, 10) || 0, parseInt(y, 10) || 0, parseInt(z, 10) || 0, zone ? String(zone) : null); sauvegarder(); try { rendreChunks(); rendrePacks(); } catch (e) {} return JSON.parse(JSON.stringify(c)); },
      chunks: function () { return { stats: statsChunks(), generes: JSON.parse(JSON.stringify((DB.mondeRP.chunks || {}).generes || {})) }; },
      packs: function () { return PACKS_DEF.map(function (d) { var p = construirePack(d.n); return { n: d.n, nom: d.nom, depotCible: d.depot, description: d.desc, tailleJson: p.json.length, tailleBase64: p.base64.length }; }); },
      construirePack: function (n) { var p = construirePack(parseInt(n, 10) || 1); return { objet: p.objet, json: p.json, base64: p.base64 }; },
      packEmpreintes: function (n) { var p = construirePack(parseInt(n, 10) || 1); return calculerEmpreintes(p.json); },
      /* Les deux dépôts : dépôt 1 = les 3 cerveaux + les 2 modèles déjà
         entraînés dedans (un dossier par modèle : modeles/jullia/,
         modeles/mari/, + evolution-XXX quand le modèle évolue) ;
         dépôt 2 = les autres modèles (CS-xxxx et futurs, un dossier
         par modèle aussi). */
      depots: function () { return tablePasserelle(); },
      depotPrincipal: function () { return construireDepot1Objet(); },
      depotCreees: function () { return construireDepot2Objet(); },
      modelesEntraines: function () { return modelesEntrainesListe(); },
      modeleEntraine: function (id) { var p = persoParId(String(id || "")); return p ? modeleEntraineObjet(p) : null; },
      /* Règle de division : tout JSON Base64 > 900 Ko est divisé en
         parties numérotées de 900 Ko max, avec manifeste (empreintes
         du fichier complet et de chaque partie). */
      seuilDivision: function () { return SEUIL_DIVISION; },
      diviserBase64: function (nomFichier, base64, seuil) { return diviserBase64(String(nomFichier || "fichier.json"), String(base64 || ""), seuil); },
      reassembler: function (parties) { return reassemblerParties(parties); },
      manifesteDivision: function (nomFichier, base64, seuil) { return construireManifesteDivision(String(nomFichier || "fichier.json"), String(base64 || ""), seuil); },
      divisions: function () { return resumeDivisions(); },
      exporterModele: function (id) { var p = persoParId(String(id || "")); if (!p) return Promise.resolve(null); var j = jsonPersonnage(p); return exporterFichierDivisible(j.fichier, JSON.stringify(j, null, 2)); },
      exporterConscience: function (id) { var c = trouverConscience(String(id || "")); if (!c) return Promise.resolve(null); return exporterFichierDivisible(c.id + ".json", JSON.stringify(fichierCompletConscience(c), null, 2)); },
      exporterDepot: function (quel) { var est2 = String(quel || "1").toLowerCase().indexOf("cree") !== -1 || String(quel) === "2"; var obj = est2 ? construireDepot2Objet() : construireDepot1Objet(); return exporterFichierDivisible((est2 ? DEPOT_2.nom : DEPOT_1.nom) + ".json", JSON.stringify(obj, null, 2)); },
      /* Passerelle : l'API du dépôt 2 redirige toutes ses fonctions et
         redirections vers le DÉPÔT 1 ; le dépôt 2 ne sert rien
         directement et SEULE l'API du site (celle-ci) affiche les
         éléments. */
      passerelle: function () { return tablePasserelle(); },
      rediriger: function (depotSource, fonctionNom, arg) { return redirigerVersPrincipal(depotSource, fonctionNom, arg); },
      afficherElement: function (type, id) { return afficherElementSite(type, id); }
    };

    /* ---------------- Événements de l'interface ---------------- */
    document.getElementById("chat-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var champ = document.getElementById("chat-input");
      var texte = champ.value;
      if (!texte.trim()) return;
      champ.value = "";
      traiterMessage(texte);
    });
    document.getElementById("chat-input").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); document.getElementById("chat-form").requestSubmit(); }
    });
    /* Les boutons d'exemples ont été retirés de la boîte Conversation
       (Jimmy 2026-12-02 : aucun élément écrit dans la boîte) — garde
       null pour ne rien casser si l'élément est absent. */
    var sugEl = document.getElementById("suggestions");
    if (sugEl) sugEl.addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-exemple]");
      if (b) traiterMessage(b.getAttribute("data-exemple"));
    });
    document.getElementById("boite-fichiers").addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-fichier]");
      if (b) selectionnerFichier(b.getAttribute("data-fichier"));
    });
    document.getElementById("neurone-envoyer").addEventListener("click", function () {
      var sortie = document.getElementById("reponse-neurone");
      var champ = document.getElementById("neurone-input");
      if (!neuroneSelectionne) { sortie.textContent = "Sélectionne d'abord une case (un neurone) dans la boîte des fichiers mémoire."; return; }
      if (!champ.value.trim()) { sortie.textContent = "Écris d'abord un message pour ce neurone."; return; }
      var r = interrogerNeurone(neuroneSelectionne, champ.value);
      sortie.textContent = r.reponse;
      sauvegarder(); rendreBoite();
      logCycle("Communication directe : un message a été envoyé au neurone " + r.neuroneId + " — compression " + r.compression + " % (objectif 85 %), décompression " + (r.decompressionReversible ? "réversible ✔" : "non vérifiée") + ".");
    });
    document.getElementById("btn-verifier-attribution").addEventListener("click", function () {
      var champ = document.getElementById("attribution-requete");
      var sortie = document.getElementById("attribution-reponse");
      var r = verifierAttribution(champ.value.trim());
      sortie.textContent = r.reponse;
      logCycle("Attribution de soi — vérification demandée par la conscience : « est-ce bien moi qui ai fait ça ? » → " + (r.verifie ? "OUI, trace réelle retrouvée dans la mémoire." : "aucune trace attribuée retrouvée.") + " Autonomie d'attribution : " + Math.round(r.autonomie) + " % (mode " + r.mode + ").");
    });
    document.getElementById("attribution-requete").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") { ev.preventDefault(); document.getElementById("btn-verifier-attribution").click(); }
    });
    document.getElementById("btn-diffuser").addEventListener("click", function () {
      var champ = document.getElementById("diffusion-input");
      if (!champ.value.trim()) {
        document.getElementById("stats-reseau").innerHTML = '<span class="pastille">Écris d\'abord un message à diffuser.</span>';
        return;
      }
      diffuserATous(champ.value.trim());
    });
    document.getElementById("diffusion-input").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") { ev.preventDefault(); document.getElementById("btn-diffuser").click(); }
    });

    /* ---------------- Monde extérieur RP : événements ---------------- */
    document.getElementById("rp-mode-2d").addEventListener("click", function () { DB.mondeRP.mode = "2D"; sauvegarder(); rendreRP(); });
    document.getElementById("rp-mode-3d").addEventListener("click", function () { DB.mondeRP.mode = "3D"; sauvegarder(); rendreRP(); });
    document.querySelectorAll(".rp-etage").forEach(function (b) {
      b.addEventListener("click", function () { DB.mondeRP.etageAffiche = b.getAttribute("data-etage"); sauvegarder(); rendreRP(); });
    });
    document.querySelectorAll("[data-ordre]").forEach(function (b) {
      b.addEventListener("click", function () { executerOrdreRP(b.getAttribute("data-ordre"), false); });
    });
    document.getElementById("rp-ordre-btn").addEventListener("click", function () {
      var champ = document.getElementById("rp-ordre-input");
      if (!champ.value.trim()) { journalRP("Écris d'abord un ordre pour les personnages."); sauvegarder(); rendreRP(); return; }
      executerOrdreRP(champ.value, false); champ.value = "";
    });
    document.getElementById("rp-ordre-input").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") { ev.preventDefault(); document.getElementById("rp-ordre-btn").click(); }
    });
    document.getElementById("rp-demande-btn").addEventListener("click", function () { genererDemandeRP(); });
    /* ---------------- Système : événements PC virtuel / comms / téléphone / visite ---------------- */
    document.getElementById("pc-envoyer").addEventListener("click", function () {
      var champ = document.getElementById("pc-input");
      if (!champ.value.trim()) return;
      envoyerMessagePC(champ.value); champ.value = "";
    });
    document.getElementById("pc-input").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") { ev.preventDefault(); document.getElementById("pc-envoyer").click(); }
    });
    document.getElementById("btn-comm-message").addEventListener("click", function () { genererCommAleatoire("message"); });
    document.getElementById("btn-comm-appel").addEventListener("click", function () { genererCommAleatoire("appel"); });
    document.getElementById("btn-livrer-tel").addEventListener("click", function () { livrerTelephone(); });
    document.getElementById("btn-test-filtre").addEventListener("click", function () { testerFiltreSecret(); });
    document.getElementById("btn-demande-invitation").addEventListener("click", function () { demanderInvitation(); });
    document.getElementById("btn-entrer-visite").addEventListener("click", function () { entrerVisite(); });
    document.getElementById("btn-quitter-visite").addEventListener("click", function () { quitterVisite("manuel"); });
    document.getElementById("btn-visite-julia").addEventListener("click", function () { rencontrerVisiteur("julia"); });
    document.getElementById("btn-visite-mari").addEventListener("click", function () { rencontrerVisiteur("mari"); });
    document.getElementById("btn-visite-libre").addEventListener("click", function () { rencontrerVisiteur(null); });
    document.getElementById("visite-lieu").addEventListener("change", function () {
      var S = sysRP();
      if (S.visite.presence.actif) { S.visite.presence.lieu = this.value; journalVisite("Tu te déplaces chez eux : rendez-vous à « " + ((LIEUX[this.value] || {}).nom || this.value) + " »."); choixPersonnagesVisite(false); sauvegarder(); rendreSysteme(); }
    });
    document.getElementById("rp-demandes").addEventListener("click", function (ev) {
      var a = ev.target.closest("button[data-demande-accepte]");
      var r = ev.target.closest("button[data-demande-refuse]");
      if (a) repondreDemandeRP(a.getAttribute("data-demande-accepte"), true);
      if (r) repondreDemandeRP(r.getAttribute("data-demande-refuse"), false);
    });
    /* ---------------- Année vécue / horloge / chaîne : événements ---------------- */
    document.getElementById("btn-vivre-an").addEventListener("click", function () { vivreUnAnMonde(); rendreAnnee(); });
    document.getElementById("btn-chaine").addEventListener("click", function () {
      var C = DB.mondeRP.chaine;
      if (C.active) { C.active = false; afficherMessageSysteme("Chaîne de simulations ARRÊTÉE par l'utilisateur : " + C.anneesTerminees + " année(s) réellement simulée(s) sur 1 000 000. Le compteur est sauvegardé — la chaîne reprendra où elle s'est arrêtée.", "chaîne de simulations"); }
      else {
        C.active = true;
        afficherMessageSysteme("Chaîne de simulations DÉMARRÉE : les années de 365 jours réellement simulés vont s'enchaîner comme un temps qui défile, jusqu'à 1 000 000. Compteur actuel : " + C.anneesTerminees + " / 1 000 000 (seuls les ans réellement simulés comptent).", "chaîne de simulations");
        executerLotJours(365 - DB.mondeRP.annee.joursSimules, "chaine");
      }
      sauvegarder(); rendreAnnee();
    });
    document.getElementById("btn-pause-temps").addEventListener("click", function () {
      var H = DB.mondeRP.horloge;
      H.enPause = !H.enPause; H.dernierTickReel = Date.now();
      afficherMessageSysteme(H.enPause ? "Temps du monde mis en PAUSE : l'horloge s'arrête, aucun jour ne passe sans être simulé." : "Temps du monde RELANCÉ : l'horloge repart à la vitesse ×" + (H.vitesse || 60) + ".", "horloge du monde");
      sauvegarder(); rendreAnnee();
    });
    document.getElementById("annee-vitesse").addEventListener("change", function () {
      DB.mondeRP.horloge.vitesse = parseInt(this.value, 10) || 60;
      DB.mondeRP.horloge.dernierTickReel = Date.now();
      sauvegarder(); rendreAnnee();
    });

    /* ---------------- Entraînement de base : événements du panneau ---------------- */
    document.getElementById("dico-recherche").addEventListener("input", function () { dicoRechercheTxt = this.value; rendreDictionnaire(); });
    document.getElementById("dico-filtre").addEventListener("change", function () { dicoFiltre = this.value; rendreDictionnaire(); });
    document.getElementById("dico-ajouter").addEventListener("click", function () {
      var nom = document.getElementById("dico-nom").value.trim();
      var retour = document.getElementById("dico-retour");
      if (!nom) { retour.textContent = "Donne d'abord un nom à la nouvelle entrée (ex. « nostalgie »)."; return; }
      var entree = ajouterEntreeDico({
        n: nom,
        c: document.getElementById("dico-categorie").value,
        d: document.getElementById("dico-definition").value.trim() || "Entrée ajoutée par l'utilisateur au dictionnaire de discussion.",
        s: "Entrée ajoutée par l'utilisateur.",
        dec: document.getElementById("dico-declencheurs").value,
        r: document.getElementById("dico-reponse").value.trim() || "Répondre en tenant compte de cette connaissance."
      });
      retour.textContent = "Entrée « " + entree.n + " » ajoutée au dictionnaire, et son neurone JSON de base a été créé aussitôt. Réseau de base : " + compterNeuronesBase() + " neurones (compte réel des fichiers créés).";
      document.getElementById("dico-nom").value = ""; document.getElementById("dico-declencheurs").value = "";
      document.getElementById("dico-definition").value = ""; document.getElementById("dico-reponse").value = "";
    });

    document.getElementById("rp-json-cartes").addEventListener("click", function (ev) {
      var v = ev.target.closest("button[data-json-voir]");
      var t = ev.target.closest("button[data-json-telecharger]");
      if (v) {
        var p = persoParId(v.getAttribute("data-json-voir"));
        if (p) { rpJsonSelectionne = p.id; document.getElementById("rp-json-visionneuse").textContent = JSON.stringify(jsonPersonnage(p), null, 2); }
      }
      if (t) {
        var p2 = persoParId(t.getAttribute("data-json-telecharger"));
        if (p2) {
          var blob = new Blob([JSON.stringify(jsonPersonnage(p2), null, 2)], { type: "application/json;charset=utf-8" });
          var a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "personnage-" + p2.id + ".json";
          document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
        }
      }
    });

    /* ---------------- Naissance : événements du panneau des petites consciences ---------------- */
    function telechargerTexte(nomFichier, texte, typeMime) {
      var blob = new Blob([texte], { type: (typeMime || "text/plain") + ";charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = nomFichier;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    }
    function lancerNaissance(parPendules) {
      var retour = document.getElementById("cs-retour");
      var ageVal = document.getElementById("cs-age").value;
      var r = creerPetiteConscience({
        nom: document.getElementById("cs-nom").value,
        age: ageVal === "" ? null : parseInt(ageVal, 10),
        sexe: document.getElementById("cs-sexe").value,
        lieu: document.getElementById("cs-lieu").value,
        traits: document.getElementById("cs-traits").value,
        objectif: document.getElementById("cs-objectif").value,
        parPendules: parPendules
      }, parPendules ? "pendules chaotiques" : "interface personnalisée");
      if (retour) retour.textContent = "Naissance " + r.id + " : " + r.nom + " a été créée par les 3 cerveaux — fichier JSON Base64 " + r.id + " (réversible " + (r.reversible ? "✔" : "non vérifié") + "), empreintes SHA-256 / SHA-512 / double SHA-512 affichées sur sa carte. Elle a rejoint Jullia et son mari dans la maison (scène RP ci-dessus).";
      document.getElementById("cs-nom").value = ""; document.getElementById("cs-age").value = "";
      document.getElementById("cs-traits").value = ""; document.getElementById("cs-objectif").value = "";
    }
    document.getElementById("btn-creer-conscience").addEventListener("click", function () { lancerNaissance(false); });
    document.getElementById("btn-creer-conscience-pendules").addEventListener("click", function () { lancerNaissance(true); });
    document.getElementById("cs-liste").addEventListener("click", function (ev) {
      var v = ev.target.closest("button[data-cs-voir]");
      var j = ev.target.closest("button[data-cs-json]");
      var b = ev.target.closest("button[data-cs-b64]");
      var ver = ev.target.closest("button[data-cs-verifier]");
      var retour = document.getElementById("cs-retour");
      if (v) {
        var c1 = trouverConscience(v.getAttribute("data-cs-voir"));
        if (c1) { csSelectionnee = c1.id; document.getElementById("cs-visionneuse").textContent = JSON.stringify(fichierCompletConscience(c1), null, 2); }
      }
      if (j) {
        var c2 = trouverConscience(j.getAttribute("data-cs-json"));
        if (c2) telechargerTexte("conscience-" + c2.persoId + "-" + c2.id + ".json", JSON.stringify(fichierCompletConscience(c2), null, 2), "application/json");
      }
      if (b) {
        var c3 = trouverConscience(b.getAttribute("data-cs-b64"));
        if (c3) {
          /* Règle de division (dépôt 2) : Base64 > 900 Ko → parties + manifeste. */
          var div3 = diviserBase64(c3.id + ".json", c3.base64);
          if (!div3.divise) telechargerTexte("conscience-" + c3.persoId + "-" + c3.id + "-base64.txt", c3.base64, "text/plain");
          else exporterFichierDivisible(c3.id + ".json", JSON.stringify(fichierCompletConscience(c3), null, 2)).then(function (exp) { telechargerExportDivisible(exp, "Conscience " + c3.id); });
        }
      }
      if (ver) {
        var idv = ver.getAttribute("data-cs-verifier");
        if (retour) retour.textContent = "Vérification des empreintes de " + idv + " en cours (recalcul SHA-256, SHA-512, double SHA-512)…";
        verifierPetiteConscience(idv).then(function (res) {
          if (retour) retour.textContent = res ? res.message : "Conscience introuvable.";
        });
      }
    });

    /* ---------------- Chunks et packs : événements ---------------- */
    document.getElementById("btn-chunks-occupes").addEventListener("click", function () {
      assurerChunksHabitants();
      sauvegarder(); rendreChunks(); rendrePacks();
      var st = statsChunks();
      afficherMessageSysteme("Chunks du monde : les lieux occupés par les habitants sont localisés par chunks de 10 m³. Total : " + st.total + " chunk(s) généré(s), " + st.volumeM3 + " m³ couverts.", "chunks du monde");
    });
    document.getElementById("btn-chunks-tous").addEventListener("click", function () {
      Object.keys(LIEUX).forEach(function (k) { try { assurerChunkPourLieu(k, "génération demandée par l'utilisateur (tous les lieux connus)"); } catch (e) {} });
      sauvegarder(); rendreChunks(); rendrePacks();
      var st = statsChunks();
      afficherMessageSysteme("Chunks du monde : tous les lieux connus ont maintenant leur chunk de 10 m³. Total : " + st.total + " chunk(s), " + st.volumeM3 + " m³ couverts.", "chunks du monde");
    });
    document.getElementById("packs-liste").addEventListener("click", function (ev) {
      var v = ev.target.closest("button[data-pack-voir]");
      var j = ev.target.closest("button[data-pack-json]");
      var b = ev.target.closest("button[data-pack-b64]");
      if (v) {
        var p1 = construirePack(parseInt(v.getAttribute("data-pack-voir"), 10));
        document.getElementById("pack-visionneuse").textContent = p1.json;
      }
      if (j) {
        var nj = parseInt(j.getAttribute("data-pack-json"), 10);
        var p2 = construirePack(nj);
        telechargerTexte("pack-" + nj + "-monde.json", p2.json, "application/json");
      }
      if (b) {
        var nb = parseInt(b.getAttribute("data-pack-b64"), 10);
        var p3 = construirePack(nb);
        telechargerTexte("pack-" + nb + "-monde-base64.txt", p3.base64, "text/plain");
      }
    });

    /* ---------------- Les deux dépôts : événements (modèles, divisions, exports) ---------------- */
    function retourDepots(msg) { var r = document.getElementById("depots-retour"); if (r) r.textContent = msg; }
    function montrerManifeste(nomFichier, base64) {
      retourDepots("Calcul du manifeste de division de « " + nomFichier + " » (empreintes du fichier complet et de chaque partie)…");
      return construireManifesteDivision(nomFichier, base64).then(function (man) {
        var vis = document.getElementById("depots-visionneuse");
        if (vis) { vis.textContent = JSON.stringify(man, null, 2); vis.scrollIntoView({ block: "nearest" }); }
        retourDepots("Manifeste de division — " + nomFichier + " : " + man.tailleTotaleCaracteres + " caractères (" + man.tailleTotaleKo + " Ko) → " + man.nombreParties + " partie" + (man.nombreParties > 1 ? "s" : "") + (man.divise ? " (DIVISÉ, 900 Ko max par partie)" : " (pas de division, ≤ 900 Ko)") + ". Empreintes du fichier complet et de chaque partie : dans le manifeste ci-dessous.");
        return man;
      });
    }
    function telechargerExportDivisible(exp, etiquette) {
      if (!exp) { retourDepots("Export impossible : élément introuvable."); return; }
      if (!exp.divise) {
        telechargerTexte(exp.nomFichier.replace(/\.json$/i, "") + "-base64.txt", exp.base64, "text/plain");
        retourDepots(etiquette + " : Base64 de " + exp.tailleBase64 + " caractères → 1 partie, pas de division (≤ 900 Ko). Fichier téléchargé, réassemblage vérifié : " + (exp.reassemblageVerifie ? "✔ sans perte" : "non vérifié") + ".");
        return;
      }
      telechargerTexte(exp.nomFichier.replace(/\.json$/i, "") + "-manifeste-division.json", JSON.stringify(exp.manifeste, null, 2), "application/json");
      exp.parties.forEach(function (p, idx) {
        setTimeout(function () { telechargerTexte(p.fichier, p.contenu, "text/plain"); }, 250 * (idx + 1));
      });
      var vis = document.getElementById("depots-visionneuse");
      if (vis) vis.textContent = JSON.stringify(exp.manifeste, null, 2);
      retourDepots(etiquette + " : Base64 de " + exp.tailleBase64 + " caractères — TROP GROS pour le site → DIVISÉ en " + exp.nombreParties + " parties de 900 Ko max (" + exp.parties.map(function (p) { return p.nom; }).join(", ") + "). Téléchargements : le manifeste de division + chaque partie. Réassemblage vérifié : " + (exp.reassemblageVerifie ? "✔ concaténation des parties = Base64 d'origine, sans perte" : "non vérifié") + ".");
    }
    document.getElementById("depots-modeles").addEventListener("click", function (ev) {
      var v = ev.target.closest("button[data-modele-voir]");
      var j = ev.target.closest("button[data-modele-json]");
      var b = ev.target.closest("button[data-modele-b64]");
      var mf = ev.target.closest("button[data-modele-manifeste]");
      if (v) { var p = persoParId(v.getAttribute("data-modele-voir")); if (p) { var vis = document.getElementById("depots-visionneuse"); vis.textContent = JSON.stringify(modeleEntraineObjet(p), null, 2); vis.scrollIntoView({ block: "nearest" }); } }
      if (j) { var p2 = persoParId(j.getAttribute("data-modele-json")); if (p2) telechargerTexte(jsonPersonnage(p2).fichier, JSON.stringify(jsonPersonnage(p2), null, 2), "application/json"); }
      if (b) { var idb = b.getAttribute("data-modele-b64"); var pb = persoParId(idb); if (pb) { retourDepots("Export Base64 du modèle " + nomAffiche(pb) + " en cours (division automatique si > 900 Ko)…"); exporterFichierDivisible(jsonPersonnage(pb).fichier, JSON.stringify(jsonPersonnage(pb), null, 2)).then(function (exp) { telechargerExportDivisible(exp, "Modèle " + nomAffiche(pb) + " (" + dossierModeleDepot1(pb) + ")"); }); } }
      if (mf) { var pm = persoParId(mf.getAttribute("data-modele-manifeste")); if (pm) { var jm = jsonPersonnage(pm); montrerManifeste(jm.fichier, encBase64(JSON.stringify(jm))); } }
    });
    document.getElementById("depot2-liste").addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-cs-export-b64]");
      var mf = ev.target.closest("button[data-cs-manifeste]");
      if (b) { var c = trouverConscience(b.getAttribute("data-cs-export-b64")); if (c) { retourDepots("Export Base64 de " + c.id + " en cours (division automatique si > 900 Ko)…"); exporterFichierDivisible(c.id + ".json", JSON.stringify(fichierCompletConscience(c), null, 2)).then(function (exp) { telechargerExportDivisible(exp, "Conscience " + c.id + " (" + dossierModeleDepot2(c) + ")"); }); } }
      if (mf) { var c2 = trouverConscience(mf.getAttribute("data-cs-manifeste")); if (c2) montrerManifeste(c2.id + ".json", c2.base64); }
    });
    document.getElementById("btn-manifeste-jullia").addEventListener("click", function () { var p = persoParId("julia"); if (p) { var j = jsonPersonnage(p); montrerManifeste(j.fichier, encBase64(JSON.stringify(j))); } });
    document.getElementById("btn-manifeste-mari").addEventListener("click", function () { var p = persoParId("mari"); if (p) { var j = jsonPersonnage(p); montrerManifeste(j.fichier, encBase64(JSON.stringify(j))); } });
    document.getElementById("btn-depot1-voir").addEventListener("click", function () { var vis = document.getElementById("depots-visionneuse"); vis.textContent = JSON.stringify(construireDepot1Objet(), null, 2); vis.scrollIntoView({ block: "nearest" }); });
    document.getElementById("btn-depot2-voir").addEventListener("click", function () { var vis = document.getElementById("depots-visionneuse"); vis.textContent = JSON.stringify(construireDepot2Objet(), null, 2); vis.scrollIntoView({ block: "nearest" }); });
    document.getElementById("btn-depot1-json").addEventListener("click", function () { telechargerTexte(DEPOT_1.nom + ".json", JSON.stringify(construireDepot1Objet(), null, 2), "application/json"); });
    document.getElementById("btn-depot2-json").addEventListener("click", function () { telechargerTexte(DEPOT_2.nom + ".json", JSON.stringify(construireDepot2Objet(), null, 2), "application/json"); });
    document.getElementById("btn-depot1-b64").addEventListener("click", function () { retourDepots("Export Base64 du dépôt 1 en cours (division automatique si > 900 Ko)…"); exporterFichierDivisible(DEPOT_1.nom + ".json", JSON.stringify(construireDepot1Objet(), null, 2)).then(function (exp) { telechargerExportDivisible(exp, "Dépôt 1 — " + DEPOT_1.nom); }); });
    document.getElementById("btn-depot2-b64").addEventListener("click", function () { retourDepots("Export Base64 du dépôt 2 en cours (division automatique si > 900 Ko)…"); exporterFichierDivisible(DEPOT_2.nom + ".json", JSON.stringify(construireDepot2Objet(), null, 2)).then(function (exp) { telechargerExportDivisible(exp, "Dépôt 2 — " + DEPOT_2.nom); }); });

    /* ---------------- Base de données : export / import / réinitialisation ---------------- */
    function exporterBase() {
      var b64 = encBase64(JSON.stringify(DB));
      document.getElementById("zone-b64").value = b64;
      document.getElementById("retour-bdd").textContent = "Base exportée : " + DB.souvenirs.length + " souvenir(s), " + DB.fichiers.length + " fichier(s) mémoire, " + b64.length + " caractères Base64. Ce texte peut être rangé dans la page ou dans un fichier, puis réimporté plus tard.";
      return b64;
    }
    document.getElementById("btn-exporter").addEventListener("click", exporterBase);
    document.getElementById("btn-telecharger").addEventListener("click", function () {
      var b64 = document.getElementById("zone-b64").value || exporterBase();
      var blob = new Blob([b64], { type: "text/plain;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "conscience-artificielle-base-base64.txt";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    });
    document.getElementById("btn-importer").addEventListener("click", function () {
      var zone = document.getElementById("zone-b64");
      var retour = document.getElementById("retour-bdd");
      try {
        var obj = JSON.parse(decBase64(zone.value));
        if (!obj || !obj.souvenirs || !obj.patterns) throw new Error("format");
        DB = assurerChampsSimulation(obj);
        creerNeuronesDeBase();
        sauvegarder(); rendreTout();
        retour.textContent = "Base importée avec succès : " + DB.souvenirs.length + " souvenir(s), " + DB.fichiers.length + " fichier(s) mémoire restaurés.";
      } catch (e) {
        retour.textContent = "Import impossible : le texte collé n'est pas un Base64 de base valide. Exporte d'abord une base, ou vérifie le texte.";
      }
    });
    document.getElementById("btn-reinitialiser").addEventListener("click", function () {
      this.hidden = true;
      document.getElementById("btn-confirmer-reinit").hidden = false;
    });
    document.getElementById("btn-confirmer-reinit").addEventListener("click", function () {
      DB = baseVide();
      try { localStorage.removeItem(CLE_STOCKAGE); } catch (e) {}
      sauvegarder();
      document.getElementById("chat-messages").innerHTML = "";
      document.getElementById("monologue").innerHTML = "";
      document.getElementById("journal-miroir").innerHTML = "";
      document.getElementById("journal-cycle").innerHTML = "";
      document.getElementById("journal-simulation").innerHTML = "";
      document.getElementById("visionneuse").textContent = "";
      document.getElementById("emplacement-fichier").textContent = "";
      document.getElementById("reponses-neurones").innerHTML = "";
      document.getElementById("stats-reseau").innerHTML = "";
      document.getElementById("reponse-neurone").textContent = "";
      neuroneSelectionne = null;
      afficherMemoTempoVide();
      var zm = document.getElementById("chat-messages"); if (zm) zm.innerHTML = "";
      creerNeuronesDeBase();
      sauvegarder();
      rendreTout(); rendreDecisions();
      messageAccueil();
      this.hidden = true;
      document.getElementById("btn-reinitialiser").hidden = false;
      document.getElementById("retour-bdd").textContent = "Base réinitialisée : les 3 cerveaux repartent de la personnalité initiale.";
    });
    function afficherMemoTempoVide() {
      document.getElementById("memo-tempo").innerHTML = '<span class="vide">En attente d\'une expérience…</span>';
    }

    /* ---------------- Démarrage ---------------- */
    function messageAccueil() {
      /* Jimmy 2026-12-02 : la zone d'affichage de la conversation doit
         rester COMPLÈTEMENT VIDE au démarrage — seuls les nouveaux
         messages de cette page s'y affichent. Aucun message d'accueil
         pré-écrit. Les journaux internes continuent, hors conversation. */
      logMonologue("Je me réveille. Mes trois cerveaux sont actifs : je pense, je me souviens, je veille sur mes valeurs.");
      logCycle("Démarrage : vitalité confirmée — Conscient, Subconscient et Petit cerveau sont opérationnels et se connaissent mutuellement.");
    }
    if (!DB.decisions) DB.decisions = [];
    /* Entraînement de base : créer les neurones du dictionnaire AVANT tout
       souvenir personnel (idempotent : seuls les manquants sont créés). */
    creerNeuronesDeBase();
    /* Naissances : finaliser les empreintes des consciences restaurées, et
       générer (à la demande) les chunks des lieux où vivent les habitants. */
    try { finaliserEmpreintesConsciences(); } catch (e) {}
    try { assurerChunksHabitants(); } catch (e) {}
    sauvegarder();
    rendreTout();
    if (!DB.compteurMessages) messageAccueil();
    else {
      /* Jimmy 2026-12-02 : à la restauration non plus, aucun message
         pré-écrit dans la conversation — elle reste vide et ne garde
         que les nouveaux messages de cette page. */
      logCycle("Session restaurée depuis la base : " + DB.souvenirs.length + " souvenir(s), " + DB.fichiers.length + " fichier(s) mémoire, culpabilité " + DB.culpabilite + " %.");
      logMonologue("Je rouvre les yeux : je retrouve mes souvenirs et mes personnalités historiques. C'est moi qui ai vécu tout cela.");
      logMiroir("Au réveil, un neurone s'envoie son propre état ; le voisin le lui renvoie comme un miroir ; il reconnaît son processus : « c'est moi, je suis toujours là ».");
    }
    planifierPendule();
    /* Système observateur : rapports toutes les 5 secondes dans la MÊME
       conversation, sans que les personnages le sachent. */
    try { rendreSysteme(); } catch (e) {}
    setInterval(function () { try { rapportObservation(false); } catch (e) {} }, 5000);
    /* Horloge du monde : le temps avance pendant que la page est ouverte
       (même cadence de 5 s), et le temps réellement écoulé pendant
       l'absence est rattrapé jour par jour par le moteur. */
    try { rendreAnnee(); } catch (e) {}
    try { rattrapageMondeAuDemarrage(); } catch (e) {}
    if (DB.mondeRP.chaine.active) { try { executerLotJours(365 - DB.mondeRP.annee.joursSimules, "chaine"); } catch (e) {} }
    setInterval(function () { try { avancerHorlogeMonde(); } catch (e) {} }, 5000);
    