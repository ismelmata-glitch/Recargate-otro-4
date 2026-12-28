// Escenario: Salón Lounge.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, finish } from './_shared.js';

function lounge_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  const gr = g.createRadialGradient(512, 512, 40, 512, 512, 520);
  gr.addColorStop(0, '#0f766e');
  gr.addColorStop(0.75, '#064e3b');
  gr.addColorStop(1, '#022c22');
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 800; i++) {
    g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.055)';
    g.fillRect(Math.random() * 1024, Math.random() * 1024, 4, 4);
  }
  g.strokeStyle = 'rgba(245,158,11,0.65)';
  g.lineWidth = 8;
  g.beginPath();
  g.arc(512, 512, 464, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(254,240,138,0.28)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(512, 512, 220, 0, Math.PI * 2);
  g.stroke();
  return finish(c, true);
}

export default {
  id: 'lounge',
  cat: 'interior',
  badge: 'Mesa',
  name: 'Salón Lounge',
  subtitle: 'Mesa VIP y ciudad',
  thumb: 'linear-gradient(180deg,#064e3b 0%,#0f766e 40%,#78350f 45%,#022c22 100%)',
  icon: '🍸',
  build(w) {
    const G = w.group;
    w.sky('#0f172a', '#064e3b', '#022c22', true);
    w.fog(null);
    w.hemi.color.setHex(0xfef08a);
    w.hemi.groundColor.setHex(0x022c22);
    w.hemi.intensity = 0.88;
    w.sun.color.setHex(0xffe0b2);
    w.sun.intensity = 0.85;
    w.accent.color.setHex(0xf59e0b);
    w.accent.intensity = 1.15;

    const lngTop = new THREE.Mesh(
      new THREE.CylinderGeometry(6.5, 6.4, 0.4, 36),
      [
        new THREE.MeshStandardMaterial({ color: 0x451a03, metalness: 0.4, roughness: 0.35 }),
        new THREE.MeshStandardMaterial({ map: lounge_tex(), roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0x1c0d04 }),
      ],
    );
    lngTop.position.set(0, TABLE_TOP_Y - 0.2, 0);
    G.add(lngTop);
    const brassRim = new THREE.Mesh(
      new THREE.TorusGeometry(6.55, 0.16, 8, 36),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.75, roughness: 0.25 }),
    );
    brassRim.rotation.x = Math.PI / 2;
    brassRim.position.set(0, TABLE_TOP_Y - 0.18, 0);
    G.add(brassRim);

    const panelBack = new THREE.Mesh(
      new THREE.BoxGeometry(36, 15, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.85 }),
    );
    panelBack.position.set(0, 3.0, -9.8);
    G.add(panelBack);
    const winGeo = new THREE.PlaneGeometry(2.4, 4.6);
    const winMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    for (let b = -3; b <= 3; b++) {
      const win = new THREE.Mesh(winGeo, winMat);
      win.position.set(b * 3.8, 3.6, -9.45);
      G.add(win);
    }
    w.particles('firefly', 0xfde047, 75, 26, 12, -12, 0.16);
  },
};
