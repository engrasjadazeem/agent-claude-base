# agent-claude-base

A base layer for building AI agents powered by Claude, with configurable settings, skills, and personalities.

---

## Why Build AI Agents?

### The Problem with Basic LLMs

A plain LLM (like Claude) is just a **question → answer** machine. You send it text, it responds. That's it. It can't:

- Take actions in the real world
- Remember things between conversations
- Use tools or external APIs
- Break down complex multi-step tasks
- Make decisions autonomously

---

### What an Agent Adds

An agent wraps an LLM and gives it a **think → act → observe → repeat** loop:

```
User Goal
    ↓
[LLM thinks] → "I need to search the web"
    ↓
[Agent calls search tool]
    ↓
[LLM observes result] → "Now I need to summarize"
    ↓
[LLM responds to user]
```

The LLM decides **what tools to call**, the agent **executes** them, and the loop continues until the task is done.

---

### Real-Life Examples

| Use Case | What the Agent Does |
|---|---|
| **Customer Support Bot** | Reads user query → looks up order in DB → checks shipping API → replies with status |
| **Research Assistant** | Takes a topic → searches web → reads multiple pages → synthesizes a report |
| **Code Review Agent** | Reads a PR → runs linter → checks test coverage → posts review comments |
| **Data Analyst** | Gets a question → queries a database → runs calculations → generates charts |
| **Personal Assistant** | "Book me a meeting" → checks calendar → sends invite → confirms via email |

---

## Project Structure

```
agent-claude-base/
├── src/
│   ├── index.ts               # Entry point
│   ├── agent/
│   │   ├── Agent.ts           # Core agent loop (think → act → observe)
│   │   └── AgentRunner.ts     # Manages agent execution
│   ├── claude/
│   │   └── settings/
│   │       ├── defaults.json  # Default Claude settings
│   │       └── models.json    # Available Claude models
│   ├── config/
│   │   └── agents/
│   │       ├── assistant.json # Assistant agent personality & config
│   │       └── researcher.json# Researcher agent personality & config
│   ├── skills/
│   │   ├── index.ts           # Skill registry
│   │   └── builtins/
│   │       ├── calculate.ts   # Math calculation skill
│   │       └── getCurrentTime.ts # Current time skill
│   ├── types/
│   │   └── index.ts           # Shared TypeScript types
│   └── utils/
│       └── config.ts          # Config loader utilities
```

---

## How It Works

Instead of Claude just chatting, your agents can **do things** — and you can configure different agents for different purposes with different skills and models:

- **`Agent.ts`** — The core loop: send message → get tool calls → execute skills → repeat
- **`skills/`** — The tools the agent can use (e.g. `calculate.ts`, `getCurrentTime.ts`)
- **`config/agents/`** — Different agent personalities (`assistant.json`, `researcher.json`)
- **`claude/settings/`** — Claude model settings per agent

> **Bottom line:** Agents turn an LLM from a *conversationalist* into a *worker* that can complete real tasks autonomously.

---

## Getting Started

### Install dependencies

```bash
npm install
```

### Run the agent

```bash
npm start
```

---

## Adding a New Skill

1. Create a new file in `src/skills/builtins/`
2. Export a skill object with `name`, `description`, `input_schema`, and an `execute` function
3. Register it in `src/skills/index.ts`

---

## Configuring an Agent

Edit or create a JSON file in `src/config/agents/` to define:

- Agent name and description
- Which skills it has access to
- Which Claude model to use
- Any custom system prompt or personality

