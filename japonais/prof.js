// ════════════════════════════════════════════════════
// LE PROFESSEUR DE JAPONAIS — leçons, exercices, révisions, bilans, kana
// ════════════════════════════════════════════════════
// Chargé à la première leçon ouverte (jpVers, dans app.js). Le sommaire, la
// mémoire des points et la décision du jour vivent dans app.js ; ici, tout ce
// qui a besoin du texte des leçons.
//
// Les fichiers n5.txt, n4.txt, n3.txt, une ligne par élément :
//   # id · x explication · p piège · m mot;mot · e phrase {cible}|français|autres réponses
//   d A|réplique|français · c question|bonne|trois fausses|pourquoi
//   t titre du texte|français · r phrase du texte|français (bilans)
// Les lectures suivent le kanji entre crochets, 学生[がくせい] ; une espace sépare
// les morceaux de la phrase : elle ne s'affiche pas, elle sert aux exercices.
// mots.txt : mot|lecture|sens|accent|niveau|formes rencontrées.
// vocab.txt : les mots courants que le cours ne voit pas, du plus utile au plus rare,
//   mot|lecture|sens|accent|niveau|phrase|français. Ils prennent le relais de Kaishi dans Anki.
// textes.txt : la lecture régulière, un texte par chapitre (# l-n5-b1 · t · r · c), et en tête
//   w mot|lecture|sens|accent|formes : les mots que le cours n'a pas vus.
// Lectures et accents : UniDic (NINJAL). Textes, exemples et traductions : écrits pour ce cours.
const JPC={L:new Map(),mots:new Map(),formes:new Map(),banque:new Map(),pret:new Map()};
const jpcFichier=async n=>{ const r=await fetch(`japonais/${n}.txt?v=${APP_VERSION}`); if(!r.ok)throw new Error(n); return r.text(); };
// n : N5, N4, N3, mots ou vocab. Une seule lecture par fichier ; un échec se retente.
function jpcCharger(n){ if(!JPC.pret.has(n))JPC.pret.set(n,jpcFichier(n.toLowerCase()).then({mots:jpcMots,vocab:jpcVocab}[n]||jpcLire).catch(e=>{ JPC.pret.delete(n); throw e; })); return JPC.pret.get(n); }
const jpcNiveaux=ids=>Promise.all(['mots',...new Set(ids.map(id=>jpProg().par.get(id)).filter(Boolean).map(e=>e.niv))].map(jpcCharger));
function jpcMots(txt){ txt.split('\n').forEach(l=>{ const [mot,lu,sens,ac,niv,f]=l.split('|'); if(!mot)return; const x={mot,lu,sens,ac:ac===''||ac==null?null:+ac,niv}; JPC.mots.set(mot,x); [mot,...(f||'').split(' ')].forEach(y=>{ if(y&&(!JPC.formes.has(y)||y===mot))JPC.formes.set(y,x); }); }); }
function jpcVocab(txt){ txt.split('\n').forEach(l=>{ const [mot,lu,sens,ac,niv,src,fr]=l.split('|'); if(mot)JPC.banque.set(mot,{mot,lu:lu||mot,sens,ac:ac?+ac:null,niv:'N'+niv,src,fr}); }); }
function jpcLire(txt){ let o=null; const ph=s=>{ const [src,fr,alt]=s.split('|'); return {src:src.replace(/\} ?\{/g,' '),fr,alt:alt?alt.split('/'):[]}; };
  txt.split('\n').forEach(l=>{ const k=l[0], s=l.slice(2); if(!s)return; if(k==='#'){ JPC.L.set(s,o={id:s,x:[],p:'',m:[],e:[],d:[],c:[],t:null,r:[]}); return; }
    if(k==='w'){ const [mot,lu,sens,ac,f]=s.split('|'), x={mot,lu:lu||mot,sens,ac:ac?+ac:null,niv:''}; f.split(' ').forEach(y=>{ if(!JPC.formes.has(y))JPC.formes.set(y,x); }); return; }
    if(k==='x')o.x.push(s); else if(k==='p')o.p=s; else if(k==='m')o.m=s.split(';'); else if(k==='e')o.e.push(ph(s)); else if(k==='r')o.r.push(ph(s)); else if(k==='t')o.t=s.split('|');
    else if(k==='d'){ const i=s.indexOf('|'); o.d.push({qui:s.slice(0,i),...ph(s.slice(i+1))}); }
    else if(k==='c'){ const p=s.split('|'); o.c.push({q:p[0],bon:p[1],choix:p.slice(1,5),pourquoi:p[5]}); } }); }

// ── Une phrase ──
const jpcNet=s=>s.replace(/[{} ]/g,'');                              // ce qui s'affiche, lectures comprises
const jpcHtml=s=>jpRuby(s.replace(/ /g,'')).replace(/\{/g,'<i class="jp-ci">').replace(/\}/g,'</i>');
const JPC_PART=new Set('は が を に で と へ も の か や から まで より ね よ よね です だ でした だった ので のに けど し ば な'.split(' '));
// Les morceaux à ranger : la ponctuation part, et les particules se collent au mot quand la phrase est longue.
function jpcMorceaux(src){ const l=src.replace(/[{}]/g,'').split(' ').map(x=>x.replace(/[、。？！「」]/g,'')).filter(Boolean); if(l.length<=6)return l;
  return l.reduce((o,x)=>{ if(o.length&&JPC_PART.has(x))o[o.length-1]+=x; else o.push(x); return o; },[]); }
// Le mot à mot d'une phrase, d'après les mots du cours.
function jpcGloses(src){ const vus=new Set(), o=[]; src.replace(/[{}]/g,'').split(' ').forEach(m=>{ const nu=jpNu(m).replace(/[、。？！「」『』…]/g,''); for(let n=nu.length;n>0;n--){ const x=JPC.formes.get(nu.slice(0,n)); if(x&&(n>1||n===nu.length||/[\u3400-\u9fff]/.test(nu[0]))){ if(!vus.has(x.mot)&&!/^[ぁ-ん]$/.test(x.mot)){ vus.add(x.mot); o.push(x); } break; } } }); return o; }
const jpcMotTxt=x=>x.mot===x.lu?x.mot:`${x.mot}（${x.lu}）`;
// L'accent de hauteur : un trait au-dessus de ce qui se dit haut, une marche là où la voix redescend.
function jpcAccent(x){ if(x.ac==null)return tdEsc(x.lu); const m=x.lu.match(/.[ゃゅょぁぃぅぇぉャュョァィゥェォ]?/g)||[], n=x.ac;
  return `<span class="jp-ac" title="${n===0?'Accent plat : la voix monte et reste haute':`La voix redescend après « ${tdEsc(m.slice(0,n).join(''))} »`}">${m.map((c,i)=>{ const haut=n===1?i===0:i>0&&(n===0||i<n); return `<i class="${haut?'h':''}${n&&i===n-1?' d':''}">${tdEsc(c)}</i>`; }).join('')}</span>`; }

// ── Les exercices, tirés d'une leçon ──
const jpcAutres=(l,x,n)=>exMelange([...new Set(l)].filter(y=>y&&y!==x)).slice(0,n);
const jpcDe=id=>jpProg().par.get(id)||{t:'',niv:'N5',n:0};
function jpcFaire(o){ const e=jpcDe(o.id), base={ref:'c:'+o.id,niv:e.niv,comp:'grammaire',point:e.t}, voix=!!jpVoix(), P=[...o.e,...o.d], fr=P.map(p=>p.fr), F={
  qcm:o.c.map(c=>({...c,type:'qcm',...base})),
  trou:o.e.flatMap(p=>{ const n=(p.src.match(/\{/g)||[]).length; return Array.from({length:n},(_,k)=>{ let i=-1, bon=''; const q=p.src.replace(/\{([^}]*)\}/g,(m,a)=>{ if(++i!==k)return a; bon=a; return '＿'; }); return {type:'trou',q:jpcNet(q),bon:jpcNet(bon),accepte:n===1?p.alt:[],indice:p.fr,...base}; }); }),
  ordre:P.map(p=>({type:'ordre',q:p.fr,mots:jpcMorceaux(p.src),bon:jpcNet(p.src),...base})).filter(x=>x.mots.length>2&&x.mots.length<9),
  sens:P.map(p=>({type:voix?'ecoute':'qcm',ja:voix?jpcNet(p.src):'',q:voix?'Que dit la phrase ?':jpcNet(p.src),bon:p.fr,choix:[p.fr,...jpcAutres(fr,p.fr,3)],...base})),
  dictee:voix?P.filter(p=>jpNu(jpcNet(p.src)).length<22).map(p=>({type:'dictee',ja:jpcNet(p.src),q:'Écris ce que tu entends.',bon:jpcNet(p.src),pourquoi:p.fr,...base})):[],
  dire:o.e.filter(p=>jpNu(jpcNet(p.src)).length<24).map(p=>({type:'trou',dire:true,q:p.fr,bon:jpcNet(p.src),accepte:p.alt.map(a=>jpcNet(p.src.replace(/\{[^}]*\}/,a))),...base})),
  mot:o.m.map(m=>JPC.mots.get(m)).filter(Boolean).map((x,i,l)=>({type:'qcm',mot:x.mot,q:x.mot===x.lu?x.mot:jpAnnote(x.mot,x.lu),bon:x.sens,choix:[x.sens,...jpcAutres((l.length>3?l:[...l,...[...JPC.mots.values()].filter(y=>y.niv===x.niv)]).map(y=>y.sens),x.sens,3)],pourquoi:'',...base}))};
  return F; }
const jpcTire=(l,n)=>exMelange(l||[]).slice(0,n);
// Une phrase ne sert qu'une fois par série : elle ne se devine pas d'une question à l'autre.
function jpcPrendre(l,n,vus){ const o=[]; for(const x of exMelange(l||[])){ if(o.length>=n)break; const k=jpNu(x.type==='trou'&&!x.dire?x.q.replace('＿',x.bon):x.type==='qcm'?x.q:x.ja||x.bon); if(vus.has(k))continue; vus.add(k); o.push(x); } return o; }
// La leçon : reconnaître, puis compléter, puis produire.
function jpcExos(o){ const F=jpcFaire(o), n=jpcDe(o.id).n||1, tard=jpcDe(o.id).niv!=='N5', vus=new Set(), pris=(l,k)=>jpcPrendre(l,k,vus);
  const dire=n>5||tard?pris(F.dire,1):[], dictee=n>2||tard?pris(F.dictee,1):[], ordre=pris(F.ordre,1), trou=pris(F.trou,2), sens=pris(F.sens,2);
  return [...exMelange([...jpcTire(F.mot,2),...sens]),...exMelange([...jpcTire(F.qcm,4),...trou]),...exMelange([...ordre,...dictee]),...dire]; }
// Une révision : deux questions par point, de plus en plus actives à mesure qu'il tient.
function jpcRevue(o,m){ const F=jpcFaire(o), vus=new Set(), un=l=>jpcPrendre(l,1,vus)[0], a=un([...F.qcm,...F.trou]); return [a,un(m&&+m.stabilite>=7?[...F.ordre,...F.dictee,...F.dire]:[...F.sens,...F.ordre])||un(F.trou)].filter(Boolean); }

// ── Ce qui mérite une carte Anki ──
// Après une leçon tenue : les mots cochés ou ratés, complétés jusqu'à cinq, chacun
// dans une phrase de la leçon, et une phrase à trou sur le point. Rien de plus :
// chaque carte se paie en révisions pendant des mois.
const JPC_MOTS=5;
const jpcCarteMot=(o,x)=>{ const p=[...o.e,...o.d].filter(p=>jpcGloses(p.src).includes(x)).sort((a,b)=>jpNu(a.src).length-jpNu(b.src).length)[0]; return {recto:x.mot,verso:(x.mot===x.lu?'':x.lu+' — ')+x.sens,note:jpcDe(o.id).t,d:{t:'mot',l:o.id,...(p?{ph:p.src.replace(/[{}]/g,''),tr:p.fr}:{})}}; };
const jpcCartePhrase=o=>{ const vus=new Set(jpDe(JP_CAR).map(c=>c.recto)), n=p=>jpNu(jpcNet(p.src)), p=o.e.filter(p=>/\{/.test(p.src)&&!vus.has(n(p))).sort((a,b)=>Math.abs(n(a).length-16)-Math.abs(n(b).length-16))[0]; return p?[{recto:n(p),verso:p.fr,note:jpcDe(o.id).t,d:{t:'trou',l:o.id,src:p.src}}]:[]; };
function jpcCartes(o,rates){ const deja=new Set(jpDe(JP_CAR).map(c=>c.recto)), mots=l=>l.map(m=>JPC.mots.get(m)).filter(x=>x&&!deja.has(x.mot)), r=mots([...new Set(rates)]), pris=o.m.filter(m=>deja.has(m)).length+r.length, reste=mots(o.m).filter(x=>!r.includes(x)).slice(0,Math.max(0,JPC_MOTS-pris)); return [...[...r,...reste].map(x=>jpcCarteMot(o,x)),...jpcCartePhrase(o)]; }

// Les mots courants, hors du cours : les suivants dans l'ordre, chacun dans sa phrase.
const jpcCarteBanque=x=>({recto:x.mot,verso:(x.mot===x.lu?'':x.lu+' — ')+x.sens,note:`Mot courant, ${x.niv}`,d:{t:'mot',b:1,ph:x.src.replace(/[{}]/g,''),tr:x.fr}});
async function jpcBanqueSuite(n){ await jpcCharger('vocab'); const vus=new Set(jpDe(JP_CAR).map(c=>c.recto)); return [...JPC.banque.values()].filter(x=>!vus.has(x.mot)).slice(0,n).map(jpcCarteBanque); }

// ── La leçon, à lire ──
async function jpcOuvrir(id){ const e=jpProg().par.get(id)||jpCoursSuivante(); if(!e)return; await jpcNiveaux([e.id]); if(e.bilan){ modalFerme('leModal'); return jpcBilan(e.id); }
  const o=JPC.L.get(e.id), n=jpCoursNote(e); if(!o)throw new Error(e.id);
  document.getElementById('leTitre').innerHTML=`<span>${e.niv} · ${e.n}</span> ${jpT(e.t)}`;
  const expl=o.x.reduce((s,l)=>s+(/^- /.test(l)?'\n':'\n\n')+l,'').trim(), ph=(l,k)=>jpPhrases(l.map(p=>({ja:jpcNet(p.src),html:jpcHtml(p.src),fr:p.fr,qui:p.qui,gloses:jpcGloses(p.src)})),k);
  document.getElementById('leCorps').innerHTML=`<div class="jp-co-f">${tdEsc(e.f)}</div><div class="jv-xr md">${mdRender(expl)}</div>${o.p?`<div class="jp-piege jv-xr md"><b>Le piège</b>${mdRender(o.p)}</div>`:''}
    <div class="mh-sec">Exemples</div><div class="clo-p">Essaie de comprendre, puis touche la phrase : son sens et ses mots apparaissent.</div>${ph(o.e,'cours')}
    ${o.d.length?`<div class="mh-sec">Le dialogue <button class="clo-b" onclick="jpcEcouter('dial')">🔊 Tout écouter</button></div>${ph(o.d,'dial')}`:''}
    ${o.m.length?`<details class="jp-co-m"><summary>Les mots de la leçon · ${o.m.length}</summary>${o.m.map(m=>JPC.mots.get(m)).filter(Boolean).map(x=>`<label class="jv-c clo-c"><input type="checkbox" data-mot="${tdEsc(x.mot)}"> <b lang="ja">${tdEsc(x.mot)}</b> <em lang="ja">${jpcAccent(x)}</em> ${tdEsc(x.sens)}</label>`).join('')}<div class="clo-p">Coche ceux que tu ne savais pas : ils auront leur carte Anki. Le trait montre où la voix est haute.</div></details>`:''}
    <div class="modal-footer"><button class="btn-secondary" onclick="jpProgramme()">Le programme</button><button class="btn-primary" onclick="jpVers('jpcLecon','${e.id}')">${n&&jpCoursSu(e)?'Refaire les exercices':'Les exercices'}</button></div>`;
  document.querySelectorAll('#leCorps .jv-xr').forEach(z=>jpMarquer(z)); leMontrer(); document.querySelector('#leModal .modal').scrollTop=0; }
let jpcLu=0;
async function jpcEcouter(k){ const moi=++jpcLu, l=jpPhrasesL[k]||[]; for(let i=0;i<l.length;i++){ if(moi!==jpcLu||!document.getElementById('leModal').classList.contains('open'))return; const z=document.querySelectorAll(`[data-ph="${k}"] .le-p`); z.forEach((p,j)=>p.classList.toggle('dit',i===j)); await jpDire(jpNu(l[i].ja)); await new Promise(f=>setTimeout(f,350)); } document.querySelectorAll('.le-p.dit').forEach(p=>p.classList.remove('dit')); }
async function jpcLecon(id){ const e=jpProg().par.get(id); await jpcNiveaux([id]); const o=JPC.L.get(id), mots=[...document.querySelectorAll('#leCorps [data-mot]:checked')].map(b=>JPC.mots.get(b.dataset.mot)).filter(Boolean); modalFerme('leModal');
  if(mots.length)await jpCartesAjouter(mots.map(x=>jpcCarteMot(o,x)));
  exLancer({titre:`${e.niv} · ${e.n} · ${e.t}`,items:jpcExos(o),reprend:true,seance:true,async fin(r){ await jpMemNoter([[id,jpNoteDe(r.bons/r.total),jpCoursSu(e)]]); await jpNoter('cours',`${e.niv} ${e.n} · ${e.t} (${e.f})`,r,{id,niveau:e.niv,section:'grammaire'}); await jpFait('lecon',r.minutes);
    const su=jpCoursSu(e), m=jpMem(id), nc=su?await jpCartesAjouter(jpcCartes(o,r.rates.map(y=>y.x.mot).filter(Boolean)))+mots.length:0; if(su)ankiAuto(); return exBilan(r)+`<div class="clo-p">${su?`Leçon tenue. Elle revient ${jpQuand(m)}, pour ne pas s'effacer.${nc?` ${nc} carte${nc>1?'s':''} pour Anki.`:''}`:'Encore un peu juste : relis-la, elle reviendra à la prochaine séance.'}</div>${jvBranche()?`<div class="mh-sec">À toi d'écrire</div><div class="clo-p">Une phrase à toi avec « ${jpT(e.t)} ».</div>${jpSaisie('lePhrase',{lignes:2})}<div class="clo-h"><button class="clo-b" onclick="jpCorriger('lePhrase',this)">Faire corriger</button></div>`:''}`; }}); }

// ── Les révisions, décidées par le professeur ──
// ids : des points choisis à la main ; sinon, ceux que la mémoire est sur le point de lâcher.
async function jpcReviser(ids){ const pts=(ids?ids.map(jpMem).filter(Boolean):jpDus()).slice(0,jpRevueMax()), er=ids?[]:jpErrDues().slice(0,JP_ERR_MAX); if(!pts.length&&!er.length){ toast('Rien à revoir aujourd\'hui','ok'); return; }
  if(pts.length)await jpcNiveaux(pts.map(m=>m.id)); const duo=exMelange(pts.filter(m=>JPC.L.has(m.id))).map(m=>jpcRevue(JPC.L.get(m.id),m));
  // Les points s'entremêlent : le deuxième passage vient après tous les premiers.
  const mots=exMelange(pts.filter(m=>JPC.L.has(m.id))).slice(0,4).flatMap(m=>jpcTire(jpcFaire(JPC.L.get(m.id)).mot,1)), rap=er.map(jpErrItem), l1=duo.map(d=>d[0]), l2=exMelange(duo.map(d=>d[1]).filter(Boolean));
  exLancer({titre:'Révisions',reprend:true,partiel:true,seance:!ids,items:[...l1,...mots,...l2,...exMelange(rap)],async fin(r){ const g=new Map(), dits=[];
      r.res.forEach(y=>{ const k=y.x.ref; if(y.x.mot||y.x.type==='rappel'||!k.startsWith('c:'))return; const id=k.slice(2), l=g.get(id)||[]; l.push(y.ok); g.set(id,l); });
      (await jpMemNoter([...g].map(([id,l])=>[id,jpNoteDe(l.filter(Boolean).length/l.length),true]))).forEach(m=>dits.push([m.id,g.get(m.id).every(Boolean),m]));
      const av=jpAttente().length, ac=await jpErrNoter(r.res), rechutes=dits.filter(([,ok,m])=>!ok&&+m.oublis>1); if(rechutes.length)await jpCartesAjouter(rechutes.flatMap(([id])=>jpcCartePhrase(JPC.L.get(id)))); const nc=jpAttente().length-av; ankiAuto(); await jpNoter('revision','Révisions',r,{id:'rev-'+td()+(ids?'-'+uid():'')}); await jpFait('erreurs',r.minutes);
      return `${exBilan(r)}${dits.length?`<div class="mh-sec">Tes points</div>${dits.sort((a,b)=>a[1]-b[1]).map(([id,ok,m])=>`<div class="jp-rv${ok?' ok':''}"><b>${jpT(jpcDe(id).t)}</b><span>revient ${jpQuand(m)}</span>${ok?'':`<button class="clo-b" onclick="exFermer();jpCoursOuvrir('${id}')">Relire</button>`}</div>`).join('')}`:''}${ac?`<div class="clo-p">${ac} erreur${ac>1?'s':''} acquise${ac>1?'s':''} pour de bon.</div>`:''}${nc>0?`<div class="clo-p">${nc} carte${nc>1?'s':''} pour Anki, sur ce qui t'échappe encore.</div>`:''}`; }}); }

// ── Le bilan d'un chapitre : deux questions par leçon, un peu de ce qui précède, et un texte ──
// avance : passé avant d'avoir lu les leçons. Tenu à 85 %, il les valide toutes.
async function jpcBilan(id,avance){ const b=jpProg().par.get(id); await jpcNiveaux([id]); const o=JPC.L.get(id), E=jpProg().E, i=E.indexOf(b), ch=E.slice(0,i).filter(e=>e.niv===b.niv&&e.k===b.bilan&&!e.bilan), av=E.slice(0,i).filter(e=>!e.bilan&&e.niv===b.niv&&e.k<b.bilan&&jpCoursSu(e)), deux=e=>{ const F=jpcFaire(JPC.L.get(e.id)); return [jpcTire([...F.qcm,...F.trou],1)[0],jpcTire([...F.sens,...F.ordre,...F.dictee],1)[0]].filter(Boolean); };
  const texte=o.r.map(p=>jpcNet(p.src)).join(''), items=[...exMelange([...ch.flatMap(deux),...jpcTire(av,2).map(e=>deux(e)[0])]),...o.c.map(c=>({...c,type:'qcm',texte,ref:'t:'+id,niv:b.niv,comp:'lecture',point:o.t?o.t[0]:''}))];
  exLancer({titre:`${b.t} · ${b.f}`,items,seance:!avance,reprend:!avance,async fin(r){ const p=r.bons/r.total, ok=avance?p>=0.85:p>=0.6; const g=new Map(); r.res.forEach(y=>{ if(y.x.ref.startsWith('c:')){ const k=y.x.ref.slice(2), l=g.get(k)||[]; l.push(y.ok); g.set(k,l); } });
      if(!avance||ok){ await jpMemNoter([...g].filter(([k])=>avance||jpMem(k)).map(([k,l])=>[k,jpNoteDe(l.filter(Boolean).length/l.length),!avance])); await jpNoter('cours',`${b.niv} bilan ${b.bilan} · ${b.f}`,r,{id,niveau:b.niv,section:'grammaire'}); if(avance)await JP_LEC.mettre(...ch.filter(e=>!jpCoursSu(e)).map(e=>({id:e.id,date:td(),langue:jpLg,type:'cours',titre:`${e.niv} ${e.n} · ${e.t} (${e.f})`,section:'acquis',niveau:e.niv,bons:'1',total:'1',minutes:'0',statut:'fait'})));
        await jpFait('lecon',r.minutes); }
      return exBilan(r)+`<div class="clo-p">${avance?ok?`Chapitre acquis : ses ${ch.length} leçons sont validées. Elles reviendront en révision, pour vérifier.`:'Il faut 85 % pour sauter un chapitre. Rien n\'est perdu : ses leçons t\'attendent dans l\'ordre.':ok?'Chapitre tenu.':'Relis les leçons ratées, puis refais ce bilan.'}</div>${o.r.length?`<details class="jp-co-m"><summary>Le texte, phrase par phrase</summary>${jpPhrases(o.r.map(p=>({ja:jpcNet(p.src),html:jpcHtml(p.src),fr:p.fr,gloses:jpcGloses(p.src)})),'texte')}</details>`:''}`; }}); }

// ── La lecture : un texte par chapitre tenu, à son rythme (jpLireDu, dans app.js) ──
const jpcTexteItems=(id,niv)=>{ const o=JPC.L.get(id), texte=o.r.map(p=>jpcNet(p.src)).join(''); return o.c.map(c=>({...c,type:'qcm',texte,ref:'t:'+id,niv,comp:'lecture',point:o.t[0]})); };
async function jpcTexte(id){ await jpcCharger('mots'); await jpcCharger('textes'); const o=JPC.L.get(id); document.getElementById('leTitre').innerHTML=jpT(o.t[0]);
  document.getElementById('leCorps').innerHTML=`<div class="clo-p">Lis d'abord sans aide, jusqu'au bout. Touche ensuite une phrase : son sens et ses mots apparaissent.</div>${jpPhrases(o.r.map(p=>({ja:jpcNet(p.src),html:jpcHtml(p.src),fr:p.fr,gloses:jpcGloses(p.src)})),'lecture')}
    <div class="modal-footer"><button class="btn-secondary" onclick="modalFerme('leModal')">Plus tard</button><button class="btn-primary" onclick="jpVers('jpcTexteExos','${id}')">Les questions</button></div>`; leMontrer(); document.querySelector('#leModal .modal').scrollTop=0; }
async function jpcTexteExos(id){ const o=JPC.L.get(id), e=jpcDe(id.slice(2)), titre=jpNu(o.t[0])+' · '+o.t[1]; modalFerme('leModal');
  exLancer({titre,seance:true,items:jpcTexteItems(id,e.niv),async fin(r){ await exErreurs(r.rates,'lecture'); await jpNoter('lecture',titre,r,{id,niveau:e.niv,section:'lecture'}); await jpLu(r); return exBilan(r); }}); }

// ── La pratique : ce qui est vu, remis en situation ──
// Un mot de la banque à retrouver dans sa phrase ; le français lève le doute.
const jpcCible=x=>jpcNet((x.src.match(/\{[^}]*\}/g)||[]).join('')), jpcSans=(x,par)=>jpcNet(x.src.replace(/\{[^}]*\}/,par)), jpcSimple=x=>(x.src.match(/\{/g)||[]).length===1;
function jpcEmploi(x,M){ const c=jpcCible(x), kj=/[\u3400-\u9fff]/, nu=y=>jpNu(jpcCible(y)), fini=y=>nu(y).slice(-1), pres=M.filter(y=>y!==x&&(fini(y)===fini(x)||kj.test(fini(x))&&kj.test(fini(y)))), forme=y=>(kj.test(nu(y))===kj.test(nu(x))?0:2)+(nu(y).slice(-2)===nu(x).slice(-2)?0:1);      // d'abord ceux qui s'écrivent et finissent comme lui
  const f=[]; exMelange(pres).sort((a,b)=>forme(a)-forme(b)).some(y=>{ const z=jpcCible(y); if(z!==c&&!f.includes(z))f.push(z); return f.length===3; }); return f.length===3?{type:'qcm',q:jpcSans(x,'＿'),indice:x.fr,bon:c,choix:[c,...f],ref:'v:'+x.mot,point:x.mot,niv:x.niv,comp:'vocab'}:null; }
async function jpcPratique(genre){ const su=jpProg().L.filter(jpCoursSu).slice(-24); await jpcNiveaux(su.map(e=>e.id)); const L=su.map(e=>JPC.L.get(e.id)).filter(Boolean), F=()=>exMelange(L); let items=[];
  if(genre==='dialogue'){ const rep=L.flatMap(o=>o.d.map(d=>d)); items=F().filter(o=>o.d.length>1).slice(0,6).map(o=>{ const k=1+Math.floor(Math.random()*(o.d.length-1)), d=o.d[k], bon=jpcNet(d.src); return {type:'qcm',texte:o.d.slice(0,k).map(x=>x.qui+' : '+jpcNet(x.src)).join('\n'),q:`Que répond ${d.qui} ?`,bon,choix:[bon,...jpcAutres(rep.filter(x=>!o.d.includes(x)).map(x=>jpcNet(x.src)),bon,3)],pourquoi:d.fr,ref:'d:'+o.id,point:jpcDe(o.id).t,niv:jpcDe(o.id).niv}; }); }
  else if(genre==='mots'){ await jpcCharger('vocab'); const n=jpNivCible(), vus=new Set(jpDe(JP_CAR).map(c=>c.recto)), M=[...JPC.banque.values()].filter(x=>x.niv>=n&&jpcSimple(x)), ici=M.filter(x=>x.niv===n); items=[...exMelange(M.filter(x=>vus.has(x.mot))),...exMelange(ici)].filter((x,i,l)=>l.indexOf(x)===i).slice(0,10).map(x=>jpcEmploi(x,M.filter(y=>y.niv===x.niv))).filter(Boolean).slice(0,7); }
  else items=F().slice(0,8).flatMap(o=>jpcTire(jpcFaire(o)[genre],1)).slice(0,6).map(x=>({...x,ref:'d:'+x.ref.slice(2)}));
  const t=JP_PRATIQUES[genre]; exLancer({titre:t[0],items,reprend:true,seance:true,async fin(r){ await jpNoter('pratique',t[0],r,{}); await jpFait('pratique',r.minutes); return exBilan(r); }}); }

// ── Les kana : vingt par jour, les ratés d'abord, jusqu'à trois contrôles tenus ──
const JPC_KANA=(()=>{ const L=[], lit=(h,r)=>h.split(' ').forEach((x,i)=>{ const ro=r.split(' ')[i]; L.push([x,ro],[jpKata(x),ro]); });
  lit('あ い う え お か き く け こ さ し す せ そ た ち つ て と な に ぬ ね の は ひ ふ へ ほ ま み む め も や ゆ よ ら り る れ ろ わ を ん','a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa o n');
  lit('が ぎ ぐ げ ご ざ じ ず ぜ ぞ だ で ど ば び ぶ べ ぼ ぱ ぴ ぷ ぺ ぽ きゃ しゅ ちょ にゃ りょ じゃ','ga gi gu ge go za ji zu ze zo da de do ba bi bu be bo pa pi pu pe po kya shu cho nya ryo ja'); return L; })();
// Ceux qu'on confond : ils se proposent ensemble.
const JPC_SOSIES=['さきち','ぬめね','われね','るろ','はほけ','いり','シツンソノ','クケタ','ウワフヲ','コユヨロ','スヌ','マムア','ナメ','チテ'];
async function jpcKana(){ const m=JP_MEM.trouver('kana'), rates=[...String(m&&m.titre||'').split(' ')].filter(Boolean), par=new Map(JPC_KANA), ordre=[...JPC_KANA.filter(k=>rates.includes(k[0])),...exMelange(JPC_KANA.filter(k=>!rates.includes(k[0])))].slice(0,20), rom=[...new Set(JPC_KANA.map(k=>k[1]))];
  const items=exMelange(ordre).map(([k,r])=>{ const s=[...(JPC_SOSIES.find(g=>g.includes(k))||'')].map(c=>par.get(c)).filter(x=>x&&x!==r); return {type:'qcm',q:k,bon:r,choix:[r,...[...new Set([...s,...exMelange(rom)])].filter(x=>x!==r).slice(0,3)],ref:'k:'+k,point:'Kana'}; });
  exLancer({titre:'Contrôle des kana',items,reprend:true,seance:true,async fin(r){ const p=r.bons/r.total, vues=(+(m&&m.vues)||0)+(p>=0.95?1:0), acquis=vues>=3, reste=[...rates.filter(k=>!r.res.some(y=>y.x.q===k&&y.ok)),...r.rates.map(y=>y.x.q)];
      await JP_MEM.mettre({id:'kana',date:m?m.date:td(),langue:jpLg,titre:[...new Set(reste)].join(' '),niveau:'N5',stabilite:'',difficulte:'',prochaine:plusDays(1),derniere:td(),vues:String(vues),oublis:'',statut:acquis?'acquis':'actif'}); await jpFait('kana',r.minutes);
      return exBilan(r)+`<div class="clo-p">${acquis?'Trois contrôles tenus : les kana sont acquis, cette étape disparaît.':p>=0.95?`Contrôle tenu : encore ${3-vues} et l'étape disparaît.`:'Les kana ratés reviennent demain, en premier.'}</div>`; }}); }

// ── Le programme ──
function jpcProgramme(niv){ const P=jpProg(), sv=jpCoursSuivante(), N=Object.keys(JP_SOMMAIRE), nv=niv||(sv?sv.niv:N[N.length-1]); const E=P.E.filter(e=>e.niv===nv), ch=E.filter(e=>e.bilan);
  document.getElementById('leTitre').textContent='Le programme';
  document.getElementById('leCorps').innerHTML=`${N.length>1?`<div class="jp-tabs">${N.map(n=>{ const l=P.L.filter(e=>e.niv===n), s=l.filter(jpCoursSu).length; return `<button class="gl-pill${n===nv?' active':''}" onclick="jpcProgramme('${n}')">${n} · ${s}/${l.length}</button>`; }).join('')}</div>`:''}
    ${ch.map(b=>{ const l=E.filter(e=>e.k===b.bilan||e===b), neuf=l.every(e=>!jpCoursNote(e)); return `<div class="mh-sec">${b.bilan} · ${jpT(b.f)}${neuf?` <button class="clo-b" title="Passe le bilan tout de suite : à 85 %, le chapitre est validé" onclick="modalFerme('leModal');jpVers('jpcBilan','${b.id}',true)">Je connais déjà</button>`:''}</div>${l.map(e=>{ const n=jpCoursNote(e), su=jpCoursSu(e); return `<button class="jp-co-l${su?' su':''}${e===sv?' ici':''}" onclick="jpCoursOuvrir('${e.id}')"><span>${su?'✓':e.bilan?'◆':e.n}</span><b>${jpT(e.t)}</b><em>${e.bilan?'un texte et des questions':tdEsc(e.f)}</em>${n&&+n.total>1?`<i>${n.bons}/${n.total}</i>`:''}</button>`; }).join('')}`; }).join('')}`;
  leMontrer(); const i=document.querySelector('#leCorps .ici'); if(i)i.scrollIntoView({block:'center'}); }

// Les phrases des dernières leçons tenues, pour l'écoute en voiture.
async function jpcPhrases(){ const su=jpProg().L.filter(jpCoursSu).slice(-15); if(!su.length)return []; await jpcNiveaux(su.map(e=>e.id)); return su.map(e=>JPC.L.get(e.id)).filter(Boolean).flatMap(o=>[...o.e,...o.d]).map(p=>({ja:jpcNet(p.src),fr:p.fr})); }
