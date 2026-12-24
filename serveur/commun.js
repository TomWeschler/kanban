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
