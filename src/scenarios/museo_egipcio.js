// Escenario: Santuario del Faraón.
import * as THREE from '../../vendor/three.module.js';
import { TABLE_TOP_Y, scaled_canvas, finish } from './_shared.js';

function museo_egipcio_tex() {
  const { canvas: c, ctx: g } = scaled_canvas(1024, 1024, 0.5);
  const bg = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  bg.addColorStop(0, '#1e3a8a');
  bg.addColorStop(1, '#172554');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    g.beginPath(); g.moveTo(512, 512); g.arc(512, 512, 520, a0, a0 + Math.PI / 32); g.closePath(); g.fill();
  }
  g.strokeStyle = '#fde047';
  for (let d = 0; d < 360; d += 10) {
    const a = (d * Math.PI) / 180;
    const maj = d % 30 === 0;
    g.globalAlpha = maj ? 0.78 : 0.34;
    g.lineWidth = maj ? 4 : 2;
    g.beginPath();
    g.moveTo(512 + Math.cos(a) * (maj ? 416 : 428), 512 + Math.sin(a) * (maj ? 416 : 428));
    g.lineTo(512 + Math.cos(a) * 446, 512 + Math.sin(a) * 446);
    g.stroke();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? 155 : 95;
    g.fillStyle = i % 2 === 0 ? 'rgba(253,224,71,0.3)' : 'rgba(255,255,255,0.18)';
    g.beginPath(); g.moveTo(512, 512);
    g.lineTo(512 + Math.cos(a - 0.22) * 34, 512 + Math.sin(a - 0.22) * 34);
    g.lineTo(512 + Math.cos(a) * len, 512 + Math.sin(a) * len);
    g.lineTo(512 + Math.cos(a + 0.22) * 34, 512 + Math.sin(a + 0.22) * 34);
    g.closePath(); g.fill();
  }
  g.strokeStyle = '#fbbf24';
  g.lineWidth = 14;
  g.beginPath(); g.arc(512, 512, 452, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#fde047';
  g.lineWidth = 4;
  g.setLineDash([12, 12]);
  g.beginPath(); g.arc(512, 512, 360, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#f59e0b';
  g.lineWidth = 4;
  g.beginPath(); g.arc(512, 512, 215, 0, Math.PI * 2); g.stroke();
  return finish(c, true);
}

export default {
  id: 'museo_egipcio',
  cat: 'interior',
  badge: 'Tumba',
  name: 'Santuario del Faraón',
  subtitle: 'Arenisca sagrada, lapislázuli y oro',
  thumb: 'linear-gradient(180deg,#161006 0%,#1d4ed8 52%,#fde047 100%)',
  icon: '𓂀',
  build(w) {
    const G = w.group;
    w.sky('#0b1a44', '#2b200e', '#161006', true);
    w.fog(0x261a0a, 18, 50);
    w.hemi.color.setHex(0xfde047);
    w.hemi.groundColor.setHex(0x1e3a8a);
    w.hemi.intensity = 0.96;
    w.sun.color.setHex(0xfef3c7);
    w.sun.intensity = 1.05;
    w.accent.color.setHex(0xf59e0b);
    w.accent.intensity = 1.3;

    const sideMat = new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.35, roughness: 0.55 });
    const mesaTop = new THREE.Mesh(
      new THREE.BoxGeometry(11.16, 0.44, 11.16),
      [
        sideMat,
        sideMat,
        new THREE.MeshStandardMaterial({ map: museo_egipcio_tex(), roughness: 0.65, metalness: 0.3 }),
        new THREE.MeshStandardMaterial({ color: 0x09090b }),
        sideMat,
        sideMat,
      ],
    );
    mesaTop.position.set(0, TABLE_TOP_Y - 0.22, 0);
    G.add(mesaTop);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.26 });
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const rimLen = 11.36;
    for (const [rx, rz, sx, sz] of [
      [0, -5.58, rimLen, 0.16],
      [0, 5.58, rimLen, 0.16],
      [-5.58, 0, 0.16, rimLen],
      [5.58, 0, 0.16, rimLen],
    ]) {
      const bar = new THREE.Mesh(unitBox, rimMat);
      bar.position.set(rx, TABLE_TOP_Y - 0.12, rz);
      bar.scale.set(sx, 0.16, sz);
      G.add(bar);
    }
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(2.98, 4.03, 1.5, 18),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 }),
    );
    pedestal.position.set(0, TABLE_TOP_Y - 1.19, 0);
    G.add(pedestal);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.2, roughness: 0.72 });
    const goldMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const pyrGeo = new THREE.ConeGeometry(1, 1, 4);
    for (const sx of [-1, 1]) {
      const ob = new THREE.Mesh(unitBox, stoneMat);
      ob.position.set(sx * 8.2, TABLE_TOP_Y + 1.6, -8.8);
      ob.scale.set(1.15, 5.6, 1.15);
      G.add(ob);
      const pyr = new THREE.Mesh(pyrGeo, goldMat);
      pyr.position.set(sx * 8.2, TABLE_TOP_Y + 4.95, -8.8);
      pyr.rotation.set(0, 0.785, 0);
      pyr.scale.set(0.85, 1.1, 0.85);
      G.add(pyr);
    }

    const portal = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.06, 8, 28),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.88, roughness: 0.2 }),
    );
    portal.position.set(0, TABLE_TOP_Y + 3.0, -11.6);
    portal.scale.set(2.9, 2.9, 1.0);
    G.add(portal);

    const disk = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), goldMat);
    disk.position.set(0, TABLE_TOP_Y + 3.0, -11.8);
    disk.scale.set(1.25, 1.25, 0.55);
    G.add(disk);

    w.particles('dust', 0xfde047, 110, 32, 12, -10, 0.14);
  },
};
