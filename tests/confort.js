// ── Espaces du menu, mode discret, focus, parades, prévision, Google Health ──
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const jour=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return iso(d); };
const T=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by','quand','ou'];
const t=(id,titre,proj,o={})=>[String(id),titre,'x',String(o.imp||3),o.due||jour(0),jour(-9),o.fait||'','',proj,'',o.cps||'','0','','',''];
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR',timezoneId:'Europe/Paris'});
const C=classeur({tasks:[T,t(1,'Préparer le comité','DCB',{imp:5,cps:JSON.stringify([{t:'Ordre du jour',d:false},{t:'Salle',d:false}])}),t(2,'Rendez-vous médecin','Perso',{imp:4}),t(3,'Impôts personnels','Perso',{fait:jour(0)})],
  habits:[['id','title','frequency','reward_eur','category','active'],['12','Lire','daily','0.5','Esprit','TRUE']],habits_log:[['id','habit_id','date','reward_eur','category','niveau']],
  metric_defs:[['key','label','unit','color','target','direction','cadence','icon','active','updated_at'],['poids','Poids','kg','','78','down','weekly','⚖','TRUE',''],['sommeil','Sommeil','h','','7.5','up','daily','😴','TRUE','']],
  metrics:[['id','date','key','value','note','updated_at'],['m1',jour(-2),'sommeil','6','à la main','']],
  goals:[['id','parent_id','horizon','category','title','description','progress','reward','status','target_date','icon','checkpoints','level','reward_eur'],['g1','','','Santé','Courir 10 km','','10','','active',jour(10),'','','1','0']],
  sport_log:[['date','status','exercises','feeling','weight','comment','bonus']],jarvis_config:[['cle','valeur','updated_at']]});
await C.brancher(ctx);
const H={appels:[],panne:''}, dd=j=>{ const [year,month,day]=j.split('-').map(Number); return {date:{year,month,day}}; };
await ctx.route('https://health.googleapis.com/**',async r=>{ const u=new URL(r.request().url()), c=JSON.parse(r.request().postData()||'null'); H.appels.push([u.pathname,u.searchParams.get('filter'),c,u.searchParams.get('pageToken')]); const h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'};
  if(r.request().method()==='OPTIONS')return r.fulfill({status:200,headers:h});
  if(H.panne==='profil')return r.fulfill({status:400,headers:h,contentType:'application/json',body:JSON.stringify({error:{code:400,status:'FAILED_PRECONDITION',message:'Account not linked',details:[{reason:'ACCOUNT_NOT_LINKED',metadata:{redirect_uri:'https://fitbit.google.com/auth/signup'}}]}})});
  if(H.panne==='autre')return r.fulfill({status:400,headers:h,contentType:'application/json',body:JSON.stringify({error:{code:400,message:'Champ <b>inconnu</b>'}})});
  if(H.panne)return r.fulfill({status:403,headers:h,contentType:'application/json',body:JSON.stringify({error:{code:403,message:'Google Health API has not been used in project',details:[{reason:'SERVICE_DISABLED'}]}})});
  let o={}; if(/steps/.test(u.pathname))o={rollupDataPoints:[{civilStartTime:dd(jour(-1)),steps:{countSum:'8421'}},{civilStartTime:dd(jour(0)),steps:{countSum:'120'}}]};
  if(/weight/.test(u.pathname))o={rollupDataPoints:[{civilStartTime:dd(jour(-1)),weight:{weightGramsAvg:80440}}]};
  if(/sleep/.test(u.pathname))o=u.searchParams.get('pageToken')?{dataPoints:[{sleep:{interval:{civilEndTime:dd(jour(-2))},summary:{minutesAsleep:'400'},metadata:{}}}]}:{nextPageToken:'p2',dataPoints:[{sleep:{interval:{civilEndTime:dd(jour(-1))},summary:{minutesAsleep:'432'},metadata:{nap:false}}},{sleep:{interval:{civilEndTime:dd(jour(-1))},summary:{minutesAsleep:'30'},metadata:{nap:true}}}]};
  r.fulfill({status:200,headers:h,contentType:'application/json',body:JSON.stringify(o)}); });
const p=await ctx.newPage(); const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
const attendre=ms=>p.waitForTimeout(ms), F=n=>C.O[n]||[], vis=async s=>(await p.textContent(s)).replace(/\s+/g,' ').trim();
const ouvrir=async()=>{ await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof focusFinir==='function'); };
await ouvrir(); chk('l\'accueil est la journée',await p.evaluate(()=>curPage==='today'&&document.querySelector('.page.active').id==='pagetoday'));
const charger=()=>p.evaluate(async()=>{ window.TO=[]; const t0=toast; window.toast=(m,k)=>{ TO.push(m); t0(m,k); }; window.sysRapportAuto=()=>{}; document.getElementById('authScreen').style.display='none'; accessToken='T'; cfg.spreadsheetId='S'; window.sysAnnonces=()=>{};
  await Promise.all([loadFromSheets(),loadHabits(),loadHabitsLog(),loadAdp()]); await jvSync(true); await tableauxCharger(['focus']); await loadMetrics(); await loadGoals(); switchPage('today'); });
await charger(); await attendre(600); const propre=()=>p.evaluate(()=>document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id))); await propre();

// 1. Les espaces
const onglets=()=>p.evaluate(()=>[...document.querySelectorAll('.nav-tab')].filter(x=>x.offsetParent).map(x=>x.textContent+(x.classList.contains('active')?'*':'')).join(' ')), sous=()=>vis('#subTabs');
chk('cinq espaces',await onglets()==='JOUR* PRO PERSO ARGENT SAVOIR',await onglets());
const toutes=await p.evaluate(()=>{ const l=ESPACES.flatMap(e=>e[2].map(x=>x[0])); return {l,uniques:new Set(l).size===l.length,pages:[...document.querySelectorAll('.page')].map(x=>x.id.slice(4)).filter(x=>!l.includes(x)),nav:NAV_G.every(x=>l.includes(x[1]))&&new Set(NAV_G.map(x=>x[0])).size===NAV_G.length,pal:PAGES.every(x=>l.includes(x[0]))}; });
chk('chaque page a sa place, une seule fois',toutes.uniques&&!toutes.pages.length&&toutes.nav&&toutes.pal,toutes);
await p.click('.nav-tab[data-page="perso"]'); chk('un espace ouvre sa première page',await p.evaluate(()=>curPage)==='objectifs'); await p.evaluate(()=>switchPage('metrics')); await p.keyboard.press('1'); await p.keyboard.press('3');
chk('...puis la dernière consultée, au clavier aussi',await p.evaluate(()=>curPage)==='metrics'); await p.keyboard.press(']'); chk('] passe à la page suivante de l\'espace',await p.evaluate(()=>curPage)==='papiers'); await p.keyboard.press('g'); await p.keyboard.press('i'); chk('G puis I mène au japonais',await p.evaluate(()=>curPage)==='jp'&&/^JOUR PRO PERSO ARGENT SAVOIR\*$/.test(await onglets()));

// 2. Le mode discret
await p.evaluate(()=>switchPage('finances')); await attendre(200); await p.keyboard.press('d'); await attendre(250);
chk('D quitte une page privée',await p.evaluate(()=>curPage==='today'&&discretOn)); chk('il ne reste que Jour et Pro',await onglets()==='JOUR* PRO',await onglets()); chk('...sans Habitudes ni Jarvis',await sous()==="Aujourd'huiBoard",await sous());
let tx=await p.evaluate(()=>document.body.innerText); chk('ni tâche perso, ni habitude, ni montant à l\'écran',/Préparer le comité/.test(tx)&&!/médecin|Impôts personnels|Lire|CAGNOTTE/i.test(tx),tx.slice(0,400));
await p.evaluate(()=>setTodayView('semaine')); await attendre(200); chk('la vue semaine non plus ne montre rien de privé',await p.evaluate(()=>!!document.getElementById('tdTasks')&&!/Lire|médecin/.test(document.getElementById('pagetoday').innerText))); await p.evaluate(()=>setTodayView('jour'));
await p.evaluate(()=>switchPage('finances')); chk('une page privée ne s\'ouvre pas',await p.evaluate(()=>curPage)==='today'); chk('la palette non plus ne la montre pas',await p.evaluate(()=>!cmdSearch('médecin').length&&!cmdSearch('finances').length&&!cmdSearch('impots').length&&cmdSearch('comite').length===1));
const avant=JSON.stringify(F('tasks')); await p.evaluate(()=>saveToSheets()); chk('enregistrer en mode discret ne perd rien',F('tasks').slice(1).filter(l=>l[0]).length===3,F('tasks').length+' '+avant.length);
await ouvrir(); chk('il tient après un rechargement',await p.evaluate(()=>discretOn&&document.documentElement.classList.contains('discret'))); await p.evaluate(()=>localStorage.setItem(LS_DISCRET,'2020-01-01')); await ouvrir(); chk('...mais pas le lendemain',!(await p.evaluate(()=>discretOn))); await charger(); await attendre(500); await propre(); chk('et tout revient',/médecin/.test(await vis('#tdTasks')));

// 3. Le focus
await p.evaluate(()=>openFocus(1)); await attendre(150); chk('le minuteur part de vingt-cinq minutes',/^2[45]:\d\d$/.test(await vis('#focusLu')),await vis('#focusLu')); await p.click('#focusCorps input[type=checkbox]'); await attendre(1100); chk('les sous-tâches se cochent là',JSON.parse(F('tasks').find(l=>l[0]==='1')[10])[0].d===true);
await p.evaluate(()=>{ focusS.depuis-=26*60000; focusBattre(); }); chk('le temps prévu se signale, et le chrono continue',await p.evaluate(()=>TO.some(x=>/temps prévu/.test(x)))&&/^\+01:/.test(await vis('#focusLu')),await vis('#focusLu'));
await p.keyboard.press('Escape'); await attendre(100); chk('Échap réduit sans arrêter',await p.evaluate(()=>!!focusS&&getComputedStyle(focusPil).display!=='none')); await p.evaluate(()=>{ openFocus(1); focusPause(); }); const l1=await vis('#focusLu'); await attendre(1300); chk('la pause arrête le temps',l1===await vis('#focusLu')); await p.evaluate(()=>focusPause());
await ouvrir(); await charger(); await attendre(400); await propre(); chk('il survit à un rechargement',await p.evaluate(()=>focusS&&focusMs()>26*60000)); await p.evaluate(()=>focusFinir(true)); await attendre(1200); const fo=F('focus')[1]||[];
chk('la séance s\'écrit, la tâche se termine',fo[2]==='1'&&fo[5]==='26'&&fo[7]==='terminee'&&F('tasks').find(l=>l[0]==='1')[6]===jour(0),fo); await p.evaluate(async()=>{ await openFocus(2); focusS.depuis-=600*60000; await focusFinir(false); }); chk('un chrono oublié ne compte pas dix heures',F('focus')[2][5]==='25',F('focus')[2]);
await p.evaluate(async()=>{ await openFocus(2); await focusFinir(false); }); chk('moins d\'une minute : rien',F('focus').length===3); chk('le total du jour s\'affiche',/⏱ 51 min/.test(await vis('#tdTasks')),(await vis('#tdTasks')).slice(0,160));

// 4. Obstacle et parade
chk('les en-têtes manquants sont complétés',F('goals')[0][16]==='parade',F('goals')[0]); await p.evaluate(()=>{ switchPage('objectifs'); openGoalModal('g1'); }); await attendre(150); await p.fill('#gfObstacle','il pleut'); await p.fill('#gfParade','tapis de course'); await p.evaluate(()=>saveGoal()); await attendre(600);
const g=F('goals').filter(l=>l[0]==='g1').pop(); chk('la parade s\'enregistre et se lit sur la carte',g[15]==='il pleut'&&g[16]==='tapis de course'&&/Si il pleut → tapis de course/.test(await vis('#glTree')),g); chk('le signal de retard la rappelle',await p.evaluate(()=>computeSignals().some(s=>s.id==='g.g1'&&/tapis de course/.test(s.hint)))); await p.evaluate(()=>loadGoals()); chk('...et se relit',await p.evaluate(()=>goals[0].parade)==='tapis de course');

// 5. La prévision, sur une compta inventée
const pv=await p.evaluate(()=>{ const x=(date,desc,amount,cat='Autre')=>({date,desc,amount,cat,compte:'Compte Courant'}), l=[];
  ['2027-01','2027-02','2027-03','2027-04'].forEach((m,i)=>{ l.push(x(m+'-05','Loyer',-800,'Logement'),x(m+'-12','Musique',i===3?-11.99:-9.99,'Abonnement'),x(m+'-27','Salaire',2500,'Salaire'),x(m+'-08','Courses',-100,'Courses'),x(m+'-25','Courses',-[60,80,100,90][i],'Courses'),x(m+'-10','Restaurant',-40,'Restaurant'),x(m+'-28','Virement livret',-300,'Interne')); });
  l.push(x('2027-02-20','Salle de sport',-30,'Sport'),x('2027-05-05','Loyer',-800,'Logement'),x('2027-05-08','Courses',-110,'Courses'),x('2027-05-10','Restaurant',-160,'Restaurant'),x('2027-04-14','Nuage photo',-4.99,'Abonnement'),x('2027-05-14','Nuage photo',-4.99,'Abonnement'),x('2027-05-20','Pain',-3,'Courses'));
  return {p:finPrevision(l,1000,'2027-05-22'),peu:finPrevision(l.filter(d=>d.date>='2027-05'),1000,'2027-05-22')}; }), q=pv.p;
chk('ce qui revient et n\'est pas passé est attendu, virement compris',q&&q.attendus.map(x=>x.nom).join()==='Salaire,Virement livret',q); chk('la fin de mois se calcule, avec sa fourchette',q.courant===85&&q.fin===1000+2500-300-85&&q.bas===3100&&q.haut===3140,q); chk('un prélèvement absent se signale',q.absents.map(x=>x.nom).join()==='Musique',q.absents); chk('un nouveau prélèvement aussi',q.nouveaux.map(x=>x.nom).join()==='Nuage photo',q.nouveaux); chk('une hausse aussi',q.hausses.map(x=>x.nom).join()==='Musique',q.hausses); chk('un poste inhabituel aussi, et lui seul',q.hauts.map(x=>x.cat).join()==='Restaurant'&&q.hauts[0].hab===40,q.hauts); chk('sans recul, pas de prévision',pv.peu===null);
await p.evaluate(()=>{ const m=n=>finMoisMoins(td().slice(0,7),n), f=d=>d.split('-').reverse().join('/'); finLoaded=true; cartesLoaded=true; finComptes=[['Compte','INIT',String(new Date().getFullYear())],['Compte Courant','2000','']]; finDepenses=[['Date','Description','Montant','Type','Compte','Mois']]; [3,2,1].forEach(n=>finDepenses.push([f(m(n)+'-05'),'Loyer','-800','Logement','Compte Courant',''],[f(m(n)+'-28'),'Courses','-120','Courses','Compte Courant',''],[f(m(n)+'-02'),'Salaire','1500','Salaire','Compte Courant',''])); switchPage('finances'); }); await attendre(700); chk('elle s\'affiche dans Finances',/≈/.test(await vis('#finPrevision'))&&/Solde actuel/.test(await vis('#finPrevision')),(await vis('#finPrevision')).slice(0,200));
if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'fin_pc.png'});

// 6. Google Health
await p.evaluate(()=>switchPage('metrics')); await attendre(300); chk('la page propose de relier',/Google Health/.test(await vis('.sante'))&&/Relier/.test(await vis('.sante')));
await p.evaluate(()=>{ gisLoaded=true; window.google={accounts:{oauth2:{initTokenClient:o=>{ window.DROITS=o.scope; return {requestAccessToken:q=>{ window.DEMANDE=[o.login_hint||'',q.prompt]; o.callback({access_token:'H',scope:o.scope}); }}; }}}}; }); H.panne='x'; await p.evaluate(()=>santeRelier()); await attendre(900); chk('une API éteinte s\'explique',/pas activée/.test(await vis('.sante')),await vis('.sante'));
H.panne='autre'; await p.evaluate(()=>santeSync(true)); await attendre(600); chk('une erreur inconnue montre la réponse de Google, sans l\'exécuter',/Champ <b>inconnu<\/b> » \(400\)/.test(await vis('.sante')),await vis('.sante'));
H.panne='profil'; await p.evaluate(()=>santeSync(true)); await attendre(600); chk('un compte sans profil Google Health est nommé, avec l\'inscription',/pas de profil Google Health actif.*400 ACCOUNT_NOT_LINKED/.test(await vis('.sante'))&&await p.evaluate(()=>[...document.querySelectorAll('.sante a')].some(a=>a.href==='https://fitbit.google.com/auth/signup')),await vis('.sante'));
if(process.env.CAPTURE)for(const w of [1400,390]){ await p.setViewportSize({width:w,height:900}); await p.screenshot({path:`${process.env.CAPTURE}sante_${w}.png`}); } await p.setViewportSize({width:1400,height:900});
H.panne=''; await p.evaluate(()=>[...document.querySelectorAll('.sante button')].find(b=>b.textContent==='Autre compte').click()); await attendre(900); chk('« Autre compte » laisse choisir, et garde son propre jeton',await p.evaluate(()=>{ santeDuJeton({access_token:'APPLI',scope:SANTE_DROITS[0]}); return DEMANDE.join('|')==='|select_account'&&santeJeton==='H'&&!santeMsg; }));
await p.evaluate(()=>{ localStorage.removeItem(LS_SANTE); mesVals=mesVals.filter(v=>v.note!==SANTE_NOTE); }); C.O.metrics=F('metrics').filter(l=>l[4]!=='Google Health'); H.appels.length=0; await p.evaluate(()=>santeSync(true)); await attendre(900);
const m=(k,j)=>(F('metrics').find(l=>l[1]===jour(j)&&l[2]===k)||[])[3]; chk('lecture seule, trois droits',await p.evaluate(()=>DROITS.split(' ').length===3&&DROITS.split(' ').every(x=>/\.readonly$/.test(x)))); chk('pas d\'hier, sommeil sans sieste, poids en kilos',m('pas',-1)==='8421'&&m('sommeil',-1)==='7.2'&&m('poids',-1)==='80.4',F('metrics')); chk('la journée entamée attend',m('pas',0)===undefined); chk('une saisie à la main reste',m('sommeil',-2)==='6'); chk('la mesure « Pas » est créée',F('metric_defs').some(l=>l[0]==='pas'));
chk('la demande respecte l\'API',H.appels.some(a=>/steps\/dataPoints:dailyRollUp$/.test(a[0])&&a[2].windowSizeDays===1&&a[2].pageSize===90&&(Date.parse(jour(1))-Date.UTC(a[2].range.start.date.year,a[2].range.start.date.month-1,a[2].range.start.date.day))/864e5<=90)&&H.appels.some(a=>/sleep\/dataPoints:reconcile$/.test(a[0])&&/civil_end_time >= "/.test(a[1]))&&H.appels.some(a=>a[3]==='p2'),H.appels);
chk('la mesure remplie n\'est plus à saisir',await p.evaluate(()=>!mesMissingToday().some(d=>d.key==='sommeil'||d.key==='poids'))); const nb=F('metrics').length; await p.evaluate(()=>santeSync(true)); await attendre(600); chk('relire n\'ajoute pas de double',F('metrics').length===nb&&await p.evaluate(()=>TO.some(x=>/rien de nouveau/.test(x)))); chk('le second relevé ne reprend que trois jours',H.appels.filter(a=>/steps/.test(a[0])&&a[2]).pop()[2].range.start.date.day===+jour(-3).slice(8),H.appels.slice(-3));

for(const [nom,w] of [['pc',1400],['tel',390]]){ await p.setViewportSize({width:w,height:900}); for(const v of ['today','metrics','finances','objectifs','adp']){ await p.evaluate(v=>switchPage(v),v); await attendre(300); if(w===390)chk(`« ${v} » tient sur un téléphone`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('.nav-tabs').scrollWidth<=innerWidth+1)); if(process.env.CAPTURE)await p.screenshot({path:`${process.env.CAPTURE}${v}_${nom}.png`}); } }
await p.evaluate(()=>{ switchPage('today'); return openFocus(2); }); await attendre(250); if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'focus_tel.png'});
await b.close(); bilan(R,errs);
})();
