import { Skill } from '../../types';

const calculate: Skill = {
  name: 'calculate',
  description: 'Evaluates a safe mathematical expression and returns the numeric result.',
  inputSchema: {
    type: 'object',
    properties: {
      expression: {
        type: 'string',
        description: 'A mathematical expression to evaluate, e.g. "2 + 2 * 10"',
      },
    },
    required: ['expression'],
  },
  async execute(input) {
    const { expression } = input as { expression: string };

    // Allow only safe math characters
    if (!/^[\d\s+\-*/().%^]+$/.test(expression)) {
      return { error: 'Invalid expression: only numbers and operators (+, -, *, /, %, ^, .) are allowed.' };
    }

    try {
      // eslint-disable-next-line no-new-func
      const result = Function(`"use strict"; return (${expression})`)() as number;
      return { expression, result };
    } catch {
      return { error: `Could not evaluate expression: "${expression}"` };
    }
  },
};

export default calculate;

