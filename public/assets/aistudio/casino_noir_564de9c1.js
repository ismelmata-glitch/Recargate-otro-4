// Estilo de cartas: Casino Royal Noir (sincronizado con scenarios/casino_noir.js)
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
  id: 'casino_noir',
  name: 'Casino Royal Noir',
  subtitle: 'Terciopelo carmesí y oro líquido',
  cat: 'interior',
  badge: 'VIP',
  icon: '🎲',
  thumb: 'linear-gradient(180deg,#090507 0%,#881337 52%,#fde68a 100%)',
  palette: {"bg": "#090507", "surface": "#2a0a14", "primary": "#881337", "secondary": "#f59e0b", "accent": "#fde68a", "text": "#fefce8"},
  back: {
    bg1: '#881337', bg2: '#090507', grad: 'radial',
    accent: '#fde68a', pattern: 'rombo',
    frameStyle: 'ornate', frameWidth: 9,
    doubleBorder: true, cornerOrnament: 'diamante',
    emblem: 'emoji', cornerRadius: 14,
  },
  front: {
    bg: '#fffdf5', border: '#d97706',
    suitBlack: '#1c1917', suitRed: '#9f1239',
    font: 'serif', centerStyle: 'medalla',
  },
  drawBack(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 14);
    g.clip();
    const gr = g.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, h * 0.65);
    gr.addColorStop(0, '#881337');
    gr.addColorStop(1, '#090507');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = '#fde68a';
    g.fillStyle = '#fde68a';
    g.globalAlpha = 0.2;
    g.lineWidth = 1.5;
    for (let p = -h; p < w + h; p += 26) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p + h, h); g.stroke();
      g.beginPath(); g.moveTo(p, h); g.lineTo(p + h, 0); g.stroke();
    }
    g.globalAlpha = 1;


    g.strokeStyle = '#fde68a';
    g.lineWidth = 9;
    rr(g, 14, 14, w - 28, h - 28, 8);
    g.stroke();

    g.lineWidth = 2;
    rr(g, 24, 24, w - 48, h - 48, 4);
    g.stroke();
    g.fillStyle = '#fde68a';
    for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      g.beginPath(); g.moveTo(cx, cy - 8); g.lineTo(cx + 7, cy); g.lineTo(cx, cy + 8); g.lineTo(cx - 7, cy); g.closePath(); g.fill();
    }
    g.strokeStyle = '#fde68a';
    g.fillStyle = '#fde68a';
    g.font = '64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('🎲', w / 2, h / 2);
    const fg = g.createLinearGradient(0, 0, w, h);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.45, 'rgba(255,255,255,0.16)');
    fg.addColorStop(0.55, 'rgba(34,211,238,0.14)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg; g.fillRect(0, 0, w, h);
    const vg = g.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, h * 0.7);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
    g.restore();
  },
  drawFront(g, w, h, card = { rank: 'A', suit: '♠' }) {
    const rank = card.rank === 'Joker' ? 'J' : String(card.rank);
    const suit = card.rank === 'Joker' ? '★' : String(card.suit);
    const isRed = suit === '♥' || suit === '♦';
    const col = isRed ? '#9f1239' : '#1c1917';
    const ff = "Georgia, serif";

    g.save();
    rr(g, 0, 0, w, h, 14);
    g.clip();
    g.fillStyle = '#fffdf5';
    g.fillRect(0, 0, w, h);


    g.strokeStyle = '#d97706';
    g.lineWidth = 6;
    rr(g, 6, 6, w - 12, h - 12, 10);
    g.stroke();

    g.strokeStyle = '#d97706'; g.globalAlpha = 0.25; g.lineWidth = 3;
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
    const fg = g.createLinearGradient(0, 0, w, h);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg; g.fillRect(0, 0, w, h);
    g.restore();
  },
};
