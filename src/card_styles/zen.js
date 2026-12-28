// Estilo de cartas: Jardín Zen (escenario zen).
// Papel blanco limpio, ondas de arena rastrillada, flores de sakura de 5 pétalos y círculo Enso.
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

function draw_sakura(g, cx, cy, r) {
  g.save();
  g.translate(cx, cy);
  g.fillStyle = '#fbcfe8';
  g.strokeStyle = '#be185d';
  g.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate((i * Math.PI * 2) / 5);
    g.beginPath();
    g.ellipse(0, -r * 0.65, r * 0.36, r * 0.56, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }
  g.fillStyle = '#be185d';
  g.beginPath(); g.arc(0, 0, r * 0.24, 0, Math.PI * 2); g.fill();
  g.restore();
}

export default create_themed_style({
  id: 'zen',
  cat: 'interior',
  scenario: 'zen',
  badge: 'Mesa',
  icon: '🌸',
  name: 'Jardín Zen',
  subtitle: 'Flores de cerezo (Cereza, Cielo, Bambú, Púrpura)',
  thumb: 'linear-gradient(145deg,#e11d48 0%,#0284c7 38%,#15803d 70%,#9333ea 100%)',
  colors: {
    [CardColor.RED]: '#e11d48',
    [CardColor.BLUE]: '#0284c7',
    [CardColor.GREEN]: '#15803d',
    [CardColor.YELLOW]: '#9333ea',
    [CardColor.WILD]: '#1b281e',
  },
  colorNames: ['Cereza', 'Cielo', 'Bambú', 'Púrpura'],
  highlight: { mode: 'sakura_petals', color: '#ec4899', accent: '#fde047', lift: 0.21, pulseSpeed: 3.7 },
  outerBg: '#ffffff',
  backBg: '#1b2620',
  rimStroke: '#15803d',
  ovalFill: '#ffffff',
  ovalStroke: '#f472b6',
  ovalStrokeWidth: 8,
  backOvalFill: '#be185d',
  backOvalStroke: '#fbcfe8',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#1b2620',
  discardCardFill: '#ffffff',
  discardCardStroke: '#1b281e',
  discardOvalStroke: '#fbcfe8',

  draw_bg(g, { W, H, isBack }) {
    // Ondas concéntricas nítidas de arena rastrillada
    g.save();
    g.strokeStyle = isBack ? 'rgba(251,207,232,0.2)' : 'rgba(255,255,255,0.28)';
    g.lineWidth = 4.5;
    for (let r = 130; r <= 310; r += 44) {
      g.beginPath();
      g.arc(W / 2, H / 2, r, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Trazo circular Enso abierto tras el óvalo
    g.save();
    g.strokeStyle = 'rgba(244,114,182,0.44)';
    g.lineWidth = 18;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(W / 2, H / 2, 204, 0.35, Math.PI * 1.88);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Flores de sakura nítidas de 5 pétalos en esquinas libres
    draw_sakura(g, W - 74, 74, 22);
    draw_sakura(g, 74, H - 74, 22);
  },
});
