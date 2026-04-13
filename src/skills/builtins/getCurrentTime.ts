import { Skill } from '../../types';

const getCurrentTime: Skill = {
  name: 'getCurrentTime',
  description: 'Returns the current date and time in a given timezone.',
  inputSchema: {
    type: 'object',
    properties: {
      timezone: {
        type: 'string',
        description: 'IANA timezone string, e.g. "America/New_York" or "Europe/London". Defaults to UTC.',
      },
    },
    required: [],
  },
  async execute(input) {
    const { timezone = 'UTC' } = input as { timezone?: string };

    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        dateStyle: 'full',
        timeStyle: 'long',
      }).format(now);

      return { timezone, datetime: formatted, iso: now.toISOString() };
    } catch {
      return { error: `Unknown timezone: "${timezone}"` };
    }
  },
};

export default getCurrentTime;

