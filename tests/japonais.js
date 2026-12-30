// ── Le professeur de japonais : test, plan, leçon, erreurs, Anki, conversation ──
// La voix et Anki sont imités ; Google aussi (classeur.js).
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const jour=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const D=['id','date','source','type','texte','etat','reponse','actions','updated_at'];
const LECON={titre:'〜ている',niveau:'N5',explication:'L\'**action en cours**.',exemples:[{ja:'本を読んでいます。',kana:'ほんをよんでいます。',fr:'Je suis en train de lire.'}],
  exercices:[{type:'qcm',q:'今、何を＿いますか。',choix:['して','した','する','し'],bon:'して',point:'ている',pourquoi:'Forme en て'},{type:'trou',q:'ごはんを食べ＿います。',bon:'て',accepte:['テ'],point:'ている'},{type:'ordre',q:'Je regarde la télé.',mots:['見て','テレビを','います'],bon:'テレビを見ています',point:'ている'},
    {type:'ecoute',ja:'母は料理をしています。',q:'Que fait la mère ?',choix:['La cuisine','Le ménage'],bon:'La cuisine'},{type:'qcm',q:'Sans bonne réponse',choix:['a','b'],bon:'c'},{type:'ordre',q:'Incohérent',mots:['a','b'],bon:'xyz'}],phrase:'Dis ce que tu fais en ce moment.',cartes:[{recto:'読んでいる',verso:'よんでいる — être en train de lire',note:'ている'}]};
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR',timezoneId:'Europe/Paris'});
await ctx.addInitScript(()=>{ window.DIT=[]; const v=[{lang:'ja-JP',name:'ja'},{lang:'fr-FR',name:'fr'}]; const s={getVoices:()=>v,cancel(){},speak(u){ DIT.push([u.lang,u.text]); setTimeout(()=>u.onend&&u.onend(),5); }};
  Object.defineProperty(window,'speechSynthesis',{value:s,configurable:true}); window.SpeechSynthesisUtterance=function(t){ this.text=t; }; window.confirm=()=>true; window.open=u=>{ window.OUVERT=u; }; });
const plan=[['id','ordre','debut','fin','titre','resume','blocs','cartes','note','updated_at'],['ph1','1','2026-09-01','2027-07-04','Phase ancienne','x','kana,anki_v,anki_g,gram,ecoute','12','','']];
const maintenant=new Date(), le=`${jour(0)} ${String(maintenant.getHours()).padStart(2,'0')}:${String(maintenant.getMinutes()).padStart(2,'0')}`;
const C=classeur({tasks:[['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by','quand','ou']],
  jp_plan:plan,jp_journal:[['date','minutes','blocs','ressenti','note','updated_at']],jp_mesures:[['id','date','cle','valeur','note','updated_at']],jp_check:[['id','date','phase','decision','grammaire','vocab','ecoute','lecture','note','updated_at']],
  jarvis_config:[['cle','valeur','updated_at']],jarvis_ops:[['id','date','source','type','donnees','etat','updated_at']],jarvis_demandes:[D],jarvis_etat:[['cle','valeur','updated_at'],['battement',JSON.stringify({le,assistant:true}),'']]});
await C.brancher(ctx);
// Anki imité
const A={permis:false,notes:[],modeles:['Basic'],appels:[]}; const quatre=new Date(jour(0)+'T09:00').getTime();
await ctx.route('http://127.0.0.1:8765/**',async r=>{ const q=JSON.parse(r.request().postData()||'{}'); A.appels.push(q); const p=q.params||{}; let res=null, err=null;
  if(q.action!=='requestPermission'&&!A.permis)return r.fulfill({status:403,headers:{'Access-Control-Allow-Origin':'http://localhost'},body:''});
  if(q.action==='requestPermission'){ A.permis=true; res={permission:'granted',requireApikey:false,version:6}; } if(q.action==='deckNames')res=['Anglais','Kaishi 1.5k','Kaishi 1.5k::Audio','RTK'];
  if(q.action==='findCards'){ A.q=p.query; res=Array(/ivl>=21/.test(p.query)?(/RTK/.test(p.query)?90:40):/is:new prop|-is:new/.test(p.query)?25:/is:due/.test(p.query)?7:100).fill(1); }
  if(q.action==='cardReviews')res=p.deck==='Kaishi 1.5k'?Array.from({length:10},(_,i)=>[quatre+i,1,0,i?3:1,30,20,2500,4000,1]):[];
  if(q.action==='modelNames')res=A.modeles; if(q.action==='createModel'){ A.modeles.push(p.modelName); res={}; } if(q.action==='addNote'){ if(A.notes.some(n=>n.fields.Recto===p.note.fields.Recto))err='cannot create note because it is a duplicate'; else { A.notes.push(p.note); res=1; } }
  r.fulfill({status:200,headers:{'Access-Control-Allow-Origin':'*'},contentType:'application/json',body:JSON.stringify({result:res,error:err})}); });
const p=await ctx.newPage(); const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof jpTest==='function');
const attendre=ms=>p.waitForTimeout(ms), F=n=>C.O[n]||[], L=(n,id)=>F(n).find(l=>l[0]===String(id))||[], vis=async s=>(await p.textContent(s)).replace(/\s+/g,' ');

// 0. La banque
const bq=await p.evaluate(()=>{ const mal=[]; let n=0; for(const niv of ['N5','N4','N3'])for(const c of ['vocab','grammaire','lecture','ecoute'])exBanque(c,niv).forEach(x=>{ n++; if(!exPropre(x)||new Set(x.choix).size!==4||(c==='grammaire'&&!x.q.includes('＿')))mal.push(x.ref); }); return {n,mal}; });
chk('la banque : chaque question a quatre choix distincts et une bonne réponse',bq.n===99&&!bq.mal.length,bq);

await p.evaluate(async()=>{ window.TO=[]; const t0=toast; window.toast=(m,k)=>{ TO.push(m); t0(m,k); }; window.UNDO=null; const u0=offerUndo; window.offerUndo=(m,f,ms)=>{ UNDO=f; TO.push(m); u0(m,f,ms); };
  window.sysRapportAuto=()=>{}; accessToken='T'; cfg.spreadsheetId='S'; try{ sysAnnonce=()=>{}; }catch(e){} await Promise.all([loadFromSheets(),loadAdp()]); await jvSync(true); await tableauxCharger(JP_ONGLETS); switchPage('jp'); }); await attendre(500);

// 1. Le retour au menu, le plan
chk('日本語 est de retour dans le menu',/日本語/.test(await vis('#subTabs'))); let t=await vis('#jpSeance');
let P=F('jp_plan').slice(1).filter(x=>x[0]); chk('l\'ancien plan s\'est refait seul à l\'ouverture, et la page ouvre sur la leçon 1',P.length===6&&/Leçon 1/.test(t)&&!/s'arrête avant/.test(t),[P.length,t]);
await p.evaluate(()=>UNDO()); await attendre(500); chk('il s\'annule, ne se refait pas de force, et reste proposé',F('jp_plan').slice(1).filter(x=>x[0]).length===1&&/ancienne/.test(F('jp_plan')[1][4])&&/s'arrête avant l'examen/.test(await vis('#jpSeance')));
await p.evaluate(()=>jpRecalculer()); await attendre(600); P=F('jp_plan').slice(1).filter(x=>x[0]);
chk('le plan recalculé part d\'aujourd\'hui et finit à l\'examen',P[0][2]===jour(0)&&P[P.length-1][3]==='2028-07-02'&&/N5/.test(P[0][4]),P.map(x=>x.slice(2,5)));
chk('...sans trou ni chevauchement',P.every((x,i)=>!i||x[2]===new Date(Date.parse(P[i-1][3]+'T12:00Z')+864e5).toISOString().slice(0,10)),P.map(x=>x.slice(2,4)));
chk('le plan part des bases, et dit où l\'on doit en être',/60 étapes/.test(P[0][5])&&/environ \d+ mots/.test(P[0][8])&&P[0][6].includes('lecon')&&!P[0][6].includes('anki_g'),P[0]);
await p.evaluate(()=>{ goals=[{id:'g5',title:'JLPT N5',status:'active',target_date:''},{id:'g4',title:'JLTP N4',status:'active',target_date:''},{id:'g3',title:'JLPT N3',status:'active',target_date:''},{id:'g2',title:'JLPT N2',status:'active',target_date:''}]; openJpPlan(); }); t=await vis('#adpFields');
chk('le plan se lit : phases, jalons, heures',/Phase 1/.test(t)&&/5 décembre 2027/.test(t)&&/2 juillet 2028/.test(t)&&/h le soir/.test(t)&&/Dater mes 3 objectifs/.test(t),t.slice(0,300)); await p.evaluate(()=>jpDaterObjectifs()); await attendre(400);
chk('les objectifs JLPT prennent les dates du plan, N2 reste libre',await p.evaluate(()=>goals.map(g=>g.target_date).join())===[P[0][3],'2027-12-05','2028-07-02',''].join(),await p.evaluate(()=>goals.map(g=>g.target_date))); await p.evaluate(()=>closeAdpModal());
chk('les étapes finies sortent du plan',await p.evaluate(()=>jpPlanCalculer('2027-06-01',{N5:0,N4:0,N3:66}).map(x=>x.titre).join()==='Phase 1 — Construire N3,Phase 2 — Consolider N3,Phase 3 — Annales et point faible,Phase 4 — Rodage'));
chk('un départ tardif garde un plan qui tient jusqu\'à l\'examen',await p.evaluate(()=>['2027-12-20','2028-02-20','2028-04-01','2028-06-10'].every(d=>{ const P=jpPlanCalculer(d,{N5:30,N4:60,N3:66}); return P[0].debut===d&&P[P.length-1].fin===JP_EXAMEN&&P.every((x,i)=>x.debut<=x.fin&&(!i||x.debut===jvPlus(P[i-1].fin,1))); })));

// 2. Le test de niveau : bon partout en N5, faux ensuite
await p.evaluate(()=>jpTest()); await attendre(150); let n=0;
while(n<60&&await p.evaluate(()=>ex&&ex.etat==='question')){ n++; await p.evaluate(()=>{ const x=ex.items[ex.i]; exRepondre(x.niv==='N5'?x.bon:x.choix.find(c=>c!==x.bon)); }); }
await attendre(700); const nv=F('jp_niveau')[1]||[];
chk('le test monte tant que ça tient, puis s\'arrête',n===32,n); chk('le niveau est enregistré par compétence',nv[3]==='1.00'&&nv[4]==='1.00'&&nv[7]==='1.00',nv);
t=await vis('#exCorps'); chk('le résultat se lit',/N5 acquis, N4 en cours/.test(t)&&/16 bonnes réponses sur 32/.test(t),t.slice(0,250));
chk('les erreurs vont au carnet, avec la bonne réponse et la règle',F('jp_erreurs').length===17&&F('jp_erreurs').slice(1).every(x=>x[6]&&x[10]===jour(1)),F('jp_erreurs').length);
chk('l\'écoute est dite à voix haute, en japonais',await p.evaluate(()=>DIT.some(d=>d[0]==='ja-JP'))); await p.evaluate(()=>exFermer());

// 2 bis. Écrire sans clavier japonais
const J=await p.evaluate(()=>{ const P={'watashi wa gakusei desu.':'私は学生です。','nihongo o benkyoushite imasu':'日本語を勉強しています','TEREBI wo mimasu':'テレビを見ます','koohii to pan':'コーヒーとパン','kaisha ni ikanakereba narimasen':'会社に行かなければなりません','7 ji ni okimasu':'7時に起きます',"kin'you":'金曜','私は gakusei です':'私は学生です','日本語':'日本語','kyou wa ii tenki desu ne':'今日はいい天気ですね','JLPT':'JLPT'}; return Object.entries(P).map(([a,b])=>[a,jpRendu(a),b]).filter(x=>x[1]!==x[2]); });
chk('les lettres latines deviennent du japonais',!J.length,J);
chk('kanji ou kana, hiragana ou katakana : même réponse',await p.evaluate(()=>[['食べて','たべて'],['学校へ行きます','がっこうへいきます'],['コーヒー','こおひい'],['家','うち'],['友だち','友達']].every(([a,b])=>jpMemeSon(a,b)&&jpMemeSon(b,a))&&![['行きました','いきます'],['は','わ'],['先生','学生']].some(([a,b])=>jpMemeSon(a,b))));
// 2 ter. Le cours : le contenu se charge à la demande, tout se lit et se joue
chk('le professeur ne se charge qu\'à la première leçon',await p.evaluate(()=>typeof JPC==='undefined'));
const K=await p.evaluate(async()=>{ await jpProf(); const mal=[], P=jpProg(), kj=/[\u4e00-\u9fff]/; await jpcNiveaux(P.E.map(e=>e.id)); const n={};
  P.E.forEach(e=>{ n[e.niv]=(n[e.niv]||0)+1; const o=JPC.L.get(e.id); if(!o)return mal.push('absent '+e.id); if(e.bilan?o.r.length<4||o.c.length<3:o.e.length<6||o.d.length<3||o.c.length<4||!o.x.length||!o.m.length)mal.push('court '+e.id);
    [...o.e,...o.d,...o.r].forEach(p=>{ if(kj.test(jpKanaDe(jpcNet(p.src))))mal.push('lecture '+p.src); if(!p.fr)mal.push('français '+p.src); }); o.m.forEach(m=>{ const x=JPC.mots.get(m); if(!x||!x.sens||kj.test(x.lu))mal.push('mot '+m); });
    o.c.forEach(c=>{ if(new Set(c.choix).size!==4||!c.pourquoi)mal.push('question '+c.q); }); if(e.bilan)return;
    const F=jpcFaire(o); Object.entries(F).forEach(([k,l])=>{ if(!l.length&&k!=='mot')mal.push(k+' vide '+e.id); l.forEach(q=>{ if(!exPropre(q))mal.push(k+' '+q.q); if(/trou|dictee/.test(q.type)&&!jpMemeRep(q.bon,jpKanaDe(q.bon)))mal.push('kana '+q.bon); if(/trou|dictee/.test(q.type)&&!jpMemeRep(q.bon,jpNu(q.bon)))mal.push('kanji '+q.bon); }); });
    for(let i=0;i<3;i++){ const x=jpcExos(o); if(x.length<9||x.length>13)mal.push(`${x.length} exercices ${e.id}`); if(jpcRevue(o,null).length!==2||jpcRevue(o,{stabilite:'20'}).length!==2)mal.push('révision '+e.id); } });
  [...JPC.L.keys()].forEach(id=>{ if(!P.par.has(id))mal.push('hors sommaire '+id); }); return {n,mal}; });
chk('le cours : chaque niveau est complet, tout se lit, se joue, et se répond en kanji comme en kana',await p.evaluate(n=>Object.keys(JP_SOMMAIRE).every(k=>n[k]===JP_ETAPES[k]),K.n)&&!K.mal.length,[K.n,K.mal.length,K.mal.slice(0,12)]);
chk('une réponse à moitié en kanji compte, une autre particule non',await p.evaluate(()=>jpMemeRep('私[わたし]は学生[がくせい]です。','わたしは学生です')&&jpMemeRep('私[わたし]は学生[がくせい]です。','私はがくせいです')&&!jpMemeRep('私[わたし]は学生[がくせい]です。','私が学生です')&&!jpMemeRep('私[わたし]は学生[がくせい]です。','')));
await p.click('#jpSeance .jp-bloc:has-text("Leçon 1")'); await p.waitForSelector('#leModal.open'); t=await p.innerHTML('#leCorps'); chk('la leçon montre la lecture au-dessus des kanji, et colore le point étudié',/<ruby>学生<rt>がくせい<\/rt><\/ruby>/.test(t)&&/class="jp-ci"/.test(t),t.slice(0,300));
await p.click('#leCorps .le-p'); chk('une phrase touchée donne son sens et ses mots',await p.isVisible('#leCorps .le-p.on em')&&await p.isVisible('#leCorps .le-p.on .le-g')&&!(await p.isVisible('#leCorps .le-p:not(.on) em')));
await p.click('#leModal .jp-fu'); chk('les lectures se cachent, et ça se retient',await p.evaluate(()=>getComputedStyle(document.querySelector('#leCorps rt')).visibility==='hidden'&&localStorage.getItem('kanban_furi')==='0')); await p.click('#leModal .jp-fu');
await p.click('.jp-co-m summary'); const mot=await p.getAttribute('[data-mot]','data-mot'); await p.check('[data-mot]'); await p.click('#leCorps .btn-primary'); await p.waitForFunction(()=>ex&&ex.items);
chk('une dizaine d\'exercices, le mot coché part vers Anki',await p.evaluate(()=>ex.items.length>=9)&&F('jp_cartes').some(x=>x[3]===mot),[mot,F('jp_cartes')]);
// Une faute revient à la fin, sans compter deux fois
const N=await p.evaluate(()=>{ const n=ex.items.length, x=ex.items[0]; exRepondre(x.choix?x.choix.find(c=>c!==x.bon):'x'); const m=ex.items.length; exSuivant(); return [n,m]; }); chk('une question ratée revient à la fin',N[1]===N[0]+1,N);
await p.evaluate(()=>{ while(ex.etat==='question'){ exRepondre(ex.items[ex.i].bon); exSuivant(); } }); await attendre(700);
chk('la leçon tenue se note, sans compter la reprise, et compte pour la journée',+L('jp_lecons','n5-1')[7]===N[0]-1&&+L('jp_lecons','n5-1')[8]===N[0]&&/lecon/.test(L('jp_journal',jour(0))[2]),[N,F('jp_lecons')]);
{ const m=L('jp_memoire','n5-1'); chk('elle entre dans la mémoire, avec sa date de retour',+m[5]>1&&m[7]>jour(0)&&m[9]==='1',m); }
chk('la fin propose la suite de la séance, jamais la même leçon',!/Leçon/.test(await vis('#exCorps .ex-pied')),await vis('#exCorps .ex-pied')); await p.evaluate(()=>exFermer()); await attendre(150);
t=await vis('#jpSeance'); chk('la leçon du jour est cochée, la suivante attend demain',/✓ Leçon 1/.test(t)&&!/Leçon 2/.test(t),t);
// Écrire la réponse
await p.evaluate(()=>exLancer({titre:'Essai',items:[{type:'trou',q:'私[わたし]は学生[がくせい]＿。',bon:'です'},{type:'trou',q:'これ＿本[ほん]です。',bon:'は'}],fin:async r=>exBilan(r)})); await p.type('#exIn','desu'); chk('le japonais s\'écrit au-dessus de la saisie',(await vis('#exIn_v'))==='です'); await p.press('#exIn','Enter'); await attendre(60); chk('Entrée valide la réponse en japonais',await p.evaluate(()=>ex.rep[ex.i].ok&&ex.rep[ex.i].v==='です')); await p.evaluate(()=>exSuivant());
await p.type('#exIn','ga'); await p.press('#exIn','Enter'); await attendre(60); await p.click('.ex-pied .clo-b'); chk('« c\'était juste » rend le point',await p.evaluate(()=>ex.rep[1].ok)); await attendre(100); await p.evaluate(()=>exFermer());

// 2 quater. La mémoire : FSRS-6, contrôlé sur ses valeurs d'origine
{ const M=await p.evaluate(()=>{ const a=fsSuite(null,3,0), b=fsSuite(a,3,Math.round(a.s)), c=fsSuite(b,3,Math.round(b.s)), d=fsSuite(c,1,Math.round(c.s)); return {a,b,c,d,r0:fsRappel(10,0),r1:fsRappel(10,10),tot:fsSuite(a,2,2).s<fsSuite(a,3,2).s}; });
  chk('réussi, un point s\'éloigne ; raté, il revient vite',Math.abs(M.a.s-2.3065)<1e-6&&M.b.s>M.a.s*2&&M.c.s>M.b.s*1.8&&M.d.s<4&&M.d.d>M.c.d&&M.r0===1&&Math.abs(M.r1-0.9)<1e-9&&M.tot,M); }

// 2 quinquies. Ce que le professeur décide
const S=(o)=>p.evaluate(async o=>{ jpJournal=(o.journal||[]).map(([n,b])=>({date:plusDays(n),blocs:b,minutes:10})); JP_LEC.lignes.splice(0); JP_MEM.lignes.splice(0); JP_ERR.lignes.splice(0);
  jpProg().E.slice(0,o.su||0).forEach((e,i)=>{ const v=(o.quand||[])[i], d=plusDays(v==null?-30:v); JP_LEC.lignes.push({id:e.id,date:d,langue:'ja',type:'cours',titre:e.t,section:'grammaire',niveau:'N5',bons:'9',total:'10',minutes:'8',statut:'fait'}); if(!e.bilan)JP_MEM.lignes.push({id:e.id,date:d,langue:'ja',titre:e.t,niveau:'N5',stabilite:'10',difficulte:'5',prochaine:plusDays(i<(o.dus||0)?0:5),derniere:plusDays(-10),vues:'2',oublis:'0',statut:'actif'}); });
  (o.rev||[]).forEach(([n,b,t],i)=>JP_LEC.lignes.push({id:'rev'+i,date:plusDays(n),langue:'ja',type:'revision',titre:'Révisions',section:'',niveau:'',bons:String(b),total:String(t),minutes:'5',statut:'fait'})); JP_MEM.lignes.push({id:'kana',statut:'acquis',langue:'ja'});
  const s=jpSeance(td()); return {codes:s.blocs.filter(b=>b.ou==='soir').map(b=>b.code),min:s.minutes,budget:s.budget,pause:s.pause,titres:s.blocs.map(b=>b.titre+' : '+b.detail),pas:(jpPas()||{}).code,reprise:s.reprise}; },o);
const hier=[[-1,'lecon']]; let s=await S({su:10,dus:3,journal:hier});
chk('un jour normal : révisions, UNE leçon, Anki, dans cet ordre et dans le budget',s.codes[0]==='erreurs'&&s.codes[1]==='lecon'&&s.codes.includes('anki_v')&&s.codes.filter(c=>c==='lecon').length===1&&(s.min<=s.budget),s);
s=await S({su:20,dus:16,journal:hier}); chk('trop de révisions : jour de consolidation, pas de neuf, et de la pratique',!s.codes.includes('lecon')&&/consolidation/.test(s.pause)&&s.codes.includes('pratique')&&/autres suivront/.test(s.titres[0]),s);
s=await S({su:10,dus:2,journal:hier,rev:[[-1,3,10],[-2,6,10]]}); chk('révisions ratées : on consolide avant d\'avancer',!s.codes.includes('lecon')&&/45 %/.test(s.pause),s);
s=await S({su:8,quand:[-20,-20,-1,-2,-3,-4,-5,-6],journal:hier}); chk('six étapes en six jours : repos',!s.codes.includes('lecon')&&/laisse reposer/.test(s.pause),s);
s=await S({su:12,dus:12,journal:[[-9,'lecon']]}); chk('au retour d\'une absence : huit points au plus, rien de neuf',s.reprise&&!s.codes.includes('lecon')&&/8 points/.test(s.titres[0])&&!s.codes.includes('pratique'),s);
s=await S({su:12,dus:0,journal:[[-9,'lecon']]}); chk('...et si rien n\'est à revoir, la leçon reprend',s.codes.includes('lecon'),s);
s=await S({su:0,journal:[]}); chk('le premier jour : la leçon 1, sans pratique',s.codes.includes('lecon')&&!s.codes.includes('pratique')&&!s.reprise&&s.pas==='lecon',s);

// 2 sexies. La révision, le bilan, la pratique, les kana
await S({su:10,dus:3,journal:hier}); await p.evaluate(()=>jpVers('jpcReviser')); await p.waitForFunction(()=>ex&&ex.titre==='Révisions');
{ const r=await p.evaluate(()=>{ const g=ex.items.filter(x=>x.ref.startsWith('c:')&&!x.mot).map(x=>x.ref); return {g,uniq:new Set(g).size,prem:g.slice(0,3)}; }); chk('chaque point a deux questions, séparées par les autres',r.g.length===6&&r.uniq===3&&new Set(r.prem).size===3,r);
  const rate=r.g[0].slice(2); await p.evaluate(id=>{ while(ex.etat==='question'){ const x=ex.items[ex.i]; exRepondre(x.ref==='c:'+id&&!x.mot&&!x.bis?'x':x.bon); exSuivant(); } },rate); await attendre(700);
  const m=L('jp_memoire',rate); chk('le point raté revient demain, les autres s\'éloignent',m[7]===jour(1)&&m[10]==='1'&&r.prem.slice(1).every(k=>L('jp_memoire',k.slice(2))[7]>jour(7)),[m,F('jp_memoire')]);
  t=await vis('#exCorps'); chk('le bilan des révisions nomme les points et propose de relire',/Tes points/.test(t)&&/revient demain/.test(t)&&/Relire/.test(t)&&/La suite : Leçon/.test(t),t.slice(0,400)); await p.evaluate(()=>exFermer()); }
t=await vis('#jpSeance'); chk('la révision faite reste cochée, sans se rouvrir',/✓ Révisions ?3 points revus/.test(t),t);
await p.evaluate(()=>jpAller('erreurs')); t=await vis('#jpErr'); chk('l\'onglet Révisions range les points du plus fragile au plus solide',/Tes points/.test(t)&&/1 fragile/.test(t)&&/Rien à revoir aujourd'hui/.test(t),t.slice(0,300)); await p.evaluate(()=>jpAller('jour'));
// Fermer en route garde ce qui est fait
await S({su:10,dus:4,journal:hier}); await p.evaluate(()=>jpVers('jpcReviser')); await p.waitForFunction(()=>ex&&ex.titre==='Révisions'); await p.evaluate(()=>{ window.VUS=[]; for(let i=0;i<2;i++){ VUS.push(ex.items[ex.i].ref.slice(2)); exRepondre(ex.items[ex.i].bon); exSuivant(); } exFermer(); }); await attendre(600);
chk('une révision interrompue garde les points vus, laisse les autres dus',await p.evaluate(()=>VUS.every(id=>JP_MEM.trouver(id).derniere===td())&&jpDus().length===2),await p.evaluate(()=>[VUS,jpDus().map(m=>m.id)]));
await S({su:5,journal:hier}); chk('le chapitre se ferme par un bilan',await p.evaluate(()=>jpCoursSuivante().id)==='n5-b1'); await p.evaluate(()=>jpCoursOuvrir()); await p.waitForFunction(()=>ex&&/Bilan 1/.test(ex.titre));
{ const r=await p.evaluate(()=>({n:ex.items.length,texte:ex.items.filter(x=>x.texte).length,rep:new Set(ex.items.filter(x=>x.ref.startsWith('c:')).map(x=>x.ref)).size})); chk('en haut d\'un exercice, le bouton des lectures ne couvre ni le titre ni le compte',await p.evaluate(()=>{ const v=innerWidth, m=document.querySelector('#exModal .modal'); m.style.width='360px'; const r=x=>document.querySelector(x).getBoundingClientRect(), f=r('#exModal .jp-fu'), c=r('#exPas'), b=r('.ex-bar'), t=r('#exTitre'); m.style.width=''; return f.left>=c.right-1&&t.right<=c.left+1&&f.bottom<=b.top+1; })); chk('...deux questions par leçon, puis un texte à lire',r.n>=12&&r.texte===3&&r.rep===5,r); await p.evaluate(()=>{ while(ex.etat==='question'){ exRepondre(ex.items[ex.i].bon); exSuivant(); } }); await attendre(700); chk('le bilan tenu ouvre le chapitre suivant',await p.evaluate(()=>jpCoursSuivante().id)==='n5-6'); await p.evaluate(()=>exFermer()); }
await S({su:6,journal:hier}); await p.evaluate(()=>jpVers('jpcBilan','n5-b2',true)); await p.waitForFunction(()=>ex&&/Bilan 2/.test(ex.titre)); await p.evaluate(()=>{ while(ex.etat==='question'){ exRepondre(ex.items[ex.i].bon); exSuivant(); } }); await attendre(900);
chk('« Je connais déjà » : un chapitre su d\'avance se valide d\'un bilan',await p.evaluate(()=>jpCoursSuivante()===jpProg().E[12]&&jpVus().length===10&&!jpCoursDuJour().some(x=>x.section==='acquis')),await p.evaluate(()=>jpCoursSuivante().id)); await p.evaluate(()=>exFermer());
for(const g of ['dialogue','dictee','dire']){ await S({su:12,journal:hier}); await p.evaluate(g=>jpVers('jpcPratique',g),g); await p.waitForFunction(()=>ex&&ex.items); const n0=await p.evaluate(()=>ex.items.length); await p.evaluate(()=>{ while(ex.etat==='question'){ exRepondre(ex.items[ex.i].bon); exSuivant(); } }); await attendre(500); chk(`pratique « ${g} » : jouable, et notée pour la journée`,n0>=5&&await p.evaluate(()=>/\d+ \/ \d+/.test(document.querySelector('.ex-score').textContent)&&jpFaits(td()).includes('pratique')&&jpDus().length===0),n0); await p.evaluate(()=>exFermer()); }
await p.evaluate(()=>{ JP_MEM.lignes.splice(0); return jpVers('jpcKana'); }); await p.waitForFunction(()=>ex&&/kana/.test(ex.titre)); { const r=await p.evaluate(()=>{ const q=ex.items[0].q; let f=1; while(ex.etat==='question'){ const x=ex.items[ex.i]; exRepondre(f&&!x.bis?x.choix.find(c=>c!==x.bon):x.bon); f=0; exSuivant(); } return q; }); await attendre(500); chk('les kana : le raté revient demain, le contrôle à 95 % compte',L('jp_memoire','kana')[3]===r&&L('jp_memoire','kana')[9]==='1',L('jp_memoire','kana')); await p.evaluate(()=>exFermer()); }
chk('trois contrôles tenus : l\'étape disparaît',await p.evaluate(()=>{ JP_MEM.trouver('kana').statut='acquis'; jpJournal=[{date:plusDays(-1),blocs:'lecon',minutes:5}]; return !jpSeance(td()).blocs.some(b=>b.code==='kana'); }));
await S({su:7,journal:hier}); await p.evaluate(()=>jpProgramme()); await p.waitForSelector('#leModal.open'); chk('le programme montre où l\'on en est',await p.evaluate(()=>document.querySelectorAll('#leCorps .jp-co-l').length===60&&document.querySelectorAll('#leCorps .su').length===7&&document.querySelectorAll('#leCorps .ici').length===1&&/Je connais déjà/.test(document.getElementById('leCorps').textContent))); await p.evaluate(()=>modalFerme('leModal'));
chk('une leçon sous 60 % revient en premier',await p.evaluate(()=>{ JP_LEC.trouver('n5-3').bons='4'; const s=jpSeance(td()); return jpCoursSuivante().id==='n5-3'&&s.blocs.find(b=>b.code==='lecon').encore; }));
chk('sans réseau, la leçon le dit au lieu de se taire',await p.evaluate(async()=>{ const f=fetch, l=JPC.pret.get('N5'); JPC.pret.delete('N5'); window.fetch=()=>Promise.reject(new Error('coupé')); TO.length=0; await jpCoursOuvrir('n5-2'); window.fetch=f; JPC.pret.set('N5',l); return /pas pu être chargée/.test(TO.join()); }));
// D'un niveau à l'autre : le fil continue, et le programme montre les deux
await p.evaluate(async()=>{ JP_LEC.lignes.splice(0); await JP_LEC.mettre(...jpProg().E.filter(e=>e.niv==='N5').map(e=>({id:e.id,date:plusDays(-9),langue:'ja',type:'cours',titre:e.t,section:'acquis',niveau:e.niv,bons:'7',total:'7',minutes:'5',statut:'fait'}))); jpJournal=[{date:plusDays(-1),blocs:'lecon',minutes:5}]; return jpCoursOuvrir(jpCoursSuivante().id); }); await p.waitForSelector('#leModal.open');
chk('le N5 fini, la première leçon N4 suit',await p.evaluate(()=>jpCoursSuivante().id==='n4-1'&&JPC.pret.has('N4')&&jpNivCible()==='N4'&&document.querySelectorAll('#leCorps ruby').length>10)); await p.evaluate(()=>modalFerme('leModal'));
await p.evaluate(()=>jpProgramme()); await p.waitForSelector('#leModal.open'); chk('le programme s\'ouvre au niveau en cours, l\'autre à un clic',await p.evaluate(()=>{ const c=()=>document.querySelectorAll('#leCorps .su').length, t=document.getElementById('leCorps').textContent; const n=c(); return n===0&&/N5/.test(t)&&/N4/.test(t)&&document.querySelectorAll('#leCorps .jp-co-l').length===60; })); await p.evaluate(()=>modalFerme('leModal'));
// Le cours fini, le niveau du test reprend la main
await p.evaluate(async()=>{ JP_LEC.lignes.splice(0); await JP_LEC.mettre(...jpProg().E.map(e=>({id:e.id,date:plusDays(-9),langue:'ja',type:'cours',titre:e.t,section:'acquis',niveau:e.niv,bons:'7',total:'7',minutes:'5',statut:'fait'}))); }); chk('cours fini : on travaille au niveau du test',await p.evaluate(()=>jpNivCible()==='N4'&&jpCoursSuivante()===null&&!jpSeance(td()).blocs.some(b=>b.code==='lecon')&&jpReste('N5')===0));
await p.evaluate(()=>{ jpJournal=[]; }); F('jp_journal').splice(1); F('jp_cartes').splice(1); await p.evaluate(()=>{ JP_CAR.lignes.splice(0); JP_CAR.lignes.push({id:'c0',date:td(),langue:'ja',recto:'私',verso:'わたし — moi',note:'',statut:'attente'}); }); await p.evaluate(()=>tableauxCharger(['jp_erreurs']));

// 3. L'entraînement libre et le clavier
await p.evaluate(()=>jpEntrainer()); await attendre(100); chk('dix questions à ton niveau, sans réseau',await p.evaluate(()=>ex.items.length===10&&ex.items.every(x=>x.niv==='N4')));
await p.keyboard.press('1'); await attendre(80); chk('le clavier répond, et la correction s\'affiche',!!(await p.$('.ex-r'))); await p.keyboard.press('Enter'); await attendre(80); chk('Entrée passe à la suite',await p.evaluate(()=>ex.i===1&&ex.etat==='question'));
await p.keyboard.press('Escape'); await attendre(100); chk('Échap ferme vraiment',await p.evaluate(()=>ex===null));

// 4. L'atelier préparé par l'assistant
F('jarvis_demandes').push(['9000000000001',jour(0),'auto','jp_lecon','Prépare','repondue',JSON.stringify(LECON),'','']);
await p.evaluate(()=>jvSync()); await attendre(300); chk('une leçon d\'avant, qui doublait le cours, ne se montre pas',!/〜ている/.test(await vis('#jpSeance'))&&await p.evaluate(()=>jpSuivante('jp_lecon')===null));
{ const d=F('jarvis_demandes').find(x=>x[0]==='9000000000001'); d[6]=JSON.stringify({...LECON,atelier:true}); } await p.evaluate(()=>jvSync()); await attendre(300); chk('l\'atelier prend la place de la pratique du jour',/Atelier ?〜ている/.test(await vis('#jpSeance')),await vis('#jpSeance'));
await p.click('#jpSeance .jp-bloc:has-text("Atelier")'); await attendre(150); await p.click('.le-p'); chk('l\'exemple montre sa lecture et son sens au toucher',await p.isVisible('.le-p em')); await p.click('.le-p .clo-b'); chk('et se prononce',await p.evaluate(()=>DIT.some(d=>/読んでいます/.test(d[1]))));
await p.click('#leCorps .btn-primary'); await attendre(150); chk('les exercices bancals sont écartés',await p.evaluate(()=>ex.items.length)===4);
await p.evaluate(()=>exRepondre('した')); chk('une faute s\'explique',/Forme en て/.test(await vis('.ex-r'))); await p.evaluate(()=>exSuivant());
await p.fill('#exIn','テ'); await p.press('#exIn','Enter'); await attendre(60); chk('une réponse acceptée compte',await p.evaluate(()=>ex.rep[1].ok)); await p.evaluate(()=>exSuivant());
await p.evaluate(()=>{ ['テレビを','見て','います'].forEach(m=>exMot(ex.items[ex.i].mots.indexOf(m))); exRepondre(exPhrase()); }); chk('ranger les mots',await p.evaluate(()=>ex.rep[2].ok)); await p.evaluate(()=>exSuivant()); await p.evaluate(()=>{ exRepondre('La cuisine'); exSuivant(); exRepondre('して'); exSuivant(); }); await attendre(700);
t=await vis('#exCorps'); chk('le bilan de l\'atelier',/3 \/ 4/.test(t)&&/1 au carnet/.test(t)&&/1 carte prête/.test(t),t.slice(0,200));
chk('la leçon est notée, la journée aussi',L('jp_lecons','9000000000001')[7]==='3'&&/pratique/.test(L('jp_journal',jour(0))[2]),[F('jp_lecons'),F('jp_journal')]);
await p.fill('#lePhrase','今、本を読んています。'); await p.click('#exCorps .clo-b'); await attendre(400); chk('la phrase écrite part en correction',F('jarvis_demandes').some(x=>x[3]==='jp_correction'&&/読んて/.test(x[4])&&x[5]==='nouvelle')); await p.evaluate(()=>exFermer()); await attendre(100);
chk('l\'atelier fait ne se repropose pas',await p.evaluate(()=>jpSuivante('jp_lecon')===null)&&/✓/.test(await vis('#jpSeance')),await vis('#jpSeance'));

// 5. La correction et ses propositions
{ const d=F('jarvis_demandes').find(x=>x[3]==='jp_correction'); d[5]='a_valider'; d[6]='**今、本を読んでいます。** 読む → 読んで.'; d[7]=JSON.stringify([{type:'erreurs',d:{erreurs:[{point:'Forme en て',faux:'読んて',juste:'読んで',pourquoi:'む → んで'}]}},{type:'cartes',d:{cartes:[{recto:'本を読む',verso:'lire un livre',note:''}]}}]); }
await p.evaluate(()=>{ jpAller('prof'); return jvSync(); }); await attendre(300); await p.fill('#jpEcrit','brouillon'); chk('la correction s\'affiche avec ce qu\'on peut garder',/Garder : 📕 1 faute à retravailler, 🗂 1 carte pour Anki/.test(await vis('#jpProf')),(await vis('#jpProf')).slice(0,400));
await p.click('#jpProf .jv-x .btn-nav'); await attendre(700); chk('garder remplit le carnet et les cartes',F('jp_erreurs').some(x=>x[6]==='読んで')&&F('jp_cartes').some(x=>x[3]==='本を読む')&&(await p.inputValue('#jpEcrit'))==='brouillon');
await p.evaluate(()=>UNDO()); await attendre(700); chk('annuler les retire',!(await p.evaluate(()=>JP_ERR.lignes.some(x=>x.juste==='読んで')||JP_CAR.lignes.some(x=>x.recto==='本を読む'))));

// 6. Le carnet
{ const l=F('jp_erreurs').slice(1).filter(x=>x[11]==='ouverte'); l[0][10]=jour(0); l[1][10]=jour(-2); l[1][9]='4'; } await p.evaluate(async()=>{ await tableauxCharger(['jp_erreurs']); jpAller('erreurs'); });
chk('deux erreurs à revoir',/2 erreurs à revoir/.test(await vis('#jpErr'))); await p.evaluate(()=>jpReviser()); await attendre(100); const [r1,r2]=await p.evaluate(()=>ex.items.map(x=>x.ref));
await p.evaluate(()=>{ exVoir(); exRappel(true); exVoir(); exRappel(false); }); await attendre(500); chk('cinq réussites : acquis ; un oubli : demain',L('jp_erreurs',r1)[11]==='acquise'&&L('jp_erreurs',r2)[9]==='0'&&L('jp_erreurs',r2)[10]===jour(1),[L('jp_erreurs',r1),L('jp_erreurs',r2)]); await p.evaluate(()=>exFermer());

// 7. Anki
await p.evaluate(()=>jpAller('progres')); chk('les progrès montrent le niveau',/N5 acquis/.test(await vis('#jpProgres'))); await p.evaluate(()=>ankiRelier()); await attendre(900);
{ const a=F('jp_anki')[1]||[]; chk('Anki se lit : mots sus sans les kanji, réussite, révisions',a[7]==='40'&&a[6]==='90'&&a[5]==='10',a); chk('les autres paquets ne comptent pas',!A.appels.some(q=>/Anglais/.test(JSON.stringify(q.params)))&&!A.appels.some(q=>q.action==='findCards'&&/Audio/.test(q.params.query)),A.q); }
chk('le compteur et le bloc du jour suivent',F('jp_mesures').some(x=>x[2]==='vocab_connus'&&x[3]==='40')&&/anki_v/.test(L('jp_journal',jour(0))[2]),F('jp_journal'));
await p.evaluate(()=>ankiEnvoyer()); await attendre(700); chk('les cartes partent, une fois',A.notes.length===2&&A.notes[0].deckName==='日本語::Kanban'&&F('jp_cartes').some(x=>x[3]==='読んでいる'&&x[6]==='envoyee'),A.notes); await p.evaluate(()=>ankiEnvoyer()); chk('...pas deux fois',A.notes.length===2);

// 8. Lecture, examen, conversation, voiture
F('jarvis_demandes').push(['9000000000002',jour(0),'app','jp_lecture','Sujet : trains','repondue',JSON.stringify({titre:'電車',niveau:'N5',phrases:[{ja:'電車が来ました。',kana:'でんしゃがきました。',fr:'Le train est arrivé.'}],vocabulaire:[{mot:'電車',lecture:'でんしゃ',sens:'train'}],questions:[{type:'qcm',q:'Qu\'est-ce qui arrive ?',choix:['Un train','Un bus'],bon:'Un train'}]}),'',''],
  ['9000000000003',jour(0),'app','jp_examen','Section : vocab','repondue',JSON.stringify({titre:'Vocabulaire N5',section:'vocab',niveau:'N5',minutes:10,exercices:[{type:'qcm',q:'水',choix:['eau','feu'],bon:'eau'},{type:'qcm',q:'火',choix:['eau','feu'],bon:'feu'}]}),'','']);
await p.evaluate(()=>{ jpAller('prof'); return jvSync(); }); await attendre(300); await p.evaluate(()=>jpLecture()); await p.check('[data-mot]'); await p.click('#leCorps .btn-primary'); await attendre(300); await p.evaluate(()=>{ exRepondre('Un train'); exSuivant(); }); await attendre(600); chk('la lecture compte, et le mot coché devient une carte',F('jp_mesures').some(x=>x[2]==='lecture_art'&&x[3]==='1')&&F('jp_cartes').some(x=>x[3]==='電車'&&/train/.test(x[4]))); await p.evaluate(()=>exFermer());
await p.evaluate(()=>jpExamen()); await attendre(1200); chk('l\'examen a son chronomètre',/^9:5\d$/.test(await vis('#exTps')),await vis('#exTps')); await p.evaluate(()=>exRepondre('eau')); chk('...et ne corrige pas en route',!(await p.$('.ex-r'))); await p.evaluate(()=>exRepondre('eau')); await attendre(500); chk('le score se garde par section',L('jp_lecons','9000000000003')[5]==='vocab'&&L('jp_lecons','9000000000003')[7]==='1',F('jp_lecons')); await p.evaluate(()=>exFermer());
await p.evaluate(()=>{ navigator.clipboard.writeText=async t=>{ window.COPIE=t; }; return jpConverser(); }); t=await p.evaluate(()=>COPIE); chk('la consigne de conversation porte le niveau et les points ratés',/N5 acquis/.test(t)&&/points, que je rate/.test(t)&&/claude\.ai/.test(await p.evaluate(()=>OUVERT)),t);
await p.fill('#jpBilan','Voici le bilan :\n- **ERREUR** | 行くました | 行きました | radical en い\nCARTE | 切符 | きっぷ — billet'); await p.evaluate(()=>jpBilanGarder()); await attendre(600); chk('le bilan collé se range',F('jp_erreurs').some(x=>x[6]==='行きました'&&x[5]==='行くました')&&F('jp_cartes').some(x=>x[3]==='切符'));
await p.evaluate(()=>{ DIT.length=0; jpVoiture(); }); await attendre(5600); chk('en voiture : japonais, français, japonais',await p.evaluate(()=>DIT.slice(0,3).map(d=>d[0]).join())==='ja-JP,fr-FR,ja-JP',await p.evaluate(()=>DIT)); await p.evaluate(()=>jpVoitFin());

chk('les données partent dans la sauvegarde',await p.evaluate(()=>JP_ONGLETS.every(n=>BK_TABLES.some(x=>x[0]===n))));
for(const [nom,w] of [['pc',1400],['tel',390]]){ await p.setViewportSize({width:w,height:900}); for(const v of ['jour','prof','erreurs','progres']){ await p.evaluate(v=>{ document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id)); jpAller(v); },v); await attendre(200); if(w===390)chk(`« ${v} » tient sur un téléphone`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('#pagejp [data-jv]')].every(e=>e.scrollWidth<=e.clientWidth+1))); if(process.env.CAPTURE)await p.screenshot({path:`${process.env.CAPTURE}${v}_${nom}.png`}); } }
await p.evaluate(()=>jpEntrainer()); await attendre(200); if(process.env.CAPTURE)await p.screenshot({path:`${process.env.CAPTURE}ex_tel.png`});
// 9. Le japonais se lit : aucun texte japonais sous 16 px, la lecture au-dessus des kanji à 12 px au moins, rien ne déborde
{ const petit=async(ou,sel)=>{ const l=await p.evaluate(sel=>{ const o=[]; let n=0; for(const z of document.querySelectorAll(sel)){ const w=document.createTreeWalker(z,NodeFilter.SHOW_TEXT); while(w.nextNode()){ const t=w.currentNode, e=t.parentElement; if(!/[\u3040-\u30ff\u4e00-\u9fff]/.test(t.data)||!e.getClientRects().length||/^(OPTION|TEXTAREA)$/.test(e.tagName))continue; n++; const s=parseFloat(getComputedStyle(e).fontSize); if(s<(e.tagName==='RT'?12:16))o.push([t.data.trim().slice(0,12),s]); }
      const m=z.querySelector('.modal'); if(m&&m.scrollWidth>m.clientWidth+1)o.push(['déborde',m.scrollWidth-m.clientWidth]); } return {n,o}; },sel); chk(`le japonais se lit en grand : ${ou}`,l.n>0&&!l.o.length,l); };
  for(const w of [390,1400]){ await p.setViewportSize({width:w,height:900}); const E=w===390?'téléphone':'ordinateur'; await p.evaluate(()=>{ if(ex)exFermer(); });
    for(const v of ['jour','prof','erreurs','progres']){ await p.evaluate(v=>jpAller(v),v); await petit(`${v}, ${E}`,'#pagejp'); }
    await p.evaluate(async()=>{ await jpCoursOuvrir('n5-13'); document.querySelector('.jp-co-m').open=true; document.querySelectorAll('.le-p').forEach(x=>x.classList.add('on')); }); if(process.env.CAPTURE)await p.screenshot({path:`${process.env.CAPTURE}lecon_${w}.png`}); await petit(`une leçon, ${E}`,'#leModal'); await p.evaluate(()=>jpProgramme()); await petit(`le programme, ${E}`,'#leModal'); await p.evaluate(()=>modalFerme('leModal'));
    for(const t of ['qcm','trou','ordre','dictee','ecoute']){ await p.evaluate(t=>exLancer({titre:'は … です',items:jpProg().L.slice(12).filter(e=>JPC.L.has(e.id)).flatMap(e=>Object.values(jpcFaire(JPC.L.get(e.id))).flat()).filter(x=>x.type===t&&/[\u4e00-\u9fff]/.test((x.ja||'')+x.q+x.bon)).slice(0,3),fin:async r=>exBilan(r,0)}),t); await petit(`${t}, ${E}`,'#exModal'); await p.evaluate(()=>exRepondre('x')); await petit(`${t} corrigé, ${E}`,'#exModal'); await p.evaluate(()=>{ exSuivant(); while(ex.etat==='question'){ exRepondre('x'); exSuivant(); } }); await attendre(120); await petit(`${t}, à revoir, ${E}`,'#exModal'); await p.evaluate(()=>exFermer()); } }
  chk('dans une phrase en français, seul le japonais grossit, avec ses chiffres',await p.evaluate(()=>jpT('Avec 7時に, « à 7 h » <b>'))==='Avec <span lang="ja">7時に</span>, « à 7 h » &lt;b&gt;',await p.evaluate(()=>jpT('Avec 7時に, « à 7 h » <b>'))); }
await b.close(); bilan(R,errs);
})();
