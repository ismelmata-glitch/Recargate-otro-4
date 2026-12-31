// Estilo de cartas: Dulce Nube (escenario dulce).
// Blanco glaseado limpio, rayas de caramelo y chispas visibles por toda la carta.
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

export default create_themed_style({
  id: 'dulce',
  cat: 'planet',
  scenario: 'dulce',
  badge: 'Planeta',
  icon: '🍩',
  name: 'Dulce Nube',
  subtitle: 'Glaseado blanco y chispas de caramelo',
  thumb: 'linear-gradient(145deg,#ef2f3f 0%,#0ea5e9 36%,#1db954 68%,#facc15 100%)',
  colors: {
    [CardColor.RED]: '#ef2f3f',
    [CardColor.BLUE]: '#0ea5e9',
    [CardColor.GREEN]: '#1db954',
    [CardColor.YELLOW]: '#facc15',
    [CardColor.WILD]: '#3f163b',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'candy_sprinkles', color: '#f472b6', accent: '#fde047', lift: 0.2, pulseSpeed: 4.6 },
  outerBg: '#ffffff',
  backBg: '#4c1d4b',
  rimStroke: '#f472b6',
  ovalFill: '#ffffff',
  ovalStroke: '#ffffff',
  ovalStrokeWidth: 10,
  backOvalFill: '#ec4899',
  backOvalStroke: '#ffffff',
  backOvalWidth: 14,
  backUnoFill: '#ffffff',
  backUnoStroke: '#4c1d4b',
  discardCardFill: '#ffffff',
  discardCardStroke: '#4c1d4b',
  discardOvalStroke: '#fbcfe8',

  draw_bg(g, { W, H, isBack }) {
    // Rayas de caramelo bien definidas
    g.save();
    g.fillStyle = isBack ? 'rgba(244,114,182,0.18)' : 'rgba(255,255,255,0.22)';
    for (let x = -H; x < W + H; x += 84) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 34, 0);
      g.lineTo(x - H * 0.6 + 34, H);
      g.lineTo(x - H * 0.6, H);
      g.closePath();
      g.fill();
    }
    // Glaseado festoneado nítido arriba
    g.fillStyle = isBack ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.38)';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(W, 0);
    g.lineTo(W, 96);
    for (let x = W; x >= 0; x -= 64) {
      g.quadraticCurveTo(x - 16, 134, x - 32, 96);
      g.quadraticCurveTo(x - 48, 70, x - 64, 96);
    }
    g.closePath();
    g.fill();

    // Chispas de colores con borde sutil para que resalten
    const sprinkles = [
      [112, 168, 0.4, '#38bdf8'], [414, 150, -0.5, '#f43f5e'],
      [94, 610, -0.3, '#34d399'], [414, 622, 0.6, '#f472b6'],
      [182, 676, 0.2, '#ffffff'], [344, 84, -0.4, '#a7f3d0'],
    ];
    for (const [x, y, a, c] of sprinkles) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = c;
      g.strokeStyle = 'rgba(0,0,0,0.28)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.roundRect ? g.roundRect(-14, -5, 28, 10, 5) : g.rect(-14, -5, 28, 10);
      g.fill();
      g.stroke();
      g.restore();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    g.save();
    g.strokeStyle = 'rgba(249,168,212,0.38)';
    g.lineWidth = 48;
    g.beginPath();
    g.arc(W / 2, H / 2, 168, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  },
});
