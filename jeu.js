{
const { LIEUX, ACTIONS, monde, simuler, phrase, paire } = SIM, REVEILS = 7, $ = s => document.querySelector(s), B = document.body;
const majs = s => s[0].toUpperCase() + s.slice(1), calme = matchMedia('(prefers-reduced-motion:reduce)').matches, MOTS = { a: ACTIONS.map(majs), l: LIEUX.map(x => 'la ' + x) };
let P; try { P = Planete($('#c')) } catch (e) { console.error(e); $('#menu').innerHTML = '<h1>Demain fut hier</h1><p>La 3D ne démarre pas dans ce navigateur (WebGL indisponible).</p>' }
let vu = false, G, sel = {}, trou = null, raye = false;
const hasard = () => 1 + Math.floor(Math.random() * 9999), el = (k, x, p, c) => { const e = document.createElement(k); if (x) e.textContent = x; if (c) e.className = c; p.append(e); return e };

/* partie : vies = résultat de chaque génération, dans l'ordre */
function nouvelle(seed, conseils = [], vies = null) { G = { seed, conseils, W: monde(seed) }; G.res = simuler(G.W, conseils); G.vies = vies || [bilan()]; reveil() }
const bilan = () => ({ vit: G.res.vit, cause: G.res.cause, duree: G.res.duree });
function reveil() {
  const n = G.vies.length, fin = G.res.vivant ? 'gagne' : n > REVEILS ? 'perdu' : ''; B.className = fin ? 'fin reveil' : 'reveil'; sel = {}; bulle(); trou = null; raye = false; $('#carte').hidden = true; ecrire();
  P.construire(G.W, G.res, G.vies.slice(0, -1)); P.vitesse(0); P.recentrer(); P.viser(G.res.lieu);
  $('#temps').textContent = G.res.duree + ' ans'; $('#temps').setAttribute('aria-label', `La civilisation précédente a tenu ${G.res.duree} ans`); $('#votre').textContent = n === REVEILS ? 'Votre dernier conseil :' : 'Votre conseil :';
  if (!fin) return; const c = $('#carte'); c.replaceChildren(); el('h2', fin === 'gagne' ? 'Une lampe est allumée' : 'Plus personne ne lira', c);
  if (fin === 'perdu') { const d = el('details', '', c); el('summary', 'Voir ce qui aurait marché', d); for (const k of paire(G.W)) el('p', majs(phrase(k)), d) }
  const r = el('div', '', c, 'r'); for (const [x, f] of [['Autre monde', () => nouvelle(hasard())], ['Rejouer', () => nouvelle(G.seed)]]) el('button', x, r, 'plein').onclick = f; c.hidden = false;
}

/* phrase à trous en bas de l'écran ; survoler un lieu y amène la planète */
function ecrire() {
  const fini = sel.a != null && sel.l != null, p = $('#phrase');
  p.replaceChildren(...['a', 'l'].map(k => { const b = document.createElement('button'); b.id = 't' + k; b.textContent = sel[k] == null ? '\u00a0' : MOTS[k][sel[k]]; b.setAttribute('aria-expanded', trou === k); b.setAttribute('aria-label', { a: 'Action', l: 'Lieu' }[k] + (sel[k] == null ? ', à compléter' : ' : ' + MOTS[k][sel[k]])); b.onclick = () => { trou = trou === k ? null : k; ecrire() }; return b }));
  if (fini) { const g = el('button', raye ? 'Raye un ancien conseil' : 'Éduquer', p, 'plein'); g.id = 'graver'; g.onclick = () => { if (G.conseils.length < 3) graver(-1); else { raye = !raye; ecrire() } } } else raye = false;
  B.classList.toggle('choix', !!trou); const z = $('#mots'); z.replaceChildren(); if (trou) MOTS[trou].forEach((x, i) => { const b = el('button', x, z); b.id = trou + i; if (trou === 'l') b.onpointerenter = b.onfocus = () => P.viser(i); b.onclick = () => { sel[trou] = i; if (trou === 'l') P.viser(i); trou = trou === 'a' && sel.l == null ? 'l' : null; ecrire() } }); else if (!vu) el('span', 'Survole ou touche les traces pour comprendre', z).id = 'aide';
  const o = $('#actifs'); o.replaceChildren(); o.className = raye ? 'raye' : ''; G.conseils.forEach((c, i) => { const e = el(raye ? 'button' : 'span', majs(phrase(c)), el('li', '', o)); if (raye) { e.id = 'r' + i; e.onclick = () => graver(i) } });
}
function graver(i) {
  if (i >= 0) G.conseils.splice(i, 1); G.conseils.push({ ...sel }); G.res = simuler(G.W, G.conseils); G.vies.push(bilan()); bulle(); B.className = 'dort';
  const t0 = performance.now() + (calme ? 0 : 1300), T = 1200 + G.res.duree * 2.4, pas = () => { const f = Math.max(0, Math.min(1, (performance.now() - t0) / T)); $('#an').textContent = Math.round(f * G.res.duree); f < 1 ? setTimeout(pas, 40) : setTimeout(reveil, calme ? 0 : 700) }; pas();
}
/* description au survol (souris) ou au toucher */
function bulle(x, y) {
  const b = $('#bulle'), c = $('#cible'), s = x == null || !G ? null : P.sous(x, y); b.hidden = !s; c.hidden = !s || !s.r; if (!s) return; if (!vu) { vu = true; $('#aide')?.remove() }
  if (b.dataset.t !== s.t[0] + s.t[1]) { b.dataset.t = s.t[0] + s.t[1]; b.replaceChildren(); el('b', s.t[0], b); el('span', s.t[1], b) }
  if (s.r) { c.style.width = c.style.height = 2 * s.r + 'px'; c.style.transform = `translate(${s.x - s.r}px,${s.y - s.r}px)` }
  const L = b.offsetWidth, H = b.offsetHeight, r = s.r || 14, cx = s.r ? s.x : x, cy = s.r ? s.y : y, bx = Math.max(10, Math.min(innerWidth - L - 10, cx - L / 2)), by = cy - r - H - 8; b.style.transform = `translate(${bx}px,${by < 10 ? Math.min(innerHeight - H - 10, cy + r + 8) : by}px)`;
}
/* nuages du menu : cumulus à base plate, un ton clair et une ombre en points ; g et d = côté vers lequel ils s'écartent */
function nuages() {
  const W = innerWidth, H = innerHeight, r = SIM.rng(5), haut = W < 700, u = haut ? H * .8 : Math.min(W, H * 1.7), B1 = '#f2e3c2', B2 = '#e2a45a', B3 = '#eccb94'; let x = '';
  // [centre x, base y, largeur, couleur, côté, retard]
  const L = [[.3, .84, .62, B2, 'g', .25], [.74, .8, .56, B2, 'd', .2], [.01, haut ? .56 : .5, .2, B2, 'g', .1], [1, haut ? .1 : .13, .26, B2, 'd', .15], [.08, 1.04, .74, B3, 'g', 0], [.95, 1.03, .7, B3, 'd', .05], [.5, 1.12, .7, B1, 'g', .12]];
  L.forEach(([cx, cy, l, c, s, t], i) => { const w = u * l, X = W * cx, Y = H * cy, n = 6, o = [...Array(n)].map((_, k) => { const f = (k + .5) / n * 2 - 1, q = w * (.085 + .085 * Math.cos(f * 1.4) + r() * .035); return [X + f * w * .4, Y - q * (.55 + .75 * Math.cos(f * 1.5)), q] });
    const boules = (dx, dy) => o.map(b => `<circle cx="${(b[0] + dx).toFixed(1)}" cy="${(b[1] + dy).toFixed(1)}" r="${b[2].toFixed(1)}"/>`).join('') + `<rect x="${(X - w * .5 + dx).toFixed(1)}" y="${(Y - w * .13 + dy).toFixed(1)}" width="${w.toFixed(1)}" height="${(w * .13).toFixed(1)}" rx="${(w * .065).toFixed(1)}"/>`;
    x += `<clipPath id="n${i}">${boules(0, 0)}</clipPath><clipPath id="b${i}"><rect x="${X - w}" y="${Y - 2 * w}" width="${2 * w}" height="${2 * w}"/></clipPath><g class="${s}" style="transition-delay:${t}s"><g clip-path="url(#b${i})"><g fill="${c}">${boules(0, 0)}</g><g clip-path="url(#n${i})"><rect x="${X - w}" y="${Y - 2 * w}" width="${2 * w}" height="${2 * w}" fill="url(#pts)"/><g fill="${c}">${boules(-w * .035, -w * .035)}</g></g></g></g>` });
  $('#ciel').innerHTML = `<defs><pattern id="pts" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0h2v2H0zM2 2h2v2H2z" fill="#a81c14"/></pattern></defs><rect id="fond" width="100%" height="100%" fill="#d22b1e"/>${x}`;
}
nuages(); addEventListener('resize', () => { if (!G) nuages() });
function ouvrir() { B.classList.add('ouvre'); setTimeout(() => { $('#nuages').style.display = 'none' }, calme ? 0 : 4200) }
// Démarrer : les nuages s'écartent sur le prologue ; la partie commence quand on ouvre les yeux
$('#debut').onclick = () => { $('#prologue').hidden = false; ouvrir(); setTimeout(() => $('#yeuxouverts').focus({ preventScroll: true, focusVisible: false }), calme ? 0 : 5000) };
$('#yeuxouverts').onclick = () => { const h = /^#monde-(\d+)$/.exec(location.hash); $('#nuages').style.display = 'none'; nouvelle(h ? +h[1] : hasard()); $('#prologue').hidden = true };

if (P) {
  const c = $('#c'), libre = () => G && !B.classList.contains('dort'), doigts = new Map; let ecart = 0, bouge = 0;
  c.onpointerdown = e => { doigts.set(e.pointerId, [e.clientX, e.clientY]); ecart = 0; bouge = 0; c.setPointerCapture(e.pointerId) };
  c.onpointermove = e => { const d = doigts.get(e.pointerId); if (!libre()) return; if (!d) { if (e.pointerType === 'mouse') bulle(e.clientX, e.clientY); return } const dx = e.clientX - d[0], dy = e.clientY - d[1]; bouge += Math.hypot(dx, dy); if (bouge > 6) bulle(); doigts.set(e.pointerId, [e.clientX, e.clientY]);
    if (doigts.size === 1) return P.tourner(dx, dy); const [a, b] = [...doigts.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ecart) P.zoomer(q / ecart, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ecart = q };
  c.onpointerup = e => { doigts.delete(e.pointerId); ecart = 0; if (libre() && bouge < 7) bulle(e.clientX, e.clientY) }; c.onpointercancel = e => { doigts.delete(e.pointerId); ecart = 0 }; c.onpointerleave = e => { if (e.pointerType === 'mouse') bulle() };
  $('#vue').addEventListener('wheel', e => { e.preventDefault(); bulle(); if (libre()) P.zoomer(Math.exp(-e.deltaY * (e.deltaMode ? .05 : e.ctrlKey ? .01 : .0016)), e.clientX, e.clientY) }, { passive: false });
  addEventListener('keydown', e => { if (!libre()) return; const k = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (k) P.tourner(...k); if (e.key === '+' || e.key === '-') P.zoomer(e.key === '+' ? 1.3 : 1 / 1.3, innerWidth / 2, innerHeight / 2); if (e.key === 'Escape' && trou) { trou = null; ecrire() } });
  { const W = monde(hasard()); P.construire(W, simuler(W, []), []) } P.vitesse(calme ? 0 : .12);
  const boucle = ms => { P.image(ms); requestAnimationFrame(boucle) }; requestAnimationFrame(boucle);
  // une nouvelle version de la page ne doit pas perdre la partie ; les parties d'avant la simplification sont abandonnées
  const hot = window.claude?.hot; hot?.snapshot(() => G ? { v: 6, seed: G.seed, conseils: G.conseils, vies: G.vies } : {}); const reprise = s => { if (s && s.v === 6) { nouvelle(s.seed, s.conseils, s.vies); $('#nuages').style.display = 'none' } }; hot?.ready ? hot.ready(reprise) : reprise(hot?.data);
}
}
