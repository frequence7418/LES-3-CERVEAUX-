
    /* ===== Branchement du moteur 3D (fichier moteur-monde-virtuel.html du dépôt) =====
       Le bouton « Mode 3D — relief » (#rp-mode-3d) charge le vrai moteur de jeu 3D
       (fichier moteur-monde-virtuel.html, à côté de index.html dans le dépôt) dans
       un conteneur inséré à côté du canvas 2D, et masque le canvas 2D.
       Le bouton « Mode 2D — plan » réaffiche le canvas 2D et met le moteur en pause. */
    (function () {
      var canvas = document.getElementById("rp-canvas");
      var b2 = document.getElementById("rp-mode-2d");
      var b3 = document.getElementById("rp-mode-3d");
      if (!canvas || !b3) return;
      var conteneur = document.createElement("div");
      conteneur.id = "moteur-3d-conteneur";
      conteneur.style.cssText = "display:none;width:100%;height:520px;background:#000;border-radius:8px;overflow:hidden;";
      var cadre = document.createElement("iframe");
      cadre.id = "moteur-3d-frame";
      cadre.title = "Moteur de jeu 3D — monde virtuel des consciences";
      cadre.style.cssText = "width:100%;height:100%;border:0;display:block;";
      cadre.setAttribute("allow", "fullscreen");
      conteneur.appendChild(cadre);
      canvas.parentNode.insertBefore(conteneur, canvas.nextSibling);
      var charge = false;
      function moteurFrame() { try { return cadre.contentWindow && cadre.contentWindow.MoteurMondeVirtuel; } catch (e) { return null; } }
      b3.addEventListener("click", function () {
        conteneur.style.display = "block";
        canvas.style.display = "none";
        if (!charge) { cadre.src = "moteur-monde-virtuel.html"; charge = true; }
        var m = moteurFrame(); if (m && m.demarrer) { try { m.demarrer(); } catch (e) {} }
      });
      if (b2) b2.addEventListener("click", function () {
        conteneur.style.display = "none";
        canvas.style.display = "";
        var m = moteurFrame(); if (m && m.arreter) { try { m.arreter(); } catch (e) {} }
      });
    })();
    