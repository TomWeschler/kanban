#!/usr/bin/env python3
"""Écrit bourse/valeurs.json : les actions suivies par la page Bourse.

Sources, relevées le 25/12/2026 :
  - composition du SBF 120 au 23/12/2024 (Wikipédia), puis les huit communiqués de
    révision d'Euronext jusqu'à celui de décembre 2026 (effet au 21/12/2026) ;
  - TTF : liste officielle des sociétés françaises de plus d'un milliard d'euros au
    1er décembre 2026 (BOI-ANNX-000467-20261216), donc celle qui vaut en 2027 ;
  - PEA : les foncières cotées (SIIC) n'y entrent plus depuis octobre 2011.
Aucun cours ici : le dépôt est public, les cours restent sur l'appareil.

Chaque ligne : symbole Yahoo | nom | secteur | drapeaux | première date utilisable
Drapeaux : c = CAC 40 ; t = TTF ; f = foncière (hors PEA) ; a = ancienne de l'indice.
"""
import json, os
V = """
AC.PA|Accor|Loisirs|ct
ADP.PA|Aéroports de Paris|Transport|t
AF.PA|Air France-KLM|Transport|t
AI.PA|Air Liquide|Chimie|ct
AIR.PA|Airbus|Aéronautique|c
ALO.PA|Alstom|Industrie|t
ATE.PA|Alten|Technologie|t
AMUN.PA|Amundi|Finance|t
APAM.AS|Aperam|Matériaux|
MT.AS|ArcelorMittal|Matériaux|c
ARG.PA|Argan|Immobilier|tf
AKE.PA|Arkema|Chimie|t
ATO.PA|Atos|Technologie||2024-12-13
CS.PA|AXA|Assurance|ct
AYV.PA|Ayvens|Finance|t
BB.PA|Bic|Consommation|t
BIM.PA|bioMérieux|Santé|t
BNP.PA|BNP Paribas|Banque|ct
BOL.PA|Bolloré|Médias|t
EN.PA|Bouygues|Construction|ct
BVI.PA|Bureau Veritas|Services|ct
CAP.PA|Capgemini|Technologie|ct
CARM.PA|Carmila|Immobilier|tf|2017-07-03
CA.PA|Carrefour|Distribution|ct
CLARI.PA|Clariane|Santé|t
COFA.PA|Coface|Assurance|t
COV.PA|Covivio|Immobilier|tf
ACA.PA|Crédit Agricole|Banque|ct
BN.PA|Danone|Alimentation|ct
AM.PA|Dassault Aviation|Aéronautique|t
DSY.PA|Dassault Systèmes|Technologie|ct
DBG.PA|Derichebourg|Services|t
EDEN.PA|Edenred|Services|t
FGR.PA|Eiffage|Construction|ct
ELIS.PA|Elis|Services|t
EMEIS.PA|Emeis|Santé|t|2023-12-01
ENGI.PA|Engie|Énergie|ct
ERA.PA|Eramet|Matériaux|
EL.PA|EssilorLuxottica|Santé|ct
RF.PA|Eurazeo|Finance|t
ERF.PA|Eurofins Scientific|Santé|c
ENX.PA|Euronext|Finance|c
ETL.PA|Eutelsat|Télécoms|t
EXA.PA|Exail Technologies|Aéronautique|t
EXENS.PA|Exosens|Aéronautique|t
FDJU.PA|FDJ United|Loisirs|t
FRVIA.PA|Forvia|Automobile|t
GFC.PA|Gecina|Immobilier|tf
GET.PA|Getlink|Transport|t|2008-05-02
GTT.PA|GTT|Énergie|t
GNFT.PA|Genfit|Santé|
RMS.PA|Hermès|Luxe|ct
ICAD.PA|Icade|Immobilier|tf
IDL.PA|ID Logistics|Transport|t
NK.PA|Imerys|Matériaux|t
ITP.PA|Interparfums|Luxe|t
IVA.PA|Inventiva|Santé|
IPN.PA|Ipsen|Santé|t
IPS.PA|Ipsos|Médias|t
DEC.PA|JCDecaux|Médias|t
KER.PA|Kering|Luxe|ct
LI.PA|Klépierre|Immobilier|tf
OR.PA|L'Oréal|Luxe|ct
LR.PA|Legrand|Industrie|ct
FII.PA|Lisi|Aéronautique|t
MC.PA|LVMH|Luxe|ct
MAU.PA|Maurel & Prom|Énergie|t
MEDCL.PA|Medincell|Santé|t
MERY.PA|Mercialys|Immobilier|f
MRN.PA|Mersen|Industrie|
ML.PA|Michelin|Automobile|ct
NANO.PA|Nanobiotix|Santé|t
DBV.PA|DBV Technologies|Santé|
NEX.PA|Nexans|Industrie|t
ORA.PA|Orange|Télécoms|ct
OVH.PA|OVHcloud|Technologie|t
RI.PA|Pernod Ricard|Alimentation|ct
PLX.PA|Pluxee|Services|
PUB.PA|Publicis|Médias|ct
RCO.PA|Rémy Cointreau|Alimentation|t
RNO.PA|Renault|Automobile|ct
RXL.PA|Rexel|Distribution|t
RUI.PA|Rubis|Énergie|t
SK.PA|SEB|Consommation|t
SAF.PA|Safran|Aéronautique|ct
SGO.PA|Saint-Gobain|Construction|ct
SAN.PA|Sanofi|Santé|ct
DIM.PA|Sartorius Stedim|Santé|t
SU.PA|Schneider Electric|Industrie|ct
SCR.PA|Scor|Assurance|t
SESG.PA|SES|Télécoms|
GLE.PA|Société Générale|Banque|ct
SW.PA|Sodexo|Services|t
SOI.PA|Soitec|Technologie|t
SOLB.BR|Solvay|Chimie|
SOP.PA|Sopra Steria|Technologie|t
SPIE.PA|Spie|Services|t
STLAP.PA|Stellantis|Automobile|c|2021-01-18
STMPA.PA|STMicroelectronics|Technologie|c
TE.PA|Technip Energies|Énergie|
TEP.PA|Teleperformance|Services|t
TFI.PA|TF1|Médias|t
HO.PA|Thales|Aéronautique|ct
TTE.PA|TotalEnergies|Énergie|ct
TRI.PA|Trigano|Consommation|t
UBI.PA|Ubisoft|Technologie|
URW.PA|Unibail-Rodamco-Westfield|Immobilier|ctf
FR.PA|Valeo|Automobile|t
VK.PA|Vallourec|Énergie|t
VLA.PA|Valneva|Santé|
VIE.PA|Veolia|Énergie|ct
VCT.PA|Vicat|Construction|t
DG.PA|Vinci|Construction|ct
VIRP.PA|Virbac|Santé|t
VIRI.PA|Viridien|Énergie|
VIV.PA|Vivendi|Médias|t|2024-12-17
VU.PA|Vusion|Technologie|t
MF.PA|Wendel|Finance|t
WLN.PA|Worldline|Technologie|
ELIOR.PA|Elior|Services|a
NXI.PA|Nexity|Immobilier|a
MMT.PA|M6|Médias|at
OPM.PA|OPmobility|Automobile|at
VRLA.PA|Verallia|Matériaux|at
RBT.PA|Robertet|Chimie|at
PLNW.PA|Planisware|Technologie|at
BEN.PA|Bénéteau|Consommation|a|2007-07-03
ANTIN.PA|Antin|Finance|at
MMB.PA|Lagardère|Médias|at
FNAC.PA|Fnac Darty|Distribution|a
VLTSA.PA|Voltalia|Énergie|a
S30.PA|Solutions 30|Services|a
XFAB.PA|X-Fab|Technologie|a
EAPI.PA|Euroapi|Santé|a
CO.PA|Casino|Distribution|a
QDT.PA|Quadient|Technologie|a
VANTI.PA|Vantiva|Technologie|a
"""
L = []
for x in V.strip().split('\n'):
    p = x.split('|'); d = p[3]; o = {'id': p[0], 'nom': p[1], 'secteur': p[2]}
    for k, c in (('cac', 'c'), ('ttf', 't'), ('fonciere', 'f'), ('ancienne', 'a')):
        if c in d: o[k] = 1
    if len(p) > 4: o['depuis'] = p[4]
    L.append(o)
assert len({o['id'] for o in L}) == len(L)
r = {'le': '2026-12-25', 'indice': 'SBF 120 au 21/12/2026', 'ttf': 'liste au 01/12/2026, valable en 2027', 'debut': '2006-01-02', 'valeurs': L}
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'bourse', 'valeurs.json')
open(f, 'w', encoding='utf-8').write('{"le":"%s","indice":"%s","ttf":"%s","debut":"%s","indices":[{"id":"C40.PA","nom":"ETF CAC 40, dividendes compris"},{"id":"^FCHI","nom":"CAC 40, sans les dividendes"}],"valeurs":[\n' % (r['le'], r['indice'], r['ttf'], r['debut']) + ',\n'.join(json.dumps(o, ensure_ascii=False, separators=(',', ':')) for o in L) + '\n]}\n')
print(len([o for o in L if 'ancienne' not in o]), 'dans l\'indice,', sum('cac' in o for o in L), 'au CAC 40,', sum('ancienne' in o for o in L), 'anciennes,', sum('ttf' in o for o in L), 'avec TTF')
