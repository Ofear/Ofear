// What the creature says. The browser picks the greeting in the language of the visitor.
import { EYE_AND_HAND_COUNT } from './body.mjs';
import { MOST_HAIRS } from './hair.mjs';

export const GREETINGS = [
  { codes: 'he', hello: 'שלום.', see: 'אני רואה אותך.', name: 'עברית', rightToLeft: true },
  { codes: 'ar', hello: 'مرحبا.', see: 'أنا أراك.', name: 'العربية', rightToLeft: true },
  { codes: 'fa', hello: 'سلام.', see: 'می‌بینمت.', name: 'فارسی', rightToLeft: true },
  { codes: 'es', hello: 'Hola.', see: 'Te veo.', name: 'español' },
  { codes: 'pt', hello: 'Olá.', see: 'Eu vejo você.', name: 'português' },
  { codes: 'fr', hello: 'Bonjour.', see: 'Je te vois.', name: 'français' },
  { codes: 'de', hello: 'Hallo.', see: 'Ich sehe dich.', name: 'Deutsch' },
  { codes: 'it', hello: 'Ciao.', see: 'Ti vedo.', name: 'italiano' },
  { codes: 'nl', hello: 'Hallo.', see: 'Ik zie je.', name: 'Nederlands' },
  { codes: 'sv', hello: 'Hej.', see: 'Jag ser dig.', name: 'svenska' },
  { codes: 'da', hello: 'Hej.', see: 'Jeg kan se dig.', name: 'dansk' },
  { codes: 'no,nb,nn', hello: 'Hei.', see: 'Jeg ser deg.', name: 'norsk' },
  { codes: 'fi', hello: 'Hei.', see: 'Näen sinut.', name: 'suomi' },
  { codes: 'pl', hello: 'Cześć.', see: 'Widzę cię.', name: 'polski' },
  { codes: 'cs', hello: 'Ahoj.', see: 'Vidím tě.', name: 'čeština' },
  { codes: 'sk', hello: 'Ahoj.', see: 'Vidím ťa.', name: 'slovenčina' },
  { codes: 'hu', hello: 'Szia.', see: 'Látlak.', name: 'magyar' },
  { codes: 'ro', hello: 'Bună.', see: 'Te văd.', name: 'română' },
  { codes: 'bg', hello: 'Здравей.', see: 'Виждам те.', name: 'български' },
  { codes: 'ru', hello: 'Привет.', see: 'Я тебя вижу.', name: 'русский' },
  { codes: 'uk', hello: 'Привіт.', see: 'Я тебе бачу.', name: 'українська' },
  { codes: 'sr', hello: 'Здраво.', see: 'Видим те.', name: 'српски' },
  { codes: 'hr', hello: 'Bok.', see: 'Vidim te.', name: 'hrvatski' },
  { codes: 'sl', hello: 'Živjo.', see: 'Vidim te.', name: 'slovenščina' },
  { codes: 'el', hello: 'Γεια σου.', see: 'Σε βλέπω.', name: 'ελληνικά' },
  { codes: 'tr', hello: 'Merhaba.', see: 'Seni görüyorum.', name: 'Türkçe' },
  { codes: 'hi', hello: 'नमस्ते।', see: 'मैं तुम्हें देख सकता हूँ।', name: 'हिन्दी' },
  { codes: 'th', hello: 'สวัสดี', see: 'ฉันเห็นคุณนะ', name: 'ไทย' },
  { codes: 'vi', hello: 'Xin chào.', see: 'Tôi thấy bạn.', name: 'Tiếng Việt' },
  { codes: 'id', hello: 'Halo.', see: 'Aku bisa melihatmu.', name: 'Indonesia' },
  { codes: 'ko', hello: '안녕하세요.', see: '당신이 보여요.', name: '한국어' },
  { codes: 'ja', hello: 'こんにちは。', see: '見えてるよ。', name: '日本語' },
  { codes: 'zh', hello: '你好。', see: '我看到你了。', name: '中文' },
  { codes: 'en', hello: 'Hello.', see: 'I can see you.', name: 'English' },
];
export const FALLBACK_GREETING = GREETINGS.at(-1);

// A browser can say "pt-BR" and not "pt", so each language lists its common countries too.
const COUNTRIES = {
  ar: 'SA EG AE IL JO LB MA', es: 'ES MX AR CO CL PE US 419', pt: 'BR PT', fr: 'FR CA BE CH', de: 'DE AT CH', it: 'IT CH', nl: 'NL BE',
  sv: 'SE FI', ro: 'RO MD', zh: 'CN TW HK SG', en: 'US GB CA AU IN IE NZ ZA IL', bn: 'BD IN',
};
export function languageCodes(codes) {
  return codes.split(',').flatMap((code) => {
    const countries = COUNTRIES[code]?.split(' ') ?? [new Intl.Locale(code).maximize().region];
    return [code, ...countries.map((country) => `${code}-${country}`)];
  }).join(',');
}

const MORE_LANGUAGES = 'ca eu gl et lv lt is ga cy mk sq bs be ka hy az kk uz mn ur bn ta te mr gu kn ml pa ne si km lo my sw am af ms fil yi eo'.split(' ');

// Every language with its own name, English last. The browser shows all the languages that the visitor reads.
export const LANGUAGES = [
  ...GREETINGS.slice(0, -1).map(({ codes, name }) => ({ codes, name })),
  ...MORE_LANGUAGES.map((code) => ({ codes: code, name: new Intl.DisplayNames([code], { type: 'language' }).of(code) })),
  { codes: FALLBACK_GREETING.codes, name: FALLBACK_GREETING.name },
];

// The story after the greeting. Every number in it comes from the real year, and every line must stay true for any year.
export function storyLines({ owner, dayCount, greenDayCount, starCount }) {
  return [
    ['I am Yomi.', `I am made of ${owner}’s`, `last ${dayCount} days.`],
    greenLines(greenDayCount),
    [`${owner} gives`, 'computers senses.'],
    hairLines(starCount),
    ['Now scroll down.', `${owner} built more`, 'like me.'],
  ];
}

const count = (number, word) => `${number} ${word}${number === 1 ? '' : 's'}`;

function greenLines(days) {
  if (days === 0) return ['No green days yet.', 'I am awake anyway.'];
  if (days < EYE_AND_HAND_COUNT) return [count(days, 'green day'), `light${days === 1 ? 's' : ''} up my eyes.`];
  return [`${days} green days gave me`, 'my eyes and my hands.'];
}

function hairLines(stars) {
  if (stars === 0) return ['I have no hair yet.', 'One star on GitHub', 'grows one hair.'];
  if (stars > MOST_HAIRS) return [`${stars} stars.`, 'So much hair.', 'Thank you.'];
  return [`${count(stars, 'star')}, ${count(stars, 'hair')}.`, 'Give me a star and', 'I grow one more.'];
}
