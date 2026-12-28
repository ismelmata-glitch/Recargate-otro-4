// Escenario: Nave Espacial.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, finish } from './_shared.js';

function scifi_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  g.fillStyle = '#0f172a';
  g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(34,211,238,0.14)';
  g.lineWidth = 2;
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
  g.strokeStyle = '#22d3ee';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(512, 512, 466, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(245,158,11,0.75)';
  g.lineWidth = 6;
  g.setLineDash([42, 24]);
  g.beginPath();
  g.arc(512, 512, 360, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  g.strokeStyle = 'rgba(34,211,238,0.45)';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(512, 512, 200, 0, Math.PI * 2);
  g.stroke();
  return finish(c, true);
}

export default {
  id: 'nave',
  cat: 'interior',
  badge: 'Nave',
  name: 'Nave Espacial',
  subtitle: 'Puente holográfico',
  thumb: 'linear-gradient(180deg,#020617 0%,#1e293b 46%,#06b6d4 52%,#0f172a 100%)',
  icon: '🚀',
  build(w) {
    const G = w.group;
    w.sky('#1e1b4b', '#090d16', '#020617', true);
    w.fog(null);
    w.hemi.color.setHex(0xa5f3fc);
    w.hemi.groundColor.setHex(0x0f172a);
    w.hemi.intensity = 0.95;
    w.sun.color.setHex(0xe0f2fe);
    w.sun.intensity = 0.85;
    w.accent.color.setHex(0x22d3ee);
    w.accent.intensity = 1.25;

    const deckTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.5, 6.1, 0.44, 6),
      [
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 }),
        new THREE.MeshStandardMaterial({ map: scifi_tex(), roughness: 0.32, metalness: 0.45 }),
        new THREE.MeshStandardMaterial({ color: 0x0f172a }),
      ],
    );
    deckTop.position.set(0, TABLE_TOP_Y - 0.22, 0);
    G.add(deckTop);
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 3.1, 3.8, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.25 }),
    );
    ped.position.set(0, TABLE_TOP_Y - 2.32, 0);
    G.add(ped);
    const ledRing = new THREE.Mesh(
      new THREE.TorusGeometry(6.52, 0.08, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    ledRing.rotation.x = Math.PI / 2;
    ledRing.position.set(0, TABLE_TOP_Y - 0.14, 0);
    G.add(ledRing);

    const ribMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.32 });
    const ribGeo = new THREE.BoxGeometry(0.8, 12, 1.2);
    for (const rx of [-8.5, 8.5]) {
      const rib = new THREE.Mesh(ribGeo, ribMat);
      rib.position.set(rx, 2.2, -7.8);
      rib.rotation.z = rx < 0 ? -0.22 : 0.22;
      G.add(rib);
    }
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, roughness: 0.6 }),
    );
    moon.position.set(4.5, 4.2, -16.5);
    G.add(moon);
    w.animated.push(moon);
    w.particles('star', 0x67e8f9, 120, 32, 16, -14, 0.18);
  },
};
