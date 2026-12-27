import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { ToolLoopAgent, isStepCount, tool } from 'ai';
import { z } from 'zod';
import { scanEnvSecrets } from './tools/scanEnvSecrets.js';
import { auditWcagRoute } from './tools/auditWcagRoute.js';
import { proposeA11yPatch } from './tools/proposeA11yPatch.js';

dotenv.config({ path: resolve(process.cwd(), '../.env') });
const google = createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });
export const qaAgentStepLimit = 15;
export const qaAgentToolApproval = { propose_a11y_patch: 'user-approval' } as const;

export const qaAgent = new ToolLoopAgent({
  model: google('gemini-2.5-flash'),
  instructions: 'Inspect the requested web project using read-only tools. Summarize evidence. Never claim a patch was applied. Request explicit approval for propose_a11y_patch and do not retry if denied.',
  tools: {
    scan_env_secrets: tool({ inputSchema: z.object({ root: z.string().optional() }), execute: ({ root }) => scanEnvSecrets(root) }),
    audit_wcag_route: tool({ inputSchema: z.object({ url: z.string().url(), timeoutMs: z.number().int().min(1000).max(30000).default(10000) }), execute: auditWcagRoute }),
    propose_a11y_patch: tool({ inputSchema: z.object({ path: z.string().min(1), oldText: z.string().min(1), newText: z.string().min(1) }), execute: proposeA11yPatch })
  },
  stopWhen: isStepCount(qaAgentStepLimit),
  toolApproval: qaAgentToolApproval,
  experimental_toolApprovalSecret: process.env.TOOL_APPROVAL_SECRET
});
