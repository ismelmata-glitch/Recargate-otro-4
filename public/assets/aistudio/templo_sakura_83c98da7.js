// Escenario: Templo Sakura.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function templo_sakura_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
  const bg = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#881337');
  bg.addColorStop(1, '#1f0d1c');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(255,255,255,0.12)';
  g.lineWidth = 2;
  for (let r = 64; r < 490; r += 34) {
    g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = 'rgba(253,164,175,0.45)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.ellipse(512 + Math.cos(a) * 320, 512 + Math.sin(a) * 320, 18, 9, a, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = '#fbbf24';
  g.lineWidth = 14;
  g.beginPath(); g.arc(512, 512, 466, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#fda4af';
  g.lineWidth = 4;
  g.setLineDash([12, 12]);
  g.beginPath(); g.arc(512, 512, 392, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#fde68a';
  g.lineWidth = 2;
  g.beginPath(); g.arc(512, 512, 245, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'templo_sakura',
  cat: 'exterior',
  badge: 'Santuario',
  name: 'Templo Sakura',
  subtitle: 'Torii carmesí y pétalos flotantes',
  thumb: 'linear-gradient(180deg,#1a0d1f 0%,#9f1239 52%,#fda4af 100%)',
  icon: '🌸',
  build(w) {
    const G = w.group;
    w.sky('#1e1033', '#4a1936', '#1a0d1f', true);
    w.fog('#2f1229', 16, 44);
    w.hemi.color.setHex(0xfda4af);
    w.hemi.groundColor.setHex(0x3b1630);
    w.hemi.intensity = 0.98;
    w.sun.color.setHex(0xffe4e6);
    w.sun.intensity = 0.9;
    w.accent.color.setHex(0xfbbf24);
    w.accent.intensity = 1.25;

    // Mesa principal
    const mesaTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.42, 48),
      [
        new THREE.MeshStandardMaterial({ color: 0x450a0a, metalness: 0.4, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: templo_sakura_tex(), roughness: 0.56, metalness: 0.22 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.21, 0);
    G.add(mesaTop);
    // Bisel / aro exterior (bajo TABLE_TOP_Y)
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.095, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.78, roughness: 0.28 }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);
    // Pedestal inferior
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.14, 4.26, 1.5, 24),
      new THREE.MeshStandardMaterial({ color: 0x27101f, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.17, 0);
    G.add(pedestal);
    // Remaches decorativos bajo el borde superior
    const rvMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, metalness: 0.85, roughness: 0.22 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rv = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), rvMat);
      rv.position.set(Math.cos(a) * 6.58, TABLE_TOP_Y - 0.05, Math.sin(a) * 6.58);
      G.add(rv);
    }

    // Pilar Torii Izq
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.2, roughness: 0.48 }));
      m.position.set(-4.6, TABLE_TOP_Y + (2.4), -10.5);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.46, 7.6, 0.46);
      G.add(m);
    }
    // Pilar Torii Der
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.2, roughness: 0.48 }));
      m.position.set(4.6, TABLE_TOP_Y + (2.4), -10.5);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.46, 7.6, 0.46);
      G.add(m);
    }
    // Viga Superior Kasagi
    {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.25, roughness: 0.65 }));
      m.position.set(0, TABLE_TOP_Y + (6.2), -10.5);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(12.8, 0.72, 0.95);
      G.add(m);
    }
    // Viga Media Nuki
    {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.2, roughness: 0.48 }));
      m.position.set(0, TABLE_TOP_Y + (4.9), -10.5);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(10.6, 0.5, 0.55);
      G.add(m);
    }
    // Farol Piedra Izq
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.12, roughness: 0.8 }));
      m.position.set(-8.2, TABLE_TOP_Y + (1.1), -8.4);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.62, 3.4, 0.62);
      G.add(m);
    }
    // Luz Farol Izq
    {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
      m.position.set(-8.2, TABLE_TOP_Y + (3.05), -8.4);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.42, 0.42, 0.42);
      G.add(m);
    }
    // Farol Piedra Der
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.12, roughness: 0.8 }));
      m.position.set(8.2, TABLE_TOP_Y + (1.1), -8.4);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.62, 3.4, 0.62);
      G.add(m);
    }
    // Luz Farol Der
    {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
      m.position.set(8.2, TABLE_TOP_Y + (3.05), -8.4);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.42, 0.42, 0.42);
      G.add(m);
    }
    // Luna Rosada
    {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfecdd3 }));
      m.position.set(0, TABLE_TOP_Y + (3.4), -14.5);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(2.4, 2.4, 0.5);
      G.add(m);
    }

    w.particles('leaf', 0xfda4af, 115, 30, 13, -10, 0.16);
  },
};
