// ── L'assistant dans l'appli : questions, propositions, fiche, revue de semaine ──
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const jour=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const T=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by','quand','ou'];
const D=['id','date','source','type','texte','etat','reponse','actions','updated_at'];
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR',timezoneId:'Europe/Paris'});
const maintenant=new Date(), le=`${jour(0)} ${String(maintenant.getHours()).padStart(2,'0')}:${String(maintenant.getMinutes()).padStart(2,'0')}`;
const C=classeur({
  tasks:[T,['1','Impôts','x','5',jour(-3),jour(-9),'','','Perso','','','0','','',''],['2','Vélo','x','3',jour(0),jour(-9),'','','Perso','','','0','','','']],
  notes:[['id','title','content','tags','parent_id','icon','pinned','status','created_at','updated_at','gx','gy']],
  jarvis_config:[['cle','valeur','updated_at'],['fiche','"- Mercredi soir pris"','']], jarvis_ops:[['id','date','source','type','donnees','etat','updated_at']], jarvis_demandes:[D],
  jarvis_etat:[['cle','valeur','updated_at'],['battement',JSON.stringify({le,version:'1',telegram:true,assistant:false,mode:'releve'}),'']]});
await C.brancher(ctx);
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>typeof renderJarvis==='function');
const attendre=ms=>p.waitForTimeout(ms), F=n=>C.O[n]||[], L=(n,id)=>F(n).find(l=>l[0]===String(id))||[];
await p.evaluate(async()=>{
  window.TO=[]; const t0=toast; window.toast=(m,k)=>{ TO.push(m); t0(m,k); }; window.UNDO=null; const u0=offerUndo; window.offerUndo=(m,f,ms)=>{ UNDO=f; TO.push(m); u0(m,f,ms); };
  window.sysRapportAuto=()=>{}; accessToken='T'; cfg.spreadsheetId='S'; try{ sysAnnonce=()=>{}; }catch(e){}
  await loadFromSheets(); await loadNotes(); await jvSync(true); switchPage('jarvis'); });
await attendre(400);
chk('pas branché : la page le dit et renvoie au guide',/pas encore branché/.test(await p.textContent('#jvPage'))&&!(await p.$('.jv-id')));
await p.fill('#jvQ','Que faire ?'); await p.press('#jvQ','Enter'); await attendre(200); chk('et rien ne part',F('jarvis_demandes').length===1&&(await p.inputValue('#jvQ'))==='Que faire ?');

// Branché
L('jarvis_etat','battement')[1]=JSON.stringify({le,version:'1',telegram:true,assistant:true,mode:'releve'});
await p.evaluate(()=>jvSync()); await attendre(200); chk('branché : des idées de questions apparaissent',!!(await p.$('.jv-id')));
await p.press('#jvQ','Enter'); await attendre(400); let d=F('jarvis_demandes')[1]||[];
chk('la question part pour le serveur',d[2]==='app'&&d[3]==='question'&&d[4]==='Que faire ?'&&d[5]==='nouvelle'&&(await p.inputValue('#jvQ'))==='',d);
await p.evaluate(()=>switchPage('today')); await attendre(150);
d[5]='a_valider'; d[6]='Commence par **Impôts**. ![x](https://exemple.fr/a.png) <img src=x onerror=alert(1)>'; d[7]=JSON.stringify([{type:'reporter',d:{id:'2',due:jour(2)}},{type:'tache',d:{titre:'Appeler la banque',due:jour(1),imp:4,proj:'',rec:'',quand:'18:00',ou:''}},{type:'note',d:{texte:'Voir le notaire'}},{type:'fiche',d:{texte:'Préfère le matin'}},{type:'inconnu',d:{}}]);
await p.evaluate(()=>jvSync()); await attendre(200); chk('la réponse se signale, où que tu sois',await p.evaluate(()=>TO.includes('Jarvis a répondu')));
await p.evaluate(()=>switchPage('jarvis')); await attendre(300); let h=await p.innerHTML('#jvPage'), x=await p.textContent('.jv-x');
chk('elle est mise en forme, sans image ni code',/<strong>Impôts<\/strong>/.test(h)&&!/<img/.test(h),h.slice(0,300));
chk('les propositions se lisent en clair, l\'inconnue est écartée',/« Vélo » au/.test(x)&&/Appeler la banque/.test(x)&&/18h/.test(x)&&(await p.$$('.jv-xa input')).length===4,x);
chk('rien n\'est encore fait',L('tasks',2)[4]===jour(0)&&F('tasks').length===3);
await p.click('.jv-xa label:nth-child(3) input'); await p.evaluate(()=>renderJarvis()); chk('une case décochée le reste',await p.evaluate(()=>[...document.querySelectorAll('.jv-xa input')].map(i=>i.checked).join())==='true,true,false,true');
await p.click('.jv-xa .btn-nav'); await attendre(1200);
chk('valider applique ce qui est coché',L('tasks',2)[4]===jour(2)&&F('tasks').some(r=>r[1]==='Appeler la banque'&&r[8]==='Perso'&&r[13]==='18:00')&&!F('notes').some(r=>/notaire/.test(r[2])),F('tasks'));
chk('la fiche s\'enrichit',/Mercredi soir pris\\n- Préfère le matin/.test(L('jarvis_config','fiche')[1]),L('jarvis_config','fiche')); chk('l\'échange est marqué validé',L('jarvis_demandes',d[0])[5]==='validee');
await p.evaluate(()=>UNDO()); await attendre(900); chk('annuler remet tout',L('tasks',2)[4]===jour(0)&&!F('tasks').some(r=>r[1]==='Appeler la banque')&&!/matin/.test(L('jarvis_config','fiche')[1])&&L('jarvis_demandes',d[0])[5]==='a_valider',[F('tasks'),L('jarvis_config','fiche')]);
L('jarvis_demandes',d[0])[5]='validee'; await p.evaluate(id=>jvTrancher(id,true),d[0]); await attendre(400); chk('tranché depuis Telegram : l\'appli ne refait rien',!F('tasks').some(r=>r[1]==='Appeler la banque')&&await p.evaluate(()=>TO.includes('Déjà traité')));

// La fiche, la phrase, la palette
await p.fill('#jvFiche','- Mercredi soir pris\n- Pas de réunion le lundi'); await p.evaluate(()=>renderJarvis()); chk('la saisie de la fiche survit',/lundi/.test(await p.inputValue('#jvFiche')));
await p.evaluate(()=>jvFicheGarder()); await attendre(300); chk('la fiche s\'enregistre',/lundi/.test(L('jarvis_config','fiche')[1]));
await p.evaluate(()=>capturer('qu\'est-ce qui traîne depuis longtemps ?')); await attendre(400); chk('une question écrite dans la capture part à Jarvis, pas dans les tâches',F('jarvis_demandes').some(r=>/traîne/.test(r[4])&&r[5]==='nouvelle')&&!F('tasks').some(r=>/traîne/.test(r[1])));

// La revue de semaine
F('jarvis_demandes').push(['9000000000001',jour(0),'auto','revue','Prépare la revue','repondue','### Ce qui a avancé\n- Trois séances','','']);
await p.evaluate(()=>jvSync()); await attendre(900); const titre=await p.evaluate(()=>weeklyTitle()); let n=F('notes').find(r=>r[1]===titre)||[];
chk('la revue se range dans la note de la semaine, à la suite',/Le brouillon de Jarvis/.test(n[2]||'')&&/Trois séances/.test(n[2])&&/Ce que l'outil sait/.test(n[2]),(n[2]||'').slice(-200));
await p.evaluate(()=>jvSync()); await attendre(500); n=F('notes').find(r=>r[1]===titre)||[]; chk('une seule fois',(n[2].match(/Le brouillon de Jarvis/g)||[]).length===1);

// Les réglages
await p.evaluate(()=>openJarvis()); await attendre(300); chk('les réglages montrent l\'assistant',/branché sur ton abonnement/.test(await p.textContent('#jvEtat'))&&await p.isChecked('#jvP_revue'),await p.textContent('#jvModal'));
await p.uncheck('#jvP_revue'); await p.fill('#jvMax','8'); await p.evaluate(()=>saveJarvis()); await attendre(400); chk('ils s\'enregistrent',L('jarvis_config','demandesJour')[1]==='8'&&/"revue":false/.test(L('jarvis_config','preparer')[1]),F('jarvis_config'));
for(const [nom,w] of [['pc',1400],['tel',390]]){ await p.setViewportSize({width:w,height:900}); await p.evaluate(()=>{ document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id)); L0=JV_DEM.lignes.find(x=>x.etat==='validee'); if(L0)L0.etat='a_valider'; renderJarvis(); }); await attendre(250); chk(`la page tient (${nom})`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)); if(process.env.CAPTURE)await p.screenshot({path:`${process.env.CAPTURE}jarvis_${nom}.png`}); }
await b.close(); bilan(R,errs);
})();
