// Escenario: Palacio de Escarcha.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, add_rivets, finish } from './_shared.js';

function cristal_hielo_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  const bg = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#0369a1');
  bg.addColorStop(1, '#061b2e');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(255,255,255,0.12)';
  g.lineWidth = 2;
  const s = 44;
  for (let y = 0; y < 1080; y += s * 1.5) {
    for (let x = 0; x < 1080; x += s * 1.732) {
      const ox = (Math.round(y / (s * 1.5)) % 2) * s * 0.866;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + Math.PI / 6;
        const px = x + ox + Math.cos(a) * s * 0.55;
        const py = y + Math.sin(a) * s * 0.55;
        if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.stroke();
    }
  }
  g.strokeStyle = 'rgba(224,242,254,0.38)'; g.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.beginPath(); g.moveTo(512, 512); g.lineTo(512 + Math.cos(a) * 310, 512 + Math.sin(a) * 310); g.stroke();
  }
  g.strokeStyle = '#e0f2fe';
  g.lineWidth = 12;
  g.beginPath(); g.arc(512, 512, 466, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#6ee7b7';
  g.lineWidth = 4;
  g.setLineDash([12, 12]);
  g.beginPath(); g.arc(512, 512, 368, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#7dd3fc';
  g.lineWidth = 3;
  g.beginPath(); g.arc(512, 512, 215, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'cristal_hielo',
  cat: 'interior',
  badge: 'Cámara',
  name: 'Palacio de Escarcha',
  subtitle: 'Cuarzo glacial y aurora boreal',
  thumb: 'linear-gradient(180deg,#04101d 0%,#0284c7 52%,#6ee7b7 100%)',
  icon: '❄️',
  build(w) {
    const G = w.group;
    w.sky('#062338', '#0c354f', '#04101d', true);
    w.fog(0x0b2a40, 16, 48);
    w.hemi.color.setHex(0xe0f2fe);
    w.hemi.groundColor.setHex(0x0369a1);
    w.hemi.intensity = 1.05;
    w.sun.color.setHex(0xf0f9ff);
    w.sun.intensity = 0.95;
    w.accent.color.setHex(0x6ee7b7);
    w.accent.intensity = 1.25;

    const mesaTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.4, 6),
      [
        new THREE.MeshStandardMaterial({ color: 0x0c4a6e, metalness: 0.4, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: cristal_hielo_tex(), roughness: 0.22, metalness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.2, 0);
    G.add(mesaTop);
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.095, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.14, 4.26, 1.5, 16),
      new THREE.MeshStandardMaterial({ color: 0x0c2842, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.15, 0);
    G.add(pedestal);
    const rvMat = new THREE.MeshStandardMaterial({ color: 0x6ee7b7, metalness: 0.85, roughness: 0.22 });
    add_rivets(G, 6, 6.58, TABLE_TOP_Y - 0.05, 0.06, rvMat);

    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.045, 8, 28, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.55, roughness: 0.18 }),
    );
    arch.position.set(0, TABLE_TOP_Y - 1.5, -10.8);
    arch.scale.set(8.8, 8.8, 1.2);
    G.add(arch);

    const octGeo = new THREE.OctahedronGeometry(1);
    const iceMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, metalness: 0.45, roughness: 0.16 });
    const auroraMat = new THREE.MeshBasicMaterial({ color: 0x6ee7b7 });
    for (const [sx, s] of [[-1, 0.262], [1, -0.262]]) {
      const sp = new THREE.Mesh(octGeo, iceMat);
      sp.position.set(sx * 8.2, TABLE_TOP_Y + 2.1, -8.5);
      sp.rotation.set(0, s, 0);
      sp.scale.set(1.15, 3.6, 1.15);
      G.add(sp);
      const ac = new THREE.Mesh(octGeo, auroraMat);
      ac.position.set(sx * 5.6, TABLE_TOP_Y + 1.0, -11.4);
      ac.rotation.set(0, s * 2, 0);
      ac.scale.set(0.7, 2.1, 0.7);
      G.add(ac);
    }

    const heart = new THREE.Mesh(octGeo, new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
    heart.position.set(0, TABLE_TOP_Y + 3.4, -10.8);
    heart.scale.set(0.78, 1.45, 0.78);
    G.add(heart);
    w.animated.push(heart);

    w.particles('snow', 0xe0f2fe, 150, 34, 15, -10, 0.16);
  },
};
