# U04 · Lịch sử và thống kê Test

Bạn là Gemini trong Antigravity, làm trong TypePX-gemini trên agent/gemini-ui. Dùng skill frontend-design đã cài. Đọc AGENTS.md, mục 3.8–3.9 của docs/PRODUCT_SPEC.md, docs/DESIGN_SYSTEM.md, docs/INTERFACE_CONTRACT.md và docs/FILE_OWNERSHIP.md.

- Làm giao diện xem lại kết quả Test, kỷ lục cá nhân và xu hướng tiến bộ. Dùng getHistory, getPersonalBest và clearHistory từ service hiện có, hiển thị bộ lọc VI/EN và trạng thái khi chưa có dữ liệu.
- Xác nhận trước khi xóa. Chỉ xóa ngôn ngữ đang chọn, cập nhật lịch sử và PB sau thao tác. Thống kê lỗi theo ký tự từ dữ liệu hiện có, chỉ trình bày lỗi phím vật lý khi dữ liệu xác định được.
- Kiểm tra điều hướng, focus bàn phím, hai theme, kích thước laptop và điện thoại. Giữ trải nghiệm Study vừa duyệt. Làm trong phạm vi UI theo ownership và bàn giao ảnh cùng kết quả lint, typecheck, test và build.
