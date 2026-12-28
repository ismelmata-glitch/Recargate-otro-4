// Escenario: Galaxia Neón.
import * as THREE from '../../vendor/three.module.js';
import { make_planet_tex } from './_shared.js';

export default {
  id: 'espacio',
  cat: 'planet',
  badge: 'Planeta',
  name: 'Galaxia Neón',
  subtitle: 'Anillos y nebulosa',
  thumb: 'linear-gradient(180deg,#0f172a 0%,#6d28d9 48%,#22d3ee 52%,#1e1b4b 100%)',
  icon: '🪐',
  build(w) {
    const G = w.group;
    w.sky('#4c1d95', '#1e1b4b', '#020617', true);
    w.fog(null);
    w.hemi.color.setHex(0xc4b5fd);
    w.hemi.groundColor.setHex(0x0891b2);
    w.hemi.intensity = 0.95;
    w.sun.color.setHex(0xe0f2fe);
    w.sun.intensity = 0.9;
    w.accent.color.setHex(0x22d3ee);
    w.accent.intensity = 1.2;
    w.beams_mat.color.setHex(0xc084fc);
    w.beams_mat.opacity = 0.36;
    w.halo_mat.color.setHex(0x22d3ee);
    w.halo_mat.opacity = 0.3;
    w.ring.visible = true;
    w.planet_mat.map = make_planet_tex(
      [[0, '#312e81'], [0.32, '#1e1b4b'], [0.6, '#0f172a'], [0.82, '#155e75'], [1, '#020617']],
      'rgba(34,211,238,0.14)',
      'rgba(232,121,249,0.14)',
      '#22d3ee',
    );
    w.planet_mat.roughness = 0.35;
    w.planet_mat.metalness = 0.35;

    const cryCols = [0x22d3ee, 0xe879f9, 0x818cf8];
    [[-2.2, 0.58, 1.8], [2.3, 0.58, 1.9], [-1.5, 0.64, 1.4], [1.6, 0.64, 1.4]].forEach((pt, idx) => {
      const c = cryCols[idx % 3];
      const cry = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.45, roughness: 0.15, metalness: 0.5 }),
      );
      cry.scale.set(0.75, pt[2], 0.75);
      w.place(cry, pt[0], pt[1], pt[2] * 0.48);
      G.add(cry);
    });
    w.particles('star', 0x67e8f9, 150, 34, 18, -14, 0.18);
  },
};
