/* SNL's Bakery: sala navideña low poly con three.js.
   Árbol con galletas low poly (se caen al tocarlas y Nimue las saca de la pantalla), focos C9 de los 80 y LEDs,
   tren de juguete, chimenea y los tres gatos. */
import * as THREE from 'three';

const datos = window.SNL || { negocio: {}, productos: [] };
const productos = datos.productos || [];
const gatosCfg = (datos.negocio && datos.negocio.gatos) || [];
const cont = document.getElementById('escena');
const hero = document.getElementById('inicio');
const tip = document.getElementById('tip');
const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function hayWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
if (cont && hayWebGL()) {
  try { iniciar(); } catch (e) { console.error(e); document.documentElement.classList.add('sin-3d'); cont.replaceChildren(); }
} else {
  document.documentElement.classList.add('sin-3d');
}

function iniciar() {
  // ---------- utilidades
  const hash = (x, y, z) => { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return (h - Math.floor(h)) * 2 - 1; };
  const r3 = (v) => Math.round(v * 1000) / 1000;
  function sacudir(geo, a) {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = r3(p.getX(i)), y = r3(p.getY(i)), z = r3(p.getZ(i));
      p.setXYZ(i, x + hash(x, y, z) * a, y + hash(y, z, x) * a * 0.5, z + hash(z, x, y) * a);
    }
    geo.computeVertexNormals();
    return geo;
  }
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.82, metalness: 0, ...extra });
  const malla = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); return o; };
  function textura(w, h, pintar, rx = 1, ry = 1) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    pintar(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    t.anisotropy = 4;
    return t;
  }
  const brillo = textura(64, 64, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
  const halo = (color, escala, opacidad = 0.55) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, color, transparent: true, opacity: opacidad, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.setScalar(escala); return s;
  };

  // ---------- render, escena y cámara
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  cont.appendChild(renderer.domElement);
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#1c130e');
  escena.fog = new THREE.Fog('#1c130e', 16, 30);
  const camara = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const objetivo = new THREE.Vector3(0, 1.9, 0);
  // Profundidad de la pared del fondo: el árbol queda a 6 unidades (antes 7.2)
  const PARED = -6.0;

  escena.add(new THREE.HemisphereLight('#ffd9ad', '#2a160b', 1.25));
  const clave = new THREE.DirectionalLight('#ffe2c2', 1.7); clave.position.set(5, 9, 8); escena.add(clave);
  const contra = new THREE.DirectionalLight('#9db4ff', 0.35); contra.position.set(-6, 5, -4); escena.add(contra);
  const luzArbol = new THREE.PointLight('#ffc983', 4, 8, 1.6); luzArbol.position.set(0, 2.5, 2.4); escena.add(luzArbol);

  // ---------- sala: piso, alfombra de tartán, pared y chimenea
  const piso = malla(new THREE.PlaneGeometry(44, 44), new THREE.MeshStandardMaterial({
    roughness: 0.86, map: textura(512, 512, (g, w, h) => {
      const tonos = ['#5a3823', '#4f311f', '#61402a', '#553522'];
      for (let i = 0; i < 8; i++) { g.fillStyle = tonos[i % 4]; g.fillRect(0, i * h / 8, w, h / 8); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * h / 8, w, 2); g.fillRect((i * 173) % w, i * h / 8, 2, h / 8); }
    }, 7, 7)
  }));
  piso.rotation.x = -Math.PI / 2; escena.add(piso);

  const tartan = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#a31d24'; g.fillRect(0, 0, w, h);
    const bandas = [[0, 70, '#1e4d2b'], [70, 40, '#1b2a4a'], [150, 6, '#e8c547'], [230, 70, '#1e4d2b'], [330, 4, '#f2efe6'], [400, 40, '#1b2a4a'], [470, 6, '#e8c547']];
    g.globalAlpha = 0.55;
    bandas.forEach(([p, a, c]) => { g.fillStyle = c; g.fillRect(p, 0, a, h); g.fillRect(0, p, w, a); });
    g.globalAlpha = 0.12; g.fillStyle = '#000';
    for (let i = 0; i < w; i += 4) g.fillRect(i, 0, 1, h);
  }, 2.5, 2.5);
  const alfombra = malla(new THREE.CircleGeometry(3.45, 44), new THREE.MeshStandardMaterial({ map: tartan, roughness: 0.95 }), 0, 0.006, 0);
  alfombra.rotation.x = -Math.PI / 2; escena.add(alfombra);
  const fleco = malla(new THREE.RingGeometry(3.45, 3.6, 44), new THREE.MeshStandardMaterial({ color: '#efe2c6', roughness: 1 }), 0, 0.007, 0);
  fleco.rotation.x = -Math.PI / 2; escena.add(fleco);

  const papelTapiz = textura(256, 256, (g, w, h) => {
    g.fillStyle = '#1f3a2a'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(239,226,198,.07)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 2, h);
    g.fillStyle = 'rgba(214,170,80,.24)';
    for (let y = 16; y < h; y += 32) for (let x = 16; x < w; x += 32) {
      const cx = x + ((y - 16) / 32 % 2) * 16 - 8;
      g.beginPath(); g.moveTo(cx, y - 5); g.lineTo(cx + 3, y); g.lineTo(cx, y + 5); g.lineTo(cx - 3, y); g.closePath(); g.fill();
    }
  }, 12, 4);
  const pared = malla(new THREE.PlaneGeometry(44, 13), new THREE.MeshStandardMaterial({ map: papelTapiz, roughness: 0.95 }), 0, 6.5, PARED);
  escena.add(pared);
  escena.add(malla(new THREE.BoxGeometry(44, 1.3, 0.14), mat('#e6d8bb'), 0, 0.65, PARED + 0.08));
  escena.add(malla(new THREE.BoxGeometry(44, 0.1, 0.24), mat('#4a2c1a'), 0, 1.32, PARED + 0.12));

  const rincon = new THREE.Group(); escena.add(rincon);
  const chim = new THREE.Group(); chim.position.set(0, 0, PARED + 0.6); rincon.add(chim);
  const marmol = mat('#e9e1d2', { roughness: 0.6 });
  chim.add(malla(new THREE.BoxGeometry(0.6, 2.25, 0.72), marmol, -1.3, 1.12, 0));
  chim.add(malla(new THREE.BoxGeometry(0.6, 2.25, 0.72), marmol, 1.3, 1.12, 0));
  chim.add(malla(new THREE.BoxGeometry(3.2, 0.45, 0.74), marmol, 0, 2.3, 0));
  chim.add(malla(new THREE.BoxGeometry(2.0, 1.85, 0.3), mat('#140d0a', { roughness: 1 }), 0, 0.93, -0.2));
  chim.add(malla(new THREE.BoxGeometry(3.7, 0.15, 1.0), mat('#4a2c1a'), 0, 2.6, 0.08));
  chim.add(malla(new THREE.BoxGeometry(3.9, 0.12, 1.4), mat('#5d5650', { roughness: 0.9 }), 0, 0.06, 0.45));
  const marco = malla(new THREE.BoxGeometry(1.7, 1.15, 0.06), mat('#c49a45', { metalness: 0.55, roughness: 0.4 }), 0, 3.55, -0.3);
  chim.add(marco);
  const retrato = textura(256, 160, (g, w, h) => {
    g.fillStyle = '#efe2c6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b8893b'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20);
    const cols = (gatosCfg.length ? gatosCfg : [{ pelaje: '#d9822b', panza: '#fbf4ea', patron: 'bicolor' }, { pelaje: '#efe6d8', puntos: '#8c7d72', patron: 'punto', ojos: '#86b8e8' }, { pelaje: '#f7f0e4', manchas: ['#d4843c', '#6b625b'], patron: 'calico' }]).slice(0, 3);
    cols.forEach((cfg, i) => {
      const cx = w * (0.27 + i * 0.23), cy = h * 0.6, r = 26;
      const elipse = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
      g.save();
      g.fillStyle = cfg.orejas || (cfg.patron === 'punto' ? cfg.puntos : cfg.patron === 'calico' ? (cfg.manchas || [])[1] : cfg.pelaje) || cfg.pelaje;
      g.beginPath(); g.moveTo(cx - r * 0.95, cy - r * 0.25); g.lineTo(cx - r * 0.75, cy - r * 1.35); g.lineTo(cx - r * 0.15, cy - r * 0.85); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(cx + r * 0.95, cy - r * 0.25); g.lineTo(cx + r * 0.75, cy - r * 1.35); g.lineTo(cx + r * 0.15, cy - r * 0.85); g.closePath(); g.fill();
      g.beginPath(); g.ellipse(cx, cy, r, r * 0.86, 0, 0, Math.PI * 2); g.clip();
      elipse(cx, cy, r, r * 0.86, cfg.pelaje);
      if (cfg.patron === 'calico') { elipse(cx - r * 0.55, cy - r * 0.55, r * 0.75, r * 0.55, (cfg.manchas || [])[0] || cfg.pelaje); elipse(cx + r * 0.7, cy - r * 0.35, r * 0.6, r * 0.7, (cfg.manchas || [])[1] || cfg.pelaje); }
      if (cfg.patron === 'punto') elipse(cx, cy + r * 0.12, r * 0.62, r * 0.5, cfg.puntos || cfg.pelaje);
      if (cfg.patron === 'bicolor') { elipse(cx, cy + r * 0.55, r * 0.78, r * 0.55, cfg.panza || '#fff'); g.fillStyle = cfg.panza || '#fff'; g.fillRect(cx - r * 0.09, cy - r * 0.55, r * 0.18, r * 0.8); }
      if (cfg.patron === 'calico') elipse(cx, cy + r * 0.6, r * 0.5, r * 0.4, cfg.panza || '#fff');
      g.restore();
      g.fillStyle = cfg.ojos || '#c9a43b';
      g.beginPath(); g.ellipse(cx - r * 0.38, cy - r * 0.1, 4, 5, 0, 0, Math.PI * 2); g.ellipse(cx + r * 0.38, cy - r * 0.1, 4, 5, 0, 0, Math.PI * 2); g.fill();
    });
    g.fillStyle = '#6b1d28'; g.font = 'italic 600 18px Georgia, serif'; g.textAlign = 'center';
    g.fillText('S · N · L', w / 2, h - 18);
  });
  chim.add(malla(new THREE.PlaneGeometry(1.45, 0.9), new THREE.MeshStandardMaterial({ map: retrato, roughness: 0.9 }), 0, 3.55, -0.26));
  const lena = mat('#5b3a22');
  const t1 = malla(new THREE.CylinderGeometry(0.09, 0.1, 1.05, 6), lena, 0, 0.22, 0.05); t1.rotation.z = Math.PI / 2; t1.rotation.y = 0.3; chim.add(t1);
  const t2 = malla(new THREE.CylinderGeometry(0.09, 0.1, 1.0, 6), lena, 0, 0.3, 0.12); t2.rotation.z = Math.PI / 2; t2.rotation.y = -0.35; chim.add(t2);
  const llamas = [];
  [['#ff6a1a', 0.22, 0.75, -0.2], ['#ffb23a', 0.17, 0.62, 0.08], ['#ff8c1f', 0.2, 0.7, 0.3], ['#ffd25a', 0.12, 0.48, -0.02]].forEach(([c, r, hgt, x], i) => {
    const l = malla(new THREE.ConeGeometry(r, hgt, 5), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.88 }), x, 0.3 + hgt / 2, 0.08 + i * 0.02);
    l.userData.base = hgt; llamas.push(l); chim.add(l);
  });
  const haloFuego = halo('#ff8a2a', 2.6, 0.5); haloFuego.position.set(0, 0.7, 0.3); chim.add(haloFuego);
  const fuego = new THREE.PointLight('#ff7a26', 22, 10, 1.6); fuego.position.set(0, 0.9, PARED + 1.5); rincon.add(fuego);
  [['#b3261e', -1.0], ['#1f5a37', 0], ['#efe2c6', 1.0]].forEach(([c, x], i) => {
    const media = new THREE.Group(); media.position.set(x, 2.25, 0.5); media.rotation.z = (i - 1) * 0.06;
    media.add(malla(new THREE.BoxGeometry(0.22, 0.4, 0.07), mat(c), 0, -0.25, 0));
    media.add(malla(new THREE.BoxGeometry(0.32, 0.15, 0.07), mat(c), 0.06, -0.48, 0));
    media.add(malla(new THREE.BoxGeometry(0.27, 0.1, 0.09), mat('#fbf6ea'), 0, -0.02, 0));
    chim.add(media);
  });
  const guirnalda = new THREE.CatmullRomCurve3([-1.75, -0.9, 0, 0.9, 1.75].map((x, i) => new THREE.Vector3(x, 2.62 - (i % 2) * 0.16, 0.6)));
  chim.add(new THREE.Mesh(new THREE.TubeGeometry(guirnalda, 40, 0.07, 5), mat('#1f5a37')));
  [-1.45, 1.45].forEach((x) => {
    chim.add(malla(new THREE.CylinderGeometry(0.05, 0.08, 0.32, 6), mat('#c49a45', { metalness: 0.6, roughness: 0.35 }), x, 2.84, 0.15));
    chim.add(malla(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 6), mat('#f5ecd7'), x, 3.11, 0.15));
    const h = halo('#ffcf7a', 0.5, 0.8); h.position.set(x, 3.26, 0.15); chim.add(h);
  });

  const ventana = new THREE.Group(); ventana.position.set(-4.3, 0, PARED + 0.1); escena.add(ventana);
  const noche = textura(128, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#0c1630'); gr.addColorStop(0.7, '#1c2c55'); gr.addColorStop(1, '#3a4a7a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e9eef7';
    g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.86); g.quadraticCurveTo(w * 0.35, h * 0.8, w * 0.6, h * 0.87); g.quadraticCurveTo(w * 0.85, h * 0.92, w, h * 0.84); g.lineTo(w, h); g.fill();
    g.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 26; i++) g.fillRect((i * 53) % w, (i * 97) % (h * 0.7), 1.5, 1.5);
  });
  ventana.add(malla(new THREE.PlaneGeometry(1.7, 2.3), new THREE.MeshBasicMaterial({ map: noche }), 0, 3.25, 0));
  const madera = mat('#efe2c6', { roughness: 0.7 });
  ventana.add(malla(new THREE.BoxGeometry(1.95, 0.14, 0.16), madera, 0, 4.47, 0.05));
  ventana.add(malla(new THREE.BoxGeometry(2.15, 0.12, 0.3), madera, 0, 2.04, 0.1));
  [-0.92, 0.92].forEach((x) => ventana.add(malla(new THREE.BoxGeometry(0.12, 2.5, 0.16), madera, x, 3.25, 0.05)));
  ventana.add(malla(new THREE.BoxGeometry(0.05, 2.3, 0.06), madera, 0, 3.25, 0.06));
  ventana.add(malla(new THREE.BoxGeometry(1.7, 0.05, 0.06), madera, 0, 3.4, 0.06));
  [-1, 1].forEach((sgn) => {
    const cortina = malla(sacudir(new THREE.BoxGeometry(0.55, 2.9, 0.1, 3, 6, 1), 0.04), mat('#8e1f22', { roughness: 0.95 }), sgn * 1.2, 3.05, 0.22);
    cortina.rotation.z = sgn * -0.03; ventana.add(cortina);
    ventana.add(malla(new THREE.BoxGeometry(0.6, 0.08, 0.14), mat('#d2a646', { metalness: 0.5, roughness: 0.4 }), sgn * 1.2, 2.6, 0.3));
  });
  ventana.add(malla(new THREE.BoxGeometry(3.0, 0.07, 0.07), mat('#c49a45', { metalness: 0.6, roughness: 0.35 }), 0, 4.6, 0.3));
  const copos = [];
  const nieveGeo = new THREE.BufferGeometry();
  const nievePos = new Float32Array(40 * 3);
  for (let i = 0; i < 40; i++) { const c = { x: (Math.random() - 0.5) * 1.6, y: 2.15 + Math.random() * 2.2, v: 0.12 + Math.random() * 0.18, f: Math.random() * 6.28 }; copos.push(c); nievePos.set([c.x, c.y, 0.02], i * 3); }
  nieveGeo.setAttribute('position', new THREE.BufferAttribute(nievePos, 3));
  ventana.add(new THREE.Points(nieveGeo, new THREE.PointsMaterial({ size: 0.05, color: '#ffffff', map: brillo, transparent: true, depthWrite: false })));

  // ---------- árbol
  const capas = [
    { yb: 0.45, h: 1.55, r: 1.75, c: '#1e5634' }, { yb: 1.15, h: 1.4, r: 1.42, c: '#205a37' },
    { yb: 1.85, h: 1.25, r: 1.1, c: '#225e3a' }, { yb: 2.5, h: 1.1, r: 0.78, c: '#24623d' },
    { yb: 3.1, h: 0.95, r: 0.48, c: '#266740' }
  ];
  const radioEn = (y) => capas.reduce((m, k) => (y >= k.yb && y <= k.yb + k.h ? Math.max(m, k.r * (1 - (y - k.yb) / k.h)) : m), 0);
  const arbol = new THREE.Group(); escena.add(arbol);
  arbol.add(malla(new THREE.CylinderGeometry(0.16, 0.22, 0.6, 7), mat('#4a2e1b'), 0, 0.3, 0));
  arbol.add(malla(new THREE.CylinderGeometry(0.58, 0.68, 0.24, 8), mat('#8e1f22', { roughness: 0.6 }), 0, 0.12, 0));
  const aro = malla(new THREE.TorusGeometry(0.6, 0.025, 4, 16), mat('#c49a45', { metalness: 0.6, roughness: 0.35 }), 0, 0.24, 0);
  aro.rotation.x = Math.PI / 2; arbol.add(aro);
  capas.forEach((k) => {
    const g = sacudir(new THREE.ConeGeometry(k.r, k.h, 9, 2), 0.05);
    const m = malla(g, mat(k.c, { roughness: 0.9 }), 0, k.yb + k.h / 2, 0);
    m.rotation.y = k.yb * 2.1; arbol.add(m);
  });
  const forma = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.12 : 0.29;
    i ? forma.lineTo(Math.cos(a) * r, Math.sin(a) * r) : forma.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const estrellaGeo = new THREE.ExtrudeGeometry(forma, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 1 });
  estrellaGeo.center();
  const estrella = malla(estrellaGeo, mat('#d9a93a', { metalness: 0.7, roughness: 0.28, emissive: '#7a5200', emissiveIntensity: 0.7 }), 0, 4.32, 0);
  arbol.add(estrella);
  const haloEstrella = halo('#ffd27a', 1.3, 0.6); haloEstrella.position.set(0, 4.32, 0); arbol.add(haloEstrella);

  // Focos C9 de los 80 en espiral
  const coloresC9 = ['#ff2d1f', '#1fbf4a', '#2563ff', '#ff8a00', '#ffd21f', '#ff3ea5'];
  const espiral = (y0, y1, vueltas, extra, fase, n) => {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const f = i / n, y = y0 + (y1 - y0) * f, a = fase + f * vueltas * Math.PI * 2, r = radioEn(y) + extra;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    return pts;
  };
  const curvaC9 = new THREE.CatmullRomCurve3(espiral(0.72, 3.95, 4.2, 0.07, 0.4, 260));
  arbol.add(new THREE.Mesh(new THREE.TubeGeometry(curvaC9, 520, 0.011, 4), mat('#0f2a1a')));
  const perfil = [[0, 0], [0.026, 0.012], [0.044, 0.045], [0.047, 0.076], [0.037, 0.11], [0.019, 0.14], [0, 0.156]].map(([x, y]) => new THREE.Vector2(x, y));
  const focoGeo = new THREE.LatheGeometry(perfil, 8);
  const zocaloGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.04, 6);
  const matsC9 = coloresC9.map((c) => mat(c, { emissive: c, emissiveIntensity: 2.3, roughness: 0.35 }));
  const zocaloMat = mat('#173a26');
  const focos = [];
  curvaC9.getSpacedPoints(56).slice(1).forEach((p, i) => {
    const dir = new THREE.Vector3(p.x, -0.45, p.z).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const z = malla(zocaloGeo, zocaloMat); z.position.copy(p); z.quaternion.copy(q); arbol.add(z);
    const f = malla(focoGeo, matsC9[i % 6]); f.position.copy(p).addScaledVector(dir, 0.015); f.quaternion.copy(q); arbol.add(f);
    const h = halo(coloresC9[i % 6], 0.42, 0.5); h.position.copy(p).addScaledVector(dir, 0.1); arbol.add(h);
    focos.push({ h, fase: Math.random() * 6.28, vel: 0.6 + Math.random() * 1.4 });
  });

  // LEDs chiquitos
  const ledPts = espiral(0.62, 4.02, 7, 0.025, 2.6, 200);
  const ledPos = new Float32Array(ledPts.length * 3), ledCol = new Float32Array(ledPts.length * 3), ledBase = [];
  const calidos = ['#fff1c4', '#fff1c4', '#fff1c4', '#ffe0a3', '#cfe6ff', '#ffb3d0'];
  ledPts.forEach((p, i) => {
    ledPos.set([p.x, p.y, p.z], i * 3);
    const c = new THREE.Color(calidos[Math.floor(Math.random() * calidos.length)]);
    ledBase.push({ c, fase: Math.random() * 6.28, vel: 1 + Math.random() * 3 });
    ledCol.set([c.r, c.g, c.b], i * 3);
  });
  const ledGeo = new THREE.BufferGeometry();
  ledGeo.setAttribute('position', new THREE.BufferAttribute(ledPos, 3));
  ledGeo.setAttribute('color', new THREE.BufferAttribute(ledCol, 3));
  arbol.add(new THREE.Points(ledGeo, new THREE.PointsMaterial({ size: 0.09, map: brillo, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));

  // Galletas low poly: cada producto del catálogo cuelga del árbol como su propia galleta.
  // Si las tocan se caen, y Nimue va por ellas, juega un poco y las saca de la pantalla; luego vuelven a colgarse.
  const azar = (k) => (hash(k * 1.37 + 0.3, k * 2.11 + 0.7, 0.71) + 1) / 2;
  const masa = (c) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.88 });
  const lisoMat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.6, ...extra });
  const texG = {};
  function caraTex(clave, pintar, cuadro) {
    if (!texG[clave]) {
      const t = textura(192, 192, pintar);
      if (cuadro) { t.repeat.set(1 / cuadro, 1 / cuadro); t.offset.set(0.5, 0.5); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; }
      texG[clave] = new THREE.MeshStandardMaterial({ map: t, flatShading: true, roughness: 0.85 });
    }
    return texG[clave];
  }
  function puntos(g, w, n, color, rMin, rMax, semilla, dentro = 0.44) {
    g.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const a = azar(semilla + i) * 6.283, r = Math.sqrt(azar(semilla + i * 7 + 3)) * w * dentro;
      const rr = rMin + (rMax - rMin) * azar(semilla + i * 13 + 5);
      g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, rr, 0, 6.283); g.fill();
    }
  }
  function grietas(g, w, n, color, semilla, ancho = 2.2) {
    g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = azar(semilla + i) * 6.283, r = Math.sqrt(azar(semilla + i * 5 + 1)) * w * 0.4;
      let x = w / 2 + Math.cos(a) * r, y = w / 2 + Math.sin(a) * r, d = azar(semilla + i * 3 + 2) * 6.283;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 3; k++) { d += (azar(semilla + i * 11 + k) - 0.5) * 1.6; x += Math.cos(d) * 9; y += Math.sin(d) * 9; g.lineTo(x, y); }
      g.stroke();
    }
  }
  function disco(r, h, segs, jit, semilla, ondas = 0, amp = 0) {
    const geo = new THREE.CylinderGeometry(r, r * 0.96, h, segs, 1);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z);
      if (d < 1e-5) continue;
      const a = Math.atan2(z, x);
      const k = 1 + jit * hash(Math.round(a * 1000) / 1000, semilla, 0.3) + amp * Math.cos(ondas * a);
      p.setX(i, x * k); p.setZ(i, z * k);
    }
    geo.rotateX(Math.PI / 2); // la cara de arriba mira hacia +Z
    geo.computeVertexNormals();
    return geo;
  }
  const redonda = (geo, borde, cara) => new THREE.Mesh(geo, [masa(borde), cara, masa(borde)]);
  const encima = (geo, m, x, y, z) => malla(geo, m, x, y, z);
  function figura(r, h, cara) { return { r, h, alto: r * 2, ancho: r * 2, grosor: h, tumbado: -Math.PI / 2, yReposo: h / 2 + 0.008 }; }

  // muñeco de jengibre (decorado o del kit, sin decorar)
  function formaJengibre(s) {
    const f = new THREE.Shape(), P = (x, y) => [x * s, y * s];
    f.moveTo(...P(0.075, 0.16));
    f.absarc(0, 0.30 * s, 0.155 * s, -1.08, Math.PI + 1.08, false);
    f.lineTo(...P(-0.14, 0.13)); f.lineTo(...P(-0.30, 0.125));
    f.absarc(-0.33 * s, 0.05 * s, 0.075 * s, Math.PI / 2, Math.PI * 1.5, false);
    f.lineTo(...P(-0.15, -0.03)); f.lineTo(...P(-0.15, -0.17)); f.lineTo(...P(-0.235, -0.36));
    f.absarc(-0.19 * s, -0.40 * s, 0.08 * s, Math.PI * 0.85, Math.PI * 2.12, false);
    f.lineTo(...P(-0.03, -0.21)); f.lineTo(...P(0.03, -0.21)); f.lineTo(...P(0.115, -0.37));
    f.absarc(0.19 * s, -0.40 * s, 0.08 * s, Math.PI * 0.88, Math.PI * 2.15, false);
    f.lineTo(...P(0.15, -0.17)); f.lineTo(...P(0.15, -0.03)); f.lineTo(...P(0.33, -0.025));
    f.absarc(0.33 * s, 0.05 * s, 0.075 * s, -Math.PI / 2, Math.PI / 2, false);
    f.lineTo(...P(0.14, 0.13)); f.lineTo(...P(0.075, 0.16));
    return f;
  }
  const S_JENGIBRE = 0.52, CUADRO = 0.56;
  const geoJengibre = (() => {
    const geo = new THREE.ExtrudeGeometry(formaJengibre(S_JENGIBRE), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 4 });
    geo.translate(0, 0.012, -0.02);
    return geo;
  })();
  function jengibre(decorado) {
    const W = 192, a = (x, y) => [(x * S_JENGIBRE / CUADRO + 0.5) * W, (0.5 - y * S_JENGIBRE / CUADRO) * W];
    const cara = caraTex(decorado ? 'jengibre' : 'jengibre-kit', (g) => {
      g.fillStyle = decorado ? '#a35b28' : '#b06a33'; g.fillRect(0, 0, W, W);
      g.fillStyle = 'rgba(255,220,170,.12)'; for (let i = 0; i < 40; i++) g.fillRect(azar(i) * W, azar(i + 50) * W, 2, 2);
      if (!decorado) {
        g.fillStyle = '#3a2214'; [[-0.05, 0.33], [0.05, 0.33]].forEach(([x, y]) => { const [px, py] = a(x, y); g.beginPath(); g.arc(px, py, 3.2, 0, 6.283); g.fill(); });
        return;
      }
      g.strokeStyle = '#fbf6ec'; g.lineWidth = 3.4; g.lineCap = 'round'; g.lineJoin = 'round';
      const zigzag = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => { const [px, py] = a(x, y); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); };
      [-1, 1].forEach((sg) => {
        zigzag([[sg * 0.255, 0.115], [sg * 0.285, 0.085], [sg * 0.255, 0.055], [sg * 0.285, 0.025], [sg * 0.255, -0.005]]);
        zigzag([[sg * 0.11, -0.33], [sg * 0.15, -0.3], [sg * 0.19, -0.34], [sg * 0.23, -0.31], [sg * 0.26, -0.35]]);
      });
      g.fillStyle = '#fbf6ec';
      [[-0.052, 0.335], [0.052, 0.335]].forEach(([x, y]) => { const [px, py] = a(x, y); g.beginPath(); g.arc(px, py, 4.2, 0, 6.283); g.fill(); });
      g.fillStyle = '#2b180d';
      [[-0.052, 0.335], [0.052, 0.335]].forEach(([x, y]) => { const [px, py] = a(x, y); g.beginPath(); g.arc(px, py + 0.6, 1.9, 0, 6.283); g.fill(); });
      const [cx, cy] = a(0, 0.3);
      g.beginPath(); g.arc(cx, cy, 11, 0.35, Math.PI - 0.35); g.stroke();
    }, CUADRO);
    const grupo = new THREE.Group();
    grupo.add(new THREE.Mesh(geoJengibre, [cara, masa(decorado ? '#94501f' : '#a1602c')]));
    if (decorado) {
      const boton = new THREE.IcosahedronGeometry(0.019, 0);
      [[0, 0.04, '#c62828'], [0, -0.02, '#2e7d32'], [0, -0.075, '#c62828']].forEach(([x, y, c]) => grupo.add(encima(boton, lisoMat(c, { roughness: 0.35 }), x * S_JENGIBRE, y * S_JENGIBRE + 0.012, 0.035)));
    }
    return { obj: grupo, alto: 0.49, ancho: 0.42, grosor: 0.064, tumbado: -Math.PI / 2, yReposo: 0.04 };
  }
  // galletas redondas con su cara pintada
  const W = 192, C = W / 2;
  function danesa() {
    const cara = caraTex('danesa', (g) => {
      g.fillStyle = '#efd29e'; g.fillRect(0, 0, W, W);
      g.strokeStyle = 'rgba(160,100,45,.5)'; g.lineWidth = 3;
      for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; g.beginPath(); g.moveTo(C + Math.cos(a) * 26, C + Math.sin(a) * 26); g.lineTo(C + Math.cos(a) * 86, C + Math.sin(a) * 86); g.stroke(); }
      g.fillStyle = '#e3b878'; g.beginPath(); g.arc(C, C, 22, 0, 6.283); g.fill();
      g.fillStyle = '#4a2818'; g.beginPath(); g.moveTo(0, 0);
      for (let y = 0; y <= W; y += 12) g.lineTo(W * 0.44 + Math.sin(y * 0.11) * 7, y);
      g.lineTo(0, W); g.closePath(); g.fill();
    });
    const o = figura(0.2, 0.05); o.obj = redonda(disco(0.2, 0.05, 14, 0.02, 3, 18, 0.025), '#e2b878', cara); return o;
  }
  function linzer() {
    const cara = caraTex('linzer', (g) => {
      g.fillStyle = '#f5ecdb'; g.fillRect(0, 0, W, W);
      puntos(g, W, 140, '#ffffff', 1, 2.4, 11, 0.47);
      g.fillStyle = '#7e0f20';
      const corazon = (k) => { g.beginPath(); g.moveTo(C, C + 30 * k); g.bezierCurveTo(C - 44 * k, C + 4 * k, C - 30 * k, C - 34 * k, C, C - 14 * k); g.bezierCurveTo(C + 30 * k, C - 34 * k, C + 44 * k, C + 4 * k, C, C + 30 * k); g.fill(); };
      corazon(1.08); g.fillStyle = '#b3192e'; corazon(0.92);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(C - 10, C - 6, 5, 0, 6.283); g.fill();
    });
    const o = figura(0.2, 0.055); o.obj = redonda(disco(0.2, 0.055, 16, 0.01, 4, 8, 0.065), '#e3c08a', cara); return o;
  }
  function chispas() {
    const cara = caraTex('chispas', (g) => {
      g.fillStyle = '#c4843f'; g.fillRect(0, 0, W, W);
      puntos(g, W, 14, '#dba567', 6, 14, 21);
      g.fillStyle = '#35200f';
      for (let i = 0; i < 9; i++) {
        const a = azar(30 + i) * 6.283, r = Math.sqrt(azar(40 + i)) * 70, x = C + Math.cos(a) * r, y = C + Math.sin(a) * r, s = 7 + azar(50 + i) * 6;
        g.beginPath(); for (let k = 0; k < 5; k++) { const b = k / 5 * 6.283 + azar(60 + i); g.lineTo(x + Math.cos(b) * s * (0.7 + azar(70 + i * 5 + k) * 0.5), y + Math.sin(b) * s * (0.7 + azar(80 + i * 5 + k) * 0.5)); } g.closePath(); g.fill();
      }
      puntos(g, W, 10, '#fbfaf5', 1.2, 2.2, 90);
    });
    const o = figura(0.22, 0.055); const grupo = new THREE.Group();
    grupo.add(redonda(disco(0.22, 0.055, 12, 0.08, 5), '#b57636', cara));
    const trozo = new THREE.IcosahedronGeometry(0.026, 0), choco = lisoMat('#3b2214', { roughness: 0.5 });
    [[0.07, 0.05], [-0.08, -0.03], [0.02, -0.1]].forEach(([x, y], i) => { const m = encima(trozo, choco, x, y, 0.03); m.rotation.set(i, i * 2, 0); grupo.add(m); });
    o.obj = grupo; return o;
  }
  function snick(eggnog) {
    const cara = caraTex(eggnog ? 'snick-eggnog' : 'snick', (g) => {
      g.fillStyle = eggnog ? '#ecd6a6' : '#e2b574'; g.fillRect(0, 0, W, W);
      grietas(g, W, 18, eggnog ? '#d6b47d' : '#c48d4f', eggnog ? 120 : 100);
      puntos(g, W, eggnog ? 45 : 70, eggnog ? '#8b6844' : '#98572a', 0.9, 2.1, eggnog ? 130 : 110, 0.47);
      puntos(g, W, 30, 'rgba(255,255,255,.55)', 0.8, 1.6, 140, 0.47);
    });
    const o = figura(0.23, 0.04); o.obj = redonda(disco(0.23, 0.04, 13, 0.07, eggnog ? 7 : 6), eggnog ? '#dbbd8a' : '#d09b5b', cara); return o;
  }
  function grinch() {
    const cara = caraTex('grinch', (g) => {
      g.fillStyle = '#58a63a'; g.fillRect(0, 0, W, W);
      grietas(g, W, 16, '#3c7a25', 150, 2.6);
      g.fillStyle = '#f6f3ea';
      for (let i = 0; i < 13; i++) {
        const a = azar(160 + i) * 6.283, r = Math.sqrt(azar(170 + i)) * 74, x = C + Math.cos(a) * r, y = C + Math.sin(a) * r, s = 6 + azar(180 + i) * 10;
        g.beginPath(); for (let k = 0; k < 6; k++) { const b = k / 6 * 6.283; g.lineTo(x + Math.cos(b) * s * (0.6 + azar(190 + i * 6 + k) * 0.6), y + Math.sin(b) * s * (0.6 + azar(200 + i * 6 + k) * 0.6)); } g.closePath(); g.fill();
      }
      g.fillStyle = '#d4212d'; g.beginPath(); g.moveTo(C, C + 13); g.bezierCurveTo(C - 19, C + 2, C - 13, C - 15, C, C - 6); g.bezierCurveTo(C + 13, C - 15, C + 19, C + 2, C, C + 13); g.fill();
    });
    const o = figura(0.21, 0.06); o.obj = redonda(disco(0.21, 0.06, 12, 0.09, 8), '#4b8f30', cara); return o;
  }
  function thumb() {
    const cara = caraTex('thumb', (g) => { g.fillStyle = '#d7a86d'; g.fillRect(0, 0, W, W); puntos(g, W, 60, '#a8703c', 0.9, 2, 210, 0.47); puntos(g, W, 30, 'rgba(255,255,255,.5)', 0.8, 1.6, 220, 0.47); });
    const o = figura(0.19, 0.055); const grupo = new THREE.Group();
    grupo.add(redonda(disco(0.19, 0.055, 12, 0.05, 9), '#c99a62', cara));
    const domo = new THREE.SphereGeometry(0.085, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2); domo.rotateX(Math.PI / 2); domo.scale(1, 1, 0.45);
    grupo.add(encima(domo, lisoMat('#f2dd9c', { roughness: 0.4 }), 0, 0, 0.026));
    o.obj = grupo; return o;
  }
  function galletaEspiral() {
    const cara = caraTex('espiral', (g) => {
      g.fillStyle = '#f0d6a4'; g.fillRect(0, 0, W, W);
      g.strokeStyle = '#b8302a'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath();
      for (let i = 0; i <= 160; i++) { const t = i / 160 * 3.2 * Math.PI + 0.4, r = 5 + 26 * t / Math.PI; const x = C + Math.cos(t) * r, y = C + Math.sin(t) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); puntos(g, W, 60, 'rgba(255,255,255,.8)', 0.8, 1.8, 230, 0.47);
    });
    const o = figura(0.2, 0.05); o.obj = redonda(disco(0.2, 0.05, 13, 0.05, 10), '#e2bd84', cara); return o;
  }
  function teddy() {
    const cara = caraTex('teddy', (g) => {
      g.fillStyle = '#f0d9ae'; g.fillRect(0, 0, W, W);
      const dulces = ['#d32f2f', '#1e6fd9', '#f2c21b', '#2e9e4f', '#f57c00', '#d32f2f', '#1e6fd9', '#2e9e4f'];
      dulces.forEach((c, i) => { const a = i / dulces.length * 6.283 + 0.3, r = 58 + azar(240 + i) * 16; g.fillStyle = c; g.beginPath(); g.arc(C + Math.cos(a) * r, C + Math.sin(a) * r, 10, 0, 6.283); g.fill(); });
      puntos(g, W, 9, '#4a2a19', 2.5, 4, 250, 0.42);
    });
    const o = figura(0.2, 0.05); const grupo = new THREE.Group();
    grupo.add(redonda(disco(0.2, 0.05, 12, 0.05, 11), '#ddb985', cara));
    const osoMat = lisoMat('#a86b39', { roughness: 0.8 });
    const cabeza = new THREE.CylinderGeometry(0.058, 0.058, 0.022, 8); cabeza.rotateX(Math.PI / 2);
    const oreja = new THREE.CylinderGeometry(0.024, 0.024, 0.02, 6); oreja.rotateX(Math.PI / 2);
    grupo.add(encima(cabeza, osoMat, 0, 0, 0.034));
    [-1, 1].forEach((s) => grupo.add(encima(oreja, osoMat, s * 0.045, 0.048, 0.03)));
    const ojo = new THREE.IcosahedronGeometry(0.008, 0), negro = lisoMat('#1b120c');
    [-1, 1].forEach((s) => grupo.add(encima(ojo, negro, s * 0.02, 0.012, 0.047)));
    grupo.add(encima(new THREE.IcosahedronGeometry(0.011, 0), negro, 0, -0.012, 0.047));
    o.obj = grupo; return o;
  }
  function abuelita() {
    const cara = caraTex('abuelita', (g) => {
      g.fillStyle = '#5a3221'; g.fillRect(0, 0, W, W);
      grietas(g, W, 16, '#3b1f13', 260, 2.4);
      puntos(g, W, 90, 'rgba(240,214,180,.75)', 0.8, 1.8, 270, 0.47);
    });
    const o = figura(0.21, 0.055); const grupo = new THREE.Group();
    grupo.add(redonda(disco(0.21, 0.055, 12, 0.08, 12), '#4a2a1b', cara));
    const malva = new THREE.BoxGeometry(0.042, 0.042, 0.036), blanco = lisoMat('#fbf6ec', { roughness: 0.9 });
    [[0.06, 0.06, 0.3], [-0.07, 0.03, 1.1], [0.0, -0.06, 2.0], [0.09, -0.06, 0.7], [-0.04, 0.11, 2.5]].forEach(([x, y, r]) => { const m = encima(malva, blanco, x, y, 0.04); m.rotation.set(0.2, 0.3, r); grupo.add(m); });
    o.obj = grupo; return o;
  }
  function cajita(color) {
    const grupo = new THREE.Group();
    grupo.add(malla(new THREE.BoxGeometry(0.34, 0.26, 0.18), lisoMat(color || '#2e7d32', { roughness: 0.75 })));
    const cinta = lisoMat('#f3ead2', { roughness: 0.8 });
    grupo.add(malla(new THREE.BoxGeometry(0.045, 0.268, 0.186), cinta));
    grupo.add(malla(new THREE.BoxGeometry(0.346, 0.045, 0.186), cinta));
    const lazo = new THREE.TorusGeometry(0.04, 0.013, 4, 8);
    [-1, 1].forEach((s) => { const m = malla(lazo, cinta, s * 0.04, 0.155, 0); m.rotation.set(0, 0, s * 0.5); grupo.add(m); });
    return { obj: grupo, alto: 0.3, ancho: 0.34, grosor: 0.18, tumbado: 0, yReposo: 0.13 };
  }
  function saco(color) {
    const perfil = [[0.001, -0.19], [0.11, -0.18], [0.175, -0.12], [0.188, -0.02], [0.16, 0.07], [0.09, 0.125], [0.052, 0.15], [0.07, 0.185], [0.095, 0.215], [0.055, 0.225], [0.001, 0.21]].map(([x, y]) => new THREE.Vector2(x, y));
    const geo = sacudir(new THREE.LatheGeometry(perfil, 8), 0.008);
    const grupo = new THREE.Group();
    grupo.add(malla(geo, lisoMat(color || '#9c2a2a', { roughness: 0.85 })));
    const amarre = malla(new THREE.TorusGeometry(0.058, 0.012, 4, 10), lisoMat('#d2a646', { metalness: 0.6, roughness: 0.35 }), 0, 0.15, 0);
    amarre.rotation.x = Math.PI / 2; grupo.add(amarre);
    const hex = new THREE.CylinderGeometry(0.045, 0.045, 0.012, 6); hex.rotateX(Math.PI / 2);
    grupo.add(malla(hex, lisoMat('#f3ead2'), 0.07, 0.08, 0.17));
    return { obj: grupo, alto: 0.43, ancho: 0.38, grosor: 0.36, tumbado: 0, yReposo: 0.19 };
  }
  function lisa(color) {
    const clave = 'lisa' + color;
    const cara = caraTex(clave, (g) => { g.fillStyle = color || '#d9a85b'; g.fillRect(0, 0, W, W); puntos(g, W, 40, 'rgba(255,255,255,.3)', 1, 2, 300, 0.47); });
    const o = figura(0.2, 0.05); o.obj = redonda(disco(0.2, 0.05, 12, 0.05, 13), color || '#d9a85b', cara); return o;
  }
  const modelos = {};
  function modeloDe(p) {
    const id = p.id || '', ic = p.icono || '';
    const hacer = () => {
      if (ic === 'kit' || id.startsWith('kit')) return jengibre(false);
      if (ic === 'hombre' || id.startsWith('jengibre')) return jengibre(true);
      if (ic === 'linzer' || id === 'linzer') return linzer();
      if (ic === 'chispas' || id === 'chispas') return chispas();
      if (ic === 'caja' || p.arma) return cajita(p.color);
      if (ic === 'saco') return saco(p.color);
      if (ic === 'thumb') return thumb();
      if (ic === 'espiral') return galletaEspiral();
      if (ic === 'oso') return teddy();
      if (ic === 'malvavisco') return abuelita();
      if (id === 'mantequilla' || id.includes('danes')) return danesa();
      if (id.includes('grinch')) return grinch();
      if (id.includes('eggnog')) return snick(true);
      if (id.includes('snickerdoodle')) return snick(false);
      return lisa(p.color);
    };
    if (!modelos[id]) modelos[id] = hacer();
    const m = modelos[id];
    return { ...m, obj: m.obj.clone() };
  }

  const ramas = [];
  arbol.children.forEach((o) => { if (o.isMesh && o.geometry && o.geometry.type === 'ConeGeometry') ramas.push(o); });
  const adornos = [];
  const conLista = productos.length ? productos : [{ id: 'galleta', nombre: 'Galleta', color: '#c62828', precio: 0 }];
  const turnos = [];
  conLista.forEach((p) => { for (let i = 0; i < 2; i++) turnos.push(p); });
  const hiloMat = lisoMat('#c8332d', { roughness: 0.7 });
  const LARGO = 0.085;
  const hiloGeo = new THREE.CylinderGeometry(0.0055, 0.0055, LARGO, 4);
  const lazoGeo = new THREE.TorusGeometry(0.02, 0.005, 3, 8);
  const invisible = new THREE.MeshBasicMaterial({ visible: false });
  turnos.forEach((p, i) => {
    const m = modeloDe(p);
    const k = p.lab ? 0.9 : 1;
    m.obj.scale.setScalar(k);
    const alto = m.alto * k;
    const f = (i + 0.5) / turnos.length;
    const y = 1.0 + 2.45 * (1 - Math.sqrt(1 - f * 0.96));
    const a = i * 2.39996 + 0.6;
    const bajo = y - LARGO - alto;
    let rMax = 0;
    for (let s = 0; s <= 6; s++) rMax = Math.max(rMax, radioEn(bajo + (y - bajo) * s / 6));
    const r = rMax + 0.05 + m.grosor * k * 0.6;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    g.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); // la cara de la galleta mira hacia afuera del árbol
    const hilo = malla(hiloGeo, hiloMat, 0, -LARGO / 2, 0); g.add(hilo);
    const lazo = malla(lazoGeo, hiloMat, 0, -LARGO - 0.012, 0); g.add(lazo);
    const galleta = m.obj; galleta.position.set(0, -LARGO - alto / 2, 0); g.add(galleta);
    const tapa = malla(new THREE.SphereGeometry(Math.max(alto, m.ancho * k) * 0.62, 6, 4), invisible, 0, -LARGO - alto / 2, 0);
    tapa.userData = { tipo: 'galleta', producto: p };
    g.add(tapa);
    arbol.add(g);
    const e = { g, hilo, galleta, tapa, m: { ...m, yReposo: m.yReposo * k }, destino: g.position.clone(), reposo: galleta.position.clone(), inicio: 0.5 + i * 0.13, alto: 2.4 + (i % 3) * 0.5, fase: azar(i + 400) * 6.28, p, i, estado: 'colgada' };
    tapa.userData.adorno = e;
    adornos.push(e);
  });

  // Regalos bajo el árbol
  const regalo = (x, z, w, h, d, papel, liston, giro = 0) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = giro;
    g.add(malla(new THREE.BoxGeometry(w, h, d), papel, 0, h / 2, 0));
    const lm = mat(liston, { metalness: 0.3, roughness: 0.4 });
    g.add(malla(new THREE.BoxGeometry(w + 0.01, h + 0.01, d * 0.16), lm, 0, h / 2, 0));
    g.add(malla(new THREE.BoxGeometry(w * 0.16, h + 0.01, d + 0.01), lm, 0, h / 2, 0));
    [-1, 1].forEach((sgn) => { const m = malla(new THREE.TorusGeometry(0.07, 0.022, 4, 8), lm, sgn * 0.06, h + 0.05, 0); m.rotation.y = sgn * 0.6; g.add(m); });
    escena.add(g);
  };
  const papelTartan = new THREE.MeshStandardMaterial({ map: tartan, roughness: 0.8 });
  regalo(0.95, 1.3, 0.55, 0.38, 0.5, papelTartan, '#d9b25a', 0.3);
  regalo(-1.15, 1.05, 0.46, 0.32, 0.46, mat('#1f5a37'), '#b3261e', -0.4);
  regalo(0.1, 1.85, 0.38, 0.26, 0.38, mat('#efe2c6'), '#b3261e', 0.15);
  regalo(1.6, 0.05, 0.5, 0.5, 0.5, mat('#1b2a4a'), '#d9b25a', 0.7);
  regalo(-1.6, -0.45, 0.6, 0.3, 0.42, mat('#6b1d28'), '#d9b25a', 0.2);

  // ---------- tren
  const R = 2.62;
  const acero = mat('#a3a3ab', { metalness: 0.8, roughness: 0.35 });
  [R - 0.065, R + 0.065].forEach((rr) => { const r = malla(new THREE.TorusGeometry(rr, 0.013, 4, 140), acero, 0, 0.04, 0); r.rotation.x = Math.PI / 2; escena.add(r); });
  const durmientes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.025, 0.26), mat('#5a3a22'), 84);
  const tmp = new THREE.Object3D();
  for (let i = 0; i < 84; i++) { const a = (i / 84) * Math.PI * 2; tmp.position.set(Math.cos(a) * R, 0.015, Math.sin(a) * R); tmp.rotation.set(0, -a, 0); tmp.updateMatrix(); durmientes.setMatrixAt(i, tmp.matrix); }
  escena.add(durmientes);
  const ruedaGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.03, 10);
  const ruedas = [];
  const ponerRuedas = (g, xs, color) => xs.forEach((x) => [-0.105, 0.105].forEach((zz) => {
    const w = malla(ruedaGeo, mat(color, { metalness: 0.3 }), x, 0.06, zz); w.rotation.x = Math.PI / 2; g.add(w); ruedas.push(w);
  }));
  const oro = mat('#d2a646', { metalness: 0.7, roughness: 0.3 });
  const loco = new THREE.Group();
  loco.add(malla(new THREE.BoxGeometry(0.64, 0.06, 0.2), mat('#161616'), 0, 0.1, 0));
  const caldera = malla(new THREE.CylinderGeometry(0.088, 0.088, 0.38, 8), mat('#1d1d1f', { metalness: 0.3, roughness: 0.5 }), 0.07, 0.21, 0); caldera.rotation.z = Math.PI / 2; loco.add(caldera);
  [-0.05, 0.16].forEach((x) => { const b = malla(new THREE.TorusGeometry(0.09, 0.009, 4, 12), oro, x, 0.21, 0); b.rotation.y = Math.PI / 2; loco.add(b); });
  loco.add(malla(new THREE.CylinderGeometry(0.03, 0.045, 0.13, 6), mat('#111'), 0.19, 0.34, 0));
  loco.add(malla(new THREE.IcosahedronGeometry(0.045, 0), oro, 0.04, 0.3, 0));
  loco.add(malla(new THREE.BoxGeometry(0.21, 0.23, 0.22), mat('#b3261e', { roughness: 0.55 }), -0.19, 0.23, 0));
  loco.add(malla(new THREE.BoxGeometry(0.27, 0.03, 0.27), mat('#161616'), -0.19, 0.36, 0));
  const reja = malla(new THREE.ConeGeometry(0.09, 0.12, 4), mat('#b3261e'), 0.33, 0.08, 0); reja.rotation.z = -Math.PI / 2; loco.add(reja);
  loco.add(malla(new THREE.SphereGeometry(0.03, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffe7a0' }), 0.3, 0.27, 0));
  const faro = halo('#ffd88a', 0.55, 0.75); faro.position.set(0.34, 0.27, 0); loco.add(faro);
  ponerRuedas(loco, [-0.19, 0.0, 0.18], '#8b1a1a');
  const vagones = [loco];
  [['#1f5a37', '#b3261e'], ['#efe2c6', '#1f5a37'], ['#6b1d28', '#efe2c6']].forEach(([c, c2]) => {
    const v = new THREE.Group();
    v.add(malla(new THREE.BoxGeometry(0.44, 0.05, 0.2), mat('#161616'), 0, 0.1, 0));
    v.add(malla(new THREE.BoxGeometry(0.42, 0.14, 0.2), mat(c), 0, 0.19, 0));
    v.add(malla(new THREE.BoxGeometry(0.44, 0.025, 0.22), oro, 0, 0.27, 0));
    v.add(malla(new THREE.BoxGeometry(0.16, 0.13, 0.15), mat(c2), 0.02, 0.34, 0));
    v.add(malla(new THREE.BoxGeometry(0.17, 0.135, 0.03), oro, 0.02, 0.34, 0));
    ponerRuedas(v, [-0.13, 0.13], '#222');
    vagones.push(v);
  });
  vagones.forEach((v) => escena.add(v));
  const humo = [];
  for (let i = 0; i < 9; i++) {
    const m = malla(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshStandardMaterial({ color: '#f1ece4', flatShading: true, transparent: true, opacity: 0, depthWrite: false }));
    m.userData = { vida: -1 }; humo.push(m); escena.add(m);
  }
  let siguienteHumo = 0;

  // ---------- gatos
  const gatos = [];
  const col = (c) => new THREE.Color(c);
  function pintor(cfg) {
    const base = col(cfg.pelaje), panza = col(cfg.panza || cfg.pelaje), rayas = cfg.rayas ? col(cfg.rayas) : null;
    const puntos = col(cfg.puntos || cfg.rayas || cfg.pelaje);
    const m1 = col((cfg.manchas || [])[0] || cfg.pelaje), m2 = col((cfg.manchas || [])[1] || cfg.rayas || cfg.pelaje);
    const sombra = (c, k) => c.clone().multiplyScalar(k);
    const m1r = sombra(m1, 0.74), m2r = sombra(m2, 0.55), ptr = sombra(puntos, 0.68), mezcla = base.clone().lerp(puntos, 0.5);
    return (parte, x, y, z, lim) => {
      const raya = Math.sin(x * 26 + z * 5 + y * 9) > 0.42;
      if (cfg.patron === 'calico') {
        if (parte === 'cabeza') {
          if (x > 0.07 && y < 0.02) return panza;
          if (z > 0.015 && y > -0.03) return raya ? m2r : m2;
          if (y > 0.035) return raya ? m1r : m1;
          return base;
        }
        if (y < lim) return panza;
        if (x > 0.2) return panza;
        if (x > -0.04) return raya ? m2r : m2;
        return raya ? m1r : m1;
      }
      if (cfg.patron === 'punto') {
        if (parte === 'cabeza') {
          if (x > 0.055 && y < 0.06) return raya && y > -0.01 ? ptr : puntos;
          if (y > 0.07) return raya ? ptr : mezcla;
          return base;
        }
        if (y < lim) return panza;
        return y > 0.1 && raya ? base.clone().lerp(puntos, 0.25) : base;
      }
      if (parte === 'cabeza') {
        if (x > 0.075 && y < 0.015) return panza;
        if (x > 0.1 && Math.abs(z) < 0.03 && y < 0.08) return panza;
      }
      if (y < lim && x > -0.06) return panza;
      if (rayas && raya && y > 0) return rayas;
      return base;
    };
  }
  function pintarCaras(geo, colorDe, parte, lim) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const p = g.attributes.position, cols = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i += 3) {
      const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
      const c = colorDe(parte, cx, cy, cz, lim);
      for (let k = 0; k < 3; k++) cols.set([c.r, c.g, c.b], (i + k) * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.computeVertexNormals();
    return g;
  }
  function colaAnillada(curva, radio, cfg) {
    const geo = new THREE.TubeGeometry(curva, 18, radio, 5);
    const p = geo.attributes.position, cols = new Float32Array(p.count * 3);
    const a = col(cfg.patron === 'calico' ? (cfg.manchas || [])[1] || cfg.pelaje : cfg.patron === 'punto' ? cfg.puntos || cfg.pelaje : cfg.pelaje);
    const b = cfg.patron === 'bicolor' ? col(cfg.rayas || cfg.pelaje) : col(cfg.rayas || cfg.pelaje).multiplyScalar(cfg.patron === 'punto' ? 0.8 : 0.7);
    for (let i = 0; i < p.count; i++) { const seg = Math.floor(i / 6); const c = Math.floor(seg / 2) % 2 ? b : a; cols.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    return geo;
  }
  const matGato = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 });
  function hacerGato(cfg, pose) {
    const gato = new THREE.Group();
    const pinta = pintor(cfg);
    const piel = mat(cfg.pelaje, { roughness: 0.95 });
    const blanco = mat(cfg.panza || cfg.pelaje, { roughness: 0.95 });
    const oreja = mat(cfg.orejas || cfg.pelaje, { roughness: 0.95 });
    const enrosc = pose === 'camaron' || pose === 'dormida';
    const cuerpoGeo = new THREE.IcosahedronGeometry(0.3, 1);
    const esc = pose === 'jugando' ? [0.92, 1.25, 0.82] : enrosc ? [1.18, 0.5, 1.05] : [1.45, 0.62, 0.84];
    cuerpoGeo.scale(...esc);
    const cuerpo = malla(pintarCaras(cuerpoGeo, pinta, 'cuerpo', pose === 'jugando' ? 0.05 : enrosc ? -0.05 : -0.08), matGato);
    cuerpo.position.y = pose === 'jugando' ? 0.34 : enrosc ? 0.15 : 0.19;
    gato.add(cuerpo);
    const cabeza = new THREE.Group();
    const cabGeo = new THREE.IcosahedronGeometry(0.17, 1); cabGeo.scale(1, 0.9, 1.05);
    cabeza.add(malla(pintarCaras(cabGeo, pinta, 'cabeza', -0.06), matGato));
    [-1, 1].forEach((s) => {
      const o = malla(new THREE.ConeGeometry(0.06, 0.12, 4), oreja, -0.01, 0.15, s * 0.085); o.rotation.x = s * 0.35; cabeza.add(o);
      const dentro = malla(new THREE.ConeGeometry(0.035, 0.08, 4), mat('#e2a0a0'), 0.022, 0.14, s * 0.082); dentro.rotation.x = s * 0.35; cabeza.add(dentro);
    });
    const hocico = malla(new THREE.IcosahedronGeometry(0.07, 0), blanco, 0.13, -0.04, 0); hocico.scale.set(0.75, 0.62, 1.05); cabeza.add(hocico);
    cabeza.add(malla(new THREE.IcosahedronGeometry(0.018, 0), mat('#d98a8a'), 0.18, -0.005, 0));
    if (enrosc) {
      [-1, 1].forEach((s) => { const o = malla(new THREE.BoxGeometry(0.012, 0.01, 0.045), mat('#1a1410'), 0.145, 0.03, s * 0.06); o.rotation.y = s * 0.2; cabeza.add(o); });
    } else {
      [-1, 1].forEach((s) => {
        cabeza.add(malla(new THREE.IcosahedronGeometry(0.024, 0), mat(cfg.ojos || '#c9a43b', { emissive: cfg.ojos || '#c9a43b', emissiveIntensity: 0.3 }), 0.14, 0.035, s * 0.062));
        cabeza.add(malla(new THREE.BoxGeometry(0.008, 0.03, 0.008), mat('#0c0a08'), 0.162, 0.035, s * 0.062));
      });
    }
    if (pose === 'jugando') cabeza.position.set(0.06, 0.74, 0);
    else if (enrosc) { cabeza.position.set(0.26, 0.13, 0.22); cabeza.rotation.set(0.35, -0.55, -0.75); }
    else cabeza.position.set(0.38, 0.33, 0);
    gato.add(cabeza);
    const colaPts = pose === 'jugando'
      ? [[-0.2, 0.1, 0], [-0.38, 0.18, 0.04], [-0.44, 0.42, 0.06], [-0.38, 0.64, 0.06], [-0.26, 0.7, 0.04]] // cola en signo de interrogación, de juego
      : enrosc
        ? [[-0.33, 0.07, -0.08], [-0.3, 0.05, 0.2], [-0.04, 0.05, 0.37], [0.24, 0.06, 0.38]]
        : [[-0.4, 0.09, 0], [-0.46, 0.06, 0.2], [-0.26, 0.05, 0.34], [0.04, 0.05, 0.36]];
    const cola = new THREE.Mesh(colaAnillada(new THREE.CatmullRomCurve3(colaPts.map((v) => new THREE.Vector3(...v))), 0.042, cfg), matGato);
    gato.add(cola);
    let pataJuego = null;
    if (pose === 'jugando') {
      gato.add(malla(new THREE.IcosahedronGeometry(0.05, 0), blanco, 0.16, 0.05, -0.08));
      pataJuego = new THREE.Group(); pataJuego.position.set(0.12, 0.42, 0.09);
      pataJuego.add(malla(new THREE.CylinderGeometry(0.042, 0.047, 0.3, 5), piel, 0, -0.15, 0));
      pataJuego.add(malla(new THREE.IcosahedronGeometry(0.056, 0), blanco, 0, -0.3, 0));
      gato.add(pataJuego);
    } else if (pose === 'echada') {
      [-1, 1].forEach((s) => gato.add(malla(new THREE.IcosahedronGeometry(0.05, 0), blanco, 0.42, 0.05, s * 0.09)));
    } else if (enrosc) {
      // patitas blancas cruzadas sobre la cara, como camarón
      [[0.43, 0.08, 0.16, 0.7], [0.4, 0.1, 0.3, -0.2]].forEach(([x, y, z, giro]) => { const p = malla(new THREE.CapsuleGeometry(0.04, 0.13, 2, 6), blanco, x, y, z); p.rotation.set(Math.PI / 2, 0, giro); gato.add(p); });
    }
    const tapa = malla(new THREE.SphereGeometry(0.55, 6, 4), new THREE.MeshBasicMaterial({ visible: false }), 0, 0.3, 0);
    tapa.userData = { tipo: 'gato', nombre: cfg.nombre, pose };
    gato.add(tapa);
    gato.scale.setScalar(+cfg.escala || 1);
    return { gato, cuerpo, cabeza, cola, pataJuego, tapa, esc };
  }
  const mirar = (obj, x, z) => { obj.rotation.y = Math.atan2(-(z - obj.position.z), x - obj.position.x); };
  const lugares = { echada: [1.4, 3.0], jugando: [-1.2, 3.05], camaron: [-1.05, PARED + 2.45], dormida: [-1.05, PARED + 2.45] };
  const poses = ['echada', 'jugando', 'camaron'];
  const porDefecto = [
    { nombre: 'Sundae', pose: 'echada', escala: 1.2, patron: 'bicolor', pelaje: '#d9822b', panza: '#fbf4ea', rayas: '#b5611c', ojos: '#b9c46a' },
    { nombre: 'Nimue', pose: 'jugando', escala: 0.74, patron: 'punto', pelaje: '#efe6d8', panza: '#f8f2e9', puntos: '#8c7d72', rayas: '#5f544d', ojos: '#86b8e8' },
    { nombre: 'Lana', pose: 'camaron', escala: 1, patron: 'calico', pelaje: '#f7f0e4', panza: '#fbf6ee', manchas: ['#d4843c', '#6b625b'], rayas: '#3a3431', ojos: '#c4b64a' }
  ];
  (gatosCfg.length ? gatosCfg : porDefecto).slice(0, 3).forEach((cfg, i) => {
    const pose = poses.includes(cfg.pose) || cfg.pose === 'dormida' ? cfg.pose : poses[i];
    const g = hacerGato(cfg, pose);
    const [x, z] = lugares[pose];
    g.gato.position.set(x, 0, z);
    if (pose === 'echada') mirar(g.gato, 0, 0.4);
    if (pose === 'jugando') mirar(g.gato, x + 1, z + 0.55);
    const enrosc = pose === 'camaron' || pose === 'dormida';
    if (enrosc) {
      // cobija de terciopelo verde y cojín rojo con copo de fieltro, como en su foto
      const cama = new THREE.Group(); cama.position.set(x, 0, z);
      cama.add(malla(sacudir(new THREE.CylinderGeometry(0.66, 0.72, 0.13, 12, 1), 0.025), mat('#2f6b40', { roughness: 0.7 }), 0, 0.065, 0));
      const pliegue = malla(new THREE.TorusGeometry(0.62, 0.05, 4, 16), mat('#245634', { roughness: 0.8 }), 0, 0.12, 0); pliegue.rotation.x = Math.PI / 2; cama.add(pliegue);
      const cojin = new THREE.Group(); cojin.position.set(-0.08, 0.3, -0.52); cojin.rotation.set(-0.32, 0.18, 0);
      cojin.add(malla(sacudir(new THREE.BoxGeometry(0.8, 0.46, 0.18, 3, 2, 1), 0.02), mat('#7d2230', { roughness: 0.85 }), 0, 0, 0));
      const fieltro = mat('#f1ebe0', { roughness: 1 });
      [0, Math.PI / 3, -Math.PI / 3].forEach((a) => { const r = malla(new THREE.BoxGeometry(0.3, 0.032, 0.012), fieltro, 0, 0, 0.096); r.rotation.z = a; cojin.add(r); });
      [0, 1, 2, 3, 4, 5].forEach((k) => { const a = k * Math.PI / 3; const pt = malla(new THREE.BoxGeometry(0.06, 0.026, 0.012), fieltro, Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.097); pt.rotation.z = a + Math.PI / 2; cojin.add(pt); });
      cama.add(cojin);
      rincon.add(cama);
      g.gato.position.y = 0.12; g.gato.rotation.y = 0.55;
    }
    (enrosc ? rincon : escena).add(g.gato);
    if (pose === 'jugando') {
      // su juguete: una galleta acostada frente a su pata (la Grinch, que resalta en la alfombra roja)
      const p = productos.find((x) => /grinch/.test(x.id || '')) || productos.find((x) => x.icono === 'chispas') || productos[0] || { id: 'galleta', color: '#58a63a' };
      const k = 1 / (+cfg.escala || 1);
      const m = modeloDe(p);
      const casa = new THREE.Group();
      casa.position.copy(g.gato.position); casa.rotation.copy(g.gato.rotation); casa.scale.copy(g.gato.scale);
      escena.add(casa);
      const caida = new THREE.Group();
      m.obj.rotation.x = m.tumbado; caida.add(m.obj);
      caida.scale.setScalar(k * 0.85);
      caida.position.set(0.61, m.yReposo * k * 0.85, 0.06);
      casa.add(caida);
      g.casa = casa; g.casaPos = g.gato.position.clone(); g.rumboCasa = g.gato.rotation.y;
      g.caida = caida; g.caidaX = 0.61; g.caidaR = 0.2 * k; g.caidaD = 0.3; g.modo = 'casa';
    }
    gatos.push({ ...g, pose: enrosc ? 'dormida' : pose, fase: i * 1.7 });
  });

  // ---------- cámara: encuadre, arrastre y balanceo
  let az = 0, azObj = 0, alt = 0.2, ancho = 1, alto = 1, dist = 11, azBase = 0, empuje = 0, vaiven = 0.2;
  const tarjeta = hero ? hero.querySelector('.hero-texto') : null;
  const pista = hero ? hero.querySelector('.pista') : null;
  if (reducido && pista) pista.textContent = 'Toca una galleta del árbol para verla';
  // Lo que siempre debe verse completo: el árbol con su estrella y los tres gatos, con la esfera de Nimue
  const claves = [];
  {
    escena.updateMatrixWorld(true);
    const juntar = (raiz, enRincon) => raiz.traverse((o) => {
      if (!o.isMesh || !o.material || o.material.visible === false || o.geometry === focoGeo || o.geometry === zocaloGeo) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const b = o.geometry.boundingBox;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) claves.push({ p: new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld), enRincon });
    });
    juntar(arbol, false);
    gatos.forEach((g) => {
      juntar(g.gato, g.gato.parent === rincon);
      if (g.caida) { // también hasta donde llega rodando la esfera
        g.caida.position.x = g.caidaX + g.caidaD; g.caida.updateMatrixWorld(true);
        juntar(g.caida, false);
        g.caida.position.x = g.caidaX; g.caida.updateMatrixWorld(true);
      }
    });
  }
  const vT = new THREE.Vector3();
  function zonaLibre() {
    // Parte del lienzo que no tapan la tarjeta del hero ni la pista, de -1 a 1
    const r = cont.getBoundingClientRect();
    const m = Math.max(10, Math.min(r.width, r.height) * 0.03);
    let x0 = r.left + m, x1 = r.right - m, y0 = r.top + m, y1 = r.bottom - m;
    if (tarjeta && tarjeta.offsetWidth) {
      const t = tarjeta.getBoundingClientRect();
      if (t.top > r.top + r.height * 0.55 && t.width > r.width * 0.6) y1 = Math.min(y1, t.top - m * 0.6); // tarjeta debajo de la escena
      else if (t.left < r.left + r.width * 0.5) x0 = Math.max(x0, t.right + m); // tarjeta encima, a la izquierda
    }
    if (pista && pista.offsetWidth) {
      const p = pista.getBoundingClientRect();
      if (p.right > x0 + 20 && p.left < x1 - 20) y0 = Math.max(y0, p.bottom + 6);
    }
    return { x0: ((x0 - r.left) / r.width) * 2 - 1, x1: ((x1 - r.left) / r.width) * 2 - 1, y0: 1 - ((y1 - r.top) / r.height) * 2, y1: 1 - ((y0 - r.top) / r.height) * 2 };
  }
  function colocar(a) {
    camara.position.set(objetivo.x + Math.sin(a) * dist, objetivo.y + 1.15 + alt, objetivo.z + Math.cos(a) * dist);
    camara.lookAt(objetivo);
    camara.updateMatrixWorld();
  }
  function ajustar(zona) {
    // Distancia y altura para que todo lo importante quepa en la zona libre, aun en los extremos del vaivén.
    // La cámara siempre gira alrededor del árbol; para dejar libre el lado de la tarjeta se recorre la imagen
    // (como un lente descentrado) en vez de mover la cámara, así el árbol no tapa a Lana.
    const tanV = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    // en los extremos del vaivén basta con que casi todo quepa: el margen de la zona absorbe el resto
    const angulos = [azBase - vaiven * 0.6, azBase, azBase + vaiven * 0.6];
    objetivo.set(0, 1.9, 0); dist = 11;
    camara.filmOffset = 0; camara.updateProjectionMatrix();
    let corrimiento = 0;
    for (let it = 0; it < 16; it++) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const a of angulos) {
        colocar(a);
        for (const k of claves) {
          vT.copy(k.p); if (k.enRincon) vT.x += rincon.position.x;
          vT.project(camara);
          if (vT.x < x0) x0 = vT.x; if (vT.x > x1) x1 = vT.x; if (vT.y < y0) y0 = vT.y; if (vT.y > y1) y1 = vT.y;
        }
      }
      const escala = Math.max((x1 - x0) / (zona.x1 - zona.x0), (y1 - y0) / (zona.y1 - zona.y0));
      corrimiento = (zona.x0 + zona.x1) / 2 - (x0 + x1) / 2;
      objetivo.y += ((y0 + y1) / 2 - (zona.y0 + zona.y1) / 2) * tanV * dist * 0.8;
      dist = THREE.MathUtils.clamp(dist * (1 + (escala - 1) * 0.8), 6, 40);
    }
    camara.filmOffset = -corrimiento * camara.getFilmWidth() * tanV * camara.aspect;
    camara.updateProjectionMatrix();
  }
  function encuadrar(o = {}) {
    ancho = cont.clientWidth || 1; alto = cont.clientHeight || 1;
    renderer.setSize(ancho, alto, false);
    const asp = ancho / alto;
    camara.aspect = asp;
    camara.fov = asp < 1 ? 40 : 34;
    camara.updateProjectionMatrix();
    const zona = zonaLibre();
    const angosta = asp * (zona.x1 - zona.x0) / (zona.y1 - zona.y0) < 1.05;
    // la chimenea a la derecha del árbol; Lana duerme frente al fuego, donde el árbol no la tapa
    rincon.position.x = o.rincon != null ? o.rincon : angosta ? 3.3 : 4.6;
    ventana.position.x = angosta ? -3.2 : -4.6;
    azBase = o.azBase != null ? o.azBase : angosta ? 0.08 : 0.05;
    vaiven = o.vaiven != null ? o.vaiven : angosta ? 0.09 : 0.14;
    ajustar(zona);
    colocarCamara();
  }
  function colocarCamara() { colocar(azBase + az); }
  new ResizeObserver(() => encuadrar()).observe(cont);
  encuadrar();

  const lienzo = renderer.domElement;
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  const tapasGatos = gatos.map((g) => g.tapa);
  let arrastre = null, ultimoToque = 0, sobre = null;
  function elegir(ev) {
    const r = lienzo.getBoundingClientRect();
    ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camara);
    const tapas = adornos.filter((e) => e.estado === 'colgada' && e.g.visible).map((e) => e.tapa).concat(tapasGatos, ramas);
    const hit = ray.intersectObjects(tapas, false)[0];
    return hit && hit.object.userData.tipo ? hit.object : null;
  }
  const dinero = (n) => '$' + Math.round(n).toLocaleString('es-MX');
  function mostrarTip(obj, ev) {
    if (!tip || !hero) return;
    if (!obj) { tip.hidden = true; return; }
    const d = obj.userData;
    tip.replaceChildren();
    const b = document.createElement('b');
    if (d.tipo === 'galleta') {
      b.textContent = (d.producto.lab ? 'Santa Lab · ' : '') + d.producto.nombre;
      tip.append(b, document.createElement('br'), d.producto.arma ? 'Ármala tú · ' + dinero(d.producto.precio) + ' la de muestra' : d.producto.piezas ? d.producto.piezas + ' piezas · ' + dinero(d.producto.precio) : '');
    } else {
      b.textContent = d.nombre;
      tip.append(b, ' ' + ({ echada: 'cuidando el tren', jugando: 'jugando con una galleta', dormida: 'dormida junto a la chimenea', camaron: 'dormida junto a la chimenea' }[d.pose] || ''));
    }
    tip.hidden = false;
    // se mide ya con su texto para que quede completo dentro de la pantalla
    const rh = hero.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, m = 8;
    tip.style.left = Math.min(Math.max(ev.clientX - rh.left, w / 2 + m), rh.width - w / 2 - m) + 'px';
    tip.style.top = Math.max(ev.clientY - rh.top, h + 14 + m) + 'px';
  }
  lienzo.addEventListener('pointerdown', (ev) => { arrastre = { x: ev.clientX, y: ev.clientY, az: azObj, movio: false }; });
  lienzo.addEventListener('pointermove', (ev) => {
    if (arrastre) {
      const dx = ev.clientX - arrastre.x;
      if (Math.abs(dx) > 6) arrastre.movio = true;
      azObj = THREE.MathUtils.clamp(arrastre.az - dx * 0.006, -0.95, 0.95);
      empuje = 3;
      if (reducido) { az = azObj; colocarCamara(); dibujar(); }
      return;
    }
    if (ev.pointerType !== 'mouse') return;
    const obj = elegir(ev);
    sobre = obj;
    lienzo.classList.toggle('sobre-esfera', !!obj);
    mostrarTip(obj, ev);
  });
  const soltar = (ev) => {
    if (arrastre && !arrastre.movio) {
      const obj = elegir(ev);
      if (obj) {
        mostrarTip(obj, ev);
        if (obj.userData.tipo === 'galleta') {
          if (reducido) { // sin animaciones: la galleta lleva a su tarjeta, como antes
            const id = obj.userData.producto.id;
            setTimeout(() => window.dispatchEvent(new CustomEvent('snl:producto', { detail: { id } })), ev.pointerType === 'mouse' ? 0 : 650);
          } else soltarGalleta(obj.userData.adorno, reloj.elapsedTime);
        }
        ultimoToque = performance.now();
      } else if (tip) tip.hidden = true;
    }
    arrastre = null;
  };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', () => { arrastre = null; });
  lienzo.addEventListener('pointerleave', () => { if (!arrastre && tip && performance.now() - ultimoToque > 1500) tip.hidden = true; lienzo.classList.remove('sobre-esfera'); });

  // ---------- animación
  const reloj = new THREE.Clock();
  let visible = true;
  const rebote = (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; };
  const tmpV = new THREE.Vector3();
  // ---------- galletas que se caen y Nimue que va por ellas
  const GRAV = 9.8, EJE_Y = new THREE.Vector3(0, 1, 0);
  function soltarGalleta(e, t) {
    if (!e || e.estado !== 'colgada') return;
    const gal = e.galleta;
    arbol.updateMatrixWorld(true);
    escena.attach(gal);
    gal.rotation.reorder('YXZ');
    // cae hacia el frente, afuera de las vías del tren, del lado de Nimue
    let az = Math.atan2(e.destino.z, e.destino.x);
    if (az < 0) az = -az;
    az = THREE.MathUtils.clamp(az + (azar(e.i * 3 + t) - 0.5) * 0.3, 1.3, 2.4);
    const rr = 3.16 + azar(e.i * 7 + t) * 0.18;
    const T = 0.55 + 0.1 * gal.position.y;
    e.cae = { t0: t, T, p0: gal.position.clone(), p1: new THREE.Vector3(Math.cos(az) * rr, e.m.yReposo, Math.sin(az) * rr), x0: gal.rotation.x, y0: gal.rotation.y, z0: gal.rotation.z, vueltas: 1 + Math.round(azar(e.i + t) * 2) };
    e.estado = 'cae';
  }
  function moverGalleta(e, t, dt) {
    const gal = e.galleta;
    if (e.estado === 'cae') {
      const c = e.cae, u = Math.min(1, (t - c.t0) / c.T), tau = u * c.T;
      const vy = (c.p1.y - c.p0.y + 0.5 * GRAV * c.T * c.T) / c.T;
      gal.position.set(c.p0.x + (c.p1.x - c.p0.x) * u, c.p0.y + vy * tau - 0.5 * GRAV * tau * tau, c.p0.z + (c.p1.z - c.p0.z) * u);
      const v = u * u * (3 - 2 * u);
      gal.rotation.set(c.x0 + (e.m.tumbado - c.x0) * v, c.y0 + 0.8 * v, c.z0 + (e.m.tumbado ? c.vueltas * Math.PI * 2 * v : 0));
      if (u >= 1) { e.estado = 'rebota'; e.t0 = t; }
    } else if (e.estado === 'rebota') {
      const u = (t - e.t0) / 0.32;
      gal.position.y = e.m.yReposo + Math.max(0, Math.sin(Math.min(1, u) * Math.PI)) * 0.07;
      if (u >= 1) { gal.position.y = e.m.yReposo; e.estado = 'suelo'; }
    } else if (e.estado === 'empujada' || e.estado === 'vuela') {
      gal.position.addScaledVector(e.vel, dt);
      gal.rotation.y += e.giro * dt;
      if (e.estado === 'vuela') {
        e.vel.y -= GRAV * dt;
        if (gal.position.y < e.m.yReposo) { gal.position.y = e.m.yReposo; e.vel.y = Math.abs(e.vel.y) * 0.32; e.vel.x *= 0.85; e.vel.z *= 0.85; }
        gal.rotation.x = e.m.tumbado + Math.sin(t * 13) * 0.35;
        if (t - e.t0 > 1.7) { gal.visible = false; e.estado = 'fuera'; e.t0 = t; }
      } else {
        e.vel.multiplyScalar(Math.exp(-6 * dt));
        if (e.vel.lengthSq() < 0.0004) e.estado = 'apartada';
      }
    } else if (e.estado === 'fuera' && t - e.t0 > 0.9) {
      // de regreso al árbol: vuelve a caer en su lugar desde arriba
      e.g.add(gal);
      gal.rotation.order = 'XYZ'; gal.rotation.set(0, 0, 0); gal.position.copy(e.reposo); gal.visible = true;
      e.inicio = t; e.estado = 'colgada';
    }
  }
  const SALTO = 0.34, PASO = 0.62;
  const voltear = (g, x, z) => { g.gato.rotation.y = Math.atan2(-(z - g.gato.position.z), x - g.gato.position.x); };
  function irA(g, destino, t, modo) {
    const de = g.gato.position.clone(); de.y = 0;
    const dist = Math.hypot(destino.x - de.x, destino.z - de.z);
    const saltos = Math.max(1, Math.ceil(dist / PASO));
    g.ruta = { de, a: destino.clone(), t0: t, dur: saltos * SALTO, saltos };
    g.modo = modo;
    if (dist > 0.01) voltear(g, destino.x, destino.z);
  }
  function siguienteGalleta(g) {
    let mejor = null, dmin = Infinity;
    adornos.forEach((e) => { if (e.estado === 'suelo') { const d = e.galleta.position.distanceToSquared(g.gato.position); if (d < dmin) { dmin = d; mejor = e; } } });
    return mejor;
  }
  function irPorGalleta(g, e, t) {
    // la va a sacar hacia afuera del árbol, hacia la cámara; Nimue se pone detrás
    const c = e.galleta.position;
    e.salida = new THREE.Vector3(c.x, 0, c.z).normalize().applyAxisAngle(EJE_Y, (azar(e.i * 5 + t) - 0.5) * 0.6);
    e.estado = 'apartada'; e.golpes = 0;
    g.objetivo = e;
    irA(g, new THREE.Vector3(c.x - e.salida.x * 0.42, 0, c.z - e.salida.z * 0.42), t, 'va');
  }
  const GOLPES = [[0.12, 0.28], [0.58, 0.28], [1.02, 0.3]];
  function jugarNimue(g, t) {
    if (g.modo === 'casa') {
      const e = siguienteGalleta(g);
      if (e) irPorGalleta(g, e, t);
      else {
        // en su lugar: manotea su galleta, que se desliza y regresa
        const ciclo = (t + g.fase) % 2.5;
        const golpe = ciclo < 0.42 ? Math.sin((ciclo / 0.42) * Math.PI) : 0;
        const u = THREE.MathUtils.clamp((ciclo - 0.17) / 2.25, 0, 1);
        const lejos = 6.75 * u * (1 - u) * (1 - u);
        g.pataJuego.rotation.z = 0.1 + golpe * 1.12;
        g.pataJuego.rotation.x = -golpe * 0.18;
        if (g.caida) { g.caida.position.x = g.caidaX + g.caidaD * lejos; g.caida.rotation.y = lejos * 1.6; }
        g.cuerpo.rotation.z = -golpe * 0.07;
        g.cabeza.rotation.z = -0.3 + lejos * 0.1 + golpe * 0.05;
        g.cola.rotation.x = Math.sin(t * 3 + g.fase) * 0.12;
        return;
      }
    }
    if (g.modo === 'va' || g.modo === 'vuelve') {
      const r = g.ruta, u = Math.min(1, (t - r.t0) / r.dur);
      const f = u >= 1 ? 0 : (u * r.saltos) % 1, alto = Math.sin(Math.PI * f);
      g.gato.position.set(r.de.x + (r.a.x - r.de.x) * u, alto * 0.2, r.de.z + (r.a.z - r.de.z) * u);
      g.gato.rotation.z = (f < 0.5 ? 0.2 : -0.14) * alto;
      g.cuerpo.rotation.z = 0;
      g.pataJuego.rotation.z = 0.1 + alto * 0.6; g.pataJuego.rotation.x = 0;
      g.cola.rotation.x = Math.sin(t * 7) * 0.18;
      g.cabeza.rotation.z = -0.3 + alto * 0.15;
      if (u >= 1) {
        g.gato.position.y = 0; g.gato.rotation.z = 0;
        if (g.modo === 'va') { g.modo = 'juega'; g.t0 = t; }
        else { g.modo = 'casa'; g.gato.rotation.y = g.rumboCasa; }
      }
      return;
    }
    if (g.modo === 'juega') {
      const e = g.objetivo, tau = t - g.t0;
      if (e.estado !== 'vuela' && e.estado !== 'fuera') voltear(g, e.galleta.position.x, e.galleta.position.z);
      let golpe = 0;
      GOLPES.forEach(([t0, d], k) => {
        const v = (tau - t0) / d;
        if (v > 0 && v < 1) golpe = Math.max(golpe, Math.sin(v * Math.PI) * (k === 2 ? 1.25 : 1));
        if (v >= 0.5 && e.golpes === k) {
          e.golpes = k + 1;
          if (k < 2) { // manotazos chiquitos: la galleta se mueve un poco de lado y gira
            const lado = new THREE.Vector3(-e.salida.z, 0, e.salida.x).multiplyScalar(k ? -0.5 : 0.5);
            e.vel = e.salida.clone().multiplyScalar(0.18).add(lado); e.giro = k ? -6 : 6; e.estado = 'empujada';
          } else { // el bueno: la saca de la pantalla
            e.vel = e.salida.clone().multiplyScalar(6.4); e.vel.y = 1.9; e.giro = 11; e.estado = 'vuela'; e.t0 = t;
          }
        }
      });
      g.pataJuego.rotation.z = 0.1 + golpe * 1.12;
      g.pataJuego.rotation.x = -golpe * 0.18;
      g.cuerpo.rotation.z = -golpe * 0.07;
      g.cabeza.rotation.z = -0.3 + golpe * 0.05;
      g.cola.rotation.x = Math.sin(t * 4) * 0.16;
      if (tau > 1.7) {
        const otra = siguienteGalleta(g);
        if (otra) irPorGalleta(g, otra, t);
        else { g.objetivo = null; irA(g, g.casaPos, t, 'vuelve'); }
      }
    }
  }
  function actualizar(t, dt) {
    adornos.forEach((e) => {
      const k = reducido ? 1 : THREE.MathUtils.clamp((t - e.inicio) / 0.9, 0, 1);
      e.g.visible = k > 0;
      e.g.position.set(e.destino.x, e.destino.y + (1 - rebote(k)) * e.alto, e.destino.z);
      if (!reducido) e.g.rotation.z = Math.sin(t * 1.3 + e.fase) * 0.05;
      const s = e.tapa === sobre && e.estado === 'colgada' ? 1.18 : 1;
      e.g.scale.lerp(tmpV.set(s, s, s), 0.2);
      if (e.estado !== 'colgada') moverGalleta(e, t, dt);
    });
    const th0 = t * 0.3;
    vagones.forEach((v, i) => {
      const th = th0 - i * (0.66 / R);
      v.position.set(Math.cos(th) * R, 0.035, Math.sin(th) * R);
      v.rotation.y = -th - Math.PI / 2;
    });
    if (reducido) return;
    focos.forEach((f) => { f.h.material.opacity = 0.32 + 0.28 * (0.5 + 0.5 * Math.sin(t * f.vel + f.fase)); });
    const col = ledGeo.attributes.color;
    ledBase.forEach((l, i) => { const b = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * l.vel + l.fase)); col.setXYZ(i, l.c.r * b, l.c.g * b, l.c.b * b); });
    col.needsUpdate = true;
    llamas.forEach((l, i) => { l.scale.y = 0.8 + 0.3 * Math.sin(t * (7 + i) + i) * Math.sin(t * 3.1 + i * 2); l.rotation.y = t * (0.6 + i * 0.2); });
    fuego.intensity = 20 + 5 * Math.sin(t * 9.1) * Math.sin(t * 4.3 + 1);
    haloFuego.material.opacity = 0.42 + 0.1 * Math.sin(t * 7.3);
    estrella.rotation.y = t * 0.5;
    const np = nieveGeo.attributes.position;
    copos.forEach((c, i) => { c.y -= c.v * dt; if (c.y < 2.12) c.y = 4.38; np.setXY(i, THREE.MathUtils.clamp(c.x + Math.sin(t * 0.8 + c.f) * 0.04, -0.82, 0.82), c.y); });
    np.needsUpdate = true;
    ruedas.forEach((w) => { w.rotation.y += dt * 5.5; });
    if (t >= siguienteHumo) {
      siguienteHumo = t + 0.32;
      const m = humo.find((h) => h.userData.vida < 0);
      if (m) { loco.localToWorld(m.position.set(0.19, 0.42, 0)); m.userData.vida = 0; m.userData.nace = t; m.userData.y0 = m.position.y; m.scale.setScalar(0.6); }
    }
    humo.forEach((m) => {
      if (m.userData.vida < 0) return;
      m.userData.vida = t - m.userData.nace;
      const v = m.userData.vida / 1.6;
      if (v >= 1) { m.userData.vida = -1; m.material.opacity = 0; return; }
      m.position.y = m.userData.y0 + m.userData.vida * 0.42; m.scale.setScalar(0.6 + v * 1.6); m.material.opacity = 0.55 * (1 - v);
    });
    gatos.forEach((g) => {
      const resp = 1 + Math.sin(t * (g.pose === 'dormida' ? 1.4 : 2.1) + g.fase) * 0.025;
      g.cuerpo.scale.set(1, resp, 1);
      if (g.pose === 'echada') {
        const loc = vagones[0].position;
        const local = g.gato.worldToLocal(tmpV.copy(loc));
        g.cabeza.rotation.y = THREE.MathUtils.lerp(g.cabeza.rotation.y, THREE.MathUtils.clamp(Math.atan2(-local.z, local.x), -0.9, 0.9), 0.05);
        g.cola.rotation.y = Math.sin(t * 1.6) * 0.06;
      }
      if (g.pose === 'jugando' && g.pataJuego) jugarNimue(g, t);
    });
    if (!arrastre) {
      empuje = Math.max(0, empuje - dt);
      if (empuje <= 0) azObj = THREE.MathUtils.lerp(azObj, Math.sin(t * 0.11) * vaiven, 0.01);
    }
    az = THREE.MathUtils.lerp(az, azObj, 0.08);
    colocarCamara();
  }
  function dibujar() { renderer.render(escena, camara); }
  function ciclo() {
    if (!visible) return;
    const dt = Math.min(reloj.getDelta(), 0.05);
    actualizar(reloj.elapsedTime, dt);
    dibujar();
    requestAnimationFrame(ciclo);
  }
  if (reducido) {
    actualizar(10, 0); dibujar();
    new ResizeObserver(() => dibujar()).observe(cont);
    lienzo.addEventListener('pointermove', () => dibujar());
  } else {
    new IntersectionObserver((ents) => {
      const ahora = ents[0].isIntersecting && !document.hidden;
      if (ahora && !visible) { visible = true; reloj.getDelta(); requestAnimationFrame(ciclo); }
      visible = ahora;
    }).observe(cont);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !visible) { visible = true; reloj.getDelta(); requestAnimationFrame(ciclo); }
      else if (document.hidden) visible = false;
    });
    requestAnimationFrame(ciclo);
  }
  window.SNL_ESCENA = { escena, camara, renderer, dibujar, actualizar, encuadrar, fijarAz: (a) => { az = azObj = a; colocarCamara(); }, adornos, gatos, soltar: (i) => soltarGalleta(adornos[i], reloj.elapsedTime) };
}
