import Anthropic from '@anthropic-ai/sdk';

export const CLAUDE_PRIMARY_MODEL = 'claude-opus-4-7';
export const CLAUDE_FALLBACK_MODEL = 'claude-sonnet-4-6';

export function getClaudeClient(): Anthropic | null {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

export const isClaudeConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY);
