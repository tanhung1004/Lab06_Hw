import { useState, type FormEvent } from 'react';
import { z } from 'zod';

const CaptionSchema = z.string().trim().min(1, 'Hãy nhập nội dung trước khi đăng.').max(600, 'Nội dung tối đa 600 ký tự.');

export function EvidenceUploadForm({ onAdd }: { onAdd: (caption: string) => void }) {
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [fileName, setFileName] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = CaptionSchema.safeParse(caption);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Nội dung không hợp lệ.'); return; }
    if (fileName) { setError('Tải media sẽ hoạt động khi API ký upload được kết nối. Hãy bỏ tệp để đăng bản nháp chữ.'); return; }
    onAdd(parsed.data);
    setCaption(''); setError(''); setExpanded(false);
  };
  return <section className="composer-card" aria-label="Tạo bài đăng">
    <div className="composer-top"><span className="avatar avatar-you">B</span><div><strong>Chia sẻ điều có ý nghĩa</strong><span>Ghi lại câu chuyện của bạn, có nguồn và bối cảnh.</span></div></div>
    <form onSubmit={submit} noValidate>
      <label className="sr-only" htmlFor="post-caption">Nội dung bài đăng</label>
      <textarea id="post-caption" placeholder="Bạn muốn chia sẻ điều gì hôm nay?" value={caption} onChange={event => {setCaption(event.target.value); setError(''); setExpanded(true);}} onFocus={() => setExpanded(true)} rows={expanded ? 4 : 2} aria-invalid={Boolean(error)} aria-describedby={error ? 'post-error' : undefined} />
      {error && <p id="post-error" className="form-error" role="alert">{error}</p>}
      {fileName && <p className="file-chip">Đã chọn: {fileName} <button type="button" onClick={() => setFileName('')} aria-label="Bỏ tệp đã chọn">×</button></p>}
      <div className="composer-actions"><label className="attach-button">▣ <span>Thêm ảnh / video</span><input type="file" accept="image/*,video/*" onChange={event => setFileName(event.target.files?.[0]?.name ?? '')} /></label><span className="composer-hint">Bài mới hiện là bản nháp cục bộ</span><button className="primary-button" type="submit">Đăng bản nháp <span aria-hidden="true">↗</span></button></div>
    </form>
  </section>;
}
