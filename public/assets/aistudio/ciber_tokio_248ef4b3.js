// Escenario: Ciber Tokio 2099.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function ciber_tokio_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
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
  cat: 'scifi',
  badge: 'Ciudad',
  name: 'Ciber Tokio 2099',
  subtitle: 'Lluvia holográfica y neón cian',
  thumb: 'linear-gradient(180deg,#030712 0%,#0ea5e9 52%,#f43f5e 100%)',
  icon: '🏙️',
  build(w) {
    const G = w.group;
    w.sky('#020617', '#0f172a', '#1e1b4b', true);
    w.fog('#090f24', 15, 46);
    w.hemi.color.setHex(0x22d3ee);
    w.hemi.groundColor.setHex(0xf43f5e);
    w.hemi.intensity = 0.96;
    w.sun.color.setHex(0xe0f2fe);
    w.sun.intensity = 0.8;
    w.accent.color.setHex(0xf43f5e);
    w.accent.intensity = 1.4;

    // Mesa principal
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
    // Bisel / aro exterior (bajo TABLE_TOP_Y)
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.085, 12, 32),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);
    // Pedestal inferior
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.14, 4.26, 1.5, 24),
      new THREE.MeshStandardMaterial({ color: 0x030712, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.15, 0);
    G.add(pedestal);
    // Remaches decorativos bajo el borde superior
    const rvMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, metalness: 0.85, roughness: 0.22 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rv = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), rvMat);
      rv.position.set(Math.cos(a) * 6.58, TABLE_TOP_Y - 0.05, Math.sin(a) * 6.58);
      G.add(rv);
    }

    // Torre Izq
    {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 }));
      m.position.set(-9.0, TABLE_TOP_Y + (2.4), -10.8);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(2.8, 8.2, 2.2);
      G.add(m);
    }
    // Cartel Cian Izq
    {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide }));
      m.position.set(-7.55, TABLE_TOP_Y + (3.4), -9.6);
      m.rotation.set(0.0, 1.571, 0.0);
      m.scale.set(0.65, 4.2, 1);
      G.add(m);
    }
    // Torre Der
    {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 }));
      m.position.set(9.0, TABLE_TOP_Y + (2.8), -10.8);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(2.8, 9.0, 2.2);
      G.add(m);
    }
    // Cartel Magenta Der
    {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide }));
      m.position.set(7.55, TABLE_TOP_Y + (3.8), -9.6);
      m.rotation.set(0.0, -1.571, 0.0);
      m.scale.set(0.65, 4.5, 1);
      G.add(m);
    }
    // Rascacielos Fondo Izq
    {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.6, roughness: 0.35 }));
      m.position.set(-4.2, TABLE_TOP_Y + (2.0), -14.2);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(2.4, 7.2, 2.0);
      G.add(m);
    }
    // Rascacielos Fondo Der
    {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.6, roughness: 0.35 }));
      m.position.set(4.2, TABLE_TOP_Y + (1.8), -14.6);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(2.6, 6.8, 2.0);
      G.add(m);
    }
    // Holo Anillo
    {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 12, 36), new THREE.MeshBasicMaterial({ color: 0xa3e635 }));
      m.position.set(0, TABLE_TOP_Y + (3.8), -12.0);
      m.rotation.set(1.257, 0.0, 0.0);
      m.scale.set(2.8, 2.8, 0.9);
      G.add(m);
    }
    // Valla Lima
    {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide }));
      m.position.set(0, TABLE_TOP_Y + (4.2), -13.5);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(3.6, 1.1, 1);
      G.add(m);
    }

    w.particles('spark', 0x22d3ee, 150, 34, 16, -10, 0.14);
  },
};
