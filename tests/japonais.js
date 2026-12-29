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
chk('日本語 est de retour dans le menu',/日本語/.test(await vis('#subTabs'))); let t=await vis('#jpLecon');
let P=F('jp_plan').slice(1).filter(x=>x[0]); chk('l\'ancien plan s\'est refait seul à l\'ouverture, et la page ouvre sur la leçon 1',P.length===5&&/leçon 1 sur 40/.test(t)&&!/s'arrête avant/.test(t),[P.length,t]);
await p.evaluate(()=>UNDO()); await attendre(500); chk('il s\'annule, ne se refait pas de force, et reste proposé',F('jp_plan').slice(1).filter(x=>x[0]).length===1&&/ancienne/.test(F('jp_plan')[1][4])&&/s'arrête avant l'examen/.test(await vis('#jpLecon')));
await p.evaluate(()=>jpRecalculer()); await attendre(600); P=F('jp_plan').slice(1).filter(x=>x[0]);
chk('le plan recalculé part d\'aujourd\'hui et finit à l\'examen',P[0][2]===jour(0)&&P[P.length-1][3]==='2028-07-02'&&/N5/.test(P[0][4]),P.map(x=>x.slice(2,5)));
chk('...sans trou ni chevauchement',P.every((x,i)=>!i||x[2]===new Date(Date.parse(P[i-1][3]+'T12:00Z')+864e5).toISOString().slice(0,10)),P.map(x=>x.slice(2,4)));
chk('le plan part des bases, et dit où l\'on doit en être',/40 leçons/.test(P[0][5])&&/environ \d+ mots/.test(P[0][8])&&P[0][6].includes('lecon')&&!P[0][6].includes('anki_g'),P[0]);
await p.evaluate(()=>{ goals=[{id:'g5',title:'JLPT N5',status:'active',target_date:''},{id:'g4',title:'JLTP N4',status:'active',target_date:''},{id:'g3',title:'JLPT N3',status:'active',target_date:''},{id:'g2',title:'JLPT N2',status:'active',target_date:''}]; openJpPlan(); }); t=await vis('#adpFields');
chk('le plan se lit : phases, jalons, heures',/Phase 1/.test(t)&&/5 décembre 2027/.test(t)&&/2 juillet 2028/.test(t)&&/h le soir/.test(t)&&/Dater mes 3 objectifs/.test(t),t.slice(0,300)); await p.evaluate(()=>jpDaterObjectifs()); await attendre(400);
chk('les objectifs JLPT prennent les dates du plan, N2 reste libre',await p.evaluate(()=>goals.map(g=>g.target_date).join())===[P[0][3],'2027-12-05','2028-07-02',''].join(),await p.evaluate(()=>goals.map(g=>g.target_date))); await p.evaluate(()=>closeAdpModal());
chk('partir de N4 acquis saute les étapes connues',await p.evaluate(()=>jpPlanCalculer('2027-06-01',2).map(x=>x.titre).join()==='Phase 1 — Construire N3,Phase 2 — Annales et point faible,Phase 3 — Rodage'));
chk('le soir reste dans son budget',await p.evaluate(()=>{ jpPlan=jpPlanCalculer(td(),1); return [0,1,2,3,4,5].every(i=>jpBlocsSoir(jpPlan[0],plusDays(i),false).reduce((s,x)=>s+x.min,0)<=(jpJourLong(plusDays(i))?90:30))&&jpBlocsSoir(jpPlan[0],plusDays(1),false).some(x=>x.code==='lecon'); }));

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
// 2 ter. Le cours N5
const K=await p.evaluate(()=>{ const c=jpCours(), mal=[]; c.L.forEach(o=>{ if(o.e.length!==3||o.q.length!==6||!o.x)mal.push(o.t); o.e.forEach(e=>{ if(/[\u4e00-\u9fff]/.test(jpLireCours(e.ja)))mal.push(e.ja); }); jpItems(o).forEach(q=>{ if(!exPropre(q))mal.push(q.q); if(/[\u4e00-\u9fff]/.test(jpLireCours(q.bon)))mal.push(q.bon); if(q.type==='trou'&&!jpMemeSon(q.bon,jpLireCours(q.bon)))mal.push('kana '+q.bon); }); }); return {l:c.L.length,e:c.E.length,mal}; });
chk('le cours : 40 leçons et 8 bilans, tout se lit et se joue, chaque réponse passe en kana',K.l===40&&K.e===48&&!K.mal.length,K);
await p.evaluate(()=>jpCoursOuvrir()); await attendre(150); t=await p.innerHTML('#leCorps'); chk('la leçon montre la lecture au-dessus des kanji seulement',/<ruby>学生<rt>がくせい<\/rt><\/ruby>です/.test(t),t.slice(0,300)); await p.click('.jp-co-m summary'); await p.check('[data-mot="0"]'); await p.click('#leCorps .btn-primary'); await attendre(250);
chk('six questions et une écoute, le mot coché part vers Anki',await p.evaluate(()=>ex.items.length===7)&&F('jp_cartes').some(x=>x[3]==='私'));
await p.evaluate(()=>{ while(ex.items[ex.i].type!=='trou'){ exRepondre(ex.items[ex.i].bon); exSuivant(); } }); await p.type('#exIn','desu'); chk('le japonais s\'écrit au-dessus de la saisie',(await vis('#exIn_v'))==='です'); await p.press('#exIn','Enter'); await attendre(60); chk('Entrée valide la réponse en japonais',await p.evaluate(()=>ex.rep[ex.i].ok&&ex.rep[ex.i].v==='です')); await p.evaluate(()=>exSuivant());
await p.type('#exIn','ga'); await p.press('#exIn','Enter'); await attendre(60); await p.click('.ex-pied .clo-b'); chk('« c\'était juste » rend le point',await p.evaluate(()=>ex.rep[ex.i-1].ok));
await p.evaluate(()=>{ while(ex.i<ex.items.length&&ex.etat==='question'){ exRepondre(ex.items[ex.i].bon); exSuivant(); } }); await attendre(600); chk('la leçon tenue se note et compte pour la journée',L('jp_lecons','n5-1')[7]==='7'&&/lecon/.test(L('jp_journal',jour(0))[2]),[F('jp_lecons')]);
await p.evaluate(()=>exFermer()); await attendre(150); chk('la suivante se propose',/leçon 2 sur 40 · 1 faite/.test(await vis('#jpLecon')),await vis('#jpLecon'));
await p.evaluate(async()=>{ for(const e of jpCours().L.slice(1,5))await jpNoter('cours',e.t,{bons:e.n===3?2:6,total:7,minutes:5},{id:e.id}); }); chk('une leçon sous 60 % revient',await p.evaluate(()=>jpCoursSuivante().id)==='n5-3'); await p.evaluate(async()=>{ await jpNoter('cours','の',{bons:6,total:7,minutes:5},{id:'n5-3'}); jpCoursOuvrir(); }); await attendre(150);
chk('le chapitre se ferme par douze questions',await p.evaluate(()=>ex&&ex.items.length===12&&/Bilan 1/.test(ex.titre))); await p.evaluate(()=>{ ex.rep=[]; exFermer(); jpProgramme(); }); chk('le programme montre où l\'on en est',await p.evaluate(()=>document.querySelectorAll('#leCorps .jp-co-l').length===48&&document.querySelectorAll('#leCorps .su').length===5)); await p.evaluate(()=>modalFerme('leModal'));
// Le cours fini, le niveau du test reprend la main
await p.evaluate(async()=>{ await JP_LEC.mettre(...jpCours().E.map(e=>({id:e.id,date:plusDays(-3),langue:'ja',type:'cours',titre:e.t,section:'',niveau:'N5',bons:'7',total:'7',minutes:'5',statut:'fait'}))); await jpNoter('raz','raz',{bons:0,total:0,minutes:0},{id:'raz'}); }); chk('cours fini : on repart du niveau du test',await p.evaluate(()=>jpDepart()===1&&jpNivCible()==='N4'&&jpCoursSuivante()===null));
await p.evaluate(()=>{ jpJournal=[]; }); F('jp_journal').splice(1);

// 3. L'entraînement libre et le clavier
await p.evaluate(()=>jpEntrainer()); await attendre(100); chk('dix questions à ton niveau, sans réseau',await p.evaluate(()=>ex.items.length===10&&ex.items.every(x=>x.niv==='N4')));
await p.keyboard.press('1'); await attendre(80); chk('le clavier répond, et la correction s\'affiche',!!(await p.$('.ex-r'))); await p.keyboard.press('Enter'); await attendre(80); chk('Entrée passe à la suite',await p.evaluate(()=>ex.i===1&&ex.etat==='question'));
await p.keyboard.press('Escape'); await attendre(100); chk('Échap ferme vraiment',await p.evaluate(()=>ex===null));

// 4. La leçon préparée par l'assistant
F('jarvis_demandes').push(['9000000000001',jour(0),'auto','jp_lecon','Prépare','repondue',JSON.stringify(LECON),'','']);
await p.evaluate(()=>jvSync()); await attendre(300); chk('la leçon du jour s\'affiche',/〜ている/.test(await vis('#jpLecon')));
await p.click('#jpLecon .btn-nav'); await attendre(150); await p.click('.le-p'); chk('l\'exemple montre sa lecture et son sens au toucher',await p.isVisible('.le-p span')); await p.click('.le-p .clo-b'); chk('et se prononce',await p.evaluate(()=>DIT.some(d=>/読んでいます/.test(d[1]))));
await p.click('#leCorps .btn-primary'); await attendre(150); chk('les exercices bancals sont écartés',await p.evaluate(()=>ex.items.length)===4);
await p.evaluate(()=>exRepondre('した')); chk('une faute s\'explique',/Forme en て/.test(await vis('.ex-r'))); await p.evaluate(()=>exSuivant());
await p.fill('#exIn','テ'); await p.press('#exIn','Enter'); await attendre(60); chk('une réponse acceptée compte',await p.evaluate(()=>ex.rep[1].ok)); await p.evaluate(()=>exSuivant());
await p.evaluate(()=>{ ['テレビを','見て','います'].forEach(m=>exMot(ex.items[ex.i].mots.indexOf(m))); exRepondre(exPhrase()); }); chk('ranger les mots',await p.evaluate(()=>ex.rep[2].ok)); await p.evaluate(()=>exSuivant()); await p.evaluate(()=>{ exRepondre('La cuisine'); exSuivant(); }); await attendre(700);
t=await vis('#exCorps'); chk('le bilan de la leçon',/3 \/ 4/.test(t)&&/1 au carnet/.test(t)&&/1 carte prête/.test(t),t.slice(0,200));
chk('la leçon est notée, la journée aussi',L('jp_lecons','9000000000001')[7]==='3'&&/lecon/.test(L('jp_journal',jour(0))[2]),[F('jp_lecons'),F('jp_journal')]);
await p.fill('#lePhrase','今、本を読んています。'); await p.click('#exCorps .clo-b'); await attendre(400); chk('la phrase écrite part en correction',F('jarvis_demandes').some(x=>x[3]==='jp_correction'&&/読んて/.test(x[4])&&x[5]==='nouvelle')); await p.evaluate(()=>exFermer()); await attendre(100);
chk('un premier jour n\'est pas une reprise, et le compte de la séance tient',!/Reprise/.test(await vis('#jpSeance'))&&/ [01]\/\d/.test(await vis('#jpSeance')),(await vis('#jpSeance')).slice(0,80));
chk('la leçon faite ne se repropose pas',/Leçon faite/.test(await vis('#jpLecon')),await vis('#jpLecon'));

// 5. La correction et ses propositions
{ const d=F('jarvis_demandes').find(x=>x[3]==='jp_correction'); d[5]='a_valider'; d[6]='**今、本を読んでいます。** 読む → 読んで.'; d[7]=JSON.stringify([{type:'erreurs',d:{erreurs:[{point:'Forme en て',faux:'読んて',juste:'読んで',pourquoi:'む → んで'}]}},{type:'cartes',d:{cartes:[{recto:'本を読む',verso:'lire un livre',note:''}]}}]); }
await p.evaluate(()=>{ jpAller('prof'); return jvSync(); }); await attendre(300); await p.fill('#jpEcrit','brouillon'); chk('la correction s\'affiche avec ce qu\'on peut garder',/Garder : 📕 1 faute à retravailler, 🗂 1 carte pour Anki/.test(await vis('#jpProf')),(await vis('#jpProf')).slice(0,400));
await p.click('#jpProf .jv-x .btn-nav'); await attendre(700); chk('garder remplit le carnet et les cartes',F('jp_erreurs').some(x=>x[6]==='読んで')&&F('jp_cartes').some(x=>x[3]==='本を読む')&&(await p.inputValue('#jpEcrit'))==='brouillon');
await p.evaluate(()=>UNDO()); await attendre(700); chk('annuler les retire',!(await p.evaluate(()=>JP_ERR.lignes.some(x=>x.juste==='読んで')||JP_CAR.lignes.some(x=>x.recto==='本を読む'))));

// 6. Le carnet
{ const l=F('jp_erreurs').slice(1).filter(x=>x[11]==='ouverte'); l[0][10]=jour(0); l[1][10]=jour(-2); l[1][9]='4'; } await p.evaluate(async()=>{ await tableauxCharger(['jp_erreurs']); jpAller('erreurs'); });
chk('deux erreurs à revoir',/2 à revoir/.test(await vis('#jpErr'))); await p.evaluate(()=>jpReviser()); await attendre(100); const [r1,r2]=await p.evaluate(()=>ex.items.map(x=>x.ref));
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
await p.evaluate(()=>{ DIT.length=0; jpVoiture(); }); await attendre(5200); chk('en voiture : japonais, français, japonais',await p.evaluate(()=>DIT.slice(0,3).map(d=>d[0]).join())==='ja-JP,fr-FR,ja-JP',await p.evaluate(()=>DIT)); await p.evaluate(()=>jpVoitFin());

chk('les données partent dans la sauvegarde',await p.evaluate(()=>JP_ONGLETS.every(n=>BK_TABLES.some(x=>x[0]===n))));
for(const [nom,w] of [['pc',1400],['tel',390]]){ await p.setViewportSize({width:w,height:900}); for(const v of ['jour','prof','erreurs','progres']){ await p.evaluate(v=>{ document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id)); jpAller(v); },v); await attendre(200); if(w===390)chk(`« ${v} » tient sur un téléphone`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('#pagejp [data-jv]')].every(e=>e.scrollWidth<=e.clientWidth+1))); if(process.env.CAPTURE)await p.screenshot({path:`${process.env.CAPTURE}${v}_${nom}.png`}); } }
await p.evaluate(()=>jpEntrainer()); await attendre(200); if(process.env.CAPTURE)await p.screenshot({path:`${process.env.CAPTURE}ex_tel.png`});
// 9. Le japonais se lit : aucun texte japonais sous 16 px, la lecture au-dessus des kanji à 12 px au moins, rien ne déborde
{ const petit=async(ou,sel)=>{ const l=await p.evaluate(sel=>{ const o=[]; let n=0; for(const z of document.querySelectorAll(sel)){ const w=document.createTreeWalker(z,NodeFilter.SHOW_TEXT); while(w.nextNode()){ const t=w.currentNode, e=t.parentElement; if(!/[\u3040-\u30ff\u4e00-\u9fff]/.test(t.data)||!e.getClientRects().length||/^(OPTION|TEXTAREA)$/.test(e.tagName))continue; n++; const s=parseFloat(getComputedStyle(e).fontSize); if(s<(e.tagName==='RT'?12:16))o.push([t.data.trim().slice(0,12),s]); }
      const m=z.querySelector('.modal'); if(m&&m.scrollWidth>m.clientWidth+1)o.push(['déborde',m.scrollWidth-m.clientWidth]); } return {n,o}; },sel); chk(`le japonais se lit en grand : ${ou}`,l.n>0&&!l.o.length,l); };
  for(const w of [390,1400]){ await p.setViewportSize({width:w,height:900}); const E=w===390?'téléphone':'ordinateur'; await p.evaluate(()=>{ if(ex)exFermer(); });
    for(const v of ['jour','prof','erreurs','progres']){ await p.evaluate(v=>jpAller(v),v); await petit(`${v}, ${E}`,'#pagejp'); }
    await p.evaluate(()=>{ jpCoursOuvrir('n5-13'); document.querySelector('.jp-co-m').open=true; document.querySelectorAll('.le-p').forEach(x=>x.classList.add('on')); }); await petit(`une leçon, ${E}`,'#leModal'); await p.evaluate(()=>jpProgramme()); await petit(`le programme, ${E}`,'#leModal'); await p.evaluate(()=>modalFerme('leModal'));
    for(const t of ['qcm','trou','ordre']){ await p.evaluate(t=>exLancer({titre:'は … です',items:jpCours().L.slice(12).flatMap(o=>jpItems(o)).filter(x=>x.type===t&&/[\u4e00-\u9fff]/.test(x.q+x.bon)).slice(0,3),fin:async r=>exBilan(r,0)}),t); await petit(`${t}, ${E}`,'#exModal'); await p.evaluate(()=>exRepondre('x')); await petit(`${t} corrigé, ${E}`,'#exModal'); await p.evaluate(()=>{ exSuivant(); while(ex.etat==='question'){ exRepondre('x'); exSuivant(); } }); await attendre(120); await petit(`${t}, à revoir, ${E}`,'#exModal'); await p.evaluate(()=>exFermer()); } }
  chk('dans une phrase en français, seul le japonais grossit, avec ses chiffres',await p.evaluate(()=>jpT('Avec 7時に, « à 7 h » <b>'))==='Avec <span lang="ja">7時に</span>, « à 7 h » &lt;b&gt;',await p.evaluate(()=>jpT('Avec 7時に, « à 7 h » <b>'))); }
await b.close(); bilan(R,errs);
})();
