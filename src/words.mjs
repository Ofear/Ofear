// Everything that the creature says. The browser picks the greeting in a language of the visitor.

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

// The list of facts. "your" is about the visitor, and "my" tells that there is no trick.
export const FACTS = {
  computer: {
    label: 'your computer', windows: 'Windows. Be strong.', mac: 'Mac. Fancy.', linux: 'Linux. One of us.', other: 'a mystery', apple: 'an iPhone or an iPad',
  },
  phone: { label: 'your phone', apple: 'iPhone', other: 'not an iPhone. Rebel.' },
  browser: { label: 'your browser', chrome: 'Chromium, like everybody', firefox: 'Firefox. Respect.', safari: 'WebKit. Smooth.' },
  screen: { label: 'your screen', dark: 'dark mode. Good taste.', light: 'light mode. My eyes!', safari: 'a secret. WebKit hides it.' },
  languages: { label: 'your languages', unknown: 'one I do not know yet' },
  scripts: { label: 'my scripts', none: 'none. GitHub blocks them.' },
  server: { label: 'my server', none: 'none. I am a picture.' },
};

// The end of the film. The live Yomi under the film sleeps too, and there the visitor can really wake it up.
export const GOODBYE = ['I am sleepy now.', 'Wake me up', 'down there.'];

// The live Yomi. Asleep: a quiet line and a call. Awake: a big line, and then small lines.
export const LIVE_WORDS = {
  sleep: ['Shh. I am asleep.', 'Wake me up with your mouse.'],
  sleepOnPhone: ['Shh. I am asleep.', 'Tap here to wake me up.'],
  awake: ['There you are.', 'GitHub blocks my scripts. I still see you.', 'I am a Mermaid diagram. Yes, really.'],
  face: ['That tickles!', 'And I am only a diagram.'],
  noStyle: 'I cannot feel your mouse today. GitHub changed how it draws diagrams.',
  forApps: 'This app shows me as code. Open this page in a browser: there I can feel your mouse.',
};

// The big picture in its own tab.
export const PLAY_WORDS = {
  mouse: 'Move your mouse. Press me. Still no JavaScript.',
  finger: 'Tap around me. Still no JavaScript.',
  pressed: 'Hey! That tickles.',
};
