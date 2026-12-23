// What the creature says. The browser picks the greeting in a language of the visitor.
import { EYE_AND_HAND_COUNT } from './body.mjs';

// The order is important. Chrome takes the first greeting in this list that matches ANY language of the visitor.
// So a language comes before the languages that its speakers often know too: Vietnamese before French, English last.
export const GREETINGS = [
  { codes: 'ar', hello: 'مرحبا.', see: 'أنا أراك.', name: 'العربية', rightToLeft: true },
  { codes: 'he', hello: 'שלום.', see: 'אני רואה אותך.', name: 'עברית', rightToLeft: true },
  { codes: 'fa', hello: 'سلام.', see: 'دارم می‌بینمت.', name: 'فارسی', rightToLeft: true },
  { codes: 'te', hello: 'నమస్కారం.', see: 'మీరు నాకు కనిపిస్తున్నారు.', name: 'తెలుగు' },
  { codes: 'mr', hello: 'नमस्कार.', see: 'तुम्ही मला दिसत आहात.', name: 'मराठी' },
  { codes: 'gu', hello: 'નમસ્તે.', see: 'હું તમને જોઈ શકું છું.', name: 'ગુજરાતી' },
  { codes: 'hi', hello: 'नमस्ते।', see: 'मैं आपको देख सकता हूँ।', name: 'हिन्दी' },
  { codes: 'th', hello: 'สวัสดี', see: 'ฉันเห็นคุณนะ', name: 'ไทย' },
  { codes: 'vi', hello: 'Xin chào.', see: 'Mình nhìn thấy bạn rồi.', name: 'Tiếng Việt' },
  { codes: 'id', hello: 'Halo.', see: 'Aku bisa melihatmu.', name: 'Bahasa Indonesia' },
  { codes: 'ko', hello: '안녕하세요.', see: '거기 계신 거 다 보여요.', name: '한국어' },
  { codes: 'zh', hello: '你好。', see: '我看到你了。', name: '中文' },
  { codes: 'ja', hello: 'こんにちは。', see: '見えてるよ。', name: '日本語' },
  { codes: 'tr', hello: 'Merhaba.', see: 'Seni görüyorum.', name: 'Türkçe' },
  { codes: 'el', hello: 'Γεια σου.', see: 'Σε βλέπω.', name: 'ελληνικά' },
  { codes: 'fi', hello: 'Hei.', see: 'Näen sinut.', name: 'suomi' },
  { codes: 'hu', hello: 'Szia.', see: 'Látlak.', name: 'magyar' },
  { codes: 'lt', hello: 'Labas.', see: 'Aš tave matau.', name: 'lietuvių' },
  { codes: 'sk', hello: 'Ahoj.', see: 'Vidím ťa.', name: 'slovenčina' },
  { codes: 'cs', hello: 'Ahoj.', see: 'Vidím tě.', name: 'čeština' },
  { codes: 'sl', hello: 'Živjo.', see: 'Vidim te.', name: 'slovenščina' },
  { codes: 'hr', hello: 'Bok.', see: 'Vidim te.', name: 'hrvatski' },
  { codes: 'sr', hello: 'Здраво.', see: 'Видим те.', name: 'српски' },
  { codes: 'bg', hello: 'Здравей.', see: 'Виждам те.', name: 'български' },
  { codes: 'ro', hello: 'Bună.', see: 'Te văd.', name: 'română' },
  { codes: 'uk', hello: 'Привіт.', see: 'Я тебе бачу.', name: 'українська' },
  { codes: 'pl', hello: 'Cześć.', see: 'Widzę cię.', name: 'polski' },
  { codes: 'ru', hello: 'Привет.', see: 'Я тебя вижу.', name: 'русский' },
  { codes: 'da', hello: 'Hej.', see: 'Jeg kan se dig.', name: 'dansk' },
  { codes: 'no,nb,nn', hello: 'Hei.', see: 'Jeg ser deg.', name: 'norsk' },
  { codes: 'sv', hello: 'Hej.', see: 'Jag ser dig.', name: 'svenska' },
  { codes: 'nl', hello: 'Hallo.', see: 'Ik zie je.', name: 'Nederlands' },
  { codes: 'it', hello: 'Ciao.', see: 'Ti vedo.', name: 'italiano' },
  { codes: 'pt', hello: 'Olá.', see: 'Estou te vendo.', name: 'português' },
  { codes: 'de', hello: 'Hallo.', see: 'Ich sehe dich.', name: 'Deutsch' },
  { codes: 'fr', hello: 'Bonjour.', see: 'Je te vois.', name: 'français' },
  { codes: 'es', hello: 'Hola.', see: 'Te veo.', name: 'español' },
  { codes: 'en', hello: 'Hello.', see: 'I can see you.', name: 'English' },
];
export const FALLBACK_GREETING = GREETINGS.at(-1);

const MORE_LANGUAGES = [
  'ca eu gl et lv is ga cy mk sq bs be ka hy az kk ky uz tg tk ug mn ur bn ta kn ml pa or as ne si km lo my',
  'sw am zu xh af yo ha ig so ms fil yi eo lb mt fy gd br ps sd ku',
].join(' ').split(' ');
// Node knows how a language calls itself. These few names it knows only in a shorter form.
const OWN_NAMES = { ms: 'Bahasa Melayu', az: 'azərbaycanca', uz: 'o‘zbekcha' };
const ownName = (code) => OWN_NAMES[code] ?? new Intl.DisplayNames([code], { type: 'language' }).of(code);

// Every language with its own name, English last. Chrome and Firefox show all the languages that the visitor reads.
export const LANGUAGES = [
  ...GREETINGS.slice(0, -1).map(({ codes, name }) => ({ codes, name })),
  ...MORE_LANGUAGES.map((code) => ({ codes: code, name: ownName(code) })),
  { codes: FALLBACK_GREETING.codes, name: FALLBACK_GREETING.name },
];

// A browser can say "pt-BR" and not "pt", so each language lists its countries too.
const COUNTRIES = {
  ar: 'SA EG AE IL JO LB MA DZ TN IQ KW QA', es: 'ES MX AR CO CL PE US 419 VE UY EC BO PY CR GT HN NI PA PR DO SV', pt: 'BR PT', fr: 'FR CA BE CH LU',
  de: 'DE AT CH LI LU', it: 'IT CH', nl: 'NL BE', sv: 'SE FI', ro: 'RO MD', zh: 'CN TW HK SG MO', en: 'US GB CA AU IN IE NZ ZA IL SG PH', bn: 'BD IN',
};
function withCountries(code) {
  const countries = COUNTRIES[code]?.split(' ') ?? [new Intl.Locale(code).maximize().region];
  return [code, ...countries.map((country) => `${code}-${country}`)];
}
export const languageCodes = (codes) => codes.split(',').flatMap(withCountries).join(',');

// Safari 26 and older understands only a rule with one short code. Other browsers need the countries. So every text gets both rules.
export const languageRules = (codes) => [...codes.split(','), languageCodes(codes)];

// The story after the greeting. Every number in it comes from the real year, and every line must stay true for any year.
export function storyLines({ dayCount, greenDayCount, device }) {
  return [
    greenLines(greenDayCount),
    [`The other ${dayCount - EYE_AND_HAND_COUNT} days?`, 'My big head.'],
    device === 'phone' ? ['You can touch me, too.', 'Look down.'] : ['I can feel', 'your mouse, too.', 'Look down.'],
  ];
}

function greenLines(days) {
  if (days === 0) return ['No green days yet.', 'I am awake anyway.'];
  if (days < EYE_AND_HAND_COUNT) return [`${days} green day${days === 1 ? '' : 's'}`, `light${days === 1 ? 's' : ''} up my eyes.`];
  return [`The ${EYE_AND_HAND_COUNT} brightest days`, 'are my eyes and hands.'];
}
