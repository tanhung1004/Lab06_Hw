import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { ToolLoopAgent, tool } from 'ai';
import { MockLanguageModelV3 } from 'ai/test';
import { z } from 'zod';
import { scanEnvSecrets } from '../src/tools/scanEnvSecrets.js';
import { proposeA11yPatch } from '../src/tools/proposeA11yPatch.js';
import { auditWcagRoute } from '../src/tools/auditWcagRoute.js';
import { qaAgentStepLimit, qaAgentToolApproval } from '../src/qaAgent.js';

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map(directory => rm(directory, { recursive: true, force: true })));
});

describe('Homework 2 tools', () => {
  it('detects likely credentials without returning their values and checks .env ignores', async () => {
    const root = await mkdtemp(join(tmpdir(), 'lab6-secrets-'));
    temporaryDirectories.push(root);
    await writeFile(join(root, '.gitignore'), '.env\n.env.*\n');
    const fixtureSecret = ['sk_example_value_', '12345678901234567890'].join('');
    await writeFile(join(root, '.env'), `API_KEY=${fixtureSecret}\n`);
    const result = await scanEnvSecrets(root);
    expect(result.ignoresEnv).toBe(true);
    expect(result.findings).toHaveLength(1);
    expect(JSON.stringify(result)).not.toContain(fixtureSecret);
  });

  it('does not report environment variable references as hard-coded secrets', async () => {
    const root = await mkdtemp(join(tmpdir(), 'lab6-env-references-'));
    temporaryDirectories.push(root);
    await writeFile(join(root, 'runtime.ts'), "const apiKey = process.env.GEMINI_API_KEY;\nconst secret = env.CLOUDINARY_API_SECRET;\n");
    const result = await scanEnvSecrets(root);
    expect(result.findings).toHaveLength(0);
  });

  it('returns a patch proposal without changing the target file', async () => {
    const original = await readFile(new URL('../../.env.example', import.meta.url), 'utf8');
    const result = await proposeA11yPatch({
      path: '.env.example',
      oldText: 'VITE_HW1_API_URL',
      newText: 'VITE_HW1_API_BASE_URL'
    });
    const after = await readFile(new URL('../../.env.example', import.meta.url), 'utf8');
    expect(result.applied).toBe(false);
    expect(result.approvalRequired).toBe(true);
    expect(result.diff).toContain('VITE_HW1_API_BASE_URL');
    expect(after).toBe(original);
  });

  it('rejects a patch path that escapes the repository', async () => {
    await expect(proposeA11yPatch({ path: '../outside.txt', oldText: 'a', newText: 'b' })).rejects.toThrow('inside the repository');
  });

  it('requires explicit approval for patch proposals and bounds the agent at 15 steps', () => {
    expect(qaAgentToolApproval.propose_a11y_patch).toBe('user-approval');
    expect(qaAgentStepLimit).toBe(15);
  });

  it('pauses a proposed patch tool call until approval and does not execute it', async () => {
    let executed = false;
    const model = new MockLanguageModelV3({ doGenerate: {
      content: [{
        type: 'tool-call', toolCallId: 'patch-call-1', toolName: 'propose_a11y_patch',
        input: JSON.stringify({ path: 'file.ts', oldText: 'old', newText: 'new' })
      }],
      finishReason: { unified: 'tool-calls', raw: 'tool_calls' },
      usage: {
        inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
        outputTokens: { total: 1, text: 1, reasoning: 0 }
      },
      warnings: []
    } });
    const agent = new ToolLoopAgent({
      model,
      tools: { propose_a11y_patch: tool({ inputSchema: z.object({ path: z.string(), oldText: z.string(), newText: z.string() }), execute: () => { executed = true; return 'done'; } }) },
      toolApproval: { propose_a11y_patch: 'user-approval' }
    });
    const result = await agent.generate({ prompt: 'Propose an accessibility patch.' });
    expect(executed).toBe(false);
    expect(result.steps.flatMap(step => step.content).some(part => part.type === 'tool-approval-request')).toBe(true);
  });

  it('captures an accessibility tree and detects a WCAG button-name violation', async () => {
    const server = createServer((_request, response) => {
      response.writeHead(200, { 'content-type': 'text/html' });
      response.end('<!doctype html><html lang="en"><title>Audit target</title><body><button></button></body></html>');
    });
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Failed to start test server.');
    try {
      const result = await auditWcagRoute({ url: `http://127.0.0.1:${address.port}`, timeoutMs: 5000 });
      expect(result.title).toBe('Audit target');
      expect(result.snapshot).toContain('button');
      expect(result.violations.some(violation => violation.id === 'button-name')).toBe(true);
    } finally {
      await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    }
  }, 15000);
});
