// Escenario: Terraza al Atardecer.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function terrace_wood_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
  g.fillStyle = '#6c4223';
  g.fillRect(0, 0, 1024, 1024);
  const slats = 10;
  const sh = 1024 / slats;
  for (let i = 0; i < slats; i++) {
    g.fillStyle = i % 2 === 0 ? '#9c663d' : '#8f5b35';
    g.fillRect(0, i * sh + 5, 1024, sh - 10);
    g.fillStyle = 'rgba(255,224,178,0.14)';
    g.fillRect(0, i * sh + 6, 1024, 6);
    g.fillStyle = 'rgba(40,20,8,0.55)';
    g.fillRect(0, (i + 1) * sh - 5, 1024, 5);
  }
  g.strokeStyle = 'rgba(60,32,14,0.48)';
  g.lineWidth = 22;
  g.beginPath();
  g.arc(512, 512, 478, 0, Math.PI * 2);
  g.stroke();
  return finish(c, true);
}

export default {
  id: 'terraza',
  cat: 'interior',
  badge: 'Terraza',
  name: 'Terraza al Atardecer',
  subtitle: 'Luces cálidas y teca',
  thumb: 'linear-gradient(180deg,#7c2d12 0%,#fb923c 44%,#fde68a 49%,#78350f 100%)',
  icon: '🌇',
  build(w) {
    const G = w.group;
    w.sky('#7c2d12', '#fb923c', '#fde68a', false);
    w.fog(0xea9a62, 28, 72);
    w.hemi.color.setHex(0xffedd5);
    w.hemi.groundColor.setHex(0x78350f);
    w.hemi.intensity = 1.02;
    w.sun.color.setHex(0xffc978);
    w.sun.intensity = 1.0;
    w.accent.color.setHex(0xf97316);
    w.accent.intensity = 0.85;

    const deckTable = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.45, 0.4, 48),
      [
        new THREE.MeshStandardMaterial({ color: 0x5c3418, roughness: 0.78 }),
        new THREE.MeshStandardMaterial({ map: terrace_wood_tex(), roughness: 0.65 }),
        new THREE.MeshStandardMaterial({ color: 0x3b210e, roughness: 0.85 }),
      ],
    );
    deckTable.position.set(0, TABLE_TOP_Y - 0.2, 0);
    G.add(deckTable);

    const stoneFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 50),
      new THREE.MeshStandardMaterial({ color: 0x8c7b6b, roughness: 0.9 }),
    );
    stoneFloor.rotation.x = -Math.PI / 2;
    stoneFloor.position.y = TABLE_TOP_Y - 4.2;
    G.add(stoneFloor);

    const railMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.65, roughness: 0.4 });
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(34, 0.22, 0.22), railMat);
    topBar.position.set(0, TABLE_TOP_Y + 0.85, -9.2);
    G.add(topBar);
    for (let x = -14; x <= 14; x += 2) {
      const picket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.2, 0.14), railMat);
      picket.position.set(x, TABLE_TOP_Y - 1.65, -9.2);
      G.add(picket);
    }

    const postMat = new THREE.MeshStandardMaterial({ color: 0x5c3418, roughness: 0.82 });
    for (const px of [-9.5, 9.5]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 10.5, 10), postMat);
      post.position.set(px, TABLE_TOP_Y + 1.1, -8.5);
      G.add(post);
    }
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const x = -9.5 + u * 19.0;
      const sag = Math.sin(u * Math.PI) * 1.15;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xfff3b0 }),
      );
      bulb.position.set(x, 6.2 - sag, -8.5);
      G.add(bulb);
    }

    for (const tx of [-7.8, 7.8]) {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.62, 1.4, 14),
        new THREE.MeshStandardMaterial({ color: 0xc26d4f, roughness: 0.85 }),
      );
      pot.position.set(tx, TABLE_TOP_Y - 0.1, -7.8);
      G.add(pot);
      const bush = new THREE.Mesh(
        new THREE.SphereGeometry(1.35, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0x2f7d3a, roughness: 0.78, flatShading: true }),
      );
      bush.position.set(tx, TABLE_TOP_Y + 1.45, -7.8);
      G.add(bush);
    }

    w.particles('firefly', 0xffe082, 75, 24, 12, -9, 0.16);
  },
};
