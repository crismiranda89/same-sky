// Space Mobile: the portrait gold globe at the end of the story (#space-mobile v0.9).
// Earth (NASA Blue Marble, as Atlas), gold countries where the family has pictures (borders: Natural Earth, from Atlas),
// a gold pin per place. Drag to turn, pinch to zoom, tap a country or its label for its places, then a place for its
// pictures. Opens close on Europe, where the story ends, then pulls back.
import * as THREE from './vendor/three.module.min.js';

const D2R = Math.PI / 180;
const vec = (lat, lon, r = 1) => {           // matches THREE.SphereGeometry's equirectangular UVs
  const th = (90 - lat) * D2R, ph = (lon + 180) * D2R;
  return new THREE.Vector3(-Math.cos(ph) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(ph) * Math.sin(th) * r);
};
const latLon = v => { const n = v.clone().normalize(); const th = Math.acos(n.y), ph = Math.atan2(n.z, -n.x);
  let lon = ph / D2R - 180; if (lon < -180) lon += 360; return [90 - th / D2R, lon]; };
function inRing(lat, lon, ring) {
  let ins = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}

// start: the story's last camera, so the globe opens on exactly the last frame (see intro()).
//   {lat, lon, dist, vfov, cx, srcAspect, rectH}: rectH = the frame's height on screen, cx = its crop centre (0-1).
export async function mountGlobe(host, { places, onCountry, lang, start, texture = 'globe/earth_day.jpg', dark = false, compact = false }) {
  const borders = (await (await fetch('globe/borders.json')).json()).countries;
  const byCC = {}; places.forEach(p => (byCC[p.cc] ||= []).push(p));
  const gold = Object.keys(byCC).filter(cc => borders[cc]);

  const W = () => host.clientWidth, H = () => host.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(W(), H());
  host.prepend(renderer.domElement); renderer.domElement.className = 'gl';
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, W() / H(), 0.05, 100);

  // stars
  const sg = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 1400; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(40 + Math.random() * 20); sp.push(v.x, v.y, v.z); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.8 })));

  // Earth
  const loadTexture = texture => new THREE.TextureLoader().loadAsync(texture);
  // Have both surfaces ready before the movie releases its final frame.
  const [tex, frozen] = await Promise.all([loadTexture(texture),
    compact ? loadTexture('globe/earth_iceage_deep.jpg').catch(()=>null) : null]);
  if(frozen) { frozen.colorSpace=THREE.SRGBColorSpace; frozen.anisotropy=8; }
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  if(frozen) renderer.initTexture?.(frozen);
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.MeshLambertMaterial({ map: tex }));
  scene.add(earth);
  let winter, ice=frozen, selected;
  function world(path) {
    selected=path;
    earth.material.color.setScalar(path==='noelec' ? .32 : path==='nofire' ? .55 : 1);
    earth.material.map = path==='neanderthal' && ice ? ice : tex;
    if(path==='neanderthal' && !ice && !winter) {
      winter=loadTexture('globe/earth_iceage_deep.jpg').then(t=>{
        if(!alive) return t.dispose();
        ice=t; t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
        if(selected==='neanderthal') earth.material.map=t;
      }).catch(()=>{winter=null;});
    }
  }
  scene.add(new THREE.AmbientLight(0xffffff, dark ? 0.25 : 1.15));
  if (dark) earth.material.color.setScalar(0.45);
  const sun = new THREE.DirectionalLight(0xfff2dd, 1.6); camera.add(sun); sun.position.set(-1.5, 1.2, 1); scene.add(camera);
  // atmosphere
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 48), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 n; void main(){ float k = pow(0.72 - dot(n, vec3(0,0,1.0)), 3.0); gl_FragColor = vec4(0.35,0.6,1.0,1.0) * k; }' }));
  scene.add(atmo);

  // gold countries: an equirectangular overlay (fill + bright edge)
  const cvs = document.createElement('canvas'); cvs.width = compact ? 2048 : 4096; cvs.height = cvs.width/2; const g = cvs.getContext('2d');
  const px = ([lon, lat]) => [(lon + 180) / 360 * cvs.width, (90 - lat) / 180 * cvs.height];
  for (const cc of gold) for (const ring of borders[cc].rings) {
    g.beginPath(); ring.forEach((pt, i) => { const [x, y] = px(pt); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
    g.fillStyle = 'rgba(255,196,70,0.42)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,226,140,1)'; g.stroke();
  }
  const otex = new THREE.CanvasTexture(cvs); otex.colorSpace = THREE.SRGBColorSpace; otex.anisotropy = 8;
  const overlay = new THREE.Mesh(new THREE.SphereGeometry(1.0025, 128, 96),
    new THREE.MeshBasicMaterial({ map: otex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(overlay);

  // pins
  const pinMat = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0 });
  for (const p of places) if (p.lat != null && p.lon != null) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), pinMat); m.position.copy(vec(p.lat, p.lon, 1.004)); scene.add(m);
  }

  // labels: one gold pill per country, at the middle of its places (or of its border)
  const centre = cc => { const ps = byCC[cc].filter(p => p.lat != null);
    if (ps.length) return [ps.reduce((a, p) => a + p.lat, 0) / ps.length, ps.reduce((a, p) => a + p.lon, 0) / ps.length];
    const r = borders[cc].rings.reduce((a, b) => (b.length > a.length ? b : a)); return [r.reduce((a, q) => a + q[1], 0) / r.length, r.reduce((a, q) => a + q[0], 0) / r.length]; };
  const name = cc => { try { return new Intl.DisplayNames([lang()], { type: 'region' }).of(cc.toUpperCase()); } catch (e) { return cc.toUpperCase(); } };
  const labels = gold.map(cc => {
    const el = document.createElement('button'); el.className = 'gpill';
    el.innerHTML = `<b></b><span>${byCC[cc].length}</span>`; el.onclick = e => { e.stopPropagation(); flyTo(...centre(cc), 2.2, 850, compact ? 1 : undefined); onCountry(cc, byCC[cc]); };
    host.appendChild(el); return { cc, el, at: vec(...centre(cc), 1.01) };
  });
  const relabel = () => labels.forEach(l => l.el.querySelector('b').textContent = name(l.cc));
  relabel();

  // camera orbit: lat / lon / distance, with inertia and a scripted fly-in
  const HOME = compact ? [27,-48,3.05] : [26,-48,4.9];
  let crop=null, sheet=0, head=0, entrance=null, motion=true, settle=null;
  const st = start || { lat: 48, lon: 10, dist: 1.95, vfov: 28.41, cx: 0.5, srcAspect: 16 / 9, rectH: 0 };
  const O = { lat: st.lat, lon: st.lon, dist: st.dist, vlat: 0, vlon: 0, fly: null, blend: start ? 0 : 1 };
  const glow = { v: 0, to: 0 }, ui = { on: false };
  function flyTo(lat, lon, dist, ms = 1400, blend) { settle=null; O.fly = { a: { lat: O.lat, lon: O.lon, dist: O.dist, blend: O.blend }, b: { lat, lon, dist, blend: blend ?? O.blend }, t0: performance.now(), ms:motion?ms:1 }; O.vlat = O.vlon = 0; }
  let dLon; const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function place() {
    if (entrance && performance.now() >= entrance.time) {
      ui.on=true; glow.to=1;
      flyTo(...HOME,entrance.ms,1);
      entrance=null;
    }
    if (O.fly) {
      const k = Math.min(1, (performance.now() - O.fly.t0) / O.fly.ms), e = ease(k), a = O.fly.a, b = O.fly.b;
      dLon = ((b.lon - a.lon) % 360 + 540) % 360 - 180;
      O.lat = a.lat + (b.lat - a.lat) * e; O.lon = a.lon + dLon * e; O.dist = a.dist + (b.dist - a.dist) * e; O.blend = a.blend + (b.blend - a.blend) * e;
      if (k >= 1) O.fly = null;
    } else { O.lat += O.vlat; O.lon += O.vlon; O.vlat *= 0.92; O.vlon *= 0.92; }
    if(settle) {
      // Rotation takes over immediately. Finish fitting the lens above the drawer.
      const u=Math.min(1,(performance.now()-settle.time)/750);
      O.blend=settle.from+(1-settle.from)*ease(u);
      if(u===1) settle=null;
    }
    O.lat = Math.max(-75, Math.min(75, O.lat));
    camera.position.copy(vec(O.lat, O.lon, O.dist)); camera.lookAt(0, 0, 0);
    // blend 0 = the story's own lens and crop (the last frame, exactly); 1 = this globe's normal full-screen view
    const w = W(), h = H(), e = O.blend, rh = st.rectH || h, fw0 = rh * st.srcAspect;
    if (compact) {
      // Express both lenses as equivalent focal lengths in screen pixels. Changing
      // the drawer changes the optical centre without reallocating the canvas.
      const fit=Math.max(1,Math.min(w,h-head-sheet));
      const focal=fit*.426*Math.sqrt(HOME[2]**2-1);
      const f0=crop ? crop.height/(2*Math.tan(st.vfov*D2R/2)) : focal;
      const drift=1-e;
      const shiftX=crop ? (w/2-crop.cx)*drift : 0;
      const shiftY=(crop ? (h/2-crop.cy)*drift : 0) + e*(sheet-head)/2;
      camera.fov=2*Math.atan(h/(2*(f0*drift+focal*e)))/D2R;
      camera.setViewOffset(w,h,shiftX,shiftY,w,h);
      camera.updateProjectionMatrix();
      return;
    }
    const Fw = fw0 + (w - fw0) * e, Fh = rh + (h - rh) * e;
    const x = (st.cx * fw0 - w / 2) * (1 - e), y = ((rh - h) / 2) * (1 - e);
    camera.fov = st.vfov + (50 - st.vfov) * e; camera.aspect = Fw / Fh;
    if (e < 0.999) camera.setViewOffset(Fw, Fh, x, y, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  // input: drag turns, pinch zooms, a tap picks a country
  const pts = new Map(); let pinch0 = 0, dist0 = 0, moved = 0;
  const el = renderer.domElement;
  function takeControl() {
    entrance=null; O.fly=null; O.vlat=O.vlon=0;
    // Keep the current projection when the viewer interrupts the pullback.
    if(compact) {
      ui.on=true; glow.to=1;
      if(O.blend<1 && !settle) settle={from:O.blend,time:performance.now()};
    }
  }
  el.addEventListener('pointerdown', e => { if (!ui.on) return; takeControl(); el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; O.fly = null;
    if (pts.size === 2) { moved=8; const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); dist0 = O.dist; } });
  el.addEventListener('pointermove', e => {
    if (!ui.on || !pts.has(e.pointerId)) return; const [x0, y0] = pts.get(e.pointerId); const dx = e.clientX - x0, dy = e.clientY - y0;
    pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); O.dist = Math.max(1.35, Math.min(5, dist0 * pinch0 / d)); return; }
    const s = (O.dist - 1) * 0.0026; O.vlon = -dx * s * 60 / Math.PI; O.vlat = dy * s * 60 / Math.PI; O.lon += O.vlon; O.lat += O.vlat;
  });
  const up = e => {
    if(!pts.delete(e.pointerId)) return;
    if (moved < 8 && pts.size === 0) {                           // a tap: which gold country is under the finger?
      const r = el.getBoundingClientRect(), ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
      const hit = ray.intersectObject(earth)[0];
      if (hit) { const [lat, lon] = latLon(hit.point);
        const cc = Object.keys(byCC).find(c => borders[c] && borders[c].rings.some(rg => inRing(lat, lon, rg)));
        if (cc) { flyTo(...centre(cc), 2.2, 850, compact ? 1 : undefined); onCountry(cc, byCC[cc]); } }
    }
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', e => pts.delete(e.pointerId));
  el.addEventListener('wheel', e => { takeControl(); O.dist = Math.max(1.35, Math.min(5, O.dist * (1 + e.deltaY * 0.001))); }, { passive: true });

  const tmp = new THREE.Vector3(); let alive = true, t0 = performance.now();
  function frame() {
    if (!alive) return;
    const w = W(), h = H(); if (renderer.domElement.width !== Math.floor(w * renderer.getPixelRatio()) || renderer.domElement.height !== Math.floor(h * renderer.getPixelRatio())) renderer.setSize(w, h);
    place(); camera.updateMatrixWorld();
    glow.v += (glow.to - glow.v) * 0.06;                            // the gold lights up, then breathes
    overlay.material.opacity = glow.v * (0.78 + 0.22 * Math.sin((performance.now() - t0) / 600)); pinMat.opacity = glow.v;
    const spots = labels.map(l => {                                // labels follow their country, hidden on the far side
      tmp.copy(l.at); const facing = tmp.clone().normalize().dot(camera.position.clone().normalize()) > (compact ? 1/O.dist : .25);
      tmp.project(camera); return { l, facing, x: (tmp.x + 1) / 2 * w, y: (1 - tmp.y) / 2 * h };
    }).sort((a, b) => a.y - b.y);
    spots.forEach((s, i) => {                                       // two labels too close: push the lower one down
      for (let j = 0; j < i; j++) { const o = spots[j];
        if (o.facing && s.facing && Math.abs(o.x - s.x) < 110 && Math.abs(o.y - s.y) < 38) s.y = o.y + 38; }
      if(compact && s.facing) {
        const half=s.l.el.offsetWidth/2+3;
        s.x=Math.max(half,Math.min(w-half,s.x));
        s.y=Math.max(head+19,Math.min(h-sheet-19,s.y));
      }
      s.l.el.style.transform = `translate(-50%,-50%) translate(${s.x}px,${s.y}px)`;
      const show = s.facing && ui.on && (!compact || (!entrance && (O.blend>.56 || !O.fly))); s.l.el.tabIndex=show?0:-1; s.l.el.style.opacity = show ? 1 : 0; s.l.el.style.pointerEvents = show ? 'auto' : 'none';
    });
    renderer.render(scene, camera); if (!paused) requestAnimationFrame(frame);
  }
  let paused = true;
  place(); renderer.render(scene, camera);                          // shaders and textures ready before it is shown

  const wait = ms => new Promise(r => setTimeout(r, ms));
  // the end of the story: the caller fades this in over the last frame (same view), then the gold lights up and we pull back
  async function intro() {
    ui.on = false; glow.v = glow.to = 0; O.fly = null; Object.assign(O, { lat: st.lat, lon: st.lon, dist: st.dist, blend: 0 });
    if (paused) { paused = false; frame(); }
    await wait(900); glow.to = 1;
    await wait(700); flyTo(...HOME, 3000, 1);
    await wait(2400); ui.on = true;
  }
  // Called on the displayed frame, after warmup and before the first visible paint.
  function handoff(view, animated=true) {
    motion=animated;
    entrance=null;
    if(view && animated) {
      crop=view;
      Object.assign(st,view);
      Object.assign(O,{lat:view.lat,lon:view.lon,dist:view.dist,blend:0,fly:null,vlat:0,vlon:0});
      entrance={time:performance.now()+430,ms:1900};
      glow.v=glow.to=0;
    } else {
      Object.assign(O,{lat:HOME[0],lon:HOME[1],dist:HOME[2],blend:1,fly:null,vlat:0,vlon:0});
      glow.v=glow.to=1;
    }
    ui.on=true;
    if(paused) {paused=false; frame();}
  }
  function insets(top,bottom) { head=top; sheet=bottom; }
  return { world, handoff, insets, focusCountry: cc => { if (byCC[cc] && borders[cc]) { entrance=null; glow.to=1; flyTo(...centre(cc),2.2,motion?850:1,1); } }, flyTo, relabel, intro, home: () => { entrance=null; ui.on = true; glow.to = 1; flyTo(...HOME, motion?1100:1, 1); }, resume() { if (paused) { paused = false; frame(); } }, pause() { paused = true; }, destroy() { alive = false; tex.dispose(); ice?.dispose(); otex.dispose();
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();}); renderer.dispose(); host.querySelectorAll('.gpill, canvas.gl').forEach(n => n.remove()); } };
}
