// ── Les carnets dans l'appli : ce que Jarvis, le coach et le comptable retiennent ──
const {chromium}=require('playwright');
const {classeur,NAVIGATEUR,bilan}=require('./classeur.js');
const R=[];const chk=(n,ok,d='')=>R.push([n,!!ok,typeof d==='string'?d:JSON.stringify(d)]);
const jour=n=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const T=['id','title','column','importance','due_date','created_at','completed_at','notes','project','recurrence','checklist','snoozes','blocked_by'];
const OPS=['id','date','source','type','donnees','etat','updated_at'], CA=['id','date','role','texte','fin','source','statut','updated_at'], J=Date.now();
const op=(id,type,d,etat='',source='telegram')=>[String(id),jour(0),source,type,JSON.stringify(d),etat,jour(0)];

(async()=>{
const b=await chromium.launch({executablePath:NAVIGATEUR});
const ctx=await b.newContext({viewport:{width:1400,height:950},locale:'fr-FR',timezoneId:'Europe/Paris'});
const maint=new Date(), le=jour(0)+' '+String(maint.getHours()).padStart(2,'0')+':'+String(maint.getMinutes()).padStart(2,'0');
const C=classeur({tasks:[T,['1','Payer la cantine','x','4',jour(0),jour(-5),'','','Perso','','','0','']],habits:[['id','title','frequency','reward_eur','category','active']],habits_log:[['id','habit_id','date','reward_eur','category','niveau']],
  jarvis_config:[['cle','valeur','updated_at']],jarvis_ops:[OPS],jarvis_demandes:[['id','date','source','type','texte','etat','reponse','actions','updated_at']],
  jarvis_etat:[['cle','valeur','updated_at'],['battement',JSON.stringify({le,version:'10',web:'10',telegram:true,assistant:true,mode:'instantane'}),'']]});
await C.brancher(ctx);
const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).split('\n')[0]));
await p.goto('http://127.0.0.1:8899/index.html',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof crVolet==='function');
const att=ms=>p.waitForTimeout(ms), voir=async f=>{ for(let i=0;i<40;i++){ if(f())return true; await att(100); } return false; }, F=n=>C.O[n]||[], N=()=>F('jarvis_carnets').slice(1).filter(l=>l[6]!=='supprime'), de=t=>N().find(l=>l[3].includes(t))||[];
await p.evaluate(async()=>{ window.TO=[]; const t0=toast; window.toast=(m,k)=>{ TO.push(m); t0(m,k); }; window.sysRapportAuto=()=>{}; accessToken='T'; cfg.spreadsheetId='S'; try{ sysAnnonce=()=>{}; }catch(e){} await loadFromSheets(); await jvSync(true); switchPage('today'); });
await att(400);

// La ligne de saisie
await p.fill('#capIn','j\'ai mal au genou depuis hier'); chk('l\'aperçu dit où ça va, et jusqu\'à quand',/📒 Sport et santé, jusqu'au/.test(await p.textContent('#capAp')),await p.textContent('#capAp'));
await p.press('#capIn','Enter'); await att(500); chk('une phrase sur toi va au carnet, pas dans les tâches',de('genou')[2]==='coach'&&de('genou')[4]===jour(28)&&F('tasks').length===2&&(await p.inputValue('#capIn'))==='',F('jarvis_carnets'));
await p.click('.toast-undo:has-text("Annuler")'); await att(400); chk('« Annuler » l\'efface',!N().length,F('jarvis_carnets'));
await p.fill('#capIn','pas dispo demain'); await p.press('#capIn','Enter'); await att(400); await p.click('.toast-undo:has-text("tâche")'); chk('« C\'est une tâche » la convertit',await voir(()=>!N().length&&F('tasks').some(r=>/^Pas dispo/.test(r[1])&&r[4]===jour(1))),F('tasks'));
await p.evaluate(()=>capturer('retiens que je déteste le rameur')); await p.evaluate(()=>capturer('Retiens que je déteste le rameur')); await att(400); chk('dite deux fois, notée une fois',N().length===1&&de('rameur')[4]===''&&await p.evaluate(()=>TO.some(x=>/déjà dans le carnet/.test(x))),N());
await p.evaluate(()=>capturer('j\'ai mal au dos',{proj:'Perso'})); chk('un lien qui fixe un projet crée une tâche',await voir(()=>N().length===1&&F('tasks').some(r=>/mal au dos/i.test(r[1]))));

// Ce que le serveur a noté
F('jarvis_ops').push(op(J-900,'carnet',{role:'finances',texte:'Mon loyer passe à 900 €',fin:''}),op(J-800,'carnet',{role:'coach',texte:'Séances le <b>matin</b>',fin:''},'','assistant'),op(J-700,'carnet',{role:'tous',texte:'Déjà annulée',fin:''},'annule'),op(J-600,'carnet',{role:'jarvis',texte:'À effacer',fin:''}),op(J-500,'oubli',{id:'j'+(J-600)}));
await p.evaluate(()=>jvSync()); await att(700); chk('les notes de Telegram et de Claude se rangent',de('loyer')[0]==='j'+(J-900)&&de('matin')[5]==='assistant'&&!de('Déjà')[0]&&!de('effacer')[0]&&F('jarvis_ops').slice(1).every(l=>l[5]),F('jarvis_ops'));
chk('le message se lit',await p.evaluate(()=>TO.some(x=>/^Jarvis : .*notes retenues/.test(x))),await p.evaluate(()=>TO.join(' | ')));
F('jarvis_ops').forEach(l=>{ if(l[0]===String(J-900))l[5]=''; }); const n0=F('jarvis_carnets').length; await p.evaluate(()=>jvSync()); await att(500); chk('rejouée, une note ne se double pas',F('jarvis_carnets').length===n0);
F('jarvis_ops').push(op(J-100,'annuler',{ref:String(J-800)})); await p.evaluate(()=>jvSync()); await att(500); chk('« Effacer » sur Telegram après coup la retire',!de('matin')[0]);
F('jarvis_carnets').push(['t1',jour(-3),'coach','Écrite <img src=x onerror=alert(1)>','','','actif',''],['t2',jour(-40),'coach','Mal à l\'épaule',jour(-2),'','actif','']); await p.evaluate(()=>jvSync()); await att(300);
chk('une ligne ajoutée ailleurs arrive sans recharger',await p.evaluate(()=>!!JV_CARNET.trouver('t1')));
await p.evaluate(async()=>{ const s=jvSync(); JV_CARNET.mettre({id:'t9',date:td(),role:'jarvis',texte:'Pendant la lecture',fin:'',source:'',statut:'actif'}); await s; }); chk('une ligne écrite pendant la lecture n\'est pas perdue',await p.evaluate(()=>!!JV_CARNET.trouver('t9'))); await p.evaluate(()=>JV_CARNET.retirer('t9'));

// La page Jarvis : lire, corriger, effacer
await p.evaluate(()=>switchPage('jarvis')); await att(300); await p.click('.jv-sait>summary'); await att(100); let x=await p.innerText('#jvPage');
chk('les carnets se lisent par rôle',/Sport et santé/.test(x)&&/Argent\s+fermé/.test(x)&&!/comptable|coach/i.test(x)&&/rameur/.test(x)&&/loyer/.test(x)&&/Ta fiche/i.test(x)&&!(await p.$('#jvPage img')),x); chk('ce qui est passé est à part',/Passé, plus personne ne le lit \(1\)/.test(x));
await p.click('.fi-m:has-text("rameur")'); await att(300); await p.fill('#fi_c_texte','Pas de rameur ni de vélo'); await p.selectOption('#fi_c_role','tous'); await p.fill('#fi_c_fin',jour(10)); await p.click('#fiModal .btn-primary'); await att(500);
chk('une ligne se corrige : texte, lecteur, durée',de('vélo')[2]==='tous'&&de('vélo')[4]===jour(10)&&!de('déteste')[0]&&/Pas de rameur/.test(await p.innerText('#jvPage')),N());
await p.click('.fi-r:has-text("loyer") .clo-b'); await att(400); chk('elle s\'efface',!de('loyer')[0]); await p.click('.toast-undo:has-text("Annuler")'); await att(400); chk('...et revient',!!de('loyer')[0]);
await p.click('button:has-text("＋ Une ligne")'); await att(300); await p.click('#fiModal .btn-primary'); await att(150); chk('une ligne vide est refusée, avec le bon mot',await p.evaluate(()=>TO.includes('Écris ce qu\'il faut retenir'))); await p.fill('#fi_c_texte','Le mercredi soir est pris'); await p.click('#fiModal .btn-primary'); await att(500); chk('on peut en écrire une à la main',de('mercredi')[2]==='tous'&&de('mercredi')[1]===jour(0),N());
await p.fill('#jvQ','retiens que je préfère une grosse tâche par jour'); await p.press('#jvQ','Enter'); await att(500); chk('« retiens que… » dans la page Jarvis se note, sans déranger Claude',de('grosse tâche')[2]==='jarvis'&&F('jarvis_demandes').length===1,N());
await p.fill('#jvQ','j\'ai mal au dos, je fais quoi demain ?'); await p.press('#jvQ','Enter'); await att(500); chk('une question sur ton corps va au coach',(F('jarvis_demandes')[1]||[])[3]==='coach_question',F('jarvis_demandes'));

// Chez le coach et le comptable
await p.evaluate(()=>{ coVue='semaine'; switchPage('sport'); }); await att(500); await p.click('#coQuestion summary'); await att(200); x=await p.innerText('#coQuestion'); chk('le coach montre le sien et le commun, rien d\'autre',/Écrite/.test(x)&&/mercredi/.test(x)&&!/loyer|grosse tâche|épaule/.test(x),x);
await p.evaluate(()=>coQuestion()); chk('le volet reste ouvert quand la page se redessine',await p.evaluate(()=>document.querySelector('#coQuestion details').open)); await p.click('#coQuestion button:has-text("＋ Une ligne")'); await att(300); chk('une ligne ajoutée ici est pour le coach',(await p.inputValue('#fi_c_role'))==='coach'); await p.evaluate(()=>closeFiche());
x=await p.evaluate(()=>fcQuestionHtml()); chk('finances fermées : le carnet le dit',/Jarvis n'en tient pas compte/.test(x)&&/loyer/.test(x)); x=await p.evaluate(async()=>{ await jvRegler({finances:'totaux'}); return fcQuestionHtml(); }); chk('finances ouvertes : il se lit avec la question',/Argent/.test(x)&&!/n'en tient pas compte/.test(x)&&!/grosse tâche/.test(x));
chk('la recherche les trouve et ouvre la page Jarvis',await p.evaluate(()=>typeof FICHES.jarvis_carnets.ligne(JV_CARNET.lignes[0]).titre==='string'&&FICHES.jarvis_carnets.page==='jarvis')); chk('la sauvegarde les emporte',await p.evaluate(()=>BK_TABLES.some(t=>t[0]==='jarvis_carnets')));
for(const [nom,w] of [['pc',1400],['tel',390]]){ await p.setViewportSize({width:w,height:900}); for(const pg of ['jarvis','sport']){ await p.evaluate(k=>{ document.querySelectorAll('.toast').forEach(t=>t.remove()); switchPage(k); },pg); await att(300); chk(`${pg} tient (${nom})`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)); if(process.env.CAPTURE)await p.screenshot({path:`${process.env.CAPTURE}carnets_${pg}_${nom}.png`,fullPage:true}); } }
await b.close(); bilan(R,errs);
})().catch(e=>{ console.error(e); process.exit(1); });
