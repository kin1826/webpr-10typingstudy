# C03 · Chương Study dạy thử

Bạn là Codex (Sol), làm trong TypePX-codex trên agent/codex-core. Bắt đầu C03. Đọc AGENTS.md, mục Study trong docs/PRODUCT_SPEC.md, docs/INTERFACE_CONTRACT.md và docs/FILE_OWNERSHIP.md.

Triển khai một chương nhập môn bàn phím QWERTY. Chia thành ba bài ngắn về tìm gờ F/J và tư thế đặt tay, luân phiên hai ngón trỏ, rồi phối hợp với Space. Mỗi bài có ID ổn định, hướng dẫn, keys và stages. Tập trung vào nội dung học sinh có thể thực hành ngay.

- Thay phần Study tạm trong createTypePX bằng getLessons, getKeyboard, getProgress, saveProgress và createSession({mode:'study',lessonId}). Target là stages nối bằng một Space. Phiên có nội dung hữu hạn, remainingMs=null, có kết quả khi hoàn tất.
- Cung cấp mapping theo KeyboardEvent.code, tay, ngón, nhãn thường/Shift cho QWERTY, gồm hàng số, dấu câu, Shift và Space. UI đọc mapping này.
- Ghi trạng thái đang học khi mở bài; lưu từng kết quả một lần theo result.id. Đạt từ 95% accuracy thì hoàn thành. Luyện lại giữ điểm tốt nhất; tải lại vẫn có tiến độ. Trẻ và giáo viên được chọn bài bất kỳ.
- Tái dùng luồng nhập và metrics chung. Kiểm tra lại Test 60 giây và các ca ViKey “quyển”, “sách”. Chạy lint, typecheck, test, build.

Phạm vi sửa là core/data/services và tests/core theo ownership. Bàn giao danh sách bài, ví dụ snapshot và progress trước/sau reload, test đã chạy và giới hạn theo docs/HANDOFF_LOG.md.
