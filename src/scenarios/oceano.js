// Escenario: Océano Coral.
import * as THREE from '../../vendor/three.module.js';
import { make_planet_tex } from './_shared.js';

export default {
  id: 'oceano',
  cat: 'planet',
  badge: 'Planeta',
  name: 'Océano Coral',
  subtitle: 'Arrecifes y burbujas',
  thumb: 'linear-gradient(180deg,#0369a1 0%,#06b6d4 48%,#0d9488 52%,#f472b6 100%)',
  icon: '🐠',
  build(w) {
    const G = w.group;
    w.sky('#0284c7', '#06b6d4', '#083344', false);
    w.fog(0x0891b2, 24, 66);
    w.hemi.color.setHex(0xa5f3fc);
    w.hemi.groundColor.setHex(0x0d9488);
    w.hemi.intensity = 1.0;
    w.sun.color.setHex(0xe0f2fe);
    w.sun.intensity = 0.85;
    w.accent.color.setHex(0x22d3ee);
    w.accent.intensity = 0.9;
    w.beams_mat.color.setHex(0x67e8f9);
    w.beams_mat.opacity = 0.45;
    w.halo_mat.color.setHex(0x22d3ee);
    w.halo_mat.opacity = 0.25;
    w.planet_mat.map = make_planet_tex(
      [[0, '#2dd4bf'], [0.3, '#06b6d4'], [0.6, '#0284c7'], [0.85, '#0369a1'], [1, '#082f49']],
      'rgba(103,232,249,0.18)',
      'rgba(8,51,68,0.18)',
      'rgba(240,253,250,0.28)',
    );
    w.planet_mat.roughness = 0.35;
    w.planet_mat.metalness = 0.12;

    const coralCols = [0xf472b6, 0xfb923c, 0xa855f7, 0x34d399];
    [[-2.2, 0.56, 1.8], [2.3, 0.56, 1.9], [-1.5, 0.62, 1.4], [1.6, 0.62, 1.5], [2.7, 0.62, 1.3]].forEach((pt, idx) => {
      const coral = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.45 * pt[2], 0),
        new THREE.MeshStandardMaterial({ color: coralCols[idx % 4], roughness: 0.65 }),
      );
      coral.scale.set(0.7, 1.3, 0.7);
      w.place(coral, pt[0], pt[1], pt[2] * 0.4);
      G.add(coral);
    });
    w.particles('ember', 0xe0f2fe, 110, 26, 14, -10, 0.17);
  },
};
