// Escenario: Piso de la Sala (alfombra cálida y sofá).
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function hardwood_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
  const tones = ['#a47148', '#b07d52', '#95643c', '#bc8a5f'];
  const rows = 8;
  const h = 1024 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 180;
    for (let x = -256; x < 1280; x += 320) {
      g.fillStyle = tones[(r + Math.floor(x / 320) + 10) % tones.length];
      g.fillRect(x + offset, r * h, 320, h);
      g.strokeStyle = 'rgba(62,36,16,0.28)';
      g.lineWidth = 3;
      g.strokeRect(x + offset, r * h, 320, h);
    }
    for (let k = 0; k < 14; k++) {
      g.strokeStyle = k % 2 === 0 ? 'rgba(68,39,18,0.12)' : 'rgba(245,215,176,0.12)';
      g.lineWidth = 2;
      const y = r * h + (k / 14) * h;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(1024, y + (Math.random() - 0.5) * 4);
      g.stroke();
    }
  }
  const t = finish(c, true);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}

function rug_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
  g.fillStyle = '#efe1cc';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1024; i += 8) {
    g.fillStyle = i % 16 === 0 ? 'rgba(138,94,60,0.06)' : 'rgba(255,250,242,0.12)';
    g.fillRect(0, i, 1024, 3);
    g.fillRect(i, 0, 3, 1024);
  }
  g.strokeStyle = '#c26d4f';
  g.lineWidth = 36;
  g.strokeRect(48, 48, 928, 928);
  g.strokeStyle = '#4f7769';
  g.lineWidth = 14;
  g.strokeRect(94, 94, 836, 836);
  g.strokeStyle = 'rgba(194,109,79,0.5)';
  g.lineWidth = 8;
  g.strokeRect(130, 130, 764, 764);
  g.save();
  g.translate(512, 512);
  g.strokeStyle = 'rgba(164,86,58,0.42)';
  g.lineWidth = 10;
  for (const r of [240, 330]) {
    g.beginPath();
    g.moveTo(0, -r);
    g.lineTo(r * 1.15, 0);
    g.lineTo(0, r);
    g.lineTo(-r * 1.15, 0);
    g.closePath();
    g.stroke();
  }
  g.strokeStyle = 'rgba(79,119,105,0.45)';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(0, 0, 178, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  return finish(c, true);
}

export default {
  id: 'alfombra',
  cat: 'interior',
  badge: 'Piso',
  name: 'Piso de la Sala',
  subtitle: 'Alfombra cálida y sofá',
  thumb: 'linear-gradient(180deg,#f5e6d3 0%,#e2c6a4 44%,#c26d4f 50%,#7c5032 100%)',
  icon: '🧶',
  build(w) {
    const G = w.group;
    w.sky('#fff7ed', '#ead4bb', '#b48a62', false);
    w.fog(0xdec6ab, 28, 66);
    w.hemi.color.setHex(0xfffaf0);
    w.hemi.groundColor.setHex(0x8a5d3b);
    w.hemi.intensity = 1.08;
    w.sun.color.setHex(0xffebd0);
    w.sun.intensity = 0.92;
    w.accent.color.setHex(0xffd699);
    w.accent.intensity = 0.72;

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(54, 54),
      new THREE.MeshStandardMaterial({ map: hardwood_tex(), roughness: 0.72 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = TABLE_TOP_Y - 0.08;
    G.add(floor);

    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(15.2, 0.08, 13.4),
      [
        new THREE.MeshStandardMaterial({ color: 0xc26d4f, roughness: 0.95 }),
        new THREE.MeshStandardMaterial({ color: 0xc26d4f, roughness: 0.95 }),
        new THREE.MeshStandardMaterial({ map: rug_tex(), roughness: 0.94 }),
        new THREE.MeshStandardMaterial({ color: 0x8f4e38, roughness: 0.98 }),
        new THREE.MeshStandardMaterial({ color: 0xc26d4f, roughness: 0.95 }),
        new THREE.MeshStandardMaterial({ color: 0xc26d4f, roughness: 0.95 }),
      ],
    );
    rug.position.set(0, TABLE_TOP_Y - 0.04, 0);
    G.add(rug);

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(44, 16, 0.6),
      new THREE.MeshStandardMaterial({ color: 0xf4eadc, roughness: 0.92 }),
    );
    wall.position.set(0, TABLE_TOP_Y + 7.9, -10.8);
    G.add(wall);
    const baseboard = new THREE.Mesh(
      new THREE.BoxGeometry(44, 0.75, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }),
    );
    baseboard.position.set(0, TABLE_TOP_Y + 0.3, -10.45);
    G.add(baseboard);

    const sofa = new THREE.Group();
    const fabric = new THREE.MeshStandardMaterial({ color: 0x4f7769, roughness: 0.9 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.7 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.0, 3.0), fabric);
    base.position.set(0, 0.85, 0);
    sofa.add(base);
    const back = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.3, 0.75), fabric);
    back.position.set(0, 1.9, -1.12);
    sofa.add(back);
    for (const ax of [-5.5, 5.5]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.85, 3.0), fabric);
      arm.position.set(ax, 1.35, 0);
      sofa.add(arm);
    }
    for (const [fx, fz] of [[-5.1, -1.1], [5.1, -1.1], [-5.1, 1.1], [5.1, 1.1]]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.42, 10), wood);
      foot.position.set(fx, 0.21, fz);
      sofa.add(foot);
    }
    const pillowCols = [0xd97757, 0xeab308, 0xfef3c7];
    [[-3.9, 0.22], [-0.4, -0.14], [3.8, -0.22]].forEach(([px, rot], idx) => {
      const pil = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 1.15, 0.45),
        new THREE.MeshStandardMaterial({ color: pillowCols[idx], roughness: 0.88 }),
      );
      pil.position.set(px, 1.85, -0.45);
      pil.rotation.z = rot;
      pil.rotation.x = -0.18;
      sofa.add(pil);
    });
    sofa.position.set(-0.5, TABLE_TOP_Y - 0.08, -8.4);
    G.add(sofa);

    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 4.0, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }),
    );
    winFrame.position.set(6.8, 5.2, -10.42);
    G.add(winFrame);
    const winGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(5.0, 3.4),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd }),
    );
    winGlass.position.set(6.8, 5.2, -10.28);
    G.add(winGlass);
    const curtainMat = new THREE.MeshStandardMaterial({ color: 0xf7ede0, roughness: 0.92 });
    for (const cx of [4.1, 9.5]) {
      const curt = new THREE.Mesh(new THREE.BoxGeometry(0.95, 5.2, 0.28), curtainMat);
      curt.position.set(cx, 4.8, -10.18);
      G.add(curt);
    }

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 2.5, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.72 }),
    );
    frame.position.set(-2.6, 5.2, -10.42);
    G.add(frame);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(4.1, 2.0),
      new THREE.MeshBasicMaterial({ color: 0xe8a87c }),
    );
    art.position.set(-2.6, 5.2, -10.30);
    G.add(art);

    const lamp = new THREE.Group();
    const lampBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.72, 0.14, 18),
      new THREE.MeshStandardMaterial({ color: 0xc29346, metalness: 0.72, roughness: 0.28 }),
    );
    lampBase.position.y = 0.07;
    lamp.add(lampBase);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 5.4, 10),
      new THREE.MeshStandardMaterial({ color: 0xc29346, metalness: 0.72, roughness: 0.28 }),
    );
    pole.position.y = 2.7;
    lamp.add(pole);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.98, 1.25, 20, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xfff5db,
        emissive: 0xffd080,
        emissiveIntensity: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.85,
      }),
    );
    shade.position.y = 5.4;
    lamp.add(shade);
    lamp.position.set(8.2, TABLE_TOP_Y - 0.08, -7.8);
    G.add(lamp);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.5, 1.15, 16),
      new THREE.MeshStandardMaterial({ color: 0xc26d4f, roughness: 0.85 }),
    );
    pot.position.set(-8.6, TABLE_TOP_Y + 0.5, -7.6);
    G.add(pot);
    const foliage = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x3b8c4e, roughness: 0.75 }),
    );
    foliage.position.set(-8.6, TABLE_TOP_Y + 2.0, -7.6);
    G.add(foliage);

    const sideT = new THREE.Group();
    const sTop = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.2, 0.16, 20), wood);
    sTop.position.y = 1.5;
    sideT.add(sTop);
    const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.5, 12), wood);
    sLeg.position.y = 0.75;
    sideT.add(sLeg);
    const book1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.18, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.75 }),
    );
    book1.position.set(0, 1.67, 0);
    book1.rotation.y = 0.25;
    sideT.add(book1);
    const book2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.15, 0.62),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.75 }),
    );
    book2.position.set(0.05, 1.83, -0.02);
    book2.rotation.y = -0.18;
    sideT.add(book2);
    sideT.position.set(-7.6, TABLE_TOP_Y - 0.08, -4.8);
    G.add(sideT);

    w.particles('dust', 0xffe8c2, 65, 22, 10, -8, 0.11);
  },
};
