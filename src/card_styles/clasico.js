// Estilo de cartas: Clásico.
//
// Para crear un estilo nuevo:
//   1. Copia este archivo en src/card_styles/mi_estilo.js
//   2. Cambia `id`, `name`, `colors` y el dibujo en `draw_back` / `draw_front`
//   3. Importalo y anadelo a STYLE_MODULES en src/card_styles/index.js
import { CardColor, CardType } from '../card_data.js';
import { CARD_TEX_W as W, CARD_TEX_H as H, CARD_FONT as FONT, rounded_rect as rounded } from './_shared.js';

const COLORS = Object.freeze({
  [CardColor.RED]: '#e52521',
  [CardColor.BLUE]: '#0077cc',
  [CardColor.GREEN]: '#16b042',
  [CardColor.YELLOW]: '#f7c600',
  [CardColor.WILD]: '#14151a',
});

/** Icono en miniatura de esquina para Descarta Todo: abanico y flecha curva. */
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
    g.lineWidth = 4.5;
    g.strokeStyle = '#111111';
    g.stroke();
    g.restore();
  }
  g.strokeStyle = '#111111';
  g.lineWidth = 7.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-36, 18);
  g.quadraticCurveTo(4, -22, 48, -4);
  g.stroke();
  g.fillStyle = '#111111';
  g.beginPath();
  g.moveTo(62, 4);
  g.lineTo(39, -15);
  g.lineTo(35, 11);
  g.closePath();
  g.fill();
  g.restore();
}

/** Dibuja una capa de la pila plana inferior de Descarta Todo. */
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
  g.lineWidth = 9;
  g.strokeStyle = '#111111';
  g.lineJoin = 'round';
  g.stroke();
}

/** Cara ilustrada de Descarta Todo, fiel al diseno clasico. */
function draw_discard_all_face(g, colorHex) {
  g.fillStyle = colorHex;
  g.fillRect(0, 0, W, H);

  g.save();
  g.translate(W / 2, H / 2);
  g.rotate(-0.36);
  g.lineWidth = 24;
  g.strokeStyle = '#ffffff';
  g.beginPath();
  g.ellipse(0, 0, 186, 286, 0, 0, Math.PI * 2);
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
    g.lineWidth = 9.5;
    g.strokeStyle = '#111111';
    g.stroke();
    g.restore();
  }

  g.save();
  g.strokeStyle = '#111111';
  g.lineWidth = 11.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(328, 326);
  g.quadraticCurveTo(334, 428, 250, 448);
  g.stroke();
  g.fillStyle = '#111111';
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
  id: 'clasico',
  cat: 'planet',
  scenario: 'clasico',
  badge: 'Planeta',
  icon: '🌴',
  name: 'Isla Clásica',
  subtitle: 'Diseño tradicional vibrante',
  thumb: 'linear-gradient(145deg,#e52521 0%,#0077cc 36%,#1ea841 68%,#f7c600 100%)',
  colors: COLORS,
  highlight: Object.freeze({ mode: 'sunburst', color: '#f59e0b', accent: '#fef08a', lift: 0.21, pulseSpeed: 4.0 }),

  draw_back(g) {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    g.save();
    rounded(g, 24, 24, W - 48, H - 48, 42);
    g.clip();
    g.fillStyle = '#0e0e10'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H / 2); g.rotate(-0.42);
    g.fillStyle = COLORS[CardColor.RED];
    g.beginPath(); g.ellipse(0, 0, 198, 298, 0, 0, Math.PI * 2); g.fill();
    g.rotate(0.18);
    g.font = FONT.replace('{px}', '134');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 22; g.strokeStyle = '#111'; g.strokeText('UNO', 0, 6);
    g.fillStyle = COLORS[CardColor.YELLOW]; g.fillText('UNO', 0, 6);
    g.restore();
    g.restore();
    g.strokeStyle = '#b8c4d0'; g.lineWidth = 10;
    rounded(g, 5, 5, W - 10, H - 10, 60); g.stroke();
  },

  draw_front(g, card, m) {
    const wild = card.color === CardColor.WILD;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    g.save();
    rounded(g, 24, 24, W - 48, H - 48, 42);
    g.clip();

    if (card.type === CardType.DISCARD_ALL && !wild) {
      draw_discard_all_face(g, COLORS[card.color]);
      g.restore();
      g.strokeStyle = '#b8c4d0'; g.lineWidth = 10;
      rounded(g, 5, 5, W - 10, H - 10, 60); g.stroke();
      return;
    }

    if (wild) {
      g.fillStyle = COLORS[CardColor.WILD]; g.fillRect(0, 0, W, H);
      g.save(); g.translate(W / 2, H / 2); g.rotate(-0.38);
      for (const [col, at] of [
        [COLORS[CardColor.RED], 0],
        [COLORS[CardColor.BLUE], 0.5],
        [COLORS[CardColor.YELLOW], 1],
        [COLORS[CardColor.GREEN], 1.5],
      ]) {
        g.fillStyle = col; g.beginPath(); g.moveTo(0, 0);
        g.arc(0, 0, 194, at * Math.PI, (at + 0.5) * Math.PI); g.closePath(); g.fill();
      }
      g.lineWidth = 18; g.strokeStyle = '#ffffff';
      g.beginPath(); g.ellipse(0, 0, 184, 265, 0, 0, Math.PI * 2); g.stroke();
      g.restore();
    } else {
      g.fillStyle = COLORS[card.color]; g.fillRect(0, 0, W, H);
      g.save(); g.translate(W / 2, H / 2); g.rotate(-0.38);
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(0, 0, 182, 276, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    const size = m.big.length >= 3 ? 150 : (m.big.length === 2 ? 212 : 264);
    const dy = m.small ? -26 : 12;
    g.save();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = FONT.replace('{px}', String(size));
    g.lineWidth = 22; g.strokeStyle = '#111';
    g.strokeText(m.big, W / 2, H / 2 + dy);
    g.fillStyle = wild ? '#ffffff' : COLORS[card.color];
    g.fillText(m.big, W / 2, H / 2 + dy);
    if (m.small) {
      g.font = FONT.replace('{px}', '66');
      g.lineWidth = 12; g.strokeStyle = '#111';
      g.strokeText(m.small, W / 2, H / 2 + 112);
      g.fillStyle = wild ? '#ffffff' : COLORS[card.color];
      g.fillText(m.small, W / 2, H / 2 + 112);
    }
    g.restore();

    const corner = card.type === CardType.WILD ? '★' : m.big;
    g.font = FONT.replace('{px}', corner.length >= 3 ? '58' : '84');
    g.fillStyle = '#ffffff'; g.strokeStyle = '#111'; g.lineWidth = 9;
    g.textAlign = 'left'; g.textBaseline = 'top';
    g.strokeText(corner, 48, 42); g.fillText(corner, 48, 42);
    g.save(); g.translate(W - 48, H - 42); g.rotate(Math.PI);
    g.strokeText(corner, 0, 0); g.fillText(corner, 0, 0);
    g.restore();

    g.restore();
    g.strokeStyle = '#b8c4d0'; g.lineWidth = 10;
    rounded(g, 5, 5, W - 10, H - 10, 60); g.stroke();
  },
};
