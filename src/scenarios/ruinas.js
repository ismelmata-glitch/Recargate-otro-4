// Escenario: Ruinas Mayas.
import * as THREE from '../../vendor/three.module.js';
import { make_planet_tex } from './_shared.js';

export default {
  id: 'ruinas',
  cat: 'planet',
  badge: 'Planeta',
  name: 'Ruinas Mayas',
  subtitle: 'Piedra y antorchas',
  thumb: 'linear-gradient(180deg,#14532d 0%,#3f6212 45%,#a8a29e 52%,#f59e0b 100%)',
  icon: '🗿',
  build(w) {
    const G = w.group;
    w.sky('#bbf7d0', '#166534', '#052e16', false);
    w.fog(0x14532d, 26, 68);
    w.hemi.color.setHex(0xfef08a);
    w.hemi.groundColor.setHex(0x14532d);
    w.hemi.intensity = 0.95;
    w.sun.color.setHex(0xffedd5);
    w.sun.intensity = 0.95;
    w.accent.color.setHex(0xf59e0b);
    w.accent.intensity = 1.1;
    w.beams_mat.color.setHex(0xfde047);
    w.beams_mat.opacity = 0.45;
    w.halo_mat.color.setHex(0x4ade80);
    w.halo_mat.opacity = 0.2;
    w.planet_mat.map = make_planet_tex(
      [[0, '#a8a29e'], [0.28, '#57534e'], [0.55, '#3f6212'], [0.82, '#166534'], [1, '#052e16']],
      'rgba(250,204,21,0.12)',
      'rgba(20,83,45,0.25)',
      'rgba(168,162,158,0.45)',
    );
    w.planet_mat.roughness = 0.88;
    w.planet_mat.metalness = 0.04;

    const ruinsMat = new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.9, flatShading: true });
    for (const pt of [[-2.1, 0.58], [2.2, 0.56]]) {
      const pyr = new THREE.Group();
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.6, 2.1), ruinsMat);
      b1.position.y = 0.3;
      pyr.add(b1);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.6, 1.4), ruinsMat);
      b2.position.y = 0.9;
      pyr.add(b2);
      const b3 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.8), ruinsMat);
      b3.position.y = 1.45;
      pyr.add(b3);
      w.place(pyr, pt[0], pt[1], 0);
      G.add(pyr);
    }
    // Antorchas a los pies de cada piramide: la llama es lo unico que da calor
    // a una ladera tan verde.
    for (const pt of [[-1.75, 0.52], [2.55, 0.5]]) {
      const torch = new THREE.Group();
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.13, 1.5, 8),
        new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9 }),
      );
      post.position.y = 0.75;
      torch.add(post);
      const fire = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.6, 8),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
      );
      fire.position.y = 1.72;
      torch.add(fire);
      w.place(torch, pt[0], pt[1], 0);
      G.add(torch);
    }
    w.particles('firefly', 0xfbbf24, 90, 24, 12, -8, 0.16);
  },
};
