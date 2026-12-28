// Escenario: Planeta Tierra 3D.
// Océanos azules profundos, continentes verdes y dorados, atmósfera celeste y nubes flotantes.
import * as THREE from '../../vendor/three.module.js';
import { scaled_canvas, finish } from './_shared.js';

/** Genera una textura esférica procedural de la Tierra con continentes, costas y nubes. */
function make_earth_texture() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 512, 0.5);

  // 1. Océanos profundos con gradiente de profundidad
  const ocean = g.createRadialGradient(512, 256, 40, 512, 256, 480);
  ocean.addColorStop(0, '#0d47a1');
  ocean.addColorStop(0.45, '#0a3578');
  ocean.addColorStop(0.8, '#062250');
  ocean.addColorStop(1, '#021028');
  g.fillStyle = ocean;
  g.fillRect(0, 0, 1024, 512);

  // 2. Continentes estilizados (Américas, Europa, África, Asia, Oceanía)
  const landforms = [
    // Norteamérica
    { x: 220, y: 150, rx: 90, ry: 65, rot: -0.2, c: '#15803d', coast: '#38bdf8' },
    { x: 250, y: 210, rx: 60, ry: 45, rot: 0.1, c: '#16a34a', coast: '#22d3ee' },
    // Sudamérica
    { x: 310, y: 340, rx: 65, ry: 95, rot: 0.25, c: '#15803d', coast: '#38bdf8' },
    { x: 335, y: 320, rx: 45, ry: 60, rot: -0.1, c: '#166534', coast: '#38bdf8' },
    // Europa
    { x: 530, y: 140, rx: 55, ry: 40, rot: 0.1, c: '#16a34a', coast: '#38bdf8' },
    { x: 565, y: 165, rx: 40, ry: 35, rot: -0.2, c: '#15803d', coast: '#22d3ee' },
    // África
    { x: 545, y: 275, rx: 75, ry: 90, rot: 0.1, c: '#ca8a04', coast: '#38bdf8' },
    { x: 550, y: 330, rx: 50, ry: 70, rot: 0, c: '#15803d', coast: '#22d3ee' },
    // Asia
    { x: 700, y: 160, rx: 130, ry: 80, rot: 0.05, c: '#166534', coast: '#38bdf8' },
    { x: 740, y: 220, rx: 90, ry: 65, rot: -0.1, c: '#ca8a04', coast: '#22d3ee' },
    { x: 670, y: 230, rx: 60, ry: 50, rot: 0.3, c: '#15803d', coast: '#38bdf8' },
    // Oceanía / Australia
    { x: 820, y: 360, rx: 55, ry: 45, rot: -0.05, c: '#d97706', coast: '#38bdf8' },
    // Antártida
    { x: 512, y: 490, rx: 460, ry: 35, rot: 0, c: '#f1f5f9', coast: '#e0f2fe' },
    // Ártico / Groenlandia
    { x: 370, y: 70, rx: 55, ry: 40, rot: -0.15, c: '#f8fafc', coast: '#bae6fd' },
  ];

  // Dibujar halos costeros (aguas turquesas poco profundas)
  for (const land of landforms) {
    g.save();
    g.translate(land.x, land.y);
    g.rotate(land.rot);
    g.beginPath();
    g.ellipse(0, 0, land.rx + 12, land.ry + 10, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(56, 189, 248, 0.28)';
    g.fill();
    g.restore();
  }

  // Dibujar masas terrestres principales con bordes orgánicos
  for (const land of landforms) {
    g.save();
    g.translate(land.x, land.y);
    g.rotate(land.rot);
    g.beginPath();
    g.ellipse(0, 0, land.rx, land.ry, 0, 0, Math.PI * 2);
    g.fillStyle = land.c;
    g.fill();

    // Detalles topográficos interiores (montañas y biomas)
    g.beginPath();
    g.ellipse(land.rx * 0.15, -land.ry * 0.1, land.rx * 0.55, land.ry * 0.45, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(254, 240, 138, 0.18)';
    g.fill();
    g.restore();
  }

  // Pequeñas islas y archipiélagos
  const isles = [
    [270, 260], [285, 270], [390, 310], [610, 280], [630, 290],
    [760, 290], [780, 305], [860, 340], [890, 390], [170, 200]
  ];
  g.fillStyle = '#22c55e';
  for (const [ix, iy] of isles) {
    g.beginPath();
    g.arc(ix, iy, 4 + Math.random() * 5, 0, Math.PI * 2);
    g.fill();
  }

  // 3. Capa de nubes dinámicas blancas arremolinadas
  g.fillStyle = 'rgba(255, 255, 255, 0.45)';
  for (let b = 0; b < 120; b++) {
    const cx = (Math.sin(b * 1.8) * 480 + 512);
    const cy = (Math.cos(b * 1.2) * 190 + 256);
    const rad = 14 + (b % 7) * 9;
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.fill();
  }

  return finish(c, true);
}

export default {
  id: 'tierra',
  cat: 'planet',
  badge: 'Planeta',
  name: 'Planeta Tierra',
  subtitle: 'Océanos, continentes y atmósfera',
  thumb: 'linear-gradient(180deg,#0284c7 0%,#0369a1 45%,#15803d 55%,#0f172a 100%)',
  icon: '🌍',
  build(w) {
    const G = w.group;
    // Cielo: Espacio exterior profundo con estrellas brillantes y nebulosa azulada
    w.sky('#020617', '#091e42', '#030712', true);
    w.fog(null);

    // Luces solares atmosféricas
    w.hemi.color.setHex(0xe0f2fe);
    w.hemi.groundColor.setHex(0x0c4a6e);
    w.hemi.intensity = 1.1;

    w.sun.color.setHex(0xfffaed);
    w.sun.intensity = 1.25;
    w.sun.position.set(10, 16, 12);

    w.accent.color.setHex(0x38bdf8);
    w.accent.intensity = 1.4;
    w.accent.position.set(-6, 8, -4);

    // Resplandor celeste y haz de luz atmosférico
    w.beams_mat.color.setHex(0x38bdf8);
    w.beams_mat.opacity = 0.55;

    w.halo_mat.color.setHex(0x0284c7);
    w.halo_mat.opacity = 0.42;

    // Asignar textura del globo terráqueo
    w.planet_mat.map = make_earth_texture();
    w.planet_mat.roughness = 0.38;
    w.planet_mat.metalness = 0.15;

    // Nubes orbitales en 3D
    w.cloud(-9.2, 4.8, -10.5, 1.35);
    w.cloud(9.8, 3.9, -10.2, 1.4);
    w.cloud(-11.5, 0.8, -6.8, 1.15);
    w.cloud(12.0, 1.2, -6.2, 1.2);

    // Estaciones de observación satelital / elementos orbitales
    const satMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.85,
      roughness: 0.25,
    });
    const panelMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
      metalness: 0.9,
      roughness: 0.2,
    });

    const satGroup = new THREE.Group();
    const satBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.8), satMat);
    const panelGeo = new THREE.BoxGeometry(1.4, 0.04, 0.6);
    const panelL = new THREE.Mesh(panelGeo, panelMat);
    panelL.position.x = -1.0;
    const panelR = new THREE.Mesh(panelGeo, panelMat);
    panelR.position.x = 1.0;
    satGroup.add(satBody, panelL, panelR);

    w.place(satGroup, 1.85, 0.68, 1.8);
    G.add(satGroup);

    // Polvo estelar / partículas brillantes en el cosmos
    w.particles('star', 0x93c5fd, 180, 36, 20, -12, 0.22);
  },
};
