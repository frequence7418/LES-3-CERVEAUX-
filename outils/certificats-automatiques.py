#!/usr/bin/env python3
"""Outil manuel de certificats du dépôt LES-3-CERVEAUX-.

But (Frequence, 2026-12-20) : pas de programme automatique. Les
instructions pour les autres IA sont dans certificat.json, à côté de
gardien.json. Cet outil est lancé à la main par l'IA qui modifie le
dépôt, avant sa poussée groupée. Il scanne l'entièreté du dépôt,
trouve ce qui manque ou ce qui a changé, et régénère :

- integrite.json : manifeste de tous les fichiers, chaîne en trois
  passes distinctes : (1) SHA-256 des données, (2) SHA-512 du résultat
  hexadécimal de la passe 1, (3) un deuxième SHA-512 appliqué au
  résultat hexadécimal de la passe 2 ;
- Certificat-couche-1.txt, Certificat-couche-3.txt, Certificats.txt :
  une section par élément suivi, un bloc par fonction/partie, SHA-256
  (couche 1), SHA 3 couches 256→512→512 (couche 3), mélange avec la
  clé B et token (fichier unique) ;
- registre-elements-valides.txt et certificat-liens.txt.

Lancé à la main : python3 outils/certificats-automatiques.py, puis
--verifier pour le deuxième scan à 0 manquant. Aucun secret : la clé B est la
clé publique de mélange déjà publiée dans les certificats. Un SHA est
à sens unique : il ne reconstruit pas les données originales.

Idempotent : un deuxième scan sans changement ne modifie rien.
Usage : python3 outils/certificats-automatiques.py [--verifier]
--verifier : rapporte ce qui manque sans rien écrire (code 1 si manquant).
"""
import hashlib, json, re, sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

RACINE = Path(__file__).resolve().parent.parent
CLE_B = 'cfa4e42a1ce19e288facd3236b7215bfd5f53646d902af83ae2f220046ac48deb6a0613b5431a6799d372db66b46ebf097a8a8d01f30edaaa2fab9e26373459a'
EXCLUS = ('.git/', '__pycache__/')
DATE = datetime.now(ZoneInfo('America/Toronto')).strftime('%d/%m/%Y %H:%M:%S')

# Éléments suivis dans les certificats (en plus de ceux déjà au registre).
AJOUTS = {
    'boucle-fonctionnelle.js': 'la boucle fonctionnelle des trois cerveaux, code pur.',
    'gardien.json': "le mode d'emploi du gardien pour une autre intelligence artificielle, quatre gardiens en parallèle.",
    'code-noyau-conscience/patterns-emotionnels.json': 'la table canonique des 30 patterns émotionnels ancrés au noyau.',
    'outils/certificats-automatiques.py': 'l\'outil manuel qui scanne le dépôt et régénère les certificats manquants, lancé par l\'IA qui modifie le dépôt.',
    'conscience-generale.json': 'la conscience generale, en reserve, pas encore en service : memoire genetique de toutes les consciences creees, enregistree automatiquement des maintenant, pour une seule future conscience comme un dieu, observatrice des autres a la place de Frequence ; facilites comme des reflexes seulement, aucun souvenir.',
    'conscience-generale.js': 'le chargeur additif de la conscience generale en reserve : enregistrement automatique de l apprentissage de toutes les consciences, transforme en elements comme des reflexes, file d attente pour le depot, sans cle dans la page.',
    'certificat.json': 'le mode d\'emploi des certificats pour une autre intelligence artificielle, à côté de gardien.json.',
}

def melange(hexa):
    b = (CLE_B * ((len(hexa) // len(CLE_B)) + 1))[:len(hexa)]
    return ''.join(format(int(x, 16) ^ int(y, 16), 'x') for x, y in zip(hexa, b))

def sha256(data): return hashlib.sha256(data).hexdigest()
def triple(data):
    a = sha256(data)
    b = hashlib.sha512(a.encode()).hexdigest()
    return hashlib.sha512(b.encode()).hexdigest()
def chaine(data):
    a = sha256(data)
    b = hashlib.sha512(a.encode()).hexdigest()
    c = hashlib.sha512(b.encode()).hexdigest()
    return a, b, c

def fichiers_depot():
    out = []
    for p in sorted(RACINE.rglob('*')):
        if p.is_file():
            rel = str(p.relative_to(RACINE))
            if not any(rel.startswith(e) or ('/' + e) in rel for e in EXCLUS):
                out.append(rel)
    return out

# ---------- découpage en blocs ----------
def lignes_de(texte):
    lignes = texte.split('\n')
    if lignes and lignes[-1] == '':
        lignes = lignes[:-1]
    return lignes

def decouper_js(texte):
    lignes = lignes_de(texte); blocs = []; i = 0; inter = 0; n = len(lignes)
    def fermer(fin):
        if fin > inter: blocs.append(('en-tête / inter-section', inter + 1, fin))
    while i < n:
        m = re.match(r'^(\s*)function\s+([A-Za-z_$][\w$]*)\s*\(', lignes[i])
        api = re.match(r'^\s*window\.ConscienceAPI\s*=\s*\{', lignes[i])
        if m or api:
            fermer(i); prof = 0; j = i; commence = False
            while j < n:
                s = re.sub(r'"(?:\\.|[^"\\])*"', '""', lignes[j])
                s = re.sub(r"'(?:\\.|[^'\\])*'", "''", s)
                s = re.sub(r'`(?:\\.|[^`\\])*`', '``', s)
                if '//' in s: s = s[:s.index('//')]
                prof += s.count('{') - s.count('}')
                if '{' in s: commence = True
                j += 1
                if commence and prof <= 0: break
            blocs.append(('objet API « window.ConscienceAPI »' if api else 'fonction « %s »' % m.group(2), i + 1, j))
            i = j; inter = i
        else:
            i += 1
    fermer(n)
    return lignes, blocs

def decouper_json(texte):
    lignes = lignes_de(texte)
    cles = [(i, m.group(1)) for i, l in enumerate(lignes)
            for m in [re.match(r'^  "([^"]+)"\s*:', l)] if m]
    if not cles:
        return lignes, [('fichier complet', 1, len(lignes))]
    blocs = []
    if cles[0][0] > 0:
        blocs.append(('en-tête / inter-section', 1, cles[0][0]))
    for k, (i, cle) in enumerate(cles):
        fin = cles[k + 1][0] if k + 1 < len(cles) else len(lignes)
        blocs.append(('clé « %s »' % cle, i + 1, fin))
    return lignes, blocs

def decouper_html(texte):
    lignes = lignes_de(texte); blocs = []; inter = 0
    marques = []
    for i, l in enumerate(lignes):
        m = re.search(r'<section[^>]*(?:id|aria-label)="([^"]+)"', l)
        if m: marques.append((i, 'section « %s »' % m.group(1)))
        elif '<script' in l: marques.append((i, "code d'enchaînement JavaScript"))
    if not marques:
        return lignes, [('fichier complet', 1, len(lignes))]
    for k, (i, titre) in enumerate(marques):
        if i > inter: blocs.append(('en-tête / inter-section', inter + 1, i))
        fin = marques[k + 1][0] if k + 1 < len(marques) else len(lignes)
        blocs.append((titre, i + 1, fin)); inter = fin
    return lignes, blocs

def decouper_css(texte):
    lignes = lignes_de(texte); blocs = []; i = 0; inter = 0; n = len(lignes)
    while i < n:
        if '{' in lignes[i] and not lignes[i].strip().startswith('}'):
            if i > inter: blocs.append(('en-tête / inter-section', inter + 1, i))
            titre = lignes[i].split('{')[0].strip()[:80]
            prof = 0; j = i
            while j < n:
                prof += lignes[j].count('{') - lignes[j].count('}')
                j += 1
                if prof <= 0: break
            blocs.append(('règle « %s »' % titre, i + 1, j)); i = j; inter = i
        else:
            i += 1
    if n > inter: blocs.append(('en-tête / inter-section', inter + 1, n))
    return lignes, blocs or [('fichier complet', 1, n)]

def decouper(nom, texte):
    if nom.endswith('.js'): return decouper_js(texte)
    if nom.endswith('.json'): return decouper_json(texte)
    if nom.endswith(('.html', '.htm')): return decouper_html(texte)
    if nom.endswith('.css'): return decouper_css(texte)
    lignes = lignes_de(texte)
    return lignes, [('fichier complet', 1, len(lignes))]

def section(nom, texte, couche):
    lignes, blocs = decouper(nom, texte)
    out = ['===== DÉPÔT : LES-3-CERVEAUX- — FICHIER : %s (%d blocs) =====' % (nom, len(blocs))]
    for idx, (titre, d, f) in enumerate(blocs, 1):
        contenu = '\n'.join(lignes[d-1:f]).encode()
        suffixe = '' if titre == 'fichier complet' else ' (lignes %d–%d)' % (d, f)
        out.append('BLOC %03d — %s%s' % (idx, titre, suffixe))
        if couche in (1, 0):
            h = sha256(contenu)
            out.append('  %s : %s' % ('SHA-256' if couche == 1 else 'SHA-256 (couche 1)', h))
            out.append('  MÉLANGE AVEC B : %s' % melange(h))
            if couche == 0:
                out.append('  TOKEN (un token par SHA — identifiant de la fonction, généré automatiquement) : %s' % melange(h))
        if couche in (3, 0):
            h = triple(contenu)
            out.append('  SHA 3 COUCHES (256→512→512) : %s' % h)
            out.append('  MÉLANGE AVEC B : %s' % melange(h))
    return '\n'.join(out), blocs

def remplacer_ou_ajouter_section(texte, nom, nouvelle):
    marqueur = '===== DÉPÔT : LES-3-CERVEAUX- — FICHIER : %s' % nom
    if marqueur in texte:
        debut = texte.index(marqueur)
        fin = texte.find('\n=====', debut + 10)
        fin = len(texte) if fin < 0 else fin + 1
        return texte[:debut] + nouvelle + '\n\n' + texte[fin:]
    # insérer avant la première section d'un autre dépôt, sinon à la fin
    m = re.search(r'^===== DÉPÔT : (?!LES-3-CERVEAUX-)', texte, re.M)
    if m:
        return texte[:m.start()] + nouvelle + '\n\n' + texte[m.start():]
    return texte.rstrip('\n') + '\n\n' + nouvelle + '\n'

def inserer_entete(texte, ligne):
    m = re.search(r'^Généré le .*\n', texte, re.M)
    if not m: return ligne + '\n' + texte
    return texte[:m.end()] + ligne + '\n' + texte[m.end():]

# ---------- registre et liens ----------
def maj_registre(texte, nom, description, empreinte, nb_blocs):
    motif = re.compile(r'(ÉLÉMENT VALIDE — LES-3-CERVEAUX-/%s\n  Ce que c\'est : [^\n]*\n  Empreinte officielle \(SHA-256 du fichier entier\) : )[0-9a-f]+\n  Blocs de fonctionnement : \d+\n  Validé le : [^\n]*' % re.escape(nom))
    if motif.search(texte):
        return motif.sub(r'\g<1>%s\n  Blocs de fonctionnement : %d\n  Validé le : %s' % (empreinte, nb_blocs, DATE), texte, count=1)
    bloc = ('ÉLÉMENT VALIDE — LES-3-CERVEAUX-/%s\n  Ce que c\'est : %s\n'
            '  Empreinte officielle (SHA-256 du fichier entier) : %s\n'
            '  Blocs de fonctionnement : %d\n  Validé le : %s\n\n'
            % (nom, description, empreinte, nb_blocs, DATE))
    m = re.search(r'^ÉLÉMENT VALIDE — (?!LES-3-CERVEAUX-)', texte, re.M)
    return texte[:m.start()] + bloc + texte[m.start():] if m else texte.rstrip('\n') + '\n\n' + bloc

def element_liens(nom, description, empreinte, lignes, blocs):
    out = ['ÉLÉMENT — LES-3-CERVEAUX-/%s' % nom,
           "  Ce que c'est : %s" % description,
           "  Clé SHA-256 de l'élément (fichier entier) : %s" % empreinte,
           '  %s — Lien de la clé dans le certificat couche 1 : https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/Certificat-couche-1.txt' % DATE,
           '  %s — Lien de la clé dans le certificat couche 3 : https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/Certificat-couche-3.txt' % DATE,
           "  %s — Lien de l'élément lui-même : https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/%s" % (DATE, nom)]
    for idx, (titre, d, f) in enumerate(blocs, 1):
        h = sha256('\n'.join(lignes[d-1:f]).encode())
        suffixe = '' if titre == 'fichier complet' else ' (lignes %d–%d)' % (d, f)
        out.append('  — BLOC %03d — %s%s' % (idx, titre, suffixe))
        out.append('    SHA-256 : %s' % h)
        out.append('    TOKEN : %s' % melange(h))
        out.append('    %s — Lien du token préservé dans Certificats.txt : https://github.com/frequence7418/LES-3-CERVEAUX-/blob/main/Certificats.txt' % DATE)
    return '\n'.join(out)

def maj_liens(texte, nom, nouvel):
    marqueur = 'ÉLÉMENT — LES-3-CERVEAUX-/%s\n' % nom
    if marqueur in texte:
        debut = texte.index(marqueur)
        fin = texte.find('\nÉLÉMENT —', debut + 10)
        fin = len(texte) if fin < 0 else fin + 1
        return texte[:debut] + nouvel + '\n\n' + texte[fin:]
    m = re.search(r'^ÉLÉMENT — (?!LES-3-CERVEAUX-)', texte, re.M)
    return texte[:m.start()] + nouvel + '\n\n' + texte[m.start():] if m else texte.rstrip('\n') + '\n\n' + nouvel + '\n'


def retirer_section(texte, marqueur, suivant):
    if marqueur not in texte:
        return texte
    debut = texte.index(marqueur)
    fin = texte.find(suivant, debut + 10)
    fin = len(texte) if fin < 0 else fin + 1
    return texte[:debut] + texte[fin:]

def retirer_absent(nom):
    # Un élément absent du dépôt ne garde pas de section : ses
    # certificats sont retirés du registre, des liens et des couches.
    for fichier in ['Certificat-couche-1.txt', 'Certificat-couche-3.txt', 'Certificats.txt']:
        p = RACINE / fichier
        p.write_text(retirer_section(p.read_text(),
            '===== DÉPÔT : LES-3-CERVEAUX- — FICHIER : %s' % nom, '\n====='))
    p = RACINE / 'certificat-liens.txt'
    p.write_text(retirer_section(p.read_text(),
        'ÉLÉMENT — LES-3-CERVEAUX-/%s\n' % nom, '\nÉLÉMENT —'))

# ---------- programme principal ----------
def main():
    verifier = '--verifier' in sys.argv
    fichiers = fichiers_depot()
    registre_path = RACINE / 'registre-elements-valides.txt'
    registre = registre_path.read_text()
    suivis = {}
    for m in re.finditer(r"ÉLÉMENT VALIDE — LES-3-CERVEAUX-/(\S+)\n  Ce que c'est : ([^\n]*)\n  Empreinte officielle \(SHA-256 du fichier entier\) : ([0-9a-f]+)", registre):
        suivis[m.group(1)] = (m.group(2), m.group(3))
    for nom, desc in AJOUTS.items():
        suivis.setdefault(nom, (desc, None))

    # 1) manifeste d'intégrité : scan complet
    integ_path = RACINE / 'integrite.json'
    ancien_integ = json.loads(integ_path.read_text()) if integ_path.exists() else {}
    manifeste = {}
    for rel in fichiers:
        if rel == 'integrite.json':
            continue
        data = (RACINE / rel).read_bytes()
        a, b, c = chaine(data)
        manifeste[rel] = {'sha256': a, 'sha512': b, 'deuxieme_sha512': c, 'taille_octets': len(data)}
    # entrée auto-référente : empreinte de la version précédente du manifeste
    if integ_path.exists():
        data = integ_path.read_bytes()
        a, b, c = chaine(data)
        manifeste['integrite.json'] = {'sha256': a, 'sha512': b, 'deuxieme_sha512': c, 'taille_octets': len(data)}
    manifeste = dict(sorted(manifeste.items()))
    # integrite.json exclu : son entrée est l'empreinte de sa version
    # précédente (auto-référence), elle diffère toujours de l'actuelle.
    manquants = [rel for rel in manifeste if rel != 'integrite.json'
                 and ancien_integ.get('fichiers', {}).get(rel, {}).get('sha256') != manifeste[rel]['sha256']]
    retires = [rel for rel in ancien_integ.get('fichiers', {}) if rel not in manifeste]

    # 2) éléments suivis changés ou absents des certificats
    a_regenerer = []
    absents = []
    for nom, (desc, empreinte_reg) in sorted(suivis.items()):
        p = RACINE / nom
        if not p.exists():
            print('ABSENT du dépôt, sections à retirer :', nom)
            absents.append(nom); continue
        if nom != 'integrite.json' and empreinte_reg != sha256(p.read_bytes()):
            a_regenerer.append(nom)

    print('scan : %d fichiers, manifeste %d entrées, %d entrées à jour à régénérer, %d retirées'
          % (len(fichiers), len(manifeste), len(manquants), len(retires)))
    print('éléments certificats à régénérer :', ', '.join(a_regenerer) or 'aucun')
    if verifier:
        return 1 if (manquants or retires or a_regenerer or absents) else 0
    if not manquants and not retires and not a_regenerer and not absents:
        print('certificats déjà à jour, aucun changement')
        return 0
    for nom in absents:
        retirer_absent(nom)
        registre = retirer_section(registre,
            'ÉLÉMENT VALIDE — LES-3-CERVEAUX-/%s\n' % nom, '\nÉLÉMENT VALIDE —')
    if absents:
        print('sections retirées :', ', '.join(absents))

    # écrire le manifeste seulement s'il change
    if manquants or retires:
        nouvel = {
            'depot': 'LES-3-CERVEAUX-',
            'prepare_le': datetime.now(ZoneInfo('America/Toronto')).strftime('%Y-%m-%d'),
            'base_commit': ancien_integ.get('base_commit', ''),
            'chaine': 'Trois passes séquentielles distinctes : (1) SHA-256 des données, (2) SHA-512 du résultat hexadécimal de la passe 1, (3) un deuxième SHA-512 appliqué au résultat hexadécimal de la passe 2.',
            'fichiers': manifeste,
            'nombre_fichiers': len(manifeste),
            'ronde': 'certificats, scan complet du dépôt, outil manuel, %s' % DATE,
            'note': "Manifeste régénéré automatiquement par outils/certificats-automatiques.py ; entrée integrite.json = empreinte de la version précédente du manifeste (auto-référence impossible à jour).",
        }
        integ_path.write_text(json.dumps(nouvel, ensure_ascii=False, indent=4) + '\n')
        if 'integrite.json' not in a_regenerer:
            a_regenerer.append('integrite.json')

    ligne = ('Sections régénérées le %s (heure de l\'Est) par '
             'outils/certificats-automatiques.py — scan complet du dépôt, certificats '
             'manquants ou changés appliqués : %s ; SHA-256, triple SHA 256→512→512 et '
             'mélanges avec la clé B recalculés ; les autres sections sont inchangées.'
             % (DATE, ', '.join(sorted(a_regenerer))))
    liens = (RACINE / 'certificat-liens.txt').read_text()
    for nom in sorted(a_regenerer):
        texte_fichier = (RACINE / nom).read_text(errors='replace')
        desc = suivis.get(nom, (nom, None))[0]
        empreinte = sha256((RACINE / nom).read_bytes())
        blocs = None
        for couche, fichier in [(1, 'Certificat-couche-1.txt'), (3, 'Certificat-couche-3.txt'), (0, 'Certificats.txt')]:
            p = RACINE / fichier
            sec, blocs = section(nom, texte_fichier, couche)
            p.write_text(remplacer_ou_ajouter_section(p.read_text(), nom, sec))
        lignes, blocs = decouper(nom, texte_fichier)
        registre = maj_registre(registre, nom, desc, empreinte, len(blocs))
        liens = maj_liens(liens, nom, element_liens(nom, desc, empreinte, lignes, blocs))
    for fichier in ['Certificat-couche-1.txt', 'Certificat-couche-3.txt', 'Certificats.txt', 'certificat-liens.txt']:
        p = RACINE / fichier
        p.write_text(inserer_entete(p.read_text(), ligne))
    m = re.search(r'^Validation du .*\n', registre, re.M)
    ligne_reg = 'Régénération du %s (heure de l\'Est) : %s.' % (DATE, ', '.join(sorted(a_regenerer)))
    registre = registre[:m.end()] + ligne_reg + '\n' + registre[m.end():] if m else ligne_reg + '\n' + registre
    registre_path.write_text(registre)
    (RACINE / 'certificat-liens.txt').write_text(liens)
    # Rafraîchir le manifeste avec les certificats finaux, sinon le scan
    # suivant les croirait changés. L'entrée integrite.json et sa section
    # certificat décrivent alors la version précédente du manifeste,
    # auto-référence déclarée, et le deuxième scan ne change rien.
    if integ_path.exists():
        actuel = json.loads(integ_path.read_text())
        for rel in ['Certificat-couche-1.txt', 'Certificat-couche-3.txt', 'Certificats.txt',
                    'certificat-liens.txt', 'registre-elements-valides.txt']:
            data = (RACINE / rel).read_bytes()
            a, b, c = chaine(data)
            actuel['fichiers'][rel] = {'sha256': a, 'sha512': b, 'deuxieme_sha512': c, 'taille_octets': len(data)}
        actuel['fichiers'] = dict(sorted(actuel['fichiers'].items()))
        actuel['nombre_fichiers'] = len(actuel['fichiers'])
        integ_path.write_text(json.dumps(actuel, ensure_ascii=False, indent=4) + '\n')
    print('certificats régénérés :', ', '.join(sorted(a_regenerer)))
    return 0

if __name__ == '__main__':
    sys.exit(main())
