// Estilo de cartas: Templo Sakura (escenario templo_sakura).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

function draw_sakura_petal(g, x, y, s, rot, col, alpha) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  g.globalAlpha = alpha;
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(0, 14);
  g.bezierCurveTo(-13, 6, -15, -10, -5, -16);
  // Muesca característica del pétalo de sakura
  g.lineTo(0, -10);
  g.lineTo(5, -16);
  g.bezierCurveTo(15, -10, 13, 6, 0, 14);
  g.closePath();
  g.fill();
  g.restore();
}

function draw_sakura_blossom(g, cx, cy, r, col, centerCol, alpha) {
  g.save();
  g.translate(cx, cy);
  g.globalAlpha = alpha;
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate((i * Math.PI * 2) / 5);
    draw_sakura_petal(g, 0, -r * 0.56, r / 26, 0, col, 1);
    g.restore();
  }
  g.fillStyle = centerCol;
  g.beginPath(); g.arc(0, 0, r * 0.2, 0, Math.PI * 2); g.fill();
  g.restore();
}

function draw_torii(g, cx, by, s, col, alpha) {
  g.save();
  g.translate(cx, by);
  g.scale(s, s);
  g.globalAlpha = alpha;
  g.fillStyle = col;

  // Pilares
  g.fillRect(-58, -110, 16, 110);
  g.fillRect(42, -110, 16, 110);

  // Viga inferior (nuki)
  g.fillRect(-76, -86, 152, 12);

  // Tablilla central (gakuzuka)
  g.fillRect(-8, -116, 16, 30);

  // Viga superior curva (kasagi)
  g.beginPath();
  g.moveTo(-98, -124);
  g.quadraticCurveTo(0, -110, 98, -124);
  g.lineTo(92, -108);
  g.quadraticCurveTo(0, -98, -92, -108);
  g.closePath();
  g.fill();
  g.restore();
}

const PETALS = [
  [84, 146, 1.05, 0.55],
  [184, 88, 0.85, -0.4],
  [318, 92, 1.15, 0.85],
  [426, 164, 0.9, -0.75],
  [66, 326, 0.95, 1.2],
  [448, 302, 1.15, 0.3],
  [82, 492, 1.1, -0.55],
  [432, 474, 0.85, 1.05],
  [158, 636, 1.0, -0.9],
  [352, 650, 0.9, 0.4],
  [248, 178, 0.78, 1.4],
  [272, 578, 0.82, -1.1],
];

export default create_themed_style({
  id: 'templo_sakura',
  cat: 'interior',
  scenario: 'templo_sakura',
  badge: 'Santuario',
  icon: '🌸',
  name: 'Templo Sakura',
  subtitle: 'Torii y pétalos flotantes',
  thumb: 'linear-gradient(145deg,#e42532 0%,#1268df 36%,#149e46 68%,#f5c400 100%)',
  colors: {
    [CardColor.RED]: '#e42532',
    [CardColor.BLUE]: '#1268df',
    [CardColor.GREEN]: '#149e46',
    [CardColor.YELLOW]: '#f5c400',
    [CardColor.WILD]: '#1b1124',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'sakura_petals', color: '#ffffff', accent: '#fda4af', lift: 0.2, pulseSpeed: 3.6 },
  outerBg: '#ffffff',
  backOuterBg: '#190f22',
  backBg: '#1b1124',
  rimStroke: '#cbd5e1',
  backRimStroke: '#e2e8f0',
  darkOval: true,
  ovalFill: 'rgba(24,16,32,0.88)',
  ovalStroke: '#ffffff',
  ovalStrokeWidth: 11,
  wildCenterTint: 'rgba(24,16,32,0.48)',
  wildOvalStroke: '#ffffff',
  textStroke: '#09040d',
  cornerStroke: '#09040d',
  backOvalFill: '#be123c',
  backOvalStroke: '#ffffff',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#09040d',

  draw_bg(g, { wild, W, H, isBack }) {
    const dark = isBack || wild;
    const petalCol = '#ffffff';

    g.save();
    // Sin recubrimiento rosado: fondo limpio y vivo en cartas de color
    if (dark) {
      const bg = g.createRadialGradient(W / 2, H / 2, 24, W / 2, H / 2, 430);
      bg.addColorStop(0, '#3a1a36');
      bg.addColorStop(1, '#140b1c');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
    }

    // Rama delicada en la esquina superior derecha
    g.strokeStyle = dark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.26)';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(W - 18, 224);
    g.quadraticCurveTo(W - 120, 146, W - 216, 128);
    g.stroke();
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(W - 118, 158);
    g.quadraticCurveTo(W - 148, 102, W - 134, 58);
    g.stroke();

    // Silueta de Torii en la base central
    draw_torii(g, W / 2, H - 36, 1.48, dark ? '#fda4af' : '#ffffff', dark ? 0.24 : 0.22);

    // Pétalos de sakura flotando por todo el fondo
    for (const [px, py, s, rot] of PETALS) {
      draw_sakura_petal(g, px, py, s, rot, petalCol, dark ? 0.34 : 0.34);
    }

    // Doble marco sereno en blanco puro
    g.strokeStyle = 'rgba(255,255,255,0.44)';
    g.lineWidth = 5;
    rounded_rect(g, 32, 32, W - 64, H - 64, 28);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.22)';
    g.lineWidth = 2;
    rounded_rect(g, 46, 46, W - 92, H - 92, 20);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { wild, W, H, isBack }) {
    const center = isBack || wild ? '#fda4af' : 'rgba(255,255,255,0.6)';
    draw_sakura_blossom(g, W - 78, 78, 24, '#ffffff', center, 0.92);
    draw_sakura_blossom(g, 78, H - 78, 24, '#ffffff', center, 0.92);
  },
});
