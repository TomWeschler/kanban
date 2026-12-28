// ── Finances : un onglet par année ────────────────────────────────────────
// L'onglet « Comptes » a une colonne par année (INIT, 2026, 2027…) ; les
// transactions se rangent par l'année de leur colonne « Mois ». Le classeur
// Finances est SIMULÉ, et l'horloge fixée : décembre 2026, puis janvier 2027,
// puis 2027 avec sa colonne.
// Lancer : python3 -m http.server 8899 --bind 127.0.0.1, puis node tests/finances.js
const {chromium}=require('playwright');
const NAVIGATEUR=process.env.PW_CHROME||['/opt/pw-browsers/chromium','/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(x=>require('fs').existsSync(x));
const R=[];const chk=(n,ok,d='')=>R.push([n,ok,d]);

// La valeur d'un compte se déduit de INIT et des mouvements, année par année ;
// les colonnes d'année de l'onglet Comptes ne servent qu'à vérifier l'année
// en cours (celles de COMPTES27 sont volontairement fausses).
const COMPTES26=[['Compte','INIT','2026'],['Compte Courant','-120,4','1960,9'],['PEA','2000','2000'],['PEE ADP','9000','10500'],
  ['Assurance Vie','0','700'],['','',''],['TOTAL','10879,6','15160,9']];
const COMPTES27=[['Compte','INIT','2026','2027'],['Compte Courant','-120,4','5260,9','1200'],['PEA','2000','2000','3500'],
  ['PEE ADP','9000','10500','26000'],['Assurance Vie','0','700','1300']];
const DEP=[['Date','Description','Montant','Type','Compte','Mois'],
  ['04/01/2026','Coiffeur','-30','Coiffeur','Compte Courant','26 1 JAN'],
  ['26/01/2026','Salaire','2500','Salaire','Compte Courant','26 1 JAN'],
  ['01/09/2026','Pokemon','-300,3','','Compte Courant','26 9 SEPT'],
  // Une date mal saisie : la colonne « Mois » la range quand même en 2026.
  ['04/09/2029','Pokemon','-40,4','','Compte Courant','26 9 SEPT'],
  ['15/12/2026','Cadeau','-48','Cadeau','Compte Courant','26 12 DEC'],
  ['02/04/2026','Intéressement','1500','Int/Particip','PEE ADP','26 4 AVR'],
  ['26/05/2026','AV','700','Salaire','Assurance Vie','26 5 MAI'],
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
const choisir=async(p,a)=>{ await p.evaluate(a=>[...document.querySelectorAll('#finAnnees .ca-vue')].find(b=>b.textContent===String(a)).click(),a);
  // L'horloge de la page est fixée : on attend d'ici, pas depuis la page.
  for(let i=0;i<60;i++){ await p.waitForTimeout(50); if(await p.evaluate(a=>(document.querySelector('#finAnnees .ca-vue.on')||{}).textContent===String(a)&&(document.querySelector('#finTable .fin-section-lbl')||{}).textContent==='TRANSACTIONS '+a,a))break; } };

(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const errs=[];

console.log('=== 1. DÉCEMBRE 2026 ===');
{ const {p,errs:e,ctx}=await ouvrir(b,'2026-12-21T10:00:00+01:00',COMPTES26);
  const o=await lire(p);
  chk('Un onglet par année, jusqu\'à l\'année en cours, celle-ci par défaut',o.onglets==='2026*',o.onglets);
  chk('...une date mal saisie (2029) ne crée pas d\'année fantôme',!/2029/.test(o.onglets),o.onglets);
  chk('Le patrimoine de 2026 (INIT + les mouvements de 2026) et son point de départ (INIT)',/^Patrimoine Total = 15 161 € \| Début 2026 : 10 880 €$/.test(o.kpis[0].replace(/[\u202f\u00a0]/g,' ')),o.kpis[0]);
  chk('...la plus-value de l\'année',/^Plus-value 2026 = \+4 281 €/.test(o.kpis[1].replace(/[\u202f\u00a0]/g,' ')),o.kpis[1]);
  chk('Les transactions de 2026 seulement, celle mal datée comprise',o.titreTable==='TRANSACTIONS 2026'&&!/Loyer/.test(o.transactions)&&/Pokemon:04\/09\/2029/.test(o.transactions),o.transactions);
  chk('Le plan vers le million sur l\'année en cours',o.plan===true);
  errs.push(...e); await ctx.close(); }

console.log('=== 1 BIS. DÉCEMBRE 2026, LE FICHIER A DÉJÀ 2027 ET 2028 ===');
{ const {p,errs:e,ctx}=await ouvrir(b,'2026-12-28T10:00:00+01:00',COMPTES27.map((r,i)=>[...r,i?'':'2028'])), net=x=>x.replace(/[\u202f\u00a0]/g,' ');
  let o=await lire(p); chk('Les années préparées dans le fichier se choisissent, l\'année en cours par défaut',o.onglets==='2026*,2027,2028',o.onglets);
  const place=()=>p.evaluate(()=>{ const r=s=>document.querySelector(s).getBoundingClientRect(), v=r('#finVues'), a=r('#finAnnees'), c=[...document.querySelectorAll('.fin-account')]; return {ligne:Math.abs((v.top+v.bottom)/2-(a.top+a.bottom)/2)<3,sous:r('#finBanner').top-Math.max(v.bottom,a.bottom),vide:Math.min(...c.map(x=>x.getBoundingClientRect().bottom-x.lastElementChild.getBoundingClientRect().bottom)),large:document.documentElement.scrollWidth<=innerWidth,coupe:document.querySelector('.fc-ong').scrollWidth-document.querySelector('.fc-ong').clientWidth}; });
  await p.setViewportSize({width:1900,height:900}); await p.waitForTimeout(100); let q=await place(); chk('Onglets et années sur la même ligne, rien de vide dessous',q.ligne&&q.sous<24&&q.large,q); chk('...et les comptes ne s\'étirent plus à la hauteur de l\'image',q.vide<24,q);
  await p.setViewportSize({width:390,height:844}); await p.waitForTimeout(100); q=await place(); chk('Au téléphone, rien ne déborde et aucun onglet n\'est coupé',q.large&&q.sous<24&&q.coupe<=1,q); await p.setViewportSize({width:1300,height:900});
  await choisir(p,2027); o=await p.evaluate(()=>({k:[...document.querySelectorAll('#finBanner .fin-kpi')].map(k=>k.innerText.replace(/\s+/g,' ').trim()),l:document.querySelectorAll('#finTable tbody tr').length,mois:document.querySelectorAll('.fin-mois tbody tr').length,plan:document.getElementById('finMilestone').innerHTML}));
  chk('2027, vu de 2026 : ce qui est prévu, à partir du patrimoine d\'aujourd\'hui',/prévu fin 2027 18 461 € Début 2027, à ce jour : 15 161 €/i.test(net(o.k[0]))&&/Dépenses prévues 2027 900 €/i.test(net(o.k[2]))&&/moy\. 75 €\/mois/.test(net(o.k[2])),o.k); chk('...ses lignes, ses douze mois, sans le plan vers le million',o.l===2&&o.mois===12&&!o.plan,o);
  await p.evaluate(()=>finChoisirAnnee(2028)); await p.waitForTimeout(200); o=await p.evaluate(()=>({t:document.getElementById('finAccounts').innerText,vide:['finCharts','finPatri','finTable','finMilestone'].every(i=>!document.getElementById(i).innerHTML),k:document.querySelector('#finBanner .fin-kpi').innerText.replace(/\s+/g,' ')}));
  chk('2028, sans aucune ligne : une phrase, pas une page de zéros, et le départ compte 2027',/Rien n'est encore noté pour 2028/.test(o.t)&&o.vide&&/18 461 €/.test(net(o.k)),o);
  await p.evaluate(()=>finChoisirAnnee(2026)); await p.waitForTimeout(200); o=await lire(p); chk('...et 2026 revient entière',/^Patrimoine Total = 15 161 €/.test(net(o.kpis[0]))&&o.plan===true&&/Pokemon/.test(o.transactions),o.kpis[0]);
  errs.push(...e); await ctx.close(); }

console.log('=== 2. JANVIER 2027, SANS COLONNE 2027 ===');
{ const {p,errs:e,ctx}=await ouvrir(b,'2027-01-28T10:00:00+01:00',COMPTES26);
  const o=await lire(p);
  chk('L\'année en cours apparaît et s\'ouvre par défaut',o.onglets==='2026,2027*',o.onglets);
  chk('...sans colonne 2027 : 2027 part de la fin 2026, et ses mouvements s\'ajoutent',/^Patrimoine Total = 18 461 € \| Début 2027 : 15 161 €$/.test(o.kpis[0].replace(/[\u202f\u00a0]/g,' '))&&!/colonne/.test(o.kpis[0]),o.kpis[0]);
  chk('...les transactions de 2027 seulement',o.transactions.split(' ; ').map(x=>x.split(':')[0]).sort().join()==='Loyer,Salaire',o.transactions);
  await choisir(p,2026);
  const v=await p.evaluate(()=>({kpis:[...document.querySelectorAll('#finBanner .fin-kpi')].map(k=>k.querySelector('.fin-kpi-lbl').textContent.trim()+' = '+k.querySelector('.fin-kpi-val').textContent.trim()+' | '+k.querySelector('.fin-kpi-sub').textContent.replace(/\s+/g,' ').trim()),
    plan:!!document.querySelector('#finMilestone .fin-milestone'),titre:document.querySelector('#finTable .fin-section-lbl').textContent,
    on:document.querySelector('#finAnnees .ca-vue.on').textContent}));
  chk('L\'onglet 2026 : le patrimoine de fin 2026 (= le début 2027), les dépenses de l\'année',v.on==='2026'&&/^Patrimoine fin 2026 = 15 161 €/.test(v.kpis[0].replace(/[\u202f\u00a0]/g,' '))&&/^Dépenses 2026 = 419 €/.test(v.kpis[2].replace(/[\u202f\u00a0]/g,' ')),JSON.stringify(v.kpis));
  chk('...pas de plan vers le million sur une année passée',v.plan===false&&v.titre==='TRANSACTIONS 2026',JSON.stringify(v));
  errs.push(...e); await ctx.close(); }

console.log('=== 3. 2027 AVEC SA COLONNE (QUI NE DIT PAS LA MÊME CHOSE) ===');
{ const {p,errs:e,ctx}=await ouvrir(b,'2027-03-10T10:00:00+01:00',COMPTES27);
  const o=await lire(p);
  const rev=await p.evaluate(()=>{ const c=parseComptes(); return [c.reduce((s,x)=>s+x.initial,0),c.reduce((s,x)=>s+x.current,0)].map(v=>Math.round(v*100)/100).join('|'); });
  const ecart=await p.evaluate(()=>[...document.querySelectorAll('#finAccounts .fin-account-ecart')].map(x=>x.textContent.replace(/[\u202f\u00a0]/g,' ')).join(','));
  chk('2027 part toujours de la fin 2026, quoi que dise la colonne 2027',/^Patrimoine Total = 18 461 € \| Début 2027 : 15 161 €$/.test(o.kpis[0].replace(/[\u202f\u00a0]/g,' ')),o.kpis[0]);
  chk('...l\'onglet Comptes qui dit autre chose pour l\'année en cours est signalé, compte par compte',ecart==='⚠ onglet Comptes : 1 200 €,⚠ onglet Comptes : 3 500 €,⚠ onglet Comptes : 26 000 €,⚠ onglet Comptes : 1 300 €',ecart);
  chk('...la revue de la semaine lit l\'année en cours',rev==='15160.9|18460.9',rev);
  await choisir(p,2026);
  const v=await p.evaluate(()=>document.querySelector('#finBanner .fin-kpi .fin-kpi-val').textContent.trim());
  chk('...et l\'onglet 2026 garde sa fin d\'année',v.replace(/[\u202f\u00a0]/g,' ')==='15 161 €',v+', année active : '+await p.evaluate(()=>finAnnee+', '+(document.querySelector('#finAnnees .ca-vue.on')||{}).textContent));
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

console.log('=== 5. PLACER DES LIGNES DANS LE FICHIER ===');
// Un onglet Finances simulé, et l'API Sheets qui l'écrit : insertions,
// valeurs, gras, copie de formule, suppression. Données fictives.
const SIMULE=(locale,moisFormule)=>`
  window.FS={titre:'Finances',sheetId:7,locale:'${locale}',appels:[],
    rows:[['Date','Description','Montant','Type','Compte','Mois'],
      ['25/08/2026','Salaire','3000','Salaire','Compte Courant','26 8 AOUT'],
      ['28/09/2026','Pokémon','-30','Pokémon','Compte Courant','26 8 AOUT'],
      ['31/08/2026','Loto','-10','Poker','Compte Courant','26 8 AOUT'],
      ['01/09/2026','Pokemon','-120,4','','Compte Courant','26 9 SEPT'],
      ['07/09/2026','AV','110','Salaire','Assurance Vie','26 9 SEPT']],
    form:[], gras:[false,false,false,false,false,true]};
  FS.form=FS.rows.map((r,i)=>${moisFormule?"i?[,,,,,'=LIBMOIS(A'+(i+1)+')']:[]":"[]"});
  window.FS0=JSON.stringify(FS.rows);
  const jj=iso=>iso.slice(8,10)+'/'+iso.slice(5,7)+'/'+iso.slice(0,4);
  const appliquer=l=>l.forEach(q=>{
    if(q.insertDimension){ const a=q.insertDimension.range.startIndex, k=q.insertDimension.range.endIndex-a, g=FS.gras[q.insertDimension.inheritFromBefore?a-1:a]||false;
      FS.rows.splice(a,0,...Array.from({length:k},()=>[])); FS.form.splice(a,0,...Array.from({length:k},()=>[])); FS.gras.splice(a,0,...Array(k).fill(g)); }
    else if(q.deleteDimension){ const a=q.deleteDimension.range.startIndex, k=q.deleteDimension.range.endIndex-a; FS.rows.splice(a,k); FS.form.splice(a,k); FS.gras.splice(a,k); }
    else if(q.repeatCell){ for(let r=q.repeatCell.range.startRowIndex;r<q.repeatCell.range.endRowIndex;r++)FS.gras[r]=q.repeatCell.cell.userEnteredFormat.textFormat.bold; }
    else if(q.copyPaste){ const s=q.copyPaste.source.startRowIndex, d=q.copyPaste.destination.startRowIndex;
      const f=(FS.form[s]||[])[5]||''; (FS.form[d]=FS.form[d]||[])[5]=f.replace(/([A-Z]+)(\\d+)/g,(m,c,n)=>c+(+n+d-s)); FS.rows[d][5]='(formule)'; }
  });
  const ecrire=(plage,v)=>{ const m=/!([A-F])(\\d+)/.exec(plage), i=+m[2]-1, c0='ABCDEF'.indexOf(m[1]); FS.rows[i]=FS.rows[i]||[];
    v.forEach((x,j0)=>{ const j=j0+c0; if(typeof x==='string'&&x.startsWith('=')){ (FS.form[i]=FS.form[i]||[])[j]=x; FS.rows[i][j]=String(finExprValeur(x)).replace('.',','); }
      else if(typeof x==='number')FS.rows[i][j]=String(x).replace('.',',');
      else if(/^\\d{4}-\\d\\d-\\d\\d$/.test(x))FS.rows[i][j]=jj(x);
      else FS.rows[i][j]=x; }); };
  window.fetch=async(u,o)=>{ u=String(u); const rep=(j,c=200)=>({ok:c===200,status:c,json:async()=>j});
    if(!/sheets\\.googleapis\\.com/.test(u))return rep(null,404);
    const corps=o&&o.body?JSON.parse(o.body):null; FS.appels.push([u.replace(/^.*spreadsheets\\/[^/?:]+/,''),corps]);
    if(/fields=properties\\.locale/.test(u))return rep({properties:{locale:FS.locale},sheets:[{properties:{sheetId:FS.sheetId,title:FS.titre}},{properties:{sheetId:1,title:'Comptes'}}]});
    if(/fields=sheets\\.properties\\.title/.test(u))return rep({sheets:[{properties:{title:FS.titre}},{properties:{title:'Comptes'}}]});
    if(/fields=sheets\\(data/.test(u)){ const rs=[...u.matchAll(/ranges=([^&]+)/g)].map(m=>decodeURIComponent(m[1]));
      return rep({sheets:[{data:rs.map(x=>{ const i=+/!B(\\d+)/.exec(x)[1]-1; return {rowData:[{values:[{userEnteredFormat:{textFormat:{bold:!!FS.gras[i]}}}]}]}; })}]}); }
    if(/values:batchUpdate$/.test(u)){ corps.data.forEach(d=>ecrire(d.range,d.values[0])); return rep({}); }
    if(/:batchUpdate$/.test(u)){ appliquer(corps.requests); return rep({}); }
    if(/\\/values\\/Comptes/.test(u))return rep({values:[['Compte','INIT','2026'],['Compte Courant','0','0']]});
    if(/\\/values\\/Finances/.test(u)){ const f=/valueRenderOption=FORMULA/.test(u); return rep({values:FS.rows.map((r,i)=>r.map((c,j)=>f&&(FS.form[i]||[])[j]||c))}); }
    return rep(null,404); };
  accessToken='T'; finDebugInfo.financeSheet='Finances'; finDepenses=JSON.parse(FS0); window.ANNUL=[]; window.offerUndo=(m,fn)=>ANNUL.push({m,fn});`;
const BLOC=['```','Date | Description | Montant | Type | Compte | gras',
  '01/09/2026 | Pokemon | -120,4 | Pokémon | Compte Courant |',
  '08/09/2026 | Pokemon | =-9-3,5-7 | Pokémon | Compte Courant |',
  '25/09/2026 | Salaire | 3210,5 | Salaire | Compte Courant |',
  '25/09/2026 | Impôts |  | Impôts | Compte Courant |',
  '28/09/2026 | **Impôts (DGFIP)** | -48 | Impôts | Compte Courant |',
  '26/08/2026 | MyProtein | -55,1 | Sport | Compte Courant | gras',
  '05/10/2026 | AV | 110 | Salaire | Assurance Vie |',
  '32/13/2026 | Rien | -1 | Sortie | Compte Courant |',
  '10/10/2026 | Piège | =SOMME(A1:A3) | Sortie | Compte Courant |','```'].join('\n');
{ const {p,errs:e,ctx}=await ouvrir(b,'2026-12-22T10:00:00+01:00',COMPTES26);
  const o=await p.evaluate(async([sim,bloc])=>{ new Function(sim)();
    const out={}, att=ms=>new Promise(r=>setTimeout(r,ms));
    switchPage('finances'); await att(200);
    out.bouton=!!document.querySelector('#finAnnees .fin-imp-btn');
    finImpOuvrir(); document.getElementById('finImpTxt').value=bloc; finImpApercu(); await att(30);
    const tr=[...document.querySelectorAll('#finImpApercu tbody tr')];
    out.apercu=tr.length+'|'+document.querySelectorAll('#finImpApercu .fin-imp-err').length+'|'+(document.querySelector('#finImpApercu .fin-imp-err')||{}).textContent;
    out.deja=tr.filter(t=>t.classList.contains('deja')).map(t=>t.children[2].textContent+':'+t.querySelector('input').checked).join();
    out.ou=tr.map(t=>t.children[2].textContent+'→'+t.children[7].textContent).join(' ; ');
    out.go=document.getElementById('finImpGo').textContent;
    await finImpPlacer(); await att(300);
    out.ordre=FS.rows.slice(1).map(r=>r[0].slice(0,5)+' '+r[1]).join(' ; ');
    out.gras=FS.gras.map((g,i)=>g?FS.rows[i][1]:'').filter(Boolean).join();
    const ligne=d=>FS.rows.find(r=>r[1]===d)||[];
    out.somme=ligne('Pokemon').length&&FS.rows.filter(r=>r[1]==='Pokemon').map(r=>r[2]).join('/')+'|'+FS.form[FS.rows.findIndex(r=>r[0]==='08/09/2026')][2];
    out.impots=JSON.stringify(ligne('Impôts'));
    out.mois=[ligne('MyProtein')[5],ligne('Impôts (DGFIP)')[5],FS.rows[FS.rows.length-1][5]].join('|');
    out.inserts=FS.appels.filter(a=>a[1]&&a[1].requests&&a[1].requests[0].insertDimension)[0][1].requests.filter(q=>q.insertDimension).map(q=>q.insertDimension.range.startIndex+'+'+(q.insertDimension.range.endIndex-q.insertDimension.range.startIndex)).join();
    out.modale=document.getElementById('finImpModal').classList.contains('open');
    out.relu=finDepenses.length;
    await ANNUL[0].fn(); await att(200);
    out.annule=JSON.stringify(FS.rows)===FS0;
    return out;
  },[SIMULE('fr_FR',false),BLOC]);
  chk('Finances : un bouton « Placer des lignes » à côté des années',o.bouton===true);
  chk('L\'aperçu lit le bloc (en-tête, ``` et tableau ignorés), et dit ce qui ne se lit pas : une date impossible, une formule avec une fonction',
    /^7\|1\|.*date illisible.*montant illisible/.test(o.apercu),o.apercu);
  chk('...une ligne déjà dans le fichier (même date, même montant) est décochée',o.deja==='Pokemon:false'&&o.go==='Placer 6 lignes',JSON.stringify([o.deja,o.go]));
  chk('...et dit où va chaque ligne',/MyProtein→après 25\/08 Salaire/.test(o.ou)&&/AV→après 07\/09 AV/.test(o.ou),o.ou);
  chk('Chaque ligne se place à sa date, dans l\'ordre du fichier (une date mal saisie plus haut ne déroute rien)',
    o.ordre==='25/08 Salaire ; 26/08 MyProtein ; 28/09 Pokémon ; 31/08 Loto ; 01/09 Pokemon ; 07/09 AV ; 08/09 Pokemon ; 25/09 Salaire ; 25/09 Impôts ; 28/09 Impôts (DGFIP) ; 05/10 AV',o.ordre);
  chk('...les doutes en gras, et seulement eux (le gras de la ligne du dessus ne déborde pas)',o.gras==='MyProtein,AV,Impôts (DGFIP)',o.gras);
  chk('...une somme reste une formule, à la virgule du fichier',o.somme==='-120,4/-19,5|=-9-3,5-7',o.somme);
  chk('...la ligne Impôts sans montant',o.impots==='["25/09/2026","Impôts","","Impôts","Compte Courant","26 9 SEPT"]',o.impots);
  chk('...la colonne Mois au format du fichier, même pour un mois qu\'il n\'a pas encore',o.mois==='26 8 AOUT|26 9 SEPT|26 10 OCT',o.mois);
  chk('...insérées du bas vers le haut, en deux paquets',o.inserts==='6+5,2+1',o.inserts);
  chk('...la fenêtre se ferme et la page se relit',o.modale===false&&o.relu===12,JSON.stringify([o.modale,o.relu]));
  chk('Annuler retire les lignes posées',o.annule===true);
  const o2=await p.evaluate(async([sim])=>{ new Function(sim)();
    const att=ms=>new Promise(r=>setTimeout(r,ms)), out={};
    finImpOuvrir(); document.getElementById('finImpTxt').value='08/09/2026 | Pokemon | =-9-3,5-7 | Pokémon | Compte Courant |\n12/09/2026 | Pizza | -20 | Sortie | Compte Courant |'; finImpApercu();
    await finImpPlacer(); await att(300);
    const i=FS.rows.findIndex(r=>r[0]==='08/09/2026');
    out.formule=FS.form[i][2];
    const q=FS.appels.filter(a=>a[1]&&a[1].requests&&a[1].requests.some(x=>x.copyPaste))[0];
    out.copie=q?q[1].requests.filter(x=>x.copyPaste).length:0;
    out.mois=FS.form[i][5]+'|'+FS.form[i+1][5];
    out.plages=FS.appels.filter(a=>/values:batchUpdate/.test(a[0]))[0][1].data.map(d=>d.range).join();
    // Le fichier a changé avant l'annulation : on ne touche à rien.
    FS.rows[i][1]='Modifiée'; const avant=FS.rows.length; await ANNUL[0].fn(); await att(100);
    out.prudent=FS.rows.length===avant;
    return out;
  },[SIMULE('en_US',true)]);
  chk('Un fichier en anglais : la somme prend le point',o2.formule==='=-9-3.5-7',o2.formule);
  chk('...une colonne Mois en formule : la formule est recopiée sur la nouvelle ligne',o2.copie===2&&o2.mois==='=LIBMOIS(A7)|=LIBMOIS(A8)'&&/A7:E7.*A8:E8/.test(o2.plages),JSON.stringify(o2));
  chk('...et l\'annulation ne touche à rien si le fichier a changé entre-temps',o2.prudent===true);
  errs.push(...e); await ctx.close(); }

console.log('=== 5 bis. CE QUE JARVIS A LU SUR UNE CAPTURE ===');
{ const {p,errs:e,ctx}=await ouvrir(b,'2026-12-22T10:00:00+01:00',COMPTES26);
  const o=await p.evaluate(async([sim])=>{ new Function(sim)();
    const att=ms=>new Promise(r=>setTimeout(r,ms)), out={}, et=()=>FC_PHOTO.lignes.map(x=>x.nom+':'+x.statut).join(), bande=()=>document.getElementById('fcPhoto').textContent.replace(/[\u00a0\u202f]/g,' ');
    FC_PHOTO.lignes=[]; switchPage('finances'); await att(200); out.vide=bande();
    const L=[{date:'2026-09-08',libelle:'CARTE 07/09 BOULANGERIE | N°12',nom:'Boulangerie',montant:-4.2},{date:'2026-09-01',libelle:'CARTE CB POKEMON CENTER',nom:'Pokemon Center',montant:-120.4},{date:'2026-09-25',libelle:'VIR SALAIRE',nom:'Salaire',montant:3210.5,compte:'Assurance'}];
    out.dit=await JV_OPS.finances({id:'9'},{lignes:L}); out.redit=await JV_OPS.finances({id:'9'},{lignes:L}); out.double=await JV_OPS.finances({id:'10'},{lignes:[L[0],{...L[0]}]}); out.bande=bande(); out.n=FC_PHOTO.lignes.length; out.annule=await JV_OPS.annuler({id:'11'},{ref:'10'},[{id:'10',type:'finances',donnees:'{}'}]); out.apresAnnule=et();
    let sig=[]; fcSignaux((id,c,t)=>sig.push(t)); out.signal=sig[0]; out.fichier=JSON.stringify(FS.rows)===FS0;
    fcPhotoPlacer(); await att(30); const tr=()=>[...document.querySelectorAll('#finImpApercu tbody tr')]; out.bloc=document.getElementById('finImpTxt').value; out.deja=tr().filter(t=>t.classList.contains('deja')&&!t.querySelector('input').checked).map(t=>t.children[2].querySelector('input').value).join(); finImpFermer(); await att(30); out.ferme=et();
    // Il corrige le nom et le type avant de placer : c'est ce qui se retient.
    fcPhotoPlacer(); await att(30); out.mode=[getComputedStyle(document.querySelector('.fin-imp-saisie')).display,document.querySelectorAll('#finTypes option').length>1,document.getElementById('finImpResume').textContent].join('|');
    const met=(k,v)=>{ const e=document.getElementById('finPh_'+k+'1'); e.value=v; e.dispatchEvent(new Event('change')); }; met('desc',''); out.vide2=document.getElementById('finPh_desc1').value; met('desc','Pain'); met('type','Courses'); out.sur=document.getElementById('finImpResume').textContent; await finImpPlacer(); await att(300);
    finImpOuvrir(); out.mode2=getComputedStyle(document.querySelector('.fin-imp-saisie')).display; finImpFermer();
    out.ligne=(FS.rows.find(r=>r[1]==='Pain')||[]).join('|'); out.places=FC_PHOTO.lignes.map(x=>x.statut+':'+x.desc+':'+x.type).join(' ; '); out.bande2=bande();
    await JV_OPS.finances({id:'12'},{lignes:[{date:'2026-09-15',libelle:'CARTE 14/09 BOULANGERIE | N°12',nom:'Boulangerie',montant:-3}]}); fcPhotoPlacer(); out.retenu=document.getElementById('finImpTxt').value; finImpFermer();
    await fcPhotoJeter(); out.jete=bande()+'|'+et(); await ANNUL[ANNUL.length-1].fn(); out.rejete=et();
    await ANNUL[0].fn(); await att(200); out.defait=(JSON.stringify(FS.rows)===FS0)+'|'+et();
    return out;
  },[SIMULE('fr_FR',false)]);
  chk('Une capture lue : ses opérations attendent, rien n\'est écrit dans le fichier',o.vide===''&&/3 opérations/.test(o.dit)&&o.fichier&&/4 opérations à placer/.test(o.bande)&&/Compta : 3 opérations à placer/.test(o.signal),JSON.stringify([o.dit,o.bande,o.signal]));
  chk('...la même demande deux fois : rien de plus ; une capture qui en recouvre une autre : seulement ce qui est nouveau',o.redit===''&&o.n===4&&/une opération/.test(o.double),JSON.stringify([o.redit,o.n,o.double]));
  chk('...« annule » retire celles de cette capture, pas les autres',/retirées/.test(o.annule)&&/Boulangerie:attente,Pokemon Center:attente,Salaire:attente,Boulangerie:jete/.test(o.apresAnnule),o.apresAnnule);
  chk('L\'aperçu : le type repris du fichier quand le commerçant y est, sinon le doute en gras',o.bloc.split('\n').join(' ; ')==='01/09/2026 | Pokémon | -120,4 | Pokémon | Compte Courant | ; 08/09/2026 | Boulangerie | -4,2 |  | Compte Courant | gras ; 25/09/2026 | Salaire | 3210,5 | Salaire | Assurance Vie |',o.bloc);
  chk('...une opération déjà dans le fichier est décochée ; refermer ne perd rien',o.deja==='Pokémon'&&/^Boulangerie:attente,Pokemon Center:attente,Salaire:attente/.test(o.ferme),JSON.stringify([o.deja,o.ferme]));
  chk('...le nom et le type se corrigent dans la liste, sans toucher au texte',/^none\|true\|.*1 en gras/.test(o.mode)&&o.vide2==='Boulangerie'&&!/gras/.test(o.sur)&&o.mode2!=='none',JSON.stringify([o.mode,o.vide2,o.sur,o.mode2]));
  chk('Placées : la correction est dans le fichier et la bande disparaît',/^08\/09\/2026\|Pain\|-4,2\|Courses\|Compte Courant/.test(o.ligne)&&o.bande2===''&&/place:Pain:Courses ; place:: ; place:Salaire:Salaire/.test(o.places),JSON.stringify([o.ligne,o.places,o.bande2]));
  chk('...la fois suivante, le même commerçant garde ce nom et ce type',o.retenu==='15/09/2026 | Pain | -3 | Courses | Compte Courant |',o.retenu);
  chk('« Oublier » s\'annule',/\|.*jete$/.test(o.jete)&&/attente$/.test(o.rejete),JSON.stringify([o.jete,o.rejete]));
  chk('Annuler le placement remet le fichier, et les opérations en attente',/^true\|Boulangerie:attente,Pokemon Center:attente,Salaire:attente/.test(o.defait),o.defait);
  errs.push(...e); await ctx.close(); }

console.log('=== 6. CORRIGER DES LIGNES DÉJÀ DANS LE FICHIER ===');
{ const {p,errs:e,ctx}=await ouvrir(b,'2026-12-22T10:00:00+01:00',COMPTES26);
  const o=await p.evaluate(async([sim])=>{ new Function(sim)();
    const att=ms=>new Promise(r=>setTimeout(r,ms)), out={};
    FS.rows.push(['03/11/2026','Abonnement PayPal','-8,49','SW/Jeux','Compte Courant','26 11 NOV'],['10/11/2026','Abonnement PayPal','-11,49','SW/Jeux','Compte Courant','26 11 NOV']);
    FS.form.push([],[]); FS.gras.push(true,true); FS0=JSON.stringify(FS.rows); finDepenses=JSON.parse(FS0);
    finImpOuvrir(); document.getElementById('finImpTxt').value=['03/11/2026 | Google Health Premium | -8,49 | Sport | Compte Courant | remplace',
      '10/11/2026 | WoW | -11,49 | SW/Jeux | Compte Courant | remplace','05/11/2026 | Pizza | -20 | Sortie | Compte Courant |',
      '02/09/2026 | Pokemon | -5 | Pokémon | Compte Courant | gras','04/11/2026 | Rien | -1,23 | Sortie | Compte Courant | remplace',
      '12/11/2026 | Sans montant |  | Sortie | Compte Courant | remplace'].join('\n');
    finImpApercu(); await att(30);
    const tr=[...document.querySelectorAll('#finImpApercu tbody tr')];
    out.err=document.querySelectorAll('#finImpApercu .fin-imp-err').length+'|'+/il faut son montant/.test(document.getElementById('finImpApercu').textContent);
    out.ou=tr.map(t=>t.children[2].textContent+'→'+t.children[7].textContent).join(' ; ');
    const rien=tr.find(t=>t.children[2].textContent==='Rien'); out.rien=rien.classList.contains('deja')+'|'+rien.querySelector('input').disabled+'|'+rien.querySelector('input').checked;
    out.resume=document.getElementById('finImpResume').textContent+'|'+document.getElementById('finImpGo').textContent;
    await finImpPlacer(); await att(300);
    const l=d=>FS.rows.findIndex(r=>r[0]===d&&r[2]!=='-20'&&r[2]!=='-5');
    const i1=l('03/11/2026'), i2=l('10/11/2026');
    out.corrige=[FS.rows[i1].join('|'),FS.gras[i1],FS.rows[i2].join('|'),FS.gras[i2]].join(' ; ');
    out.ordre=FS.rows.slice(1).map(r=>r[0].slice(0,5)+' '+r[1]).join(' ; ');
    out.lignes=FS.rows.length;
    await ANNUL[0].fn(); await att(200);
    out.annule=(JSON.stringify(FS.rows)===FS0)+'|'+FS.gras.slice(-2).join();
    return out;
  },[SIMULE('fr_FR',false)]);
  chk('Correction : « remplace » vise la ligne de même date et de même montant, et le dit dans l\'aperçu',
    /Google Health Premium→remplace la ligne 7 : « Abonnement PayPal » · SW\/Jeux/.test(o.ou)&&/WoW→remplace la ligne 8/.test(o.ou),o.ou);
  chk('...rien à remplacer : la ligne est grisée et ne peut pas être cochée ; sans montant, elle ne se lit pas',
    o.rien==='true|true|false'&&o.err==='1|true',JSON.stringify([o.rien,o.err]));
  chk('...le résumé et le bouton comptent ajouts et corrections',o.resume==='2 lignes à placer · 2 à corriger · 1 en gras (doute)|Placer 2 · corriger 2',o.resume);
  chk('...la ligne est renommée (description, type, compte), le montant et la date ne bougent pas, le gras s\'en va',
    o.corrige==='03/11/2026|Google Health Premium|-8,49|Sport|Compte Courant|26 11 NOV ; false ; 10/11/2026|WoW|-11,49|SW/Jeux|Compte Courant|26 11 NOV ; false',o.corrige);
  chk('...même quand des lignes s\'insèrent au-dessus dans le même envoi',
    o.ordre==='25/08 Salaire ; 28/09 Pokémon ; 31/08 Loto ; 01/09 Pokemon ; 02/09 Pokemon ; 07/09 AV ; 03/11 Google Health Premium ; 05/11 Pizza ; 10/11 WoW'&&o.lignes===10,o.ordre);
  chk('Annuler remet les noms, le gras d\'avant, et retire les lignes ajoutées',o.annule==='true|true,true',o.annule);
  errs.push(...e); await ctx.close(); }

console.log('=== 7. LE TABLEAU DE BORD : SANS CRYPTO NI WINAMAX, AVEC LES CARTES ===');
{ const AVEC=[['Compte','INIT','2026'],['Compte Courant','100','200'],['Crypto','2000','0'],['PEA','1000','1100'],['Winamax','0','50'],['','',''],['TOTAL','3100','1350']];
  const {p,errs:e,ctx}=await ouvrir(b,'2026-12-22T10:00:00+01:00',AVEC);
  const o=await p.evaluate(async()=>{
    const att=ms=>new Promise(r=>setTimeout(r,ms)), out={};
    finDepenses=[['Date','Description','Montant','Type','Compte','Mois'],['10/03/2026','Salaire -> Crypto','1800','Salaire','Crypto','26 3 MARS'],
      ['12/03/2026','Pizza','-20','Sortie','Compte Courant','26 3 MARS'],['13/08/2026','Retrait Crypto','-3700','Interne','Crypto','26 8 AOUT']];
    // Quatre cartes : une saisie en 2026, une saisie en 2025 (et notée 15 € fin 2025),
    // un cadeau (« Noé ») et une vendue — ces deux-là ne comptent pas.
    const C=(id,o)=>({id,section:'',nom:id,url:'',prix:5,vente:null,tags:['Wizard'],image:'',drive_id:'',ref:'',cote:null,ordre:1,etat:'',raison:'',created_at:'2026-03-01',updated_at:'2026-03-01',langue:'fr',case:'',condition:'NM',commentaire:'',statut:'',vendue_prix:null,vendue_le:'',...o});
    cartes=[C('A',{vente:50}),C('B',{cote:20,created_at:'2025-06-01'}),C('N',{vente:100,tags:['Noé']})];
    cartesVendues=[C('V',{vente:300,statut:'vendue',vendue_prix:300,vendue_le:'2026-10-01'})]; cartesLoaded=true;
    caHistPoser({carte:'B',date:'2025-12-20',vente:15,cote:null,etat:'NM',source:'fiche',nom:'B',updated_at:''});
    finAnnee=2026; await renderFinancesPage(); await att(150);
    const cartesC=[...document.querySelectorAll('#finAccounts .fin-account')];
    out.comptes=cartesC.map(x=>x.querySelector('.fin-account-name').textContent).join(',');
    const pk=cartesC.find(x=>x.querySelector('.fin-account-name').textContent==='Pokémon');
    out.pokemon=pk?[pk.querySelector('.fin-account-val').textContent,pk.querySelector('.fin-account-delta').textContent,pk.textContent.replace(/\s+/g,' ')].join(' | '):'';
    out.repartition=[...document.querySelectorAll('#finPatri span[title]')].map(x=>x.textContent).join(',');
    out.total=document.querySelector('#finBanner .fin-kpi-val').textContent.replace(/[\u202f\u00a0]/g,' ');
    out.table=document.getElementById('finTable').textContent;
    pk.click(); await att(150); out.page=curPage;
    return out;
  });
  chk('Tableau de bord : plus de compte Crypto ni Winamax ; un compte Pokémon',o.comptes==='Compte Courant,PEA,Pokémon',o.comptes);
  chk('...Pokémon vaut l\'estimation des cartes (mon prix, sinon la cote), sans le cadeau ni la vendue',/^70 € \| \+55 € \(\+366,7 ?%\)/.test(o.pokemon.replace(/[\u202f\u00a0]/g,' '))&&/Réf\. : 15 €/.test(o.pokemon.replace(/[\u202f\u00a0]/g,' '))&&/2 cartes estimées/.test(o.pokemon),o.pokemon);
  chk('...il entre dans le patrimoine et sa répartition',o.total==='1 150 €'&&/Pokémon/.test(o.repartition),JSON.stringify([o.total,o.repartition]));
  chk('...les mouvements passés par Crypto ne sont plus dans la page',!/Crypto/.test(o.table)&&/Pizza/.test(o.table),o.table.slice(0,200));
  chk('...un clic sur le compte Pokémon ouvre les Cartes',o.page==='cartes',o.page);
  errs.push(...e); await ctx.close(); }

console.log('=== 8. LES PLUS-VALUES DE L\'ANNÉE, À CÔTÉ DU GIF ===');
{ const PLA=[['Compte','INIT','2025','2026'],['Compte Courant','100','150','200'],['PEA','4000','5000','5300'],['PEE ADP','9000','10000','10800'],['Livret A','10','10','30'],['Assurance Vie','0','1000','950'],['','','',''],['TOTAL','','','']];
  const {p,errs:e,ctx}=await ouvrir(b,'2026-12-22T10:00:00+01:00',PLA);
  const o=await p.evaluate(async()=>{
    const att=ms=>new Promise(r=>setTimeout(r,ms)), out={}, lire=()=>{ const x=document.querySelector('#finAccounts .fin-pv'); return x?x.textContent.replace(/\s+/g,' ').replace(/[\u202f\u00a0]/g,' ').trim():''; };
    finDepenses=[['Date','Description','Montant','Type','Compte','Mois'],
      ['31/12/2025','Mise à jour','150','Plus-value','PEA','25 12 DEC'],
      ['12/03/2026','Pizza','-20','Sortie','Compte Courant','26 3 MARS'],
      ['31/12/2026','Mise à jour PEA','300','Plus-value','PEA','26 12 DEC'],
      ['31/12/2026','Mise à jour PEE','800','Plus-value','PEE ADP','26 12 DEC'],
      ['31/12/2026','Intérêts','20','plus value','Livret A','26 12 DEC'],
      ['31/12/2026','Mise à jour AV','-50','Moins-value','Assurance Vie','26 12 DEC']];
    cartes=[]; cartesLoaded=true; finAnnee=2026; await renderFinancesPage(); await att(150);
    out.y26=lire(); out.place=!!document.querySelector('#finAccounts .fin-accounts-wrap > .fin-accounts + .fin-pv + .fin-accounts-gif');
    out.couleur=document.querySelector('#finAccounts .fin-pv-v').className;
    finChoisirAnnee(2025); await att(150); out.y25=lire();
    finDepenses=finDepenses.filter(r=>!/value/i.test(r[3])); finChoisirAnnee(2026); await att(150); out.vide=lire();
    return out;
  });
  chk('L\'encart « Plus-value Bourse » est entre les comptes et le gif, à sa gauche',o.place===true);
  chk('...la somme des lignes « Plus-value » de l\'année (moins-values comprises), en vert',/^Plus-value Bourse 2026 \+1 070 € /.test(o.y26)&&o.couleur==='fin-pv-v gain',JSON.stringify([o.y26,o.couleur]));
  chk('...rapportée à la valeur de ces comptes en début d\'année, avec le nombre de lignes',/\+8,1 % sur ces comptes · 4 lignes « Plus-value »/.test(o.y26),o.y26);
  chk('...compte par compte, du plus gros au plus petit',/PEE ADP ?\+800 € ?PEA ?\+300 € ?Assurance Vie ?−50 € ?Livret A ?\+20 €$/.test(o.y26),o.y26);
  chk('...chaque année les siennes',/^Plus-value Bourse 2025 \+150 € /.test(o.y25)&&/\+3,8 % sur ces comptes · 1 ligne « Plus-value » PEA ?\+150 €$/.test(o.y25),o.y25);
  chk('...et sans ligne, il dit quoi saisir',/^Plus-value Bourse 2026 ?— ?Les lignes de Type « Plus-value », en fin d'année/.test(o.vide),o.vide);
  errs.push(...e); await ctx.close(); }

console.log('=== 9. L\'ANALYSE DE L\'ANNÉE ET LES TRANSACTIONS (FILTRES, TRI) ===');
{ const AN=[['Compte','INIT','2026'],['Compte Courant','1000','2365'],['PEE ADP','5000','6800'],['','',''],['TOTAL','','']];
  const {p,errs:e,ctx}=await ouvrir(b,'2026-03-20T10:00:00+01:00',AN);
  const o=await p.evaluate(async()=>{
    const att=ms=>new Promise(r=>setTimeout(r,ms)), out={}, txt=el=>el?el.innerText.replace(/\s+/g,' ').replace(/[\u202f\u00a0]/g,' ').trim():'';
    const L=[['Date','Description','Montant','Type','Compte','Mois']];
    const add=(d,desc,v,t,c)=>L.push([d,desc,String(v).replace('.',','),t,c||'Compte Courant','26 '+(+d.slice(3,5))+' X']);
    add('05/01/2026','Loyer',-1000,'Loyer'); add('25/01/2026','Salaire',3000,'Salaire'); add('12/01/2026','Pizza',-30,'Sortie');
    add('05/02/2026','Loyer',-1000,'Loyer'); add('25/02/2026','Salaire',3000,'Salaire'); add('14/02/2026','Poker',-200,'Poker');
    add('02/03/2026','Intéressement',1500,'Int/Particip','PEE ADP'); add('03/03/2026','McDo',-15,'Sortie');
    add('10/03/2026','Retrait Crypto',-3700,'Interne'); add('31/03/2026','Mise à jour',300,'Plus-value','PEE ADP');
    for(let i=0;i<150;i++)add('15/03/2026','Café '+i,-1,'Cantine');
    finDepenses=L; cartes=[]; cartesLoaded=true; finAnnee=2026; switchPage('finances'); await att(100); await renderFinancesPage(); await att(150);
    out.kpis=[...document.querySelectorAll('.fin-an-kpi')].map(txt).join(' | ');
    out.mois=[...document.querySelectorAll('.fin-mois tbody tr')].map(txt).join(' | ')+' || '+txt(document.querySelector('.fin-mois tfoot tr'));
    out.cats=[...document.querySelectorAll('.fin-cat-l')].map(x=>txt(x.querySelector('.fin-cat-n'))+' '+txt(x.querySelector('.fin-cat-v'))+' '+txt(x.querySelector('.fin-cat-p'))).join(' | ');
    out.courbe=document.getElementById('finChartArea').innerHTML.length>200;
    const lignes=()=>[...document.querySelectorAll('#finTxCorps tbody tr')];
    out.debut=lignes().length+'|'+txt(document.querySelector('.fin-tx-res'))+'|'+!!document.querySelector('.fin-tx-plus');
    out.premiere=txt(lignes()[0]);
    const pl=()=>['finPatri','finMilestone'].map(x=>document.getElementById(x).classList.contains('plie')?'r':'o').join(''); out.plis=[pl(),txt(document.querySelector('#finPatri .fin-pli'))]; document.querySelector('#finPatri .fin-pli').click(); await renderFinancesPage(); out.plis.push(pl()); finPlier('finPatri');
    // Un mois cliqué dans le mois par mois filtre les transactions.
    document.querySelectorAll('.fin-mois tbody tr')[1].click(); await att(50);
    out.fevrier=lignes().map(t=>txt(t.children[1])).join(',')+'|'+document.querySelectorAll('.fin-mois tbody tr')[1].classList.contains('on');
    // Un poste cliqué aussi (le mois reste).
    finTxFiltrer({mois:''}); [...document.querySelectorAll('.fin-cat-l')].find(x=>/Sortie/.test(x.textContent)).click(); await att(50);
    out.sortie=lignes().map(t=>txt(t.children[1])).join(',');
    // Tri par montant, puis inverse ; recherche ; sens ; compte.
    finTxFiltrer({cat:''}); document.querySelector('.fin-tx-th:last-child').click(); await att(30);
    out.triMontant=txt(lignes()[0].children[1])+'|'+txt(document.querySelector('.fin-tx-th.on'));
    document.querySelector('.fin-tx-th:last-child').click(); await att(30); out.triInverse=txt(lignes()[0].children[1]);
    finTxRecherche('loy'); await att(250); out.recherche=lignes().length+'|'+txt(document.querySelector('.fin-tx-res'));
    document.getElementById('finTxQ').value=''; finTxRecherche(''); await att(200);
    finTxFiltrer({sens:'rent'}); out.rentrees=lignes().map(t=>txt(t.children[1])).join(',');
    finTxFiltrer({sens:'',compte:'PEE ADP'}); out.compte=lignes().length;
    finTxFiltrer({compte:''}); finTxTrier('date'); document.querySelector('.fin-tx-plus .ca-lienbtn').click(); await att(30); out.tout=lignes().length;
    // L'effacement remet tout.
    finTxFiltrer({cat:'Loyer'}); document.querySelector('.fin-tx-res .ca-lienbtn').click(); await att(30); out.efface=txt(document.querySelector('.fin-tx-res')).split(' · ')[0];
    return out;
  });
  chk('Analyse : rentrées, dépenses, épargne et plus gros poste, sans les mouvements internes ni les plus-values',
    o.kpis==='RENTRÉES 2026 7 500 € moy. 2 911 €/mois | DÉPENSES 2026 2 395 € moy. 930 €/mois | ÉPARGNE 2026 +5 105 € taux d\'épargne 68 % | PLUS GROS POSTE Loyer 2 000 € · 84 % des dépenses',o.kpis);
  chk('...le mois par mois jusqu\'au mois en cours, et le total',
    o.mois==='Janvier 3 000 € 1 030 € +1 970 € 66 % | Février 3 000 € 1 200 € +1 800 € 60 % | Mars 1 500 € 165 € +1 335 € 89 % || 2026 7 500 € 2 395 € +5 105 € 68 %',o.mois);
  chk('...les postes de dépense du plus gros au plus petit, avec leur part',o.cats==='Loyer 2 000 € 84 % | Poker 200 € 8 % | Cantine 150 € 6 % | Sortie 45 € 2 %',o.cats);
  chk('...et la courbe du patrimoine',o.courbe===true);
  chk('Transactions : 25 d\'abord, le total de ce qui est filtré, de quoi voir la suite',/^25\|160 transactions · sorties 6 095 € · entrées 7 800 €/.test(o.debut)&&/\|true$/.test(o.debut),o.debut);
  chk('Patrimoine et objectif repliés, l\'essentiel sur la ligne ; ouvrir se retient',o.plis[0]==='rr'&&/PATRIMOINE .*€ en 2026/i.test(o.plis[1])&&o.plis[2]==='or',JSON.stringify(o.plis));
  chk('...les plus récentes d\'abord, la date en jj/mm/aaaa',/^31\/03\/2026 Mise à jour/.test(o.premiere),o.premiere);
  chk('...un mois cliqué dans le mois par mois les filtre (et s\'allume)',o.fevrier==='Salaire,Poker,Loyer|true',o.fevrier);
  chk('...un poste cliqué aussi',o.sortie==='McDo,Pizza',o.sortie);
  chk('...tri par montant (le plus grand d\'abord), puis inversé',o.triMontant==='Salaire|MONTANT ↓'&&o.triInverse==='Retrait Crypto',JSON.stringify([o.triMontant,o.triInverse]));
  chk('...recherche, sens, compte',/^2\|2 transactions/.test(o.recherche)&&o.rentrees==='Mise à jour,Intéressement,Salaire,Salaire'&&o.compte===2,JSON.stringify([o.recherche,o.rentrees,o.compte]));
  chk('...tout afficher, puis effacer les filtres',o.tout===160&&o.efface==='160 transactions',JSON.stringify([o.tout,o.efface]));
  errs.push(...e); await ctx.close(); }

console.log('=== 10. POKÉMON : 2027 PART DE LA FIN 2026 ===');
{ const {p,errs:e,ctx}=await ouvrir(b,'2027-02-10T10:00:00+01:00',[['Compte','INIT','2026'],['Compte Courant','100','100']]);
  const o=await p.evaluate(async()=>{
    const att=ms=>new Promise(r=>setTimeout(r,ms)), out={};
    finDepenses=[['Date','Description','Montant','Type','Compte','Mois'],['20/01/2027','Vente carte','300','Pokémon','Compte Courant','27 1 JAN']];
    const C=(id,o)=>({id,section:'',nom:id,url:'',prix:5,vente:null,tags:['W'],image:'',drive_id:'',ref:'',cote:null,ordre:1,etat:'',raison:'',created_at:'2026-03-01',updated_at:'2026-03-01',langue:'fr',case:'',condition:'NM',commentaire:'',statut:'',vendue_prix:null,vendue_le:'',...o});
    // A : 40 € fin 2026, 50 € aujourd'hui. S : 300 € fin 2026, vendue en janvier 2027.
    // N : un cadeau. D : achetée en 2027.
    cartes=[C('A',{vente:50}),C('N',{vente:999,tags:['Noé']}),C('D',{cote:20,created_at:'2027-01-10'})];
    cartesVendues=[C('S',{vente:300,statut:'vendue',vendue_prix:300,vendue_le:'2027-01-20',created_at:'2026-05-01'})]; cartesLoaded=true;
    caHistPoser({carte:'A',date:'2026-12-20',vente:40,cote:null,etat:'NM',source:'fiche',nom:'A',updated_at:''});
    caHistPoser({carte:'S',date:'2026-12-01',vente:300,cote:null,etat:'NM',source:'fiche',nom:'S',updated_at:''});
    const pk=a=>{ const c=finPokemonCompte(a); return c?`${c.initial}→${c.current} (${c.type})`:'—'; };
    out.y27=pk(2027); out.y26=pk(2026);
    const cc=a=>{ const c=parseComptes(a).find(x=>x.name==='Compte Courant'); return `${c.initial}→${c.current}`; };
    out.cc27=cc(2027);
    finAnnee=2027; switchPage('finances'); await att(100); await renderFinancesPage(); await att(150);
    out.pv=document.querySelectorAll('#finBanner .fin-kpi-val')[1].textContent.replace(/[\u202f\u00a0]/g,' ');
    return out;
  });
  chk('Pokémon fin 2026 = le début 2027 (la carte vendue en 2027 y est encore)',o.y26==='0→340 (2 cartes estimées)'&&/^340→70 /.test(o.y27),JSON.stringify(o));
  chk('...en 2027 : les cartes qu\'on a (pas la vendue, pas le cadeau), au prix du jour',/^340→70 \(2 cartes estimées\)$/.test(o.y27),o.y27);
  chk('...la vente entre sur le Compte Courant : la plus-value 2027 ne la compte pas deux fois',o.cc27==='100→400'&&o.pv==='+30 €',JSON.stringify([o.cc27,o.pv]));
  errs.push(...e); await ctx.close(); }

chk('Aucune erreur JS',errs.length===0,errs.join(' | '));
await b.close();
const ko=R.filter(x=>!x[1]);
R.forEach(([n,ok,d])=>console.log((ok?'  ✓ ':'  ✗ ')+n+(ok?'':' → '+d)));
console.log(`\n${R.length-ko.length}/${R.length}`);
process.exit(ko.length?1:0);
})();
