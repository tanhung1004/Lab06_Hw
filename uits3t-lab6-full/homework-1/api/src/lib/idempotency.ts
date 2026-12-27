export interface IdempotentStore<T> {
  findByRequestId: (clientRequestId: string) => Promise<T | null>;
  insert: () => Promise<T>;
}

export async function persistIdempotently<T>(clientRequestId: string, store: IdempotentStore<T>) {
  const existing = await store.findByRequestId(clientRequestId);
  if (existing) return { record: existing, duplicate: true };
  try {
    return { record: await store.insert(), duplicate: false };
  } catch (error) {
    if (!error || typeof error !== 'object' || !('code' in error) || error.code !== 11000) throw error;
    const raced = await store.findByRequestId(clientRequestId);
    if (!raced) throw error;
    return { record: raced, duplicate: true };
  }
}
