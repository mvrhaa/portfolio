import { about, experience, now } from 'virtual:content'

/*
 * The texts of the windows live in content/ like the projects do, so they
 * change without touching src/. They are checked against their schemas
 * when the site is built (scripts/content-plugin.ts), with the file name
 * in the error.
 */
export { about, experience, now }
