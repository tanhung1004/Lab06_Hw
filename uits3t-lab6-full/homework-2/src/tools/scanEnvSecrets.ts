import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve, relative, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

export const scanEnvSecretsInput = z.object({
  root: z.string().optional()
});

const SECRET_PATTERNS = [
  { name: 'Private key block', pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { name: 'Cloud credential assignment', pattern: /(?:api[_-]?key|secret|token|password)\s*[:=]\s*(?:"[^"\r\n]{20,}"|'[^'\r\n]{20,}'|(?!process\.env|import\.meta\.env|env\.)[A-Za-z0-9_./+=-]{20,})/gi },
  { name: 'Firebase service account private key', pattern: /"private_key"\s*:\s*"-----BEGIN/g },
  { name: 'Common provider token', pattern: /\b(?:ghp_[A-Za-z0-9]{30,}|sk-[A-Za-z0-9_-]{20,})\b/g }
];
const IGNORED = new Set(['.git', 'node_modules', 'dist', 'coverage', 'playwright-report', 'test-results']);
const MAX_FILE_BYTES = 1_000_000;

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

export async function scanEnvSecrets(root = repositoryRoot) {
  const resolvedRoot = resolve(root);
  const findings: Array<{ path: string; line: number; kind: string }> = [];
  let fileCount = 0;

  async function visit(directory: string): Promise<void> {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (entry.isDirectory() && IGNORED.has(entry.name)) continue;
      const absolute = resolve(directory, entry.name);
      const path = relative(resolvedRoot, absolute);
      if (path.startsWith(`..${sep}`) || path === '..') continue;
      if (entry.isDirectory()) {
        await visit(absolute);
      } else if (entry.isFile() && !entry.name.endsWith('.lock')) {
        const info = await stat(absolute);
        if (info.size > MAX_FILE_BYTES) continue;
        fileCount += 1;
        const content = await readFile(absolute, 'utf8').catch(() => '');
        const lines = content.split(/\r?\n/);
        lines.forEach((line, index) => {
          if (entry.name === '.env.example' || line.trimStart().startsWith('#')) return;
          for (const candidate of SECRET_PATTERNS) {
            candidate.pattern.lastIndex = 0;
            if (candidate.pattern.test(line)) {
              findings.push({ path, line: index + 1, kind: candidate.name });
              break;
            }
          }
        });
      }
    }
  }

  await visit(resolvedRoot);
  const gitignore = await readFile(resolve(resolvedRoot, '.gitignore'), 'utf8').catch(() => '');
  const ignoresEnv = gitignore.split(/\r?\n/).some(line => line.trim() === '.env' || line.trim() === '.env.*');
  return { root: resolvedRoot, scannedFiles: fileCount, ignoresEnv, findings };
}
