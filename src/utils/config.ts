import fs from 'fs';
import path from 'path';
import { AgentConfig, ClaudeDefaults, ClaudeModelsConfig } from '../types';

/** Resolves paths relative to the project root (where package.json lives) */
const ROOT = path.resolve(__dirname, '../..');

const SETTINGS_DIR = path.join(ROOT, 'src/claude/settings');
const AGENTS_DIR = path.join(ROOT, 'src/config/agents');

export function loadModelsConfig(): ClaudeModelsConfig {
  const raw = fs.readFileSync(path.join(SETTINGS_DIR, 'models.json'), 'utf-8');
  return JSON.parse(raw) as ClaudeModelsConfig;
}

export function loadDefaults(): ClaudeDefaults {
  const raw = fs.readFileSync(path.join(SETTINGS_DIR, 'defaults.json'), 'utf-8');
  return JSON.parse(raw) as ClaudeDefaults;
}

export function loadAgentConfig(id: string): AgentConfig {
  const filePath = path.join(AGENTS_DIR, `${id}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Agent config not found: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as AgentConfig;
}

export function listAgentConfigs(): string[] {
  if (!fs.existsSync(AGENTS_DIR)) return [];
  return fs
    .readdirSync(AGENTS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => path.basename(f, '.json'));
}

