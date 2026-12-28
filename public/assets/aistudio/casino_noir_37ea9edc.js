// Escenario: Casino Royal Noir.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function casino_noir_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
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

    // Mesa principal
    const mesaTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.44, 48),
      [
        new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.4, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: casino_noir_tex(), roughness: 0.35, metalness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.22, 0);
    G.add(mesaTop);
    // Bisel / aro exterior (bajo TABLE_TOP_Y)
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.11, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.78, roughness: 0.28 }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);
    // Pedestal inferior
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.14, 4.26, 1.5, 24),
      new THREE.MeshStandardMaterial({ color: 0x0c0a09, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.19, 0);
    G.add(pedestal);
    // Remaches decorativos bajo el borde superior
    const rvMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, metalness: 0.85, roughness: 0.22 });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rv = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), rvMat);
      rv.position.set(Math.cos(a) * 6.58, TABLE_TOP_Y - 0.05, Math.sin(a) * 6.58);
      G.add(rv);
    }

    // Arco Art Decó
    {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 10, 40, Math.PI), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.86, roughness: 0.22 }));
      m.position.set(0, TABLE_TOP_Y + (-1.5), -10.5);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(8.6, 8.6, 1.1);
      G.add(m);
    }
    // Columna Mármol Izq
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.4, roughness: 0.32 }));
      m.position.set(-8.2, TABLE_TOP_Y + (1.6), -8.6);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.72, 5.4, 0.72);
      G.add(m);
    }
    // Columna Mármol Der
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.4, roughness: 0.32 }));
      m.position.set(8.2, TABLE_TOP_Y + (1.6), -8.6);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.72, 5.4, 0.72);
      G.add(m);
    }
    // Pila Fichas Izq
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.25 }));
      m.position.set(-7.6, TABLE_TOP_Y + (-0.6), -5.6);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.48, 1.2, 0.48);
      G.add(m);
    }
    // Pila Fichas Der
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0xbe123c, metalness: 0.45, roughness: 0.35 }));
      m.position.set(7.6, TABLE_TOP_Y + (-0.4), -5.6);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.48, 1.6, 0.48);
      G.add(m);
    }
    // Lámpara Globo Izq
    {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      m.position.set(-8.2, TABLE_TOP_Y + (4.6), -8.6);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.5, 0.5, 0.5);
      G.add(m);
    }
    // Lámpara Globo Der
    {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      m.position.set(8.2, TABLE_TOP_Y + (4.6), -8.6);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.5, 0.5, 0.5);
      G.add(m);
    }

    w.particles('dust', 0xfde68a, 90, 24, 11, -7, 0.12);
  },
};
