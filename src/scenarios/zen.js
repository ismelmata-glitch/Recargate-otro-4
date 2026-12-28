// Escenario: Jardín Zen.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, finish } from './_shared.js';

function zen_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  g.fillStyle = '#e7d5a8';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 160; i++) {
    g.strokeStyle = i % 2 === 0 ? 'rgba(161,98,7,0.16)' : 'rgba(255,250,235,0.22)';
    g.lineWidth = 3;
    const y = i * 6.4;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(1024, y);
    g.stroke();
  }
  g.strokeStyle = 'rgba(133,77,14,0.38)';
  g.lineWidth = 14;
  g.beginPath();
  g.arc(512, 512, 456, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(244,114,182,0.42)';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(512, 512, 340, 0, Math.PI * 2);
  g.stroke();
  return finish(c, true);
}

export default {
  id: 'zen',
  cat: 'interior',
  badge: 'Mesa',
  name: 'Jardín Zen',
  subtitle: 'Bambú, arena y cerezos',
  thumb: 'linear-gradient(180deg,#fce7f3 0%,#d6d3d1 42%,#eab308 46%,#a16207 100%)',
  icon: '🌸',
  build(w) {
    const G = w.group;
    w.sky('#fce7f3', '#e7e5e4', '#d6d3d1', false);
    w.fog(0xe7e5e4, 24, 60);
    w.hemi.color.setHex(0xffffff);
    w.hemi.groundColor.setHex(0xd6d3d1);
    w.hemi.intensity = 1.05;
    w.sun.color.setHex(0xfff1f2);
    w.sun.intensity = 0.88;
    w.accent.color.setHex(0xf9a8d4);
    w.accent.intensity = 0.6;

    const zenTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.5, 6.4, 0.36, 36),
      [
        new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.65 }),
        new THREE.MeshStandardMaterial({ map: zen_tex(), roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: 0x713f12 }),
      ],
    );
    zenTop.position.set(0, TABLE_TOP_Y - 0.18, 0);
    G.add(zenTop);
    const zenBack = new THREE.Mesh(
      new THREE.BoxGeometry(36, 15, 0.6),
      new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.9 }),
    );
    zenBack.position.set(0, 3.0, -9.8);
    G.add(zenBack);
    const caneGeo = new THREE.CylinderGeometry(0.16, 0.18, 7.4, 8);
    const caneMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.7 });
    for (const bx of [-7.4, 7.4]) {
      const cane = new THREE.Mesh(caneGeo, caneMat);
      cane.position.set(bx, TABLE_TOP_Y + 2.1, -6.2);
      G.add(cane);
    }
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.3, 3.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }),
    );
    trunk.position.set(-5.4, TABLE_TOP_Y - 0.1, -8.2);
    G.add(trunk);
    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(1.7, 12, 9),
      new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.8, flatShading: true }),
    );
    bloom.position.set(-5.4, TABLE_TOP_Y + 2.3, -8.2);
    G.add(bloom);
    w.particles('snow', 0xf472b6, 95, 24, 12, -9, 0.16);
  },
};
