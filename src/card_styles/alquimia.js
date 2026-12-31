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
  thumb: 'linear-gradient(145deg,#de262e 0%,#1a65e0 36%,#17a347 68%,#f5c600 100%)',
  colors: {
    [CardColor.RED]: '#de262e',
    [CardColor.BLUE]: '#1a65e0',
    [CardColor.GREEN]: '#17a347',
    [CardColor.YELLOW]: '#f5c600',
    [CardColor.WILD]: '#0f172a',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'archive_seal', color: '#fbbf24', accent: '#fef3c7', lift: 0.2, pulseSpeed: 4.0 },
  outerBg: '#0f172a',
  backBg: '#0c1322',
  rimStroke: '#ffffff',
  darkOval: true,
  ovalFill: 'rgba(12,19,34,0.86)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(12,19,34,0.48)',
  wildOvalStroke: '#ffffff',
  textStroke: '#090d16',
  cornerStroke: '#090d16',
  backOvalFill: '#0f766e',
  backOvalStroke: '#fef3c7',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#090d16',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    if (isBack || wild) {
      const bg = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 420);
      bg.addColorStop(0, 'rgba(16,185,129,0.42)');
      bg.addColorStop(1, '#09111f');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
    }

    g.save();
    // Círculo de transmutación alquímica (estrella de 6 puntas + runas geométricas)
    const cx = W / 2, cy = H / 2, R = 205;
    g.strokeStyle = isBack || wild ? 'rgba(110,231,183,0.44)' : 'rgba(255,255,255,0.28)';
    g.lineWidth = 3.5;
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx, cy, R - 22, 0, Math.PI * 2); g.stroke();

    // Dos triángulos entrelazados (símbolo de fuego/agua alquímico)
    for (const dir of [-1, 1]) {
      g.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + (dir < 0 ? -Math.PI / 2 : Math.PI / 2);
        const px = cx + Math.cos(a) * (R - 22);
        const py = cy + Math.sin(a) * (R - 22);
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath();
      g.stroke();
    }

    // Nodos rúnicos cardinales
    g.fillStyle = isBack || wild ? 'rgba(110,231,183,0.52)' : 'rgba(255,255,255,0.38)';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      g.beginPath();
      g.arc(cx + Math.cos(a) * (R - 11), cy + Math.sin(a) * (R - 11), 6, 0, Math.PI * 2);
      g.fill();
    }

    // Marco interior alquímico limpio
    g.strokeStyle = isBack || wild ? '#34d399' : 'rgba(255,255,255,0.52)';
    g.lineWidth = 6;
    rounded_rect(g, 32, 32, W - 64, H - 64, 24);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Matraces de poción burbujeante en las esquinas libres
    g.save();
    for (const [cx, cy] of [[W - 76, 80], [76, H - 72]]) {
      g.strokeStyle = '#ffffff';
      g.fillStyle = 'rgba(255,255,255,0.28)';
      g.lineWidth = 3;
      // Cuello
      g.fillRect(cx - 5, cy - 22, 10, 14);
      g.strokeRect(cx - 5, cy - 22, 10, 14);
      // Matraz redondo
      g.beginPath();
      g.arc(cx, cy + 2, 16, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      // Líquido interior
      g.fillStyle = '#34d399';
      g.beginPath();
      g.arc(cx, cy + 2, 12, 0.15 * Math.PI, 0.85 * Math.PI);
      g.closePath();
      g.fill();
      // Burbujas
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(cx - 3, cy - 29, 3.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx + 5, cy - 35, 2.2, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  },
});
