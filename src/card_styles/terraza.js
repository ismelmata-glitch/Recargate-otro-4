// Estilo de cartas: Terraza al Atardecer (escenario terraza).
// Blanco puro exterior, cielo crepuscular y guirnalda de luces visible al frente y dorso.
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

function draw_bistro_lights(g, W, isBack) {
  g.save();
  g.strokeStyle = isBack ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.75)';
  g.lineWidth = 4.5;
  g.beginPath();
  g.moveTo(20, 66);
  g.quadraticCurveTo(W / 2, 128, W - 20, 66);
  g.stroke();
  for (const [bx, by] of [[116, 86], [190, 96], [256, 98], [322, 96], [396, 86]]) {
    g.fillStyle = 'rgba(255,255,255,0.32)';
    g.beginPath(); g.arc(bx, by + 11, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(bx, by + 11, 7.5, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

export default create_themed_style({
  id: 'terraza',
  cat: 'interior',
  scenario: 'terraza',
  badge: 'Terraza',
  icon: '🌇',
  name: 'Terraza al Atardecer',
  subtitle: 'Luces bistró (Fucsia, Cobalto, Esmeralda, Naranja)',
  thumb: 'linear-gradient(145deg,#e11d48 0%,#2563eb 38%,#16a34a 70%,#f97316 100%)',
  colors: {
    [CardColor.RED]: '#e11d48',
    [CardColor.BLUE]: '#2563eb',
    [CardColor.GREEN]: '#16a34a',
    [CardColor.YELLOW]: '#f97316',
    [CardColor.WILD]: '#2b1236',
  },
  colorNames: ['Fucsia', 'Cobalto', 'Esmeralda', 'Naranja'],
  highlight: { mode: 'fairy_lights', color: '#f472b6', accent: '#fef08a', lift: 0.19, pulseSpeed: 4.5 },
  outerBg: '#ffffff',
  backBg: '#271236',
  rimStroke: '#db2777',
  ovalFill: '#ffffff',
  ovalStroke: '#f472b6',
  ovalStrokeWidth: 8,
  backOvalFill: '#be185d',
  backOvalStroke: '#ffffff',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#271236',
  discardCardFill: '#ffffff',
  discardCardStroke: '#2b1236',
  discardOvalStroke: '#fbcfe8',

  draw_bg(g, { W, H, isBack }) {
    const sg = g.createLinearGradient(0, 0, 0, H);
    sg.addColorStop(0, isBack ? 'rgba(59,7,100,0.45)' : 'rgba(255,255,255,0.16)');
    sg.addColorStop(1, isBack ? 'rgba(219,39,119,0.28)' : 'rgba(255,255,255,0.04)');
    g.fillStyle = sg;
    g.fillRect(0, 0, W, H);
    draw_bistro_lights(g, W, isBack);
  },

  draw_frame(g, { W, H, isBack }) {
    // Barandilla arquitectónica de terraza en la base
    g.save();
    g.strokeStyle = isBack ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.58)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(42, H - 58); g.lineTo(W - 42, H - 58);
    for (let x = 90; x <= W - 90; x += 64) {
      g.moveTo(x, H - 58); g.lineTo(x, H - 30);
    }
    g.stroke();
    g.restore();
  },
});
