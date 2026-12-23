// Small helpers that write numbers and words into the picture.

export const short = (value, digits = 1) => String(Number(value.toFixed(digits))).replace(/^(-?)0\./, '$1.').replace(/^-0$/, '0');
export const escapeXml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function textTag(names, x, y, { size, weight = 400, more = '' }, words) {
  return `<text class="${names}" x="${x}" y="${y}" font-size="${size}" font-weight="${weight}"${more && ` ${more}`}>${words}</text>`;
}

// A few lines under each other that come and go together.
export function drawLines(name, lines, { x, anchor }, { y, step, size }) {
  return lines.map((line, row) => textTag(name, x, y + row * step, { size, weight: 600, more: `text-anchor="${anchor}"` }, escapeXml(line))).join('');
}
