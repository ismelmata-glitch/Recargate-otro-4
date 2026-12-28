// Escenario: Biblioteca Antigua.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function library_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(512, 512, 40, 512, 512, 520);
  gr.addColorStop(0, '#145a46');
  gr.addColorStop(0.75, '#0b3d2e');
  gr.addColorStop(1, '#05261c');
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 3500; i++) {
    g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.05)';
    g.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 3);
  }
  g.strokeStyle = 'rgba(217,173,78,0.72)';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(512, 512, 456, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 4;
  g.beginPath();
  g.arc(512, 512, 434, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(254,240,138,0.28)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(512, 512, 240, 0, Math.PI * 2);
  g.stroke();
  return finish(c, true);
}

function bookshelf_tex() {
  const c = lienzo(512, 512);
  const g = c.getContext('2d');
  g.fillStyle = '#331c0e';
  g.fillRect(0, 0, 512, 512);
  const cols = ['#7f1d1d', '#1e3a5f', '#14532d', '#78350f', '#581c87', '#9a3412', '#1f2937', '#854d0e'];
  for (let s = 0; s < 4; s++) {
    const baseY = 120 + s * 124;
    let x = 14;
    while (x < 492) {
      const w = 18 + Math.floor(Math.random() * 20);
      const h = 68 + Math.floor(Math.random() * 34);
      g.fillStyle = cols[Math.floor(Math.random() * cols.length)];
      g.fillRect(x, baseY - h, w, h);
      g.fillStyle = 'rgba(245,208,118,0.65)';
      g.fillRect(x + 2, baseY - h + 14, w - 4, 4);
      g.fillRect(x + 2, baseY - 18, w - 4, 3);
      x += w + 3;
    }
    g.fillStyle = '#5c3418';
    g.fillRect(0, baseY, 512, 16);
    g.fillStyle = 'rgba(255,220,170,0.14)';
    g.fillRect(0, baseY, 512, 3);
  }
  return finish(c, true);
}

export default {
  id: 'biblioteca',
  cat: 'interior',
  badge: 'Sala',
  name: 'Biblioteca Antigua',
  subtitle: 'Cuero verde y estanterías',
  thumb: 'linear-gradient(180deg,#451a03 0%,#713f12 42%,#065f46 48%,#022c22 100%)',
  icon: '📚',
  build(w) {
    const G = w.group;
    w.sky('#3b1f0d', '#1c1108', '#0c0805', false);
    w.fog(0x1f130b, 24, 58);
    w.hemi.color.setHex(0xffdfa8);
    w.hemi.groundColor.setHex(0x2d1a0e);
    w.hemi.intensity = 0.88;
    w.sun.color.setHex(0xffd282);
    w.sun.intensity = 0.98;
    w.accent.color.setHex(0x22c55e);
    w.accent.intensity = 0.65;

    const deskTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.45, 0.42, 48),
      [
        new THREE.MeshStandardMaterial({ color: 0x45220f, roughness: 0.6 }),
        new THREE.MeshStandardMaterial({ map: library_tex(), roughness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: 0x2a1409, roughness: 0.8 }),
      ],
    );
    deskTop.position.set(0, TABLE_TOP_Y - 0.21, 0);
    G.add(deskTop);
    const deskRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.56, 0.14, 12, 56),
      new THREE.MeshStandardMaterial({ color: 0x5c3418, roughness: 0.45 }),
    );
    deskRim.rotation.x = Math.PI / 2;
    deskRim.position.set(0, TABLE_TOP_Y - 0.14, 0);
    G.add(deskRim);

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(42, 16, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x2b170b, roughness: 0.9 }),
    );
    wall.position.set(0, 3.2, -10.2);
    G.add(wall);
    const shelfTex = bookshelf_tex();
    for (const sx of [-7.8, -2.6, 2.6, 7.8]) {
      const shelf = new THREE.Mesh(
        new THREE.PlaneGeometry(4.8, 9.2),
        new THREE.MeshStandardMaterial({ map: shelfTex, roughness: 0.85 }),
      );
      shelf.position.set(sx, 3.2, -9.85);
      G.add(shelf);
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 9.6, 0.4),
        new THREE.MeshStandardMaterial({ color: 0x4a2a14, roughness: 0.7 }),
      );
      trim.position.set(sx - 2.45, 3.2, -9.75);
      G.add(trim);
    }

    const bLamp = new THREE.Group();
    const bBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.52, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: 0xc29346, metalness: 0.8, roughness: 0.24 }),
    );
    bBase.position.y = 0.07;
    bLamp.add(bBase);
    const bStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 1.35, 10),
      new THREE.MeshStandardMaterial({ color: 0xc29346, metalness: 0.8, roughness: 0.24 }),
    );
    bStem.position.y = 0.75;
    bLamp.add(bStem);
    const bShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.9, 12, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x14532d, emissiveIntensity: 0.75, roughness: 0.25 }),
    );
    bShade.rotation.z = Math.PI / 2;
    bShade.rotation.x = -Math.PI / 2;
    bShade.position.set(0, 1.48, 0.15);
    bLamp.add(bShade);
    bLamp.position.set(4.55, TABLE_TOP_Y, -3.7);
    G.add(bLamp);

    const bk1 = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.26, 0.95),
      new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.75 }),
    );
    bk1.position.set(-4.5, TABLE_TOP_Y + 0.13, -3.6);
    bk1.rotation.y = 0.3;
    G.add(bk1);
    const bk2 = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.22, 0.82),
      new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.75 }),
    );
    bk2.position.set(-4.5, TABLE_TOP_Y + 0.37, -3.6);
    bk2.rotation.y = -0.22;
    G.add(bk2);

    w.particles('dust', 0xfde68a, 60, 22, 10, -8, 0.12);
  },
};
