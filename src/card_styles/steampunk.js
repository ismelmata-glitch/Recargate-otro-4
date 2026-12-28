// Estilo de cartas: Taller Steampunk (escenario steampunk).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'steampunk',
  cat: 'interior',
  scenario: 'steampunk',
  badge: 'Forja',
  icon: '⚙️',
  name: 'Taller Steampunk',
  subtitle: 'Engranajes de cobre y vapor ámbar',
  thumb: 'linear-gradient(180deg,#160e08 0%,#9a3412 52%,#fcd34d 100%)',
  colors: {
    [CardColor.RED]: '#c2410c',
    [CardColor.BLUE]: '#0369a1',
    [CardColor.GREEN]: '#15803d',
    [CardColor.YELLOW]: '#fcd34d',
    [CardColor.WILD]: '#160e08',
  },
  colorNames: ['Cobre', 'Acero', 'Pátina', 'Latón'],
  highlight: { mode: 'steel_sparks', color: '#fcd34d', accent: '#f97316', lift: 0.2, pulseSpeed: 4.0 },
  outerBg: '#2c1d11',
  backBg: '#160e08',
  rimStroke: '#fcd34d',
  darkOval: true,
  ovalFill: 'rgba(22,14,8,0.88)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(22,14,8,0.52)',
  wildOvalStroke: '#fef08a',
  textStroke: '#060302',
  cornerStroke: '#060302',
  backOvalFill: '#9a3412',
  backOvalStroke: '#fcd34d',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#060302',
  discardCardFill: '#2c1d11',
  discardCardStroke: '#fcd34d',
  discardArrowColor: '#f97316',
  discardOvalStroke: '#fcd34d',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const bg = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 420);
    bg.addColorStop(0, isBack || wild ? 'rgba(154,52,18,0.72)' : 'rgba(254,243,199,0.14)');
    bg.addColorStop(1, isBack || wild ? '#160e08' : 'rgba(44,29,17,0.42)');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Rejilla industrial de taller
    g.save();
    g.strokeStyle = isBack || wild ? '#fcd34d' : 'rgba(252,211,77,0.22)';
    g.globalAlpha = isBack || wild ? 0.22 : 1;
    g.lineWidth = 2;
    for (let x = 0; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.globalAlpha = 1;

    // Doble marco de latón remachado
    g.strokeStyle = isBack || wild ? '#fcd34d' : hex;
    g.lineWidth = 11;
    rounded_rect(g, 30, 30, W - 60, H - 60, 22);
    g.stroke();

    g.strokeStyle = isBack || wild ? 'rgba(252,211,77,0.7)' : 'rgba(249,115,22,0.7)';
    g.lineWidth = 3.5;
    rounded_rect(g, 48, 48, W - 96, H - 96, 14);
    g.stroke();

    // Brillo foil cobrizo
    const fg = g.createLinearGradient(0, 0, W, H);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.45, 'rgba(255,255,255,0.16)');
    fg.addColorStop(0.55, 'rgba(252,211,77,0.14)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, H);
    g.restore();
  },

  draw_frame(g, { W, H }) {
    g.save();
    g.fillStyle = '#fcd34d';
    for (const [cx, cy] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) {
      g.beginPath(); g.arc(cx, cy, 10, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  },
});
