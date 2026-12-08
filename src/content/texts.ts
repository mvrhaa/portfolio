import aboutData from '../../content/about.json'
import experienceData from '../../content/experience.json'
import nowData from '../../content/now.json'
import { aboutSchema, experienceSchema, nowSchema } from './schema'

/*
 * The texts of the windows live in content/ like the projects do, so they
 * change without touching src/. validate-content checks the same files
 * before every build, so a typo fails there with the file name.
 */
export const about = aboutSchema.parse(aboutData)
export const now = nowSchema.parse(nowData)
export const experience = experienceSchema.parse(experienceData)
