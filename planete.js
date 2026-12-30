/* La planète : aplats à deux tons sans contour, ombres en points de 2 px, d'après le mood board. */
window.Planete = function (canvas) {
  const T = THREE, R = 3, V = (x, y, z) => new T.Vector3(x, y, z), C = h => new T.Color(h);
  T.ColorManagement.enabled = false;
  const ren = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); ren.outputColorSpace = T.LinearSRGBColorSpace;
  const REG = [0, 1, 2, 3, 4].map(() => ({ lo: 0, la: 0, c: V(0, 0, 1), e: V(1, 0, 0), n: V(0, 1, 0), b: null })), L = V(-.62, .5, .6).normalize(), soleil = L.clone(); let Z = null;
  const NO = `float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 v3(vec3 p){return vec3(vn(p),vn(p+7.3),vn(p+15.1))-.5;}
`;
  // points d'ombre : damier rond à densité 8/16, pas de 2 px
  const PT = `uniform float uPx;uniform vec3 uInk,uOmb;float pts(){vec2 c=floor(gl_FragCoord.xy/uPx/2.);return mod(c.x+c.y,2.);}
`;
  const U = { uL: { value: soleil }, uPx: { value: 1 }, uInk: { value: C('#000') }, uOmb: { value: C('#000') } };
  const VS = `attribute vec3 color,cote;attribute float alt;varying vec3 vC,vS,vN,vU;uniform float uSh;uniform vec3 uL;void main(){vec3 p=position;vU=normalize(p);if(uSh>.5){float h=max(length(p)-3.-alt,0.);p=normalize(p-uL*h/max(dot(uL,vU),.5))*(3.008+alt*1.03);}vC=color;vS=cote;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
  const mat = (sh, fs) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: PT + 'varying vec3 vC,vS,vN,vU;uniform vec3 uL;void main(){' + fs + '}', side: sh ? T.DoubleSide : T.FrontSide, uniforms: { ...U, uSh: { value: sh } } });
  const mPlein = mat(0, 'vec3 n=normalize(vN);float w=fwidth(dot(n,uL));gl_FragColor=vec4(dot(n,normalize(vU))>.9?vC:mix(uInk,vS,smoothstep(.12-w,.12+w,dot(n,uL))),1.);'), mOmbre = mat(1, 'if(pts()<.5)discard;gl_FragColor=vec4(uOmb,1.);');

  const sc = new T.Scene, glob = new T.Group, cam = new T.PerspectiveCamera(28, 1, 1, 60); sc.add(glob);
  const vec = n => ({ value: Array.from({ length: n }, () => C('#000')) });
  const sol = new T.Mesh(new T.SphereGeometry(R, 320, 200), new T.ShaderMaterial({
    uniforms: { ...U, uC: { value: REG.map(r => r.c) }, uS: vec(5), uRay: { value: [0, 0, 0, 0, 0] }, uO: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 1, -9)) }, uRv: { value: new T.Vector4 }, uDec: { value: V() }, uCat: { value: new T.Vector4(0, 0, 1, -9) }, uCat2: { value: V(0, 0, 1) }, uAxe: { value: V(0, 1, 0) }, uTyp: { value: 0 }, uSec: { value: 0 }, uTer: { value: C('#000') }, uSom: { value: C('#000') }, uPap: { value: C('#000') }, uMoy: { value: C('#000') }, uEau: { value: C('#000') }, ue: { value: REG[1].e }, un: { value: REG[1].n } },
    vertexShader: 'varying vec3 vP,vNo;void main(){vP=position;vNo=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NO + PT + `varying vec3 vP,vNo;uniform vec3 uL,uC[5],uS[5],uDec,uPap,uMoy,uEau,uTer,uSom,ue,un,uCat2,uAxe;uniform vec4 uO[6],uRv,uCat;uniform float uRay[5],uSec,uTyp;
float joint(vec3 p){vec3 i=floor(p),f=fract(p),mr=vec3(0.);float m=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),r=g+.5+.8*v3((i+g)*1.7)-f;float d=dot(r,r);if(d<m){m=d;mr=r;}}
float e=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),r=g+.5+.8*v3((i+g)*1.7)-f;if(dot(mr-r,mr-r)>1e-4)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return e;}
void main(){vec3 n=normalize(vP),nd=n+uDec,fin=v3(nd*26.)*.022,q=normalize(n+v3(nd*2.6)*.4+fin);float bd=9.;vec3 c=vec3(0.);int id=0;
for(int i=0;i<5;i++){float d=acos(clamp(dot(q,uC[i]),-1.,1.))-uRay[i]+.585;if(d<bd){bd=d;c=uS[i];id=i;}}
vec3 qo=normalize(n+v3(nd*3.4+40.)*.34+fin);float oc=9.;for(int i=0;i<6;i++)oc=min(oc,acos(clamp(dot(qo,uO[i].xyz),-1.,1.))-uO[i].w);float w=fwidth(oc);
float u=dot(n,ue),v=dot(n,un),rv=id==1?abs(v-uRv.x*sin(u*uRv.y+uRv.z))-uRv.w*(1.-smoothstep(.36,.42,-u)*1.2):9.;
vec3 ba=uCat2-uCat.xyz;float hh=clamp(dot(n-uCat.xyz,ba)/max(dot(ba,ba),1e-5),0.,1.);float z=acos(clamp(dot(n,normalize(uCat.xyz+ba*hh)),-1.,1.))-uCat.w*(1.-.45*hh)+(vn(nd*3.5)-.5)*.3+(vn(nd*13.)-.5)*.05,wz=fwidth(z),dz=smoothstep(-wz,wz,z);
if(rv<.02){float wr=fwidth(rv);c=mix(uSec>.5?mix(uInk,uMoy,smoothstep(.012,.012-wr,rv+.02)):uEau,c,smoothstep(-wr,wr,rv));}
if(z<.03&&uTyp>.5){vec3 k=c;
if(uTyp<1.5)k=mix(uEau,uPap,smoothstep(-.022-wz,-.022+wz,z)*step(.0,.03-z));
else if(uTyp<2.5){float e=vn(nd*17.),we=fwidth(e);k=mix(vec3(.30,.27,.26),vec3(.86,.29,.14),smoothstep(.78-we,.78+we,e));}
else if(uTyp<3.5){float e=vn(nd*vec3(5.,11.,5.)),we=fwidth(e);k=mix(vec3(1.),vec3(.66,.82,.88),smoothstep(.6-we,.6+we,e));}
else if(uTyp<4.5){float e=abs(fract(length(cross(n,normalize(ba+1e-5)))*16.+vn(nd*5.)*.9)-.5),we=fwidth(e);k=mix(uInk,uTer,smoothstep(.05-we,.05+we,e));}
else if(uTyp<5.5){float j=joint(n*9.+uDec),wj=fwidth(j);k=mix(uInk,rv<0.?uPap:uMoy,smoothstep(.035-wj,.035+wj,j));}
else {float e=abs(fract(dot(n,uAxe)*15.)-.5),we=fwidth(e);k=mix(uInk,uMoy,smoothstep(.04-we,.04+we,e));}
c=mix(k,c,dz);}
float al=length(vP)-3.;if(al>.012){vec3 N=normalize(vNo);float f=dot(N,uL)-dot(n,uL),wf=fwidth(f),cr=al+(vn(nd*20.)-.5)*.16,wc=fwidth(cr);if(!(uTyp>3.5&&uTyp<4.5&&z<0.))c=mix(c,uSom,smoothstep(.36-wc,.36+wc,cr));
if(f<-.14&&pts()>.5)c=uInk;c=mix(uInk,c,smoothstep(-.3-wf,-.3+wf,f));}
vec3 o=mix(uInk,uPap,smoothstep(-.02-w,-.02+w,oc));o=mix(o,c,smoothstep(-w,w,oc));if(uTyp>2.5&&uTyp<3.5&&oc<0.)o=mix(mix(vec3(.66,.82,.88),vec3(1.),smoothstep(-.03-w,-.03+w,oc)),o,dz);
if(dot(n,uL)<.06&&pts()>.5)o=mix(uInk,uOmb,smoothstep(-.02-w,-.02+w,oc));gl_FragColor=vec4(o,1.);}` }));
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
  const cyl = new T.CylinderGeometry(1, 1, 1, 28), box = new T.BoxGeometry(1, 1, 1), cone = new T.ConeGeometry(1, 1, 20), ball = new T.SphereGeometry(1, 20, 14), brin = new T.ConeGeometry(1, 1, 4);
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
    if (etat === 'ruine') { const a = age > 1 ? .05 : .13 + r() * .06; B.add(box, b.clair, [0, a / 2, -d / 2], [w, a, .045], [0, 0, 0], b.moyen); B.add(box, b.clair, [-w / 2, a * .8, 0], [.045, a * 1.6, d], [0, 0, 0], b.moyen); B.add(box, b.clair, [w * .32, .03, d / 2], [w * .35, .06, .045], [0, 0, 0], b.moyen); return }
    if (etat === 'incendie') { for (const [p, q] of [[[0, h * .5, -d / 2], [w, h, .05]], [[-w / 2, h * .7, 0], [.05, h * 1.4, d]], [[w / 2, h * .3, 0], [.05, h * .6, d]], [[w * .3, h * .2, d / 2], [w * .4, h * .4, .05]]]) B.add(box, b.ink, p, q, [0, 0, 0], '#5b5450'); B.add(box, b.ink, [.03, h * .5, 0], [w * 1.1, .03, .035], [.2, .5, .5]); B.add(box, b.rouge, [0, .02, .02], [w * .4, .03, d * .4]); return }
    if (noye) B.base.multiply(M4([0, f > 1 ? -h * .95 : -h * .5, 0], [1, 1, 1], [0, 0, .1])); if (etat === 'froid') B.base.multiply(M4([0, -h * .45 - haut, 0], [1, 1, 1], [0, 0, 0])); if (etat === 'glissement') B.base.multiply(M4([0, -h * .35, 0], [1, 1, 1], [.18, 0, .42]));
    if (haut) for (const x of [-.4, .4]) for (const z of [-.38, .38]) B.add(box, b.moyen, [x * w, haut / 2, z * d], [.035, haut, .035]);
    B.add(box, b.clair, [0, haut + h / 2, 0], [w, h, d], [0, 0, 0], b.moyen);
    for (const [x, l, y, q] of [[-.2, .24, .36, .72], [.22, .22, .5, .36]]) B.add(box, etat === 'vivant' ? '#ffd24a' : b.ink, [x * w, haut + h * y, d / 2 + .003], [l * w, h * q, .006]);
    if (t !== 'cube') B.add(toitG, etat === 'froid' ? '#ffffff' : toit, [0, haut + h, 0], [w * 1.12, rh, d * 1.2], [0, 0, 0], etat === 'froid' ? '#a9d1e0' : toit); else B.add(box, etat === 'froid' ? '#ffffff' : toit, [0, h + .015, 0], [w * .8, .04, d * .76]);
    if (etat === 'froid') { B.base.copy(bas); B.add(ball, '#ffffff', [-w * .5, .02, d * .5], [.24, .13, .17], [0, 0, 0], '#a9d1e0'); B.add(ball, '#ffffff', [w * .5, .01, -d * .2], [.2, .16, .2], [0, 0, 0], '#a9d1e0') } B.base.copy(bas) };
  const barque = (B, b) => { B.add(ball, b.rouge, [0, .05, 0], [.27, .09, .1], [.15, 0, .1]); B.add(ball, b.ink, [0, .09, 0], [.21, .06, .07], [.15, 0, .1]); B.add(box, b.clair, [.02, .15, 0], [.04, .02, .16]) };
  const tronc = (B, i) => { B.add(cyl, i, [0, .26, 0], [.035, .54, .035], [0, 0, .08]); B.add(cyl, i, [.07, .36, 0], [.02, .22, .02], [0, 0, -.8]); B.add(cyl, i, [-.08, .44, 0], [.017, .18, .017], [0, 0, .8]) };
  const congere = (B, s) => { B.add(ball, '#ffffff', [0, 0, 0], [.27 * s, .17 * s, .19 * s], [0, 0, 0], '#a9d1e0'); B.add(ball, '#ffffff', [.2 * s, 0, .1 * s], [.15 * s, .1 * s, .13 * s], [0, 0, 0], '#a9d1e0') };
  /* relief : le sol lui-même est déformé. bosses = {c, ray, haut, type, dec, ravin} */
  let bosses = []; const fr = x => x - Math.floor(x), ha = (x, y, z) => fr(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453), ad = x => x * x * (3 - 2 * x), me = (a, b, t) => a + (b - a) * t, pal = (a, b, x) => ad(Math.max(0, Math.min(1, (x - a) / (b - a))));
  const bruit = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = ad(x - i), v = ad(y - j), w = ad(z - k), l = K => me(me(ha(i, j, K), ha(i + 1, j, K), u), me(ha(i, j + 1, K), ha(i + 1, j + 1, K), u), v); return me(l(k), l(k + 1), w) - .5 };
  const altitude = d => { let h = 0; for (const o of bosses) { const a = d.angleTo(o.c) * R / o.ray; if (a > 1.5) continue;
      const x = d.x * R, y = d.y * R, z = d.z * R, e = o.dec, n1 = bruit(x * 1.7 + e, y * 1.7, z * 1.7), n2 = bruit(x * 4.3 + e, y * 4.3, z * 4.3), q = a + n1 * .75 + n2 * .22, s = Math.max(0, 1 - q * q);
      let t = o.type === 'mesa' ? pal(1, .66, q) * (.62 + n1 * .25) : o.type === 'pic' ? Math.pow(Math.max(0, 1.02 - Math.sqrt(a * a + .015) - n1 * .5 - Math.abs(n2) * .3), 1.15) : o.type === 'butte' ? s * (.5 + n1 * .5) : s * s * (.85 + n2 * .6 + n1 * .5); t = Math.max(0, t) * pal(1.5, 1.15, a);
      if (o.ravin) { const p = d.clone().sub(o.c), v = p.dot(o.ravin.n) * R, u = p.dot(o.ravin.e) * R + n1 * .3; if (v < .15) t *= 1 - .75 * Math.exp(-u * u / .05) * pal(.15, -.1, v) }
      h = Math.max(h, t * o.haut) }
    if (h) for (const m of mers) h *= pal(-.02, .16, Math.acos(Math.min(1, d.dot(m.c))) - m.r); return h };
  function modeler() { const P = sol.geometry.attributes.position, N = sol.geometry.attributes.normal, d = V(), t = V(), b = V(), q = V(), e = .012;
    for (let i = 0; i < P.count; i++) { d.fromBufferAttribute(P, i).normalize(); let h = 0; if (bosses.some(o => d.dot(o.c) > Math.cos(1.5 * o.ray / R))) h = altitude(d); P.setXYZ(i, d.x * (R + h), d.y * (R + h), d.z * (R + h)); if (!h) { N.setXYZ(i, d.x, d.y, d.z); continue }
      t.set(-d.z, 0, d.x); if (t.lengthSq() < 1e-4) t.set(1, 0, 0); t.normalize(); b.crossVectors(d, t); const gx = (altitude(q.copy(d).addScaledVector(t, e).normalize()) - altitude(q.copy(d).addScaledVector(t, -e).normalize())) / (2 * e * R), gy = (altitude(q.copy(d).addScaledVector(b, e).normalize()) - altitude(q.copy(d).addScaledVector(b, -e).normalize())) / (2 * e * R); q.copy(d).addScaledVector(t, -gx).addScaledVector(b, -gy).normalize(); N.setXYZ(i, q.x, q.y, q.z) }
    P.needsUpdate = N.needsUpdate = true }
  const RES = [
    (B, k, b) => VEG[k.veg](B, k, b.ink),
    (B, k, b) => { for (const [x, h, q] of [[-.07, .3, -.15], [0, .42, 0], [.07, .26, .18]]) B.add(brin, k.feuille, [x, h / 2, 0], [.04, h, .04], [0, 0, -q]) },
    (B, k, b) => { for (let i = 0; i < 3; i++) B.add(box, k.ble || (k.nom === 'aride' ? b.clair : '#efa022'), [0, .05, (i - 1) * .13], [.42, .11, .055]) },
    (B, k, b) => { for (const x of [-.17, .17]) B.add(box, b.ink, [x, .14, 0], [.03, .3, .03]); B.add(box, b.clair, [0, .28, 0], [.42, .03, .03]); for (const x of [-.09, 0, .09]) B.add(ball, k.terre === '#d22b1e' ? b.clair : b.rouge, [x, .19, 0], [.03, .08, .02]) },
    (B, k, b) => { B.add(ball, k.feuille, [0, .1, 0], [.15, .14, .15]); for (const [x, y, z] of [[-.08, .19, .08], [.03, .22, .07], [-.02, .13, .145]]) B.add(ball, b.rouge, [x, y, z], [.03, .03, .03]) }];

  let mers = [];
  const enMer = (d, m) => mers.some(o => Math.acos(Math.min(1, d.dot(o.c))) < o.r + m), lieuDe = d => { let b = 0, z = 9; REG.forEach((g, l) => { const a = Math.acos(Math.min(1, d.dot(g.c))) - Z.lieux[l].rayon; if (a < z) { z = a; b = l } }); return [b, z] };
  function poser(seed) {
    if (Z && Z.seed === seed) return; Z = terrain(seed); habiller(Z.base); const u = sol.material.uniforms, b = Z.base, v = Z.riviere;
    U.uInk.value.set(b.ink); U.uOmb.value.set(b.pts); u.uPap.value.set(b.clair); u.uMoy.value.set(b.moyen); u.uSom.value.set(b.clair === b.ciel ? b.moyen : b.clair); u.uEau.value.set(b.eau); u.uDec.value.set(...Z.decal); u.uRv.value.set(v.amp * .8, v.freq * .7, v.ph, v.larg * .8);
    Z.lieux.forEach((z, l) => { const g = REG[l], q = Math.cos(z.la), k = z.biome; g.lo = z.lo; g.la = z.la; g.b = k; g.c.set(Math.sin(z.lo) * q, Math.sin(z.la), Math.cos(z.lo) * q); g.e.set(Math.cos(z.lo), 0, -Math.sin(z.lo)); g.n.copy(g.c).cross(g.e); u.uRay.value[l] = z.rayon; u.uS.value[l].set(l === 0 ? k.sombre : k.terre) });
    // océans : un au sud de la côte, un à l'embouchure de la rivière, le reste au hasard loin des lieux
    const r = SIM.rng(seed * 131 + 7); mers = [{ c: ici(REG[3], 0, -2.7), r: .4 + r() * .12 }, { c: ici(REG[1], 2.6, .1), r: .2 + r() * .08 }];
    for (let k = 0; k < 400 && mers.length < 6; k++) { const y = r() * 2 - 1, a = r() * 6.283, q = Math.sqrt(1 - y * y), c = V(Math.cos(a) * q, y, Math.sin(a) * q), t = .3 + r() * .35; if (lieuDe(c)[1] > t - .22 && !mers.some(m => c.angleTo(m.c) < .6)) mers.push({ c, r: t }) }
    u.uO.value.forEach((o, i) => { const m = mers[i]; m ? o.set(m.c.x, m.c.y, m.c.z, m.r) : o.set(0, 0, 1, -9) });
  }

  const MAISONS = [[-.5, -.38], [.08, -.6], [-.02, .06]], RUINES = [[.62, -.85], [-1.12, -.2], [1.1, -.2], [-.75, .85], [-.5, -1.1], [.95, .75], [.1, -1.25]], TYP = { inondation: 1, incendie: 2, froid: 3, glissement: 4, secheresse: 5, famine: 6 };
  let decor = null, fumee = null, notes = [], cata = null;
  /* res = génération qui vient de s'éteindre ; passe = générations d'avant {vit, cause, duree}, de la plus ancienne à la plus récente */
  function construire(W, res, passe) {
    poser(W.seed); if (decor) { glob.remove(decor); decor.children[0].geometry.dispose() }
    const B = new Bld, b = Z.base, X = TEXTES, E = 1.25, u = sol.material.uniforms, cs = res.cause, vit = REG[res.vit]; fumee = null; notes = [];
    const at = (g, x, y, yaw = 0, e = E) => poseD(B, ici(g, x, y), yaw, e), note = (d, h, ray, t) => notes.push({ d: d.clone(), h, ray, t }), dit = (g, x, y, h, ray, t) => note(ici(g, x, y), h, ray, t);
    // catastrophe à l'échelle de la planète
    const F = W.lieux[res.vit].f, lc = REG[res.lieu], c0 = ici(lc, 0, cs === 'secheresse' || cs === 'famine' ? 0 : -.2), c1 = cs === 'glissement' ? ici(lc, .15, 1.75) : c0, ray = { inondation: F > 1 ? .74 : .6, incendie: .74, froid: .82, glissement: .42, secheresse: .72, famine: .6 }[cs] || -9;
    u.uTyp.value = TYP[cs] || 0; u.uCat.value.set(c0.x, c0.y, c0.z, ray); u.uCat2.value.copy(c1); u.uAxe.value.copy(lc.n); u.uTer.value.set(b.nom === 'polaire' ? '#8a5a3a' : '#7d4a26');
    u.uSec.value = res.mange === 1 && res.reste < .02 ? 1 : 0; cata = cs ? { c0, c1, ray, t: X.zone[cs](cs === 'famine' ? res.mange : F) } : null;
    // relief : la colline, celle qui s'est effondrée, et quelques sommets isolés entre les lieux
    bosses = []; const semis = [], x = SIM.rng(W.seed * 77 + 3), H = { terrasse: .62, mesa: .62, pic: 1.05, butte: .6 };
    REG.forEach((g, l) => { const boue = cs === 'glissement' && l === res.vit; if (l === 4 || boue) bosses.push({ c: ici(g, .15, 1.25), ray: 1, haut: H[g.b.relief] * 1.1, type: g.b.relief, dec: l * 9 + W.seed % 97, ravin: boue ? g : null }) });
    for (let i = 0; i < 700 && semis.length < 5; i++) { const y = x() * 2 - 1, a = x() * 6.283, q = Math.sqrt(1 - y * y), d = V(Math.cos(a) * q, y, Math.sin(a) * q), t = x(), [l, z] = lieuDe(d); if (enMer(d, .22) || z < .06 || bosses.some(m => m.c.distanceTo(d) < .5)) continue; const o = { c: d, ray: .62 + t * .35, haut: H[REG[l].b.relief] * (.75 + t * .4), type: REG[l].b.relief, dec: i * 7 + 3 }; semis.push(o); bosses.push(o) }
    modeler();
    // sentier du village au lieu de récolte
    if (res.mange !== res.vit) { const a = ici(vit, .2, -.2), z = ici(REG[res.mange], 0, 0), n = Math.round(a.angleTo(z) / .075), t = X.sentier(res.mange); for (let i = 3; i < n - 2; i++) { const d = a.clone().lerp(z, i / n).normalize(); if (enMer(d, .03)) continue; const s = a.clone().lerp(z, (i + 1) / n).normalize(); poseD(B, d, 0, 1); const o = s.sub(d), M = B.base.clone().invert(), q = o.transformDirection(M); B.add(box, b.clair, [0, .006, 0], [.12, .012, .045], [0, Math.atan2(-q.z, q.x), 0]); if (i % 2) note(d, .02, .13, t) } }
    REG.forEach((g, l) => {
      const w = W.lieux[l], k = g.b, r = SIM.rng(W.seed * 31 + 5 + l * 97), pris = [], chez = l === res.vit, mort = chez ? cs : null, noir = mort === 'incendie', K = noir ? { ...k, feuille: b.ink, ble: b.ink } : mort === 'froid' ? { ...k, feuille: '#a9d1e0', ble: '#a9d1e0' } : k, B2 = noir ? { ...b, rouge: '#5b5450', clair: '#5b5450' } : b;
      const boue = chez && cs === 'glissement';
      if (l === 4 || boue) { pris.push([.15, 1.25, .8]); dit(g, .15, 1.2, .35, .6, boue ? X.coupe : X.relief[k.relief]) }
      if (chez) { const q = SIM.rng(W.seed * 51 + l); MAISONS.forEach(([x, y], i) => { at(g, x, y, [-.25, .5, .15][i]); maison(B, k, b, cs || 'vivant', q, 0, F); pris.push([x, y, .5]); dit(g, x, y, .15, .3, X.maison[cs || 'vivant']) }); if (!cs) fumee = { d: ici(g, ...MAISONS[0]), l };
        const pose = (x, y, f, t, yaw = .4) => { at(g, x, y, yaw); f(); pris.push([x, y, .42]); dit(g, x, y, .1, .25, t) };
        if (cs === 'inondation') { pose(.68, -.2, () => barque(B, b), X.barque); pose(-1.05, .5, () => barque(B, b), X.barque, 1.2) }
        if (cs === 'froid') pose(.65, -.1, () => { for (const [x, z, a] of [[0, 0, .3], [.05, .08, -.4], [-.06, .05, 1]]) B.add(cyl, b.ink, [x, .05, z], [.03, .26, .03], [1.57, 0, a]) }, X.chauffage);
        if (cs === 'famine' || cs === 'secheresse') pose(.65, -.15, () => { const a = cs === 'famine' ? .15 : .11; B.add(cyl, b.clair, [0, .11, 0], [a, .22, a], [0, 0, 0], b.moyen); B.add(cyl, b.ink, [0, .222, 0], [a * .75, .004, a * .75]); if (cs === 'famine') B.add(cone, b.rouge, [.28, .08, .05], [.17, .16, .17], [0, 0, 1.9]); else { B.add(box, b.ink, [-.14, .22, 0], [.025, .44, .025]); B.add(box, b.ink, [.14, .22, 0], [.025, .44, .025]); B.add(box, b.rouge, [0, .43, 0], [.36, .03, .05]) } }, cs === 'famine' ? X.grenier : X.jarres) }
      passe.forEach((p, i) => { if (p.vit !== l) return; const [x, y] = RUINES[i % 7]; if (enMer(ici(g, x, y), .05)) return; at(g, x, y, i * 1.3);
        B.add(cyl, { inondation: b.eau, incendie: '#4c4542', froid: '#d9ecf2', glissement: u.uTer.value.getStyle(), secheresse: b.moyen, famine: b.moyen }[p.cause], [0, .004, 0], [.36, .01, .3]); maison(B, k, b, 'ruine', SIM.rng(W.seed + i * 9), passe.length - i); pris.push([x, y, .42]); dit(g, x, y, .06, .3, X.ruine(i + 1, p.duree, p.cause)) });
      // ce que les conseils ont fait
      const arc = (ry, a0, a1, n, f) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * ry, y = Math.sin(a) * ry; at(g, x, y, a + 1.571, 1); f(i) } };
      if (res.proteges[l]) { arc(1.3, .1, 3.04, 9, () => { B.add(box, b.clair, [0, .13, 0], [.09, .28, .09], [0, 0, 0], b.moyen); B.add(box, b.rouge, [0, .24, 0], [.1, .05, .1]) }); for (const a of [.3, 1, 1.7, 2.4, 2.9]) dit(g, Math.cos(a) * 1.3, Math.sin(a) * 1.3, .13, .22, X.borne(l)) }
      // signes naturels : ce qui menace, ou épargne, un lieu où ils ne vivaient pas
      if (!chez || !cs) { const t = w.h ? X.signe[w.h](w.f) : X.signe.sur; for (const [x, y] of w.h ? [[.5, -.72], [-.85, -.45]] : [[-.45, -.65]]) { if (enMer(ici(g, x, y), .03) || pris.some(q => Math.hypot(x - q[0], y - q[1]) < q[2])) continue; at(g, x, y, .3); const f = w.f;
        if (w.h === 'inondation') { const H = f > 1 ? .4 : .17; B.add(box, b.clair, [0, .24, 0], [.09, .5, .09], [0, 0, 0], b.moyen); B.add(box, b.eau, [0, H / 2, 0], [.1, H, .1]); B.add(box, '#ffffff', [0, H, 0], [.115, .03, .115]) }
        else if (w.h === 'incendie') { B.add(cyl, '#4c4542', [0, .004, 0], [.27, .01, .23]); tronc(B, b.ink) } else if (w.h === 'froid') congere(B, f > 1 ? 1.35 : .9);
        else { B.base.multiply(M4([0, 0, 0], [1.25, 1.25, 1.25], [0, 0, 0])); B.add(cyl, b.ink, [0, .12, 0], [.06, .26, .06]); B.add(ball, k.feuille, [0, .42, 0], [.25, .21, .25]); B.add(ball, k.feuille, [.16, .3, .05], [.15, .12, .15]) }
        pris.push([x, y, .45]); dit(g, x, y, .22, w.h ? .28 : .4, t) } }
      // ressources : denses si le lieu est inépuisable, clairsemées sinon ; ce qui a été pris a disparu
      const plein = l === W.fertile, nb = plein ? 11 : 6, reste = l === res.mange ? res.reste : 1, niv = plein ? 2 : w.g >= .5 ? 1 : 0; let n = 0;
      for (let i = 0; i < 300 && n < nb; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 1.22, x = Math.cos(a) * q, y = Math.sin(a) * q; if (pris.some(p => Math.hypot(x - p[0], y - p[1]) < p[2]) || (l === 1 && Math.abs(y / R - Z.riviere.amp * .8 * Math.sin(x / R * Z.riviere.freq * .7 + Z.riviere.ph)) < Z.riviere.larg * .8 + .03) || enMer(ici(g, x, y), .1)) continue; pris.push([x, y, plein ? .33 : .46]);
        const pris2 = n >= Math.round(nb * reste) && reste < 1; n++; at(g, x, y, l === 2 ? .3 : (r() - .5) * .6); let t = pris2 ? (reste < .02 ? X.vide[l] : X.souches) : X.res[l][niv];
        if (noir) { if (l === 0 || l === 4) tronc(B, b.ink); else RES[l](B, K, B2); t = X.tronc } else if (mort === 'froid' && n % 2) { congere(B, .9); t = X.zone.froid(F) } else if (mort === 'inondation' && l !== 0) { if (n > 3) continue; B.base.multiply(M4([0, -.12, 0], [1, 1, 1], [0, 0, 0])); RES[l](B, K, B2) }
        else if (pris2) { if (l === 0) souche(B, b); else if (l === 3 && n < 5) { for (const x of [-.17, .17]) B.add(box, b.ink, [x, .14, 0], [.03, .3, .03]); B.add(box, b.clair, [0, .28, 0], [.42, .03, .03]) } else if (l === 4) { B.add(cyl, b.ink, [0, .12, 0], [.012, .26, .012]); B.add(cyl, b.ink, [.05, .13, 0], [.01, .22, .01], [0, 0, -.6]); B.add(cyl, b.ink, [-.05, .13, 0], [.01, .22, .01], [0, 0, .6]) } else if (l === 1 && n < 5) B.add(brin, b.moyen, [0, .06, 0], [.03, .3, .03], [0, 0, 1.2]); else continue; if (l !== 0 && reste > .02) continue }
        else RES[l](B, K, B2);
        dit(g, x, y, .18, .24, t) }
      if (l === 1 && u.uSec.value) for (const x of [-.6, .75]) { const y = R * Z.riviere.amp * .8 * Math.sin(x / R * Z.riviere.freq * .7 + Z.riviere.ph); at(g, x, y, .2); barque(B, b); dit(g, x, y, .08, .26, X.barqueSeche) }
    });
    semis.forEach(o => note(o.c, altitude(o.c), o.ray * .8, X.relief[o.type]));
    const geo = B.geo(); decor = new T.Group; for (const m of [mPlein, mOmbre]) { const o = new T.Mesh(geo, m); o.frustumCulled = false; decor.add(o) } glob.add(decor);
    if (fumee) { const F = new Bld; F.add(ball, '#ffffff'); const g = F.geo(), m = new T.MeshBasicMaterial({ color: C(b.nom === 'tempéré' ? '#ffffff' : b.clair) }); fumee.b = [0, 1, 2, 3, 4, 5].map(() => { const o = new T.Mesh(g, m); decor.add(o); return o }) }
  }

  /* description de ce qui se trouve sous le pointeur : l'élément le plus proche, sinon la catastrophe, sinon le lieu */
  function sous(x, y) {
    const p = V(), ech = disque.r * z / R; let best = null, bd = 1;
    const ecran = (d, h) => { p.copy(d).multiplyScalar(R + h + altitude(d) * (h < .3)).applyMatrix4(glob.matrixWorld); const face = p.dot(cam.position) > R * R; p.project(cam); return face && [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h0()] }, h0 = () => h;
    for (const o of notes) { const e = ecran(o.d, o.h); if (!e) continue; const r = Math.max(o.ray * ech, 13), q = Math.hypot(e[0] - x, e[1] - y) / r; if (q < bd) { bd = q; best = { x: e[0], y: e[1], r, t: o.t } } }
    if (best) return best;
    const ray = new T.Raycaster; ray.ray.origin.copy(cam.position); ray.ray.direction.set(x / w * 2 - 1, 1 - y / h * 2, .5).unproject(cam).sub(cam.position).normalize(); const i = ray.ray.intersectSphere(new T.Sphere(V(), R), V()); if (!i) return null;
    const d = glob.worldToLocal(i).normalize(); if (enMer(d, -.06)) return { t: TEXTES.mer };
    if (cata) { const ba = cata.c1.clone().sub(cata.c0), q = Math.max(0, Math.min(1, d.clone().sub(cata.c0).dot(ba) / Math.max(ba.lengthSq(), 1e-5))); if (d.angleTo(cata.c0.clone().addScaledVector(ba, q).normalize()) < cata.ray * (1 - .45 * q)) return { t: cata.t } }
    const l = lieuDe(d)[0]; return { t: [TEXTES.lieu[l], TEXTES.sol[REG[l].b.nom]] };
  }

  /* vue : z = grossissement, o = coin de la fenêtre dans l'image non grossie */
  let yaw = 0, pit = -.1, but = null, vit = 0, z = 1, zt = 1, ox = 0, oy = 0, ancre = null, w = 1, h = 1, av = 0; const qi = new T.Quaternion, v = V(), disque = { x: 0, y: 0, r: 1 }, calme = matchMedia('(prefers-reduced-motion:reduce)').matches, borne = (x, a, b) => Math.max(a, Math.min(b, x));
  const viser = l => { const y = -REG[l].lo; but = [y + Math.round((yaw - y) / 6.28318) * 6.28318, REG[l].la - .12] };
  const tourner = (dx, dy) => { but = null; yaw += dx / disque.r / z; pit = borne(pit + dy / disque.r / z, -1.2, 1.2) };
  const zoomer = (f, x, y) => { zt = borne(zt * f, 1, 6); ancre = [x, y] };
  function image(ms) {
    const dt = Math.min(.05, (ms - av) / 1000); av = ms; w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return;
    const px = Math.min(devicePixelRatio || 1, 2); if (canvas.width !== Math.round(w * px) || canvas.height !== Math.round(h * px)) { ren.setPixelRatio(px); ren.setSize(w, h, false) }
    if (vit) yaw += vit * dt; else if (but) { const k = calme ? 1 : 1 - Math.exp(-dt * 5); yaw += (but[0] - yaw) * k; pit += (but[1] - pit) * k }
    const nz = calme ? zt : z + (zt - z) * (1 - Math.exp(-dt * 12)); if (ancre) { ox += ancre[0] / z - ancre[0] / nz; oy += ancre[1] / z - ancre[1] / nz } z = nz; ox = borne(ox, 0, w - w / z); oy = borne(oy, 0, h - h / z);
    glob.rotation.set(pit, yaw, 0, 'XYZ'); glob.updateMatrixWorld(); soleil.copy(L).applyQuaternion(qi.copy(glob.quaternion).invert());
    cam.aspect = w / h; cam.position.set(0, 0, 16.8 * Math.max(1, .84 / cam.aspect)); cam.updateMatrixWorld(); const dy = h * .06; cam.setViewOffset(w * z, h * z, ox * z, (oy + dy) * z, w, h); cam.updateProjectionMatrix(); U.uPx.value = px;
    disque.r = h / 2 / Math.tan(cam.fov * Math.PI / 360) * R / Math.sqrt(cam.position.z ** 2 - R * R); disque.x = w / 2; disque.y = h / 2 - dy;
    if (fumee) fumee.b.forEach((o, i) => { const f = calme ? (i + .5) / 6 : (ms / 6000 + i / 6) % 1, s = .06 + .12 * f; o.position.copy(fumee.d).multiplyScalar(R + .55 + f * .9).addScaledVector(REG[fumee.l].e, .5 * f * f).addScaledVector(REG[fumee.l].n, 1.1 * f); o.scale.setScalar(s * Math.min(1, (1 - f) * 6) + .001) });
    ren.render(sc, cam);
  }
  return { disque, construire, sous, notes: () => notes, viser, tourner, zoomer, image, recentrer: () => { zt = 1; ancre = [w / 2, h / 2] }, vitesse: x => { vit = x; if (x) but = null }, get zoom() { return z } };
};
