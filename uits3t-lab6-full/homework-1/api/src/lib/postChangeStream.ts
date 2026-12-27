import { pusher } from './pusher.js';
import { createChangeStreamBridge, type ChangeStreamLike } from './changeStream.js';

export function startPostChangeStream(
  open: (resumeAfter?: unknown) => ChangeStreamLike,
  checkpoint?: { load: () => Promise<unknown>; save: (token: unknown) => Promise<void> }
) {
  const bridge = createChangeStreamBridge({
    open,
    loadResumeToken: checkpoint?.load,
    saveResumeToken: checkpoint?.save,
    publish: async event => {
      if (!pusher || !event.fullDocument) return;
      const name = event.operationType === 'insert' ? 'post-created' : 'post-updated';
      await pusher.trigger('evidence-feed', name, event.fullDocument);
    },
    reportError: error => console.error('Post change stream error:', error instanceof Error ? error.message : 'Unknown error')
  });
  void bridge.start();
  return () => bridge.stop();
}
