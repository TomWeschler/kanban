// ── Ce qui avance tout seul : objectifs branchés sur les données, habitudes prouvées ──
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const jour=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const an=new Date().getFullYear(), G=(id,par,titre,o={})=>[id,par,'','Autre',titre,'','0','','active',o.d||'','',o.cp||'','1','0',o.src?JSON.stringify(o.src):''];
const base=()=>({
  tasks:[['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by']],
  habits:[['id','title','frequency','reward_eur','category','active'],['11','8 000 pas','daily','0.5','Santé','TRUE'],['12','Japonais 20 min','daily','0.5','Esprit','TRUE'],['13','Anki','daily','0.5','Esprit','TRUE'],['14','Pas de sucre','daily','0.5','Santé','TRUE'],['15','Lire','daily','0.5','Esprit','TRUE']],
  habits_log:[['id','habit_id','date','reward_eur','category','niveau']],
  metric_defs:[['key','label','unit','color','target','direction','cadence','icon','active','updated_at'],['poids','Poids','kg','','70','down','weekly','⚖','TRUE',''],['pas','Pas','pas','','','up','free','👟','TRUE','']],
  metrics:[['id','date','key','value','note','updated_at'],['m2',jour(-10),'poids','84','',''],['p1',jour(-1),'pas','9100','Google Health',''],['p2',jour(-2),'pas','4000','Google Health',''],['p3',jour(-3),'pas','8000','Google Health','']],
  jp_journal:[['date','minutes','blocs','ressenti','note','updated_at'],[jour(-1),'25','','0','',''],[jour(-2),'10','','0','','']],
  jp_anki:[['date','mures','jeunes','neuves','retard','revues','reussite','mots','updated_at'],[jour(-1),'1','1','1','0','12','90','300',''],[jour(-2),'1','1','1','0','0','90','300','']],
  jp_niveau:[['id','date','langue','global','vocab','kanji','grammaire','lecture','ecoute','updated_at'],['n1',jour(-5),'ja','0.6','0.6','0.6','0.6','0.6','','']],
  sport_log:[['date','type','status']],
  goals:[['id','parent_id','horizon','category','title','description','progress','reward','status','target_date','icon','checkpoints','level','reward_eur','source'],
    G('vie','','Vivre bien'),G('ligne','vie','75 kg',{d:jour(400)}),G('a','ligne','82kg',{d:jour(60)}),G('b','a','78,5 kg',{d:jour(5)}),
    G('sp','vie','3 séances de sport / semaine'),G('ep','vie',`Économiser 12 000 € en ${an+1}`,{d:`${an+1}-12-31`}),G('n4','vie','JLTP N4'),G('n5','n4','JLPT N5'),
    G('cp','vie','Garder ses étapes',{cp:'[{"t":"un","d":true},{"t":"deux","d":false}]'}),G('enf','cp','Repeindre la cuisine'),G('main','vie','Ranger le grenier')],
  proches:[['id','nom','lien','anniversaire','cadence','dernier','idees','notes','statut','updated_at'],['pr1','Mamie','famille','','14',jour(-30),'','','','']],
  jarvis_config:[['cle','valeur','updated_at']]});
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR}), errs=[], attendre=(p,ms)=>p.waitForTimeout(ms);
const ouvrir=async(C)=>{ const ctx=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR',timezoneId:'Europe/Paris'}); await C.brancher(ctx); const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
  await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof goalBrancher==='function');
  await p.evaluate(async()=>{ window.TO=[]; const t0=toast; window.toast=(m,k)=>{ TO.push(m); t0(m,k); }; window.UNDO=null; const u0=offerUndo; window.offerUndo=(m,f,ms)=>{ UNDO=f; TO.push(m); u0(m,f,ms); };
    window.sysRapportAuto=()=>{}; accessToken='T'; cfg.spreadsheetId='S'; try{ sysAnnonce=()=>{}; }catch(e){}
    await Promise.all([loadFromSheets(),loadHabits(),loadHabitsLog()]); await jvSync(true); await tableauxCharger(JP_ONGLETS); await loadAdp(); await loadMetrics(); await loadGoals(); });
  return p; };
const C=classeur(base()), p=await ouvrir(C), F=n=>(C.O[n]||[]).slice(1).filter(l=>l[0]), g=id=>F('goals').find(l=>l[0]===id)||[];

// 1. Les habitudes que les données prouvent
await p.evaluate(()=>autoHabitudes()); await attendre(p,500);
const lg=F('habits_log').map(l=>l[1]+' '+l[2]).sort();
chk('8 000 pas : les jours atteints, pas les autres',lg.includes('11 '+jour(-1))&&lg.includes('11 '+jour(-3))&&!lg.includes('11 '+jour(-2)),lg);
chk('japonais : vingt minutes tenues, pas dix',lg.includes('12 '+jour(-1))&&!lg.includes('12 '+jour(-2)),lg);
chk('anki : le jour où il y a eu des révisions',lg.includes('13 '+jour(-1))&&!lg.includes('13 '+jour(-2)),lg);
chk('« Pas de sucre » et « Lire » ne se cochent pas',!lg.some(x=>/^1[45]/.test(x)),lg);
chk('c\'est dit, une seule fois',(await p.evaluate(()=>TO.filter(x=>/d'après tes données/.test(x)))).length===1);
await p.evaluate(j=>toggleHabit(habits.find(h=>String(h.id)==='11').id,j),jour(-1)); await attendre(p,300); await p.evaluate(()=>autoHabitudes()); await attendre(p,300);
chk('décochée à la main, elle ne revient pas',!F('habits_log').some(l=>l[1]==='11'&&l[2]===jour(-1)));
chk('repasser n\'ajoute rien',F('habits_log').length===3,F('habits_log'));

// 2. Brancher les objectifs
await p.evaluate(()=>switchPage('objectifs')); await attendre(p,700);
chk('la page le propose',/objectifs peuvent avancer tout seuls/.test(await p.textContent('#glBr')),await p.textContent('#glBr'));
await p.evaluate(()=>goalBrancher()); await attendre(p,200); const co=await p.textContent('#brCorps'), vus=await p.evaluate(()=>[...document.querySelectorAll('#brCorps [data-br]')].map(x=>x.dataset.br).sort());
chk('ce qui peut l\'être est proposé',vus.join()==='a,b,ep,ligne,n4,n5,sp,vie',vus);
chk('le reste est montré, à la main',/Restent à ta main/.test(co)&&/Ranger le grenier/.test(co)&&/Garder ses étapes/.test(co));
const da=await p.evaluate(()=>goalDatesPoids()); chk('un palier intenable est redaté, après le précédent, les autres gardent leur date',Object.keys(da).join()==='b'&&da.b>jour(60)&&da.b<jour(400),da);
if(process.env.CAPTURE)for(const [n,w] of [['pc',1400],['tel',390]]){ await p.setViewportSize({width:w,height:900}); await attendre(p,200); await p.screenshot({path:`${process.env.CAPTURE}brancher_${n}.png`}); } await p.setViewportSize({width:1400,height:950});
await p.uncheck('#brCorps [data-br="vie"]'); await p.click('#brOk'); await attendre(p,700);
chk('la source est écrite',/"t":"mesure"/.test(g('a')[14])&&/"n":3/.test(g('sp')[14])&&new RegExp(`"an":${an+1},"a":12000`).test(g('ep')[14])&&/"N4"/.test(g('n4')[14])&&/"N5"/.test(g('n5')[14]),F('goals').map(l=>l[14]));
chk('la décochée reste à la main',!g('vie')[14]); chk('la date corrigée est écrite',g('b')[9]===da.b&&g('a')[9]===jour(60));
chk('le japonais avance d\'après le test',g('n5')[6]==='60'&&g('n4')[6]==='30',[g('n5')[6],g('n4')[6]]);
chk('la carte dit d\'où vient le chiffre',/Commence le 1er janvier/.test(await p.textContent('#glTree'))&&/Test de japonais/.test(await p.textContent('#glTree')));
await p.evaluate(()=>UNDO()); await attendre(p,400); chk('et tout s\'annule',!g('a')[14]&&g('b')[9]===jour(5),[g('a'),g('b')]);

// 3. Les calculs
const lu=(src,o={})=>p.evaluate(([s,o])=>{ if(o.logs){ sportLogs=o.logs; sportLoaded=true; } return goalSourceLue({id:'z',source:JSON.stringify(s)}); },[src,o]);
let v=await lu({t:'seances',n:3},{logs:[1,3,5,8,10,12].map(n=>({date:jour(-n),status:'done'})).concat([{date:jour(-2),status:'skipped'},{date:jour(-40),status:'done'}])});
chk('séances : six en quatre semaines, soit 1,5 sur 3',v&&v.pct===50&&/1,5 séance par semaine/.test(v.txt),v);
await p.evaluate(()=>{ window.parseComptes=a=>[{name:'Livret',initial:1000,current:4000},{name:'Compte',initial:500,current:500},{name:'Winamax',initial:0,current:900}]; finComptes=[['x']]; });
v=await lu({t:'epargne',an,a:12000}); chk('épargne : le gain de l\'année, sans les comptes exclus',v&&v.pct===25&&/3000/.test(v.txt.replace(/\s/g,'')),v);
v=await p.evaluate(()=>{ goals=[{id:'x',parent_id:'y',title:'',progress:50,status:'active',source:'{"t":"enfants"}'},{id:'y',parent_id:'x',title:'',progress:0,status:'active',source:'{"t":"enfants"}'}]; return [goalProgress(goals[0]),goalProgress(goals[1])]; });
chk('deux objectifs parents l\'un de l\'autre ne bouclent pas',v.every(x=>x>=0&&x<=100),v);

// Deux erreurs de date corrigées au passage : le relevé Google Health repart du dernier passage, le coach recule de plusieurs jours.
chk('reculer deux fois dans le coach recule de deux jours',await p.evaluate(()=>{ const r=renderSportPage; window.renderSportPage=()=>{}; coDate=''; coChanger(-1); coChanger(-1); const d=coDate; coDate=''; window.renderSportPage=r; return d; })===jour(-2));

// Une séance suivie dans Telegram arrive entière : charges, gêne, puis le ressenti sans rien effacer.
v=await p.evaluate(async j=>{ sportLogs=[]; sportPlans=[]; sportLoaded=true; const ex=[{ex:'Presse horizontale 3×10',status:'done',weight:'82.5'},{ex:'Leg curl machine 3×12',status:'partial',weight:'30',gene:true}];
  await JV_OPS.seance({id:'1'},{date:j,statut:'partial',ex}); await JV_OPS.seance({id:'2'},{date:j,statut:'partial',ressenti:4}); const re=await JV_OPS.seance({id:'3'},{date:j,statut:'partial',ressenti:4}); return [sportLogFor(j),re]; },jour(0));
chk('la séance du bot est notée avec ses charges et son ressenti',v[0]&&/82\.5/.test(v[0].exercises)&&/"gene":true/.test(v[0].exercises)&&v[0].feeling===4&&v[0].status==='partial'&&v[1]==='',v);

// 4. La leçon de culture se coche seule ; les habitudes en pause s'enlèvent d'un coup, et reviennent si on annule
const B=base(); B.habits.push(['16','Leçon de culture 5 min','daily','0.5','Esprit','TRUE'],['17','Étirements','daily','0.1','Santé','FALSE'],['18','Aquarium','weekly:0','1','Autre','FALSE']); B.goals.push(G('cu','vie','Être cultivé'),G('er','cu','Érudit')); B.habits_log.push(['901','18',jour(-1),'1','Autre',''],['902','14',jour(-1),'0.5','Santé','']);
const D=classeur(B), q=await ouvrir(D), H=n=>(D.O[n]||[]).slice(1).filter(l=>l[0]), le=o=>({id:'r1',date:jour(0),genre:'culture',source:'c1',titre:'Le cycle de l\'eau',question:'?',reponse:'!',palier:'0',...o}), poser=async o=>{ await q.evaluate(x=>{ tnPoser([['revisions',x]]); },le(o)); await attendre(q,500); }, faite=()=>H('habits_log').some(l=>l[1]==='16'&&l[2]===jour(0));
const trois=(o,s='c1')=>q.evaluate(l=>{ tnPoser(l.map(x=>['revisions',x])); },[1,2,3].map(i=>le({id:s+i,source:s,...o}))).then(()=>attendre(q,500));
await poser({id:'r0',source:'c0',statut:'passe'}); await trois({statut:'ouverte',prochaine:jour(0)}); chk('une leçon laissée de côté, ou ouverte sans répondre, ne coche rien',!faite(),H('habits_log'));
await trois({statut:'ouverte',palier:'1',prochaine:jour(3)}); chk('ses trois questions répondues cochent l\'habitude',faite(),H('habits_log'));
v=await q.evaluate(j=>[{date:j[0],prochaine:j[0],palier:'0'},{date:j[0],prochaine:j[1],palier:'0'},{date:j[2],prochaine:j[3],palier:'2'},{date:j[2],prochaine:j[4],palier:'6',statut:'su'}].map(cuLe),[jour(0),jour(1),jour(-9),jour(7),jour(90)]); chk('le jour de la réponse se lit dans la date de retour',v.join()===['',jour(0),jour(0),jour(0)].join(),v);

// L'objectif suit ce qui est retenu, pas ce qui est ouvert
v=await q.evaluate(j=>{ const l=(s,p,d)=>[1,2,3].map(i=>({genre:'culture',source:s,date:d,palier:p,prochaine:j,statut:p==='6'?'su':'ouverte'})), R=[...l('a','6',j),...l('b','3',j),...l('c','0',j),{genre:'culture',source:'d',date:j,palier:'0',statut:'passe'},{genre:'livre',source:'e',date:j,palier:'6'}]; return [cuBilan(R,10,j),cuBilan([],100,j),cuTexte(cuBilan([],100,j),100)]; },jour(0));
chk('une leçon sue vaut un, à moitié sue un demi, oubliée zéro',v[0].vues===3&&v[0].sues===1&&v[0].pct===15&&v[0].fin===jour(3)&&v[1].pct===0&&!v[1].fin&&/^0 leçon vue sur 100, aucune/.test(v[2]),v);
await q.evaluate(()=>switchPage('culture')); await attendre(q,500); chk('la page Culture propose de relier l\'objectif',/faire avancer « Érudit »/.test(await q.textContent('#cuBut')),await q.textContent('#cuBut'));
await q.click('#cuBut button'); await attendre(q,700); const but=id=>H('goals').find(l=>l[0]===id)||[]; v=await q.textContent('#cuBut');
chk('relié, il s\'affiche avec son avancée ; son parent suit aussi',/"t":"culture","n":100/.test(but('er')[14])&&/enfants/.test(but('cu')[14])&&!but('vie')[14]&&/Érudit/.test(v)&&/1 leçon vue sur 100/.test(v),[but('er'),but('cu'),v]);
if(process.env.CAPTURE)for(const [n,w] of [['pc',1400],['tel',390]]){ await q.setViewportSize({width:w,height:900}); await attendre(q,300); await q.screenshot({path:`${process.env.CAPTURE}culture_${n}.png`}); } await q.setViewportSize({width:1400,height:950});
await q.evaluate(()=>{ REVISIONS.lignes.forEach(x=>{ if(x.source==='c1')x.palier='6'; }); }); await trois({statut:'su',palier:'6',prochaine:jour(90)}); await attendre(q,300); chk('une leçon sue pour de bon fait un pour cent, écrit au classeur',but('er')[6]==='1',but('er'));
v=await q.evaluate(j=>{ REVISIONS.lignes=[{id:'z',genre:'culture',source:'z',date:j[0],titre:'t',question:'?',reponse:'!',palier:'1',prochaine:j[1],statut:'ouverte'}]; const r=[]; cuQ={l:['z'],i:0,ok:0}; cuJuger(true); r.push(REVISIONS.trouver('z').palier); cuQ={l:['z'],i:0,ok:0}; cuJuger(false); r.push(REVISIONS.trouver('z').palier); cuQ=null; renderCulture(); return r; },[jour(-1),jour(2)]); await attendre(q,400); chk('refaire une leçon avant l\'heure ne la fait pas monter, la rater la fait redescendre',v.join()==='1,0',v);
await q.evaluate(()=>switchPage('habits')); await attendre(q,400); chk('le bouton ne se montre que sur « Toute »',!await q.$('.hg-vider')); await q.evaluate(()=>setHabDayFilter('all')); await attendre(q,200); chk('il dit combien',/Supprimer les 2 en pause/.test(await q.textContent('#habGrid')));
if(process.env.CAPTURE)for(const [n,w] of [['pc',1400],['tel',390]]){ await q.setViewportSize({width:w,height:900}); await attendre(q,200); await q.locator('.hg-vider').scrollIntoViewIfNeeded(); await q.screenshot({path:`${process.env.CAPTURE}pauses_${n}.png`}); } await q.setViewportSize({width:1400,height:950});
await q.click('.hg-vider button'); await attendre(q,200); v=await q.evaluate(()=>[...document.querySelectorAll('.toast.act')].map(x=>x.textContent).pop()); chk('il demande avant, coches comprises',/les 2 habitudes en pause et 1 coche \?/.test(v)&&H('habits').length===8,v);
await q.evaluate(()=>[...document.querySelectorAll('.toast.act button')].filter(b=>/Supprimer/.test(b.textContent)).pop().click()); await attendre(q,700);
chk('les pauses partent avec leurs coches, le reste ne bouge pas',H('habits').map(l=>l[0]).join()==='11,12,13,14,15,16'&&!H('habits_log').some(l=>l[1]==='18')&&H('habits_log').some(l=>l[0]==='902')&&faite(),[H('habits').map(l=>l[0]),H('habits_log')]);
v=await q.evaluate(()=>CORBEILLE.lignes.map(x=>x.titre).sort().join()); chk('elles attendent dans la corbeille',v==='Aquarium,Étirements'&&H('corbeille').length===2,[v,H('corbeille').length]); chk('plus de pause, plus de bouton',!await q.$('.hg-vider'));
await q.evaluate(()=>UNDO()); await attendre(q,700); chk('annuler rend tout, et vide la corbeille',H('habits').length===8&&H('habits_log').some(l=>l[0]==='901')&&await q.evaluate(()=>CORBEILLE.lignes.length)===0,[H('habits').length,H('habits_log')]);

// Le dimanche, « c'est fait » pour un proche remet son compteur à aujourd'hui, une fois.
v=await p.evaluate(async j=>[await JV_OPS.proche({id:'4'},{id:'pr1',date:j}),await JV_OPS.proche({id:'5'},{id:'pr1',date:j}),await JV_OPS.proche({id:'6'},{id:'inconnu',date:j})],jour(0));
chk('des nouvelles prises d\'un proche se notent dans sa fiche',v.join()==='nouvelles prises,,'&&F('proches')[0][5]===jour(0)&&F('proches')[0][1]==='Mamie',[v,F('proches')]);

// Un objectif tranché dans Telegram
await p.evaluate(()=>loadGoals()); v=await p.evaluate(async j=>[await JV_OPS.objectif({id:'7'},{id:'main',date:j}),await JV_OPS.objectif({id:'8'},{id:'main',date:j}),await JV_OPS.objectif({id:'9'},{id:'main',statut:'effacer'}),await JV_OPS.objectif({id:'9'},{id:'inconnu',statut:'done'}),await JV_OPS.objectif({id:'9'},{id:'enf',statut:'done'})],jour(90));
chk('un objectif repoussé ou atteint depuis Telegram s\'écrit, une fois',v.join()==='objectif repoussé,,,,objectif atteint'&&g('main')[9]===jour(90)&&g('main')[8]==='active'&&g('enf')[8]==='done'&&g('enf')[6]==='100'&&g('enf')[4]==='Repeindre la cuisine',[v,g('main'),g('enf')]);

// 4. Le formulaire garde les nouvelles sources
await p.evaluate(()=>loadGoals()); for(const [t,rempli,att] of [['seances',async()=>p.fill('#gfSrcN','2'),/"t":"seances","n":2/],['epargne',async()=>{ await p.fill('#gfSrcAn',String(an)); await p.fill('#gfSrcA','5000'); },/"t":"epargne".*"a":5000/],['jlpt',async()=>p.selectOption('#gfSrcK','N3'),/"t":"jlpt","k":"N3"/],['enfants',async()=>{},/"t":"enfants"/]]){
  await p.evaluate(()=>openGoalModal('main')); await attendre(p,120); await p.selectOption('#gfSrc',t); await rempli(); await p.evaluate(()=>saveGoal()); await attendre(p,400); chk('formulaire : '+t,att.test(g('main')[14]),g('main')[14]); }
await b.close(); bilan(R,errs);
})();
