// Escenario: Taller Steampunk.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function steampunk_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
  const bg = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#7c2d12');
  bg.addColorStop(1, '#1c110a');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 0; y < 1024; y += 64) {
    for (let x = 0; x < 1024; x += 64) {
      if (((x + y) / 64) % 2 === 0) g.fillRect(x, y, 64, 64);
    }
  }
  g.save();
  g.globalAlpha = 0.18;
  g.strokeStyle = '#fcd34d';
  g.lineWidth = 3;
  for (let p = 0; p < 1024; p += 64) {
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, p); g.lineTo(1024, p); g.stroke();
  }
  g.restore();
  g.strokeStyle = '#fcd34d';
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
  g.strokeStyle = 'rgba(252,211,77,0.32)'; g.lineWidth = 10;
  g.setLineDash([22, 18]);
  g.beginPath(); g.arc(512, 512, 315, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#d97706';
  g.lineWidth = 15;
  g.beginPath(); g.arc(512, 512, 466, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#fcd34d';
  g.lineWidth = 6;
  g.setLineDash([12, 12]);
  g.beginPath(); g.arc(512, 512, 365, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#b45309';
  g.lineWidth = 4;
  g.beginPath(); g.arc(512, 512, 210, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'steampunk',
  cat: 'scifi',
  badge: 'Forja',
  name: 'Taller Steampunk',
  subtitle: 'Engranajes de cobre y vapor ámbar',
  thumb: 'linear-gradient(180deg,#160e08 0%,#9a3412 52%,#fcd34d 100%)',
  icon: '⚙️',
  build(w) {
    const G = w.group;
    w.sky('#23150c', '#2c1d11', '#120a05', false);
    w.fog('#26180f', 14, 40);
    w.hemi.color.setHex(0xfcd34d);
    w.hemi.groundColor.setHex(0x451a03);
    w.hemi.intensity = 0.92;
    w.sun.color.setHex(0xfef3c7);
    w.sun.intensity = 0.9;
    w.accent.color.setHex(0xf97316);
    w.accent.intensity = 1.3;

    // Mesa principal
    const mesaTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.46, 8),
      [
        new THREE.MeshStandardMaterial({ color: 0x451a03, metalness: 0.4, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: steampunk_tex(), roughness: 0.36, metalness: 0.72 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.23, 0);
    G.add(mesaTop);
    // Bisel / aro exterior (bajo TABLE_TOP_Y)
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.11, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.78, roughness: 0.28 }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);
    // Pedestal inferior
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.14, 4.26, 1.5, 24),
      new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.21, 0);
    G.add(pedestal);
    // Remaches decorativos bajo el borde superior
    const rvMat = new THREE.MeshStandardMaterial({ color: 0xfcd34d, metalness: 0.85, roughness: 0.22 });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rv = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), rvMat);
      rv.position.set(Math.cos(a) * 6.58, TABLE_TOP_Y - 0.05, Math.sin(a) * 6.58);
      G.add(rv);
    }

    // Engranaje Fondo
    {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 12, 36), new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.85, roughness: 0.28 }));
      m.position.set(0, TABLE_TOP_Y + (3.4), -11.4);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(3.6, 3.6, 1.1);
      G.add(m);
    }
    // Engranaje Interno
    {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 12, 36), new THREE.MeshStandardMaterial({ color: 0xfcd34d, metalness: 0.88, roughness: 0.24 }));
      m.position.set(0, TABLE_TOP_Y + (3.4), -11.1);
      m.rotation.set(0.0, 0.0, 0.384);
      m.scale.set(2.0, 2.0, 1.0);
      G.add(m);
    }
    // Caldera Izq
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0x7c2d12, metalness: 0.72, roughness: 0.38 }));
      m.position.set(-8.5, TABLE_TOP_Y + (1.8), -8.8);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(1.15, 5.4, 1.15);
      G.add(m);
    }
    // Horno Izq
    {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide }));
      m.position.set(-7.32, TABLE_TOP_Y + (1.6), -8.8);
      m.rotation.set(0.0, 1.571, 0.0);
      m.scale.set(1.2, 1.4, 1);
      G.add(m);
    }
    // Caldera Der
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0x7c2d12, metalness: 0.72, roughness: 0.38 }));
      m.position.set(8.5, TABLE_TOP_Y + (1.8), -8.8);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(1.15, 5.4, 1.15);
      G.add(m);
    }
    // Horno Der
    {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide }));
      m.position.set(7.32, TABLE_TOP_Y + (1.6), -8.8);
      m.rotation.set(0.0, -1.571, 0.0);
      m.scale.set(1.2, 1.4, 1);
      G.add(m);
    }

    w.particles('ember', 0xfbbf24, 115, 28, 12, -9, 0.14);
  },
};
