// ── Bloc commun à l'appli et au serveur (copié tel quel dans les deux ; tests/serveur.js vérifie qu'ils sont identiques) ──
// Uniquement des fonctions pures : du texte et des dates « AAAA-MM-JJ » en
// entrée, un résultat en sortie. Rien ici ne lit l'heure, le réseau ou l'écran.
// Les réglages, tels que l'appli les écrit et que le serveur les lit.
const JV_DEFAUTS={toutes:true,projets:['Perso'],sansProjet:false,envois:{matin:'07:30',midi:'12:30',soir:'21:00',dimanche:'17:30'},actifs:{matin:true,midi:true,soir:true,dimanche:true,seance:true},demandesJour:15,fiche:'',priorites:null,coach:null,cloture:'',finances:'rien',rappel:0,repos:true,cartes:null,pro:['GLD','DCB','Airside'],preparer:{mot:true,revue:true,lecon:true,bilan:true,coach:true,menu:false},cap:null,bourse:null,japonais:{langue:'japonais',cible:'N3',examen:'2028-07-02'}};
// Les tâches que Jarvis voit : toutes, ou celles des projets choisis.
const jvVisible=(t,c)=>!!c.toutes||(t.project?(c.projets||[]).indexOf(t.project)>=0:!!c.sansProjet);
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

// ── Les carnets : ce qui est retenu de toi, rangé par sujet ──
// Un par rôle, plus un commun ; on te les nomme par leur sujet, tu n'as pas à savoir qui tient lequel. « Retiens que… » y va toujours ; une phrase sur toi
// (« j'ai mal au genou ») aussi, au lieu de devenir une tâche.
const CR_ROLES={tous:'Toute ta vie',jarvis:'Organisation',coach:'Sport et santé',finances:'Argent'};
const CR_JOURS=28;                                     // ce qui passe s'oublie après quatre semaines
const CR_RETIENS=/^(?:(?:retiens?|retenez|garde en tete|sache|a retenir)(?: bien)?(?:\s+qu(?:e\s+|')|\s*[:,]\s*|\s+)|(?:souviens|rappelle)[- ]toi(?: bien)?\s+qu(?:e\s+|'))(.+)$/;
const CR_DEBUTS=[
  /^(?:j'ai|on a)\s+(?:(?:encore|toujours|un peu|tres|trop|vraiment|super|hyper)\s+)*(?:mal\b|sommeil\b|la (?:grippe|creve|migraine|gastro)\b|un (?:rhume|torticolis|lumbago)\b|une (?:douleur|gene|tendinite|entorse|blessure|angine|contracture|elongation|migraine)\b|de la fievre|des (?:douleurs|courbatures|vertiges)\b|(?:peu |mal |bien |pas |plus )?dormi\b|(?:pris|perdu) \d|(?:arrete|decide|change|repris|commence|demenage)\b|horreur\b|du mal\b)/,
  /^je (?:ne |n')/,
  /^je (?:suis|serai|dors|travaille|travaillerai|prefere|deteste|adore|supporte|pars|partirai|pese|bois|gagne|touche|fume|reprends|rentre|rentrerai|galere|manque de|vais (?:mieux|bien|mal)|(?:peux|pourrai|veux) (?:pas|plus)|me (?:suis|sens|couche|leve|reveille))\b/,
  /^(?:j'aime|j'adore|j'evite|j'habite|j'arrete|j'arrive pas|j'en ai marre)\b/,
  /^(?:mal (?:a|au|aux|partout|dormi)\b|pas (?:dispo\w*|la|en forme|dormi)\b|indispo\w*|absente?\b|malade\b|fatiguee?\b|crevee?\b|blessee?\b|courbature\w*|en (?:conges?|vacances|deplacement|teletravail)\b)/,
  /^(?:mon|ma|mes) [a-z' -]{2,30}? (?:me|va|vont|est|sont|fait|font|passe|passent|tire|lache|augmente|baisse)\b/];
const crConfie=p=>CR_DEBUTS.some(x=>x.test(p))&&!/^je ne dois|\boubli|(?:\b(?:est|sont) a|:) [a-z]+(?:er|ir|re)\b/.test(p)&&!(/\bplus d(?:e |')/.test(p)&&crRole(p)==='jarvis');      // « je n'ai plus de lait » est une course
const CR_AMORCE=/^(?:(?:et|mais|bon|non|oui|ah|en fait|au fait|d'ailleurs|sinon|desolee?|salut|bonjour|coucou)[\s,:]+)+/;   // « mais j'ai mal au genou »
const CR_CORPS=/\b(?:mal (?:a|au|aux|partout|dormi)|douleurs?|douloureu\w*|gene|blesse\w*|blessures?|genoux?|dos|epaules?|chevilles?|poignets?|coudes?|hanches?|nuque|mollets?|cuisses?|tendin\w*|entorse|migraine|fatigue\w*|creve\w*|dormi|dors|sommeil|insomnie\w*|allergi\w*|intoleran\w*|vegeta\w*|courir|rameur|squats?|kettlebells?|entrainer|poids|pese|kilos?|kg)\b/;
const CR_ARGENT=/€|\b(?:euros?|loyer|salaire|primes?|credit|decouvert|epargn\w*|virements?|impots?)\b/;
// À qui la note s'adresse. L'argent d'abord : il ne doit pas sortir du carnet du comptable.
function crRole(t){ const p=jvPlat(t), moi=/\b(?:je|me|moi|mon|ma|mes)\b|\b[jm]'|^(?:mal|pas|plus|fatigue|creve|blesse|courbature)/.test(p);
  if(CR_ARGENT.test(p))return 'finances';
  if(/\b(?:malade|fievre|grippe|gastro)\b/.test(p))return 'tous';
  if(moi&&(CR_CORPS.test(p)||coParle(p)))return 'coach'; if(fcParle(p))return 'finances';
  return /\b(?:dispo\w*|indispo\w*|absente?|conges?|vacances|deplacement|voyage|teletravail|pars|partirai|rentre|rentrerai|pas la|pourrai (?:pas|plus)|peux (?:pas|plus)|horaires?|travaill\w*|habite|demenag\w*)\b/.test(p)?'tous':'jarvis'; }
// Une question pour le coach : elle parle de sport, ou de ton corps (« mal au dos, je fais quoi demain ? »).
const coDemande=t=>coParle(t)||(crRole(t)==='coach'&&!/\b(?:taches?|objectifs?|habitudes?|journee|priorites?|papiers?|commence\w*)\b/.test(jvPlat(t)));
// Un seul interlocuteur : on regarde de quoi parle la demande, et ce qu'il faut joindre pour y répondre.
// Un seul sujet : le spécialiste. Plusieurs, ou un sujet mêlé à ta journée : Jarvis, avec les données de chacun.
const jpEcrit=t=>{ const n=(String(t).match(/[\u3040-\u30ff\u4e00-\u9fff]/g)||[]).length; return n>1&&n>=(String(t).match(/[a-zà-ÿ]/gi)||[]).length; };
const jpParle=t=>/[\u3040-\u30ff\u4e00-\u9fff]/.test(t)||/\b(?:japonais\w*|jlpt|kanjis?|hiraganas?|katakanas?|anki|keigo|furigana)\b/.test(jvPlat(t));
const JV_TYPES={coach:'coach_question',finances:'fin_question',japonais:'jp_question'};
function aiguiller(t,argent){ const avec=[]; if(coParle(t)||crRole(t)==='coach')avec.push('coach'); if(argent!==false&&fcParle(t))avec.push('finances'); if(jpParle(t))avec.push('japonais');
  const vie=/\b(?:taches?|objectifs?|habitudes?|journee|priorites?|papiers?|commence\w*|agenda|planning)\b/.test(jvPlat(t));
  return avec.length===1&&!vie?{type:JV_TYPES[avec[0]],avec:[]}:{type:'question',avec}; }
// Retrouver une tâche à partir de ce qu'on en dit : « c'est fait pour les courses ».
const JV_VIDES=/^(?:les|des|une|mes|mon|ses|son|leur|pour|avec|aux|dans|sur|par|est|ete|cette|tache|taches|que|qui|tout|bien|enfin|deja|hier|matin|soir)$/;
const jvMots=t=>jvPlat(t).split(/[^a-z0-9]+/).filter(x=>x.length>2&&!JV_VIDES.test(x)).map(x=>x.length>4?x.replace(/s$/,''):x);
const jvTrouver=(t,l)=>{ const m=jvMots(t); return m.length?l.filter(x=>m.every(w=>jvPlat(x.title).indexOf(w)>=0)):[]; };
// Une demande sans point d'interrogation. Lue avec ses accents : « résumé » n'est pas « résume ».
const JV_PRIE=/^(?:(?:est-ce que )?tu (?:peux|pourrais|penses|crois|sais|as|vois)|(?:peux|pourrais|penses|crois|sais|as)[- ]tu|(?:dis|explique|donne|propose|montre|aide|fais|prépare|prepare|trouve|conseille|résume|resume|raconte|parle|liste|redis|refais|calcule|traduis|corrige)[- ]moi|fais (?:le|un) point|j'aimerais (?:savoir|que tu|ton avis)|je (?:veux|voudrais) (?:savoir|que tu|ton avis)|explique|traduis|corrige|résume|resume)(?![a-zà-ÿ])/i;
// Jusqu'à quand : la date dite (« pas dispo mardi »), quatre semaines pour ce qui passe, toujours pour une préférence.
function crFin(t,due,auj,garde){ const p=jvPlat(t); let dit='';
  if(due&&due>=auj&&!/\bdepuis\b/.test(p))dit=/\bsemaine prochaine\b/.test(p)?jvPlus(due,6):/\bmois prochain\b/.test(p)?jvPlus(jvPlusMois(due,1),-1):/\bweek-?end\b/.test(p)?jvPlus(due,1):due;
  else if(/\bcette semaine\b/.test(p))dit=jvPlus(auj,(7-jvJourSem(auj))%7);
  if(garde)return /\bjusqu'(?:a|au|en)\b/.test(p)?dit:'';
  if(!dit&&/\b(?:dormi|fatigue\w*|creve\w*|epuise\w*|courbature\w*)\b/.test(p)&&!/\b(?:depuis|toujours|en ce moment|mal (?:a|au|aux))\b/.test(p))return jvPlus(auj,3);   // une mauvaise nuit passe vite
  if(/\b(?:mal (?:a|au|aux|partout|dormi)|douleurs?|gene|malade|fievre|grippe|gastro|rhume|fatigue\w*|creve\w*|courbature\w*|dormi)\b/.test(p))return dit||jvPlus(auj,CR_JOURS);
  if(/\b(?:prefere|deteste|adore|aime|supporte|evite|toujours|jamais|chaque|tous les|toutes les|allergi\w*|intoleran\w*|vegeta\w*|d'habitude|en general|habite|demenage|arrete|decide|change|loyer|salaire|horreur)\b/.test(p)||new RegExp('\\ble (?:'+JV_JOURS.join('|')+')\\b(?!\\s+\\d)').test(p))return '';
  return dit||jvPlus(auj,CR_JOURS); }
const crJusqua=(fin,auj)=>{ const d=jvDateFr(fin,auj); return /^(?:auj|dem)/.test(d)?"jusqu'à "+d:"jusqu'au "+d; };
// Le nom de l'employeur ne part pas avec les finances.
const fcSansAdp=t=>String(t).replace(/(groupe\s+)?\ba\.?d\.?p\b\.?|(groupe\s+)?a[ée]roports? de paris|paris a[ée]roport/gi,'').replace(/\s{2,}/g,' ').trim();
const crActif=(x,auj)=>!!x.texte&&x.statut!=='supprime'&&(!x.fin||x.fin>=auj);

// ── Une phrase → une tâche, une note, une mesure, une coche, une question ou un carnet ──
// « payer la cantine vendredi 18h !!! #perso » → titre, échéance, heure,
// importance, projet. Ce qui n'est pas compris reste dans le titre : on ne perd rien.
function jvPhrase(texte,o){
  o=o||{}; const auj=o.auj, projets=o.projets||[], mesures=o.mesures||[];
  let brut=String(texte||'').normalize('NFC').replace(/\s+/g,' ').trim(), plat=jvPlat(brut);
  const r={type:'tache',titre:'',due:null,quand:'',ou:'',imp:3,proj:'',rec:'',texte:brut};
  let m, force=false, garde=false;
  // « tâche : … » force une tâche ; « retiens que… » force le carnet.
  if((m=/^(?:tache|todo|a faire)\s*:\s*(.+)$/.exec(plat))){ force=true; brut=brut.slice(brut.length-m[1].length); plat=jvPlat(brut); }
  else if(!/\?\s*$/.test(plat)&&(m=CR_RETIENS.exec(plat))){ garde=true; brut=brut.slice(brut.length-m[1].length); plat=jvPlat(brut); }
  const dit=brut, libre=!force&&!garde;
  if(libre&&(m=/^(note|noter|idee|journal)\s*[:,-]?\s+(.+)$/.exec(plat))){ r.type='note'; r.titre=brut.slice(brut.length-m[2].length); return r; }
  if(libre&&!/\?\s*$/.test(plat)&&(m=/^(?:(?:ca y est|voila)[, ]+)?(?:(?:c'est|j'ai)\s+)?(?:(?:bien|enfin|deja)\s+)?(?:fait|fini|termine)\s*[:,-]?\s+(?:(?:pour|de|avec)\s+)?(.+)$/.exec(plat))){ r.type='fait'; r.titre=brut.slice(brut.length-m[1].length); return r; }
  // « mangé 3 œufs » ou « midi : poulet riz » ; sans les deux-points, « déjeuner avec Paul » reste une tâche.
  if(libre&&(m=/^(?:j'ai mange|mange|repas\s*:?|(petit[- ]dej(?:euner)?|matin|dejeuner|midi|gouter|collation|diner|soir)\s*:)\s+(.+)$/.exec(plat))){ r.type='repas'; r.moment=!m[1]?'':/^(petit|matin)/.test(m[1])?'matin':/^(dej|midi)/.test(m[1])?'midi':/^(gou|col)/.test(m[1])?'gouter':'soir'; r.titre=brut.slice(brut.length-m[2].length);
    const mo=/(?:^|[\s,]+)(?:(?:ce|a|au)\s+)(petit[- ]dej(?:euner)?|matin|midi|dejeuner|gouter|soir|diner)(?=\s*(?:[,:.!]|$))/.exec(jvPlat(r.titre)); if(mo&&!r.moment){ const x=(r.titre.slice(0,mo.index)+' '+r.titre.slice(mo.index+mo[0].length)).replace(/^[\s,:]+|[\s,:.!]+$/g,''); if(x){ r.titre=x; r.moment=/^(petit|matin)/.test(mo[1])?'matin':/^(dej|midi)/.test(mo[1])?'midi':/^gou/.test(mo[1])?'gouter':'soir'; } }
    return r; }
  if(libre&&(m=/^([a-z][a-z' ]*?)\s*[:=]?\s+(-?\d+(?:[.,]\d+)?)\s*([a-z%\/]*)$/.exec(plat))){
    const d=mesures.find(x=>jvPlat(x.label)===m[1]||jvPlat(x.key)===m[1]);
    if(d&&(!m[3]||jvPlat(d.unit||'')===m[3])){ r.type='mesure'; r.cle=d.key; r.valeur=parseFloat(m[2].replace(',','.')); r.titre=d.label; return r; } }
  if(libre&&(/\?\s*$/.test(plat)||/^(combien|quand|pourquoi|comment|quel|quelle|quels|quelles|qu'est-ce|est-ce|ou en|que dois|qui)\b/.test(plat))){ r.type='question'; r.titre=brut; return r; }
  const pense=/^(?:fais|faites)[- ]moi penser\b/.test(plat);
  if(libre&&!pense&&!/[#@]|!{2,}/.test(brut)&&JV_PRIE.test(brut.replace(/’/g,"'"))){ r.type='question'; r.titre=brut; return r; }
  r.rappel=pense||/^rappelle[- ]moi\b/.test(plat);
  const confie=libre&&!/[#@]|!{2,}/.test(brut)&&crConfie(plat.replace(CR_AMORCE,''));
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
  // « dans 2 h », « dans 20 minutes » : seulement si l'on sait quelle heure il est (o.min, en minutes).
  const dans=n=>{ const t=o.min+n, j=Math.floor(t/1440), k=t%1440; r.quand=String(Math.floor(k/60)).padStart(2,'0')+':'+String(k%60).padStart(2,'0'); r.dans=true; return jvPlus(auj,j); };
  const tenter=[
    ()=>o.min!=null&&(m=prendre('dans\\s+(\\d{1,2})\\s*h\\s*(\\d{2})'))?dans(+m[0]*60+ +m[1]):null,
    ()=>o.min!=null&&prendre('dans\\s+une\\s+demi[- ]heure')?dans(30):null,
    ()=>o.min!=null&&(m=prendre('dans\\s+'+N+'\\s*(heures?|h|minutes?|min|mn)'))?dans(nb(m[0])*(m[1][0]==='h'?60:1)):null,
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
  if(r.quand&&r.due===null){ r.due=auj; r.seule=true; }                   // une heure, sans dire quel jour
  if(r.quand==='apres-midi')r.quand='après-midi';
  // Le lieu : « @bureau ».
  if((m=/(^|\s)@([^\s@]+)/.exec(brut))){ r.ou=m[2].replace(/_/g,' '); brut=brut.replace(m[0],' '); }
  if(garde||confie){ const x=garde?dit:dit.slice((CR_AMORCE.exec(jvPlat(dit))||[''])[0].length); r.type='carnet'; r.titre=x[0].toUpperCase()+x.slice(1); r.role=crRole(x); r.fin=crFin(x,r.due,auj,garde); return r; }
  // Le titre : ce qui reste, sans les formules d'amorce ni les mots orphelins.
  let t=brut.replace(/\s+/g,' ').trim(), p0;
  do{ p0=t; t=t.replace(/^(ajoute[rz]?|nouvelle t[âa]che|rappelle[- ]moi( de| d['’])?|fais[- ]moi penser( à| a| de| d['’])?|(?:il )?faut( que je(?![a-zà-ÿ])| que j['’]| penser à)?|n['’]oublie pas( de| d['’])?|je dois|pense[rz]? à)\s*[:,]?\s*/i,'').replace(/^[\s,;:.-]+/,''); }while(t!==p0);
  do{ p0=t; t=t.replace(/[\s,;:-]+$/,'').replace(/\s(le|la|à|a|pour|avant|de|du|au|vers|dès|et)$/i,''); }while(t!==p0);
  t=t.replace(/\s+([,.])/g,'$1').replace(/\s*,\s*,/g,',').trim();
  r.vide=!t; r.titre=t?t[0].toUpperCase()+t.slice(1):r.texte;      // rien qu'une date ou une heure : elle peut viser la tâche dont on parlait
  return r;
}
function jvProchain(auj,jour,inclus){ const e=(jour-jvJourSem(auj)+7)%7; return jvPlus(auj,e===0?(inclus?0:7):e); }
function jvJourDuMois(auj,j){ if(!(j>=1&&j<=31))return null; let a=+auj.slice(0,4), m=+auj.slice(5,7);
  for(let k=0;k<24;k++){ if(jvValide(a,m,j)&&jvIso(a,m,j)>=auj)return jvIso(a,m,j); m++; if(m>12){ m=1; a++; } } return null; }

// ── Les jours sans travail : samedi, dimanche et jours fériés de France ──
function jvPaques(a){ const g=a%19, c=Math.floor(a/100), h=(c-Math.floor(c/4)-Math.floor((8*c+13)/25)+19*g+15)%30, i=h-Math.floor(h/28)*(1-Math.floor(29/(h+1))*Math.floor((21-g)/11)),
  j=(a+Math.floor(a/4)+i+2-c+Math.floor(c/4))%7, l=i-j, m=3+Math.floor((l+40)/44); return jvIso(a,m,l+28-31*Math.floor(m/4)); }
function jvFerie(j){ const p=jvPaques(+j.slice(0,4)); return ['01-01','05-01','05-08','07-14','08-15','11-01','11-11','12-25'].indexOf(j.slice(5))>=0||[1,39,50].some(n=>jvPlus(p,n)===j); }
const jvChome=j=>jvJourSem(j)===0||jvJourSem(j)===6||jvFerie(j);
const jvRepos=(j,c)=>!!c.repos&&jvChome(j);
function jvReprise(j){ do j=jvPlus(j,1); while(jvChome(j)); return j; }
const jvAuTravail=(t,c)=>(c.pro||[]).indexOf(t.project)>=0;
// Ce qui attend la reprise : les tâches du travail dues au plus tard ce jour-là, sauf celles choisies.
function jvAttendent(taches,j,c,choix){ if(!jvRepos(j,c))return []; const ids=choix&&choix.date===j&&Array.isArray(choix.ids)?choix.ids.map(String):[];
  return taches.filter(t=>!t.completed_at&&!String(t.blocked_by||'').trim()&&t.due_date&&t.due_date<=j&&jvAuTravail(t,c)&&ids.indexOf(String(t.id))<0); }

// ── Les trois priorités du jour ──
// Choisies la veille ou le matin ; sinon proposées. L'échéance dépassée pèse,
// l'importance pèse plus, et ce qu'on repousse sans cesse remonte un peu.
function jvScore(t,auj){ const imp=Number(t.importance)||3; let s=imp*10;
  if(t.due_date){ const e=jvEcart(auj,t.due_date); if(e<0)s+=12+Math.min(8,-e/2); else if(e===0)s+=10; else if(e<=2)s+=4; else s-=Math.min(20,e); } else s-=12;
  s+=Math.min(4,Number(t.snoozes)||0); if(t.quand)s+=2; return s; }
// Un jour sans travail, les tâches des projets professionnels ne sont pas proposées ; choisies à la main, elles restent.
function jvPriorites(taches,auj,choix,c){
  const repos=!!c&&jvRepos(auj,c), ouvertes=taches.filter(t=>!t.completed_at&&!String(t.blocked_by||'').trim()&&!(repos&&jvAuTravail(t,c)));
  const ids=choix&&choix.date===auj&&Array.isArray(choix.ids)?choix.ids.map(String):[];
  const choisies=ids.map(i=>taches.find(t=>String(t.id)===i)).filter(Boolean);
  if(choisies.length)return {choisies:true,liste:choisies.slice(0,3)};
  return {choisies:false,liste:ouvertes.filter(t=>t.due_date&&t.due_date<=jvPlus(auj,2)||Number(t.importance)>=5).sort((a,b)=>jvScore(b,auj)-jvScore(a,auj)||String(a.due_date).localeCompare(String(b.due_date))).slice(0,3)};
}
// Une tâche importante sans « quand » : c'est elle qu'on oublie.
const jvSansQuand=t=>Number(t.importance)>=4&&!String(t.quand||'').trim();
// ════ Le coach : du calcul, rien d'autre ════
// Tout ce qui suit marche sans l'assistant : une séance complète, des charges
// qui suivent ce qui a été tenu, des besoins, un repas estimé. L'assistant part
// de ces résultats et les améliore ; s'il se tait, rien ne manque.
const CO_PROFIL={objectif:'perte',sexe:'',naissance:0,taille:0,cible:0,rythme:0.5,jours:[1,3,5],heure:'',minutes:30,lieu:'machines',maison:['corps'],kb:'',eviter:'',gouts:'',exclus:'',cuisine:'',habSeance:'',habProt:''};
const coProfil=c=>Object.assign({},CO_PROFIL,c||{});
// Nom, matériel, répétitions (ou secondes), pas en kg (0 : poids du corps).
const CO_EXOS={
  presse:['Presse horizontale','machines',10,5],legext:['Extension de jambes','machines',12,2.5],goblet:['Kettlebell goblet squat','kettlebell',12,2],squat:['Squat au poids du corps','corps',15,0],fentes:['Fentes alternées','corps',12,0],
  couche:['Développé couché machine','machines',10,2.5],incline:['Développé incliné machine','machines',10,2.5],pompes:['Pompes','corps',10,0],ecarte:['Écarté machine','machines',12,2.5],
  tirageH:['Tirage horizontal machine','machines',10,2.5],tirageV:['Tirage vertical machine','machines',10,2.5],rowing:['Rowing kettlebell','kettlebell',12,2],superman:['Superman','corps',12,0],
  legcurl:['Leg curl machine','machines',12,2.5],rdl:['Soulevé de terre roumain haltères','machines',10,2],swing:['Kettlebell swing','kettlebell',15,2],pont:['Pont fessier','corps',15,0],
  epaules:['Développé épaules machine','machines',10,2.5],lateral:['Élévations latérales haltères','machines',12,1],epaulesKb:['Développé épaules kettlebell','kettlebell',10,2],pike:['Pompes piquées','corps',8,0],
  curl:['Curl biceps poulie','machines',12,2.5],triceps:['Extension triceps poulie','machines',12,2.5],dips:['Dips sur chaise','corps',10,0],
  planche:['Gainage planche','corps',30,0,'s'],genoux:['Relevé de genoux','corps',10,0],lat:['Gainage latéral','corps',25,0,'s'],crunch:['Crunch machine','machines',12,2.5]};
// Chaque semaine passe par les sept groupes ; les trois premiers mouvements
// sont l'essentiel, c'est ce qui reste quand le temps manque.
const CO_SEANCES={
  machines:[['A','jambes, pecs, dos',['presse','couche','tirageH','legcurl','planche']],['B','épaules, dos, bras',['epaules','tirageV','rdl','curl','triceps']],['C','jambes, haut des pecs, abdos',['presse','incline','tirageH','lateral','genoux']]],
  maison:[['A','jambes, pecs, dos',['goblet','pompes','rowing','swing','planche']],['B','épaules, dos, fessiers',['fentes','epaulesKb','rowing','pont','lat']],['C','corps entier',['goblet','pompes','swing','dips','genoux']]]};
const CO_GROUPES=['pecs','dos','épaules','cuisses','fessiers et ischios','bras','abdos'];
// Le groupe principal d'une ligne de programme, puis ceux qui travaillent avec.
const CO_MUSCLES=[[/leg curl|ischio|souleve|pont fessier|hip thrust|good morning|fessier|swing/,4,[]],[/gainage|planche|abdo|crunch|releve de (genou|jambe)/,6,[]],[/presse|squat|fente|extension de jambe|leg ext/,3,[4]],
  [/epaule|militaire|lateral|oiseau|pompes piquees/,2,[]],[/triceps|biceps|curl|dips/,5,[]],[/couche|incline|pompe|ecarte|pec|developpe/,0,[5,2]],[/tirage|rowing|traction|superman/,1,[5]]];
function coGroupe(txt){ const c=coCle(txt), m=CO_MUSCLES.find(x=>x[0].test(c)); return m?[CO_GROUPES[m[1]],m[2].map(i=>CO_GROUPES[i])]:null; }
// « Développé couché **4×8** @60kg (RPE 8) » → « Développé couché » : c'est le mouvement qui fait la série, pas le prescriptif du jour.
function coNom(txt){ return String(txt||'').replace(/\*\*/g,'').replace(/@\s*[\d.,]+\s*kg\b/ig,'').replace(/\b\d+\s*[x×]\s*\d+\s*(s|sec|min)?\b/ig,'').replace(/\((?:[^()]*)\)/g,'')
  .replace(/[\d]+\s*(?:reps?|répétitions?)\b/ig,'').replace(/[·:,;–—-]+\s*$/,'').replace(/\s{2,}/g,' ').trim(); }
const coCle=txt=>jvPlat(coNom(txt)).trim();
const coSchema=txt=>{ const m=/(\d+)\s*[x×]\s*(\d+)/.exec(String(txt||'')); return m?{series:+m[1],reps:+m[2]}:{series:0,reps:0}; };
const coNb=v=>{ const n=parseFloat(String(v==null?'':v).replace(',','.')); return isNaN(n)?0:n; };
const coFr=n=>String(Math.round(n*100)/100).replace('.',',');
const coFait=l=>l.status==='done'||l.status==='partial';
// Les mouvements notés, à plat, du plus ancien au plus récent.
function coHisto(logs){ const out=[];
  logs.slice().sort((a,b)=>a.date.localeCompare(b.date)).forEach(l=>{ let x=[]; try{ x=JSON.parse(l.exercises||'[]')||[]; }catch(e){} if(!Array.isArray(x))return;
    x.forEach(e=>{ const cle=coCle(e&&e.ex), kg=coNb(e&&e.weight); if(!cle||!(e.status||kg>0))return; const s=coSchema(e.ex); out.push({date:l.date,cle,status:e.status||'',kg:kg>0?kg:null,gene:!!e.gene,reps:s.reps,series:s.series,feeling:+l.feeling||0}); }); });
  return out; }
// La charge du jour. On n'ajoute que ce qui a été gagné : une séance tenue
// fait monter, une coupure fait redescendre, une gêne suspend.
function coCharge(x,hist,auj,o){
  o=o||{}; const cle=coCle(x[0]), base=x[2], pas=x[3], l=hist.filter(h=>h.cle===cle&&h.date<auj&&(!pas||h.kg)), d=l[l.length-1], av=l[l.length-2];
  const kbs=x[1]==='kettlebell'?String(o.kb||'').split(/[^\d.,]+/).map(coNb).filter(n=>n>0).sort((a,b)=>a-b):[], plusBas=k=>kbs.length?kbs.filter(n=>n<=k).pop()||kbs[0]:Math.max(pas,Math.floor(k/Math.min(pas,2.5))*Math.min(pas,2.5));
  if(!d)return {kg:kbs[0]||null,reps:base,neuf:!!pas,note:pas?'charge à trouver : garde deux ou trois répétitions de marge':''};
  const trou=jvEcart(d.date,auj), R=d.reps||base, n=k=>pas?k:null, baisse=(f,note)=>({kg:n(plusBas(d.kg*f)),reps:pas?base:Math.max(Math.round(base*0.6),Math.round(R*f)),note});
  if(trou>=28)return baisse(0.7,`reprise après ${trou} jours : 70 % de ta dernière charge`);
  if(trou>=14)return baisse(0.9,`${trou} jours d'écart : un peu moins lourd`);
  if(d.gene)return baisse(0.9,'gêne la dernière fois : plus léger, arrête si elle revient');
  if(d.status!=='done')return av&&av.status!=='done'?baisse(0.9,'deux fois de suite pas terminé : on allège'):{kg:n(d.kg),reps:R,note:'même charge, pour la terminer'};
  if(o.leger||(d.feeling&&d.feeling<=2))return {kg:n(d.kg),reps:R,note:'même charge : on ne force pas'};
  if(!pas){ const max=x[4]?60:base*2, r=Math.min(max,R+(x[4]?5:2)); return {kg:null,reps:r,note:r>R?`+${r-R}${x[4]?' s':''} : tenu la dernière fois`:''}; }
  const plus=kbs.length?kbs.find(k=>k>d.kg):d.kg+pas;
  if(!plus)return {kg:d.kg,reps:Math.min(20,R+2),note:'kettlebell la plus lourde : on monte les répétitions'};
  if((plus-d.kg)/d.kg<=0.1||R>=base+4)return {kg:plus,reps:base,note:`+${coFr(plus-d.kg)} kg : ${R} répétitions tenues la dernière fois`};
  return {kg:d.kg,reps:R+2,note:'deux répétitions de plus avant de monter la charge'}; }
// Revenir après quatre semaines sans rien : trois semaines à deux séances de vingt
// minutes. Reprendre au rythme d'avant est ce qui fait lâcher une deuxième fois.
function coReprise(logs,auj){ const f=logs.filter(l=>coFait(l)&&l.date<auj).map(l=>l.date).sort(); let i=f.length-1; if(i<0)return null;
  if(jvEcart(f[i],auj)>=28)return {trou:jvEcart(f[i],auj),semaine:1}; while(i>0&&jvEcart(f[i-1],f[i])<28)i--;
  return i&&jvEcart(f[i],auj)<21?{trou:jvEcart(f[i-1],f[i]),semaine:Math.floor(jvEcart(f[i],auj)/7)+1}:null; }
// Les jours de séance ; pendant la reprise, les deux les plus espacés.
function coJoursDe(p,logs,auj){ const l=p.jours.slice().sort(); if(l.length<3||!coReprise(logs,auj))return l; let b=[l[0],l[1]], m=0;
  l.forEach((x,i)=>l.slice(i+1).forEach(y=>{ const e=Math.min(y-x,7-y+x); if(e>m){ m=e; b=[x,y]; } })); return b; }
// Dans quel état on arrive : le sommeil, les signes de la nuit, le dernier ressenti, la régularité.
function coForme(o){
  const auj=o.auj, f=o.logs.filter(l=>coFait(l)&&l.date<auj).sort((a,b)=>a.date.localeCompare(b.date)), der=f[f.length-1], trou=der?jvEcart(der.date,auj):null, r=[];
  const rec=f.filter(l=>jvEcart(l.date,auj)<14), avant=f[f.length-rec.length-1];
  const rep=coReprise(o.logs,auj), reprise=!!rep||!rec.length||(rec.length<3&&(!avant||jvEcart(avant.date,rec[0].date)>=28));
  if(reprise)r.push(!der?'Première séance : on pose les charges.':rep&&trou>=28?`${trou} jours sans séance : trois semaines à deux séances de vingt minutes, puis on remonte.`:rep?`Reprise, semaine ${rep.semaine} sur 3 : vingt minutes, deux séries.`:!rec.length?`${trou} jours sans séance : on reprend doucement.`:`Reprise, séance ${rec.length+1} : encore deux séries.`);
  const nuits=(o.sommeil||[]).filter(n=>jvEcart(n[0],auj)>=0&&jvEcart(n[0],auj)<3&&coNb(n[1])>0), nuit=nuits.filter(n=>n[0]===auj)[0], moy=nuits.length>1?nuits.reduce((t,n)=>t+coNb(n[1]),0)/nuits.length:0; let leger=false;
  if(nuit&&coNb(nuit[1])<5.5){ leger=true; r.push(`Nuit courte (${coFr(coNb(nuit[1]))} h) : une série de moins.`); }
  else if(moy&&moy<5.8){ leger=true; r.push(`${coFr(moy)} h de sommeil en moyenne sur ${nuits.length} nuits : une série de moins.`); }
  // Le corps parle avant la fatigue : deux signes ensemble allègent ; avec de la température en plus, la séance attend.
  const sg=o.jours&&o.jours.length?saSignes(o.jours,auj):null, repos=!!(sg&&sg.chaud);
  if(sg&&sg.alerte){ leger=true; const t=sg.signes.join(', '); r.unshift(`${t[0].toUpperCase()+t.slice(1)} : ${repos?'repos ou marche aujourd\'hui, la séance attendra':'ton corps récupère mal, une série de moins'}.`); }
  else if(sg&&sg.vert&&!leger&&!reprise)r.push('Cœur au calme cette nuit : bon jour pour pousser un peu.');
  if(der&&trou<=3&&der.feeling>0&&der.feeling<=2){ leger=true; r.push('La dernière séance t\'a vidé : on lève le pied.'); }
  const prevues=(o.plans||[]).filter(p=>!/repos/i.test(p.type)&&p.date<auj&&jvEcart(p.date,auj)<=21).sort((a,b)=>a.date.localeCompare(b.date)).slice(-2);
  const lachees=prevues.length===2&&prevues.every(p=>!o.logs.some(l=>l.date===p.date&&l.status==='done'));
  if(lachees)r.push('Deux séances de suite pas terminées : format court, vingt minutes.');
  return {niveau:reprise?'reprise':leger?'legere':'pleine',leger,repos,series:reprise||leger?2:3,minutes:lachees||rep?20:0,raisons:r}; }
// Combien de mouvements et de séries tiennent dans le temps donné : 90 s pour
// s'installer et faire une série légère, puis 80 s par série, enchaînées par deux.
const coDuree=(n,s)=>n*(90+80*s)/60;
// Plus de mouvements d'abord ; une quatrième série seulement s'il reste du temps.
function coFormat(minutes,maxS){ let b=[2,2]; for(let n=2;n<=5;n++)for(let s=2;s<=maxS;s++){ const v=n*Math.min(s,3), w=b[0]*Math.min(b[1],3); if(coDuree(n,s)<=minutes&&(v>w||(v===w&&(n>b[0]||(n===b[0]&&s>b[1])))))b=[n,s]; } return b; }
function coLettre(plans,avant){ const l=plans.filter(p=>p.date<avant&&/^Séance [ABC]\b/.test(p.title||'')).sort((a,b)=>a.date.localeCompare(b.date)).pop(); return l?'ABC'[('ABC'.indexOf(l.title[7])+1)%3]:'A'; }
// Une séance complète, au format que l'appli sait lire.
function coSeance(o){
  const p=coProfil(o.p), lieu=o.lieu||p.lieu, h=coHisto(o.logs), forme=o.forme||coForme(o), lettre=o.lettre||coLettre(o.plans||[],o.auj), S=CO_SEANCES[lieu]||CO_SEANCES.maison, mod=S['ABC'.indexOf(lettre)]||S[0];
  const max=Math.min(o.minutes||99,forme.minutes||99,p.minutes||30), [n,s]=coFormat(max,forme.series<3||o.leger?2:4), leger=forme.leger||!!o.leger;
  const mat=lieu==='machines'?['machines','corps']:['corps'].concat(p.maison), non=jvPlat(p.eviter).split(/[,;\n]+/).map(x=>x.trim()).filter(x=>x.length>2);
  // Écarté : ce que tu ne veux pas faire, et ce qui a gêné deux fois de suite.
  const exclu=id=>{ const x=CO_EXOS[id], c=coCle(x[0]), g=h.filter(e=>e.cle===c).slice(-2); return mat.indexOf(x[1])<0||non.some(m=>c.indexOf(m)>=0||jvPlat(coGroupe(x[0])[0])===m)||(g.length===2&&g.every(e=>e.gene)&&jvEcart(g[1].date,o.auj)<21); };
  const pris=[]; mod[2].forEach(id=>{ if(pris.length>=n)return; let x=id; if(exclu(x)||pris.indexOf(x)>=0){ const g=coGroupe(CO_EXOS[id][0])[0]; x=Object.keys(CO_EXOS).filter(k=>coGroupe(CO_EXOS[k][0])[0]===g&&!exclu(k)&&pris.indexOf(k)<0&&mod[2].indexOf(k)<0)[0]; } if(x)pris.push(x); });
  let neufs=0; const notes=[], ligne=id=>{ const x=CO_EXOS[id], c=coCharge(x,h,o.auj,{leger,kb:p.kb}); if(c.note&&!c.neuf)notes.push(`${x[0]} : ${c.note}`); else if(c.neuf&&!c.kg)neufs++; return `- ${x[0]} **${s}×${c.reps}${x[4]||''}**${c.kg?` @${c.kg}kg`:''}`; };
  const L=[]; for(let i=0;i<pris.length;i+=2){ const duo=pris.slice(i,i+2); L.push(duo.length>1?`# Duo ${i/2+1} — enchaîne les deux, puis 60 s de repos`:'# Pour finir — 45 s de repos'); duo.forEach(id=>L.push(ligne(id))); }
  if(neufs)notes.push(`${neufs>1?neufs+' charges':'Une charge'} à trouver : garde deux ou trois répétitions de marge.`);
  return {date:o.auj,type:lieu==='machines'?'Muscu':'Mixte',duration:Math.ceil(coDuree(pris.length,s)),title:`Séance ${lettre} — ${mod[1]}`,content:L.join('\n'),bonus:coBonus(o.auj,p,o.pas),notes,raisons:forme.raisons}; }
// Le bonus du jour : court, et la marche part de ce que tu fais déjà.
function coBonus(date,p,pas){ const j=jvJourSem(date), but=pas?Math.min(9000,Math.ceil((pas+500)/500)*500):0;
  if(j%2===0||!but)return j===0?'Étirements 10 min':p.maison.indexOf('rameur')>=0&&p.jours.indexOf(j)<0?'Rameur 10 min, à une allure où tu peux parler':'Marche 15 min après un repas';
  return `Marche : ${String(but).replace(/(\d)(\d{3})$/,'$1 $2')} pas dans la journée`; }
// Les jours vides d'une semaine. Ce qui est déjà prévu ne bouge pas.
function coSemaine(o){ const p=coProfil(o.p), out=[], pris=(o.plans||[]).slice(), forme=o.forme||coForme(o);
  for(let i=0;i<(o.n||7);i++){ const date=jvPlus(o.de||o.auj,i); if(pris.some(x=>x.date===date))continue;
    const s=coJoursDe(p,o.logs,date).indexOf(jvJourSem(date))>=0?coSeance(Object.assign({},o,{auj:date,plans:pris,forme})):{date,type:'Repos',duration:0,title:'Repos',content:'',bonus:coBonus(date,p,o.pas)};
    pris.push(s); out.push(s); } return out; }
// Une séance vient d'être notée : les suivantes reprennent les bonnes charges.
function coReviser(contenu,logs,date,o){ const h=coHisto(logs);
  return String(contenu||'').split('\n').map(l=>{ if(!/^\s*[-•*]\s/.test(l))return l; const c=coCle(l.replace(/^\s*[-•*]\s/,'')), d=h.filter(e=>e.cle===c&&e.kg).pop(), sc=coSchema(l); if(!d||!sc.reps||(o&&o.cles&&o.cles.indexOf(c)<0))return l;
    const x=Object.keys(CO_EXOS).map(k=>CO_EXOS[k]).filter(e=>coCle(e[0])===c)[0]||[coNom(l),'machines',sc.reps,2.5], n=coCharge(x,h,date,o); if(!n.kg)return l;
    l=l.replace(/(\d+\s*[x×]\s*)\d+/,'$1'+n.reps); return /@\s*[\d.,]+\s*kg/i.test(l)?l.replace(/@\s*[\d.,]+\s*kg/i,`@${n.kg}kg`):`${l} @${n.kg}kg`; }).join('\n'); }
// Séries par groupe sur sept jours : quatre au moins, c'est le repère retenu.
function coCouverture(logs,auj){ const s={}; CO_GROUPES.forEach(g=>{ s[g]=0; });
  coHisto(logs).forEach(e=>{ const j=jvEcart(e.date,auj), g=coGroupe(e.cle); if(j<0||j>6||!g||(e.status!=='done'&&e.status!=='partial'))return; const n=(e.series||3)*(e.status==='done'?1:0.5); s[g[0]]+=n; g[1].forEach(k=>{ s[k]+=n/2; }); }); return s; }

// ── Le poids et les besoins ──
// La droite qui passe au mieux dans les pesées : un kilo d'eau ne compte pas.
function coTendance(points,auj,jours){
  const l=points.filter(p=>coNb(p[1])>0&&p[0]<=auj).sort((a,b)=>a[0].localeCompare(b[0])), d=l[l.length-1]; if(!d)return null;
  const v=l.filter(p=>jvEcart(p[0],auj)<=(jours||42)), r={poids:coNb(d[1]),le:d[0],vieux:jvEcart(d[0],auj),parSemaine:null,n:v.length}; if(v.length<3||jvEcart(v[0][0],v[v.length-1][0])<10)return r;
  const x=v.map(p=>jvEcart(v[0][0],p[0])), y=v.map(p=>coNb(p[1])), mx=x.reduce((a,b)=>a+b,0)/x.length, my=y.reduce((a,b)=>a+b,0)/y.length;
  const pente=x.reduce((t,a,i)=>t+(a-mx)*(y[i]-my),0)/x.reduce((t,a)=>t+(a-mx)*(a-mx),0);
  r.parSemaine=Math.round(pente*700)/100; r.poids=Math.round((my+pente*(x[x.length-1]-mx))*10)/10; return r; }
function coArrivee(poids,parSemaine,cible,auj){ const e=cible-poids; if(!cible||!parSemaine||e*parSemaine<=0)return null; const s=e/parSemaine; return s>260?null:jvPlus(auj,Math.round(s*7)); }
// Dépense au repos par Mifflin-St Jeor, puis l'activité réelle (pas, séances).
// Des garde-fous : jamais sous 1 500 ou 1 200 kcal, jamais plus de 0,75 kg par
// semaine, et pas de déficit pour un mineur ou un poids déjà bas.
function coBesoins(p,o){
  const kg=+o.poids, m=(+p.taille||0)/100, age=+o.auj.slice(0,4)-(+p.naissance||0); if(!kg||!m||!p.naissance||!p.sexe)return null;
  const repos=Math.round(10*kg+625*m-5*age+(p.sexe==='h'?5:-161)), pas=+o.pas||0, s=+o.seances||0, act=pas>=7500&&s>=3?1.55:pas>=5000||s>=1?1.375:1.2, dep=Math.round((o.mesure||repos*act)/10)*10;
  const imc=kg/m/m, bloque=age<18?'Moins de 18 ans : pas de déficit sans l\'avis d\'un médecin.':imc<20?'Ton poids est déjà bas : pas de déficit proposé.':'', perte=p.objectif==='perte'&&!bloque;
  const veut=perte?Math.min(+p.rythme||0.5,0.75)*1100:p.objectif==='prise'?-250:0, plancher=p.sexe==='h'?1500:1200, kcal=Math.max(plancher,Math.round((dep-veut)/50)*50);
  const ref=Math.min(kg,+p.cible&&+p.cible<kg?Math.max(+p.cible,20*m*m):Math.max(25*m*m,Math.min(kg,27*m*m)));
  return {repos,depense:dep,mesuree:!!o.mesure,kcal,prot:Math.round(ref*1.6/5)*5,imc:Math.round(imc*10)/10,parSemaine:Math.round((dep-kcal)/11)/100,bloque,plancher:kcal===plancher&&dep-veut<plancher}; }
const coPasMoyens=(pts,auj)=>{ const l=pts.filter(p=>jvEcart(p[0],auj)>0&&jvEcart(p[0],auj)<=14); return l.length>3?Math.round(l.reduce((t,p)=>t+p[1],0)/l.length):0; };
// Tout réuni : la pesée lissée, l'activité des quatre dernières semaines, la dépense mesurée si elle existe.
function coCible(o){ const t=coTendance(o.poids,o.auj); if(!t)return null; const s=o.logs.filter(l=>coFait(l)&&jvEcart(l.date,o.auj)>=0&&jvEcart(l.date,o.auj)<28).length/4, x={auj:o.auj,poids:t.poids,pas:coPasMoyens(o.pas,o.auj),seances:s}, b=coBesoins(o.p,x); if(!b)return null;
  const m=coDepense(coJours(o.repas),o.poids,o.auj,b.repos); return m?coBesoins(o.p,Object.assign(x,{mesure:m})):b; }
// Ce que ton corps dépense vraiment : ce que tu as mangé, corrigé du poids perdu.
function coDepense(jours,points,auj,repos){ const v=Object.keys(jours).filter(j=>jvEcart(j,auj)>0&&jvEcart(j,auj)<=28&&jours[j].kcal>=1000), t=coTendance(points,auj,28); if(v.length<14||!t||t.parSemaine===null||t.n<4||!repos)return null;
  const d=v.reduce((s,j)=>s+jours[j].kcal,0)/v.length-t.parSemaine*1100; return d>repos*1.05&&d<repos*2.3?Math.round(d):null; }

// ── Les repas ──
// Mots reconnus : libellé : kcal et protéines pour 100 g : une part (g) : « p » si elle se compte à la pièce.
// Valeurs moyennes arrondies, pour situer un repas ; pas pour peser au gramme.
const CO_ALIMENTS=`oeuf|omelette:Œuf:140:12.7:55:p
blanc de poulet|escalope de poulet|poulet:Poulet:150:29:130
dinde:Dinde:130:29:130
jambon:Jambon blanc:115:20:45:p
steak hache|steak|boeuf|bavette|entrecote:Bœuf:190:26:125
porc|roti:Porc:200:27:130
veau:Veau:160:29:130
canard|magret:Canard:200:26:130
saucisse|merguez|chipolata:Saucisse:290:15:60:p
lardon|bacon:Lardons:270:16:40
saumon:Saumon:205:21:130
thon|sardine|maquereau:Poisson en boîte:150:25:100
cabillaud|colin|poisson|lieu|merlu:Poisson blanc:95:21:140
crevette:Crevettes:95:20:100
tofu:Tofu:130:14:120
lentille:Lentilles:120:9:200
pois chiche|houmous:Pois chiches:150:8:150
haricot vert:Haricots verts:30:2:200
haricot rouge|haricot blanc|haricot:Haricots secs:115:8:150
riz:Riz cuit:140:3:180
pate|spaghetti|coquillette|nouille:Pâtes cuites:150:5.3:200
pomme de terre|patate:Pommes de terre:80:2:200
puree:Purée:100:2:200
frite:Frites:290:3.5:150
semoule|quinoa|boulgour|ble:Semoule, blé:145:5:180
pain au chocolat|chocolatine:Pain au chocolat:420:8:70:p
croissant:Croissant:420:8:60:p
pain|baguette|tartine|biscotte:Pain:260:9:40:p
flocon d'avoine|avoine|porridge:Flocons d'avoine:370:13:50
cereale|muesli|granola:Céréales:390:8:45
skyr:Skyr:60:10:150:p
fromage blanc|petit suisse:Fromage blanc:75:7.5:150
yaourt|yogourt:Yaourt:65:4:125:p
lait:Lait:47:3.3:200
mozzarella|burrata:Mozzarella:240:17:60
fromage|comte|emmental|camembert|feta|raclette:Fromage:350:23:30
shaker|whey|proteine en poudre:Shaker de protéines:380:78:30:p
barre proteinee:Barre protéinée:370:33:50:p
barre:Barre de céréales:420:6:25:p
banane:Banane:90:1.1:120:p
avocat:Avocat:170:1.7:150:p
pomme|poire|peche|orange|kiwi|clementine|fruit:Fruit:55:0.6:140:p
fraise|framboise|myrtille|raisin|melon|pasteque|ananas:Fruits:50:0.7:150
compote:Compote:70:0.3:100:p
salade de fruit:Salade de fruits:60:0.6:150
salade|crudite|concombre:Salade, crudités:20:1.2:120
soupe|veloute:Soupe:40:1.2:300
legume|brocoli|courgette|carotte|tomate|epinard|chou|poivron|ratatouille|champignon|poireau|aubergine:Légumes:35:2:200
huile:Huile:900:0:10
beurre de cacahuete:Beurre de cacahuète:620:25:20
beurre:Beurre:745:0.7:10
mayonnaise|sauce:Sauce:400:1:20
amande|noix|cacahuete|noisette|cajou:Fruits à coque:620:20:30
chocolat:Chocolat:545:6:20
biscuit|cookie|gateau sec:Biscuit:480:6:15:p
gateau|tarte|brownie|crepe|dessert:Dessert:350:5:90:p
glace|sorbet:Glace:200:3:100
bonbon:Bonbons:380:1:30
chips:Chips:540:6:30
pizza:Pizza:240:10:350:p
burger|hamburger:Burger:250:13:220:p
kebab|tacos:Kebab, tacos:220:12:380:p
sandwich|wrap|panini:Sandwich:250:11:200:p
croque:Croque-monsieur:270:14:150:p
sushi|maki:Sushi:150:6:30:p
ramen|pho|bo bun:Bol de nouilles:95:5:500:p
couscous|paella|tajine|chili|curry|risotto:Plat complet:150:8:400:p
lasagne|gratin|hachis|moussaka|quiche:Plat au four:170:9:300:p
cafe|the|tisane:Café, thé:2:0.1:150:p
soda|coca|limonade:Soda:42:0:330:p
jus:Jus de fruit:45:0.6:200
vin:Vin:83:0.1:125:p
biere:Bière:43:0.4:330:p
miel|confiture|nutella:Miel, confiture:330:1:20
sucre:Sucre:400:0:5:p`.split('\n').map(l=>{ const c=l.split(':'); return {mots:c[0].split('|'),nom:c[1],kcal:+c[2],prot:+c[3],part:+c[4],piece:c[5]==='p'}; });
// Les noms, du plus long au plus court : « pain au chocolat » passe avant « pain ».
const CO_MOTS=CO_ALIMENTS.reduce((t,a)=>t.concat(a.mots.map(m=>[m,a])),[]).sort((a,b)=>b[0].length-a[0].length);
const CO_CREUX=/^(de|du|des|la|le|les|un|une|au|aux|et|avec|en|sur|sans|puis|plus|a|l|d|j|ai|mange|petit|petite|grand|grande|gros|grosse|bol|assiette|verre|tasse|tranches?|parts?|portions?|poignee|cuilleres?|cantine|resto|maison|nature|cuit|cuite|grille|grillee|vapeur|blanc|vert|verte|noir|complet|complete|midi|soir|matin|gouter|repas|dejeuner|diner|moitie|demi|demie|g|gr|kg|ml|cl)$/;
function coAliments(texte){
  let t=' '+jvPlat(texte).replace(/œ/g,'oe').replace(/\bun demi\b|\bune demie?\b|\bdemi-?e?\b|\b1\/2\b/g,'0.5').replace(/\s+/g,' ')+' '; const out=[];
  // On repère tous les aliments, puis on lit la quantité écrite juste avant, ou juste après (« riz 200 g »).
  const vus=[]; CO_MOTS.forEach(([m,a])=>{ const x=new RegExp('(^|[^a-z])('+m.split(' ').join('s? ')+'(?:s|x|es)?)(?![a-z])','g'); let r; while((r=x.exec(t))){ const i=r.index+r[1].length, f=i+r[2].length; if(!vus.some(v=>i<v.f&&f>v.i))vus.push({i,f,a}); x.lastIndex=f; } });
  vus.sort((a,b)=>a.i-b.i); const mots=JV_NOMBRES, qte='(\\d+(?:[.,]\\d+)?|'+Object.keys(mots).join('|')+')'; let fin=0;
  const reste=[]; vus.forEach((v,k)=>{ const avant=t.slice(fin,v.i), apres=t.slice(v.f,vus[k+1]?vus[k+1].i:t.length), A=v.a; let g=0, m;
    if((m=new RegExp(qte+'\\s*(kg|g|gr|grammes?|ml|cl)\\s*(?:de |d\')?(?:[a-z]+ )?$').exec(avant)))g=(mots[m[1]]||coNb(m[1]))*(m[2]==='kg'?1000:m[2]==='cl'?10:1);
    else if((m=/^\s*\(?(\d+(?:[.,]\d+)?)\s*(kg|g|gr|ml|cl)\b/.exec(apres))){ g=coNb(m[1])*(m[2]==='kg'?1000:m[2]==='cl'?10:1); v.f+=m[0].length; }
    else if((m=new RegExp('(?:^|[^a-z0-9])'+qte+'\\s*(?:(?:tranches?|parts?|portions?|bols?|verres?|tasses?|assiettes?|pots?|poignees?|boites?|petite?s?|grande?s?|grosse?s?)\\s*)*(?:de |d\')?(?:[a-z]+ )?$').exec(avant)))g=(mots[m[1]]||coNb(m[1]))*A.part;
    else g=A.part;
    if(!/\d\s*(kg|g|gr|ml|cl)/.test(avant)){ if(/\bpetite?s?\s*$/.test(avant)||/\bpetite?s? (bol|assiette|part|portion|verre)s?( de| d')?\s*$/.test(avant))g*=0.7; else if(/\b(gros|grosse|grand|grande)s?\s*$/.test(avant)||/\b(gros|grosse|grand|grande)s? (bol|assiette|part|portion|verre)s?( de| d')?\s*$/.test(avant))g*=1.4; }
    if(A.nom==='Pizza'&&/\b(parts?|tranches?) (de |d')?$/.test(avant))g/=3;                 // une part n'est pas une pizza entière
    g=Math.min(2000,g); out.push({nom:A.nom,g:Math.round(g),kcal:Math.round(A.kcal*g/100),prot:Math.round(A.prot*g/10)/10}); reste.push(avant); fin=v.f; });
  reste.push(t.slice(fin));
  // Un bout de phrase sans aucun aliment connu est signalé, jamais compté pour zéro en silence.
  const inconnus=[]; let pos=0; t.split(/[,;+\n]| et | avec /).forEach(b=>{ const i=t.indexOf(b,pos), f=i+b.length; pos=f; if(vus.some(v=>v.i<f&&v.f>i))return; const w=b.split(/[^a-z0-9']+/).filter(x=>x.length>2&&!/^\d/.test(x)&&!CO_CREUX.test(x)); if(w.length)inconnus.push(w.join(' ')); });
  return {items:out,inconnus,kcal:Math.round(out.reduce((s,x)=>s+x.kcal,0)/10)*10,prot:Math.round(out.reduce((s,x)=>s+x.prot,0))}; }
const coMoment=h=>h<11?'matin':h<15?'midi':h<18?'gouter':'soir';
function coJours(repas){ const j={}; repas.filter(r=>r.statut==='mange').forEach(r=>{ const x=j[r.date]=j[r.date]||{kcal:0,prot:0,n:0}; x.kcal+=coNb(r.kcal); x.prot+=coNb(r.prot); x.n++; }); return j; }
// Une question de sport ou d'assiette va au coach, les autres à Jarvis.
// Une question d'argent : elle va au conseiller, si l'accès aux finances est ouvert.
const fcParle=t=>/\b(argent|budget|finances?|depenses?|depenser|economis\w*|epargn\w*|abonnements?|placements?|placer|investi\w*|impots?|paie|salaire|decouvert|euros?|acheter|achats?|banque|livret|patrimoine|me permettre)\b|€/.test(jvPlat(t));
const coParle=t=>/\b(seances?|muscu\w*|sport|salle de sport|proteines?|calories?|kcal|regime|menu|manger?|entrain\w*|courbatures?|exercices?|rameur|cardio|silhouette|posture|mon physique|photos? de suivi)\b/.test(jvPlat(t));
// De quoi finir la journée : des portions simples, les plus proches de ce qui manque.
function coIdees(manque,non){ const x=jvPlat(non||'').split(/[,;\n]+/).map(s=>s.trim()).filter(s=>s.length>2);
  return [['200 g de skyr',20,'skyr'],['trois œufs',21,'oeufs'],['une boîte de thon',25,'thon'],['un shaker',23,'shaker'],['130 g de poulet',38,'poulet'],['200 g de fromage blanc',15,'fromage blanc'],['une assiette de lentilles',18,'lentilles'],['deux tranches de jambon',18,'jambon'],['150 g de poisson',31,'poisson']]
    .filter(i=>!x.some(m=>i[2].indexOf(m)>=0||m.indexOf(i[2])>=0)).sort((a,b)=>Math.abs(a[1]-manque)-Math.abs(b[1]-manque)).slice(0,4).map(i=>`${i[0]} (${i[1]} g)`); }
// ── Les cartes Pokémon ──
// « Dracaufeu 199 à 45 €, bon prix ? », « la cote de Dracaufeu 151 » : le nom, le numéro, le set, le prix. La base des prix est TCGdex, publique.
const PO_API='https://api.tcgdex.net/v2/fr';
const PO_AVIS=/\b(?:bon prix|bonne affaire|(?:ca|il|elle|le) (?:les |le |la )?(?:vaut|coup)|vaut le coup|(?:trop )?cher|correcte?|honnete|j'achete|je (?:la |le |l')?(?:prends?|achete)|(?:t'en|tu en) penses quoi|qu'en penses[- ]tu)\b/;
const PO_COTE=/^(?:(?:c'est )?(?:quoi|quelle?) (?:est )?)?(?:la |le )?(?:cote|prix|valeur) (?:de |du |d'|des )|^(?:combien|ca) (?:vaut|valent|coute|cote)\b|^cote\b|\bcombien (?:ca )?(?:vaut|coute)\b/;
const PO_CREUX=/^(?:cotes?|prix|bon|bonne|quel(?:le)?|quoi|est|la|le|les|de|du|d|des|une?|cartes?|pokemons?|a|pour|combien|vaut|valent|coute|valeur|affaire|ca|elle|il|coup|je|j|prends?|achete|l|en|penses?|tu|t|qu|trop|cher|correcte?|honnete|ok|ma|mon|mes|c|on|me|m|vend|propose|reverse|japonaise?|jap|jp|jpn|francaise?|anglaise?|numero|n|no|euros?|actuelle?|aujourd|hui|set|extension|serie|et|ou|si|bien|dois|acheter|vendre|faut)$/;
function poLire(t){ t=String(t||'').normalize('NFC').replace(/\b30 ?ans\b/i,'anniversaire'); const p=jvPlat(t), pr=/(\d+(?:[.,]\d+)?)\s*(?:€|euros?(?![a-z]))/.exec(p), cote=PO_COTE.test(p), sur=/\bpokemons?\b/.test(p)||/\bcartes?\b(?! (?:grises?|bleues?|bancaires?|vitales?|navigo|sim|cadeaux?|avantage|jeunes?|d'|de (?:credit|transport|visite|fidelite|sejour)))/.test(p), seul=pr&&!/^(?:\S+ )?(?:acheter|vendre|payer|rendre|rembourser)\b/.test(p);
  if(!cote&&!pr)return null;
  const s=pr?t.slice(0,pr.index)+' '+t.slice(pr.index+pr[0].length):t, o={nom:'',mots:[],nums:[],prix:pr?coNb(pr[1]):0,rev:/\breverse\b/.test(p),jp:/\b(?:japonaise?|jap|jpn?)\b/.test(p),sur};
  poMots(s,o); if(!o.nom)return null;
  // Sans question, « Dracaufeu 199 45 € » en est une ; « Dracaufeu 45 € à rendre à Paul » reste une tâche.
  return cote||PO_AVIS.test(p)||/\?/.test(p)||(seul&&p.indexOf(jvPlat(o.nom))===0&&o.mots.every(m=>/^(?:ex|gx|v|vmax|vstar|holo|obscur)$/.test(m)))?o:null; }
function poMots(s,o){ s.split(/[\s,;:!?«»"()]+|['’]|\.(?=\s|$)|n°/).filter(Boolean).forEach(w=>{ const x=jvPlat(w).replace(/^#/,''); let m;
    if((m=/^([a-z]{0,5}\d{1,3})(?:\/([a-z]{0,5}\d{1,3}))?$/.exec(x)))o.nums.push([m[1],m[2]||'']); else if(PO_CREUX.test(x)||!/[a-z0-9]/.test(x))return; else if(!o.nom)o.nom=w; else o.mots.push(x); }); return o; }
const poNum=n=>jvPlat(n).replace(/^([a-z]*)0+(?=\d)/,'$1'), poSet=id=>String(id).slice(0,String(id).lastIndexOf('-'));
// Les cartes du jeu mobile (A1, B2a, P-A) n'existent pas en vrai.
const poVraie=id=>!/^(?:[A-Z]\d+[a-z]?|P-[A-Z])-/.test(id);
// Parmi les cartes de ce nom, celles que la phrase désigne. sets : code → {name, off} (nombre officiel, le « 102 » de « 4/102 »).
function poFiltrer(liste,sets,o){ const nom=jvPlat(o.nom), S=c=>sets[poSet(c.id)]||{name:'',off:0}, garde=(l,f)=>{ const n=l.filter(f); return n.length?n:l; };
  let l=liste.filter(c=>poVraie(c.id)&&jvPlat(c.name).split(/[^a-z0-9]+/).indexOf(nom.split(/[^a-z0-9]+/)[0])>=0);
  o.mots.forEach(m=>{ l=garde(l,c=>(' '+jvPlat(c.name+' '+S(c).name).replace(/[^a-z0-9]+/g,' ')+' ').indexOf(' '+m+' ')>=0); });
  o.nums.forEach(([n,sur])=>{ const x=poNum(n); if(sur){ const y=+poNum(sur); l=garde(l,c=>poNum(c.localId)===x&&(!y||S(c).off===y)); return; } const s=l.filter(c=>jvPlat(S(c).name).split(/[^a-z0-9]+/).indexOf(x)>=0); l=s.length?s:garde(l,c=>poNum(c.localId)===x); });
  return l; }
// La cote d'une impression : tendance, moyennes, plus basse annonce. La reverse a les siennes.
function poCote(j,rev){ const c=j&&j.pricing&&j.pricing.cardmarket, ok=x=>Number.isFinite(x)&&x>0?Math.round(x*100)/100:0; if(!c)return null; const s=rev&&ok(c['trend-holo'])?'-holo':'';
  const o={trend:ok(c['trend'+s]),m30:ok(c['avg30'+s]),m7:ok(c['avg7'+s]),bas:ok(c['low'+s]),rev:!!s}; o.ref=o.trend&&o.m30?Math.round((o.trend+o.m30)*50)/100:o.trend||o.m30; return o.ref?o:null; }
const poEur=v=>(Math.round(v*100)/100).toFixed(v%1&&v<100?2:0).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')+'\u00a0€';
// Ce que les cartes ont coûté ce mois-ci. Une carte entre dans l'appli bien après son achat, parfois : ce qui était déjà là quand le budget a été posé (base) ne compte pas.
const poDepense=(cartes,cfg,mois)=>{ const b=(cfg||{}).base||{}; return Math.max(0,cartes.filter(c=>String(c.created_at||'').slice(0,7)===mois).reduce((s,c)=>s+coNb(c.prix),0)-(b.mois===mois?coNb(b.somme):0)); };
// Un prix demandé, face à la cote. Jamais une prévision : seulement où il se place aujourd'hui.
function poJuger(prix,c){ const r=prix/c.ref, e=poEur(Math.abs(prix-c.ref));
  if(r<0.5)return {ton:'doute',txt:`Trop beau : moins de la moitié de la cote. C'est souvent l'état, la langue ou une copie : demande des photos.`};
  if(r<0.88)return {ton:'bon',txt:`Bon prix : ${e} sous la cote.`}; if(r<=1.1)return {ton:'juste',txt:'Prix du marché.'};
  if(r<=1.3)return {ton:'cher',txt:`Un peu cher : ${e} au-dessus de la cote.`}; return {ton:'cher',txt:`Cher : ${e} au-dessus de la cote.`}; }
const poMouv=c=>{ if(!c.m7||!c.m30||c.m30<2)return ''; const p=Math.round((c.m7/c.m30-1)*100); return Math.abs(p)<12?'':`Cette semaine, elle se vend ${Math.abs(p)} % ${p>0?'plus':'moins'} cher que sur le mois.`; };
// Un code de set TCGdex et celui de pokemontcg.io, ramenés à la même écriture.
const PO_CODES={lc:'base6',bog:'bp','30th':'me55','30th-c':'me55c','swsh10.5':'pgo','sv10.5b':'zsv10pt5','sv10.5w':'rsv10pt5',cel25cc:'cel25c'};
const poCle=(set,n)=>(PO_CODES[set]||String(set).toLowerCase().replace(/^(sv|me)0/,'$1').replace(/^((?:sm|swsh)\d+)\./,'$1').replace('.','pt'))+'/'+poNum(n);
// La clé d'une carte de la collection : sa case, sinon l'adresse de son image.
function poCleDe(c){ if(c.case)return String(c.case).replace(/:[rh]$/,'').toLowerCase(); const u=String(c.image||''); let m=/images\.pokemontcg\.io\/([a-z0-9]+)\/([a-z0-9]+?)(?:_hires)?\.png/i.exec(u); if(m)return m[1].toLowerCase()+'/'+poNum(m[2]);
  m=/assets\.tcgdex\.net\/([a-z-]+)\/[^/]+\/([^/]+)\/([a-z0-9]+)(?:\/|$)/i.exec(u); return m?(m[1]==='ja'?'ja:':'')+poCle(m[2],m[3]):''; }
// Est-ce la même impression ? Par sa clé ; sans image ni case, par son nom et son numéro.
function poMeme(c,cle,nom,num){ const k=poCleDe(c); if(k)return k===cle; const x=String(num).replace(/^0+(?=\d)/,'').toLowerCase(); return jvPlat(c.nom).indexOf(jvPlat(nom).split(/[^a-z0-9]+/)[0])>=0&&new RegExp('(^|[^0-9a-z])0*'+x.replace(/[^a-z0-9]/g,'')+'($|[^0-9a-z])').test(jvPlat((c.ref||'')+' '+String(c.url||'').split('/').pop().replace(/[?].*$/,'').replace(/([a-z])(\d+)$/i,'$1 $2'))); }
// ── La santé : ce que Google Health mesure, lu de la même façon par l'appli et par le serveur ──
// Une ligne par jour, la nuit rangée au jour du réveil. dodo, profond, rem et eveil en minutes ; vfc : la variabilité
// du cœur pendant la nuit, en millisecondes ; temp : l'écart à ta température de nuit habituelle ; effort : les minutes
// où le cœur travaille. Une valeur vide n'a pas été mesurée.
const SA_CHAMPS=['date','pas','dodo','coucher','lever','profond','rem','eveil','pouls','vfc','resp','temp','effort','vo2'];
const saNb=(v,d)=>{ const p=Math.pow(10,d||0); return v===undefined||v===null||v===''||isNaN(+v)?null:Math.round(+v*p)/p; };
const saDate=d=>d&&d.year?jvIso(d.year,d.month||1,d.day||1):'';
const saJournee=(t,champ,v)=>({liste:t,filtre:t.replace(/-/g,'_')+'.date',ligne:x=>{ const o=x[champ]; return o?Object.assign({date:saDate(o.date)},v(o)):null; }});
const saSomme=(t,champ,v)=>({cumul:t,ligne:x=>{ const o=x[champ]; return o?Object.assign({date:saDate((x.civilStartTime||{}).date)},v(o)):null; }});
const SA_LECTURES={
  pas:saSomme('steps','steps',o=>({pas:saNb(o.countSum)||null})),
  sommeil:{liste:'sleep',filtre:'sleep.interval.civil_end_time'},
  poids:saSomme('weight','weight',o=>({poids:saNb(o.weightGramsAvg/1000,1)||null})),
  pouls:saJournee('daily-resting-heart-rate','dailyRestingHeartRate',o=>({pouls:saNb(o.beatsPerMinute)})),
  vfc:saJournee('daily-heart-rate-variability','dailyHeartRateVariability',o=>({vfc:saNb(o.averageHeartRateVariabilityMilliseconds)})),
  resp:saJournee('daily-respiratory-rate','dailyRespiratoryRate',o=>({resp:saNb(o.breathsPerMinute,1)})),
  temp:saJournee('daily-sleep-temperature-derivations','dailySleepTemperatureDerivations',o=>({temp:o.baselineTemperatureCelsius?saNb(o.nightlyTemperatureCelsius-o.baselineTemperatureCelsius,1):null})),
  effort:saSomme('active-zone-minutes','activeZoneMinutes',o=>({effort:(+o.sumInFatBurnHeartZone||0)+(+o.sumInCardioHeartZone||0)+(+o.sumInPeakHeartZone||0)})),
  vo2:saJournee('daily-vo2-max','dailyVo2Max',o=>({vo2:saNb(o.vo2Max,1)}))};
// Ce qu'il faut demander à Google pour une lecture, de « de » compris à « a » exclu.
function saDemande(k,de,a,page){ const l=SA_LECTURES[k], c=j=>({date:{year:+j.slice(0,4),month:+j.slice(5,7),day:+j.slice(8)}});
  return l.cumul?{chemin:l.cumul+'/dataPoints:dailyRollUp',corps:Object.assign({range:{start:c(de),end:c(a)},windowSizeDays:1,pageSize:90},page?{pageToken:page}:{})}
    :{chemin:`${l.liste}/dataPoints:reconcile?pageSize=${k==='sommeil'?25:100}&filter=${encodeURIComponent(`${l.filtre} >= "${de}"`)}${page?'&pageToken='+encodeURIComponent(page):''}`}; }
// L'heure et le jour où la nuit commence ou finit, tels que la montre les a vécus.
function saMoment(civil,instant,decalage){ if(civil&&civil.date){ const t=civil.time||{}; return {j:saDate(civil.date),h:`${String(t.hours||0).padStart(2,'0')}:${String(t.minutes||0).padStart(2,'0')}`}; }
  const d=new Date(Date.parse(instant)+(parseFloat(decalage)||0)*1000); return isNaN(d)?null:{j:d.toISOString().slice(0,10),h:d.toISOString().slice(11,16)}; }
// Une réponse de Google, versée dans la table des jours. Les siestes ne comptent pas ; deux morceaux de nuit s'additionnent.
function saRanger(k,r,jours){ const mettre=x=>{ if(!x||!x.date)return; const o=jours[x.date]=jours[x.date]||{date:x.date}; Object.keys(x).forEach(c=>{ if(x[c]!==null&&x[c]!=='')o[c]=x[c]; }); };
  if(k!=='sommeil'){ ((r&&(r.rollupDataPoints||r.dataPoints))||[]).forEach(x=>mettre(SA_LECTURES[k].ligne(x))); return jours; }
  ((r&&r.dataPoints)||[]).forEach(x=>{ const s=x.sleep; if(!s||(s.metadata||{}).nap)return; const m=+((s.summary||{}).minutesAsleep||0), v=s.interval||{}, f=saMoment(v.civilEndTime,v.endTime,v.endUtcOffset), d=saMoment(v.civilStartTime,v.startTime,v.startUtcOffset); if(!f||!(m>0))return;
    const o=jours[f.j]||{date:f.j}, ph=t=>((s.summary||{}).stagesSummary||[]).filter(y=>y.type===t).reduce((n,y)=>n+(+y.minutes||0),0), plus=(c,n)=>{ if(n)o[c]=(o[c]||0)+n; };
    plus('dodo',m); plus('profond',ph('DEEP')); plus('rem',ph('REM')); plus('eveil',+((s.summary||{}).minutesAwake||0));
    if(d&&(!o._d||d.j+d.h<o._d)){ o._d=d.j+d.h; o.coucher=d.h; } if(!o._f||f.j+f.h>o._f){ o._f=f.j+f.h; o.lever=f.h; } mettre(o); }); return jours; }
// Les lignes prêtes à ranger. Une journée portée sans effort vaut zéro, pas « inconnu ».
const saLignes=(jours,effortLu)=>Object.keys(jours).sort().map(j=>{ const o=Object.assign({},jours[j]); delete o._d; delete o._f; if(effortLu&&o.effort===undefined&&o.pas>0)o.effort=0; return o; });

// Les journées rangées, complétées par les Mesures. Une valeur saisie à la main passe avant celle de la montre.
const SA_NOTE='Google Health';
function saJoursDe(lignes,points){ const m={}; lignes.forEach(x=>{ m[x.date]=Object.assign({},x); });
  points.forEach(v=>{ const c=v.key==='pas'?'pas':v.key==='sommeil'?'dodo':'', n=coNb(v.value); if(!c||!(n>0))return; const x=m[v.date]=m[v.date]||{date:v.date}; if(v.note!==SA_NOTE||!(+x[c]>0))x[c]=c==='dodo'?Math.round(n*60):n; });
  return Object.keys(m).sort().map(k=>m[k]); }

// ── Lire une journée : toujours par rapport à toi, jamais à une norme ──
const saMin=h=>{ const m=/^(\d{1,2}):(\d{2})$/.exec(h||''); return m?+m[1]*60+ +m[2]:null; };
// Un coucher à 0 h 20 vient après un coucher à 23 h 40 : on compte depuis midi.
function saVal(x,k){ const v=x&&x[k]; if(k==='coucher'){ const m=saMin(v); return m===null?null:(m+720)%1440; } if(k==='lever')return saMin(v); return v===''||v==null||isNaN(+v)?null:+v; }
function saUsuel(jours,k,auj,n){ const l=jours.filter(x=>x.date<auj&&jvEcart(x.date,auj)<=(n||28)).map(x=>saVal(x,k)).filter(v=>v!==null); if(l.length<7)return null;
  const m=l.reduce((a,b)=>a+b,0)/l.length; return {m,e:Math.sqrt(l.reduce((a,b)=>a+(b-m)*(b-m),0)/(l.length-1)),n:l.length}; }
const saDuree=m=>{ m=Math.round(m); return m<60?m+' min':`${Math.floor(m/60)} h${m%60?' '+String(m%60).padStart(2,'0'):''}`; };
const saHeure=m=>{ m=(Math.round(m)%1440+1440)%1440; return `${Math.floor(m/60)} h${m%60?' '+String(m%60).padStart(2,'0'):''}`; };
const saMille=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
// nom, unité, sens (1 : plus haut vaut mieux ; -1 : plus bas ; 0 : ni l'un ni l'autre), écart à partir duquel on en parle
const SA_INFO={pas:['Pas','',1,800],dodo:['Sommeil','',1,25],coucher:['Coucher','',0,30],lever:['Lever','',0,30],profond:['Sommeil profond','',1,12],rem:['Sommeil paradoxal','',1,15],eveil:['Éveillé la nuit','',-1,15],pouls:['Pouls au repos',' bpm',-1,2],
  vfc:['Variabilité du cœur',' ms',1,5],resp:['Respiration',' /min',0,1],temp:['Température de nuit',' °C',0,0.4],effort:['Minutes d\'effort',' min',1,8],vo2:['Forme cardio (VO2 max)','',1,0.5]};
function saDit(k,v){ if(v===null||v===undefined)return '—'; if(k==='coucher')return saHeure(v+720); if(k==='lever')return saHeure(v); if(k==='pas')return saMille(v); if(/^(dodo|profond|rem|eveil)$/.test(k))return saDuree(v);
  return (k==='temp'&&v>0?'+':'')+String(/^(?:pouls|vfc|effort)$/.test(k)?Math.round(v):Math.round(v*10)/10).replace('.',',').replace('-','−')+SA_INFO[k][1]; }
function saComparer(jours,k,jour){ const x=jours.filter(o=>o.date===jour)[0], v=saVal(x,k), u=saUsuel(jours,k,jour), i=SA_INFO[k]; if(v===null)return null; if(!u)return {v,u:null,ecart:null,ton:''};
  const e=v-u.m, net=Math.abs(e)>=Math.max(i[3],u.e*0.5); return {v,u,ecart:e,ton:!net?'egal':!i[2]?'autre':e*i[2]>0?'bon':'moins'}; }
// Les signes de la nuit. Un seul écart ne veut rien dire ; deux ensemble, si : le corps récupère mal, ou se défend.
function saSignes(jours,auj){ const x=jours.filter(o=>o.date===auj)[0]; if(!x)return null; const L=[], b=k=>{ const u=saUsuel(jours,k,auj), v=saVal(x,k); return u&&u.n>=10&&v!==null?{v,m:u.m,e:u.e}:null; }, p=b('pouls'), v=b('vfc'), r=b('resp'), t=saVal(x,'temp');
  if(p&&p.v>=p.m+Math.max(4,1.5*p.e))L.push(`pouls au repos à ${p.v} au lieu de ${Math.round(p.m)}`);
  if(v&&v.v<=v.m-Math.max(v.m*0.15,1.5*v.e))L.push(`variabilité du cœur en baisse de ${Math.round((1-v.v/v.m)*100)} %`);
  if(r&&r.v>=r.m+Math.max(1.5,2*r.e))L.push('respiration plus rapide'); const chaud=t!==null&&t>=0.6; if(chaud)L.push(`température de nuit ${saDit('temp',t)}`);
  return {signes:L,alerte:L.length>1,chaud:chaud&&L.length>1,vert:!L.length&&!!p&&!!v&&v.v>=v.m&&p.v<=p.m+1}; }
// L'heure où se coucher : ton lever habituel d'un jour comme demain, moins ce que tu vises et le temps passé éveillé.
function saCoucher(jours,auj,but){ const we=j=>{ const n=jvJourSem(j); return n===0||n===6; }, d=we(jvPlus(auj,1)), l=jours.filter(x=>x.date<=auj&&jvEcart(x.date,auj)<=42&&we(x.date)===d&&saVal(x,'lever')!==null).map(x=>saVal(x,'lever')).sort((a,b)=>a-b); if(l.length<(d?4:6))return null;
  const lever=l[Math.floor(l.length/2)], ev=saUsuel(jours,'eveil',auj); return {lever,coucher:Math.round((lever-(but||7.5)*60-(ev?ev.m:20)+1440)%1440/5)*5}; }
// Le sommeil en retard sur sept nuits, si cinq au moins sont connues.
function saRetard(jours,auj,but){ const l=jours.filter(x=>x.date<=auj&&jvEcart(x.date,auj)<7&&saVal(x,'dodo')!==null); return l.length<5?null:Math.round(l.reduce((t,x)=>t+(but||7.5)*60-saVal(x,'dodo'),0)); }

// ── Ce qui va ensemble : une liste courte de questions, posée à tes propres journées ──
// Deux groupes de jours, douze au moins de chaque côté, et un écart que le hasard explique mal. Cela montre
// que deux choses vont ensemble, pas que l'une cause l'autre. s : {jours, taches, humeur, seances} par date.
const SA_PAIRES=[['dodo',0,'humeur'],['dodo',0,'taches',1],['dodo',0,'pas',1],['dodo',0,'effort'],['coucher',0,'dodo'],['coucher',0,'vfc'],['pas',1,'dodo'],['pas',1,'profond'],['effort',1,'vfc'],['seance',1,'dodo'],['seance',1,'vfc'],['seance',0,'humeur'],['pas',0,'humeur'],['pouls',0,'humeur']];
const SA_SI={dodo:v=>`Après une nuit de ${saDuree(v)} ou plus`,coucher:v=>`Au lit après ${saHeure(v+720)}`,pas:(v,r)=>r?`Le lendemain d'une journée à ${saMille(v)} pas ou plus`:`Les jours à ${saMille(v)} pas ou plus`,effort:v=>`Le lendemain d'un effort de ${Math.round(v)} min ou plus`,seance:(v,r)=>r?'Le lendemain d\'une séance':'Les jours de séance',pouls:v=>`Avec un pouls au repos à ${Math.round(v)} ou plus`};
const SA_ALORS={humeur:'humeur',taches:'tâches faites',pas:'pas',effort:'minutes d\'effort',dodo:'de sommeil',profond:'de sommeil profond',vfc:'de variabilité du cœur'};
const saValS=(s,k,j)=>{ if(k==='seance')return s.seances&&s.seances[j]?1:0; if(k==='humeur'||k==='taches'){ const t=s[k]||{}; return t[j]===undefined?null:+t[j]; } return saVal(s.par[j],k); };
const saMoy=l=>l.reduce((a,b)=>a+b,0)/l.length, saVar=l=>{ const m=saMoy(l); return l.reduce((a,b)=>a+(b-m)*(b-m),0)/(l.length-1); };
// L'écart entre deux groupes : sa taille, et sa solidité.
function saEcart(a,b,min){ if(a.length<min||b.length<min)return null; const va=saVar(a), vb=saVar(b), sd=Math.sqrt((va+vb)/2), e=saMoy(a)-saMoy(b); if(!(sd>0))return null; return {d:e/sd,t:e/Math.sqrt(va/a.length+vb/b.length),a:saMoy(a),b:saMoy(b),na:a.length,nb:b.length}; }
function saPistes(s,auj){ const par={}, out=[]; (s.jours||[]).forEach(x=>{ par[x.date]=x; }); const S=Object.assign({},s,{par}), J=[]; for(let i=120;i>=1;i--)J.push(jvPlus(auj,-i));
  SA_PAIRES.forEach(q=>{ const [x,retard,y,ouvres]=q, l=J.filter(j=>!ouvres||[0,6].indexOf(jvJourSem(j))<0&&!jvFerie(j)).map(j=>[saValS(S,x,jvPlus(j,-retard)),saValS(S,y,j)]).filter(p=>p[0]!==null&&p[1]!==null); if(l.length<24)return;
    const tri=l.map(p=>p[0]).sort((a,b)=>a-b), m=x==='seance'?1:tri[Math.floor(tri.length/2)], r=saEcart(l.filter(p=>p[0]>=m).map(p=>p[1]),l.filter(p=>p[0]<m).map(p=>p[1]),12);
    if(r&&Math.abs(r.d)>=0.5&&Math.abs(r.t)>=3)out.push(Object.assign(r,{x,y,m,texte:`${SA_SI[x](m,retard)} : ${saDitS(y,r.a)}, contre ${y==='humeur'||y==='taches'?coFr(Math.round(r.b*10)/10):saDit(y,r.b)} les autres fois`})); });
  return out.sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)); }
const saDitS=(k,v)=>k==='humeur'?`humeur à ${String(Math.round(v*10)/10).replace('.',',')}`:k==='taches'?`${String(Math.round(v*10)/10).replace('.',',')} tâche${v>=2?'s':''} faite${v>=2?'s':''}`:`${saDit(k,v)} ${SA_ALORS[k]||''}`.trim();

// ── Le cap : trois habitudes au plus, pendant deux semaines ──
// Tout suivre, c'est ne rien suivre. du(frequence,jour) dit si l'habitude est prévue ce jour-là.
const CAP_JOURS=14;
function capEtat(cap,habitudes,coches,auj,du){ if(!cap||!cap.de||!(cap.ids||[]).length||auj<cap.de)return null; const fin=jvPlus(cap.de,CAP_JOURS-1), l=[];
  cap.ids.forEach(id=>{ const h=habitudes.filter(x=>String(x.id)===String(id))[0]; if(!h)return; let d=0, f=0; for(let j=cap.de;j<=(auj<fin?auj:fin);j=jvPlus(j,1)){ if(!du(h.frequency,j))continue; const ok=coches.some(c=>String(c.habit_id)===String(id)&&c.date===j); if(j===auj&&!ok)continue; d++; if(ok)f++; } l.push({id:String(id),titre:h.title,du:d,fait:f}); });
  const t=k=>l.reduce((n,x)=>n+x[k],0); return l.length?{jour:Math.min(CAP_JOURS,jvEcart(cap.de,auj)+1),de:cap.de,fin,fini:auj>fin,l,du:t('du'),fait:t('fait')}:null; }
// Ce qui a bougé pendant le cap, face aux 28 jours d'avant. Seulement les écarts nets.
function capEffets(s,cap){ const par={}; (s.jours||[]).forEach(x=>{ par[x.date]=x; }); const S=Object.assign({},s,{par}), pr=(k,de,n)=>{ const l=[]; for(let i=0;i<n;i++){ const v=saValS(S,k,jvPlus(de,i)); if(v!==null)l.push(v); } return l; };
  return ['dodo','humeur','pas','vfc','pouls'].map(k=>{ const r=saEcart(pr(k,cap.de,CAP_JOURS),pr(k,jvPlus(cap.de,-28),28),8); return r&&Math.abs(r.d)>=0.5&&Math.abs(r.t)>=2?{k,texte:`${k==='humeur'?'Humeur':SA_INFO[k][0]} : ${k==='humeur'?coFr(Math.round(r.a*10)/10):saDit(k,r.a)} pendant, ${k==='humeur'?coFr(Math.round(r.b*10)/10):saDit(k,r.b)} avant`}:null; }).filter(Boolean); }
// ── Le menu « / », le même dans Telegram et dans le chat de l'appli ──
const JV_MENU=[['jour','Ma journée'],['taches','Mes tâches du jour'],['semaine','Ma semaine'],['seance','Ma séance'],['repas','Mon assiette'],['habitudes','Cocher mes habitudes'],['objectifs','Mes objectifs'],['carnet','Ce que tu as retenu de moi'],['aide','Ce que je peux te dire'],['etat','L\'état du serveur']];

// ── Un jour écrit à la main : « hier », « 12/03/2026 », « 14 mars », « lundi » ──
// Sans année, le plus récent déjà passé. Rien de reconnu : une chaîne vide.
function jvJourLu(q,auj){
  const p=jvPlat(String(q).trim()).replace(/\s+/g,' ').replace(/^le /,''), brut=String(q).trim().toLowerCase(); let m;
  if(/^(aujourd'?hui|auj)$/.test(p))return auj; if(p==='hier')return jvPlus(auj,-1); if(p==='avant-hier'||p==='avant hier')return jvPlus(auj,-2); if(p==='demain')return jvPlus(auj,1);
  const jour=(a,mo,j)=>{ const an=a?+(a.length===2?'20'+a:a):+auj.slice(0,4); if(!jvValide(an,mo,j))return ''; const x=jvIso(an,mo,j); return a||x<=auj?x:jvValide(an-1,mo,j)?jvIso(an-1,mo,j):''; };
  if((m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(brut)))return jour(m[1],+m[2],+m[3]);
  if((m=/^(?:le )?(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{4}|\d{2}))?$/.exec(brut)))return jour(m[3],+m[2],+m[1]);
  if((m=/^(?:[a-z]+di |dimanche )?(\d{1,2}|1er) ([a-z]{3,9})(?: (\d{4}))?$/.exec(p))){ const k=JV_MOIS.findIndex(x=>x.startsWith(m[2])); return k<0?'':jour(m[3],k+1,parseInt(m[1],10)); }
  if((m=/^(dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi)(?: dernier)?$/.exec(p))){ const k=JV_JOURS.indexOf(m[1]); for(let i=1;i<8;i++)if(jvJourSem(jvPlus(auj,-i))===k)return jvPlus(auj,-i); }
  return ''; }

// ── Une clé secrète collée par erreur ──
// Un jeton Telegram, Claude, Google ou GitHub, ou une longue suite d'un seul tenant qui mêle minuscules,
// majuscules et chiffres. Une adresse web n'en est pas une. Rend le texte sans la clé, ou '' s'il n'y en a pas.
const JV_CLES=/(?:sk-[A-Za-z]|GOCSPX-|ya29\.|AIza|gh[pousr]_|github_pat_|xox[abprs]-)[\w.\-]{12,}|\d{8,10}:[\w\-]{30,}/g;
function jvSansCle(txt){ let n=0; const t=String(txt==null?'':txt).split(/(\s+)/).map(m=>{ if(/^\S*https?:\/\//.test(m))return m; const x=m.replace(JV_CLES,()=>{ n++; return '(clé masquée)'; }); if(x!==m)return x;
  return m.replace(/[A-Za-z0-9_\-]{32,}/g,k=>/[a-z]/.test(k)&&/[A-Z]/.test(k)&&/\d/.test(k)?(n++,'(clé masquée)'):k); }).join(''); return n?t:''; }

// ── Une dépense, des nouvelles d'un proche, une idée de cadeau ──
// Le doute profite à la tâche : « payer 45 € » reste une chose à faire, « payé 45 € cantine » est une dépense.
// proches : [{id, nom}]. Rend null si la phrase dit autre chose.
function jvEnPlus(txt,o){
  const brut=String(txt||'').normalize('NFC').replace(/\s+/g,' ').trim(), p=jvPlat(brut), auj=o.auj; let m; if(!brut||/[?#@]|!!/.test(brut))return null;
  const fin=t=>brut.slice(brut.length-t.length), propre=t=>t.replace(/^[\s,:]+|[\s,:.]+$/g,'').replace(/^./,c=>c.toUpperCase());
  // La date, si elle termine la phrase : « hier », « lundi », « le 12/12 ».
  const dater=t=>{ const w=t.split(' '); for(let n=Math.min(4,w.length-1);n>0;n--){ const j=jvJourLu(w.slice(-n).join(' '),auj); if(j)return j>auj?null:[w.slice(0,-n).join(' '),j]; } return [t,auj]; };
  const cle=t=>jvPlat(String(t||'').trim()), proche=t=>{ const k=cle(t), l=o.proches||[], e=l.filter(x=>cle(x.nom)===k); if(e.length)return e.length===1?e[0]:null; const f=l.filter(x=>cle(x.nom).split(' ')[0]===k); return f.length===1?f[0]:null; };
  if((m=/^(?:idees? (?:de )?)?cadeau (?:pour )?(.+?)\s*:\s*(.+)$/.exec(p))){ const x=proche(brut.slice(p.indexOf(m[1],p.indexOf('cadeau')+6)).slice(0,m[1].length)); return x&&{type:'cadeau',id:x.id,nom:x.nom,titre:propre(fin(m[2]))}; }
  if((m=/^(?:j'ai )?(?:vu|appele|parle (?:a|avec)|eu|dine avec|dejeune avec|eu des nouvelles de) (.+)$/.exec(p))){ const d=dater(fin(m[1])), x=d&&proche(d[0].replace(/\s+au t[eé]l[eé]phone$/i,'')); if(x)return {type:'nouvelles',id:x.id,nom:x.nom,titre:x.nom,date:d[1]}; }
  const N="(\\d{1,6}(?:[.,]\\d{1,2})?)", EU="\\s*(€|euros?\\b)", OU="(?:(?:chez|aux?|a la|a|pour|en|du|de la|de) )?";
  const verbe=(/^(?:j['’]ai )?(d[ée]pens[ée]|d[ée]pense|payé|réglé|acheté|reçu)\b/i.exec(brut)||/^(?:j['’]ai )?(d[ée]pens[ée]|payé|réglé|acheté|reçu)(?=[\s:])/i.exec(brut)||[])[0], reste=verbe?fin(p.slice(verbe.length)).replace(/^[\s:]+/,''):brut, q=jvPlat(reste);
  let mt=null, quoi='';
  if((m=new RegExp('^(?:de )?'+N+'(?:'+EU+')?\\s+'+OU+'(.+)$').exec(q))){ if(!m[2]&&!(verbe&&(/[.,]/.test(m[1])||/^d/i.test(verbe))))return null; mt=m[1]; quoi=reste.slice(reste.length-m[3].length); }
  else if(verbe&&(m=new RegExp('^'+OU+'(.+?)\\s+(?:pour |a )?'+N+EU+'(\\s.+)?$').exec(q))){ mt=m[2]; const i=q.length-m[0].length+m[0].indexOf(m[1]); quoi=reste.slice(i,i+m[1].length)+(m[4]?reste.slice(reste.length-m[4].length):''); }
  if(mt===null)return null;
  const d=dater(quoi); if(!d||!d[0].trim()||(!verbe&&new RegExp('\\b('+JV_JOURS.join('|')+'|demain)\\b').test(jvPlat(quoi))))return null;
  const v=+mt.replace(',','.'); return v?{type:'depense',titre:propre(d[0]),montant:/re[çc]u$/i.test(verbe||'')?v:-v,date:d[1]}:null; }
// ── Fin du bloc commun ──
