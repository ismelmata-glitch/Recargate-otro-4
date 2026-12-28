// Estilo de cartas: Templo Sakura (escenario templo_sakura).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'templo_sakura',
  cat: 'interior',
  scenario: 'templo_sakura',
  badge: 'Santuario',
  icon: '🌸',
  name: 'Templo Sakura',
  subtitle: 'Torii carmesí y pétalos flotantes',
  thumb: 'linear-gradient(180deg,#1a0d1f 0%,#9f1239 52%,#fda4af 100%)',
  colors: {
    [CardColor.RED]: '#e11d48',
    [CardColor.BLUE]: '#4f46e5',
    [CardColor.GREEN]: '#059669',
    [CardColor.YELLOW]: '#fbbf24',
    [CardColor.WILD]: '#1a0d1f',
  },
  colorNames: ['Torii', 'Índigo', 'Bambú', 'Luna'],
  highlight: { mode: 'sakura_petals', color: '#fda4af', accent: '#fbbf24', lift: 0.2, pulseSpeed: 3.6 },
  outerBg: '#3b1630',
  backBg: '#1a0d1f',
  rimStroke: '#fda4af',
  darkOval: true,
  ovalFill: 'rgba(26,13,31,0.88)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(26,13,31,0.52)',
  wildOvalStroke: '#fecdd3',
  textStroke: '#070206',
  cornerStroke: '#070206',
  backOvalFill: '#9f1239',
  backOvalStroke: '#fda4af',
  backOvalWidth: 12,
  backUnoFill: '#fff5f7',
  backUnoStroke: '#070206',
  discardCardFill: '#3b1630',
  discardCardStroke: '#fda4af',
  discardArrowColor: '#fbbf24',
  discardOvalStroke: '#fda4af',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const bg = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 420);
    bg.addColorStop(0, isBack || wild ? 'rgba(159,18,57,0.72)' : 'rgba(255,241,242,0.16)');
    bg.addColorStop(1, isBack || wild ? '#1a0d1f' : 'rgba(59,22,48,0.42)');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Ondas tradicionales japonesas
    g.save();
    g.strokeStyle = isBack || wild ? '#fda4af' : 'rgba(254,205,211,0.28)';
    g.globalAlpha = isBack || wild ? 0.22 : 1;
    g.lineWidth = 2.5;
    for (let y = 40; y < H; y += 48) {
      g.beginPath();
      for (let x = 0; x <= W; x += 24) {
        const yy = y + Math.sin(x * 0.04 + y * 0.025) * 12;
        if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
      }
      g.stroke();
    }
    g.globalAlpha = 1;

    // Doble marco lacado
    g.strokeStyle = isBack || wild ? '#fda4af' : hex;
    g.lineWidth = 10;
    rounded_rect(g, 30, 30, W - 60, H - 60, 26);
    g.stroke();

    g.strokeStyle = isBack || wild ? 'rgba(253,164,175,0.68)' : 'rgba(251,191,36,0.72)';
    g.lineWidth = 3.5;
    rounded_rect(g, 48, 48, W - 96, H - 96, 18);
    g.stroke();

    // Brillo foil rosado
    const fg = g.createLinearGradient(0, 0, W, H);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.45, 'rgba(255,255,255,0.16)');
    fg.addColorStop(0.55, 'rgba(253,164,175,0.16)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, H);
    g.restore();
  },

  draw_frame(g, { W, H }) {
    g.save();
    g.fillStyle = '#fda4af';
    g.font = '26px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const [cx, cy] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) {
      g.fillText('✿', cx, cy);
    }
    g.restore();
  },
});
