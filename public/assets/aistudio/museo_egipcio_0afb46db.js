// Estilo de cartas: Santuario del Faraón (sincronizado con scenarios/museo_egipcio.js)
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
  id: 'museo_egipcio',
  name: 'Santuario del Faraón',
  subtitle: 'Arenisca sagrada, lapislázuli y oro',
  cat: 'fantasia',
  badge: 'Tumba',
  icon: '𓂀',
  thumb: 'linear-gradient(180deg,#161006 0%,#1d4ed8 52%,#fde047 100%)',
  palette: {"bg": "#161006", "surface": "#31220c", "primary": "#1d4ed8", "secondary": "#d97706", "accent": "#fde047", "text": "#fef9c3"},
  back: {
    bg1: '#1d4ed8', bg2: '#161006', grad: 'radial',
    accent: '#fde047', pattern: 'rayos',
    frameStyle: 'ornate', frameWidth: 9,
    doubleBorder: true, cornerOrnament: 'diamante',
    emblem: 'compass', cornerRadius: 12,
  },
  front: {
    bg: '#fdf4dc', border: '#b45309',
    suitBlack: '#172554', suitRed: '#b45309',
    font: 'serif', centerStyle: 'medalla',
  },
  drawBack(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 12);
    g.clip();
    const gr = g.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, h * 0.65);
    gr.addColorStop(0, '#1d4ed8');
    gr.addColorStop(1, '#161006');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = '#fde047';
    g.fillStyle = '#fde047';
    g.globalAlpha = 0.2;
    g.lineWidth = 1.5;
    for (let i = 0; i < 16; i++) {
      g.beginPath(); g.moveTo(w / 2, h / 2);
      g.arc(w / 2, h / 2, h, (i * Math.PI) / 8, ((i + 0.4) * Math.PI) / 8);
      g.closePath(); g.fill();
    }
    g.globalAlpha = 1;


    g.strokeStyle = '#fde047';
    g.lineWidth = 9;
    rr(g, 14, 14, w - 28, h - 28, 6);
    g.stroke();

    g.lineWidth = 2;
    rr(g, 24, 24, w - 48, h - 48, 2);
    g.stroke();
    g.fillStyle = '#fde047';
    for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      g.beginPath(); g.moveTo(cx, cy - 8); g.lineTo(cx + 7, cy); g.lineTo(cx, cy + 8); g.lineTo(cx - 7, cy); g.closePath(); g.fill();
    }
    g.strokeStyle = '#fde047';
    g.fillStyle = '#fde047';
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
    const col = isRed ? '#b45309' : '#172554';
    const ff = "Georgia, serif";

    g.save();
    rr(g, 0, 0, w, h, 12);
    g.clip();
    g.fillStyle = '#fdf4dc';
    g.fillRect(0, 0, w, h);


    g.strokeStyle = '#b45309';
    g.lineWidth = 6;
    rr(g, 6, 6, w - 12, h - 12, 8);
    g.stroke();

    g.strokeStyle = '#b45309'; g.globalAlpha = 0.25; g.lineWidth = 3;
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
