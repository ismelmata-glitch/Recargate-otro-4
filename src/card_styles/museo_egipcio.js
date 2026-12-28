// Estilo de cartas: Santuario del Faraón (escenario museo_egipcio).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'museo_egipcio',
  cat: 'interior',
  scenario: 'museo_egipcio',
  badge: 'Tumba',
  icon: '𓂀',
  name: 'Santuario del Faraón',
  subtitle: 'Arenisca sagrada, lapislázuli y oro',
  thumb: 'linear-gradient(180deg,#161006 0%,#1d4ed8 52%,#fde047 100%)',
  colors: {
    [CardColor.RED]: '#dc2626',
    [CardColor.BLUE]: '#1d4ed8',
    [CardColor.GREEN]: '#059669',
    [CardColor.YELLOW]: '#fde047',
    [CardColor.WILD]: '#161006',
  },
  colorNames: ['Cornalina', 'Lapislázuli', 'Malaquita', 'Oro'],
  highlight: { mode: 'pyramid_crest', color: '#fde047', accent: '#f59e0b', lift: 0.2, pulseSpeed: 4.0 },
  outerBg: '#31220c',
  backBg: '#161006',
  rimStroke: '#fde047',
  darkOval: true,
  ovalFill: 'rgba(22,16,6,0.88)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(22,16,6,0.52)',
  wildOvalStroke: '#fef08a',
  textStroke: '#070502',
  cornerStroke: '#070502',
  backOvalFill: '#1d4ed8',
  backOvalStroke: '#fde047',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#070502',
  discardCardFill: '#31220c',
  discardCardStroke: '#fde047',
  discardArrowColor: '#f59e0b',
  discardOvalStroke: '#fde047',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const bg = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 420);
    bg.addColorStop(0, isBack || wild ? 'rgba(29,78,216,0.72)' : 'rgba(254,249,195,0.16)');
    bg.addColorStop(1, isBack || wild ? '#161006' : 'rgba(49,34,12,0.42)');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Rayos solares de Ra
    g.save();
    g.fillStyle = isBack || wild ? '#fde047' : 'rgba(253,224,71,0.22)';
    g.globalAlpha = isBack || wild ? 0.22 : 1;
    for (let i = 0; i < 16; i++) {
      g.beginPath();
      g.moveTo(W / 2, H / 2);
      g.arc(W / 2, H / 2, H, (i * Math.PI) / 8, ((i + 0.4) * Math.PI) / 8);
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 1;

    // Doble marco dorado faraónico
    g.strokeStyle = isBack || wild ? '#fde047' : hex;
    g.lineWidth = 11;
    rounded_rect(g, 30, 30, W - 60, H - 60, 22);
    g.stroke();

    g.strokeStyle = isBack || wild ? 'rgba(253,224,71,0.72)' : 'rgba(245,158,11,0.78)';
    g.lineWidth = 3.5;
    rounded_rect(g, 48, 48, W - 96, H - 96, 14);
    g.stroke();

    // Brillo foil dorado
    const fg = g.createLinearGradient(0, 0, W, H);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.45, 'rgba(255,255,255,0.16)');
    fg.addColorStop(0.55, 'rgba(253,224,71,0.14)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, H);
    g.restore();
  },

  draw_frame(g, { W, H }) {
    g.save();
    g.fillStyle = '#fde047';
    for (const [cx, cy] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) {
      g.beginPath();
      g.moveTo(cx, cy - 12); g.lineTo(cx + 10, cy); g.lineTo(cx, cy + 12); g.lineTo(cx - 10, cy);
      g.closePath(); g.fill();
    }
    g.restore();
  },
});
