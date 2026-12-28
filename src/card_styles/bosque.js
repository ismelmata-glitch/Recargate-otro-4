// Estilo de cartas: Bosque Encantado (escenario bosque).
// Setas mágicas en esquinas, luciérnagas luminosas y 4 colores vibrantes (Carmesí, Cian, Esmeralda, Violeta).
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

function draw_mini_mushroom(g, x, y, rot) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  // Tallo blanco
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.roundRect ? g.roundRect(-7, -2, 14, 18, 5) : g.rect(-7, -2, 14, 18);
  g.fill();
  // Sombrero rojo con lunares blancos
  g.fillStyle = '#e11d48';
  g.beginPath();
  g.arc(0, 0, 20, Math.PI, 0);
  g.closePath();
  g.fill();
  g.strokeStyle = '#111827';
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = '#ffffff';
  for (const [dx, dy, r] of [[-8, -7, 3.2], [0, -12, 3.5], [8, -7, 3.2]]) {
    g.beginPath(); g.arc(dx, dy, r, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

export default create_themed_style({
  id: 'bosque',
  cat: 'planet',
  scenario: 'bosque',
  badge: 'Planeta',
  icon: '🍄',
  name: 'Bosque Encantado',
  subtitle: 'Hongos mágicos (Carmesí, Cian, Esmeralda, Violeta)',
  thumb: 'linear-gradient(145deg,#e11d48 0%,#06b6d4 38%,#16a34a 70%,#9333ea 100%)',
  colors: {
    [CardColor.RED]: '#e11d48',
    [CardColor.BLUE]: '#06b6d4',
    [CardColor.GREEN]: '#16a34a',
    [CardColor.YELLOW]: '#9333ea',
    [CardColor.WILD]: '#0d2319',
  },
  colorNames: ['Carmesí', 'Cian', 'Esmeralda', 'Violeta'],
  highlight: { mode: 'fireflies', color: '#4ade80', accent: '#fef08a', lift: 0.2, pulseSpeed: 4.4 },
  outerBg: '#ffffff',
  backBg: '#0d2319',
  rimStroke: '#16a34a',
  ovalFill: '#ffffff',
  ovalStroke: '#86efac',
  ovalStrokeWidth: 8,
  backOvalFill: '#be123c',
  backOvalStroke: '#86efac',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#0d2319',
  discardCardFill: '#ffffff',
  discardCardStroke: '#0d2319',
  discardOvalStroke: '#bbf7d0',

  draw_bg(g, { W, H, isBack }) {
    // Luciérnagas brillantes con halo visible alrededor del óvalo
    const dots = [
      [94, 178, 24], [420, 146, 22], [108, 608, 26], [412, 622, 24],
      [256, 108, 16], [72, 392, 18], [440, 396, 18], [326, 672, 16],
    ];
    g.save();
    for (const [x, y, r] of dots) {
      g.fillStyle = isBack ? 'rgba(134,239,172,0.28)' : 'rgba(255,255,255,0.3)';
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = isBack ? '#bbf7d0' : '#ffffff';
      g.beginPath();
      g.arc(x, y, r * 0.42, 0, Math.PI * 2);
      g.fill();
    }
    // Colina boscosa en la base
    g.fillStyle = isBack ? 'rgba(22,163,74,0.28)' : 'rgba(10,36,20,0.11)';
    g.beginPath();
    g.moveTo(0, H * 0.78);
    g.quadraticCurveTo(W * 0.5, H * 0.69, W, H * 0.8);
    g.lineTo(W, H);
    g.lineTo(0, H);
    g.closePath();
    g.fill();
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Gran sombrero de hongo rojo tras el óvalo UNO
    g.save();
    g.fillStyle = 'rgba(225,29,72,0.48)';
    g.beginPath();
    g.arc(W / 2, H * 0.38, 175, Math.PI, 0);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    for (const [sx, sy, sr] of [[-82, -56, 20], [0, -100, 24], [84, -54, 18]]) {
      g.beginPath();
      g.arc(W / 2 + sx, H * 0.38 + sy, sr, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  },

  draw_frame(g, { W, H, isBack }) {
    // Honguitos y hojas visibles en esquinas opuestas
    if (!isBack) {
      draw_mini_mushroom(g, W - 72, 74, 0.16);
      draw_mini_mushroom(g, 72, H - 74, Math.PI + 0.16);
    }
  },
});
