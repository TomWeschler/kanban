// ── Cartes : l'onglet Conseil ─────────────────────────────────────────────
// Compléter un set avec un budget, juger un prix, vendre ses doubles, la carte
// achetée depuis Telegram, et les tendances (époques, séries, cartes). TCGdex est SIMULÉ ; montants inventés.
// Lancer : python3 -m http.server 8899 --bind 127.0.0.1, puis node tests/cartesconseil.js
const {chromium}=require('playwright');
const NAVIGATEUR=process.env.PW_CHROME||['/opt/pw-browsers/chromium','/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(x=>require('fs').existsSync(x));
const R=[];const chk=(n,ok,d='')=>R.push([n,ok,d]);
(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR}), ctx=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR'}), p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof renderCartes==='function');
const v=async f=>JSON.parse(JSON.stringify(await p.evaluate(f)).replace(/[\u00a0\u202f]/g,' ')), txt=()=>v(()=>document.querySelector('.cc').innerText);
await p.evaluate(()=>{
  window.toast=()=>{}; window.ANNUL=[]; window.offerUndo=(m,fn)=>ANNUL.push({m,fn}); window.ECRIT=[]; window.sheetBatchUpsert=async(t,l)=>{ ECRIT.push(...l); return true; }; window.ensureCartesSheet=async()=>{}; window.loadCartes=async()=>{};
  window.CFGC=null; JV_CONFIG.mettre=async o=>{ window.CFGC=JSON.parse(o.valeur); }; const j=jvCfg; window.jvCfg=()=>({...j(),cartes:CFGC}); CA_DELAI_ECR=20;
  const cm=(t,extra)=>({cardmarket:{trend:t,avg30:t,avg7:t,low:t/2,...extra}}); window.VUS=[];
  window.fetch=async u=>{ VUS.push(u); const ok=json=>({ok:true,status:200,json:async()=>json}); let m;
    if(/\/sets$/.test(u))return ok([{id:'base2',name:'Jungle',cardCount:{official:64}}]);
    if((m=/\/sets\/(\w+)$/.exec(u)))return m[1]==='base2'?ok({cards:Array.from({length:64},(x,i)=>({id:'base2-'+(i+1),localId:String(i+1)}))}):{ok:false,status:404,json:async()=>null};
    if((m=/\/cards\/base2-(\d+)$/.exec(u)))return ok({id:'base2-'+m[1],localId:m[1],name:'Aquali',set:{id:'base2',name:'Jungle'},pricing:m[1]==='64'?null:cm(+m[1])});
    if(/cards\?name=/.test(u))return ok([{id:'base2-12',localId:'12',name:'Aquali'},{id:'base2-28',localId:'28',name:'Aquali'},{id:'A1-12',localId:'12',name:'Aquali'}]);
    return {ok:false,status:404,json:async()=>null}; };
  const c=(id,nom,n,o)=>caDeLigne(CA_HEADER.map(h=>({id,nom,image:n?`https://images.pokemontcg.io/base2/${n}_hires.png`:'',created_at:td(),langue:'fr',...o}[h]??'')));
  cartes=[c('1','Aquali',12,{prix:'10',cote:'12',condition:'EX',etiquettes:'Jungle'}),c('2','Aquali',12,{prix:'8',cote:'12',condition:'NM',etiquettes:'Jungle'}),c('3','Aquali',12,{cote:'12',condition:'PO',etiquettes:'Gradée'}),c('4','Aquali',12,{cote:'12',langue:'en'}),
    c('5','Miaouss',56,{cote:'0.4'}),c('6','Miaouss',56,{cote:'0.4'}),c('7','Évoli',51,{vente:'10',cote:'51',condition:'NM'}),c('8','Lokhlass',10,{vente:'2',cote:'10',condition:'PO'}),c('9','Aquali',12,{cote:'12',etiquettes:'Noé'})];
  cartesLoaded=true; cartesLoadedAt=Date.now(); caHors=['Noé']; ccEtat={set:'base2',prix:{}}; switchPage('cartes'); caGrouper('conseil'); });
let t=await txt(); chk('l\'onglet s\'ouvre et compte ce qui manque au set',/Chiffrer les 60 cartes manquantes/.test(t),t.slice(0,300)); chk('...sans rien demander au réseau tant qu\'on ne le veut pas',!(await v(()=>VUS.filter(u=>/tcgdex/.test(u)&&/v2/.test(u)))).length);
chk('un double garde le plus bel état : la gradée et la NM restent',(await v(()=>ccDoubles().map(c=>c.id))).join()==='1,6',await v(()=>ccDoubles().map(c=>c.id)));
chk('...une autre langue, une carte hors collection ne sont pas des doubles',!(await v(()=>ccDoubles().map(c=>c.id))).some(x=>x==='4'||x==='9')); chk('...sous 1 €, à vendre en lot',/1 autre sous 1 €/.test(t),t);
chk('un prix loin sous la cote se signale, sauf si l\'usure l\'explique',(await v(()=>ccSousCote().map(c=>c.id))).join()==='7');
await p.evaluate(()=>ccChiffrer()); t=await txt(); const total=Array.from({length:64},(x,i)=>i+1).filter(n=>![12,56,51,10,64].includes(n)).reduce((a,x)=>a+x,0); chk('finir le set a un prix',t.includes(`Finir le set : ${total>999?String(total).replace(/(\d)(\d{3})$/,'$1 $2'):total} €`)&&/1 sans cote/.test(t),[total,t.slice(0,400)]);
await p.evaluate(()=>ccBudgetPoser('30')); t=await txt(); chk('le budget ne compte pas ce qui était déjà là',/0 € dépensés, il reste 30 €/.test(t)&&(await v(()=>CFGC.base.somme))===18,[t.slice(0,300),await v(()=>CFGC)]); chk('...et choisit les moins chères qui rentrent',/Ce mois-ci : 7 cartes pour 28 €/.test(t),t.slice(0,700));
await p.evaluate(()=>{ cartes.push(caDeLigne(CA_HEADER.map(h=>({id:'n',nom:'Achat',prix:'25',created_at:td()}[h]??'')))); caRedessiner(); }); t=await txt(); chk('...un achat du mois l\'entame',/25 € dépensés, il reste 5 €/.test(t)&&/Ce mois-ci : 2 cartes pour 3 €/.test(t),t.slice(0,500)); await p.evaluate(()=>ccBudgetPoser('40')); chk('...changer le budget garde le point de départ',(await v(()=>[CFGC.budget,CFGC.base.somme])).join()==='40,18');
await p.evaluate(()=>{ VUS=[]; }); await p.evaluate(()=>ccChiffrer()); chk('les prix lus se gardent une semaine',!(await v(()=>VUS)).length); chk('...puis se relisent',await v(()=>{ const k=Object.keys(ccEtat.prix)[0]; ccEtat.prix[k][1]=plusDaysFrom(td(),-8); return ccPrix(k)===undefined; }));
await p.click('.cc-l .clo-b'); await p.waitForTimeout(80); chk('« Je l\'ai » ajoute la carte et la sort des manquantes',(await v(()=>cartes.length))===11&&await v(()=>/^Aj|ajoutée/.test(ANNUL.slice(-1)[0].m)),await v(()=>ANNUL.map(a=>a.m)));
await p.fill('#ccQ','Aquali 12 à 7 €'); await p.click('.cc-r .btn-nav:text("Demander")'); await p.waitForTimeout(150); t=await v(()=>document.getElementById('ccAvis').innerText); chk('un prix demandé reçoit un avis',/À 7 € : Bon prix : 5 € sous la cote/.test(t)&&/en 4 exemplaires/.test(t)&&!/28/.test(t),t);
await p.evaluate(()=>caRedessiner()); chk('...qui reste quand la page se redessine',/Bon prix/.test(await v(()=>document.getElementById('ccAvis').innerText))&&await p.inputValue('#ccQ')==='Aquali 12 à 7 €'); await p.fill('#ccQ','Aquali'); await p.evaluate(()=>ccAviser()); t=await v(()=>document.getElementById('ccAvis').innerText); chk('...sans prix, la cote des deux ; le jeu mobile n\'y est pas',(t.match(/Cote/g)||[]).length===2,t);
await p.evaluate(()=>ccVendre(['1'])); chk('« En vente » reprend la cote, et s\'annule',(await v(()=>[caParId('1').statut,caParId('1').vente])).join()==='a_vendre,12'); await p.evaluate(()=>ANNUL.pop().fn()); chk('...jusqu\'au bout',(await v(()=>[caParId('1').statut,caParId('1').vente])).join()===',');
await p.evaluate(()=>ccSuivre('7')); chk('« Suivre la cote » change mon prix, seulement là',(await v(()=>[caParId('7').vente,caParId('8').vente])).join()==='51,2');
let r=await v(async()=>{ const d={dex:'base2-28',nom:'Aquali',set:'base2',ext:'Jungle',num:'28',image:'https://assets.tcgdex.net/fr/base/base2/28',prix:5,cote:28}; const a=await JV_OPS.carte({id:'77',date:td()},d), c=caParId('j77'), z=await JV_OPS.carte({id:'77',date:td()},d); return [a,z,c.nom,c.prix,c.cote,caCaseDe(c),c.ref]; }); chk('une carte prise dans Telegram arrive à sa case, une seule fois',r.join('|')==='carte ajoutée||Aquali|5|28|base2/28|Jungle 28',r);
r=await v(async()=>{ const a=await JV_OPS.annuler({id:'78'},{ref:'77'},[{id:'77',type:'carte',donnees:'{}'}]); return [a,!!caParId('j77')]; }); chk('...et « annule » la retire',r.join()==='carte retirée,false',r); r=await v(async()=>{ await JV_OPS.carte({id:'79',date:td()},{nom:'X',set:'base2',num:'1',image:'https://ailleurs.example/x'}); return caParId('j79').image; }); chk('...son image ne vient que de la base des prix',r==='');
await p.setViewportSize({width:390,height:844}); await p.evaluate(()=>renderCartes()); chk('au téléphone, rien ne déborde',await v(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.ca-vues-c .ca-vue')].every(b=>b.getBoundingClientRect().right<=innerWidth)));
// ── Les tendances : relevés inventés, dans la forme de donnees/tendances*.json ──
const per=(m1,m3,a1,a2,tout)=>Object.fromEntries(Object.entries({m1,m3,a1,a2,tout}).map(([k,x])=>[k,x==null?null:[x,x-1,40]]));
const tete=(l)=>({haut:l.filter(x=>x[0]>0),bas:l.filter(x=>x[0]<0),n:l.length,hausse:1});
const FAUX={maj:'2026-12-24',mois:['2024-02','2025-12','2026-11','2026-12'],fr:{wizard:[18,254]},
  int:{debut:'2024-02-08',neuves:{3:[-10,10,16],6:[-14,13,15],12:[-6,8,12]},epoques:[{id:'wizard',nom:'Wizard',n:1,p:per(5,12,80,160,186),courbe:[35,55,95,100]},{id:'me',nom:'Méga-Évolution',n:1,p:per(-7,-30,-25,null,null),courbe:[null,130,107,100]}],
    series:[{id:'base2',nom:'Jungle',ep:'wizard',sortie:'1999-06',v:1156,p:per(2,5,63,127,146)},{id:'me1',nom:'Neuve',ep:'me',sortie:'2025-09',v:300,p:per(-7,-30,-25,null,null)}],
    cartes:{m1:tete([[40,'Aquali','base2','12',20,28],[-20,'Miaouss','base2','56',20,16]]),a1:tete([[90,'Aquali','base2','12',20,38]])}},
  ja:{debut:'2025-01-24',neuves:{6:[-35,11,11]},epoques:[{id:'wizard',nom:'Wizard',n:1,p:per(2,12,-8,null,17),courbe:[null,46,90,100]}],series:[{id:'ja:PMCG2',nom:'Jungle',ep:'wizard',sortie:'1997-03',v:560,p:per(2,7,-8,null,16)}],cartes:{a1:tete([[60,'Ectoplasma','ja:PMCG2','7',30,48]])}}};
const p2=await (await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR',serviceWorkers:'block'})).newPage(); p2.on('pageerror',e=>errs.push(String(e).split('\n')[0])); let lus=[], panne=true;
await p2.route('**/donnees/*.json',r=>{ const f=r.request().url().split('/').pop(); lus.push(f); return panne?r.fulfill({status:404,body:''}):r.fulfill({json:/cartes/.test(f)?{maj:'2026-12-24',c:{base2:{12:[3,9,130,null,170],56:[-4,-9,-12,null,null]},'ja:SV2a':{173:[1,2,33,null,null]}}}:FAUX}); });
await p2.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
await p2.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p2.waitForFunction(()=>typeof renderCartes==='function');
await p2.evaluate(()=>{ window.toast=()=>{}; window.sheetBatchUpsert=async()=>true; window.ensureCartesSheet=async()=>{}; window.loadCartes=async()=>{};
  const c=(id,nom,img,o)=>caDeLigne(CA_HEADER.map(h=>({id,nom,image:img,created_at:td(),langue:'fr',...o}[h]??''))), P=n=>`https://images.pokemontcg.io/base2/${n}_hires.png`, J='https://assets.tcgdex.net/ja/SV/SV2a/173/high.webp';
  cartes=[c('1','Aquali',P(12)),c('2','Aquali',P(12)),c('3','Miaouss',P(56)),c('4','Pikachu',J,{langue:'jp'}),c('5','Aquali japonais',P(12),{langue:'jp'}),c('6','Aquali reverse',P(12),{case:'base2/12:r'}),c('7','Sans relevé',P(33)),c('8','Aquali de Noé',P(12),{etiquettes:'Noé'})];
  cartesLoaded=true; cartesLoadedAt=Date.now(); caHors=['Noé']; caGroupe='etiquette'; switchPage('cartes'); });
const w=async f=>JSON.parse(JSON.stringify(await p2.evaluate(f)).replace(/[\u00a0\u202f]/g,' ')), tt=()=>w(()=>document.getElementById('tend').innerText.replace(/\s+/g,' '));
await p2.waitForTimeout(150); chk('tendances : rien n\'est lu avant d\'ouvrir le Conseil',!lus.length,lus);
await p2.evaluate(()=>caGrouper('conseil')); await p2.waitForFunction(()=>/Réessayer/.test(document.getElementById('tend').innerText)); chk('...une panne se dit, avec de quoi réessayer, et le reste du Conseil s\'affiche',await w(()=>/Compléter un set/.test(document.querySelector('.cc').innerText)));
panne=false; await p2.click('#tend .ca-lienbtn'); await p2.waitForFunction(()=>document.querySelector('.tn-t')); let q=await tt();
chk('l\'ancien : prend-il de la valeur ?',/Le Wizard prend de la valeur : \+80 % en un an, \+160 % en deux ans/.test(q),q.slice(0,500)); chk('le neuf : en perd-il ?',/Les séries neuves en perdent : six mois après leur sortie, 13 sur 15 avaient baissé, la moitié d'au moins 14 %\. Au bout d'un an, 8 sur 12/.test(q),q.slice(0,500));
chk('cinq durées, l\'absente marquée d\'un tiret, et les cinq ans expliqués',/1 mois 3 mois 1 an 2 ans Depuis fév\. 2024/.test(q)&&/Méga-Évolution −7 % −30 % −25 % – –/.test(q)&&/Cinq ans : aucun historique/.test(q),q);
await p2.click('.tn-e'); q=await tt(); chk('une époque s\'ouvre sur ses séries',/Jungle 1999 \+2 % \+5 % \+63 % \+127 % \+146 %/.test(q)&&!/Neuve/.test(q),q); await p2.click('.tn-e'); chk('...et se referme',!/Jungle 1999/.test(await tt()));
const bl=()=>w(()=>[...document.querySelectorAll('.tn-g>div')].map(d=>d.innerText.replace(/\s+/g,' '))); let g=await bl();
chk('mes cartes : l\'impression exacte, une fois, hors reverse, hors langue, hors cartes de côté',/^Tes cartes qui montent Aquali Jungle 12 \+130 %$/.test(g[0])&&/^Tes cartes qui baissent Miaouss .*−12 %$/.test(g[1]),g);
chk('le palmarès dit d\'où à où',/Aquali Jungle 12 · 20 \$ → 38 \$ \+90 %/.test(g[2]),g); await p2.evaluate(()=>tendChoisir('tp','m1')); g=await bl(); chk('...et change de durée, mes cartes aussi',/\+3 %/.test(g[0])&&/\+40 %/.test(g[2])&&/Miaouss Jungle 56 · 20 \$ → 16 \$ −20 %/.test(g[3]),g);
await p2.click('.tn-v .ca-vue:text("Japonais")'); q=await tt(); g=await bl(); chk('le japonais a ses propres chiffres, et une durée absente se rabat sur un an',/Le Wizard perd de la valeur : −8 % en un an, \+17 % depuis janvier 2025/.test(q)&&!/2 ans Depuis/.test(q)&&/Deux ans : à partir de janvier 2027/.test(q)&&/Pikachu .*\+33 %/.test(g[0])&&/Ectoplasma/.test(g[2]),[q,g]);
await p2.evaluate(()=>caRedessiner()); chk('le choix reste, même après un nouveau passage',/Ectoplasma/.test(await tt())&&await w(()=>JSON.parse(localStorage.getItem(LS_CC)).tl)==='ja');
const fi=async id=>{ await p2.evaluate(i=>caOuvrir(i),id); await p2.waitForTimeout(60); const x=await w(()=>document.getElementById('caFicheTend').innerText.replace(/\s+/g,' ')); await p2.evaluate(()=>modalFerme('caModal')); return x; };
chk('la fiche d\'une carte porte sa tendance',/^TENDANCE DU MARCHÉ 1 mois \+3 % 3 mois \+9 % 1 an \+130 % Depuis 2024 \+170 %$/i.test(await fi('1')),await fi('1')); chk('...rien si elle n\'est pas suivie, ni si c\'est une reverse',(await fi('7'))===''&&(await fi('6'))===''); chk('les relevés ne se lisent qu\'une fois',lus.length===4,lus);
chk('la provenance est dite : marché américain, langues mêlées, eBay France',await w(()=>{ const d=document.querySelector('.tn-d'); d.open=true; return /américain/.test(d.innerText)&&/même fiche/.test(d.innerText)&&/pas ce qui va suivre/.test(d.innerText); }));
await p2.setViewportSize({width:360,height:700}); await p2.evaluate(()=>{ tendChoisir('tl','int'); tendEpoque('wizard'); }); const etroit=await w(()=>[...document.querySelectorAll('#tend *')].filter(e=>{ const r=e.getBoundingClientRect(); return r.width&&(r.right>innerWidth+1||r.left<-1); }).map(e=>e.className||e.tagName)); chk('à 360 px, le tableau tient',!etroit.length,etroit); await p2.close();
// Le vrai fichier publié : complet, plausible, et sans rien de personnel.
{ const lire=f=>JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'..','donnees',f),'utf8')), D=lire('tendances.json'), C=lire('tendances-cartes.json').c, E=x=>[...x.epoques,...x.series];
  chk('relevés publiés : deux langues, neuf époques, des séries nommées',['int','ja'].every(l=>D[l].epoques.length===9&&D[l].series.length>100&&D[l].series.every(s=>s.nom&&s.id&&s.sortie)));
  chk('...des chiffres possibles, et la courbe d\'accord avec le tableau',['int','ja'].every(l=>E(D[l]).every(e=>Object.values(e.p).every(x=>x===null||(x[0]>-95&&x[0]<2000&&x[2]>=15)))&&D[l].epoques.every(e=>{ const c=e.courbe[e.courbe.length-13]; return !e.p.a1||Math.abs((100/c-1)*100-e.p.a1[0])<=1.5; })));
  chk('...les sets de l\'appli y sont',['base1','base2','neo4','sv3pt5','me55','ja:SV2a'].every(k=>C[k]&&Object.keys(C[k]).length>20),Object.keys(C).length); chk('...cinq durées par carte',Object.values(C).every(s=>Object.values(s).every(x=>x.length===5))); }
chk('aucune erreur',!errs.length,errs);
let ok=0;R.forEach(([n,o,d])=>{ if(o)ok++; console.log((o?'✅ ':'❌ ')+n+(o?'':'  → '+JSON.stringify(d).slice(0,700))); }); console.log(`\n${ok}/${R.length}`);
await b.close(); process.exit(ok===R.length?0:1);
})().catch(e=>{ console.log('❌ arrêt : '+String(e).slice(0,400)); process.exit(1); });
