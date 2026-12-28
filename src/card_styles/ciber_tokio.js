// Estilo de cartas: Ciber Tokio 2099 (escenario ciber_tokio).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'ciber_tokio',
  cat: 'interior',
  scenario: 'ciber_tokio',
  badge: 'Ciudad',
  icon: '🏙️',
  name: 'Ciber Tokio 2099',
  subtitle: 'Lluvia holográfica y neón cian',
  thumb: 'linear-gradient(180deg,#030712 0%,#0ea5e9 52%,#f43f5e 100%)',
  colors: {
    [CardColor.RED]: '#f43f5e',
    [CardColor.BLUE]: '#0ea5e9',
    [CardColor.GREEN]: '#10b981',
    [CardColor.YELLOW]: '#a3e635',
    [CardColor.WILD]: '#030712',
  },
  colorNames: ['Neón', 'Cian', 'Esmeralda', 'Lima'],
  highlight: { mode: 'cyber_laser', color: '#22d3ee', accent: '#f43f5e', lift: 0.22, pulseSpeed: 4.8 },
  outerBg: '#0f172a',
  backBg: '#030712',
  rimStroke: '#22d3ee',
  darkOval: true,
  ovalFill: 'rgba(3,7,18,0.88)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(3,7,18,0.52)',
  wildOvalStroke: '#67e8f9',
  textStroke: '#02040a',
  cornerStroke: '#02040a',
  backOvalFill: '#0ea5e9',
  backOvalStroke: '#a3e635',
  backOvalWidth: 12,
  backUnoFill: '#ecfeff',
  backUnoStroke: '#02040a',
  discardCardFill: '#0f172a',
  discardCardStroke: '#67e8f9',
  discardArrowColor: '#22d3ee',
  discardOvalStroke: '#67e8f9',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, isBack || wild ? '#0ea5e9' : hex);
    bg.addColorStop(1, '#030712');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Patrón hexagonal holográfico
    g.save();
    g.strokeStyle = isBack || wild ? '#a3e635' : 'rgba(236,254,255,0.24)';
    g.globalAlpha = isBack || wild ? 0.22 : 1;
    g.lineWidth = 2;
    const stepY = 54, stepX = 62, rad = 22;
    for (let y = 0; y < H + stepY; y += stepY) {
      for (let x = 0; x < W + stepX; x += stepX) {
        const ox = (Math.round(y / stepY) % 2) * (stepX / 2);
        g.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const px = x + ox + Math.cos(a) * rad;
          const py = y + Math.sin(a) * rad;
          if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.closePath();
        g.stroke();
      }
    }
    g.globalAlpha = 1;

    // Marco neón brillante
    g.shadowColor = isBack || wild ? '#a3e635' : '#22d3ee';
    g.shadowBlur = 16;
    g.strokeStyle = isBack || wild ? '#a3e635' : '#22d3ee';
    g.lineWidth = 9;
    rounded_rect(g, 30, 30, W - 60, H - 60, 20);
    g.stroke();
    g.shadowBlur = 0;

    g.strokeStyle = 'rgba(236,254,255,0.45)';
    g.lineWidth = 3;
    rounded_rect(g, 48, 48, W - 96, H - 96, 12);
    g.stroke();

    // Scanlines CRT sutiles
    g.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 3);
    g.restore();
  },

  draw_frame(g, { W, H }) {
    g.save();
    g.fillStyle = '#a3e635';
    for (const [cx, cy] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) {
      g.fillRect(cx - 8, cy - 8, 16, 16);
    }
    g.restore();
  },
});
