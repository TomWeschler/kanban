// ══════════════════════════════════════════════════════════════════════════
// LE SERVEUR — ce qui veille quand l'appli est fermée
// ══════════════════════════════════════════════════════════════════════════
// À coller dans un projet Google Apps Script (voir LISEZMOI.md). Ce dépôt est
// public : aucun jeton ici, ils vivent dans les « Propriétés du script ».
//
// Règles de partage, pour que l'appli et le serveur ne se marchent jamais dessus :
//   • jarvis_config   — écrit par l'appli, lu ici ;
//   • jarvis_ops      — ajouté ici (« nouvelle tâche », « fait »…), appliqué par l'appli ;
//   • jarvis_demandes — questions et réponses de l'assistant ;
//   • jarvis_etat     — écrit ici, lu par l'appli (dernière sauvegarde, erreurs).
// Les onglets de l'appli (tasks, habits…) ne sont JAMAIS modifiés d'ici.
//
// Les projets professionnels n'en sortent pas : seules les tâches des projets
// cochés dans l'appli (« Perso » au départ) passent le filtre `partageable`.
const SV_VERSION='1';
const SV_TZ='Europe/Paris';
const SV_CLASSEUR='1W3S_g5SjFo9Dx2rpVgx35mD_fWq1bC3NEG6DF3lbdJA';
const SV_FINANCES='17G3aItGtQZUI3s5P42q57iJDDrWhwwKlxy2b-tf8Wtc';
const SV_DOSSIER='Kanban — sauvegardes';
const SV_ENTETES={
  jarvis_config:['cle','valeur','updated_at'],
  jarvis_etat:['cle','valeur','updated_at'],
  jarvis_ops:['id','date','source','type','donnees','etat','updated_at'],
  jarvis_demandes:['id','date','source','type','texte','etat','reponse','actions','updated_at']};
// Les onglets de l'appli se lisent par position, comme elle le fait : un en-tête retouché à la main ne trompe personne.
const SV_COLONNES={
  tasks:['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by','quand','ou'],
  habits:['id','title','frequency','reward_eur','category','active'],
  habits_log:['id','habit_id','date'],
  goals:['id','parent_id','horizon','category','title','description','progress','reward','status','target_date','icon','checkpoints','level','reward_eur','source'],
  sport_plan:['date','type','duration_min','title'],sport_log:['date','status'],
  metric_defs:['key','label','unit','color','target','direction','cadence','icon','active'],metrics:['id','date','key','value','note','updated_at']};

// ── Petits outils ──
const props=()=>PropertiesService.getScriptProperties();
const prop=k=>props().getProperty(k)||'';
const poser=(k,v)=>v===null||v===''?props().deleteProperty(k):props().setProperty(k,String(v));
const jsonDe=(s,def)=>{ try{ const v=JSON.parse(s); return v==null?def:v; }catch(e){ return def; } };
const maintenant=()=>new Date();
const aujourdhui=()=>Utilities.formatDate(maintenant(),SV_TZ,'yyyy-MM-dd');
const heureQuil=()=>Utilities.formatDate(maintenant(),SV_TZ,'HH:mm');
const minutesDe=h=>{ const p=String(h||'0:0').split(':'); return (+p[0]||0)*60+(+p[1]||0); };
const html=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const pluriel=(n,mot)=>`${n} ${mot}${n>1?'s':''}`;
// Un identifiant qui ne se répète pas, même pour deux lignes du même message.
function nouvelId(){ const t=Math.max(Date.now(),(+prop('dernierId')||0)+1); poser('dernierId',t); return String(t); }
// Un message d'erreur ne doit jamais emporter un jeton avec lui.
function sansSecret(e){ let s=String(e&&e.message||e); ['TELEGRAM_JETON','CLAUDE_JETON','SECRET'].forEach(k=>{ const v=prop(k); if(v)s=s.split(v).join('•••'); });
  return s.replace(/bot\d+:[\w-]+/g,'bot•••').slice(0,300); }

// ── Le classeur ──
let svClasseurOuvert=null;
const classeurOuvert=()=>svClasseurOuvert||(svClasseurOuvert=SpreadsheetApp.openById(prop('CLASSEUR')||SV_CLASSEUR));
function onglet(nom,creer){ const c=classeurOuvert(); let f=c.getSheetByName(nom);
  if(!f&&creer){ f=c.insertSheet(nom); f.getRange(1,1,1,SV_ENTETES[nom].length).setNumberFormat('@').setValues([SV_ENTETES[nom]]); }
  return f; }
// Une date retouchée à la main dans Sheets revient en 24/12/2026 : on la remet à plat.
const celluleDate=s=>{ const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); return m?jvIso(+m[3],+m[2],+m[1]):s; };
function lire(nom){ const f=onglet(nom); if(!f)return []; const v=f.getDataRange().getDisplayValues(); if(v.length<2)return [];
  const h=SV_COLONNES[nom]||v[0].map(x=>String(x).trim());
  return v.slice(1).map((l,i)=>{ const o={_l:i+2}; h.forEach((k,j)=>{ if(k)o[k]=celluleDate(String(l[j]==null?'':l[j]).trim()); }); return o; }).filter(o=>o[h[0]]); }
// La dernière ligne d'une même clé fait foi, comme dans l'appli.
const derniers=(l,cle)=>{ const m={}; l.forEach(o=>{ m[o[cle]]=o; }); return Object.keys(m).map(k=>m[k]); };
function ajouter(nom,lignes){ const f=onglet(nom,true); if(!lignes.length)return;
  // En texte : sans cela, Sheets lirait un identifiant comme un nombre et une date comme une date.
  f.getRange(f.getLastRow()+1,1,lignes.length,lignes[0].length).setNumberFormat('@').setValues(lignes.map(l=>l.map(x=>x==null?'':String(x)))); }
function majLigne(nom,o,champs){ const f=onglet(nom,true), h=SV_ENTETES[nom];
  Object.keys(champs).forEach(k=>{ o[k]=champs[k]; }); o.updated_at=aujourdhui();
  f.getRange(o._l,1,1,h.length).setNumberFormat('@').setValues([h.map(k=>o[k]==null?'':String(o[k]))]); }
function etat(cle,valeur){ const l=lire('jarvis_etat').filter(o=>o.cle===cle)[0], v=JSON.stringify(valeur);
  if(l)majLigne('jarvis_etat',l,{valeur:v}); else ajouter('jarvis_etat',[[cle,v,aujourdhui()]]); }

// ── Les réglages, écrits par l'appli ──
function reglages(frais){
  const vu=+prop('cfgLu')||0; if(!frais&&Date.now()-vu<600000){ const c=jsonDe(prop('cfg'),null); if(c)return c; }
  const c=JSON.parse(JSON.stringify(JV_DEFAUTS));
  lire('jarvis_config').forEach(o=>{ const v=jsonDe(o.valeur,undefined); if(v!==undefined&&o.cle in JV_DEFAUTS)c[o.cle]=v; });
  poser('cfg',JSON.stringify(c).slice(0,8500)); poser('cfgLu',Date.now()); return c; }
const partageable=(t,c)=>t.project?c.projets.indexOf(t.project)>=0:!!c.sansProjet;

// ── Ce qu'on voit : les tâches du classeur, plus ce qui attend l'appli ──
function appliquerOps(taches,ops){
  const l=taches.map(t=>Object.assign({},t));
  const annulees={}; ops.forEach(o=>{ if(o.type==='annuler')annulees[(jsonDe(o.donnees,{})||{}).ref]=1; });
  ops.filter(o=>o.etat===''&&!annulees[o.id]).forEach(o=>{ const d=jsonDe(o.donnees,{})||{}, t=l.filter(x=>String(x.id)===String(d.id))[0];
    if(o.type==='tache'&&!l.some(x=>String(x.id)===o.id))l.push({id:o.id,title:d.titre,importance:String(d.imp||3),due_date:d.due||'',project:d.proj||'',quand:d.quand||'',recurrence:d.rec||'',completed_at:'',created_at:o.date,snoozes:'0',blocked_by:''});
    if(o.type==='fait'&&t)t.completed_at=o.date;
    if(o.type==='reporter'&&t)t.due_date=d.due; });
  return l; }
function donnees(){
  const c=reglages(), ops=lire('jarvis_ops');
  const prio=ops.filter(o=>o.type==='priorites'&&o.etat==='').map(o=>jsonDe(o.donnees,null)).filter(Boolean).pop()||c.priorites;
  return {cfg:c,ops,priorites:prio,taches:appliquerOps(lire('tasks'),ops).filter(t=>partageable(t,c)),
    habitudes:lire('habits').filter(h=>h.active!=='FALSE'),coches:lire('habits_log'),
    objectifs:derniers(lire('goals'),'id').filter(g=>g.status!=='__deleted__'),
    seances:derniers(lire('sport_plan'),'date'),faites:derniers(lire('sport_log'),'date'),
    mesures:derniers(lire('metric_defs'),'key').filter(m=>m.active!=='FALSE'),points:derniers(lire('metrics'),'id').filter(p=>p.key&&p.date),
    papiers:derniers(lire('papiers'),'id').filter(p=>p.statut!=='supprime'&&p.statut!=='clos'),
    proches:derniers(lire('proches'),'id').filter(p=>p.statut!=='supprime')}; }
const seulementLe=(freq,j)=>{ const dow=jvJourSem(j), dom=+j.slice(8); freq=String(freq||'');
  if(freq==='daily')return true; if(freq.indexOf('weekly:')===0)return freq.slice(7).split(',').map(Number).indexOf(dow)>=0;
  const p=freq.split(':'); if(p[0]==='monthly'&&p[1]==='day')return dom===+p[2]; if(p[0]==='monthly'&&p[1]==='first')return dow===+p[2]&&dom<=7; return false; };
function avancement(g){ if(g.source)return Math.max(0,Math.min(100,parseInt(g.progress,10)||0)); const e=jsonDe(g.checkpoints,null); if(Array.isArray(e)&&e.length)return Math.round(e.filter(x=>x.d).length/e.length*100); return Math.max(0,Math.min(100,parseInt(g.progress,10)||0)); }

// ── La file d'alertes : une seule, vidée trois fois par jour ──
// niveau : 1 = à traiter, 2 = à surveiller, 3 = bon à savoir. `tous` = nombre de
// jours avant qu'une alerte déjà envoyée puisse revenir.
const SV_RAPPEL={1:1,2:3,3:7};
function alertes(d,auj){
  const out=[], push=(id,niveau,texte)=>out.push({id,niveau,texte});
  const ouvertes=d.taches.filter(t=>!t.completed_at&&!t.blocked_by), retard=ouvertes.filter(t=>t.due_date&&t.due_date<auj).sort((a,b)=>jvScore(b,auj)-jvScore(a,auj));
  if(retard.length)push('retard',1,`${pluriel(retard.length,'tâche')} en retard : ${retard.slice(0,3).map(t=>t.title).join(', ')}${retard.length>3?'…':''}`);
  ouvertes.filter(t=>(+t.snoozes||0)>=5).slice(0,3).forEach(t=>push('report.'+t.id,2,`« ${t.title} » repoussée ${t.snoozes} fois : la découper, ou y renoncer ?`));
  d.papiers.forEach(p=>{ if(!p.echeance)return; const e=jvEcart(auj,p.echeance), av=+p.preavis||30;
    if(e<0)push('papier.'+p.id,1,`${p.titre} : échéance dépassée depuis ${pluriel(-e,'jour')}`);
    else if(e<=av)push('papier.'+p.id,e<=7?1:2,`${p.titre} : ${e===0?"c'est aujourd'hui":'dans '+pluriel(e,'jour')} (${jvDateFr(p.echeance,auj)})`); });
  d.proches.forEach(p=>{ if(p.anniversaire){ const n=anniversaire(p.anniversaire,auj); if(n&&n.dans<=7)push('anniv.'+p.id,n.dans<=1?1:2,`🎂 ${p.nom} : anniversaire ${n.dans===0?"aujourd'hui":n.dans===1?'demain':'dans '+n.dans+' jours'}${n.age?` (${n.age} ans)`:''}`); }
    const cad=+p.cadence||0; if(cad&&p.dernier){ const e=jvEcart(p.dernier,auj); if(e>=cad)push('proche.'+p.id,3,`${p.nom} : pas de nouvelles depuis ${pluriel(e,'jour')}`); } });
  d.objectifs.filter(g=>g.status==='active'&&g.target_date).forEach(g=>{ const e=jvEcart(auj,g.target_date), a=avancement(g);
    if(e>=0&&e<=30&&a<60)push('objectif.'+g.id,e<=7?1:2,`Objectif « ${g.title} » : ${a} % à ${pluriel(e,'jour')} de l'échéance`); });
  d.habitudes.forEach(h=>{ let du=0,fait=0; for(let i=1;i<=14;i++){ const j=jvPlus(auj,-i); if(!seulementLe(h.frequency,j))continue; du++; if(d.coches.some(c=>c.habit_id===h.id&&c.date===j))fait++; }
    if(du>=4&&!fait)push('habitude.'+h.id,3,`« ${h.title} » : aucune fois en deux semaines. L'alléger ou la mettre en pause ?`); });
  const sv=jsonDe(prop('sauvegarde'),null); if(sv&&(!sv.ok||jvEcart(sv.date,auj)>2))push('sauvegarde',1,`Sauvegarde de nuit : ${sv.ok?'rien depuis le '+jvDateFr(sv.date,auj):'échec — '+sv.erreur}`);
  return out.sort((a,b)=>a.niveau-b.niveau); }
function anniversaire(s,auj){ const m=/^(?:(\d{4})-)?(\d{2})-(\d{2})$/.exec(s); if(!m)return null; let a=+auj.slice(0,4);
  for(let k=0;k<2;k++,a++){ const j=jvValide(a,+m[2],+m[3])?jvIso(a,+m[2],+m[3]):jvIso(a,2,28); if(j>=auj)return {le:j,dans:jvEcart(auj,j),age:m[1]?a-(+m[1]):0}; } return null; }
// Ce qui n'a pas déjà été dit récemment.
function alertesNeuves(l,auj,vus){ return l.filter(a=>{ const v=vus[a.id]; return !v||jvEcart(v.le,auj)>=SV_RAPPEL[a.niveau]||a.niveau<v.niveau; }); }
function marquerVues(l,auj){ const v=jsonDe(prop('vus'),{}); l.forEach(a=>{ v[a.id]={le:auj,niveau:a.niveau}; });
  Object.keys(v).forEach(k=>{ if(jvEcart(v[k].le,auj)>30)delete v[k]; }); poser('vus',JSON.stringify(v).slice(0,8900)); }

// ── Les trois envois ──
const heureFr=q=>String(q||'').replace(/^0?(\d+):00$/,'$1h').replace(/^0?(\d+):(\d\d)$/,'$1h$2');
const quandTxt=t=>t.quand?` · ${heureFr(t.quand)}`:'';
const boutonsTaches=l=>l.map((t,i)=>[{text:`✓ ${i+1}. ${String(t.title).slice(0,24)}`,callback_data:'f:'+t.id},{text:'→ demain',callback_data:'r:'+t.id+':1'}]);
function brief(d,auj,vus){
  const p=jvPriorites(d.taches,auj,d.priorites), ids=p.liste.map(t=>String(t.id));
  const reste=d.taches.filter(t=>!t.completed_at&&!t.blocked_by&&t.due_date&&t.due_date<=auj&&ids.indexOf(String(t.id))<0);
  const hab=d.habitudes.filter(h=>seulementLe(h.frequency,auj)), seance=d.seances.filter(s=>s.date===auj)[0];
  const al=alertesNeuves(alertes(d,auj).filter(a=>a.id!=='retard'||reste.length),auj,vus);
  const L=[`☀️ <b>${jvDateFr(auj)[0].toUpperCase()+jvDateFr(auj).slice(1)}</b>`];
  if(p.liste.length){ L.push('',`🎯 <b>${p.choisies?'Tes priorités':'Trois priorités proposées'}</b>`); p.liste.forEach((t,i)=>L.push(`${i+1}. ${html(t.title)}${html(quandTxt(t))}${t.due_date&&t.due_date<auj?' <i>(en retard)</i>':''}`)); }
  else L.push('','Aucune tâche urgente : la journée est à toi.');
  const sq=p.liste.filter(jvSansQuand)[0]; if(sq)L.push('',`💡 « ${html(sq.title)} » : à quel moment, et où ?`);
  if(reste.length)L.push('',`📋 Et ${reste.length} autre${reste.length>1?'s':''} tâche${reste.length>1?'s':''} pour aujourd'hui`);
  if(seance&&!/repos/i.test(seance.type))L.push(`🏃 ${html(seance.title||seance.type)}${seance.duration_min?` · ${html(seance.duration_min)} min`:''}`);
  if(hab.length)L.push(`🔁 ${pluriel(hab.length,'habitude')}`);
  const lec=lire('jarvis_demandes').filter(o=>o.type==='jp_lecon'&&o.date===auj&&o.reponse&&o.etat!=='echec').pop(); if(lec)L.push(`🎌 Leçon prête : ${html((jsonDe(lec.reponse,{})||{}).titre||'japonais')}`);
  if(al.length){ L.push('','⚠️ <b>À surveiller</b>'); al.slice(0,5).forEach(a=>L.push('• '+html(a.texte))); if(al.length>5)L.push(`• et ${al.length-5} de plus dans l'appli`); }
  return {texte:L.join('\n'),boutons:boutonsTaches(p.liste),alertes:al.slice(0,5)}; }
// Midi : seulement s'il y a du neuf ou une heure à tenir. Sinon, silence.
function pointMidi(d,auj,vus,h){
  const al=alertesNeuves(alertes(d,auj).filter(a=>a.niveau<=2&&a.id!=='retard'),auj,vus);
  const tenues=d.taches.filter(t=>!t.completed_at&&t.due_date===auj&&/^\d\d:\d\d$/.test(t.quand)&&minutesDe(t.quand)>=minutesDe(h)).sort((a,b)=>a.quand.localeCompare(b.quand));
  const p=jvPriorites(d.taches,auj,d.priorites).liste.filter(t=>!t.completed_at);
  if(!al.length&&!tenues.length&&!(d.priorites&&d.priorites.date===auj&&p.length))return null;
  const L=['🕧 <b>Mi-journée</b>']; if(p.length)L.push('Encore à faire : '+p.map(t=>html(t.title)).join(' · '));
  tenues.forEach(t=>L.push(`⏰ ${html(t.title)}${html(quandTxt(t))}`)); al.slice(0,4).forEach(a=>L.push('• '+html(a.texte)));
  return {texte:L.join('\n'),boutons:boutonsTaches(p.slice(0,3)),alertes:al.slice(0,4)}; }
// Le soir : ce qui est fait, ce qui reste à caser, et les trois de demain.
function cloture(d,auj){
  const fait=d.taches.filter(t=>t.completed_at===auj), reste=d.taches.filter(t=>!t.completed_at&&!t.blocked_by&&t.due_date&&t.due_date<=auj).sort((a,b)=>jvScore(b,auj)-jvScore(a,auj));
  const hab=d.habitudes.filter(h=>seulementLe(h.frequency,auj)), hf=hab.filter(h=>d.coches.some(c=>c.habit_id===h.id&&c.date===auj)), demain=jvPlus(auj,1), p=jvPriorites(d.taches,demain,null).liste;
  const L=['🌙 <b>Clôture, deux minutes</b>','',`✅ ${fait.length?pluriel(fait.length,'tâche')+' faite'+(fait.length>1?'s':'')+' : '+fait.slice(0,4).map(t=>html(t.title)).join(', '):'Pas de tâche cochée aujourd\'hui'}`];
  if(hab.length)L.push(`🔁 ${hf.length}/${hab.length} habitudes${hf.length<hab.length?' — /habitudes pour cocher':''}`);
  if(reste.length)L.push('',`📌 Reste : ${reste.slice(0,4).map(t=>html(t.title)).join(', ')}${reste.length>4?'…':''}`);
  if(p.length){ L.push('','🎯 <b>Demain, je propose</b>'); p.forEach((t,i)=>L.push(`${i+1}. ${html(t.title)}`)); }
  L.push('','Une chose à retenir de la journée ? Réponds « note … ».');
  const b=boutonsTaches(reste.slice(0,3)); if(p.length)b.push([{text:'🎯 Garder ces trois',callback_data:'p:'+demain+':'+p.map(t=>t.id).join(',')}].filter(x=>x.callback_data.length<=64));
  return {texte:L.join('\n'),boutons:b.filter(x=>x.length),alertes:[]}; }
function envoyer(moment){
  const auj=aujourdhui(), d=donnees(), vus=jsonDe(prop('vus'),{});
  const m=moment==='matin'?brief(d,auj,vus):moment==='midi'?pointMidi(d,auj,vus,heureQuil()):cloture(d,auj);
  if(m){ dire(m.texte,m.boutons); marquerVues(m.alertes,auj); }
  return !!m; }

// ── Telegram ──
function tg(methode,charge){
  const j=prop('TELEGRAM_JETON'); if(!j)throw new Error('Propriété TELEGRAM_JETON absente');
  const r=UrlFetchApp.fetch(`https://api.telegram.org/bot${j}/${methode}`,{method:'post',contentType:'application/json',payload:JSON.stringify(charge||{}),muteHttpExceptions:true});
  const rep=jsonDe(r.getContentText(),{}); if(!rep.ok)throw new Error(`Telegram ${methode} : ${rep.description||r.getResponseCode()}`); return rep.result; }
function dire(texte,boutons,brut){
  const chat=prop('TELEGRAM_CHAT'); if(!chat)throw new Error('Telegram n\'est pas encore relié (envoie /start et le code au bot)');
  const parts=[]; let t=String(texte); while(t.length>3900){ let k=t.lastIndexOf('\n',3900); if(k<1000)k=3900; parts.push(t.slice(0,k)); t=t.slice(k); } parts.push(t);
  parts.forEach((x,i)=>{ const c={chat_id:chat,text:x,disable_web_page_preview:true}; if(!brut)c.parse_mode='HTML';
    if(i===parts.length-1&&boutons&&boutons.length)c.reply_markup={inline_keyboard:boutons}; tg('sendMessage',c); }); }
const SV_AIDE=`Écris-moi une phrase, je la range :
• <i>payer la cantine vendredi 18h !!</i> → une tâche
• <i>note : idée de cadeau</i> → le journal du jour
• <i>poids 82,4</i> → une mesure
• <i>fait : cantine</i> → je coche
• une question finie par « ? » → l'assistant

/jour le brief · /taches · /habitudes · /etat · /sauvegarde`;
function traiterMaj(u){
  const m=u.message, cb=u.callback_query, de=String(((m||(cb&&cb.message)||{}).chat||{}).id||''), chat=prop('TELEGRAM_CHAT');
  if(!de)return;
  // Tant que personne n'est relié, seul le code affiché par installer() ouvre la porte. Ensuite, un seul interlocuteur.
  if(!chat){ const code=prop('CODE'), x=/^\/start\s+(\d{6})$/.exec(String(m&&m.text||'').trim());
    if(x&&code&&x[1]===code){ poser('TELEGRAM_CHAT',de); poser('CODE',null); poser('essais',null); dire('Relié. C\'est bien toi, et personne d\'autre ne pourra me parler.\n\n'+SV_AIDE); }
    else if(x){ const n=(+prop('essais')||0)+1; poser('essais',n); if(n>=5)poser('CODE',null); }
    return; }
  if(de!==chat)return;
  if(cb)return traiterBouton(cb);
  if(!m||!m.text)return dire('Je ne lis que le texte pour l\'instant.');
  traiterTexte(String(m.text).trim()); }
function noterOp(type,d,source){ const id=nouvelId(); ajouter('jarvis_ops',[[id,aujourdhui(),source||'telegram',type,JSON.stringify(d),'',aujourdhui()]]); return id; }
function traiterTexte(t){
  const auj=aujourdhui(), cmd=(/^\/(\w+)/.exec(t)||[])[1];
  if(cmd==='start'||cmd==='aide'||cmd==='help')return dire(SV_AIDE);
  if(cmd==='jour'){ const b=brief(donnees(),auj,{}); return dire(b.texte,b.boutons); }
  if(cmd==='soir'){ const b=cloture(donnees(),auj); return dire(b.texte,b.boutons); }
  if(cmd==='taches'){ const l=donnees().taches.filter(x=>!x.completed_at&&x.due_date&&x.due_date<=auj).sort((a,b)=>jvScore(b,auj)-jvScore(a,auj)).slice(0,10);
    return dire(l.length?'<b>Aujourd\'hui</b>\n'+l.map((x,i)=>`${i+1}. ${html(x.title)}${html(quandTxt(x))}`).join('\n'):'Rien pour aujourd\'hui.',boutonsTaches(l)); }
  if(cmd==='habitudes'){ const d=donnees(), l=d.habitudes.filter(h=>seulementLe(h.frequency,auj)&&!d.coches.some(c=>c.habit_id===h.id&&c.date===auj)&&!opHabitude(d.ops,h.id,auj));
    return dire(l.length?'Lesquelles sont faites ?':'Toutes les habitudes du jour sont cochées.',l.map(h=>[{text:h.title,callback_data:'h:'+h.id}])); }
  if(cmd==='sauvegarde'){ const s=sauvegarder(); return dire(s.ok?`Sauvegarde faite et relue : ${html(s.detail)}`:`Échec : ${html(s.erreur)}`); }
  if(cmd==='etat')return dire(etatTexte());
  if(cmd)return dire('Commande inconnue.\n\n'+SV_AIDE);
  const c=reglages(), mes=derniers(lire('metric_defs'),'key'), lignes=t.split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,20);
  lignes.forEach(l=>{ const r=jvPhrase(l,{auj,projets:c.projets.concat(derniers(lire('tasks'),'id').map(x=>x.project)).filter((x,i,a)=>x&&a.indexOf(x)===i),mesures:mes}); ranger(r,auj,c); }); }
const opHabitude=(ops,id,j)=>ops.some(o=>o.type==='habitude'&&o.etat===''&&o.date===j&&String((jsonDe(o.donnees,{})||{}).id)===String(id));
function ranger(r,auj,c){
  if(r.type==='note'){ const id=noterOp('note',{texte:r.titre}); return dire(`📝 Noté dans le journal du jour.`,[[{text:'Annuler',callback_data:'x:'+id}]]); }
  if(r.type==='mesure'){ const id=noterOp('mesure',{cle:r.cle,valeur:r.valeur,date:auj}); return dire(`📈 ${html(r.titre)} : ${String(r.valeur).replace('.',',')}`,[[{text:'Annuler',callback_data:'x:'+id}]]); }
  if(r.type==='question')return demander('question',r.titre,'telegram');
  if(r.type==='fait'){ const mots=jvPlat(r.titre).split(/[^a-z0-9]+/).filter(x=>x.length>2);
    const l=donnees().taches.filter(t=>!t.completed_at&&mots.length&&mots.every(w=>jvPlat(t.title).indexOf(w)>=0));
    if(l.length===1){ const id=noterOp('fait',{id:l[0].id}); return dire(`✓ ${html(l[0].title)}`,[[{text:'Annuler',callback_data:'x:'+id}]]); }
    return l.length?dire('Laquelle ?',l.slice(0,6).map(t=>[{text:t.title.slice(0,40),callback_data:'f:'+t.id}])):dire(`Je ne trouve pas de tâche ouverte avec « ${html(r.titre)} ».`); }
  const due=r.due===null?jvPlus(auj,7):r.due, proj=r.proj||c.projets[0]||'';
  const id=noterOp('tache',{titre:r.titre,due,imp:r.imp,proj,rec:r.rec,quand:r.quand,ou:r.ou});
  dire(`➕ <b>${html(r.titre)}</b>\n${html(jvDateFr(due,auj))}${r.due===null?' (par défaut)':''}${r.quand?' · '+html(heureFr(r.quand)):''}${r.ou?' · '+html(r.ou):''} · ${html(proj)}${r.imp>=4?' · importance '+r.imp:''}${r.rec?' · se répète':''}`,
    [[{text:'Demain',callback_data:'r:'+id+':d1'},{text:'Semaine proch.',callback_data:'r:'+id+':d7'},{text:'Annuler',callback_data:'x:'+id}]]); }
function traiterBouton(cb){
  const p=String(cb.data||'').split(':'), auj=aujourdhui(); let rep='';
  try{
    if(p[0]==='f'){ const t=donnees().taches.filter(x=>String(x.id)===p[1])[0]; if(!t)rep='Tâche introuvable'; else if(t.completed_at)rep='Déjà faite'; else{ noterOp('fait',{id:p[1]}); rep='✓ '+t.title; } }
    else if(p[0]==='r'){ const n=+String(p[2]).replace('d','')||1, t=donnees().taches.filter(x=>String(x.id)===p[1])[0];
      if(!t)rep='Tâche introuvable'; else{ const due=jvPlus(p[2][0]!=='d'&&t.due_date>auj?t.due_date:auj,n); noterOp('reporter',{id:p[1],due}); rep='→ '+jvDateFr(due,auj); } }
    else if(p[0]==='h'){ if(!opHabitude(lire('jarvis_ops'),p[1],auj))noterOp('habitude',{id:p[1],date:auj}); rep='✓ cochée'; }
    else if(p[0]==='p'){ noterOp('priorites',{date:p[1],ids:p[2].split(',')}); rep='🎯 Gardées pour demain'; }
    else if(p[0]==='x'){ const o=lire('jarvis_ops').filter(x=>x.id===p[1])[0]; if(!o)rep='Rien à annuler'; else if(o.etat===''){ majLigne('jarvis_ops',o,{etat:'annule'}); rep='Annulé'; } else if(o.etat==='fait'){ noterOp('annuler',{ref:o.id}); rep='Annulé à la prochaine ouverture'; } else rep='Déjà annulé'; }
    else if(p[0]==='v'||p[0]==='n')rep=trancher(p[1],p[0]==='v');
  }catch(e){ rep='Échec : '+sansSecret(e); }
  tg('answerCallbackQuery',{callback_query_id:cb.id,text:String(rep).slice(0,190)}); }
// La relève : une minute entre deux passages au repos ; après un message, on reste à l'écoute.
function releve(){
  if(prop('mode')==='instantane')return 0;
  const conso=consoDuJour(), debut=Date.now(); let n=0, attente=0, ecoute=0;
  do{ const t0=Date.now(), l=tg('getUpdates',{offset:(+prop('offset')||0)+1,timeout:attente,allowed_updates:['message','callback_query']});
    if(attente)ecoute+=(Date.now()-t0)/1000;
    if(!l.length)break;
    l.forEach(u=>{ poser('offset',u.update_id); n++; try{ traiterMaj(u); }catch(e){ noterErreur('message',e); } });
    // Google accorde 90 minutes de déclencheurs par jour : l'écoute prolongée n'en prend que 20, et s'arrête si la journée est chargée.
    attente=conso.e+ecoute<1200&&conso.s<4200?20:0;
  }while(attente&&Date.now()-debut<35000);
  if(ecoute){ conso.e+=Math.round(ecoute); poser('conso',JSON.stringify(conso)); } return n; }
function consoDuJour(){ const j=aujourdhui(), c=jsonDe(prop('conso'),{}); return c.jour===j?c:{jour:j,s:0,e:0}; }

// ── La sauvegarde de nuit ──
// Une copie des deux classeurs, relue aussitôt : quatorze jours, plus le premier
// de chaque mois pendant un an. On ne jette que NOS copies, reconnues à leur nom.
function sauvegarder(){
  const auj=aujourdhui(), res={date:auj,heure:heureQuil(),ok:false};
  try{
    const it=DriveApp.getFoldersByName(SV_DOSSIER), dossier=it.hasNext()?it.next():DriveApp.createFolder(SV_DOSSIER), det=[];
    [['kanban',prop('CLASSEUR')||SV_CLASSEUR],['finances',prop('FINANCES')||SV_FINANCES]].forEach(x=>{
      const nom=`${x[0]} ${auj}`, deja=dossier.getFilesByName(nom); while(deja.hasNext())deja.next().setTrashed(true);
      const cop=DriveApp.getFileById(x[1]).makeCopy(nom,dossier), a=compter(x[1]), b=compter(cop.getId());
      if(a.lignes!==b.lignes||a.onglets!==b.onglets)throw new Error(`copie de ${x[0]} incomplète (${b.lignes} lignes sur ${a.lignes})`);
      det.push(`${x[0]} ${a.onglets} onglets, ${a.lignes} lignes`); });
    const f=dossier.getFiles(); while(f.hasNext()){ const g=f.next(), m=/^(kanban|finances) (\d{4}-\d{2}-\d{2})$/.exec(g.getName()); if(m&&!aGarder(m[2],auj))g.setTrashed(true); }
    res.ok=true; res.detail=det.join(' ; ');
  }catch(e){ res.erreur=sansSecret(e); }
  poser('sauvegarde',JSON.stringify(res)); try{ etat('sauvegarde',res); }catch(e){} return res; }
// Ce qui est traité depuis longtemps s'en va, une fois la copie de la nuit faite.
function nettoyer(auj){ [['jarvis_ops',45],['jarvis_demandes',120]].forEach(x=>{ const f=onglet(x[0]); if(!f)return;
  lire(x[0]).filter(o=>o.etat!==''&&o.etat!=='partie'&&o.etat!=='nouvelle'&&jvEcart(o.date,auj)>x[1]).reverse().forEach(o=>f.deleteRow(o._l)); }); }
const aGarder=(j,auj)=>{ const e=jvEcart(j,auj); return e<14||(j.slice(8)==='01'&&e<=366); };
function compter(id){ const f=SpreadsheetApp.openById(id).getSheets(); return {onglets:f.length,lignes:f.reduce((t,s)=>t+s.getLastRow(),0)}; }

// ── L'assistant : une tâche planifiée de Claude, sur l'abonnement ──
// Le serveur envoie une question et des données DÉJÀ filtrées, avec un mot de
// passe à usage unique ; Claude répond sur l'adresse de l'application web.
const SV_ACTIONS={
  tache:a=>!!a.titre&&(!a.due||/^\d{4}-\d{2}-\d{2}$/.test(a.due))&&{titre:String(a.titre).slice(0,200),due:a.due||'',imp:Math.min(5,Math.max(1,+a.imp||3)),proj:'',rec:['daily','weekly','monthly','yearly'].indexOf(a.rec)>=0?a.rec:'',quand:String(a.quand||'').slice(0,40),ou:String(a.ou||'').slice(0,60)},
  fait:(a,ids)=>ids.indexOf(String(a.id))>=0&&{id:String(a.id)},
  reporter:(a,ids)=>ids.indexOf(String(a.id))>=0&&/^\d{4}-\d{2}-\d{2}$/.test(a.due||'')&&{id:String(a.id),due:a.due},
  note:a=>!!a.texte&&{texte:String(a.texte).slice(0,2000)},
  priorites:(a,ids)=>/^\d{4}-\d{2}-\d{2}$/.test(a.date||'')&&Array.isArray(a.ids)&&a.ids.length>0&&a.ids.every(i=>ids.indexOf(String(i))>=0)&&{date:a.date,ids:a.ids.slice(0,3).map(String)},
  fiche:a=>!!a.texte&&{texte:String(a.texte).slice(0,500)},
  cartes:a=>Array.isArray(a.cartes)&&a.cartes.length>0&&{cartes:a.cartes.slice(0,30).map(x=>({recto:String(x.recto||'').slice(0,300),verso:String(x.verso||'').slice(0,600),note:String(x.note||'').slice(0,300)})).filter(x=>x.recto&&x.verso)},
  erreurs:a=>Array.isArray(a.erreurs)&&a.erreurs.length>0&&{erreurs:a.erreurs.slice(0,20).map(x=>({point:String(x.point||'').slice(0,120),faux:String(x.faux||'').slice(0,300),juste:String(x.juste||'').slice(0,300),pourquoi:String(x.pourquoi||'').slice(0,500)})).filter(x=>x.point&&x.juste)}};
const SV_ACTION_TXT={tache:(d,auj)=>`➕ ${d.titre} · ${jvDateFr(d.due,auj)}`,fait:(d,auj,t)=>`✓ ${nomTache(d.id,t)}`,reporter:(d,auj,t)=>`→ ${nomTache(d.id,t)} · ${jvDateFr(d.due,auj)}`,
  note:d=>`📝 ${d.texte.slice(0,80)}`,priorites:(d,auj,t)=>`🎯 ${jvDateFr(d.date,auj)} : ${d.ids.map(i=>nomTache(i,t)).join(', ')}`,fiche:d=>`👤 À retenir : ${d.texte}`,cartes:d=>`🗂 ${pluriel(d.cartes.length,'carte')} pour Anki`,erreurs:d=>`📕 ${pluriel(d.erreurs.length,'erreur')} au carnet`};
const nomTache=(id,l)=>(l.filter(t=>String(t.id)===String(id))[0]||{title:'?'}).title;
// Ce qu'on attend de lui, selon la demande. Le texte part avec chaque question :
// mettre à jour ce fichier suffit, la tâche planifiée de Claude ne change jamais.
const SV_PROF='Tu es son professeur de japonais. Il est francophone, vise le niveau « cible » à la date « examen » (donnees.japonais), et travaille environ trente minutes le soir. Son dernier test est dans niveau : 0 à 1 = N5 en cours, 1 à 2 = N4 en cours, 2 à 3 = N3 en cours. Le japonais doit être irréprochable et naturel : relis chaque phrase et chaque lecture avant d\'envoyer. ';
const SV_EXOS=' Format d\'un exercice : {"type","q","bon","point","pourquoi"} et, selon le type : qcm → "choix" (4, dont exactement "bon" ; une seule réponse défendable) ; trou → "q" contient ＿ et "accepte" liste les autres réponses justes ; ordre → "mots" à ranger, qui mis bout à bout donnent "bon", et "q" est la phrase en français ; ecoute → "ja" est la phrase lue à voix haute, "q" et "choix" sont en français. "pourquoi" explique en une phrase. Ne donne jamais la réponse dans la question.';
const SV_CONSIGNES={
  question:'Réponds à « demande » à partir de « donnees ». Cinq phrases au plus, ou une courte liste. Commence par la réponse. Si la demande veut un changement, propose-le dans « actions » et dis en une phrase ce que tu proposes. Si les données ne permettent pas de répondre, dis lesquelles manquent.',
  revue:'Prépare le brouillon de sa revue de semaine, qu\'il relira. Markdown, quatre titres de niveau 3 : « Ce qui a avancé » (à partir de terminees, habitudes, sport, mesures), « Ce qui coince » (retards, reports répétés, objectifs immobiles : une hypothèse par point, formulée comme une hypothèse), « Trois priorités pour la semaine » (des tâches existantes, avec le moment où les faire), « À laisser tomber » (une ou deux choses, avec la raison). 350 mots au plus. Dans « resume », les trois points essentiels en trois lignes. Dans « actions », au plus six propositions : les priorités du lundi et les reports utiles. Si un objectif qui coince a une parade (« obstacle », « parade »), demande si elle a servi ; s\'il n\'en a pas, propose-en une, de la forme « si… alors… ».',
  jp_lecon:SV_PROF+'Prépare la leçon du jour, dix minutes. Choisis UN point de grammaire ou d\'usage à son niveau : d\'abord ce qui revient dans erreurs, sinon la suite logique, jamais un point déjà traité dans lecons ces trois dernières semaines. Remplis « contenu » : {"titre":"le point, en japonais et en français","niveau":"N5|N4|N3","explication":"Markdown, 120 mots au plus : à quoi ça sert, comment ça se construit, le piège courant pour un francophone","exemples":[4 × {"ja","kana","fr"}],"exercices":[7 exercices, du plus simple au plus dur, dont au moins un ecoute, un trou et un ordre],"phrase":"une consigne en français pour écrire une phrase avec ce point","cartes":[3 à 5 × {"recto":"phrase ou mot en japonais","verso":"lecture — sens","note":"le point"}]}. Dans « resume » : le titre, et une phrase qui donne envie.'+SV_EXOS,
  jp_correction:SV_PROF+'« demande » est ce qu\'il a écrit en japonais. Réponds dans « reponse », en Markdown court : la version corrigée en gras, puis chaque faute avec la règle en une phrase, puis, si c\'est utile, la façon dont un natif le dirait. S\'il n\'y a pas de faute, dis-le et propose une tournure plus naturelle. Dans « actions » : une action erreurs avec les vraies fautes (pas les questions de style), et une action cartes s\'il y a une tournure à retenir (deux au plus).',
  jp_lecture:SV_PROF+'Écris un texte original à son niveau, sur le sujet donné dans « demande » ou, à défaut, sur la vie quotidienne : 6 à 10 phrases, 90 % de mots courants. Remplis « contenu » : {"titre","niveau","phrases":[{"ja","kana","fr"}],"vocabulaire":[5 à 8 × {"mot","lecture","sens"}],"questions":[4 qcm de compréhension en français, sans répondre à côté du texte]}.'+SV_EXOS,
  jp_examen:SV_PROF+'Prépare une section d\'examen blanc dans le style du JLPT, au niveau visé si son test l\'a presque atteint, sinon juste en dessous. La section est dans « demande ». Questions originales, jamais recopiées d\'annales. Remplis « contenu » : {"titre","section":"vocab|grammaire|lecture|ecoute","niveau","minutes":10 à 25,"exercices":[12 à 15 ; 6 à 8 pour lecture, où chaque question porte son « texte »]}. Uniquement des qcm, ou des ecoute pour la section ecoute.'+SV_EXOS,
  jp_bilan:SV_PROF+'Fais le bilan de son mois. Markdown, 250 mots au plus, trois titres de niveau 3 : « Ce qui a progressé » (avec les chiffres), « Ce qui bloque » (les points qui reviennent dans erreurs, la compétence la plus faible), « Le mois prochain » (trois consignes concrètes, compatibles avec trente minutes le soir). Dis franchement s\'il est en avance ou en retard sur son plan. Dans « resume » : trois lignes.'};
const octets=t=>Utilities.newBlob(t).getBytes().length;
function contexte(d,auj,type){
  const il30=jvPlus(auj,-30), t=x=>({id:x.id,titre:x.title,echeance:x.due_date,quand:x.quand||'',importance:+x.importance||3,reports:+x.snoozes||0,projet:x.project||'',repete:x.recurrence||''});
  const base={aujourdhui:auj,jour:JV_JOURS[jvJourSem(auj)],fiche:d.cfg.fiche||''};
  if(/^jp/.test(type))return Object.assign(base,{japonais:japonais(auj)});
  return Object.assign(base,{taches:d.taches.filter(x=>!x.completed_at).slice(0,150).map(t),terminees:d.taches.filter(x=>x.completed_at>=jvPlus(auj,-14)).slice(-80).map(x=>({titre:x.title,le:x.completed_at})),
    priorites:jvPriorites(d.taches,auj,d.priorites).liste.map(x=>x.title),
    habitudes:d.habitudes.map(h=>{ let du=0; for(let i=0;i<30;i++)if(seulementLe(h.frequency,jvPlus(auj,-i)))du++; return {titre:h.title,categorie:h.category,faites30j:d.coches.filter(c=>c.habit_id===h.id&&c.date>il30).length,prevues30j:du}; }),
    objectifs:d.objectifs.filter(g=>g.status!=='done').slice(0,40).map(g=>({titre:g.title,categorie:g.category,echeance:g.target_date,avancement:avancement(g),obstacle:g.obstacle||'',parade:g.parade||''})),
    mesures:d.mesures.map(m=>({nom:m.label,unite:m.unit,cible:m.target,points:d.points.filter(p=>p.key===m.key&&p.date>jvPlus(auj,-90)).sort((a,b)=>a.date.localeCompare(b.date)).slice(-20).map(p=>[p.date,p.value])})),
    sport:{prevu:d.seances.filter(s=>s.date>=auj).slice(0,7).map(s=>({date:s.date,type:s.type,titre:s.title})),fait:d.faites.filter(s=>s.date>jvPlus(auj,-28)).map(s=>({date:s.date,statut:s.status}))},
    papiers:d.papiers.map(p=>({titre:p.titre,echeance:p.echeance})),proches:d.proches.map(p=>({nom:p.nom,anniversaire:p.anniversaire,dernier:p.dernier}))}); }
function japonais(auj){ const l=(n,c,f)=>lire(n).filter(f||(()=>true)).slice(-c).map(o=>{ const x=Object.assign({},o); delete x._l; delete x.updated_at; delete x.id; delete x.langue; delete x.statut; return x; }), J=reglages().japonais;
  return {cible:J.cible,examen:J.examen,phase:l('jp_plan',1,p=>p.debut<=auj&&p.fin>=auj).map(p=>({titre:p.titre,jusquau:p.fin,resume:p.resume}))[0]||null,niveau:l('jp_niveau',4),
    erreurs:l('jp_erreurs',50,x=>x.statut==='ouverte').map(x=>({point:x.point,question:x.question,faux:x.faux,juste:x.juste,palier:x.palier})),
    lecons:l('jp_lecons',40).map(x=>({date:x.date,type:x.type,titre:x.titre,section:x.section,score:x.bons+'/'+x.total})),journal:l('jp_journal',31).map(x=>({date:x.date,minutes:x.minutes,blocs:x.blocs,ressenti:x.ressenti})),anki:l('jp_anki',8),compteurs:l('jp_mesures',12)}; }
function demander(type,texte,source,ligne){
  const url=prop('CLAUDE_URL'), jeton=prop('CLAUDE_JETON'), retour=prop('URL'), auj=aujourdhui(), c=reglages(), muet=source==='app'||source==='auto';
  const refuser=m=>{ if(ligne)majLigne('jarvis_demandes',ligne,{etat:'echec',reponse:m}); if(!muet)dire(html(m)); return false; };
  if(!url||!jeton||!retour)return refuser('L\'assistant n\'est pas encore branché (voir l\'étape 2 de l\'installation).');
  const k=jsonDe(prop('demandes'),{}), n=k.jour===auj?k.n:0; if(n>=(+c.demandesJour||15))return refuser(`Limite de ${c.demandesJour} demandes par jour atteinte : elle protège ton abonnement. Elle se règle dans l'appli.`);
  const id=ligne?ligne.id:nouvelId(), cle=Utilities.getUuid(), d=donnees();
  if(!ligne)ajouter('jarvis_demandes',[[id,auj,source,type,texte,'partie','','',auj]]); else majLigne('jarvis_demandes',ligne,{etat:'partie'});
  const x=contexte(d,auj,type), corps=()=>JSON.stringify({type,demande:texte,consigne:SV_CONSIGNES[type]||SV_CONSIGNES.question,id,cle,retour,donnees:x});
  let ctx=corps(); if(octets(ctx)>60000){ delete x.terminees; if(x.taches)x.taches=x.taches.slice(0,60); if(x.japonais)Object.keys(x.japonais).forEach(k=>{ x.japonais[k]=x.japonais[k].slice(-12); }); ctx=corps(); }
  const r=UrlFetchApp.fetch(url,{method:'post',contentType:'application/json',headers:{Authorization:'Bearer '+jeton,'anthropic-beta':'experimental-cc-routine-2026-04-01','anthropic-version':'2023-06-01'},payload:JSON.stringify({text:ctx}),muteHttpExceptions:true});
  if(r.getResponseCode()>=300){ const l=lire('jarvis_demandes').filter(o=>o.id===id)[0]; if(l)majLigne('jarvis_demandes',l,{etat:'echec',reponse:'Claude a refusé la demande ('+r.getResponseCode()+')'}); if(!muet)dire('Claude a refusé la demande ('+r.getResponseCode()+').'); return false; }
  poser('demandes',JSON.stringify({jour:auj,n:n+1}));
  const att=jsonDe(prop('attentes'),{}); att[id]={cle,le:Date.now(),source}; poser('attentes',JSON.stringify(att));
  if(!muet)dire('🤔 Je regarde. La réponse arrive ici, compte une à trois minutes.'); return true; }
// La réponse de Claude. Tout est vérifié : le mot de passe unique, le type des
// actions, et que les tâches visées sont bien de celles qu'on lui avait montrées.
function recevoir(b){
  const att=jsonDe(prop('attentes'),{}), a=att[b.id]; if(!a||!b.cle||a.cle!==b.cle)return {ok:false,erreur:'demande inconnue ou déjà servie'};
  const rep=b.contenu&&typeof b.contenu==='object'?JSON.stringify(b.contenu):String(b.reponse||'');
  if(!rep.trim())return {ok:false,erreur:'réponse vide'}; if(rep.length>45000)return {ok:false,erreur:'réponse trop longue : 45 000 caractères au plus'};
  delete att[b.id]; poser('attentes',JSON.stringify(att));
  const l=lire('jarvis_demandes').filter(o=>o.id===String(b.id))[0]; if(!l)return {ok:false,erreur:'demande introuvable'};
  const auj=aujourdhui(), d=donnees(), ids=d.taches.filter(t=>!t.completed_at).map(t=>String(t.id));
  const ac=(Array.isArray(b.actions)?b.actions:[]).slice(0,12).map(x=>{ const f=x&&SV_ACTIONS.hasOwnProperty(x.type)&&SV_ACTIONS[x.type], v=f?f(x,ids):false; return v?{type:x.type,d:v}:null; }).filter(Boolean);
  while(JSON.stringify(ac).length>45000)ac.pop();
  majLigne('jarvis_demandes',l,{etat:ac.length?'a_valider':'repondue',reponse:rep,actions:ac.length?JSON.stringify(ac):''});
  // La leçon se prépare à cinq heures : elle s'annonce dans le brief, pas en pleine nuit.
  if(a.source!=='app'&&!(l.type==='jp_lecon'&&a.source==='auto')&&prop('TELEGRAM_CHAT')){ const long=/^(jp_lecon|revue|jp_bilan|jp_lecture|jp_examen)/.test(l.type);
    dire(long?String(b.resume||'C\'est prêt, à lire dans l\'appli.').slice(0,900):rep||'(réponse vide)',null,true);
    if(ac.length)dire('<b>Je propose :</b>\n'+ac.map(x=>html(SV_ACTION_TXT[x.type](x.d,auj,d.taches))).join('\n'),[[{text:'✓ Valider',callback_data:'v:'+l.id},{text:'Non merci',callback_data:'n:'+l.id}]]); }
  return {ok:true,actions:ac.length}; }
function trancher(id,oui){ const l=lire('jarvis_demandes').filter(o=>o.id===id)[0]; if(!l||l.etat!=='a_valider')return 'Déjà traité';
  if(oui)jsonDe(l.actions,[]).forEach(x=>noterOp(x.type,x.type==='tache'?Object.assign({},x.d,{proj:reglages().projets[0]||''}):x.d,'assistant'));
  majLigne('jarvis_demandes',l,{etat:oui?'validee':'refusee'}); return oui?'C\'est noté':'Laissé de côté'; }
// Les demandes écrites par l'appli, et celles restées sans réponse.
function demandesEnAttente(){
  lire('jarvis_demandes').filter(o=>o.etat==='nouvelle').slice(0,3).forEach(o=>{ try{ demander(o.type,o.texte,o.source||'app',o); }catch(e){ majLigne('jarvis_demandes',o,{etat:'echec',reponse:sansSecret(e)}); } });
  const att=jsonDe(prop('attentes'),{}); let ch=false;
  Object.keys(att).forEach(id=>{ if(Date.now()-att[id].le>1800000){ const l=lire('jarvis_demandes').filter(o=>o.id===id)[0]; if(l&&l.etat==='partie')majLigne('jarvis_demandes',l,{etat:'echec',reponse:'Pas de réponse au bout de 30 minutes.'}); if(att[id].source==='telegram')dire('Pas de réponse de l\'assistant cette fois-ci. Repose ta question ?'); delete att[id]; ch=true; } });
  if(ch)poser('attentes',JSON.stringify(att)); }
// Ce qui se prépare tout seul : la revue le dimanche, la leçon de japonais le matin, le bilan le 1er.
function preparations(auj,h){
  const c=reglages(), p=c.preparer||{}, fait=jsonDe(prop('prepare'),{}), m=minutesDe(h);
  [['revue',p.revue&&jvJourSem(auj)===0&&m>=17*60,'Prépare la revue de ma semaine.'],['jp_lecon',p.lecon&&m>=5*60,'Prépare la leçon du jour.'],['jp_bilan',p.bilan&&auj.slice(8)==='01'&&m>=6*60,'Fais le bilan de mon mois de japonais.']]
    .forEach(x=>{ if(x[1]&&fait[x[0]]!==auj){ fait[x[0]]=auj; poser('prepare',JSON.stringify(fait)); demander(x[0],x[2],'auto'); } }); }

// ── Le battement : une minute, tous les jours ──
function noterErreur(ou,e){ const s=sansSecret(e); console.error(ou+' : '+s); try{ etat('erreur',{ou,quoi:s,le:aujourdhui()+' '+heureQuil()}); }catch(x){} }
function battement(){
  const auj=aujourdhui(), h=heureQuil(), min=minutesDe(h), t0=Date.now();
  if(min<300&&min%5)return;                          // la nuit, un passage toutes les cinq minutes suffit
  const v=LockService.getScriptLock(); if(!v.tryLock(100))return;
  try{
    if(prop('TELEGRAM_JETON'))try{ releve(); }catch(e){ noterErreur('relève',e); }
    if(min%5===0&&min>=300&&prop('CLAUDE_URL'))try{ demandesEnAttente(); preparations(auj,h); }catch(e){ noterErreur('assistant',e); }
    if(min>=180&&(jsonDe(prop('sauvegarde'),{}).date!==auj)&&prop('sauvegardeEssai')!==auj+h.slice(0,2)){ poser('sauvegardeEssai',auj+h.slice(0,2)); if(sauvegarder().ok)try{ nettoyer(auj); }catch(e){ noterErreur('ménage',e); } }
    if(prop('TELEGRAM_CHAT')){ const c=reglages(), faits=jsonDe(prop('envois'),{});
      ['matin','midi','soir'].forEach(k=>{ const s=minutesDe(c.envois[k]); if(!c.actifs[k]||faits[k]===auj||min<s||min>=s+180||(k==='soir'&&c.cloture===auj))return;   // déjà close dans l'appli
        const es=faits.essais&&faits.essais.jour===auj?faits.essais:{jour:auj,n:0}; if(es.n>=6)return;
        try{ envoyer(k); faits[k]=auj; }catch(e){ es.n++; noterErreur('envoi du '+k,e); } faits.essais=es; poser('envois',JSON.stringify(faits)); }); }
    if(min%30===0)etat('battement',{le:auj+' '+h,version:SV_VERSION,telegram:!!prop('TELEGRAM_CHAT'),assistant:!!prop('CLAUDE_URL'),mode:prop('mode')||'releve'});
    const c=consoDuJour(); c.s+=(Date.now()-t0)/1000+1; poser('conso',JSON.stringify(c));
  }finally{ v.releaseLock(); } }
// L'application web : la réponse de Claude, et Telegram en mode instantané.
function doPost(e){
  const b=jsonDe(e&&e.postData&&e.postData.contents,{}), v=LockService.getScriptLock();
  const rendre=o=>ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  if(b&&b.update_id!==undefined){
    // Telegram ne suit pas les redirections de ContentService : on lui répond en HTML.
    const ok=HtmlService.createHtmlOutput('ok'); if(!prop('SECRET')||(e.parameter||{}).k!==prop('SECRET'))return ok;
    v.waitLock(50000); try{ if(b.update_id>(+prop('offset')||0)){ poser('offset',b.update_id); traiterMaj(b); } }catch(x){ noterErreur('message',x); }finally{ v.releaseLock(); } return ok; }
  if(b&&b.type==='reponse'){ v.waitLock(120000); try{ return rendre(recevoir(b)); }catch(x){ noterErreur('réponse',x); return rendre({ok:false,erreur:'échec'}); }finally{ v.releaseLock(); } }
  // L'appli sonne quand elle vient de poser une question ou de changer un réglage : inutile d'attendre le battement.
  if(b&&b.type==='sonnette'&&prop('SECRET')&&b.k===prop('SECRET')){ v.waitLock(120000); try{ reglages(true); demandesEnAttente(); return rendre({ok:true}); }catch(x){ noterErreur('sonnette',x); }finally{ v.releaseLock(); } }
  return rendre({ok:false}); }
function doGet(){ return ContentService.createTextOutput('ok'); }

// ── À lancer à la main ──
function installer(){
  Object.keys(SV_ENTETES).forEach(n=>onglet(n,true));
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='battement').forEach(t=>ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('battement').timeBased().everyMinutes(1).create();
  if(!prop('SECRET'))poser('SECRET',Utilities.getUuid().replace(/-/g,''));
  const L=['Serveur installé : il bat toutes les minutes.'];
  if(!prop('TELEGRAM_JETON'))L.push('Telegram : ajoute la propriété TELEGRAM_JETON (donnée par @BotFather), puis relance installer.');
  else{ tg('deleteWebhook',{}); poser('mode',null);
    if(prop('TELEGRAM_CHAT'))L.push('Telegram : déjà relié.');
    else{ const code=String(100000+Math.floor(Math.random()*900000)); poser('CODE',code); poser('essais',null); L.push(`Telegram : envoie ce message à ton bot @${tg('getMe',{}).username} →  /start ${code}`); } }
  L.push(prop('CLAUDE_URL')&&prop('CLAUDE_JETON')&&prop('URL')?'Assistant : branché.':'Assistant : pas encore branché (étape 2, facultative).');
  etat('battement',{le:aujourdhui()+' '+heureQuil(),version:SV_VERSION,telegram:!!prop('TELEGRAM_CHAT'),assistant:!!prop('CLAUDE_URL'),mode:'releve'});
  etat('web',prop('URL')?{url:prop('URL'),k:prop('SECRET')}:{});
  const t=L.join('\n'); console.log(t); return t; }
// Réponses immédiates : demande l'application web (propriété URL). Revient seul à la relève si Telegram proteste.
function modeInstantane(){
  if(!/^https:\/\/script\.google\.com\/.+\/exec$/.test(prop('URL')))throw new Error('Propriété URL absente : colle l\'adresse de l\'application web, qui finit par /exec');
  tg('setWebhook',{url:prop('URL')+'?k='+prop('SECRET'),allowed_updates:['message','callback_query'],max_connections:1}); poser('mode','instantane'); console.log('Mode instantané demandé. Écris au bot, puis lance verifier.'); }
function verifier(){ const i=tg('getWebhookInfo',{}), mal=prop('mode')==='instantane'&&(i.last_error_message||i.pending_update_count>3);
  if(mal){ tg('deleteWebhook',{}); poser('mode',null); } const t=etatTexte().replace(/<[^>]+>/g,'')+(mal?`\nTelegram a refusé le mode instantané (${i.last_error_message||'messages en attente'}) : retour à la relève chaque minute.`:''); console.log(t); return t; }
function etatTexte(){ const s=jsonDe(prop('sauvegarde'),null), a=lire('jarvis_ops').filter(o=>o.etat==='').length;
  return [`<b>État</b>`,`Sauvegarde : ${s?(s.ok?`${html(jvDateFr(s.date,aujourdhui()))} à ${s.heure}, relue`:'échec — '+html(s.erreur)):'pas encore'}`,`En attente de l'appli : ${a}`,`Assistant : ${prop('CLAUDE_URL')?'branché':'pas branché'}`,`Mode : ${prop('mode')==='instantane'?'instantané':'relève chaque minute'}`,`Version du serveur : ${SV_VERSION}`].join('\n'); }

// ── Bloc commun à l'appli et au serveur (copié tel quel dans les deux ; tests/serveur.js vérifie qu'ils sont identiques) ──
// Uniquement des fonctions pures : du texte et des dates « AAAA-MM-JJ » en
// entrée, un résultat en sortie. Rien ici ne lit l'heure, le réseau ou l'écran.
// Les réglages, tels que l'appli les écrit et que le serveur les lit.
const JV_DEFAUTS={projets:['Perso'],sansProjet:false,envois:{matin:'07:30',midi:'12:30',soir:'21:00'},actifs:{matin:true,midi:true,soir:true},demandesJour:15,fiche:'',priorites:null,cloture:'',preparer:{revue:true,lecon:true,bilan:true},japonais:{langue:'japonais',cible:'N3',examen:'2028-07-02'}};
const JV_MOIS=['janvier','fevrier','mars','avril','mai','juin','juillet','aout','septembre','octobre','novembre','decembre'];
const JV_JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const JV_NOMBRES={un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10,quinze:15,vingt:20,trente:30};
// Sans accents ni majuscules, mais de MÊME longueur : une position trouvée ici vaut dans le texte d'origine.
function jvPlat(s){ return Array.from(String(s||'').normalize('NFC')).map(c=>{ if(c==='’')return "'"; if(c.length>1)return '  '; const n=c.normalize('NFD')[0].toLowerCase(); return n.length===1?n:c; }).join(''); }
const jvD=s=>{ const p=String(s).split('-'); return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])); };
const jvS=d=>d.toISOString().slice(0,10);
function jvPlus(jour,n){ const d=jvD(jour); d.setUTCDate(d.getUTCDate()+n); return jvS(d); }
function jvEcart(a,b){ return Math.round((jvD(b)-jvD(a))/86400000); }          // de a vers b, en jours
const jvJourSem=j=>jvD(j).getUTCDay();
const jvValide=(a,m,j)=>{ const d=new Date(Date.UTC(a,m-1,j)); return d.getUTCFullYear()===a&&d.getUTCMonth()===m-1&&d.getUTCDate()===j; };
const jvIso=(a,m,j)=>`${a}-${String(m).padStart(2,'0')}-${String(j).padStart(2,'0')}`;
function jvPlusMois(jour,n){ const d=jvD(jour), q=d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth()+n);
  d.setUTCDate(Math.min(q,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate())); return jvS(d); }
function jvDateFr(j,auj){ if(!j)return 'sans date'; const e=auj?jvEcart(auj,j):null;
  if(e===0)return "aujourd'hui"; if(e===1)return 'demain'; if(e===-1)return 'hier';
  const d=jvD(j), M=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'], q=d.getUTCDate();
  return `${JV_JOURS[d.getUTCDay()]} ${q===1?'1er':q} ${M[d.getUTCMonth()]}${auj&&auj.slice(0,4)!==j.slice(0,4)?' '+j.slice(0,4):''}`; }

// ── Une phrase → une tâche, une note, une mesure, une coche ou une question ──
// « payer la cantine vendredi 18h !!! #perso » → titre, échéance, heure,
// importance, projet. Ce qui n'est pas compris reste dans le titre : on ne perd rien.
function jvPhrase(texte,o){
  o=o||{}; const auj=o.auj, projets=o.projets||[], mesures=o.mesures||[];
  let brut=String(texte||'').normalize('NFC').replace(/\s+/g,' ').trim(), plat=jvPlat(brut);
  const r={type:'tache',titre:'',due:null,quand:'',ou:'',imp:3,proj:'',rec:'',texte:brut};
  let m;
  if((m=/^(note|noter|idee|journal)\s*[:,-]?\s+(.+)$/.exec(plat))){ r.type='note'; r.titre=brut.slice(brut.length-m[2].length); return r; }
  if((m=/^(?:fait|fini|termine)\s*[:,-]?\s+(.+)$/.exec(plat))){ r.type='fait'; r.titre=brut.slice(brut.length-m[1].length); return r; }
  if((m=/^([a-z][a-z' ]*?)\s*[:=]?\s+(-?\d+(?:[.,]\d+)?)\s*([a-z%\/]*)$/.exec(plat))){
    const d=mesures.find(x=>jvPlat(x.label)===m[1]||jvPlat(x.key)===m[1]);
    if(d&&(!m[3]||jvPlat(d.unit||'')===m[3])){ r.type='mesure'; r.cle=d.key; r.valeur=parseFloat(m[2].replace(',','.')); r.titre=d.label; return r; } }
  if(/\?\s*$/.test(plat)||/^(combien|quand|pourquoi|comment|quel|quelle|quels|quelles|qu'est-ce|est-ce|ou en|que dois|qui)\b/.test(plat)){ r.type='question'; r.titre=brut; return r; }
  // Retire du texte ce que l'expression reconnaît, et rend la correspondance.
  const prendre=(src,suite)=>{ const x=new RegExp('(^|[^a-z0-9#])(?:'+src+')'+(suite||'(?![a-z0-9])')).exec(plat); if(!x)return null;
    const a=x.index+x[1].length, b=x.index+x[0].length; brut=brut.slice(0,a)+' '+brut.slice(b); plat=plat.slice(0,a)+' '+plat.slice(b); return x.slice(2); };
  const AV="(?:(?:avant|pour|d'ici|jusqu'a|jusqu'au|a partir de|des|au plus tard)\\s+)?(?:le\\s+|ce\\s+|a\\s+)?";
  const N='(\\d{1,3}|'+Object.keys(JV_NOMBRES).join('|')+')', nb=s=>JV_NOMBRES[s]||parseInt(s,10);
  // Le projet : #perso, ou « Perso : … » en tête.
  if((m=/(^|\s)#([^\s#]+)/.exec(brut))){ const v=jvPlat(m[2]), p=projets.find(x=>jvPlat(x).replace(/\s+/g,'')===v); r.proj=p||m[2];
    brut=(brut.slice(0,m.index)+' '+brut.slice(m.index+m[0].length)); plat=jvPlat(brut); }
  else for(const p of projets){ const q=jvPlat(p); if(plat.startsWith(q+' :')||plat.startsWith(q+':')){ r.proj=p; const k=plat.indexOf(':')+1; brut=brut.slice(k); plat=plat.slice(k); break; } }
  // L'importance.
  if((m=/!{2,}/.exec(plat))){ r.imp=m[0].length>=3?5:4; brut=brut.replace(m[0],' '); plat=plat.replace(m[0],' '); }
  if(prendre("pas urgent(?:e)?|quand j'ai le temps|un de ces jours")){ r.imp=2; r.due=''; }
  else if(prendre('tres urgent(?:e)?|tres important(?:e)?|urgent(?:e)?'))r.imp=5;
  else if(prendre('important(?:e)?',"(?=\\s*[:,.]|\\s*$)"))r.imp=4;
  // La répétition.
  const jr='('+JV_JOURS.join('|')+')';
  if((m=prendre('(?:tous les|chaque)\\s+'+jr+'s?'))){ r.rec='weekly'; r.due=jvProchain(auj,JV_JOURS.indexOf(m[0]),true); }
  else if((m=prendre('(?:tous les|chaque)\\s+(\\d{1,2}|1er)\\s+du mois'))||(m=prendre('le\\s+(\\d{1,2}|1er)\\s+(?:de\\s+)?(?:chaque|tous les)\\s+mois'))){ r.rec='monthly'; r.due=jvJourDuMois(auj,parseInt(m[0],10)); }
  else if(prendre('tous les jours|chaque jour')){ r.rec='daily'; r.due=auj; }
  else if(prendre('toutes les semaines|chaque semaine'))r.rec='weekly';
  else if(prendre('tous les mois|chaque mois'))r.rec='monthly';
  else if(prendre('tous les ans|chaque annee'))r.rec='yearly';
  // L'échéance : la première forme reconnue l'emporte.
  const an=+auj.slice(0,4), moisJour=(j,mo,a)=>{ let y=a?(+a<100?2000+ +a:+a):an; if(!jvValide(y,mo,j)){ if(a||!jvValide(y+1,mo,j)&&!jvValide(y+2,mo,j))return null; }
    let s=jvIso(y,mo,j); for(let k=0;k<4&&!a&&(s<auj||!jvValide(y,mo,j));k++){ y++; s=jvIso(y,mo,j); } return s; };
  const tenter=[
    ()=>(m=prendre(AV+'(\\d{4})-(\\d{2})-(\\d{2})'))&&jvValide(+m[0],+m[1],+m[2])?m.slice(0,3).join('-'):null,
    ()=>(m=prendre(AV+'(?:'+JV_JOURS.join('|')+')?\\s*(\\d{1,2}|1er)\\s+('+JV_MOIS.join('|')+')(?:\\s+(\\d{4}))?'))?moisJour(parseInt(m[0],10),JV_MOIS.indexOf(m[1])+1,m[2]):null,
    ()=>(m=prendre(AV+'(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}|\\d{2}))?'))?moisJour(+m[0],+m[1],m[2]):null,
    ()=>prendre(AV+'apres[- ]demain')?jvPlus(auj,2):null,
    ()=>(m=prendre(AV+'demain(?:\\s+(matin|midi|apres-midi|soir))?'))?(r.quand=r.quand||m[0]||'',jvPlus(auj,1)):null,
    ()=>prendre(AV+"aujourd'hui")?auj:null,
    ()=>(m=prendre('(?:ce|cet)\\s+(matin|midi|apres-midi|soir)'))?(r.quand=r.quand||m[0],auj):null,
    ()=>(m=prendre('(?:dans|d\'ici)\\s+'+N+'\\s+(jour|semaine|mois|an)s?'))?({jour:()=>jvPlus(auj,nb(m[0])),semaine:()=>jvPlus(auj,7*nb(m[0])),mois:()=>jvPlusMois(auj,nb(m[0])),an:()=>jvPlusMois(auj,12*nb(m[0]))})[m[1]]():null,
    ()=>(m=prendre(AV+jr+'(?:\\s+(prochain|en huit|en 8))?(?:\\s+(matin|midi|apres-midi|soir))?'))?(r.quand=r.quand||m[2]||'',jvPlus(jvProchain(auj,JV_JOURS.indexOf(m[0]),false),/^en/.test(m[1]||'')?7:0)):null,
    ()=>prendre(AV+'week-?end(?:\\s+prochain)?')?(jvJourSem(auj)===0||jvJourSem(auj)===6?auj:jvProchain(auj,6,true)):null,
    ()=>prendre('(?:la )?semaine prochaine')?jvProchain(auj,1,false):null,
    ()=>prendre('(?:le )?mois prochain')?jvPlusMois(auj.slice(0,8)+'01',1):null,
    ()=>prendre(AV+'(?:la )?fin (?:du|de) mois')?jvPlus(jvPlusMois(auj.slice(0,8)+'01',1),-1):null,
    ()=>prendre(AV+'(?:la )?fin (?:de|de la) semaine')?(jvJourSem(auj)===5?auj:jvProchain(auj,5,true)):null,
    ()=>(m=prendre('(?:avant |pour )?le\\s+(\\d{1,2}|1er)','(?=\\s*(?:$|[,.;]|a\\s|vers\\s|avant\\s|chez\\s|au\\s))'))?jvJourDuMois(auj,parseInt(m[0],10)):null,
    ()=>prendre('sans date')?'':null];
  if(r.due===null||r.rec)for(const f of tenter){ const avant=[brut,plat], v=f(); if(v!==null&&v!==false&&v!==undefined){ r.due=v; break; } brut=avant[0]; plat=avant[1]; }
  // L'heure : « à 18h », « vers 9h30 », ou « 18h » seule si une date a été dite.
  const heure=(h,mi)=>+h<24&&(!mi||+mi<60)?`${String(+h).padStart(2,'0')}:${mi||'00'}`:'';
  if((m=prendre('(?:a|vers|des|pour)\\s+(\\d{1,2})\\s*(?:h|:)\\s*(\\d{2})?')))r.quand=heure(m[0],m[1])||r.quand;
  else if((m=prendre('a\\s+(midi|minuit)')))r.quand=m[0]==='midi'?'12:00':'23:59';
  else if(r.due!==null&&(m=prendre('(\\d{1,2})(?:h|:)(\\d{2})?')))r.quand=heure(m[0],m[1])||r.quand;
  if(r.quand&&r.due===null)r.due=auj;
  if(r.quand==='apres-midi')r.quand='après-midi';
  // Le lieu : « @bureau ».
  if((m=/(^|\s)@([^\s@]+)/.exec(brut))){ r.ou=m[2].replace(/_/g,' '); brut=brut.replace(m[0],' '); }
  // Le titre : ce qui reste, sans les formules d'amorce ni les mots orphelins.
  let t=brut.replace(/\s+/g,' ').trim(), p0;
  do{ p0=t; t=t.replace(/^(ajoute[rz]?|nouvelle t[âa]che|rappelle[- ]moi( de| d['’])?|il faut( que je| penser à)?|n['’]oublie pas( de| d['’])?|je dois|penser à)\s*[:,]?\s*/i,'').replace(/^[\s,;:.-]+/,''); }while(t!==p0);
  do{ p0=t; t=t.replace(/[\s,;:-]+$/,'').replace(/\s(le|la|à|a|pour|avant|de|du|au|vers|dès|et)$/i,''); }while(t!==p0);
  t=t.replace(/\s+([,.])/g,'$1').replace(/\s*,\s*,/g,',').trim();
  r.titre=t?t[0].toUpperCase()+t.slice(1):r.texte;
  return r;
}
function jvProchain(auj,jour,inclus){ const e=(jour-jvJourSem(auj)+7)%7; return jvPlus(auj,e===0?(inclus?0:7):e); }
function jvJourDuMois(auj,j){ if(!(j>=1&&j<=31))return null; let a=+auj.slice(0,4), m=+auj.slice(5,7);
  for(let k=0;k<24;k++){ if(jvValide(a,m,j)&&jvIso(a,m,j)>=auj)return jvIso(a,m,j); m++; if(m>12){ m=1; a++; } } return null; }

// ── Les trois priorités du jour ──
// Choisies la veille ou le matin ; sinon proposées. L'échéance dépassée pèse,
// l'importance pèse plus, et ce qu'on repousse sans cesse remonte un peu.
function jvScore(t,auj){ const imp=Number(t.importance)||3; let s=imp*10;
  if(t.due_date){ const e=jvEcart(auj,t.due_date); if(e<0)s+=12+Math.min(8,-e/2); else if(e===0)s+=10; else if(e<=2)s+=4; else s-=Math.min(20,e); } else s-=12;
  s+=Math.min(4,Number(t.snoozes)||0); if(t.quand)s+=2; return s; }
function jvPriorites(taches,auj,choix){
  const ouvertes=taches.filter(t=>!t.completed_at&&!String(t.blocked_by||'').trim());
  const ids=choix&&choix.date===auj&&Array.isArray(choix.ids)?choix.ids.map(String):[];
  const choisies=ids.map(i=>taches.find(t=>String(t.id)===i)).filter(Boolean);
  if(choisies.length)return {choisies:true,liste:choisies.slice(0,3)};
  return {choisies:false,liste:ouvertes.filter(t=>t.due_date&&t.due_date<=jvPlus(auj,2)||Number(t.importance)>=5).sort((a,b)=>jvScore(b,auj)-jvScore(a,auj)||String(a.due_date).localeCompare(String(b.due_date))).slice(0,3)};
}
// Une tâche importante sans « quand » : c'est elle qu'on oublie.
const jvSansQuand=t=>Number(t.importance)>=4&&!String(t.quand||'').trim();
// ── Fin du bloc commun ──
