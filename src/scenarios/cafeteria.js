// Escenario: Cafetería Europea.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, lienzo, finish } from './_shared.js';

function marble_bistro_tex() {
  const c = lienzo(1024, 1024);
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(440, 420, 40, 512, 512, 540);
  gr.addColorStop(0, '#fcfaf5');
  gr.addColorStop(0.75, '#f0ebe1');
  gr.addColorStop(1, '#dfd7ca');
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 36; i++) {
    g.strokeStyle = i % 3 === 0 ? 'rgba(130,124,116,0.16)' : 'rgba(170,158,144,0.10)';
    g.lineWidth = 1.5 + Math.random() * 5;
    let x = Math.random() * 1024;
    let y = Math.random() * 1024;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += (Math.random() - 0.35) * 180;
      y += (Math.random() - 0.45) * 120;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.strokeStyle = 'rgba(202,154,68,0.78)';
  g.lineWidth = 18;
  g.beginPath();
  g.arc(512, 512, 476, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(120,86,42,0.28)';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(512, 512, 434, 0, Math.PI * 2);
  g.stroke();
  return finish(c, true);
}

function checker_floor_tex() {
  const c = lienzo(512, 512);
  const g = c.getContext('2d');
  const s = 64;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? '#efe7d8' : '#3d2f28';
      g.fillRect(x * s, y * s, s, s);
    }
  }
  const t = finish(c, true);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
}

function chalkboard_tex() {
  const c = lienzo(512, 256);
  const g = c.getContext('2d');
  g.fillStyle = '#1f2924';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(255,248,220,0.45)';
  g.lineWidth = 4;
  g.strokeRect(16, 16, 480, 224);
  g.fillStyle = '#fef3c7';
  g.font = 'bold 42px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText('CAFÉ & CARTAS', 256, 68);
  g.font = '600 22px system-ui, sans-serif';
  g.fillStyle = 'rgba(254,243,199,0.82)';
  g.fillText('Espresso · Latte · Croissant', 256, 120);
  g.fillText('Cappuccino · Matcha · Mocha', 256, 162);
  g.fillStyle = '#fbbf24';
  g.fillText('★  Abierto hoy  ★', 256, 206);
  return finish(c, true);
}

export default {
  id: 'cafeteria',
  cat: 'interior',
  badge: 'Café',
  name: 'Cafetería Europea',
  subtitle: 'Mármol, latte y vitrina',
  thumb: 'linear-gradient(180deg,#fde68a 0%,#d6a26f 42%,#f8fafc 46%,#92400e 100%)',
  icon: '🥐',
  build(w) {
    const G = w.group;
    w.sky('#fef3c7', '#e5b887', '#6c3e20', false);
    w.fog(0xdab894, 26, 62);
    w.hemi.color.setHex(0xfff9eb);
    w.hemi.groundColor.setHex(0x6b4226);
    w.hemi.intensity = 1.05;
    w.sun.color.setHex(0xffe7ba);
    w.sun.intensity = 0.96;
    w.accent.color.setHex(0xffc966);
    w.accent.intensity = 0.92;

    const cafeFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(52, 52),
      new THREE.MeshStandardMaterial({ map: checker_floor_tex(), roughness: 0.6 }),
    );
    cafeFloor.rotation.x = -Math.PI / 2;
    cafeFloor.position.y = TABLE_TOP_Y - 4.3;
    G.add(cafeFloor);

    const bistroTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.48, 0.34, 56),
      [
        new THREE.MeshStandardMaterial({ color: 0xc29346, metalness: 0.78, roughness: 0.25 }),
        new THREE.MeshStandardMaterial({ map: marble_bistro_tex(), roughness: 0.32, metalness: 0.05 }),
        new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.8 }),
      ],
    );
    bistroTop.position.set(0, TABLE_TOP_Y - 0.17, 0);
    G.add(bistroTop);
    const brassTrim = new THREE.Mesh(
      new THREE.TorusGeometry(6.56, 0.09, 12, 56),
      new THREE.MeshStandardMaterial({ color: 0xd4a24c, metalness: 0.8, roughness: 0.22 }),
    );
    brassTrim.rotation.x = Math.PI / 2;
    brassTrim.position.set(0, TABLE_TOP_Y - 0.06, 0);
    G.add(brassTrim);
    const bistroPed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.62, 4.1, 16),
      new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.65, roughness: 0.38 }),
    );
    bistroPed.position.set(0, TABLE_TOP_Y - 2.25, 0);
    G.add(bistroPed);

    const ceramic = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.42, 0.08, 20), ceramic);
    saucer.position.set(-4.6, TABLE_TOP_Y + 0.04, -3.5);
    G.add(saucer);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.48, 20), ceramic);
    cup.position.set(-4.6, TABLE_TOP_Y + 0.31, -3.5);
    G.add(cup);
    const coffee = new THREE.Mesh(
      new THREE.CircleGeometry(0.31, 18),
      new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.35 }),
    );
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.set(-4.6, TABLE_TOP_Y + 0.56, -3.5);
    G.add(coffee);

    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, 0.07, 20), ceramic);
    plate.position.set(4.5, TABLE_TOP_Y + 0.035, -3.6);
    G.add(plate);
    const croissant = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.13, 10, 16, Math.PI * 1.15),
      new THREE.MeshStandardMaterial({ color: 0xd98a2b, roughness: 0.68 }),
    );
    croissant.rotation.x = Math.PI / 2;
    croissant.rotation.z = -0.3;
    croissant.position.set(4.5, TABLE_TOP_Y + 0.18, -3.6);
    G.add(croissant);

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(42, 16, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.88 }),
    );
    backWall.position.set(0, 3.2, -10.5);
    G.add(backWall);

    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 3.2, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x3e2112, roughness: 0.72 }),
    );
    boardFrame.position.set(-2.6, 5.1, -10.12);
    G.add(boardFrame);
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(6.1, 2.75),
      new THREE.MeshBasicMaterial({ map: chalkboard_tex() }),
    );
    board.position.set(-2.6, 5.1, -9.98);
    G.add(board);

    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 4.2, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x3e2112, roughness: 0.7 }),
    );
    winFrame.position.set(6.2, 4.6, -10.12);
    G.add(winFrame);
    const winSky = new THREE.Mesh(
      new THREE.PlaneGeometry(5.0, 3.6),
      new THREE.MeshBasicMaterial({ color: 0xfde68a }),
    );
    winSky.position.set(6.2, 4.6, -9.98);
    G.add(winSky);

    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(15.5, 2.5, 2.3),
      new THREE.MeshStandardMaterial({ color: 0x3d2415, roughness: 0.78 }),
    );
    counter.position.set(-1.5, TABLE_TOP_Y - 1.15, -8.3);
    G.add(counter);
    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(15.8, 0.2, 2.6),
      new THREE.MeshStandardMaterial({ color: 0xf3eee6, roughness: 0.3 }),
    );
    counterTop.position.set(-1.5, TABLE_TOP_Y + 0.18, -8.3);
    G.add(counterTop);

    const espBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.45, 1.25),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.45, roughness: 0.28 }),
    );
    espBody.position.set(-4.8, TABLE_TOP_Y + 0.98, -8.2);
    G.add(espBody);
    const espTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.18, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xd4a24c, metalness: 0.78, roughness: 0.22 }),
    );
    espTop.position.set(-4.8, TABLE_TOP_Y + 1.76, -8.2);
    G.add(espTop);

    const dome = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.15, 1.5),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.38, roughness: 0.1, metalness: 0.1 }),
    );
    dome.position.set(1.6, TABLE_TOP_Y + 0.85, -8.2);
    G.add(dome);
    for (const px of [0.8, 1.6, 2.4]) {
      const pastry = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xd98a2b, roughness: 0.7 }),
      );
      pastry.scale.set(1.2, 0.75, 1);
      pastry.position.set(px, TABLE_TOP_Y + 0.48, -8.2);
      G.add(pastry);
    }

    for (const lx of [-5.2, 0, 5.2]) {
      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 3.0, 8),
        new THREE.MeshStandardMaterial({ color: 0x1f2937 }),
      );
      cord.position.set(lx, 7.2, -6.2);
      G.add(cord);
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.48, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xfff3c4 }),
      );
      globe.position.set(lx, 5.6, -6.2);
      G.add(globe);
    }

    w.particles('dust', 0xffe4a0, 65, 22, 10, -8, 0.13);
  },
};
