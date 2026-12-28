// Escenario: Atardecer Synthwave.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function estudio_synth_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 1024, 1024);
  bg.addColorStop(0, '#1e0936');
  bg.addColorStop(1, '#4a044e');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    g.beginPath(); g.moveTo(512, 512); g.arc(512, 512, 520, a0, a0 + Math.PI / 32); g.closePath(); g.fill();
  }
  g.save();
  g.globalAlpha = 0.34;
  g.strokeStyle = '#f472b6';
  g.lineWidth = 3;
  for (let p = 0; p < 1024; p += 64) {
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, p); g.lineTo(1024, p); g.stroke();
  }
  g.restore();
  g.strokeStyle = '#22d3ee';
  g.lineWidth = 12;
  g.beginPath(); g.arc(512, 512, 466, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#fb923c';
  g.lineWidth = 5;
  g.beginPath(); g.arc(512, 512, 374, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'estudio_synth',
  cat: 'scifi',
  badge: 'Horizonte',
  name: 'Atardecer Synthwave',
  subtitle: 'Sol ochentero y autopista magenta',
  thumb: 'linear-gradient(180deg,#120428 0%,#c026d3 52%,#fb923c 100%)',
  icon: '🌅',
  build(w) {
    const G = w.group;
    w.sky('#120428', '#581c87', '#be185d', true);
    w.fog('#3b0764', 16, 48);
    w.hemi.color.setHex(0x22d3ee);
    w.hemi.groundColor.setHex(0xdb2777);
    w.hemi.intensity = 0.96;
    w.sun.color.setHex(0xfed7aa);
    w.sun.intensity = 0.92;
    w.accent.color.setHex(0xf472b6);
    w.accent.intensity = 1.45;

    // Mesa principal
    const mesaTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.4, 6),
      [
        new THREE.MeshStandardMaterial({ color: 0x1e0936, metalness: 0.4, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: estudio_synth_tex(), roughness: 0.26, metalness: 0.68 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.2, 0);
    G.add(mesaTop);
    // Bisel / aro exterior (bajo TABLE_TOP_Y)
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.09, 12, 32),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);

    // Sol Retro
    {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfb923c }));
      m.position.set(0, TABLE_TOP_Y + (3.5), -16.5);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(4.2, 4.2, 0.65);
      G.add(m);
    }
    // Halo Neón
    {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 12, 36), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
      m.position.set(0, TABLE_TOP_Y + (3.5), -16.0);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(4.85, 4.85, 0.6);
      G.add(m);
    }
    // Cumbre Izq
    {
      const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), new THREE.MeshStandardMaterial({ color: 0x1e0936, metalness: 0.55, roughness: 0.35 }));
      m.position.set(-9.4, TABLE_TOP_Y + (1.6), -12.6);
      m.rotation.set(0.0, 0.785, 0.0);
      m.scale.set(4.4, 5.8, 3.8);
      G.add(m);
    }
    // Cumbre Der
    {
      const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), new THREE.MeshStandardMaterial({ color: 0x1e0936, metalness: 0.55, roughness: 0.35 }));
      m.position.set(9.4, TABLE_TOP_Y + (1.6), -12.6);
      m.rotation.set(0.0, 0.785, 0.0);
      m.scale.set(4.4, 5.8, 3.8);
      G.add(m);
    }
    // Prisma Izq
    {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
      m.position.set(-8.0, TABLE_TOP_Y + (2.9), -8.2);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.68, 1.25, 0.68);
      G.add(m);
    }
    // Prisma Der
    {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0xe879f9 }));
      m.position.set(8.0, TABLE_TOP_Y + (2.9), -8.2);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(0.68, 1.25, 0.68);
      G.add(m);
    }

    w.particles('star', 0xf472b6, 135, 36, 16, -12, 0.16);
  },
};
