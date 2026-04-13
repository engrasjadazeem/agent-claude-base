// ─── Claude Model Config ──────────────────────────────────────────────────────

export interface ClaudeModel {
  contextWindow: number;
  maxOutputTokens: number;
  description: string;
}

export interface ClaudeModelsConfig {
  models: Record<string, ClaudeModel>;
  default: string;
}

export interface ClaudeDefaults {
  temperature: number;
  maxTokens: number;
  topP?: number;
}

// ─── Agent Config ─────────────────────────────────────────────────────────────

export interface AgentConfig {
  id: string;
  name: string;
  /** Overrides the default model from claude/settings/models.json */
  model?: string;
  systemPrompt: string;
  /** Overrides the default temperature from claude/settings/defaults.json */
  temperature?: number;
  /** Overrides the default maxTokens from claude/settings/defaults.json */
  maxTokens?: number;
  /** List of skill names to enable for this agent */
  skills?: string[];
}

// ─── Skills ───────────────────────────────────────────────────────────────────

export interface SkillProperty {
  type: string;
  description: string;
  enum?: string[];
}

export interface SkillInputSchema {
  type: 'object';
  properties: Record<string, SkillProperty>;
  required?: string[];
  [key: string]: unknown;
}

export interface Skill {
  name: string;
  description: string;
  inputSchema: SkillInputSchema;
  execute: (input: Record<string, unknown>) => Promise<unknown>;
}

// ─── Pipeline ─────────────────────────────────────────────────────────────────

export interface PipelineResult {
  agentId: string;
  input: string;
  output: string;
}

export interface ParallelResult {
  agentId: string;
  output: string;
}

