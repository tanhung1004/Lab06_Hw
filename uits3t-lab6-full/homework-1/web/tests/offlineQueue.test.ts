import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { createOfflinePostQueue, processOfflineQueue } from '../src/lib/offlineQueue';
import { mergeServerPost } from '../src/hooks/useSocialFeed';
import type { Post } from '../src/types/post';

describe('offline post queue', () => {
  it('stores, lists, retries, and removes a queued request in IndexedDB', async () => {
    const queue = createOfflinePostQueue(new IDBFactory(), `queue-test-${crypto.randomUUID()}`);
    const entry = { clientRequestId: crypto.randomUUID(), caption: 'Offline draft', queuedAt: new Date().toISOString(), attempts: 0 };
    await queue.enqueue(entry);
    expect(await queue.list()).toEqual([entry]);
    const failed = await queue.recordFailure(entry);
    expect(failed).toMatchObject({ attempts: 1, retryExhausted: false });
    await queue.remove(entry.clientRequestId);
    expect(await queue.list()).toEqual([]);
  });

  it('pauses automatic retries after five consecutive failures', async () => {
    const queue = createOfflinePostQueue(new IDBFactory(), `retry-test-${crypto.randomUUID()}`);
    let entry = { clientRequestId: crypto.randomUUID(), caption: 'Retry me', queuedAt: new Date().toISOString(), attempts: 0 };
    await queue.enqueue(entry);
    let retryExhausted = false;
    for (let count = 0; count < 5; count += 1) {
      const result = await queue.recordFailure(entry);
      entry = { ...entry, attempts: result.attempts };
      retryExhausted = result.retryExhausted;
    }
    expect(entry.attempts).toBe(5);
    expect(retryExhausted).toBe(true);
  });

  it('does not publish while offline, then syncs and removes the request when online', async () => {
    const queue = createOfflinePostQueue(new IDBFactory(), `online-test-${crypto.randomUUID()}`);
    const entry = { clientRequestId: crypto.randomUUID(), caption: 'Sync me', queuedAt: new Date().toISOString(), attempts: 0 };
    await queue.enqueue(entry);
    let online = false;
    let publishCalls = 0;
    let synced = false;
    const handlers = {
      isOnline: () => online,
      onSynced: () => { synced = true; },
      onFailure: () => undefined
    };
    await processOfflineQueue(queue, async () => { publishCalls += 1; return { id: 'saved' }; }, handlers);
    expect(publishCalls).toBe(0);
    online = true;
    await processOfflineQueue(queue, async () => { publishCalls += 1; return { id: 'saved' }; }, handlers);
    expect(publishCalls).toBe(1);
    expect(synced).toBe(true);
    expect(await queue.list()).toEqual([]);
  });

  it('records failed sync attempts and stops retrying after the limit', async () => {
    const queue = createOfflinePostQueue(new IDBFactory(), `failure-test-${crypto.randomUUID()}`);
    const entry = { clientRequestId: crypto.randomUUID(), caption: 'Retry sync', queuedAt: new Date().toISOString(), attempts: 0 };
    await queue.enqueue(entry);
    const failures: boolean[] = [];
    for (let attempt = 0; attempt < 6; attempt += 1) {
      await processOfflineQueue(queue, async () => { throw new Error('network unavailable'); }, {
        isOnline: () => true,
        onSynced: () => undefined,
        onFailure: (_failedEntry, exhausted) => failures.push(exhausted)
      });
    }
    expect(failures).toEqual([false, false, false, false, true]);
    expect((await queue.list())[0]?.attempts).toBe(5);
  });

  it('replaces the optimistic row when its Pusher event arrives before the POST response', () => {
    const requestId = crypto.randomUUID();
    const local: Post = { _id: `optimistic-${requestId}`, clientRequestId: requestId, username: 'You', handle: '@you', initials: 'Y', tone: 'mint', createdAt: new Date().toISOString(), caption: 'Test', category: 'POSTING', likes: 0, comments: 0 };
    const server: Post = { ...local, _id: 'mongo-post-id', category: 'COMMUNITY' };
    const merged = mergeServerPost([local], server);
    expect(merged).toHaveLength(1);
    expect(merged[0]?._id).toBe('mongo-post-id');
  });
});
