// Escenario: Reino de Leyenda (inspirado en The Legend of Zelda).
import * as THREE from '../../vendor/three.module.js';
import { make_planet_tex } from './_shared.js';

function make_triforce_group(mat, scale = 1) {
  const g = new THREE.Group();
  const s = 0.58;
  const h = s * 0.866;
  const triShape = new THREE.Shape();
  triShape.moveTo(0, h * 0.66);
  triShape.lineTo(s * 0.5, -h * 0.34);
  triShape.lineTo(-s * 0.5, -h * 0.34);
  triShape.closePath();
  const geo = new THREE.ExtrudeGeometry(triShape, { depth: 0.14, bevelEnabled: false });
  geo.center();

  const top = new THREE.Mesh(geo, mat);
  top.position.set(0, h * 0.5, 0);
  g.add(top);

  const left = new THREE.Mesh(geo, mat);
  left.position.set(-s * 0.52, -h * 0.5, 0);
  g.add(left);

  const right = new THREE.Mesh(geo, mat);
  right.position.set(s * 0.52, -h * 0.5, 0);
  g.add(right);

  g.scale.setScalar(scale);
  return g;
}

export default {
  id: 'reino_hyrule',
  cat: 'planet',
  badge: 'Reino',
  name: 'Reino de Leyenda',
  subtitle: 'Castillo dorado, espada y Trifuerza',
  thumb: 'linear-gradient(180deg,#1d4ed8 0%,#60a5fa 32%,#fde68a 48%,#15803d 50%,#052e16 100%)',
  icon: '🗡️',
  build(w) {
    const G = w.group;
    w.sky('#3b82f6', '#93c5fd', '#fef08a', false);
    w.fog(0x3a6b4f, 28, 72);
    w.hemi.color.setHex(0xfef9c3);
    w.hemi.groundColor.setHex(0x14532d);
    w.hemi.intensity = 1.02;
    w.sun.color.setHex(0xfffbeb);
    w.sun.intensity = 1.05;
    w.accent.color.setHex(0xfacc15);
    w.accent.intensity = 1.15;
    w.beams_mat.color.setHex(0xfde68a);
    w.beams_mat.opacity = 0.5;
    w.halo_mat.color.setHex(0xfacc15);
    w.halo_mat.opacity = 0.22;

    w.planet_mat.map = make_planet_tex(
      [[0, '#4ade80'], [0.3, '#22c55e'], [0.58, '#15803d'], [0.85, '#166534'], [1, '#052e16']],
      'rgba(254,240,138,0.12)',
      'rgba(20,83,45,0.22)',
      'rgba(217,179,108,0.45)',
    );
    w.planet_mat.roughness = 0.84;
    w.planet_mat.metalness = 0.05;

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.72, flatShading: true });
    const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.85, flatShading: true });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.22, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.48, metalness: 0.82, roughness: 0.22,
    });
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.38, metalness: 0.88, roughness: 0.16,
    });
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.78, flatShading: true });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.9 });

    // Castillo real centrado al fondo del horizonte (-PI/2 = atras directo).
    const castle = new THREE.Group();
    const baseWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.35, 1.9), stoneMat);
    baseWall.position.y = 0.68;
    castle.add(baseWall);

    const keep = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.25, 1.35), stoneMat);
    keep.position.y = 1.95;
    castle.add(keep);

    const keepRoof = new THREE.Mesh(new THREE.ConeGeometry(1.22, 1.45, 4), roofMat);
    keepRoof.position.y = 3.72;
    keepRoof.rotation.y = Math.PI / 4;
    castle.add(keepRoof);

    for (const sx of [-1, 1]) {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 2.6, 8), stoneMat);
      tower.position.set(sx * 1.45, 1.3, 0.15);
      castle.add(tower);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.15, 8), roofMat);
      spire.position.set(sx * 1.45, 3.15, 0.15);
      castle.add(spire);
    }

    const crest = make_triforce_group(goldMat, 0.92);
    crest.position.set(0, 5.1, 0);
    castle.add(crest);
    w.place(castle, -Math.PI / 2, 0.54, 0);
    G.add(castle);

    // Pedestal con la Espada Maestra en el flanco izquierdo del horizonte.
    const altar = new THREE.Group();
    const step1 = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.08, 0.28, 6), darkStoneMat);
    step1.position.y = 0.14;
    altar.add(step1);
    const step2 = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.64, 0.42, 6), stoneMat);
    step2.position.y = 0.48;
    altar.add(step2);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 0.06), bladeMat);
    blade.position.y = 1.48;
    altar.add(blade);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.18), roofMat);
    guard.position.y = 2.18;
    altar.add(guard);
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.56, 8), roofMat);
    hilt.position.y = 2.52;
    altar.add(hilt);
    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), goldMat);
    pommel.position.y = 2.84;
    altar.add(pommel);
    const aura = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.045, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72 }),
    );
    aura.rotation.x = Math.PI / 2;
    aura.position.y = 0.72;
    altar.add(aura);
    w.place(altar, -2.26, 0.56, 0);
    G.add(altar);

    // Arco de ruinas sagradas y braseros dorados en el flanco derecho del horizonte.
    const arch = new THREE.Group();
    for (const sx of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.25, 0.45), darkStoneMat);
      col.position.set(sx * 0.92, 1.12, 0);
      arch.add(col);
      const brazier = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 6), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      brazier.position.set(sx * 0.92, 2.52, 0);
      arch.add(brazier);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.42, 0.55), stoneMat);
    lintel.position.y = 2.38;
    arch.add(lintel);
    const miniTri = make_triforce_group(goldMat, 0.55);
    miniTri.position.set(0, 3.05, 0);
    arch.add(miniTri);
    w.place(arch, -0.88, 0.56, 0);
    G.add(arch);

    // Pinos del bosque sagrado bordeando simetricamente la pradera trasera.
    for (const [ang, el, sc] of [
      [-2.74, 0.62, 1.1], [-1.92, 0.63, 0.95], [-1.22, 0.63, 1.0], [-0.42, 0.62, 1.12],
    ]) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.65, 6), trunkMat);
      trunk.position.y = 0.32;
      tree.add(trunk);
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.15, 6), pineMat);
      c1.position.y = 1.05;
      tree.add(c1);
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.95, 6), pineMat);
      c2.position.y = 1.65;
      tree.add(c2);
      tree.scale.setScalar(sc);
      w.place(tree, ang, el, 0);
      G.add(tree);
    }

    // Luciérnagas doradas como pequeños espíritus del bosque.
    w.particles('firefly', 0xfef08a, 95, 24, 12, -8, 0.16);
  },
};
