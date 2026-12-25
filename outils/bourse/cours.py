#!/usr/bin/env python3
"""Fabrique un fichier de cours que la page Bourse sait charger (« Charger un fichier »).

    python3 cours.py [dossier]      ->  dossier/cours-AAAA-MM-JJ.json.gz

La voie de secours : normalement, c'est le serveur (Apps Script) qui va chercher les
cours. Si Yahoo refuse les adresses de Google, ce script fait le même travail depuis un
ordinateur, sans clé ni compte, en trois minutes environ. Aucune bibliothèque à installer.
Le fichier reste chez toi : les cours ne vont jamais dans ce dépôt public.
"""
import datetime, gzip, json, os, sys, time, urllib.error, urllib.parse, urllib.request
ICI = os.path.dirname(os.path.abspath(__file__))


def nb(v, k):
    return float('%.*g' % (k, v)) if v and v > 0 else 0


def alleger(ident, r):
    """Le même paquet que coursAlleger() dans serveur/Code.gs."""
    x = r['chart']['result'][0]
    q = x['indicators']['quote'][0]
    g = x['meta'].get('gmtoffset') or 0
    p = dict(id=ident, g=g, j0=0, dj=[], o=[], h=[], l=[], c=[], v=[], div=[], spl=[],
             p=x['meta'].get('regularMarketPrice') or 0, t=x['meta'].get('regularMarketTime') or 0)
    av = None
    for i, t in enumerate(x.get('timestamp') or []):
        if not (q.get('close') and q['close'][i] and q['close'][i] > 0):
            continue
        j = (t + g) // 86400
        if av is None:
            p['j0'] = j
        p['dj'].append(0 if av is None else j - av)
        av = j
        for k, n, c in (('o', 'open', 5), ('h', 'high', 5), ('l', 'low', 5), ('c', 'close', 5), ('v', 'volume', 3)):
            v = nb(q[n][i], c)
            p[k].append(int(v) if v == int(v) else v)
    e = x.get('events') or {}
    p['div'] = sorted([(d['date'] + g) // 86400, nb(d['amount'], 5)] for d in (e.get('dividends') or {}).values() if d['amount'] > 0)
    p['spl'] = sorted([(d['date'] + g) // 86400, d['numerator'] / d['denominator']] for d in (e.get('splits') or {}).values() if d['numerator'] > 0 and d['denominator'] > 0)
    return p


def lire(ident):
    u = 'https://query1.finance.yahoo.com/v8/finance/chart/%s?period1=1133395200&period2=%d&interval=1d&events=div%%2Csplits' % (urllib.parse.quote(ident, safe=''), time.time() + 86400)
    for essai in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30))
        except urllib.error.HTTPError as x:
            if x.code == 404:
                return None
        except OSError:
            pass
        time.sleep(5 * (essai + 1))
    return None


if __name__ == '__main__':
    V = json.load(open(os.path.join(ICI, '..', '..', 'bourse', 'valeurs.json'), encoding='utf-8'))
    ids = [x['id'] for x in V['indices'] + V['valeurs']]
    L = []
    for n, i in enumerate(ids, 1):
        r = lire(i)
        if r:
            L.append(alleger(i, r))
        print('\r%d / %d  %-10s' % (n, len(ids), i), end='', flush=True)
        time.sleep(0.3)
    f = os.path.join(sys.argv[1] if len(sys.argv) > 1 else '.', 'cours-%s.json.gz' % datetime.date.today().isoformat())
    with gzip.open(f, 'wt', encoding='utf-8') as s:
        json.dump({'format': 'bourse-cours', 'le': datetime.date.today().isoformat(), 'a': int(time.time()), 'cours': L}, s, separators=(',', ':'))
    print('\n%d actions, %.1f Mo : %s' % (len(L), os.path.getsize(f) / 1e6, f))
