// Estilo de cartas: Mesa de Café (escenario mesa).
// Porcelana blanca, espresso oscuro y 4 sabores de barra (Frambuesa, Azul, Matcha, Moka).
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

export default create_themed_style({
  id: 'mesa',
  cat: 'interior',
  scenario: 'mesa',
  badge: 'Mesa',
  icon: '☕',
  name: 'Mesa de Café',
  subtitle: 'Porcelana limpia y colores vivos',
  thumb: 'linear-gradient(145deg,#e2272f 0%,#0280cc 36%,#189e45 68%,#f2c200 100%)',
  colors: {
    [CardColor.RED]: '#e2272f',
    [CardColor.BLUE]: '#0280cc',
    [CardColor.GREEN]: '#189e45',
    [CardColor.YELLOW]: '#f2c200',
    [CardColor.WILD]: '#1c1917',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'steam_swirl', color: '#f59e0b', accent: '#fde047', lift: 0.20, pulseSpeed: 3.8 },
  outerBg: '#ffffff',
  backBg: '#1c1917',
  rimStroke: '#57534e',
  ovalFill: '#ffffff',
  ovalStroke: '#a8a29e',
  ovalStrokeWidth: 8,
  backOvalFill: '#e2272f',
  backOvalStroke: '#ffffff',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#1c1917',
  discardCardFill: '#ffffff',
  discardCardStroke: '#1c1917',
  discardOvalStroke: '#e7e5e4',

  draw_bg(g, { W, H, isBack }) {
    // Ondas finas de espuma latte sobre el fondo limpio
    g.save();
    g.strokeStyle = isBack ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.22)';
    g.lineWidth = 6;
    for (const r of [140, 210, 280]) {
      g.beginPath();
      g.arc(W / 2, H / 2, r, 0.2, Math.PI * 1.35);
      g.stroke();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Aros concéntricos de taza de porcelana blanca
    g.save();
    g.strokeStyle = 'rgba(255,255,255,0.3)';
    g.lineWidth = 8;
    g.beginPath(); g.arc(W / 2, H / 2, 206, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 4;
    g.beginPath(); g.arc(W / 2, H / 2, 232, 0.4, Math.PI * 1.6); g.stroke();
    g.restore();
  },
});
