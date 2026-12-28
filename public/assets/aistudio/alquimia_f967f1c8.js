// Estilo de cartas: Laboratorio de Alquimia (sincronizado con scenarios/alquimia.js)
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
  id: 'alquimia',
  name: 'Laboratorio de Alquimia',
  subtitle: 'Runas esmeralda y latón antiguo',
  cat: 'fantasia',
  badge: 'Torre',
  icon: '⚗️',
  thumb: 'linear-gradient(180deg,#051614 0%,#047857 52%,#fbbf24 100%)',
  palette: {"bg": "#051614", "surface": "#0f2e2b", "primary": "#047857", "secondary": "#a78bfa", "accent": "#fbbf24", "text": "#ecfdf5"},
  back: {
    bg1: '#047857', bg2: '#051614', grad: 'radial',
    accent: '#fbbf24', pattern: 'circulos',
    frameStyle: 'ornate', frameWidth: 8,
    doubleBorder: true, cornerOrnament: 'diamante',
    emblem: 'cristal', cornerRadius: 15,
  },
  front: {
    bg: '#f5f3e7', border: '#047857',
    suitBlack: '#052e2b', suitRed: '#7c3aed',
    font: 'serif', centerStyle: 'medalla',
  },
  drawBack(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 15);
    g.clip();
    const gr = g.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, h * 0.65);
    gr.addColorStop(0, '#047857');
    gr.addColorStop(1, '#051614');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = '#fbbf24';
    g.fillStyle = '#fbbf24';
    g.globalAlpha = 0.2;
    g.lineWidth = 1.5;
    for (let r = 24; r < h * 0.7; r += 22) {
      g.beginPath(); g.arc(w / 2, h / 2, r, 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1;


    g.strokeStyle = '#fbbf24';
    g.lineWidth = 8;
    rr(g, 14, 14, w - 28, h - 28, 9);
    g.stroke();

    g.lineWidth = 2;
    rr(g, 24, 24, w - 48, h - 48, 5);
    g.stroke();
    g.fillStyle = '#fbbf24';
    for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      g.beginPath(); g.moveTo(cx, cy - 8); g.lineTo(cx + 7, cy); g.lineTo(cx, cy + 8); g.lineTo(cx - 7, cy); g.closePath(); g.fill();
    }
    g.strokeStyle = '#fbbf24';
    g.fillStyle = '#fbbf24';
    g.beginPath(); g.moveTo(w / 2, h / 2 - 52); g.lineTo(w / 2 + 32, h / 2);
    g.lineTo(w / 2, h / 2 + 52); g.lineTo(w / 2 - 32, h / 2); g.closePath(); g.fill();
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
    const col = isRed ? '#7c3aed' : '#052e2b';
    const ff = "Georgia, serif";

    g.save();
    rr(g, 0, 0, w, h, 15);
    g.clip();
    g.fillStyle = '#f5f3e7';
    g.fillRect(0, 0, w, h);


    g.strokeStyle = '#047857';
    g.lineWidth = 6;
    rr(g, 6, 6, w - 12, h - 12, 11);
    g.stroke();

    g.strokeStyle = '#047857'; g.globalAlpha = 0.25; g.lineWidth = 3;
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
