// Fabrique la base d'images des mouvements : sport/<nom>.webp, deux positions
// côte à côte, traits clairs sur fond transparent.
//
//   node outils/mouvements/fabriquer.js <dossier de travail> [nom…]
//
// Les dessins viennent d'Everkinetic (CC BY-SA 4.0, voir sport/LISEZMOI.md),
// pris une fois dans le dossier de travail. Les mouvements qui n'y sont pas
// sont composés ici : on efface une barre, on redessine une main, une charge.
// Ajouter un mouvement : une ligne dans BASE, puis une ligne dans MV (app.js).
const fs=require('fs'), path=require('path'), {execFileSync}=require('child_process'), {chromium}=require('playwright');
const SRC=path.resolve(process.argv[2]||'.'), VOULUS=process.argv.slice(3), OUT=path.join(__dirname,'../../sport');
const ORIGINE='https://raw.githubusercontent.com/everkinetic/data/main/dist/svg/';
// nom : numéro d'origine, puis l'ordre des deux positions (r : relâché, t : tendu).
const BASE={
  'presse':'0127 rt','extension-jambes':'0142 rt','leg-curl':'0119 rt','leg-curl-allonge':'0117 rt','squat-barre':'0122 tr','squat-avant':'0138 tr','squat-guide':'0124 tr','squat-halteres':'0130 tr','hack-squat':'0123 tr',
  'fentes-halteres':'0115 rt','fentes-barre':'0114 rt','step-up':'0137 rt','souleve-de-terre':'0099 rt','souleve-roumain':'0107 tr','good-morning':'0101 rt','pont-fessier':'0109 rt','extension-lombaire':'0103 rt','abducteurs':'0156 rt','adducteurs':'0157 rt',
  'mollets-debout':'0282 rt','mollets-assis':'0279 rt','mollets-presse':'0273 rt',
  'developpe-couche-machine':'0066 rt','developpe-couche-barre':'0042 tr','developpe-couche-halteres':'0055 tr','developpe-incline':'0081 rt','developpe-incline-halteres':'0061 tr','ecarte-poulie':'0048 rt','ecarte-halteres':'0056 tr',
  'pompes':'0077 tr','pompes-serrees':'0188 tr','pompes-pieds-sureleves':'0075 tr','dips-chaise':'0162 tr','dips-barres':'0172 tr','dips-machine':'0171 rt',
  'tirage-horizontal':'0025 rt','tirage-vertical':'0093 rt','tirage-bras-tendus':'0092 rt','tirage-menton':'0015 rt','rowing-haltere':'0024 rt','rowing-barre':'0026 rt','rowing-t':'0029 rt','rowing-inverse':'0086 rt','tractions':'0087 rt','superman':'0105 rt',
  'developpe-epaules':'0004 rt','developpe-epaules-haltere':'0038 rt','elevations-laterales':'0018 rt','elevations-frontales':'0033 rt','oiseau':'0032 rt','haussements':'0005 rt',
  'curl-poulie':'0212 rt','curl-barre':'0211 rt','curl-halteres':'0224 rt','curl-marteau':'0227 rt','curl-pupitre':'0239 rt','curl-concentre':'0220 rt','curl-machine':'0253 rt',
  'triceps-poulie':'0205 rt','triceps-corde':'0206 rt','triceps-machine':'0210 rt','kickback':'0204 rt',
  'gainage-lateral':'0113 rt','crunch':'0291 rt','crunch-machine':'0288 rt','crunch-croise':'0289 rt','crunch-velo':'0284 rt','releve-genoux':'0287 rt','releve-jambes':'0021 rt','roue-abdos':'0286 rt','flexion-laterale':'0294 rt'};
// Les originaux qui ne servent qu'aux compositions.
const PIECES=['0035'];
let n=0;
// Un dessin d'origine, entier ou découpé, déplacé au besoin.
const src=(id,o={})=>{ const s=fs.readFileSync(path.join(SRC,id+'.svg'),'utf8').replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<\/svg>\s*$/,''), c='c'+(++n); return `<g${o.t?` transform="${o.t}"`:''}>${o.clip?`<clipPath id="${c}"><polygon points="${o.clip}"/></clipPath>`:''}<g${o.clip?` clip-path="url(#${c})"`:''}>${s}</g></g>`; };
// Effacer (M, E), tracer une ligne (L), une forme pleine (O), déplacer un groupe (G).
const M=p=>`<polygon points="${p}" fill="#fff"/>`, E=(x,y,a,b)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#fff"/>`;
const L=(d,w=2.5)=>`<path d="M${d}" fill="none" stroke="#333" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const O=(d,w=2.5)=>`<path d="M${d}" fill="#fff" stroke="#333" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const G=(t,s)=>`<g transform="${t}">${s}</g>`;
// Une kettlebell, poignée en haut ; (x,y) est le centre de la boule.
const KB=(x,y,r=14,rot=0)=>G(`translate(${x} ${y}) rotate(${rot}) scale(${r/14})`,O('-8 -10C-13 -20 -11 -27 -6 -28L6 -28C11 -27 13 -20 8 -10')+O('-4.5 -12C-8 -19 -6.5 -23 -4 -23L4 -23C6.5 -23 8 -19 4.5 -12',2)+O('-8 12C-15 8 -16 -3 -10 -9C-5 -14 5 -14 10 -9C16 -3 15 8 8 12Z'));
function composer(){ const F={};
  // Squat : la barre s'efface, les bras croisés restent.
  const basSq=src('0138-relaxation')+M('8,105 56,105 66,131 78,138.3 72,141 62,139.4 54,144 49,154 40,162 8,162')+M('135,140 150,122 212,122 212,184 150,184 136,158')+M('104,139.5 128,143.2 136,145 136,153 112,149.6 104,145')+L('126 141.5C131 143.5 133.5 147 133 153')+L('97 138.5C102 140 105 142 107 145');
  const hautSq=src('0138-tension')+M('0,45 50,45 62,70 76,76.5 70,79.2 54,79.5 48,87 45.5,97 38,102 0,102')+M('132,80 148,60 212,60 212,122 148,122 133,97')+M('98,77.5 124,81.5 134,84 134,92 108,88 100,83')+L('122 79.5C128 82 131 86 130.5 93')+L('93 77.5C98 79 101 81 103 84');
  F.squat=[hautSq,basSq];
  const brasGob=M('44,79 76,77 96,78.5 124,80 136,84 136,106 118,106 100,108.5 82,101 44,104')+L('76 78C84 76 88 77 92 76')+KB(103.5,113,13)+O('80 78C72 82 69 92 68 104C67 113 70 121 76 122C82 122 90 112 98 104L95 96C90 98 86 101 84 104C84 97 86 91 88 86')+O('122 80C131 83 135 92 136 104C137 113 134 121 128 122C122 122 115 112 109 104L112 96C117 98 121 101 123 104C123 97 121 91 119 86')+O('93 94C97 91 101 93 101 97C101 102 97 105 93 103C90 101 90 96 93 94Z')+O('114 94C110 91 106 93 106 97C106 102 110 105 114 103C117 101 117 96 114 94Z');
  F.goblet=[hautSq+brasGob,basSq+G('translate(4 60.5)',brasGob)];
  // Fentes : sans les haltères.
  F.fentes=[src('0115-relaxation')+E(51.5,152,13,18.5)+M('14,124 28,127 29.5,140 30,157 41,160 41,166 14,166')+E(116,139,12.5,18)+L('44.5 126C43.5 140 42 152 42 167')+L('42 167C50 170 60 167 66 158')+O('30.5 142C29 150 29 158 33 163C37 165 41 162 42 156C43 150 42 145 40 141')+O('98.5 133C98 141 99 148 103 152C108 154 113 151 114 145C115 138 114 130 111.5 122'),
    src('0115-tension')+M('54,190 66,191 69,205 69.5,219 80,221 80,227 66,227 54,218')+E(91,215,12.5,18.5)+L('87 196C84 206 83 214 85 224C86 229 87 232 88 235')+L('85 223C92 226 101 226 110 218')+O('69.5 206C68 214 68 222 72 227C76 229 80 226 81 220C82 214 81 209 79.5 204')];
  // Swing : dos plat, charge entre les jambes, puis bras à l'horizontale.
  F.swing=[G('translate(200 7) scale(-1 1)',src('0107-relaxation')+M('40,186 64,186 66,196 68,214 62,222 40,222')+E(81,213,14,17)+E(105,219,12.8,18)+L('98.5 198C97 212 93 222 90 230')+L('120 198C118 212 114.5 224 112 236')+L('88.5 196C89 208 88 220 85 228')+KB(72,222,15)+O('62.5 190C61 197 63 203 68 203L77 203C81 202 81 196 78.5 190')),
    src('0092-relaxation')+M('172,-9 192,-9 192,30.5 172,30.5')+KB(226,55,15,-82)];
  // Rowing et développé : la kettlebell à la place de l'haltère.
  F['rowing-kettlebell']=[src('0024-relaxation')+M('114,148.5 129.5,148.5 131,175 114,175')+M('150.8,148.5 166,148.5 166,175 148,175')+KB(140,194,16)+O('130 158C129 165 131 169 135 169L145 169C149 169 150 165 149 158'),
    src('0024-tension')+M('79,70.5 91,70.5 91.5,95 79,95')+M('112.5,70.5 124,70.5 124.5,95 112.5,95')+L('124 81C119 84 114 88 110 90')+KB(103,114,15)+O('95 84C94 90 97 93 101 93L106 93C110 92 111 88 110.5 83')];
  F['developpe-epaules-kettlebell']=[src('0038-relaxation')+M('22,68 37.3,68 37.3,95 22,95')+M('56.6,68 72,68 72,94 56.6,94')+KB(29,102,14,38)+O('40 76C37 80 37 87 41 91L51 91C56 88 57 80 53 76C49 73 44 73 40 76Z'),
    src('0038-tension')+M('34,16 49.3,16 49.3,44 34,44')+M('68.6,16 84,16 84,44 68.6,44')+KB(38,54,14,42)+O('52 24C49 28 49 35 53 39L62 39C67 36 68 28 65 24C61 21 56 21 52 24Z')];
  // Planche sur les avant-bras.
  const pl=src('0188-tension')+M('10,95 54,95 64,99 70,104 88,106 94,109 94,172 10,172')+O('41 94C40 101 39 106 37 110C28 112 21 112 16 114C12 117 14 122 19 122C30 123 42 123 50 121C55 118 54 104 53.5 95')+O('70 100C69 109 67 116 64 120C54 122 44 122 37 124C32 127 34 134 40 135C54 137 72 137 82 135C90 132 90 116 88.5 102')+L('76 112C76 117 75 121 73 124',1.6);
  F.planche=[pl,pl];
  // Pompes piquées : le corps se plie aux hanches.
  const torse='0,40 101,40 112,64 122,68 130,84 124,99 108,104 88,106 70,100 52,96 0,96', jambes='108,56 245,56 245,112 128,112 124,99 131,84 122,69 110,66';
  const pique=L('107 40C110 31 117 23 129 20.5')+src('0188-tension',{clip:jambes,t:'translate(-8.4 -40) rotate(62 128 84)'})+src('0188-tension',{clip:torse,t:'rotate(-42 72 75)'});
  const brasLoin=src('0188-tension',{clip:'36,92 56,92 54,120 50,150 46,158 18,160 24,145 36,138'});
  F['pompes-piquees']=[brasLoin+pique+src('0188-tension',{clip:'64,90 90,90 92,104 90,126 84,142 78,166 34,168 36,158 62,146 68,128'}),
    O('40 112C30 116 24 126 26 134C24 142 22 146 20 150L14 155C14 159 24 159 32 156C34 148 38 138 40 132')+G('rotate(-21 164 150)',pique)+O('52 108C64 104 82 112 92 122C95 128 90 134 84 138C78 144 74 150 72 158C66 163 48 163 42 161C40 157 46 153 56 150C60 142 64 136 68 130C60 126 54 122 50 118')];
  // Relevé de genoux, en appui ou suspendu.
  const jb='83,94 88,90 100,89 116,91 130,90 146,96 149,112 142,135 136,150 139,166 148,180 144,188 100,188 98,168 104,152 97,141 89,127 83,110';
  F['releve-genoux-suspendu']=[src('0172-tension'),src('0172-tension')+M('22,172 48,176 50,166 102,160 104,230 22,230')+G('translate(-41 44)',src('0035-relaxation',{clip:jb})+M('113,122 125,122 124,154 119,154')+L('113 122C118 126 124 126 127 121',1.8))+L('28 161C34 168 42 174 50 178')];
  // Rameur : jambes pliées bras tendus, puis jambes poussées, poignée au ventre.
  const roue=(x)=>O(`${x-24} 130A24 24 0 1 1 ${x+24} 130A24 24 0 1 1 ${x-24} 130Z`)+O(`${x-9} 130A9 9 0 1 1 ${x+9} 130A9 9 0 1 1 ${x-9} 130Z`,2);
  const siege=(x)=>O(`${x} 152C${x-4} 153 ${x-4} 160 ${x} 161L${x+48} 161C${x+52} 160 ${x+52} 153 ${x+48} 152Z`)+L(`${x+12} 162L${x+12} 181`)+L(`${x+36} 162L${x+36} 181`);
  F.rameur=[L('150 96L250 112',2.2)+roue(242)+O('20 182L262 182L262 188L20 188Z',2)+src('0025-relaxation',{clip:'36,20 90,20 168,70 168,110 158,110 128,105 104,103 84,106 84,112 102,112 106,150 64,151.5 55,144 52,122 40,110'})+siege(56)+L('150 181L176 146',5)+O('84 114C96 107 110 104 122 104C130 105 133 110 134 117C138 130 144 144 149 155L164 146C169 145 171 149 168 153C160 163 152 172 143 176C137 176 135 172 136 166C128 156 121 146 117 134C112 140 106 146 100 149')+L('98 116C106 114 114 114 120 116',1.6)+L('126 124C129 134 134 146 139 155',1.6),
    L('101 94L262 112',2.2)+roue(254)+O('20 182L274 182L274 188L20 188Z',2)+src('0025-tension',{clip:'28,20 80,20 104,76 106,112 130,108 168,140 190,118 216,138 190,182 168,182 136,158 104,150 64,151.5 55,144 52,122 28,100'})+M('105,147.5 117,141 126,139 131,145 138,152 128,158 108,158')+L('20 182L274 182',2)+siege(56)];
  return F;
}
const cadre=s=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 400 360" width="400" height="360">${s}</svg>`;
// Dans la page : cadre chaque position au plus juste, même échelle et même sol
// pour les deux, puis change le noir en trait clair et le blanc en vide.
async function rendre([a,b,creux]){
  const im=s=>new Promise((o,n)=>{ const i=new Image(); i.onload=()=>o(i); i.onerror=n; i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s); });
  const toile=(l,h)=>{ const c=document.createElement('canvas'); c.width=l; c.height=h; const x=c.getContext('2d',{willReadFrequently:true}); x.fillStyle='#fff'; x.fillRect(0,0,l,h); x.imageSmoothingQuality='high'; return [c,x]; };
  const K=3, pos=[]; for(const s of [a,b]){ const [c,x]=toile(400*K,360*K); x.drawImage(await im(s),0,0,400*K,360*K); pos.push([c,x]); }
  // Le bassin qui tombe : les colonnes descendent, le plus au milieu du corps.
  if(creux){ const [c,x]=pos[1], [d,y]=toile(c.width,c.height); for(let i=0;i<c.width;i++){ const u=(i/K-20-creux[0])/(creux[1]-creux[0]), e=u>0&&u<1?Math.sin(Math.PI*u)**2*creux[2]*K:0; y.drawImage(c,i,0,1,c.height,i,e,1,c.height); } pos[1]=[d,y]; }
  const bo=pos.map(([c,x])=>{ const p=x.getImageData(0,0,c.width,c.height).data; let g=1e9,h=1e9,r=0,q=0; for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(p[(j*c.width+i)*4]<120){ if(i<g)g=i; if(i>r)r=i; if(j<h)h=j; if(j>q)q=j; } return [g,h,r,q]; });
  const h0=Math.min(bo[0][1],bo[1][1])-6, h1=Math.max(bo[0][3],bo[1][3])+6, l=Math.max(bo[0][2]-bo[0][0],bo[1][2]-bo[1][0])+12, k=Math.min(280/(h1-h0),320/l), W=Math.round(l*k), H=Math.round((h1-h0)*k), [c,x]=toile(W*2+16,H);
  pos.forEach(([s],i)=>{ const m=(bo[i][0]+bo[i][2])/2; x.drawImage(s,m-l/2,h0,l,h1-h0,i*(W+16),0,W,H); });
  const d=x.getImageData(0,0,c.width,c.height), p=d.data; for(let i=0;i<p.length;i+=4){ const v=Math.min(1,Math.max(0,(250-p[i])/190)); p[i]=226; p[i+1]=233; p[i+2]=255; p[i+3]=Math.round(Math.round(v*10)*25.5); } x.clearRect(0,0,c.width,c.height); x.putImageData(d,0,0);
  return c.toDataURL('image/webp',0.2).split(',')[1];
}
(async()=>{
  fs.mkdirSync(SRC,{recursive:true}); fs.mkdirSync(OUT,{recursive:true});
  const ids=[...new Set(Object.values(BASE).map(v=>v.slice(0,4)).concat(PIECES))].flatMap(i=>[i+'-relaxation.svg',i+'-tension.svg']).filter(f=>!fs.existsSync(path.join(SRC,f)));
  ids.forEach(f=>execFileSync('curl',['-sSf','-m','30','-o',path.join(SRC,f),ORIGINE+f]));
  const F=composer(), L={}; Object.entries(BASE).forEach(([k,v])=>{ const s={r:'-relaxation',t:'-tension'}; L[k]=[...v.slice(5)].map(o=>src(v.slice(0,4)+s[o])); }); Object.assign(L,F);
  const nav=await chromium.launch(), page=await nav.newPage(); let o=0, q=0;
  for(const k of Object.keys(L).sort()){ if(VOULUS.length&&!VOULUS.includes(k))continue; const w=Buffer.from(await page.evaluate(rendre,[cadre(L[k][0]),cadre(L[k][1]),k==='planche'&&[84,214,20]]),'base64'); fs.writeFileSync(path.join(OUT,k+'.webp'),w); o+=w.length; q++; }
  await nav.close(); console.log(q+' mouvements, '+Math.round(o/1024)+' Ko');
})();
