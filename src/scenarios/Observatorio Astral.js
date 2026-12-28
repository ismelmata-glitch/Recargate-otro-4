// Escenario: Observatorio Astral.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, add_rivets, finish } from './_shared.js';

function observatorio_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);

  // Fondo radial azul medianoche
  const bg = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#1e3a8a');
  bg.addColorStop(0.58, '#172554');
  bg.addColorStop(1, '#020617');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);

  // Anillos de declinación discontinuos
  g.strokeStyle = 'rgba(251,191,36,0.22)';
  g.lineWidth = 2;
  g.setLineDash([10, 14]);
  for (const r of [240, 320]) {
    g.beginPath();
    g.arc(512, 512, r, 0, Math.PI * 2);
    g.stroke();
  }
  g.setLineDash([]);

  // Meridianos radiales (12 divisiones)
  g.strokeStyle = 'rgba(147,197,253,0.2)';
  g.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(512 + Math.cos(a) * 165, 512 + Math.sin(a) * 165);
    g.lineTo(512 + Math.cos(a) * 446, 512 + Math.sin(a) * 446);
    g.stroke();
  }

  // Constelaciones en los 4 cuadrantes (radio 255–365)
  const constelaciones = [
    [[0.25, 255], [0.42, 310], [0.65, 290], [0.82, 355]],
    [[1.85, 265], [2.05, 330], [2.32, 305], [2.52, 360]],
    [[3.35, 270], [3.58, 325], [3.82, 285], [4.05, 350]],
    [[4.9, 260], [5.12, 315], [5.38, 295], [5.62, 365]],
  ];
  for (const grupo of constelaciones) {
    g.strokeStyle = 'rgba(191,219,254,0.45)';
    g.lineWidth = 2;
    g.beginPath();
    grupo.forEach(([ang, rad], idx) => {
      const px = 512 + Math.cos(ang) * rad;
      const py = 512 + Math.sin(ang) * rad;
      if (idx === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    });
    g.stroke();

    g.fillStyle = '#fef3c7';
    for (const [ang, rad] of grupo) {
      g.beginPath();
      g.arc(512 + Math.cos(ang) * rad, 512 + Math.sin(ang) * rad, 4.5, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Rosa de los vientos central (sutil para no estorbar las piezas)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? 150 : 95;
    g.fillStyle = i % 2 === 0 ? 'rgba(251,191,36,0.28)' : 'rgba(147,197,253,0.22)';
    g.beginPath();
    g.moveTo(512, 512);
    g.lineTo(512 + Math.cos(a - 0.22) * 34, 512 + Math.sin(a - 0.22) * 34);
    g.lineTo(512 + Math.cos(a) * len, 512 + Math.sin(a) * len);
    g.lineTo(512 + Math.cos(a + 0.22) * 34, 512 + Math.sin(a + 0.22) * 34);
    g.closePath();
    g.fill();
  }

  // Marcas de grado en el borde exterior
  for (let d = 0; d < 360; d += 5) {
    const a = (d * Math.PI) / 180;
    const major = d % 30 === 0;
    const r0 = major ? 416 : 428;
    g.strokeStyle = major ? '#fde68a' : 'rgba(251,191,36,0.5)';
    g.lineWidth = major ? 4 : 2;
    g.beginPath();
    g.moveTo(512 + Math.cos(a) * r0, 512 + Math.sin(a) * r0);
    g.lineTo(512 + Math.cos(a) * 444, 512 + Math.sin(a) * 444);
    g.stroke();
  }

  // Aros de latón y zafiro
  g.strokeStyle = '#f59e0b';
  g.lineWidth = 14;
  g.beginPath();
  g.arc(512, 512, 468, 0, Math.PI * 2);
  g.stroke();

  g.strokeStyle = '#fde68a';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(512, 512, 446, 0, Math.PI * 2);
  g.stroke();

  g.strokeStyle = 'rgba(147,197,253,0.42)';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(512, 512, 395, 0, Math.PI * 2);
  g.stroke();

  g.strokeStyle = 'rgba(251,191,36,0.45)';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(512, 512, 165, 0, Math.PI * 2);
  g.stroke();

  return finish(c, true);
}

export default {
  id: 'observatorio',
  cat: 'interior',
  badge: 'Mesa',
  name: 'Observatorio Astral',
  subtitle: 'Carta celeste y bronce dorado',
  thumb: 'linear-gradient(180deg,#020617 0%,#172554 48%,#1e3a8a 68%,#d97706 100%)',
  icon: '🔭',
  build(w) {
    const G = w.group;
    w.sky('#0f172a', '#1e3a8a', '#020617', true);
    w.fog(null);
    w.hemi.color.setHex(0x93c5fd);
    w.hemi.groundColor.setHex(0xb45309);
    w.hemi.intensity = 0.95;
    w.sun.color.setHex(0xfef3c7);
    w.sun.intensity = 0.9;
    w.accent.color.setHex(0xf59e0b);
    w.accent.intensity = 1.25;

    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.78,
      metalness: 0.15,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.78,
      roughness: 0.28,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.85,
      roughness: 0.22,
    });

    // Mesa circular de carta celeste
    const obsTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.55, 6.25, 0.42, 36),
      [
        new THREE.MeshStandardMaterial({ color: 0x2c1b12, metalness: 0.25, roughness: 0.65 }),
        new THREE.MeshStandardMaterial({ map: observatorio_tex(), roughness: 0.42, metalness: 0.28 }),
        new THREE.MeshStandardMaterial({ color: 0x0f172a }),
      ],
    );
    obsTop.position.set(0, TABLE_TOP_Y - 0.21, 0);
    G.add(obsTop);

    // Pedestal inferior
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 4.4, 1.5, 20),
      stoneMat,
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.17, 0);
    G.add(pedestal);

    // Bisel de bronce y remaches instanciados bajo TABLE_TOP_Y
    const obsRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.58, 0.1, 8, 40),
      brassMat,
    );
    obsRim.rotation.x = Math.PI / 2;
    obsRim.position.set(0, TABLE_TOP_Y - 0.13, 0);
    G.add(obsRim);

    add_rivets(G, 12, 6.58, TABLE_TOP_Y - 0.05, 0.045, goldMat);

    // Arco de cúpula del observatorio al fondo
    const domeArch = new THREE.Mesh(
      new THREE.TorusGeometry(8.8, 0.22, 8, 32, Math.PI),
      stoneMat,
    );
    domeArch.position.set(0, TABLE_TOP_Y - 1.5, -10.2);
    G.add(domeArch);

    const archTrim = new THREE.Mesh(
      new THREE.TorusGeometry(8.45, 0.055, 6, 32, Math.PI),
      brassMat,
    );
    archTrim.position.set(0, TABLE_TOP_Y - 1.5, -10.1);
    G.add(archTrim);

    // Esfera armilar colgando del arco
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 2.25, 6),
      brassMat,
    );
    rod.position.set(0, TABLE_TOP_Y + 5.975, -10.2);
    G.add(rod);

    const armRings = [
      { r: 1.85, t: 0.06, mat: brassMat, rot: [0.35, 0.2, 0] },
      { r: 1.5, t: 0.055, mat: goldMat, rot: [Math.PI / 2.6, -0.5, 0.3] },
      { r: 1.15, t: 0.05, mat: new THREE.MeshBasicMaterial({ color: 0xfde68a }), rot: [-0.4, Math.PI / 3, 0.5] },
    ];
    for (const cfg of armRings) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, cfg.t, 8, 28), cfg.mat);
      ring.position.set(0, TABLE_TOP_Y + 3.0, -10.2);
      ring.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      G.add(ring);
    }

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    core.position.set(0, TABLE_TOP_Y + 3.0, -10.2);
    G.add(core);

    // Columnas laterales con faroles astrales (geometrías compartidas)
    const plinthGeo = new THREE.BoxGeometry(2.3, 0.7, 2.0);
    const shaftGeo = new THREE.CylinderGeometry(0.62, 0.74, 4.3, 12);
    const collarGeo = new THREE.TorusGeometry(1, 0.055, 6, 16);
    const capGeo = new THREE.BoxGeometry(1.9, 0.36, 1.8);
    const cupGeo = new THREE.CylinderGeometry(0.28, 0.36, 0.18, 10);
    const orbGeo = new THREE.SphereGeometry(0.36, 12, 10);
    const haloGeo = new THREE.TorusGeometry(0.56, 0.045, 6, 20);

    for (const mx of [-8.2, 8.2]) {
      const plinth = new THREE.Mesh(plinthGeo, stoneMat);
      plinth.position.set(mx, TABLE_TOP_Y - 1.15, -8.5);
      G.add(plinth);

      const shaft = new THREE.Mesh(shaftGeo, stoneMat);
      shaft.position.set(mx, TABLE_TOP_Y + 1.35, -8.5);
      G.add(shaft);

      for (const cy of [-0.55, 1.35, 3.35]) {
        const collarR = 0.74 - 0.12 * ((cy + 0.8) / 4.3) + 0.02;
        const collar = new THREE.Mesh(collarGeo, brassMat);
        collar.scale.set(collarR, collarR, 1);
        collar.rotation.x = Math.PI / 2;
        collar.position.set(mx, TABLE_TOP_Y + cy, -8.5);
        G.add(collar);
      }

      const cap = new THREE.Mesh(capGeo, stoneMat);
      cap.position.set(mx, TABLE_TOP_Y + 3.68, -8.5);
      G.add(cap);

      const cup = new THREE.Mesh(cupGeo, brassMat);
      cup.position.set(mx, TABLE_TOP_Y + 3.95, -8.5);
      G.add(cup);

      const orb = new THREE.Mesh(
        orbGeo,
        new THREE.MeshBasicMaterial({ color: mx < 0 ? 0x93c5fd : 0xfde68a }),
      );
      orb.position.set(mx, TABLE_TOP_Y + 4.34, -8.5);
      G.add(orb);

      const halo = new THREE.Mesh(haloGeo, goldMat);
      halo.position.set(mx, TABLE_TOP_Y + 4.34, -8.5);
      halo.rotation.set(Math.PI / 3, mx < 0 ? 0.45 : -0.45, 0);
      G.add(halo);
    }

    w.particles('star', 0xfde68a, 120, 32, 14, -12, 0.16);
  },
};