// Estilo de cartas: Atardecer Synthwave (escenario estudio_synth).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'estudio_synth',
  cat: 'interior',
  scenario: 'estudio_synth',
  badge: 'Horizonte',
  icon: '🌅',
  name: 'Atardecer Synthwave',
  subtitle: 'Sol ochentero y autopista magenta',
  thumb: 'linear-gradient(180deg,#120428 0%,#c026d3 52%,#22d3ee 100%)',
  colors: {
    [CardColor.RED]: '#ec4899',
    [CardColor.BLUE]: '#2563eb',
    [CardColor.GREEN]: '#10b981',
    [CardColor.YELLOW]: '#22d3ee',
    [CardColor.WILD]: '#120428',
  },
  colorNames: ['Magenta', 'Cian', 'Láser', 'Neón'],
  highlight: { mode: 'cyber_laser', color: '#22d3ee', accent: '#f472b6', lift: 0.22, pulseSpeed: 4.6 },
  outerBg: '#581c87',
  backBg: '#120428',
  rimStroke: (hex) => hex,
  backRimStroke: '#22d3ee',
  darkOval: true,
  ovalFill: 'rgba(18,4,40,0.88)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(18,4,40,0.52)',
  wildOvalStroke: '#22d3ee',
  textStroke: '#070212',
  cornerStroke: '#070212',
  backOvalFill: '#c026d3',
  backOvalStroke: '#22d3ee',
  backOvalWidth: 12,
  backUnoFill: '#fdf4ff',
  backUnoStroke: '#070212',
  discardCardFill: '#581c87',
  discardCardStroke: (hex) => hex,
  discardArrowColor: '#22d3ee',
  discardOvalStroke: (hex) => hex,

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, isBack || wild ? '#c026d3' : hex);
    bg.addColorStop(1, '#120428');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Rejilla synthwave
    g.save();
    g.strokeStyle = isBack || wild ? '#22d3ee' : 'rgba(253,244,255,0.22)';
    g.globalAlpha = isBack || wild ? 0.22 : 1;
    g.lineWidth = 2;
    for (let x = 0; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.globalAlpha = 1;

    // Marco neón con el mismo color de la carta
    const frameCol = isBack || wild ? '#22d3ee' : hex;
    g.shadowColor = frameCol;
    g.shadowBlur = 16;
    g.strokeStyle = frameCol;
    g.lineWidth = 10;
    rounded_rect(g, 30, 30, W - 60, H - 60, 22);
    g.stroke();
    g.shadowBlur = 0;

    g.strokeStyle = 'rgba(253,244,255,0.45)';
    g.lineWidth = 3;
    rounded_rect(g, 48, 48, W - 96, H - 96, 14);
    g.stroke();

    // Brillo foil + scanlines retro
    const fg = g.createLinearGradient(0, 0, W, H);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.45, 'rgba(255,255,255,0.16)');
    fg.addColorStop(0.55, 'rgba(34,211,238,0.14)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, H);

    g.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 3);
    g.restore();
  },

  draw_frame(g, { hex, wild, W, H, isBack }) {
    g.save();
    g.fillStyle = isBack || wild ? '#22d3ee' : hex;
    for (const [cx, cy] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) {
      g.fillRect(cx - 8, cy - 8, 16, 16);
    }
    g.restore();
  },
});
