// Small helpers that write numbers and words into the picture.
import { FILM_SECONDS } from './acting.mjs';

export const short = (value, digits = 1) => String(Number(value.toFixed(digits))).replace(/^(-?)0\./, '$1.').replace(/^-0$/, '0');
export const listOf = (numbers) => numbers.map((n) => short(n)).join(' ').replace(/ -/g, '-');
export const percent = (second) => `${Number(((100 * second) / FILM_SECONDS).toFixed(3))}%`;
export const escapeXml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
