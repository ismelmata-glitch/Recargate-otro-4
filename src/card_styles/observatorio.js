// Estilo de cartas: Observatorio Astral (escenario observatorio).
// Carta celeste en azul medianoche, bronce antiguo, constelaciones y paleta astral (Rubí, Zafiro, Aurora, Latón).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'observatorio',
  cat: 'interior',
  scenario: 'observatorio',
  badge: 'Mesa',
  icon: '🔭',
  name: 'Observatorio Astral',
  subtitle: 'Carta celeste y bronce (Rubí, Zafiro, Aurora, Latón)',
  thumb: 'linear-gradient(145deg,#e11d48 0%,#1d4ed8 38%,#059669 70%,#d97706 100%)',
  colors: {
    [CardColor.RED]: '#e11d48',
    [CardColor.BLUE]: '#2563eb',
    [CardColor.GREEN]: '#10b981',
    [CardColor.YELLOW]: '#f59e0b',
    [CardColor.WILD]: '#060b1c',
  },
  colorNames: ['Rubí', 'Zafiro', 'Aurora', 'Latón'],
  highlight: { mode: 'orbital_halo', color: '#fbbf24', accent: '#93c5fd', lift: 0.21, pulseSpeed: 3.8 },
  outerBg: '#1e293b',
  backBg: '#060c1f',
  rimStroke: '#f59e0b',
  darkOval: true,
  ovalFill: 'rgba(8,15,38,0.82)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(6,12,31,0.52)',
  wildOvalStroke: '#fde68a',
  textStroke: '#040711',
  cornerStroke: '#040711',
  backOvalFill: '#172554',
  backOvalStroke: '#fbbf24',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#040711',
  discardCardFill: '#101d42',
  discardCardStroke: '#fde68a',
  discardArrowColor: '#fbbf24',
  discardOvalStroke: '#fde68a',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    // Resplandor radial nocturno tipo cúpula de observatorio
    const glow = g.createRadialGradient(W / 2, H / 2, 32, W / 2, H / 2, 370);
    glow.addColorStop(0, isBack || wild ? 'rgba(30,64,175,0.55)' : 'rgba(254,243,199,0.16)');
    glow.addColorStop(1, isBack || wild ? '#050a18' : 'rgba(6,12,31,0.28)');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);

    // Doble marco de latón con marcas de grado astronómico
    g.save();
    g.strokeStyle = isBack || wild ? '#fbbf24' : 'rgba(253,230,138,0.78)';
    g.lineWidth = 6;
    rounded_rect(g, 32, 32, W - 64, H - 64, 28);
    g.stroke();

    g.strokeStyle = isBack || wild ? 'rgba(147,197,253,0.45)' : hex;
    g.lineWidth = 3;
    rounded_rect(g, 46, 46, W - 92, H - 92, 22);
    g.stroke();

    // Anillos de declinación y meridianos suaves
    g.strokeStyle = isBack ? 'rgba(251,191,36,0.34)' : 'rgba(253,230,138,0.28)';
    g.lineWidth = 2.5;
    g.setLineDash([8, 12]);
    g.beginPath();
    g.arc(W / 2, H / 2, 200, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(W / 2, H / 2, 250, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);

    // Constelaciones en los extremos superior e inferior
    const lines = [
      [[90, 152], [148, 120], [218, 138], [268, 96]],
      [[W - 92, H - 154], [W - 154, H - 118], [W - 224, H - 138], [W - 270, H - 98]],
    ];
    for (const pts of lines) {
      g.strokeStyle = 'rgba(191,219,254,0.45)';
      g.lineWidth = 2;
      g.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? g.moveTo(px, py) : g.lineTo(px, py)));
      g.stroke();
      g.fillStyle = '#ffffff';
      for (const [px, py] of pts) {
        g.beginPath();
        g.arc(px, py, 4.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Esfera armilar de latón cruzada detrás del emblema
    g.save();
    g.translate(W / 2, H / 2);
    g.strokeStyle = 'rgba(251,191,36,0.52)';
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(0, 0, 210, 68, -0.45, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(147,197,253,0.42)';
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(0, 0, 210, 68, 0.45, 0, Math.PI * 2);
    g.stroke();

    // Puntas cardinales discretas
    g.strokeStyle = 'rgba(254,243,199,0.5)';
    g.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      g.beginPath();
      g.moveTo(Math.cos(a) * 195, Math.sin(a) * 195);
      g.lineTo(Math.cos(a) * 238, Math.sin(a) * 238);
      g.stroke();
    }
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Estrellas de compás de 4 puntas en las esquinas libres
    g.save();
    for (const [cx, cy] of [[W - 76, 76], [76, H - 76]]) {
      g.strokeStyle = '#fbbf24';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(cx, cy, 18, 0, Math.PI * 2);
      g.stroke();

      g.fillStyle = '#fef3c7';
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 15 : 5;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.closePath();
      g.fill();
    }
    g.restore();
  },
});
