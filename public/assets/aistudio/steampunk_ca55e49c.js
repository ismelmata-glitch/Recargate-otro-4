// Estilo de cartas: Taller Steampunk (sincronizado con scenarios/steampunk.js)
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
  id: 'steampunk',
  name: 'Taller Steampunk',
  subtitle: 'Engranajes de cobre y vapor ámbar',
  cat: 'scifi',
  badge: 'Forja',
  icon: '⚙️',
  thumb: 'linear-gradient(180deg,#160e08 0%,#9a3412 52%,#fcd34d 100%)',
  palette: {"bg": "#160e08", "surface": "#2c1d11", "primary": "#9a3412", "secondary": "#d97706", "accent": "#fcd34d", "text": "#fef3c7"},
  back: {
    bg1: '#9a3412', bg2: '#160e08', grad: 'radial',
    accent: '#fcd34d', pattern: 'rejilla',
    frameStyle: 'double', frameWidth: 9,
    doubleBorder: true, cornerOrnament: 'circulo',
    emblem: 'compass', cornerRadius: 12,
  },
  front: {
    bg: '#fbf3df', border: '#9a3412',
    suitBlack: '#2c1d11', suitRed: '#b45309',
    font: 'serif', centerStyle: 'marco',
  },
  drawBack(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 12);
    g.clip();
    const gr = g.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, h * 0.65);
    gr.addColorStop(0, '#9a3412');
    gr.addColorStop(1, '#160e08');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = '#fcd34d';
    g.fillStyle = '#fcd34d';
    g.globalAlpha = 0.2;
    g.lineWidth = 1.5;
    for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.globalAlpha = 1;


    g.strokeStyle = '#fcd34d';
    g.lineWidth = 9;
    rr(g, 14, 14, w - 28, h - 28, 6);
    g.stroke();

    g.lineWidth = 2;
    rr(g, 24, 24, w - 48, h - 48, 2);
    g.stroke();
    g.fillStyle = '#fcd34d';
    for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = '#fcd34d';
    g.fillStyle = '#fcd34d';
    g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, 48, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, l = i % 2 === 0 ? 42 : 26;
      g.beginPath(); g.moveTo(w / 2, h / 2);
      g.lineTo(w / 2 + Math.cos(a - 0.25) * 12, h / 2 + Math.sin(a - 0.25) * 12);
      g.lineTo(w / 2 + Math.cos(a) * l, h / 2 + Math.sin(a) * l);
      g.lineTo(w / 2 + Math.cos(a + 0.25) * 12, h / 2 + Math.sin(a + 0.25) * 12);
      g.closePath(); g.fill();
    }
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
    const col = isRed ? '#b45309' : '#2c1d11';
    const ff = "Georgia, serif";

    g.save();
    rr(g, 0, 0, w, h, 12);
    g.clip();
    g.fillStyle = '#fbf3df';
    g.fillRect(0, 0, w, h);


    g.strokeStyle = '#9a3412';
    g.lineWidth = 6;
    rr(g, 6, 6, w - 12, h - 12, 8);
    g.stroke();

    g.strokeStyle = '#9a3412'; g.globalAlpha = 0.35; g.lineWidth = 2;
    rr(g, 42, 62, w - 84, h - 124, 10); g.stroke();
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
