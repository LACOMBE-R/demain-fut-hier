/* Biomes et tirage du terrain. Tout dépend de la seed, rien du simulateur.
   Couleurs d'origine du mood board, sauf la mer : bleue à la demande de Rémi (encre à l'origine).
   MELANGE : false = un biome par planète, true = un biome par lieu. */
{
const MELANGE = true;
const BIOMES = [
  { nom: 'tempéré', relief: 'terrasse', veg: 'cone', maison: 'pignon', ciel: '#f2e3c2', terre: '#d22b1e', sombre: '#a81c14', pts: '#520b08', clair: '#f2e3c2', moyen: '#ddb878', ink: '#17120f', rouge: '#d22b1e', acc: '#efa022', eau: '#2c6e7a', mer: '#1f4e86', feuille: '#efa022' },
  { nom: 'aride', relief: 'mesa', veg: 'cactus', maison: 'cube', ciel: '#1f5a6b', terre: '#e2a93b', sombre: '#c98a20', pts: '#7a4a0e', clair: '#f4e9cf', moyen: '#ebcb8b', ink: '#10242e', rouge: '#c9301f', acc: '#c9412b', eau: '#3e8c9c', mer: '#173a70', feuille: '#1f7a6b' },
  { nom: 'polaire', relief: 'pic', veg: 'cone', maison: 'aigu', ciel: '#d8452b', terre: '#e6ece8', sombre: '#b9ccd0', pts: '#5e8796', clair: '#ffffff', moyen: '#9fb9c2', ink: '#14303f', rouge: '#d22b1e', acc: '#5e93a6', eau: '#5e93a6', mer: '#22558a', feuille: '#2f6477' },
  { nom: 'marécage', relief: 'butte', veg: 'rond', maison: 'pilotis', ciel: '#f0b23a', terre: '#3f7358', sombre: '#2c5744', pts: '#143529', clair: '#efe6c4', moyen: '#a9b98a', ink: '#0f2620', rouge: '#d8452b', acc: '#d8452b', eau: '#7fb3a2', mer: '#1d5480', feuille: '#8fb35a' }];
window.terrain = seed => {
  const r = SIM.rng(seed * 7919 + 13), u = (a, b) => a + (b - a) * r(), un = t => t[Math.floor(r() * t.length)], ordre = [0, 1, 2, 3, 4];
  const base = un(BIOMES); for (let i = 4; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ordre[i], ordre[j]] = [ordre[j], ordre[i]] }
  // biomes mélangés : trois au plus par planète ; la rivière garde le biome de base (ciel, mer, encre, points, stèle)
  let tirage; do tirage = ordre.map((_, l) => !MELANGE || l === 1 ? base : un(BIOMES)); while (MELANGE && (new Set(tirage).size < 2 || new Set(tirage).size > 3));
  const tour = u(0, 6.28);
  return { base, seed,
    lieux: ordre.map((place, l) => ({ biome: tirage[l], lo: tour + place * 1.2566 + u(-.12, .12), la: (place % 2 ? -1 : 1) * u(.08, .32), rayon: u(.53, .63) })),
    decal: [u(0, 50), u(0, 50), u(0, 50)], rugueux: u(.22, .42), grain: u(3, 5.5),
    riviere: { amp: u(.05, .11), freq: u(5, 12), ph: u(0, 6.28), larg: u(.05, .085) },
    monts: [...Array(2 + Math.floor(r() * 3))].map((_, i, t) => ({ u: -.72 + 1.4 * (i + .5) / t.length + u(-.1, .1), v: u(.84, 1.05), s: u(.6, 1), n: 3 + Math.floor(r() * 3) })),
    maison: { l: u(.23, .33), p: u(.19, .26), h: u(.16, .26), toit: u(.14, .24), etages: 1 + Math.floor(r() * 3), ailes: r() } };
};
window.habiller = b => { const m = (a, c, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - f) + parseInt(c.substr(i, 2), 16) * f).toString(16).padStart(2, '0')).join('');
  const n = parseInt(b.ciel.slice(1), 16), fonce = (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 125;
  for (const [k, v] of Object.entries({ ink: b.ink, pap: b.clair, red: b.rouge, ciel: b.ciel, titre: fonce ? '#ffffff' : b.ink })) document.documentElement.style.setProperty('--' + k, v) };
}
