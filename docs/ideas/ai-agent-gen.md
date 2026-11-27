Context: 
- Admin của app có thể tạo các case study + lab hoá học mà ko cần phải thao tác trên tech trên database

Ý tưởng:
- Setup CRUD (front + back)
- Front yêu cầu input bởi admin: 
  + Tên case/lab
  + Mô tả ngắn gọn mục đích
  + Các dụng cụ: tên, mô tả, số lượng
- Backend:
  + Validate input
  + Gọi agent xử lý input
- Agent:
	+ Design: Check xem các dụng cụ đã tồn tại trong database table hub device chưa, nếu chưa design thì bằng agent 3d-object, sau đó đẩy vào table đó
	+ Sau khi xong phần dụng cụ, agent LLM tạo case/lab vào database (dựa theo phần mô tả + mục đích), tạo image cover, link các dụng cụ từ bảng hub device.
- Khi thao tác xong, trả về tín hiêụ backend để thông báo tạo case xong. Từ đây admin có thể check
---
Xứ mệnh học tập là hành trình cả đời

## Thảo luận (2026-11-24)

### Hiện trạng
- CRUD admin đã có trên `master` (commit `ee0c2c3`): `/api/admin`, `AdminEditor`, validate input, trạng thái `draft`/`published`. Menu Admin chỉ hiện với user có `is_admin = true`. Để dùng: `npm run db:migrate` (migration `020_admin.sql`), `npm run db:seed` (`025_admin-user.sql`), đăng nhập `admin@gmail.com` / `password`, vào `/admin`.
- Editor hiện bắt admin điền khoảng 20 trường và tự viết JSON (`practice`, `devices`, `translations`), nên ý tưởng này thực chất là một lớp "sinh tự động" đặt trước editor đó.

### Quyết định
- **Tạm bỏ phần sinh nội dung case/lab bằng LLM.** Chỉ bàn phần thiết kế object 3D.

### Xác thực khi backend gọi agent
- Backend cần **API key** (`ANTHROPIC_API_KEY` trong `server/.env`) hoặc credential của Claude Console (`ant auth login`). Cả hai đều tính tiền theo token.
- Không dùng được gói Claude Pro/Max cho backend. Chính sách của Anthropic không cho phép dùng đăng nhập claude.ai cho sản phẩm phục vụ người khác (nên xem lại trang tài liệu Agent SDK để xác nhận), và gói này còn có giới hạn lượt dùng.

### Backend tự gọi skill tạo object 3D
Làm được bằng **Claude Agent SDK** (`@anthropic-ai/claude-agent-sdk`, chưa cài). SDK đọc được `.claude/skills/figma-3d-object`, `.claude/agents/3d-object.md` và `CLAUDE.md`, và có sẵn Read/Write/Bash/WebFetch để chạy các script render. Cần giải quyết:

1. **Bước duyệt**: agent dừng ở khối `AWAITING APPROVAL`. Backend lưu session id cùng `preview.png`/`markers.png`, hiển thị trên trang Admin; admin bấm Approve hoặc Reject kèm góp ý, backend tiếp tục session đó với "approved" hoặc "rejected: …".
2. **Agent ghi file vào repo**: `docs/3d-objects/<slug>.mjs`, `.sim.json`, `.meta.json`, `server/db/seeds/014_hub-<slug>.sql`, rồi chạy `db:seed`, sửa số lượng trong test và chạy `npm test`. Trên production các file này mất khi deploy lại và repo lệch khỏi DB, nên cần chế độ riêng cho server: ghi thẳng vào DB, mở pull request cho các file, bỏ bước sửa test.
3. **Bảo mật**: agent có quyền Bash, và input của admin đi thẳng vào prompt. Cho chạy trong worker/container riêng, chỉ cấp tool cần dùng, chỉ cho ghi trong một thư mục.
4. **Thời gian và chi phí**: mỗi object mất vài phút, có thể qua nhiều vòng render. Làm thành job chạy nền theo hàng đợi, admin xem được trạng thái.
5. **Môi trường**: bước chụp `markers.html` có thể cần trình duyệt (chưa kiểm tra); agent cần web fetch để lấy datasheet (luật pinout thật).

### Câu hỏi còn mở
- Agent chạy ở đâu: **server production** hay **máy dev riêng** (trang Admin đưa yêu cầu vào hàng đợi, worker trên máy dev xử lý)? Nếu chạy trên máy dev thì điểm 2 và 3 đơn giản hơn nhiều, vì agent vẫn làm việc trên repo thật và commit như hiện nay.
