import { fold, foldAll } from "../text";

/** Turkish name, English name and native name. "Polish" is left out because it is also a verb; it is checked separately. */
const NAMES = {
  english: ["ingilizce", "english"],
  german: ["almanca", "german", "deutsch"],
  french: ["fransizca", "french", "français", "francais"],
  spanish: ["ispanyolca", "spanish", "español", "espanol"],
  arabic: ["arapça", "arabic"],
  russian: ["rusça", "russian"],
  italian: ["italyanca", "italian", "italiano"],
  turkish: ["türkçe", "turkish"],
  swedish: ["isveççe", "swedish", "svenska"],
  norwegian: ["norveççe", "norwegian", "norsk"],
  danish: ["danca", "danish", "dansk"],
  finnish: ["fince", "finnish", "suomi"],
  dutch: ["felemenkçe", "hollandaca", "dutch", "nederlands", "flemish"],
  portuguese: ["portekizce", "portuguese", "português", "portugues"],
  polish: ["lehçe", "polski"],
  czech: ["çekçe", "czech"],
  hungarian: ["macarca", "hungarian"],
  romanian: ["rumence", "romanian"],
  greek: ["yunanca", "greek"],
  bulgarian: ["bulgarca", "bulgarian"],
  ukrainian: ["ukraynaca", "ukrainian"],
  japanese: ["japonca", "japanese"],
  chinese: ["çince", "chinese", "mandarin", "cantonese"],
  korean: ["korece", "korean"],
  hindi: ["hintçe", "hindi"],
  hebrew: ["ibranice", "hebrew"],
  persian: ["farsça", "persian", "farsi"],
  azerbaijani: ["azerice", "azerbaijani"],
  kurdish: ["kürtçe", "kurdish"],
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
