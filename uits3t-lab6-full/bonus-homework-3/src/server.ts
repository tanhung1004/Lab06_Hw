import './env.js';
import { createServer } from 'node:http';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import { auditPreviewRoute } from './webAudit.js';
import { reviewDiff } from './review.js';
import { isAllowedOrigin, validateTransportHeaders } from './transportGuards.js';

const port = Number(process.env.MCP_HTTP_PORT ?? 4040);
const allowedOrigins = new Set((process.env.MCP_ALLOWED_ORIGINS ?? 'http://localhost:5173').split(',').map(value => value.trim()).filter(Boolean));
const MAX_BODY_BYTES = 256_000;

async function readJsonBody(request: AsyncIterable<Uint8Array>) {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.byteLength;
    if (size > MAX_BODY_BYTES) throw new Error('Request body too large.');
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  return bytes.length ? JSON.parse(bytes.toString('utf8')) as unknown : undefined;
}

function createReviewServer() {
  const server = new McpServer({ name: 'lab6-streamable-pr-reviewer', version: '1.0.0' });
  server.registerTool('review_pull_request', {
    description: 'Review a bounded pull request diff without writing to the repository or merging.',
    inputSchema: { diff: z.string().min(1).max(100_000) },
    annotations: { readOnlyHint: true }
  }, async ({ diff }) => {
    const review = await reviewDiff(diff);
    return { content: [{ type: 'text', text: review }], structuredContent: { review } };
  });
  server.registerTool('audit_preview_route', {
    description: 'Run Playwright and axe WCAG checks on an allowlisted preview URL and collect browser vitals.',
    inputSchema: { url: z.string().url() },
    annotations: { readOnlyHint: true }
  }, async ({ url }) => {
    const result = await auditPreviewRoute(url, new Set((process.env.MCP_ALLOWED_AUDIT_HOSTS ?? '127.0.0.1,localhost').split(',').map(value => value.trim())));
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }], structuredContent: result };
  });
  return server;
}

const httpServer = createServer(async (request, response) => {
  if (request.url !== '/mcp') { response.writeHead(404).end(); return; }
  const origin = request.headers.origin;
  if (!isAllowedOrigin(origin, allowedOrigins)) { response.writeHead(403).end('Forbidden origin'); return; }
  response.setHeader('Access-Control-Allow-Origin', origin!);
  response.setHeader('Vary', 'Origin');
  if (request.method === 'OPTIONS') {
    response.writeHead(204, { 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Accept, Content-Type, MCP-Protocol-Version' }).end();
    return;
  }
  if (request.method !== 'POST') { response.writeHead(405, { Allow: 'POST, OPTIONS' }).end(); return; }
  const version = request.headers['mcp-protocol-version'];
  const guard = validateTransportHeaders(origin, typeof version === 'string' ? version : undefined, allowedOrigins);
  if (!guard.ok) { response.writeHead(guard.status).end(guard.message); return; }
  let body: unknown;
  try { body = await readJsonBody(request); }
  catch { response.writeHead(400).end('Invalid or oversized JSON body'); return; }

  const mcpServer = createReviewServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  try {
    await mcpServer.connect(transport);
    await transport.handleRequest(request, response, body);
  } catch {
    if (!response.headersSent) response.writeHead(400).end('Invalid MCP request');
  } finally {
    await transport.close().catch(() => undefined);
    await mcpServer.close().catch(() => undefined);
  }
});

httpServer.listen(port, '127.0.0.1', () => console.info(`Bonus A3 MCP endpoint listening on http://127.0.0.1:${port}/mcp`));
