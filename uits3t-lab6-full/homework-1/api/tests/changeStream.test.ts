import { EventEmitter } from 'node:events';
import { describe, expect, it } from 'vitest';
import { createChangeStreamBridge, type ChangeStreamLike } from '../src/lib/changeStream.js';

class FakeStream extends EventEmitter {
  async close() { this.emit('close'); }
}

describe('Mongo change stream bridge', () => {
  it('publishes full-document changes, tracks the resume token, and shuts down cleanly', async () => {
    let stream: FakeStream | undefined;
    const events: unknown[] = [];
    const savedTokens: unknown[] = [];
    let openedAfter: unknown;
    const bridge = createChangeStreamBridge({
      open: resumeAfter => { openedAfter = resumeAfter; stream = new FakeStream(); return stream as unknown as ChangeStreamLike; },
      loadResumeToken: async () => ({ token: 0 }),
      saveResumeToken: async token => { savedTokens.push(token); },
      publish: async event => { events.push(event.fullDocument); }
    });
    void bridge.start();
    await Promise.resolve();
    stream?.emit('change', { _id: { token: 1 }, operationType: 'insert', fullDocument: { _id: 'post-1' } });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(events).toEqual([{ _id: 'post-1' }]);
    expect(openedAfter).toEqual({ token: 0 });
    expect(savedTokens).toEqual([{ token: 1 }]);
    expect(bridge.getResumeToken()).toEqual({ token: 1 });
    await bridge.stop();
  });

  it('does not advance the resume token when publish fails', async () => {
    let stream: FakeStream | undefined;
    const bridge = createChangeStreamBridge({
      open: () => { stream = new FakeStream(); return stream as unknown as ChangeStreamLike; },
      publish: async () => { throw new Error('Pusher unavailable'); },
      wait: milliseconds => new Promise(resolve => setTimeout(resolve, Math.min(milliseconds, 1)))
    });
    void bridge.start();
    await Promise.resolve();
    stream?.emit('change', { _id: 'unpublished-token', operationType: 'insert', fullDocument: {} });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(bridge.getResumeToken()).toBeUndefined();
    await bridge.stop();
  });

  it('reopens after a stream error from the saved token and suppresses replayed events', async () => {
    const streams: FakeStream[] = [];
    const resumeArguments: unknown[] = [];
    const published: string[] = [];
    const bridge = createChangeStreamBridge({
      open: resumeAfter => {
        resumeArguments.push(resumeAfter);
        const stream = new FakeStream();
        streams.push(stream);
        return stream as unknown as ChangeStreamLike;
      },
      loadResumeToken: async () => 'checkpoint-0',
      saveResumeToken: async () => undefined,
      publish: async event => { published.push(String(event._id)); },
      wait: milliseconds => new Promise(resolve => setTimeout(resolve, Math.min(milliseconds, 1)))
    });
    void bridge.start();
    await new Promise(resolve => setTimeout(resolve, 0));
    streams[0]?.emit('change', { _id: 'checkpoint-1', operationType: 'insert', fullDocument: {} });
    await new Promise(resolve => setTimeout(resolve, 0));
    streams[0]?.emit('error', new Error('connection reset'));
    await new Promise(resolve => setTimeout(resolve, 5));
    expect(resumeArguments).toEqual(['checkpoint-0', 'checkpoint-1']);
    streams[1]?.emit('change', { _id: 'checkpoint-1', operationType: 'insert', fullDocument: {} });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(published).toEqual(['checkpoint-1']);
    await bridge.stop();
  });
});
