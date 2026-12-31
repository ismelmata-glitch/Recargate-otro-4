// Estilo de cartas: Neón Nocturno.
//
// Fondo medianoche profundo con tubos de neón vibrantes de doble núcleo luminoso.
import { CardColor, CardType } from '../card_data.js';
import { CARD_TEX_W as W, CARD_TEX_H as H, CARD_FONT as FONT, rounded_rect as rounded } from './_shared.js';

const COLORS = Object.freeze({
  [CardColor.RED]: '#ff1f4b',
  [CardColor.BLUE]: '#00a2ff',
  [CardColor.GREEN]: '#00f56b',
  [CardColor.YELLOW]: '#ffea00',
  [CardColor.WILD]: '#090d1f',
});

function stroke_neon_tube(g, glowCol, outerW, coreW, blur, drawPath) {
  g.save();
  g.shadowColor = glowCol;
  g.shadowBlur = blur;
  g.strokeStyle = glowCol;
  g.lineWidth = outerW;
  drawPath();
  g.stroke();

  g.shadowBlur = blur * 0.45;
  g.shadowColor = '#ffffff';
  g.strokeStyle = '#ffffff';
  g.lineWidth = coreW;
  drawPath();
  g.stroke();
  g.restore();
}

function draw_discard_corner(g, x, y, rot) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const cards = [
    { x: -38, y: 12, a: -0.78 },
    { x: -20, y: 0, a: -0.45 },
    { x: -2, y: -6, a: -0.14 },
    { x: 18, y: -4, a: 0.14 },
  ];
  for (const cd of cards) {
    g.save();
    g.translate(cd.x, cd.y);
    g.rotate(cd.a);
    rounded(g, -22, -32, 44, 64, 7);
    g.fillStyle = '#090f22';
    g.fill();
    g.lineWidth = 4.2;
    g.strokeStyle = '#ffffff';
    g.stroke();
    g.restore();
  }
  g.shadowColor = '#ffffff';
  g.shadowBlur = 8;
  g.strokeStyle = '#ffffff';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-36, 18);
  g.quadraticCurveTo(4, -22, 48, -4);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(62, 4);
  g.lineTo(39, -15);
  g.lineTo(35, 11);
  g.closePath();
  g.fill();
  g.restore();
}

function draw_stack_card(g, cx, cy) {
  g.beginPath();
  g.moveTo(cx - 72, cy - 38);
  g.lineTo(cx + 88, cy - 38);
  g.quadraticCurveTo(cx + 100, cy - 38, cx + 98, cy - 26);
  g.lineTo(cx + 82, cy + 44);
  g.quadraticCurveTo(cx + 80, cy + 54, cx + 68, cy + 54);
  g.lineTo(cx - 88, cy + 54);
  g.quadraticCurveTo(cx - 100, cy + 54, cx - 98, cy + 44);
  g.lineTo(cx - 84, cy - 26);
  g.quadraticCurveTo(cx - 82, cy - 38, cx - 72, cy - 38);
  g.closePath();
  g.fillStyle = '#090f22';
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = '#ffffff';
  g.lineJoin = 'round';
  g.stroke();
}

function draw_neon_bg(g, accentCol, glowTint) {
  // Base medianoche profunda con resplandor radial vivo del color de la carta
  g.fillStyle = '#060a18';
  g.fillRect(0, 0, W, H);

  const rg = g.createRadialGradient(W / 2, H / 2, 18, W / 2, H / 2, 420);
  rg.addColorStop(0, glowTint);
  rg.addColorStop(0.55, 'rgba(12, 20, 46, 0.72)');
  rg.addColorStop(1, '#060a18');
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);

  // Rejilla cibernética sutil
  g.save();
  g.strokeStyle = accentCol;
  g.globalAlpha = 0.14;
  g.lineWidth = 2;
  for (let p = 64; p < W; p += 64) {
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, H); g.stroke();
  }
  for (let p = 64; p < H; p += 64) {
    g.beginPath(); g.moveTo(0, p); g.lineTo(W, p); g.stroke();
  }
  g.restore();

  // Marco interior de tubo de neón luminoso con núcleo blanco
  stroke_neon_tube(g, accentCol, 14, 4.5, 28, () => {
    rounded(g, 34, 34, W - 68, H - 68, 36);
  });
}

function draw_outer_neon_rim(g, rimCol) {
  g.save();
  g.shadowColor = typeof rimCol === 'string' ? rimCol : '#00e5ff';
  g.shadowBlur = 18;
  g.strokeStyle = rimCol;
  g.lineWidth = 9;
  rounded(g, 5, 5, W - 10, H - 10, 60);
  g.stroke();

  g.shadowBlur = 0;
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = 2.2;
  rounded(g, 5, 5, W - 10, H - 10, 60);
  g.stroke();
  g.restore();
}

function draw_discard_all_face(g, col) {
  draw_neon_bg(g, col, `${col}44`);

  // Óvalo central blanco puro luminoso
  g.save();
  g.translate(W / 2, H / 2);
  g.rotate(-0.36);
  stroke_neon_tube(g, '#ffffff', 20, 9, 24, () => {
    g.beginPath();
    g.ellipse(0, 0, 184, 280, 0, 0, Math.PI * 2);
  });
  g.restore();

  for (let i = 0; i < 4; i++) {
    draw_stack_card(g, 178, 536 - i * 20);
  }

  const fan = [
    { x: 222, y: 294, a: -0.34 },
    { x: 264, y: 280, a: -0.15 },
    { x: 308, y: 274, a: 0.04 },
    { x: 350, y: 288, a: 0.24 },
  ];
  for (const cd of fan) {
    g.save();
    g.translate(cd.x, cd.y);
    g.rotate(cd.a);
    rounded(g, -48, -72, 96, 144, 12);
    g.fillStyle = '#090f22';
    g.fill();
    g.lineWidth = 8.5;
    g.strokeStyle = '#ffffff';
    g.stroke();
    g.restore();
  }

  g.save();
  g.shadowColor = '#ffffff';
  g.shadowBlur = 14;
  g.strokeStyle = '#ffffff';
  g.lineWidth = 11;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(328, 326);
  g.quadraticCurveTo(334, 428, 250, 448);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(222, 452);
  g.lineTo(260, 428);
  g.lineTo(262, 466);
  g.closePath();
  g.fill();
  g.restore();

  draw_discard_corner(g, 114, 108, 0);
  draw_discard_corner(g, W - 114, H - 108, Math.PI);
}

export default {
  id: 'neon',
  cat: 'special',
  scenario: null,
  badge: 'Especial',
  icon: '⚡',
  name: 'Neón Nocturno',
  subtitle: 'Tubos luminosos de alto brillo',
  thumb: 'linear-gradient(145deg,#ff1f4b 0%,#00a2ff 36%,#00f56b 68%,#ffea00 100%)',
  colors: COLORS,
  highlight: Object.freeze({ mode: 'cyber_laser', color: '#00f0ff', accent: '#ff2a85', lift: 0.24, pulseSpeed: 5.2 }),

  draw_back(g) {
    g.fillStyle = '#050814';
    g.fillRect(0, 0, W, H);
    g.save();
    rounded(g, 14, 14, W - 28, H - 28, 48);
    g.clip();
    draw_neon_bg(g, '#00f0ff', 'rgba(0, 240, 255, 0.26)');

    g.save();
    g.translate(W / 2, H / 2);
    g.rotate(-0.42);
    const ringGr = g.createLinearGradient(-190, -240, 190, 240);
    ringGr.addColorStop(0, '#ff2a85');
    ringGr.addColorStop(0.5, '#a855f7');
    ringGr.addColorStop(1, '#00f0ff');
    g.fillStyle = '#070b1a';
    g.beginPath();
    g.ellipse(0, 0, 188, 286, 0, 0, Math.PI * 2);
    g.fill();
    g.shadowColor = '#ff2a85';
    g.shadowBlur = 32;
    g.lineWidth = 20;
    g.strokeStyle = ringGr;
    g.stroke();
    g.shadowColor = '#ffffff';
    g.shadowBlur = 10;
    g.lineWidth = 5;
    g.strokeStyle = '#ffffff';
    g.stroke();

    g.rotate(0.18);
    g.font = FONT.replace('{px}', '136');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = '#00f0ff';
    g.shadowBlur = 28;
    g.lineWidth = 18;
    g.strokeStyle = '#050814';
    g.strokeText('UNO', 0, 6);
    g.fillStyle = '#ffffff';
    g.fillText('UNO', 0, 6);
    g.restore();
    g.restore();

    const backRim = g.createLinearGradient(0, 0, W, H);
    backRim.addColorStop(0, '#00f0ff');
    backRim.addColorStop(0.5, '#a855f7');
    backRim.addColorStop(1, '#ff2a85');
    draw_outer_neon_rim(g, backRim);
  },

  draw_front(g, card, m) {
    const wild = card.color === CardColor.WILD;
    const col = COLORS[card.color];

    g.fillStyle = '#050814';
    g.fillRect(0, 0, W, H);
    g.save();
    rounded(g, 14, 14, W - 28, H - 28, 48);
    g.clip();

    if (card.type === CardType.DISCARD_ALL && !wild) {
      draw_discard_all_face(g, col);
      g.restore();
      draw_outer_neon_rim(g, col);
      return;
    }

    if (wild) {
      draw_neon_bg(g, '#c084fc', 'rgba(192, 132, 252, 0.28)');
      g.save();
      g.translate(W / 2, H / 2);
      g.rotate(-0.38);
      for (const [cHex, at] of [
        [COLORS[CardColor.RED], 0],
        [COLORS[CardColor.BLUE], 0.5],
        [COLORS[CardColor.YELLOW], 1],
        [COLORS[CardColor.GREEN], 1.5],
      ]) {
        g.fillStyle = cHex;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, 184, at * Math.PI, (at + 0.5) * Math.PI);
        g.closePath();
        g.fill();
      }
      g.fillStyle = 'rgba(6, 10, 24, 0.24)';
      g.beginPath();
      g.arc(0, 0, 124, 0, Math.PI * 2);
      g.fill();
      stroke_neon_tube(g, '#ffffff', 18, 7, 22, () => {
        g.beginPath();
        g.ellipse(0, 0, 180, 262, 0, 0, Math.PI * 2);
      });
      g.restore();
    } else {
      draw_neon_bg(g, col, `${col}52`);
      g.save();
      g.translate(W / 2, H / 2);
      g.rotate(-0.38);
      g.fillStyle = `${col}2c`;
      g.beginPath();
      g.ellipse(0, 0, 178, 270, 0, 0, Math.PI * 2);
      g.fill();
      stroke_neon_tube(g, col, 20, 6, 30, () => {
        g.beginPath();
        g.ellipse(0, 0, 178, 270, 0, 0, Math.PI * 2);
      });
      g.restore();
    }

    const size = m.big.length >= 3 ? 152 : (m.big.length === 2 ? 216 : 268);
    const dy = m.small ? -26 : 12;
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = FONT.replace('{px}', String(size));
    g.shadowColor = wild ? '#c084fc' : col;
    g.shadowBlur = 30;
    g.lineWidth = 20;
    g.strokeStyle = '#050814';
    g.strokeText(m.big, W / 2, H / 2 + dy);
    g.fillStyle = '#ffffff';
    g.fillText(m.big, W / 2, H / 2 + dy);
    if (m.small) {
      g.font = FONT.replace('{px}', '66');
      g.lineWidth = 12;
      g.strokeStyle = '#050814';
      g.strokeText(m.small, W / 2, H / 2 + 112);
      g.fillStyle = '#ffffff';
      g.fillText(m.small, W / 2, H / 2 + 112);
    }
    g.restore();

    const corner = card.type === CardType.WILD ? '★' : m.big;
    g.save();
    g.font = FONT.replace('{px}', corner.length >= 3 ? '56' : '82');
    g.fillStyle = '#ffffff';
    g.strokeStyle = '#050814';
    g.lineWidth = 8;
    g.shadowColor = wild ? '#c084fc' : col;
    g.shadowBlur = 16;
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.strokeText(corner, 54, 48);
    g.fillText(corner, 54, 48);
    g.translate(W - 54, H - 48);
    g.rotate(Math.PI);
    g.strokeText(corner, 0, 0);
    g.fillText(corner, 0, 0);
    g.restore();

    g.restore();
    if (wild) {
      const wildRim = g.createLinearGradient(0, 0, W, H);
      wildRim.addColorStop(0, '#ff1f4b');
      wildRim.addColorStop(0.33, '#ffea00');
      wildRim.addColorStop(0.66, '#00f56b');
      wildRim.addColorStop(1, '#00a2ff');
      draw_outer_neon_rim(g, wildRim);
    } else {
      draw_outer_neon_rim(g, col);
    }
  },
};
