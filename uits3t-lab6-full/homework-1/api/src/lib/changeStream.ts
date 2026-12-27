export interface ChangeEvent {
  _id: unknown;
  operationType: string;
  fullDocument?: unknown;
}

export interface ChangeStreamLike {
  on(event: 'change', listener: (event: ChangeEvent) => void): this;
  on(event: 'error', listener: (error: unknown) => void): this;
  on(event: 'close', listener: () => void): this;
  close(): Promise<unknown>;
}

export interface ChangeStreamBridgeOptions {
  open: (resumeAfter?: unknown) => ChangeStreamLike;
  publish: (event: ChangeEvent) => Promise<void>;
  loadResumeToken?: () => Promise<unknown>;
  saveResumeToken?: (token: unknown) => Promise<void>;
  reportError?: (error: unknown) => void;
  wait?: (milliseconds: number) => Promise<void>;
  maxRememberedEvents?: number;
}

export function createChangeStreamBridge(options: ChangeStreamBridgeOptions) {
  let stopped = false;
  let stream: ChangeStreamLike | undefined;
  let finishCurrent: (() => void) | undefined;
  let resumeToken: unknown;
  let reconnecting: Promise<void> | undefined;
  const published = new Set<string>();
  const delay = options.wait ?? (milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds)));
  const remember = (key: string) => {
    published.add(key);
    if (published.size > (options.maxRememberedEvents ?? 1000)) {
      const oldest = published.values().next().value;
      if (oldest) published.delete(oldest);
    }
  };

  const run = async () => {
    let backoff = 250;
    if (options.loadResumeToken) {
      try { resumeToken = await options.loadResumeToken(); }
      catch (error) { options.reportError?.(error); }
    }
    while (!stopped) {
      try {
        const current = options.open(resumeToken);
        stream = current;
        await new Promise<void>(resolve => {
          let ended = false;
          let processing = Promise.resolve();
          const finish = () => { if (!ended) { ended = true; resolve(); } };
          finishCurrent = finish;
          current.on('change', event => {
            const key = JSON.stringify(event._id);
            processing = processing.then(async () => {
              if (published.has(key)) return;
              await options.publish(event);
              await options.saveResumeToken?.(event._id);
              resumeToken = event._id;
              remember(key);
            }).catch(error => {
              options.reportError?.(error);
              void current.close().catch(() => undefined).finally(finish);
            });
          });
          current.on('error', error => {
            options.reportError?.(error);
            finish();
          });
          current.on('close', finish);
        });
        if (stream === current) stream = undefined;
        finishCurrent = undefined;
        await current.close().catch(error => options.reportError?.(error));
        if (!stopped) {
          await delay(backoff);
          backoff = Math.min(backoff * 2, 10_000);
        }
      } catch (error) {
        options.reportError?.(error);
        if (!stopped) await delay(backoff);
        backoff = Math.min(backoff * 2, 10_000);
      }
    }
  };

  return {
    start() {
      reconnecting ??= run();
      return reconnecting;
    },
    async stop() {
      stopped = true;
      await stream?.close().catch(error => options.reportError?.(error));
      finishCurrent?.();
      await reconnecting;
    },
    getResumeToken: () => resumeToken
  };
}
