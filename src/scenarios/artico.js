// Escenario: Glaciar Ártico.
import * as THREE from '../../vendor/three.module.js';
import { make_planet_tex } from './_shared.js';

export default {
  id: 'artico',
  cat: 'planet',
  badge: 'Planeta',
  name: 'Glaciar Ártico',
  subtitle: 'Auroras y nieve',
  thumb: 'linear-gradient(180deg,#6366f1 0%,#67e8f9 48%,#e0f2fe 49%,#38bdf8 100%)',
  icon: '❄️',
  build(w) {
    const G = w.group;
    w.sky('#bae6fd', '#6366f1', '#1e1b4b', true);
    w.fog(0x7dd3fc, 28, 72);
    w.hemi.color.setHex(0xe0f2fe);
    w.hemi.groundColor.setHex(0x38bdf8);
    w.hemi.intensity = 1.05;
    w.sun.color.setHex(0xffffff);
    w.sun.intensity = 0.9;
    w.beams_mat.color.setHex(0xa5f3fc);
    w.beams_mat.opacity = 0.42;
    w.halo_mat.color.setHex(0x38bdf8);
    w.halo_mat.opacity = 0.25;
    w.aurora.visible = true;
    w.planet_mat.map = make_planet_tex(
      [[0, '#f8fafc'], [0.32, '#e0f2fe'], [0.58, '#7dd3fc'], [0.82, '#0284c7'], [1, '#0c4a6e']],
      'rgba(255,255,255,0.2)',
      'rgba(56,189,248,0.16)',
      'rgba(255,255,255,0.65)',
    );
    w.planet_mat.roughness = 0.42;
    w.planet_mat.metalness = 0.08;

    const iceMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.18,
      roughness: 0.15,
      metalness: 0.12,
      transparent: true,
      opacity: 0.88,
      flatShading: true,
    });
    for (const pt of [[-2.35, 0.58, 2.5], [-1.95, 0.64, 1.8], [2.45, 0.56, 2.6], [2.0, 0.64, 1.7], [0, 0.66, 1.9]]) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.62, pt[2], 5), iceMat);
      w.place(sp, pt[0], pt[1], pt[2] * 0.42);
      G.add(sp);
    }
    const igloo = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 }),
    );
    w.place(igloo, -1.38, 0.58, 0);
    G.add(igloo);
    w.particles('snow', 0xffffff, 130, 26, 14, -10, 0.15);
  },
};
