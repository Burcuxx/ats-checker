import { foldAll } from "../text";

/** Words that are common in job ads but are not skills. */
export const STOP_WORDS = new Set(foldAll(`
  minimum her de the and or for with a an to of in on at by is are be as we you our
  your will can from that this have has years year experience strong good excellent ability knowledge
  skills skill work working team role position candidate required requirements preferred plus etc including
  such using use who what where when about into within across their they them it its must should would
  looking join bachelor bachelors degree master masters fluent fluency native english german french spanish licence
  license hands-on proactive overall least e.g i.e eg ie etc principles ability abilities mindset
  passionate motivated self-starter detail-oriented solid deep familiarity familiar understanding
  environment fast-paced dynamic opportunity opportunities responsibilities responsible ensure various
  multiple great nice bonus ideally similar related relevant equivalent across closely help helping make
  making build building well also other new more most best like based level high company product products
  users user business customers clients client day days part full time remote hybrid office solutions
  solution development experiences services service organizations organization improvement improvements
  potential partner innovative challengers digital creativity technology strategy agency trust approach
  methodologies senior junior lead principal staff mid frontend front-end backend back-end fullstack
  full-stack engineer engineers developer developers manager specialist core team teams we our you your
  requirements responsibilities qualifications offer benefits
`.trim().split(/\s+/)));
