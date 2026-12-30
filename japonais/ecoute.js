// ════════════════════════════════════════════════════
// L'ÉCOUTE — de vraies voix, et la voiture
// ════════════════════════════════════════════════════
// Chargé au premier usage (jpVers, dans app.js). Les voix sont celles d'« Irodori,
// Japanese for Life in Japan », © The Japan Foundation, www.irodori.jpf.go.jp :
// 72 leçons, de débutant à pré-intermédiaire. Les pistes se lisent chez elles,
// rien n'est recopié. Les questions sont écrites pour ce cours.
//
// ecoute.txt :  #leçon|titre|pistes   puis   piste|question|bonne|trois fausses|mots clés
const JPE={l:new Map(),pret:null};
const JPE_OU={st:['starter','X'],e1:['elementary01','Y'],e2:['elementary02','Z'],pi:['pre-intermediate','ZZ']};
// « 03kiku2 » de la leçon st04 ; quelques noms de fichiers finissent par une espace, notée _.
const jpeUrl=(id,p)=>{ const [d,x]=JPE_OU[id.slice(0,2)], n=id.slice(2); return `${JP_IRODORI}assets/data/${d}/audio/${n}/${x}_%5B${n}-${p.slice(0,2)}%5D_${p.slice(2).replace(/_$/,'%20')}.mp3`; };
const jpeCharger=()=>JPE.pret||(JPE.pret=jpcFichier('ecoute').then(txt=>{ let o=null; txt.split('\n').forEach(l=>{ if(!l)return; const p=l.split('|'); if(l[0]==='#')JPE.l.set(p[0].slice(1),o={t:p[1],pistes:p[2].split(' '),q:[]}); else o.q.push({piste:o.pistes.find(x=>x.startsWith(p[0])),q:p[1],bon:p[2],choix:p.slice(2,6),cle:p[6]}); }); }).catch(e=>{ JPE.pret=null; throw e; }));

// ── Le contrôle : quatre questions, la piste se réécoute autant qu'on veut ──
async function jpeQuestions(id){ await jpeCharger(); const e=JP_EC.find(x=>x.id===id)||jpEcSuivante(); if(!e)return; const o=JPE.l.get(e.id), titre=`Écoute ${e.n} · ${o.t}`; modalFerme('leModal');
  exLancer({titre,seance:!id,items:o.q.map(q=>({type:'ecoute',piste:jpeUrl(e.id,q.piste),q:q.q,bon:q.bon,choix:q.choix,pourquoi:`Le passage clé : « ${q.cle} »`,ref:'e:'+e.id,niv:e.niv,comp:'ecoute'})),
    async fin(r){ await jpNoter('ecoute',titre,r,{id:e.id,niveau:e.niv,section:'ecoute'}); await jpFait('oreille',r.minutes); const sv=jpEcSuivante();
      return exBilan(r)+`<div class="clo-p">${jpCoursSu(e)?sv?`Leçon tenue. La suivante, « ${tdEsc(JPE.l.get(sv.id).t)} », est prête pour la voiture.`:'Les 72 leçons sont tenues.':'Encore un peu juste : elle repasse en voiture, et les questions reviennent dans deux jours.'}</div>${jpeCredit()}`; }}); }
const jpeCredit=()=>`<div class="clo-p">Voix : <a href="${JP_IRODORI}" target="_blank" rel="noopener">Irodori, © The Japan Foundation</a></div>`;

// ── Toutes les leçons ──
async function jpeListe(){ await jpeCharger(); const sv=jpEcSuivante(), G=[['st','Débutant'],['e1','Élémentaire 1'],['e2','Élémentaire 2'],['pi','Pré-intermédiaire']];
  document.getElementById('leTitre').textContent='Les leçons d\'écoute';
  document.getElementById('leCorps').innerHTML=G.map(([c,l])=>{ const E=JP_EC.filter(e=>e.id.startsWith(c)); return `<div class="mh-sec">${l} · ${E[0].niv} · ${E.filter(jpCoursSu).length}/${E.length}</div>${E.map(e=>{ const n=jpCoursNote(e), su=jpCoursSu(e); return `<button class="jp-co-l${su?' su':''}${e===sv?' ici':''}" onclick="jpeQuestions('${e.id}')"><span>${su?'✓':e.n}</span><b>${tdEsc(JPE.l.get(e.id).t)}</b><em>${JPE.l.get(e.id).pistes.length} pistes, quatre questions</em>${n?`<i>${n.bons}/${n.total}</i>`:''}</button>`; }).join('')}`; }).join('')+jpeCredit();
  leMontrer(); const i=document.querySelector('#leCorps .ici'); if(i)i.scrollIntoView({block:'center'}); }

// ── En voiture ──
// La leçon d'écoute du moment, quelques phrases de tes leçons (japonais, un silence
// pour comprendre, le français, puis le japonais encore), la leçon une deuxième
// fois, les deux précédentes, et ainsi de suite. Sans réseau, les phrases seules.
let jpeV=null;
async function jpePhrases(){ const l=[]; try{ l.push(...await jpcPhrases()); }catch(e){} jpRecues('jp_lecon').slice(0,10).forEach(x=>((jpContenu(x)||{}).exemples||[]).forEach(p=>l.push(p))); jpRecues('jp_lecture').slice(0,5).forEach(x=>((jpContenu(x)||{}).phrases||[]).forEach(p=>l.push(p)));
  jpDe(JP_CAR).filter(c=>!/"t":"faute"/.test(c.donnees||'')).slice(-40).forEach(c=>l.push({ja:c.recto,fr:c.verso.replace(/^[\u3040-\u30ff\s]+—\s*/,'')})); const vu=new Set(); return exMelange(l.filter(p=>p&&p.ja&&p.fr&&!vu.has(p.ja)&&vu.add(p.ja))); }
async function jpePistes(){ if(!navigator.onLine)return []; try{ await jpeCharger(); }catch(e){ return []; } const de=e=>{ const o=JPE.l.get(e.id); return o.pistes.map((p,i)=>({piste:jpeUrl(e.id,p),titre:o.t,sous:`Leçon ${e.n} · piste ${i+1} sur ${o.pistes.length}`})); }, sv=jpEcSuivante(), n=sv?sv.n-1:JP_EC.length;
  return [sv?de(sv):[],JP_EC.slice(Math.max(0,n-2),n).reverse().flatMap(de)]; }
async function jpeVoiture(){ const ph=jpVoix()?await jpePhrases():[], [ici,avant]=[...await jpePistes(),[],[]], l=[...ici,...ph.slice(0,12),...ici,...avant,...ph.slice(12)];
  if(!l.length){ toast(jpVoix()?'Rien à écouter pour l\'instant : la liste se remplit avec tes leçons':'Il faut du réseau : cet appareil n\'a pas de voix japonaise','err'); return; }
  const v=jpeV={l,i:0,marche:true,debut:Date.now(),muettes:0}, pause=ms=>new Promise(r=>setTimeout(r,ms)); modalOuvre('voModal'); jpeCommandes(); try{ v.ecran=await navigator.wakeLock.request('screen'); }catch(e){}
  while(jpeV===v){ if(!v.marche){ await pause(300); continue; } const p=v.l[v.i%v.l.length], tour=v.i, suit=()=>jpeV===v&&v.marche&&v.i===tour; jpeDessiner(p,false);
    if(p.piste){ const r=await jpPiste(p.piste); if(jpeV!==v)return; if(r===null){ if(++v.muettes>2){ v.l=v.l.filter(x=>!x.piste); v.i=0; if(!v.l.length){ toast('Les voix ne répondent pas : il faut du réseau','err'); return void jpeFin(); } continue; } await pause(800); } else if(r)v.muettes=0;
      if(suit()){ await pause(900); if(suit())v.i++; } continue; }
    await jpDire(jpNu(p.ja),null,0.85); if(!suit())continue; await pause(2200); if(!suit())continue; jpeDessiner(p,true); await jpDire(p.fr,'fr-FR',1); if(!suit())continue; await pause(500); if(!suit())continue; await jpDire(jpNu(p.ja),null,0.85); if(!suit())continue; await pause(1500); if(suit())v.i++; } }
function jpeDessiner(p,fr){ document.getElementById('voCorps').innerHTML=p.piste?`<div class="vo-ja">${tdEsc(p.titre)}</div><div class="vo-fr">${p.sous}</div>${jpeCredit()}`:`<div class="vo-ja" lang="ja">${jpRuby(p.ja)}</div><div class="vo-fr">${fr?tdEsc(p.fr):'…'}</div>`; document.getElementById('voPause').textContent=jpeV&&jpeV.marche?'Pause':'Reprendre';
  if('mediaSession' in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:p.piste?p.titre:jpNu(p.ja),artist:p.piste?p.sous:'Tes leçons'}); }
// Une piste s'arrête où elle en est ; une phrase reprend du début.
function jpePause(){ const v=jpeV; if(!v)return; v.marche=!v.marche; if(jpLecteurFin&&jpLecteur){ if(v.marche)jpLecteur.play().catch(()=>{}); else jpLecteur.pause(); } else jpTaire(); document.getElementById('voPause').textContent=v.marche?'Pause':'Reprendre'; }
function jpeSaut(k=1){ const v=jpeV; if(!v)return; v.i=Math.max(0,v.i+k); v.marche=true; jpTaire(); }
// Les boutons du volant et du casque.
function jpeCommandes(){ if(!('mediaSession' in navigator))return; Object.entries({play:()=>jpePause(),pause:()=>jpePause(),nexttrack:()=>jpeSaut(),previoustrack:()=>jpeSaut(-1)}).forEach(([k,f])=>{ try{ navigator.mediaSession.setActionHandler(k,jpeV?f:null); }catch(e){} }); }
async function jpeFin(){ const v=jpeV; jpeV=null; jpTaire(); jpeCommandes(); modalFerme('voModal'); if(!v)return; try{ if(v.ecran)await v.ecran.release(); }catch(e){}
  const m=Math.round((Date.now()-v.debut)/60000); if(m>=3){ const x=jpMesure('ecoute_min'); await jpSauverMesure({id:'ec-'+td().slice(0,7),date:td(),cle:'ecoute_min',valeur:(x?+x.valeur||0:0)+m,note:''}); await jpFait('ecoute',m); toast(`${m} minutes d'écoute notées`,'ok'); } renderCurrentPage(); }
