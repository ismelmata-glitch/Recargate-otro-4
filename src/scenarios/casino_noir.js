// Escenario: Casino Royal Noir.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, add_rivets, finish } from './_shared.js';

function casino_noir_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  const bg = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#9f1239');
  bg.addColorStop(1, '#3b0518');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(255,255,255,0.12)';
  g.lineWidth = 2;
  for (let p = -1024; p < 2048; p += 64) {
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p + 1024, 1024); g.stroke();
    g.beginPath(); g.moveTo(p, 1024); g.lineTo(p + 1024, 0); g.stroke();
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
  g.fillStyle = 'rgba(253,230,138,0.45)';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const cx = 512 + Math.cos(a) * 330, cy = 512 + Math.sin(a) * 330;
    g.beginPath(); g.moveTo(cx, cy - 14); g.lineTo(cx + 10, cy); g.lineTo(cx, cy + 14); g.lineTo(cx - 10, cy); g.closePath(); g.fill();
  }
  g.strokeStyle = '#f59e0b';
  g.lineWidth = 16;
  g.beginPath(); g.arc(512, 512, 466, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#fde68a';
  g.lineWidth = 4;
  g.setLineDash([12, 12]);
  g.beginPath(); g.arc(512, 512, 392, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#fde68a';
  g.lineWidth = 3;
  g.beginPath(); g.arc(512, 512, 270, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'casino_noir',
  cat: 'interior',
  badge: 'VIP',
  name: 'Casino Royal Noir',
  subtitle: 'Terciopelo carmesí y oro líquido',
  thumb: 'linear-gradient(180deg,#090507 0%,#881337 52%,#fde68a 100%)',
  icon: '🎲',
  build(w) {
    const G = w.group;
    w.sky('#1c0710', '#2a0a14', '#090507', false);
    w.fog(null);
    w.hemi.color.setHex(0xfde68a);
    w.hemi.groundColor.setHex(0x4c0519);
    w.hemi.intensity = 0.94;
    w.sun.color.setHex(0xfef9c3);
    w.sun.intensity = 0.98;
    w.accent.color.setHex(0xf59e0b);
    w.accent.intensity = 1.35;

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.26 });
    const mesaTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.44, 36),
      [
        new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.4, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: casino_noir_tex(), roughness: 0.35, metalness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.22, 0);
    G.add(mesaTop);
    const mesaRim = new THREE.Mesh(new THREE.TorusGeometry(6.58, 0.11, 8, 36), goldMat);
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.14, 4.26, 1.5, 18),
      new THREE.MeshStandardMaterial({ color: 0x0c0a09, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.19, 0);
    G.add(pedestal);
    const rvMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, metalness: 0.85, roughness: 0.22 });
    add_rivets(G, 16, 6.58, TABLE_TOP_Y - 0.05, 0.04, rvMat);

    const arch = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 8, 28, Math.PI), goldMat);
    arch.position.set(0, TABLE_TOP_Y - 1.5, -10.5);
    arch.scale.set(8.6, 8.6, 1.1);
    G.add(arch);

    const colMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.4, roughness: 0.32 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 14);
    const lampGeo = new THREE.SphereGeometry(1, 12, 10);
    for (const sx of [-8.2, 8.2]) {
      const col = new THREE.Mesh(cylGeo, colMat);
      col.position.set(sx, TABLE_TOP_Y + 1.6, -8.6);
      col.scale.set(0.72, 5.4, 0.72);
      G.add(col);
      const lamp = new THREE.Mesh(lampGeo, lampMat);
      lamp.position.set(sx, TABLE_TOP_Y + 4.6, -8.6);
      lamp.scale.set(0.5, 0.5, 0.5);
      G.add(lamp);
    }

    const chipL = new THREE.Mesh(cylGeo, goldMat);
    chipL.position.set(-7.6, TABLE_TOP_Y - 0.6, -5.6);
    chipL.scale.set(0.48, 1.2, 0.48);
    G.add(chipL);
    const chipR = new THREE.Mesh(
      cylGeo,
      new THREE.MeshStandardMaterial({ color: 0xbe123c, metalness: 0.45, roughness: 0.35 }),
    );
    chipR.position.set(7.6, TABLE_TOP_Y - 0.4, -5.6);
    chipR.scale.set(0.48, 1.6, 0.48);
    G.add(chipR);

    w.particles('dust', 0xfde68a, 90, 24, 11, -7, 0.12);
  },
};
