// Small helpers that write numbers and words into the picture.

export const short = (value, digits = 1) => String(Number(value.toFixed(digits))).replace(/^(-?)0\./, '$1.').replace(/^-0$/, '0');
export const escapeXml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function textTag(names, x, y, { size, weight = 400, more = '' }, words) {
  return `<text class="${names}" x="${x}" y="${y}" font-size="${size}" font-weight="${weight}"${more && ` ${more}`}>${words}</text>`;
}

// A few lines under each other that come and go together. Long names make the letters smaller, so the text always fits.
export function drawLines(name, lines, { x, anchor, width }, { y, step, size }) {
  const longest = Math.max(...lines.map((line) => line.length));
  const fitting = Math.min(size, Math.floor(width / (longest * 0.57)));
  return lines.map((line, row) => textTag(name, x, y + row * step, { size: fitting, weight: 600, more: `text-anchor="${anchor}"` }, escapeXml(line))).join('');
}
