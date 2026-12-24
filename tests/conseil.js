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
  await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof fcRendre==='function');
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

chk('Aucune erreur dans la page',errs.every(e=>!e.length),errs.flat().join(' | '));
if(process.env.CAPTURE){ for(const v of ['mois','abos']){ await vue(p,v); await p.screenshot({path:`${process.env.CAPTURE}fc_${v}_pc.png`}); }
  const t=await ouvrir(b,{vue:{width:390,height:844},tel:true}); for(const v of ['mois','abos']){ await vue(t.p,v); if(v==='mois'){ await t.p.evaluate(()=>fcCloNoter('Compte Courant',String(fcSoldes(fcCloDate)[0].solde-60).replace('.',','))); await t.p.waitForTimeout(80); } await t.p.screenshot({path:`${process.env.CAPTURE}fc_${v}_tel.png`}); } }
await b.close();
let ko=0; R.forEach(([n,ok,d])=>{ console.log((ok?'✅':'❌')+' '+n+(ok?'':'  → '+d)); if(!ok)ko++; }); console.log(`\n${R.length-ko}/${R.length}`); process.exit(ko?1:0);
})().catch(e=>{ console.log('❌ '+(e.stack||e)); process.exit(1); });
