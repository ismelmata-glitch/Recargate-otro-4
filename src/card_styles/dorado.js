// Estilo de cartas: Edición Real (Dorada).
//
// Joyas puras de colores vivos enmarcadas en oro metálico brillante sobre blanco limpio.
import { CardColor, CardType } from '../card_data.js';
import { CARD_TEX_W as W, CARD_TEX_H as H, CARD_FONT as FONT, rounded_rect as rounded } from './_shared.js';

const COLORS = Object.freeze({
  [CardColor.RED]: '#e01b24',
  [CardColor.BLUE]: '#0068e6',
  [CardColor.GREEN]: '#0fa846',
  [CardColor.YELLOW]: '#ffcf00',
  [CardColor.WILD]: '#17102e',
});

const COLOR_NAMES = Object.freeze(['Rojo', 'Azul', 'Verde', 'Amarillo']);

function gold_gradient(g) {
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, '#fff9d6');
  gr.addColorStop(0.28, '#ffd43b');
  gr.addColorStop(0.54, '#f59e0b');
  gr.addColorStop(0.78, '#fff1a8');
  gr.addColorStop(1, '#d97706');
  return gr;
}

function draw_crown(g, cx, cy, s, col, strokeCol) {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.beginPath();
  g.moveTo(-28, 16);
  g.lineTo(-34, -14);
  g.lineTo(-14, 2);
  g.lineTo(0, -24);
  g.lineTo(14, 2);
  g.lineTo(34, -14);
  g.lineTo(28, 16);
  g.closePath();
  if (strokeCol) {
    g.lineWidth = 6;
    g.lineJoin = 'round';
    g.strokeStyle = strokeCol;
    g.stroke();
  }
  g.fillStyle = col;
  g.fill();
  g.restore();
}

function draw_royal_bg(g, baseCol, isDark) {
  // Color joya 100% puro y vivo, SIN recubrimiento amarillento ni marrón
  g.fillStyle = baseCol;
  g.fillRect(0, 0, W, H);

  if (isDark) {
    const bg = g.createRadialGradient(W / 2, H / 2, 24, W / 2, H / 2, 430);
    bg.addColorStop(0, '#2e1d5c');
    bg.addColorStop(1, '#120b24');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
  } else {
    // Sutil destello blanco puro superior para dar brillo de esmalte joya
    const sheen = g.createRadialGradient(W * 0.34, H * 0.24, 10, W * 0.34, H * 0.24, 340);
    sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sheen;
    g.fillRect(0, 0, W, H);
  }

  // Doble filigrana real limpia
  const gold = gold_gradient(g);
  g.save();
  g.strokeStyle = isDark ? gold : 'rgba(255,255,255,0.68)';
  g.lineWidth = 7;
  rounded(g, 34, 34, W - 68, H - 68, 34);
  g.stroke();
  g.strokeStyle = isDark ? 'rgba(255,241,168,0.45)' : 'rgba(255,255,255,0.34)';
  g.lineWidth = 2.5;
  rounded(g, 48, 48, W - 96, H - 96, 26);
  g.stroke();
  g.restore();
}

function draw_royal_outer_frame(g) {
  g.save();
  g.strokeStyle = gold_gradient(g);
  g.lineWidth = 14;
  rounded(g, 7, 7, W - 14, H - 14, 58);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.6)';
  g.lineWidth = 2;
  rounded(g, 13, 13, W - 26, H - 26, 52);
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
    g.fillStyle = '#ffffff';
    g.fill();
    g.lineWidth = 4.2;
    g.strokeStyle = '#111118';
    g.stroke();
    g.restore();
  }
  g.strokeStyle = '#111118';
  g.lineWidth = 7.2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-36, 18);
  g.quadraticCurveTo(4, -22, 48, -4);
  g.stroke();
  g.fillStyle = '#111118';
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
  g.strokeStyle = '#111118';
  g.lineJoin = 'round';
  g.stroke();
}

function draw_discard_all_face(g, colHex) {
  draw_royal_bg(g, colHex, false);

  // Óvalo central blanco puro y bordes limpios
  g.save();
  g.translate(W / 2, H / 2);
  g.rotate(-0.36);
  g.lineWidth = 20;
  g.strokeStyle = '#ffffff';
  g.beginPath();
  g.ellipse(0, 0, 184, 282, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  g.save();
  g.fillStyle = 'rgba(0,0,0,0.16)';
  g.beginPath();
  g.ellipse(186, 560, 108, 42, 0, 0, Math.PI * 2);
  g.fill();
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
    g.lineWidth = 9;
    g.strokeStyle = '#111118';
    g.stroke();
    g.restore();
  }

  g.save();
  g.strokeStyle = '#111118';
  g.lineWidth = 11.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(328, 326);
  g.quadraticCurveTo(334, 428, 250, 448);
  g.stroke();
  g.fillStyle = '#111118';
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
  subtitle: 'Joyas puras con marco de oro',
  thumb: 'linear-gradient(145deg,#e01b24 0%,#0068e6 36%,#0fa846 68%,#ffcf00 100%)',
  colors: COLORS,
  colorNames: COLOR_NAMES,
  highlight: Object.freeze({ mode: 'royal_crown', color: '#fbbf24', accent: '#ffffff', lift: 0.21, pulseSpeed: 3.8 }),

  draw_back(g) {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.save();
    rounded(g, 22, 22, W - 44, H - 44, 40);
    g.clip();
    draw_royal_bg(g, '#17102e', true);

    const gold = gold_gradient(g);
    draw_crown(g, W / 2, 126, 1.35, 'rgba(255,212,59,0.42)', null);
    draw_crown(g, W / 2, H - 126, 1.35, 'rgba(255,212,59,0.42)', null);

    g.save();
    g.translate(W / 2, H / 2);
    g.rotate(-0.42);
    g.fillStyle = '#be123c';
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
    g.strokeStyle = '#120820';
    g.strokeText('UNO', 0, 6);
    g.fillStyle = '#ffffff';
    g.fillText('UNO', 0, 6);
    g.restore();
    g.restore();

    draw_royal_outer_frame(g);
  },

  draw_front(g, card, m) {
    const wild = card.color === CardColor.WILD;
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.save();
    rounded(g, 22, 22, W - 44, H - 44, 40);
    g.clip();

    if (card.type === CardType.DISCARD_ALL && !wild) {
      draw_discard_all_face(g, COLORS[card.color]);
      g.restore();
      draw_royal_outer_frame(g);
      return;
    }

    const gold = gold_gradient(g);
    if (wild) {
      draw_royal_bg(g, '#17102e', true);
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
      draw_royal_bg(g, COLORS[card.color], false);
      g.save();
      g.translate(W / 2, H / 2);
      g.rotate(-0.38);
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.ellipse(0, 0, 174, 266, 0, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = 10;
      g.strokeStyle = gold;
      g.stroke();
      g.restore();
    }

    draw_crown(g, W - 78, 78, 0.72, '#ffffff', 'rgba(17,17,24,0.45)');
    draw_crown(g, 78, H - 78, 0.72, '#ffffff', 'rgba(17,17,24,0.45)');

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
    draw_royal_outer_frame(g);
  },
};
