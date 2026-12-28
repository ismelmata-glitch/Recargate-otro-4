// Escenario: Mesa de Café.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, finish } from './_shared.js';

function cafe_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  g.fillStyle = '#7a4a24';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 120; i++) {
    g.strokeStyle = i % 2 === 0 ? 'rgba(42,20,6,0.28)' : 'rgba(210,160,105,0.14)';
    g.lineWidth = 2 + Math.random() * 4;
    const y = Math.random() * 1024;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(1024, y + (Math.random() - 0.5) * 14);
    g.stroke();
  }
  g.fillStyle = 'rgba(235,218,188,0.85)';
  g.fillRect(0, 390, 1024, 244);
  g.strokeStyle = 'rgba(130,85,45,0.45)';
  g.lineWidth = 4;
  g.strokeRect(0, 404, 1024, 216);
  g.fillStyle = 'rgba(92,52,24,0.65)';
  g.beginPath();
  g.arc(210, 210, 58, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(820, 220, 54, 0, Math.PI * 2);
  g.fill();
  return finish(c, true);
}

export default {
  id: 'mesa',
  cat: 'interior',
  badge: 'Mesa',
  name: 'Mesa de Café',
  subtitle: 'Café rústico y madera',
  thumb: 'linear-gradient(180deg,#451a03 0%,#78350f 40%,#065f46 42%,#047857 100%)',
  icon: '☕',
  build(w) {
    const G = w.group;
    w.sky('#5c2d16', '#2e160c', '#120804', false);
    w.fog(0x28130a, 22, 56);
    w.hemi.color.setHex(0xffe0b2);
    w.hemi.groundColor.setHex(0x3a2415);
    w.hemi.intensity = 0.88;
    w.sun.color.setHex(0xffd27d);
    w.sun.intensity = 1.05;
    w.accent.color.setHex(0xffa726);
    w.accent.intensity = 1.0;

    const cafeTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.55, 0.38, 36),
      [
        new THREE.MeshStandardMaterial({ color: 0x45220f }),
        new THREE.MeshStandardMaterial({ map: cafe_tex(), roughness: 0.65 }),
        new THREE.MeshStandardMaterial({ color: 0x2e1609 }),
      ],
    );
    cafeTop.position.set(0, TABLE_TOP_Y - 0.19, 0);
    G.add(cafeTop);

    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.28, 0.56, 12),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }),
    );
    mug.position.set(-4.3, TABLE_TOP_Y + 0.28, -3.6);
    G.add(mug);

    const cafeBack = new THREE.Mesh(
      new THREE.BoxGeometry(36, 15, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x5c3424, roughness: 0.9 }),
    );
    cafeBack.position.set(0, 3.0, -9.8);
    G.add(cafeBack);
    const chalkFrame = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 3.2, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x3b1e10 }),
    );
    chalkFrame.position.set(0, 4.4, -9.45);
    G.add(chalkFrame);
    const chalk = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 2.6),
      new THREE.MeshBasicMaterial({ color: 0x1e293b }),
    );
    chalk.position.set(0, 4.4, -9.32);
    G.add(chalk);
    w.particles('firefly', 0xffd54f, 55, 22, 10, -10, 0.18);
  },
};
