// Escenario: Laboratorio de Alquimia.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function alquimia_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
  const bg = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#065f46');
  bg.addColorStop(1, '#051614');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    g.beginPath(); g.moveTo(512, 512); g.arc(512, 512, 520, a0, a0 + Math.PI / 32); g.closePath(); g.fill();
  }
  g.strokeStyle = '#fbbf24';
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
  g.strokeStyle = 'rgba(251,191,36,0.34)'; g.lineWidth = 3;
  for (let k = 0; k < 2; k++) {
    g.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 + (k * Math.PI) / 3;
      const px = 512 + Math.cos(a) * 225, py = 512 + Math.sin(a) * 225;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.stroke();
  }
  g.strokeStyle = '#fbbf24';
  g.lineWidth = 12;
  g.beginPath(); g.arc(512, 512, 466, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#34d399';
  g.lineWidth = 4;
  g.setLineDash([12, 12]);
  g.beginPath(); g.arc(512, 512, 360, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#a78bfa';
  g.lineWidth = 3;
  g.beginPath(); g.arc(512, 512, 225, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'alquimia',
  cat: 'fantasia',
  badge: 'Torre',
  name: 'Laboratorio de Alquimia',
  subtitle: 'Runas esmeralda y latón antiguo',
  thumb: 'linear-gradient(180deg,#051614 0%,#047857 52%,#fbbf24 100%)',
  icon: '⚗️',
  build(w) {
    const G = w.group;
    w.sky('#041a17', '#0f2e2b', '#020b0a', true);
    w.fog('#06201c', 14, 42);
    w.hemi.color.setHex(0x34d399);
    w.hemi.groundColor.setHex(0x2e1065);
    w.hemi.intensity = 0.92;
    w.sun.color.setHex(0xfef3c7);
    w.sun.intensity = 0.85;
    w.accent.color.setHex(0xa78bfa);
    w.accent.intensity = 1.3;

    // Mesa principal
    const mesaTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.44, 12),
      [
        new THREE.MeshStandardMaterial({ color: 0x1c2524, metalness: 0.4, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: alquimia_tex(), roughness: 0.45, metalness: 0.45 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.22, 0);
    G.add(mesaTop);
    // Bisel / aro exterior (bajo TABLE_TOP_Y)
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.1, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.78, roughness: 0.28 }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);
    // Pedestal inferior
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.14, 4.26, 1.5, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f2e2b, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.19, 0);
    G.add(pedestal);
    // Remaches decorativos bajo el borde superior
    const rvMat = new THREE.MeshStandardMaterial({ color: 0x34d399, metalness: 0.85, roughness: 0.22 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rv = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), rvMat);
      rv.position.set(Math.cos(a) * 6.58, TABLE_TOP_Y - 0.05, Math.sin(a) * 6.58);
      G.add(rv);
    }

    // Arco Gótico
    {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 10, 40, Math.PI), new THREE.MeshStandardMaterial({ color: 0x0f2e2b, metalness: 0.25, roughness: 0.72 }));
      m.position.set(0, TABLE_TOP_Y + (-1.5), -10.8);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(8.4, 8.4, 1.3);
      G.add(m);
    }
    // Esencia Esmeralda
    {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
      m.position.set(-8.2, TABLE_TOP_Y + (2.9), -8.4);
      m.rotation.set(0.0, 0.419, 0.0);
      m.scale.set(0.72, 1.45, 0.72);
      G.add(m);
    }
    // Pedestal Izq
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.35, roughness: 0.6 }));
      m.position.set(-8.2, TABLE_TOP_Y + (0.4), -8.4);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.78, 2.6, 0.78);
      G.add(m);
    }
    // Esencia Amatista
    {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0xa78bfa }));
      m.position.set(8.2, TABLE_TOP_Y + (2.9), -8.4);
      m.rotation.set(0.0, -0.419, 0.0);
      m.scale.set(0.72, 1.45, 0.72);
      G.add(m);
    }
    // Pedestal Der
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.35, roughness: 0.6 }));
      m.position.set(8.2, TABLE_TOP_Y + (0.4), -8.4);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.78, 2.6, 0.78);
      G.add(m);
    }
    // Círculo de Transmutación
    {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 12, 36), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.25 }));
      m.position.set(0, TABLE_TOP_Y + (3.1), -10.5);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(2.2, 2.2, 0.8);
      G.add(m);
    }
    // Orbe Catalizador
    {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshBasicMaterial({ color: 0x6ee7b7 }));
      m.position.set(0, TABLE_TOP_Y + (3.1), -10.5);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.56, 0.56, 0.56);
      G.add(m);
    }

    w.particles('dust', 0x34d399, 120, 28, 12, -9, 0.14);
  },
};
