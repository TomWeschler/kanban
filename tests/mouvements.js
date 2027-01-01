// ── Les mouvements en images : reconnaître le nom, montrer le geste, conseiller ──
// Toutes les données sont inventées.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, auj=iso(new Date()), SPORT=path.join(__dirname,'../sport');
const NOMS={'Presse horizontale **3×10** @100kg':'presse','Presse épaules':'developpe-epaules','Kettlebell goblet squat 10kg':'goblet','Squat':'squat','Squat au poids du corps 3×15':'squat','Front squat':'squat-avant','Squat barre':'squat-barre','Squat bulgare':'','Fentes sautées':'','Fentes marchées':'fentes','Fentes haltères':'fentes-halteres',
  'Rameur 500m allure soutenue':'rameur','5 min rameur ou vélo, allure facile':'rameur','Rameur lent + étirements épaules/dos':'rameur','Marche lente + étirements quadris/dos':'','Mobilité hanches + épaules':'','Vélo 20 min':'','Développé':'','Développé (machine ou haltères) **3×10**':'developpe-couche-machine','Développé couché':'developpe-couche-machine','Développé couché haltères':'developpe-couche-halteres','Développé incliné machine':'developpe-incline',
  'Développé militaire':'developpe-epaules','Développé épaules haltères':'developpe-epaules-haltere','Tirage vertical / lat pulldown':'tirage-vertical','Tirage horizontal machine':'tirage-horizontal','Rowing kettlebell unilatéral 10 kg':'rowing-kettlebell','Rowing haltère':'rowing-haltere','Rowing barre':'rowing-barre','Tractions assistées':'tractions',
  'Soulevé de terre':'souleve-de-terre','Soulevé de terre roumain haltères':'souleve-roumain','Hip thrust':'pont-fessier','Leg curl allongé':'leg-curl-allonge','Extension de jambes':'extension-jambes','Extension triceps poulie':'triceps-poulie','Triceps à la corde':'triceps-corde','Mollets debout':'mollets-debout','Mollets à la presse':'mollets-presse',
  'Pompes':'pompes','Pompes piquées':'pompes-piquees','Pompes serrées':'pompes-serrees','Dips sur chaise':'dips-chaise','Dips':'dips-barres','Curl marteau':'curl-marteau','Curl biceps haltères':'curl-halteres','Curl biceps poulie':'curl-poulie','Élévations latérales haltères':'elevations-laterales','Écarté machine':'ecarte-poulie',
  'Gainage planche 3×30s':'planche','Planche latérale':'gainage-lateral','Mountain climbers':'','Relevé de genoux':'releve-genoux','Relevé de genoux suspendu':'releve-genoux-suspendu','Relevé de jambes':'releve-jambes','Crunch':'crunch','Crunch machine':'crunch-machine','Objectif : finir en moins de 30 min':'','':''};
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR}), ctx=await b.newContext({viewport:{width:390,height:844},locale:'fr-FR',timezoneId:'Europe/Paris',deviceScaleFactor:process.env.CAPTURE?2:1});
const C=classeur({tasks:[['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by','quand','ou']],habits:[['id','title','frequency','reward_eur','category','active']],habits_log:[['id','habit_id','date','reward_eur','category','niveau']],
  sport_plan:[['date','type','duration_min','title','content','bonus'],[auj,'Muscu','30','Séance maison','# Bloc 1, 60 s de repos\n- Kettlebell goblet squat **2×12** @10kg\n- Gainage planche **2×30s**\n- Écarté machine **2×12**\n- Étirements des cuisses','']],
  sport_log:[['date','status','exercises','feeling','weight_kg','comment','bonus_done']],metrics:[['id','date','key','value','note','updated_at']],metric_defs:[['key','label','unit','color','target','direction','cadence','icon','active','updated_at']]});
await C.brancher(ctx);
const p=await ctx.newPage(), errs=[], pris=[]; p.on('pageerror',e=>errs.push(String(e).split('\n')[0])); p.on('request',r=>{ if(r.url().includes('/sport/'))pris.push(r.url().split('/sport/')[1]); });
const attendre=ms=>p.waitForTimeout(ms), photo=async(nom,h)=>{ if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+nom+'.png',fullPage:!!h}); };
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof coCommencer==='function');
await p.evaluate(async()=>{ document.getElementById('authScreen').style.display='none'; window.sysRapportAuto=()=>{}; { const o0=modalOuvre; window.modalOuvre=id=>{ if(!/^sys/.test(id))o0(id); }; } accessToken='T'; cfg.spreadsheetId='S'; try{ sysAnnonce=()=>{}; }catch(e){}
  await Promise.all([loadFromSheets(),loadHabits(),loadHabitsLog()]); await loadMetrics(); switchPage('seance'); });
await p.waitForSelector('#sportToday .mv img'); await attendre(400); await p.evaluate(()=>{ clearUndo(); document.querySelectorAll('.modal-bg.open').forEach(m=>modalFerme(m.id)); });

// ── Le nom mène au bon geste, ou à rien ──
const t=await p.evaluate(N=>({vu:Object.fromEntries(Object.keys(N).map(n=>[n,(mvDe(n)||[,''])[1]])),exos:Object.values(CO_EXOS).filter(x=>!mvDe(x[0])).map(x=>x[0]),lignes:MV.filter(m=>m[1]).map(m=>({i:m[1],r:m[2],c:m[3],e:m[5]}))}),NOMS);
const faux=Object.keys(NOMS).filter(n=>t.vu[n]!==NOMS[n]).map(n=>`${n} → ${t.vu[n]||'rien'}`); chk(`les noms écrits librement mènent au bon geste (${Object.keys(NOMS).length})`,!faux.length,faux);
chk('tous les exercices du coach ont leur geste',!t.exos.length,t.exos);
const im=fs.readdirSync(SPORT).filter(f=>f.endsWith('.webp')).map(f=>f.slice(0,-5)); chk('chaque geste a son image, chaque image son geste',t.lignes.every(l=>im.includes(l.i))&&im.every(i=>t.lignes.some(l=>l.i===i))&&new Set(t.lignes.map(l=>l.i)).size===t.lignes.length,im.filter(i=>!t.lignes.some(l=>l.i===i)));
chk('deux ou trois conseils par geste, courts',t.lignes.every(l=>l.c.length>=2&&l.c.length<=3&&l.c.every(c=>c.length<=95)),t.lignes.filter(l=>l.c.some(c=>c.length>95)).map(l=>l.i));
const poids=im.reduce((s,f)=>s+fs.statSync(path.join(SPORT,f+'.webp')).size,0); chk('la base reste légère : moins d\'un mégaoctet',poids<1048576,Math.round(poids/1024)+' Ko');
const tailles=await p.evaluate(async()=>{ const o=[]; for(const m of MV)if(m[1]){ const i=new Image(); i.src=mvSrc(m); await i.decode().catch(()=>{}); if(!i.naturalWidth||Math.abs(i.naturalWidth/i.naturalHeight/2-m[2])>0.02)o.push(m[1]); } return o; }); chk('les images s\'ouvrent, à la largeur annoncée',!tailles.length,tailles);

// ── La page Séance, au téléphone ──
const V=()=>p.evaluate(()=>{ const r=[...document.querySelectorAll('#sportToday .sp-ex-row')]; return {n:r.length,mv:r.map(x=>x.querySelectorAll('.mv img').length),h:r.map(x=>Math.round((x.querySelector('.mv')||{getBoundingClientRect:()=>({height:0})}).getBoundingClientRect().height)),vus:r.map(x=>{ const c=x.querySelector('.mv-c'); return !!(c&&c.checkVisibility({contentVisibilityAuto:true,visibilityProperty:true})); }),large:document.documentElement.scrollWidth-innerWidth,haut:[...document.querySelectorAll('#sportToday .mv-i>span')].every((s,i,l)=>i%2||Math.abs(s.getBoundingClientRect().top-l[i+1].getBoundingClientRect().top)<2)}; });
let v=await V(); chk('deux positions sous chaque exercice connu, rien sous les autres',v.n===4&&v.mv.join()==='2,2,2,0',v); chk('petites et côte à côte, sans dérouler les conseils',v.h.every(h=>h<=80)&&v.vus.every(x=>!x)&&v.haut,v); chk('la page ne déborde pas',v.large<=0,v.large);
await photo('seance');
await p.click('#sportToday .sp-ex-row:nth-of-type(1) .mv summary'); await attendre(150); v=await V(); const g1=await p.textContent('#sportToday .sp-ex-row .mv-c'); chk('toucher le geste l\'agrandit et montre les conseils',v.vus[0]&&v.h[0]>200&&/talons au sol/.test(g1),[v.h,g1]);
await p.click('#sportToday .sp-ex-row .sp-ex-status'); await attendre(150); v=await V(); chk('cocher l\'exercice ne referme pas le geste',v.vus[0]&&!v.vus[1],v.vus);
await p.evaluate(()=>{ document.querySelectorAll('#sportToday .mv').forEach(d=>d.open=true); }); await attendre(150); v=await V(); const et=await p.evaluate(()=>[...document.querySelectorAll('#sportToday .mv i')].map(i=>i.textContent)); chk('la planche montre aussi l\'erreur à éviter',et.includes('À tenir')&&et.includes('À éviter : bassin qui tombe'),et); chk('une image d\'un autre matériel le dit',/Dessin à la poulie/.test(await p.textContent('#sportToday'))); chk('tout ouvert, rien ne déborde',v.large<=0,v.large);
chk('les dessins sont crédités',/Everkinetic, CC BY-SA 4\.0/.test(await p.textContent('.mv-o'))); await photo('ouverts',1);

// ── La séance guidée ──
await p.evaluate(()=>{ sportExDraft={}; return coCommencer(); }); await attendre(300);
const G=()=>p.evaluate(()=>{ const c=document.getElementById('coGuideCorps'), o=c.closest('.co-g'), i=c.querySelectorAll('.mv img'); return {t:c.textContent.replace(/\s+/g,' '),img:i.length,src:i.length?i[0].getAttribute('src'):'',conseils:!!c.querySelector('.mv-c'),deborde:o.scrollHeight-o.clientHeight,large:o.scrollWidth-o.clientWidth}; });
let g=await G(); chk('première série : le geste et les conseils',/Série 1 sur 2/.test(g.t)&&/goblet/.test(g.src)&&g.img===2&&g.conseils,g); chk('...tout tient sur l\'écran du téléphone',g.deborde<=0&&g.large<=0,g); await photo('guide1');
await p.evaluate(()=>coSerie(true)); await attendre(120); g=await G(); chk('au repos avant la même chose : pas de redite',/Repos/.test(g.t)&&!g.img,g);
await p.evaluate(()=>coRetour()); await attendre(120); g=await G(); chk('deuxième série : le geste seul',/Série 2 sur 2/.test(g.t)&&g.img===2&&!g.conseils,g); await photo('guide2');
await p.evaluate(()=>coSerie(true)); await attendre(120); g=await G(); chk('au repos avant un nouvel exercice : il se prépare',/Ensuite : Gainage planche/.test(g.t)&&/planche/.test(g.src)&&g.conseils&&g.deborde<=0,g); await photo('repos');
await p.evaluate(()=>coRetour()); await attendre(120); g=await G(); chk('la planche, au chronomètre, tient aussi à l\'écran',/secondes à tenir/.test(g.t)&&g.img===2&&g.deborde<=0,g); await photo('guide3');
await p.setViewportSize({width:375,height:667}); await attendre(150); g=await G(); chk('sur un petit téléphone, rien ne sort en largeur',g.large<=0,g); await photo('petit'); await p.setViewportSize({width:1400,height:950}); await attendre(150); g=await G(); chk('sur PC, tout tient',g.deborde<=0&&g.large<=0,g); await photo('guide_pc');
await p.evaluate(()=>{ modalFerme('coGuide'); coG=null; localStorage.removeItem('kanban_mv'); mvOuverts.clear(); renderSportToday(); }); await attendre(200); await photo('seance_pc');

// ── Sans réseau, et la base rangée une fois pour toutes ──
await p.setViewportSize({width:390,height:844});
await ctx.route('**/sport/*.webp*',r=>r.abort()); await p.evaluate(()=>{ const m=MV.find(x=>x[1]==='goblet'); m[1]='absente'; renderSportToday(); }); await attendre(400); v=await V(); chk('image introuvable : les conseils restent, pas de cadre vide',v.mv[0]===0&&v.vus[0],v); await p.evaluate(()=>{ MV.find(x=>x[1]==='absente')[1]='goblet'; }); await ctx.unroute('**/sport/*.webp*');
const rg=await p.evaluate(async()=>{ const n=[], f0=window.fetch; localStorage.removeItem('kanban_mv'); window.fetch=u=>{ n.push(String(u)); return Promise.resolve(new Response('x')); }; Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{controller:{}}}); mvRanger.fait=0; await mvRanger(); const un=n.length; mvRanger.fait=0; await mvRanger(); window.fetch=f0; return {un,deux:n.length,ok:n.every(u=>/^sport\/[a-z-]+\.webp\?i=\d+$/.test(u)),k:localStorage.getItem('kanban_mv')}; }); chk('toute la base se range dans l\'appareil, une seule fois',rg.un===im.length&&rg.deux===rg.un&&rg.ok&&rg.k==='1',rg);
await b.close(); bilan(R,errs);
})().catch(e=>{ bilan(R,[]); console.log('❌ arrêt : '+e.stack.split('\n').slice(0,6).join(' ')); process.exit(1); });
