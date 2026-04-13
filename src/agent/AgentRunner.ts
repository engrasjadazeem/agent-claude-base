import { Agent } from './Agent';
import { AgentConfig, PipelineResult, ParallelResult } from '../types';
import { loadSkillsForAgent } from '../skills';
import { loadAgentConfig, listAgentConfigs } from '../utils/config';

export class AgentRunner {
  private readonly agents: Map<string, Agent> = new Map();

  // ─── Registration ─────────────────────────────────────────────────────────

  /** Register an already-constructed Agent instance */
  register(agent: Agent): this {
    const { id } = agent.getConfig();
    this.agents.set(id, agent);
    console.log(`[Runner] Registered agent: "${id}"`);
    return this;
  }

  /**
   * Load and register an agent from a JSON config file by its ID.
   * Expects a file at src/config/agents/<id>.json
   */
  load(id: string): this {
    const config: AgentConfig = loadAgentConfig(id);
    const skills = loadSkillsForAgent(config.skills ?? []);
    const agent = new Agent(config, skills);
    return this.register(agent);
  }

  /** Load and register all agent configs found in src/config/agents/ */
  loadAll(): this {
    const ids = listAgentConfigs();
    ids.forEach((id) => this.load(id));
    return this;
  }

  // ─── Retrieval ────────────────────────────────────────────────────────────

  getAgent(id: string): Agent {
    const agent = this.agents.get(id);
    if (!agent) throw new Error(`Agent "${id}" is not registered. Call runner.load("${id}") first.`);
    return agent;
  }

  listAgents(): string[] {
    return Array.from(this.agents.keys());
  }

  // ─── Pipelines ────────────────────────────────────────────────────────────

  /**
   * Sequential pipeline: the output of each agent becomes the input for the next.
   * Returns full trace of each step.
   */
  async runSequential(pipeline: string[], initialInput: string): Promise<PipelineResult[]> {
    const trace: PipelineResult[] = [];
    let currentInput = initialInput;

    for (const agentId of pipeline) {
      const agent = this.getAgent(agentId);
      console.log(`\n[Pipeline → ${agentId}]`);

      const output = await agent.chat(currentInput);
      trace.push({ agentId, input: currentInput, output });
      currentInput = output;
    }

    return trace;
  }

  /**
   * Parallel execution: all agents receive the same input simultaneously.
   * Future-ready — swap Promise.all for a queue/pool as needed.
   */
  async runParallel(agentIds: string[], input: string): Promise<ParallelResult[]> {
    const tasks = agentIds.map(async (agentId): Promise<ParallelResult> => {
      const agent = this.getAgent(agentId);
      console.log(`\n[Parallel → ${agentId}]`);
      const output = await agent.chat(input);
      return { agentId, output };
    });

    return Promise.all(tasks);
  }
}

