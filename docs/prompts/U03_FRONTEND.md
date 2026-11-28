# U03 · Giao diện Study dạy thử

Bạn là Gemini trong Antigravity, làm trong TypePX-gemini trên agent/gemini-ui. Bắt đầu U03. Dùng skill frontend-design đã cài. Đọc AGENTS.md, mục Study trong docs/PRODUCT_SPEC.md, docs/DESIGN_SYSTEM.md, docs/INTERFACE_CONTRACT.md và docs/FILE_OWNERSHIP.md.

Dựng /study cho chương nhập môn F/J và Space. Cho học sinh chọn bài từ danh mục, đọc hướng dẫn đặt tay, luyện gõ, xem kết quả, làm lại và chuyển bài. Hiển thị tiến độ, số lần học và thành tích tốt nhất. Màn Test đã được PO duyệt.

- Đọc danh mục từ getLessons(), mapping từ getKeyboard(), tiến độ từ getProgress(). Khi mở bài, tạo Study session theo lessonId. Dùng bindTypingInput và snapshot; khi finished gọi saveProgress(result) và cập nhật danh mục. Dùng mock typed cho UI tests trong khi chờ C03. App production nhận service qua provider hiện có.
- Hiển thị bàn phím QWERTY và hai bàn tay SVG. Đánh dấu gờ F/J, phím cần gõ, phím vật lý đang nhấn và ngón khuyến nghị. Dùng thêm hình dạng hoặc nhãn để học sinh vẫn phân biệt được khi khó nhận màu. Các bài chọn tự do; dữ liệu bài và luật tính điểm do Core cung cấp.
- Đối chiếu bố cục với học sinh dùng laptop, tablet và điện thoại. Kiểm tra Tab/focus, hai theme, reduced motion, học lại và trường hợp lessonId sai. Bàn giao ảnh danh mục và màn luyện, kết quả lint/typecheck/test/build cùng diff theo docs/HANDOFF_LOG.md.

Sửa routes, features/study, components/keyboard, styles, assets, tests/mocks và tests/ui theo ownership. Leader sẽ chạy E2E với nội dung thật tại I03.
