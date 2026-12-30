/* Demain fut hier : simulateur (2026-12-30, six motifs). L'espèce vit dans un lieu et se nourrit dans un lieu.
   Mauvais endroit pour vivre : inondation, incendie, froid. Trop pris à un endroit : glissement (forêt), sécheresse (rivière), famine (ailleurs).
   Chaque menace a une échéance ; la plus proche décide de la durée et du motif. Écarter ce motif allonge donc toujours la durée jusqu'à l'échéance suivante.
   Conseil = {a: action, l: lieu}. Le plus récent l'emporte. */
(function (root) {
  const LIEUX = ['forêt', 'rivière', 'plaine', 'côte', 'colline'], ACTIONS = ['habiter', 'quitter', 'exploiter', 'protéger'], BUT = 1000, TOUS = [];
  for (let a = 0; a < 4; a++) for (let l = 0; l < 5; l++) TOUS.push({ a, l });
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  const melange = (r, t) => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]] } return t };
  const MENACES = [['incendie'], ['inondation'], ['froid'], ['inondation'], ['froid', 'froid', 'incendie']];
  function tirage(seed, r) {
    const fertile = Math.floor(r() * 5), surs = melange(r, [0, 1, 2, 3, 4]).slice(0, 1 + Math.floor(r() * 2));
    // cap : années de réserve ; g : part de la récolte qui repousse ; h : menace ; f : ampleur visible, 1 ou 2 ; th : son échéance
    const lieux = LIEUX.map((_, l) => { const m = MENACES[l]; return { cap: 50 + Math.floor(r() * 130), g: l === fertile ? 1 : .1 + r() * .6, h: surs.includes(l) ? null : m[Math.floor(r() * m.length)], f: r() < .5 ? 1 : 2, th: 90 + Math.floor(r() * 330) } });
    let faim, abri; do faim = melange(r, [0, 1, 2, 3, 4]); while (faim[0] === fertile); do abri = melange(r, [0, 1, 2, 3, 4]); while (surs.includes(abri[0]));
    return { seed, lieux, fertile, surs, faim, abri };
  }
  // ordre des lieux pour un besoin : conseils récents d'abord, puis les habitudes
  const dernier = (conseils, oui, non, l) => { for (let i = conseils.length - 1; i >= 0; i--) if (conseils[i].l === l && (conseils[i].a === oui || conseils[i].a === non)) return conseils[i].a };
  function simuler(W, conseils) {
    const proteges = LIEUX.map((_, l) => dernier(conseils, 2, 3, l) === 3);
    const voulu = (oui, non) => conseils.filter(k => k.a === oui && dernier(conseils, oui, non, k.l) === oui).map(k => k.l).reverse();
    const abri = [...new Set([...voulu(0, 1), ...W.abri])].filter(l => dernier(conseils, 0, 1, l) !== 1), vit = abri.length ? abri[0] : W.abri[4], H = W.lieux[vit];
    const th = H.h ? H.th : Infinity;
    let besoin = 1, mange = -1, tf = 40; const appoint = [];
    for (const l of new Set([...voulu(2, 3), ...W.faim])) {
      const g = W.lieux[l].g;
      if (proteges[l]) { besoin -= g; appoint.push(l); if (besoin <= 1e-9) { mange = l; tf = Infinity; break } continue }
      mange = l; tf = g >= besoin ? Infinity : W.lieux[l].cap / (besoin - g); break;
    }
    if (mange < 0) mange = W.faim[0];
    let cause = mange === 0 && !proteges[0] ? 'glissement' : mange === 1 && !proteges[1] ? 'secheresse' : 'famine';
    const t = Math.min(th, tf), vivant = t >= BUT, parAbri = th <= tf; cause = vivant ? null : parAbri ? H.h : cause;
    return { duree: Math.min(BUT, Math.round(t)), vivant, cause, lieu: vivant || parAbri || cause === 'glissement' ? vit : mange, vit, mange, appoint, proteges, reste: tf === Infinity ? 1 : Math.max(0, 1 - Math.min(t, BUT) / tf) };
  }
  const paire = W => { for (const k of TOUS) for (const q of TOUS) if (simuler(W, [k, q]).vivant) return [k, q] };
  // jamais gagné d'un seul conseil, toujours gagnable en deux
  function monde(seed) { for (let i = 0; ; i++) { const W = tirage(seed, rng(seed * 977 + i * 7919)); if (!TOUS.some(k => simuler(W, [k]).vivant) && paire(W)) return W } }
  const phrase = c => `${ACTIONS[c.a]} la ${LIEUX[c.l]}`;
  root.SIM = { LIEUX, ACTIONS, BUT, TOUS, rng, monde, simuler, phrase, paire };
})(typeof window !== 'undefined' ? window : globalThis);
