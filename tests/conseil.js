// ── Finances : le comptable et le conseiller ──────────────────────────────
// Clôture, abonnements, plan de la paie, bilan, simulations, répartition et
// impôts. Toutes les données sont INVENTÉES ; l'horloge est fixée au 24
// décembre 2026, le classeur est simulé, rien ne sort de la page.
// Lancer : python3 -m http.server 8899 --bind 127.0.0.1, puis node tests/conseil.js
const {chromium}=require('playwright');
const NAVIGATEUR=process.env.PW_CHROME||['/opt/pw-browsers/chromium','/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(x=>require('fs').existsSync(x));
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,d]);
const FR=j=>j.split('-').reverse().join('/'), MOIS=['JAN','FEV','MARS','AVR','MAI','JUIN','JUILL','AOUT','SEPT','OCT','NOV','DEC'];
const COMPTES=[['Compte','INIT','2026'],['Compte Courant','1500',''],['Livret A','2000',''],['PEA','4000',''],['PEE','9000',''],['Crypto','800',''],['Winamax','50','']];
const DEP=[['Date','Description','Montant','Type','Compte','Mois']];
const L=(j,d,m,t,c='Compte Courant')=>DEP.push([FR(j),d,String(m).replace('.',','),t,c,`26 ${+j.slice(5,7)} ${MOIS[+j.slice(5,7)-1]}`]);
for(let m=1;m<=12;m++){ const k=`2026-${String(m).padStart(2,'0')}`, dec=m===12;
  L(`${k}-03`,'Loyer',-700,'Loyer'); L(`${k}-05`,'EDF',-60,'Logement'); L(`${k}-12`,'Netflix',m>=10?-15.99:-13.49,'Abonnement');
  L(`${k}-08`,'Courses',-(180+m*3),'Courses'); L(`${k}-15`,'Restaurant',-(m===11?210:90+m),'Sortie'); L(`${k}-18`,'Coiffeur',m%2?-28:-25,'Coiffeur');
  if(m>=9)L(`${k}-20`,'Salle de sport',-29.9,'Sport');
  if(m>=2&&m<=6)L(`${k}-09`,'Vieux magazine',-6.5,'Abonnement');
  L(`${k}-02`,'Virement Livret',-150,'Interne'); L(`${k}-02`,'Virement Livret',150,'Interne','Livret A');
  if(!dec)L(`${k}-27`,'Salaire',2100,'Salaire'); }
L('2026-04-14','Assurance moto',-240,'Assurance'); L('2026-06-10','Intéressement',1200,'Int/Particip','PEE');
L('2026-07-15','Voyage',-600,'Voyage'); L('2026-09-02','Achat crypto',200,'Interne','Crypto'); L('2026-09-02','Achat crypto',-200,'Interne');
L('2026-10-10','Retrait crypto',-400,'Interne','Crypto'); L('2026-10-10','Retrait crypto',400,'Interne');

const ouvrir=async(b,o={})=>{
  const ctx=await b.newContext({viewport:o.vue||{width:1300,height:900},hasTouch:!!o.tel,locale:'fr-FR',timezoneId:'Europe/Paris'}), p=await ctx.newPage(), errs=[];
  p.on('pageerror',e=>errs.push(String(e).split('\n')[0])); await p.clock.setFixedTime(new Date(o.quand||'2026-12-24T10:00:00'));
  await p.route(/^https:\/\/accounts\.google\.com\//,r=>r.abort()); await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof fcRendre==='function');
  await p.evaluate(([c,d])=>{ document.getElementById('authScreen').style.display='none'; document.getElementById('loadOverlay').style.display='none';
    window.toast=(t,k)=>{ (window.dits=window.dits||[]).push(t); }; window.saveToSheets=async()=>true; allTasks=[]; refreshActive();
    finComptes=c; finDepenses=d; finLoaded=true; cartesLoaded=true; cartes=[]; cartesVendues=[]; cryptoLoaded=true; cryptoTrades=[]; switchPage('finances'); },[COMPTES,DEP]);
  await p.waitForTimeout(150); return {p,errs,ctx};
};
const vue=async(p,v)=>{ await p.evaluate(v=>fcAller(v),v); await p.waitForTimeout(80); };

(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR}); const errs=[]; let x;
const {p,errs:e1}=await ouvrir(b); errs.push(e1);

// ── Les vues ──
x=await p.evaluate(()=>({o:[...document.querySelectorAll('#finVues button')].map(b=>b.textContent),t:!document.getElementById('finBanner').hidden,f:document.getElementById('fcPage').hidden}));
chk('La page s\'ouvre sur le Tableau, les vues au-dessus',x.o[0]==='Tableau'&&x.o.includes('Abonnements')&&x.t&&x.f,JSON.stringify(x));
await vue(p,'abos');
x=await p.evaluate(()=>({t:document.getElementById('finBanner').hidden,f:!document.getElementById('fcPage').hidden,a:document.getElementById('finAnnees').offsetHeight}));
chk('Une autre vue remplace le Tableau',x.t&&x.f&&x.a===0,JSON.stringify(x));

// ── Ce qui revient ──
x=await p.evaluate(()=>Object.fromEntries(fcAbos().map(r=>[r.nom,[r.genre,r.periode,r.montant,r.parAn,r.fini,r.hausse&&r.hausse.de,r.prochaine]])));
chk('Netflix : abonnement mensuel, au dernier prix',JSON.stringify(x.Netflix)==='["abo","mois",-15.99,191.88,false,null,"2027-01-12"]',JSON.stringify(x.Netflix));
chk('Le loyer et EDF : des charges fixes',x.Loyer&&x.Loyer[0]==='charge'&&x.EDF&&x.EDF[0]==='charge',JSON.stringify([x.Loyer,x.EDF]));
chk('La salle de sport revient : à classer',x['Salle de sport']&&x['Salle de sport'][0]==='autre',JSON.stringify(x['Salle de sport']));
chk('Les courses et le restaurant n\'en sont pas',!x.Courses&&!x.Restaurant,Object.keys(x).join());
chk('Un abonnement qui ne passe plus est terminé',x['Vieux magazine']&&x['Vieux magazine'][4]===true,JSON.stringify(x['Vieux magazine']));
chk('Ni la paie ni les virements internes',!x.Salaire&&!x['Virement Livret'],Object.keys(x).join());
x=await p.evaluate(()=>{ const h=(l,j)=>fcRecurrents(l,j).map(r=>[r.nom,r.montant,r.periode,r.hausse&&r.hausse.a]), d=(date,desc,amount,cat='Abonnement')=>({date,desc,amount,cat,compte:'Compte Courant',mois:''});
  return {hausse:h([d('2026-09-12','Musique',-9.99),d('2026-10-12','Musique',-9.99),d('2026-11-12','Musique',-11.99)],'2026-11-20'),
    an:h([d('2025-11-03','Nom de domaine',-12,'Divers'),d('2026-11-04','Nom de domaine',-12.5,'Divers')],'2026-11-20'),
    deux:h(['09','10','11'].flatMap(m=>[d(`2026-${m}-04`,'Google',-1.99),d(`2026-${m}-19`,'Google',-9.99)]),'2026-11-25'),
    seul:fcRecurrents([d('2026-11-12','Essai',-5)],'2026-11-20').map(r=>r.sur)}; });
chk('Une hausse de prix se voit',x.hausse[0]&&x.hausse[0][3]===11.99,JSON.stringify(x.hausse));
chk('Un paiement annuel est reconnu à sa deuxième année',x.an[0]&&x.an[0][2]==='an',JSON.stringify(x.an));
chk('Deux abonnements chez le même marchand restent deux',x.deux.length===2&&x.deux.map(y=>y[1]).sort().join()==='-1.99,-9.99',JSON.stringify(x.deux));
chk('Vu une seule fois : montré, sans certitude',x.seul[0]===false,JSON.stringify(x.seul));

x=await p.evaluate(()=>{ const d=(date,desc,amount,cat='Divers')=>({date,desc,amount,cat,compte:'Compte Courant',mois:''}), h=(l,j='2026-12-24')=>fcRecurrents(l,j).map(r=>[r.nom,r.periode,r.parAn,r.genre,r.n,r.prochaine]);
  return {sem4:h(['08-19','09-16','10-14','11-11','12-09'].map(j=>d('2026-'+j,'Danse',-40))),trou:h(['07-24','08-25','10-26','11-25'].map(j=>d('2026-'+j,'Voiture',-300,'Voiture'))),fois:h(['09-01','10-02','11-02','12-01'].map(j=>d('2026-'+j,'Vélo',-100,'Shopping'))),
    impot:h(['08-25','09-25','10-26','11-25'].map((j,i)=>d('2026-'+j,'Impôts',-(400+i*60),'Impôts'))),libelle:h([d('2026-11-03','Abonnement Boutique',-9),d('2026-11-10','Abonnement Boutique',-13),d('2026-12-03','Abonnement Boutique',-9),d('2026-12-10','Abonnement Boutique',-13)]),
    hasard:h([d('2026-10-02','Bricolage',-40),d('2026-10-28','Bricolage',-40),d('2026-12-04','Bricolage',-40)])}; });
chk('Toutes les quatre semaines : treize fois par an',x.sem4[0]&&x.sem4[0][1]==='sem4'&&x.sem4[0][2]===520&&x.sem4[0][5]==='2027-01-06',JSON.stringify(x.sem4));
chk('Une mensualité qui saute un mois reste une charge',x.trou[0]&&x.trou[0][1]==='mois'&&x.trou[0][3]==='charge',JSON.stringify(x.trou));
chk('Un achat en plusieurs fois n\'est pas un abonnement',x.fois[0]&&x.fois[0][3]==='fois'&&x.fois[0][4]===4,JSON.stringify(x.fois)); chk('Un impôt mensuel varie, et reste une charge',x.impot[0]&&x.impot[0][3]==='charge',JSON.stringify(x.impot));
chk('« Abonnement » dans le libellé suffit, dès deux fois',x.libelle.length===2&&x.libelle.every(y=>y[3]==='abo'),JSON.stringify(x.libelle)); chk('Trois achats au hasard ne font pas une charge',!x.hasard.length,JSON.stringify(x.hasard));

// ── Garder, résilier ──
x=await p.evaluate(async()=>{ const r=fcAbos().find(a=>a.nom==='Netflix'); await fcAboDecider(r.cle,'resilie'); const t=allTasks.find(t=>/Résilier/.test(t.title));
  return {t:t&&{n:t.title,d:t.due_date,p:t.project,c:t.notes},k:[...document.querySelectorAll('.fc-k .fin-an-kpi-v')].map(e=>e.textContent),r:document.querySelector('.fc-r.res b').textContent}; });
chk('« Je résilie » crée une tâche une semaine avant, sans montant',x.t&&x.t.n==='Résilier Netflix'&&x.t.d==='2027-01-05'&&x.t.p==='Perso'&&!/\d/.test(x.t.n+x.t.c),JSON.stringify(x.t));
chk('L\'économie annuelle s\'affiche',/192/.test(x.k[2])&&x.r==='Netflix',JSON.stringify(x));
x=await p.evaluate(async()=>{ const r=fcAbos().find(a=>a.nom==='Netflix'); await runUndo(); await new Promise(r=>setTimeout(r,50)); return {t:allTasks.length,d:(FC_ABO.trouver(r.cle)||{}).decision||''}; });
chk('Annuler retire la tâche et la décision',x.t===0&&x.d==='',JSON.stringify(x));
x=await p.evaluate(async()=>{ const r=fcAbos().find(a=>a.nom==='Netflix'); await FC_ABO.mettre({id:r.cle,nom:'Netflix',decision:'resilie',le:'2026-10-20'}); const v=fcAbos().find(a=>a.nom==='Netflix').encore, s=[]; fcSignaux((id,c,t)=>s.push(c+' '+t)); fcRedessiner();
  const h=document.querySelector('.fc-r.res').textContent, p=document.querySelector('#finVues .fc-p'); await FC_ABO.retirer(r.cle); fcRedessiner(); return {v,s,h,p:p&&p.textContent}; });
chk('Résilié mais toujours prélevé : signal, ligne et pastille',x.v===1&&x.s.some(t=>/^rouge Netflix/.test(t))&&/toujours prélevé/.test(x.h)&&x.p==='1',JSON.stringify(x));
chk('Le signal ne dit aucun montant',!x.s.some(t=>/\d/.test(t)),x.s.join());
await p.evaluate(()=>{ document.querySelector('#fcPage form').closest('details').open=true; }); await p.fill('#fcAN','Impôt fictif'); await p.fill('#fcAM','120,50'); await p.fill('#fcAD','2026-03-01'); await p.evaluate(()=>document.querySelector('#fcPage form').requestSubmit()); await p.waitForTimeout(60);
x=await p.evaluate(()=>fcAbos().filter(r=>r.main).map(r=>[r.nom,r.montant,r.parAn,r.prochaine]));
chk('Un abonnement ajouté à la main, sa date reportée d\'un an',JSON.stringify(x)==='[["Impôt fictif",-120.5,120.5,"2027-03-01"]]',JSON.stringify(x));
await p.evaluate(async()=>{ await fcAboRetirer(fcAbos().find(r=>r.main).cle); clearUndo(); });
await p.evaluate(async()=>{ await fcAboGenre(fcAbos().find(r=>r.nom==='Salle de sport').cle,'abo'); });
x=await p.evaluate(()=>fcAbos().find(r=>r.nom==='Salle de sport').genre); chk('Le classement choisi est gardé',x==='abo',x);

// ── La clôture ──
await vue(p,'mois');
x=await p.evaluate(()=>({d:fcCloDate,t:document.querySelector('#fcClo .fin-box-ttl').textContent,c:[...document.querySelectorAll('#fcClo>.fc-r .fc-n b')].map(e=>e.textContent),s:fcSoldes('2026-11-30').find(c=>c.nom==='Livret A').solde}));
chk('La clôture propose la fin du mois dernier',x.d==='2026-11-30'&&/novembre 2026/i.test(x.t),JSON.stringify(x)); chk('Les comptes disponibles d\'abord, les placements dans un volet',x.c.join()==='Compte Courant,Livret A',x.c.join()); chk('Le solde à une date : le départ plus les mouvements',x.s===3650,String(x.s));
x=await p.evaluate(()=>[fcMoisClos('2026-12-03'),fcMoisClos('2026-11-30'),fcMoisClos('2026-12-20')]); chk('Un relevé du 3 clôt le mois d\'avant',x.join()==='2026-11,2026-11,2026-12',x.join());
const solde=await p.evaluate(()=>fcSoldes('2026-11-30').find(c=>c.nom==='Compte Courant').solde);
await p.fill('#fcC_Compte_Courant',String(solde).replace('.',',')); await p.press('#fcC_Compte_Courant','Tab'); await p.waitForTimeout(80);
x=await p.evaluate(()=>({e:document.querySelector('#fcClo .fc-e').textContent,f:document.activeElement.id,h:fcCloEtat('2026-11').etat})); chk('Le bon solde : juste, et le champ suivant garde la main',/juste/.test(x.e)&&x.f==='fcC_Livret_A'&&x.h==='ok',JSON.stringify(x));
await p.evaluate(v=>fcCloNoter('Compte Courant',v),String(solde-60).replace('.',',')); await p.waitForTimeout(60);
x=await p.evaluate(()=>document.querySelector('#fcClo .fc-r').textContent); chk('Un écart s\'affiche avec ses pistes',/−60,00/.test(x),x.slice(0,300));

// Chaque faute laisse une trace différente.
x=await p.evaluate(()=>{ const d=(date,desc,amount,compte='CC')=>({date,desc,amount,compte,cat:'x',mois:''}), base=[d('2026-11-04','Pain',-3.2),d('2026-11-10','Livre',-18.5),d('2026-11-29','Train',-42),d('2026-11-29','Taxi',-17.3)];
  const s=(plus,ecart,rec)=>(fcSuspects({tx:base.concat(plus),compte:'CC',date:'2026-11-30',depuis:'2026-10-31',ecart,recurrents:rec||[]})[0]||{});
  return {double:s([d('2026-11-15','Resto',-25),d('2026-11-16','Resto',-25)],25).g,attente:s([],42).g,signe:s([d('2026-11-12','Prime',-50)],100).g,ailleurs:s([d('2026-11-12','Cadeau',-33,'Livret')],-33).g,
    absent:s([],-60,[{compte:'CC',periode:'mois',nom:'EDF',montant:-60,prochaine:'2026-11-05',cat:'Logement'}]),apres:s([d('2026-12-02','Loyer',-700)],-700).g,virgule:s([],-166.5).g,chiffres:s([],-63).g,deux:s([],59.3).l.length,rien:fcSuspects({tx:base,compte:'CC',date:'2026-11-30',depuis:'2026-10-31',ecart:-1.37,recurrents:[]}).length,juste:fcSuspects({tx:base,compte:'CC',date:'2026-11-30',depuis:'2026-10-31',ecart:0}).length}; });
chk('Une ligne en double',x.double==='double',x.double); chk('Pas encore passée à la banque',x.attente==='attente',x.attente); chk('Un signe inversé',x.signe==='signe',x.signe); chk('Rangée sur un autre compte',x.ailleurs==='ailleurs',x.ailleurs);
chk('Une charge oubliée, prête à placer',x.absent.g==='absent'&&x.absent.placer.date==='2026-11-05'&&x.absent.placer.amount===-60,JSON.stringify(x.absent)); chk('Datée d\'après la clôture',x.apres==='apres',x.apres); chk('Une virgule mal placée',x.virgule==='virgule',x.virgule); chk('Deux chiffres inversés',x.chiffres==='chiffres',x.chiffres);
chk('Deux lignes en attente, ensemble',x.deux===2,String(x.deux)); chk('Sans piste, l\'appli n\'en invente pas',x.rien===0&&x.juste===0,JSON.stringify([x.rien,x.juste]));

// La ligne oubliée, placée : la clôture passe au vert toute seule.
x=await p.evaluate(async()=>{ const avant=finDepenses; const e1=fcCloEtat('2026-11').etat; finDepenses=avant.concat([['28/11/2026','Oubliée','-60','Divers','Compte Courant','26 11 NOV']]); const e2=fcCloEtat('2026-11').etat; finDepenses=avant; return [e1,e2]; });
chk('La ligne oubliée une fois là, la clôture est juste',x.join()==='ecart,ok',x.join());
x=await p.evaluate(async()=>{ await fcCloNoter('PEA','4312,5'); await new Promise(r=>setTimeout(r,40)); document.querySelector('[data-fcd=places]').open=true; const b=[...document.querySelectorAll('[data-fcd=places] .fc-pistes .clo-b')][0]; b.click(); const t=document.getElementById('finImpTxt').value; finImpFermer(); return t; });
chk('Un placement : l\'écart devient une ligne « Plus-value » à placer',x==='30/11/2026 | Plus-value PEA | 312,5 | Plus-value | PEA |',x);

// ── Le plan de la paie ──
x=await p.evaluate(()=>{ const o=(ch={})=>({jour:'2026-12-24',solde:1000,paie:{montant:2000,prochaine:'2026-12-27'},recs:[{nom:'Loyer',montant:-700,periode:'mois',derniere:'2026-12-03',prochaine:'2027-01-03',dates:[1]},{nom:'Musique',montant:-10,periode:'mois',derniere:'2026-12-12',prochaine:'2027-01-12',dates:[1]}],courant:608,matelas:300,precaution:{a:0,mois:3,parMois:1400},projets:[],...ch}), P=[{nom:'Vélo',montant:600,deja:0,le:'2027-06-20'}], f=r=>r.lignes.map(l=>l.g+':'+l.montant).join();
  const a=fcPlan(o()); return {a:[a.fin,a.du,a.courant,a.entrees,a.dispo,f(a)],b:f(fcPlan(o({projets:P}))),c:f(fcPlan(o({projets:P,precaution:{a:4200,mois:3,parMois:1400}}))),d:f(fcPlan(o({solde:-1200}))),loin:(r=>[r.fin,r.entrees,r.attend])(fcPlan(o({paie:{montant:2000,prochaine:'2027-01-20'}}))),retard:fcPlan(o({recs:[{nom:'Loyer',montant:-700,periode:'mois',derniere:'2026-11-20',prochaine:'2026-12-20',dates:[1]}]})).du,peu:f(fcPlan(o({projets:P,precaution:{a:4195,mois:3,parMois:1400}})))}; });
chk('Le plan : solde, paie, charges jusqu\'à la paie d\'après, vie courante, matelas',JSON.stringify(x.a)==='["2027-01-27",710,680,2000,1310,"precaution:1310"]',JSON.stringify(x.a));
chk('Un projet daté prend sa part, la précaution le reste',x.b==='precaution:1210,projet:100',x.b); chk('Précaution pleine : les projets, puis les placements',x.c==='projet:100,placer:1210',x.c); chk('Rien à placer quand il manque',x.d==='',x.d);
chk('Loin de la paie, on ne la compte pas',x.loin.join()==='2027-01-20,0,false',x.loin.join()); chk('Une charge en retard reste due, et la suivante aussi',x.retard===1400,String(x.retard)); chk('Précaution presque pleine : juste ce qui manque',/^precaution:10,projet:100,placer:/.test(x.peu),x.peu);
await vue(p,'mois');
x=await p.evaluate(()=>{ const q=fcPlanLu(), v=document.getElementById('fcPlan'); return {p:q.paie,s:q.sorties.map(y=>y.nom),t:v.textContent,l:q.lignes.map(l=>l.g)}; });
chk('La paie est reconnue, et sa prochaine date',x.p.montant===2100&&x.p.prochaine==='2026-12-27',JSON.stringify(x.p)); chk('Le plan compte les charges et les abonnements',['Loyer','EDF','Netflix','Salle de sport'].every(n=>x.s.includes(n)),x.s.join()); chk('Aucun nom de titre dans le conseil',!/\b(ETF|MSCI|bitcoin|action)\b/i.test(x.t),'');
x=await p.evaluate(async()=>{ const r=fcAbos().find(a=>a.nom==='Netflix'); await FC_ABO.mettre({id:r.cle,nom:'Netflix',decision:'resilie',le:'2026-12-20'}); const s=fcPlanLu().sorties.map(y=>y.nom); await FC_ABO.retirer(r.cle); return s; }); chk('Un abonnement résilié sort du plan',!x.includes('Netflix'),x.join());
await p.evaluate(()=>{ fcOuv.calcul=true; fcRendre(); }); await p.fill('#fcPlS','500'); await p.press('#fcPlS','Tab'); await p.waitForTimeout(60);
x=await p.evaluate(async()=>{ const s=fcPlanLu(fcSoldeDit).solde, f=document.activeElement.id; fcSoldeDit=null; await fcPlanTache(); const t=allTasks.find(t=>/virements/.test(t.title)); await runUndo(); return {s,f,d:t.due_date,n:t.title,reste:allTasks.length}; });
chk('Un autre solde se tape pour voir',x.s===500,JSON.stringify(x)); chk('La tâche tombe le jour de la paie, sans montant, et se défait',x.d==='2026-12-27'&&!/\d/.test(x.n)&&x.reste===0,JSON.stringify(x));
await p.evaluate(()=>{ document.querySelector('#fcPlan form').closest('details').open=true; }); await p.fill('#fcPN','Vélo'); await p.fill('#fcPM','600'); await p.fill('#fcPL','2027-06-20'); await p.evaluate(()=>document.querySelector('#fcPlan form').requestSubmit()); await p.waitForTimeout(60);
x=await p.evaluate(()=>({r:fcReg().projets.map(q=>q.nom),l:fcPlanLu().lignes.map(l=>l.nom)})); chk('Un projet ajouté entre dans le plan',x.r.join()==='Vélo'&&x.l.includes('Vélo'),JSON.stringify(x));

// ── Le bilan ──
x=await p.evaluate(()=>{ const b=fcBilanDe('2026-11'); return {c:b.constats.map(c=>c.t+' '+c.titre+' '+c.d),a:b.action,n:document.querySelectorAll('#fcBil .fc-c').length}; });
chk('Le bilan : trois constats',x.c.length===3&&x.n===3,JSON.stringify(x.c)); chk('Le poste qui dérape est nommé, avec son écart',x.c.some(c=>/^mal Sortie : 210/.test(c)),x.c.join(' | ')); 
await p.evaluate(async()=>{ for(const y of FC_CLO.lignes.slice())await FC_CLO.retirer(y.id); fcRedessiner(); });
x=await p.evaluate(()=>fcBilanDe('2026-11').action); chk('Une seule action : revenir au niveau habituel',x.g==='plafond'&&x.cible==='Sortie'&&x.montant===100,JSON.stringify(x));
x=await p.evaluate(async()=>{ await fcBilPrendre(); clearUndo(); const v=fcPlafond('2026-12'), t=document.getElementById('fcPage').textContent, s=[]; fcSignaux((i,c,m)=>s.push(m)); return {v,t:/c'est noté/.test(t),d:/Dépassé de 2/.test(t),s}; });
chk('Le plafond accepté se suit',x.v&&x.v.cat==='Sortie'&&x.v.v===102&&x.v.plafond===100&&x.t&&x.d,JSON.stringify(x)); chk('Dépassé : un signal qui ne nomme rien',x.s.join()==='Le plafond du mois est dépassé',x.s.join());
x=await p.evaluate(()=>{ const s=finDepenses; finDepenses=s.concat([['06/11/2026','Vieux canapé','-13000','Maison','Compte Courant','26 11 NOV']]); const b=fcBilanDe('2026-11'); finDepenses=s; return {c:b.constats.map(c=>c.titre),a:b.action}; });
chk('Compte à découvert : dit, avec le nombre de jours',x.c.some(c=>/sous zéro \d+ jours/.test(c))&&/de plus que tes rentrées/.test(x.c[0]),JSON.stringify(x)); chk('On ne propose jamais de plafonner une charge',!/loyer|logement|assurance/i.test(x.a.cible||''),JSON.stringify(x.a));

// ── Et si ? ──
x=await p.evaluate(()=>{ const o=(ch={})=>({mois:'2026-11',fin:'2028-12',depart:1000,parMois:100,sce:[],...ch}), S=(type,montant,debut,fin='')=>({type,montant,debut,fin}), f=(q,m)=>q.pts.find(y=>y.m===m), P=c=>fcProjeter(o(c));
  const a=P({sce:[S('achat',1500,'2027-06-10')]}), b=P({sce:[S('baisse',300,'2027-02-01','2027-04-30')]}), c=P({sce:[S('achat',50,'2027-01-01'),S('hausse',20,'2027-01-01')]});
  return {n:a.pts.length,s27:f(a,'2027-12').sans,a27:f(a,'2027-12').avec,s28:f(a,'2028-12').sans,bas:[a.bas.m,a.bas.avec],b27:f(b,'2027-12').avec,bb:b.bas.avec,c28:f(c,'2028-12').avec,rien:P({}).bas,
    q:fcQuand(o(),S('achat',1500,'2027-01-10'),0),jamais:fcQuand(o(),S('achat',9000,'2027-01-10'),0),
    v:[[1500,0,3],[2500,0,3],[1500,200,3],[1500,50,1]].map(([m,d,k])=>{ const q=o({sce:[S('achat',m,'2027-06-10')]}); return fcVerdict(q,fcProjeter(q),d,k); }).map(y=>y.t+' '+y.titre+' '+y.d),neg:(q=>fcVerdict(q,fcProjeter(q),100,3).d)(o({parMois:-100,sce:[S('charge',10,'2027-01-01')]}))}; });
chk('Et si : la courbe va jusqu\'à fin 2028, un point par mois',x.n===26&&x.s27===2300&&x.s28===3500,JSON.stringify([x.n,x.s27,x.s28])); chk('Un achat se retire une fois, au bon mois',x.a27===800&&x.bas.join()==='2027-06,200',JSON.stringify([x.a27,x.bas]));
chk('Une baisse de revenus s\'arrête à sa date de fin',x.b27===1400&&x.bb===600,JSON.stringify([x.b27,x.bb])); chk('Deux simulations s\'additionnent',x.c28===3500-50+480,String(x.c28)); chk('Sans simulation, pas de verdict',x.rien===null);
chk('Trop tôt : le premier mois où ça passe',x.q==='2027-04'&&x.jamais==='',JSON.stringify([x.q,x.jamais])); chk('Le verdict : ça passe, de justesse ou pas',/^bien Ça passe Au plus bas, il te reste 200/.test(x.v[0])&&/^mal Ça ne passe pas : il manquerait 800 € en juin 2027 En attendant février 2028/.test(x.v[1])&&/^neutre Ça passe, mais ta réserve tombe à 1 mois/.test(x.v[2])&&/^bien/.test(x.v[3]),x.v.join(' | '));
chk('Déjà dans le rouge sans rien changer : c\'est dit',/Même sans rien changer/.test(x.neg),x.neg);
await vue(p,'projets');
x=await p.evaluate(()=>{ const q=fcEtSi(); return {d:q.o.depart,s:fcR2(fcSoldes('2026-11-30').filter(c=>/Courant|Livret/.test(c.nom)).reduce((t,c)=>t+c.solde,0)),l:document.querySelectorAll('#fcX .fcx-t').length,g:document.querySelectorAll('.fcx-l').length,n:q.n}; });
chk('Départ : comptes courants et livrets à la fin du mois plein',x.d===x.s&&x.n===11,JSON.stringify(x)); chk('Une seule ligne, sans légende, tant que rien n\'est coché',x.l===1&&x.g===0,JSON.stringify(x));
await p.fill('#fcSN','Voyage'); await p.fill('#fcSM','1 200'); await p.fill('#fcSD','2027-05-01'); await p.evaluate(()=>document.querySelector('.fc-f6').requestSubmit()); await p.waitForTimeout(60);
x=await p.evaluate(()=>({n:FC_SCE.lignes.map(s=>[s.nom,s.type,+s.montant,s.debut].join()),l:document.querySelectorAll('#fcX .fcx-t').length,g:document.querySelectorAll('.fcx-l span').length,e:[...document.querySelectorAll('#fcSi>.fc-t tbody td:last-child')].map(d=>d.textContent),v:document.querySelector('#fcSi .fc-c').textContent}));
chk('Une simulation ajoutée : deux lignes nommées et l\'écart fin 2027 et 2028',x.n.join()==='Voyage,achat,1200,2027-05-01'&&x.l===2&&x.g===2&&x.e.every(t=>/−1.200 €/.test(t))&&/^Ça passe/.test(x.v),JSON.stringify(x));
await p.focus('#fcX svg'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); x=await p.evaluate(()=>{ const b=document.querySelector('.fcx-b'); return [b.hidden,b.textContent,curPage]; }); chk('Les flèches lisent la courbe mois par mois',!x[0]&&/^décembre 2026/.test(x[1])&&x[2]==='finances',JSON.stringify(x));
{ const r=await p.locator('#fcX svg').boundingBox(); await p.mouse.move(r.x+r.width*0.6,r.y+80); x=await p.evaluate(()=>{ const b=document.querySelector('.fcx-b'), e=document.getElementById('fcX'); return [b.hidden,b.querySelectorAll('div').length,b.offsetLeft+b.offsetWidth<=e.clientWidth+1]; }); chk('Au survol, les deux valeurs du mois',!x[0]&&x[1]===2&&x[2],JSON.stringify(x)); await p.mouse.move(5,5); }
x=await p.evaluate(async()=>{ const id=FC_SCE.lignes[0].id; await fcSceActif(id,false); const a=document.querySelectorAll('#fcX .fcx-t').length; await fcSceActif(id,true); fcSceProjet(id); await new Promise(r=>setTimeout(r,30)); const pj=fcReg().projets.map(q=>q.nom), dit=/dans tes projets/.test(document.getElementById('fcSi').textContent); await runUndo(); const ap=fcReg().projets.length; await fcSceOter(id); const v=FC_SCE.lignes.length; await runUndo(); return {a,pj,dit,ap,v,r:FC_SCE.lignes.length}; });
chk('Décocher masque, retirer se défait, mettre de côté crée un projet',x.a===1&&x.pj.includes('Voyage')&&x.dit&&x.v===0&&x.r===1&&!x.ap===!(x.pj.length-1),JSON.stringify(x));
await p.evaluate(()=>{ fcOuv.sihyp=true; fcRendre(); }); await p.fill('#fcSiP','-50'); await p.press('#fcSiP','Tab'); await p.waitForTimeout(60); x=await p.evaluate(()=>fcEtSi().o.parMois); await p.fill('#fcSiP',''); await p.press('#fcSiP','Tab'); await p.waitForTimeout(60); chk('Le rythme se corrige, et vider le champ rend la moyenne',x===-50&&await p.evaluate(()=>fcReg().parMois===null&&fcEtSi().o.parMois===fcEtSi().moy),String(x));

// ── La répartition ──
x=await p.evaluate(()=>{ const r=fcRepartition(); return {k:Object.fromEntries(r.S.map(c=>[c.nom,c.k+(c.bloque?'*':'')])),p:fcR2(r.parts.reduce((t,q)=>t+q.pct,0)),b:r.bloque,c:r.cib,cet:[fcClasse('CET'),fcBloque('CET'),fcClasse('Liquide')]}; });
chk('Chaque compte dans sa famille, le bloqué à part',x.k['Compte Courant']==='dispo'&&x.k.PEA==='place'&&x.k.PEE==='place*'&&x.k.Crypto==='risque'&&x.b===10200&&x.p===100&&x.c===null,JSON.stringify(x)); chk('Le CET est placé et bloqué, le liquide disponible',x.cet.join()==='place,true,dispo',x.cet.join());
await p.fill('#fcCi_place','70'); await p.press('#fcCi_place','Tab'); await p.waitForTimeout(50); await p.fill('#fcCi_risque','10'); await p.press('#fcCi_risque','Tab'); await p.waitForTimeout(50);
x=await p.evaluate(async()=>{ const r=fcRepartition(), e=r.parts.map(q=>q.ecart), n=(window.dits||[]).length; fcCible('risque','40'); const refus=(window.dits||[]).slice(n), t=document.getElementById('fcRep').textContent; cartes=[{id:'c1',nom:'Test',vente:5000,statut:'',tags:[]}]; const c=fcRepartition().S.find(q=>q.estime); cartes=[]; return {e,s:Math.round(e.reduce((a,b)=>a+b,0)),refus,cib:fcReg().cibles,t:/sous ta cible/.test(t),titre:/ETF|MSCI|bitcoin/i.test(t),c}; });
chk('L\'écart à la cible, en euros, s\'équilibre',x.s===0&&x.e.every(v=>v!=null)&&x.t,JSON.stringify(x)); chk('Plus de 100 % : refusé, la cible ne bouge pas',x.refus.length===1&&x.cib.risque===10,JSON.stringify(x)); chk('Dit où diriger les versements, jamais quel titre',!x.titre); chk('Les cartes Pokémon comptent, en risqué',x.c&&x.c.k==='risque'&&x.c.v>0,JSON.stringify(x.c));
x=await p.evaluate(async()=>{ await fcRegler({classes:{'Livret A':'place'}}); const a=fcRepartition().S.find(c=>c.nom==='Livret A').k; await fcRegler({classes:{}}); return a; }); chk('La famille d\'un compte se change',x==='place',x);

// ── Les impôts ──
x=await p.evaluate(()=>{ const V=(date,montant,valeur)=>({id:date,date,montant,valeur}), A=[{date:'2026-01-10',amount:1000}];
  return {un:fcPv([V('2026-06-01',500,2000)],A,0).map(c=>c.pv),deux:fcPv([V('2026-06-01',500,2000),V('2026-09-01',900,900)],A,0).map(c=>c.pv),avant:fcPv([V('2026-06-01',500,2000)],A,1000)[0].pv,perte:fcPv([V('2026-06-01',400,400)],A,0)[0].pv,sans:fcPv([V('2026-06-01',500,0),V('2026-07-01',10,20)],A,0).map(c=>c.pv),inconnu:fcPv([V('2026-06-01',500,2000)],A,null)[0].pv,tard:fcPv([V('2026-01-05',100,200)],A,0)[0].pv}; });
chk('2086 : le gain au prorata du portefeuille',x.un.join()==='250'&&x.avant===0,JSON.stringify(x)); chk('2086 : ce qui est déduit ne l\'est pas deux fois',x.deux.join()==='250,150',x.deux.join()); chk('2086 : une perte est une perte',x.perte===-600,String(x.perte));
chk('2086 : une valeur manquante, et rien n\'est inventé',x.sans.every(v=>v===null)&&x.inconnu===null,JSON.stringify(x)); chk('2086 : un achat plus tardif ne compte pas encore',x.tard===100,String(x.tard));
await vue(p,'impots');
x=await p.evaluate(()=>{ const D=fcImpots(2026), g=k=>D.S.find(s=>s.k===k); return {an:fcImpDef(),k:D.S.map(s=>s.k+':'+s.e),v:g('crypto').v.map(c=>[c.nom,c.montant]),tot:g('crypto').tot,ep:[g('epargne').place,g('epargne').recu,g('epargne').lib],t:document.getElementById('fcPage').textContent}; });
chk('Le dossier de l\'année en cours, dès l\'automne',x.an===2026&&/Revenus de 2026/.test(x.t),String(x.an)); chk('La vente de crypto est l\'argent reçu sur le compte courant',JSON.stringify(x.v)==='[["Retrait crypto",400]]'&&x.k.includes('crypto:voir'),JSON.stringify(x)); chk('L\'intéressement placé est exonéré',x.ep.join()==='1200,0,Exonéré',x.ep.join());
chk('Chaque règle est datée, sourcée, et ne joue pas au fiscaliste',/vérifiées le 24\/12\/2026/.test(x.t)&&/pas un avis fiscal/.test(x.t)&&await p.evaluate(()=>[...document.querySelectorAll('.fc-src a')].every(a=>/^https:\/\/([a-z-]+\.)*(gouv\.fr|joueurs-info-service\.fr)\//.test(a.href)&&/noopener/.test(a.rel))),'');
await p.fill('#fcIi','500'); await p.press('#fcIi','Tab'); await p.waitForTimeout(50); await p.fill('[id^=fcIw_]','300'); await p.press('[id^=fcIw_]','Tab'); await p.waitForTimeout(50);
x=await p.evaluate(()=>({dit:(window.dits||[]).slice(-1)[0],v:FC_IMP.lignes.length})); chk('Un portefeuille plus petit que la vente est refusé',/au moins/.test(x.dit)&&x.v===0,JSON.stringify(x));
await p.fill('[id^=fcIw_]','1000'); await p.press('[id^=fcIw_]','Tab'); await p.waitForTimeout(50);
x=await p.evaluate(()=>{ const c=fcImpots(2026).S.find(s=>s.k==='crypto'); return {pv:c.pv,du:c.du,lib:c.lib,t:document.getElementById('fcImp').textContent}; }); chk('Le gain, la case et l\'impôt estimé : 400 − 700 × 400 ÷ 1000',x.pv===120&&x.du===38&&/3AN/.test(x.lib)&&/2086/.test(x.t),JSON.stringify([x.pv,x.du,x.lib]));
x=await p.evaluate(async()=>{ const id=fcCessions()[0].id; await fcImpNon(id,true); const a=fcImpots(2026).S.find(s=>s.k==='crypto'); await fcImpNon(id,false); const b=fcImpots(2026).S.find(s=>s.k==='crypto'); return [a.v.length,a.e,b.pv]; }); chk('« Pas une vente » l\'écarte sans perdre la valeur saisie',x.join()==='0,rien,120',x.join());
await p.evaluate(()=>{ document.querySelector('.fc-fv').closest('details').open=true; }); await p.fill('#fcID','2026-11-02'); await p.fill('#fcIM','60'); await p.fill('#fcIV','600'); await p.evaluate(()=>document.querySelector('.fc-fv').requestSubmit()); await p.waitForTimeout(50);
x=await p.evaluate(async()=>{ const n=fcImpots(2026).S.find(s=>s.k==='crypto').v.length, id=fcCessions().find(c=>c.main).id; await fcImpNon(id,true); const o=fcCessions().length; await runUndo(); const r=fcCessions().length; await fcImpNon(id,true); clearUndo(); return [n,o,r,fcCessions().length]; }); chk('Une vente ajoutée à la main se retire et se défait',x.join()==='2,1,2,1',x.join());
x=await p.evaluate(async()=>{ fcEtranger('Plateforme X'); await new Promise(r=>setTimeout(r,20)); const e=fcImpots(2026).S.find(s=>s.k==='etranger').lib; await fcImpDoc(2026,'ifu',true); const d=fcImpots(2026).docs.find(y=>y.k==='ifu').ok, t=fcImpTexte(2026); await fcImpDoc(2026,'ifu',false); return {e,d,x:/\[x\] Relevé fiscal/.test(t),v:/10\/10\/2026 : vente 400,00/.test(t),fin:fcImpots(2026).docs.find(y=>y.k==='ifu').ok}; });
chk('Un compte à l\'étranger : un 3916-bis',x.e==='1 formulaire 3916-bis',x.e); chk('Les documents se cochent, et le dossier se copie en texte',x.d&&x.x&&x.v&&!x.fin,JSON.stringify(x));
x=await p.evaluate(()=>{ const C=(id,p,v,j='2026-05-02',tags=[])=>({id,nom:'Carte '+id,prix:p,vendue_prix:v,vendue_le:j,statut:'vendue',tags}), f=l=>{ cartesVendues=l; const s=fcImpots(2026).S.find(y=>y.k==='cartes'); cartesVendues=[]; return s; }, src=finDepenses;
  const a=f([C('a',10,30),C('b',50,40),C('c',5,9,'2025-05-02')]), b=f([C('a',100,5001)]), c=f(Array.from({length:30},(_,i)=>C('n'+i,1,2)));
  finDepenses=src.concat([['10/05/2026','Tournoi','-50','Poker','Compte Courant','26 5 MAI'],['11/05/2026','Tournoi','20','Poker','Compte Courant','26 5 MAI'],['12/06/2026','Participation','500','Int/Particip','Compte Courant','26 6 JUIN'],['12/07/2026','Virement','-300','Interne','PEA','26 7 JUILL']]); const D=fcImpots(2026), g=k=>D.S.find(s=>s.k===k); const r={j:[g('jeux').mise,g('jeux').gagne,g('jeux').e],e:g('epargne').lib,p:g('pea')&&g('pea').e}; finDepenses=src;
  return {a:[a.ca.length,a.ct,a.gain,a.e],b:b.e,c:[c.e,c.lib],...r}; });
chk('Les cartes vendues dans l\'année, et la revente avec gain',x.a.join()==='2,70,1,rien',x.a.join()); chk('Au-dessus de 5 000 € : à déclarer ; 30 ventes : transmis',x.b==='faire'&&x.c.join()==='voir,Transmis par la plateforme',JSON.stringify([x.b,x.c])); chk('Jeux, participation reçue, retrait du PEA',x.j.join()==='50,20,rien'&&/^500.€ imposables$/.test(x.e)&&x.p==='voir',JSON.stringify(x));
x=await p.evaluate(()=>{ fcImpAller(-1); const t=document.getElementById('fcImp').textContent; fcImpAller(1); return t; }); chk('Une autre année : les règles sont à revérifier, c\'est écrit',/Règles à revérifier pour 2025/.test(x),x.slice(0,120));
{ const a=await ouvrir(b,{quand:'2027-04-20T10:00:00'}); errs.push(a.errs); x=await a.p.evaluate(async()=>{ const l=()=>{ const s=[]; fcSignaux((i,c,m)=>{ if(/^fcimp/.test(i))s.push(m); }); return s; }, av=l(), d=fcImpDef(); await fcImpDoc(2026,'fait',true); return {av,d,ap:l().length}; }); chk('En avril : le dossier de l\'année d\'avant, et un rappel jusqu\'à l\'envoi',x.av.join()==='Déclaration des revenus de 2026'&&x.d===2026&&x.ap===0,JSON.stringify(x)); await a.ctx.close(); }

// ── Sans données, ou presque ──
{ const a=await ouvrir(b,{}); errs.push(a.errs); x=await a.p.evaluate(async()=>{ const V=['mois','abos','projets','impots'], out={}, C=finComptes, D=finDepenses; finDepenses=[]; finComptes=[]; finLoaded=false;
    for(const v of V){ fcAller(v); await new Promise(r=>setTimeout(r,30)); out[v]=/pas encore lu/.test(document.getElementById('fcPage').textContent)&&document.getElementById('finBanner').hidden; }
    finLoaded=true; finComptes=C.slice(0,2); finDepenses=D.slice(0,3); for(const v of V){ fcAller(v); out[v+'1']=document.getElementById('fcPage').textContent.length>40; } return out; });
  chk('Pas connecté, ou deux lignes en tout : chaque vue le dit sans planter',Object.values(x).every(Boolean),JSON.stringify(x)); await a.ctx.close(); }

chk('Aucune erreur dans la page',errs.every(e=>!e.length),errs.flat().join(' | '));
if(process.env.CAPTURE){ for(const v of ['mois','abos','projets','impots']){ await vue(p,v); await p.setViewportSize({width:1300,height:v==='abos'?1000:1700}); await p.waitForTimeout(80); await p.screenshot({path:`${process.env.CAPTURE}fc_${v}_pc.png`}); }
  const t=await ouvrir(b,{vue:{width:390,height:844},tel:true}); await t.p.evaluate(()=>FC_SCE.mettre({id:'v',nom:'Voyage au Japon',type:'achat',montant:4200,debut:'2027-05-01',fin:'',actif:'oui'},{id:'w',nom:'Temps partiel',type:'baisse',montant:300,debut:'2027-09-01',fin:'2028-03-31',actif:'oui'}));
  for(const v of ['mois','abos','projets','impots']){ await vue(t.p,v); if(v==='mois'){ await t.p.evaluate(()=>fcCloNoter('Compte Courant',String(fcSoldes(fcCloDate)[0].solde-60).replace('.',','))); await t.p.waitForTimeout(80); } await t.p.setViewportSize({width:390,height:v==='abos'?1300:2300}); await t.p.waitForTimeout(80); await t.p.screenshot({path:`${process.env.CAPTURE}fc_${v}_tel.png`}); } }
await b.close();
let ko=0; R.forEach(([n,ok,d])=>{ console.log((ok?'✅':'❌')+' '+n+(ok?'':'  → '+d)); if(!ok)ko++; }); console.log(`\n${R.length-ko}/${R.length}`); process.exit(ko?1:0);
})().catch(e=>{ console.log('❌ '+(e.stack||e)); process.exit(1); });
