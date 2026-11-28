# Lộ trình TypePX

| Mốc | Đầu ra để review | Điều kiện đi tiếp |
|---|---|---|
| 00 · Kế hoạch và baseline | PO review hồ sơ này; sau duyệt Leader scaffold, khóa contract và tạo hai worktree | Hai nhánh cùng commit gốc, clean install và CI local đạt |
| 01 · Nền tảng | Codex làm session, adapter thử IME và bộ từ; Gemini trình wireframe rồi dựng shell với mock | PO duyệt hình thức, mock và service thỏa cùng contract |
| 02 · Test | Test 60 giây, Settings, kết quả, biểu đồ và lưu local | Chạy hết một phiên VI/EN trên adapter thật, xác minh timer và IME |
| 03 · Study | Pilot một chương trọn vẹn, bàn phím và hai bàn tay; sau pilot mở rộng đủ 14 nhóm kiến thức | Học, làm lại, chọn bài tự do, tải lại vẫn có tiến độ; giáo viên/PO review nội dung |
| 04 · History và hoàn thiện | Lịch sử, PB theo ngôn ngữ, lỗi theo ký tự, kiểm tra accessibility và hiệu năng | Luồng Test + Study ổn định, lịch sử nhất quán với kết quả |
| 05 · Games | Lần lượt Letter Rain, Typing Race, dùng nguồn bài học hoặc bộ từ | PO mở mốc sau 04; lập plan game riêng khi đến mốc |
| 06 · Phát hành | Production build, hướng dẫn sử dụng và checklist release | CI, kiểm thử thật và PO duyệt phát hành |

Đường phụ thuộc chính: kế hoạch → baseline → **hai nhánh Core/UI** → tích hợp Test → tích hợp Study → hoàn thiện History → Games → release V1. Có thể chuẩn bị giáo trình từ khi schema Lesson được khóa. Mốc pilot để đưa vào lớp có thể review ngay khi chương đầu và lịch sử cơ bản dùng được. Quyết định phát hành V1 thuộc PO.
