// ── Cartes : l'onglet Conseil ─────────────────────────────────────────────
// Compléter un set avec un budget, juger un prix, vendre ses doubles, et la
// carte achetée depuis Telegram. TCGdex est SIMULÉ ; montants inventés.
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
chk('aucune erreur',!errs.length,errs);
let ok=0;R.forEach(([n,o,d])=>{ if(o)ok++; console.log((o?'✅ ':'❌ ')+n+(o?'':'  → '+JSON.stringify(d).slice(0,700))); }); console.log(`\n${ok}/${R.length}`);
await b.close(); process.exit(ok===R.length?0:1);
})().catch(e=>{ console.log('❌ arrêt : '+String(e).slice(0,400)); process.exit(1); });
