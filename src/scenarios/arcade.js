// Escenario: Club Retro Arcade.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, finish } from './_shared.js';

function arcade_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  g.fillStyle = '#09090b';
  g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(6,182,212,0.35)';
  g.lineWidth = 3;
  for (let p = 0; p < 1024; p += 64) {
    g.beginPath();
    g.moveTo(p, 0);
    g.lineTo(p, 1024);
    g.stroke();
    g.beginPath();
    g.moveTo(0, p);
    g.lineTo(1024, p);
    g.stroke();
  }
  g.strokeStyle = '#ec4899';
  g.lineWidth = 12;
  g.beginPath();
  g.arc(512, 512, 466, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#22d3ee';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(512, 512, 370, 0, Math.PI * 2);
  g.stroke();
  return finish(c, true);
}

export default {
  id: 'arcade',
  cat: 'interior',
  badge: 'Mesa',
  name: 'Club Retro Arcade',
  subtitle: 'Rejilla neón ochentera',
  thumb: 'linear-gradient(180deg,#09090b 0%,#3b0764 46%,#06b6d4 52%,#ec4899 100%)',
  icon: '🕹️',
  build(w) {
    const G = w.group;
    w.sky('#2e1065', '#09090b', '#020617', true);
    w.fog(null);
    w.hemi.color.setHex(0x22d3ee);
    w.hemi.groundColor.setHex(0xec4899);
    w.hemi.intensity = 0.92;
    w.sun.color.setHex(0xe0f2fe);
    w.sun.intensity = 0.85;
    w.accent.color.setHex(0xec4899);
    w.accent.intensity = 1.35;

    const arcTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.42, 8),
      [
        new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.6, roughness: 0.3 }),
        new THREE.MeshStandardMaterial({ map: arcade_tex(), roughness: 0.38, metalness: 0.35 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    arcTop.position.set(0, TABLE_TOP_Y - 0.21, 0);
    G.add(arcTop);
    const arcRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.09, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xec4899 }),
    );
    arcRim.rotation.x = Math.PI / 2;
    arcRim.position.set(0, TABLE_TOP_Y - 0.14, 0);
    G.add(arcRim);
    const cabGeo = new THREE.BoxGeometry(2.6, 6.2, 1.8);
    const cabMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.4, roughness: 0.5 });
    const screenGeo = new THREE.PlaneGeometry(1.9, 1.5);
    for (const mx of [-8.2, 8.2]) {
      const cab = new THREE.Mesh(cabGeo, cabMat);
      cab.position.set(mx, TABLE_TOP_Y + 1.6, -8.4);
      G.add(cab);
      const screen = new THREE.Mesh(
        screenGeo,
        new THREE.MeshBasicMaterial({ color: mx < 0 ? 0x22d3ee : 0xec4899 }),
      );
      screen.position.set(mx, TABLE_TOP_Y + 3.1, -7.48);
      G.add(screen);
    }
    w.particles('star', 0x22d3ee, 110, 30, 14, -12, 0.17);
  },
};
