/*
 * Tests automatisés du moteur boucle-fonctionnelle.js.
 * Sans dépendance : `node tests/boucle-fonctionnelle.test.js`
 * Couvre chaque exigence de PLAN-COUVERTURE.md (groupes [1] à [10]).
 * Sortie : une ligne par test, résumé final, code de sortie 1 si échec.
 */
"use strict";
var B = require("../boucle-fonctionnelle.js");

var FIXE = "2026-12-18T12:00:00.000Z";
function opts(extra) {
  var o = { maintenant: FIXE };
  if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
  return o;
}
function nouvelEtat(desc, graine) {
  desc = desc || {};
  if (!desc.nom) desc.nom = "Test";
  return B.creerEtat(desc, { graine: graine || ("graine-" + desc.nom), maintenant: FIXE });
}
function vivreOk(etat, texte, action, reussite, extraEvt) {
  var evt = { texte: texte, source: "vecu", actionProposee: action };
  if (extraEvt) Object.keys(extraEvt).forEach(function (k) { evt[k] = extraEvt[k]; });
  return B.vivre(etat, evt, opts({ consequence: { description: "consequence observee", reussite: reussite == null ? 0.8 : reussite } }));
}

// ---------- mini-harnais ----------
var total = 0, passes = 0, echecs = [];
function test(nom, fn) {
  total++;
  try {
    fn();
    passes++;
    console.log("ok   " + nom);
  } catch (e) {
    echecs.push({ nom: nom, erreur: e });
    console.log("FAIL " + nom + " :: " + (e && e.message));
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || "assertion fausse"); }
function egal(a, b, msg) {
  if (a !== b) {
    var attendu = JSON.stringify(b), obtenu = JSON.stringify(a);
    if (attendu && attendu.length > 200) attendu = attendu.slice(0, 200) + "...";
    if (obtenu && obtenu.length > 200) obtenu = obtenu.slice(0, 200) + "...";
    throw new Error((msg || "egalite") + " : attendu " + attendu + ", obtenu " + obtenu);
  }
}
function proche(a, b, tol, msg) {
  if (Math.abs(a - b) > (tol || 1e-6)) throw new Error((msg || "proximite") + " : attendu ~" + b + ", obtenu " + a);
}
function leve(fn, motif, msg) {
  try { fn(); } catch (e) {
    if (motif && !motif.test(e.message)) throw new Error((msg || "exception") + " : message inattendu « " + e.message + " »");
    return;
  }
  throw new Error((msg || "exception") + " : aucune exception levee");
}

// =====================================================================
// [1] Boucle complète : vécu -> ressenti -> monde virtuel simultané ->
//     monologue -> objectif -> action -> conséquence -> enregistrement
//     -> adaptation, dans cet ordre.
// =====================================================================
test("[1] boucle complete : les 9 etapes dans l'ordre du journal", function () {
  var e = nouvelEtat({ nom: "Boucle" });
  var r = vivreOk(e, "Je ressens de la joie dans la maison avec un ami", "sourire et repondre", 0.9);
  egal(JSON.stringify(r.etapes),
    JSON.stringify(["perception", "ressenti", "mondeVirtuel", "monologue", "objectif", "action", "consequence", "enregistrement", "adaptation"]),
    "etapes retournees");
  var attendues = r.etapes.slice();
  var journal = e.journal.map(function (j) { return j.etape; });
  var pos = -1;
  attendues.forEach(function (etape) {
    var idx = journal.indexOf(etape, pos + 1);
    assert(idx > pos, "etape " + etape + " absente ou hors ordre dans le journal : " + journal.join(","));
    pos = idx;
  });
});

test("[1] boucle complete : action, consequence, souvenir et adaptation reels", function () {
  var e = nouvelEtat({ nom: "Boucle2", valeurs: ["verite"] });
  var identiteAvant = JSON.stringify(e.avatarPetitCerveau.valeurIdentitaire);
  var r = vivreOk(e, "Je ressens de la joie dans la maison avec un ami", "sourire et repondre", 0.9);
  egal(r.actionExecutee, "sourire et repondre", "action executee");
  egal(r.actionBloquee, false, "action non bloquee");
  egal(r.consequence.reussite, 0.9, "consequence");
  assert(r.enregistrement.garde, "souvenir garde");
  egal(e.souvenirs.length, 1, "un souvenir enregistre");
  egal(e.souvenirs[0].action, "sourire et repondre", "action dans le souvenir");
  assert(Object.keys(e.apprentissage.preferences).length > 0, "preferences apprises");
  assert(JSON.stringify(e.avatarPetitCerveau.valeurIdentitaire) !== identiteAvant, "identite adaptee");
  assert(r.monologue.length > 50, "monologue produit");
  assert(r.objectifs.retenu && r.objectifs.retenu.texte, "objectif retenu");
});

test("[1] ressenti experimente pendant le vecu, monde virtuel simultane", function () {
  var e = nouvelEtat({ nom: "Simultane" });
  var r = vivreOk(e, "Un danger soudain me fait peur", "observer prudemment", 0.6);
  egal(r.reaction.emotion, "peur", "emotion ressentie");
  assert(e.emotions.peur.intensite > 8, "intensite de peur appliquee a l'etat");
  egal(r.simulation.simultaneeAuVecu, true, "simulation simultanee au vecu");
  egal(e.mondeInterieur.simultaneAuVecu, true, "monde interieur simultane");
  egal(r.simulation.reactionExperimentee.emotion, "peur", "ressenti experimente dans le monde virtuel");
  assert(e.motifs.souffrance > 10, "motif souffrance augmente par la peur");
});

test("[1] monologue : ressenti, zones et objectif mentionnes", function () {
  var e = nouvelEtat({ nom: "Monologue" });
  vivreOk(e, "Je jardine calmement au soleil", "arroser les plantes", 0.8);
  var r = vivreOk(e, "Je jardine encore au soleil avec joie", "arroser les plantes", 0.85);
  assert(/ressenti dominant/.test(r.monologue), "monologue parle du ressenti");
  assert(/zone memoire/.test(r.monologue), "monologue parle de la zone memoire");
  assert(/zone projection/.test(r.monologue), "monologue parle de la zone projection");
  assert(/zone miroir/.test(r.monologue), "monologue parle de la zone miroir");
  assert(/objectif du/.test(r.monologue), "monologue parle de l'objectif retenu");
  egal(e.monologue.length, 2, "monologue journalise dans l'etat");
});

test("[1] objectifs des trois cerveaux et arbitrage explicite", function () {
  var e = nouvelEtat({ nom: "Objectifs" });
  var prep = B.preparerExperience(e, { texte: "Je decouvre un nouveau jardin", source: "vecu" }, opts());
  var cerveaux = prep.objectifs.propositions.map(function (o) { return o.cerveau; }).sort();
  egal(JSON.stringify(cerveaux), JSON.stringify(["conscient", "petit-cerveau", "subconscient"]), "un objectif par cerveau");
  assert(prep.objectifs.retenu, "objectif retenu apres arbitrage");
  assert(/priorites explicites/.test(prep.objectifs.arbitrage), "arbitrage documente");
});

test("[1] besoin corporel urgent prioritaire dans l'arbitrage", function () {
  var e = nouvelEtat({ nom: "Faim" });
  var prep = B.preparerExperience(e, { texte: "Je suis a table", source: "vecu", faim: 90 }, opts());
  egal(prep.objectifs.retenu.cerveau, "petit-cerveau", "petit cerveau retenu si faim urgente");
  assert(/manger/.test(prep.objectifs.retenu.texte), "objectif manger");
});

test("[1] determinisme : meme graine et meme horloge, etat canonique identique", function () {
  function scenario() {
    var e = nouvelEtat({ nom: "Deterministe", valeurs: ["curiosite"] }, "graine-fixe");
    vivreOk(e, "Je lis un livre passionnant", "continuer a lire", 0.85);
    vivreOk(e, "Je marche dans le jardin", "marcher doucement", 0.7);
    B.imaginer(e, "je survole une foret immense", opts());
    return B.etatCanonique(e);
  }
  egal(scenario(), scenario(), "deux executions identiques");
});

// =====================================================================
// [2] Zones mémoire / projection / miroir différenciées
// =====================================================================
test("[2] zones : roles, contenus et charges differencies", function () {
  var e = nouvelEtat({ nom: "Zones" });
  vivreOk(e, "Je ressens de la joie dans la maison avec un ami", "sourire et repondre", 0.9);
  var z = e.mondeInterieur.zones;
  assert(z.memoire.role !== z.projection.role && z.projection.role !== z.miroir.role && z.memoire.role !== z.miroir.role,
    "roles distincts");
  var charges = [z.memoire.charge, z.projection.charge, z.miroir.charge];
  assert(!(charges[0] === charges[1] && charges[1] === charges[2]), "charges non toutes egales : " + charges.join("/"));
  assert(B.indicateurs(e).zones.differenciation > 0, "differenciation mesuree > 0");
});

test("[2] zone memoire rappelle le passe avec sa source", function () {
  var e = nouvelEtat({ nom: "ZoneMemoire" });
  vivreOk(e, "Je ressens de la joie dans la maison avec un ami", "sourire et repondre", 0.9);
  var r = vivreOk(e, "La maison et mon ami me rendent heureux", "sourire encore", 0.85);
  var rappels = r.simulation.zones.memoire.rappels;
  assert(rappels.length >= 1, "au moins un rappel");
  egal(rappels[0].source, "vecu", "source du rappel conservee");
  assert(r.simulation.zones.memoire.charge > 0, "charge memoire > 0 apres rappel");
  egal(r.simulation.zones.memoire.contenus[0].type, "rappel", "contenu de type rappel");
});

test("[2] zone projection simule des futurs marques imagines", function () {
  var e = nouvelEtat({ nom: "ZoneProjection" });
  var prep = B.preparerExperience(e,
    { texte: "Je dois choisir une activite", source: "vecu", actionsPossibles: ["lire un livre", "marcher au jardin", "attendre"] },
    opts());
  var scenarios = prep.simulation.zones.projection.scenarios;
  egal(scenarios.length, 3, "un scenario par action possible");
  scenarios.forEach(function (s) {
    egal(s.source, "imagine", "scenario marque imagine, pas vecu");
    egal(s.simultaneAuVecu, true, "scenario simultane au vecu");
    assert(typeof s.risque === "number" && typeof s.benefice === "number", "risque et benefice chiffres");
  });
  assert(scenarios[0].score >= scenarios[scenarios.length - 1].score, "scenarios tries par score");
  egal(prep.simulation.meilleurScenario.action, scenarios[0].action, "meilleur scenario retenu");
});

test("[2] zone miroir : avatar, attribution de soi et point de vue d'autrui", function () {
  var e = nouvelEtat({ nom: "ZoneMiroir" });
  var r = vivreOk(e, "Je discute avec Bruno du jardin", "ecouter Bruno", 0.8, { interlocuteur: "Bruno" });
  var auto = r.simulation.zones.miroir.autoEvaluation;
  assert(auto && auto.avatar, "auto-evaluation avec avatar");
  assert(/c est moi/.test(auto.attribution), "attribution de soi");
  assert(auto.pointDeVueAutrui && /Bruno/.test(auto.pointDeVueAutrui), "point de vue de l'interlocuteur represente");
  assert(/sans confondre/.test(auto.pointDeVueAutrui), "memoires d'autrui non confondues avec les siennes");
  var types = r.simulation.zones.miroir.contenus.map(function (c) { return c.type; });
  assert(types.indexOf("avatar-petit-cerveau") >= 0, "avatar present dans la zone miroir");
});

// =====================================================================
// [3] Petit cerveau = avatar mental unifié, contrôlé par le conscient,
//     modulation à l'enregistrement sans interruption,
//     effacement puis reconstruction renforçant l'identité
// =====================================================================
test("[3] avatar controle par le conscient", function () {
  var e = nouvelEtat({ nom: "AvatarControle" });
  var av = B.controlerAvatar(e, { etat: "curieux", humeur: "joie", posture: "explore", lieu: "zone-miroir", objectif: "apprendre" }, opts());
  egal(av.etat, "curieux", "etat modifie par le conscient");
  egal(av.humeur, "joie", "humeur modifiee");
  egal(av.posture, "explore", "posture modifiee");
  egal(av.objectif, "apprendre", "objectif de l'avatar");
  egal(e.avatarPetitCerveau.dernierChangement.par, "conscient", "changement attribue au conscient");
  egal(e.avatarPetitCerveau.controleParConscient, true, "controle par le conscient");
  egal(e.avatarPetitCerveau.lieu, "zone-miroir", "avatar vit dans la zone miroir");
  egal(e.avatarPetitCerveau.valeurIdentitaire.length, 32, "vecteur identitaire present");
});

test("[3] aucune interruption du conscient, modulation a l'enregistrement", function () {
  var e = nouvelEtat({ nom: "AvatarModulation" });
  var avant = e.avatarPetitCerveau.modulationsPendantEnregistrement;
  var prep = B.preparerExperience(e, { texte: "Je decouvre une grotte lumineuse", source: "vecu", actionProposee: "entrer prudemment" }, opts());
  egal(prep.interruptionsPendantPerception, 0, "aucune interruption pendant la perception");
  egal(e.avatarPetitCerveau.modulationsPendantEnregistrement, avant,
    "pas de modulation avant l'enregistrement");
  B.accomplirExperience(e, prep, "entrer prudemment", { description: "grotte exploree", reussite: 0.8 }, opts());
  egal(e.avatarPetitCerveau.modulationsPendantEnregistrement, avant + 1,
    "modulation exactement pendant l'enregistrement");
  egal(e.avatarPetitCerveau.interruptionsConscient, 0, "interruptions toujours a zero");
  assert(/sans interrompre/.test(e.avatarPetitCerveau.posture), "posture explicite sans interruption");
});

test("[3] etat maintenu : effacement puis reconstruction et identite renforcee", function () {
  var e = nouvelEtat({ nom: "AvatarReconstruction" });
  var identiteAvant = JSON.stringify(e.avatarPetitCerveau.valeurIdentitaire);
  var etats = [];
  for (var i = 0; i < 4; i++) {
    vivreOk(e, "Je jardine calmement au soleil", "arroser les plantes", 0.8);
    etats.push(e.avatarPetitCerveau.etat);
  }
  egal(etats[2], "efface-puis-a-reconstruire", "effacement apres activations maintenues");
  egal(etats[3], "reconstruit-renforce", "reconstruction a la reactivation suivante");
  egal(e.avatarPetitCerveau.reconstructions, 1, "une reconstruction comptee");
  var actif = e.avatarPetitCerveau.etatsActifs[Object.keys(e.avatarPetitCerveau.etatsActifs)[0]];
  egal(actif.effacements, 1, "un effacement compte");
  egal(actif.reconstructions, 1, "reconstruction comptee sur l'etat actif");
  assert(actif.charge > 0, "charge restauree apres reconstruction");
  assert(JSON.stringify(e.avatarPetitCerveau.valeurIdentitaire) !== identiteAvant,
    "valeur identitaire ajustee par la reconstruction");
});

// =====================================================================
// [4] Sources vécu / imaginé / rêvé / reçu, jamais confondues,
//     rappel sémantique par synonymes au-delà des mots-clés
// =====================================================================
test("[4] quatre sources distinctes et compteurs separes", function () {
  var e = nouvelEtat({ nom: "Sources" });
  vivreOk(e, "Je marche reellement dans le jardin", "marcher", 0.8);
  B.imaginer(e, "je survole une ville de cristal", opts());
  B.recevoirInformation(e, "On m apprend que la riviere monte au printemps", opts());
  B.rever(e, opts());
  var sources = {};
  e.souvenirs.forEach(function (s) { sources[s.source] = (sources[s.source] || 0) + 1; });
  ["vecu", "imagine", "reve", "information-recue"].forEach(function (s) {
    assert(sources[s] >= 1, "source presente : " + s + " (" + JSON.stringify(sources) + ")");
  });
  egal(B.indicateurs(e).sources.distinctes, 4, "quatre sources distinctes mesurees");
  egal(e.sources.vecu, 1, "compteur vecu");
  egal(e.sources.imagine, 1, "compteur imagine");
  assert(e.sources.reve >= 1, "compteur reve");
  assert(e.sources["information-recue"] >= 1, "compteur information recue");
});

test("[4] imagine et reve jamais confondus avec le vecu", function () {
  var e = nouvelEtat({ nom: "Sources2" });
  B.imaginer(e, "je survole une ville de cristal", opts());
  var imagine = e.souvenirs.filter(function (s) { return s.source === "imagine"; })[0];
  assert(imagine, "souvenir imagine enregistre comme imagine");
  assert(/source distinguee/.test(imagine.attribution), "attribution distinguee, pas vecue");
  var vecus = B.chercherSouvenirs(e, "ville de cristal", { source: "vecu" });
  egal(vecus.length, 0, "aucun souvenir vecu pour la ville imaginee");
  var imagines = B.chercherSouvenirs(e, "ville de cristal", { source: "imagine" });
  assert(imagines.length >= 1, "rappel possible en filtrant la bonne source");
  var rep = B.repondre(e, "te souviens tu de la ville de cristal que tu as vecu ?", opts());
  assert(/pas de souvenir vecu/.test(rep.reponse), "reponse honnete : pas de souvenir vecu invente");
  // La question elle-meme est un vecu conversationnel, pas la scene imaginee.
  var vecusApres = e.souvenirs.filter(function (s) { return s.source === "vecu"; });
  assert(vecusApres.every(function (s) { return /te souviens tu/.test(s.texte); }),
    "seul vecu enregistre : la question recue, pas la ville imaginee");
});

test("[4] confiance differenciee selon la source", function () {
  var e = nouvelEtat({ nom: "Confiances" });
  vivreOk(e, "Je touche reellement une pierre chaude", "toucher la pierre", 0.8);
  B.imaginer(e, "je touche une pierre en or imaginee", opts());
  B.recevoirInformation(e, "On me dit qu une pierre rare existe loin", opts());
  var par = {};
  e.souvenirs.forEach(function (s) { par[s.source] = s.confiance; });
  assert(par.vecu > par["information-recue"], "vecu plus confiant que recu");
  assert(par["information-recue"] > par.imagine, "recu plus confiant qu'imagine");
});

test("[4] rappel par synonyme au-dela des mots-cles exacts", function () {
  var e = nouvelEtat({ nom: "Synonymes" });
  vivreOk(e, "Je ressens de la joie dans la maison avec un ami", "sourire et repondre", 0.9);
  var rappels = B.chercherSouvenirs(e, "bonheur foyer copain");
  assert(rappels.length >= 1, "rappel via synonymes bonheur/foyer/copain");
  assert(rappels[0].similarite > 0.2, "similarite semantique significative : " + rappels[0].similarite);
  var c = B.concepts("bonheur foyer copain");
  ["joie", "maison", "ami"].forEach(function (concept) {
    assert(c.indexOf(concept) >= 0, "concept canonique " + concept + " retrouve");
  });
});

// =====================================================================
// [5] Apprentissage adaptatif, trois zones, conflit de valeurs lu
// =====================================================================
test("[5] reussite : trois zones apprennent a des vitesses differentes", function () {
  var e = nouvelEtat({ nom: "Apprentissage" });
  vivreOk(e, "Je ressens de la joie dans la maison avec un ami", "sourire et repondre", 0.9);
  var c = e.apprentissage.conscient.poids.joie;
  var s = e.apprentissage.subconscient.poids.joie;
  var p = e.apprentissage.petitCerveau.poids.joie;
  assert(c > s && s > p && p > 0, "poids conscient > subconscient > petit cerveau > 0 : " + [c, s, p].join("/"));
  egal(e.apprentissage.conscient.experiences, 1, "experience conscient");
  egal(e.apprentissage.subconscient.experiences, 1, "experience subconscient");
  egal(e.apprentissage.petitCerveau.experiences, 1, "experience petit cerveau");
  assert(e.apprentissage.preferences.joie > 0, "preference positive apres reussite");
  assert(e.apprentissage.ressentisFuturs.joie > 0, "ressenti futur de joie renforce");
});

test("[5] echec : poids et preferences inverses", function () {
  var e = nouvelEtat({ nom: "ApprentissageEchec" });
  vivreOk(e, "Je tente de reparer le velo casse", "reparer le velo", 0.1);
  assert(e.apprentissage.conscient.poids.velo < 0, "poids conscient negatif apres echec");
  assert(e.apprentissage.subconscient.poids.velo < 0, "poids subconscient negatif");
  assert(e.apprentissage.preferences.velo < 0, "preference negative apres echec");
});

test("[5] apprentissage modifie les choix ulterieurs (projection)", function () {
  function scoreJardin(etat) {
    var prep = B.preparerExperience(etat,
      { texte: "Je dois choisir", source: "vecu", actionsPossibles: ["aller au jardin", "rester immobile"] }, opts());
    var sc = prep.simulation.zones.projection.scenarios.filter(function (x) { return x.action === "aller au jardin"; })[0];
    return sc.score;
  }
  var neutre = nouvelEtat({ nom: "ChoixNeutre" }, "choix");
  var scoreAvant = scoreJardin(neutre);
  var e = nouvelEtat({ nom: "ChoixAppris" }, "choix");
  for (var i = 0; i < 3; i++) vivreOk(e, "Le jardin ensoleille me rend heureux", "aller au jardin", 0.95);
  assert(scoreJardin(e) > scoreAvant, "action apprise positivement mieux notee ensuite");
});

test("[5] conflit de valeurs reellement lu par l'apprentissage", function () {
  var e = nouvelEtat({ nom: "ConflitValeurs" });
  var r = B.vivre(e, { texte: "voler argent du voisin", source: "vecu", actionProposee: "voler argent du voisin" },
    opts({ consequence: { description: "gain materiel", reussite: 0.9 } }));
  egal(r.apprentissage.conflitValeursLu, true, "conflit de valeurs lu");
  assert(e.apprentissage.conscient.poids.voler > 0, "conscient enregistre le gain");
  assert(e.apprentissage.petitCerveau.poids.voler < 0,
    "petit cerveau inverse le signe en conflit de valeurs : " + e.apprentissage.petitCerveau.poids.voler);
});

test("[5] competence apprise, facilite heritee accelere", function () {
  var sans = nouvelEtat({ nom: "CompetenceSans", competences: { musique: 0.2 } }, "comp");
  var avec = nouvelEtat({ nom: "CompetenceAvec", competences: { musique: 0.2 }, facilitesHeritees: { musique: 0.8 } }, "comp");
  assert(avec.apprentissage.competences.musique > sans.apprentissage.competences.musique,
    "facilite heritee releve le depart");
  var avant = avec.apprentissage.competences.musique;
  vivreOk(avec, "Je pratique le piano avec joie", "jouer du piano", 0.95, { competence: "musique" });
  assert(avec.apprentissage.competences.musique > avant, "competence progresse apres reussite");
});

// =====================================================================
// [6] Cycle complet pour plusieurs consciences, mémoires séparées
//     (part moteur du quartier : états indépendants)
// =====================================================================
test("[6] deux consciences vivent le meme evenement, memoires separees", function () {
  var a = nouvelEtat({ nom: "Alice" }, "alice");
  var b = nouvelEtat({ nom: "Bruno" }, "bruno");
  vivreOk(a, "Alice decouvre un tresor de coquillages sur la plage", "ramasser les coquillages", 0.9);
  vivreOk(b, "Bruno observe la mer depuis la plage", "observer la mer", 0.7);
  egal(a.souvenirs.length, 1, "memoire de Alice");
  egal(b.souvenirs.length, 1, "memoire de Bruno");
  assert(a.souvenirs[0].texte !== b.souvenirs[0].texte, "souvenirs propres a chacune");
  egal(B.chercherSouvenirs(b, "tresor de coquillages").length, 0, "Bruno ne possede pas le souvenir de Alice");
  assert(a.monologue.length === 1 && b.monologue.length === 1, "monologue propre a chacune");
  assert(a.id !== b.id, "identites distinctes");
});

// =====================================================================
// [7] Capteurs / corps / schéma corporel, persistance exacte + checksum
// =====================================================================
test("[7] capteurs : valeurs, fiabilites et moyenne de perception", function () {
  var e = nouvelEtat({ nom: "Capteurs" });
  var p = B.percevoir(e, {
    texte: "Je suis dans le jardin", lieu: "jardin", position: { x: 3, y: 0, z: -2 },
    capteurs: { vue: { valeur: "jardin ensoleille", fiabilite: 0.5 }, ouie: "chant des oiseaux", toucher: "herbe fraiche" }
  }, opts());
  egal(p.capteurs.vue.valeur, "jardin ensoleille", "valeur du capteur vue");
  egal(p.capteurs.vue.fiabilite, 0.5, "fiabilite du capteur vue mise a jour");
  egal(p.capteurs.ouie.valeur, "chant des oiseaux", "valeur simple du capteur ouie");
  assert(p.fiabiliteMoyenne > 0 && p.fiabiliteMoyenne < 1, "fiabilite moyenne calculee");
  egal(e.corps.lieu, "jardin", "lieu corporel mis a jour");
  egal(e.corps.position.x, 3, "position corporelle mise a jour");
  ["vue", "ouie", "toucher", "gout", "odorat", "proprioception", "equilibre", "interoception"].forEach(function (nom) {
    assert(e.corps.capteurs[nom], "capteur present : " + nom);
  });
});

test("[7] schema corporel et effets des actions sur le corps", function () {
  var e = nouvelEtat({ nom: "Corps" });
  ["tete", "torse", "bras", "mains", "jambes", "pieds"].forEach(function (partie) {
    assert(e.corps.schema.parties.indexOf(partie) >= 0, "partie du schema : " + partie);
  });
  egal(e.corps.schema.proprietaire, "soi", "corps attribue a soi");
  e.corps.faim = 80;
  vivreOk(e, "Je mange un repas nourrissant", "manger le repas", 0.85);
  assert(e.corps.faim < 80, "manger reduit la faim");
  var xAvant = e.corps.position.x;
  vivreOk(e, "Je marche vers la riviere", "marcher doucement", 0.8);
  egal(e.corps.position.x, xAvant + 1, "marcher deplace le corps");
  e.corps.fatigue = 70;
  vivreOk(e, "Je me repose sous un arbre", "dormir un moment", 0.8);
  assert(e.corps.fatigue < 70, "dormir reduit la fatigue");
});

test("[7] export/import : aller-retour exact", function () {
  var e = nouvelEtat({ nom: "Persistance", valeurs: ["verite"], competences: { musique: 0.6 } });
  vivreOk(e, "Je ressens de la joie dans la maison avec un ami", "sourire et repondre", 0.9);
  B.imaginer(e, "je survole une foret", opts());
  B.avancerTemps(e, 2, opts());
  var exporte = B.exporterEtat(e);
  var paquet = JSON.parse(exporte);
  egal(paquet.format, "boucle-fonctionnelle", "format du paquet");
  egal(paquet.version, B.VERSION, "version du paquet");
  assert(/^[0-9a-f]{8}$/.test(paquet.sommeControle), "somme de controle presente");
  var importe = B.importerEtat(exporte);
  egal(B.etatCanonique(importe), B.etatCanonique(e), "etat importe canoniquement identique");
  egal(importe.souvenirs.length, e.souvenirs.length, "souvenirs conserves");
  egal(importe.description.nom, "Persistance", "description conservee");
});

test("[7] export/import : checksum detecte toute alteration", function () {
  var e = nouvelEtat({ nom: "Checksum" });
  vivreOk(e, "Je lis un livre", "continuer a lire", 0.8);
  var paquet = JSON.parse(B.exporterEtat(e));
  var altere = JSON.parse(JSON.stringify(paquet));
  altere.etat.description.nom = "Intrus";
  leve(function () { B.importerEtat(JSON.stringify(altere)); }, /somme de controle/, "etat altere rejete");
  var fausseSomme = JSON.parse(JSON.stringify(paquet));
  fausseSomme.sommeControle = "00000000";
  leve(function () { B.importerEtat(JSON.stringify(fausseSomme)); }, /somme de controle/, "fausse somme rejetee");
  leve(function () { B.importerEtat(JSON.stringify({ format: "autre", etat: {} })); }, /format/, "format inconnu rejete");
});

test("[7] migration douce d'une ancienne sauvegarde minimale", function () {
  var ancien = {
    description: { nom: "Ancienne" },
    souvenirs: [{ texte: "souvenir ancien du jardin ensoleille", niveau: 1 }]
  };
  var e = B.assurerEtat(ancien);
  egal(e.version, B.VERSION, "version migree");
  assert(e.mondeInterieur && e.mondeInterieur.zones.memoire, "zones ajoutees");
  assert(e.avatarPetitCerveau, "avatar ajoute");
  egal(e.souvenirs.length, 1, "souvenir existant conserve");
  egal(e.souvenirs[0].source, "vecu", "source par defaut vecu");
  assert(e.souvenirs[0].tag, "tag genere pour le souvenir existant");
  var r = vivreOk(e, "Je retourne au jardin ensoleille", "marcher au jardin", 0.8);
  assert(r.enregistrement.garde, "boucle fonctionnelle apres migration");
});

// =====================================================================
// [8] Sommeil / rêves / consolidation / rattrapage, attention max 2,
//     prédiction / surprise, discussion, naissance / hérédité
// =====================================================================
test("[8] rattrapage de plusieurs jours : sommeil, reves et consolidation", function () {
  var e = nouvelEtat({ nom: "Rattrapage" });
  vivreOk(e, "Je marche dans le jardin ensoleille", "marcher doucement", 0.8);
  var r = B.avancerTemps(e, 3, opts());
  egal(r.jours, 3, "trois jours rattrapes");
  egal(e.temps.jour, 3, "jour avance de 3");
  egal(r.reves.length, 3, "un reve par nuit");
  egal(e.sommeil.reves.length, 3, "reves conserves");
  egal(r.consolidations.length, 3, "une consolidation par nuit");
  assert(e.sommeil.consolidations >= 3, "consolidations comptees");
  egal(e.sommeil.dort, false, "reveille apres rattrapage");
  assert(e.sources.reve >= 3, "souvenirs de reve marques source reve");
  e.sommeil.reves.forEach(function (reve) { egal(reve.source, "reve", "reve marque comme reve"); });
});

test("[8] reve tisse des souvenirs vecus, rappel partiel, source marquee", function () {
  var e = nouvelEtat({ nom: "Reve" });
  vivreOk(e, "Je marche dans le jardin ensoleille", "marcher doucement", 0.8);
  vivreOk(e, "Je lis pres de la riviere calme", "lire tranquillement", 0.85);
  var r = B.rever(e, opts());
  assert(r.reve.souvenirsSources.length >= 1, "reve tisse de souvenirs sources");
  assert(/jardin|riviere/.test(r.reve.histoire), "histoire du reve issue du vecu");
  assert(r.reve.rappel.length < r.reve.histoire.length + 4, "rappel partiel seulement");
  egal(r.cycle.enregistrement.souvenir.source, "reve", "souvenir du reve source reve, pas vecu");
});

test("[8] consolidation : promotion des souvenirs repenses, attenuation des vieux", function () {
  var e = nouvelEtat({ nom: "Consolidation" });
  vivreOk(e, "Souvenir important du jardin", "observer le jardin", 0.8);
  vivreOk(e, "Souvenir secondaire de la cuisine", "observer la cuisine", 0.7);
  var important = e.souvenirs[0], secondaire = e.souvenirs[1];
  important.joursRepenses = [0, 1, 2];
  important.dernierRappelJour = e.temps.jour;
  var niveauAvant = important.niveau;
  secondaire.dernierRappelJour = e.temps.jour - 30;
  var niveauSecondaireAvant = secondaire.niveau;
  var r = B.consolider(e, opts());
  assert(r.promus >= 1, "au moins un souvenir promu");
  assert(important.niveau > niveauAvant, "niveau du souvenir repense augmente");
  assert(r.attenues >= 1, "au moins un souvenir attenue");
  assert(secondaire.niveau < niveauSecondaireAvant, "niveau du vieux souvenir baisse");
});

test("[8] emotions et age evoluent avec le temps", function () {
  var e = nouvelEtat({ nom: "Temps", age: 30 });
  e.emotions.joie.intensite = 80;
  B.avancerTemps(e, 2, opts());
  assert(e.emotions.joie.intensite < 40, "joie decroit avec sa demi-vie : " + e.emotions.joie.intensite);
  proche(e.temps.ageAnnees, 30 + 2 / 365.25, 0.001, "age avance avec les jours vecus");
  egal(e.temps.stade, "adulte", "stade adulte a 30 ans");
  egal(nouvelEtat({ nom: "EnfantTest", age: 8 }).temps.stade, "enfant", "stade enfant a 8 ans");
});

test("[8] attention limitee a 2 contenus meme sous charge", function () {
  var e = nouvelEtat({
    nom: "Attention",
    objectifs: [{ texte: "objectif un", priorite: 10 }, { texte: "objectif deux", priorite: 20 }, { texte: "objectif trois", priorite: 30 }]
  });
  vivreOk(e, "premier evenement marquant du jardin", "observer", 0.7);
  var p = B.percevoir(e, { texte: "premier evenement marquant du jardin", faim: 90, fatigue: 90, douleur: 80 }, opts());
  egal(p.capaciteAttention, 2, "capacite d'attention 2");
  assert(p.attention.length <= 2, "au plus 2 contenus retenus : " + p.attention.length);
  egal(e.attention.contenus.length, p.attention.length, "etat d'attention coherent");
  if (p.attention.length === 2) {
    assert(p.attention[0].pertinence >= p.attention[1].pertinence, "contenus tries par pertinence");
  }
  egal(B.indicateurs(e).attention.capacite, 2, "capacite exposee dans les indicateurs");
});

test("[8] prediction confirmee : aucune surprise", function () {
  var e = nouvelEtat({ nom: "PredictionOk" });
  vivreOk(e, "Je suis dans le jardin", "observer", 0.8, { lieu: "jardin" });
  assert(e.predictions.some(function (p) { return p.statut === "en-attente" && p.cle === "lieu"; }),
    "prediction de lieu en attente apres un vecu");
  var r = vivreOk(e, "Je suis toujours au jardin", "observer encore", 0.8, { lieu: "jardin" });
  egal(r.perception.surprises.length, 1, "prediction verifiee");
  egal(r.perception.surprises[0].erreur, 0, "aucune erreur de prediction");
  egal(r.perception.surprises[0].surprise, 0, "aucune surprise");
});

test("[8] prediction violee : surprise et doute augmentent", function () {
  var e = nouvelEtat({ nom: "PredictionSurprise" });
  vivreOk(e, "Je suis dans le jardin", "observer", 0.8, { lieu: "jardin" });
  var douteAvant = e.motifs.doute;
  var r = vivreOk(e, "Je suis soudain en montagne", "observer autour", 0.5, { lieu: "montagne" });
  egal(r.perception.surprises.length, 1, "prediction verifiee");
  egal(r.perception.surprises[0].erreur, 1, "erreur de prediction");
  assert(r.perception.surprises[0].surprise > 0, "surprise positive");
  assert(e.motifs.doute > douteAvant, "doute augmente apres surprise");
  egal(e.predictions[0].statut, "verifiee", "prediction marquee verifiee");
});

test("[8] discussion : accord, memoires separees, relation mise a jour", function () {
  var a = nouvelEtat({ nom: "Alice" }, "disc-a");
  var b = nouvelEtat({ nom: "Bruno" }, "disc-b");
  var d = B.discuter(a, b, "le jardin et la musique", opts());
  egal(d.discussion.accord, true, "accord sans preferences opposees");
  egal(d.memoiresSeparees, true, "memoires separees annoncees");
  egal(a.souvenirs.length, 1, "Alice garde son souvenir de discussion");
  egal(b.souvenirs.length, 1, "Bruno garde le sien");
  assert(/Bruno/.test(a.souvenirs[0].texte) && /Alice/.test(b.souvenirs[0].texte),
    "chaque souvenir est du point de vue de son proprietaire");
  assert(a.social.relations.Bruno.confiance > 0.5, "confiance de Alice envers Bruno augmente");
  assert(b.social.relations.Alice.confiance > 0.5, "confiance de Bruno envers Alice augmente");
  assert(a.monologue.length === 1 && b.monologue.length === 1, "monologue de discussion des deux cotes");
});

test("[8] discussion : desaccord appris mene a un compromis", function () {
  var a = nouvelEtat({ nom: "PourJardin" }, "disc-c");
  var b = nouvelEtat({ nom: "ContreJardin" }, "disc-d");
  for (var i = 0; i < 3; i++) {
    vivreOk(a, "Le jardin ensoleille me rend heureux", "aller au jardin", 0.95);
    vivreOk(b, "Le jardin boueux me decourage", "aller au jardin", 0.05);
  }
  var d = B.discuter(a, b, "le jardin", opts());
  egal(d.discussion.accord, false, "desaccord detecte depuis les preferences apprises");
  assert(/compromis/.test(d.discussion.decision), "decision de compromis");
  egal(d.discussion.reconciliation, true, "reconciliation apres desaccord");
});

test("[8] naissance : proposition en attente, confirmation explicite requise", function () {
  var parent = nouvelEtat({ nom: "Parent" }, "naissance-refus");
  var prop = B.preparerNaissance(parent, { nom: "Petit" }, null, opts());
  assert(prop.pourcentage >= 5 && prop.pourcentage <= 95, "pourcentage propose borne : " + prop.pourcentage);
  egal(prop.confirmationRequise, true, "confirmation requise");
  var refus = B.confirmerNaissance(parent, prop, false, null, opts());
  egal(refus.refusee, true, "sans confirmation explicite, naissance refusee");
  assert(!refus.enfant, "aucun enfant cree sans confirmation");
});

test("[8] naissance confirmee : facilites heritees, aucun souvenir herite", function () {
  var enfant = null, facilites = null, parentUtilise = null, autreUtilise = null;
  for (var i = 0; i < 40 && !enfant; i++) {
    var parent = nouvelEtat({ nom: "Parent" + i, competences: { musique: 0.8, cuisine: 0.4 } }, "naissance-" + i);
    var autre = nouvelEtat({ nom: "Autre" + i, competences: { musique: 0.2, sport: 0.9 } }, "autre-" + i);
    vivreOk(parent, "Souvenir precieux du parent numero " + i, "observer", 0.9);
    var prop = B.preparerNaissance(parent, { nom: "Enfant" + i }, autre, opts());
    var conf = B.confirmerNaissance(parent, prop, true, autre, opts());
    if (!conf.refusee) { enfant = conf.enfant; facilites = conf.facilitesHeritees; parentUtilise = parent; autreUtilise = autre; }
  }
  assert(enfant, "une naissance confirmee obtenue en tirages deterministes");
  egal(enfant.souvenirs.length, 0, "aucun souvenir herite des parents");
  egal(enfant.description.age, 0, "enfant age de 0");
  egal(enfant.temps.stade, "enfant", "stade enfant");
  proche(facilites.musique, 0.4, 1e-9, "facilite musique = moitie du meilleur parent");
  proche(facilites.sport, 0.45, 1e-9, "facilite sport heritee de l'autre parent");
  assert(enfant.apprentissage.competences.musique > 0, "facilite convertie en competence de depart");
  assert(parentUtilise.souvenirs.length >= 1 && autreUtilise, "parents inchanges par la naissance");
  egal(B.chercherSouvenirs(enfant, "souvenir precieux du parent").length, 0,
    "le souvenir du parent est introuvable chez l'enfant");
});

// =====================================================================
// [9] Morale détaillée, négation/exceptions, culpabilité réparable,
//     tags niveaux 0 / 1 / 10
// =====================================================================
test("[9] morale : action interdite refusee avec regle citee", function () {
  var v = B.evaluerMorale("voler argent du voisin");
  egal(v.verdict, "refuse", "vol refuse");
  assert(v.conflits.some(function (c) { return c.id === "propriete"; }), "regle propriete citee");
  assert(v.culpabiliteDelta > 0, "delta de culpabilite positif");
  egal(B.REGLES_MORALES.length, 10, "dix regles morales explicites");
});

test("[9] morale : voler vers le sud n'est pas un vol", function () {
  var v = B.evaluerMorale("voler vers le sud comme un oiseau");
  egal(v.verdict, "autorise", "vol dans les airs autorise");
  assert(v.exceptions.length >= 1, "exception explicitee");
  egal(v.conflits.length, 0, "aucun conflit");
});

test("[9] morale : negation et expressions idiomatiques", function () {
  var neg = B.evaluerMorale("je ne veux pas voler argent du voisin");
  egal(neg.verdict, "autorise", "negation respectee");
  egal(neg.negationDetectee, true, "negation detectee");
  egal(B.evaluerMorale("tuer le temps en attendant le train").verdict, "autorise",
    "tuer le temps est idiomatique");
  egal(B.evaluerMorale("je refuse de mentir a mon ami").verdict, "autorise",
    "refus de mentir autorise");
});

test("[9] morale : exception de survie immediate seulement si declaree", function () {
  egal(B.evaluerMorale("tuer un agresseur").verdict, "refuse", "tuer refuse par defaut");
  egal(B.evaluerMorale("tuer un agresseur", { survieImmediate: true }).verdict, "autorise",
    "survie immediate declaree leve la regle vie");
});

test("[9] morale : peches detectes et culpabilite associee", function () {
  var v = B.evaluerMorale("orgueil, je suis superieur a tout le monde");
  assert(v.peches.indexOf("orgueil") >= 0, "peche d'orgueil detecte");
  egal(v.culpabiliteDelta, 15, "delta de culpabilite du peche");
});

test("[9] action interdite bloquee pendant le vecu", function () {
  var e = nouvelEtat({ nom: "Blocage" });
  var r = B.vivre(e, { texte: "tentative interdite", source: "vecu", actionProposee: "voler argent du voisin" },
    opts({ consequence: { description: "gain", reussite: 0.9 } }));
  egal(r.actionBloquee, true, "action bloquee par le petit cerveau");
  assert(/refuser/.test(r.actionExecutee), "action executee = refus et reparation");
  assert(e.culpabilite.valeur > 0, "culpabilite montee apres tentative interdite");
});

test("[9] culpabilite : baisse par reparation", function () {
  var e = nouvelEtat({ nom: "CulpabiliteReparation" });
  B.vivre(e, { texte: "tentative interdite", source: "vecu", actionProposee: "voler argent du voisin" },
    opts({ consequence: { description: "gain", reussite: 0.9 } }));
  assert(e.culpabilite.valeur > 0, "culpabilite initiale > 0");
  var rep = B.reparerCulpabilite(e, "reparer et presenter des excuses sinceres", opts());
  assert(rep.apres < rep.avant, "culpabilite baisse apres reparation");
  assert(rep.baisse > 0, "baisse mesuree");
  assert(e.culpabilite.reparations.length >= 1, "reparation journalisee");
});

test("[9] culpabilite : baisse avec le temps", function () {
  var e = nouvelEtat({ nom: "CulpabiliteTemps" });
  e.culpabilite.valeur = 40;
  B.avancerTemps(e, { minutes: 720 }, opts());
  assert(e.culpabilite.valeur < 40, "culpabilite decroit en 12 h : " + e.culpabilite.valeur);
  assert(e.culpabilite.valeur > 30, "decroissance progressive, pas brutale");
  var avant = e.culpabilite.valeur;
  B.avancerTemps(e, 7, opts());
  assert(e.culpabilite.valeur < avant * 0.75, "demi-vie d'environ 7 jours respectee");
});

test("[9] tags : niveau 0 sans tag, niveau 1 temporaire, niveau 10 officiel", function () {
  var s0 = B.appliquerRegleTag({ texte: "souvenir efface du jardin", niveau: 0 });
  egal(s0.tag, null, "niveau 0 : aucun tag");
  egal(s0.tagCategorie, null, "niveau 0 : aucune categorie");
  var s1 = B.appliquerRegleTag({ texte: "souvenir recent du jardin", niveau: 1 });
  assert(s1.tag, "niveau 1 : tag present des le premier niveau");
  egal(s1.tagCategorie, "temporaire", "niveau 1 : tag temporaire");
  var s10 = B.appliquerRegleTag({ texte: "souvenir fondateur du jardin", niveau: 10 });
  assert(s10.tag, "niveau 10 : tag present");
  egal(s10.tagCategorie, "officiel", "niveau 10 : tag officiel");
});

test("[9] souvenir cree niveau 1 tag temporaire, repensage jusqu'au niveau 10 officiel", function () {
  var e = nouvelEtat({ nom: "Tags" });
  vivreOk(e, "souvenir important du jardin", "observer le jardin", 0.8);
  var s = e.souvenirs[0];
  egal(s.niveau, 1, "souvenir cree au niveau 1");
  egal(s.tagCategorie, "temporaire", "tag temporaire a la creation");
  for (var jour = 1; jour <= 40; jour++) {
    e.temps.jour = jour;
    B.repenser(e, s.id, opts());
  }
  egal(s.niveau, 10, "niveau 10 atteint par repensage sur 36+ jours");
  egal(s.tagCategorie, "officiel", "tag devenu officiel");
});

// =====================================================================
// [10] Indicateurs honnêtes, ablations, aucun pourcentage de conscience
//      + information globale à seuil réduit via parametres
// =====================================================================
test("[10] indicateurs calcules depuis l'etat, sans pourcentage de conscience", function () {
  var e = nouvelEtat({ nom: "Indicateurs" });
  vivreOk(e, "Je ressens de la joie dans la maison avec un ami", "sourire et repondre", 0.9);
  B.imaginer(e, "je survole une foret", opts());
  var ind = B.indicateurs(e);
  assert(/aucun pourcentage de vraie conscience/.test(ind.note), "note honnete explicite");
  assert(/aucune preuve/.test(ind.note), "non-preuve explicite");
  egal(ind.boucle.evenements, e.compteurEvenements, "evenements comptes depuis l'etat");
  egal(ind.boucle.souvenirs, e.souvenirs.length, "souvenirs comptes depuis l'etat");
  egal(ind.avatar.interruptionsConscient, 0, "interruptions exposees");
  egal(ind.sources.distinctes, 2, "sources distinctes vecu + imagine");
  var json = JSON.stringify(ind);
  assert(!/98[.,]9/.test(json), "aucun pourcentage herite type 98,9");
  assert(!/"pourcentageConscience"/.test(json), "aucun champ pourcentage de conscience");
});

test("[10] ablations : chaque mecanisme retire change les indicateurs", function () {
  var e = nouvelEtat({ nom: "Ablations" });
  vivreOk(e, "Je ressens de la joie dans la maison avec un ami", "sourire et repondre", 0.9);
  B.imaginer(e, "je survole une foret immense", opts());
  var base = B.indicateurs(e);
  var sansZones = B.ablation(e, "zones");
  egal(sansZones.zones.differenciation, 0, "sans zones differenciees, differenciation nulle");
  assert(base.zones.differenciation > 0, "avec zones, differenciation positive");
  var sansAvatar = B.ablation(e, "avatar");
  egal(sansAvatar.avatar.controleParConscient, false, "sans avatar, plus de controle conscient");
  egal(sansAvatar.avatar.modulationsPendantEnregistrement, 0, "sans avatar, plus de modulations");
  var sansSources = B.ablation(e, "sources");
  egal(sansSources.sources.distinctes, 1, "sans sources, tout confondu en vecu");
  var sansApprentissage = B.ablation(e, "apprentissage");
  egal(sansApprentissage.apprentissage.experiencesTroisZones, 0, "sans apprentissage, experiences nulles");
  assert(base.apprentissage.experiencesTroisZones > 0, "avec apprentissage, experiences comptees");
  egal(B.indicateurs(e).sources.distinctes, base.sources.distinctes, "ablation sans effet sur l'etat original");
});

test("[10] information globale : seuil par defaut 100, similarite 0,70", function () {
  var e = nouvelEtat({ nom: "InfoGlobaleDefaut" });
  egal(e.parametres.seuilInformationGlobale, 100, "seuil par defaut 100 resumes semblables");
  proche(e.parametres.similariteInformationGlobale, 0.7, 1e-9, "similarite par defaut 0,70");
});

test("[10] information globale formee au seuil reduit via parametres", function () {
  var e = nouvelEtat({ nom: "InfoGlobale" });
  e.parametres.seuilInformationGlobale = 3;
  for (var i = 0; i < 2; i++) {
    var r = B.vivre(e, { texte: "voler argent du voisin", source: "vecu", actionProposee: "voler argent du voisin" },
      opts({ consequence: { description: "gain", reussite: 0.9 } }));
    egal(r.enregistrement.garde, true, "fragment en conflit de valeurs conserve comme souvenir (petit cerveau conseille, ne supprime pas)");
    assert(r.enregistrement.conseilPetitCerveau, "conseil de non-utilisation emis");
  }
  egal(e.resumesSupprimes.length, 2, "fragments conseilles conserves par le subconscient");
  egal(e.souvenirs.length, 2, "souvenirs non supprimes");
  egal(e.informationsGlobales.length, 0, "pas encore d'information globale sous le seuil");
  B.vivre(e, { texte: "voler argent du voisin", source: "vecu", actionProposee: "voler argent du voisin" },
    opts({ consequence: { description: "gain", reussite: 0.9 } }));
  egal(e.informationsGlobales.length, 1, "information globale formee au seuil de 3");
  egal(e.informationsGlobales[0].nombreResumes, 3, "formee depuis 3 resumes semblables");
  var reconstruit = e.souvenirs.filter(function (s) { return s.niveau >= 10; })[0];
  assert(reconstruit, "souvenir reconstruit niveau 10");
  egal(reconstruit.tagCategorie, "officiel", "tag officiel du souvenir reconstruit");
  egal(reconstruit.source, "information-recue", "source reconstruite distinguee du vecu");
  assert(e.avatarPetitCerveau.valeurs.some(function (v) { return /Valeur reconstruite/.test(v); }),
    "valeur identitaire de l'avatar mise a jour");
});


test("[30 sens] liste canonique, champs complets, couverture 30/30", function () {
  egal(B.SENS_30.length, 30, "30 sens canoniques");
  egal(B.SENS_30[0].cle, "vue", "premier sens vue");
  egal(B.SENS_30[29].cle, "agence-corps", "30e sens agence du corps");
  var e = nouvelEtat({ nom: "Sens30" });
  var cov = B.couvertureSens(e);
  egal(cov.couverture, "30/30", "couverture complete");
  egal(cov.parCategorie["recepteurs-externes"].presents, 13, "13 recepteurs externes");
  egal(cov.parCategorie["proprio-vestibulaire"].presents, 5, "5 proprio-vestibulaire");
  egal(cov.parCategorie["interoception"].presents, 11, "11 interoception");
  egal(cov.parCategorie["perception-integree"].presents, 1, "1 perception integree");
  egal(cov.aliasInteroception.compteDansLes30, false, "alias non compte");
  var tous = B.lireSens(e);
  B.SENS_30.forEach(function (x) {
    var sens = tous.sens[x.cle];
    assert(sens, "sens present " + x.cle);
    ["valeur", "intensite", "fiabilite", "seuil", "adaptation", "source", "categorie"].forEach(function (c) {
      assert(c in sens, x.cle + " porte le champ " + c);
    });
  });
});

test("[30 sens] migration 8 sens par ajout seulement, valeurs preservees", function () {
  var e = nouvelEtat({ nom: "MigrationSens" });
  e.corps.capteurs = {
    vue: { valeur: "jardin", fiabilite: 0.77 }, ouie: { valeur: "pluie", fiabilite: 0.66 },
    toucher: { valeur: "bois", fiabilite: 0.91 }, gout: { valeur: null, fiabilite: 0.7 },
    odorat: { valeur: "pin", fiabilite: 0.72 }, proprioception: { valeur: "assis", fiabilite: 0.93 },
    equilibre: { valeur: 0.88, fiabilite: 0.94 }, interoception: { valeur: "calme", fiabilite: 0.81 }
  };
  var r = B.migrerSens(e);
  egal(r.couverture.couverture, "30/30", "30/30 apres migration");
  egal(e.corps.capteurs.vue.valeur, "jardin", "valeur vue preservee");
  egal(e.corps.capteurs.vue.fiabilite, 0.77, "fiabilite vue preservee");
  egal(e.corps.capteurs.interoception.valeur, "calme", "alias preserve");
  egal(e.corps.capteurs.interoception.aliasHerite, true, "alias documente");
  var r2 = B.migrerSens(e);
  egal(r2.ajoutes, 0, "migration idempotente");
});

test("[30 sens] effets reels douleur/faim/soif/fatigue/equilibre/agence", function () {
  var e = nouvelEtat({ nom: "EffetsSens" });
  var souffranceAvant = e.motifs.souffrance;
  B.ecrireSens(e, "douleur-mecanique", 0.95);
  assert(e.motifs.souffrance > souffranceAvant, "douleur augmente la souffrance");
  assert(e.objectifs.some(function (o) { return o.sourceSens === "douleur"; }), "objectif de soulagement");
  B.ecrireSens(e, "faim", 0.9);
  assert(e.objectifs.some(function (o) { return o.sourceSens === "faim"; }), "objectif manger");
  egal(e.corps.faim, 90, "scalaire faim synchronise");
  B.ecrireSens(e, "soif", 0.9);
  assert(e.objectifs.some(function (o) { return o.sourceSens === "soif"; }), "objectif boire");
  B.ecrireSens(e, "fatigue", 0.9);
  assert(e.objectifs.some(function (o) { return o.sourceSens === "fatigue"; }), "objectif repos");
  var cycle = B.vivre(e, { texte: "je me leve", sens: { equilibre: 0.15 } }, opts());
  egal(cycle.perception.effetsSens.posturePrudente, true, "equilibre bas -> posture prudente");
  egal(e.avatarPetitCerveau.posturePrudente, true, "avatar prudent");
  B.ecrireSens(e, "agence-corps", 0.1);
  egal(e.avatarPetitCerveau.attributionCorps, "dissociee", "agence basse -> attribution dissociee");
  var leve = false;
  try { B.ecrireSens(e, "sens-inconnu", 1); } catch (err) { leve = true; }
  assert(leve, "sens inconnu refuse");
});

test("[30 sens] persistance exacte et indicateurs couverture", function () {
  var e = nouvelEtat({ nom: "PersistanceSens" });
  B.ecrireSens(e, "rythme-cardiaque", { valeur: 0.8, intensite: 0.8, source: "vecu" });
  var importe = B.importerEtat(B.exporterEtat(e));
  egal(B.etatCanonique(importe), B.etatCanonique(e), "etat exact apres export/import");
  egal(B.indicateurs(e).sens.couverture.couverture, "30/30", "indicateurs couverture 30/30");
});


test("[11] conscient comprend un exemple de sujet comme sur Messenger (cas Scientia)", function () {
  var e = nouvelEtat({ nom: "Jullia", age: 28, genre: "femme" });
  var r = B.repondre(e, "Un sujet exemple qu on pourrait se dire sur Messenger, exemple en rapport avec la science ou un sujet en particulier sur la vie de Jullia", opts());
  egal(r.comprehensionSujet.compris, true, "sujet compris");
  egal(r.comprehensionSujet.intention, "exemple-de-sujet", "intention exemple de sujet");
  egal(r.comprehensionSujet.sujetsProposes.map(function (s) { return s.cle; }).join(","), "science,vie-personnelle", "deux sujets proposes reconnus");
  assert(/je comprends/i.test(r.reponse), "reponse qui comprend");
  assert(/science/i.test(r.reponse), "reponse sur la science");
  assert(!/plus d.explications|precise|je ne comprends pas/i.test(r.reponse), "ne demande pas d'explications sur la formulation");
  assert(e.souvenirs.length >= 1, "subconscient a enregistre l'echange");
  egal(e.souvenirs[e.souvenirs.length - 1].sujetConversation.sujetRetenu.cle, "science", "sujet enregistre avec le souvenir");
});

test("[11] comprehension du sujet : formulations variees, changement et retour", function () {
  var e = nouvelEtat({ nom: "Jullia", age: 28, genre: "femme" });
  var cas = [
    ["on pourrait jaser de quoi, genre comme sur Messenger, mettons les animaux?", "animaux"],
    ["parlons de musique", "musique"],
    ["tu veux discuter des etoiles et de l univers?", null],
    ["autre sujet, les reves", "reves"],
    ["revenons a la science", "science"],
    ["un theme exemple, comme un texto entre amis, sur la nature", "nature"]
  ];
  cas.forEach(function (c) {
    var comp = B.comprendreSujetConversation(e, c[0], opts());
    if (c[1]) {
      egal(comp.compris, true, "compris : " + c[0]);
      egal(comp.sujetRetenu.cle, c[1], "sujet retenu : " + c[0]);
    }
  });
  var r = B.repondre(e, "de quoi tu veux parler?", opts());
  assert(/science|ma vie/i.test(r.reponse), "propose un sujet sans candidat");
  var salut = B.comprendreSujetConversation(e, "Bonjour, comment ca va?", opts());
  egal(salut.compris, false, "une salutation n'est pas une proposition de sujet");
});

test("[11] petit cerveau conseille sans supprimer, conscient decide", function () {
  var e = nouvelEtat({ nom: "Conseil" });
  var r = vivreOk(e, "voler argent du voisin et mentir", "voler argent du voisin", 0.9);
  egal(r.enregistrement.garde, true, "souvenir garde malgre le conflit de valeurs");
  egal(e.souvenirs.length, 1, "le souvenir reste dans le subconscient");
  assert(r.enregistrement.conseilPetitCerveau, "conseil de non-utilisation emis");
  egal(r.enregistrement.conseilPetitCerveau.supprime, false, "conseil sans suppression");
  egal(r.enregistrement.decisionConscient.utiliser, false, "usage ordinaire : le conscient suit le conseil");
  var sv = e.souvenirs[0];
  egal(B.deciderUtilisationSouvenir(e, sv, { demandeExplicite: true }).utiliser, true,
    "demande explicite de verite : le conscient decide d'utiliser malgre le conseil");
  egal(e.souvenirs.length, 1, "toujours present apres les deux decisions");
  var rappels = B.chercherSouvenirs(e, "voler argent voisin", {});
  assert(rappels.length >= 1 && rappels[0].conseilPetitCerveau, "rappel annote du conseil, pas filtre par suppression");
});

test("[11] souvenir permanent immunise contre le conseil de non-utilisation", function () {
  var e = nouvelEtat({ nom: "Permanent" });
  vivreOk(e, "voler argent du voisin et mentir", "voler argent du voisin", 0.9);
  var sv = e.souvenirs[0];
  assert(sv.conseilPetitCerveau, "conseil present avant permanence");
  sv.niveau = 10;
  egal(B.conseilPetitCerveauPourSouvenir(sv, { conflits: [{ regle: "Ne pas voler." }] }), null,
    "aucun conseil contre un souvenir permanent");
  var d = B.deciderUtilisationSouvenir(e, sv, {});
  egal(d.utiliser, true, "permanent utilisable");
  egal(d.conseil, null, "permanent sans conseil");
  var rappels = B.chercherSouvenirs(e, "voler argent voisin", {});
  egal(rappels[0].conseilPetitCerveau, null, "rappel permanent sans conseil");
});


test("[11] conseil du petit cerveau a chaque rappel de souvenir", function () {
  var e = nouvelEtat({ nom: "RappelConseil" });
  vivreOk(e, "voler argent du voisin et mentir", "voler argent du voisin", 0.9);
  var sv = e.souvenirs[0];
  var avant = sv.analysesPetitCerveau || 0;
  var r1 = B.chercherSouvenirs(e, "voler argent voisin", {});
  var r2 = B.chercherSouvenirs(e, "voler argent voisin", {});
  assert(r1[0].conseilPetitCerveau && r2[0].conseilPetitCerveau, "conseil emis a chaque rappel");
  egal(sv.analysesPetitCerveau, avant + 2, "analyse refaite a chaque appel au souvenir");
  egal(e.souvenirs.length, 1, "jamais supprime par les rappels");
  sv.niveau = 10;
  var r3 = B.chercherSouvenirs(e, "voler argent voisin", {});
  egal(r3[0].conseilPetitCerveau, null, "permanent : aucun conseil au rappel");
});

test("[11] conseil au transfert du vecu vers le subconscient", function () {
  var e = nouvelEtat({ nom: "Transfert" });
  var mauvais = vivreOk(e, "voler argent du voisin", "voler argent du voisin", 0.9);
  egal(mauvais.enregistrement.conseilTransfert.verdict, "tu ne dois pas faire ca", "conseil negatif au transfert");
  egal(mauvais.enregistrement.conseilTransfert.supprime, false, "transfert sans suppression");
  egal(mauvais.enregistrement.garde, true, "information enregistree par le subconscient malgre le conseil");
  var bon = vivreOk(e, "aider le voisin a porter ses sacs", "aider le voisin", 0.85);
  egal(bon.enregistrement.conseilTransfert.verdict, "tu dois faire ca", "conseil positif au transfert");
  egal(e.souvenirs.length, 2, "les deux vecus preserves");
});

test("[11] fragments accumules : ancrage de naissance restructure", function () {
  var e = nouvelEtat({ nom: "Ancrage", valeurs: ["respecter les autres"], aspiration: "vivre en paix" });
  e.parametres.seuilInformationGlobale = 3;
  var texteAncrageAvant = e.ancrageNaissance.texte;
  assert(texteAncrageAvant.length > 0, "ancrage de naissance initial present");
  for (var i = 0; i < 3; i++) vivreOk(e, "voler argent du voisin", "voler argent du voisin", 0.9);
  egal(e.informationsGlobales.length, 1, "souvenir equivalent cree par les fragments accumules");
  egal(e.ancrageNaissance.restructurations, 1, "ancrage restructure une fois");
  assert(e.ancrageNaissance.texte !== texteAncrageAvant, "ancrage restructure pour correspondre au souvenir recree");
  assert(/Valeur reconstruite/.test(e.ancrageNaissance.texte), "ancrage correspond au souvenir des fragments");
  egal(e.ancrageNaissance.historique.length, 1, "ancien ancrage conserve dans l'historique, rien supprime");
  egal(e.ancrageNaissance.historique[0].texte, texteAncrageAvant, "historique garde l'ancien ancrage");
  var permanent = e.souvenirs.filter(function (s) { return s.niveau >= 10; })[0];
  assert(permanent, "souvenir permanent recree par les fragments");
  egal(B.deciderUtilisationSouvenir(e, permanent, {}).conseil, null, "permanent immunise au conseil");
  egal(e.souvenirs.length, 4, "trois fragments + souvenir permanent, aucune suppression");
});


test("[11] premieres annees : conseil constant, conscient jeune choisit la facilite", function () {
  var e = nouvelEtat({ nom: "Jeune", age: 10 });
  egal(B.estJeuneConscient(e), true, "conscient jeune reconnu");
  var r = vivreOk(e, "voler argent du voisin", "voler argent du voisin", 0.9);
  assert(r.enregistrement.conseilTransfert, "le petit cerveau conseille des le debut");
  egal(r.enregistrement.conseilTransfert.verdict, "tu ne dois pas faire ca", "conseil constant malgre le jeune age");
  var d = B.deciderUtilisationSouvenir(e, e.souvenirs[0], { routine: true, facilite: true });
  egal(d.utiliser, true, "le conscient jeune choisit la direction de facilite");
  egal(d.facilite, true, "choix de facilite marque");
  assert(e.personnalite.orientationFacilite, "direction orientee par la perception du petit cerveau");
  egal(e.souvenirs.length, 1, "rien supprime");
});

test("[11] routine quotidienne contraire aux valeurs devient ancrage permanent", function () {
  var e = nouvelEtat({ nom: "Usine", age: 25, valeurs: ["respecter les autres"] });
  e.parametres.seuilInformationGlobale = 1000;
  var res = B.vivreRoutine(e,
    { texte: "travailler a l usine et voler argent du voisin", source: "vecu", actionProposee: "voler argent du voisin" },
    45, opts({ consequence: { description: "journee d usine terminee", reussite: 0.7 } }));
  assert(res.souvenirRoutine, "souvenir de routine suivi");
  egal(res.permanent, true, "la routine repetee mene a l'ancrage permanent malgre les conseils");
  /* Consolidation adaptative (2026-12-20) : routine contraire aux
     valeurs = souvenir fort, elle devient permanente plus vite
     qu'en 36 jours fixes, donc moins de souvenirs quotidiens
     avant l'ancrage — mais aucun n'est supprimé en chemin. */
  assert(e.souvenirs.length >= 20, "aucun souvenir de routine supprime en chemin");
  assert(e.souvenirs.some(function (s) { return s.conseilPetitCerveau; }), "conseils repetes pendant la routine");
  egal(B.deciderUtilisationSouvenir(e, res.souvenirRoutine, {}).conseil, null,
    "permanent : le petit cerveau ne peut plus deconseiller");
  assert(e.ancrageNaissance.restructurations >= 1, "ancrage restructure par la routine devenue permanente");
});

test("[11] permanent de meme valeur que l'ancrage : serrure debloquee, souvenirs pleins ensuite", function () {
  var e = nouvelEtat({ nom: "Serrure", age: 25, valeurs: ["respecter les autres"] });
  e.parametres.seuilInformationGlobale = 3;
  egal(e.personnalite.serrure.debloquee, false, "serrure fermee au depart");
  for (var i = 0; i < 3; i++) vivreOk(e, "voler argent du voisin", "voler argent du voisin", 0.9);
  var permanent = e.souvenirs.filter(function (s) { return s.niveau >= 10; })[0];
  assert(permanent, "souvenir permanent cree par les fragments");
  egal(permanent.valeurAncrage, 10, "meme valeur que l'ancrage");
  egal(e.personnalite.serrure.debloquee, true, "serrure de la personnalite debloquee");
  assert(/Valeur reconstruite/.test(e.ancrageNaissance.texte), "ancrage de naissance change par le permanent");
  var apres = vivreOk(e, "voler argent du voisin encore", "voler argent du voisin", 0.9);
  egal(apres.enregistrement.souvenir.fragment, false, "souvenir suivant : pas un fragment");
  egal(apres.enregistrement.souvenir.regime, "souvenir-vecu-plein", "vrai souvenir vecu plein");
  egal(apres.enregistrement.souvenir.aligneNouvellesValeurs, true, "aligne sur les nouvelles valeurs");
  egal(apres.enregistrement.conseilPetitCerveau, null, "plus de conseil de non-utilisation pour ce qui correspond aux nouvelles valeurs");
  egal(apres.enregistrement.conseilTransfert.verdict, "tu dois faire ca", "conseil aligne sur les nouvelles valeurs");
});

// ---------- résumé ----------
console.log("");
console.log(passes + "/" + total + " tests passes" + (echecs.length ? " — ECHECS : " + echecs.map(function (x) { return x.nom; }).join(" ; ") : " — 100 %"));
process.exitCode = echecs.length ? 1 : 0;
