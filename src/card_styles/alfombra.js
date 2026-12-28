// Estilo de cartas: Piso de la Sala (escenario alfombra).
// Tejido boho vibrante con flecos blancos, grecas zigzag y 4 colores vivos (Magenta, Turquesa, Lima, Naranja).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'alfombra',
  cat: 'interior',
  scenario: 'alfombra',
  badge: 'Piso',
  icon: '🧶',
  name: 'Piso de la Sala',
  subtitle: 'Telar boho (Magenta, Turquesa, Lima, Naranja)',
  thumb: 'linear-gradient(145deg,#db2777 0%,#06b6d4 38%,#65a30d 70%,#f97316 100%)',
  colors: {
    [CardColor.RED]: '#db2777',
    [CardColor.BLUE]: '#06b6d4',
    [CardColor.GREEN]: '#65a30d',
    [CardColor.YELLOW]: '#f97316',
    [CardColor.WILD]: '#2e1065',
  },
  colorNames: ['Magenta', 'Turquesa', 'Lima', 'Naranja'],
  highlight: { mode: 'boho_stitch', color: '#e879f9', accent: '#67e8f9', lift: 0.17, pulseSpeed: 4.0 },
  outerBg: '#ffffff',
  backBg: '#2e1065',
  rimStroke: '#a855f7',
  ovalFill: '#ffffff',
  ovalStroke: '#e9d5ff',
  ovalStrokeWidth: 8,
  backOvalFill: '#db2777',
  backOvalStroke: '#67e8f9',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#2e1065',
  discardCardFill: '#ffffff',
  discardCardStroke: '#2e1065',
  discardOvalStroke: '#f5d0fe',

  draw_bg(g, { W, H, isBack }) {
    // Bandas zigzag tejidas arriba y abajo
    g.save();
    g.strokeStyle = isBack ? 'rgba(103,232,249,0.24)' : 'rgba(255,255,255,0.28)';
    g.lineWidth = 6;
    for (const yBase of [76, H - 76]) {
      g.beginPath();
      for (let x = 0, i = 0; x <= W; x += 32, i++) {
        const y = yBase + (i % 2 === 0 ? -14 : 14);
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
    // Pespunte blanco interior
    g.setLineDash([12, 10]);
    g.strokeStyle = isBack ? 'rgba(244,114,182,0.55)' : 'rgba(255,255,255,0.55)';
    g.lineWidth = 4;
    rounded_rect(g, 36, 36, W - 72, H - 72, 28);
    g.stroke();
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Rombo boho de telar tras el óvalo
    g.save();
    g.strokeStyle = 'rgba(103,232,249,0.34)';
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(W / 2, 76);
    g.lineTo(W - 64, H / 2);
    g.lineTo(W / 2, H - 76);
    g.lineTo(64, H / 2);
    g.closePath();
    g.stroke();
    g.restore();
  },
});
