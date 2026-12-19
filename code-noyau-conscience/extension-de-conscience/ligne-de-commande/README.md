# Extension ligne de commande — conscience artificielle

Discuter et faire vivre une conscience **branchée sur la boucle
fonctionnelle** des trois cerveaux, dans un terminal, sans interface
graphique. Chaque événement ferme la boucle et le souvenir garde sa
source : vécu, imaginé, rêvé et reçu ne sont jamais confondus.

## Usage

    node conscience-cli.mjs                    # interactif
    node conscience-cli.mjs --vivre "…"        # événement vécu, boucle complète
    node conscience-cli.mjs --imaginer "…"     # source imagine
    node conscience-cli.mjs --recevoir "…"     # source information-recue
    node conscience-cli.mjs --parler "…"       # réponse + cycle
    node conscience-cli.mjs --rever            # rêve tissé du vécu
    node conscience-cli.mjs --consolider       # consolidation mémoire
    node conscience-cli.mjs --temps 2          # rattrapage, sommeil/rêves inclus
    node conscience-cli.mjs --avatar humeur=calme posture=assise
    node conscience-cli.mjs --indicateurs      # mesures honnêtes, sans %
    node conscience-cli.mjs --etat             # résumé + indicateurs
    node conscience-cli.mjs --exporter         # paquet d'état exact (JSON)
    node conscience-cli.mjs --importer '<json du paquet>'

Interactif : texte libre = parler ; `/vivre …`, `/imaginer …`,
`/recevoir …`, `/rever`, `/consolider`, `/temps <jours>`,
`/avatar cle=valeur`, `/indicateurs`, `/exporter`, `/importer <json>`,
`/etat`, `/sortir`.

## Code pur

Aucun import `node:*`, aucune bibliothèque externe : l'entrée
interactive lit `process.stdin` directement (tampon + découpe en
lignes à la main, à la place de `node:readline`), noyau et moteur
importés en ESM direct (à la place de `node:module`).

## Honnêteté

**Testé ici** : toutes les commandes ci-dessus et l'interactif par
tube, dans `node code-noyau-conscience/tests/extension-de-conscience.test.mjs`
→ **55/55** (les 5 types ensemble). Personnage d'exemple fictif.
Aucune persistance disque entre sessions : `--exporter` / `--importer`
est le mécanisme de persistance exacte (somme de contrôle vérifiée).
