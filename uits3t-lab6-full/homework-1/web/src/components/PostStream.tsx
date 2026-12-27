import { useState } from 'react';
import type { Post } from '../types/post';

function EvidencePostCard({ post }: { post: Post }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [marked, setMarked] = useState(false);
  return <article className="post-card">
    <header className="post-header"><span className={`avatar ${post.tone}`}>{post.initials}</span><div className="post-author"><strong>{post.username}</strong><span>{post.handle} <span aria-hidden="true">·</span> <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString('vi-VN')}</time></span></div><span className="post-category">{post.category}</span></header>
    <p className="post-caption">{post.caption}</p>
    {post.mediaUrl ? <img className="post-media" src={post.mediaUrl} alt={post.caption} loading="lazy" /> : <div className="post-visual" aria-hidden="true"><span className="quote-mark">“</span><p>Minh bạch bắt đầu<br />từ từng câu chuyện.</p><span className="visual-line" /></div>}
    <div className="post-meta"><span>♡ {post.likes + Number(liked)} lượt quan tâm</span><span>{post.comments} bình luận</span></div>
    <div className="post-actions"><button type="button" aria-pressed={liked} onClick={() => setLiked(!liked)}><span aria-hidden="true">{liked ? '♥' : '♡'}</span> Quan tâm</button><button type="button" onClick={() => setMarked(!marked)} aria-pressed={marked}><span aria-hidden="true">◇</span> {marked ? 'Đã đánh dấu' : 'Đánh dấu xem lại'}</button><button type="button" aria-pressed={saved} onClick={() => setSaved(!saved)}><span aria-hidden="true">{saved ? '◆' : '♧'}</span> {saved ? 'Đã lưu' : 'Lưu'}</button></div>
  </article>;
}

export function PostStream({ posts }: { posts: Post[] }) {
  const [sort, setSort] = useState<'new' | 'old'>('new');
  const sorted = [...posts].sort((a, b) => sort === 'new' ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt));
  return <section className="stream-section" aria-labelledby="stream-title"><div className="stream-heading"><div><span className="eyebrow">KHÔNG GIAN CHIA SẺ</span><h2 id="stream-title">Bảng tin</h2></div><div className="sort-control" role="group" aria-label="Sắp xếp bảng tin"><button type="button" className={sort === 'new' ? 'active' : ''} onClick={() => setSort('new')} aria-pressed={sort === 'new'}>Mới nhất</button><button type="button" className={sort === 'old' ? 'active' : ''} onClick={() => setSort('old')} aria-pressed={sort === 'old'}>Cũ hơn</button></div></div><div className="post-list">{sorted.map(post => <EvidencePostCard key={post._id} post={post} />)}</div></section>;
}
