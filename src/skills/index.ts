import { Skill } from '../types';
import calculate from './builtins/calculate';
import getCurrentTime from './builtins/getCurrentTime';

/** Registry of all built-in skills, keyed by name */
const BUILTIN_SKILLS: Map<string, Skill> = new Map([
  [calculate.name, calculate],
  [getCurrentTime.name, getCurrentTime],
]);

/**
 * Returns a Map of skills filtered to those requested by name.
 * Unknown skill names are logged as warnings and skipped.
 */
export function loadSkillsForAgent(skillNames: string[]): Map<string, Skill> {
  const map = new Map<string, Skill>();

  for (const name of skillNames) {
    const skill = BUILTIN_SKILLS.get(name);
    if (skill) {
      map.set(name, skill);
    } else {
      console.warn(`[Skills] Unknown skill "${name}" — skipping.`);
    }
  }

  return map;
}

/** Returns all registered built-in skills */
export function getAllSkills(): Map<string, Skill> {
  return new Map(BUILTIN_SKILLS);
}

export { BUILTIN_SKILLS };

