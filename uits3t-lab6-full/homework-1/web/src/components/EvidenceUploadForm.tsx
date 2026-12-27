import { useState, type FormEvent } from 'react';
import { z } from 'zod';

const CaptionSchema = z.string().trim().min(1, 'Hãy nhập nội dung trước khi đăng.').max(600, 'Nội dung tối đa 600 ký tự.');
const UploadFileSchema = z.instanceof(File)
  .refine(file => file.size <= 100 * 1024 * 1024, 'Tệp vượt quá giới hạn 100 MB.')
  .refine(file => file.type.startsWith('image/') || file.type.startsWith('video/'), 'Chỉ hỗ trợ ảnh và video.');

type Props = {
  onAdd: (caption: string, file?: File) => Promise<void>;
  uploadProgress: number | null;
};

export function EvidenceUploadForm({ onAdd, uploadProgress }: Props) {
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [file, setFile] = useState<File>();
  const [submitting, setSubmitting] = useState(false);

  const selectFile = (selected?: File) => {
    setError('');
    if (selected) {
      const parsed = UploadFileSchema.safeParse(selected);
      if (!parsed.success) {
        setFile(undefined);
        setError(parsed.error.issues[0]?.message ?? 'Tệp không hợp lệ.');
        return;
      }
    }
    setFile(selected);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = CaptionSchema.safeParse(caption);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Nội dung không hợp lệ.'); return; }
    setSubmitting(true);
    setError(''); setNotice('');
    try {
      await onAdd(parsed.data, file);
      setCaption(''); setFile(undefined); setExpanded(false);
      setNotice('Đã thêm bài vào bảng tin.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể đăng bài.');
    } finally {
      setSubmitting(false);
    }
  };

  return <section className="composer-card" aria-label="Tạo bài đăng">
    <div className="composer-top"><span className="avatar avatar-you">B</span><div><strong>Chia sẻ điều có ý nghĩa</strong><span>Ghi lại câu chuyện của bạn, có nguồn và bối cảnh.</span></div></div>
    <form onSubmit={submit} noValidate>
      <label className="sr-only" htmlFor="post-caption">Nội dung bài đăng</label>
      <textarea id="post-caption" placeholder="Bạn muốn chia sẻ điều gì hôm nay?" value={caption} onChange={event => {setCaption(event.target.value); setError(''); setExpanded(true);}} onFocus={() => setExpanded(true)} rows={expanded ? 4 : 2} aria-invalid={Boolean(error)} aria-describedby={error ? 'post-error' : undefined} disabled={submitting} />
      {error && <p id="post-error" className="form-error" role="alert">{error}</p>}
      {notice && <p className="form-notice" role="status">{notice}</p>}
      {file && <p className="file-chip">Đã chọn: {file.name} <button type="button" onClick={() => setFile(undefined)} aria-label="Bỏ tệp đã chọn">×</button></p>}
      {uploadProgress !== null && <div className="upload-progress"><div className="progress-label"><span>Đang tải media trực tiếp</span><span>{uploadProgress}%</span></div><progress max="100" value={uploadProgress} aria-label={`Tiến trình tải lên ${uploadProgress}%`} /></div>}
      <div className="composer-actions"><label className="attach-button">▣ <span>Thêm ảnh / video</span><input type="file" accept="image/*,video/*" onChange={event => selectFile(event.target.files?.[0])} disabled={submitting} /></label><span className="composer-hint">Tối đa 100 MB</span><button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Đang đăng…' : 'Đăng bài'} <span aria-hidden="true">↗</span></button></div>
    </form>
  </section>;
}
