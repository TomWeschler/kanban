// ── Le serveur (serveur/Code.gs) exécuté hors de Google ───────────────────
// Tout ce qu'Apps Script fournit est imité ici : classeurs, propriétés, Drive,
// réseau, horloge. Le fichier testé est celui qu'on colle, sans retouche.
const fs=require('fs'), path=require('path'), vm=require('vm');
const SRC=fs.readFileSync(path.join(__dirname,'../serveur/Code.gs'),'utf8');
const R=[], ok=(n,c,d)=>R.push([n,!!c,d===undefined?'':typeof d==='string'?d:JSON.stringify(d)]);
const MAIN='1W3S_g5SjFo9Dx2rpVgx35mD_fWq1bC3NEG6DF3lbdJA', FIN='17G3aItGtQZUI3s5P42q57iJDDrWhwwKlxy2b-tf8Wtc';
const TH=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by'];
const tache=(id,titre,due,o={})=>[id,titre,'',o.imp||3,due,'2026-12-01',o.fait||'',o.notes||'',o.proj===undefined?'Perso':o.proj,'','',o.rep||0,o.bloc||''];

function monde(o={}){
  const M={maintenant:o.le||'2026-12-24T07:31',props:Object.assign({TELEGRAM_JETON:'123:SECRETBOT',TELEGRAM_CHAT:'42'},o.props),envois:[],appels:[],maj:[],fichiers:{},decl:[],casse:{}};
  const L={}; M.classeurs=L;
  L[MAIN]=Object.assign({tasks:[TH],habits:[['id','title','frequency','reward_eur','category','active']],habits_log:[['id','habit_id','date']]},o.onglets);
  L[FIN]={'2026':[['Date','Montant'],['01/01/2026','1']]};
  const feuille=(id,n)=>{ const t=()=>L[id][n]; return {getName:()=>n,getLastRow:()=>{ let k=t().length; while(k&&!t()[k-1].some(x=>x!==''))k--; return k; },
    getDataRange:()=>({getDisplayValues:()=>{ const w=Math.max(1,...t().map(l=>l.length)); return t().map(l=>Array.from({length:w},(_,i)=>l[i]==null?'':String(l[i]))); }}),
    deleteRow:k=>t().splice(k-1,1),
    getRange:(l,c,h,w)=>{ const g={setNumberFormat:()=>g,setValues:v=>{ if(v.length!==h||v.some(x=>x.length!==w))throw new Error('dimensions'); v.forEach((lg,i)=>{ while(t().length<l+i)t().push([]); lg.forEach((x,j)=>{ t()[l-1+i][c-1+j]=x; }); }); return g; }}; return g; }}; };
  const ouvrir=id=>{ if(!L[id])throw new Error('classeur absent'); return {getSheetByName:n=>L[id][n]?feuille(id,n):null,insertSheet:n=>{ L[id][n]=[]; return feuille(id,n); },getSheets:()=>Object.keys(L[id]).map(n=>feuille(id,n))}; };
  const iter=l=>{ let i=0; return {hasNext:()=>i<l.length,next:()=>l[i++]}; };
  const fichier=nom=>({getName:()=>nom,getId:()=>M.fichiers[nom],setTrashed:()=>{ delete M.fichiers[nom]; }});
  const dossier={getFilesByName:n=>iter(M.fichiers[n]?[fichier(n)]:[]),getFiles:()=>iter(Object.keys(M.fichiers).map(fichier))}; let cree=!!o.dossier, uuid=0;
  const rep=(c,j)=>({getResponseCode:()=>c,getContentText:()=>JSON.stringify(j)});
  // Horloge de Paris simulée : on donne l'heure locale, les fonctions du serveur ne lisent qu'elle.
  class D extends Date{ constructor(...a){ if(a.length)super(...a); else super(M.maintenant+':00Z'); } static now(){ return new Date(M.maintenant+':00Z').getTime()+(M.derive=(M.derive||0)+1); } }
  const ctx={console:{log(){},error(){}},Date:D,JSON,Math,Object,Array,String,Number,RegExp,Error,parseInt,parseFloat,isNaN,Set,
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>k in M.props?M.props[k]:null,setProperty:(k,v)=>{ if(String(v).length>9216)throw new Error('propriété trop longue'); M.props[k]=v; },deleteProperty:k=>{ delete M.props[k]; }})},
    Utilities:{formatDate:(d,tz,f)=>{ const s=d.toISOString(); return f==='HH:mm'?s.slice(11,16):s.slice(0,10); },getUuid:()=>'uuid-'+(++uuid),newBlob:t=>({getBytes:()=>Buffer.from(String(t))})},
    SpreadsheetApp:{openById:ouvrir},
    DriveApp:{getFoldersByName:()=>iter(cree?[dossier]:[]),createFolder:()=>{ cree=true; return dossier; },getFileById:id=>({makeCopy:nom=>{ if(M.casse.copie)throw new Error('quota Drive dépassé, jeton 123:SECRETBOT'); const n='copie '+nom; L[n]=JSON.parse(JSON.stringify(L[id])); if(M.casse.partielle)Object.values(L[n])[0].pop(); M.fichiers[nom]=n; return fichier(nom); }})},
    LockService:{getScriptLock:()=>({tryLock:()=>!M.casse.verrou,waitLock(){},releaseLock(){}})},
    ScriptApp:{getProjectTriggers:()=>M.decl.map(f=>({getHandlerFunction:()=>f})),deleteTrigger:()=>{ M.decl.pop(); },newTrigger:f=>({timeBased:()=>({everyMinutes:()=>({create:()=>M.decl.push(f)})})})},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({t,setMimeType(){ return this; }})},HtmlService:{createHtmlOutput:t=>({html:t})},
    UrlFetchApp:{fetch:(u,q)=>{ const c=JSON.parse(q.payload||'{}'); M.appels.push({u,c,h:q.headers});
      if(/api\.anthropic\.com/.test(u))return rep(M.casse.claude||200,{claude_code_session_id:'s'});
      const m=u.split('/').pop(); if(M.casse[m])return rep(400,{ok:false,description:M.casse[m]+' bot123:SECRETBOT'});
      if(m==='getUpdates')return rep(200,{ok:true,result:M.maj.splice(0).filter(x=>x.update_id>=c.offset)});
      if(m==='getMe')return rep(200,{ok:true,result:{username:'mon_bot'}});
      if(m==='getWebhookInfo')return rep(200,{ok:true,result:M.crochet||{}});
      if(m==='sendMessage')M.envois.push(c); return rep(200,{ok:true,result:{}}); }}};
  vm.createContext(ctx); vm.runInContext(SRC+'\n;globalThis.S={installer,battement,doPost,verifier,modeInstantane,sauvegarder,donnees,contexte,alertes,brief,cloture,lire,nettoyer,aGarder,jvPhrase,demander};',ctx);
  M.S=ctx.S; M.t=n=>L[MAIN][n]||[]; M.ops=()=>M.t('jarvis_ops').slice(1).map(l=>({id:l[0],type:l[3],d:JSON.parse(l[4]),etat:l[5]}));
  let u=100; M.dit=(t,chat)=>{ M.maj.push({update_id:++u,message:{chat:{id:chat||42},text:t}}); M.envois.length=0; M.S.battement(); return M.envois; };
  M.clic=(d,chat)=>{ M.maj.push({update_id:++u,callback_query:{id:'c',data:d,message:{chat:{id:chat||42}}}}); M.envois.length=0; M.appels.length=0; M.S.battement(); return (M.appels.find(a=>/answerCallbackQuery/.test(a.u))||{c:{}}).c.text; };
  // Les envois du jour déjà faits, pour ne lire que les réponses.
  if(!o.envois)M.props.envois=JSON.stringify({matin:'2026-12-24',midi:'2026-12-24',soir:'2026-12-24'});
  M.props.sauvegarde=M.props.sauvegarde||JSON.stringify({date:'2026-12-24',ok:true});
  return M; }
const tout=M=>JSON.stringify(M.envois)+JSON.stringify(M.appels);

// 1. Installation et liaison
{ const M=monde({props:{TELEGRAM_CHAT:undefined}}); delete M.props.TELEGRAM_CHAT; M.props.CODE&&delete M.props.CODE;
  const t=M.S.installer(), code=(/\/start (\d{6})/.exec(t)||[])[1];
  ok('installer crée les quatre onglets',['jarvis_config','jarvis_etat','jarvis_ops','jarvis_demandes'].every(n=>M.t(n).length));
  ok('installer pose un seul déclencheur, même relancé',(M.S.installer(),M.decl.length===1),M.decl);
  const code2=M.props.CODE;
  ok('un inconnu sans code n\'obtient rien',M.dit('bonjour',99).length===0&&!M.props.TELEGRAM_CHAT);
  M.dit('/start 000000',99); ok('un mauvais code ne relie pas',!M.props.TELEGRAM_CHAT);
  M.dit('/start '+code2,42); ok('le bon code relie',M.props.TELEGRAM_CHAT==='42'&&!M.props.CODE&&code);
  ok('une fois relié, personne d\'autre ne parle au bot',M.dit('/jour',99).length===0&&M.dit('/start '+code2,99).length===0);
}
{ const M=monde(); delete M.props.TELEGRAM_CHAT; M.props.CODE='123456'; for(let i=0;i<5;i++)M.dit('/start 11111'+i,99); M.dit('/start 123456',99);
  ok('cinq mauvais codes ferment la porte',!M.props.TELEGRAM_CHAT); }

// 2. Capture par Telegram
{ const M=monde({onglets:{metric_defs:[['key','label','unit'],['poids','Poids','kg']]}});
  let e=M.dit('payer la cantine demain 18h !!'); let o=M.ops();
  ok('une phrase devient une tâche en attente',o.length===1&&o[0].type==='tache'&&o[0].d.titre==='Payer la cantine'&&o[0].d.due==='2026-12-25'&&o[0].d.quand==='18:00'&&o[0].d.imp===4&&o[0].d.proj==='Perso',o);
  ok('la réponse confirme la date et l\'heure',/demain/.test(e[0].text)&&/18h/.test(e[0].text),e);
  ok('l\'onglet des tâches n\'est pas touché',M.t('tasks').length===1);
  ok('Annuler retire l\'opération',M.clic('x:'+o[0].id)==='Annulé'&&M.ops()[0].etat==='annule');
  M.dit('note : idée de cadeau'); M.dit('poids 82,4'); o=M.ops();
  ok('une note et une mesure',o[1].type==='note'&&o[1].d.texte==='idée de cadeau'&&o[2].type==='mesure'&&o[2].d.valeur===82.4,o);
  M.dit('acheter du pain\nappeler le garage lundi'); ok('deux lignes, deux tâches',M.ops().length===5&&new Set(M.ops().map(x=>x.id)).size===5);
  e=M.dit('<b>pirate</b> & co'); ok('le texte est échappé',/&lt;b&gt;/i.test(e[0].text),e);
  M.maj.push({update_id:1,message:{chat:{id:42},text:'vieux'}}); const n=M.ops().length; M.S.battement(); ok('un message déjà lu n\'est pas relu',M.ops().length===n);
}
{ const M=monde({onglets:{jarvis_config:[['cle','valeur','updated_at'],['toutes','false','']],tasks:[TH,tache('1','Payer la cantine','2026-12-24'),tache('2','Payer le loyer','2026-12-24'),tache('3','Réviser contrat DCB','2026-12-24',{proj:'DCB'})]}});
  M.dit('fait : cantine'); ok('« fait » coche la seule qui correspond',M.ops()[0].type==='fait'&&M.ops()[0].d.id==='1',M.ops());
  const e=M.dit('fait payer'); ok('la tâche cochée ne revient plus dans la recherche',M.ops().length===2&&M.ops()[1].d.id==='2',e);
  ok('cocher deux fois ne double rien',M.clic('f:1')==='Déjà faite'&&M.ops().length===2);
  ok('repousser au lendemain',/demain/.test((M.t('tasks').push(tache('4','Vélo','2026-12-24')),M.clic('r:4:1')))&&M.ops()[2].d.due==='2026-12-25');
  ok('accès restreint : une tâche pro ne se coche pas d\'ici',M.clic('f:3')==='Tâche introuvable'&&!/Réviser/.test(JSON.stringify(M.dit('fait contrat'))));
  M.t('jarvis_config').pop(); M.props.cfgLu='0'; M.dit('fait contrat'); ok('au départ, elle se coche comme une autre',M.ops().some(o=>o.type==='fait'&&o.d.id==='3'),M.ops());
}

// 3. Ce qui sort des tâches : toutes au départ, ou les projets choisis. L'onglet ADP, jamais.
{ const IA={CLAUDE_URL:'https://api.anthropic.com/v1/claude_code/routines/x/fire',CLAUDE_JETON:'tok',URL:'https://script.google.com/macros/s/A/exec'}, monter=(...cfg)=>{ const M=monde({le:'2026-12-24T07:31',envois:true,props:IA,
    onglets:{tasks:[TH,tache('1','Audit DCB','2026-12-20',{proj:'DCB',imp:5}),tache('2','Rappeler le garage','2026-12-24',{proj:''}),tache('3','Acheter du pain','2026-12-24')],
      adp_projects:[['id','name'],['1','SECRETPRO projet']],adp_contacts:[['id','name'],['1','SECRETPRO contact']],adp_milestones:[['id','title'],['1','SECRETPRO jalon']],adp_budget:[['id','nature'],['1','SECRETPRO budget']],notes:[['id','title','content'],['1','SECRETPRO note','SECRETPRO']],
      jarvis_config:[['cle','valeur','updated_at'],...cfg]}}); M.t('tasks')[1][TH.indexOf('notes')]='SECRETPRO note de tâche'; M.S.battement(); M.dit('/taches'); M.dit('que dois-je faire en premier ?'); return M; }, q=M=>JSON.parse(M.appels.filter(a=>/anthropic/.test(a.u)).map(a=>a.c.text).filter(t=>/en premier/.test(t)).pop()).donnees;
  let M=monter(); ok('au départ, l\'assistant voit toutes les tâches',q(M).taches.map(t=>t.titre).sort().join()==='Acheter du pain,Audit DCB,Rappeler le garage',q(M).taches); ok('...avec leur projet',q(M).taches.some(t=>t.projet==='DCB'));
  ok('...mais ni l\'onglet ADP, ni les notes, ni celles des tâches',!/SECRETPRO/.test(tout(M)),(/.{60}SECRETPRO.{40}/.exec(tout(M))||[''])[0]);
  M=monter(['toutes','false','']); ok('restreint : seulement les projets choisis',q(M).taches.map(t=>t.titre).join()==='Acheter du pain'&&!/Audit DCB|Rappeler le garage/.test(tout(M)),q(M).taches); }
{ const M=monde({le:'2026-12-24T07:31',envois:true,props:{CLAUDE_URL:'https://api.anthropic.com/v1/claude_code/routines/x/fire',CLAUDE_JETON:'tok',URL:'https://script.google.com/macros/s/A/exec'},
  onglets:{tasks:[TH,tache('1','SECRETPRO audit','2026-12-20',{proj:'DCB',imp:5,rep:9}),tache('2','SECRETPRO sans projet','2026-12-24',{proj:''}),tache('3','Acheter du pain','2026-12-24'),tache('9','SECRETPRO fini','2026-12-20',{proj:'GLD',fait:'2026-12-23'})],
    adp_projects:[['id','name'],['1','SECRETPRO projet']],adp_contacts:[['id','name'],['1','SECRETPRO contact']],
    jarvis_config:[['cle','valeur','updated_at'],['toutes','false',''],['preparer','{"revue":true,"lecon":true,"bilan":true}','']]}});
  M.S.battement(); M.dit('/jour'); M.dit('/taches'); M.dit('/soir'); M.dit('que dois-je faire en premier ?');
  ok('le brief part à l\'heure',JSON.parse(M.props.envois).matin==='2026-12-24');
  ok('l\'assistant est appelé',M.appels.some(a=>/anthropic/.test(a.u)));
  ok('accès restreint : AUCUN mot des projets pro vers Telegram ni vers Claude',!/SECRETPRO/.test(tout(M)),(/.{60}SECRETPRO.{40}/.exec(tout(M))||[''])[0]);
  ok('la tâche perso, elle, y est',/Acheter du pain/.test(tout(M)));
}

// 4. Les trois envois, sans doublon
{ const M=monde({envois:true,le:'2026-12-24T07:31',onglets:{tasks:[TH,tache('1','Impôts','2026-12-20',{imp:5}),tache('2','Vélo','2026-12-24'),tache('3','Lire','2026-12-24',{imp:1}),tache('4','Pain','2026-12-24'),tache('5','Pneus','2026-12-24')],
    papiers:[['id','titre','type','echeance','preavis','statut'],['p1','Passeport','','2027-01-10','60','actif']],
    proches:[['id','nom','lien','anniversaire','cadence','dernier','statut'],['a','Mamie','','1950-12-26','30','2026-10-01','actif']]}});
  M.S.battement(); const b=M.envois[0].text;
  ok('le brief nomme trois priorités, la plus lourde d\'abord',/1\. Impôts/.test(b)&&/3\. /.test(b)&&!/4\. /.test(b),b);
  ok('il signale le passeport et l\'anniversaire',/Passeport/.test(b)&&/Mamie : anniversaire dans 2 jours \(76 ans\)/.test(b),b);
  M.maintenant='2026-12-24T07:32'; M.envois.length=0; M.S.battement(); ok('il ne part qu\'une fois',M.envois.length===0);
  M.maintenant='2026-12-24T12:31'; M.S.battement(); ok('à midi, rien de neuf : silence',M.envois.length===0,M.envois);
  M.maintenant='2026-12-24T21:02'; M.S.battement(); ok('le soir, la clôture propose demain',/Clôture/.test(M.envois[0].text)&&/Demain, je propose/.test(M.envois[0].text)&&JSON.stringify(M.envois[0].reply_markup).includes('p:2026-12-25'),M.envois);
  M.clic('p:2026-12-25:2,3'); M.maintenant='2026-12-25T07:31'; M.props.sauvegarde=JSON.stringify({date:'2026-12-25',ok:true}); M.envois.length=0; M.S.battement();
  ok('le lendemain, les priorités gardées sont reprises',/Tes priorités/.test(M.envois[0].text)&&/1\. Vélo/.test(M.envois[0].text)&&/2\. Lire/.test(M.envois[0].text),M.envois[0].text);
  ok('une alerte déjà dite ne revient pas le lendemain',!/Passeport/.test(M.envois[0].text)); }
{ const M=monde({envois:true,le:'2026-12-24T07:31'}); M.casse.sendMessage='panne'; M.S.battement();
  ok('un envoi raté est retenté, puis abandonné',!JSON.parse(M.props.envois).matin&&(()=>{ for(let i=0;i<10;i++)M.S.battement(); return JSON.parse(M.props.envois).essais.n===6; })());
  ok('l\'erreur est notée sans le jeton',/panne/.test(JSON.stringify(M.t('jarvis_etat')))&&!/SECRETBOT/.test(JSON.stringify(M.t('jarvis_etat')))); }
{ const M=monde({envois:true,le:'2026-12-24T21:05',onglets:{jarvis_config:[['cle','valeur','updated_at'],['cloture','"2026-12-24"','']]}}); M.S.battement(); ok('journée close dans l\'appli : pas de message du soir',M.envois.length===0,M.envois); }
{ const M=monde({envois:true,le:'2026-12-24T11:45'}); M.S.battement(); ok('un matin manqué de plus de trois heures n\'est pas rattrapé',M.envois.length===0); }

// 5. La sauvegarde
{ const M=monde({le:'2026-12-25T03:00'}); ['2026-12-24','2026-12-12','2026-12-11','2026-11-02','2026-11-01','2025-11-01'].forEach(j=>{ M.fichiers['kanban '+j]='x'; }); M.fichiers['Photos de famille']='x'; M.fichiers['kanban 2026 notes']='x';
  M.S.battement(); const f=Object.keys(M.fichiers).sort();
  ok('les deux classeurs sont copiés',f.includes('kanban 2026-12-25')&&f.includes('finances 2026-12-25'),f);
  ok('quatorze jours et les premiers du mois restent',f.includes('kanban 2026-12-12')&&!f.includes('kanban 2026-12-11')&&!f.includes('kanban 2026-11-02')&&f.includes('kanban 2026-11-01')&&!f.includes('kanban 2025-11-01'),f);
  ok('les fichiers qui ne sont pas à nous ne bougent pas',f.includes('Photos de famille')&&f.includes('kanban 2026 notes'));
  ok('l\'appli peut lire le résultat',/"ok":true/.test(JSON.stringify(M.t('jarvis_etat')).replace(/\\/g,''))); }
{ const M=monde({le:'2026-12-25T03:00'}); M.casse.partielle=true; const r=M.S.sauvegarder(); ok('une copie incomplète est une erreur, pas une réussite',!r.ok&&/incomplète/.test(r.erreur),r); }
{ const M=monde({le:'2026-12-25T03:00'}); M.casse.copie=true; M.S.battement(); M.S.battement(); const r=JSON.parse(M.props.sauvegarde); ok('l\'échec est noté, sans secret',!r.ok&&/quota/.test(r.erreur)&&!/SECRETBOT/.test(r.erreur),r);
  M.casse.copie=false; M.maintenant='2026-12-25T04:00'; M.props.sauvegarde=JSON.stringify(Object.assign(r,{date:'2026-12-24'})); M.S.battement(); ok('et retenté l\'heure d\'après',JSON.parse(M.props.sauvegarde).ok); }

// 6. L'assistant
{ const M=monde({props:{CLAUDE_URL:'https://api.anthropic.com/v1/claude_code/routines/x/fire',CLAUDE_JETON:'tok',URL:'https://script.google.com/macros/s/A/exec',SECRET:'k'},
    onglets:{jarvis_config:[['cle','valeur','updated_at'],['toutes','false','']],tasks:[TH,tache('1','Vélo','2026-12-24'),tache('8','Audit','2026-12-24',{proj:'DCB'})]}});
  M.dit('que faire ce soir ?'); const a=M.appels.find(x=>/anthropic/.test(x.u)), q=JSON.parse(a.c.text);
  ok('la question part avec les données et une clé unique',q.demande==='que faire ce soir ?'&&q.cle&&q.donnees.taches.length===1&&a.h.Authorization==='Bearer tok',q);
  const poste=b=>JSON.parse(M.S.doPost({postData:{contents:JSON.stringify(b)},parameter:{}}).t);
  ok('une mauvaise clé est refusée',!poste({type:'reponse',id:q.id,cle:'faux',reponse:'x'}).ok);
  M.envois.length=0; const r=poste({type:'reponse',id:q.id,cle:q.cle,reponse:'Fais <le> vélo.',actions:[{type:'reporter',id:'1',due:'2026-12-26'},{type:'fait',id:'8'},{type:'effacer',id:'1'},{type:'constructor'},{type:'tache',titre:'Gonfler les pneus',due:'2026-12-25'}]});
  ok('seules les actions permises passent (ni pro, ni inconnues)',r.ok&&r.actions===2,r);
  ok('la réponse arrive sur Telegram avec les boutons',M.envois.length===2&&M.envois[0].text==='Fais <le> vélo.'&&/Valider/.test(JSON.stringify(M.envois[1])),M.envois);
  ok('rien n\'est fait avant validation',M.ops().length===0);
  ok('la même clé ne sert pas deux fois',!poste({type:'reponse',id:q.id,cle:q.cle,reponse:'encore'}).ok);
  M.clic('v:'+q.id); ok('valider crée les opérations',M.ops().map(o=>o.type).join()==='reporter,tache'&&M.ops()[1].d.proj==='Perso',M.ops());
  ok('valider deux fois n\'ajoute rien',M.clic('v:'+q.id)==='Déjà traité'&&M.ops().length===2);
  { M.appels.length=0; M.envois.length=0; const id=M.S.demander('revue','Prépare la revue','auto')&&JSON.parse(M.appels.find(x=>/anthropic/.test(x.u)).c.text);
    ok('la consigne suit le type de demande',/brouillon de sa revue/.test(id.consigne)&&/Commence par la réponse/.test(q.consigne),id);
    ok('une réponse vide ou trop longue est refusée, et la clé reste bonne',!poste({type:'reponse',id:id.id,cle:id.cle,reponse:' '}).ok&&!poste({type:'reponse',id:id.id,cle:id.cle,reponse:'x'.repeat(45001)}).ok);
    ok('un contenu structuré est gardé tel quel, Telegram n\'en reçoit que le résumé',poste({type:'reponse',id:id.id,cle:id.cle,contenu:{a:'é'},resume:'Trois lignes'}).ok&&M.t('jarvis_demandes').find(l=>l[0]===id.id)[6]==='{"a":"é"}'&&M.envois[0].text==='Trois lignes',M.envois); }
  M.t('jarvis_demandes').push(['d9','2026-12-24','app','question','depuis l\'appli ?','nouvelle','','','']); M.appels.length=0; M.envois.length=0;
  M.S.doPost({postData:{contents:JSON.stringify({type:'sonnette',k:'faux'})}}); ok('la sonnette demande le secret',!M.appels.some(x=>/anthropic/.test(x.u)));
  M.S.doPost({postData:{contents:JSON.stringify({type:'sonnette',k:'k'})}}); ok('la sonnette fait partir la demande de l\'appli',M.appels.some(x=>/anthropic/.test(x.u))&&M.envois.length===0);
  M.maintenant='2026-12-24T08:05'; M.S.battement(); ok('sans réponse après 30 minutes, la demande est close',M.t('jarvis_demandes').find(l=>l[0]==='d9')[5]==='echec');
  M.props.demandes=JSON.stringify({jour:'2026-12-24',n:15}); M.appels.length=0; M.dit('encore une ?'); ok('la limite du jour protège l\'abonnement',!M.appels.some(x=>/anthropic/.test(x.u))&&/Limite/.test(M.envois[0].text)); }
{ const M=monde({le:'2026-12-25T05:00',envois:true,props:{CLAUDE_URL:'https://api.anthropic.com/f',CLAUDE_JETON:'t',URL:'u'},onglets:{tasks:[TH,tache('8','Audit','2026-12-24',{proj:'Perso'})],
    jp_plan:[['id','ordre','debut','fin','titre','resume'],['ph1','1','2026-12-01','2027-03-01','Phase 1 — Finir N5','Bases']],jp_erreurs:[['id','date','langue','point','question','faux','juste','pourquoi','source','palier','prochaine','statut'],['1','2026-12-20','ja','は et が','q','は','が','','leçon','0','2026-12-21','ouverte'],['2','2026-12-20','ja','vieux','q','a','b','','leçon','5','','acquise']]}});
  M.S.battement(); const q=JSON.parse(M.appels.find(x=>/anthropic/.test(x.u)).c.text), J=q.donnees.japonais||{};
  ok('la leçon se demande au petit matin, avec le programme et les erreurs ouvertes',q.type==='jp_lecon'&&J.examen==='2028-07-02'&&/N5/.test(J.phase.titre)&&J.erreurs.length===1&&/professeur/.test(q.consigne),J);
  ok('...et rien d\'autre que le japonais',!q.donnees.taches&&!/Audit/.test(JSON.stringify(q)),Object.keys(q.donnees)); M.envois.length=0;
  const r=JSON.parse(M.S.doPost({postData:{contents:JSON.stringify({type:'reponse',id:q.id,cle:q.cle,contenu:{titre:'は et が'},resume:'x'})},parameter:{}}).t); ok('elle arrive sans réveiller personne',r.ok&&M.envois.length===0,M.envois);
  M.maintenant='2026-12-25T07:31'; M.S.battement(); ok('...et s\'annonce dans le brief',M.envois.some(e=>/Leçon prête : は et が/.test(e.text)),M.envois); }
{ const M=monde({le:'2026-12-27T17:05',props:{CLAUDE_URL:'https://api.anthropic.com/f',CLAUDE_JETON:'t',URL:'u'},onglets:{jarvis_config:[['cle','valeur','updated_at'],['preparer','{"revue":true,"lecon":false,"bilan":false}','']]}});
  M.S.battement(); M.S.battement(); M.maintenant='2026-12-27T17:10'; M.S.battement(); ok('la revue du dimanche se prépare une seule fois',M.appels.filter(x=>/anthropic/.test(x.u)).length===1); }

// 7. Mode instantané
{ const M=monde({props:{URL:'https://script.google.com/macros/s/A/exec',SECRET:'k'}}); M.S.modeInstantane(); const poste=(b,k)=>M.S.doPost({postData:{contents:JSON.stringify(b)},parameter:{k}});
  const u={update_id:500,message:{chat:{id:42},text:'acheter du lait'}};
  poste(u,'faux'); ok('un appel sans le secret est ignoré',M.ops().length===0);
  const r=poste(u,'k'); ok('le message est traité et la réponse est en HTML',M.ops().length===1&&r.html==='ok'); poste(u,'k'); ok('un renvoi de Telegram ne double pas',M.ops().length===1);
  M.crochet={last_error_message:'302 Moved Temporarily',pending_update_count:4}; const t=M.S.verifier(); ok('si Telegram proteste, retour à la relève',!M.props.mode&&/retour à la relève/.test(t),t); }

// 8. Divers
{ const M=monde({onglets:{jarvis_ops:[['id','date','source','type','donnees','etat','updated_at'],['1','2026-10-01','','note','{}','fait',''],['2','2026-10-01','','note','{}','',''],['3','2026-12-20','','note','{}','fait','']]}});
  M.S.nettoyer('2026-12-24'); ok('le ménage garde ce qui attend et ce qui est récent',M.ops().map(o=>o.id).join()==='2,3',M.ops());
  M.casse.verrou=true; M.appels.length=0; M.S.battement(); ok('deux battements ne se chevauchent pas',M.appels.length===0); }
ok('aucun secret dans le fichier publié',!/\d{8,}:[A-Za-z0-9_-]{30,}|sk-ant-/.test(SRC));
// ── Le coach (données fictives) ──
{ const PL=['date','type','duration_min','title','content','bonus'], LG=['date','status','exercises','feeling','weight_kg','comment','bonus_done'], RP=['id','date','moment','texte','kcal','prot','statut','updated_at'], C=['cle','valeur','updated_at'];
  const prof=JSON.stringify({sexe:'h',naissance:1990,taille:180,cible:78,jours:[1,3,5],minutes:30,lieu:'machines',maison:['corps','kettlebell'],kb:'8, 12',exclus:'thon',eviter:'',gouts:''});
  const ex=l=>JSON.stringify(l.map(([e,w,s])=>({ex:e,weight:String(w||''),status:s||'done'}))), defs=[['key','label','unit','color','target','direction','cadence','icon','active'],['poids','Poids','kg','','','','','','TRUE'],['sommeil','Sommeil','h','','','','','','TRUE'],['pas','Pas','pas','','','','','','TRUE']];
  const mes=[['id','date','key','value','note','updated_at'],['a','2026-12-01','poids','91'],['b','2026-12-10','poids','90,4'],['c','2026-12-20','poids','90']]; for(let i=1;i<9;i++)mes.push(['p'+i,'2026-12-'+(10+i),'pas','4700']);
  const base=(o={})=>monde(Object.assign({le:'2026-12-25T07:31',props:{},onglets:Object.assign({jarvis_config:[C,['coach',prof,'']],sport_plan:[PL,['2026-12-23','Muscu','30','Séance A — jambes, pecs, dos','- Presse horizontale **3×10** @100kg','']],
    sport_log:[LG,['2026-12-16','done',ex([['Presse horizontale 3×10',100]]),'4'],['2026-12-18','done',ex([['Tirage vertical machine 3×10',45]]),'4'],['2026-12-21','done',ex([['Presse horizontale 3×10',100]]),'4'],['2026-12-23','done',ex([['Presse horizontale 3×10',100]]),'4','','genou un peu raide']],metric_defs:defs,metrics:mes,
    tasks:[TH,tache('8','Audit fournisseur','2026-12-24',{proj:'Client X'})],sport_program:[['date','description'],['2026-06-01','Ancien cap'],['2026-11-01','Cap actuel : trois séances courtes']]},o.onglets)},o.monde));
  const jour=M=>{ M.props.envois=JSON.stringify({matin:'2026-12-25',midi:'2026-12-25',soir:'2026-12-25'}); M.props.sauvegarde=JSON.stringify({date:'2026-12-25',ok:true}); return M; };
  let M=jour(base()); let e=M.dit('/seance')[0];
  ok('/seance propose la séance suivante, chargée sur ce qui a été tenu',/Séance B/.test(e.text)&&/Tirage vertical machine <b>3×10<\/b> à 47,5 kg/.test(e.text)&&/Duo 1/.test(e.text),e.text);
  ok('...avec faite, en partie, sautée, 15 min et à la maison',e.reply_markup.inline_keyboard.flat().map(b=>b.callback_data).join()==='s:done:2026-12-25,s:partial:2026-12-25,s:skipped:2026-12-25,a:15,a:maison');
  M.clic('a:15'); let o=M.ops().filter(x=>x.type==='seances')[0]; ok('« 15 min » raccourcit et enregistre la séance',o&&o.d.seances[0].duration<=15&&o.d.seances[0].content.split('\n').filter(l=>l[0]==='-').length===3,o);
  M.clic('s:done:2026-12-25'); ok('« Faite » note la séance',M.ops().some(x=>x.type==='seance'&&x.d.statut==='done'&&x.d.date==='2026-12-25')); ok('...et /seance s\'en souvient',/Déjà notée : faite/.test(M.dit('/seance')[0].text));
  M=jour(base()); M.clic('a:maison'); o=M.ops()[0]; ok('« À la maison » n\'emploie que le matériel de la maison',o.d.seances[0].type==='Mixte'&&!/machine|horizontale/.test(o.d.seances[0].content),o.d.seances[0].content);
  M=jour(base()); e=M.dit('mangé 3 œufs et 200 g de riz')[0]; o=M.ops()[0];
  ok('un repas en une phrase est estimé et noté',o.type==='repas'&&o.d.kcal===510&&o.d.prot===27&&o.d.moment==='matin'&&o.d.date==='2026-12-25',o); ok('...avec le total du jour et la cible',/27 g sur 125/.test(e.text)&&/510 kcal sur \d+/.test(e.text),e.text);
  ok('...qui s\'annule',M.clic('x:'+o.id)==='Annulé'&&/Rien de noté/.test(M.dit('/repas')[0].text));
  M.dit('midi : poulet, riz, yaourt'); e=M.dit('/repas')[0]; ok('/repas dit où on en est et comment finir, sans l\'aliment exclu',/Midi : poulet, riz, yaourt/.test(e.text)&&/Il manque \d+ g/.test(e.text)&&!/thon/.test(e.text),e.text);
  ok('sans l\'assistant, un plat inconnu le dit',/Je ne connais pas/.test(M.dit('mangé blanquette')[0].text));
  // Avec l'assistant
  const IA={CLAUDE_URL:'https://api.anthropic.com/f',CLAUDE_JETON:'t',URL:'https://script.google.com/macros/s/A/exec'}, dem=M=>JSON.parse(M.appels.filter(x=>/anthropic/.test(x.u)).pop().c.text), rend=(M,q,x)=>JSON.parse(M.S.doPost({postData:{contents:JSON.stringify(Object.assign({type:'reponse',id:q.id,cle:q.cle},x))},parameter:{}}).t);
  M=jour(base({monde:{props:IA}})); M.dit('mangé blanquette de la cantine'); let q=dem(M); ok('un plat inconnu part chez l\'assistant',q.type==='coach_repas'&&JSON.parse(q.demande).texte==='blanquette de la cantine'&&/Estime/.test(q.consigne),q.type);
  M.envois.length=0; rend(M,q,{contenu:{kcal:620,prot:35,mot:'Portion de 300 g avec du riz.'}}); o=M.ops()[0]; ok('...et son estimation se note seule',o.type==='repas'&&o.d.kcal===620&&/35 g sur/.test(M.envois[0].text),M.envois);
  M=jour(base({monde:{props:IA}})); M.dit('Je fais quoi pour mes courbatures ?'); q=dem(M); const K=q.donnees.coach||{};
  ok('une question de sport va au coach',q.type==='coach_question'); ok('...avec le cap le plus récent, les besoins, ce qui est fait et une base',/Cap actuel/.test(K.ligne_directrice.texte)&&K.besoins.prot===125&&K.fait.length===4&&K.base.length===7&&K.profil.age===36,Object.keys(K));
  ok('...et rien d\'autre : ni tâche, ni projet, ni habitude',!q.donnees.taches&&!q.donnees.habitudes&&!/Audit|Client X/.test(JSON.stringify(q)),Object.keys(q.donnees));
  ok('une question ordinaire reste chez Jarvis',(M.dit('Par quoi je commence ?'),dem(M).type==='question'&&!dem(M).donnees.coach));
  M=base({monde:{le:'2026-12-27T18:05',props:IA},onglets:{jarvis_config:[C,['coach',prof,''],['preparer','{"revue":false,"lecon":false}','']]}}); M.props.envois=JSON.stringify({matin:'2026-12-27',midi:'2026-12-27',soir:'2026-12-27'}); M.S.battement(); M.maintenant='2026-12-27T18:10'; M.S.battement();
  const ds=M.appels.filter(x=>/anthropic/.test(x.u)); ok('la semaine se prépare le dimanche soir, une fois',ds.length===1&&dem(M).type==='coach_semaine',ds.length); q=dem(M); ok('...à partir du lundi',q.donnees.coach.base[0].date==='2026-12-28',q.donnees.coach.base[0]);
  ok('un contenu inutilisable est refusé, avec la raison',/contenu/.test(rend(M,q,{contenu:{seances:[{date:'demain'}]}}).erreur||''));
  M.envois.length=0; const r=rend(M,q,{resume:'Trois séances.',contenu:{mot:'Trois séances courtes.',seances:[{date:'2026-12-28',type:'Muscu',minutes:30,titre:'Séance C',contenu:'- Presse horizontale **3×10** @105kg',bonus:'Marche'},{date:'2020-01-01',type:'Muscu'},{date:'2026-12-29',type:'Repos',minutes:0,titre:'Repos',bonus:'Étirements'}]}});
  ok('la proposition attend une validation, sans la date passée',r.ok&&M.t('jarvis_demandes')[1][5]==='a_valider'&&M.t('jarvis_demandes')[1][6]==='Trois séances courtes.'&&/demain : Séance C \(30 min\)/.test(M.envois[1].text)&&!M.ops().length,M.envois.map(x=>x.text));
  M.clic('v:'+q.id); ok('« Valider » confie les séances à l\'appli',M.ops()[0].type==='seances'&&M.ops()[0].d.seances.length===2);
  M=jour(base({monde:{props:IA}})); M.S.demander('coach_menu','menu','app'); q=dem(M); ok('le menu reçoit les besoins et les sept jours, pas les séances passées',q.donnees.coach.jours_a_couvrir.length===7&&!q.donnees.coach.fait&&/125/.test(JSON.stringify(q.donnees.coach.besoins)));
  rend(M,q,{contenu:{mot:'ok',jours:[{date:'2026-12-28',repas:[{moment:'midi',texte:'Poulet riz',kcal:600,prot:40},{moment:'nuit',texte:'x'}]}],courses:['Riz 1 kg','Poulet 600 g']}}); const ac=JSON.parse(M.t('jarvis_demandes')[1][7]); ok('...et rend un menu et une liste de courses',ac.map(x=>x.type).join()==='menu,courses'&&ac[0].d.repas.length===1&&ac[1].d.articles.length===2,ac);
  // Les messages du jour
  M=base({monde:{envois:true}}); M.S.battement(); ok('le brief annonce la séance du coach, même sans programme écrit',/🏃 Séance B/.test(M.envois[0].text)&&/\/seance/.test(M.envois[0].text),M.envois[0].text);
  M=base({monde:{le:'2026-12-23T21:01',envois:true},onglets:{repas:[RP,['1','2026-12-23','midi','poulet','500','40','mange',''],['2','2026-12-23','soir','prévu','500','40','prevu','']],sport_log:[LG]}}); M.props.envois=JSON.stringify({matin:'2026-12-23',midi:'2026-12-23'}); M.S.battement(); e=M.envois[0]||{text:''};
  ok('la clôture compte l\'assiette et demande si la séance est faite',/40 g de protéines sur 125/.test(e.text)&&/faite \?/.test(e.text)&&JSON.stringify(e.reply_markup).includes('s:done:2026-12-23'),e.text);
  M=monde(); ok('sans profil de coach, rien ne change',!/🏃/.test(M.dit('/jour')[0].text)); }
// ── Le conseiller financier : rien ne sort sans un choix ──
{ const C=['cle','valeur','updated_at'], IA={CLAUDE_URL:'https://api.anthropic.com/f',CLAUDE_JETON:'t',URL:'https://script.google.com/macros/s/A/exec'}, dem=(M,t='Je peux dépenser 800 € en mars ?')=>M.appels.filter(x=>/anthropic/.test(x.u)).map(x=>JSON.parse(x.c.text)).filter(q=>q.demande===t).pop()||{donnees:{}};   // la leçon du jour part aussi : on ne regarde que la question
  const F=[C,['totaux','{"a_jour":"2026-12-24","argent":{"disponible":1200}}',''],['detail','{"lignes":[["2026-12-01","Marchand secret",-12,"Divers","Compte"]]}','']], m=(n,o=F)=>monde({le:'2026-12-24T10:00',props:IA,onglets:{jarvis_config:n?[C,['finances',JSON.stringify(n),'']]:[C],...(o?{fin_resume:o}:{})}}), Q='Je peux dépenser 800 € en mars ?';
  let M=m(''); M.dit(Q); let q=dem(M); ok('par défaut, une question d\'argent reste ordinaire et sans aucun montant',q.type==='question'&&!q.donnees.finances&&!/1200|Marchand/.test(JSON.stringify(q)),q.type);
  M=m('rien'); M.S.demander('fin_question',Q,'app'); q=dem(M); ok('« rien » l\'emporte, même si l\'appli demande le conseiller',q.type==='question'&&!/1200|Marchand/.test(JSON.stringify(q)),q.type);
  M=m('totaux'); M.dit(Q); q=dem(M); ok('« totaux » : le conseiller, sans une ligne, même s\'il en reste une dans l\'onglet',q.type==='fin_question'&&q.donnees.finances.niveau==='totaux'&&q.donnees.finances.argent.disponible===1200&&!/Marchand/.test(JSON.stringify(q)),q.donnees.finances);
  M=m('tout'); M.dit(Q); q=dem(M); ok('« tout » : avec le détail',q.donnees.finances.detail.lignes.length===1&&/Marchand/.test(JSON.stringify(q))); ok('...et ni habitude, ni proche, ni sport',!q.donnees.habitudes&&!q.donnees.proches&&!q.donnees.sport&&!q.donnees.coach,Object.keys(q.donnees)); ok('la consigne interdit de conseiller un titre',/ne conseille jamais un titre/.test(q.consigne));
  M=m('tout',null); M.dit(Q); q=dem(M); ok('rien d\'écrit encore : dit vide, sans planter',q.donnees.finances.vide===true,q.donnees.finances);
  M=m('tout'); M.dit(Q); M.classeurs[MAIN].jarvis_config[1][1]='"rien"'; M.dit(Q); q=dem(M); ok('couper l\'accès agit tout de suite, sans attendre les dix minutes de mémoire',!q.donnees.finances&&q.type==='question',q.type);
  M=m('tout'); M.dit('Je fais quoi pour mes courbatures ?'); ok('une question de sport n\'emporte pas les finances',!/1200|Marchand/.test(JSON.stringify(dem(M,'Je fais quoi pour mes courbatures ?')))&&dem(M,'Je fais quoi pour mes courbatures ?').type==='coach_question'); M.dit('Par quoi je commence ?'); ok('une question ordinaire non plus',dem(M,'Par quoi je commence ?').type==='question'&&!/1200|Marchand/.test(JSON.stringify(dem(M,'Par quoi je commence ?'))));
  ok('...ni la leçon, ni aucune autre demande',!M.appels.some(x=>/anthropic/.test(x.u)&&/1200|Marchand/.test(x.c.text))); }
{ const D='// ── Bloc commun', F='// ── Fin du bloc commun ──', bloc=s=>{ const a=s.indexOf(D), b=s.indexOf(F); return a<0||b<0?null:s.slice(a,b); }, app=bloc(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'));
  ok('le bloc commun est identique dans l\'appli et le serveur',app&&app===bloc(SRC),app?'différent':'absent de index.html'); }
R.forEach(([n,o,d])=>{ console.log((o?'✅ ':'❌ ')+n+(o?'':'  → '+d)); });
const ko=R.filter(r=>!r[1]).length; console.log(`\n${R.length-ko}/${R.length}`); process.exitCode=ko?1:0;
