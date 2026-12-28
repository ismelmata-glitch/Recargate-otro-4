// Escenario: Invernadero Botánico.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function invernadero_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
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
    w.fog('#133028', 16, 44);
    w.hemi.color.setHex(0xbbf7d0);
    w.hemi.groundColor.setHex(0x14532d);
    w.hemi.intensity = 1.02;
    w.sun.color.setHex(0xfef9c3);
    w.sun.intensity = 0.96;
    w.accent.color.setHex(0x86efac);
    w.accent.intensity = 1.15;

    // Mesa principal
    const mesaTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.42, 48),
      [
        new THREE.MeshStandardMaterial({ color: 0x14532d, metalness: 0.4, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: invernadero_tex(), roughness: 0.52, metalness: 0.25 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.21, 0);
    G.add(mesaTop);
    // Bisel / aro exterior (bajo TABLE_TOP_Y)
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.09, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.78, roughness: 0.28 }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);
    // Pedestal inferior
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.14, 4.26, 1.5, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e3a2f, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.17, 0);
    G.add(pedestal);
    // Remaches decorativos bajo el borde superior
    const rvMat = new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.85, roughness: 0.22 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rv = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), rvMat);
      rv.position.set(Math.cos(a) * 6.58, TABLE_TOP_Y - 0.05, Math.sin(a) * 6.58);
      G.add(rv);
    }

    // Costilla Cúpula 1
    {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 10, 40, Math.PI), new THREE.MeshStandardMaterial({ color: 0x1e3a2f, metalness: 0.65, roughness: 0.38 }));
      m.position.set(0, TABLE_TOP_Y + (-1.5), -10.4);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(9.0, 9.0, 0.9);
      G.add(m);
    }
    // Costilla Cúpula 2
    {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 10, 40, Math.PI), new THREE.MeshStandardMaterial({ color: 0x1e3a2f, metalness: 0.65, roughness: 0.38 }));
      m.position.set(0, TABLE_TOP_Y + (-1.5), -12.6);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(7.6, 7.6, 0.85);
      G.add(m);
    }
    // Maceta Izq
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0x9a3412, metalness: 0.08, roughness: 0.82 }));
      m.position.set(-8.1, TABLE_TOP_Y + (0.1), -8.2);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.95, 1.6, 0.95);
      G.add(m);
    }
    // Helecho Izq
    {
      const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 18), new THREE.MeshStandardMaterial({ color: 0x15803d, metalness: 0.08, roughness: 0.72 }));
      m.position.set(-8.1, TABLE_TOP_Y + (2.4), -8.2);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(1.8, 3.4, 1.8);
      G.add(m);
    }
    // Maceta Der
    {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ color: 0x9a3412, metalness: 0.08, roughness: 0.82 }));
      m.position.set(8.1, TABLE_TOP_Y + (0.1), -8.2);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.95, 1.6, 0.95);
      G.add(m);
    }
    // Helecho Der
    {
      const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 18), new THREE.MeshStandardMaterial({ color: 0x16a34a, metalness: 0.08, roughness: 0.72 }));
      m.position.set(8.1, TABLE_TOP_Y + (2.4), -8.2);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(1.8, 3.4, 1.8);
      G.add(m);
    }
    // Farol Solar Central
    {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      m.position.set(0, TABLE_TOP_Y + (4.9), -10.4);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.52, 0.52, 0.52);
      G.add(m);
    }

    w.particles('leaf', 0xa7f3d0, 95, 28, 13, -9, 0.14);
  },
};
