// Escenario: Santuario del Faraón.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function museo_egipcio_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
  const bg = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#1e3a8a');
  bg.addColorStop(1, '#172554');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    g.beginPath(); g.moveTo(512, 512); g.arc(512, 512, 520, a0, a0 + Math.PI / 32); g.closePath(); g.fill();
  }
  g.strokeStyle = '#fde047';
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
  g.strokeStyle = '#fbbf24';
  g.lineWidth = 14;
  g.beginPath(); g.arc(512, 512, 452, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#fde047';
  g.lineWidth = 4;
  g.setLineDash([12, 12]);
  g.beginPath(); g.arc(512, 512, 360, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#f59e0b';
  g.lineWidth = 4;
  g.beginPath(); g.arc(512, 512, 215, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'museo_egipcio',
  cat: 'fantasia',
  badge: 'Tumba',
  name: 'Santuario del Faraón',
  subtitle: 'Arenisca sagrada, lapislázuli y oro',
  thumb: 'linear-gradient(180deg,#161006 0%,#1d4ed8 52%,#fde047 100%)',
  icon: '𓂀',
  build(w) {
    const G = w.group;
    w.sky('#0b1a44', '#2b200e', '#161006', true);
    w.fog('#261a0a', 16, 46);
    w.hemi.color.setHex(0xfde047);
    w.hemi.groundColor.setHex(0x1e3a8a);
    w.hemi.intensity = 0.96;
    w.sun.color.setHex(0xfef3c7);
    w.sun.intensity = 1.05;
    w.accent.color.setHex(0xf59e0b);
    w.accent.intensity = 1.3;

    // Mesa cuadrada
    const mesaTop = new THREE.Mesh(
      new THREE.BoxGeometry(11.16, 0.44, 11.16),
      [
        new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.35, roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.35, roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ map: museo_egipcio_tex(), roughness: 0.65, metalness: 0.3 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
        new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.35, roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.35, roughness: 0.55 }),
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.22, 0);
    G.add(mesaTop);
    // Marco exterior de la mesa cuadrada (bajo TABLE_TOP_Y)
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.26 });
    const rimLen = 11.36;
    for (const [rx, rz, sx, sz] of [
      [0, -5.58, rimLen, 0.160],
      [0, 5.58, rimLen, 0.160],
      [-5.58, 0, 0.160, rimLen],
      [5.58, 0, 0.160, rimLen],
    ]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.16, sz), rimMat);
      bar.position.set(rx, TABLE_TOP_Y - 0.12, rz);
      G.add(bar);
    }
    // Pedestal inferior
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(2.98, 4.03, 1.5, 24),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.19, 0);
    G.add(pedestal);

    // Obelisco Izq
    {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.2, roughness: 0.72 }));
      m.position.set(-8.2, TABLE_TOP_Y + (1.6), -8.8);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(1.15, 5.6, 1.15);
      G.add(m);
    }
    // Piramidión Izq
    {
      const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      m.position.set(-8.2, TABLE_TOP_Y + (4.95), -8.8);
      m.rotation.set(0.0, 0.785, 0.0);
      m.scale.set(0.85, 1.1, 0.85);
      G.add(m);
    }
    // Obelisco Der
    {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.2, roughness: 0.72 }));
      m.position.set(8.2, TABLE_TOP_Y + (1.6), -8.8);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(1.15, 5.6, 1.15);
      G.add(m);
    }
    // Piramidión Der
    {
      const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      m.position.set(8.2, TABLE_TOP_Y + (4.95), -8.8);
      m.rotation.set(0.0, 0.785, 0.0);
      m.scale.set(0.85, 1.1, 0.85);
      G.add(m);
    }
    // Portal Solar
    {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 12, 36), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.88, roughness: 0.2 }));
      m.position.set(0, TABLE_TOP_Y + (3.0), -11.6);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(2.9, 2.9, 1.0);
      G.add(m);
    }
    // Disco de Ra
    {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      m.position.set(0, TABLE_TOP_Y + (3.0), -11.8);
      m.rotation.set(0.0, 0.0, 0.0);
      m.scale.set(1.25, 1.25, 0.55);
      G.add(m);
    }

    w.particles('dust', 0xfde047, 110, 32, 12, -10, 0.14);
  },
};
