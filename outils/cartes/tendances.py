#!/usr/bin/env python3
"""Les tendances de prix de la page Cartes, onglet Conseil.

    python3 outils/cartes/tendances.py relever    # prend les relevés du 24 qui manquent
    python3 outils/cartes/tendances.py frais      # pareil, plus les prix d'hier et leurs points de comparaison
    python3 outils/cartes/tendances.py calculer   # écrit donnees/tendances*.json, si le contrôle passe

L'action GitHub « Tendances des cartes » (.github/workflows/tendances.yml) les
enchaîne chaque mois, ou quand on la lance à la main.

Le dossier releves/ garde les relevés d'une fois sur l'autre. IL NE FAUT PAS LE
VIDER : TCGCSV demande de ne jamais retélécharger une archive déjà prise.

Source : https://tcgcsv.com, qui archive chaque jour les prix de TCGplayer
(marché américain, en dollars) depuis le 8 février 2024, et ceux des cartes
japonaises depuis janvier 2025. Merci à lui. Avant ces dates, rien de fiable :
le dépôt tcgdex/price-history (nov. 2022 à sept. 2024) a été essayé ; pour les
mêmes cartes au même moment, il est de 8 à 84 % au-dessus. On ne les coud pas.

Il n'existe pas de prix par LANGUE pour les cartes occidentales : une carte
française et une carte anglaise ont la même fiche. La seule mesure purement
française est celle des ventes eBay France (fr_ebay, plus bas), arrêtée en
juin 2025.

LA MÉTHODE. Une série vaut la somme de ses cartes, une de chaque. D'une date à
l'autre, on ne compare que les cartes qui ont un prix aux DEUX dates, dans la
même finition (jamais une première édition contre une illimitée). Une carte
dont l'évolution s'écarte plus de six fois de celle de sa série est écartée :
c'est une erreur de relevé. Pour les palmarès, le prix doit en plus être
confirmé par le relevé voisin.

LES BONS ACHATS. Cinq signes, lus sur les treize derniers relevés (voir
signes_de). Ils ne viennent pas d'une intuition : ce sont ceux qui, dans les
relevés passés, précédaient une hausse plus forte que celle du marché. Chaque
mois, preuve() refait la mesure sans tricher : les signes se lisent un mois
donné, l'achat se compte au relevé SUIVANT, puis on regarde six et douze mois
plus loin. Essayés et écartés : acheter après une forte baisse (moins bien que
le marché), acheter ce qui vient de doubler (bien pire), préférer les cartes
sous 150 dollars (vrai à l'international, faux au Japon).
"""
import calendar, collections, datetime, json, lzma, math, os, re, shutil, statistics as st, subprocess, sys, tempfile, time, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', '..', 'donnees')
RELEVES = os.path.join(ICI, 'releves')
UA = {'User-Agent': 'KanbanTendances/1.0'}
JOUR = 24                       # un relevé par mois, le 24
FRAIS = 7                       # jours : à la main, on ne reprend pas les prix plus souvent
INT, JA = '3', '85'
# La finition qui représente une carte : la plus courante d'abord.
FINITIONS = ['Unlimited Holofoil', 'Unlimited', 'Holofoil', 'Normal', 'Reverse Holofoil', '1st Edition Holofoil', '1st Edition']
PERIODES = [('m1', 1), ('m3', 3), ('a1', 12), ('a2', 24)]

# ── Les séries ────────────────────────────────────────────────────────────
# Groupe TCGplayer → extension de l'appli, quand le nom ne suffit pas.
GROUPES = {'604': 'base1', '1375': 'ecard1', '1399': 'hgss2', '1403': 'hgss3', '1381': 'hgss4', '1387': 'xy1', '1863': 'sm1',
           '2585': 'swsh1', '3064': 'pgo', '22873': 'sv1', '23237': 'sv3pt5'}
GROUPES_CARTES = {'1418': 'basep', '22872': 'svp', '24451': 'mep', '1451': 'xyp', '1861': 'smp', '2545': 'swshp', '1407': 'bwp', '1423': 'np'}  # des promos : suivies à la carte, pas en série
EPOQUES_CARTES = {'basep': 'wizard', 'np': 'ex', 'bwp': 'bw', 'xyp': 'xy', 'smp': 'sm', 'swshp': 'swsh', 'svp': 'sv', 'mep': 'me'}
GROUPES_JA = {'23721': 'PMCG1', '23722': 'PMCG2', '23723': 'PMCG3', '23724': 'PMCG4', '23725': 'PMCG5', '23726': 'PMCG6', '23727': 'neo1',
              '23728': 'neo2', '23720': 'neo3', '23729': 'neo4', '24180': 'VS1', '23730': 'E1', '23731': 'E2', '23732': 'E3', '24129': 'ADV1',
              '24139': 'ADV2', '24128': 'ADV3', '24124': 'ADV4', '24119': 'ADV5', '24117': 'PCG1', '24114': 'PCG2', '24135': 'PCG3',
              '24103': 'PCG4', '24101': 'PCG5', '24085': 'PCG6', '24099': 'PCG8', '24090': 'PCG9'}
NOMS_JA = {'PMCG1': 'Set de base', 'PMCG2': 'Jungle', 'PMCG3': 'Fossile', 'PMCG4': 'Team Rocket', 'PMCG5': "Leaders' Stadium", 'PMCG6': 'Défi des ténèbres',
           'neo1': 'Neo 1', 'neo2': 'Neo 2', 'neo3': 'Neo 3', 'neo4': 'Neo 4', 'VS1': 'Pokémon VS', 'E1': 'e-Carte 1', 'E2': 'e-Carte 2', 'E3': 'e-Carte 3'}
# Le début de chaque époque, à l'international puis au Japon.
EPOQUES = [('wizard', 'Wizard', '1999-01', '1996-01'), ('ex', 'EX', '2003-06', '2003-01'), ('dp', 'Diamant et Perle, Platine, HeartGold', '2007-05', '2006-11'),
           ('bw', 'Noir et Blanc', '2011-04', '2010-12'), ('xy', 'XY', '2013-11', '2013-12'), ('sm', 'Soleil et Lune', '2017-02', '2016-12'),
           ('swsh', 'Épée et Bouclier', '2020-02', '2019-12'), ('sv', 'Écarlate et Violet', '2023-03', '2023-01'), ('me', 'Méga-Évolution', '2025-09', '2025-08')]
# Un vieux numéro japonais n'existe pas toujours : la rareté dit alors que c'est bien une carte (et pas un code à gratter).
RARETES_CARTES = {'Common', 'Uncommon', 'Rare', 'Holo Rare', 'Shining', 'Ultra Rare', 'Super Rare', 'Super Rare Holo', 'Ultra-Rare Uncommon', 'Futuristic Rare', 'RGB Rare'}
APRES = 15                      # jours après la sortie avant de compter une série : les prix de prévente ne veulent rien dire
PAS_UNE_SERIE = re.compile(r'promo|deck|trainer kit|starter|gift|intro pack|battle academy|trick or trade|mcdonald|championship|jumbo|blister|energies|collection 20|miscell|vending|exclusive|sample|prize pack|classic$|first battle|radiant collection|southeast', re.I)


def lire(d, n, defaut=None):
    p = os.path.join(d, n)
    if not os.path.exists(p):
        return defaut
    with open(p, encoding='utf8') as f:
        return json.load(f)


def poser(p, o):
    with open(p + '.tmp', 'w', encoding='utf8') as f:
        json.dump(o, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(p + '.tmp', p)


def poser_lignes(p, o):
    """Un gros dictionnaire, une clé par ligne : d'un mois à l'autre, git ne garde que ce qui change."""
    with open(p + '.tmp', 'w', encoding='utf8') as f:
        f.write('{\n' + ',\n'.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(o[k], ensure_ascii=False, separators=(',', ':')) for k in sorted(o)) + '\n}\n')
    os.replace(p + '.tmp', p)


def releves(d):
    return sorted(f[:10] for f in os.listdir(d) if re.fullmatch(r'\d{4}-\d\d-\d\d\.json\.xz', f))


def releve_lire(d, j):
    with lzma.open(os.path.join(d, j + '.json.xz'), 'rt', encoding='utf8') as f:
        return json.load(f)


def releve_poser(d, j, o):
    p = os.path.join(d, j + '.json.xz')
    with open(p + '.tmp', 'wb') as f:
        f.write(lzma.compress(json.dumps(o, separators=(',', ':')).encode(), preset=6))
    os.replace(p + '.tmp', p)


def prendre(u):
    b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
    time.sleep(0.2)
    return b


# ── RELEVER ───────────────────────────────────────────────────────────────
def dates(jusqua):
    a, m, l = 2024, 3, ['2024-02-08']
    while f'{a}-{m:02d}-{JOUR}' <= jusqua:
        l.append(f'{a}-{m:02d}-{JOUR}')
        a, m = (a + 1, 1) if m == 12 else (a, m + 1)
    return l


def mois_avant(j, n):
    """Le même jour, n mois plus tôt ; le 31 devient le 30, ou le 28."""
    a, m = int(j[:4]), int(j[5:7]) - n
    while m < 1:
        a, m = a - 1, m + 12
    return f'{a}-{m:02d}-{min(int(j[8:]), calendar.monthrange(a, m)[1]):02d}'


def deballer(a, t):
    """Les prix des deux catégories, dans le dossier t. 7-Zip s'il est là (c'est le cas chez GitHub), sinon py7zr."""
    if shutil.which('7z'):
        subprocess.run(['7z', 'x', '-y', '-o' + t, a, '-ir!*/3/*/prices', '-ir!*/85/*/prices'], check=True, stdout=subprocess.DEVNULL)
    else:
        import py7zr
        with py7zr.SevenZipFile(a) as z:
            z.extract(path=t, targets=[x for x in z.getnames() if re.fullmatch(r'[\d-]+/(3|85)/\d+/prices', x)])


def archive(d, j):
    """Les prix d'un jour, pris une seule fois."""
    if j in releves(d):
        return
    out = {INT: {}, JA: {}}
    with tempfile.TemporaryDirectory() as t:
        a = os.path.join(t, 'a.7z')
        with open(a, 'wb') as f:
            f.write(prendre(f'https://tcgcsv.com/archive/tcgplayer/prices-{j}.ppmd.7z'))
        deballer(a, t)
        for c in out:
            racine = os.path.join(t, j, c)
            for g in sorted(os.listdir(racine)) if os.path.isdir(racine) else []:
                p = os.path.join(racine, g, 'prices')
                if not re.fullmatch(r'\d+', g) or os.path.islink(p) or not os.path.isfile(p):
                    continue
                with open(p, encoding='utf8') as f:
                    for x in json.load(f).get('results') or []:
                        if x.get('marketPrice') is not None:
                            out[c].setdefault(g, {}).setdefault(str(x['productId']), {})[x['subTypeName']] = x['marketPrice']
    if len(out[INT]) < 150:
        raise SystemExit(f'{j} : archive incomplète ({len(out[INT])} séries), rien gardé')
    releve_poser(d, j, out)
    print(j, {c: len(out[c]) for c in out}, flush=True)


def relever(d, frais=False, forcer=False):
    os.makedirs(d, exist_ok=True)
    hier = (datetime.date.today() - datetime.timedelta(days=1)).isoformat()
    for j in dates(hier):
        archive(d, j)
    if frais:
        age = (datetime.date.fromisoformat(hier) - datetime.date.fromisoformat(releves(d)[-1])).days
        if age >= FRAIS or (forcer and age):
            for j in [hier] + [mois_avant(hier, n) for _, n in PERIODES]:
                archive(d, j)
        else:
            print(f'Le dernier relevé a {age} jour(s) : pas de prix plus frais à prendre.')
    dernier = releve_lire(d, releves(d)[-1])
    produits = lire(d, 'produits.json', {})
    for c in (INT, JA):
        groupes = json.loads(prendre(f'https://tcgcsv.com/tcgplayer/{c}/groups'))
        poser(os.path.join(d, f'groups_{c}.json'), groupes)
        # La liste d'une série neuve se complète pendant des semaines : elle se relit jusqu'à quatre mois après la sortie.
        jeunes = {str(g['groupId']) for g in groupes['results'] if g['publishedOn'][:10] >= mois_avant(hier, 4)}
        for g in dernier[c]:
            if f'{c}/{g}' in produits and g not in jeunes:
                continue
            l = []
            for p in json.loads(prendre(f'https://tcgcsv.com/tcgplayer/{c}/{g}/products'))['results']:
                x = {e['name']: e['value'] for e in p.get('extendedData', [])}
                if 'Number' in x or 'Rarity' in x:
                    l.append([p['productId'], p['name'], x.get('Number', ''), x.get('Rarity', '')])
            produits[f'{c}/{g}'] = l
    poser_lignes(os.path.join(d, 'produits.json'), produits)
    for l in ('fr', 'ja'):
        poser(os.path.join(d, f'sets_{l}.json'), json.loads(prendre(f'https://api.tcgdex.net/v2/{l}/sets')))
    # Les noms français des cartes, set par set, une seule fois quand ils sont complets (les sets A1, B2… sont ceux du jeu mobile).
    noms = lire(d, 'noms_fr.json', {})
    for x in lire(d, 'sets_fr.json'):
        if len(noms.get(x['id'], ())) < x['cardCount']['total'] * 0.9 and not re.match(r'(?:[AB]\d|P-)', x['id']):
            noms[x['id']] = {c['localId']: c['name'] for c in json.loads(prendre(f"https://api.tcgdex.net/v2/fr/sets/{x['id']}")).get('cards', [])}
    poser_lignes(os.path.join(d, 'noms_fr.json'), noms)


# ── CALCULER ──────────────────────────────────────────────────────────────
def extensions():
    """Les extensions de l'appli : [identifiant, nom anglais, code]."""
    with open(os.path.join(ICI, '..', '..', 'index.html'), encoding='utf8') as f:
        m = re.search(r'^const CA_EXT=(\[\[.*?\]\]);', f.read(), re.M)
    return json.loads(m.group(1))


def mots(x):
    return ' '.join(w for w in re.sub(r'[^a-z0-9]+', ' ', x.lower()).split() if w not in ('and', 'the', 'ex'))


def cle_set(i):
    """Un code TCGdex, écrit comme l'appli l'écrit (voir poCle dans index.html)."""
    fixe = {'lc': 'base6', 'bog': 'bp', '30th': 'me55', '30th-c': 'me55c', 'swsh10.5': 'pgo', 'sv10.5b': 'zsv10pt5', 'sv10.5w': 'rsv10pt5', 'cel25cc': 'cel25c'}
    i = i.lower()
    return fixe.get(i) or re.sub(r'^((?:sm|swsh)\d+)\.', r'\1', re.sub(r'^(sv|me)0', r'\1', i)).replace('.', 'pt')


def numero(n):
    n = re.sub(r'^0+(?=\d)', '', str(n).split('/')[0].strip())
    return n.upper()


def pct(a, b):
    return round((b / a - 1) * 100) if a and b else None


# ── LES SIGNES D'UN BON ACHAT ─────────────────────────────────────────────
SIGNES = ['monte', 'calme', 'sage', 'vend', 'demande']      # l'ordre des bits du masque, le même dans index.html
MINI = 5                        # dollars : en dessous, les frais de port décident plus que la carte
TRAIT = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
SURNOMS = set("dark light shining rocket team delta species star mega m primal radiant galarian alolan hisuian paldean ex gx v vmax vstar lv x lv.x break prime legend the of lt surge n".split())


def sujet(nom):
    """Le nom qui rassemble les cartes d'un même Pokémon : « Dark Charizard », « Charizard ex » et « Lance's Charizard V » vont ensemble."""
    n = re.sub(r'\(.*?\)|\[.*?\]', ' ', nom.lower().replace('\u2019', "'")).split(' - ')[0]
    return next((w for w in re.split(r"[^a-z\u00e0-\u00ff'.-]+", n) if w and w not in SURNOMS and not w.endswith("'s")), '')


def signes_de(w):
    """Quatre signes sur treize relevés mensuels, le plus récent en dernier : (masque, écart type, 3 mois, 6 mois, 12 mois).
    None si l'historique est trop court ou trop troué pour juger."""
    if len(w) < 13 or not all(w[i] for i in (-1, -4, -7, -13)) or sum(1 for x in w if x) < 10:
        return None
    m3, m6, a1 = w[-1] / w[-4] - 1, w[-1] / w[-7] - 1, w[-1] / w[-13] - 1
    pas = [math.log(b / a) for a, b in zip(w, w[1:]) if a and b]
    fige = sum(1 for a, b in zip(w[-6:], w[-5:]) if a and a == b)
    vol = st.pstdev(pas)
    return (1 * (0.08 < m3 <= 0.40 and 0.04 < m6 <= 0.80) + 2 * (vol <= 0.09) + 4 * (0 < a1 <= 1.5) + 8 * (fige <= 1), vol, m3, m6, a1)


def juger(suites, t):
    """Les cinq signes de chaque carte au relevé n° t. suites : {carte: (sujet, prix par relevé)}."""
    o = {}
    for k, (_, w) in suites.items():
        x = w[t] and w[t] >= MINI and signes_de(w[max(0, t - 12):t + 1])
        if x:
            o[k] = x
    if not o:
        return {}
    marche, par = st.median(x[3] for x in o.values()), collections.defaultdict(list)
    for k, x in o.items():
        par[suites[k][0]].append((x[3], k))
    for s, l in par.items():                      # le cinquième : les AUTRES cartes du même nom montent plus que le marché
        l.sort()
        for i, (_, k) in enumerate(l if s and len(l) >= 6 else []):
            r = l[:i] + l[i + 1:]
            if (r[(len(r) - 1) // 2][0] + r[len(r) // 2][0]) / 2 - marche > 0.03:
                o[k] = (o[k][0] + 16,) + o[k][1:]
    return o


def preuve(suites, n):
    """Ce qu'ont fait ensuite les cartes selon leur nombre de signes. n : le nombre de relevés."""
    o = {}
    vus = {t: juger(suites, t) for t in range(12, n - 7)}
    for nom, h in (('m6', 6), ('a1', 12)):
        g, mieux, mois = collections.defaultdict(list), 0, 0
        for t, l in vus.items():
            if t + 1 + h >= n:
                continue
            ici = collections.defaultdict(list)
            for k, x in l.items():
                w = suites[k][1]
                if w[t + 1] and w[t + 1 + h]:
                    r, nb = w[t + 1 + h] / w[t + 1] - 1, bin(x[0]).count('1')
                    ici['fort' if nb >= 4 else 'moyen' if nb == 3 else 'faible'].append(r)
                    ici['tous'].append(r)
            for x, v in ici.items():
                g[x] += v
            if len(ici['fort']) >= 20:
                mois += 1
                mieux += st.median(ici['fort']) > st.median(ici['tous'])
        if mois >= 4:
            o[nom] = {**{x: [round(st.median(v) * 100), round(100 * sum(r < 0 for r in v) / len(v)), len(v)] for x, v in g.items()}, 'mois': mois, 'mieux': mieux}
    return o


def trait(w):
    """Une suite de prix en un signe par mois, sur une échelle logarithmique ; le point marque un trou."""
    v = [x for x in w if x]
    lo, hi = min(v), max(v)
    e = math.log(hi / lo) or 1
    return round(lo, 2), round(hi, 2), ''.join('.' if not x else TRAIT[round(math.log(x / lo) / e * 63)] for x in w)


def calculer(d):
    jours = releves(d)
    prix = {j: releve_lire(d, j) for j in jours}
    fin = jours[-1]
    # Un par mois, plus le dernier : la courbe et les séries neuves comptent en mois, un relevé pris à la main au milieu les fausserait.
    pleins = [j for j in jours if j in dates(fin)]
    mensuels = pleins + ([fin] if fin not in pleins else [])
    produits = {k: {str(p[0]): p[1:] for p in v} for k, v in lire(d, 'produits.json').items()}
    par_nom = {mots(e[1]): e[0] for e in extensions()}
    fr = {cle_set(x['id']): x['name'] for x in lire(d, 'sets_fr.json')}
    noms = {cle_set(s): {numero(n): x for n, x in l.items()} for s, l in lire(d, 'noms_fr.json').items()}
    ja = {x['id'].lower(): x['id'] for x in lire(d, 'sets_ja.json')}

    def il_y_a(n):
        c = mois_avant(fin, n)
        return c if c in prix else None

    vu = {}
    def relevé(j, c, g):
        """{produit: (finition, prix)} d'un groupe, un jour donné ; les cartes seulement."""
        k = (j, c, g)
        if k not in vu:
            cartes, o = produits.get(f'{c}/{g}', {}), {}
            for p, f in prix[j][c].get(g, {}).items():
                if p in cartes and (re.search(r'\d', cartes[p][1]) or cartes[p][2] in RARETES_CARTES):
                    x = next((x for x in FINITIONS if x in f), None)
                    if x:
                        o[p] = (x, f[x])
            vu[k] = o
        return vu[k]

    def paires(c, g, a, b):
        """Les cartes comparables entre deux jours, sans les relevés aberrants."""
        A, B = relevé(a, c, g), relevé(b, c, g)
        l = [(p, A[p][1], B[p][1]) for p in A if p in B and A[p][0] == B[p][0] and A[p][1] > 0 and B[p][1] > 0]
        if len(l) < 3:
            return l
        m = st.median(y / x for _, x, y in l)
        return [t for t in l if 1 / 6 <= t[2] / t[1] / m <= 6]

    # Les séries, dans les deux langues.
    series, cartes_de, epoque = [], {}, dict(EPOQUES_CARTES)
    for c in (INT, JA):
        for g in lire(d, f'groups_{c}.json')['results']:
            i, nom, code = str(g['groupId']), g['name'], (g['abbreviation'] or '')
            net = re.sub(r'^[\w+-]+(?: Era)?\s*[:-]\s+', '', nom)
            if c == INT:
                s = GROUPES.get(i) or par_nom.get(mots(net)) or par_nom.get(mots(nom)) or (cle_set(code.lower()) if cle_set(code.lower()) in fr else '')
                if i in GROUPES_CARTES:
                    cartes_de[(c, i)] = GROUPES_CARTES[i]
                if not s and re.match(r'ME\d', nom):          # une série plus récente que la table de l'appli
                    s = 'me' + str(int(re.match(r'ME(\d+)', nom).group(1)))
                affiche = fr.get(s, net)
            else:
                s = GROUPES_JA.get(i) or ja.get(code.lower()) or ''
                affiche = NOMS_JA.get(s) or net
                s = 'ja:' + (s or 'g' + i)
            if not s:
                continue
            sortie = g['publishedOn'][:10]
            if len(relevé(fin, c, i)) and i not in GROUPES_CARTES:
                cartes_de[(c, i)] = s
            if s not in EPOQUES_CARTES:
                epoque[s] = next((e[0] for e in reversed(EPOQUES) if sortie >= e[2 if c == INT else 3]), 'wizard')
            if PAS_UNE_SERIE.search(nom) or len(relevé(fin, c, i)) < 40 or sortie > fin:
                continue
            ep = [e for e in EPOQUES if sortie >= e[2 if c == INT else 3]]
            if ep:
                series.append({'c': c, 'g': i, 'id': s, 'nom': affiche, 'sortie': sortie, 'ep': ep[-1][0]})

    def installee(s, j):
        return (datetime.date.fromisoformat(s['sortie']) + datetime.timedelta(days=APRES)).isoformat() <= j

    def bilan(l, a, b=fin):
        """Un ensemble de séries entre deux jours : valeur, carte médiane, nombre de cartes."""
        l = [s for s in l if installee(s, a)]
        P = [t for s in l for t in paires(s['c'], s['g'], a, b)]
        if len(P) < 15:
            return None
        r = [y / x for _, x, y in P if x >= 1]
        return [pct(sum(x for _, x, _ in P), sum(y for *_, y in P)), round((st.median(r) - 1) * 100) if len(r) >= 5 else None, len(P)]

    def debut(c):
        return next(j for j in mensuels if prix[j][c])

    def periodes(l, c):
        o = {}
        for k, n in PERIODES:
            j = il_y_a(n)
            o[k] = bilan(l, j) if j and j >= debut(c) else None
        o['tout'] = bilan(l, debut(c))
        return o

    def courbe(l, c):
        """Mois par mois, ce que valaient les cartes d'alors pour 100 aujourd'hui. Chaque point est comparé DIRECTEMENT
        au dernier relevé : enchaîner les mois un à un ferait dériver l'indice (+123 % au lieu de +186 % pour Wizard)."""
        o = []
        for j in mensuels:
            P = [t for s in l if j >= debut(c) and installee(s, j) for t in paires(s['c'], s['g'], j, fin)]
            o.append(round(100 * sum(x for _, x, _ in P) / sum(y for *_, y in P), 1) if len(P) >= 15 else None)
        return o

    def valeur(s):
        return round(sum(x for _, x in relevé(fin, s['c'], s['g']).values()))

    langues = {}
    for c, nom in ((INT, 'int'), (JA, 'ja')):
        l = [s for s in series if s['c'] == c]
        langues[nom] = {
            'debut': debut(c),
            'epoques': [dict(id=e[0], nom=e[1], n=len(x), p=periodes(x, c), courbe=courbe(x, c))
                        for e in EPOQUES for x in [[s for s in l if s['ep'] == e[0]]] if x],
            'series': [dict(id=s['id'], nom=s['nom'], ep=s['ep'], sortie=s['sortie'][:7], v=valeur(s), p=periodes([s], c))
                       for s in sorted(l, key=lambda s: s['sortie'])]}
        # Une série neuve : ce qu'elle vaut 1, 3, 6 et 12 mois après son premier relevé (15 jours au moins après la sortie).
        neuf = collections.defaultdict(list)
        for s in l:
            if s['sortie'] <= debut(c):
                continue
            i0 = next((i for i, j in enumerate(pleins) if installee(s, j) and len(relevé(j, c, s['g'])) >= 40), None)
            for n in (1, 3, 6, 12):
                if i0 is not None and i0 + n < len(pleins) and mois_avant(pleins[i0 + n], n)[:7] == pleins[i0][:7]:
                    b = bilan([s], pleins[i0], pleins[i0 + n])
                    if b:
                        neuf[n].append(b[0])
        langues[nom]['neuves'] = {n: [round(st.median(v)), sum(x < 0 for x in v), len(v)] for n, v in sorted(neuf.items()) if len(v) >= 4}

    # Les cartes : leurs pourcentages, et les palmarès.
    cartes, tetes = {}, {'int': {}, 'ja': {}}
    # Un même numéro porte parfois plusieurs produits : motif Poké Ball, holo « Cosmos », tampon d'avant-première… Seule la carte
    # ordinaire représente ce numéro : le nom le moins chargé de précisions, puis le prix le plus bas.
    ordinaires = {}
    for (c, g), s in cartes_de.items():
        for p, (_, v) in relevé(fin, c, g).items():
            nom, num, _ = produits[f'{c}/{g}'][p]
            q, k = (len(re.findall(r'[(\[]', nom)), v, p), (s, numero(num) or p)
            if k not in ordinaires or q < ordinaires[k][0]:
                ordinaires[k] = (q, (c, g, p))
    ordinaires = {x[1] for x in ordinaires.values()}
    bons = {(s['c'], s['g']): s for s in series}
    def voisin(j, n):
        """Le relevé d'avant ou d'après, à dix jours au moins : plus près, il ne confirmerait rien."""
        lim = (datetime.date.fromisoformat(j) + datetime.timedelta(days=10 * n)).isoformat()
        l = [x for x in jours if (x <= lim if n < 0 else x >= lim)]
        return (l[-1] if n < 0 else l[0]) if l else None
    def confirme(c, g, p, j, v):
        """Le relevé voisin raconte-t-il la même chose ? (Une hausse de plus de 67 % en un seul mois attend donc le mois suivant.)"""
        for n in (-1, 1):
            w = voisin(j, n)
            x = w and relevé(w, c, g).get(p)
            if x and not 0.6 <= x[1] / v <= 1.67:
                return False
        return True
    for (c, g), s in cartes_de.items():
        lang = 'int' if c == INT else 'ja'
        dates_p = [(k, il_y_a(n)) for k, n in PERIODES] + [('tout', debut(c))]
        for p, (f, v) in relevé(fin, c, g).items():
            if (c, g, p) not in ordinaires:
                continue
            nom, num, _ = produits[f'{c}/{g}'][p]
            l = []
            for k, j in dates_p:
                x = j and j >= debut(c) and relevé(j, c, g).get(p)
                ok = x and x[0] == f and x[1] >= 0.5
                l.append(pct(x[1], v) if ok else None)
                if ok and (c, g) in bons and x[1] >= 15 and v >= 5 and confirme(c, g, p, j, x[1]) and confirme(c, g, p, fin, v):
                    n = numero(num)
                    tetes[lang].setdefault(k, []).append([pct(x[1], v), noms.get(s, {}).get(n) or re.sub(r'\s*-\s*[\w]+/[\w]+.*$', '', nom), s, n, round(x[1]), round(v)])
            if num and any(x is not None for x in l):
                cartes.setdefault(s, {})[numero(num)] = l
    # Les bons achats. Une suite de prix par carte, dans sa finition d'aujourd'hui ; un relevé pris à la main remplace le mois
    # qu'il prolonge de moins de quinze jours, pour que les relevés restent espacés d'un mois environ.
    mens = pleins if fin in pleins else (pleins[:-1] if (datetime.date.fromisoformat(fin) - datetime.date.fromisoformat(pleins[-1])).days < 15 else pleins) + [fin]
    achats, courbes = {'maj': fin, 'preuve': {}, 'ep': epoque}, {}
    for c, lang in ((INT, 'int'), (JA, 'ja')):
        suites, ou = {}, {}
        for (c2, g), s in cartes_de.items():
            for p, (f, v) in relevé(fin, c, g).items() if c2 == c else ():
                if (c, g, p) not in ordinaires:
                    continue
                nom, num, _ = produits[f'{c}/{g}'][p]
                w = [prix[j][c].get(g, {}).get(p, {}).get(f) or None for j in mens]
                if max(x or 0 for x in w) >= MINI:
                    suites[(g, p)] = (sujet(nom), w)
                    ou[(g, p)] = (s, numero(num), nom)
        achats['preuve'][lang] = preuve(suites, len(mens))
        jugees, liste = juger(suites, len(mens) - 1), []
        for k, (s, n, nom) in ou.items():
            w, x = suites[k][1], jugees.get(k)
            if not n or not w[-1] or w[-1] < MINI:
                continue
            lo, hi, l = trait(w)
            q = [round(y * 100) for y in x[2:]] if x else [None] * 3
            courbes.setdefault(s, {})[n] = [x[0] if x else None, w[-1], lo, hi, l, q[1]]
            if x and n in cartes.get(s, {}):
                cartes[s][n] = cartes[s][n][:5] + [x[0]]
            nb = bin(x[0]).count('1') if x else 0
            if nb >= 4:
                affiche = noms.get(s, {}).get(n) or re.sub(r'\s*-\s*[\w]+/[\w]+.*$', '', nom)
                liste.append([-nb, x[1], [s, n, affiche, round(w[-1], 2 if w[-1] < 10 else 0), x[0], *q, trait(w[-13:])[2]]])
        achats[lang] = [x[2] for x in sorted(liste, key=lambda x: (x[0], x[1]))]        # le plus de signes, puis le prix le plus calme
    for lang in tetes:
        for k, l in tetes[lang].items():
            l.sort(key=lambda x: -x[0])
            tetes[lang][k] = {'haut': l[:15], 'bas': [x for x in l[::-1] if x[0] < 0][:10], 'n': len(l), 'hausse': sum(x[0] > 0 for x in l)}
        langues[lang]['cartes'] = tetes[lang]
    avant, avant_c = lire(SORTIE, 'tendances.json', {}), lire(SORTIE, 'tendances-cartes.json', {})
    neuf_t, neuf_c = {'maj': fin, 'jours': mensuels, **langues, 'fr': avant.get('fr')}, {'maj': fin, 'c': cartes}
    controler(avant, avant_c, neuf_t, neuf_c, achats)
    os.makedirs(SORTIE, exist_ok=True)
    poser(os.path.join(SORTIE, 'tendances.json'), neuf_t)
    poser(os.path.join(SORTIE, 'tendances-cartes.json'), neuf_c)
    poser(os.path.join(SORTIE, 'achats.json'), achats)
    poser(os.path.join(SORTIE, 'achats-courbes.json'), {'maj': fin, 'mois': [j[:7] for j in mens], 'c': courbes})
    print(f'Relevé du {fin} :', len(series), 'séries,', sum(len(x) for x in cartes.values()), 'cartes')


def controler(avant, avant_c, t, c, a):
    """Rien ne se publie si le résultat est amputé ou impossible : l'appli garde alors les tendances d'avant."""
    ko = []
    if avant and t['maj'] < avant['maj']:
        ko.append(f"plus ancien que l'actuel ({t['maj']} contre {avant['maj']})")
    for l in ('int', 'ja'):
        if len(t[l]['epoques']) < 9:
            ko.append(f"{l} : {len(t[l]['epoques'])} époques")
        if avant and len(t[l]['series']) < 0.9 * len(avant[l]['series']):
            ko.append(f"{l} : {len(t[l]['series'])} séries, il y en avait {len(avant[l]['series'])}")
        for e in t[l]['epoques']:
            if not e['p']['m1'] or not e['p']['a1']:
                ko.append(f"{l}, {e['nom']} : pas de chiffre sur un mois ou un an")
            if any(x and not -90 < x[0] < 2000 for x in e['p'].values()):
                ko.append(f"{l}, {e['nom']} : chiffre impossible")
        if not t[l]['cartes'].get('m1', {}).get('n'):
            ko.append(f'{l} : palmarès vide')
    n, n0 = (sum(len(x) for x in (y.get('c') or {}).values()) for y in (c, avant_c))
    if n < 0.9 * n0:
        ko.append(f'{n} cartes, il y en avait {n0}')
    for l in ('int', 'ja'):
        if 'm6' not in a['preuve'][l]:
            ko.append(f'{l} : signes sans mesure')
    if ko:
        raise SystemExit('Contrôle refusé, rien de publié :\n- ' + '\n- '.join(ko))


# ── LA MESURE FRANÇAISE ───────────────────────────────────────────────────
def fr_ebay(depot):
    """Les ventes eBay France du dépôt tcgdex/price-history (arrêté), du 1er semestre 2023 au 1er semestre 2025.
    La médiane des ventes de chaque carte, puis la médiane des cartes : les lots et les cartes gradées pèsent peu."""
    debuts = {'wizard': r'base\d|gym|neo|lc|si1|ecard', 'ex': r'ex\d', 'dp': r'dp\d|pl\d|hgss\d|col1', 'bw': r'bw\d', 'xy': r'xy\d|g1|dc1', 'sm': r'sm\d|det1', 'swsh': r'swsh\d|cel25'}
    r = collections.defaultdict(list)
    for s in os.listdir(os.path.join(depot, 'fr')):
        e = next((k for k, m in debuts.items() if re.fullmatch(f'(?:{m}).*', s)), None)
        for f in os.listdir(os.path.join(depot, 'fr', s)) if e else []:
            a, b = [], []
            for h in lire(os.path.join(depot, 'fr', s), f)['data'].values():
                for j, v in h.get('history', {}).items():
                    (a if '2023-01' <= j[:7] <= '2023-06' else b if '2025-01' <= j[:7] <= '2025-06' else []).append(v['avg'])
            if len(a) >= 5 and len(b) >= 5:
                r[e].append(st.median(b) / st.median(a))
    o = lire(SORTIE, 'tendances.json')
    o['fr'] = {e: [round((st.median(v) - 1) * 100), len(v)] for e, v in r.items() if len(v) >= 20}
    poser(os.path.join(SORTIE, 'tendances.json'), o)
    print(o['fr'])


if __name__ == '__main__':
    quoi, reste = sys.argv[1], sys.argv[2:]
    if quoi == 'fr':
        fr_ebay(reste[0])
    elif quoi == 'calculer':
        calculer(RELEVES)
    else:
        relever(RELEVES, frais=quoi == 'frais', forcer='forcer' in reste)
