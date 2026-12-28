// Utilidades y constantes compartidas por todos los escenarios 3D.
//
// Las texturas procedimentales se generan bajo demanda dentro de `build(w)`
// para no gastar memoria ni GPU hasta que el escenario se active.
import * as THREE from '../../vendor/three.module.js';

export const PLANET_R = 12.0;
export const TABLE_TOP_Y = -0.22;
const ANISO = 4;

export function lienzo(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function finish(canvas, aniso = true) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  if (aniso) t.anisotropy = ANISO;
  return t;
}

/** Cielo: un degradado vertical de tres paradas, con estrellas si hace falta. */
export function make_sky_tex(topCol, midCol, botCol, addStars) {
  const c = lienzo(512, 512);
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, topCol);
  gr.addColorStop(0.55, midCol);
  gr.addColorStop(1, botCol);
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  if (addStars) {
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(255,255,255,${0.35 + Math.random() * 0.65})`;
      g.beginPath();
      g.arc(Math.random() * 512, Math.random() * 420, 0.8 + Math.random() * 1.6, 0, Math.PI * 2);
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
