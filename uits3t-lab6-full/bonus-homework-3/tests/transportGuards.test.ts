import { describe, expect, it } from 'vitest';
import { validateTransportHeaders } from '../src/transportGuards.js';

describe('Streamable HTTP MCP request guards', () => {
  const origins = new Set(['https://preview.example.test']);

  it('rejects absent and unapproved origins with HTTP 403', () => {
    expect(validateTransportHeaders(undefined, '2025-11-25', origins).status).toBe(403);
    expect(validateTransportHeaders('https://evil.example', '2025-11-25', origins).status).toBe(403);
  });

  it('rejects unsupported protocol versions and accepts supported versions', () => {
    expect(validateTransportHeaders('https://preview.example.test', '1.0', origins).status).toBe(400);
    expect(validateTransportHeaders('https://preview.example.test', '2025-11-25', origins)).toEqual({ ok: true });
  });
});
