// ── Google Health : lecture élargie, vues Aujourd'hui / Hier / Semaine, forme du coach, cap ──
// Toutes les valeurs sont inventées.
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const jour=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return iso(d); };
const T=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by','quand','ou'];
const SA=['id','pas','dodo','coucher','lever','profond','rem','eveil','pouls','vfc','resp','temp','effort','vo2','updated_at'];
const dd=j=>{ const [year,month,day]=j.split('-').map(Number); return {year,month,day}; };
// Une montre portée 60 jours. La nuit d'aujourd'hui va mal : pouls haut, variabilité basse, température en hausse.
const mauvaise={v:true}, onde=(n,a)=>Math.round(Math.sin(n*1.7)*a);
const nuit=n=>{ const mal=n===0&&mauvaise.v, m=mal?330:415+onde(n,28), pr=mal?38:72+onde(n,9), re=mal?55:92+onde(n+3,11), co=onde(n,30); return {m,pr,re,le:m-pr-re,ev:24,co}; };
const point=(k,n)=>{ const j=jour(n), mal=n===0&&mauvaise.v, x=nuit(n);
  if(k==='sleep'){ const t=23*60+20+x.co, hier=t<1440; return {sleep:{type:'STAGES',metadata:{nap:false,mainSleep:true},interval:{civilStartTime:{date:dd(hier?jour(n-1):j),time:{hours:Math.floor(t%1440/60)||undefined,minutes:t%60||undefined}},civilEndTime:{date:dd(j),time:{hours:7,minutes:5}}},summary:{minutesAsleep:String(x.m),minutesAwake:String(x.ev),stagesSummary:[{type:'DEEP',minutes:String(x.pr)},{type:'REM',minutes:String(x.re)},{type:'LIGHT',minutes:String(x.le)},{type:'AWAKE',minutes:String(x.ev)}]}}}; }
  return {'daily-resting-heart-rate':{dailyRestingHeartRate:{date:dd(j),beatsPerMinute:String(mal?66:57+onde(n,1))}},'daily-heart-rate-variability':{dailyHeartRateVariability:{date:dd(j),averageHeartRateVariabilityMilliseconds:mal?29.4:46.2+onde(n,4)}},
    'daily-respiratory-rate':{dailyRespiratoryRate:{date:dd(j),breathsPerMinute:mal?15.2:15+onde(n,1)/4}},'daily-sleep-temperature-derivations':{dailySleepTemperatureDerivations:{date:dd(j),nightlyTemperatureCelsius:mal?34.9:34.1,baselineTemperatureCelsius:34}},'daily-vo2-max':{dailyVo2Max:{date:dd(j),vo2Max:41.26}}}[k]; };
const H={appels:[],refus:{}};
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR',timezoneId:'Europe/Paris'});
const C=classeur({tasks:[T,['1','Appeler le garage','x','3',jour(0),jour(-9),jour(0),'','Perso','','','0','','','']],
  habits:[['id','title','frequency','reward_eur','category','active'],['12','Lire','daily','0.5','Esprit','TRUE'],['13','Marcher','daily','0.5','Santé','TRUE'],['14','Ranger','daily','0.5','Autre','TRUE'],['15','Dessiner','daily','0.5','Autre','TRUE']],habits_log:[['id','habit_id','date','reward_eur','category','niveau'],['l1','12',jour(-1),'0.5','Esprit',''],['l2','12',jour(-2),'0.5','Esprit','']],
  metric_defs:[['key','label','unit','color','target','direction','cadence','icon','active','updated_at'],['sommeil','Sommeil','h','','7.5','up','daily','😴','TRUE',''],['humeur','Humeur','/10','','','up','daily','🙂','TRUE','']],
  metrics:[['id','date','key','value','note','updated_at'],['m1',jour(-2),'sommeil','6','à la main',''],['m2',jour(-1),'humeur','7','','']],goals:[['id','parent_id','horizon','category','title','description','progress','reward','status','target_date','icon','checkpoints','level','reward_eur']],
  sport_log:[['date','status','exercises','feeling','weight','comment','bonus'],[jour(-3),'done','[]','4','','',''],[jour(-6),'done','[]','4','','',''],[jour(-9),'done','[]','4','','',''],[jour(-12),'done','[]','4','','','']],jarvis_config:[['cle','valeur','updated_at']],
  jarvis_ops:[['id','date','source','type','donnees','etat','updated_at']]});
await C.brancher(ctx);
await ctx.route('https://health.googleapis.com/**',async r=>{ const u=new URL(r.request().url()), h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}, dire=(s,o)=>r.fulfill({status:s,headers:h,contentType:'application/json',body:JSON.stringify(o)});
  if(r.request().method()==='OPTIONS')return r.fulfill({status:200,headers:h}); const m=/dataTypes\/([\w-]+)\/dataPoints(:\w+)?/.exec(u.pathname), k=m[1], c=JSON.parse(r.request().postData()||'null'); H.appels.push([k,m[2]||'',u.searchParams.get('filter')||c]);
  if(H.refus[k]===true||H.refus[k]===m[2])return dire(400,{error:{code:400,message:'non pris en charge'}});
  if(k==='exercise')return dire(200,{dataPoints:[]});
  if(c){ const l=[]; for(let n=-60;n<=0;n++){ const j=jour(n), s={date:dd(j)}; if(k==='steps')l.push({civilStartTime:s,steps:{countSum:String(n?7000+onde(n,1500):2140)}}); if(k==='active-zone-minutes'&&n%2===0)l.push({civilStartTime:s,activeZoneMinutes:{sumInFatBurnHeartZone:'14',sumInCardioHeartZone:'8'}}); } return dire(200,{rollupDataPoints:l}); }
  const de=/>= "(.+?)"/.exec(u.searchParams.get('filter'))[1], l=[]; for(let n=0;n>=-60;n--)if(jour(n)>=de)l.push(point(k,n)); dire(200,{dataPoints:l}); });
const p=await ctx.newPage(); const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
const attendre=ms=>p.waitForTimeout(ms), F=n=>C.O[n]||[], vis=async s=>(await p.textContent(s)).replace(/[\s\u00a0\u202f]+/g,' ').trim(), photo=async n=>{ if(process.env.CAPTURE)await p.screenshot({path:`${process.env.CAPTURE}${n}.png`,fullPage:true}); };
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof focusFinir==='function');
await p.evaluate(async()=>{ window.TO=[]; const t0=toast; window.toast=(m,k)=>{ TO.push(m); t0(m,k); }; window.sysRapportAuto=()=>{}; window.sysAnnonces=()=>{}; document.getElementById('authScreen').style.display='none'; accessToken='T'; cfg.spreadsheetId='S';
  await Promise.all([loadFromSheets(),loadHabits(),loadHabitsLog(),loadSportData()]); await jvSync(true); await loadMetrics(); await loadGoals(); document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id)); santeJeton='H'; santeFin=Date.now()+3e6; santeNoter({relie:true}); });
H.refus={'daily-vo2-max':':reconcile','daily-respiratory-rate':true};
await p.evaluate(()=>switchPage('metrics')); for(let i=0;i<60&&!(F('sante_jours').length>5&&await p.evaluate(()=>!santeEnCours));i++)await attendre(150); await attendre(300);

// 1. La lecture
const L=j=>{ const l=F('sante_jours').find(x=>x[0]===j)||[]; return Object.fromEntries(SA.map((k,i)=>[k,l[i]||''])); }, hier=L(jour(-1)), auj=L(jour(0));
chk('l\'ouverture de la page suffit à rafraîchir, tant que l\'autorisation court',F('sante_jours').length>50,F('sante_jours').length);
chk('une ligne par jour : phases, heures, cœur, effort',hier.dodo===String(nuit(-1).m)&&hier.profond===String(nuit(-1).pr)&&hier.rem===String(nuit(-1).re)&&/^2[23]:\d\d$/.test(hier.coucher)&&hier.lever==='07:05'&&+hier.pouls>50&&+hier.vfc>30&&hier.temp==='0.1',hier);
chk('un coucher après minuit garde son heure',F('sante_jours').slice(1).every(l=>/^(?:2[23]|00):\d\d$/.test(l[3])));
chk('une journée portée sans effort vaut zéro ; une journée avec, la somme des zones',F('sante_jours').filter(l=>l[12]==='22').length>20&&F('sante_jours').filter(l=>l[12]==='0').length>20);
chk('une mesure refusée ne bloque rien',!hier.resp&&!/Pas lu/.test(await vis('.sante')),await vis('.sante')); chk('« reconcile » refusé : la liste simple prend le relais',hier.vo2==='41.3',hier.vo2);
chk('les pas d\'aujourd\'hui vont dans la journée, pas dans les Mesures',auj.pas==='2140'&&!F('metrics').some(l=>l[1]===jour(0)&&l[2]==='pas')&&F('metrics').some(l=>l[1]===jour(-1)&&l[2]==='pas'));
chk('le sommeil saisi à la main reste',F('metrics').filter(l=>l[1]===jour(-2)&&l[2]==='sommeil').map(l=>l[3]).join()==='6'); const lu=await p.evaluate(j=>santeJours().find(x=>x.date===j).dodo,jour(-2)); chk('… et passe avant la montre dans les vues',lu===360,lu);
const n0=F('sante_jours').length, m0=F('metrics').length; H.appels.length=0; await p.evaluate(()=>santeSync(true)); await attendre(300); chk('relire n\'ajoute rien, et ne demande que les derniers jours',F('sante_jours').length===n0&&F('metrics').length===m0&&H.appels.filter(a=>a[0]==='sleep').every(a=>a[2].includes(jour(-3))),H.appels.filter(a=>a[0]==='sleep'));

const n1=H.appels.length; await p.evaluate(async()=>{ santeNoter({h:0}); santeEssai=0; }); H.refus.steps=H.refus.sleep=H.refus.weight=true; await p.evaluate(()=>renderMetricsPage()); await attendre(900); chk('un refus de Google ne tourne pas en boucle',H.appels.length-n1<=4&&/Pas lu/.test(await vis('.sante')),H.appels.length-n1); delete H.refus.steps; delete H.refus.sleep; delete H.refus.weight; await p.evaluate(()=>santeSync(true)); await attendre(300);
// 2. Aujourd'hui
await photo('jour_1400'); let v=await vis('#mesBody'); chk('Aujourd\'hui s\'ouvre par défaut',await vis('#mesRanges .active')==='Aujourd\'hui'); chk('la nuit : durée, écart, heures, quatre phases',/5 h 30.*de moins que d'habitude.*Au lit à 23 h 20, debout à 7 h 05/.test(v)&&/Éveillé 24 min.*Léger.*Paradoxal 55 min.*Profond 38 min/.test(v),v.slice(0,600));
chk('les signes de la nuit sont dits en une phrase',/Pouls au repos à 66 au lieu de 57, variabilité du cœur en baisse de \d+ %, température de nuit \+0,9 °C : repos ou marche/.test(v),v.slice(0,300)); chk('les pas du jour ne sont pas jugés',/Pas ?2 140 ?journée en cours · d'habitude [67] \d{3}/.test(v)&&await p.evaluate(()=>[...document.querySelectorAll('.sj-t')].find(x=>/^Pas/.test(x.textContent)).querySelector('em').className===''));
chk('ce qui est fait ce jour-là',/Habitudes 0 sur 4/.test(v)&&/Tâches faites 1/.test(v)); chk('l\'heure du coucher part du lever habituel',/au lit vers 23 h (?:05|10|15) pour 7 h 30 de sommeil, si tu te lèves à 7 h 05/.test(v),(/Ce soir.*?habitude\./.exec(v)||[])[0]);
// 3. Hier
await p.click('#mesRanges button:nth-child(2)'); await attendre(150); await photo('hier_1400'); v=await vis('#mesBody'); chk('Hier : la journée complète, jugée',/Ta journée d'hier/.test(v)&&/Humeur ?7 ?\/10/.test(v)&&/Habitudes 1 sur 4/.test(v)&&!/journée en cours|Ce soir/.test(v),v.slice(0,400)); chk('le choix est retenu',await p.evaluate(()=>localStorage.getItem('kanban_mes_vue')==='hier'));
// 4. La semaine
await p.click('#mesRanges button:nth-child(3)'); await attendre(150); await photo('semaine_1400'); v=await vis('#mesBody'); const g=await p.evaluate(()=>({nuits:document.querySelectorAll('.sj-s .mes-panel:first-child rect').length,barres:[...document.querySelectorAll('.sj-c')].map(c=>[c.querySelector('h3').textContent,c.querySelectorAll('.sg-b').length,c.querySelectorAll('.sg-p').length,c.querySelectorAll('.cours').length]),lignes:document.querySelectorAll('.sj-tab tbody tr').length,nan:/NaN|undefined|null/.test(document.getElementById('mesBody').innerHTML)}));
chk('sept nuits du coucher au lever',g.nuits===7,g.nuits); chk('une carte par mesure, la journée en cours plus pâle',g.barres.some(x=>x[0]==='Pas'&&x[1]===7&&x[3]===1)&&g.barres.some(x=>x[0]==='Pouls au repos'&&x[2]===7),g.barres); chk('les chiffres se lisent aussi en tableau',g.lignes===g.barres.length&&!g.nan,g);
chk('la semaine se résume',/séances? et 1 tâche faites en sept jours/.test(v)&&/que la semaine d'avant|comme la semaine d'avant/.test(v),v.slice(0,300));
await p.setViewportSize({width:390,height:844}); for(const k of ['jour','semaine']){ await p.evaluate(x=>setMesVue(x),k); await attendre(150); const d=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,[...document.querySelectorAll('#mesBody .sj *')].filter(e=>!e.closest('.sj-tab')&&e.getBoundingClientRect().right>innerWidth+1).length]); chk(`téléphone, ${k} : rien ne dépasse`,d[0]<=d[1]&&!d[2],d); await photo(k+'_390'); } await p.setViewportSize({width:1400,height:950});
await p.click('#mesRanges button:nth-child(4)'); await attendre(150); chk('les périodes d\'avant sont toujours là',await p.evaluate(()=>document.querySelectorAll('.mes-card').length>0&&mesVue===''));

// 5. Le coach
let e=await p.evaluate(()=>coEtat()); chk('deux signes et de la température : la séance attend',e.repos===true&&e.leger&&/^Pouls au repos à 66/.test(e.raisons[0]),e);
e=await p.evaluate(()=>{ const x=SANTE_JOURS.trouver(td()); Object.assign(x,{temp:'0.1',dodo:'425'}); mesVals.find(v=>v.key==='sommeil'&&v.date===td()).value=7.1; return coEtat(); }); chk('sans température : une série de moins',!e.repos&&e.leger&&/une série de moins/.test(e.raisons[0]),e);
e=await p.evaluate(()=>{ Object.assign(SANTE_JOURS.trouver(td()),{pouls:'56',vfc:'52'}); return coEtat(); }); chk('tout va bien : c\'est dit, sans rien alléger',!e.leger&&/Cœur au calme/.test(e.raisons.join()),e);
e=await p.evaluate(()=>{ Object.assign(SANTE_JOURS.trouver(td()),{pouls:'63'}); return coEtat(); }); chk('un seul signe ne change rien',!e.leger&&!/Pouls/.test(e.raisons.join()),e);

// 6. La nuit lue par le serveur
C.O.jarvis_ops.push(['900',jour(0),'serveur','sante',JSON.stringify({jours:[{date:jour(0),dodo:444,pouls:58,coucher:'23:10',lever:'07:00'},{date:'pas une date',dodo:1}]}),'','']); await p.evaluate(()=>jvSync(true)); await attendre(500);
chk('une nuit lue par le serveur se range comme les autres',L(jour(0)).dodo==='444'&&L(jour(0)).pas==='2140'&&F('metrics').some(l=>l[1]===jour(0)&&l[2]==='sommeil'&&l[3]==='7.4')&&C.O.jarvis_ops.find(l=>l[0]==='900')[5]==='fait'&&!F('sante_jours').some(l=>/pas une/.test(l[0])),[L(jour(0)),C.O.jarvis_ops.find(l=>l[0]==='900')]);

// 7. Le cap
await p.evaluate(()=>switchPage('habits')); await attendre(300); chk('la page Habitudes propose un cap',/Un cap de deux semaines/.test(await vis('#habCap'))); await p.click('#habCap button'); await attendre(200); chk('les plus tenues d\'abord',/^Lire/.test(await vis('#capListe')),await vis('#capListe')); for(const i of [1,2,3])await p.click(`#capListe label:nth-child(${i})`);
chk('trois au plus',await p.evaluate(()=>document.querySelector('#capListe label:nth-child(4) input').disabled)); await photo('cap_1400'); await p.click('#capOk'); await attendre(400); const cfgCap=JSON.parse((F('jarvis_config').find(l=>l[0]==='cap')||[0,'null'])[1]);
chk('le cap est enregistré, là où le serveur le lit',cfgCap&&cfgCap.de===jour(0)&&cfgCap.ids.length===3,cfgCap); chk('il se suit jour par jour',/Cap, jour 1 sur 14/.test(await vis('#habCap')),await vis('#habCap'));
await p.evaluate(j=>jvRegler({cap:{de:j,ids:['12','13']}}),jour(-2)); await p.evaluate(()=>renderHabitsPage()); chk('aujourd\'hui ne compte pas tant qu\'il n\'est pas fini',/Lire 2 sur 2 Marcher 0 sur 2|Lire2 sur 2Marcher0 sur 2/.test(await vis('#habCap')),await vis('#habCap'));
await p.evaluate(()=>capOuvrir()); await p.keyboard.press('Escape'); await attendre(200); chk('Échap ferme le choix',await p.evaluate(()=>!document.getElementById('capModal').classList.contains('open')));
C.O.jarvis_ops.push(['901',jour(0),'telegram','cap',JSON.stringify({de:jour(0),ids:['14','999']}),'','']); await p.evaluate(()=>jvSync(true)); await attendre(400); chk('un cap choisi dans Telegram arrive dans l\'appli, sans habitude inconnue',await p.evaluate(()=>JSON.stringify(jvCfg().cap.ids)==='["14"]'),await p.evaluate(()=>jvCfg().cap));

await b.close(); bilan(R,errs);
})().catch(e=>{ console.log('❌ PLANTAGE',e.message.split('\n').slice(0,3).join(' | ')); bilan(R,[]); process.exit(1); });
