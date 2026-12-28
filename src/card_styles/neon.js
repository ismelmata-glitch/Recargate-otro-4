// Estilo de cartas: Neón Nocturno.
//
// Fondo oscuro cibernético con bordes luminosos y colores neón de alto contraste.
import { CardColor, CardType } from '../card_data.js';
import { CARD_TEX_W as W, CARD_TEX_H as H, CARD_FONT as FONT, rounded_rect as rounded } from './_shared.js';

const COLORS = Object.freeze({
  [CardColor.RED]: '#ff2e63',
  [CardColor.BLUE]: '#00d9ff',
  [CardColor.GREEN]: '#00e68a',
  [CardColor.YELLOW]: '#ffe600',
  [CardColor.WILD]: '#0b1020',
});

function draw_discard_corner(g, x, y, rot, col) {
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
    g.fillStyle = '#0d1526';
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = col;
    g.stroke();
    g.restore();
  }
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

function draw_stack_card(g, cx, cy, col) {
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
  g.fillStyle = '#0d1526';
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = col;
  g.lineJoin = 'round';
  g.stroke();
}

function draw_neon_bg(g, accentCol) {
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, '#111a33');
  gr.addColorStop(0.5, '#192547');
  gr.addColorStop(1, '#0e162c');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);

  g.strokeStyle = 'rgba(255,255,255,0.085)';
  g.lineWidth = 2.5;
  for (let p = 64; p < W; p += 64) {
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, H); g.stroke();
  }
  for (let p = 64; p < H; p += 64) {
    g.beginPath(); g.moveTo(0, p); g.lineTo(W, p); g.stroke();
  }

  g.save();
  g.shadowColor = accentCol;
  g.shadowBlur = 24;
  g.strokeStyle = accentCol;
  g.lineWidth = 11;
  rounded(g, 34, 34, W - 68, H - 68, 36);
  g.stroke();
  g.restore();
}

function draw_discard_all_face(g, col) {
  draw_neon_bg(g, col);

  g.save();
  g.translate(W / 2, H / 2);
  g.rotate(-0.36);
  g.shadowColor = col;
  g.shadowBlur = 20;
  g.lineWidth = 18;
  g.strokeStyle = col;
  g.beginPath();
  g.ellipse(0, 0, 184, 280, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  for (let i = 0; i < 4; i++) {
    draw_stack_card(g, 178, 536 - i * 20, col);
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
    g.fillStyle = '#0d1526';
    g.fill();
    g.lineWidth = 8.5;
    g.strokeStyle = col;
    g.stroke();
    g.restore();
  }

  g.save();
  g.shadowColor = '#ffffff';
  g.shadowBlur = 12;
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

  draw_discard_corner(g, 114, 108, 0, col);
  draw_discard_corner(g, W - 114, H - 108, Math.PI, col);
}

export default {
  id: 'neon',
  cat: 'special',
  scenario: null,
  badge: 'Especial',
  icon: '⚡',
  name: 'Neón Nocturno',
  subtitle: 'Bordes luminosos cibernéticos',
  thumb: 'linear-gradient(145deg,#090d1a 0%,#11182c 52%,#00d9ff 76%,#ff2e63 100%)',
  colors: COLORS,
  highlight: Object.freeze({ mode: 'cyber_laser', color: '#00e5ff', accent: '#ff2e63', lift: 0.22, pulseSpeed: 5.2 }),

  draw_back(g) {
    g.fillStyle = '#1e293b';
    g.fillRect(0, 0, W, H);
    g.save();
    rounded(g, 18, 18, W - 36, H - 36, 44);
    g.clip();
    draw_neon_bg(g, '#00d9ff');

    g.save();
    g.translate(W / 2, H / 2);
    g.rotate(-0.42);
    const ringGr = g.createLinearGradient(-190, -240, 190, 240);
    ringGr.addColorStop(0, '#ff2e63');
    ringGr.addColorStop(0.5, '#a855f7');
    ringGr.addColorStop(1, '#00d9ff');
    g.fillStyle = '#090d1a';
    g.beginPath();
    g.ellipse(0, 0, 188, 286, 0, 0, Math.PI * 2);
    g.fill();
    g.shadowColor = '#ff2e63';
    g.shadowBlur = 24;
    g.lineWidth = 18;
    g.strokeStyle = ringGr;
    g.stroke();

    g.rotate(0.18);
    g.font = FONT.replace('{px}', '134');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = '#00d9ff';
    g.shadowBlur = 22;
    g.lineWidth = 18;
    g.strokeStyle = '#050811';
    g.strokeText('UNO', 0, 6);
    g.fillStyle = '#00e5ff';
    g.fillText('UNO', 0, 6);
    g.restore();
    g.restore();

    g.strokeStyle = '#64748b';
    g.lineWidth = 8;
    rounded(g, 4, 4, W - 8, H - 8, 60);
    g.stroke();
  },

  draw_front(g, card, m) {
    const wild = card.color === CardColor.WILD;
    g.fillStyle = '#1e293b';
    g.fillRect(0, 0, W, H);
    g.save();
    rounded(g, 18, 18, W - 36, H - 36, 44);
    g.clip();

    if (card.type === CardType.DISCARD_ALL && !wild) {
      draw_discard_all_face(g, COLORS[card.color]);
      g.restore();
      g.strokeStyle = '#64748b';
      g.lineWidth = 8;
      rounded(g, 4, 4, W - 8, H - 8, 60);
      g.stroke();
      return;
    }

    const col = COLORS[card.color];
    if (wild) {
      draw_neon_bg(g, '#c084fc');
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
        g.arc(0, 0, 182, at * Math.PI, (at + 0.5) * Math.PI);
        g.closePath();
        g.fill();
      }
      g.fillStyle = 'rgba(9,13,26,0.58)';
      g.beginPath();
      g.arc(0, 0, 128, 0, Math.PI * 2);
      g.fill();
      g.shadowColor = '#ffffff';
      g.shadowBlur = 16;
      g.lineWidth = 14;
      g.strokeStyle = '#f8fafc';
      g.beginPath();
      g.ellipse(0, 0, 180, 260, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    } else {
      draw_neon_bg(g, col);
      g.save();
      g.translate(W / 2, H / 2);
      g.rotate(-0.38);
      g.fillStyle = 'rgba(255,255,255,0.13)';
      g.beginPath();
      g.ellipse(0, 0, 178, 270, 0, 0, Math.PI * 2);
      g.fill();
      g.shadowColor = col;
      g.shadowBlur = 24;
      g.lineWidth = 15;
      g.strokeStyle = col;
      g.stroke();
      g.restore();
    }

    const size = m.big.length >= 3 ? 150 : (m.big.length === 2 ? 212 : 264);
    const dy = m.small ? -26 : 12;
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = FONT.replace('{px}', String(size));
    g.shadowColor = wild ? '#ffffff' : col;
    g.shadowBlur = 22;
    g.lineWidth = 20;
    g.strokeStyle = '#050811';
    g.strokeText(m.big, W / 2, H / 2 + dy);
    g.fillStyle = '#ffffff';
    g.fillText(m.big, W / 2, H / 2 + dy);
    if (m.small) {
      g.font = FONT.replace('{px}', '66');
      g.lineWidth = 12;
      g.strokeStyle = '#050811';
      g.strokeText(m.small, W / 2, H / 2 + 112);
      g.fillStyle = wild ? '#f8fafc' : col;
      g.fillText(m.small, W / 2, H / 2 + 112);
    }
    g.restore();

    const corner = card.type === CardType.WILD ? '★' : m.big;
    g.save();
    g.font = FONT.replace('{px}', corner.length >= 3 ? '56' : '82');
    g.fillStyle = wild ? '#f8fafc' : col;
    g.strokeStyle = '#050811';
    g.lineWidth = 8;
    g.shadowColor = wild ? '#c084fc' : col;
    g.shadowBlur = 12;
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
    g.strokeStyle = '#64748b';
    g.lineWidth = 8;
    rounded(g, 4, 4, W - 8, H - 8, 60);
    g.stroke();
  },
};
