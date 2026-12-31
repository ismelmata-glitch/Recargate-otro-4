// Estilo de cartas: Planeta Tierra (escenario tierra).
// Atmósfera celeste, líneas de meridiano/paralelo y paleta natural (Coral, Océano, Bosque, Solar).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'tierra',
  cat: 'planet',
  scenario: 'tierra',
  badge: 'Planeta',
  icon: '🌍',
  name: 'Planeta Tierra',
  subtitle: 'Atmósfera viva y colores clásicos',
  thumb: 'linear-gradient(145deg,#e63229 0%,#0284c7 36%,#16a34a 68%,#f5cb00 100%)',
  colors: {
    [CardColor.RED]: '#e63229',
    [CardColor.BLUE]: '#0284c7',
    [CardColor.GREEN]: '#16a34a',
    [CardColor.YELLOW]: '#f5cb00',
    [CardColor.WILD]: '#0b2545',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'orbital_halo', color: '#38bdf8', accent: '#fef08a', lift: 0.2, pulseSpeed: 4.0 },
  outerBg: '#ffffff',
  backBg: '#0b2545',
  rimStroke: '#cbd5e1',
  ovalFill: '#ffffff',
  ovalStroke: '#ffffff',
  ovalStrokeWidth: 8,
  backOvalFill: '#0284c7',
  backOvalStroke: '#ffffff',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#082f49',

  draw_bg(g, { W, H, isBack }) {
    if (isBack) {
      const atmo = g.createRadialGradient(W / 2, H / 2, 42, W / 2, H / 2, 360);
      atmo.addColorStop(0, 'rgba(56,189,248,0.36)');
      atmo.addColorStop(1, '#08203e');
      g.fillStyle = atmo;
      g.fillRect(0, 0, W, H);
    }

    // Marco interior limpio con líneas de latitud y longitud sutiles en blanco puro
    g.save();
    g.strokeStyle = isBack ? 'rgba(224,242,254,0.36)' : 'rgba(255,255,255,0.34)';
    g.lineWidth = 3.5;
    rounded_rect(g, 34, 34, W - 68, H - 68, 28);
    g.stroke();

    // Curvas de globo terráqueo limpias (sin veladura azulada)
    g.strokeStyle = isBack ? 'rgba(186,230,253,0.28)' : 'rgba(255,255,255,0.22)';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(W / 2, H / 2, 132, 270, 0, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.ellipse(W / 2, H / 2, 210, 120, 0, 0, Math.PI * 2);
    g.stroke();

    // Nubes blancas suaves en los márgenes
    g.fillStyle = 'rgba(255,255,255,0.22)';
    for (const [cx, cy, rx, ry] of [
      [154, 88, 52, 16],
      [346, 102, 44, 13],
      [178, H - 96, 48, 14],
      [358, H - 86, 54, 16],
    ]) {
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    g.save();
    g.translate(W / 2, H / 2);
    g.strokeStyle = 'rgba(74,222,128,0.45)';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(0, 0, 210, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = 'rgba(255,255,255,0.48)';
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(0, 0, 250, 62, -0.35, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    g.save();
    for (const [cx, cy] of [[W - 76, 76], [76, H - 76]]) {
      g.fillStyle = '#0284c7';
      g.beginPath(); g.arc(cx, cy, 16, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#22c55e';
      g.beginPath(); g.ellipse(cx - 4, cy - 3, 7, 5, 0.3, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + 6, cy + 5, 6, 4, -0.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 2.5;
      g.beginPath(); g.arc(cx, cy, 16, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.ellipse(cx, cy, 24, 6.5, -0.3, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
  },
});
