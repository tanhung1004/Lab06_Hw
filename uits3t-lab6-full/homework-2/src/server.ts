import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { scanEnvSecrets, scanEnvSecretsInput } from './tools/scanEnvSecrets.js';
import { auditWcagRoute, auditWcagRouteInput } from './tools/auditWcagRoute.js';
import { proposeA11yPatch, proposeA11yPatchInput } from './tools/proposeA11yPatch.js';

const server = new McpServer({ name: 'lab6-web-dev-qa', version: '1.0.0' });
server.registerTool('scan_env_secrets', { description: 'Read-only scan for likely exposed credentials and .env ignore coverage. Secret values are never returned.', inputSchema: scanEnvSecretsInput.shape, annotations: { readOnlyHint: true } }, async input => {
  const result = await scanEnvSecrets(input.root);
  return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }], structuredContent: result };
});
server.registerTool('audit_wcag_route', { description: 'Capture a route accessibility tree with headless Chromium and report basic unlabeled-button findings.', inputSchema: auditWcagRouteInput.shape, annotations: { readOnlyHint: true } }, async input => {
  const result = await auditWcagRoute(input);
  return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }], structuredContent: result };
});
server.registerTool('propose_a11y_patch', { description: 'Return a unified diff for review. This tool never writes files; a human approval is required by the agent policy.', inputSchema: proposeA11yPatchInput.shape, annotations: { readOnlyHint: false, destructiveHint: true } }, async input => {
  const result = await proposeA11yPatch(input);
  return { content: [{ type: 'text', text: result.diff }], structuredContent: result };
});

const transport = new StdioServerTransport();
await server.connect(transport);
