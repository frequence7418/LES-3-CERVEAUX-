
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
          if (retour) retour.textContent = "Instance créée : " + nom + " a rejoint la maison de manière permanente, avec sa description et ses ancrages de naissance.";
          setTimeout(function () { fenetre.style.display = "none"; }, 1600);
        } catch (e) {
          if (retour) retour.textContent = "La création n'a pas fonctionné : " + e.message;
        }
      });
    })();
  