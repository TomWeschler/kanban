// ── Finances : un onglet par année ────────────────────────────────────────
// Un fichier rangé par année (« 2026 », « 2027 »…) : le placement des lignes
// dans l'onglet de leur année, et la création d'un onglet qui manque (avec
// sa colonne dans Comptes). Le classeur est SIMULÉ, onglets compris :
// création, copie, renommage (les formules suivent), suppression, lignes et
// colonnes, copier-coller, gras, listes. Données fictives.
// Lancer : python3 -m http.server 8899 --bind 127.0.0.1, puis node tests/financesformat.js
const {chromium}=require('playwright');
const NAVIGATEUR=process.env.PW_CHROME||['/opt/pw-browsers/chromium','/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(x=>require('fs').existsSync(x));
const R=[];const chk=(n,ok,d='')=>R.push([n,ok,d]);

// Le simulateur, injecté dans la page.
const SIMULATEUR=()=>{
  const S=window.SS={locale:'fr_FR',appels:[],larg:{},valid:{},sheets:[]};
  const feuille=(id,title,rows,form)=>({sheetId:id,title,hidden:false,rows,form:form||rows.map(()=>[]),gras:rows.map(()=>false)});
  S.sheets.push(feuille(1,'Dashboard',[['',''],['',''],['',''],['TOTAL','100']]));
  S.sheets.push(feuille(2,'Finances',[['Date','Description','Montant','Type','Compte','Mois'],
    ['05/01/2026','Coiffeur','-20','Coiffeur','Compte Courant','26 1 JAN'],
    ['25/01/2026','Salaire','3000','Salaire','Compte Courant','26 1 JAN'],
    ['08/09/2026','Pokemon','-19,5','Pokémon','Compte Courant','26 9 SEPT'],
    ['03/11/2026','Google Health Premium','-8,49','Sport','Compte Courant','26 11 NOV']]));
  S.sheets[1].form[3]=[,,'=-9-3,5-7']; S.sheets[1].gras[4]=true;
  S.sheets.push(feuille(3,'Catégorie',[['Type'],['Pokémon'],['Sport'],['Salaire']]));
  S.sheets.push(feuille(4,'Comptes',[['Compte','INIT','2026'],['Compte Courant','100','3061,5'],['Assurance Vie','0','0'],[],['TOTAL','100','3061,5']],
    [[],[,,'=B2+SUMIF(Finances!E:E;A2;Finances!C:C)'],[,,'=B3+SUMIF(Finances!E:E;A3;Finances!C:C)'],[],[,,'=SUM(C2:C4)']]));
  S.par=t=>S.sheets.find(x=>x.title===t); S.parId=id=>S.sheets.find(x=>x.sheetId===id);
  const jj=iso=>iso.slice(8,10)+'/'+iso.slice(5,7)+'/'+iso.slice(0,4);
  const titreDe=plage=>{ const m=/^'((?:[^']|'')+)'!|^([^!]+)!/.exec(plage); return m[1]!=null?m[1].replace(/''/g,"'"):m[2]; };
  const cellule=plage=>{ const m=/!([A-Z]+)(\d+)/.exec(plage); let c=0; for(const ch of m[1])c=c*26+ch.charCodeAt(0)-64; return {c:c-1,r:+m[2]-1}; };
  const poser=(sh,r,c,x)=>{ while(sh.rows.length<=r){ sh.rows.push([]); sh.form.push([]); sh.gras.push(false); }
    const row=sh.rows[r]; while(row.length<c)row.push('');
    if(typeof x==='string'&&x.startsWith('=')){ (sh.form[r]=sh.form[r]||[])[c]=x; row[c]=/^=[\d,.+\-]+$/.test(x)?String(finExprValeur(x)).replace('.',','):'0'; }
    else { if(sh.form[r])delete sh.form[r][c]; row[c]=typeof x==='number'?String(x).replace('.',','):/^\d{4}-\d\d-\d\d$/.test(x)?jj(x):x; } };
  const vider=sh=>{ while(sh.rows.length&&!sh.rows[sh.rows.length-1].some(c=>c!=='')){ sh.rows.pop(); sh.form.pop(); sh.gras.pop(); } };
  const decale=(f,dr)=>f.replace(/([A-Z]+)(\d+)/g,(m,c,n)=>c+(+n+dr));
  const appliquer=q=>{
    if(q.addSheet){ const p=q.addSheet.properties; S.sheets.splice(Math.min(p.index??S.sheets.length,S.sheets.length),0,{sheetId:p.sheetId,title:p.title,hidden:false,rows:[],form:[],gras:[]}); }
    else if(q.duplicateSheet){ const d=q.duplicateSheet, src=S.parId(d.sourceSheetId);
      S.sheets.splice(d.insertSheetIndex,0,{sheetId:d.newSheetId,title:d.newSheetName,hidden:false,rows:JSON.parse(JSON.stringify(src.rows)),form:JSON.parse(JSON.stringify(src.form)),gras:src.gras.slice()}); }
    else if(q.updateSheetProperties){ const p=q.updateSheetProperties.properties, sh=S.parId(p.sheetId);
      if(/title/.test(q.updateSheetProperties.fields)){ const ancien=sh.title; sh.title=p.title;
        // Comme Sheets : les formules qui lisaient l'onglet suivent son nouveau nom.
        const q2=t=>/^[A-Za-z_]\w*$/.test(t)&&!/^\d/.test(t)?t:`'${t}'`;
        S.sheets.forEach(x=>x.form.forEach(r=>r&&r.forEach((f,j)=>{ if(f)r[j]=f.split(`${q2(ancien)}!`).join(`${q2(p.title)}!`).split(`'${ancien}'!`).join(`${q2(p.title)}!`); }))); }
      if(/hidden/.test(q.updateSheetProperties.fields))sh.hidden=p.hidden; }
    else if(q.deleteSheet){ S.sheets.splice(S.sheets.findIndex(x=>x.sheetId===q.deleteSheet.sheetId),1); }
    else if(q.insertDimension){ const g=q.insertDimension.range, sh=S.parId(g.sheetId), k=g.endIndex-g.startIndex;
      if(g.dimension==='ROWS'){ const b=sh.gras[q.insertDimension.inheritFromBefore?g.startIndex-1:g.startIndex]||false;
        sh.rows.splice(g.startIndex,0,...Array.from({length:k},()=>[])); sh.form.splice(g.startIndex,0,...Array.from({length:k},()=>[])); sh.gras.splice(g.startIndex,0,...Array(k).fill(b)); }
      else { sh.rows.forEach(r=>{ if(r.length>g.startIndex)r.splice(g.startIndex,0,...Array(k).fill('')); }); sh.form.forEach(r=>{ if(r&&r.length>g.startIndex)r.splice(g.startIndex,0,...Array(k).fill(undefined)); }); } }
    else if(q.deleteDimension){ const g=q.deleteDimension.range, sh=S.parId(g.sheetId), k=g.endIndex-g.startIndex;
      if(g.dimension==='ROWS'){ sh.rows.splice(g.startIndex,k); sh.form.splice(g.startIndex,k); sh.gras.splice(g.startIndex,k); }
      else { sh.rows.forEach(r=>r.splice(g.startIndex,k)); sh.form.forEach(r=>r&&r.splice(g.startIndex,k)); } }
    else if(q.copyPaste){ const s=q.copyPaste.source, d=q.copyPaste.destination, a=S.parId(s.sheetId), b=S.parId(d.sheetId), t=q.copyPaste.pasteType;
      for(let r=d.startRowIndex;r<d.endRowIndex;r++){ const rs=s.startRowIndex+((r-d.startRowIndex)%(s.endRowIndex-s.startRowIndex));
        if(t==='PASTE_FORMAT'){ if(r<300){ while(b.gras.length<=r)b.gras.push(false); b.gras[r]=a.gras[rs]||false; } continue; }
        if(t==='PASTE_DATA_VALIDATION')continue;
        for(let c=d.startColumnIndex;c<d.endColumnIndex;c++){ const cs=s.startColumnIndex+(c-d.startColumnIndex);
          const fo=(a.form[rs]||[])[cs], v=(a.rows[rs]||[])[cs];
          if(t==='PASTE_FORMULA'||t==='PASTE_NORMAL'){ if(fo)poser(b,r,c,decale(fo,r-rs)); else if(t==='PASTE_NORMAL')poser(b,r,c,v==null?'':v); } }
        if(t==='PASTE_NORMAL'){ while(b.gras.length<=r)b.gras.push(false); b.gras[r]=a.gras[rs]||false; } }
      vider(b); }
    else if(q.repeatCell){ const g=q.repeatCell.range, sh=S.parId(g.sheetId), tf=(q.repeatCell.cell.userEnteredFormat||{}).textFormat;
      if(tf&&'bold' in tf)for(let r=g.startRowIndex;r<Math.min(g.endRowIndex,sh.rows.length);r++)sh.gras[r]=tf.bold; }
    else if(q.updateDimensionProperties){ const g=q.updateDimensionProperties.range; (S.larg[g.sheetId]=S.larg[g.sheetId]||{})[g.startIndex]=q.updateDimensionProperties.properties.pixelSize; }
    else if(q.setDataValidation){ const sh=S.parId(q.setDataValidation.range.sheetId); S.valid[sh.title]=q.setDataValidation.rule.condition.values.map(v=>v.userEnteredValue); }
  };
  window.fetch=async(u,o)=>{ u=String(u); const rep=(j,c=200)=>({ok:c===200,status:c,json:async()=>j});
    if(!/sheets\.googleapis\.com/.test(u))return rep(null,404);
    const corps=o&&o.body?JSON.parse(o.body):null; S.appels.push([u.replace(/^.*spreadsheets\/[^/?:]+/,''),corps]);
    if(/fields=properties\.locale/.test(u))return rep({properties:{locale:S.locale},sheets:S.sheets.map((x,i)=>({properties:{sheetId:x.sheetId,title:x.title,index:i,hidden:x.hidden}}))});
    if(/fields=sheets\.properties\.title/.test(u))return rep({sheets:S.sheets.map(x=>({properties:{title:x.title}}))});
    if(/fields=sheets\(data\(columnMetadata/.test(u))return rep({sheets:[{data:[{columnMetadata:[{pixelSize:90},{pixelSize:280},{pixelSize:110},{pixelSize:120},{pixelSize:150}]}]}]});
    if(/fields=sheets\(data\(rowData/.test(u)){ const rs=[...u.matchAll(/ranges=([^&]+)/g)].map(m=>decodeURIComponent(m[1]));
      return rep({sheets:[{data:rs.map(x=>{ const sh=S.par(titreDe(x)), {r}=cellule(x); return {rowData:[{values:[{userEnteredFormat:{textFormat:{bold:!!sh.gras[r]}}}]}]}; })}]}); }
    if(/values:batchUpdate$/.test(u)){ corps.data.forEach(d=>{ const sh=S.par(titreDe(d.range)), {r,c}=cellule(d.range);
      d.values.forEach((row,i)=>row.forEach((x,j)=>poser(sh,r+i,c+j,x))); }); return rep({}); }
    if(/:batchUpdate$/.test(u)){ corps.requests.forEach(appliquer); return rep({}); }
    if(/\/values\//.test(u)){ const p=decodeURIComponent(u.split('/values/')[1].split('?')[0]), sh=S.par(p.split('!')[0]); if(!sh)return rep(null,400);
      const f=/valueRenderOption=FORMULA/.test(u); return rep({values:sh.rows.map((r,i)=>r.map((c,j)=>f&&(sh.form[i]||[])[j]||c))}); }
    return rep(null,404); };
  accessToken='T'; window.toast=()=>{}; window.ANNUL=[]; window.offerUndo=(m,fn)=>ANNUL.push({m,fn});
  window.etat=()=>S.sheets.map(x=>x.title+(x.hidden?'(caché)':'')).join(',');
};

(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const errs=[];
const ouvrir=async()=>{
  const ctx=await b.newContext({viewport:{width:1300,height:900},locale:'fr-FR',timezoneId:'Europe/Paris'});
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
  await p.clock.setFixedTime(new Date('2026-12-22T10:00:00+01:00'));
  await p.route(/^https:\/\/accounts\.google\.com\//,r=>r.abort()); await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof renderFinancesPage==='function');
  await p.evaluate(`(${SIMULATEUR})()`);
  await p.evaluate(async()=>{ document.getElementById('authScreen').style.display='none'; document.getElementById('loadOverlay').style.display='none';
    cryptoLoaded=true; cryptoTrades=[]; cartesLoaded=true; finLoaded=false; switchPage('finances'); await new Promise(r=>setTimeout(r,400)); });
  return {p,ctx};
};

console.log('=== 1. PLACER DES LIGNES DANS LES ONGLETS D\'ANNÉE ===');
{ const {p,ctx}=await ouvrir();
  const o=await p.evaluate(async()=>{
    const att=ms=>new Promise(r=>setTimeout(r,ms)), out={}, S=SS;
    // Le fichier au format « un onglet par année » : 2026 (avec sa colonne
    // Mois), 2027 et 2028, Comptes avec leurs colonnes, un Bilan.
    const F=S.par('Finances'); F.title='2026';
    const C=S.par('Comptes'); C.form.forEach(r=>r&&r.forEach((f,j)=>{ if(f)r[j]=f.split('Finances!').join("'2026'!"); }));
    C.rows[0].push('2027','2028'); [1,2].forEach(i=>{ C.rows[i].push('0','0'); C.form[i][3]=`=C${i+1}+SUMIF('2027'!$E:$E;$A${i+1};'2027'!$C:$C)`; C.form[i][4]=`=D${i+1}+SUMIF('2028'!$E:$E;$A${i+1};'2028'!$C:$C)`; });
    const ent=()=>({rows:[['Date','Description','Montant','Type','Compte']],form:[[]],gras:[true],hidden:false});
    S.sheets.splice(2,0,{sheetId:20,title:'2027',...ent()},{sheetId:21,title:'2028',...ent()});
    S.sheets.unshift({sheetId:30,title:'Bilan',hidden:false,rows:[['Année','2026']],form:[[]],gras:[false]});
    finLoaded=false; await renderFinancesPage(); await att(200);
    finImpOuvrir(); document.getElementById('finImpTxt').value=['10/12/2026 | WoW | -11,49 | SW/Jeux | Compte Courant |',
      '05/01/2027 | Pokemon | =-3-4,5 | Pokémon | Compte Courant | gras','15/03/2029 | Sport | -35,25 | Sport | Compte Courant |',
      '03/11/2026 | Google Health Premium (résilié) | -8,49 | Sport | Compte Courant | remplace'].join('\n');
    finImpApercu(); await att(30);
    out.ou=[...document.querySelectorAll('#finImpApercu tbody tr')].map(t=>t.children[2].textContent+'→'+t.children[7].textContent+'|'+t.children[6].textContent).join(' ; ');
    await finImpPlacer(); await att(400);
    const T=t=>S.par(t);
    out.y26=T('2026').rows.map(r=>r[0].slice(0,5)+' '+r[1]+(r[5]?' '+r[5]:'')).slice(-3).join(' ; ');
    out.y27=JSON.stringify(T('2027').rows[1])+'|'+T('2027').form[1][2]+'|'+T('2027').gras[1];
    out.y29=etat()+'|'+JSON.stringify(T('2029').rows);
    out.comptes=T('Comptes').rows[0].join(',')+'|'+T('Comptes').form[1][5]+'|'+S.valid.Bilan.join(',');
    out.relu=(finDebugInfo.anneesOnglets||[]).join(',');
    await ANNUL[ANNUL.length-1].fn(); await att(300);
    out.annule=T('2027').rows.length+'|'+T('2029').rows.length+'|'+T('2026').rows.some(r=>r[1]==='WoW')+'|'+T('2026').rows.find(r=>r[0]==='03/11/2026')[1];
    return out;
  });
  chk('L\'aperçu dit dans quel onglet va chaque ligne (et qu\'un onglet sera créé), la colonne Mois seulement là où elle existe',
    /WoW→2026 · après 03\/11 Google Health Premium -8,49\|26 12 DEC/.test(o.ou)&&/Pokemon→2027 · en tête\|—/.test(o.ou)&&/Sport→2029 · nouvel onglet 2029\|—/.test(o.ou)&&/Google Health Premium \(résilié\)→2026 · remplace la ligne 5/.test(o.ou),o.ou);
  chk('...2026 reçoit sa ligne (avec Mois) et sa correction',/03\/11 Google Health Premium \(résilié\) 26 11 NOV ; 10\/12 WoW 26 12 DEC$/.test(o.y26),o.y26);
  chk('...2027 sa ligne, sans colonne Mois, somme en formule, en gras',o.y27==='["05/01/2027","Pokemon","-7,5","Pokémon","Compte Courant"]|=-3-4,5|true',o.y27);
  chk('...2029 n\'existait pas : l\'onglet est créé à sa place, avec la ligne',/,2028,2029,Catégorie/.test(o.y29)&&/\["15\/03\/2029","Sport","-35,25","Sport","Compte Courant"\]/.test(o.y29),o.y29);
  chk('...et Comptes reçoit 2029, le Bilan le propose',o.comptes==="Compte,INIT,2026,2027,2028,2029|=E2+SUMIF('2029'!$E:$E;$A2;'2029'!$C:$C)|2026,2027,2028,2029",o.comptes);
  chk('...la page relit les quatre onglets',o.relu==='2026,2027,2028,2029',o.relu);
  chk('Annuler retire les lignes de chaque onglet et défait la correction',o.annule==='1|1|false|Google Health Premium',o.annule);
  await ctx.close(); }

chk('Aucune erreur JS',errs.length===0,errs.join(' | '));
await b.close();
const ko=R.filter(x=>!x[1]);
R.forEach(([n,ok,d])=>console.log((ok?'  ✓ ':'  ✗ ')+n+(ok?'':' → '+d)));
console.log(`\n${R.length-ko.length}/${R.length}`);
process.exit(ko.length?1:0);
})();
