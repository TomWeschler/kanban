// ── Le cœur : tâches, objectifs, ADP, automatismes, signaux, sauvegarde ────
// Aucune suite ne couvrait ces fonctions, les plus utilisées de l'app. Le
// classeur est imité au niveau du réseau (tests/classeur.js) : la file
// d'attente, le jeton de concurrence et l'écriture ciblée tournent pour de vrai.
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const jour=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const T=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by'];

(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR',timezoneId:'Europe/Paris',acceptDownloads:true});
const C=classeur({
  tasks:[T,
    ['1','Payer la cantine','x','4',jour(0),jour(-5),'','','Perso','','','0',''],
    ['2','Relire le contrat','x','5',jour(-20),jour(-30),'','','Perso','','','6',''],
    ['3','Arroser','x','2',jour(-3),jour(-9),'','','Perso','daily','[{"t":"Salon","d":true},{"t":"Balcon","d":false}]','0',''],
    ['4','Attendre le devis','x','3',jour(-8),jour(-9),'','','Perso','','','0','Le plombier'],
    ['5','Sans date','x','3','',jour(-9),'','','','','','0',''],
    ['6','Déjà faite','x','3',jour(-1),jour(-9),jour(-1),'','Perso','','','0','']],
  habits:[['id','title','frequency','reward_eur','category','active'],['11','2 Tâches importantes','daily','0.5','Productivité','TRUE'],['12','Lire','daily','0.5','Esprit','TRUE']],
  habits_log:[['id','habit_id','date','reward_eur','category','niveau'],['l1','11',jour(-1),'0.5','Productivité','']],
  goals:[['id','parent_id','horizon','category','title','description','progress','reward','status','target_date','icon','checkpoints','level','reward_eur'],
    ['g1','','','Finance','Épargner','','10','','active',jour(10),'','[{"t":"a","d":true},{"t":"b","d":false},{"t":"c","d":false},{"t":"d","d":false}]','1','0'],
    ['g2','','','Santé','Marcher','','40','','active',jour(200),'','','1','0']],
});
await C.brancher(ctx);
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>typeof saveToSheets==='function');
const attendre=ms=>p.waitForTimeout(ms);
await p.evaluate(async()=>{
  window.TO=[]; const t0=toast; window.toast=(m,k)=>{ TO.push(m); t0(m,k); };
  window.UNDO=null; const u0=offerUndo; window.offerUndo=(m,f,ms)=>{ UNDO=f; window.UNDO_M=m; u0(m,f,ms); };
  window.CHOIX=null; window.offerChoice=(m,a)=>{ CHOIX=a; TO.push(m); };
  window.sysRapportAuto=()=>{};
  accessToken='T'; cfg.spreadsheetId='S';
  await Promise.all([loadFromSheets(),loadHabits(),loadHabitsLog()]); await loadGoals(); await loadAdp(); await loadMetrics();
  render();
});
const feuille=n=>C.O[n]||[];
const ligne=(n,id)=>feuille(n).find(l=>l[0]===String(id))||[];

console.log('=== 1. LES TÂCHES : LIRE, RANGER, COCHER ===');
let x=await p.evaluate(()=>({n:tasks.length,tout:allTasks.length,cols:Object.fromEntries(allTasks.map(t=>[t.id,t.column])),
  retard:tasks.filter(taskLate).map(t=>t.id).join(),
  auj:[taskColumnFromDate(plusDays(0)),taskColumnFromDate(plusDays(1)),taskColumnFromDate(plusDays(7)),taskColumnFromDate(plusDays(8)),taskColumnFromDate(plusDays(32)),taskColumnFromDate(''),taskColumnFromDate('n\'importe quoi')].join('|')}));
chk('Les tâches se lisent, les terminées à part',x.n===5&&x.tout===6,x);
chk('La colonne suit l\'échéance : jour, demain, semaine, mois, sinon BackLog',x.auj==="Aujourd'hui|Demain|Cette semaine|Ce mois|BackLog|BackLog|BackLog",x.auj);
chk('Une tâche en retard reste dans « Aujourd\'hui »',x.cols[2]==="Aujourd'hui",x.cols);
chk('Une tâche qui attend quelqu\'un ne compte pas en retard',x.retard==='2,3',x.retard);
await p.evaluate(()=>completeTask(1)); await attendre(1100);
chk('Cocher écrit la date de fin dans le classeur',ligne('tasks',1)[6]===jour(0),ligne('tasks',1));
await p.evaluate(()=>UNDO()); await attendre(1100);
chk('Annuler rouvre la tâche, dans le classeur aussi',!ligne('tasks',1)[6],ligne('tasks',1));
x=await p.evaluate(async()=>{ const n=allTasks.length; await completeTask(3); const s=allTasks[allTasks.length-1];
  return {plus:allTasks.length-n,due:s.due_date,titre:s.title,cp:s.checklist,reports:s.snoozes}; }); await attendre(1100);
chk('Une récurrente en retard renaît à sa prochaine date à venir, pas dans le passé',x.plus===1&&x.due===jour(1)&&x.titre==='Arroser',x);
chk('...sa liste repart vierge',x.cp==='[{"t":"Salon","d":false},{"t":"Balcon","d":false}]',x.cp);
await p.evaluate(()=>UNDO()); await attendre(1100);
chk('...et annuler retire aussi l\'occurrence créée',feuille('tasks').filter(l=>l[1]==='Arroser').length===1);
x=await p.evaluate(()=>[addRec('2027-01-31','monthly',1),addRec('2028-02-29','yearly',1),addRec('2026-12-28','weekly',1),nextDueAfter('2020-01-06','weekly','2026-12-24')].join());
chk('31 janvier + 1 mois = 28 février ; 29 février + 1 an = 28 février',x==='2027-02-28,2029-02-28,2027-01-04,2026-12-28',x);
x=await p.evaluate(async()=>{ await snoozeTask(2,2); const t=allTasks.find(t=>t.id===2); return [t.due_date,t.snoozes]; }); await attendre(1100);
chk('Reporter une tâche en retard repart d\'aujourd\'hui, et compte le report',x[0]===jour(2)&&x[1]===7,x);
await p.evaluate(()=>UNDO()); await attendre(1100);
chk('...annuler remet la date et le compteur',ligne('tasks',2)[4]===jour(-20)&&ligne('tasks',2)[11]==='6',ligne('tasks',2));
await p.evaluate(()=>taskUnblock(4)); await attendre(1100);
chk('Débloquer une tâche dépassée la remet à aujourd\'hui',ligne('tasks',4)[4]===jour(0)&&!ligne('tasks',4)[12],ligne('tasks',4));

console.log('=== 2. CRÉER, MODIFIER, SUPPRIMER ===');
await p.evaluate(()=>{ openModal(null); document.getElementById('fTitle').value='Prendre rendez-vous'; document.getElementById('fDue').value=plusDays(1); setImp(5); });
await p.evaluate(()=>saveTask()); await attendre(1100);
let l=feuille('tasks').find(l=>l[1]==='Prendre rendez-vous')||[];
chk('Une tâche créée par le formulaire arrive dans le classeur',l[3]==='5'&&l[4]===jour(1)&&l[2]==='Demain',l);
const nid=l[0];
await p.evaluate(id=>{ openModal(+id); document.getElementById('fTitle').value='Prendre rendez-vous, dentiste'; },nid);
C.journal.length=0; await p.evaluate(()=>saveTask()); await attendre(1100);
chk('Modifier un titre n\'envoie que la ligne touchée',C.journal.some(j=>/values:batchUpdate/.test(j))&&!C.journal.some(j=>/^PUT .*tasks!A1$/.test(j)),C.journal);
chk('...et la bonne ligne',ligne('tasks',nid)[1]==='Prendre rendez-vous, dentiste');
await p.evaluate(id=>{ openModal(+id); return deleteTask(); },nid); await attendre(1100);
chk('Supprimer retire la ligne',!ligne('tasks',nid)[0]);
await p.evaluate(()=>UNDO()); await attendre(1100);
chk('...annuler la remet',ligne('tasks',nid)[1]==='Prendre rendez-vous, dentiste');

console.log('=== 3. DEUX APPAREILS, HORS LIGNE ===');
C.ecrire('tasks!B2',[['Payer la cantine (téléphone)']]); C.ecrire('tasks!Z1',[['autre-jeton']]);
await p.evaluate(()=>{ CHOIX=null; allTasks.find(t=>t.id===2).title='Relire le contrat, ici'; return persist(); }); await attendre(1300);
x=await p.evaluate(()=>CHOIX&&CHOIX.map(c=>c[0]).join());
chk('Une écriture venue d\'ailleurs n\'est pas écrasée : on demande',x==='Recharger,Écraser'&&ligne('tasks',1)[1]==='Payer la cantine (téléphone)',x);
await p.evaluate(()=>CHOIX[0][1]()); await attendre(300);
chk('...« Recharger » reprend l\'autre version',await p.evaluate(()=>allTasks.find(t=>t.id===1).title)==='Payer la cantine (téléphone)');
await ctx.setOffline(true);
await p.evaluate(()=>{ allTasks.find(t=>t.id===2).title='Écrit dans le train'; return persist(); }); await attendre(1000);
chk('Hors ligne, la modification attend dans la file',await p.evaluate(()=>writeQueue.length)===1);
await ctx.setOffline(false); await p.evaluate(()=>flushWriteQueue()); await attendre(900);
chk('...et part au retour du réseau',ligne('tasks',2)[1]==='Écrit dans le train'&&await p.evaluate(()=>writeQueue.length)===0,ligne('tasks',2));
await p.evaluate(()=>loadFromSheets());

console.log('=== 4. LES OBJECTIFS ET LES HABITUDES ===');
x=await p.evaluate(()=>[goalProgress(goals.find(g=>g.id==='g1')),goalProgress(goals.find(g=>g.id==='g2')),goalProgress({progress:'150'}),goalProgress({progress:'x'})].join());
chk('Un objectif avance par ses étapes, sinon par son pourcentage (borné)',x==='25,40,100,0',x);
await p.evaluate(()=>toggleGoalCp('g1',1)); await attendre(300);
chk('Cocher une étape s\'écrit dans le classeur',/"b","d":true/.test(ligne('goals','g1')[11]),ligne('goals','g1')[11]);
x=await p.evaluate(()=>{ const d=s=>new Date(s+'T12:00:00'); return [isHabitDueOnDate('daily',d('2026-12-24')),isHabitDueOnDate('weekly:1,3,5',d('2026-12-23')),isHabitDueOnDate('weekly:1,3,5',d('2026-12-24')),
  isHabitDueOnDate('monthly:day:1',d('2027-01-01')),isHabitDueOnDate('monthly:first:0',d('2027-01-03')),isHabitDueOnDate('monthly:first:0',d('2027-01-10'))].map(Number).join(''); });
chk('Les fréquences : chaque jour, certains jours, 1er du mois, 1er dimanche',x==='110110',x);
await p.evaluate(async()=>{ const a=await quickAddTask({title:'Imp A',imp:4,due:'today'}), z=await quickAddTask({title:'Imp B',imp:5,due:'today'}); await completeTask(a.id); window.AVANT=habitsLog.length; await completeTask(z.id); }); await attendre(1200);
chk('Deux tâches importantes terminées cochent l\'habitude, une seule fois',feuille('habits_log').filter(l=>l[1]==='11'&&l[2]===jour(0)).length===1,feuille('habits_log'));

console.log('=== 5. ADP ET AUTOMATISMES ===');
await p.evaluate(async()=>{
  const n={id:'n1',title:'Journal Projet A',content:'## Avancées\n',tags:'',parent_id:'',icon:'',pinned:false,status:'active',created_at:td(),updated_at:td(),gx:null,gy:null};
  notesLoaded=true; await ensureNotesSheet(); notes=[n]; noteIndexInvalidate();
  await adpSave('proj',{id:'p1',name:'Projet A',client:'CLI',status:'actif',start_date:td(),deadline:plusDays(60),health:'vert',note_id:'n1',color:'',created_at:td(),budget:0,domaine:'',next_action:'',baseline:'',slips:0,fil:''});
  await adpSave('mile',{id:'m1',project_id:'p1',title:'Recette',due_date:plusDays(3),status:'todo',kind:'jalon',done_at:'',baseline:plusDays(3),slips:0});
  await adpSave('mile',{id:'m2',project_id:'p1',title:'Cadrage',due_date:plusDays(-4),status:'todo',kind:'jalon',done_at:'',baseline:plusDays(-4),slips:0});
  await adpSave('cont',{id:'c1',name:'Contact A',org:'',role:'',email:'',phone:'',project_id:'p1',cadence:7,last_contact:plusDays(-20),status:'actif',notes:'',topic:'',topic_ref:''});
}); await attendre(300);
chk('Projet, jalons et contact s\'écrivent dans leurs onglets',ligne('adp_projects','p1')[1]==='Projet A'&&ligne('adp_milestones','m1')[2]==='Recette'&&ligne('adp_contacts','c1')[1]==='Contact A');
x=await p.evaluate(async()=>{
  autoRegles=[]; autoJournal=[];
  await autoSaveRegle({id:'a1',nom:'Préparer',trigger:'jalon.proche',param:5,action:'tache',cible:'2',gabarit:'Préparer « {{cible}} » (J-{{jours}})',actif:true,cadence:'once'});
  await autoSaveRegle({id:'a2',nom:'Tracer',trigger:'jalon.retard',param:0,action:'journal',cible:'risque',gabarit:'{{cible}} dépassé',actif:true,cadence:'semaine'});
  await autoSaveRegle({id:'a3',nom:'Éteinte',trigger:'jalon.proche',param:5,action:'tache',cible:'0',gabarit:'NON',actif:false,cadence:'once'});
  const plan=autoPlan().map(e=>e.quoi), nT=allTasks.length;
  autoOn=false; const eteint=await autoRun(false);
  const avant=allTasks.length===nT; const r1=await autoRun(true); const r2=await autoRun(true);
  return {plan,eteint,avant,r1,r2,tache:allTasks[allTasks.length-1],journal:noteById('n1').content};
}); await attendre(1200);
chk('La simulation annonce, sans rien faire',x.plan.length===2&&/Préparer « Recette » \(J-3\)/.test(x.plan[0])&&x.avant,x.plan);
chk('Éteint, le moteur ne fait rien tout seul',x.eteint.n===0);
chk('Lancé, il crée la tâche avec le client du projet et l\'échéance voulue',x.r1.n===2&&x.tache.project==='CLI'&&x.tache.due_date===jour(2),x.tache);
chk('...et consigne au journal du projet',/> Risque : Cadrage dépassé/.test(x.journal),x.journal);
chk('Une règle ne se déclenche pas deux fois sur la même cible',x.r2.total===0,x.r2);
chk('Une règle éteinte ne produit rien',!feuille('tasks').some(l=>l[1]==='NON'));
await p.evaluate(async()=>{ for(const j of autoJournal.slice())await autoUndo(j.id); }); await attendre(1200);
chk('Défaire retire la tâche et la ligne du journal',!feuille('tasks').some(l=>/^Préparer «/.test(l[1]))&&!/Cadrage dépassé/.test(await p.evaluate(()=>noteById('n1').content)));

console.log('=== 6. LES SIGNAUX ===');
chk('ADP hors du menu : ses jalons et ses relances ne font plus de signal',await p.evaluate(()=>!computeSignals().some(s=>/^(m|c)\./.test(s.id))));
await p.evaluate(()=>PAGES_MASQUEES.splice(0));   // ADP remis au menu, tout revient
x=await p.evaluate(()=>{ goalsLoaded=true; allTasks.find(t=>t.id===2).title='Relire le contrat'; refreshActive(); return computeSignals().map(s=>s.level+'|'+s.id+'|'+s.text); });
chk('Une tâche en retard de plus de 14 jours est signalée',x.some(s=>/^orange\|t\.retard\|1 tâche en retard/.test(s)),x);
chk('Une tâche reportée 6 fois est signalée par son nom',x.some(s=>/t\.snooze\.2\|« Relire le contrat » a été reportée 6 fois/.test(s)),x);
chk('Un jalon dépassé et une relance oubliée sont signalés',x.some(s=>/^rouge\|m\.m2/.test(s))&&x.some(s=>/c\.c1\|Contact A n'a pas été relancé/.test(s)),x);
chk('Une habitude jamais faite est signalée, pas celle faite hier',x.some(s=>/\|h\.12\|/.test(s))&&!x.some(s=>/\|h\.11\|/.test(s)),x);
chk('Les plus graves d\'abord',x.map(s=>({rouge:0,orange:1,bleu:2})[s.split('|')[0]]).every((v,i,a)=>!i||v>=a[i-1]),x);
x=await p.evaluate(()=>{ sigMute('m.m2'); const c=sigVisible().some(s=>s.id==='m.m2'); sigUnmuteAll(); return [c,sigVisible().some(s=>s.id==='m.m2')]; });
chk('Masquer un signal vaut jusqu\'à demain, et se défait',x[0]===false&&x[1]===true,x);

console.log('=== 7. LA SAUVEGARDE ===');
const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>exportBackup())]);
const sauv=JSON.parse(require('fs').readFileSync(await dl.path(),'utf8'));
chk('L\'export contient les tâches, les objectifs et les projets',sauv.tasks.length>=5&&sauv.goals.length===2&&sauv.adpProjects.length===1,Object.keys(sauv).length);
x=await p.evaluate(()=>BK_TABLES.map(t=>t[0])); chk('Toutes les tables de la liste sont exportées',x.every(k=>Array.isArray(sauv[k])),x.filter(k=>!Array.isArray(sauv[k])));
await p.evaluate(async()=>{ allTasks=allTasks.filter(t=>t.id!==1); goals=goals.filter(g=>g.id!=='g2'); refreshActive(); await saveToSheets(true); });
x=await p.evaluate(async s=>{ bkData=s; openBackupModal(); document.getElementById('bkMode').value='merge'; await applyBackup(); return {t:allTasks.filter(t=>t.id===1).length,g:goals.length,n:allTasks.length}; },sauv); await attendre(1300);
chk('Restaurer en « compléter » ramène ce qui manquait, sans doublon',x.t===1&&x.g===2&&x.n===sauv.tasks.length,[x,sauv.tasks.length]);
chk('...jusque dans le classeur',!!ligne('tasks',1)[0]&&!!ligne('goals','g2')[0]);

await b.close(); bilan(R,errs);
})();
