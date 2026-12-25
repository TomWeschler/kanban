// ── Jarvis côté appli : ce que le serveur a noté, la phrase, les réglages ──
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const jour=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const T=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by'];
const OPS=['id','date','source','type','donnees','etat','updated_at'];
const op=(id,type,d,j=0,etat='')=>[String(id),jour(j),'telegram',type,JSON.stringify(d),etat,jour(j)];
const J=Date.now();

(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR',timezoneId:'Europe/Paris'});
const C=classeur({
  tasks:[T,['1','Payer la cantine','x','4',jour(0),jour(-5),'','','Perso','','','0',''],['2','Arroser','x','2',jour(-1),jour(-9),'','','Perso','daily','','0',''],
    ['3','Audit','x','3',jour(0),jour(-9),'','','DCB','','','0',''],['4','Vélo','x','3',jour(0),jour(-9),'','','','','','0','']],
  habits:[['id','title','frequency','reward_eur','category','active'],['12','Lire','daily','0.5','Esprit','TRUE']],
  habits_log:[['id','habit_id','date','reward_eur','category','niveau']],
  metric_defs:[['key','label','unit','color','target','direction','cadence','icon','active','updated_at'],['poids','Poids','kg','','','down','weekly','⚖','TRUE','']],
  metrics:[['id','date','key','value','note','updated_at']],
  jarvis_config:[['cle','valeur','updated_at'],['projets','["Perso"]','']],
  jarvis_etat:[['cle','valeur','updated_at'],['battement',JSON.stringify({le:jour(-3)+' 10:00',telegram:true}),''],['sauvegarde',JSON.stringify({ok:true,date:jour(0),heure:'03:00',detail:'kanban 30 onglets'}),''],['web',JSON.stringify({url:'https://script.google.com/macros/s/A/exec',k:'secret'}),'']],
  jarvis_ops:[OPS,op(J-9000,'tache',{titre:'Acheter du pain',due:jour(1),imp:4,proj:'Perso',quand:'18:00',ou:'Boulangerie'}),op(J-8000,'fait',{id:'2'},-1),op(J-7000,'reporter',{id:'1',due:jour(2)}),
    op(J-6000,'habitude',{id:'12',date:jour(-1)},-1),op(J-5000,'note',{texte:'Idée de cadeau'}),op(J-4000,'mesure',{cle:'poids',valeur:82.4,date:jour(0)}),
    op(J-3000,'priorites',{date:jour(1),ids:['1']}),op(J-2000,'inconnu',{}),op(J-1000,'tache',{titre:'Déjà annulée'},0,'annule')]});
await C.brancher(ctx);
let sonne=[]; await ctx.route(/script\.google\.com/,rt=>{ sonne.push(rt.request().postData()); rt.fulfill({status:200,body:'ok'}); });
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>typeof jvSync==='function');
const attendre=ms=>p.waitForTimeout(ms), F=n=>C.O[n]||[], L=(n,id)=>F(n).find(l=>l[0]===String(id))||[];
await p.evaluate(async()=>{
  window.TO=[]; const t0=toast; window.toast=(m,k)=>{ TO.push(m); t0(m,k); };
  window.CHOIX=null; window.offerChoice=(m,a)=>{ CHOIX=a; TO.push(m); };
  window.sysRapportAuto=()=>{};
  accessToken='T'; cfg.spreadsheetId='S';
  await Promise.all([loadFromSheets(),loadHabits(),loadHabitsLog()]); render(); await jvSync(true);
});
await attendre(300);

// 1. Les opérations
const pain=L('tasks',J-9000);
chk('la tâche notée arrive dans le classeur',pain[1]==='Acheter du pain'&&pain[4]===jour(1)&&pain[3]==='4'&&pain[8]==='Perso',pain);
chk('avec son heure et son lieu',pain[13]==='18:00'&&pain[14]==='Boulangerie',pain);
chk('la tâche cochée l\'est à la date dite',L('tasks',2)[6]===jour(-1),L('tasks',2));
const suite=F('tasks').filter(l=>l[1]==='Arroser'&&!l[6]);
chk('et sa récurrence repart',suite.length===1&&suite[0][4]>=jour(0),suite);
chk('le report compte un report',L('tasks',1)[4]===jour(2)&&L('tasks',1)[11]==='1',L('tasks',1));
chk('l\'habitude est cochée, avec son or',F('habits_log').some(l=>l[1]==='12'&&l[2]===jour(-1)&&l[3]==='0.5'),F('habits_log'));
chk('la note va au journal du jour',F('notes').some(l=>/Idée de cadeau/.test(l[2])),F('notes'));
chk('la mesure est posée',F('metrics').some(l=>l[2]==='poids'&&l[3]==='82.4'),F('metrics'));
chk('les priorités vont aux réglages',/"ids":\["1"\]/.test(L('jarvis_config','priorites')[1]||''),F('jarvis_config'));
const etats=F('jarvis_ops').slice(1).map(l=>l[5]).join();
chk('chaque opération est rayée, l\'inconnue attend',etats==='fait,fait,fait,fait,fait,fait,fait,,annule',etats);
chk('un seul message résume',(await p.evaluate(()=>TO.filter(x=>/^Jarvis/.test(x)))).length===1,await p.evaluate(()=>TO));
{ const n=F('tasks').length; F('jarvis_ops').slice(1,8).forEach(l=>{ l[5]=''; }); await p.evaluate(()=>jvSync()); await attendre(300);
  chk('rejouées, elles ne doublent rien',F('tasks').length===n&&F('habits_log').length===2&&F('metrics').length===2&&(F('notes').map(l=>l[2]).join().match(/Idée de cadeau/g)||[]).length===1&&L('tasks',1)[11]==='1',[n,F('tasks').length,F('habits_log').length,F('metrics').length]); }
{ F('jarvis_ops').push(op(J,'annuler',{ref:String(J-9000)}),op(J+1,'annuler',{ref:String(J-8000)}),op(J+2,'annuler',{ref:String(J-5000)}),op(J+3,'annuler',{ref:String(J-4000)}),op(J+4,'annuler',{ref:String(J-6000)}));
  await p.evaluate(()=>jvSync()); await attendre(300);
  chk('annuler retire la tâche créée',!L('tasks',J-9000).length);
  chk('annuler décoche, sans laisser la récurrence en double',L('tasks',2)[6]===''&&F('tasks').filter(l=>l[1]==='Arroser').length===1,F('tasks'));
  chk('annuler décoche l\'habitude',!F('habits_log').some(l=>l[1]==='12'&&l[2]===jour(-1)),F('habits_log'));
  chk('annuler retire la note et la mesure',!F('notes').some(l=>/Idée de cadeau/.test(l[2]))&&!(await p.evaluate(()=>mesVals.length))); }
// Modifier et supprimer depuis Telegram, puis changer d'avis : chaque opération garde ce qu'elle remplace.
{ await p.evaluate(async([a,b])=>{ allTasks.push({id:501,title:'Réunion',column:'x',importance:3,due_date:a,created_at:a,completed_at:'',notes:'ordre du jour',project:'GLD',recurrence:'',checklist:'',snoozes:0,blocked_by:'',quand:'',ou:''},{id:502,title:'À jeter',column:'x',importance:4,due_date:b,created_at:a,completed_at:'',notes:'garde-moi',project:'Perso',recurrence:'',checklist:'',snoozes:2,blocked_by:'',quand:'',ou:''}); await saveToSheets(); },[jour(1),jour(2)]);
  const avant=F('tasks').find(l=>l[0]==='502').slice(), av={}; F('tasks')[0].forEach((k,i)=>{ av[k]=avant[i]||''; }); F('jarvis_ops').push(op(J+5,'modifier',{id:'501',titre:'Réunion d\'équipe',due:jour(3),quand:'10:00',imp:5,av:{titre:'Réunion',due:jour(1),quand:'',imp:'3'}}),op(J+6,'supprimer',{id:'502',av}),op(J+7,'modifier',{id:'999',due:jour(3)}));
  await p.evaluate(()=>jvSync()); await attendre(300); let l=L('tasks',501); chk('modifier depuis Telegram change la tâche, pas sa note',l[1]==='Réunion d\'équipe'&&l[4]===jour(3)&&l[3]==='5'&&l[13]==='10:00'&&l[7]==='ordre du jour',l); chk('supprimer depuis Telegram la retire',!F('tasks').some(x=>x[0]==='502')); chk('une tâche disparue ne bloque rien',L('jarvis_ops',J+7)[5]==='fait');
  F('jarvis_ops').push(op(J+8,'annuler',{ref:String(J+5)}),op(J+9,'annuler',{ref:String(J+6)})); await p.evaluate(()=>jvSync()); await attendre(300); l=L('tasks',501); chk('annuler remet la date, l\'heure et le titre',l[1]==='Réunion'&&l[4]===jour(1)&&l[3]==='3'&&!l[13],l); l=L('tasks',502); chk('...et remet la tâche supprimée, note comprise',l[1]==='À jeter'&&l[7]==='garde-moi'&&l[3]==='4'&&l[11]==='2'&&l[4]===jour(2),l);
  F('jarvis_ops').push(op(J+9.5,'annuler',{ref:String(J+6)})); await p.evaluate(()=>jvSync()); await attendre(200); chk('...sans jamais la doubler',F('tasks').filter(x=>x[0]==='502').length===1); await p.evaluate(async()=>{ allTasks=allTasks.filter(t=>t.id!==501&&t.id!==502); refreshActive(); render(); await saveToSheets(); }); }
{ F('jarvis_ops').push(op(J+10,'tache',{titre:'Depuis Telegram',due:''})); C.ecrire('tasks!B2',[['Payer la cantine (téléphone)']]); C.ecrire('tasks!Z1',[['autre']]);
  await p.evaluate(()=>{ CHOIX=null; return jvSync(); }); await attendre(300);
  chk('un autre appareil a écrit entre-temps : on relit, sans conflit',!(await p.evaluate(()=>CHOIX))&&L('tasks',1)[1]==='Payer la cantine (téléphone)'&&L('tasks',J+10)[1]==='Depuis Telegram'); }
{ F('jarvis_ops').push(op(J+20,'tache',{titre:'Attends ton tour',due:''}));
  await p.evaluate(()=>{ allTasks.find(t=>t.id===4).title='Vélo modifié'; return jvSync(); });
  chk('une saisie pas encore envoyée n\'est jamais écrasée',(await p.evaluate(()=>allTasks.find(t=>t.id===4).title))==='Vélo modifié'&&L('jarvis_ops',J+20)[5]==='');
  await p.evaluate(()=>saveToSheets()); await p.evaluate(()=>jvSync()); await attendre(200); chk('la passe suivante l\'applique',L('jarvis_ops',J+20)[5]==='fait'&&L('tasks',J+20)[1]==='Attends ton tour'); }

// 2. Une phrase
await p.evaluate(()=>switchPage('today')); await attendre(400);
await p.fill('#capIn','réserver le train samedi 9h30 !! @gare'); const ap=await p.textContent('#capAp');
chk('l\'aperçu dit ce qui sera rangé',/Réserver le train/.test(ap)&&/samedi|demain|aujourd'hui/.test(ap)&&/9h30/.test(ap)&&/gare/.test(ap)&&/importance 4/.test(ap),ap);
await p.press('#capIn','Enter'); await attendre(1100);
{ const l=F('tasks').find(x=>x[1]==='Réserver le train')||[]; chk('Entrée crée la tâche et vide la ligne',l[13]==='09:30'&&l[14]==='gare'&&l[3]==='4'&&(await p.inputValue('#capIn'))==='',l); }
await p.fill('#capIn','poids 81,9'); await p.press('#capIn','Enter'); await attendre(300); chk('« poids 81,9 » est une mesure',await p.evaluate(()=>mesVals.some(v=>v.value===81.9)));
await p.fill('#capIn','fait introuvable'); await p.press('#capIn','Enter'); await attendre(200); chk('rien ne correspond : la phrase reste',(await p.inputValue('#capIn'))==='fait introuvable');
await p.fill('#capIn','fait cantine'); await p.press('#capIn','Enter'); await attendre(1000); chk('« fait cantine » termine la tâche',L('tasks',1)[6]===jour(0),L('tasks',1));
await p.evaluate(()=>openCmd()); await p.fill('#cmdInput','zzz racheter des piles demain'); await attendre(100);
chk('la palette propose de ranger la phrase',/Ajouter/.test(await p.textContent('#cmdList'))); await p.press('#cmdInput','Enter'); await attendre(1000);
chk('et le fait',F('tasks').some(l=>l[1]==='Zzz racheter des piles'&&l[4]===jour(1)));

// 3. Quand et où dans le formulaire
await p.evaluate(()=>{ switchPage('board'); openModal(4); }); await attendre(200); await p.fill('#fQuand','7h'); await p.fill('#fOu','Garage'); await p.evaluate(()=>saveTask()); await attendre(1000);
chk('le formulaire enregistre quand et où',L('tasks',4)[13]==='07:00'&&L('tasks',4)[14]==='Garage',L('tasks',4));
chk('la carte les montre',/7h · Garage/.test(await p.evaluate(()=>document.querySelector('.card[data-id="4"]').textContent)));
await p.evaluate(()=>openModal(4)); chk('et le formulaire les relit',(await p.inputValue('#fQuand'))==='7h'); await p.evaluate(()=>closeModal());

// 4. Les réglages
await p.evaluate(()=>openJarvis()); await attendre(400);
const txt=await p.textContent('#jvBody');
chk('le panneau dit que le serveur est silencieux',/silencieux depuis/.test(txt),txt.slice(0,300));
chk('et quand date la sauvegarde',/aujourd'hui à 3h/.test(txt),txt.slice(0,300));
chk('au départ, Jarvis voit toutes les tâches',await p.isChecked('#jvToutes')&&await p.isHidden('#jvProjs')&&/ 0 gardée/.test(await p.textContent('#jvCompte')),await p.textContent('#jvCompte')); await p.uncheck('#jvToutes'); chk('décocher ouvre le choix par projet',await p.isVisible('#jvProjs'));
chk('DCB n\'est pas coché, Perso l\'est',await p.evaluate(()=>!document.querySelector('[data-jvp="DCB"]').checked&&document.querySelector('[data-jvp="Perso"]').checked&&!document.getElementById('jvSans').checked));
const avant=await p.textContent('#jvCompte'); await p.check('#jvSans'); chk('le compte suit les cases',avant!==await p.textContent('#jvCompte'),avant);
chk('le point du dimanche est réglable, à 17 h 30 par défaut',await p.isChecked('#jvA_dimanche')&&await p.inputValue('#jvH_dimanche')==='17:30'); await p.fill('#jvH_dimanche','18:15');
await p.fill('#jvH_matin','06:45'); await p.uncheck('#jvA_midi'); await p.evaluate(()=>saveJarvis()); await attendre(400);
chk('les réglages partent au classeur',/06:45/.test(L('jarvis_config','envois')[1])&&/"midi":false/.test(L('jarvis_config','actifs')[1])&&L('jarvis_config','sansProjet')[1]==='true'&&L('jarvis_config','toutes')[1]==='false',F('jarvis_config'));
chk('et le serveur est prévenu',sonne.length>0&&/"sonnette"/.test(sonne[0])&&/secret/.test(sonne[0]),sonne);

// La version qui répond vraiment
const JV_V=await p.evaluate(()=>JV_SERVEUR);                 // la version attendue par l'appli : rien à changer ici au prochain serveur
{ const etat=o=>p.evaluate(o=>{ jvEtat.battement={le:td()+' '+new Date().toTimeString().slice(0,5),telegram:true,assistant:true,...o}; const l=jvEtatLignes().map(x=>x.join(' ')).join('|'); return {l,v:jvVersion(),fin:jvVersion()>=3}; },o); let e=await etat({version:String(JV_V),web:String(JV_V)});
  chk('serveur à jour : dit simplement',e.v===JV_V&&e.l.includes(`en marche, version ${JV_V}|`)&&!/Une étape manque|à mettre à jour/.test(e.l),e); e=await etat({version:String(JV_V),web:'0'}); chk('collé sans redéployer : l\'appli le dit et n\'y compte pas',e.v===2&&!e.fin&&/Une étape manque/.test(e.l)&&/Nouvelle version/.test(e.l),e);
  e=await etat({version:String(JV_V),web:'?'}); chk('sans réponse claire, on n\'accuse personne',e.v===JV_V&&!/Une étape manque/.test(e.l),e); e=await etat({version:'2'}); chk('ancien serveur : ce que la mise à jour apporte',e.v===2&&/version 2, à mettre à jour pour le conseiller financier, les rappels à l'heure, les carnets, un bot qui comprend sans commande, la séance guidée, les photos, des messages qui changent chaque jour, les cours de bourse, le chat dans l'appli/.test(e.l),e); }

// 5. Un lien ?new= se lit comme une phrase
{ const q=await ctx.newPage(); q.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
  await q.goto('http://127.0.0.1:8899/index.html?new=Appeler%20mamie%20demain%2018h&proj=Perso',{waitUntil:'domcontentloaded'}); await q.waitForFunction(()=>typeof jvSync==='function');
  const t=await q.evaluate(async()=>{ accessToken='T'; cfg.spreadsheetId='S'; await loadFromSheets(); applyStartIntent(); await new Promise(r=>setTimeout(r,300)); return allTasks.find(x=>/mamie/.test(x.title)); });
  chk('le lien ?new= comprend la date et l\'heure',t&&t.title==='Appeler mamie'&&t.due_date===jour(1)&&t.quand==='18:00'&&t.project==='Perso'&&t.importance===3,t); await q.close(); }

// 6. La sauvegarde les emporte
chk('les petits onglets entrent dans la sauvegarde',await p.evaluate(()=>BK_TABLES.some(x=>x[0]==='jarvis_config')&&bkKey('jarvis_config',{cle:'envois'})==='envois'));
await p.setViewportSize({width:390,height:844}); await p.evaluate(()=>openJarvis()); await attendre(300);
chk('le panneau tient sur un téléphone',await p.evaluate(()=>{ const m=document.querySelector('#jvModal .modal'); return m.scrollWidth<=m.clientWidth+1; }));
await p.screenshot({path:process.env.CAPTURE||'/tmp/jarvis.png'});
await b.close(); bilan(R,errs);
})();
