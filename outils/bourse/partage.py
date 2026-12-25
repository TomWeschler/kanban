#!/usr/bin/env python3
"""Recopie dans serveur/Code.gs les calculs de bourse/moteur.js dont le serveur a besoin.

Les zones sont entre « // ▼ serveur » et « // ▲ ». tests/serveur.js vérifie que la copie est à jour.
"""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
DE, FIN = '// ── Calculs de bourse, recopiés de bourse/moteur.js', '// ── Fin des calculs de bourse ──'
NOMS = 'versJour,versIso,nettoyer,atr,deballer,compte,stopDe,stopChoisi,bilan,moisPlus'

def bloc():
    zones = re.findall(r'^// ▼ serveur\n(.*?)^// ▲$', (R / 'bourse/moteur.js').read_text(encoding='utf8'), re.S | re.M)
    return (f'{DE} (outils/bourse/partage.py) : ne rien changer ici ──\nconst BO_CALCUL=(()=>{{\n' + ''.join(zones) + f'return {{{NOMS}}};\n}})();\n')

if __name__ == '__main__':
    f = R / 'serveur/Code.gs'; s = f.read_text(encoding='utf8'); a, b = s.index(DE), s.index(FIN); n = s[:a] + bloc() + s[b:]
    if n != s: f.write_text(n, encoding='utf8'); print('recopié dans serveur/Code.gs')
    else: print('déjà à jour')
