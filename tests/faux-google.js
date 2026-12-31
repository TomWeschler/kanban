// ── Google, imité pour exécuter serveur/Code.gs hors de Google ────────────
// Classeurs, propriétés, Drive, réseau, horloge, mémoire du script. Le fichier exécuté est celui qu'on colle,
// sans retouche. o.principal : un classeur déjà ouvert (celui de l'appli, dans tests/chat.js).
const fs=require('fs'), path=require('path'), vm=require('vm');
const SRC=fs.readFileSync(path.join(__dirname,'../serveur/Code.gs'),'utf8');
const MAIN='1W3S_g5SjFo9Dx2rpVgx35mD_fWq1bC3NEG6DF3lbdJA', FIN='17G3aItGtQZUI3s5P42q57iJDDrWhwwKlxy2b-tf8Wtc';
const TH=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by'];
const tache=(id,titre,due,o={})=>[id,titre,'',o.imp||3,due,'2026-12-01',o.fait||'',o.notes||'',o.proj===undefined?'Perso':o.proj,'','',o.rep||0,o.bloc||''];
// La même avec le moment, l'endroit et la fiche (colonnes N à P).
const TI=[...TH,'quand','ou','infos'], tacheI=(id,titre,due,o={})=>{ const l=[...tache(id,titre,due,o),o.quand||'',o.ou||'',o.infos?JSON.stringify(o.infos):'']; if(o.cree)l[5]=o.cree; return l; };

const VERSION=/const SV_VERSION='(\d+)'/.exec(SRC)[1];
// La base des prix, simulée : quelques Dracaufeu, dont un du jeu mobile et assez d'autres pour devoir préciser.
const DEX=u=>{ const P='https://api.tcgdex.net/v2/fr/', cm=(trend,avg30,low)=>({pricing:{cardmarket:{trend,avg30,avg7:avg30,low}}}), sets=[['sv03.5','151',165],['base1','Set de Base',102],['swsh3','Ténèbres Embrasées',189],['A1','Puissance Génétique Pocket',226]].map(x=>({id:x[0],name:x[1],cardCount:{official:x[2]}}));
  const l=[['sv03.5-199','Dracaufeu-ex'],['sv03.5-006','Dracaufeu-ex'],['base1-4','Dracaufeu'],['A1-151','Dracaufeu'],...Array.from({length:14},(x,i)=>['swsh3-'+(20+i),'Dracaufeu V'])].map(x=>({id:x[0],name:x[1],localId:x[0].split('-').pop()}));
  if(u===P+'sets')return sets; if(u.indexOf(P+'cards?name=')===0)return l.filter(c=>c.name.toLowerCase().indexOf(u.split('=')[1].toLowerCase())>=0); const id=u.replace(P+'cards/',''), c=l.find(x=>x.id===id), px={'sv03.5-199':cm(330,310,198),'sv03.5-006':cm(8,8,3),'base1-4':cm(360,340,60)}; if(!c)return null; const st=id.slice(0,id.lastIndexOf('-')); return Object.assign({},c,{image:'https://assets.tcgdex.net/fr/sv/'+st+'/'+c.localId,set:{id:st,name:sets.find(x=>x.id===st).name}},px[id]); };
// Telegram refuse une balise mal fermée ou croisée : le faux aussi.
const balises=t=>{ const p=[]; for(const m of String(t).matchAll(/<(\/?)(\w+)[^>]*>/g)){ if(!m[1])p.push(m[2]); else if(p.pop()!==m[2])return false; } return !p.length; };
function monde(o={}){
  const M={maintenant:o.le||'2026-12-24T07:31',props:Object.assign({TELEGRAM_JETON:'123:SECRETBOT',TELEGRAM_CHAT:'42'},o.props),envois:[],appels:[],maj:[],fichiers:{},decl:[],casse:{}};
  const L={}; M.classeurs=L;
  L[MAIN]=o.principal||Object.assign({tasks:[TH],habits:[['id','title','frequency','reward_eur','category','active']],habits_log:[['id','habit_id','date']]},o.onglets);
  L[FIN]={'2026':[['Date','Montant'],['01/01/2026','1']]};
  const feuille=(id,n)=>{ const t=()=>L[id][n]; return {getName:()=>n,getLastRow:()=>{ let k=t().length; while(k&&!t()[k-1].some(x=>x!==''))k--; return k; },
    getDataRange:()=>({getDisplayValues:()=>{ const w=Math.max(1,...t().map(l=>l.length)); return t().map(l=>Array.from({length:w},(_,i)=>l[i]==null?'':String(l[i]))); }}),
    deleteRow:k=>t().splice(k-1,1),deleteRows:(k,n)=>t().splice(k-1,n),
    getRange:(l,c,h,w)=>{ const g={setNumberFormat:()=>g,setValues:v=>{ if(v.length!==h||v.some(x=>x.length!==w))throw new Error('dimensions'); v.forEach((lg,i)=>{ while(t().length<l+i)t().push([]); lg.forEach((x,j)=>{ t()[l-1+i][c-1+j]=x; }); }); return g; }}; return g; }}; };
  const ouvrir=id=>{ if(!L[id])throw new Error('classeur absent'); return {getSheetByName:n=>L[id][n]?feuille(id,n):null,insertSheet:n=>{ L[id][n]=[]; return feuille(id,n); },getSheets:()=>Object.keys(L[id]).map(n=>feuille(id,n))}; };
  const iter=l=>{ let i=0; return {hasNext:()=>i<l.length,next:()=>l[i++]}; };
  const fichier=nom=>({getName:()=>nom,getId:()=>M.fichiers[nom],setTrashed:()=>{ delete M.fichiers[nom]; },setName:n=>{ M.fichiers[n]=M.fichiers[nom]; delete M.fichiers[nom]; nom=n; }});
  const photo=x=>({getId:()=>x.id,getName:()=>x.nom,isTrashed:()=>!!x.jete,getSize:()=>x.taille||1000,getDateCreated:()=>new Date((x.cree||'2027-01-01')+'T10:00:00Z')});
  const dossier={getFilesByName:n=>iter(M.fichiers[n]?[fichier(n)]:[]),getFiles:()=>iter(Object.keys(M.fichiers).map(fichier))}; let cree=!!o.dossier, uuid=0;
  const rep=(c,j)=>({getResponseCode:()=>c,getContentText:()=>JSON.stringify(j)});
  // Horloge de Paris simulée : on donne l'heure locale, les fonctions du serveur ne lisent qu'elle.
  class D extends Date{ constructor(...a){ if(a.length)super(...a); else super(M.maintenant+':00Z'); } static now(){ return new Date(M.maintenant+':00Z').getTime()+(M.derive=(M.derive||0)+1); } }
  const ctx={console:{log(){},error(){}},Date:D,JSON,Math,Object,Array,String,Number,RegExp,Error,parseInt,parseFloat,isNaN,Set,
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>k in M.props?M.props[k]:null,setProperty:(k,v)=>{ if(Buffer.byteLength(String(v))>9216)throw new Error('propriété trop longue'); M.props[k]=v; },deleteProperty:k=>{ delete M.props[k]; }})},
    Utilities:{formatDate:(d,tz,f)=>{ const s=d.toISOString(); return f==='HH:mm'?s.slice(11,16):s.slice(0,10); },getUuid:()=>'uuid-'+(++uuid),base64Encode:b=>Buffer.from(b).toString('base64'),newBlob:t=>({getBytes:()=>Buffer.from(String(t))}),sleep(){ M.dodo=(M.dodo||0)+1; }},
    SpreadsheetApp:{openById:id=>{ if(M.casse.classeur)throw new Error('Service Spreadsheets indisponible'); return ouvrir(id); }},
    DriveApp:{getFoldersByName:n=>{ if(/coach/.test(n)){ if(M.casse.album)throw new Error('Drive indisponible'); return iter(M.album?[{isTrashed:()=>false,getFiles:()=>iter(M.album.map(photo))}]:[]); } return iter(cree?[dossier]:[]); },createFolder:()=>{ cree=true; return dossier; },getFileById:id=>({getBlob:()=>({getBytes:()=>Buffer.from(((M.album||[]).filter(x=>x.id===id)[0]||{}).octets||'')}),makeCopy:nom=>{ if(M.casse.copie)throw new Error('quota Drive dépassé, jeton 123:SECRETBOT'); const n='copie '+nom; L[n]=JSON.parse(JSON.stringify(L[id])); if(M.casse.partielle)Object.values(L[n])[0].pop(); M.fichiers[nom]=n; return fichier(nom); }})},
    CacheService:{getScriptCache:()=>({putAll:(x,s)=>{ M.cacheDuree=s; Object.keys(x).forEach(k=>{ if(x[k].length>100000)throw new Error('trop long'); (M.cache=M.cache||{})[k]=x[k]; }); },get:k=>(M.cache||{})[k]||null})},
    LockService:{getScriptLock:()=>({tryLock:()=>!M.casse.verrou,waitLock(){},releaseLock(){}})},
    ScriptApp:{getProjectTriggers:()=>M.decl.slice(),deleteTrigger:t=>{ M.decl.splice(M.decl.indexOf(t),1); M.reveils=Math.min(M.reveils===undefined?9:M.reveils,M.decl.length); },newTrigger:f=>({timeBased:()=>({everyMinutes:n=>({create:()=>{ if(M.casse.reveil)throw new Error('trop de déclencheurs'); M.decl.push({n,getHandlerFunction:()=>f}); }})})})},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({t,setMimeType(){ return this; }})},HtmlService:{createHtmlOutput:t=>({html:t})},
    UrlFetchApp:{fetchAll:l=>l.map(x=>{ if(/finance\.yahoo/.test(x.url)){ (M.yahoo=M.yahoo||[]).push(x.url); return M.bourse(x.url); } if(/health\.googleapis/.test(x.url))return M.sante(x); (M.dex=M.dex||[]).push(x.url); if(M.casse.dex)throw new Error('panne'); const v=DEX(decodeURIComponent(x.url)); return rep(v?200:404,v); }),fetch:(u,q)=>{ q=q||{}; if(/oauth2\.googleapis/.test(u))return M.google(q.payload); if(/health\.googleapis/.test(u))return M.sante(Object.assign({url:u},q)); if(/\/file\/bot/.test(u)){ (M.telecharges=M.telecharges||[]).push(u); return {getBlob:()=>({getBytes:()=>Buffer.from('IMAGE')})}; } if(/\/exec$/.test(u)){ M.vuWeb=(M.vuWeb||0)+1; return {getResponseCode:()=>200,getContentText:()=>M.web===undefined?'ok '+VERSION:M.web}; }
      if(/github\.io\/kanban\/donnees/.test(u))return rep(M.sitePublic?200:404,M.sitePublic||{});
      const c=JSON.parse(q.payload||'{}'); M.appels.push({u,c,h:q.headers});
      if(/api\.anthropic\.com/.test(u)&&M.casse.claude==='réseau')throw new Error('Address unavailable');
      if(/api\.anthropic\.com/.test(u))return rep(M.casse.claude||200,{claude_code_session_id:'s'});
      const m=u.split('/').pop(); if(M.casse[m])return rep(400,{ok:false,description:M.casse[m]+' bot123:SECRETBOT'});
      if(m==='getUpdates')return rep(200,{ok:true,result:M.maj.splice(0).filter(x=>x.update_id>=c.offset)});
      if(m==='getFile')return rep(200,{ok:true,result:{file_path:'photos/'+c.file_id+'.jpg'}});
      if(m==='getMe')return rep(200,{ok:true,result:{username:'mon_bot'}});
      if(m==='getWebhookInfo')return rep(200,{ok:true,result:M.crochet||{}});
      if(m==='sendMessage'&&c.parse_mode==='HTML'&&!balises(c.text))return rep(400,{ok:false,description:'Bad Request: can\'t parse entities'});
      if(m==='sendMessage'){ M.envois.push(c); return rep(200,{ok:true,result:{message_id:M.mid=(M.mid||900)+1}}); } return rep(200,{ok:true,result:{}}); }}};
  vm.createContext(ctx); vm.runInContext(SRC+'\n;globalThis.S={jvSansCle,photosSuivi,calculerStops,boOrdresLus,boRegles,BO_CALCUL,SV_ACTIONS,cipher,coursAlleger,plusTard,doGet,installer,coJoursDe,coForme,coReprise,poJuger,poCote,poMouv,poMeme,poCle,battement,doPost,verifier,modeInstantane,sauvegarder,donnees,contexte,alertes,brief,cloture,lire,nettoyer,aGarder,jvPhrase,demander,mdHtml,heureDe,jvPaques,crConfie,crRole,crFin,jvPlat,jvFerie,jvReprise,versionWeb,appelle:()=>doGet().t};',ctx);
  M.S=ctx.S; M.t=n=>L[MAIN][n]||[]; M.ops=()=>M.t('jarvis_ops').slice(1).map(l=>({id:l[0],type:l[3],d:JSON.parse(l[4]),etat:l[5]}));
  let u=100; M.suiv=()=>++u; M.dit=(t,chat)=>{ M.maj.push({update_id:++u,message:{chat:{id:chat||42},text:t}}); M.envois.length=0; M.S.battement(); return M.envois; };
  M.clic=(d,chat)=>{ M.maj.push({update_id:++u,callback_query:{id:'c',data:d,message:{chat:{id:chat||42}}}}); M.envois.length=0; M.appels.length=0; M.S.battement(); return (M.appels.find(a=>/answerCallbackQuery/.test(a.u))||{c:{}}).c.text; };
  // Les envois du jour déjà faits, pour ne lire que les réponses.
  if(!o.envois)M.props.envois=JSON.stringify({matin:'2026-12-24',midi:'2026-12-24',soir:'2026-12-24'});
  if(!o.menu)M.props.menu=VERSION;
  if(!o.maj)M.props.maj=JSON.stringify({v:VERSION,web:VERSION,dit:'ok'});
  M.props.sauvegarde=M.props.sauvegarde||JSON.stringify({date:'2026-12-24',ok:true});
  return M; }
module.exports={SRC,MAIN,FIN,TH,tache,TI,tacheI,VERSION,DEX,balises,monde};
