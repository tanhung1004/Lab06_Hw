import { z } from 'zod';
import { getAccessToken } from './firebase';
import { PostSchema, type Post } from '../types/post';

const SignedUploadSchema = z.object({
  signature: z.string(), timestamp: z.number(), folder: z.literal('evidence-feed'),
  apiKey: z.string(), cloudName: z.string(), resourceType: z.enum(['image', 'video']), ttl: z.number()
});
const ApiPostSchema = z.object({
  _id: z.string(),
  clientRequestId: z.string().uuid().optional(),
  username: z.string(), caption: z.string(), createdAt: z.union([z.string(), z.date()]),
  mediaUrl: z.string().optional(), likes: z.number().default(0), comments: z.number().default(0)
});
const apiBase = import.meta.env.VITE_HW1_API_URL?.replace(/\/$/, '');

function fromApiPost(value: unknown): Post {
  const post = ApiPostSchema.parse(value);
  return PostSchema.parse({
    _id: String(post._id), ...(post.clientRequestId ? { clientRequestId: post.clientRequestId } : {}), username: post.username, handle: '@community',
    initials: post.username.slice(0, 2).toUpperCase(), tone: 'sage',
    createdAt: new Date(post.createdAt).toISOString(), caption: post.caption,
    category: 'CỘNG ĐỒNG', likes: post.likes, comments: post.comments, mediaUrl: post.mediaUrl
  });
}

async function authorizedFetch(path: string, token: string, init: RequestInit = {}) {
  return fetch(`${apiBase}${path}`, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${token}`, ...(init.body ? { 'Content-Type': 'application/json' } : {}) }
  });
}

export async function loadPosts(): Promise<Post[] | null> {
  if (!apiBase) return null;
  const response = await fetch(`${apiBase}/api/v2/posts`);
  if (!response.ok) throw new Error('Không tải được bảng tin từ API.');
  const result: unknown = await response.json();
  const parsed = z.object({ posts: z.array(z.unknown()) }).parse(result);
  return parsed.posts.map(fromApiPost);
}

function uploadFile(file: File, signed: z.infer<typeof SignedUploadSchema>, onProgress: (value: number) => void) {
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const data = new FormData();
    data.append('file', file);
    data.append('api_key', signed.apiKey);
    data.append('timestamp', String(signed.timestamp));
    data.append('folder', signed.folder);
    data.append('signature', signed.signature);
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${signed.cloudName}/${signed.resourceType}/upload`);
    xhr.upload.onprogress = event => { if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100)); };
    xhr.onerror = () => reject(new Error('Kết nối upload bị gián đoạn.'));
    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) return reject(new Error('Cloudinary từ chối tệp tải lên.'));
      try { resolve(z.object({ secure_url: z.string().url() }).parse(JSON.parse(xhr.responseText)).secure_url); }
      catch { reject(new Error('Phản hồi upload không hợp lệ.')); }
    };
    xhr.send(data);
  });
}

function uploadVerifiedImage(file: File, token: string, onProgress: (value: number) => void) {
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${apiBase}/api/v2/media/upload-verified-image`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.upload.onprogress = event => { if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100)); };
    xhr.onerror = () => reject(new Error('Kết nối upload bị gián đoạn.'));
    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) return reject(new Error('API từ chối định dạng ảnh hoặc upload thất bại.'));
      try { resolve(z.object({ mediaUrl: z.string().url() }).parse(JSON.parse(xhr.responseText)).mediaUrl); }
      catch { reject(new Error('Phản hồi upload không hợp lệ.')); }
    };
    xhr.send(file);
  });
}

export async function publishPost(caption: string, file: File | undefined, clientRequestId: string, onProgress: (value: number) => void): Promise<Post | null> {
  if (!apiBase) {
    if (file) throw new Error('Tải media cần cấu hình API và Firebase trước.');
    return null;
  }
  const token = await getAccessToken();
  if (!token) {
    if (file) throw new Error('Tải media cần cấu hình Firebase Authentication.');
    return null;
  }

  let mediaUrl: string | undefined;
  let mediaType: 'image' | 'video' | undefined;
  if (file) {
    mediaType = file.type.startsWith('video/') ? 'video' : 'image';
    if (mediaType === 'image') {
      mediaUrl = await uploadVerifiedImage(file, token, onProgress);
    } else {
    const signResponse = await authorizedFetch('/api/v2/media/sign', token, {
      method: 'POST', body: JSON.stringify({ resourceType: mediaType, fileName: file.name })
    });
    if (!signResponse.ok) throw new Error('Không lấy được quyền upload. Kiểm tra API và Firebase token.');
    const signed = SignedUploadSchema.parse(await signResponse.json());
    mediaUrl = await uploadFile(file, signed, onProgress);
    }
  }

  const response = await authorizedFetch('/api/v2/posts', token, {
    method: 'POST', body: JSON.stringify({ clientRequestId, caption, ...(mediaUrl ? { mediaUrl, mediaType } : {}) })
  });
  if (!response.ok) throw new Error('Không thể lưu bài đăng. Kiểm tra API và kết nối MongoDB.');
  const result: unknown = await response.json();
  return fromApiPost(z.object({ post: z.unknown() }).parse(result).post);
}
