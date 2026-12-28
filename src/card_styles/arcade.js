// Estilo de cartas: Club Retro Arcade (escenario arcade).
// Rejilla synthwave brillante, esquinas pixel 8-bit y paleta neón arcade.
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'arcade',
  cat: 'interior',
  scenario: 'arcade',
  badge: 'Mesa',
  icon: '🕹️',
  name: 'Club Retro Arcade',
  subtitle: 'Rejilla synthwave y píxel 8-bit',
  thumb: 'linear-gradient(145deg,#ff2a85 0%,#00e5ff 38%,#22c55e 70%,#fde047 100%)',
  colors: {
    [CardColor.RED]: '#ff2a85',
    [CardColor.BLUE]: '#00e5ff',
    [CardColor.GREEN]: '#22c55e',
    [CardColor.YELLOW]: '#fde047',
    [CardColor.WILD]: '#15082b',
  },
  colorNames: ['Neón', 'Cian', 'Lima', 'Amarillo'],
  highlight: { mode: 'pixel_chase', color: '#22d3ee', accent: '#fde047', lift: 0.21, pulseSpeed: 5.4 },
  outerBg: '#341663',
  backBg: '#16082e',
  rimStroke: '#f43f5e',
  darkOval: true,
  ovalFill: 'rgba(22,8,46,0.76)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(22,8,46,0.44)',
  wildOvalStroke: '#f0abfc',
  textStroke: '#090314',
  cornerStroke: '#090314',
  backOvalFill: '#9d174d',
  backOvalStroke: '#22d3ee',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#120624',
  discardCardFill: '#241046',
  discardCardStroke: '#f0abfc',
  discardArrowColor: '#fde047',
  discardOvalStroke: '#f472b6',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const gr = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 360);
    gr.addColorStop(0, isBack || wild ? '#240c4a' : 'rgba(255,255,255,0.12)');
    gr.addColorStop(1, isBack || wild ? '#16082e' : 'rgba(22,8,46,0.2)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);

    g.save();
    g.strokeStyle = isBack || wild ? '#22d3ee' : hex;
    g.lineWidth = 10;
    rounded_rect(g, 34, 34, W - 68, H - 68, 28);
    g.stroke();

    // Rejilla perspectiva bien visible en la mitad inferior
    g.strokeStyle = isBack || wild ? 'rgba(34,211,238,0.44)' : 'rgba(255,255,255,0.38)';
    g.lineWidth = 3.5;
    const yHor = H * 0.7;
    for (let y = yHor; y <= H; y += 28) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }
    for (let i = -4; i <= 4; i++) {
      g.beginPath();
      g.moveTo(W / 2 + i * 32, yHor);
      g.lineTo(W / 2 + i * 110, H);
      g.stroke();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    g.save();
    const sun = g.createLinearGradient(0, H * 0.2, 0, H * 0.68);
    sun.addColorStop(0, 'rgba(253,224,71,0.44)');
    sun.addColorStop(1, 'rgba(244,63,94,0.44)');
    g.fillStyle = sun;
    g.beginPath();
    g.arc(W / 2, H * 0.44, 175, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#120624';
    for (const y of [H * 0.44, H * 0.49, H * 0.54, H * 0.59]) {
      g.fillRect(W / 2 - 180, y, 360, 8);
    }
    g.restore();
  },

  draw_frame(g, { W, H }) {
    g.save();
    g.fillStyle = '#22d3ee';
    for (const [cx, cy, sx, sy] of [
      [34, 34, 1, 1],
      [W - 34, 34, -1, 1],
      [34, H - 34, 1, -1],
      [W - 34, H - 34, -1, -1],
    ]) {
      g.fillRect(cx - (sx < 0 ? 28 : 0), cy - (sy < 0 ? 10 : 0), 28, 10);
      g.fillRect(cx - (sx < 0 ? 10 : 0), cy - (sy < 0 ? 28 : 0), 10, 28);
    }
    g.restore();
  },
});
