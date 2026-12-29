// Utilidades y constantes compartidas por todos los escenarios 3D.
//
// Las texturas procedimentales se generan bajo demanda dentro de `build(w)`
// para no gastar memoria ni GPU hasta que el escenario se active.
import * as THREE from '../../vendor/three.module.js';

export const PLANET_R = 12.0;
export const TABLE_TOP_Y = -0.22;
const ANISO = 2;

const _dummy = new THREE.Object3D();
const RIVET_GEO = new THREE.SphereGeometry(1, 8, 6);
RIVET_GEO.userData.compartida = true;

export function lienzo(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** Lienzo escalado: conserva el espacio de coordenadas logico (p.ej. 1024x1024)
 *  mientras sube una textura mucho mas ligera a la GPU (p.ej. 512x512). */
export function scaled_canvas(logicalW, logicalH, scale = 0.5) {
  const c = lienzo(Math.max(1, Math.round(logicalW * scale)), Math.max(1, Math.round(logicalH * scale)));
  const g = c.getContext('2d');
  g.scale(scale, scale);
  return { canvas: c, ctx: g };
}

/** Crea un anillo de remaches en una sola llamada de dibujo con InstancedMesh. */
export function add_rivets(parent, count, radius, y, rivetRadius, mat, startAngle = 0) {
  const mesh = new THREE.InstancedMesh(RIVET_GEO, mat, count);
  for (let i = 0; i < count; i++) {
    const a = startAngle + (i / count) * Math.PI * 2;
    _dummy.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.setScalar(rivetRadius);
    _dummy.updateMatrix();
    mesh.setMatrixAt(i, _dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  parent.add(mesh);
  return mesh;
}

export function finish(canvas, aniso = true) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  if (aniso) t.anisotropy = ANISO;
  return t;
}

/** Cielo: un degradado vertical de tres paradas, con estrellas si hace falta. */
export function make_sky_tex(topCol, midCol, botCol, addStars) {
  const W = 512;
  const H = 288;
  const c = lienzo(W, H);
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, topCol);
  gr.addColorStop(0.55, midCol);
  gr.addColorStop(1, botCol);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  if (addStars) {
    for (let i = 0; i < 110; i++) {
      g.fillStyle = `rgba(255,255,255,${0.35 + Math.random() * 0.65})`;
      g.beginPath();
      g.arc(Math.random() * W, Math.random() * (H * 0.82), 0.7 + Math.random() * 1.1, 0, Math.PI * 2);
      g.fill();
    }
  }
  return finish(c, false);
}

/** Suelo del planeta: degradado radial, manchas alternas y vetas opcionales. */
export function make_planet_tex(stops, spotLight, spotDark, veinsColor) {
  const c = lienzo(512, 512);
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(256, 256, 12, 256, 256, 260);
  for (const [at, col] of stops) gr.addColorStop(at, col);
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  for (let s = 0; s < 220; s++) {
    g.fillStyle = s % 2 === 0 ? spotLight : spotDark;
    g.beginPath();
    g.arc(Math.random() * 512, Math.random() * 512, 8 + Math.random() * 24, 0, Math.PI * 2);
    g.fill();
  }
  if (veinsColor) {
    g.strokeStyle = veinsColor;
    g.lineWidth = 3;
    for (let v = 0; v < 22; v++) {
      g.beginPath();
      let x = Math.random() * 512;
      let y = Math.random() * 512;
      g.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        x += (Math.random() - 0.5) * 90;
        y += (Math.random() - 0.5) * 90;
        g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  return finish(c, true);
}
