// ── Ce qui traverse les sujets : chercher partout, à venir, une journée, la corbeille, les liens ──
// Une seule vie, fictive, répartie dans tous les onglets : chaque fonction doit
// la retrouver en entier, et ne rien montrer en mode discret.
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const T=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by','quand','ou'];
const N=['id','title','content','tags','parent_id','icon','pinned','status','created_at','updated_at','gx','gy'];
const t=(id,titre,due,fait,imp,notes,proj)=>[id,titre,'',imp||'3',due||'','2026-09-01',fait||'',notes||'',proj||'Perso','','','0','','',''];
const long='Début '+'une phrase assez longue 🗾 avec "guillemets"\n'.repeat(1500)+'FIN';
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:390,height:844},locale:'fr-FR',timezoneId:'Europe/Paris',isMobile:true,hasTouch:true,serviceWorkers:'block'});
const C=classeur({
  tasks:[T,t('1','Réserver le train pour Kyoto','2027-01-10','',''),t('2','Payer la cantine','2026-12-28','','5','voir avec Marie'),t('3','Ranger le garage','2027-01-14','','2'),t('4','Appeler le plombier','2026-12-20'),t('5','Acheter du thé','2026-12-24','2026-12-24'),t('6','Offrir un livre à Marie','2026-11-02','2026-11-02')],
  habits:[['id','title','frequency','reward_eur','category','active'],['12','Lecture du soir','daily','0.5','Esprit','TRUE'],['13','Étirements','daily','0.5','Santé','TRUE']],
  habits_log:[['id','habit_id','date','reward_eur','category','niveau'],['a','12','2026-12-24','0.5','Esprit',''],['b','12','2026-12-23','0.5','Esprit',''],['c','13','2026-12-24','0.5','Santé','']],
  goals:[['id','parent_id','horizon','category','title','description','progress','reward','status','target_date','icon','checkpoints','level','reward_eur'],['g1','','','Santé','Courir 10 km','préparer un plan','40','','active','2027-03-01','','','1','0'],['g2','','','Esprit','Déjà fait','','100','','done','2027-02-01','','','1','0']],
  notes:[N,['n1','Voyage au Japon','Idées : dormir à Kyoto, voir le pavillon doré avec [[Marie]].\nPenser au [[Passeport]] et à [[Un inconnu]]. #voyage','','','🗾','','','2026-12-01','2026-12-02','',''],
    ['n2','2026-12-24 jeu','#journal\n\n## Trois choses aujourd\'hui\n- [ ] \n- [x] Finir les cadeaux\n\n## Au fil du jour\n- 09:00 · bien dormi\n','','','📆','','','2026-12-24','2026-12-24','',''],
    ['n3','Kyoto','Carnet d\'adresses','','','','','','2026-10-01','2026-10-01','',''],['n4','Longue',long,'','','','','','2026-10-01','2026-10-01','','']],
  proches:[['id','nom','lien','anniversaire','cadence','dernier','idees','notes','statut','updated_at'],['p1','Marie','Ami','1990-01-05','','','','','actif','']],
  papiers:[['id','titre','type','echeance','preavis','tous','reference','lieu','montant','notes','statut','updated_at'],['q1','Passeport','Identité','2027-02-10','30','','','Tiroir du bureau','','','actif',''],['q2','Garantie du four','Garantie','2026-12-01','30','','','','','','actif','']],
  sport_plan:[['date','type','duration_min','title','content','bonus'],['2026-12-24','Muscu','45','Haut du corps','- Pompes 3x12',''],['2026-12-27','Course','30','Footing facile','','']],
  sport_log:[['date','status','exercises','feeling','weight','comment','bonus_done'],['2026-12-24','done','','4','','épaule un peu raide','FALSE']],
  repas:[['id','date','moment','texte','kcal','prot','statut','updated_at'],['r1','2026-12-24','midi','Bol de ramen','650','30','mange',''],['r2','2026-12-20','midi','Bol de ramen','650','30','mange','']],
  jp_erreurs:[['id','date','langue','point','question','faux','juste','pourquoi','source','palier','prochaine','statut','updated_at'],['e1','2026-12-24','ja','La particule に','Je vais à Kyoto','京都を','京都に','La direction se marque avec に','','','','actif','']],
  jp_lecons:[['id','date','langue','type','titre','section','niveau','bons','total','minutes','statut','updated_at'],['l1','2026-12-24','ja','lecon','Les particules de lieu','','N5','8','10','25','actif','']],
  focus:[['id','date','tache','titre','debut','minutes','prevu','statut','updated_at'],['f1','2026-12-24','','Lecture','','50','50','fini','']],
  jarvis_config:[['cle','valeur','updated_at']]});
await C.brancher(ctx);
const p=await ctx.newPage(); const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
await p.clock.setFixedTime(new Date('2026-12-25T10:00:00+01:00'));
const attendre=ms=>p.waitForTimeout(ms);
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof jourOuvrir==='function');
await p.evaluate(async()=>{ window.sysFenetre=()=>{}; window.sysRapportAuto=()=>{}; accessToken='T'; cfg.spreadsheetId='S'; document.getElementById('authScreen').style.display='none';
  await Promise.all([loadFromSheets(),loadHabits(),loadHabitsLog()]); await tableauxCharger(['papiers','proches','repas','jp_erreurs','jp_lecons','focus']);
  finComptes=[['Compte','INIT','2026'],['Compte Courant','500','']]; finDepenses=[['Date','Description','Montant','Type','Compte','Mois'],
    ...['09','10','11','12'].map((m,i)=>[`05/${m}/2026`,'Musique en ligne','-9,99','Abonnement','Compte Courant',`26 ${m} X`]),['24/12/2026','Librairie Kyoto','-12,50','Loisirs','Compte Courant','26 12 DEC'],['20/11/2026','Boulangerie','-3,20','Courses','Compte Courant','26 11 NOV'],['24/12/2026','Boulangerie','-4,10','Courses','Compte Courant','26 12 DEC']]; finLoaded=true;
  cartes=[{id:'k1',nom:'Dracaufeu ex',section:'',etiquettes:['Set 151'],prix:20,created_at:'2026-12-24',langue:'fr',statut:'',commentaire:'achetée à Kyoto'}]; cartesVendues=[{id:'k2',nom:'Tortank',etiquettes:[],statut:'vendue',vendue_le:'2026-12-24',vendue_prix:5,created_at:'2026-01-01'}]; cartesLoaded=true;
  document.getElementById('loadOverlay').style.display='none'; switchPage('board'); });
await attendre(400);
const cherche=q=>p.evaluate(q=>cmdSearch(q).map(x=>[x.kind,x.label,x.meta||'',x.extrait||'']),q);
const la=(l,k,re)=>l.some(x=>x[0]===k&&re.test(x[1]));

console.log('=== 1. CHERCHER PARTOUT ===');
await p.evaluate(()=>openCmd()); let o=await p.evaluate(()=>[...document.querySelectorAll('#cmdList .cmd-kind')].map(x=>x.textContent)); chk('vide, elle ne montre que des actions et des pages',o.length&&o.every(x=>x==='Action'||x==='Page'),o);
o=await p.evaluate(()=>[notesLoaded,sportLoaded]); chk('...et ne lit rien de plus',!o[0]&&!o[1],o);
await p.fill('#cmdInput','kyoto'); await p.waitForFunction(()=>notesLoaded&&sportLoaded&&!chLit,null,{timeout:15000}); await attendre(100);
o=await p.evaluate(()=>[...document.querySelectorAll('#cmdList .cmd-row')].map(r=>[r.querySelector('.cmd-kind').textContent,r.querySelector('.cmd-lbl').firstChild.parentNode.innerText]));
chk('ce qui n\'avait pas été ouvert se lit tout seul et s\'affiche',o.some(x=>x[0]==='Note'),o);
o=await cherche('kyoto'); chk('un mot trouve la tâche, les notes, la dépense, la carte et le japonais',la(o,'Tâche',/train/)&&la(o,'Note',/^Kyoto$/)&&la(o,'Note',/Voyage/)&&la(o,'Dépense',/Librairie/)&&la(o,'Carte',/Dracaufeu/)&&la(o,'Japonais',/particule/),o);
chk('le titre exact passe devant ce qui n\'est que dans le texte',o[0][1]==='Kyoto'&&o.findIndex(x=>/Voyage/.test(x[1]))>o.findIndex(x=>/train/.test(x[1])),o.map(x=>x[1]));
chk('on lit la phrase où le mot se trouve',/dormir à Kyoto, voir le pavillon/.test((o.find(x=>/Voyage/.test(x[1]))||[])[3]),o);
o=await p.evaluate(()=>{ const m=[...document.querySelectorAll('#cmdList mark')].map(x=>x.textContent); return [m.length,m.every(x=>/^kyoto$/i.test(x))]; }); chk('le mot est marqué, avec sa casse d\'origine',o[0]>=5&&o[1],o);
o=await cherche('kyoto train'); chk('plusieurs mots, dans le désordre',o[0][0]==='Tâche'&&/train/.test(o[0][1]),o); o=await cherche('pavillon marie'); chk('...même quand ils ne sont que dans le texte',la(o,'Note',/Voyage/),o);
o=await cherche('etirements'); chk('sans accent',la(o,'Habitude',/Étirements/),o); o=await cherche('boulangerie'); chk('un marchand, une ligne : le nombre de fois et le total',o.filter(x=>x[0]==='Dépense').length===1&&/2 fois · −7,30\s€/.test(o[0][2]),o);
o=await cherche('12,50'); chk('un montant se cherche',la(o,'Dépense',/Librairie/),o); o=await cherche('musique'); chk('un abonnement aussi, avec sa prochaine date',la(o,'Abonnement',/Musique/),o);
o=await cherche('ramen'); chk('un repas répété tient sur une ligne',o.filter(x=>x[0]==='Repas').length===1&&/2 fois/.test(o[0][2]),o); o=await cherche('raide'); chk('le commentaire d\'une séance',la(o,'Séance',/Haut du corps/),o);
o=await cherche('carte dracaufeu'); chk('le premier mot peut dire le sujet',o[0][0]==='Carte',o); o=await cherche('tortank'); chk('une carte vendue se retrouve',/vendue/.test((o[0]||[])[2]),o); o=await cherche('zzzz qqqq'); chk('rien trouvé : on propose de ranger la phrase',o[0][0]==='Ajouter',o);
o=await p.evaluate(()=>['hier','24/12','24 décembre','3 janvier','2025-03-02','lundi','31/02','12 pommes','kyoto','jeudi 24 décembre 2026','demain'].map(jourLire)); chk('une date s\'écrit de plusieurs façons, et désigne le passé',o.join()==='2026-12-24,2026-12-24,2026-12-24,2026-01-03,2025-03-02,2026-12-21,,,,2026-12-24,2026-12-26',o);
await p.fill('#cmdInput','24/12'); await attendre(100); await p.press('#cmdInput','Enter'); await attendre(300);
o=await p.evaluate(()=>[modalPile.map(x=>x.id).join(),document.getElementById('jourTitre').textContent]); chk('Entrée sur une date ouvre la journée',o[0]==='jourModal'&&/jeudi 24 décembre 2026/.test(o[1]),o);

console.log('=== 2. UNE JOURNÉE ===');
const lu=()=>p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#jourCorps .jo-s')].map(s=>[s.querySelector('h3').textContent.replace(/^\S+ /,''),[...s.querySelectorAll('li')].map(x=>x.textContent).join(' | ')])));
o=await lu(); const k=Object.keys(o).join(' ; ').replace(/\u00a0/g,' '); chk('tous les sujets y sont',['Journal','Tâches faites 1','Séance faite','Habitudes 2','Repas 650 kcal','Argent 16,60 €','Japonais 25 min','Concentration 50 min','Cartes'].every(x=>k.includes(x)),k);
chk('...avec le détail',/Acheter du thé/.test(o['Tâches faites 1'])&&/Haut du corps 45 min · ressenti 4\/5.*épaule un peu raide/.test(o['Séance faite'])&&/Les particules de lieu 8\/10 \| 1 erreur notée/.test(o['Japonais 25 min'])&&/Dracaufeu ex entrée \| Tortank vendue/.test(o['Cartes']),o);
chk('le journal montre ce qui est écrit, pas ses cases vides',/^Finir les cadeaux \| 09:00 · bien dormi \| Ouvrir le journal$/.test(o['Journal']),o['Journal']);
o=await p.evaluate(()=>{ const m=document.querySelector('#jourModal .modal'), r=m.getBoundingClientRect(); return [r.left>=0&&r.right<=innerWidth,m.scrollWidth<=m.clientWidth+1]; }); chk('rien hors de l\'écran sur téléphone',o[0]&&o[1],o);
await p.click('#jourCorps [aria-label="Le lendemain"]'); await p.click('#jourCorps [aria-label="Le lendemain"]'); await p.click('#jourCorps [aria-label="Le lendemain"]'); o=await p.evaluate(()=>[jourVu,document.getElementById('jourCorps').textContent]); chk('un jour à venir montre ce qui est prévu',o[0]==='2026-12-27'&&/Prévu/.test(o[1])&&/Footing facile/.test(o[1]),o);
await p.keyboard.press('Escape'); await attendre(100); await p.evaluate(()=>jourOuvrir('2026-12-24')); await p.keyboard.press('ArrowLeft'); o=await p.evaluate(()=>{ const a=jourVu; jourAller(jourIlYaUnAn('2028-02-29')); return [a,jourVu,document.getElementById('jourCorps').textContent]; });
chk('les flèches du clavier changent de jour',o[0]==='2026-12-23',o[0]); chk('un an avant le 29 février existe, et un jour vide le dit',o[1]==='2027-02-28'||/Rien/.test(o[2]),o);
await p.evaluate(()=>jourAller('2026-12-24')); await p.click('#jourCorps .lien:has-text("Ouvrir le journal")'); await attendre(500); o=await p.evaluate(()=>[curPage,(noteById(noteCurId)||{}).id,document.getElementById('sbMeta').textContent]); chk('un lien ferme la fenêtre et ouvre la note, qui renvoie vers la journée',o[0]==='brain'&&o[1]==='n2'&&/Ce jour-là/.test(o[2]),o);

console.log('=== 3. À VENIR ===');
await p.evaluate(()=>{ switchPage('today'); }); await attendre(300); await p.evaluate(()=>setTodayView('avenir')); await attendre(300);
o=await p.evaluate(()=>({t:document.getElementById('tdGrid').innerText,mois:[...document.querySelectorAll('.av h3')].map(x=>x.textContent),l:[...document.querySelectorAll('.av section > .av-l')].map(x=>x.querySelector('.av-t').innerText.split('\n')[0]),plis:[...document.querySelectorAll('.av-p summary')].map(x=>x.textContent),hors:document.querySelector('.av').scrollWidth>document.querySelector('.av').clientWidth+1,h:Math.min(...[...document.querySelectorAll('.av section > .av-l')].map(x=>x.offsetHeight))}));
chk('les dates de tous les sujets, dans l\'ordre',['Payer la cantine','Marie','Passeport','Courir 10 km'].every((x,i,a)=>o.l.includes(x)&&(!i||o.l.indexOf(x)>o.l.indexOf(a[i-1]))),o.l); chk('un objectif atteint n\'y est plus',!/Déjà fait/.test(o.t));
chk('rangées par mois',o.mois.slice(0,3).join()==='décembre 2026,janvier 2027,février 2027',o.mois); chk('les petites tâches et les prélèvements se replient, avec leur total',o.plis.some(x=>/^2 autres tâches$/.test(x))&&o.plis.some(x=>/1 prélèvement · 9,99\s€/.test(x)),o.plis);
chk('ce qui est en retard ou dépassé se dit en tête',/1 tâche en retard/i.test(o.t)&&/Dépassé : Garantie du four/i.test(o.t),o.t.slice(0,120)); chk('rien ne dépasse, tout se touche',!o.hors&&o.h>=35,[o.hors,o.h]);
await p.evaluate(()=>setTodayView('semaine')); await attendre(200); o=await p.evaluate(()=>document.getElementById('tdGrid').innerText); chk('la semaine garde ses colonnes, sans argent',/Payer la cantine/.test(o)&&/Footing facile/.test(o)&&!/Musique/.test(o),o.slice(0,300));
await p.evaluate(()=>setTodayView('jour')); await attendre(200); await p.click('#tdDate button'); await attendre(200); chk('la date du jour ouvre la journée',await p.evaluate(()=>jourVu==='2026-12-25'&&document.getElementById('jourModal').classList.contains('open')));

console.log('=== 4. RETOUR ===');
await p.goBack({waitUntil:'commit'}).catch(()=>{}); await attendre(300); o=await p.evaluate(()=>[document.querySelectorAll('.modal-bg.open').length,curPage]); chk('« Retour » ferme la fenêtre, pas la page',o[0]===0&&o[1]==='today',o);
await p.goBack({waitUntil:'commit'}).catch(()=>{}); await attendre(300); o=await p.evaluate(()=>curPage); chk('...puis revient à la page d\'avant',o==='brain',o);

console.log('=== 5. LA CORBEILLE ===');
const feuille=()=>(C.O.corbeille||[]).slice(1);
await p.evaluate(async()=>{ switchPage('board'); openModal(1); await deleteTask(); clearUndo(); switchPage('brain'); openNote('n4'); await deleteNote(); clearUndo(); await goalUpsert(goals[0]); openGoalModal('g1'); await deleteGoal(); clearUndo(); openFiche('proches','p1'); await deleteFiche(); clearUndo(); await sportDeletePlan('2026-12-27'); clearUndo(); caEd={id:'k1'}; await caSupprimer(); clearUndo(); document.getElementById('hfId').value='13'; });
await p.evaluate(async()=>{ window.confirm=()=>true; const h=document.getElementById('hfId'); h.value='13'; await deleteHabit(); clearUndo(); }); await attendre(500);
o=await p.evaluate(()=>CORBEILLE.lignes.map(x=>x.genre+':'+x.titre)); if(!o.some(x=>/habitude/.test(x))){ await p.evaluate(()=>{ const x=document.querySelector('.toast.act button'); if(x)x.click(); }); await attendre(400); o=await p.evaluate(()=>CORBEILLE.lignes.map(x=>x.genre+':'+x.titre)); }
chk('tout ce qui se supprime y arrive',['tache:Réserver','note:Longue','objectif:Courir','proches:Marie','seance:Footing','carte:Dracaufeu','habitude:Étirements'].every(x=>o.some(y=>y.startsWith(x))),o);
chk('...dans le classeur, en entier, même une longue note',feuille().length===o.length&&feuille().some(l=>l[2]==='note'&&l[5])&&feuille().every(l=>l.slice(4,10).every(x=>String(x||'').length<=50000)),feuille().map(l=>[l[2],l.slice(4,10).map(x=>String(x||'').length)]));
o=await p.evaluate(async long=>{ CORBEILLE.lignes=[]; await openCorbeille(); const n=document.querySelectorAll('#cbCorps .fi-r').length; for(const x of CORBEILLE.lignes.slice())await cbRemettre(x.id);
  return {n,reste:CORBEILLE.lignes.length,t:allTasks.some(x=>x.id===1),long:(noteById('n4')||{}).content===long,g:goals.some(x=>x.id==='g1'),m:FICHES.proches.T.lignes.some(x=>x.nom==='Marie'),s:!!sportPlanFor('2026-12-27'),c:!!caParId('k1'),h:habits.some(x=>x.id===13)&&habitsLog.some(l=>String(l.habit_id)==='13')}; },long); await attendre(900);
chk('relue du classeur, elle remet chaque chose à sa place',o.n===7&&!o.reste&&o.t&&o.long&&o.g&&o.m&&o.s&&o.c&&o.h,o); chk('une fois remise, il n\'en reste pas de copie',feuille().every(l=>l.slice(3,10).every(x=>!x)),feuille().map(l=>l.slice(0,5)));
o=await p.evaluate(async()=>{ closeCorbeille(); openFiche('papiers','q2'); await deleteFiche(); const a=CORBEILLE.lignes.length; await runUndo(); const b=CORBEILLE.lignes.length; jeter('note','Vieille',{id:'z',title:'Vieille',content:'x'}); CORBEILLE.lignes[0].date='2026-11-01'; await CORBEILLE.mettre(CORBEILLE.lignes[0]); await openCorbeille(); return [a,b,CORBEILLE.lignes.length,FICHES.papiers.T.lignes.length]; });
chk('« Annuler » la vide aussi ; après trente jours, elle s\'efface seule',o.join()==='1,0,0,2',o);
o=await p.evaluate(async()=>{ await sportUpsertPlan({date:'2027-01-02',type:'Muscu',duration:30,title:'A',content:'',bonus:''}); await sportDeletePlan('2027-01-02'); await sportUpsertPlan({date:'2027-01-02',type:'Course',duration:20,title:'B',content:'',bonus:''}); await cbRemettre(CORBEILLE.lignes[0].id); const r=[sportPlanFor('2027-01-02').title,CORBEILLE.lignes.length]; await cbViderTout(); r.push(CORBEILLE.lignes.length); closeCorbeille(); return r; }); chk('une séance ne prend pas la place d\'une autre ; vider efface tout',o.join()==='B,1,0',o);

console.log('=== 6. LES LIENS ===');
await p.evaluate(()=>{ switchPage('brain'); openNote('n1'); }); await attendre(300); o=await p.evaluate(()=>[...document.querySelectorAll('#sbBody .wl')].map(x=>[x.textContent,x.classList.contains('miss'),x.title])); chk('un lien connaît la personne et le papier ; l\'inconnu reste à créer',o.length===3&&!o[0][1]&&/proche/.test(o[0][2])&&!o[1][1]&&/papier/.test(o[1][2])&&o[2][1],o);
o=await p.evaluate(async()=>{ const n=notes.length; await openWikiLink('marie'); return [curPage,ficheCur&&ficheCur.x.nom,notes.length-n]; }); await attendre(300); chk('il ouvre la fiche, sans créer de note',o.join()==='proches,Marie,0',o);
o=await p.evaluate(()=>{ const d=document.getElementById('fiMent'); return d?[d.querySelector('summary').textContent,...[...d.querySelectorAll('li')].map(x=>x.textContent)]:[]; }); chk('la fiche dit où il en est question',/\(3\)/.test(o[0])&&/Payer la cantine/.test(o[1])&&/Voyage au Japon/.test(o[2])&&/Offrir un livre/.test(o[3]),o);
o=await p.evaluate(()=>{ mentionAller(1); return [curPage,noteCurId,ficheCur]; }); chk('...et y mène',o[0]==='brain'&&o[1]==='n1'&&!o[2],o);
o=await p.evaluate(()=>{ setNoteMode&&setNoteMode('edit'); const ta=mdEl(); ta.value='[[mar'; ta.selectionStart=ta.selectionEnd=5; acOpen(); const r=acItems.map(x=>x.label+'/'+x.sub); acClose(); return r; }).catch(e=>[String(e)]); chk('en écrivant [[mar, Marie est proposée',o.some(x=>x==='Marie/proche'),o);

console.log('=== 7. LES REVUES, LE MODE DISCRET ===');
o=await p.evaluate(async()=>{ sportLoaded=false; const s=sportPlans; sportPlans=[]; const n0=notes.length, [a,b]=await Promise.all([weeklyNote(),weeklyNote()]); const r=[a===b,notes.length-n0,/Séances : \*\*1\*\*/.test(a.content)]; if(!sportPlans.length)sportPlans=s; return r; }); chk('la revue lit les séances avant d\'écrire, et deux appuis ne font qu\'une note',o.join()==='true,1,true',o);
o=await p.evaluate(()=>[periodeMd('2026-12-21','2026-12-27'),periodeMd('2025-01-01','2025-01-02'),weeklyTemplate(new Date('2026-12-25T12:00'))]); chk('la revue réunit habitudes, séances, japonais, concentration',/Habitudes : \*\*\d+ %\*\*/.test(o[0])&&/Séances : \*\*1\*\* faite sur 1 prévue/.test(o[0])&&/Japonais : \*\*25 min\*\*/.test(o[0])&&/Concentration : \*\*50 min\*\*/.test(o[0]),o[0]); chk('jamais d\'argent, et la revue de semaine les porte',!/€/.test(o[0])&&/Le reste de ma vie, en chiffres/.test(o[2]),o[2].slice(0,400));
o=await p.evaluate(()=>{ discretOn=true; const r=[cmdSearch('kyoto').map(x=>x.kind).filter(x=>!['Tâche','Projet','Jalon','Suivi'].includes(x)),cmdSearch('24/12').length,cmdSearch('').map(x=>x.label)]; jourOuvrir('2026-12-24'); openCorbeille(); r.push(document.querySelectorAll('.modal-bg.open').length,lienSujet('Marie')); discretOn=false; return r; }); chk('en mode discret, rien de privé ne sort',!o[0].length&&!o[1]&&!o[2].some(x=>/Finances|Cartes|Corbeille/.test(x))&&!o[3]&&!o[4],o);
o=await p.evaluate(()=>{ for(let i=0;i<4000;i++)notes.push({id:'x'+i,title:'Note '+i,content:'du texte ordinaire '.repeat(40)+i,tags:'',parent_id:'',status:'active',created_at:'2026-01-01',updated_at:'2026-01-01'}); noteIndexInvalidate(); openCmd(); chMemo=null; const a=performance.now(); cmdSearch('ordinaire'); const b=performance.now(); for(let i=0;i<5;i++)cmdSearch('ordinaire 39'+i); const c=performance.now(); closeCmd(); return [Math.round(b-a),Math.round((c-b)/5)]; }); chk('quatre mille notes : l\'index se fait une fois, chaque lettre reste vive',o[0]<2500&&o[1]<250,o);

console.log('=== 8. UNE PHRASE, TOUS LES SUJETS ===');
const lire=l=>p.evaluate(l=>l.map(t=>{ const r=capLire(t); return [r.type,r.titre,r.montant??'',r.date||''].join('/'); }),l);
o=await lire(['dépense 12,50 boulangerie','payé 45 € cantine hier','Payé 8,20€ chez Marcel','acheté un livre 18 €','30 € au resto','j\'ai payé 1200 euros de loyer le 5/12','reçu 20 € de Paul']);
chk('une dépense se dit de plusieurs façons',o.join(' ; ')==='depense/Boulangerie/-12.5/2026-12-25 ; depense/Cantine/-45/2026-12-24 ; depense/Marcel/-8.2/2026-12-25 ; depense/Un livre/-18/2026-12-25 ; depense/Resto/-30/2026-12-25 ; depense/Loyer/-1200/2026-12-05 ; depense/Paul/20/2026-12-25',o);
o=await lire(['payer 45 € cantine vendredi','payer la cantine 45 €','30 € pour le cadeau vendredi','acheté 12 œufs','acheter 3 cartes','appeler Marie demain','vu le film','payé 45 € cantine ?','rembourser 20 € à Paul demain','virement 500 € livret']); chk('le doute profite à la tâche',o.every(x=>!/^(depense|nouvelles|cadeau)/.test(x)),o);
o=await lire(['vu Marie','appelé marie hier','parlé avec Marie lundi','eu Marie au téléphone','idée cadeau Marie : un vélo','cadeau pour Marie: des gants']); chk('un proche se reconnaît, avec le jour',o.join(' ; ')==='nouvelles/Marie//2026-12-25 ; nouvelles/Marie//2026-12-24 ; nouvelles/Marie//2026-12-21 ; nouvelles/Marie//2026-12-25 ; cadeau/Un vélo// ; cadeau/Des gants//',o);
o=await p.evaluate(async()=>{ const r=[], P=()=>FICHES.proches.T.trouver('p1'); await capturer('dépense 12,50 boulangerie'); r.push(fcPhotos().map(x=>x.nom+x.montant).join()); await runUndo(); r.push(fcPhotos().length); await capturer('dépense 7 café'); await capturer('vu Marie hier'); r.push(P().dernier); await capturer('idée cadeau Marie : un vélo'); await capturer('cadeau Marie : un livre'); r.push(P().idees); await runUndo(); r.push(P().idees);
  habitsLog=habitsLog.filter(l=>l.date!==td()); await capturer('fait : étirements'); r.push(habitsLog.filter(l=>l.date===td()).length,capResume(capLire('fait : étirements'))); const n=allTasks.length; await capturer('dépense 5 pain',{proj:'Perso'}); r.push(allTasks.length-n,allTasks[allTasks.length-1].title); return r; }); await attendre(500);
chk('la dépense attend d\'être placée, et s\'annule',o[0]==='Boulangerie-12.5'&&o[1]===0&&(C.O.fin_a_placer||[]).some(l=>l[2]==='Café'&&l[4]==='-7'),[o,C.O.fin_a_placer]); chk('les nouvelles et les idées vont sur la fiche',o[2]==='2026-12-24'&&o[3]==='un livre'.replace('un livre','Un vélo\nUn livre')&&o[4]==='Un vélo',o);
chk('« fait : » coche l\'habitude, une seule fois',o[5]===1&&/Aucune tâche/.test(o[6]),o); chk('un lien qui fixe le projet crée toujours une tâche',o[7]===1&&/dépense 5 pain/i.test(o[8]),o);
await p.evaluate(()=>{ switchPage('today'); }); await attendre(200); o=await p.evaluate(()=>{ const a=document.getElementById('capAp'); const r=[a.textContent]; document.getElementById('capIn').focus(); r.push(a.textContent); document.getElementById('capIn').blur(); r.push(a.textContent); return r; }); chk('des exemples quand on s\'apprête à écrire, rien sinon',!o[0]&&/vu Marie hier/.test(o[1])&&!o[2],o);
await b.close(); bilan(R,errs);
})().catch(e=>{ console.error('ARRÊT',e); process.exit(1); });
