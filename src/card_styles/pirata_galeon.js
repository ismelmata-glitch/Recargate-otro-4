// Estilo de cartas: Cubierta del Galeón (escenario pirata_galeon).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'pirata_galeon',
  cat: 'interior',
  scenario: 'pirata_galeon',
  badge: 'Navío',
  icon: '⚓',
  name: 'Cubierta del Galeón',
  subtitle: 'Madera salitre y brújula de altamar',
  thumb: 'linear-gradient(180deg,#061321 0%,#5c3a21 52%,#f59e0b 100%)',
  colors: {
    [CardColor.RED]: '#be123c',
    [CardColor.BLUE]: '#0284c7',
    [CardColor.GREEN]: '#15803d',
    [CardColor.YELLOW]: '#f59e0b',
    [CardColor.WILD]: '#061321',
  },
  colorNames: ['Bandera', 'Altamar', 'Esmeralda', 'Doblón'],
  highlight: { mode: 'archive_seal', color: '#f59e0b', accent: '#38bdf8', lift: 0.2, pulseSpeed: 4.0 },
  outerBg: '#1e293b',
  backBg: '#061321',
  rimStroke: '#f59e0b',
  darkOval: true,
  ovalFill: 'rgba(6,19,33,0.88)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(6,19,33,0.52)',
  wildOvalStroke: '#fde68a',
  textStroke: '#02060c',
  cornerStroke: '#02060c',
  backOvalFill: '#5c3a21',
  backOvalStroke: '#f59e0b',
  backOvalWidth: 12,
  backUnoFill: '#f8fafc',
  backUnoStroke: '#02060c',
  discardCardFill: '#1e293b',
  discardCardStroke: '#f59e0b',
  discardArrowColor: '#38bdf8',
  discardOvalStroke: '#f59e0b',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const bg = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 420);
    bg.addColorStop(0, isBack || wild ? 'rgba(92,58,33,0.72)' : 'rgba(248,250,252,0.14)');
    bg.addColorStop(1, isBack || wild ? '#061321' : 'rgba(30,41,59,0.42)');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Rayos de rosa de los vientos
    g.save();
    g.fillStyle = isBack || wild ? '#f59e0b' : 'rgba(253,230,138,0.18)';
    g.globalAlpha = isBack || wild ? 0.2 : 1;
    for (let i = 0; i < 16; i++) {
      g.beginPath();
      g.moveTo(W / 2, H / 2);
      g.arc(W / 2, H / 2, H, (i * Math.PI) / 8, ((i + 0.4) * Math.PI) / 8);
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 1;

    // Doble marco de bronce naval
    g.strokeStyle = isBack || wild ? '#f59e0b' : hex;
    g.lineWidth = 10;
    rounded_rect(g, 30, 30, W - 60, H - 60, 24);
    g.stroke();

    g.strokeStyle = isBack || wild ? 'rgba(245,158,11,0.68)' : 'rgba(56,189,248,0.68)';
    g.lineWidth = 3.5;
    rounded_rect(g, 48, 48, W - 96, H - 96, 16);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    g.save();
    g.fillStyle = '#f59e0b';
    for (const [cx, cy] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) {
      g.beginPath(); g.arc(cx, cy, 10, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  },
});
