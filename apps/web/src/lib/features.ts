/** False in the static site on GitHub Pages, which has no server for the AI tools and the blog (see next.config.ts). */
export const WITH_SERVER = process.env.WITH_SERVER === "true";
