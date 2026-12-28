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
  subtitle: 'Atmósfera viva (Coral, Océano, Bosque, Solar)',
  thumb: 'linear-gradient(145deg,#ef4444 0%,#0284c7 36%,#16a34a 70%,#eab308 100%)',
  colors: {
    [CardColor.RED]: '#ef4444',
    [CardColor.BLUE]: '#0284c7',
    [CardColor.GREEN]: '#16a34a',
    [CardColor.YELLOW]: '#eab308',
    [CardColor.WILD]: '#0b2545',
  },
  colorNames: ['Coral', 'Océano', 'Bosque', 'Solar'],
  highlight: { mode: 'orbital_halo', color: '#38bdf8', accent: '#fef08a', lift: 0.2, pulseSpeed: 4.0 },
  outerBg: '#e0f2fe',
  backBg: '#0b3564',
  rimStroke: '#38bdf8',
  ovalFill: '#ffffff',
  ovalStroke: '#0284c7',
  ovalStrokeWidth: 9,
  backOvalFill: '#0284c7',
  backOvalStroke: '#bae6fd',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#082f49',
  discardCardFill: '#f0f9ff',
  discardCardStroke: '#0284c7',
  discardArrowColor: '#16a34a',
  discardOvalStroke: '#7dd3fc',

  draw_bg(g, { W, H, isBack }) {
    // Halo atmosférico suave
    const atmo = g.createRadialGradient(W / 2, H / 2, 42, W / 2, H / 2, 360);
    atmo.addColorStop(0, isBack ? 'rgba(56,189,248,0.42)' : 'rgba(255,255,255,0.28)');
    atmo.addColorStop(1, isBack ? '#08203e' : 'rgba(12,74,110,0.14)');
    g.fillStyle = atmo;
    g.fillRect(0, 0, W, H);

    // Marco interior limpio con líneas de latitud y longitud sutiles
    g.save();
    g.strokeStyle = isBack ? 'rgba(186,230,253,0.46)' : 'rgba(255,255,255,0.5)';
    g.lineWidth = 4;
    rounded_rect(g, 34, 34, W - 68, H - 68, 28);
    g.stroke();

    // Curvas de globo terráqueo
    g.strokeStyle = isBack ? 'rgba(125,211,252,0.28)' : 'rgba(255,255,255,0.26)';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(W / 2, H / 2, 132, 270, 0, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.ellipse(W / 2, H / 2, 210, 120, 0, 0, Math.PI * 2);
    g.stroke();

    // Nubes estilizadas en los márgenes superior e inferior
    g.fillStyle = isBack ? 'rgba(224,242,254,0.2)' : 'rgba(255,255,255,0.26)';
    for (const [cx, cy, rx, ry] of [
      [148, 88, 56, 18],
      [340, 102, 46, 14],
      [182, H - 96, 50, 15],
      [362, H - 86, 58, 18],
    ]) {
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Globo estilizado y anillo orbital detrás del emblema
    g.save();
    g.translate(W / 2, H / 2);
    g.strokeStyle = 'rgba(74,222,128,0.45)';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(0, 0, 210, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = 'rgba(186,230,253,0.52)';
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(0, 0, 250, 62, -0.35, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Pequeños globos con paralelo en las esquinas libres
    g.save();
    for (const [cx, cy] of [[W - 76, 76], [76, H - 76]]) {
      g.fillStyle = '#0284c7';
      g.beginPath(); g.arc(cx, cy, 16, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#22c55e';
      g.beginPath(); g.ellipse(cx - 4, cy - 3, 7, 5, 0.3, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + 6, cy + 5, 6, 4, -0.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#e0f2fe';
      g.lineWidth = 2.5;
      g.beginPath(); g.arc(cx, cy, 16, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.ellipse(cx, cy, 24, 6.5, -0.3, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
  },
});
