import { useCallback, useEffect, useState } from 'react';
import Pusher from 'pusher-js';
import { PostSchema, type Post } from '../types/post';
import { loadPosts, publishPost } from '../lib/postApi';

const demoPosts: Post[] = [
  { _id: 'demo-01', username: 'Minh Anh', handle: '@minhanh', initials: 'MA', tone: 'peach', createdAt: '2026-12-27T08:30:00.000Z', caption: 'Một câu chuyện rõ ràng bắt đầu từ những thông tin được kiểm chứng. Cùng lưu lại nguồn, thời gian và bối cảnh trước khi chia sẻ.', category: 'GÓC NHÌN', likes: 248, comments: 32 },
  { _id: 'demo-02', username: 'The Open Journal', handle: '@openjournal', initials: 'OJ', tone: 'sage', createdAt: '2026-12-26T14:15:00.000Z', caption: 'Tổng hợp các bước ghi nhận tư liệu: lưu bản gốc, ghi chú nguồn và tách bạch sự kiện với nhận định cá nhân.', category: 'TÀI LIỆU', likes: 186, comments: 18 }
];

export function useSocialFeed() {
  const [posts, setPosts] = useState(demoPosts);
  const [feedNotice, setFeedNotice] = useState('Dữ liệu minh họa · API chưa kết nối');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    void loadPosts().then(remote => {
      if (!active || !remote) return;
      setPosts(remote);
      setFeedNotice('Đang xem bài đăng từ API');
    }).catch(() => {
      if (active) setFeedNotice('API chưa phản hồi · đang hiển thị dữ liệu minh họa');
    });

    const key = import.meta.env.VITE_HW1_PUSHER_KEY;
    const cluster = import.meta.env.VITE_HW1_PUSHER_CLUSTER;
    if (!key || !cluster) return () => { active = false; };

    const pusher = new Pusher(key, { cluster });
    const channel = pusher.subscribe('evidence-feed');
    const onCreated = (payload: unknown) => {
      const parsed = PostSchema.safeParse(normalizePusherPost(payload));
      if (!parsed.success) return;
      setPosts(current => current.some(post => post._id === parsed.data._id) ? current : [parsed.data, ...current]);
    };
    channel.bind('post-created', onCreated);
    return () => {
      active = false;
      channel.unbind('post-created', onCreated);
      pusher.unsubscribe('evidence-feed');
      pusher.disconnect();
    };
  }, []);

  const addPost = useCallback(async (caption: string, file: File | undefined) => {
    const optimistic: Post = {
      _id: crypto.randomUUID(), username: 'Bạn', handle: '@you', initials: 'B', tone: 'mint',
      createdAt: new Date().toISOString(), caption, category: 'ĐANG ĐĂNG', likes: 0, comments: 0
    };
    setPosts(current => [optimistic, ...current]);
    setUploadProgress(file ? 0 : null);
    try {
      const saved = await publishPost(caption, file, setUploadProgress);
      if (saved) {
        setPosts(current => {
          const withoutOptimistic = current.filter(post => post._id !== optimistic._id);
          return withoutOptimistic.some(post => post._id === saved._id) ? withoutOptimistic : [saved, ...withoutOptimistic];
        });
        setFeedNotice('Bài đăng đã lưu · Pusher sẽ đồng bộ các thay đổi mới');
        return;
      }
      setPosts(current => current.map(post => post._id === optimistic._id ? { ...post, category: 'BẢN NHÁP CỤC BỘ' } : post));
      setFeedNotice('Bản nháp cục bộ · cấu hình API/Firebase để đăng thật');
    } catch (error) {
      setPosts(current => current.filter(post => post._id !== optimistic._id));
      throw error;
    } finally {
      setUploadProgress(null);
    }
  }, []);

  return { posts, addPost, feedNotice, uploadProgress };
}

function normalizePusherPost(value: unknown): unknown {
  if (!value || typeof value !== 'object') return value;
  const post = value as Record<string, unknown>;
  const username = typeof post.username === 'string' ? post.username : 'Community member';
  return {
    _id: String(post._id ?? ''), username, handle: '@community', initials: username.slice(0, 2).toUpperCase(), tone: 'sage',
    createdAt: post.createdAt instanceof Date ? post.createdAt.toISOString() : String(post.createdAt ?? new Date().toISOString()),
    caption: post.caption, category: 'CỘNG ĐỒNG', likes: post.likes ?? 0, comments: post.comments ?? 0, mediaUrl: post.mediaUrl
  };
}
