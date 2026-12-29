// ── Cartes : gérer la collection ──────────────────────────────────────────
// L'historique de MES prix (onglet « cartes_prix »), ce qui a bougé, la vue
// tableau, la revue rapide, les ventes. Le classeur est SIMULÉ : deux
// onglets en mémoire, « cartes » et « cartes_prix », écrits comme le ferait
// Google Sheets (une ligne par clé en colonne A).
// Lancer : python3 -m http.server 8899 --bind 127.0.0.1, puis node tests/cartesgestion.js
const {chromium}=require('playwright');
const NAVIGATEUR=process.env.PW_CHROME||['/opt/pw-browsers/chromium','/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(x=>require('fs').existsSync(x));
const R=[];const chk=(n,ok,d='')=>R.push([n,ok,d]);

(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR'});
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>typeof renderCartes==='function');

// ── Le banc ───────────────────────────────────────────────────────────────
await p.evaluate(async()=>{
  window.toast=()=>{}; window.noteSnapshot=async()=>{};
  window.ANNUL=[]; window.offerUndo=(m,fn)=>{ ANNUL.push({m,fn}); };
  window.authFetch=async(u)=>({ok:true,status:200,json:async()=>({}),blob:async()=>null});
  window.fetch=async()=>({ok:false,status:404,json:async()=>null,blob:async()=>null});
  CA_DELAI_ECR=20; CA_PAUSE=10;
  window.ONGLETS={cartes:null,cartes_prix:null}; window.ECRITURES=[];
  window.sheetTitres=async()=>['notes'].concat(Object.keys(ONGLETS).filter(k=>ONGLETS[k]));
  window.sheetTitresOublie=()=>{};
  window.sheetPut=async(range,values)=>{ const t=range.split('!')[0]; if(t in ONGLETS)ONGLETS[t]=[values[0]]; return {ok:true}; };
  window.sheetBatchGet=async ranges=>ranges.map(r=>{ const t=r.split('!')[0]; return ONGLETS[t]?ONGLETS[t].map(x=>x.slice()):[]; });
  window.sheetBatchUpsert=async(sheet,rows)=>{
    if(!ONGLETS[sheet])return false;
    ECRITURES.push([sheet,rows.length]);
    rows.forEach(r=>{ const f=ONGLETS[sheet], i=f.findIndex((x,k)=>k&&x[0]===r[0]); if(i>0)f[i]=r.slice(); else f.push(r.slice()); });
    return true;
  };
  accessToken='T'; cfg.spreadsheetId='S'; notesLoaded=true;
  document.getElementById('authScreen').style.display='none';
  document.getElementById('loadOverlay').style.display='none';
  // Un jour fixe, qu'on fait avancer à la main.
  window.JOUR='2026-12-01';
  window.td=()=>JOUR;
  window.attendre=ms=>new Promise(r=>setTimeout(r,ms));
  // Une collection : six cartes, dont un cadeau (Noé).
  const L=(id,nom,prix,vente,cond,tags,extra)=>{ const c={id,section:'',nom,url:'',prix,vente,tags,image:'',drive_id:'',ref:'',cote:null,ordre:1,etat:'',raison:'',
    created_at:'2026-11-01',updated_at:'2026-11-01',langue:'fr',case:'',condition:cond,commentaire:'',statut:'',vendue_prix:null,vendue_le:'',...(extra||{})};
    return caRow(c); };
  ONGLETS.cartes=[CA_HEADER.slice(),
    L('a','Dracaufeu',60,200,'NM',['Wizard']),
    L('b','Mewtwo',7,70,'EX',['Moderne']),
    L('c','Psykokwak',6,null,'',['Wizard']),
    L('d','Mélofée',6,50,'NM',['Noé']),
    L('e','Abra',4,40,'GD',['Wizard'],{statut:'a_vendre'}),
    L('f','Ronflex',12,30,'LP',['Wizard'],{statut:'vendue',vendue_prix:35,vendue_le:'2026-11-20'})];
});

console.log('=== 1. LE MODÈLE : VENDUES À PART, HISTORIQUE CRÉÉ ===');
const m1=await p.evaluate(async()=>{
  const out={};
  cartesLoaded=false; await loadCartes(); await attendre(80);
  out.collection=cartes.map(c=>c.id).join();
  out.vendues=cartesVendues.map(c=>c.id+':'+c.vendue_prix+':'+c.vendue_le).join();
  out.ongletHist=ONGLETS.cartes_prix&&ONGLETS.cartes_prix[0].join();
  out.parId=!!caParId('f');
  // Le point de départ : une ligne par carte de la collection, pas pour la vendue.
  out.depart=ONGLETS.cartes_prix.slice(1).map(x=>x[1]+':'+x[3]+':'+x[5]+':'+x[6]).sort().join(' ');
  out.revuLe=caRevuLe('a');
  return out;
});
chk('La vendue sort de la collection, et se retrouve à part',m1.collection==='a,b,c,d,e'&&m1.vendues==='f:35:2026-11-20',JSON.stringify(m1));
chk('...on la retrouve quand même par son identifiant',m1.parId===true);
chk('L\'onglet « cartes_prix » est créé avec son en-tête',m1.ongletHist==='id,carte,date,vente,cote,etat,source,nom,updated_at',m1.ongletHist);
chk('Au premier chargement, chaque carte reçoit son point de départ (prix ET état)',
  m1.depart==='a:200:NM:depart b:70:EX:depart c:::depart d:50:NM:depart e:40:GD:depart',m1.depart);
chk('...qui ne compte pas comme une revue',m1.revuLe==='',m1.revuLe);

console.log('=== 2. CHAQUE CHANGEMENT DE MON PRIX EST NOTÉ ===');
const m2=await p.evaluate(async()=>{
  const out={};
  // Même jour : le départ recule d'un jour, le changement prend la date.
  const a=caParId('a'); a.vente=220; await caSauver([a],'fiche'); await attendre(60);
  out.a=caHistDe('a').map(x=>x.date+':'+x.vente+':'+x.source).join(' ');
  // Un autre jour, l'état change sans le prix.
  JOUR='2026-12-05'; const b2=caParId('b'); b2.condition='NM'; await caSauver([b2],'fiche'); await attendre(60);
  out.b=caHistDe('b').map(x=>x.date+':'+x.vente+':'+x.etat).join(' ');
  // Rien ne change : rien n'est noté — sauf pendant une revue, qui confirme.
  const nAvant=caHistDe('c').length; await caSauver([caParId('c')],'fiche'); out.rien=caHistDe('c').length===nAvant;
  JOUR='2026-12-06'; await caSauver([caParId('c')],'revue'); out.confirme=caHistDe('c').length===nAvant+1&&caRevuLe('c')==='2026-12-06';
  // Écrit dans l'onglet, une ligne par carte et par jour.
  await caVider(); await attendre(40);
  out.lignes=ONGLETS.cartes_prix.slice(1).filter(x=>x[1]==='a').map(x=>x[0]).sort().join();
  // Un changement fait ailleurs (autre appareil, classeur à la main) est rattrapé au chargement.
  const ld=ONGLETS.cartes.find(x=>x[0]==='d'); ld[5]='65';
  JOUR='2026-12-07'; cartesLoaded=false; await loadCartes(); await attendre(60);
  out.rattrape=caHistDe('d').map(x=>x.date+':'+x.vente+':'+x.source).join(' ');
  // Mon prix à une date passée.
  out.a1=caHistEst(caHistA('a','2026-11-30')); out.a2=caHistEst(caHistA('a','2026-12-03')); out.a0=caHistA('a','2026-01-01');
  return out;
});
chk('Le jour même, le point de départ recule d\'un jour : on voit d\'où le prix part',m2.a==='2026-11-30:200:depart 2026-12-01:220:fiche',m2.a);
chk('...un changement d\'état est noté avec le prix du moment',m2.b==='2026-12-01:70:EX 2026-12-05:70:NM',m2.b);
chk('Sans changement, rien n\'est noté ; une revue confirme le prix et date la revue',m2.rien&&m2.confirme,JSON.stringify(m2));
chk('...écrit dans l\'onglet, une ligne par carte et par jour',m2.lignes==='a|2026-11-30,a|2026-12-01',m2.lignes);
chk('Un prix changé hors de l\'appli est rattrapé au chargement',/2026-12-07:65:maj$/.test(m2.rattrape),m2.rattrape);
chk('Mon prix à une date passée',m2.a1===200&&m2.a2===220&&m2.a0===null,JSON.stringify([m2.a1,m2.a2,m2.a0]));

console.log('=== 3. LA VUE TABLEAU ===');
const t3=await p.evaluate(async()=>{
  const out={};
  caChiffres=true; caRecherche=''; caOu=''; caEtatFiltre='';
  caTabTri={col:'estimee',dir:-1}; caGroupe='tableau';
  switchPage('cartes'); await attendre(200);
  const lignes=()=>[...document.querySelectorAll('.ca-tab tbody tr')].map(t=>t.dataset.k).join();
  out.onglet=document.querySelector('.ca-vue.on').textContent;
  out.ordre=lignes();
  out.cols=[...document.querySelectorAll('.ca-tab thead th')].map(t=>t.textContent.replace(/[▲▼]/g,'').trim()).join('|');
  out.pasDeTri=document.querySelector('.ca-barre .ca-tri-t').disabled;
  out.pied=document.getElementById('caTabPied').textContent.replace(/\s+/g,' ').trim();
  // Trier par nom, puis inverser.
  document.querySelector('.ca-th-nom button').click(); await attendre(50); out.parNom=lignes();
  document.querySelector('.ca-th-nom button').click(); await attendre(50); out.parNomInv=lignes();
  // Modifier mon prix dans la ligne : la ligne se met à jour, l'écriture est groupée.
  caTabTri={col:'estimee',dir:-1}; caRedessiner(); await attendre(50);
  ECRITURES.length=0; JOUR='2026-12-10';
  const tr=document.querySelector('.ca-tab tr[data-k="b"]'), v=tr.querySelector('[data-f="vente"]');
  v.value='75,5'; v.dispatchEvent(new Event('change'));
  out.ligne=[caParId('b').vente,tr.querySelector('.ca-tc-pv').textContent.replace(/\s+/g,' ').trim(),tr.querySelector('.ca-tc-revu').textContent].join('|');
  out.ecritAussitot=ECRITURES.filter(x=>x[0]==='cartes').length;
  await attendre(120); await caVider(); await attendre(30);
  out.ecritEnsuite=ONGLETS.cartes.find(x=>x[0]==='b')[5];
  out.hist=caHistDernier('b').vente+':'+caHistDernier('b').source;
  // Une saisie invalide est refusée et signalée.
  v.value='abc'; v.dispatchEvent(new Event('change'));
  out.invalide=v.classList.contains('ko')&&caParId('b').vente===75.5;
  v.value='75,5'; v.dispatchEvent(new Event('change'));
  // L'état dans la ligne.
  const sel=tr.querySelector('[data-f="condition"]'); sel.value='GD'; sel.dispatchEvent(new Event('change'));
  out.etat=caParId('b').condition+'|'+sel.className;
  // À vendre.
  const cb=document.querySelector('.ca-tab tr[data-k="c"] [data-f="statut"]'); cb.checked=true; cb.dispatchEvent(new Event('change'));
  out.avendre=caParId('c').statut;
  // Entrée passe à la même colonne, ligne suivante.
  const p1=document.querySelector('.ca-tab tbody tr [data-f="prix"]'); p1.focus();
  p1.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  const suivant=document.activeElement;
  out.entree=suivant.dataset.f+'|'+(suivant.closest('tr')===p1.closest('tr').nextElementSibling);
  // Les filtres s'appliquent.
  caOuChoisir('Wizard'); await attendre(50); out.wizard=lignes();
  caOuChoisir('');
  // La vendue n'y est pas.
  out.sansVendue=!document.querySelector('.ca-tab tr[data-k="f"]');
  return out;
});
chk('Un onglet « Tableau »',t3.onglet==='Tableau',t3.onglet);
chk('...une ligne par carte de la collection, la plus chère à mon prix d\'abord',t3.ordre==='a,b,e,d,c'||t3.ordre==='a,b,d,e,c',t3.ordre);
chk('...colonnes : carte, étiquette, set, langue, état, achat, cote, mon prix, Cardmarket, plus-value, revu le, à vendre',
  t3.cols==='Carte|Étiquette|Set|Langue|État|Achat|Cote|Mon prix|Cardmarket|Plus-value|Revu le|À vendre',t3.cols);
chk('...le menu de tri est grisé : on trie par les titres de colonnes',t3.pasDeTri===true);
chk('...un clic sur un titre trie, un second inverse',t3.parNom==='e,a,d,b,c'&&t3.parNomInv==='c,b,d,a,e',JSON.stringify([t3.parNom,t3.parNomInv]));
chk('...le pied donne les totaux, sans les cadeaux',/^4 cartes sans Noé/.test(t3.pied),t3.pied);
chk('Mon prix se modifie dans la ligne : plus-value et date de revue suivent',t3.ligne==='75.5|+68,50 € +979 %|10/12/26',t3.ligne);
chk('...écrit avec les autres changements, groupé, pas à chaque cellule',t3.ecritAussitot===0&&t3.ecritEnsuite==='75.5',JSON.stringify([t3.ecritAussitot,t3.ecritEnsuite]));
chk('...et noté dans l\'historique de mes prix',t3.hist==='75.5:tableau',t3.hist);
chk('Une saisie invalide est refusée, signalée en rouge',t3.invalide===true);
chk('L\'état se choisit dans la ligne, à sa couleur',t3.etat==='GD|ca-tab-etat ca-cond-GD',t3.etat);
chk('« À vendre » se coche dans la ligne',t3.avendre==='a_vendre',t3.avendre);
chk('Entrée passe à la même colonne de la ligne suivante',t3.entree==='prix|true',t3.entree);
chk('Les filtres s\'appliquent au tableau',t3.wizard.split(',').sort().join()==='a,c,e',t3.wizard);
chk('Une carte vendue n\'y figure pas',t3.sansVendue===true);

console.log('=== 4. LA REVUE RAPIDE ===');
const r4=await p.evaluate(async()=>{
  const out={};
  JOUR='2026-12-12'; caGroupe='etiquette'; caOu=''; caRecherche=''; caEtatFiltre=''; renderCartes(); await attendre(150);
  // Le bouton du bandeau ouvre la revue sur « À revoir ».
  [...document.querySelectorAll('.ca-actions button')].find(b=>/Revue/.test(b.textContent)).click(); await attendre(120);
  out.ouverte=document.getElementById('caRevueModal').classList.contains('open');
  out.filtres=[...document.querySelectorAll('#caRevueFiltres .sb-tag')].map(b=>b.textContent.replace(/\s+/g,' ').trim()).join('|');
  out.arevoir=caRv.ids.join();
  out.parmi=document.querySelector('#caRevueFiltres .ca-aide').textContent;
  caRevueOuvrir('toutes'); await attendre(60);
  out.file=caRv.ids.join();
  out.prog=document.getElementById('caRevueProg').textContent;
  const nom=()=>document.querySelector('.ca-revue-nom').firstChild.textContent.trim();
  out.premiere=nom();
  // Valider sans rien changer : le prix est confirmé, la date de revue avance.
  const n0=caHistDe('a').length;
  document.querySelector('.ca-revue-act .btn-nav:last-child').click(); await attendre(60);
  out.confirme=caHistDe('a').length===n0+1&&caRevuLe('a')==='2026-12-12'&&caHistDernier('a').source==='revue';
  out.deuxieme=nom();
  // Changer l'état au clavier (hors champ), le prix et « à vendre », puis Entrée.
  document.activeElement.blur();
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'3',bubbles:true}));
  out.etatClavier=document.querySelector('#caRevueEtats .on').textContent;
  const pr=document.getElementById('caRevuePrix'); pr.value='60'; document.getElementById('caRevueAV').checked=true;
  pr.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  await attendre(60);
  const b2=caParId(out.file.split(',')[1]);
  out.enregistre=[b2.condition,b2.vente,b2.statut].join('|');
  // Une saisie invalide reste sur la carte.
  const avant=caRv.i; document.getElementById('caRevuePrix').value='douze';
  caRevueValider(); out.invalide=caRv.i===avant&&document.getElementById('caRevuePrix').classList.contains('ko');
  // Passer, revenir.
  caRevuePasser(); const i1=caRv.i; caRevueAller(-1); out.passerRevenir=i1===avant+1&&caRv.i===avant;
  // Jusqu'au bout.
  while(caRv.i<caRv.ids.length)caRevuePasser();
  out.fin=document.querySelector('.ca-revue-fin').textContent.replace(/\s+/g,' ').trim();
  // Les critères : sans mon prix.
  caRevueOuvrir('sansprix'); out.sansprix=caRv.ids.join();
  // Fermer écrit tout et redessine.
  caRevueFermer(); await attendre(80);
  out.fermee=!document.getElementById('caRevueModal').classList.contains('open')&&caRv===null;
  out.ecrit=ONGLETS.cartes.find(x=>x[0]===out.file.split(',')[1])[20];
  return out;
});
chk('« ⚡ Revue » ouvre la revue, sur les cartes à revoir',r4.ouverte&&/^À revoir \d+\|Sans état \d+\|Sans mon prix \d+\|Sans étiquette \d+\|Toutes \d+$/.test(r4.filtres),JSON.stringify(r4));
chk('À revoir : sans état, sans mon prix, ou prix pas revu depuis 3 mois (le départ ne compte pas)',r4.arevoir==='e,c',r4.arevoir);
chk('...« Toutes » : la plus chère d\'abord, la progression affichée',r4.file==='a,b,e,c'&&r4.premiere==='Dracaufeu'&&r4.prog==='1 / 4',JSON.stringify([r4.file,r4.premiere,r4.prog]));
chk('Valider sans rien changer confirme le prix : la date de revue avance',r4.confirme===true);
chk('Les touches 1 à 6 choisissent l\'état',r4.etatClavier==='EX',r4.etatClavier);
chk('Entrée valide : état, prix, « à vendre » enregistrés, carte suivante',r4.enregistre==='EX|60|a_vendre',r4.enregistre);
chk('Un prix invalide garde la carte et le signale',r4.invalide===true);
chk('Passer, puis revenir',r4.passerRevenir===true);
chk('La fin dit ce qui a été fait',/Revue terminée/.test(r4.fin)&&/2 cartes validées/.test(r4.fin),r4.fin);
chk('Le critère « sans mon prix »',r4.sansprix==='c',r4.sansprix);
chk('Fermer écrit les changements',r4.fermee&&r4.ecrit==='a_vendre',JSON.stringify([r4.fermee,r4.ecrit]));

console.log('=== 5. CE QUI A BOUGÉ, LA COURBE, LA FICHE ===');
const e5=await p.evaluate(async()=>{
  const out={};
  JOUR='2026-12-12'; caGroupe='etiquette'; caOu=''; caRecherche=''; caEtatFiltre=''; caChiffres=true;
  caPeriodeChoisir(''); renderCartes(); await attendre(150);
  const bloc=t=>{ const b=[...document.querySelectorAll('.ca-ind-b')].find(x=>x.querySelector('.ca-ind-t').textContent===t);
    return b?[...b.querySelectorAll('.ca-ind-l')].map(x=>x.querySelector('.ca-ind-n').textContent+'='+x.querySelector('.ca-ind-v').textContent.replace(/\s+/g,' ').trim()).join(' ; ')||b.textContent.replace(/\s+/g,' ').trim():null; };
  out.monte=bloc('Mon prix a monté'); out.baisse=bloc('Mon prix a baissé');
  out.titre=([...document.querySelectorAll('.ca-ind-b .ca-ind-l')].find(x=>x.querySelector('.ca-ind-n').textContent==='Dracaufeu'&&/monté/.test(x.closest('.ca-ind-b').textContent))||{}).title;
  // La courbe.
  out.courbe=!!document.querySelector('.ca-courbe svg .ca-courbe-val')&&!!document.querySelector('.ca-courbe svg .ca-courbe-ach');
  out.legende=document.querySelector('.ca-courbe-leg').textContent.replace(/\s+/g,' ').trim();
  const serie=caCourbeSerie(cartes.filter(c=>!caHorsTotal(c)));
  out.fin=serie[serie.length-1];
  out.attendu=cartes.filter(c=>!caHorsTotal(c)).reduce((t,c)=>t+(caEstimee(c)||0),0);
  const sv=document.querySelector('.ca-courbe-survol'), r=sv.getBoundingClientRect();
  sv.dispatchEvent(new PointerEvent('pointermove',{clientX:r.right-2,clientY:r.top+10,bubbles:true}));
  out.info=document.querySelector('.ca-courbe-info').textContent;
  out.releves=document.querySelectorAll('.ca-courbe-tab tbody tr').length;
  // La période : un mois plus tard, plus rien n'a bougé dans les 30 jours.
  JOUR='2027-01-20'; caPeriodeChoisir('30'); await attendre(60);
  out.plusRien=bloc('Mon prix a monté');
  out.periodeMemo=localStorage.getItem('kanban_cartes_periode');
  JOUR='2026-12-12';
  // La fiche.
  caOuvrir('a'); await attendre(80);
  out.fiche=[...document.querySelectorAll('#caFicheHist .ca-fh-l>div')].map(x=>[...x.children].map(e=>e.textContent.trim()).join(' ')).join(' | ');
  out.ficheCourbe=!!document.querySelector('#caFicheHist .ca-fh-svg path');
  caFermer();
  caOuvrir(null); out.ficheNeuve=document.getElementById('caFicheHist').innerHTML===''; caFermer();
  caPeriodeChoisir('');
  return out;
});
chk('« Mon prix a monté » : depuis le début du suivi, sans les cadeaux',e5.monte==='Dracaufeu=+20 € (+10 %)',e5.monte);
chk('« Mon prix a baissé »',e5.baisse==='Mewtwo=−10 € (-14 %)',e5.baisse);
chk('...le détail au survol : de combien à combien, depuis quand',/de 200 € à 220 € depuis le 30\/11\/26/.test(e5.titre||''),e5.titre);
chk('La courbe : mon prix estimé et l\'achat',e5.courbe&&/^Mon prix estimé .* Achat /.test(e5.legende),e5.legende);
chk('...qui finit sur la somme de mes prix d\'aujourd\'hui',e5.fin&&e5.fin.val===e5.attendu,JSON.stringify([e5.fin,e5.attendu]));
chk('...le survol donne la date et les deux sommes',/Mon prix estimé .*Achat /.test(e5.info),e5.info);
chk('...et les relevés, en tableau',e5.releves>=3,String(e5.releves));
chk('Sur 30 jours sans changement : rien n\'a bougé, et la période est mémorisée',/Aucun changement de prix sur les 30 jours/.test(e5.plusRien)&&e5.periodeMemo==='30',JSON.stringify([e5.plusRien,e5.periodeMemo]));
chk('La fiche montre l\'historique de mon prix, le plus récent d\'abord',/^12\/12\/26 220 € NM revue \| 01\/12\/26 220 € NM fiche \| 30\/11\/26 200 € NM départ du suivi$/.test(e5.fiche)&&e5.ficheCourbe,e5.fiche);
chk('...rien pour une carte nouvelle',e5.ficheNeuve===true);
// Quoi qu'on ajoute dans la fiche, ses boutons restent à l'écran : seul le milieu défile.
{ const l=[]; for(const [w,h] of [[1400,950],[1400,560],[820,700],[390,640]]){ await p.setViewportSize({width:w,height:h});
    l.push(await p.evaluate(async()=>{ caOuvrir('a'); await attendre(60); /* l'ouverture est animée : on attend sa vraie fin */ await Promise.all(document.getElementById('caModal').getAnimations({subtree:true}).filter(x=>x.effect.getComputedTiming().endTime<1e5).map(x=>x.finished.catch(()=>{}))); await attendre(60); const R=x=>x.getBoundingClientRect(), k=document.getElementById('caFicheCorps'), b=[...document.querySelectorAll('#caModal .modal-footer button')].filter(x=>x.offsetParent), t=[...document.querySelectorAll('#caLgs button')], y=R(b[0]).top; k.scrollTop=9999; await attendre(40);
      const r=[b.length===3&&b.every(x=>R(x).top>=0&&R(x).bottom<=innerHeight),R(b[0]).top===y,R(document.getElementById('caTagsBox')).bottom<=y||R(document.getElementById('caFicheHist')).bottom<=y,new Set(t.map(x=>R(x).top)).size===1&&R(t[5]).right<=R(k).right,k.scrollWidth<=k.clientWidth]; caFermer(); caOuvrir('a'); await attendre(60); r.push(k.scrollTop===0); caFermer(); return r; })); }
  await p.setViewportSize({width:1400,height:950}); chk('Fiche : boutons toujours visibles, langues sur une ligne, réouverte en haut (quatre écrans)',l.every(r=>r.every(Boolean)),JSON.stringify(l)); }

console.log('=== 6. LES VENTES ===');
const v6=await p.evaluate(async()=>{
  const out={};
  JOUR='2026-12-14'; caChiffres=true; caOu=''; caRecherche=''; caEtatFiltre='';
  // La carte e (Abra) est à vendre depuis le début ; b et c l'ont été en route.
  caGrouper('ventes'); await attendre(150);
  const liste=i=>[...document.querySelectorAll('.ca-ventes .ca-sec-ventes')[i].querySelectorAll('tbody tr')].map(t=>t.dataset.k).join();
  out.onglet=document.querySelector('.ca-vue.on').textContent;
  out.aVendre=liste(0); out.vendues=liste(1);
  out.kpis=[...document.querySelectorAll('.ca-ventes-kpis .jp-kpi')].map(k=>k.querySelector('.jp-kpi-l').textContent+' '+k.querySelector('.jp-kpi-v').textContent.replace(/\s+/g,' ').trim()).join(' | ');
  out.pasDeTotauxPage=!document.querySelector('#caKpis .jp-kpis')&&!document.querySelector('#caInd .ca-ind');
  // La tuile porte « À vendre ».
  caGrouper('etiquette'); await attendre(120);
  out.badge=!!document.querySelector('.ca-tuile[data-k="e"] .ca-av')&&!document.querySelector('.ca-tuile[data-k="a"] .ca-av');
  // Vendre e : la fenêtre propose mon prix et la date du jour.
  caGrouper('ventes'); await attendre(120);
  document.querySelector('.ca-sec-ventes tr[data-k="e"] .btn-nav').click(); await attendre(60);
  out.propose=document.getElementById('caVentePrix').value+'|'+document.getElementById('caVenteLe').value;
  document.getElementById('caVentePrix').value='42,5';
  await caVenteValider(); await attendre(80); await caVider(); await attendre(30);
  const e=caParId('e');
  out.vendue=[e.statut,e.vendue_prix,e.vendue_le,cartes.some(c=>c.id==='e'),cartesVendues.some(c=>c.id==='e')].join('|');
  out.ligne=ONGLETS.cartes.find(x=>x[0]==='e').slice(20).join('|');
  out.hist=caHistDernier('e').vente+':'+caHistDernier('e').source+':'+caHistDernier('e').date;
  out.vendues2=liste(1);
  // Annuler (le bandeau « annuler »).
  await ANNUL[ANNUL.length-1].fn(); await attendre(60);
  out.annule=[caParId('e').statut,cartes.some(c=>c.id==='e')].join('|');
  // Remettre une vendue en collection.
  await caVenteAnnuler('f'); await attendre(60);
  const f=caParId('f'); out.remise=[f.statut,f.vendue_prix,f.vendue_le,cartes.some(c=>c.id==='f')].join('|');
  // Retirer de la vente.
  await caRetirerVente('c'); await attendre(40); out.retiree=caParId('c').statut;
  // Dans la fiche : à vendre / en collection, et « Vendue… ».
  caOuvrir('b'); await attendre(60);
  out.ficheBoutons=[...document.querySelectorAll('#caStatut button')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join('|');
  [...document.querySelectorAll('#caStatut button')].find(b=>b.textContent==='En collection').click();
  await caEnregistrer(); await attendre(60);
  out.ficheStatut=caParId('b').statut;
  caOuvrir('b'); await attendre(40);
  [...document.querySelectorAll('#caStatut button')].find(b=>/Vendue/.test(b.textContent)).click(); await attendre(120);
  out.ficheVente=document.getElementById('caVenteModal').classList.contains('open');
  document.getElementById('caVentePrix').value='65'; await caVenteValider(); await attendre(60);
  caOuvrir('b'); await attendre(40);
  out.ficheVendue=document.getElementById('caStatut').textContent.replace(/\s+/g,' ').trim();
  caFermer();
  return out;
});
chk('Un onglet « Ventes » : à vendre, puis vendues',v6.onglet==='Ventes'&&v6.aVendre.split(',').sort().join()==='b,c,e'&&v6.vendues==='f',JSON.stringify([v6.aVendre,v6.vendues]));
chk('...ses chiffres : vendues, encaissé, plus-value réalisée, à vendre',/^Vendues 1 \| Encaissé 35 € \| Plus-value réalisée \+23 € \+192 % \| À vendre 3 /.test(v6.kpis),v6.kpis);
chk('...sans les totaux de la collection, qui n\'y ont pas de sens',v6.pasDeTotauxPage===true);
chk('Une carte à vendre le montre sur sa vignette',v6.badge===true);
chk('« Vendue… » propose mon prix et la date du jour',v6.propose==='40|2026-12-14',v6.propose);
chk('Vendue : elle sort de la collection, prix et date écrits dans le classeur',v6.vendue==='vendue|42.5|2026-12-14|false|true'&&v6.ligne==='vendue|42.5|2026-12-14',JSON.stringify([v6.vendue,v6.ligne]));
chk('...le prix de vente entre dans l\'historique',v6.hist==='42.5:vente:2026-12-14',v6.hist);
chk('...en tête des vendues (la plus récente d\'abord)',v6.vendues2==='e,f',v6.vendues2);
chk('« Annuler » remet la carte à vendre, dans la collection',v6.annule==='a_vendre|true',v6.annule);
chk('« Remettre en collection » annule une vente',v6.remise==='|||true',v6.remise);
chk('« Retirer » la retire de la vente',v6.retiree==='',v6.retiree);
chk('La fiche : en collection / à vendre / vendue…',v6.ficheBoutons==='En collection|À vendre*|Vendue…'&&v6.ficheStatut==='',JSON.stringify([v6.ficheBoutons,v6.ficheStatut]));
chk('...« Vendue… » enregistre la fiche puis demande le prix',v6.ficheVente===true);
chk('...une carte vendue le dit, et peut revenir',/^Vendue 65 € le 14\/12\/26 Remettre en collection$/.test(v6.ficheVendue),v6.ficheVendue);

console.log('=== 7. LA SAUVEGARDE ===');
const s7=await p.evaluate(async()=>{
  const out={};
  const t=k=>BK_TABLES.find(x=>x[0]===k);
  const cs=t('cartes')[2](), hs=t('cartes_prix')[2]();
  out.vendues=cs.filter(c=>c.statut==='vendue').map(c=>c.id).join();
  out.total=cs.length===cartes.length+cartesVendues.length;
  out.hist=hs.length===[...caHist.values()].flat().length&&hs.length>0;
  // Restaurer : les vendues retournent à part, l'historique revient.
  const sc=cs.map(c=>({...c})), sh=hs.map(p=>({...p}));
  cartes=[]; cartesVendues=[]; caHist=new Map();
  t('cartes')[3](sc); t('cartes_prix')[3](sh);
  out.restaure=[cartes.length,cartesVendues.length,[...caHist.values()].flat().length].join('|');
  out.cle=bkKey('cartes_prix',sh[0])===sh[0].carte+'|'+sh[0].date;
  return out;
});
chk('La sauvegarde emporte les cartes vendues et l\'historique des prix',s7.vendues==='b'&&s7.total&&s7.hist,JSON.stringify(s7));
chk('...et la restauration les remet à leur place',/^5\|1\|\d+$/.test(s7.restaure)&&s7.cle,JSON.stringify(s7));

console.log('=== 8. UN GRAND TABLEAU S\'AFFICHE PAR LOTS ===');
const g8=await p.evaluate(async()=>{
  const out={};
  const sauve=cartes;
  cartes=Array.from({length:230},(_,i)=>({id:'g'+i,section:'',nom:'Carte '+i,url:'',prix:i,vente:i*2,tags:['X'],image:'',drive_id:'',ref:'',cote:null,
    ordre:i,etat:'',raison:'',created_at:'2026-11-01',updated_at:'2026-11-01',langue:'',case:'',condition:'NM',commentaire:'',statut:''}));
  caOu=''; caRecherche=''; caEtatFiltre=''; caTabTri={col:'prix',dir:-1};
  caGrouper('tableau');
  out.dabord=document.querySelectorAll('.ca-tab tbody tr').length;
  for(let i=0;i<40&&document.querySelectorAll('.ca-tab tbody tr').length<230;i++)await attendre(50);
  out.ensuite=document.querySelectorAll('.ca-tab tbody tr').length;
  out.ordre=[...document.querySelectorAll('.ca-tab tbody tr')].slice(58,62).map(t=>t.dataset.k).join();
  out.pied=document.getElementById('caTabPied').textContent.replace(/\s+/g,' ').trim().slice(0,10);
  cartes=sauve; caGrouper('etiquette'); await attendre(80);
  return out;
});
chk('Les 60 premières lignes tout de suite, le reste juste après, dans l\'ordre',g8.dabord===60&&g8.ensuite===230&&g8.ordre==='g171,g170,g169,g168',JSON.stringify(g8));
chk('...les totaux comptent toutes les lignes',g8.pied==='230 cartes',g8.pied);

console.log('=== 9. UN BANDEAU QUI NE BOUGE PAS, LES LIENS CARDMARKET ===');
const b9=await p.evaluate(async()=>{
  const out={};
  caOu=''; caRecherche=''; caEtatFiltre=''; caChiffres=false; caDeplacement=false; caReordonner=false;
  const pos=()=>{ const r=e=>{ const b=e.getBoundingClientRect(); return [Math.round(b.left),Math.round(b.top),Math.round(b.width)].join(','); };
    return [...document.querySelectorAll('.ca-actions button,.ca-vue')].map(r).concat([r(document.getElementById('caQ')),r(document.querySelector('.ca-tri-t')),
      r(document.getElementById('caEtatF')),r(document.querySelector('.ca-tete .ca-lieux'))]).join(' '); };
  const vues={};
  for(const v of ['etiquette','set','etat','tableau','ventes']){ caGrouper(v); await attendre(120); vues[v]=pos(); }
  out.stables=new Set(Object.values(vues)).size===1;
  out.diff=Object.entries(vues).map(([k,v])=>k+':'+v.split(' ').slice(-4).join(' ')).join(' / ');
  // Les mêmes boutons partout, grisés là où ils n'ont pas d'objet.
  caGrouper('tableau'); await attendre(80);
  out.grises=[...document.querySelectorAll('.ca-actions button')].map(b=>b.textContent+(b.disabled?'(gris)':'')).join('|');
  // Activer un mode remplit le bouton, sans changer son libellé.
  caGrouper('etiquette'); await attendre(80);
  const dep=()=>[...document.querySelectorAll('.ca-actions button')].find(b=>/Déplacer/.test(b.textContent));
  const m=()=>document.querySelector('.ca-plus'), vu=()=>!!dep().offsetParent&&dep().getBoundingClientRect().width>0;
  out.menu=[!!dep().closest('.ca-plus>div'),m().open]; m().querySelector('summary').click(); await attendre(40); out.menu.push(m().open,vu()); dep().click(); await attendre(80);
  out.mode=dep().getAttribute('aria-pressed')+'|'+dep().textContent+'|'+(vu()&&!dep().closest('.ca-plus')); out.menu.push(m().open);
  m().querySelector('summary').click(); await attendre(30); document.querySelector('.ca-titre').click(); await attendre(30); out.menu.push(m().open);
  caDeplacementBascule(); await attendre(60);
  // Le lien Cardmarket dans le tableau.
  const a=caParId('a'); a.url='https://www.cardmarket.com/fr/Pokemon/Products/Singles/Base-Set/Charizard-BS4';
  caGrouper('tableau'); await attendre(120);
  const l=document.querySelector('.ca-tab tr[data-k="a"] .ca-tc-lien a');
  out.lien=l?[l.textContent,l.getAttribute('href'),l.target,l.rel].join('|'):'';
  out.sansLien=document.querySelector('.ca-tab tr[data-k="d"] .ca-tc-lien').textContent==='';
  // La revue : le lien, et le rappel de l'état et du commentaire.
  a.condition='NM'; a.commentaire='coin haut gauche blanchi';
  caRevueOuvrir('toutes'); await attendre(80);
  out.rappel=document.querySelector('.ca-revue-rappel').textContent.replace(/\s+/g,' ').trim();
  const lr=document.querySelector('.ca-revue-prix .ca-cm'); out.lienRevue=lr?lr.textContent+'|'+lr.target:'';
  caRevueAller(2); await attendre(40);
  out.rappelSans=document.querySelector('.ca-revue-rappel').textContent.replace(/\s+/g,' ').trim();
  caRevueFermer(); a.url='';
  caGrouper('etiquette'); await attendre(60);
  return out;
});
chk('Les boutons, les onglets, la recherche et les filtres restent à la même place dans les cinq vues',b9.stables===true,b9.diff);
chk('...les mêmes boutons partout, grisés quand ils n\'ont pas d\'objet',b9.grises==='✥Déplacer(gris)|⇅Ordre(gris)|↻Cotes|ΣChiffres|⚡Revue|+Carte',b9.grises);
chk('...un mode en cours sort du menu, rempli, sous le même nom',b9.mode==='true|✥Déplacer|true',b9.mode);
chk('...le menu « ⋯ » s\'ouvre, se ferme au choix et au clic ailleurs',b9.menu.join()==='true,false,true,true,false,false',b9.menu);
chk('Le tableau a un lien Cardmarket qui ouvre un nouvel onglet',b9.lien==='Cardmarket ↗|https://www.cardmarket.com/fr/Pokemon/Products/Singles/Base-Set/Charizard-BS4|_blank|noopener noreferrer'&&b9.sansLien,JSON.stringify([b9.lien,b9.sansLien]));
chk('La revue rappelle l\'état noté et son commentaire',b9.rappel==='État noté : NM Near Mint · coin haut gauche blanchi',b9.rappel);
chk('...et donne le lien pour vérifier le prix sur Cardmarket',b9.lienRevue==='Vérifier sur Cardmarket ↗|_blank',b9.lienRevue);
chk('...ou dit qu\'aucun état n\'est noté',/^(Aucun état noté|État noté : )/.test(b9.rappelSans),b9.rappelSans);

console.log('=== 10. LE BILAN DE SANTÉ : CE QUI POUVAIT CASSER ===');
const c10=await p.evaluate(async()=>{
  const out={};
  JOUR='2026-12-20'; caGroupe='etiquette'; caOu=''; caRecherche=''; caEtatFiltre='';
  cartesLoaded=false; await loadCartes(); await caVider(); renderCartes(); await attendre(120);
  // 1. Un changement fait LE MÊME JOUR sur un autre appareil est vu par la relecture.
  const l=ONGLETS.cartes.find(x=>x[0]==='a'); l[2]='Dracaufeu (autre appareil)'; l[15]=JOUR;
  const av=caEmpreinte(); cartesLoaded=true; cartesLoadedAt=0;
  await caRelireFond(); await attendre(80);
  out.memeJour=(document.querySelector('.ca-tuile[data-k="a"] .ca-nom')||{}).textContent;
  // 2. Une modification faite pendant la relecture n'est pas écrasée.
  const sb=window.sheetBatchGet; let lacher;
  window.sheetBatchGet=r=>new Promise(ok=>{ lacher=()=>ok(sb(r)); });
  const rel=loadCartes(); await attendre(20);
  const b=caParId('b'); b.vente=99; caSauverBientot(b,'tableau');
  lacher(); await rel; window.sheetBatchGet=sb;
  out.pendant=caParId('b').vente;
  await caVider(); await attendre(30);
  out.ecrite=ONGLETS.cartes.find(x=>x[0]==='b')[5];
  // 3. Un onglet d'historique qui refuse : les cartes se lisent quand même.
  window.sheetBatchGet=r=>r.some(x=>/^cartes_prix!/.test(x))?Promise.reject(new Error('400')):sb(r);
  cartes=[]; cartesLoaded=false; caHistLuA=0; let erreur=null;
  try{ await loadCartes(); }catch(e){ erreur=e.message; }
  window.sheetBatchGet=sb;
  out.sansHist=[erreur,cartes.length>0,caHistPret].join('|');
  cartesLoaded=false; await loadCartes();
  // 4. Des exemplaires en plus d'une carte vendue sont de nouvelles cartes.
  const v=cartesVendues[0]; caOuvrir(v.id); await attendre(40);
  document.getElementById('caNb').value='2'; await caEnregistrer(); await attendre(60);
  const nouvelles=cartes.filter(c=>c.nom===v.nom&&c.id!==v.id);
  out.copies=nouvelles.length+'|'+nouvelles.every(c=>!c.statut&&c.vendue_prix==null)+'|'+caParId(v.id).statut;
  // 5. « Vendue… » depuis une fiche invalide (sans nom) n'ouvre pas la vente.
  caOuvrir('c'); await attendre(40); document.getElementById('caNom').value='';
  await caFicheVendre(); await attendre(40);
  out.ficheInvalide=document.getElementById('caVenteModal').classList.contains('open')+'|'+document.getElementById('caModal').classList.contains('open');
  caFermer();
  // 6. La revue lancée depuis l'onglet Ventes passe les cartes à vendre.
  caGrouper('ventes'); await attendre(80);
  caRevueOuvrir('toutes'); out.revueVentes=caRv.ids.every(id=>caParId(id).statut==='a_vendre')&&caRv.ids.length>0; caRevueFermer();
  // 7. Une cellule du tableau en cours de saisie n'est pas remplacée par la relecture.
  caGrouper('tableau'); await attendre(120);
  const inp=document.querySelector('.ca-tab tbody tr [data-f="vente"]'); inp.focus(); inp.value='12';
  const l2=ONGLETS.cartes.find(x=>x[0]==='d'); l2[2]='Mélofée (ailleurs)';
  cartesLoadedAt=0; await caRelireFond(); await attendre(60);
  out.saisie=(document.activeElement===inp)+'|'+inp.value+'|'+caParId('d').nom;
  inp.blur(); caGrouper('etiquette'); await attendre(60);
  return out;
});
chk('Bilan : un changement fait le même jour ailleurs est vu par la relecture',c10.memeJour==='Dracaufeu (autre appareil)',c10.memeJour);
chk('Bilan : une modification pendant la relecture n\'est pas écrasée',c10.pendant===99&&c10.ecrite==='99',JSON.stringify([c10.pendant,c10.ecrite]));
chk('Bilan : l\'historique en panne n\'empêche pas de lire les cartes',c10.sansHist==='|true|false',c10.sansHist);
chk('Bilan : des exemplaires en plus d\'une carte vendue sont de nouvelles cartes',c10.copies==='2|true|vendue',c10.copies);
chk('Bilan : « Vendue… » sur une fiche invalide n\'ouvre pas la vente',c10.ficheInvalide==='false|true',c10.ficheInvalide);
chk('Bilan : la revue depuis l\'onglet Ventes passe les cartes à vendre',c10.revueVentes===true);
chk('Bilan : une cellule en cours de saisie n\'est pas remplacée par la relecture',c10.saisie==='true|12|Mélofée (ailleurs)',c10.saisie);

console.log('=== 11. LES ÉCRITURES QUI ÉCHOUENT ===');
const e11=await p.evaluate(async()=>{
  const out={};
  // Une écriture de cartes refusée : les cartes restent en attente, et partent ensuite.
  const sbu=window.sheetBatchUpsert; let refus=true;
  window.sheetBatchUpsert=async(sh,rows)=>{ if(sh==='cartes'&&refus)return false; return sbu(sh,rows); };
  const c=caParId('a'); c.vente=321; caSauverBientot(c,'tableau');
  await caVider();
  out.gardee=!!caAttenteEcr['a']&&ONGLETS.cartes.find(x=>x[0]==='a')[5]!=='321';
  refus=false; await caVider();
  out.ecrite=ONGLETS.cartes.find(x=>x[0]==='a')[5]==='321'&&!caAttenteEcr['a'];
  // Une écriture qui jette (réseau coupé) : pareil, et l'historique ne bloque rien.
  window.sheetBatchUpsert=async()=>{ throw new Error('réseau'); };
  c.vente=322; caSauverBientot(c,'tableau'); let jete=null;
  try{ await caVider(); }catch(e){ jete=e.message; }
  out.jette=jete===null&&!!caAttenteEcr['a'];
  window.sheetBatchUpsert=sbu; await caVider(); await attendre(20);
  out.rattrape=ONGLETS.cartes.find(x=>x[0]==='a')[5]==='322';
  // La file hors ligne : ce qui arrive pendant l'envoi n'est pas effacé.
  const sauveQ=writeQueue.slice(); writeQueue=[{kind:'upsert',sheet:'cartes',rows:[caRow(c)]}];
  let lacher; window.sheetBatchUpsert=(sh,rows,rej)=>new Promise(ok=>{ lacher=()=>ok(sbu(sh,rows)); });
  const f=flushWriteQueue(); await attendre(10);
  enqueueWrite({kind:'upsert',sheet:'cartes',rows:[caRow(caParId('b'))]});
  lacher(); await f;
  out.file=writeQueue.length===1&&writeQueue[0].rows[0][0]==='b';
  window.sheetBatchUpsert=sbu; writeQueue=sauveQ; queueSave();
  return out;
});
chk('Une écriture de cartes refusée garde les cartes en attente, puis les écrit',e11.gardee&&e11.ecrite,JSON.stringify(e11));
chk('...une écriture qui jette (réseau coupé) aussi, sans erreur',e11.jette&&e11.rattrape,JSON.stringify(e11));
chk('La file hors ligne garde ce qui arrive pendant son envoi',e11.file===true);

console.log('=== 12. L\'HISTORIQUE NE SE RELIT PAS TOUTES LES 2 MINUTES ===');
const h12=await p.evaluate(async()=>{
  const out={}, sb=window.sheetBatchGet, lus=[];
  window.sheetBatchGet=r=>{ lus.push(r.join('+')); return sb(r); };
  caHistLuA=0; cartesLoaded=false; await loadCartes();
  out.premier=lus.pop();
  await loadCartes(); out.ensuite=lus.pop();
  // Un changement de prix relu ailleurs reste suivi, sans relire l'historique.
  const n0=caHistDe('e').length; const l=ONGLETS.cartes.find(x=>x[0]==='e'); l[5]='45';
  await loadCartes(); out.suivi=caHistDe('e').length===n0+1&&caHistDernier('e').vente===45;
  caHistLuA=Date.now()-31*60000; await loadCartes(); out.trenteMin=lus.pop();
  window.sheetBatchGet=sb;
  return out;
});
chk('L\'historique se lit au premier chargement…',/cartes_prix/.test(h12.premier),h12.premier);
chk('...pas à chaque relecture des cartes',!/cartes_prix/.test(h12.ensuite),h12.ensuite);
chk('...un changement venu d\'ailleurs reste noté',h12.suivi===true);
chk('...et il se relit au bout de 30 minutes',/cartes_prix/.test(h12.trenteMin),h12.trenteMin);

console.log('=== 13. LE SET 151 PAR VERSION, À L\'ENVERS PAR DÉFAUT ===');
const i13=await p.evaluate(async()=>{
  const out={};
  // Quelques cartes de 151 : la normale et la reverse du n° 1, la reverse du
  // n° 2, Mew-ex (une seule version).
  const M=(id,nom,k)=>caRow({id,section:'',nom,url:'',prix:1,vente:null,tags:['151'],image:'',drive_id:'',ref:'',cote:null,ordre:1,etat:'',raison:'',
    created_at:'2026-12-01',updated_at:'2026-12-01',langue:'fr',case:k,condition:'NM',commentaire:'',statut:'',vendue_prix:null,vendue_le:''});
  ONGLETS.cartes.push(M('p1','Bulbizarre','sv3pt5/1'),M('p1r','Bulbizarre','sv3pt5/1:r'),M('p2r','Herbizarre','sv3pt5/2:r'),M('p151','Mew-ex','sv3pt5/151'));
  try{ localStorage.removeItem(LS_CA_SENS); }catch(e){} caSetSensPerso={};
  cartesLoaded=false; await loadCartes();
  out.code=typeof caImport151+'|'+typeof caImport151Versions;
  caGroupe='set'; caSetFiltre=''; caManquantes=false; caEtatFiltre=''; caRecherche=''; renderCartes(); await attendre(250);
  const sec=t=>[...document.querySelectorAll('.ca-sec')].find(x=>x.dataset.t===t);
  const nums=t=>[...sec(t).querySelectorAll('.ca-grille .ca-num')].map(x=>x.textContent.replace(/\s+/g,' ').trim());
  out.set=sec('151').querySelector('.ca-sec-n').textContent.replace(/\s+/g,' ').trim();
  out.badges=sec('151').querySelectorAll('.ca-num .ca-ver-r').length;
  // Par défaut, du dernier au premier : les promos, 207 … 1 ; les versions
  // d'un même numéro restent dans leur ordre.
  let n=nums('151'); out.debut=n.slice(0,12).join(',')+'|'+n.slice(34,37).join(',');
  out.fin=n.slice(-5).join(',');
  const i4=n.indexOf('4'); out.quatre=n.slice(i4,i4+3).join(',');
  out.bouton=sec('151').querySelector('.ca-sens').textContent+'|'+sec('151').querySelector('.ca-sens').getAttribute('aria-pressed');
  out.base=nums('Set de base').slice(0,2).join(',')+'|'+sec('Set de base').querySelector('.ca-sens').textContent;
  out.lignee=!!document.querySelector('.ca-sec[data-t^="Abra"] .ca-sens');
  // Le bouton bascule, et l'appareil s'en souvient ; revenir au défaut l'oublie.
  sec('151').querySelector('.ca-sens').click(); await attendre(150);
  n=nums('151'); out.apres=n.slice(0,3).join(',')+'|'+n.slice(-1)[0];
  out.memo=localStorage.getItem(LS_CA_SENS);
  sec('151').querySelector('.ca-sens').click(); await attendre(150);
  out.retour=nums('151')[0]+'|'+localStorage.getItem(LS_CA_SENS);
  // En mode « Ordre » (ranger les groupes), pas de bouton.
  caOrdreBascule(); await attendre(80); out.ordre=!document.querySelector('.ca-sens'); caOrdreBascule(); await attendre(80);
  caGroupe='etiquette'; renderCartes(); await attendre(150);
  out.tuileRev=(document.querySelector('.ca-tuile[data-k="p1r"] .ca-ver')||{}).textContent+'|'+!document.querySelector('.ca-tuile[data-k="p1"] .ca-ver');
  // La fiche : choisir la version range la carte dans l'autre case.
  caOuvrir('p1'); await attendre(40);
  out.choix=[...document.querySelectorAll('#caVersion button')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join('|');
  // Les tirages spéciaux : une case vide chacun, qui dit d'où vient la carte ;
  // leur prix est celui de leur fiche, ou rien — jamais celui de la normale.
  const c151=CA_COLLECTIONS.find(c=>c.id==='sv3pt5').cases, tir=c151.filter(e=>caVerPromo(e.ver));
  out.tirages=[tir.length,new Set(c151.map(e=>e.k)).size===c151.length,tir.every(e=>CA_TIRAGES[e.k]&&CA_VERSIONS[e.ver]&&/ca-rar-P"/.test(caRarHtml(e.k))),Object.keys(CA_TIRAGES).length,tir.filter(e=>cartes.some(c=>caCaseDe(c)===e.k)).length].join('|');
  const v=(id,trend)=>({type:'holo',pricing:{cardmarket:{idProduct:id,trend}}}), fiche={pricing:{cardmarket:{idProduct:10,trend:1,'trend-holo':2}},variants_detailed:[v(10,1),v(720366,30),v(733800,5)]};
  out.cotes=['sv3pt5/4','sv3pt5/4:r','sv3pt5/4:tg','sv3pt5/4:te','sv3pt5/63:c','sv3pt5/205'].map(k=>caDexCoteVersion(fiche,k)).join('|');
  caFermer(); const avantTir=cartes.length; caCase('sv3pt5','sv3pt5/4:tg'); out.fenetreTir=[document.getElementById('caCaseTitre').textContent,document.getElementById('caCaseOu').textContent].join('|');
  caCase('sv3pt5','sv3pt5/2'); out.fenetreTir+='|'+document.getElementById('caCaseOu').textContent+'|'+(cartes.length===avantTir); modalFerme('caCaseModal'); caCaseEd=null; caOuvrir('p1'); await attendre(40);
  [...document.querySelectorAll('#caVersion button')].find(b=>b.textContent==='Reverse').click();
  await caEnregistrer(); await attendre(40);
  out.change=caParId('p1').case;
  caOuvrir('p1'); await attendre(30); [...document.querySelectorAll('#caVersion button')].find(b=>b.textContent==='Normale').click(); await caEnregistrer();
  out.retourFiche=caParId('p1').case;
  caOuvrir('a'); await attendre(30); out.sansChoix=document.getElementById('caVersionF').hidden; caFermer();
  return out;
});
chk('Le code de conversion du 151 est retiré',i13.code==='undefined|undefined',i13.code);
chk('Vue par set : 151 complet (207 cartes, chaque version, promos) : 4 / 398, 153 cases reverse étiquetées',/^4 \/ 398/.test(i13.set)&&i13.badges===153,JSON.stringify([i13.set,i13.badges]));
chk('151 s\'affiche à l\'envers par défaut : les promos, puis 207 … 1',
  i13.debut==='SVP 53,SVP 52,SVP 51,SVP 51 Pkmn Center,SVP 50,SVP 49,SVP 49 Géante,SVP 48,SVP 47,SVP 46,205 Métal,205 Géante|1 Tampon 151,1 Rev. cosmos,207'&&i13.fin==='3,2,2 Reverse,1,1 Reverse',JSON.stringify([i13.debut,i13.fin]));
chk('...les versions d\'un numéro gardent leur ordre (normale, holo, reverse)',i13.quatre==='4,4 Holo,4 Reverse',JSON.stringify([i13.quatre,i13.fin]));
chk('...le bouton le dit ; les autres sets restent dans l\'ordre, les lignées n\'en ont pas',i13.bouton==='n° ↓|true'&&i13.base==='1,2|n° ↑'&&i13.lignee===false,JSON.stringify(i13));
chk('Le bouton remet dans l\'ordre, et l\'appareil s\'en souvient',i13.apres==='1,1 Reverse,2|SVP 53'&&i13.memo==='{"sv3pt5":false}',JSON.stringify([i13.apres,i13.memo]));
chk('...un second clic revient au défaut et l\'oublie',i13.retour==='SVP 53|{}',i13.retour);
chk('...pas de bouton pendant qu\'on range les groupes',i13.ordre===true);
chk('La vignette d\'une reverse le dit, celle d\'une normale non',i13.tuileRev==='Rev|true',i13.tuileRev);
chk('La fiche propose la version ; la choisir range la carte dans l\'autre case',i13.choix==='Normale*|Reverse|Tampon 151|Rev. cosmos'&&i13.change==='sv3pt5/1:r'&&i13.retourFiche==='sv3pt5/1',JSON.stringify(i13));
chk('Les 28 tirages spéciaux de 151 : une case à part, décrite, classée promo, vide au départ',i13.tirages==='28|true|true|28|0',i13.tirages);
chk('...leur cote est celle de leur fiche, sinon rien ; les autres versions gardent la leur',i13.cotes==='1|2|30|||5',i13.cotes);
chk('...la fenêtre d\'une case manquante dit d\'où vient le tirage, sans créer de carte',i13.fenetreTir==='151 — N° 4 · GameStop|Tampon GameStop, offerte avec un achat (États-Unis, Canada).||true',i13.fenetreTir);
chk('...pas de choix pour une carte d\'un set sans versions',i13.sansChoix===true);

console.log('=== 14. G PUIS UNE LETTRE ===');
const g14=await p.evaluate(async()=>{
  const out={}, touche=k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
  switchPage('board'); await attendre(80);
  touche('g'); out.aide=!!document.getElementById('gAide')&&/Cartes/.test(document.getElementById('gAide').textContent);
  touche('c'); await attendre(120); out.cartes=curPage+'|'+!document.getElementById('gAide');
  touche('g'); touche('f'); await attendre(150); out.finances=curPage;
  touche('g'); touche('x'); await attendre(50); out.autre=curPage+'|'+!document.getElementById('gAide');
  touche('c'); await attendre(50); out.sansG=curPage;
  touche('g'); await attendre(2200); out.efface=!document.getElementById('gAide');
  openShortcuts(); out.fenetre=/G puis une lettre/.test(document.getElementById('scList').textContent); closeShortcuts();
  // La fiche : la touche ?, le bouton de l'en-tête, la palette ; elle reprend
  // toutes les lettres, et les touches de la revue des cartes.
  touche('?'); await attendre(50); const sc=document.getElementById('scModal');
  out.touche=sc.classList.contains('open');
  // Une lettre par page du menu, aucune en double.
  const menuPages=ESPACES.flatMap(e=>e[2].map(x=>x[0])).filter(x=>!PAGES_MASQUEES.includes(x)), gs=NAV_G.map(x=>x[0]);
  out.lettres=(menuPages.every(x=>NAV_G.some(y=>y[1]===x))&&new Set(gs).size===gs.length&&document.querySelectorAll('#scList .sc-g kbd').length===gs.length)+'|'+/Revue rapide/i.test(document.getElementById('scList').textContent)+'|'+/MT, NM, EX, GD, LP, PO/.test(document.getElementById('scList').textContent);
  closeShortcuts(); await attendre(30);
  const bt=document.querySelector('.header-right .sc-btn'); out.bouton=!!bt&&getComputedStyle(bt).display!=='none';
  bt.click(); await attendre(30); out.clic=sc.classList.contains('open'); closeShortcuts();
  out.palette=cmdSearch('raccourcis').some(x=>x.label==='Raccourcis clavier')+'|'+cmdSearch('cartes').some(x=>x.kind==='Page'&&x.label==='Cartes');
  touche('g'); out.renvoi=/\?\s*toutes les touches/.test(document.getElementById('gAide').textContent); gFin();
  switchPage('cartes'); await attendre(80);
  return out;
});
chk('G affiche les lettres ; G puis C ouvre les Cartes',g14.aide&&g14.cartes==='cartes|true',JSON.stringify(g14));
chk('...G puis F les Finances ; une autre lettre ne fait rien',g14.finances==='finances'&&g14.autre==='finances|true'&&g14.sansG==='finances',JSON.stringify(g14));
chk('...le rappel s\'efface seul, et la fenêtre des raccourcis le présente',g14.efface&&g14.fenetre,JSON.stringify(g14));
chk('La fiche des raccourcis : touche ?, bouton ⌨ de l\'en-tête, palette',g14.touche&&g14.bouton&&g14.clic&&g14.palette==='true|true',JSON.stringify(g14));
chk('...elle liste toutes les pages du menu (G + lettre) et les touches de la revue des cartes',g14.lettres==='true|true|true'&&g14.renvoi,JSON.stringify(g14));

console.log('=== 15. LE SET DES 30 ANS ===');
const t15=await p.evaluate(async()=>{
  const out={};
  // Trois cartes des 30 ans : un Pikachu, un ex du set, une promo MEP.
  const M=(id,nom,k)=>caRow({id,section:'',nom,url:'',prix:1,vente:null,tags:['30 ans'],image:'',drive_id:'-',ref:'',cote:null,ordre:1,etat:'',raison:'',
    created_at:'2026-12-01',updated_at:'2026-12-01',langue:'fr',case:k,condition:'NM',commentaire:'',statut:'',vendue_prix:null,vendue_le:''});
  ONGLETS.cartes.push(M('t1','Pikachu','me55/23'),M('t2','Noctali-ex','me55/92'),M('t3','Amphinobi-ex','mep/99'));
  cartesLoaded=false; await loadCartes();
  // La vue par set : 3 sur 208, la Collection Classique et les promos y sont.
  caGroupe='set'; caSetFiltre=''; caManquantes=false; renderCartes(); await attendre(250);
  const sec=[...document.querySelectorAll('.ca-sec')].find(x=>x.dataset.t==='30 ans');
  out.set=sec?sec.querySelector('.ca-sec-n').textContent.replace(/\s+/g,' ').trim():'';
  const nums=sec?[...sec.querySelectorAll('.ca-grille .ca-num')].map(x=>x.textContent.trim()):[];
  out.ordre=nums.slice(0,2).join(',')+'|'+nums.includes('CC 1')+'|'+nums.slice(-1)[0];
  out.sens=sec?sec.querySelector('.ca-sens').textContent:'';
  out.image=(sec.querySelector('.ca-manque img')||{}).getAttribute?sec.querySelector('.ca-manque img').getAttribute('src'):'';
  out.puceSet=!!document.querySelector('.ca-setf .sb-tag[data-s="me55"]');
  caGroupe='etiquette'; renderCartes(); await attendre(150);
  out.puceEtiquette=[...document.querySelectorAll('.ca-lieux .sb-tag')].some(x=>x.textContent==='30 ans');
  // Une image TCGdex d'une carte saisie à la main la range dans sa case.
  out.cle=caCleDe({image:'https://assets.tcgdex.net/fr/me/30th/149/high.webp'})+'|'+caCleDe({image:'https://assets.tcgdex.net/fr/me/30th-c/014/high.webp'});
  ONGLETS.cartes=ONGLETS.cartes.filter(x=>!/^t[123]$/.test(x[0])); cartesLoaded=false; await loadCartes();
  return out;
});
chk('Vue par set : 30 ans, 3 / 208, du n° 1 aux promos, Collection Classique comprise',/^3 \/ 208/.test(t15.set)&&t15.ordre==='1,2|true|MEP 110'&&t15.sens==='n° ↑',JSON.stringify([t15.set,t15.ordre,t15.sens]));
chk('...les cases manquantes ont l\'image française de TCGdex',/^https:\/\/assets\.tcgdex\.net\/fr\/me\/30th\/\d{3}\/low\.webp$/.test(t15.image),t15.image);
chk('...un filtre de set et une étiquette « 30 ans »',t15.puceSet&&t15.puceEtiquette,JSON.stringify(t15));
chk('Une image TCGdex des 30 ans range la carte dans sa case',t15.cle==='me55/149|me55c/14',t15.cle);

console.log('=== 16. LA COTE SYNCHRONISÉE, LES PLUS GRANDS ÉCARTS ===');
const s16=await p.evaluate(async()=>{
  const out={};
  for(let i=0;i<80&&caCoteEnCours;i++)await attendre(100);
  modalFerme('caCoteModal');
  // TCGdex simulé : le set 151, Bulbizarre (normale 0,18 €, reverse 0,37 €),
  // Herbizarre (le réseau échoue), Mew-ex (6,96 €).
  const appels=[], f0=window.fetch, rep=(code,j)=>({ok:code===200,status:code,json:async()=>j});
  window.fetch=async u=>{ u=String(u); if(!/api\.tcgdex\.net/.test(u))return f0(u); appels.push(u.replace(/^.*\/v2\//,''));
    if(/\/en\/sets\/sv03\.5$/.test(u))return rep(200,{cards:[{id:'sv03.5-001',localId:'001'},{id:'sv03.5-002',localId:'002'},{id:'sv03.5-151',localId:'151'}]});
    if(/\/en\/cards\/sv03\.5-001$/.test(u))return rep(200,{pricing:{cardmarket:{idProduct:1,trend:0.18,avg30:0.16,'trend-holo':0.37}}});
    if(/\/en\/cards\/sv03\.5-002$/.test(u))return rep(500,null);
    if(/\/en\/cards\/sv03\.5-151$/.test(u))return rep(200,{pricing:{cardmarket:{idProduct:3,trend:6.96}}});
    return rep(404,null); };
  caParId('p1').vente=2; caParId('p151').vente=3; caHistSuivre(caParId('p1'),'fiche'); caHistSuivre(caParId('p151'),'fiche');
  const h0=caHistDe('p1').length;
  caGroupe='etiquette'; caChiffres=true; renderCartes(); await attendre(80);
  out.bouton=!!document.getElementById('caCoteBtn');
  await caCoteSynchro(); await attendre(60);
  const c=id=>caParId(id);
  out.cotes=[c('p1').cote,c('p1r').cote,c('p151').cote,c('p2r').cote].join('|');
  out.ventes=[c('p1').vente,c('p1r').vente,c('p151').vente].join('|');
  out.appels=appels.filter(x=>/sets/.test(x)).length+'|'+appels.filter(x=>/cards/.test(x)).length;
  out.ecrite=String(ONGLETS.cartes.find(x=>x[0]==='p1')[10])+'|'+String(ONGLETS.cartes.find(x=>x[0]==='p1')[5]);
  out.hist=caHistDe('p1').length===h0;
  const m=document.getElementById('caCoteModal'); out.fenetre=m.classList.contains('open');
  const t=document.getElementById('caCoteCorps').textContent.replace(/\s+/g,' ');
  out.bilan=/3 cotes mises à jour/.test(t)+'|'+/Mew-ex/.test(t)+'|'+/1 carte non obtenue/.test(t)+'|'+/sans cote/.test(t);
  modalFerme('caCoteModal'); await attendre(30);
  out.etat=document.getElementById('caCoteEtat').textContent.replace(/\s+/g,' ');
  // Les écarts, dans les indicateurs.
  const bl=t2=>[...document.querySelectorAll('.ca-ind-b')].find(b=>b.querySelector('.ca-ind-t').textContent===t2);
  const au=bl('Mon prix au-dessus de la cote'), sous=bl('Mon prix sous la cote');
  out.dessus=au?au.textContent.replace(/\s+/g,' ').trim():'';
  out.sous=sous?sous.textContent.replace(/\s+/g,' ').trim():'';
  // Annuler remet les cotes d'avant.
  const an=ANNUL.filter(a=>/cotes? synchronisée/.test(a.m)).pop(); out.annuls=ANNUL.slice(-3).map(a=>a.m).join(' / ');
  if(an){ await an.fn(); await attendre(30); }
  out.annule=[c('p1').cote,c('p151').cote].join('|');
  window.fetch=f0; caChiffres=false;
  return out;
});
chk('Le bouton « Cotes » est dans l\'en-tête des cartes',s16.bouton===true);
chk('La synchro remplit la cote : la normale (trend), la reverse (trend-holo), un ex',s16.cotes==='0.18|0.37|6.96|',s16.cotes);
chk('...sans toucher à mon prix',s16.ventes==='2||3',s16.ventes);
chk('...un set lu une fois, une carte lue une fois pour ses deux versions',s16.appels==='1|3',s16.appels);
chk('...écrite dans le classeur, sans point d\'historique de mon prix',s16.ecrite==='0.18|2'&&s16.hist===true,JSON.stringify([s16.ecrite,s16.hist]));
chk('...et un bilan : mises à jour, mouvements, réseau, sans cote',s16.fenetre&&s16.bilan==='true|true|true|true',JSON.stringify([s16.fenetre,s16.bilan]));
chk('...rappelé sous l\'en-tête',/Cotes synchronisées le .* 3 mises à jour/.test(s16.etat),s16.etat);
chk('Indicateurs : les plus grands écarts entre mon prix et la cote',/Bulbizarre.*\+1,82.*\(\+1011 %\)/.test(s16.dessus)&&/Mew-ex.*−3,96.*\([-−]57 %\)/.test(s16.sous),JSON.stringify([s16.dessus,s16.sous]));
chk('Annuler remet les cotes d\'avant',s16.annule==='|',JSON.stringify(s16));

console.log('=== 17. LE TABLEAU EN GRANDES CARTES ===');
const g17=await p.evaluate(async()=>{
  const out={};
  try{ localStorage.removeItem(LS_CA_TAB_GRAND); }catch(e){} caTabGrand=false;
  caGroupe='tableau'; caRecherche=''; caOu=''; caEtatFiltre=''; switchPage('cartes'); renderCartes(); await attendre(200);
  const sw=()=>document.getElementById('caTabGrand'), taille=()=>{ const r=document.querySelector('.ca-tab .ca-tab-img').getBoundingClientRect(); return [Math.round(r.width),Math.round(r.height)]; };
  out.defaut=!!sw()&&sw().checked===false&&!document.querySelector('.ca-tab-wrap.ca-tab-grand')&&/Grandes cartes/.test(sw().closest('label').textContent);
  out.petit=taille();
  const avant=document.querySelector('.ca-tab tbody');
  sw().click(); await attendre(50);
  out.grand=taille(); out.meme=document.querySelector('.ca-tab tbody')===avant; out.memo=localStorage.getItem(LS_CA_TAB_GRAND);
  renderCartes(); await attendre(150);
  out.garde=sw().checked&&!!document.querySelector('.ca-tab-wrap.ca-tab-grand');
  sw().click(); await attendre(50);
  out.retour=taille(); out.memo2=localStorage.getItem(LS_CA_TAB_GRAND);
  caGroupe='etiquette';
  return out;
});
chk('Tableau : l\'interrupteur « Grandes cartes », éteint par défaut (petites cartes)',g17.defaut===true&&g17.petit[0]<40,JSON.stringify(g17));
chk('...allumé, les cartes grandissent (environ 3 fois) sans refaire le tableau',g17.grand[0]>=g17.petit[0]*2.5&&g17.grand[1]>=g17.petit[1]*2.5&&g17.meme===true,JSON.stringify(g17));
chk('...l\'appareil s\'en souvient ; éteint, elles redeviennent petites',g17.memo==='oui'&&g17.garde===true&&g17.retour.join()===g17.petit.join()&&g17.memo2==='non',JSON.stringify(g17));

// ── Rester au même endroit ────────────────────────────────────────────────
// Ajouter une carte loin dans les sets renvoyait en haut de la page : les sets
// hors de l'écran reprenaient leur hauteur supposée. Au doigt et à la souris,
// avec les vrais boutons, à l'aller comme au retour.
await Promise.all([['souris',1400,900,false],['doigt',390,844,true]].map(async([nom,w,h,t])=>{
  const c2=await b.newContext({viewport:{width:w,height:h},locale:'fr-FR',hasTouch:t,isMobile:t}), q=await c2.newPage(); q.on('pageerror',e=>errs.push(nom+' '+String(e).split('\n')[0])); await q.route(/^https/,r=>r.abort());
  await q.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await q.waitForFunction(()=>typeof renderCartes==='function');
  await q.evaluate(()=>{ document.getElementById('authScreen').style.display='none'; document.getElementById('loadOverlay').style.display='none'; window.offerUndo=(m,fn)=>{ window.DEFAIRE=fn; }; cartesLoaded=true; cartesLoadedAt=Date.now();
    cartes=Array.from({length:260},(_,i)=>({id:'c'+i,nom:'Carte '+i,url:'',prix:3,vente:5,tags:['Classeur','Boîte','Noé'][i%3],langue:'fr',condition:['NM','EX','GD'][i%3],commentaire:'',ordre:i,statut:'',image:'',drive_id:'',etat:'',raison:'',ref:'',cote:null,created_at:'2026-12-01'})); caGroupe='set'; caSetFiltre=''; switchPage('cartes'); });
  const pause=ms=>q.waitForTimeout(ms), pos=()=>q.evaluate(()=>{ const W=document.getElementById('caWrap'), H=W.getBoundingClientRect().top, s=[...W.querySelectorAll('.ca-sec')].map(e=>[e.dataset.t||e.dataset.e,e.getBoundingClientRect().top-H]); return {y:W.scrollTop,s:s.filter(x=>x[1]<=0).pop()||null}; });
  const descendre=async px=>{ for(let y=0;y<px;y+=900){ await q.evaluate(()=>{ document.getElementById('caWrap').scrollTop+=900; }); await pause(16); } await pause(200); };
  const pareil=(x,y)=>!!x.s&&!!y.s&&x.s[0]===y.s[0]&&Math.abs(x.s[1]-y.s[1])<3;
  // L'outil de test fait parfois défiler lui-même la page pour atteindre sa cible (vérifié : aucun
  // appel de l'appli). L'ajout se compare donc à la position juste avant d'enregistrer.
  const manque=async()=>{ await q.waitForFunction(()=>!document.querySelector('.modal-bg.open')); const h=await q.evaluateHandle(()=>{ const W=document.getElementById('caWrap').getBoundingClientRect(); return [...document.querySelectorAll('.ca-manque')].find(x=>{ const r=x.getBoundingClientRect(); return r.top>W.top+60&&r.bottom<W.bottom-10; }); }); await h.asElement().click(); await pause(120); };
  const nouvelle=async()=>{ await manque(); await q.click('#caCaseModal button[onclick*="caCaseNouvelle"]'); await pause(120); };
  await descendre(t?26000:9000); const d=await pos(), out={d};
  await manque(); await q.click('#caCaseModal .modal-close'); await pause(200); out.ferme=await pos();
  await nouvelle(); await q.click('#caModal button[onclick="caFermer()"]'); await pause(200); out.annule=await pos();
  await nouvelle(); await q.goBack(); await pause(250); out.retour=await pos();
  await nouvelle(); out.avant=await pos(); await q.click('#caModal button[onclick^="caEnregistrer("]:not(#caSuivante)'); await pause(450); out.ajout=await pos(); out.n=await q.evaluate(()=>cartes.length);
  await q.evaluate(()=>DEFAIRE()); await pause(250); out.defait=await pos();
  await q.evaluate(()=>{ caCocher=true; renderCartes(); }); await pause(150); const d2=await pos(); await manque(); await pause(250); out.coche=pareil(d2,await pos());
  chk(`Vue par set (${nom}) : on est bien loin du haut, dans un set`,d.y>5000&&!!d.s,JSON.stringify(d));
  chk(`...fermer, annuler ou « Retour » : la page n'a pas bougé (${nom})`,['ferme','annule','retour'].every(k=>pareil(d,out[k])),JSON.stringify(out));
  chk(`...la carte ajoutée, puis défaite : toujours au même endroit (${nom})`,out.n===261&&pareil(out.avant,out.ajout)&&pareil(out.avant,out.defait),JSON.stringify(out));
  chk(`...cocher ses cartes à la chaîne non plus (${nom})`,out.coche===true,JSON.stringify(out));
  // Les autres vues : même règle, le tableau compris (ses lignes arrivent par paquets).
  const autres={}; for(const v of ['etiquette','etat','tableau']){ await q.evaluate(v=>{ caCocher=false; caGroupe=v; document.getElementById('caWrap').scrollTop=0; renderCartes(); },v); await pause(350); await descendre(3600); const x=await pos(); await q.evaluate(()=>renderCartes()); await pause(350); const y=await pos(); autres[v]=[Math.round(x.y),Math.round(y.y)]; }
  chk(`...ni par étiquette, ni par état, ni en tableau (${nom})`,Object.values(autres).every(([x,y])=>x>2500&&Math.abs(x-y)<3),JSON.stringify(autres));
  await c2.close(); }));

console.log('=== 18. MON PRIX PREND LA COTE ===');
const g18=await p.evaluate(async()=>{
  const out={}, sauve=cartes, onglets=ONGLETS;
  const c=(id,vente,cote,condition,tags,x)=>({id,nom:id,url:'',prix:1,vente,cote,tags,image:'',drive_id:'',ref:'',ordre:1,etat:'',created_at:'2026-10-01',updated_at:'2026-10-01',langue:'fr',case:'',condition,commentaire:'',statut:'',...x});
  cartes=[...Array(150)].map((_,i)=>c('n'+i,null,2.5,'NM',['Classeur'])).concat([c('deja',9,3,'NM',['Classeur']),c('usee',null,3,'PO',['Classeur']),c('sanscote',null,null,'NM',['Classeur']),c('ailleurs',null,3,'NM',['Autre'])]);
  ONGLETS={cartes:[CA_HEADER.slice()].concat(cartes.map(caRow)),cartes_prix:[CA_HIST_HEADER.slice()]}; ECRITURES.length=0; ANNUL.length=0;
  const bouton=()=>document.querySelector('.ca-tab-outils button'), feuille=id=>(ONGLETS.cartes.find(r=>r[0]===id)||[])[CA_HEADER.indexOf('vente')], etat=()=>['n0','n149','deja','usee','sanscote','ailleurs'].map(i=>caParId(i).vente).join('|');
  caGroupe='tableau'; caRecherche=''; caOu=''; caEtatFiltre=''; renderCartes(); await attendre(150); out.sansFiltre=!bouton();
  caOu='Classeur'; caRedessiner(); await attendre(100); out.texte=bouton().textContent; ECRITURES.length=0; bouton().click(); await attendre(150);
  out.apres=etat(); out.feuille=['n149','deja','usee'].map(feuille).join('|'); out.ecritures=ECRITURES.filter(e=>e[0]==='cartes').map(e=>e[1]).join(); out.ligne=document.querySelector('.ca-tab tr[data-k="n0"] [data-f="vente"]')?.value; out.parti=!bouton();
  await ANNUL[ANNUL.length-1].fn(); await attendre(80); out.annule=etat()+'|'+!!bouton();
  cartes=sauve; ONGLETS=onglets; caOu=''; caGroupe='etiquette'; renderCartes(); await attendre(50); return out; });
chk('« Mon prix = la cote » : sur une liste filtrée seulement, avec le nombre',g18.sansFiltre===true&&g18.texte==='Mon prix = la cote (150)',JSON.stringify(g18));
chk('...en bon état et sans prix, elles seules changent, en une écriture',g18.apres==='2.5|2.5|9|||'&&g18.feuille==='2.5|9|'&&g18.ecritures==='150'&&g18.ligne==='2,5',JSON.stringify(g18));
chk('...le bouton s\'efface une fois servi, et Annuler vide les prix',g18.parti===true&&g18.annule==='||9||||true',JSON.stringify(g18));

console.log('=== 19. PLUSIEURS EXEMPLAIRES D\'UNE CARTE ===');
const g19=await p.evaluate(async()=>{
  const out={}, sauve=cartes, onglets=ONGLETS, $=id=>document.getElementById(id), vaCaseV=caSetFiltre;
  const c=(id,tags,x)=>({id,nom:'Alakazam',url:'',prix:20,vente:30,cote:null,tags,image:'',drive_id:'',ref:'',ordre:1,etat:'',raison:'',created_at:'2026-10-01',updated_at:'2026-10-01',langue:'fr',case:'base1/1',condition:'NM',commentaire:'',statut:'',vendue_prix:null,vendue_le:'',...x});
  // Celui du Set de base est saisi AVANT : sans la règle, les deux collections le montreraient.
  cartes=[c('sb',['Set de base','Alakazam','Wizard'],{condition:'EX'}),c('al',['Alakazam','Set de base','Wizard']),
    c('ro',['Rocket'],{nom:'Autre',case:'base5/2'}),c('ro0',['Vitrine','Rocket'],{nom:'Autre',case:'base5/2'}),
    c('u1',['Vitrine'],{nom:'Hors set',case:'',url:'https://www.cardmarket.com/fr/Pokemon/Products/Singles/Lot-Inconnu/Hors-Set-XX1?language=2'}),
    c('u2',['Boîte'],{nom:'Hors set, bis',case:'',url:'https://www.cardmarket.com/en/Pokemon/Products/Singles/Lot-Inconnu/Hors-Set-XX1'}),
    c('u3',['Boîte'],{nom:'Hors set',case:''}),c('seule',['Boîte'],{nom:'Seule',case:''})];
  ONGLETS={cartes:[CA_HEADER.slice()].concat(cartes.map(caRow)),cartes_prix:[CA_HIST_HEADER.slice()]};
  const feuille=(id,f)=>(ONGLETS.cartes.find(r=>r[0]===id)||[])[CA_HEADER.indexOf(f)];
  caGroupe='set'; caRecherche=''; caOu=''; caEtatFiltre=''; caManquantes=false; caSetFiltre=''; renderCartes(); await attendre(200);
  const sec=t=>[...document.querySelectorAll('.ca-sec')].find(x=>x.dataset.t===t), tuile=(t,n)=>[...sec(t).querySelectorAll('.ca-tuile[data-k]')].filter(x=>x.querySelector('.ca-nb')).map(x=>x.dataset.k+x.querySelector('.ca-nb').textContent).join();
  const LI=CA_COLLECTIONS.find(x=>x.id==='alakazam').nom, SB=CA_COLLECTIONS.find(x=>x.id==='base1').nom, TR=CA_COLLECTIONS.find(x=>x.id==='base5').nom;
  out.mini=[tuile(LI),tuile(SB),tuile(TR)];
  caEtatFiltre='EX'; caRedessiner(); await attendre(60); out.filtre=[...sec(LI).querySelectorAll('.ca-tuile[data-k]')].map(x=>x.dataset.k).join(); caEtatFiltre=''; caRedessiner(); await attendre(60);
  // Une carte montrée deux fois reçoit son image dans les deux tuiles.
  caMontrer(caParId('ro'),'data:,x'); out.images=document.querySelectorAll('.ca-tuile[data-k="ro"] .ca-img img').length;
  // La fiche : une pastille par exemplaire, celle de la tuile allumée.
  const rang=()=>[...document.querySelectorAll('#caEx .ca-ex-b')].map(x=>x.textContent+(x.classList.contains('on')?'!':'')).join(' / '), clic=i=>document.querySelectorAll('#caEx .ca-ex-b')[i].click();
  sec(LI).querySelector('.ca-tuile[data-k="al"]').click(); await attendre(60); out.rang=rang(); out.tagsAl=caEd.tags.join();
  // Retoucher l'un, passer à l'autre, revenir : tout est gardé, rien n'est écrit.
  ECRITURES.length=0; ANNUL.length=0;
  $('caVente').value='45,5'; $('caComm').value='coin blanchi'; caEd.condition='LP'; caEtatsDessiner(); out.vivant=rang();
  clic(0); out.autre=[caEd.id,$('caVente').value,$('caComm').value,caEd.condition].join('|'); out.point=rang();
  $('caPrix').value='12'; clic(1); out.revenu=[caEd.id,$('caVente').value,$('caComm').value,caEd.condition].join('|');
  await attendre(60); out.rien=ECRITURES.length+'|'+caParId('al').vente+'|'+caParId('sb').prix;
  await caEnregistrer(); await attendre(80);
  out.ecrit=ECRITURES.filter(e=>e[0]==='cartes').map(e=>e[1]).join(); out.message=ANNUL[0].m;
  out.feuille=[feuille('al','vente'),feuille('al','condition'),feuille('al','prix'),feuille('sb','vente'),feuille('sb','condition'),feuille('sb','prix')].join('|');
  await ANNUL[0].fn(); await attendre(60); out.defait=[feuille('al','vente'),feuille('al','condition'),feuille('sb','prix'),cartes.length].join('|');
  // Annuler la fenêtre n'écrit rien, même après être passé de l'un à l'autre.
  caOuvrir('al'); $('caPrix').value='99'; clic(0); $('caPrix').value='98'; caFermer(); await attendre(40); out.annule=[caParId('al').prix,caParId('sb').prix].join('|'); caOuvrir('al'); out.propre=$('caPrix').value; caFermer();
  // N'en retoucher qu'un, enregistrer depuis l'autre : une seule ligne écrite.
  ECRITURES.length=0; ANNUL.length=0; caOuvrir('al'); $('caComm').value='un seul'; clic(0); await caEnregistrer(); await attendre(80);
  out.un=ECRITURES.filter(e=>e[0]==='cartes').map(e=>e[1]).join()+'|'+feuille('al','commentaire')+'|'+ANNUL[0].m;
  // Un nom vide retient : on ne quitte pas l'exemplaire.
  caOuvrir('al'); $('caNom').value=''; clic(0); out.retenu=caEd.id; caFermer();
  // Des exemplaires en plus demandés sur le premier restent sur le premier.
  ANNUL.length=0; caOuvrir('al'); $('caNb').value='2'; clic(0); out.nb0=$('caNb').value; await caEnregistrer(); await attendre(80);
  out.plus=cartes.filter(x=>x.nom==='Alakazam').map(x=>x.tags[0]).join()+'|'+ANNUL[0].m; await ANNUL[0].fn(); await attendre(60); out.moins=cartes.length;
  // Une photo envoyée pendant qu'on change d'exemplaire va au bon.
  const vE=window.caDriveEnvoyer, vR=window.caReduire; let lache; caReduire=async f=>f; caDriveEnvoyer=()=>new Promise(r=>lache=r);
  caOuvrir('al'); const ph=caPhotoPrise(new Blob(['x'],{type:'image/webp'})); await attendre(20); clic(0); lache('DRV9'); await ph; await caEnregistrer(); await attendre(80);
  out.photo=[caParId('al').drive_id,caParId('sb').drive_id].join('|'); caDriveEnvoyer=vE; caReduire=vR;
  // Changer l'ordre des étiquettes change la miniature.
  caOuvrir('sb'); caTagPremier(1); await caEnregistrer(); await attendre(100); out.apres=[tuile(LI),tuile(SB)];
  // Supprimer un exemplaire garde ce qu'on a retouché sur l'autre.
  caOuvrir('sb'); $('caComm').value='gardé'; clic(1); await caSupprimer(); await attendre(60); out.suppr=cartes.filter(x=>x.nom==='Alakazam').map(x=>x.id+':'+x.commentaire).join();
  // Hors des sets : même fiche Cardmarket, quelle que soit la langue du lien. Un nom commun ne suffit pas.
  caOuvrir('u1'); out.hors=caEd.freres.join(); caFermer(); caOuvrir('u3'); out.nomSeul=caEd.freres.join(); caFermer();
  caOuvrir('seule'); out.seule=$('caEx').hidden&&getComputedStyle($('caEx')).display==='none'; caFermer(); caOuvrir(null); out.neuve=$('caEx').hidden; caFermer();
  cartes=sauve; ONGLETS=onglets; caSetFiltre=vaCaseV; caGroupe='etiquette'; renderCartes(); await attendre(50); return out; });
chk('Par set : chaque collection montre l\'exemplaire dont elle est la PREMIÈRE étiquette',g19.mini[0]==='al×2'&&g19.mini[1]==='sb×2',JSON.stringify(g19.mini));
chk('...« Rocket » vaut « Team Rocket », et la première place passe avant la deuxième',g19.mini[2]==='ro×2',JSON.stringify(g19.mini));
chk('...le filtre d\'état choisit parmi les exemplaires de cet état',g19.filtre==='sb',g19.filtre);
chk('...et changer l\'ordre des étiquettes change la miniature',g19.apres.join()==='sb×2,sb×2',JSON.stringify(g19.apres));
chk('La fiche aligne les exemplaires (état, première étiquette), celui de la tuile allumé',g19.rang==='1EXSet de base / 2NMAlakazam!'&&g19.tagsAl==='Alakazam,Set de base,Wizard',g19.rang);
chk('...la pastille suit la saisie, et un point marque celui qui attend d\'être enregistré',g19.vivant==='1EXSet de base / 2LPAlakazam!'&&g19.point==='1EXSet de base! / 2•LPAlakazam',JSON.stringify([g19.vivant,g19.point]));
chk('Passer à l\'autre montre SES valeurs ; revenir retrouve les retouches',g19.autre==='sb|30||EX'&&g19.revenu==='al|45,5|coin blanchi|LP',JSON.stringify([g19.autre,g19.revenu]));
chk('...rien n\'est écrit avant « Enregistrer », puis tout part en une fois, chacun le sien',g19.rien==='0|30|20'&&g19.ecrit==='2'&&g19.feuille==='45.5|LP|20|30|EX|12',JSON.stringify([g19.rien,g19.ecrit,g19.feuille]));
chk('...le message le dit, et Annuler remet les deux',/2 exemplaires modifiés/.test(g19.message)&&g19.defait==='30|NM|20|8',JSON.stringify([g19.message,g19.defait]));
chk('Fermer sans enregistrer n\'écrit aucun des deux',g19.annule==='20|20'&&g19.propre==='20',JSON.stringify([g19.annule,g19.propre]));
chk('Un seul retouché : une seule ligne écrite, même enregistrée depuis l\'autre',g19.un==='1|un seul|« Alakazam » modifiée',g19.un);
chk('Un nom vide retient sur l\'exemplaire',g19.retenu==='al',g19.retenu);
chk('« Exemplaires en plus » reste à celui où on l\'a demandé',g19.nb0==='0'&&g19.plus.startsWith('Set de base,Alakazam,Alakazam,Alakazam|')&&/\+2 exemplaires/.test(g19.plus)&&g19.moins===8,JSON.stringify([g19.nb0,g19.plus,g19.moins]));
chk('Une photo envoyée pendant qu\'on change d\'exemplaire va au bon',g19.photo==='DRV9|',g19.photo);
chk('Supprimer un exemplaire garde les retouches de l\'autre',g19.suppr==='sb:gardé',g19.suppr);
chk('Hors des sets : même fiche Cardmarket = mêmes exemplaires ; le nom seul ne suffit pas',g19.hors==='u1,u2'&&g19.nomSeul==='u3',JSON.stringify([g19.hors,g19.nomSeul]));
chk('Une carte seule ou neuve : pas de rangée',g19.seule===true&&g19.neuve===true,JSON.stringify([g19.seule,g19.neuve]));

console.log('=== 20. LA REVUE : SANS LES CADEAUX, ET LES CARTES SANS ÉTIQUETTE ===');
const g20=await p.evaluate(async()=>{
  const out={}, sauve=cartes, onglets=ONGLETS, $=id=>document.getElementById(id), vaCrit=caRevueCrit;
  const c=(id,vente,tags,x)=>({id,nom:'Carte '+id,url:'',prix:1,vente,cote:null,tags,image:'',drive_id:'',ref:'',ordre:1,etat:'',raison:'',created_at:'2026-10-01',updated_at:'2026-10-01',langue:'fr',case:'',condition:'NM',commentaire:'',statut:'',vendue_prix:null,vendue_le:'',...x});
  cartes=[c('w1',9,['Wizard']),c('w2',8,['Wizard']),c('a1',7,['Alakazam','Wizard']),c('g1',90,['Noé']),c('g2',80,['Wizard','Noé']),c('n1',30,[]),c('n2',20,[]),c('n3',10,[])];
  ONGLETS={cartes:[CA_HEADER.slice()].concat(cartes.map(caRow)),cartes_prix:[CA_HIST_HEADER.slice()]};
  const feuille=(id,f)=>(ONGLETS.cartes.find(r=>r[0]===id)||[])[CA_HEADER.indexOf(f)], puces=()=>[...document.querySelectorAll('#caRevueTags button')].map(b=>b.textContent+(b.classList.contains('on')?'!':'')).join();
  const touche=(el,key)=>el.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true})), tape=v=>{ $('caRevueTagIn').value=v; $('caRevueTagIn').dispatchEvent(new Event('input',{bubbles:true})); };
  caGroupe='etiquette'; caOu=''; caRecherche=''; caEtatFiltre=''; renderCartes(); await attendre(60);
  caRevueOuvrir('toutes'); await attendre(50); out.toutes=caRv.ids.join(); out.parmi=document.querySelector('#caRevueFiltres .ca-aide').textContent; caRevueAller(3); out.champEtiquetee=!!$('caRevueTagIn'); caRevueFermer();
  caOu='Noé'; caRedessiner(); caRevueOuvrir('toutes'); out.cadeaux=caRv.ids.join(); caRevueFermer(); caOu=''; caRedessiner();
  caRevueOuvrir('sansetiquette'); await attendre(80); out.file=caRv.ids.join(); out.foyer=document.activeElement.id; out.puces=puces();
  // Au doigt : deux étiquettes, dans l'ordre choisi.
  document.querySelectorAll('#caRevueTags button')[1].click(); [...document.querySelectorAll('#caRevueTags button')].find(b=>b.textContent==='Wizard').click(); out.choisies=puces();
  document.querySelector('.ca-revue-act .btn-nav:last-child').click(); await attendre(60);
  // Au clavier : le début d'une étiquette connue, Entrée la prend ; Entrée encore valide la carte.
  tape('wiz'); out.tape=puces(); touche($('caRevueTagIn'),'Enter'); out.pris=caRv.i+'|'+puces().split(',')[0]; touche($('caRevueTagIn'),'Enter'); await attendre(60); out.suivante=caRv.ids[caRv.i];
  // Une étiquette nouvelle, encore dans le champ au moment de valider.
  tape('Vitrine'); caRevueValider(); await attendre(40); caRevueAller(-1); out.retour=puces().split(',')[0]; caRevueAller(1);
  caRevueFermer(); await attendre(100); out.feuille=['n1','n2','n3'].map(i=>feuille(i,'etiquettes')).join('|');
  out.ordres=cartes.filter(x=>x.tags[0]==='Wizard').map(x=>x.ordre).sort().join(); out.reste=cartes.filter(x=>!x.tags.length).length;
  cartes=sauve; ONGLETS=onglets; caRevueCrit=vaCrit; renderCartes(); await attendre(50); return out; });
chk('Revue : les cadeaux (« Noé ») n\'y passent plus, et c\'est dit',g20.toutes==='n1,n2,n3,w1,w2,a1'&&g20.parmi==='parmi 6 cartes, sans Noé'&&/sans Noé/.test(r4.parmi),JSON.stringify([g20.toutes,g20.parmi,r4.parmi]));
chk('...sauf si on filtre exprès sur eux',g20.cadeaux==='g1,g2',g20.cadeaux);
chk('« Sans étiquette » : ces cartes seules, le curseur prêt, les étiquettes les plus utilisées proposées',g20.file==='n1,n2,n3'&&g20.foyer==='caRevueTagIn'&&g20.puces==='Wizard,Noé,Alakazam',JSON.stringify([g20.file,g20.foyer,g20.puces]));
chk('...on choisit au doigt, dans l\'ordre',g20.choisies==='Noé!,Wizard!,Alakazam',g20.choisies);
chk('...ou au clavier : le début suffit, Entrée prend, Entrée valide',g20.tape==='Wizard'&&g20.pris==='1|Wizard!'&&g20.suivante==='n3',JSON.stringify([g20.tape,g20.pris,g20.suivante]));
chk('...une étiquette neuve est gardée, et on peut revenir la corriger',g20.retour==='Vitrine!',g20.retour);
chk('...tout est écrit, et chaque carte se range à la fin de sa section',g20.feuille==='Noé, Wizard|Wizard|Vitrine'&&g20.ordres==='1,2,3,4'&&g20.reste===0,JSON.stringify([g20.feuille,g20.ordres,g20.reste]));
chk('Une carte déjà étiquetée ne montre pas ce champ dans les autres revues',g20.champEtiquetee===false,JSON.stringify(g20));

console.log('=== 21. LES 25 ANS, ET PLUSIEURS CARTES COLLÉES D\'UN COUP ===');
const g21=await p.evaluate(async()=>{
  const out={}, sauve=cartes, onglets=ONGLETS, $=id=>document.getElementById(id), CM='https://www.cardmarket.com/fr/Pokemon/Products/Singles/Celebrations/', f='?language=2';
  const mk=(id,nom,cle)=>({id,nom,url:'',prix:1,vente:2,cote:null,tags:['25 ans'],image:'',drive_id:'',ref:'',ordre:1,section:'',etat:'',raison:'',created_at:'2026-10-01',updated_at:'2026-10-01',langue:'fr',case:cle,condition:'NM',commentaire:'',statut:'',vendue_prix:null,vendue_le:''});
  cartes=[mk('d1','Dialga','cel25/20')];
  ONGLETS={cartes:[CA_HEADER.slice()].concat(cartes.map(caRow)),cartes_prix:[CA_HIST_HEADER.slice()]};
  const col=n=>CA_HEADER.indexOf(n), tape=t=>{ $('caListeTxt').value=t; $('caListeTxt').dispatchEvent(new Event('input',{bubbles:true})); };
  const lignes=()=>[...document.querySelectorAll('#caListeRes .ca-li')].map(x=>x.textContent.replace(/\s+/g,' ').trim());
  // Les images et les clés du set.
  out.img=[caCaseImage('cel25/1','hd'),caCaseImage('cel25/25','hd'),caCaseImage('cel25c/66','hd'),caCaseImage('cel25c/15'),caCaseImage('cel25c/15_B')];
  out.cles=CA_SETS.find(x=>x[0]==='cel25')[2].filter(e=>{ const k=e[3]||'cel25/'+e[0]; return caCaseDe({image:caCaseImage(k,'hd'),url:''})!==k||!CA_RARETES[k]; }).map(e=>e[0]).join();
  // Le lien est dans la fiche d'une carte neuve seulement.
  caOuvrir('d1'); out.vieille=$('caPlusieurs').hidden; caFermer(); caOuvrir(null); out.neuve=$('caPlusieurs').hidden; $('caPlusieurs').click(); await attendre(60);
  out.ouverte=$('caListeModal').classList.contains('open')&&!$('caModal').classList.contains('open')&&!caEd; out.vide=$('caListeOk').disabled;
  tape('Mew | 11 | '+CM+'Mew-V1'); out.sansTete=$('caListeOk').disabled+'|'+/première ligne/.test($('caListeRes').textContent);
  const bloc=['Nom | N° | Lien | Achat | Vente | État | Langue | Étiquettes','Reshiram | 2 | '+CM+'Reshiram-V1-CEL002'+f+' | 1,25 | 3 | NM | FR | 25 ans','Mew | 11 | '+CM+'Mew-V1'+f+' | 1,25 | 3 | NM | FR | 25 ans',
    'Cosmovum | 14 | '+CM+'Cosmoem'+f+' | 1,25 | 3 | NM | FR | 25 ans','Dialga | 20 | '+CM+'Dialga'+f+' | 1,25 | 3 | NM | FR | 25 ans, Double'];
  tape(bloc.join('\n')); out.bouton=$('caListeOk').textContent; out.tete=document.querySelector('#caListeRes .ca-li-t').textContent; out.lignes=lignes();
  out.rien=ONGLETS.cartes.length+'|'+cartes.length;
  $('caListeOk').click(); await attendre(250);
  out.feuille=ONGLETS.cartes.slice(2).map(r=>['nom','case','prix','vente','condition','langue','etiquettes','url'].map(n=>r[col(n)]).join('~'));
  out.message=ANNUL[ANNUL.length-1].m; out.image=(cartes.find(c=>c.nom==='Cosmovum')||{}).image;
  caGroupe='set'; caSetFiltre='cel25'; renderCartes(); await attendre(120); const sec=[...document.querySelectorAll('.ca-sec')].find(x=>x.dataset.t==='25 ans'); out.set=sec?sec.querySelector('.ca-sec-n').textContent.replace(/\s+/g,' ').trim():'';
  await ANNUL[ANNUL.length-1].fn(); await attendre(250); out.defait=cartes.map(c=>c.id).join(); out.feuilleDefaite=ONGLETS.cartes.slice(1).filter(r=>r[col('nom')]).length;
  // Copié d'un tableur (tabulations), entouré d'un bloc de code ; puis des adresses seules.
  caListeOuvrir(); tape('```\n'+bloc.slice(0,2).join('\n').replace(/ \| /g,'\t')+'\n```'); out.tableur=lignes();
  tape(CM+'Reshiram-V1-CEL002'+f+'\n'+CM+'Lugia'+f); out.seules=lignes(); modalFerme('caListeModal');
  cartes=sauve; ONGLETS=onglets; caSetFiltre=''; caGroupe='etiquette'; renderCartes(); await attendre(50); return out; });
chk('25 ans : images françaises, repli pour le Mew n° 25, Collection Classique',g21.img.join()==='https://assets.tcgdex.net/fr/swsh/cel25/1/high.webp,https://images.pokemontcg.io/cel25/25_hires.png,https://images.pokemontcg.io/cel25c/66_A_hires.png,https://images.pokemontcg.io/cel25c/15_A.png,https://images.pokemontcg.io/cel25c/15_B.png',g21.img.join());
chk('...chaque carte retrouve sa case par son image, et a sa rareté',g21.cles==='',g21.cles);
chk('« Plusieurs cartes d\'un coup » : proposé pour une carte neuve seulement, sa fenêtre remplace la fiche',g21.vieille===true&&g21.neuve===false&&g21.ouverte===true&&g21.vide===true,JSON.stringify(g21));
chk('...sans ligne de titres, on dit quoi écrire',g21.sansTete==='true|true',g21.sansTete);
chk('L\'aperçu : le nombre, le total, ce qu\'on a déjà ; rien n\'est écrit',g21.bouton==='Ajouter 4 cartes'&&/^4 cartes · 5 € d'achat · 1 déjà/.test(g21.tete)&&/déjà 1/.test(g21.lignes[3])&&!/déjà/.test(g21.lignes[1])&&g21.rien==='2|1',JSON.stringify([g21.bouton,g21.tete,g21.lignes,g21.rien]));
chk('Ajouter écrit tout : la case (le N° complète l\'adresse), prix, état, langue, étiquettes, lien',g21.feuille.length===4&&g21.feuille[1]==='Mew~cel25/11~1.25~3~NM~fr~25 ans~https://www.cardmarket.com/fr/Pokemon/Products/Singles/Celebrations/Mew-V1?language=2'&&/^Reshiram~cel25\/2~/.test(g21.feuille[0])&&/^Dialga~cel25\/20~.*~25 ans, Double~/.test(g21.feuille[3]),JSON.stringify(g21.feuille));
chk('...avec l\'image française, et le set avance',/fr\/swsh\/cel25\/14\/high/.test(g21.image)&&/^4 \/ 50/.test(g21.set),JSON.stringify([g21.image,g21.set]));
chk('...et s\'annule d\'un coup',g21.message==='4 cartes ajoutées'&&g21.defait==='d1'&&g21.feuilleDefaite===1,JSON.stringify([g21.message,g21.defait,g21.feuilleDefaite]));
chk('Collé d\'un tableur, ou des adresses seules',g21.tableur.length===1&&/^Reshiram.*lien.*1,25 € → 3 €$/.test(g21.tableur[0])&&g21.seules.length===2&&/^Lugia/.test(g21.seules[1]),JSON.stringify([g21.tableur,g21.seules]));

chk('Aucune erreur JS',errs.length===0,errs.join(' | '));
await b.close();
const ko=R.filter(x=>!x[1]);
R.forEach(([n,ok,d])=>console.log((ok?'  ✓ ':'  ✗ ')+n+(ok?'':' → '+d)));
console.log(`\n${R.length-ko.length}/${R.length}`);
process.exit(ko.length?1:0);
})();
