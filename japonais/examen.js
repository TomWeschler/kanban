// ════════════════════════════════════════════════════
// LES EXAMENS BLANCS — trois sections au chronomètre, sans correction avant la fin
// ════════════════════════════════════════════════════
// Chargé au premier usage (jpVers, dans app.js). Le calendrier (JP_BLANCS) et les notes vivent dans app.js.
// Demi-format du JLPT : environ une heure. Les textes et les pistes d'écoute ne servent qu'une fois ; le
// vocabulaire et la grammaire se tirent au sort dans tout le niveau.
//
// examen.txt :  # blanc-N4-1 · s leçon|piste|question|bonne|trois fausses|mots clés · q réplique|bonne|deux fausses|français
//               # x-N4-1a · t, r, c : un texte et ses questions, comme dans le cours (deux par examen, a et b)
const JPX={b:new Map(),pret:null};
const JPX_MIN={N4:[12,28,17],N3:[15,35,20]}, JPX_NB={N4:[8,6,6,10,2],N3:[9,7,9,13,3]};   // lectures, écritures, mots, grammaire, ordre
const jpxCharger=()=>JPX.pret||(JPX.pret=Promise.all([jpcFichier('examen').then(txt=>{ jpcLire(txt.split('\n').filter(l=>!/^[sq] /.test(l)).join('\n')); let o=null; txt.split('\n').forEach(l=>{ const s=l.slice(2), p=s.split('|'); if(l[0]==='#')JPX.b.set(s,o={s:[],q:[]}); else if(l[0]==='s')o.s.push(p); else if(l[0]==='q')o.q.push(p); }); }),jpModule('jpe').then(()=>jpeCharger()),jpcCharger('vocab')]).catch(e=>{ JPX.pret=null; throw e; }));

// ── Le vocabulaire : lire, écrire, employer ──
// Les fausses lectures ressemblent à la bonne : une voyelle longue en trop, un son voisin, un petit っ.
const JPX_SON=['かが','きぎ','くぐ','けげ','こご','さざ','しじ','すず','せぜ','そぞ','ただ','ちじ','つず','てで','とど','はば','ひび','ふぶ','へべ','ほぼ'];
function jpxLectures(lu){ const o=new Set(), l=[...lu]; l.forEach((c,i)=>{ const av=l.slice(0,i).join(''), ap=l.slice(i+1).join(''), p=JPX_SON.find(x=>x.includes(c)); if(p)o.add(av+(p[0]===c?p[1]:p[0])+ap); if(i&&c==='う')o.add(av+ap); if(/[おこそとのほもよろごぞどぼょゅ]/.test(c)&&l[i+1]!=='う')o.add(av+c+'う'+ap); if(i&&/[かきくけこさしすせそたちつてと]/.test(c)&&l[i-1]!=='っ'&&l[i-1]!=='ん')o.add(av+'っ'+c+ap); if(c==='っ')o.add(av+'つ'+ap); }); o.delete(lu); return exMelange([...o].filter(x=>!/^[っんう]|うう|っっ|ゃう$/.test(x))); }
// Au N3, comme le jour J, un kanji des niveaux d'avant perd sa lecture.
let jpxKj=null;
function jpxNuN3(t){ if(!jpxKj)jpxKj=new Set([...JPC.mots.values(),...JPC.banque.values()].filter(x=>/[54]/.test(x.niv)).flatMap(x=>[...x.mot])); return typeof t==='string'?t.replace(/([\u3400-\u9fff々]+)\[[^\]]*\]/g,(m,k)=>[...k].every(c=>jpxKj.has(c))?k:m):t; }
const jpxNiveau=(x,niv)=>niv==='N4'?x:{...x,q:jpxNuN3(x.q),texte:jpxNuN3(x.texte),bon:jpxNuN3(x.bon),choix:x.choix&&x.choix.map(jpxNuN3),mots:x.mots&&x.mots.map(jpxNuN3)};
function jpxVocab(b){ const [nl,ne,nm]=JPX_NB[b.niv], M=exMelange([...JPC.banque.values()].filter(x=>x.niv===b.niv&&jpcSimple(x))), pris=new Set(), kj=/[\u3400-\u9fff]/, base=x=>({ref:'v:'+x.mot,niv:b.niv,comp:'vocab',point:x.mot});
  const tire=(n,f)=>{ const o=[]; for(const x of M){ if(o.length>=n)break; if(pris.has(x.mot))continue; const y=f(x); if(y){ pris.add(x.mot); o.push({...y,...base(x)}); } } return o; };
  const lire=tire(nl,x=>{ const c=jpcCible(x), lu=c.replace(/[\u3400-\u9fff々]+\[([^\]]*)\]/g,'$1'), f=jpxLectures(lu).slice(0,3); return kj.test(c)&&f.length===3?{type:'qcm',texte:jpcSans(x,'【'+jpNu(c)+'】'),q:`Comment se lit ${jpNu(c)} ?`,bon:lu,choix:[lu,...f],pourquoi:x.sens}:null; });
  const ecrire=tire(ne,x=>{ const k=x.mot; if(!kj.test(k)||x.lu===k)return null; const fin=k.replace(/[\u3400-\u9fff々]/g,''), f=M.filter(y=>y!==x&&kj.test(y.mot)&&y.mot.length===k.length&&y.mot.replace(/[\u3400-\u9fff々]/g,'')===fin).sort((a,c)=>[...c.mot].filter(z=>k.includes(z)&&kj.test(z)).length-[...a.mot].filter(z=>k.includes(z)&&kj.test(z)).length).slice(0,3).map(y=>y.mot); return f.length===3?{type:'qcm',q:x.lu,indice:x.sens,bon:k,choix:[k,...f]}:null; });
  const employer=tire(nm,x=>jpcEmploi(x,M));
  return [...lire,...ecrire,...employer]; }

// ── La grammaire et la lecture ──
async function jpxLecture(b){ const [,,,ng,no]=JPX_NB[b.niv], E=jpProg().L.filter(e=>e.niv===b.niv); await jpcNiveaux(E.map(e=>e.id)); const F=exMelange(E).map(e=>JPC.L.get(e.id)).filter(Boolean).map(jpcFaire), g=F.slice(0,ng).map(f=>jpcTire(f.qcm,1)[0]).filter(Boolean), o=F.slice(ng).flatMap(f=>jpcTire(f.ordre,1)).slice(0,no);
  return [...g,...o,...['a','b'].flatMap(k=>jpcTexteItems('x-'+b.id.slice(6)+k,b.niv))]; }

// ── L'écoute : de vraies voix, puis des répliques auxquelles répondre du tac au tac ──
const jpxEcoute=b=>{ const o=JPX.b.get(b.id); return [...o.s.map(([l,n,q,bon,f1,f2,f3,cle])=>({type:'ecoute',piste:jpeUrl(l,JPE.l.get(l).pistes.find(x=>x.startsWith(n))),q,bon,choix:[bon,f1,f2,f3],pourquoi:`Le passage clé : « ${cle} »`,ref:'x:'+l,niv:b.niv,comp:'ecoute'})),
  ...o.q.map(([ja,bon,f1,f2,fr])=>({type:'ecoute',ja,q:'Que réponds-tu ?',bon,choix:[bon,f1,f2],pourquoi:fr,ref:'x:q',niv:b.niv,comp:'ecoute'}))]; };

// ── La fenêtre : le prochain examen, ses sections, et les précédents ──
const jpxSur60=x=>Math.round(60*x.bons/x.total), jpxBlanc=id=>JP_BLANCS.find(b=>b.id===id);
// L'estimation : chaque section sur 60. Le vrai barème corrige selon la difficulté : c'est un ordre de grandeur.
function jpxNote(b){ const n=jpBlancNotes(b).map(jpxSur60), t=n[0]+n[1]+n[2], seuil=b.niv==='N4'?90:95, min=b.niv==='N4'?n[0]+n[1]>=38&&n[2]>=19:n.every(x=>x>=19); return {n,t,seuil,ok:t>=seuil&&min,min}; }
async function jpxOuvrir(id){ await jpxCharger(); const b=jpxBlanc(id)||jpBlancDu(td())||JP_BLANCS.find(x=>!jpBlancFini(x))||JP_BLANCS[JP_BLANCS.length-1], L=jpBlancNotes(b), sv=L.findIndex(x=>!x), av=JP_BLANCS.filter(x=>x!==b);
  document.getElementById('leTitre').textContent=`Examen blanc ${b.niv} · ${b.n}`;
  document.getElementById('leCorps').innerHTML=`<div class="clo-p">${jpBlancFini(b)?'Terminé.':b.d>td()?`Prévu le ${dateLongue(b.d)}. Garde-le pour ce jour-là : ses textes ne servent qu'une fois.`:'Dans l\'ordre, sans aide, sans dictionnaire. Une pause entre deux sections est permise, pas pendant.'}</div>
    ${JP_BL_SEC.map(([k,t],i)=>`<button class="jp-co-l${L[i]?' su':''}${i===sv?' ici':''}"${i===sv?` onclick="jpVers('jpxSection','${b.id}',${i})"`:' disabled'}><span>${L[i]?'✓':i+1}</span><b>${t}</b><em>${JPX_MIN[b.niv][i]} minutes</em>${L[i]?`<i>${jpxSur60(L[i])}/60</i>`:''}</button>`).join('')}
    ${jpBlancFini(b)?jpxBilan(b):''}<div class="mh-sec">Les autres</div>${av.map(x=>`<button class="jp-co-l${jpBlancFini(x)?' su':''}" onclick="jpVers('jpxOuvrir','${x.id}')"><span>${jpBlancFini(x)?'✓':x.n}</span><b>${x.niv} · ${dateLongue(x.d)}</b><em></em>${jpBlancFini(x)?`<i>${jpxNote(x).t}/180</i>`:''}</button>`).join('')}`; leMontrer(); }
function jpxBilan(b){ const r=jpxNote(b), i=r.n.indexOf(Math.min(...r.n)); return `<div class="mh-sec">Estimation : ${r.t} sur 180</div><div class="clo-p">${r.ok?`Au-dessus du seuil de ${r.seuil}.`:r.t>=r.seuil?'Le total suffit, mais une section est sous le minimum exigé.':`Il en faut ${r.seuil}.`} ${r.n[i]<45?`Le point faible : ${JP_BL_SEC[i][1].toLowerCase()}. Le professeur la fait revenir plus souvent.`:'Aucune section ne traîne.'} Le vrai barème tient compte de la difficulté : c'est un ordre de grandeur.</div>`; }
async function jpxSection(id,i){ await jpxCharger(); const b=jpxBlanc(id), [k,t]=JP_BL_SEC[i], items=i===0?jpxVocab(b):i===1?await jpxLecture(b):jpxEcoute(b); if(i===2&&!navigator.onLine){ toast('L\'écoute demande du réseau','err'); return; } modalFerme('leModal');
  exLancer({titre:`${b.niv} blanc ${b.n} · ${t}`,aveugle:true,minutes:JPX_MIN[b.niv][i],items:items.map(x=>jpxNiveau(x,b.niv)),async fin(r){ await jpNoter('blanc',`Examen blanc ${b.niv} ${b.n} · ${t}`,r,{id:`${b.id}-${k}`,niveau:b.niv,section:k}); await exErreurs(r.rates.filter(y=>y.v&&!y.x.piste&&!y.x.texte&&y.x.ref!=='x:q'),'examen');
      const mots=r.rates.filter(y=>y.x.ref.startsWith('v:')).map(y=>JPC.banque.get(y.x.ref.slice(2))).filter(Boolean), nc=mots.length?await jpCartesAjouter(mots.map(jpcCarteBanque)):0; if(nc)ankiAuto(); const fini=jpBlancFini(b); if(fini)await jpFait('mock',jpBlancNotes(b).reduce((s,x)=>s+(+x.minutes||0),0));
      return exBilan(r)+`<div class="clo-p">Environ ${Math.round(60*r.bons/r.total)} sur 60.${nc?` ${nc} mot${nc>1?'s':''} raté${nc>1?'s':''} en route pour Anki.`:''}</div>${fini?jpxBilan(b):`<div class="clo-h"><button class="btn-nav" onclick="exFermer();jpVers('jpxOuvrir','${b.id}')">Section suivante</button></div>`}${i===2?jpeCredit():''}`; }}); }
