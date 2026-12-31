// Estilo de cartas: Taberna Medieval (escenario taberna).
// Piedra gris de castillo, hierro forjado y escudo heráldico plateado.
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'taberna',
  cat: 'interior',
  scenario: 'taberna',
  badge: 'Mesa',
  icon: '🍺',
  name: 'Taberna Medieval',
  subtitle: 'Piedra de castillo, acero y blasón',
  thumb: 'linear-gradient(145deg,#dc2626 0%,#1d63db 36%,#16a34a 68%,#f4c400 100%)',
  colors: {
    [CardColor.RED]: '#dc2626',
    [CardColor.BLUE]: '#1d63db',
    [CardColor.GREEN]: '#16a34a',
    [CardColor.YELLOW]: '#f4c400',
    [CardColor.WILD]: '#1e293b',
  },
  highlight: { mode: 'steel_sparks', color: '#3b82f6', accent: '#fde047', lift: 0.21, pulseSpeed: 4.1 },
  outerBg: '#ffffff',
  backBg: '#1e1610',
  rimStroke: '#64748b',
  ovalFill: '#ffffff',
  ovalStroke: '#cbd5e1',
  ovalStrokeWidth: 9,
  backOvalFill: '#991b1b',
  backOvalStroke: '#e2e8f0',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#0f172a',

  draw_bg(g, { W, H, isBack }) {
    // Tablones verticales de roble de taberna medieval con veta suave y flejes de hierro
    g.save();
    const plankW = 86;
    for (let x = 0; x < W; x += plankW) {
      if ((Math.round(x / plankW) % 2) === 0) {
        g.fillStyle = isBack ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
        g.fillRect(x, 0, plankW, H);
      }
      g.strokeStyle = isBack ? 'rgba(0,0,0,0.42)' : 'rgba(0,0,0,0.16)';
      g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
      // Veta sutil de madera
      g.strokeStyle = isBack ? 'rgba(203,213,225,0.06)' : 'rgba(255,255,255,0.14)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x + 28, 0);
      g.quadraticCurveTo(x + 38, H * 0.4, x + 22, H);
      g.stroke();
    }

    // Flejes horizontales de hierro forjado arriba y abajo
    g.fillStyle = isBack ? 'rgba(71,85,105,0.52)' : 'rgba(15,23,42,0.14)';
    g.fillRect(26, 128, W - 52, 22);
    g.fillRect(26, H - 150, W - 52, 22);

    // Marco interior heráldico
    g.strokeStyle = isBack ? 'rgba(203,213,225,0.44)' : 'rgba(255,255,255,0.48)';
    g.lineWidth = 5;
    rounded_rect(g, 34, 34, W - 68, H - 68, 20);
    g.stroke();
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Espadas cruzadas y escudo heráldico medieval detrás del óvalo
    g.save();
    g.strokeStyle = 'rgba(226,232,240,0.44)';
    g.lineWidth = 10;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(96, 130); g.lineTo(W - 96, H - 130);
    g.moveTo(W - 96, 130); g.lineTo(96, H - 130);
    g.stroke();
    g.beginPath();
    g.moveTo(W / 2 - 165, 132);
    g.lineTo(W / 2 + 165, 132);
    g.lineTo(W / 2 + 154, 420);
    g.quadraticCurveTo(W / 2, 616, W / 2, 646);
    g.quadraticCurveTo(W / 2, 616, W / 2 - 154, 420);
    g.closePath();
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Escuditos heráldicos y remaches de acero forjado en esquinas
    g.save();
    for (const [cx, cy] of [[W - 74, 76], [74, H - 76]]) {
      g.fillStyle = '#334155';
      g.strokeStyle = '#e2e8f0';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx - 16, cy - 16);
      g.lineTo(cx + 16, cy - 16);
      g.lineTo(cx + 15, cy + 4);
      g.quadraticCurveTo(cx, cy + 20, cx, cy + 22);
      g.quadraticCurveTo(cx, cy + 20, cx - 15, cy + 4);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = '#e2e8f0';
      g.beginPath(); g.moveTo(cx - 6, cy - 6); g.lineTo(cx + 6, cy - 6); g.lineTo(cx, cy + 8); g.closePath(); g.fill();
    }
    g.fillStyle = '#e2e8f0';
    for (const [x, y] of [[52, 139], [W - 52, 139], [52, H - 139], [W - 52, H - 139]]) {
      g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  },
});
