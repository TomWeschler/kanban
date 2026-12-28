// ── L'ordre des notes, et la création ──
// Les dates se rangent dans le temps, le reste de A à Z ; un glisser ou la fenêtre « Ranger » pose une note
// où l'on veut, et l'ordre est gardé dans le classeur ; une note créée s'ouvre prête à écrire, et ne se perd pas.
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const N=['id','title','content','tags','parent_id','icon','pinned','status','created_at','updated_at','gx','gy'];
const n=(id,titre,parent='',ep='')=>[id,titre,'Texte de '+titre,'',parent,'📄',ep,'active','2026-12-01','2026-12-02','',''];
const DONNEES=()=>({notes:[N,n('j','JOURNAL'),n('a26','Journal 2026','j'),n('m11','11 Novembre 2026','a26'),n('m8','8 Aout 2026','a26'),n('m12','Décembre 2026','a26'),
  n('d31','2026-08-31 lun','m8'),n('d8','Journal 2026-08-08','m8'),n('d10','Journal 2026-08-10','m8'),n('d9','Journal 2026-08-09','m8'),
  n('r9','Revue 2026 9'),n('r35','Revue 2026 35'),n('ep','Zèbre épinglé','','TRUE'),n('p','PERSO'),n('p1','Aquarium','p'),n('p2','Livres','p'),n('p3','Voiture','p')],
  jarvis_config:[['cle','valeur','updated_at']],jarvis_demandes:[['id','date','source','type','texte','etat','reponse','propositions','updated_at']]});
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR}); const errs=[];
const ouvrir=async(C,o)=>{ const ctx=await b.newContext({locale:'fr-FR',timezoneId:'Europe/Paris',serviceWorkers:'block',...o}); await C.brancher(ctx); const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
  await p.clock.setFixedTime(new Date('2026-12-28T10:00:00+01:00')); await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof notePlacer==='function');
  await p.evaluate(async()=>{ window.sysFenetre=()=>{}; window.sysRapportAuto=()=>{}; accessToken='T'; cfg.spreadsheetId='S'; document.getElementById('authScreen').style.display='none'; await loadNotes(); await jvSync(true); document.getElementById('loadOverlay').style.display='none'; switchPage('brain'); });
  await p.waitForTimeout(350); return p; };
const arbre=p=>p.evaluate(()=>[...document.querySelectorAll('#sbTree .sb-row')].map(r=>r.getAttribute('ondragstart').match(/'(.+)'/)[1]).join(' '));
const C=classeur(DONNEES()), feuille=id=>C.O.notes.filter(x=>x[0]===id).pop(), ordre=()=>JSON.parse((C.O.jarvis_config.find(x=>x[0]==='notes_ordre')||[])[1]||'{}');
const p=await ouvrir(C,{viewport:{width:1300,height:900}}), attendre=ms=>p.waitForTimeout(ms);

console.log('=== 1. L\'ORDRE TOUT SEUL ===');
chk('les mois et les jours suivent le temps, les nombres leur valeur, l\'épinglée en tête',await arbre(p)==='ep j a26 m8 d8 d9 d10 d31 m11 m12 p p1 p2 p3 r9 r35',await arbre(p));
chk('un mois seul, un « 1er », un accent : même règle',await p.evaluate(()=>['Décembre','1er Août 2026','Fevrier','Mars attaque','2026-07-31 ven','Livre 10','Livre 9'].map(title=>({title})).sort(noteAZ).map(x=>x.title).join('|'))==='Fevrier|Décembre|2026-07-31 ven|1er Août 2026|Livre 9|Livre 10|Mars attaque');

console.log('=== 2. GLISSER ===');
const glisser=async(de,vers,y)=>{ const l=id=>p.locator(`#sbTree .sb-row[ondragstart*="'${id}'"]`), h=(await l(vers).boundingBox()).height; await l(de).dragTo(l(vers),{targetPosition:{x:60,y:Math.max(1,Math.min(h-1,h*y))}}); await attendre(300); };
await glisser('p3','p1',0.1); chk('sur le bord haut : posée avant',/p p3 p1 p2 r9/.test(await arbre(p)),await arbre(p)); chk('...et gardée dans le classeur',ordre().p&&ordre().p.join()==='p3,p1,p2',C.O.jarvis_config); chk('...sans réécrire la note',feuille('p3')[9]==='2026-12-02',feuille('p3'));
await glisser('p3','p1',0.9); chk('sur le bord bas : posée après',/p p1 p3 p2 r9/.test(await arbre(p)),await arbre(p));
await glisser('r35','p1',0.1); chk('venue d\'ailleurs, elle change de dossier et prend sa place',/p r35 p1 p3 p2 r9$/.test(await arbre(p))&&feuille('r35')[4]==='p',await arbre(p));
await p.evaluate(()=>runUndo()); await attendre(300); chk('« Annuler » remet le dossier et l\'ordre',/p p1 p3 p2 r9 r35$/.test(await arbre(p))&&feuille('r35')[4]===''&&ordre().p.join()==='p1,p3,p2',[await arbre(p),ordre()]);
await glisser('p2','r9',0.1); chk('un bord d\'une note du haut la sort de son dossier',/p p1 p3 p2? ?/.test(await arbre(p))&&feuille('p2')[4]===''&&/p2 r9 r35$/.test(await arbre(p)),await arbre(p)); await p.evaluate(()=>runUndo()); await attendre(300);
await glisser('r9','p',0.5); chk('au milieu : dedans, à la fin d\'un dossier rangé à la main',/p p1 p3 p2 r9 r35$/.test(await arbre(p))&&feuille('r9')[4]==='p',await arbre(p));
await glisser('a26','d8',0.1); chk('un dossier ne se pose pas dans lui-même',feuille('a26')[4]==='j',feuille('a26'));
await p.evaluate(()=>setNoteOrder('updated')); await attendre(80); await glisser('p1','p2',0.1); chk('trié par date de modification, un bord ne range rien',ordre().p.join()==='p1,p3,p2'&&feuille('p1')[4]==='p2',feuille('p1')); await p.evaluate(()=>runUndo()); await attendre(250); await p.evaluate(()=>setNoteOrder('alpha'));

console.log('=== 3. RELU AILLEURS, ET LA FENÊTRE « RANGER » ===');
const q=await ouvrir(C,{viewport:{width:390,height:844},isMobile:true,hasTouch:true}); chk('l\'autre appareil a le même ordre',/p p1 p3 p2 r9 r35$/.test(await arbre(q)),await arbre(q));
await q.evaluate(()=>{ openNote('p2'); }); await q.waitForTimeout(120); await q.click('.sb-bar .menu-p summary'); await q.click('.sb-bar .menu-p >> text=Ranger'); await q.waitForTimeout(200);
let o=await q.evaluate(()=>{ const m=document.querySelector('#rangerModal .modal').getBoundingClientRect(); return {l:[...document.querySelectorAll('.nr-l')].map(x=>x.textContent.replace(/^\W+/,'')).join('|'),ici:document.querySelector('.nr-l.ici').textContent,dans:document.getElementById('nrDans').selectedOptions[0].textContent,tient:m.left>=0&&m.right<=innerWidth}; });
chk('elle montre le dossier, les voisines et la note',o.l==='Aquarium|Voiture|Livres|Revue 2026 9'&&/Livres/.test(o.ici)&&/PERSO/.test(o.dans)&&o.tient,o);
await q.click('#rangerModal >> text=Monter'); await q.waitForTimeout(80); await q.click('#rangerModal >> text=Monter'); await q.waitForTimeout(350); chk('« Monter » deux fois : en tête, et le bouton s\'éteint',ordre().p.join()==='p2,p1,p3,r9'&&await q.isDisabled('#rangerModal >> text=Monter'),ordre());
await q.click('#rangerModal >> text=Descendre'); await q.waitForTimeout(300); chk('« Descendre » d\'un cran',ordre().p.join()==='p1,p2,p3,r9',ordre());
await q.click('#rangerModal >> text=ordre automatique'); await q.waitForTimeout(300); chk('l\'ordre automatique revient',!ordre().p&&/p p1 p2 r9 p3 r35$/.test(await arbre(q)),[ordre(),await arbre(q)]);
await q.selectOption('#nrDans','j'); await q.waitForTimeout(300); chk('un autre dossier se choisit, sans proposer les siens',feuille('p2')[4]==='j'&&await q.evaluate(()=>{ openNote('j'); noteRanger(); const l=[...document.querySelectorAll('#nrDans option')].map(x=>x.value); modalFerme('rangerModal'); return !l.includes('j')&&!l.includes('a26')&&!l.includes('p2')&&l.includes('p'); }),feuille('p2'));

console.log('=== 4. CRÉER ===');
await p.click('#hAction'); await attendre(250); o=await p.evaluate(()=>({mode:noteMode,titre:document.activeElement.id,ed:!!document.getElementById('sbEdit')})); chk('« + Note » ouvre l\'éditeur, le titre prêt à remplacer',o.mode==='edit'&&o.titre==='sbTitle'&&o.ed,o);
await p.keyboard.type('Ma note'); await p.keyboard.press('Enter'); await p.keyboard.type('Premier mot'); await attendre(1200); const cree=C.O.notes.find(x=>x[1]==='Ma note'); chk('Entrée passe du titre au texte',cree&&cree[2]==='Premier mot',cree);
await p.evaluate(()=>setNoteMode('read')); await p.click('.sb-side-foot >> text=Note du jour'); await attendre(350); o=await p.evaluate(()=>{ const t=document.getElementById('sbEdit'); return {mode:noteMode,titre:(noteById(noteCurId)||{}).title,avant:t&&t.value.slice(0,t.selectionStart).split('\n').pop(),focus:document.activeElement===t}; });
chk('la note du jour, créée, s\'ouvre en édition, sur la première case',o.mode==='edit'&&/^2026-12-28/.test(o.titre)&&o.avant==='- [ ] '&&o.focus,o);
await p.evaluate(()=>{ setNoteMode('read'); openNote('p1'); }); await p.click('.sb-side-foot >> text=Note du jour'); await attendre(250); chk('...rouverte ensuite, elle reste en lecture',await p.evaluate(()=>noteMode==='read'&&/^2026-12-28/.test(noteById(noteCurId).title)));
await p.evaluate(()=>openMonthlyNote()); await attendre(400); chk('la revue du mois aussi s\'ouvre en édition',await p.evaluate(()=>noteMode==='edit'&&document.activeElement.id==='sbEdit'));
// Créée pendant que la page relit le classeur : la réponse, partie avant, ne la connaît pas.
o=await p.evaluate(async()=>{ const f0=authFetch; window.authFetch=async(u,x)=>{ if(/values\/notes!A:O/.test(u)&&!(x&&x.method)){ const r=await f0(u,x), c=await r.text(); await new Promise(s=>setTimeout(s,500)); return new Response(c,{status:200}); } return f0(u,x); };
  switchPage('board'); notesLoadedAt=0; switchPage('brain'); await new Promise(s=>setTimeout(s,30)); const x=await newNote(null,'Pendant la relecture'); noteDeleteById('r35'); await new Promise(s=>setTimeout(s,900)); window.authFetch=f0; return {la:!!noteById(x.id),ouverte:noteCurId===x.id,mode:noteMode,jetee:!noteById('r35')}; });
chk('créée pendant une relecture : toujours là, ouverte, en édition',o.la&&o.ouverte&&o.mode==='edit',o); chk('...et une note jetée ne revient pas',o.jetee,o);

chk('Aucune erreur JS',errs.length===0,errs.join(' | '));
await b.close(); bilan(R,errs);
})();
