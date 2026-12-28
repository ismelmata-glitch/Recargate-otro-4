// Escenario: Isla Clásica (planeta por defecto).
// Copia este archivo como plantilla para crear un escenario nuevo.
import * as THREE from '../../vendor/three.module.js';
import { make_planet_tex } from './_shared.js';

export default {
  id: 'clasico',
  cat: 'planet',
  badge: 'Planeta',
  name: 'Isla Clásica',
  subtitle: 'Cielo azul y praderas',
  thumb: 'linear-gradient(180deg,#38bdf8 0%,#93e5ff 48%,#84cc16 49%,#22c55e 100%)',
  icon: '🌴',
  build(w) {
    const G = w.group;
    w.sky('#96ebff', '#2da8ff', '#0b68d4', false);
    w.fog(0x52c4ff, 28, 72);
    w.hemi.color.setHex(0xe4f7ff);
    w.hemi.groundColor.setHex(0x4ca61e);
    w.hemi.intensity = 0.92;
    w.sun.color.setHex(0xfff8dc);
    w.sun.intensity = 0.92;
    w.beams_mat.color.setHex(0xfff8b5);
    w.beams_mat.opacity = 0.85;
    w.halo_mat.color.setHex(0x7dd3fc);
    w.halo_mat.opacity = 0.16;
    w.planet_mat.map = make_planet_tex(
      [[0, '#d2e62e'], [0.22, '#98cc24'], [0.46, '#3ea833'], [0.7, '#24782b'], [1, '#0b4d9c']],
      'rgba(255,248,110,0.14)',
      'rgba(35,135,25,0.14)',
      null,
    );
    w.planet_mat.roughness = 0.78;
    w.planet_mat.metalness = 0.02;

    w.cloud(-10.5, 5.2, -11.2, 1.25);
    w.cloud(11.0, 4.4, -10.8, 1.45);
    w.cloud(-13.2, 0.4, -7.2, 1.0);
    w.cloud(13.5, 0.8, -6.5, 1.05);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd9cb9e, roughness: 0.9 });
    for (const pt of [[-2.2, 0.44], [2.1, 0.42], [-0.5, 0.34]]) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.46), stoneMat);
      w.place(slab, pt[0], pt[1], 0.02);
      G.add(slab);
    }
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x3ea82b, roughness: 0.68, flatShading: true });
    for (const pt of [[-2.35, 0.58, 2.1], [2.65, 0.54, 2.3], [-2.8, 0.68, 1.4], [2.25, 0.64, 1.5]]) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.66, pt[2], 4), pineMat);
      w.place(cone, pt[0], pt[1], pt[2] * 0.42);
      G.add(cone);
    }
    const temple = new THREE.Group();
    const tBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.95, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xdfd0a6, roughness: 0.8 }),
    );
    tBody.position.y = 0.48;
    temple.add(tBody);
    const tRoof = new THREE.Mesh(
      new THREE.ConeGeometry(1.65, 0.74, 4),
      new THREE.MeshStandardMaterial({ color: 0xcab47a, roughness: 0.75 }),
    );
    tRoof.rotation.y = Math.PI / 4;
    tRoof.position.y = 1.28;
    temple.add(tRoof);
    w.place(temple, -1.78, 0.54, 0);
    G.add(temple);

    const towerMat = new THREE.MeshStandardMaterial({ color: 0x2c8be0, roughness: 0.5, transparent: true, opacity: 0.76 });
    for (let i = -3; i <= 3; i++) {
      const h = 2.4 + (Math.abs(i) % 2) * 1.2 + (i === 0 ? 0.7 : 0);
      const tw = new THREE.Mesh(new THREE.BoxGeometry(1.1, h, 1.1), towerMat);
      w.place(tw, -Math.PI / 2 + i * 0.22, 0.66, h * 0.4);
      G.add(tw);
    }
  },
};
