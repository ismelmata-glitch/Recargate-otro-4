// Escenario: Cubierta del Galeón.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, add_rivets, finish } from './_shared.js';

function pirata_galeon_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  const bg = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#7c4a26');
  bg.addColorStop(1, '#311c0f');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(0,0,0,0.22)';
  g.lineWidth = 3;
  for (let y = 0; y < 1024; y += 22) {
    g.beginPath();
    for (let x = 0; x <= 1024; x += 32) {
      const yy = y + Math.sin(x * 0.012 + y * 0.03) * 6;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
  g.strokeStyle = '#fde68a';
  for (let d = 0; d < 360; d += 10) {
    const a = (d * Math.PI) / 180;
    const maj = d % 30 === 0;
    g.globalAlpha = maj ? 0.78 : 0.34;
    g.lineWidth = maj ? 4 : 2;
    g.beginPath();
    g.moveTo(512 + Math.cos(a) * (maj ? 416 : 428), 512 + Math.sin(a) * (maj ? 416 : 428));
    g.lineTo(512 + Math.cos(a) * 446, 512 + Math.sin(a) * 446);
    g.stroke();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? 155 : 95;
    g.fillStyle = i % 2 === 0 ? 'rgba(253,224,71,0.3)' : 'rgba(255,255,255,0.18)';
    g.beginPath(); g.moveTo(512, 512);
    g.lineTo(512 + Math.cos(a - 0.22) * 34, 512 + Math.sin(a - 0.22) * 34);
    g.lineTo(512 + Math.cos(a) * len, 512 + Math.sin(a) * len);
    g.lineTo(512 + Math.cos(a + 0.22) * 34, 512 + Math.sin(a + 0.22) * 34);
    g.closePath(); g.fill();
  }
  g.strokeStyle = '#f59e0b';
  g.lineWidth = 14;
  g.beginPath(); g.arc(512, 512, 466, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#fde68a';
  g.lineWidth = 4;
  g.setLineDash([12, 12]);
  g.beginPath(); g.arc(512, 512, 388, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#d97706';
  g.lineWidth = 3;
  g.beginPath(); g.arc(512, 512, 195, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'pirata_galeon',
  cat: 'interior',
  badge: 'Navío',
  name: 'Cubierta del Galeón',
  subtitle: 'Madera salitre y brújula de altamar',
  thumb: 'linear-gradient(180deg,#061321 0%,#5c3a21 52%,#f59e0b 100%)',
  icon: '⚓',
  build(w) {
    const G = w.group;
    w.sky('#0a1f36', '#15324a', '#061321', true);
    w.fog(0x0d2538, 18, 50);
    w.hemi.color.setHex(0x7dd3fc);
    w.hemi.groundColor.setHex(0x3f2414);
    w.hemi.intensity = 0.94;
    w.sun.color.setHex(0xfef3c7);
    w.sun.intensity = 0.88;
    w.accent.color.setHex(0xf59e0b);
    w.accent.intensity = 1.3;

    const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x3f2414, metalness: 0.2, roughness: 0.72 });
    const mesaTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.44, 36),
      [
        woodDarkMat,
        new THREE.MeshStandardMaterial({ map: pirata_galeon_tex(), roughness: 0.68, metalness: 0.25 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.22, 0);
    G.add(mesaTop);
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.1, 8, 36),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.78, roughness: 0.28 }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.14, 4.26, 1.5, 18),
      new THREE.MeshStandardMaterial({ color: 0x2a180c, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.19, 0);
    G.add(pedestal);
    const rvMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.22 });
    add_rivets(G, 12, 6.58, TABLE_TOP_Y - 0.05, 0.048, rvMat);

    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 1, 12),
      new THREE.MeshStandardMaterial({ color: 0x4a2c16, metalness: 0.15, roughness: 0.78 }),
    );
    mast.position.set(0, TABLE_TOP_Y + 3.0, -11.4);
    mast.scale.set(0.45, 8.4, 0.45);
    G.add(mast);

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const yard = new THREE.Mesh(unitBox, woodDarkMat);
    yard.position.set(0, TABLE_TOP_Y + 5.1, -11.1);
    yard.scale.set(9.4, 0.34, 0.34);
    G.add(yard);

    const glowMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const lampGeo = new THREE.SphereGeometry(1, 10, 8);
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(unitBox, woodDarkMat);
      post.position.set(sx * 8.2, TABLE_TOP_Y + 1.3, -8.4);
      post.scale.set(0.42, 4.2, 0.42);
      G.add(post);
      const lamp = new THREE.Mesh(lampGeo, glowMat);
      lamp.position.set(sx * 8.2, TABLE_TOP_Y + 3.65, -8.4);
      lamp.scale.set(0.44, 0.44, 0.44);
      G.add(lamp);
    }

    const helm = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.06, 8, 28),
      new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.65, roughness: 0.35 }),
    );
    helm.position.set(0, TABLE_TOP_Y + 2.4, -10.4);
    helm.scale.set(1.45, 1.45, 0.9);
    G.add(helm);
    w.animated.push(helm);

    w.particles('ember', 0xbae6fd, 90, 30, 12, -10, 0.15);
  },
};
