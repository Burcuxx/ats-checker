import { fold, foldAll } from "../text";

/** English name and native name. "Polish" is left out because it is also a verb; it is checked separately. */
const NAMES = {
  english: ["english"],
  german: ["german", "deutsch"],
  french: ["french", "français", "francais"],
  spanish: ["spanish", "español", "espanol"],
  arabic: ["arabic"],
  russian: ["russian"],
  italian: ["italian", "italiano"],
  turkish: ["turkish", "türkçe"],
  swedish: ["swedish", "svenska"],
  norwegian: ["norwegian", "norsk"],
  danish: ["danish", "dansk"],
  finnish: ["finnish", "suomi"],
  dutch: ["dutch", "nederlands", "flemish"],
  portuguese: ["portuguese", "português", "portugues"],
  polish: ["polski"],
  czech: ["czech"],
  hungarian: ["hungarian"],
  romanian: ["romanian"],
  greek: ["greek"],
  bulgarian: ["bulgarian"],
  ukrainian: ["ukrainian"],
  japanese: ["japanese"],
  chinese: ["chinese", "mandarin", "cantonese"],
  korean: ["korean"],
  hindi: ["hindi"],
  hebrew: ["hebrew"],
  persian: ["persian", "farsi"],
  azerbaijani: ["azerbaijani"],
  kurdish: ["kurdish"],
};

export type LanguageKey = keyof typeof NAMES;

export const LANGUAGE_KEYS = Object.keys(NAMES) as LanguageKey[];

export const LANGUAGE_NAMES = Object.fromEntries(
  LANGUAGE_KEYS.map((key) => [key, foldAll(NAMES[key])]),
) as Record<LanguageKey, string[]>;

/** The most common function words in each language, counted to detect the language of a text. */
const FUNCTION_WORDS_TEXT = {
  english: "the and of to in for with you we our is are be will on as an or this that your have",
  turkish: "ve bir için ile bu olarak da de olan en çok daha gibi ya veya sahip ise",
  german: "und der die das mit für ist zu von den im auf ein eine wir sie bei als nicht auch",
  dutch: "en de het van een voor met je is in op te zijn wij we ons onze ook niet bij",
  swedish: "och att för med som är av en ett på vi du till har inte om det den våra",
  danish: "og at af for med som er en et på vi du til har ikke om det den vores også",
  norwegian: "og at av for med som er en et på vi du til har ikke om det den våre også",
  french: "et le la les de des pour avec vous nous est un une dans sur en du au votre",
  spanish: "y el la los las de para con que en un una es por del al nuestro tu su",
  italian: "e il la di per con che un una è in del della nel sono noi tuo alla",
  portuguese: "e o a os as de para com que em um uma é do da no na nosso você",
  finnish: "ja on että tai kanssa sinä me meidän olet työ myös kuin joka hän",
  polish: "i w z na do że jest się nie dla oraz od jak po przez nasz",
} satisfies Partial<Record<LanguageKey, string>>;

export const FUNCTION_WORDS = Object.entries(FUNCTION_WORDS_TEXT).map(([key, words]) => ({
  language: key as LanguageKey,
  words: new Set(words.split(" ").map(fold)),
}));
