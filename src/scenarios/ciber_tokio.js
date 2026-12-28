// Escenario: Ciber Tokio 2099.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, add_rivets, finish } from './_shared.js';

function ciber_tokio_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  const bg = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#0c4a6e');
  bg.addColorStop(1, '#030712');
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
  g.save();
  g.globalAlpha = 0.3;
  g.strokeStyle = '#22d3ee';
  g.lineWidth = 3;
  for (let p = -1024; p < 2048; p += 64) {
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p + 1024, 1024); g.stroke();
    g.beginPath(); g.moveTo(p, 1024); g.lineTo(p + 1024, 0); g.stroke();
  }
  g.restore();
  g.strokeStyle = '#22d3ee';
  g.lineWidth = 12;
  g.beginPath(); g.arc(512, 512, 466, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#f43f5e';
  g.lineWidth = 5;
  g.setLineDash([12, 12]);
  g.beginPath(); g.arc(512, 512, 374, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#a3e635';
  g.lineWidth = 3;
  g.beginPath(); g.arc(512, 512, 230, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'ciber_tokio',
  cat: 'interior',
  badge: 'Ciudad',
  name: 'Ciber Tokio 2099',
  subtitle: 'Lluvia holográfica y neón cian',
  thumb: 'linear-gradient(180deg,#030712 0%,#0ea5e9 52%,#f43f5e 100%)',
  icon: '🏙️',
  build(w) {
    const G = w.group;
    w.sky('#020617', '#0f172a', '#1e1b4b', true);
    w.fog(0x090f24, 16, 48);
    w.hemi.color.setHex(0x22d3ee);
    w.hemi.groundColor.setHex(0xf43f5e);
    w.hemi.intensity = 0.96;
    w.sun.color.setHex(0xe0f2fe);
    w.sun.intensity = 0.8;
    w.accent.color.setHex(0xf43f5e);
    w.accent.intensity = 1.4;

    const mesaTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.4, 8),
      [
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: ciber_tokio_tex(), roughness: 0.28, metalness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.2, 0);
    G.add(mesaTop);
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.085, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.14, 4.26, 1.5, 16),
      new THREE.MeshStandardMaterial({ color: 0x030712, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.15, 0);
    G.add(pedestal);
    const rvMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, metalness: 0.85, roughness: 0.22 });
    add_rivets(G, 8, 6.58, TABLE_TOP_Y - 0.05, 0.055, rvMat);

    const towerMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 });
    const farMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.6, roughness: 0.35 });
    const neonPinkMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide });
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const unitPlane = new THREE.PlaneGeometry(1, 1);

    const tL = new THREE.Mesh(unitBox, towerMat);
    tL.position.set(-9.0, TABLE_TOP_Y + 2.4, -10.8);
    tL.scale.set(2.8, 8.2, 2.2);
    G.add(tL);
    const signL = new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide }));
    signL.position.set(-7.55, TABLE_TOP_Y + 3.4, -9.6);
    signL.rotation.set(0, 1.571, 0);
    signL.scale.set(0.65, 4.2, 1);
    G.add(signL);

    const tR = new THREE.Mesh(unitBox, towerMat);
    tR.position.set(9.0, TABLE_TOP_Y + 2.8, -10.8);
    tR.scale.set(2.8, 9.0, 2.2);
    G.add(tR);
    const signR = new THREE.Mesh(unitPlane, neonPinkMat);
    signR.position.set(7.55, TABLE_TOP_Y + 3.8, -9.6);
    signR.rotation.set(0, -1.571, 0);
    signR.scale.set(0.65, 4.5, 1);
    G.add(signR);

    const fL = new THREE.Mesh(unitBox, farMat);
    fL.position.set(-4.2, TABLE_TOP_Y + 2.0, -14.2);
    fL.scale.set(2.4, 7.2, 2.0);
    G.add(fL);
    const fR = new THREE.Mesh(unitBox, farMat);
    fR.position.set(4.2, TABLE_TOP_Y + 1.8, -14.6);
    fR.scale.set(2.6, 6.8, 2.0);
    G.add(fR);

    const holo = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 28), new THREE.MeshBasicMaterial({ color: 0xa3e635 }));
    holo.position.set(0, TABLE_TOP_Y + 3.8, -12.0);
    holo.rotation.set(1.257, 0, 0);
    holo.scale.set(2.8, 2.8, 0.9);
    G.add(holo);
    w.animated.push(holo);

    const billboard = new THREE.Mesh(unitPlane, neonPinkMat);
    billboard.position.set(0, TABLE_TOP_Y + 4.2, -13.5);
    billboard.scale.set(3.6, 1.1, 1);
    G.add(billboard);

    w.particles('snow', 0x22d3ee, 150, 34, 16, -10, 0.14);
  },
};
