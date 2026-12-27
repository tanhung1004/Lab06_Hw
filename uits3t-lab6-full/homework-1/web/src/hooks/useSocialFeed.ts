import { useState } from 'react';
import type { Post } from '../types/post';

const demoPosts: Post[] = [
  {
    _id: 'demo-01', username: 'Minh Anh', handle: '@minhanh', initials: 'MA', tone: 'peach',
    createdAt: '2026-12-27T08:30:00.000Z', caption: 'Một câu chuyện rõ ràng bắt đầu từ những thông tin được kiểm chứng. Cùng lưu lại nguồn, thời gian và bối cảnh trước khi chia sẻ.',
    category: 'GÓC NHÌN', likes: 248, comments: 32
  },
  {
    _id: 'demo-02', username: 'The Open Journal', handle: '@openjournal', initials: 'OJ', tone: 'sage',
    createdAt: '2026-12-26T14:15:00.000Z', caption: 'Tổng hợp các bước ghi nhận tư liệu: lưu bản gốc, ghi chú nguồn và tách bạch sự kiện với nhận định cá nhân.',
    category: 'TÀI LIỆU', likes: 186, comments: 18
  }
];

export function useSocialFeed() {
  const [posts, setPosts] = useState(demoPosts);
  const addLocalPost = (caption: string) => {
    const post: Post = {
      _id: crypto.randomUUID(), username: 'Bạn', handle: '@you', initials: 'B', tone: 'mint',
      createdAt: new Date().toISOString(), caption, category: 'BẢN NHÁP CỤC BỘ', likes: 0, comments: 0
    };
    setPosts(current => [post, ...current]);
  };
  return { posts, addLocalPost };
}
