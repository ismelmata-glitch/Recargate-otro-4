// Escenario: Taberna Medieval.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, finish } from './_shared.js';

function tavern_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  g.fillStyle = '#5c3418';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 180; i++) {
    g.strokeStyle = i % 2 === 0 ? 'rgba(30,14,4,0.34)' : 'rgba(180,120,65,0.18)';
    g.lineWidth = 2 + Math.random() * 5;
    const y = Math.random() * 1024;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(1024, y + (Math.random() - 0.5) * 18);
    g.stroke();
  }
  g.strokeStyle = 'rgba(28,14,6,0.55)';
  g.lineWidth = 10;
  for (let p = 200; p < 1024; p += 200) {
    g.beginPath();
    g.moveTo(0, p);
    g.lineTo(1024, p);
    g.stroke();
  }
  g.strokeStyle = 'rgba(120,90,60,0.45)';
  g.lineWidth = 22;
  g.beginPath();
  g.arc(512, 512, 470, 0, Math.PI * 2);
  g.stroke();
  return finish(c, true);
}

export default {
  id: 'taberna',
  cat: 'interior',
  badge: 'Mesa',
  name: 'Taberna Medieval',
  subtitle: 'Roble, velas y jarras',
  thumb: 'linear-gradient(180deg,#292524 0%,#57534e 36%,#78350f 44%,#451a03 100%)',
  icon: '🍺',
  build(w) {
    const G = w.group;
    w.sky('#451a03', '#292524', '#0c0a09', false);
    w.fog(0x1c1917, 22, 56);
    w.hemi.color.setHex(0xfdba74);
    w.hemi.groundColor.setHex(0x292524);
    w.hemi.intensity = 0.85;
    w.sun.color.setHex(0xffd27d);
    w.sun.intensity = 0.95;
    w.accent.color.setHex(0xf59e0b);
    w.accent.intensity = 1.3;

    const tavTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.45, 0.44, 36),
      [
        new THREE.MeshStandardMaterial({ color: 0x3b1d0c, roughness: 0.82 }),
        new THREE.MeshStandardMaterial({ map: tavern_tex(), roughness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: 0x261206 }),
      ],
    );
    tavTop.position.set(0, TABLE_TOP_Y - 0.22, 0);
    G.add(tavTop);
    const tavWall = new THREE.Mesh(
      new THREE.BoxGeometry(36, 15, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.95 }),
    );
    tavWall.position.set(0, 3.0, -9.8);
    G.add(tavWall);
    const candleGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.62, 10);
    const candleMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7 });
    const flameGeo = new THREE.ConeGeometry(0.1, 0.26, 6);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    for (const p of [[-4.4, -3.5], [4.4, -3.5]]) {
      const candle = new THREE.Mesh(candleGeo, candleMat);
      candle.position.set(p[0], TABLE_TOP_Y + 0.31, p[1]);
      G.add(candle);
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(p[0], TABLE_TOP_Y + 0.72, p[1]);
      G.add(flame);
    }
    w.particles('ember', 0xf59e0b, 60, 22, 10, -8, 0.14);
  },
};
