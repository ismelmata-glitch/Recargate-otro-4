// Estilo de cartas: Sala Acogedora (escenario sala).
// Estilo nórdico limpio sobre blanco puro con 4 tonos frescos (Coral, Celeste, Menta, Lavanda).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'sala',
  cat: 'interior',
  scenario: 'sala',
  badge: 'Mesa',
  icon: '🛋️',
  name: 'Sala Acogedora',
  subtitle: 'Diseño nórdico (Coral, Celeste, Menta, Lavanda)',
  thumb: 'linear-gradient(145deg,#f43f5e 0%,#0ea5e9 38%,#10b981 70%,#8b5cf6 100%)',
  colors: {
    [CardColor.RED]: '#f43f5e',
    [CardColor.BLUE]: '#0ea5e9',
    [CardColor.GREEN]: '#10b981',
    [CardColor.YELLOW]: '#8b5cf6',
    [CardColor.WILD]: '#1e293b',
  },
  colorNames: ['Coral', 'Celeste', 'Menta', 'Lavanda'],
  highlight: { mode: 'nordic_warmth', color: '#10b981', accent: '#fde047', lift: 0.20, pulseSpeed: 3.6 },
  outerBg: '#ffffff',
  backBg: '#163042',
  rimStroke: '#64748b',
  ovalFill: '#ffffff',
  ovalStroke: '#cbd5e1',
  ovalStrokeWidth: 8,
  backOvalFill: '#0ea5e9',
  backOvalStroke: '#ffffff',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#0f172a',
  discardCardFill: '#ffffff',
  discardCardStroke: '#1e293b',
  discardOvalStroke: '#e2e8f0',

  draw_bg(g, { W, H, isBack }) {
    // Acolchado geométrico diagonal suave tipo cojín nórdico
    g.save();
    g.strokeStyle = isBack ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.18)';
    g.lineWidth = 3;
    for (let d = -H; d < W + H; d += 96) {
      g.beginPath(); g.moveTo(d, 0); g.lineTo(d + H, H); g.stroke();
      g.beginPath(); g.moveTo(d + H, 0); g.lineTo(d, H); g.stroke();
    }
    g.strokeStyle = isBack ? 'rgba(186,230,253,0.4)' : 'rgba(255,255,255,0.5)';
    g.lineWidth = 4;
    rounded_rect(g, 38, 38, W - 76, H - 76, 26);
    g.stroke();
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Óvalos de tapicería nórdica
    g.save();
    g.strokeStyle = 'rgba(255,255,255,0.26)';
    g.lineWidth = 6;
    for (const r of [174, 214]) {
      g.beginPath();
      g.ellipse(W / 2, H / 2, r, r * 1.28, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  },
});
