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
  thumb: 'linear-gradient(180deg,#090507 0%,#881337 52%,#fde68a 100%)',
  colors: {
    [CardColor.RED]: '#be123c',
    [CardColor.BLUE]: '#1d4ed8',
    [CardColor.GREEN]: '#047857',
    [CardColor.YELLOW]: '#eab308',
    [CardColor.WILD]: '#090507',
  },
  colorNames: ['Carmesí', 'Zafiro', 'Esmeralda', 'Oro'],
  highlight: { mode: 'archive_seal', color: '#fde68a', accent: '#f59e0b', lift: 0.2, pulseSpeed: 4.2 },
  outerBg: '#2a0a14',
  backBg: '#090507',
  rimStroke: '#fde68a',
  darkOval: true,
  ovalFill: 'rgba(9,5,7,0.88)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(9,5,7,0.52)',
  wildOvalStroke: '#fde68a',
  textStroke: '#040203',
  cornerStroke: '#040203',
  backOvalFill: '#881337',
  backOvalStroke: '#fde68a',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#040203',
  discardCardFill: '#2a0a14',
  discardCardStroke: '#fde68a',
  discardArrowColor: '#f59e0b',
  discardOvalStroke: '#fde68a',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const bg = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 420);
    bg.addColorStop(0, isBack || wild ? 'rgba(136,19,55,0.72)' : 'rgba(255,255,255,0.14)');
    bg.addColorStop(1, isBack || wild ? '#090507' : 'rgba(42,10,20,0.42)');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Enrejado de rombos de terciopelo
    g.save();
    g.strokeStyle = isBack || wild ? '#fde68a' : 'rgba(254,249,195,0.22)';
    g.globalAlpha = isBack || wild ? 0.2 : 1;
    g.lineWidth = 2.5;
    for (let p = -H; p < W + H; p += 52) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p + H, H); g.stroke();
      g.beginPath(); g.moveTo(p, H); g.lineTo(p + H, 0); g.stroke();
    }
    g.globalAlpha = 1;

    // Doble marco dorado VIP
    g.strokeStyle = isBack || wild ? '#fde68a' : hex;
    g.lineWidth = 11;
    rounded_rect(g, 30, 30, W - 60, H - 60, 24);
    g.stroke();

    g.strokeStyle = isBack || wild ? 'rgba(253,230,138,0.72)' : 'rgba(245,158,11,0.75)';
    g.lineWidth = 3.5;
    rounded_rect(g, 48, 48, W - 96, H - 96, 16);
    g.stroke();

    // Brillo foil
    const fg = g.createLinearGradient(0, 0, W, H);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.45, 'rgba(255,255,255,0.16)');
    fg.addColorStop(0.55, 'rgba(253,230,138,0.14)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, H);
    g.restore();
  },

  draw_frame(g, { W, H }) {
    g.save();
    g.fillStyle = '#fde68a';
    for (const [cx, cy] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) {
      g.beginPath();
      g.moveTo(cx, cy - 12); g.lineTo(cx + 10, cy); g.lineTo(cx, cy + 12); g.lineTo(cx - 10, cy);
      g.closePath(); g.fill();
    }
    g.restore();
  },
});
