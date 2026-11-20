export const scheduledLanguages = [
  'Assamese', 'Bengali', 'Bodo', 'Dogri', 'Gujarati', 'Hindi', 'Kannada', 'Kashmiri',
  'Konkani', 'Maithili', 'Malayalam', 'Manipuri', 'Marathi', 'Nepali', 'Odia', 'Punjabi',
  'Sanskrit', 'Santali', 'Sindhi', 'Tamil', 'Telugu', 'Urdu',
];

export type LanguageCode = 'en' | 'hi';

const strings: Record<LanguageCode, Record<string, string>> = {
  en: {
    appName: 'Sovereign Vote',
    tagline: 'A constitutional, verifiable remote-voting blueprint',
    signIn: 'Verify identity',
    signOut: 'Sign out',
    elections: 'Elections',
    roadmap: 'Rollout',
    verify: 'Verify receipt',
    admin: 'Admin',
    demoNotice: 'Blueprint demo only — no real vote is cast, transmitted, or counted.',
  },
  hi: {
    appName: 'संप्रभु मत',
    tagline: 'संवैधानिक, सत्यापनीय दूरस्थ मतदान रूपरेखा',
    signIn: 'पहचान सत्यापित करें',
    signOut: 'साइन आउट',
    elections: 'चुनाव',
    roadmap: 'रोलआउट',
    verify: 'रसीद सत्यापित करें',
    admin: 'प्रशासन',
    demoNotice: 'केवल रूपरेखा प्रदर्शन — कोई वास्तविक मत दर्ज, प्रेषित या गिना नहीं जाता।',
  },
};

export function t(language: string, key: string) {
  const lang = (language === 'hi' ? 'hi' : 'en') as LanguageCode;
  return strings[lang][key] ?? strings.en[key] ?? key;
}
