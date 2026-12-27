import { readFile } from 'node:fs/promises';
import { resolve, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

export const proposeA11yPatchInput = z.object({
  path: z.string().min(1),
  oldText: z.string().min(1),
  newText: z.string().min(1)
});

/** Returns a reviewable patch proposal; this function never writes project files. */
export async function proposeA11yPatch(input: z.infer<typeof proposeA11yPatchInput>) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
  const target = resolve(root, input.path);
  const relativePath = relative(root, target);
  if (relativePath.startsWith('..') || relativePath === '') throw new Error('Patch path must stay inside the repository.');
  const source = await readFile(target, 'utf8');
  const first = source.indexOf(input.oldText);
  if (first < 0 || source.indexOf(input.oldText, first + input.oldText.length) >= 0) {
    throw new Error('Expected text must occur exactly once in the target file.');
  }
  const updated = source.slice(0, first) + input.newText + source.slice(first + input.oldText.length);
  const before = source.split(/\r?\n/);
  const after = updated.split(/\r?\n/);
  return {
    path: relativePath,
    diff: `--- a/${relativePath}\n+++ b/${relativePath}\n@@ proposed replacement @@\n-${before.join('\n')}\n+${after.join('\n')}`,
    applied: false,
    approvalRequired: true
  };
}
