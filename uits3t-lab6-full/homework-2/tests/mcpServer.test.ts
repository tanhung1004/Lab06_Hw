import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { describe, expect, it } from 'vitest';

describe('Homework 2 MCP stdio server', () => {
  it('advertises the three tools and returns structured output without writing a patch', async () => {
    const client = new Client({ name: 'lab6-test-client', version: '1.0.0' });
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: ['--import', 'tsx', 'homework-2/src/server.ts'],
      cwd: process.cwd()
    });
    try {
      await client.connect(transport);
      const tools = await client.listTools();
      expect(tools.tools.map(tool => tool.name).sort()).toEqual([
        'audit_wcag_route', 'propose_a11y_patch', 'scan_env_secrets'
      ]);
      expect(tools.tools.find(tool => tool.name === 'scan_env_secrets')?.annotations?.readOnlyHint).toBe(true);
      expect(tools.tools.find(tool => tool.name === 'audit_wcag_route')?.annotations?.readOnlyHint).toBe(true);
      expect(tools.tools.find(tool => tool.name === 'propose_a11y_patch')?.annotations?.readOnlyHint).toBe(false);
      const scan = await client.callTool({ name: 'scan_env_secrets', arguments: {} });
      expect(scan.isError).not.toBe(true);
      expect(scan.structuredContent).toMatchObject({ ignoresEnv: true });
    } finally {
      await client.close();
    }
  }, 20000);
});
