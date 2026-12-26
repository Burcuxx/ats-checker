import { fileURLToPath } from "node:url";
import { openKnowledgeBase } from "../src/knowledge";
import { CHECK_QUESTIONS, TUNING_QUESTIONS, type Question } from "./questions";

/** As many results as the tool returns by default. */
const RESULTS = 5;

/** `rank` is the place of the first correct result, or Infinity when there is none. */
type Outcome = Question & { found: string[]; rank: number };

const knowledgeBase = await openKnowledgeBase(fileURLToPath(new URL("..", import.meta.url)));

async function ask(questions: Question[]): Promise<Outcome[]> {
  const outcomes: Outcome[] = [];
  for (const question of questions) {
    const found = (await knowledgeBase.search(question.query, RESULTS)).map(({ id }) => id);
    const index = found.findIndex((id) => question.answers.includes(id));
    outcomes.push({ ...question, found, rank: index === -1 ? Infinity : index + 1 });
  }
  return outcomes;
}

function summarize(outcomes: Outcome[]) {
  const shareWithin = (limit: number) =>
    `${Math.round((outcomes.filter(({ rank }) => rank <= limit).length / outcomes.length) * 100)}%`;
  return { questions: outcomes.length, "first result": shareWithin(1), "top 3": shareWithin(3), "top 5": shareWithin(5) };
}

const tuning = await ask(TUNING_QUESTIONS);
const check = await ask(CHECK_QUESTIONS);
await knowledgeBase.close();

console.table({
  Tuning: summarize(tuning),
  Check: summarize(check),
});
for (const { query, answers, found } of [...tuning, ...check].filter(({ rank }) => rank === Infinity)) {
  console.log(`\nMissed: ${query}\n  expected ${answers.join(" or ")}\n  found    ${found.join(", ")}`);
}
