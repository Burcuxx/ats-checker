import { foldAll } from "../text";

/** Strong action phrases to look for anywhere in the text (Turkish and English). */
export const ACTION_PHRASES = [
  "geliştirdim", "yönettim", "tasarladım", "oluşturdum", "artırdım", "azalttım", "liderlik", "koordine",
  "uyguladım", "başlattım", "iyileştirdim", "hazırladım", "analiz ettim", "kurdum", "sağladım", "yürüttüm",
  "geliştirilmesi", "yönetimi", "optimize",
  "developed", "led", "managed", "designed", "built", "created", "increased", "reduced", "improved",
  "implemented", "launched", "delivered", "achieved", "optimized", "coordinated", "analyzed", "automated",
];
export const ACTION_PHRASES_FOLDED = foldAll(ACTION_PHRASES);

/** Weak phrases that describe a duty instead of a result. */
export const WEAK_PHRASES_FOLDED = foldAll([
  "sorumlu", "sorumluluğ", "görev aldım", "yardımcı oldum", "destek oldum", "ilgilendim", "katkıda bulundum",
  "responsible for", "worked on", "helped", "assisted", "duties included", "involved in", "tasked with", "participated in"
]);

const ENGLISH_VERBS = `
  lead manage build create design develop increase reduce improve implement launch deliver achieve optimise
  optimize coordinate analyse analyze automate drive grow negotiate streamline spearhead establish execute
  generate mentor train supervise direct oversee produce write conduct organise organize plan resolve
  secure win save cut boost own ship migrate architect engineer introduce redesign restructure set work
  turn identify edit review check track monitor research publish maintain integrate apply use collaborate
  partner support provide diagnose prepare translate run handle prioritise prioritize shape define audit
  refresh update test measure report present pitch sell close recruit hire onboard coach teach guide advise
  consult facilitate host deploy scale refactor debug configure install document draft compile curate
  source procure purchase budget forecast model evaluate assess investigate identify map align expand open
  pioneer found initiate modernise modernize transform revamp consolidate standardise standardize simplify
  accelerate speed shorten lower raise double triple exceed surpass earn attract retain convert engage
  localise localize adapt plan schedule allocate delegate oversee champion influence persuade negotiate
  craft brief outline structure film shoot record photograph illustrate code program script query clean
  visualise visualize
`.trim().split(/\s+/);

const ENGLISH_IRREGULAR_FORMS = `
  led built grew drove wrote written ran won cut set oversaw overseen spoke taught brought sought made shot
  began begun undertook undertaken held
`.trim().split(/\s+/);

/** Builds the possible forms of a verb: write → writes, writing; plan → planned, planning. */
function inflect(verb: string): string[] {
  const stem = verb.endsWith("e") ? verb.slice(0, -1) : verb;
  const doubled = verb + verb.slice(-1);
  return [
    verb,
    `${verb}s`,
    `${verb}es`,
    `${stem}ed`,
    `${stem}ing`,
    verb.replace(/y$/, "ied"),
    verb.replace(/y$/, "ies"),
    `${doubled}ed`,
    `${doubled}ing`,
  ];
}

export const ENGLISH_VERB_FORMS = new Set([...ENGLISH_IRREGULAR_FORMS, ...ENGLISH_VERBS.flatMap(inflect)]);
