// Escenario: Desierto Dorado.
import * as THREE from '../../vendor/three.module.js';
import { make_planet_tex } from './_shared.js';

export default {
  id: 'desierto',
  cat: 'planet',
  badge: 'Planeta',
  name: 'Desierto Dorado',
  subtitle: 'Pirámides y dunas',
  thumb: 'linear-gradient(180deg,#f97316 0%,#fdba74 48%,#eab308 49%,#b45309 100%)',
  icon: '🏜️',
  build(w) {
    const G = w.group;
    w.sky('#fde68a', '#fb923c', '#7c2d12', false);
    w.fog(0xfb923c, 26, 70);
    w.hemi.color.setHex(0xffedd5);
    w.hemi.groundColor.setHex(0xb45309);
    w.hemi.intensity = 1.0;
    w.sun.color.setHex(0xffdf80);
    w.sun.intensity = 1.0;
    w.beams_mat.color.setHex(0xffb703);
    w.beams_mat.opacity = 0.78;
    w.halo_mat.color.setHex(0xf59e0b);
    w.halo_mat.opacity = 0.22;
    w.planet_mat.map = make_planet_tex(
      [[0, '#fde047'], [0.24, '#eab308'], [0.52, '#d97706'], [0.78, '#92400e'], [1, '#451a03']],
      'rgba(255,240,180,0.16)',
      'rgba(180,83,9,0.18)',
      null,
    );
    w.planet_mat.roughness = 0.92;
    w.planet_mat.metalness = 0.0;

    w.cloud(-10, 4.8, -11, 1.2, 0xffedd5);
    w.cloud(10.5, 4.1, -11, 1.35, 0xfed7aa);
    const pyrMat = new THREE.MeshStandardMaterial({ color: 0xe6b566, roughness: 0.85, flatShading: true });
    for (const pt of [[-1.8, 0.62, 2.3, 1.6], [-1.35, 0.66, 1.6, 1.2], [2.15, 0.62, 2.1, 1.5]]) {
      const pyr = new THREE.Mesh(new THREE.ConeGeometry(pt[3], pt[2], 4), pyrMat);
      w.place(pyr, pt[0], pt[1], pt[2] * 0.42);
      pyr.rotateY(Math.PI / 4);
      G.add(pyr);
    }
    const cacMat = new THREE.MeshStandardMaterial({ color: 0x3f8f29, roughness: 0.8 });
    for (const pt of [[-2.5, 0.56], [2.7, 0.52], [-0.4, 0.62], [0.45, 0.58]]) {
      const c = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.2, 8), cacMat);
      stem.position.y = 0.6;
      c.add(stem);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.55, 8), cacMat);
      arm.position.set(0.28, 0.72, 0);
      arm.rotation.z = -0.8;
      c.add(arm);
      w.place(c, pt[0], pt[1], 0);
      G.add(c);
    }
    w.particles('dust', 0xffe4b5, 90, 24, 12, -10, 0.14);
  },
};
