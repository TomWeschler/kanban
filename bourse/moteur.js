// ════════════════════════════════════════════════════
// BOURSE — le moteur : nettoyage, indicateurs, stratégies, backtest
// ════════════════════════════════════════════════════
// Un fichier à part, parce qu'il sert à trois endroits : dans la page (le
// graphique, le screener), dans un Worker (le backtest sur 120 actions et 20 ans
// ne doit pas figer l'écran) et dans Node (les épreuves). Aucun accès au réseau,
// au classeur ni à la page : des nombres entrent, des nombres sortent.
//
// Règle qui commande tout le reste : on ne regarde jamais l'avenir. Un signal se
// lit à la clôture du jour i ; l'ordre part à l'ouverture du jour i+1.
//
// Une série : {id, n, j:Int32Array (jours depuis 1970), o,h,l,c,v:Float64Array,
//              div:[[jour, montant]], ttf:bool}
(function(racine){
'use strict';

// Ce qui est entre « ▼ serveur » et « ▲ » est recopié tel quel dans serveur/Code.gs
// (outils/bourse/partage.py) : l'alerte du bot et la page calculent le même stop.
// ▼ serveur
const JOUR=86400000;
const versJour=iso=>Math.round(Date.parse(iso+'T00:00:00Z')/JOUR);
const versIso=j=>new Date(j*JOUR).toISOString().slice(0,10);
const vide=n=>new Float64Array(n).fill(NaN);
const debut=x=>{ let i=0; while(i<x.length&&!(x[i]===x[i]))i++; return i; };

// ── Nettoyage ─────────────────────────────────────────────────────────────
// Les défauts de la source, mesurés sur 610 000 bougies : des jours fériés
// recopiés (volume nul, prix figé), quelques cours aberrants d'une seule séance,
// des plus hauts sous la clôture, et des scissions que rien ne corrige.
// `depuis` : première date utilisable. `detaches` : dates où une filiale a été
// distribuée ; tout ce qui précède est ramené à l'échelle d'après.
function nettoyer(b,reg){
  reg=reg||{}; const L=[], de=reg.depuis?versJour(reg.depuis):-1e9; let retires=0;
  for(let i=0;i<b.j.length;i++){
    const c=+b.c[i], j=b.j[i]; if(!(c>0)||j<de){ retires++; continue; }
    const o=+b.o[i]>0?+b.o[i]:c, h=Math.max(+b.h[i]||0,o,c), l=Math.min(+b.l[i]>0?+b.l[i]:c,o,c), v=+b.v[i]||0, p=L[L.length-1];
    if(p&&p[0]===j){ L[L.length-1]=[j,o,h,l,c,v]; continue; }
    if(!v&&p&&o===h&&h===l&&l===c&&c===p[4]){ retires++; continue; }
    L.push([j,o,h,l,c,v]); }
  // Un bond de plus de 20 % effacé le lendemain n'a pas eu lieu.
  const M=L.filter((x,i)=>{ const p=L[i-1], s=L[i+1]; if(!p||!s)return true;
    const faux=Math.abs(x[4]/p[4]-1)>0.2&&Math.abs(s[4]/p[4]-1)<0.05; if(faux)retires++; return !faux; });
  (reg.detaches||[]).forEach(d=>{ const k=M.findIndex(x=>x[0]>=versJour(d)); if(k<1)return; const f=M[k][1]/M[k-1][4]; for(let i=0;i<k;i++)for(let q=1;q<5;q++)M[i][q]*=f; });
  const n=M.length, s={id:b.id,n,j:new Int32Array(n),div:(b.div||[]).filter(d=>d[0]>=(n?M[0][0]:0)&&d[1]>0),ttf:!!b.ttf,retires};
  ['o','h','l','c','v'].forEach((k,q)=>{ s[k]=new Float64Array(n); for(let i=0;i<n;i++)s[k][i]=M[i][q+1]; });
  for(let i=0;i<n;i++)s.j[i]=M[i][0];
  return s;
}

// ▲
// ── Indicateurs ───────────────────────────────────────────────────────────
function mm(x,n){ const r=vide(x.length), d=debut(x); let s=0;
  for(let i=d;i<x.length;i++){ s+=x[i]; if(i>=d+n)s-=x[i-n]; if(i>=d+n-1)r[i]=s/n; } return r; }
// ▼ serveur
function lisse(x,n,a){ const r=vide(x.length), d=debut(x); if(d+n>x.length)return r; let s=0;
  for(let i=d;i<d+n;i++)s+=x[i]; r[d+n-1]=s/n; for(let i=d+n;i<x.length;i++)r[i]=r[i-1]+a*(x[i]-r[i-1]); return r; }
const mme=(x,n)=>lisse(x,n,2/(n+1));            // moyenne exponentielle
const wilder=(x,n)=>lisse(x,n,1/n);             // celle du RSI et de l'ATR
// ▲
function ecart(x,n){ const m=mm(x,n), r=vide(x.length); for(let i=debut(m);i<x.length;i++){ let s=0; for(let k=i-n+1;k<=i;k++)s+=(x[k]-m[i])**2; r[i]=Math.sqrt(s/n); } return r; }
function rsi(x,n){ const g=vide(x.length), p=vide(x.length); for(let i=debut(x)+1;i<x.length;i++){ const d=x[i]-x[i-1]; g[i]=d>0?d:0; p[i]=d<0?-d:0; }
  const a=wilder(g,n), b=wilder(p,n), r=vide(x.length); for(let i=0;i<x.length;i++)if(a[i]===a[i])r[i]=b[i]===0?(a[i]===0?50:100):100-100/(1+a[i]/b[i]); return r; }
// ▼ serveur
function atr(s,n){ const t=vide(s.n); for(let i=0;i<s.n;i++)t[i]=i?Math.max(s.h[i],s.c[i-1])-Math.min(s.l[i],s.c[i-1]):s.h[i]-s.l[i]; return wilder(t,n); }
// ▲
function plusHaut(x,n){ const r=vide(x.length); for(let i=debut(x)+n-1;i<x.length;i++){ let m=-Infinity; for(let k=i-n+1;k<=i;k++)if(x[k]>m)m=x[k]; r[i]=m; } return r; }
function plusBas(x,n){ const r=vide(x.length); for(let i=debut(x)+n-1;i<x.length;i++){ let m=Infinity; for(let k=i-n+1;k<=i;k++)if(x[k]<m)m=x[k]; r[i]=m; } return r; }
function macd(x,a,b,c){ const u=mme(x,a), v=mme(x,b), l=vide(x.length); for(let i=0;i<x.length;i++)l[i]=u[i]-v[i]; const g=mme(l,c), h=vide(x.length); for(let i=0;i<x.length;i++)h[i]=l[i]-g[i]; return {ligne:l,signal:g,histo:h}; }
function bollinger(x,n,k){ const m=mm(x,n), e=ecart(x,n), h=vide(x.length), b=vide(x.length); for(let i=0;i<x.length;i++){ h[i]=m[i]+k*e[i]; b[i]=m[i]-k*e[i]; } return {milieu:m,haut:h,bas:b}; }
function stochRsi(x,n,k,d){ const r=rsi(x,n), h=plusHaut(r,n), b=plusBas(r,n), t=vide(x.length); for(let i=0;i<x.length;i++)if(h[i]===h[i])t[i]=h[i]===b[i]?50:100*(r[i]-b[i])/(h[i]-b[i]); const K=mm(t,k); return {k:K,d:mm(K,d)}; }
// WaveTrend, la vague du Market Cipher B (réglages d'origine : 9, 12, 3).
function vague(s,a,b,c){ const p=vide(s.n); for(let i=0;i<s.n;i++)p[i]=(s.h[i]+s.l[i]+s.c[i])/3;
  const e=mme(p,a), d=vide(s.n); for(let i=0;i<s.n;i++)d[i]=Math.abs(p[i]-e[i]); const f=mme(d,a), q=vide(s.n);
  for(let i=0;i<s.n;i++)if(f[i]===f[i])q[i]=f[i]===0?0:(p[i]-e[i])/(0.015*f[i]); const w=mme(q,b); return {un:w,deux:mm(w,c)}; }
// Le flux d'argent du Cipher B : corps des bougies rapporté à leur amplitude.
function flux(s,n){ const t=vide(s.n); for(let i=0;i<s.n;i++)t[i]=s.h[i]>s.l[i]?150*(s.c[i]-s.o[i])/(s.h[i]-s.l[i]):0; const m=mm(t,n); for(let i=0;i<s.n;i++)m[i]-=2.5; return m; }
function supertendance(s,n,k){ const a=atr(s,n), r=vide(s.n), sens=new Int8Array(s.n); let H=NaN,B=NaN,d=1;
  for(let i=0;i<s.n;i++){ if(!(a[i]===a[i]))continue; const m=(s.h[i]+s.l[i])/2; let h=m+k*a[i], b=m-k*a[i];
    if(H===H){ if(!(h<H||s.c[i-1]>H))h=H; if(!(b>B||s.c[i-1]<B))b=B; if(s.c[i]>H)d=1; else if(s.c[i]<B)d=-1; }
    H=h; B=b; sens[i]=d; r[i]=d>0?b:h; } return {ligne:r,sens}; }
function ichimoku(s,a,b,c){ const moy=n=>{ const h=plusHaut(s.h,n), l=plusBas(s.l,n), r=vide(s.n); for(let i=0;i<s.n;i++)r[i]=(h[i]+l[i])/2; return r; };
  const t=moy(a), k=moy(b), z=moy(c), A=vide(s.n), Z=vide(s.n); for(let i=b;i<s.n;i++){ A[i]=(t[i-b]+k[i-b])/2; Z[i]=z[i-b]; } return {tenkan:t,kijun:k,a:A,b:Z}; }

// ── Stratégies ────────────────────────────────────────────────────────────
// Chacune rend deux suites de 0 et de 1 (achat, vente), lues à la clôture.
// `sortie` : ce qui ferme une position par défaut — le signal de vente, un stop
// suiveur (en multiples d'ATR 14), ou les deux.
const croise=(a,b,i)=>a[i]>b[i]&&a[i-1]<=b[i-1];
const signaux=(n,fa,fv)=>{ const achat=new Uint8Array(n), vente=new Uint8Array(n); for(let i=1;i<n;i++){ if(fa(i))achat[i]=1; if(fv(i))vente[i]=1; } return {achat,vente}; };
const P=(k,nom,def,min,max,pas)=>({k,nom,def,min,max,pas:pas||1});
const STRATEGIES=[
  {id:'cipher',nom:'Cipher B',resume:'La vague WaveTrend repart à la hausse depuis une zone de survente. Sortie au stop suiveur, comme ton robot crypto.',
   params:[P('seuil','Zone de survente',53,20,80),P('flux','Flux d\'argent positif exigé (0 non, 1 oui)',0,0,1),P('tendance','Au-dessus de la moyenne 200 (0 non, 1 oui)',0,0,1)],sortie:{signal:0,stop:2.5},
   calc(s,p){ const w=vague(s,9,12,3), f=flux(s,60), m=mm(s.c,200); return Object.assign(signaux(s.n,
     i=>croise(w.un,w.deux,i)&&w.deux[i]<=-p.seuil&&(!p.flux||f[i]>0)&&(!p.tendance||s.c[i]>m[i]), i=>croise(w.deux,w.un,i)&&w.deux[i]>=p.seuil),{bas:'vague'}); }},
  {id:'supertendance',nom:'Supertrend',resume:'Suit la tendance : achat quand le cours passe au-dessus de la ligne, vente quand il repasse dessous.',
   params:[P('n','Période',10,5,50),P('k','Multiple d\'ATR',3,1,8,0.5)],sortie:{signal:1,stop:0},
   calc(s,p){ const t=supertendance(s,p.n,p.k).sens; return Object.assign(signaux(s.n,i=>t[i]===1&&t[i-1]===-1,i=>t[i]===-1&&t[i-1]===1),{haut:'supertendance'}); }},
  {id:'moyennes',nom:'Croisement de moyennes',resume:'La moyenne courte passe au-dessus de la longue, dans une tendance de fond haussière.',
   params:[P('a','Moyenne courte',20,5,60),P('b','Moyenne longue',50,20,200),P('f','Tendance de fond (0 : sans)',200,0,300,10)],sortie:{signal:1,stop:0},
   calc(s,p){ const a=mme(s.c,p.a), b=mme(s.c,p.b), m=p.f?mm(s.c,p.f):null; return Object.assign(signaux(s.n,i=>croise(a,b,i)&&(!m||s.c[i]>m[i]),i=>croise(b,a,i)),{haut:'moyennes'}); }},
  {id:'macd',nom:'MACD',resume:'Le MACD croise son signal à la hausse, cours au-dessus de la moyenne 200.',
   params:[P('a','Rapide',12,5,30),P('b','Lente',26,15,60),P('c','Signal',9,3,20)],sortie:{signal:1,stop:0},
   calc(s,p){ const x=macd(s.c,p.a,p.b,p.c), m=mm(s.c,200); return Object.assign(signaux(s.n,i=>croise(x.ligne,x.signal,i)&&s.c[i]>m[i],i=>croise(x.signal,x.ligne,i)),{haut:'moyennes',bas:'macd'}); }},
  {id:'repli',nom:'Repli court (RSI 2)',resume:'Achète un creux de quelques jours dans une action qui monte, revend au rebond.',
   params:[P('bas','RSI 2 sous',10,2,30),P('m','Sortie au-dessus de la moyenne',5,3,20)],sortie:{signal:1,stop:0},
   calc(s,p){ const r=rsi(s.c,2), m=mm(s.c,200), q=mm(s.c,p.m); return Object.assign(signaux(s.n,i=>r[i]<p.bas&&s.c[i]>m[i],i=>s.c[i]>q[i]),{haut:'moyennes',bas:'rsi'}); }},
  {id:'cassure',nom:'Cassure de plus haut',resume:'Achète un nouveau plus haut de plusieurs semaines, sort sur un plus bas plus court (les « Tortues »).',
   params:[P('a','Plus haut de … séances',55,10,250,5),P('b','Plus bas de … séances',20,5,100,5)],sortie:{signal:1,stop:0},
   calc(s,p){ const h=plusHaut(s.h,p.a), l=plusBas(s.l,p.b); return Object.assign(signaux(s.n,i=>s.c[i]>h[i-1]&&!(s.c[i-1]>h[i-2]),i=>s.c[i]<l[i-1]),{haut:'canal'}); }},
  {id:'bandes',nom:'Rebond sur Bollinger',resume:'Le cours rentre dans les bandes par le bas, dans une tendance haussière. Sortie à la moyenne.',
   params:[P('n','Période',20,10,50),P('k','Écarts-types',2,1,3,0.25)],sortie:{signal:1,stop:0},
   calc(s,p){ const b=bollinger(s.c,p.n,p.k), m=mm(s.c,200); return Object.assign(signaux(s.n,i=>s.c[i]>b.bas[i]&&s.c[i-1]<=b.bas[i-1]&&s.c[i]>m[i],i=>s.c[i]>=b.milieu[i]),{haut:'bollinger'}); }},
  {id:'ichimoku',nom:'Ichimoku',resume:'Le cours sort du nuage par le haut, Tenkan au-dessus de Kijun. Sortie sous la Kijun.',
   params:[P('a','Tenkan',9,5,30),P('b','Kijun',26,10,60),P('c','Senkou B',52,30,120)],sortie:{signal:1,stop:0},
   calc(s,p){ const x=ichimoku(s,p.a,p.b,p.c), h=i=>Math.max(x.a[i],x.b[i]); return Object.assign(signaux(s.n,i=>s.c[i]>h(i)&&s.c[i-1]<=h(i-1)&&x.tenkan[i]>x.kijun[i],i=>s.c[i]<x.kijun[i]&&s.c[i-1]>=x.kijun[i-1]),{haut:'ichimoku'}); }}
];
const strategie=id=>STRATEGIES.find(x=>x.id===id)||STRATEGIES[0];
const reglages=(st,p)=>{ const r={}; st.params.forEach(q=>{ const v=p&&p[q.k]!=null&&p[q.k]!==''?+p[q.k]:q.def; r[q.k]=Math.min(q.max,Math.max(q.min,v===v?v:q.def)); }); return r; };
const calculer=(s,id,p)=>{ const st=strategie(id); return st.calc(s,reglages(st,p)); };

// Les mêmes cours en bougies d'une semaine, datées de leur dernière séance.
function semaine(s){ const o={j:[],o:[],h:[],l:[],c:[],v:[]}; let w=null;
  for(let i=0;i<s.n;i++){ const k=Math.floor((s.j[i]+3)/7), n=o.j.length-1; if(k!==w){ w=k; ['j','o','h','l','c','v'].forEach(q=>o[q].push(s[q][i])); continue; }
    o.j[n]=s.j[i]; if(s.h[i]>o.h[n])o.h[n]=s.h[i]; if(s.l[i]<o.l[n])o.l[n]=s.l[i]; o.c[n]=s.c[i]; o.v[n]+=s.v[i]; }
  const r=Object.assign({},s,{n:o.j.length,j:Int32Array.from(o.j)}); ['o','h','l','c','v'].forEach(q=>{ r[q]=Float64Array.from(o[q]); }); return r; }
// Combien d'actions pour ne perdre que `perte` si le stop est touché, frais et taxe compris.
function taille(prix,stop,perte,frais,ttf){ const f=Object.assign({},FRAIS,frais), cout=q=>{ const a=q*prix, v=q*stop; return a+courtage(a,f)+(ttf?a*f.ttf/100:0)-(v-courtage(v,f)); };
  if(!(prix>0&&stop>=0&&stop<prix&&perte>0))return null; let q=Math.floor(perte/(prix-stop)); while(q>0&&cout(q)>perte)q--; const a=q*prix; return {q,montant:a,frais:courtage(a,f)+(ttf?a*f.ttf/100:0),perte:q?cout(q):0}; }

// ── Frais ─────────────────────────────────────────────────────────────────
// Courtage : un pourcentage avec un minimum. TTF : à l'achat seulement, sur les
// sociétés françaises de plus d'un milliard. Glissement : on n'achète jamais tout
// à fait au cours affiché.
const FRAIS={courtage:0.5,minimum:0,ttf:0.4,glisse:0.05};
const courtage=(m,f)=>Math.max(m*f.courtage/100,m>0?f.minimum:0);

// ── Une action : ses opérations, l'une après l'autre ──────────────────────
// Mise fixe à chaque signal : on mesure la règle, pas la taille du compte.
function operations(s,sig,opt){
  const f=Object.assign({},FRAIS,opt.frais), mise=opt.mise||1000, k=+opt.stop||0, avecSignal=opt.signal!==0&&opt.signal!==false, maxi=+opt.duree||0;
  const a=atr(s,14), de=opt.de?versJour(opt.de):-1e9, a2=opt.a?versJour(opt.a):1e9, R=[]; let pos=null, entrer=false, sortir='', id=0;
  const fermer=(i,prix,motif)=>{ const px=prix*(1-f.glisse/100), brut=pos.q*px; while(id<s.div.length&&s.div[id][0]<=s.j[pos.i])id++;
    let dv=0; for(let x=id;x<s.div.length&&s.div[x][0]<=s.j[i];x++)dv+=s.div[x][1]*pos.q;
    const net=brut-courtage(brut,f)+dv; R.push({id:s.id,i:pos.i,s:i,de:s.j[pos.i],a:s.j[i],pe:pos.prix,ps:px,r:net/pos.cout-1,jours:s.j[i]-s.j[pos.i],seances:i-pos.i,motif,dv:dv/pos.cout}); pos=null; };
  for(let i=1;i<s.n;i++){
    if(pos&&sortir){ fermer(i,s.o[i],sortir); }
    sortir='';
    if(!pos&&entrer&&s.j[i]>=de&&s.j[i]<=a2){ const px=s.o[i]*(1+f.glisse/100), q=mise/px; pos={i,prix:px,q,cout:mise+courtage(mise,f)+(s.ttf?mise*f.ttf/100:0),haut:s.h[i],stop:k&&a[i-1]===a[i-1]?px-k*a[i-1]:0}; }
    entrer=false;
    if(pos&&pos.stop&&s.l[i]<=pos.stop){ fermer(i,i===pos.i?pos.stop:Math.min(s.o[i],pos.stop),'stop'); }
    else if(pos&&k&&a[i]===a[i]){ if(s.h[i]>pos.haut)pos.haut=s.h[i]; const t=pos.haut-k*a[i]; if(t>pos.stop)pos.stop=t; }
    if(pos){ if(avecSignal&&sig.vente[i])sortir='signal'; else if(maxi&&i-pos.i>=maxi)sortir='durée'; else if(s.j[i]>=a2)sortir='fin'; }
    if(sig.achat[i]&&(!pos||sortir))entrer=true;
  }
  if(pos)fermer(s.n-1,s.c[s.n-1],'ouverte');
  return R;
}

// ── Le marché : la moyenne de toutes les actions, dividendes compris ──────
// Rééquilibrée chaque mois, sans frais. C'est l'adversaire à battre : elle porte
// exactement le même biais que le backtest (les actions d'aujourd'hui seulement).
function calendrier(U){ const m=new Set(); U.forEach(s=>{ for(let i=0;i<s.n;i++)m.add(s.j[i]); }); return Int32Array.from([...m].sort((x,y)=>x-y)); }
function marche(U,cal){
  const n=cal.length, r=new Float64Array(n), pos=U.map(()=>0), base=U.map(()=>0), div=U.map(()=>0); let v=1, mois=-1, actifs=[], parts=[], derniers=U.map(()=>0);
  r[0]=1;
  for(let t=0;t<n;t++){ const j=cal[t];
    U.forEach((s,u)=>{ if(pos[u]<s.n&&s.j[pos[u]]===j){ let d=0; while(div[u]<s.div.length&&s.div[div[u]][0]<=j){ if(s.div[div[u]][0]===j||(pos[u]&&s.div[div[u]][0]>s.j[pos[u]-1]))d+=s.div[div[u]][1]; div[u]++; } base[u]=s.c[pos[u]]+d; pos[u]++; if(derniers[u]&&d)parts[u]=(parts[u]||0)*(base[u]/s.c[pos[u]-1]); derniers[u]=s.c[pos[u]-1]; } });
    if(actifs.length){ let x=0; actifs.forEach(u=>{ x+=parts[u]*derniers[u]; }); v=x; }
    r[t]=v; const M=new Date(j*JOUR).getUTCMonth();
    if(M!==mois||!actifs.length){ mois=M; actifs=[]; U.forEach((s,u)=>{ if(derniers[u]&&pos[u]<s.n)actifs.push(u); }); if(actifs.length){ parts=U.map(()=>0); actifs.forEach(u=>{ parts[u]=v/actifs.length/derniers[u]; }); } }
  } return r;
}

// ── Un portefeuille qui suit la règle ─────────────────────────────────────
// Un capital, un nombre de places, des actions entières. Quand il y a plus de
// signaux que de places, on prend les actions qui ont le plus monté en six mois :
// un critère connu ce jour-là, et toujours le même.
function portefeuille(U,sigs,opt,cal){
  const f=Object.assign({},FRAIS,opt.frais), k=+opt.stop||0, avecSignal=opt.signal!==0&&opt.signal!==false, places=Math.max(1,+opt.places||10), maxi=+opt.duree||0;
  const n=cal.length, val=new Float64Array(n), inv=new Float64Array(n), atrs=U.map(s=>k?atr(s,14):null), ix=U.map(()=>-1), idv=U.map(()=>0), pos=new Map(), ops=[]; let cash=+opt.capital||10000, frais=0, ttf=0, divs=0, manques=0, attente=[], sorties=new Map();
  const vendre=(u,i,prix,motif)=>{ const p=pos.get(u), s=U[u], px=prix*(1-f.glisse/100), brut=p.q*px, c=courtage(brut,f); cash+=brut-c; frais+=c; ops.push({id:s.id,de:s.j[p.i],a:s.j[i],r:(brut-c+p.dv)/p.cout-1,gain:brut-c+p.dv-p.cout,jours:s.j[i]-s.j[p.i],motif}); pos.delete(u); };
  let capital=cash;
  for(let t=0;t<n;t++){ const j=cal[t], la=[];
    for(let u=0;u<U.length;u++){ const s=U[u]; if(ix[u]+1<s.n&&s.j[ix[u]+1]===j){ ix[u]++; la[u]=1; } }
    // Dividendes détachés : ils restent dans le compte.
    pos.forEach((p,u)=>{ const s=U[u]; while(idv[u]<s.div.length&&s.div[idv[u]][0]<=j){ if(s.div[idv[u]][0]>s.j[p.i]){ const d=s.div[idv[u]][1]*p.q; cash+=d; divs+=d; p.dv+=d; } idv[u]++; } });
    // Ouverture : on vend d'abord, on achète avec ce qu'il y a.
    sorties.forEach((m,u)=>{ if(la[u]&&pos.has(u)){ vendre(u,ix[u],U[u].o[ix[u]],m); sorties.delete(u); } });
    if(attente.length){ const libres=places-pos.size, bons=attente.filter(x=>la[x.u]&&!pos.has(x.u)).sort((a,b)=>b.f-a.f||(U[a.u].id<U[b.u].id?-1:1)); manques+=Math.max(0,bons.length-Math.max(0,libres));
      bons.slice(0,Math.max(0,libres)).forEach(x=>{ const s=U[x.u], i=ix[x.u], px=s.o[i]*(1+f.glisse/100), part=Math.min(capital/places,cash), tx=1+f.courtage/100+(s.ttf?f.ttf/100:0), q=Math.floor((part-f.minimum)/(px*tx)); if(q<1)return;
        const m=q*px, c=courtage(m,f), tt=s.ttf?m*f.ttf/100:0; if(m+c+tt>cash+1e-9)return; cash-=m+c+tt; frais+=c; ttf+=tt; const at=atrs[x.u];
        while(idv[x.u]<s.div.length&&s.div[idv[x.u]][0]<=j)idv[x.u]++;
        pos.set(x.u,{i,q,prix:px,cout:m+c+tt,dv:0,haut:s.h[i],stop:k&&at[i-1]===at[i-1]?px-k*at[i-1]:0}); }); }
    attente=[];
    // Séance : les stops ; clôture : les signaux du lendemain.
    pos.forEach((p,u)=>{ if(!la[u])return; const s=U[u], i=ix[u];
      if(p.stop&&s.l[i]<=p.stop){ vendre(u,i,i===p.i?p.stop:Math.min(s.o[i],p.stop),'stop'); return; }
      if(k&&atrs[u][i]===atrs[u][i]){ if(s.h[i]>p.haut)p.haut=s.h[i]; const x=p.haut-k*atrs[u][i]; if(x>p.stop)p.stop=x; }
      if(avecSignal&&sigs[u].vente[i])sorties.set(u,'signal'); else if(maxi&&i-p.i>=maxi)sorties.set(u,'durée'); });
    for(let u=0;u<U.length;u++)if(la[u]&&sigs[u].achat[ix[u]]&&!pos.has(u)){ const s=U[u], i=ix[u]; attente.push({u,f:i>=126?s.c[i]/s.c[i-126]:0}); }
    let v=0; pos.forEach((p,u)=>{ v+=p.q*U[u].c[ix[u]]; }); capital=cash+v; val[t]=capital; inv[t]=capital?v/capital:0;
  }
  pos.forEach((p,u)=>{ const s=U[u], i=ix[u], brut=p.q*s.c[i]; ops.push({id:s.id,de:s.j[p.i],a:s.j[i],r:(brut+p.dv)/p.cout-1,gain:brut+p.dv-p.cout,jours:s.j[i]-s.j[p.i],motif:'ouverte'}); });
  return {val,inv,ops,frais,ttf,divs,manques};
}

// ── Mesures ───────────────────────────────────────────────────────────────
function mesurer(cal,v){ const n=v.length; if(n<2||!(v[0]>0))return null; const ans=(cal[n-1]-cal[0])/365.25; let haut=v[0], pire=0, quand=0, depuis=cal[0], longue=0, s=0, s2=0, neg=0;
  for(let i=1;i<n;i++){ const r=v[i]/v[i-1]-1; s+=r; s2+=r*r; if(r<0)neg+=r*r; if(v[i]>=haut){ haut=v[i]; depuis=cal[i]; } else { const d=v[i]/haut-1; if(d<pire){ pire=d; quand=cal[i]; } if(cal[i]-depuis>longue)longue=cal[i]-depuis; } }
  const m=s/(n-1), e=Math.sqrt(Math.max(0,s2/(n-1)-m*m)), total=v[n-1]/v[0]-1; return {total,an:ans>0?Math.pow(v[n-1]/v[0],1/ans)-1:0,baisse:pire,baisseLe:quand,sousLeau:longue,vol:e*Math.sqrt(252),sharpe:e?m/e*Math.sqrt(252):0,sortino:neg?m/Math.sqrt(neg/(n-1))*Math.sqrt(252):0,ans}; }
function parAnnee(cal,v){ const r={}; let base=v[0], a=null; for(let i=0;i<v.length;i++){ const y=+versIso(cal[i]).slice(0,4); if(y!==a){ if(a!==null)base=v[i-1]; a=y; } r[y]=v[i]/base-1; } return r; }
function resumer(R){ const n=R.length; if(!n)return {n:0}; let g=0,p=0,ng=0,s=0,s2=0,j=0,suite=0,pire=0; R.forEach(x=>{ s+=x.r; s2+=x.r*x.r; j+=x.jours; if(x.r>0){ g+=x.r; ng++; suite=0; } else { p-=x.r; suite++; if(suite>pire)pire=suite; } });
  const m=s/n, e=Math.sqrt(Math.max(0,s2/n-m*m)); return {n,reussite:ng/n,moyen:m,gain:ng?g/ng:0,perte:n>ng?-p/(n-ng):0,facteur:p?g/p:Infinity,jours:j/n,ecart:e,mediane:mediane(R.map(x=>x.r)),serie:pire}; }
const mediane=l=>{ if(!l.length)return 0; const a=[...l].sort((x,y)=>x-y), k=a.length>>1; return a.length%2?a[k]:(a[k-1]+a[k])/2; };

// Ce que chaque opération a rapporté DE PLUS que le marché aux mêmes dates : une
// règle qui achète tout le temps gagne quand la bourse monte, sans mérite.
// Les opérations d'un même mois se ressemblent : on compte des mois, pas des
// opérations, pour dire si l'avantage peut être dû au hasard.
function avantage(R,cal,m){ if(R.length<2)return {moyen:0,t:0,mois:0}; const rang=new Map(); cal.forEach((j,i)=>rang.set(j,i)); const par=new Map(); let s=0;
  R.forEach(x=>{ const a=rang.get(x.de), b=rang.get(x.a), av=a>0?m[a-1]:m[a], d=x.r-(m[b]/av-1); x.plus=d; s+=d; const k=versIso(x.de).slice(0,7); if(!par.has(k))par.set(k,[]); par.get(k).push(d); });
  const l=[...par.values()].map(a=>a.reduce((x,y)=>x+y,0)/a.length), n=l.length, moy=l.reduce((x,y)=>x+y,0)/n, e=Math.sqrt(l.reduce((x,y)=>x+(y-moy)**2,0)/Math.max(1,n-1)); return {moyen:s/R.length,t:e?moy/(e/Math.sqrt(n)):0,mois:n}; }

// ── Le backtest entier ────────────────────────────────────────────────────
function couper(s,de,a){ if(!de&&!a)return s; const d=de?versJour(de):-1e9, f=a?versJour(a):1e9; let i=0,k=s.n; while(i<s.n&&s.j[i]<d)i++; while(k>i&&s.j[k-1]>f)k--; const r=Object.assign({},s,{n:k-i}); ['j','o','h','l','c','v'].forEach(q=>{ r[q]=s[q].subarray(i,k); }); r.dec=i; return r; }
function backtest(U,opt,avance){
  const st=strategie(opt.strategie), p=reglages(st,opt.params), so=Object.assign({},st.sortie,opt.sortie||{}), o=Object.assign({},opt,so);
  const V=[], sigs=[], R=[], actions=[];
  U.forEach((s0,u)=>{ if(s0.n<260)return; // moins d'un an de cours : rien à en dire
    // Les indicateurs se calculent sur toute la série, puis on coupe : la moyenne 200 est prête dès le premier jour.
    const g=st.calc(s0,p), s=couper(s0,opt.de,opt.a); if(s.n<20)return; const d=s.dec||0, sg={achat:g.achat.subarray(d,d+s.n),vente:g.vente.subarray(d,d+s.n)};
    V.push(s); sigs.push(sg); const ops=operations(s,sg,o); R.push(...ops); actions.push(Object.assign({id:s.id,garder:s.c[s.n-1]/s.c[0]-1},resumer(ops))); if(avance&&u%10===0)avance(u/U.length*0.6); });
  if(!V.length)return null;
  const cal=calendrier(V), m=marche(V,cal), pf=portefeuille(V,sigs,o,cal), av=avantage(R,cal,m); if(avance)avance(0.95);
  // Toute la valeur du portefeuille, ramenée à 1 au départ.
  const v=pf.val, m1=m, demi=Math.floor(cal.length/2);
  return {strategie:st.id,params:p,sortie:so,cal,val:v,marche:m1,inv:pf.inv,ops:pf.ops,frais:pf.frais,ttf:pf.ttf,divs:pf.divs,manques:pf.manques,
    pf:mesurer(cal,v),mm:mesurer(cal,m1),ans:parAnnee(cal,v),ansM:parAnnee(cal,m1),expo:pf.inv.reduce((x,y)=>x+y,0)/pf.inv.length,
    moities:[[0,demi],[demi,cal.length]].map(([a,b])=>({de:cal[a],a:cal[b-1],pf:mesurer(cal.subarray(a,b),v.subarray(a,b)),mm:mesurer(cal.subarray(a,b),m1.subarray(a,b))})),
    regle:resumer(R),avantage:av,operations:R,actions,nb:V.length};
}

// ── Les paquets de cours ──────────────────────────────────────────────────
// Ce que rend le serveur : {id, j0, dj, o, h, l, c, v, div, spl, p, t, g}. La
// séance en cours n'est pas une bougie : elle n'a pas clôturé, un signal lu
// dessus disparaîtrait peut-être le soir. Son prix reste, à part, en « direct ».
// Fermée à 17 h 30, à 14 h les 24 et 31 décembre, ou parce que le jour est passé.
// ▼ serveur
function deballer(p,maintenant){
  const j=[]; let d=p.j0; (p.dj||[]).forEach(x=>{ d+=x; j.push(d); });
  const r={id:p.id,j,o:[...p.o],h:[...p.h],l:[...p.l],c:[...p.c],v:[...p.v],div:p.div||[],spl:p.spl||[],direct:p.p>0&&p.t?{prix:p.p,t:p.t}:null};
  if(p.t){ const x=p.t+(p.g||3600), jt=Math.floor(x/86400), m=Math.floor((x%86400)/60), y=(maintenant||Date.now()/1000)+(p.g||3600), jn=Math.floor(y/86400), fin=/-12-(24|31)$/.test(versIso(jt))?14*60:17*60+30; if(j.length&&j[j.length-1]===jt&&jn===jt&&m<fin&&y%86400<18*3600)['j','o','h','l','c','v'].forEach(k=>r[k].pop()); }
  return r; }
// ▲
// Ajoute les séances neuves. Si les jours communs ne coïncident plus, l'action a
// été divisée depuis : toute l'histoire est à relire, et on le dit (null).
function fusionner(vieux,neuf){
  if(!vieux||!vieux.j.length)return neuf; if(!neuf.j.length)return Object.assign({},vieux,{direct:neuf.direct||vieux.direct});
  const rang=new Map(); vieux.j.forEach((j,i)=>rang.set(j,i)); let communs=0, faux=0;
  neuf.j.forEach((j,i)=>{ const k=rang.get(j); if(k===undefined||k===vieux.j.length-1)return; communs++; if(Math.abs(neuf.c[i]/vieux.c[k]-1)>0.004)faux++; });
  if(faux>communs/3||(!communs&&neuf.j[0]>vieux.j[vieux.j.length-1]+1))return null;
  const de=neuf.j[0]; let n=0; while(n<vieux.j.length&&vieux.j[n]<de)n++;
  const r={id:vieux.id,direct:neuf.direct}; ['j','o','h','l','c','v'].forEach(k=>{ r[k]=[...vieux[k].slice(0,n),...neuf[k]]; });
  ['div','spl'].forEach(k=>{ r[k]=[...vieux[k].filter(x=>x[0]<de),...neuf[k].filter(x=>x[0]>=de)]; });
  return r; }

// ── Le portefeuille réel ──────────────────────────────────────────────────
// Des ordres entrent, un compte sort, jour par jour. Tout est compté en actions
// d'aujourd'hui : une division après l'achat multiplie les titres détenus.
// Ordre : {id, date, genre, valeur, quantite, prix, frais, ttf}, montants en euros.
// ▼ serveur
const RANG={depot:0,vente:1,dividende:2,achat:3,retrait:4};
function coefficient(s,j){ let k=1; ((s&&s.spl)||[]).forEach(x=>{ if(x[0]>j)k*=x[1]; }); return k; }
function compte(ordres,serie,opt){
  opt=opt||{}; const auj=opt.auj?versJour(opt.auj):0, L=ordres.map((x,i)=>({x,i,j:versJour(x.date)})).filter(o=>o.j===o.j&&(!auj||o.j<=auj)).sort((a,b)=>a.j-b.j||RANG[a.x.genre]-RANG[b.x.genre]||a.i-b.i);
  const pos=new Map(), T={cash:0,verse:0,implicite:0,retire:0,frais:0,ttf:0,divs:0,realise:0}, ventes=[], flux=[], alertes=[]; if(!L.length)return null;
  const ids=[...new Set(L.map(o=>o.x.valeur).filter(Boolean))], S=new Map(ids.map(id=>[id,serie(id)])), jours=new Set(L.map(o=>o.j));
  S.forEach(s=>{ if(s)for(let i=0;i<s.n;i++)if(s.j[i]>=L[0].j)jours.add(s.j[i]); }); (opt.jours||[]).forEach(j=>{ if(j>=L[0].j)jours.add(j); }); if(auj)jours.add(auj);
  const cal=[...jours].filter(j=>!auj||j<=auj).sort((a,b)=>a-b), val=new Float64Array(cal.length), verse=new Float64Array(cal.length), part=new Float64Array(cal.length), ix=new Map(ids.map(id=>[id,-1])), dernier=new Map(), rendu=new Map(), rendre=(id,m)=>rendu.set(id,(rendu.get(id)||0)+m), manuels=L.filter(o=>o.x.genre==='dividende');
  let k=0, avant=0, p=1;
  const verser=(m,j,imp)=>{ T.cash+=m; T.verse+=m; if(imp)T.implicite+=m; flux.push([j,-m]); return m; };
  cal.forEach((j,t)=>{ let f=0;
    // Un dividende va à qui détenait l'action la veille du détachement.
    pos.forEach((o,id)=>{ const s=S.get(id); if(!s)return; s.div.forEach(d=>{ if(d[0]>o.vu&&d[0]<=j){ const m=d[1]*o.q; if(opt.dividendes!==false&&!manuels.some(x=>x.x.valeur===id&&x.j>=d[0]-3&&x.j<=d[0]+60)){ T.cash+=m; T.divs+=m; o.divs+=m; rendre(id,m); } } });
      // Une action gratuite pour dix : on ne détient que des titres entiers, le reste est payé en espèces.
      (s.spl||[]).forEach(d=>{ if(!(d[0]>o.vu&&d[0]<=j))return; const c1=coefficient(s,d[0]), reels=o.q/c1, rompu=reels-Math.floor(reels+1e-6); if(rompu<1e-6||rompu>=reels)return; const q=rompu*c1; let i=0; while(i+1<s.n&&s.j[i+1]<=d[0])i++; T.cash+=q*s.c[i]; rendre(id,q*s.c[i]); T.realise+=q*s.c[i]-o.cout*q/o.q; o.cout-=o.cout*q/o.q; o.q-=q; }); o.vu=j; });
    while(k<L.length&&L[k].j<=j){ const {x}=L[k++], g=x.genre, q0=+x.quantite||0, px=+x.prix||0, fr=+x.frais||0, tt=+x.ttf||0;
      if(g==='depot'){ f+=verser(px,j); continue; }
      if(g==='retrait'){ T.cash-=px; T.retire+=px; flux.push([j,px]); f-=px; if(T.cash<-0.005)f+=verser(-T.cash,j,true); continue; }
      if(g==='dividende'){ T.cash+=px; T.divs+=px; rendre(x.valeur,px); const o=pos.get(x.valeur); if(o)o.divs+=px; continue; }
      const q=q0*coefficient(S.get(x.valeur),j), m=q0*px; if(!(q>0))continue; T.frais+=fr; T.ttf+=tt; if(!dernier.has(x.valeur))dernier.set(x.valeur,m/q);
      if(g==='achat'){ const c=m+fr+tt; T.cash-=c; rendre(x.valeur,-c); if(T.cash<-0.005)f+=verser(-T.cash,j,true); const o=pos.get(x.valeur)||{q:0,cout:0,divs:0,de:j,vu:j}; o.q+=q; o.cout+=c; pos.set(x.valeur,o); }
      else if(g==='vente'){ const o=pos.get(x.valeur); if(!o||q>o.q+1e-6)alertes.push({id:x.id,valeur:x.valeur,trop:o?q-o.q:q}); const qv=o?Math.min(q,o.q):0, net=qv/q*m-fr-tt, ct=o&&o.q?o.cout*qv/o.q:0; T.cash+=net; rendre(x.valeur,net);
        if(o){ T.realise+=net-ct; ventes.push({id:x.id,valeur:x.valeur,j,q:qv,net,cout:ct,gain:net-ct,jours:j-o.de}); o.cout-=ct; o.q-=qv; if(o.q<1e-6)pos.delete(x.valeur); } } }
    ids.forEach(id=>{ const s=S.get(id); if(!s)return; let i=ix.get(id); if(i<0&&s.n){ i=0; while(i+1<s.n&&s.j[i+1]<=j)i++; if(s.j[i]>j)i=-1; } else while(i+1<s.n&&s.j[i+1]<=j)i++; ix.set(id,i); if(i>=0)dernier.set(id,s.c[i]); if(auj&&j===auj&&s.direct>0)dernier.set(id,s.direct); });
    let v=T.cash; pos.forEach((o,id)=>{ v+=o.q*(dernier.get(id)||0); }); val[t]=v; verse[t]=T.verse-T.retire;
    if(avant+f>0.005)p*=v/(avant+f); part[t]=p; avant=v; });
  const valeur=val[val.length-1]||0, positions=[...pos].map(([id,o])=>{ const px=dernier.get(id)||0, v=o.q*px; return {id,q:o.q,pru:o.cout/o.q,cout:o.cout,prix:px,valeur:v,gain:v-o.cout,pc:o.cout?v/o.cout-1:0,divs:o.divs,de:o.de}; }).sort((a,b)=>b.valeur-a.valeur);
  positions.forEach(p=>rendre(p.id,p.valeur));
  return Object.assign(T,{rendu,valeur,positions,ventes,alertes,flux,cal:Int32Array.from(cal),val,versements:verse,part,gain:valeur+T.retire-T.verse,tri:tri([...flux,[cal[cal.length-1],valeur]])}); }
// Le stop d'une position : où il est, et la dernière fois qu'il a été touché.
// `reg` : {k} pour un stop suiveur, k fois l'amplitude moyenne sous le plus haut
// atteint depuis l'achat ; {p,le} pour un prix fixé ce jour-là. Le suiveur ne
// redescend que s'il est touché : il repart alors de la clôture. Le jour de
// l'achat ne compte pas, son plus bas a pu précéder l'ordre.
function stopDe(s,reg,de){ const n=s.n; if(!n||!reg)return null; let touche=null, niveau=0;
  if(reg.p>0){ const le=versJour(reg.le), stop=reg.p/coefficient(s,le); for(let i=0;i<n;i++)if(s.j[i]>le&&s.l[i]<=stop){ touche=s.j[i]; niveau=stop; break; } return {stop,touche,niveau}; }
  if(!(reg.k>0))return null; const a=atr(s,14); let i=0; while(i<n-1&&s.j[i]<de)i++;
  let haut=s.c[i], stop=a[i]===a[i]?haut-reg.k*a[i]:0; for(i++;i<n;i++){ if(stop&&s.l[i]<=stop){ touche=s.j[i]; niveau=stop; haut=s.c[i]; stop=haut-reg.k*a[i]; continue; } if(s.h[i]>haut)haut=s.h[i]; if(a[i]===a[i])stop=Math.max(stop,haut-reg.k*a[i]); }
  return {stop:Math.max(0,stop),touche,niveau}; }
// Lequel : celui choisi pour cette action, s'il date de cette position ; sinon celui par défaut (0 : aucun).
function stopChoisi(choix,de,defaut){ const x=choix&&versJour(choix.le)>=de?choix:null; return x&&x.p>0?{p:+x.p,le:x.le}:{k:x&&x.k!=null?+x.k:defaut}; }
// Le taux annuel qui rend tous les mouvements équivalents. Sous trois mois, il ne veut rien dire.
function tri(F){ if(F.length<2)return null; const j0=Math.min(...F.map(x=>x[0])), fin=Math.max(...F.map(x=>x[0])); if(fin-j0<90)return null; const f=r=>F.reduce((s,x)=>s+x[1]*Math.pow(1+r,-(x[0]-j0)/365.25),0); let a=-0.999, b=10; if(f(a)*f(b)>0)return null; for(let i=0;i<80;i++){ const m=(a+b)/2; if(f(a)*f(m)<=0)b=m; else a=m; } return (a+b)/2; }
// Le même argent, aux mêmes dates, placé dans un indice.
function memeArgent(flux,s){ if(!s||!s.n)return null; let q=0; const px=j=>{ let i=0,k=s.n-1; if(s.j[0]>j)return NaN; while(i<k){ const m=(i+k+1)>>1; if(s.j[m]<=j)i=m; else k=m-1; } return s.c[i]; }; flux.forEach(x=>{ q-=x[1]/px(x[0]); }); const v=q*s.c[s.n-1]; return v===v?v:null; }
// Ce que coûte un ordre, à payer ou à recevoir.
function cout(genre,q,prix,ttf,f){ f=Object.assign({},FRAIS,f); const m=q*prix, c=Math.round(courtage(m,f)*100)/100, t=genre==='achat'&&ttf?Math.round(m*f.ttf)/100:0; return {montant:m,frais:c,ttf:t,total:genre==='achat'?m+c+t:m-c}; }

// ── Le bilan d'un mois ────────────────────────────────────────────────────
// Deux comptes arrêtés, l'un à la fin du mois d'avant, l'autre à la fin de
// celui-ci : tout ce qui a bougé entre les deux est à ce mois. La performance ne
// dépend pas des versements ; celle de l'ETF part du même jour.
const moisPlus=(m,k)=>{ const x=+m.slice(0,4)*12+ +m.slice(5,7)-1+k; return `${Math.floor(x/12)}-${String(x%12+1).padStart(2,'0')}`; };
function coursAu(s,j){ if(!s||!s.n||s.j[0]>j)return NaN; let i=0, k=s.n-1; while(i<k){ const m=(i+k+1)>>1; if(s.j[m]<=j)i=m; else k=m-1; } return s.c[i]; }
function bilan(ordres,serie,ref,mois,aujourdhui){ const auj=versJour(aujourdhui), de=versJour(mois+'-01')-1, fin=Math.min(auj,versJour(moisPlus(mois,1)+'-01')-1), jours=ref?[...ref.j]:[], clos=s=>s&&s.direct?Object.assign({},s,{direct:0}):s; if(fin<=de)return null;
  const B=compte(ordres,id=>fin<auj?clos(serie(id)):serie(id),{auj:versIso(fin),jours}), A=compte(ordres,id=>clos(serie(id)),{auj:versIso(de),jours}); if(!B)return null; const d=k=>B[k]-(A?A[k]:0), part=c=>c?c.part[c.part.length-1]:1, e=ref&&fin===auj&&ref.direct>0?ref.direct:coursAu(ref,fin);
  const valeurs=[...B.rendu].map(([id,g])=>({id,gain:g-(A&&A.rendu.get(id)||0)})).filter(x=>Math.abs(x.gain)>0.005).sort((a,b)=>b.gain-a.gain), n=g=>ordres.filter(x=>x.genre===g&&versJour(x.date)>de&&versJour(x.date)<=fin).length;
  return {mois,encours:fin===auj&&versJour(moisPlus(mois,1)+'-01')-1>auj,pf:part(B)/part(A)-1,etf:e/coursAu(ref,A?de:B.cal[0])-1,valeur:B.valeur,gain:B.gain-(A?A.gain:0),verse:d('verse')-d('retire'),divs:d('divs'),frais:d('frais')+d('ttf'),realise:d('realise'),valeurs,achats:n('achat'),ventes:n('vente')}; }
// ▲
// Tous les mois d'un compte, le plus récent d'abord.
function mensuels(c,ref){ const L=[], n=c.cal.length; let m='', p0=1, e0=NaN, j0=c.cal[0]; for(let i=0;i<=n;i++){ const x=i<n?versIso(c.cal[i]).slice(0,7):''; if(x===m)continue; if(m){ const e=i===n&&ref&&ref.direct>0?ref.direct:coursAu(ref,c.cal[i-1]); L.push({mois:m,pf:c.part[i-1]/p0-1,etf:e/e0-1}); p0=c.part[i-1]; } m=x; e0=coursAu(ref,L.length?c.cal[i-1]:j0); } return L.reverse(); }

// ── Le screener : les signaux des derniers jours ──────────────────────────
function depister(s,id,p,seances){ const g=calculer(s,id,p), n=s.n, r=[]; for(let i=Math.max(1,n-seances);i<n;i++){ if(g.achat[i])r.push({id:s.id,sens:'achat',i,j:s.j[i],prix:s.c[i]}); if(g.vente[i]&&!g.vente[i-1])r.push({id:s.id,sens:'vente',i,j:s.j[i],prix:s.c[i]}); } return r; }
// L'état d'une action, pour juger un signal d'un coup d'œil.
function etat(s){ const n=s.n-1, r=rsi(s.c,14), m2=mm(s.c,200), m5=mm(s.c,50), a=atr(s,14); let ech=0, k=0; for(let i=Math.max(0,n-19);i<=n;i++){ ech+=s.v[i]*s.c[i]; k++; } let haut=0; for(let i=Math.max(0,n-251);i<=n;i++)if(s.h[i]>haut)haut=s.h[i];
  const v=x=>n>=x?s.c[n]/s.c[n-x]-1:NaN; return {prix:s.c[n],j:s.j[n],jour:v(1),semaine:v(5),mois:v(21),six:v(126),an:v(252),rsi:r[n],mm200:s.c[n]/m2[n]-1,mm50:s.c[n]/m5[n]-1,atr:a[n]/s.c[n],echanges:ech/k,haut:s.c[n]/haut-1}; }

// Toutes les actions d'un coup. `R` donne le passé de la règle sur cette action :
// un signal sans son historique ne dit rien.
function trier(U,q){ const fin=U.reduce((m,s)=>Math.max(m,s.n?s.j[s.n-1]:0),0), L=[]; const quoi=q.id==='toutes'?STRATEGIES.map(x=>x.id):[q.id];
  U.forEach(s=>{ if(s.n<260||s.j[s.n-1]<fin-7)return; let e=null; quoi.forEach(id=>{ const st=strategie(id), p=q.id==='toutes'?null:q.params, so=Object.assign({},st.sortie,q.id==='toutes'?null:q.sortie), l=depister(s,id,p,q.seances||5); if(!l.length)return;
    const x=l[l.length-1], r=resumer(operations(s,calculer(s,id,p),Object.assign({frais:q.frais},so)).filter(o=>o.motif!=='ouverte')); e=e||etat(s); L.push({id:s.id,regle:id,sens:x.sens,j:x.j,prix:x.prix,e,n:r.n,reussite:r.reussite||0,moyen:r.moyen||0}); }); });
  return {fin,lignes:L}; }

const M={versJour,versIso,nettoyer,mm,mme,wilder,ecart,rsi,atr,plusHaut,plusBas,macd,bollinger,stochRsi,vague,flux,supertendance,ichimoku,STRATEGIES,strategie,reglages,calculer,FRAIS,courtage,operations,calendrier,marche,portefeuille,mesurer,parAnnee,resumer,mediane,avantage,couper,backtest,deballer,fusionner,compte,stopDe,stopChoisi,bilan,mensuels,moisPlus,tri,memeArgent,cout,coefficient,depister,trier,etat,semaine,taille};
if(typeof module!=='undefined'&&module.exports)module.exports=M; else racine.BOURSE=M;

// ── En Worker : on lui confie les séries une fois, puis des questions ─────
if(typeof WorkerGlobalScope!=='undefined'&&racine instanceof WorkerGlobalScope){ let U=[];
  racine.onmessage=e=>{ const q=e.data||{}; try{
    if(q.t==='series'){ U=q.series; racine.postMessage({n:q.n,ok:true}); }
    else if(q.t==='backtest'){ const r=backtest(q.ids?U.filter(s=>q.ids.includes(s.id)):U,q.opt,x=>racine.postMessage({n:q.n,avance:x})); racine.postMessage({n:q.n,r}); }
    else if(q.t==='trier')racine.postMessage({n:q.n,r:trier(U,q)});
    else if(q.t==='comparer'){ const V=q.ids?U.filter(s=>q.ids.includes(s.id)):U, l=STRATEGIES.map((st,i)=>{ const r=backtest(V,Object.assign({},q.opt,{strategie:st.id,params:null,sortie:null})); racine.postMessage({n:q.n,avance:(i+1)/STRATEGIES.length}); return r&&{id:st.id,pf:r.pf,mm:r.mm,regle:r.regle,avantage:r.avantage,moities:r.moities}; }); racine.postMessage({n:q.n,r:l}); }
  }catch(x){ racine.postMessage({n:q.n,erreur:String(x&&x.message||x)}); } }; }
})(typeof self!=='undefined'?self:globalThis);
