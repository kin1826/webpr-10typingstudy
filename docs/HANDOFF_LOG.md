# Checkpoint và bàn giao

28/11/2026 · PO đã duyệt P00. B00 hoàn thành. Baseline mã nguồn 556d51b. Leader đã tạo integration/v1 và hai worktree từ cùng commit. Node 26.4.0, npm 11.17.0. npm ci, lint, typecheck, Vitest (1 test), build và Playwright Chromium (1 E2E) đạt trên máy local. Workflow GitHub Actions sẵn sàng cho lần push/PR được duyệt.

C01 và U01 ở READY. Mở Codex trong ../TypePX-codex với docs/prompts/CODEX_CORE.md và Gemini trong ../TypePX-gemini với docs/prompts/GEMINI_FRONTEND.md. Worker chạy npm ci trong worktree trước khi code. Đầu ra đầu tiên cần review là trace IME và wireframe Test.

## Mẫu gửi Leader khi kết thúc task

Ghi đủ ID, nội dung đã làm, file thêm, file sửa, quyết định kỹ thuật, public interface, lệnh test, kết quả thực tế, lỗi/giới hạn, dependency phát sinh, thay đổi contract đề nghị, commit đề xuất và việc tiếp theo. Thêm branch/HEAD hoặc diff để review. Với UI kèm ảnh desktop/mobile; với IME kèm môi trường và trace. Leader ghi quyết định review, lần kiểm tra lại và commit tích hợp tại đây.
