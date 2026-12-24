// ── Le serveur (serveur/Code.gs) exécuté hors de Google ───────────────────
// Tout ce qu'Apps Script fournit est imité ici : classeurs, propriétés, Drive,
// réseau, horloge. Le fichier testé est celui qu'on colle, sans retouche.
const fs=require('fs'), path=require('path'), vm=require('vm');
const SRC=fs.readFileSync(path.join(__dirname,'../serveur/Code.gs'),'utf8');
const R=[], ok=(n,c,d)=>R.push([n,!!c,d===undefined?'':typeof d==='string'?d:JSON.stringify(d)]);
const MAIN='1W3S_g5SjFo9Dx2rpVgx35mD_fWq1bC3NEG6DF3lbdJA', FIN='17G3aItGtQZUI3s5P42q57iJDDrWhwwKlxy2b-tf8Wtc';
const TH=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by'];
const tache=(id,titre,due,o={})=>[id,titre,'',o.imp||3,due,'2026-12-01',o.fait||'',o.notes||'',o.proj===undefined?'Perso':o.proj,'','',o.rep||0,o.bloc||''];

const VERSION=/const SV_VERSION='(\d+)'/.exec(SRC)[1];
// Telegram refuse une balise mal fermée ou croisée : le faux aussi.
const balises=t=>{ const p=[]; for(const m of String(t).matchAll(/<(\/?)(\w+)[^>]*>/g)){ if(!m[1])p.push(m[2]); else if(p.pop()!==m[2])return false; } return !p.length; };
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
  const fichier=nom=>({getName:()=>nom,getId:()=>M.fichiers[nom],setTrashed:()=>{ delete M.fichiers[nom]; },setName:n=>{ M.fichiers[n]=M.fichiers[nom]; delete M.fichiers[nom]; nom=n; }});
  const dossier={getFilesByName:n=>iter(M.fichiers[n]?[fichier(n)]:[]),getFiles:()=>iter(Object.keys(M.fichiers).map(fichier))}; let cree=!!o.dossier, uuid=0;
  const rep=(c,j)=>({getResponseCode:()=>c,getContentText:()=>JSON.stringify(j)});
  // Horloge de Paris simulée : on donne l'heure locale, les fonctions du serveur ne lisent qu'elle.
  class D extends Date{ constructor(...a){ if(a.length)super(...a); else super(M.maintenant+':00Z'); } static now(){ return new Date(M.maintenant+':00Z').getTime()+(M.derive=(M.derive||0)+1); } }
  const ctx={console:{log(){},error(){}},Date:D,JSON,Math,Object,Array,String,Number,RegExp,Error,parseInt,parseFloat,isNaN,Set,
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>k in M.props?M.props[k]:null,setProperty:(k,v)=>{ if(Buffer.byteLength(String(v))>9216)throw new Error('propriété trop longue'); M.props[k]=v; },deleteProperty:k=>{ delete M.props[k]; }})},
    Utilities:{formatDate:(d,tz,f)=>{ const s=d.toISOString(); return f==='HH:mm'?s.slice(11,16):s.slice(0,10); },getUuid:()=>'uuid-'+(++uuid),newBlob:t=>({getBytes:()=>Buffer.from(String(t))})},
    SpreadsheetApp:{openById:id=>{ if(M.casse.classeur)throw new Error('Service Spreadsheets indisponible'); return ouvrir(id); }},
    DriveApp:{getFoldersByName:()=>iter(cree?[dossier]:[]),createFolder:()=>{ cree=true; return dossier; },getFileById:id=>({makeCopy:nom=>{ if(M.casse.copie)throw new Error('quota Drive dépassé, jeton 123:SECRETBOT'); const n='copie '+nom; L[n]=JSON.parse(JSON.stringify(L[id])); if(M.casse.partielle)Object.values(L[n])[0].pop(); M.fichiers[nom]=n; return fichier(nom); }})},
    LockService:{getScriptLock:()=>({tryLock:()=>!M.casse.verrou,waitLock(){},releaseLock(){}})},
    ScriptApp:{getProjectTriggers:()=>M.decl.slice(),deleteTrigger:t=>{ M.decl.splice(M.decl.indexOf(t),1); M.reveils=Math.min(M.reveils===undefined?9:M.reveils,M.decl.length); },newTrigger:f=>({timeBased:()=>({everyMinutes:n=>({create:()=>{ if(M.casse.reveil)throw new Error('trop de déclencheurs'); M.decl.push({n,getHandlerFunction:()=>f}); }})})})},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({t,setMimeType(){ return this; }})},HtmlService:{createHtmlOutput:t=>({html:t})},
    UrlFetchApp:{fetch:(u,q)=>{ q=q||{}; if(/\/exec$/.test(u)){ M.vuWeb=(M.vuWeb||0)+1; return {getResponseCode:()=>200,getContentText:()=>M.web===undefined?'ok '+VERSION:M.web}; }
      const c=JSON.parse(q.payload||'{}'); M.appels.push({u,c,h:q.headers});
      if(/api\.anthropic\.com/.test(u)&&M.casse.claude==='réseau')throw new Error('Address unavailable');
      if(/api\.anthropic\.com/.test(u))return rep(M.casse.claude||200,{claude_code_session_id:'s'});
      const m=u.split('/').pop(); if(M.casse[m])return rep(400,{ok:false,description:M.casse[m]+' bot123:SECRETBOT'});
      if(m==='getUpdates')return rep(200,{ok:true,result:M.maj.splice(0).filter(x=>x.update_id>=c.offset)});
      if(m==='getMe')return rep(200,{ok:true,result:{username:'mon_bot'}});
      if(m==='getWebhookInfo')return rep(200,{ok:true,result:M.crochet||{}});
      if(m==='sendMessage'&&c.parse_mode==='HTML'&&!balises(c.text))return rep(400,{ok:false,description:'Bad Request: can\'t parse entities'});
      if(m==='sendMessage')M.envois.push(c); return rep(200,{ok:true,result:{}}); }}};
  vm.createContext(ctx); vm.runInContext(SRC+'\n;globalThis.S={installer,battement,doPost,verifier,modeInstantane,sauvegarder,donnees,contexte,alertes,brief,cloture,lire,nettoyer,aGarder,jvPhrase,demander,mdHtml,heureDe,jvPaques,crConfie,crRole,crFin,jvPlat,jvFerie,jvReprise,versionWeb,appelle:()=>doGet().t};',ctx);
  M.S=ctx.S; M.t=n=>L[MAIN][n]||[]; M.ops=()=>M.t('jarvis_ops').slice(1).map(l=>({id:l[0],type:l[3],d:JSON.parse(l[4]),etat:l[5]}));
  let u=100; M.dit=(t,chat)=>{ M.maj.push({update_id:++u,message:{chat:{id:chat||42},text:t}}); M.envois.length=0; M.S.battement(); return M.envois; };
  M.clic=(d,chat)=>{ M.maj.push({update_id:++u,callback_query:{id:'c',data:d,message:{chat:{id:chat||42}}}}); M.envois.length=0; M.appels.length=0; M.S.battement(); return (M.appels.find(a=>/answerCallbackQuery/.test(a.u))||{c:{}}).c.text; };
  // Les envois du jour déjà faits, pour ne lire que les réponses.
  if(!o.envois)M.props.envois=JSON.stringify({matin:'2026-12-24',midi:'2026-12-24',soir:'2026-12-24'});
  if(!o.maj)M.props.maj=JSON.stringify({v:VERSION,web:VERSION,dit:'ok'});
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
  ok('la réponse arrive sur Telegram avec les boutons',M.envois.length===2&&M.envois[0].text==='Fais &lt;le&gt; vélo.'&&/Valider/.test(JSON.stringify(M.envois[1])),M.envois);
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
// 9. La version 5 : rien ne se perd, les rappels, la suite, le week-end, les réveils
{ const C=['cle','valeur','updated_at'], IA={CLAUDE_URL:'https://api.anthropic.com/f',CLAUDE_JETON:'t',URL:'https://script.google.com/macros/s/A/exec',SECRET:'k'}, seul=['preparer','{"revue":false,"lecon":false,"bilan":false,"coach":false}',''];
  const claude=M=>M.appels.filter(x=>/anthropic/.test(x.u)).map(x=>JSON.parse(x.c.text)), TQ=TH.concat('quand','ou'), dem=M=>M.t('jarvis_demandes').slice(1), le=(M,h)=>{ M.maintenant=h.length>5?h:M.maintenant.slice(0,11)+h; M.S.battement(); };
  const repond=(M,o)=>{ const q=claude(M).pop(); M.envois.length=0; return JSON.parse(M.S.doPost({postData:{contents:JSON.stringify(Object.assign({type:'reponse',id:q.id,cle:q.cle,reponse:'ok'},o))}}).t); };
  // Une panne de Google
  let M=monde({}); M.casse.classeur=true; M.maintenant='2026-12-24T23:40'; M.dit('payer la cantine demain'); ok('classeur en panne : le message est gardé, et tu le sais',M.envois.length===1&&/Je garde ton message/.test(M.envois[0].text),M.envois);
  M.envois.length=0; le(M,'23:41'); ok('...il réessaie sans te déranger',M.envois.length===0&&JSON.parse(M.props.aRefaire).length===1,M.props.aRefaire);
  M.casse.classeur=false; le(M,'2026-12-25T00:05'); ok('...puis le range, une seule fois, avec la date du jour où tu l\'as écrit',M.ops().length===1&&M.ops()[0].d.due==='2026-12-25'&&!M.props.aRefaire&&/cantine/i.test(M.envois[0].text),M.ops()); le(M,'00:10'); ok('...sans doublon ensuite',M.ops().length===1);
  M=monde({}); M.casse.classeur=true; M.dit('appeler le garage'); M.envois.length=0; for(const h of ['07:32','08:00','08:30','08:32','08:33'])le(M,h); ok('panne trop longue : le texte t\'est rendu',M.envois.length===1&&/Renvoie-le/.test(M.envois[0].text)&&/garage/.test(M.envois[0].text)&&!M.props.aRefaire,M.envois);
  M=monde({}); M.casse.sendMessage='panne'; M.dit('appeler le garage'); M.casse.sendMessage=null; le(M,'07:32'); ok('noté mais Telegram muet : la tâche ne se double pas',M.ops().length===1&&!M.props.aRefaire,M.ops());
  M=monde({}); M.casse.classeur=true; M.dit('/taches'); ok('une commande en panne se redemande, elle ne s\'entasse pas',/Réessaie/.test(M.envois[0].text)&&!M.props.aRefaire,M.envois);
  // Une question sur plusieurs lignes
  M=monde({props:IA,onglets:{jarvis_config:[C,seul]}}); M.dit('J\'ai de quoi partir.\nQuelle semaine est la plus calme ?'); ok('une question sur deux lignes part entière, sans créer de tâche',M.ops().length===0&&claude(M).length===1&&/partir\.\nQuelle/.test(claude(M)[0].demande),claude(M).map(q=>q.demande));
  M.dit('note : idée\nje commence par quoi ?'); ok('...et la note qui l\'accompagne reste une note',M.ops().length===1&&M.ops()[0].type==='note'&&!/idée/.test(claude(M).pop().demande));
  M=monde({}); M.dit('acheter du pain\nje commence par quoi ?'); ok('sans assistant, la tâche n\'est pas perdue',M.ops().length===1&&M.ops()[0].type==='tache');
  M.dit(Array.from({length:33},(_,i)=>'tâche numéro '+(i+1)).join('\n')); ok('au-delà de 30 lignes, il dit ce qui manque',M.ops().length===31&&M.envois.some(e=>/Il en manque 3, à partir de « tâche numéro 31/.test(e.text)),M.ops().length);
  // Ce que le bot a noté compte tout de suite
  M=monde({onglets:{habits:[['id','title','frequency','reward_eur','category','active'],['7','Lire','daily','','','TRUE'],['8','Marcher','daily','','','TRUE']],metric_defs:[['key','label','unit','color','target','direction','cadence','icon','active'],['poids','Poids','kg','','','','','','TRUE']],metrics:[['id','date','key','value','note','updated_at'],['1','2026-12-24','poids','83','','']]}});
  M.clic('h:7'); M.dit('/soir'); ok('une habitude cochée au bot compte dans la clôture',/1\/2 habitudes/.test(M.envois[0].text),M.envois[0].text); M.dit('/habitudes'); ok('...et n\'est plus proposée',JSON.stringify(M.envois[0].reply_markup).includes('h:8')&&!JSON.stringify(M.envois[0].reply_markup).includes('h:7'));
  M.dit('poids 82,4'); const pts=M.S.donnees().points; ok('une pesée dictée remplace celle du jour, sans attendre l\'appli',pts.length===1&&pts[0].value==='82.4',pts);
  // Les préparations
  M=monde({le:'2026-12-27T17:00',props:IA,onglets:{jarvis_config:[C,['preparer','{"revue":true,"lecon":false,"bilan":false,"coach":false}','']]}}); M.casse.claude=500; le(M,'17:00'); le(M,'17:05'); ok('Claude en panne : pas de harcèlement',claude(M).length===1);
  M.casse.claude='réseau'; le(M,'17:30'); ok('...un nouvel essai une demi-heure après, sur la même ligne',claude(M).length===2&&dem(M).length===1&&dem(M)[0][5]==='echec',dem(M)); M.casse.claude=null; le(M,'18:00'); le(M,'18:25'); ok('...et la revue part dès que Claude revient, une fois',claude(M).length===3&&dem(M).length===1&&dem(M)[0][5]==='partie'&&dem(M)[0][6]==='',dem(M));
  le(M,'18:35'); ok('acceptée mais jamais rendue : redemandée',claude(M).length===4&&dem(M)[0][5]==='partie',[claude(M).length,dem(M)]); M.envois.length=0; le(M,'19:10'); le(M,'19:45'); ok('...et au bout de quatre essais, il le dit',claude(M).length===4&&M.envois.length===1&&/quatre essais/.test(M.envois[0].text),M.envois);
  M=monde({le:'2026-12-27T17:00',props:IA,onglets:{jarvis_config:[C,['preparer','{"revue":true,"lecon":false,"bilan":false,"coach":false}','']]}}); M.casse.claude=500; ['17:00','17:30','18:00'].forEach(h=>le(M,h)); M.envois.length=0; ['18:30','19:00','19:30','20:00'].forEach(h=>le(M,h)); ok('après quatre essais il s\'arrête et le dit une fois',claude(M).length===4&&M.envois.filter(e=>/quatre essais/.test(e.text)).length===1,M.envois);
  M=monde({props:IA,onglets:{jarvis_config:[C,seul]}}); M.casse.claude='réseau'; M.dit('je commence par quoi ?'); ok('réseau coupé : la question se referme et te le dit',dem(M)[0][5]==='echec'&&/Repose ta question/.test(M.envois.pop().text)&&!M.props.attentes,dem(M));
  // Un envoi trop lourd
  const gros='あ'.repeat(700), err=Array.from({length:50},(_,i)=>[String(i),'2026-12-20','ja','point '+i,gros,gros,'juste','1','ouverte']);
  M=monde({props:IA,onglets:{jarvis_config:[C,seul],jp_erreurs:[['id','date','langue','point','question','faux','juste','palier','statut'],...err],jp_plan:[['id','titre','debut','fin','resume'],['1','Phase 1','2026-01-01','2027-01-01','x']]}}); M.S.demander('jp_lecon','Prépare la leçon du jour.','app');
  let q=claude(M)[0]; ok('carnet d\'erreurs bien rempli : la leçon part, avec les plus récentes',q&&Buffer.byteLength(JSON.stringify(q))<=60000&&q.donnees.japonais.erreurs.length>=4&&q.donnees.japonais.erreurs.pop().point==='point 49'&&q.donnees.japonais.phase.titre==='Phase 1',q&&q.donnees.japonais.erreurs.length);
  // La suite d'une conversation
  M=monde({props:IA,onglets:{jarvis_config:[C,seul]}}); M.dit('je commence par quoi ?'); ok('première question : aucun échange à rappeler',!claude(M)[0].donnees.echanges); repond(M,{reponse:'Par les **impôts**.'}); M.maintenant='2026-12-24T07:36'; M.dit('et demain ?'); q=claude(M).pop();
  ok('« et demain ? » part avec l\'échange d\'avant',q.donnees.echanges.length===1&&/commence par quoi/.test(q.donnees.echanges[0].demande)&&/impôts/.test(q.donnees.echanges[0].reponse)&&q.donnees.echanges[0].il_y_a_minutes===5&&/derniers échanges/.test(q.consigne),q.donnees.echanges);
  M.dit('Je fais quoi pour mes courbatures ?'); M.dit('et si j\'en fais deux ?'); ok('une relance garde le sujet : le sport reste au coach',claude(M).pop().type==='coach_question'); M.dit('et mes tâches ?'); ok('...sauf si elle en change',claude(M).pop().type==='question'); M.maintenant='2026-12-26T09:00'; M.dit('par quoi je commence ?'); ok('deux jours après, on repart de zéro',!claude(M).pop().donnees.echanges);
  M=monde({props:IA,onglets:{jarvis_config:[C,seul,['finances','"totaux"','']],fin_resume:[C,['totaux','{"argent":{"disponible":1200}}','']]}}); M.dit('Quel budget pour les vacances ?'); repond(M,{reponse:'Tu as 1200 € disponibles.'}); M.dit('par quoi je commence ?'); ok('accès aux finances ouvert : l\'échange d\'argent est rappelé',/1200/.test(JSON.stringify(claude(M).pop().donnees.echanges)));
  M.classeurs[MAIN].jarvis_config[2][1]='"rien"'; M.dit('et donc ?'); ok('accès coupé : l\'échange d\'argent ne repart plus',!/1200|budget/.test(JSON.stringify(claude(M).pop().donnees)),claude(M).pop().donnees.echanges);
  M.dit('Ok merci !'); ok('« Ok merci ! » n\'est pas une tâche',M.ops().length===0&&M.envois[0].text==='👍',M.ops()); M.dit('merci à Paul pour le livre'); ok('...mais « merci à Paul… » en reste une',M.ops().length===1);
  // Des réponses lisibles
  M=monde({props:IA,onglets:{jarvis_config:[C,seul]}}); M.dit('je commence par quoi ?'); repond(M,{reponse:'### Aujourd\'hui\n- **Impôts** : *en retard* & <vite>\n- 3 * 4 * 5, mon_fichier_test\n\n| Jour | Quoi |\n|---|---|\n| lundi | vélo |'});
  ok('le Markdown de Claude devient lisible',M.envois[0].text==='<b>Aujourd\'hui</b>\n• <b>Impôts</b> : <i>en retard</i> &amp; &lt;vite&gt;\n• 3 * 4 * 5, mon_fichier_test\n\nJour · Quoi\nlundi · vélo'&&M.envois[0].parse_mode==='HTML',M.envois[0].text);
  M.dit('je commence par quoi ?'); repond(M,{reponse:'**a *b** c*\n### Titre'}); ok('mise en forme bancale : le texte arrive quand même, nu',M.envois.length===1&&!M.envois[0].parse_mode&&/Titre/.test(M.envois[0].text)&&!/#|\*\*/.test(M.envois[0].text),M.envois);
  M.dit('je commence par quoi ?'); repond(M,{reponse:Array.from({length:400},(_,i)=>`- **ligne ${i}** de texte`).join('\n')}); ok('une longue réponse se découpe sans casser une balise',M.envois.length>1&&M.envois.every(e=>e.parse_mode==='HTML'&&balises(e.text)),M.envois.length);
  // Les rappels
  const TR=(...l)=>({tasks:[TQ,...l]}), tq=(id,t,due,quand,o)=>tache(id,t,due,o).concat([quand,'']);
  M=monde({le:'2026-12-24T17:50',onglets:TR(tq('1','Appeler le garage','2026-12-24','18:00'),tq('2','Trier','2026-12-24','après le café'),tq('3','Demain','2026-12-25','18:00'),tq('4','Fini','2026-12-24','18:00',{fait:'2026-12-24'}))}); le(M,'17:50'); le(M,'17:55'); ok('avant l\'heure, silence',M.envois.length===0,M.envois);
  le(M,'18:00'); ok('à l\'heure dite, un rappel et ses trois boutons',M.envois.length===1&&/⏰ <b>Appeler le garage<\/b>\n18h/.test(M.envois[0].text)&&M.envois[0].reply_markup.inline_keyboard[0].length===3,M.envois); le(M,'18:05'); le(M,'18:30'); ok('...une seule fois',M.envois.length===1);
  M.maintenant='2026-12-24T18:31'; ok('« Dans 1 h » le repousse',/19h31/.test(M.clic('d:1'))); M.envois.length=0; le(M,'19:25'); ok('...pas avant',M.envois.length===0); le(M,'19:30'); ok('...et le redit',M.envois.length===1); M.clic('f:1'); M.envois.length=0; le(M,'19:35'); ok('une fois faite, plus rien',M.envois.length===0);
  M=monde({le:'2026-12-24T18:00',onglets:TR(tq('1','Appeler','2026-12-24','18:00'))}); le(M,'18:00'); M.clic('d:1'); M.clic('r:1:1'); M.envois.length=0; le(M,'19:00'); ok('« Dans 1 h » puis « demain » : plus rien aujourd\'hui',M.envois.length===0&&M.ops().some(o=>o.type==='reporter'),M.envois);
  M=monde({le:'2026-12-24T17:00',onglets:Object.assign(TR(tq('1','Dentiste','2026-12-24','18:00')),{jarvis_config:[C,['rappel','60','']]})}); le(M,'17:00'); ok('réglé une heure avant : à 17 h',M.envois.length===1&&/18h/.test(M.envois[0].text)); M=monde({le:'2026-12-24T18:00',onglets:Object.assign(TR(tq('1','Dentiste','2026-12-24','18:00')),{jarvis_config:[C,['rappel','-1','']]})}); le(M,'18:00'); ok('« jamais » : aucun rappel',M.envois.length===0);
  M=monde({le:'2026-12-24T17:58',onglets:TR()}); M.dit('payer la cantine aujourd\'hui 18h'); M.envois.length=0; le(M,'18:00'); ok('une tâche dictée au bot se rappelle aussi',M.envois.length===1&&/cantine/.test(M.envois[0].text),M.envois); ok('heures lues : 18:00, 9h30, 18h',M.S.heureDe('18:00')===1080&&M.S.heureDe('9h30')===570&&M.S.heureDe('18h')===1080&&M.S.heureDe('25h')===null&&M.S.heureDe('soir')===null);
  // Les jours sans travail
  const WE=[tache('1','Relance fournisseur','2026-12-26',{proj:'GLD',imp:5}),tache('2','Audit','2026-12-24',{proj:'DCB',imp:5}),tache('3','Contrat','2026-12-28',{proj:'Airside',imp:5}),tache('4','Acheter le cadeau','2026-12-26',{imp:3})];
  M=monde({le:'2026-12-26T09:00',onglets:{tasks:[TH,...WE]}}); M.dit('/jour'); let x=M.envois[0].text; ok('samedi : des tâches perso, et le travail attend lundi',/1\. Acheter le cadeau/.test(x)&&!/Relance|Audit|Contrat/.test(x)&&/2 tâches du travail attendent lundi 28 décembre/.test(x),x); M.dit('/taches'); ok('...mais /taches montre tout',/Relance/.test(M.envois[0].text)&&/Audit/.test(M.envois[0].text));
  M.dit('/soir'); x=M.envois[0].text; ok('samedi soir, dimanche reste sans travail',!/Relance|Audit|Contrat/.test(x)&&/attendent lundi/.test(x),x); M=monde({le:'2026-12-27T21:00',onglets:{tasks:[TH,...WE]}}); M.dit('/soir'); x=M.envois[0].text; ok('dimanche soir, lundi se prépare avec le travail',/Demain, je propose/.test(x)&&/Contrat/.test(x.split('Demain')[1]),x);
  M=monde({le:'2026-12-26T09:00',onglets:{tasks:[TH,...WE],jarvis_config:[C,['priorites','{"date":"2026-12-26","ids":["1"]}','']]}}); M.dit('/jour'); ok('une tâche du travail choisie à la main reste',/1\. Relance fournisseur/.test(M.envois[0].text)&&/1 tâche du travail attend /.test(M.envois[0].text),M.envois[0].text); M=monde({le:'2026-12-26T09:00',onglets:{tasks:[TH,...WE],jarvis_config:[C,['repos','false','']]}}); M.dit('/jour'); ok('réglage coupé : le week-end redevient un jour comme un autre',/Audit/.test(M.envois[0].text));
  M=monde({le:'2026-12-26T09:00',props:IA,onglets:{tasks:[TH,...WE],jarvis_config:[C,seul]}}); M.dit('par quoi je commence ?'); q=claude(M).pop(); ok('Claude sait que c\'est un jour sans travail',q.donnees.repos.reprise==='2026-12-28'&&q.donnees.priorites.join()==='Acheter le cadeau'&&/jour sans travail/.test(q.consigne)&&q.donnees.taches.length===4,q.donnees.repos);
  const S=M.S; ok('jours fériés : Pâques et ce qui en dépend',S.jvPaques(2026)==='2026-04-05'&&S.jvPaques(2027)==='2027-03-28'&&S.jvPaques(2028)==='2028-04-16'&&['2026-04-06','2026-05-14','2026-05-25','2026-12-25','2027-01-01'].every(S.jvFerie)&&!S.jvFerie('2026-12-24')&&S.jvReprise('2026-12-24')==='2026-12-28',[2026,2027,2028].map(S.jvPaques));
  // Les réveils
  M=monde({}); M.S.installer(); ok('relève : un réveil par minute',M.decl.length===1&&M.decl[0].n===1&&M.props.pas==='1',M.decl); M.props.URL=IA.URL; M.props.SECRET='k'; M.S.modeInstantane(); ok('mode immédiat : toutes les cinq minutes, sans instant sans réveil',M.decl.length===1&&M.decl[0].n===5&&M.reveils>=1,[M.decl.length,M.reveils]);
  M=monde({props:Object.assign({mode:'instantane'},IA)}); M.decl.push({n:1,getHandlerFunction:()=>'battement'}); le(M,'07:31'); ok('déjà en mode immédiat : il ralentit seul, sans rien relancer',M.decl.length===1&&M.decl[0].n===5,M.decl); M.crochet={last_error_message:'x',pending_update_count:9}; M.S.verifier(); ok('retour à la relève : chaque minute de nouveau',M.decl.length===1&&M.decl[0].n===1);
  M=monde({props:{mode:'instantane'}}); M.casse.reveil=true; M.decl.push({n:1,getHandlerFunction:()=>'battement'}); le(M,'07:31'); le(M,'07:32'); ok('réveil refusé par Google : l\'ancien reste',M.decl.length===1&&M.decl[0].n===1&&M.t('jarvis_etat').some(l=>/déclencheurs/.test(l[1])));
  M=monde({le:'2026-12-27T17:02',props:Object.assign({mode:'instantane',pas:'5'},IA),onglets:Object.assign(TR(tq('1','Appeler','2026-12-27','18:00')),{jarvis_config:[C,['preparer','{"revue":true,"lecon":false,"bilan":false,"coach":false}','']]})}); le(M,'17:02'); ok('réveils décalés (17:02, 17:07…) : la revue se prépare quand même',claude(M).length===1); M.envois.length=0; for(const h of ['17:07','17:12','17:31','17:52','17:57','18:02'])le(M,h); ok('...et le rappel de 18 h tombe à 17:57, une fois',M.envois.filter(e=>/Appeler/.test(e.text)).length===1,M.envois); ok('...et l\'état est écrit toutes les trente minutes',M.t('jarvis_etat').some(l=>l[0]==='battement'));
  // La version, dite tout de suite
  const web=M=>JSON.parse(M.t('jarvis_etat').find(l=>l[0]==='battement')[1]); M=monde({le:'2026-12-24T14:31',maj:true,props:IA,onglets:{jarvis_config:[C,seul],jarvis_etat:[C,['battement','{"le":"2026-12-24 14:30","version":"2"}','']]}}); M.web='ok'; le(M,'14:31'); ok('code collé : la nouvelle version s\'affiche à la minute, avec celle de l\'application web',web(M).version===VERSION&&web(M).web==='0',web(M)); ok('...sans te presser',M.envois.length===0);
  le(M,'14:35'); le(M,'14:40'); le(M,'14:45'); ok('pas redéployé dix minutes après : il dit quoi faire, une fois',M.envois.length===1&&/Nouvelle version/.test(M.envois[0].text),M.envois); M.web=undefined; M.envois.length=0; le(M,'15:00'); le(M,'15:30'); ok('redéployé : il confirme, une fois',M.envois.length===1&&/Serveur à jour/.test(M.envois[0].text)&&web(M).web===VERSION,M.envois); const vu=M.vuWeb; le(M,'16:00'); ok('...et ne vérifie plus',M.vuWeb===vu); ok('l\'application web donne sa version',M.S.appelle()==='ok '+VERSION);
  // La sauvegarde du jour
  M=monde({}); M.S.sauvegarder(); const cop=()=>Object.keys(M.fichiers).sort().join(); ok('la copie porte son nom définitif',cop()==='finances 2026-12-24,kanban 2026-12-24',cop()); const ids=JSON.stringify(M.fichiers); M.casse.copie=true; M.dit('/sauvegarde'); ok('/sauvegarde en panne : la copie du matin est gardée, et il le dit',JSON.stringify(M.fichiers)===ids&&JSON.parse(M.props.sauvegarde).ok&&/toujours là/.test(M.envois[0].text),M.envois);
  M.casse.copie=false; M.casse.partielle=true; M.dit('/sauvegarde'); ok('copie incomplète : jetée, l\'ancienne reste',JSON.stringify(M.fichiers)===ids,cop()); M.casse.partielle=false; M.fichiers['kanban 2026-12-20 (en cours)']='x'; M.dit('/sauvegarde'); ok('réussie : elle remplace, et les restes d\'un essai coupé partent',cop()==='finances 2026-12-24,kanban 2026-12-24'&&/faite et relue/.test(M.envois[0].text),cop());
  // Des réglages trop longs pour la mémoire de Google
  M=monde({onglets:{jarvis_config:[C,['fiche',JSON.stringify('é'.repeat(5200)),'']]}}); M.dit('/jour'); ok('une fiche très longue ne bloque pas le serveur',M.envois.length===1&&!M.props.cfg,M.envois.length); }
// 10. Les carnets
{ const P=(t,o={})=>monde.S0.jvPhrase(t,Object.assign({auj:'2026-12-24',projets:['Perso'],mesures:[{key:'poids',label:'Poids',unit:'kg'}]},o)); monde.S0=monde({}).S;
  const est=(t,role,fin)=>{ const r=P(t); return r.type==='carnet'&&r.role===role&&r.fin===fin?'':`${t} → ${r.type} ${r.role||''} ${r.fin||''}`; }, faux=l=>l.filter(Boolean);
  let k=faux([est('j\'ai mal au genou depuis hier','coach','2027-01-21'),est('J’ai mal au dos depuis lundi','coach','2027-01-21'),est('mais je ne pourrai pas m\'entraîner mardi','coach','2026-12-29'),est('pas dispo mardi','tous','2026-12-29'),est('pas dispo le mardi','tous',''),est('retiens que je déteste le rameur','coach',''),
    est('retiens que je suis absent jusqu\'au 3 janvier','tous','2027-01-03'),est('je suis en congé la semaine prochaine','tous','2027-01-03'),est('mon loyer passe à 900 €','finances',''),est('je préfère les grosses tâches le matin','jarvis',''),est('retiens que mon passeport expire le 3 mars','jarvis',''),est('je suis malade','tous','2027-01-21'),est('je n\'ai plus d\'énergie pour courir','coach','2027-01-21')]); ok('une phrase sur soi va au bon carnet, pour le bon temps',!k.length,k);
  k=['payer la cantine demain 18h !!','je dois appeler Paul demain','j\'ai rendez-vous dentiste mardi 14h','j\'ai besoin de pain','rappelle-moi de payer le loyer','n\'oublie pas de sortir la poubelle','je vais au cinéma vendredi','je ne dois pas oublier le pain','mon contrat est à renvoyer','mal de dos : prendre rendez-vous','mal au genou : appeler le kiné','retenir une table pour vendredi','vacances : réserver le train','tâche : j\'ai mal au genou','appeler le kiné mardi','présenter mon projet','je n\'ai plus de lait'].filter(t=>P(t).type!=='tache'); ok('une vraie tâche reste une tâche',!k.length,k);
  k=[['note : mal au genou','note'],['j\'ai mangé 3 œufs','repas'],['j\'ai mal au genou, je fais quoi ?','question'],['fait : cantine','fait'],['poids 82,4','mesure']].filter(x=>P(x[0]).type!==x[1]); ok('note, repas, question, coche et mesure ne bougent pas',!k.length,k); ok('le titre perd son amorce, pas son accent',P('mais je suis fatigué').titre==='Je suis fatigué'&&P('retiens que j’aime courir').titre==='J’aime courir',P('mais je suis fatigué'));
  const C=['cle','valeur','updated_at'], CA=['id','date','role','texte','fin','source','statut','updated_at'], claude=M=>M.appels.filter(a=>/anthropic/.test(a.u)).map(a=>JSON.parse(a.c.text)), boutons=e=>(e.reply_markup?e.reply_markup.inline_keyboard:[]).flat().map(b=>b.callback_data.split(':')[0]).join('');
  const IA={CLAUDE_URL:'https://api.anthropic.com/x',CLAUDE_JETON:'J',URL:'https://script.google.com/x/exec',SECRET:'k'}, coach=['coach','{"objectif":"forme"}',''], fin=['finances','"tout"',''], resume=[C,['totaux','{"argent":{"disponible":1200}}','']];
  const monde2=(cfg,carnets)=>monde({props:IA,onglets:{jarvis_config:[C,...cfg],fin_resume:resume,jarvis_carnets:[CA,...(carnets||[])]}}), repond=(M,b)=>{ const q=claude(M).pop(); M.envois.length=0; return JSON.parse(M.S.doPost({postData:{contents:JSON.stringify(Object.assign({type:'reponse',id:q.id,cle:q.cle},b))},parameter:{}}).t); };
  let M=monde2([coach]), e=M.dit('j\'ai mal au genou depuis hier'), o=M.ops();
  ok('« mal au genou » : une ligne au carnet, pas de tâche',o.length===1&&o[0].type==='carnet'&&o[0].d.role==='coach'&&/Carnet du coach/.test(e[0].text)&&boutons(e[0])==='qtx',e[0]); ok('l\'onglet de l\'appli n\'est pas touché',M.t('jarvis_carnets').length===1);
  M.clic('q:'+o[0].id); let q=claude(M).pop(); ok('« l\'avis du coach » lui pose la phrase',q&&q.type==='coach_question'&&/genou/.test(q.demande)); ok('la ligne compte avant même que l\'appli s\'ouvre',q.donnees.carnet.length===1&&q.donnees.carnet[0].jusquau==='2027-01-21'&&/« carnet »/.test(q.consigne),q.donnees.carnet);
  let r=repond(M,{reponse:'Remplace la presse.',actions:[{type:'carnet',texte:'Genou droit douloureux à la presse',fin:'2027-01-15'},{type:'carnet',texte:'j\'ai mal au genou depuis hier'},{type:'fiche',texte:'Préfère <la salle> le matin'},{type:'carnet',texte:'Une troisième'}]}); o=M.ops().filter(x=>x.type==='carnet');
  ok('ce que le coach retient s\'écrit seul : deux lignes au plus, jamais en double',r.ok&&o.length===3&&o[1].d.role==='coach'&&o[1].d.fin==='2027-01-15'&&/salle/.test(o[2].d.texte)&&o[2].d.fin==='',o.map(x=>x.d)); ok('...et il te le dit, avec de quoi l\'effacer',M.envois.length===3&&boutons(M.envois[1])==='x'&&/&lt;la salle&gt;/.test(M.envois[2].text)&&!/Je propose/.test(tout(M)),M.envois);
  M.clic('x:'+o[1].id); M.clic('t:'+o[0].id); ok('« c\'est une tâche » : la ligne devient une tâche',M.ops().find(x=>x.id===o[0].id).etat==='annule'&&M.ops().slice(-1)[0].type==='tache'&&/genou/.test(M.ops().slice(-1)[0].d.titre)); const n=M.ops().length; ok('...une seule fois',/Déjà/.test(M.clic('t:'+o[0].id))&&M.ops().length===n); M.dit('/carnet'); ok('/carnet ne montre que ce qui tient',!/genou|Genou/.test(M.envois[0].text)&&/matin/.test(M.envois[0].text),M.envois[0].text);
  const L=[['a','2026-12-20','coach','Pas de rameur','','','actif',''],['b','2026-12-01','coach','Mal au dos','2026-12-23','','actif',''],['c','2026-12-20','finances','Prime ADP en mars','','','actif',''],['d','2026-12-20','tous','Absent en août','','','actif',''],['e','2026-12-20','jarvis','Grosses tâches le matin','','','actif',''],['f','2026-12-20','coach','Vieille ligne','','','supprime',''],['g','2026-12-20','inconnu','Rôle perdu','','','actif','']];
  const vu=(M,t)=>{ M.appels.length=0; M.dit(t); const x=claude(M).pop(); return x.type+' '+(x.donnees.carnet||[]).map(c=>c.texte).sort().join('|'); };
  M=monde2([coach,fin],L); let x=vu(M,'Je fais quoi pour mes courbatures ?'); ok('le coach lit le sien et le commun, sans le périmé ni l\'effacé',x==='coach_question Absent en août|Pas de rameur',x); x=vu(M,'Quel budget pour les vacances ?'); ok('le comptable lit le sien, sans le nom de l\'employeur',x==='fin_question Absent en août|Prime en mars',x); x=vu(M,'Par quoi je commence ?'); ok('Jarvis lit tous les carnets',x==='question Absent en août|Grosses tâches le matin|Pas de rameur|Prime en mars|Rôle perdu',x); q=claude(M).pop(); ok('...et sait qui tient chaque ligne',q.donnees.carnet.map(c=>c.de).sort().join()==='coach,commun,comptable,toi,toi'&&/celui qui relie tout/.test(q.consigne)&&!q.donnees.finances,q.donnees.carnet); vu(M,'Je fais quoi pour mes courbatures ?'); q=claude(M).pop(); ok('...les autres n\'ont pas ce rôle',!/celui qui relie tout/.test(q.consigne)&&!q.donnees.carnet.some(c=>c.de));
  M=monde2([coach,['finances','"rien"','']],L); x=vu(M,'Quel budget pour les vacances ?'); ok('finances fermées : leur carnet ne part pas, même vers Jarvis',/^question/.test(x)&&/Pas de rameur/.test(x)&&!/Prime/.test(tout(M)),x); e=M.dit('mon loyer passe à 900 €'); ok('...et il le dit au lieu de proposer un avis',/ouvres tes finances/.test(e[0].text)&&boutons(e[0])==='tx',e[0]); ok('...ce qui est noté là reste au carnet du comptable',M.ops().slice(-1)[0].d.role==='finances'); vu(M,'Par quoi je commence ?'); ok('...et n\'atteint pas Claude',!/900/.test(JSON.stringify(claude(M))));
  M=monde2([coach,fin],L); vu(M,'Quel budget pour les vacances ?'); repond(M,{reponse:'ok',actions:[{type:'carnet',texte:'Garde 500 € de côté pour août',tous:true}]}); ok('ce que le comptable retient reste chez lui, même « pour tous »',M.ops().slice(-1)[0].d.role==='finances'); vu(M,'Par quoi je commence ?'); repond(M,{reponse:'ok',actions:[{type:'carnet',texte:'Déménage en avril',tous:true,fin:''}]}); ok('Jarvis peut écrire au carnet commun',M.ops().slice(-1)[0].d.role==='tous'&&M.ops().slice(-1)[0].d.fin==='');
  M=monde2([coach,fin],L); vu(M,'Par quoi je commence ?'); repond(M,{reponse:'Pense à ta prime de mars.',actions:[{type:'carnet',texte:'Mieux vaut courir le matin',role:'coach'},{type:'carnet',texte:'Voyage limité à 500 €',role:'jarvis'}]}); o=M.ops().slice(-2); ok('Jarvis range chez le bon rôle, et l\'argent toujours chez le comptable',o[0].d.role==='coach'&&o[1].d.role==='finances',o.map(x=>x.d));
  vu(M,'et ensuite ?'); q=claude(M).pop(); ok('accès ouvert : la suite s\'en souvient',/prime de mars/.test(JSON.stringify(q.donnees.echanges))); repond(M,{reponse:'Puis le voyage à 500.'}); M.t('jarvis_config').find(l=>l[0]==='finances')[1]='"rien"'; vu(M,'et après ?'); q=claude(M).pop(); ok('accès refermé : plus rien de l\'argent, réponses passées comprises',!/prime|Prime|500/.test(JSON.stringify(q.donnees)),q.donnees.echanges);
  M=monde2([coach],L); M.t('jarvis_config').push(['japonais','{"cible":"N3","examen":"2028-07-02"}','']); M.classeurs[MAIN].jp_erreurs=[['id','date','langue','point','question','faux','juste','pourquoi','source','palier','prochaine','statut','updated_at'],['1','2026-12-20','ja','は et が','SECRETQ','a','b','c','','0','','ouverte',''],['2','2026-12-21','ja','は et が','x','a','b','c','','0','','ouverte',''],['3','2026-12-21','ja','て-forme','x','a','b','c','','3','','acquise','']]; vu(M,'Par quoi je commence ?'); q=claude(M).pop(); ok('Jarvis voit ce qui bloque en japonais, sans les exercices',q.donnees.professeur&&q.donnees.professeur.a_revoir.join()==='は et が'&&!/SECRETQ/.test(JSON.stringify(q)),q.donnees.professeur);
  M=monde({le:'2026-12-27T17:00',props:IA,onglets:{jarvis_config:[C,coach,['preparer','{"revue":true,"lecon":false,"bilan":false,"coach":false,"menu":false}','']],jarvis_carnets:[CA,...L]}}); M.S.battement(); q=claude(M).pop(); ok('la revue du dimanche lit aussi tous les carnets',q&&q.type==='revue'&&q.donnees.carnet.some(c=>c.de==='coach')&&!q.donnees.carnet.some(c=>c.de==='comptable'),q&&q.donnees.carnet);
  M=monde2([coach],L); M.dit('j\'ai mal au dos\nje fais quoi demain ?'); q=claude(M).pop(); ok('la phrase d\'avant se note et aiguille la question',q.type==='coach_question'&&/mal au dos/.test(q.demande)&&M.ops()[0].type==='carnet'&&q.donnees.carnet.some(c=>/mal au dos/.test(c.texte)),q.type);
  M=monde2([coach],L); M.dit('/carnet'); ok('/carnet : une ligne, un bouton',boutons(M.envois[0])==='ooooo'&&/Pas de rameur/.test(M.envois[0].text),M.envois[0]); ok('effacer depuis Telegram',M.clic('o:a')==='Effacé'&&M.ops()[0].type==='oubli'&&M.clic('o:a')==='Déjà effacé'); M.dit('oublie que je déteste le rameur'); ok('« oublie que… » montre les lignes, sans créer de tâche',/Quelle ligne/.test(M.envois[0].text)&&!/rameur/.test(M.envois[0].text)&&M.ops().length===1,M.envois[0].text);
  M=monde({le:'2026-12-27T18:00',props:IA,onglets:{jarvis_config:[C,coach,['preparer','{"revue":false,"lecon":false,"bilan":false,"coach":true,"menu":false}','']],jarvis_carnets:[CA,...L]}}); M.S.battement(); q=claude(M).pop(); ok('la préparation du dimanche relit le carnet',q&&q.type==='coach_semaine'&&q.donnees.carnet.some(c=>/rameur/.test(c.texte))&&/ce que tu viens de décider/.test(q.consigne),q&&q.donnees.carnet);
  r=repond(M,{contenu:{mot:'Une semaine douce.',seances:[{date:'2026-12-28',type:'Muscu',minutes:30,titre:'Haut du corps',contenu:'# Bloc\n- Tirage **3×10**'}]},actions:[{type:'carnet',texte:'Semaine du 28 sans presse, à reprendre le 11',fin:'2027-01-11'}]}); ok('...et il y note ce qu\'il a décidé, à côté des séances à valider',r.ok&&M.ops().length===1&&M.ops()[0].type==='carnet'&&M.t('jarvis_demandes').slice(-1)[0][5]==='a_valider',M.ops());
  M=monde2([coach],L); M.dit('Je fais quoi pour mes courbatures ?'); q=claude(M).pop(); const cons=q.consigne; M=monde2([]); M.dit('par quoi je commence ?'); q=claude(M).pop(); ok('carnet vide : il n\'en parle pas, mais peut écrire',!q.donnees.carnet&&!/est ce que tu sais déjà/.test(q.consigne)&&/"type":"carnet"/.test(q.consigne)&&/est ce que tu sais déjà/.test(cons));
  M=monde2([coach]); M.dit('j\'ai mal au genou'); const id=M.ops()[0].id; M.t('jarvis_carnets').push(['j'+id,'2026-12-24','coach','J\'ai mal au genou droit','','telegram','actif','']); x=vu(M,'Je fais quoi pour mes courbatures ?'); ok('déjà rangée et corrigée par l\'appli : elle ne compte qu\'une fois',x==='coach_question J\'ai mal au genou droit',x); }
{ const D='// ── Bloc commun', F='// ── Fin du bloc commun ──', bloc=s=>{ const a=s.indexOf(D), b=s.indexOf(F); return a<0||b<0?null:s.slice(a,b); }, app=bloc(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'));
  ok('l\'appli attend bien cette version du serveur',new RegExp('const JV_SERVEUR='+VERSION+';').test(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')));
  { const h=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'), v=/const APP_VERSION='(v[\d.]+)'/.exec(h)[1]; ok('le numéro de version n\'est écrit qu\'une fois dans l\'appli',h.split(v).length===2,v); }
  ok('le bloc commun est identique dans l\'appli et le serveur',app&&app===bloc(SRC),app?'différent':'absent de index.html'); }
R.forEach(([n,o,d])=>{ console.log((o?'✅ ':'❌ ')+n+(o?'':'  → '+d)); });
const ko=R.filter(r=>!r[1]).length; console.log(`\n${R.length-ko}/${R.length}`); process.exitCode=ko?1:0;
