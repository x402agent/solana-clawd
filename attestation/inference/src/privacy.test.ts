import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { sanitizeText, sanitizeInferenceRequest } from './privacy';
test('redacts supported synthetic identifiers and credentials', () => {
  const input = 'Email example@example.invalid; token=synthetic-test-credential; ID 123-45-6789';
  assert.equal(sanitizeText(input), 'Email [EMAIL]; [CREDENTIAL]; ID [NATIONAL_ID]');
});
test('minimizes prompt and system fields without changing original', () => {
  const input = { prompt: 'example@example.invalid', systemPrompt: 'password=example', metadata: { private: 'example' } };
  const result = sanitizeInferenceRequest(input);
  assert.equal(result.prompt, '[EMAIL]');
  assert.equal(result.systemPrompt, '[CREDENTIAL]');
  assert.equal(result.metadata, undefined);
  assert.equal(input.prompt, 'example@example.invalid');
});
test('preserves ordinary instructions', () => assert.equal(sanitizeText('Explain proof verification.'), 'Explain proof verification.'));
