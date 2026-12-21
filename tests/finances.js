// ── Finances : un onglet par année ────────────────────────────────────────
// L'onglet « Comptes » a une colonne par année (INIT, 2026, 2027…) ; les
// transactions se rangent par l'année de leur colonne « Mois ». Le classeur
// Finances est SIMULÉ, et l'horloge fixée : décembre 2026, puis janvier 2027,
// puis 2027 avec sa colonne.
// Lancer : python3 -m http.server 8899 --bind 127.0.0.1, puis node tests/finances.js
const {chromium}=require('playwright');
const NAVIGATEUR=process.env.PW_CHROME||['/opt/pw-browsers/chromium','/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(x=>require('fs').existsSync(x));
const R=[];const chk=(n,ok,d='')=>R.push([n,ok,d]);

const COMPTES26=[['Compte','INIT','2026'],['Compte Courant','-120,4','-250,6'],['PEA','2000','2000'],['PEE ADP','9000','10500'],
  ['Assurance Vie','0','700'],['','',''],['TOTAL','10879,6','12949,4']];
const COMPTES27=[['Compte','INIT','2026','2027'],['Compte Courant','-120,4','-250,6','1200'],['PEA','2000','2000','3500'],
  ['PEE ADP','9000','10500','26000'],['Assurance Vie','0','700','1300']];
const DEP=[['Date','Description','Montant','Type','Compte','Mois'],
  ['04/01/2026','Coiffeur','-30','Coiffeur','Compte Courant','26 1 JAN'],
  ['26/01/2026','Salaire','2500','Salaire','Compte Courant','26 1 JAN'],
  ['01/09/2026','Pokemon','-300,3','','Compte Courant','26 9 SEPT'],
  // Une date mal saisie : la colonne « Mois » la range quand même en 2026.
  ['04/09/2029','Pokemon','-40,4','','Compte Courant','26 9 SEPT'],
  ['15/12/2026','Cadeau','-48','Cadeau','Compte Courant','26 12 DEC'],
  ['05/01/2027','Loyer','-900','Loyer','Compte Courant','27 1 JAN'],
  ['25/01/2027','Salaire','4200','Salaire','Compte Courant','27 1 JAN']];

const ouvrir=async(b,quand,comptes)=>{
  const ctx=await b.newContext({viewport:{width:1300,height:900},locale:'fr-FR',timezoneId:'Europe/Paris'});
  const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
  await p.clock.setFixedTime(new Date(quand));
  await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof renderFinancesPage==='function');
  await p.evaluate(([c,d])=>{
    document.getElementById('authScreen').style.display='none'; document.getElementById('loadOverlay').style.display='none';
    window.toast=()=>{};
    finComptes=c; finDepenses=d; finLoaded=true; cryptoLoaded=true; cryptoTrades=[];
  },[comptes,DEP]);
  return {p,errs,ctx};
};
const lire=async p=>p.evaluate(async()=>{
  switchPage('finances'); await new Promise(r=>setTimeout(r,200));
  const out={};
  out.onglets=[...document.querySelectorAll('#finAnnees .ca-vue')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join();
  out.kpis=[...document.querySelectorAll('#finBanner .fin-kpi')].map(k=>k.querySelector('.fin-kpi-lbl').textContent.trim()+' = '+k.querySelector('.fin-kpi-val').textContent.trim()+' | '+k.querySelector('.fin-kpi-sub').textContent.replace(/\s+/g,' ').trim());
  out.transactions=[...document.querySelectorAll('#finTable tbody tr')].map(t=>t.children[1].textContent+':'+t.children[0].textContent).join(' ; ');
  out.titreTable=(document.querySelector('#finTable .fin-section-lbl')||{}).textContent;
  out.plan=!!document.querySelector('#finMilestone .fin-milestone');
  out.comptes=[...document.querySelectorAll('#finAccounts .fin-account-name')].map(x=>x.textContent).join();
  return out;
});
const choisir=async(p,a)=>p.evaluate(async a=>{ [...document.querySelectorAll('#finAnnees .ca-vue')].find(b=>b.textContent===String(a)).click(); await new Promise(r=>setTimeout(r,150)); },a);

(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const errs=[];

console.log('=== 1. DÉCEMBRE 2026 ===');
{ const {p,errs:e,ctx}=await ouvrir(b,'2026-12-21T10:00:00+01:00',COMPTES26);
  const o=await lire(p);
  chk('Un onglet par année, jusqu\'à l\'année en cours, celle-ci par défaut',o.onglets==='2026*',o.onglets);
  chk('...une date mal saisie (2029) ne crée pas d\'année fantôme',!/2029/.test(o.onglets),o.onglets);
  chk('Le patrimoine de 2026 et son point de départ (INIT)',/^Patrimoine Total = 12 949 € \| Début 2026 : 10 880 €$/.test(o.kpis[0].replace(/[\u202f\u00a0]/g,' ')),o.kpis[0]);
  chk('...la plus-value de l\'année',/^Plus-value 2026 = \+2 070 €/.test(o.kpis[1].replace(/[\u202f\u00a0]/g,' ')),o.kpis[1]);
  chk('Les transactions de 2026 seulement, celle mal datée comprise',o.titreTable==='TRANSACTIONS 2026'&&!/Loyer/.test(o.transactions)&&/Pokemon:2029-09-04/.test(o.transactions),o.transactions);
  chk('Le plan vers le million sur l\'année en cours',o.plan===true);
  errs.push(...e); await ctx.close(); }

console.log('=== 2. JANVIER 2027, SANS COLONNE 2027 ===');
{ const {p,errs:e,ctx}=await ouvrir(b,'2027-01-28T10:00:00+01:00',COMPTES26);
  const o=await lire(p);
  chk('L\'année en cours apparaît et s\'ouvre par défaut',o.onglets==='2026,2027*',o.onglets);
  chk('...sans colonne 2027, les comptes partent de 2026 et le bandeau le signale',/Début 2027 : 12 949 €/.test(o.kpis[0].replace(/[\u202f\u00a0]/g,' '))&&/pas encore de colonne 2027/.test(o.kpis[0]),o.kpis[0]);
  chk('...les transactions de 2027 seulement',o.transactions.split(' ; ').map(x=>x.split(':')[0]).sort().join()==='Loyer,Salaire',o.transactions);
  await choisir(p,2026);
  const v=await p.evaluate(()=>({kpis:[...document.querySelectorAll('#finBanner .fin-kpi')].map(k=>k.querySelector('.fin-kpi-lbl').textContent.trim()+' = '+k.querySelector('.fin-kpi-val').textContent.trim()+' | '+k.querySelector('.fin-kpi-sub').textContent.replace(/\s+/g,' ').trim()),
    plan:!!document.querySelector('#finMilestone .fin-milestone'),titre:document.querySelector('#finTable .fin-section-lbl').textContent,
    on:document.querySelector('#finAnnees .ca-vue.on').textContent}));
  chk('L\'onglet 2026 : le patrimoine de fin 2026, les dépenses de l\'année',v.on==='2026'&&/^Patrimoine fin 2026 = 12 949 €/.test(v.kpis[0].replace(/[\u202f\u00a0]/g,' '))&&/^Dépenses 2026 = 419 €/.test(v.kpis[2].replace(/[\u202f\u00a0]/g,' ')),JSON.stringify(v.kpis));
  chk('...pas de plan vers le million sur une année passée',v.plan===false&&v.titre==='TRANSACTIONS 2026',JSON.stringify(v));
  errs.push(...e); await ctx.close(); }

console.log('=== 3. 2027 AVEC SA COLONNE ===');
{ const {p,errs:e,ctx}=await ouvrir(b,'2027-03-10T10:00:00+01:00',COMPTES27);
  const o=await lire(p);
  const rev=await p.evaluate(()=>{ const c=parseComptes(); return [c.reduce((s,x)=>s+x.initial,0),c.reduce((s,x)=>s+x.current,0)].map(v=>Math.round(v*100)/100).join('|'); });
  chk('La colonne 2027 : départ = fin 2026, valeur = 2027',/^Patrimoine Total = 32 000 € \| Début 2027 : 12 949 €$/.test(o.kpis[0].replace(/[\u202f\u00a0]/g,' ')),o.kpis[0]);
  chk('...la revue de la semaine lit l\'année en cours',rev==='12949.4|32000',rev);
  await choisir(p,2026);
  const v=await p.evaluate(()=>document.querySelector('#finBanner .fin-kpi .fin-kpi-val').textContent.trim());
  chk('...et l\'onglet 2026 garde ses valeurs de 2026',v.replace(/[\u202f\u00a0]/g,' ')==='12 949 €',v);
  errs.push(...e); await ctx.close(); }

console.log('=== 4. LE CRYPTOBOT EN JANVIER 2027 ===');
{ const {p,errs:e,ctx}=await ouvrir(b,'2027-01-28T10:00:00+01:00',COMPTES26);
  const c=await p.evaluate(async()=>{
    const out={};
    out.periodes=CRP_FILTERS.map(f=>f.id).join();
    // Deux positions ADA : l'une en 2026, la plus récente en janvier 2027.
    const T=(date,f)=>({idx:0,date,dateClose:'',symbol:'ADA',action:'',price:1,colD:1,colF:f,net:0,pct:0,invested:0,colM:1,posFinale:null});
    cryptoTradesAll=[T('2026-06-10 10:00:00',100),T('2027-01-05 10:00:00',250)]; cryptoTrades=cryptoTradesAll.slice(); cryptoLoaded=true;
    // Une période passée choisie dans le Cryptobot…
    setCryptoFilter('2026');
    out.periodeChoisie=cryptoFilter+'|'+calcPortfolioValue(cryptoTrades);
    // …ne change pas la valeur d'aujourd'hui, celle que lisent les Finances.
    out.valeurDuJour=calcPortfolioValue();
    // Rouvrir le Cryptobot revient sur l'année en cours.
    switchPage('crypto'); await new Promise(r=>setTimeout(r,200));
    out.rouvert=cryptoFilter+'|'+cryptoTrades.length+'|'+(document.querySelector('.crp-filter.active')||{}).textContent;
    return out;
  });
  chk('Cryptobot : une période par année jusqu\'à l\'année en cours (plus de liste figée jusqu\'en 2029)',c.periodes==='intro,2026,2027,all',c.periodes);
  chk('...la valeur du portefeuille lue par les Finances ne dépend pas de la période affichée',c.periodeChoisie==='2026|100'&&c.valeurDuJour===250,JSON.stringify(c));
  chk('...rouvrir le Cryptobot revient sur l\'année en cours',/^2027\|1\|2027/.test(c.rouvert),c.rouvert);
  errs.push(...e); await ctx.close(); }

chk('Aucune erreur JS',errs.length===0,errs.join(' | '));
await b.close();
const ko=R.filter(x=>!x[1]);
R.forEach(([n,ok,d])=>console.log((ok?'  ✓ ':'  ✗ ')+n+(ok?'':' → '+d)));
console.log(`\n${R.length-ko.length}/${R.length}`);
process.exit(ko.length?1:0);
})();
