// Estilo de cartas: Cubierta del Galeón (sincronizado con scenarios/pirata_galeon.js)
function rr(g, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rad, y);
  g.arcTo(x + w, y, x + w, y + h, rad);
  g.arcTo(x + w, y + h, x, y + h, rad);
  g.arcTo(x, y + h, x, y, rad);
  g.arcTo(x, y, x + w, y, rad);
  g.closePath();
}

export default {
  id: 'pirata_galeon',
  name: 'Cubierta del Galeón',
  subtitle: 'Madera salitre y brújula de altamar',
  cat: 'exterior',
  badge: 'Navío',
  icon: '⚓',
  thumb: 'linear-gradient(180deg,#061321 0%,#5c3a21 52%,#f59e0b 100%)',
  palette: {"bg": "#061321", "surface": "#1e293b", "primary": "#5c3a21", "secondary": "#38bdf8", "accent": "#f59e0b", "text": "#f8fafc"},
  back: {
    bg1: '#5c3a21', bg2: '#061321', grad: 'radial',
    accent: '#f59e0b', pattern: 'rayos',
    frameStyle: 'ornate', frameWidth: 8,
    doubleBorder: true, cornerOrnament: 'circulo',
    emblem: 'compass', cornerRadius: 14,
  },
  front: {
    bg: '#f7eed8', border: '#7c4a26',
    suitBlack: '#0c2438', suitRed: '#9f1239',
    font: 'serif', centerStyle: 'medalla',
  },
  drawBack(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 14);
    g.clip();
    const gr = g.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, h * 0.65);
    gr.addColorStop(0, '#5c3a21');
    gr.addColorStop(1, '#061321');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = '#f59e0b';
    g.fillStyle = '#f59e0b';
    g.globalAlpha = 0.2;
    g.lineWidth = 1.5;
    for (let i = 0; i < 16; i++) {
      g.beginPath(); g.moveTo(w / 2, h / 2);
      g.arc(w / 2, h / 2, h, (i * Math.PI) / 8, ((i + 0.4) * Math.PI) / 8);
      g.closePath(); g.fill();
    }
    g.globalAlpha = 1;


    g.strokeStyle = '#f59e0b';
    g.lineWidth = 8;
    rr(g, 14, 14, w - 28, h - 28, 8);
    g.stroke();

    g.lineWidth = 2;
    rr(g, 24, 24, w - 48, h - 48, 4);
    g.stroke();
    g.fillStyle = '#f59e0b';
    for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = '#f59e0b';
    g.fillStyle = '#f59e0b';
    g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, 48, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, l = i % 2 === 0 ? 42 : 26;
      g.beginPath(); g.moveTo(w / 2, h / 2);
      g.lineTo(w / 2 + Math.cos(a - 0.25) * 12, h / 2 + Math.sin(a - 0.25) * 12);
      g.lineTo(w / 2 + Math.cos(a) * l, h / 2 + Math.sin(a) * l);
      g.lineTo(w / 2 + Math.cos(a + 0.25) * 12, h / 2 + Math.sin(a + 0.25) * 12);
      g.closePath(); g.fill();
    }
    const vg = g.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, h * 0.7);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
    g.restore();
  },
  drawFront(g, w, h, card = { rank: 'A', suit: '♠' }) {
    const rank = card.rank === 'Joker' ? 'J' : String(card.rank);
    const suit = card.rank === 'Joker' ? '★' : String(card.suit);
    const isRed = suit === '♥' || suit === '♦';
    const col = isRed ? '#9f1239' : '#0c2438';
    const ff = "Georgia, serif";

    g.save();
    rr(g, 0, 0, w, h, 14);
    g.clip();
    g.fillStyle = '#f7eed8';
    g.fillRect(0, 0, w, h);


    g.strokeStyle = '#7c4a26';
    g.lineWidth = 6;
    rr(g, 6, 6, w - 12, h - 12, 10);
    g.stroke();

    g.strokeStyle = '#7c4a26'; g.globalAlpha = 0.25; g.lineWidth = 3;
    g.beginPath(); g.arc(w / 2, h / 2, 68, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 1;

    g.fillStyle = col;
    g.textAlign = 'center';
    g.textBaseline = 'top';
    g.font = `700 32px ${ff}`;
    g.fillText(rank, 28, 18);
    g.font = '26px sans-serif';
    g.fillText(suit, 28, 52);

    g.save();
    g.translate(w, h);
    g.rotate(Math.PI);
    g.font = `700 32px ${ff}`;
    g.fillText(rank, 28, 18);
    g.font = '26px sans-serif';
    g.fillText(suit, 28, 52);
    g.restore();

    g.textBaseline = 'middle';
    g.font = '86px sans-serif';
    g.fillText(suit, w / 2, h / 2 - 4);
    if (card.rank === 'Joker') {
      g.font = `700 22px ${ff}`;
      g.fillText('JOKER', w / 2, h / 2 + 56);
    }

    g.restore();
  },
};
