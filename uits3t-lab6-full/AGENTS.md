# Quy tắc làm việc trong repo

## Công nghệ và ranh giới

- HW1: React 19, TypeScript strict, Vite, Zod; Express 5, Mongoose 8, Firebase Bearer authentication, signed direct media upload và Pusher delta sync.
- HW2: MCP server và QA agent với ba tool theo đặc tả; tool sửa mã phải có bước phê duyệt của người dùng.
- HW3: React 19, TypeScript strict, Vitest, Playwright, Sentry và GitHub Actions.
- HW4–6 là code contract của HW1–3. Khi sửa mã chạy thật, cập nhật tài liệu contract tương ứng.

## Lệnh kiểm tra hiện có

- `npm.cmd run typecheck`
- `npm.cmd run build`

Khi các suite được bổ sung, thêm lệnh lint, unit test và E2E vào root scripts và CI cùng lúc.

## Mẫu mã bị cấm

- API key, token hoặc secret dạng plaintext trong source và commit.
- Legacy GridFS library hoặc endpoint Heroku cũ trong mã chạy.
- Thao tác sửa file từ `propose_a11y_patch` khi chưa có phê duyệt rõ ràng.
- Ghi log chẩn đoán lên stdout của MCP stdio server.
- Tạo dữ liệu thể thao hoặc kết quả xác minh giả nhưng hiển thị như dữ liệu thật.
