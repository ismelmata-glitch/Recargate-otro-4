// Estilo de cartas: Edición Real (Dorada).
//
// Terciopelo joya (Rubí, Zafiro, Esmeralda y Amatista) sobre blanco puro con oro real.
import { CardColor, CardType } from '../card_data.js';
import { CARD_TEX_W as W, CARD_TEX_H as H, CARD_FONT as FONT, rounded_rect as rounded } from './_shared.js';

const COLORS = Object.freeze({
  [CardColor.RED]: '#e11d48',
  [CardColor.BLUE]: '#2563eb',
  [CardColor.GREEN]: '#059669',
  [CardColor.YELLOW]: '#8b5cf6',
  [CardColor.WILD]: '#241447',
});

const COLOR_NAMES = Object.freeze(['Rubí', 'Zafiro', 'Esmeralda', 'Amatista']);

function gold_gradient(g) {
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, '#fef9c3');
  gr.addColorStop(0.35, '#eab308');
  gr.addColorStop(0.7, '#facc15');
  gr.addColorStop(1, '#a16207');
  return gr;
}

function draw_crown(g, cx, cy, s, col) {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(-28, 16);
  g.lineTo(-34, -14);
  g.lineTo(-14, 2);
  g.lineTo(0, -24);
  g.lineTo(14, 2);
  g.lineTo(34, -14);
  g.lineTo(28, 16);
  g.closePath();
  g.fill();
  g.restore();
}

function draw_royal_bg(g, baseCol) {
  const gr = g.createRadialGradient(W * 0.45, H * 0.4, 40, W / 2, H / 2, H * 0.65);
  gr.addColorStop(0, baseCol);
  gr.addColorStop(1, '#1e1b4b');
  g.fillStyle = baseCol;
  g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.14;
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.globalAlpha = 1;

  const gold = gold_gradient(g);
  g.strokeStyle = gold;
  g.lineWidth = 10;
  rounded(g, 34, 34, W - 68, H - 68, 34);
  g.stroke();
  g.lineWidth = 3;
  rounded(g, 48, 48, W - 96, H - 96, 26);
  g.stroke();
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
    g.fillStyle = '#ffffff';
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = '#ca8a04';
    g.stroke();
    g.restore();
  }
  g.strokeStyle = '#fde047';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-36, 18);
  g.quadraticCurveTo(4, -22, 48, -4);
  g.stroke();
  g.fillStyle = '#fde047';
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
  g.fillStyle = '#ffffff';
  g.fill();
  g.lineWidth = 8.5;
  g.strokeStyle = '#ca8a04';
  g.lineJoin = 'round';
  g.stroke();
}

function draw_discard_all_face(g, colHex) {
  draw_royal_bg(g, colHex);

  g.save();
  g.translate(W / 2, H / 2);
  g.rotate(-0.36);
  g.lineWidth = 18;
  g.strokeStyle = gold_gradient(g);
  g.beginPath();
  g.ellipse(0, 0, 182, 278, 0, 0, Math.PI * 2);
  g.stroke();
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
    g.fillStyle = '#ffffff';
    g.fill();
    g.lineWidth = 8.5;
    g.strokeStyle = '#ca8a04';
    g.stroke();
    g.restore();
  }

  g.save();
  g.strokeStyle = '#fde047';
  g.lineWidth = 11;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(328, 326);
  g.quadraticCurveTo(334, 428, 250, 448);
  g.stroke();
  g.fillStyle = '#fde047';
  g.beginPath();
  g.moveTo(222, 452);
  g.lineTo(260, 428);
  g.lineTo(262, 466);
  g.closePath();
  g.fill();
  g.restore();

  draw_discard_corner(g, 118, 114, 0);
  draw_discard_corner(g, W - 118, H - 114, Math.PI);
}

export default {
  id: 'dorado',
  cat: 'special',
  scenario: null,
  badge: 'Especial',
  icon: '👑',
  name: 'Edición Real',
  subtitle: 'Joyas reales (Rubí, Zafiro, Esmeralda, Amatista)',
  thumb: 'linear-gradient(145deg,#be123c 0%,#1d4ed8 38%,#047857 70%,#7c3aed 100%)',
  colors: COLORS,
  colorNames: COLOR_NAMES,
  highlight: Object.freeze({ mode: 'royal_crown', color: '#f59e0b', accent: '#fde047', lift: 0.21, pulseSpeed: 3.8 }),

  draw_back(g) {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.save();
    rounded(g, 20, 20, W - 40, H - 40, 42);
    g.clip();
    draw_royal_bg(g, '#1b1035');

    const gold = gold_gradient(g);
    draw_crown(g, W / 2, 132, 1.4, 'rgba(250,204,21,0.34)');
    draw_crown(g, W / 2, H - 132, 1.4, 'rgba(250,204,21,0.34)');

    g.save();
    g.translate(W / 2, H / 2);
    g.rotate(-0.42);
    g.fillStyle = '#9f1239';
    g.beginPath();
    g.ellipse(0, 0, 188, 286, 0, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 14;
    g.strokeStyle = gold;
    g.stroke();
    g.rotate(0.18);
    g.font = FONT.replace('{px}', '132');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 20;
    g.strokeStyle = '#140826';
    g.strokeText('UNO', 0, 6);
    g.fillStyle = '#ffffff';
    g.fillText('UNO', 0, 6);
    g.restore();
    g.restore();

    g.strokeStyle = '#ca8a04';
    g.lineWidth = 10;
    rounded(g, 5, 5, W - 10, H - 10, 60);
    g.stroke();
  },

  draw_front(g, card, m) {
    const wild = card.color === CardColor.WILD;
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.save();
    rounded(g, 20, 20, W - 40, H - 40, 42);
    g.clip();

    if (card.type === CardType.DISCARD_ALL && !wild) {
      draw_discard_all_face(g, COLORS[card.color]);
      g.restore();
      g.strokeStyle = '#ca8a04';
      g.lineWidth = 10;
      rounded(g, 5, 5, W - 10, H - 10, 60);
      g.stroke();
      return;
    }

    const gold = gold_gradient(g);
    if (wild) {
      draw_royal_bg(g, '#1b1035');
      g.save();
      g.translate(W / 2, H / 2);
      g.rotate(-0.38);
      for (const [col, at] of [
        [COLORS[CardColor.RED], 0],
        [COLORS[CardColor.BLUE], 0.5],
        [COLORS[CardColor.YELLOW], 1],
        [COLORS[CardColor.GREEN], 1.5],
      ]) {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, 184, at * Math.PI, (at + 0.5) * Math.PI);
        g.closePath();
        g.fill();
      }
      g.lineWidth = 14;
      g.strokeStyle = gold;
      g.beginPath();
      g.ellipse(0, 0, 180, 260, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    } else {
      draw_royal_bg(g, COLORS[card.color]);
      g.save();
      g.translate(W / 2, H / 2);
      g.rotate(-0.38);
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.ellipse(0, 0, 174, 266, 0, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = 12;
      g.strokeStyle = gold;
      g.stroke();
      g.restore();
    }

    draw_crown(g, W - 76, 76, 0.72, 'rgba(250,204,21,0.85)');
    draw_crown(g, 76, H - 76, 0.72, 'rgba(250,204,21,0.85)');

    const size = m.big.length >= 3 ? 150 : (m.big.length === 2 ? 212 : 264);
    const dy = m.small ? -26 : 12;
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = FONT.replace('{px}', String(size));
    g.lineWidth = 20;
    g.strokeStyle = '#111118';
    g.strokeText(m.big, W / 2, H / 2 + dy);
    g.fillStyle = wild ? '#ffffff' : COLORS[card.color];
    g.fillText(m.big, W / 2, H / 2 + dy);
    if (m.small) {
      g.font = FONT.replace('{px}', '66');
      g.lineWidth = 12;
      g.strokeStyle = '#111118';
      g.strokeText(m.small, W / 2, H / 2 + 112);
      g.fillStyle = wild ? '#ffffff' : COLORS[card.color];
      g.fillText(m.small, W / 2, H / 2 + 112);
    }
    g.restore();

    const corner = card.type === CardType.WILD ? '★' : m.big;
    g.save();
    g.font = FONT.replace('{px}', corner.length >= 3 ? '56' : '80');
    g.fillStyle = '#ffffff';
    g.strokeStyle = '#111118';
    g.lineWidth = 8;
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.strokeText(corner, 58, 54);
    g.fillText(corner, 58, 54);
    g.translate(W - 58, H - 54);
    g.rotate(Math.PI);
    g.strokeText(corner, 0, 0);
    g.fillText(corner, 0, 0);
    g.restore();

    g.restore();
    g.strokeStyle = '#ca8a04';
    g.lineWidth = 10;
    rounded(g, 5, 5, W - 10, H - 10, 60);
    g.stroke();
  },
};
