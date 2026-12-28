// Escenario: Invernadero Botánico.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, add_rivets, finish } from './_shared.js';

function invernadero_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  const bg = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#115e59');
  bg.addColorStop(1, '#0a211b');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(255,255,255,0.12)';
  g.lineWidth = 2;
  for (let r = 64; r < 490; r += 34) {
    g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke();
  }
  g.strokeStyle = 'rgba(134,239,172,0.32)'; g.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.beginPath();
    g.ellipse(512 + Math.cos(a) * 335, 512 + Math.sin(a) * 335, 22, 8, a, 0, Math.PI * 2);
    g.stroke();
  }
  g.strokeStyle = '#86efac';
  g.lineWidth = 12;
  g.beginPath(); g.arc(512, 512, 466, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#fde047';
  g.lineWidth = 4;
  g.setLineDash([12, 12]);
  g.beginPath(); g.arc(512, 512, 392, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#34d399';
  g.lineWidth = 3;
  g.beginPath(); g.arc(512, 512, 240, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'invernadero',
  cat: 'interior',
  badge: 'Jardín',
  name: 'Invernadero Botánico',
  subtitle: 'Hierro forjado, jade y rocío solar',
  thumb: 'linear-gradient(180deg,#091914 0%,#0f766e 52%,#fde047 100%)',
  icon: '🌿',
  build(w) {
    const G = w.group;
    w.sky('#134e4a', '#15332a', '#091914', false);
    w.fog(0x133028, 18, 48);
    w.hemi.color.setHex(0xbbf7d0);
    w.hemi.groundColor.setHex(0x14532d);
    w.hemi.intensity = 1.02;
    w.sun.color.setHex(0xfef9c3);
    w.sun.intensity = 0.96;
    w.accent.color.setHex(0x86efac);
    w.accent.intensity = 1.15;

    const mesaTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.42, 36),
      [
        new THREE.MeshStandardMaterial({ color: 0x14532d, metalness: 0.4, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: invernadero_tex(), roughness: 0.52, metalness: 0.25 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.21, 0);
    G.add(mesaTop);
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.09, 8, 36),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.78, roughness: 0.28 }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.14, 4.26, 1.5, 18),
      new THREE.MeshStandardMaterial({ color: 0x1e3a2f, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.17, 0);
    G.add(pedestal);
    const rvMat = new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.85, roughness: 0.22 });
    add_rivets(G, 12, 6.58, TABLE_TOP_Y - 0.05, 0.04, rvMat);

    const ribMat = new THREE.MeshStandardMaterial({ color: 0x1e3a2f, metalness: 0.65, roughness: 0.38 });
    const ribGeo = new THREE.TorusGeometry(1, 0.045, 8, 28, Math.PI);
    const rib1 = new THREE.Mesh(ribGeo, ribMat);
    rib1.position.set(0, TABLE_TOP_Y - 1.5, -10.4);
    rib1.scale.set(9.0, 9.0, 0.9);
    G.add(rib1);
    const rib2 = new THREE.Mesh(ribGeo, ribMat);
    rib2.position.set(0, TABLE_TOP_Y - 1.5, -12.6);
    rib2.scale.set(7.6, 7.6, 0.85);
    G.add(rib2);

    const potMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, metalness: 0.08, roughness: 0.82 });
    const potGeo = new THREE.CylinderGeometry(1, 1, 1, 12);
    const fernGeo = new THREE.ConeGeometry(1, 1, 12);
    for (const [sx, leafCol] of [[-1, 0x15803d], [1, 0x16a34a]]) {
      const pot = new THREE.Mesh(potGeo, potMat);
      pot.position.set(sx * 8.1, TABLE_TOP_Y + 0.1, -8.2);
      pot.scale.set(0.95, 1.6, 0.95);
      G.add(pot);
      const fern = new THREE.Mesh(fernGeo, new THREE.MeshStandardMaterial({ color: leafCol, metalness: 0.08, roughness: 0.72 }));
      fern.position.set(sx * 8.1, TABLE_TOP_Y + 2.4, -8.2);
      fern.scale.set(1.8, 3.4, 1.8);
      G.add(fern);
    }

    const lantern = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    lantern.position.set(0, TABLE_TOP_Y + 4.9, -10.4);
    lantern.scale.set(0.52, 0.52, 0.52);
    G.add(lantern);

    w.particles('firefly', 0xa7f3d0, 95, 28, 13, -9, 0.16);
  },
};
