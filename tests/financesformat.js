// ── Finances : le nouveau format (un onglet par année) ────────────────────
// Le passage unique « Finances » → « 2026 », « 2027 », « 2028 », Comptes et
// Bilan ; puis le placement des lignes dans l'onglet de leur année (et la
// création d'un onglet qui manque). Le classeur est SIMULÉ, onglets compris :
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
  await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof renderFinancesPage==='function');
  await p.evaluate(`(${SIMULATEUR})()`);
  await p.evaluate(async()=>{ document.getElementById('authScreen').style.display='none'; document.getElementById('loadOverlay').style.display='none';
    cryptoLoaded=true; cryptoTrades=[]; finLoaded=false; switchPage('finances'); await new Promise(r=>setTimeout(r,400)); });
  return {p,ctx};
};

console.log('=== 1. LE PASSAGE AU NOUVEAU FORMAT ===');
{ const {p,ctx}=await ouvrir();
  const o=await p.evaluate(async()=>{
    const att=ms=>new Promise(r=>setTimeout(r,ms)), out={}, S=SS;
    out.avant=etat(); out.bouton=!!document.querySelector('.fin-fmt-btn'); out.transactions=parseDepenses().length;
    finFmtOuvrir(); out.plan=document.getElementById('finFmtCorps').textContent.replace(/\s+/g,' ');
    await finFmtLancer(); await att(300);
    out.apres=etat();
    out.memeOnglet=S.par('2026').sheetId===2;
    out.entete2027=JSON.stringify(S.par('2027').rows)+'|'+S.par('2027').gras[0];
    out.larg=JSON.stringify(S.larg[S.par('2027').sheetId]);
    const C=S.par('Comptes'); out.comptesEntete=C.rows[0].join(',');
    out.comptes2026=C.form[1][2]; out.comptes2027=C.form[1][3]+' | '+C.form[4][3]; out.comptes2028=C.form[2][4];
    const Bi=S.par('Bilan'); out.bilanAnnee=Bi.rows[0].join(',')+'|'+S.valid.Bilan.join(',');
    out.bilanEntete=Bi.rows[2].slice(0,3).join(',')+'…'+Bi.rows[2][13];
    out.bilanType=Bi.form[3][0]; out.bilanJanv=Bi.form[3][1]; out.bilanDec=Bi.form[3][12]; out.bilanTotal=Bi.form[3][13];
    out.bilanMois=Bi.rows[44][0]+'|'+Bi.form[44][1];
    out.etat=document.getElementById('finFmtEtat').textContent.replace(/\s+/g,' ');
    out.relu=(finDebugInfo.anneesOnglets||[]).join(',')+'|'+parseDepenses().length+'|'+!document.querySelector('.fin-fmt-btn');
    out.mois=parseDepenses().map(d=>d.mois).join(',');
    await finFmtAnnuler(); await att(300);
    out.annule=etat()+'|'+C.rows[0].join(',')+'|'+S.par('Comptes').form[1][2];
    return out;
  });
  chk('Ancien format : le bouton « Nouveau format » est là',o.bouton===true&&o.avant==='Dashboard,Finances,Catégorie,Comptes',JSON.stringify([o.bouton,o.avant]));
  chk('...la fenêtre dit ce qui va changer (2026, 2027, 2028, Comptes, Bilan, sauvegarde)',/devient l'onglet « 2026 » \(4 lignes\)/.test(o.plan)&&/« 2027 », « 2028 »/.test(o.plan)&&/Comptes/.test(o.plan)&&/Bilan/.test(o.plan)&&/copie cachée/.test(o.plan),o.plan);
  chk('Les onglets : Bilan en tête, « Finances » renommé « 2026 » (le même onglet), 2027 et 2028 à sa suite, les sauvegardes cachées',
    o.apres==='Bilan,Dashboard,2026,2027,2028,Catégorie,Comptes,Finances (sauvegarde)(caché),Comptes (sauvegarde)(caché)'&&o.memeOnglet,o.apres);
  chk('...2027 a l\'en-tête de 2026 sans la colonne Mois, ses largeurs de colonnes',o.entete2027==='[["Date","Description","Montant","Type","Compte"]]|false'&&o.larg==='{"0":90,"1":280,"2":110,"3":120,"4":150}',JSON.stringify([o.entete2027,o.larg]));
  chk('Comptes : une colonne 2027 et 2028 ; la formule de 2026 suit le renommage',o.comptesEntete==='Compte,INIT,2026,2027,2028'&&o.comptes2026==="=B2+SUMIF('2026'!E:E;A2;'2026'!C:C)",JSON.stringify([o.comptesEntete,o.comptes2026]));
  chk('...2027 = 2026 + les mouvements de 2027, compte par compte ; TOTAL en somme',
    o.comptes2027==="=C2+SUMIF('2027'!$E:$E;$A2;'2027'!$C:$C) | =SUM(D2:D4)"&&o.comptes2028==="=D3+SUMIF('2028'!$E:$E;$A3;'2028'!$C:$C)",JSON.stringify([o.comptes2027,o.comptes2028]));
  chk('Bilan : l\'année choisie (liste des onglets d\'année), les mois en colonnes',o.bilanAnnee==='Année,2026|2026,2027,2028'&&o.bilanEntete==='Type,Janv.,Févr.…Total',JSON.stringify([o.bilanAnnee,o.bilanEntete]));
  chk('...les types de l\'onglet Catégorie, et chaque case lit l\'onglet de l\'année choisie, mois par mois',
    o.bilanType==="=IF('Catégorie'!A2=\"\";\"\";'Catégorie'!A2)"&&o.bilanJanv===`=IF($A4="";"";SUMIFS(INDIRECT("'"&$B$1&"'!C:C");INDIRECT("'"&$B$1&"'!D:D");$A4;INDIRECT("'"&$B$1&"'!A:A");">="&DATE($B$1;1;1);INDIRECT("'"&$B$1&"'!A:A");"<"&DATE($B$1;2;1)))`
    &&/DATE\(\$B\$1;12;1\).*DATE\(\$B\$1;13;1\)/.test(o.bilanDec)&&o.bilanTotal==='=IF($A4="";"";SUM(B4:M4))',JSON.stringify([o.bilanType,o.bilanJanv]));
  chk('...et une ligne « Total du mois » (toutes lignes, même sans type)',/^Total du mois\|=SUMIFS\(INDIRECT\("'"&\$B\$1&"'!C:C"\);INDIRECT\("'"&\$B\$1&"'!A:A"\);">="/.test(o.bilanMois),o.bilanMois);
  chk('...le bilan de l\'opération, sans formule en erreur, et l\'annulation proposée',/Fichier transformé : onglets 2026, 2027, 2028/.test(o.etat)&&!/vérifier/.test(o.etat)&&/Annuler la transformation/.test(o.etat),o.etat);
  chk('La page relit le nouveau format : mêmes transactions, le bouton a disparu',o.relu==='2026,2027,2028|4|true',o.relu);
  chk('...la colonne Mois de 2026 est gardée telle quelle',o.mois==='26 1 JAN,26 1 JAN,26 9 SEPT,26 11 NOV',o.mois);
  chk('Annuler remet l\'ancien format (onglets, colonnes, formules)',o.annule==="Dashboard,Finances,Catégorie,Comptes|Compte,INIT,2026|=B2+SUMIF(Finances!E:E;A2;Finances!C:C)",o.annule);
  await ctx.close(); }

console.log('=== 2. DES LIGNES D\'UNE AUTRE ANNÉE DANS L\'ANCIEN ONGLET ===');
{ const {p,ctx}=await ouvrir();
  const o=await p.evaluate(async()=>{
    const att=ms=>new Promise(r=>setTimeout(r,ms)), out={}, S=SS, F=S.par('Finances');
    F.rows.push(['04/01/2027','Pizza','=-12-8','Sortie','Compte Courant','27 1 JAN']); F.form.push([,,'=-12-8']); F.gras.push(true);
    finLoaded=false; await renderFinancesPage(); await att(100);
    finFmtOuvrir(); out.plan=document.getElementById('finFmtCorps').textContent.replace(/\s+/g,' ');
    await finFmtLancer(); await att(300);
    out.y26=S.par('2026').rows.length; out.y27=JSON.stringify(S.par('2027').rows[1])+'|'+S.par('2027').form[1][2]+'|'+S.par('2027').gras[1];
    out.etat=document.getElementById('finFmtEtat').textContent.replace(/\s+/g,' ');
    return out;
  });
  chk('Une ligne de 2027 saisie dans l\'ancien onglet rejoint 2027 (formule et gras compris)',
    /1 ligne d'une autre année rejoignent/.test(o.plan)&&o.y26===5&&o.y27==='["04/01/2027","Pizza","-20","Sortie","Compte Courant"]|=-12-8|true',JSON.stringify(o));
  chk('...dans ce cas, pas d\'annulation automatique : les sauvegardes sont signalées',/copies « \(sauvegarde\) »/.test(o.etat)&&!/Annuler la transformation/.test(o.etat),o.etat);
  await ctx.close(); }

console.log('=== 3. PLACER DES LIGNES AU NOUVEAU FORMAT ===');
{ const {p,ctx}=await ouvrir();
  const o=await p.evaluate(async()=>{
    const att=ms=>new Promise(r=>setTimeout(r,ms)), out={}, S=SS;
    finFmtOuvrir(); await finFmtLancer(); await att(200); modalFerme('finFmtModal');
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
