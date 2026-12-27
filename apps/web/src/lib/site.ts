/** The public address of the site, without a slash at the end. A new domain only has to be changed here. */
export const SITE_URL = "https://burcuxx.github.io/ats-checker";
export const SITE_NAME = "ATS Checker";

/** The folder of the site on its domain, "/ats-checker". Empty when the site has a domain of its own. */
export const BASE_PATH = new URL(SITE_URL).pathname.replace(/\/$/, "");

/** Whether search engines may show the site. Set to true for the launch. */
export const IS_INDEXED: boolean = false;
