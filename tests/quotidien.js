// ── Le quotidien : trois priorités, clôture, fiches, objectifs qui avancent seuls ──
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const jour=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const T=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by','quand','ou'];
const t=(id,titre,due,imp=3,o={})=>[String(id),titre,'x',String(imp),due,o.cree||jour(-9),o.fait||'','',o.proj||'Perso','','',String(o.rep||0),'',o.quand||'',''];
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR',timezoneId:'Europe/Paris'});
const C=classeur({
  tasks:[T,t(1,'Impôts',jour(-3),5),t(2,'Cantine',jour(0),4,{quand:'18:00'}),t(3,'Vélo',jour(0),3),t(4,'Lire',jour(0),1),t(5,'Pain',jour(0),2),t(6,'Demain A',jour(1),4),t(7,'Sans date','',3),t(8,'Finie',jour(0),3,{fait:jour(0)})],
  habits:[['id','title','frequency','reward_eur','category','active'],['12','Lire un peu','daily','0.5','Esprit','TRUE'],['13','Marcher','daily','0.5','Santé','TRUE']],
  habits_log:[['id','habit_id','date','reward_eur','category','niveau'],...[-1,-2,-3,-4].map(n=>['l'+n,'12',jour(n),'0.5','Esprit',''])],
  metric_defs:[['key','label','unit','color','target','direction','cadence','icon','active','updated_at'],['poids','Poids','kg','','78','down','weekly','⚖','TRUE','']],
  metrics:[['id','date','key','value','note','updated_at'],['m1',jour(-30),'poids','86','',''],['m2',jour(-1),'poids','82','','']],
  goals:[['id','parent_id','horizon','category','title','description','progress','reward','status','target_date','icon','checkpoints','level','reward_eur'],
    ['g1','','','Santé','Perdre du poids','','0','','active',jour(90),'','','1','0',JSON.stringify({t:'mesure',k:'poids',de:86,a:78})],
    ['g2','','','Esprit','Lire cent fois','','0','','active',jour(200),'','','1','0',JSON.stringify({t:'habitude',k:'12',n:10,le:jour(-3)})],
    ['g3','','','Autre','À la main','','40','','active',jour(200),'','','1','0']],
  papiers:[['id','titre','type','echeance','preavis','tous','reference','lieu','montant','notes','statut','updated_at'],['p1','Assurance auto','Assurance',jour(20),'30','12','C-42','Classeur','480','','actif',''],['p2','Passeport','Identité',jour(900),'90','120','','','','','actif',''],['p3','Effacé','Autre',jour(1),'30','','','','','','supprime','']],
  jarvis_config:[['cle','valeur','updated_at']]});
await C.brancher(ctx);
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>typeof openCloture==='function');
const attendre=ms=>p.waitForTimeout(ms), F=n=>C.O[n]||[], L=(n,id)=>F(n).find(l=>l[0]===String(id))||[], cfgV=k=>{ const l=L('jarvis_config',k)[1]; return l?JSON.parse(l):null; };
await p.evaluate(async()=>{
  window.TO=[]; const t0=toast; window.toast=(m,k)=>{ TO.push(m); t0(m,k); }; window.UNDO=null; const u0=offerUndo; window.offerUndo=(m,f,ms)=>{ UNDO=f; TO.push(m); u0(m,f,ms); };
  window.sysRapportAuto=()=>{}; accessToken='T'; cfg.spreadsheetId='S'; try{ sysAnnonce=()=>{}; }catch(e){}
  await Promise.all([loadFromSheets(),loadHabits(),loadHabitsLog()]); await jvSync(true); await tableauxCharger(Object.keys(FICHES)); await loadMetrics(); await loadGoals(); await goalSourcesMaj(); switchPage('today'); });
await attendre(900); await p.evaluate(()=>document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id)));
const lignes=()=>p.evaluate(()=>[...document.querySelectorAll('#tdTasks .td-row .td-lbl')].map(x=>x.textContent.replace(/\s+/g,' ').trim()));

// 1. Les trois du jour
let l=await lignes(); chk('trois lignes : ce qui a une heure aujourd\'hui, puis le retard important ; le reste replié',l.length===3&&/Cantine/.test(l[0])&&/Impôts/.test(l[1]),l);
chk('le reste est annoncé',/autres? pour aujourd'hui/.test(await p.textContent('#tdTasks')));
await p.evaluate(()=>tdToggleReste()); await attendre(100); l=await lignes(); chk('et se déplie',l.length>=5&&l.some(x=>/Pain/.test(x)),l);
chk('chaque proposition dit quand et pourquoi, ou demande ce que c\'est',await p.evaluate(()=>[...document.querySelectorAll('#tdTasks .td-row')].slice(0,3).every(x=>/c'est quoi, au juste \?| · /.test(x.textContent))));
await p.evaluate(()=>prioBasculer(5)); await attendre(400); chk('l\'étoile choisit, trois au plus',cfgV('priorites').ids.length===3&&cfgV('priorites').ids.includes('5')&&cfgV('priorites').date===jour(0),cfgV('priorites'));
await p.evaluate(()=>completeTask(5)); await attendre(900); chk('une priorité faite reste visible, barrée',await p.evaluate(()=>!!document.querySelector('#tdTasks .td-row.faite'))&&/1\/3/.test(await p.textContent('#tdTasks .td-prio')));

// 2. La clôture
await p.evaluate(()=>{ window.H0=Date.prototype.getHours; Date.prototype.getHours=function(){ return 21; }; renderTodayPage(); }); await attendre(200);
chk('à partir de 18 h, la page propose de clôturer',!!(await p.$('.td-clo'))); await p.evaluate(()=>{ Date.prototype.getHours=H0; });
await p.evaluate(()=>openCloture()); await attendre(200); let c=await p.textContent('#cloBody');
chk('elle dit ce qui est fait et ce qui reste',/2 tâches faites/.test(c)&&/Impôts/.test(c)&&/habitudes 0\/2/.test(c),c.slice(0,300));
await p.evaluate(()=>cloHabitude(13)); await attendre(200); chk('on y coche une habitude',F('habits_log').some(x=>x[1]==='13'&&x[2]===jour(0))&&/1\/2/.test(await p.textContent('#cloBody')));
await p.evaluate(()=>cloReporter(3,1)); await p.evaluate(()=>cloReporter(4,-1)); await attendre(900);
chk('chaque tâche reçoit un geste',L('tasks',3)[4]===jour(1)&&L('tasks',3)[11]==='1'&&L('tasks',4)[4]==='',[L('tasks',3),L('tasks',4)]);
await p.evaluate(()=>{ clo.ids=[]; cloChoisir('6'); cloChoisir('1'); cloQuand(6); }); await p.fill('#cloQ','7h30 @bureau'); await p.press('#cloQ','Enter'); await attendre(100);
await p.fill('#cloNote','Bien dormi'); await p.evaluate(()=>cloFaire(2)); chk('la ligne en cours survit aux gestes',(await p.inputValue('#cloNote'))==='Bien dormi');
await p.press('#cloNote','Enter'); await attendre(1200);
chk('les trois de demain sont gardées',cfgV('priorites').date===jour(1)&&cfgV('priorites').ids.join()==='6,1',cfgV('priorites'));
chk('une priorité en retard passe à demain',L('tasks',1)[4]===jour(1)); chk('le moment et le lieu aussi',L('tasks',6)[13]==='07:30'&&L('tasks',6)[14]==='bureau',L('tasks',6));
chk('la note va au journal',F('notes').some(x=>/À retenir : Bien dormi/.test(x[2]))); chk('la journée est close, le serveur le saura',cfgV('cloture')===jour(0));

// 3. Les fiches
await p.evaluate(()=>switchPage('papiers')); await attendre(200); let x=await p.textContent('#fi_papiers');
chk('les papiers, le plus proche d\'abord, sans l\'effacé',/Assurance auto[\s\S]*Passeport/.test(x)&&!/Effacé/.test(x),x);
await p.evaluate(()=>ficheGeste('papiers','p1','tache')); await attendre(900); chk('une tâche de renouvellement, à temps',F('tasks').some(r=>r[1]==='Renouveler : Assurance auto'&&r[4]===jour(0)&&r[8]==='Perso'),F('tasks').slice(-1));
await p.evaluate(()=>ficheGeste('papiers','p1','renouveler')); await attendre(300); chk('renouvelé : un an de plus',+L('papiers','p1')[3].slice(0,4)===+jour(20).slice(0,4)+1&&L('papiers','p1')[3].slice(5)===jour(20).slice(5),L('papiers','p1'));
await p.evaluate(()=>UNDO()); await attendre(300); chk('et ça s\'annule',L('papiers','p1')[3]===jour(20));
chk('le papier proche est un signal',await p.evaluate(()=>computeSignals().some(s=>s.id==='pap.p1')&&!computeSignals().some(s=>s.id==='pap.p2')));
await p.evaluate(()=>{ switchPage('proches'); openFiche('proches'); }); await attendre(200); const J3=jour(3).split('-');
await p.fill('#fi_c_nom','Mamie'); await p.fill('#fi_c_anniversaire','32/13'); await p.evaluate(()=>saveFiche()); chk('un anniversaire impossible est refusé',await p.evaluate(()=>document.getElementById('fiModal').classList.contains('open')&&/Anniversaire/.test(TO.join())));
await p.fill('#fi_c_anniversaire',`${J3[2]}/${J3[1]}/1950`); await p.fill('#fi_c_idees','Un livre\nDes fleurs'); await p.evaluate(()=>saveFiche()); await attendre(400);
{ const r=F('proches')[1]||[]; chk('l\'onglet se crée au premier proche',F('proches')[0]&&F('proches')[0][0]==='id'&&r[1]==='Mamie'&&r[3]===`1950-${J3[1]}-${J3[2]}`,F('proches')); }
chk('l\'anniversaire est annoncé, avec l\'idée et l\'âge',await p.evaluate(()=>computeSignals().some(s=>/Mamie : dans 3 jours \(\d+ ans\)/.test(s.text)&&/Un livre/.test(s.hint))),await p.evaluate(()=>computeSignals().map(s=>s.text)));
await p.evaluate(()=>{ switchPage('decisions'); openFiche('decisions'); }); await attendre(200); chk('la relecture est prévue dans trois mois, sans champ de bilan',(await p.inputValue('#fi_c_relire'))===jour(90)&&!(await p.$('#fi_c_lecon')));
await p.fill('#fi_c_titre','Changer de voiture'); await p.fill('#fi_c_attendu','Moins de 200 € par mois'); await p.fill('#fi_c_relire',jour(0)); await p.evaluate(()=>saveFiche()); await attendre(400);
chk('Décisions hors du menu : rien à relire ne se signale',await p.evaluate(()=>!computeSignals().some(s=>/^dec\./.test(s.id)))); await p.evaluate(()=>PAGES_MASQUEES.splice(0));
chk('remise au menu, une décision à relire se signale',await p.evaluate(()=>computeSignals().some(s=>/Décision à relire/.test(s.text)&&/200/.test(s.hint))));
await p.evaluate(()=>ficheGeste('decisions',FICHES.decisions.T.lignes[0].id,'relire')); await attendre(150); await p.selectOption('#fi_c_resultat','prevu'); await p.fill('#fi_c_lecon','Bien estimé'); await p.evaluate(()=>saveFiche()); await attendre(300);
chk('relue, elle garde sa leçon et ne se signale plus',(F('decisions')[1]||[]).includes('Bien estimé')&&await p.evaluate(()=>!computeSignals().some(s=>/Décision à relire/.test(s.text))),F('decisions'));
await p.evaluate(()=>{ openFiche('decisions',FICHES.decisions.T.lignes[0].id); return deleteFiche(); }); await attendre(300); chk('supprimer se défait',await p.evaluate(async()=>{ const n=FICHES.decisions.T.lignes.length; await UNDO(); return n===0&&FICHES.decisions.T.lignes.length===1; }));

// 4. Les objectifs qui avancent seuls
chk('la mesure fait avancer l\'objectif',await p.evaluate(()=>goalProgress(goals.find(g=>g.id==='g1')))===50&&L('goals','g1')[6]==='50',L('goals','g1'));
chk('l\'habitude aussi, depuis sa date de départ',await p.evaluate(()=>goalProgress(goals.find(g=>g.id==='g2')))===30,await p.evaluate(()=>goalSourceLue(goals.find(g=>g.id==='g2'))));
chk('le réglage à la main reste possible',await p.evaluate(()=>goalProgress(goals.find(g=>g.id==='g3')))===40);
await p.evaluate(()=>{ switchPage('objectifs'); }); await attendre(300); chk('la carte dit d\'où vient le chiffre',/Poids 82/.test(await p.textContent('#glTree')),(await p.textContent('#glTree')).slice(0,300));
await p.evaluate(()=>openGoalModal('g3')); await attendre(150); await p.selectOption('#gfSrc','mesure'); chk('le départ se remplit avec la dernière valeur, la cible avec celle de la mesure',(await p.inputValue('#gfSrcDe'))==='82'&&(await p.inputValue('#gfSrcA'))==='78');
await p.fill('#gfSrcA','82'); await p.evaluate(()=>saveGoal()); chk('départ égal à la cible : refusé',await p.evaluate(()=>document.getElementById('goalModal').classList.contains('open')));
await p.fill('#gfSrcA','80,5'); await p.evaluate(()=>saveGoal()); await attendre(400); chk('la source est enregistrée',/"a":80.5/.test(L('goals','g3')[14]||'')&&L('goals','g3')[6]==='0',L('goals','g3'));

for(const [n,w] of [['pc',1400],['tel',390]]){ await p.setViewportSize({width:w,height:900}); for(const pg of ['today','papiers']){ await p.evaluate(x=>switchPage(x),pg); await attendre(250); await p.evaluate(()=>document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id))); await attendre(150); if(w===390)chk(`${pg} tient sur un téléphone`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)); if(process.env.CAPTURE)await p.screenshot({path:`${process.env.CAPTURE}${pg}_${n}.png`}); }
  await p.evaluate(()=>openCloture()); await attendre(300); if(process.env.CAPTURE)await p.screenshot({path:`${process.env.CAPTURE}clo_${n}.png`}); await p.evaluate(()=>closeCloture()); }
// Un samedi : le travail attend lundi, ici comme sur Telegram
{ const D=classeur({tasks:[T,t(1,'Relance fournisseur','2026-12-26',5,{proj:'GLD'}),t(2,'Audit','2026-12-24',5,{proj:'DCB'}),t(3,'Contrat','2026-12-28',5,{proj:'Airside'}),t(4,'Acheter le cadeau','2026-12-26',3,{cree:'2026-12-01'}),t(5,'Vélo','2026-12-27',4,{cree:'2026-12-01'})],
    habits:[['id','title','frequency','reward_eur','category','active']],habits_log:[['id','habit_id','date','reward_eur','category','niveau']],jarvis_config:[['cle','valeur','updated_at']]}), c2=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR',timezoneId:'Europe/Paris'});
  await D.brancher(c2); const q=await c2.newPage(); q.on('pageerror',e=>errs.push(String(e).split('\n')[0])); await q.clock.setFixedTime(new Date('2026-12-26T10:00:00+01:00')); await q.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await q.waitForFunction(()=>typeof openCloture==='function');
  await q.evaluate(async()=>{ window.sysRapportAuto=()=>{}; accessToken='T'; cfg.spreadsheetId='S'; try{ sysAnnonce=()=>{}; }catch(e){} await Promise.all([loadFromSheets(),loadHabits(),loadHabitsLog()]); await jvSync(true); switchPage('today'); }); await q.waitForTimeout(700); await q.evaluate(()=>document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id)));
  const lg=()=>q.evaluate(()=>[...document.querySelectorAll('#tdTasks .td-row .td-lbl')].map(x=>x.textContent.replace(/\s+/g,' ').trim())), dit=()=>q.textContent('#tdTasks');
  let z=await lg(); chk('samedi, les trois du jour sont personnelles',z.length===2&&/Vélo/.test(z.join())&&/cadeau/.test(z.join()),z); chk('une ligne dit ce qui attend, et jusqu\'à quand',/2 tâches du travail attendent lundi 28 décembre/.test(await dit())&&!/en retard/i.test(await dit()),await dit());
  if(process.env.CAPTURE)for(const [n,w] of [['pc',1400],['tel',390]]){ await q.setViewportSize({width:w,height:900}); await q.waitForTimeout(200); await q.screenshot({path:`${process.env.CAPTURE}repos_${n}.png`}); }
  await q.evaluate(()=>tdToggleTravail()); z=await lg(); chk('elle se déplie',z.length===4&&/Audit/.test(z.join()),z); await q.evaluate(()=>prioBasculer(1)); await q.waitForTimeout(400); chk('une tâche du travail choisie à la main remonte',/Relance/.test((await lg()).slice(0,3).join())&&/1 tâche du travail attend lundi/.test(await dit()),await lg());
  await q.evaluate(()=>openCloture()); await q.waitForTimeout(200); let u=await q.textContent('#cloBody'); chk('la clôture propose un dimanche sans travail, et ne réclame rien',await q.evaluate(()=>clo.ids.map(i=>jvTache(i).title).join())==='Vélo,Acheter le cadeau'&&/du travail attend/.test(u)&&!/Audit/.test(u.split('Les trois de demain')[0]),u.slice(0,400)); await q.evaluate(()=>closeCloture());
  await q.evaluate(()=>openJarvis()); await q.waitForTimeout(200); chk('les réglages : repos et rappel à l\'heure par défaut',await q.isChecked('#jvRepos')&&(await q.inputValue('#jvRappel'))==='0'&&await q.evaluate(()=>[...document.querySelectorAll('[data-jvpro]:checked')].map(x=>x.dataset.jvpro).sort().join())==='Airside,DCB,GLD'); chk('« Perso » n\'est jamais du travail',!(await q.$('[data-jvpro="Perso"]')));
  await q.selectOption('#jvRappel','30'); await q.uncheck('#jvRepos'); chk('décoché, la liste se ferme',await q.isHidden('#jvPros')); await q.evaluate(()=>saveJarvis()); await q.waitForTimeout(400); const V=k=>JSON.parse((D.O.jarvis_config.find(x=>x[0]===k)||[])[1]||'null'); chk('le serveur les recevra',V('rappel')===30&&V('repos')===false&&V('pro').length===3,D.O.jarvis_config); await q.evaluate(()=>{ jvRegler({priorites:null}); switchPage('today'); }); await q.waitForTimeout(300); chk('réglage coupé : le week-end redevient ordinaire',/Audit/.test((await lg()).slice(0,3).join())&&!/du travail/.test(await dit()),await lg()); await c2.close(); }
await b.close(); bilan(R,errs);
})();
