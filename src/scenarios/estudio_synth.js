// Escenario: Atardecer Synthwave.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, finish } from './_shared.js';

function estudio_synth_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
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
  g.strokeStyle = '#22d3ee';
  g.lineWidth = 5;
  g.beginPath(); g.arc(512, 512, 374, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'estudio_synth',
  cat: 'interior',
  badge: 'Horizonte',
  name: 'Atardecer Synthwave',
  subtitle: 'Sol ochentero y autopista magenta',
  thumb: 'linear-gradient(180deg,#120428 0%,#c026d3 52%,#22d3ee 100%)',
  icon: '🌅',
  build(w) {
    const G = w.group;
    w.sky('#120428', '#581c87', '#be185d', true);
    w.fog(0x3b0764, 18, 52);
    w.hemi.color.setHex(0x22d3ee);
    w.hemi.groundColor.setHex(0xdb2777);
    w.hemi.intensity = 0.96;
    w.sun.color.setHex(0xbae6fd);
    w.sun.intensity = 0.92;
    w.accent.color.setHex(0xf472b6);
    w.accent.intensity = 1.45;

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
    const mesaRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.09, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    mesaRim.rotation.x = Math.PI / 2;
    mesaRim.position.set(0, TABLE_TOP_Y - 0.12, 0);
    G.add(mesaRim);

    const sun = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    sun.position.set(0, TABLE_TOP_Y + 3.5, -16.5);
    sun.scale.set(4.2, 4.2, 0.65);
    G.add(sun);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 28), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
    halo.position.set(0, TABLE_TOP_Y + 3.5, -16.0);
    halo.scale.set(4.85, 4.85, 0.6);
    G.add(halo);

    const peakMat = new THREE.MeshStandardMaterial({ color: 0x1e0936, metalness: 0.55, roughness: 0.35 });
    const peakGeo = new THREE.ConeGeometry(1, 1, 4);
    for (const sx of [-1, 1]) {
      const peak = new THREE.Mesh(peakGeo, peakMat);
      peak.position.set(sx * 9.4, TABLE_TOP_Y + 1.6, -12.6);
      peak.rotation.set(0, 0.785, 0);
      peak.scale.set(4.4, 5.8, 3.8);
      G.add(peak);
    }

    const octGeo = new THREE.OctahedronGeometry(1);
    const pL = new THREE.Mesh(octGeo, new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    pL.position.set(-8.0, TABLE_TOP_Y + 2.9, -8.2);
    pL.scale.set(0.68, 1.25, 0.68);
    G.add(pL);
    w.animated.push(pL);

    const pR = new THREE.Mesh(octGeo, new THREE.MeshBasicMaterial({ color: 0xe879f9 }));
    pR.position.set(8.0, TABLE_TOP_Y + 2.9, -8.2);
    pR.scale.set(0.68, 1.25, 0.68);
    G.add(pR);
    w.animated.push(pR);

    w.particles('star', 0xf472b6, 135, 36, 16, -12, 0.16);
  },
};
