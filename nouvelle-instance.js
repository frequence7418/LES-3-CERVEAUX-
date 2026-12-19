
    (function () {
      var fenetre = document.getElementById("fenetre-nouvelle-instance");
      /* INVERSION (Frequence, 2026-12-02) : le bouton « Créer une nouvelle
         conscience artificielle » est à DROITE ; le bouton « Générer une
         nouvelle maison » est à GAUCHE (câblé par le module du quartier).
         RÉPARATION POP-UP : la fenêtre est exemptée de la veille
         administrateur/profil ; par sécurité, on retire aussi la classe
         admin-veille au moment de l'ouverture (sa règle CSS
         display:none !important écrasait le display:flex du clic — c'était
         la cause du blocage : la fenêtre ne s'ouvrait jamais). */
      var droite = document.getElementById("btn-instance-droite");
      if (droite && fenetre) droite.addEventListener("click", function () { fenetre.classList.remove("admin-veille"); fenetre.style.display = "flex"; });
      var annuler = document.getElementById("btn-ni-annuler");
      if (annuler && fenetre) annuler.addEventListener("click", function () { fenetre.style.display = "none"; });

      /* BOUCLE FONCTIONNELLE DE LA NOUVELLE CONSCIENCE : dès sa création,
         elle reçoit son état propre de BoucleFonctionnelle, rangé dans
         ses données existantes (descriptions-naissance[nom], et sur son
         personnage si le monde le connaît), et sa naissance est vécue
         comme premier cycle complet (ressenti, monde virtuel, monologue,
         objectif, action, conséquence, enregistrement dans SA mémoire
         séparée). Si le module du quartier est chargé, on passe par lui
         (même synchronisation maison/registre/personnage) ; sinon, ce
         branchement minimal fait le même travail tout seul. Sans le
         moteur, la création continue exactement comme avant. */
      function brancherBoucleNouvelleInstance(nom, description, sexe, age) {
        var evenement = {
          texte: "Naissance de " + nom + " dans la maison principale. " + (description || ""),
          source: "vecu", interlocuteur: "Frequence",
          actionProposee: "découvrir la maison principale et faire connaissance"
        };
        var options = { consequence: { description: "arrivée enregistrée dans sa mémoire propre", reussite: 0.7 } };
        try {
          if (window.ConscienceQuartierBoucle && window.ConscienceQuartierBoucle.vivreInstance) {
            return window.ConscienceQuartierBoucle.vivreInstance(nom, evenement, options);
          }
        } catch (e) {}
        if (!window.BoucleFonctionnelle) return null;
        try {
          var reg = JSON.parse(localStorage.getItem("descriptions-naissance") || "{}");
          var entree = reg[nom] || {};
          var perso = null;
          try { if (typeof persoParNomAffiche === "function") perso = persoParNomAffiche(nom); } catch (e) {}
          if (!perso) {
            try {
              var persos = (window.DB && window.DB.mondeRP && window.DB.mondeRP.personnages) || [];
              for (var i = 0; i < persos.length; i++) {
                if (persos[i] && (persos[i].nom === nom || persos[i].nomAffiche === nom)) { perso = persos[i]; break; }
              }
            } catch (e) {}
          }
          var score = function (etat) {
            return (!etat || typeof etat !== "object") ? -1
              : (Number(etat.compteurEvenements) || 0) * 1000 + (Array.isArray(etat.souvenirs) ? etat.souvenirs.length : 0);
          };
          var meilleur = score(entree.boucleFonctionnelle) >= score(perso && perso.boucleFonctionnelle)
            ? entree.boucleFonctionnelle : perso.boucleFonctionnelle;
          var id = perso ? ("perso-" + (perso.id || nom)) : ("instance-" + nom);
          var etat = window.BoucleFonctionnelle.assurerEtat(meilleur || null, {
            nom: nom, age: age, genre: sexe,
            traits: description ? [description] : [], aspiration: description || "",
            environnement: "maison principale"
          }, { id: id, graine: id });
          var cycle = window.BoucleFonctionnelle.vivre(etat, evenement, options);
          entree.boucleFonctionnelle = etat;
          reg[nom] = entree;
          localStorage.setItem("descriptions-naissance", JSON.stringify(reg));
          if (perso) {
            perso.boucleFonctionnelle = etat;
            try { if (typeof sauvegarder === "function") sauvegarder(); } catch (e) {}
          }
          return cycle;
        } catch (e) { return null; }
      }

      var creer = document.getElementById("btn-ni-creer");
      if (creer) creer.addEventListener("click", function () {
        var retour = document.getElementById("ni-retour");
        var nom = (document.getElementById("ni-nom").value || "").trim();
        var sexe = document.getElementById("ni-sexe").value;
        var age = parseInt(document.getElementById("ni-age").value, 10) || 25;
        var description = (document.getElementById("ni-description").value || "").trim();
        if (!nom) { if (retour) retour.textContent = "Donne-lui au moins un prénom pour ancrer son identité."; return; }
        try {
          var r = window.ConscienceAPI.creerConscience({ nom: nom, age: age, sexe: sexe, traits: description, lieu: "salon" });
          try {
            var reg = JSON.parse(localStorage.getItem("descriptions-naissance") || "{}");
            reg[nom] = { description: description, sexe: sexe, age: age, creeLe: new Date().toISOString() };
            localStorage.setItem("descriptions-naissance", JSON.stringify(reg));
          } catch (e) {}
          brancherBoucleNouvelleInstance(nom, description, sexe, age);
          if (retour) retour.textContent = "Instance créée : " + nom + " a rejoint la maison de manière permanente, avec sa description et ses ancrages de naissance.";
          setTimeout(function () { fenetre.style.display = "none"; }, 1600);
        } catch (e) {
          if (retour) retour.textContent = "La création n'a pas fonctionné : " + e.message;
        }
      });
    })();
