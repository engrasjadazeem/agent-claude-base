import 'dotenv/config';
import { AgentRunner } from './agent/AgentRunner';

async function main() {
  const runner = new AgentRunner();

  // Load all agents from src/config/agents/*.json
  runner.loadAll();

  console.log('\n─── Registered agents ─────────────────────────────────');
  runner.listAgents().forEach((id) => {
    console.log(runner.getAgent(id).describe());
    console.log('');
  });

  // ── Example 1: Single agent, multi-turn conversation ──────────────────────
  console.log('─── Multi-turn demo (assistant) ────────────────────────');
  const assistant = runner.getAgent('assistant');

  const r1 = await assistant.chat('What time is it right now in Tokyo?');
  console.log(`[Turn 1] ${r1}\n`);

  const r2 = await assistant.chat('And what is 1234 * 5678?');
  console.log(`[Turn 2] ${r2}\n`);

  const r3 = await assistant.chat('Summarise what we just discussed.');
  console.log(`[Turn 3] ${r3}\n`);

  // ── Example 2: Sequential pipeline ────────────────────────────────────────
  console.log('─── Sequential pipeline demo ───────────────────────────');
  const trace = await runner.runSequential(
    ['researcher', 'assistant'],
    'Explain the key differences between Claude Opus and Claude Sonnet models.',
  );

  trace.forEach(({ agentId, output }) => {
    console.log(`\n[${agentId}]:\n${output}`);
  });
}

main().catch((err) => {
  console.error('[Error]', err);
  process.exit(1);
});

