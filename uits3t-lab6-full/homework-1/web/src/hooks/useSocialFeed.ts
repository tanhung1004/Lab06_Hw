import { useCallback, useEffect, useOptimistic, useRef, useState, useTransition } from 'react';
import Pusher from 'pusher-js';
import { PostSchema, type Post } from '../types/post';
import { loadPosts, publishPost } from '../lib/postApi';
import { offlinePostQueue, processOfflineQueue, type QueuedPostRequest } from '../lib/offlineQueue';

const demoPosts: Post[] = [
  { _id: 'demo-01', username: 'Community Journal', handle: '@community', initials: 'CJ', tone: 'peach', createdAt: '2026-12-27T08:30:00.000Z', caption: 'Illustrative post: keep a source and context with every community update.', category: 'SAMPLE', likes: 0, comments: 0 },
  { _id: 'demo-02', username: 'Evidence Notes', handle: '@notes', initials: 'EN', tone: 'sage', createdAt: '2026-12-26T14:15:00.000Z', caption: 'Sample content only. No verified evidence is being presented in this starter feed.', category: 'SAMPLE', likes: 0, comments: 0 }
];

const pendingPost = (entry: QueuedPostRequest, retryExhausted = false): Post => ({
  _id: `pending-${entry.clientRequestId}`,
  clientRequestId: entry.clientRequestId,
  username: 'You', handle: '@you', initials: 'Y', tone: 'mint', createdAt: entry.queuedAt,
  caption: entry.caption, category: retryExhausted ? 'SYNC PAUSED' : 'PENDING SYNC',
  likes: 0, comments: 0, syncState: retryExhausted ? 'retry-exhausted' : 'pending'
});

export function mergeServerPost(current: readonly Post[], incoming: Post): Post[] {
  const next = current.filter(post => post._id !== incoming._id && !(incoming.clientRequestId && post.clientRequestId === incoming.clientRequestId));
  return [incoming, ...next];
}

function addOptimisticPost(current: readonly Post[], incoming: Post): Post[] {
  return [incoming, ...current.filter(post => post._id !== incoming._id && !(incoming.clientRequestId && post.clientRequestId === incoming.clientRequestId))];
}

function isNetworkFailure(error: unknown): boolean {
  return !navigator.onLine || error instanceof TypeError || (error instanceof Error && /upload.*connection|connection.*upload/i.test(error.message));
}

export function useSocialFeed() {
  const [posts, setPosts] = useState(demoPosts);
  const [optimisticPosts, addOptimistic] = useOptimistic(posts, addOptimisticPost);
  const [isTransitionPending, startTransition] = useTransition();
  const [feedNotice, setFeedNotice] = useState('Sample feed · API not connected');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const flushing = useRef(false);
  const progressFrame = useRef<number | null>(null);

  const reportUploadProgress = useCallback((value: number) => {
    if (progressFrame.current !== null) cancelAnimationFrame(progressFrame.current);
    progressFrame.current = requestAnimationFrame(() => {
      progressFrame.current = null;
      startTransition(() => setUploadProgress(value));
    });
  }, [startTransition]);

  const clearUploadProgress = useCallback(() => {
    if (progressFrame.current !== null) cancelAnimationFrame(progressFrame.current);
    progressFrame.current = null;
    setUploadProgress(null);
  }, []);

  const flushOfflineQueue = useCallback(async () => {
    if (!navigator.onLine || flushing.current) return;
    flushing.current = true;
    try {
      await processOfflineQueue(offlinePostQueue,
        entry => publishPost(entry.caption, entry.file, entry.clientRequestId, reportUploadProgress),
        {
          isOnline: () => navigator.onLine,
          onSynced: (_entry, saved) => {
            setPosts(current => mergeServerPost(current, saved));
            setFeedNotice('Pending posts synced.');
          },
          onFailure: (entry, retryExhausted) => {
            setPosts(current => current.map(post => post.clientRequestId === entry.clientRequestId
              ? { ...post, syncState: retryExhausted ? 'retry-exhausted' : 'pending', category: retryExhausted ? 'SYNC PAUSED' : 'PENDING SYNC' }
              : post));
            setFeedNotice(retryExhausted ? 'A post reached the retry limit and is paused.' : 'A post is waiting for another sync attempt.');
          }
        });
    } finally {
      flushing.current = false;
      clearUploadProgress();
    }
  }, [clearUploadProgress, reportUploadProgress]);

  useEffect(() => {
    let active = true;
    void Promise.all([loadPosts(), offlinePostQueue.list().catch(() => [])]).then(([remote, queued]) => {
      if (!active) return;
      if (remote) setPosts(current => remote.reduce((merged, post) => mergeServerPost(merged, post), current));
      if (queued.length) {
        setPosts(current => queued.reduce((merged, entry) => addOptimisticPost(merged, pendingPost(entry, entry.attempts >= 5)), current));
        setFeedNotice(`${queued.length} post${queued.length === 1 ? '' : 's'} pending sync`);
        if (navigator.onLine) void flushOfflineQueue();
      }
    }).catch(() => {
      if (active) setFeedNotice('Feed service unavailable · showing sample content');
    });

    const key = import.meta.env.VITE_HW1_PUSHER_KEY;
    const cluster = import.meta.env.VITE_HW1_PUSHER_CLUSTER;
    let pusher: Pusher | undefined;
    let onCreated: ((payload: unknown) => void) | undefined;
    if (key && cluster) {
      pusher = new Pusher(key, { cluster });
      const channel = pusher.subscribe('evidence-feed');
      onCreated = (payload: unknown) => {
        const parsed = PostSchema.safeParse(normalizePusherPost(payload));
        if (parsed.success) setPosts(current => mergeServerPost(current, parsed.data));
      };
      channel.bind('post-created', onCreated);
    }
    const onOnline = () => { void flushOfflineQueue(); };
    window.addEventListener('online', onOnline);
    return () => {
      active = false;
      if (progressFrame.current !== null) cancelAnimationFrame(progressFrame.current);
      window.removeEventListener('online', onOnline);
      if (pusher && onCreated) {
        pusher.channel('evidence-feed')?.unbind('post-created', onCreated);
        pusher.unsubscribe('evidence-feed');
        pusher.disconnect();
      }
    };
  }, [flushOfflineQueue]);

  const addPost = useCallback(async (caption: string, file: File | undefined) => {
    const clientRequestId = crypto.randomUUID();
    const queuedAt = new Date().toISOString();
    const optimistic: Post = {
      _id: `optimistic-${clientRequestId}`, clientRequestId, username: 'You', handle: '@you', initials: 'Y', tone: 'mint',
      createdAt: queuedAt, caption, category: 'POSTING', likes: 0, comments: 0, syncState: 'pending'
    };
    await new Promise<void>((resolve, reject) => {
      startTransition(async () => {
        addOptimistic(optimistic);
        setUploadProgress(file ? 0 : null);
        try {
          const saved = await publishPost(caption, file, clientRequestId, reportUploadProgress);
          if (saved) {
            setPosts(current => mergeServerPost(current, saved));
            setFeedNotice('Post saved. New posts sync through Pusher.');
          } else {
            setPosts(current => addOptimisticPost(current, { ...optimistic, category: 'LOCAL DRAFT', syncState: 'draft' }));
            setFeedNotice('Saved as a local draft · connect the API and Firebase to publish.');
          }
          resolve();
        } catch (error) {
          if (isNetworkFailure(error)) {
            const entry: QueuedPostRequest = { clientRequestId, caption, queuedAt, attempts: 0, ...(file ? { file } : {}) };
            await offlinePostQueue.enqueue(entry);
            setPosts(current => addOptimisticPost(current, pendingPost(entry)));
            setFeedNotice('Post saved locally · pending sync when the connection returns.');
            resolve();
          } else {
            reject(error);
          }
        } finally {
          clearUploadProgress();
        }
      });
    });
  }, [addOptimistic, clearUploadProgress, reportUploadProgress, startTransition]);

  return { posts: optimisticPosts, addPost, feedNotice, uploadProgress, isTransitionPending };
}

function normalizePusherPost(value: unknown): unknown {
  if (!value || typeof value !== 'object') return value;
  const post = value as Record<string, unknown>;
  const username = typeof post.username === 'string' ? post.username : 'Community member';
  return {
    _id: String(post._id ?? ''),
    ...(typeof post.clientRequestId === 'string' ? { clientRequestId: post.clientRequestId } : {}),
    username, handle: '@community', initials: username.slice(0, 2).toUpperCase(), tone: 'sage',
    createdAt: post.createdAt instanceof Date ? post.createdAt.toISOString() : String(post.createdAt ?? new Date().toISOString()),
    caption: post.caption, category: 'COMMUNITY', likes: post.likes ?? 0, comments: post.comments ?? 0, mediaUrl: post.mediaUrl
  };
}
