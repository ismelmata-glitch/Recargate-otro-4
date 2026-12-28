// Escenario: Sala Acogedora (mesa de roble y sofás).
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, finish } from './_shared.js';

function oak_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  g.fillStyle = '#c48f5a';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 140; i++) {
    g.strokeStyle = i % 3 === 0 ? 'rgba(92,54,24,0.22)' : 'rgba(235,195,140,0.18)';
    g.lineWidth = 2 + Math.random() * 5;
    const y = Math.random() * 1024;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(340, y + (Math.random() - 0.5) * 32, 680, y + (Math.random() - 0.5) * 32, 1024, y);
    g.stroke();
  }
  g.strokeStyle = 'rgba(72,40,18,0.45)';
  g.lineWidth = 24;
  g.beginPath();
  g.arc(512, 512, 476, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(255,236,200,0.28)';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(512, 512, 438, 0, Math.PI * 2);
  g.stroke();
  return finish(c, true);
}

export default {
  id: 'sala',
  cat: 'interior',
  badge: 'Mesa',
  name: 'Sala Acogedora',
  subtitle: 'Mesa de roble y sofás',
  thumb: 'linear-gradient(180deg,#fef3c7 0%,#d6a26f 48%,#9a5b32 52%,#5c3a21 100%)',
  icon: '🛋️',
  build(w) {
    const G = w.group;
    w.sky('#fef3c7', '#d6b48c', '#8b5e3c', false);
    w.fog(0xc9a37a, 24, 60);
    w.hemi.color.setHex(0xfff4e0);
    w.hemi.groundColor.setHex(0x7c5332);
    w.hemi.intensity = 1.05;
    w.sun.color.setHex(0xffe7ba);
    w.sun.intensity = 0.95;
    w.accent.color.setHex(0xffd28a);
    w.accent.intensity = 0.85;

    const tTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.6, 6.45, 0.44, 36),
      [
        new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.72 }),
        new THREE.MeshStandardMaterial({ map: oak_tex(), roughness: 0.52 }),
        new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.8 }),
      ],
    );
    tTop.position.set(0, TABLE_TOP_Y - 0.22, 0);
    G.add(tTop);

    const legMat = new THREE.MeshStandardMaterial({ color: 0x4e311c, roughness: 0.78 });
    const legGeo = new THREE.CylinderGeometry(0.28, 0.22, 4.2, 8);
    for (const p of [[-3.8, -3.2], [3.8, -3.2], [-3.8, 3.2], [3.8, 3.2]]) {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(p[0], TABLE_TOP_Y - 2.32, p[1]);
      G.add(leg);
    }
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 46),
      new THREE.MeshStandardMaterial({ color: 0x7a5132, roughness: 0.85 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = TABLE_TOP_Y - 4.4;
    G.add(floor);

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(38, 16, 0.6),
      new THREE.MeshStandardMaterial({ color: 0xede0d1, roughness: 0.9 }),
    );
    backWall.position.set(0, 3.2, -9.8);
    G.add(backWall);

    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x4f7769, roughness: 0.85 });
    const backSofa = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.2, 2.1), sofaMat);
    backSofa.position.set(0, TABLE_TOP_Y - 1.3, -7.2);
    G.add(backSofa);

    const artFrame = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 2.6, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21 }),
    );
    artFrame.position.set(-2.8, 4.4, -9.45);
    G.add(artFrame);
    const artInner = new THREE.Mesh(
      new THREE.PlaneGeometry(3.9, 2.1),
      new THREE.MeshBasicMaterial({ color: 0xe6a15c }),
    );
    artInner.position.set(-2.8, 4.4, -9.32);
    G.add(artInner);

    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 3.6, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc }),
    );
    winFrame.position.set(3.8, 4.2, -9.45);
    G.add(winFrame);
    const winGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 3.0),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd }),
    );
    winGlass.position.set(3.8, 4.2, -9.32);
    G.add(winGlass);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.48, 1.1, 10),
      new THREE.MeshStandardMaterial({ color: 0xc26d4f }),
    );
    pot.position.set(6.8, TABLE_TOP_Y - 3.85, -7.4);
    G.add(pot);
    const leafy = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x3b8c4e }),
    );
    leafy.position.set(6.8, TABLE_TOP_Y - 2.35, -7.4);
    G.add(leafy);
    w.particles('dust', 0xffe8b5, 70, 22, 10, -8, 0.12);
  },
};
