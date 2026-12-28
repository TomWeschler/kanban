// ── L'interface épurée : rien ne déborde, rien n'est écrasé, rien n'est perdu ──
// Sur téléphone, page par page : pas d'élément hors de l'écran, pas de rangée
// aplatie (les onglets des Finances l'ont été, invisibles et sans erreur).
// Puis ce qui a été plié : les menus « ⋯ », les volets des fenêtres, la liste des notes.
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const jour=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return iso(d); };
const T=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by','quand','ou'];
const N=['id','title','content','tags','parent_id','icon','pinned','status','created_at','updated_at','gx','gy'];
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:390,height:844},locale:'fr-FR',timezoneId:'Europe/Paris',isMobile:true,hasTouch:true});
const C=classeur({tasks:[T,['1','Tâche simple','','3',jour(0),jour(-3),'','','','','','0','','',''],['2','Tâche détaillée','','3',jour(1),jour(-3),'','Voir [[Recettes]]','','weekly','','0','','','']],
  habits:[['id','title','frequency','reward_eur','category','active'],['12','Lire','daily','0.5','Esprit','TRUE']],habits_log:[['id','habit_id','date','reward_eur','category','niveau']],
  goals:[['id','parent_id','horizon','category','title','description','progress','reward','status','target_date','icon','checkpoints','level','reward_eur'],['g1','','','Santé','Courir 10 km','','10','','active',jour(60),'','','1','0'],['g2','','','Esprit','Lire douze livres','Un par mois','10','','active',jour(90),'','','1','0']],
  papiers:[['id','titre','type','echeance','preavis','tous','reference','lieu','montant','notes','statut','updated_at'],['1','Passeport','Identité',jour(10),'30','120','','','','','actif',''],['2','Assurance','Assurance',jour(200),'30','12','AB-1','','','','actif','']],
  notes:[N,['n1','Recettes','Une soupe. #cuisine','','','🍲','','',jour(-9),jour(-2),'',''],['n2','Voyage','Voir [[Recettes]]','','','🗾','','',jour(-8),jour(-1),'','']],
  nba_saisons:[['id','nom','mise_depart','debut','fin','notes','created_at','updated_at','protection'],['s1','2026-27','200',jour(-60),jour(180),'','','','']],
  jarvis_config:[['cle','valeur','updated_at']]});
await C.brancher(ctx);
const p=await ctx.newPage(); const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
const attendre=ms=>p.waitForTimeout(ms), quand=(f,a)=>p.waitForFunction(f,a,{timeout:8000}).then(()=>true,()=>false);
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof plusVolet==='function');
await p.evaluate(async([auj])=>{ window.sysFenetre=()=>{}; window.sysRapportAuto=()=>{}; accessToken='T'; cfg.spreadsheetId='S'; document.getElementById('authScreen').style.display='none';
  await Promise.all([loadFromSheets(),loadHabits(),loadHabitsLog(),loadGoals(),tableauxCharger(['papiers','proches'])]); document.getElementById('loadOverlay').style.display='none';
  const fr=j=>j.split('-').reverse().join('/');
  finComptes=[['Compte','INIT',auj.slice(0,4)],['Compte Courant','1500',''],['Livret A','2000','']]; finDepenses=[['Date','Description','Montant','Type','Compte','Mois'],...[...Array(40)].map((_,i)=>[fr(auj),'Ligne '+i,'-10','Courses','Compte Courant',''])]; finLoaded=true; window.loadFinancesData=async()=>{};
  cryptoLoaded=true; cryptoTrades=['ADA','SOL','ADA'].map((s,i)=>({idx:i,date:auj+' 10:00:00',dateClose:auj+' 18:00:00',symbol:s,action:'',price:10+i,colD:4,colF:5,net:i?3:-2,pct:i?2:-1,invested:0,colM:0,posFinale:null})); cryptoTradesAll=cryptoTrades.slice(); window.loadCryptoData=async()=>{}; },[jour(0)]);

console.log('=== 0. CHAQUE PAGE EN FICHE DÉFILE ===');
{ const l=await p.evaluate(async()=>{ const r=[]; for(const P of document.querySelectorAll('.page:has(>.fi-wrap)')){ switchPage(P.id.slice(4)); await new Promise(f=>setTimeout(f,150)); const z=document.createElement('div'); z.style.height='3000px'; P.firstElementChild.append(z); P.scrollTop=1e6; const b=z.getBoundingClientRect().bottom, h=P.getBoundingClientRect().bottom; r.push([P.id,P.scrollTop>1000&&b<=h+1]); z.remove(); P.scrollTop=0; } return r; });
  chk('Jarvis, Culture, Papiers, Proches : le bas de la page s\'atteint',l.length>=5&&l.every(x=>x[1]),l); }
console.log('=== 1. PAGE PAR PAGE, SUR TÉLÉPHONE ===');
for(const g of ['board','today','habits','jarvis','seance','sport','objectifs','metrics','papiers','proches','finances','crypto','cartes','nba','brain','jp']){
  await p.evaluate(g=>switchPage(g),g); await attendre(450);
  const o=await p.evaluate(()=>{ document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id)); document.getElementById('loadOverlay').style.display='none';
    const P=document.getElementById('page'+curPage), nom=e=>(e.id||String(e.className.baseVal||e.className)||e.tagName).slice(0,40);
    const defile=e=>{ for(let q=e.parentElement;q&&q!==P;q=q.parentElement)if(/auto|scroll|hidden/.test(getComputedStyle(q).overflowX))return true; return false; };
    const tous=[...P.querySelectorAll('*')].filter(e=>e.offsetParent&&!e.closest('svg,.pg-bg'));
    return {vide:P.innerText.trim().length<10, dehors:curPage==='board'?[]:tous.filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!defile(e)).slice(0,4).map(nom),
      ecrase:tous.filter(e=>/auto|scroll|hidden/.test(getComputedStyle(e).overflowY)&&!/^(TEXTAREA|SELECT|INPUT)$/.test(e.tagName)&&e.clientHeight<60&&e.scrollHeight>e.clientHeight+4&&e.innerText.trim()).slice(0,4).map(e=>`${nom(e)} ${e.clientHeight}/${e.scrollHeight}`)}; });
  chk(`« ${g} » : rien hors de l'écran, rien d'écrasé`,!o.vide&&!o.dehors.length&&!o.ecrase.length,o);
}
await p.evaluate(()=>switchPage('finances')); await attendre(300);
chk('Finances : les onglets se voient et se touchent',await p.evaluate(()=>[...document.querySelectorAll('#finVues button')].filter(x=>x.getBoundingClientRect().height>20).length>=4));

await p.evaluate(()=>switchPage('objectifs')); await attendre(300);
chk('Objectifs : chaque carte entière, sur la largeur',await p.evaluate(()=>{ const l=[...document.querySelectorAll('.gl-card')].map(x=>x.getBoundingClientRect()); return l.length===2&&l.every(r=>r.left>=0&&r.right<=innerWidth&&r.width>300); }));
console.log('=== 2. LES NOTES : LA LISTE, PUIS LA NOTE ===');
await p.evaluate(()=>{ noteCurId=null; switchPage('brain'); }); await attendre(400);
const vu=s=>p.evaluate(s=>{ const e=document.querySelector(s); return !!e&&!!e.offsetParent&&e.getBoundingClientRect().height>0; },s);
chk('la page s\'ouvre sur la liste',await vu('#sbTree')&&!await vu('#sbBody'));
await p.click('.sb-row:has-text("Voyage")'); await attendre(150); chk('une note touchée s\'ouvre, seule',await vu('#sbBody')&&!await vu('#sbTree')&&/Recettes/.test(await p.textContent('#sbBody')));
await p.click('.sb-infos>summary'); await attendre(80); chk('ses liens et ses dates sont dessous',/Recettes/.test(await p.innerText('#sbInfosB'))&&/Créée le/.test(await p.innerText('#sbInfosB')));
await p.click('.sb-bar .sb-btn:has-text("Écrire")'); await attendre(100); chk('un seul bouton écrit, puis relit',await vu('#sbEdit')); await p.click('.sb-bar .sb-btn:has-text("Lire")'); await attendre(100); chk('...et la note se relit',await vu('#sbRead'));
await p.click('.sb-bar .menu-p>summary'); await attendre(60);
chk('« ⋯ » garde les quatre gestes de la note, à l\'écran',await p.evaluate(()=>{ const m=document.querySelector('.sb-bar .menu-p>div'), r=m.getBoundingClientRect(); return ['Note enfant','Joindre','Versions','Supprimer'].every(x=>m.innerText.includes(x))&&r.left>=0&&r.right<=innerWidth; }));
await p.click('.sb-retour'); await attendre(80); chk('le retour ferme le menu et ramène à la liste',await vu('#sbTree')&&!await vu('#sbBody'));
await p.click('.sb-side-foot .menu-p>summary'); await attendre(60);
chk('le graphe et l\'export sont dans « ⋯ », à l\'écran',await p.evaluate(()=>{ const m=document.querySelector('.sb-side-foot .menu-p>div'), r=m.getBoundingClientRect(); return ['Graphe','Exporter'].every(x=>m.innerText.includes(x))&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth; }));
await p.click('#sbSearch'); await attendre(60); chk('il se ferme quand on touche ailleurs',await p.evaluate(()=>!document.querySelector('.sb-side-foot .menu-p').open));
await p.evaluate(()=>newNote(null)); await attendre(300); chk('une nouvelle note s\'ouvre pour écrire, pas la liste',await vu('#sbEdit')&&!await vu('#sbTree'));
await p.evaluate(()=>deleteNote()); await attendre(400); chk('supprimée, on revient à la liste',await vu('#sbTree')&&!await vu('#sbBody'));

console.log('=== 3. LES FENÊTRES : L\'ESSENTIEL, LE RESTE PLIÉ ===');
const fen=(code,modal,plus)=>p.evaluate(async([code,modal,plus])=>{ document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id)); await (0,eval)(code); await new Promise(r=>setTimeout(r,120)); const m=document.querySelector('#'+modal+' .modal'), d=document.querySelector(plus), pied=m.querySelector('.modal-footer');
  return {ouvert:d.open,dedans:[...m.querySelectorAll('.modal-footer button')].filter(x=>x.offsetParent).every(x=>x.getBoundingClientRect().right<=m.getBoundingClientRect().right)&&pied.scrollWidth<=pied.clientWidth+1,h:m.scrollHeight}; },[code,modal,plus]);
let o=await fen('nouvelleTache()','taskModal','#fPlus'); chk('nouvelle tâche : les détails sont pliés, la fenêtre tient à l\'écran',!o.ouvert&&o.h<600,o);
o=await fen('openModal(1)','taskModal','#fPlus'); chk('tâche simple : pliés aussi, tous les boutons dans le cadre',!o.ouvert&&o.dedans,o);
o=await fen('openModal(2)','taskModal','#fPlus'); chk('tâche avec notes et récurrence : le volet s\'ouvre tout seul',o.ouvert&&o.dedans,o);
await p.selectOption('#fCol','Demain'); chk('« Pour » règle l\'échéance',await p.inputValue('#fDue')===jour(1),await p.inputValue('#fDue'));
await p.fill('#fBlock','le devis'); await p.evaluate(()=>saveTask()); await quand(()=>tasks.some(t=>t.blocked_by==='le devis'));
chk('ce qui est dans le volet s\'enregistre, le reste ne bouge pas',await p.evaluate(()=>{ const t=tasks.find(x=>x.id===2); return t.blocked_by==='le devis'&&t.recurrence==='weekly'&&t.notes==='Voir [[Recettes]]'; }));
o=await fen('openHabitModal()','habitModal','#hfPlus'); chk('habitude : le moment et la version mini pliés',!o.ouvert&&o.dedans,o);
o=await fen('openGoalModal(null)','goalModal','#gfPlus'); chk('nouvel objectif : cinq champs, le reste plié',!o.ouvert&&o.h<600&&o.dedans,o);
o=await fen("openGoalModal('g1')",'goalModal','#gfPlus'); chk('objectif sans détail : plié',!o.ouvert&&o.dedans,o);
o=await fen("openGoalModal('g2')",'goalModal','#gfPlus'); chk('objectif avec une description : ouvert',o.ouvert,o);
await p.selectOption('#gfSrc','seances'); chk('il avance tout seul : la progression à la main disparaît',!await vu('#gfProgress')); await p.selectOption('#gfSrc',''); chk('...et revient',await vu('#gfProgress'));
await p.evaluate(()=>{ closeGoalModal(); switchPage('papiers'); }); await quand(()=>FICHES.papiers.T.lignes.length===2); await p.evaluate(()=>renderFiches('papiers')); await attendre(100);
chk('papiers : les gestes seulement quand l\'échéance approche',await p.evaluate(()=>[...document.querySelectorAll('#fi_papiers .fi-r')].map(x=>x.querySelectorAll('.clo-b').length).join())==='2,0');
chk('...pas de recherche pour deux lignes',!await vu('#fi_papiers .fi-q'));
o=await fen("openFiche('papiers','1')",'fiModal','#fiCorps .m-plus'); chk('papier sans référence : volet plié',!o.ouvert&&o.dedans,o); o=await fen("openFiche('papiers','2')",'fiModal','#fiCorps .m-plus'); chk('papier avec référence : ouvert',o.ouvert,o);
await p.fill('#fi_c_montant','douze'); await p.evaluate(()=>{ document.querySelector('#fiCorps .m-plus').open=false; saveFiche(); }); await attendre(80); chk('une faute dans le volet l\'ouvre et y mène',await p.evaluate(()=>document.querySelector('#fiCorps .m-plus').open&&document.activeElement.id==='fi_c_montant')); await p.evaluate(()=>closeFiche());

console.log('=== 4. AU DOIGT, ET SUR TABLETTE ===');
// L'en-tête a poussé la loupe, « + TÂCHE » et « ⋯ » hors de l'écran entre 641 et 1 140 px : tablette debout, téléphone couché.
const LARG=[[360,640],[641,900],[768,1024],[844,390],[1024,768],[1140,800],[1180,820]], sort=[], petits=[], textes=[], perdus=[];
for(const [w,h] of LARG){ await p.setViewportSize({width:w,height:h}); for(const g of ['board','today','habits','seance','objectifs','finances','cartes','nba','brain','jp']){ await p.evaluate(g=>switchPage(g),g); await attendre(130);
  const o=await p.evaluate(()=>{ document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id));
    // Des compteurs et des raccourcis bien remplis : c'est là que ça débordait.
    if(document.getElementById('hStats').innerHTML)document.getElementById('hStats').innerHTML=['EN RETARD 12','À FAIRE 134','✓ 15','HABITUDES 12/13','ACTIVITÉ 17'].map(x=>`<span class="hstat go">${x}</span>`).join('');
    if(curPage==='board')document.getElementById('projShortcuts').innerHTML='ABCDEF'.split('').map(x=>`<button class="btn-theme">+ PROJET ${x}</button>`).join('');
    const P=document.getElementById('page'+curPage), nom=e=>(e.id||String(e.className)||e.tagName).slice(0,30), r=e=>e.getBoundingClientRect();
    const haut=e=>{ const a=getComputedStyle(e,'::after'), t=parseFloat(a.top); return r(e).height+(a.position==='absolute'&&t<0?-t-parseFloat(a.bottom):0); };
    const vus=[...P.querySelectorAll('*')].filter(e=>e.offsetParent&&r(e).width&&!e.closest('svg,.pg-bg')&&(d=>!d||e.closest('summary')===d.querySelector(':scope>summary'))(e.closest('details:not([open])')));
    const defile=e=>{ for(let q=e.parentElement;q&&q!==P;q=q.parentElement)if(/auto|scroll|hidden/.test(getComputedStyle(q).overflowX))return true; return false; };
    return {tete:[...document.querySelectorAll('.header-right>button,.more-wrap>button')].filter(e=>r(e).width&&(r(e).right>innerWidth||r(e).left<0)).map(nom), n:[...document.querySelectorAll('.header-right>button,.more-wrap>button')].filter(e=>r(e).width).length,
      dehors:curPage==='board'?[]:vus.filter(e=>r(e).right>innerWidth+1&&!defile(e)).slice(0,3).map(nom),
      petit:vus.filter(e=>e.matches('button,summary,span[onclick],i[onclick],a[onclick]')&&!e.matches('.sig-txt')&&!e.disabled&&haut(e)<27).slice(0,3).map(e=>nom(e)+' '+Math.round(haut(e))),
      texte:vus.filter(e=>[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim().length>1)&&parseFloat(getComputedStyle(e).fontSize)>0&&parseFloat(getComputedStyle(e).fontSize)<8.5).slice(0,3).map(e=>nom(e)+' '+getComputedStyle(e).fontSize)}; });
  const ou=`${w} ${g} : `; if(o.tete.length||o.n<3)sort.push(ou+o.tete+' '+o.n); if(o.dehors.length)perdus.push(ou+o.dehors); if(o.petit.length)petits.push(ou+o.petit); if(o.texte.length)textes.push(ou+o.texte); } }
chk('la loupe, « + TÂCHE » et « ⋯ » à l\'écran, à sept largeurs',!sort.length,sort.slice(0,5)); chk('rien hors de l\'écran, à sept largeurs',!perdus.length,perdus.slice(0,5));
chk('chaque bouton se touche (27 px au moins, zone comprise)',!petits.length,petits.slice(0,6)); chk('aucun texte sous 8,5 px',!textes.length,textes.slice(0,6));
await p.setViewportSize({width:768,height:1024}); await p.evaluate(()=>{ switchPage('board'); toggleMoreMenu(new Event('click')); }); await attendre(150);
chk('tablette : le menu « ⋯ » s\'ouvre dans l\'écran',await p.evaluate(()=>{ const m=document.getElementById('moreMenu').getBoundingClientRect(); return m.width>0&&m.left>=0&&m.right<=innerWidth; }));
console.log('=== 5. LIRE SANS EFFORT ===');
await p.setViewportSize({width:390,height:844});
await p.evaluate(j=>{ tasks.push(...[['91','Classer les factures de novembre et de décembre',j[0],'Perso'],['92','Relire le contrat',j[1],'Un projet au nom long']].map(([id,title,due_date,project])=>({id:+id,title,importance:3,due_date,created_at:j[0],completed_at:'',notes:'',project,recurrence:'',checklist:'',snoozes:0,blocked_by:'',quand:'',ou:''}))); switchPage('board'); render(); },[jour(0),jour(1)]); await attendre(250);
// Le titre se mesure mot à mot : l'étiquette du projet en cachait la fin.
const dessous=q=>q.evaluate(()=>[...document.querySelectorAll('#board .card')].filter(c=>c.querySelector('.card-tag')).map(c=>{ const g=document.createRange(); g.selectNodeContents(c.querySelector('.card-title')); const t=c.querySelector('.card-tag').getBoundingClientRect(); return [...g.getClientRects()].some(r=>r.right>t.left+1&&r.left<t.right&&r.bottom>t.top+1&&r.top<t.bottom-1); }));
o=await dessous(p); chk('Board : l\'étiquette du projet ne recouvre jamais le titre',o.length===2&&!o.some(Boolean),o);
chk('Board : pas d\'échéance qui répète le titre de la colonne',await p.evaluate(()=>!/AUJ\.|DEMAIN/.test([...document.querySelectorAll('#board .card')].map(c=>c.textContent).join())));
chk('Board au téléphone : une colonne vide laisse voir la suivante',await p.evaluate(()=>[...document.querySelectorAll('#board .column')].every(c=>c.querySelector('.col-empty')?c.offsetWidth<150:c.offsetWidth>300)));
await p.click('#board .card[data-id="91"] .card-title'); await attendre(150); chk('toucher une carte l\'ouvre',await p.evaluate(()=>!!document.querySelector('.modal-bg.open')&&/factures/.test(document.getElementById('fTitle').value))); await p.evaluate(()=>document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id)));
await p.evaluate(()=>switchPage('today')); await attendre(350);
o=await p.evaluate(()=>({t:Math.min(...[...document.querySelectorAll('#tdTasks .td-row .td-lbl')].map(x=>x.offsetWidth)),cap:document.querySelector('.cap').offsetHeight-document.getElementById('capIn').offsetHeight}));
chk('Aujourd\'hui au téléphone : le titre a la place de se lire',o.t>=190,o); chk('la phrase du jour : pas de cadre vide autour',o.cap<8,o);
await p.evaluate(()=>switchPage('finances')); await attendre(200); chk('Argent : les cinq onglets tiennent sur le téléphone',await p.evaluate(()=>{ const l=[...document.querySelectorAll('#subTabs .subtab')].map(x=>x.getBoundingClientRect().right); return l.length===5&&Math.max(...l)<=innerWidth; }));
chk('les montants et les dates s\'écrivent à la française',await p.evaluate(()=>[eur(18),eur(0.5),eur(-1234.5),jourCourt('2027-12-31')].join('|').replace(/\s/g,' '))==='18 €|0,50 €|−1 234,50 €|31 déc. 2027');
// Un texte discret reste un texte : 4,5 de contraste au moins sur les cartes, dans chaque thème.
o=await p.evaluate(()=>{ const avant=document.documentElement.dataset.theme, L=h=>{ const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4); return .2126*v[0]+.7152*v[1]+.0722*v[2]; }, bas=[];
  const l=['eveil','default','brutalist','tokyo','sumi','carbon','neon','solarized','nord','forest','matrix']; for(const t of l){ document.documentElement.dataset.theme=t; const c=getComputedStyle(document.documentElement), a=L(c.getPropertyValue('--text-dim').trim()), f=L(c.getPropertyValue('--surface2').trim()), k=(Math.max(a,f)+.05)/(Math.min(a,f)+.05); if(!(k>=4.5))bas.push(t+' '+k.toFixed(1)); } if(avant)document.documentElement.dataset.theme=avant; else delete document.documentElement.dataset.theme; return bas; });
chk('le texte discret se lit dans les onze thèmes',!o.length,o);
// Sur PC : le même plancher qu'au doigt, et les tâches à côté de la quête, pas dessous.
await p.setViewportSize({width:1440,height:900}); await p.evaluate(()=>{ switchPage('today'); }); await attendre(500);
o=await p.evaluate(()=>{ const r=i=>document.getElementById(i).getBoundingClientRect(), t=r('tdTasks'), s=r('sysBox'); return {t:[t.top,t.right].map(Math.round),s:[s.top,s.left].map(Math.round),n:document.getElementById('sysBox').children.length}; });
chk('PC : les tâches du jour en haut, à gauche de la quête',o.n>0&&o.t[0]===o.s[0]&&o.t[1]<o.s[1]&&o.t[0]<450,o);
await p.evaluate(()=>switchPage('board')); await attendre(250); o=await dessous(p); chk('PC : l\'étiquette ne recouvre pas non plus le titre',o.length===2&&!o.some(Boolean),o);
const fins=[]; for(const g of ['board','today','habits','sport','objectifs','metrics','finances','crypto','brain','jp']){ await p.evaluate(g=>switchPage(g),g); await attendre(200); fins.push(...await p.evaluate(()=>[...document.querySelectorAll('header *,#subTabs *,.page.active *')].filter(e=>e.offsetParent&&!e.closest('svg')&&[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim().length>1)&&parseFloat(getComputedStyle(e).fontSize)<9.9).map(e=>`${curPage} ${e.id||e.className} ${getComputedStyle(e).fontSize}`).slice(0,3))); }
chk('PC : aucun texte sous 9,9 px',!fins.length,fins.slice(0,6));
await b.close(); bilan(R,errs);
})();
