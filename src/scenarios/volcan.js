// Escenario: Reino Volcánico.
import * as THREE from '../../vendor/three.module.js';
import { make_planet_tex } from './_shared.js';

export default {
  id: 'volcan',
  cat: 'planet',
  badge: 'Planeta',
  name: 'Reino Volcánico',
  subtitle: 'Lava y obsidiana',
  thumb: 'linear-gradient(180deg,#450a0a 0%,#ea580c 48%,#292524 49%,#dc2626 100%)',
  icon: '🌋',
  build(w) {
    const G = w.group;
    w.sky('#fb923c', '#991b1b', '#1c1917', false);
    w.fog(0x450a0a, 24, 65);
    w.hemi.color.setHex(0xfdba74);
    w.hemi.groundColor.setHex(0x7c2d12);
    w.hemi.intensity = 0.9;
    w.sun.color.setHex(0xff7849);
    w.sun.intensity = 0.95;
    w.accent.color.setHex(0xff4500);
    w.accent.intensity = 1.3;
    w.beams_mat.color.setHex(0xf97316);
    w.beams_mat.opacity = 0.55;
    w.halo_mat.color.setHex(0xef4444);
    w.halo_mat.opacity = 0.28;
    w.planet_mat.map = make_planet_tex(
      [[0, '#44403c'], [0.3, '#292524'], [0.6, '#1c1917'], [0.85, '#7f1d1d'], [1, '#450a0a']],
      'rgba(234,88,12,0.16)',
      'rgba(28,25,23,0.28)',
      '#ff6b00',
    );
    w.planet_mat.roughness = 0.88;
    w.planet_mat.metalness = 0.08;

    const rockMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9, flatShading: true });
    const lavaMat = new THREE.MeshBasicMaterial({ color: 0xff5a00 });
    for (const pt of [[-2.1, 0.60, 2.3], [2.25, 0.58, 2.4]]) {
      const v = new THREE.Group();
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 1.05, pt[2], 7), rockMat);
      cone.position.y = pt[2] * 0.45;
      v.add(cone);
      const crater = new THREE.Mesh(new THREE.CircleGeometry(0.36, 10), lavaMat);
      crater.rotation.x = -Math.PI / 2;
      crater.position.y = pt[2] * 0.9 + 0.02;
      v.add(crater);
      w.place(v, pt[0], pt[1], 0);
      G.add(v);
    }
    for (const pt of [[-2.6, 0.56, 1.9], [2.7, 0.54, 1.8], [-1.35, 0.64, 1.5], [1.4, 0.64, 1.6]]) {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.42, pt[2], 5), rockMat);
      w.place(spire, pt[0], pt[1], pt[2] * 0.42);
      G.add(spire);
    }
    w.particles('ember', 0xff8c00, 110, 22, 12, -8, 0.16);
  },
};
