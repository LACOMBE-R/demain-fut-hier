/* La planète : aplats à deux tons sans contour, ombres en points de 2 px, d'après le mood board. */
window.Planete = function (canvas) {
  const T = THREE, R = 3, V = (x, y, z) => new T.Vector3(x, y, z), C = h => new T.Color(h);
  T.ColorManagement.enabled = false;
  const ren = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); ren.outputColorSpace = T.LinearSRGBColorSpace;
  const REG = [0, 1, 2, 3, 4].map(() => ({ lo: 0, la: 0, c: V(0, 0, 1), e: V(1, 0, 0), n: V(0, 1, 0), b: null })), L = V(-.72, .2, .66).normalize(), LB = V(-.34, .3, .89).normalize(), soleil = L.clone(), bord = LB.clone(); let Z = null;
  // teintes qui gardent leur sens quel que soit le biome de base, toutes prises dans les palettes des planches
  const NEIGE = '#ffffff', GLACE = '#9fb9c2', BOUE = '#7a4a0e';
  const NO = `float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 v3(vec3 p){return vec3(vn(p),vn(p+7.3),vn(p+15.1))-.5;}
`;
  // points d'ombre : damier rond à densité 8/16, pas de 2 px
  const PT = `uniform float uPx;uniform vec3 uInk,uOmb;float pts(){vec2 c=floor(gl_FragCoord.xy/uPx/2.);return mod(c.x+c.y,2.);}
`;
  const U = { uL: { value: soleil }, uLb: { value: bord }, uPx: { value: 1 }, uInk: { value: C('#000') }, uOmb: { value: C('#000') } };
  const VS = `attribute vec3 color,cote;attribute float alt;varying vec3 vC,vS,vN,vU;uniform float uSh;uniform vec3 uL;void main(){vec3 p=position;vU=normalize(p);if(uSh>.5){float h=max(length(p)-3.-alt,0.);p=normalize(vU*3.-(uL-vU*dot(uL,vU))*h*.95)*(2.99+.018*smoothstep(0.,.03,h)+alt*1.02);}vC=color;vS=cote;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
  const mat = (sh, fs) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: PT + 'varying vec3 vC,vS,vN,vU;uniform vec3 uL;void main(){' + fs + '}', side: sh ? T.DoubleSide : T.FrontSide, uniforms: { ...U, uSh: { value: sh } } });
  const mPlein = mat(0, 'vec3 n=normalize(vN);float w=fwidth(dot(n,uL));gl_FragColor=vec4(dot(n,normalize(vU))>.9?vC:mix(uInk,vS,smoothstep(.12-w,.12+w,dot(n,uL))),1.);'), mOmbre = mat(1, 'if(pts()<.5)discard;gl_FragColor=vec4(uOmb,1.);');

  const sc = new T.Scene, glob = new T.Group, cam = new T.PerspectiveCamera(28, 1, 1, 60); sc.add(glob);
  const vec = n => ({ value: Array.from({ length: n }, () => C('#000')) });
  const sol = new T.Mesh(new T.SphereGeometry(R, 200, 120), new T.ShaderMaterial({
    uniforms: { ...U, uC: { value: REG.map(r => r.c) }, uS: vec(5), uRay: { value: [0, 0, 0, 0, 0] }, uO: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 1, -9)) }, uRv: { value: new T.Vector4 }, uDec: { value: V() }, uCat: { value: new T.Vector4(0, 0, 1, -9) }, uCat2: { value: V(0, 0, 1) }, uAxe: { value: V(0, 1, 0) }, uTyp: { value: 0 }, uFor: { value: C('#000') }, uSec: { value: 0 }, uTer: { value: C(BOUE) }, uBra: { value: C('#000') }, uMer: { value: C('#000') }, uNei: { value: C(NEIGE) }, uGla: { value: C(GLACE) }, uPap: { value: C('#000') }, uMoy: { value: C('#000') }, uEau: { value: C('#000') }, ue: { value: REG[1].e }, un: { value: REG[1].n } },
    vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NO + PT + `varying vec3 vP;uniform vec3 uLb,uFor,uC[5],uS[5],uDec,uPap,uMoy,uEau,uTer,uSom,ue,un,uCat2,uAxe;uniform vec3 uMer,uBra,uNei,uGla;uniform vec4 uO[6],uRv,uCat;uniform float uRay[5],uSec,uTyp;
float joint(vec3 p){vec3 i=floor(p),f=fract(p),mr=vec3(0.);float m=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),r=g+.5+.8*v3((i+g)*1.7)-f;float d=dot(r,r);if(d<m){m=d;mr=r;}}
float e=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),r=g+.5+.8*v3((i+g)*1.7)-f;if(dot(mr-r,mr-r)>1e-4)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return e;}
void main(){vec3 n=normalize(vP),nd=n+uDec,fin=v3(nd*26.)*.022,q=normalize(n+v3(nd*2.6)*.4+fin);float bd=9.;vec3 c=vec3(0.);int id=0;
for(int i=0;i<5;i++){float d=acos(clamp(dot(q,uC[i]),-1.,1.))-uRay[i]+.585;if(d<bd){bd=d;c=uS[i];id=i;}}
vec3 qo=normalize(n+v3(nd*3.4+40.)*.34+fin);float oc=9.;for(int i=0;i<6;i++)oc=min(oc,acos(clamp(dot(qo,uO[i].xyz),-1.,1.))-uO[i].w);float w=fwidth(oc);
// taches du lieu : sous-bois sombre en forêt, sable clair sur la côte
float t0=acos(clamp(dot(n,uC[0]),-1.,1.))+(vn(nd*4.)-.5)*.3+(vn(nd*16.)-.5)*.03-.36,t3=acos(clamp(dot(n,uC[3]),-1.,1.))+(vn(nd*4.+9.)-.5)*.34+(vn(nd*16.)-.5)*.03-.3,wt=fwidth(t0),wu=fwidth(t3);
c=mix(uFor,c,smoothstep(-wt,wt,t0));c=mix(uPap,c,smoothstep(-wu,wu,t3));
float u=dot(n,ue),v=dot(n,un),rv=id==1?abs(v-uRv.x*sin(u*uRv.y+uRv.z))-uRv.w*(1.-smoothstep(.36,.42,-u)*1.2):9.;
vec3 ba=uCat2-uCat.xyz;float hh=clamp(dot(n-uCat.xyz,ba)/max(dot(ba,ba),1e-5),0.,1.);float z=acos(clamp(dot(n,normalize(uCat.xyz+ba*hh)),-1.,1.))-uCat.w*(1.-.45*hh)+(vn(nd*3.5)-.5)*.3+(vn(nd*13.)-.5)*.05,wz=fwidth(z),dz=smoothstep(-wz,wz,z);
float j=1.,wj=.01;if(uTyp>4.5||uSec>.5){j=joint(n*5.2+uDec);wj=fwidth(j);}float fi=smoothstep(.02-wj,.02+wj,j),wr=fwidth(rv);
if(rv<.02)c=mix(uSec>.5?mix(uInk,uPap,fi*smoothstep(-.006+wr,-.006-wr,rv)):uEau,c,smoothstep(-wr,wr,rv));
// zone de la catastrophe : un aplat, un bord franc
if(z<.12&&uTyp>.5){vec3 k=c;float bz=smoothstep(-.011-wz,-.011+wz,z);
if(uTyp<1.5)k=mix(uEau,uPap,bz);
else if(uTyp<2.5){float e=vn(nd*15.),we=fwidth(e);k=mix(uInk,uBra,smoothstep(.84-we,.84+we,e));if(z>0.&&z<.05+.07*vn(nd*9.)&&pts()>.5)c=uInk;}
else if(uTyp<3.5)k=mix(uNei,uGla,smoothstep(-.03-wz,-.03+wz,z));
else if(uTyp<4.5)k=uTer;
else if(uTyp<5.5){k=mix(uInk,rv<0.?uPap:uMoy,fi*(1.-bz));if(rv<9.)k=mix(uInk,k,smoothstep(.004,.004+wr,abs(rv)));}
else {float a=dot(n,uAxe)*13.,l=floor(a),e=abs(fract(a)-.5),we=fwidth(a);vec3 tr=cross(uAxe,uCat.xyz);float g=fract(dot(n,tr)*4.+h3(vec3(l,3.,7.)));k=mix(uMoy,uInk,max(bz,g<.5?smoothstep(.045+we,.045,e):0.));}
c=mix(k,c,dz);}
vec3 o=mix(uMer,uPap,smoothstep(-.013-w,-.013+w,oc));o=mix(o,c,smoothstep(-w,w,oc));if(uTyp>2.5&&uTyp<3.5&&oc<0.)o=mix(mix(uGla,uNei,smoothstep(-.02-w,-.02+w,oc)),o,dz);
if(dot(n,uLb)<.0&&pts()>.5)o=mix(uInk,uOmb,smoothstep(-.013-w,-.013+w,oc));gl_FragColor=vec4(o,1.);}` }));
  glob.add(sol);

  /* pièces fusionnées : couleur du dessus et couleur du côté éclairé ; le côté à l'ombre est toujours à l'encre */
  const M4 = (p, s, r) => new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), V(...s));
  class Bld {
    constructor() { this.p = []; this.n = []; this.c = []; this.s = []; this.i = []; this.a = []; this.alt = 0; this.base = new T.Matrix4 }
    add(g, haut, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], cote = haut) {
      const m = this.base.clone().multiply(M4(p, s, r)), nm = new T.Matrix3().getNormalMatrix(m), o = this.p.length / 3, c = C(haut), k2 = C(cote), P = g.attributes.position, N = g.attributes.normal, v = V();
      for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b); this.s.push(k2.r, k2.g, k2.b); this.a.push(this.alt) }
      if (g.index) for (const k of g.index.array) this.i.push(k + o); else for (let k = 0; k < P.count; k++) this.i.push(k + o); return this
    }
    geo() { const g = new T.BufferGeometry; for (const [k, a] of [['position', this.p], ['normal', this.n], ['color', this.c], ['cote', this.s]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); g.setAttribute('alt', new T.Float32BufferAttribute(this.a, 1)); g.setIndex(this.i); return g }
  }
  const cyl = new T.CylinderGeometry(1, 1, 1, 16), box = new T.BoxGeometry(1, 1, 1), cone = new T.ConeGeometry(1, 1, 12), ball = new T.SphereGeometry(1, 16, 12), brin = new T.ConeGeometry(1, 1, 4);
  const toitG = (() => { const a = [-.5, 0, .5], b = [.5, 0, .5], c = [.5, 0, -.5], d = [-.5, 0, -.5], e = [-.5, 1, 0], f = [.5, 1, 0], g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute([a, b, f, a, f, e, c, d, e, c, e, f, d, a, e, b, c, f].flat(), 3)); g.computeVertexNormals(); return g })();
  const ici = (r, u, v) => r.c.clone().multiplyScalar(R).addScaledVector(r.e, u).addScaledVector(r.n, v).normalize();
  const poseD = (B, d, yaw, ech) => { const z = V(0, 1, 0).addScaledVector(d, -d.y).normalize().negate(), x = d.clone().cross(z); B.alt = altitude(d); B.base.makeBasis(x, d, z).setPosition(d.clone().multiplyScalar(R + B.alt)).multiply(M4([0, 0, 0], [ech, ech, ech], [0, yaw, 0])) };

  const VEG = {
    cone: (B, k, i) => { B.add(cyl, i, [0, .06, 0], [.04, .14, .04]); B.add(cone, k.feuille, [0, .43, 0], [.19, .64, .19]) },
    cactus: (B, k) => { B.add(box, k.feuille, [0, .28, 0], [.13, .58, .13]); B.add(box, k.feuille, [.15, .26, 0], [.2, .1, .11]); B.add(box, k.feuille, [.21, .36, 0], [.1, .24, .11]) },
    rond: (B, k, i) => { B.add(cyl, i, [0, .15, 0], [.035, .32, .035]); B.add(ball, k.feuille, [0, .46, 0], [.21, .21, .21]) } };
  const souche = (B, b) => { B.add(cyl, b.clair, [0, .05, 0], [.1, .11, .1], [0, 0, 0], b.moyen); B.add(cyl, b.rouge, [0, .107, 0], [.045, .006, .045]) };
  // maison ; etat = motif d'extinction, 'vivant' ou 'ruine'
  const maison = (B, k, b, etat, r, age = 0, f = 1) => {
    const w = .4 + r() * .1, d = .3 + r() * .06, t = k.maison, h = t === 'cube' ? .26 : .21, rh = t === 'aigu' ? .36 : .2, noye = etat === 'inondation', haut = t === 'pilotis' && !noye && etat !== 'ruine' && etat !== 'incendie' ? .15 : 0, toit = k.terre === '#d22b1e' && etat !== 'incendie' ? b.clair : b.rouge, bas = B.base.clone();
    if (etat === 'ruine') { const e = .05, W = .44, D = .36, p = (x, z, l, q, a) => B.add(box, b.clair, [x + l / 2 - W / 2, a / 2, z + q / 2 - D / 2], [l, a, q], [0, 0, 0], b.moyen);
      if (t === 'pilotis') { (age > 1 ? [.07, .045, .06, .035] : [.26, .19, .22, .12]).forEach((a, i) => p(i % 2 ? W - e : 0, i > 1 ? D - e : 0, e, e, a)); if (age < 2) B.add(box, b.clair, [-W * .2, .19, -D * .22], [W * .6, .03, D * .55], [0, 0, 0], b.moyen); return }
      const s = age > 1 ? k.sombre : b.ink, H = t === 'aigu' ? .36 : .27; B.add(box, s, [0, .004, 0], [W, .012, D]);
      for (const m of age > 1 ? [[0, 0, W * .6, e, .05], [0, e, e, D * .5, .05], [W - e, D * .5, e, D * .5, .035], [W * .35, D - e, W * .3, e, .035]] : [[0, 0, W * .45, e, H], [W * .45, 0, W * .55, e, H * .6], [0, e, e, D * .45, H * .75], [0, e + D * .45, e, D * .55 - e, H * .35], [W - e, e, e, D * .4, H * .3], [e, D - e, W * .3, e, H * .22]]) p(...m); return }
    if (etat === 'incendie') { for (const [p, q] of [[[0, h * .6, -d / 2], [w, h * 1.2, .05]], [[-w / 2, h * .7, 0], [.05, h * 1.4, d]], [[w / 2, h * .3, 0], [.05, h * .6, d]], [[w * .3, h * .2, d / 2], [w * .4, h * .4, .05]]]) B.add(box, b.clair, p, q, [0, 0, 0], b.moyen); B.add(box, b.moyen, [.03, h * .6, 0], [w * 1.1, .035, .035], [.2, .5, .5]); B.add(box, b.rouge, [w * .1, .03, .02], [w * .45, .03, d * .45], [.1, .3, .12]); return }
    if (noye) B.base.multiply(M4([0, f > 1 ? -h * .95 : -h * .5, 0], [1, 1, 1], [0, 0, .1])); if (etat === 'froid') B.base.multiply(M4([0, -h * .45 - haut, 0], [1, 1, 1], [0, 0, 0])); if (etat === 'glissement') B.base.multiply(M4([0, -h * .35, 0], [1, 1, 1], [.18, 0, .42]));
    if (haut) for (const x of [-.4, .4]) for (const z of [-.38, .38]) B.add(box, b.moyen, [x * w, haut / 2, z * d], [.035, haut, .035]);
    B.add(box, b.clair, [0, haut + h / 2, 0], [w, h, d], [0, 0, 0], b.moyen);
    for (const [x, l, y, q] of [[-.2, .24, .36, .72], [.22, .22, .5, .36]]) B.add(box, etat === 'vivant' ? b.acc : b.ink, [x * w, haut + h * y, d / 2 + .003], [l * w, h * q, .006]);
    const gel = etat === 'froid'; if (t !== 'cube') { B.add(toitG, toit, [0, haut + h, 0], [w * 1.12, rh, d * 1.2]); if (gel) B.add(toitG, NEIGE, [0, haut + h + rh * .62, 0], [w * 1.16, rh * .44, d * .54]) } else if (gel) B.add(box, NEIGE, [0, h + .03, 0], [w * 1.04, .06, d * 1.04], [0, 0, 0], GLACE);
    B.base.copy(bas); if (gel) { B.add(ball, GLACE, [-w * .5, 0, d * .5], [.22, .09, .15]); B.add(ball, GLACE, [w * .5, 0, -d * .2], [.18, .11, .17]) } };
  const poisson = (B, c, s) => { B.add(ball, c, [0, .01, 0], [.17 * s, .02, .07 * s]); B.add(brin, c, [-.19 * s, .01, 0], [.09 * s, .14 * s, .015], [1.571, 0, -1.571]) };
  const arete = (B, c) => { B.add(box, c, [0, .015, 0], [.36, .02, .025]); B.add(ball, c, [.21, .015, 0], [.07, .02, .055]); for (const [x, l] of [[.09, .17], [0, .15], [-.09, .11]]) B.add(box, c, [x, .015, 0], [.025, .02, l]); B.add(box, c, [-.18, .015, 0], [.025, .02, .13]) };
  const barque = (B, b) => { B.add(ball, b.rouge, [0, .05, 0], [.27, .09, .1], [.15, 0, .1]); B.add(ball, b.ink, [0, .09, 0], [.21, .06, .07], [.15, 0, .1]); B.add(box, b.clair, [.02, .15, 0], [.04, .02, .16]) };
  const tronc = (B, i) => { B.add(cyl, i, [0, .26, 0], [.035, .54, .035], [0, 0, .08]); B.add(cyl, i, [.07, .36, 0], [.02, .22, .02], [0, 0, -.8]); B.add(cyl, i, [-.08, .44, 0], [.017, .18, .017], [0, 0, .8]) };
  const congere = (B, s, c = NEIGE) => { B.add(ball, c, [0, 0, 0], [.27 * s, .13 * s, .19 * s]); B.add(ball, c, [.2 * s, 0, .1 * s], [.15 * s, .08 * s, .13 * s]) };
  /* relief : de vrais volumes à facettes posés dans le sol. Dessus clair, pente éclairée moyenne, pente à l'ombre à l'encre.
     bosses = {c, ray, haut, type, dec, ravin} ; tri = triangles depuis le centre de la planète */
  let bosses = [];
  const PROFIL = { terrasse: [[1, 0], [.74, .46], [.5, .9]], mesa: [[1, 0], [.86, 1]], butte: [[1, 0], [.62, .92]] };
  function tailler(o) {
    const r = SIM.rng(Math.floor(o.dec * 37) + 11), e = V(0, 1, 0).cross(o.c).normalize(), n = o.c.clone().cross(e); o.tri = []; o.max = o.ray * 1.35 / R;
    const pt = (x, y, h) => o.c.clone().multiplyScalar(R).addScaledVector(e, x).addScaledVector(n, y).normalize().multiplyScalar(R + h), face = (a, b, c, boue) => o.tri.push({ p: [a, b, c], boue });
    const cone = (x, y, ray, h) => { const N = 7 + Math.floor(r() * 3), t0 = r() * 6, s = pt(x + (r() - .5) * ray * .3, y + (r() - .5) * ray * .3, h), b = [...Array(N)].map((_, i) => { const a = t0 + (i + r() * .4) / N * 6.283, q = ray * (.85 + r() * .25); return pt(x + Math.cos(a) * q, y + Math.sin(a) * q, -.03) }); b.forEach((p, i) => face(p, b[(i + 1) % N], s)) };
    if (o.type === 'pic') { const a = r() * 6; cone(0, 0, o.ray * .62, o.haut); cone(Math.cos(a) * o.ray * .55, Math.sin(a) * o.ray * .55, o.ray * .46, o.haut * .62); cone(Math.cos(a + 1.9) * o.ray * .58, Math.sin(a + 1.9) * o.ray * .58, o.ray * .4, o.haut * .48); return }
    // contour irrégulier commun aux étages ; côté ravin, la pente est ouverte jusqu'en bas
    const N = 11, t0 = r() * 6, al = .82 + r() * .16, f = [...Array(N)].map((_, i) => ({ a: t0 + (i + r() * .45) / N * 6.283, q: .84 + r() * .26 })), ouvert = a => o.ravin && Math.cos(a + 1.571) > .62;
    const P = PROFIL[o.type].map(([q, h], k) => f.map(z => { const g = k && ouvert(z.a), m = o.ray * z.q * (g ? q * .55 : q) * (k ? .95 + r() * .1 : 1); return pt(Math.cos(z.a) * m, Math.sin(z.a) * m * al, h ? o.haut * h * (g ? .55 : 1) : -.03) })), s = pt(0, 0, o.haut * (o.type === 'mesa' ? 1 : 1.04));
    f.forEach((z, i) => { const j = (i + 1) % N, g = ouvert(z.a) || ouvert(f[j].a); for (let k = 0; k < P.length - 1; k++) { face(P[k][i], P[k][j], P[k + 1][j], g); face(P[k][i], P[k + 1][j], P[k + 1][i], g) } face(P[P.length - 1][i], P[P.length - 1][j], s) });
  }
  const rayon = new T.Ray, touche = V(), altitude = d => { let h = 0; rayon.origin.set(0, 0, 0); rayon.direction.copy(d); for (const o of bosses) if (d.angleTo(o.c) < o.max) for (const t of o.tri) if (rayon.intersectTriangle(...t.p, false, touche)) h = Math.max(h, touche.length() - R); return h };
  const dresser = (B, o, haut, cote) => { const g = new T.BufferGeometry; B.base.identity(); B.alt = 0; for (const boue of [false, true]) { const l = o.tri.filter(t => !!t.boue === boue); if (!l.length) continue; g.setAttribute('position', new T.Float32BufferAttribute(l.flatMap(t => t.p.flatMap(p => [p.x, p.y, p.z])), 3)); g.computeVertexNormals(); B.add(g, boue ? BOUE : haut, [0, 0, 0], [1, 1, 1], [0, 0, 0], boue ? BOUE : cote) } };
  const RES = [
    (B, k, b) => VEG[k.veg](B, k, b.ink),
    (B, k, b) => { for (const [x, h, q] of [[-.07, .3, -.15], [0, .42, 0], [.07, .26, .18]]) B.add(brin, k.feuille, [x, h / 2, 0], [.04, h, .04], [0, 0, -q]) },
    (B, k, b) => { for (let i = 0; i < 3; i++) B.add(box, k.ble || (k.nom === 'aride' ? b.clair : '#efa022'), [0, .05, (i - 1) * .13], [.42, .11, .055]) },
    null, // côte : poissons en mer, voir pecher()
    (B, k, b) => { B.add(ball, k.feuille, [0, .1, 0], [.15, .14, .15]); for (const [x, y, z] of [[-.08, .19, .08], [.03, .22, .07], [-.02, .13, .145]]) B.add(ball, b.rouge, [x, y, z], [.03, .03, .03]) }];

  let mers = [];
  const enMer = (d, m) => mers.some(o => Math.acos(Math.min(1, d.dot(o.c))) < o.r + m), lieuDe = d => { let b = 0, z = 9; REG.forEach((g, l) => { const a = Math.acos(Math.min(1, d.dot(g.c))) - Z.lieux[l].rayon; if (a < z) { z = a; b = l } }); return [b, z] };
  function poser(seed) {
    if (Z && Z.seed === seed) return; Z = terrain(seed); habiller(Z.base); const u = sol.material.uniforms, b = Z.base, v = Z.riviere;
    U.uInk.value.set(b.ink); U.uOmb.value.set(b.pts); u.uPap.value.set(b.clair); u.uMoy.value.set(b.moyen); u.uFor.value.set(Z.lieux[0].biome.sombre); u.uBra.value.set(b.acc); u.uMer.value.set(b.mer); u.uEau.value.set(b.eau); u.uDec.value.set(...Z.decal); u.uRv.value.set(v.amp * .8, v.freq * .7, v.ph, v.larg * .8);
    Z.lieux.forEach((z, l) => { const g = REG[l], q = Math.cos(z.la), k = z.biome; g.lo = z.lo; g.la = z.la; g.b = k; g.c.set(Math.sin(z.lo) * q, Math.sin(z.la), Math.cos(z.lo) * q); g.e.set(Math.cos(z.lo), 0, -Math.sin(z.lo)); g.n.copy(g.c).cross(g.e); u.uRay.value[l] = z.rayon; u.uS.value[l].set(k.terre) });
    // océans : un au sud de la côte, un à l'embouchure de la rivière, le reste au hasard loin des lieux
    const r = SIM.rng(seed * 131 + 7); mers = [{ c: ici(REG[3], 0, -2.7), r: .4 + r() * .12 }, { c: ici(REG[1], 2.6, .1), r: .2 + r() * .08 }];
    for (let k = 0; k < 400 && mers.length < 6; k++) { const y = r() * 2 - 1, a = r() * 6.283, q = Math.sqrt(1 - y * y), c = V(Math.cos(a) * q, y, Math.sin(a) * q), t = .3 + r() * .35; if (lieuDe(c)[1] > t - .22 && !mers.some(m => c.angleTo(m.c) < .6)) mers.push({ c, r: t }) }
    u.uO.value.forEach((o, i) => { const m = mers[i]; m ? o.set(m.c.x, m.c.y, m.c.z, m.r) : o.set(0, 0, 1, -9) });
  }

  const MAISONS = [[-.62, -.3], [.12, -.68], [.02, .1]], RUINES = [[.62, -.85], [-1.12, -.2], [1.1, -.2], [-.75, .85], [-.5, -1.1], [.95, .75], [.1, -1.25]], TYP = { inondation: 1, incendie: 2, froid: 3, glissement: 4, secheresse: 5, famine: 6 };
  let decor = null, fumee = null, notes = [], cata = null;
  /* res = génération qui vient de s'éteindre ; passe = générations d'avant {vit, cause, duree}, de la plus ancienne à la plus récente */
  function construire(W, res, passe) {
    poser(W.seed); if (decor) { glob.remove(decor); decor.children[0].geometry.dispose() }
    const B = new Bld, b = Z.base, X = TEXTES, E = 1.2, u = sol.material.uniforms, cs = res.cause, vit = REG[res.vit]; fumee = null; notes = [];
    const at = (g, x, y, yaw = 0, e = E) => poseD(B, ici(g, x, y), yaw, e), note = (d, h, ray, t) => notes.push({ d: d.clone(), h, ray, t, alt: altitude(d) }), dit = (g, x, y, h, ray, t) => note(ici(g, x, y), h, ray, t);
    // catastrophe à l'échelle de la planète
    const F = W.lieux[res.vit].f, lc = REG[res.lieu], c0 = ici(lc, 0, cs === 'secheresse' || cs === 'famine' ? 0 : -.2), c1 = cs === 'glissement' ? ici(lc, .15, 1.75) : c0, ray = { inondation: F > 1 ? .64 : .52, incendie: .6, froid: .66, glissement: .4, secheresse: .56, famine: .5 }[cs] || -9;
    u.uTyp.value = TYP[cs] || 0; u.uCat.value.set(c0.x, c0.y, c0.z, ray); u.uCat2.value.copy(c1); u.uAxe.value.copy(lc.n); 
    u.uSec.value = res.mange === 1 && res.reste < .02 ? 1 : 0; cata = cs ? { c0, c1, ray, t: X.zone[cs](cs === 'famine' ? res.mange : F) } : null;
    // relief : la colline, celle qui s'est effondrée, et quelques sommets isolés entre les lieux
    bosses = []; const semis = [], x = SIM.rng(W.seed * 77 + 3), H = { terrasse: .5, mesa: .42, pic: 1, butte: .28 };
    const pale = b.clair === b.ciel; // sommet crème sur ciel crème : on descend d'un ton pour garder la silhouette
    const lever = (o, l) => { tailler(o); bosses.push(o); const m = l === res.vit ? cs : null; dresser(B, o, m === 'froid' ? NEIGE : m === 'incendie' ? b.ink : pale ? b.moyen : b.clair, m === 'froid' ? GLACE : pale && !m ? REG[l].b.sombre : b.moyen) };
    REG.forEach((g, l) => { const boue = cs === 'glissement' && l === res.vit; if (l === 4 || boue) lever({ c: ici(g, .15, 1.25), ray: .95, haut: H[g.b.relief] * (boue ? 1.25 : 1), type: boue && g.b.relief === 'pic' ? 'terrasse' : g.b.relief, dec: l * 9 + W.seed % 97, ravin: boue }, l) });
    const libre = m => { const y = x() * 2 - 1, a = x() * 6.283, q = Math.sqrt(1 - y * y), d = V(Math.cos(a) * q, y, Math.sin(a) * q), [l, z] = lieuDe(d); return enMer(d, m) || z < .02 || cata && d.angleTo(cata.c0) < cata.ray + .1 || bosses.some(o => o.c.distanceTo(d) < .5) ? null : [d, l] };
    for (let i = 0; i < 700 && semis.length < 2; i++) { const t = x(), v = libre(.2); if (!v) continue; const [d, l] = v, o = { c: d, ray: .45 + t * .2, haut: H[REG[l].b.relief] * (.5 + t * .2), type: REG[l].b.relief, dec: i * 7 + 3 }; semis.push(o); lever(o, l) }
    // arbres isolés entre les lieux
    for (let i = 0, n = 0; i < 700 && n < 8; i++) { const v = libre(.15); if (!v || semis.arbres?.some(d => d.angleTo(v[0]) < .3)) continue; (semis.arbres ||= []).push(v[0]); poseD(B, v[0], x() - .5, .9 + x() * .4); VEG[REG[v[1]].b.veg](B, REG[v[1]].b, b.ink); n++ }
    // sentier du village au lieu de récolte
    if (res.mange !== res.vit) { const a = ici(vit, .2, -.2), z = ici(REG[res.mange], 0, 0), n = Math.round(a.angleTo(z) / .075), t = X.sentier(res.mange); for (let i = 3; i < n - 2; i++) { const d = a.clone().lerp(z, i / n).normalize(); if (enMer(d, .03)) continue; const s = a.clone().lerp(z, (i + 1) / n).normalize(); poseD(B, d, 0, 1); const o = s.sub(d), M = B.base.clone().invert(), q = o.transformDirection(M); B.add(box, b.clair, [0, .006, 0], [.12, .012, .045], [0, Math.atan2(-q.z, q.x), 0]); if (i % 2) note(d, .02, .13, t) } }
    REG.forEach((g, l) => {
      const w = W.lieux[l], k = g.b, r = SIM.rng(W.seed * 31 + 5 + l * 97), pris = [], chez = l === res.vit, mort = chez ? cs : null, noir = mort === 'incendie', K = noir ? { ...k, feuille: b.moyen, ble: b.moyen } : mort === 'froid' ? { ...k, feuille: GLACE, ble: GLACE } : k, B2 = noir ? { ...b, rouge: b.ink, clair: b.moyen } : b;
      const boue = chez && cs === 'glissement';
      if (l === 4 || boue) { pris.push([.15, 1.25, .8]); dit(g, .15, 1.2, .35, .6, boue ? X.coupe : X.relief[k.relief]) }
      if (chez) { const q = SIM.rng(W.seed * 51 + l); MAISONS.forEach(([x, y], i) => { at(g, x, y, [-.75, -.5, -.95][i]); maison(B, k, b, cs || 'vivant', q, 0, F); pris.push([x, y, .5]); dit(g, x, y, .15, .3, X.maison[cs || 'vivant']) }); if (!cs) fumee = { d: ici(g, ...MAISONS[0]), l };
        const pose = (x, y, f, t, yaw = .4) => { at(g, x, y, yaw); f(); pris.push([x, y, .42]); dit(g, x, y, .1, .25, t) };
        if (cs === 'inondation') { pose(.68, -.2, () => barque(B, b), X.barque); pose(-1.05, .5, () => barque(B, b), X.barque, 1.2) }
        if (cs === 'froid') pose(.65, -.1, () => { for (const [x, z, a] of [[0, 0, .3], [.05, .08, -.4], [-.06, .05, 1]]) B.add(cyl, b.ink, [x, .05, z], [.03, .26, .03], [1.57, 0, a]) }, X.chauffage);
        if (cs === 'famine' || cs === 'secheresse') pose(.65, -.15, () => { const a = cs === 'famine' ? .15 : .11; B.add(cyl, b.clair, [0, .11, 0], [a, .22, a], [0, 0, 0], b.moyen); B.add(cyl, b.ink, [0, .222, 0], [a * .75, .004, a * .75]); if (cs === 'famine') B.add(cone, b.rouge, [.28, .08, .05], [.17, .16, .17], [0, 0, 1.9]); else { B.add(box, b.ink, [-.14, .22, 0], [.025, .44, .025]); B.add(box, b.ink, [.14, .22, 0], [.025, .44, .025]); B.add(box, b.rouge, [0, .43, 0], [.36, .03, .05]) } }, cs === 'famine' ? X.grenier : X.jarres) }
      passe.forEach((p, i) => { if (p.vit !== l) return; const [x, y] = RUINES[i % 7]; if (enMer(ici(g, x, y), .05)) return; at(g, x, y, -.5 - i * .35 % 1); maison(B, k, b, 'ruine', SIM.rng(W.seed + i * 9), passe.length - i); pris.push([x, y, .42]); dit(g, x, y, .06, .3, X.ruine(i + 1, p.duree, p.cause)) });
      // ce que les conseils ont fait
      const arc = (ry, a0, a1, n, f) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * ry, y = Math.sin(a) * ry; at(g, x, y, a + 1.571, 1); f(i) } };
      if (res.proteges[l]) { arc(1.3, .1, 3.04, 9, () => { B.add(box, b.clair, [0, .13, 0], [.09, .28, .09], [0, 0, 0], b.moyen); B.add(box, b.rouge, [0, .24, 0], [.1, .05, .1]) }); for (const a of [.3, 1, 1.7, 2.4, 2.9]) dit(g, Math.cos(a) * 1.3, Math.sin(a) * 1.3, .13, .22, X.borne(l)) }
      // signes naturels : ce qui menace, ou épargne, un lieu où ils ne vivaient pas
      if (!chez || !cs) { const t = w.h ? X.signe[w.h](w.f) : X.signe.sur; for (const [x, y] of w.h ? [[.5, -.72], [-.85, -.45]] : [[-.45, -.65]]) { if (enMer(ici(g, x, y), .03) || pris.some(q => Math.hypot(x - q[0], y - q[1]) < q[2])) continue; at(g, x, y, .3); const f = w.f;
        if (w.h === 'inondation') { const H = f > 1 ? .4 : .17; B.add(box, b.clair, [0, .24, 0], [.09, .5, .09], [0, 0, 0], b.moyen); B.add(box, b.eau, [0, H / 2, 0], [.1, H, .1]); B.add(box, b.rouge, [0, H, 0], [.115, .03, .115]) }
        else if (w.h === 'incendie') { B.add(cyl, b.ink, [0, .004, 0], [.24, .01, .2]); tronc(B, b.moyen) } else if (w.h === 'froid') congere(B, f > 1 ? 1.35 : .9);
        else { B.base.multiply(M4([0, 0, 0], [1.05, 1.05, 1.05], [0, 0, 0])); B.add(cyl, b.ink, [0, .12, 0], [.06, .26, .06]); B.add(ball, k.feuille, [0, .42, 0], [.25, .21, .25]); B.add(ball, k.feuille, [.16, .3, .05], [.15, .12, .15]) }
        pris.push([x, y, .45]); dit(g, x, y, .22, w.h ? .28 : .4, t) } }
      // côte : le banc se lit au large, ce qui a été pêché reste en arêtes sur la plage
      if (l === 3) { const riche = l === W.fertile, niv = riche ? 2 : w.g >= .5 ? 1 : 0, nb = [5, 8, 15][niv], reste = l === res.mange ? res.reste : 1, vus = Math.round(nb * reste), mer = [];
        for (let i = 0; i < 900 && mer.length < nb; i++) { const x = (r() - .5) * 2.6, y = -1 - r() * 2.4, d = ici(g, x, y); if (!enMer(d, -.12) || mer.some(q => Math.hypot(x - q[0], y - q[1]) < (riche ? .3 : .4))) continue; mer.push([x, y]); if (mer.length > vus) continue;
          at(g, x, y, .25 + (r() - .5) * .35); poisson(B, cs === 'froid' && d.angleTo(cata.c0) < cata.ray ? b.ink : b.clair, [.75, 1, 1.05][niv]); dit(g, x, y, .02, .24, X.res[3][niv]) }
        if (reste < 1) for (let i = 0, n = 0; i < 300 && n < (reste < .5 ? 6 : 3); i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 1.1, x = Math.cos(a) * q, y = Math.sin(a) * q; if (enMer(ici(g, x, y), .08) || pris.some(p => Math.hypot(x - p[0], y - p[1]) < p[2])) continue; pris.push([x, y, .45]); n++; at(g, x, y, r() * 6.283); arete(B, noir ? b.clair : b.ink); dit(g, x, y, .02, .26, X.vide[3]) } }
      // ressources : denses si le lieu est inépuisable, clairsemées sinon ; ce qui a été pris a disparu
      const plein = l === W.fertile, nb = !RES[l] ? 0 : plein ? 11 : 6, reste = l === res.mange ? res.reste : 1, niv = plein ? 2 : w.g >= .5 ? 1 : 0; let n = 0;
      for (let i = 0; i < 300 && n < nb; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 1.22, x = Math.cos(a) * q, y = Math.sin(a) * q; if (pris.some(p => Math.hypot(x - p[0], y - p[1]) < p[2]) || (l === 1 && Math.abs(y / R - Z.riviere.amp * .8 * Math.sin(x / R * Z.riviere.freq * .7 + Z.riviere.ph)) < Z.riviere.larg * .8 + .03) || enMer(ici(g, x, y), .1)) continue; pris.push([x, y, plein ? .33 : .46]);
        const pris2 = n >= Math.round(nb * reste) && reste < 1; n++; at(g, x, y, l === 2 ? .3 : (r() - .5) * .6); let t = pris2 ? (reste < .02 ? X.vide[l] : X.souches) : X.res[l][niv];
        if (noir) { if (l === 0 || l === 4) tronc(B, b.moyen); else RES[l](B, K, B2); t = X.tronc } else if (mort === 'froid' && n % 2) { congere(B, .9, GLACE); t = X.zone.froid(F) } else if (mort === 'inondation' && l !== 0) { if (n > 3) continue; B.base.multiply(M4([0, -.12, 0], [1, 1, 1], [0, 0, 0])); RES[l](B, K, B2) }
        else if (pris2) { if (l === 0) souche(B, b); else if (l === 4) { B.add(cyl, b.ink, [0, .12, 0], [.012, .26, .012]); B.add(cyl, b.ink, [.05, .13, 0], [.01, .22, .01], [0, 0, -.6]); B.add(cyl, b.ink, [-.05, .13, 0], [.01, .22, .01], [0, 0, .6]) } else if (l === 1 && n < 5) B.add(brin, b.moyen, [0, .06, 0], [.03, .3, .03], [0, 0, 1.2]); else continue; if (l !== 0 && reste > .02) continue }
        else RES[l](B, K, B2);
        dit(g, x, y, .18, .24, t) }
      if (l === 1 && u.uSec.value) for (const x of [-.6, .75]) { const y = R * Z.riviere.amp * .8 * Math.sin(x / R * Z.riviere.freq * .7 + Z.riviere.ph); if (pris.some(q => q[2] > .43 && Math.hypot(x - q[0], y - q[1]) < q[2] + .25)) continue; at(g, x, y, .2); barque(B, b); dit(g, x, y, .08, .26, X.barqueSeche) }
    });
    semis.forEach(o => note(o.c, altitude(o.c), o.ray * .8, X.relief[o.type]));
    const geo = B.geo(); decor = new T.Group; for (const m of [mPlein, mOmbre]) { const o = new T.Mesh(geo, m); o.frustumCulled = false; decor.add(o) } glob.add(decor);
    if (fumee) { const F = new Bld; F.add(ball, b.clair); const g = F.geo(), m = new T.MeshBasicMaterial({ color: C(b.nom === 'tempéré' ? b.moyen : b.clair) }); fumee.b = [...Array(16)].map(() => { const o = new T.Mesh(g, m); decor.add(o); return o }) }
  }

  /* description de ce qui se trouve sous le pointeur : l'élément le plus proche, sinon la catastrophe, sinon le lieu */
  function sous(x, y) {
    const p = V(), ech = disque.r * z / R; let best = null, bd = 1;
    const ecran = (d, h, a) => { p.copy(d).multiplyScalar(R + h + a).applyMatrix4(glob.matrixWorld); const face = p.dot(cam.position) > R * R; p.project(cam); return face && [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h0()] }, h0 = () => h;
    for (const o of notes) { const e = ecran(o.d, o.h, o.h < .3 ? o.alt : 0); if (!e) continue; const r = Math.max(o.ray * ech, 13), q = Math.hypot(e[0] - x, e[1] - y) / r; if (q < bd) { bd = q; best = { x: e[0], y: e[1], r, t: o.t } } }
    if (best) return best;
    const ray = new T.Raycaster; ray.ray.origin.copy(cam.position); ray.ray.direction.set(x / w * 2 - 1, 1 - y / h * 2, .5).unproject(cam).sub(cam.position).normalize(); const i = ray.ray.intersectSphere(new T.Sphere(V(), R), V()); if (!i) return null;
    const d = glob.worldToLocal(i).normalize(); if (enMer(d, -.06)) return { t: TEXTES.mer };
    if (cata) { const ba = cata.c1.clone().sub(cata.c0), q = Math.max(0, Math.min(1, d.clone().sub(cata.c0).dot(ba) / Math.max(ba.lengthSq(), 1e-5))); if (d.angleTo(cata.c0.clone().addScaledVector(ba, q).normalize()) < cata.ray * (1 - .45 * q)) return { t: cata.t } }
    const l = lieuDe(d)[0]; return { t: [TEXTES.lieu[l], TEXTES.sol[REG[l].b.nom]] };
  }

  /* vue : z = grossissement, o = coin de la fenêtre dans l'image non grossie */
  let yaw = 0, pit = -.1, but = null, vit = 0, z = 1, zt = 1, ox = 0, oy = 0, ancre = null, w = 1, h = 1, av = 0; const qi = new T.Quaternion, v = V(), disque = { x: 0, y: 0, r: 1 }, calme = matchMedia('(prefers-reduced-motion:reduce)').matches, borne = (x, a, b) => Math.max(a, Math.min(b, x));
  const viser = l => { const y = -REG[l].lo; but = [y + Math.round((yaw - y) / 6.28318) * 6.28318, borne(REG[l].la - .42, -1.2, 1.2)] };
  const tourner = (dx, dy) => { but = null; yaw += dx / disque.r / z; pit = borne(pit + dy / disque.r / z, -1.2, 1.2) };
  const zoomer = (f, x, y) => { zt = borne(zt * f, 1, 6); ancre = [x, y] };
  function image(ms) {
    const dt = Math.min(.05, (ms - av) / 1000); av = ms; w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return;
    const px = Math.min(devicePixelRatio || 1, 2); if (canvas.width !== Math.round(w * px) || canvas.height !== Math.round(h * px)) { ren.setPixelRatio(px); ren.setSize(w, h, false) }
    if (vit) yaw += vit * dt; else if (but) { const k = calme ? 1 : 1 - Math.exp(-dt * 5); yaw += (but[0] - yaw) * k; pit += (but[1] - pit) * k }
    const nz = calme ? zt : z + (zt - z) * (1 - Math.exp(-dt * 12)); if (ancre) { ox += ancre[0] / z - ancre[0] / nz; oy += ancre[1] / z - ancre[1] / nz } z = nz; ox = borne(ox, 0, w - w / z); oy = borne(oy, 0, h - h / z);
    glob.rotation.set(pit, yaw, 0, 'XYZ'); glob.updateMatrixWorld(); soleil.copy(L).applyQuaternion(qi.copy(glob.quaternion).invert()); bord.copy(LB).applyQuaternion(qi);
    cam.aspect = w / h; cam.position.set(0, 0, 18.2 * Math.max(1, .84 / cam.aspect)); cam.updateMatrixWorld(); const dy = h * .07; cam.setViewOffset(w * z, h * z, ox * z, (oy + dy) * z, w, h); cam.updateProjectionMatrix(); U.uPx.value = px;
    disque.r = h / 2 / Math.tan(cam.fov * Math.PI / 360) * R / Math.sqrt(cam.position.z ** 2 - R * R); disque.x = w / 2; disque.y = h / 2 - dy;
    if (fumee) fumee.b.forEach((o, i) => { const f = calme ? (i + .5) / 16 : (ms / 9000 + i / 16) % 1, s = .05 + .13 * f; o.position.copy(fumee.d).multiplyScalar(R + .55 + f * .9).addScaledVector(REG[fumee.l].e, .5 * f * f).addScaledVector(REG[fumee.l].n, 1.1 * f); o.scale.setScalar(s * Math.min(1, (1 - f) * 6) + .001) });
    ren.render(sc, cam);
  }
  return { disque, construire, sous, notes: () => notes, viser, tourner, zoomer, image, recentrer: () => { zt = 1; ancre = [w / 2, h / 2] }, vitesse: x => { vit = x; if (x) but = null }, get zoom() { return z } };
};
