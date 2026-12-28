// Estilo de cartas: Laboratorio de Alquimia (escenario alquimia).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'alquimia',
  cat: 'interior',
  scenario: 'alquimia',
  badge: 'Torre',
  icon: '⚗️',
  name: 'Laboratorio de Alquimia',
  subtitle: 'Runas esmeralda y latón antiguo',
  thumb: 'linear-gradient(180deg,#051614 0%,#047857 52%,#34d399 100%)',
  colors: {
    [CardColor.RED]: '#9333ea',
    [CardColor.BLUE]: '#1d4ed8',
    [CardColor.GREEN]: '#059669',
    [CardColor.YELLOW]: '#0d9488',
    [CardColor.WILD]: '#051614',
  },
  colorNames: ['Amatista', 'Zafiro', 'Esmeralda', 'Jade'],
  highlight: { mode: 'archive_seal', color: '#34d399', accent: '#6ee7b7', lift: 0.2, pulseSpeed: 4.0 },
  outerBg: '#0f2e2b',
  backBg: '#051614',
  rimStroke: '#34d399',
  darkOval: true,
  ovalFill: 'rgba(5,22,20,0.88)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(5,22,20,0.52)',
  wildOvalStroke: '#6ee7b7',
  textStroke: '#020b0a',
  cornerStroke: '#020b0a',
  backOvalFill: '#047857',
  backOvalStroke: '#34d399',
  backOvalWidth: 12,
  backUnoFill: '#ecfdf5',
  backUnoStroke: '#020b0a',
  discardCardFill: '#0f2e2b',
  discardCardStroke: '#34d399',
  discardArrowColor: '#6ee7b7',
  discardOvalStroke: '#34d399',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const bg = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 420);
    bg.addColorStop(0, isBack || wild ? 'rgba(4,120,87,0.68)' : 'rgba(255,255,255,0.16)');
    bg.addColorStop(1, isBack || wild ? '#051614' : 'rgba(5,22,20,0.42)');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    g.save();
    g.strokeStyle = isBack || wild ? '#34d399' : 'rgba(110,231,183,0.28)';
    g.globalAlpha = isBack || wild ? 0.24 : 1;
    g.lineWidth = 2.5;
    for (let r = 64; r < H * 0.62; r += 46) {
      g.beginPath(); g.arc(W / 2, H / 2, r, 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1;

    g.strokeStyle = isBack || wild ? '#34d399' : hex;
    g.lineWidth = 10;
    rounded_rect(g, 30, 30, W - 60, H - 60, 26);
    g.stroke();

    g.strokeStyle = isBack || wild ? 'rgba(52,211,153,0.65)' : 'rgba(110,231,183,0.72)';
    g.lineWidth = 3.5;
    rounded_rect(g, 46, 46, W - 92, H - 92, 18);
    g.stroke();

    const fg = g.createLinearGradient(0, 0, W, H);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.45, 'rgba(255,255,255,0.14)');
    fg.addColorStop(0.55, 'rgba(52,211,153,0.12)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, H);
    g.restore();
  },

  draw_frame(g, { W, H }) {
    g.save();
    g.fillStyle = '#34d399';
    for (const [cx, cy] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) {
      g.beginPath();
      g.moveTo(cx, cy - 12); g.lineTo(cx + 10, cy); g.lineTo(cx, cy + 12); g.lineTo(cx - 10, cy);
      g.closePath(); g.fill();
    }
    g.restore();
  },
});
