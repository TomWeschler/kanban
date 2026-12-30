// Service worker — l'appli s'ouvre depuis l'appareil, et marche hors ligne.
//
// Règle absolue : on n'intercepte JAMAIS les appels authentifiés à Google
// (Sheets, identité). Ce sont des données vivantes et personnelles ; les servir
// depuis un cache afficherait un état périmé, ou pire, après déconnexion.
const VERSION = 'v2.41.0';
const SHELL   = 'kanban-shell-' + VERSION;   // la page et le code d'UNE version, toujours ensemble
const ASSETS  = 'kanban-assets';             // polices, fonds, images : gardés d'une version à l'autre
const IMAGES  = 'kanban-images';             // les cartes Pokémon, prises une fois chez les bases publiques
const GARDES  = [SHELL, ASSETS, IMAGES];

const PAGE = './index.html', CODE = './app.js?v=' + VERSION;
const DURABLES = ['./icones.js?i=1'];           // ne changent pas d'une version à l'autre : pris une seule fois
const AUTRES = [
  './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png',
  './sc-task.png', './sc-mic.png', './sc-note.png', './sc-newnote.png'
];

// Les seuls tiers gardés : des images publiques de cartes, sans rien de personnel.
const HOTES_IMAGES = ['assets.tcgdex.net', 'images.pokemontcg.io'];
const IMAGES_MAX = 4000;

// La page se sert depuis le cache : y ranger une vieille page sous une version
// neuve la figerait. On vérifie donc que chaque fichier porte bien CETTE
// version ; sinon l'installation échoue, l'ancienne version continue, entière,
// et le navigateur réessaiera.
async function prendre(u) {
  for (const cache of ['no-cache', 'reload']) {
    const r = await fetch(u, { cache });
    if (r.ok && (await r.clone().text()).includes(VERSION)) return r;
  }
  throw new Error('pas encore la ' + VERSION + ' : ' + u);
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const [page, code] = await Promise.all([prendre(PAGE), prendre(CODE)]);
    const c = await caches.open(SHELL), a = await caches.open(ASSETS);
    await Promise.all(DURABLES.map(async f => await a.match(f) || a.add(f)));
    // Un fichier annexe absent ne doit pas empêcher l'installation.
    await Promise.all([c.put(PAGE, page), c.put(CODE, code), ...AUTRES.map(f => c.add(f).catch(() => {}))]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(k => k.startsWith('kanban-') && !GARDES.includes(k)).map(k => caches.delete(k)));
    // Les fichiers numérotés (bourse/…?v=) d'une version passée ne serviront plus.
    const c = await caches.open(ASSETS);
    await Promise.all((await c.keys()).filter(q => { const v = new URL(q.url).searchParams.get('v'); return v && v !== VERSION; }).map(q => c.delete(q)));
    await alleger();
    await self.clients.claim();
  })());
});

const ranger = (nom, req, r) => { const copie = r.clone(); return caches.open(nom).then(c => c.put(req, copie)).catch(() => {}); };

// La page. Une ouverture ordinaire vient de l'appareil, sans attendre le
// réseau ; la sonde de version de l'appli fait venir la suivante derrière. Un
// rechargement (ou une adresse « ?v= » après purge) demande d'abord au réseau,
// quatre secondes au plus : c'est ainsi qu'arrive une nouvelle version.
async function page(req, url) {
  const garde = await caches.match(PAGE, { cacheName: SHELL });
  const frais = url.searchParams.has('v') || req.isReloadNavigation || ['no-cache', 'reload', 'no-store'].includes(req.cache);
  if (garde && !frais) return garde;
  const reseau = fetch(req);
  if (!garde) return reseau;
  return Promise.race([
    reseau.then(r => r.ok ? r : garde, () => garde),
    new Promise(f => setTimeout(() => f(garde), 4000))
  ]);
}

// Une image de carte : prise une fois, puis servie d'ici. Demandée « cors »
// pour en connaître la taille et l'état ; si l'hôte refuse, l'image passe
// comme d'habitude, sans être gardée.
let depuis = 0;
const refus = new Set();
async function image(e, url) {
  const c = await caches.open(IMAGES), la = await c.match(url.href);
  if (la) return la;
  if (refus.has(url.hostname)) return fetch(e.request);
  let r = null;
  try { r = await fetch(url.href, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'reload' }); }
  catch (_) { if (self.navigator.onLine) refus.add(url.hostname); return fetch(e.request); }
  if (r.ok) { const copie = r.clone(); e.waitUntil(c.put(url.href, copie).then(() => ++depuis >= 300 ? (depuis = 0, alleger()) : 0).catch(() => {})); }
  return r;
}
async function alleger() {
  const c = await caches.open(IMAGES), l = await c.keys();
  if (l.length > IMAGES_MAX) await Promise.all(l.slice(0, l.length - IMAGES_MAX + 500).map(q => c.delete(q)));   // les plus anciennes
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (_) { return; }

  if (url.origin !== self.location.origin) {
    if (req.destination === 'image' && HOTES_IMAGES.includes(url.hostname)) e.respondWith(image(e, url));
    return;                                                  // Google API / identité : jamais touché
  }

  // Sonde de version : toujours réseau, sinon l'app ne saurait jamais qu'elle
  // est périmée — c'est précisément le fichier qui sert à le détecter.
  if (url.pathname.endsWith('/version.json')) return;

  if (req.mode === 'navigate') {
    const ici = new URL('./', self.location).pathname;       // les autres pages du dossier ne sont pas l'appli
    if (url.pathname === ici || url.pathname === ici + 'index.html') e.respondWith(page(req, url));
    return;
  }

  // Les relevés de prix se renouvellent sans nouvelle version de l'app : réseau
  // d'abord, la copie ne sert que hors connexion.
  if (url.pathname.includes('/donnees/')) {
    e.respondWith(
      fetch(req).then(r => { if (r.ok) e.waitUntil(ranger(ASSETS, req, r)); return r; })
        .catch(() => caches.match(req).then(hit => hit || Response.error()))
    );
    return;
  }

  // Reste du même domaine (code, polices, fonds, icônes) : cache d'abord.
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) e.waitUntil(ranger(ASSETS, req, r)); return r; }))
  );
});
