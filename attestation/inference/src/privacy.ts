import type { InferenceRequest } from './types';

/** Local, best-effort minimization; not a comprehensive PII detector. */
export function sanitizeText(text: string): string {
  if (typeof text !== 'string') throw new Error('Invalid inference text');
  return text
    .replace(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?-----END [^-]*PRIVATE KEY-----/g, '[PRIVATE_KEY]')
    .replace(/\b(?:Bearer\s+[A-Za-z0-9._~+\/=-]{12,}|(?:sk|pk|rk|api)[-_][A-Za-z0-9_-]{16,})\b/gi, '[CREDENTIAL]')
    .replace(/\b(?:api[_ -]?key|secret|password|private[_ -]?key|token)\s*[:=]\s*(?:"[^"]*"|'[^']*'|[^\s,;]+)/gi, '[CREDENTIAL]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[EMAIL]')
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[NATIONAL_ID]')
    .replace(/\b0x[a-fA-F0-9]{40,64}\b/g, '[CHAIN_IDENTIFIER]')
    .replace(/\b[1-9A-HJ-NP-Za-km-z]{32,88}\b/g, '[CHAIN_IDENTIFIER]');
}

export function sanitizeInferenceRequest(req: InferenceRequest): InferenceRequest {
  return {
    ...req,
    prompt: sanitizeText(req.prompt),
    ...(req.systemPrompt === undefined ? {} : { systemPrompt: sanitizeText(req.systemPrompt) }),
    metadata: undefined,
  };
}
