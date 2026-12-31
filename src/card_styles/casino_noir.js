// Estilo de cartas: Casino Royal Noir (escenario casino_noir).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'casino_noir',
  cat: 'interior',
  scenario: 'casino_noir',
  badge: 'VIP',
  icon: '🎲',
  name: 'Casino Royal Noir',
  subtitle: 'Terciopelo carmesí y oro líquido',
  thumb: 'linear-gradient(145deg,#d81f26 0%,#1a5cd9 36%,#149642 68%,#f5c400 100%)',
  colors: {
    [CardColor.RED]: '#d81f26',
    [CardColor.BLUE]: '#1a5cd9',
    [CardColor.GREEN]: '#149642',
    [CardColor.YELLOW]: '#f5c400',
    [CardColor.WILD]: '#090507',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'archive_seal', color: '#fde68a', accent: '#f59e0b', lift: 0.2, pulseSpeed: 4.2 },
  outerBg: '#14080d',
  backBg: '#090507',
  rimStroke: '#ffffff',
  darkOval: true,
  ovalFill: 'rgba(9,5,7,0.88)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(9,5,7,0.48)',
  wildOvalStroke: '#ffffff',
  textStroke: '#040203',
  cornerStroke: '#040203',
  backOvalFill: '#881337',
  backOvalStroke: '#ffffff',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#040203',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    if (isBack || wild) {
      const bg = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 420);
      bg.addColorStop(0, 'rgba(136,19,55,0.68)');
      bg.addColorStop(1, '#090507');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
    }

    // Enrejado limpio de rombos de casino
    g.save();
    g.strokeStyle = isBack || wild ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.18)';
    g.lineWidth = 2.5;
    for (let p = -H; p < W + H; p += 52) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p + H, H); g.stroke();
      g.beginPath(); g.moveTo(p, H); g.lineTo(p + H, 0); g.stroke();
    }

    // Doble marco limpio blanco/oro
    g.strokeStyle = isBack || wild ? '#fde68a' : '#ffffff';
    g.lineWidth = 7;
    rounded_rect(g, 32, 32, W - 64, H - 64, 24);
    g.stroke();

    g.strokeStyle = isBack || wild ? 'rgba(253,230,138,0.52)' : 'rgba(255,255,255,0.45)';
    g.lineWidth = 3;
    rounded_rect(g, 48, 48, W - 96, H - 96, 16);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Rombos de póker nítidos en las esquinas libres
    g.save();
    g.fillStyle = '#ffffff';
    for (const [cx, cy] of [[W - 74, 74], [74, H - 74]]) {
      g.beginPath();
      g.moveTo(cx, cy - 16); g.lineTo(cx + 12, cy); g.lineTo(cx, cy + 16); g.lineTo(cx - 12, cy);
      g.closePath(); g.fill();
    }
    g.restore();
  },
});
