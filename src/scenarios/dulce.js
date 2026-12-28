// Escenario: Dulce Nube.
import * as THREE from '../../vendor/three.module.js';
import { make_planet_tex } from './_shared.js';

export default {
  id: 'dulce',
  cat: 'planet',
  badge: 'Planeta',
  name: 'Dulce Nube',
  subtitle: 'Caramelo y algodón',
  thumb: 'linear-gradient(180deg,#fbcfe8 0%,#f9a8d4 48%,#fef3c7 52%,#c084fc 100%)',
  icon: '🍩',
  build(w) {
    const G = w.group;
    w.sky('#fef3c7', '#fbcfe8', '#c084fc', false);
    w.fog(0xfbcfe8, 28, 72);
    w.hemi.color.setHex(0xffffff);
    w.hemi.groundColor.setHex(0xf9a8d4);
    w.hemi.intensity = 1.05;
    w.sun.color.setHex(0xfffbeb);
    w.sun.intensity = 0.9;
    w.beams_mat.color.setHex(0xfef08a);
    w.beams_mat.opacity = 0.5;
    w.halo_mat.color.setHex(0xf472b6);
    w.halo_mat.opacity = 0.22;
    w.planet_mat.map = make_planet_tex(
      [[0, '#fef3c7'], [0.28, '#fbcfe8'], [0.58, '#f9a8d4'], [0.82, '#c084fc'], [1, '#7e22ce']],
      'rgba(255,255,255,0.28)',
      'rgba(244,114,182,0.16)',
      null,
    );
    w.planet_mat.roughness = 0.68;
    w.planet_mat.metalness = 0.02;

    w.cloud(-10.2, 5.0, -11, 1.3, 0xfff1f2);
    w.cloud(10.6, 4.2, -10.8, 1.4, 0xfef3c7);
    const candyCols = [0xf43f5e, 0x38bdf8, 0xfacc15, 0xa855f7];
    [[-2.2, 0.58], [2.3, 0.56], [-1.5, 0.64], [1.7, 0.62]].forEach((pt, idx) => {
      const pop = new THREE.Group();
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 1.3, 8),
        new THREE.MeshStandardMaterial({ color: 0xffffff }),
      );
      stick.position.y = 0.65;
      pop.add(stick);
      const head = new THREE.Mesh(
        new THREE.TorusGeometry(0.45, 0.2, 10, 20),
        new THREE.MeshStandardMaterial({ color: candyCols[idx % 4], roughness: 0.35 }),
      );
      head.position.y = 1.45;
      pop.add(head);
      w.place(pop, pt[0], pt[1], 0);
      G.add(pop);
    });
    w.particles('firefly', 0xffffff, 80, 24, 12, -10, 0.16);
  },
};
