// ── La vitesse, et ce qu'elle ne doit pas coûter ───────────────────────────
// Ouvrir depuis l'appareil et relire derrière : l'écran arrive avant Google. Ces
// épreuves vérifient les deux faces — rien n'attend, et rien de ce qui est fait
// pendant ces secondes ne se perd. Puis le service worker, sur un vrai serveur
// qui change de version en cours de route.
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS='1';
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const jour=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const T=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by'];
const dodo=ms=>new Promise(f=>setTimeout(f,ms));
const errs=[];
// L'identification de Google, imitée : le jeton arrive après `ms`.
const gis=ms=>`window.google={accounts:{oauth2:{initTokenClient:o=>({requestAccessToken(){ window.JETONS=(window.JETONS||0)+1; setTimeout(()=>o.callback({access_token:'T',expires_in:3599}),${ms}); }})}}};`;

(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const feuilles=()=>({
  tasks:[T,['1','Payer la cantine','x','4',jour(0),jour(-5),'','','Perso','','','0',''],['2','Arroser','x','2',jour(0),jour(-9),'','','Perso','','','0',''],['3','Ranger','x','2',jour(0),jour(-9),'','','Perso','','','0','']],
  habits:[['id','title','frequency','reward_eur','category','active'],['11','Marcher','daily','0.5','Santé','TRUE'],['12','Lire','daily','0.5','Esprit','TRUE']],
  habits_log:[['id','habit_id','date','reward_eur','category','niveau'],['l1','11',jour(-1),'0.5','Santé',''],['l2','12',jour(-1),'0.5','Esprit','']],
  notes:[['id','title','content','tags','parent_id','icon','pinned','status','created_at','updated_at','gx','gy'],['n1','Une note','Texte','','','','0','active',jour(-1),jour(-1),'','']]});
// Un appareil : son classeur, un Google qui met `lent` ms à répondre, un jeton après `jeton` ms.
const appareil=async({lent=120,jeton=500,O=feuilles()}={})=>{
  const ctx=await b.newContext({viewport:{width:1300,height:900},locale:'fr-FR',timezoneId:'Europe/Paris',serviceWorkers:'block'});
  const C=classeur(O), X={lent,refus:null};
  await C.brancher(ctx);
  await ctx.route(/^https:\/\/sheets\.googleapis\.com\//,async rt=>{ const u=rt.request().url(); if(X.refus&&X.refus.test(u))return rt.fulfill({status:500,headers:{'access-control-allow-origin':'*'},body:'{}'}); await dodo(X.lent); await rt.fallback(); });
  await ctx.route('https://accounts.google.com/gsi/client',rt=>rt.fulfill({contentType:'text/javascript',body:gis(jeton)}));
  await ctx.addInitScript(()=>{ window.VOILES=0; document.addEventListener('DOMContentLoaded',()=>{ const o=document.getElementById('loadOverlay'); new MutationObserver(()=>{ if(o.style.display==='flex')VOILES++; }).observe(o,{attributes:true,attributeFilter:['style']}); }); });
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
  const ouvrir=async()=>{ await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); };
  const pret=()=>p.waitForFunction(()=>accessToken&&!lectureBase&&tachesLues,null,{timeout:15000});
  return {ctx,C,X,p,ouvrir,pret};
};
const titres=j=>j.filter(x=>/fields=sheets\.properties\.title/.test(x)).length;

const suite1=async()=>{
  const A=await appareil(), {C,p}=A;
  await A.ouvrir(); await p.waitForFunction(()=>window.VOILES>0,null,{timeout:8000}); await A.pret();
  chk('Tout premier lancement, rien sur l\'appareil : le voile dit d\'attendre, puis s\'efface',await p.evaluate(()=>document.getElementById('loadOverlay').style.display!=='flex'&&document.querySelectorAll('#board .card').length===3));
  await p.waitForFunction(()=>cartesLoaded&&notesLoaded&&localStorage.getItem('kanban_onglets'),null,{timeout:12000});
  const n1=titres(C.journal); chk('Premier lancement : la liste des onglets n\'est redemandée qu\'après en avoir créé',n1<=3,n1+' demandes');
  // Fermer l'appli puis la rouvrir : le jeton part avec l'onglet, les copies restent.
  await p.evaluate(()=>sessionStorage.clear()); C.journal.length=0; await A.ouvrir();
  let x=await p.evaluate(()=>({cartes:document.querySelectorAll('#board .card').length,jeton:!!accessToken,ecran:getComputedStyle(document.getElementById('authScreen')).display}));
  chk('Ensuite, le Board est là avant même la connexion',x.cartes===3&&!x.jeton&&x.ecran==='none',x);
  await p.evaluate(()=>{ window.MARQUE=document.querySelector('#board .card'); }); await A.pret(); await dodo(300);
  const n2=titres(C.journal), i1=C.journal.findIndex(x=>/fields=sheets\.properties\.title/.test(x)), i2=C.journal.findIndex(x=>/ranges=systeme|ranges=[a-z_]+!.*ranges=/.test(x));
  chk('...et les lectures partent sans attendre la liste des onglets, demandée une fois au plus',n2<=1&&i2>=0,[n2,i1,i2]);
  x=await p.evaluate(()=>({v:VOILES,meme:document.contains(MARQUE)}));
  chk('...sans aucun voile, et sans redessiner quand rien n\'a changé',x.v===0&&x.meme,x);
  await dodo(3200);
  x=await p.evaluate(async()=>{ switchPage('brain'); const v=VOILES; return {v,lues:notesLoaded,cartes:cartesLoaded}; });
  chk('Les pages lourdes sont lues d\'avance : les notes s\'ouvrent sans voile',x.v===0&&x.lues&&x.cartes,x);
  // Recharger garde le jeton.
  await p.reload({waitUntil:'domcontentloaded'}); await A.pret();
  x=await p.evaluate(()=>({j:window.JETONS||0,s:!!sessionStorage.getItem('kanban_jeton'),l:!!localStorage.getItem('kanban_jeton')}));
  chk('Recharger ne repasse pas par la connexion Google ; le jeton reste dans l\'onglet, jamais sur l\'appareil',x.j===0&&x.s&&!x.l,x);
  await p.evaluate(()=>logout()); chk('Se déconnecter l\'efface',await p.evaluate(()=>!sessionStorage.getItem('kanban_jeton')&&!accessToken));
  await A.ctx.close();
};

const suite2=async()=>{
  const A=await appareil({jeton:700,lent:250}), {C,p}=A, lg=(o,id)=>(C.O[o]||[]).find(l=>l[0]===String(id))||[];
  await A.ouvrir(); await A.pret(); await dodo(900); await p.evaluate(()=>sessionStorage.clear());
  // Pendant que l'appli est fermée, un autre appareil change deux tâches et en ajoute une.
  lg('tasks',2)[1]='Arroser les plantes'; C.O.tasks.push(['9','Venue d\'ailleurs','x','3',jour(0),jour(0),'','','','','','0','']);
  await A.ouvrir();
  // Avant la connexion : une tâche renommée, une créée, une supprimée, une habitude cochée.
  await p.evaluate(()=>{ const t=allTasks.find(t=>String(t.id)==='1'); t.title='Payer la cantine et le bus'; allTasks.push({...t,id:77,title:'Écrite trop tôt'}); allTasks=allTasks.filter(t=>String(t.id)!=='3'); tasks=allTasks.filter(t=>!t.completed_at); persist(); toggleHabit(12,td()); toggleHabit(12,td()); });
  await A.pret(); await dodo(2600);
  const ids=C.O.tasks.slice(1).filter(l=>l[0]).map(l=>l[0]+':'+l[1]).sort().join(' | ');
  chk('Une tâche changée avant la connexion n\'est plus écrasée par la lecture',lg('tasks',1)[1]==='Payer la cantine et le bus'&&/77:Écrite trop tôt/.test(ids),ids);
  chk('...une tâche supprimée ne revient pas',!/3:Ranger/.test(ids),ids);
  chk('...et ce qu\'un autre appareil a fait entre-temps est gardé',/2:Arroser les plantes/.test(ids)&&/9:Venue d'ailleurs/.test(ids),ids);
  const J=C.O.habits_log.filter(l=>l[0]); chk('Une habitude cochée trop tôt attend le journal : cochée une fois, rien d\'effacé',J.length===4&&J.filter(l=>l[1]==='12'&&l[2]===jour(0)).length===1,J.map(l=>l.slice(0,3)));
  // Pendant la lecture elle-même, dans un tableau : la réponse, déjà vieille, ne doit pas l'effacer.
  const x=await p.evaluate(async()=>{ const T=tableaux.livres; await T.mettre({id:'z0',titre:'Avant'}); const l=tableauxCharger(['livres']); const e=T.mettre({id:'z1',titre:'Pendant'}); await Promise.all([l,e]); return T.lignes.map(y=>y.titre).join(); });
  chk('Une ligne écrite pendant une relecture n\'est pas effacée par elle',/Pendant/.test(x)&&/Avant/.test(x),x);
  // Deux écritures croisées de la même ligne.
  await p.evaluate(()=>Promise.all([sheetBatchUpsert('livres',[['k1','a']]),sheetBatchUpsert('livres',[['k1','b']])]));
  const k=C.O.livres.filter(l=>l[0]==='k1'); chk('Un ajout et sa correction immédiate font une seule ligne, la dernière gagne',k.length===1&&k[0][1]==='b',k);
  await A.ctx.close();
};

const suite3=async()=>{
  const A=await appareil({jeton:100}), {C,p}=A;
  await A.ouvrir(); await A.pret(); await dodo(3500); await p.evaluate(()=>sessionStorage.clear());
  // Un onglet effacé à la main : la liste retenue est fausse.
  delete C.O.notes; C.journal.length=0; await A.ouvrir(); await A.pret();
  await p.evaluate(()=>loadNotes()); chk('Un onglet supprimé à la main : la liste retenue est oubliée, l\'onglet recréé',!!C.O.notes&&await p.evaluate(()=>notesLoaded),Object.keys(C.O).length+' onglets');
  // Google ne dit pas quels onglets existent : ne rien croire absent.
  await p.evaluate(()=>{ sheetTitresOublie(); notesLoaded=false; }); C.journal.length=0; A.X.refus=/fields=sheets/;
  await p.evaluate(()=>loadNotes().catch(()=>{})); A.X.refus=null;
  chk('Sans la liste des onglets, l\'appli n\'écrit rien par-dessus',!C.journal.some(x=>/^(PUT|POST)/.test(x)),C.journal);
  // Google refuse les lectures : l'écran garde ce qu'il montre.
  await p.evaluate(()=>loadGoals()); A.X.refus=/values/;
  const gd=await p.evaluate(async()=>{ notes=[{id:'n8',title:'Gardée',status:'active',content:'',tags:''}]; goals=[{id:'g8',title:'Gardé',status:'active'}]; sportPlans=[{date:td(),type:'Marche'}]; notesLoaded=goalsLoaded=sportLoaded=false; await Promise.all([loadNotes(),loadGoals(),loadSportData()]); const r=[notes.length&&notes[0].title,goals.length&&goals[0].title,sportPlans.length]; notesLoaded=goalsLoaded=sportLoaded=false; return r; });
  A.X.refus=null; await p.evaluate(()=>Promise.all([loadNotes(),loadGoals(),loadSportData()]));
  chk('Lecture refusée : notes, objectifs et séances affichés restent en place',gd.join()==='Gardée,Gardé,1',gd);
  // Le navigateur bloque la fenêtre de Google.
  await p.evaluate(()=>sessionStorage.clear()); await A.ctx.unroute('https://accounts.google.com/gsi/client');
  await A.ctx.route('https://accounts.google.com/gsi/client',rt=>rt.fulfill({contentType:'text/javascript',body:`window.google={accounts:{oauth2:{initTokenClient:o=>({requestAccessToken(){ setTimeout(()=>window.LAISSER?o.callback({access_token:'T',expires_in:3599}):o.error_callback({type:'popup_failed_to_open'}),150); }})}}};`}));
  await A.ouvrir(); await p.evaluate(()=>{ allTasks.find(t=>String(t.id)==='2').title='Arrosé sans connexion'; persist(); }); await dodo(900);
  const bl=await p.evaluate(()=>({attend:sessionVient,texte:document.body.innerText.includes('Se reconnecter')||[...document.querySelectorAll('button')].some(b=>/Se reconnecter/.test(b.textContent)&&b.offsetParent)}));
  await p.evaluate(()=>{ window.LAISSER=1; startAuth(); }); await A.pret(); await dodo(2200);
  chk('Fenêtre Google bloquée : l\'appli propose de se reconnecter, et ce qui a été changé part ensuite',!bl.attend&&bl.texte&&C.O.tasks.some(l=>l[1]==='Arrosé sans connexion'),[bl,C.O.tasks.map(l=>l[1])]);
  // Les cartes : l'écran d'abord.
  A.X.lent=700; let x=await p.evaluate(async()=>{ switchPage('cartes'); if(!cartesLoaded)await loadCartes(); caOuvrir(null); document.getElementById('caNom').value='Carte d\'essai'; caEnregistrer(); await new Promise(f=>requestAnimationFrame(()=>setTimeout(f,0))); return document.getElementById('caSections').textContent.includes('Carte d\'essai'); });
  const ecrite=()=>(C.O.cartes||[]).filter(l=>l[2]==='Carte d\'essai').length; const tot=ecrite();
  await dodo(3200); chk('Une carte ajoutée s\'affiche avant que Google ait répondu, puis s\'écrit une fois',x&&tot===0&&ecrite()===1,[x,tot,ecrite()]);
  x=await p.evaluate(()=>({a:caCaseImage('base1/58'),b:caCaseImage('sv3pt5/6'),hd:caCaseImage('base1/58','hd'),fr:caCaseImage('me55/12'),sans:caCaseImage('sm75/10')}));
  chk('Les vignettes de cases viennent en WebP, la grande image et les extensions sans WebP comme avant',x.a==='https://assets.tcgdex.net/en/base/base1/58/low.webp'&&x.b==='https://assets.tcgdex.net/en/sv/sv03.5/006/low.webp'&&x.hd==='https://images.pokemontcg.io/base1/58_hires.png'&&/\/fr\/me\/30th\/012\/low/.test(x.fr)&&x.sans==='https://images.pokemontcg.io/sm75/10.png',x);
  x=await p.evaluate(()=>{ const i=document.createElement('img'), d=document.createElement('div'); d.append(i); i.src=caCaseImage('sv3pt5/6'); caImgRepli(i); const u=i.src; caImgRepli(i); return [u,d.children.length]; });
  chk('...une vignette absente se rabat sur l\'autre source, puis s\'efface',x[0]==='https://images.pokemontcg.io/sv3pt5/6.png'&&x[1]===0,x);
  await A.ctx.close();
};

// ── Le service worker ──
const suite4=async()=>{
  const V=/const APP_VERSION\s*=\s*'([^']+)'/.exec(fs.readFileSync('app.js','utf8'))[1], S={v:V,vieux:false,vus:[],coupe:false};
  const srv=http.createServer((q,r)=>{ const f=decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'); S.vus.push(f); if(S.coupe)return r.destroy();
    let c; try{ c=fs.readFileSync(path.join('.',f)); }catch(e){ r.writeHead(404); return r.end(); }
    if(/\.(html|js|json)$/.test(f)&&S.v!==V&&!(S.vieux&&/index\.html$/.test(f)))c=c.toString().split(V).join(S.v);
    r.writeHead(200,{'Content-Type':{html:'text/html',js:'text/javascript',json:'application/json',webp:'image/webp',png:'image/png',woff2:'font/woff2',txt:'text/plain'}[f.split('.').pop()]||'application/octet-stream','Cache-Control':'no-cache'}); r.end(c); }).listen(0,'127.0.0.1');
  await new Promise(f=>srv.once('listening',f)); const U=`http://127.0.0.1:${srv.address().port}/`;
  const ctx=await b.newContext({viewport:{width:1200,height:800},locale:'fr-FR'}); let imgs=0;
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(String(e).split('\n')[0])); let charges=0; p.on('domcontentloaded',()=>charges++);
  await p.goto(U); await p.evaluate(()=>navigator.serviceWorker.ready); await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:15000}); await dodo(500);
  S.vus=[]; await p.goto(U+'index.html'); await dodo(400);
  chk('Rouvrir l\'appli ne redemande ni la page ni le code au réseau',!S.vus.some(f=>/index\.html|app\.js/.test(f))&&await p.evaluate(()=>typeof render==='function'),S.vus.join());
  // Intercepter le réseau coupe le cache du navigateur : seulement le temps des images.
  const https=/^https:/;
  await ctx.route(https,rt=>{ if(/tcgdex/.test(rt.request().url())){ imgs++; return rt.fulfill({contentType:'image/png',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync('icon-192.png')}); } return rt.abort(); });
  let x=await p.evaluate(async()=>{ const un=()=>new Promise(f=>{ const i=new Image(); i.onload=()=>f(1); i.onerror=()=>f(0); i.src='https://assets.tcgdex.net/en/base/base1/58/low.webp?x='+Math.random().toString().slice(2,3)*0; }); const a=await un(); await new Promise(f=>setTimeout(f,300)); const c=await caches.open('kanban-images'); return [a,(await c.keys()).length]; });
  await p.goto(U+'index.html'); const avant=imgs; x.push(await p.evaluate(()=>new Promise(f=>{ const i=new Image(); i.onload=()=>f(1); i.onerror=()=>f(0); i.src='https://assets.tcgdex.net/en/base/base1/58/low.webp?x=0'; })));
  chk('Une image de carte se télécharge une fois, puis vient de l\'appareil',x[0]===1&&x[1]===1&&x[2]===1&&imgs===avant,[x,avant,imgs]);
  await ctx.unroute(https);
  await p.goto(U+'wallpapers/README.txt'); await p.goto(U); chk('Une autre page du dossier ne prend jamais la place de l\'appli',await p.evaluate(()=>typeof APP_VERSION==='string'));
  // Le serveur a la nouvelle version, sauf la page : ne pas mélanger.
  S.v='v99.0.0'; S.vieux=true; await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>{})); await dodo(1500);
  await p.goto(U); chk('Publication à moitié arrivée : l\'ancienne version continue, entière',await p.evaluate(()=>APP_VERSION)===V&&(await p.evaluate(()=>caches.keys())).filter(k=>/shell/.test(k)).join()!=='');
  S.vieux=false; charges=0; S.vus=[]; await p.evaluate(()=>{ sessionStorage.clear(); swLastCheck=0; return swCheck(); }).catch(()=>{});
  await p.waitForFunction(()=>typeof APP_VERSION==='string'&&APP_VERSION==='v99.0.0',null,{timeout:15000}).catch(()=>{}); await dodo(2500);
  x=await p.evaluate(async()=>({v:APP_VERSION,k:(await caches.keys()).sort()}));
  chk('Nouvelle version : prise d\'elle-même, en un ou deux chargements',x.v==='v99.0.0'&&charges<=2,[x.v,charges]);
  chk('...les anciennes copies partent, les images et les polices restent',x.k.join()==='kanban-assets,kanban-images,kanban-shell-v99.0.0',x.k);
  chk('...les dessins, eux, ne se retéléchargent pas',S.vus.filter(f=>f==='/icones.js').length===0,S.vus.filter(f=>/icones/.test(f)).length+' fois');
  S.coupe=true; await p.goto(U).catch(()=>{}); chk('Serveur injoignable : l\'appli s\'ouvre quand même',await p.evaluate(()=>typeof render==='function'&&APP_VERSION).catch(()=>0)==='v99.0.0');
  await ctx.close(); srv.close();
};
for(const f of [suite1,suite2,suite3,suite4])await f().catch(e=>chk('La suite '+f.name+' va au bout',false,String(e).split('\n')[0]));
await b.close(); bilan(R,errs);
})();
