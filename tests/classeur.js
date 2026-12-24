// ── Un classeur Google simulé, au niveau du réseau ────────────────────────
// Les suites plus anciennes remplacent les fonctions de l'app par des doublures.
// Ici on laisse TOUT le code de l'app en place — file d'attente, jeton de
// concurrence, écriture ciblée — et c'est l'API de Google qu'on imite, appel par
// appel. Ce qui passe ici passe donc par le même chemin qu'en vrai.
const col=n=>{ let s=''; n++; while(n>0){ const r=(n-1)%26; s=String.fromCharCode(65+r)+s; n=(n-1-r)/26; } return s; };
const num=s=>[...s].reduce((t,c)=>t*26+c.charCodeAt(0)-64,0)-1;
// « tasks!A2:M » → {onglet,c0,l0,c1,l1} (l1/c1 nuls = jusqu'au bout)
function plage(r){
  const [o,a='']=String(r).replace(/'/g,'').split('!');
  const m=/^([A-Z]+)(\d*)(?::([A-Z]+)(\d*))?$/.exec(a);
  if(!m)return {onglet:o,c0:0,l0:0,c1:null,l1:null};
  return {onglet:o,c0:num(m[1]),l0:m[2]?+m[2]-1:0,
    c1:m[3]?num(m[3]):(m[2]?null:num(m[1])),l1:m[4]?+m[4]-1:(m[3]?null:(m[2]?+m[2]-1:null)),ouverte:!m[3]};
}
function classeur(onglets={}){
  const O={}; Object.entries(onglets).forEach(([k,v])=>{ O[k]=v.map(l=>l.slice()); });
  const journal=[];
  const lire=r=>{ const p=plage(r), t=O[p.onglet]; if(!t)return null;
    const l1=p.l1==null?t.length-1:Math.min(p.l1,t.length-1), out=[];
    const c1=p.ouverte&&p.l1!=null?p.c0:p.c1;
    for(let i=p.l0;i<=l1;i++){ const lg=(t[i]||[]).slice(p.c0,c1==null?undefined:c1+1).map(x=>x==null?'':x);
      while(lg.length&&lg[lg.length-1]==='')lg.pop(); out.push(lg); }
    while(out.length&&!out[out.length-1].length)out.pop();
    return out; };
  const ecrire=(r,vals)=>{ const p=plage(r); const t=O[p.onglet]=O[p.onglet]||[];
    vals.forEach((lg,i)=>{ const y=p.l0+i; while(t.length<=y)t.push([]);
      lg.forEach((v,j)=>{ const x=p.c0+j; while(t[y].length<=x)t[y].push(''); t[y][x]=v==null?'':String(v); }); }); };
  const vider=r=>{ const p=plage(r), t=O[p.onglet]; if(!t)return;
    const l1=p.l1==null?t.length-1:p.l1;
    for(let i=p.l0;i<=l1&&i<t.length;i++)for(let j=p.c0;j<=(p.c1==null?t[i].length-1:p.c1);j++)if(j<t[i].length)t[i][j]=''; };
  const repondre=(meth,url,corps)=>{
    const u=new URL(url), ch=decodeURIComponent(u.pathname);
    journal.push(meth+' '+ch.replace(/^\/v4\/spreadsheets\/[^/:]+/,'')+(u.search?decodeURIComponent(u.search):''));
    let m;
    if(/:batchUpdate$/.test(ch)&&!/\/values:batchUpdate$/.test(ch)){
      (corps.requests||[]).forEach(q=>{ if(q.addSheet)O[q.addSheet.properties.title]=O[q.addSheet.properties.title]||[]; });
      return [200,{replies:[]}]; }
    if(/\/values:batchUpdate$/.test(ch)){ (corps.data||[]).forEach(d=>ecrire(d.range,d.values)); return [200,{}]; }
    if(/\/values:batchGet$/.test(ch)){ const rs=u.searchParams.getAll('ranges');
      if(rs.some(r=>!O[plage(r).onglet]))return [400,{error:{message:'Unable to parse range'}}];
      return [200,{valueRanges:rs.map(r=>({range:r,values:lire(r)}))}]; }
    if((m=/\/values\/(.+):append$/.exec(ch))){ const o=plage(m[1]).onglet; const t=O[o]=O[o]||[];
      while(t.length&&!t[t.length-1].some(x=>x!==''&&x!=null))t.pop();
      (corps.values||[]).forEach(l=>t.push(l.map(x=>x==null?'':String(x)))); return [200,{}]; }
    if((m=/\/values\/(.+):clear$/.exec(ch))){ vider(m[1]); return [200,{}]; }
    if((m=/\/values\/(.+)$/.exec(ch))){
      if(meth==='PUT'){ ecrire(m[1],corps.values); return [200,{updatedData:{values:corps.values}}]; }
      const v=lire(m[1]); return v?[200,{values:v}]:[400,{error:{message:'Unable to parse range'}}]; }
    return [200,{sheets:Object.keys(O).map(t=>({properties:{title:t}}))}]; };
  return {O,journal,lire,ecrire,repondre,
    // Branche le classeur sur un contexte Playwright. Les secondes tentatives
    // de l'app et ses en-têtes passent donc aussi.
    async brancher(ctx){
      await ctx.route(/^https:\/\/sheets\.googleapis\.com\//,async rt=>{ const q=rt.request();
        let c={}; try{ c=JSON.parse(q.postData()||'{}'); }catch(e){}
        const [st,j]=repondre(q.method(),q.url(),c);
        await rt.fulfill({status:st,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(j)}); });
      // Le reste de l'extérieur n'existe pas pendant les épreuves.
      await ctx.route(/^https:\/\/(accounts\.google\.com|www\.googleapis\.com)\//,rt=>rt.abort());
    }};
}
const NAVIGATEUR=process.env.PW_CHROME||['/opt/pw-browsers/chromium','/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(x=>require('fs').existsSync(x));
// Le compte rendu commun à toutes les suites.
function bilan(R,errs){
  errs.forEach(e=>R.push(['Aucune erreur dans la page',false,e]));
  const ko=R.filter(r=>!r[1]);
  R.forEach(([n,ok,d])=>console.log((ok?'✅ ':'❌ ')+n+(ok?'':'  → '+d)));
  console.log(`\n${R.length-ko.length}/${R.length}`);
  process.exitCode=ko.length?1:0;
}
module.exports={classeur,plage,col,NAVIGATEUR,bilan};
