// ════════════════════════════════════════════════════
// ANKI, TENU PAR LE PROFESSEUR — cartes, formats, réglage des paquets
// ════════════════════════════════════════════════════
// Chargé à la demande (ankiVers, dans app.js). Tout passe par l'extension
// AnkiConnect, qui n'écoute que sur ta machine. La première fois, Anki demande
// s'il accepte cette page ; ensuite, c'est mémorisé chez lui.
//
// Le professeur n'a qu'UN paquet, à ouvrir en premier. Il y met, après chaque
// leçon tenue, cinq mots au plus et une phrase à trou, puis les fautes qui
// reviennent. Un mot déjà présent dans le grand paquet de vocabulaire n'est
// jamais recréé : s'il y dort encore, sa carte passe dans le paquet du
// professeur, avec son enregistrement d'origine. Déjà vu et dû, il y passe aussi
// quand un plafond le retiendrait (ankiSortir). Quand ce grand paquet n'a plus
// rien de neuf, le professeur prend le relais avec ses propres mots (vocab.txt).
const ANKI_DECK='日本語 · Professeur', ANKI_MOT='Professeur 日本語 · mot', ANKI_TROU='Professeur 日本語 · phrase', ANKI_PRE='Professeur · ', ANKI_V=2;
const ANKI_CSS=`.card{font-family:"Hiragino Sans","Yu Gothic","Noto Sans JP","Noto Sans CJK JP",sans-serif;font-size:20px;line-height:1.6;text-align:center;padding:1em .5em}
.mot{font-size:54px;line-height:1.6}.ph{font-size:30px;line-height:2}.sens{font-size:26px;margin:.2em 0 .6em}.fr{font-size:20px}.ex{font-size:18px;margin-top:1em}.le{font-size:14px;opacity:.6;margin-top:1.4em}
rt{font-size:.42em;opacity:.8}.ka{font-size:22px;line-height:1.6;opacity:.85}.ka ruby,.ka rt{display:inline}.ka ruby{font-size:0}.ka rt{font-size:22px;opacity:1}
.ka:not(:has(rt)){display:none}
.q rt{visibility:hidden}.cloze{color:#2f6fed;font-weight:700}.nightMode .cloze,.night_mode .cloze{color:#8ab8ff}
.jp-ac{font-size:24px}.jp-ac i{font-style:normal;border-top:2px solid transparent;padding-top:2px}.jp-ac i.h{border-top-color:#2f6fed}.jp-ac i.d{border-right:2px solid #2f6fed}`;
const ANKI_SI=(f,h)=>`{{#${f}}}${h}{{/${f}}}`, ANKI_FIN=ANKI_SI('Explication','<div class="ex">{{Explication}}</div>')+ANKI_SI('Lecon','<div class="le">{{Lecon}}</div>')+ANKI_SI('Son','{{tts ja_JP:Son}}');
// La même phrase, tout en kana : le style montre les lectures à la place des kanji.
const ankiKa=f=>`<div class="ka" lang="ja">{{${f}}}</div>`;
const ANKI_MODELES=[
  {modelName:ANKI_MOT,inOrderFields:['Mot','Lecture','Accent','Sens','Phrase','Traduction','Explication','Lecon','Son'],css:ANKI_CSS,isCloze:false,cardTemplates:[{Name:'Carte',
    Front:'<div class="q"><div class="mot" lang="ja">{{Mot}}</div>'+ANKI_SI('Phrase','<div class="ph" lang="ja">{{Phrase}}</div>')+'</div>',
    Back:'<div class="mot" lang="ja">{{Lecture}}</div>{{Accent}}{{^Accent}}'+ankiKa('Lecture')+'{{/Accent}}<div class="sens">{{Sens}}</div>'+ANKI_SI('Phrase','<div class="ph" lang="ja">{{Phrase}}</div>'+ankiKa('Phrase')+'<div class="fr">{{Traduction}}</div>')+ANKI_FIN}]},
  {modelName:ANKI_TROU,inOrderFields:['Texte','Traduction','Explication','Lecon','Son'],css:ANKI_CSS,isCloze:true,cardTemplates:[{Name:'Phrase',
    Front:'<div class="ph" lang="ja">{{cloze:Texte}}</div><div class="fr">{{Traduction}}</div>',
    Back:'<div class="ph" lang="ja">{{cloze:Texte}}</div>'+ankiKa('cloze:Texte')+'<div class="fr">{{Traduction}}</div>'+ANKI_FIN}]}];

let ankiPaquetsVus=[], ankiEnCours=false;
async function ankiAppel(action,params={},ms=15000){ const c=new AbortController(), t=setTimeout(()=>c.abort(),ms); try{ const r=await fetch('http://127.0.0.1:8765',{method:'POST',body:JSON.stringify({action,version:6,params}),signal:c.signal}), j=await r.json(); if(j.error)throw new Error(j.error); return j.result; }finally{ clearTimeout(t); } }
async function ankiRelier(){
  let p; try{ p=await ankiAppel('requestPermission',{},120000); }catch(e){ toast('Anki ne répond pas. Ouvre-le sur cet ordinateur, avec l\'extension AnkiConnect (code 2055492159)','err'); return false; }
  if(!p||p.permission!=='granted'){ toast('Anki a refusé l\'accès à cette page','err'); return false; } if(p.requireApikey){ toast('AnkiConnect demande une clé : retire « apiKey » de sa configuration','err'); return false; }
  ankiPoser({relie:true}); return ankiLire(true); }

// ── Les paquets ──
const ankiGroupe=n=>n===ANKI_DECK?'prof':/kana|hiragana/i.test(n)?'kana':/rtk|kanji|漢字|heisig/i.test(n)?'anki_k':/gram|jtest|文法/i.test(n)?'anki_g':'anki_v';
const ankiJaponais=n=>/日本|japon|japan|jlpt|nihongo|kaishi|tango|genki|wanikani|tofugu|rtk|heisig|kanji|kana|hiragana|jtest|漢字|文法|語彙|\bn[1-5]\b/i.test(n);
const ankiChoix=l=>{ const c=ankiCfg().paquets; return l.filter(n=>n===ANKI_DECK||(c?c.includes(n):ankiJaponais(n))); };
const ankiEch=s=>s.replace(/(["*_\\])/g,'\\$1'), ankiDe=n=>`"deck:${ankiEch(n)}"`;
const ankiCompte=q=>ankiAppel('findCards',{query:q}).then(l=>l.length);
// Un paquet et ses sous-paquets du même genre ne font qu'un. Un simple dossier
// (« Japonais », « 日本語 ») ne regroupe rien : ses sous-paquets comptent chacun.
function ankiUnites(p){ const l=p.filter(n=>ankiGroupe(n)!=='prof').sort(), u=[], pris=new Set(), dossier=n=>/^(?:japonais|japanese|日本語|jlpt|langues?)$/i.test(n.split('::').pop().trim());
  l.forEach(n=>{ if(pris.has(n))return; const s=l.filter(m=>m.startsWith(n+'::')), un=s.length&&!dossier(n)&&s.every(m=>ankiGroupe(m)===ankiGroupe(n)), decks=un?[n,...s]:[n]; decks.forEach(d=>pris.add(d)); u.push({nom:n,groupe:ankiGroupe(n),decks,q:ankiDe(n)+(s.length&&!un?` -${ankiDe(n+'::').slice(0,-1)}*"`:'')}); }); return u; }

// ── Le tri du professeur ──
// Un seul paquet de mots, un seul de kanji ; la grammaire et les kana se
// travaillent ici. Quand le retard est grand : un plafond par jour, les cartes
// les mieux sues d'abord (ce sont elles qu'on sauve à peu de frais), et rien
// de neuf ailleurs que dans les leçons. Fonction pure : elle décide, ankiRegler applique.
const ANKI_JOUR=90, ANKI_RETARD=120, ANKI_SORTIE=20, ANKI_TOUT=9999, ANKI_LECON=6, ANKI_STOCK=14, ANKI_LOIN=1e6, ANKI_AVANCE=3, ANKI_SORTIES={v:15,k:10}, ANKI_TAG_K='kanji-de-lecon';
function ankiPlan(l,o){
  const tri=(g,re)=>l.filter(x=>x.groupe===g&&x.total).sort((a,b)=>(re.test(b.nom)-re.test(a.nom))||(/fran|\bfr\b/i.test(b.nom)-/fran|\bfr\b/i.test(a.nom))||b.total-a.total), V=tri('anki_v',/kaishi/i), K=tri('anki_k',/rtk|heisig|remembering|dans la t[êe]te/i), voc=V[0], kan=K[0];
  const retard=[voc,kan].reduce((s,x)=>s+(x?x.dues:0),0), ratt=retard>(o.ratt?ANKI_SORTIE:ANKI_RETARD), pk=kan?Math.min(voc?30:ANKI_JOUR,Math.max(10,kan.dues)):0, so=o.sortis||{v:0,k:0}, pv=ANKI_JOUR-pk, pris=n=>n?`. Aujourd'hui, ${n} sont passées dans le paquet du professeur, pour tes leçons`:'', L=[], par=Math.max(3,(o.cartes||0)-(o.lecon===false?0:ANKI_LECON)), relais=!ratt&&(!voc||voc.neuves===0)?par:0;
  L.push({nom:ANKI_DECK,decks:[ANKI_DECK],role:'prof',neuves:relais?Math.max(10,(o.cartes||0)+2):10,revues:ANKI_TOUT,dit:relais?`Tes leçons, tes fautes tenaces, et ${relais} mots courants par jour. À ouvrir en premier.`:'Les mots et les phrases de tes leçons, et tes fautes tenaces. À ouvrir en premier.'});
  if(voc){ const n=ratt||relais?0:par; L.push({nom:voc.nom,decks:voc.decks,role:'garde',neuves:n,revues:ratt?pv-so.v:ANKI_TOUT,dit:ratt?`${pv} révisions par jour, rien de neuf pour l'instant${pris(so.v)}`:relais?'Tous ses mots sont vus : ses révisions seulement':`${n} nouveaux mots par jour, et ses révisions`}); }
  if(kan){ const n=ratt||!o.kanji?0:3; L.push({nom:kan.nom,decks:kan.decks,role:'garde',neuves:n,revues:ratt?pk-Math.min(pk,so.k):ANKI_TOUT,dit:ratt?`${pk} révisions par jour, rien de neuf pour l'instant${pris(so.k)}`:n?`${n} nouveaux kanji par jour, et ses révisions`:'Ses révisions seulement : les kanji viennent maintenant avec les mots'}); }
  const POURQUOI={anki_v:'un seul paquet de mots à la fois',anki_k:'un seul paquet de kanji à la fois',anki_g:'la grammaire se révise avec le cours',kana:'les kana se travaillent ici'};
  l.filter(x=>x!==voc&&x!==kan&&x.total).forEach(x=>L.push({nom:x.nom,decks:x.decks,role:'pause',neuves:0,revues:0,dit:POURQUOI[x.groupe]}));
  return {le:td(),retard,ratt,relais,jours:ratt?Math.ceil(retard/ANKI_JOUR):0,voc:voc?voc.nom:'',kan:kan?kan.nom:'',lignes:L,signe:JSON.stringify(L.map(x=>[x.nom,x.neuves,x.revues,ratt]))}; }
// Pendant un rattrapage, le plafond montre les cartes les mieux sues d'abord : un mot
// ou un kanji de leçon un peu oublié attendrait des semaines. Ceux qui sont dus passent
// donc dans le paquet du professeur, sans plafond, avec leur historique : les trois
// prochaines leçons d'abord, puis celles déjà tenues. Leur paquet en montre autant de moins.
const ankiCle=s=>jpNu(String(s||'').replace(/<[^>]*>/g,'')).replace(/[\s〜～]/g,'').replace(/(.)する$/,'$1');
const ankiSortis=()=>{ const x=ankiCfg().sortis||{}; return x.le===td()?{v:x.v,k:x.k}:{v:0,k:0}; };
async function ankiMotsLecons(suite){ const su=jpProg().L.filter(jpCoursSu).reverse(), l=[...suite,...su], v=new Map(), k=new Map(), met=(M,x)=>{ if(x&&!M.has(x))M.set(x,M.size); }; await jpcNiveaux(l.map(e=>e.id));
  l.forEach(e=>{ const o=JPC.L.get(e.id); if(o)[...o.m,...[...o.e,...o.d].flatMap(p=>jpcGloses(p.src).map(x=>x.mot))].forEach(m=>{ met(v,ankiCle(m)); [...m].forEach(c=>{ if(/[\u3400-\u9fff]/.test(c))met(k,c); }); }); }); return {v,k}; }
// Rend le nombre de mots (v) et de kanji (k) sortis. Une fouille par jour, ou quand les prochaines leçons changent.
async function ankiSortir(voc,kan,dit){
  const suite=jpProg().L.filter(e=>!jpCoursSu(e)).slice(0,ANKI_AVANCE), cle=td()+'|'+suite.map(e=>e.id), n=ankiSortis(), pris={v:0,k:0}; if(!dit&&(ankiCfg().sortis||{}).cle===cle)return pris;
  const M=await ankiMotsLecons(suite), face={v:f=>{ const c=ANKI_CHAMPS.find(x=>f[x]); return c?ankiCle(f[c].value):''; },k:f=>Object.values(f).map(x=>ankiCle(x.value)).find(x=>/^[\u3400-\u9fff]$/.test(x))};
  for(const [g,x] of [['v',voc],['k',kan]]){ const place=ANKI_SORTIES[g]-n[g]; if(!x||!x.dues||place<=0)continue;
    const ids=await ankiAppel('findNotes',{query:x.q+' is:due'}), N=ids.length?await ankiAppel('notesInfo',{notes:ids},60000):[], l=N.map(y=>[y.noteId,M[g].get(face[g](y.fields))]).filter(y=>y[1]!=null).sort((a,b)=>a[1]-b[1]).slice(0,place).map(y=>y[0]);
    const cards=l.length?await ankiAppel('findCards',{query:`${x.q} is:due nid:${l.join(',')}`}):[]; if(!cards.length)continue;
    if(g==='k')await ankiAppel('addTags',{notes:l,tags:ANKI_TAG_K}); await ankiAppel('changeDeck',{cards,deck:ANKI_DECK}); x.dues-=cards.length; pris[g]=cards.length; n[g]+=cards.length; ankiPoser({sortis:{le:td(),...n}}); }
  ankiPoser({sortis:{cle,le:td(),...n}}); return pris; }
// Chaque paquet reçoit son propre groupe d'options, copié du sien : tes étapes
// et tes réglages restent. Les anciens sont retenus AVANT de rien changer.
async function ankiRegler(auto){
  const P=ankiCfg().plan, rates=[]; if(!P)return false;
  try{
    await ankiAppel('createDeck',{deck:ANKI_DECK});
    for(const x of P.lignes){ const c=ankiCfg(), avant={...c.avant}, ordre={...c.ordre}, groupes={...c.groupes}, lire=d=>ankiAppel('getDeckConfig',{deck:d});
      const k=await lire(x.nom); if(!k||k.dyn||!k.new||!k.rev){ rates.push(x.nom); continue; }
      if(!String(k.name).startsWith(ANKI_PRE)){
        const bons=[]; for(const d of x.decks){ const y=d===x.nom?k:await lire(d); if(!y||y.dyn)continue; bons.push(d); if(!String(y.name).startsWith(ANKI_PRE))avant[d]=y.id; }
        ordre[x.nom]=+k.reviewOrder||0; ankiPoser({avant,ordre});
        const poser=async id=>id&&await ankiAppel('setDeckConfigId',{decks:bons,configId:id})&&String((await lire(x.nom)).id)===String(id);
        if(!await poser(groupes[x.nom]).catch(()=>false)){ const id=await ankiAppel('cloneDeckConfigId',{name:ANKI_PRE+x.nom,cloneFrom:String(k.id)}); if(!await poser(id)){ rates.push(x.nom); continue; } groupes[x.nom]=id; ankiPoser({groupes}); } }
      const g=await lire(x.nom), ecrire=async o=>{ g.new.perDay=x.neuves; g.rev.perDay=x.revues; g.reviewOrder=o; return ankiAppel('saveDeckConfig',{config:g}); }, or=ordre[x.nom]||0;
      if(!await ecrire(P.ratt&&x.role==='garde'?11:or)&&P.ratt)await ecrire(4);          // 11 : les mieux sues d'abord ; 4 : même idée, pour un Anki plus ancien
      const v=await lire(x.nom); if(!v||+v.new.perDay!==x.neuves||+v.rev.perDay!==x.revues)rates.push(x.nom); }
    ankiPoser({regle:true,signe:rates.length?'':P.signe}); ankiAppel('sync',{},60000).catch(()=>{});
    if(rates.length)toast(`Anki n'a pas accepté le réglage de : ${rates.join(', ')}`,'err'); else if(!auto)toast('Anki est réglé. Ouvre d\'abord le paquet du professeur','ok');
    renderCurrentPage(); return !rates.length;
  }catch(e){ if(!auto)toast('Réglage interrompu : '+e.message,'err'); return false; } }
async function ankiRendre(){
  const a=ankiCfg().avant||{}; try{ const rates=[]; for(const [d,id] of Object.entries(a))if(!await ankiAppel('setDeckConfigId',{decks:[d],configId:id}))rates.push(d);
    ankiPoser({regle:false,signe:'',avant:Object.fromEntries(rates.map(d=>[d,a[d]]))}); ankiAppel('sync',{},60000).catch(()=>{}); toast(rates.length?`À remettre à la main : ${rates.join(', ')}`:'Tes réglages d\'Anki sont revenus',rates.length?'err':'ok'); renderCurrentPage();
  }catch(e){ toast('Anki ne répond pas : '+e.message,'err'); } }

// ── La lecture : où tu en es, puis ce que le professeur en fait ──
// Une lecture à la fois : deux de front créeraient deux fois les mêmes réglages.
let ankiFil=Promise.resolve();
function ankiLire(dit){ return ankiFil=ankiFil.then(()=>ankiLireUne(dit)); }
// De retour d'Anki, une seule question suffit : le nombre de révisions du jour a-t-il bougé ?
async function ankiRevenir(){ try{ const n=await ankiAppel('getNumCardsReviewedToday',{},5000); if(jpAttente().length||ankiCfg().vu!==td()+'|'+n)await ankiLire(); }catch(e){} }
// dit : demandée au bouton. Anki se synchronise d'abord, pour que les révisions du téléphone comptent.
async function ankiLireUne(dit){
  try{
    if(dit)await ankiAppel('sync',{},60000).catch(()=>{}); const vu=await ankiAppel('getNumCardsReviewedToday').catch(()=>null);
    const noms=await ankiAppel('deckNames'); ankiPaquetsVus=noms.sort(); const p=ankiChoix(noms); if(!p.length){ if(dit)toast('Relié. Choisis tes paquets de japonais','info'); renderCurrentPage(); return true; }
    const U=ankiUnites(p); for(const x of U){ x.total=await ankiCompte(x.q); x.dues=x.total?await ankiCompte(x.q+' is:due'):0; if(x.groupe==='anki_v'&&x.total)x.neuves=await ankiCompte(x.q+' is:new -is:suspended'); }
    const s=jpSeance(), plan=()=>ankiPlan(U,{cartes:s.cartes,lecon:!!jpCoursSuivante(),kanji:!!s.phase&&jpBlocsDe(s.phase).some(b=>b.code==='anki_k'),ratt:(ankiCfg().plan||{}).ratt,sortis:ankiSortis()});
    let P=plan(); const pris=P.ratt&&ankiCfg().regle?await ankiSortir(U.find(x=>x.nom===P.voc),U.find(x=>x.nom===P.kan),dit):{v:0,k:0}, sorties=ankiSortisDit(pris); if(sorties)P=plan(); ankiPoser({plan:P});
    // Le compte des mots sus ne prend ni les kanji, ni les phrases ; le retard, une fois le tri accepté, ignore les paquets en pause.
    const tout=[...U.filter(x=>x.total).map(x=>x.q.includes(' -')?`(${x.q})`:x.q),...p.filter(n=>n===ANKI_DECK).map(ankiDe)], ou=l=>`(${l.join(' OR ')})`, mots=[...U.filter(x=>x.groupe==='anki_v'&&x.total).map(x=>x.q.includes(' -')?`(${x.q})`:x.q),...p.filter(n=>n===ANKI_DECK).map(ankiDe)], suivis=ankiCfg().regle?[...P.lignes.filter(x=>x.role==='garde').map(x=>U.find(u=>u.nom===x.nom).q),...p.filter(n=>n===ANKI_DECK).map(ankiDe)].map(q=>`(${q})`):tout, c=(l,q)=>l.length?ankiCompte(`${ou(l)} ${q}`):0;
    const [mures,jeunes,neuves,retard,sus]=[await c(tout,'prop:ivl>=21'),await c(tout,'-is:new prop:ivl<21'),await c(tout,'is:new'),await c(suivis,'is:due'),await c(mots,`prop:ivl>=21 -tag:phrase -tag:${ANKI_TAG_K}`)];
    if(ankiCfg().modele&&ankiCfg().modele!==ANKI_V){ await jpcCharger('mots'); await ankiPreparer(); }
    const minuit=new Date(td()+'T04:00').getTime(), il30=Date.now()-30*864e5; let rev=0,juste=0,auj=0; const parBloc={};
    for(const n of p){ const h=await ankiAppel('cardReviews',{deck:n,startID:il30}), g=ankiGroupe(n)==='prof'?'anki_v':ankiGroupe(n); h.forEach(r=>{ if(r[8]===1){ rev++; if(r[3]>1)juste++; } if(r[0]>=minuit){ auj++; parBloc[g]=(parBloc[g]||0)+1; } }); }
    await JP_ANK.mettre({date:td(),mures:String(mures),jeunes:String(jeunes),neuves:String(neuves),retard:String(retard),revues:String(auj),reussite:rev?String(Math.round(1000*juste/rev)/10):'',mots:String(sus)});
    await jpSauverMesure({id:'anki-'+td().slice(0,7),date:td(),cle:'vocab_connus',valeur:sus,note:'Anki'});
    const env=await ankiEnvoyer(true)+(P.relais?await ankiRelais(P.relais):0); if(ankiCfg().regle&&ankiCfg().signe!==P.signe)await ankiRegler(true);
    // Ce qu'il reste à voir aujourd'hui, limites comprises. Un simple coup d'œil en cours de route ne coche rien : il faut avoir fini, être bien avancé, ou l'avoir demandé.
    const st=await ankiAppel('getDeckStats',{decks:[...(env||p.includes(ANKI_DECK)?[ANKI_DECK]:[]),...P.lignes.filter(x=>x.role==='garde').map(x=>x.nom)]}).catch(()=>null), reste=st?Object.values(st).reduce((s,x)=>s+x.new_count+x.learn_count+x.review_count,0):null;
    ankiPoser({vu:td()+'|'+vu,reste:{le:td(),n:reste}});
    if(dit||!reste||auj>=ANKI_JOUR/2)for(const [b,n] of Object.entries(parBloc))if(n>=(reste===0?1:5)&&!jpFaits(td()).includes(b))await jpFait(b);
    if(dit)toast(`Anki relu : ${sus} mots sus, ${auj} révisions aujourd'hui${env?`, ${env} carte${env>1?'s':''} du professeur`:''}${sorties?`, ${sorties} à revoir pour tes leçons`:''}`,'ok'); renderCurrentPage(); return true;
  }catch(e){ if(dit)toast('Anki ne répond pas : '+e.message,'err'); return false; } }

// ── Les cartes ──
const ankiDonnees=c=>{ try{ return JSON.parse(c.donnees)||{}; }catch(e){ return {}; } };
const ankiSrc=s=>String(s||'').replace(/ /g,''), ankiRub=s=>jpRuby(ankiSrc(s).replace(/[{}]/g,'')), ankiVoix=s=>jpNu(ankiSrc(s).replace(/[{}]/g,'').replace(/[（(][^（()）]*[)）]/g,''));
// Une ligne de jp_cartes devient une note Anki : un mot dans sa phrase, ou une phrase à trou.
function ankiNote(c){
  const d=ankiDonnees(c), e=d.l?jpProg().par.get(d.l):null, lecon=e?`${e.niv} · ${e.n} · ${tdEsc(e.t)}`:'', trou=x=>`{{c1::${x}}}`, note=(modelName,fields,tags)=>({deckName:ANKI_DECK,modelName,fields,tags:['professeur',...tags,...(d.l?['lecon::'+d.l]:[])],options:{allowDuplicate:false}});
  if(d.t==='trou')return note(ANKI_TROU,{Texte:jpRuby(ankiSrc(d.src)).replace(/\{([^{}]*)\}/g,(m,x)=>trou(x)),Traduction:tdEsc(c.verso),Explication:e?jpRuby(e.f):'',Lecon:lecon,Son:ankiVoix(d.src)},['phrase']);
  if(d.t==='faute'){ const q=jpRuby(d.q), b=jpRuby(d.bon), i=q.includes('＿'), son=i?ankiVoix(d.q.replace('＿',d.bon)):ankiVoix(d.bon); return note(ANKI_TROU,{Texte:i?q.replace('＿',()=>trou(b)):`${q}<br>${trou(b)}`,Traduction:'',Explication:jpRuby(c.note),Lecon:'Une faute à toi',Son:/[\u3040-\u30ff\u4e00-\u9fff]/.test(son)?son:''},['phrase','faute']); }
  const mot=jpNu(c.recto), m=/^([\u3040-\u30ff・\s]+) — ([\s\S]*)$/.exec(c.verso), lu=m?m[1].trim():'', x=JPC.mots.get(mot)||JPC.banque.get(mot);
  const an=lu?jpAnnote(mot,lu):c.recto, seul=lu&&an===mot&&/[\u3400-\u9fff]/.test(mot);       // une lecture qui ne se répartit pas se pose sur l'ensemble
  return note(ANKI_MOT,{Mot:tdEsc(mot),Lecture:seul?`<ruby>${tdEsc(mot)}<rt>${tdEsc(lu)}</rt></ruby>`:jpRuby(an),Accent:x&&(!lu||x.lu===lu)?jpcAccent(x):'',Sens:tdEsc(m?m[2]:c.verso),Phrase:d.ph?ankiRub(d.ph):'',Traduction:tdEsc(d.tr||''),Explication:d.t?'':jpRuby(c.note),Lecon:lecon||(d.b?tdEsc(c.note):''),Son:(lu||mot)+(d.ph?'。'+ankiVoix(d.ph):'')},d.b?['mot','courant']:['mot']); }
async function ankiPreparer(){
  await ankiAppel('createDeck',{deck:ANKI_DECK}); const v=await ankiAppel('modelNames'), maj=ankiCfg().modele!==ANKI_V;
  for(const m of ANKI_MODELES)if(!v.includes(m.modelName))await ankiAppel('createModel',m); else if(maj){ await ankiAppel('updateModelTemplates',{model:{name:m.modelName,templates:Object.fromEntries(m.cardTemplates.map(t=>[t.Name,{Front:t.Front,Back:t.Back}]))}}); await ankiAppel('updateModelStyling',{model:{name:m.modelName,css:m.css}}); }
  if(maj){ await ankiReprendre(); ankiPoser({modele:ANKI_V}); } }
// Quand le modèle change, la lecture des cartes déjà parties est réécrite si elle diffère. Leur historique ne bouge pas.
async function ankiReprendre(){ const L=new Map(jpDe(JP_CAR).filter(c=>c.statut==='envoyee').map(c=>ankiNote(c)).filter(n=>n.modelName===ANKI_MOT).map(n=>[n.fields.Mot,n.fields.Lecture])), ids=L.size?await ankiAppel('findNotes',{query:`"note:${ANKI_MOT}"`}):[];
  for(const n of ids.length?await ankiAppel('notesInfo',{notes:ids}):[]){ const l=L.get(n.fields.Mot.value); if(l&&l!==n.fields.Lecture.value)await ankiAppel('updateNoteFields',{note:{id:n.noteId,fields:{Lecture:l}}}); } }
// Un mot courant attend derrière ceux des leçons : sa place parmi les cartes neuves est repoussée loin.
const ankiApres=async(id,mot)=>{ try{ const rang=[...JPC.banque.keys()].indexOf(mot); for(const card of await ankiAppel('findCards',{query:'nid:'+id}))await ankiAppel('setSpecificValueOfCard',{card,keys:['due'],newValues:[ANKI_LOIN+rang]}); }catch(e){} };
// Le relais : deux semaines de mots d'avance, pour qu'Anki en ait toujours, même sans ouvrir l'appli.
async function ankiRelais(n){ let manque=n*ANKI_STOCK-await ankiCompte(ankiDe(ANKI_DECK)+' is:new'), tot=0;
  for(let i=0;i<5&&manque>0;i++){ const l=await jpcBanqueSuite(Math.min(60,manque)); if(!l.length)break; await jpCartesAjouter(l); const k=await ankiEnvoyer(true); tot+=k; manque-=k; }
  return tot; }
const ANKI_CHAMPS=['Word','Mot','Vocabulary-Kanji','Expression','Vocab','Kanji','Front','Recto'];
// Rend le nombre de cartes entrées dans le paquet du professeur. auto : sans un mot, sauf s'il y a du nouveau.
async function ankiEnvoyer(auto){
  if(!jpAttente().length||ankiEnCours)return 0; if(!ankiCfg().relie){ if(!auto)await ankiRelier(); return 0; }
  ankiEnCours=true; const faits=[], n={creees:0,sorties:0,sues:0}, range=(c,statut)=>{ c.statut=statut; faits.push(c); }; let panne='';
  try{
    await jpcCharger('mots'); if(jpAttente().some(c=>ankiDonnees(c).b))await jpcCharger('vocab'); await ankiPreparer(); const voc=(ankiCfg().plan||{}).voc;
    for(const c of jpAttente()){ const x=ankiNote(c);
      if(voc&&x.modelName===ANKI_MOT){ const mot=ankiEch(jpNu(c.recto)).replace(/:/g,'\\:'), ou=`(${ANKI_CHAMPS.map(f=>`"${f}:${mot}"`).join(' OR ')})`, q=`${ankiDe(voc)} ${ou}`;
        if(await ankiCompte(q)||await ankiCompte(`${ankiDe(ANKI_DECK)} -"note:${ANKI_MOT}" ${ou}`)){ const dort=await ankiAppel('findCards',{query:q+' is:new -is:suspended'}); if(dort.length){ await ankiAppel('changeDeck',{cards:dort,deck:ANKI_DECK}); n.sorties++; }else n.sues++; range(c,'connue'); continue; } }
      try{ const id=await ankiAppel('addNote',{note:x}); n.creees++; if(ankiDonnees(c).b)await ankiApres(id,c.recto); }catch(e){ if(!/duplicate/i.test(e.message))throw e; } range(c,'envoyee'); }
  }catch(e){ panne=e.message; }
  ankiEnCours=false; if(faits.length)await JP_CAR.mettre(...faits); const k=n.creees+n.sorties; if(k)ankiAppel('sync',{},60000).catch(()=>{});
  if(panne){ if(!auto)toast('Envoi interrompu : '+panne,'err'); } else if(!auto)toast([n.creees&&`${n.creees} carte${n.creees>1?'s':''} créée${n.creees>1?'s':''}`,n.sorties&&`${n.sorties} sortie${n.sorties>1?'s':''} de ${ankiCfg().plan.voc}`,n.sues&&`${n.sues} déjà connue${n.sues>1?'s':''}`].filter(Boolean).join(', ')||'Rien de nouveau','ok');
  if(faits.length)renderCurrentPage(); return k; }

// ── Le panneau, dans Progrès ──
function ankiCocher(n,on){ const c=new Set(ankiChoix(ankiPaquetsVus)); if(on)c.add(n); else c.delete(n); ankiPoser({paquets:[...c]}); }
// Anki parle avec les voix de Windows. Le navigateur voit les mêmes : s'il n'en trouve pas de japonaise, les cartes sont muettes.
const ankiMuet=()=>{ const v='speechSynthesis' in window?speechSynthesis.getVoices():[]; return /Windows/.test(navigator.userAgent)&&v.some(x=>x.localService)&&!v.some(x=>x.localService&&/^ja/i.test(x.lang)); };
function ankiPanneau(){
  const E=tdEsc, c=ankiCfg(), P=c.plan, att=jpAttente().length, mobile=matchMedia('(pointer:coarse)').matches, s=n=>n>1?'s':'';
  if(mobile)return att?`<div class="clo-p">${att} carte${s(att)} du professeur : elles partiront depuis l'ordinateur, Anki ouvert.</div>`:'';
  if(!c.relie)return `<div class="clo-h"><button class="btn-nav" onclick="ankiVers('ankiRelier')">Relier Anki</button></div><div class="clo-p">${att?`${att} carte${s(att)} attend${att>1?'ent':''}. `:''}Anki ouvert, avec l'extension AnkiConnect (Outils → Extensions → code 2055492159). Il te demandera d'accepter cette page.</div>`;
  const lignes=P?P.lignes.map(x=>`<div class="fi-r"><div class="fi-m"><b>${E(x.nom)}</b><span>${E(x.role==='pause'?x.dit[0].toUpperCase()+x.dit.slice(1):x.dit)}</span></div><span class="fi-b">${x.role==='pause'?'en pause':x.role==='prof'?'le sien':'gardé'}</span></div>`).join(''):'';
  return `${ankiMuet()?'<div class="clo-p"><b>Tes cartes sont muettes :</b> il manque la voix japonaise de Windows. Paramètres → Heure et langue → Voix → Ajouter des voix → Japonais, puis relance Anki et ton navigateur.</div>':''}${att?`<div class="clo-h"><button class="btn-nav" onclick="ankiEnvoyer()">Envoyer ${att} carte${s(att)}</button></div>`:''}
    ${P&&P.ratt?`<div class="clo-p"><b>${P.retard} cartes en retard.</b> ${ANKI_JOUR} par jour, les mieux sues d'abord : au moins ${P.jours} jours. D'ici là, rien de neuf hors de tes leçons.</div>`:''}
    ${P?c.regle?`<details><summary>Réglé par le professeur</summary>${lignes}<div class="clo-h"><button class="clo-b" onclick="ankiRendre()">Rendre mes réglages</button></div></details>`:`${lignes}<div class="clo-h"><button class="btn-nav" onclick="ankiRegler()">Laisser le professeur régler Anki</button></div><div class="clo-p">Il change les limites par jour, et prend dans son paquet les cartes utiles à tes leçons. Leur historique ne bouge jamais. Un bouton rendra tes réglages.</div>`:''}
    ${ankiPaquetsVus.length?`<details><summary>Paquets suivis</summary>${ankiPaquetsVus.filter(n=>n!==ANKI_DECK).map(n=>`<label class="jv-c clo-c"><input type="checkbox"${ankiChoix([n]).length?' checked':''} data-n="${E(n)}" onchange="ankiCocher(this.dataset.n,this.checked)"> ${E(n)}</label>`).join('')}</details>`:''}`; }
