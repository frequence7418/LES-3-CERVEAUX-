"use strict";
/* /me spatial (Frequence, 2026-12-21) : trottoir/cour/maison,
   sonnette dedans/dehors, jardin, conversation selectionnee. */
const B = require("../boucle-fonctionnelle.js");
let ok=0,total=0; function t(n,c){total++; if(c)ok++; else console.log("ECHEC:",n);}
function etat(nom,lieu){const e=B.creerEtat({nom:nom,age:27,entourage:["Jean-François","Albert"],
 traits:["attentive au lien et au jardin"]},{graine:"spatial-"+nom,maintenant:"2026-12-21T19:00:00.000Z"});
 e.corps.lieu=lieu; return e;}
// Audition directe
t("salut trottoir entendu dans la cour", B.auditionSpatiale("trottoir","cour").entendu===true);
t("salut trottoir pas entendu dans la maison", B.auditionSpatiale("trottoir","salon").entendu===false);
t("sonnette entendue en dedans", B.auditionSpatiale("entree","salon",{intensiteDb:75,sonnette:true}).entendu===true);
t("sonnette pas entendue dehors (cour)", B.auditionSpatiale("entree","cour",{intensiteDb:75,sonnette:true}).entendu===false);
// /me trottoir, conscience dans la cour : entend, deux parties
let e=etat("Jullia","cour");
let r=B.repondre(e,"/me passe sur le trottoir devant la maison et dit salut",{interlocuteur:"Albert"});
t("trottoir->cour entendu", r.parties.spatial.entendu===true && r.parties.spatial.lieuVisiteur==="trottoir");
t("deux parties", r.reponse===r.parties.reaction+"\n"+r.parties.parole);
// conscience dans la maison : pas entendu, aucune reaction de sa part
e=etat("Jullia","salon");
r=B.repondre(e,"/me passe sur le trottoir devant la maison et dit salut",{interlocuteur:"Albert"});
t("trottoir->maison pas entendu", r.parties.spatial.entendu===false && /pas entendu/.test(r.parties.parole));
// sonnette : dedans entend, va repondre a l'entree
e=etat("Jullia","salon");
r=B.repondre(e,"/me va sonner a la porte",{interlocuteur:"Albert"});
t("sonnette entendue dedans", r.parties.spatial.sonnetteResultat.entenduDedans===true);
t("sonnette pas entendue dehors", r.parties.spatial.sonnetteResultat.entenduDehors===false);
t("elle vient a l'entree", e.corps.lieu==="entree" && /entree/.test(r.parties.parole));
// deplacement jardin + interieur bloque sans invitation
e=etat("Jullia","salon");
r=B.repondre(e,"/me me deplace dans le jardin pour voir s'il y a quelqu'un",{interlocuteur:"Albert"});
t("visiteur au jardin", r.parties.spatial.lieuVisiteur==="jardin");
let dep=B.deplacerVisiteur(e,"salon",{nom:"Albert"});
t("interieur bloque sans invitation", dep.bloque===true && dep.destination==="entree");
dep=B.deplacerVisiteur(e,"salon",{nom:"Albert",invite:true});
t("interieur permis si invite", dep.bloque===false && dep.destination==="salon");
// conversation selectionnee : vient / occupee / refus
e=etat("Jullia","salon");
r=B.repondre(e,"Viens me rejoindre a l'entree de ta porte, je suis la",
 {interlocuteur:"Albert",canal:"telephone",conversationSelectionnee:"Jullia"});
t("selectionnee vient", r.parties.spatial.decision==="vient" && e.corps.lieu==="entree");
t("canal declare honnetement", /ordinateur du salon/.test(r.parties.spatial.canal));
e=etat("Jullia","salon"); e.corps.fatigue=85;
r=B.repondre(e,"Viens me rejoindre a l'entree de ta porte, je suis la",
 {interlocuteur:"Albert",canal:"telephone",conversationSelectionnee:"Jullia"});
t("occupee renvoie a l'autre", r.parties.spatial.decision==="occupee" && /autre conscience/.test(r.parties.parole));
e=etat("Jean-François","cuisine");
let conv=B.conversationSelectionnee(e,"Viens me rejoindre a l'entree de ta porte, je suis la",{refus:true});
t("refus : retourne chez toi", conv.decision==="refus" && /Retourne chez toi/.test(conv.parole) && e.corps.lieu==="cuisine");
console.log("spatial-me : "+ok+"/"+total+" OK");
if(ok!==total)process.exit(1);
// Point d'apparition : rue devant l'entree, jamais dedans
e=etat("Jullia","salon");
let v=B.assurerVisiteurSpatial(e,"Nouveau");
t("apparition sur la rue devant l'entree", v.lieu==="trottoir" && /rue devant/.test(v.pointApparition) && v.entre===false);
r=B.repondre(e,"/me dit : salut, je suis arrive",{interlocuteur:"Nouveau"});
t("nouveau visiteur pas entendu depuis la maison", r.parties.spatial.entendu===false);
console.log("spatial-me+apparition : "+ok+"/"+total+" OK");
if(ok!==total)process.exit(1);
// Exception : dort dans la maison -> apparition la ou il dort
e=etat("Jullia","salon");
v=B.assurerVisiteurSpatial(e,"Dormeur",{lieuSommeil:"chambre"});
t("apparition au lieu de sommeil", v.lieu==="chambre" && v.entre===true && /lieu de sommeil/.test(v.pointApparition));
e=etat("Jullia","salon");
r=B.repondre(e,"/me dit : bonjour, je me reveille",{interlocuteur:"Dormeur",lieuSommeilVisiteur:"chambre"});
t("dormeur entendu depuis la maison", r.parties.spatial.entendu===true && r.parties.spatial.lieuVisiteur==="chambre");
console.log("spatial-me+sommeil : "+ok+"/"+total+" OK");
if(ok!==total)process.exit(1);
