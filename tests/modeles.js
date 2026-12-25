// ── Les modèles de notes : on ne part pas d'une page blanche, et rien n'est perdu ──
// La fenêtre, chaque modèle, compléter une note ouverte, les modèles personnels,
// les bilans de trimestre et d'année ; et ce que le reste de l'appli lit dans
// ces notes (la capture, le rituel du soir, les trois choses de la semaine).
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const T=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by','quand','ou'];
const N=['id','title','content','tags','parent_id','icon','pinned','status','created_at','updated_at','gx','gy'];
const t=(id,titre,fait)=>[id,titre,'','3',fait||'2027-01-20','2026-09-01',fait||'','','','','','0','','',''];
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:390,height:844},locale:'fr-FR',timezoneId:'Europe/Paris',isMobile:true,hasTouch:true,serviceWorkers:'block'});
const C=classeur({tasks:[T,t('1','Ouverte'),t('2','Faite un','2026-10-12'),t('3','Faite deux','2026-10-30'),t('4','Faite trois','2026-12-23'),t('5','Faite avant','2026-08-02')],
  habits:[['id','title','frequency','reward_eur','category','active'],['12','Planning semaine & Revue','daily','0.5','Productivité','TRUE']],habits_log:[['id','habit_id','date','reward_eur','category','niveau']],
  goals:[['id','parent_id','horizon','category','title','description','progress','reward','status','target_date','icon','checkpoints','level','reward_eur'],['g1','','','Santé','Courir 10 km','','40','','active','2027-03-01','','','1','0'],['g2','','','Esprit','Déjà atteint','','100','','done','','','','1','0']],
  notes:[N,['n1','Recettes','Une soupe. #cuisine','','','🍲','','','2026-12-01','2026-12-02','',''],['n2','Fiche de voyage','#modele #voyage\n\n## Où\n\n## Quand\n','','','🗾','','','2026-12-01','2026-12-02','',''],['n3','Fausse piste','Parle de #modeles divers','','','📄','','','2026-12-01','2026-12-02','','']],
  jarvis_config:[['cle','valeur','updated_at']]});
await C.brancher(ctx);
const p=await ctx.newPage(); const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
await p.clock.setFixedTime(new Date('2026-12-25T10:00:00+01:00'));
const attendre=ms=>p.waitForTimeout(ms);
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof modOuvrir==='function');
await p.evaluate(async()=>{ window.sysFenetre=()=>{}; window.sysRapportAuto=()=>{}; accessToken='T'; cfg.spreadsheetId='S'; document.getElementById('authScreen').style.display='none';
  await Promise.all([loadFromSheets(),loadHabits(),loadHabitsLog(),loadNotes()]); document.getElementById('loadOverlay').style.display='none'; switchPage('brain'); });
await attendre(400);
const feuille=titre=>{ const c=(C.O.notes||[]).filter(x=>x[1]===titre); return c[c.length-1]; };

console.log('=== 1. LA FENÊTRE ===');
await p.click('.sb-side-foot >> text=Modèles'); await attendre(200);
let o=await p.evaluate(()=>{ const m=document.querySelector('#modModal .modal'), l=[...m.querySelectorAll('.mo-l')]; const r=m.getBoundingClientRect();
  return {ouverte:document.getElementById('modModal').classList.contains('open'),noms:l.map(x=>x.querySelector('b').textContent),larg:r.left>=0&&r.right<=innerWidth&&m.scrollWidth<=m.clientWidth+1,haut:Math.min(...l.map(x=>x.offsetHeight)),
    src:[...m.querySelectorAll('.mo-s a')].map(a=>[a.href.startsWith('https://'),a.target,a.rel].join()),perso:l.filter(x=>/^modPrendre\('n:/.test(x.getAttribute('onclick'))).map(x=>x.textContent)}; });
chk('elle s\'ouvre depuis la liste des notes, avec treize modèles et les miens',o.ouverte&&o.noms.length===14&&['Journal du jour','Revue de la semaine','Bilan de l\'année','Objectif et obstacle','Après coup','Vider ma tête','Lecture ou cours'].every(x=>o.noms.includes(x)),o.noms);
chk('...rien hors de l\'écran sur téléphone, chaque ligne se touche',o.larg&&o.haut>=35,o); chk('chaque source est un vrai lien, ouvert à part',o.src.length===11&&o.src.every(x=>x==='true,_blank,noopener'),o.src);
chk('une note #modele devient un modèle ; #modeles ne compte pas',o.perso.length===1&&/Fiche de voyage/.test(o.perso[0]),o.perso);

console.log('=== 2. CHAQUE MODÈLE ===');
o=await p.evaluate(async()=>{ const r=[]; for(const m of MODELES.slice(1).flatMap(g=>g[1])){ const n=await modPrendre(m[0]); r.push([m[0],n.title===m[2]+' 2026-12-25',/^#[a-z]+\n\n/.test(n.content),n.icon===m[1],/undefined|null|NaN|\$\{/.test(n.content),(n.content.match(/^## /gm)||[]).length,noteMode,(document.getElementById('sbEdit')||{}).value===n.content]); } return r; });
chk('les huit modèles libres créent une note datée, étiquetée, prête à écrire',o.length===8&&o.every(x=>x[1]&&x[2]&&x[3]&&!x[4]&&x[5]>=2&&x[5]<=5&&x[6]==='edit'&&x[7]),o);
chk('...enregistrée dans la feuille',/Ma parade/.test((feuille('Objectif et obstacle 2026-12-25')||[])[2]),feuille('Objectif et obstacle 2026-12-25'));
o=await p.evaluate(async()=>{ const a=await modPrendre('apres'), c=await modPrendre('n:n2'), av=noteById('n2').content; return {a:a.title,c:c.title,t:c.content,ic:c.icon,av,m:/Nous sommes le 2027-06-23/.test(modTous().find(x=>x[0]==='avant')[5]())}; });
chk('le même modèle, deux fois le même jour : deux notes distinctes',o.a==='Après coup 2026-12-25 (2)',o.a); chk('mon modèle se copie sans son étiquette, et reste intact',o.c==='Fiche de voyage 2026-12-25'&&o.t==='#voyage\n\n## Où\n\n## Quand\n'&&o.ic==='🗾'&&/#modele/.test(o.av),o); chk('« et c\'est raté » se place six mois plus tard',o.m);

console.log('=== 3. LE JOURNAL DU JOUR ===');
o=await p.evaluate(async()=>{ await modPrendre('jour'); const n=noteByTitle(dailyTitle()), titres=()=>(n.content.match(/^## .*/gm)||[]).join(' | '); const r={t:titres()}; await sysRituelDuSoir(); r.apres=titres(); await captureToDaily('une idée en marchant'); r.fin=n.content.trim().split('\n').pop(); r.sous=n.content.lastIndexOf('## Au fil du jour')>n.content.indexOf('## Rituel du soir');
  n.content='#journal\n\n## Trois choses aujourd\'hui\n- [ ] A\n\n## Au fil du jour\n- 09:00 · déjà là\n'; await sysRituelDuSoir(); r.vieux=titres(); r.garde=/- \[ \] A/.test(n.content)&&/09:00 · déjà là\n?$/.test(n.content); return r; });
chk('trois choses, le soir, puis le fil du jour en dernier',o.t==='## Trois choses aujourd\'hui | ## Rituel du soir | ## Au fil du jour',o.t); chk('le rituel du soir ne se met pas deux fois',o.apres===o.t,o.apres);
chk('la capture tombe bien dans le fil du jour',/une idée en marchant$/.test(o.fin)&&o.sous,o.fin); chk('un journal d\'avant reçoit son rituel sans rien perdre, avant le fil du jour',o.vieux===o.t&&o.garde,o);

console.log('=== 4. LA SEMAINE, LE MOIS ===');
o=await p.evaluate(async()=>{ const r={}; await modPrendre('semaine'); const n=noteByTitle(weeklyTitle()); r.obj=/\*\*Mes objectifs, au 2026-12-25\*\*\n- Courir 10 km : 40 % · pour le 2027-03-01\n/.test(n.content)&&!/Déjà atteint/.test(n.content); r.si=/### Si ça coince/.test(n.content); r.vide=sysRevueVerifier(n);
  n.content=n.content.replace('### Les trois choses qui comptent\n- [ ] ','### Les trois choses qui comptent\n- [ ] Finir le dossier'); r.pose=sysRevueVerifier(n); const c=n.content; await modPrendre('semaine'); r.garde=noteByTitle(weeklyTitle()).content===c; r.mois=/### Objectifs, au 2026-12-25\n- Courir 10 km : 40 %/.test(monthlyTemplate()); return r; });
chk('la revue de semaine dit où en sont les objectifs en cours, et prévoit la parade',o.obj&&o.si,o); chk('l\'habitude se coche toujours dès qu\'une des trois choses est posée, pas avant',o.vide===false&&o.pose===true,o); chk('rouvrir la revue n\'écrase rien',o.garde); chk('la revue du mois porte aussi les objectifs',o.mois);

o=await p.evaluate(()=>[mdRender('- _(rien)_'),mdRender('un _mot_, puis nom_de_fichier_long'),mdRender('voir https://a.fr/x_y_z?q=_b_ ici')].join(' ~ '));
chk('« _(rien)_ » se lit en italique, un nom ou une adresse à tirets bas reste tel quel',/<li><em>\(rien\)<\/em><\/li>/.test(o)&&/un <em>mot<\/em>, puis nom_de_fichier_long/.test(o)&&/href="https:\/\/a\.fr\/x_y_z\?q=_b_"/.test(o),o);

console.log('=== 5. TRIMESTRE ET ANNÉE ===');
o=await p.evaluate(async()=>{ const q=(k,d)=>bilanPeriode(k,new Date(d+'T12:00')).titre; const r={t:['2026-12-25','2027-01-05','2027-01-20','2027-01-25','2027-03-31','2027-04-10'].map(d=>q('t',d)),a:['2026-12-25','2027-01-05','2027-02-28','2027-03-01'].map(d=>q('an',d)),p:bilanPeriode('t',new Date('2026-12-25T12:00'))};
  await modPrendre('trimestre'); r.tri=noteByTitle('Bilan 2026-T4').content; await modPrendre('an'); const n=noteByTitle('Bilan 2026'); r.an=n.content; n.content+='\nMON TEXTE'; await modPrendre('an'); r.garde=/MON TEXTE$/.test(noteByTitle('Bilan 2026').content)&&notes.filter(x=>x.title==='Bilan 2026').length===1; return r; });
chk('le trimestre qui se termine, ou qui vient de se terminer',o.t.join()==='Bilan 2026-T4,Bilan 2026-T4,Bilan 2026-T4,Bilan 2027-T1,Bilan 2027-T1,Bilan 2027-T1',o.t); chk('en janvier et février, l\'année est celle qui vient de finir',o.a.join()==='Bilan 2026,Bilan 2026,Bilan 2026,Bilan 2027',o.a);
chk('le trimestre compte ses tâches, mois par mois, et renvoie aux revues du mois',o.p.debut==='2026-10-01'&&o.p.fin==='2026-12-31'&&/\*\*3 tâches terminées\*\*\n- octobre : 2\n- décembre : 1\n/.test(o.tri)&&/\[\[Revue 2026-10 octobre\]\]/.test(o.tri)&&/Courir 10 km : 40 %/.test(o.tri),o.tri);
chk('l\'année compte tout, renvoie aux trimestres et regarde la suivante',/\*\*4 tâches terminées\*\*\n- août : 1\n/.test(o.an)&&/\[\[Bilan 2026-T4\]\]/.test(o.an)&&/## L'année 2027/.test(o.an),o.an); chk('un bilan écrit ne s\'écrase jamais',o.garde);

console.log('=== 6. COMPLÉTER UNE NOTE ===');
o=await p.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); openNote('n1'); await w(100); modOuvrir(true); const r={titre:document.getElementById('modTitre').textContent,noms:[...document.querySelectorAll('#modCorps .mo-l b')].map(x=>x.textContent)}; await modPrendre('decision'); await w(150); const n=noteById('n1'); r.c=n.content; r.nb=notes.length; r.champ=document.getElementById('sbEdit').value===n.content; r.id=noteCurId; r.hist=JSON.stringify(await Promise.resolve(typeof noteHist!=='undefined'?noteHist:'')).length;
  openNote(noteByTitle(dailyTitle()).id); await w(60); modOuvrir(true); await modPrendre('vider'); r.jour=(noteByTitle(dailyTitle()).content.match(/^## .*/gm)||[]).pop(); return r; });
chk('compléter ne propose ni journal ni revue, seulement ce qui s\'ajoute',o.titre==='COMPLÉTER LA NOTE'&&!o.noms.includes('Revue de la semaine')&&o.noms.includes('Décision')&&o.noms.includes('Fiche de voyage'),o); chk('le modèle se met à la suite, sans son étiquette, et le texte d\'avant reste',o.id==='n1'&&/^Une soupe\. #cuisine\n\n## La question/.test(o.c)&&!/#decision/.test(o.c)&&o.champ,o.c);
chk('...enregistré',/## La question/.test((feuille('Recettes')||[])[2]),feuille('Recettes')); chk('dans le journal, le fil du jour reste en dernier',o.jour==='## Au fil du jour',o.jour);
await p.evaluate(()=>newNote(null)); await attendre(250); const vide=await p.isVisible('#moVide'); await p.fill('#sbEdit','Bonjour'); await attendre(60); chk('une note vide propose un modèle, et se tait dès qu\'on écrit',vide&&await p.locator('#moVide').count()===0);
await p.evaluate(()=>newNote(null)); await attendre(250); await p.click('#moVide .lien'); await attendre(120); await p.click('#modCorps >> text=Lecture ou cours'); await attendre(250);
o=await p.evaluate(()=>[noteById(noteCurId).title,noteById(noteCurId).content.slice(0,24),!!document.getElementById('moVide'),document.getElementById('modModal').classList.contains('open')]); chk('...elle se remplit sur place, avec l\'étiquette',o[0]==='Nouvelle note'&&/^#lecture\n\n\*\*Source/.test(o[1])&&!o[2]&&!o[3],o);
await p.click('.sb-bar .menu-p>summary'); await attendre(60); chk('« ⋯ » d\'une note propose de la compléter, à l\'écran',await p.evaluate(()=>{ const m=document.querySelector('.sb-bar .menu-p>div'), r=m.getBoundingClientRect(); return /Compléter avec un modèle/.test(m.innerText)&&r.left>=0&&r.right<=innerWidth; }));

console.log('=== 7. LA RECHERCHE ===');
o=await p.evaluate(()=>{ const q=x=>cmdSearch(x).map(y=>y.label||y.title||y.t||JSON.stringify(y)).filter(y=>/Modèle/.test(y)); return [q(''),q('woop'),q('pre-mortem'),q('resolutions'),q('modele').length]; });
chk('la palette trouve un modèle par son nom courant, sans s\'alourdir au repos',o[0].length<=1&&/Objectif et obstacle/.test(o[1].join())&&/Avant de me lancer/.test(o[2].join())&&/Bilan de l'année/.test(o[3].join())&&o[4]>=10,o);
await b.close(); bilan(R,errs);
})().catch(e=>{ console.log('❌ PLANTÉ :',String(e).slice(0,900)); process.exit(1); });
