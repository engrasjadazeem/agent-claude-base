import Anthropic from '@anthropic-ai/sdk';
import type {
  MessageParam,
  Tool,
  ToolResultBlockParam,
} from '@anthropic-ai/sdk/resources/messages';
import { AgentConfig, Skill } from '../types';
import { loadDefaults, loadModelsConfig } from '../utils/config';

export class Agent {
  private readonly client: Anthropic;
  private readonly config: AgentConfig;
  private history: MessageParam[];
  private readonly skills: Map<string, Skill>;

  // Resolved settings (agent config overrides defaults)
  readonly model: string;
  readonly temperature: number;
  readonly maxTokens: number;

  constructor(config: AgentConfig, skills: Map<string, Skill> = new Map()) {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    this.config = config;
    this.history = [];
    this.skills = skills;

    const defaults = loadDefaults();
    const modelsConfig = loadModelsConfig();

    this.model = config.model ?? modelsConfig.default;
    this.temperature = config.temperature ?? defaults.temperature;
    this.maxTokens = config.maxTokens ?? defaults.maxTokens;
  }

  // ─── Private Helpers ──────────────────────────────────────────────────────

  private buildTools(): Tool[] {
    return Array.from(this.skills.values()).map((skill) => ({
      name: skill.name,
      description: skill.description,
      input_schema: skill.inputSchema,
    }));
  }

  private async callAPI() {
    const tools = this.buildTools();

    return this.client.messages.create({
      model: this.model,
      system: this.config.systemPrompt,
      messages: this.history,
      max_tokens: this.maxTokens,
      temperature: this.temperature,
      ...(tools.length > 0 ? { tools } : {}),
    });
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  /**
   * Sends a user message and returns the agent's final text response.
   * Automatically handles multi-turn tool use until a final answer is produced.
   */
  async chat(userMessage: string): Promise<string> {
    this.history.push({ role: 'user', content: userMessage });

    let response = await this.callAPI();

    // Agentic tool-use loop
    while (response.stop_reason === 'tool_use') {
      const toolUseBlocks = response.content.filter((b) => b.type === 'tool_use');

      // Record assistant message (includes tool_use blocks)
      this.history.push({ role: 'assistant', content: response.content });

      // Execute each requested tool and collect results
      const toolResults: ToolResultBlockParam[] = [];

      for (const block of toolUseBlocks) {
        if (block.type !== 'tool_use') continue;

        console.log(`  [Tool] ${block.name}(${JSON.stringify(block.input)})`);

        const skill = this.skills.get(block.name);
        let result: unknown;

        if (skill) {
          result = await skill.execute(block.input as Record<string, unknown>);
        } else {
          result = { error: `Skill "${block.name}" is not registered for this agent.` };
        }

        toolResults.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: JSON.stringify(result),
        });
      }

      // Feed tool results back to the model
      this.history.push({ role: 'user', content: toolResults });
      response = await this.callAPI();
    }

    // Extract final text
    const textBlock = response.content.find((b) => b.type === 'text');
    const finalText = textBlock?.type === 'text' ? textBlock.text : '';

    this.history.push({ role: 'assistant', content: response.content });

    return finalText;
  }

  /** Clears the conversation history (starts a new session) */
  clearHistory(): void {
    this.history = [];
  }

  /** Returns a shallow copy of the current conversation history */
  getHistory(): MessageParam[] {
    return [...this.history];
  }

  /** Returns the resolved agent config */
  getConfig(): AgentConfig {
    return { ...this.config };
  }

  /** Human-readable summary of the agent's resolved settings */
  describe(): string {
    return [
      `Agent  : ${this.config.name} (${this.config.id})`,
      `Model  : ${this.model}`,
      `Temp   : ${this.temperature}`,
      `Tokens : ${this.maxTokens}`,
      `Skills : ${this.skills.size > 0 ? [...this.skills.keys()].join(', ') : 'none'}`,
    ].join('\n');
  }
}

