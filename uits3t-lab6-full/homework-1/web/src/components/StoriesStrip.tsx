import { useRef, useState } from 'react';

const stories = [
  { name: 'Câu chuyện của bạn', initials: '+', tone: 'add', detail: 'Chức năng đăng story sẽ kết nối API trong giai đoạn tiếp theo.' },
  { name: 'Minh Anh', initials: 'MA', tone: 'peach', detail: 'Góc nhìn của Minh Anh • Dữ liệu minh họa' },
  { name: 'Open Journal', initials: 'OJ', tone: 'sage', detail: 'Tư liệu từ Open Journal • Dữ liệu minh họa' },
  { name: 'Thanh Hà', initials: 'TH', tone: 'violet', detail: 'Cập nhật từ Thanh Hà • Dữ liệu minh họa' },
  { name: 'Cộng đồng', initials: 'CĐ', tone: 'sun', detail: 'Story cộng đồng • Dữ liệu minh họa' }
];

export function StoriesStrip() {
  const [selected, setSelected] = useState<number | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  return <section className="stories-section" aria-labelledby="stories-title">
    <div className="section-heading"><div><span className="eyebrow">CẬP NHẬT NHANH</span><h2 id="stories-title">Câu chuyện</h2></div><div className="story-controls"><span className="muted-small">Dữ liệu minh họa</span><button type="button" aria-label="Cuộn câu chuyện sang trái" onClick={() => viewport.current?.scrollBy({ left: -220, behavior: 'smooth' })}>←</button><button type="button" aria-label="Cuộn câu chuyện sang phải" onClick={() => viewport.current?.scrollBy({ left: 220, behavior: 'smooth' })}>→</button></div></div>
    <div className="stories-viewport" ref={viewport} tabIndex={0} aria-label="Danh sách câu chuyện, cuộn ngang">
    <div className="stories-list" role="list">
      {stories.map((story, index) => <div role="listitem" className="story-item" key={story.name}>
        <button className={`story-button ${selected === index ? 'selected' : ''}`} type="button" onClick={() => setSelected(index)} aria-label={`${story.initials}, xem ${story.name}`} aria-pressed={selected === index}>
          <span className={`story-avatar ${story.tone}`}>{story.initials}</span>
        </button>
        <span className="story-label">{story.name}</span>
      </div>)}
    </div>
    </div>
    {selected !== null && <div className="story-detail" role="status"><span>{stories[selected].detail}</span><button type="button" onClick={() => setSelected(null)} aria-label="Đóng thông tin story">×</button></div>}
  </section>;
}
