// Escenario: Bosque Encantado.
import * as THREE from '../../vendor/three.module.js';
import { make_planet_tex } from './_shared.js';

export default {
  id: 'bosque',
  cat: 'planet',
  badge: 'Planeta',
  name: 'Bosque Encantado',
  subtitle: 'Hongos y luciérnagas',
  thumb: 'linear-gradient(180deg,#0f766e 0%,#34d399 48%,#15803d 49%,#064e3b 100%)',
  icon: '🍄',
  build(w) {
    const G = w.group;
    w.sky('#6ee7b7', '#0f766e', '#042f2e', false);
    w.fog(0x0d5c56, 26, 70);
    w.hemi.color.setHex(0xa7f3d0);
    w.hemi.groundColor.setHex(0x064e3b);
    w.hemi.intensity = 0.95;
    w.sun.color.setHex(0xd1fae5);
    w.sun.intensity = 0.85;
    w.accent.color.setHex(0x34d399);
    w.accent.intensity = 1.0;
    w.beams_mat.color.setHex(0x6ee7b7);
    w.beams_mat.opacity = 0.62;
    w.halo_mat.color.setHex(0x34d399);
    w.halo_mat.opacity = 0.22;
    w.planet_mat.map = make_planet_tex(
      [[0, '#4ade80'], [0.25, '#16a34a'], [0.52, '#0f766e'], [0.8, '#064e3b'], [1, '#022c22']],
      'rgba(110,231,183,0.12)',
      'rgba(6,78,59,0.2)',
      'rgba(94,234,212,0.45)',
    );
    w.planet_mat.roughness = 0.8;
    w.planet_mat.metalness = 0.04;

    const capCols = [0x38bdf8, 0xc084fc, 0xfbbf24, 0xf472b6];
    [[-2.2, 0.56, 1.5], [2.4, 0.54, 1.6], [-1.7, 0.62, 1.2], [1.85, 0.60, 1.25], [2.8, 0.62, 1.1]].forEach((pt, idx) => {
      const mush = new THREE.Group();
      const st = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16 * pt[2], 0.24 * pt[2], 0.95 * pt[2], 10),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7 }),
      );
      st.position.y = 0.45 * pt[2];
      mush.add(st);
      const col = capCols[idx % capCols.length];
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.55 * pt[2], 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35 }),
      );
      cap.position.y = 0.85 * pt[2];
      mush.add(cap);
      w.place(mush, pt[0], pt[1], 0);
      G.add(mush);
    });
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.72, flatShading: true });
    for (const pt of [[-2.65, 0.64, 2.2], [-1.3, 0.65, 1.9], [1.35, 0.65, 2.0]]) {
      const t = new THREE.Mesh(new THREE.ConeGeometry(0.72, pt[2], 5), treeMat);
      w.place(t, pt[0], pt[1], pt[2] * 0.42);
      G.add(t);
    }
    w.particles('firefly', 0xfef08a, 85, 22, 11, -8, 0.16);
  },
};
