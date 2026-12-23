// Small helpers that write numbers and words into the picture.

export const short = (value, digits = 1) => String(Number(value.toFixed(digits))).replace(/^(-?)0\./, '$1.').replace(/^-0$/, '0');
export const escapeXml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function textTag(names, x, y, { size, weight = 400, more = '' }, words) {
  return `<text class="${names}" x="${x}" y="${y}" font-size="${size}" font-weight="${weight}"${more && ` ${more}`}>${words}</text>`;
}

// About how wide a line is, when the letters have size 1. Chinese, Japanese and Korean letters are square.
function widthOf(line) {
  return [...line].reduce((sum, letter) => sum + (/[\u1100-\uffdc]|\p{Emoji_Presentation}/u.test(letter) ? 1.05 : /[A-Z@]/.test(letter) ? 0.75 : 0.57), 0);
}

// A few lines under each other that come and go together. A long name makes the letters smaller, so the words always fit.
export function drawLines(name, lines, { x, anchor, width }, { y, step, size }) {
  const fitting = Math.min(size, Math.floor(width / Math.max(...lines.map(widthOf))));
  const look = { size: fitting, weight: 600, more: `text-anchor="${anchor}"` };
  return lines.map((line, row) => textTag(name, x, y + row * step, look, escapeXml(line))).join('');
}
