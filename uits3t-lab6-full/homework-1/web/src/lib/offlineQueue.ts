export interface QueuedPostRequest {
  clientRequestId: string;
  caption: string;
  queuedAt: string;
  attempts: number;
  file?: File;
}

const DATABASE_NAME = 'evidence-feed-offline';
const STORE_NAME = 'post-requests';
const MAX_RETRIES = 5;

export function createOfflinePostQueue(factory?: IDBFactory, databaseName = DATABASE_NAME) {
  let databasePromise: Promise<IDBDatabase> | undefined;
  const getDatabase = (): Promise<IDBDatabase> => {
    databasePromise ??= new Promise((resolve, reject) => {
      const idbFactory = factory ?? globalThis.indexedDB;
      if (!idbFactory) { reject(new Error('Offline storage is unavailable in this browser.')); return; }
      const request = idbFactory.open(databaseName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME, { keyPath: 'clientRequestId' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Could not open offline storage.'));
      request.onblocked = () => reject(new Error('Offline storage upgrade is blocked by another tab.'));
    });
    return databasePromise;
  };
  const runTransaction = async <T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
    const database = await getDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, mode);
      const request = action(transaction.objectStore(STORE_NAME));
      let result: T;
      request.onsuccess = () => { result = request.result; };
      request.onerror = () => reject(request.error ?? new Error('Offline storage operation failed.'));
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(transaction.error ?? new Error('Offline storage transaction aborted.'));
      transaction.onerror = () => reject(transaction.error ?? new Error('Offline storage transaction failed.'));
    });
  };
  const enqueue = (entry: QueuedPostRequest) => runTransaction('readwrite', store => store.put(entry));
  return {
    enqueue,
    list: () => runTransaction('readonly', store => store.getAll() as IDBRequest<QueuedPostRequest[]>),
    remove: (clientRequestId: string) => runTransaction('readwrite', store => store.delete(clientRequestId)),
    async recordFailure(entry: QueuedPostRequest) {
      const updated = { ...entry, attempts: entry.attempts + 1 };
      await enqueue(updated);
      return { ...updated, retryExhausted: updated.attempts >= MAX_RETRIES };
    }
  };
}

export const offlinePostQueue = createOfflinePostQueue();
export const MAX_OFFLINE_RETRIES = MAX_RETRIES;

export async function processOfflineQueue<T>(
  queue: ReturnType<typeof createOfflinePostQueue>,
  publish: (entry: QueuedPostRequest) => Promise<T | null>,
  handlers: {
    isOnline: () => boolean;
    onSynced: (entry: QueuedPostRequest, result: T) => void | Promise<void>;
    onFailure: (entry: QueuedPostRequest, retryExhausted: boolean) => void;
  }
) {
  if (!handlers.isOnline()) return;
  for (const entry of await queue.list()) {
    if (entry.attempts >= MAX_RETRIES) continue;
    try {
      const result = await publish(entry);
      if (!result) break;
      await handlers.onSynced(entry, result);
      await queue.remove(entry.clientRequestId);
    } catch {
      const failed = await queue.recordFailure(entry);
      handlers.onFailure(entry, failed.retryExhausted);
      if (!handlers.isOnline()) break;
    }
  }
}
